import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, Minus, Plus, ShoppingCart, Store, Tag, Trash2, X } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';

export default function CartPage() {
  const { user, cartItems, changeQty, clearCart, notify } = useApp();
  const [address, setAddress] = useState(user?.defaultAddress || '');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cookingInstructions, setCookingInstructions] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [coupons, setCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.defaultAddress && !address) setAddress(user.defaultAddress);
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]);

  useEffect(() => {
    api('/addresses')
      .then(res => {
        setSavedAddresses(res.data || []);
        const def = (res.data || []).find(a => a.isDefault);
        if (def && !address) {
          setAddress(`${def.street}, ${def.city} - ${def.pincode}`);
        }
      })
      .catch(() => {});
    api('/coupons')
      .then(res => setCoupons(res.data || []))
      .catch(() => {});
  }, []);

  const restaurant = cartItems[0]?.restaurant;
  const subtotal = cartItems.reduce((sum, row) => sum + row.price * row.quantity, 0);
  const deliveryFee = restaurant?.deliveryFee || 0;
  const tax = Math.round(subtotal * 0.05);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = Math.max(0, subtotal + deliveryFee + tax - discount);

  async function applyCoupon(codeToApply) {
    const code = String(codeToApply || couponInput).trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    try {
      const res = await api('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal, deliveryFee })
      });
      setAppliedCoupon({ code: res.data.coupon.code, discount: res.data.discount, title: res.data.coupon.title });
      setCouponInput(res.data.coupon.code);
      notify(res.message, 'success');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setApplyingCoupon(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput('');
  }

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
          items: cartItems.map(row => ({
            menuItemId: row._id,
            quantity: row.quantity,
            unitPrice: row.price,
            customizationSummary: row.customizationSummary || ''
          })),
          deliveryAddress: address,
          phone,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
          cookingInstructions,
          deliveryInstructions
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
            {cartItems.map(row => {
              const rowKey = row.cartKey || row._id;
              return (
                <div className="cart-line" key={rowKey}>
                  <ImageWithFallback src={row.imageUrl || restaurant.imageUrl} alt={row.name} />
                  <div className="cart-line-name">
                    <b>{row.name}</b>
                    {row.customizationSummary && <small className="custom-summary">{row.customizationSummary}</small>}
                    <small>{money(row.price)} each</small>
                  </div>
                  <div className="quantity-control">
                    <button type="button" onClick={() => changeQty(rowKey, -1)} aria-label="Decrease quantity">
                      <Minus size={14} />
                    </button>
                    <b>{row.quantity}</b>
                    <button type="button" onClick={() => changeQty(rowKey, 1)} aria-label="Increase quantity">
                      <Plus size={14} />
                    </button>
                  </div>
                  <strong>{money(row.price * row.quantity)}</strong>
                </div>
              );
            })}
          </div>

          <div className="coupon-panel">
            <div className="coupon-header">
              <Tag size={16} />
              <b>Apply promo coupon</b>
            </div>
            <div className="coupon-input-row">
              <input
                value={couponInput}
                onChange={e => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. WELCOME50)"
                disabled={Boolean(appliedCoupon)}
              />
              {appliedCoupon ? (
                <button type="button" className="button outline small" onClick={removeCoupon}>
                  <X size={14} /> Remove
                </button>
              ) : (
                <button
                  type="button"
                  className="button dark small"
                  onClick={() => applyCoupon()}
                  disabled={applyingCoupon || !couponInput.trim()}
                >
                  {applyingCoupon ? 'Checking…' : 'Apply'}
                </button>
              )}
            </div>
            {coupons.length > 0 && !appliedCoupon && (
              <div className="coupon-chips">
                {coupons.slice(0, 4).map(c => (
                  <button
                    key={c._id}
                    type="button"
                    className="coupon-chip"
                    onClick={() => applyCoupon(c.code)}
                  >
                    <b>{c.code}</b> · {c.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="checkout-card">
          <h2>Delivery details</h2>
          <form onSubmit={placeOrder} className="form-stack">
            {savedAddresses.length > 0 && (
              <div className="saved-address-pills">
                <span className="field-label">Saved addresses</span>
                <div className="address-chip-row">
                  {savedAddresses.map(addr => {
                    const formatted = `${addr.street}${addr.landmark ? `, ${addr.landmark}` : ''}, ${addr.city} - ${addr.pincode}`;
                    return (
                      <button
                        key={addr._id}
                        type="button"
                        className={`address-chip ${address === formatted ? 'active' : ''}`}
                        onClick={() => setAddress(formatted)}
                      >
                        <MapPin size={12} /> {addr.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
            <label>
              Cooking instructions (optional)
              <input
                value={cookingInstructions}
                onChange={e => setCookingInstructions(e.target.value)}
                placeholder="Less spicy, no onions, extra cutlery…"
              />
            </label>
            <label>
              Delivery instructions (optional)
              <input
                value={deliveryInstructions}
                onChange={e => setDeliveryInstructions(e.target.value)}
                placeholder="Leave at door, call on arrival…"
              />
            </label>

            <div className="field-label">Payment method</div>
            {[
              { id: 'cash', title: 'Cash on Delivery', sub: 'Pay when your food arrives' },
              { id: 'upi', title: 'UPI (Simulated)', sub: 'Google Pay / PhonePe / Paytm sandbox' },
              { id: 'card', title: 'Debit / Credit Card (Simulated)', sub: 'Visa / Mastercard sandbox' },
              { id: 'mock_online', title: 'Test Online Payment', sub: 'Instant sandbox checkout' }
            ].map(pm => (
              <label key={pm.id} className={`payment-option ${paymentMethod === pm.id ? 'selected' : ''}`}>
                <input
                  type="radio"
                  value={pm.id}
                  checked={paymentMethod === pm.id}
                  onChange={e => setPaymentMethod(e.target.value)}
                />
                <span>
                  <b>{pm.title}</b>
                  <small>{pm.sub}</small>
                </span>
              </label>
            ))}

            <div className="bill">
              <div>
                <span>Subtotal</span>
                <b>{money(subtotal)}</b>
              </div>
              <div>
                <span>Delivery fee</span>
                <b>{money(deliveryFee)}</b>
              </div>
              <div>
                <span>Taxes &amp; GST (5%)</span>
                <b>{money(tax)}</b>
              </div>
              {discount > 0 && (
                <div className="bill-discount">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <b>-{money(discount)}</b>
                </div>
              )}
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
