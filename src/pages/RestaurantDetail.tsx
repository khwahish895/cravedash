import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Clock, MapPin, Plus, Minus, Info, ChevronRight, Utensils } from 'lucide-react';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Restaurant, MenuItem } from '../types';
import { useCartStore } from '../store/useStore';
import toast from 'react-hot-toast';

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const { addItem, items, updateQuantity } = useCartStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) return;
        const restDoc = await getDoc(doc(db, 'restaurants', id));
        if (restDoc.exists()) {
          setRestaurant({ id: restDoc.id, ...restDoc.data() } as Restaurant);
          
          const menuSnap = await getDocs(collection(db, 'restaurants', id, 'menuItems'));
          setMenuItems(menuSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem)));
        } else {
          // Mocking for the demo if not in DB
          setRestaurant({
            id: '1',
            name: 'Burger Theory',
            cuisine: 'American • Burgers',
            rating: 4.8,
            deliveryTime: '20-30 min',
            location: 'Manhattan, NY',
            image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80',
            categories: ['Main', 'Sides', 'Drinks']
          });
          setMenuItems([
            { id: 'm1', restaurantId: '1', name: 'Signature Double', description: 'Two wagyu beef patties, aged cheddar, special sauce, caramelized onions.', price: 16.99, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', category: 'Main' },
            { id: 'm2', restaurantId: '1', name: 'Truffle Fries', description: 'Crispy fries tossed in parmesan, truffle oil, and herbs.', price: 8.50, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80', category: 'Sides' },
            { id: 'm3', restaurantId: '1', name: 'Classic Cola', description: 'Refreshing cola served cold.', price: 2.99, image: 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=800&q=80', category: 'Drinks' },
            { id: 'm4', restaurantId: '1', name: 'Spicy Chicken Sando', description: 'Crispy buttermilk chicken, habanero mayo, pickles, brioche bun.', price: 14.50, image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80', category: 'Main' }
          ]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!restaurant) return <div>Restaurant not found</div>;

  const categories = ['All', ...restaurant.categories];
  const filteredMenu = activeCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  const handleAddToCart = (item: MenuItem) => {
    addItem(item, restaurant.id);
    toast.success(`Added ${item.name} to cart`);
  };

  return (
    <div className="space-y-0">
      {/* Header */}
      <div className="h-[400px] relative">
        <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-50 via-neutral-50/20 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-end gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-primary-500">
                <Utensils size={18} />
                <span className="text-sm font-bold uppercase tracking-wider">{restaurant.cuisine}</span>
              </div>
              <h1 className="text-5xl font-display font-bold tracking-tighter">{restaurant.name}</h1>
              <div className="flex items-center gap-6 text-neutral-500 font-medium">
                <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm text-sm">
                  <Star size={16} className="text-amber-500 fill-amber-500" />
                  <span className="text-neutral-900 font-bold">{restaurant.rating} (500+ reviews)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={16} className="text-primary-500" />
                  <span>{restaurant.deliveryTime}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin size={16} className="text-primary-500" />
                  <span>{restaurant.location}</span>
                </div>
              </div>
            </div>
            
            <button className="bg-white p-4 rounded-3xl shadow-xl shadow-neutral-200 hover:shadow-2xl transition-all hover:scale-105">
              <Info className="text-neutral-900" />
            </button>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Menu */}
          <div className="flex-grow space-y-12">
            {/* Category Filter */}
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide sticky top-24 z-30 py-4 bg-neutral-50/80 backdrop-blur-md">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
                    activeCategory === cat 
                    ? 'bg-neutral-900 text-white shadow-xl shadow-neutral-900/20' 
                    : 'bg-white text-neutral-500 hover:bg-neutral-100 border border-neutral-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Menu Sections */}
            <div className="space-y-12">
              <h2 className="text-3xl font-display">{activeCategory}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <AnimatePresence mode="popLayout">
                  {filteredMenu.map((item) => {
                    const cartItem = items.find(i => i.id === item.id);
                    return (
                      <motion.div 
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white p-6 rounded-[32px] flex gap-6 hover:shadow-xl transition-shadow border border-neutral-100 group"
                      >
                        <div className="flex-grow space-y-3">
                          <div>
                            <h4 className="text-xl font-bold font-sans">{item.name}</h4>
                            <p className="text-sm text-neutral-500 leading-relaxed font-sans">{item.description}</p>
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <span className="text-xl font-bold font-display text-primary-600">${item.price}</span>
                            
                            {cartItem ? (
                              <div className="flex items-center gap-4 bg-neutral-100 rounded-full py-1 px-1">
                                <button 
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-bold text-lg shadow-sm active:scale-90 transition-transform"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="font-bold text-sm w-4 text-center">{cartItem.quantity}</span>
                                <button 
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-primary-500/20 active:scale-90 transition-transform"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => handleAddToCart(item)}
                                className="bg-neutral-900 hover:bg-neutral-800 text-white p-3 rounded-2xl transition-all active:scale-95 group-hover:bg-primary-500 group-hover:shadow-lg group-hover:shadow-primary-500/20 group-hover:-translate-y-1"
                              >
                                <Plus size={20} />
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="w-32 h-32 rounded-2xl overflow-hidden bg-neutral-100 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Cart Sidebar (Desktop Only) */}
          <div className="hidden xl:block w-80 sticky top-28 self-start">
            <div className="bg-white rounded-[32px] p-8 space-y-6 shadow-xl border border-neutral-100">
              <h3 className="text-2xl font-display font-bold border-b border-neutral-100 pb-4">Order Summary</h3>
              {items.length === 0 ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto text-neutral-300">
                    <Utensils size={32} />
                  </div>
                  <p className="text-sm text-neutral-500">Your basket is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="max-h-[300px] overflow-y-auto space-y-4 pr-2 scrollbar-hide font-sans">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-sm">
                        <div className="flex gap-2">
                          <span className="font-bold text-primary-500">{item.quantity}x</span>
                          <span className="text-neutral-700">{item.name}</span>
                        </div>
                        <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-neutral-100 space-y-3">
                    <div className="flex justify-between text-neutral-500 text-sm">
                      <span>Subtotal</span>
                      <span>${items.reduce((acc, i) => acc + i.price * i.quantity, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-neutral-500 text-sm">
                      <span>Delivery Fee</span>
                      <span>$2.99</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-2">
                      <span>Total</span>
                      <span className="text-primary-600 font-display">${(items.reduce((acc, i) => acc + i.price * i.quantity, 0) + 2.99).toFixed(2)}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => toast.promise(Promise.resolve(), { loading: 'Processing...', success: 'Proceeding to checkout', error: 'Error' })}
                    className="w-full bg-neutral-900 hover:bg-neutral-800 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-xl shadow-neutral-900/10"
                  >
                    Go to Checkout <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
