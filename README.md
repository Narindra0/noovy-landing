# Noovy — Du design au code.

Site vitrine du studio digital **Noovy**, basé à Antananarivo (Madagascar), pour les PME, commerces, associations et agences francophones.

## Stack

- React 19, Vite, TypeScript, Tailwind CSS v4
- Three.js : anneaux 3D métalliques, sans image ni modèle externe
- Lucide React : icônes en trait fin
- Netlify Forms : formulaire de contact et protection honeypot
- Polices : Sora, Inter, JetBrains Mono

## Installation et lancement

Node.js 20+ et npm sont requis.

```bash
npm install
cp .env.example .env
npm run dev
```

```bash
npm run build
npm run preview
```

## Expérience interactive

- **Thème sombre immersif par défaut**, avec bascule clair/sombre dans le header. Le choix est mémorisé dans `localStorage` (`noovy-theme`).
- **Anneaux 3D** : suivent légèrement le pointeur et tournent au clic sur « Faites tourner les idées ». Un repli CSS est affiché si WebGL est indisponible.
- **Parallax léger** sur la scène, piloté par une seule boucle `requestAnimationFrame`.
- **Cartes en relief** : inclinaison discrète des projets et expertises au pointeur, avec éclairage local.
- **Projets en deck « classeur »** : chaque projet s'affiche en grand, reste épinglé au scroll, puis est recouvert par le suivant (recul + assombrissement de la carte dessous). Les visuels glissent en parallax dans leur cadre. Une vue grille filtrable reste disponible via « Voir tous les projets ».
- **Expertises dépliables** : les détails restent accessibles au clic et au clavier.
- **Formulaire orienté conversion** : raccourcis site/boutique/application, progression du brief et validation accessible.
- **Animations on/off** : contrôle en bas à gauche, mémorisé (`noovy-motion`). Les préférences système `prefers-reduced-motion` sont respectées.
- **Progression de lecture** : filet supérieur indigo/turquoise/corail.

## Structure

```text
src/
  App.tsx                         # Composition des sections
  index.css                       # Tokens Tailwind et styles de base
  styles/experience.css           # 3D, parallax, interactions et responsive
  config/site.ts                  # Coordonnées et hébergeur (vide tant que non confirmé)
  config/legalPages.ts            # Publication des pages légales (mentions, conditions)
  pages/LegalPages.tsx            # Mentions légales et conditions de prestation
  components/
    hero/OrbitScene.tsx           # Scène Three.js (deux anneaux liés)
    layout/                       # Header, Footer, WhatsApp
    sections/                     # Hero, projets, services, méthode, offres, équipe, FAQ, contact
    modals/                       # Fiches projets et mentions légales
    ui/                           # Logo, relief, CTA magnétique, compteur, progression
  hooks/
    useTheme.ts                   # Préférence clair/sombre
    useMotionPreference.ts        # Préférence animations
    useParallax.ts                # Parallax optimisé
    useReveal.ts                  # Apparition au scroll
  data/
    projects.json                 # Réalisations réelles (liste vide = section masquée)
    fr/                           # Services, offres, méthode, équipe, FAQ, témoignages, villes
  i18n/                           # Textes français, structure prête pour l’anglais
public/
  favicon.svg
  og-image.png
  robots.txt
scripts/verify.mjs                # Vérification navigateur desktop/mobile
netlify.toml                      # Build, cache, en-têtes et redirection SPA
```

## Modifier les contenus

