import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import { wishlistAPI } from '../../services/api';
import toast from 'react-hot-toast';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});

  useEffect(() => {
    wishlistAPI.get()
      .then(r => setWishlist(r.data?.data || []))
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (productId) => {
    try {
      await wishlistAPI.remove(productId);
      setWishlist(w => w.filter(i => i.product?.id !== productId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleAddToCart = async (productId) => {
    setAddingToCart(prev => ({ ...prev, [productId]: true }));
    try {
      await dispatch(addToCart({ productId, quantity: 1 })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [productId]: false }));
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
        My Wishlist ({wishlist.length})
      </h1>

      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <FiHeart className="mx-auto text-gray-300 mb-4" size={64} />
          <p className="text-gray-500 mb-4">Your wishlist is empty.</p>
          <Link to="/products" className="btn-primary px-8 py-3">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {wishlist.map(item => {
            const p = item.product;
            const img = p?.images?.find(i => i.primary)?.imageUrl
              || p?.images?.[0]?.imageUrl;
            const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(p?.name || 'P')}&background=6366f1&color=fff&size=300`;

            return (
              <div key={item.id} className="card overflow-hidden group">
                <div className="relative aspect-square bg-gray-100 dark:bg-gray-800">
                  <img src={img || placeholder} alt={p?.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => { e.target.src = placeholder; }} />
                  <button onClick={() => handleRemove(p?.id)}
                    className="absolute top-2 right-2 p-1.5 bg-white dark:bg-gray-800 rounded-full shadow text-red-500 hover:bg-red-50 transition-colors">
                    <FiTrash2 size={14} />
                  </button>
                  {p?.discountPercent > 0 && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      -{Math.round(p.discountPercent)}%
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <Link to={`/products/${p?.id}`}
                    className="text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 line-clamp-2">
                    {p?.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-primary-600 font-bold text-sm">
                      ₹{Number(p?.discountedPrice || p?.price || 0).toFixed(0)}
                    </p>
                    {p?.discountPercent > 0 && (
                      <p className="text-xs text-gray-400 line-through">₹{Number(p?.price || 0).toFixed(0)}</p>
                    )}
                  </div>
                  {p?.stockQuantity === 0 ? (
                    <p className="text-xs text-red-500 mt-2 font-medium">Out of Stock</p>
                  ) : (
                    <button
                      onClick={() => handleAddToCart(p?.id)}
                      disabled={addingToCart[p?.id]}
                      className="btn-primary w-full mt-2 py-1.5 text-xs flex items-center justify-center gap-1 disabled:opacity-60">
                      <FiShoppingCart size={12} />
                      <span>{addingToCart[p?.id] ? 'Adding...' : 'Add to Cart'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
