import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Clock, MapPin, ChevronRight, Search, Zap, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Restaurant } from '../types';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { name: 'Pizza', emoji: '🍕' },
  { name: 'Burger', emoji: '🍔' },
  { name: 'Sushi', emoji: '🍣' },
  { name: 'Healthy', emoji: '🥗' },
  { name: 'Drinks', emoji: '🥤' },
  { name: 'Bakery', emoji: '🥐' },
  { name: 'Indian', emoji: '🍛' },
  { name: 'Chinese', emoji: '🍜' },
];

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [mood, setMood] = useState('');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const q = query(collection(db, 'restaurants'), limit(8));
        const snap = await getDocs(q);
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Restaurant));
        
        if (data.length === 0) {
          setRestaurants([
            {
              id: '1',
              name: 'Burger Theory',
              cuisine: 'American • Burgers',
              rating: 4.8,
              deliveryTime: '20-30 min',
              location: 'Manhattan, NY',
              image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80',
              categories: ['Burger']
            },
            {
              id: '2',
              name: 'Sushi Zen',
              cuisine: 'Japanese • Seafood',
              rating: 4.9,
              deliveryTime: '35-45 min',
              location: 'Brooklyn, NY',
              image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
              categories: ['Sushi']
            },
            {
              id: '3',
              name: 'Pasta e Basta',
              cuisine: 'Italian • Pasta',
              rating: 4.7,
              deliveryTime: '25-35 min',
              location: 'Queens, NY',
              image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
              categories: ['Healthy']
            },
            {
              id: '4',
              name: 'Green Leaf Co.',
              cuisine: 'Salads • Healthy',
              rating: 4.6,
              deliveryTime: '15-25 min',
              location: 'Manhattan, NY',
              image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
              categories: ['Healthy']
            }
          ]);
        } else {
          setRestaurants(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const handleAiRecommend = async () => {
    if (!mood) {
      toast.error('Please describe your mood first!');
      return;
    }
    setAiLoading(true);
    try {
      const { getFoodRecommendations } = await import('../services/geminiService');
      const data = await getFoodRecommendations(mood);
      setRecommendations(data);
    } catch (e) {
      toast.error('Failed to get recommendations');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Hero Section */}
      <section className="relative h-[500px] rounded-[40px] overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80" 
          alt="Delicious Food" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex items-center">
          <div className="pl-12 space-y-6 max-w-2xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-primary-500 text-white px-4 py-1.5 rounded-full text-sm font-bold"
            >
              <Zap size={14} fill="currentColor" />
              <span>Fastest Delivery in NYC</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl font-display font-bold text-white leading-[1.1] tracking-tighter"
            >
              Satisfy Your <span className="text-primary-400">Cravings</span> in Minutes.
            </motion.h1>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center p-2 bg-white rounded-2xl shadow-2xl max-w-md"
            >
              <div className="flex-grow flex items-center px-4 gap-3">
                <Search className="text-neutral-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Street addr, city, or zip code"
                  className="w-full border-none focus:ring-0 text-sm font-medium"
                />
              </div>
              <button className="bg-neutral-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-neutral-800 transition-all flex items-center gap-2">
                Order Now <ChevronRight size={18} />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-display">Eat what makes you happy</h2>
            <p className="text-neutral-500">Explore favorites from top restaurants</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {CATEGORIES.map((cat) => (
            <motion.button 
              key={cat.name}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center gap-3 p-6 bg-white rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-all group"
            >
              <span className="text-4xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
              <span className="text-sm font-bold text-neutral-600">{cat.name}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-display">Top Restaurants in NYC</h2>
            <p className="text-neutral-500">Handpicked for quality and speed</p>
          </div>
          <Link to="/" className="text-primary-500 font-bold flex items-center gap-1 hover:underline">
            View all <ChevronRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 font-sans">
          {loading ? (
            Array(8).fill(0).map((_, i) => (
              <div key={i} className="space-y-4 animate-pulse">
                <div className="aspect-[4/3] bg-neutral-200 rounded-3xl" />
                <div className="h-6 w-2/3 bg-neutral-200 rounded" />
                <div className="h-4 w-1/2 bg-neutral-200 rounded" />
              </div>
            ))
          ) : (
            restaurants.map((rest) => (
              <Link 
                key={rest.id}
                to={`/restaurant/${rest.id}`}
                className="group food-card"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={rest.image} 
                    alt={rest.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    <span className="text-xs font-bold">{rest.rating}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl text-white flex items-center gap-2">
                    <Clock size={14} />
                    <span className="text-xs font-bold">{rest.deliveryTime}</span>
                  </div>
                </div>
                <div className="p-6 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold leading-none">{rest.name}</h3>
                  </div>
                  <p className="text-neutral-500 text-sm">{rest.cuisine}</p>
                  <div className="flex items-center gap-1.5 text-neutral-400 text-xs mt-2">
                    <MapPin size={12} />
                    <span>{rest.location}</span>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* AI Recommendations Banner */}
      <section className="bg-neutral-900 rounded-[40px] p-12 text-white relative overflow-hidden">
        <div className="relative z-10 space-y-6 max-w-xl">
          <div className="p-2 bg-primary-500/20 rounded-full inline-block border border-primary-500/30">
            <span className="text-primary-400 text-xs font-bold px-3 uppercase tracking-wider">AI Powered</span>
          </div>
          <h2 className="text-4xl font-display font-bold leading-tight">Can't decide? Let our AI Chef assist you.</h2>
          <p className="text-neutral-400">Our recommendation engine analyzes your taste buds to find the perfect meal for your current mood.</p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <input 
              type="text" 
              placeholder="What are you in the mood for? (e.g. 'Cozy comfort food')"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="flex-grow bg-white/10 border border-white/20 rounded-2xl px-6 py-3 text-white placeholder-neutral-500 focus:ring-2 focus:ring-primary-500 transition-all font-sans"
            />
            <button 
              onClick={handleAiRecommend}
              disabled={aiLoading}
              className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white px-8 py-3 rounded-2xl font-bold transition-all whitespace-nowrap flex items-center justify-center gap-2"
            >
              {aiLoading ? <RefreshCw className="animate-spin" size={20} /> : 'Ask AI'}
            </button>
          </div>

          <AnimatePresence>
            {recommendations && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-12 p-8 bg-white/5 rounded-[32px] border border-white/10 backdrop-blur-xl space-y-6"
              >
                <div className="flex items-center gap-2 text-primary-400">
                  <Zap size={20} fill="currentColor" />
                  <span className="font-bold">AI Chef says:</span>
                </div>
                <p className="text-xl font-medium text-neutral-200 font-sans italic">"{recommendations.summary}"</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {recommendations.recommendations.map((rec: any, i: number) => (
                    <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10 transition-transform hover:scale-105">
                      <div className="text-3xl mb-2">{rec.emoji}</div>
                      <h4 className="font-bold text-white mb-1">{rec.dish}</h4>
                      <p className="text-xs text-neutral-400 leading-relaxed font-sans">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full scale-150">
            <path fill="#f97316" d="M47.7,-63.3C60.1,-55.1,67.3,-40.5,70.9,-25.1C74.5,-9.7,74.5,6.5,70.2,21.5C65.9,36.5,57.3,50.3,44.9,59.3C32.5,68.2,16.3,72.3,0.5,71.6C-15.3,70.9,-30.5,65.4,-44.1,56.5C-57.7,47.6,-69.6,35.2,-74.6,20.4C-79.6,5.6,-77.7,-11.6,-70.5,-26.1C-63.3,-40.6,-50.8,-52.4,-37.2,-60.1C-23.7,-67.7,-9.2,-71.2,5.2,-79.8C19.6,-88.4,35.3,-71.5,47.7,-63.3Z" transform="translate(100 100)" />
          </svg>
        </div>
      </section>
    </div>
  );
}
