import {
  PlanetaryPosition,
  ZODIAC_SIGNS,
  HINDI_ZODIAC_SIGNS,
  NAKSHATRAS,
  HINDI_NAKSHATRAS,
  NAKSHATRA_LORDS,
  getHindiPlanetName,
  getHindiSignName,
  getHindiDignity,
  getPlanetaryDignity,
  getAyanamsa,
  generateKundaliPlacements,
  parseTimeToMinutes,
} from './astroEngine';

const SIGN_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"
];

const SEVEN_PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const NINE_PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function formatSiderealDMS(siderealDeg: number): string {
  const deg = norm360(siderealDeg);
  const signIdx = Math.floor(deg / 30) % 12;
  const rem = deg % 30;
  const d = Math.floor(rem);
  const mFloat = (rem - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  const mm = String(s === 60 ? m + 1 : m).padStart(2, '0');
  const ss = String(s === 60 ? 0 : s).padStart(2, '0');
  return `${HINDI_ZODIAC_SIGNS[signIdx]} ${d}°${mm}'${ss}"`;
}

export function formatDegWithinSignDMS(siderealDeg: number): string {
  const rem = norm360(siderealDeg) % 30;
  const d = Math.floor(rem);
  const mFloat = (rem - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  const mm = String(s === 60 ? m + 1 : m).padStart(2, '0');
  const ss = String(s === 60 ? 0 : s).padStart(2, '0');
  return `${String(d).padStart(2, '0')}° ${mm}' ${ss}"`;
}

function utcMidnightMsLocal(year: number, monthIndex: number, day: number): number {
  const dt = new Date(0);
  dt.setUTCFullYear(year, monthIndex, day);
  dt.setUTCHours(0, 0, 0, 0);
  return dt.getTime();
}

// 1. Sripati Bhava Chalit & Chalit Table
export interface ChalitBhavaRow {
  house: number;
  bhavaName: string;
  sign: string;
  signHindi: string;
  startDeg: number;
  midDeg: number;
  endDeg: number;
  startStr: string;
  midStr: string;
  endStr: string;
  planetsInBhava: string[];
}

export interface BhavaChalitResult {
  chalitPlanets: PlanetaryPosition[];
  bhavaTable: ChalitBhavaRow[];
  mcDeg: number;
}

export function calculateBhavaChalit(
  planets: PlanetaryPosition[],
  birthDate: Date,
  birthTime: string,
  latitude: number,
  longitude: number
): BhavaChalitResult {
  const timeMin = parseTimeToMinutes(birthTime);
  const utHours = timeMin / 60.0 - 5.5;
  const jdMidnightUTC = 2440587.5 + utcMidnightMsLocal(birthDate.getFullYear(), birthDate.getMonth(), birthDate.getDate()) / 86400000.0;
  const jd = jdMidnightUTC + utHours / 24.0;
  const d = jd - 2451545.0;
  const T0 = (jdMidnightUTC - 2451545.0) / 36525.0;
  const GMST0 = norm360(100.4606184 + 36000.770 * T0 + 0.000387933 * T0 * T0);
  const GMST = norm360(GMST0 + 360.985647 * (utHours / 24.0));
  const RAMC = norm360(GMST + longitude);
  const ayan = getAyanamsa(d);
  const eps = (23.4392911 - 0.0130042 * (d / 36525.0)) * Math.PI / 180;
  const RAMCrad = RAMC * Math.PI / 180;

  // Tropical MC (10th cusp) & Sidereal MC
  const mcTrop = norm360(Math.atan2(Math.sin(RAMCrad), Math.cos(RAMCrad) * Math.cos(eps)) * 180 / Math.PI);
  const mcSid = norm360(mcTrop - ayan);

  // Ascendant sidereal (1st cusp)
  const ascP = planets.find(p => p.name === "Ascendant") || planets[0];
  const ascSid = norm360(ascP.rawLong ?? (ZODIAC_SIGNS.indexOf(ascP.sign) * 30 + ascP.degree));

  // Sripati House Cusps (Bhava Madhyas 1..12)
  const cusp1 = ascSid;
  const cusp10 = mcSid;
  const cusp7 = norm360(cusp1 + 180);
  const cusp4 = norm360(cusp10 + 180);

  const arcFwd = (from: number, to: number) => norm360(to - from);
  const q1 = arcFwd(cusp1, cusp4) / 3.0;
  const q2 = arcFwd(cusp4, cusp7) / 3.0;
  const q3 = arcFwd(cusp7, cusp10) / 3.0;
  const q4 = arcFwd(cusp10, cusp1) / 3.0;

  const cusps: number[] = [
    cusp1,
    norm360(cusp1 + q1),
    norm360(cusp1 + 2 * q1),
    cusp4,
    norm360(cusp4 + q2),
    norm360(cusp4 + 2 * q2),
    cusp7,
    norm360(cusp7 + q3),
    norm360(cusp7 + 2 * q3),
    cusp10,
    norm360(cusp10 + q4),
    norm360(cusp10 + 2 * q4),
  ];

  // Sandhis (Bhava Start & End = midpoint between consecutive Madhyas)
  const midPointFwd = (a: number, b: number) => norm360(a + arcFwd(a, b) / 2.0);
  const starts: number[] = [];
  const ends: number[] = [];
  for (let i = 0; i < 12; i++) {
    const prev = cusps[(i + 11) % 12];
    const curr = cusps[i];
    const next = cusps[(i + 1) % 12];
    starts.push(midPointFwd(prev, curr));
    ends.push(midPointFwd(curr, next));
  }

  const inArc = (deg: number, start: number, end: number) => {
    const span = arcFwd(start, end);
    const offset = arcFwd(start, deg);
    return offset <= span;
  };

  const chalitPlanets: PlanetaryPosition[] = planets.map(p => {
    if (p.name === "Ascendant") return { ...p, house: 1 };
    const deg = norm360(p.rawLong ?? (ZODIAC_SIGNS.indexOf(p.sign) * 30 + p.degree));
    let bhavaHouse = p.house;
    for (let h = 0; h < 12; h++) {
      if (inArc(deg, starts[h], ends[h])) {
        bhavaHouse = h + 1;
        break;
      }
    }
    return { ...p, house: bhavaHouse };
  });

  const BHAVA_NAMES = [
    "तनु (1)", "धन (2)", "सहज (3)", "सुख (4)", "पुत्र (5)", "रिपु (6)",
    "जाया (7)", "मृत्यु (8)", "धर्म (9)", "कर्म (10)", "आय (11)", "व्यय (12)"
  ];

  const bhavaTable: ChalitBhavaRow[] = cusps.map((mid, idx) => {
    const house = idx + 1;
    const sIdx = Math.floor(mid / 30) % 12;
    const occ = chalitPlanets.filter(p => p.name !== "Ascendant" && p.house === house).map(p => p.name);
    return {
      house,
      bhavaName: BHAVA_NAMES[idx],
      sign: ZODIAC_SIGNS[sIdx],
      signHindi: HINDI_ZODIAC_SIGNS[sIdx],
      startDeg: starts[idx],
      midDeg: mid,
      endDeg: ends[idx],
      startStr: formatSiderealDMS(starts[idx]),
      midStr: formatSiderealDMS(mid),
      endStr: formatSiderealDMS(ends[idx]),
      planetsInBhava: occ,
    };
  });

  return { chalitPlanets, bhavaTable, mcDeg: mcSid };
}

// 2. Full Grah Sthiti (DMS, Nakshatra, Pada, Lord, Combust, Dignity)
export interface FullGrahSthitiRow {
  name: string;
  nameHindi: string;
  sign: string;
  signHindi: string;
  dms: string;
  nakshatra: string;
  nakshatraHindi: string;
  pada: number;
  nakshatraLordHindi: string;
  house: number;
  retrograde: boolean;
  isCombust: boolean;
  dignityHindi: string;
}

export function calculateFullGrahSthiti(planets: PlanetaryPosition[]): FullGrahSthitiRow[] {
  const sun = planets.find(p => p.name === "Sun");
  const sunLong = norm360(sun?.rawLong ?? 0);

  const combustOrbs: Record<string, number> = {
    Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15
  };

  return planets.map(p => {
    const raw = norm360(p.rawLong ?? (ZODIAC_SIGNS.indexOf(p.sign) * 30 + p.degree));
    const signIdx = Math.floor(raw / 30) % 12;
    const nakIdx = Math.floor(raw / (360 / 27)) % 27;
    const pada = Math.floor((raw % (360 / 27)) / (360 / 108)) + 1;
    const nakLord = NAKSHATRA_LORDS[nakIdx % 9];

    let isCombust = false;
    if (sun && combustOrbs[p.name] !== undefined) {
      let diff = Math.abs(raw - sunLong);
      if (diff > 180) diff = 360 - diff;
      const orb = (p.name === "Mercury" && p.retrograde) ? 12 : (p.name === "Venus" && p.retrograde) ? 8 : combustOrbs[p.name];
      isCombust = diff <= orb;
    }

    const rawDig = p.name === "Ascendant" ? "-" : getPlanetaryDignity(p.name, signIdx);
    const dignityHindi = p.name === "Ascendant" ? "-" : getHindiDignity(rawDig);

    return {
      name: p.name,
      nameHindi: getHindiPlanetName(p.name),
      sign: p.sign,
      signHindi: HINDI_ZODIAC_SIGNS[signIdx],
      dms: formatDegWithinSignDMS(raw),
      nakshatra: NAKSHATRAS[nakIdx],
      nakshatraHindi: HINDI_NAKSHATRAS[nakIdx],
      pada,
      nakshatraLordHindi: getHindiPlanetName(nakLord),
      house: p.house,
      retrograde: p.retrograde,
      isCombust,
      dignityHindi,
    };
  });
}

// 3. BPHS Ashtakavarga + Sarvashtakavarga + Prastarashtakavarga
export interface PrastaraTable {
  planet: string;
  planetHindi: string;
  totalBindus: number;
  signTotals: number[]; // length 12 (Aries..Pisces)
  contributors: {
    contributor: string;
    contributorHindi: string;
    bindus: number[]; // length 12 (0 or 1 per sign)
    rowTotal: number;
  }[];
}

export interface AshtakavargaResult {
  planetNames: string[];
  planetNamesHindi: string[];
  bhinnashtakavarga: Record<string, number[]>; // planet -> 12 sign totals
  bhinnashtakavargaTotals: Record<string, number>;
  sarvashtakavarga: number[]; // 12 sign sums
  sarvaTotal: number; // 337
  prastarashtakavarga: PrastaraTable[]; // 7 full Prastara matrices
}

const BPHS_ASHTAKAVARGA_RULES: Record<string, Record<string, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Ascendant: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Ascendant: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Ascendant: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Ascendant: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Ascendant: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Ascendant: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Ascendant: [1, 3, 4, 6, 10, 11],
  },
};

