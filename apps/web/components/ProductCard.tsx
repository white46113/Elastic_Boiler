'use client';

import React, { useState } from 'react';
import { Product } from '../lib/types';
import styles from '../app/search.module.css';

interface ProductCardProps {
  product: Product;
}

// Category fallback icon if image fails to load
const CATEGORY_ICONS: Record<string, string> = {
  smartphones: '📱',
  laptops: '💻',
  headphones: '🎧',
  monitors: '🖥️',
  keyboards: '⌨️',
  mice: '🖱️',
  cameras: '📷',
  tablets: '📟',
};

export function ProductCard({ product }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price);

  const categoryIcon = CATEGORY_ICONS[product.category.toLowerCase()] || '📦';

  return (
    <article className={styles.productCard}>
      {/* Product Image */}
      <div className={styles.imageContainer}>
        {product.imageUrl && !imageError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className={styles.productImage}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className={styles.imageFallback}>
            <span className={styles.fallbackIcon}>{categoryIcon}</span>
            <span className={styles.fallbackText}>{product.category}</span>
          </div>
        )}
      </div>

      <div className={styles.cardHeader}>
        <div className={styles.badges}>
          <span className={styles.categoryBadge}>{product.category}</span>
          <span className={styles.brandBadge}>{product.brand}</span>
        </div>
        <div className={styles.productPrice}>{formattedPrice}</div>
      </div>

      <h3 className={styles.productName}>{product.name}</h3>

      <p className={styles.productDescription}>
        {product.description || 'No description provided.'}
      </p>

      {product.tags && product.tags.length > 0 && (
        <div className={styles.tagList}>
          {product.tags.map((tag) => (
            <span key={tag} className={styles.tagItem}>
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
