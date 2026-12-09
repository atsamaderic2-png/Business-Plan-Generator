import { Download, Printer, Globe } from 'lucide-react';
import { BusinessPlanContent, Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { EditorialImage } from './EditorialImage';

interface HeroIntroProps {
  content: BusinessPlanContent;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onDownloadPdf: (lang: Language) => void;
  onPrint: () => void;
  generatingLang: Language | null;
}

export function HeroIntro({
  content,
  language,
  onLanguageChange,
  onDownloadPdf,
  onPrint,
  generatingLang,
}: HeroIntroProps) {
  const { meta, hero, toolbar } = content;

  return (
    <section id="top" className="relative overflow-hidden bg-[#FBF9F5]">
      {/* Operational Document Control Ribbon */}
      <div className="no-print border-b border-[#E5E0D5] bg-[#F4F0E8]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467]">
              <Globe className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
              <span>{toolbar.languageLabel}:</span>
            </span>
            <div
              className="inline-flex items-center rounded-xl border border-[#DCD5C7] bg-[#EBE5D9] p-0.5"
              role="group"
              aria-label={toolbar.languageLabel}
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                  language === 'en'
                    ? 'bg-white text-[#18222F] shadow-xs'
                    : 'text-[#5C6672] hover:text-[#18222F]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('fr')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                  language === 'fr'
                    ? 'bg-white text-[#18222F] shadow-xs'
                    : 'text-[#5C6672] hover:text-[#18222F]'
                }`}
              >
                Français
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onDownloadPdf('en')}
              disabled={generatingLang !== null}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                language === 'en'
                  ? 'border-[#0369A1] bg-[#0369A1] text-white hover:bg-[#075985]'
                  : 'border-[#D5CEC0] bg-white text-[#18222F] hover:border-[#18222F]'
              } disabled:cursor-wait disabled:opacity-60`}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{generatingLang === 'en' ? toolbar.generating : toolbar.downloadEn}</span>
            </button>

            <button
              type="button"
              onClick={() => onDownloadPdf('fr')}
              disabled={generatingLang !== null}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                language === 'fr'
                  ? 'border-[#0369A1] bg-[#0369A1] text-white hover:bg-[#075985]'
                  : 'border-[#D5CEC0] bg-white text-[#18222F] hover:border-[#18222F]'
              } disabled:cursor-wait disabled:opacity-60`}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{generatingLang === 'fr' ? toolbar.generating : toolbar.downloadFr}</span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#D5CEC0] bg-white px-4 py-2 text-xs font-medium text-[#344054] transition-colors duration-150 hover:border-[#18222F] hover:text-[#18222F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{toolbar.printView}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle ambient background circles breaking rigid rectangular geometry */}
      <div className="pointer-events-none relative mx-auto max-w-[1200px]">
        <div className="absolute -right-24 top-12 h-72 w-72 rounded-full bg-[#E6F3FA]/60 blur-2xl" />
      </div>

      {/* Cover / Intro Dossier */}
      <div className="relative z-10 mx-auto max-w-[1200px] px-6 pb-16 pt-12 lg:pb-20">
        {/* Top Masthead with Official AtsamaDr Logo & Document Metadata */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#DED8CB] pb-8 md:flex-row md:items-end">
          <div className="flex items-center gap-6">
            <div className="h-20 w-28 overflow-hidden rounded-2xl border border-[#DED8CB] bg-white p-2 shadow-xs">
              <img
                src={BUSINESS_PLAN_ASSETS.logo}
                alt="AtsamaDr official brand logo"
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0369A1]">
                {meta.documentTag}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#18222F]">
                {meta.title}
              </p>
              <p className="text-sm text-[#475467]">{meta.subtitle}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs sm:grid-cols-4 md:text-right">
            <div>
              <dt className="text-[#667085]">{meta.preparedByLabel}</dt>
              <dd className="mt-0.5 font-semibold text-[#18222F]">{meta.preparedBy}</dd>
            </div>
            <div>
              <dt className="text-[#667085]">{meta.locationLabel}</dt>
              <dd className="mt-0.5 font-semibold text-[#18222F]">{meta.location}</dd>
            </div>
            <div>
              <dt className="text-[#667085]">{meta.dateLabel}</dt>
              <dd className="mt-0.5 font-semibold text-[#18222F]">{meta.date}</dd>
            </div>
            <div>
              <dt className="text-[#667085]">{meta.portfolioLabel}</dt>
              <dd className="mt-0.5 font-semibold text-[#0369A1]">
                <a
                  href={meta.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  atsama-dr.vercel.app
                </a>
              </dd>
            </div>
          </dl>
        </div>

        {/* Asymmetric Editorial Hero Split: Narrative + Curves + Arched Founder Plate */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C6672]">
                {hero.eyebrow}
              </p>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#18222F] sm:text-5xl">
                {hero.headline}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#344054] sm:text-lg">
                {hero.lead}
              </p>
            </div>

            <div className="mt-8 rounded-2xl border-l-4 border-[#0369A1] bg-gradient-to-r from-[#F2F7FA] to-[#ECFDF5]/60 px-6 py-5">
              <blockquote className="font-serif text-lg italic leading-relaxed text-[#18222F] sm:text-xl">
                {hero.quote}
              </blockquote>
              <p className="font-cursive mt-2 text-2xl font-bold text-[#0F766E]">
                {language === 'fr'
                  ? 'Atsama Owona Jules Deric — Bâtir le numérique au Cameroun'
                  : 'Atsama Owona Jules Deric — Crafted with precision in Yassa'}
              </p>
            </div>

            {/* Cover Software UI Preview matching exact natural 10/7 ratio */}
            <div className="mt-8">
              <EditorialImage
                src={BUSINESS_PLAN_ASSETS.coverSoftware}
                alt="DevLedger Studio dark-mode bilingual software receipt interface from atsama-dr.vercel.app"
                caption={hero.studioCaption}
                aspectClass="aspect-[10/7]"
                variant="wave-card"
              />
            </div>
          </div>

          {/* Right Column: Arched Editorial Founder Frame */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-t-[160px] rounded-b-3xl border border-[#DED8CB] bg-white p-5 shadow-xs">
              <EditorialImage
                src={BUSINESS_PLAN_ASSETS.founderPortrait}
                alt="Atsama Owona Jules Deric seated at his software development and design workstation with dual code monitors"
                caption={hero.founderCaption}
                aspectClass="aspect-[3/4]"
                objectPosition="object-top"
                variant="arch"
                className="flex-1"
              />
              <div className="mt-5 border-t border-[#ECE7DC] pt-4 text-xs leading-relaxed text-[#475467]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#18222F]">{meta.preparedBy}</span>
                  <span className="text-[#0369A1]">{meta.email}</span>
                </div>
                <p className="mt-1 text-[#667085]">{meta.location}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#F1EDE4] pt-2.5 text-[11px] font-medium text-[#344054]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#0A66C2] text-[9px] font-bold text-white">in</span>
                    <span>LinkedIn: Atsama Deric</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#DC2626] text-[8px] font-bold text-white">▶</span>
                    <span>YouTube: Atsama Deric</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1877F2] text-[10px] font-bold text-white">f</span>
                    <span>Facebook: Atsama Deric</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Curved Investor KPI Strip */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hero.kpis.map((kpi, idx) => (
            <div
              key={kpi.label}
              className={`rounded-2xl border p-6 transition-shadow ${
                idx === 2
                  ? 'border-[#18222F] bg-[#18222F] text-white shadow-sm'
                  : 'border-[#DED8CB] bg-white text-[#18222F]'
              }`}
            >
              <p
                className={`text-xs font-medium uppercase tracking-[0.08em] ${
                  idx === 2 ? 'text-[#7DD3FC]' : 'text-[#5C6672]'
                }`}
              >
                {kpi.label}
              </p>
              <p
                className={`mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
                  idx === 2 ? 'text-white' : 'text-[#18222F]'
                }`}
              >
                {kpi.value}
              </p>
              <p
                className={`mt-1.5 text-xs ${
                  idx === 2 ? 'text-slate-300' : 'text-[#667085]'
                }`}
              >
                {kpi.sublabel}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Organic Curved SVG Wave Transition out of Hero */}
      <svg
        viewBox="0 0 1440 52"
        preserveAspectRatio="none"
        className="block h-10 w-full text-white"
        aria-hidden="true"
      >
        <path
          d="M0,18 C360,54 1020,-8 1440,32 L1440,52 L0,52 Z"
          fill="#F4F0E8"
          opacity="0.45"
        />
        <path
          d="M0,30 C440,0 960,54 1440,18"
          fill="none"
          stroke="#DED8CB"
          strokeWidth="2"
        />
      </svg>
    </section>
  );
}
