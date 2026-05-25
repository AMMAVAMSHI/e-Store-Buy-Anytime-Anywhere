import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';

const loadUser = () => {
  try { return JSON.parse(localStorage.getItem('user')) || null; }
  catch { return null; }
};

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.register(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.login(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid email or password');
  }
});

const persist = (payload) => {
  // Normalize roles to always be a plain array
  const normalized = {
    ...payload,
    roles: Array.isArray(payload.roles) ? payload.roles : Array.from(payload.roles || [])
  };
  localStorage.setItem('user', JSON.stringify(normalized));
  localStorage.setItem('token', normalized.token);
  return normalized;
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadUser(),
    token: localStorage.getItem('token') || null,
    isLoading: false,
    error: null
  },
  reducers: {
    logout: (state) => {
      state.user = null; state.token = null; state.error = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      toast.success('Logged out successfully');
    },
    clearError: (state) => { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending,   (s) => { s.isLoading = true; s.error = null; })
      .addCase(register.fulfilled, (s, a) => {
        s.isLoading = false;
        const u = persist(a.payload);
        s.user = u; s.token = u.token;
        toast.success('Account created! Welcome to ShopEase.');
      })
      .addCase(register.rejected,  (s, a) => {
        s.isLoading = false; s.error = a.payload;
        toast.error(a.payload || 'Registration failed');
      })
      .addCase(login.pending,   (s) => { s.isLoading = true; s.error = null; })
      .addCase(login.fulfilled, (s, a) => {
        s.isLoading = false;
        const u = persist(a.payload);
        s.user = u; s.token = u.token;
        toast.success('Welcome back!');
      })
      .addCase(login.rejected,  (s, a) => {
        s.isLoading = false; s.error = a.payload;
        toast.error(a.payload || 'Login failed');
      });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
