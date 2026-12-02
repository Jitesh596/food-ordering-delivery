import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Sparkles, Tag } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';

const OFFER_IMAGES = [
  '/images/offers/offer-biryani.jpg',
  '/images/offers/offer-pizza.jpg',
  '/images/offers/offer-burger.jpg'
];

export default function OffersPage() {
  const { notify } = useApp();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/coupons')
      .then(res => setCoupons(res.data || []))
      .catch(err => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  function copyCode(code) {
    navigator.clipboard?.writeText(code).catch(() => {});
    notify(`Coupon ${code} copied! Apply it in your cart.`, 'success');
  }

  return (
    <main className="page-content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SAVE ON EVERY ORDER</span>
          <h1 className="page-title">Offers &amp; promo codes</h1>
        </div>
        <Link to="/restaurants" className="button primary small">
          Order Now <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="loading-state">Loading active offers…</div>
      ) : (
        <div className="offers-page-grid">
          {coupons.map((c, i) => (
            <article key={c._id} className="offer-detail-card">
              <div className="offer-detail-img">
                <ImageWithFallback src={OFFER_IMAGES[i % OFFER_IMAGES.length]} alt={c.title} />
              </div>
              <div className="offer-detail-body">
                <span className="offer-badge dark">
                  <Sparkles size={11} /> {c.discountType.toUpperCase()}
                </span>
                <h3>{c.title}</h3>
                <p className="muted">{c.description}</p>
                <p className="offer-terms">Min order: {money(c.minOrderValue || 0)}</p>
                <div className="offer-detail-foot">
                  <span className="code-pill">
                    <Tag size={13} /> {c.code}
                  </span>
                  <button type="button" className="button dark small" onClick={() => copyCode(c.code)}>
                    <Copy size={13} /> Copy Code
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
