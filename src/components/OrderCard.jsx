import { useState } from 'react';
import { Bike, Check, ChevronDown, ChevronUp, MapPin, Phone, RotateCcw, Star } from 'lucide-react';
import { money, prettyStatus } from '../services/api';

const statusSteps = [
  'placed',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'out_for_delivery',
  'delivered'
];

export default function OrderCard({
  order,
  action,
  actionLabel = [],
  partnerList,
  onAssign,
  onCancel,
  onReview,
  onReorder,
  showContact = false
}) {
  const [showHistory, setShowHistory] = useState(false);
  const currentStep = statusSteps.indexOf(order.status);

  return (
    <article className="order-card">
      <div className="order-top">
        <div>
          <span className="eyebrow">{order.orderNumber}</span>
          <h3>{order.restaurant?.name || 'Restaurant order'}</h3>
          <small>{new Date(order.createdAt).toLocaleString()}</small>
        </div>
        <span className={`status status-${order.status}`}>{prettyStatus(order.status)}</span>
      </div>

      {order.status !== 'cancelled' ? (
        <div className="tracking-progress">
          {statusSteps.map((step, index) => (
            <div key={step} className={`tracking-step ${index <= currentStep ? 'done' : ''}`}>
              <span>{index < currentStep ? <Check size={11} /> : index + 1}</span>
              <small>{prettyStatus(step)}</small>
            </div>
          ))}
        </div>
      ) : (
        <p className="cancelled-note">This order was cancelled.</p>
      )}

      <div className="order-items">
        {order.items.map((item, index) => (
          <span key={index}>
            {item.quantity} × {item.name}
          </span>
        ))}
      </div>

      {(showContact || order.deliveryAddress) && (
        <div className="order-meta-row">
          {order.deliveryAddress && (
            <span>
              <MapPin size={13} /> {order.deliveryAddress}
            </span>
          )}
          {showContact && order.customer?.name && (
            <span>
              Customer: <b>{order.customer.name}</b>
            </span>
          )}
          {showContact && order.phone && (
            <span>
              <Phone size={13} /> {order.phone}
            </span>
          )}
        </div>
      )}

      <div className="order-bottom">
        <div>
          <b>{money(order.total)}</b>
          <small>
            {order.paymentMethod === 'mock_online' ? 'Demo online payment' : 'Cash on delivery'} ·{' '}
            {prettyStatus(order.paymentStatus)}
          </small>
        </div>

        <div className="order-actions">
          {partnerList && !['delivered', 'cancelled'].includes(order.status) && (
            <select
              value={order.assignedDeliveryPartner?._id || ''}
              onChange={e => onAssign(order._id, e.target.value)}
            >
              <option value="">Assign delivery</option>
              {partnerList.map(p => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}

          {action && !['delivered', 'cancelled'].includes(order.status) && actionLabel.length > 0 && (
            <select
              defaultValue=""
              onChange={e => {
                if (e.target.value) action(order._id, e.target.value);
                e.target.value = '';
              }}
            >
              <option value="">Update status</option>
              {actionLabel.map(s => (
                <option key={s} value={s}>
                  {prettyStatus(s)}
                </option>
              ))}
            </select>
          )}

          {onCancel && order.status === 'placed' && (
            <button className="button outline small" onClick={() => onCancel(order._id)}>
              Cancel order
            </button>
          )}

          {onReview && order.status === 'delivered' && !order.hasReviewed && (
            <button className="button outline small" onClick={() => onReview(order)}>
              Leave a review
            </button>
          )}

          {onReorder && (
            <button className="button primary small" onClick={() => onReorder(order)}>
              <RotateCcw size={13} /> Reorder
            </button>
          )}

          {order.hasReviewed && order.review && (
            <span className="reviewed-badge">
              <Star size={12} fill="currentColor" /> Rated {order.review.rating}/5
            </span>
          )}
        </div>
      </div>

      <div className="order-footer-row">
        {order.assignedDeliveryPartner ? (
          <p className="assigned-note">
            <Bike size={14} /> Delivery partner: {order.assignedDeliveryPartner.name}
            {order.assignedDeliveryPartner.phone ? ` (${order.assignedDeliveryPartner.phone})` : ''}
          </p>
        ) : (
          <span />
        )}

        {order.statusHistory?.length > 0 && (
          <button
            type="button"
            className="history-toggle"
            onClick={() => setShowHistory(v => !v)}
          >
            {showHistory ? 'Hide timeline' : 'View timeline'}{' '}
            {showHistory ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        )}
      </div>

      {showHistory && order.statusHistory?.length > 0 && (
        <ul className="status-history-list">
          {order.statusHistory.map((entry, idx) => (
            <li key={idx}>
              <strong>{prettyStatus(entry.status)}</strong>
              <span>{entry.note}</span>
              <small>{new Date(entry.changedAt).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
