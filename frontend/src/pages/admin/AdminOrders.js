import React, { useEffect, useState } from 'react';
import { orderAPI } from '../../services/api';
import { FiEye, FiChevronDown } from 'react-icons/fi';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['CONFIRMED','PROCESSING','SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'];
const STATUS_COLORS = {
  PENDING:'bg-yellow-100 text-yellow-700', CONFIRMED:'bg-blue-100 text-blue-700',
  PROCESSING:'bg-indigo-100 text-indigo-700', SHIPPED:'bg-purple-100 text-purple-700',
  OUT_FOR_DELIVERY:'bg-orange-100 text-orange-700', DELIVERED:'bg-green-100 text-green-700',
  CANCELLED:'bg-red-100 text-red-700', RETURN_REQUESTED:'bg-pink-100 text-pink-700'
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = (page = 0) => {
    setLoading(true);
    orderAPI.getAll({ page, size: 15 })
      .then(r => {
        const d = r.data.data;
        setOrders(d.content || []);
        setPagination({ page: d.number, totalPages: d.totalPages });
      }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const r = await orderAPI.updateStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? r.data.data : o));
      if (selectedOrder?.id === orderId) setSelectedOrder(r.data.data);
      toast.success('Status updated!');
    } catch { toast.error('Update failed'); }
    finally { setUpdatingId(null); }
  };

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Orders</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Orders Table */}
        <div className={`${selectedOrder ? 'lg:col-span-2' : 'lg:col-span-3'} card overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  {['Order #','Customer','Amount','Payment','Status','Date','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-700">
                {loading ? [...Array(8)].map((_,i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(7)].map((_,j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"/></td>)}
                  </tr>
                )) : orders.map(order => (
                  <tr key={order.id}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${selectedOrder?.id === order.id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
                    onClick={() => setSelectedOrder(order)}>
                    <td className="px-4 py-3 font-mono text-xs text-primary-600">{order.orderNumber}</td>
                    <td className="px-4 py-3 text-gray-900 dark:text-white">{order.user?.name}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">₹{order.totalAmount?.toFixed(0)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-500'}`}>{order.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="relative">
                        <select value={order.status}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                          disabled={updatingId === order.id}
                          className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 cursor-pointer appearance-none pr-6">
                          <option value={order.status}>{order.status}</option>
                          {STATUS_OPTIONS.filter(s => s !== order.status).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination.totalPages > 1 && (
            <div className="flex justify-center space-x-2 p-4 border-t dark:border-gray-700">
              {[...Array(pagination.totalPages)].map((_,i) => (
                <button key={i} onClick={() => loadOrders(i)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium ${pagination.page === i ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
                  {i+1}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Order Detail Panel */}
        {selectedOrder && (
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Order Detail</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-lg">×</button>
            </div>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-gray-400 uppercase font-medium mb-1">Order Number</p>
                <p className="font-mono text-primary-600">{selectedOrder.orderNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-medium mb-1">Customer</p>
                <p className="text-gray-900 dark:text-white">{selectedOrder.user?.name}</p>
                <p className="text-gray-500">{selectedOrder.user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-medium mb-1">Delivery Address</p>
                <p className="text-gray-700 dark:text-gray-300">{selectedOrder.address?.addressLine1}</p>
                <p className="text-gray-500">{selectedOrder.address?.city}, {selectedOrder.address?.state} - {selectedOrder.address?.zipCode}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-medium mb-2">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map(item => (
                    <div key={item.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                      <div className="flex items-center space-x-2">
                        <img src={item.productImage || 'https://via.placeholder.com/32'} alt=""
                          className="w-8 h-8 rounded object-cover bg-gray-200"
                          onError={e => {e.target.src='https://via.placeholder.com/32';}}/>
                        <div>
                          <p className="text-xs font-medium text-gray-900 dark:text-white line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-gray-400">×{item.quantity}</p>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-gray-900 dark:text-white">₹{item.total?.toFixed(0)}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t dark:border-gray-700 pt-3 space-y-1">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{selectedOrder.subtotal?.toFixed(0)}</span></div>
                {selectedOrder.discountAmount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{selectedOrder.discountAmount?.toFixed(0)}</span></div>}
                <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{selectedOrder.shippingCharge === 0 ? 'FREE' : `₹${selectedOrder.shippingCharge}`}</span></div>
                <div className="flex justify-between font-bold text-gray-900 dark:text-white"><span>Total</span><span>₹{selectedOrder.totalAmount?.toFixed(0)}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
