import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '../components/SEO';
import { Button } from '../components/Button';
import { CATEGORIES, ZONES, paths, SITE } from '../lib/constants';
import { supabase } from '../lib/supabase';
import { isWebUrl, normalizeUrl } from '../lib/constants';

type Answer = {
  name: string;
  category: string;
  zone: string;
  has_website: boolean | null;
  budget: 'under_200k' | '200k_500k' | '500k_plus' | 'unknown';
  intent: 'ready' | 'interested' | 'browsing';
  whatsapp: string;
};

const EMPTY: Answer = {
  name: '', category: '', zone: '', has_website: null,
  budget: 'unknown', intent: 'interested', whatsapp: '',
};

export function QuizPage() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answer>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [partnerMsg, setPartnerMsg] = useState<{ agency: string; whatsapp: string | null } | null>(null);

  function update<K extends keyof Answer>(k: K, v: Answer[K]) {
    setA(prev => ({ ...prev, [k]: v }));
  }

  function next() {
    setErr(null);
    if (step === 1 && (!a.name || !a.category || !a.zone)) { setErr('Please fill in your name, category, and zone.'); return; }
    if (step === 2 && a.has_website === null) { setErr('Please choose one.'); return; }
    if (step === 4 && !a.whatsapp) { setErr('We need your WhatsApp to follow up.'); return; }
    setStep(s => Math.min(4, s + 1));
  }

  function back() {
    setErr(null);
    setStep(s => Math.max(1, s - 1));
  }

  async function finish() {
    setBusy(true); setErr(null);
    // Try to route to a partner agency that handles this category/zone
    const { data: agencies } = await supabase
      .from('partner_agencies').select('id, name, whatsapp')
      .eq('active', true);

    const matched = (agencies ?? []).find(ag => {
      const cats  = (ag as { categories: string[] }).categories ?? [];
      const zones = (ag as { zones: string[] }).zones ?? [];
      const catOk  = cats.length === 0 || cats.includes(a.category);
      const zoneOk = zones.length === 0 || zones.includes(a.zone);
      return catOk && zoneOk;
    });

    const { error } = await supabase.from('quiz_leads').insert({
      name: a.name, category_slug: a.category, zone_slug: a.zone,
      has_website: a.has_website === true, budget_band: a.budget, intent: a.intent,
      contact_whatsapp: a.whatsapp,
      assigned_partner: matched?.id ?? null,
    });
    setBusy(false);
    if (error) { setErr(error.message); return; }

    if (matched) {
      setPartnerMsg({ agency: matched.name, whatsapp: matched.whatsapp });
    } else {
      nav(paths.signup());
    }
  }

  const inp: React.CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: 'var(--r-md)',
    border: '1px solid var(--border)', fontSize: 'var(--fs-2)', fontFamily: 'inherit',
  };
  const choice = (active: boolean): React.CSSProperties => ({
    padding: 'var(--s-3) var(--s-4)', borderRadius: 'var(--r-md)', cursor: 'pointer',
    border: `2px solid ${active ? 'var(--brand)' : 'var(--border)'}`,
    background: active ? 'var(--brand-soft)' : '#fff',
    fontFamily: 'inherit', fontSize: 'var(--fs-2)', fontWeight: 600,
    textAlign: 'left', width: '100%',
  });

  if (partnerMsg) {
    return (
      <>
        <SEO title="You're matched" description="Your next step." path="/quiz" noindex />
        <section className="section">
          <div className="container" style={{ maxWidth: 560 }}>
            <div style={{ fontSize: 56, textAlign: 'center' }}>🎉</div>
            <h1>You're matched with {partnerMsg.agency}</h1>
            <p style={{ color: 'var(--fg-muted)' }}>
              They'll help you get a professional website. This is required for your free listing on BSRC Directory — visitors need somewhere to land when they tap your card.
            </p>
            <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
              {partnerMsg.whatsapp && (
                <Button size="lg" style={{ background: '#25D366', borderColor: '#25D366' }}
                  href={`https://wa.me/${partnerMsg.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${partnerMsg.agency} — I just came from BSRC Directory and I'd like a website. My name is ${a.name}, category is ${a.category}, zone is ${a.zone}.`)}`}>
                  💬 Chat with {partnerMsg.agency}
                </Button>
              )}
              <Button to={paths.signup()} size="lg" variant="secondary">
                Skip for now — create my account
              </Button>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SEO title="Get started — 4 quick questions" description={`Join ${SITE.name}. 4 quick questions to set you up.`} path="/quiz" />
      <section className="section">
        <div className="container" style={{ maxWidth: 560 }}>
          <p style={{ fontSize: 'var(--fs-1)', color: 'var(--fg-muted)', marginBottom: 'var(--s-2)' }}>
            Step {step} of 4
          </p>
          <div style={{ height: 6, background: 'var(--bg-alt)', borderRadius: 'var(--r-full)', marginBottom: 'var(--s-5)' }}>
            <div style={{ width: `${(step / 4) * 100}%`, height: '100%', background: 'var(--brand)', borderRadius: 'var(--r-full)', transition: 'width .2s' }} />
          </div>

          {step === 1 && (
            <>
              <h1>Let's get you listed.</h1>
              <p style={{ color: 'var(--fg-muted)' }}>Three quick facts about your business.</p>
              <div style={{ display: 'grid', gap: 'var(--s-4)', marginTop: 'var(--s-5)' }}>
                <input style={inp} placeholder="Your business name" value={a.name} onChange={e => update('name', e.target.value)} />
                <select style={inp} value={a.category} onChange={e => update('category', e.target.value)}>
                  <option value="">Choose a category…</option>
                  {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                </select>
                <select style={inp} value={a.zone} onChange={e => update('zone', e.target.value)}>
                  <option value="">Your main zone…</option>
                  {ZONES.map(z => <option key={z.slug} value={z.slug}>{z.label}</option>)}
                </select>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1>Do you have a website?</h1>
              <p style={{ color: 'var(--fg-muted)' }}>This is how customers will find out more about you beyond WhatsApp.</p>
              <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
                <button style={choice(a.has_website === true)} onClick={() => update('has_website', true)}>✅ Yes, I have one</button>
                <button style={choice(a.has_website === false)} onClick={() => update('has_website', false)}>❌ No, I don't have one yet</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h1>How soon do you want to start?</h1>
              <div style={{ display: 'grid', gap: 'var(--s-3)', marginTop: 'var(--s-5)' }}>
                <button style={choice(a.intent === 'ready')} onClick={() => update('intent', 'ready')}>🔥 Right now — I need clients today</button>
                <button style={choice(a.intent === 'interested')} onClick={() => update('intent', 'interested')}>👍 This month — I'm ready to set up</button>
                <button style={choice(a.intent === 'browsing')} onClick={() => update('intent', 'browsing')}>👀 Just exploring — no rush</button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h1>Where can we reach you?</h1>
              <p style={{ color: 'var(--fg-muted)' }}>We'll only use this to help you get set up.</p>
              <input style={{ ...inp, marginTop: 'var(--s-5)' }} placeholder="WhatsApp number (e.g. +256 7XX XXX XXX)" value={a.whatsapp} onChange={e => update('whatsapp', e.target.value)} />
            </>
          )}

          {err && <p style={{ color: 'var(--danger)', marginTop: 'var(--s-3)' }}>{err}</p>}

          <div style={{ display: 'flex', gap: 'var(--s-2)', marginTop: 'var(--s-5)' }}>
            {step > 1 && <Button variant="secondary" onClick={back} size="lg">← Back</Button>}
            {step < 4
              ? <Button onClick={next} size="lg" full>Continue →</Button>
              : <Button onClick={finish} size="lg" disabled={busy} full>{busy ? 'Saving…' : 'Finish'}</Button>}
          </div>
        </div>
      </section>
    </>
  );
}
