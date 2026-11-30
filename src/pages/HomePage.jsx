import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Compass, Heart, Search, Sparkles, Tag } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';
import RestaurantCard from '../components/RestaurantCard';

const FOOD_CATEGORIES = [
  { name: 'Pizza', image: '/images/categories/pizza.jpg', query: 'Pizza' },
  { name: 'Burgers', image: '/images/categories/burgers.jpg', query: 'Burger' },
  { name: 'Biryani', image: '/images/categories/biryani.jpg', query: 'Biryani' },
  { name: 'North Indian', image: '/images/categories/north-indian.jpg', query: 'North Indian' },
  { name: 'South Indian', image: '/images/categories/south-indian.jpg', query: 'South Indian' },
  { name: 'Chinese', image: '/images/categories/chinese.jpg', query: 'Chinese' },
  { name: 'Healthy Food', image: '/images/categories/healthy.jpg', query: 'Healthy' },
  { name: 'Desserts', image: '/images/categories/desserts.jpg', query: 'Dessert' },
  { name: 'Cakes', image: '/images/categories/cakes.jpg', query: 'Cake' },
  { name: 'Beverages', image: '/images/categories/beverages.jpg', query: 'Beverage' },
  { name: 'Rolls', image: '/images/categories/rolls.jpg', query: 'Roll' },
  { name: 'Street Food', image: '/images/categories/street-food.jpg', query: 'Street' }
];

const FEATURED_OFFERS = [
  {
    code: 'WELCOME50',
    title: 'Flat ₹50 OFF',
    subtitle: 'On your first feast above ₹199',
    image: '/images/offers/offer-biryani.jpg',
    badge: 'NEW USER'
  },
  {
    code: 'FLAT100',
    title: 'Save ₹100',
    subtitle: 'On family orders above ₹499',
    image: '/images/offers/offer-pizza.jpg',
    badge: 'MEGA DEAL'
  },
  {
    code: 'FREEDEL',
    title: 'Free Delivery',
    subtitle: 'Zero delivery fee above ₹149',
    image: '/images/offers/offer-burger.jpg',
    badge: 'POPULAR'
  }
];

export default function HomePage() {
  const { user, notify } = useApp();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const searchInputRef = useRef(null);

  useEffect(() => {
    api('/restaurants')
      .then(res => setRestaurants(res.data))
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

  const cuisines = useMemo(() => {
    const set = new Set(restaurants.map(r => r.cuisine).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [restaurants]);

  const filtered = useMemo(() => {
    const favIds = new Set((user?.favorites || []).map(String));
    const q = search.trim().toLowerCase();

    const list = restaurants.filter(r => {
      if (cuisine !== 'All' && r.cuisine !== cuisine) return false;
      if (onlyFavorites && !favIds.has(String(r._id))) return false;
      if (!q) return true;
      const cuisineList = Array.isArray(r.cuisines) ? r.cuisines.join(' ') : '';
      return `${r.name} ${r.cuisine} ${cuisineList} ${r.description} ${r.address} ${r.offersText || ''}`
        .toLowerCase()
        .includes(q);
    });

    if (sortBy === 'fastest') {
      return [...list].sort((a, b) => a.deliveryMinutes - b.deliveryMinutes);
    }
    if (sortBy === 'fee') {
      return [...list].sort((a, b) => a.deliveryFee - b.deliveryFee);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    }
    return list;
  }, [restaurants, cuisine, onlyFavorites, search, sortBy, user?.favorites]);

  function handleCategoryClick(cat) {
    const matchedCuisine = cuisines.find(c => c.toLowerCase() === cat.name.toLowerCase());
    if (matchedCuisine) {
      setCuisine(matchedCuisine);
      setSearch('');
    } else {
      setCuisine('All');
      setSearch(cat.query);
    }
    document.getElementById('explore-kitchens')?.scrollIntoView({ behavior: 'smooth' });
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
            <span className="spark">✦</span> YOUR NEIGHBOURHOOD, ON A PLATE
          </span>
          <h1>
            Good food.
            <br />
            <em>Great days.</em>
          </h1>
          <p>Local kitchens, fresh flavours and transparent delivery tracking from kitchen to doorstep.</p>
          <div className="hero-search">
            <Search size={19} />
            <input
              ref={searchInputRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search restaurants, cuisines or dishes…"
            />
            <span>Ctrl K</span>
          </div>
          <div className="hero-perks">
            <span>
              <Check size={14} /> Handpicked kitchens
            </span>
            <span>
              <Check size={14} /> Live status tracking
            </span>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-image-wrap">
            <ImageWithFallback
              src="/images/hero/hero-feast.jpg"
              alt="Fresh food bowl"
            />
          </div>
          <div className="floating-note note-top">
            <span className="note-icon">✦</span>
            <span>
              <b>Made fresh</b>
              <small>Just for you</small>
            </span>
          </div>
          <div className="floating-note note-bottom">
            <span className="note-icon green">✓</span>
            <span>
              <b>On its way</b>
              <small>Track every step</small>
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
        </div>
        <div className="category-strip">
          {FOOD_CATEGORIES.map(cat => (
            <button
              key={cat.name}
              type="button"
              className={`category-chip ${cuisine === cat.name || search === cat.query ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              <div className="category-thumb">
                <ImageWithFallback src={cat.image} alt={cat.name} />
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
            <h2>Best offers for you</h2>
          </div>
        </div>
        <div className="offers-grid">
          {FEATURED_OFFERS.map(offer => (
            <div key={offer.code} className="offer-card" onClick={() => copyCoupon(offer.code)}>
              <ImageWithFallback src={offer.image} alt={offer.title} />
              <div className="offer-shade" />
              <div className="offer-content">
                <span className="offer-badge">
                  <Sparkles size={11} /> {offer.badge}
                </span>
                <h3>{offer.title}</h3>
                <p>{offer.subtitle}</p>
                <span className="offer-code">
                  <Tag size={12} /> Use code <b>{offer.code}</b>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="discovery-section" id="explore-kitchens">
        <div className="section-heading">
          <div>
            <span className="eyebrow">A LITTLE SOMETHING FOR EVERY CRAVING</span>
            <h2>Explore kitchens</h2>
          </div>
          <span className="result-count">{filtered.length} places to love</span>
        </div>

        <div className="filter-bar">
          <div className="filter-pills">
            {cuisines.map(item => (
              <button
                key={item}
                type="button"
                className={`filter-pill ${cuisine === item ? 'active' : ''}`}
                onClick={() => setCuisine(item)}
              >
                {item}
              </button>
            ))}
            {user && (
              <button
                type="button"
                className={`filter-pill ${onlyFavorites ? 'active' : ''}`}
                onClick={() => setOnlyFavorites(v => !v)}
              >
                <Heart size={13} fill={onlyFavorites ? 'currentColor' : 'none'} /> Favourites
              </button>
            )}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            aria-label="Sort restaurants"
          >
            <option value="featured">Sort: Featured</option>
            <option value="fastest">Fastest delivery</option>
            <option value="fee">Lowest delivery fee</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>

        {loading ? (
          <div className="restaurant-grid">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-line wide" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : filtered.length ? (
          <div className="restaurant-grid">
            {filtered.map(r => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Compass size={30} />
            <h3>No kitchens found</h3>
            <p>Try another search term or clear your active filters.</p>
            {(search || cuisine !== 'All' || onlyFavorites) && (
              <button
                className="button outline small"
                onClick={() => {
                  setSearch('');
                  setCuisine('All');
                  setOnlyFavorites(false);
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
