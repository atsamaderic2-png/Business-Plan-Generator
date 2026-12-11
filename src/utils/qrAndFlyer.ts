import QRCode from 'qrcode';
import { Language } from '../types/businessPlan';

export const PORTFOLIO_URL = 'https://atsama-dr.vercel.app/#work';
export const WHATSAPP_DISPLAY = '+237 678 07 05 24';

const QR_QUIET_MODULES = 4;

/**
 * Generates a pixel-locked, zero-blur PNG data URL for any URL with an ISO 4-module
 * pure quiet zone so mobile camera & QR reader apps lock onto it instantaneously.
 */
export async function generateQrDataUrl(
  url: string = PORTFOLIO_URL,
  dark = '#000000',
  light = '#FFFFFF',
  minWidth = 592
): Promise<string> {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const count = qr.modules.size;
  const totalModules = count + QR_QUIET_MODULES * 2;
  const cellPx = Math.max(4, Math.ceil(minWidth / totalModules));
  const canvasSize = totalModules * cellPx;

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return QRCode.toDataURL(url, {
      width: minWidth,
      margin: QR_QUIET_MODULES,
      errorCorrectionLevel: 'M',
      color: { dark, light },
    });
  }

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = dark;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        ctx.fillRect(
          (col + QR_QUIET_MODULES) * cellPx,
          (row + QR_QUIET_MODULES) * cellPx,
          cellPx,
          cellPx
        );
      }
    }
  }

  return canvas.toDataURL('image/png');
}

/**
 * Draws a razor-sharp pixel-aligned QR matrix directly onto a target Canvas
 * with exact integer module size and full 4-module quiet zone.
 */
function drawCrispQrDirect(
  ctx: CanvasRenderingContext2D,
  url: string,
  x: number,
  y: number,
  modulePx: number,
  dark = '#000000',
  light = '#FFFFFF'
): number {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const count = qr.modules.size;
  const total = count + QR_QUIET_MODULES * 2;
  const sizePx = total * modulePx;

  const ox = Math.round(x);
  const oy = Math.round(y);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = light;
  ctx.fillRect(ox, oy, sizePx, sizePx);

  ctx.fillStyle = dark;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.modules.get(r, c)) {
        ctx.fillRect(
          ox + (c + QR_QUIET_MODULES) * modulePx,
          oy + (r + QR_QUIET_MODULES) * modulePx,
          modulePx,
          modulePx
        );
      }
    }
  }
  ctx.restore();
  return sizePx;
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

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWhatsAppIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.48;

  // Outer WhatsApp green circle + chat bubble tail
  ctx.fillStyle = '#25D366';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.65, Math.PI * 0.45, false);
  ctx.lineTo(x + size * 0.08, y + size * 0.92);
  ctx.closePath();
  ctx.fill();

  // Subtle white ring
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2, size * 0.065);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, Math.PI * 0.67, Math.PI * 0.43, false);
  ctx.lineTo(x + size * 0.14, y + size * 0.86);
  ctx.closePath();
  ctx.stroke();

  // Crisp white phone receiver silhouette inside
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.34, y + size * 0.30);
  ctx.quadraticCurveTo(x + size * 0.30, y + size * 0.46, x + size * 0.44, y + size * 0.60);
  ctx.quadraticCurveTo(x + size * 0.56, y + size * 0.72, x + size * 0.69, y + size * 0.68);
  ctx.quadraticCurveTo(x + size * 0.73, y + size * 0.66, x + size * 0.72, y + size * 0.60);
  ctx.lineTo(x + size * 0.63, y + size * 0.55);
  ctx.quadraticCurveTo(x + size * 0.60, y + size * 0.54, x + size * 0.56, y + size * 0.58);
  ctx.quadraticCurveTo(x + size * 0.48, y + size * 0.54, x + size * 0.44, y + size * 0.45);
  ctx.quadraticCurveTo(x + size * 0.47, y + size * 0.41, x + size * 0.46, y + size * 0.37);
  ctx.lineTo(x + size * 0.41, y + size * 0.29);
  ctx.quadraticCurveTo(x + size * 0.37, y + size * 0.27, x + size * 0.34, y + size * 0.30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLinkedInIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  roundRectPath(ctx, x, y, size, size, size * 0.22);
  ctx.fillStyle = '#0A66C2';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(size * 0.58)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('in', x + size / 2, y + size * 0.54);
  ctx.restore();
}

function drawFacebookIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.fillStyle = '#1877F2';
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size * 0.49, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.round(size * 0.76)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('f', x + size * 0.52, y + size * 0.56);
  ctx.restore();
}

function drawEmailIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  roundRectPath(ctx, x, y + size * 0.14, size, size * 0.72, size * 0.14);
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = Math.max(2, size * 0.085);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + size * 0.08, y + size * 0.22);
  ctx.lineTo(x + size * 0.5, y + size * 0.56);
  ctx.lineTo(x + size * 0.92, y + size * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawGlobeIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  const cx = x + size / 2;
  const cy = y + size / 2;
  const r = size * 0.44;
  ctx.strokeStyle = '#6EE7B7';
  ctx.lineWidth = Math.max(2, size * 0.085);

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.46, r, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.restore();
}

/**
 * Generates an executive, non-rectangular 1200x1600 (or A4 1200x1697) promotional flyer on Canvas
 * with curved waves, circular medallions, WhatsApp/Facebook/LinkedIn badges, official brand logo,
 * studio stamp, and a pixel-locked scannable QR code.
 */
export async function renderPromotionalFlyerDataUrl(
  lang: Language,
  logoSrc: string,
  stampSrc: string,
  format: 'poster' | 'a4' = 'poster'
): Promise<string> {
  const isFr = lang === 'fr';
  const w = 1200;
  const h = format === 'a4' ? 1697 : 1600;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const [logoImg, stampImg] = await Promise.all([
    loadRawImage(logoSrc),
    loadRawImage(stampSrc),
  ]);

  // Warm archival paper base
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative circular geometry in background
  ctx.fillStyle = '#F2EFE6';
  ctx.beginPath();
  ctx.arc(1100, 950, 290, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EAF4FA';
  ctx.beginPath();
  ctx.arc(110, 1180, 210, 0, Math.PI * 2);
  ctx.fill();

  // Top Curved Navy Header Wave
  ctx.fillStyle = '#18222F';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, 430);
  ctx.bezierCurveTo(w * 0.72, 515, w * 0.35, 360, 0, 470);
  ctx.closePath();
  ctx.fill();

  // Secondary Sky-Blue Accent Curve underneath
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 482);
  ctx.bezierCurveTo(w * 0.35, 372, w * 0.72, 527, w, 442);
  ctx.stroke();

  // Decorative sky circle in header top-right
  ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.beginPath();
  ctx.arc(1060, 110, 175, 0, Math.PI * 2);
  ctx.fill();

  // Official AtsamaDr Logo Plate (soft rounded white card)
  roundRectPath(ctx, 72, 56, 250, 112, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  if (logoImg) {
    const pad = 16;
    const maxLw = 250 - pad * 2;
    const maxLh = 112 - pad * 2;
    const r = logoImg.naturalWidth / logoImg.naturalHeight;
    let dw = maxLw;
    let dh = dw / r;
    if (dh > maxLh) {
      dh = maxLh;
      dw = dh * r;
    }
    ctx.drawImage(logoImg, 72 + (250 - dw) / 2, 56 + (112 - dh) / 2, dw, dh);
  }

  // Top-right tag & tagline
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    isFr ? 'YASSA · DOUALA · CAMEROUN' : 'YASSA · DOUALA · CAMEROON',
    w - 72,
    92
  );

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 22px monospace';
  ctx.fillText('ATSAMA DEV STUDIO', w - 72, 130);

  // Main Headline inside Header Wave
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(
    isFr ? 'ATTIRER  ·  VENDRE  ·  GÉRER' : 'ATTRACT  ·  SELL  ·  MANAGE',
    72,
    228
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 58px Georgia, serif';
  const heroTitle = isFr
    ? 'Donnez à Votre Entreprise une Image & Des Outils de Niveau Pro'
    : 'Give Your Business a Credible Brand & Software That Sells';
  const hLines = wrapCanvasText(ctx, heroTitle, w - 150);
  hLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 72, 294 + idx * 66);
  });

  // 3 Stacked/Architectural Service Cards with Circular Medallions
  const pillars = isFr
    ? [
        {
          num: '01',
          color: '#0369A1',
          bg: '#F0F8FC',
          title: 'Design Graphique & Identité',
          price: 'Dès 5 000 FCFA',
          detail:
            'Logos professionnels (48h), flyers WhatsApp percutants, cartes de visite CMJN et packs complets d’image de marque.',
        },
        {
          num: '02',
          color: '#18222F',
          bg: '#FFFFFF',
          title: 'Sites Web & E-Commerce MoMo',
          price: 'Dès 50 000 FCFA',
          detail:
            'Sites vitrines en 24h, plateformes d’entreprise et boutiques en ligne connectées à MTN MoMo & Orange Money.',
        },
        {
          num: '03',
          color: '#0369A1',
          bg: '#FFFFFF',
          title: 'Applications Mobiles & Logiciels',
          price: 'Dès 300 000 FCFA',
          detail:
            'Applications Android de gestion commerciale (stocks, reçus QR, réservations) et portails métier sur mesure.',
        },
      ]
    : [
        {
          num: '01',
          color: '#0369A1',
          bg: '#F0F8FC',
          title: 'Graphic Design & Brand Identity',
          price: 'From 5,000 FCFA',
          detail:
            'Custom logos in 48h, scroll-stopping WhatsApp flyers, CMYK business cards, and cohesive brand identity packs.',
        },
        {
          num: '02',
          color: '#18222F',
          bg: '#FFFFFF',
          title: 'Websites & MoMo E-Commerce',
          price: 'From 50,000 FCFA',
          detail:
            '24h starter websites, responsive corporate platforms, and online stores wired directly to MTN MoMo & Orange Money.',
        },
        {
          num: '03',
          color: '#0369A1',
          bg: '#FFFFFF',
          title: 'Mobile Apps & Custom Software',
          price: 'From 300,000 FCFA',
          detail:
            'Pocket-ready Android apps for inventory, pharmacy & hotel bookings, plus custom bilingual billing & admin systems.',
        },
      ];

  let cy = 532;
  const cardW = w - 144;
  const cardH = 208;
  pillars.forEach((p, idx) => {
    const offset = idx === 1 ? 18 : 0;
    const cx = 72 + offset;
    const cw = cardW - 18;

    // Soft drop shadow
    roundRectPath(ctx, cx + 6, cy + 8, cw, cardH, 28);
    ctx.fillStyle = 'rgba(24, 34, 47, 0.06)';
    ctx.fill();

    // Card fill
    roundRectPath(ctx, cx, cy, cw, cardH, 28);
    ctx.fillStyle = p.bg;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#0369A1' : '#D5CEC0';
    ctx.lineWidth = idx === 0 ? 3 : 2;
    ctx.stroke();

    // Circular number medallion
    ctx.beginPath();
    ctx.arc(cx + 68, cy + 104, 40, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(p.num, cx + 68, cy + 114);

    // Title & Price row
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(p.title, cx + 132, cy + 68);

    // Price badge
    roundRectPath(ctx, cx + cw - 270, cy + 32, 240, 48, 24);
    ctx.fillStyle = idx === 1 ? '#0369A1' : '#18222F';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 23px monospace';
    ctx.fillText(p.price, cx + cw - 150, cy + 64);

    // Body copy
    ctx.textAlign = 'left';
    ctx.fillStyle = '#334155';
    ctx.font = '25px sans-serif';
    const dLines = wrapCanvasText(ctx, p.detail, cw - 165);
    dLines.slice(0, 3).forEach((dl, li) => {
      ctx.fillText(dl, cx + 132, cy + 118 + li * 34);
    });

    cy += cardH + 26;
  });

  // Trust Guarantee Ribbon Strip
  const dy = format === 'a4' ? 50 : 0;
  roundRectPath(ctx, 72, 1236 + Math.round(dy * 0.45), w - 144, 70, 35);
  ctx.fillStyle = '#E8F4FA';
  ctx.fill();
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    isFr
      ? 'PAIEMENT MTN MoMo & ORANGE MONEY  ·  INTERVENTIONS À DOUALA  ·  SAV WHATSAPP LE JOUR MÊME'
      : 'MTN MoMo & ORANGE MONEY ACCEPTED  ·  ON-SITE DOUALA VISITS  ·  SAME-DAY WHATSAPP CARE',
    w / 2,
    1279 + Math.round(dy * 0.45)
  );

  // Bottom Contact & Dynamic QR Dock
  const fy = 1338 + dy;
  ctx.fillStyle = '#18222F';
  ctx.beginPath();
  ctx.moveTo(0, fy);
  ctx.bezierCurveTo(w * 0.35, fy - 35, w * 0.7, fy + 20, w, fy - 20);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Official Round Studio Stamp accent in dark footer
  if (stampImg) {
    ctx.save();
    ctx.globalAlpha = 0.20;
    ctx.drawImage(stampImg, 645, fy + 38, 175, 152);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 21px monospace';
  ctx.fillText(
    isFr ? 'CONTACTEZ ATSAMA OWONA JULES DERIC' : 'CONTACT ATSAMA OWONA JULES DERIC',
    72,
    fy + 42
  );

  // Row 1: Prominent WhatsApp Icon + Number
  drawWhatsAppIcon(ctx, 72, fy + 58, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(WHATSAPP_DISPLAY, 128, fy + 92);

  // Row 2: Email Icon + Address & Douala Location
  drawEmailIcon(ctx, 74, fy + 114, 28);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '23px sans-serif';
  ctx.fillText(
    isFr
      ? 'atsamaderic2@gmail.com  ·  Yassa, Douala, Cameroun'
      : 'atsamaderic2@gmail.com  ·  Yassa, Douala, Cameroon',
    114,
    fy + 136
  );

  // Row 3: Facebook & LinkedIn Official Brand Icons + Account Handle
  drawLinkedInIcon(ctx, 72, fy + 158, 32);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('LinkedIn', 114, fy + 182);

  drawFacebookIcon(ctx, 234, fy + 158, 32);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('Facebook', 276, fy + 182);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('·  Atsama Deric', 394, fy + 182);

  // Row 4: Globe Icon + Live Portfolio URL
  drawGlobeIcon(ctx, 74, fy + 202, 28);
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(PORTFOLIO_URL, 114, fy + 224);

  // Crisp White QR Card Dock on Bottom Right (strict integer 5x5 pixel modules + 4-module quiet zone)
  const qrModulePx = 5; // 37 modules * 5 = 185x185 exact pixels!
  const qrSizePx = 37 * qrModulePx; // 185 px (includes 20px pure white quiet zone around grid)
  const qrBoxW = 224;
  const qrBoxH = 232;
  const qrBoxX = w - qrBoxW - 64;
  const qrBoxY = fy + 10;

  roundRectPath(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  const qrDrawX = qrBoxX + Math.floor((qrBoxW - qrSizePx) / 2);
  const qrDrawY = qrBoxY + 10;
  drawCrispQrDirect(ctx, PORTFOLIO_URL, qrDrawX, qrDrawY, qrModulePx, '#000000', '#FFFFFF');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(
    isFr ? 'SCANNER PORTFOLIO' : 'SCAN PORTFOLIO',
    qrBoxX + qrBoxW / 2,
    qrDrawY + qrSizePx + 22
  );

  return canvas.toDataURL('image/png');
}
