import React from 'react';
import styles from '../app/search.module.css';

interface SearchBarProps {
  query: string;
  onChange: (value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  onClear: () => void;
  isLoading: boolean;
}

export function SearchBar({
  query,
  onChange,
  onSubmit,
  onClear,
  isLoading,
}: SearchBarProps) {
  return (
    <form
      className={styles.searchForm}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(e);
      }}
    >
      <div className={styles.searchInputWrapper}>
        <svg
          className={styles.searchIcon}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          width="20"
          height="20"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>

        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search products by name or description (e.g., 'wireless headphones', '4k monitor')..."
          value={query}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search products"
        />

        {query && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={onClear}
            title="Clear search"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      <button
        type="submit"
        className={styles.searchButton}
        disabled={isLoading}
      >
        {isLoading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
