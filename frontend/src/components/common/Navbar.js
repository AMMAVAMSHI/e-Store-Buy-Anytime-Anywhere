import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { toggleDarkMode } from '../../store/slices/uiSlice';
import { categoryAPI } from '../../services/api';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch,
  FiSun, FiMoon, FiMenu, FiX, FiLogOut,
  FiPackage, FiChevronDown, FiTag
} from 'react-icons/fi';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector(s => s.auth);
  const { darkMode } = useSelector(s => s.ui);
  const { items } = useSelector(s => s.cart);
  const [searchQ, setSearchQ] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryAPI.getAll()
      .then(r => setCategories(r.data?.data || []))
      .catch(() => setCategories([]));
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchQ('');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const cartCount = items?.reduce((s, i) => s + (i.quantity || 0), 0) || 0;

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mr-2 flex-shrink-0">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <FiShoppingCart className="text-white" size={16} />
          </div>
          <span className="font-extrabold text-lg text-gray-900 dark:text-white hidden sm:block">ShopEase</span>
        </Link>

        {/* Categories Dropdown */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setCategoriesOpen(!categoriesOpen)}
            className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <FiTag size={14} />
            Categories
            <FiChevronDown size={12} className={`transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
          </button>
          {categoriesOpen && (
            <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl border dark:border-gray-700 min-w-[180px] py-2 z-50">
              <Link to="/products" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium">
                All Products
              </Link>
              <hr className="my-1 border-gray-100 dark:border-gray-700" />
              {categories.length === 0 ? (
                <p className="px-4 py-2 text-sm text-gray-400">No categories yet</p>
              ) : (
                categories.map(c => (
                  <Link
                    key={c.id}
                    to={`/products?categoryId=${c.id}`}
                    className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    {c.name}
                  </Link>
                ))
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden sm:flex">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-4 pr-10 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600 p-1">
              <FiSearch size={16} />
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Dark Mode */}
          <button
            onClick={() => dispatch(toggleDarkMode())}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Toggle dark mode"
          >
            {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          {/* Wishlist */}
          {user && (
            <Link to="/wishlist" className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800" title="Wishlist">
              <FiHeart size={18} />
            </Link>
          )}

          {/* Cart */}
          <Link to="/cart" className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800" title="Cart">
            <FiShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          {/* User Menu */}
          {user ? (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                  <FiUser size={14} className="text-primary-600" />
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white max-w-[100px] truncate">{user.name}</span>
                <FiChevronDown size={12} className="text-gray-400" />
              </button>
              {userMenuOpen && (
                <div className="absolute top-full right-0 mt-1 bg-white dark:bg-gray-800 rounded-xl shadow-xl border dark:border-gray-700 min-w-[180px] py-2 z-50">
                  <div className="px-4 py-2 border-b dark:border-gray-700">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiUser size={14} /> Profile
                  </Link>
                  <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <FiPackage size={14} /> Orders
                  </Link>
                  <hr className="my-1 border-gray-100 dark:border-gray-700" />
                  <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                    <FiLogOut size={14} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 ml-1">
              <Link to="/login" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="sm:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="sm:hidden bg-white dark:bg-gray-900 border-t dark:border-gray-700 p-4 space-y-3">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <FiSearch size={16} />
            </button>
          </form>

          {/* Categories */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Categories</p>
            <Link to="/products" className="block py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">All Products</Link>
            {categories.map(c => (
              <Link key={c.id} to={`/products?categoryId=${c.id}`} className="block py-2 text-sm text-gray-700 dark:text-gray-300">
                {c.name}
              </Link>
            ))}
          </div>

          <hr className="border-gray-100 dark:border-gray-700" />

          {/* User Actions */}
          {user ? (
            <div className="space-y-1">
              <Link to="/profile" className="flex items-center gap-2 py-2 text-sm text-gray-700 dark:text-gray-300"><FiUser size={14} /> Profile</Link>
              <Link to="/orders" className="flex items-center gap-2 py-2 text-sm text-gray-700 dark:text-gray-300"><FiPackage size={14} /> Orders</Link>
              <Link to="/wishlist" className="flex items-center gap-2 py-2 text-sm text-gray-700 dark:text-gray-300"><FiHeart size={14} /> Wishlist</Link>
              <button onClick={handleLogout} className="flex items-center gap-2 py-2 text-sm text-red-500 w-full"><FiLogOut size={14} /> Logout</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="flex-1 btn-secondary text-center py-2.5 text-sm">Login</Link>
              <Link to="/register" className="flex-1 btn-primary text-center py-2.5 text-sm">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
