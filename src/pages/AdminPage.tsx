import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { cn } from '@/utils/cn';

type RowValue = string | number | boolean;
type Row = Record<string, RowValue>;
type SectionKey = 'settings' | 'projects' | 'team' | 'testimonials' | 'offers' | 'stats';
type RawContent = Record<SectionKey, Row[]>;

const TOKEN_KEY = 'noovy-admin-token';
const SECTION_KEYS: SectionKey[] = ['settings', 'offers', 'projects', 'team', 'testimonials', 'stats'];

interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'select' | 'checkbox';
  hint?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  full?: boolean;
}

interface SectionDef {
  key: SectionKey;
  label: string;
  description: string;
  fields: FieldDef[];
  required: string[];
  create: () => Row;
  rowLabel: (row: Row, index: number) => string;
}

const SETTING_OPTIONS: { value: string; label: string }[] = [
  { value: 'company_name', label: 'Nom de la société' },
  { value: 'city', label: 'Ville' },
  { value: 'publication_director', label: 'Directeur de publication' },
  { value: 'email', label: 'E-mail' },
  { value: 'phone', label: 'Téléphone' },
  { value: 'whatsapp', label: 'WhatsApp (chiffres uniquement)' },
  { value: 'address', label: 'Adresse' },
  { value: 'postal_code', label: 'Code postal' },
  { value: 'country', label: 'Pays' },
  { value: 'website', label: 'Site web (https://…)' },
  { value: 'nif', label: 'NIF' },
  { value: 'stat', label: 'STAT' },
  { value: 'rcs', label: 'RCS' },
  { value: 'legal_form', label: 'Forme juridique' },
  { value: 'linkedin', label: 'LinkedIn (URL https://…)' },
  { value: 'instagram', label: 'Instagram (URL https://…)' },
  { value: 'github', label: 'GitHub (URL https://…)' },
  { value: 'facebook', label: 'Facebook (URL https://…)' },
];

const LIST_HINT = 'Séparez chaque élément par un point-virgule (;).';