export function calculateAshtakavarga(planets: PlanetaryPosition[]): AshtakavargaResult {
  const refNames = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Ascendant"];
  const signOfRef: Record<string, number> = {};
  refNames.forEach(name => {
    const p = planets.find(x => x.name === name);
    signOfRef[name] = p ? Math.max(0, ZODIAC_SIGNS.indexOf(p.sign)) : 0;
  });

  const bhinnashtakavarga: Record<string, number[]> = {};
  const bhinnashtakavargaTotals: Record<string, number> = {};
  const sarvashtakavarga = new Array(12).fill(0);
  const prastarashtakavarga: PrastaraTable[] = [];

  for (const target of SEVEN_PLANETS) {
    const signTotals = new Array(12).fill(0);
    const rules = BPHS_ASHTAKAVARGA_RULES[target];
    const contributors = refNames.map(ref => {
      const refSign = signOfRef[ref];
      const bindus = new Array(12).fill(0);
      for (const offset of rules[ref]) {
        const targetSign = (refSign + offset - 1) % 12;
        bindus[targetSign] = 1;
        signTotals[targetSign] += 1;
      }
      return {
        contributor: ref,
        contributorHindi: getHindiPlanetName(ref),
        bindus,
        rowTotal: bindus.reduce((a, b) => a + b, 0),
      };
    });

    const total = signTotals.reduce((a, b) => a + b, 0);
    bhinnashtakavarga[target] = signTotals;
    bhinnashtakavargaTotals[target] = total;
    for (let s = 0; s < 12; s++) sarvashtakavarga[s] += signTotals[s];

    prastarashtakavarga.push({
      planet: target,
      planetHindi: getHindiPlanetName(target),
      totalBindus: total,
      signTotals,
      contributors,
    });
  }

  return {
    planetNames: SEVEN_PLANETS,
    planetNamesHindi: SEVEN_PLANETS.map(getHindiPlanetName),
    bhinnashtakavarga,
    bhinnashtakavargaTotals,
    sarvashtakavarga,
    sarvaTotal: sarvashtakavarga.reduce((a, b) => a + b, 0),
    prastarashtakavarga,
  };
}

