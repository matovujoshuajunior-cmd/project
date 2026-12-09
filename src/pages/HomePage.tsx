import { Link } from 'react-router-dom';
import { CATEGORIES, ZONES, paths, SITE } from '../lib/constants';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { SafetyChecklist } from '../components/SafetyChecklist';

export function HomePage() {
  return (
    <>
      <SEO
        title="Hire verified local service providers in Kampala"
        description={SITE.description}
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE.name,
          url: SITE.url,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE.url}/services?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        }}
      />

      <section style={{
        padding: 'var(--s-8) 0',
        background: `linear-gradient(135deg, var(--brand-soft) 0%, #ffffff 60%)`,
        borderBottom: '1px solid var(--border)',
      }}>
        <div className="container" style={{ display: 'grid', gap: 'var(--s-5)', maxWidth: 900 }}>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', margin: 0 }}>
            Just moved in? Get trusted help — fast.
          </h1>
          <p style={{ fontSize: 'var(--fs-3)', color: 'var(--fg-muted)', maxWidth: 640 }}>
            Movers, plumbers, electricians, cleaners and more, verified across Kampala's neighbourhoods. Click, chat, and hire — no middlemen.
          </p>
          <div style={{ display: 'flex', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
            <Button to={paths.services()} size="lg">Browse services</Button>
            <Button to={paths.listBiz()} size="lg" variant="secondary">List your business</Button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>Services</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {CATEGORIES.map(c => (
              <Link key={c.slug} to={paths.category(c.slug)} style={{
                display: 'flex', alignItems: 'center', gap: 'var(--s-3)',
                padding: 'var(--s-5)', background: '#fff',
                border: '1px solid var(--border)', borderRadius: 'var(--r-lg)',
                color: 'var(--fg)', textDecoration: 'none', boxShadow: 'var(--shadow-sm)',
                transition: 'transform .15s ease, box-shadow .15s ease',
              }}>
                <span style={{ fontSize: 28 }}>{c.emoji}</span>
                <strong>{c.label}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <h2>Zones we cover</h2>
          <div style={{ display: 'flex', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
            {ZONES.map(z => (
              <Link key={z.slug} to={`${paths.services()}?zone=${z.slug}`} style={{
                padding: '8px 14px', background: '#fff',
                border: '1px solid var(--border)', borderRadius: 'var(--r-full)',
                color: 'var(--fg)', textDecoration: 'none',
              }}>{z.label}</Link>
            ))}
          </div>
        </div>
      </section>

      <SafetyChecklist />
    </>
  );
}
