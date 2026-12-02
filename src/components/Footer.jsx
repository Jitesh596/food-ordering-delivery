import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-col">
          <div className="footer-brand">
            <span className="brand-mark">F</span>
            <b>
              foodie<span className="brand-dot">.</span>
            </b>
          </div>
          <p className="muted">
            Good Food. Great Mood. Delivered. Discover 20+ neighbourhood restaurants and 100+ freshly prepared dishes.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/restaurants">Explore Restaurants</Link>
          <Link to="/offers">Offers & Coupons</Link>
          <Link to="/about">About Foodie</Link>
        </div>

        <div className="footer-col">
          <h4>Customer Care</h4>
          <Link to="/contact">Contact & Support</Link>
          <Link to="/orders">Track Orders</Link>
          <Link to="/profile">My Profile & Wishlist</Link>
          <Link to="/cart">Shopping Cart</Link>
        </div>

        <div className="footer-col">
          <h4>Popular Cuisines</h4>
          <Link to="/restaurants?cuisine=North%20Indian">North Indian</Link>
          <Link to="/restaurants?cuisine=Pizza">Wood-Fired Pizza</Link>
          <Link to="/restaurants?cuisine=Biryani">Hyderabadi Biryani</Link>
          <Link to="/restaurants?cuisine=South%20Indian">South Indian</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Foodie · Food Ordering & Delivery Platform</span>
        <span>Web Development 3 Final Capstone Project</span>
      </div>
    </footer>
  );
}
