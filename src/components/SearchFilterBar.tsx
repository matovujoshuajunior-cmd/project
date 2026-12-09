import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES, ZONES } from '../lib/constants';

export function SearchFilterBar({ showCategory = true }: { showCategory?: boolean }) {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { categorySlug } = useParams();

  const currentZone = params.get('zone') ?? '';
  const currentQ    = params.get('q') ?? '';

  function go(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    const base = categorySlug ? `/services/${categorySlug}` : '/services/movers';
    const qs = next.toString();
    nav(`${base}${qs ? `?${qs}` : ''}`, { replace: false });
  }

  const sel: React.CSSProperties = {
    padding: '10px 12px', borderRadius: 'var(--r-md)',
    border: '1px solid var(--border)', fontSize: 'var(--fs-2)',
    background: '#fff', fontFamily: 'inherit',
  };

  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)',
      padding: 'var(--s-4)', background: '#fff',
      border: '1px solid var(--border)', borderRadius: 'var(--r-lg)',
      boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--s-5)',
    }}>
      {showCategory && (
        <select
          value={categorySlug ?? ''}
          onChange={e => nav(`/services/${e.target.value || 'movers'}${currentZone ? `?zone=${currentZone}` : ''}`)}
          style={sel}
        >
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
      )}
      <select value={currentZone} onChange={e => go('zone', e.target.value)} style={sel}>
        <option value="">All zones</option>
        {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
      </select>
      <input
        placeholder="Search by name…"
        value={currentQ}
        onChange={e => go('q', e.target.value)}
        style={{ ...sel, flex: 1, minWidth: 200 }}
      />
      {(currentZone || currentQ) && (
        <button
          type="button"
          onClick={() => nav(`/services/${categorySlug ?? 'movers'}`)}
          style={{ ...sel, cursor: 'pointer', background: 'var(--bg-alt)' }}
        >Clear</button>
      )}
    </div>
  );
}
