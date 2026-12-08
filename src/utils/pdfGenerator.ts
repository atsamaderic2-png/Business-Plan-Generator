import { jsPDF } from 'jspdf';
import { BUSINESS_PLAN_ASSETS, businessPlanData } from '../data/businessPlanData';
import { CapitalItem, CashFlowPoint, Language, RevenueStream } from '../types/businessPlan';

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
}

function pdfSafe(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u2192/g, '->')
    .replace(/\u00B7/g, ' | ');
}

function formatFcfa(value: number): string {
  return value.toLocaleString('en-US').replace(/,/g, ' ') + ' FCFA';
}

function loadImage(src: string, maxDim = 1300): Promise<LoadedImage | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.9),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function renderCapitalChart(items: CapitalItem[], isFr: boolean): string {
  const w = 1200;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(
    isFr
      ? 'Repartition du Capital d\'Investissement (1 550 000 FCFA)'
      : 'Capital Deployment Allocation (1,550,000 FCFA)',
    28,
    40
  );

  const maxCost = Math.max(...items.map((i) => i.cost));
  const startY = 74;
  const rowH = 43;
  const barX = 410;
  const maxBarW = 550;

  items.forEach((row, idx) => {
    const y = startY + idx * rowH;
    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(pdfSafe(row.item), 28, y + 18);

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(barX, y + 4, maxBarW, 18);

    const bw = Math.round((row.cost / maxCost) * maxBarW);
    ctx.fillStyle = idx === 0 ? '#0369A1' : idx < 3 ? '#18222F' : '#475569';
    ctx.fillRect(barX, y + 4, bw, 18);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(pdfSafe(row.costLabel), barX + maxBarW + 18, y + 18);
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function renderRevenueProfitChart(streams: RevenueStream[], isFr: boolean): string {
  const w = 1200;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(
    isFr ? 'Structure du Revenu & Rentabilite Annee 1' : 'Year 1 Revenue Mix & Spend vs. Gain',
    28,
    40
  );

  const colors = ['#18222F', '#0369A1', '#38BDF8', '#64748B'];
  streams.forEach((s, i) => {
    const y = 88 + i * 74;
    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(pdfSafe(s.label), 28, y);

    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`${pdfSafe(s.amountLabel)} (${s.sharePercent}%)`, 28, y + 22);

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(28, y + 32, 540, 16);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(28, y + 32, Math.round((s.sharePercent / 100) * 540), 16);
  });

  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(615, 68);
  ctx.lineTo(615, 388);
  ctx.stroke();

  const baseLine = 345;
  const maxBarH = 210;
  const bars = [
    { label: isFr ? 'Total Depense' : 'Total Spent', val: 2.15, text: '2.15M', color: '#64748B' },
    { label: isFr ? 'Total Revenus' : 'Total Gained', val: 5.75, text: '5.75M', color: '#18222F' },
    { label: isFr ? 'Benefice Net' : 'Net Profit', val: 3.6, text: '3.60M', color: '#0369A1' },
  ];

  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(655, baseLine);
  ctx.lineTo(1160, baseLine);
  ctx.stroke();

  bars.forEach((b, idx) => {
    const x = 690 + idx * 160;
    const bh = Math.round((b.val / 5.75) * maxBarH);
    ctx.fillStyle = b.color;
    ctx.fillRect(x, baseLine - bh, 94, bh);

    ctx.fillStyle = b.color;
    ctx.font = 'bold 19px monospace';
    ctx.fillText(b.text, x + 16, baseLine - bh - 12);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(b.label, x, baseLine + 26);
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function renderCashFlowChart(data: CashFlowPoint[], isFr: boolean): string {
  const w = 1200;
  const h = 430;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(
    isFr
      ? 'Tresorerie Mensuelle & Benefice Cumule (FCFA)'
      : '12-Month Net Profit & Cumulative Trajectory (FCFA)',
    28,
    40
  );

  ctx.fillStyle = '#18222F';
  ctx.fillRect(820, 26, 16, 16);
  ctx.font = '14px sans-serif';
  ctx.fillText(isFr ? 'Net Mensuel' : 'Monthly Net', 844, 39);

  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(970, 34);
  ctx.lineTo(1000, 34);
  ctx.stroke();
  ctx.fillStyle = '#0369A1';
  ctx.fillText(isFr ? 'Cumul Net' : 'Cumulative Net', 1008, 39);

  const padL = 90;
  const padR = 32;
  const padT = 74;
  const padB = 54;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const minVal = -700000;
  const maxVal = 3800000;
  const yScale = (val: number) => padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
  const zeroY = yScale(0);

  [0, 1000000, 2000000, 3000000, 3600000].forEach((val) => {
    const y = yScale(val);
    ctx.strokeStyle = val === 0 ? '#94A3B8' : '#E2E8F0';
    ctx.lineWidth = val === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    ctx.fillStyle = '#64748B';
    ctx.font = '13px monospace';
    ctx.fillText(val === 0 ? '0' : `${(val / 1000000).toFixed(1)}M`, 26, y + 4);
  });

  const step = plotW / data.length;
  let cum = 0;
  const linePts: Array<{ x: number; y: number }> = [];

  data.forEach((pt, i) => {
    cum += pt.netMonthly;
    const cx = padL + i * step + step / 2;
    const barW = step * 0.48;
    const yVal = yScale(pt.netMonthly);
    const barY = pt.netMonthly >= 0 ? yVal : zeroY;
    const barH = Math.max(Math.abs(yVal - zeroY), 3);

    ctx.fillStyle = pt.netMonthly < 0 ? '#B45309' : '#18222F';
    ctx.fillRect(cx - barW / 2, barY, barW, barH);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(pt.shortLabel, cx - 10, h - 22);

    linePts.push({ x: cx, y: yScale(cum) });
  });

  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  linePts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  linePts.forEach((p) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

export async function generateBusinessPlanPdf(lang: Language): Promise<void> {
  const data = businessPlanData[lang];
  const isFr = lang === 'fr';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW = 210;
  const pageH = 297;
  const margin = 15;
  const contentW = pageW - margin * 2; // 180mm
  const topY = 25;
  const bottomLimit = pageH - 22; // 275mm (clear of footer rule at 281mm)
  let y = topY;

  // Load all verified real Douala photography, portfolio deliverables, flyer, signature & stamp
  const [
    logoImg,
    portraitImg,
    devledgerImg,
    execSummaryImg,
    marketDoualaImg,
    visitCardFrontImg,
    marketingDemoImg,
    competitiveGicamImg,
    operationsPortImg,
    visitCardBackImg,
    hotelSuiteImg,
    devledgerQrImg,
    schoolImg,
    financeWouriImg,
    roadmapAirportImg,
    horizonImg,
    signatureImg,
    stampImg,
  ] = await Promise.all([
    loadImage(BUSINESS_PLAN_ASSETS.logo, 700),
    loadImage(BUSINESS_PLAN_ASSETS.founderPortrait, 1000),
    loadImage(BUSINESS_PLAN_ASSETS.introStudio, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.execSummaryDouala, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.marketCommerce, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.servicesShowcase, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.marketingDemo, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.competitiveGicam, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.operationsPort, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.visitCardBack, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.hotelSuite, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.devledgerQr, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.schoolAppShowcase, 1100),
    loadImage(BUSINESS_PLAN_ASSETS.financeWouri, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.roadmapAirport, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.outroHorizon, 1200),
    loadImage(BUSINESS_PLAN_ASSETS.signature, 800),
    loadImage(BUSINESS_PLAN_ASSETS.stamp, 800),
  ]);

  const capChartUrl = renderCapitalChart(data.sec9.sub91.items, isFr);
  const revChartUrl = renderRevenueProfitChart(data.sec9.sub92.streams, isFr);
  const cashChartUrl = renderCashFlowChart(data.sec9.sub94.cashFlowData, isFr);

  const pageSections: Record<number, string> = {};
  const tocEntries: Array<{ index: string; title: string; page: number }> = [];

  const registerSectionPage = (index: string, title: string) => {
    const p = doc.getNumberOfPages();
    pageSections[p] = `${index}  ${title}`;
    tocEntries.push({ index, title, page: p });
  };

  const newPage = (runningTitle?: string) => {
    doc.addPage();
    y = topY;
    const p = doc.getNumberOfPages();
    if (runningTitle) {
      pageSections[p] = runningTitle;
    }
  };

  const ensureSpace = (neededMm: number, runningTitle?: string): boolean => {
    if (y + neededMm > bottomLimit) {
      newPage(runningTitle);
      return true;
    }
    return false;
  };

  const measureFramedImageHeight = (boxW: number, boxH: number, caption?: string): number => {
    if (!caption) return boxH;
    doc.setFont('times', 'italic');
    doc.setFontSize(8);
    const capLines = doc.splitTextToSize(pdfSafe(caption), boxW);
    return boxH + 4 + capLines.length * 3.5;
  };

  const drawFramedImage = (
    img: LoadedImage | null,
    x: number,
    yPos: number,
    boxW: number,
    boxH: number,
    caption?: string
  ): number => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.rect(x, yPos, boxW, boxH, 'FD');

    if (img) {
      const pad = 1.2;
      const innerW = boxW - pad * 2;
      const innerH = boxH - pad * 2;
      const imgRatio = img.width / img.height;
      const boxRatio = innerW / innerH;
      let dw = innerW;
      let dh = innerH;
      if (imgRatio > boxRatio) {
        dh = innerW / imgRatio;
      } else {
        dw = innerH * imgRatio;
      }
      const dx = x + pad + (innerW - dw) / 2;
      const dy = yPos + pad + (innerH - dh) / 2;
      doc.addImage(img.dataUrl, 'JPEG', dx, dy, dw, dh);
    }

    if (caption) {
      doc.setFont('times', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      const capLines = doc.splitTextToSize(pdfSafe(caption), boxW);
      doc.text(capLines, x, yPos + boxH + 4);
      return boxH + 4 + capLines.length * 3.5;
    }
    return boxH;
  };

  const drawSectionBanner = (index: string, kicker: string, title: string, breakPage = true) => {
    if (breakPage) {
      newPage(`${index}  ${title}`);
    } else {
      ensureSpace(26, `${index}  ${title}`);
    }
    registerSectionPage(index, title);

    doc.setFont('times', 'bold');
    doc.setFontSize(15.5);
    const titleLines = doc.splitTextToSize(pdfSafe(title), contentW - 10);
    const bannerH = 10 + titleLines.length * 6;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(margin, y, contentW, bannerH, 'FD');

    doc.setFillColor(3, 105, 161);
    doc.rect(margin, y, 2.2, bannerH, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(`${index}  /  ${kicker.toUpperCase()}`), margin + 6, y + 5.2);

    doc.setFont('times', 'bold');
    doc.setFontSize(15.5);
    doc.setTextColor(24, 34, 47);
    doc.text(titleLines, margin + 6, y + 12);

    y += bannerH + 5;
  };

  const drawSubheading = (title: string) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    const lines = doc.splitTextToSize(pdfSafe(title), contentW);
    const needed = lines.length * 4.8 + 6;
    ensureSpace(needed + 10);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(24, 34, 47);
    doc.text(lines, margin, y);
    const ruleY = y + (lines.length - 1) * 4.8 + 1.8;
    doc.setDrawColor(3, 105, 161);
    doc.setLineWidth(0.4);
    doc.line(margin, ruleY, margin + 28, ruleY);
    y = ruleY + 4.8;
  };

  const addBodyText = (text: string, fontSize = 9.2, maxW = contentW, xPos = margin) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(41, 50, 61);
    const lines = doc.splitTextToSize(pdfSafe(text), maxW);
    const lineStep = fontSize * 0.43;
    const blockH = lines.length * lineStep;
    ensureSpace(blockH + 2.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(41, 50, 61);
    doc.text(lines, xPos, y);
    y += blockH + 2.8;
  };

  // =========================================================================
  // PAGE 1: EXECUTIVE COVER PAGE (INTRO)
  // =========================================================================
  doc.setFillColor(251, 249, 245);
  doc.rect(0, 0, pageW, pageH, 'F');

  doc.setFillColor(24, 34, 47);
  doc.rect(10, 10, pageW - 20, 34, 'F');
  doc.setFillColor(2, 132, 199);
  doc.rect(10, 44, pageW - 20, 1.4, 'F');

  if (logoImg) {
    const lw = 34;
    const lh = 22;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, 15, lw + 4, lh + 4, 'FD');
    const ratio = logoImg.width / logoImg.height;
    let dlw = lw;
    let dlh = dlw / ratio;
    if (dlh > lh) {
      dlh = lh;
      dlw = dlh * ratio;
    }
    doc.addImage(
      logoImg.dataUrl,
      'JPEG',
      margin + 2 + (lw - dlw) / 2,
      15 + 2 + (lh - dlh) / 2,
      dlw,
      dlh
    );
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.meta.documentTag.toUpperCase()), pageW - margin, 22, { align: 'right' });

  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(data.meta.title), pageW - margin, 30, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafe(data.meta.subtitle), pageW - margin, 37, { align: 'right' });

  y = 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.hero.eyebrow.toUpperCase()), margin, y);
  y += 7;

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(24, 34, 47);
  const headlineLines = doc.splitTextToSize(pdfSafe(data.hero.headline), contentW);
  doc.text(headlineLines, margin, y);
  y += headlineLines.length * 8.6 + 1.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const leadLines = doc.splitTextToSize(pdfSafe(data.hero.lead), contentW);
  doc.text(leadLines, margin, y);
  y += leadLines.length * 4.3 + 4;

  // Compute remaining vertical budget cleanly on Cover Page
  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  const heroQuoteLines = doc.splitTextToSize(pdfSafe(data.hero.quote), contentW - 10);
  const heroQuoteH = 6 + heroQuoteLines.length * 4.4;

  const kpiGap = 3;
  const kpiW = (contentW - kpiGap * 3) / 4;
  let kpiH = 24;
  data.hero.kpis.forEach((kpi) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const sl = doc.splitTextToSize(pdfSafe(kpi.sublabel), kpiW - 7);
    kpiH = Math.max(kpiH, 18 + sl.length * 3.1 + 2.5);
  });

  const maxCoverVisualH = Math.min(112, pageH - 16 - kpiH - heroQuoteH - 8 - y);
  const coverGridY = y;
  const leftColW = 104;
  const rightColW = 70;
  const rightColX = pageW - margin - rightColW;

  const topImgH = Math.max(54, maxCoverVisualH - 46);
  const thumbH = 30;
  drawFramedImage(
    devledgerImg,
    margin,
    coverGridY,
    leftColW,
    topImgH,
    isFr
      ? 'DevLedger Studio (atsama-dr.vercel.app) : logiciel de recus PDF et QR'
      : 'DevLedger Studio (atsama-dr.vercel.app): PDF receipt & QR verifier software'
  );

  const thumbW = (leftColW - 4) / 2;
  const thumbY = coverGridY + topImgH + 9;
  drawFramedImage(hotelSuiteImg, margin, thumbY, thumbW, thumbH);
  drawFramedImage(visitCardFrontImg, margin + thumbW + 4, thumbY, thumbW, thumbH);
  doc.setFont('times', 'italic');
  doc.setFontSize(7.4);
  doc.setTextColor(71, 85, 105);
  doc.text(
    pdfSafe(
      isFr
        ? 'Hotel Spot (Reservation + MoMo) | Identite Imprimee CMJN'
        : 'Hotel Spot (Booking + MoMo) | CMYK Print Identity'
    ),
    margin,
    thumbY + thumbH + 3.8
  );

  const founderCardH = thumbY + thumbH + 5 - coverGridY;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.4);
  doc.rect(rightColX, coverGridY, rightColW, founderCardH, 'FD');
  drawFramedImage(portraitImg, rightColX + 3, coverGridY + 3, rightColW - 6, founderCardH - 22);
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.preparedBy), rightColX + 4, coverGridY + founderCardH - 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.meta.email), rightColX + 4, coverGridY + founderCardH - 8);
  doc.setTextColor(100, 116, 139);
  doc.text(pdfSafe(data.meta.location), rightColX + 4, coverGridY + founderCardH - 3.5);

  y = coverGridY + founderCardH + 4;

  // Cover Quote Box
  doc.setFillColor(240, 248, 252);
  doc.setDrawColor(3, 105, 161);
  doc.setLineWidth(0.35);
  doc.rect(margin, y, contentW, heroQuoteH, 'FD');
  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(24, 34, 47);
  doc.text(heroQuoteLines, pageW / 2, y + 5.2, { align: 'center' });
  y += heroQuoteH + 4;

  // 4-Column Investor KPI Strip
  data.hero.kpis.forEach((kpi, idx) => {
    const kx = margin + idx * (kpiW + kpiGap);
    doc.setFillColor(idx === 2 ? 24 : 255, idx === 2 ? 34 : 255, idx === 2 ? 47 : 255);
    doc.setDrawColor(24, 34, 47);
    doc.setLineWidth(0.35);
    doc.rect(kx, y, kpiW, kpiH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(idx === 2 ? 125 : 71, idx === 2 ? 211 : 85, idx === 2 ? 252 : 105);
    const lblLines = doc.splitTextToSize(pdfSafe(kpi.label.toUpperCase()), kpiW - 6);
    doc.text(lblLines[0] ?? '', kx + 3, y + 5.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(idx === 2 ? 255 : 3, idx === 2 ? 255 : 105, idx === 2 ? 255 : 161);
    doc.text(pdfSafe(kpi.value), kx + 3, y + 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(idx === 2 ? 203 : 100, idx === 2 ? 213 : 116, idx === 2 ? 225 : 139);
    const subLines = doc.splitTextToSize(pdfSafe(kpi.sublabel), kpiW - 6);
    doc.text(subLines, kx + 3, y + 17.8);
  });

  // =========================================================================
  // PAGE 2: TABLE OF CONTENTS & SECTION 01 EXECUTIVE SUMMARY
  // =========================================================================
  const s1Title = `${data.sec1.index}  ${data.sec1.title}`;
  newPage(isFr ? 'Sommaire & Resume Executif' : 'Table of Contents & Executive Summary');
  const tocPageNumber = doc.getNumberOfPages();

  const tocBoxY = y;
  const tocBoxH = 49;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.rect(margin, tocBoxY, contentW, tocBoxH, 'FD');
  doc.setFillColor(24, 34, 47);
  doc.rect(margin, tocBoxY, contentW, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isFr ? 'TABLE DES MATIERES DU DOSSIER' : 'EXECUTIVE DOCUMENT INDEX',
    margin + 4,
    tocBoxY + 5.4
  );
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.meta.date.toUpperCase()), pageW - margin - 4, tocBoxY + 5.4, {
    align: 'right',
  });
  y = tocBoxY + tocBoxH + 6;

  drawSectionBanner(data.sec1.index, data.sec1.kicker, data.sec1.title, false);

  // Sec 01 Split: Left narrative opening | Right Bonanjo Douala boulevard photo
  const s1SplitY = y;
  const s1LeftW = 106;
  const s1RightW = 68;
  const s1RightX = pageW - margin - s1RightW;
  const s1ImgCapH = drawFramedImage(
    execSummaryImg,
    s1RightX,
    s1SplitY,
    s1RightW,
    39,
    data.sec1.imageCaption
  );
  let s1LeftY = s1SplitY + 2;
  data.sec1.opening.forEach((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(41, 50, 61);
    const lines = doc.splitTextToSize(pdfSafe(p), s1LeftW);
    doc.text(lines, margin, s1LeftY);
    s1LeftY += lines.length * 3.85 + 2.5;
  });
  y = Math.max(s1SplitY + s1ImgCapH + 3, s1LeftY + 2);

  // 3-Column Service Pillar Cards (Dynamic Title + Body Offset)
  const pilGap = 4;
  const pilW = (contentW - pilGap * 2) / 3;
  const pilTitleList = data.sec1.pillars.map((p) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(9.2);
    return doc.splitTextToSize(pdfSafe(p.title), pilW - 7);
  });
  const pilBodyList = data.sec1.pillars.map((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    return doc.splitTextToSize(pdfSafe(p.body), pilW - 7);
  });
  let maxPilH = 38;
  data.sec1.pillars.forEach((_, idx) => {
    const h = 11.5 + pilTitleList[idx].length * 3.8 + 1.8 + pilBodyList[idx].length * 3.3 + 3.5;
    maxPilH = Math.max(maxPilH, h);
  });
  ensureSpace(maxPilH + 5, s1Title);

  const pilStartY = y;
  data.sec1.pillars.forEach((pil, idx) => {
    const px = margin + idx * (pilW + pilGap);
    doc.setFillColor(idx === 2 ? 240 : 255, idx === 2 ? 248 : 255, idx === 2 ? 252 : 255);
    doc.setDrawColor(idx === 2 ? 3 : 203, idx === 2 ? 105 : 213, idx === 2 ? 161 : 225);
    doc.setLineWidth(0.35);
    doc.rect(px, pilStartY, pilW, maxPilH, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(pil.num), px + 3.5, pilStartY + 5.8);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(24, 34, 47);
    doc.text(pilTitleList[idx], px + 3.5, pilStartY + 10.8);

    const bodyStartY = pilStartY + 11.5 + pilTitleList[idx].length * 3.8 + 1.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(71, 85, 105);
    doc.text(pilBodyList[idx], px + 3.5, bodyStartY);
  });
  y = pilStartY + maxPilH + 5;

  data.sec1.closingParagraphs.forEach((p) => addBodyText(p, 8.9));

  // Side-by-side Year 1 Targets & Investor Deal Box (Dynamic Equal Height)
  const halfW = (contentW - 5) / 2;
  let targetsNeededH = 14;
  const wrappedTargets = data.sec1.targets.map((t, i) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    const tl = doc.splitTextToSize(pdfSafe(`0${i + 1}. ${t}`), halfW - 8);
    targetsNeededH += tl.length * 3.5 + 2.2;
    return tl;
  });
  const dealNeededH = 14 + data.sec1.investorDealRows.length * 6.5 + 2;
  const splitBoxH = Math.max(38, targetsNeededH + 2, dealNeededH);
  ensureSpace(splitBoxH + 4, s1Title);

  const splitY = y;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, splitY, halfW, splitBoxH, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.sec1.targetsTitle), margin + 4, splitY + 6.8);
  let ty = splitY + 12.5;
  wrappedTargets.forEach((tl) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(51, 65, 85);
    doc.text(tl, margin + 4, ty);
    ty += tl.length * 3.5 + 2.2;
  });

  const rightBoxX = margin + halfW + 5;
  doc.setFillColor(24, 34, 47);
  doc.rect(rightBoxX, splitY, halfW, splitBoxH, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.sec1.investorDealTitle.toUpperCase()), rightBoxX + 4, splitY + 6.8);
  let dy = splitY + 13.5;
  data.sec1.investorDealRows.forEach((row) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    doc.text(pdfSafe(row.label), rightBoxX + 4, dy);
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(row.value), rightBoxX + halfW - 4, dy, { align: 'right' });
    dy += 6.5;
  });
  y = splitY + splitBoxH + 5;

  // =========================================================================
  // SEC 02: COMPANY OVERVIEW & PROVEN PORTFOLIO WORKS
  // =========================================================================
  const s2Title = `${data.sec2.index}  ${data.sec2.title}`;
  drawSectionBanner(data.sec2.index, data.sec2.kicker, data.sec2.title, true);

  const sec2StartY = y;
  const pBoxW = 56;
  const pBoxH = 72;
  const pCapH = drawFramedImage(
    portraitImg,
    margin,
    sec2StartY,
    pBoxW,
    pBoxH,
    data.sec2.portraitCaption
  );

  const textX = margin + pBoxW + 6;
  const textW = contentW - pBoxW - 6;
  let ry = sec2StartY + 2;
  data.sec2.paragraphs.forEach((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(41, 50, 61);
    const lines = doc.splitTextToSize(pdfSafe(p), textW);
    doc.text(lines, textX, ry);
    ry += lines.length * 3.85 + 2.8;
  });
  y = Math.max(sec2StartY + pCapH + 4, ry + 2);

  // One-line highlight box (Dynamic Height)
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  const oneLineWrapped = doc.splitTextToSize(pdfSafe(data.sec2.oneLine), contentW - 8);
  const oneLineH = 7.5 + oneLineWrapped.length * 4.2 + 2.5;
  ensureSpace(oneLineH + 4, s2Title);

  doc.setFillColor(240, 248, 252);
  doc.setDrawColor(3, 105, 161);
  doc.rect(margin, y, contentW, oneLineH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.sec2.oneLineLabel.toUpperCase()), margin + 4, y + 4.8);
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(oneLineWrapped, margin + 4, y + 9.8);
  y += oneLineH + 5;

  // Technical Capabilities Table (Wrapped Rows)
  drawSubheading(data.sec2.techStackTitle);
  data.sec2.techStack.forEach((row, i) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    const catLines = doc.splitTextToSize(pdfSafe(row.category), 56);
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    const toolLines = doc.splitTextToSize(pdfSafe(row.tools), contentW - 65);
    const rh = Math.max(7.2, Math.max(catLines.length, toolLines.length) * 3.6 + 3.2);
    ensureSpace(rh + 1, s2Title);

    doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 252 : 255);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentW, rh, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(24, 34, 47);
    doc.text(catLines, margin + 3, y + 4.6);
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(toolLines, margin + 62, y + 4.6);
    y += rh;
  });
  y += 6;

  // Proven Portfolio Works Grid (2x2 with Dynamic Heights & Real Douala Port Asset)
  if (data.portfolioShowcase) {
    drawSubheading(data.portfolioShowcase.title);
    const cardGap = 5;
    const cardW = (contentW - cardGap) / 2;
    const imgLookup = {
      devledgerReceipt: devledgerImg,
      hotelSuite: hotelSuiteImg,
      doualaPort: operationsPortImg,
      visitCardFront: visitCardFrontImg,
      visitCardBack: visitCardBackImg,
      devledgerQr: devledgerQrImg,
      brandSignage: visitCardFrontImg,
    };

    const projects = data.portfolioShowcase.projects;
    for (let i = 0; i < projects.length; i += 2) {
      const pair = projects.slice(i, i + 2);
      let rowCardH = 52;
      const measured = pair.map((proj) => {
        doc.setFont('times', 'bold');
        doc.setFontSize(9.2);
        const tl = doc.splitTextToSize(pdfSafe(proj.title), cardW - 46);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        const sl = doc.splitTextToSize(pdfSafe(proj.summary), cardW - 46);
        doc.setFont('courier', 'normal');
        doc.setFontSize(7);
        const stkl = doc.splitTextToSize(pdfSafe(proj.stack), cardW - 6);
        const bodyEnd = 10.5 + tl.length * 3.8 + 1 + sl.length * 3.3 + 2.5;
        const topAreaH = Math.max(36, bodyEnd);
        const stackAreaH = stkl.length * 3.2 + 4.5;
        rowCardH = Math.max(rowCardH, topAreaH + stackAreaH);
        return { proj, tl, sl, stkl, stackAreaH };
      });

      ensureSpace(rowCardH + 4, s2Title);
      measured.forEach((m, col) => {
        const cx = margin + col * (cardW + cardGap);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(203, 213, 225);
        doc.rect(cx, y, cardW, rowCardH, 'FD');

        drawFramedImage(imgLookup[m.proj.imageKey], cx + 3, y + 3, 38, 29);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        doc.setTextColor(3, 105, 161);
        doc.text(pdfSafe(m.proj.category.toUpperCase()), cx + 43.5, y + 6.5);

        doc.setFont('times', 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(24, 34, 47);
        doc.text(m.tl, cx + 43.5, y + 11.2);

        const sumStart = y + 11.5 + m.tl.length * 3.8 + 0.8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(71, 85, 105);
        doc.text(m.sl, cx + 43.5, sumStart);

        const footRuleY = y + rowCardH - m.stackAreaH - 1.5;
        doc.setDrawColor(226, 232, 240);
        doc.line(cx + 3, footRuleY, cx + cardW - 3, footRuleY);
        doc.setFont('courier', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(m.stkl, cx + 3, footRuleY + 4.2);
      });
      y += rowCardH + 4;
    }
  }

  // =========================================================================
  // SEC 03: MARKET ANALYSIS
  // =========================================================================
  const s3Title = `${data.sec3.index}  ${data.sec3.title}`;
  drawSectionBanner(data.sec3.index, data.sec3.kicker, data.sec3.title, true);

  const mImgH = drawFramedImage(
    marketDoualaImg,
    margin,
    y,
    contentW,
    54,
    data.sec3.imageCaption
  );
  y += mImgH + 4;

  // 4-Column Market Metrics Strip (Dynamic Height)
  const mmGap = 3;
  const mmW = (contentW - mmGap * 3) / 4;
  let mmH = 20;
  const mmData = data.sec3.marketMetrics.map((m) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    const ll = doc.splitTextToSize(pdfSafe(m.label.toUpperCase()), mmW - 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const nl = doc.splitTextToSize(pdfSafe(m.note), mmW - 6);
    mmH = Math.max(mmH, 13 + ll.length * 3 + nl.length * 3.1 + 2.5);
    return { m, ll, nl };
  });
  ensureSpace(mmH + 5, s3Title);
  mmData.forEach((item, idx) => {
    const mx = margin + idx * (mmW + mmGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(mx, y, mmW, mmH, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(item.ll, mx + 3, y + 5);
    const valY = y + 5 + item.ll.length * 3.2 + 3.2;
    doc.setFont('courier', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(item.m.value), mx + 3, valY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(item.nl, mx + 3, valY + 4.5);
  });
  y += mmH + 5;

  addBodyText(data.sec3.intro, 9);

  // 3-Column Market Problems Grid (Dynamic Title + Body Offsets)
  const probGap = 4;
  const probW = (contentW - probGap * 2) / 3;
  const probTitles = data.sec3.problems.map((pr) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    return doc.splitTextToSize(pdfSafe(pr.title), probW - 6);
  });
  const probBodies = data.sec3.problems.map((pr) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    return doc.splitTextToSize(pdfSafe(pr.body), probW - 6);
  });
  let probH = 44;
  data.sec3.problems.forEach((_, idx) => {
    const h = 6 + probTitles[idx].length * 3.8 + 1.5 + probBodies[idx].length * 3.3 + 3.5;
    probH = Math.max(probH, h);
  });
  ensureSpace(probH + 5, s3Title);

  data.sec3.problems.forEach((_, idx) => {
    const px = margin + idx * (probW + probGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(px, y, probW, probH, 'FD');
    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(24, 34, 47);
    doc.text(probTitles[idx], px + 3, y + 5.8);
    const bodyStartY = y + 6.5 + probTitles[idx].length * 3.8 + 1.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(probBodies[idx], px + 3, bodyStartY);
  });
  y += probH + 6;

  // Target Market 2x3 Bordered Grid (Dynamic Row Heights, Zero Slicing)
  drawSubheading(data.sec3.targetMarketTitle);
  const segGap = 4;
  const segW = (contentW - segGap) / 2;
  const segments = data.sec3.targetSegments;
  for (let i = 0; i < segments.length; i += 2) {
    const pair = segments.slice(i, i + 2);
    let rowSegH = 19;
    const prepared = pair.map((seg, offset) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(8.8);
      const tl = doc.splitTextToSize(pdfSafe(`0${i + offset + 1}. ${seg.segment}`), segW - 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      const sl = doc.splitTextToSize(pdfSafe(seg.detail), segW - 6);
      const h = 5.5 + tl.length * 3.7 + 1.2 + sl.length * 3.3 + 3;
      rowSegH = Math.max(rowSegH, h);
      return { tl, sl };
    });
    ensureSpace(rowSegH + 3, s3Title);
    prepared.forEach((p, col) => {
      const sx = margin + col * (segW + segGap);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.rect(sx, y, segW, rowSegH, 'FD');
      doc.setFont('times', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(3, 105, 161);
      doc.text(p.tl, sx + 3, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(71, 85, 105);
      doc.text(p.sl, sx + 3, y + 6 + p.tl.length * 3.7 + 1);
    });
    y += rowSegH + 3;
  }
  y += 3;

  addBodyText(`${data.sec3.marketMathTitle}: ${data.sec3.marketMath}`, 8.8);

  // =========================================================================
  // SEC 04: PRODUCTS & SERVICES
  // =========================================================================
  const s4Title = `${data.sec4.index}  ${data.sec4.title}`;
  drawSectionBanner(data.sec4.index, data.sec4.kicker, data.sec4.title, true);

  const svGap = 5;
  const svW = (contentW - svGap) / 2;
  const svCapH1 = measureFramedImageHeight(svW, 44, data.sec4.imageCaption);
  const hotelCap = isFr
    ? 'Hotel Spot (atsama-dr.vercel.app) : reservation & paiement Mobile Money'
    : 'Hotel Spot (atsama-dr.vercel.app): booking flow & Mobile Money checkout';
  const svCapH2 = measureFramedImageHeight(svW, 44, hotelCap);
  const svTotalH = Math.max(svCapH1, svCapH2);

  drawFramedImage(visitCardFrontImg, margin, y, svW, 44, data.sec4.imageCaption);
  drawFramedImage(hotelSuiteImg, margin + svW + svGap, y, svW, 44, hotelCap);
  y += svTotalH + 5;

  data.sec4.departments.forEach((dept) => {
    const pkgGap = 3.5;
    const pkgW = (contentW - pkgGap * 2) / 3;
    let pkgH = 38;
    const pkgPrepared = dept.packages.map((pk) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(9.2);
      const nt = doc.splitTextToSize(pdfSafe(pk.name), pkgW - 6);
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      const pt = doc.splitTextToSize(pdfSafe(pk.price), pkgW - 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      const dl = doc.splitTextToSize(pdfSafe(pk.description), pkgW - 6);
      const needed = 10 + nt.length * 3.9 + 1.2 + pt.length * 3.7 + 1.5 + dl.length * 3.3 + 3.2;
      pkgH = Math.max(pkgH, needed);
      return { pk, nt, pt, dl };
    });

    ensureSpace(pkgH + 14, s4Title);
    drawSubheading(`${dept.code} - ${dept.title} (${dept.subtitle})`);

    pkgPrepared.forEach(({ pk, nt, pt, dl }, idx) => {
      const px = margin + idx * (pkgW + pkgGap);
      doc.setFillColor(pk.highlight ? 240 : 255, pk.highlight ? 248 : 255, pk.highlight ? 252 : 255);
      doc.setDrawColor(pk.highlight ? 3 : 203, pk.highlight ? 105 : 213, pk.highlight ? 161 : 225);
      doc.rect(px, y, pkgW, pkgH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(pk.delivery.toUpperCase()), px + 3, y + 5.2);

      const nameY = y + 10;
      doc.setFont('times', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(24, 34, 47);
      doc.text(nt, px + 3, nameY);

      const priceY = nameY + nt.length * 3.9 + 1;
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(3, 105, 161);
      doc.text(pt, px + 3, priceY);

      const descY = priceY + pt.length * 3.7 + 1.4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.setTextColor(71, 85, 105);
      doc.text(dl, px + 3, descY);
    });
    y += pkgH + 5.5;
  });

  // Maintenance & Payment Terms Side-by-Side (Dynamic Equal Height, Zero Slicing)
  const mpW = (contentW - 4) / 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  const maintDescLines = doc.splitTextToSize(pdfSafe(data.sec4.maintenance.description), mpW - 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const payTermsLines = doc.splitTextToSize(pdfSafe(data.sec4.paymentTerms), mpW - 8);
  const mpH = Math.max(
    30,
    17 + maintDescLines.length * 3.4 + 3.5,
    13.5 + payTermsLines.length * 3.5 + 3.5
  );
  ensureSpace(mpH + 5, s4Title);

  doc.setFillColor(24, 34, 47);
  doc.rect(margin, y, mpW, mpH, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(125, 211, 252);
  doc.text(
    pdfSafe(`${data.sec4.maintenance.code} | ${data.sec4.maintenance.price}`),
    margin + 4,
    y + 5.8
  );
  doc.setFont('times', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(data.sec4.maintenance.title), margin + 4, y + 11.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(203, 213, 225);
  doc.text(maintDescLines, margin + 4, y + 16.2);

  const ptX = margin + mpW + 4;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(ptX, y, mpW, mpH, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(9.8);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.sec4.paymentTermsTitle), ptX + 4, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text(payTermsLines, ptX + 4, y + 12.5);
  y += mpH + 6;

  // =========================================================================
  // SEC 05: MARKETING STRATEGIES
  // =========================================================================
  const s5Title = `${data.sec5.index}  ${data.sec5.title}`;
  drawSectionBanner(data.sec5.index, data.sec5.kicker, data.sec5.title, true);

  const mktTopY = y;
  const mImgW = 54;
  const mImgCapH = drawFramedImage(
    marketingDemoImg,
    margin,
    mktTopY,
    mImgW,
    74,
    data.sec5.imageCaption
  );

  const stX = margin + mImgW + 5;
  const stW = contentW - mImgW - 5;
  let sy = mktTopY;
  data.sec5.strategies.forEach((st, i) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.6);
    const tl = doc.splitTextToSize(pdfSafe(`0${i + 1}. ${st.title}`), stW - 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const dl = doc.splitTextToSize(pdfSafe(st.description), stW - 6);
    const titleBlockH = tl.length * 3.6;
    const sh = 5.5 + titleBlockH + 1 + dl.length * 3.3 + 2.5;

    doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 252 : 255);
    doc.setDrawColor(226, 232, 240);
    doc.rect(stX, sy, stW, sh, 'FD');

    doc.setFont('times', 'bold');
    doc.setFontSize(8.6);
    doc.setTextColor(24, 34, 47);
    doc.text(tl, stX + 3, sy + 4.8);

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(st.channel), stX + stW - 3, sy + 4.8, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, stX + 3, sy + 5.2 + titleBlockH + 0.8);
    sy += sh + 1.8;
  });
  y = Math.max(mktTopY + mImgCapH + 4, sy + 4);

  // =========================================================================
  // SEC 06: COMPETITIVE ANALYSIS (WITH GICAM DOUALA LANDMARK PHOTO)
  // =========================================================================
  const s6Title = `${data.sec6.index}  ${data.sec6.title}`;
  drawSectionBanner(data.sec6.index, data.sec6.kicker, data.sec6.title, false);

  const s6ImgW = 68;
  const s6TextW = contentW - s6ImgW - 6;
  const s6ImgCapH = measureFramedImageHeight(s6ImgW, 38, data.sec6.imageCaption);
  let s6TextNeeded = 0;
  const s6Paras = data.sec6.introParagraphs.map((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    const lines = doc.splitTextToSize(pdfSafe(p), s6TextW);
    s6TextNeeded += lines.length * 3.75 + 2.5;
    return lines;
  });
  ensureSpace(Math.max(s6ImgCapH, s6TextNeeded) + 5, s6Title);

  const s6StartY = y;
  let s6ty = s6StartY + 1.5;
  s6Paras.forEach((lines) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(41, 50, 61);
    doc.text(lines, margin, s6ty);
    s6ty += lines.length * 3.75 + 2.5;
  });
  drawFramedImage(
    competitiveGicamImg,
    pageW - margin - s6ImgW,
    s6StartY,
    s6ImgW,
    38,
    data.sec6.imageCaption
  );
  y = Math.max(s6StartY + s6ImgCapH + 4, s6ty + 3);

  // Competitive Comparison Table (Multi-line Wrapped Cells + Header Re-draw on Break)
  const cCols = [34, 35, 34, 31, 46];
  const drawCompRow = (cells: string[], isHeader: boolean, rowIdx: number) => {
    const wrappedCells = cells.map((c, idx) => {
      doc.setFont('helvetica', isHeader || idx === 0 || idx === 4 ? 'bold' : 'normal');
      doc.setFontSize(isHeader ? 7.3 : 7.4);
      return doc.splitTextToSize(pdfSafe(c), cCols[idx] - 4);
    });
    const maxLines = Math.max(...wrappedCells.map((l) => l.length));
    const rh = Math.max(isHeader ? 8 : 9, maxLines * 3.4 + 3.8);

    if (!isHeader && ensureSpace(rh + 2, s6Title)) {
      drawCompRow(
        [
          data.sec6.matrixHeaders.criterion,
          data.sec6.matrixHeaders.agencies,
          data.sec6.matrixHeaders.freelancers,
          data.sec6.matrixHeaders.cybers,
          data.sec6.matrixHeaders.atsama,
        ],
        true,
        0
      );
    }

    let cx = margin;
    wrappedCells.forEach((cl, idx) => {
      if (isHeader) {
        doc.setFillColor(idx === 4 ? 3 : 24, idx === 4 ? 105 : 34, idx === 4 ? 161 : 47);
      } else {
        doc.setFillColor(
          idx === 4 ? 240 : rowIdx % 2 === 0 ? 255 : 248,
          idx === 4 ? 248 : rowIdx % 2 === 0 ? 255 : 250,
          idx === 4 ? 252 : rowIdx % 2 === 0 ? 255 : 252
        );
      }
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, cCols[idx], rh, 'FD');
      doc.setFont('helvetica', isHeader || idx === 0 || idx === 4 ? 'bold' : 'normal');
      doc.setFontSize(isHeader ? 7.3 : 7.4);
      if (isHeader) doc.setTextColor(255, 255, 255);
      else if (idx === 4) doc.setTextColor(3, 105, 161);
      else doc.setTextColor(24, 34, 47);

      doc.text(cl, cx + 2, y + 4.8);
      cx += cCols[idx];
    });
    y += rh;
  };

  ensureSpace(26, s6Title);
  drawCompRow(
    [
      data.sec6.matrixHeaders.criterion,
      data.sec6.matrixHeaders.agencies,
      data.sec6.matrixHeaders.freelancers,
      data.sec6.matrixHeaders.cybers,
      data.sec6.matrixHeaders.atsama,
    ],
    true,
    0
  );
  data.sec6.matrixRows.forEach((r, idx) => {
    drawCompRow(
      [r.criterion, r.agencies, r.facebookFreelancers, r.cyberCafes, r.atsamaDev],
      false,
      idx
    );
  });
  y += 6;

  // =========================================================================
  // SEC 07: OPERATIONAL PLAN & SEC 08: ORGANIZATIONAL STRUCTURE
  // =========================================================================
  const s7Title = `${data.sec7.index}  ${data.sec7.title}`;
  drawSectionBanner(data.sec7.index, data.sec7.kicker, data.sec7.title, true);
  addBodyText(data.sec7.intro, 9);

  // Horizontal 5-Step Process Grid (Dynamic Height, Full Text, Zero Slicing)
  const stGap = 2.5;
  const stepW = (contentW - stGap * 4) / 5;
  let stepH = 42;
  const stepPrepared = data.sec7.steps.map((st) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.3);
    const ttl = doc.splitTextToSize(pdfSafe(st.title), stepW - 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const dl = doc.splitTextToSize(pdfSafe(st.detail), stepW - 5);
    const h = 11 + ttl.length * 3.6 + 1.5 + dl.length * 3.1 + 3;
    stepH = Math.max(stepH, h);
    return { st, ttl, dl };
  });
  ensureSpace(stepH + 5, s7Title);

  stepPrepared.forEach(({ st, ttl, dl }, idx) => {
    const sx = margin + idx * (stepW + stGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(sx, y, stepW, stepH, 'FD');
    doc.setFillColor(3, 105, 161);
    doc.rect(sx, y, stepW, 1.5, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(st.step), sx + 2.5, y + 6.2);

    doc.setFont('times', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(24, 34, 47);
    doc.text(ttl, sx + 2.5, y + 10.8);

    const detY = y + 11.4 + ttl.length * 3.6 + 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, sx + 2.5, detY);
  });
  y += stepH + 5;

  // Sec 07 Bottom Split: Left = Toolchain & Workspace Note (Wrapped!) | Right = Port of Douala Photo
  const s7LeftW = 104;
  const s7RightW = 70;
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.3);
  const tcLines = doc.splitTextToSize(
    pdfSafe(`${data.sec7.toolchainLabel}: ${data.sec7.toolchain}`),
    s7LeftW - 8
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const wsLines = doc.splitTextToSize(pdfSafe(data.sec7.workspaceNote), s7LeftW - 8);
  const s7BoxH = Math.max(38, 6 + tcLines.length * 3.5 + 2.5 + wsLines.length * 3.6 + 3.5);
  const s7ImgCapH = measureFramedImageHeight(s7RightW, 38, data.sec7.imageCaption);
  ensureSpace(Math.max(s7BoxH, s7ImgCapH) + 5, s7Title);

  const s7SplitY = y;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, s7SplitY, s7LeftW, s7BoxH, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(24, 34, 47);
  doc.text(tcLines, margin + 4, s7SplitY + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(wsLines, margin + 4, s7SplitY + 6.5 + tcLines.length * 3.5 + 2);

  drawFramedImage(
    operationsPortImg,
    pageW - margin - s7RightW,
    s7SplitY,
    s7RightW,
    38,
    data.sec7.imageCaption
  );
  y = s7SplitY + Math.max(s7BoxH, s7ImgCapH) + 6;

  // Sec 08 Organizational Structure
  const s8Title = `${data.sec8.index}  ${data.sec8.title}`;
  drawSectionBanner(data.sec8.index, data.sec8.kicker, data.sec8.title, false);

  const leftOrgW = 98;
  const rightOrgW = 76;
  const rightOrgX = pageW - margin - rightOrgW;
  const orgImgCapH = measureFramedImageHeight(rightOrgW, 54, data.sec8.schoolAppCaption);

  let estOrgRolesH = 0;
  const preparedRoles = data.sec8.roles.map((r) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    const rl = doc.splitTextToSize(pdfSafe(r.role), leftOrgW - 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const sl = doc.splitTextToSize(pdfSafe(r.scope), leftOrgW - 6);
    const rh = 9.5 + rl.length * 3.7 + 1 + sl.length * 3.3 + 3;
    estOrgRolesH += rh + 3;
    return { r, rl, sl, rh };
  });
  ensureSpace(Math.max(orgImgCapH, estOrgRolesH) + 4, s8Title);

  const orgY = y;
  drawFramedImage(schoolImg, rightOrgX, orgY, rightOrgW, 54, data.sec8.schoolAppCaption);

  let oy = orgY;
  preparedRoles.forEach(({ r, rl, sl, rh }) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, oy, leftOrgW, rh, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(r.stage), margin + 3, oy + 4.8);
    doc.setFont('courier', 'bold');
    doc.text(pdfSafe(r.compensation), margin + leftOrgW - 3, oy + 4.8, { align: 'right' });

    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(24, 34, 47);
    doc.text(rl, margin + 3, oy + 9.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(sl, margin + 3, oy + 9.8 + rl.length * 3.7 + 0.8);
    oy += rh + 3;
  });
  y = Math.max(orgY + orgImgCapH + 4, oy + 3);

  // =========================================================================
  // SEC 09.1 CAPITAL & SEC 09.2 REVENUE PROJECTIONS
  // =========================================================================
  const s9Title = `${data.sec9.index}  ${data.sec9.title}`;
  drawSectionBanner(data.sec9.index, data.sec9.kicker, data.sec9.title, true);

  // 9.1 Capital Requirements Table: [Item (50mm) | Purpose (96mm) | Cost (34mm)] = 180mm
  // Merged columns 1+2 (146mm) on footer row guarantee totalLabel + totalValue NEVER collide!
  drawSubheading(data.sec9.sub91.title);
  const capColItem = 50;
  const capColPurpose = 96;
  const capColCost = 34;

  const drawCapHead = () => {
    const rh = 8;
    const x1 = margin;
    const x2 = x1 + capColItem;
    const x3 = x2 + capColPurpose;

    doc.setFillColor(24, 34, 47);
    doc.setDrawColor(203, 213, 225);
    doc.rect(x1, y, capColItem, rh, 'FD');
    doc.rect(x2, y, capColPurpose, rh, 'FD');
    doc.rect(x3, y, capColCost, rh, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(data.sec9.sub91.headers.item), x1 + 2.5, y + 5.1);
    doc.text(pdfSafe(data.sec9.sub91.headers.purpose), x2 + 2.5, y + 5.1);
    doc.text(pdfSafe(data.sec9.sub91.headers.cost), x3 + capColCost - 2.5, y + 5.1, {
      align: 'right',
    });
    y += rh;
  };

  drawCapHead();
  data.sec9.sub91.items.forEach((r, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    const itemLines = doc.splitTextToSize(pdfSafe(r.item), capColItem - 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const purposeLines = doc.splitTextToSize(pdfSafe(r.purpose), capColPurpose - 5);
    const rh = Math.max(7.6, Math.max(itemLines.length, purposeLines.length) * 3.5 + 3.4);

    if (ensureSpace(rh + 2, s9Title)) {
      drawCapHead();
    }

    const x1 = margin;
    const x2 = x1 + capColItem;
    const x3 = x2 + capColPurpose;
    doc.setFillColor(
      idx % 2 === 0 ? 255 : 248,
      idx % 2 === 0 ? 255 : 250,
      idx % 2 === 0 ? 255 : 252
    );
    doc.setDrawColor(203, 213, 225);
    doc.rect(x1, y, capColItem, rh, 'FD');
    doc.rect(x2, y, capColPurpose, rh, 'FD');
    doc.rect(x3, y, capColCost, rh, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(24, 34, 47);
    doc.text(itemLines, x1 + 2.5, y + 4.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(71, 85, 105);
    doc.text(purposeLines, x2 + 2.5, y + 4.6);

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.7);
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(r.costLabel), x3 + capColCost - 2.5, y + 4.6, { align: 'right' });

    y += rh;
  });

  // Footer Total Row (Merged Left 146mm + Right 34mm)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const footLeftLines = doc.splitTextToSize(
    pdfSafe(data.sec9.sub91.totalLabel),
    capColItem + capColPurpose - 6
  );
  const footH = Math.max(8.5, footLeftLines.length * 3.7 + 4);
  ensureSpace(footH + 2, s9Title);

  doc.setFillColor(240, 248, 252);
  doc.setDrawColor(3, 105, 161);
  doc.rect(margin, y, capColItem + capColPurpose, footH, 'FD');
  doc.rect(margin + capColItem + capColPurpose, y, capColCost, footH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(24, 34, 47);
  doc.text(footLeftLines, margin + 2.5, y + 5.2);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.4);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(data.sec9.sub91.totalValue),
    margin + capColItem + capColPurpose + capColCost - 2.5,
    y + 5.2,
    { align: 'right' }
  );
  y += footH + 5;

  // Capital Chart
  const capChartH = contentW * (440 / 1200);
  ensureSpace(capChartH + 6, s9Title);
  doc.addImage(capChartUrl, 'JPEG', margin, y, contentW, capChartH);
  y += capChartH + 6;

  // 9.2 Revenue Projections (2x2 Grid with Full Wrapped Details, Zero Truncation)
  drawSubheading(data.sec9.sub92.title);
  const revGap = 4;
  const revW = (contentW - revGap) / 2;
  const streams = data.sec9.sub92.streams;
  for (let i = 0; i < streams.length; i += 2) {
    const pair = streams.slice(i, i + 2);
    let rowRevH = 26;
    const prepared = pair.map((st) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(8.9);
      const labelLines = doc.splitTextToSize(pdfSafe(st.label), revW - 38);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      const detailBlocks = st.details.map((d) =>
        doc.splitTextToSize(pdfSafe(`- ${d}`), revW - 6)
      );
      const headerH = 5.5 + labelLines.length * 3.7;
      const bodyH = detailBlocks.reduce((acc, lines) => acc + lines.length * 3.2 + 1.2, 0);
      rowRevH = Math.max(rowRevH, headerH + 2 + bodyH + 3);
      return { st, labelLines, detailBlocks, headerH };
    });
    ensureSpace(rowRevH + 4, s9Title);
    prepared.forEach(({ st, labelLines, detailBlocks, headerH }, col) => {
      const rx = margin + col * (revW + revGap);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.rect(rx, y, revW, rowRevH, 'FD');

      doc.setFont('times', 'bold');
      doc.setFontSize(8.9);
      doc.setTextColor(24, 34, 47);
      doc.text(labelLines, rx + 3, y + 5.2);

      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(3, 105, 161);
      doc.text(pdfSafe(st.amountLabel), rx + revW - 3, y + 5.2, { align: 'right' });

      let dy = y + headerH + 1.8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(71, 85, 105);
      detailBlocks.forEach((dl) => {
        doc.text(dl, rx + 3, dy);
        dy += dl.length * 3.2 + 1.2;
      });
    });
    y += rowRevH + 3.5;
  }

  // =========================================================================
  // SEC 09.3 PROFITABILITY & REVENUE MIX CHART
  // =========================================================================
  newPage(s9Title);
  drawSubheading(data.sec9.sub93.title);

  const plLeftW = 108;
  const plRightW = 68;
  const plRightX = pageW - margin - plRightW;

  interface PlEntry {
    lblLines: string[];
    val: string;
    bold: boolean;
    highlight: boolean;
  }
  const allPlEntries: PlEntry[] = [
    ...data.sec9.sub93.expenditureRows.map((r) => ({
      lblLines: doc.splitTextToSize(pdfSafe(r.label), plLeftW - 36),
      val: r.amount,
      bold: false,
      highlight: false,
    })),
    {
      lblLines: doc.splitTextToSize(pdfSafe(data.sec9.sub93.totalSpentLabel), plLeftW - 36),
      val: data.sec9.sub93.totalSpentValue,
      bold: true,
      highlight: false,
    },
    ...data.sec9.sub93.revenueRows.map((r) => ({
      lblLines: doc.splitTextToSize(pdfSafe(r.label), plLeftW - 36),
      val: r.amount,
      bold: false,
      highlight: false,
    })),
    {
      lblLines: doc.splitTextToSize(pdfSafe(data.sec9.sub93.totalGainedLabel), plLeftW - 36),
      val: data.sec9.sub93.totalGainedValue,
      bold: true,
      highlight: false,
    },
    {
      lblLines: doc.splitTextToSize(pdfSafe(data.sec9.sub93.netProfitLabel), plLeftW - 36),
      val: data.sec9.sub93.netProfitValue,
      bold: true,
      highlight: true,
    },
  ];

  // Re-measure cleanly using exact fonts
  let leftTotalH = 5;
  allPlEntries.forEach((entry, idx) => {
    doc.setFont('helvetica', entry.bold ? 'bold' : 'normal');
    doc.setFontSize(7.8);
    const rawText =
      idx < data.sec9.sub93.expenditureRows.length
        ? data.sec9.sub93.expenditureRows[idx].label
        : idx === data.sec9.sub93.expenditureRows.length
          ? data.sec9.sub93.totalSpentLabel
          : idx < data.sec9.sub93.expenditureRows.length + 1 + data.sec9.sub93.revenueRows.length
            ? data.sec9.sub93.revenueRows[idx - data.sec9.sub93.expenditureRows.length - 1].label
            : idx ===
                data.sec9.sub93.expenditureRows.length + 1 + data.sec9.sub93.revenueRows.length
              ? data.sec9.sub93.totalGainedLabel
              : data.sec9.sub93.netProfitLabel;
    entry.lblLines = doc.splitTextToSize(pdfSafe(rawText), plLeftW - 38);
    leftTotalH += Math.max(5.8, entry.lblLines.length * 3.6 + 2.4);
  });
  leftTotalH += 2;

  let rightTotalH = 12.5;
  const pePrepared = data.sec9.sub93.plainEnglishBullets.map((b) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const bl = doc.splitTextToSize(pdfSafe(`- ${b}`), plRightW - 8);
    rightTotalH += bl.length * 3.5 + 2.4;
    return bl;
  });
  rightTotalH += 3;

  const plBoxH = Math.max(58, leftTotalH, rightTotalH);
  ensureSpace(plBoxH + 6, s9Title);
  const plY = y;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, plY, plLeftW, plBoxH, 'FD');

  let py = plY + 5.5;
  allPlEntries.forEach((entry) => {
    const rowStep = Math.max(5.8, entry.lblLines.length * 3.6 + 2.4);
    if (entry.highlight) {
      doc.setFillColor(240, 248, 252);
      doc.rect(margin + 0.8, py - 3.8, plLeftW - 1.6, rowStep + 0.4, 'F');
      doc.setDrawColor(3, 105, 161);
      doc.line(margin + 1, py - 3.8, margin + plLeftW - 1, py - 3.8);
    }
    doc.setFont('helvetica', entry.bold ? 'bold' : 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(entry.highlight ? 3 : 24, entry.highlight ? 105 : 34, entry.highlight ? 161 : 47);
    doc.text(entry.lblLines, margin + 3, py);

    doc.setFont('courier', entry.bold ? 'bold' : 'normal');
    doc.text(pdfSafe(entry.val), margin + plLeftW - 3, py, { align: 'right' });
    py += rowStep;
  });

  doc.setFillColor(24, 34, 47);
  doc.rect(plRightX, plY, plRightW, plBoxH, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.sec9.sub93.plainEnglishTitle.toUpperCase()), plRightX + 4, plY + 6.8);
  let by = plY + 12.5;
  pePrepared.forEach((bl) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(226, 232, 240);
    doc.text(bl, plRightX + 4, by);
    by += bl.length * 3.5 + 2.4;
  });

  y = plY + plBoxH + 6;

  // Revenue & Profit Chart
  const revChartH = contentW * (420 / 1200);
  ensureSpace(revChartH + 8, s9Title);
  doc.addImage(revChartUrl, 'JPEG', margin, y, contentW, revChartH);
  y += revChartH + 6;

  // Featured Douala Infrastructure Visual for Sec 09 (Pont sur le Wouri)
  const wouriCapH = measureFramedImageHeight(contentW, 44, data.sec9.imageCaption);
  ensureSpace(wouriCapH + 4, s9Title);
  const actualWouriH = drawFramedImage(
    financeWouriImg,
    margin,
    y,
    contentW,
    44,
    data.sec9.imageCaption
  );
  y += actualWouriH + 5;

  // =========================================================================
  // SEC 09.4: MONTHLY CASH FLOW FORECAST (DEDICATED CLEAN PAGE)
  // =========================================================================
  newPage(s9Title);
  drawSubheading(data.sec9.sub94.title);

  const cashChartH = contentW * (430 / 1200);
  doc.addImage(cashChartUrl, 'JPEG', margin, y, contentW, cashChartH);
  y += cashChartH + 6;

  // Wide Milestone Column Table: [18, 24, 24, 26, 26, 62] = 180mm (Zero text clipping!)
  const cfCols = [18, 24, 24, 26, 26, 62];
  const drawCfHead = () => {
    const hdrs = isFr
      ? ['Mois', 'Revenus', 'Depenses', 'Net Mensuel', 'Cumul Net', 'Etape Cle']
      : ['Month', 'Revenue', 'Expenses', 'Monthly Net', 'Cumulative', 'Milestone'];
    let cx = margin;
    hdrs.forEach((h, i) => {
      doc.setFillColor(24, 34, 47);
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, cfCols[i], 7, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(h, cx + 1.8, y + 4.7);
      cx += cfCols[i];
    });
    y += 7;
  };
  ensureSpace(88, s9Title);
  drawCfHead();

  let cumVal = 0;
  data.sec9.sub94.cashFlowData.forEach((pt, idx) => {
    cumVal += pt.netMonthly;
    const rowVals = [
      pt.month,
      formatFcfa(pt.revenue).replace(' FCFA', ''),
      formatFcfa(pt.expenses).replace(' FCFA', ''),
      (pt.netMonthly >= 0 ? '+' : '') + formatFcfa(pt.netMonthly).replace(' FCFA', ''),
      (cumVal >= 0 ? '+' : '') + formatFcfa(cumVal).replace(' FCFA', ''),
      pt.note,
    ];
    const wrappedVals = rowVals.map((val, ci) => {
      doc.setFont(
        ci >= 1 && ci <= 4 ? 'courier' : 'helvetica',
        ci === 0 || ci === 4 ? 'bold' : 'normal'
      );
      doc.setFontSize(6.9);
      return doc.splitTextToSize(pdfSafe(val), cfCols[ci] - 3.2);
    });
    const maxLines = Math.max(...wrappedVals.map((l) => l.length));
    const rh = Math.max(6.2, maxLines * 3.3 + 2.6);

    if (ensureSpace(rh + 1, s9Title)) {
      drawCfHead();
    }

    let cx = margin;
    wrappedVals.forEach((lines, ci) => {
      doc.setFillColor(
        idx % 2 === 0 ? 255 : 248,
        idx % 2 === 0 ? 255 : 250,
        idx % 2 === 0 ? 255 : 252
      );
      doc.setDrawColor(226, 232, 240);
      doc.rect(cx, y, cfCols[ci], rh, 'FD');
      doc.setFont(
        ci >= 1 && ci <= 4 ? 'courier' : 'helvetica',
        ci === 0 || ci === 4 ? 'bold' : 'normal'
      );
      doc.setFontSize(6.9);
      doc.setTextColor(
        ci === 3 && pt.netMonthly < 0 ? 180 : ci === 4 && cumVal >= 0 ? 3 : 24,
        ci === 3 && pt.netMonthly < 0 ? 83 : ci === 4 && cumVal >= 0 ? 105 : 34,
        ci === 3 && pt.netMonthly < 0 ? 9 : ci === 4 && cumVal >= 0 ? 161 : 47
      );
      doc.text(lines, cx + 1.6, y + 4.2);
      cx += cfCols[ci];
    });
    y += rh;
  });

  // =========================================================================
  // SEC 10: RISK ASSESSMENT & SEC 11: 90-DAY ROADMAP
  // =========================================================================
  const s10Title = `${data.sec10.index}  ${data.sec10.title}`;
  drawSectionBanner(data.sec10.index, data.sec10.kicker, data.sec10.title, true);

  const rCols = [44, 18, 118];
  const drawRiskHead = () => {
    let cx = margin;
    [data.sec10.headers.risk, data.sec10.headers.level, data.sec10.headers.mitigation].forEach(
      (h, i) => {
        doc.setFillColor(24, 34, 47);
        doc.setDrawColor(203, 213, 225);
        doc.rect(cx, y, rCols[i], 7.5, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(255, 255, 255);
        doc.text(pdfSafe(h), cx + 2.5, y + 5);
        cx += rCols[i];
      }
    );
    y += 7.5;
  };
  drawRiskHead();

  data.sec10.items.forEach((item, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    const ml = doc.splitTextToSize(pdfSafe(item.mitigation), rCols[2] - 5);
    doc.setFont('helvetica', 'bold');
    const rl = doc.splitTextToSize(pdfSafe(item.risk), rCols[0] - 5);
    const rh = Math.max(9.5, Math.max(ml.length, rl.length) * 3.6 + 3.6);
    if (ensureSpace(rh + 1, s10Title)) {
      drawRiskHead();
    }
    let cx = margin;
    [rl, [pdfSafe(item.level)], ml].forEach((lines, ci) => {
      doc.setFillColor(
        idx % 2 === 0 ? 255 : 248,
        idx % 2 === 0 ? 255 : 250,
        idx % 2 === 0 ? 255 : 252
      );
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, rCols[ci], rh, 'FD');
      doc.setFont('helvetica', ci === 0 || ci === 1 ? 'bold' : 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(ci === 1 ? 3 : 24, ci === 1 ? 105 : 34, ci === 1 ? 161 : 47);
      doc.text(lines, cx + 2.5, y + 4.8);
      cx += rCols[ci];
    });
    y += rh;
  });
  y += 5;

  // Sec 10 Matched Visual: DevLedger QR Integrity Verification Showcase
  const qrBoxH = 38;
  const qrLeftW = 72;
  const qrCapLines = doc.splitTextToSize(pdfSafe(data.sec10.imageCaption), contentW - qrLeftW - 10);
  ensureSpace(qrBoxH + 6, s10Title);
  const qrPanelY = y;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, qrPanelY, contentW, qrBoxH, 'FD');
  drawFramedImage(devledgerQrImg, margin + 3, qrPanelY + 3, qrLeftW, qrBoxH - 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(isFr ? 'CONTROLE TECHNIQUE & AUDIT QR' : 'TECHNICAL & QR AUDIT CONTROL'),
    margin + qrLeftW + 8,
    qrPanelY + 10
  );
  doc.setFont('times', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(qrCapLines, margin + qrLeftW + 8, qrPanelY + 16.5);
  y = qrPanelY + qrBoxH + 7;

  // Sec 11 First 90 Days Implementation Roadmap (With Airport Gateway Photo & Dynamic Card Heights)
  const s11Title = `${data.sec11.index}  ${data.sec11.title}`;
  drawSectionBanner(data.sec11.index, data.sec11.kicker, data.sec11.title, false);

  const airImgH = measureFramedImageHeight(contentW, 38, data.sec11.imageCaption);
  ensureSpace(airImgH + 4, s11Title);
  const actualAirH = drawFramedImage(
    roadmapAirportImg,
    margin,
    y,
    contentW,
    38,
    data.sec11.imageCaption
  );
  y += actualAirH + 4;

  const phGap = 4;
  const phW = (contentW - phGap * 2) / 3;
  let maxPhActionsH = 30;
  let maxTargetH = 9;
  const phPrepared = data.sec11.phases.map((ph) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    const titleLines = doc.splitTextToSize(pdfSafe(ph.title), phW - 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const actBlocks = ph.actions.map((act) =>
      doc.splitTextToSize(pdfSafe(`- ${act}`), phW - 6)
    );
    const actsH = actBlocks.reduce((acc, l) => acc + l.length * 3.3 + 1.8, 0);
    maxPhActionsH = Math.max(maxPhActionsH, 11.5 + titleLines.length * 4 + 1.5 + actsH);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    const tl = doc.splitTextToSize(pdfSafe(ph.target), phW - 7);
    const th = Math.max(9, tl.length * 3.3 + 4);
    maxTargetH = Math.max(maxTargetH, th);
    return { ph, titleLines, actBlocks, tl };
  });
  const phH = Math.max(60, 8 + maxPhActionsH + 3 + maxTargetH + 3);
  ensureSpace(phH + 5, s11Title);

  phPrepared.forEach(({ ph, titleLines, actBlocks, tl }, idx) => {
    const px = margin + idx * (phW + phGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(24, 34, 47);
    doc.rect(px, y, phW, phH, 'FD');

    doc.setFillColor(24, 34, 47);
    doc.rect(px, y, phW, 8, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(125, 211, 252);
    doc.text(pdfSafe(`${ph.phase} | ${ph.days}`), px + 3, y + 5.2);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(24, 34, 47);
    doc.text(titleLines, px + 3, y + 13.5);

    let ay = y + 14.5 + titleLines.length * 4 + 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(71, 85, 105);
    actBlocks.forEach((al) => {
      doc.text(al, px + 3, ay);
      ay += al.length * 3.3 + 1.8;
    });

    const targetBoxY = y + phH - maxTargetH - 2;
    doc.setFillColor(240, 248, 252);
    doc.setDrawColor(3, 105, 161);
    doc.rect(px + 2, targetBoxY, phW - 4, maxTargetH, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(3, 105, 161);
    doc.text(tl, px + 3.5, targetBoxY + 4.3);
  });

  // =========================================================================
  // SEC 12: CONCLUSION (OUTRO) & APPENDICES A-C
  // =========================================================================
  const s12Title = `${data.outro.index}  ${data.outro.title}`;
  drawSectionBanner(data.outro.index, data.outro.kicker, data.outro.title, true);

  const hImgH = drawFramedImage(horizonImg, margin, y, contentW, 42, data.outro.horizonCaption);
  y += hImgH + 3.5;

  data.outro.paragraphs.forEach((p) => addBodyText(p, 8.8));

  // Closing Quote + Official Founder Signature & Studio Stamp Seal Block
  doc.setFont('times', 'italic');
  doc.setFontSize(9.4);
  const cq = doc.splitTextToSize(pdfSafe(data.outro.closingQuote), contentW - 10);
  const quoteStripH = Math.max(13, cq.length * 4.3 + 6);
  const authH = 29;
  ensureSpace(quoteStripH + authH + 6, s12Title);

  const sealBoxY = y;
  doc.setFillColor(24, 34, 47);
  doc.rect(margin, sealBoxY, contentW, quoteStripH, 'F');
  doc.setFont('times', 'italic');
  doc.setFontSize(9.4);
  doc.setTextColor(255, 255, 255);
  doc.text(cq, pageW / 2, sealBoxY + 6.2, { align: 'center' });

  const authY = sealBoxY + quoteStripH;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.rect(margin, authY, contentW, authH, 'FD');

  if (logoImg) {
    const lr = logoImg.width / logoImg.height;
    const lw = Math.min(26, 11 * lr);
    doc.addImage(logoImg.dataUrl, 'JPEG', margin + 4, authY + 3, lw, lw / lr);
  }
  doc.setFont('times', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.outro.signatureName), margin + 4, authY + 18.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafe(data.outro.signatureRole), margin + 4, authY + 23);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.meta.email), margin + 4, authY + 26.8);

  doc.setDrawColor(226, 232, 240);
  doc.line(margin + 78, authY + 3, margin + 78, authY + authH - 3);

  const sigColX = margin + 82;
  if (signatureImg) {
    const sr = signatureImg.width / signatureImg.height;
    let sw = 40;
    let sh = sw / sr;
    if (sh > 16) {
      sh = 16;
      sw = sh * sr;
    }
    doc.addImage(signatureImg.dataUrl, 'JPEG', sigColX + (48 - sw) / 2, authY + 3.5, sw, sh);
  }
  doc.setDrawColor(148, 163, 184);
  doc.line(sigColX + 4, authY + 21, sigColX + 44, authY + 21);
  doc.setFont('courier', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    pdfSafe(isFr ? 'SIGNATURE DU FONDATEUR' : 'FOUNDER SIGNATURE'),
    sigColX + 24,
    authY + 25.5,
    { align: 'center' }
  );

  const stpColX = margin + 136;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin + 133, authY + 3, margin + 133, authY + authH - 3);
  if (stampImg) {
    const stpr = stampImg.width / stampImg.height;
    const stph = 21;
    const stpw = stph * stpr;
    doc.addImage(stampImg.dataUrl, 'JPEG', stpColX + (40 - stpw) / 2, authY + 1.8, stpw, stph);
  }
  doc.setFont('courier', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(isFr ? 'CACHET OFFICIEL ATSAMADR' : 'OFFICIAL STUDIO STAMP'),
    stpColX + 20,
    authY + 26.2,
    { align: 'center' }
  );

  y = authY + authH + 6;

  // Appendices A, B, C Bordered Directory (Wrapped Pricing Details & Dynamic Height!)
  const appLeftW = 108;
  const appRightW = 68;
  const appRightX = pageW - margin - appRightW;
  let appANeededH = 11;
  const appAPrepared = data.appendix.appA.rows.map((r) => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.9);
    const dl = doc.splitTextToSize(pdfSafe(r.details), appLeftW - 6);
    const rowH = 3.8 + dl.length * 3.2 + 2;
    appANeededH += rowH;
    return { r, dl, rowH };
  });
  const appBoxH = Math.max(46, appANeededH + 2);
  ensureSpace(appBoxH + 14, s12Title);

  drawSubheading(data.appendix.title);
  const appY = y;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, appY, appLeftW, appBoxH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.appendix.appA.title), margin + 3, appY + 5.5);
  let aay = appY + 11;
  appAPrepared.forEach(({ r, dl, rowH }) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(r.dept), margin + 3, aay);
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, margin + 3, aay + 3.6);
    aay += rowH;
  });

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.rect(appRightX, appY, appRightW, appBoxH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.appendix.appB.title), appRightX + 3, appY + 5.5);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.portfolioUrl), appRightX + 3, appY + 11);
  doc.text(pdfSafe(data.meta.testimonialsUrl), appRightX + 3, appY + 15.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.appendix.appC.title), appRightX + 3, appY + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.preparedBy), appRightX + 3, appY + 29.5);
  doc.text(pdfSafe(data.meta.location), appRightX + 3, appY + 34);
  doc.text(pdfSafe(data.meta.email), appRightX + 3, appY + 38.5);

  // =========================================================================
  // FILL DYNAMIC TABLE OF CONTENTS PAGE NUMBERS ON PAGE 2
  // =========================================================================
  doc.setPage(tocPageNumber);
  const tocColW = (contentW - 12) / 2;
  tocEntries.forEach((entry, idx) => {
    const col = idx < 6 ? 0 : 1;
    const row = idx < 6 ? idx : idx - 6;
    const tx = margin + 4 + col * (tocColW + 4);
    const ty = tocBoxY + 13.5 + row * 5.7;

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(entry.index), tx, ty);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(24, 34, 47);
    const tocTitle = pdfSafe(entry.title);
    const maxTitleW = tocColW - 16;
    let displayTitle = tocTitle;
    while (doc.getTextWidth(displayTitle) > maxTitleW && displayTitle.length > 5) {
      displayTitle = displayTitle.slice(0, -4) + '...';
    }
    doc.text(displayTitle, tx + 7.5, ty);

    doc.setFont('courier', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(String(entry.page).padStart(2, '0'), tx + tocColW - 2, ty, { align: 'right' });
  });

  // =========================================================================
  // APPLY ARCHITECTURAL DOUBLE-RULE PAGE BORDERS & RUNNING HEADERS/FOOTERS
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    doc.setDrawColor(24, 34, 47);
    doc.setLineWidth(0.55);
    doc.rect(8, 8, pageW - 16, pageH - 16);

    doc.setDrawColor(3, 105, 161);
    doc.setLineWidth(0.2);
    doc.rect(9.5, 9.5, pageW - 19, pageH - 19);

    if (p >= 2) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(
        pdfSafe(isFr ? 'ATSAMA DEV | PLAN D\'AFFAIRES INVESTISSEUR' : 'ATSAMA DEV | INVESTOR BUSINESS PLAN'),
        margin,
        15.5
      );

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(3, 105, 161);
      doc.text(
        pdfSafe(pageSections[p] || data.meta.title).toUpperCase(),
        pageW - margin,
        15.5,
        { align: 'right' }
      );

      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.line(margin, 18, pageW - margin, 18);

      doc.line(margin, pageH - 16, pageW - margin, pageH - 16);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(100, 116, 139);
      doc.text(
        pdfSafe(`${data.meta.preparedBy} | ${data.meta.location} | ${data.meta.email}`),
        margin,
        pageH - 11.5
      );

      doc.setFont('courier', 'bold');
      doc.setTextColor(24, 34, 47);
      doc.text(
        pdfSafe(isFr ? `Page ${p} / ${totalPages}` : `Page ${p} of ${totalPages}`),
        pageW - margin,
        pageH - 11.5,
        { align: 'right' }
      );
    }
  }

  const filename = isFr
    ? 'Atsama-Dev-Plan-Affaires-FR.pdf'
    : 'Atsama-Dev-Business-Plan-EN.pdf';
  doc.save(filename);
}
