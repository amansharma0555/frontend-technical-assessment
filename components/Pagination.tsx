'use client';

import React, { useMemo } from 'react';
import { Box, Pagination as MuiPagination, Typography } from '@mui/material';

interface PaginationProps {
  total: number;
  limit: number;
  skip: number;
  onPageChange: (page: number) => void;
}

/**
 * Pagination Component
 * 
 * Reusable pagination component with total count display.
 * Uses useMemo to calculate total pages for performance.
 */
const Pagination = React.memo(({ total, limit, skip, onPageChange }: PaginationProps) => {
  const currentPage = useMemo(() => Math.floor(skip / limit) + 1, [skip, limit]);
  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);
  const startItem = useMemo(() => skip + 1, [skip]);
  const endItem = useMemo(() => Math.min(skip + limit, total), [skip, limit, total]);

  const handleChange = useMemo(
    () => (event: React.ChangeEvent<unknown>, page: number) => {
      onPageChange(page);
    },
    [onPageChange]
  );

  if (total === 0) {
    return null;
  }

  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      flexWrap="wrap"
      gap={2}
      sx={{ mt: 4, mb: 2 }}
    >
      <Typography variant="body2" color="text.secondary">
        Showing {startItem} - {endItem} of {total}
      </Typography>
      <MuiPagination
        count={totalPages}
        page={currentPage}
        onChange={handleChange}
        color="primary"
        size="large"
        showFirstButton
        showLastButton
      />
    </Box>
  );
});

Pagination.displayName = 'Pagination';

export default Pagination;

