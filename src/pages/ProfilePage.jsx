import { useEffect, useState } from 'react';
import { Save, ShieldCheck, UserRound } from 'lucide-react';
import { api, prettyStatus } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { user, setUser, notify } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', defaultAddress: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        defaultAddress: user.defaultAddress || ''
      });
    }
  }, [user]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      setUser(res.data.user);
      notify('Profile saved.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-content">
      <div className="section-heading">
        <div>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1 className="page-title">Your profile</h1>
        </div>
      </div>

      <div className="profile-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">PERSONAL DETAILS</span>
              <h2>Contact & delivery info</h2>
            </div>
            <UserRound size={22} />
          </div>

          <form onSubmit={save} className="form-stack">
            <label>
              Full name
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                minLength="2"
                required
              />
            </label>
            <label>
              Email address (read-only)
              <input value={user?.email || ''} disabled />
            </label>
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="9876543210"
              />
            </label>
            <label>
              Default delivery address
              <textarea
                rows="3"
                value={form.defaultAddress}
                onChange={e => setForm({ ...form, defaultAddress: e.target.value })}
                placeholder="Used to prefill your checkout form"
              />
            </label>
            <button className="button primary" disabled={busy}>
              <Save size={16} /> {busy ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <aside className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ACCESS LEVEL</span>
              <h2>Account summary</h2>
            </div>
            <ShieldCheck size={22} />
          </div>
          <div className="summary-kv">
            <div>
              <span>Role</span>
              <b>{prettyStatus(user?.role)}</b>
            </div>
            <div>
              <span>Saved favourites</span>
              <b>{user?.favorites?.length || 0} kitchens</b>
            </div>
            <div>
              <span>Member since</span>
              <b>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</b>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
