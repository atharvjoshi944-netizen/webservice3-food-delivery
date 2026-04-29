import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, MapPin } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useContext(CartContext);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!address.trim()) {
      setError('Please enter a delivery address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderItems = cart.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity
      }));

      await api.post('/orders/', {
        items: orderItems,
        delivery_address: address
      });

      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto">
        <div className="mb-6 flex justify-center">
          <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center">
            <ShoppingCart className="h-12 w-12 text-orange-400" />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 text-lg">Looks like you haven't added anything to your cart yet.</p>
        <Link 
          to="/" 
          className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-full font-bold text-lg transition-colors shadow-md inline-flex items-center"
        >
          Browse Restaurants <ArrowRight className="ml-2 h-5 w-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold border-b pb-4 mb-4">Order Items</h2>
            <div className="space-y-6">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 py-2">
                  <img src={item.image_url} alt={item.name} className="w-20 h-20 object-cover rounded-lg shadow-sm" />
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg">{item.name}</h3>
                    <p className="text-orange-600 font-extrabold">${item.price.toFixed(2)}</p>
                  </div>
                  
                  <div className="flex items-center bg-gray-50 rounded-lg p-1 border border-gray-200">
                    <button 
                      onClick={() => item.quantity === 1 ? removeFromCart(item.id) : updateQuantity(item.id, -1)}
                      className="p-1 hover:bg-white rounded-md transition-colors"
                    >
                      <Minus className="h-4 w-4 text-gray-600" />
                    </button>
                    <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 hover:bg-white rounded-md transition-colors"
                    >
                      <Plus className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                  
                  <div className="text-right w-20 font-bold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-400 hover:text-red-600 p-2 transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold flex items-center mb-4 border-b pb-4">
              <MapPin className="mr-2 h-5 w-5 text-orange-600" /> 
              Delivery Details
            </h2>
            <textarea
              className="w-full border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all shadow-inner bg-gray-50 text-gray-800 resize-none h-32"
              placeholder="Enter your full delivery address and any special instructions..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            ></textarea>
            {error && <p className="text-red-500 mt-2 text-sm font-medium">{error}</p>}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
            <h2 className="text-xl font-bold border-b pb-4 mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6 text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span className="font-medium text-gray-900">$2.99</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Fees</span>
                <span className="font-medium text-gray-900">${(cartTotal * 0.08).toFixed(2)}</span>
              </div>
            </div>
            
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center text-xl font-black text-gray-900">
                <span>Total</span>
                <span className="text-orange-600">${(cartTotal + 2.99 + cartTotal * 0.08).toFixed(2)}</span>
              </div>
            </div>
            
            <button
              onClick={handleCheckout}
              disabled={loading || cart.length === 0}
              className={`w-full py-4 rounded-xl font-bold text-lg text-white shadow-lg transition-all ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700 hover:-translate-y-1 hover:shadow-orange-200'
              }`}
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
            <p className="text-center text-xs text-gray-400 mt-4">
              By placing an order, you agree to our terms and conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Re-importing ShoppingCart at bottom since we used it up top without importing
import { ShoppingCart } from 'lucide-react';
