import { useEffect, useMemo, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

const meta = {
  publications: ['Publications', 'Add journal papers, SCI/WoS and Scopus records, books and book chapters.'],
  patents: ['Patents', 'Manage published, granted and pending patent records.'],
  projects: ['Funded Projects', 'Manage research grants, funding details and submitted proposals.'],
  conferences: ['Conferences', 'Manage conference presentations, participation and photographs.'],
  reviews: ['Reviewer Activities', 'Manage journal reviewing and editorial contributions.'],
  'student-projects': ['Student Projects', 'Publish student projects, prototypes and project photographs.']
};
const blank = { title: '', summary: '', year: '', status: 'Published', externalLink: '', imageUrl: '', dataText: '{}', isPublished: false, sortOrder: 0 };

function toForm(item) {
  return { title: item.title || '', summary: item.summary || '', year: item.year || '', status: item.status || 'Published', externalLink: item.externalLink || '', imageUrl: item.imageUrl || '', dataText: JSON.stringify(item.data || {}, null, 2), isPublished: Boolean(item.isPublished), sortOrder: item.sortOrder || 0 };
}

export default function SectionManagerPage() {
  const { section } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [jsonError, setJsonError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const details = meta[section];

  const load = async () => { setLoading(true); try { const { data } = await api.get(`/content/admin/${section}`); setItems(data.items || []); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } finally { setLoading(false); } };
  useEffect(() => { setEditingId(null); setForm(blank); load(); }, [section]);

  const beginCreate = () => { setEditingId('new'); setForm(blank); setNotice({ type: '', text: '' }); };
  const beginEdit = (item) => { setEditingId(item._id); setForm(toForm(item)); setNotice({ type: '', text: '' }); };
  const close = () => { setEditingId(null); setForm(blank); setJsonError(''); setSelectedImage(null); };
  const change = (event) => { const { name, value, type, checked } = event.target; setForm((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value })); };

  const save = async (event) => {
    event.preventDefault(); setBusy(true); setNotice({ type: '', text: '' }); setJsonError('');
    let data;
    try { data = JSON.parse(form.dataText || '{}'); if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('Details must be a JSON object.'); }
    catch { setJsonError('Enter valid JSON for additional details.'); setBusy(false); return; }
    let imageUrl = form.imageUrl;
    try {
      if (selectedImage) {
        const imagePayload = new FormData(); imagePayload.append('image', selectedImage);
        const uploaded = await api.post('/media/admin/images', imagePayload, { headers: { 'Content-Type': 'multipart/form-data' } });
        imageUrl = uploaded.data.image.url;
      }
      const payload = { title: form.title, summary: form.summary, year: form.year || undefined, status: form.status, externalLink: form.externalLink, imageUrl, data, isPublished: form.isPublished, sortOrder: Number(form.sortOrder || 0) };
      if (editingId === 'new') await api.post(`/content/admin/${section}`, payload);
      else await api.patch(`/content/admin/${section}/${editingId}`, payload);
      setNotice({ type: 'success', text: 'Content saved successfully.' }); close(); await load();
    } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
    finally { setBusy(false); }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/content/admin/${section}/${item._id}`); setNotice({ type: 'success', text: 'Content deleted.' }); await load(); }
    catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
  };

  if (!details) return <div className="admin-page"><h1>Unknown section</h1></div>;
  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">CONTENT MANAGEMENT</div><h1>{details[0]}</h1><p>{details[1]}</p></div><button className="button button-dark" onClick={beginCreate}><Plus size={16}/> Add new</button></div>
    <Notice type={notice.type}>{notice.text}</Notice>
    {editingId && <form className="admin-panel editor-panel" onSubmit={save}><div className="panel-heading"><div><h2>{editingId === 'new' ? 'Add new record' : 'Edit record'}</h2><p>Only published records appear on the public website.</p></div><button type="button" className="icon-button" onClick={close}><X/></button></div>
      <div className="form-grid"><label>Title *<input name="title" required minLength="2" maxLength="300" value={form.title} onChange={change}/></label><label>Year<input name="year" type="number" min="1900" max="2200" value={form.year} onChange={change}/></label><label>Status<input name="status" value={form.status} onChange={change}/></label><label>Sort order<input name="sortOrder" type="number" value={form.sortOrder} onChange={change}/></label><label className="span-two">Summary<textarea name="summary" rows="3" value={form.summary} onChange={change}/></label><label className="span-two">External URL<input name="externalLink" type="url" placeholder="https://doi.org/..." value={form.externalLink} onChange={change}/></label><label className="span-two">Image URL (optional)<input name="imageUrl" type="url" placeholder="https://..." value={form.imageUrl} onChange={change}/></label><label className="span-two file-picker"><span>{selectedImage ? selectedImage.name : 'Or choose an image to upload'}</span><small>JPG, PNG or WebP · up to 8 MB</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSelectedImage(event.target.files?.[0] || null)}/></label><label className="span-two">Additional details (JSON)<textarea className="code-input" rows="5" name="dataText" value={form.dataText} onChange={change}/>{jsonError && <small className="field-error">{jsonError}</small>}</label><label className="checkbox-label"><input type="checkbox" name="isPublished" checked={form.isPublished} onChange={change}/> Publish on public portfolio</label></div>
      <div className="form-actions"><button type="button" className="button button-outline" onClick={close}>Cancel</button><button className="button button-dark" disabled={busy}>{busy ? 'Saving...' : 'Save record'} <Save size={15}/></button></div>
    </form>}
    {loading ? <Loading/> : items.length ? <div className="admin-panel table-panel"><div className="table-scroll"><table><thead><tr><th>Record</th><th>Year</th><th>Status</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><strong>{item.title}</strong><small>{item.summary?.slice(0, 90)}</small></td><td>{item.year || '—'}</td><td>{item.status || '—'}</td><td><span className={`table-status ${item.isPublished ? 'published' : 'draft'}`}>{item.isPublished ? 'Published' : 'Draft'}</span></td><td><div className="row-actions"><button className="small-action" onClick={() => beginEdit(item)}>Edit</button><button className="small-action danger" onClick={() => remove(item)}><Trash2 size={14}/> Delete</button></div></td></tr>)}</tbody></table></div></div> : <div className="empty-state admin-empty"><FileEmpty/><h3>No records yet</h3><p>Use “Add new” to create the first record in this section.</p></div>}
  </div>;
}

function FileEmpty() { return <div className="empty-illustration">+</div>; }
