import {
  PlanetaryPosition,
  ZODIAC_SIGNS,
  HINDI_ZODIAC_SIGNS,
  getHindiPlanetName,
  getHindiSignName,
  getHindiDignity,
  getPlanetaryDignity,
  localizeDegreeSignStr,
} from './astroEngine';

export interface VargaChartDef {
  id: number;
  name: string;
  nameEn: string;
}

export interface KundaliPdfPayload {
  formData: {
    name: string;
    gender: string;
    birthDate: string;
    birthTime: string;
    birthPlace: string;
  };
  generatedData: any;
  vargaCharts: VargaChartDef[];
  language: string;
}

const PAGE_W = 1240; // A4 @ 150 DPI
const PAGE_H = 1754;
const PAD = 68;
const CONTENT_W = PAGE_W - PAD * 2; // 1104
const MAX_Y = PAGE_H - 96;
const FONT_FAMILY = "'Nirmala UI', 'Noto Sans Devanagari', 'Mangal', 'Segoe UI', sans-serif";

const PLANET_ABBR_HI: Record<string, string> = {
  Sun: "सू", Moon: "च", Mars: "मं", Mercury: "बु",
  Jupiter: "गु", Venus: "शु", Saturn: "श", Rahu: "रा", Ketu: "के",
};

const PLANET_ABBR_EN: Record<string, string> = {
  Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me",
  Jupiter: "Ju", Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke",
};

const RASHI_LORDS_HI = [
  "मंगल", "शुक्र", "बुध", "चंद्रमा", "सूर्य", "बुध",
  "शुक्र", "मंगल", "बृहस्पति", "शनि", "शनि", "बृहस्पति"
];

const RASHI_LORDS_EN = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"
];

function stripParenEnglish(text: string): string {
  return (text || '').replace(/\s*\([A-Za-z0-9\s\-\/&.,']+\)/g, '').trim();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (!text) return [''];
  const paragraphs = String(text).split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 1.5
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawNorthIndianChartCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  planets: PlanetaryPosition[],
  isHindi: boolean,
  centerLabelPrefix?: string
) {
  const s = size / 400;
  const pxCoord = (v: number) => x + v * s;
  const pyCoord = (v: number) => y + v * s;

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);

  ctx.strokeStyle = '#4c1d95';
  ctx.lineWidth = Math.max(1.5, 2 * s);
  ctx.strokeRect(pxCoord(10), pyCoord(10), 380 * s, 380 * s);

  ctx.lineWidth = Math.max(1.2, 1.5 * s);
  const lines: [number, number, number, number][] = [
    [10, 10, 390, 390],
    [390, 10, 10, 390],
    [200, 10, 10, 200],
    [10, 200, 200, 390],
    [200, 390, 390, 200],
    [390, 200, 200, 10],
  ];
  for (const [x1, y1, x2, y2] of lines) {
    ctx.beginPath();
    ctx.moveTo(pxCoord(x1), pyCoord(y1));
    ctx.lineTo(pxCoord(x2), pyCoord(y2));
    ctx.stroke();
  }

  const asc = planets.find(p => p.name === 'Ascendant');
  const ascIdx = Math.max(0, ZODIAC_SIGNS.indexOf(asc?.sign || 'Aries'));
  const lagnaDeg = asc?.degree ?? 0;

  const planetsByHouse: Record<number, PlanetaryPosition[]> = {};
  for (let i = 1; i <= 12; i++) planetsByHouse[i] = [];
  planets.forEach(p => {
    if (p.name !== 'Ascendant' && planetsByHouse[p.house]) {
      planetsByHouse[p.house].push(p);
    }
  });

  const houses = [
    { house: 1, sx: 200, sy: 176, px: 200, py: 112 },
    { house: 2, sx: 105, sy: 84, px: 105, py: 42 },
    { house: 3, sx: 76, sy: 109, px: 42, py: 105 },
    { house: 4, sx: 168, sy: 204, px: 105, py: 200 },
    { house: 5, sx: 76, sy: 299, px: 42, py: 295 },
    { house: 6, sx: 105, sy: 325, px: 105, py: 358 },
    { house: 7, sx: 200, sy: 233, px: 200, py: 295 },
    { house: 8, sx: 295, sy: 325, px: 295, py: 358 },
    { house: 9, sx: 324, sy: 299, px: 358, py: 295 },
    { house: 10, sx: 232, sy: 204, px: 295, py: 200 },
    { house: 11, sx: 324, sy: 109, px: 358, py: 105 },
    { house: 12, sx: 295, sy: 84, px: 295, py: 42 },
  ];

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const h of houses) {
    const signNum = ((ascIdx + h.house - 1) % 12) + 1;
    ctx.fillStyle = '#475569';
    ctx.font = `bold ${Math.round(12 * s)}px ${FONT_FAMILY}`;
    ctx.fillText(String(signNum), pxCoord(h.sx), pyCoord(h.sy - 4));

    const hp = planetsByHouse[h.house] || [];
    if (h.house === 1) {
      ctx.fillStyle = '#6d28d9';
      ctx.font = `bold ${Math.round(11 * s)}px ${FONT_FAMILY}`;
      const lbl = centerLabelPrefix || (isHindi ? `ल ${lagnaDeg}°` : `Lg ${lagnaDeg}°`);
      ctx.fillText(lbl, pxCoord(200), pyCoord(hp.length > 0 ? 50 : 104));
    }

    if (hp.length > 0) {
      const rows: string[] = [];
      let cur: string[] = [];
      hp.forEach((p, idx) => {
        const base = isHindi ? (PLANET_ABBR_HI[p.name] || p.name.slice(0, 2)) : (PLANET_ABBR_EN[p.name] || p.name.slice(0, 2));
        const suffix = p.retrograde ? (isHindi ? '(व)' : '(R)') : '';
        cur.push(base + suffix);
        if (cur.length === 2 || idx === hp.length - 1) {
          rows.push(cur.join(' '));
          cur = [];
        }
      });

      const lh = 13 * s;
      const startY = pyCoord(h.py) - ((rows.length - 1) * lh) / 2;
      ctx.fillStyle = '#1e1b4b';
      ctx.font = `bold ${Math.round(11.5 * s)}px ${FONT_FAMILY}`;
      rows.forEach((line, ri) => {
        ctx.fillText(line, pxCoord(h.px), startY + ri * lh);
      });
    }
  }

  ctx.restore();
}

function buildPdfFromCanvases(canvases: HTMLCanvasElement[]): Uint8Array {
  const encoder = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let totalBytes = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    parts.push(b);
    totalBytes += b.length;
  };

  const pushBytes = (b: Uint8Array) => {
    parts.push(b);
    totalBytes += b.length;
  };

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const pageCount = canvases.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(5 + i * 3);
  }

  offsets[1] = totalBytes;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = totalBytes;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);

  const ptW = '595.28';
  const ptH = '841.89';

  for (let i = 0; i < pageCount; i++) {
    const imgObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const pageObjId = 5 + i * 3;

    const dataUrl = canvases[i].toDataURL('image/jpeg', 0.90);
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const imgBytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) {
      imgBytes[k] = bin.charCodeAt(k);
    }

    offsets[imgObjId] = totalBytes;
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PAGE_W} /Height ${PAGE_H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
    );
    pushBytes(imgBytes);
    pushStr('\nendstream\nendobj\n');

    const streamCmd = `q ${ptW} 0 0 ${ptH} 0 0 cm /Im${i} Do Q`;
    const streamBytes = encoder.encode(streamCmd);
    offsets[contentObjId] = totalBytes;
    pushStr(`${contentObjId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr('\nendstream\nendobj\n');

    offsets[pageObjId] = totalBytes;
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im${i} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
  }

  const maxObj = 2 + pageCount * 3;
  const xrefStart = totalBytes;
  pushStr(`xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= maxObj; id++) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  const output = new Uint8Array(totalBytes);
  let cursor = 0;
  for (const p of parts) {
    output.set(p, cursor);
    cursor += p.length;
  }
  return output;
}

