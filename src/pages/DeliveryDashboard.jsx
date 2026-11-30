import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, MapPin, PackageCheck, Truck } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';

export default function DeliveryDashboard() {
  const { user, setUser, notify, lastOrderEvent } = useApp();
  const [scope, setScope] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadDeliveries(currentScope = scope) {
    setLoading(true);
    try {
      const res = await api(`/orders/delivery?scope=${currentScope}`);
      setOrders(res.data);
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

  async function updateStatus(id, status) {
    try {
      await api(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      notify(
        status === 'picked_up' ? 'Order marked as picked up!' : 'Order marked as delivered!',
        'success'
      );
      loadDeliveries(scope);
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <main className="page-content dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR QUICKBITE WORKSPACE</span>
          <h1 className="page-title">Delivery queue</h1>
          <p className="muted">Welcome back, {user.name}. View pickup locations and complete runs.</p>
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
                  </div>
                )}
                <OrderCard
                  order={order}
                  showContact
                  action={scope === 'active' ? updateStatus : null}
                  actionLabel={
                    order.status === 'ready_for_pickup'
                      ? ['picked_up', 'delivered']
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
