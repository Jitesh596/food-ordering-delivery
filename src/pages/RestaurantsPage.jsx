import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import RestaurantCard from '../components/RestaurantCard';

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'popular', label: 'Popularity' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'fastest', label: 'Fastest Delivery' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' }
];

export default function RestaurantsPage() {
  const { notify, location } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'recommended');
  const [pureVeg, setPureVeg] = useState(searchParams.get('pureVeg') === 'true');
  const [nonVeg, setNonVeg] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [under30, setUnder30] = useState(false);
  const [hasOffers, setHasOffers] = useState(false);
  const [openNow, setOpenNow] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api('/restaurants/categories')
      .then(res => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const spSearch = searchParams.get('search');
    const spCategory = searchParams.get('category');
    const spCuisine = searchParams.get('cuisine');
    const spSort = searchParams.get('sort');
    const spVeg = searchParams.get('pureVeg');
    if (spSearch !== null) setSearch(spSearch);
    if (spCategory !== null) setCategory(spCategory);
    if (spCuisine !== null) setCuisine(spCuisine);
    if (spSort !== null) setSort(spSort);
    if (spVeg === 'true') setPureVeg(true);
  }, [searchParams]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);
    if (cuisine && cuisine !== 'All') params.set('cuisine', cuisine);
    if (location && location !== 'All') params.set('city', location);
    if (pureVeg) params.set('pureVeg', 'true');
    if (nonVeg) params.set('nonVeg', 'true');
    if (minRating) params.set('minRating', minRating);
    if (under30) params.set('maxDeliveryMinutes', '30');
    if (hasOffers) params.set('hasOffers', 'true');
    if (openNow) params.set('openNow', 'true');
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    api(`/restaurants?${params.toString()}`)
      .then(res => {
        if (!alive) return;
        if (page === 1) {
          setRestaurants(res.data || []);
        } else {
          setRestaurants(prev => [...prev, ...(res.data || [])]);
        }
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(err => notify(err.message, 'error'))
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [search, category, cuisine, location, pureVeg, nonVeg, minRating, under30, hasOffers, openNow, sort, page, notify]);

  function resetAll() {
    setSearch('');
    setCategory('All');
    setCuisine('All');
    setSort('recommended');
    setPureVeg(false);
    setNonVeg(false);
    setMinRating('');
    setUnder30(false);
    setHasOffers(false);
    setOpenNow(false);
    setPage(1);
    setSearchParams({});
  }

  const updateFilter = fn => {
    setPage(1);
    fn();
  };

  return (
    <main className="page-content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DISCOVER &amp; FILTER</span>
          <h1 className="page-title">Explore restaurants</h1>
        </div>
        <span className="result-count">{pagination.total} restaurants found</span>
      </div>

      <div className="discovery-controls-card">
        <div className="discovery-search-row">
          <div className="search-input-box">
            <Search size={18} />
            <input
              value={search}
              onChange={e => updateFilter(() => setSearch(e.target.value))}
              placeholder="Search by restaurant name, dish (e.g. Biryani, Pizza), or cuisine..."
            />
            {search && (
              <button type="button" className="icon-button" onClick={() => updateFilter(() => setSearch(''))}>
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="sort-select"
            value={category}
            onChange={e => updateFilter(() => setCategory(e.target.value))}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {categories.map(c => (
              <option key={c._id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="sort-select"
            value={sort}
            onChange={e => updateFilter(() => setSort(e.target.value))}
            aria-label="Sort restaurants"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-chips-row">
          <span className="filter-label">
            <SlidersHorizontal size={14} /> Filters:
          </span>
          <button
            type="button"
            className={`filter-pill ${minRating === '4.0' ? 'active' : ''}`}
            onClick={() => updateFilter(() => setMinRating(minRating === '4.0' ? '' : '4.0'))}
          >
            Rating 4.0+
          </button>
          <button
            type="button"
            className={`filter-pill ${minRating === '4.5' ? 'active' : ''}`}
            onClick={() => updateFilter(() => setMinRating(minRating === '4.5' ? '' : '4.5'))}
          >
            Rating 4.5+
          </button>
          <button
            type="button"
            className={`filter-pill ${pureVeg ? 'active' : ''}`}
            onClick={() =>
              updateFilter(() => {
                setPureVeg(v => !v);
                setNonVeg(false);
              })
            }
          >
            Pure Veg
          </button>
          <button
            type="button"
            className={`filter-pill ${nonVeg ? 'active' : ''}`}
            onClick={() =>
              updateFilter(() => {
                setNonVeg(v => !v);
                setPureVeg(false);
              })
            }
          >
            Non-Veg
          </button>
          <button
            type="button"
            className={`filter-pill ${under30 ? 'active' : ''}`}
            onClick={() => updateFilter(() => setUnder30(v => !v))}
          >
            Under 30 mins
          </button>
          <button
            type="button"
            className={`filter-pill ${hasOffers ? 'active' : ''}`}
            onClick={() => updateFilter(() => setHasOffers(v => !v))}
          >
            Offers Available
          </button>
          <button
            type="button"
            className={`filter-pill ${openNow ? 'active' : ''}`}
            onClick={() => updateFilter(() => setOpenNow(v => !v))}
          >
            Open Now
          </button>
          <button type="button" className="filter-pill" onClick={resetAll}>
            <Filter size={13} /> Clear All
          </button>
        </div>
      </div>

      {loading && page === 1 ? (
        <div className="restaurant-grid">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="skeleton-card">
              <div className="skeleton-img" />
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ))}
        </div>
      ) : restaurants.length ? (
        <>
          <div className="restaurant-grid">
            {restaurants.map(r => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>

          {pagination.page < pagination.pages && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="button outline"
                disabled={loading}
                onClick={() => setPage(p => p + 1)}
              >
                {loading ? 'Loading more…' : `Load More (${restaurants.length} of ${pagination.total})`}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state tall">
          <Compass size={34} />
          <h3>No restaurants match your filters</h3>
          <p>Try clearing some filters or searching for another dish or cuisine.</p>
          <button type="button" className="button primary small" onClick={resetAll}>
            Reset all filters
          </button>
        </div>
      )}
    </main>
  );
}