- **Contenu distant** (réglages, projets, équipe, témoignages, offres, chiffres clés) : stocké dans un bin privé [JSONBin.io](https://jsonbin.io) identifié par `JSONBIN_BIN_ID` et lu avec `JSONBIN_MASTER_KEY` (variables serveur). Le site le lit via `/api/content` : fonction Netlify `netlify/functions/content.mjs` en production, middleware Vite en local (`server/content.mjs`). Cache mémoire de 5 minutes, validation des champs, sections vides masquées, texte brut uniquement (aucun HTML injecté). En cas d’erreur : dernière version valide, sinon JSON de secours vide (`src/data/fallback-content.json`).
- Textes et CTA : `src/i18n/fr.ts`
- Services : `src/data/fr/services.ts`
- Méthode : `src/data/fr/method.ts`
- FAQ : `src/data/fr/faq.ts`
- Villes et outils : `src/data/fr/zones.ts`
- Valeurs par défaut des réglages : `src/config/site.ts` ou variables `VITE_*`

## Administration (`/admin`)

La page `/admin` du site permet de modifier le contenu distant : réglages, offres, projets, équipe, témoignages et chiffres clés. Elle lit et écrit via `/api/admin` : fonction Netlify `netlify/functions/admin.mjs` en production, middleware Vite en local (`server/admin.mjs`).

- `JSONBIN_BIN_ID` (variable serveur, sans préfixe `VITE_`) : identifiant du bin JSONBin.io.
- `JSONBIN_MASTER_KEY` (variable serveur, sans préfixe `VITE_`) : clé maître JSONBin.io (en-tête `X-Master-Key`). Ne jamais la mettre dans une variable `VITE_`.
- `ADMIN_TOKEN` (variable serveur, sans préfixe `VITE_`) : jeton à saisir sur `/admin`. Sans cette variable, `/admin` répond « administration non configurée ».
- Lecture : `GET https://api.jsonbin.io/v3/b/{BIN_ID}/latest` avec les en-têtes `X-Master-Key` et `X-Bin-Meta: false`.
- Écriture : `PUT https://api.jsonbin.io/v3/b/{BIN_ID}` avec l’en-tête `X-Master-Key` et le corps JSON complet `{ settings, projects, team, testimonials, offers, stats }`. Le contenu est validé et nettoyé avant l’envoi.
- Le site affiche les changements après expiration du cache (5 minutes au maximum).

Créer le bin une fois (privé par défaut, 100 Ko maximum sur l’offre gratuite) :

```bash
curl -X POST https://api.jsonbin.io/v3/b \
  -H "Content-Type: application/json" \
  -H "X-Master-Key: $JSONBIN_MASTER_KEY" \
  -H "X-Bin-Private: true" \
  -d '{"settings":[],"projects":[],"team":[],"testimonials":[],"offers":[],"stats":[]}'
```

La réponse contient `metadata.id` : c’est la valeur de `JSONBIN_BIN_ID`. Pour reprendre le contenu actuel, copiez le JSON de l’ancien Google Sheet dans le bin (même format à 6 listes).

## Design system

- Indigo : `#4F46E5`
- Encre : `#0F1222`
- Turquoise : `#14B8A6`
- Corail : `#FF6B5E`
- Crème : `#F7F5F0`
- Gris : `#6B7280` (variante `#5C6370` sur fond clair pour le contraste AA)

Le thème sombre utilise des surfaces dérivées de l’encre. Les boutons corail conservent un texte encre pour un contraste AA.

## Déploiement Netlify

1. Importer le dépôt dans Netlify.
2. Build command : `npm run build` ; publish directory : `dist`.
3. Activer la détection des formulaires dans Netlify Forms.
4. Configurer une notification e-mail dans Forms → Form notifications.
5. Ajouter les variables d’environnement `JSONBIN_BIN_ID`, `JSONBIN_MASTER_KEY` et `ADMIN_TOKEN` (sans préfixe `VITE_`), puis éventuellement `VITE_WHATSAPP_NUMBER`, `VITE_SITE_URL` et `VITE_CONTACT_EMAIL`.
6. Renseigner les informations confirmées dans `src/config/site.ts` ou via les variables `VITE_*` (téléphone, e-mail, adresse, NIF/STAT/RCS, forme juridique, réseaux). Tant qu’un champ est vide, il ne s’affiche pas.
7. Compléter les conditions de prestation dans `src/pages/LegalPages.tsx`, puis passer `published` à `true` dans `src/config/legalPages.ts`.
8. Quand le domaine est confirmé, ajouter les balises canonical/og:url/og:image dans `index.html` et recréer `public/sitemap.xml`.

Le formulaire statique caché dans `index.html` permet à Netlify de détecter les champs. Sur un domaine Netlify ou le domaine configuré dans `VITE_SITE_URL`, la soumission utilise Netlify Forms. En aperçu local, le brief s’affiche et reste copiable (les liens e-mail et WhatsApp apparaissent seulement quand ils sont configurés).

## Données en attente

Les sections Réalisations, Offres, Témoignages, chiffres clés et Équipe s’affichent uniquement si le JSON distant contient des lignes publiées valides. Sans données, elles restent masquées.

Clés attendues dans le JSON : `settings` (liste `{key, value}`), `projects`, `team`, `testimonials`, `offers`, `stats` (liste `{key, label, value}`). Seules les lignes `published: true` sont prises en compte.

## Vérification navigateur

Avec le serveur local démarré sur le port 5173 :

```bash
npx playwright install --with-deps chromium
node scripts/verify.mjs
```

Le script vérifie le rendu 3D, les thèmes, la méthode épinglée, les sections masquées, les offres sur devis, le formulaire, la page mentions légales, le menu mobile et l’absence d’erreurs console ou de débordement horizontal.
