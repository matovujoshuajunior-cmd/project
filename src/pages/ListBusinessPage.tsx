import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { CATEGORIES, ZONES, SITE, isWebUrl, normalizeUrl } from '../lib/constants';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function ListBusinessPage() {
  const { user } = useAuth();
  const [name, setName]               = useState('');
  const [category, setCategory]       = useState('');
  const [zone, setZone]               = useState('');
  const [whatsapp, setWhatsapp]       = useState('');
  const [website, setWebsite]         = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy]               = useState(false);
  const [done, setDone]               = useState(false);
  const [err, setErr]                 = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!name || !category || !zone || !whatsapp) {
      setErr('Please fill in all required fields.'); return;
    }
    if (!isWebUrl(website)) {
      setErr('Please provide a valid website URL (https://...).'); return;
    }
    setBusy(true);
    const slug = `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
    const { error } = await supabase.from('businesses').insert({
      slug, name, category_slug: category, zone_slug: zone,
      whatsapp,
      website: normalizeUrl(website),
      description: description || null,
      approved: false, verified: false,
      source: 'self_signup',
      owner_id: user?.id ?? null,
    });
    setBusy(false);
    if (error) setErr(error.message); else setDone(true);
  }

  const input: React.CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
    border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
  };
  const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

  const HELP_WA_LINK = `https://wa.me/256700000000?text=${encodeURIComponent(
    "Hi BSRC — I want to list my business but I don't have a website yet. Can you build one for me?"
  )}`;

  if (done) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 560, textAlign: 'center' }}>
          <div style={{ fontSize: 56 }}>✅</div>
          <h1>Thanks — we got it.</h1>
          <p style={{ color: 'var(--fg-muted)' }}>
            Your listing is under review. We approve new businesses within 24 hours. You'll get a WhatsApp message when it's live.
          </p>
          <Button to="/">Back to home</Button>
        </div>
      </section>
    );
  }

  return (
    <>
      <SEO title="List your business" description={`Add your service business to ${SITE.name}. Free listing, requires a website.`} path="/list-business" />
      <section className="section">
        <div className="container" style={{ maxWidth: 560 }}>
          <h1>List your business</h1>
          <p style={{ color: 'var(--fg-muted)' }}>Free. Reviewed within 24h. Visitors contact you directly by WhatsApp or on your website.</p>

          <div style={{
            margin: 'var(--s-4) 0', padding: 'var(--s-4)',
            background: 'var(--brand-soft)', borderRadius: 'var(--r-md)',
            border: '1px solid var(--brand)',
          }}>
            <strong>Don't have a website yet?</strong>
            <p style={{ margin: '4px 0 var(--s-3)', fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
              A website is required. We can build a simple one for you — starts at UGX 150,000.
            </p>
            <Button href={HELP_WA_LINK} variant="secondary">💬 Chat with BSRC on WhatsApp</Button>
          </div>

          <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
            <div>
              <label style={label}>Business name *</label>
              <input style={input} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ssemakula Movers" required />
            </div>
            <div>
              <label style={label}>Category *</label>
              <select style={input} value={category} onChange={e => setCategory(e.target.value)} required>
                <option value="">Choose…</option>
                {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>Zone *</label>
              <select style={input} value={zone} onChange={e => setZone(e.target.value)} required>
                <option value="">Choose…</option>
                {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>WhatsApp number *</label>
              <input style={input} value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+256 7XX XXX XXX" required />
            </div>
            <div>
              <label style={label}>Website URL *</label>
              <input style={input} value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://yourbusiness.com" required />
            </div>
            <div>
              <label style={label}>Short description (optional)</label>
              <textarea style={{ ...input, minHeight: 90 }} value={description} onChange={e => setDescription(e.target.value)} maxLength={280} />
            </div>
            {err && <p style={{ color: 'var(--danger)' }}>{err}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? 'Submitting…' : 'Submit for review'}</Button>
          </form>
        </div>
      </section>
    </>
  );
}
