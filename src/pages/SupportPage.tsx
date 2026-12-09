import { SEO } from '../components/SEO';

const FAQS = [
  { q: 'How do I get listed?', a: 'Use the “List your business” page. Fill 4 fields, submit, and we approve within 24 hours.' },
  { q: 'How much does it cost?', a: 'Listing is free during our launch phase.' },
  { q: 'How do customers contact me?', a: 'They tap “WhatsApp” on your card. WhatsApp opens with a prefilled message. You reply and agree on price.' },
  { q: 'How do I report a bad provider?', a: 'Open the provider\'s page and tap “Report listing.” Our team reviews every report within 48 hours.' },
  { q: 'I moved house. Which services do I need first?', a: 'Most people start with movers, then cleaners, then a plumber or electrician to fix small issues in the new house.' },
];

export function SupportPage() {
  return (
    <>
      <SEO title="Support & FAQ" description="Answers about listings, leads, and safety on BSRC Directory." path="/support" />
      <section className="section">
        <div className="container" style={{ maxWidth: 720 }}>
          <h1>Support & FAQ</h1>
          <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
            {FAQS.map((f, i) => (
              <details key={i} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: 'var(--s-4)' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{f.q}</summary>
                <p style={{ marginTop: 'var(--s-2)', color: 'var(--fg-muted)' }}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
