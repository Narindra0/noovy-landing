import { useCallback, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { LegalModal } from '@/components/modals/LegalModal';
import { ProjectModal } from '@/components/modals/ProjectModal';
import { Contact, type ContactPrefill } from '@/components/sections/Contact';
import { Faq } from '@/components/sections/Faq';
import { Hero } from '@/components/sections/Hero';
import { Method } from '@/components/sections/Method';
import { Offers } from '@/components/sections/Offers';
import { Projects } from '@/components/sections/Projects';
import { Services } from '@/components/sections/Services';
import { Team } from '@/components/sections/Team';
import { Testimonials } from '@/components/sections/Testimonials';
import { TrustBand } from '@/components/sections/TrustBand';
import { MotionToggle } from '@/components/ui/MotionToggle';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { legalPages } from '@/config/legalPages';
import { faqItems } from '@/data/fr/faq';
import { methodSteps } from '@/data/fr/method';
import { services } from '@/data/fr/services';
import { interventionCities, techStack } from '@/data/fr/zones';
import type { OfferItem, ProjectItem } from '@/data/types';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { useParallax } from '@/hooks/useParallax';
import { useTheme } from '@/hooks/useTheme';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { buildWhatsAppLink, SiteContentProvider, useSiteContent } from '@/lib/content';
import { AdminPage } from '@/pages/AdminPage';
import { ConditionsPrestationPage, MentionsLegalesPage } from '@/pages/LegalPages';

/** Noovy — une expérience immersive, accessible et orientée prise de contact. */
export function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  if (path === '/admin') {
    return <AdminPage />;
  }
  return (
    <SiteContentProvider>
      <AppView />
    </SiteContentProvider>
  );
}

function AppView() {
  const t = getDictionary(DEFAULT_LOCALE);
  const { isDark, toggleTheme } = useTheme();
  const motion = useMotionPreference();
  useParallax(motion.enabled);
  const content = useSiteContent();
  const { projects, team, testimonials, offers, stats, settings } = content;
  const hasProjects = projects.length > 0;
  const hasOffers = offers.length > 0;
  const hasTeam = team.length > 0;
  const hasTestimonials = testimonials.length > 0;

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | null>(null);

  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';

  if (path === legalPages.mentions.href) {
    return <MentionsLegalesPage />;
  }
  if (path === legalPages.conditions.href && legalPages.conditions.published) {
    return <ConditionsPrestationPage />;
  }

  const handleSelectOffer = useCallback((offer: OfferItem) => {
    setContactPrefill({ need: offer.formNeedValue, budget: offer.formBudgetValue, nonce: Date.now() });
  }, []);

  const closeProject = useCallback(() => setSelectedProject(null), []);
  const closePrivacy = useCallback(() => setPrivacyOpen(false), []);
  const openPrivacy = useCallback(() => setPrivacyOpen(true), []);

  const handleDiscussProject = useCallback((project: ProjectItem) => {
    const needs: Record<string, string> = {
      'Site web': 'Pack Lancement — Site vitrine',
      'E-commerce': 'Pack Digital PME — Site complet ou e-commerce',
      Application: 'Pack Application — Application web sur mesure',
      'Design system': 'Design UI/UX, identité ou design system',
    };
    setSelectedProject(null);
    setContactPrefill({ need: needs[project.category] ?? 'Autre besoin', budget: '', nonce: Date.now() });
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <ScrollProgress />
      <a href="#contenu-principal" className="skip-link">{t.skipToContent}</a>
      <Header
        t={t.nav}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        hasProjects={hasProjects}
        hasOffers={hasOffers}
        hasTeam={hasTeam}
      />
      <main id="contenu-principal" tabIndex={-1}>
        <Hero t={t.hero} motionEnabled={motion.enabled} hasProjects={hasProjects} />
        {hasProjects && (
          <Projects t={t.projects} items={projects} motionEnabled={motion.enabled} onOpenProject={setSelectedProject} />
        )}
        <TrustBand t={t.trust} cities={interventionCities} metrics={stats} motionEnabled={motion.enabled} />
        <Services t={t.services} items={services} stack={techStack} />
        <Method t={t.method} steps={methodSteps} motionEnabled={motion.enabled} />
        {hasOffers && <Offers t={t.offers} items={offers} onSelectOffer={handleSelectOffer} />}
        {hasTeam && <Team t={t.team} members={team} />}
        {hasTestimonials && <Testimonials t={t.testimonials} items={testimonials} />}
        <Faq t={t.faq} items={faqItems} />
        <Contact t={t.contact} prefill={contactPrefill} />
      </main>
      <Footer
        t={t.footer}
        nav={t.nav}
        hasProjects={hasProjects}
        hasOffers={hasOffers}
        hasTeam={hasTeam}
        onOpenPrivacy={openPrivacy}
      />
      {settings.whatsapp.number && <WhatsAppButton t={t.whatsapp} url={buildWhatsAppLink(settings)} />}
      <MotionToggle enabled={motion.enabled} onToggle={motion.toggle} />
      <ProjectModal project={selectedProject} t={t.projects} onClose={closeProject} onDiscuss={handleDiscussProject} />
      <LegalModal open={privacyOpen} onClose={closePrivacy} />
    </div>
  );
}

export default App;
