import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { SEO } from '../components/SEO';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { categoryBySlug, zoneBySlug, paths } from '../lib/constants';
import type { Business } from '../hooks/useBusinesses';

type Tab = 'pending' | 'live' | 'leads' | 'reports';

type LeadRow = {
  id: string;
  business_id: string;
  created_at: string;
  referrer: string | null;
  business?: { name: string; slug: string } | null;
};

type ReportRow = {
  id: string;
  business_id: string;
  reason: string;
  created_at: string;
  resolved: boolean;
  business?: { name: string; slug: string } | null;
};

const inp: React.CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};

export function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab]           = useState<Tab>('pending');
  const [pending, setPending]   = useState<Business[]>([]);
  const [live, setLive]         = useState<Business[]>([]);
  const [leads, setLeads]       = useState<LeadRow[]>([]);
  const [reports, setReports]   = useState<ReportRow[]>([]);
  const [busyId, setBusyId]     = useState<string | null>(null);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState<string | null>(null);
  const [search, setSearch]     = useState('');

  async function loadAll() {
    setLoading(true); setErr(null);
    const [p, l, ld, rp] = await Promise.all([
      supabase.from('businesses').select('*').eq('approved', false).order('created_at', { ascending: false }),
      supabase.from('businesses').select('*').eq('approved', true).order('created_at', { ascending: false }),
      supabase.from('lead_clicks')
        .select('id, business_id, created_at, referrer, business:businesses(name, slug)')
        .order('created_at', { ascending: false }).limit(200),
      supabase.from('reports')
        .select('id, business_id, reason, created_at, resolved, business:businesses(name, slug)')
        .order('created_at', { ascending: false }).limit(100),
    ]);
    if (p.error || l.error) setErr((p.error || l.error)!.message);
    setPending((p.data as Business[]) ?? []);
    setLive((l.data as Business[]) ?? []);
    setLeads((ld.data as unknown as LeadRow[]) ?? []);
    setReports((rp.data as unknown as ReportRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { if (isAdmin) loadAll(); }, [isAdmin]);

  async function approve(b: Business) {
    setBusyId(b.id);
    const { error } = await supabase.from('businesses').update({ approved: true }).eq('id', b.id);
    setBusyId(null);
    if (error) { alert(error.message); return; }
    setPending(prev => prev.filter(x => x.id !== b.id));
    loadAll();
  }

  async function reject(b: Business) {
    if (!confirm(`Delete listing "${b.name}"? This cannot be undone.`)) return;
    setBusyId(b.id);
    const { error } = await supabase.from('businesses').delete().eq('id', b.id);
    setBusyId(null);
    if (error) { alert(error.message); return; }
    setPending(prev => prev.filter(x => x.id !== b.id));
  }

  async function toggleVerified(b: Business) {
    setBusyId(b.id);
    const { error } = await supabase.from('businesses').update({ verified: !b.verified }).eq('id', b.id);
    setBusyId(null);
    if (error) { alert(error.message); return; }
    setLive(prev => prev.map(x => x.id === b.id ? { ...x, verified: !x.verified } : x));
  }

  async function toggleLive(b: Business) {
    if (!confirm(`Unpublish "${b.name}"? It will be hidden from the public site.`)) return;
    setBusyId(b.id);
    const { error } = await supabase.from('businesses').update({ approved: false }).eq('id', b.id);
    setBusyId(null);
    if (error) { alert(error.message); return; }
    loadAll();
  }

  async function resolveReport(r: ReportRow) {
    setBusyId(r.id);
    const { error } = await supabase.from('reports').update({ resolved: true }).eq('id', r.id);
    setBusyId(null);
    if (error) { alert(error.message); return; }
    setReports(prev => prev.map(x => x.id === r.id ? { ...x, resolved: true } : x));
  }

  if (authLoading) return <div className="container section"><p>Loading…</p></div>;

  if (!user) {
    return (
      <div className="container section">
        <EmptyState title="Please log in" message="Admin access requires an account." action={<Button to={paths.login()}>Log in</Button>} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container section">
        <EmptyState title="Access denied" message="Your account does not have admin privileges." action={<Button to={paths.home()}>Back to home</Button>} />
      </div>
    );
  }

  const now = Date.now();
  const last7 = leads.filter(l => now - new Date(l.created_at).getTime() < 7 * 24 * 60 * 60 * 1000).length;
  const leadsPerBiz: Record<string, { name: string; slug: string; count: number }> = {};
  leads.forEach(l => {
    const key = l.business_id;
    const meta = l.business ?? { name: 'Unknown', slug: '' };
    if (!leadsPerBiz[key]) leadsPerBiz[key] = { name: meta.name, slug: meta.slug, count: 0 };
    leadsPerBiz[key].count++;
  });
  const topBiz = Object.values(leadsPerBiz).sort((a, b) => b.count - a.count).slice(0, 5);

  const filteredLive = search
    ? live.filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || b.slug.includes(search.toLowerCase()))
    : live;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'pending', label: 'Pending', count: pending.length },
    { key: 'live',    label: 'Live',    count: live.length },
    { key: 'leads',   label: 'Leads',   count: leads.length },
    { key: 'reports', label: 'Reports', count: reports.filter(r => !r.resolved).length },
  ];

  return (
    <>
      <SEO title="Admin" description="Manage listings and leads." path="/admin" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 1100 }}>
          <h1 style={{ marginBottom: 'var(--s-2)' }}>Admin</h1>
          <p style={{ color: 'var(--fg-muted)', marginBottom: 'var(--s-5)' }}>
            Signed in as <strong>{user.email}</strong>
          </p>

          {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--s-3)', marginBottom: 'var(--s-5)' }}>
            <div style={{ background: 'var(--bg-alt)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
              <div style={{ fontSize: 'var(--fs-6)', fontWeight: 800 }}>{pending.length}</div>
              <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>Pending approval</div>
            </div>
            <div style={{ background: 'var(--bg-alt)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
              <div style={{ fontSize: 'var(--fs-6)', fontWeight: 800 }}>{live.length}</div>
              <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>Live listings</div>
            </div>
            <div style={{ background: 'var(--bg-alt)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
              <div style={{ fontSize: 'var(--fs-6)', fontWeight: 800 }}>{last7}</div>
              <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>Leads (7 days)</div>
            </div>
            <div style={{ background: 'var(--bg-alt)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
              <div style={{ fontSize: 'var(--fs-6)', fontWeight: 800 }}>{reports.filter(r => !r.resolved).length}</div>
              <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>Open reports</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--s-2)', marginBottom: 'var(--s-4)', flexWrap: 'wrap' }}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                style={{
                  padding: '10px 16px', borderRadius: 'var(--r-md)', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 'var(--fs-2)', fontWeight: 700,
                  background: tab === t.key ? 'var(--brand)' : '#fff',
                  color: tab === t.key ? 'var(--brand-fg)' : 'var(--fg)',
                  border: '1px solid ' + (tab === t.key ? 'var(--brand)' : 'var(--border)'),
                }}>
                {t.label} <span style={{ opacity: 0.7, marginLeft: 4 }}>({t.count})</span>
              </button>
            ))}
          </div>

          {loading && <p>Loading…</p>}

          {!loading && tab === 'pending' && (
            pending.length === 0
              ? <EmptyState title="Nothing pending" message="No new submissions waiting for review." />
              : <div style={{ display: 'grid', gap: 'var(--s-3)' }}>
                  {pending.map(b => (
                    <div key={b.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--s-3)' }}>
                        <div>
                          <h3 style={{ margin: 0 }}>{b.name}</h3>
                          <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)', marginTop: 4 }}>
                            {categoryBySlug(b.category_slug)?.label} • {zoneBySlug(b.zone_slug)?.label} • {b.whatsapp}
                          </div>
                          {b.description && <p style={{ margin: '8px 0 0', color: 'var(--fg-muted)' }}>{b.description}</p>}
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--s-2)', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                          <Button onClick={() => approve(b)} disabled={busyId === b.id}>
                            {busyId === b.id ? '…' : '✓ Approve'}
                          </Button>
                          <Button variant="danger" onClick={() => reject(b)} disabled={busyId === b.id}>Delete</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
          )}

          {!loading && tab === 'live' && (
            <>
              <input style={inp} placeholder="Search live listings…" value={search} onChange={e => setSearch(e.target.value)} />
              <div style={{ marginTop: 'var(--s-3)', display: 'grid', gap: 'var(--s-2)' }}>
                {filteredLive.length === 0 && <EmptyState title="No live listings" message="Approve pending listings to publish them." />}
                {filteredLive.map(b => (
                  <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 'var(--s-3) var(--s-4)', flexWrap: 'wrap', gap: 'var(--s-3)' }}>
                    <div>
                      <strong>{b.name}</strong>
                      <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
                        {categoryBySlug(b.category_slug)?.label} • {zoneBySlug(b.zone_slug)?.label}
                        {' '}<a href={paths.business(b.slug)} target="_blank" rel="noreferrer" style={{ marginLeft: 6 }}>open ↗</a>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
                      {b.verified && <Badge tone="success">Verified</Badge>}
                      <Button variant="secondary" onClick={() => toggleVerified(b)} disabled={busyId === b.id} style={{ padding: '6px 12px', fontSize: 'var(--fs-1)' }}>
                        {b.verified ? 'Unverify' : 'Verify'}
                      </Button>
                      <Button variant="danger" onClick={() => toggleLive(b)} disabled={busyId === b.id} style={{ padding: '6px 12px', fontSize: 'var(--fs-1)' }}>
                        Unpublish
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && tab === 'leads' && (
            <>
              <h2 style={{ fontSize: 'var(--fs-4)' }}>Top businesses by leads</h2>
              {topBiz.length === 0 ? <p style={{ color: 'var(--fg-muted)' }}>No leads recorded yet.</p> : (
                <div style={{ display: 'grid', gap: 'var(--s-2)', marginBottom: 'var(--s-6)' }}>
                  {topBiz.map((b, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--s-3)', background: 'var(--bg-alt)', borderRadius: 'var(--r-md)' }}>
                      <span><strong>{b.name}</strong></span>
                      <span style={{ fontWeight: 700 }}>{b.count}</span>
                    </div>
                  ))}
                </div>
              )}
              <h2 style={{ fontSize: 'var(--fs-4)' }}>Recent leads</h2>
              <div style={{ display: 'grid', gap: 'var(--s-2)' }}>
                {leads.slice(0, 50).map(l => (
                  <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--s-2) var(--s-3)', background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', fontSize: 'var(--fs-1)' }}>
                    <span>{l.business?.name ?? l.business_id.slice(0, 8)}</span>
                    <span style={{ color: 'var(--fg-muted)' }}>{new Date(l.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && tab === 'reports' && (
            <div style={{ display: 'grid', gap: 'var(--s-2)' }}>
              {reports.length === 0 && <EmptyState title="No reports" message="Nobody has reported a listing yet." />}
              {reports.map(r => (
                <div key={r.id} style={{ padding: 'var(--s-3)', background: r.resolved ? 'var(--bg-alt)' : '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', opacity: r.resolved ? 0.6 : 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <strong>{r.business?.name ?? r.business_id.slice(0, 8)}</strong>
                      <p style={{ margin: '4px 0 0', color: 'var(--fg-muted)', fontSize: 'var(--fs-2)' }}>{r.reason}</p>
                      <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)', marginTop: 4 }}>{new Date(r.created_at).toLocaleString()}</div>
                    </div>
                    {!r.resolved && <Button onClick={() => resolveReport(r)} disabled={busyId === r.id}>Mark resolved</Button>}
                    {r.resolved && <Badge tone="success">Resolved</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
