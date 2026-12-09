import { Link } from 'react-router-dom';
import type { Business } from '../hooks/useBusinesses';
import { categoryBySlug, zoneBySlug, paths, SITE } from '../lib/constants';
import { Badge } from './Badge';
import { supabase } from '../lib/supabase';

export function BusinessCard({ biz }: { biz: Business }) {
  const cat = categoryBySlug(biz.category_slug);
  const zone = zoneBySlug(biz.zone_slug);

  async function trackAndOpenWhatsApp(e: React.MouseEvent) {
    e.preventDefault();
    // fire-and-forget lead log
    supabase.from('lead_clicks').insert({
      business_id: biz.id,
      referrer: document.referrer || null,
    }).then(() => {});
    const msg = SITE.whatsappPrefix.replace('%NAME%', biz.name);
    const num = biz.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  return (
    <article style={{
      display: 'flex', flexDirection: 'column', gap: 'var(--s-3)',
      background: '#fff', border: '1px solid var(--border)',
      borderRadius: 'var(--r-lg)', padding: 'var(--s-5)',
      boxShadow: 'var(--shadow-sm)', transition: 'transform .15s ease, box-shadow .15s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22 }}>{cat?.emoji}</span>
        <h3 style={{ margin: 0, fontSize: 'var(--fs-3)' }}>
          <Link to={paths.business(biz.slug)} style={{ color: 'var(--fg)' }}>{biz.name}</Link>
        </h3>
        {biz.verified && <Badge tone="success">✓ Verified</Badge>}
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <Badge tone="brand">{cat?.label ?? biz.category_slug}</Badge>
        <Badge tone="neutral">📍 {zone?.label ?? biz.zone_slug}</Badge>
      </div>

      {biz.description && (
        <p style={{ margin: 0, color: 'var(--fg-muted)', fontSize: 'var(--fs-1)' }}>
          {biz.description.slice(0, 140)}{biz.description.length > 140 ? '…' : ''}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button
          onClick={trackAndOpenWhatsApp}
          style={{
            flex: 1, background: '#25D366', color: '#fff', border: 'none',
            borderRadius: 'var(--r-md)', padding: '10px 14px', fontWeight: 600,
            cursor: 'pointer', fontSize: 'var(--fs-2)',
          }}
        >
          💬 WhatsApp
        </button>
        <Link
          to={paths.business(biz.slug)}
          style={{
            flex: 1, textAlign: 'center', border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)', padding: '10px 14px',
            fontWeight: 600, color: 'var(--fg)', textDecoration: 'none',
          }}
        >
          View
        </Link>
      </div>
    </article>
  );
}
