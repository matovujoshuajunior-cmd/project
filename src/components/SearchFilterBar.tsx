import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, ZONES } from '../lib/constants';

export function SearchFilterBar({ showCategory = true }: { showCategory?: boolean }) {
  const [params, setParams] = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }

  const sel: React.CSSProperties = {
    padding: '10px 12px', borderRadius: 'var(--r-md)',
    border: '1px solid var(--border)', fontSize: 'var(--fs-2)', background: '#fff',
  };

  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)',
      padding: 'var(--s-4)', background: '#fff',
      border: '1px solid var(--border)', borderRadius: 'var(--r-lg)',
      boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--s-5)',
    }}>
      {showCategory && (
        <select value={params.get('category') ?? ''} onChange={e => update('category', e.target.value)} style={sel}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
        </select>
      )}
      <select value={params.get('zone') ?? ''} onChange={e => update('zone', e.target.value)} style={sel}>
        <option value="">All zones</option>
        {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
      </select>
      <input
        placeholder="Search by name…"
        value={params.get('q') ?? ''}
        onChange={e => update('q', e.target.value)}
        style={{ ...sel, flex: 1, minWidth: 200 }}
      />
    </div>
  );
}
