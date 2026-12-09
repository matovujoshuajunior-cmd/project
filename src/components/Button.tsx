import { Link } from 'react-router-dom';
import type { ReactNode, CSSProperties } from 'react';

type Props = {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg';
  full?: boolean;
  style?: CSSProperties;
  type?: 'button' | 'submit';
  disabled?: boolean;
};

const styles: Record<string, CSSProperties> = {
  primary:   { background: 'var(--brand)', color: 'var(--brand-fg)', border: '1px solid var(--brand)' },
  secondary: { background: '#fff', color: 'var(--fg)', border: '1px solid var(--border)' },
  ghost:     { background: 'transparent', color: 'var(--brand)', border: '1px solid transparent' },
  danger:    { background: 'var(--danger)', color: '#fff', border: '1px solid var(--danger)' },
};

export function Button({
  children, to, href, onClick, variant = 'primary', size = 'md',
  full, style, type = 'button', disabled,
}: Props) {
  const base: CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    gap: 8, padding: size === 'lg' ? '12px 22px' : '10px 16px',
    borderRadius: 'var(--r-md)', fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: size === 'lg' ? 'var(--fs-3)' : 'var(--fs-2)',
    textDecoration: 'none', opacity: disabled ? 0.6 : 1,
    transition: 'transform .12s ease, box-shadow .12s ease',
    width: full ? '100%' : undefined,
    ...styles[variant], ...style,
  };
  if (to) return <Link to={to} style={base}>{children}</Link>;
  if (href) return <a href={href} style={base} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <button type={type} onClick={onClick} style={base} disabled={disabled}>{children}</button>;
}
