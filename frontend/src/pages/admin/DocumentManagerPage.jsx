import { useEffect, useState } from 'react';
import { Eye, FilePlus2, LockKeyhole, Save, Trash2, UploadCloud } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Notice from '../../components/Notice';

const blank = { title: '', description: '', category: 'publication', accessMode: 'preview', allowDownload: false, isPublished: true, year: '' };
const categories = [['publication','Publication'],['patent','Patent'],['project','Project'],['conference','Conference'],['review','Reviewer activity'],['certificate','Certificate (admin only)'],['cv','CV'],['other','Other']];

export default function DocumentManagerPage({ certificatesOnly = false }) {
  const [documents, setDocuments] = useState([]);
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [previewId, setPreviewId] = useState('');
  const [editingDoc, setEditingDoc] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', category: 'other', year: '' });
  const [replacementFile, setReplacementFile] = useState(null);

  const load = async () => { setLoading(true); try { const { data } = await api.get('/documents/admin'); const list = data.documents || []; setDocuments(certificatesOnly ? list.filter((doc) => doc.category === 'certificate') : list.filter((doc) => doc.category !== 'certificate')); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [certificatesOnly]);
  const updateField = (event) => { const { name, type, checked, value } = event.target; setForm((old) => ({ ...old, [name]: type === 'checkbox' ? checked : value })); };

  const upload = async (event) => {
    event.preventDefault();
    if (!file) { setNotice({ type: 'error', text: 'Select a PDF before uploading.' }); return; }
    setBusy(true); setNotice({ type: '', text: '' });
    const payload = new FormData();
    Object.entries({ ...form, category: certificatesOnly ? 'certificate' : form.category, isPublished: certificatesOnly ? false : form.isPublished }).forEach(([key,value]) => payload.append(key, String(value)));
    payload.append('file', file);
    try { const { data } = await api.post('/documents/admin', payload, { headers: { 'Content-Type': 'multipart/form-data' } }); setNotice({ type: 'success', text: `Document uploaded. Detected ${data.pageCount} page(s).` }); setForm({ ...blank, category: certificatesOnly ? 'certificate' : 'publication', isPublished: !certificatesOnly }); setFile(null); event.target.reset(); await load(); }
    catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
    finally { setBusy(false); }
  };

  const updateDoc = async (doc, changes) => {
    try { await api.patch(`/documents/admin/${doc._id}`, changes); setNotice({ type: 'success', text: 'Document settings updated.' }); await load(); }
    catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
  };
  const startEdit = (doc) => { setEditingDoc(doc); setEditForm({ title: doc.title || '', description: doc.description || '', category: doc.category || 'other', year: doc.year || '' }); setReplacementFile(null); };
  const saveEdit = async (event) => {
    event.preventDefault(); if (!editingDoc) return; setBusy(true);
    try {
      let payload = { ...editForm, year: editForm.year || '' };
      if (replacementFile) { const multipart = new FormData(); Object.entries(payload).forEach(([key,value]) => multipart.append(key, String(value))); multipart.append('file', replacementFile); payload = multipart; }
      await api.patch(`/documents/admin/${editingDoc._id}`, payload, replacementFile ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined);
      setEditingDoc(null); setReplacementFile(null); setNotice({ type: 'success', text: 'Document details saved.' }); await load();
    } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } finally { setBusy(false); }
  };
  const remove = async (doc) => {
    if (!window.confirm(`Permanently delete “${doc.title}” and its stored PDF files?`)) return;
    try { await api.delete(`/documents/admin/${doc._id}`); setNotice({ type: 'success', text: 'Document and stored files deleted.' }); await load(); }
    catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); }
  };

  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">{certificatesOnly ? 'PRIVATE ADMIN AREA' : 'DOCUMENT CONTROL'}</div><h1>{certificatesOnly ? 'Certificates' : 'Documents'}</h1><p>{certificatesOnly ? 'Private certificate storage and recipient records. Certificates never appear on the public portfolio.' : 'Upload PDFs and control whether public visitors can see the entire document or only its first page.'}</p></div><span className="status-pill"><LockKeyhole size={14}/> Private storage</span></div>
    <Notice type={notice.type}>{notice.text}</Notice>
    <form className="admin-panel upload-panel" onSubmit={upload}><div className="panel-heading"><div><h2><FilePlus2 size={18}/> Upload PDF</h2><p>Maximum 25 MB. The server creates a separate one-page preview PDF automatically.</p></div></div>
      <div className="form-grid"><label className="span-two">Document title<input name="title" required minLength="2" maxLength="250" value={form.title} onChange={updateField}/></label><label>Category<select name="category" value={certificatesOnly ? 'certificate' : form.category} disabled={certificatesOnly} onChange={updateField}>{categories.filter(([value]) => certificatesOnly ? value === 'certificate' : value !== 'certificate').map(([value,label]) => <option value={value} key={value}>{label}</option>)}</select></label><label>Year<input type="number" name="year" min="1900" max="2200" value={form.year} onChange={updateField}/></label><label className="span-two">Description<textarea name="description" rows="2" value={form.description} onChange={updateField}/></label><label className="span-two file-picker"><UploadCloud size={20}/><span>{file ? file.name : 'Choose a PDF file'}</span><small>PDF only · up to 25 MB</small><input type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] || null)}/></label>
      {!certificatesOnly && <><label>Public viewing mode<select name="accessMode" value={form.accessMode} onChange={updateField}><option value="preview">First page preview only</option><option value="full">Full PDF viewer</option></select></label><label className="checkbox-label align-end"><input type="checkbox" name="allowDownload" checked={form.allowDownload} onChange={updateField}/> Allow visitor download</label><label className="checkbox-label span-two"><input type="checkbox" name="isPublished" checked={form.isPublished} onChange={updateField}/> Publish on public portfolio</label></>}
      {certificatesOnly && <Notice type="info">Certificates are always private and are forced to unpublished by the backend.</Notice>}
      </div>
      <div className="form-actions"><button className="button button-dark" disabled={busy}>{busy ? 'Uploading and processing...' : 'Upload document'} <UploadCloud size={15}/></button></div>
    </form>
    <div className="admin-panel table-panel"><div className="panel-heading"><div><h2>{certificatesOnly ? 'Stored certificates' : 'Uploaded documents'}</h2><p>{documents.length} record(s)</p></div></div>
      {loading ? <Loading/> : documents.length ? <div className="table-scroll"><table><thead><tr><th>Document</th><th>Viewing</th><th>Download</th><th>Published</th><th>Actions</th></tr></thead><tbody>{documents.map((doc) => <tr key={doc._id}><td><strong>{doc.title}</strong><small>{doc.category} · {doc.year || 'No year'} · {doc.originalBytes ? `${(doc.originalBytes / 1024 / 1024).toFixed(2)} MB` : ''}</small></td><td>{certificatesOnly ? 'Private' : <select className="table-select" value={doc.accessMode} onChange={(event) => updateDoc(doc, { accessMode: event.target.value })}><option value="preview">First page only</option><option value="full">Full PDF</option></select>}</td><td>{certificatesOnly ? 'Admin only' : <input type="checkbox" checked={doc.allowDownload} disabled={doc.accessMode !== 'full'} onChange={(event) => updateDoc(doc, { allowDownload: event.target.checked })}/>}</td><td>{certificatesOnly ? 'Private' : <input type="checkbox" checked={doc.isPublished} onChange={(event) => updateDoc(doc, { isPublished: event.target.checked })}/>}</td><td><div className="row-actions"><button className="small-action" onClick={() => setPreviewId(doc._id)}><Eye size={14}/> View</button><button className="small-action" onClick={() => startEdit(doc)}>Edit details</button>{certificatesOnly && <a className="small-action" href={`${__APP_API_URL__ || 'http://localhost:5000/api'}/documents/admin/${doc._id}/download`} target="_blank" rel="noreferrer">Download</a>}<button className="small-action danger" onClick={() => remove(doc)}><Trash2 size={14}/> Delete</button></div></td></tr>)}</tbody></table></div> : <div className="empty-small">No {certificatesOnly ? 'certificates' : 'documents'} uploaded yet.</div>}
    </div>
    {editingDoc && <div className="modal-backdrop" onClick={() => setEditingDoc(null)}><form className="document-edit-modal" onSubmit={saveEdit} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><strong>Edit document details</strong><button type="button" className="icon-button" onClick={() => setEditingDoc(null)}>×</button></div><div className="form-grid"><label className="span-two">Title<input required minLength="2" value={editForm.title} onChange={(event) => setEditForm((old) => ({ ...old, title: event.target.value }))}/></label><label>Category<select value={editForm.category} disabled={certificatesOnly} onChange={(event) => setEditForm((old) => ({ ...old, category: event.target.value }))}>{categories.filter(([value]) => certificatesOnly ? value === 'certificate' : value !== 'certificate').map(([value,label]) => <option value={value} key={value}>{label}</option>)}</select></label><label>Year<input type="number" value={editForm.year} onChange={(event) => setEditForm((old) => ({ ...old, year: event.target.value }))}/></label><label className="span-two">Description<textarea rows="3" value={editForm.description} onChange={(event) => setEditForm((old) => ({ ...old, description: event.target.value }))}/></label><label className="span-two file-picker"><span>{replacementFile ? replacementFile.name : 'Optional: replace PDF file'}</span><small>PDF · up to 25 MB</small><input type="file" accept="application/pdf,.pdf" onChange={(event) => setReplacementFile(event.target.files?.[0] || null)}/></label></div><div className="form-actions"><button type="button" className="button button-outline" onClick={() => setEditingDoc(null)}>Cancel</button><button className="button button-dark" disabled={busy}>{busy ? 'Saving...' : 'Save changes'} <Save size={15}/></button></div></form></div>}
    {previewId && <div className="modal-backdrop" onClick={() => setPreviewId('')}><div className="pdf-modal" onClick={(event) => event.stopPropagation()}><div className="modal-heading"><strong>Admin document preview</strong><button className="icon-button" onClick={() => setPreviewId('')}>×</button></div><iframe title="Private admin PDF" src={`${__APP_API_URL__ || 'http://localhost:5000/api'}/documents/admin/${previewId}/view`}/></div></div>}
  </div>;
}
