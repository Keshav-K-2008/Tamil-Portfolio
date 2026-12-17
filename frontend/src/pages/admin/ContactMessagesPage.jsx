import { useEffect, useState } from 'react';
import { Archive, MailOpen, Trash2 } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const load = async () => { setLoading(true); try { const { data } = await api.get('/contact/admin'); setMessages(data.messages || []); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const update = async (id,status) => { try { await api.patch(`/contact/admin/${id}`, { status }); await load(); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } };
  const remove = async (id) => { if (!window.confirm('Delete this contact message?')) return; try { await api.delete(`/contact/admin/${id}`); await load(); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } };
  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">INBOX</div><h1>Contact Messages</h1><p>Enquiries submitted through the public portfolio contact form.</p></div></div><Notice type={notice.type}>{notice.text}</Notice>{loading ? <Loading/> : messages.length ? <div className="message-list">{messages.map((message) => <article className="message-card" key={message._id}><div className="message-top"><span className={`table-status ${message.status === 'new' ? 'draft' : 'published'}`}>{message.status}</span><time>{new Date(message.createdAt).toLocaleString()}</time></div><h3>{message.subject || 'No subject'}</h3><p>{message.message}</p><div className="message-meta"><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></div><div className="row-actions">{message.status === 'new' && <button className="small-action" onClick={() => update(message._id,'read')}><MailOpen size={14}/> Mark read</button>}{message.status !== 'archived' && <button className="small-action" onClick={() => update(message._id,'archived')}><Archive size={14}/> Archive</button>}<button className="small-action danger" onClick={() => remove(message._id)}><Trash2 size={14}/> Delete</button></div></article>)}</div> : <div className="empty-state"><MailOpen size={30}/><h3>Your inbox is clear</h3><p>Public contact messages will appear here.</p></div>}</div>;
}
