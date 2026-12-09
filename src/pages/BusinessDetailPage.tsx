import { useParams } from 'react-router-dom';
import { useBusiness } from '../hooks/useBusiness';
import { SEO } from '../components/SEO';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';
import { categoryBySlug, zoneBySlug, paths, SITE } from '../lib/constants';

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

  async function trackAndOpen() {
    await supabase.from('lead_clicks').insert({ business_id: biz!.id, referrer: document.referrer || null });
    const msg = SITE.whatsappPrefix.replace('%NAME%', biz!.name);
    const num = biz!.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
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
        title={`${biz.name} — ${cat?.label ?? biz.category_slug}`}
        description={biz.description?.slice(0, 160) ?? `Hire ${biz.name} in ${zone?.label ?? 'Kampala'}.`}
        path={paths.business(biz.slug)}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: biz.name,
          description: biz.description ?? undefined,
          url: `${SITE.url}${paths.business(biz.slug)}`,
          areaServed: zone?.label ?? 'Kampala',
          telephone: biz.whatsapp,
          priceRange: 'UGX',
        }}
      />

      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--s-3)' }}>
            <Badge tone="brand">{cat?.emoji} {cat?.label}</Badge>
            <Badge tone="neutral">📍 {zone?.label}</Badge>
            {biz.verified && <Badge tone="success">✓ Verified</Badge>}
          </div>
          <h1>{biz.name}</h1>
          {biz.description && <p style={{ color: 'var(--fg-muted)', fontSize: 'var(--fs-3)' }}>{biz.description}</p>}

          <div style={{ display: 'flex', gap: 'var(--s-3)', marginTop: 'var(--s-5)', flexWrap: 'wrap' }}>
            <Button onClick={trackAndOpen} size="lg" style={{ background: '#25D366', borderColor: '#25D366' }}>
              💬 Message on WhatsApp
            </Button>
            <Button onClick={report} variant="secondary" size="lg">⚠️ Report listing</Button>
          </div>

          <div style={{ marginTop: 'var(--s-7)', padding: 'var(--s-5)', background: 'var(--bg-alt)', borderRadius: 'var(--r-lg)' }}>
            <h3>Safety reminder</h3>
            <p style={{ margin: 0, color: 'var(--fg-muted)' }}>
              Meet in person, agree on price before starting, and never pay full upfront. BSRC Directory is a listing service — we connect you but do not intermediate payments.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
