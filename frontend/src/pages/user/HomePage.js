import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import { FiArrowRight, FiSearch, FiShoppingBag, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';

const HomePage = () => {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      productAPI.getFeatured(),
      productAPI.getNewArrivals(),
      categoryAPI.getAll()
    ]).then(([featRes, newRes, catRes]) => {
      if (featRes.status === 'fulfilled') setFeatured(featRes.value.data?.data || []);
      if (newRes.status === 'fulfilled') setNewArrivals(newRes.value.data?.data || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value.data?.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) navigate(`/products?q=${encodeURIComponent(searchQ.trim())}`);
  };

  const CATEGORY_COLORS = [
    'from-purple-500 to-indigo-600',
    'from-pink-500 to-rose-600',
    'from-orange-500 to-amber-600',
    'from-teal-500 to-cyan-600',
    'from-green-500 to-emerald-600',
    'from-blue-500 to-sky-600',
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-purple-800 text-white py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.05]" />
        <div className="relative max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
            Shop Everything<br /><span className="text-yellow-300">You Love</span>
          </h1>
          <p className="text-primary-200 text-lg md:text-xl mb-10 max-w-xl mx-auto">
            Discover thousands of products at unbeatable prices with fast delivery
          </p>
          <form onSubmit={handleSearch} className="flex max-w-lg mx-auto gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                placeholder="Search for products, brands..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-300 text-base shadow-lg"
              />
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            </div>
            <button type="submit" className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold px-6 rounded-xl transition-colors shadow-lg whitespace-nowrap">
              Search
            </button>
          </form>
          <div className="mt-6 flex justify-center gap-4 text-sm text-primary-200">
            <Link to="/products" className="hover:text-white transition-colors">Browse All</Link>
            {categories.slice(0, 3).map(c => (
              <Link key={c.id} to={`/products?categoryId=${c.id}`} className="hover:text-white transition-colors">{c.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 py-4">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-3 gap-4 text-center text-sm">
          {[
            { icon: FiTruck, text: 'Free Shipping', sub: 'On orders above ₹499' },
            { icon: FiShield, text: 'Secure Payment', sub: '100% safe checkout' },
            { icon: FiRefreshCw, text: 'Easy Returns', sub: '30-day return policy' },
          ].map(({ icon: Icon, text, sub }) => (
            <div key={text} className="flex flex-col items-center gap-1">
              <Icon className="text-primary-600 text-xl" />
              <p className="font-semibold text-gray-900 dark:text-white hidden sm:block">{text}</p>
              <p className="text-gray-500 text-xs hidden md:block">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Shop by Category</h2>
            <Link to="/products" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {categories.slice(0, 12).map((cat, idx) => (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="group"
              >
                <div className={`bg-gradient-to-br ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} rounded-2xl p-5 text-white text-center transition-transform group-hover:-translate-y-1 shadow-md`}>
                  <div className="text-3xl mb-2 font-bold">{cat.name[0]?.toUpperCase()}</div>
                  <p className="text-sm font-semibold leading-tight">{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {(loading || featured.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">⭐ Featured Products</h2>
            <Link to="/products?featured=true" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-xl" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FiShoppingBag size={40} className="mx-auto mb-3" />
              <p>No featured products yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {featured.slice(0, 10).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      )}

      {/* New Arrivals */}
      {(loading || newArrivals.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 py-8 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🆕 New Arrivals</h2>
            <Link to="/products?sortBy=createdAt&sortDir=desc" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-xl" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : newArrivals.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>No new arrivals yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {newArrivals.slice(0, 10).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      )}

      {/* Empty state if no products at all */}
      {!loading && featured.length === 0 && newArrivals.length === 0 && categories.length === 0 && (
        <section className="max-w-2xl mx-auto px-4 py-24 text-center">
          <FiShoppingBag size={64} className="mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Store is Empty</h2>
          <p className="text-gray-500 mb-6">Login as admin to add categories and products to get started.</p>
          <Link to="/login" className="btn-primary inline-flex items-center gap-2">
            Login <FiArrowRight />
          </Link>
        </section>
      )}
    </div>
  );
};

export default HomePage;
