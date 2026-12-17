import { useEffect, useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import Notice from '../../components/Notice';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [profile, setProfile] = useState({});
  useEffect(() => { api.get('/profile/public').then(({ data }) => setProfile(data.profile || {})).catch(() => {}); }, []);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const update = (event) => setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setNotice({ type: '', text: '' });
    try { const { data } = await api.post('/contact', form); setNotice({ type: 'success', text: data.message }); setForm({ name: '', email: '', subject: '', message: '' }); }
    catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
    finally { setBusy(false); }
  };
  return <div className="page-wrap"><div className="container"><div className="page-intro"><div className="eyebrow">GET IN TOUCH</div><h1>Let's connect<em>.</em></h1><p>For research collaboration, academic enquiries, student mentoring and professional discussions.</p></div>
    <div className="contact-layout"><div className="contact-info"><div className="contact-info-item"><Mail/><div><small>EMAIL</small>{profile.email ? <a href={`mailto:${profile.email}`}>{profile.email}</a> : <span>Email details will be added soon.</span>}</div></div>{profile.phone && <div className="contact-info-item"><Phone/><div><small>PHONE</small><a href={`tel:${profile.phone}`}>{profile.phone}</a></div></div>}<div className="contact-info-item"><MapPin/><div><small>LOCATION</small><span>{profile.location || 'Location details will be added soon.'}</span></div></div>{profile.institutionAddress && <div className="contact-info-item"><MapPin/><div><small>INSTITUTION ADDRESS</small><span>{profile.institutionAddress}</span></div></div>}<div className="contact-note"><h3>Research collaboration</h3><p>Interested in sustainable composites, materials characterization, additive manufacturing or data-driven engineering? Send a message.</p></div></div>
      <form className="contact-form" onSubmit={submit}><Notice type={notice.type}>{notice.text}</Notice><div className="form-two"><label>Name<input name="name" required minLength="2" value={form.name} onChange={update}/></label><label>Email<input name="email" type="email" required value={form.email} onChange={update}/></label></div><label>Subject<input name="subject" value={form.subject} onChange={update}/></label><label>Message<textarea name="message" rows="6" required minLength="10" value={form.message} onChange={update}/></label><button className="button button-dark" disabled={busy}>{busy ? 'Sending...' : 'Send message'} <Send size={15}/></button></form>
    </div></div></div>;
}
