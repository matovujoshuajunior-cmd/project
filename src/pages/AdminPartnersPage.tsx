import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { CATEGORIES, ZONES, paths } from '../lib/constants';
import { useAuth } from '../lib/auth';

type Partner = {
  id: string; name: string; tagline: string | null; description: string | null;
  whatsapp: string | null; email: string | null; website: string | null;
  logo_url: string | null;
  categories: string[]; zones: string[];
  active: boolean;
};

const EMPTY: Partner = {
  id: '', name: '', tagline: '', description: '', whatsapp: '', email: '', website: '', logo_url: '',
  categories: [], zones: [], active: true,
};

const inp: React.CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};
const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

export function AdminPartnersPage() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [list, setList] = useState<Partner[]>([]);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const { data, error } = await supabase.from('partner_agencies').select('*').order('created_at', { ascending: false });
    if (error) setErr(error.message); else setList((data as Partner[]) ?? []);
  }

  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  async function save() {
    if (!editing) return;
    setBusy(true); setErr(null);
    const payload = {
      name: editing.name, tagline: editing.tagline || null, description: editing.description || null,
      whatsapp: editing.whatsapp || null, email: editing.email || null,
      website: editing.website || null, logo_url: editing.logo_url || null,
      categories: editing.categories, zones: editing.zones, active: editing.active,
    };
    const op = editing.id
      ? supabase.from('partner_agencies').update(payload).eq('id', editing.id)
      : supabase.from('partner_agencies').insert(payload);
    const { error } = await op;
    setBusy(false);
    if (error) setErr(error.message); else { setEditing(null); load(); }
  }

  async function remove(p: Partner) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    const { error } = await supabase.from('partner_agencies').delete().eq('id', p.id);
    if (error) setErr(error.message); else load();
  }

  if (authLoading) return <p>Loading…</p>;
  if (!isAdmin) return <EmptyState title="Access denied" message="Admin only." action={<Button to={paths.home()}>Back</Button>} />;

  return (
    <>
      <SEO title="Partner agencies" description="Manage partners." path="/admin" noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 1000 }}>
          <h1>Partner agencies</h1>
          <p style={{ color: 'var(--fg-muted)' }}>Agencies you route business owners to for website builds.</p>

          {!editing && <Button onClick={() => setEditing({ ...EMPTY })}>+ New partner</Button>}

          {editing && (
            <div style={{ marginTop: 'var(--s-4)', background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
              <h3>{editing.id ? 'Edit' : 'New'} partner</h3>
              <div style={{ display: 'grid', gap: 'var(--s-3)' }}>
                <div>
                  <label style={label}>Name *</label>
                  <input style={inp} value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label style={label}>Tagline</label>
                  <input style={inp} value={editing.tagline ?? ''} onChange={e => setEditing({ ...editing, tagline: e.target.value })} />
                </div>
                <div>
                  <label style={label}>Description</label>
                  <textarea style={{ ...inp, minHeight: 80 }} value={editing.description ?? ''} onChange={e => setEditing({ ...editing, description: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--s-3)' }}>
                  <div><label style={label}>WhatsApp</label><input style={inp} value={editing.whatsapp ?? ''} onChange={e => setEditing({ ...editing, whatsapp: e.target.value })} /></div>
                  <div><label style={label}>Email</label><input style={inp} value={editing.email ?? ''} onChange={e => setEditing({ ...editing, email: e.target.value })} /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--s-3)' }}>
                  <div><label style={label}>Website</label><input style={inp} value={editing.website ?? ''} onChange={e => setEditing({ ...editing, website: e.target.value })} /></div>
                  <div><label style={label}>Logo URL</label><input style={inp} value={editing.logo_url ?? ''} onChange={e => setEditing({ ...editing, logo_url: e.target.value })} /></div>
                </div>
                <div>
                  <label style={label}>Categories (empty = all)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {CATEGORIES.map(c => {
                      const on = editing.categories.includes(c.slug);
                      return (
                        <button key={c.slug} type="button"
                          onClick={() => setEditing({ ...editing, categories: on ? editing.categories.filter(x => x !== c.slug) : [...editing.categories, c.slug] })}
                          style={{ padding: '6px 12px', borderRadius: 'var(--r-full)', fontFamily: 'inherit', fontSize: 'var(--fs-1)', fontWeight: 600, cursor: 'pointer', border: `1px solid ${on ? 'var(--brand)' : 'var(--border)'}`, background: on ? 'var(--brand)' : '#fff', color: on ? '#fff' : 'var(--fg)' }}>
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label style={label}>Zones (empty = all)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {ZONES.map(z => {
                      const on = editing.zones.includes(z.slug);
                      return (
                        <button key={z.slug} type="button"
                          onClick={() => setEditing({ ...editing, zones: on ? editing.zones.filter(x => x !== z.slug) : [...editing.zones, z.slug] })}
                          style={{ padding: '6px 12px', borderRadius: 'var(--r-full)', fontFamily: 'inherit', fontSize: 'var(--fs-1)', fontWeight: 600, cursor: 'pointer', border: `1px solid ${on ? 'var(--brand)' : 'var(--border)'}`, background: on ? 'var(--brand)' : '#fff', color: on ? '#fff' : 'var(--fg)' }}>
                          {z.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={editing.active} onChange={e => setEditing({ ...editing, active: e.target.checked })} />
                  <span>Active</span>
                </label>
                {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
                <div style={{ display: 'flex', gap: 'var(--s-2)' }}>
                  <Button onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
                  <Button variant="secondary" onClick={() => { setEditing(null); setErr(null); }}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {!editing && (
            <div style={{ marginTop: 'var(--s-4)', display: 'grid', gap: 'var(--s-2)' }}>
              {list.length === 0 && <EmptyState title="No partners yet" message="Add the first agency you route website builds to." />}
              {list.map(p => (
                <div key={p.id} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 'var(--s-3) var(--s-4)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--s-2)' }}>
                    <div>
                      <strong>{p.name}</strong>{' '}
                      {!p.active && <span style={{ color: 'var(--danger)', fontSize: 'var(--fs-1)' }}>(inactive)</span>}
                      {p.tagline && <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>{p.tagline}</div>}
                      <div style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)', marginTop: 4 }}>
                        {p.categories.length ? `Categories: ${p.categories.join(', ')}` : 'All categories'} •{' '}
                        {p.zones.length ? `Zones: ${p.zones.join(', ')}` : 'All zones'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--s-2)' }}>
                      <Button size="lg" variant="secondary" onClick={() => setEditing(p)} style={{ padding: '6px 12px', fontSize: 'var(--fs-1)' }}>Edit</Button>
                      <Button size="lg" variant="danger" onClick={() => remove(p)} style={{ padding: '6px 12px', fontSize: 'var(--fs-1)' }}>Delete</Button>
                    </div>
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
