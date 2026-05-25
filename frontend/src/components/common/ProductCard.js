import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiHeart, FiStar } from 'react-icons/fi';
import { addToCart } from '../../store/slices/cartSlice';
import { wishlistAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  if (!product) return null;

  const {
    id, name = 'Unnamed Product', brand, price = 0,
    discountedPrice, discountPercent = 0, stockQuantity = 0,
    averageRating = 0, totalReviews = 0, images = [], category,
  } = product;

  const finalPrice = discountedPrice || price;
  const img = images?.find(i => i.primary || i.isPrimary)?.imageUrl || images?.[0]?.imageUrl;
  const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=300&bold=true`;

  const handleAddToCart = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    try {
      await dispatch(addToCart({ productId: id, quantity: 1 })).unwrap();
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (wishlistLoading) return;
    setWishlistLoading(true);
    try {
      if (wishlistAdded) {
        await wishlistAPI.remove(id);
        setWishlistAdded(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(id);
        setWishlistAdded(true);
        toast.success('Added to wishlist!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wishlist update failed');
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <Link to={`/products/${id}`} className="card group overflow-hidden flex flex-col hover:shadow-lg transition-all duration-200">
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 dark:bg-gray-800 overflow-hidden">
        <img src={img || placeholder} alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={e => { e.target.src = placeholder; }} loading="lazy" />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            -{Math.round(discountPercent)}%
          </span>
        )}

        {/* Out of Stock overlay */}
        {stockQuantity === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}

        {/* Wishlist button — always visible on hover, always on mobile */}
        <button onClick={handleWishlist} disabled={wishlistLoading}
          className={`absolute top-2 right-2 p-1.5 rounded-full shadow transition-all
            ${wishlistAdded
              ? 'bg-red-500 text-white'
              : 'bg-white/90 dark:bg-gray-800/90 text-gray-500 dark:text-gray-400 hover:text-red-500'}
            opacity-0 group-hover:opacity-100 sm:opacity-100 disabled:opacity-50`}
          title={wishlistAdded ? 'Remove from wishlist' : 'Add to wishlist'}>
          <FiHeart size={14} className={wishlistAdded ? 'fill-white' : ''} />
        </button>

        {/* Add to Cart overlay on hover */}
        {stockQuantity > 0 && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-200 p-2">
            <button onClick={handleAddToCart}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold py-2 rounded-lg flex items-center justify-center gap-2 shadow-lg">
              <FiShoppingCart size={14} /> Add to Cart
            </button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        {brand && <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5 truncate">{brand}</p>}
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1 mb-2 leading-snug">{name}</h3>
        {averageRating > 0 && (
          <div className="flex items-center gap-1 mb-1.5">
            <FiStar size={11} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {Number(averageRating).toFixed(1)} ({totalReviews})
            </span>
          </div>
        )}
        {category?.name && <p className="text-xs text-primary-600 dark:text-primary-400 mb-1.5">{category.name}</p>}
        <div className="flex items-center gap-2 mt-auto">
          <span className="text-base font-bold text-gray-900 dark:text-white">
            ₹{Number(finalPrice).toLocaleString('en-IN')}
          </span>
          {discountPercent > 0 && (
            <span className="text-xs text-gray-400 line-through">₹{Number(price).toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
