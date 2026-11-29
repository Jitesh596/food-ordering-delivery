import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bike, Clock3, MapPin, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { cart, cartCount, addToCart, changeQty, notify } = useApp();
  const [data, setData] = useState({ restaurant: null, menu: [], reviews: [] });
  const [loading, setLoading] = useState(true);
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api(`/restaurants/${id}`)
      .then(res => {
        if (alive) setData(res.data);
      })
      .catch(err => notify(err.message, 'error'))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const visibleMenu = useMemo(() => {
    return vegOnly ? data.menu.filter(item => item.isVegetarian) : data.menu;
  }, [data.menu, vegOnly]);

  const categories = useMemo(
    () => [...new Set(visibleMenu.map(item => item.category))],
    [visibleMenu]
  );

  if (loading) {
    return (
      <main className="page-content">
        <div className="loading-state">Loading restaurant and menu…</div>
      </main>
    );
  }

  if (!data.restaurant) {
    return (
      <main className="page-content">
        <Link className="back-link" to="/">
          <ArrowLeft size={17} /> All restaurants
        </Link>
        <div className="empty-state tall">
          <h2>Restaurant not found</h2>
          <p>This kitchen may have been removed or is unavailable.</p>
        </div>
      </main>
    );
  }

  const { restaurant, reviews } = data;

  return (
    <main className="page-content">
      <Link className="back-link" to="/">
        <ArrowLeft size={17} /> All restaurants
      </Link>

      <section className="restaurant-banner">
        <ImageWithFallback src={restaurant.imageUrl} alt={restaurant.name} />
        <div className="restaurant-banner-shade" />
        <div className="restaurant-banner-content">
          <span className="eyebrow">{restaurant.cuisine.toUpperCase()} · NEIGHBOURHOOD FAVOURITE</span>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.description}</p>
          <div className="banner-meta">
            <span>
              <Star size={15} fill="currentColor" />{' '}
              {restaurant.averageRating
                ? `${restaurant.averageRating.toFixed(1)} (${restaurant.reviewCount} reviews)`
                : 'New kitchen'}
            </span>
            <span>
              <Clock3 size={15} /> {restaurant.deliveryMinutes} min
            </span>
            <span>
              <Bike size={16} /> {money(restaurant.deliveryFee)} delivery
            </span>
            <span>
              <MapPin size={15} /> {restaurant.address}
            </span>
          </div>
        </div>
      </section>

      <div className="menu-heading">
        <div>
          <span className="eyebrow">MADE WITH CARE</span>
          <h2>Our menu</h2>
        </div>
        <div className="menu-controls">
          <label className="veg-toggle">
            <input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} />
            <span>Veg only</span>
          </label>
          {cartCount > 0 && (
            <Link className="button primary small" to="/cart">
              <ShoppingBag size={15} /> View cart ({cartCount})
            </Link>
          )}
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="empty-state">
          <h3>No matching dishes</h3>
          <p>Try turning off the Veg only filter to view the complete menu.</p>
        </div>
      ) : (
        categories.map(category => (
          <section key={category} className="menu-category">
            <h3>{category}</h3>
            <div className="menu-grid">
              {visibleMenu
                .filter(item => item.category === category)
                .map(item => {
                  const inCart = cart[item._id];
                  return (
                    <article className="menu-card" key={item._id}>
                      <div className="menu-card-copy">
                        <div
                          className={`veg-dot ${item.isVegetarian ? 'veg' : 'nonveg'}`}
                          title={item.isVegetarian ? 'Vegetarian' : 'Non-vegetarian'}
                        >
                          ●
                        </div>
                        <h4>{item.name}</h4>
                        <p>{item.description}</p>
                        <strong>{money(item.price)}</strong>
                      </div>
                      <div className="menu-card-side">
                        <ImageWithFallback src={item.imageUrl || restaurant.imageUrl} alt={item.name} />
                        {inCart ? (
                          <div className="inline-qty">
                            <button type="button" onClick={() => changeQty(item._id, -1)} aria-label="Decrease">
                              <Minus size={13} />
                            </button>
                            <b>{inCart.quantity}</b>
                            <button type="button" onClick={() => changeQty(item._id, 1)} aria-label="Increase">
                              <Plus size={13} />
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="add-button" onClick={() => addToCart(item, restaurant)}>
                            <Plus size={16} /> Add
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          </section>
        ))
      )}

      <section className="reviews-strip">
        <div>
          <span className="eyebrow">KIND WORDS</span>
          <h2>What people say</h2>
        </div>
        {reviews.length ? (
          <div className="review-list">
            {reviews.slice(0, 4).map(review => (
              <div key={review._id} className="review-item">
                <div className="stars">
                  {'★'.repeat(review.rating)}
                  <span>{'★'.repeat(5 - review.rating)}</span>
                </div>
                <p>{review.comment || 'Lovely experience!'}</p>
                <small>{review.customer?.name || 'Guest'}</small>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">Reviews from happy diners will show up here after delivery.</p>
        )}
      </section>
    </main>
  );
}
