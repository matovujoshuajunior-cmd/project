type Props = {
  youtube?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
};

const ITEMS: { key: keyof Props; label: string; emoji: string }[] = [
  { key: 'youtube',   label: 'YouTube',   emoji: '▶️' },
  { key: 'facebook',  label: 'Facebook',  emoji: '📘' },
  { key: 'instagram', label: 'Instagram', emoji: '📷' },
  { key: 'tiktok',    label: 'TikTok',    emoji: '🎵' },
];

export function SocialLinks(props: Props) {
  const links = ITEMS.filter(i => props[i.key]);
  if (links.length === 0) return null;
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'var(--s-2)' }}>
      {links.map(i => (
        <a
          key={i.key}
          href={props[i.key]!}
          target="_blank"
          rel="noopener noreferrer"
          title={i.label}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '4px 10px', borderRadius: 'var(--r-full)',
            border: '1px solid var(--border)', background: '#fff',
            color: 'var(--fg)', textDecoration: 'none',
            fontSize: 'var(--fs-1)', fontWeight: 600,
          }}
        >{i.emoji} {i.label}</a>
      ))}
    </div>
  );
}
