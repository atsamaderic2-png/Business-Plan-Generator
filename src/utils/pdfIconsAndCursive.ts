export type PdfIconKind =
  | 'linkedin'
  | 'youtube'
  | 'facebook'
  | 'whatsapp'
  | 'web'
  | 'code'
  | 'mobile'
  | 'palette'
  | 'target'
  | 'wallet'
  | 'alert'
  | 'shield'
  | 'lock'
  | 'bolt'
  | 'chart'
  | 'school'
  | 'bag'
  | 'medical'
  | 'utensils'
  | 'building'
  | 'rocket'
  | 'message'
  | 'footprints'
  | 'video'
  | 'handshake'
  | 'search'
  | 'sparkles'
  | 'flag'
  | 'crown'
  | 'wrench'
  | 'layers';

export const SOCIAL_HANDLES = [
  { platform: 'LinkedIn', kind: 'linkedin' as const, handle: 'Atsama Deric', color: '#0A66C2' },
  { platform: 'YouTube', kind: 'youtube' as const, handle: 'Atsama Deric', color: '#DC2626' },
  { platform: 'Facebook', kind: 'facebook' as const, handle: 'Atsama Deric', color: '#1877F2' },
];

function drawBadgeBg(ctx: CanvasRenderingContext2D, s: number, fill: string, shape: 'circle' | 'rounded' = 'circle') {
  ctx.clearRect(0, 0, s, s);
  ctx.fillStyle = fill;
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.46, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const r = s * 0.22;
    const p = s * 0.04;
    const w = s * 0.92;
    ctx.beginPath();
    ctx.moveTo(p + r, p);
    ctx.lineTo(p + w - r, p);
    ctx.quadraticCurveTo(p + w, p, p + w, p + r);
    ctx.lineTo(p + w, p + w - r);
    ctx.quadraticCurveTo(p + w, p + w, p + w - r, p + w);
    ctx.lineTo(p + r, p + w);
    ctx.quadraticCurveTo(p, p + w, p, p + w - r);
    ctx.lineTo(p, p + r);
    ctx.quadraticCurveTo(p, p, p + r, p);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Renders an anti-aliased high-DPI PNG icon badge suitable for embedding crisply in jsPDF.
 */
export function renderPdfIcon(
  kind: PdfIconKind,
  bgColor = '#0369A1',
  fgColor = '#FFFFFF',
  px = 128
): string {
  const canvas = document.createElement('canvas');
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d')!;
  const u = px / 100;

  ctx.strokeStyle = fgColor;
  ctx.fillStyle = fgColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Official brand badges use exact recognizable social shapes
  if (kind === 'linkedin') {
    drawBadgeBg(ctx, px, '#0A66C2', 'rounded');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.round(54 * u)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('in', 50 * u, 53 * u);
    return canvas.toDataURL('image/png');
  }

  if (kind === 'youtube') {
    drawBadgeBg(ctx, px, '#DC2626', 'rounded');
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(39 * u, 31 * u);
    ctx.lineTo(70 * u, 50 * u);
    ctx.lineTo(39 * u, 69 * u);
    ctx.closePath();
    ctx.fill();
    return canvas.toDataURL('image/png');
  }

  if (kind === 'facebook') {
    drawBadgeBg(ctx, px, '#1877F2', 'circle');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.round(68 * u)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('f', 51 * u, 56 * u);
    return canvas.toDataURL('image/png');
  }

  if (kind === 'whatsapp') {
    drawBadgeBg(ctx, px, '#16A34A', 'circle');
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6 * u;
    ctx.beginPath();
    ctx.arc(50 * u, 49 * u, 24 * u, 0.7, Math.PI * 2 + 0.1);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(33 * u, 63 * u);
    ctx.lineTo(27 * u, 74 * u);
    ctx.lineTo(40 * u, 69 * u);
    ctx.closePath();
    ctx.fill();
    return canvas.toDataURL('image/png');
  }

  // General architectural icons inside crisp circle badge
  drawBadgeBg(ctx, px, bgColor, 'circle');
  ctx.strokeStyle = fgColor;
  ctx.fillStyle = fgColor;
  ctx.lineWidth = 6.5 * u;

  switch (kind) {
    case 'code': {
      ctx.beginPath();
      ctx.moveTo(38 * u, 36 * u);
      ctx.lineTo(24 * u, 50 * u);
      ctx.lineTo(38 * u, 64 * u);
      ctx.moveTo(62 * u, 36 * u);
      ctx.lineTo(76 * u, 50 * u);
      ctx.lineTo(62 * u, 64 * u);
      ctx.moveTo(54 * u, 31 * u);
      ctx.lineTo(46 * u, 69 * u);
      ctx.stroke();
      break;
    }
    case 'mobile': {
      ctx.strokeRect(35 * u, 24 * u, 30 * u, 52 * u);
      ctx.beginPath();
      ctx.arc(50 * u, 68 * u, 2.5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'palette': {
      ctx.beginPath();
      ctx.arc(50 * u, 50 * u, 23 * u, 0, Math.PI * 1.65);
      ctx.stroke();
      [
        [40, 41],
        [54, 37],
        [63, 49],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x * u, y * u, 4 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'target': {
      ctx.beginPath();
      ctx.arc(50 * u, 50 * u, 23 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50 * u, 50 * u, 13 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50 * u, 50 * u, 5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wallet': {
      ctx.strokeRect(27 * u, 34 * u, 46 * u, 34 * u);
      ctx.beginPath();
      ctx.moveTo(27 * u, 45 * u);
      ctx.lineTo(73 * u, 45 * u);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(62 * u, 57 * u, 3.5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'alert': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 26 * u);
      ctx.lineTo(74 * u, 69 * u);
      ctx.lineTo(26 * u, 69 * u);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(50 * u, 41 * u);
      ctx.lineTo(50 * u, 55 * u);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50 * u, 62 * u, 2.5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 25 * u);
      ctx.lineTo(71 * u, 34 * u);
      ctx.lineTo(71 * u, 52 * u);
      ctx.quadraticCurveTo(71 * u, 68 * u, 50 * u, 76 * u);
      ctx.quadraticCurveTo(29 * u, 68 * u, 29 * u, 52 * u);
      ctx.lineTo(29 * u, 34 * u);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(41 * u, 51 * u);
      ctx.lineTo(48 * u, 58 * u);
      ctx.lineTo(61 * u, 43 * u);
      ctx.stroke();
      break;
    }
    case 'lock': {
      ctx.strokeRect(33 * u, 46 * u, 34 * u, 26 * u);
      ctx.beginPath();
      ctx.arc(50 * u, 44 * u, 11 * u, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(54 * u, 24 * u);
      ctx.lineTo(34 * u, 52 * u);
      ctx.lineTo(49 * u, 52 * u);
      ctx.lineTo(45 * u, 76 * u);
      ctx.lineTo(67 * u, 46 * u);
      ctx.lineTo(52 * u, 46 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'chart': {
      ctx.beginPath();
      ctx.moveTo(28 * u, 68 * u);
      ctx.lineTo(28 * u, 28 * u);
      ctx.moveTo(28 * u, 68 * u);
      ctx.lineTo(72 * u, 68 * u);
      ctx.moveTo(35 * u, 57 * u);
      ctx.lineTo(48 * u, 45 * u);
      ctx.lineTo(57 * u, 52 * u);
      ctx.lineTo(70 * u, 34 * u);
      ctx.stroke();
      break;
    }
    case 'school': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 30 * u);
      ctx.lineTo(76 * u, 43 * u);
      ctx.lineTo(50 * u, 56 * u);
      ctx.lineTo(24 * u, 43 * u);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(35 * u, 50 * u);
      ctx.lineTo(35 * u, 64 * u);
      ctx.quadraticCurveTo(50 * u, 71 * u, 65 * u, 64 * u);
      ctx.lineTo(65 * u, 50 * u);
      ctx.stroke();
      break;
    }
    case 'bag': {
      ctx.strokeRect(30 * u, 40 * u, 40 * u, 32 * u);
      ctx.beginPath();
      ctx.arc(50 * u, 40 * u, 11 * u, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'medical': {
      ctx.lineWidth = 10 * u;
      ctx.beginPath();
      ctx.moveTo(50 * u, 30 * u);
      ctx.lineTo(50 * u, 70 * u);
      ctx.moveTo(30 * u, 50 * u);
      ctx.lineTo(70 * u, 50 * u);
      ctx.stroke();
      break;
    }
    case 'utensils': {
      ctx.beginPath();
      ctx.moveTo(38 * u, 28 * u);
      ctx.lineTo(38 * u, 72 * u);
      ctx.moveTo(32 * u, 28 * u);
      ctx.lineTo(32 * u, 44 * u);
      ctx.moveTo(44 * u, 28 * u);
      ctx.lineTo(44 * u, 44 * u);
      ctx.moveTo(62 * u, 28 * u);
      ctx.lineTo(62 * u, 72 * u);
      ctx.stroke();
      break;
    }
    case 'building': {
      ctx.strokeRect(32 * u, 26 * u, 36 * u, 48 * u);
      ctx.beginPath();
      ctx.moveTo(44 * u, 38 * u);
      ctx.lineTo(56 * u, 38 * u);
      ctx.moveTo(44 * u, 50 * u);
      ctx.lineTo(56 * u, 50 * u);
      ctx.moveTo(46 * u, 62 * u);
      ctx.lineTo(54 * u, 62 * u);
      ctx.stroke();
      break;
    }
    case 'rocket': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 23 * u);
      ctx.quadraticCurveTo(67 * u, 40 * u, 61 * u, 63 * u);
      ctx.lineTo(39 * u, 63 * u);
      ctx.quadraticCurveTo(33 * u, 40 * u, 50 * u, 23 * u);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50 * u, 45 * u, 4.5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'message': {
      ctx.beginPath();
      ctx.arc(50 * u, 48 * u, 22 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(34 * u, 63 * u);
      ctx.lineTo(27 * u, 74 * u);
      ctx.lineTo(43 * u, 68 * u);
      ctx.stroke();
      break;
    }
    case 'footprints': {
      ctx.beginPath();
      ctx.ellipse(40 * u, 42 * u, 7 * u, 11 * u, -0.15, 0, Math.PI * 2);
      ctx.ellipse(60 * u, 58 * u, 7 * u, 11 * u, 0.15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'video': {
      ctx.strokeRect(25 * u, 35 * u, 34 * u, 30 * u);
      ctx.beginPath();
      ctx.moveTo(59 * u, 44 * u);
      ctx.lineTo(75 * u, 36 * u);
      ctx.lineTo(75 * u, 64 * u);
      ctx.lineTo(59 * u, 56 * u);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'handshake': {
      ctx.beginPath();
      ctx.moveTo(26 * u, 48 * u);
      ctx.lineTo(42 * u, 35 * u);
      ctx.lineTo(58 * u, 50 * u);
      ctx.lineTo(74 * u, 38 * u);
      ctx.moveTo(36 * u, 61 * u);
      ctx.lineTo(49 * u, 48 * u);
      ctx.lineTo(64 * u, 61 * u);
      ctx.stroke();
      break;
    }
    case 'search': {
      ctx.beginPath();
      ctx.arc(44 * u, 44 * u, 16 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(56 * u, 56 * u);
      ctx.lineTo(71 * u, 71 * u);
      ctx.stroke();
      break;
    }
    case 'sparkles': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 24 * u);
      ctx.lineTo(56 * u, 44 * u);
      ctx.lineTo(76 * u, 50 * u);
      ctx.lineTo(56 * u, 56 * u);
      ctx.lineTo(50 * u, 76 * u);
      ctx.lineTo(44 * u, 56 * u);
      ctx.lineTo(24 * u, 50 * u);
      ctx.lineTo(44 * u, 44 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'flag': {
      ctx.beginPath();
      ctx.moveTo(33 * u, 27 * u);
      ctx.lineTo(33 * u, 74 * u);
      ctx.moveTo(33 * u, 29 * u);
      ctx.lineTo(70 * u, 38 * u);
      ctx.lineTo(33 * u, 50 * u);
      ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(26 * u, 65 * u);
      ctx.lineTo(28 * u, 36 * u);
      ctx.lineTo(41 * u, 50 * u);
      ctx.lineTo(50 * u, 31 * u);
      ctx.lineTo(59 * u, 50 * u);
      ctx.lineTo(72 * u, 36 * u);
      ctx.lineTo(74 * u, 65 * u);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'wrench': {
      ctx.beginPath();
      ctx.moveTo(34 * u, 66 * u);
      ctx.lineTo(62 * u, 38 * u);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(63 * u, 37 * u, 11 * u, 0.9, Math.PI * 2 + 0.1);
      ctx.stroke();
      break;
    }
    case 'layers': {
      ctx.beginPath();
      ctx.moveTo(50 * u, 27 * u);
      ctx.lineTo(74 * u, 39 * u);
      ctx.lineTo(50 * u, 51 * u);
      ctx.lineTo(26 * u, 39 * u);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(26 * u, 52 * u);
      ctx.lineTo(50 * u, 64 * u);
      ctx.lineTo(74 * u, 52 * u);
      ctx.moveTo(26 * u, 63 * u);
      ctx.lineTo(50 * u, 75 * u);
      ctx.lineTo(74 * u, 63 * u);
      ctx.stroke();
      break;
    }
    case 'web':
    default: {
      ctx.beginPath();
      ctx.arc(50 * u, 50 * u, 23 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(50 * u, 50 * u, 11 * u, 23 * u, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(27 * u, 50 * u);
      ctx.lineTo(73 * u, 50 * u);
      ctx.stroke();
      break;
    }
  }

  return canvas.toDataURL('image/png');
}

/**
 * Renders flowing handwritten cursive script onto a transparent PNG using loaded Dancing Script font.
 */
export async function renderCursiveScriptImage(
  text: string,
  color = '#0369A1',
  fontSizePx = 46,
  maxWidthMm = 140
): Promise<{ dataUrl: string; wMm: number; hMm: number }> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore if fonts api unavailable
    }
  }

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  const fontSpec = `700 ${fontSizePx}px "Dancing Script", "Brush Script MT", "Segoe Script", cursive`;
  mctx.font = fontSpec;
  const rawW = Math.ceil(mctx.measureText(text).width) + 32;
  const rawH = Math.ceil(fontSizePx * 1.65);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(40, rawW);
  canvas.height = Math.max(24, rawH);
  const ctx = canvas.getContext('2d')!;
  ctx.font = fontSpec;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, 12, rawH / 2);

  // Convert pixels to mm cleanly (~6.8 px per mm high-DPI print resolution)
  const pxPerMm = 7.2;
  let wMm = canvas.width / pxPerMm;
  let hMm = canvas.height / pxPerMm;
  if (wMm > maxWidthMm) {
    const ratio = maxWidthMm / wMm;
    wMm = maxWidthMm;
    hMm *= ratio;
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    wMm,
    hMm,
  };
}
