import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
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
  const [lastOrderEvent, setLastOrderEvent] = useState(null);
  const [location, setLocation] = useState(() => localStorage.getItem('foodie_location') || 'All');
  const [replaceCartPrompt, setReplaceCartPrompt] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('foodie_location', location);
  }, [location]);

  const notify = useCallback((message, type = 'success') => {
    setNotice({ message, type });
    window.clearTimeout(window.__qbNotice);
    window.__qbNotice = window.setTimeout(() => setNotice(null), 4500);
  }, []);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem('quickbite_cart', JSON.stringify(cart));
  }, [cart]);

  // Auto-login from stored token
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

  // Socket.IO connection
  useEffect(() => {
    if (!user) {
      // Disconnect socket when user logs out
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socket = io(window.location.origin, {
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected:', socket.id);
      // Join user-specific room
      socket.emit('join', user._id);

      // Join role-specific rooms
      if (user.role === 'delivery') {
        socket.emit('join:delivery', user._id);
      }
      if (user.role === 'admin') {
        socket.emit('join', 'admin');
      }
    });

    // Listen for real-time order updates
    socket.on('order:new', (data) => {
      setLastOrderEvent({ type: 'new', ...data, ts: Date.now() });
      notify(`New order ${data.orderNumber} received!`, 'info');
    });

    socket.on('order:statusUpdate', (data) => {
      setLastOrderEvent({ type: 'status', ...data, ts: Date.now() });
      const statusText = data.status.replace(/_/g, ' ');
      notify(`Order ${data.orderNumber} is now: ${statusText}`, 'info');
    });

    socket.on('order:assigned', (data) => {
      setLastOrderEvent({ type: 'assigned', ...data, ts: Date.now() });
      notify(`Order ${data.orderNumber} assigned to ${data.deliveryPartnerName}`, 'info');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?._id, user?.role, notify]);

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
    if (data.refreshToken) {
      localStorage.setItem('quickbite_refresh_token', data.refreshToken);
    }
    setUser(data.user);
    notify(`Welcome${data.user.name ? `, ${data.user.name.split(' ')[0]}` : ''}!`, 'success');
  }

  function logout() {
    const refreshToken = localStorage.getItem('quickbite_refresh_token');
    // Attempt server-side logout (best effort)
    api('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    }).catch(() => {});
    localStorage.removeItem('quickbite_token');
    localStorage.removeItem('quickbite_refresh_token');
    setUser(null);
    setCart({});
    notify('You have signed out.', 'success');
  }

  function addToCart(item, restaurant, options = {}) {
    if (!user) {
      openAuth('login');
      notify('Sign in to add food to your cart.', 'info');
      return;
    }
    if (user.role !== 'customer') {
      notify('Only customer accounts can place orders.', 'error');
      return;
    }
    if (restaurant?.isOpen === false) {
      notify(`${restaurant.name} is currently closed and not accepting orders.`, 'error');
      return;
    }
    if (item?.isAvailable === false) {
      notify(`${item.name} is currently out of stock.`, 'error');
      return;
    }

    const qtyToAdd = Math.max(1, Number(options.quantity) || 1);
    const unitPrice = options.unitPrice !== undefined ? Number(options.unitPrice) : item.price;
    const customizationSummary = options.customizationSummary || '';
    const cartKey = customizationSummary ? `${item._id}__${customizationSummary}` : item._id;

    const current = Object.values(cart);
    if (current.length && String(current[0].restaurant._id) !== String(restaurant._id)) {
      setReplaceCartPrompt({
        oldRestaurantName: current[0].restaurant.name,
        newRestaurant: restaurant,
        item,
        qtyToAdd,
        unitPrice,
        customizationSummary,
        cartKey
      });
      return;
    }

    setCart(old => {
      const existing = old[cartKey];
      return {
        ...old,
        [cartKey]: {
          ...item,
          cartKey,
          price: unitPrice,
          customizationSummary,
          restaurant,
          quantity: (existing?.quantity || 0) + qtyToAdd
        }
      };
    });
    notify(`${item.name} added to your cart.`, 'success');
  }

  function confirmReplaceCart() {
    if (!replaceCartPrompt) return;
    const { newRestaurant, item, qtyToAdd, unitPrice, customizationSummary, cartKey } = replaceCartPrompt;
    setCart({
      [cartKey]: {
        ...item,
        cartKey,
        price: unitPrice,
        customizationSummary,
        restaurant: newRestaurant,
        quantity: qtyToAdd
      }
    });
    setReplaceCartPrompt(null);
    notify(`Cart updated with ${item.name} from ${newRestaurant.name}.`, 'success');
  }

  function cancelReplaceCart() {
    setReplaceCartPrompt(null);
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
      notify('Sign in to save your favourite restaurants.', 'info');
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

  async function toggleWishlist(itemId) {
    if (!user) {
      openAuth('login');
      notify('Sign in to save dishes to your wishlist.', 'info');
      return;
    }
    try {
      const res = await api(`/auth/wishlist/${itemId}`, { method: 'POST' });
      setUser(prev => (prev ? { ...prev, wishlist: res.data.wishlist } : prev));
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
        replaceCartPrompt,
        confirmReplaceCart,
        cancelReplaceCart,
        location,
        setLocation,
        toggleFavorite,
        toggleWishlist,
        notice,
        notify,
        clearNotice: () => setNotice(null),
        lastOrderEvent,
        socket: socketRef
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
