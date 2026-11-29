import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

const demoAccounts = [
  { label: 'Customer', email: 'customer@quickbite.dev' },
  { label: 'Restaurant', email: 'restaurant@quickbite.dev' },
  { label: 'Delivery', email: 'delivery@quickbite.dev' },
  { label: 'Admin', email: 'admin@quickbite.dev' }
];

export default function AuthModal() {
  const { authModal, closeAuth, handleAuthSuccess, notify } = useApp();
  const [kind, setKind] = useState(authModal.mode || 'login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', defaultAddress: '', password: '' });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setKind(authModal.mode || 'login');
  }, [authModal.mode, authModal.open]);

  if (!authModal.open) return null;

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const result = await api(`/auth/${kind === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify(form)
      });
      handleAuthSuccess(result.data);
      closeAuth();
      if (result.data.user.role !== 'customer') {
        navigate('/dashboard');
      }
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(email) {
    setKind('login');
    setForm(prev => ({ ...prev, email, password: 'Password123!' }));
  }

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && closeAuth()}>
      <section className="auth-card modal-card">
        <button className="icon-button close-button" onClick={closeAuth} aria-label="Close modal">
          <X size={20} />
        </button>
        <div className="brand-mark large">QB</div>
        <p className="eyebrow">GOOD FOOD, GOOD MOOD</p>
        <h2>{kind === 'register' ? 'Create your account' : 'Welcome back'}</h2>
        <p className="muted">
          {kind === 'register'
            ? 'Join QuickBite and discover neighbourhood kitchens.'
            : 'Sign in to order, track deliveries, or manage your workspace.'}
        </p>

        {kind === 'login' && (
          <div className="demo-pills">
            <span>Demo quick-fill:</span>
            {demoAccounts.map(acc => (
              <button type="button" key={acc.email} className="demo-pill" onClick={() => fillDemo(acc.email)}>
                {acc.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="form-stack">
          {kind === 'register' && (
            <label>
              Your name
              <input name="name" value={form.name} onChange={update} placeholder="Alex Morgan" required minLength="2" />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required />
          </label>
          {kind === 'register' && (
            <>
              <label>
                Phone number
                <input name="phone" value={form.phone} onChange={update} placeholder="9876543210" />
              </label>
              <label>
                Default delivery address
                <input
                  name="defaultAddress"
                  value={form.defaultAddress}
                  onChange={update}
                  placeholder="House / street, area, city"
                />
              </label>
            </>
          )}
          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={update}
              placeholder="At least 8 characters"
              minLength="8"
              required
            />
          </label>
          <button className="button primary full" disabled={busy}>
            {busy ? 'Please wait…' : kind === 'register' ? 'Create account' : 'Sign in'} <ArrowRight size={17} />
          </button>
        </form>

        <p className="switch-auth">
          {kind === 'register' ? 'Already have an account?' : 'New to QuickBite?'}{' '}
          <button type="button" onClick={() => setKind(kind === 'register' ? 'login' : 'register')}>
            {kind === 'register' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
    </div>
  );
}
