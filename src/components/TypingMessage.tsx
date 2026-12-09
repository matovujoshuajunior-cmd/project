import { useEffect, useState } from 'react';

type Props = {
  text: string;
  speed?: number;        // ms per character; default 18
  onDone?: () => void;
  style?: React.CSSProperties;
};

export function TypingMessage({ text, speed = 18, onDone, style }: Props) {
  const [shown, setShown] = useState('');
  const [done, setDone]   = useState(false);

  useEffect(() => {
    setShown('');
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        setDone(true);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  return (
    <div style={{
      display: 'flex', gap: 10, alignItems: 'flex-start',
      margin: 'var(--s-3) 0',
      ...style,
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        background: 'var(--brand)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 800, fontSize: '0.85rem', flexShrink: 0,
      }}>B</div>
      <div style={{
        background: '#fff', border: '1px solid var(--border)',
        borderRadius: 'var(--r-md)', padding: 'var(--s-3) var(--s-4)',
        whiteSpace: 'pre-line', fontSize: 'var(--fs-2)',
        lineHeight: 1.55, flex: 1,
      }}>
        {shown}
        {!done && <span style={{ opacity: 0.5 }}>▍</span>}
      </div>
    </div>
  );
}
