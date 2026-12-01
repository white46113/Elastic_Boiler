'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SearchBar } from '../components/SearchBar';
import { ProductList } from '../components/ProductList';
import { Pagination } from '../components/Pagination';
import { LoadingState, EmptyState, ErrorState } from '../components/StateViews';
import { fetchProductSearch } from '../lib/api';
import { Product, SearchProductsResponse } from '../lib/types';
import { useDebounce } from '../lib/useDebounce';
import styles from './search.module.css';

export default function SearchPage() {
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9; // 3 columns x 3 rows grid

  const [products, setProducts] = useState<Product[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce the input for automatic querying (300ms)
  const debouncedQuery = useDebounce(searchInput, 300);

  const executeSearch = useCallback(
    async (queryText: string, page: number) => {
      setIsLoading(true);
      setError(null);

      try {
        const response: SearchProductsResponse = await fetchProductSearch({
          q: queryText,
          page,
          limit: pageSize,
        });

        setProducts(response.products);
        setTotalResults(response.totalResults);
        setTotalPages(response.totalPages);
      } catch (err: any) {
        setError(err?.message || 'An unexpected error occurred while fetching products.');
        setProducts([]);
        setTotalResults(0);
        setTotalPages(0);
      } finally {
        setIsLoading(false);
      }
    },
    [pageSize],
  );

  // Trigger search when debounced query or page changes
  useEffect(() => {
    executeSearch(debouncedQuery, currentPage);
  }, [debouncedQuery, currentPage, executeSearch]);

  const handleInputChange = (value: string) => {
    setSearchInput(value);
    setCurrentPage(1); // Reset to page 1 on new query
  };

  const handleClear = () => {
    setSearchInput('');
    setCurrentPage(1);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    executeSearch(searchInput, 1);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className={styles.pageWrapper}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>Product Search</h1>
          <div className={styles.badgeStack}>
            <span className={styles.techBadge}>Elasticsearch 8</span>
            <span className={styles.techBadge}>NestJS API</span>
          </div>
        </div>
        <p className={styles.subtitle}>
          Full-text product search across names and descriptions powered by Elasticsearch.
        </p>
      </header>

      {/* Search Input & Controls */}
      <SearchBar
        query={searchInput}
        onChange={handleInputChange}
        onSubmit={handleSubmit}
        onClear={handleClear}
        isLoading={isLoading}
      />

      {/* Status Bar */}
      <div className={styles.statusBar}>
        <span>
          {isLoading
            ? 'Searching...'
            : totalResults > 0
              ? `Found ${totalResults} products${
                  debouncedQuery.trim() ? ` for "${debouncedQuery.trim()}"` : ''
                }`
              : '0 products found'}
        </span>
        {totalResults > 0 && <span>Page {currentPage} of {totalPages}</span>}
      </div>

      {/* Content States */}
      {error && <ErrorState error={error} onRetry={() => executeSearch(debouncedQuery, currentPage)} />}

      {isLoading ? (
        <LoadingState />
      ) : products.length > 0 ? (
        <>
          <ProductList products={products} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalResults={totalResults}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            isLoading={isLoading}
          />
        </>
      ) : (
        !error && <EmptyState query={debouncedQuery} onReset={handleClear} />
      )}
    </main>
  );
}
