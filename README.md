# Frontend Technical Assessment

A production-ready frontend application built with Next.js 14, Material UI, Zustand, and NextAuth. This application demonstrates modern React development practices, state management, authentication, and API integration.

## 🚀 Project Overview

This is a complete frontend assessment project that includes:

- **Authentication System**: Secure login using NextAuth with DummyJSON API
- **Users Module**: Browse, search, and view detailed user information
- **Products Module**: Browse, search, filter by category, and view detailed product information
- **State Management**: Zustand stores with intelligent caching
- **Responsive Design**: Mobile and desktop optimized UI
- **Performance Optimizations**: React.memo, useCallback, useMemo

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI Library**: Material UI (MUI) v5
- **State Management**: Zustand
- **Authentication**: NextAuth.js
- **API**: DummyJSON REST API (https://dummyjson.com)

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn or pnpm

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd assessment-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key-here-change-in-production
   ```
   
   **Note**: Generate a secure random string for `NEXTAUTH_SECRET`. You can use:
   ```bash
   openssl rand -base64 32
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Authentication

### Login Credentials

The application uses the DummyJSON authentication API. You can use the following demo credentials:

- **Username**: `emilys`
- **Password**: `emilyspass`

### How Authentication Works

1. User enters credentials on the login page
2. Credentials are sent to DummyJSON API (`POST /auth/login`)
3. On success, the response includes a JWT token
4. Token is stored in Zustand store (persisted to localStorage)
5. NextAuth session is created with the token
6. Protected routes check authentication status before rendering

### Protected Routes

All routes except `/login` are protected. Unauthenticated users are automatically redirected to the login page.

## 📁 Folder Structure

```
assessment-frontend/
├── app/                          # Next.js App Router pages
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/   # NextAuth API routes
│   ├── dashboard/                # Dashboard page
│   ├── login/                    # Login page
│   ├── products/                 # Products pages
│   │   ├── [id]/                 # Product detail page
│   │   └── page.tsx              # Products list page
│   ├── users/                    # Users pages
│   │   ├── [id]/                 # User detail page
│   │   └── page.tsx              # Users list page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page (redirects to dashboard)
│   └── globals.css               # Global styles
├── components/                   # Reusable React components
│   ├── Pagination.tsx            # Pagination component
│   ├── ProductCard.tsx           # Product card component
│   ├── ProtectedRoute.tsx        # Route protection wrapper
│   ├── SearchBar.tsx             # Search input component
│   └── UserTable.tsx             # Users table component
├── services/                     # API service layer
│   └── api.ts                    # DummyJSON API integration
├── store/                        # Zustand state stores
│   ├── authStore.ts              # Authentication store
│   ├── productStore.ts           # Products store
│   └── userStore.ts              # Users store
├── theme/                        # Material UI theme
│   └── muiTheme.ts               # Custom MUI theme configuration
├── .env.local                    # Environment variables (not in git)
├── .gitignore
├── next.config.js                # Next.js configuration
├── package.json
├── README.md
└── tsconfig.json                 # TypeScript configuration
```

## 🎯 Features

### Users Module

- **Users List Page** (`/users`)
  - Responsive MUI Table displaying user information
  - Columns: Name, Email, Gender, Phone, Company
  - Search functionality (searches by name, email, etc.)
  - API-based pagination (limit & skip)
  - Click on a user row to view details

- **User Detail Page** (`/users/[id]`)
  - Complete user profile information
  - Personal details, address, company information
  - Responsive card-based layout
  - Back navigation to users list

### Products Module

- **Products List Page** (`/products`)
  - Grid layout with product cards
  - Each card shows: Image, Title, Price, Rating, Category
  - Search functionality
  - Category dropdown filter
  - API-based pagination

- **Product Detail Page** (`/products/[id]`)
  - Image carousel (using MUI ImageList)
  - Full product description
  - Specifications (dimensions, weight, stock, etc.)
  - Reviews section
  - Discount information
  - Back navigation to products list

### Dashboard

- Overview page with navigation cards
- Quick access to Users and Products modules
- User welcome message
- Logout functionality

## 🧠 State Management with Zustand

### Why Zustand?

Zustand was chosen for this project because:

1. **Lightweight**: Minimal boilerplate compared to Redux
2. **Simple API**: Easy to learn and use, intuitive syntax
3. **TypeScript Support**: Built-in TypeScript support with excellent type inference
4. **No Providers**: Can be used anywhere without wrapping components in providers
5. **Performance**: Optimized for minimal re-renders
6. **Persistence**: Built-in middleware for localStorage persistence
7. **Perfect for Small-Medium Apps**: Ideal for projects of this scale

### Store Structure

#### Auth Store (`store/authStore.ts`)
- Manages authentication state
- Handles login/logout
- Persists auth token to localStorage
- Provides `isAuthenticated` flag for route protection

#### User Store (`store/userStore.ts`)
- Manages users list and individual user data
- Implements caching to avoid redundant API calls
- Handles search functionality
- Manages pagination state

#### Product Store (`store/productStore.ts`)
- Manages products list and individual product data
- Implements caching for products and categories
- Handles search and category filtering
- Manages pagination state

## 💾 Caching Strategy

### Why Caching?

Caching is implemented to:

1. **Reduce API Calls**: Avoid redundant requests for the same data
2. **Improve Performance**: Instant data loading from cache
3. **Better UX**: Faster page transitions and navigation
4. **Rate Limiting**: Reduce risk of hitting API rate limits
5. **Offline Resilience**: Cached data available even with network issues

### How Caching Works

1. **Cache Keys**: Unique keys based on query parameters
   - List: `users-{limit}-{skip}` or `products-{limit}-{skip}`
   - Single item: `user-{id}` or `product-{id}`
   - Category: `products-category-{category}-{limit}-{skip}`

2. **Cache Expiry**: 5 minutes (configurable)
   - Data older than 5 minutes is considered stale
   - Stale data triggers a fresh API call

3. **Force Refresh**: Optional `forceRefresh` parameter to bypass cache

4. **Cache Storage**: In-memory Map structure in Zustand stores

### Example Usage

```typescript
// Fetch users (uses cache if available)
await fetchUsers(10, 0);

// Force refresh (bypass cache)
await fetchUsers(10, 0, true);
```

## ⚡ Performance Optimizations

### React.memo

Components are wrapped with `React.memo` to prevent unnecessary re-renders:
- `UserTable`
- `ProductCard`
- `SearchBar`
- `Pagination`

### useCallback

Event handlers use `useCallback` to maintain referential equality:
- Search handlers
- Pagination handlers
- Click handlers

### useMemo

Computed values use `useMemo` to avoid recalculation:
- Total pages calculation
- Current page calculation
- Formatted prices
- Filtered/sorted data

### API-Side Pagination

All pagination is handled on the API side using `limit` and `skip` parameters. This ensures:
- Only necessary data is fetched
- Fast initial load times
- Scalable for large datasets

## 🎨 UI & Responsiveness

### Material UI Theme

Custom theme configuration includes:
- Primary and secondary color schemes
- Custom typography
- Consistent spacing and borders
- Hover effects and transitions

### Responsive Design

- **Mobile**: Single column layouts, stacked components
- **Tablet**: 2-column grids, optimized spacing
- **Desktop**: Multi-column grids, full feature set

All pages are fully responsive using MUI's Grid system and breakpoints.

## 🚦 Running the Application

### Development Mode

```bash
npm run dev
```

Runs on [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## 📝 API Integration

The application integrates with [DummyJSON](https://dummyjson.com) REST API:

### Endpoints Used

**Authentication:**
- `POST /auth/login` - User login

**Users:**
- `GET /users?limit={limit}&skip={skip}` - Get users list
- `GET /users/{id}` - Get user details
- `GET /users/search?q={query}` - Search users

**Products:**
- `GET /products?limit={limit}&skip={skip}` - Get products list
- `GET /products/{id}` - Get product details
- `GET /products/search?q={query}` - Search products
- `GET /products/categories` - Get all categories
- `GET /products/category/{category}` - Get products by category

## 🔒 Security Considerations

1. **Environment Variables**: Sensitive data stored in `.env.local` (not committed to git)
2. **Token Storage**: Auth tokens stored in localStorage (consider httpOnly cookies for production)
3. **Route Protection**: All routes except login are protected
4. **Error Handling**: User-friendly error messages without exposing sensitive information

## 🐛 Known Limitations & Future Improvements

### Current Limitations

1. **Search Pagination**: Search results don't support pagination (API limitation)
2. **Cache Persistence**: Cache is in-memory only (cleared on page refresh)
3. **Error Recovery**: Limited retry logic for failed API calls
4. **Loading States**: Some loading states could be more granular

### Potential Improvements

1. **Offline Support**: Service workers for offline functionality
2. **Infinite Scroll**: Alternative to pagination for better UX
3. **Advanced Filtering**: Multi-filter support for products
4. **User Preferences**: Save user preferences (theme, items per page)
5. **Analytics**: Track user interactions and page views
6. **Testing**: Add unit and integration tests
7. **Accessibility**: Enhanced ARIA labels and keyboard navigation
8. **Internationalization**: Multi-language support

## 📄 License

This project is created for assessment purposes.

## 👤 Author

Frontend Technical Assessment Project

---



