import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, User, LogOut, Utensils } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center text-orange-600 group">
              <div className="bg-orange-100 p-2 rounded-xl mr-3 group-hover:bg-orange-600 group-hover:text-white transition-all duration-300">
                <Utensils className="h-6 w-6" />
              </div>
              <span className="font-black text-2xl tracking-tight text-gray-900 group-hover:text-orange-600 transition-colors">FoodieExpress</span>
            </Link>
          </div>
          <div className="flex items-center space-x-8">
            <Link to="/cart" className="relative text-gray-500 hover:text-orange-600 transition-colors group p-2">
              <ShoppingCart className="h-6 w-6 group-hover:scale-110 transition-transform" />
              {cartItemCount > 0 && (
                <span className="absolute 0 right-0 bg-orange-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                  {cartItemCount}
                </span>
              )}
            </Link>
            
            {user ? (
              <div className="flex items-center space-x-6">
                <Link to="/orders" className="text-gray-600 hover:text-orange-600 font-bold transition-colors">Orders</Link>
                <div className="h-8 w-px bg-gray-200"></div>
                <div className="flex items-center text-gray-800 bg-gray-50 border border-gray-100 px-4 py-2 rounded-full shadow-sm">
                  <User className="h-4 w-4 mr-2 text-orange-500" />
                  <span className="font-bold text-sm">{user.username}</span>
                </div>
                <button 
                  onClick={logout}
                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-gray-600 hover:text-orange-600 font-bold transition-colors">Log In</Link>
                <Link to="/register" className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-orange-600/30 hover:shadow-orange-600/50 hover:-translate-y-0.5">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
