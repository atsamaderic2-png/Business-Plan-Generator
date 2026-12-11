import { jsPDF } from 'jspdf';
import { Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { PORTFOLIO_URL, generateQrDataUrl } from './qrAndFlyer';

interface LoadedCardImage {
  dataUrl: string;
  width: number;
  height: number;
}

function pdfSafe(text: string): string {
  return text
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2014|\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u00B7/g, ' | ');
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

async function loadLogoExact(src: string): Promise<LoadedCardImage | null> {
  const img = await loadRawImage(src);
  if (!img) return null;
  try {
    const maxW = 700;
    const scale = Math.min(1, maxW / img.naturalWidth);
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
      dataUrl: canvas.toDataURL('image/png'),
      width: w,
      height: h,
    };
  } catch {
    return null;
  }
}

function renderCardIcon(
  type: 'phone' | 'pin' | 'mail' | 'globe' | 'linkedin' | 'youtube' | 'facebook'
): string {
  const size = 120;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  if (type === 'linkedin') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#0A66C2');
    grad.addColorStop(1, '#0284C7');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(60, 60, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('in', 60, 63);
    return c.toDataURL('image/png');
  }
  if (type === 'youtube') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#EF4444');
    grad.addColorStop(1, '#DC2626');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(60, 60, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(47, 38);
    ctx.quadraticCurveTo(47, 35, 51, 37);
    ctx.lineTo(82, 57);
    ctx.quadraticCurveTo(85, 60, 82, 63);
    ctx.lineTo(51, 83);
    ctx.quadraticCurveTo(47, 85, 47, 82);
    ctx.closePath();
    ctx.fill();
    return c.toDataURL('image/png');
  }
  if (type === 'facebook') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#2563EB');
    grad.addColorStop(1, '#1877F2');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(60, 60, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('f', 62, 66);
    return c.toDataURL('image/png');
  }

  // Soft circular halo backdrop for contact icons
  const bgGrad = ctx.createRadialGradient(45, 40, 8, 60, 60, 56);
  bgGrad.addColorStop(0, '#E0F2FE');
  bgGrad.addColorStop(1, '#ECFEFF');
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(60, 60, 55, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = '#0369A1';
  ctx.fillStyle = '#0369A1';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (type === 'phone') {
    ctx.beginPath();
    ctx.roundRect(41, 27, 38, 66, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(60, 81, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'pin') {
    ctx.beginPath();
    ctx.arc(60, 50, 20, Math.PI, 0, false);
    ctx.quadraticCurveTo(80, 66, 60, 92);
    ctx.quadraticCurveTo(40, 66, 40, 50);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(60, 50, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'mail') {
    ctx.beginPath();
    ctx.roundRect(27, 37, 66, 46, 9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 42);
    ctx.quadraticCurveTo(60, 68, 90, 42);
    ctx.stroke();
  } else if (type === 'globe') {
    ctx.beginPath();
    ctx.arc(60, 60, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(60, 60, 14.5, 31, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 56);
    ctx.quadraticCurveTo(60, 65, 90, 56);
    ctx.stroke();
  }

  return c.toDataURL('image/png');
}

/**
 * Renders an ultra-crisp 508 DPI (1700 x 1100 px) Front Card background artwork
 * built around flowing Bezier S-curves, glowing atmospheric arcs, and organic waves.
 */
function renderFrontArtwork(): string {
  const w = 1700;
  const h = 1100;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Deep Midnight-Ocean Diagonal Base Gradient
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#0B1320');
  baseGrad.addColorStop(0.48, '#152235');
  baseGrad.addColorStop(1, '#0F2236');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Ambient Atmospheric Radial Glows
  const skyAura = ctx.createRadialGradient(w * 0.85, h * 0.16, 40, w * 0.85, h * 0.16, w * 0.62);
  skyAura.addColorStop(0, 'rgba(14, 165, 233, 0.30)');
  skyAura.addColorStop(0.55, 'rgba(2, 132, 199, 0.10)');
  skyAura.addColorStop(1, 'rgba(2, 132, 199, 0)');
  ctx.fillStyle = skyAura;
  ctx.fillRect(0, 0, w, h);

  const mintAura = ctx.createRadialGradient(w * 0.15, h * 0.88, 30, w * 0.15, h * 0.88, w * 0.55);
  mintAura.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  mintAura.addColorStop(0.6, 'rgba(16, 185, 129, 0.05)');
  mintAura.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = mintAura;
  ctx.fillRect(0, 0, w, h);

  // Sweeping Translucent S-Curve Ribbon Wave #1 (Wide Flowing Backdrop)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.42, 0);
  ctx.bezierCurveTo(w * 0.68, h * 0.16, w * 0.44, h * 0.64, w * 0.84, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w, 0);
  ctx.closePath();
  const wave1Grad = ctx.createLinearGradient(w * 0.42, 0, w, h);
  wave1Grad.addColorStop(0, 'rgba(56, 189, 248, 0.10)');
  wave1Grad.addColorStop(0.55, 'rgba(2, 132, 199, 0.20)');
  wave1Grad.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
  ctx.fillStyle = wave1Grad;
  ctx.fill();
  ctx.restore();

  // Sweeping Overlapping Wave #2 (Deeper Teal-Cyan Silk Ribbon)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.60, 0);
  ctx.bezierCurveTo(w * 0.52, h * 0.34, w * 0.86, h * 0.48, w * 0.56, h);
  ctx.lineTo(w, h);
  ctx.lineTo(w, 0);
  ctx.closePath();
  const wave2Grad = ctx.createLinearGradient(w * 0.55, 0, w, h);
  wave2Grad.addColorStop(0, 'rgba(14, 165, 233, 0.24)');
  wave2Grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.16)');
  wave2Grad.addColorStop(1, 'rgba(16, 185, 129, 0.24)');
  ctx.fillStyle = wave2Grad;
  ctx.fill();
  ctx.restore();

  // Sculpted Top-Right Curved Crest (Replaces Rigid Triangle Wedge)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.65, 0);
  ctx.bezierCurveTo(w * 0.71, h * 0.24, w * 0.86, h * 0.36, w, h * 0.44);
  ctx.lineTo(w, 0);
  ctx.closePath();
  const crestGrad = ctx.createLinearGradient(w * 0.66, 0, w, h * 0.44);
  crestGrad.addColorStop(0, '#0369A1');
  crestGrad.addColorStop(0.55, '#0284C7');
  crestGrad.addColorStop(1, '#0EA5E9');
  ctx.fillStyle = crestGrad;
  ctx.fill();

  // Inner Luminous Specular Edge along Crest
  ctx.beginPath();
  ctx.moveTo(w * 0.65, 0);
  ctx.bezierCurveTo(w * 0.71, h * 0.24, w * 0.86, h * 0.36, w, h * 0.44);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  // Luminous Harmonic Hairline Curve Tracing Across Right Canvas
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.42, 0);
  ctx.bezierCurveTo(w * 0.68, h * 0.16, w * 0.44, h * 0.64, w * 0.84, h);
  const lineGrad = ctx.createLinearGradient(w * 0.42, 0, w * 0.84, h);
  lineGrad.addColorStop(0, 'rgba(125, 211, 252, 0.12)');
  lineGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.50)');
  lineGrad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();

  // Subtle Concentric Orbital Arcs (Top-Right & Lower-Right)
  ctx.save();
  [210, 310, 420].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(w * 0.96, h * 0.86, r, Math.PI * 0.88, Math.PI * 1.62);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(125, 211, 252, 0.14)' : 'rgba(52, 211, 153, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  ctx.restore();

  // Left Flowing Sinuous Emerald-Cyan Wave Ribbon (Replaces Rigid Rect Bar)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.048, 0);
  ctx.bezierCurveTo(w * 0.015, h * 0.28, w * 0.052, h * 0.62, w * 0.014, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const leftGrad = ctx.createLinearGradient(0, 0, 0, h);
  leftGrad.addColorStop(0, '#34D399');
  leftGrad.addColorStop(0.5, '#10B981');
  leftGrad.addColorStop(1, '#0284C7');
  ctx.fillStyle = leftGrad;
  ctx.fill();

  // Delicate Glowing Companion Thread
  ctx.beginPath();
  ctx.moveTo(w * 0.056, 0);
  ctx.bezierCurveTo(w * 0.023, h * 0.28, w * 0.060, h * 0.62, w * 0.022, h);
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Soft Bottom Sweeping Foothill Curve Under Footer
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, h * 0.86);
  ctx.bezierCurveTo(w * 0.28, h * 0.78, w * 0.64, h * 0.94, w, h * 0.81);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const footGrad = ctx.createLinearGradient(0, h * 0.82, w, h);
  footGrad.addColorStop(0, 'rgba(15, 23, 42, 0.62)');
  footGrad.addColorStop(0.5, 'rgba(2, 132, 199, 0.24)');
  footGrad.addColorStop(1, 'rgba(16, 185, 129, 0.26)');
  ctx.fillStyle = footGrad;
  ctx.fill();
  ctx.restore();

  // Logo Floating Capsule Shield (Top-Left) with Soft Shadow
  ctx.save();
  ctx.shadowColor = 'rgba(2, 132, 199, 0.35)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(130, 108, 450, 276, 48);
  ctx.fill();
  ctx.restore();

  // Delicate Cyan Rim Around Logo Capsule
  ctx.save();
  const rimGrad = ctx.createLinearGradient(130, 108, 580, 384);
  rimGrad.addColorStop(0, 'rgba(52, 211, 153, 0.65)');
  rimGrad.addColorStop(1, 'rgba(56, 189, 248, 0.65)');
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(130, 108, 450, 276, 48);
  ctx.stroke();
  ctx.restore();

  // Smooth Curved Tapered Wave Divider Under Founder Subtitle (Replaces Straight Line)
  ctx.save();
  const divY = h * (37.2 / 55);
  ctx.beginPath();
  ctx.moveTo(144, divY);
  ctx.bezierCurveTo(420, divY - 26, 760, divY + 26, 1180, divY - 6);
  const divGrad = ctx.createLinearGradient(144, divY, 1180, divY);
  divGrad.addColorStop(0, '#34D399');
  divGrad.addColorStop(0.45, '#38BDF8');
  divGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Glowing Accent Pearl at Start of Curved Divider
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(144, divY, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return c.toDataURL('image/png');
}

/**
 * Renders an ultra-crisp 508 DPI (1700 x 1100 px) Back Card background artwork
 * featuring flowing organic Navy/Sky/Emerald S-curves and soft circular accents.
 */
function renderBackArtwork(): string {
  const w = 1700;
  const h = 1100;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Pearl White to Soft Glacial Mist Base
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#FFFFFF');
  baseGrad.addColorStop(0.65, '#FAFCFF');
  baseGrad.addColorStop(1, '#F0F7FC');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft Ambient Blush Behind QR Zone
  const qrAura = ctx.createRadialGradient(w * 0.82, h * 0.56, 40, w * 0.82, h * 0.56, w * 0.45);
  qrAura.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
  qrAura.addColorStop(0.6, 'rgba(209, 250, 229, 0.16)');
  qrAura.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = qrAura;
  ctx.fillRect(0, 0, w, h);

  // Gentle Bottom-Right Wave Wash
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h);
  ctx.bezierCurveTo(w * 0.52, h * 0.86, w * 0.72, h * 0.70, w, h * 0.58);
  ctx.lineTo(w, h);
  ctx.closePath();
  const cornerGrad = ctx.createLinearGradient(w * 0.4, h, w, h * 0.58);
  cornerGrad.addColorStop(0, 'rgba(224, 242, 254, 0.32)');
  cornerGrad.addColorStop(1, 'rgba(186, 230, 253, 0.55)');
  ctx.fillStyle = cornerGrad;
  ctx.fill();
  ctx.restore();

  // Flowing Left Sky & Emerald Secondary S-Curve (Behind Navy Curve)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.135, 0);
  ctx.bezierCurveTo(w * 0.115, h * 0.32, w * 0.042, h * 0.62, w * 0.125, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const skyWaveGrad = ctx.createLinearGradient(0, 0, w * 0.14, h);
  skyWaveGrad.addColorStop(0, '#0EA5E9');
  skyWaveGrad.addColorStop(0.55, '#0284C7');
  skyWaveGrad.addColorStop(1, '#10B981');
  ctx.fillStyle = skyWaveGrad;
  ctx.fill();
  ctx.restore();

  // Flowing Left Deep Navy Primary S-Curve (Replaces Rigid Vertical Bar)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.105, 0);
  ctx.bezierCurveTo(w * 0.032, h * 0.36, w * 0.125, h * 0.68, w * 0.072, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const navyWaveGrad = ctx.createLinearGradient(0, 0, 0, h);
  navyWaveGrad.addColorStop(0, '#0F172A');
  navyWaveGrad.addColorStop(0.5, '#18222F');
  navyWaveGrad.addColorStop(1, '#0F2236');
  ctx.fillStyle = navyWaveGrad;
  ctx.fill();
  ctx.restore();

  // Subtle Delicate Curved Ribbons Sweeping Across Lower Canvas
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.91);
  ctx.bezierCurveTo(w * 0.38, h * 0.98, w * 0.65, h * 0.80, w, h * 0.86);
  const ribbonStroke = ctx.createLinearGradient(w * 0.08, h * 0.9, w, h * 0.86);
  ribbonStroke.addColorStop(0, 'rgba(16, 185, 129, 0.35)');
  ribbonStroke.addColorStop(0.55, 'rgba(2, 132, 199, 0.30)');
  ribbonStroke.addColorStop(1, 'rgba(56, 189, 248, 0.08)');
  ctx.strokeStyle = ribbonStroke;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Orbital Arc Accent Centered Near QR Zone
  ctx.save();
  ctx.beginPath();
  ctx.arc(w * 0.82, h * 0.48, 305, Math.PI * 0.82, Math.PI * 1.92);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Curved Tapered Crescent Flourish Under Studio Header (Replaces Straight Line)
  ctx.save();
  const hDivY = h * (15.1 / 55);
  const hx = w * (12.2 / 85);
  ctx.beginPath();
  ctx.moveTo(hx, hDivY);
  ctx.bezierCurveTo(hx + 240, hDivY - 18, hx + 520, hDivY + 14, w * (55 / 85), hDivY - 3);
  const hGrad = ctx.createLinearGradient(hx, hDivY, w * (55 / 85), hDivY);
  hGrad.addColorStop(0, '#0284C7');
  hGrad.addColorStop(0.55, '#10B981');
  hGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.strokeStyle = hGrad;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // Floating Soft-Shadow Rounded QR Showcase Frame
  const qrBoxX = w * (58.2 / 85);
  const qrBoxY = h * (10.5 / 55);
  const qrBoxW = w * (22.6 / 85);
  const qrBoxH = h * (30.5 / 55);

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 48);
  ctx.fill();
  ctx.restore();

  // Curved Top Accent Wave Cap Inside QR Frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 48);
  ctx.clip();

  ctx.beginPath();
  ctx.moveTo(qrBoxX, qrBoxY);
  ctx.lineTo(qrBoxX + qrBoxW, qrBoxY);
  ctx.lineTo(qrBoxX + qrBoxW, qrBoxY + 42);
  ctx.bezierCurveTo(
    qrBoxX + qrBoxW * 0.65,
    qrBoxY + 62,
    qrBoxX + qrBoxW * 0.35,
    qrBoxY + 18,
    qrBoxX,
    qrBoxY + 48
  );
  ctx.closePath();
  const qrCapGrad = ctx.createLinearGradient(qrBoxX, qrBoxY, qrBoxX + qrBoxW, qrBoxY);
  qrCapGrad.addColorStop(0, '#0F172A');
  qrCapGrad.addColorStop(0.55, '#0284C7');
  qrCapGrad.addColorStop(1, '#10B981');
  ctx.fillStyle = qrCapGrad;
  ctx.fill();
  ctx.restore();

  // Subtle Outline on QR Frame
  ctx.save();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 48);
  ctx.stroke();
  ctx.restore();

  return c.toDataURL('image/png');
}

function drawFrontCard(
  doc: jsPDF,
  ox: number,
  oy: number,
  cardW: number,
  cardH: number,
  isFr: boolean,
  frontBg: string,
  logoImg: LoadedCardImage | null
) {
  // Full-Bleed Flowing Curved Artwork Background
  doc.addImage(frontBg, 'PNG', ox, oy, cardW, cardH);

  // Enterprise Logo Centered Inside Top-Left Floating Capsule (x=6.5..29, y=5.4..19.2)
  if (logoImg) {
    const bw = 19.5;
    const bh = 11.6;
    const ratio = logoImg.width / logoImg.height;
    let lw = bw;
    let lh = lw / ratio;
    if (lh > bh) {
      lh = bh;
      lw = lh * ratio;
    }
    doc.addImage(
      logoImg.dataUrl,
      'PNG',
      ox + 8.0 + (bw - lw) / 2,
      oy + 6.5 + (bh - lh) / 2,
      lw,
      lh
    );
  }

  // Brand Tagline Over Sculpted Top-Right Sky Wave
  doc.setFont('courier', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(255, 255, 255);
  doc.text('ATSAMA DEV', ox + cardW - 5.2, oy + 9.2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.4);
  doc.setTextColor(224, 242, 254);
  doc.text(
    pdfSafe(isFr ? 'STUDIO NUMÉRIQUE' : 'DIGITAL STUDIO'),
    ox + cardW - 5.2,
    oy + 13.0,
    { align: 'right' }
  );

  // Main Founder Name & Title
  doc.setFont('times', 'bold');
  doc.setFontSize(10.6);
  doc.setTextColor(255, 255, 255);
  doc.text('ATSAMA OWONA JULES DERIC', ox + 7.2, oy + 28.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.7);
  doc.setTextColor(125, 211, 252);
  doc.text(
    pdfSafe(
      isFr
        ? 'Ingénieur Logiciel  |  Web, Mobile & Design Graphique'
        : 'Software Engineer  |  Web, Mobile & Graphic Design'
    ),
    ox + 7.2,
    oy + 33.8
  );

  // Pillars & Footer Location Over Sweeping Bottom Foothill Wave
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.1);
  doc.setTextColor(226, 232, 240);
  doc.text(
    pdfSafe(
      isFr
        ? 'Identité Visuelle  ·  Sites Web  ·  Applications Mobiles'
        : 'Brand Identity  ·  Web Platforms  ·  Mobile Applications'
    ),
    ox + 7.2,
    oy + 42.4
  );

  doc.setFont('courier', 'bold');
  doc.setFontSize(6.0);
  doc.setTextColor(110, 231, 183);
  doc.text(
    pdfSafe(isFr ? 'Douala-Yassa, Cameroun' : 'Douala-Yassa, Cameroon'),
    ox + 7.2,
    oy + 48.6
  );

  doc.setTextColor(186, 230, 253);
  doc.text('atsama-dr.vercel.app/#work', ox + cardW - 5.5, oy + 48.6, { align: 'right' });
  doc.link(ox + cardW - 42, oy + 45.5, 38, 5.5, { url: PORTFOLIO_URL });
}

function drawBackCard(
  doc: jsPDF,
  ox: number,
  oy: number,
  cardW: number,
  cardH: number,
  isFr: boolean,
  backBg: string,
  qrDataUrl: string,
  icons: {
    phone: string;
    pin: string;
    mail: string;
    globe: string;
    li: string;
    yt: string;
    fb: string;
  }
) {
  // Full-Bleed Flowing Curved Artwork Background
  doc.addImage(backBg, 'PNG', ox, oy, cardW, cardH);

  // Studio Header on Back (Clean Margin Past Flowing S-Curve Wave)
  const ix = ox + 12.2;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('ATSAMA DEV', ix, oy + 9.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.0);
  doc.setTextColor(71, 85, 105);
  doc.text('Atsama Owona Jules Deric', ix, oy + 12.9);

  // Contact Rows with Circular Halo Icons
  const contacts = [
    { icon: icons.phone, text: '+237 6 78 07 05 24' },
    { icon: icons.pin, text: isFr ? 'Yassa, Douala, Cameroun' : 'Yassa, Douala, Cameroon' },
    { icon: icons.mail, text: 'atsamaderic2@gmail.com' },
    { icon: icons.globe, text: 'atsama-dr.vercel.app/#work' },
  ];

  contacts.forEach((c, idx) => {
    const cy = oy + 20.0 + idx * 5.8;
    doc.addImage(c.icon, 'PNG', ix, cy - 2.9, 3.8, 3.8);
    doc.setFont(idx === 3 ? 'courier' : 'helvetica', idx === 0 || idx === 3 ? 'bold' : 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(idx === 3 ? 3 : 24, idx === 3 ? 105 : 34, idx === 3 ? 161 : 47);
    doc.text(pdfSafe(c.text), ix + 5.1, cy);
    if (idx === 3) {
      doc.link(ix, cy - 3.2, 42, 4.8, { url: PORTFOLIO_URL });
    }
  });

  // Circular Social Channels Row
  const socY = oy + 43.8;
  doc.addImage(icons.li, 'PNG', ix, socY, 3.4, 3.4);
  doc.addImage(icons.yt, 'PNG', ix + 4.1, socY, 3.4, 3.4);
  doc.addImage(icons.fb, 'PNG', ix + 8.2, socY, 3.4, 3.4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.0);
  doc.setTextColor(51, 65, 85);
  doc.text('Atsama Deric', ix + 13.0, socY + 2.4);

  // Right Side: Real Scannable High-Contrast QR Code Inside Floating Curved-Cap Card
  const qrBoxW = 22.6;
  const qrX = ox + 58.2;
  const qrY = oy + 10.5;
  const qrSize = 19.6;

  doc.setFillColor(255, 255, 255);
  doc.rect(qrX + (qrBoxW - qrSize) / 2, qrY + 3.0, qrSize, qrSize, 'F');
  doc.addImage(
    qrDataUrl,
    'PNG',
    qrX + (qrBoxW - qrSize) / 2,
    qrY + 3.0,
    qrSize,
    qrSize
  );
  doc.link(qrX, qrY, qrBoxW, 30.5, { url: PORTFOLIO_URL });

  doc.setFont('courier', 'bold');
  doc.setFontSize(5.2);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(isFr ? 'SCANNER PORTFOLIO' : 'SCAN PORTFOLIO'),
    qrX + qrBoxW / 2,
    qrY + 25.8,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(4.6);
  doc.setTextColor(100, 116, 139);
  doc.text('atsama-dr.vercel.app', qrX + qrBoxW / 2, qrY + 28.6, { align: 'center' });
}

function drawCropMarks(doc: jsPDF, x: number, y: number, w: number, h: number) {
  const gap = 1.5;
  const len = 3.5;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.2);

  // Top-left
  doc.line(x - gap - len, y, x - gap, y);
  doc.line(x, y - gap - len, x, y - gap);
  // Top-right
  doc.line(x + w + gap, y, x + w + gap + len, y);
  doc.line(x + w, y - gap - len, x + w, y - gap);
  // Bottom-left
  doc.line(x - gap - len, y + h, x - gap, y + h);
  doc.line(x, y + h + gap, x, y + h + gap + len);
  // Bottom-right
  doc.line(x + w + gap, y + h, x + w + gap + len, y + h);
  doc.line(x + w, y + h + gap, x + w, y + h + gap + len);
}

/**
 * Generates a print-ready Business / Visit Card PDF with exact standard ISO dimensions (85 mm x 55 mm):
 * - Page 1: Exact 85 x 55 mm Front Card (flowing organic waves, logo badge, curved accents)
 * - Page 2: Exact 85 x 55 mm Back Card (flowing S-curve ribbon, circular icons, scannable QR)
 * - Page 3: Ready-to-Cut A4 Print Sheet (4 Front + 4 Back at 85 x 55 mm each with trim crop marks)
 */
export async function generateVisitCardPdf(lang: Language): Promise<void> {
  const isFr = lang === 'fr';
  const cardW = 85;
  const cardH = 55;

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [cardW, cardH],
  });

  const [logoImg, qrDataUrl] = await Promise.all([
    loadLogoExact(BUSINESS_PLAN_ASSETS.logo),
    generateQrDataUrl(PORTFOLIO_URL, '#000000', '#FFFFFF', 592),
  ]);

  const frontBg = renderFrontArtwork();
  const backBg = renderBackArtwork();

  const icons = {
    phone: renderCardIcon('phone'),
    pin: renderCardIcon('pin'),
    mail: renderCardIcon('mail'),
    globe: renderCardIcon('globe'),
    li: renderCardIcon('linkedin'),
    yt: renderCardIcon('youtube'),
    fb: renderCardIcon('facebook'),
  };

  // Page 1: Exact Standard 85 x 55 mm Front
  drawFrontCard(doc, 0, 0, cardW, cardH, isFr, frontBg, logoImg);

  // Page 2: Exact Standard 85 x 55 mm Back
  doc.addPage([cardW, cardH], 'landscape');
  drawBackCard(doc, 0, 0, cardW, cardH, isFr, backBg, qrDataUrl, icons);

  // Page 3: A4 Print Cutting Sheet (2 columns x 4 rows = 8 cards @ 85 x 55 mm with crop marks)
  doc.addPage('a4', 'portrait');
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, 297, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(24, 34, 47);
  doc.text(
    pdfSafe(
      isFr
        ? 'PLANCHE D\'IMPRESSION A4 — CARTES DE VISITE FORMAT STANDARD (85 mm x 55 mm)'
        : 'A4 PRINT CUTTING SHEET — STANDARD VISIT CARDS (85 mm x 55 mm)'
    ),
    105,
    13,
    { align: 'center' }
  );

  const colGap = 12;
  const rowGap = 7;
  const startX = (210 - (cardW * 2 + colGap)) / 2; // 14mm margin left & right
  const startY = 22;

  for (let row = 0; row < 4; row++) {
    const cy = startY + row * (cardH + rowGap);
    const fx = startX;
    const bx = startX + cardW + colGap;

    drawFrontCard(doc, fx, cy, cardW, cardH, isFr, frontBg, logoImg);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.15);
    doc.rect(fx, cy, cardW, cardH, 'S');
    drawCropMarks(doc, fx, cy, cardW, cardH);

    drawBackCard(doc, bx, cy, cardW, cardH, isFr, backBg, qrDataUrl, icons);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.15);
    doc.rect(bx, cy, cardW, cardH, 'S');
    drawCropMarks(doc, bx, cy, cardW, cardH);
  }

  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(
    pdfSafe(
      isFr
        ? 'Format ISO standard : 85 x 55 mm | Pages 1-2 : Fichier presse 85 x 55 mm | Page 3 : Planche A4 avec traits de coupe'
        : 'ISO Standard Size: 85 x 55 mm | Pages 1-2: Press-ready 85 x 55 mm | Page 3: A4 sheet with trim crop marks'
    ),
    105,
    285,
    { align: 'center' }
  );

  const filename = isFr
    ? 'Atsama-Dev-Carte-Visite-85x55mm-FR.pdf'
    : 'Atsama-Dev-Visit-Card-85x55mm-EN.pdf';
  doc.save(filename);
}
