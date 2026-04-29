import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import api from '../services/api';

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await api.get(`/restaurants/?search=${searchTerm}`);
        setRestaurants(res.data);
      } catch (error) {
        console.error('Failed to fetch restaurants:', error);
      } finally {
        setLoading(false);
      }
    };
    
    // Simple debounce
    const timeoutId = setTimeout(() => {
      fetchRestaurants();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl mx-auto mt-4">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" 
            alt="Delicious food spread" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 to-gray-900/40"></div>
        </div>
        
        <div className="relative z-10 px-8 py-24 md:py-32 text-left max-w-3xl">
          <span className="inline-block py-1 px-3 rounded-full bg-orange-500/20 text-orange-300 font-semibold text-sm mb-4 border border-orange-500/30 backdrop-blur-sm">
            🚀 Fast Delivery in your city
          </span>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Craving something <span className="text-orange-500">delicious?</span>
          </h1>
          <p className="text-xl text-gray-200 mb-10 max-w-xl leading-relaxed">
            Discover the best food and drinks in your city. Delivered fresh, fast, and exactly how you like it.
          </p>
          
          <div className="relative max-w-xl group">
            <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-yellow-400 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-white rounded-full p-2 shadow-xl">
              <Search className="text-gray-400 h-6 w-6 ml-4" />
              <input
                type="text"
                placeholder="Search for restaurants, cuisines, or dishes..."
                className="w-full pl-4 pr-4 py-4 bg-transparent border-none focus:outline-none text-gray-800 text-lg placeholder-gray-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-full font-bold transition-colors shadow-md">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-0">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-900 mb-2">Popular Near You</h2>
            <p className="text-gray-500">Explore our most highly-rated restaurants</p>
          </div>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="animate-pulse bg-white rounded-xl shadow-sm h-64"></div>
            ))}
          </div>
        ) : restaurants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((restaurant) => (
              <Link 
                key={restaurant.id} 
                to={`/restaurant/${restaurant.id}`}
                className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 block"
              >
                <div className="h-48 overflow-hidden">
                  <img 
                    src={restaurant.image_url} 
                    alt={restaurant.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                      {restaurant.name}
                    </h3>
                    <div className="flex items-center bg-green-100 text-green-800 px-2 py-1 rounded-md text-sm font-bold">
                      <Star className="h-4 w-4 mr-1 fill-current" />
                      {restaurant.rating}
                    </div>
                  </div>
                  <p className="text-gray-500 line-clamp-2">{restaurant.description}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No restaurants found matching "{searchTerm}"
          </div>
        )}
      </div>
    </div>
  );
}
