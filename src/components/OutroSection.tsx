import { ArrowUpRight, Download, Mail, Printer } from 'lucide-react';
import { BusinessPlanContent, Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { EditorialImage } from './EditorialImage';

interface OutroSectionProps {
  content: BusinessPlanContent;
  language: Language;
  onDownloadPdf: (lang: Language) => void;
  onPrint: () => void;
  generatingLang: Language | null;
}

export function OutroSection({
  content,
  language,
  onDownloadPdf,
  onPrint,
  generatingLang,
}: OutroSectionProps) {
  const { outro, appendix, meta, toolbar } = content;

  return (
    <footer className="print-break-before border-t border-[#18222F] bg-[#18222F] text-white">
      {/* Outro Hero Banner & Closing Mandate */}
      <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
        <div className="mb-10 border-b border-white/15 pb-6">
          <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.14em] text-[#7DD3FC]">
            <span className="font-mono font-semibold">{outro.index}</span>
            <span aria-hidden="true">/</span>
            <span>{outro.kicker}</span>
          </div>
          <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {outro.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-4 text-base leading-[1.8] text-slate-200">
              {outro.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="border-t border-b border-white/20 py-6">
              <blockquote className="font-serif text-2xl italic leading-relaxed text-white">
                {outro.closingQuote}
              </blockquote>
            </div>

            {/* Official Founder Authorization Lockup: Logo, Signature & Studio Stamp */}
            <div className="border border-white/25 bg-white p-5 text-[#18222F]">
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
            <EditorialImage
              src={BUSINESS_PLAN_ASSETS.outroHorizon}
              alt="Port of Douala harbor and city horizon overlooking the Wouri in Cameroon"
              aspectClass="aspect-[16/9]"
              className="[&_figcaption]:text-slate-300 [&_div]:border-white/15"
              caption={outro.horizonCaption}
            />

            {/* PDF Export Action Box inside Outro */}
            <div className="no-print border border-white/20 bg-white/5 p-6">
              <h3 className="font-serif text-xl font-semibold text-white">
                {outro.ctaHeadline}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">{outro.ctaSub}</p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onDownloadPdf('en')}
                  disabled={generatingLang !== null}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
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
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] ${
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
                  onClick={onPrint}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/25 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC]"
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

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Appendix A */}
            <div className="border border-white/15 bg-white/5 p-6 lg:col-span-6">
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
            <div className="border border-white/15 bg-white/5 p-6 lg:col-span-3">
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

            {/* Appendix C */}
            <div className="border border-white/15 bg-white/5 p-6 lg:col-span-3">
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
              </dl>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Atsama Dev · {meta.preparedBy}</p>
            <p>{meta.location} · {meta.date}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
