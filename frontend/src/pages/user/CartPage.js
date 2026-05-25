import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, removeFromCart, updateCartQty } from '../../store/slices/cartSlice';
import { cartAPI } from '../../services/api';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, isLoading } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [applying, setApplying] = useState(false);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user]);

  const activeItems = cart?.items?.filter(i => !i.savedForLater) || [];
  const subtotal = activeItems.reduce(
    (sum, i) => sum + (Number(i.product?.discountedPrice) || Number(i.product?.price) || 0) * i.quantity, 0
  );
  const discount   = Number(couponData?.discount || 0);
  const shipping   = subtotal > 0 && subtotal < 500 ? 49 : 0;
  const total      = subtotal - discount + shipping;

  const handleQtyChange = async (item, newQty) => {
    if (newQty < 1) {
      // qty → 0: remove the item
      setUpdating(p => ({ ...p, [item.id]: true }));
      try {
        await dispatch(removeFromCart(item.id)).unwrap();
        toast.success('Item removed from cart');
      } catch { toast.error('Failed to remove item'); }
      finally { setUpdating(p => ({ ...p, [item.id]: false })); }
      return;
    }
    if (newQty > item.product?.stockQuantity) {
      toast.error(`Only ${item.product.stockQuantity} in stock`);
      return;
    }
    setUpdating(p => ({ ...p, [item.id]: true }));
    try {
      await dispatch(updateCartQty({ itemId: item.id, quantity: newQty })).unwrap();
    } catch { toast.error('Failed to update quantity'); }
    finally { setUpdating(p => ({ ...p, [item.id]: false })); }
  };

  const handleRemove = async (itemId) => {
    try {
      await dispatch(removeFromCart(itemId)).unwrap();
      toast.success('Item removed from cart');
    } catch { toast.error('Failed to remove item'); }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplying(true);
    try {
      const res = await cartAPI.applyCoupon(couponCode.trim());
      setCouponData(res.data?.data);
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired coupon');
    } finally { setApplying(false); }
  };

  const getProductImageUrl = (item) => {
    return item.productImageUrl || null;
  };
  const getProductImage = (product) => {
    if (!product?.images?.length) return null;
    const primary = product.images.find(i => i.primary || i.isPrimary);
    return primary?.imageUrl || product.images[0]?.imageUrl || null;
  };

  // Loading skeleton
  if (isLoading && !cart) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-8 animate-pulse" />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 flex items-center gap-4 animate-pulse">
              <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Empty cart
  if (!isLoading && activeItems.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <FiShoppingBag className="mx-auto text-gray-300 mb-4" size={64} />
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Add some products to get started.</p>
      <Link to="/products" className="btn-primary px-8 py-3">Shop Now</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
        Shopping Cart ({activeItems.length} item{activeItems.length !== 1 ? 's' : ''})
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {activeItems.map(item => {
            const imgUrl = item.productImageUrl || getProductImage(item.product);
            const placeholder = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product?.name || 'P')}&background=6366f1&color=fff&size=80`;
            const price = Number(item.product?.discountedPrice || item.product?.price || 0);
            const itemTotal = price * item.quantity;
            const busy = updating[item.id];

            return (
              <div key={item.id} className="card p-4 flex items-center gap-4">
                {/* Image */}
                <img src={imgUrl || placeholder} alt={item.product?.name}
                  className="w-20 h-20 object-cover rounded-lg bg-gray-100 shrink-0"
                  onError={e => { e.target.src = placeholder; }} />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product?.id}`}
                    className="font-medium text-gray-900 dark:text-white hover:text-primary-600 line-clamp-2 text-sm">
                    {item.product?.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-primary-600 font-bold text-sm">₹{price.toFixed(0)}</p>
                    {item.product?.discountPercent > 0 && (
                      <p className="text-gray-400 line-through text-xs">₹{Number(item.product?.price||0).toFixed(0)}</p>
                    )}
                  </div>
                  {item.product?.stockQuantity < 5 && item.product?.stockQuantity > 0 && (
                    <p className="text-xs text-orange-500 mt-0.5">Only {item.product.stockQuantity} left!</p>
                  )}
                </div>

                {/* Qty controls */}
                <div className={`flex items-center border dark:border-gray-700 rounded-lg overflow-hidden ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
                  <button onClick={() => handleQtyChange(item, item.quantity - 1)}
                    className="px-2.5 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <FiMinus size={13} />
                  </button>
                  <span className="px-3 py-2 text-sm font-medium text-gray-900 dark:text-white min-w-[32px] text-center">
                    {busy ? '...' : item.quantity}
                  </span>
                  <button onClick={() => handleQtyChange(item, item.quantity + 1)}
                    className="px-2.5 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <FiPlus size={13} />
                  </button>
                </div>

                {/* Item total */}
                <p className="font-bold text-gray-900 dark:text-white w-20 text-right text-sm shrink-0">
                  ₹{itemTotal.toFixed(0)}
                </p>

                {/* Remove */}
                <button onClick={() => handleRemove(item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg shrink-0"
                  title="Remove item">
                  <FiTrash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-5 text-lg">Order Summary</h3>
            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal ({activeItems.length} items)</span>
                <span>₹{subtotal.toFixed(0)}</span>
              </div>
              {couponData && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span className="flex items-center gap-1">
                    <FiTag size={12} /> Coupon ({couponCode})
                  </span>
                  <span>-₹{discount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t dark:border-gray-700 pt-3 flex justify-between font-bold text-gray-900 dark:text-white text-base">
                <span>Total</span>
                <span>₹{total.toFixed(0)}</span>
              </div>
            </div>

            {/* Coupon input */}
            {!couponData ? (
              <div className="flex gap-2 mb-5">
                <input className="input text-sm flex-1" placeholder="Coupon code"
                  value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()} />
                <button onClick={handleApplyCoupon} disabled={applying || !couponCode.trim()}
                  className="btn-secondary text-sm px-3 whitespace-nowrap disabled:opacity-50">
                  {applying ? '...' : 'Apply'}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2 mb-5">
                <span className="text-green-700 dark:text-green-400 text-sm font-medium flex items-center gap-1">
                  <FiTag size={12} /> {couponCode} applied
                </span>
                <button onClick={() => { setCouponData(null); setCouponCode(''); }}
                  className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            )}

            <button onClick={() => navigate('/checkout', { state: { couponData } })}
              className="btn-primary w-full py-3 text-base font-semibold">
              Proceed to Checkout →
            </button>
          </div>

          {shipping > 0 && (
            <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                🚚 Add ₹{(500 - subtotal).toFixed(0)} more for <strong>FREE shipping!</strong>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
