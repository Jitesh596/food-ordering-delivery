import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingCart, Store, Trash2 } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';

export default function CartPage() {
  const { user, cartItems, changeQty, clearCart, notify } = useApp();
  const [address, setAddress] = useState(user?.defaultAddress || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.defaultAddress && !address) setAddress(user.defaultAddress);
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]);

  const restaurant = cartItems[0]?.restaurant;
  const subtotal = cartItems.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const deliveryFee = restaurant?.deliveryFee || 0;
  const total = subtotal + deliveryFee;

  async function placeOrder(e) {
    e.preventDefault();
    if (!cartItems.length) return;
    if (cartItems.some(row => row.restaurant._id !== restaurant._id)) {
      notify('Please order from one restaurant at a time.', 'error');
      return;
    }
    setBusy(true);
    try {
      await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          restaurantId: restaurant._id,
          items: cartItems.map(row => ({ menuItemId: row._id, quantity: row.quantity })),
          deliveryAddress: address,
          phone,
          paymentMethod
        })
      });
      clearCart();
      notify('Your order is in! The kitchen has been notified.', 'success');
      navigate('/orders');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (!cartItems.length) {
    return (
      <main className="page-content">
        <div className="empty-state tall">
          <ShoppingCart size={36} />
          <h2>Your cart is taking a little break</h2>
          <p>Add something delicious from a local kitchen.</p>
          <Link className="button primary" to="/">
            Explore restaurants <ArrowRight size={17} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-content">
      <div className="cart-top-bar">
        <Link className="back-link" to={`/restaurants/${restaurant._id}`}>
          <ArrowLeft size={17} /> Back to {restaurant.name}
        </Link>
        <button type="button" className="button outline small" onClick={clearCart}>
          <Trash2 size={14} /> Clear basket
        </button>
      </div>

      <div className="checkout-layout">
        <section>
          <span className="eyebrow">ALMOST THERE</span>
          <h1 className="page-title">Your basket</h1>
          <div className="cart-restaurant">
            <Store size={18} />
            <b>{restaurant.name}</b>
            <span>{cartItems.length} items</span>
          </div>
          <div className="cart-lines">
            {cartItems.map(row => (
              <div className="cart-line" key={row._id}>
                <ImageWithFallback src={row.imageUrl || restaurant.imageUrl} alt={row.name} />
                <div className="cart-line-name">
                  <b>{row.name}</b>
                  <small>{money(row.price)} each</small>
                </div>
                <div className="quantity-control">
                  <button type="button" onClick={() => changeQty(row._id, -1)} aria-label="Decrease quantity">
                    <Minus size={14} />
                  </button>
                  <b>{row.quantity}</b>
                  <button type="button" onClick={() => changeQty(row._id, 1)} aria-label="Increase quantity">
                    <Plus size={14} />
                  </button>
                </div>
                <strong>{money(row.price * row.quantity)}</strong>
              </div>
            ))}
          </div>
        </section>

        <aside className="checkout-card">
          <h2>Delivery details</h2>
          <form onSubmit={placeOrder} className="form-stack">
            <label>
              Delivery address
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="House / street, area, city, PIN code"
                required
                rows="3"
              />
            </label>
            <label>
              Phone number
              <input
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Your contact number"
                required
              />
            </label>

            <div className="field-label">Payment method</div>
            <label className={`payment-option ${paymentMethod === 'cash' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="cash"
                checked={paymentMethod === 'cash'}
                onChange={e => setPaymentMethod(e.target.value)}
              />
              <span>
                <b>Cash on delivery</b>
                <small>Pay when your food arrives</small>
              </span>
            </label>
            <label className={`payment-option ${paymentMethod === 'mock_online' ? 'selected' : ''}`}>
              <input
                type="radio"
                value="mock_online"
                checked={paymentMethod === 'mock_online'}
                onChange={e => setPaymentMethod(e.target.value)}
              />
              <span>
                <b>Demo online payment</b>
                <small>Simulated payment for project demo</small>
              </span>
            </label>

            <div className="bill">
              <div>
                <span>Subtotal</span>
                <b>{money(subtotal)}</b>
              </div>
              <div>
                <span>Delivery fee</span>
                <b>{money(deliveryFee)}</b>
              </div>
              <div className="bill-total">
                <span>Total</span>
                <b>{money(total)}</b>
              </div>
            </div>

            <button className="button primary full" disabled={busy}>
              {busy ? 'Placing order…' : `Place order · ${money(total)}`} <ArrowRight size={17} />
            </button>
            <small className="fine-print">Demo app: online payment is simulated and no real money is charged.</small>
          </form>
        </aside>
      </div>
    </main>
  );
}
