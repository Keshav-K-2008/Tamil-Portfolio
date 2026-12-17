import { useEffect, useRef, useState } from 'react';
import { Check, Copy, KeyRound, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Notice from '../../components/Notice';

export default function TwoFactorSetupPage() {
  const navigate = useNavigate();
  const { refresh, admin } = useAuth();
  const [setup, setSetup] = useState(null);
  const [token, setToken] = useState('');
  const [codes, setCodes] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const setupStarted = useRef(false);

  useEffect(() => {
    if (setupStarted.current) return;
    setupStarted.current = true;
    api.post('/auth/2fa/setup').then(({ data }) => setSetup(data)).catch((requestError) => setError(apiMessage(requestError)));
  }, []);
  useEffect(() => {
    if (admin && codes.length === 0) navigate('/faculty-dashboard', { replace: true });
  }, [admin, codes.length, navigate]);

  const confirm = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { data } = await api.post('/auth/2fa/setup/confirm', { token });
      setCodes(data.recoveryCodes || []);
      await refresh();
    } catch (requestError) { setError(apiMessage(requestError)); }
    finally { setBusy(false); }
  };

  const copyCodes = async () => { await navigator.clipboard.writeText(codes.join('\n')); setCopied(true); };
  if (codes.length) return <div className="auth-page"><div className="auth-card auth-card-wide"><div className="auth-emblem success-emblem"><Check size={27}/></div><div className="eyebrow">2FA ENABLED</div><h1>Save your recovery codes.</h1><p className="auth-subtitle">These codes are displayed once. Each code can be used one time if the authenticator app is unavailable.</p><div className="recovery-grid">{codes.map((code) => <code key={code}>{code}</code>)}</div><button className="button button-outline full-width" onClick={copyCodes}><Copy size={16}/>{copied ? 'Copied' : 'Copy recovery codes'}</button><button className="button button-dark full-width" onClick={() => navigate('/faculty-dashboard')}>Continue to dashboard</button><Notice type="warning">Store these codes somewhere private. Do not share them.</Notice></div></div>;

  return <div className="auth-page"><div className="auth-card auth-card-wide"><Link to="/faculty-access" className="auth-back">Back to faculty sign-in</Link><div className="auth-emblem"><KeyRound size={27}/></div><div className="eyebrow">FIRST-TIME SECURITY SETUP</div><h1>Enable two-factor authentication.</h1><p className="auth-subtitle">Scan this QR code with Google Authenticator, Microsoft Authenticator or another TOTP app.</p><Notice type="error">{error}</Notice>{setup ? <><div className="qr-wrap"><img src={setup.qrCodeDataUrl} alt="Authenticator QR code"/></div><div className="manual-key"><small>Can't scan? Enter this key manually</small><code>{setup.manualKey}</code></div><form onSubmit={confirm} className="auth-form"><label>6-digit verification code<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" value={token} onChange={(event) => setToken(event.target.value.replace(/\D/g, ''))} required/></label><button className="button button-dark full-width" disabled={busy || token.length !== 6}>{busy ? 'Verifying...' : 'Verify and enable 2FA'} <ShieldCheck size={16}/></button></form></> : <div className="muted-copy">Preparing secure authenticator setup...</div>}</div></div>;
}
