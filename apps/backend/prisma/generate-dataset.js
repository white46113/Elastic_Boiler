const fs = require('fs');
const path = require('path');

const categoriesConfig = {
  smartphones: {
    brands: ['ApexTech', 'NovaCore', 'Zenith', 'Velo', 'AeroMobile', 'Strata'],
    models: ['Prime', 'Edge', 'Horizon', 'Vanguard', 'Velocity', 'Element', 'NexusOne', 'Pinnacle'],
    descriptors: ['5G flagship smartphone', 'compact high-performance phone', 'pro-grade camera smartphone', 'long-battery everyday phone', 'ultra-slim AMOLED smartphone'],
    screenSizes: ['6.1-inch FHD+ 120Hz display', '6.5-inch Quad HD+ AMOLED', '6.7-inch OLED panel with HDR10+', '6.8-inch Dynamic AMOLED with 2400 nits peak brightness'],
    chips: ['Octa-Core Octane Gen 3 chipset', 'NovaSilicon X8 high-efficiency processor', 'HelioForce 9200 4nm architecture', 'Titanium Mobile Core with AI acceleration'],
    storages: ['128GB high-speed storage', '256GB UFS 4.0 storage with 12GB RAM', '512GB storage with 16GB RAM', '1TB capacity for professional media capture'],
    basePrice: 499,
    priceRange: 750,
    tagPool: ['5g', 'amoled', 'fast-charging', 'water-resistant', 'dual-sim', 'nfc', 'flagship', 'mobile', 'smartphone'],
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=600&q=80',
    ]
  },
  laptops: {
    brands: ['ApexTech', 'NovaCore', 'Strata', 'Zenith', 'Hyperion', 'AeroMobile'],
    models: ['BookPro', 'UltraLite', 'CarbonAir', 'StudioDesk', 'MatrixBook', 'Stealth', 'Endeavor', 'CreatorX'],
    descriptors: ['lightweight ultrabook', 'workstation laptop for creators', 'high-efficiency business notebook', 'portable powerhouse', 'all-day battery laptop'],
    screenSizes: ['13.4-inch InfinityEdge display', '14-inch 3K 120Hz OLED screen', '15.6-inch anti-glare IPS monitor', '16-inch Liquid Clear Retina display'],
    chips: ['Octa-Core M-Series architecture', 'RyzenForce 9 with 16 threads', 'CoreSpeed i9 multi-core processor', 'SiliconForge X1 unified chip'],
    storages: ['512GB NVMe SSD with 16GB unified memory', '1TB PCIe 4.0 SSD with 32GB RAM', '2TB High-Speed SSD with 64GB DDR5 memory'],
    basePrice: 899,
    priceRange: 1600,
    tagPool: ['ultrabook', 'laptop', 'workstation', 'usb-c', 'thunderbolt', 'backlit-keyboard', 'ssd', 'portable'],
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80',
    ]
  },
  headphones: {
    brands: ['AuraSound', 'SoundPulse', 'Zenon Audio', 'AcoustiQ', 'NovaCore'],
    models: ['StudioFlow', 'PureTone', 'NoiseShield', 'VibeWave', 'AirClarity', 'BassPro', 'AcousticLine', 'QuietSphere'],
    descriptors: ['active noise-canceling wireless headphones', 'studio reference over-ear headphones', 'open-back audiophile headphones', 'lightweight travel headphones', 'high-resolution wireless headset'],
    screenSizes: ['40mm custom dynamic drivers', '45mm neodymium acoustic drivers', 'Planar magnetic planar drivers', 'Beryllium-coated precision drivers'],
    chips: ['Bluetooth 5.3 with LDAC and aptX Adaptive codecs', 'dual hybrid ANC chip with ambient transparency mode', 'DSP spatial audio engine', 'ultra-low latency lossless audio transceiver'],
    storages: ['35-hour battery playback with USB-C fast charging', '45-hour continuous battery life', '50-hour ultra-long travel battery', '30-hour battery with multi-point connectivity'],
    basePrice: 89,
    priceRange: 360,
    tagPool: ['wireless', 'noise-cancelling', 'bluetooth', 'audiophile', 'over-ear', 'hi-res-audio', 'headphones'],
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=600&q=80',
    ]
  },
  monitors: {
    brands: ['LuminaVision', 'SpectraView', 'OmniDisplay', 'OptiView', 'Zenith'],
    models: ['UltraView', 'ProArtisan', 'CurvEdge', 'PixelMaster', 'InfinityPane', 'VisionAir', 'ChromaDesk', 'SpectraMax'],
    descriptors: ['color-accurate 4K IPS display', 'ultrawide curved productivity monitor', 'high-refresh gaming display', 'minimalist USB-C designer monitor', 'QHD studio monitor'],
    screenSizes: ['27-inch 4K UHD 3840x2160 panel', '32-inch 4K HDR display with factory calibration', '34-inch 21:9 curved ultrawide screen', '38-inch curved panoramic workspace', '24-inch full HD bezel-less monitor'],
    chips: ['100% sRGB and 98% DCI-P3 color gamut accuracy', '165Hz refresh rate with 1ms response time', 'Thunderbolt 4 single-cable 90W power delivery', 'VESA DisplayHDR 600 certified panel'],
    storages: ['IPS technology with wide viewing angles', 'Fast-IPS gaming panel', 'OLED deep black display with infinite contrast', 'Nano-IPS panel with anti-reflective coating'],
    basePrice: 199,
    priceRange: 900,
    tagPool: ['monitor', '4k', 'ips', 'hdr', 'usb-c', 'ultrawide', 'display', 'color-accurate'],
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1585792180666-f7347c490ee2?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1547119957-637f8679db1e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80',
    ]
  },
  keyboards: {
    brands: ['KeyCraft', 'TypoFlow', 'VeloMech', 'ErgoPulse', 'Hyperion'],
    models: ['ApexType', 'Mechanix Pro', 'ErgoWave', 'CraftKey 75', 'Tenkeyless Studio', 'QuietTypist', 'NordicCustom', 'VoyagerMech'],
    descriptors: ['hot-swappable mechanical keyboard', 'ergonomic split layout keyboard', 'low-profile wireless mechanical keyboard', 'gasket-mounted custom keyboard', 'silent tactile office keyboard'],
    screenSizes: ['75% compact space-saving layout', 'TKL 80% format with dedicated function row', 'Full-size 104-key layout with numpad', '65% ultra-compact travel layout'],
    chips: ['Linear pre-lubed mechanical switches', 'Tactile silent dampening switches', 'Optical rapid-trigger switches', 'Hall-effect magnetic switches with adjustable actuation'],
    storages: ['CNC anodized aluminum frame with sound-absorbing foam', 'Double-shot PBT keycaps resistant to shine', 'Polycarbonate plate with poron gasket mount', 'Triple-mode wireless connectivity (Bluetooth, 2.4GHz, USB-C)'],
    basePrice: 69,
    priceRange: 210,
    tagPool: ['mechanical', 'keyboard', 'hot-swappable', 'wireless', 'rgb', 'ergonomic', 'pbt-keycaps'],
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=600&q=80',
    ]
  },
  mice: {
    brands: ['SwiftPointer', 'GlideTech', 'Dexterity', 'ErgoGrip', 'Hyperion'],
    models: ['PrecisionX', 'AeroGlide', 'ErgoMaster', 'ZeroLatency', 'ScrollFlow', 'UltraWeave', 'ContourPro', 'Silencr'],
    descriptors: ['ergonomic vertical productivity mouse', 'ultra-lightweight wireless mouse', 'dual-mode precision office mouse', 'multi-device Bluetooth mouse', 'high-DPI sensor optical mouse'],
    screenSizes: ['63-gram featherlight honeycomb chassis', 'sculpted ergonomic body with contoured thumb rest', 'symmetrical ambidextrous shape for any grip style', 'compact low-profile travel silhouette'],
    chips: ['26,000 DPI high-precision optical sensor', 'Silent mechanical switches rated for 50 million clicks', 'MagSpeed electromagnetic scroll wheel with hyper-fast mode', 'PixArt wireless tracking engine with zero acceleration'],
    storages: ['Up to 70 days battery life on a single charge', 'Type-C quick rechargeable lithium-ion battery', 'Bluetooth 5.2 and 2.4GHz low-latency dual wireless mode', '90 hours of uninterrupted wireless operation'],
    basePrice: 29,
    priceRange: 130,
    tagPool: ['mouse', 'wireless', 'ergonomic', 'bluetooth', 'lightweight', 'rechargeable', 'optical-sensor'],
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1605773527852-c546a8584ea3?auto=format&fit=crop&w=600&q=80',
    ]
  },
  cameras: {
    brands: ['OptixPro', 'FocusPoint', 'ApertureOne', 'Lumixia', 'Zenith'],
    models: ['VividShutter', 'CineFrame', 'AlphaLens', 'PixelFocus', 'HorizonView', 'TrueColor', 'VisionCraft', 'StreamMaster'],
    descriptors: ['mirrorless full-frame digital camera', 'compact 4K vlogging camera', 'high-speed action mirrorless camera', 'cinematic video production camera', 'weather-sealed travel camera'],
    screenSizes: ['24.2 MP BSI full-frame CMOS sensor', '33 MP high-resolution image sensor', '45 MP ultra-high-definition sensor with dual native ISO', '20.1 MP 1-inch stacked CMOS sensor'],
    chips: ['5-axis in-body image stabilization (IBIS) with 7 stops of compensation', 'AI-powered real-time subject-detection autofocus', 'Uncompressed 4K 60fps 10-bit 4:2:2 internal video recording', 'Dual card slots supporting CFexpress Type A and SD UHS-II'],
    storages: ['Fully articulating 3.0-inch touchscreen LCD', '3.69M-dot high-refresh OLED electronic viewfinder', 'Magnesium alloy weather-sealed moisture-resistant chassis', 'USB-C direct webcam streaming and Power Delivery charging'],
    basePrice: 599,
    priceRange: 2200,
    tagPool: ['camera', 'mirrorless', '4k-video', 'full-frame', 'autofocus', 'photography', 'vlogging'],
    images: [
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?auto=format&fit=crop&w=600&q=80',
    ]
  },
  tablets: {
    brands: ['ApexTech', 'NovaCore', 'Strata', 'Zenith', 'AeroMobile'],
    models: ['PadAir', 'SlatePro', 'TabVision', 'CanvasPad', 'OmniSlate', 'FlexPad', 'AuraTab', 'StudioPad'],
    descriptors: ['high-resolution digital drawing tablet', 'all-in-one productivity tablet with stylus support', 'compact portable reading and entertainment tablet', 'thin and light flagship tablet', 'multitasking tablet with desktop mode'],
    screenSizes: ['10.5-inch 2K IPS display with 400 nits brightness', '11-inch 120Hz ProMotion Liquid display', '12.4-inch Super AMOLED screen with HDR10+', '14.6-inch ultra-large canvas display for creatives'],
    chips: ['Octa-Core HelioTab AI processor', 'NovaSilicon Tab X 8-core CPU and 10-core GPU', 'Titanium Mobile Core with dedicated NPU', 'Quad-Core MediaEngine with low-power architecture'],
    storages: ['128GB internal storage with microSD card expansion up to 1TB', '256GB high-speed UFS 3.1 storage with 8GB RAM', '512GB flash storage with magnetic stylus pen included'],
    basePrice: 249,
    priceRange: 750,
    tagPool: ['tablet', 'stylus-support', 'oled', 'touchscreen', 'portable', 'entertainment', 'drawing'],
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?auto=format&fit=crop&w=600&q=80',
    ]
  }
};

