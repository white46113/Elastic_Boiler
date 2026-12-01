import React from 'react';
import { Product } from '../lib/types';
import { ProductCard } from './ProductCard';
import styles from '../app/search.module.css';

interface ProductListProps {
  products: Product[];
}

export function ProductList({ products }: ProductListProps) {
  return (
    <div className={styles.productGrid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
