import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AdminDashboard from './AdminDashboard';
import RestaurantDashboard from './RestaurantDashboard';
import DeliveryDashboard from './DeliveryDashboard';

export default function DashboardPage() {
  const { user, authReady } = useApp();

  if (!authReady) {
    return (
      <main className="page-content">
        <div className="loading-state">Loading workspace…</div>
      </main>
    );
  }

  if (!user || user.role === 'customer') {
    return <Navigate to="/" replace />;
  }

  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'restaurant') return <RestaurantDashboard />;
  return <DeliveryDashboard />;
}
