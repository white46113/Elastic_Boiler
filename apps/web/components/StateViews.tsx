import React from 'react';
import styles from '../app/search.module.css';

export function LoadingState() {
  return (
    <div className={styles.stateContainer}>
      <div className={styles.spinner} />
      <p className={styles.stateTitle}>Searching products...</p>
      <p className={styles.stateSubtitle}>Querying Elasticsearch index</p>
    </div>
  );
}

interface EmptyStateProps {
  query?: string;
  onReset?: () => void;
}

export function EmptyState({ query, onReset }: EmptyStateProps) {
  return (
    <div className={styles.stateContainer}>
      <div className={styles.emptyIcon}>🔍</div>
      <h3 className={styles.stateTitle}>No products found</h3>
      <p className={styles.stateSubtitle}>
        {query ? (
          <>
            No items matched your search for <strong>&ldquo;{query}&rdquo;</strong>.
          </>
        ) : (
          'No products are currently available in the index.'
        )}
      </p>
      {query && onReset && (
        <button type="button" className={styles.secondaryButton} onClick={onReset}>
          Clear search & browse all
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  error: string;
  onRetry: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.errorContainer}>
      <div className={styles.errorHeader}>
        <span className={styles.errorIcon}>⚠️</span>
        <h3 className={styles.errorTitle}>Failed to load search results</h3>
      </div>
      <p className={styles.errorMessage}>{error}</p>
      <button type="button" className={styles.retryButton} onClick={onRetry}>
        Retry Search
      </button>
    </div>
  );
}
