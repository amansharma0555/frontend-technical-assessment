/**
 * Zustand Users Store
 * 
 * Caching Strategy:
 * - Cache fetched user lists and individual users in memory
 * - Avoid redundant API calls when data is already available
 * - Improve performance and reduce API rate limiting
 * - Better user experience with instant data loading
 */

import { create } from 'zustand';
import { usersAPI, User, UsersResponse } from '@/services/api';

interface UserState {
  users: User[];
  currentUser: User | null;
  total: number;
  skip: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  // Cache key: `${limit}-${skip}` for list, `user-${id}` for single user
  cache: Map<string, { data: any; timestamp: number }>;
  cacheExpiry: number; // 5 minutes

  fetchUsers: (limit?: number, skip?: number, forceRefresh?: boolean) => Promise<void>;
  fetchUser: (id: number, forceRefresh?: boolean) => Promise<void>;
  searchUsers: (query: string) => Promise<void>;
  clearError: () => void;
  clearCache: () => void;
}

const CACHE_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  currentUser: null,
  total: 0,
  skip: 0,
  limit: 10,
  isLoading: false,
  error: null,
  cache: new Map(),
  cacheExpiry: CACHE_EXPIRY_TIME,

  fetchUsers: async (limit = 10, skip = 0, forceRefresh = false) => {
    const cacheKey = `users-${limit}-${skip}`;
    const cached = get().cache.get(cacheKey);

    // Return cached data if available and not expired
    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      const cachedData = cached.data as UsersResponse;
      set({
        users: cachedData.users,
        total: cachedData.total,
        skip: cachedData.skip,
        limit: cachedData.limit,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await usersAPI.getUsers(limit, skip);
      set({
        users: response.users,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });

      // Cache the response
      get().cache.set(cacheKey, {
        data: response,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users',
      });
    }
  },

  fetchUser: async (id: number, forceRefresh = false) => {
    const cacheKey = `user-${id}`;
    const cached = get().cache.get(cacheKey);

    // Return cached data if available and not expired
    if (!forceRefresh && cached && Date.now() - cached.timestamp < get().cacheExpiry) {
      set({ currentUser: cached.data as User });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const user = await usersAPI.getUser(id);
      set({
        currentUser: user,
        isLoading: false,
      });

      // Cache the response
      get().cache.set(cacheKey, {
        data: user,
        timestamp: Date.now(),
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch user',
      });
    }
  },

  searchUsers: async (query: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await usersAPI.searchUsers(query);
      set({
        users: response.users,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to search users',
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  clearCache: () => {
    set({ cache: new Map() });
  },
}));

