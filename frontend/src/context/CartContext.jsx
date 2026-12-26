import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { calculateClientPricing } from '../utils/formatters';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'shopease_guest_cart_v1';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
};

export const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]);
  const [pricing, setPricing] = useState(calculateClientPricing([]));
  const [loading, setLoading] = useState(true);
  const [mutatingId, setMutatingId] = useState(null);
  const syncedUserIdRef = useRef(null);

  const loadServerCart = useCallback(async () => {
    try {
      const { data } = await api.get('/cart');
      setItems(data.items || []);
      setPricing(data.pricing || calculateClientPricing(data.items || []));
    } catch {
      setItems([]);
      setPricing(calculateClientPricing([]));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    const init = async () => {
      setLoading(true);
      if (user) {
        const guestItems = readGuestCart();
        if (guestItems.length > 0 && syncedUserIdRef.current !== user._id) {
          syncedUserIdRef.current = user._id;
          try {
            const payload = guestItems
              .filter((g) => g.productId && g.quantity > 0)
              .map((g) => ({ productId: g.productId, quantity: g.quantity }));
            if (payload.length > 0) {
              const { data } = await api.post('/cart/sync', { items: payload });
              setItems(data.items || []);
              setPricing(data.pricing || calculateClientPricing(data.items || []));
              writeGuestCart([]);
              setLoading(false);
              return;
            }
          } catch {
            // Fall through to loading server cart
          }
        }
        await loadServerCart();
      } else {
        syncedUserIdRef.current = null;
        const guestItems = readGuestCart();
        setItems(guestItems);
        setPricing(calculateClientPricing(guestItems));
        setLoading(false);
      }
    };

    init();
  }, [user, authLoading, loadServerCart]);

  const addToCart = async (product, quantity = 1) => {
    const productId = product._id || product.productId;
    if (!productId) return false;

    const availableStock = Number(product.stock ?? 99);
    if (availableStock < 1) {
      toast.error('This product is currently out of stock.');
      return false;
    }

    setMutatingId(productId);
    try {
      if (user) {
        const { data } = await api.post('/cart', { productId, quantity });
        setItems(data.items || []);
        setPricing(data.pricing || calculateClientPricing(data.items || []));
      } else {
        const current = readGuestCart();
        const idx = current.findIndex((i) => i.productId === productId);
        if (idx > -1) {
          const nextQty = current[idx].quantity + quantity;
          if (nextQty > availableStock) {
            toast.error(`Only ${availableStock} unit(s) available in stock.`);
            return false;
          }
          current[idx] = {
            ...current[idx],
            quantity: nextQty,
            subtotal: Math.round(current[idx].price * nextQty * 100) / 100,
          };
        } else {
          if (quantity > availableStock) {
            toast.error(`Only ${availableStock} unit(s) available in stock.`);
            return false;
          }
          current.push({
            productId,
            name: product.name,
            slug: product.slug || productId,
            brand: product.brand || 'ShopEase Studio',
            category: product.category?.name || product.category || '',
            image: product.images?.[0] || product.image || '',
            price: Number(product.price),
            originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
            stock: availableStock,
            quantity,
            subtotal: Math.round(Number(product.price) * quantity * 100) / 100,
          });
        }
        writeGuestCart(current);
        setItems(current);
        setPricing(calculateClientPricing(current));
      }
      toast.success(`${product.name} added to cart`);
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not add item to cart');
      return false;
    } finally {
      setMutatingId(null);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    setMutatingId(productId);
    try {
      if (user) {
        const { data } = await api.put(`/cart/${productId}`, { quantity });
        setItems(data.items || []);
        setPricing(data.pricing || calculateClientPricing(data.items || []));
      } else {
        const current = readGuestCart();
        const idx = current.findIndex((i) => i.productId === productId);
        if (idx === -1) return;
        if (quantity <= 0) {
          current.splice(idx, 1);
        } else if (quantity > current[idx].stock) {
          toast.error(`Only ${current[idx].stock} unit(s) available in stock.`);
          return;
        } else {
          current[idx] = {
            ...current[idx],
            quantity,
            subtotal: Math.round(current[idx].price * quantity * 100) / 100,
          };
        }
        writeGuestCart(current);
        setItems(current);
        setPricing(calculateClientPricing(current));
      }
    } catch (err) {
      toast.error(err.message || 'Could not update quantity');
    } finally {
      setMutatingId(null);
    }
  };

  const removeFromCart = async (productId) => {
    setMutatingId(productId);
    try {
      if (user) {
        const { data } = await api.delete(`/cart/${productId}`);
        setItems(data.items || []);
        setPricing(data.pricing || calculateClientPricing(data.items || []));
      } else {
        const next = readGuestCart().filter((i) => i.productId !== productId);
        writeGuestCart(next);
        setItems(next);
        setPricing(calculateClientPricing(next));
      }
      toast.success('Removed from cart');
    } catch (err) {
      toast.error(err.message || 'Could not remove item');
    } finally {
      setMutatingId(null);
    }
  };

  const clearCart = async ({ silent = false } = {}) => {
    try {
      if (user) {
        await api.delete('/cart');
      } else {
        writeGuestCart([]);
      }
      setItems([]);
      setPricing(calculateClientPricing([]));
      if (!silent) toast.success('Cart cleared');
    } catch (err) {
      if (!silent) toast.error(err.message || 'Could not clear cart');
    }
  };

  const resetLocalCartState = () => {
    setItems([]);
    setPricing(calculateClientPricing([]));
  };

  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        pricing,
        itemCount,
        loading,
        mutatingId,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart: loadServerCart,
        resetLocalCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