export async function downloadKundaliPdf(payload: KundaliPdfPayload): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { formData, generatedData, vargaCharts, language } = payload;
  const isHindi = language !== 'en';
  const pages: HTMLCanvasElement[] = [];

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;
  let y = PAD;

  const createPage = () => {
    const c = document.createElement('canvas');
    c.width = PAGE_W;
    c.height = PAGE_H;
    const context = c.getContext('2d')!;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, PAGE_W, PAGE_H);
    context.strokeStyle = '#e2e8f0';
    context.lineWidth = 2;
    context.strokeRect(28, 28, PAGE_W - 56, PAGE_H - 56);
    pages.push(c);
    canvas = c;
    ctx = context;
    y = PAD;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > MAX_Y) {
      createPage();
    }
  };

  const drawSectionTitle = (title: string) => {
    ensureSpace(56);
    ctx.fillStyle = '#4c1d95';
    ctx.font = `bold 25px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, PAD, y);
    y += 32;
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(PAD + CONTENT_W, y);
    ctx.stroke();
    y += 16;
  };

  const drawSubTitle = (title: string) => {
    ensureSpace(36);
    ctx.fillStyle = '#5b21b6';
    ctx.font = `bold 19px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, PAD, y);
    y += 28;
  };

  const drawCard = (title: string, body: string, badge?: string, bg = '#faf5ff', border = '#ddd6fe') => {
    ctx.font = `16px ${FONT_FAMILY}`;
    const bodyLines = wrapText(ctx, body, CONTENT_W - 36);
    const cardH = 42 + bodyLines.length * 23 + 12;
    ensureSpace(cardH + 10);

    drawRoundedRect(ctx, PAD, y, CONTENT_W, cardH, 10, bg, border, 1.5);
    ctx.fillStyle = '#3b0764';
    ctx.font = `bold 17px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, PAD + 18, y + 12);

    if (badge) {
      ctx.font = `bold 15px ${FONT_FAMILY}`;
      ctx.fillStyle = '#047857';
      ctx.textAlign = 'right';
      ctx.fillText(badge, PAD + CONTENT_W - 18, y + 13);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#1e293b';
    ctx.font = `16px ${FONT_FAMILY}`;
    let lineY = y + 40;
    for (const line of bodyLines) {
      ctx.fillText(line, PAD + 18, lineY);
      lineY += 23;
    }
    y += cardH + 10;
  };

  const drawKeyValueGridCard = (title: string, items: { label: string; value: string }[], cols = 2, bg = '#faf5ff', border = '#d8b4fe') => {
    const rowCount = Math.ceil(items.length / cols);
    const rowH = 30;
    const cardH = 48 + rowCount * rowH + 10;
    ensureSpace(cardH + 12);

    drawRoundedRect(ctx, PAD, y, CONTENT_W, cardH, 12, bg, border, 1.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#4c1d95';
    ctx.font = `bold 20px ${FONT_FAMILY}`;
    ctx.fillText(title, PAD + 18, y + 12);

    const colW = (CONTENT_W - 36) / cols;
    items.forEach((it, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const ix = PAD + 18 + c * colW;
      const iy = y + 48 + r * rowH;
      ctx.font = `15px ${FONT_FAMILY}`;
      ctx.fillStyle = '#64748b';
      ctx.fillText(`${it.label}:`, ix, iy);
      ctx.font = `bold 15px ${FONT_FAMILY}`;
      ctx.fillStyle = '#0f172a';
      ctx.fillText(it.value || '-', ix + Math.min(185, colW * 0.44), iy, colW * 0.54);
    });
    y += cardH + 14;
  };

  const drawTable = (headers: string[], rows: string[][], colWidths: number[], fontSize = 15, rowH = 32) => {
    const headerH = 35;

    const drawHead = () => {
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(PAD, y, CONTENT_W, headerH);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
      ctx.textBaseline = 'middle';
      let cx = PAD + 10;
      headers.forEach((h, i) => {
        ctx.textAlign = 'left';
        ctx.fillText(h, cx, y + headerH / 2, colWidths[i] - 12);
        cx += colWidths[i];
      });
      y += headerH;
    };

    ensureSpace(headerH + rowH * Math.min(rows.length, 3));
    drawHead();

    rows.forEach((row, rIdx) => {
      if (y + rowH > MAX_Y) {
        createPage();
        drawHead();
      }
      ctx.fillStyle = rIdx % 2 === 0 ? '#ffffff' : '#f8f5ff';
      ctx.fillRect(PAD, y, CONTENT_W, rowH);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(PAD, y, CONTENT_W, rowH);

      ctx.textBaseline = 'middle';
      let cx = PAD + 10;
      row.forEach((cell, cIdx) => {
        ctx.font = cIdx === 0 ? `bold ${fontSize}px ${FONT_FAMILY}` : `${fontSize}px ${FONT_FAMILY}`;
        ctx.fillStyle = cIdx === 0 ? '#3b0764' : '#1e293b';
        ctx.fillText(cell || '-', cx, y + rowH / 2, colWidths[cIdx] - 12);
        cx += colWidths[cIdx];
      });
      y += rowH;
    });
    y += 16;
  };

  const pName = (n: string) => isHindi ? getHindiPlanetName(n) : (n === 'Ascendant' ? 'Ascendant (Lagna)' : n);
  const sName = (s: string) => isHindi ? getHindiSignName(s) : s;
  const fmtDate = (isoDate: string) => {
    if (!isoDate || !isoDate.includes('-')) return isoDate;
    const [yy, mm, dd] = isoDate.split('-');
    return `${dd}/${mm}/${yy}`;
  };

  // ==================== PAGE 1: COVER + BIRTH DETAILS + FULL BIRTH DAY PANCHANG + AVAKAHADA + SHUBH-ASHUBH ====================
  createPage();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#4c1d95';
  ctx.font = `bold 36px ${FONT_FAMILY}`;
  ctx.fillText(isHindi ? 'वैदिक जन्म कुंडली प्रतिवेदन' : 'Vedic Janam Kundali Report', PAGE_W / 2, y);
  y += 44;
  ctx.fillStyle = '#475569';
  ctx.font = `18px ${FONT_FAMILY}`;
  ctx.fillText(
    isHindi
      ? 'संपूर्ण पञ्चाङ्ग, चलित, षोडशवर्ग, अष्टकवर्ग, षड्बल, कारकांश, स्वांश, गोचर, मैत्री, अवकहड़ा, योग, दशा व भविष्यफल'
      : 'Complete Panchang, Chalit, Shodashvarga, Ashtakavarga, Shadbala, Jaimini, Transit, Yogas, Dasha & Predictions',
    PAGE_W / 2,
    y
  );
  y += 30;
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAGE_W - PAD, y);
  ctx.stroke();
  y += 20;

  const genderLabel = formData.gender === 'Male'
    ? (isHindi ? 'पुरुष' : 'Male')
    : formData.gender === 'Female'
      ? (isHindi ? 'महिला' : 'Female')
      : (isHindi ? 'अन्य' : 'Other');
  const pan = generatedData.panchang;
  const sunSignLabel = sName(pan.rashiSun || generatedData.planets.find((p: any) => p.name === 'Sun')?.sign || '');
  const moonSignLabel = sName(generatedData.planets.find((p: any) => p.name === 'Moon')?.sign || '');
  const lagnaSignLabel = sName(generatedData.planets[0]?.sign || '');

  drawKeyValueGridCard(
    isHindi ? 'जन्म विवरण' : 'Birth Profile Details',
    [
      { label: isHindi ? 'नाम' : 'Name', value: formData.name },
      { label: isHindi ? 'लिंग' : 'Gender', value: genderLabel },
      { label: isHindi ? 'जन्म तिथि' : 'Birth Date', value: fmtDate(formData.birthDate) },
      { label: isHindi ? 'जन्म समय' : 'Birth Time', value: formData.birthTime },
      { label: isHindi ? 'जन्म स्थान' : 'Birth Place', value: formData.birthPlace },
      { label: isHindi ? 'लग्न राशि' : 'Ascendant', value: lagnaSignLabel },
      { label: isHindi ? 'चन्द्र राशि' : 'Moon Sign', value: moonSignLabel },
      { label: isHindi ? 'सूर्य राशि' : 'Sun Sign', value: sunSignLabel },
    ],
    2
  );

  // Full Birth-Day Panchang Details
  drawKeyValueGridCard(
    isHindi ? 'जन्म दिन का पूर्ण पञ्चाङ्ग विवरण' : 'Birth Day Panchang Details',
    [
      { label: isHindi ? 'वार (दिन)' : 'Vaar (Weekday)', value: pan.vaar },
      { label: isHindi ? 'विक्रम / शक संवत्' : 'Samvat', value: `वि.सं. ${pan.vikramSamvat} / शक ${pan.shakaSamvat}` },
      { label: isHindi ? 'तिथि' : 'Tithi', value: `${pan.tithi}${pan.tithiEndTime ? ` (${pan.tithiEndTime} तक)` : ''}` },
      { label: isHindi ? 'नक्षत्र व चरण' : 'Nakshatra', value: `${pan.nakshatra} (चरण ${pan.nakshatraPada}) • स्वामी: ${getHindiPlanetName(pan.nakshatraLords)}` },
      { label: isHindi ? 'योग' : 'Yoga', value: `${pan.yoga}${pan.yogaEndTime ? ` (${pan.yogaEndTime} तक)` : ''}` },
      { label: isHindi ? 'करण' : 'Karana', value: `${pan.karana}${pan.karanaEndTime ? ` (${pan.karanaEndTime} तक)` : ''}` },
      { label: isHindi ? 'मास (चन्द्र / सौर)' : 'Month', value: `${pan.lunarMonth} / ${pan.solarMonth}` },
      { label: isHindi ? 'अयन व ऋतु' : 'Ayan & Ritu', value: `${pan.ayan === 'Uttarayana' ? 'उत्तरायण' : 'दक्षिणायन'} • ${pan.ritu || '-'}` },
      { label: isHindi ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset', value: `${pan.sunrise} / ${pan.sunset}` },
      { label: isHindi ? 'दिनमान / रात्रिमान' : 'Divamaan / Ratrimaan', value: `${pan.divamaan} / ${pan.ratrimaan}` },
      { label: isHindi ? 'पञ्चक / गंडमूल' : 'Panchak / Gandmool', value: `${pan.panchak ? 'पञ्चक सक्रिय' : 'पञ्चक नहीं'} / ${pan.gandmool ? 'गंडमूल' : 'गंडमूल नहीं'}` },
      { label: isHindi ? 'गुलिक / मांडी काल' : 'Gulika / Mandi', value: `${pan.gulikaTime} / ${pan.mandiTime}` },
    ],
    2,
    '#f8fafc',
    '#cbd5e1'
  );

  drawCard(
    isHindi ? 'वैदिक संकल्प पाठ' : 'Vedic Sankalpa Mantra',
    generatedData.sankalpa,
    undefined,
    '#fffbeb',
    '#fde68a'
  );

  // Avakahada & Ghatak Chakra + Shubh-Ashubh Vichar
  if (generatedData.avakahadaGhatak) {
    drawKeyValueGridCard(
      isHindi ? 'अवकहड़ा चक्र' : 'Avakahada Chakra',
      generatedData.avakahadaGhatak.avakahada,
      3,
      '#f5f3ff',
      '#ddd6fe'
    );
    drawKeyValueGridCard(
      isHindi ? 'घातक चक्र (सावधानी)' : 'Ghatak Chakra',
      generatedData.avakahadaGhatak.ghatak,
      2,
      '#fff1f2',
      '#fecdd3'
    );
  }

  if (generatedData.shubhAshubh) {
    const sa = generatedData.shubhAshubh;
    drawKeyValueGridCard(
      isHindi ? 'शुभ-अशुभ विचार' : 'Shubh-Ashubh Analysis',
      [
        { label: isHindi ? 'शुभ / कारक ग्रह' : 'Benefic Planets', value: sa.favourablePlanets },
        { label: isHindi ? 'योगकारक ग्रह' : 'Yogakaraka', value: sa.yogakaraka },
        { label: isHindi ? 'मारक ग्रह' : 'Maraka Planets', value: sa.marakaPlanets },
        { label: isHindi ? 'बाधक स्थान व स्वामी' : 'Badhaka', value: sa.badhakaDetails },
        { label: isHindi ? 'शुभ दिन' : 'Favourable Days', value: sa.favourableDays },
        { label: isHindi ? 'शुभ धातु व रत्न' : 'Metal & Gem', value: `${sa.favourableMetals} | ${sa.favourableGems}` },
        { label: isHindi ? 'भाग्यांक' : 'Lucky Numbers', value: sa.luckyNumbers },
        { label: isHindi ? 'सावधानी (अशुभ)' : 'Caution', value: sa.unfavourableSummary },
      ],
      2,
      '#ecfdf5',
      '#a7f3d0'
    );
  }

  // ==================== GRAH STHITI (FULL) + CHALIT TALIKA + UPAGRAHA ====================
  createPage();
  drawSectionTitle(isHindi ? 'संपूर्ण ग्रह स्थिति तालिका (अंश-कला-विकला, नक्षत्र, अस्त व बल)' : 'Full Planetary Positions (Grah Sthiti)');
  const fullGrah = generatedData.fullGrahSthiti || [];
  const grahRows = fullGrah.map((g: any) => [
    isHindi ? g.nameHindi : g.name,
    isHindi ? g.signHindi : g.sign,
    g.dms,
    `${g.nakshatraHindi} (${g.pada})`,
    g.nakshatraLordHindi,
    String(g.house),
    `${g.retrograde ? (isHindi ? 'वक्री' : 'R') : (isHindi ? 'मार्गी' : 'D')}${g.isCombust ? (isHindi ? ' / अस्त' : ' / C') : ''}`,
    g.dignityHindi,
  ]);
  drawTable(
    isHindi ? ['ग्रह', 'राशि', 'अंश-कला-विकला', 'नक्षत्र (चरण)', 'न. स्वामी', 'भाव', 'अवस्था', 'बल'] : ['Planet', 'Sign', 'DMS', 'Nakshatra', 'Lord', 'H', 'State', 'Dignity'],
    grahRows,
    [115, 115, 145, 195, 110, 65, 155, CONTENT_W - 900],
    14,
    30
  );

  // Bhava Chalit Table (Chalit Talika)
  if (generatedData.chalit?.bhavaTable) {
    drawSectionTitle(isHindi ? 'श्रीपति भाव चलित तालिका (भाव आरंभ - मध्य - अंत)' : 'Bhava Chalit Table');
    const chalitRows = generatedData.chalit.bhavaTable.map((row: any) => [
      row.bhavaName,
      isHindi ? row.signHindi : row.sign,
      row.startStr,
      row.midStr,
      row.endStr,
      row.planetsInBhava.length ? row.planetsInBhava.map((n: string) => pName(n)).join(', ') : '-',
    ]);
    drawTable(
      isHindi ? ['भाव', 'राशि', 'भाव आरंभ', 'भाव मध्य', 'भाव अंत', 'स्थित ग्रह'] : ['House', 'Sign', 'Start', 'Mid', 'End', 'Planets'],
      chalitRows,
      [110, 105, 200, 200, 200, CONTENT_W - 815],
      14,
      30
    );
  }

  // Upagrahas Table
  drawSubTitle(isHindi ? 'अप्रकाशित उपग्रह एवं गुलिक काल' : 'Shadow Planets (Upagrahas) & Gulika');
  const u = generatedData.upagrahas;
  const upaRows = [
    [isHindi ? 'धूम' : 'Dhoom', localizeDegreeSignStr(u.dhoom, isHindi), isHindi ? 'व्यतिपात' : 'Vyatipata', localizeDegreeSignStr(u.vyatipata, isHindi)],
    [isHindi ? 'परिवेष' : 'Parivesha', localizeDegreeSignStr(u.parivesha, isHindi), isHindi ? 'इन्द्रचाप' : 'Indrachapa', localizeDegreeSignStr(u.indrachapa, isHindi)],
    [isHindi ? 'उपकेतु' : 'Upaketu', localizeDegreeSignStr(u.upaketu, isHindi), isHindi ? 'गुलिक काल' : 'Gulika Time', pan.gulikaTime],
  ];
  drawTable(
    isHindi ? ['उपग्रह', 'स्थिति', 'उपग्रह', 'स्थिति'] : ['Upagraha', 'Position', 'Upagraha', 'Position'],
    upaRows,
    [220, 328, 220, CONTENT_W - 768]
  );

  // ==================== SPECIAL CHARTS PAGE: CHANDRA, CHALIT, KARAKAMSA, SWAMSA + CHARA KARAKAS ====================
  createPage();
  drawSectionTitle(isHindi ? 'चन्द्र, चलित, कारकांश एवं स्वांश कुंडली चक्र' : 'Moon, Chalit, Karakamsa & Swamsa Charts');

  const specialCharts: { title: string; sub: string; planets: PlanetaryPosition[] }[] = [
    {
      title: isHindi ? 'चन्द्र कुंडली (राशि चक्र)' : 'Moon Chart (Chandra)',
      sub: `${isHindi ? 'चन्द्र राशि' : 'Moon Sign'}: ${moonSignLabel}`,
      planets: [
        { name: 'Ascendant', sign: generatedData.planets.find((p: any) => p.name === 'Moon')?.sign || 'Aries', degree: generatedData.planets.find((p: any) => p.name === 'Moon')?.degree || 0, house: 1, retrograde: false },
        ...(generatedData.moonChartPlanets || []).filter((p: any) => p.name !== 'Ascendant'),
      ],
    },
    {
      title: isHindi ? 'भाव चलित चक्र (श्रीपति)' : 'Bhava Chalit Chart',
      sub: `${isHindi ? 'लग्न' : 'Lagna'}: ${lagnaSignLabel}`,
      planets: generatedData.chalit?.chalitPlanets || generatedData.planets,
    },
    {
      title: isHindi ? 'कारकांश कुंडली (जैमिनी)' : 'Karakamsa Chart (Jaimini)',
      sub: `${isHindi ? 'आत्मकारक नवांश' : 'Karakamsa'}: ${generatedData.jaimini?.karakamsaSignHindi || ''}`,
      planets: generatedData.jaimini?.karakamsaPlanets || generatedData.planets,
    },
    {
      title: isHindi ? 'स्वांश कुंडली (जैमिनी)' : 'Swamsa Chart (Jaimini)',
      sub: `${isHindi ? 'स्वांश लग्न' : 'Swamsa'}: ${generatedData.jaimini?.karakamsaSignHindi || ''}`,
      planets: generatedData.jaimini?.swamsaPlanets || generatedData.vargasData[9],
    },
  ];

  const scSize = 370;
  const scColGap = 56;
  const scRowGap = 30;
  const scCellW = (CONTENT_W - scColGap) / 2;

  specialCharts.forEach((sc, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cellX = PAD + col * (scCellW + scColGap);
    const cellY = y + row * (scSize + 72 + scRowGap);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#3b0764';
    ctx.font = `bold 19px ${FONT_FAMILY}`;
    ctx.fillText(sc.title, cellX + scCellW / 2, cellY, scCellW);

    ctx.fillStyle = '#b45309';
    ctx.font = `bold 15px ${FONT_FAMILY}`;
    ctx.fillText(sc.sub, cellX + scCellW / 2, cellY + 25, scCellW);

    drawNorthIndianChartCanvas(ctx, cellX + (scCellW - scSize) / 2, cellY + 48, scSize, sc.planets, isHindi);
  });
  y += 2 * (scSize + 72 + scRowGap);

  if (generatedData.jaimini) {
    drawCard(
      isHindi ? 'जैमिनी कारक व कारकांश-स्वांश फल' : 'Jaimini Karakas & Karakamsa Interpretation',
      generatedData.jaimini.interpretation,
      `${isHindi ? 'आत्मकारक' : 'AK'}: ${generatedData.jaimini.atmakarakaPlanetHindi}`
    );
    const jRows = generatedData.jaimini.karakas.map((k: any) => [
      k.karakaHindi,
      k.planetHindi,
      k.signHindi,
      k.degreeStr,
    ]);
    drawTable(
      isHindi ? ['चर कारक', 'ग्रह', 'राशि', 'अंश-कला-विकला'] : ['Karaka', 'Planet', 'Sign', 'DMS'],
      jRows,
      [300, 260, 260, CONTENT_W - 820]
    );
  }

  // ==================== SHODASHVARGA CHARTS (D1 to D60, 4 per page) ====================
  const chartsPerPage = 4;
  for (let start = 0; start < vargaCharts.length; start += chartsPerPage) {
    createPage();
    drawSectionTitle(
      isHindi
        ? `षोडशवर्ग जन्म चक्र (डी1 से डी60) — भाग ${Math.floor(start / chartsPerPage) + 1}`
        : `Shodashvarga Divisional Charts — Part ${Math.floor(start / chartsPerPage) + 1}`
    );

    const chunk = vargaCharts.slice(start, start + chartsPerPage);
    const chartBoxSize = 460;
    const colGap = 56;
    const rowGap = 38;
    const cellW = (CONTENT_W - colGap) / 2;

    chunk.forEach((vc, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cellX = PAD + col * (cellW + colGap);
      const cellY = y + row * (chartBoxSize + 80 + rowGap);

      const vargaPlanets = generatedData.vargasData[vc.id] || [];
      const asc = vargaPlanets.find((p: any) => p.name === 'Ascendant');
      const ascIdx = Math.max(0, ZODIAC_SIGNS.indexOf(asc?.sign || 'Aries'));
      const lagnaStr = isHindi
        ? `लग्न: ${HINDI_ZODIAC_SIGNS[ascIdx]} | लग्न स्वामी: ${RASHI_LORDS_HI[ascIdx]}`
        : `Lagna: ${ZODIAC_SIGNS[ascIdx]} | Lord: ${RASHI_LORDS_EN[ascIdx]}`;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#3b0764';
      ctx.font = `bold 20px ${FONT_FAMILY}`;
      ctx.fillText(isHindi ? vc.name : vc.nameEn, cellX + cellW / 2, cellY, cellW);

      ctx.fillStyle = '#b45309';
      ctx.font = `bold 16px ${FONT_FAMILY}`;
      ctx.fillText(lagnaStr, cellX + cellW / 2, cellY + 28, cellW);

      const chartX = cellX + (cellW - chartBoxSize) / 2;
      const chartY = cellY + 56;
      drawNorthIndianChartCanvas(ctx, chartX, chartY, chartBoxSize, vargaPlanets, isHindi);
    });
  }

  // ==================== SHADBALA, BHAVMADHYA DRISHTI & PANCHADHA MAITRI ====================
  createPage();
  if (generatedData.shadbala) {
    drawSectionTitle(isHindi ? 'षड्बल (सप्तग्रह बल तालिका - विरूप व रूप में)' : 'Shadbala Planetary Strength');
    const shadRows = generatedData.shadbala.map((r: any) => [
      r.planetHindi,
      String(r.sthanaBala),
      String(r.digBala),
      String(r.kalaBala),
      String(r.chestaBala),
      String(r.naisargikaBala),
      String(r.drikBala),
      `${r.totalVirupas} / ${r.totalRupas} रू.`,
      `${r.ratioPercent}% (#${r.rank})`,
    ]);
    drawTable(
      isHindi ? ['ग्रह', 'स्थान', 'दिग्', 'काल', 'चेष्टा', 'नैस.', 'दृग्', 'कुल बल', 'क्षमता (क्रम)'] : ['Planet', 'Sthana', 'Dig', 'Kala', 'Chesta', 'Nais.', 'Drik', 'Total', 'Ratio'],
      shadRows,
      [115, 95, 85, 95, 95, 85, 85, 220, CONTENT_W - 875],
      14,
      32
    );
  }

  if (generatedData.maitri) {
    drawSectionTitle(isHindi ? 'पंचधा मैत्री चक्र (नैसर्गिक + तात्कालिक मैत्री)' : 'Panchadha Maitri Chakra');
    const m = generatedData.maitri;
    const mHeaders = [isHindi ? 'ग्रह \\ ग्रह' : 'Planet', ...m.planetsHindi];
    const mRows = m.planets.map((p1: string, rIdx: number) => [
      m.planetsHindi[rIdx],
      ...m.planets.map((p2: string) => m.panchadha[p1]?.[p2] || '-'),
    ]);
    const colW = Math.floor((CONTENT_W - 140) / 7);
    drawTable(mHeaders, mRows, [CONTENT_W - colW * 7, ...new Array(7).fill(colW)], 14, 32);
  }

  if (generatedData.aspects) {
    drawSectionTitle(isHindi ? 'भाव मध्य एवं ग्रह दृष्टि सारणी' : 'Bhava Madhya & Planetary Aspects');
    const aspRows = generatedData.aspects.map((a: any) => [
      a.planetHindi,
      `भाव ${a.fromHouse}`,
      a.bhavaMadhyaDegStr,
      a.aspectedHouses.map((h: number) => `${h}वां`).join(', '),
      a.aspectedPlanetsHindi.length ? a.aspectedPlanetsHindi.join(', ') : '-',
    ]);
    drawTable(
      isHindi ? ['ग्रह', 'स्थित भाव', 'भाव मध्य', 'दृष्टि भाव', 'दृष्ट ग्रह'] : ['Planet', 'House', 'Bhava Mid', 'Aspects', 'Planets Aspected'],
      aspRows,
      [130, 120, 230, 240, CONTENT_W - 720],
      14,
      32
    );
  }

  // ==================== ASHTAKAVARGA & PRASTARASHTAKAVARGA ====================
  if (generatedData.ashtakavarga) {
    createPage();
    const av = generatedData.ashtakavarga;
    drawSectionTitle(isHindi ? `अष्टकवर्ग सारणी — भिन्नाष्टकवर्ग एवं सर्वाष्टकवर्ग (कुल ${av.sarvaTotal} बिंदु)` : 'Ashtakavarga & Sarvashtakavarga');

    const signColW = 68;
    const labelColW = 148;
    const totalColW = CONTENT_W - labelColW - signColW * 12; // 140
    const avHeaders = [isHindi ? 'ग्रह / राशि' : 'Planet', ...HINDI_ZODIAC_SIGNS, isHindi ? 'योग' : 'Total'];
    const avRows = [
      ...av.planetNames.map((pn: string, idx: number) => [
        av.planetNamesHindi[idx],
        ...av.bhinnashtakavarga[pn].map((b: number) => String(b)),
        String(av.bhinnashtakavargaTotals[pn]),
      ]),
      [
        isHindi ? 'सर्वाष्टक (कुल)' : 'Sarvashtaka',
        ...av.sarvashtakavarga.map((b: number) => String(b)),
        String(av.sarvaTotal),
      ],
    ];
    drawTable(avHeaders, avRows, [labelColW, ...new Array(12).fill(signColW), totalColW], 13, 30);

    drawSectionTitle(isHindi ? 'प्रस्ताराष्टकवर्ग (सप्तग्रह प्रस्तार चक्र)' : 'Prastarashtakavarga (All 7 Matrices)');
    for (const pt of av.prastarashtakavarga) {
      drawSubTitle(`${pt.planetHindi} प्रस्ताराष्टकवर्ग (कुल बिंदु: ${pt.totalBindus})`);
      const pHeaders = [isHindi ? 'कारक \\ राशि' : 'Ref', ...HINDI_ZODIAC_SIGNS, isHindi ? 'योग' : 'Sum'];
      const pRows = [
        ...pt.contributors.map((c: any) => [
          c.contributorHindi,
          ...c.bindus.map((v: number) => String(v)),
          String(c.rowTotal),
        ]),
        [
          isHindi ? 'कुल बिंदु' : 'Total',
          ...pt.signTotals.map((v: number) => String(v)),
          String(pt.totalBindus),
        ],
      ];
      drawTable(pHeaders, pRows, [labelColW, ...new Array(12).fill(signColW), totalColW], 12, 24);
    }
  }

  // ==================== GOCHAR (CURRENT TRANSIT) ====================
  if (generatedData.gochar) {
    createPage();
    const gc = generatedData.gochar;
    drawSectionTitle(isHindi ? `वर्तमान गोचर चक्र एवं फलादेश (${gc.transitDateStr})` : `Current Transit (Gochar — ${gc.transitDateStr})`);
    drawSubTitle(isHindi ? `जन्म चन्द्र राशि (${moonSignLabel}) से गोचर कुंडली` : 'Gochar Chart from Natal Moon');

    const gcSize = 360;
    ensureSpace(gcSize + 24);
    drawNorthIndianChartCanvas(ctx, PAD + (CONTENT_W - gcSize) / 2, y, gcSize, gc.gocharPlanets, isHindi);
    y += gcSize + 20;

    const gcRows = gc.rows.map((r: any) => [
      r.planetHindi,
      `${r.transitSignHindi} ${r.degree}°${r.retrograde ? ' (व)' : ''}`,
      `भाव ${r.houseFromMoon}`,
      r.status,
      r.effect,
    ]);
    drawTable(
      isHindi ? ['ग्रह', 'गोचर राशि', 'चन्द्र से भाव', 'फल', 'संक्षिप्त प्रभाव'] : ['Planet', 'Transit Sign', 'From Moon', 'Status', 'Effect'],
      gcRows,
      [115, 165, 130, 95, CONTENT_W - 505],
      13,
      34
    );
  }

  // ==================== DOSHAS & ACTIVE YOGAS ====================
  createPage();
  drawSectionTitle(isHindi ? 'प्रमुख कुंडली दोष विश्लेषण' : 'Kundali Dosha Analysis');
  for (const d of generatedData.doshas || []) {
    drawCard(d.name, `${isHindi ? 'निवारण उपाय' : 'Remedy'}: ${d.remedy}`, d.status, '#fff1f2', '#fecdd3');
  }

  drawSectionTitle(isHindi ? 'कुंडली में बन रहे प्रमुख योग एवं विस्तृत वर्णन' : 'Active Yogas Forming in Kundali (Detailed)');
  const activeYogas = (generatedData.yogas || []).filter((yg: any) => yg.present);
  for (const yg of activeYogas) {
    const ygTitle = isHindi ? `${stripParenEnglish(yg.name)} (${yg.categoryHindi})` : `${yg.name} (${yg.category})`;
    const ygBadge = isHindi ? `सक्रिय • ${stripParenEnglish(yg.strength)}` : `Active • ${yg.strength}`;
    const ygBody = `${isHindi ? 'निर्माण कारण' : 'Formation'}: ${yg.formationReason}\n${isHindi ? 'विस्तृत प्रभाव' : 'Effect'}: ${yg.detailedEffect}`;
    drawCard(ygTitle, ygBody, ygBadge, yg.category === 'Challenging' ? '#fffbeb' : '#f5f3ff', yg.category === 'Challenging' ? '#fde68a' : '#ddd6fe');
  }

  // ==================== VIMSHOTTARI MAHADASHA, ANTARDASHA & PRATYANTARDASHA ====================
  createPage();
  drawSectionTitle(isHindi ? 'विंशोत्तरी महादशा काल चक्र (120 वर्ष)' : 'Vimshottari Mahadasha Periods (120 Years)');
  const mahaRows = (generatedData.dashas || []).map((d: any) => [
    pName(d.planet),
    d.durationLabel || `${d.durationYears.toFixed(1)} ${isHindi ? 'वर्ष' : 'Yrs'}`,
    d.startDate,
    d.endDate,
  ]);
  drawTable(
    isHindi ? ['महादशा स्वामी', 'अवधि', 'प्रारंभ तिथि', 'समाप्ति तिथि'] : ['Mahadasha Lord', 'Duration', 'Start Date', 'End Date'],
    mahaRows,
    [280, 280, 260, CONTENT_W - 820]
  );

  drawSectionTitle(isHindi ? 'संपूर्ण महादशा एवं अंतर्दशा (भुक्ति) विवरण' : 'Complete Antardasha Schedule');
  for (const m of generatedData.dashas || []) {
    const adRows = (m.antardashas || []).map((a: any) => [
      `${pName(m.planet)} / ${pName(a.planet)}`,
      a.durationLabel || '',
      a.startDate,
      a.endDate,
    ]);
    drawSubTitle(`${pName(m.planet)} ${isHindi ? 'महादशा अंतर्दशाएँ' : 'Mahadasha Antardashas'} (${m.startDate} – ${m.endDate})`);
    drawTable(
      isHindi ? ['महादशा / अंतर्दशा', 'अवधि', 'प्रारंभ तिथि', 'समाप्ति तिथि'] : ['MD / AD', 'Duration', 'Start Date', 'End Date'],
      adRows,
      [300, 260, 260, CONTENT_W - 820],
      14,
      28
    );
  }

  const nowMs = Date.now();
  const curMaha = (generatedData.dashas || []).find((d: any) => nowMs >= d.startMs && nowMs < d.endMs) || generatedData.dashas?.[0];
  if (curMaha) {
    drawSectionTitle(
      isHindi
        ? `सक्रिय ${pName(curMaha.planet)} महादशा — पूर्ण प्रत्यंतर्दशा विवरण`
        : `Active ${curMaha.planet} Mahadasha — Pratyantardasha Details`
    );
    for (const a of curMaha.antardashas || []) {
      const pdRows = (a.pratyantardashas || []).map((pd: any) => [
        `${pName(curMaha.planet)}-${pName(a.planet)}-${pName(pd.planet)}`,
        `${pd.durationDays} ${isHindi ? 'दिन' : 'days'}`,
        pd.startDate,
        pd.endDate,
      ]);
      drawSubTitle(`${pName(curMaha.planet)} → ${pName(a.planet)} (${a.startDate} – ${a.endDate})`);
      drawTable(
        isHindi ? ['प्रत्यंतर्दशा', 'दिन', 'प्रारंभ तिथि', 'समाप्ति तिथि'] : ['Pratyantardasha', 'Days', 'Start Date', 'End Date'],
        pdRows,
        [320, 220, 270, CONTENT_W - 810],
        13,
        26
      );
    }
  }

  // ==================== COMPLETE BHAVISHYAFAL ====================
  createPage();
  drawSectionTitle(isHindi ? 'संपूर्ण जन्मपत्रिका भविष्यफल' : 'Complete Horoscope Predictions (Bhavishyafal)');
  const pred = generatedData.predictions;

  if (pred.luckyAttributes) {
    const la = pred.luckyAttributes;
    drawCard(
      isHindi ? 'शुभ तत्व, भाग्यांक एवं इष्ट देव' : 'Lucky Elements & Ishta Devta',
      `${isHindi ? 'लग्न स्वामी' : 'Lagna Lord'}: ${stripParenEnglish(la.lagnaLord)}   |   ` +
      `${isHindi ? 'शुभ वार' : 'Lucky Days'}: ${la.luckyDay}\n` +
      `${isHindi ? 'शुभ रंग' : 'Colors'}: ${la.luckyColors}   |   ` +
      `${isHindi ? 'भाग्यांक' : 'Numbers'}: ${la.luckyNumber}\n` +
      `${isHindi ? 'भाग्य रत्न' : 'Gemstone'}: ${stripParenEnglish(la.luckyGem)}   |   ` +
      `${isHindi ? 'इष्ट देव' : 'Deity'}: ${la.deity}\n` +
      `${isHindi ? 'शुभ मंत्र' : 'Mantra'}: ${la.mantra}`,
      undefined,
      '#fffbeb',
      '#fde68a'
    );
  }

  if (pred.currentDashaPrediction) {
    drawCard(isHindi ? 'वर्तमान दशा-अंतर्दशा फलादेश' : 'Current Dasha Forecast', pred.currentDashaPrediction, undefined, '#f3e8ff', '#d8b4fe');
  }

  const domainCards: [string, string][] = [
    [isHindi ? 'लग्न फलादेश (व्यक्तित्व एवं स्वभाव)' : 'Lagna Prediction', pred.lagnaPrediction],
    [isHindi ? 'चंद्र राशि फलादेश (मन एवं भावनाएँ)' : 'Moon Sign Prediction', pred.moonPrediction],
    [isHindi ? 'सूर्य राशि फलादेश (आत्मा एवं महत्वाकांक्षा)' : 'Sun Sign Prediction', pred.sunPrediction],
    [isHindi ? 'स्वास्थ्य एवं शारीरिक बल फलादेश' : 'Health & Vitality', pred.healthPrediction],
    [isHindi ? 'वित्त, संचित धन एवं संपत्ति फलादेश' : 'Finance & Wealth', pred.wealthPrediction],
    [isHindi ? 'करियर, आजीविका एवं व्यवसाय फलादेश' : 'Career & Profession', pred.careerPrediction],
    [isHindi ? 'विवाह, प्रेम एवं दाम्पत्य फलादेश' : 'Marriage & Relationships', pred.marriagePrediction],
    [isHindi ? 'शिक्षा एवं बौद्धिक क्षमता फलादेश' : 'Education & Intellect', pred.educationPrediction],
    [isHindi ? 'परिवार, माता-पिता एवं संतान सुख' : 'Family & Children', pred.familyAndChildrenPrediction],
    [isHindi ? 'भाग्य, विदेश यात्रा एवं आध्यात्म फलादेश' : 'Luck, Foreign & Spirituality', pred.foreignAndSpiritualityPrediction],
  ];
  for (const [t, b] of domainCards) {
    if (b) drawCard(t, b);
  }

  if (pred.planetEffects?.length) {
    drawSectionTitle(isHindi ? 'नवग्रह स्थिति एवं व्यक्तिगत फल विवरण' : 'Navagraha Planet Analysis');
    for (const pe of pred.planetEffects) {
      drawCard(
        `${pe.planetHindi} (${pe.signHindi}, ${isHindi ? 'भाव' : 'House'} ${pe.house} — ${getHindiDignity(pe.dignity)}${pe.retrograde ? ', वक्री' : ''})`,
        pe.effect
      );
    }
  }

  if (pred.housePredictions?.length) {
    drawSectionTitle(isHindi ? 'द्वादश भाव संपूर्ण फलादेश' : 'All 12 Houses Analysis');
    for (const hp of pred.housePredictions) {
      const occ = hp.planetsInHouse?.length
        ? ` • ${isHindi ? 'ग्रह' : 'Planets'}: ${hp.planetsInHouse.map((n: string) => pName(n)).join(', ')}`
        : '';
      drawCard(`${hp.bhavaName} (${hp.signHindi})${occ}`, hp.prediction);
    }
  }

  // ==================== LAL KITAB REMEDIES + LAST PAGE ASTROLOGER CONTACT SIGNATURE ====================
  drawSectionTitle(isHindi ? 'लाल किताब उपाय एवं रत्न परामर्श' : 'Lal Kitab Remedies & Gems');
  const gemText = pan.nakshatraNum % 3 === 0
    ? (isHindi ? 'पुखराज रत्न धारण करें — स्वास्थ्य, भाग्य और शिक्षा में प्रगति दिलाता है।' : 'Wear Yellow Sapphire (Pukhraj) for wisdom and luck.')
    : pan.nakshatraNum % 3 === 1
      ? (isHindi ? 'मोती रत्न धारण करें — मानसिक शांति और एकाग्रता बढ़ाता है।' : 'Wear Pearl (Moti) for emotional balance.')
      : (isHindi ? 'मूंगा रत्न धारण करें — साहस प्रदान करता है और बाधाएँ दूर करता है।' : 'Wear Red Coral (Moonga) for courage and vitality.');
  drawCard(isHindi ? 'अनुकूल भाग्यशाली रत्न परामर्श' : 'Gemstone Recommendation', gemText);
  drawCard(
    isHindi ? 'दान-पुण्य उपाय' : 'Charity & Donation',
    isHindi ? 'बुधवार के दिन पक्षियों को सात प्रकार के अनाज खिलाएँ। गाय को हरा चारा खिलाना अत्यंत शुभ है।' : 'Donate saptadhanya to birds on Wednesdays and feed green fodder to cows.'
  );
  drawCard(
    isHindi ? 'शुभ रंग, दिशा एवं दैनिक मंत्र साधना' : 'Colors, Direction & Mantra',
    isHindi
      ? 'शुभ रंग: पीला, हल्का हरा | अनुकूल दिशा: ईशान कोण | मंत्र: ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः (प्रतिदिन 108 बार जाप करें)'
      : "Lucky Color: Yellow/Green | Direction: North-East | Mantra: 'Om Gram Greem Groum Sah Gurave Namah' (108 times daily)"
  );

  // Pin Astrologer Name, Mobile No & Email at the BOTTOM of the LAST PAGE
  const sigBoxH = 165;
  if (y + sigBoxH + 20 > PAGE_H - 85) {
    createPage();
  }
  const sigY = PAGE_H - 85 - sigBoxH;
  drawRoundedRect(ctx, PAD, sigY, CONTENT_W, sigBoxH, 12, '#faf5ff', '#6d28d9', 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#4c1d95';
  ctx.font = `bold 21px ${FONT_FAMILY}`;
  ctx.fillText(
    isHindi ? 'परामर्श एवं संपर्क विवरण (AstroChat वैदिक ज्योतिष संस्थान)' : 'Consultation & Contact Details (AstroChat)',
    PAGE_W / 2,
    sigY + 14
  );
  ctx.fillStyle = '#1e1b4b';
  ctx.font = `bold 20px ${FONT_FAMILY}`;
  ctx.fillText('पंडित ज्योतिषाचार्य अनिल कुमार पाण्डेय (Pandit Jyotishacharya Anil Kumar Pandey)', PAGE_W / 2, sigY + 48);
  ctx.fillStyle = '#334155';
  ctx.font = `17px ${FONT_FAMILY}`;
  ctx.fillText(
    isHindi ? 'वैदिक ज्योतिष एवं वास्तु परामर्शदाता • पटना, बिहार' : 'Vedic Astrology & Vastu Consultant • Patna, Bihar',
    PAGE_W / 2,
    sigY + 82
  );
  ctx.fillStyle = '#4c1d95';
  ctx.font = `bold 18px ${FONT_FAMILY}`;
  ctx.fillText('मोबाइल नं.: 7294110236, 7991131115   |   ईमेल: anilpandey15b@gmail.com', PAGE_W / 2, sigY + 118);

  // Running page footers across all pages
  const totalPages = pages.length;
  pages.forEach((pCanvas, idx) => {
    const pCtx = pCanvas.getContext('2d')!;
    pCtx.fillStyle = '#64748b';
    pCtx.font = `15px ${FONT_FAMILY}`;
    pCtx.textAlign = 'left';
    pCtx.textBaseline = 'bottom';
    pCtx.fillText(
      isHindi ? `AstroChat वैदिक जन्म कुंडली • ${formData.name}` : `AstroChat Vedic Kundali • ${formData.name}`,
      PAD,
      PAGE_H - 42
    );
    pCtx.textAlign = 'right';
    pCtx.fillText(
      isHindi ? `पृष्ठ ${idx + 1} / ${totalPages}` : `Page ${idx + 1} / ${totalPages}`,
      PAGE_W - PAD,
      PAGE_H - 42
    );
  });

  const pdfBytes = buildPdfFromCanvases(pages);
  const safeName = (formData.name || 'Janam_Kundali').trim().replace(/[^A-Za-z0-9_\-\u0900-\u097F]+/g, '_');
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}_Kundali.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
