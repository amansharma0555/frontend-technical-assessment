'use client';

import { useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  CircularProgress,
  AppBar,
  Toolbar,
  Alert,
  Chip,
  Rating,
  ImageList,
  ImageListItem,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useProductStore } from '@/store/productStore';

function ProductDetailContent() {
  const router = useRouter();
  const params = useParams();
  const productId = useMemo(() => Number(params.id), [params.id]);
  const { currentProduct, isLoading, error, fetchProduct, clearError } = useProductStore();

  useEffect(() => {
    if (productId) {
      fetchProduct(productId);
    }
  }, [productId, fetchProduct]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <>
        <AppBar position="static">
          <Toolbar>
            <Button
              color="inherit"
              startIcon={<ArrowBackIcon />}
              onClick={() => router.push('/products')}
            >
              Back to Products
            </Button>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Alert severity="error" onClose={clearError}>
            {error}
          </Alert>
        </Container>
      </>
    );
  }

  if (!currentProduct) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h6">Product not found</Typography>
      </Container>
    );
  }

  const formattedPrice = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(currentProduct.price);
  const discountPrice = currentProduct.discountPercentage
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
        currentProduct.price * (1 - currentProduct.discountPercentage / 100)
      )
    : null;

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Button
            color="inherit"
            startIcon={<ArrowBackIcon />}
            onClick={() => router.push('/products')}
          >
            Back to Products
          </Button>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Product Details
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                {currentProduct.images && currentProduct.images.length > 0 ? (
                  <ImageList cols={1} rowHeight={400}>
                    {currentProduct.images.map((image, index) => (
                      <ImageListItem key={index}>
                        <Box
                          component="img"
                          src={image}
                          alt={currentProduct.title}
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                          }}
                        />
                      </ImageListItem>
                    ))}
                  </ImageList>
                ) : (
                  <Box
                    component="img"
                    src={currentProduct.thumbnail}
                    alt={currentProduct.title}
                    sx={{
                      width: '100%',
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h4" component="h1" gutterBottom>
                  {currentProduct.title}
                </Typography>

                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Rating value={currentProduct.rating} readOnly precision={0.1} />
                  <Typography variant="body2" color="text.secondary">
                    ({currentProduct.rating}) • {currentProduct.reviews?.length || 0} reviews
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Typography variant="h5" color="primary">
                    {discountPrice || formattedPrice}
                  </Typography>
                  {currentProduct.discountPercentage && (
                    <>
                      <Typography variant="body1" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                        {formattedPrice}
                      </Typography>
                      <Chip label={`${currentProduct.discountPercentage}% OFF`} color="error" size="small" />
                    </>
                  )}
                </Box>

                <Chip label={currentProduct.category} color="secondary" sx={{ mb: 2 }} />
                {currentProduct.brand && (
                  <Chip label={currentProduct.brand} color="primary" sx={{ mb: 2, ml: 1 }} />
                )}

                <Typography variant="body1" paragraph sx={{ mt: 2 }}>
                  {currentProduct.description}
                </Typography>

                <Grid container spacing={2} sx={{ mt: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Stock
                    </Typography>
                    <Typography variant="body1">{currentProduct.stock} units</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      SKU
                    </Typography>
                    <Typography variant="body1">{currentProduct.sku}</Typography>
                  </Grid>
                  {currentProduct.weight && (
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Weight
                      </Typography>
                      <Typography variant="body1">{currentProduct.weight} kg</Typography>
                    </Grid>
                  )}
                  {currentProduct.dimensions && (
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Dimensions
                      </Typography>
                      <Typography variant="body1">
                        {currentProduct.dimensions.width} × {currentProduct.dimensions.height} × {currentProduct.dimensions.depth} cm
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            {currentProduct.reviews && currentProduct.reviews.length > 0 && (
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Reviews
                  </Typography>
                  {currentProduct.reviews.map((review, index) => (
                    <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < currentProduct.reviews.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Rating value={review.rating} readOnly size="small" />
                        <Typography variant="body2" color="text.secondary">
                          {review.reviewerName} • {new Date(review.date).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Typography variant="body2">{review.comment}</Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default function ProductDetailPage() {
  return (
    <ProtectedRoute>
      <ProductDetailContent />
    </ProtectedRoute>
  );
}

