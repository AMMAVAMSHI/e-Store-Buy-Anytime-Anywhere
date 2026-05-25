import React, { useEffect, useState } from 'react';
import { adminAPI, orderAPI } from '../../services/api';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiTrendingUp, FiClock } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between mb-3">
      <p className="text-sm text-gray-500">{label}</p>
      <div className={`p-2 rounded-xl ${color}`}><Icon size={18} /></div>
    </div>
    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700', CONFIRMED: 'bg-blue-100 text-blue-700',
  PROCESSING: 'bg-indigo-100 text-indigo-700', SHIPPED: 'bg-purple-100 text-purple-700',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-700', DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700'
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sample monthly data for chart
  const chartData = [
    { month: 'Jan', revenue: 45000 }, { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 38000 }, { month: 'Apr', revenue: 71000 },
    { month: 'May', revenue: 63000 }, { month: 'Jun', revenue: 88000 },
    { month: 'Jul', revenue: 75000 }, { month: 'Aug', revenue: 92000 },
    { month: 'Sep', revenue: 67000 }, { month: 'Oct', revenue: 84000 },
    { month: 'Nov', revenue: 110000 }, { month: 'Dec', revenue: 125000 }
  ];

  useEffect(() => {
    Promise.all([
      adminAPI.getDashboard(),
      orderAPI.getAll({ page: 0, size: 8 })
    ]).then(([statsRes, ordersRes]) => {
      setStats(statsRes.data.data);
      setRecentOrders(ordersRes.data.data?.content || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {[...Array(8)].map((_, i) => <div key={i} className="card p-5 h-28 bg-gray-100 dark:bg-gray-700" />)}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiUsers} label="Total Users" value={stats?.totalUsers || 0} color="bg-blue-50 text-blue-600 dark:bg-blue-900/30" sub="Registered accounts" />
        <StatCard icon={FiPackage} label="Total Products" value={stats?.totalProducts || 0} color="bg-purple-50 text-purple-600 dark:bg-purple-900/30" sub="Active listings" />
        <StatCard icon={FiShoppingBag} label="Total Orders" value={stats?.totalOrders || 0} color="bg-orange-50 text-orange-600 dark:bg-orange-900/30" sub={`${stats?.pendingOrders || 0} pending`} />
        <StatCard icon={FiDollarSign} label="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`} color="bg-green-50 text-green-600 dark:bg-green-900/30" sub="All time" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiTrendingUp} label="Delivered" value={stats?.deliveredOrders || 0} color="bg-green-50 text-green-600 dark:bg-green-900/30" />
        <StatCard icon={FiClock} label="Pending" value={stats?.pendingOrders || 0} color="bg-yellow-50 text-yellow-600 dark:bg-yellow-900/30" />
        <StatCard icon={FiPackage} label="Categories" value={stats?.totalCategories || 0} color="bg-pink-50 text-pink-600 dark:bg-pink-900/30" />
        <StatCard icon={FiShoppingBag} label="Cancelled" value={stats?.cancelledOrders || 0} color="bg-red-50 text-red-600 dark:bg-red-900/30" />
      </div>

      {/* Revenue Chart */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-900 dark:text-white mb-6">Monthly Revenue Overview</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
            <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Orders */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b dark:border-gray-700">
                {['Order #', 'Customer', 'Amount', 'Payment', 'Status', 'Date'].map(h => (
                  <th key={h} className="pb-3 font-semibold text-gray-500 dark:text-gray-400 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="py-3 pr-4 font-mono text-xs text-primary-600">{order.orderNumber}</td>
                  <td className="py-3 pr-4 text-gray-900 dark:text-white">{order.user?.name}</td>
                  <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">₹{order.totalAmount?.toFixed(0)}</td>
                  <td className="py-3 pr-4">
                    <span className={`badge text-xs ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`badge text-xs ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                  </td>
                  <td className="py-3 text-gray-500 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-400">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