const SECTIONS: SectionDef[] = [
  {
    key: 'settings',
    label: 'Réglages',
    description: 'Informations générales, coordonnées et mentions légales. Une ligne vide n’est pas affichée sur le site.',
    required: ['key', 'value'],
    create: () => ({ key: 'email', value: '', published: true }),
    rowLabel: (row) => String(row.key || 'Nouvelle clé'),
    fields: [
      { key: 'key', label: 'Clé', type: 'select', options: SETTING_OPTIONS },
      { key: 'value', label: 'Valeur', type: 'text' },
    ],
  },
  {
    key: 'offers',
    label: 'Offres',
    description: 'Packs affichés dans la section Offres. Laissez price_eur vide pour n’afficher que le prix en Ar.',
    required: ['name'],
    create: () => ({
      name: '',
      price_mga: '',
      price_eur: '',
      description: '',
      duration: '',
      features: '',
      audience: '',
      price_from: false,
      highlighted: false,
      published: true,
    }),
    rowLabel: (row) => String(row.name || 'Nouvelle offre'),
    fields: [
      { key: 'name', label: 'Nom du pack', placeholder: 'Pack Lancement' },
      { key: 'duration', label: 'Durée', placeholder: '2 à 3 semaines' },
      { key: 'price_mga', label: 'Prix en Ar (MGA)', placeholder: '2200000' },
      { key: 'price_eur', label: 'Prix en € (EUR), facultatif', placeholder: '490' },
      {
        key: 'description',
        label: 'Description courte',
        type: 'textarea',
        full: true,
        hint: 'Le texte « À partir de » affiche automatiquement « À partir de » devant le prix.',
      },
      { key: 'features', label: 'Contenu du pack', type: 'textarea', full: true, hint: LIST_HINT },
      {
        key: 'audience',
        label: 'Public visé (facultatif)',
        full: true,
      },
      {
        key: 'price_from',
        label: 'Forcer « À partir de » devant le prix',
        type: 'checkbox',
        hint: 'Laissez décoché pour une détection automatique.',
      },
      { key: 'highlighted', label: 'Mettre en avant ce pack', type: 'checkbox' },
    ],
  },
  {
    key: 'projects',
    label: 'Projets',
    description: 'Réalisations affichées dans le portfolio.',
    required: ['title'],
    create: () => ({
      id: '',
      title: '',
      client: '',
      city: '',
      year: String(new Date().getFullYear()),
      category: '',
      role: '',
      result: '',
      description: '',
      deliverables: '',
      technologies: '',
      image_url: '',
      url: '',
      published: true,
    }),
    rowLabel: (row) => String(row.title || 'Nouveau projet'),
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'id', label: 'Identifiant (facultatif)', placeholder: 'passio' },
      { key: 'city', label: 'Ville' },
      { key: 'year', label: 'Année', placeholder: '2026' },
      { key: 'category', label: 'Catégorie', placeholder: 'Plateforme musicale' },
      { key: 'role', label: 'Rôle' },
      { key: 'result', label: 'Résultat' },
      { key: 'client', label: 'Client (facultatif)' },
      { key: 'description', label: 'Description', type: 'textarea', full: true },
      { key: 'deliverables', label: 'Livrables', type: 'textarea', full: true, hint: LIST_HINT },
      { key: 'technologies', label: 'Technologies', type: 'textarea', full: true, hint: LIST_HINT },
      { key: 'image_url', label: 'URL de l’image', placeholder: 'https://…' },
      { key: 'url', label: 'Lien du projet (https:// uniquement)', placeholder: 'https://…' },
    ],
  },
  {
    key: 'team',
    label: 'Équipe',
    description: 'Membres affichés dans la section Équipe.',
    required: ['name', 'role'],
    create: () => ({ name: '', role: '', specialty: '', photo_url: '', published: true }),
    rowLabel: (row) => String(row.name || 'Nouveau membre'),
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'role', label: 'Rôle' },
      { key: 'specialty', label: 'Spécialité' },
      { key: 'photo_url', label: 'URL de la photo (facultatif)', placeholder: 'https://…' },
    ],
  },
  {
    key: 'testimonials',
    label: 'Témoignages',
    description: 'Témoignages clients. La section reste masquée tant qu’aucune ligne n’est publiée.',
    required: ['quote', 'author'],
    create: () => ({
      quote: '',
      author: '',
      role: '',
      organization: '',
      location: '',
      project_tag: '',
      published: true,
    }),
    rowLabel: (row) => String(row.author || 'Nouveau témoignage'),
    fields: [
      { key: 'quote', label: 'Témoignage', type: 'textarea', full: true },
      { key: 'author', label: 'Auteur' },
      { key: 'role', label: 'Fonction' },
      { key: 'organization', label: 'Organisation' },
      { key: 'location', label: 'Ville' },
      { key: 'project_tag', label: 'Projet associé (facultatif)' },
    ],
  },
  {
    key: 'stats',
    label: 'Chiffres clés',
    description: 'Chiffres affichés dans le bandeau de confiance. La section reste masquée tant qu’aucune ligne n’est publiée.',
    required: ['key', 'label', 'value'],
    create: () => ({ key: '', label: '', value: '', detail: '', published: true }),
    rowLabel: (row) => String(row.label || 'Nouveau chiffre'),
    fields: [
      { key: 'key', label: 'Identifiant', placeholder: 'projets-livres' },
      { key: 'value', label: 'Valeur', placeholder: '12' },
      { key: 'label', label: 'Libellé', placeholder: 'Projets livrés' },
      { key: 'detail', label: 'Détail (facultatif)', full: true },
    ],
  },
];

