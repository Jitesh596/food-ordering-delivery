import { useEffect, useState } from 'react';
import {
  Compass,
  CreditCard,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  UserRound
} from 'lucide-react';
import { api, money, prettyStatus } from '../services/api';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';

export default function AdminDashboard() {
  const { user, notify, lastOrderEvent } = useApp();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [dailyAnalytics, setDailyAnalytics] = useState([]);
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [staff, setStaff] = useState({
    name: '',
    email: '',
    password: 'Password123!',
    phone: '',
    role: 'delivery'
  });
  const [creatingStaff, setCreatingStaff] = useState(false);

  const [newRest, setNewRest] = useState({
    name: '',
    cuisine: '',
    address: '',
    description: '',
    deliveryMinutes: 30,
    deliveryFee: 25,
    owner: ''
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [dashRes, ordRes, partRes, restRes, userRes, dailyRes] = await Promise.all([
        api('/admin/dashboard'),
        api('/orders/restaurant'),
        api('/admin/delivery-partners'),
        api('/restaurants/mine'),
        api('/admin/users'),
        api('/admin/analytics/daily-orders')
      ]);
      setStats(dashRes.data);
      setOrders(ordRes.data);
      setPartners(partRes.data);
      setRestaurants(restRes.data);
      setUsers(userRes.data);
      setDailyAnalytics(dailyRes.data);
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user._id, lastOrderEvent?.ts]);

  async function updateStatus(id, status) {
    try {
      await api(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      notify('Order status updated.', 'success');
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function assign(id, deliveryPartnerId) {
    if (!deliveryPartnerId) return;
    try {
      await api(`/orders/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ deliveryPartnerId }) });
      notify('Delivery partner assigned.', 'success');
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function createStaff(e) {
    e.preventDefault();
    setCreatingStaff(true);
    try {
      await api('/admin/users', { method: 'POST', body: JSON.stringify(staff) });
      notify('Staff account created.', 'success');
      setStaff({ name: '', email: '', password: 'Password123!', phone: '', role: 'delivery' });
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setCreatingStaff(false);
    }
  }

  async function changeUserRole(id, role) {
    try {
      await api(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
      notify('User role updated.', 'success');
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function createRestaurant(e) {
    e.preventDefault();
    try {
      await api('/restaurants', {
        method: 'POST',
        body: JSON.stringify({
          ...newRest,
          deliveryMinutes: Number(newRest.deliveryMinutes),
          deliveryFee: Number(newRest.deliveryFee),
          owner: newRest.owner || undefined
        })
      });
      notify('Restaurant created.', 'success');
      setNewRest({
        name: '',
        cuisine: '',
        address: '',
        description: '',
        deliveryMinutes: 30,
        deliveryFee: 25,
        owner: ''
      });
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function toggleRestaurantOpen(rest) {
    try {
      await api(`/restaurants/${rest._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isOpen: !rest.isOpen })
      });
      notify(`${rest.name} is now ${!rest.isOpen ? 'open' : 'closed'}.`, 'success');
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function deleteRestaurant(id) {
    try {
      await api(`/restaurants/${id}`, { method: 'DELETE' });
      notify('Restaurant deleted.', 'success');
      loadAll();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  const visibleUsers = roleFilter === 'all' ? users : users.filter(u => u.role === roleFilter);
  const restaurantOwners = users.filter(u => ['restaurant', 'admin'].includes(u.role));

  return (
    <main className="page-content dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR QUICKBITE WORKSPACE</span>
          <h1 className="page-title">Platform overview</h1>
          <p className="muted">Welcome back, {user.name}. Monitor metrics, dispatch orders and manage roles.</p>
        </div>
        <button className="button outline small" onClick={loadAll}>
          Refresh <Compass size={15} />
        </button>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span>Registered users</span>
            <b>{stats.users}</b>
            <small>
              <UserRound size={14} /> Across all roles
            </small>
          </div>
          <div className="stat-card">
            <span>Restaurants</span>
            <b>{stats.restaurants}</b>
            <small>
              <Store size={14} /> {stats.menuItems} menu items
            </small>
          </div>
          <div className="stat-card">
            <span>Total orders</span>
            <b>{stats.orders}</b>
            <small>
              <ShoppingBag size={14} /> All time
            </small>
          </div>
          <div className="stat-card">
            <span>Delivered sales</span>
            <b>{money(stats.revenue)}</b>
            <small>
              <CreditCard size={14} /> Completed revenue
            </small>
          </div>
        </div>
      )}

      <div className="tab-bar">
        <button className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          Overview & analytics
        </button>
        <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          Orders & dispatch ({orders.length})
        </button>
        <button
          className={`tab-btn ${tab === 'restaurants' ? 'active' : ''}`}
          onClick={() => setTab('restaurants')}
        >
          Restaurants ({restaurants.length})
        </button>
        <button className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Users & roles ({users.length})
        </button>
      </div>

      {tab === 'overview' && (
        <div className="two-col-panel">
          {stats?.orderStatuses?.length > 0 && (
            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <span className="eyebrow">LIVE SNAPSHOT</span>
                  <h2>Orders by status</h2>
                </div>
              </div>
              <div className="status-bars">
                {stats.orderStatuses.map(row => (
                  <div key={row._id} className="status-bar-row">
                    <span>{prettyStatus(row._id)}</span>
                    <div>
                      <i
                        style={{
                          width: `${Math.max(
                            6,
                            (row.count / Math.max(...stats.orderStatuses.map(s => s.count))) * 100
                          )}%`
                        }}
                      />
                    </div>
                    <b>{row.count}</b>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">30-DAY AGGREGATION</span>
                <h2>Daily order volume</h2>
              </div>
            </div>
            {dailyAnalytics.length === 0 ? (
              <p className="muted">No order data in the last 30 days.</p>
            ) : (
              <div className="manage-list">
                {dailyAnalytics.map(day => (
                  <div key={day._id} className="manage-row">
                    <strong>{day._id}</strong>
                    <div>
                      <span>{day.orders} orders</span> · <b>{money(day.sales)}</b>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'orders' && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">DISPATCH & TRACKING</span>
              <h2>All platform orders</h2>
            </div>
            <span className="muted">{orders.length} shown</span>
          </div>
          {loading ? (
            <div className="loading-state">Loading orders…</div>
          ) : orders.length ? (
            <div className="order-list compact">
              {orders.map(order => (
                <OrderCard
                  key={order._id}
                  order={order}
                  showContact
                  action={updateStatus}
                  actionLabel={['confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'delivered', 'cancelled']}
                  partnerList={partners}
                  onAssign={assign}
                />
              ))}
            </div>
          ) : (
            <div className="empty-inline">
              <PackageCheck size={24} />
              <span>No orders on the platform yet.</span>
            </div>
          )}
        </section>
      )}

      {tab === 'restaurants' && (
        <div className="two-col-panel">
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">NEW PARTNER KITCHEN</span>
                <h2>Add restaurant</h2>
              </div>
              <Store size={20} />
            </div>
            <form onSubmit={createRestaurant} className="form-stack">
              <label>
                Restaurant name
                <input
                  value={newRest.name}
                  onChange={e => setNewRest({ ...newRest, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Cuisine
                <input
                  value={newRest.cuisine}
                  onChange={e => setNewRest({ ...newRest, cuisine: e.target.value })}
                  required
                />
              </label>
              <label>
                Address
                <input
                  value={newRest.address}
                  onChange={e => setNewRest({ ...newRest, address: e.target.value })}
                  required
                />
              </label>
              <label>
                Assign owner
                <select
                  value={newRest.owner}
                  onChange={e => setNewRest({ ...newRest, owner: e.target.value })}
                >
                  <option value="">Current admin</option>
                  {restaurantOwners.map(o => (
                    <option key={o._id} value={o._id}>
                      {o.name} ({o.email})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Description
                <textarea
                  rows="2"
                  value={newRest.description}
                  onChange={e => setNewRest({ ...newRest, description: e.target.value })}
                />
              </label>
              <button className="button primary">
                <Plus size={15} /> Create restaurant
              </button>
            </form>
          </section>

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">ALL KITCHENS</span>
                <h2>Manage restaurants</h2>
              </div>
            </div>
            <div className="manage-list">
              {restaurants.map(rest => (
                <div key={rest._id} className="manage-row">
                  <div>
                    <strong>{rest.name}</strong>
                    <div className="muted">
                      {rest.cuisine} · Owner: {rest.owner?.name || 'Admin'} ·{' '}
                      {rest.isOpen ? 'Open' : 'Closed'}
                    </div>
                  </div>
                  <div className="manage-actions">
                    <button
                      type="button"
                      className="button outline small"
                      onClick={() => toggleRestaurantOpen(rest)}
                    >
                      {rest.isOpen ? 'Close' : 'Open'}
                    </button>
                    <button
                      type="button"
                      className="icon-button danger"
                      title="Delete restaurant"
                      onClick={() => deleteRestaurant(rest._id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'users' && (
        <>
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">TEAM ACCESS</span>
                <h2>Create a staff account</h2>
              </div>
              <ShieldCheck size={22} />
            </div>
            <form className="staff-form" onSubmit={createStaff}>
              <input
                placeholder="Full name"
                value={staff.name}
                onChange={e => setStaff({ ...staff, name: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={staff.email}
                onChange={e => setStaff({ ...staff, email: e.target.value })}
                required
              />
              <input
                placeholder="Phone"
                value={staff.phone}
                onChange={e => setStaff({ ...staff, phone: e.target.value })}
              />
              <input
                type="password"
                placeholder="Password (8+ characters)"
                value={staff.password}
                onChange={e => setStaff({ ...staff, password: e.target.value })}
                minLength="8"
                required
              />
              <select value={staff.role} onChange={e => setStaff({ ...staff, role: e.target.value })}>
                <option value="delivery">Delivery partner</option>
                <option value="restaurant">Restaurant manager</option>
                <option value="admin">Admin</option>
              </select>
              <button className="button primary" disabled={creatingStaff}>
                {creatingStaff ? 'Creating…' : 'Create account'} <Plus size={16} />
              </button>
            </form>
          </section>

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">DIRECTORY</span>
                <h2>Users & permissions</h2>
              </div>
              <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                <option value="all">All roles</option>
                <option value="customer">Customer</option>
                <option value="restaurant">Restaurant</option>
                <option value="delivery">Delivery</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="manage-list">
              {visibleUsers.map(u => (
                <div key={u._id} className="manage-row">
                  <div>
                    <strong>{u.name}</strong>
                    <div className="muted">
                      {u.email} {u.phone ? `· ${u.phone}` : ''}
                    </div>
                  </div>
                  <div className="manage-actions">
                    <select
                      value={u.role}
                      disabled={u._id === user._id}
                      onChange={e => changeUserRole(u._id, e.target.value)}
                    >
                      <option value="customer">Customer</option>
                      <option value="restaurant">Restaurant</option>
                      <option value="delivery">Delivery</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
