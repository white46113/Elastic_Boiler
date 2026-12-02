import { SearchProductsParams, SearchProductsResponse } from './types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:4000';

export async function fetchProductSearch(
  params: SearchProductsParams = {},
): Promise<SearchProductsResponse> {
  const url = new URL(`${API_BASE_URL}/products/search`);


  if (params.q?.trim()) {
    url.searchParams.set('q', params.q.trim());
  }
  if (params.page && params.page > 0) {
    url.searchParams.set('page', params.page.toString());
  }
  if (params.limit && params.limit > 0) {
    url.searchParams.set('limit', params.limit.toString());
  }

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => res.statusText);
    throw new Error(
      `Search API returned error (${res.status}): ${errorText || res.statusText}`,
    );
  }

  return res.json();
}
