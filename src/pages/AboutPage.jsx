import { Link } from 'react-router-dom';
import { ArrowRight, Award, ShieldCheck, Truck, Users } from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback';

export default function AboutPage() {
  return (
    <main className="page-content">
      <section className="about-hero">
        <div>
          <span className="eyebrow">OUR STORY</span>
          <h1 className="page-title">Foodie — Good Food. Great Mood. Delivered.</h1>
          <p className="muted">
            Foodie is a full-stack food ordering and delivery platform built for Web Development 3 Capstone,
            connecting hungry customers, local restaurant kitchens, delivery partners, and platform administrators
            in real time.
          </p>
          <div className="hero-cta-row">
            <Link to="/restaurants" className="button primary">
              Explore 22+ Restaurants <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="button outline">
              Contact Support
            </Link>
          </div>
        </div>
        <div className="about-hero-img">
          <ImageWithFallback src="/images/hero/foodie-hero.jpg" alt="Foodie spread" />
        </div>
      </section>

      <section className="why-grid" style={{ marginTop: '32px' }}>
        <div className="why-card">
          <Users size={24} />
          <h3>4 Role-Based Actors</h3>
          <p>Dedicated workflows for Customers, Restaurant Owners, Delivery Partners, and Administrators.</p>
        </div>
        <div className="why-card">
          <Truck size={24} />
          <h3>Real-Time Event Architecture</h3>
          <p>Powered by Node.js EventEmitter and Socket.IO for instant order status updates across all roles.</p>
        </div>
        <div className="why-card">
          <ShieldCheck size={24} />
          <h3>Server-Verified Security</h3>
          <p>JWT access &amp; refresh tokens, bcrypt password hashing, RBAC middleware, and server-side totals.</p>
        </div>
        <div className="why-card">
          <Award size={24} />
          <h3>MongoDB &amp; Aggregation</h3>
          <p>Indexed collections, text search, and aggregation pipelines for ratings and revenue analytics.</p>
        </div>
      </section>
    </main>
  );
}
