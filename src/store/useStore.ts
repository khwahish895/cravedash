import { create } from 'zustand';
import { User, Restaurant, MenuItem, OrderItem } from '../types';
import { persist } from 'zustand/middleware';

interface CartState {
  items: OrderItem[];
  restaurantId: string | null;
  addItem: (item: MenuItem, restaurantId: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      restaurantId: null,
      addItem: (item, restaurantId) => set((state) => {
        if (state.restaurantId && state.restaurantId !== restaurantId) {
          // If items from different restaurant, confirm clear or just clear
          // For simplicity here, we clear existing if mismatch
          return {
            items: [{ ...item, quantity: 1 }],
            restaurantId
          };
        }
        
        const existingItem = state.items.find((i) => i.id === item.id);
        if (existingItem) {
          return {
            items: state.items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            )
          };
        }
        
        return {
          items: [...state.items, { ...item, quantity: 1 }],
          restaurantId
        };
      }),
      removeItem: (itemId) => set((state) => ({
        items: state.items.filter((i) => i.id !== itemId),
        restaurantId: state.items.length === 1 ? null : state.restaurantId
      })),
      updateQuantity: (itemId, delta) => set((state) => {
        const newItems = state.items.map((i) =>
          i.id === itemId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
        ).filter(i => i.quantity > 0);
        
        return {
          items: newItems,
          restaurantId: newItems.length === 0 ? null : state.restaurantId
        };
      }),
      clearCart: () => set({ items: [], restaurantId: null })
    }),
    { name: 'cravedash-cart' }
  )
);

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  loading: true,
  setLoading: (loading) => set({ loading })
}));
