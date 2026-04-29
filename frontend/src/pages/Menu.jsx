import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Plus, Minus, Info } from 'lucide-react';
import api from '../services/api';
import { CartContext } from '../context/CartContext';

export default function Menu() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, veg, non-veg
  
  const { cart, addToCart, removeFromCart, updateQuantity } = useContext(CartContext);

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        const [resRest, resMenu] = await Promise.all([
          api.get(`/restaurants/${id}`),
          api.get(`/restaurants/${id}/menu`)
        ]);
        setRestaurant(resRest.data);
        setMenuItems(resMenu.data);
      } catch (error) {
        console.error('Failed to fetch menu:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchRestaurantData();
  }, [id]);

  const filteredItems = menuItems.filter(item => {
    if (filter === 'veg') return item.is_veg;
    if (filter === 'non-veg') return !item.is_veg;
    return true;
  });

  const getCartItemQuantity = (itemId) => {
    const item = cart.find(i => i.id === itemId);
    return item ? item.quantity : 0;
  };

  if (loading) return <div className="text-center py-20 text-xl text-gray-500">Loading deliciousness...</div>;
  if (!restaurant) return <div className="text-center py-20 text-xl text-red-500">Restaurant not found.</div>;

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Restaurant Header */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-md">
        <div className="h-64 md:h-80 relative">
          <img 
            src={restaurant.image_url} 
            alt={restaurant.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-8 text-white w-full">
            <h1 className="text-4xl font-extrabold mb-2">{restaurant.name}</h1>
            <p className="text-gray-200 text-lg max-w-2xl">{restaurant.description}</p>
            <div className="mt-4 flex items-center bg-white/20 backdrop-blur-sm w-fit px-3 py-1.5 rounded-full">
              <Star className="h-5 w-5 mr-1 text-yellow-400 fill-current" />
              <span className="font-bold">{restaurant.rating} Rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex space-x-4 mb-6">
        {['all', 'veg', 'non-veg'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2 rounded-full font-medium capitalize transition-all shadow-sm
              ${filter === f 
                ? 'bg-orange-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-orange-50 border border-gray-200'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredItems.map(item => {
          const qty = getCartItemQuantity(item.id);
          
          return (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex hover:shadow-md transition-shadow">
              <div className="w-1/3 h-auto">
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="w-2/3 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                    <span className={`w-3 h-3 rounded-full mt-1.5 ${item.is_veg ? 'bg-green-500' : 'bg-red-500'}`} title={item.is_veg ? 'Vegetarian' : 'Non-Vegetarian'}></span>
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-3">{item.description}</p>
                  <p className="text-xl font-extrabold text-gray-900">${item.price.toFixed(2)}</p>
                </div>
                
                <div className="mt-4 flex justify-end">
                  {qty > 0 ? (
                    <div className="flex items-center space-x-3 bg-orange-50 rounded-lg p-1 border border-orange-200">
                      <button 
                        onClick={() => qty === 1 ? removeFromCart(item.id) : updateQuantity(item.id, -1)}
                        className="bg-white p-1 rounded-md text-orange-600 shadow-sm hover:bg-orange-100"
                      >
                        <Minus className="h-5 w-5" />
                      </button>
                      <span className="font-bold text-lg min-w-[20px] text-center text-orange-800">{qty}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="bg-orange-600 p-1 rounded-md text-white shadow-sm hover:bg-orange-700"
                      >
                        <Plus className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => addToCart(item)}
                      className="bg-white text-orange-600 border border-orange-600 hover:bg-orange-50 font-bold py-2 px-6 rounded-lg transition-colors shadow-sm flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredItems.length === 0 && (
        <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-gray-100">
          No items found for the selected filter.
        </div>
      )}
    </div>
  );
}
