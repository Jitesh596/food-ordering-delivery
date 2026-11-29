import { Link } from 'react-router-dom';
import { Clock3, Heart, Star } from 'lucide-react';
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
    <Link to={`/restaurants/${restaurant._id}`} className="restaurant-card">
      <div className="restaurant-photo">
        <ImageWithFallback src={restaurant.imageUrl} alt={restaurant.name} />
        <span className="delivery-pill">
          <Clock3 size={13} /> {restaurant.deliveryMinutes} min
        </span>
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
        <div>
          <h3>{restaurant.name}</h3>
          <p>
            {restaurant.cuisine} <span>·</span> {money(restaurant.deliveryFee)} delivery
          </p>
        </div>
        <span className="rating">
          <Star size={14} fill="currentColor" />{' '}
          {restaurant.averageRating ? restaurant.averageRating.toFixed(1) : 'New'}
        </span>
      </div>
    </Link>
  );
}
