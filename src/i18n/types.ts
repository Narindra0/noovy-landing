export interface Dictionary {
  skipToContent: string;
  nav: {
    services: string;
    offers: string;
    projects: string;
    method: string;
    team: string;
    faq: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    toggleThemeToDark: string;
    toggleThemeToLight: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    leadPrefix: string;
    rotatingWords: string[];
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    highlights: string[];
  };
  trust: {
    zonesLabel: string;
    headline: string;
    subline: string;
  };
  services: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stackLabel: string;
    advisoryCta: string;
  };
  offers: {
    eyebrow: string;
    title: string;
    subtitle: string;
    pricePrefix: string;
    currencyLabel: string;
    popularBadge: string;
    cta: string;
    note: string;
    quotePreview: {
      eyebrow: string;
      title: string;
      subtitle: string;
      sheetLabel: string;
      validity: string;
      totalLabel: string;
      scheduleLabel: string;
      cta: string;
    };
  };
  projects: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allFilter: string;
    showAllGrid: string;
    showReel: string;
    prev: string;
    next: string;
    roleLabel: string;
    resultLabel: string;
    viewDetails: string;
    modalClose: string;
    modalContext: string;
    modalDeliverables: string;
    modalStack: string;
    modalCta: string;
  };
  method: {
    eyebrow: string;
    title: string;
    subtitle: string;
    prev: string;
    next: string;
    deliverableLabel: string;
    panelsRegionLabel: string;
  };
  team: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
    prev: string;
    next: string;
    goTo: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    directCta: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    reassurance: string[];
    formTitle: string;
    formSubtitle: string;
    fields: {
      name: string;
      namePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      phoneOptional: string;
      need: string;
      needPlaceholder: string;
      budget: string;
      budgetPlaceholder: string;
      message: string;
      messagePlaceholder: string;
    };
    needOptions: string[];
    budgetOptions: string[];
    submit: string;
    submitting: string;
    privacyNote: string;
    successTitle: string;
    successMessage: string;
    previewSuccessNote: string;
    sendAnother: string;
    errorGeneric: string;
    errors: {
      nameRequired: string;
      emailInvalid: string;
      needRequired: string;
      budgetRequired: string;
      messageRequired: string;
    };
  };
  footer: {
    description: string;
    navigationTitle: string;
    offersTitle: string;
    contactTitle: string;
    legalNotice: string;
    privacyPolicy: string;
    rights: string;
    madeIn: string;
  };
  whatsapp: {
    ariaLabel: string;
    tooltip: string;
  };
}
