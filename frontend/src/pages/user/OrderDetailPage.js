import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import { FiPackage, FiMapPin, FiCreditCard, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','OUT_FOR_DELIVERY','DELIVERED'];
const STATUS_COLORS = {
  PENDING:'bg-yellow-100 text-yellow-700', CONFIRMED:'bg-blue-100 text-blue-700',
  PROCESSING:'bg-indigo-100 text-indigo-700', SHIPPED:'bg-purple-100 text-purple-700',
  OUT_FOR_DELIVERY:'bg-orange-100 text-orange-700', DELIVERED:'bg-green-100 text-green-700',
  CANCELLED:'bg-red-100 text-red-700', RETURN_REQUESTED:'bg-pink-100 text-pink-700', RETURNED:'bg-gray-100 text-gray-700'
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getById(id).then(r => setOrder(r.data.data)).catch(() => navigate('/orders')).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    try {
      const r = await orderAPI.cancel(id);
      setOrder(r.data.data);
      toast.success('Order cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel'); }
  };

  const handleReturn = async () => {
    try {
      const r = await orderAPI.return(id);
      setOrder(r.data.data);
      toast.success('Return requested');
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot return'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"/></div>;
  if (!order) return null;

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/orders')} className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6">
        <FiArrowLeft /><span>Back to Orders</span>
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{order.orderNumber}</h1>
          <p className="text-gray-500 text-sm">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`badge text-sm px-3 py-1 ${STATUS_COLORS[order.status]}`}>{order.status}</span>
      </div>

      {/* Progress tracker */}
      {!['CANCELLED','RETURN_REQUESTED','RETURNED'].includes(order.status) && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    i <= stepIndex ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                    {i < stepIndex ? '✓' : i + 1}
                  </div>
                  <p className={`text-xs mt-1 text-center hidden sm:block ${i <= stepIndex ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
                    {step.replace('_', ' ')}
                  </p>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-1 mx-1 rounded ${i < stepIndex ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`}/>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Delivery Address */}
        <div className="card p-5">
          <div className="flex items-center space-x-2 mb-3"><FiMapPin className="text-primary-600"/><h3 className="font-semibold text-gray-900 dark:text-white">Delivery Address</h3></div>
          <p className="font-medium text-gray-900 dark:text-white">{order.address?.fullName}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">{order.address?.phone}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">{order.address?.addressLine1}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">{order.address?.city}, {order.address?.state} - {order.address?.zipCode}</p>
        </div>
        {/* Payment Info */}
        <div className="card p-5">
          <div className="flex items-center space-x-2 mb-3"><FiCreditCard className="text-primary-600"/><h3 className="font-semibold text-gray-900 dark:text-white">Payment Info</h3></div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Method: <span className="font-medium text-gray-900 dark:text-white">{order.paymentMethod}</span></p>
          <p className="text-sm text-gray-600 dark:text-gray-400">Status: <span className={`font-medium ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-yellow-600'}`}>{order.paymentStatus}</span></p>
          <div className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Subtotal</span><span>₹{order.subtotal?.toFixed(0)}</span></div>
            {order.discountAmount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{order.discountAmount?.toFixed(0)}</span></div>}
            <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Shipping</span><span>{order.shippingCharge === 0 ? 'FREE' : `₹${order.shippingCharge}`}</span></div>
            <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t dark:border-gray-700 pt-1"><span>Total</span><span>₹{order.totalAmount?.toFixed(0)}</span></div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="card p-6 mb-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Order Items</h3>
        <div className="space-y-4">
          {order.items?.map(item => (
            <div key={item.id} className="flex items-center space-x-4 border-b dark:border-gray-700 pb-4 last:border-0 last:pb-0">
              <img src={item.productImage || 'https://via.placeholder.com/60'} alt={item.productName}
                className="w-16 h-16 object-cover rounded-lg bg-gray-100"
                onError={e => {e.target.src='https://via.placeholder.com/60';}}/>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white text-sm">{item.productName}</p>
                <p className="text-gray-500 text-sm">₹{item.price?.toFixed(0)} × {item.quantity}</p>
              </div>
              <p className="font-bold text-gray-900 dark:text-white">₹{item.total?.toFixed(0)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-3">
        {['PENDING','CONFIRMED','PROCESSING'].includes(order.status) && (
          <button onClick={handleCancel} className="px-6 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium">
            Cancel Order
          </button>
        )}
        {order.status === 'DELIVERED' && (
          <button onClick={handleReturn} className="px-6 py-2 border border-orange-500 text-orange-500 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 text-sm font-medium">
            Request Return
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderDetailPage;
