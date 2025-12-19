import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
}

interface CartStore {
  items: CartItem[];
  isLoading: boolean;
  addItem: (item: Omit<CartItem, 'id'>) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => void;
  loadCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      addItem: async (item) => {
        set({ isLoading: true });

        try {
          // Check if item already exists
          const existingItem = get().items.find(
            (i) => i.product_id === item.product_id
          );

          if (existingItem) {
            // Update quantity
            await get().updateQuantity(
              item.product_id,
              existingItem.quantity + item.quantity
            );
          } else {
            // Add new item
            const response = await fetch('/api/cart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(item),
            });

            if (response.ok) {
              const { item: newItem } = await response.json();
              set((state) => ({
                items: [...state.items, newItem],
              }));
            } else {
              // Fallback to local storage if not authenticated
              const tempItem = {
                id: `temp-${Date.now()}`,
                ...item,
              };
              set((state) => ({
                items: [...state.items, tempItem],
              }));
            }
          }
        } catch (error) {
          console.error('Error adding to cart:', error);
          // Fallback to local storage
          const tempItem = {
            id: `temp-${Date.now()}`,
            ...item,
          };
          set((state) => ({
            items: [...state.items, tempItem],
          }));
        } finally {
          set({ isLoading: false });
        }
      },

      removeItem: async (productId) => {
        set({ isLoading: true });

        try {
          const item = get().items.find((i) => i.product_id === productId);
          if (item && !item.id.startsWith('temp-')) {
            await fetch(`/api/cart/${item.id}`, {
              method: 'DELETE',
            });
          }

          set((state) => ({
            items: state.items.filter((i) => i.product_id !== productId),
          }));
        } catch (error) {
          console.error('Error removing from cart:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      updateQuantity: async (productId, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(productId);
          return;
        }

        set({ isLoading: true });

        try {
          const item = get().items.find((i) => i.product_id === productId);

          if (item && !item.id.startsWith('temp-')) {
            await fetch(`/api/cart/${item.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ quantity }),
            });
          }

          set((state) => ({
            items: state.items.map((i) =>
              i.product_id === productId ? { ...i, quantity } : i
            ),
          }));
        } catch (error) {
          console.error('Error updating quantity:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: () => {
        set({ items: [] });
      },

      loadCart: async () => {
        set({ isLoading: true });

        try {
          const response = await fetch('/api/cart');

          if (response.ok) {
            const { items } = await response.json();
            set({ items });
          }
        } catch (error) {
          console.error('Error loading cart:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
