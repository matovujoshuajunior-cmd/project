import type { ReactNode, CSSProperties } from 'react';

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral'|'success'|'warning'|'brand' }) {
  const map: Record<string, CSSProperties> = {
    neutral: { background: 'var(--bg-alt)', color: 'var(--fg-muted)' },
    success: { background: '#dcfce7', color: '#166534' },
    warning: { background: '#fef3c7', color: '#92400e' },
    brand:   { background: 'var(--brand-soft)', color: 'var(--brand)' },
  };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', borderRadius: 'var(--r-full)',
      fontSize: '0.75rem', fontWeight: 700, ...map[tone],
    }}>{children}</span>
  );
}
