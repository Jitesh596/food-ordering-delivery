import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Bike, Check, ChefHat, Clock3, Compass, CreditCard,
  Heart, LogIn, LogOut, MapPin, Minus, PackageCheck, Plus, Search, ShieldCheck,
  ShoppingBag, ShoppingCart, Star, Store, Truck, UserRound, Utensils, X
} from 'lucide-react';
import { api, money, prettyStatus } from './api';

const fallbackImage = 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=1000';
const statusSteps = ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'delivered'];

function Image({ src, alt, className = '' }) {
  return <img className={className} src={src || fallbackImage} alt={alt || ''} onError={e => { e.currentTarget.src = fallbackImage; }} />;
}

function Notice({ notice, clear }) {
  if (!notice) return null;
  return <div className={`notice ${notice.type}`} role="status">{notice.message}<button onClick={clear} aria-label="Dismiss"><X size={15} /></button></div>;
}

function AuthModal({ mode, onClose, onSuccess, notify }) {
  const [kind, setKind] = useState(mode || 'login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      const result = await api(`/auth/${kind === 'register' ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(form) });
      onSuccess(result.data); onClose();
    } catch (error) { notify(error.message, 'error'); }
    finally { setBusy(false); }
  }
  return <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="auth-card modal-card">
      <button className="icon-button close-button" onClick={onClose}><X size={20} /></button>
      <div className="brand-mark large">QB</div>
      <p className="eyebrow">GOOD FOOD, GOOD MOOD</p>
      <h2>{kind === 'register' ? 'Create your account' : 'Welcome back'}</h2>
      <p className="muted">{kind === 'register' ? 'Join QuickBite and find your next favourite.' : 'Sign in to order, track and enjoy.'}</p>
      <form onSubmit={submit} className="form-stack">
        {kind === 'register' && <label>Your name<input name="name" value={form.name} onChange={update} placeholder="Alex Morgan" required minLength="2" /></label>}
        <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
        {kind === 'register' && <label>Phone number<input name="phone" value={form.phone} onChange={update} placeholder="98765 43210" /></label>}
        <label>Password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 8 characters" minLength="8" required /></label>
        <button className="button primary full" disabled={busy}>{busy ? 'Please wait…' : kind === 'register' ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
      </form>
      <p className="switch-auth">{kind === 'register' ? 'Already have an account?' : 'New to QuickBite?'} <button onClick={() => setKind(kind === 'register' ? 'login' : 'register')}>{kind === 'register' ? 'Sign in' : 'Create an account'}</button></p>
    </section>
  </div>;
}

function Header({ user, cartCount, onAuth, onLogout, onNavigate, active }) {
  return <header className="header">
    <button className="brand" onClick={() => onNavigate('home')}><span className="brand-mark">QB</span><span>quickbite<span className="brand-dot">.</span></span></button>
    <nav className="main-nav">
      <button className={active === 'home' ? 'active' : ''} onClick={() => onNavigate('home')}>Discover</button>
      {user?.role === 'customer' && <button className={active === 'orders' ? 'active' : ''} onClick={() => onNavigate('orders')}>My orders</button>}
      {user && user.role !== 'customer' && <button className={active === 'dashboard' ? 'active' : ''} onClick={() => onNavigate('dashboard')}>Dashboard</button>}
    </nav>
    <div className="header-actions">
      {user?.role === 'customer' && <button className="cart-button" onClick={() => onNavigate('cart')}><ShoppingBag size={18} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</button>}
      {user ? <div className="user-chip"><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span className="user-name">{user.name?.split(' ')[0]}</span><button className="icon-button logout" title="Sign out" onClick={onLogout}><LogOut size={17} /></button></div> : <button className="button dark small" onClick={onAuth}><UserRound size={16} /> Sign in</button>}
    </div>
  </header>;
}

function RestaurantCard({ restaurant, onSelect }) {
  return <button className="restaurant-card" onClick={() => onSelect(restaurant)}>
    <div className="restaurant-photo"><Image src={restaurant.imageUrl} alt={restaurant.name} /><span className="delivery-pill"><Clock3 size={13} /> {restaurant.deliveryMinutes} min</span><span className="heart"><Heart size={17} /></span></div>
    <div className="restaurant-info"><div><h3>{restaurant.name}</h3><p>{restaurant.cuisine} <span>·</span> {money(restaurant.deliveryFee)} delivery</p></div><span className="rating"><Star size={14} fill="currentColor" /> 4.8</span></div>
  </button>;
}

