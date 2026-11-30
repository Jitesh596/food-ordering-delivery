import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, PackageCheck } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';
import ReviewModal from '../components/ReviewModal';

export default function OrdersPage() {
  const { user, notify, lastOrderEvent } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await api('/orders/my');
      setOrders(res.data);
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'customer') loadOrders();
  }, [user?._id, lastOrderEvent?.ts]);

  async function cancelOrder(orderId) {
    try {
      const res = await api(`/orders/${orderId}/cancel`, { method: 'PATCH', body: JSON.stringify({}) });
      setOrders(prev => prev.map(o => (o._id === orderId ? res.data : o)));
      notify('Order cancelled.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  function handleReviewSubmitted(orderId, review) {
    setOrders(prev =>
      prev.map(o => (o._id === orderId ? { ...o, hasReviewed: true, review } : o))
    );
  }

  return (
    <main className="page-content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">THE GOOD STUFF IS ON ITS WAY</span>
          <h1 className="page-title">Your orders</h1>
        </div>
        <button className="button outline small" onClick={loadOrders}>
          Refresh <Compass size={15} />
        </button>
      </div>

      {loading ? (
        <div className="loading-state">Fetching your orders…</div>
      ) : orders.length ? (
        <div className="order-list">
          {orders.map(order => (
            <OrderCard
              key={order._id}
              order={order}
              onCancel={cancelOrder}
              onReview={setReviewOrder}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state tall">
          <PackageCheck size={36} />
          <h2>No orders yet</h2>
          <p>Your next delicious discovery is just around the corner.</p>
          <Link className="button primary" to="/">
            Browse restaurants <ArrowRight size={17} />
          </Link>
        </div>
      )}

      <ReviewModal
        order={reviewOrder}
        onClose={() => setReviewOrder(null)}
        onSubmitted={handleReviewSubmitted}
      />
    </main>
  );
}
