import { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

const demoAccounts = [
  { label: 'Customer', email: 'customer@foodie.dev' },
  { label: 'Restaurant', email: 'restaurant@foodie.dev' },
  { label: 'Delivery', email: 'delivery@foodie.dev' },
  { label: 'Admin', email: 'admin@foodie.dev' }
];

export default function AuthModal() {
  const { authModal, closeAuth, handleAuthSuccess, notify } = useApp();
  const [kind, setKind] = useState(authModal.mode || 'login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', defaultAddress: '', password: '' });
  const [resetState, setResetState] = useState({ step: 'request', email: '', resetCode: '', newPassword: '', demoCode: '' });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setKind(authModal.mode || 'login');
    setResetState({ step: 'request', email: '', resetCode: '', newPassword: '', demoCode: '' });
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

  async function handleForgotSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (resetState.step === 'request') {
        const res = await api('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: resetState.email })
        });
        notify(res.message, 'success');
        setResetState(prev => ({
          ...prev,
          step: 'reset',
          demoCode: res.data?.resetCode || '',
          resetCode: res.data?.resetCode || ''
        }));
      } else {
        const res = await api('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({
            email: resetState.email,
            resetCode: resetState.resetCode,
            newPassword: resetState.newPassword
          })
        });
        notify(res.message, 'success');
        setKind('login');
        setForm(prev => ({ ...prev, email: resetState.email, password: '' }));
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
        <div className="brand-mark large">F</div>
        <p className="eyebrow">GOOD FOOD. GREAT MOOD. DELIVERED.</p>
        <h2>
          {kind === 'register'
            ? 'Create your Foodie account'
            : kind === 'forgot'
            ? 'Reset your password'
            : 'Welcome back to Foodie'}
        </h2>
        <p className="muted">
          {kind === 'register'
            ? 'Join Foodie to discover restaurants, save favourites and track orders live.'
            : kind === 'forgot'
            ? 'Generate a 15-minute reset code and choose a new password.'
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

        {kind === 'forgot' ? (
          <form onSubmit={handleForgotSubmit} className="form-stack">
            <label>
              Registered Email
              <input
                type="email"
                value={resetState.email}
                onChange={e => setResetState({ ...resetState, email: e.target.value })}
                placeholder="you@example.com"
                required
                disabled={resetState.step === 'reset'}
              />
            </label>
            {resetState.step === 'reset' && (
              <>
                {resetState.demoCode && (
                  <p className="demo-reset-banner">
                    <KeyRound size={14} /> Demo Reset Code: <b>{resetState.demoCode}</b>
                  </p>
                )}
                <label>
                  Reset Code
                  <input
                    value={resetState.resetCode}
                    onChange={e => setResetState({ ...resetState, resetCode: e.target.value })}
                    placeholder="8-character code"
                    required
                  />
                </label>
                <label>
                  New Password
                  <input
                    type="password"
                    value={resetState.newPassword}
                    onChange={e => setResetState({ ...resetState, newPassword: e.target.value })}
                    placeholder="At least 8 characters"
                    minLength="8"
                    required
                  />
                </label>
              </>
            )}
            <button className="button primary full" disabled={busy}>
              {busy ? 'Please wait…' : resetState.step === 'request' ? 'Send Reset Code' : 'Reset Password'}
              <ArrowRight size={16} />
            </button>
            <p className="auth-switch">
              Remembered your password?{' '}
              <button type="button" onClick={() => setKind('login')}>
                Back to Login
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={submit} className="form-stack">
            {kind === 'register' && (
              <label>
                Your name
                <input name="name" value={form.name} onChange={update} placeholder="Aarav Sharma" required minLength="2" />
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
            {kind === 'login' && (
              <div style={{ textAlign: 'right', marginTop: '-6px' }}>
                <button type="button" className="text-link-btn" onClick={() => setKind('forgot')}>
                  Forgot password?
                </button>
              </div>
            )}
            <button className="button primary full" disabled={busy}>
              {busy ? 'Please wait…' : kind === 'register' ? 'Create Account' : 'Sign In'}
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {kind !== 'forgot' && (
          <p className="auth-switch">
            {kind === 'register' ? 'Already have an account?' : 'New to Foodie?'}{' '}
            <button type="button" onClick={() => setKind(kind === 'register' ? 'login' : 'register')}>
              {kind === 'register' ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        )}
      </section>
    </div>
  );
}
