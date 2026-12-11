import QRCode from 'qrcode';
import { Language } from '../types/businessPlan';

export const PORTFOLIO_URL = 'https://atsama-dr.vercel.app/#work';
export const WHATSAPP_DISPLAY = '+237 678 07 05 24';

export async function generateQrDataUrl(
  url: string = PORTFOLIO_URL,
  dark = '#000000',
  light = '#FFFFFF',
  width = 512
): Promise<string> {
  return QRCode.toDataURL(url, {
    width,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark,
      light,
    },
  });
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

/**
 * Generates an executive, non-rectangular 1200x1600 promotional flyer on Canvas
 * with curved waves, circular service badges, official brand logo, stamp & scannable QR.
 */
export async function renderPromotionalFlyerDataUrl(
  lang: Language,
  logoSrc: string,
  stampSrc: string
): Promise<string> {
  const isFr = lang === 'fr';
  const w = 1200;
  const h = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const [logoImg, stampImg, qrUrl] = await Promise.all([
    loadRawImage(logoSrc),
    loadRawImage(stampSrc),
    generateQrDataUrl(PORTFOLIO_URL, '#000000', '#FFFFFF', 480),
  ]);
  const qrImg = await loadRawImage(qrUrl);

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
  ctx.fillText('YASSA · DOUALA · CAMEROUN', w - 72, 92);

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
          title: 'Applications Mobiles & École',
          price: 'Dès 300 000 FCFA',
          detail:
            'Applications Android de gestion commerciale et notre Application Scolaire modulaire (élèves, notes & scolarité).',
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
          title: 'Mobile & School Software',
          price: 'From 300,000 FCFA',
          detail:
            'Pocket-ready Android apps for stock, pharmacy & bookings, plus our School App for fees, grades & enrollment.',
        },
      ];

  let cy = 532;
  const cardW = w - 144;
  const cardH = 212;
  pillars.forEach((p, idx) => {
    const offset = idx === 1 ? 18 : 0; // slight architectural stagger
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
    ctx.arc(cx + 68, cy + 106, 40, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(p.num, cx + 68, cy + 116);

    // Title & Price row
    ctx.textAlign = 'left';
    ctx.fillStyle = '#18222F';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(p.title, cx + 132, cy + 68);

    // Price badge (subtle rounded rect)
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

    cy += cardH + 28;
  });

  // Trust Guarantee Ribbon Strip
  roundRectPath(ctx, 72, 1252, w - 144, 72, 36);
  ctx.fillStyle = '#E8F4FA';
  ctx.fill();
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText(
    isFr
      ? 'PAIEMENT MTN MoMo & ORANGE MONEY  ·  DÉPLACÉ À DOUALA  ·  SAV WHATSAPP LE JOUR MÊME'
      : 'MTN MoMo & ORANGE MONEY ACCEPTED  ·  ON-SITE DOUALA VISITS  ·  SAME-DAY WHATSAPP CARE',
    w / 2,
    1297
  );

  // Bottom Contact & Dynamic QR Dock
  ctx.fillStyle = '#18222F';
  ctx.beginPath();
  ctx.moveTo(0, 1365);
  ctx.bezierCurveTo(w * 0.35, 1330, w * 0.7, 1385, w, 1345);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Official Round Studio Stamp accent in dark footer
  if (stampImg) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.drawImage(stampImg, 620, 1390, 175, 152);
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 23px monospace';
  ctx.fillText(
    isFr ? 'CONTACTEZ ATSAMA OWONA JULES DERIC' : 'CONTACT ATSAMA OWONA JULES DERIC',
    72,
    1418
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px monospace';
  ctx.fillText(`WhatsApp : ${WHATSAPP_DISPLAY}`, 72, 1466);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '24px sans-serif';
  ctx.fillText('Email : atsamaderic2@gmail.com  ·  Yassa, Douala', 72, 1506);

  ctx.fillStyle = '#6EE7B7';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('LinkedIn · YouTube · Facebook : Atsama Deric', 72, 1540);

  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 21px monospace';
  ctx.fillText('https://atsama-dr.vercel.app/#work', 72, 1574);

  // Crisp White QR Card Dock on Bottom Right
  roundRectPath(ctx, w - 282, 1372, 210, 206, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  if (qrImg) {
    ctx.drawImage(qrImg, w - 262, 1384, 170, 152);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18222F';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(isFr ? 'SCANNER PORTFOLIO' : 'SCAN PORTFOLIO', w - 177, 1560);

  return canvas.toDataURL('image/jpeg', 0.94);
}
