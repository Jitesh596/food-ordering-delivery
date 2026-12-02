import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
  Utensils
} from 'lucide-react';
import { api, money } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';
import RestaurantCard from '../components/RestaurantCard';

const OFFER_IMAGES = [
  '/images/offers/offer-biryani.jpg',
  '/images/offers/offer-pizza.jpg',
  '/images/offers/offer-burger.jpg'
];

const CUSTOMER_TESTIMONIALS = [
  {
    name: 'Ananya Verma',
    city: 'Gurugram',
    rating: 5,
    quote: 'Ordered Hyderabadi Dum Biryani from Royal Biryani House — arrived steaming hot in 25 minutes!'
  },
  {
    name: 'Rohan Malhotra',
    city: 'Delhi NCR',
    rating: 5,
    quote: 'The live 7-step order tracking and easy coupon discounts make Foodie my daily lunch app.'
  },
  {
    name: 'Priya Nair',
    city: 'Rewari',
    rating: 5,
    quote: 'Love the Pure Veg filter and authentic South Indian dosas from Dosa Plaza Express.'
  }
];

export default function HomePage() {
  const { user, notify, addToCart, location, setLocation } = useApp();
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api('/restaurants?limit=50'),
      api('/restaurants/categories'),
      api('/menu?bestseller=true&limit=8&sort=rating'),
      api('/coupons')
    ])
      .then(([restRes, catRes, menuRes, coupRes]) => {
        setRestaurants(restRes.data || []);
        setCategories(catRes.data || []);
        setBestsellers(menuRes.data || []);
        setCoupons(coupRes.data || []);
      })
      .catch(err => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cityFiltered = useMemo(() => {
    if (!location || location === 'All') return restaurants;
    const matches = restaurants.filter(r => r.city?.toLowerCase() === location.toLowerCase());
    return matches.length ? matches : restaurants;
  }, [restaurants, location]);

  const topRated = useMemo(
    () => [...cityFiltered].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0)).slice(0, 4),
    [cityFiltered]
  );

  const fastestDelivery = useMemo(
    () => [...cityFiltered].sort((a, b) => a.deliveryMinutes - b.deliveryMinutes).slice(0, 4),
    [cityFiltered]
  );

  const pureVegList = useMemo(() => cityFiltered.filter(r => r.isPureVeg).slice(0, 4), [cityFiltered]);

  const budgetFriendly = useMemo(
    () => [...cityFiltered].sort((a, b) => (a.priceForTwo || 450) - (b.priceForTwo || 450)).slice(0, 4),
    [cityFiltered]
  );

  const newRestaurants = useMemo(() => [...restaurants].reverse().slice(0, 4), [restaurants]);

  function handleHeroSearch(e) {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/restaurants?search=${encodeURIComponent(q)}` : '/restaurants');
  }

  function copyCoupon(code) {
    navigator.clipboard?.writeText(code).catch(() => {});
    notify(`Coupon ${code} copied! Apply it at checkout.`, 'success');
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="spark">✦</span> WELCOME TO FOODIE · 20+ KITCHENS · 100+ DISHES
          </span>
          <h1>
            Good Food.
            <br />
            <em>Great Mood.</em> Delivered.
          </h1>
          <p>Discover the best restaurants and delicious meals near you — freshly prepared and tracked live.</p>

          <form className="hero-search-bar" onSubmit={handleHeroSearch}>
            <div className="hero-loc-select">
              <MapPin size={16} />
              <select value={location} onChange={e => setLocation(e.target.value)} aria-label="City">
                <option value="All">All Cities</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Gurugram">Gurugram</option>
                <option value="Rewari">Rewari</option>
                <option value="Noida">Noida</option>
              </select>
            </div>
            <div className="hero-search-input">
              <Search size={18} />
              <input
                ref={searchInputRef}
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search restaurants, biryani, pizza, momos…"
              />
            </div>
            <button type="submit" className="button primary small">
              Search
            </button>
          </form>

          <div className="hero-cta-row">
            <Link to="/restaurants" className="button dark">
              Explore Restaurants <ArrowRight size={17} />
            </Link>
            <Link to="/offers" className="button outline">
              <Tag size={16} /> View Offers
            </Link>
          </div>

          <div className="hero-perks">
            <span>
              <Check size={14} /> 22 curated restaurants
            </span>
            <span>
              <Check size={14} /> 115+ fresh dishes
            </span>
            <span>
              <Check size={14} /> Real-time WebSocket tracking
            </span>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-image-wrap">
            <ImageWithFallback src="/images/hero/foodie-hero.jpg" alt="Foodie feast spread" />
          </div>
          <div className="floating-note note-top">
            <span className="note-icon">✦</span>
            <span>
              <b>Made fresh</b>
              <small>19+ Cuisines</small>
            </span>
          </div>
          <div className="floating-note note-bottom">
            <span className="note-icon green">✓</span>
            <span>
              <b>Fast delivery</b>
              <small>Under 30 mins</small>
            </span>
          </div>
        </div>
      </section>

      <section className="category-strip-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CRAVINGS & CUISINES</span>
            <h2>What&apos;s on your mind?</h2>
          </div>
          <Link to="/restaurants" className="view-all-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="category-strip">
          {categories.map(cat => (
            <button
              key={cat._id || cat.name}
              type="button"
              className="category-chip"
              onClick={() => navigate(`/restaurants?category=${encodeURIComponent(cat.name)}`)}
            >
              <div className="category-thumb">
                <ImageWithFallback src={cat.imageUrl} alt={cat.name} />
              </div>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="offers-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DEALS THAT DELIGHT</span>
            <h2>Exclusive offers for you</h2>
          </div>
          <Link to="/offers" className="view-all-link">
            All Offers <ArrowRight size={15} />
          </Link>
        </div>
        <div className="offers-grid">
          {coupons.slice(0, 3).map((offer, idx) => (
            <div key={offer._id || offer.code} className="offer-card" onClick={() => copyCoupon(offer.code)}>
              <ImageWithFallback src={OFFER_IMAGES[idx % OFFER_IMAGES.length]} alt={offer.title} />
              <div className="offer-shade" />
              <div className="offer-content">
                <span className="offer-badge">
                  <Sparkles size={11} /> LIMITED DEAL
                </span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                <span className="offer-code">
                  <Tag size={12} /> Tap to copy <b>{offer.code}</b>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CURATED FOR {location === 'All' ? 'YOU' : location.toUpperCase()}</span>
            <h2>Top restaurants near you</h2>
          </div>
          <Link to="/restaurants" className="view-all-link">
            View all {restaurants.length} <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="restaurant-grid">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-line wide" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : (
          <div className="restaurant-grid">
            {cityFiltered.slice(0, 8).map(r => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MOST ORDERED THIS WEEK</span>
            <h2>Bestselling &amp; trending dishes</h2>
          </div>
          <Link to="/restaurants" className="view-all-link">
            Explore menus <ArrowRight size={15} />
          </Link>
        </div>
        <div className="dish-showcase-grid">
          {bestsellers.map(item => (
            <article key={item._id} className="dish-showcase-card">
              <Link to={`/restaurants/${item.restaurant?._id}`} className="dish-showcase-img">
                <ImageWithFallback src={item.imageUrl} alt={item.name} />
                {item.isBestseller && <span className="bestseller-tag">★ Bestseller</span>}
              </Link>
              <div className="dish-showcase-body">
                <div className="dish-title-row">
                  <span className={`veg-dot ${item.isVegetarian ? 'veg' : 'nonveg'}`}>●</span>
                  <span className="dish-rating">
                    <Star size={12} fill="currentColor" /> {item.rating?.toFixed(1) || '4.6'}
                  </span>
                </div>
                <h4>{item.name}</h4>
                <Link to={`/restaurants/${item.restaurant?._id}`} className="dish-rest-link">
                  {item.restaurant?.name}
                </Link>
                <div className="dish-showcase-foot">
                  <strong>{money(item.price)}</strong>
                  <button
                    type="button"
                    className="button primary small"
                    onClick={() => addToCart(item, item.restaurant)}
                  >
                    + Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CUSTOMER FAVOURITES</span>
            <h2>Best rated restaurants</h2>
          </div>
          <Link to="/restaurants?sort=rating" className="view-all-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="restaurant-grid">
          {topRated.map(r => (
            <RestaurantCard key={r._id} restaurant={r} />
          ))}
        </div>
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">100% VEGETARIAN KITCHENS</span>
            <h2>Pure veg restaurants</h2>
          </div>
          <Link to="/restaurants?pureVeg=true" className="view-all-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="restaurant-grid">
          {pureVegList.map(r => (
            <RestaurantCard key={r._id} restaurant={r} />
          ))}
        </div>
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">UNDER 25 MINUTES</span>
            <h2>Fastest delivery &amp; budget picks</h2>
          </div>
          <Link to="/restaurants?sort=fastest" className="view-all-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="restaurant-grid">
          {fastestDelivery.map(r => (
            <RestaurantCard key={r._id} restaurant={r} />
          ))}
        </div>
      </section>

      <section className="discovery-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GREAT VALUE FOR TWO</span>
            <h2>Budget-friendly &amp; new arrivals</h2>
          </div>
          <Link to="/restaurants?sort=price_asc" className="view-all-link">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="restaurant-grid">
          {(user ? budgetFriendly : newRestaurants).map(r => (
            <RestaurantCard key={r._id} restaurant={r} />
          ))}
        </div>
      </section>

      <section className="why-foodie-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHY CHOOSE FOODIE</span>
            <h2>Crafted for food lovers</h2>
          </div>
        </div>
        <div className="why-grid">
          <div className="why-card">
            <Utensils size={24} />
            <h3>22+ Verified Kitchens</h3>
            <p>Every restaurant is quality-checked with authentic menus, transparent pricing and real ratings.</p>
          </div>
          <div className="why-card">
            <Truck size={24} />
            <h3>7-Step Live Tracking</h3>
            <p>Follow your order in real time via WebSockets from kitchen acceptance to doorstep delivery.</p>
          </div>
          <div className="why-card">
            <ShieldCheck size={24} />
            <h3>Secure Role-Based Platform</h3>
            <p>Protected JWT authentication, server-calculated GST &amp; totals, and dedicated actor dashboards.</p>
          </div>
          <div className="why-card">
            <Award size={24} />
            <h3>Daily Offers &amp; Rewards</h3>
            <p>Save up to ₹120 with instant promo coupons like WELCOME50, FLAT100, and FREEDEL.</p>
          </div>
        </div>

        <div className="testimonials-grid">
          {CUSTOMER_TESTIMONIALS.map(t => (
            <article key={t.name} className="testimonial-card">
              <div className="testimonial-stars">
                {'★'.repeat(t.rating)}
              </div>
              <p>&ldquo;{t.quote}&rdquo;</p>
              <footer>
                <b>{t.name}</b> · <span>{t.city}</span>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
