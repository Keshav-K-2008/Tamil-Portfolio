import { useEffect, useState } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

export default function EmailPipelinePage() {
  const [certificates, setCertificates] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ documentId: '', recipient: '', recipientName: '', subject: '', message: 'Please find your certificate attached.' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const load = async () => {
    setLoading(true);
    try {
      const [docs, emails] = await Promise.all([api.get('/documents/admin?category=certificate'), api.get('/admin/email/logs')]);
      setCertificates((docs.data.documents || []).filter((doc) => doc.category === 'certificate'));
      setLogs(emails.data.logs || []);
    } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const update = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  const send = async (event) => { event.preventDefault(); setBusy(true); setNotice({ type: '', text: '' }); try { await api.post('/admin/email/send-certificate', form); setNotice({ type: 'success', text: 'Certificate email submitted successfully.' }); setForm((old) => ({ ...old, recipient: '', recipientName: '' })); await load(); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); await load(); } finally { setBusy(false); } };
  if (loading) return <Loading/>;
  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">DOCUMENT DELIVERY</div><h1>Email Pipeline</h1><p>Send private certificate PDFs to recipients and track delivery attempts.</p></div><button className="button button-outline" onClick={load}><RefreshCw size={15}/> Refresh</button></div><Notice type={notice.type}>{notice.text}</Notice>
    <form className="admin-panel" onSubmit={send}><div className="panel-heading"><div><h2><Send size={18}/> Send a certificate</h2><p>Resend API credentials and a verified sender domain are required for production sending.</p></div></div><div className="form-grid"><label className="span-two">Certificate *<select required name="documentId" value={form.documentId} onChange={update}><option value="">Select a private certificate</option>{certificates.map((doc) => <option value={doc._id} key={doc._id}>{doc.title}</option>)}</select></label><label>Recipient name<input name="recipientName" value={form.recipientName} onChange={update}/></label><label>Recipient email *<input name="recipient" type="email" required value={form.recipient} onChange={update}/></label><label className="span-two">Email subject<input name="subject" value={form.subject} placeholder="Certificate: [title]" onChange={update}/></label><label className="span-two">Message<textarea name="message" rows="3" value={form.message} onChange={update}/></label></div><div className="form-actions"><button className="button button-dark" disabled={busy || !certificates.length}>{busy ? 'Sending...' : 'Send certificate email'} <Send size={15}/></button></div>{!certificates.length && <p className="muted-copy">Upload a certificate in Certificates Management before sending.</p>}</form>
    <section className="admin-panel table-panel"><div className="panel-heading"><div><h2>Email history</h2><p>Recent sent and failed certificate emails.</p></div></div>{logs.length ? <div className="table-scroll"><table><thead><tr><th>Recipient</th><th>Subject</th><th>Document</th><th>Status</th><th>Date</th></tr></thead><tbody>{logs.map((log) => <tr key={log._id}><td><strong>{log.recipientName || '—'}</strong><small>{log.recipient}</small></td><td>{log.subject}</td><td>{log.documentId?.title || '—'}</td><td><span className={`table-status ${log.status === 'sent' ? 'published' : 'draft'}`}>{log.status}</span>{log.error && <small className="field-error">{log.error}</small>}</td><td>{new Date(log.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div> : <div className="empty-small">No email activity yet.</div>}</section>
  </div>;
}
