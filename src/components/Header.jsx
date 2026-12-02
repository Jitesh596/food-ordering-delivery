import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Heart, LogOut, MapPin, Search, ShoppingBag, UserRound } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

const LOCATIONS = ['All', 'Delhi NCR', 'Gurugram', 'Rewari', 'Noida'];

export default function Header() {
  const { user, cartCount, openAuth, logout, lastOrderEvent, location, setLocation } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    api('/notifications')
      .then(res => setNotifications(res.data || []))
      .catch(() => {});
  }, [user?._id, lastOrderEvent?.ts]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  async function markAllRead() {
    try {
      await api('/notifications/read-all', { method: 'PATCH' });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  }

  function onLogout() {
    logout();
    navigate('/');
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = headerSearch.trim();
    navigate(q ? `/restaurants?search=${encodeURIComponent(q)}` : '/restaurants');
  }

  return (
    <header className="header">
      <div className="header-left">
        <Link className="brand" to="/">
          <span className="brand-mark">F</span>
          <span>
            foodie<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="location-picker" title="Select delivery city">
          <MapPin size={15} className="loc-icon" />
          <select
            value={location}
            onChange={e => setLocation(e.target.value)}
            aria-label="Select location"
          >
            {LOCATIONS.map(loc => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Cities' : loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav className="main-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Home
        </NavLink>
        <NavLink to="/restaurants" className={({ isActive }) => (isActive ? 'active' : '')}>
          Explore Restaurants
        </NavLink>
        <NavLink to="/offers" className={({ isActive }) => (isActive ? 'active' : '')}>
          Offers
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? 'active' : '')}>
          About
        </NavLink>
        <NavLink to="/contact" className={({ isActive }) => (isActive ? 'active' : '')}>
          Contact
        </NavLink>
        {user?.role === 'customer' && (
          <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
            My Orders
          </NavLink>
        )}
        {user && user.role !== 'customer' && (
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
        )}
      </nav>

      <div className="header-actions">
        <form className="header-search-mini" onSubmit={handleSearchSubmit}>
          <Search size={15} />
          <input
            value={headerSearch}
            onChange={e => setHeaderSearch(e.target.value)}
            placeholder="Search food or restaurants..."
            aria-label="Search food or restaurants"
          />
        </form>

        {user && (
          <div className="notif-wrap">
            <button
              type="button"
              className="icon-button notif-btn"
              onClick={() => setNotifOpen(v => !v)}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>
            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header">
                  <b>Notifications</b>
                  {unreadCount > 0 && (
                    <button type="button" onClick={markAllRead}>
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="notif-empty">No notifications yet.</p>
                ) : (
                  <div className="notif-list">
                    {notifications.slice(0, 6).map(n => (
                      <div key={n._id} className={`notif-item ${n.isRead ? '' : 'unread'}`}>
                        <strong>{n.title}</strong>
                        <p>{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {user?.role === 'customer' && (
          <>
            <Link className="icon-button" to="/profile" title="Wishlist & Saved" aria-label="Wishlist">
              <Heart size={18} />
            </Link>
            <Link className="cart-button" to="/cart">
              <ShoppingBag size={18} />
              <span>Cart</span>
              {cartCount > 0 && <b>{cartCount}</b>}
            </Link>
          </>
        )}

        {user ? (
          <div className="user-chip">
            <Link to="/profile" className="user-chip-link" title="View profile">
              <span className="avatar">{user.name?.[0]?.toUpperCase()}</span>
              <span className="user-name">{user.name?.split(' ')[0]}</span>
            </Link>
            <button className="icon-button logout" title="Sign out" onClick={onLogout}>
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <div className="auth-btn-pair">
            <button className="button outline small" onClick={() => openAuth('login')}>
              Login
            </button>
            <button className="button primary small" onClick={() => openAuth('register')}>
              <UserRound size={15} /> Signup
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
