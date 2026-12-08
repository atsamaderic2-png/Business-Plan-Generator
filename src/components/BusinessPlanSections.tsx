import { useState } from 'react';
import { BusinessPlanContent, Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { EditorialImage } from './EditorialImage';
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
    <div className="mb-10 border-b border-[#DED8CB] pb-6">
      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.14em] text-[#5C6672]">
        <span className="font-mono font-semibold text-[#0369A1]">{index}</span>
        <span aria-hidden="true">/</span>
        <span>{kicker}</span>
      </div>
      <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#18222F] sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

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
      <section id="executive-summary" className="border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec1.index} kicker={sec1.kicker} title={sec1.title} />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="max-w-2xl space-y-5 text-base leading-[1.75] text-[#29323D]">
              <p className="drop-cap">{sec1.opening[0]}</p>
              <p>{sec1.opening[1]}</p>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-3">
              {sec1.pillars.map((pillar) => (
                <article
                  key={pillar.num}
                  className="border border-[#E5E0D5] bg-white p-5"
                >
                  <p className="font-mono text-xs font-semibold text-[#0369A1]">
                    {pillar.num}
                  </p>
                  <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-[#18222F]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475467]">
                    {pillar.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="max-w-2xl space-y-4 pt-2 text-base leading-[1.75] text-[#29323D]">
              {sec1.closingParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="my-8 border-t border-b border-[#DED8CB] py-6">
              <blockquote className="font-serif text-2xl italic leading-relaxed text-[#18222F]">
                {sec1.pullQuote}
              </blockquote>
            </div>

            <ThreePillarDiagram language={language} />
          </div>

          {/* Asymmetric Margin Rail */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="border border-[#18222F] bg-[#18222F] p-6 text-white">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7DD3FC]">
                {sec1.investorDealTitle}
              </p>
              <dl className="mt-5 divide-y divide-white/15">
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

            <div className="border border-[#E5E0D5] bg-white p-6">
              <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                {sec1.targetsTitle}
              </h3>
              <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#344054]">
                {sec1.targets.map((target, idx) => (
                  <li key={idx} className="flex gap-3 border-t border-[#F0ECE3] pt-3 first:border-t-0 first:pt-0">
                    <span className="font-mono text-xs font-semibold text-[#0369A1] pt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{target}</span>
                  </li>
                ))}
              </ol>
            </div>

            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.execSummaryDouala}
              alt="Bonanjo commercial avenue in Douala, Cameroon showing the SME corridor served by Atsama Dev"
              caption={sec1.imageCaption}
              aspectClass="aspect-[16/9]"
            />
          </aside>
        </div>
      </section>

      {/* 02. COMPANY OVERVIEW & ABOUT THE FOUNDER */}
      <section className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec2.index} kicker={sec2.kicker} title={sec2.title} />

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="border border-[#E5E0D5] bg-white p-5">
              <EditorialImage
                src={BUSINESS_PLAN_ASSETS.founderPortrait}
                alt="Atsama Owona Jules Deric working in his software studio beside dual code screens"
                caption={sec2.portraitCaption}
                aspectClass="aspect-[3/4]"
                objectPosition="object-top"
              />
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

            <div className="border border-[#E5E0D5] bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0369A1]">
                {sec2.oneLineLabel}
              </p>
              <p className="mt-2 font-serif text-xl font-medium leading-relaxed text-[#18222F]">
                {sec2.oneLine}
              </p>
            </div>

            <div className="border border-[#E5E0D5] bg-white p-6">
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
                  visitCardBack: BUSINESS_PLAN_ASSETS.marketingDemo,
                  devledgerQr: BUSINESS_PLAN_ASSETS.devledgerQr,
                  brandSignage: BUSINESS_PLAN_ASSETS.brandSignage,
                };
                return (
                  <article
                    key={proj.id}
                    className="flex flex-col justify-between border border-[#E5E0D5] bg-white p-4"
                  >
                    <div>
                      <EditorialImage
                        src={imgMap[proj.imageKey]}
                        alt={`${proj.title} — ${proj.subtitle}`}
                        aspectClass="aspect-[4/3]"
                      />
                      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-mono text-[#0369A1]">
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

      {/* 03. MARKET ANALYSIS */}
      <section id="market-analysis" className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec3.index} kicker={sec3.kicker} title={sec3.title} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="max-w-2xl text-base leading-[1.75] text-[#29323D]">
              {sec3.intro}
            </p>

            <div className="mt-8 space-y-5">
              {sec3.problems.map((prob) => (
                <article
                  key={prob.title}
                  className="border border-[#E5E0D5] bg-white p-6"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                    {prob.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#475467]">
                    {prob.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-8 border-t border-b border-[#DED8CB] py-6">
              <p className="font-serif text-xl italic leading-relaxed text-[#18222F]">
                {sec3.bridgeStatement}
              </p>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-5">
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.marketCommerce}
              alt="Port Autonome de Douala central gateway and maritime commerce district in Cameroon"
              caption={sec3.imageCaption}
              aspectClass="aspect-[16/9]"
            />

            <div className="grid grid-cols-2 gap-px border border-[#DED8CB] bg-[#DED8CB]">
              {sec3.marketMetrics.map((m) => (
                <div key={m.label} className="bg-white p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#667085]">
                    {m.label}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#0369A1] tabular-nums">
                    {m.value}
                  </p>
                  <p className="mt-1 text-xs text-[#475467]">{m.note}</p>
                </div>
              ))}
            </div>

            <div className="border border-[#E5E0D5] bg-white p-6">
              <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                {sec3.marketMathTitle}
              </h3>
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
            {sec3.targetSegments.map((seg, idx) => (
              <div
                key={seg.segment}
                className="border border-[#E5E0D5] bg-white p-5"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#0369A1]">
                    0{idx + 1}
                  </span>
                  <span className="text-[#667085]">Douala</span>
                </div>
                <h4 className="mt-2 font-serif text-lg font-semibold text-[#18222F]">
                  {seg.segment}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#475467]">
                  {seg.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04. PRODUCTS AND SERVICES */}
      <section id="products-services" className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec4.index} kicker={sec4.kicker} title={sec4.title} />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="max-w-xl text-base leading-[1.75] text-[#29323D]">
              {sec4.intro}
            </p>

            {/* Interactive Department Filter Tabs */}
            <div className="no-print mt-6 inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DCD5C7] bg-[#F1ECE2] p-1">
              <button
                type="button"
                onClick={() => setActiveDeptId('all')}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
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
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] ${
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
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.servicesShowcase}
              alt="Ngo'o Elise CMYK print brand identity business card designed by Atsama Dev"
              caption={sec4.imageCaption}
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>

        <div className="mt-12 space-y-12">
          {visibleDepartments.map((dept) => (
            <div key={dept.id} className="print-avoid-break border-t border-[#DED8CB] pt-8">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
                    {dept.code} · {dept.subtitle}
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#18222F]">
                    {dept.title}
                  </h3>
                </div>
                <p className="max-w-lg text-sm leading-relaxed text-[#475467]">
                  {dept.intro}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                {dept.packages.map((pkg) => (
                  <article
                    key={pkg.name}
                    className={`flex flex-col justify-between border p-6 ${
                      pkg.highlight
                        ? 'border-[#0369A1] bg-[#F4FAFD]'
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
          ))}
        </div>

        {/* Maintenance & Payment Terms Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border border-[#18222F] bg-[#18222F] p-6 text-white lg:col-span-7">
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

          <div className="border border-[#E5E0D5] bg-white p-6 lg:col-span-5">
            <h3 className="font-serif text-lg font-semibold text-[#18222F]">
              {sec4.paymentTermsTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#475467]">
              {sec4.paymentTerms}
            </p>
          </div>
        </div>
      </section>

      {/* 05. MARKETING STRATEGIES */}
      <section className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec5.index} kicker={sec5.kicker} title={sec5.title} />

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.marketingDemo}
              alt="Official AtsamaDr services flyer detailing Graphic Design, Web Development, and Mobile App Development with WhatsApp QR code"
              caption={sec5.imageCaption}
              aspectClass="aspect-[3/4]"
              objectFit="object-contain"
              className="mx-auto max-w-sm lg:max-w-none"
            />
            <p className="mt-6 text-base leading-[1.75] text-[#29323D]">
              {sec5.intro}
            </p>
          </div>

          <div className="divide-y divide-[#DED8CB] border-t border-b border-[#DED8CB] lg:col-span-7">
            {sec5.strategies.map((strat, idx) => (
              <div key={strat.title} className="py-5 first:pt-4 last:pb-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0369A1]">
                      0{idx + 1}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-[#18222F]">
                      {strat.title}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#5C6672]">
                    {strat.channel}
                  </span>
                </div>
                <p className="mt-2 pl-7 text-sm leading-relaxed text-[#475467]">
                  {strat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. COMPETITIVE ANALYSIS */}
      <section className="border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec6.index} kicker={sec6.kicker} title={sec6.title} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 text-base leading-[1.75] text-[#29323D]">
              {sec6.introParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.competitiveGicam}
              alt="GICAM Employers Headquarters in Bonanjo, Douala representing the high-cost corporate tier"
              caption={sec6.imageCaption}
              aspectClass="aspect-[16/9]"
            />
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-serif text-xl font-semibold text-[#18222F]">
              {sec6.advantagesTitle}
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sec6.advantages.map((adv, i) => (
                <div
                  key={adv.title}
                  className="border border-[#E5E0D5] bg-white p-4"
                >
                  <p className="text-xs font-mono font-semibold text-[#0369A1]">
                    0{i + 1} · {adv.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475467]">
                    {adv.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Competitive Matrix Table */}
        <div className="mt-12 overflow-x-auto border border-[#E5E0D5] bg-white">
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

      {/* 07. OPERATIONAL PLAN & 08. ORGANIZATIONAL STRUCTURE */}
      <section className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec7.index} kicker={sec7.kicker} title={sec7.title} />

        <p className="max-w-2xl text-base leading-[1.75] text-[#29323D]">
          {sec7.intro}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
          {sec7.steps.map((st) => (
            <div
              key={st.step}
              className="flex flex-col justify-between border border-[#E5E0D5] bg-white p-5"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#0369A1]">
                  {st.step}
                </p>
                <h3 className="mt-2 font-serif text-lg font-semibold text-[#18222F]">
                  {st.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475467]">
                  {st.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-4 border border-[#E5E0D5] bg-white p-6 md:grid-cols-2 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
                {language === 'fr' ? 'Modèle d’Implantation' : 'Lean Studio Footprint'}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#344054]">
                {sec7.workspaceNote}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
                {sec7.toolchainLabel}
              </p>
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#18222F]">
                {sec7.toolchain}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.operationsPort}
              alt="Port Autonome de Douala commercial gateway served by Atsama Dev operational software"
              caption={sec7.imageCaption}
              aspectClass="aspect-[16/9]"
            />
          </div>
        </div>

        {/* 08. Organizational Structure & Flagship School App Visual */}
        <div className="mt-16 pt-12 border-t border-[#DED8CB]">
          <SectionHeading index={sec8.index} kicker={sec8.kicker} title={sec8.title} />

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="space-y-4 text-base leading-[1.75] text-[#29323D]">
                {sec8.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="space-y-3">
                {sec8.roles.map((r) => (
                  <div
                    key={r.role}
                    className="border border-[#E5E0D5] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0369A1]">{r.stage}</span>
                      <span className="font-mono font-semibold text-[#18222F]">
                        {r.compensation}
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-serif text-lg font-semibold text-[#18222F]">
                      {r.role}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475467]">
                      {r.scope}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <EditorialImage
                src={BUSINESS_PLAN_ASSETS.schoolAppShowcase}
                alt="Lycée de New-Bell campus buildings in Douala, Cameroon representing private and public schools served by the School Management App"
                caption={sec8.schoolAppCaption}
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 09. FINANCIAL PROJECTIONS */}
      <section id="financial-projections" className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec9.index} kicker={sec9.kicker} title={sec9.title} />

        {/* 9.1 Capital Requirements */}
        <div className="space-y-6">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
              {sec9.sub91.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub91.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="overflow-x-auto border border-[#E5E0D5] bg-white lg:col-span-7">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#FBF9F5] text-xs uppercase tracking-wider text-[#5C6672]">
                    <th className="px-5 py-3 font-semibold">{sec9.sub91.headers.item}</th>
                    <th className="px-5 py-3 text-right font-semibold">{sec9.sub91.headers.cost}</th>
                    <th className="px-5 py-3 font-semibold">{sec9.sub91.headers.purpose}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {sec9.sub91.items.map((row) => (
                    <tr key={row.item}>
                      <td className="px-5 py-3 font-medium text-[#18222F]">{row.item}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold text-[#18222F] tabular-nums whitespace-nowrap">
                        {row.costLabel}
                      </td>
                      <td className="px-5 py-3 text-xs leading-relaxed text-[#475467]">
                        {row.purpose}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#18222F] bg-[#F4F0E8] font-semibold">
                    <td className="px-5 py-3.5 text-[#18222F]">{sec9.sub91.totalLabel}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-[#0369A1] tabular-nums whitespace-nowrap">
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
                className="border border-[#E5E0D5] bg-white p-6"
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

        {/* 9.3 Profitability Analysis */}
        <div className="mt-14 space-y-6 border-t border-[#DED8CB] pt-12">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#18222F]">
              {sec9.sub93.title}
            </h3>
            <p className="mt-1 text-sm text-[#475467]">{sec9.sub93.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-[#E5E0D5] bg-white p-6 lg:col-span-7">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
                    {sec9.sub93.expenditureTitle}
                  </p>
                  <dl className="mt-3 divide-y divide-[#ECE7DC] text-sm">
                    {sec9.sub93.expenditureRows.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="text-[#475467]">{row.label}</dt>
                        <dd className="font-mono font-medium text-[#18222F] tabular-nums whitespace-nowrap">
                          {row.amount}
                        </dd>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between gap-4 py-3 font-semibold text-[#18222F]">
                      <dt>{sec9.sub93.totalSpentLabel}</dt>
                      <dd className="font-mono tabular-nums whitespace-nowrap">
                        {sec9.sub93.totalSpentValue}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
                    {sec9.sub93.revenueTitle}
                  </p>
                  <dl className="mt-3 divide-y divide-[#ECE7DC] text-sm">
                    {sec9.sub93.revenueRows.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="text-[#475467]">{row.label}</dt>
                        <dd className="font-mono font-medium text-[#18222F] tabular-nums whitespace-nowrap">
                          {row.amount}
                        </dd>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between gap-4 py-3 font-semibold text-[#18222F]">
                      <dt>{sec9.sub93.totalGainedLabel}</dt>
                      <dd className="font-mono tabular-nums whitespace-nowrap">
                        {sec9.sub93.totalGainedValue}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#18222F] bg-[#F0F8FC] p-4">
                  <span className="font-serif text-lg font-semibold text-[#18222F]">
                    {sec9.sub93.netProfitLabel}
                  </span>
                  <span className="font-mono text-xl font-semibold text-[#0369A1] tabular-nums whitespace-nowrap">
                    {sec9.sub93.netProfitValue}
                  </span>
                </div>
              </div>
            </div>

            <div className="border border-[#18222F] bg-[#18222F] p-6 text-white lg:col-span-5">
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
                className="border border-[#E5E0D5] bg-white p-5 text-sm leading-relaxed text-[#344054]"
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

          <div className="pt-4">
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.financeWouri}
              alt="The Wouri Bridge in Douala linking Bonaberi to Akwa and Deïdo commercial hubs"
              caption={sec9.imageCaption}
              aspectClass="aspect-[21/9]"
            />
          </div>
        </div>
      </section>

      {/* 10. RISK ASSESSMENT & MITIGATION */}
      <section className="print-break-before border-b border-[#DED8CB] py-16 lg:py-20">
        <SectionHeading index={sec10.index} kicker={sec10.kicker} title={sec10.title} />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="overflow-x-auto border border-[#E5E0D5] bg-white lg:col-span-8">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E0D5] bg-[#FBF9F5] text-xs uppercase tracking-wider text-[#5C6672]">
                  <th className="px-5 py-3.5 font-semibold">{sec10.headers.risk}</th>
                  <th className="px-5 py-3.5 font-semibold">{sec10.headers.level}</th>
                  <th className="px-5 py-3.5 font-semibold">{sec10.headers.mitigation}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7DC]">
                {sec10.items.map((item) => (
                  <tr key={item.risk}>
                    <td className="px-5 py-4 font-semibold text-[#18222F]">{item.risk}</td>
                    <td className="px-5 py-4 font-mono text-xs text-[#475467]">
                      {item.level}
                    </td>
                    <td className="px-5 py-4 leading-relaxed text-[#344054]">
                      {item.mitigation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4">
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.devledgerQr}
              alt="DevLedger Admin QR verification and database integrity control screen"
              caption={sec10.imageCaption}
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 11. IMPLEMENTATION TIMELINE - FIRST 90 DAYS */}
      <section id="roadmap" className="py-16 lg:py-20">
        <SectionHeading index={sec11.index} kicker={sec11.kicker} title={sec11.title} />

        <div className="mb-8">
          <EditorialImage
            src={BUSINESS_PLAN_ASSETS.roadmapAirport}
            alt="Douala International Airport gateway symbolizing regional expansion from Yassa across Cameroon"
            caption={sec11.imageCaption}
            aspectClass="aspect-[21/9]"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {sec11.phases.map((phase) => (
            <article
              key={phase.phase}
              className="flex flex-col justify-between border border-[#E5E0D5] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#0369A1]">
                    {phase.phase}
                  </span>
                  <span className="font-mono text-[#5C6672]">{phase.days}</span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#18222F]">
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
              <p className="mt-5 border-t border-[#DED8CB] pt-3 font-mono text-xs font-semibold text-[#18222F]">
                {phase.target}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
