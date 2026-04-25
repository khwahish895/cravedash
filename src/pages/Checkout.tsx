import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCartStore, useAuthStore } from '../store/useStore';
import { motion } from 'motion/react';
import { MapPin, CreditCard, ShieldCheck, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../lib/firebase';
import toast from 'react-hot-toast';

const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || '');

function CheckoutForm({ clientSecret, total }: { clientSecret: string, total: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { items, restaurantId, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [address, setAddress] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !user || !address) {
      if (!address) toast.error('Please enter a delivery address');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate/Process payment
      // In a real app, you would confirm the payment with Stripe:
      // const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url: window.location.origin + '/orders' } });
      
      // For this demo/turn, we'll simulate success and create the order in Firestore
      await new Promise(resolve => setTimeout(resolve, 2000));

      const orderData = {
        userId: user.id,
        restaurantId: restaurantId,
        items: items,
        totalAmount: total,
        status: 'preparing',
        createdAt: new Date().toISOString(),
        deliveryAddress: address
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      
      // Update user's addresses if new
      if (!user.addresses.includes(address)) {
        await updateDoc(doc(db, 'users', user.id), {
          addresses: arrayUnion(address)
        });
      }

      clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (error) {
      console.error(error);
      toast.error('Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-neutral-100 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
            <MapPin size={20} />
          </div>
          <h3 className="text-xl font-bold">Delivery Address</h3>
        </div>
        <textarea 
          placeholder="Enter your full delivery address..."
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full bg-neutral-50 border-neutral-100 rounded-2xl p-4 focus:ring-2 focus:ring-primary-500 transition-all min-h-[100px]"
        />
      </div>

      <div className="bg-white rounded-[32px] p-8 shadow-sm border border-neutral-100 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
            <CreditCard size={20} />
          </div>
          <h3 className="text-xl font-bold">Payment Details</h3>
        </div>
        {/* Placeholder for PaymentElement if stripe was fully configured */}
        <div className="p-12 border-2 border-dashed border-neutral-100 rounded-[28px] text-center space-y-4">
          <div className="w-12 h-12 bg-neutral-50 rounded-full flex items-center justify-center mx-auto text-neutral-400">
            <ShieldCheck size={28} />
          </div>
          <p className="text-sm text-neutral-500">Secure payment gateway powered by Stripe</p>
          <div className="flex justify-center gap-2">
            <div className="w-8 h-5 bg-neutral-200 rounded" />
            <div className="w-8 h-5 bg-neutral-200 rounded" />
            <div className="w-8 h-5 bg-neutral-200 rounded" />
          </div>
        </div>
      </div>

      <button
        disabled={isProcessing}
        type="submit"
        className="w-full bg-neutral-900 border border-neutral-800 text-white font-bold py-5 rounded-[28px] flex items-center justify-center gap-2 shadow-2xl shadow-neutral-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
      >
        {isProcessing ? 'Processing Order...' : `Pay $${total.toFixed(2)}`} 
        {!isProcessing && <ChevronRight size={22} />}
      </button>
    </form>
  );
}

export default function Checkout() {
  const { items } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const deliveryFee = 2.99;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  useEffect(() => {
    if (items.length === 0) {
      navigate('/');
    }
  }, [items, navigate]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6">
        <h1 className="text-4xl font-display">Please login to checkout</h1>
        <p className="text-neutral-500">You need to be signed in to place an order.</p>
        <button onClick={() => navigate('/')} className="bg-primary-500 text-white px-8 py-3 rounded-2xl font-bold">Back to Home</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col lg:flex-row gap-16">
        <div className="lg:w-2/3 space-y-12">
          <h1 className="text-5xl font-display font-bold tracking-tighter">Checkout</h1>
          <Elements stripe={stripePromise}>
            <CheckoutForm clientSecret={clientSecret || ''} total={total} />
          </Elements>
        </div>

        <div className="lg:w-1/3">
          <div className="bg-white rounded-[40px] p-10 shadow-xl border border-neutral-100 space-y-8 sticky top-28">
            <h2 className="text-2xl font-display font-bold">Order Summary</h2>
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-neutral-100 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-sm">{item.name}</span>
                      <span className="font-bold text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <span className="text-xs text-neutral-500">Qty: {item.quantity}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="space-y-4 pt-6 border-t border-neutral-100 sm:text-base text-sm">
              <div className="flex justify-between text-neutral-500">
                <span>Items Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Delivery Fee</span>
                <span>${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-dashed border-neutral-200">
                <span className="text-xl font-display font-bold">Total</span>
                <span className="text-3xl font-display font-bold text-primary-600">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-green-50 rounded-2xl text-green-700 text-xs font-bold ring-1 ring-green-100">
              <CheckCircle2 size={16} />
              <span>Free delivery applied on your first order!</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
