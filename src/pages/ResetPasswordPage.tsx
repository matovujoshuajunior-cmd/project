import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { paths } from '../lib/constants';

const inp: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};
const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

export function ResetPasswordPage() {
  const { updatePassword, session } = useAuth();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [busy, setBusy]         = useState(false);
  const [err, setErr]           = useState<string | null>(null);
  const [msg, setMsg]           = useState<string | null>(null);
  const [ready, setReady]       = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setMsg(null);
    if (password.length < 6) { setErr('Password must be at least 6 characters.'); return; }
    if (password !== confirm) { setErr('Passwords do not match.'); return; }
    setBusy(true);
    const { error } = await updatePassword(password);
    setBusy(false);
    if (error) setErr(error);
    else {
      setMsg('Password updated. Redirecting to dashboard…');
      setTimeout(() => nav(paths.dashboard()), 1200);
    }
  }

  if (ready && !session) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <h1>Link expired</h1>
          <p style={{ color: 'var(--fg-muted)' }}>This reset link is invalid or has expired. Request a fresh one.</p>
          <Button to={paths.forgotPassword()}>Request new link</Button>
        </div>
      </section>
    );
  }

  return (
    <>
      <SEO title="Reset password" description="Choose a new password." path="/reset-password" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <h1>Set a new password</h1>
          <p style={{ color: 'var(--fg-muted)' }}>At least 6 characters.</p>
          <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>New password</label>
              <input style={inp} type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            <div>
              <label style={label}>Confirm password</label>
              <input style={inp} type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={6} />
            </div>
            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            {msg && <p style={{ color: 'var(--success)' }}>{msg}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</Button>
          </form>
        </div>
      </section>
    </>
  );
}