function Home({ restaurants, search, setSearch, onSelect, loading }) {
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow"><span className="spark">✦</span> YOUR NEIGHBOURHOOD, ON A PLATE</span><h1>Good food.<br /><em>Great days.</em></h1><p>Local kitchens, fresh flavours and little moments worth looking forward to.</p>
        <div className="hero-search"><Search size={19} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search restaurants or cuisines" /><span>⌘ K</span></div>
        <div className="hero-perks"><span><Check size={14} /> Handpicked kitchens</span><span><Check size={14} /> Easy order tracking</span></div>
      </div>
      <div className="hero-art"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-image-wrap"><Image src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000" alt="Fresh food bowl" /></div><div className="floating-note note-top"><span className="note-icon">✦</span><span><b>Made fresh</b><small>Just for you</small></span></div><div className="floating-note note-bottom"><span className="note-icon green">✓</span><span><b>On its way</b><small>Track every step</small></span></div></div>
    </section>
    <section className="discovery-section"><div className="section-heading"><div><span className="eyebrow">A LITTLE SOMETHING FOR EVERY CRAVING</span><h2>Explore kitchens</h2></div><span className="result-count">{restaurants.length} places to love</span></div>
      {loading ? <div className="loading-state">Finding the good stuff…</div> : restaurants.length ? <div className="restaurant-grid">{restaurants.map(r => <RestaurantCard key={r._id} restaurant={r} onSelect={onSelect} />)}</div> : <div className="empty-state"><Compass size={30} /><h3>No kitchens found</h3><p>Try another search or clear your filters.</p></div>}
    </section>
  </>;
}

