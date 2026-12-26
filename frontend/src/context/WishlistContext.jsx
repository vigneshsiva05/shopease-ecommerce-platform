import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      loadWishlist();
    }
  }, [authLoading, loadWishlist]);

  const isInWishlist = useCallback(
    (productId) => products.some((p) => (p._id || p) === productId),
    [products]
  );

  const toggleWishlist = async (product) => {
    const productId = product._id || product;
    if (!user) {
      toast('Sign in to save items to your wishlist', { icon: '♡' });
      navigate('/login', { state: { from: window.location.pathname } });
      return false;
    }

    const exists = isInWishlist(productId);
    try {
      if (exists) {
        const { data } = await api.delete(`/wishlist/${productId}`);
        setProducts(data.products || []);
        toast.success('Removed from wishlist');
      } else {
        const { data } = await api.post(`/wishlist/${productId}`);
        setProducts(data.products || []);
        toast.success('Saved to wishlist');
      }
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not update wishlist');
      return false;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        products,
        count: products.length,
        loading,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
};
