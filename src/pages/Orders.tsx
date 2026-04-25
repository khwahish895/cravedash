import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Clock, MapPin, ChevronRight, Star, RefreshCw, CheckCircle2 } from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuthStore } from '../store/useStore';
import { Order } from '../types';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  preparing: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'Preparing food', step: 1 },
  out_for_delivery: { icon: RefreshCw, color: 'bg-blue-100 text-blue-700', label: 'Out for delivery', step: 2 },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-700', label: 'Delivered', step: 3 },
  cancelled: { icon: Package, color: 'bg-red-100 text-red-700', label: 'Cancelled', step: 0 }
};

export default function Orders() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      setLoading(false);
    }, (error) => {
      console.error(error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-5xl font-display font-bold tracking-tighter">Your Orders</h1>
          <p className="text-neutral-500 mt-2 font-medium">Track and manage your recent cravings</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-8 animate-pulse">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-white rounded-[40px] border border-neutral-100" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center space-y-6">
          <div className="w-24 h-24 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400">
            <Package size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">No orders yet</h2>
            <p className="text-neutral-500 max-w-sm mx-auto">Looks like you haven't placed any orders. High time for a treat!</p>
          </div>
          <button className="bg-primary-500 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-primary-500/20">Start Ordering</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12 lg:gap-16">
          <AnimatePresence>
            {orders.map((order) => {
              const status = STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG];
              const StatusIcon = status.icon;
              
              return (
                <motion.div 
                  key={order.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-[40px] shadow-sm border border-neutral-100 overflow-hidden"
                >
                  <div className="p-8 sm:p-12 flex flex-col lg:flex-row gap-12">
                    {/* Order Info */}
                    <div className="lg:w-1/3 space-y-6">
                      <div className="space-y-2">
                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${status.color}`}>
                          <StatusIcon size={14} />
                          {status.label}
                        </div>
                        <h3 className="text-2xl font-bold">Order #{order.id.slice(-6).toUpperCase()}</h3>
                        <p className="text-sm text-neutral-400">{new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-sm text-neutral-600 font-medium">
                          <div className="w-8 h-8 bg-neutral-50 rounded-full flex items-center justify-center">
                            <MapPin size={16} />
                          </div>
                          <span className="line-clamp-1">{order.deliveryAddress}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-neutral-900 font-bold">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
                            <Star size={16} fill="currentColor" />
                          </div>
                          <span>Total: ${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>

                      <button className="w-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2">
                        Repeat Last Order <ChevronRight size={18} />
                      </button>
                    </div>

                    {/* Progress & Items */}
                    <div className="flex-grow space-y-12">
                      {/* Tracking Steps */}
                      <div className="relative">
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-neutral-100 -translate-y-1/2" />
                        <div className="relative flex justify-between">
                          {[1, 2, 3].map((s) => (
                            <div key={s} className="bg-white px-2">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                status.step >= s ? 'bg-primary-500 text-white border-4 border-primary-100' : 'bg-neutral-100 text-neutral-400'
                              }`}>
                                {s === 1 && <Clock size={18} />}
                                {s === 2 && <Package size={18} />}
                                {s === 3 && <CheckCircle2 size={18} />}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Items Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-4 group">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-neutral-50 flex-shrink-0">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-neutral-400 truncate">{item.quantity}x {item.name}</p>
                              <p className="text-xs text-neutral-300 font-medium">Completed</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
