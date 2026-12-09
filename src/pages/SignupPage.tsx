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

export function SignupPage() {
  const { signUp } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setInfo(null); setBusy(true);
    const { error } = await signUp(email, password);
    setBusy(false);
    if (error) setErr(error);
    else {
      setInfo('Account created. If email confirmation is on, check your inbox — then log in.');
      setTimeout(() => nav(paths.login()), 1500);
    }
  }

  return (
    <>
      <SEO title="Create an account" description="Create a free account to manage your business listing." path="/signup" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <h1>Create your account</h1>
          <p style={{ color: 'var(--fg-muted)' }}>Free. Lets you manage your listing and see who's clicking.</p>
          <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>Email</label>
              <input style={inp} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <label style={label}>Password (min 6 chars)</label>
              <input style={inp} type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            {info && <p style={{ color: 'var(--success)' }}>{info}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
          </form>
          <p style={{ marginTop: 'var(--s-4)', textAlign: 'center' }}>
            Already have one? <Link to={paths.login()}>Log in</Link>
          </p>
        </div>
      </section>
    </>
  );
}
