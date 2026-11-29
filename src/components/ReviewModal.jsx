import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ReviewModal({ order, onClose, onSubmitted }) {
  const { notify } = useApp();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  if (!order) return null;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/reviews', {
        method: 'POST',
        body: JSON.stringify({ orderId: order._id, rating, comment })
      });
      notify('Review submitted. Thank you!', 'success');
      if (onSubmitted) onSubmitted(order._id, res.data);
      onClose();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal-card review-modal">
        <button className="icon-button close-button" onClick={onClose} aria-label="Close review modal">
          <X size={20} />
        </button>
        <span className="eyebrow">A LITTLE FEEDBACK GOES A LONG WAY</span>
        <h2>How was {order.restaurant?.name}?</h2>
        <p className="muted">Your review helps your neighbourhood choose well.</p>
        <form onSubmit={submit} className="form-stack">
          <div className="rating-picker">
            {[1, 2, 3, 4, 5].map(value => (
              <button
                type="button"
                key={value}
                onClick={() => setRating(value)}
                className={value <= rating ? 'chosen' : ''}
                aria-label={`Rate ${value} stars`}
              >
                <Star fill="currentColor" size={29} />
              </button>
            ))}
          </div>
          <label>
            Your thoughts
            <textarea
              rows="4"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell us what you loved…"
              maxLength="500"
            />
          </label>
          <button className="button primary full" disabled={busy}>
            {busy ? 'Sending…' : 'Submit review'}
          </button>
        </form>
      </section>
    </div>
  );
}
