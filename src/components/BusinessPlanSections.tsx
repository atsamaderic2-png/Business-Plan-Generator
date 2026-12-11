import { useState } from 'react';
import {
  Briefcase,
  Building2,
  Code2,
  Crown,
  EyeOff,
  FileWarning,
  Flag,
  Footprints,
  Globe,
  GraduationCap,
  Handshake,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Palette,
  Rocket,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Stethoscope,
  Target,
  TrendingUp,
  Utensils,
  Video,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';
import { BusinessPlanContent, Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { EditorialImage } from './EditorialImage';
import { PromotionalFlyer } from './PromotionalFlyer';
import {
  CapitalAllocationChart,
  CashFlowChart,
  RevenueAndProfitChart,
  ThreePillarDiagram,
} from './BusinessPlanCharts';

interface BusinessPlanSectionsProps {
  content: BusinessPlanContent;
  language: Language;
}

function SectionHeading({
  index,
  kicker,
  title,
}: {
  index: string;
  kicker: string;
  title: string;
}) {
  return (
    <div className="mb-10 flex items-center gap-4 border-b border-[#DED8CB] pb-6">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#0369A1]/30 bg-[#F0F8FC] font-mono text-sm font-bold text-[#0369A1]">
        {index}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#5C6672]">
          {kicker}
        </p>
        <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#18222F] sm:text-4xl">
          {title}
        </h2>
      </div>
    </div>
  );
}

function CurvedSectionDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div className="py-2" aria-hidden="true">
      <svg
        viewBox="0 0 1200 32"
        preserveAspectRatio="none"
        className={`h-6 w-full ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <path
          d="M0,16 Q300,2 600,16 T1200,16"
          fill="none"
          stroke="#DCD5C7"
          strokeWidth="1.5"
        />
        <circle cx="600" cy="16" r="4" fill="#0369A1" opacity="0.65" />
      </svg>
    </div>
  );
}

const SEGMENT_ICONS = [GraduationCap, ShoppingBag, Utensils, Stethoscope, Building2, Rocket];
const PROBLEM_ICONS = [EyeOff, FileWarning, Scale];
const MARKETING_ICONS = [
  MessageCircle,
  Footprints,
  Sparkles,
  GraduationCap,
  Video,
  Search,
  Handshake,
  Globe,
  Briefcase,
];
const STEP_ICONS = [MessageSquare, Wallet, Layers, Rocket, Wrench];
const RISK_ICONS = [ShieldAlert, Scale, Zap, Handshake, Lock, ShieldCheck];
const ROADMAP_ICONS = [Flag, Video, Globe];

export function BusinessPlanSections({ content, language }: BusinessPlanSectionsProps) {
  const [activeDeptId, setActiveDeptId] = useState<string>('all');
  const { sec1, sec2, sec3, sec4, sec5, sec6, sec7, sec8, sec9, sec10, sec11 } = content;

  const visibleDepartments =
    activeDeptId === 'all'
      ? sec4.departments
      : sec4.departments.filter((d) => d.id === activeDeptId);

  return (
    <div className="mx-auto max-w-[1200px] px-6">
      {/* 01. EXECUTIVE SUMMARY */}
      <section id="executive-summary" className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec1.index} kicker={sec1.kicker} title={sec1.title} />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="max-w-2xl space-y-5 text-base leading-[1.75] text-[#29323D]">
              <p className="drop-cap">{sec1.opening[0]}</p>
              <p>{sec1.opening[1]}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-3">
              {sec1.pillars.map((pillar, i) => {
                const Icon = i === 0 ? Code2 : i === 1 ? Smartphone : Palette;
                return (
                  <article
                    key={pillar.num}
                    className="rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <p className="font-mono text-xs font-semibold text-[#0369A1]">
                        {pillar.num}
                      </p>
                    </div>
                    <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-[#18222F]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475467]">
                      {pillar.body}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="max-w-2xl space-y-4 pt-2 text-base leading-[1.75] text-[#29323D]">
              {sec1.closingParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="my-8 rounded-3xl border border-[#CBE4F2] bg-[#F2F8FC] px-7 py-6">
              <blockquote className="font-serif text-xl italic leading-relaxed text-[#18222F] sm:text-2xl">
                {sec1.pullQuote}
              </blockquote>
            </div>

            <ThreePillarDiagram language={language} />
          </div>

          {/* Asymmetric Margin Rail — Icon-Led Investor Deal & Targets */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[#18222F] bg-[#18222F] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7DD3FC]">
                  {sec1.investorDealTitle}
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#6EE7B7]">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <dl className="mt-4 divide-y divide-white/15">
                {sec1.investorDealRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-4 py-3.5 text-sm"
                  >
                    <dt className="text-slate-300">{row.label}</dt>
                    <dd className="font-mono font-semibold text-white tabular-nums text-right">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                  {sec1.targetsTitle}
                </h3>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#0F766E]">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#344054]">
                {sec1.targets.map((target, idx) => (
                  <li key={idx} className="flex items-start gap-3 border-t border-[#F0ECE3] pt-3 first:border-t-0 first:pt-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#18222F] font-mono text-[10px] font-semibold text-white">
                      0{idx + 1}
                    </span>
                    <span>{target}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      <CurvedSectionDivider />

      {/* 02. COMPANY OVERVIEW & ABOUT THE FOUNDER */}
      <section className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec2.index} kicker={sec2.kicker} title={sec2.title} />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:sticky lg:top-8">
            <div className="rounded-3xl border border-[#DED8CB] bg-white p-4 shadow-sm">
              <EditorialImage
                src={BUSINESS_PLAN_ASSETS.founderWorkstation2}
                alt="Atsama Owona Jules Deric seated at his software development and design workstation with dual code monitors"
                aspectClass="aspect-[3/4]"
                objectPosition="object-top"
                variant="rounded"
              />
              <div className="mt-4 border-t border-[#ECE7DC] pt-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif text-base font-semibold text-[#18222F]">
                    {content.meta.preparedBy}
                  </p>
                  <span className="font-mono text-[11px] font-semibold text-[#0369A1]">
                    Yassa · Douala
                  </span>
                </div>
                <p className="mt-1.5 font-serif text-xs italic leading-relaxed text-[#5C6672]">
                  {sec2.portraitCaption}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="max-w-2xl space-y-5 text-base leading-[1.75] text-[#29323D]">
              {sec2.paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? 'drop-cap' : undefined}>
                  {p}
                </p>
              ))}
            </div>

            <div className="rounded-3xl border border-[#BAE6FD] bg-[#F0F8FC] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0369A1]">
                {sec2.oneLineLabel}
              </p>
              <p className="mt-2 font-serif text-xl font-medium leading-relaxed text-[#18222F]">
                {sec2.oneLine}
              </p>
            </div>

            <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6">
              <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                {sec2.techStackTitle}
              </h3>
              <dl className="mt-4 divide-y divide-[#ECE7DC]">
                {sec2.techStack.map((item) => (
                  <div
                    key={item.category}
                    className="grid grid-cols-1 gap-1 py-3 text-sm sm:grid-cols-12 sm:gap-4"
                  >
                    <dt className="font-semibold text-[#18222F] sm:col-span-5">
                      {item.category}
                    </dt>
                    <dd className="font-mono text-xs text-[#475467] sm:col-span-7 sm:text-sm">
                      {item.tools}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {content.portfolioShowcase && (
          <div className="mt-14 border-t border-[#DED8CB] pt-10">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
                  {content.portfolioShowcase.title}
                </h3>
                <p className="mt-1 text-sm text-[#475467]">
                  {content.portfolioShowcase.subtitle}
                </p>
              </div>
              <a
                href={content.meta.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#0369A1] underline underline-offset-4 hover:text-[#18222F]"
              >
                atsama-dr.vercel.app/#work
              </a>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {content.portfolioShowcase.projects.map((proj) => {
                const imgMap = {
                  devledgerReceipt: BUSINESS_PLAN_ASSETS.introStudio,
                  hotelSuite: BUSINESS_PLAN_ASSETS.hotelSuite,
                  doualaPort: BUSINESS_PLAN_ASSETS.operationsPort,
                  visitCardFront: BUSINESS_PLAN_ASSETS.servicesShowcase,
                  visitCardBack: BUSINESS_PLAN_ASSETS.visitCardBack,
                  devledgerQr: BUSINESS_PLAN_ASSETS.devledgerQr,
                  brandSignage: BUSINESS_PLAN_ASSETS.brandSignage,
                };
                const ratioMap = {
                  devledgerReceipt: 'aspect-[10/7]',
                  hotelSuite: 'aspect-[4/3]',
                  doualaPort: 'aspect-[2/1]',
                  brandSignage: 'aspect-[3/2]',
                  visitCardFront: 'aspect-[4/3]',
                  visitCardBack: 'aspect-[4/3]',
                  devledgerQr: 'aspect-[9/8]',
                };
                return (
                  <article
                    key={proj.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#E5E0D5] bg-white p-4 shadow-xs"
                  >
                    <div>
                      <EditorialImage
                        src={imgMap[proj.imageKey]}
                        alt={`${proj.title} — ${proj.subtitle}`}
                        aspectClass={ratioMap[proj.imageKey]}
                        variant="rounded"
                      />
                      <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] text-[#0369A1]">
                        <span>{proj.category}</span>
                      </div>
                      <h4 className="mt-1 font-serif text-base font-semibold text-[#18222F]">
                        {proj.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#475467]">
                        {proj.summary}
                      </p>
                    </div>
                    <p className="mt-3 border-t border-[#ECE7DC] pt-2 font-mono text-[11px] text-[#5C6672]">
                      {proj.stack}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <CurvedSectionDivider flip />

      {/* 03. MARKET ANALYSIS */}
      <section id="market-analysis" className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec3.index} kicker={sec3.kicker} title={sec3.title} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="max-w-2xl text-base leading-[1.75] text-[#29323D]">
              {sec3.intro}
            </p>

            <div className="mt-8 space-y-5">
              {sec3.problems.map((prob, idx) => {
                const Icon = PROBLEM_ICONS[idx % PROBLEM_ICONS.length];
                return (
                  <article
                    key={prob.title}
                    className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                        {prob.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#475467]">
                      {prob.body}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 rounded-3xl border-l-4 border-[#0369A1] bg-[#F2F8FC] px-6 py-5">
              <p className="font-serif text-xl italic leading-relaxed text-[#18222F]">
                {sec3.bridgeStatement}
              </p>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#0369A1]/25 bg-gradient-to-br from-[#F0F8FC] to-white p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0369A1] text-white">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0369A1]">
                    {language === 'fr' ? 'Pôle Économique Douala' : 'Douala Commercial Demand'}
                  </p>
                  <p className="font-serif text-base font-semibold text-[#18222F]">
                    {language === 'fr'
                      ? 'Transition Mobile & Paiements Locaux'
                      : 'Mobile-First Adoption & MoMo Checkout'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {sec3.marketMetrics.map((m, idx) => {
                const MetricIcon = idx === 0 ? Building2 : idx === 1 ? Smartphone : idx === 2 ? EyeOff : Target;
                return (
                  <div
                    key={m.label}
                    className={`rounded-2xl border p-4 ${
                      idx === 3
                        ? 'border-[#0369A1] bg-[#F0F8FC]'
                        : 'border-[#DED8CB] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] uppercase tracking-wider text-[#667085]">
                        {m.label}
                      </p>
                      <MetricIcon className="h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
                    </div>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#0369A1] tabular-nums">
                      {m.value}
                    </p>
                    <p className="mt-1 text-xs text-[#475467]">{m.note}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Wallet className="h-4.5 w-4.5 text-[#0F766E]" aria-hidden="true" />
                <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                  {sec3.marketMathTitle}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#344054]">
                {sec3.marketMath}
              </p>
            </div>
          </div>
        </div>

        {/* Target Market Grid */}
        <div className="mt-12">
          <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
            {sec3.targetMarketTitle}
          </h3>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sec3.targetSegments.map((seg, idx) => {
              const Icon = SEGMENT_ICONS[idx % SEGMENT_ICONS.length];
              return (
                <div
                  key={seg.segment}
                  className="rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#667085]">
                      <MapPin className="h-3 w-3 text-[#0369A1]" aria-hidden="true" />
                      Douala
                    </span>
                  </div>
                  <h4 className="mt-3 font-serif text-lg font-semibold text-[#18222F]">
                    {seg.segment}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#475467]">
                    {seg.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CurvedSectionDivider />

      {/* 04. PRODUCTS AND SERVICES */}
      <section id="products-services" className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec4.index} kicker={sec4.kicker} title={sec4.title} />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="max-w-xl text-base leading-[1.75] text-[#29323D]">
              {sec4.intro}
            </p>

            {/* Interactive Department Filter Tabs */}
            <div className="no-print mt-6 inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#DCD5C7] bg-[#F1ECE2] p-1">
              <button
                type="button"
                onClick={() => setActiveDeptId('all')}
                className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                  activeDeptId === 'all'
                    ? 'bg-white text-[#18222F] shadow-xs'
                    : 'text-[#5C6672] hover:text-[#18222F]'
                }`}
              >
                {language === 'fr' ? 'Tous les pôles (3)' : 'All Departments (3)'}
              </button>
              {sec4.departments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setActiveDeptId(dept.id)}
                  className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
                    activeDeptId === dept.id
                      ? 'bg-white text-[#18222F] shadow-xs'
                      : 'text-[#5C6672] hover:text-[#18222F]'
                  }`}
                >
                  {dept.code}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {sec4.departments.map((dept, idx) => {
                const DeptSummaryIcon = idx === 0 ? Palette : idx === 1 ? Globe : Smartphone;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setActiveDeptId(dept.id)}
                    className={`flex flex-col items-start rounded-3xl border p-5 text-left transition-all ${
                      activeDeptId === dept.id
                        ? 'border-[#0369A1] bg-[#F0F8FC] shadow-xs'
                        : 'border-[#E5E0D5] bg-white hover:border-[#0369A1]/50'
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#18222F] text-[#7DD3FC]">
                      <DeptSummaryIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-3 font-mono text-[11px] font-semibold text-[#0369A1]">
                      {dept.code}
                    </span>
                    <p className="mt-1 font-serif text-base font-semibold text-[#18222F]">
                      {dept.title}
                    </p>
                    <p className="mt-1 text-xs text-[#5C6672]">{dept.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 space-y-12">
          {visibleDepartments.map((dept, dIdx) => {
            const DeptIcon = dIdx === 0 ? Palette : dIdx === 1 ? Globe : Smartphone;
            return (
              <div key={dept.id} className="print-avoid-break border-t border-[#DED8CB] pt-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div className="flex items-start gap-3.5">
                    <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#18222F] text-white">
                      <DeptIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                        {dept.code} · {dept.subtitle}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-[#18222F]">
                        {dept.title}
                      </h3>
                    </div>
                  </div>
                  <p className="max-w-lg text-sm leading-relaxed text-[#475467]">
                    {dept.intro}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                  {dept.packages.map((pkg) => (
                    <article
                      key={pkg.name}
                      className={`flex flex-col justify-between rounded-3xl border p-6 ${
                        pkg.highlight
                          ? 'border-[#0369A1] bg-[#F4FAFD] shadow-xs'
                          : 'border-[#E5E0D5] bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C6672]">
                          <span>{pkg.delivery}</span>
                          {pkg.highlight && (
                            <span className="font-semibold text-[#0369A1]">
                              {language === 'fr' ? 'Offre Clé' : 'Core Offer'}
                            </span>
                          )}
                        </div>
                        <h4 className="mt-2 font-serif text-xl font-semibold text-[#18222F]">
                          {pkg.name}
                        </h4>
                        <p className="mt-2 font-mono text-lg font-semibold text-[#0369A1] tabular-nums">
                          {pkg.price}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[#475467]">
                          {pkg.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                {dept.whyItMatters && (
                  <p className="mt-4 text-sm italic leading-relaxed text-[#475467]">
                    {dept.whyItMatters}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Maintenance & Payment Terms Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#18222F] bg-[#18222F] p-6 text-white lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <span className="font-mono text-xs font-semibold text-[#7DD3FC]">
                {sec4.maintenance.code}
              </span>
              <span className="font-mono text-base font-semibold text-white tabular-nums">
                {sec4.maintenance.price}
              </span>
            </div>
            <h3 className="mt-2 font-serif text-xl font-semibold">
              {sec4.maintenance.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {sec4.maintenance.description}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6 lg:col-span-5">
            <h3 className="font-serif text-lg font-semibold text-[#18222F]">
              {sec4.paymentTermsTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475467]">
              {sec4.paymentTerms}
            </p>
          </div>
        </div>
      </section>

      <CurvedSectionDivider flip />

      {/* 05. MARKETING STRATEGIES — UPGRADED CURVED FLYER + 9 GROWTH CHANNELS */}
      <section className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec5.index} kicker={sec5.kicker} title={sec5.title} />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <PromotionalFlyer language={language} />
            <p className="font-serif text-xs italic leading-relaxed text-[#5C6672]">
              {sec5.imageCaption}
            </p>
            <p className="pt-2 text-base leading-[1.75] text-[#29323D]">
              {sec5.intro}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:col-span-7">
            {sec5.strategies.map((strat, idx) => {
              const Icon = MARKETING_ICONS[idx % MARKETING_ICONS.length];
              return (
                <div
                  key={strat.title}
                  className="flex items-start gap-4 rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#18222F] text-white">
                    <Icon className="h-4.5 w-4.5 text-[#7DD3FC]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-base font-semibold text-[#18222F] sm:text-lg">
                        <span className="mr-2 font-mono text-xs text-[#0369A1]">0{idx + 1}.</span>
                        {strat.title}
                      </h3>
                      <span className="font-mono text-[11px] font-semibold text-[#0369A1]">
                        {strat.channel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475467]">
                      {strat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CurvedSectionDivider />

      {/* 06. COMPETITIVE ANALYSIS */}
      <section className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec6.index} kicker={sec6.kicker} title={sec6.title} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 text-base leading-[1.75] text-[#29323D]">
              {sec6.introParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="rounded-3xl border border-[#0369A1]/30 bg-[#18222F] p-6 text-white shadow-xs">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#6EE7B7]">
                  <Crown className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    {language === 'fr' ? 'Positionnement Unique' : 'Unmatched Market Position'}
                  </p>
                  <p className="font-serif text-base font-semibold text-white">
                    {language === 'fr'
                      ? 'Qualité d’Agence · Prix PME · Réactivité WhatsApp'
                      : 'Agency Quality · SME Pricing · WhatsApp Speed'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-serif text-xl font-semibold text-[#18222F]">
              {sec6.advantagesTitle}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {sec6.advantages.map((adv, i) => (
                <div
                  key={adv.title}
                  className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0369A1] font-mono text-[10px] font-bold text-white">
                      0{i + 1}
                    </span>
                    <p className="font-serif text-base font-semibold text-[#18222F]">
                      {adv.title}
                    </p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#475467]">
                    {adv.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Competitive Matrix Table inside rounded shell */}
        <div className="mt-12 overflow-x-auto rounded-3xl border border-[#E5E0D5] bg-white shadow-xs">
          <div className="border-b border-[#ECE7DC] px-6 py-4">
            <h3 className="font-serif text-lg font-semibold text-[#18222F]">
              {sec6.matrixTitle}
            </h3>
          </div>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E0D5] bg-[#FBF9F5] text-xs uppercase tracking-wider text-[#5C6672]">
                <th className="px-6 py-3.5 font-semibold">{sec6.matrixHeaders.criterion}</th>
                <th className="px-6 py-3.5 font-semibold">{sec6.matrixHeaders.agencies}</th>
                <th className="px-6 py-3.5 font-semibold">{sec6.matrixHeaders.freelancers}</th>
                <th className="px-6 py-3.5 font-semibold">{sec6.matrixHeaders.cybers}</th>
                <th className="bg-[#F0F8FC] px-6 py-3.5 font-semibold text-[#0369A1]">
                  {sec6.matrixHeaders.atsama}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7DC]">
              {sec6.matrixRows.map((row) => (
                <tr key={row.criterion}>
                  <td className="px-6 py-4 font-medium text-[#18222F]">{row.criterion}</td>
                  <td className="px-6 py-4 text-[#475467]">{row.agencies}</td>
                  <td className="px-6 py-4 text-[#475467]">{row.facebookFreelancers}</td>
                  <td className="px-6 py-4 text-[#475467]">{row.cyberCafes}</td>
                  <td className="bg-[#F0F8FC]/60 px-6 py-4 font-semibold text-[#18222F]">
                    {row.atsamaDev}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <CurvedSectionDivider flip />

      {/* 07. OPERATIONAL PLAN & 08. ORGANIZATIONAL STRUCTURE */}
      <section className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec7.index} kicker={sec7.kicker} title={sec7.title} />

        <p className="max-w-2xl text-base leading-[1.75] text-[#29323D]">
          {sec7.intro}
        </p>

        {/* Connected Circular Workflow Timeline */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
          {sec7.steps.map((st, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <div
                key={st.step}
                className="relative flex flex-col justify-between rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#18222F] text-[#7DD3FC]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#0369A1]">
                      {st.step}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-semibold text-[#18222F]">
                    {st.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475467]">
                    {st.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                {language === 'fr' ? 'Modèle d’Implantation' : 'Lean Studio Footprint'}
              </p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#344054]">
              {sec7.workspaceNote}
            </p>
          </div>
          <div className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#0F766E]">
                <Wrench className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
                {sec7.toolchainLabel}
              </p>
            </div>
            <p className="mt-3 font-mono text-xs leading-relaxed text-[#18222F]">
              {sec7.toolchain}
            </p>
          </div>
        </div>

        {/* 08. Organizational Structure */}
        <div className="mt-16 pt-12 border-t border-[#DED8CB]">
          <SectionHeading index={sec8.index} kicker={sec8.kicker} title={sec8.title} />

          <div className="max-w-3xl space-y-4 text-base leading-[1.75] text-[#29323D]">
            {sec8.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {sec8.roles.map((r, idx) => {
              const RoleIcon = idx === 0 ? Crown : idx === 1 ? Code2 : Briefcase;
              return (
                <div
                  key={r.role}
                  className="flex flex-col justify-between rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                        <RoleIcon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#0F766E]">
                        {r.compensation}
                      </span>
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[#0369A1]">{r.stage}</p>
                    <h4 className="mt-1 font-serif text-lg font-semibold text-[#18222F]">
                      {r.role}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#475467]">
                      {r.scope}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CurvedSectionDivider />

      {/* 09. FINANCIAL PROJECTIONS — WITH RED COST OF PRODUCTION HIGHLIGHT */}
      <section id="financial-projections" className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec9.index} kicker={sec9.kicker} title={sec9.title} />

        {/* 9.1 Capital Requirements (Initial Setup & Production Cost Outlay in Red) */}
        <div className="space-y-6">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#991B1B]">
              {sec9.sub91.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub91.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="overflow-x-auto rounded-3xl border border-[#FECACA] bg-white shadow-xs lg:col-span-7">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#FECACA] bg-[#FEF2F2] text-xs uppercase tracking-wider text-[#991B1B]">
                    <th className="px-5 py-3.5 font-semibold">{sec9.sub91.headers.item}</th>
                    <th className="px-5 py-3.5 text-right font-semibold">{sec9.sub91.headers.cost}</th>
                    <th className="px-5 py-3.5 font-semibold">{sec9.sub91.headers.purpose}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FEE2E2]">
                  {sec9.sub91.items.map((row) => (
                    <tr key={row.item}>
                      <td className="px-5 py-3 font-medium text-[#18222F]">{row.item}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-[#B91C1C] tabular-nums whitespace-nowrap">
                        {row.costLabel}
                      </td>
                      <td className="px-5 py-3 text-xs leading-relaxed text-[#475467]">
                        {row.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#B91C1C] bg-[#FEE2E2] font-semibold">
                    <td className="px-5 py-3.5 text-[#7F1D1D]">{sec9.sub91.totalLabel}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-[#B91C1C] tabular-nums whitespace-nowrap">
                      {sec9.sub91.totalValue}
                    </td>
                    <td className="px-5 py-3.5" />
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="lg:col-span-5">
              <CapitalAllocationChart items={sec9.sub91.items} language={language} />
            </div>
          </div>
        </div>

        {/* 9.2 Revenue Projections */}
        <div className="mt-14 space-y-6 border-t border-[#DED8CB] pt-12">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
              {sec9.sub92.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub92.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {sec9.sub92.streams.map((stream) => (
              <div
                key={stream.label}
                className="rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-[#ECE7DC] pb-3">
                  <h4 className="font-serif text-lg font-semibold text-[#18222F]">
                    {stream.label}
                  </h4>
                  <span className="font-mono text-base font-semibold text-[#0369A1] tabular-nums whitespace-nowrap">
                    {stream.amountLabel}
                  </span>
                </div>
                <ul className="mt-3.5 space-y-2 text-sm leading-relaxed text-[#475467]">
                  {stream.details.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="font-mono text-sm font-semibold text-[#18222F] tabular-nums">
            {sec9.sub92.totalFormula}
          </p>

          <RevenueAndProfitChart streams={sec9.sub92.streams} language={language} />
        </div>

        {/* 9.3 Profitability Analysis — RED COST OF PRODUCTION BLOCK */}
        <div className="mt-14 space-y-6 border-t border-[#DED8CB] pt-12">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
              {sec9.sub93.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub93.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs lg:col-span-7">
              {/* COST OF PRODUCTION / TOTAL EXPENDITURE — STRICTLY RED */}
              <div className="rounded-2xl border-2 border-[#EF4444] bg-gradient-to-br from-[#FEF2F2] to-[#FFF1F2] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                  {sec9.sub93.expenditureTitle}
                </p>
                <dl className="mt-3 divide-y divide-[#FECACA] text-sm">
                  {sec9.sub93.expenditureRows.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="text-[#7F1D1D]">{row.label}</dt>
                      <dd className="font-mono font-semibold text-[#B91C1C] tabular-nums whitespace-nowrap">
                        {row.amount}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 pt-3 text-base font-bold text-[#991B1B]">
                    <dt>{sec9.sub93.totalSpentLabel}</dt>
                    <dd className="font-mono tabular-nums whitespace-nowrap text-[#DC2626]">
                      {sec9.sub93.totalSpentValue}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* TOTAL REVENUE */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
                  {sec9.sub93.revenueTitle}
                </p>
                <dl className="mt-3 divide-y divide-[#E2E8F0] text-sm">
                  {sec9.sub93.revenueRows.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="text-[#475467]">{row.label}</dt>
                      <dd className="font-mono font-medium text-[#18222F] tabular-nums whitespace-nowrap">
                        {row.amount}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 pt-3 font-semibold text-[#18222F]">
                    <dt>{sec9.sub93.totalGainedLabel}</dt>
                    <dd className="font-mono tabular-nums whitespace-nowrap">
                      {sec9.sub93.totalGainedValue}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-baseline justify-between gap-4 rounded-2xl border-2 border-[#0369A1] bg-[#F0F8FC] p-5">
                <span className="font-serif text-lg font-semibold text-[#18222F]">
                  {sec9.sub93.netProfitLabel}
                </span>
                <span className="font-mono text-xl font-bold text-[#0369A1] tabular-nums whitespace-nowrap">
                  {sec9.sub93.netProfitValue}
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-[#18222F] bg-[#18222F] p-6 text-white shadow-sm lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DD3FC]">
                {sec9.sub93.plainEnglishTitle}
              </p>
              <ul className="mt-5 space-y-4 text-sm leading-relaxed text-slate-200">
                {sec9.sub93.plainEnglishBullets.map((b, i) => (
                  <li key={i} className="border-t border-white/15 pt-3.5 first:border-t-0 first:pt-0">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 9.4 Monthly Cash Flow Forecast */}
        <div className="mt-14 space-y-6 border-t border-[#DED8CB] pt-12">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
              {sec9.sub94.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub94.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sec9.sub94.narratives.map((text, idx) => (
              <p
                key={idx}
                className="rounded-2xl border border-[#E5E0D5] bg-white p-5 text-sm leading-relaxed text-[#344054]"
              >
                {text}
              </p>
            ))}
          </div>

          <CashFlowChart
            data={sec9.sub94.cashFlowData}
            title={sec9.sub94.chartTitle}
            subtitle={sec9.sub94.chartSubtitle}
            language={language}
          />
        </div>
      </section>

      <CurvedSectionDivider flip />

      {/* 10. RISK ASSESSMENT & MITIGATION */}
      <section className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec10.index} kicker={sec10.kicker} title={sec10.title} />

        <div className="overflow-x-auto rounded-3xl border border-[#E5E0D5] bg-white shadow-xs">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E0D5] bg-[#FBF9F5] text-xs uppercase tracking-wider text-[#5C6672]">
                <th className="px-5 py-3.5 font-semibold">{sec10.headers.risk}</th>
                <th className="px-5 py-3.5 font-semibold">{sec10.headers.level}</th>
                <th className="px-5 py-3.5 font-semibold">{sec10.headers.mitigation}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7DC]">
              {sec10.items.map((item, idx) => {
                const RiskIcon = RISK_ICONS[idx % RISK_ICONS.length];
                return (
                  <tr key={item.risk}>
                    <td className="px-5 py-4 font-semibold text-[#18222F]">
                      <span className="inline-flex items-center gap-2">
                        <RiskIcon className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                        <span>{item.risk}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#B91C1C]">
                      {item.level}
                    </td>
                    <td className="px-5 py-4 leading-relaxed text-[#344054]">
                      {item.mitigation}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              Icon: Lock,
              title: language === 'fr' ? 'Acompte Obligatoire 60%' : '60% Written Upfront Deposit',
              desc: language === 'fr'
                ? 'Contrat signé avant toute production ; maquettes filigranées jusqu’au solde.'
                : 'Written agreement before build start; watermarked previews until balance settles.',
            },
            {
              Icon: Zap,
              title: language === 'fr' ? 'Redondance Énergie & Data' : 'Power & Multi-SIM Redundancy',
              desc: language === 'fr'
                ? 'Autonomie batterie + secours 4G multi-opérateurs pour zéro retard critique.'
                : 'Battery backup and dual-carrier 4G links ensure continuous delivery timelines.',
            },
            {
              Icon: ShieldCheck,
              title: language === 'fr' ? 'Sauvegardes & Double Auth' : 'Managed Backups & 2FA',
              desc: language === 'fr'
                ? 'Hébergement sécurisé, sauvegardes hebdomadaires et code source protégé.'
                : 'Managed cloud hosting, automated weekly backups, and 2FA security.',
            },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5 rounded-3xl border border-[#E5E0D5] bg-white p-5 shadow-xs">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-serif text-base font-semibold text-[#18222F]">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475467]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CurvedSectionDivider />

      {/* 11. IMPLEMENTATION TIMELINE - FIRST 90 DAYS */}
      <section id="roadmap" className="print-break-before py-16 lg:py-20">
        <SectionHeading index={sec11.index} kicker={sec11.kicker} title={sec11.title} />

        {/* Connected Circular Milestone Arc (Desktop) */}
        <svg viewBox="0 0 900 32" className="mb-2 hidden w-full md:block" aria-hidden="true">
          <path
            d="M 140 16 Q 300 4 450 16 T 760 16"
            fill="none"
            stroke="#0369A1"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <circle cx="140" cy="16" r="6" fill="#18222F" />
          <circle cx="450" cy="16" r="6" fill="#0369A1" />
          <circle cx="760" cy="16" r="6" fill="#0EA5E9" />
        </svg>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {sec11.phases.map((phase, pIdx) => {
            const Icon = ROADMAP_ICONS[pIdx % ROADMAP_ICONS.length];
            return (
              <article
                key={phase.phase}
                className="flex flex-col justify-between rounded-3xl border border-[#E5E0D5] bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-mono font-semibold text-[#0369A1]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F8FC] text-[#0369A1]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      {phase.phase}
                    </span>
                    <span className="font-mono text-[#5C6672]">{phase.days}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#18222F]">
                    {phase.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#475467]">
                    {phase.actions.map((act, idx) => (
                      <li
                        key={idx}
                        className="border-t border-[#F0ECE3] pt-2.5 first:border-t-0 first:pt-0"
                      >
                        {act}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-5 rounded-xl bg-[#F0F8FC] px-3 py-2 font-mono text-xs font-semibold text-[#0369A1]">
                  {phase.target}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
