import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { TypingMessage } from '../components/TypingMessage';
import { ChatBubble } from '../components/ChatBubble';
import { CATEGORIES, ZONES, paths, SITE } from '../lib/constants';
import { supabase } from '../lib/supabase';

type Answer = {
  inZone: boolean | null;
  zone: string;
  category: string;
  name: string;
  hasWebsite: boolean | null;
  wantsPartner: boolean | null;
  whatsapp: string;
};

const EMPTY: Answer = {
  inZone: null, zone: '', category: '', name: '',
  hasWebsite: null, wantsPartner: null, whatsapp: '',
};

type Partner = { id: string; name: string; whatsapp: string | null };

export function QuizPage() {
  const nav = useNavigate();
  const [step, setStep] = useState<1|2|3|4|5|6|7|8>(1);
  const [a, setA]       = useState<Answer>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr]   = useState<string | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [typingDone, setTypingDone] = useState(false);

  function update<K extends keyof Answer>(k: K, v: Answer[K]) {
    setA(prev => ({ ...prev, [k]: v }));
  }

  function next() {
    setErr(null);
    setTypingDone(false);
    if (step === 1) {
      if (a.inZone === null) { setErr('Please choose one.'); return; }
      if (a.inZone === false) return; // handled below with out-of-zone screen
    }
    if (step === 2) {
      if (!a.zone)     { setErr('Choose your zone.'); return; }
      if (!a.category) { setErr('Choose a category.'); return; }
    }
    if (step === 4 && a.hasWebsite === null) { setErr('Please choose one.'); return; }
    if (step === 6 && a.wantsPartner === null) { setErr('Please choose one.'); return; }
    setStep(s => Math.min(8, (s + 1) as typeof step));
  }

  function back() {
    setErr(null);
    setTypingDone(false);
    setStep(s => Math.max(1, (s - 1) as typeof step));
  }

  async function matchPartner() {
    setBusy(true); setErr(null);
    const { data: agencies } = await supabase
      .from('partner_agencies')
      .select('id, name, whatsapp, categories, zones')
      .eq('active', true);

    const matched = (agencies ?? []).find(ag => {
      const cats  = ag.categories ?? [];
      const zones = ag.zones ?? [];
      const catOk  = cats.length === 0 || cats.includes(a.category);
      const zoneOk = zones.length === 0 || zones.includes(a.zone);
      return catOk && zoneOk;
    });

    const { error } = await supabase.from('quiz_leads').insert({
      name: a.name || null,
      category_slug: a.category,
      zone_slug: a.zone,
      has_website: a.hasWebsite === true,
      intent: a.wantsPartner ? 'ready' : 'browsing',
      budget_band: 'unknown',
      contact_whatsapp: a.whatsapp || null,
      assigned_partner: matched?.id ?? null,
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }

    if (matched) {
      setPartner({ id: matched.id, name: matched.name, whatsapp: matched.whatsapp ?? null });
      setStep(7);
    } else {
      nav(paths.signup());
    }
  }

  const inp: React.CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
    border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
  };
  const choice = (active: boolean): React.CSSProperties => ({
    padding: 'var(--s-4)', borderRadius: 'var(--r-md)', cursor: 'pointer',
    border: `2px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
    background: active ? 'var(--brand-soft)' : '#fff',
    fontFamily: 'inherit', fontSize: 'var(--fs-3)', fontWeight: 600,
    textAlign: 'left', width: '100%',
  });
  const label: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 6 };

  // ───────────── OUT-OF-ZONE ENDING ─────────────
  if (step === 1 && a.inZone === false) {
    return (
      <>
        <SEO title="Not in our zones yet" description="We're expanding soon." path="/quiz" noindex />
        <section className="section">
          <div className="container" style={{ maxWidth: 560 }}>
            <TypingMessage text="Thanks for stopping by. Right now we only cover specific zones in Kampala — but we're growing fast. Leave your WhatsApp and we'll message you the day we open yours." />
            <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
              <input style={inp} placeholder="WhatsApp number" value={a.whatsapp} onChange={e => update('whatsapp', e.target.value)} />
              <Button size="lg" onClick={async () => {
                if (!a.whatsapp) return;
                await supabase.from('quiz_leads').insert({ intent: 'browsing', contact_whatsapp: a.whatsapp });
                nav('/');
              }}>Notify me</Button>
              <Button variant="secondary" size="lg" onClick={() => update('inZone', null)}>← Change answer</Button>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ───────────── PARTNER MATCH ENDING ─────────────
  if (step === 7 && partner) {
    return (
      <>
        <SEO title={`Your partner: ${partner.name}`} description="Next step." path="/quiz" noindex />
        <section className="section">
          <div className="container" style={{ maxWidth: 560 }}>
            <TypingMessage text={`Perfect. We're matching you with ${partner.name}. They build websites for ${categoryLabel(a.category)} businesses in ${zoneLabel(a.zone)}. Here's what happens next.`} />
            <div style={{
              margin: 'var(--s-5) 0', padding: 'var(--s-5)',
              background: 'var(--brand-soft)', borderRadius: 'var(--r-lg)',
              border: '1px solid var(--brand)',
            }}>
              <h3 style={{ marginTop: 0 }}>The next 3 days</h3>
              <ol style={{ paddingLeft: 20, margin: 0, color: 'var(--fg)', lineHeight: 1.8 }}>
                <li>You message <strong>{partner.name}</strong> on WhatsApp. They ask 2 quick questions.</li>
                <li>They build your one-page site — usually 2–3 days.</li>
                <li>We add your site to your BSRC listing and approve it.</li>
                <li>You start receiving WhatsApp leads from customers.</li>
              </ol>
            </div>
            <div style={{ display: 'grid', gap: 'var(--s-3)' }}>
              {partner.whatsapp && (
                <Button size="lg" style={{ background: '#25D366', borderColor: '#25D366' }}
                  href={`https://wa.me/${partner.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${partner.name} — I came from BSRC Directory. My name is ${a.name || '[your name]'}, I run a ${categoryLabel(a.category)} business in ${zoneLabel(a.zone)}. I'm ready for a website.`)}`}>
                  💬 Chat with {partner.name}
                </Button>
              )}
              <Button to={paths.signup()} size="lg" variant="secondary">
                Create my BSRC account first
              </Button>
            </div>
            <p style={{ textAlign: 'center', marginTop: 'var(--s-4)', fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
              Free to list. No hidden fees. <Link to={paths.support()}>Read how it works</Link>
            </p>
          </div>
        </section>
      </>
    );
  }

  // ───────────── QUESTIONS 1–6 ─────────────
  const totalSteps = 6;
  const displayStep = Math.min(step, totalSteps);
  return (
    <>
      <SEO title="Get your business listed — free" description={`A few quick questions to list your business on ${SITE.name}.`} path="/quiz" />
      <section className="section">
        <div className="container" style={{ maxWidth: 560 }}>
          <p style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)', marginBottom: 'var(--s-2)' }}>
            {step <= totalSteps ? `Question ${displayStep} of ${totalSteps}` : 'One moment…'}
          </p>
          <div style={{ height: 6, background: 'var(--bg-alt)', borderRadius: 'var(--r-full)', marginBottom: 'var(--s-5)' }}>
            <div style={{ width: `${(displayStep / totalSteps) * 100}%`, height: '100%', background: 'var(--brand)', borderRadius: 'var(--r-full)', transition: 'width .25s' }} />
          </div>

          {/* Q1 */}
          {step === 1 && (
            <>
              <h1>First — do you operate in any of these zones?</h1>
              <p style={{ color: 'var(--fg-muted)' }}>{ZONES.map(z => z.label).join(' · ')}</p>
              <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
                <button style={choice(a.inZone === true)}  onClick={() => { update('inZone', true);  next(); }}>✅ Yes, one of these zones</button>
                <button style={choice(a.inZone === false)} onClick={() => { update('inZone', false); setStep(1); }}>❌ No, I'm elsewhere</button>
              </div>
            </>
          )}

          {/* Q2 */}
          {step === 2 && (
            <>
              <h1>Great. Tell me about your business.</h1>
              <div style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
                <div>
                  <label style={label}>Your name</label>
                  <input style={inp} placeholder="e.g. Joshua M." value={a.name} onChange={e => update('name', e.target.value)} />
                </div>
                <div>
                  <label style={label}>What service do you provide?</label>
                  <select style={inp} value={a.category} onChange={e => update('category', e.target.value)}>
                    <option value="">Choose a category…</option>
                    {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={label}>Main zone</label>
                  <select style={inp} value={a.zone} onChange={e => update('zone', e.target.value)}>
                    <option value="">Choose a zone…</option>
                    {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Q3 — the reveal, no buttons yet, just reading */}
          {step === 3 && (
            <>
              <h1>Before we go further — one thing you need to know.</h1>
              <div style={{ marginTop: 'var(--s-5)' }}>
                <TypingMessage
                  text={`Here's the funnel you're joining.\n\nProperty Hub sends new renters to BSRC Directory every day. Those renters are actively moving in. They need a ${categoryLabel(a.category).toLowerCase()} in ${zoneLabel(a.zone)}. They find you here on BSRC.\n\nThey tap your card. What happens?`}
                  onDone={() => setTypingDone(true)}
                />
                {typingDone && (
                  <ChatBubble>{a.name || 'Me'} — where do they go?</ChatBubble>
                )}
                {typingDone && (
                  <TypingMessage
                    text={`Two places. WhatsApp — where you talk, agree, and start the job. And your website — where they see your past work, your price range, and decide you're the one to trust.\n\nWithout a website, they only see WhatsApp. Most still message. Some don't. A website is the difference between "a plumber" and "the plumber I called."`}
                    onDone={() => setTypingDone(true)}
                  />
                )}
              </div>
            </>
          )}

          {/* Q4 */}
          {step === 4 && (
            <>
              <h1>So — do you have a website today?</h1>
              <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
                <button style={choice(a.hasWebsite === true)}  onClick={() => update('hasWebsite', true)}>✅ Yes, I have one</button>
                <button style={choice(a.hasWebsite === false)} onClick={() => update('hasWebsite', false)}>❌ No, I don't have one yet</button>
              </div>
            </>
          )}

          {/* Q5 — conditional reveal, only shows when they said "no" */}
          {step === 5 && a.hasWebsite === false && (
            <>
              <h1>That's okay. That's most of us.</h1>
              <div style={{ marginTop: 'var(--s-5)' }}>
                <TypingMessage
                  text={`Here's what a website unlocks, in one paragraph.\n\nWhen a renter taps your card, they get a real page — your name, your photos, your prices, your service area, and one WhatsApp button. They trust you before they message. That's it.\n\nWe work with a partner who builds these for service businesses. It's not a big website project. It's a page that does one job: turn a tap into a message.`}
                  onDone={() => setTypingDone(true)}
                />
              </div>
            </>
          )}

          {/* Q5 alt — for those who DO have a website */}
          {step === 5 && a.hasWebsite === true && (
            <>
              <h1>Nice. That already puts you ahead.</h1>
              <div style={{ marginTop: 'var(--s-5)' }}>
                <TypingMessage
                  text={`We'll link your site from your BSRC card so every renter sees it. If it ever needs a tune-up, we work with a partner who does that too.`}
                  onDone={() => setTypingDone(true)}
                />
              </div>
            </>
          )}

          {/* Q6 */}
          {step === 6 && (
            <>
              <h1>{a.hasWebsite ? 'Want us to connect you with a designer?' : 'Want to get a website built?'}</h1>
              <p style={{ color: 'var(--fg-muted)', fontSize: 'var(--fs-3)' }}>
                {a.hasWebsite
                  ? 'Optional — they can modernise what you have.'
                  : "We'll match you with a partner who builds professional one-page sites for service businesses."}
              </p>
              <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
                <button style={choice(a.wantsPartner === true)}  onClick={() => update('wantsPartner', true)}>👍 Yes, connect me</button>
                <button style={choice(a.wantsPartner === false)} onClick={() => update('wantsPartner', false)}>🤔 Not right now</button>
              </div>

              <div style={{ marginTop: 'var(--s-5)' }}>
                <label style={label}>Your WhatsApp number</label>
                <input style={inp} placeholder="+256 7XX XXX XXX" value={a.whatsapp} onChange={e => update('whatsapp', e.target.value)} />
              </div>
            </>
          )}

          {err && <p style={{ color: 'var(--danger)', marginTop: 'var(--s-3)' }}>{err}</p>}

          <div style={{ display: 'flex', gap: 'var(--s-2)', marginTop: 'var(--s-5)' }}>
            {step > 1 && <Button variant="secondary" onClick={back} size="lg">← Back</Button>}
            {step < 6 && step !== 1 && (
              <Button onClick={next} size="lg" full disabled={step === 3 && !typingDone}>
                {step === 3 && !typingDone ? 'Reading…' : 'Continue →'}
              </Button>
            )}
            {step === 6 && (
              <Button
                onClick={async () => {
                  if (a.wantsPartner === null) { setErr('Please choose one.'); return; }
                  if (a.wantsPartner) { await matchPartner(); }
                  else { await matchPartner(); }
                }}
                size="lg" full disabled={busy}>
                {busy ? 'Saving…' : 'Finish →'}
              </Button>
            )}
          </div>

          <p style={{ textAlign: 'center', marginTop: 'var(--s-5)', fontSize: 'var(--fs-1)', color: 'var(--fg-muted)' }}>
            Already have an account? <Link to={paths.login()}>Log in</Link>
          </p>
        </div>
      </section>
    </>
  );
}

function categoryLabel(slug: string) {
  return CATEGORIES.find(c => c.slug === slug)?.label ?? 'local service';
}
function zoneLabel(slug: string) {
  return ZONES.find(z => z.slug === slug)?.label ?? 'Kampala';
}
