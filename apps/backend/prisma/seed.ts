import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

interface SeedProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  tags: string[];
  imageUrl?: string;
  createdAt: string;
}

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting deterministic product seeding...');

  const dataFilePath = path.join(__dirname, 'data', 'products.json');
  if (!fs.existsSync(dataFilePath)) {
    throw new Error(`Data file not found at ${dataFilePath}`);
  }

  const rawData = fs.readFileSync(dataFilePath, 'utf-8');
  const products: SeedProduct[] = JSON.parse(rawData);

  console.log(`📦 Loaded ${products.length} products from ${dataFilePath}`);

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    console.log('🧹 --reset flag detected: clearing products table first...');
    await prisma.product.deleteMany();
  }

  // Process in chunks for optimal performance and memory safety
  const CHUNK_SIZE = 50;
  let createdCount = 0;
  let updatedCount = 0;

  for (let i = 0; i < products.length; i += CHUNK_SIZE) {
    const chunk = products.slice(i, i + CHUNK_SIZE);

    await Promise.all(
      chunk.map(async (product) => {
        const existing = await prisma.product.findUnique({
          where: { id: product.id },
          select: { id: true },
        });

        await prisma.product.upsert({
          where: { id: product.id },
          update: {
            name: product.name,
            description: product.description,
            category: product.category,
            brand: product.brand,
            price: product.price,
            tags: product.tags,
            imageUrl: product.imageUrl,
            createdAt: new Date(product.createdAt),
          },
          create: {
            id: product.id,
            name: product.name,
            description: product.description,
            category: product.category,
            brand: product.brand,
            price: product.price,
            tags: product.tags,
            imageUrl: product.imageUrl,
            createdAt: new Date(product.createdAt),
          },
        });

        if (existing) {
          updatedCount++;
        } else {
          createdCount++;
        }
      }),
    );

    const progress = Math.min(i + CHUNK_SIZE, products.length);
    console.log(`⏳ Progress: ${progress}/${products.length} products processed`);
  }

  // Summary by category
  const categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  console.log('\n📊 Seeding Summary:');
  console.log(`   Total processed: ${products.length}`);
  console.log(`   Newly inserted:  ${createdCount}`);
  console.log(`   Updated:         ${updatedCount}`);
  console.log('   Categories breakdown:');
  for (const [category, count] of Object.entries(categoryCounts)) {
    console.log(`     - ${category}: ${count}`);
  }
  console.log('\n✅ Deterministic database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
