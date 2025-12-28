/**
 * Zustand Products Store
 * 
 * Caching Strategy:
 * - Cache product lists, individual products, and categories
 * - Separate cache keys for different queries (pagination, search, category filter)
 * - Reduces API calls and improves app responsiveness
 * - Cache expiry ensures data freshness
 */

import { create } from 'zustand';
import { productsAPI, Product, ProductsResponse } from '@/services/api';

interface ProductState {
  products: Product[];
  currentProduct: Product | null;
  categories: string[];
  total: number;
  skip: number;
  limit: number;
  selectedCategory: string | null;
  isLoading: boolean;
  error: string | null;
  cache: Map<string, { data: any; timestamp: number }>;
  cacheExpiry: number;

  fetchProducts: (limit?: number, skip?: number, forceRefresh?: boolean) => Promise<void>;
  fetchProduct: (id: number, forceRefresh?: boolean) => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  fetchCategories: (forceRefresh?: boolean) => Promise<void>;
  fetchProductsByCategory: (category: string, limit?: number, skip?: number, forceRefresh?: boolean) => Promise<void>;
  setSelectedCategory: (category: string | null) => void;
  clearError: () => void;
  clearCache: () => void;
}

const CACHE_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  currentProduct: null,
  categories: [],
  total: 0,
  skip: 0,
  limit: 10,
  selectedCategory: null,
  isLoading: false,
  error: null,
  cache: new Map(),
  cacheExpiry: CACHE_EXPIRY_TIME,

  fetchProducts: async (limit = 10, skip = 0, forceRefresh = false) => {
    const cacheKey = `products-${limit}-${skip}`;
    const cached = get().cache.get(cacheKey);

    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      const cachedData = cached.data as ProductsResponse;
      set({
        products: cachedData.products,
        total: cachedData.total,
        skip: cachedData.skip,
        limit: cachedData.limit,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await productsAPI.getProducts(limit, skip);
      set({
        products: response.products,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });

      get().cache.set(cacheKey, {
        data: response,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products',
      });
    }
  },

  fetchProduct: async (id: number, forceRefresh = false) => {
    const cacheKey = `product-${id}`;
    const cached = get().cache.get(cacheKey);

    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      set({ currentProduct: cached.data as Product });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const product = await productsAPI.getProduct(id);
      set({
        currentProduct: product,
        isLoading: false,
      });

      get().cache.set(cacheKey, {
        data: product,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch product',
      });
    }
  },

  searchProducts: async (query: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await productsAPI.searchProducts(query);
      set({
        products: response.products,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to search products',
      });
    }
  },

  fetchCategories: async (forceRefresh = false) => {
    const cacheKey = 'categories';
    const cached = get().cache.get(cacheKey);

    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      set({ categories: cached.data as string[] });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await productsAPI.getCategories();
      set({
        categories: response.categories,
        isLoading: false,
      });

      get().cache.set(cacheKey, {
        data: response.categories,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch categories',
      });
    }
  },

  fetchProductsByCategory: async (category: string, limit = 10, skip = 0, forceRefresh = false) => {
    const cacheKey = `products-category-${category}-${limit}-${skip}`;
    const cached = get().cache.get(cacheKey);

    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      const cachedData = cached.data as ProductsResponse;
      set({
        products: cachedData.products,
        total: cachedData.total,
        skip: cachedData.skip,
        limit: cachedData.limit,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await productsAPI.getProductsByCategory(category, limit, skip);
      set({
        products: response.products,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });

      get().cache.set(cacheKey, {
        data: response,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch products by category',
      });
    }
  },

  setSelectedCategory: (category: string | null) => {
    set({ selectedCategory: category });
  },

  clearError: () => {
    set({ error: null });
  },

  clearCache: () => {
    set({ cache: new Map() });
  },
}));

