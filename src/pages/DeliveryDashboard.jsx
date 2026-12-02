import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, IndianRupee, MapPin, PackageCheck, Truck } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';

export default function DeliveryDashboard() {
  const { user, setUser, notify, lastOrderEvent } = useApp();
  const [scope, setScope] = useState('active');
  const [orders, setOrders] = useState([]);
  const [earnings, setEarnings] = useState({ completedDeliveries: 0, activeDeliveries: 0, totalEarnings: 0 });
  const [loading, setLoading] = useState(true);

  async function loadDeliveries(currentScope = scope) {
    setLoading(true);
    try {
      const [delRes, earnRes] = await Promise.all([
        api(`/orders/delivery?scope=${currentScope}`),
        api('/orders/delivery/earnings')
      ]);
      setOrders(delRes.data || []);
      if (earnRes.data) setEarnings(earnRes.data);
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDeliveries(scope);
  }, [user._id, scope, lastOrderEvent?.ts]);

  async function toggleOnline() {
    try {
      const res = await api('/auth/online', { method: 'PATCH', body: JSON.stringify({}) });
      setUser(prev => (prev ? { ...prev, isOnline: res.data.isOnline } : prev));
      notify(res.message, 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function acceptAssignment(id) {
    try {
      await api(`/orders/${id}/accept-delivery`, { method: 'PATCH', body: JSON.stringify({}) });
      notify('Delivery assignment accepted!', 'success');
      loadDeliveries(scope);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function updateStatus(id, status) {
    try {
      await api(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      notify(`Order status updated to ${status.replaceAll('_', ' ')}.`, 'success');
      loadDeliveries(scope);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <main className="page-content dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">FOODIE DELIVERY WORKSPACE</span>
          <h1 className="page-title">Delivery queue &amp; earnings</h1>
          <p className="muted">Welcome back, {user.name}. Manage assigned runs, pickups, and earnings.</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className={`button small ${user.isOnline !== false ? 'primary' : 'outline'}`}
            onClick={toggleOnline}
          >
            {user.isOnline !== false ? '● Online' : '○ Offline'}
          </button>
          <button className="button outline small" onClick={() => loadDeliveries(scope)}>
            Refresh <Compass size={15} />
          </button>
        </div>
      </div>

      <section className="stats-row">
        <article className="stat-card">
          <Truck size={18} />
          <strong>{earnings.activeDeliveries}</strong>
          <span>Active Deliveries</span>
        </article>
        <article className="stat-card">
          <CheckCircle2 size={18} />
          <strong>{earnings.completedDeliveries}</strong>
          <span>Completed Runs</span>
        </article>
        <article className="stat-card">
          <IndianRupee size={18} />
          <strong>{money(earnings.totalEarnings)}</strong>
          <span>Total Earnings</span>
        </article>
      </section>

      <div className="tab-bar">
        <button className={`tab-btn ${scope === 'active' ? 'active' : ''}`} onClick={() => setScope('active')}>
          <Truck size={15} /> Active deliveries
        </button>
        <button className={`tab-btn ${scope === 'history' ? 'active' : ''}`} onClick={() => setScope('history')}>
          <CheckCircle2 size={15} /> Completed history
        </button>
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              {scope === 'active' ? 'READY FOR YOUR NEXT RUN' : 'DELIVERED BY YOU'}
            </span>
            <h2>{scope === 'active' ? 'Assigned active deliveries' : 'Completed deliveries'}</h2>
          </div>
          <span className="muted">{orders.length} shown</span>
        </div>

        {loading ? (
          <div className="loading-state">Loading deliveries…</div>
        ) : orders.length ? (
          <div className="order-list compact">
            {orders.map(order => (
              <div key={order._id} className="delivery-run-card">
                {order.restaurant?.address && (
                  <div className="pickup-strip">
                    <MapPin size={14} /> Pickup from <b>{order.restaurant.name}</b>: {order.restaurant.address}
                    {scope === 'active' && (
                      <button
                        type="button"
                        className="button outline small"
                        style={{ marginLeft: 'auto' }}
                        onClick={() => acceptAssignment(order._id)}
                      >
                        Accept Assignment
                      </button>
                    )}
                  </div>
                )}
                <OrderCard
                  order={order}
                  showContact
                  action={scope === 'active' ? updateStatus : null}
                  actionLabel={
                    order.status === 'ready_for_pickup'
                      ? ['picked_up', 'out_for_delivery', 'delivered']
                      : order.status === 'picked_up'
                      ? ['out_for_delivery', 'delivered']
                      : ['delivered']
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-inline">
            <PackageCheck size={24} />
            <span>
              {scope === 'active'
                ? 'No active deliveries assigned right now.'
                : 'No completed deliveries recorded yet.'}
            </span>
          </div>
        )}
      </section>
    </main>
  );
}