const fieldId = (section: SectionKey, index: number, key: string) =>
  `admin-${section}-${index}-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

const inputClass =
  'w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-accent-indigo focus:outline-none';

function toContent(raw: unknown): RawContent {
  const source = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out = {} as RawContent;
  for (const section of SECTION_KEYS) {
    const rows = Array.isArray(source[section]) ? (source[section] as unknown[]) : [];
    out[section] = rows
      .filter((row): row is Row => Boolean(row) && typeof row === 'object' && !Array.isArray(row))
      .map((row) => ({ ...row }));
  }
  return out;
}

function describeError(status: number, data: { error?: string; detail?: string } | null): string {
  if (status === 401) return 'Jeton incorrect.';
  if (data?.error === 'admin_not_configured') {
    return 'L’administration n’est pas configurée : ajoutez la variable ADMIN_TOKEN sur le serveur.';
  }
  if (data?.error === 'invalid_json') return 'Le contenu envoyé est invalide.';
  if (data?.error === 'upstream_error') {
    return `Le Google Sheet n’a pas accepté l’écriture. Détail : ${data.detail || 'réponse invalide'}. Vérifiez que le script Apps Script contient bien doPost et que le jeton est identique.`;
  }
  return `Erreur ${status}${data?.detail ? ` : ${data.detail}` : ''}.`;
}

export function AdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [tokenInput, setTokenInput] = useState('');
  const [content, setContent] = useState<RawContent | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [loading, setLoading] = useState(Boolean(token));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [active, setActive] = useState<SectionKey>('settings');

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Administration — Noovy';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, []);

  const load = useCallback(async (activeToken: string) => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin', {
        headers: { Accept: 'application/json', 'X-Admin-Token': activeToken },
        cache: 'no-store',
      });
      const data = await response.json().catch(() => null);
      if (response.status === 401) {
        setContent(null);
        setToken('');
        try {
          sessionStorage.removeItem(TOKEN_KEY);
        } catch {
          /* stockage indisponible */
        }
        setError('Jeton incorrect.');
        return;
      }
      if (!response.ok || !data?.ok) {
        setContent(null);
        setError(describeError(response.status, data));
        return;
      }
      const next = toContent(data.content);
      setContent(next);
      setSavedJson(JSON.stringify(next));
    } catch {
      setContent(null);
      setError('Impossible de joindre le serveur.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) load(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const value = tokenInput.trim();
    if (!value) {
      setError('Saisissez le jeton d’accès.');
      return;
    }
    setToken(value);
    try {
      sessionStorage.setItem(TOKEN_KEY, value);
    } catch {
      /* stockage indisponible */
    }
    setTokenInput('');
    load(value);
  };

  const handleLogout = () => {
    setToken('');
    setContent(null);
    setSavedJson('');
    setError('');
    setNotice('');
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* stockage indisponible */
    }
  };

  const dirty = content !== null && JSON.stringify(content) !== savedJson;

  const updateRow = (section: SectionKey, index: number, patch: Partial<Record<string, RowValue | undefined>>) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [section]: prev[section].map((row, i) => (i === index ? { ...row, ...patch } : row)),
      };
    });
    setNotice('');
  };

  const addRow = (section: SectionDef) => {
    setContent((prev) => (prev ? { ...prev, [section.key]: [...prev[section.key], section.create()] } : prev));
    setNotice('');
  };

  const removeRow = (section: SectionKey, index: number) => {
    if (!window.confirm('Supprimer cette ligne ? Elle sera retirée du Google Sheet à l’enregistrement.')) return;
    setContent((prev) => (prev ? { ...prev, [section]: prev[section].filter((_, i) => i !== index) } : prev));
    setNotice('');
  };

  const moveRow = (section: SectionKey, index: number, delta: number) => {
    setContent((prev) => {
      if (!prev) return prev;
      const rows = [...prev[section]];
      const target = index + delta;
      if (target < 0 || target >= rows.length) return prev;
      [rows[index], rows[target]] = [rows[target], rows[index]];
      return { ...prev, [section]: rows };
    });
    setNotice('');
  };

  const validate = (): string => {
    if (!content) return '';
    for (const section of SECTIONS) {
      const rows = content[section.key];
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.published === false) continue;
        for (const key of section.required) {
          const value = row[key];
          if (value === undefined || value === null || String(value).trim() === '') {
            const label = section.fields.find((field) => field.key === key)?.label ?? key;
            return `Section « ${section.label} », ligne ${i + 1} : le champ « ${label} » est obligatoire pour une ligne publiée.`;
          }
        }
      }
    }
    return '';
  };

  const handleSave = async () => {
    if (!content || saving) return;
    const problem = validate();
    if (problem) {
      setError(problem);
      setNotice('');
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Admin-Token': token,
        },
        body: JSON.stringify(content),
        cache: 'no-store',
      });
      const data = await response.json().catch(() => null);
      if (response.status === 401) {
        handleLogout();
        setError('Jeton incorrect.');
        return;
      }
      if (!response.ok || !data?.ok) {
        setError(describeError(response.status, data));
        return;
      }
      const next = toContent(data.content);
      setContent(next);
      setSavedJson(JSON.stringify(next));
      setNotice('Enregistré dans le Google Sheet. Le site affiche les changements sous 5 minutes au maximum.');
    } catch {
      setError('Impossible de joindre le serveur.');
    } finally {
      setSaving(false);
    }
  };

  const handleReload = () => {
    if (dirty && !window.confirm('Recharger depuis le Sheet ? Les modifications non enregistrées seront perdues.')) return;
    if (token) load(token);
  };

  if (content === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-ui">
          <div className="mb-1 flex items-center gap-2 text-accent-indigo">
            <Lock size={18} />
            <span className="text-xs font-semibold uppercase tracking-widest">Administration</span>
          </div>
          <h1 className="font-display text-2xl font-semibold">Contenu Noovy</h1>
          <p className="mt-2 text-sm text-muted">
            Saisissez le jeton d’accès défini dans la variable <code className="font-mono text-xs">ADMIN_TOKEN</code>.
          </p>
          {loading ? (
            <p className="mt-6 text-sm text-muted">Chargement…</p>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-3">
              <label htmlFor="admin-token" className="block text-xs font-medium text-muted">
                Jeton d’accès
              </label>
              <input
                id="admin-token"
                type="password"
                autoComplete="current-password"
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
              <button
                type="submit"
                className="w-full rounded-control bg-accent-indigo px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Se connecter
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-control border border-line bg-canvas p-3 text-sm text-ink">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-corail" />
              {error}
            </p>
          )}
          <a href="/" className="mt-6 inline-block text-sm text-muted underline underline-offset-4 hover:text-ink">
            ← Retour au site
          </a>
        </div>
      </div>
    );
  }

  const activeSection = SECTIONS.find((section) => section.key === active) ?? SECTIONS[0];
  const rows = content[activeSection.key];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-accent-indigo">Administration</div>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">Contenu du site</h1>
            <p className="mt-1 text-sm text-muted">
              Les modifications sont enregistrées dans le Google Sheet. Le site les affiche sous 5 minutes au maximum.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              className="rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition hover:border-line-strong"
            >
              Voir le site
            </a>
            <button
              type="button"
              onClick={handleReload}
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition hover:border-line-strong disabled:opacity-50"
            >
              <RefreshCw size={15} /> Recharger
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-2 rounded-control bg-accent-indigo px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              <Save size={15} /> {saving ? 'Enregistrement…' : dirty ? 'Enregistrer' : 'À jour'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-muted transition hover:text-ink"
            >
              <LogOut size={15} /> Quitter
            </button>
          </div>
        </header>

        {error && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-control border border-line bg-surface p-3 text-sm text-ink">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-corail" />
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 flex items-start gap-2 rounded-control border border-line bg-surface p-3 text-sm text-ink">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent-turquoise" />
            {notice}
          </p>
        )}

        <nav aria-label="Sections" className="mt-6 flex flex-wrap gap-2">
          {SECTIONS.map((section) => {
            const count = content[section.key].length;
            const isActive = section.key === active;
            return (
              <button
                key={section.key}
                type="button"
                onClick={() => setActive(section.key)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-2 rounded-control border px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'border-accent-indigo bg-accent-indigo text-white'
                    : 'border-line bg-surface text-ink hover:border-line-strong',
                )}
              >
                {section.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none',
                    isActive ? 'bg-white/20 text-white' : 'bg-canvas text-muted',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        <section className="mt-6" aria-label={activeSection.label}>
          <p className="mb-4 text-sm text-muted">{activeSection.description}</p>

          {rows.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center text-sm text-muted">
              Aucune ligne pour l’instant.
            </p>
          )}

          <div className="space-y-4">
            {rows.map((row, index) => {
              const knownKeys = new Set(activeSection.fields.map((field) => field.key));
              const extraKeys = Object.keys(row).filter((key) => !knownKeys.has(key) && key !== 'published');
              const published = row.published !== false;
              const isFirst = index === 0;
              const isLast = index === rows.length - 1;
              return (
                <article
                  key={index}
                  className={cn('rounded-2xl border border-line bg-surface p-4 sm:p-5', !published && 'opacity-70')}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                    <h2 className="font-display text-base font-semibold">
                      {activeSection.rowLabel(row, index)}
                    </h2>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={published}
                          onChange={(event) =>
                            updateRow(activeSection.key, index, { published: event.target.checked })
                          }
                          className="h-4 w-4 accent-[var(--nv-accent-indigo)]"
                        />
                        Publié
                      </label>
                      <button
                        type="button"
                        onClick={() => moveRow(activeSection.key, index, -1)}
                        disabled={isFirst}
                        aria-label="Monter la ligne"
                        title="Monter"
                        className="rounded-control border border-line p-1.5 text-muted transition hover:text-ink disabled:opacity-30"
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(activeSection.key, index, 1)}
                        disabled={isLast}
                        aria-label="Descendre la ligne"
                        title="Descendre"
                        className="rounded-control border border-line p-1.5 text-muted transition hover:text-ink disabled:opacity-30"
                      >
                        <ChevronDown size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(activeSection.key, index)}
                        aria-label="Supprimer la ligne"
                        title="Supprimer"
                        className="rounded-control border border-line p-1.5 text-muted transition hover:border-corail hover:text-corail"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {activeSection.fields.map((field) => {
                      const id = fieldId(activeSection.key, index, field.key);
                      const rawValue = row[field.key];
                      if (field.type === 'checkbox') {
                        return (
                          <div key={field.key} className="sm:col-span-2">
                            <label htmlFor={id} className="inline-flex items-center gap-2 text-sm text-ink">
                              <input
                                id={id}
                                type="checkbox"
                                checked={rawValue === true}
                                onChange={(event) =>
                                  updateRow(activeSection.key, index, { [field.key]: event.target.checked })
                                }
                                className="h-4 w-4 accent-[var(--nv-accent-indigo)]"
                              />
                              {field.label}
                            </label>
                            {field.hint && <p className="mt-1 text-xs text-muted">{field.hint}</p>}
                          </div>
                        );
                      }
                      const value = rawValue === undefined || rawValue === null ? '' : String(rawValue);
                      return (
                        <div key={field.key} className={cn(field.full && 'sm:col-span-2')}>
                          <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted">
                            {field.label}
                          </label>
                          {field.type === 'textarea' ? (
                            <textarea
                              id={id}
                              rows={field.key === 'quote' || field.key === 'description' ? 4 : 3}
                              value={value}
                              placeholder={field.placeholder}
                              onChange={(event) =>
                                updateRow(activeSection.key, index, {
                                  [field.key]: event.target.value,
                                })
                              }
                              className={cn(inputClass, 'resize-y')}
                            />
                          ) : field.type === 'select' ? (
                            <select
                              id={id}
                              value={value}
                              onChange={(event) =>
                                updateRow(activeSection.key, index, { [field.key]: event.target.value })
                              }
                              className={inputClass}
                            >
                              <option value="">— Choisir —</option>
                              {field.options?.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                              {value && !field.options?.some((option) => option.value === value) && (
                                <option value={value}>{value}</option>
                              )}
                            </select>
                          ) : (
                            <input
                              id={id}
                              type="text"
                              value={value}
                              placeholder={field.placeholder}
                              onChange={(event) =>
                                updateRow(activeSection.key, index, { [field.key]: event.target.value })
                              }
                              className={inputClass}
                            />
                          )}
                          {field.hint && <p className="mt-1 text-xs text-muted">{field.hint}</p>}
                        </div>
                      );
                    })}

                    {extraKeys.map((key) => {
                      const id = fieldId(activeSection.key, index, key);
                      const rawValue = row[key];
                      if (typeof rawValue === 'boolean') {
                        return (
                          <div key={key} className="sm:col-span-2">
                            <label htmlFor={id} className="inline-flex items-center gap-2 text-sm text-ink">
                              <input
                                id={id}
                                type="checkbox"
                                checked={rawValue}
                                onChange={(event) =>
                                  updateRow(activeSection.key, index, { [key]: event.target.checked })
                                }
                                className="h-4 w-4 accent-[var(--nv-accent-indigo)]"
                              />
                              {key}
                            </label>
                          </div>
                        );
                      }
                      return (
                        <div key={key}>
                          <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted">
                            {key} <span className="font-normal">(colonne du Sheet)</span>
                          </label>
                          <input
                            id={id}
                            type="text"
                            value={rawValue === undefined || rawValue === null ? '' : String(rawValue)}
                            onChange={(event) =>
                              updateRow(activeSection.key, index, { [key]: event.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => addRow(activeSection)}
            className="mt-4 inline-flex items-center gap-2 rounded-control border border-dashed border-line-strong px-4 py-2.5 text-sm font-medium text-ink transition hover:border-accent-indigo"
          >
            <Plus size={16} /> Ajouter une ligne
          </button>
        </section>

        <footer className="mt-10 border-t border-line pt-4 text-xs text-muted">
          <p>
            Les champs vides ne sont pas affichés sur le site. Une ligne non publiée reste dans le Sheet mais
            n’apparaît pas sur le site.
          </p>
        </footer>
      </div>
    </div>
  );
}
