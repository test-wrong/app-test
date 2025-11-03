import React, { useState, useEffect } from 'react';
import { Package, ShoppingCart, DollarSign, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import StatsCard from './StatsCard';
import Chart from './Chart';
import RecentOrders from './RecentOrders';
import { apiService, Order } from '../services/api';

export default function VendorDashboard() {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [completedOrders, setCompletedOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const userId = localStorage.getItem('user_id');

        const itemsResponse = await apiService.getAllItems(userId ? parseInt(userId) : undefined);
        if (itemsResponse.errorCode === 0 && itemsResponse.data?.items) {
          setItems(itemsResponse.data.items);
        }

        const ordersResponse = await apiService.getAllOrders(undefined, undefined, 1, 50);
        if (ordersResponse.errorCode === 0 && ordersResponse.data?.orders) {
          const ordersList = ordersResponse.data.orders;
          setOrders(ordersList.slice(0, 4));
          setTotalOrders(ordersResponse.data.total || ordersList.length);

          const totalRev = ordersList.reduce((sum, order) => sum + (order.total_amount || 0), 0);
          setTotalRevenue(totalRev);

          const pending = ordersList.filter(o => o.order_status?.toLowerCase() === 'pending').length;
          const completed = ordersList.filter(o => o.order_status?.toLowerCase() === 'delivered').length;

          setPendingOrders(pending);
          setCompletedOrders(completed);
        }

        setError('');
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const vendorStats = [
    { title: 'Total Products', value: items.length || 0, icon: Package, color: 'blue' as const },
    { title: 'Total Orders', value: totalOrders || 0, icon: ShoppingCart, color: 'green' as const },
    { title: 'Revenue', value: totalRevenue.toFixed(2), icon: DollarSign, color: 'red' as const, trend: 'USD' },
    { title: 'Growth', value: '0', icon: TrendingUp, color: 'orange' as const, trend: 'this month' },
  ];

  const orderStats = [
    { title: 'Pending Orders', value: pendingOrders || 0, icon: Clock, color: 'orange' as const },
    { title: 'Completed Today', value: completedOrders || 0, icon: CheckCircle, color: 'green' as const },
  ];

  const salesData = [
    { label: 'Mon', value: 120 },
    { label: 'Tue', value: 150 },
    { label: 'Wed', value: 180 },
    { label: 'Thu', value: 140 },
    { label: 'Fri', value: 200 },
    { label: 'Sat', value: 250 },
    { label: 'Sun', value: 180 },
  ];

  const revenueData = [
    { label: 'Week 1', value: 1200 },
    { label: 'Week 2', value: 1500 },
    { label: 'Week 3', value: 1800 },
    { label: 'Week 4', value: 2100 },
  ];

  const recentOrders = orders.map(order => ({
    id: order.order_id || '',
    customer: order.customer_name || 'Unknown',
    status: (order.order_status?.toLowerCase() || 'pending') as 'pending' | 'confirmed' | 'processing' | 'delivered' | 'cancelled',
    time: new Date(order.created_at || Date.now()).toLocaleDateString(),
    amount: `USD ${order.total_amount?.toFixed(2) || '0'}`,
  }));

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl text-white p-6 lg:p-8">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">Welcome to Vendor Dashboard!</h1>
        <p className="text-blue-100">Manage your restaurant, track orders, and grow your business</p>
      </div>

      {/* Main Stats */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl lg:text-2xl font-semibold text-gray-800 mb-6">Business Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6">
          {vendorStats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
          {orderStats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Chart title="Daily Sales" data={salesData} type="line" color="rgb(59, 130, 246)" />
        <Chart title="Weekly Revenue" data={revenueData} type="bar" color="rgb(16, 185, 129)" />
      </div>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RecentOrders orders={recentOrders} />
        
        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors">
              Add New Product
            </button>
            <button className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition-colors">
              View All Orders
            </button>
            <button className="w-full bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 transition-colors">
              Create Promotion
            </button>
            <button className="w-full bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors">
              Update Menu
            </button>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">4.8</div>
            <div className="text-sm text-green-700">Average Rating</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">95%</div>
            <div className="text-sm text-blue-700">Order Completion</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">25 min</div>
            <div className="text-sm text-purple-700">Avg Preparation Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}