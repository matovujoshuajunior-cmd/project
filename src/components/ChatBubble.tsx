export function ChatBubble({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', margin: 'var(--s-2) 0' }}>
      <div style={{
        background: 'var(--brand)', color: '#fff',
        borderRadius: 'var(--r-md)', padding: 'var(--s-3) var(--s-4)',
        maxWidth: '85%', fontSize: 'var(--fs-2)', fontWeight: 500,
      }}>{children}</div>
    </div>
  );
}
