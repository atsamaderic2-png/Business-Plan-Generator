import { useState } from 'react';
import { Palette, Code2, Smartphone } from 'lucide-react';
import { CapitalItem, CashFlowPoint, Language, RevenueStream } from '../types/businessPlan';

function formatFcfa(value: number): string {
  return value.toLocaleString('en-US').replace(/,/g, ' ') + ' FCFA';
}

const CAPITAL_PALETTE = [
  '#DC2626', // Transport
  '#B91C1C', // Workstation
  '#EF4444', // Marketing
  '#18222F', // Content creation
  '#0369A1', // Internet Connection (1 Year)
  '#0284C7', // Projector
  '#475569', // Executive attire
  '#64748B', // Hosting & tools
];

const REVENUE_PALETTE = ['#18222F', '#0369A1', '#0EA5E9', '#475569'];

export function ThreePillarDiagram({ language }: { language: Language }) {
  const isFr = language === 'fr';
  const nodes = isFr
    ? [
        {
          num: '01',
          Icon: Palette,
          title: 'Design Graphique',
          sub: 'Logo · Flyers · Branding',
          price: '5k – 75k FCFA',
          role: 'Attire le client rapidement',
        },
        {
          num: '02',
          Icon: Code2,
          title: 'Sites & Logiciels Web',
          sub: 'Starter · Business · E-commerce',
          price: '50k – 350k FCFA',
          role: 'Convertit & encaisse via MoMo',
        },
        {
          num: '03',
          Icon: Smartphone,
          title: 'Apps Mobiles & Suivi',
          sub: 'App Scolaire · Android · Maintenance',
          price: '20k – 50k FCFA / mois',
          role: 'Revenus récurrents mensuels',
        },
      ]
    : [
        {
          num: '01',
          Icon: Palette,
          title: 'Graphic Design',
          sub: 'Logos · Flyers · Brand Pack',
          price: '5k – 75k FCFA',
          role: 'Lowest-cost client entry',
        },
        {
          num: '02',
          Icon: Code2,
          title: 'Web & Software',
          sub: 'Starter · Business · E-commerce',
          price: '50k – 350k FCFA',
          role: 'Sells online with MoMo',
        },
        {
          num: '03',
          Icon: Smartphone,
          title: 'Mobile Apps & Retainer',
          sub: 'School App · Android · Support',
          price: '20k – 50k FCFA / mo',
          role: 'Predictable monthly income',
        },
      ];

  return (
    <div className="print-avoid-break relative overflow-hidden rounded-3xl border border-[#DED8CB] bg-white p-6 shadow-xs">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE7DC] pb-3">
        <p className="font-serif text-lg font-semibold text-[#18222F]">
          {isFr ? 'L’Écosystème Intégré Atsama Dev' : 'The Integrated Atsama Dev Flywheel'}
        </p>
        <span className="font-mono text-xs text-[#5C6672]">
          {isFr ? 'Fig. A · Parcours de Valeur Client' : 'Fig. A · Client Value Progression'}
        </span>
      </div>

      {/* Curved SVG Trajectory Overlay (Desktop) */}
      <svg
        viewBox="0 0 900 36"
        className="mb-2 hidden w-full md:block"
        aria-hidden="true"
      >
        <path
          d="M 140 24 Q 290 2, 450 24 Q 610 42, 760 20"
          fill="none"
          stroke="#0369A1"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <circle cx="140" cy="24" r="5" fill="#0369A1" />
        <circle cx="450" cy="24" r="5" fill="#18222F" />
        <circle cx="760" cy="20" r="6" fill="#0EA5E9" />
      </svg>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {nodes.map(({ num, Icon, title, sub, price, role }, idx) => (
          <div
            key={num}
            className={`relative flex flex-col justify-between rounded-2xl border p-5 ${
              idx === 2
                ? 'border-[#0369A1] bg-[#F0F8FC]'
                : 'border-[#E5E0D5] bg-[#FBF9F5]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${
                    idx === 1 ? 'bg-[#18222F]' : 'bg-[#0369A1]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-mono font-semibold text-[#475467] tabular-nums">
                  {price}
                </span>
              </div>
              <h4 className="mt-3 font-serif text-base font-semibold text-[#18222F]">
                {num} · {title}
              </h4>
              <p className="mt-1 text-xs text-[#5C6672]">{sub}</p>
            </div>
            <p className="mt-4 border-t border-[#E5E0D5] pt-2.5 text-xs font-medium text-[#18222F]">
              {role}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CapitalAllocationChart({
  items,
  language,
}: {
  items: CapitalItem[];
  language: Language;
}) {
  const isFr = language === 'fr';
  const totalCapital = items.reduce((s, r) => s + r.cost, 0);
  const maxCost = Math.max(...items.map((i) => i.cost));

  // Build SVG Donut arcs
  const cx = 100;
  const cy = 100;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="print-avoid-break rounded-3xl border border-[#FECACA] bg-white p-6 shadow-xs">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#FEE2E2] pb-3">
        <p className="font-serif text-lg font-semibold text-[#991B1B]">
          {isFr
            ? 'Répartition du Capital & Coûts Initiaux'
            : 'Initial Outlay & Capital Allocation'}
        </p>
        <span className="font-mono text-xs font-semibold text-[#B91C1C]">
          1,430,000 FCFA
        </span>
      </div>

      {/* Circular Donut Summary Visual */}
      <div className="mb-6 flex flex-col items-center gap-4 sm:flex-row">
        <div className="relative h-44 w-44 shrink-0">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={isFr ? 'Donut capital' : 'Capital Donut'}>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#FEE2E2" strokeWidth="22" />
            {items.map((row, idx) => {
              const frac = row.cost / totalCapital;
              const segLen = frac * circumference;
              const offset = -cumulative * circumference;
              cumulative += frac;
              return (
                <circle
                  key={row.item}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={CAPITAL_PALETTE[idx % CAPITAL_PALETTE.length]}
                  strokeWidth="22"
                  strokeDasharray={`${segLen - 2} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
              {isFr ? 'Capital' : 'Outlay'}
            </span>
            <span className="font-mono text-sm font-bold text-[#18222F]">1.43M</span>
            <span className="text-[10px] text-[#64748B]">FCFA</span>
          </div>
        </div>

        <div className="flex-1 space-y-2.5 w-full">
          {items.map((row, idx) => {
            const widthPct = Math.round((row.cost / maxCost) * 100);
            const barColor = CAPITAL_PALETTE[idx % CAPITAL_PALETTE.length];
            return (
              <div key={row.item} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="flex items-center gap-1.5 font-medium text-[#18222F]">
                    <span
                      className="inline-block h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: barColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{row.item}</span>
                  </span>
                  <span className="font-mono font-semibold text-[#B91C1C] tabular-nums shrink-0">
                    {row.costLabel}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#FEF2F2]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function RevenueAndProfitChart({
  streams,
  language,
}: {
  streams: RevenueStream[];
  language: Language;
}) {
  const isFr = language === 'fr';
  const totalRev = streams.reduce((s, r) => s + r.amount, 0);
  const cx = 80;
  const cy = 80;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="print-avoid-break rounded-3xl border border-[#DED8CB] bg-white p-6 shadow-xs">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE7DC] pb-3">
        <p className="font-serif text-lg font-semibold text-[#18222F]">
          {isFr ? 'Structure du Revenu & Rentabilité An 1' : 'Year 1 Revenue Mix & Cost vs. Profit'}
        </p>
        <span className="font-mono text-xs text-[#5C6672]">
          {isFr
            ? 'Fig. C · 2,03M Coûts vs 5,75M Revenus · 3,72M Net'
            : 'Fig. C · 2.03M Cost vs 5.75M Revenue · 3.72M Net'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left: SVG Donut + Rounded Bars */}
        <div className="flex flex-col justify-between gap-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
            {isFr ? 'Sources de Chiffre d’Affaires (5 750 000 FCFA)' : 'Revenue Composition (5,750,000 FCFA)'}
          </p>

          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label={isFr ? 'Répartition des revenus' : 'Revenue Mix'}>
                <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#F1EDE4" strokeWidth="18" />
                {streams.map((s, i) => {
                  const frac = s.amount / totalRev;
                  const segLen = frac * circumference;
                  const offset = -cumulative * circumference;
                  cumulative += frac;
                  return (
                    <circle
                      key={s.label}
                      cx={cx}
                      cy={cy}
                      r={radius}
                      fill="none"
                      stroke={REVENUE_PALETTE[i % REVENUE_PALETTE.length]}
                      strokeWidth="18"
                      strokeDasharray={`${segLen - 2} ${circumference}`}
                      strokeDashoffset={offset}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-[#5C6672]">
                  {isFr ? 'Total An 1' : 'Year 1'}
                </span>
                <span className="font-mono text-sm font-bold text-[#18222F]">5.75M</span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {streams.map((s, i) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-[#18222F]">{s.label}</span>
                    <span className="font-mono text-[#18222F] tabular-nums shrink-0">
                      {s.sharePercent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1EDE4]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${s.sharePercent}%`,
                        backgroundColor: REVENUE_PALETTE[i % REVENUE_PALETTE.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cost of Production (RED) vs Revenue vs Net Profit Gradient Bar Visual */}
        <div className="flex flex-col justify-between border-t border-[#ECE7DC] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
            {isFr
              ? 'Coût de Production (Rouge) vs Revenus & Bénéfice Net'
              : 'Cost of Production (Red) vs. Revenue & Net Profit'}
          </p>

          <svg
            viewBox="0 0 420 205"
            className="mt-4 w-full"
            role="img"
            aria-label={isFr ? 'Graphique rentabilité Année 1' : 'Year 1 Profitability Chart'}
          >
            <defs>
              <linearGradient id="costGradRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#B91C1C" />
              </linearGradient>
              <linearGradient id="revGradNavy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#18222F" />
              </linearGradient>
              <linearGradient id="profitGradSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0369A1" />
              </linearGradient>
            </defs>

            {/* Subtle horizontal reference lines */}
            <line x1="20" y1="45" x2="400" y2="45" stroke="#F1EDE4" strokeDasharray="3 3" />
            <line x1="20" y1="100" x2="400" y2="100" stroke="#F1EDE4" strokeDasharray="3 3" />
            <line x1="20" y1="158" x2="400" y2="158" stroke="#CBD5E1" strokeWidth="1.5" />

            {/* Cost of Production / Total Spent: 2.03M in RED */}
            <rect x="44" y="111" width="80" height="47" fill="url(#costGradRed)" rx="12" />
            <text x="84" y="101" textAnchor="middle" className="fill-[#B91C1C] text-[12px] font-bold font-mono">
              2.03M
            </text>
            <text x="84" y="178" textAnchor="middle" className="fill-[#B91C1C] text-[11px] font-semibold">
              {isFr ? 'Coût Production' : 'Production Cost'}
            </text>

            {/* Total Gained: 5.75M */}
            <rect x="170" y="24" width="80" height="134" fill="url(#revGradNavy)" rx="12" />
            <text x="210" y="15" textAnchor="middle" className="fill-[#18222F] text-[12px] font-bold font-mono">
              5.75M
            </text>
            <text x="210" y="178" textAnchor="middle" className="fill-[#334155] text-[11px] font-medium">
              {isFr ? 'Revenus Totaux' : 'Total Revenue'}
            </text>

            {/* Net Profit: 3.72M */}
            <rect x="296" y="71" width="80" height="87" fill="url(#profitGradSky)" rx="12" />
            <text x="336" y="61" textAnchor="middle" className="fill-[#0369A1] text-[12px] font-bold font-mono">
              3.72M
            </text>
            <text x="336" y="178" textAnchor="middle" className="fill-[#0369A1] text-[11px] font-semibold">
              {isFr ? 'Bénéfice Net' : 'Net Profit'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Converts array of { x, y } into a smooth SVG Catmull-Rom cubic Bezier path
 */
function smoothSplinePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function CashFlowChart({
  data,
  title,
  subtitle,
  language,
}: {
  data: CashFlowPoint[];
  title: string;
  subtitle: string;
  language: Language;
}) {
  const isFr = language === 'fr';
  const [selectedIndex, setSelectedIndex] = useState<number>(11);

  const pointsWithCum = data.reduce<Array<CashFlowPoint & { cumulative: number }>>((acc, pt) => {
    const prevCum = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
    acc.push({ ...pt, cumulative: prevCum + pt.netMonthly });
    return acc;
  }, []);

  const active = pointsWithCum[selectedIndex] ?? pointsWithCum[pointsWithCum.length - 1];

  const width = 760;
  const height = 290;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 30;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minVal = -600000;
  const maxVal = 3950000;
  const yScale = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal);
    return padTop + plotH - ratio * plotH;
  };
  const zeroY = yScale(0);
  const colStep = plotW / pointsWithCum.length;

  const cumCoords = pointsWithCum.map((pt, i) => ({
    x: padLeft + i * colStep + colStep / 2,
    y: yScale(pt.cumulative),
  }));
  const expCoords = pointsWithCum.map((pt, i) => ({
    x: padLeft + i * colStep + colStep / 2,
    y: yScale(pt.expenses),
  }));

  const splinePath = smoothSplinePath(cumCoords);
  const areaPath =
    cumCoords.length > 0
      ? `${splinePath} L ${cumCoords[cumCoords.length - 1].x.toFixed(1)} ${zeroY.toFixed(1)} L ${cumCoords[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`
      : '';
  const expSplinePath = smoothSplinePath(expCoords);

  const gridValues = [0, 1000000, 2000000, 3000000, 3720000];

  return (
    <div className="print-avoid-break rounded-3xl border border-[#DED8CB] bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE7DC] pb-4">
        <div>
          <p className="font-serif text-lg font-semibold text-[#18222F]">{title}</p>
          <p className="mt-1 text-xs text-[#5C6672]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#475467]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#18222F]" aria-hidden="true" />
            <span>{isFr ? 'Net Mensuel' : 'Monthly Net'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
            <span className="text-[#B91C1C] font-medium">{isFr ? 'Coûts / Sorties' : 'Monthly Cost'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 rounded-full bg-[#0369A1]" aria-hidden="true" />
            <span className="font-medium text-[#0369A1]">{isFr ? 'Courbe Cumulée' : 'Cumulative Curve'}</span>
          </span>
        </div>
      </div>

      {/* Interactive Month Inspector Strip */}
      <div className="mb-5 grid grid-cols-2 gap-4 rounded-2xl border border-[#ECE7DC] bg-[#FBF9F5] p-4 sm:grid-cols-5">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">{active.month}</p>
          <p className="mt-0.5 text-xs font-medium text-[#18222F]">{active.note}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">
            {isFr ? 'Revenus' : 'Revenue'}
          </p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-[#18222F] tabular-nums">
            {formatFcfa(active.revenue)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#B91C1C]">
            {isFr ? 'Coûts / Charges' : 'Production Cost'}
          </p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-[#DC2626] tabular-nums">
            {formatFcfa(active.expenses)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">
            {isFr ? 'Net Mensuel' : 'Monthly Net'}
          </p>
          <p
            className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
              active.netMonthly >= 0 ? 'text-[#0369A1]' : 'text-[#DC2626]'
            }`}
          >
            {active.netMonthly >= 0 ? '+' : ''}
            {formatFcfa(active.netMonthly)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">
            {isFr ? 'Cumul Net' : 'Cumulative'}
          </p>
          <p
            className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
              active.cumulative >= 0 ? 'text-[#18222F]' : 'text-[#DC2626]'
            }`}
          >
            {active.cumulative >= 0 ? '+' : ''}
            {formatFcfa(active.cumulative)}
          </p>
        </div>
      </div>

      {/* Smooth Curved Spline + Bar Chart */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[640px] w-full"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id="cumAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369A1" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0369A1" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridValues.map((val) => {
            const y = yScale(val);
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={val === 0 ? '#98A2B3' : '#ECE7DC'}
                  strokeWidth={val === 0 ? 1.4 : 1}
                  strokeDasharray={val === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#667085] font-mono text-[10px]"
                >
                  {val === 0 ? '0' : `${(val / 1000000).toFixed(1)}M`}
                </text>
              </g>
            );
          })}

          {/* Smooth Translucent Cumulative Area */}
          {areaPath && <path d={areaPath} fill="url(#cumAreaGrad)" />}

          {/* Monthly Net Bars (Rounded Pill Corners) */}
          {pointsWithCum.map((pt, i) => {
            const centerX = padLeft + i * colStep + colStep / 2;
            const barW = colStep * 0.44;
            const x = centerX - barW / 2;
            const yVal = yScale(pt.netMonthly);
            const barY = pt.netMonthly >= 0 ? yVal : zeroY;
            const barH = Math.max(Math.abs(yVal - zeroY), 4);
            const isSelected = i === selectedIndex;

            return (
              <g
                key={pt.shortLabel}
                className="cursor-pointer"
                onClick={() => setSelectedIndex(i)}
                onMouseEnter={() => setSelectedIndex(i)}
              >
                <rect
                  x={padLeft + i * colStep}
                  y={padTop}
                  width={colStep}
                  height={plotH}
                  rx="8"
                  fill={isSelected ? 'rgba(3, 105, 161, 0.06)' : 'transparent'}
                />
                <rect
                  x={x}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx="6"
                  fill={pt.netMonthly < 0 ? '#DC2626' : isSelected ? '#0369A1' : '#18222F'}
                  opacity={isSelected ? 1 : 0.88}
                />
                <text
                  x={centerX}
                  y={height - 14}
                  textAnchor="middle"
                  className={`font-mono text-[10px] ${
                    isSelected ? 'fill-[#0369A1] font-semibold' : 'fill-[#5C6672]'
                  }`}
                >
                  {pt.shortLabel}
                </text>
              </g>
            );
          })}

          {/* Smooth Red Cost Curve */}
          <path
            d={expSplinePath}
            fill="none"
            stroke="#DC2626"
            strokeWidth="2"
            strokeDasharray="5 4"
            opacity="0.85"
          />

          {/* Smooth Cumulative Net Spline Curve */}
          <path
            d={splinePath}
            fill="none"
            stroke="#0369A1"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Cumulative Curve Circular Nodes */}
          {cumCoords.map((pt, i) => {
            const isSelected = i === selectedIndex;
            return (
              <circle
                key={`dot-${i}`}
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 5.5 : 3.5}
                fill={isSelected ? '#FFFFFF' : '#0369A1'}
                stroke="#0369A1"
                strokeWidth={isSelected ? 2.5 : 1.5}
                className="cursor-pointer"
                onClick={() => setSelectedIndex(i)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
