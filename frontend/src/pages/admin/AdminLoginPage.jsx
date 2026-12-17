import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Notice from '../../components/Notice';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { admin, loading } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && admin) navigate('/faculty-dashboard', { replace: true }); }, [admin, loading, navigate]);

  const onGoogleSuccess = async (response) => {
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/auth/google', { credential: response.credential });
      navigate(data.next === 'setup-2fa' ? '/faculty-access/setup-2fa' : '/faculty-access/verify-2fa', { replace: true });
    } catch (requestError) { setError(apiMessage(requestError)); }
    finally { setBusy(false); }
  };

  return <div className="auth-page"><div className="auth-card"><Link to="/" className="auth-back"><ArrowLeft size={15}/> Back to portfolio</Link><div className="auth-emblem"><ShieldCheck size={27}/></div><div className="eyebrow">PRIVATE FACULTY ACCESS</div><h1>Welcome back.</h1><p className="auth-subtitle">Sign in with the authorized Google account to manage the research portfolio.</p><Notice type="error">{error}</Notice><div className="google-login-wrap">{!__GOOGLE_CLIENT_ID__ ? <Notice type="warning">Set REACT_APP_GOOGLE_CLIENT_ID in frontend/.env before using Google sign-in.</Notice> : busy ? <span className="muted-copy">Verifying Google account...</span> : <GoogleLogin onSuccess={onGoogleSuccess} onError={() => setError('Google sign-in was cancelled or failed.')} useOneTap={false} theme="outline" size="large" shape="rectangular" text="continue_with" width="320"/>}</div><div className="auth-security"><Smartphone size={17}/><span>Two-factor authentication is required after Google sign-in.</span></div><div className="auth-footnote">Access is restricted to the administrator account configured by the site owner.</div></div></div>;
}
