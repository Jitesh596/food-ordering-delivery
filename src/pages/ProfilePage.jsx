import { useEffect, useState } from 'react';
import { HelpCircle, MapPin, Plus, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { api, prettyStatus } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { user, setUser, notify } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', defaultAddress: '' });
  const [busy, setBusy] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [newAddr, setNewAddr] = useState({ label: 'Home', street: '', landmark: '', city: 'Rewari', pincode: '' });
  const [tickets, setTickets] = useState([]);
  const [ticketForm, setTicketForm] = useState({ subject: '', message: '' });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        defaultAddress: user.defaultAddress || ''
      });
    }
  }, [user]);

  useEffect(() => {
    api('/addresses').then(res => setAddresses(res.data || [])).catch(() => {});
    api('/support/my').then(res => setTickets(res.data || [])).catch(() => {});
  }, []);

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

  async function addAddress(e) {
    e.preventDefault();
    try {
      const res = await api('/addresses', { method: 'POST', body: JSON.stringify(newAddr) });
      setAddresses(prev => [res.data, ...prev]);
      setNewAddr({ label: 'Home', street: '', landmark: '', city: 'Rewari', pincode: '' });
      notify('Address saved.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function removeAddress(id) {
    try {
      await api(`/addresses/${id}`, { method: 'DELETE' });
      setAddresses(prev => prev.filter(a => a._id !== id));
      notify('Address removed.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function submitTicket(e) {
    e.preventDefault();
    try {
      const res = await api('/support', { method: 'POST', body: JSON.stringify(ticketForm) });
      setTickets(prev => [res.data, ...prev]);
      setTicketForm({ subject: '', message: '' });
      notify('Support ticket submitted.', 'success');
    } catch (error) {
      notify(error.message, 'error');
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

      <div className="profile-grid" style={{ marginTop: 18 }}>
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ADDRESS BOOK</span>
              <h2>Saved delivery addresses</h2>
            </div>
            <MapPin size={20} />
          </div>
          <form onSubmit={addAddress} className="form-stack" style={{ marginBottom: 16 }}>
            <div className="form-grid-2">
              <label>
                Label
                <select value={newAddr.label} onChange={e => setNewAddr({ ...newAddr, label: e.target.value })}>
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>
                PIN code
                <input
                  value={newAddr.pincode}
                  onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  placeholder="123401"
                  required
                />
              </label>
            </div>
            <label>
              Street / House No.
              <input
                value={newAddr.street}
                onChange={e => setNewAddr({ ...newAddr, street: e.target.value })}
                placeholder="House 21, Model Town"
                required
              />
            </label>
            <div className="form-grid-2">
              <label>
                City
                <input
                  value={newAddr.city}
                  onChange={e => setNewAddr({ ...newAddr, city: e.target.value })}
                  required
                />
              </label>
              <label>
                Landmark (optional)
                <input
                  value={newAddr.landmark}
                  onChange={e => setNewAddr({ ...newAddr, landmark: e.target.value })}
                  placeholder="Near City Park"
                />
              </label>
            </div>
            <button className="button outline small">
              <Plus size={14} /> Add address
            </button>
          </form>

          <div className="manage-list">
            {addresses.map(addr => (
              <div key={addr._id} className="manage-row">
                <div>
                  <strong>{addr.label}</strong>
                  <div className="muted">
                    {addr.street}{addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city} - {addr.pincode}
                  </div>
                </div>
                <button type="button" className="icon-button danger" onClick={() => removeAddress(addr._id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">NEED HELP?</span>
              <h2>Support & helpdesk</h2>
            </div>
            <HelpCircle size={20} />
          </div>
          <form onSubmit={submitTicket} className="form-stack" style={{ marginBottom: 16 }}>
            <label>
              Subject
              <input
                value={ticketForm.subject}
                onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })}
                placeholder="Issue with an order or account"
                required
              />
            </label>
            <label>
              Message
              <textarea
                rows="3"
                value={ticketForm.message}
                onChange={e => setTicketForm({ ...ticketForm, message: e.target.value })}
                placeholder="Describe how we can help…"
                required
              />
            </label>
            <button className="button primary small">Submit ticket</button>
          </form>
          {tickets.length > 0 && (
            <div className="manage-list">
              {tickets.map(t => (
                <div key={t._id} className="manage-row">
                  <div>
                    <strong>{t.subject}</strong>
                    <div className="muted">{t.message}</div>
                    {t.adminReply && <small>Reply: {t.adminReply}</small>}
                  </div>
                  <span className={`status status-${t.status}`}>{prettyStatus(t.status)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
