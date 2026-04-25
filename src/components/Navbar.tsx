import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, User, Menu, X, MapPin, LogIn, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuthStore, useCartStore } from '../store/useStore';
import { auth } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import toast from 'react-hot-toast';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const { user, loading } = useAuthStore();
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const navigate = useNavigate();

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success('Successfully logged in!');
    } catch (error) {
      toast.error('Login failed');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast.success('Logged out');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 premium-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 transition-transform hover:scale-105">
              <div className="w-10 h-10 bg-primary-500 rounded-xl shadow-lg shadow-primary-500/30 flex items-center justify-center text-white font-display font-bold text-2xl">C</div>
              <span className="font-display font-bold text-2xl tracking-tighter hidden sm:block">CraveDash</span>
            </Link>

            {/* Location (Desktop) */}
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-neutral-100 rounded-full text-sm font-medium text-neutral-600">
              <MapPin size={16} className="text-primary-500" />
              <span>Deliver to: New York, NY</span>
            </div>

            {/* Search (Desktop) */}
            <div className="hidden lg:flex flex-1 max-w-md mx-8 relative">
              <input 
                type="text" 
                placeholder="Search restaurants, cuisines..."
                className="w-full bg-neutral-100 border-none rounded-full py-2 pl-12 pr-4 focus:ring-2 focus:ring-primary-500 text-sm transition-all"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              {loading ? (
                <div className="w-8 h-8 rounded-full bg-neutral-200 animate-pulse" />
              ) : user ? (
                <button 
                  onClick={() => navigate('/orders')}
                  className="flex items-center gap-2 p-2 hover:bg-neutral-100 rounded-full transition-colors"
                >
                  <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full border-2 border-primary-500" />
                  <span className="hidden sm:block text-sm font-semibold">{user.displayName}</span>
                </button>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg shadow-primary-500/30 transition-all active:scale-95 flex items-center gap-2"
                >
                  <LogIn size={18} />
                  Login
                </button>
              )}

              <button 
                onClick={() => setShowCart(true)}
                className="relative p-3 bg-neutral-900 text-white rounded-full hover:bg-neutral-800 transition-all hover:scale-110 active:scale-95 shadow-xl"
              >
                <ShoppingCart size={20} />
                {items.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                    {items.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
                <h2 className="font-display font-bold text-2xl">Your Cart</h2>
                <button onClick={() => setShowCart(false)} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                  <X />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-6 space-y-6">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-400">
                      <ShoppingCart size={40} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Your cart is empty</h3>
                      <p className="text-neutral-500 text-sm">Add some delicious food to get started!</p>
                    </div>
                    <button 
                      onClick={() => setShowCart(false)}
                      className="text-primary-500 font-bold hover:underline"
                    >
                      Browse restaurants
                    </button>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="flex gap-4 group">
                      <div className="w-20 h-20 bg-neutral-100 rounded-2xl overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold">{item.name}</h4>
                        <p className="text-sm text-neutral-500 line-clamp-1">{item.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-bold text-primary-600">${item.price}</span>
                          <div className="flex items-center gap-3 bg-neutral-100 rounded-full px-3 py-1">
                            <button onClick={() => updateQuantity(item.id, -1)} className="font-bold text-lg">-</button>
                            <span className="text-sm font-bold min-w-[20px] text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="font-bold text-lg">+</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="p-6 border-t border-neutral-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="font-bold text-xl font-display">${total.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => {
                      setShowCart(false);
                      navigate('/checkout');
                    }}
                    className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary-500/20 transition-all active:scale-[0.98]"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
