const TIPS = [
  'Ask for a physical address or a recent customer reference before paying a deposit.',
  'Never send full payment on WhatsApp — pay a small deposit, then the rest on completion.',
  'Confirm the price in writing (WhatsApp message counts) before work starts.',
  'For movers, photograph your items on the truck before the trip.',
  'Report suspicious providers using the “Report” button on their page.',
];

export function SafetyChecklist() {
  return (
    <section className="section section--alt">
      <div className="container">
        <h2>Before you hire</h2>
        <ul style={{ display: 'grid', gap: 'var(--s-3)', paddingLeft: 0, listStyle: 'none' }}>
          {TIPS.map((t, i) => (
            <li key={i} style={{
              display: 'flex', gap: 'var(--s-3)', alignItems: 'flex-start',
              background: '#fff', border: '1px solid var(--border)',
              padding: 'var(--s-4)', borderRadius: 'var(--r-md)',
            }}>
              <span style={{ fontSize: 20 }}>🛡️</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