const products = [];
let overallIndex = 1;

for (const [categoryKey, conf] of Object.entries(categoriesConfig)) {
  for (let i = 0; i < 40; i++) {
    const brand = conf.brands[i % conf.brands.length];
    const model = conf.models[i % conf.models.length];
    const seriesNum = 100 + ((i * 17) % 900);
    const variantSuffix = ['Plus', 'Pro', 'Ultra', 'SE', 'Elite', 'Lite', 'Max', ''][i % 8];
    const name = `${brand} ${model} ${seriesNum}${variantSuffix ? ' ' + variantSuffix : ''}`;

    const descriptor = conf.descriptors[i % conf.descriptors.length];
    const size = conf.screenSizes[i % conf.screenSizes.length];
    const chip = conf.chips[i % conf.chips.length];
    const extra = conf.storages[i % conf.storages.length];

    const description = `The ${name} is a ${descriptor} engineered for everyday excellence. Featuring a ${size}, powered by ${chip}, and equipped with ${extra}. Designed with premium materials for longevity, superior usability, and top-tier performance in its class.`;

    const rawPrice = conf.basePrice + ((i * 137.5) % conf.priceRange);
    const price = Number((Math.round(rawPrice) - 0.01).toFixed(2));

    const selectedTags = [categoryKey];
    for (let t = 0; t < 4; t++) {
      const tag = conf.tagPool[(i + t * 2) % conf.tagPool.length];
      if (!selectedTags.includes(tag)) {
        selectedTags.push(tag);
      }
    }

    const id = `00000000-0000-4000-8000-${String(overallIndex).padStart(12, '0')}`;
    const createdDate = new Date(Date.UTC(2026, 0, 1 + (overallIndex % 300), (overallIndex * 3) % 24, (overallIndex * 7) % 60));
    const imageUrl = conf.images[i % conf.images.length];

    products.push({
      id,
      name,
      description,
      category: categoryKey,
      brand,
      price,
      tags: selectedTags,
      imageUrl,
      createdAt: createdDate.toISOString()
    });

    overallIndex++;
  }
}

const outputPath = path.join(__dirname, 'data', 'products.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(products, null, 2), 'utf-8');
console.log(`Generated ${products.length} products with images saved to ${outputPath}`);
