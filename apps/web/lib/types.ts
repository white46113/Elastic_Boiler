export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  brand: string;
  price: number;
  tags: string[];
  imageUrl?: string | null;
  createdAt: string;
}

export interface SearchProductsResponse {
  products: Product[];
  totalResults: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

export interface SearchProductsParams {
  q?: string;
  page?: number;
  limit?: number;
}
