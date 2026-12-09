export type Language = 'en' | 'fr';

export interface CapitalItem {
  item: string;
  cost: number;
  costLabel: string;
  purpose: string;
}

export interface RevenueStream {
  label: string;
  amount: number;
  amountLabel: string;
  sharePercent: number;
  details: string[];
}

export interface ServicePackage {
  name: string;
  price: string;
  delivery: string;
  description: string;
  highlight?: boolean;
}

export interface ServiceDepartment {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  intro: string;
  whyItMatters?: string;
  packages: ServicePackage[];
}

export interface CompetitiveRow {
  criterion: string;
  agencies: string;
  facebookFreelancers: string;
  cyberCafes: string;
  atsamaDev: string;
}

export interface RiskItem {
  risk: string;
  level: string;
  mitigation: string;
}

export interface TimelinePhase {
  phase: string;
  days: string;
  title: string;
  target: string;
  actions: string[];
}

export interface CashFlowPoint {
  month: string;
  shortLabel: string;
  revenue: number;
  expenses: number;
  netMonthly: number;
  note: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  stack: string;
  imageKey: 'devledgerReceipt' | 'hotelSuite' | 'doualaPort' | 'visitCardFront' | 'visitCardBack' | 'devledgerQr' | 'brandSignage';
  summary: string;
  liveUrl?: string;
}

export interface BusinessPlanContent {
  portfolioShowcase?: {
    title: string;
    subtitle: string;
    projects: PortfolioProject[];
  };
  meta: {
    documentTag: string;
    title: string;
    subtitle: string;
    preparedByLabel: string;
    preparedBy: string;
    locationLabel: string;
    location: string;
    emailLabel: string;
    email: string;
    portfolioLabel: string;
    portfolioUrl: string;
    testimonialsUrl: string;
    dateLabel: string;
    date: string;
  };
  nav: {
    overview: string;
    market: string;
    services: string;
    financials: string;
    roadmap: string;
    downloadPdf: string;
  };
  toolbar: {
    readingProgress: string;
    languageLabel: string;
    downloadEn: string;
    downloadFr: string;
    printView: string;
    generating: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    lead: string;
    founderCaption: string;
    studioCaption: string;
    quote: string;
    kpis: Array<{
      label: string;
      value: string;
      sublabel: string;
    }>;
  };
  sec1: {
    index: string;
    title: string;
    kicker: string;
    opening: string[];
    pillars: Array<{
      num: string;
      title: string;
      body: string;
    }>;
    closingParagraphs: string[];
    pullQuote: string;
    targetsTitle: string;
    targets: string[];
    investorDealTitle: string;
    investorDealRows: Array<{ label: string; value: string }>;
    imageCaption: string;
  };
  sec2: {
    index: string;
    title: string;
    kicker: string;
    paragraphs: string[];
    techStackTitle: string;
    techStack: Array<{ category: string; tools: string }>;
    oneLineLabel: string;
    oneLine: string;
    portraitCaption: string;
  };
  sec3: {
    index: string;
    title: string;
    kicker: string;
    intro: string;
    problems: Array<{
      title: string;
      body: string;
    }>;
    bridgeStatement: string;
    targetMarketTitle: string;
    targetSegments: Array<{
      segment: string;
      detail: string;
    }>;
    marketMathTitle: string;
    marketMath: string;
    imageCaption: string;
    marketMetrics: Array<{ label: string; value: string; note: string }>;
  };
  sec4: {
    index: string;
    title: string;
    kicker: string;
    intro: string;
    departments: ServiceDepartment[];
    maintenance: {
      code: string;
      title: string;
      price: string;
      description: string;
    };
    paymentTermsTitle: string;
    paymentTerms: string;
    imageCaption: string;
  };
  sec5: {
    index: string;
    title: string;
    kicker: string;
    intro: string;
    strategies: Array<{
      title: string;
      channel: string;
      description: string;
    }>;
    imageCaption: string;
  };
  sec6: {
    index: string;
    title: string;
    kicker: string;
    introParagraphs: string[];
    advantagesTitle: string;
    advantages: Array<{
      title: string;
      detail: string;
    }>;
    matrixTitle: string;
    matrixHeaders: {
      criterion: string;
      agencies: string;
      freelancers: string;
      cybers: string;
      atsama: string;
    };
    matrixRows: CompetitiveRow[];
    imageCaption: string;
  };
  sec7: {
    index: string;
    title: string;
    kicker: string;
    intro: string;
    steps: Array<{
      step: string;
      title: string;
      detail: string;
    }>;
    workspaceNote: string;
    toolchainLabel: string;
    toolchain: string;
    imageCaption: string;
  };
  sec8: {
    index: string;
    title: string;
    kicker: string;
    paragraphs: string[];
    roles: Array<{
      stage: string;
      role: string;
      compensation: string;
      scope: string;
    }>;
    schoolAppCaption: string;
  };
  sec9: {
    index: string;
    title: string;
    kicker: string;
    sub91: {
      title: string;
      subtitle: string;
      headers: { item: string; cost: string; purpose: string };
      items: CapitalItem[];
      totalLabel: string;
      totalValue: string;
    };
    sub92: {
      title: string;
      subtitle: string;
      streams: RevenueStream[];
      totalFormula: string;
    };
    sub93: {
      title: string;
      subtitle: string;
      expenditureTitle: string;
      expenditureRows: Array<{ label: string; amount: string }>;
      totalSpentLabel: string;
      totalSpentValue: string;
      revenueTitle: string;
      revenueRows: Array<{ label: string; amount: string }>;
      totalGainedLabel: string;
      totalGainedValue: string;
      netProfitLabel: string;
      netProfitValue: string;
      plainEnglishTitle: string;
      plainEnglishBullets: string[];
    };
    sub94: {
      title: string;
      subtitle: string;
      narratives: string[];
      chartTitle: string;
      chartSubtitle: string;
      cashFlowData: CashFlowPoint[];
    };
    imageCaption: string;
  };
  sec10: {
    index: string;
    title: string;
    kicker: string;
    headers: { risk: string; level: string; mitigation: string };
    items: RiskItem[];
    imageCaption: string;
  };
  sec11: {
    index: string;
    title: string;
    kicker: string;
    phases: TimelinePhase[];
    imageCaption: string;
  };
  outro: {
    index: string;
    title: string;
    kicker: string;
    paragraphs: string[];
    closingQuote: string;
    signatureName: string;
    signatureRole: string;
    horizonCaption: string;
    ctaHeadline: string;
    ctaSub: string;
  };
  appendix: {
    title: string;
    appA: {
      title: string;
      rows: Array<{ dept: string; details: string }>;
    };
    appB: {
      title: string;
      portfolioLabel: string;
      testimonialsLabel: string;
    };
    appC: {
      title: string;
      nameLabel: string;
      locationLabel: string;
      emailLabel: string;
    };
    appD: {
      title: string;
      subtitle: string;
      exhibits: Array<{
        code: string;
        title: string;
        caption: string;
      }>;
    };
  };
}
