import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Compass, Heart, Search } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import ImageWithFallback from '../components/ImageWithFallback';
import RestaurantCard from '../components/RestaurantCard';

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
  }, []);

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
      return `${r.name} ${r.cuisine} ${r.description} ${r.address}`.toLowerCase().includes(q);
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
              src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000"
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

      <section className="discovery-section">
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
          <div className="loading-state">Finding the good stuff…</div>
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
