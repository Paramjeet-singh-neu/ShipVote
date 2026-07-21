import { useState } from 'react';
import { useAuth } from './lib/auth.jsx';

const fieldStyle = {
  width: '100%',
  marginBottom: 10,
  padding: 10,
  borderRadius: 'var(--border-radius-md)',
  border: '1px solid var(--color-border-secondary)',
  background: 'var(--color-background-secondary)',
  color: 'var(--color-text-primary)',
  fontSize: 14,
};

export default function AuthScreen() {
  const { signIn, signUp, error, setError, configured } = useAuth();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setInfo('');
    setError('');
    try {
      if (mode === 'signin') {
        await signIn({ email, password });
      } else {
        await signUp({ email, password, displayName: displayName.trim() || email.split('@')[0] });
        setInfo('Welcome aboard — you are signed in.');
      }
    } catch (err) {
      if (err.code === 'EMAIL_CONFIRM_REQUIRED') {
        setMode('signin');
        setInfo(err.message);
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setBusy(false);
    }
  };

  if (!configured) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--color-background-primary)' }}>
        <div style={{ maxWidth: 420, width: '100%', padding: 24, borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--color-border-secondary)' }}>
          <h1 style={{ marginTop: 0 }}>ShipVote needs Supabase</h1>
          <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'linear-gradient(160deg, #EEEDFE 0%, var(--color-background-primary) 55%)' }}>
      <div style={{ width: '100%', maxWidth: 420, padding: 24, borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--color-border-secondary)', background: 'var(--color-background-primary)' }}>
        <div style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>ShipVote</div>
        <p style={{ marginTop: 0, color: 'var(--color-text-secondary)', fontSize: 13, lineHeight: 1.5 }}>
          Shared cohort PM — sign up, create projects, assign tasks, and keep the crew shipping together.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['signin', 'signup'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(''); setInfo(''); }}
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: 'var(--border-radius-md)',
                border: mode === m ? '2px solid #7F77DD' : '1px solid var(--color-border-secondary)',
                background: mode === m ? '#EEEDFE' : 'transparent',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {m === 'signin' ? 'Sign in' : 'Sign up'}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display name"
              style={fieldStyle}
            />
          )}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={fieldStyle} />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars)" style={fieldStyle} />
          <button
            type="submit"
            disabled={busy}
            style={{ width: '100%', padding: 12, border: 'none', borderRadius: 'var(--border-radius-md)', background: '#7F77DD', color: '#fff', fontWeight: 700, cursor: busy ? 'wait' : 'pointer', opacity: busy ? 0.7 : 1 }}
          >
            {busy ? 'Working…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {(error || info) && (
          <p style={{ marginBottom: 0, marginTop: 12, fontSize: 13, color: error ? '#D85A30' : '#27500A', lineHeight: 1.45 }}>
            {error || info}
          </p>
        )}
      </div>
    </div>
  );
}
