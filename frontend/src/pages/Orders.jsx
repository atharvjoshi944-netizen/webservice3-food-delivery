import { useState, useEffect } from 'react';
import { Clock, CheckCircle, Package, CloudRain, Sun, Cloud, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/');
        setOrders(res.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'placed': return <Clock className="h-6 w-6 text-yellow-500" />;
      case 'preparing': return <Package className="h-6 w-6 text-orange-500" />;
      case 'delivered': return <CheckCircle className="h-6 w-6 text-green-500" />;
      default: return <Clock className="h-6 w-6 text-gray-500" />;
    }
  };

  const getWeatherIcon = (condition) => {
    if (!condition) return null;
    const lowerCond = condition.toLowerCase();
    if (lowerCond.includes('rain')) return <CloudRain className="h-5 w-5 text-blue-400" />;
    if (lowerCond.includes('cloud')) return <Cloud className="h-5 w-5 text-gray-400" />;
    if (lowerCond.includes('clear')) return <Sun className="h-5 w-5 text-yellow-400" />;
    return <AlertCircle className="h-5 w-5 text-gray-400" />;
  };

  if (loading) {
    return <div className="text-center py-20 text-xl text-gray-500">Loading your orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl shadow-sm max-w-2xl mx-auto">
        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
        <p className="text-gray-500">When you place an order, it will appear here.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Order History</h1>
      
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="border-b bg-gray-50 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
              <div>
                <p className="text-sm text-gray-500 font-medium">Order #{order.id}</p>
                <p className="font-bold text-gray-900">
                  {new Date(order.created_at).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'
                  })}
                </p>
              </div>
              
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full border shadow-sm">
                {getStatusIcon(order.status)}
                <span className="font-bold capitalize text-gray-800">{order.status}</span>
              </div>
            </div>
            
            <div className="p-6 flex flex-wrap lg:flex-nowrap gap-8">
              <div className="w-full lg:w-2/3">
                <h3 className="text-lg font-bold mb-4 text-gray-800">Items</h3>
                <ul className="space-y-4">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between items-center border-b pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center space-x-3">
                        <span className="font-bold text-orange-600 bg-orange-50 w-8 h-8 flex items-center justify-center rounded-md">
                          {item.quantity}x
                        </span>
                        <span className="font-medium text-gray-800">{item.menu_item.name}</span>
                      </div>
                      <span className="font-bold text-gray-600">${(item.price_at_time * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="w-full lg:w-1/3 bg-gray-50 rounded-xl p-5 border">
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Total Paid</h4>
                  <p className="text-3xl font-black text-gray-900">${order.total_price.toFixed(2)}</p>
                </div>
                
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Delivery Estimate</h4>
                  <div className="flex items-center font-bold text-gray-800 text-lg">
                    <Clock className="h-5 w-5 mr-2 text-orange-500" />
                    {order.estimated_delivery_time} minutes
                  </div>
                </div>
                
                {order.weather_condition && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Weather at Location</h4>
                    <div className="flex items-center text-sm font-medium bg-white border px-3 py-2 rounded-lg text-gray-700">
                      <span className="mr-2">{getWeatherIcon(order.weather_condition)}</span>
                      {order.weather_condition} 
                      {order.weather_condition.includes('Rain') && ' (Delivery may be delayed)'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
