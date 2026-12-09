export function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return (
    <div style={{
      textAlign: 'center', padding: 'var(--s-7) var(--s-4)',
      border: '1px dashed var(--border)', borderRadius: 'var(--r-lg)',
    }}>
      <div style={{ fontSize: 40 }}>🔎</div>
      <h3>{title}</h3>
      <p style={{ color: 'var(--fg-muted)' }}>{message}</p>
      {action}
    </div>
  );
}
