'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Box,
  Typography,
  AppBar,
  Toolbar,
  Button,
  Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ProtectedRoute from '@/components/ProtectedRoute';
import UserTable from '@/components/UserTable';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';
import { useUserStore } from '@/store/userStore';

function UsersContent() {
  const router = useRouter();
  const { users, total, limit, skip, isLoading, error, fetchUsers, searchUsers, clearError } = useUserStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch users on mount
  useEffect(() => {
    fetchUsers(limit, 0);
  }, [fetchUsers, limit]);

  // Handle search
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setCurrentPage(1);
      if (query.trim()) {
        searchUsers(query);
      } else {
        fetchUsers(limit, 0);
      }
    },
    [searchUsers, fetchUsers, limit]
  );

  // Handle pagination
  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page);
      const newSkip = (page - 1) * limit;
      if (searchQuery.trim()) {
        // If searching, we can't paginate search results easily
        // So we'll just fetch the first page of search results
        searchUsers(searchQuery);
      } else {
        fetchUsers(limit, newSkip);
      }
    },
    [fetchUsers, searchUsers, limit, searchQuery]
  );

  // Handle user click
  const handleUserClick = useCallback(
    (userId: number) => {
      router.push(`/users/${userId}`);
    },
    [router]
  );

  return (
    <>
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
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Users
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Users Management
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>
            {error}
          </Alert>
        )}

        <SearchBar onSearch={handleSearch} placeholder="Search users by name, email..." />

        <UserTable users={users} isLoading={isLoading} onUserClick={handleUserClick} />

        {!searchQuery && (
          <Pagination
            total={total}
            limit={limit}
            skip={skip}
            onPageChange={handlePageChange}
          />
        )}
      </Container>
    </>
  );
}

export default function UsersPage() {
  return (
    <ProtectedRoute>
      <UsersContent />
    </ProtectedRoute>
  );
}

