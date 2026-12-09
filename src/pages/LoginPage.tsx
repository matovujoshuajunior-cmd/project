import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { paths } from '../lib/constants';

const inp: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};
const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

export function LoginPage() {
  const { signIn } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setBusy(true);
    const { error } = await signIn(email, password);
    setBusy(false);
    if (error) setErr(error);
    else nav(paths.dashboard());
  }

  return (
    <>
      <SEO title="Log in" description="Log in to manage your business listing." path="/login" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <h1>Log in</h1>
          <p style={{ color: 'var(--fg-muted)' }}>Manage your listing, update details, see leads.</p>
          <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>Email</label>
              <input style={inp} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <label style={label}>Password</label>
              <input style={inp} type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</Button>
          </form>
          <p style={{ marginTop: 'var(--s-3)', textAlign: 'center', fontSize: 'var(--fs-1)' }}>
            <Link to={paths.forgotPassword()}>Forgot password?</Link>
          </p>
          <p style={{ marginTop: 'var(--s-3)', textAlign: 'center' }}>
            No account? <Link to={paths.signup()}>Sign up</Link>
          </p>
        </div>
      </section>
    </>
  );
}
