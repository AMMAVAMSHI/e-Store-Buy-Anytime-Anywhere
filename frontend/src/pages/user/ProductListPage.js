import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import { FiFilter, FiX, FiSearch } from 'react-icons/fi';

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    categoryId: searchParams.get('categoryId') || '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0,
    size: 12
  });

  useEffect(() => {
    categoryAPI.getAll()
      .then(r => setCategories(r.data?.data || []))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(() => {
    const q = searchParams.get('q');
    const catId = searchParams.get('categoryId');
    setLoading(true);

    const activeFilters = {
      ...filters,
      categoryId: catId || filters.categoryId || undefined,
      brand: filters.brand || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
    };

    const load = q
      ? productAPI.search(q, { page: filters.page, size: filters.size })
      : productAPI.filter(activeFilters);

    load
      .then(r => {
        const d = r.data?.data;
        if (d) {
          setProducts(d.content || []);
          setPagination({ page: d.number || 0, totalPages: d.totalPages || 0, totalElements: d.totalElements || 0 });
        }
      })
      .catch(err => {
        console.error('Failed to load products:', err);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [filters, searchParams]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Sync categoryId from URL params into filter state
  useEffect(() => {
    const catId = searchParams.get('categoryId');
    if (catId) {
      setFilters(f => ({ ...f, categoryId: catId, page: 0 }));
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim() });
    } else {
      setSearchParams({});
    }
    setFilters(f => ({ ...f, page: 0 }));
  };

  const clearFilters = () => {
    setFilters({ categoryId: '', brand: '', minPrice: '', maxPrice: '', sortBy: 'createdAt', sortDir: 'desc', page: 0, size: 12 });
    setSearchParams({});
    setSearchInput('');
  };

  const FilterPanel = () => (
    <div className="card p-6 space-y-6 sticky top-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
        <button onClick={clearFilters} className="text-xs text-primary-600 hover:underline">Clear all</button>
      </div>

      {/* Search */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Search</h4>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Search products..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            className="input text-sm flex-1"
          />
          <button type="submit" className="btn-primary px-3 py-2">
            <FiSearch />
          </button>
        </form>
      </div>

      {/* Category */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Category</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="radio"
              name="cat"
              checked={!filters.categoryId}
              onChange={() => {
                setFilters(f => ({ ...f, categoryId: '', page: 0 }));
                setSearchParams(p => { p.delete('categoryId'); return p; });
              }}
              className="text-primary-600"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">All Categories</span>
          </label>
          {categories.map(c => (
            <label key={c.id} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="cat"
                checked={filters.categoryId === String(c.id)}
                onChange={() => {
                  setFilters(f => ({ ...f, categoryId: String(c.id), page: 0 }));
                  setSearchParams({ categoryId: String(c.id) });
                }}
                className="text-primary-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">{c.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Price Range (₹)</h4>
        <div className="flex space-x-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value, page: 0 }))}
            className="input text-sm"
          />
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value, page: 0 }))}
            className="input text-sm"
          />
        </div>
      </div>

      {/* Sort By */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Sort By</h4>
        <select
          value={`${filters.sortBy}-${filters.sortDir}`}
          onChange={e => {
            const [sortBy, sortDir] = e.target.value.split('-');
            setFilters(f => ({ ...f, sortBy, sortDir, page: 0 }));
          }}
          className="input text-sm w-full"
        >
          <option value="createdAt-desc">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="averageRating-desc">Top Rated</option>
          <option value="name-asc">Name: A to Z</option>
        </select>
      </div>
    </div>
  );

  const pageTitle = () => {
    const q = searchParams.get('q');
    const catId = searchParams.get('categoryId') || filters.categoryId;
    if (q) return `Results for "${q}"`;
    if (catId) {
      const cat = categories.find(c => String(c.id) === String(catId));
      return cat ? cat.name : 'Products';
    }
    return 'All Products';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Mobile search bar */}
      <div className="mb-4 md:hidden">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Search products..."
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            className="input flex-1"
          />
          <button type="submit" className="btn-primary px-4">
            <FiSearch />
          </button>
        </form>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{pageTitle()}</h1>
          <p className="text-sm text-gray-500 mt-1">{pagination.totalElements} products found</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden btn-secondary flex items-center space-x-2 gap-1"
        >
          {showFilters ? <FiX /> : <FiFilter />}
          <span>{showFilters ? 'Hide' : 'Filters'}</span>
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`w-64 shrink-0 ${showFilters ? 'block' : 'hidden'} md:block`}>
          <FilterPanel />
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-xl" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-500 text-lg">No products found.</p>
              <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
              {pagination.totalPages > 1 && (
                <div className="flex justify-center space-x-2 flex-wrap gap-2">
                  <button
                    disabled={filters.page === 0}
                    onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40"
                  >
                    ← Prev
                  </button>
                  {[...Array(Math.min(pagination.totalPages, 10))].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setFilters(f => ({ ...f, page: i }))}
                      className={`w-9 h-9 rounded-lg text-sm font-medium ${
                        pagination.page === i
                          ? 'bg-primary-600 text-white'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    disabled={filters.page >= pagination.totalPages - 1}
                    onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListPage;
