import { useState } from 'react';
import { Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import api, { apiMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Notice from '../../components/Notice';

export default function SecurityPage() {
  const { admin } = useAuth();
  const [codes, setCodes] = useState([]);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const regenerate = async () => { if (!window.confirm('Regenerate recovery codes? Previously generated codes will stop working.')) return; setBusy(true); try { const { data } = await api.post('/auth/2fa/recovery-codes'); setCodes(data.recoveryCodes); setNotice({ type: 'success', text: 'New recovery codes generated. Save them now; they are shown only once.' }); } catch (error) { setNotice({ type: 'error', text: apiMessage(error) }); } finally { setBusy(false); } };
  return <div className="admin-page"><div className="admin-page-heading"><div><div className="eyebrow">ACCOUNT PROTECTION</div><h1>Security</h1><p>Review administrator sign-in and recovery settings.</p></div></div><div className="security-card"><div className="security-icon"><ShieldCheck size={24}/></div><div><h2>Google sign-in + TOTP 2FA</h2><p>Administrator account: <strong>{admin?.email}</strong></p><span className="table-status published">Two-factor authentication enabled</span></div></div><div className="admin-panel"><div className="panel-heading"><div><h2>Recovery codes</h2><p>Generate a replacement set if the faculty member has lost or used their recovery codes.</p></div></div><Notice type={notice.type}>{notice.text}</Notice><button className="button button-outline" onClick={regenerate} disabled={busy}><RefreshCw size={15}/>{busy ? 'Generating...' : 'Regenerate recovery codes'}</button>{codes.length > 0 && <><div className="recovery-grid recovery-grid-admin">{codes.map((code) => <code key={code}>{code}</code>)}</div><button className="small-action" onClick={() => navigator.clipboard.writeText(codes.join('\n'))}><Copy size={14}/> Copy codes</button></>}</div></div>;
}
