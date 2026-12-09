type Props = {
  name: string;
  logoUrl?: string | null;
  size?: number;
};

const COLORS = ['#0d6b4f', '#0e7490', '#7c3aed', '#b45309', '#be123c', '#1d4ed8'];

export function Logo({ name, logoUrl, size = 56 }: Props) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  const bg = COLORS[(name.charCodeAt(0) || 0) % COLORS.length];

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        width={size}
        height={size}
        style={{ borderRadius: 'var(--r-md)', objectFit: 'cover', flexShrink: 0 }}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }

  return (
    <div style={{
      width: size, height: size, borderRadius: 'var(--r-md)',
      background: bg, color: '#fff', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.42, fontWeight: 800, flexShrink: 0,
    }}>
      {initial}
    </div>
  );
}
