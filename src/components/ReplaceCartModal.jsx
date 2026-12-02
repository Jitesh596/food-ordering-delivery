import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ReplaceCartModal() {
  const { replaceCartPrompt, confirmReplaceCart, cancelReplaceCart } = useApp();
  if (!replaceCartPrompt) return null;

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && cancelReplaceCart()}>
      <section className="modal-card replace-cart-modal">
        <button className="icon-button close-button" onClick={cancelReplaceCart} aria-label="Close">
          <X size={18} />
        </button>
        <div className="replace-icon">
          <AlertTriangle size={26} />
        </div>
        <h3>Replace cart items?</h3>
        <p className="muted">
          Your cart already has dishes from <b>{replaceCartPrompt.oldRestaurantName}</b>. Do you want to clear it and
          add <b>{replaceCartPrompt.item.name}</b> from <b>{replaceCartPrompt.newRestaurant.name}</b>?
        </p>
        <div className="modal-actions-row">
          <button type="button" className="button outline" onClick={cancelReplaceCart}>
            Cancel
          </button>
          <button type="button" className="button primary" onClick={confirmReplaceCart}>
            Yes, Replace Cart
          </button>
        </div>
      </section>
    </div>
  );
}
