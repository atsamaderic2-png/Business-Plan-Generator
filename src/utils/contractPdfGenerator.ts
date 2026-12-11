import { jsPDF } from 'jspdf';
import { Language } from '../types/businessPlan';
import { BUSINESS_PLAN_ASSETS } from '../data/businessPlanData';

interface LoadedContractImage {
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
    .replace(/\u00AB|\u00BB/g, '"')
    .replace(/\u00B0/g, ' deg ')
    .replace(/\u00E9|\u00E8|\u00EA|\u00EB/g, 'e')
    .replace(/\u00C9|\u00C8|\u00CA|\u00CB/g, 'E')
    .replace(/\u00E0|\u00E2|\u00E4/g, 'a')
    .replace(/\u00C0|\u00C2|\u00C4/g, 'A')
    .replace(/\u00EE|\u00EF/g, 'i')
    .replace(/\u00CE|\u00CF/g, 'I')
    .replace(/\u00F4|\u00F6/g, 'o')
    .replace(/\u00D4|\u00D6/g, 'O')
    .replace(/\u00F9|\u00FB|\u00FC/g, 'u')
    .replace(/\u00D9|\u00DB|\u00DC/g, 'U')
    .replace(/\u00E7/g, 'c')
    .replace(/\u00C7/g, 'C')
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

async function loadContractLogo(src: string): Promise<LoadedContractImage | null> {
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
      dataUrl: canvas.toDataURL('image/jpeg', 0.94),
      width: w,
      height: h,
    };
  } catch {
    return null;
  }
}

interface ContractArticle {
  num: string;
  title: string;
  paragraphs: string[];
  hasPurposeCheckboxes?: boolean;
  hasPaymentBreakdown?: boolean;
  hasTimelineField?: boolean;
}

