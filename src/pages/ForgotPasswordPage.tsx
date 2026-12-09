import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { paths } from '../lib/constants';

const inp: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};
const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy]   = useState(false);
  const [msg, setMsg]     = useState<string | null>(null);
  const [err, setErr]     = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setMsg(null); setBusy(true);
    const { error } = await forgotPassword(email);
    setBusy(false);
    if (error) setErr(error);
    else setMsg('If an account exists for that email, we sent a reset link. Check your inbox (and spam).');
  }

  return (
    <>
      <SEO title="Forgot password" description="Reset your BSRC Directory password." path="/forgot-password" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <h1>Forgot password</h1>
          <p style={{ color: 'var(--fg-muted)' }}>Enter your email and we'll send a reset link.</p>
          <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>Email</label>
              <input style={inp} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            {msg && <p style={{ color: 'var(--success)' }}>{msg}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</Button>
          </form>
          <p style={{ marginTop: 'var(--s-4)', textAlign: 'center' }}>
            <Link to={paths.login()}>← Back to log in</Link>
          </p>
        </div>
      </section>
    </>
  );
}
