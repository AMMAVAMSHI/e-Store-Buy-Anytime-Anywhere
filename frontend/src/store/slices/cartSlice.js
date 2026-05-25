import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await cartAPI.get();
    return res.data?.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addToCart = createAsyncThunk('cart/add', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const res = await cartAPI.add(productId, quantity);
    return res.data?.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login to add to cart');
  }
});

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try {
    const res = await cartAPI.remove(itemId);
    return res.data?.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const updateCartQty = createAsyncThunk('cart/updateQty', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const res = await cartAPI.update(itemId, quantity);
    return res.data?.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null,
    items: [],
    totalPrice: 0,
    isLoading: false,
    error: null
  },
  reducers: {
  clearCart: (state) => {
    state.cart = null;
    state.items = [];
    state.totalPrice = 0;
  },

  clearCartState: (state) => {
    state.cart = null;
    state.items = [];
    state.totalPrice = 0;
  }
},
  extraReducers: (builder) => {
    const handleFulfilled = (state, action) => {
      state.isLoading = false;
      state.cart = action.payload;
      state.items = action.payload?.items || [];
      state.totalPrice = action.payload?.totalPrice || 0;
    };

    builder
      .addCase(fetchCart.pending, (state) => { state.isLoading = true; })
      .addCase(fetchCart.fulfilled, handleFulfilled)
      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        // Don't show error on fetch - user may not be logged in
      })
      .addCase(addToCart.pending, (state) => { state.isLoading = true; })
      .addCase(addToCart.fulfilled, handleFulfilled)
      .addCase(addToCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(removeFromCart.pending, (state) => { state.isLoading = true; })
      .addCase(removeFromCart.fulfilled, handleFulfilled)
      .addCase(removeFromCart.rejected, (state, action) => { state.isLoading = false; })
      .addCase(updateCartQty.pending, (state) => { state.isLoading = true; })
      .addCase(updateCartQty.fulfilled, handleFulfilled)
      .addCase(updateCartQty.rejected, (state, action) => { state.isLoading = false; });
  }
});



export const { clearCart, clearCartState } = cartSlice.actions;

export default cartSlice.reducer;
