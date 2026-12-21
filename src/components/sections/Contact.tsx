import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Code2, Globe2, Mail, MessageCircle, ShoppingBag } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import type { Dictionary } from '@/i18n';
import { buildWhatsAppLink, useSiteContent } from '@/lib/content';
import { cn } from '@/utils/cn';

export interface ContactPrefill { need: string; budget: string; nonce: number }
interface ContactProps { t: Dictionary['contact']; prefill: ContactPrefill | null }
interface FormState { nom: string; email: string; telephone: string; besoin: string; budget: string; message: string; botField: string }
type Errors = Partial<Record<'nom' | 'email' | 'besoin' | 'message', string>>;
const initial: FormState = { nom: '', email: '', telephone: '', besoin: '', budget: 'À définir ensemble', message: '', botField: '' };
const shortcuts = [
  { label: 'Un site web', icon: Globe2, need: 'Pack Lancement — Site vitrine' },
  { label: 'Une boutique', icon: ShoppingBag, need: 'Pack Digital PME — Site complet ou e-commerce' },
  { label: 'Une application', icon: Code2, need: 'Pack Application — Application web sur mesure' },
];

export function Contact({ t, prefill }: ContactProps) {
  const { settings } = useSiteContent();
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'preview' | 'error'>('idle');
  const [brief, setBrief] = useState('');
  const progress = [form.nom.trim().length >= 2, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email), Boolean(form.besoin), form.message.trim().length >= 15].filter(Boolean).length;

  useEffect(() => {
    if (!prefill) return;
    setForm((value) => ({ ...value, besoin: prefill.need, budget: prefill.budget || value.budget }));
    setStatus('idle');
    setErrors({});
  }, [prefill]);

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {};
    if (form.nom.trim().length < 2) next.nom = t.errors.nameRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = t.errors.emailInvalid;
    if (!form.besoin) next.besoin = t.errors.needRequired;
    if (form.message.trim().length < 15) next.message = t.errors.messageRequired;
    if (Object.keys(next).length) {
      setErrors(next);
      const key = Object.keys(next)[0];
      document.getElementById(`contact-${key === 'besoin' ? 'besoin' : key}`)?.focus();
      return;
    }
    if (form.botField) return;
    setErrors({});
    setStatus('sending');
    const summary = `Bonjour Noovy !\n\nJe suis ${form.nom}.\nProjet : ${form.besoin}\nBudget : ${form.budget}\nE-mail : ${form.email}${form.telephone ? `\nTéléphone : ${form.telephone}` : ''}\n\n${form.message}`;
    setBrief(summary);
    const hostname = window.location.hostname;
    let productionHost = '';
    try { productionHost = settings.url ? new URL(settings.url).hostname : ''; } catch { productionHost = ''; }
    const netlify = hostname.endsWith('.netlify.app') || hostname.endsWith('.netlify.com') || (Boolean(productionHost) && hostname === productionHost);
    if (!netlify) { setStatus('preview'); return; }
    try {
      const response = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'contact', 'bot-field': form.botField, nom: form.nom, email: form.email, telephone: form.telephone, besoin: form.besoin, budget: form.budget, message: form.message }).toString() });
      setStatus(response.ok ? 'success' : 'error');
    } catch { setStatus('error'); }
  };

  const field = (key: 'nom' | 'email' | 'telephone', label: string, placeholder: string, type = 'text') => <div className="form-field">
    <label htmlFor={`contact-${key}`}>{label}{key !== 'telephone' && <span> *</span>}{key === 'telephone' && <small> facultatif</small>}</label>
    <input id={`contact-${key}`} name={key} type={type} autoComplete={key === 'nom' ? 'name' : key === 'email' ? 'email' : 'tel'} value={form[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} required={key !== 'telephone'} aria-invalid={Boolean(key !== 'telephone' && errors[key])} aria-describedby={key !== 'telephone' && errors[key] ? `error-${key}` : undefined} />
    {key !== 'telephone' && errors[key] && <p id={`error-${key}`} className="field-error">{errors[key]}</p>}
  </div>;

  return (
    <section id="contact" aria-labelledby="contact-title" className="contact-section">
      <div className="page-container"><Reveal><div className="contact-shell">
        <div className="contact-copy">
          <div className="contact-orbit" aria-hidden="true"><i /><i /></div>
          <p className="section-eyebrow"><span />{t.eyebrow}</p>
          <h2 id="contact-title">{t.title}</h2><p className="contact-description">{t.subtitle}</p>
          <ul className="contact-reassurance">{t.reassurance.map((line) => <li key={line}><Check size={15} strokeWidth={2} />{line}</li>)}</ul>
          <div className="contact-availability"><span className="status-dot" />Disponibles pour de nouveaux projets</div>
          {settings.email && (
            <a href={`mailto:${settings.email}`} className="contact-email"><Mail size={18} strokeWidth={1.5} />{settings.email}<ArrowUpRight size={16} /></a>
          )}
          <p className="contact-address">{settings.location.city}, {settings.location.country} · UTC+3</p>
        </div>
        <div className="contact-form-panel">
          {status === 'success' || status === 'preview' ? <div className="contact-success nv-fade-up" role="status" aria-live="polite">
            <span className="success-icon"><CheckCircle2 size={30} strokeWidth={1.5} /></span>
            <h3>{status === 'preview' ? 'Votre brief est prêt !' : 'Merci, on a votre message.'}</h3>
            <p>{status === 'preview' ? 'Un dernier clic : envoyez votre demande à notre équipe par e-mail ou WhatsApp.' : t.successMessage}</p>
            {status === 'preview' && (
              <>
                {(settings.email || settings.whatsapp.number) ? (
                  <div className="success-actions">
                    {settings.email && <a href={`mailto:${settings.email}?subject=${encodeURIComponent('Mon projet avec Noovy')}&body=${encodeURIComponent(brief)}`} className="button-primary"><Mail size={16} />Envoyer par e-mail</a>}
                    {settings.whatsapp.number && <a href={buildWhatsAppLink(settings, brief)} target="_blank" rel="noopener noreferrer" className="button-secondary"><MessageCircle size={16} />WhatsApp</a>}
                  </div>
                ) : (
                  <div className="mt-6">
                    <p className="mb-2 text-xs text-muted">Copiez votre brief et gardez-le de côté, nous vous communiquerons bientôt nos coordonnées.</p>
                    <textarea readOnly value={brief} rows={7} aria-label="Votre brief" className="w-full rounded-xl border border-line bg-canvas p-3 font-mono text-xs text-ink" />
                  </div>
                )}
              </>
            )}
            <button type="button" className="text-link" onClick={() => { setStatus('idle'); if (status === 'success') setForm(initial); }}>Modifier mon brief<ArrowRight size={15} /></button>
          </div> : <form name="contact" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" noValidate onSubmit={submit}>
            <input type="hidden" name="form-name" value="contact" />
            <p className="hidden" aria-hidden="true"><label>Ne pas remplir<input name="bot-field" tabIndex={-1} autoComplete="off" value={form.botField} onChange={(event) => update('botField', event.target.value)} /></label></p>
            <div className="form-heading"><div><h3>{t.formTitle}</h3><p>{t.formSubtitle}</p></div><span className="form-progress-label">{progress}/4</span></div>
            <div className="form-progress" role="progressbar" aria-label="Progression du brief" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={4}><span style={{ width: `${progress * 25}%` }} /></div>
            <div className="project-shortcuts" role="group" aria-label="Quel est votre projet ?">{shortcuts.map(({ label, icon: Icon, need }) => <button key={label} type="button" className={cn(form.besoin === need && 'is-active')} aria-pressed={form.besoin === need} onClick={() => update('besoin', need)}><Icon size={15} strokeWidth={1.6} />{label}</button>)}</div>
            <div className="form-grid">
              {field('nom', t.fields.name, t.fields.namePlaceholder)}
              {field('email', t.fields.email, t.fields.emailPlaceholder, 'email')}
              {field('telephone', t.fields.phone, t.fields.phonePlaceholder, 'tel')}
              <div className="form-field"><label htmlFor="contact-budget">{t.fields.budget}</label><select id="contact-budget" name="budget" value={form.budget} onChange={(event) => update('budget', event.target.value)}>{t.budgetOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select></div>
              <div className="form-field full"><label htmlFor="contact-besoin">{t.fields.need}<span> *</span></label><select id="contact-besoin" name="besoin" value={form.besoin} required onChange={(event) => update('besoin', event.target.value)} aria-invalid={Boolean(errors.besoin)} aria-describedby={errors.besoin ? 'error-besoin' : undefined}><option value="" disabled>{t.fields.needPlaceholder}</option>{t.needOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select>{errors.besoin && <p id="error-besoin" className="field-error">{errors.besoin}</p>}</div>
              <div className="form-field full"><label htmlFor="contact-message">{t.fields.message}<span> *</span></label><textarea id="contact-message" name="message" rows={3} required value={form.message} onChange={(event) => update('message', event.target.value)} placeholder="Votre activité, votre idée, votre calendrier… On vous écoute." aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'error-message' : undefined} />{errors.message && <p id="error-message" className="field-error">{errors.message}</p>}</div>
            </div>
            {status === 'error' && <p role="alert" className="form-error">{t.errorGeneric}</p>}
            <div className="form-submit"><p>{t.privacyNote}</p><button type="submit" className="button-primary" disabled={status === 'sending'}>{status === 'sending' ? t.submitting : 'Donnons vie à votre idée'}<ArrowUpRight size={17} strokeWidth={1.8} /></button></div>
          </form>}
        </div>
      </div></Reveal></div>
    </section>
  );
}