// 4. Jaimini Chara Karakas, Karakamsa & Swamsa Charts
export interface CharaKarakaItem {
  karakaCode: string;
  karakaHindi: string;
  planet: string;
  planetHindi: string;
  degreeInSign: number;
  degreeStr: string;
  signHindi: string;
}

export interface JaiminiResult {
  karakas: CharaKarakaItem[];
  atmakarakaPlanet: string;
  atmakarakaPlanetHindi: string;
  karakamsaSign: string;
  karakamsaSignHindi: string;
  karakamsaPlanets: PlanetaryPosition[];
  swamsaPlanets: PlanetaryPosition[];
  interpretation: string;
}

export function calculateJaiminiKarakamsaSwamsa(
  d1Planets: PlanetaryPosition[],
  d9Planets: PlanetaryPosition[]
): JaiminiResult {
  const KARAKA_DEFS = [
    { code: "AK", hi: "आत्मकारक (AK)" },
    { code: "AmK", hi: "अमात्यकारक (AmK)" },
    { code: "BK", hi: "भ्रातृकारक (BK)" },
    { code: "MK", hi: "मातृकारक (MK)" },
    { code: "PK", hi: "पुत्रकारक (PK)" },
    { code: "GK", hi: "ज्ञातिकारक (GK)" },
    { code: "DK", hi: "दाराकारक (DK)" },
  ];

  const sorted = SEVEN_PLANETS
    .map(name => d1Planets.find(p => p.name === name)!)
    .filter(Boolean)
    .map(p => {
      const degInSign = norm360(p.rawLong ?? (ZODIAC_SIGNS.indexOf(p.sign) * 30 + p.degree)) % 30;
      return { p, degInSign };
    })
    .sort((a, b) => b.degInSign - a.degInSign);

  const karakas: CharaKarakaItem[] = sorted.map((item, idx) => ({
    karakaCode: KARAKA_DEFS[idx].code,
    karakaHindi: KARAKA_DEFS[idx].hi,
    planet: item.p.name,
    planetHindi: getHindiPlanetName(item.p.name),
    degreeInSign: item.degInSign,
    degreeStr: formatDegWithinSignDMS(item.degInSign),
    signHindi: getHindiSignName(item.p.sign),
  }));

  const akName = karakas[0]?.planet || "Sun";
  const akD9 = d9Planets.find(p => p.name === akName) || d9Planets[0];
  const karakamsaSignIdx = Math.max(0, ZODIAC_SIGNS.indexOf(akD9.sign));
  const karakamsaSign = ZODIAC_SIGNS[karakamsaSignIdx];
  const karakamsaSignHindi = HINDI_ZODIAC_SIGNS[karakamsaSignIdx];

  // Karakamsa Chart: D1 planets rotated so Karakamsa Sign becomes 1st House
  const karakamsaPlanets: PlanetaryPosition[] = [
    { name: "Ascendant", sign: karakamsaSign, degree: akD9.degree, house: 1, retrograde: false, rawLong: karakamsaSignIdx * 30 + akD9.degree },
    ...d1Planets
      .filter(p => p.name !== "Ascendant")
      .map(p => {
        const sIdx = Math.max(0, ZODIAC_SIGNS.indexOf(p.sign));
        return { ...p, house: ((sIdx - karakamsaSignIdx + 12) % 12) + 1 };
      }),
  ];

  // Swamsa Chart: D9 planets rotated so AK's Navamsa sign becomes 1st House
  const swamsaPlanets: PlanetaryPosition[] = [
    { name: "Ascendant", sign: karakamsaSign, degree: akD9.degree, house: 1, retrograde: false, rawLong: karakamsaSignIdx * 30 + akD9.degree },
    ...d9Planets
      .filter(p => p.name !== "Ascendant")
      .map(p => {
        const sIdx = Math.max(0, ZODIAC_SIGNS.indexOf(p.sign));
        return { ...p, house: ((sIdx - karakamsaSignIdx + 12) % 12) + 1 };
      }),
  ];

  const KARAKAMSA_THEMES: Record<number, string> = {
    0: "मेष कारकांश/स्वांश: साहसी, स्वतंत्र निर्णयकर्ता, प्रशासनिक एवं तकनीकी क्षेत्रों में नेतृत्व क्षमता।",
    1: "वृषभ कारकांश/स्वांश: स्थिर संपत्ति, कला-संगीत, बैंकिंग और विलासिता व वाणी से समृद्धि।",
    2: "मिथुन कारकांश/स्वांश: प्रखर बुद्धि, व्यापार, लेखन, मीडिया और बहुमुखी संचार कौशल।",
    3: "कर्क कारकांश/स्वांश: संवेदनशील, जनसेवा, चिकित्सा, कृषि/जल संबंधित व्यवसाय व आध्यात्मिक हृदय।",
    4: "सिंह कारकांश/स्वांश: राजसी स्वाभाव, सरकारी/प्रशासनिक अधिकार, नेतृत्व और उच्च सामाजिक सम्मान।",
    5: "कन्या कारकांश/स्वांश: सूक्ष्म विश्लेषण, लेखा, कानून, चिकित्सा या व्यापार प्रबंधन में निपुणता।",
    6: "तुला कारकांश/स्वांश: न्यायप्रिय, व्यापारिक साझेदारी, कूटनीति एवं कला-व्यापार में उन्नति।",
    7: "वृश्चिक कारकांश/स्वांश: गूढ़ शोध, चिकित्सा/सर्जरी, रहस्य विद्या और गहरी इच्छाशक्ति।",
    8: "धनु कारकांश/स्वांश: धर्मनिष्ठ, शिक्षण, परामर्श, कानून एवं उच्च ज्ञान से प्रतिष्ठा।",
    9: "मकर कारकांश/स्वांश: कर्मठ, निर्माण/उद्योग, दीर्घकालिक संगठन नेतृत्व और धैर्यपूर्ण सफलता।",
    10: "कुंभ कारकांश/स्वांश: नवाचार, विज्ञान-तकनीक, समाज कल्याण व जनसंपर्क से यश।",
    11: "मीन कारकांश/स्वांश: आध्यात्मिक उच्चता, परोपकार, शिक्षण एवं मोक्ष-साधना की प्रबल प्रवृत्ति।",
  };

  return {
    karakas,
    atmakarakaPlanet: akName,
    atmakarakaPlanetHindi: getHindiPlanetName(akName),
    karakamsaSign,
    karakamsaSignHindi,
    karakamsaPlanets,
    swamsaPlanets,
    interpretation: `आपकी कुंडली के आत्मकारक ग्रह ${getHindiPlanetName(akName)} हैं, जो नवांश (डी9) में ${karakamsaSignHindi} राशि में स्थित होकर कारकांश व स्वांश लग्न बना रहे हैं। ${KARAKAMSA_THEMES[karakamsaSignIdx] || ""}`,
  };
}

