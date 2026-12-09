import { jsPDF } from 'jspdf';
import { BUSINESS_PLAN_ASSETS, businessPlanData } from '../data/businessPlanData';
import { CapitalItem, CashFlowPoint, Language, RevenueStream } from '../types/businessPlan';
import {
  PORTFOLIO_URL,
  WHATSAPP_DISPLAY,
  generateQrDataUrl,
  renderPromotionalFlyerDataUrl,
} from './qrAndFlyer';
import { renderCursiveScriptImage, renderPdfIcon } from './pdfIconsAndCursive';

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
  canvas: HTMLCanvasElement;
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

function loadRawImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Loads an image preserving exact natural aspect ratio (for UI screenshots, flyers, cards, seals)
 */
async function loadExactImage(src: string, maxDim = 1300): Promise<LoadedImage | null> {
  const img = await loadRawImage(src);
  if (!img) return null;
  try {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.92),
      width: w,
      height: h,
      canvas,
    };
  } catch {
    return null;
  }
}

/**
 * Loads and center-crops (cover-fit) a photograph to match an exact target aspect ratio
 * so the image fills 100% of its container edge-to-edge with zero white margins.
 */
async function loadCoverImage(
  src: string,
  targetAspect: number,
  yFocus = 0.5,
  targetW = 1100
): Promise<LoadedImage | null> {
  const img = await loadRawImage(src);
  if (!img) return null;
  try {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    const srcAspect = sw / sh;
    let cropW = sw;
    let cropH = sh;
    let sx = 0;
    let sy = 0;

    if (srcAspect > targetAspect) {
      cropW = Math.round(sh * targetAspect);
      sx = Math.round((sw - cropW) / 2);
    } else if (srcAspect < targetAspect) {
      cropH = Math.round(sw / targetAspect);
      sy = Math.round((sh - cropH) * yFocus);
    }

    const outW = Math.min(targetW, cropW);
    const outH = Math.max(1, Math.round(outW / targetAspect));
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.92),
      width: outW,
      height: outH,
      canvas,
    };
  } catch {
    return null;
  }
}

function drawRoundedRectCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function renderCapitalChart(items: CapitalItem[], isFr: boolean): string {
  const w = 1200;
  const h = 450;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Soft outer red-accented border
  drawRoundedRectCanvas(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.strokeStyle = '#FECACA';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#991B1B';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(
    isFr
      ? 'Allocation du Capital & Couts Initiaux (1 430 000 FCFA)'
      : 'Initial Production Outlay & Capital Allocation (1,430,000 FCFA)',
    28,
    42
  );

  // Left: Donut Ring Chart
  const total = items.reduce((s, r) => s + r.cost, 0);
  const palette = [
    '#DC2626',
    '#B91C1C',
    '#EF4444',
    '#18222F',
    '#0369A1',
    '#0284C7',
    '#475569',
    '#64748B',
  ];
  const dcx = 165;
  const dcy = 248;
  const dRad = 115;
  let startAngle = -Math.PI / 2;

  items.forEach((row, idx) => {
    const slice = (row.cost / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(dcx, dcy, dRad, startAngle, startAngle + slice - 0.02);
    ctx.strokeStyle = palette[idx % palette.length];
    ctx.lineWidth = 42;
    ctx.stroke();
    startAngle += slice;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#991B1B';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(isFr ? 'CAPITAL' : 'OUTLAY', dcx, dcy - 10);
  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('1.43M', dcx, dcy + 20);

  // Right: Rounded-End Horizontal Progress Bars
  ctx.textAlign = 'left';
  const maxCost = Math.max(...items.map((i) => i.cost));
  const startY = 76;
  const rowH = 44;
  const labelX = 335;
  const barX = 675;
  const maxBarW = 345;

  items.forEach((row, idx) => {
    const y = startY + idx * rowH;
    const color = palette[idx % palette.length];

    ctx.beginPath();
    ctx.arc(labelX, y + 12, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(pdfSafe(row.item), labelX + 14, y + 17);

    drawRoundedRectCanvas(ctx, barX, y + 4, maxBarW, 18, 9);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();

    const bw = Math.max(18, Math.round((row.cost / maxCost) * maxBarW));
    drawRoundedRectCanvas(ctx, barX, y + 4, bw, 18, 9);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = '#B91C1C';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(pdfSafe(row.costLabel), barX + maxBarW + 16, y + 18);
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function renderRevenueProfitChart(streams: RevenueStream[], isFr: boolean): string {
  const w = 1200;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  drawRoundedRectCanvas(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(
    isFr
      ? 'Structure du Revenu & Cout de Production (Rouge) vs Gains'
      : 'Year 1 Revenue Mix & Cost of Production (Red) vs. Profit',
    28,
    42
  );

  // Left: Donut Ring + Bars
  const colors = ['#18222F', '#0369A1', '#0EA5E9', '#64748B'];
  const totalRev = streams.reduce((s, r) => s + r.amount, 0);
  const dcx = 138;
  const dcy = 248;
  let ang = -Math.PI / 2;

  streams.forEach((s, i) => {
    const sl = (s.amount / totalRev) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(dcx, dcy, 90, ang, ang + sl - 0.025);
    ctx.strokeStyle = colors[i % colors.length];
    ctx.lineWidth = 34;
    ctx.stroke();
    ang += sl;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5C6672';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(isFr ? 'TOTAL AN 1' : 'YEAR 1', dcx, dcy - 8);
  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('5.75M', dcx, dcy + 20);

  ctx.textAlign = 'left';
  streams.forEach((s, i) => {
    const y = 94 + i * 80;
    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(pdfSafe(s.label), 270, y);

    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`${pdfSafe(s.amountLabel)} (${s.sharePercent}%)`, 270, y + 21);

    drawRoundedRectCanvas(ctx, 270, y + 30, 315, 16, 8);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();

    drawRoundedRectCanvas(
      ctx,
      270,
      y + 30,
      Math.max(16, Math.round((s.sharePercent / 100) * 315)),
      16,
      8
    );
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
  });

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(620, 74);
  ctx.lineTo(620, 405);
  ctx.stroke();

  // Right: Gradient Rounded Bars (RED Cost of Production vs Navy Revenue vs Sky Net Profit)
  const baseLine = 365;
  const maxBarH = 225;
  const bars = [
    {
      label: isFr ? 'Cout Production' : 'Production Cost',
      val: 2.03,
      text: '2.03M',
      topColor: '#EF4444',
      botColor: '#B91C1C',
      textColor: '#B91C1C',
    },
    {
      label: isFr ? 'Total Revenus' : 'Total Revenue',
      val: 5.75,
      text: '5.75M',
      topColor: '#334155',
      botColor: '#18222F',
      textColor: '#18222F',
    },
    {
      label: isFr ? 'Benefice Net' : 'Net Profit',
      val: 3.72,
      text: '3.72M',
      topColor: '#10B981',
      botColor: '#0F766E',
      textColor: '#0F766E',
    },
  ];

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(655, baseLine);
  ctx.lineTo(1165, baseLine);
  ctx.stroke();

  bars.forEach((b, idx) => {
    const x = 690 + idx * 162;
    const bh = Math.round((b.val / 5.75) * maxBarH);
    const grad = ctx.createLinearGradient(x, baseLine - bh, x, baseLine);
    grad.addColorStop(0, b.topColor);
    grad.addColorStop(1, b.botColor);

    drawRoundedRectCanvas(ctx, x, baseLine - bh, 96, bh, 14);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = b.textColor;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(b.text, x + 48, baseLine - bh - 12);

    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(b.label, x + 48, baseLine + 28);
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function renderCashFlowChart(data: CashFlowPoint[], isFr: boolean): string {
  const w = 1200;
  const h = 445;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  drawRoundedRectCanvas(ctx, 4, 4, w - 8, h - 8, 22);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(
    isFr
      ? 'Tresorerie Mensuelle, Couts (Rouge) & Courbe Cumulee (FCFA)'
      : '12-Month Net Cash Flow, Cost Curve (Red) & Cumulative Trajectory',
    28,
    40
  );

  // Legend
  ctx.fillStyle = '#18222F';
  ctx.beginPath();
  ctx.arc(715, 34, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(isFr ? 'Net Mensuel' : 'Monthly Net', 730, 39);

  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(865, 34, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(isFr ? 'Couts' : 'Costs', 880, 39);

  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(965, 34);
  ctx.lineTo(1002, 34);
  ctx.stroke();
  ctx.fillStyle = '#0369A1';
  ctx.fillText(isFr ? 'Courbe Cumulee' : 'Cumulative Curve', 1012, 39);

  const padL = 90;
  const padR = 32;
  const padT = 76;
  const padB = 54;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const minVal = -600000;
  const maxVal = 3950000;
  const yScale = (val: number) => padT + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;
  const zeroY = yScale(0);

  [0, 1000000, 2000000, 3000000, 3720000].forEach((val) => {
    const y = yScale(val);
    ctx.strokeStyle = val === 0 ? '#94A3B8' : '#E2E8F0';
    ctx.lineWidth = val === 0 ? 1.8 : 1;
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
  const expPts: Array<{ x: number; y: number }> = [];

  data.forEach((pt, i) => {
    cum += pt.netMonthly;
    const cx = padL + i * step + step / 2;
    const barW = step * 0.44;
    const yVal = yScale(pt.netMonthly);
    const barY = pt.netMonthly >= 0 ? yVal : zeroY;
    const barH = Math.max(Math.abs(yVal - zeroY), 6);

    drawRoundedRectCanvas(ctx, cx - barW / 2, barY, barW, barH, 8);
    ctx.fillStyle = pt.netMonthly < 0 ? '#DC2626' : '#18222F';
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(pt.shortLabel, cx - 10, h - 22);

    linePts.push({ x: cx, y: yScale(cum) });
    expPts.push({ x: cx, y: yScale(pt.expenses) });
  });

  // Soft translucent area under Cumulative Curve
  const areaGrad = ctx.createLinearGradient(0, padT, 0, zeroY);
  areaGrad.addColorStop(0, 'rgba(3, 105, 161, 0.25)');
  areaGrad.addColorStop(1, 'rgba(3, 105, 161, 0.02)');
  ctx.beginPath();
  ctx.moveTo(linePts[0].x, zeroY);
  ctx.lineTo(linePts[0].x, linePts[0].y);
  for (let i = 0; i < linePts.length - 1; i++) {
    const midX = (linePts[i].x + linePts[i + 1].x) / 2;
    const midY = (linePts[i].y + linePts[i + 1].y) / 2;
    ctx.quadraticCurveTo(linePts[i].x, linePts[i].y, midX, midY);
  }
  ctx.lineTo(linePts[linePts.length - 1].x, linePts[linePts.length - 1].y);
  ctx.lineTo(linePts[linePts.length - 1].x, zeroY);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  // Dashed Red Cost Curve
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  expPts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else {
      const prev = expPts[idx - 1];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + p.x) / 2, (prev.y + p.y) / 2);
    }
  });
  ctx.lineTo(expPts[expPts.length - 1].x, expPts[expPts.length - 1].y);
  ctx.stroke();
  ctx.restore();

  // Smooth Cumulative Spline Stroke
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(linePts[0].x, linePts[0].y);
  for (let i = 0; i < linePts.length - 1; i++) {
    const midX = (linePts[i].x + linePts[i + 1].x) / 2;
    const midY = (linePts[i].y + linePts[i + 1].y) / 2;
    ctx.quadraticCurveTo(linePts[i].x, linePts[i].y, midX, midY);
  }
  ctx.lineTo(linePts[linePts.length - 1].x, linePts[linePts.length - 1].y);
  ctx.stroke();

  linePts.forEach((p) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function renderClosingFooterBg(wMm: number, hMm: number, radiusMm: number): string {
  const w = 1440;
  const h = Math.max(120, Math.round(w * (hMm / wMm)));
  const radPx = (radiusMm / wMm) * w;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  drawRoundedRectCanvas(ctx, 0, 0, w, h, radPx);
  ctx.clip();

  // Deep architectural navy gradient matching Page 1 Cover Masthead
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#18222F');
  grad.addColorStop(1, '#0F172A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle right-side Sky diagonal & Emerald curved wave accents (clipped cleanly inside rounded corners)
  ctx.fillStyle = 'rgba(2, 132, 199, 0.22)';
  ctx.beginPath();
  ctx.moveTo(w * 0.72, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(w * 0.85, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(15, 118, 110, 0.20)';
  ctx.beginPath();
  ctx.moveTo(w * 0.48, h);
  ctx.bezierCurveTo(w * 0.65, h * 0.55, w * 0.84, h * 0.35, w, 0);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Crisp luminous teal-sky left vertical stripe cleanly following the rounded perimeter
  const stripeGrad = ctx.createLinearGradient(0, 0, 0, h);
  stripeGrad.addColorStop(0, '#38BDF8');
  stripeGrad.addColorStop(1, '#10B981');
  ctx.fillStyle = stripeGrad;
  ctx.fillRect(0, 0, 14, h);

  ctx.restore();
  return canvas.toDataURL('image/png');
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
  const bottomLimit = pageH - 18; // 279mm — full page utilization since footer appears on last page only
  let y = topY;

  // Crisp 128px PNG vector icons & social badges for PDF cards & footer
  const liIcon = renderPdfIcon('linkedin');
  const ytIcon = renderPdfIcon('youtube');
  const fbIcon = renderPdfIcon('facebook');
  const waIcon = renderPdfIcon('whatsapp');

  const icCode = renderPdfIcon('code', '#0369A1');
  const icMobile = renderPdfIcon('mobile', '#0F766E');
  const icPalette = renderPdfIcon('palette', '#B45309');
  const icWallet = renderPdfIcon('wallet', '#18222F');
  const icChart = renderPdfIcon('chart', '#0369A1');
  const icTarget = renderPdfIcon('target', '#0F766E');
  const icBolt = renderPdfIcon('bolt', '#B45309');
  const icAlert = renderPdfIcon('alert', '#DC2626');
  const icSchool = renderPdfIcon('school', '#0369A1');
  const icBag = renderPdfIcon('bag', '#0F766E');
  const icMedical = renderPdfIcon('medical', '#DC2626');
  const icUtensils = renderPdfIcon('utensils', '#B45309');
  const icBuilding = renderPdfIcon('building', '#18222F');
  const icRocket = renderPdfIcon('rocket', '#0369A1');
  const icMessage = renderPdfIcon('message', '#16A34A');
  const icFootprints = renderPdfIcon('footprints', '#B45309');
  const icVideo = renderPdfIcon('video', '#DC2626');
  const icHandshake = renderPdfIcon('handshake', '#0369A1');
  const icSearch = renderPdfIcon('search', '#0F766E');
  const icSparkles = renderPdfIcon('sparkles', '#7C3AED');
  const icWeb = renderPdfIcon('web', '#0284C7');
  const icFlag = renderPdfIcon('flag', '#0369A1');
  const icShield = renderPdfIcon('shield', '#0F766E');
  const icLock = renderPdfIcon('lock', '#B45309');
  const icCrown = renderPdfIcon('crown', '#18222F');
  const icWrench = renderPdfIcon('wrench', '#0369A1');
  const icLayers = renderPdfIcon('layers', '#0F766E');

  // 100% unique visual assets + cursive Dancing Script handwriting stamps
  const [
    qrDataUrl,
    logoImg,
    portraitImg,
    coverSoftwareImg,
    execSummaryImg,
    founder2Img,
    devledgerImg,
    hotelSuiteImg,
    operationsPortImg,
    brandSignageImg,
    marketDoualaImg,
    visitCardFrontImg,
    flyerDataUrl,
    competitiveGicamImg,
    opsCnpsImg,
    schoolImg,
    financeWouriImg,
    riskPalaisImg,
    roadmapAirportImg,
    horizonImg,
    visitCardBackImg,
    devledgerQrImg,
    schoolIdQrImg,
    signatureImg,
    stampImg,
    cursCoverImg,
    cursExecImg,
    cursFounderImg,
    cursOutroImg,
  ] = await Promise.all([
    generateQrDataUrl(PORTFOLIO_URL, '#18222F', '#FFFFFF', 360),
    loadExactImage(BUSINESS_PLAN_ASSETS.logo, 700),
    loadCoverImage(BUSINESS_PLAN_ASSETS.founderPortrait, 64 / 90, 0.1, 950),
    loadExactImage(BUSINESS_PLAN_ASSETS.coverSoftware, 1200),
    loadCoverImage(BUSINESS_PLAN_ASSETS.execSummaryDouala, 68 / 38, 0.5, 950),
    loadExactImage(BUSINESS_PLAN_ASSETS.founderWorkstation2, 1000),
    loadExactImage(BUSINESS_PLAN_ASSETS.introStudio, 1100),
    loadExactImage(BUSINESS_PLAN_ASSETS.hotelSuite, 1100),
    loadCoverImage(BUSINESS_PLAN_ASSETS.operationsPort, 86 / 38, 0.5, 900),
    loadCoverImage(BUSINESS_PLAN_ASSETS.brandSignage, 86 / 38, 0.5, 900),
    loadCoverImage(BUSINESS_PLAN_ASSETS.marketCommerce, 70 / 48, 0.45, 950),
    loadExactImage(BUSINESS_PLAN_ASSETS.servicesShowcase, 1100),
    renderPromotionalFlyerDataUrl(lang, BUSINESS_PLAN_ASSETS.logo, BUSINESS_PLAN_ASSETS.stamp),
    loadCoverImage(BUSINESS_PLAN_ASSETS.competitiveGicam, 68 / 38, 0.5, 950),
    loadCoverImage(BUSINESS_PLAN_ASSETS.opsCnpsTower, 54 / 72, 0.35, 850),
    loadCoverImage(BUSINESS_PLAN_ASSETS.schoolAppShowcase, 76 / 50, 0.45, 950),
    loadCoverImage(BUSINESS_PLAN_ASSETS.financeWouri, 180 / 48, 0.5, 1200),
    loadCoverImage(BUSINESS_PLAN_ASSETS.riskPalaisJustice, 72 / 38, 0.5, 950),
    loadCoverImage(BUSINESS_PLAN_ASSETS.roadmapAirport, 180 / 42, 0.5, 1200),
    loadCoverImage(BUSINESS_PLAN_ASSETS.outroHorizon, 180 / 44, 0.5, 1200),
    loadExactImage(BUSINESS_PLAN_ASSETS.visitCardBack, 1100),
    loadExactImage(BUSINESS_PLAN_ASSETS.devledgerQr, 1100),
    loadExactImage(BUSINESS_PLAN_ASSETS.schoolIdQr, 1100),
    loadExactImage(BUSINESS_PLAN_ASSETS.signature, 800),
    loadExactImage(BUSINESS_PLAN_ASSETS.stamp, 800),
    renderCursiveScriptImage(
      isFr
        ? 'Atsama Owona Jules Deric — Batir le numerique au Cameroun'
        : 'Atsama Owona Jules Deric — Crafted with precision in Yassa',
      '#0F766E',
      40,
      135
    ),
    renderCursiveScriptImage(
      isFr
        ? 'Un seul partenaire fiable, de la marque au logiciel.'
        : 'One trusted partner, zero stress.',
      '#0369A1',
      40,
      120
    ),
    renderCursiveScriptImage(
      isFr
        ? 'Du code propre et du design pense pour le terrain.'
        : 'Clean engineering & bold design built for Douala.',
      '#0F766E',
      38,
      125
    ),
    renderCursiveScriptImage(
      isFr
        ? "Batir l'avenir numerique du Cameroun, une entreprise a la fois."
        : "Building Cameroon's digital future, one business at a time.",
      '#6EE7B7',
      42,
      155
    ),
  ]);

  const qrImg = await loadExactImage(qrDataUrl, 400);
  const flyerImg = await loadExactImage(flyerDataUrl, 1300);

  const capChartUrl = renderCapitalChart(data.sec9.sub91.items, isFr);
  const revChartUrl = renderRevenueProfitChart(data.sec9.sub92.streams, isFr);
  const cashChartUrl = renderCashFlowChart(data.sec9.sub94.cashFlowData, isFr);
  const closingFooterBg = renderClosingFooterBg(contentW, 27, 4.5);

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

  /**
   * Draws an exact-fit rounded photographic/artwork card with ZERO white gaps.
   * For exact images (UI screenshots, flyer, cards), pass boxH = 0 to compute exact natural height!
   */
  const computeImageHeight = (
    img: LoadedImage | null,
    boxW: number,
    explicitBoxH: number,
    caption?: string
  ): { boxH: number; totalH: number } => {
    const h =
      explicitBoxH > 0
        ? explicitBoxH
        : img
        ? Math.round((boxW / (img.width / img.height)) * 10) / 10
        : Math.round(boxW * 0.75);
    if (!caption) return { boxH: h, totalH: h };
    doc.setFont('times', 'italic');
    doc.setFontSize(7.8);
    const capLines = doc.splitTextToSize(pdfSafe(caption), boxW);
    return { boxH: h, totalH: h + 3.8 + capLines.length * 3.4 };
  };

  const drawRoundedMedia = (
    img: LoadedImage | null,
    x: number,
    yPos: number,
    boxW: number,
    explicitBoxH: number,
    caption?: string,
    radiusMm = 3
  ): number => {
    const { boxH, totalH } = computeImageHeight(img, boxW, explicitBoxH, caption);
    if (img) {
      // Render offscreen PNG with transparent rounded corners and strict cover-fit cropping
      // so zero pixels ever overflow the rounded border perimeter.
      const outW = Math.min(1100, Math.max(240, Math.round(boxW * 8)));
      const outH = Math.max(1, Math.round(outW * (boxH / boxW)));
      const radPx = (radiusMm / boxW) * outW;

      const clipCanvas = document.createElement('canvas');
      clipCanvas.width = outW;
      clipCanvas.height = outH;
      const cctx = clipCanvas.getContext('2d');
      if (cctx) {
        cctx.clearRect(0, 0, outW, outH);
        cctx.save();
        drawRoundedRectCanvas(cctx, 0, 0, outW, outH, radPx);
        cctx.clip();

        const srcW = img.width;
        const srcH = img.height;
        const srcRatio = srcW / srcH;
        const dstRatio = outW / outH;
        let sx = 0;
        let sy = 0;
        let sw = srcW;
        let sh = srcH;
        if (Math.abs(srcRatio - dstRatio) > 0.01) {
          if (srcRatio > dstRatio) {
            sw = Math.round(srcH * dstRatio);
            sx = Math.round((srcW - sw) / 2);
          } else {
            sh = Math.round(srcW / dstRatio);
            sy = Math.round((srcH - sh) * 0.25);
          }
        }
        cctx.drawImage(img.canvas, sx, sy, sw, sh, 0, 0, outW, outH);
        cctx.restore();
        doc.addImage(clipCanvas.toDataURL('image/png'), 'PNG', x, yPos, boxW, boxH);
      } else {
        doc.addImage(img.dataUrl, 'JPEG', x, yPos, boxW, boxH);
      }
    }

    // Crisp rounded frame outline matching exact clipped perimeter
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.45);
    doc.roundedRect(x, yPos, boxW, boxH, radiusMm, radiusMm, 'S');

    if (caption) {
      doc.setFont('times', 'italic');
      doc.setFontSize(7.8);
      doc.setTextColor(71, 85, 105);
      const capLines = doc.splitTextToSize(pdfSafe(caption), boxW);
      doc.text(capLines, x, yPos + boxH + 3.8);
    }
    return totalH;
  };

  const drawSectionBanner = (
    index: string,
    kicker: string,
    title: string,
    breakPage = true,
    sectionIcon?: string
  ) => {
    if (breakPage) {
      newPage(`${index}  ${title}`);
    } else {
      ensureSpace(26, `${index}  ${title}`);
    }
    registerSectionPage(index, title);

    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    const titleLines = doc.splitTextToSize(pdfSafe(title), contentW - (sectionIcon ? 36 : 22));
    const bannerH = Math.max(17, 10 + titleLines.length * 5.8);

    // Non-rectangular curved card banner with diagonal sapphire wedge + gold accent dot + icon emblem
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentW, bannerH, 4, 4, 'FD');

    doc.setFillColor(224, 242, 254);
    doc.triangle(
      margin + contentW - 22,
      y,
      margin + contentW,
      y,
      margin + contentW,
      y + bannerH,
      'F'
    );

    // Circular section index emblem
    const cx = margin + 9.5;
    const cy = y + bannerH / 2;
    doc.setFillColor(24, 34, 47);
    doc.circle(cx, cy, 5.5, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(125, 211, 252);
    doc.text(pdfSafe(index), cx, cy + 1, { align: 'center' });

    if (sectionIcon) {
      doc.addImage(sectionIcon, 'PNG', margin + contentW - 12.5, cy - 4.2, 8.4, 8.4);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    doc.setTextColor(15, 118, 110); // Emerald Teal kicker highlight
    doc.text(pdfSafe(kicker.toUpperCase()), margin + 18, y + 5.6);

    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(24, 34, 47);
    doc.text(titleLines, margin + 18, y + 12);

    y += bannerH + 5;
  };

  const drawSubheading = (title: string, isRed = false, subIcon?: string) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    const leftPad = subIcon ? 9 : 6;
    const lines = doc.splitTextToSize(pdfSafe(title), contentW - leftPad);
    const needed = lines.length * 4.8 + 6;
    ensureSpace(needed + 10);

    if (subIcon) {
      doc.addImage(subIcon, 'PNG', margin, y - 4.3, 6.2, 6.2);
    } else {
      doc.setFillColor(isRed ? 220 : 3, isRed ? 38 : 105, isRed ? 38 : 161);
      doc.circle(margin + 2, y - 1.2, 1.5, 'F');
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(isRed ? 153 : 24, isRed ? 27 : 34, isRed ? 27 : 47);
    doc.text(lines, margin + leftPad, y);
    const ruleY = y + (lines.length - 1) * 4.8 + 1.8;
    doc.setDrawColor(isRed ? 220 : 15, isRed ? 38 : 118, isRed ? 38 : 110);
    doc.setLineWidth(0.45);
    doc.line(margin + leftPad, ruleY, margin + leftPad + 32, ruleY);
    y = ruleY + 5;
  };

  const addBodyText = (text: string, fontSize = 9.1, maxW = contentW, xPos = margin) => {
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
  // PAGE 1: NON-RECTANGULAR ARCHITECTURAL COVER PAGE
  // =========================================================================
  doc.setFillColor(251, 249, 245);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Subtle decorative soft background circle in upper-right quadrant
  doc.setFillColor(232, 244, 250);
  doc.circle(pageW - 22, 65, 36, 'F');

  // Curved Rounded Navy Masthead + Sky diagonal accent wedge
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(12, 12, pageW - 24, 34, 5, 5, 'F');
  doc.setFillColor(2, 132, 199);
  doc.triangle(pageW - 56, 12, pageW - 12, 12, pageW - 12, 34, 'F');

  if (logoImg) {
    const lw = 34;
    const lh = 22;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin + 1, 16, lw + 4, lh + 4, 3, 3, 'FD');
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
      margin + 3 + (lw - dlw) / 2,
      18 + (lh - dlh) / 2,
      dlw,
      dlh
    );
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(224, 242, 254);
  doc.text(pdfSafe(data.meta.documentTag.toUpperCase()), pageW - margin - 2, 21.5, { align: 'right' });

  doc.setFont('times', 'bold');
  doc.setFontSize(17.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(data.meta.title), pageW - margin - 2, 30, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafe(data.meta.subtitle), pageW - margin - 2, 37.5, { align: 'right' });

  y = 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.hero.eyebrow.toUpperCase()), margin, y);
  y += 6.8;

  doc.setFont('times', 'bold');
  doc.setFontSize(21.5);
  doc.setTextColor(24, 34, 47);
  const headlineLines = doc.splitTextToSize(pdfSafe(data.hero.headline), contentW);
  doc.text(headlineLines, margin, y);
  y += headlineLines.length * 8.4 + 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.4);
  doc.setTextColor(51, 65, 85);
  const leadLines = doc.splitTextToSize(pdfSafe(data.hero.lead), contentW);
  doc.text(leadLines, margin, y);
  y += leadLines.length * 4.2 + 5;

  // Dynamic remaining vertical space on Cover Page
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  const heroQuoteLines = doc.splitTextToSize(pdfSafe(data.hero.quote), contentW - 14);
  const heroQuoteH = 5.5 + heroQuoteLines.length * 4.1 + cursCoverImg.hMm + 2;

  const kpiGap = 3;
  const kpiW = (contentW - kpiGap * 3) / 4;
  let kpiH = 26;
  data.hero.kpis.forEach((kpi) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    const sl = doc.splitTextToSize(pdfSafe(kpi.sublabel), kpiW - 7);
    kpiH = Math.max(kpiH, 19.5 + sl.length * 3 + 2);
  });

  const coverGridY = y;
  const leftColW = 104;
  const rightColW = 70;
  const rightColX = pageW - margin - rightColW;

  // Left: Live Dark-Mode DevLedger UI Preview (exact natural aspect 10:7 = 72.8mm) + Investor Contact QR & Social Card!
  const leftUiH = drawRoundedMedia(
    coverSoftwareImg,
    margin,
    coverGridY,
    leftColW,
    0,
    isFr
      ? 'DevLedger Studio (atsama-dr.vercel.app) : logiciel de facturation PDF & audit QR'
      : 'DevLedger Studio (atsama-dr.vercel.app): bilingual PDF receipt & QR audit engine',
    3.5
  );

  // Beneath Left UI on Cover: Scannable Portfolio QR + Official Social Channels ("Atsama Deric")
  const qrCardY = coverGridY + leftUiH + 3;
  const qrCardH = 25.5;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(3, 105, 161);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, qrCardY, leftColW, qrCardH, 3.5, 3.5, 'FD');

  if (qrImg) {
    doc.addImage(qrImg.dataUrl, 'JPEG', margin + 2.5, qrCardY + 2.5, 20.5, 20.5);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(15, 118, 110);
  doc.text(
    pdfSafe(isFr ? 'PORTFOLIO INVESTISSEUR EN DIRECT' : 'LIVE INVESTOR PORTFOLIO VERIFICATION'),
    margin + 25.5,
    qrCardY + 5.8
  );
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(24, 34, 47);
  doc.text('https://atsama-dr.vercel.app/#work', margin + 25.5, qrCardY + 10.6);

  doc.addImage(waIcon, 'PNG', margin + 25.5, qrCardY + 12.2, 3.2, 3.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafe(`${WHATSAPP_DISPLAY} | ${data.meta.email}`), margin + 29.5, qrCardY + 14.8);

  // Official Social Icons row on Cover QR Card
  doc.addImage(liIcon, 'PNG', margin + 25.5, qrCardY + 17.5, 3.4, 3.4);
  doc.addImage(ytIcon, 'PNG', margin + 29.5, qrCardY + 17.5, 3.4, 3.4);
  doc.addImage(fbIcon, 'PNG', margin + 33.5, qrCardY + 17.5, 3.4, 3.4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.7);
  doc.setTextColor(24, 34, 47);
  doc.text('LinkedIn / YouTube / Facebook : Atsama Deric', margin + 38.2, qrCardY + 20.1);

  // Right: Founder Rounded Workstation Card matched seamlessly to coverGrid bottom
  const founderCardH = qrCardY + qrCardH - coverGridY;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.45);
  doc.roundedRect(rightColX, coverGridY, rightColW, founderCardH, 5, 5, 'FD');
  drawRoundedMedia(portraitImg, rightColX + 3, coverGridY + 3, rightColW - 6, founderCardH - 22, undefined, 4);
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.preparedBy), rightColX + 4.5, coverGridY + founderCardH - 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.meta.email), rightColX + 4.5, coverGridY + founderCardH - 8);
  doc.setTextColor(100, 116, 139);
  doc.text(pdfSafe(data.meta.location), rightColX + 4.5, coverGridY + founderCardH - 3.5);

  y = coverGridY + founderCardH + 3.5;

  // Rounded Cover Quote Strip + Handwritten Cursive Script Attribution
  doc.setFillColor(240, 253, 249);
  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentW, heroQuoteH, 4, 4, 'FD');
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(heroQuoteLines, pageW / 2, y + 4.8, { align: 'center' });
  doc.addImage(
    cursCoverImg.dataUrl,
    'PNG',
    (pageW - cursCoverImg.wMm) / 2,
    y + 4.8 + heroQuoteLines.length * 4.1 - 0.5,
    cursCoverImg.wMm,
    cursCoverImg.hMm
  );
  y += heroQuoteH + 3.5;

  // 4-Column Rounded Investor KPI Strip with Embedded Icons
  const coverKpiIcons = [icWallet, icChart, icTarget, icBolt];
  data.hero.kpis.forEach((kpi, idx) => {
    const kx = margin + idx * (kpiW + kpiGap);
    const isDarkKpi = idx === 2;
    doc.setFillColor(isDarkKpi ? 24 : 255, isDarkKpi ? 34 : 255, isDarkKpi ? 47 : 255);
    doc.setDrawColor(idx === 2 ? 15 : 24, idx === 2 ? 118 : 34, idx === 2 ? 110 : 47);
    doc.setLineWidth(isDarkKpi ? 0.55 : 0.35);
    doc.roundedRect(kx, y, kpiW, kpiH, 3.5, 3.5, 'FD');

    doc.addImage(coverKpiIcons[idx], 'PNG', kx + kpiW - 8.2, y + 2.4, 5.6, 5.6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(isDarkKpi ? 110 : 71, isDarkKpi ? 231 : 85, isDarkKpi ? 183 : 105);
    const lblLines = doc.splitTextToSize(pdfSafe(kpi.label.toUpperCase()), kpiW - 12);
    doc.text(lblLines[0] ?? '', kx + 3.5, y + 5.6);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(isDarkKpi ? 255 : 3, isDarkKpi ? 255 : 105, isDarkKpi ? 255 : 161);
    doc.text(pdfSafe(kpi.value), kx + 3.5, y + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    doc.setTextColor(isDarkKpi ? 203 : 100, isDarkKpi ? 213 : 116, isDarkKpi ? 225 : 139);
    const subLines = doc.splitTextToSize(pdfSafe(kpi.sublabel), kpiW - 7);
    doc.text(subLines, kx + 3.5, y + 18.8);
  });

  // =========================================================================
  // PAGE 2: DYNAMIC TOC & SECTION 01 EXECUTIVE SUMMARY
  // =========================================================================
  const s1Title = `${data.sec1.index}  ${data.sec1.title}`;
  newPage(isFr ? 'Sommaire & Resume Executif' : 'Table of Contents & Executive Summary');
  const tocPageNumber = doc.getNumberOfPages();

  const tocBoxY = y;
  const tocBoxH = 49;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, tocBoxY, contentW, tocBoxH, 4, 4, 'FD');
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(margin, tocBoxY, contentW, 8.5, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isFr ? 'TABLE DES MATIERES DU DOSSIER' : 'EXECUTIVE DOCUMENT INDEX',
    margin + 5,
    tocBoxY + 5.7
  );
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.meta.date.toUpperCase()), pageW - margin - 5, tocBoxY + 5.7, {
    align: 'right',
  });
  y = tocBoxY + tocBoxH + 6;

  drawSectionBanner(data.sec1.index, data.sec1.kicker, data.sec1.title, false, icLayers);

  const s1SplitY = y;
  const s1LeftW = 106;
  const s1RightW = 68;
  const s1RightX = pageW - margin - s1RightW;
  const s1ImgCapH = drawRoundedMedia(
    execSummaryImg,
    s1RightX,
    s1SplitY,
    s1RightW,
    38,
    data.sec1.imageCaption,
    3.5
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
  y = Math.max(s1SplitY + s1ImgCapH + 4, s1LeftY + 2);

  // Three Integrated Pillar Rounded Cards with Vector Icons
  const pilIcons = [icCode, icMobile, icPalette];
  const pilGap = 4;
  const pilW = (contentW - pilGap * 2) / 3;
  let maxPilH = 40;
  const pilPrepared = data.sec1.pillars.map((pil) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.9);
    const tl = doc.splitTextToSize(pdfSafe(pil.title), pilW - 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const bl = doc.splitTextToSize(pdfSafe(pil.body), pilW - 6);
    const h = 13 + tl.length * 3.8 + 1.5 + bl.length * 3.4 + 3;
    maxPilH = Math.max(maxPilH, h);
    return { pil, tl, bl };
  });
  ensureSpace(maxPilH + 5, s1Title);

  const pilStartY = y;
  pilPrepared.forEach(({ pil, tl, bl }, idx) => {
    const px = margin + idx * (pilW + pilGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(idx === 2 ? 180 : idx === 1 ? 15 : 3, idx === 2 ? 83 : idx === 1 ? 118 : 105, idx === 2 ? 9 : idx === 1 ? 110 : 161);
    doc.setLineWidth(0.4);
    doc.roundedRect(px, pilStartY, pilW, maxPilH, 3.5, 3.5, 'FD');

    doc.addImage(pilIcons[idx], 'PNG', px + 3, pilStartY + 2.6, 6.4, 6.4);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(idx === 2 ? 180 : idx === 1 ? 15 : 3, idx === 2 ? 83 : idx === 1 ? 118 : 105, idx === 2 ? 9 : idx === 1 ? 110 : 161);
    doc.text(pdfSafe(pil.num), px + pilW - 3.5, pilStartY + 6.8, { align: 'right' });

    doc.setFont('times', 'bold');
    doc.setFontSize(8.9);
    doc.setTextColor(24, 34, 47);
    doc.text(tl, px + 3, pilStartY + 13.5);

    const bodyStartY = pilStartY + 13.5 + tl.length * 3.8 + 1.2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(bl, px + 3, bodyStartY);
  });
  y = pilStartY + maxPilH + 5;

  data.sec1.closingParagraphs.forEach((p) => addBodyText(p, 8.7));

  // Cursive Note Flair inside Sec 01
  ensureSpace(cursExecImg.hMm + 2, s1Title);
  doc.addImage(cursExecImg.dataUrl, 'PNG', margin, y - 1, cursExecImg.wMm, cursExecImg.hMm);
  y += cursExecImg.hMm + 2;

  // Investor Deal & Operational Targets Split (Rounded Cards with Emerald Targets & Navy/Teal Deal)
  const halfW = (contentW - 5) / 2;
  const targetsEstH =
    12 +
    data.sec1.targets.reduce((acc, t) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.7);
      return acc + doc.splitTextToSize(pdfSafe(t), halfW - 14).length * 3.5 + 2.5;
    }, 0);
  const splitBoxH = Math.max(38, targetsEstH, 12 + data.sec1.investorDealRows.length * 6.5);
  ensureSpace(splitBoxH + 5, s1Title);

  const splitY = y;
  doc.setFillColor(236, 253, 245); // Soft Emerald tint for Year 1 Operational Targets
  doc.setDrawColor(15, 118, 110);
  doc.roundedRect(margin, splitY, halfW, splitBoxH, 4, 4, 'FD');
  doc.addImage(icTarget, 'PNG', margin + 3.5, splitY + 2.6, 5.4, 5.4);
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 118, 110);
  doc.text(pdfSafe(data.sec1.targetsTitle), margin + 10.5, splitY + 6.5);

  let ty = splitY + 12;
  data.sec1.targets.forEach((t, idx) => {
    doc.setFillColor(15, 118, 110);
    doc.circle(margin + 6.5, ty - 1, 2.3, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(255, 255, 255);
    doc.text(String(idx + 1), margin + 6.5, ty - 0.1, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    doc.setTextColor(24, 34, 47);
    const tl = doc.splitTextToSize(pdfSafe(t), halfW - 14);
    doc.text(tl, margin + 10.5, ty);
    ty += tl.length * 3.5 + 2.2;
  });

  const rightBoxX = margin + halfW + 5;
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(rightBoxX, splitY, halfW, splitBoxH, 4, 4, 'F');
  doc.addImage(icWallet, 'PNG', rightBoxX + halfW - 9, splitY + 2.5, 5.4, 5.4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(110, 231, 183);
  doc.text(pdfSafe(data.sec1.investorDealTitle.toUpperCase()), rightBoxX + 4, splitY + 6.5);

  let dy = splitY + 12.5;
  data.sec1.investorDealRows.forEach((row) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(203, 213, 225);
    doc.text(pdfSafe(row.label), rightBoxX + 4, dy);
    doc.setFont('courier', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(row.value), rightBoxX + halfW - 4, dy, { align: 'right' });
    dy += 6.2;
  });
  y = splitY + splitBoxH + 4;

  // =========================================================================
  // SEC 02: COMPANY OVERVIEW & PROVEN PORTFOLIO (FOUNDER PHOTO 2 + 4 UNIQUE WORKS)
  // =========================================================================
  const s2Title = `${data.sec2.index}  ${data.sec2.title}`;
  drawSectionBanner(data.sec2.index, data.sec2.kicker, data.sec2.title, true, icCode);

  const fCardW = 64;
  const fImgPad = 2.5;
  const fImgW = fCardW - fImgPad * 2; // 59mm
  const fImgH = founder2Img
    ? Math.round((fImgW / (founder2Img.width / founder2Img.height)) * 10) / 10
    : Math.round(fImgW * (4 / 3) * 10) / 10; // exact ~79.0mm for 3:4 full-body portrait
  doc.setFont('times', 'italic');
  doc.setFontSize(7.5);
  const fCapLines = doc.splitTextToSize(pdfSafe(data.sec2.portraitCaption), fImgW);
  const fCardH = fImgPad + fImgH + 8 + fCapLines.length * 3.3 + 2.5;

  const fRightX = margin + fCardW + 7;
  const fRightW = contentW - fCardW - 7;

  // Well-structured Founder Profile Card wrapping the full 3:4 photo + nameplate + caption
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, fCardW, fCardH, 3.5, 3.5, 'FD');

  drawRoundedMedia(founder2Img, margin + fImgPad, y + fImgPad, fImgW, fImgH, undefined, 2.5);

  const fMetaY = y + fImgPad + fImgH + 4.8;
  doc.setFont('times', 'bold');
  doc.setFontSize(8.7);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.preparedBy), margin + fImgPad, fMetaY);
  doc.setFont('courier', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(3, 105, 161);
  doc.text('YASSA · DOUALA', margin + fCardW - fImgPad, fMetaY, { align: 'right' });

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.25);
  doc.line(margin + fImgPad, fMetaY + 1.6, margin + fCardW - fImgPad, fMetaY + 1.6);

  doc.setFont('times', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(fCapLines, margin + fImgPad, fMetaY + 5);

  let fy = y + 2;
  data.sec2.paragraphs.forEach((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(41, 50, 61);
    const lines = doc.splitTextToSize(pdfSafe(p), fRightW);
    doc.text(lines, fRightX, fy);
    fy += lines.length * 3.9 + 3;
  });
  y = Math.max(y + fCardH + 4.5, fy + 2.5);

  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  const olLines = doc.splitTextToSize(pdfSafe(data.sec2.oneLine), contentW - 10);
  const oneLineH = Math.max(18, 8 + olLines.length * 4.2 + cursFounderImg.hMm + 2);
  ensureSpace(oneLineH + 4, s2Title);
  doc.setFillColor(240, 248, 252);
  doc.setDrawColor(3, 105, 161);
  doc.roundedRect(margin, y, contentW, oneLineH, 4, 4, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.sec2.oneLineLabel.toUpperCase()), margin + 5, y + 5.2);
  doc.setFont('times', 'italic');
  doc.setFontSize(9.4);
  doc.setTextColor(24, 34, 47);
  doc.text(olLines, margin + 5, y + 10.4);
  doc.addImage(
    cursFounderImg.dataUrl,
    'PNG',
    margin + 5,
    y + 10.4 + olLines.length * 4.2 - 0.8,
    cursFounderImg.wMm,
    cursFounderImg.hMm
  );
  y += oneLineH + 5;

  // Classic crisp flush table for Technical & Design Capabilities
  drawSubheading(data.sec2.techStackTitle, false, icLayers);
  const tsCol1 = 56;
  const tsCol2 = contentW - tsCol1;
  data.sec2.techStack.forEach((row, idx) => {
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    const toolLines = doc.splitTextToSize(pdfSafe(row.tools), tsCol2 - 6);
    const rh = Math.max(7.2, toolLines.length * 3.4 + 3.2);
    ensureSpace(rh + 1, s2Title);
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, tsCol1, rh, 'FD');
    doc.rect(margin + tsCol1, y, tsCol2, rh, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(row.category), margin + 3.5, y + 4.8);
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text(toolLines, margin + tsCol1 + 3.5, y + 4.8);
    y += rh;
  });
  y += 2;

  if (data.portfolioShowcase) {
    y += 4;
    drawSubheading(data.portfolioShowcase.title);
    const cardW = (contentW - 6) / 2;
    const pImgs = [devledgerImg, hotelSuiteImg, operationsPortImg, brandSignageImg];

    for (let r = 0; r < data.portfolioShowcase.projects.length; r += 2) {
      const pair = data.portfolioShowcase.projects.slice(r, r + 2);
      const pairImgs = pair.map((_, ci) => pImgs[r + ci]);
      const pairImgHeights = pairImgs.map((im) =>
        im ? Math.min(44, (cardW - 6) / (im.width / im.height)) : 34
      );
      const imgBlockH = Math.max(...pairImgHeights);

      let rowCardH = imgBlockH + 22;
      const preparedCards = pair.map((proj, ci) => {
        doc.setFont('times', 'bold');
        doc.setFontSize(9.2);
        const tl = doc.splitTextToSize(pdfSafe(proj.title), cardW - 7);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        const sl = doc.splitTextToSize(pdfSafe(proj.summary), cardW - 7);
        const ch = imgBlockH + 12 + tl.length * 3.8 + sl.length * 3.3 + 7;
        rowCardH = Math.max(rowCardH, ch);
        return { proj, tl, sl, im: pairImgs[ci] };
      });

      ensureSpace(rowCardH + 4, s2Title);
      preparedCards.forEach(({ proj, tl, sl, im }, ci) => {
        const cx = margin + ci * (cardW + 6);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(cx, y, cardW, rowCardH, 3.5, 3.5, 'FD');

        // Exact aspect box centered cleanly without stretching
        const targetH = im ? Math.min(imgBlockH, (cardW - 6) / (im.width / im.height)) : imgBlockH;
        drawRoundedMedia(im, cx + 3, y + 3, cardW - 6, targetH, undefined, 2.5);

        doc.setFont('courier', 'bold');
        doc.setFontSize(6.8);
        doc.setTextColor(3, 105, 161);
        doc.text(pdfSafe(proj.category.toUpperCase()), cx + 3.5, y + imgBlockH + 8.5);

        doc.setFont('times', 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(24, 34, 47);
        doc.text(tl, cx + 3.5, y + imgBlockH + 12.8);

        const sumY = y + imgBlockH + 12.8 + tl.length * 3.8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(71, 85, 105);
        doc.text(sl, cx + 3.5, sumY);

        doc.setFont('courier', 'normal');
        doc.setFontSize(6.6);
        doc.setTextColor(100, 116, 139);
        doc.text(pdfSafe(proj.stack), cx + 3.5, y + rowCardH - 3.5);
      });
      y += rowCardH + 4;
    }
  }

  // =========================================================================
  // SEC 03: MARKET ANALYSIS (MODERN AKWA/BONANJO SKYLINE)
  // =========================================================================
  const s3Title = `${data.sec3.index}  ${data.sec3.title}`;
  drawSectionBanner(data.sec3.index, data.sec3.kicker, data.sec3.title, true, icChart);

  const mTopY = y;
  const mTextW = 104;
  const mImgW = 70;
  const mImgX = pageW - margin - mImgW;
  const mImgCapH = drawRoundedMedia(
    marketDoualaImg,
    mImgX,
    mTopY,
    mImgW,
    48,
    data.sec3.imageCaption,
    4
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(41, 50, 61);
  const mIntroLines = doc.splitTextToSize(pdfSafe(data.sec3.intro), mTextW);
  doc.text(mIntroLines, margin, mTopY + 1.5);

  doc.setFont('times', 'italic');
  doc.setFontSize(8.8);
  const bLines = doc.splitTextToSize(pdfSafe(data.sec3.bridgeStatement), mTextW);
  const bridgeY = mTopY + 2.5 + mIntroLines.length * 3.9 + 3;
  doc.setTextColor(3, 105, 161);
  doc.text(bLines, margin, bridgeY);

  y = Math.max(mTopY + mImgCapH + 4, bridgeY + bLines.length * 3.9 + 4);

  // Market Metrics Strip (4 rounded boxes with vector icons)
  const mmIcons = [icBuilding, icMobile, icAlert, icTarget];
  const mmGap = 3;
  const mmW = (contentW - mmGap * 3) / 4;
  let mmH = 21;
  data.sec3.marketMetrics.forEach((m) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const nl = doc.splitTextToSize(pdfSafe(m.note), mmW - 6);
    mmH = Math.max(mmH, 14.5 + nl.length * 3 + 2.5);
  });
  ensureSpace(mmH + 4, s3Title);
  data.sec3.marketMetrics.forEach((m, i) => {
    const mx = margin + i * (mmW + mmGap);
    doc.setFillColor(i === 3 ? 236 : 255, i === 3 ? 253 : 255, i === 3 ? 245 : 255);
    doc.setDrawColor(i === 3 ? 15 : 203, i === 3 ? 118 : 213, i === 3 ? 110 : 225);
    doc.roundedRect(mx, y, mmW, mmH, 3.5, 3.5, 'FD');
    doc.addImage(mmIcons[i], 'PNG', mx + mmW - 7.5, y + 2.2, 5, 5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(pdfSafe(m.label.toUpperCase()), mx + 3, y + 4.8);
    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(i === 3 ? 15 : 3, i === 3 ? 118 : 105, i === 3 ? 110 : 161);
    doc.text(pdfSafe(m.value), mx + 3, y + 11.4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.7);
    doc.setTextColor(71, 85, 105);
    const nl = doc.splitTextToSize(pdfSafe(m.note), mmW - 6);
    doc.text(nl, mx + 3, y + 15.5);
  });
  y += mmH + 5;

  // Problems 3-Column Rounded Cards with Alert Icons
  const probGap = 3.5;
  const probW = (contentW - probGap * 2) / 3;
  let probH = 31;
  const probPrepared = data.sec3.problems.map((p) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.4);
    const tl = doc.splitTextToSize(pdfSafe(p.title), probW - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const bl = doc.splitTextToSize(pdfSafe(p.body), probW - 6);
    probH = Math.max(probH, 7.5 + tl.length * 3.7 + 1.5 + bl.length * 3.3 + 3);
    return { tl, bl };
  });
  ensureSpace(probH + 5, s3Title);
  probPrepared.forEach(({ tl, bl }, idx) => {
    const px = margin + idx * (probW + probGap);
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(254, 202, 202);
    doc.roundedRect(px, y, probW, probH, 3.5, 3.5, 'FD');
    doc.addImage(icAlert, 'PNG', px + 3, y + 2.6, 5.2, 5.2);
    doc.setFont('times', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(153, 27, 27);
    doc.text(tl, px + 9.5, y + 5.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text(bl, px + 3, y + 7 + tl.length * 3.7 + 1.2);
  });
  y += probH + 5;

  drawSubheading(data.sec3.targetMarketTitle, false, icTarget);
  const segIcons = [icSchool, icBag, icUtensils, icMedical, icBuilding, icRocket];
  const segW = (contentW - 5) / 2;
  for (let i = 0; i < data.sec3.targetSegments.length; i += 2) {
    const row = data.sec3.targetSegments.slice(i, i + 2);
    let rowSegH = 15;
    const prepared = row.map((seg) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      const dl = doc.splitTextToSize(pdfSafe(seg.detail), segW - 12);
      rowSegH = Math.max(rowSegH, 9.5 + dl.length * 3.3 + 2.5);
      return { seg, dl };
    });
    ensureSpace(rowSegH + 2.5, s3Title);
    prepared.forEach(({ seg, dl }, ci) => {
      const sx = margin + ci * (segW + 5);
      const segIdx = i + ci;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(sx, y, segW, rowSegH, 3, 3, 'FD');

      doc.addImage(segIcons[segIdx % segIcons.length], 'PNG', sx + 3, y + 2.3, 5.4, 5.4);

      doc.setFont('times', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(24, 34, 47);
      doc.text(pdfSafe(seg.segment), sx + 10, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.setTextColor(71, 85, 105);
      doc.text(dl, sx + 3.5, y + 10.6);
    });
    y += rowSegH + 2.5;
  }

  // =========================================================================
  // SEC 04: PRODUCTS AND SERVICES
  // =========================================================================
  const s4Title = `${data.sec4.index}  ${data.sec4.title}`;
  drawSectionBanner(data.sec4.index, data.sec4.kicker, data.sec4.title, true, icPalette);

  const s4TopY = y;
  const s4TextW = 104;
  const s4ImgW = 70;
  const s4ImgCapH = drawRoundedMedia(
    visitCardFrontImg,
    pageW - margin - s4ImgW,
    s4TopY,
    s4ImgW,
    0,
    data.sec4.imageCaption,
    3.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(41, 50, 61);
  const s4IntroLines = doc.splitTextToSize(pdfSafe(data.sec4.intro), s4TextW);
  doc.text(s4IntroLines, margin, s4TopY + 2);
  y = Math.max(s4TopY + s4ImgCapH + 4, s4TopY + s4IntroLines.length * 4 + 6);

  const deptIcons = [icPalette, icCode, icMobile];
  data.sec4.departments.forEach((dept, dIdx) => {
    const pkgGap = 3.5;
    const pkgW = (contentW - pkgGap * 2) / 3;
    let pkgH = 28;
    const pkgPrepared = dept.packages.map((p) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(8.8);
      const nl = doc.splitTextToSize(pdfSafe(p.name), pkgW - 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      const dl = doc.splitTextToSize(pdfSafe(p.description), pkgW - 6);
      pkgH = Math.max(pkgH, 13.5 + nl.length * 3.7 + 1 + dl.length * 3.3 + 3);
      return { p, nl, dl };
    });

    ensureSpace(14 + pkgH + 4, s4Title);
    drawSubheading(
      `${dept.code} - ${dept.title} (${dept.subtitle})`,
      false,
      deptIcons[dIdx % deptIcons.length]
    );

    pkgPrepared.forEach(({ p, nl, dl }, ci) => {
      const px = margin + ci * (pkgW + pkgGap);
      doc.setFillColor(p.highlight ? 240 : 255, p.highlight ? 248 : 255, p.highlight ? 252 : 255);
      doc.setDrawColor(p.highlight ? 3 : 203, p.highlight ? 105 : 213, p.highlight ? 161 : 225);
      doc.roundedRect(px, y, pkgW, pkgH, 3.5, 3.5, 'FD');

      doc.setFont('courier', 'bold');
      doc.setFontSize(6.8);
      doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(p.delivery), px + 3.5, y + 5.2);

      doc.setFont('times', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(24, 34, 47);
      doc.text(nl, px + 3.5, y + 9.5);

      const priceY = y + 9.5 + nl.length * 3.7 + 0.5;
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(3, 105, 161);
      doc.text(pdfSafe(p.price), px + 3.5, priceY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(dl, px + 3.5, priceY + 4.3);
    });
    y += pkgH + 5;
  });

  // Maintenance & Payment Terms Side-by-Side Rounded Cards
  const mpW = (contentW - 5) / 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  const maintDescLines = doc.splitTextToSize(pdfSafe(data.sec4.maintenance.description), mpW - 8);
  const payTermsLines = doc.splitTextToSize(pdfSafe(data.sec4.paymentTerms), mpW - 8);
  const mpH = Math.max(
    26,
    13 + Math.max(maintDescLines.length, payTermsLines.length) * 3.4 + 3.5
  );
  ensureSpace(mpH + 4, s4Title);

  doc.setFillColor(24, 34, 47);
  doc.roundedRect(margin, y, mpW, mpH, 3.5, 3.5, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.sec4.maintenance.code), margin + 4, y + 5.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(data.sec4.maintenance.price), margin + mpW - 4, y + 5.5, { align: 'right' });
  doc.setFont('times', 'bold');
  doc.setFontSize(9.2);
  doc.text(pdfSafe(data.sec4.maintenance.title), margin + 4, y + 10.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(203, 213, 225);
  doc.text(maintDescLines, margin + 4, y + 14.5);

  const ptX = margin + mpW + 5;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(ptX, y, mpW, mpH, 3.5, 3.5, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.sec4.paymentTermsTitle), ptX + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(71, 85, 105);
  doc.text(payTermsLines, ptX + 4, y + 12.2);
  y += mpH + 6;

  // =========================================================================
  // SEC 05: MARKETING STRATEGIES — UPGRADED CURVED FLYER + 9 TECHNIQUES
  // =========================================================================
  const s5Title = `${data.sec5.index}  ${data.sec5.title}`;
  drawSectionBanner(data.sec5.index, data.sec5.kicker, data.sec5.title, true, icRocket);

  addBodyText(data.sec5.intro, 8.9);

  // Split: Left Upgraded Curved Promotional Flyer | Right First 4 Key Strategies
  const mktTopY = y;
  const flyerColW = 60;
  const firstStrategies = data.sec5.strategies.slice(0, 4);
  const restStrategies = data.sec5.strategies.slice(4);

  const stX = margin + flyerColW + 5;
  const stW = contentW - flyerColW - 5;

  const stratIcons = [
    icMessage,
    icFootprints,
    icVideo,
    icHandshake,
    icPalette,
    icSearch,
    icSparkles,
    icWeb,
    icBuilding,
  ];

  const drawStrategyCard = (st: typeof data.sec5.strategies[0], i: number, xPos: number, yPos: number, wBox: number): number => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    const tl = doc.splitTextToSize(pdfSafe(st.title), wBox - 46);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const dl = doc.splitTextToSize(pdfSafe(st.description), wBox - 15);
    const titleBlockH = tl.length * 3.6;
    const sh = Math.max(16.5, 5.5 + titleBlockH + 1 + dl.length * 3.25 + 2.5);

    doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 252 : 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(xPos, yPos, wBox, sh, 3, 3, 'FD');

    doc.addImage(stratIcons[i % stratIcons.length], 'PNG', xPos + 2.8, yPos + 2.4, 5.8, 5.8);

    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(24, 34, 47);
    doc.text(tl, xPos + 11, yPos + 5.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(st.channel), xPos + wBox - 3, yPos + 5.5, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, xPos + 11, yPos + 6 + titleBlockH + 0.6);
    return sh;
  };

  let sy = mktTopY;
  const flyerCapH = drawRoundedMedia(
    flyerImg,
    margin,
    mktTopY,
    flyerColW,
    0,
    data.sec5.imageCaption,
    4
  );

  firstStrategies.forEach((st, idx) => {
    const sh = drawStrategyCard(st, idx, stX, sy, stW);
    sy += sh + 2.2;
  });

  y = Math.max(mktTopY + flyerCapH + 4, sy + 2);

  // Remaining 5 Strategies cleanly flowing across 2-column grid (or full width cards)
  const stratColW = (contentW - 4) / 2;
  for (let i = 0; i < restStrategies.length; i += 2) {
    const pair = restStrategies.slice(i, i + 2);
    let pairMaxH = 18;
    const preparedPair = pair.map((st) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(8.4);
      const tl = doc.splitTextToSize(pdfSafe(st.title), stratColW - 40);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      const dl = doc.splitTextToSize(pdfSafe(st.description), stratColW - 14);
      const h = 5.5 + tl.length * 3.6 + 1 + dl.length * 3.25 + 3;
      pairMaxH = Math.max(pairMaxH, h);
      return { st, tl, dl };
    });

    ensureSpace(pairMaxH + 3, s5Title);
    preparedPair.forEach(({ st, tl, dl }, ci) => {
      const globalIdx = 4 + i + ci;
      const sx = margin + ci * (stratColW + 4);
      const wHere = pair.length === 1 ? contentW : stratColW;
      drawStrategyCard(st, globalIdx, sx, y, wHere);
    });
    y += pairMaxH + 2.8;
  }
  y += 3;

  // =========================================================================
  // SEC 06: COMPETITIVE ANALYSIS (WITH GICAM DOUALA LANDMARK PHOTO)
  // =========================================================================
  const s6Title = `${data.sec6.index}  ${data.sec6.title}`;
  drawSectionBanner(data.sec6.index, data.sec6.kicker, data.sec6.title, false, icShield);

  const s6ImgW = 68;
  const s6TextW = contentW - s6ImgW - 6;
  const s6ImgCapH = computeImageHeight(competitiveGicamImg, s6ImgW, 38, data.sec6.imageCaption).totalH;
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
  drawRoundedMedia(
    competitiveGicamImg,
    pageW - margin - s6ImgW,
    s6StartY,
    s6ImgW,
    38,
    data.sec6.imageCaption,
    4
  );
  y = Math.max(s6StartY + s6ImgCapH + 4, s6ty + 3);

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
        doc.setFillColor(idx === 4 ? 15 : 24, idx === 4 ? 118 : 34, idx === 4 ? 110 : 47);
      } else {
        doc.setFillColor(
          idx === 4 ? 236 : rowIdx % 2 === 0 ? 255 : 248,
          idx === 4 ? 253 : rowIdx % 2 === 0 ? 255 : 250,
          idx === 4 ? 245 : rowIdx % 2 === 0 ? 255 : 252
        );
      }
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, cCols[idx], rh, 'FD');
      doc.setFont('helvetica', isHeader || idx === 0 || idx === 4 ? 'bold' : 'normal');
      doc.setFontSize(isHeader ? 7.3 : 7.4);
      if (isHeader) doc.setTextColor(255, 255, 255);
      else if (idx === 4) doc.setTextColor(15, 118, 110);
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
  drawSectionBanner(data.sec7.index, data.sec7.kicker, data.sec7.title, true, icWrench);
  addBodyText(data.sec7.intro, 9);

  // Connected Circular Workflow Connector Line above Steps
  const stepIcons = [icSearch, icPalette, icCode, icFlag, icShield];
  const stGap = 2.5;
  const stepW = (contentW - stGap * 4) / 5;
  let stepH = 44;
  const stepPrepared = data.sec7.steps.map((st) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.3);
    const ttl = doc.splitTextToSize(pdfSafe(st.title), stepW - 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    const dl = doc.splitTextToSize(pdfSafe(st.detail), stepW - 5);
    const h = 13 + ttl.length * 3.6 + 1.5 + dl.length * 3.1 + 3;
    stepH = Math.max(stepH, h);
    return { st, ttl, dl };
  });
  ensureSpace(stepH + 10, s7Title);

  const nodeY = y + 3;
  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(0.5);
  doc.line(margin + stepW / 2, nodeY, pageW - margin - stepW / 2, nodeY);
  stepPrepared.forEach((_, idx) => {
    const cx = margin + idx * (stepW + stGap) + stepW / 2;
    doc.addImage(stepIcons[idx % stepIcons.length], 'PNG', cx - 3, nodeY - 3, 6, 6);
  });
  y += 8.5;

  stepPrepared.forEach(({ st, ttl, dl }, idx) => {
    const sx = margin + idx * (stepW + stGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(sx, y, stepW, stepH, 3.5, 3.5, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(st.step), sx + 2.5, y + 6);

    doc.setFont('times', 'bold');
    doc.setFontSize(8.3);
    doc.setTextColor(24, 34, 47);
    doc.text(ttl, sx + 2.5, y + 10.6);

    const detY = y + 11.4 + ttl.length * 3.6 + 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, sx + 2.5, detY);
  });
  y += stepH + 5;

  // Sec 07 Bottom Split: Left = Workspace & Toolchain | Right = Tall CNPS Skyscraper Vertical Card (3:4 ratio)
  const s7RightW = 54;
  const s7LeftW = contentW - s7RightW - 6;
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.3);
  const tcLines = doc.splitTextToSize(
    pdfSafe(`${data.sec7.toolchainLabel}: ${data.sec7.toolchain}`),
    s7LeftW - 8
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const wsLines = doc.splitTextToSize(pdfSafe(data.sec7.workspaceNote), s7LeftW - 8);
  const s7BoxH = Math.max(54, 7 + tcLines.length * 3.6 + 4 + wsLines.length * 3.8 + 4);
  const s7ImgCapH = computeImageHeight(opsCnpsImg, s7RightW, 72, data.sec7.imageCaption).totalH;
  ensureSpace(Math.max(s7BoxH, s7ImgCapH) + 5, s7Title);

  const s7SplitY = y;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, s7SplitY, s7LeftW, s7BoxH, 4, 4, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(3, 105, 161);
  doc.text(tcLines, margin + 4.5, s7SplitY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  doc.text(wsLines, margin + 4.5, s7SplitY + 9 + tcLines.length * 3.6 + 2);

  drawRoundedMedia(
    opsCnpsImg,
    pageW - margin - s7RightW,
    s7SplitY,
    s7RightW,
    72,
    data.sec7.imageCaption,
    4
  );
  y = s7SplitY + Math.max(s7BoxH, s7ImgCapH) + 6;

  // Sec 08 Organizational Structure (True Lycée de New-Bell School Campus Photo)
  const s8Title = `${data.sec8.index}  ${data.sec8.title}`;
  drawSectionBanner(data.sec8.index, data.sec8.kicker, data.sec8.title, true, icCrown);

  const leftOrgW = 98;
  const rightOrgW = 76;
  const rightOrgX = pageW - margin - rightOrgW;
  const orgImgCapH = computeImageHeight(schoolImg, rightOrgW, 50, data.sec8.schoolAppCaption).totalH;

  let estOrgRolesH = 0;
  const preparedRoles = data.sec8.roles.map((r) => {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    const rl = doc.splitTextToSize(pdfSafe(r.role), leftOrgW - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const sl = doc.splitTextToSize(pdfSafe(r.scope), leftOrgW - 6);
    const rh = 10 + rl.length * 3.7 + 1 + sl.length * 3.3 + 3;
    estOrgRolesH += rh + 3;
    return { r, rl, sl, rh };
  });
  ensureSpace(Math.max(orgImgCapH, estOrgRolesH) + 4, s8Title);

  const orgY = y;
  drawRoundedMedia(schoolImg, rightOrgX, orgY, rightOrgW, 50, data.sec8.schoolAppCaption, 4);

  const orgIcons = [icCrown, icHandshake, icCode];
  let oy = orgY;
  preparedRoles.forEach(({ r, rl, sl, rh }, rIdx) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, oy, leftOrgW, rh, 3.5, 3.5, 'FD');

    doc.addImage(orgIcons[rIdx % orgIcons.length], 'PNG', margin + 3, oy + 2.2, 4.8, 4.8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(r.stage), margin + 9.2, oy + 5.2);
    doc.setFont('courier', 'bold');
    doc.setTextColor(15, 118, 110);
    doc.text(pdfSafe(r.compensation), margin + leftOrgW - 3.5, oy + 5.2, { align: 'right' });

    doc.setFont('times', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(24, 34, 47);
    doc.text(rl, margin + 3.5, oy + 9.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(sl, margin + 3.5, oy + 10.2 + rl.length * 3.7 + 0.6);
    oy += rh + 3;
  });
  y = Math.max(orgY + orgImgCapH + 5, oy + 3);

  // =========================================================================
  // SEC 09: FINANCIAL PROJECTIONS — RED COST OF PRODUCTION & CHARTS
  // =========================================================================
  const s9Title = `${data.sec9.index}  ${data.sec9.title}`;
  drawSectionBanner(data.sec9.index, data.sec9.kicker, data.sec9.title, true, icChart);
  drawSubheading(data.sec9.sub91.title, true, icAlert);

  // 9.1 Capital / Production Cost Table (Red Highlighted Costs & Total Row)
  const capColItem = 50;
  const capColPurpose = 96;
  const capColCost = 34;

  const drawCapTableHeader = () => {
    doc.setFillColor(153, 27, 27); // Rich Crimson Red Header for Production / Setup Outlay
    doc.setDrawColor(254, 202, 202);
    const x1 = margin;
    const x2 = x1 + capColItem;
    const x3 = x2 + capColPurpose;
    doc.rect(x1, y, capColItem, 7.5, 'FD');
    doc.rect(x2, y, capColPurpose, 7.5, 'FD');
    doc.rect(x3, y, capColCost, 7.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(data.sec9.sub91.headers.item), x1 + 2.5, y + 5.1);
    doc.text(pdfSafe(data.sec9.sub91.headers.purpose), x2 + 2.5, y + 5.1);
    doc.text(pdfSafe(data.sec9.sub91.headers.cost), x3 + capColCost - 2.5, y + 5.1, { align: 'right' });
    y += 7.5;
  };
  drawCapTableHeader();

  data.sec9.sub91.items.forEach((row, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    const itemLines = doc.splitTextToSize(pdfSafe(row.item), capColItem - 5);
    doc.setFont('helvetica', 'normal');
    const purLines = doc.splitTextToSize(pdfSafe(row.purpose), capColPurpose - 5);
    const rh = Math.max(7.2, Math.max(itemLines.length, purLines.length) * 3.35 + 3.2);
    if (ensureSpace(rh + 2, s9Title)) {
      drawCapTableHeader();
    }
    const x1 = margin;
    const x2 = x1 + capColItem;
    const x3 = x2 + capColPurpose;
    doc.setFillColor(idx % 2 === 0 ? 255 : 254, idx % 2 === 0 ? 255 : 242, idx % 2 === 0 ? 255 : 242);
    doc.setDrawColor(254, 202, 202);
    doc.rect(x1, y, capColItem, rh, 'FD');
    doc.rect(x2, y, capColPurpose, rh, 'FD');
    doc.rect(x3, y, capColCost, rh, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(24, 34, 47);
    doc.text(itemLines, x1 + 2.5, y + 4.4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(purLines, x2 + 2.5, y + 4.4);

    doc.setFont('courier', 'bold');
    doc.setTextColor(185, 28, 28); // RED cost value
    doc.text(pdfSafe(row.costLabel), x3 + capColCost - 2.5, y + 4.6, { align: 'right' });
    y += rh;
  });

  // Total Row (Crisp Flush Red-Tinted Footer)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const totLblLines = doc.splitTextToSize(pdfSafe(data.sec9.sub91.totalLabel), capColItem + capColPurpose - 6);
  const footH = Math.max(8, totLblLines.length * 3.6 + 3.8);
  ensureSpace(footH + 4, s9Title);
  doc.setFillColor(254, 226, 226);
  doc.setDrawColor(185, 28, 28);
  doc.rect(margin, y, capColItem + capColPurpose, footH, 'FD');
  doc.rect(margin + capColItem + capColPurpose, y, capColCost, footH, 'FD');
  doc.setTextColor(127, 29, 29);
  doc.text(totLblLines, margin + 2.5, y + 5.1);
  doc.setFont('courier', 'bold');
  doc.setTextColor(185, 28, 28);
  doc.text(pdfSafe(data.sec9.sub91.totalValue), pageW - margin - 2.5, y + 5.1, { align: 'right' });
  y += footH + 4;

  // Fig. B Capital Donut + Bar Chart
  const capChartH = 66;
  ensureSpace(capChartH + 4, s9Title);
  doc.addImage(capChartUrl, 'JPEG', margin, y, contentW, capChartH);
  y += capChartH + 6;

  // 9.2 Revenue Projections
  drawSubheading(data.sec9.sub92.title);
  const revW = (contentW - 5) / 2;
  for (let i = 0; i < data.sec9.sub92.streams.length; i += 2) {
    const pair = data.sec9.sub92.streams.slice(i, i + 2);
    let rowRevH = 23;
    const prepPair = pair.map((s) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      const detLines = s.details.map((d) => doc.splitTextToSize(pdfSafe(`- ${d}`), revW - 7));
      const detH = detLines.reduce((acc, dl) => acc + dl.length * 3.25 + 1.1, 0);
      rowRevH = Math.max(rowRevH, 10.5 + detH + 2.5);
      return { s, detLines };
    });
    ensureSpace(rowRevH + 3, s9Title);
    prepPair.forEach(({ s, detLines }, ci) => {
      const rx = margin + ci * (revW + 5);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(rx, y, revW, rowRevH, 3.5, 3.5, 'FD');
      doc.setFont('times', 'bold');
      doc.setFontSize(8.7);
      doc.setTextColor(24, 34, 47);
      doc.text(pdfSafe(s.label), rx + 3.5, y + 5.4);
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(3, 105, 161);
      doc.text(pdfSafe(s.amountLabel), rx + revW - 3.5, y + 5.4, { align: 'right' });

      let dy = y + 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      detLines.forEach((dl) => {
        doc.text(dl, rx + 3.5, dy);
        dy += dl.length * 3.25 + 1.1;
      });
    });
    y += rowRevH + 3;
  }

  // 9.3 Spend vs. Gain & Profitability — RED COST OF PRODUCTION BOX
  drawSubheading(data.sec9.sub93.title);
  const plLeftW = 104;
  const plRightW = 71;
  const plRightX = pageW - margin - plRightW;

  const prepExpRows = data.sec9.sub93.expenditureRows.map((row) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const lines = doc.splitTextToSize(pdfSafe(row.label), plLeftW - 36);
    const h = Math.max(5.2, lines.length * 3.3 + 1.8);
    return { row, lines, h };
  });
  const prepRevRows = data.sec9.sub93.revenueRows.map((row) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const lines = doc.splitTextToSize(pdfSafe(row.label), plLeftW - 36);
    const h = Math.max(5.2, lines.length * 3.3 + 1.8);
    return { row, lines, h };
  });

  const expBlockH =
    11 + prepExpRows.reduce((s, r) => s + r.h, 0) + 7.5;
  const revBlockH =
    11 + prepRevRows.reduce((s, r) => s + r.h, 0) + 7.5;

  const rightBulletsEst = data.sec9.sub93.plainEnglishBullets.reduce((acc, b) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    return acc + doc.splitTextToSize(pdfSafe(`- ${b}`), plRightW - 8).length * 3.45 + 2.5;
  }, 14);
  const plBoxH = Math.max(expBlockH + revBlockH + 14, rightBulletsEst + 4, 62);
  ensureSpace(plBoxH + 5, s9Title);

  const plY = y;

  // Sub-box 1 inside 9.3 Left: RED COST OF PRODUCTION / TOTAL EXPENDITURE BOX
  doc.setFillColor(254, 242, 242); // Soft crimson tint
  doc.setDrawColor(220, 38, 38);   // Bold Red border
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, plY, plLeftW, expBlockH, 3.5, 3.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(185, 28, 28);
  doc.text(pdfSafe(data.sec9.sub93.expenditureTitle.toUpperCase()), margin + 4, plY + 5.5);

  let py = plY + 10.5;
  prepExpRows.forEach(({ row, lines, h }) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(127, 29, 29);
    doc.text(lines, margin + 4, py);
    doc.setFont('courier', 'bold');
    doc.setTextColor(185, 28, 28);
    doc.text(pdfSafe(row.amount), margin + plLeftW - 4, py, { align: 'right' });
    py += h;
  });
  doc.setFillColor(254, 226, 226);
  doc.roundedRect(margin + 1.5, py - 2.8, plLeftW - 3, 6.2, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(153, 27, 27);
  doc.text(pdfSafe(data.sec9.sub93.totalSpentLabel), margin + 4, py + 1.6);
  doc.setFont('courier', 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text(pdfSafe(data.sec9.sub93.totalSpentValue), margin + plLeftW - 4, py + 1.6, { align: 'right' });

  // Sub-box 2 inside 9.3 Left: REVENUE & NET PROFIT CARD
  const revCardY = plY + expBlockH + 3;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, revCardY, plLeftW, plBoxH - expBlockH - 3, 3.5, 3.5, 'FD');

  let ry = revCardY + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.sec9.sub93.revenueTitle.toUpperCase()), margin + 4, ry);
  ry += 5;
  prepRevRows.forEach(({ row, lines, h }) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(71, 85, 105);
    doc.text(lines, margin + 4, ry);
    doc.setFont('courier', 'bold');
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(row.amount), margin + plLeftW - 4, ry, { align: 'right' });
    ry += h;
  });
  doc.setFillColor(240, 248, 252);
  doc.roundedRect(margin + 1.5, ry - 2.5, plLeftW - 3, 6.2, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.sec9.sub93.totalGainedLabel), margin + 4, ry + 1.8);
  doc.setFont('courier', 'bold');
  doc.text(pdfSafe(data.sec9.sub93.totalGainedValue), margin + plLeftW - 4, ry + 1.8, { align: 'right' });

  const netBarY = plY + plBoxH - 8.5;
  doc.setFillColor(15, 118, 110); // Vibrant Emerald Teal for Net Year-1 Profit
  doc.roundedRect(margin + 1.5, netBarY, plLeftW - 3, 7.2, 2, 2, 'F');
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(data.sec9.sub93.netProfitLabel), margin + 4, netBarY + 4.9);
  doc.setFont('courier', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(209, 250, 229);
  doc.text(pdfSafe(data.sec9.sub93.netProfitValue), margin + plLeftW - 4, netBarY + 4.9, { align: 'right' });

  // Right Box: Key Financial Takeaways
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(plRightX, plY, plRightW, plBoxH, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(125, 211, 252);
  doc.text(pdfSafe(data.sec9.sub93.plainEnglishTitle.toUpperCase()), plRightX + 4.5, plY + 6.5);
  let by = plY + 12.5;
  data.sec9.sub93.plainEnglishBullets.forEach((b) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(226, 232, 240);
    const bl = doc.splitTextToSize(pdfSafe(`- ${b}`), plRightW - 9);
    doc.text(bl, plRightX + 4.5, by);
    by += bl.length * 3.45 + 2.4;
  });
  y = plY + plBoxH + 6;

  // Fig. C Revenue Mix + RED Cost Comparison Bar Chart
  const revChartH = 65;
  ensureSpace(revChartH + 4, s9Title);
  doc.addImage(revChartUrl, 'JPEG', margin, y, contentW, revChartH);
  y += revChartH + 5;

  // =========================================================================
  // 9.4 MONTHLY CASH FLOW FORECAST (DEDICATED CLEAN PAGE)
  // =========================================================================
  newPage(s9Title);
  drawSubheading(data.sec9.sub94.title);
  data.sec9.sub94.narratives.forEach((n) => addBodyText(n, 8.3));

  const cashChartH = 66;
  ensureSpace(cashChartH + 4, s9Title);
  doc.addImage(cashChartUrl, 'JPEG', margin, y, contentW, cashChartH);
  y += cashChartH + 5;

  // 12-Month Cash Flow Ledger Table (Expenses/Cost Column Highlighted in Red)
  const cfCols = [22, 26, 26, 28, 30, 48];
  const drawCfHead = () => {
    const heads = isFr
      ? ['Mois', 'Revenus', 'Couts (Rouge)', 'Net Mensuel', 'Cumul Net', 'Etape']
      : ['Month', 'Revenue', 'Cost (Red)', 'Monthly Net', 'Cumulative', 'Milestone'];
    let cx = margin;
    heads.forEach((h, i) => {
      doc.setFillColor(i === 2 ? 153 : 24, i === 2 ? 27 : 34, i === 2 ? 27 : 47);
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, cfCols[i], 7.2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(pdfSafe(h), cx + 1.8, y + 4.9);
      cx += cfCols[i];
    });
    y += 7.2;
  };
  ensureSpace(22, s9Title);
  drawCfHead();

  let cumVal = 0;
  data.sec9.sub94.cashFlowData.forEach((pt, idx) => {
    cumVal += pt.netMonthly;
    const cells = [
      pt.month,
      formatFcfa(pt.revenue),
      formatFcfa(pt.expenses),
      `${pt.netMonthly >= 0 ? '+' : ''}${formatFcfa(pt.netMonthly)}`,
      `${cumVal >= 0 ? '+' : ''}${formatFcfa(cumVal)}`,
      pt.note,
    ];
    const wrapped = cells.map((c, ci) => {
      doc.setFont(ci >= 1 && ci <= 4 ? 'courier' : 'helvetica', ci === 0 || ci >= 3 ? 'bold' : 'normal');
      doc.setFontSize(6.6);
      return doc.splitTextToSize(pdfSafe(c), cfCols[ci] - 3.2);
    });
    const maxL = Math.max(...wrapped.map((l) => l.length));
    const rh = Math.max(6.4, maxL * 3.1 + 2.8);
    if (ensureSpace(rh + 1, s9Title)) {
      drawCfHead();
    }
    let cx = margin;
    wrapped.forEach((lines, ci) => {
      doc.setFillColor(
        ci === 2 ? 254 : idx % 2 === 0 ? 255 : 248,
        ci === 2 ? 242 : idx % 2 === 0 ? 255 : 250,
        ci === 2 ? 242 : idx % 2 === 0 ? 255 : 252
      );
      doc.setDrawColor(203, 213, 225);
      doc.rect(cx, y, cfCols[ci], rh, 'FD');
      doc.setFont(ci >= 1 && ci <= 4 ? 'courier' : 'helvetica', ci === 0 || ci >= 2 ? 'bold' : 'normal');
      doc.setFontSize(6.6);
      if (ci === 2 || (ci === 3 && pt.netMonthly < 0)) doc.setTextColor(185, 28, 28);
      else if (ci === 4 && cumVal >= 0) doc.setTextColor(3, 105, 161);
      else doc.setTextColor(51, 65, 85);
      doc.text(lines, cx + 1.6, y + 4.3);
      cx += cfCols[ci];
    });
    y += rh;
  });

  // Wouri Bridge Image anchored cleanly beneath cash flow ledger
  y += 5;
  const wouriH = computeImageHeight(financeWouriImg, contentW, 48, data.sec9.imageCaption).totalH;
  ensureSpace(wouriH + 4, s9Title);
  const actualWouriH = drawRoundedMedia(
    financeWouriImg,
    margin,
    y,
    contentW,
    48,
    data.sec9.imageCaption,
    4
  );
  y += actualWouriH + 4;

  // =========================================================================
  // SEC 10: RISK ASSESSMENT (WITH PALAIS DE JUSTICE DOUALA PHOTO) & SEC 11: ROADMAP
  // =========================================================================
  const s10Title = `${data.sec10.index}  ${data.sec10.title}`;
  drawSectionBanner(data.sec10.index, data.sec10.kicker, data.sec10.title, true, icShield);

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
      doc.setTextColor(ci === 1 ? 185 : 24, ci === 1 ? 28 : 34, ci === 1 ? 28 : 47);
      doc.text(lines, cx + 2.5, y + 4.8);
      cx += rCols[ci];
    });
    y += rh;
  });
  y += 5;

  // Sec 10 Matched Visual: Mairie de Douala 5ème Civic Building (1280x744 -> 16:9 ratio)
  const pjLeftW = 72;
  const pjImgH = Math.round((pjLeftW / (1280 / 744)) * 10) / 10; // exact 41.8mm
  const pjBoxH = Math.max(44, pjImgH + 6);
  const pjCapLines = doc.splitTextToSize(pdfSafe(data.sec10.imageCaption), contentW - pjLeftW - 12);
  ensureSpace(pjBoxH + 6, s10Title);
  const pjPanelY = y;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, pjPanelY, contentW, pjBoxH, 4, 4, 'FD');
  drawRoundedMedia(riskPalaisImg, margin + 3, pjPanelY + (pjBoxH - pjImgH) / 2, pjLeftW, pjImgH, undefined, 3);
  doc.addImage(icLock, 'PNG', margin + pjLeftW + 8, pjPanelY + 8, 5.8, 5.8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(isFr ? 'CADRE CONTRACTUEL & PROPRIETE INTELLECTUELLE' : 'LEGAL CONTRACTS & IP SAFEGUARDS'),
    margin + pjLeftW + 15.5,
    pjPanelY + 12
  );
  doc.setFont('times', 'italic');
  doc.setFontSize(8.6);
  doc.setTextColor(51, 65, 85);
  doc.text(pjCapLines, margin + pjLeftW + 8, pjPanelY + 19.5);
  y = pjPanelY + pjBoxH + 7;

  // Sec 11 First 90 Days Implementation Roadmap (Connected Milestone Arc + Airport Gateway)
  const s11Title = `${data.sec11.index}  ${data.sec11.title}`;
  drawSectionBanner(data.sec11.index, data.sec11.kicker, data.sec11.title, false, icRocket);

  const airImgH = computeImageHeight(roadmapAirportImg, contentW, 42, data.sec11.imageCaption).totalH;
  ensureSpace(airImgH + 4, s11Title);
  const actualAirH = drawRoundedMedia(
    roadmapAirportImg,
    margin,
    y,
    contentW,
    42,
    data.sec11.imageCaption,
    4
  );
  y += actualAirH + 6;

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
    maxPhActionsH = Math.max(maxPhActionsH, 12 + titleLines.length * 4 + 1.5 + actsH);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    const tl = doc.splitTextToSize(pdfSafe(ph.target), phW - 7);
    const th = Math.max(9, tl.length * 3.3 + 4);
    maxTargetH = Math.max(maxTargetH, th);
    return { ph, titleLines, actBlocks, tl };
  });
  const phH = Math.max(60, 8 + maxPhActionsH + 3 + maxTargetH + 3);
  ensureSpace(phH + 10, s11Title);

  // Connected Horizontal Milestone Nodes with Vector Icons above Phase Cards
  const phIcons = [icFlag, icBolt, icCrown];
  const pNodeY = y + 3;
  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(0.5);
  doc.line(margin + phW / 2, pNodeY, pageW - margin - phW / 2, pNodeY);
  phPrepared.forEach((_, idx) => {
    const cx = margin + idx * (phW + phGap) + phW / 2;
    doc.addImage(phIcons[idx], 'PNG', cx - 3.3, pNodeY - 3.3, 6.6, 6.6);
  });
  y += 8.5;

  const phHeadColors: Array<[number, number, number]> = [
    [24, 34, 47],
    [15, 118, 110],
    [180, 83, 9],
  ];
  phPrepared.forEach(({ ph, titleLines, actBlocks, tl }, idx) => {
    const px = margin + idx * (phW + phGap);
    const [r, g, b] = phHeadColors[idx % phHeadColors.length];
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(r, g, b);
    doc.roundedRect(px, y, phW, phH, 4, 4, 'FD');

    doc.setFillColor(r, g, b);
    doc.roundedRect(px, y, phW, 8.5, 4, 4, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafe(`${ph.phase} | ${ph.days}`), px + 3.5, y + 5.5);

    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(24, 34, 47);
    doc.text(titleLines, px + 3.5, y + 14);

    let ay = y + 15 + titleLines.length * 4 + 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(71, 85, 105);
    actBlocks.forEach((al) => {
      doc.text(al, px + 3.5, ay);
      ay += al.length * 3.3 + 1.8;
    });

    const targetBoxY = y + phH - maxTargetH - 2.5;
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(15, 118, 110);
    doc.roundedRect(px + 2.5, targetBoxY, phW - 5, maxTargetH, 2.5, 2.5, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(15, 118, 110);
    doc.text(tl, px + 4, targetBoxY + 4.5);
  });

  // =========================================================================
  // SEC 12: CONCLUSION (OUTRO) & APPENDICES A-C
  // =========================================================================
  const s12Title = `${data.outro.index}  ${data.outro.title}`;
  drawSectionBanner(data.outro.index, data.outro.kicker, data.outro.title, true, icSparkles);

  const hImgH = drawRoundedMedia(horizonImg, margin, y, contentW, 44, data.outro.horizonCaption, 4.5);
  y += hImgH + 4;

  data.outro.paragraphs.forEach((p) => addBodyText(p, 8.8));

  // Closing Quote + Cursive Handwritten Dedication + Official Founder Signature & Studio Stamp Seal Block
  doc.setFont('times', 'italic');
  doc.setFontSize(9.4);
  const cq = doc.splitTextToSize(pdfSafe(data.outro.closingQuote), contentW - 12);
  const quoteStripH = Math.max(17, cq.length * 4.2 + cursOutroImg.hMm + 4.5);
  const authH = 29;
  ensureSpace(quoteStripH + authH + 6, s12Title);

  const sealBoxY = y;
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(margin, sealBoxY, contentW, quoteStripH, 4, 4, 'F');
  doc.setFont('times', 'italic');
  doc.setFontSize(9.4);
  doc.setTextColor(255, 255, 255);
  doc.text(cq, pageW / 2, sealBoxY + 5.6, { align: 'center' });
  doc.addImage(
    cursOutroImg.dataUrl,
    'PNG',
    (pageW - cursOutroImg.wMm) / 2,
    sealBoxY + 5.6 + cq.length * 4.2 - 0.5,
    cursOutroImg.wMm,
    cursOutroImg.hMm
  );

  const authY = sealBoxY + quoteStripH + 2;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, authY, contentW, authH, 4, 4, 'FD');

  if (logoImg) {
    const lr = logoImg.width / logoImg.height;
    const lw = Math.min(26, 11 * lr);
    doc.addImage(logoImg.dataUrl, 'JPEG', margin + 4.5, authY + 3, lw, lw / lr);
  }
  doc.setFont('times', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.outro.signatureName), margin + 4.5, authY + 18.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafe(data.outro.signatureRole), margin + 4.5, authY + 23);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.meta.email), margin + 4.5, authY + 26.8);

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

  // Appendices A, B, C Rounded Directory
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
  const appBoxH = Math.max(54, appANeededH + 2);
  ensureSpace(appBoxH + 14, s12Title);

  drawSubheading(data.appendix.title, false, icLayers);
  const appY = y;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, appY, appLeftW, appBoxH, 3.5, 3.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.appendix.appA.title), margin + 3.5, appY + 5.5);
  let aay = appY + 11;
  appAPrepared.forEach(({ r, dl, rowH }) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(r.dept), margin + 3.5, aay);
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(71, 85, 105);
    doc.text(dl, margin + 3.5, aay + 3.6);
    aay += rowH;
  });

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(appRightX, appY, appRightW, appBoxH, 3.5, 3.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(data.appendix.appB.title), appRightX + 3.5, appY + 5.5);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.portfolioUrl), appRightX + 3.5, appY + 10.6);
  doc.text(pdfSafe(data.meta.testimonialsUrl), appRightX + 3.5, appY + 14.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 118, 110);
  doc.text(pdfSafe(data.appendix.appC.title), appRightX + 3.5, appY + 21.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(24, 34, 47);
  doc.text(pdfSafe(data.meta.preparedBy), appRightX + 3.5, appY + 26.2);
  doc.text(pdfSafe(`${data.meta.location} | ${WHATSAPP_DISPLAY}`), appRightX + 3.5, appY + 30.2);
  doc.text(pdfSafe(data.meta.email), appRightX + 3.5, appY + 34.2);

  // Official Social Handles inside Appendix C
  doc.addImage(liIcon, 'PNG', appRightX + 3.5, appY + 37.2, 3.5, 3.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  doc.text('LinkedIn : Atsama Deric', appRightX + 8.5, appY + 39.8);

  doc.addImage(ytIcon, 'PNG', appRightX + 3.5, appY + 41.8, 3.5, 3.5);
  doc.text('YouTube : Atsama Deric', appRightX + 8.5, appY + 44.4);

  doc.addImage(fbIcon, 'PNG', appRightX + 3.5, appY + 46.4, 3.5, 3.5);
  doc.text('Facebook : Atsama Deric', appRightX + 8.5, appY + 49);

  // =========================================================================
  // DEDICATED FINAL PAGE: APPENDIX D — OFFICIAL EXHIBITS & TECHNICAL SPECIMENS
  // =========================================================================
  const appDTitle = isFr ? 'Annexe D  Pieces Jointes' : 'Appendix D  Exhibits';
  drawSectionBanner('D', isFr ? 'Pieces Jointes Officiellement Certifiees' : 'Official Visual & Technical Exhibits', data.appendix.appD.title, true, icWeb);
  addBodyText(data.appendix.appD.subtitle, 8.8);

  const exW = (contentW - 6) / 2;
  const maxExW = exW - 8;
  const maxExH = 46;
  const exhibitMedia = [visitCardBackImg, devledgerQrImg, schoolIdQrImg, null];
  const exhibits = data.appendix.appD.exhibits;

  for (let r = 0; r < exhibits.length; r += 2) {
    const pair = exhibits.slice(r, r + 2);
    const mediaH = maxExH;

    let cardH = mediaH + 25;
    const preparedEx = pair.map((ex, ci) => {
      doc.setFont('times', 'bold');
      doc.setFontSize(9.2);
      const tl = doc.splitTextToSize(pdfSafe(ex.title), exW - 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      const cl = doc.splitTextToSize(pdfSafe(ex.caption), exW - 8);
      const h = mediaH + 13 + tl.length * 3.7 + cl.length * 3.3 + 4;
      cardH = Math.max(cardH, h);
      return { ex, tl, cl, media: exhibitMedia[r + ci] };
    });

    ensureSpace(cardH + 4, appDTitle);
    preparedEx.forEach(({ ex, tl, cl, media }, ci) => {
      const cx = margin + ci * (exW + 6);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(cx, y, exW, cardH, 4, 4, 'FD');

      if (media) {
        const aspect = media.width / media.height;
        let mh = mediaH;
        let mw = mh * aspect;
        if (mw > maxExW) {
          mw = maxExW;
          mh = mw / aspect;
        }
        drawRoundedMedia(
          media,
          cx + (exW - mw) / 2,
          y + 4 + (mediaH - mh) / 2,
          mw,
          mh,
          undefined,
          2.8
        );
      } else {
        // Exhibit D4: Centered Scannable Portfolio QR Investor Credential
        doc.setFillColor(240, 248, 252);
        doc.setDrawColor(3, 105, 161);
        doc.roundedRect(cx + 4, y + 4, maxExW, mediaH, 3.5, 3.5, 'FD');
        if (qrImg) {
          const qrDim = 31;
          doc.addImage(qrImg.dataUrl, 'JPEG', cx + (exW - qrDim) / 2, y + 6.5, qrDim, qrDim);
        }
        doc.setFont('courier', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(3, 105, 161);
        doc.text('atsama-dr.vercel.app/#work', cx + exW / 2, y + mediaH + 0.8, { align: 'center' });
      }

      doc.setFont('courier', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(3, 105, 161);
      doc.text(pdfSafe(ex.code.toUpperCase()), cx + 4, y + mediaH + 9.2);

      doc.setFont('times', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(24, 34, 47);
      doc.text(tl, cx + 4, y + mediaH + 13.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(cl, cx + 4, y + mediaH + 14 + tl.length * 3.7);
    });
    y += cardH + 5;
  }

  // =========================================================================
  // FILL DYNAMIC TABLE OF CONTENTS PAGE NUMBERS ON PAGE 2
  // =========================================================================
  doc.setPage(tocPageNumber);
  const tocColW = (contentW - 12) / 2;
  tocEntries.forEach((entry, idx) => {
    const col = idx < 7 ? 0 : 1;
    const row = idx < 7 ? idx : idx - 7;
    const tx = margin + 4 + col * (tocColW + 4);
    const ty = tocBoxY + 13.5 + row * 5.1;

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(3, 105, 161);
    doc.text(pdfSafe(entry.index), tx, ty);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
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
  // ROUNDED DOUBLE-RULE BORDERS + TOP RUNNING HEADER + LAST-PAGE-ONLY QR/SOCIAL FOOTER
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Non-rectangular curved double-line page frame
    doc.setDrawColor(24, 34, 47);
    doc.setLineWidth(0.55);
    doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4.5, 4.5);

    doc.setDrawColor(3, 105, 161);
    doc.setLineWidth(0.22);
    doc.roundedRect(9.8, 9.8, pageW - 19.6, pageH - 19.6, 3.2, 3.2);

    if (p >= 2) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(
        pdfSafe(
          isFr
            ? `ATSAMA DEV | PLAN D'AFFAIRES   (Page ${p} / ${totalPages})`
            : `ATSAMA DEV | INVESTOR BUSINESS PLAN   (Page ${p} of ${totalPages})`
        ),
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
    }

    // Executive Portfolio QR + Official Social Channels Closing Plate STRICTLY ON THE LAST PAGE ONLY
    if (p === totalPages) {
      const fBoxY = pageH - 41.5; // 255.5mm .. 282.5mm (4.7mm clean clearance above inner border at 287.2mm)
      const fBoxH = 27;

      // Canvas-clipped rounded Dark Navy architectural plate (bookends Page 1 Cover Masthead cleanly)
      doc.addImage(closingFooterBg, 'PNG', margin, fBoxY, contentW, fBoxH);

      // Left: High-Contrast White Rounded QR Badge
      const qrBoxSize = 21;
      const qrBoxX = margin + 4.2;
      const qrBoxY = fBoxY + (fBoxH - qrBoxSize) / 2;
      if (qrImg) {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 2.8, 2.8, 'F');
        doc.addImage(qrImg.dataUrl, 'JPEG', qrBoxX + 1.3, qrBoxY + 1.3, qrBoxSize - 2.6, qrBoxSize - 2.6);
      }

      const infoX = qrBoxX + qrBoxSize + 5;
      const infoRightX = margin + contentW - 5;

      // Row 1: Studio Location Kicker & Direct Portfolio Domain
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.1);
      doc.setTextColor(110, 231, 183);
      doc.text(
        pdfSafe(
          isFr
            ? 'ATSAMA DEV  ·  YASSA, DOUALA, CAMEROUN'
            : 'ATSAMA DEV  ·  YASSA, DOUALA, CAMEROON'
        ),
        infoX,
        fBoxY + 5.8
      );

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(147, 197, 253);
      doc.text('https://atsama-dr.vercel.app/#work', infoRightX, fBoxY + 5.8, { align: 'right' });

      // Row 2: Founder Identity Line
      doc.setFont('times', 'bold');
      doc.setFontSize(10.2);
      doc.setTextColor(255, 255, 255);
      const founderLabel = pdfSafe('Atsama Owona Jules Deric');
      doc.text(founderLabel, infoX, fBoxY + 10.9);
      const founderW = doc.getTextWidth(founderLabel);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(203, 213, 225);
      doc.text(
        pdfSafe(isFr ? '  —  Fondateur & Architecte Logiciel' : '  —  Founder & Software Architect'),
        infoX + founderW,
        fBoxY + 10.9
      );

      // Subtle dark-mode divider line
      doc.setDrawColor(51, 65, 85);
      doc.setLineWidth(0.28);
      doc.line(infoX, fBoxY + 13.2, infoRightX, fBoxY + 13.2);

      // Row 3: Official Social Channels (LinkedIn, YouTube, Facebook: Atsama Deric) with crisp color icons
      const socY = fBoxY + 15.2;
      doc.addImage(liIcon, 'PNG', infoX, socY, 3.8, 3.8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.3);
      doc.setTextColor(255, 255, 255);
      doc.text('LinkedIn: Atsama Deric', infoX + 5.1, socY + 2.8);

      const ytX = infoX + 49;
      doc.addImage(ytIcon, 'PNG', ytX, socY, 3.8, 3.8);
      doc.text('YouTube: Atsama Deric', ytX + 5.1, socY + 2.8);

      const fbX = infoX + 98;
      doc.addImage(fbIcon, 'PNG', fbX, socY, 3.8, 3.8);
      doc.text('Facebook: Atsama Deric', fbX + 5.1, socY + 2.8);

      // Row 4: WhatsApp, Direct Email & Closing Page Seal
      const contactY = fBoxY + 20.8;
      doc.addImage(waIcon, 'PNG', infoX, contactY, 3.5, 3.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.setTextColor(226, 232, 240);
      doc.text(
        pdfSafe(`WhatsApp: ${WHATSAPP_DISPLAY}   ·   ${data.meta.email}`),
        infoX + 4.8,
        contactY + 2.6
      );

      doc.setFont('courier', 'normal');
      doc.setFontSize(6.9);
      doc.setTextColor(148, 163, 184);
      doc.text(
        pdfSafe(isFr ? `Dossier Cloture · ${totalPages}/${totalPages}` : `Closing Page · ${totalPages}/${totalPages}`),
        infoRightX,
        contactY + 2.6,
        { align: 'right' }
      );
    }
  }

  const filename = isFr
    ? 'Atsama-Dev-Plan-Affaires-FR.pdf'
    : 'Atsama-Dev-Business-Plan-EN.pdf';
  doc.save(filename);
}
