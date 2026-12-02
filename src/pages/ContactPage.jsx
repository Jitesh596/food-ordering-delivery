import { useState } from 'react';
import { Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export default function ContactPage() {
  const { user, openAuth, notify } = useApp();
  const [form, setForm] = useState({ subject: '', message: '' });
  const [busy, setBusy] = useState(false);

  async function submitTicket(e) {
    e.preventDefault();
    if (!user) {
      openAuth('login');
      notify('Please sign in to submit a support ticket.', 'info');
      return;
    }
    setBusy(true);
    try {
      await api('/support', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      notify('Support ticket submitted! Our team will respond shortly.', 'success');
      setForm({ subject: '', message: '' });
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
          <span className="eyebrow">WE&apos;RE HERE TO HELP</span>
          <h1 className="page-title">Contact &amp; customer support</h1>
        </div>
      </div>

      <div className="contact-grid">
        <section className="panel">
          <h2>Send us a message</h2>
          <p className="muted">Have a question about an order, restaurant partnership, or delivery? Drop a ticket below.</p>
          <form onSubmit={submitTicket} className="form-stack" style={{ marginTop: '16px' }}>
            <label>
              Subject
              <input
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                placeholder="Order delay, refund, or general inquiry"
                required
              />
            </label>
            <label>
              Message
              <textarea
                rows="4"
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                placeholder="Describe how we can help you..."
                required
              />
            </label>
            <button type="submit" className="button primary" disabled={busy}>
              <Send size={15} /> {busy ? 'Sending…' : 'Submit Support Ticket'}
            </button>
          </form>
        </section>

        <aside className="panel contact-info-panel">
          <h2>Foodie Support Desk</h2>
          <div className="contact-info-list">
            <div>
              <Mail size={18} />
              <div>
                <b>Email</b>
                <p>support@foodie.dev</p>
              </div>
            </div>
            <div>
              <Phone size={18} />
              <div>
                <b>Helpline</b>
                <p>+91 1800-120-FOODIE (9 AM – 11 PM)</p>
              </div>
            </div>
            <div>
              <MapPin size={18} />
              <div>
                <b>Headquarters</b>
                <p>Cyber Hub Promenade, Sector 24, Gurugram, Haryana</p>
              </div>
            </div>
            <div>
              <MessageSquare size={18} />
              <div>
                <b>Order Issues</b>
                <p>Track &amp; manage existing tickets anytime in your Profile → Support tab.</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
