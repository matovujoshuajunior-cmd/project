import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useMyBusinesses } from '../hooks/useMyBusiness';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { paths, categoryBySlug } from '../lib/constants';

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const { data, loading } = useMyBusinesses();
  const nav = useNavigate();

  if (!user) {
    return (
      <div className="container section">
        <EmptyState title="Please log in" message="You need an account to view the dashboard." action={<Button to={paths.login()}>Log in</Button>} />
      </div>
    );
  }

  return (
    <>
      <SEO title="Dashboard" description="Manage your listings" path="/dashboard" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--s-3)' }}>
            <div>
              <h1 style={{ margin: 0 }}>Dashboard</h1>
              <p style={{ color: 'var(--fg-muted)', margin: '4px 0 0' }}>Signed in as {user.email}</p>
            </div>
            <Button variant="secondary" onClick={async () => { await signOut(); nav(paths.home()); }}>Log out</Button>
          </div>

          <div style={{ display: 'flex', gap: 'var(--s-3)', marginTop: 'var(--s-5)', flexWrap: 'wrap' }}>
            <Button to={paths.listBiz()}>+ Add a business</Button>
          </div>

          <div style={{ marginTop: 'var(--s-6)' }}>
            <h2>Your listings</h2>
            {loading && <p>Loading…</p>}
            {!loading && data.length === 0 && (
              <EmptyState
                title="No listings yet"
                message="Add your first business and it will appear here after review."
                action={<Button to={paths.listBiz()}>Add a business</Button>}
              />
            )}
            {data.length > 0 && (
              <div style={{ display: 'grid', gap: 'var(--s-3)' }}>
                {data.map(b => (
                  <div key={b.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    flexWrap: 'wrap', gap: 'var(--s-3)',
                    border: '1px solid var(--border)', borderRadius: 'var(--r-md)',
                    padding: 'var(--s-4)', background: '#fff',
                  }}>
                    <div>
                      <strong>{b.name}</strong>
                      <div style={{ color: 'var(--fg-muted)', fontSize: 'var(--fs-1)' }}>
                        {categoryBySlug(b.category_slug)?.label ?? b.category_slug}
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                        {b.approved ? <Badge tone="success">Live</Badge> : <Badge tone="warning">Pending review</Badge>}
                        {b.verified && <Badge tone="brand">Verified</Badge>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--s-2)' }}>
                      <Button variant="secondary" to={paths.editBiz(b.slug)}>Edit</Button>
                      {b.approved && <Button to={paths.business(b.slug)}>View</Button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
