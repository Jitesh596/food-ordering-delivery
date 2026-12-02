import { useEffect, useState } from 'react';
import { BarChart3, Compass, CreditCard, PackageCheck, Pencil, Plus, Star, Store, Trash2, Utensils } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';

const emptyItem = {
  name: '',
  description: '',
  category: 'Main Course',
  price: '',
  imageUrl: '',
  isVegetarian: true,
  isAvailable: true
};

const emptyRestaurant = {
  name: '',
  cuisine: '',
  description: '',
  address: '',
  deliveryMinutes: 30,
  deliveryFee: 25,
  imageUrl: '',
  isOpen: true
};

export default function RestaurantDashboard() {
  const { user, notify, lastOrderEvent, socket } = useApp();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const [itemForm, setItemForm] = useState(emptyItem);
  const [editingItemId, setEditingItemId] = useState(null);
  const [restForm, setRestForm] = useState(emptyRestaurant);
  const [creatingNewRest, setCreatingNewRest] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function uploadImageFile(file, onSuccess) {
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const token = localStorage.getItem('quickbite_token');
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Image upload failed.');
      onSuccess(data.data.url);
      notify('Image uploaded successfully.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setUploadingImage(false);
    }
  }

  async function loadWorkspace() {
    setLoading(true);
    try {
      const [ordRes, restRes, anaRes] = await Promise.all([
        api('/orders/restaurant'),
        api('/restaurants/mine'),
        api('/orders/restaurant/analytics').catch(() => ({ data: null }))
      ]);
      setOrders(ordRes.data);
      setRestaurants(restRes.data);
      setAnalytics(anaRes.data);
      const activeId =
        selectedRestId && restRes.data.some(r => r._id === selectedRestId)
          ? selectedRestId
          : restRes.data[0]?._id || '';
      setSelectedRestId(activeId);
      if (activeId) {
        api(`/reviews/restaurant/${activeId}`)
          .then(r => setReviews(r.data || []))
          .catch(() => {});
      }
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorkspace();
  }, [user._id, lastOrderEvent?.ts]);

  useEffect(() => {
    if (socket?.current && restaurants.length) {
      restaurants.forEach(r => socket.current.emit('join:restaurant', r._id));
    }
  }, [restaurants, socket]);

  useEffect(() => {
    const rest = restaurants.find(r => r._id === selectedRestId);
    if (rest && !creatingNewRest) {
      setRestForm({
        name: rest.name || '',
        cuisine: rest.cuisine || '',
        description: rest.description || '',
        address: rest.address || '',
        deliveryMinutes: rest.deliveryMinutes ?? 30,
        deliveryFee: rest.deliveryFee ?? 25,
        imageUrl: rest.imageUrl || '',
        isOpen: Boolean(rest.isOpen)
      });
    }
    if (selectedRestId) {
      api(`/menu?restaurantId=${selectedRestId}&available=all`)
        .then(res => setMenuItems(res.data))
        .catch(err => notify(err.message, 'error'));
    } else {
      setMenuItems([]);
    }
  }, [selectedRestId, restaurants, creatingNewRest]);

  async function updateStatus(id, status) {
    try {
      await api(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      notify('Order status updated.', 'success');
      loadWorkspace();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function saveMenuItem(e) {
    e.preventDefault();
    if (!selectedRestId) return notify('Select or create a restaurant first.', 'error');
    const payload = { ...itemForm, price: Number(itemForm.price), restaurant: selectedRestId };
    try {
      if (editingItemId) {
        await api(`/menu/${editingItemId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('Menu item updated.', 'success');
      } else {
        await api('/menu', { method: 'POST', body: JSON.stringify(payload) });
        notify('Menu item added.', 'success');
      }
      setItemForm(emptyItem);
      setEditingItemId(null);
      const res = await api(`/menu?restaurantId=${selectedRestId}&available=all`);
      setMenuItems(res.data);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function toggleAvailability(item) {
    try {
      await api(`/menu/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isAvailable: !item.isAvailable })
      });
      setMenuItems(prev => prev.map(m => (m._id === item._id ? { ...m, isAvailable: !m.isAvailable } : m)));
      notify(`${item.name} marked ${!item.isAvailable ? 'available' : 'unavailable'}.`, 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function removeMenuItem(id) {
    try {
      await api(`/menu/${id}`, { method: 'DELETE' });
      setMenuItems(prev => prev.filter(m => m._id !== id));
      notify('Menu item deleted.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function saveRestaurant(e) {
    e.preventDefault();
    const payload = {
      ...restForm,
      deliveryMinutes: Number(restForm.deliveryMinutes),
      deliveryFee: Number(restForm.deliveryFee)
    };
    try {
      if (creatingNewRest || !selectedRestId) {
        const res = await api('/restaurants', { method: 'POST', body: JSON.stringify(payload) });
        notify('Restaurant created.', 'success');
        setCreatingNewRest(false);
        setSelectedRestId(res.data._id);
      } else {
        await api(`/restaurants/${selectedRestId}`, { method: 'PUT', body: JSON.stringify(payload) });
        notify('Restaurant details updated.', 'success');
      }
      loadWorkspace();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  const visibleOrders =
    statusFilter === 'all' ? orders : orders.filter(order => order.status === statusFilter);

  return (
    <main className="page-content dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">FOODIE KITCHEN WORKSPACE</span>
          <h1 className="page-title">Kitchen dashboard</h1>
          <p className="muted">Welcome back, {user.name}. Manage orders, dishes, analytics and kitchen status.</p>
        </div>
        <button className="button outline small" onClick={loadWorkspace}>
          Refresh <Compass size={15} />
        </button>
      </div>

      <div className="tab-bar">
        <button className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          Incoming orders ({orders.length})
        </button>
        <button className={`tab-btn ${tab === 'menu' ? 'active' : ''}`} onClick={() => setTab('menu')}>
          Menu manager ({menuItems.length})
        </button>
        <button className={`tab-btn ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
          <BarChart3 size={15} /> Analytics &amp; Feedback
        </button>
        <button className={`tab-btn ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          Kitchen settings ({restaurants.length})
        </button>
      </div>

      {restaurants.length > 0 && tab !== 'orders' && (
        <div className="selector-bar">
          <label>
            Active restaurant:
            <select
              value={selectedRestId}
              onChange={e => {
                setCreatingNewRest(false);
                setSelectedRestId(e.target.value);
              }}
            >
              {restaurants.map(r => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.isOpen ? 'Open' : 'Closed'})
                </option>
              ))}
            </select>
          </label>
          {tab === 'settings' && (
            <button
              type="button"
              className="button outline small"
              onClick={() => {
                setCreatingNewRest(v => !v);
                if (!creatingNewRest) setRestForm(emptyRestaurant);
              }}
            >
              {creatingNewRest ? 'Edit selected kitchen' : '+ Add another kitchen'}
            </button>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">KEEP THINGS MOVING</span>
              <h2>Incoming orders</h2>
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="ready_for_pickup">Ready For Pickup</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          {loading ? (
            <div className="loading-state">Loading orders…</div>
          ) : visibleOrders.length ? (
            <div className="order-list compact">
              {visibleOrders.map(order => (
                <OrderCard
                  key={order._id}
                  order={order}
                  showContact
                  action={updateStatus}
                  actionLabel={['confirmed', 'preparing', 'ready_for_pickup', 'cancelled']}
                />
              ))}
            </div>
          ) : (
            <div className="empty-inline">
              <PackageCheck size={24} />
              <span>No orders match this filter right now.</span>
            </div>
          )}
        </section>
      )}

      {tab === 'menu' && (
        <div className="two-col-panel">
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">{editingItemId ? 'EDIT DISH' : 'NEW DISH'}</span>
                <h2>{editingItemId ? 'Update menu item' : 'Add menu item'}</h2>
              </div>
              <Utensils size={20} />
            </div>
            <form onSubmit={saveMenuItem} className="form-stack">
              <label>
                Dish name
                <input
                  value={itemForm.name}
                  onChange={e => setItemForm({ ...itemForm, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Category
                <input
                  value={itemForm.category}
                  onChange={e => setItemForm({ ...itemForm, category: e.target.value })}
                  required
                />
              </label>
              <label>
                Price (INR)
                <input
                  type="number"
                  min="1"
                  value={itemForm.price}
                  onChange={e => setItemForm({ ...itemForm, price: e.target.value })}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  rows="2"
                  value={itemForm.description}
                  onChange={e => setItemForm({ ...itemForm, description: e.target.value })}
                />
              </label>
              <label>
                Dish image (upload or URL)
                <input
                  value={itemForm.imageUrl}
                  onChange={e => setItemForm({ ...itemForm, imageUrl: e.target.value })}
                  placeholder="/images/dishes/… or upload below"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={e => uploadImageFile(e.target.files?.[0], url => setItemForm(prev => ({ ...prev, imageUrl: url })))}
                />
              </label>
              <div className="checkbox-row">
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={itemForm.isVegetarian}
                    onChange={e => setItemForm({ ...itemForm, isVegetarian: e.target.checked })}
                  />
                  Vegetarian
                </label>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={itemForm.isAvailable}
                    onChange={e => setItemForm({ ...itemForm, isAvailable: e.target.checked })}
                  />
                  Available
                </label>
              </div>
              <div className="form-btn-row">
                <button className="button primary">
                  <Plus size={15} /> {editingItemId ? 'Save changes' : 'Add item'}
                </button>
                {editingItemId && (
                  <button
                    type="button"
                    className="button outline"
                    onClick={() => {
                      setEditingItemId(null);
                      setItemForm(emptyItem);
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">CURRENT CATALOGUE</span>
                <h2>Menu items</h2>
              </div>
            </div>
            {menuItems.length === 0 ? (
              <div className="empty-inline">
                <Utensils size={20} />
                <span>No menu items yet for this kitchen.</span>
              </div>
            ) : (
              <div className="manage-list">
                {menuItems.map(item => (
                  <div key={item._id} className="manage-row">
                    <div>
                      <strong>
                        {item.name} <small>({item.category})</small>
                      </strong>
                      <div className="muted">
                        {money(item.price)} · {item.isVegetarian ? 'Veg' : 'Non-Veg'} ·{' '}
                        {item.isAvailable ? 'In stock' : 'Hidden'}
                      </div>
                    </div>
                    <div className="manage-actions">
                      <button
                        type="button"
                        className="button outline small"
                        onClick={() => toggleAvailability(item)}
                      >
                        {item.isAvailable ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        title="Edit item"
                        onClick={() => {
                          setEditingItemId(item._id);
                          setItemForm({
                            name: item.name,
                            description: item.description || '',
                            category: item.category || 'Popular',
                            price: item.price,
                            imageUrl: item.imageUrl || '',
                            isVegetarian: Boolean(item.isVegetarian),
                            isAvailable: Boolean(item.isAvailable)
                          });
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-button danger"
                        title="Delete item"
                        onClick={() => removeMenuItem(item._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'settings' && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">STOREFRONT DETAILS</span>
              <h2>{creatingNewRest || !selectedRestId ? 'Create a new restaurant' : 'Edit restaurant details'}</h2>
            </div>
            <Store size={22} />
          </div>
          <form onSubmit={saveRestaurant} className="form-grid-2">
            <label>
              Restaurant name
              <input
                value={restForm.name}
                onChange={e => setRestForm({ ...restForm, name: e.target.value })}
                required
              />
            </label>
            <label>
              Cuisine
              <input
                value={restForm.cuisine}
                onChange={e => setRestForm({ ...restForm, cuisine: e.target.value })}
                required
              />
            </label>
            <label>
              Address
              <input
                value={restForm.address}
                onChange={e => setRestForm({ ...restForm, address: e.target.value })}
                required
              />
            </label>
            <label>
              Banner image (upload or URL)
              <input
                value={restForm.imageUrl}
                onChange={e => setRestForm({ ...restForm, imageUrl: e.target.value })}
                placeholder="/images/restaurants/… or upload below"
              />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImage}
                onChange={e => uploadImageFile(e.target.files?.[0], url => setRestForm(prev => ({ ...prev, imageUrl: url })))}
              />
            </label>
            <label>
              Est. delivery minutes
              <input
                type="number"
                min="10"
                max="180"
                value={restForm.deliveryMinutes}
                onChange={e => setRestForm({ ...restForm, deliveryMinutes: e.target.value })}
              />
            </label>
            <label>
              Delivery fee (INR)
              <input
                type="number"
                min="0"
                value={restForm.deliveryFee}
                onChange={e => setRestForm({ ...restForm, deliveryFee: e.target.value })}
              />
            </label>
            <label className="span-2">
              Description
              <textarea
                rows="3"
                value={restForm.description}
                onChange={e => setRestForm({ ...restForm, description: e.target.value })}
              />
            </label>
            <label className="checkbox-inline span-2">
              <input
                type="checkbox"
                checked={restForm.isOpen}
                onChange={e => setRestForm({ ...restForm, isOpen: e.target.checked })}
              />
              Accepting orders (Open on storefront)
            </label>
            <div className="span-2">
              <button className="button primary">
                {creatingNewRest || !selectedRestId ? 'Create restaurant' : 'Save kitchen details'}
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === 'analytics' && (
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SALES &amp; CUSTOMER FEEDBACK</span>
              <h2>Restaurant performance</h2>
            </div>
          </div>

          <div className="stats-row">
            <article className="stat-card">
              <PackageCheck size={18} />
              <strong>{analytics?.totalOrders ?? orders.length}</strong>
              <span>Total Orders</span>
            </article>
            <article className="stat-card">
              <Utensils size={18} />
              <strong>{analytics?.pendingOrders ?? 0}</strong>
              <span>Active / Pending</span>
            </article>
            <article className="stat-card">
              <CreditCard size={18} />
              <strong>{money(analytics?.revenue ?? 0)}</strong>
              <span>Delivered Revenue</span>
            </article>
            <article className="stat-card">
              <Star size={18} />
              <strong>{analytics?.averageRating ? `${analytics.averageRating} ★` : 'New'}</strong>
              <span>Avg Rating ({analytics?.reviewCount || 0})</span>
            </article>
          </div>

          {analytics?.topDishes?.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3>Bestselling Dishes</h3>
              <div className="analytics-bars" style={{ marginTop: '12px' }}>
                {analytics.topDishes.map(d => (
                  <div key={d._id} className="analytics-bar-row">
                    <span>{d._id}</span>
                    <b>{d.totalQty} sold · {money(d.totalSales)}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '28px' }}>
            <h3>Recent Customer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="muted">No customer reviews yet for this restaurant.</p>
            ) : (
              <div className="review-grid" style={{ marginTop: '12px' }}>
                {reviews.map(r => (
                  <article key={r._id} className="review-card">
                    <div className="review-top">
                      <strong>{r.customer?.name || 'Customer'}</strong>
                      <span className="rating">
                        <Star size={12} fill="currentColor" /> {r.rating}
                      </span>
                    </div>
                    <p>{r.comment || 'Great food!'}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
