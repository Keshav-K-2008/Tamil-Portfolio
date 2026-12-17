import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { apiMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Notice from '../../components/Notice';

export default function TwoFactorVerifyPage() {
  const navigate = useNavigate();
  const { refresh, admin } = useAuth();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  useEffect(() => { if (admin) navigate('/faculty-dashboard', { replace: true }); }, [admin, navigate]);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.post('/auth/2fa/verify', { token }); await refresh(); navigate('/faculty-dashboard', { replace: true }); }
    catch (requestError) { setError(apiMessage(requestError)); }
    finally { setBusy(false); }
  };
  return <div className="auth-page"><div className="auth-card"><div className="auth-emblem"><ShieldCheck size={27}/></div><div className="eyebrow">SECURITY CHECK</div><h1>Verify it's you.</h1><p className="auth-subtitle">{recoveryMode ? 'Enter one of your unused recovery codes.' : 'Enter the current six-digit code from your authenticator app.'}</p><Notice type="error">{error}</Notice><form className="auth-form" onSubmit={submit}><label>{recoveryMode ? 'Recovery code' : '6-digit authenticator code'}<input autoFocus autoComplete="one-time-code" inputMode={recoveryMode ? 'text' : 'numeric'} maxLength={recoveryMode ? 20 : 6} value={token} onChange={(event) => setToken(recoveryMode ? event.target.value.toUpperCase() : event.target.value.replace(/\D/g, ''))} required/></label><button className="button button-dark full-width" disabled={busy || !token.trim()}>{busy ? 'Verifying...' : 'Verify and continue'} <KeyRound size={16}/></button></form><button className="link-button" onClick={() => { setRecoveryMode((value) => !value); setToken(''); setError(''); }}>{recoveryMode ? 'Use authenticator app instead' : 'Use a recovery code'}</button><button className="link-button muted-link" onClick={() => navigate('/faculty-access')}>Back to sign in</button></div></div>;
}
