import { Link } from 'react-router-dom';
import { CATEGORIES, ZONES, paths, SITE } from '../lib/constants';

export function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-alt)', marginTop: 'var(--s-8)' }}>
      <div className="container" style={{ padding: 'var(--s-6) var(--s-4)', display: 'grid', gap: 'var(--s-5)', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div>
          <strong>{SITE.name}</strong>
          <p style={{ color: 'var(--fg-muted)', fontSize: 'var(--fs-1)', marginTop: 8 }}>
            Hire verified local service providers across Kampala.
          </p>
        </div>
        <div>
          <strong>Services</strong>
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
            {CATEGORIES.map(c => (
              <li key={c.slug}><Link to={paths.category(c.slug)}>{c.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <strong>Zones</strong>
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
            {ZONES.map(z => (
              <li key={z.slug}><Link to={paths.category('movers') + `?zone=${z.slug}`}>{z.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <strong>Company</strong>
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
            <li><Link to={paths.listBiz()}>List your business</Link></li>
            <li><Link to={paths.support()}>Support</Link></li>
          </ul>
        </div>
      </div>
      <div style={{ borderTop: '1px solid var(--border)', padding: 'var(--s-4)', textAlign: 'center', fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </div>
    </footer>
  );
}
