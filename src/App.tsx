import { useEffect, useState } from 'react';
import { businessPlanData } from './data/businessPlanData';
import { Language } from './types/businessPlan';
import { Header } from './components/Header';
import { HeroIntro } from './components/HeroIntro';
import { BusinessPlanSections } from './components/BusinessPlanSections';
import { OutroSection } from './components/OutroSection';
import { generateBusinessPlanPdf } from './utils/pdfGenerator';
import { generateServiceContractPdf } from './utils/contractPdfGenerator';
import { generateVisitCardPdf } from './utils/visitCardPdfGenerator';
import { generateServiceFlyerPdf } from './utils/flyerPdfGenerator';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [generatingLang, setGeneratingLang] = useState<Language | null>(null);
  const [generatingContractLang, setGeneratingContractLang] = useState<Language | null>(null);
  const [generatingVisitCardLang, setGeneratingVisitCardLang] = useState<Language | null>(null);
  const [generatingFlyerLang, setGeneratingFlyerLang] = useState<Language | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const content = businessPlanData[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setScrollProgress(pct);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDownloadPdf = async (targetLang: Language) => {
    setPdfError(null);
    setGeneratingLang(targetLang);
    try {
      await generateBusinessPlanPdf(targetLang);
    } catch {
      setPdfError(
        targetLang === 'fr'
          ? 'Impossible de générer le PDF pour le moment. Veuillez réessayer ou utiliser Imprimer.'
          : 'Unable to generate PDF right now. Please try again or use Print View.'
      );
    } finally {
      setGeneratingLang(null);
    }
  };

  const handleDownloadContract = async (targetLang: Language) => {
    setPdfError(null);
    setGeneratingContractLang(targetLang);
    try {
      await generateServiceContractPdf(targetLang);
    } catch {
      setPdfError(
        targetLang === 'fr'
          ? 'Impossible de générer le contrat PDF pour le moment. Veuillez réessayer.'
          : 'Unable to generate service contract PDF right now. Please try again.'
      );
    } finally {
      setGeneratingContractLang(null);
    }
  };

  const handleDownloadVisitCard = async (targetLang: Language) => {
    setPdfError(null);
    setGeneratingVisitCardLang(targetLang);
    try {
      await generateVisitCardPdf(targetLang);
    } catch {
      setPdfError(
        targetLang === 'fr'
          ? 'Impossible de générer la carte de visite pour le moment. Veuillez réessayer.'
          : 'Unable to generate visit card PDF right now. Please try again.'
      );
    } finally {
      setGeneratingVisitCardLang(null);
    }
  };

  const handleDownloadFlyer = async (targetLang: Language) => {
    setPdfError(null);
    setGeneratingFlyerLang(targetLang);
    try {
      await generateServiceFlyerPdf(targetLang);
    } catch {
      setPdfError(
        targetLang === 'fr'
          ? 'Impossible de générer le flyer pour le moment. Veuillez réessayer.'
          : 'Unable to generate services flyer right now. Please try again.'
      );
    } finally {
      setGeneratingFlyerLang(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#18222F]">
      {/* Thin Editorial Reading Progress Bar */}
      <div
        className="no-print fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#0369A1] transition-transform duration-150 ease-out origin-left"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>

      <Header
        nav={content.nav}
        onDownloadActivePdf={() => handleDownloadPdf(language)}
        isGeneratingPdf={generatingLang !== null}
      />

      {pdfError && (
        <div
          role="alert"
          className="no-print border-b border-[#B45309]/30 bg-[#FEF3C7] px-6 py-3 text-center text-xs font-medium text-[#92400E]"
        >
          {pdfError}
        </div>
      )}

      <main>
        <HeroIntro
          content={content}
          language={language}
          onLanguageChange={setLanguage}
          onDownloadPdf={handleDownloadPdf}
          onDownloadContract={handleDownloadContract}
          onDownloadVisitCard={handleDownloadVisitCard}
          onDownloadFlyer={handleDownloadFlyer}
          onPrint={handlePrint}
          generatingLang={generatingLang}
          generatingContractLang={generatingContractLang}
          generatingVisitCardLang={generatingVisitCardLang}
          generatingFlyerLang={generatingFlyerLang}
        />

        <BusinessPlanSections content={content} language={language} />
      </main>

      <OutroSection
        content={content}
        language={language}
        onDownloadPdf={handleDownloadPdf}
        onDownloadContract={handleDownloadContract}
        onDownloadVisitCard={handleDownloadVisitCard}
        onDownloadFlyer={handleDownloadFlyer}
        onPrint={handlePrint}
        generatingLang={generatingLang}
        generatingContractLang={generatingContractLang}
        generatingVisitCardLang={generatingVisitCardLang}
        generatingFlyerLang={generatingFlyerLang}
      />
    </div>
  );
}