export async function generateServiceContractPdf(lang: Language): Promise<void> {
  const isFr = lang === 'fr';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW = 210;
  const pageH = 297;
  const margin = 15;
  const contentW = pageW - margin * 2; // 180mm
  const topY = 23;
  const bottomLimit = pageH - 20; // 277mm
  let y = topY;

  const logoImg = await loadContractLogo(BUSINESS_PLAN_ASSETS.logo);

  const addHeaderOnNewPage = () => {
    doc.addPage();
    y = topY;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      addHeaderOnNewPage();
    }
  };

  // =========================================================================
  // PAGE 1: OFFICIAL ENTERPRISE LETTERHEAD MASTHEAD WITH LOGO
  // =========================================================================
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(12, 12, pageW - 24, 31, 4.5, 4.5, 'F');
  doc.setFillColor(2, 132, 199);
  doc.triangle(pageW - 58, 12, pageW - 12, 12, pageW - 12, 31, 'F');

  if (logoImg) {
    const boxW = 32;
    const boxH = 20;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin + 1, 15.5, boxW + 4, boxH + 4, 2.8, 2.8, 'FD');

    const ratio = logoImg.width / logoImg.height;
    let dw = boxW;
    let dh = dw / ratio;
    if (dh > boxH) {
      dh = boxH;
      dw = dh * ratio;
    }
    doc.addImage(
      logoImg.dataUrl,
      'JPEG',
      margin + 3 + (boxW - dw) / 2,
      17.5 + (boxH - dh) / 2,
      dw,
      dh
    );
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(125, 211, 252);
  doc.text(
    pdfSafe(
      isFr
        ? 'ATSAMA DEV  |  DOUALA-YASSA, CAMEROUN  |  TEL : 6 78 07 05 24'
        : 'ATSAMA DEV  |  DOUALA-YASSA, CAMEROON  |  TEL: 6 78 07 05 24'
    ),
    pageW - margin - 2,
    20,
    { align: 'right' }
  );

  doc.setFont('times', 'bold');
  doc.setFontSize(isFr ? 12.2 : 14);
  doc.setTextColor(255, 255, 255);
  doc.text(
    pdfSafe(
      isFr
        ? 'CONTRAT DE PRESTATION DE SERVICES'
        : 'SOFTWARE DEVELOPMENT SERVICE CONTRACT'
    ),
    pageW - margin - 2,
    28.5,
    { align: 'right' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(224, 242, 254);
  doc.text(
    pdfSafe(
      isFr
        ? 'DEVELOPPEMENT LOGICIEL, APPLICATIONS WEB & MOBILES'
        : 'LEGAL AGREEMENT FOR WEB, MOBILE & CUSTOM SOFTWARE'
    ),
    pageW - margin - 2,
    36,
    { align: 'right' }
  );

  y = 48;

  // =========================================================================
  // BETWEEN / ENTRE: PROVIDER & CLIENT CARDS
  // =========================================================================
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(3, 105, 161);
  doc.text(pdfSafe(isFr ? 'ENTRE LES SOUSSIGNES :' : 'BETWEEN THE UNDERSIGNED:'), margin, y);
  y += 4;

  const partyGap = 5;
  const partyW = (contentW - partyGap) / 2;
  const partyH = 54;

  // Left Card: Provider
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, partyW, partyH, 3.5, 3.5, 'FD');
  doc.setFillColor(24, 34, 47);
  doc.roundedRect(margin, y, partyW, 8, 3.5, 3.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(isFr ? 'LE PRESTATAIRE (PROVIDER)' : 'THE PROVIDER'), margin + 4, y + 5.3);

  const providerRows = isFr
    ? [
        ['Nom complet :', 'Atsama Owona Jules Deric'],
        ['Profession :', 'Ingenieur Logiciel - Dev. Web & Mobile'],
        ['Telephone :', '6 78 07 05 24'],
        ['CNI No. :', 'LT02287I5JE2JZ8T5A10'],
        ['Adresse :', 'Douala-Yassa, Cameroun'],
      ]
    : [
        ['Full Name:', 'Atsama Owona Jules Deric'],
        ['Profession:', 'Software Engineer - Web & Mobile Dev'],
        ['Phone:', '6 78 07 05 24'],
        ['ID Card No.:', 'LT02287I5JE2JZ8T5A10'],
        ['Address:', 'Douala-Yassa, Cameroon'],
      ];

  let py = y + 14;
  providerRows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(pdfSafe(label), margin + 3.5, py);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(24, 34, 47);
    const valLines = doc.splitTextToSize(pdfSafe(val), partyW - 29);
    doc.text(valLines, margin + 25.5, py);
    py += Math.max(6.8, valLines.length * 3.8 + 3);
  });

  // Right Card: Client (Clean Fillable Fields)
  const rightX = margin + partyW + partyGap;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(3, 105, 161);
  doc.setLineWidth(0.35);
  doc.roundedRect(rightX, y, partyW, partyH, 3.5, 3.5, 'FD');
  doc.setFillColor(3, 105, 161);
  doc.roundedRect(rightX, y, partyW, 8, 3.5, 3.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(isFr ? 'LE CLIENT' : 'THE CLIENT'), rightX + 4, y + 5.3);

  const clientFields = isFr
    ? [
        'Nom / Entreprise :',
        'RCCM No. :',
        'NIU (Tax ID) No. :',
        'Telephone :',
        'CNI No. :',
        'Nom compte MoMo/OM :',
        'Adresse :',
      ]
    : [
        'Full Name / Company:',
        'Trade Reg. (RCCM) No.:',
        'Tax ID (NIU) No.:',
        'Phone:',
        'ID Card No.:',
        'MoMo / OM Acct Name:',
        'Address:',
      ];

  let cy = y + 13;
  clientFields.forEach((fieldLabel) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(51, 65, 85);
    doc.text(pdfSafe(fieldLabel), rightX + 3.5, cy);

    const lblW = doc.getTextWidth(pdfSafe(fieldLabel));
    const lineStart = rightX + 4.5 + lblW;
    const lineEnd = rightX + partyW - 3.5;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    doc.line(lineStart, cy + 0.6, lineEnd, cy + 0.6);
    cy += 5.9;
  });

  y += partyH + 6;

  // =========================================================================
  // AGREED AS FOLLOWS BANNER
  // =========================================================================
  doc.setFillColor(240, 248, 252);
  doc.setDrawColor(3, 105, 161);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentW, 8.5, 2.5, 2.5, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(
    pdfSafe(isFr ? 'IL A ETE CONVENU ET ARRETE CE QUI SUIT :' : 'AGREED AS FOLLOWS:'),
    pageW / 2,
    y + 5.6,
    { align: 'center' }
  );
  y += 12;

  // =========================================================================
  // ALL 12 CONTRACT ARTICLES
  // =========================================================================
  const articles: ContractArticle[] = isFr
    ? [
        {
          num: 'Article 1',
          title: 'Objet du Contrat',
          paragraphs: [
            'Le Client confie au Prestataire la conception et le developpement de :',
          ],
          hasPurposeCheckboxes: true,
        },
        {
          num: 'Article 2',
          title: 'Prix et Modalites de Paiement',
          paragraphs: [
            '2.1 Conditions de paiement : Un montant total de .......................... FCFA sera paye par le Client pour la realisation de ce projet, reparti comme suit :',
          ],
          hasPaymentBreakdown: true,
        },
        {
          num: 'Article 3',
          title: "Delai d'Execution",
          paragraphs: [
            "................ jours ouvrables a compter de la reception effective de l'acompte de 30% ET de l'integralite des contenus (logo, textes, photos et autres informations pertinentes). Tout retard du Client dans la fourniture des contenus prolonge d'autant le delai de livraison.",
          ],
        },
        {
          num: 'Article 4',
          title: 'Obligations du Client',
          paragraphs: [
            "Le Client s'engage a fournir tous les contenus requis sous 7 jours et a valider chaque etape dans un delai de 48 heures. Passe ce delai sans retour ecrit, l'etape est reputee validee.",
          ],
        },
        {
          num: 'Article 5',
          title: 'Obligations du Prestataire',
          paragraphs: [
            "Le Prestataire s'engage a executer les travaux de maniere professionnelle, a livrer la solution avec les acces administrateur et 1 heure de formation, et a fournir un compte rendu d'avancement des travaux tous les 7 jours jusqu'a la fin du projet.",
          ],
        },
        {
          num: 'Article 6',
          title: 'Livrables',
          paragraphs: [
            'Site web ou application fonctionnelle, acces administrateur complet et code source remis apres paiement integral.',
          ],
        },
        {
          num: 'Article 7',
          title: 'Maintenance',
          paragraphs: [
            '1 mois de correction de bugs inclus apres la livraison finale. Au-dela de cette periode de 1 mois, une maintenance optionnelle est proposee entre 30 000 et 100 000 FCFA/mois.',
          ],
        },
        {
          num: 'Article 8',
          title: 'Confidentialite et Propriete Intellectuelle',
          paragraphs: [
            "Le code source devient la propriete du Client apres paiement integral. Les briques techniques reutilisables demeurent la propriete du Prestataire. En outre, il est strictement interdit au Prestataire de divulguer l'identite, le nom, les photos ou les informations confidentielles du Client sans son consentement ecrit.",
          ],
        },
        {
          num: 'Article 9',
          title: "Verification d'Identite et Lutte Anti-Fraude",
          paragraphs: [
            "Le Client doit obligatoirement fournir : photo recto/verso de la CNI + selfie tenant la CNI + video de 15 secondes confirmant son accord. Le nom figurant sur la piece d'identite doit correspondre exactement au nom du compte payeur Mobile Money (MoMo). Tout document faux ou falsifie entraine l'annulation immediate du contrat aux torts du Client, l'acompte verse restant acquis a titre de dommages et interets.",
          ],
        },
        {
          num: 'Article 10',
          title: "Clause d'Authenticite du RCCM",
          paragraphs: [
            "Le Client declare sur l'honneur que le RCCM No. .......................... est authentique et enregistre au CFCE de .......................... . Le Client accepte que le Prestataire verifie l'authenticite de ce RCCM aupres du CFCE de Douala ou de Yaounde.",
            "Si le RCCM s'avere faux, inexistant ou appartenant a une autre entite, le contrat est automatiquement resilie aux torts du Client, l'acompte de 50% demeure acquis au Prestataire a titre d'indemnisation pour fraude, et le Prestataire se reserve le droit de porter plainte devant les autorites competentes. Si le Client ne possede pas de RCCM, inscrire : \"Non disponible - Activite personnelle\".",
          ],
        },
        {
          num: 'Article 11',
          title: 'Resiliation et Annulation',
          paragraphs: [
            "Si le Client annule le projet apres le demarrage des travaux, l'acompte de 30% reste acquis au Prestataire. Si le Prestataire ne livre pas dans les 15 jours suivant l'echeance convenue sans motif valable, l'acompte est rembourse au Client.",
          ],
        },
        {
          num: 'Article 12',
          title: 'Reglement des Litiges',
          paragraphs: [
            "Les parties s'engagent a rechercher un reglement amiable a Douala. A defaut d'accord amiable, les juridictions competentes de Douala seront seules competentes.",
          ],
        },
      ]
    : [
        {
          num: 'Article 1',
          title: 'Purpose',
          paragraphs: ['Client hires Provider for:'],
          hasPurposeCheckboxes: true,
        },
        {
          num: 'Article 2',
          title: 'Price and Payment',
          paragraphs: [
            '2.1 Payment terms: A Total of .......................... FCFA will be paid for the realisation of this application by the Client, structured as follows:',
          ],
          hasPaymentBreakdown: true,
        },
        {
          num: 'Article 3',
          title: 'Timeline',
          paragraphs: [
            '................ working days from receipt of 30% deposit AND all contents (logo, texts, photos, and other relevant details). Any delay in Client providing contents extends the delivery deadline equally.',
          ],
        },
        {
          num: 'Article 4',
          title: 'Client Obligations',
          paragraphs: [
            'Provide all contents within 7 days. Validate each step within 48h, after which the step is deemed validated.',
          ],
        },
        {
          num: 'Article 5',
          title: 'Provider Obligations',
          paragraphs: [
            'Perform work professionally, deliver with admin access and 1h training, and give an accountability report of work progress after every 7 days until the end of the project.',
          ],
        },
        {
          num: 'Article 6',
          title: 'Deliverables',
          paragraphs: [
            'Functional site/app, administrator access, and source code after full payment.',
          ],
        },
        {
          num: 'Article 7',
          title: 'Maintenance',
          paragraphs: [
            '1 month bug-fix included after delivery. Beyond 1 month, optional maintenance: 30,000 - 100,000 FCFA/month.',
          ],
        },
        {
          num: 'Article 8',
          title: 'Confidentiality',
          paragraphs: [
            "Source code becomes Client property after full payment. Reusable technical bricks remain Provider property. Also, the Provider is not allowed to disclose the Client's identity, name, photos, or confidential project data without explicit authorization.",
          ],
        },
        {
          num: 'Article 9',
          title: 'ID Verification and Anti-Fraud',
          paragraphs: [
            "Client must provide: Front/back ID photo + Selfie holding ID + 15s video confirming agreement. Name on ID must match MoMo payer name. Any fake document leads to cancellation at Client's fault, with deposit kept as damages.",
          ],
        },
        {
          num: 'Article 10',
          title: 'RCCM Authenticity Clause',
          paragraphs: [
            'The Client declares on honour that RCCM No. .......................... is authentic and registered at CFCE .......................... . The Client accepts that Provider may verify this RCCM at CFCE Douala/Yaounde.',
            'If RCCM is found fake, non-existent or belonging to another entity, the contract is automatically terminated at Client\'s fault, the 50% deposit remains acquired to Provider as compensation for fraud, and Provider reserves right to report to authorities. If Client has no RCCM, write "Not available - Personal business".',
          ],
        },
        {
          num: 'Article 11',
          title: 'Cancellation',
          paragraphs: [
            'If Client cancels after start, 30% remains acquired. If Provider fails to deliver 15 days after deadline without valid reason, deposit is refunded.',
          ],
        },
        {
          num: 'Article 12',
          title: 'Disputes',
          paragraphs: [
            'Amicable settlement in Douala. Failing that, Douala Courts shall have sole jurisdiction.',
          ],
        },
      ];

  articles.forEach((art) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const wrappedParas = art.paragraphs.map((p) =>
      doc.splitTextToSize(pdfSafe(p), contentW - 6)
    );
    const paraH = wrappedParas.reduce((acc, lines) => acc + lines.length * 3.8 + 1.8, 0);
    const extraH =
      (art.hasPurposeCheckboxes ? 18 : 0) +
      (art.hasPaymentBreakdown ? 36 : 0);
    const totalArticleH = 8 + paraH + extraH + 3;

    ensureSpace(totalArticleH);

    // Article Heading Strip
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentW, 6.2, 1.5, 1.5, 'F');
    doc.setFillColor(24, 34, 47);
    doc.roundedRect(margin, y, 22, 6.2, 1.5, 1.5, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(125, 211, 252);
    doc.text(pdfSafe(art.num.toUpperCase()), margin + 11, y + 4.3, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(9.6);
    doc.setTextColor(24, 34, 47);
    doc.text(pdfSafe(art.title), margin + 25, y + 4.4);
    y += 9;

    // Paragraphs
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(41, 50, 61);
    wrappedParas.forEach((lines) => {
      doc.text(lines, margin + 2, y);
      y += lines.length * 3.8 + 1.8;
    });

    // Article 1 Checkboxes + Description lines
    if (art.hasPurposeCheckboxes) {
      const choices = isFr
        ? ['Site Vitrine', 'E-commerce', 'Application Mobile', 'Application Web']
        : ['Showcase Website', 'E-commerce', 'Mobile App', 'Web App'];
      let cx = margin + 4;
      choices.forEach((label) => {
        doc.setDrawColor(24, 34, 47);
        doc.setLineWidth(0.35);
        doc.rect(cx, y - 2.6, 3.2, 3.2);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(24, 34, 47);
        doc.text(pdfSafe(label), cx + 4.8, y);
        cx += doc.getTextWidth(pdfSafe(label)) + 14;
      });
      y += 6.5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(pdfSafe(isFr ? 'Description :' : 'Description:'), margin + 2, y);
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.25);
      doc.line(margin + 23, y + 0.6, margin + contentW - 2, y + 0.6);
      y += 5.5;
      doc.line(margin + 2, y + 0.6, margin + contentW - 2, y + 0.6);
      y += 4;
    }

    // Article 2 Payment Schedule + Hosting/Play Store + 2.2 MoMo
    if (art.hasPaymentBreakdown) {
      const payRows = isFr
        ? [
            '30% a la signature (........................ FCFA) - NON REMBOURSABLE pour demarrer les travaux.',
            '50% a la presentation de la maquette / prototype (........................ FCFA).',
            '20% a la livraison finale (........................ FCFA).',
          ]
        : [
            '30% on signing (........................ FCFA) - NON-REFUNDABLE to start work.',
            '50% on mock-up presentation of a prototype (........................ FCFA).',
            '20% on final delivery (........................ FCFA).',
          ];

      payRows.forEach((row) => {
        doc.setFillColor(15, 118, 110);
        doc.circle(margin + 5, y - 1.1, 0.9, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(24, 34, 47);
        doc.text(pdfSafe(row), margin + 8, y);
        y += 4.6;
      });

      const extraPayLines = isFr
        ? [
            "Le paiement doit provenir exclusivement du compte au nom du Client mentionne ci-dessus.",
            'Hebergement + Nom de domaine : NON INCLUS, 35 000 FCFA/an payes par le Client.',
            'Frais Google Play Store : 15 000 FCFA + 50 000 FCFA de frais de service payes par le Client.',
          ]
        : [
            "Payment must come from the account in the Client's name stated above.",
            'Hosting + Domain: NOT INCLUDED, 35,000 FCFA/year paid by Client.',
            'Play Store fees: 15,000 FCFA + 50,000 FCFA service fee paid by Client.',
          ];

      extraPayLines.forEach((line) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(51, 65, 85);
        doc.text(pdfSafe(line), margin + 2, y);
        y += 4.2;
      });

      // 2.2 Payment method highlight strip
      y += 0.8;
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(15, 118, 110);
      doc.setLineWidth(0.3);
      doc.roundedRect(margin + 2, y, contentW - 4, 10, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(15, 118, 110);
      const momoText = isFr
        ? '2.2 Mode de paiement : Le Client accepte de payer par Mobile Money (MoMo) au nom de JULES DERIC ATSAMA OWONA depuis le compte au nom du Client indique ci-dessus.'
        : "2.2 Payment method: The Client agrees to pay by MoMo to the account name JULES DERIC ATSAMA OWONA from the account in Client's name stated above.";
      const momoLines = doc.splitTextToSize(pdfSafe(momoText), contentW - 10);
      doc.text(momoLines, margin + 5, y + 4.1);
      y += 12;
    }

    y += 1.8;
  });

  // =========================================================================
  // CLOSING EXECUTION, SIGNATURES & ATTACHMENTS
  // =========================================================================
  const sigBlockH = 58;
  ensureSpace(sigBlockH + 8);

  y += 2;
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 34, 47);
  doc.text(
    pdfSafe(
      isFr
        ? 'Fait a Douala le ..... / ..... / 2026 en deux exemplaires originaux.'
        : 'Done in Douala on ..... / ..... / 2026 in two copies.'
    ),
    margin,
    y
  );
  y += 5;

  doc.setFont('times', 'italic');
  doc.setFontSize(8.6);
  doc.setTextColor(71, 85, 105);
  doc.text(
    pdfSafe(
      isFr
        ? 'Mention manuscrite "Lu et approuve" avant signature :'
        : '"Read and approved" before signature:'
    ),
    margin,
    y
  );
  y += 4;

  const sigW = (contentW - 6) / 2;
  const sigBoxH = 34;

  // Left Signature Box: Provider
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(24, 34, 47);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, sigW, sigBoxH, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(24, 34, 47);
  doc.text(
    pdfSafe(isFr ? 'Le Prestataire (Signature + cachet)' : 'Provider (Signature + stamp)'),
    margin + 4,
    y + 5.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(100, 116, 139);
  doc.text('Atsama Owona Jules Deric', margin + 4, y + 10);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin + 4, y + 29, margin + sigW - 4, y + 29);

  // Right Signature Box: Client + Fingerprint Box
  const clientSigX = margin + sigW + 6;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(3, 105, 161);
  doc.setLineWidth(0.35);
  doc.roundedRect(clientSigX, y, sigW, sigBoxH, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(24, 34, 47);
  doc.text(
    pdfSafe(
      isFr ? 'Le Client (Signature + empreinte + cachet)' : 'Client (Signature + fingerprint + stamp)'
    ),
    clientSigX + 4,
    y + 5.5
  );

  // Dedicated Fingerprint box inside right edge of Client box
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.28);
  doc.roundedRect(clientSigX + sigW - 22, y + 8.5, 18, 20, 2, 2, 'S');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    pdfSafe(isFr ? 'Empreinte' : 'Fingerprint'),
    clientSigX + sigW - 13,
    y + 26.8,
    { align: 'center' }
  );

  doc.line(clientSigX + 4, y + 29, clientSigX + sigW - 25, y + 29);

  y += sigBoxH + 5;

  // Attachments Strip
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, 11, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(3, 105, 161);
  doc.text(
    pdfSafe(
      isFr
        ? 'Pieces jointes : CNI Client (recto/verso) | Selfie avec CNI | Preuve paiement 30% | RCCM | Photo | Video accord 15s'
        : 'Attachments: Client ID | Selfie ID | Payment proof 30% | RCCM | Photo | Video agreement (15s)'
    ),
    margin + 4,
    y + 6.8
  );

  // =========================================================================
  // APPLY ROUNDED LEGAL BORDERS + RUNNING HEADERS / FOOTERS ON EVERY PAGE
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    doc.setDrawColor(24, 34, 47);
    doc.setLineWidth(0.5);
    doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4, 4);

    doc.setDrawColor(3, 105, 161);
    doc.setLineWidth(0.22);
    doc.roundedRect(9.8, 9.8, pageW - 19.6, pageH - 19.6, 3, 3);

    if (p >= 2) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(71, 85, 105);
      doc.text(
        pdfSafe(
          isFr
            ? 'ATSAMA DEV  |  CONTRAT DE PRESTATION LOGICIELLE'
            : 'ATSAMA DEV  |  SOFTWARE DEVELOPMENT SERVICE CONTRACT'
        ),
        margin,
        15.5
      );
      doc.setTextColor(3, 105, 161);
      doc.text(
        pdfSafe(isFr ? `Page ${p} / ${totalPages}` : `Page ${p} of ${totalPages}`),
        pageW - margin,
        15.5,
        { align: 'right' }
      );
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.line(margin, 17.5, pageW - margin, 17.5);
    }

    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      pdfSafe(
        isFr
          ? `Atsama Dev - Douala-Yassa, Cameroun | Page ${p}/${totalPages}`
          : `Atsama Dev - Douala-Yassa, Cameroon | Page ${p}/${totalPages}`
      ),
      pageW / 2,
      pageH - 12.2,
      { align: 'center' }
    );
  }

  const filename = isFr
    ? 'Atsama-Dev-Contrat-Service-FR.pdf'
    : 'Atsama-Dev-Service-Contract-EN.pdf';
  doc.save(filename);
}