// 5. Shadbala (6-fold Planetary Strength in Virupas & Rupas)
export interface ShadbalaRow {
  planet: string;
  planetHindi: string;
  sthanaBala: number;
  digBala: number;
  kalaBala: number;
  chestaBala: number;
  naisargikaBala: number;
  drikBala: number;
  totalVirupas: number;
  totalRupas: number;
  requiredRupas: number;
  ratioPercent: number;
  isStrong: boolean;
  rank: number;
}

export function calculateShadbala(planets: PlanetaryPosition[], birthTime: string): ShadbalaRow[] {
  const exaltDeg: Record<string, number> = {
    Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200
  };
  const naisargika: Record<string, number> = {
    Sun: 60.0, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57
  };
  const requiredMap: Record<string, number> = {
    Sun: 6.5, Moon: 6.0, Mars: 5.0, Mercury: 7.0, Jupiter: 6.5, Venus: 5.5, Saturn: 5.0
  };
  // Digbala Peak House: 1 (Ju, Me), 4 (Mo, Ve), 7 (Sa), 10 (Su, Ma)
  const digPeakHouse: Record<string, number> = {
    Jupiter: 1, Mercury: 1, Moon: 4, Venus: 4, Saturn: 7, Sun: 10, Mars: 10
  };

  const asc = planets.find(p => p.name === "Ascendant") || planets[0];
  const sun = planets.find(p => p.name === "Sun")!;
  const moon = planets.find(p => p.name === "Moon")!;
  const sunLon = norm360(sun?.rawLong ?? 0);
  const moonLon = norm360(moon?.rawLong ?? 0);

  const timeMin = parseTimeToMinutes(birthTime);
  const isDayBirth = timeMin >= 360 && timeMin <= 1080;

  const rows: Omit<ShadbalaRow, 'rank'>[] = SEVEN_PLANETS.map(name => {
    const p = planets.find(x => x.name === name)!;
    const lon = norm360(p.rawLong ?? 0);
    const signIdx = Math.floor(lon / 30) % 12;

    // 1. Sthana Bala: Uchcha Bala + Dignity/Kendradi/Drekkana
    const debDeg = norm360(exaltDeg[name] + 180);
    let distFromDeb = Math.abs(lon - debDeg);
    if (distFromDeb > 180) distFromDeb = 360 - distFromDeb;
    const uchchaBala = (distFromDeb / 180) * 60;
    const dig = getPlanetaryDignity(name, signIdx);
    const vargaBala = dig.startsWith("Exalted") ? 90 : dig.startsWith("Moolatrikona") ? 75 : dig.startsWith("Own") ? 68 : dig.startsWith("Friend") ? 48 : dig.startsWith("Neutral") ? 35 : dig.startsWith("Enemy") ? 20 : 12;
    const kendradi = [1, 4, 7, 10].includes(p.house) ? 60 : [2, 5, 8, 11].includes(p.house) ? 30 : 15;
    const sthanaBala = Math.round((uchchaBala + vargaBala + kendradi) * 10) / 10;

    // 2. Dig Bala
    const diffHouse = Math.abs(p.house - digPeakHouse[name]);
    const minSteps = Math.min(diffHouse, 12 - diffHouse);
    const digBala = Math.round(((6 - minSteps) / 6) * 60 * 10) / 10;

    // 3. Kala Bala: Nathonnata + Paksha + Ayana
    const moonSunDist = norm360(moonLon - sunLon);
    const shuklaFrac = moonSunDist <= 180 ? moonSunDist / 180 : (360 - moonSunDist) / 180;
    const pakshaBala = ["Moon", "Jupiter", "Venus"].includes(name) ? shuklaFrac * 60 : (1 - shuklaFrac) * 60;
    const nathonnata = (name === "Mercury") ? 60 : (["Sun", "Jupiter", "Venus"].includes(name) ? (isDayBirth ? 50 : 20) : (isDayBirth ? 20 : 50));
    const kalaBala = Math.round((pakshaBala + nathonnata + 25) * 10) / 10;

    // 4. Chesta Bala
    let chestaBala = 30;
    if (name === "Sun") chestaBala = 30 + (sunLon <= 180 ? 25 : 10);
    else if (name === "Moon") chestaBala = shuklaFrac * 60;
    else if (p.retrograde) chestaBala = 58;
    else {
      let elong = Math.abs(lon - sunLon);
      if (elong > 180) elong = 360 - elong;
      chestaBala = 15 + (elong / 180) * 40;
    }
    chestaBala = Math.round(chestaBala * 10) / 10;

    // 5. Naisargika Bala
    const nais = naisargika[name];

    // 6. Drik Bala
    let drik = 0;
    SEVEN_PLANETS.forEach(otherName => {
      if (otherName === name) return;
      const op = planets.find(x => x.name === otherName);
      if (!op) return;
      const dist = ((p.house - op.house + 12) % 12);
      const aspects = [6];
      if (otherName === "Mars") aspects.push(3, 7);
      if (otherName === "Jupiter") aspects.push(4, 8);
      if (otherName === "Saturn") aspects.push(2, 9);
      if (aspects.includes(dist)) {
        const isBen = ["Jupiter", "Venus", "Mercury"].includes(otherName) || (otherName === "Moon" && shuklaFrac > 0.5);
        drik += isBen ? 15 : -10;
      }
    });
    const drikBala = Math.round(drik * 10) / 10;

    const totalVirupas = Math.round((sthanaBala + digBala + kalaBala + chestaBala + nais + drikBala) * 10) / 10;
    const totalRupas = Math.round((totalVirupas / 60) * 100) / 100;
    const req = requiredMap[name];
    const ratioPercent = Math.round((totalRupas / req) * 100);

    return {
      planet: name,
      planetHindi: getHindiPlanetName(name),
      sthanaBala,
      digBala,
      kalaBala,
      chestaBala,
      naisargikaBala: nais,
      drikBala,
      totalVirupas,
      totalRupas,
      requiredRupas: req,
      ratioPercent,
      isStrong: totalRupas >= req,
    };
  });

  // Assign rank (1 = highest totalRupas)
  const sortedByStrength = [...rows].sort((a, b) => b.totalRupas - a.totalRupas);
  return rows.map(r => ({
    ...r,
    rank: sortedByStrength.findIndex(x => x.planet === r.planet) + 1,
  }));
}

