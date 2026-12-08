import { Download } from 'lucide-react';
import { BusinessPlanContent } from '../types/businessPlan';

interface HeaderProps {
  nav: BusinessPlanContent['nav'];
  onDownloadActivePdf: () => void;
  isGeneratingPdf: boolean;
}

export function Header({ nav, onDownloadActivePdf, isGeneratingPdf }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5E0D5] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-[#18222F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
        >
          Atsama Dev
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475467]">
          <a
            href="#executive-summary"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18222F] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            {nav.overview}
          </a>
          <a
            href="#market-analysis"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18222F] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            {nav.market}
          </a>
          <a
            href="#products-services"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18222F] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            {nav.services}
          </a>
          <a
            href="#financial-projections"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18222F] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            {nav.financials}
          </a>
          <a
            href="#roadmap"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#18222F] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
          >
            {nav.roadmap}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadActivePdf}
            disabled={isGeneratingPdf}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#18222F] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0369A1] disabled:cursor-wait disabled:opacity-70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{nav.downloadPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
