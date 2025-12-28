'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  Typography,
  Grid,
  AppBar,
  Toolbar,
  Button,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import ProtectedRoute from '@/components/ProtectedRoute';
import ProductCard from '@/components/ProductCard';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';
import { useProductStore } from '@/store/productStore';

function ProductsContent() {
  const router = useRouter();

  const {
    products,
    categories = [], // ✅ SAFETY FALLBACK
    total,
    limit,
    skip,
    selectedCategory,
    isLoading,
    error,
    fetchProducts,
    searchProducts,
    fetchCategories,
    fetchProductsByCategory,
    setSelectedCategory,
    clearError,
  } = useProductStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch initial data
  useEffect(() => {
    fetchProducts(limit, 0);
    fetchCategories();
  }, [fetchProducts, fetchCategories, limit]);

  // Handle category change
  const handleCategoryChange = useCallback(
    (category: string) => {
      setSelectedCategory(category === 'all' ? null : category);
      setSearchQuery('');
      setCurrentPage(1);

      if (category === 'all') {
        fetchProducts(limit, 0);
      } else {
        fetchProductsByCategory(category, limit, 0);
      }
    },
    [setSelectedCategory, fetchProducts, fetchProductsByCategory, limit]
  );

  // Handle search
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setSelectedCategory(null);
      setCurrentPage(1);

      if (query.trim()) {
        searchProducts(query);
      } else {
        fetchProducts(limit, 0);
      }
    },
    [searchProducts, fetchProducts, setSelectedCategory, limit]
  );

  // Handle pagination
  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
      const newSkip = (page - 1) * limit;

      if (searchQuery.trim()) {
        // Search pagination intentionally simplified
        searchProducts(searchQuery);
      } else if (selectedCategory) {
        fetchProductsByCategory(selectedCategory, limit, newSkip);
      } else {
        fetchProducts(limit, newSkip);
      }
    },
    [
      fetchProducts,
      fetchProductsByCategory,
      searchProducts,
      limit,
      searchQuery,
      selectedCategory,
    ]
  );

  return (
    <>
      {/* Top App Bar */}
      <AppBar position="static">
        <Toolbar>
          <Button
            color="inherit"
            startIcon={<ArrowBackIcon />}
            onClick={() => router.push('/dashboard')}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Products
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Products Catalog
        </Typography>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>
            {error}
          </Alert>
        )}

        {/* Search & Filter */}
        <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flexGrow: 1, minWidth: 200 }}>
            <SearchBar onSearch={handleSearch} placeholder="Search products..." />
          </Box>

          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={selectedCategory ?? 'all'}
              label="Category"
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <MenuItem value="all">All Categories</MenuItem>

              {categories.length === 0 ? (
                <MenuItem disabled>Loading categories...</MenuItem>
              ) : (
                categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>
        </Box>

        {/* Content */}
        {isLoading ? (
          <Box display="flex" justifyContent="center" minHeight="400px">
            <Typography>Loading products...</Typography>
          </Box>
        ) : products.length === 0 ? (
          <Box display="flex" justifyContent="center" minHeight="400px">
            <Typography color="text.secondary">No products found</Typography>
          </Box>
        ) : (
          <>
            <Grid container spacing={3}>
              {products.map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <ProductCard product={product} />
                </Grid>
              ))}
            </Grid>

            {!searchQuery && (
              <Pagination
                total={total}
                limit={limit}
                skip={skip}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </Container>
    </>
  );
}

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <ProductsContent />
    </ProtectedRoute>
  );
}