// 6. Gochar (Current Live Transit relative to Natal Moon)
export interface GocharPlanetRow {
  planet: string;
  planetHindi: string;
  transitSignHindi: string;
  degree: number;
  retrograde: boolean;
  houseFromMoon: number;
  status: 'शुभ' | 'अशुभ' | 'मध्यम';
  effect: string;
}

export interface GocharResult {
  transitDateStr: string;
  gocharPlanets: PlanetaryPosition[];
  rows: GocharPlanetRow[];
}

export function calculateGocharAnalysis(natalPlanets: PlanetaryPosition[], lat: number, lng: number): GocharResult {
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const transitAll = generateKundaliPlacements(now, timeStr, lat, lng);
  const natalMoon = natalPlanets.find(p => p.name === "Moon") || natalPlanets[1];
  const natalMoonSignIdx = Math.max(0, ZODIAC_SIGNS.indexOf(natalMoon.sign));

  // Gochar Chart rotated with Natal Moon sign as House 1 (Janma Rashi Gochar Chakra)
  const gocharPlanets: PlanetaryPosition[] = [
    { name: "Ascendant", sign: natalMoon.sign, degree: natalMoon.degree, house: 1, retrograde: false, rawLong: natalMoon.rawLong },
    ...transitAll
      .filter(p => p.name !== "Ascendant")
      .map(p => {
        const sIdx = Math.max(0, ZODIAC_SIGNS.indexOf(p.sign));
        return { ...p, house: ((sIdx - natalMoonSignIdx + 12) % 12) + 1 };
      }),
  ];

  const auspiciousHousesFromMoon: Record<string, number[]> = {
    Sun: [3, 6, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [3, 6, 11],
    Mercury: [2, 4, 6, 8, 10, 11],
    Jupiter: [2, 5, 7, 9, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Saturn: [3, 6, 11],
    Rahu: [3, 6, 11],
    Ketu: [3, 6, 11],
  };

  const rows: GocharPlanetRow[] = NINE_PLANETS.map(name => {
    const tp = transitAll.find(p => p.name === name)!;
    const tSignIdx = Math.max(0, ZODIAC_SIGNS.indexOf(tp.sign));
    const houseFromMoon = ((tSignIdx - natalMoonSignIdx + 12) % 12) + 1;
    const goodList = auspiciousHousesFromMoon[name] || [];
    const status: 'शुभ' | 'अशुभ' | 'मध्यम' = goodList.includes(houseFromMoon)
      ? 'शुभ'
      : [1, 5, 9, 10].includes(houseFromMoon)
        ? 'मध्यम'
        : 'अशुभ';

    const effect = status === 'शुभ'
      ? `गोचर में ${getHindiPlanetName(name)} जन्म चंद्र से ${houseFromMoon}वें भाव में होने से कार्यसिद्धि, लाभ और अनुकूल परिणाम दे रहे हैं।`
      : status === 'मध्यम'
        ? `जन्म चंद्र से ${houseFromMoon}वें भाव में गोचर मिश्रित व सामान्य फलदायी है; संतुलित प्रयास आवश्यक हैं।`
        : `जन्म चंद्र से ${houseFromMoon}वें भाव में गोचर के कारण धैर्य रखें एवं बड़े निर्णयों में सावधानी बरतें।`;

    return {
      planet: name,
      planetHindi: getHindiPlanetName(name),
      transitSignHindi: HINDI_ZODIAC_SIGNS[tSignIdx],
      degree: tp.degree,
      retrograde: tp.retrograde,
      houseFromMoon,
      status,
      effect,
    };
  });

  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();

  return {
    transitDateStr: `${dd}/${mm}/${yyyy} ${timeStr}`,
    gocharPlanets,
    rows,
  };
}

// 7. Panchadha Maitri Chakra (Natural + Temporary = Compound Friendship)
export interface MaitriMatrix {
  planets: string[];
  planetsHindi: string[];
  panchadha: Record<string, Record<string, string>>;
}

export function calculatePanchadhaMaitri(planets: PlanetaryPosition[]): MaitriMatrix {
  const naturalFriends: Record<string, string[]> = {
    Sun: ["Moon", "Mars", "Jupiter"],
    Moon: ["Sun", "Mercury"],
    Mars: ["Sun", "Moon", "Jupiter"],
    Mercury: ["Sun", "Venus"],
    Jupiter: ["Sun", "Moon", "Mars"],
    Venus: ["Mercury", "Saturn"],
    Saturn: ["Mercury", "Venus"],
  };
  const naturalEnemies: Record<string, string[]> = {
    Sun: ["Venus", "Saturn"],
    Moon: [],
    Mars: ["Mercury"],
    Mercury: ["Moon"],
    Jupiter: ["Mercury", "Venus"],
    Venus: ["Sun", "Moon"],
    Saturn: ["Sun", "Moon", "Mars"],
  };

  const panchadha: Record<string, Record<string, string>> = {};
  SEVEN_PLANETS.forEach(p1Name => {
    panchadha[p1Name] = {};
    const p1 = planets.find(x => x.name === p1Name);
    SEVEN_PLANETS.forEach(p2Name => {
      if (p1Name === p2Name) {
        panchadha[p1Name][p2Name] = "-";
        return;
      }
      const p2 = planets.find(x => x.name === p2Name);
      if (!p1 || !p2) {
        panchadha[p1Name][p2Name] = "सम";
        return;
      }
      const natScore = naturalFriends[p1Name]?.includes(p2Name) ? 1 : naturalEnemies[p1Name]?.includes(p2Name) ? -1 : 0;
      const rel = ((p2.house - p1.house + 12) % 12) + 1;
      const tempScore = [2, 3, 4, 10, 11, 12].includes(rel) ? 1 : -1;
      const sum = natScore + tempScore;
      panchadha[p1Name][p2Name] =
        sum === 2 ? "अधिमित्र" :
        sum === 1 ? "मित्र" :
        sum === 0 ? "सम" :
        sum === -1 ? "शत्रु" : "अधिशत्रु";
    });
  });

  return {
    planets: SEVEN_PLANETS,
    planetsHindi: SEVEN_PLANETS.map(getHindiPlanetName),
    panchadha,
  };
}

// 8. Planetary Aspects & Bhava Madhya Drishti Table
export interface AspectRow {
  planet: string;
  planetHindi: string;
  fromHouse: number;
  aspectedHouses: number[];
  aspectedPlanetsHindi: string[];
  bhavaMadhyaDegStr: string;
}

export function calculateAspectsAndBhavaMadhya(
  planets: PlanetaryPosition[],
  bhavaTable: ChalitBhavaRow[]
): AspectRow[] {
  return NINE_PLANETS.map(name => {
    const p = planets.find(x => x.name === name)!;
    const h = p.house;
    const offsets = [6]; // 7th aspect
    if (name === "Mars") offsets.push(3, 7); // 4th & 8th
    else if (name === "Jupiter" || name === "Rahu" || name === "Ketu") offsets.push(4, 8); // 5th & 9th
    else if (name === "Saturn") offsets.push(2, 9); // 3rd & 10th

    const aspectedHouses = offsets.map(off => ((h - 1 + off) % 12) + 1);
    const aspectedPlanets = planets
      .filter(other => other.name !== "Ascendant" && other.name !== name && aspectedHouses.includes(other.house))
      .map(other => getHindiPlanetName(other.name));

    const bhavaRow = bhavaTable.find(b => b.house === h);
    return {
      planet: name,
      planetHindi: getHindiPlanetName(name),
      fromHouse: h,
      aspectedHouses,
      aspectedPlanetsHindi: aspectedPlanets,
      bhavaMadhyaDegStr: bhavaRow ? bhavaRow.midStr : "-",
    };
  });
}

// 9. Avakahada Chakra & Ghatak Chakra
export interface AvakahadaGhatakResult {
  avakahada: { label: string; value: string }[];
  ghatak: { label: string; value: string }[];
}

export function calculateAvakahadaAndGhatak(planets: PlanetaryPosition[]): AvakahadaGhatakResult {
  const moon = planets.find(p => p.name === "Moon") || planets[1];
  const moonRaw = norm360(moon.rawLong ?? 0);
  const moonSignIdx = Math.floor(moonRaw / 30) % 12;
  const nakIdx = Math.floor(moonRaw / (360 / 27)) % 27;
  const pada = Math.floor((moonRaw % (360 / 27)) / (360 / 108)) + 1;

  // Payas based on Moon house in D1 (or Nakshatra group): classical Paya by Nakshatra / House
  const paya = [1, 6, 11].includes(moon.house) ? "स्वर्ण (Gold)" : [2, 5, 9].includes(moon.house) ? "रजत (Silver)" : [3, 7, 10].includes(moon.house) ? "ताम्र (Copper)" : "लौह (Iron)";
  const varna = [3, 7, 11].includes(moonSignIdx) ? "ब्राह्मण" : [0, 4, 8].includes(moonSignIdx) ? "क्षत्रिय" : [1, 5, 9].includes(moonSignIdx) ? "वैश्य" : "शूद्र";
  const vashya = [0, 1].includes(moonSignIdx) ? "चतुष्पद" : [2, 5, 6, 10].includes(moonSignIdx) ? "मानव (द्विपद)" : [4].includes(moonSignIdx) ? "वनचर" : [3, 11].includes(moonSignIdx) ? "जलचर" : [7].includes(moonSignIdx) ? "कीट" : moonSignIdx === 8 ? "द्विपद-चतुष्पद" : "जलचर-चतुष्पद";
  const yoniNames = [
    "अश्व", "गज", "मेष", "सर्प", "श्वान", "मार्जार", "मूषक", "गौ", "महिष",
    "व्याघ्र", "मृग", "वानर", "नकुल", "सिंह"
  ];
  const yoniIdx = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1][nakIdx];
  const gana = [0, 4, 6, 7, 12, 14, 16, 21, 26].includes(nakIdx) ? "देव" : [1, 3, 5, 10, 11, 19, 20, 24, 25].includes(nakIdx) ? "मनुष्य" : "राक्षस";
  const nadi = nakIdx % 3 === 0 ? "आदि" : nakIdx % 3 === 1 ? "मध्य" : "अंत्य";
  const tatva = [0, 4, 8].includes(moonSignIdx) ? "अग्नि" : [1, 5, 9].includes(moonSignIdx) ? "पृथ्वी" : [2, 6, 10].includes(moonSignIdx) ? "वायु" : "जल";
  const nakSyllables = [
    ["चू","चे","चो","ला"], ["ली","लू","ले","लो"], ["अ","ई","उ","ए"], ["ओ","वा","वी","वू"],
    ["वे","वो","का","की"], ["कू","घ","ङ","छ"], ["के","को","हा","ही"], ["हू","हे","हो","डा"],
    ["डी","डू","डे","डो"], ["मा","मी","मू","मे"], ["मो","टा","टी","टू"], ["टे","टो","पा","पी"],
    ["पू","ष","ण","ठ"], ["पे","पो","रा","री"], ["रू","रे","रो","ता"], ["ती","तू","ते","तो"],
    ["ना","नी","नू","ने"], ["नो","या","यी","यू"], ["ये","यो","भा","भी"], ["भू","धा","फा","ढा"],
    ["भे","भो","जा","जी"], ["खी","खू","खे","खो"], ["गा","गी","गू","गे"], ["गो","सा","सी","सू"],
    ["से","सो","दा","दी"], ["दू","थ","झ","ञ"], ["दे","दो","चा","ची"]
  ];
  const namakshar = nakSyllables[nakIdx][pada - 1];
  const rashiLord = getHindiPlanetName(SIGN_LORDS[moonSignIdx]);

  const avakahada = [
    { label: "पाया", value: paya },
    { label: "वर्ण", value: varna },
    { label: "योनि", value: yoniNames[yoniIdx] },
    { label: "गण", value: gana },
    { label: "वश्य", value: vashya },
    { label: "नाड़ी", value: nadi },
    { label: "तत्व", value: tatva },
    { label: "चन्द्र राशि व स्वामी", value: `${HINDI_ZODIAC_SIGNS[moonSignIdx]} (${rashiLord})` },
    { label: "नक्षत्र व चरण", value: `${HINDI_NAKSHATRAS[nakIdx]} (चरण ${pada})` },
    { label: "नामाक्षर", value: namakshar },
    { label: "नक्षत्र स्वामी", value: getHindiPlanetName(NAKSHATRA_LORDS[nakIdx % 9]) },
    { label: "युज्जा", value: [0, 3, 6].includes(nakIdx % 9) ? "अंत्य" : "मध्य" },
  ];

  // Ghatak Chakra by Moon Sign (Classical Muhurta Chintamani)
  const ghatakTable: Record<number, { masa: string; tithi: string; day: string; nak: string; yoga: string; karana: string; prahar: string; moon: string }> = {
    0:  { masa: "कार्तिक", tithi: "1, 6, 11 (नंदा)", day: "रविवार", nak: "मघा", yoga: "विष्कुम्भ", karana: "बव", prahar: "1", moon: "मेष" },
    1:  { masa: "मार्गशीर्ष", tithi: "5, 10, 15 (पूर्णा)", day: "शनिवार", nak: "हस्त", yoga: "अतिगंड", karana: "बालव", prahar: "4", moon: "वृश्चिक" },
    2:  { masa: "आषाढ़", tithi: "2, 7, 12 (भद्रा)", day: "सोमवार", nak: "स्वाती", yoga: "शूल", karana: "कौलव", prahar: "2", moon: "कुंभ" },
    3:  { masa: "पौष", tithi: "2, 7, 12 (भद्रा)", day: "बुधवार", nak: "अनुराधा", yoga: "ध्रुव", karana: "तैतिल", prahar: "3", moon: "मकर" },
    4:  { masa: "आषाढ़", tithi: "3, 8, 13 (जया)", day: "शनिवार", nak: "मूल", yoga: "गंड", karana: "गर", prahar: "1", moon: "मकर" },
    5:  { masa: "भाद्रपद", tithi: "5, 10, 15 (पूर्णा)", day: "शनिवार", nak: "श्रवण", yoga: "व्याघात", karana: "वणिज", prahar: "2", moon: "मीन" },
    6:  { masa: "माघ", tithi: "4, 9, 14 (रिक्ता)", day: "गुरुवार", nak: "शतभिषा", yoga: "वज्र", karana: "विष्टि", prahar: "4", moon: "धनु" },
    7:  { masa: "आश्विन", tithi: "1, 6, 11 (नंदा)", day: "शुक्रवार", nak: "रेवती", yoga: "व्यतीपात", karana: "किंस्तुघ्न", prahar: "1", moon: "वृषभ" },
    8:  { masa: "फाल्गुन", tithi: "3, 8, 13 (जया)", day: "शुक्रवार", nak: "अश्विनी", yoga: "परिघ", karana: "शकुनि", prahar: "3", moon: "कन्या" },
    9:  { masa: "वैशाख", tithi: "4, 9, 14 (रिक्ता)", day: "मंगलवार", nak: "रोहिणी", yoga: "वैधृति", karana: "चतुष्पद", prahar: "4", moon: "कर्क" },
    10: { masa: "चैत्र", tithi: "3, 8, 13 (जया)", day: "गुरुवार", nak: "आर्द्रा", yoga: "व्यतीपात", karana: "नाग", prahar: "3", moon: "मिथुन" },
    11: { masa: "ज्येष्ठ", tithi: "5, 10, 15 (पूर्णा)", day: "शुक्रवार", nak: "आश्लेषा", yoga: "आयुष्मान", karana: "बव", prahar: "4", moon: "सिंह" },
  };
  const g = ghatakTable[moonSignIdx];
  const ghatak = [
    { label: "घातक मास", value: g.masa },
    { label: "घातक तिथि", value: g.tithi },
    { label: "घातक दिन (वार)", value: g.day },
    { label: "घातक नक्षत्र", value: g.nak },
    { label: "घातक योग", value: g.yoga },
    { label: "घातक करण", value: g.karana },
    { label: "घातक प्रहर", value: g.prahar },
    { label: "घातक चन्द्र राशि", value: g.moon },
  ];

  return { avakahada, ghatak };
}

// 10. Shubh-Ashubh Vichar (Favourable & Unfavourable Analysis)
export interface ShubhAshubhResult {
  favourablePlanets: string;
  yogakaraka: string;
  marakaPlanets: string;
  badhakaDetails: string;
  luckyNumbers: string;
  favourableDays: string;
  favourableMetals: string;
  favourableGems: string;
  unfavourableSummary: string;
}

export function calculateShubhAshubh(planets: PlanetaryPosition[]): ShubhAshubhResult {
  const asc = planets.find(p => p.name === "Ascendant") || planets[0];
  const ascIdx = Math.max(0, ZODIAC_SIGNS.indexOf(asc.sign));
  const lordOf = (h: number) => SIGN_LORDS[(ascIdx + h - 1) % 12];

  const lagnaL = lordOf(1), fifthL = lordOf(5), ninthL = lordOf(9);
  const secondL = lordOf(2), seventhL = lordOf(7);
  const favSet = Array.from(new Set([lagnaL, fifthL, ninthL])).map(getHindiPlanetName).join(", ");
  const ykCandidates = [1, 4, 5, 7, 9, 10].map(lordOf);
  const ykSet = Array.from(new Set(ykCandidates.filter(n => ykCandidates.filter(x => x === n).length >= 2 && ( [1, 4, 7, 10].some(k => lordOf(k) === n) && [5, 9].some(t => lordOf(t) === n) ))));
  const yogakaraka = ykSet.length ? ykSet.map(getHindiPlanetName).join(", ") : `${getHindiPlanetName(ninthL)} एवं ${getHindiPlanetName(fifthL)}`;
  const marakaSet = Array.from(new Set([secondL, seventhL])).map(getHindiPlanetName).join(", ");

  // Badhaka rule: Moveable (0,3,6,9)->11th, Fixed (1,4,7,10)->9th, Dual (2,5,8,11)->7th
  const badhakaHouse = [0, 3, 6, 9].includes(ascIdx) ? 11 : [1, 4, 7, 10].includes(ascIdx) ? 9 : 7;
  const badhakaLord = getHindiPlanetName(lordOf(badhakaHouse));

  const lagnaMeta: { numbers: string; days: string; metals: string; gems: string; avoid: string }[] = [
    { numbers: "1, 3, 9", days: "मंगलवार, रविवार, गुरुवार", metals: "ताँबा, सोना", gems: "मूंगा, पुखराज", avoid: "शनिवार व नीलम से सावधानी; 6वें/8वें स्वामी बुध-शुक्र की दशा में संयम रखें।" },
    { numbers: "2, 6, 8", days: "शुक्रवार, शनिवार, बुधवार", metals: "चाँदी, प्लैटिनम", gems: "हीरा / ओपल, नीलम", avoid: "बृहस्पति (8वें/11वें स्वामी) व मंगलवार के क्रोधावेश से बचें।" },
    { numbers: "3, 5, 6", days: "बुधवार, शुक्रवार, शनिवार", metals: "काँसा, सोना", gems: "पन्ना, हीरा", avoid: "मंगल व सूर्य के विवादों से बचें; अष्टमेश शनि के विलंब में धैर्य रखें।" },
    { numbers: "2, 7, 9", days: "सोमवार, मंगलवार, गुरुवार", metals: "चाँदी, सोना", gems: "मोती, मूंगा, पुखराज", avoid: "शनि-बुध के अनावश्यक तनाव व राहु-काल के निर्णयों से बचें।" },
    { numbers: "1, 5, 9", days: "रविवार, मंगलवार, गुरुवार", metals: "सोना, ताँबा", gems: "माणिक्य, मूंगा", avoid: "शनि-शुक्र की शत्रुतापूर्ण दशा में अहंकार व कानूनी उलझन से बचें।" },
    { numbers: "5, 6, 1", days: "बुधवार, शुक्रवार, शनिवार", metals: "काँसा, चाँदी", gems: "पन्ना, ओपल", avoid: "मंगल (3रे/8वें स्वामी) व चंद्र के अनावश्यक व्यय से सावधानी बरतें।" },
    { numbers: "6, 5, 8", days: "शुक्रवार, शनिवार, बुधवार", metals: "चाँदी, हीरा-तत्व", gems: "ओपल / हीरा, पन्ना", avoid: "गुरु (3रे/6वें स्वामी) व सूर्य के अत्यधिक जोखिम से बचें।" },
    { numbers: "9, 2, 3", days: "मंगलवार, गुरुवार, सोमवार", metals: "ताँबा, सोना", gems: "मूंगा, मोती, पुखराज", avoid: "बुध (8वें/11वें स्वामी) व शुक्र के प्रलोभन से सावधान रहें।" },
    { numbers: "3, 1, 9", days: "गुरुवार, रविवार, मंगलवार", metals: "सोना, पीतल", gems: "पुखराज, माणिक्य", avoid: "शुक्र (6वें/11वें स्वामी) व बुध की जल्दबाजी में निर्णय से बचें।" },
    { numbers: "8, 6, 5", days: "शनिवार, शुक्रवार, बुधवार", metals: "लोहा, अष्टधातु", gems: "नीलम (जाँच उपरांत), पन्ना", avoid: "सूर्य (8वें स्वामी) व गुरु के अनावश्यक खर्च से सावधानी रखें।" },
    { numbers: "8, 5, 6", days: "शनिवार, शुक्रवार, बुधवार", metals: "लोहा, काँसा", gems: "नीलम / नीली, ओपल", avoid: "चंद्र (6वें स्वामी) व गुरु की अति महत्वाकांक्षा से बचें।" },
    { numbers: "3, 2, 9", days: "गुरुवार, सोमवार, मंगलवार", metals: "सोना, चाँदी", gems: "पुखराज, मोती, मूंगा", avoid: "शुक्र (3रे/8वें स्वामी) व शनि की आलस्य प्रवृत्ति से बचें।" },
  ];
  const m = lagnaMeta[ascIdx];

  return {
    favourablePlanets: favSet,
    yogakaraka,
    marakaPlanets: marakaSet,
    badhakaDetails: `भाव ${badhakaHouse} — बाधकेश ${badhakaLord}`,
    luckyNumbers: m.numbers,
    favourableDays: m.days,
    favourableMetals: m.metals,
    favourableGems: m.gems,
    unfavourableSummary: m.avoid,
  };
}
