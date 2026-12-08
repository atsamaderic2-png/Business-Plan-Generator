import { useState } from 'react';
import { CapitalItem, CashFlowPoint, Language, RevenueStream } from '../types/businessPlan';

function formatFcfa(value: number): string {
  return value.toLocaleString('en-US').replace(/,/g, ' ') + ' FCFA';
}

export function ThreePillarDiagram({ language }: { language: Language }) {
  const isFr = language === 'fr';
  const nodes = isFr
    ? [
        {
          num: '01',
          title: 'Design Graphique',
          sub: 'Logo · Flyers · Branding',
          price: '5k – 75k FCFA',
          role: 'Attire le client rapidement',
        },
        {
          num: '02',
          title: 'Sites & Logiciels Web',
          sub: 'Starter · Business · E-commerce',
          price: '50k – 350k FCFA',
          role: 'Convertit & encaisse via MoMo',
        },
        {
          num: '03',
          title: 'Apps Mobiles & Suivi',
          sub: 'App Scolaire · Android · Maintenance',
          price: '20k – 50k FCFA / mois',
          role: 'Revenus récurrents mensuels',
        },
      ]
    : [
        {
          num: '01',
          title: 'Graphic Design',
          sub: 'Logos · Flyers · Brand Pack',
          price: '5k – 75k FCFA',
          role: 'Lowest-cost client entry',
        },
        {
          num: '02',
          title: 'Web & Software',
          sub: 'Starter · Business · E-commerce',
          price: '50k – 350k FCFA',
          role: 'Sells online with MoMo',
        },
        {
          num: '03',
          title: 'Mobile Apps & Retainer',
          sub: 'School App · Android · Support',
          price: '20k – 50k FCFA / mo',
          role: 'Predictable monthly income',
        },
      ];

  return (
    <div className="print-avoid-break border border-[#E5E0D5] bg-white p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE7DC] pb-3">
        <p className="font-serif text-lg font-semibold text-[#18222F]">
          {isFr ? 'L’Écosystème Intégré Atsama Dev' : 'The Integrated Atsama Dev Flywheel'}
        </p>
        <span className="font-mono text-xs text-[#5C6672]">
          {isFr ? 'Fig. A · Parcours de Valeur Client' : 'Fig. A · Client Value Progression'}
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-3">
        {nodes.map((node, idx) => (
          <div
            key={node.num}
            className={`relative border p-5 ${
              idx === 2
                ? 'border-[#0369A1] bg-[#F0F8FC]'
                : 'border-[#E5E0D5] bg-[#FBF9F5]'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-[#0369A1]">{node.num}</span>
              <span className="font-mono text-[#475467] tabular-nums">{node.price}</span>
            </div>
            <h4 className="mt-2 font-serif text-base font-semibold text-[#18222F]">
              {node.title}
            </h4>
            <p className="mt-1 text-xs text-[#5C6672]">{node.sub}</p>
            <p className="mt-3 border-t border-[#E5E0D5] pt-2.5 text-xs font-medium text-[#18222F]">
              {node.role}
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
  const maxCost = Math.max(...items.map((i) => i.cost));

  return (
    <div className="print-avoid-break border border-[#E5E0D5] bg-white p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE7DC] pb-3">
        <p className="font-serif text-lg font-semibold text-[#18222F]">
          {isFr ? 'Répartition du Capital (1 550 000 FCFA)' : 'Capital Deployment Breakdown (1,550,000 FCFA)'}
        </p>
        <span className="font-mono text-xs text-[#5C6672]">
          {isFr ? 'Fig. B · Chaque franc productif' : 'Fig. B · Asset & Growth Allocation'}
        </span>
      </div>

      <div className="space-y-3.5">
        {items.map((row, idx) => {
          const widthPct = Math.round((row.cost / maxCost) * 100);
          return (
            <div key={row.item} className="space-y-1">
              <div className="flex items-baseline justify-between gap-4 text-xs">
                <span className="font-medium text-[#18222F]">{row.item}</span>
                <span className="font-mono font-semibold text-[#18222F] tabular-nums shrink-0">
                  {row.costLabel}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden bg-[#F1EDE4]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: idx === 0 ? '#0369A1' : idx < 3 ? '#18222F' : '#4B647D',
                  }}
                />
              </div>
            </div>
          );
        })}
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

  return (
    <div className="print-avoid-break border border-[#E5E0D5] bg-white p-6">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE7DC] pb-3">
        <p className="font-serif text-lg font-semibold text-[#18222F]">
          {isFr ? 'Structure du Revenu & Rentabilité An 1' : 'Year 1 Revenue Mix & Spend vs. Gain'}
        </p>
        <span className="font-mono text-xs text-[#5C6672]">
          {isFr ? 'Fig. C · 5,75M Revenus · 3,60M Net' : 'Fig. C · 5.75M Revenue · 3.60M Net'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left: Revenue Streams */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
            {isFr ? 'Sources de Chiffre d’Affaires (5 750 000 FCFA)' : 'Revenue Composition (5,750,000 FCFA)'}
          </p>
          {streams.map((s, i) => (
            <div key={s.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-[#18222F]">{s.label}</span>
                <span className="font-mono text-[#18222F] tabular-nums">
                  {s.amountLabel} ({s.sharePercent}%)
                </span>
              </div>
              <div className="h-3 w-full bg-[#F1EDE4]">
                <div
                  className="h-full"
                  style={{
                    width: `${s.sharePercent}%`,
                    backgroundColor:
                      i === 0 ? '#18222F' : i === 1 ? '#0369A1' : i === 2 ? '#38BDF8' : '#64748B',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Right: Spend vs Gain vs Net Profit SVG Comparison */}
        <div className="flex flex-col justify-between border-t border-[#ECE7DC] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
            {isFr ? 'Comparatif Dépenses / Revenus / Profit Net' : 'Spend vs. Revenue vs. Net Profit'}
          </p>

          <svg
            viewBox="0 0 420 190"
            className="mt-4 w-full"
            role="img"
            aria-label={isFr ? 'Graphique rentabilité Année 1' : 'Year 1 Profitability Chart'}
          >
            {/* Baseline */}
            <line x1="20" y1="150" x2="400" y2="150" stroke="#D5CEC0" strokeWidth="1" />

            {/* Total Spent: 2,150,000 */}
            <rect x="45" y="96" width="76" height="54" fill="#64748B" rx="2" />
            <text x="83" y="88" textAnchor="middle" className="fill-[#18222F] text-[11px] font-semibold font-mono">
              2.15M
            </text>
            <text x="83" y="170" textAnchor="middle" className="fill-[#475467] text-[11px]">
              {isFr ? 'Dépensé' : 'Total Spent'}
            </text>

            {/* Total Gained: 5,750,000 */}
            <rect x="172" y="22" width="76" height="128" fill="#18222F" rx="2" />
            <text x="210" y="14" textAnchor="middle" className="fill-[#18222F] text-[11px] font-semibold font-mono">
              5.75M
            </text>
            <text x="210" y="170" textAnchor="middle" className="fill-[#475467] text-[11px]">
              {isFr ? 'Revenus' : 'Total Gained'}
            </text>

            {/* Net Profit: 3,600,000 */}
            <rect x="299" y="64" width="76" height="86" fill="#0369A1" rx="2" />
            <text x="337" y="56" textAnchor="middle" className="fill-[#0369A1] text-[11px] font-semibold font-mono">
              3.60M
            </text>
            <text x="337" y="170" textAnchor="middle" className="fill-[#0369A1] text-[11px] font-semibold">
              {isFr ? 'Profit Net' : 'Net Profit'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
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

  // Compute cumulative net profit
  const pointsWithCum = data.reduce<Array<CashFlowPoint & { cumulative: number }>>((acc, pt) => {
    const prevCum = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
    acc.push({ ...pt, cumulative: prevCum + pt.netMonthly });
    return acc;
  }, []);

  const active = pointsWithCum[selectedIndex] ?? pointsWithCum[pointsWithCum.length - 1];

  // Chart dimensions
  const width = 760;
  const height = 280;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 28;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minVal = -700000;
  const maxVal = 3800000;
  const yScale = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal);
    return padTop + plotH - ratio * plotH;
  };
  const zeroY = yScale(0);
  const colStep = plotW / pointsWithCum.length;

  const linePath = pointsWithCum
    .map((pt, i) => {
      const x = padLeft + i * colStep + colStep / 2;
      const y = yScale(pt.cumulative);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const gridValues = [0, 1000000, 2000000, 3000000, 3600000];

  return (
    <div className="print-avoid-break border border-[#E5E0D5] bg-white p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE7DC] pb-4">
        <div>
          <p className="font-serif text-lg font-semibold text-[#18222F]">{title}</p>
          <p className="mt-1 text-xs text-[#5C6672]">{subtitle}</p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 text-xs text-[#475467]">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 bg-[#18222F]" aria-hidden="true" />
            <span>{isFr ? 'Net Mensuel' : 'Monthly Net'}</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-0.5 w-4 bg-[#0369A1]" aria-hidden="true" />
            <span>{isFr ? 'Trésorerie Cumulée' : 'Cumulative Net'}</span>
          </span>
        </div>
      </div>

      {/* Interactive Month Inspector Strip */}
      <div className="mb-5 grid grid-cols-2 gap-4 border border-[#ECE7DC] bg-[#FBF9F5] p-4 sm:grid-cols-5">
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
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">
            {isFr ? 'Dépenses' : 'Expenses'}
          </p>
          <p className="mt-0.5 font-mono text-sm font-semibold text-[#475467] tabular-nums">
            {formatFcfa(active.expenses)}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#667085]">
            {isFr ? 'Net Mensuel' : 'Monthly Net'}
          </p>
          <p
            className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
              active.netMonthly >= 0 ? 'text-[#0369A1]' : 'text-[#9A3412]'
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
              active.cumulative >= 0 ? 'text-[#18222F]' : 'text-[#9A3412]'
            }`}
          >
            {active.cumulative >= 0 ? '+' : ''}
            {formatFcfa(active.cumulative)}
          </p>
        </div>
      </div>

      {/* SVG Interactive Chart */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[640px] w-full"
          role="img"
          aria-label={title}
        >
          {/* Horizontal gridlines */}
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
                  strokeWidth={val === 0 ? 1.2 : 1}
                  strokeDasharray={val === 0 ? undefined : '3 3'}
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

          {/* Monthly Net Bars */}
          {pointsWithCum.map((pt, i) => {
            const centerX = padLeft + i * colStep + colStep / 2;
            const barW = colStep * 0.48;
            const x = centerX - barW / 2;
            const yVal = yScale(pt.netMonthly);
            const barY = pt.netMonthly >= 0 ? yVal : zeroY;
            const barH = Math.max(Math.abs(yVal - zeroY), 2);
            const isSelected = i === selectedIndex;

            return (
              <g
                key={pt.shortLabel}
                className="cursor-pointer"
                onClick={() => setSelectedIndex(i)}
                onMouseEnter={() => setSelectedIndex(i)}
              >
                {/* Hit zone */}
                <rect
                  x={padLeft + i * colStep}
                  y={padTop}
                  width={colStep}
                  height={plotH}
                  fill={isSelected ? 'rgba(3, 105, 161, 0.05)' : 'transparent'}
                />
                <rect
                  x={x}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx="2"
                  fill={pt.netMonthly < 0 ? '#B45309' : isSelected ? '#0369A1' : '#18222F'}
                  opacity={isSelected ? 1 : 0.85}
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

          {/* Cumulative Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#0369A1"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Cumulative Points */}
          {pointsWithCum.map((pt, i) => {
            const cx = padLeft + i * colStep + colStep / 2;
            const cy = yScale(pt.cumulative);
            const isSelected = i === selectedIndex;
            return (
              <circle
                key={`dot-${pt.shortLabel}`}
                cx={cx}
                cy={cy}
                r={isSelected ? 5 : 3.2}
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
