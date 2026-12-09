import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { CATEGORIES, ZONES, paths, isWebUrl, normalizeUrl } from '../lib/constants';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import type { Business } from '../hooks/useBusinesses';

const inp: React.CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 'var(--r-md)',
  border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
};
const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function EditBusinessPage() {
  const { businessSlug } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [biz, setBiz] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !businessSlug) return;
    (async () => {
      const { data } = await supabase
        .from('businesses').select('*')
        .eq('slug', businessSlug).eq('owner_id', user.id).maybeSingle();
      setBiz(data as Business | null);
      setLoading(false);
    })();
  }, [user, businessSlug]);

  function update<K extends keyof Business>(key: K, value: Business[K]) {
    setBiz(prev => prev ? { ...prev, [key]: value } : prev);
  }

  async function save() {
    if (!biz) return;
    if (biz.website && !isWebUrl(biz.website)) {
      setErr('Website URL looks invalid.'); return;
    }
    setSaving(true); setErr(null); setMsg(null);
    const { error } = await supabase.from('businesses').update({
      name: biz.name,
      tagline: biz.tagline,
      description: biz.description,
      category_slug: biz.category_slug,
      zone_slug: biz.zone_slug,
      whatsapp: biz.whatsapp,
      phone_secondary: biz.phone_secondary,
      email: biz.email,
      address: biz.address,
      hours: biz.hours,
      gallery_urls: biz.gallery_urls,
      years_experience: biz.years_experience,
      website: biz.website ? normalizeUrl(biz.website) : null,
      logo_url: biz.logo_url || null,
      social_youtube: biz.social_youtube || null,
      social_facebook: biz.social_facebook || null,
      social_instagram: biz.social_instagram || null,
      social_tiktok: biz.social_tiktok || null,
    }).eq('id', biz.id).eq('owner_id', user!.id);
    setSaving(false);
    if (error) setErr(error.message);
    else setMsg('Saved.');
  }

  if (loading) return <div className="container section"><p>Loading…</p></div>;
  if (!biz) return <div className="container section"><p>Listing not found or you don't own it.</p></div>;

  return (
    <>
      <SEO title={`Edit ${biz.name}`} description="Edit your business listing." path={paths.editBiz(biz.slug)} noindex />
      <section className="section">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1>Edit listing</h1>

          <div style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>Business name</label>
              <input style={inp} value={biz.name} onChange={e => update('name', e.target.value)} />
            </div>
            <div>
              <label style={label}>Tagline</label>
              <input style={inp} value={biz.tagline ?? ''} onChange={e => update('tagline', e.target.value)} placeholder="Fast, careful house moves across Kampala" />
            </div>
            <div>
              <label style={label}>Description</label>
              <textarea style={{ ...inp, minHeight: 100 }} value={biz.description ?? ''} onChange={e => update('description', e.target.value)} maxLength={800} />
            </div>

            <div style={{ display: 'grid', gap: 'var(--s-4)', gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label style={label}>Category</label>
                <select style={inp} value={biz.category_slug} onChange={e => update('category_slug', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label style={label}>Primary zone</label>
                <select style={inp} value={biz.zone_slug} onChange={e => update('zone_slug', e.target.value)}>
                  {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 'var(--s-4)', gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label style={label}>WhatsApp</label>
                <input style={inp} value={biz.whatsapp} onChange={e => update('whatsapp', e.target.value)} />
              </div>
              <div>
                <label style={label}>Phone (optional)</label>
                <input style={inp} value={biz.phone_secondary ?? ''} onChange={e => update('phone_secondary', e.target.value)} />
              </div>
            </div>

            <div>
              <label style={label}>Website URL *</label>
              <input style={inp} value={biz.website ?? ''} onChange={e => update('website', e.target.value)} placeholder="https://yourbusiness.com" />
              {biz.website && !isWebUrl(biz.website) && (
                <p style={{ color: 'var(--danger)', fontSize: 'var(--fs-1)', marginTop: 4 }}>Not a valid URL</p>
              )}
            </div>

            <div>
              <label style={label}>Logo URL (optional)</label>
              <input style={inp} value={biz.logo_url ?? ''} onChange={e => update('logo_url', e.target.value)} placeholder="https://...image.png" />
              <p style={{ color: 'var(--fg-muted)', fontSize: 'var(--fs-1)', marginTop: 4 }}>
                Paste the direct URL of your logo. If blank, we show your initial.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 'var(--s-4)', gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label style={label}>Email (optional)</label>
                <input style={inp} type="email" value={biz.email ?? ''} onChange={e => update('email', e.target.value)} />
              </div>
              <div>
                <label style={label}>Years of experience</label>
                <input style={inp} type="number" min={0} value={biz.years_experience ?? 0} onChange={e => update('years_experience', Number(e.target.value))} />
              </div>
            </div>

            <div>
              <label style={label}>Address / landmark</label>
              <input style={inp} value={biz.address ?? ''} onChange={e => update('address', e.target.value)} placeholder="e.g. Kisaasi, near Kyanja roundabout" />
            </div>

            <div>
              <label style={label}>Social links (optional)</label>
              <div style={{ display: 'grid', gap: 8 }}>
                <input style={inp} value={biz.social_youtube ?? ''}   onChange={e => update('social_youtube', e.target.value)}   placeholder="YouTube channel URL" />
                <input style={inp} value={biz.social_facebook ?? ''}  onChange={e => update('social_facebook', e.target.value)}  placeholder="Facebook page URL" />
                <input style={inp} value={biz.social_instagram ?? ''} onChange={e => update('social_instagram', e.target.value)} placeholder="Instagram URL" />
                <input style={inp} value={biz.social_tiktok ?? ''}    onChange={e => update('social_tiktok', e.target.value)}    placeholder="TikTok URL" />
              </div>
            </div>

            <div>
              <label style={label}>Opening hours</label>
              <div style={{ display: 'grid', gap: 6 }}>
                {DAYS.map(d => (
                  <div key={d} style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: 8, alignItems: 'center' }}>
                    <span style={{ textTransform: 'capitalize' }}>{d}</span>
                    <input
                      style={inp}
                      placeholder="08:00-18:00 or Closed"
                      value={biz.hours?.[d] ?? ''}
                      onChange={e => update('hours', { ...(biz.hours ?? {}), [d]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label style={label}>Photo URLs (one per line)</label>
              <textarea
                style={{ ...inp, minHeight: 80 }}
                placeholder="https://...jpg"
                value={(biz.gallery_urls ?? []).join('\n')}
                onChange={e => update('gallery_urls', e.target.value.split('\n').map(s => s.trim()).filter(Boolean))}
              />
            </div>

            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            {msg && <p style={{ color: 'var(--success)' }}>{msg}</p>}

            <div style={{ display: 'flex', gap: 'var(--s-2)' }}>
              <Button onClick={save} disabled={saving} size="lg">{saving ? 'Saving…' : 'Save changes'}</Button>
              <Button variant="secondary" onClick={() => nav(paths.dashboard())}>Back</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
