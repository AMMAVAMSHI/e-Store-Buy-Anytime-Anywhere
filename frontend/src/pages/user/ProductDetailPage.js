import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { productAPI, reviewAPI, wishlistAPI } from '../../services/api';
import { addToCart } from '../../store/slices/cartSlice';
import { FiStar, FiShoppingCart, FiHeart, FiTruck, FiShield, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prod, rev] = await Promise.all([
          productAPI.getById(id),
          reviewAPI.getByProduct(id, { page: 0, size: 10 })
        ]);
        setProduct(prod.data.data);
        setReviews(rev.data.data?.content || []);
      } catch {
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  // Check if already in wishlist
  useEffect(() => {
    if (!user) return;
    wishlistAPI.get()
      .then(r => {
        const list = r.data?.data || [];
        setInWishlist(list.some(w => w.product?.id === Number(id)));
      })
      .catch(() => {});
  }, [user, id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAddingToCart(true);
    try {
      await dispatch(addToCart({ productId: product.id, quantity })).unwrap();
      toast.success(`${quantity} item(s) added to cart!`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) { navigate('/login'); return; }
    setWishlistLoading(true);
    try {
      if (inWishlist) {
        await wishlistAPI.remove(product.id);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(product.id);
        setInWishlist(true);
        toast.success('Added to wishlist!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Wishlist update failed');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!reviewForm.comment.trim()) { toast.error('Please write a review'); return; }
    setSubmittingReview(true);
    try {
      const res = await reviewAPI.add({ ...reviewForm, productId: product.id });
      setReviews(prev => [res.data.data, ...prev]);
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
    </div>
  );
  if (!product) return null;

  const images = product.images || [];
  const primaryImage = images[selectedImage]?.imageUrl
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6366f1&color=fff&size=500`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-12 mb-12">

        {/* Images */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 mb-4">
            <img src={primaryImage} alt={product.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6366f1&color=fff&size=500`; }} />
          </div>
          {images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${
                    i === selectedImage ? 'border-primary-600' : 'border-gray-200 dark:border-gray-700'
                  }`}>
                  <img src={img.imageUrl} alt="" className="w-full h-full object-cover"
                    onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6366f1&color=fff&size=80`; }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-sm text-primary-600 font-medium mb-2">{product.category?.name}</p>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{product.name}</h1>
          {product.brand && <p className="text-gray-500 text-sm mb-4">{product.brand}</p>}

          {/* Rating */}
          <div className="flex items-center space-x-3 mb-4">
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} size={16}
                  className={i < Math.round(Number(product.averageRating) || 0)
                    ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
              ))}
            </div>
            <span className="text-sm text-gray-500">{product.totalReviews} reviews</span>
          </div>

          {/* Price */}
          <div className="mb-6">
            <span className="text-4xl font-bold text-gray-900 dark:text-white">
              ₹{Number(product.discountedPrice || product.price).toFixed(0)}
            </span>
            {product.discountPercent > 0 && (
              <div className="flex items-center space-x-3 mt-1">
                <span className="text-gray-400 line-through text-lg">₹{Number(product.price).toFixed(0)}</span>
                <span className="bg-green-100 text-green-700 text-sm font-bold px-2 py-0.5 rounded-full">
                  {Number(product.discountPercent).toFixed(0)}% off
                </span>
              </div>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{product.description}</p>

          {/* Stock */}
          <div className="mb-6">
            {product.stockQuantity > 0 ? (
              <p className="text-green-600 font-medium flex items-center gap-1">
                <FiCheck size={16} /> {product.stockQuantity} in stock
              </p>
            ) : (
              <p className="text-red-500 font-medium">Out of stock</p>
            )}
          </div>

          {/* Quantity + Actions */}
          {product.stockQuantity > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border dark:border-gray-700 rounded-lg overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium text-gray-700 dark:text-gray-300">−</button>
                <span className="px-4 py-2 font-medium text-gray-900 dark:text-white">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stockQuantity, q + 1))}
                  className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium text-gray-700 dark:text-gray-300">+</button>
              </div>
            </div>
          )}

          <div className="flex gap-3 mb-6">
            <button onClick={handleAddToCart}
              disabled={!product.stockQuantity || addingToCart}
              className="btn-primary flex items-center gap-2 px-8 py-3 disabled:bg-gray-300 disabled:cursor-not-allowed flex-1">
              <FiShoppingCart />
              <span>{addingToCart ? 'Adding...' : product.stockQuantity ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>
            <button onClick={handleWishlistToggle} disabled={wishlistLoading}
              className={`px-4 py-3 rounded-xl border-2 transition-colors ${
                inWishlist
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-500'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-red-300'
              }`}
              title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}>
              <FiHeart className={inWishlist ? 'fill-red-500' : ''} size={20} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: FiTruck, text: 'Free delivery on orders over ₹500' },
              { icon: FiShield, text: '1 year warranty included' }
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-gray-500">
                <Icon className="text-primary-600 shrink-0" size={16} />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Customer Reviews</h2>
        {user && (
          <form onSubmit={handleReviewSubmit} className="border-b dark:border-gray-700 pb-6 mb-6">
            <h3 className="font-medium text-gray-900 dark:text-white mb-4">Write a Review</h3>
            <div className="flex items-center gap-2 mb-4">
              {[1,2,3,4,5].map(r => (
                <button key={r} type="button" onClick={() => setReviewForm(f => ({...f, rating: r}))}>
                  <FiStar size={24}
                    className={r <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                </button>
              ))}
            </div>
            <input className="input mb-3 w-full" placeholder="Review title (optional)"
              value={reviewForm.title} onChange={e => setReviewForm(f => ({...f, title: e.target.value}))} />
            <textarea className="input mb-3 h-24 resize-none w-full" placeholder="Share your experience..."
              value={reviewForm.comment} onChange={e => setReviewForm(f => ({...f, comment: e.target.value}))} required />
            <button type="submit" disabled={submittingReview} className="btn-primary">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
        <div className="space-y-4">
          {reviews.map(r => (
            <div key={r.id} className="border-b dark:border-gray-700 pb-4 last:border-0">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                  <span className="text-primary-700 dark:text-primary-400 text-sm font-bold">
                    {r.user?.name?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{r.user?.name}</p>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <FiStar key={i} size={11}
                        className={i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                    ))}
                  </div>
                </div>
              </div>
              {r.title && <p className="font-medium text-gray-900 dark:text-white text-sm mb-1">{r.title}</p>}
              <p className="text-gray-600 dark:text-gray-400 text-sm">{r.comment}</p>
            </div>
          ))}
          {reviews.length === 0 && (
            <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