function RestaurantDetail({ restaurant, onBack, cart, addToCart, notify }) {
  const [data, setData] = useState({ menu: [], reviews: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => { let alive = true; api(`/restaurants/${restaurant._id}`).then(r => { if (alive) setData(r.data); }).catch(e => notify(e.message, 'error')).finally(() => alive && setLoading(false)); return () => { alive = false; }; }, [restaurant._id]);
  const categories = [...new Set(data.menu.map(item => item.category))];
  return <main className="page-content">
    <button className="back-link" onClick={onBack}><ArrowLeft size={17} /> All restaurants</button>
    <section className="restaurant-banner"><Image src={restaurant.imageUrl} alt={restaurant.name} /><div className="restaurant-banner-shade" /><div className="restaurant-banner-content"><span className="eyebrow">NEIGHBOURHOOD FAVOURITE</span><h1>{restaurant.name}</h1><p>{restaurant.description}</p><div className="banner-meta"><span><Star size={15} fill="currentColor" /> 4.8 rating</span><span><Clock3 size={15} /> {restaurant.deliveryMinutes} min</span><span><Bike size={16} /> {money(restaurant.deliveryFee)} delivery</span></div></div></section>
    <div className="menu-heading"><div><span className="eyebrow">MADE WITH CARE</span><h2>Our menu</h2></div><span className="muted">A few good things to start with</span></div>
    {loading ? <div className="loading-state">Loading the menu…</div> : categories.map(category => <section key={category} className="menu-category"><h3>{category}</h3><div className="menu-grid">{data.menu.filter(item => item.category === category).map(item => <article className="menu-card" key={item._id}><div className="menu-card-copy"><div className="veg-dot" title={item.isVegetarian ? 'Vegetarian' : 'Non-vegetarian'}>{item.isVegetarian ? 'V' : '•'}</div><h4>{item.name}</h4><p>{item.description}</p><strong>{money(item.price)}</strong></div><div className="menu-card-side"><Image src={item.imageUrl || restaurant.imageUrl} alt={item.name} /><button className="add-button" onClick={() => addToCart(item, restaurant)}><Plus size={17} /> Add</button></div></article>)}</div></section>)}
    <section className="reviews-strip"><div><span className="eyebrow">KIND WORDS</span><h2>What people say</h2></div>{data.reviews.length ? <div className="review-list">{data.reviews.slice(0, 3).map(review => <div key={review._id} className="review-item"><div className="stars">{'★'.repeat(review.rating)}<span>{'★'.repeat(5 - review.rating)}</span></div><p>{review.comment || 'Lovely experience!'}</p><small>{review.customer?.name || 'Guest'}</small></div>)}</div> : <p className="muted">Reviews from happy diners will show up here.</p>}</section>
  </main>;
}

function CartPage({ cart, setCart, onBrowse, onPlaced, notify }) {
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const items = Object.values(cart);
  const restaurant = items[0]?.restaurant;
  const subtotal = items.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const deliveryFee = restaurant?.deliveryFee || 0;
  const total = subtotal + deliveryFee;
  function changeQty(id, delta) { setCart(old => { const next = { ...old }; const row = next[id]; if (!row) return old; row.quantity += delta; if (row.quantity <= 0) delete next[id]; return next; }); }
  async function placeOrder(e) {
    e.preventDefault(); if (!items.length) return;
    if (items.some(row => row.restaurant._id !== restaurant._id)) return notify('Please order from one restaurant at a time.', 'error');
    setBusy(true);
    try {
      const result = await api('/orders', { method: 'POST', body: JSON.stringify({ restaurantId: restaurant._id, items: items.map(row => ({ menuItemId: row._id, quantity: row.quantity })), deliveryAddress: address, phone, paymentMethod }) });
      setCart({}); onPlaced(result.data); notify('Your order is in! The kitchen has been notified.', 'success');
    } catch (error) { notify(error.message, 'error'); }
    finally { setBusy(false); }
  }
  if (!items.length) return <main className="page-content"><div className="empty-state tall"><ShoppingCart size={36} /><h2>Your cart is taking a little break</h2><p>Add something delicious from a local kitchen.</p><button className="button primary" onClick={onBrowse}>Explore restaurants <ArrowRight size={17} /></button></div></main>;
  return <main className="page-content"><button className="back-link" onClick={onBrowse}><ArrowLeft size={17} /> Keep browsing</button><div className="checkout-layout"><section><span className="eyebrow">ALMOST THERE</span><h1 className="page-title">Your basket</h1><div className="cart-restaurant"><Store size={18} /><b>{restaurant.name}</b><span>{items.length} items</span></div><div className="cart-lines">{items.map(row => <div className="cart-line" key={row._id}><Image src={row.imageUrl || restaurant.imageUrl} alt={row.name} /><div className="cart-line-name"><b>{row.name}</b><small>{money(row.price)} each</small></div><div className="quantity-control"><button onClick={() => changeQty(row._id, -1)}><Minus size={14} /></button><b>{row.quantity}</b><button onClick={() => changeQty(row._id, 1)}><Plus size={14} /></button></div><strong>{money(row.price * row.quantity)}</strong></div>)}</div></section>
    <aside className="checkout-card"><h2>Delivery details</h2><form onSubmit={placeOrder} className="form-stack"><label>Delivery address<textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="House / street, area, city, PIN code" required rows="3" /></label><label>Phone number<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Your contact number" required /></label><div className="field-label">Payment method</div><label className={`payment-option ${paymentMethod === 'cash' ? 'selected' : ''}`}><input type="radio" value="cash" checked={paymentMethod === 'cash'} onChange={e => setPaymentMethod(e.target.value)} /><span><b>Cash on delivery</b><small>Pay when your food arrives</small></span></label><label className={`payment-option ${paymentMethod === 'mock_online' ? 'selected' : ''}`}><input type="radio" value="mock_online" checked={paymentMethod === 'mock_online'} onChange={e => setPaymentMethod(e.target.value)} /><span><b>Demo online payment</b><small>Simulated payment for project demo</small></span></label><div className="bill"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery fee</span><b>{money(deliveryFee)}</b></div><div className="bill-total"><span>Total</span><b>{money(total)}</b></div></div><button className="button primary full" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${money(total)}`} <ArrowRight size={17} /></button><small className="fine-print">Demo app: online payment is simulated and no real money is charged.</small></form></aside></div></main>;
}

function OrderCard({ order, action, actionLabel, partnerList, onAssign, canReview, onReview }) {
  const currentStep = statusSteps.indexOf(order.status);
  return <article className="order-card"><div className="order-top"><div><span className="eyebrow">{order.orderNumber}</span><h3>{order.restaurant?.name || 'Restaurant order'}</h3><small>{new Date(order.createdAt).toLocaleString()}</small></div><span className={`status status-${order.status}`}>{prettyStatus(order.status)}</span></div>{order.status !== 'cancelled' && <div className="tracking-progress">{statusSteps.map((step, index) => <div key={step} className={`tracking-step ${index <= currentStep ? 'done' : ''}`}><span>{index < currentStep ? <Check size={11} /> : index + 1}</span><small>{prettyStatus(step)}</small></div>)}</div>}{order.status === 'cancelled' && <p className="cancelled-note">This order was cancelled.</p>}<div className="order-items">{order.items.map((item, index) => <span key={index}>{item.quantity} × {item.name}</span>)}</div><div className="order-bottom"><div><b>{money(order.total)}</b><small>{order.paymentMethod === 'mock_online' ? 'Demo online payment' : 'Cash on delivery'}</small></div><div className="order-actions">{partnerList && <select defaultValue={order.assignedDeliveryPartner?._id || ''} onChange={e => onAssign(order._id, e.target.value)}><option value="">Assign delivery</option>{partnerList.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select>}{action && <select defaultValue="" onChange={e => { if (e.target.value) action(order._id, e.target.value); e.target.value = ''; }}><option value="">Update status</option>{actionLabel.map(s => <option key={s} value={s}>{prettyStatus(s)}</option>)}</select>}{canReview && <button className="button outline small" onClick={() => onReview(order)}>Leave a review</button>}</div></div>{order.assignedDeliveryPartner && <p className="assigned-note"><Bike size={14} /> Delivery partner: {order.assignedDeliveryPartner.name}</p>}</article>;
}

function OrdersPage({ orders, loading, onReview }) {
  return <main className="page-content"><div className="section-heading"><div><span className="eyebrow">THE GOOD STUFF IS ON ITS WAY</span><h1 className="page-title">Your orders</h1></div></div>{loading ? <div className="loading-state">Fetching your orders…</div> : orders.length ? <div className="order-list">{orders.map(order => <OrderCard key={order._id} order={order} canReview={order.status === 'delivered'} onReview={onReview} />)}</div> : <div className="empty-state tall"><PackageCheck size={36} /><h2>No orders yet</h2><p>Your next delicious discovery is just around the corner.</p></div>}</main>;
}

function Dashboard({ user, notify, onReview }) {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState({ name: '', email: '', password: 'Password123!', phone: '', role: 'delivery' });
  const [creatingStaff, setCreatingStaff] = useState(false);
  const isAdmin = user.role === 'admin';
  const isRestaurant = user.role === 'restaurant';
  const isDelivery = user.role === 'delivery';
  async function load() {
    setLoading(true);
    try {
      if (isAdmin) {
        const [dashboard, allOrders, deliveryPartners] = await Promise.all([api('/admin/dashboard'), api('/orders/restaurant'), api('/admin/delivery-partners')]);
        setStats(dashboard.data); setOrders(allOrders.data); setPartners(deliveryPartners.data);
      } else if (isRestaurant) setOrders((await api('/orders/restaurant')).data);
      else setOrders((await api('/orders/delivery')).data);
    } catch (error) { notify(error.message, 'error'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [user._id]);
  async function updateStatus(id, status) {
    try { await api(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); notify('Order status updated.', 'success'); load(); }
    catch (error) { notify(error.message, 'error'); }
  }
  async function assign(id, deliveryPartnerId) {
    if (!deliveryPartnerId) return;
    try { await api(`/orders/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ deliveryPartnerId }) }); notify('Delivery partner assigned.', 'success'); load(); }
    catch (error) { notify(error.message, 'error'); }
  }
  async function createStaff(e) {
    e.preventDefault(); setCreatingStaff(true);
    try { await api('/admin/users', { method: 'POST', body: JSON.stringify(staff) }); notify('Staff account created.', 'success'); setStaff({ name: '', email: '', password: 'Password123!', phone: '', role: 'delivery' }); }
    catch (error) { notify(error.message, 'error'); }
    finally { setCreatingStaff(false); }
  }
  const statusOptions = isRestaurant ? ['confirmed', 'preparing', 'ready_for_pickup', 'cancelled'] : ['picked_up', 'delivered'];
  return <main className="page-content dashboard-page"><div className="dashboard-heading"><div><span className="eyebrow">YOUR QUICKBITE WORKSPACE</span><h1 className="page-title">{isAdmin ? 'Platform overview' : isRestaurant ? 'Kitchen dashboard' : 'Delivery queue'}</h1><p className="muted">Welcome back, {user.name}. Here’s what needs your attention.</p></div><button className="button outline small" onClick={load}>Refresh <Compass size={15} /></button></div>
    {isAdmin && stats && <div className="stats-grid"><div className="stat-card"><span>Registered users</span><b>{stats.users}</b><small><UserRound size={14} /> Across all roles</small></div><div className="stat-card"><span>Restaurants</span><b>{stats.restaurants}</b><small><Store size={14} /> Active kitchens</small></div><div className="stat-card"><span>Total orders</span><b>{stats.orders}</b><small><ShoppingBag size={14} /> All time</small></div><div className="stat-card"><span>Delivered sales</span><b>{money(stats.revenue)}</b><small><CreditCard size={14} /> Delivered orders</small></div></div>}
    {isAdmin && <section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">TEAM ACCESS</span><h2>Create a staff account</h2></div><ShieldCheck size={22} /></div><form className="staff-form" onSubmit={createStaff}><input placeholder="Full name" value={staff.name} onChange={e => setStaff({ ...staff, name: e.target.value })} required /><input type="email" placeholder="Email" value={staff.email} onChange={e => setStaff({ ...staff, email: e.target.value })} required /><input placeholder="Phone" value={staff.phone} onChange={e => setStaff({ ...staff, phone: e.target.value })} /><input type="password" placeholder="Password (8+ characters)" value={staff.password} onChange={e => setStaff({ ...staff, password: e.target.value })} minLength="8" required /><select value={staff.role} onChange={e => setStaff({ ...staff, role: e.target.value })}><option value="delivery">Delivery partner</option><option value="restaurant">Restaurant manager</option><option value="admin">Admin</option></select><button className="button primary" disabled={creatingStaff}>{creatingStaff ? 'Creating…' : 'Create account'} <Plus size={16} /></button></form></section>}
    <section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">{isDelivery ? 'READY FOR YOUR NEXT RUN' : 'KEEP THINGS MOVING'}</span><h2>{isDelivery ? 'Assigned deliveries' : isRestaurant ? 'Incoming orders' : 'Recent orders'}</h2></div><span className="muted">{orders.length} shown</span></div>
      {loading ? <div className="loading-state">Loading workspace…</div> : orders.length ? <div className="order-list compact">{orders.map(order => <OrderCard key={order._id} order={order} action={(!isAdmin && (isRestaurant || isDelivery)) || isAdmin ? updateStatus : null} actionLabel={statusOptions} partnerList={isAdmin ? partners : null} onAssign={assign} />)}</div> : <div className="empty-inline"><PackageCheck size={24} /><span>No orders need attention right now.</span></div>}
    </section>
    {isAdmin && stats?.orderStatuses?.length > 0 && <section className="dashboard-panel"><div className="panel-heading"><div><span className="eyebrow">LIVE SNAPSHOT</span><h2>Orders by status</h2></div></div><div className="status-bars">{stats.orderStatuses.map(row => <div key={row._id} className="status-bar-row"><span>{prettyStatus(row._id)}</span><div><i style={{ width: `${Math.max(4, row.count / Math.max(...stats.orderStatuses.map(s => s.count)) * 100)}%` }} /></div><b>{row.count}</b></div>)}</div></section>}
  </main>;
}

function ReviewModal({ order, onClose, notify }) {
  const [rating, setRating] = useState(5); const [comment, setComment] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e) { e.preventDefault(); setBusy(true); try { await api('/reviews', { method: 'POST', body: JSON.stringify({ orderId: order._id, rating, comment }) }); notify('Review submitted. Thank you!', 'success'); onClose(); } catch (error) { notify(error.message, 'error'); } finally { setBusy(false); } }
  return <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}><section className="modal-card review-modal"><button className="icon-button close-button" onClick={onClose}><X size={20} /></button><span className="eyebrow">A LITTLE FEEDBACK GOES A LONG WAY</span><h2>How was {order.restaurant?.name}?</h2><p className="muted">Your review helps your neighbourhood choose well.</p><form onSubmit={submit} className="form-stack"><div className="rating-picker">{[1, 2, 3, 4, 5].map(value => <button type="button" key={value} onClick={() => setRating(value)} className={value <= rating ? 'chosen' : ''}><Star fill="currentColor" size={29} /></button>)}</div><label>Your thoughts<textarea rows="4" value={comment} onChange={e => setComment(e.target.value)} placeholder="Tell us what you loved…" maxLength="500" /></label><button className="button primary full" disabled={busy}>{busy ? 'Sending…' : 'Submit review'}</button></form></section></div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [view, setView] = useState('home');
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('quickbite_cart') || '{}'); } catch { return {}; } });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reviewOrder, setReviewOrder] = useState(null);
  const cartCount = Object.values(cart).reduce((sum, row) => sum + row.quantity, 0);
  const notify = (message, type = 'success') => { setNotice({ message, type }); window.clearTimeout(window.__qbNotice); window.__qbNotice = window.setTimeout(() => setNotice(null), 4500); };
  useEffect(() => { localStorage.setItem('quickbite_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { api('/restaurants').then(result => setRestaurants(result.data)).catch(error => notify(error.message, 'error')).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    const token = localStorage.getItem('quickbite_token'); if (!token) return;
    api('/auth/me').then(result => setUser(result.data.user)).catch(() => { localStorage.removeItem('quickbite_token'); setUser(null); });
  }, []);
  useEffect(() => {
    if (view !== 'orders' || !user) return;
    setOrdersLoading(true); api('/orders/my').then(result => setOrders(result.data)).catch(error => notify(error.message, 'error')).finally(() => setOrdersLoading(false));
  }, [view, user]);
  const filteredRestaurants = useMemo(() => restaurants.filter(r => `${r.name} ${r.cuisine} ${r.description}`.toLowerCase().includes(search.toLowerCase())), [restaurants, search]);
  function authSuccess(data) { localStorage.setItem('quickbite_token', data.token); setUser(data.user); notify(`Welcome${data.user.name ? `, ${data.user.name.split(' ')[0]}` : ''}!`, 'success'); }
  function logout() { localStorage.removeItem('quickbite_token'); setUser(null); setView('home'); setSelectedRestaurant(null); notify('You have signed out.', 'success'); }
  function navigate(next) { if (next === 'cart' && !user) { setAuthMode('login'); setAuthOpen(true); return; } if (next === 'orders' && user?.role !== 'customer') next = 'dashboard'; setSelectedRestaurant(null); setView(next); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function addToCart(item, restaurant) {
    if (!user) { setAuthMode('login'); setAuthOpen(true); notify('Sign in to add food to your cart.', 'info'); return; }
    if (user.role !== 'customer') return notify('Only customer accounts can place orders.', 'error');
    setCart(old => {
      const current = Object.values(old);
      if (current.length && current[0].restaurant._id !== restaurant._id) { notify('Your cart contains another restaurant. Clear it before switching.', 'error'); return old; }
      const existing = old[item._id]; return { ...old, [item._id]: { ...item, restaurant, quantity: (existing?.quantity || 0) + 1 } };
    });
    notify(`${item.name} added to your basket.`, 'success');
  }
  function orderPlaced(order) { setOrders(old => [order, ...old]); setView('orders'); }
  return <div className="app-shell"><Header user={user} cartCount={cartCount} onAuth={() => { setAuthMode('login'); setAuthOpen(true); }} onLogout={logout} onNavigate={navigate} active={view} />
    <Notice notice={notice} clear={() => setNotice(null)} />
    {view === 'home' && !selectedRestaurant && <Home restaurants={filteredRestaurants} search={search} setSearch={setSearch} onSelect={setSelectedRestaurant} loading={loading} />}
    {selectedRestaurant && <RestaurantDetail restaurant={selectedRestaurant} onBack={() => setSelectedRestaurant(null)} cart={cart} addToCart={addToCart} notify={notify} />}
    {view === 'cart' && <CartPage cart={cart} setCart={setCart} onBrowse={() => navigate('home')} onPlaced={orderPlaced} notify={notify} />}
    {view === 'orders' && <OrdersPage orders={orders} loading={ordersLoading} onReview={setReviewOrder} />}
    {view === 'dashboard' && user && user.role !== 'customer' && <Dashboard key={user._id} user={user} notify={notify} />}
    <footer className="footer"><div className="footer-brand"><span className="brand-mark">QB</span><b>quickbite<span className="brand-dot">.</span></b></div><p>Good food from good people, delivered with care.</p><span>© {new Date().getFullYear()} QuickBite · Capstone project demo</span></footer>
    {authOpen && <AuthModal mode={authMode} onClose={() => setAuthOpen(false)} onSuccess={authSuccess} notify={notify} />}
    {reviewOrder && <ReviewModal order={reviewOrder} onClose={() => setReviewOrder(null)} notify={notify} />}
  </div>;
}
