import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { orderAPI, paymentAPI, addressAPI } from '../../services/api';
import { clearCart } from '../../store/slices/cartSlice';
import { FiPlus, FiMapPin, FiCreditCard } from 'react-icons/fi';
import toast from 'react-hot-toast';

const loadRazorpay = () => new Promise(resolve => {
  if (window.Razorpay) { resolve(true); return; }
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const EMPTY_ADDR = { fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', zipCode: '', country: 'India' };

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = useLocation();
  const couponData = state?.couponData;
  const { cart } = useSelector(s => s.cart);
  const { user } = useSelector(s => s.auth);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');
  const [loading, setLoading] = useState(false);
  const [addrLoading, setAddrLoading] = useState(true);
  const [newAddr, setNewAddr] = useState(EMPTY_ADDR);
  const [showForm, setShowForm] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    addressAPI.getAll()
      .then(r => {
        const list = r.data.data || [];
        setAddresses(list);
        if (list.length > 0) setSelectedAddress(list[0].id);
      })
      .catch(console.error)
      .finally(() => setAddrLoading(false));
  }, []);

  const activeItems = cart?.items?.filter(i => !i.savedForLater) || [];
  const subtotal = activeItems.reduce((s, i) => s + (i.product?.discountedPrice || 0) * i.quantity, 0);
  const discount = Number(couponData?.discount || 0);
  const shipping = subtotal >= 500 ? 0 : 49;
  const total = subtotal - discount + shipping;

  const handleAddAddress = async () => {
    if (!newAddr.fullName || !newAddr.phone || !newAddr.addressLine1 || !newAddr.city || !newAddr.state || !newAddr.zipCode) {
      toast.error('Please fill all required address fields');
      return;
    }
    setSavingAddr(true);
    try {
      const r = await addressAPI.add(newAddr);
      const saved = r.data.data;
      setAddresses(prev => [...prev, saved]);
      setSelectedAddress(saved.id);
      setShowForm(false);
      setNewAddr(EMPTY_ADDR);
      toast.success('Address saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally { setSavingAddr(false); }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    if (activeItems.length === 0) { toast.error('Your cart is empty'); return; }
    setLoading(true);
    try {
      const orderRes = await orderAPI.place({
        addressId: selectedAddress,
        paymentMethod,
        couponId: couponData?.couponId || null
      });
      const order = orderRes.data.data;

      if (paymentMethod === 'COD') {
        dispatch(clearCart());
        toast.success('Order placed successfully!');
        navigate(`/orders/${order.id}`);
        return;
      }

      // Razorpay online payment
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load'); return; }

      const payRes = await paymentAPI.createOrder(order.id);
      const { razorpayOrderId, amount, currency, keyId } = payRes.data.data;

      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'ShopEase',
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentAPI.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            dispatch(clearCart());
            toast.success('Payment successful!');
            navigate(`/orders/${order.id}`);
          } catch { toast.error('Payment verification failed'); }
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#2563eb' }
      });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">

          {/* Delivery Address */}
          <div className="card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <FiMapPin className="text-primary-600"/>
              <h2 className="font-bold text-gray-900 dark:text-white">Delivery Address</h2>
            </div>

            {addrLoading ? (
              <div className="space-y-3">
                {[1,2].map(i => <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"/>)}
              </div>
            ) : addresses.length === 0 && !showForm ? (
              <p className="text-gray-500 text-sm mb-3">No saved addresses. Add one below.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {addresses.map(addr => (
                  <label key={addr.id}
                    className={`flex items-start space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      selectedAddress === addr.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}>
                    <input type="radio" name="address" value={addr.id}
                      checked={selectedAddress === addr.id}
                      onChange={() => setSelectedAddress(addr.id)}
                      className="mt-1 text-primary-600"/>
                    <div className="text-sm">
                      <p className="font-semibold text-gray-900 dark:text-white">{addr.fullName} · {addr.phone}</p>
                      <p className="text-gray-600 dark:text-gray-400">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                      <p className="text-gray-500">{addr.city}, {addr.state} — {addr.zipCode}, {addr.country}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <button onClick={() => setShowForm(!showForm)}
              className="flex items-center space-x-2 text-primary-600 text-sm hover:underline">
              <FiPlus size={14}/><span>{showForm ? 'Cancel' : 'Add new address'}</span>
            </button>

            {showForm && (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t dark:border-gray-700 pt-4">
                {[
                  ['fullName', 'Full Name *', 'col-span-1'],
                  ['phone', 'Phone *', 'col-span-1'],
                  ['addressLine1', 'Address Line 1 *', 'col-span-2'],
                  ['addressLine2', 'Address Line 2', 'col-span-2'],
                  ['city', 'City *', 'col-span-1'],
                  ['state', 'State *', 'col-span-1'],
                  ['zipCode', 'PIN Code *', 'col-span-1'],
                  ['country', 'Country', 'col-span-1']
                ].map(([key, label, span]) => (
                  <div key={key} className={span}>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
                    <input className="input text-sm" placeholder={label.replace(' *', '')}
                      value={newAddr[key]}
                      onChange={e => setNewAddr(p => ({ ...p, [key]: e.target.value }))}/>
                  </div>
                ))}
                <div className="col-span-2">
                  <button onClick={handleAddAddress} disabled={savingAddr}
                    className="btn-primary py-2 px-6 text-sm">
                    {savingAddr ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <FiCreditCard className="text-primary-600"/>
              <h2 className="font-bold text-gray-900 dark:text-white">Payment Method</h2>
            </div>
            <div className="space-y-3">
              {[
                ['ONLINE', 'Online Payment (Razorpay)', 'Pay securely via UPI, Card, or Net Banking'],
                ['COD', 'Cash on Delivery', 'Pay when your order arrives']
              ].map(([val, label, desc]) => (
                <label key={val}
                  className={`flex items-start space-x-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                    paymentMethod === val
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}>
                  <input type="radio" name="payment" value={val}
                    checked={paymentMethod === val}
                    onChange={() => setPaymentMethod(val)}
                    className="mt-0.5 text-primary-600"/>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
                    <p className="text-xs text-gray-500">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="card p-6 h-fit sticky top-20">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm mb-5 max-h-56 overflow-y-auto">
            {activeItems.map(item => (
              <div key={item.id} className="flex justify-between text-gray-600 dark:text-gray-400">
                <span className="truncate flex-1 pr-2">{item.product?.name} ×{item.quantity}</span>
                <span className="shrink-0">₹{(item.product?.discountedPrice * item.quantity).toFixed(0)}</span>
              </div>
            ))}
          </div>
          <div className="border-t dark:border-gray-700 pt-3 space-y-2 text-sm mb-5">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Coupon Discount</span><span>-₹{discount.toFixed(0)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                {shipping === 0 ? 'FREE' : `₹${shipping}`}
              </span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base border-t dark:border-gray-700 pt-2">
              <span>Total</span><span>₹{total.toFixed(0)}</span>
            </div>
          </div>
          <button onClick={handlePlaceOrder} disabled={loading || activeItems.length === 0}
            className="btn-primary w-full py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Processing...' : paymentMethod === 'COD' ? 'Place Order' : `Pay ₹${total.toFixed(0)}`}
          </button>
          {shipping > 0 && (
            <p className="text-xs text-center text-gray-400 mt-3">
              Add ₹{(500 - subtotal).toFixed(0)} more for free shipping
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
