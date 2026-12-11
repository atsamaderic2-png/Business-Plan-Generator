import { jsPDF } from 'jspdf';
import { Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import {
  PORTFOLIO_URL,
  generateQrDataUrl,
  renderPromotionalFlyerDataUrl,
} from './qrAndFlyer';

/**
 * Generates a full-bleed A4 (210 x 297 mm) print-ready Services Flyer PDF
 * in English or French with company logo, service pricing, WhatsApp/Facebook/LinkedIn
 * contact badges, studio stamp & a high-contrast pixel-locked scannable QR code.
 */
export async function generateServiceFlyerPdf(lang: Language): Promise<void> {
  const isFr = lang === 'fr';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const [flyerPngUrl, qrDataUrl] = await Promise.all([
    renderPromotionalFlyerDataUrl(
      lang,
      BUSINESS_PLAN_ASSETS.logo,
      BUSINESS_PLAN_ASSETS.stamp,
      'a4'
    ),
    generateQrDataUrl(PORTFOLIO_URL, '#000000', '#FFFFFF', 592),
  ]);

  // Full-bleed A4 artwork (210 x 297 mm)
  doc.addImage(flyerPngUrl, 'PNG', 0, 0, 210, 297);

  // Reinforce bottom-right QR with direct 592x592 PNG layer at exact coordinates
  // matching qrDrawX=931, qrDrawY=1408, qrSizePx=185 on 1200x1697 A4 canvas
  const sx = 210 / 1200;
  const sy = 297 / 1697;
  const qrX = 931 * sx;
  const qrY = 1408 * sy;
  const qrSize = 185 * sx;
  doc.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

  // Clickable PDF links over QR card dock, WhatsApp number, and portfolio URL line
  doc.link(912 * sx, 1398 * sy, 224 * sx, 232 * sy, { url: PORTFOLIO_URL });
  doc.link(72 * sx, 1444 * sy, 520 * sx, 48 * sy, { url: 'https://wa.me/237678070524' });
  doc.link(72 * sx, 1588 * sy, 540 * sx, 38 * sy, { url: PORTFOLIO_URL });

  const filename = isFr
    ? 'Atsama-Dev-Flyer-Services-FR.pdf'
    : 'Atsama-Dev-Services-Flyer-EN.pdf';
  doc.save(filename);
}
