import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [], featured: [], newArrivals: [],
    selectedProduct: null, isLoading: false, error: null,
    pagination: { page: 0, size: 12, totalPages: 0, totalElements: 0 },
    filters: { category: '', brand: '', minPrice: '', maxPrice: '', sortBy: 'createdAt', sortDir: 'desc' }
  },
  reducers: {
    setProducts: (state, action) => { state.products = action.payload; },
    setFeatured: (state, action) => { state.featured = action.payload; },
    setNewArrivals: (state, action) => { state.newArrivals = action.payload; },
    setSelectedProduct: (state, action) => { state.selectedProduct = action.payload; },
    setLoading: (state, action) => { state.isLoading = action.payload; },
    setError: (state, action) => { state.error = action.payload; },
    setPagination: (state, action) => { state.pagination = action.payload; },
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    resetFilters: (state) => {
      state.filters = { category: '', brand: '', minPrice: '', maxPrice: '', sortBy: 'createdAt', sortDir: 'desc' };
    }
  }
});

export const {
  setProducts, setFeatured, setNewArrivals, setSelectedProduct,
  setLoading, setError, setPagination, setFilters, resetFilters
} = productSlice.actions;
export default productSlice.reducer;
