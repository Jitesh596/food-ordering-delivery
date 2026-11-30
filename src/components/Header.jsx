import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, ShoppingBag, UserRound } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { user, cartCount, openAuth, logout, lastOrderEvent } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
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

  return (
    <header className="header">
      <Link className="brand" to="/">
        <span className="brand-mark">QB</span>
        <span>
          quickbite<span className="brand-dot">.</span>
        </span>
      </Link>

      <nav className="main-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Discover
        </NavLink>
        {user?.role === 'customer' && (
          <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
            My orders
          </NavLink>
        )}
        {user && user.role !== 'customer' && (
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
        )}
        {user && (
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
            Profile
          </NavLink>
        )}
      </nav>

      <div className="header-actions">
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
          <Link className="cart-button" to="/cart">
            <ShoppingBag size={18} />
            <span>Cart</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </Link>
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
          <button className="button dark small" onClick={() => openAuth('login')}>
            <UserRound size={16} /> Sign in
          </button>
        )}
      </div>
    </header>
  );
}
