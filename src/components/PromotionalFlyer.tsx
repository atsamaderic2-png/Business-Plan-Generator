import { useEffect, useState } from 'react';
import { Code2, Palette, Smartphone, MessageCircle, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';
import { PORTFOLIO_URL, WHATSAPP_DISPLAY, generateQrDataUrl } from '../utils/qrAndFlyer';

export function PromotionalFlyer({ language }: { language: Language }) {
  const isFr = language === 'fr';
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrDataUrl(PORTFOLIO_URL, '#18222F', '#FFFFFF', 240).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  const cards = isFr
    ? [
        {
          num: '01',
          Icon: Palette,
          title: 'Design Graphique & Identité',
          price: 'Dès 5 000 FCFA',
          desc: 'Logos professionnels en 48h, flyers WhatsApp percutants et cartes de visite CMJN.',
        },
        {
          num: '02',
          Icon: Code2,
          title: 'Sites Web & Boutiques MoMo',
          price: 'Dès 50 000 FCFA',
          desc: 'Sites vitrines 24h, plateformes d’entreprise et e-commerce MTN MoMo / Orange Money.',
        },
        {
          num: '03',
          Icon: Smartphone,
          title: 'Apps Mobiles & École',
          price: 'Dès 300 000 FCFA',
          desc: 'Gestion stock, pharmacie et notre Application Scolaire (frais, notes & présences).',
        },
      ]
    : [
        {
          num: '01',
          Icon: Palette,
          title: 'Graphic Design & Brand Identity',
          price: 'From 5,000 FCFA',
          desc: '48h custom logos, high-converting WhatsApp flyers, and crisp CMYK business cards.',
        },
        {
          num: '02',
          Icon: Code2,
          title: 'Websites & MoMo E-Commerce',
          price: 'From 50,000 FCFA',
          desc: '24h starter sites, corporate platforms, and stores connected to MTN MoMo & Orange Money.',
        },
        {
          num: '03',
          Icon: Smartphone,
          title: 'Mobile & School Software',
          price: 'From 300,000 FCFA',
          desc: 'Pocket-ready Android business apps plus our flagship modular School Management App.',
        },
      ];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[#D5CEC0] bg-[#FBF9F5] shadow-md">
      {/* Curved Navy Header Wave */}
      <div className="relative bg-[#18222F] px-6 pb-12 pt-6 text-white">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#38BDF8]/10" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="h-12 w-28 overflow-hidden rounded-xl bg-white p-1.5 shadow-xs">
            <img
              src={BUSINESS_PLAN_ASSETS.logo}
              alt="AtsamaDr logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="text-right font-mono text-[10px] tracking-wider text-[#7DD3FC]">
            <p>YASSA · DOUALA · CAMEROUN</p>
            <p className="mt-0.5 text-slate-300">ATSAMA DEV STUDIO</p>
          </div>
        </div>

        <p className="relative z-10 mt-5 font-mono text-[11px] font-bold tracking-[0.18em] text-[#7DD3FC]">
          {isFr ? 'ATTIRER · VENDRE · GÉRER' : 'ATTRACT · SELL · MANAGE'}
        </p>
        <h4 className="relative z-10 mt-1.5 font-serif text-xl font-semibold leading-snug text-white sm:text-2xl">
          {isFr
            ? 'Une Image Crédible & Des Logiciels Qui Rapportent'
            : 'A Credible Brand & Software Built to Grow Your Sales'}
        </h4>

        {/* Flowing SVG Wave Bottom of Header */}
        <svg
          viewBox="0 0 600 44"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-8 w-full"
          aria-hidden="true"
        >
          <path
            d="M0,26 C180,48 380,4 600,28 L600,44 L0,44 Z"
            fill="#FBF9F5"
          />
          <path
            d="M0,26 C180,48 380,4 600,28"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* Three Circular-Medallion Service Cards */}
      <div className="space-y-3 px-5 pb-4 pt-2">
        {cards.map(({ num, Icon, title, price, desc }, idx) => (
          <div
            key={num}
            className={`relative flex items-start gap-3.5 rounded-2xl border p-3.5 transition-transform ${
              idx === 0
                ? 'border-[#0369A1] bg-[#F0F8FC]'
                : 'border-[#E2DCD0] bg-white'
            } ${idx === 1 ? 'sm:ml-2' : ''}`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${
                idx === 1 ? 'bg-[#18222F]' : 'bg-[#0369A1]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-serif text-sm font-semibold text-[#18222F]">
                  {title}
                </p>
                <span className="rounded-lg bg-[#18222F] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {price}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#475467]">{desc}</p>
            </div>
          </div>
        ))}

        {/* Rounded Trust Strip */}
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#0369A1]/40 bg-[#E8F4FA] px-3 py-2 text-center text-[11px] font-semibold text-[#0369A1]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isFr
              ? 'MTN MoMo & Orange Money · Visites à Douala · Support Jour Même'
              : 'MTN MoMo & Orange Money · On-Site Douala · Same-Day WhatsApp'}
          </span>
        </div>
      </div>

      {/* Curved Dark Footer Dock with Live Scannable Portfolio QR */}
      <div className="relative bg-[#18222F] px-5 pb-5 pt-7 text-white">
        <svg
          viewBox="0 0 600 32"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 h-5 w-full"
          aria-hidden="true"
        >
          <path d="M0,0 L600,0 L600,14 C390,32 190,4 0,24 Z" fill="#FBF9F5" />
        </svg>

        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5 text-xs">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
              Atsama Owona Jules Deric
            </p>
            <p className="flex items-center gap-1.5 font-mono text-sm font-bold text-white">
              <MessageCircle className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <span>{WHATSAPP_DISPLAY}</span>
            </p>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
              <span className="truncate">atsamaderic2@gmail.com</span>
            </p>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
              <span>Yassa, Douala · Cameroun</span>
            </p>
          </div>

          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noreferrer"
            className="flex shrink-0 flex-col items-center rounded-2xl bg-white p-2 text-[#18222F] transition-transform hover:scale-105"
            title={PORTFOLIO_URL}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code linking to atsama-dr.vercel.app/#work"
                className="h-20 w-20 object-contain"
              />
            ) : (
              <div className="h-20 w-20 bg-slate-100" />
            )}
            <span className="mt-1 font-mono text-[8.5px] font-bold tracking-wider text-[#18222F]">
              {isFr ? 'SCANNER PORTFOLIO' : 'SCAN PORTFOLIO'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
