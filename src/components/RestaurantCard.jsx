import { Link } from 'react-router-dom';
import { Clock3, Heart, Leaf, Sparkles, Star } from 'lucide-react';
import { money } from '../services/api';
import ImageWithFallback from './ImageWithFallback';
import { useApp } from '../context/AppContext';

export default function RestaurantCard({ restaurant }) {
  const { user, toggleFavorite } = useApp();
  const isFav = Boolean(
    user?.favorites?.some(id => String(id) === String(restaurant._id))
  );

  function handleHeart(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(restaurant._id);
  }

  return (
    <Link to={`/restaurants/${restaurant._id}`} className={`restaurant-card ${restaurant.isOpen === false ? 'is-closed' : ''}`}>
      <div className="restaurant-photo">
        <ImageWithFallback src={restaurant.coverImage || restaurant.imageUrl} alt={restaurant.name} />
        <span className="delivery-pill">
          <Clock3 size={13} /> {restaurant.deliveryMinutes} min
        </span>
        {restaurant.isPureVeg && (
          <span className="veg-badge-pill">
            <Leaf size={12} /> Pure Veg
          </span>
        )}
        {restaurant.offersText && (
          <span className="offer-ribbon">
            <Sparkles size={11} /> {restaurant.offersText.split('|')[0].trim()}
          </span>
        )}
        {restaurant.isOpen === false && (
          <div className="closed-overlay">Currently Closed</div>
        )}
        <button
          type="button"
          className={`heart ${isFav ? 'saved' : ''}`}
          onClick={handleHeart}
          aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
          title={isFav ? 'Saved in favourites' : 'Save to favourites'}
        >
          <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="restaurant-info">
        <div className="restaurant-info-main">
          <h3>{restaurant.name}</h3>
          <p className="restaurant-cuisine">{restaurant.cuisine}</p>
          <p className="restaurant-meta-line">
            <span>{money(restaurant.priceForTwo || 450)} for two</span>
            <span>·</span>
            <span>{restaurant.deliveryFee === 0 ? 'Free delivery' : `${money(restaurant.deliveryFee)} delivery`}</span>
            {restaurant.city && (
              <>
                <span>·</span>
                <span>{restaurant.city}</span>
              </>
            )}
          </p>
        </div>
        <span className="rating">
          <Star size={13} fill="currentColor" />{' '}
          {restaurant.averageRating ? restaurant.averageRating.toFixed(1) : 'New'}
        </span>
      </div>
    </Link>
  );
}
