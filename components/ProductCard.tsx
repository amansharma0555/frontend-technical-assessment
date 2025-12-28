'use client';

import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Chip,
  Rating,
} from '@mui/material';
import { Product } from '@/services/api';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
}

/**
 * ProductCard Component
 * 
 * Displays product information in a card format.
 * Memoized to prevent unnecessary re-renders.
 */
const ProductCard = React.memo(({ product }: ProductCardProps) => {
  const router = useRouter();

  const handleClick = useMemo(
    () => () => {
      router.push(`/products/${product.id}`);
    },
    [router, product.id]
  );

  const formattedPrice = useMemo(
    () => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(product.price),
    [product.price]
  );

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4,
        },
      }}
      onClick={handleClick}
    >
      <CardMedia
        component="img"
        height="200"
        image={product.thumbnail || product.images[0]}
        alt={product.title}
        sx={{ objectFit: 'contain', p: 1 }}
      />
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" component="h2" gutterBottom noWrap>
          {product.title}
        </Typography>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Rating value={product.rating} readOnly precision={0.1} size="small" />
          <Typography variant="body2" color="text.secondary">
            ({product.rating})
          </Typography>
        </Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="h6" color="primary">
            {formattedPrice}
          </Typography>
          <Chip label={product.category} size="small" color="secondary" />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
          {product.description.length > 100
            ? `${product.description.substring(0, 100)}...`
            : product.description}
        </Typography>
      </CardContent>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;

