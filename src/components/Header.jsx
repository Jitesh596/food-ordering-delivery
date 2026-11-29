import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ShoppingBag, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { user, cartCount, openAuth, logout } = useApp();
  const navigate = useNavigate();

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
