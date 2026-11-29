import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('quickbite_cart') || '{}');
    } catch {
      return {};
    }
  });
  const [notice, setNotice] = useState(null);

  const notify = (message, type = 'success') => {
    setNotice({ message, type });
    window.clearTimeout(window.__qbNotice);
    window.__qbNotice = window.setTimeout(() => setNotice(null), 4500);
  };

  useEffect(() => {
    localStorage.setItem('quickbite_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const token = localStorage.getItem('quickbite_token');
    if (!token) {
      setAuthReady(true);
      return;
    }
    api('/auth/me')
      .then(res => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('quickbite_token');
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((sum, row) => sum + row.quantity, 0);

  function openAuth(mode = 'login') {
    setAuthModal({ open: true, mode });
  }

  function closeAuth() {
    setAuthModal(prev => ({ ...prev, open: false }));
  }

  function handleAuthSuccess(data) {
    localStorage.setItem('quickbite_token', data.token);
    setUser(data.user);
    notify(`Welcome${data.user.name ? `, ${data.user.name.split(' ')[0]}` : ''}!`, 'success');
  }

  function logout() {
    localStorage.removeItem('quickbite_token');
    setUser(null);
    notify('You have signed out.', 'success');
  }

  function addToCart(item, restaurant) {
    if (!user) {
      openAuth('login');
      notify('Sign in to add food to your cart.', 'info');
      return;
    }
    if (user.role !== 'customer') {
      notify('Only customer accounts can place orders.', 'error');
      return;
    }
    const current = Object.values(cart);
    if (current.length && current[0].restaurant._id !== restaurant._id) {
      notify('Your cart has items from another restaurant. Clear cart to switch.', 'error');
      return;
    }
    setCart(old => {
      const existing = old[item._id];
      return {
        ...old,
        [item._id]: {
          ...item,
          restaurant,
          quantity: (existing?.quantity || 0) + 1
        }
      };
    });
    notify(`${item.name} added to your basket.`, 'success');
  }

  function changeQty(itemId, delta) {
    setCart(old => {
      const next = { ...old };
      const row = next[itemId];
      if (!row) return old;
      const updatedQty = row.quantity + delta;
      if (updatedQty <= 0) delete next[itemId];
      else next[itemId] = { ...row, quantity: updatedQty };
      return next;
    });
  }

  function clearCart() {
    setCart({});
  }

  async function toggleFavorite(restaurantId) {
    if (!user) {
      openAuth('login');
      notify('Sign in to save your favourite kitchens.', 'info');
      return;
    }
    try {
      const res = await api(`/auth/favorites/${restaurantId}`, { method: 'POST' });
      setUser(prev => (prev ? { ...prev, favorites: res.data.favorites } : prev));
      notify(res.message, 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        authReady,
        authModal,
        openAuth,
        closeAuth,
        handleAuthSuccess,
        logout,
        cart,
        cartItems,
        cartCount,
        addToCart,
        changeQty,
        clearCart,
        toggleFavorite,
        notice,
        notify,
        clearNotice: () => setNotice(null)
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
