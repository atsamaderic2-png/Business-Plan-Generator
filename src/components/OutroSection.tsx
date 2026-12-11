import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  Mail,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { BusinessPlanContent, Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { PORTFOLIO_URL, generateQrDataUrl } from '../utils/qrAndFlyer';
import { EditorialImage } from './EditorialImage';

interface OutroSectionProps {
  content: BusinessPlanContent;
  language: Language;
  onDownloadPdf: (lang: Language) => void;
  onDownloadContract: (lang: Language) => void;
  onDownloadVisitCard: (lang: Language) => void;
  onDownloadFlyer: (lang: Language) => void;
  onPrint: () => void;
  generatingLang: Language | null;
  generatingContractLang: Language | null;
  generatingVisitCardLang: Language | null;
  generatingFlyerLang: Language | null;
}

export function OutroSection({
  content,
  language,
  onDownloadPdf,
  onDownloadContract,
  onDownloadVisitCard,
  onDownloadFlyer,
  onPrint,
  generatingLang,
  generatingContractLang,
  generatingVisitCardLang,
  generatingFlyerLang,
}: OutroSectionProps) {
  const { outro, appendix, meta, toolbar } = content;
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrDataUrl(PORTFOLIO_URL, '#000000', '#FFFFFF', 400).then((url) => {
      if (active) setQrUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const exhibitAssets = [
    {
      src: BUSINESS_PLAN_ASSETS.servicesShowcase,
      aspect: 'aspect-[4/3]',
    },
    {
      src: BUSINESS_PLAN_ASSETS.visitCardBack,
      aspect: 'aspect-[4/3]',
    },
    {
      src: BUSINESS_PLAN_ASSETS.schoolIdQr,
      aspect: 'aspect-[4/3]',
    },
  ];

  return (
    <footer className="print-break-before relative bg-[#18222F] text-white">
      {/* Curved Wave Entering Outro */}
      <div className="bg-[#FBF9F5]" aria-hidden="true">
        <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="block h-10 w-full">
          <path d="M0,24 C420,62 960,-6 1440,34 L1440,56 L0,56 Z" fill="#18222F" />
        </svg>
      </div>

      {/* Outro Hero Banner & Closing Mandate */}
      <div className="mx-auto max-w-[1200px] px-6 py-14 lg:py-20">
        <div className="mb-10 flex items-center gap-4 border-b border-white/15 pb-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#7DD3FC]/40 bg-white/10 font-mono text-sm font-bold text-[#7DD3FC]">
            {outro.index}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#7DD3FC]">
              {outro.kicker}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {outro.title}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-4 text-base leading-[1.8] text-slate-200">
              {outro.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="rounded-3xl border border-[#34D399]/30 bg-gradient-to-br from-white/5 to-[#0F766E]/20 px-6 py-5">
              <blockquote className="font-serif text-xl italic leading-relaxed text-white sm:text-2xl">
                {outro.closingQuote}
              </blockquote>
              <p className="font-cursive mt-2.5 text-2xl font-bold text-[#6EE7B7]">
                {language === 'fr'
                  ? 'Bâtir l’avenir numérique du Cameroun, une entreprise à la fois.'
                  : 'Building Cameroon’s digital future, one business at a time.'}
              </p>
            </div>

            {/* Official Founder Authorization Lockup: Logo, Signature & Studio Stamp */}
            <div className="rounded-3xl border border-white/25 bg-white p-5 text-[#18222F] shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-3">
                <div className="h-10 w-24 overflow-hidden">
                  <img
                    src={BUSINESS_PLAN_ASSETS.logo}
                    alt="AtsamaDr official brand logo"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain object-left"
                  />
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#0369A1]">
                  {language === 'fr' ? 'Visa Officiel du Fondateur' : 'Official Founder Sign-Off'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
                <div>
                  <div className="flex h-20 items-center justify-start border-b border-[#CBD5E1] pb-2">
                    <img
                      src={BUSINESS_PLAN_ASSETS.signature}
                      alt="Official signature of Atsama Owona Jules Deric"
                      referrerPolicy="no-referrer"
                      className="max-h-16 w-auto object-contain"
                    />
                  </div>
                  <p className="mt-2 font-serif text-base font-semibold text-[#18222F]">
                    {outro.signatureName}
                  </p>
                  <p className="text-xs text-[#475467]">{outro.signatureRole}</p>
                </div>

                <div className="flex flex-col items-start sm:items-end">
                  <div className="flex h-24 w-28 items-center justify-center">
                    <img
                      src={BUSINESS_PLAN_ASSETS.stamp}
                      alt="Official AtsamaDr studio round stamp (Léproserie Dibamba, Douala)"
                      referrerPolicy="no-referrer"
                      className="max-h-24 w-auto object-contain"
                    />
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#5C6672]">
                    {language === 'fr' ? 'Cachet Officiel · AtsamaDr' : 'Official Studio Stamp · AtsamaDr'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            {/* Concise Icon-Led Investor Commitment Summary */}
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6">
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#6EE7B7]">
                    {language === 'fr' ? 'Synthèse Exécutive' : 'Investor Execution Summary'}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                    {language === 'fr' ? 'Fondamentaux Financiers An 1' : 'Year 1 Financial Fundamentals'}
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#38BDF8]/15 text-[#7DD3FC]">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    Icon: ShieldCheck,
                    label: language === 'fr' ? 'Capital Requis' : 'Capital Required',
                    val: '1,430,000 FCFA',
                    frVal: '1 430 000 FCFA',
                    note: language === 'fr' ? 'Équipement, fibre & terrain' : 'Equipment, internet & field ops',
                  },
                  {
                    Icon: TrendingUp,
                    label: language === 'fr' ? 'Bénéfice Net An 1' : 'Year 1 Net Profit',
                    val: '3,720,000 FCFA',
                    frVal: '3 720 000 FCFA',
                    note: language === 'fr' ? 'Sur 5 750 000 FCFA de revenus' : 'On 5,750,000 FCFA gross revenue',
                  },
                  {
                    Icon: CheckCircle2,
                    label: language === 'fr' ? 'Multiplicateur Revenus' : 'Revenue Multiple',
                    val: '4.0x Capital',
                    frVal: '4,0x Capital',
                    note: language === 'fr' ? '2,83 FCFA par franc dépensé' : '2.83 FCFA return per franc spent',
                  },
                  {
                    Icon: Clock,
                    label: language === 'fr' ? 'Seuil de Retour' : 'Capital Recovery',
                    val: '4 – 5 Months',
                    frVal: '4 – 5 Mois',
                    note: language === 'fr' ? 'Trésorerie positive dès le Mois 2' : 'Cash positive from Month 2',
                  },
                ].map(({ Icon, label, val, frVal, note }) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-[#111A27] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider text-slate-400">
                        {label}
                      </span>
                      <Icon className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                    </div>
                    <p className="mt-1.5 font-mono text-lg font-bold text-white tabular-nums">
                      {language === 'fr' ? frVal : val}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">{note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* PDF Export Action Box inside Outro */}
            <div className="no-print rounded-3xl border border-white/20 bg-white/5 p-6">
              <h3 className="font-serif text-xl font-semibold text-white">
                {outro.ctaHeadline}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">{outro.ctaSub}</p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onDownloadPdf('en')}
                  disabled={generatingLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
                    language === 'en'
                      ? 'bg-[#38BDF8] text-[#0F172A] hover:bg-[#7DD3FC]'
                      : 'border border-white/25 bg-transparent text-white hover:bg-white/10'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{generatingLang === 'en' ? toolbar.generating : toolbar.downloadEn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadPdf('fr')}
                  disabled={generatingLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
                    language === 'fr'
                      ? 'bg-[#38BDF8] text-[#0F172A] hover:bg-[#7DD3FC]'
                      : 'border border-white/25 bg-transparent text-white hover:bg-white/10'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{generatingLang === 'fr' ? toolbar.generating : toolbar.downloadFr}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadContract('en')}
                  disabled={generatingContractLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] ${
                    language === 'en'
                      ? 'bg-[#10B981] text-[#0F172A] hover:bg-[#34D399]'
                      : 'border border-[#34D399]/50 bg-transparent text-[#6EE7B7] hover:bg-[#10B981]/15'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {generatingContractLang === 'en'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Contrat de Service (EN)'
                        : 'Service Contract (EN)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadContract('fr')}
                  disabled={generatingContractLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] ${
                    language === 'fr'
                      ? 'bg-[#10B981] text-[#0F172A] hover:bg-[#34D399]'
                      : 'border border-[#34D399]/50 bg-transparent text-[#6EE7B7] hover:bg-[#10B981]/15'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {generatingContractLang === 'fr'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Contrat de Service (FR)'
                        : 'Service Contract (FR)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadVisitCard('en')}
                  disabled={generatingVisitCardLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
                    language === 'en'
                      ? 'bg-white text-[#18222F] hover:bg-slate-100'
                      : 'border border-white/30 bg-transparent text-white hover:bg-white/10'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <CreditCard className={`h-3.5 w-3.5 ${language === 'en' ? 'text-[#0369A1]' : 'text-[#7DD3FC]'}`} aria-hidden="true" />
                  <span>
                    {generatingVisitCardLang === 'en'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Carte Visite (EN)'
                        : 'Visit Card (EN)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadVisitCard('fr')}
                  disabled={generatingVisitCardLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
                    language === 'fr'
                      ? 'bg-white text-[#18222F] hover:bg-slate-100'
                      : 'border border-white/30 bg-transparent text-white hover:bg-white/10'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <CreditCard className={`h-3.5 w-3.5 ${language === 'fr' ? 'text-[#0369A1]' : 'text-[#7DD3FC]'}`} aria-hidden="true" />
                  <span>
                    {generatingVisitCardLang === 'fr'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Carte Visite (FR)'
                        : 'Visit Card (FR)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadFlyer('en')}
                  disabled={generatingFlyerLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] ${
                    language === 'en'
                      ? 'bg-[#F59E0B] text-[#18222F] hover:bg-[#FBBF24]'
                      : 'border border-[#F59E0B]/60 bg-transparent text-[#FDE68A] hover:bg-[#F59E0B]/15'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <Sparkles className={`h-3.5 w-3.5 ${language === 'en' ? 'text-[#18222F]' : 'text-[#FDE68A]'}`} aria-hidden="true" />
                  <span>
                    {generatingFlyerLang === 'en'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Flyer Services (EN)'
                        : 'Services Flyer (EN)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadFlyer('fr')}
                  disabled={generatingFlyerLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] ${
                    language === 'fr'
                      ? 'bg-[#F59E0B] text-[#18222F] hover:bg-[#FBBF24]'
                      : 'border border-[#F59E0B]/60 bg-transparent text-[#FDE68A] hover:bg-[#F59E0B]/15'
                  } disabled:cursor-wait disabled:opacity-60`}
                >
                  <Sparkles className={`h-3.5 w-3.5 ${language === 'fr' ? 'text-[#18222F]' : 'text-[#FDE68A]'}`} aria-hidden="true" />
                  <span>
                    {generatingFlyerLang === 'fr'
                      ? toolbar.generating
                      : language === 'fr'
                        ? 'Flyer Services (FR)'
                        : 'Services Flyer (FR)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onPrint}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/25 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{toolbar.printView}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Appendices A, B, C */}
        <div className="mt-16 border-t border-white/15 pt-12">
          <h3 className="font-serif text-2xl font-semibold text-white">
            {appendix.title}
          </h3>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Appendix A */}
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 lg:col-span-5">
              <h4 className="font-serif text-lg font-semibold text-[#7DD3FC]">
                {appendix.appA.title}
              </h4>
              <dl className="mt-4 divide-y divide-white/10 text-sm">
                {appendix.appA.rows.map((r) => (
                  <div key={r.dept} className="py-3">
                    <dt className="font-semibold text-white">{r.dept}</dt>
                    <dd className="mt-1 font-mono text-xs leading-relaxed text-slate-300">
                      {r.details}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Appendix B */}
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 lg:col-span-3">
              <h4 className="font-serif text-lg font-semibold text-[#7DD3FC]">
                {appendix.appB.title}
              </h4>
              <div className="mt-4 space-y-4 text-sm">
                <div>
                  <p className="text-xs text-slate-400">{appendix.appB.portfolioLabel}</p>
                  <a
                    href={meta.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 font-medium text-white underline underline-offset-4 hover:text-[#7DD3FC]"
                  >
                    <span>atsama-dr.vercel.app/#work</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{appendix.appB.testimonialsLabel}</p>
                  <a
                    href={meta.testimonialsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 font-medium text-white underline underline-offset-4 hover:text-[#7DD3FC]"
                  >
                    <span>atsama-dr.vercel.app/testimonials</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Appendix C: Contact & Official Social Pages (Atsama Deric) */}
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 lg:col-span-4">
              <h4 className="font-serif text-lg font-semibold text-[#7DD3FC]">
                {appendix.appC.title}
              </h4>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">{appendix.appC.nameLabel}</dt>
                  <dd className="mt-0.5 font-medium text-white">{meta.preparedBy}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">{appendix.appC.locationLabel}</dt>
                  <dd className="mt-0.5 text-slate-200">{meta.location}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">{appendix.appC.emailLabel}</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${meta.email}`}
                      className="inline-flex items-center gap-1.5 text-white underline underline-offset-4 hover:text-[#7DD3FC]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{meta.email}</span>
                    </a>
                  </dd>
                </div>
                <div className="border-t border-white/10 pt-3">
                  <dt className="text-xs text-slate-400">
                    {language === 'fr' ? 'Réseaux Officiels (Atsama Deric)' : 'Official Pages (Atsama Deric)'}
                  </dt>
                  <dd className="mt-2 grid grid-cols-1 gap-2 text-xs text-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#0A66C2] text-[10px] font-bold text-white">in</span>
                      <span>LinkedIn: <strong className="text-white">Atsama Deric</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-[#DC2626] text-[9px] font-bold text-white">▶</span>
                      <span>YouTube: <strong className="text-white">Atsama Deric</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-[11px] font-bold text-white">f</span>
                      <span>Facebook: <strong className="text-white">Atsama Deric</strong></span>
                    </div>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Appendix D: Official Visual Attachments & Scannable Portfolio QR Exhibit */}
          <div className="mt-12 border-t border-white/15 pt-10">
            <div className="mb-6">
              <h4 className="font-serif text-xl font-semibold text-[#7DD3FC]">
                {appendix.appD.title}
              </h4>
              <p className="mt-1 text-sm text-slate-300">{appendix.appD.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {appendix.appD.exhibits.map((ex, idx) => {
                if (idx < 3) {
                  const media = exhibitAssets[idx];
                  return (
                    <article
                      key={ex.code}
                      className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/5 p-4"
                    >
                      <div>
                        <EditorialImage
                          src={media.src}
                          alt={ex.title}
                          aspectClass={media.aspect}
                          variant="rounded"
                          className="[&_div]:border-white/20"
                        />
                        <p className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                          {ex.code}
                        </p>
                        <h5 className="mt-1 font-serif text-base font-semibold text-white">
                          {ex.title}
                        </h5>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {ex.caption}
                        </p>
                      </div>
                    </article>
                  );
                }

                // Exhibit D4: Dynamic Live Portfolio QR Credential Pass
                return (
                  <article
                    key={ex.code}
                    className="flex flex-col justify-between rounded-3xl border border-[#38BDF8]/40 bg-white p-5 text-[#18222F]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                          {ex.code}
                        </span>
                        <QrCode className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
                      </div>
                      <h5 className="mt-1 font-serif text-base font-semibold text-[#18222F]">
                        {ex.title}
                      </h5>

                      <a
                        href={PORTFOLIO_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-transform hover:scale-[1.02]"
                      >
                        {qrUrl ? (
                          <img
                            src={qrUrl}
                            alt="Scannable QR linking directly to https://atsama-dr.vercel.app/#work"
                            className="h-32 w-32 object-contain"
                          />
                        ) : (
                          <div className="h-32 w-32 bg-slate-200" />
                        )}
                        <span className="mt-2 font-mono text-[10px] font-semibold text-[#0369A1]">
                          atsama-dr.vercel.app/#work
                        </span>
                      </a>

                      <p className="mt-3 text-xs leading-relaxed text-[#475467]">
                        {ex.caption}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-400">
            <div className="space-y-1">
              <p>© {new Date().getFullYear()} Atsama Dev · {meta.preparedBy}</p>
              <p>{meta.location} · {meta.date}</p>
            </div>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2 text-left transition-colors hover:border-[#38BDF8]/50 hover:bg-white/10"
            >
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt="Scan to open https://atsama-dr.vercel.app/#work"
                  className="h-14 w-14 rounded-lg bg-white p-1 object-contain"
                />
              ) : (
                <div className="h-14 w-14 rounded-lg bg-slate-200" />
              )}
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
                  {language === 'fr' ? 'Scanner le Portfolio' : 'Scan Live Portfolio'}
                </p>
                <p className="mt-0.5 font-mono text-xs font-medium text-white">
                  https://atsama-dr.vercel.app/#work
                </p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
