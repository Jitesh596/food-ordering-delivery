import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  Clock3,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { user, cart, cartCount, addToCart, changeQty, toggleFavorite, toggleWishlist, notify } = useApp();
  const [data, setData] = useState({ restaurant: null, menu: [], reviews: [] });
  const [loading, setLoading] = useState(true);
  const [vegOnly, setVegOnly] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Food Details & Customizations Modal state
  const [selectedDish, setSelectedDish] = useState(null);
  const [customSize, setCustomSize] = useState(null);
  const [customSpice, setCustomSpice] = useState('');
  const [customAddons, setCustomAddons] = useState([]);
  const [customNote, setCustomNote] = useState('');
  const [customQty, setCustomQty] = useState(1);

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
  }, [id, notify]);

  const visibleMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return data.menu.filter(item => {
      if (vegOnly && !item.isVegetarian) return false;
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (q && !`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data.menu, vegOnly, activeCategory, menuSearch]);

  const allCategories = useMemo(
    () => ['All', ...new Set(data.menu.map(item => item.category))],
    [data.menu]
  );

  const visibleCategories = useMemo(
    () => [...new Set(visibleMenu.map(item => item.category))],
    [visibleMenu]
  );

  function openDishModal(dish) {
    setSelectedDish(dish);
    setCustomSize(dish.customizations?.sizes?.[0] || null);
    setCustomSpice(dish.customizations?.spiceLevels?.[0] || '');
    setCustomAddons([]);
    setCustomNote('');
    setCustomQty(1);
  }

  function toggleAddon(addon) {
    setCustomAddons(prev =>
      prev.some(a => a.name === addon.name) ? prev.filter(a => a.name !== addon.name) : [...prev, addon]
    );
  }

  function handleCustomAdd() {
    if (!selectedDish || !data.restaurant) return;
    const sizeDelta = customSize?.priceDelta || 0;
    const addonDelta = customAddons.reduce((s, a) => s + (a.priceDelta || 0), 0);
    const unitPrice = selectedDish.price + sizeDelta + addonDelta;
    const parts = [];
    if (customSize?.name) parts.push(customSize.name);
    if (customSpice) parts.push(customSpice);
    if (customAddons.length) parts.push(customAddons.map(a => `+${a.name}`).join(', '));
    if (customNote.trim()) parts.push(`Note: ${customNote.trim()}`);

    addToCart(selectedDish, data.restaurant, {
      quantity: customQty,
      unitPrice,
      customizationSummary: parts.join(' · ')
    });
    setSelectedDish(null);
  }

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
        <Link className="back-link" to="/restaurants">
          <ArrowLeft size={17} /> All restaurants
        </Link>
        <div className="empty-state tall">
          <h2>Restaurant not found</h2>
          <p>This restaurant may have been removed or is unavailable.</p>
        </div>
      </main>
    );
  }

  const { restaurant, reviews } = data;
  const isFav = Boolean(user?.favorites?.some(fid => String(fid) === String(restaurant._id)));
  const wishlistSet = new Set((user?.wishlist || []).map(String));

  return (
    <main className="page-content">
      <Link className="back-link" to="/restaurants">
        <ArrowLeft size={17} /> Explore all restaurants
      </Link>

      <section className="restaurant-banner">
        <ImageWithFallback src={restaurant.coverImage || restaurant.imageUrl} alt={restaurant.name} />
        <div className="restaurant-banner-shade" />
        <div className="restaurant-banner-content">
          <div className="banner-top-row">
            {restaurant.logoUrl && (
              <div className="restaurant-logo-thumb">
                <ImageWithFallback src={restaurant.logoUrl} alt={`${restaurant.name} logo`} />
              </div>
            )}
            <div>
              <span className="eyebrow">
                {restaurant.cuisine.toUpperCase()} · {restaurant.isPureVeg ? 'PURE VEG' : 'MULTI-CUISINE'}
              </span>
              <h1>{restaurant.name}</h1>
            </div>
            <button
              type="button"
              className={`button small ${isFav ? 'primary' : 'outline'}`}
              onClick={() => toggleFavorite(restaurant._id)}
              style={{ marginLeft: 'auto' }}
            >
              <Heart size={15} fill={isFav ? 'currentColor' : 'none'} /> {isFav ? 'Favourited' : 'Save'}
            </button>
          </div>

          <p>{restaurant.description}</p>
          <div className="banner-meta">
            <span>
              <Star size={15} fill="currentColor" />{' '}
              {restaurant.averageRating
                ? `${restaurant.averageRating.toFixed(1)} (${restaurant.reviewCount} reviews)`
                : 'New kitchen'}
            </span>
            <span>
              <Clock3 size={15} /> {restaurant.deliveryMinutes} min ({restaurant.openingTime || '09:00'}–{restaurant.closingTime || '23:00'})
            </span>
            <span>
              <Bike size={16} /> {money(restaurant.deliveryFee)} delivery · {money(restaurant.priceForTwo || 450)} for two
            </span>
            <span>
              <MapPin size={15} /> {restaurant.address}
            </span>
          </div>
        </div>
      </section>

      {restaurant.isOpen === false && (
        <div className="closed-banner">
          <AlertCircle size={18} />
          <span>
            <b>{restaurant.name} is currently closed.</b> You can browse the menu, but ordering is disabled until it reopens.
          </span>
        </div>
      )}

      {restaurant.offersText && (
        <div className="restaurant-offer-strip">
          <Sparkles size={16} />
          <span>
            <b>Available Offer:</b> {restaurant.offersText}
          </span>
        </div>
      )}

      <div className="menu-heading">
        <div>
          <span className="eyebrow">FRESHLY PREPARED MENU ({data.menu.length} DISHES)</span>
          <h2>Our menu</h2>
        </div>
        <div className="menu-controls">
          <div className="menu-search-mini">
            <Search size={15} />
            <input
              value={menuSearch}
              onChange={e => setMenuSearch(e.target.value)}
              placeholder="Search dishes..."
            />
          </div>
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

      <div className="filter-pills" style={{ marginBottom: '20px' }}>
        {allCategories.map(cat => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {visibleCategories.length === 0 ? (
        <div className="empty-state">
          <h3>No matching dishes</h3>
          <p>Try clearing the dish search or turning off the Veg only filter.</p>
        </div>
      ) : (
        visibleCategories.map(category => (
          <section key={category} className="menu-category">
            <h3>{category}</h3>
            <div className="menu-grid">
              {visibleMenu
                .filter(item => item.category === category)
                .map(item => {
                  const inCart = cart[item._id];
                  const isWished = wishlistSet.has(String(item._id));
                  return (
                    <article className="menu-card" key={item._id}>
                      <div className="menu-card-copy">
                        <div className="menu-card-badges">
                          <span
                            className={`veg-dot ${item.isVegetarian ? 'veg' : 'nonveg'}`}
                            title={item.isVegetarian ? 'Vegetarian' : 'Non-vegetarian'}
                          >
                            ●
                          </span>
                          {item.isBestseller && <span className="bestseller-pill">★ Bestseller</span>}
                          {item.rating && (
                            <span className="dish-rating-inline">
                              <Star size={12} fill="currentColor" /> {item.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <h4 className="clickable-dish-title" onClick={() => openDishModal(item)}>
                          {item.name}
                        </h4>
                        <p>{item.description}</p>
                        <div className="menu-card-price-row">
                          <strong>{money(item.price)}</strong>
                          <button
                            type="button"
                            className={`wish-btn ${isWished ? 'active' : ''}`}
                            onClick={() => toggleWishlist(item._id)}
                            title={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
                          >
                            <Heart size={14} fill={isWished ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                      <div className="menu-card-side">
                        <ImageWithFallback
                          src={item.imageUrl || restaurant.imageUrl}
                          alt={item.name}
                          onClick={() => openDishModal(item)}
                        />
                        {restaurant.isOpen === false ? (
                          <button type="button" className="button outline small" disabled>
                            Closed
                          </button>
                        ) : inCart ? (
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
                          <div className="add-btn-group">
                            <button
                              type="button"
                              className="button primary small"
                              onClick={() => addToCart(item, restaurant)}
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              className="customize-link"
                              onClick={() => openDishModal(item)}
                            >
                              Customize
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
            </div>
          </section>
        ))
      )}

      {reviews.length > 0 && (
        <section className="reviews-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CUSTOMER VOICES</span>
              <h2>Recent reviews ({reviews.length})</h2>
            </div>
          </div>
          <div className="review-grid">
            {reviews.map(review => (
              <article className="review-card" key={review._id}>
                <div className="review-top">
                  <strong>{review.customer?.name || 'Foodie Diner'}</strong>
                  <span className="rating">
                    <Star size={13} fill="currentColor" /> {review.rating}
                  </span>
                </div>
                <p>{review.comment || 'Delicious meal and timely delivery!'}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {selectedDish && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setSelectedDish(null)}>
          <section className="modal-card dish-modal">
            <button className="icon-button close-button" onClick={() => setSelectedDish(null)} aria-label="Close">
              <X size={20} />
            </button>
            <div className="dish-modal-hero">
              <ImageWithFallback src={selectedDish.imageUrl || restaurant.imageUrl} alt={selectedDish.name} />
            </div>
            <div className="dish-modal-body">
              <div className="menu-card-badges">
                <span className={`veg-dot ${selectedDish.isVegetarian ? 'veg' : 'nonveg'}`}>●</span>
                {selectedDish.isBestseller && <span className="bestseller-pill">★ Bestseller</span>}
                <span className="dish-rating-inline">
                  <Star size={12} fill="currentColor" /> {selectedDish.rating?.toFixed(1) || '4.6'}
                </span>
              </div>
              <h2>{selectedDish.name}</h2>
              <p className="muted">{selectedDish.description}</p>

              {selectedDish.customizations?.sizes?.length > 0 && (
                <div className="custom-group">
                  <h4>Portion Size</h4>
                  <div className="custom-options">
                    {selectedDish.customizations.sizes.map(sz => (
                      <button
                        type="button"
                        key={sz.name}
                        className={`filter-pill ${customSize?.name === sz.name ? 'active' : ''}`}
                        onClick={() => setCustomSize(sz)}
                      >
                        {sz.name} {sz.priceDelta > 0 ? `(+${money(sz.priceDelta)})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedDish.customizations?.spiceLevels?.length > 0 && (
                <div className="custom-group">
                  <h4>Spice Level</h4>
                  <div className="custom-options">
                    {selectedDish.customizations.spiceLevels.map(sp => (
                      <button
                        type="button"
                        key={sp}
                        className={`filter-pill ${customSpice === sp ? 'active' : ''}`}
                        onClick={() => setCustomSpice(sp)}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedDish.customizations?.addons?.length > 0 && (
                <div className="custom-group">
                  <h4>Add-ons</h4>
                  <div className="custom-options">
                    {selectedDish.customizations.addons.map(ad => {
                      const active = customAddons.some(a => a.name === ad.name);
                      return (
                        <button
                          type="button"
                          key={ad.name}
                          className={`filter-pill ${active ? 'active' : ''}`}
                          onClick={() => toggleAddon(ad)}
                        >
                          {ad.name} (+{money(ad.priceDelta)})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <label className="custom-note-label">
                Special instructions (optional)
                <input
                  value={customNote}
                  onChange={e => setCustomNote(e.target.value)}
                  placeholder="E.g. less oil, extra spicy, no onions"
                />
              </label>

              <div className="dish-modal-footer">
                <div className="inline-qty">
                  <button type="button" onClick={() => setCustomQty(q => Math.max(1, q - 1))}>
                    <Minus size={14} />
                  </button>
                  <b>{customQty}</b>
                  <button type="button" onClick={() => setCustomQty(q => q + 1)}>
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  className="button primary"
                  disabled={restaurant.isOpen === false}
                  onClick={handleCustomAdd}
                >
                  {restaurant.isOpen === false
                    ? 'Restaurant Closed'
                    : `Add to Cart · ${money(
                        (selectedDish.price +
                          (customSize?.priceDelta || 0) +
                          customAddons.reduce((s, a) => s + (a.priceDelta || 0), 0)) *
                          customQty
                      )}`}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
