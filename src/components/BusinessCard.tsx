import { Link } from 'react-router-dom';
import type { Business } from '../hooks/useBusinesses';
import { categoryBySlug, zoneBySlug, paths, SITE, normalizeUrl, isWebUrl } from '../lib/constants';
import { Badge } from './Badge';
import { Logo } from './Logo';
import { supabase } from '../lib/supabase';

async function logLead(businessId: string, channel: 'whatsapp' | 'website') {
  await supabase.from('lead_clicks').insert({
    business_id: businessId,
    referrer: `${document.referrer || 'direct'}::${channel}`,
  });
}

export function BusinessCard({ biz }: { biz: Business }) {
  const cat = categoryBySlug(biz.category_slug);
  const zone = zoneBySlug(biz.zone_slug);

  async function onWhatsApp(e: React.MouseEvent) {
    e.preventDefault();
    logLead(biz.id, 'whatsapp');
    const msg = SITE.whatsappPrefix.replace('%NAME%', biz.name);
    const num = biz.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  async function onWebsite(e: React.MouseEvent) {
    e.preventDefault();
    if (!isWebUrl(biz.website)) return;
    logLead(biz.id, 'website');
    window.open(normalizeUrl(biz.website!), '_blank', 'noopener');
  }

  return (
    <article style={{
      display: 'flex', flexDirection: 'column', gap: 'var(--s-3)',
      background: '#fff', border: '1px solid var(--border)',
      borderRadius: 'var(--r-lg)', padding: 'var(--s-5)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', gap: 'var(--s-3)', alignItems: 'flex-start' }}>
        <Logo name={biz.name} logoUrl={biz.logo_url} size={48} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: 'var(--fs-3)' }}>
            <Link to={paths.business(biz.slug)} style={{ color: 'var(--fg)' }}>{biz.name}</Link>
          </h3>
          {biz.tagline && (
            <p style={{ margin: '2px 0 0', fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
              {biz.tagline}
            </p>
          )}
        </div>
        {biz.verified && <Badge tone="success">✓</Badge>}
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <Badge tone="brand">{cat?.emoji} {cat?.label ?? biz.category_slug}</Badge>
        <Badge tone="neutral">📍 {zone?.label ?? biz.zone_slug}</Badge>
      </div>

      {biz.description && (
        <p style={{ margin: 0, color: 'var(--fg-muted)', fontSize: 'var(--fs-1)' }}>
          {biz.description.slice(0, 120)}{biz.description.length > 120 ? '…' : ''}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button
          onClick={onWhatsApp}
          style={{
            flex: 1, background: '#25D366', color: '#fff', border: 'none',
            borderRadius: 'var(--r-md)', padding: '10px 12px', fontWeight: 600,
            cursor: 'pointer', fontSize: 'var(--fs-2)',
          }}
        >💬 WhatsApp</button>
        {isWebUrl(biz.website) ? (
          <button
            onClick={onWebsite}
            style={{
              flex: 1, background: 'var(--brand)', color: '#fff', border: 'none',
              borderRadius: 'var(--r-md)', padding: '10px 12px', fontWeight: 600,
              cursor: 'pointer', fontSize: 'var(--fs-2)',
            }}
          >🌐 Website</button>
        ) : (
          <Link
            to={paths.business(biz.slug)}
            style={{
              flex: 1, textAlign: 'center', border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)', padding: '10px 12px',
              fontWeight: 600, color: 'var(--fg)', textDecoration: 'none',
            }}
          >View</Link>
        )}
      </div>
    </article>
  );
}
