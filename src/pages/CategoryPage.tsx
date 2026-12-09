import { useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useBusinesses } from '../hooks/useBusinesses';
import { BusinessCard } from '../components/BusinessCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { EmptyState } from '../components/EmptyState';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { categoryBySlug, zoneBySlug, paths, SITE } from '../lib/constants';

export function CategoryPage() {
  const { categorySlug } = useParams();
  const [params] = useSearchParams();
  const cat = categoryBySlug(categorySlug ?? '');
  const zone = params.get('zone') ?? undefined;
  const q = params.get('q')?.toLowerCase() ?? '';

  const { data, loading, error } = useBusinesses({ category: categorySlug, zone });

  useEffect(() => { window.scrollTo(0, 0); }, [categorySlug]);

  const filtered = q ? data.filter(b => b.name.toLowerCase().includes(q)) : data;

  if (!cat) {
    return <div className="container section"><EmptyState title="Category not found" message="Try browsing all services." action={<Button to={paths.services()}>See all services</Button>} /></div>;
  }

  const zoneLabel = zone ? zoneBySlug(zone)?.label : null;
  const title = zoneLabel ? `${cat.label} in ${zoneLabel}` : cat.label;
  const description = `Find and hire verified ${cat.label.toLowerCase()} in ${zoneLabel ?? 'Kampala'}. WhatsApp directly or visit their website.`;

  return (
    <>
      <SEO
        title={title}
        description={description}
        path={zone ? `/services/${cat.slug}?zone=${zone}` : `/services/${cat.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: title,
          numberOfItems: filtered.length,
          itemListElement: filtered.slice(0, 20).map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE.url}${paths.business(b.slug)}`,
            name: b.name,
          })),
        }}
      />

      <section className="section">
        <div className="container">
          <div style={{ marginBottom: 'var(--s-5)' }}>
            <h1 style={{ marginBottom: 8 }}>{title}</h1>
            <p style={{ color: 'var(--fg-muted)' }}>{description}</p>
          </div>

          <SearchFilterBar showCategory={false} />

          {loading && <p>Loading providers…</p>}
          {error && <p style={{ color: 'var(--danger)' }}>Could not load: {error}</p>}

          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              title="No providers here yet"
              message="We're onboarding artisans daily. Check another zone, or list your business in 60 seconds."
              action={<Button to={paths.listBiz()}>List your business</Button>}
            />
          )}

          {filtered.length > 0 && (
            <div className="grid grid--cards">
              {filtered.map(b => <BusinessCard key={b.id} biz={b} />)}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
