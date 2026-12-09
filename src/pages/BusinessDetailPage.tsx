import { useParams, Link } from 'react-router-dom';
import { useBusiness } from '../hooks/useBusiness';
import { SEO } from '../components/SEO';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { SocialLinks } from '../components/SocialLinks';
import { supabase } from '../lib/supabase';
import { categoryBySlug, zoneBySlug, paths, SITE, isWebUrl, normalizeUrl } from '../lib/constants';

const DAY_LABEL: Record<string, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};

export function BusinessDetailPage() {
  const { businessSlug } = useParams();
  const { data: biz, loading } = useBusiness(businessSlug);

  if (loading) return <div className="container section"><p>Loading…</p></div>;
  if (!biz) return (
    <div className="container section">
      <EmptyState title="Business not found" message="It may have been removed or not yet approved." action={<Button to={paths.services()}>Browse services</Button>} />
    </div>
  );

  const cat = categoryBySlug(biz.category_slug);
  const zone = zoneBySlug(biz.zone_slug);
  const gallery = biz.gallery_urls ?? [];
  const hours = biz.hours ?? {};

  async function trackAndOpen() {
    await supabase.from('lead_clicks').insert({ business_id: biz!.id, referrer: `${document.referrer || 'direct'}::whatsapp` });
    const msg = SITE.whatsappPrefix.replace('%NAME%', biz!.name);
    const num = biz!.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  async function openWebsite() {
    if (!isWebUrl(biz!.website)) return;
    await supabase.from('lead_clicks').insert({ business_id: biz!.id, referrer: `${document.referrer || 'direct'}::website` });
    window.open(normalizeUrl(biz!.website!), '_blank', 'noopener');
  }

  async function report() {
    const reason = window.prompt('What is the issue with this listing?');
    if (!reason) return;
    await supabase.from('reports').insert({ business_id: biz!.id, reason });
    alert('Thanks — our team will review this.');
  }

  return (
    <>
      <SEO
        title={`${biz.name} — ${cat?.label ?? biz.category_slug} in ${zone?.label ?? 'Kampala'}`}
        description={biz.tagline ?? biz.description?.slice(0, 160) ?? `Hire ${biz.name} in ${zone?.label ?? 'Kampala'}.`}
        path={paths.business(biz.slug)}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: biz.name,
          description: biz.tagline ?? biz.description ?? undefined,
          url: `${SITE.url}${paths.business(biz.slug)}`,
          sameAs: [biz.website, biz.social_youtube, biz.social_facebook, biz.social_instagram, biz.social_tiktok]
            .filter((x): x is string => !!x && isWebUrl(x)),
          areaServed: zone?.label ?? 'Kampala',
          telephone: biz.whatsapp,
          email: biz.email ?? undefined,
          address: biz.address ?? undefined,
          priceRange: 'UGX',
        }}
      />

      <section className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          <Link to={paths.category(biz.category_slug)} style={{ fontSize: 'var(--fs-1)' }}>← All {cat?.label}</Link>

          <div style={{ display: 'flex', gap: 'var(--s-4)', alignItems: 'center', margin: 'var(--s-4) 0 var(--s-3)' }}>
            <Logo name={biz.name} logoUrl={biz.logo_url} size={72} />
            <div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                <Badge tone="brand">{cat?.emoji} {cat?.label}</Badge>
                <Badge tone="neutral">📍 {zone?.label}</Badge>
                {biz.verified && <Badge tone="success">✓ Verified</Badge>}
              </div>
              <h1 style={{ margin: 0 }}>{biz.name}</h1>
              {biz.tagline && <p style={{ fontSize: 'var(--fs-3)', color: 'var(--fg-muted)', margin: '4px 0 0' }}>{biz.tagline}</p>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
            <Button onClick={trackAndOpen} size="lg" style={{ background: '#25D366', borderColor: '#25D366' }}>💬 Message on WhatsApp</Button>
            {isWebUrl(biz.website) && (
              <Button onClick={openWebsite} size="lg">🌐 Visit website</Button>
            )}
          </div>

          <SocialLinks
            youtube={biz.social_youtube}
            facebook={biz.social_facebook}
            instagram={biz.social_instagram}
            tiktok={biz.social_tiktok}
          />

          {gallery.length > 0 && (
            <div style={{
              display: 'grid', gap: 8, marginTop: 'var(--s-5)',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            }}>
              {gallery.slice(0, 6).map((url, i) => (
                <img key={i} src={url} alt={`${biz.name} photo ${i + 1}`}
                  style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 'var(--r-md)' }} loading="lazy" />
              ))}
            </div>
          )}

          {biz.description && (
            <div style={{ marginTop: 'var(--s-6)' }}>
              <h2>About</h2>
              <p style={{ whiteSpace: 'pre-line', color: 'var(--fg)' }}>{biz.description}</p>
            </div>
          )}

          <div style={{ display: 'grid', gap: 'var(--s-5)', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginTop: 'var(--s-6)' }}>
            <div>
              <h3>Contact</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
                <li><strong>WhatsApp:</strong> {biz.whatsapp}</li>
                {biz.phone_secondary && <li><strong>Phone:</strong> {biz.phone_secondary}</li>}
                {biz.email && <li><strong>Email:</strong> {biz.email}</li>}
                {biz.address && <li><strong>Address:</strong> {biz.address}</li>}
                {biz.website && <li><strong>Website:</strong> <a href={normalizeUrl(biz.website)} target="_blank" rel="noreferrer">{biz.website}</a></li>}
                {biz.years_experience ? <li><strong>Experience:</strong> {biz.years_experience} yrs</li> : null}
              </ul>
            </div>

            {Object.keys(hours).length > 0 && (
              <div>
                <h3>Hours</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 4 }}>
                  {Object.entries(DAY_LABEL).map(([k, lab]) => (
                    <li key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border)', padding: '2px 0' }}>
                      <span>{lab}</span>
                      <span style={{ color: 'var(--fg-muted)' }}>{hours[k] || '—'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div style={{ marginTop: 'var(--s-7)', padding: 'var(--s-5)', background: 'var(--bg-alt)', borderRadius: 'var(--r-lg)' }}>
            <h3 style={{ marginTop: 0 }}>Safety reminder</h3>
            <p style={{ margin: 0, color: 'var(--fg-muted)' }}>
              Meet in person, agree on price before starting, and never pay full upfront. BSRC Directory is a listing service — we connect you but do not intermediate payments.
            </p>
            <div style={{ marginTop: 'var(--s-3)' }}>
              <Button onClick={report} variant="ghost">⚠️ Report this listing</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
