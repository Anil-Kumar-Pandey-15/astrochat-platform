// Vedic Astrology and Panchang Calculation Engine
// Built using astronomical equations, spherical trigonometry, and traditional Vedic scriptures.

export interface PlanetaryPosition {
  name: string;
  sign: string;
  degree: number;
  house: number;
  retrograde: boolean;
  rawLong?: number;
}

export interface PanchangData {
  date: string;
  sunrise: string;
  sunset: string;
  localNoon: string;
  divamaan: string; // In Ghati-Pal
  ratrimaan: string; // In Ghati-Pal
  tithi: string;
  tithiNum: number;
  paksha: 'Shukla' | 'Krishna';
  vaar: string;
  nakshatra: string;
  nakshatraNum: number;
  nakshatraPada: number;
  nakshatraLords: string;
  yoga: string;
  yogaEndTime?: string;
  yogaNextName?: string;
  karana: string;
  karanaEndTime?: string;
  karanaNextName?: string;
  karanaSecondEndTime?: string;
  karanaThirdName?: string;
  bhadraInfo?: string;
  bhadraActive?: boolean;
  anandadiYoga?: string;
  rashiMoon: string;
  rashiMoonEndTime?: string;
  rashiMoonNext?: string;
  currentRashiMoon?: string;
  currentTithi?: string;
  currentNakshatra?: string;
  currentNakshatraPada?: number;
  currentYoga?: string;
  currentKarana?: string;
  rashiSun: string;
  spashtaSurya?: string;
  spashtaChandra?: string;
  ayan: 'Uttarayana' | 'Dakshinayana';
  gola?: string;
  ritu?: string;
  solarMonth: string;
  lunarMonth: string;
  lunarMonthAmanta?: string;
  vikramSamvat: number;
  shakaSamvat: number;
  kaliSamvat?: number;
  panchak: boolean;
  panchakInfo?: string;
  gandmool: boolean;
  mandiTime: string;
  gulikaTime: string;
  brahmaMuhurta?: string;
  godhuliMuhurta?: string;
  nishitaMuhurta?: string;
  tithiEndTime?: string;
  tithiNextName?: string;
  nakshatraEndTime?: string;
  nakshatraNextName?: string;
}

export interface MuhuratSegment {
  name: string;
  time: string;
  isAuspicious: boolean;
  nature: string;
}

export interface ChoghadiyaSegment {
  name: string;
  time: string;
  ruler: string;
  quality: 'Amrit' | 'Shubh' | 'Labh' | 'Chal' | 'Udveg' | 'Rog' | 'Kaal';
  isAuspicious: boolean;
}

export interface HoraSegment {
  hourNum: number;
  time: string;
  ruler: string;
  favorableActivities: string[];
}

export interface KootaDetailItem {
  key: string;
  name: string;
  area: string;
  brideValue: string;
  groomValue: string;
  maxScore: number;
  score: number;
  status: string;
  explanation: string;
}

export interface GunaMilanResult {
  score: number;
  maxScore: number;
  varnaScore: number;
  vashyaScore: number;
  taraScore: number;
  yoniScore: number;
  maitriScore: number;
  ganaScore: number;
  bhakootScore: number;
  nadiScore: number;
  nadiDosha: boolean;
  bhakootDosha: boolean;
  manglikMatch: string;
  compatibilityPercentage: number;
  prediction: string;
  details?: KootaDetailItem[];
}

// Constant arrays
export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Moola", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

export const NAKSHATRA_LORDS = [
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"
];

export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

export const HINDI_ZODIAC_SIGNS = [
  "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या",
  "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"
];

export const HINDI_PLANET_NAMES: Record<string, string> = {
  Ascendant: "लग्न",
  Sun: "सूर्य",
  Moon: "चंद्रमा",
  Mars: "मंगल",
  Mercury: "बुध",
  Jupiter: "बृहस्पति",
  Venus: "शुक्र",
  Saturn: "शनि",
  Rahu: "राहु",
  Ketu: "केतु"
};

export function getHindiPlanetName(name: string): string {
  return HINDI_PLANET_NAMES[name] || name;
}

export function getHindiSignName(signName: string): string {
  const idx = ZODIAC_SIGNS.indexOf(signName);
  return idx >= 0 ? HINDI_ZODIAC_SIGNS[idx] : signName;
}

export function getHindiDignity(dignity: string): string {
  const match = dignity.match(/\(([^)]+)\)/);
  return match ? match[1] : dignity;
}

export function getHindiParenTitle(title: string): string {
  return title.replace(/\s*\([^)]*\)/g, "").trim();
}

export function localizeDegreeSignStr(val: string, toHindi: boolean): string {
  if (!toHindi || !val) return val;
  let out = val;
  ZODIAC_SIGNS.forEach((en, idx) => {
    if (out.includes(en)) {
      out = out.replace(en, HINDI_ZODIAC_SIGNS[idx]);
    }
  });
  return out;
}

export const HINDI_NAKSHATRAS = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशीर्ष", "आर्द्रा",
  "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्वाफाल्गुनी", "उत्तराफाल्गुनी",
  "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा",
  "पूर्वाभाद्रपद", "उत्तराभाद्रपद", "रेवती"
];

export const LUNAR_MONTHS = [
  "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
  "Ashvina", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"
];

export const HINDI_LUNAR_MONTHS = [
  "चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद",
  "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"
];

// Chaldean Planetary Order (for Hora calculations)
const PLANETARY_ORDER = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];

// Utility to convert time string (HH:MM) to fraction
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const cleaned = timeStr.trim().toUpperCase();
  const isPM = cleaned.endsWith("PM");
  const isAM = cleaned.endsWith("AM");
  let numericPart = cleaned;
  if (isPM || isAM) {
    numericPart = cleaned.slice(0, -2).trim();
  }
  const parts = numericPart.split(':');
  let h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  if (isPM && h < 12) {
    h += 12;
  } else if (isAM && h === 12) {
    h = 0;
  }
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const rounded = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function utcMidnightMs(year: number, monthIndex: number, day: number): number {
  const dt = new Date(0);
  dt.setUTCFullYear(year, monthIndex, day);
  dt.setUTCHours(0, 0, 0, 0);
  return dt.getTime();
}

// NASA Espenak & Meeus Delta-T approximation (seconds) valid from -500 to +3000+
function getDeltaTDays(d: number): number {
  const year = 2000.0 + d / 365.25;
  let dtSec = 69.0;
  if (year < 500) {
    const u = (year - 1820) / 100;
    dtSec = -20 + 32 * u * u;
  } else if (year < 1600) {
    const u = (year - 1000) / 100;
    dtSec = 1574.2 - 556.01 * u + 71.23472 * u * u + 0.319781 * u * u * u - 0.8503463 * Math.pow(u, 4);
  } else if (year < 1800) {
    const t = year - 1600;
    dtSec = 120 - 0.9808 * t - 0.01532 * t * t + (t * t * t) / 7129;
  } else if (year < 1900) {
    const t = (year - 1900) / 100;
    dtSec = -2.79 + 1.494119 * (year - 1860) - 0.0598939 * Math.pow(year - 1860, 2) + 0.0061966 * Math.pow(year - 1860, 3);
    if (year < 1860) {
      const u = year - 1800;
      dtSec = 13.72 - 0.332447 * u + 0.0068612 * u * u + 0.0041116 * u * u * u - 0.00037436 * Math.pow(u, 4);
    }
    void t;
  } else if (year < 2005) {
    const t = year - 2000;
    dtSec = 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * Math.pow(t, 4);
    if (year < 1986) {
      const u = year - 1950;
      dtSec = 29.07 + 0.407 * u - (u * u) / 233 + (u * u * u) / 2547;
    }
    if (year < 1920) {
      const u = year - 1900;
      dtSec = -2.79 + 1.494119 * u - 0.0598939 * u * u + 0.0061966 * u * u * u;
    }
  } else if (year <= 2050) {
    const t = year - 2000;
    dtSec = 62.92 + 0.32217 * t + 0.005589 * t * t;
  } else if (year <= 2150) {
    const u = (year - 1820) / 100;
    dtSec = -20 + 32 * u * u - 0.5628 * (2150 - year);
  } else {
    const u = (year - 1820) / 100;
    dtSec = -20 + 32 * u * u;
  }
  return dtSec / 86400.0;
}

// 1. Sunrise/Sunset using NOAA / Meeus Spherical Trigonometry
export function calculateSunriseSunset(date: Date, latitude: number, longitude: number, timezoneOffset: number = 5.5) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const jdMidnightUTC = 2440587.5 + utcMidnightMs(year, month, day) / 86400000.0;

  const computeSolarAtLocalMinutes = (localMinutes: number) => {
    const jd = jdMidnightUTC + (localMinutes - timezoneOffset * 60) / 1440.0;
    const T = (jd - 2451545.0) / 36525.0;
    const L0 = ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360;
    const M = ((357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360 + 360) % 360;
    const e = 0.016708634 - 0.000042037 * T;
    const Mrad = M * Math.PI / 180;
    const C =
      (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
      (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
      0.000289 * Math.sin(3 * Mrad);
    const sunTrue = L0 + C;
    const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    const lambda = sunTrue - 0.00569 - 0.00478 * Math.sin(omega);
    const eps0 = 23 + (26 + (21.448 - 46.815 * T) / 60) / 60;
    const eps = eps0 + 0.00256 * Math.cos(omega);

    const epsRad = eps * Math.PI / 180;
    const lambdaRad = lambda * Math.PI / 180;
    const L0Rad = L0 * Math.PI / 180;
    const yVar = Math.pow(Math.tan(epsRad / 2), 2);
    const eqTime =
      (4 * 180 / Math.PI) *
      (yVar * Math.sin(2 * L0Rad) -
        2 * e * Math.sin(Mrad) +
        4 * e * yVar * Math.sin(Mrad) * Math.cos(2 * L0Rad) -
        0.5 * yVar * yVar * Math.sin(4 * L0Rad) -
        1.25 * e * e * Math.sin(2 * Mrad));

    const decl = Math.asin(Math.sin(epsRad) * Math.sin(lambdaRad));
    const latRad = latitude * Math.PI / 180;
    const zenithRad = 90.833 * Math.PI / 180; // 34' refraction + 16' semidiameter
    const cosH = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decl)) / (Math.cos(latRad) * Math.cos(decl));

    let haDeg = 90.0;
    if (cosH >= -1 && cosH <= 1) {
      haDeg = Math.acos(cosH) * 180 / Math.PI;
    } else if (cosH < -1) {
      haDeg = 180.0;
    } else {
      haDeg = 0.0;
    }

    const solarNoonMin = 720 - 4 * longitude - eqTime + timezoneOffset * 60;
    return {
      solarNoonMin,
      haMin: haDeg * 4
    };
  };

  // Two-pass iterative refinement for sunrise, sunset, and solar noon
  const pass1Sr = computeSolarAtLocalMinutes(6 * 60);
  const pass2Sr = computeSolarAtLocalMinutes(pass1Sr.solarNoonMin - pass1Sr.haMin);
  const sunriseMinutes = pass2Sr.solarNoonMin - pass2Sr.haMin;

  const pass1Ss = computeSolarAtLocalMinutes(18 * 60);
  const pass2Ss = computeSolarAtLocalMinutes(pass1Ss.solarNoonMin + pass1Ss.haMin);
  const sunsetMinutes = pass2Ss.solarNoonMin + pass2Ss.haMin;

  const passNoon = computeSolarAtLocalMinutes(12 * 60);
  const localNoonMinutes = passNoon.solarNoonMin;

  return {
    sunrise: formatMinutesTo12HourTime(sunriseMinutes),
    sunset: formatMinutesTo12HourTime(sunsetMinutes),
    localNoon: formatMinutesTo12HourTime(localNoonMinutes),
    sunriseRaw: sunriseMinutes,
    sunsetRaw: sunsetMinutes,
    localNoonRaw: localNoonMinutes
  };
}

// 2. Divamaan and Ratrimaan calculations
export function calculateDivamaanRatrimaan(sunriseMinutes: number, sunsetMinutes: number) {
  // Length of day in minutes
  const dayLength = sunsetMinutes - sunriseMinutes;
  const nightLength = 24 * 60 - dayLength;

  // Convert to Ghati-Pal: 24 minutes = 1 Ghati, 24 seconds = 1 Pal (1 hour = 2.5 Ghati)
  const dayGhati = Math.floor(dayLength / 24);
  const dayPal = Math.floor((dayLength % 24) * 2.5);

  const nightGhati = Math.floor(nightLength / 24);
  const nightPal = Math.floor((nightLength % 24) * 2.5);

  return {
    divamaan: `${dayGhati} घटी ${dayPal} पल`,
    ratrimaan: `${nightGhati} घटी ${nightPal} पल`,
    dayLengthMinutes: dayLength,
    nightLengthMinutes: nightLength
  };
}

// 3. 30 daily Mahamuhurats
export function calculateMahamuhurats(sunriseMinutes: number, sunsetMinutes: number) {
  const dayLength = sunsetMinutes - sunriseMinutes;
  const nightLength = 24 * 60 - dayLength;

  const daySegment = dayLength / 15;
  const nightSegment = nightLength / 15;

  const dayNames = [
    { name: "रुद्र", nature: "अशुभ / Ashubha", isAuspicious: false },
    { name: "सर्प", nature: "अशुभ / Ashubha", isAuspicious: false },
    { name: "मित्र", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "पितृ", nature: "सामान्य / General", isAuspicious: true },
    { name: "वसु", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "वाराह", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "विश्वेदेवा", nature: "सामान्य / General", isAuspicious: true },
    { name: "अभिजीत", nature: "परम शुभ / Extremely Auspicious", isAuspicious: true },
    { name: "विधि", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "शतमुखी", nature: "सामान्य / General", isAuspicious: true },
    { name: "पुरुहूत", nature: "सामान्य / General", isAuspicious: true },
    { name: "वाहिनी", nature: "अशुभ / Ashubha", isAuspicious: false },
    { name: "वरुण", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "अर्यमा", nature: "सामान्य / General", isAuspicious: true },
    { name: "भग", nature: "अशुभ / Ashubha", isAuspicious: false }
  ];

  const nightNames = [
    { name: "गिरीश", nature: "सामान्य / General", isAuspicious: true },
    { name: "अजपाद", nature: "अशुभ / Ashubha", isAuspicious: false },
    { name: "अहिरबुध्न्य", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "पूषा", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "अश्विनी", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "यम", nature: "अशुभ / Ashubha", isAuspicious: false },
    { name: "अग्नि", nature: "सामान्य / General", isAuspicious: true },
    { name: "विधाता", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "चंदा", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "अदिति", nature: "शुभ / Shubh", isAuspicious: true },
    { name: "जीव / गुरु", nature: "परम शुभ / Extremely Auspicious", isAuspicious: true },
    { name: "विष्णु", nature: "परम शुभ / Extremely Auspicious", isAuspicious: true },
    { name: "युति", nature: "सामान्य / General", isAuspicious: true },
    { name: "ब्रह्मा", nature: "परम शुभ / Extremely Auspicious", isAuspicious: true },
    { name: "समुद्र", nature: "शुभ / Shubh", isAuspicious: true }
  ];

  const muhurats: MuhuratSegment[] = [];

  // Day muhurats
  for (let i = 0; i < 15; i++) {
    const start = sunriseMinutes + i * daySegment;
    const end = start + daySegment;
    muhurats.push({
      name: dayNames[i].name,
      time: `${formatMinutesTo12HourTime(start)} - ${formatMinutesTo12HourTime(end)}`,
      isAuspicious: dayNames[i].isAuspicious,
      nature: dayNames[i].nature
    });
  }

  // Night muhurats
  for (let i = 0; i < 15; i++) {
    const start = sunsetMinutes + i * nightSegment;
    const end = start + nightSegment;
    muhurats.push({
      name: nightNames[i].name,
      time: `${formatMinutesTo12HourTime(start)} - ${formatMinutesTo12HourTime(end)}`,
      isAuspicious: nightNames[i].isAuspicious,
      nature: nightNames[i].nature
    });
  }

  return muhurats;
}

// 4. Daily Hora Calculator
export function calculateHora(sunriseMinutes: number, weekdayIndex: number) {
  // Day of week index: 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
  // Map weekday index to Chaldean ruling planet index
  const vaarRulers = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const startRuler = vaarRulers[weekdayIndex];
  const startIndex = PLANETARY_ORDER.indexOf(startRuler);

  const horaLength = 60; // 1 standard hour approximate segment
  const horaList: HoraSegment[] = [];

  const favorableMap: Record<string, string[]> = {
    Sun: ["Administration", "Government works", "Applying for jobs", "Meeting authorities"],
    Moon: ["Travel", "Arts & music", "Public relations", "Creative works", "Farming"],
    Mars: ["Sports", "Land dealings", "Machinery works", "Debates", "Initiating lawsuit"],
    Mercury: ["Education", "Business trade", "Writing", "Learning new crafts", "Signing contracts"],
    Jupiter: ["Marriage", "Wealth investments", "Spiritual practices", "Education start", "Pilgrimage"],
    Venus: ["Purchase of vehicle", "Dressing & jewelry", "Romance", "Entertainment", "Arts"],
    Saturn: ["House cleaning", "Laying foundation", "Service works", "Handling ancient items"]
  };

  for (let i = 0; i < 24; i++) {
    const currentRulerIndex = (startIndex + i) % 7;
    const planetName = PLANETARY_ORDER[currentRulerIndex];
    const startTime = sunriseMinutes + i * 60;
    const endTime = startTime + 60;

    horaList.push({
      hourNum: i + 1,
      time: `${formatMinutesTo12HourTime(startTime)} - ${formatMinutesTo12HourTime(endTime)}`,
      ruler: planetName,
      favorableActivities: favorableMap[planetName] || []
    });
  }

  return horaList;
}

// 5. Daily Choghadiya Calculator
export function calculateChoghadiya(sunriseMinutes: number, sunsetMinutes: number, weekdayIndex: number) {
  const dayLength = sunsetMinutes - sunriseMinutes;
  const nightLength = 24 * 60 - dayLength;

  const dayPart = dayLength / 8;
  const nightPart = nightLength / 8;

  // Choghadiya rules for Day starting from weekday
  // order of Day Choghadiya starting patterns:
  // Sun: Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog, Udveg
  // Mon: Amrit, Kaal, Shubh, Rog, Udveg, Chal, Labh, Amrit
  // Tue: Rog, Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog
  // Wed: Chal, Labh, Amrit, Kaal, Shubh, Rog, Udveg, Chal
  // Thu: Shubh, Rog, Udveg, Chal, Labh, Amrit, Kaal, Shubh
  // Fri: Chal, Labh, Amrit, Kaal, Shubh, Rog, Udveg, Chal (or specific)
  // We can model this index offset
  const names: ('Amrit' | 'Shubh' | 'Labh' | 'Chal' | 'Udveg' | 'Rog' | 'Kaal')[] =
    ["Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog"];

  const choghadiyaAuspiciousness: Record<string, boolean> = {
    Amrit: true, Shubh: true, Labh: true, Chal: true, Udveg: false, Rog: false, Kaal: false
  };

  const choghadiyaRulers: Record<string, string> = {
    Udveg: "Sun", Chal: "Venus", Labh: "Mercury", Amrit: "Moon", Kaal: "Saturn", Shubh: "Jupiter", Rog: "Mars"
  };

  // Day offsets based on weekday: Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
  const dayPatterns = [
    [4, 1, 2, 3, 6, 5, 0, 4], // Sun: Udveg(0), Chal(1), Labh(2), Amrit(3), Kaal(4), Shubh(5), Rog(6), Udveg(0) => map to names index
    // Wait, let's index properly: Udveg=0, Chal=1, Labh=2, Amrit=3, Kaal=4, Shubh=5, Rog=6
    [0, 1, 2, 3, 4, 5, 6, 0], // Sun: Udveg(0), Chal(1)...
    [3, 4, 5, 6, 0, 1, 2, 3], // Mon: Amrit(3), Kaal(4), Shubh(5), Rog(6), Udveg(0), Chal(1), Labh(2), Amrit(3)
    [6, 0, 1, 2, 3, 4, 5, 6], // Tue: Rog(6), Udveg(0)...
    [1, 2, 3, 4, 5, 6, 0, 1], // Wed: Chal(1)...
    [5, 6, 0, 1, 2, 3, 4, 5], // Thu: Shubh(5)...
    [2, 3, 4, 5, 6, 0, 1, 2], // Fri: Labh(2)...
    [4, 5, 6, 0, 1, 2, 3, 4]  // Sat: Kaal(4)...
  ];

  // Night offsets based on weekday:
  // Sun: Shubh, Amrit, Rog, Kaal, Labh, Udveg, Chal, Shubh
  const nightPatterns = [
    [5, 3, 6, 4, 2, 0, 1, 5], // Sun night
    [1, 5, 3, 6, 4, 2, 0, 1], // Mon night
    [4, 1, 5, 3, 6, 4, 2, 4], // Tue night
    [0, 4, 1, 5, 3, 6, 4, 0], // Wed night
    [3, 0, 4, 1, 5, 3, 6, 3], // Thu night
    [6, 3, 0, 4, 1, 5, 3, 6], // Fri night
    [2, 6, 3, 0, 4, 1, 5, 2]  // Sat night
  ];

  const list: ChoghadiyaSegment[] = [];

  // Day Choghadiyas
  for (let i = 0; i < 8; i++) {
    const start = sunriseMinutes + i * dayPart;
    const end = start + dayPart;
    const nameIndex = dayPatterns[weekdayIndex][i];
    const qName = names[nameIndex];
    list.push({
      name: qName,
      time: `${formatMinutesTo12HourTime(start)} - ${formatMinutesTo12HourTime(end)}`,
      ruler: choghadiyaRulers[qName],
      quality: qName,
      isAuspicious: choghadiyaAuspiciousness[qName]
    });
  }

  // Night Choghadiyas
  for (let i = 0; i < 8; i++) {
    const start = sunsetMinutes + i * nightPart;
    const end = start + nightPart;
    const nameIndex = nightPatterns[weekdayIndex][i];
    const qName = names[nameIndex];
    list.push({
      name: qName + " (रात्रि)",
      time: `${formatMinutesTo12HourTime(start)} - ${formatMinutesTo12HourTime(end)}`,
      ruler: choghadiyaRulers[qName],
      quality: qName,
      isAuspicious: choghadiyaAuspiciousness[qName]
    });
  }

  return list;
}

// 6. Upagrahas Positions
export function calculateUpagrahas(sunLongitude: number) {
  // Calculations based on Sun longitude (0 - 360)
  const dhoom = (sunLongitude + 133.33) % 360;
  const vyatipata = (360 - dhoom) % 360;
  const parivesha = (vyatipata + 180) % 360;
  const indrachapa = (360 - parivesha) % 360;
  const upaketu = (indrachapa + 16.66) % 360;

  const formatDeg = (deg: number) => {
    const signIndex = Math.floor(deg / 30);
    const degree = Math.floor(deg % 30);
    const minute = Math.floor((deg % 1) * 60);
    return `${ZODIAC_SIGNS[signIndex]} ${degree}°${minute}'`;
  };

  return {
    dhoom: formatDeg(dhoom),
    vyatipata: formatDeg(vyatipata),
    parivesha: formatDeg(parivesha),
    indrachapa: formatDeg(indrachapa),
    upaketu: formatDeg(upaketu)
  };
}

// 7. Mandi & Gulika Timings
export function calculateMandiGulika(sunriseMinutes: number, sunsetMinutes: number, weekdayIndex: number) {
  const dayLength = sunsetMinutes - sunriseMinutes;
  const nightLength = 24 * 60 - dayLength;

  const dayPart = dayLength / 8;
  const nightPart = nightLength / 8;

  // Gulika Rising Parts for day (Sun=0, Mon=1...):
  // Sun: 7th part, Mon: 6th, Tue: 5th, Wed: 4th, Thu: 3rd, Fri: 2nd, Sat: 1st
  const gulikaDayParts = [6, 5, 4, 3, 2, 1, 0];
  // Mandi Rising Parts:
  // Sun: 6th, Mon: 5th, Tue: 4th, Wed: 3rd, Thu: 2nd, Fri: 1st, Sat: 7th
  const mandiDayParts = [5, 4, 3, 2, 1, 0, 6];

  const gulikaPart = gulikaDayParts[weekdayIndex];
  const mandiPart = mandiDayParts[weekdayIndex];

  const gulikaStart = sunriseMinutes + gulikaPart * dayPart;
  const gulikaEnd = gulikaStart + dayPart;

  const mandiStart = sunriseMinutes + mandiPart * dayPart;
  const mandiEnd = mandiStart + dayPart;

  return {
    gulika: `${formatMinutesToTime(gulikaStart)} - ${formatMinutesToTime(gulikaEnd)}`,
    mandi: `${formatMinutesToTime(mandiStart)} - ${formatMinutesToTime(mandiEnd)}`
  };
}

// 8. Ashtakoot Guna Milan (Shared BPHS / Muhurta Chintamani 36-Point Engine)
function computeAshtakootCore(
  brideNakIndex: number,
  brideRashi: number,
  brideDegInSign: number,
  groomNakIndex: number,
  groomRashi: number,
  groomDegInSign: number
): GunaMilanResult {
  // 1. Varna (1 point): Sign element
  const varnaLabels = ["", "शूद्र", "वैश्य", "क्षत्रिय", "ब्राह्मण"];
  const getVarnaCode = (rashi: number) => {
    if ([3, 7, 11].includes(rashi)) return 4; // Brahmin
    if ([0, 4, 8].includes(rashi)) return 3;  // Kshatriya
    if ([1, 5, 9].includes(rashi)) return 2;  // Vaishya
    return 1; // Shudra
  };
  const bVarna = getVarnaCode(brideRashi);
  const gVarna = getVarnaCode(groomRashi);
  const varnaScore = gVarna >= bVarna ? 1 : 0;

  // 2. Vashya (2 points): 5 Vashya groups per Muhurta Chintamani (degree-aware for Sagittarius & Capricorn)
  const vashyaLabels = ["चतुष्पद", "मानव (द्विपद)", "जलचर", "वनचर", "कीट"];
  const getVashyaGroup = (rashi: number, deg: number): number => {
    if (rashi === 0 || rashi === 1) return 0; // Aries, Taurus -> Chatushpada
    if (rashi === 2 || rashi === 5 || rashi === 6 || rashi === 10) return 1; // Gemini, Virgo, Libra, Aqu -> Manava
    if (rashi === 3 || rashi === 11) return 2; // Cancer, Pisces -> Jalachara
    if (rashi === 4) return 3; // Leo -> Vanachara
    if (rashi === 7) return 4; // Scorpio -> Keeta
    if (rashi === 8) return deg < 15 ? 1 : 0; // Sagittarius: 0-15 Manava, 15-30 Chatushpada
    return deg < 15 ? 0 : 2; // Capricorn: 0-15 Chatushpada, 15-30 Jalachara
  };
  const VASHYA_MATRIX: number[][] = [
    [2,   1,   1,   0,   1],   // Bride Chatushpada
    [0.5, 2,   0.5, 0,   0],   // Bride Manava
    [1,   0.5, 2,   1,   1],   // Bride Jalachara
    [0,   0,   1,   2,   0],   // Bride Vanachara
    [1,   0,   1,   0,   2],   // Bride Keeta
  ];
  const bVashya = getVashyaGroup(brideRashi, brideDegInSign);
  const gVashya = getVashyaGroup(groomRashi, groomDegInSign);
  const vashyaScore = VASHYA_MATRIX[bVashya][gVashya];

  // 3. Tara (3 points): 1-based inclusive count from partner's Nakshatra mod 9; 3(Vipat), 5(Pratyari), 7(Vadha) are adverse
  const taraNames = ["", "जन्म", "सम्पत्", "विपत्", "क्षेम", "प्रत्यरि", "साधक", "वध", "मित्र", "अति-मित्र"];
  const taraFromBrideToGroom = ((groomNakIndex - brideNakIndex + 27) % 9) + 1;
  const taraFromGroomToBride = ((brideNakIndex - groomNakIndex + 27) % 9) + 1;
  const badTaras = [3, 5, 7];
  const isBad1 = badTaras.includes(taraFromBrideToGroom);
  const isBad2 = badTaras.includes(taraFromGroomToBride);
  const taraScore = (!isBad1 && !isBad2) ? 3 : (isBad1 && isBad2) ? 0 : 1.5;

  // 4. Yoni (4 points): Exact BPHS 27-Nakshatra animal mapping & 14x14 compatibility matrix
  const yoniNames = [
    "अश्व (घोड़ा)", "गज (हाथी)", "मेष (भेड़)", "सर्प (साँप)", "श्वान (कुत्ता)", "मार्जार (बिल्ली)", "मूषक (चूहा)",
    "गौ (गाय)", "महिष (भैंस)", "व्याघ्र (बाघ)", "मृग (हिरण)", "वानर (बंदर)", "नकुल (नेवला)", "सिंह (शेर)"
  ];
  const yoniMap = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const YONI_MATRIX: number[][] = [
    [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 2, 3, 2, 1], // 0 Horse
    [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], // 1 Elephant
    [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1], // 2 Sheep
    [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], // 3 Serpent
    [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], // 4 Dog
    [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 2, 2, 1], // 5 Cat
    [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], // 6 Rat
    [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], // 7 Cow
    [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1], // 8 Buffalo
    [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], // 9 Tiger
    [2, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], // 10 Deer
    [3, 3, 0, 2, 2, 2, 2, 2, 2, 1, 2, 4, 3, 2], // 11 Monkey
    [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], // 12 Mongoose
    [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4], // 13 Lion
  ];
  const bYoni = yoniMap[brideNakIndex];
  const gYoni = yoniMap[groomNakIndex];
  const yoniScore = YONI_MATRIX[bYoni][gYoni];

  // 5. Graha Maitri (5 points): Full BPHS 7x7 Naisargika Maitri table
  const rashiLords = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  const lordFriends: Record<string, string[]> = {
    Sun: ["Moon", "Mars", "Jupiter"],
    Moon: ["Sun", "Mercury"],
    Mars: ["Sun", "Moon", "Jupiter"],
    Mercury: ["Sun", "Venus"],
    Jupiter: ["Sun", "Moon", "Mars"],
    Venus: ["Mercury", "Saturn"],
    Saturn: ["Mercury", "Venus"],
  };
  const lordEnemies: Record<string, string[]> = {
    Sun: ["Venus", "Saturn"],
    Moon: [],
    Mars: ["Mercury"],
    Mercury: ["Moon"],
    Jupiter: ["Mercury", "Venus"],
    Venus: ["Sun", "Moon"],
    Saturn: ["Sun", "Moon", "Mars"],
  };
  const getRel = (a: string, b: string): 'F' | 'N' | 'E' => {
    if (a === b || lordFriends[a]?.includes(b)) return 'F';
    if (lordEnemies[a]?.includes(b)) return 'E';
    return 'N';
  };
  const bLord = rashiLords[brideRashi];
  const gLord = rashiLords[groomRashi];
  const r1 = getRel(bLord, gLord);
  const r2 = getRel(gLord, bLord);
  let maitriScore = 3;
  if (bLord === gLord) maitriScore = 5;
  else if (r1 === 'F' && r2 === 'F') maitriScore = 5;
  else if ((r1 === 'F' && r2 === 'N') || (r1 === 'N' && r2 === 'F')) maitriScore = 4;
  else if (r1 === 'N' && r2 === 'N') maitriScore = 3;
  else if ((r1 === 'F' && r2 === 'E') || (r1 === 'E' && r2 === 'F')) maitriScore = 1;
  else if ((r1 === 'N' && r2 === 'E') || (r1 === 'E' && r2 === 'N')) maitriScore = 0.5;
  else maitriScore = 0;

  // 6. Gana (6 points): Exact 9-9-9 Nakshatra division & asymmetric Muhurta Chintamani scoring
  const getGanaIdx = (nak: number): 0 | 1 | 2 => {
    const deva = [0, 4, 6, 7, 12, 14, 16, 21, 26]; // Ashwini, Mrigashira, Punarvasu, Pushya, Hasta, Swati, Anuradha, Shravana, Revati
    const rakshasa = [2, 8, 9, 13, 15, 17, 18, 22, 23]; // Krittika, Ashlesha, Magha, Chitra, Vishakha, Jyeshtha, Moola, Dhanishta, Shatabhisha
    if (deva.includes(nak)) return 0;
    if (rakshasa.includes(nak)) return 2;
    return 1; // Manushya: Bharani, Rohini, Ardra, P.Phalguni, U.Phalguni, P.Ashadha, U.Ashadha, P.Bhadrapada, U.Bhadrapada
  };
  const ganaLabels = ["देव", "मनुष्य", "राक्षस"];
  const GANA_MATRIX: number[][] = [
    [6, 5, 1], // Bride Deva: Groom Deva=6, Manushya=5, Rakshasa=1
    [6, 6, 0], // Bride Manushya: Groom Deva=6, Manushya=6, Rakshasa=0
    [0, 0, 6], // Bride Rakshasa: Groom Deva=0, Manushya=0, Rakshasa=6
  ];
  const bGana = getGanaIdx(brideNakIndex);
  const gGana = getGanaIdx(groomNakIndex);
  const ganaScore = GANA_MATRIX[bGana][gGana];

  // 7. Bhakoot (7 points): 2-12 and 6-8 are Bhakoot Dosha (0 pts); 1-1, 3-11, 4-10, 5-9, 7-7 are auspicious (7 pts)
  const posDiff = ((groomRashi - brideRashi + 12) % 12) + 1;
  const revDiff = ((brideRashi - groomRashi + 12) % 12) + 1;
  const bhakootDosha = [2, 12, 6, 8].includes(posDiff);
  const bhakootScore = bhakootDosha ? 0 : 7;

  // 8. Nadi (8 points): Aadi, Madhya, Antya
  const getNadiIdx = (nak: number): 0 | 1 | 2 => {
    const aadi = [0, 5, 6, 11, 12, 17, 18, 23, 24];
    const madhya = [1, 4, 7, 10, 13, 16, 19, 22, 25];
    if (aadi.includes(nak)) return 0;
    if (madhya.includes(nak)) return 1;
    return 2;
  };
  const nadiLabels = ["आदि (वात)", "मध्य (पित्त)", "अंत्य (कफ)"];
  const bNadi = getNadiIdx(brideNakIndex);
  const gNadi = getNadiIdx(groomNakIndex);
  const nadiDosha = bNadi === gNadi;
  const nadiScore = nadiDosha ? 0 : 8;

  const score = Math.round((varnaScore + vashyaScore + taraScore + yoniScore + maitriScore + ganaScore + bhakootScore + nadiScore) * 10) / 10;
  const compatibilityPercentage = Math.round((score / 36) * 100);

  let prediction = "";
  if (score >= 25) {
    prediction = "उत्तम मिलान — दोनों के बीच मानसिक, वैचारिक और शारीरिक अनुकूलता बहुत मजबूत है। विवाह के लिए यह अत्यंत शुभ संयोग है।";
  } else if (score >= 18) {
    prediction = "मध्यम / स्वीकृत मिलान — औसत से अच्छा गुण मिलान है। यदि नाड़ी, गण या भकूट दोष हो तो शास्त्रोक्त शांति/परिहार के उपरांत विवाह शुभ रहेगा।";
  } else {
    prediction = "निम्न मिलान (सावधानी आवश्यक) — अष्टकूट गुण 18 से कम होने के कारण नाड़ी, गण या भकूट दोषों का विस्तृत कुंडली विश्लेषण व उपाय आवश्यक है।";
  }

  const nadiSameRashiParihar = nadiDosha && brideRashi === groomRashi && brideNakIndex !== groomNakIndex;
  const details: KootaDetailItem[] = [
    {
      key: "varna",
      name: "वर्ण (Varna)",
      area: "कार्य, अहंकार एवं आध्यात्मिक तालमेल",
      brideValue: varnaLabels[bVarna],
      groomValue: varnaLabels[gVarna],
      maxScore: 1,
      score: varnaScore,
      status: varnaScore === 1 ? "शुभ" : "अशुभ",
      explanation: varnaScore === 1
        ? `वर का वर्ण (${varnaLabels[gVarna]}) वधू के वर्ण (${varnaLabels[bVarna]}) से उच्च या समान होने से पूर्ण 1 अंक प्राप्त हुए हैं।`
        : `वर का वर्ण (${varnaLabels[gVarna]}) वधू के वर्ण (${varnaLabels[bVarna]}) से न्यून होने के कारण 0 अंक मिले हैं; आपसी सम्मान से संतुलन संभव है।`,
    },
    {
      key: "vashya",
      name: "वश्य (Vashya)",
      area: "प्रभुत्व, आकर्षण एवं आपसी सहयोग",
      brideValue: vashyaLabels[bVashya],
      groomValue: vashyaLabels[gVashya],
      maxScore: 2,
      score: vashyaScore,
      status: vashyaScore >= 1.5 ? "उत्तम" : vashyaScore > 0 ? "मध्यम" : "शून्य",
      explanation: `वधू की वश्य श्रेणी '${vashyaLabels[bVashya]}' व वर की '${vashyaLabels[gVashya]}' होने से शास्त्रीय वश्य सारणी के अनुसार ${vashyaScore}/2 अंक प्राप्त हुए।`,
    },
    {
      key: "tara",
      name: "तारा (Tara)",
      area: "भाग्य, आयु एवं संकटों से सुरक्षा",
      brideValue: `${taraNames[taraFromGroomToBride]} (${taraFromGroomToBride})`,
      groomValue: `${taraNames[taraFromBrideToGroom]} (${taraFromBrideToGroom})`,
      maxScore: 3,
      score: taraScore,
      status: taraScore === 3 ? "अमृत (शुभ)" : taraScore > 0 ? "मध्यम" : "अशुभ",
      explanation: `वधू नक्षत्र से वर की '${taraNames[taraFromBrideToGroom]}' तारा व वर से वधू की '${taraNames[taraFromGroomToBride]}' तारा है। 3 (विपत्), 5 (प्रत्यरि) व 7 (वध) तारा अशुभ मानी जाती हैं।`,
    },
    {
      key: "yoni",
      name: "योनि (Yoni)",
      area: "मानसिकता, प्रकृति एवं शारीरिक अनुकूलता",
      brideValue: yoniNames[bYoni],
      groomValue: yoniNames[gYoni],
      maxScore: 4,
      score: yoniScore,
      status: yoniScore >= 3 ? "मित्र / उत्तम" : yoniScore === 2 ? "सामान्य" : "शत्रु योनि",
      explanation: `वधू की योनि '${yoniNames[bYoni]}' व वर की योनि '${yoniNames[gYoni]}' है। दोनों के स्वाभाविक मैत्री स्तर पर ${yoniScore}/4 अंक मिले।`,
    },
    {
      key: "maitri",
      name: "ग्रह मैत्री (Graha Maitri)",
      area: "वैचारिक अनुकूलता एवं मानसिक मित्रता",
      brideValue: getHindiPlanetName(bLord),
      groomValue: getHindiPlanetName(gLord),
      maxScore: 5,
      score: maitriScore,
      status: maitriScore >= 4 ? "परम मित्र" : maitriScore >= 3 ? "सम / संतुलित" : "शत्रु",
      explanation: `वधू राशीश '${getHindiPlanetName(bLord)}' व वर राशीश '${getHindiPlanetName(gLord)}' के बीच नैसर्गिक संबंध के आधार पर ${maitriScore}/5 अंक प्राप्त हुए हैं।`,
    },
    {
      key: "gana",
      name: "गण (Gana)",
      area: "स्वभाव, गुण स्तर एवं सामाजिक व्यवहार",
      brideValue: ganaLabels[bGana],
      groomValue: ganaLabels[gGana],
      maxScore: 6,
      score: ganaScore,
      status: ganaScore >= 5 ? "अनुकूल" : ganaScore > 0 ? "सामान्य" : "गण दोष",
      explanation: `वधू का गण '${ganaLabels[bGana]}' और वर का गण '${ganaLabels[gGana]}' है। देव-मनुष्य अनुकूल माने जाते हैं, जबकि मनुष्य-राक्षस या वधू राक्षस व वर देव होने पर गण दोष (0 अंक) बनता है।`,
    },
    {
      key: "bhakoot",
      name: "भकूट (Bhakoot)",
      area: "प्रेम, परिवार वृद्धि एवं आर्थिक समृद्धि",
      brideValue: `${HINDI_ZODIAC_SIGNS[brideRashi]}`,
      groomValue: `${HINDI_ZODIAC_SIGNS[groomRashi]} (${posDiff}-${revDiff})`,
      maxScore: 7,
      score: bhakootScore,
      status: bhakootDosha ? "भकूट दोष" : "शुभ योग",
      explanation: bhakootDosha
        ? `दोनों चन्द्र राशियों के बीच ${posDiff}-${revDiff} की दूरी (द्विर्द्वादश 2-12 या षडाष्टक 6-8) होने से भकूट दोष है${maitriScore >= 4 ? ' (यद्यपि राशीश मित्रता से आंशिक परिहार बनता है)' : ''}।`
        : `दोनों चन्द्र राशियाँ (${posDiff}-${revDiff} स्थिति) शुभ संबंध में होने से पूर्ण 7/7 अंक प्राप्त हुए।`,
    },
    {
      key: "nadi",
      name: "नाड़ी (Nadi)",
      area: "स्वास्थ्य, आनुवंशिक ऊर्जा एवं संतान सुख",
      brideValue: nadiLabels[bNadi],
      groomValue: nadiLabels[gNadi],
      maxScore: 8,
      score: nadiScore,
      status: nadiDosha ? (nadiSameRashiParihar ? "नाड़ी दोष (परिहार संभव)" : "नाड़ी महादोष") : "उत्तम",
      explanation: nadiDosha
        ? `दोनों की नाड़ी एक ही ('${nadiLabels[bNadi]}') होने से नाड़ी दोष (0 अंक) बन रहा है${nadiSameRashiParihar ? ' (एक राशि व भिन्न नक्षत्र होने से शास्त्रोक्त परिहार जांचें)' : '। महामृत्युंजय मंत्र, स्वर्ण दान व नाड़ी निवारण पूजन की सलाह दी जाती है'}।`
        : `वधू की नाड़ी '${nadiLabels[bNadi]}' व वर की '${nadiLabels[gNadi]}' भिन्न होने से पूर्ण 8/8 अंक प्राप्त हुए।`,
    },
  ];

  return {
    score,
    maxScore: 36,
    varnaScore,
    vashyaScore,
    taraScore,
    yoniScore,
    maitriScore,
    ganaScore,
    bhakootScore,
    nadiScore,
    nadiDosha,
    bhakootDosha,
    manglikMatch: "कुंडली लग्न व मंगल स्थिति पर आधारित।",
    compatibilityPercentage,
    prediction,
    details,
  };
}

export function calculateGunaMilan(brideNakIndex: number, groomNakIndex: number): GunaMilanResult {
  const getRashiIndex = (nakIndex: number) => Math.floor(nakIndex * 12 / 27) % 12;
  return computeAshtakootCore(
    brideNakIndex, getRashiIndex(brideNakIndex), 15,
    groomNakIndex, getRashiIndex(groomNakIndex), 15
  );
}

// 9. Vimshottari Dasha period calculation (Mahadasha -> Antardasha -> Pratyantardasha)
export interface PratyantardashaPeriod {
  planet: string;
  mahadashaLord: string;
  antardashaLord: string;
  durationDays: number;
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
}

export interface AntardashaPeriod {
  planet: string;
  mahadashaLord: string;
  durationYears: number;
  durationLabel: string;
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
  effect: string;
  pratyantardashas: PratyantardashaPeriod[];
}

export interface DashaPeriod {
  planet: string;
  durationYears: number;
  durationLabel: string;
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
  effect: string;
  antardashas: AntardashaPeriod[];
}

function formatDashaDate(ms: number): string {
  const dt = new Date(ms);
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatDashaDuration(years: number): string {
  const totalDays = Math.max(1, Math.round(years * 365.2425));
  let y = Math.floor(totalDays / 365.2425);
  let remDays = Math.round(totalDays - y * 365.2425);
  let m = Math.floor(remDays / 30.436875);
  let d = Math.round(remDays - m * 30.436875);
  if (d >= 30) { m += 1; d -= 30; }
  if (m >= 12) { y += 1; m -= 12; }
  const parts: string[] = [];
  if (y > 0) parts.push(`${y} वर्ष`);
  if (m > 0) parts.push(`${m} माह`);
  if (d > 0 || parts.length === 0) parts.push(`${d} दिन`);
  return parts.join(" ");
}

function getDashaComboEffect(mLord: string, aLord?: string): string {
  const mahaThemes: Record<string, string> = {
    Sun: "आत्मबल, राजकीय मान-सम्मान, पिता/प्रशासन से जुड़ाव और करियर में नेतृत्व का समय।",
    Moon: "मानसिक संवेदनशीलता, माता एवं पारिवारिक सुख, जनसंपर्क और रचनात्मकता का काल।",
    Mars: "साहस, भूमि-संपत्ति, तकनीकी प्रयास, ऊर्जा और प्रतिस्पर्धा में विजय का समय।",
    Mercury: "बुद्धि, व्यापार, लेखन, संचार, शिक्षा और आर्थिक सूझबूझ की वृद्धि का काल।",
    Jupiter: "ज्ञान, धर्म, भाग्य, संतान, विवाह और गुरुजनों की कृपा से समृद्धि का समय।",
    Venus: "भौतिक सुख, कला, प्रेम-दाम्पत्य, वाहन-ऐश्वर्य और आर्थिक उन्नति का काल।",
    Saturn: "कर्मफल, अनुशासन, दीर्घकालिक स्थिरता, परिश्रम से सफलता और सेवा भाव का समय।",
    Rahu: "अप्रत्याशित अवसर, विदेश/तकनीक से लाभ, महत्वाकांक्षा और बड़े बदलावों का काल।",
    Ketu: "आध्यात्मिक जागरण, शोध, वैराग्य, गहन अंतर्ज्ञान और पूर्व कर्मों के फल का समय।"
  };
  const antarNatures: Record<string, string> = {
    Sun: "अधिकार और प्रतिष्ठा में वृद्धि संभव है, अहंकार से बचें।",
    Moon: "मन प्रसन्न रहेगा, यात्रा और पारिवारिक स्नेह बढ़ेगा।",
    Mars: "कार्यक्षमता बढ़ेगी, क्रोध और जल्दबाजी पर नियंत्रण रखें।",
    Mercury: "बौद्धिक निर्णय, नए अनुबंध और व्यापार में लाभ होगा।",
    Jupiter: "मांगलिक कार्य, अध्ययन और शुभ मार्गदर्शन प्राप्त होगा।",
    Venus: "सुख-सुविधाओं, कलात्मक अभिरुचि और संबंधों में मधुरता आएगी।",
    Saturn: "धैर्य और नियमित प्रयास से स्थायी सफलता मिलेगी।",
    Rahu: "नवीन प्रयोगों और दूरस्थ संपर्कों से लाभ, भ्रम से सावधान रहें।",
    Ketu: "ध्यान-योग, गुप्त विद्या और मानसिक शांति की ओर झुकाव होगा।"
  };
  if (!aLord) return mahaThemes[mLord] || "";
  if (mLord === aLord) return `स्वदशा (मातृभाव): ${mahaThemes[mLord] || ""} ${antarNatures[aLord] || ""}`;
  return `${mahaThemes[mLord] || ""} साथ ही ${antarNatures[aLord] || ""}`;
}

export function calculateVimshottariDasha(moonLongitude: number, birthDate: Date): DashaPeriod[] {
  // Moon longitude ranges from 0 to 360; each nakshatra = 13°20'
  const NAKSHATRA_SPAN = 360 / 27;
  const normalizedMoon = ((moonLongitude % 360) + 360) % 360;
  const nakIndex = Math.floor(normalizedMoon / NAKSHATRA_SPAN) % 27;
  const lordIndex = nakIndex % 9;

  const dashaYears: Record<string, number> = {
    Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17
  };
  const dashaOrder = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];

  // Nakshatra elapsed fraction (Bhayat / Bhabhog)
  const nakStartDegree = nakIndex * NAKSHATRA_SPAN;
  const nakElapsed = normalizedMoon - nakStartDegree;
  const elapsedFraction = nakElapsed / NAKSHATRA_SPAN;

  // Balance Dasha at birth
  const startLord = dashaOrder[lordIndex];
  const startLordYears = dashaYears[startLord];
  const balanceYears = startLordYears * (1 - elapsedFraction);

  const MS_PER_TROPICAL_YEAR = 365.2425 * 86400000;
  const birthMs = birthDate.getTime();
  const periods: DashaPeriod[] = [];

  const buildAntardashas = (mLord: string, mFullYears: number, mFullStartMs: number): AntardashaPeriod[] => {
    const antars: AntardashaPeriod[] = [];
    const mIdx = dashaOrder.indexOf(mLord);
    let aCursor = mFullStartMs;

    for (let j = 0; j < 9; j++) {
      const aLord = dashaOrder[(mIdx + j) % 9];
      const fullAntarYears = (mFullYears * dashaYears[aLord]) / 120.0;
      const aEnd = aCursor + fullAntarYears * MS_PER_TROPICAL_YEAR;

      if (aEnd > birthMs) {
        const aVisibleStart = Math.max(aCursor, birthMs);
        const aIdx = dashaOrder.indexOf(aLord);
        const prats: PratyantardashaPeriod[] = [];
        let pCursor = aCursor;

        for (let k = 0; k < 9; k++) {
          const pLord = dashaOrder[(aIdx + k) % 9];
          const fullPratYears = (fullAntarYears * dashaYears[pLord]) / 120.0;
          const pEnd = pCursor + fullPratYears * MS_PER_TROPICAL_YEAR;

          if (pEnd > birthMs) {
            const pVisibleStart = Math.max(pCursor, birthMs);
            prats.push({
              planet: pLord,
              mahadashaLord: mLord,
              antardashaLord: aLord,
              durationDays: Math.max(1, Math.round((pEnd - pVisibleStart) / 86400000)),
              startMs: pVisibleStart,
              endMs: pEnd,
              startDate: formatDashaDate(pVisibleStart),
              endDate: formatDashaDate(pEnd)
            });
          }
          pCursor = pEnd;
        }

        const remAntarYears = (aEnd - aVisibleStart) / MS_PER_TROPICAL_YEAR;
        antars.push({
          planet: aLord,
          mahadashaLord: mLord,
          durationYears: remAntarYears,
          durationLabel: formatDashaDuration(remAntarYears),
          startMs: aVisibleStart,
          endMs: aEnd,
          startDate: formatDashaDate(aVisibleStart),
          endDate: formatDashaDate(aEnd),
          effect: getDashaComboEffect(mLord, aLord),
          pratyantardashas: prats
        });
      }
      aCursor = aEnd;
    }

    return antars;
  };

  // Birth Mahadasha (remaining balance from birthMs, but sub-periods follow true BPHS boundaries)
  const birthEndMs = birthMs + balanceYears * MS_PER_TROPICAL_YEAR;
  const birthFullStartMs = birthEndMs - startLordYears * MS_PER_TROPICAL_YEAR;
  periods.push({
    planet: startLord,
    durationYears: balanceYears,
    durationLabel: formatDashaDuration(balanceYears),
    startMs: birthMs,
    endMs: birthEndMs,
    startDate: formatDashaDate(birthMs),
    endDate: formatDashaDate(birthEndMs),
    effect: getDashaComboEffect(startLord),
    antardashas: buildAntardashas(startLord, startLordYears, birthFullStartMs)
  });

  let currentMs = birthEndMs;

  // Complete remaining 8 Mahadashas of the 120-year cycle
  const orderStartIndex = dashaOrder.indexOf(startLord);
  for (let i = 1; i < 9; i++) {
    const nextLord = dashaOrder[(orderStartIndex + i) % 9];
    const years = dashaYears[nextLord];
    const nextEndMs = currentMs + years * MS_PER_TROPICAL_YEAR;
    periods.push({
      planet: nextLord,
      durationYears: years,
      durationLabel: formatDashaDuration(years),
      startMs: currentMs,
      endMs: nextEndMs,
      startDate: formatDashaDate(currentMs),
      endDate: formatDashaDate(nextEndMs),
      effect: getDashaComboEffect(nextLord),
      antardashas: buildAntardashas(nextLord, years, currentMs)
    });
    currentMs = nextEndMs;
  }

  return periods;
}

// 10. Planetary position calculation & Kundali placements
// Heliocentric Keplerian solver helpers
function solveKepler(M: number, e: number): number {
  let E = M * Math.PI / 180;
  const M_rad = M * Math.PI / 180;
  for (let iter = 0; iter < 10; iter++) {
    const diff = E - e * Math.sin(E) - M_rad;
    E = E - diff / (1 - e * Math.cos(E));
  }
  return E; // in radians
}

// Full Meeus Ch. 47 (ELP-2000/82) Lunar Longitude with Delta-T
const LUNAR_LONG_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892], [2, 1, 1, 0, -810], [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713], [2, 2, -1, 0, -700], [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381], [1, 1, 1, 0, 351], [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330], [2, -1, 2, 0, 327], [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294]
];

export function getMoonLongitude(d: number): number {
  const deltaT = getDeltaTDays(d);
  const T = (d + deltaT) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const Lp = ((218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000) % 360 + 360) % 360;
  const D = ((297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000) % 360 + 360) % 360;
  const Ms = ((357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000) % 360 + 360) % 360;
  const Mp = ((134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000) % 360 + 360) % 360;
  const F = ((93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000) % 360 + 360) % 360;

  const A1 = ((119.75 + 131.849 * T) % 360) * Math.PI / 180;
  const A2 = ((53.09 + 479264.290 * T) % 360) * Math.PI / 180;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const deg2rad = Math.PI / 180;

  let sumL = 0;
  for (let i = 0; i < LUNAR_LONG_TERMS.length; i++) {
    const [d_, m_, mp_, f_, c] = LUNAR_LONG_TERMS[i];
    let mult = 1.0;
    if (m_ === 1 || m_ === -1) mult = E;
    else if (m_ === 2 || m_ === -2) mult = E * E;
    const arg = (d_ * D + m_ * Ms + mp_ * Mp + f_ * F) * deg2rad;
    sumL += c * mult * Math.sin(arg);
  }
  sumL += 3958 * Math.sin(A1) + 1962 * Math.sin((Lp - F) * deg2rad) + 318 * Math.sin(A2);

  return ((Lp + sumL / 1e6) % 360 + 360) % 360;
}

function getSunLongitudeMeeus(d: number): number {
  const deltaT = getDeltaTDays(d);
  const T = (d + deltaT) / 36525.0;
  const L0 = ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360;
  const M = ((357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360 + 360) % 360;
  const Mrad = M * Math.PI / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const sunTrue = L0 + C - 0.00569; // geometric true longitude minus aberration
  return ((sunTrue % 360) + 360) % 360;
}

export function getGeocentricLongitude(planetName: string, d: number): number {
  if (planetName === "Sun") {
    return getSunLongitudeMeeus(d);
  }
  if (planetName === "Moon") {
    return getMoonLongitude(d);
  }

  const deltaT = getDeltaTDays(d);
  const T = (d + deltaT) / 36525.0; // Julian centuries of TDB from J2000.0
  const norm360 = (deg: number) => ((deg % 360) + 360) % 360;

  // 1. Earth elements (mean equinox of date, with true orbital radius r_e in AU)
  const e_e = 0.01670863 - 0.00004204 * T - 0.0000001267 * T * T;
  const L_e = norm360(100.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const w_e = norm360(102.93735 + 1.71953 * T + 0.0004569 * T * T);
  const M_e = norm360(L_e - w_e);
  const E_e = solveKepler(M_e, e_e);
  const xv_e = Math.cos(E_e) - e_e;
  const yv_e = Math.sqrt(1.0 - e_e * e_e) * Math.sin(E_e);

  const v_e = Math.atan2(yv_e, xv_e);
  const r_e = 1.000001018 * (1.0 - e_e * Math.cos(E_e));
  const lon_e_rad = v_e + (w_e * Math.PI / 180);
  const x_e = r_e * Math.cos(lon_e_rad);
  const y_e = r_e * Math.sin(lon_e_rad);

  // 2. Planetary elements referred to mean equinox of date (Meeus / JPL Standish)
  let a = 1.0, e = 0.0, L = 0.0, w = 0.0, inclination = 0.0, node = 0.0;
  switch (planetName) {
    case "Mercury":
      a = 0.38709893;
      e = 0.20563069 + 0.00002527 * T;
      L = norm360(252.250906 + 149474.0722491 * T);
      w = norm360(77.456119 + 1.5564776 * T);
      inclination = 7.004986 + 0.0018215 * T;
      node = norm360(48.330893 + 1.1858083 * T);
      break;
    case "Venus":
      a = 0.72333199;
      e = 0.00677192 - 0.00004776 * T;
      L = norm360(181.979801 + 58519.2130302 * T);
      w = norm360(131.563703 + 1.4022288 * T);
      inclination = 3.394662 + 0.0010037 * T;
      node = norm360(76.679920 + 0.9011206 * T);
      break;
    case "Mars":
      a = 1.52366231;
      e = 0.09341233 + 0.00009048 * T;
      L = norm360(355.433000 + 19141.6964471 * T);
      w = norm360(336.060234 + 1.8410449 * T);
      inclination = 1.849726 - 0.0006011 * T;
      node = norm360(49.558093 + 0.7720959 * T);
      break;
    case "Jupiter":
      a = 5.20336301;
      e = 0.04839266 - 0.00012880 * T;
      L = norm360(34.351519 + 3036.3027748 * T);
      w = norm360(14.331207 + 1.6126352 * T);
      inclination = 1.303267 - 0.0054965 * T;
      node = norm360(100.464407 + 1.0209774 * T);
      break;
    case "Saturn":
      a = 9.53707032;
      e = 0.05415060 - 0.00036762 * T;
      L = norm360(50.077444 + 1223.5110686 * T);
      w = norm360(93.057237 + 1.9637613 * T);
      inclination = 2.488879 - 0.0037362 * T;
      node = norm360(113.665503 + 0.8770880 * T);
      break;
    default:
      return 0;
  }

  const M = norm360(L - w);
  const E = solveKepler(M, e);

  const r = a * (1.0 - e * Math.cos(E));
  const v = Math.atan2(Math.sqrt(1.0 - e * e) * Math.sin(E), Math.cos(E) - e);

  const iRad = inclination * Math.PI / 180;
  const NRad = node * Math.PI / 180;
  const wArgRad = (w - node) * Math.PI / 180;
  const u = v + wArgRad;

  // Heliocentric coordinates projected onto the ecliptic plane
  let x_h = r * (Math.cos(u) * Math.cos(NRad) - Math.sin(u) * Math.sin(NRad) * Math.cos(iRad));
  let y_h = r * (Math.cos(u) * Math.sin(NRad) + Math.sin(u) * Math.cos(NRad) * Math.cos(iRad));

  // Mutual gravitational perturbations (Great Inequality) for Jupiter & Saturn
  if (planetName === "Jupiter" || planetName === "Saturn") {
    const deg2rad = Math.PI / 180;
    const M_j = norm360((34.351519 + 3036.3027748 * T) - (14.331207 + 1.6126352 * T)) * deg2rad;
    const M_s = norm360((50.077444 + 1223.5110686 * T) - (93.057237 + 1.9637613 * T)) * deg2rad;
    let dlonDeg = 0;
    if (planetName === "Jupiter") {
      dlonDeg =
        -0.332 * Math.sin(2 * M_j - 5 * M_s - 67.6 * deg2rad) -
        0.056 * Math.sin(2 * M_j - 2 * M_s + 21.0 * deg2rad) +
        0.042 * Math.sin(3 * M_j - 5 * M_s + 21.0 * deg2rad) -
        0.036 * Math.sin(M_j - 2 * M_s) +
        0.022 * Math.cos(M_j - M_s) +
        0.023 * Math.sin(2 * M_j - 3 * M_s + 52.0 * deg2rad) -
        0.016 * Math.sin(M_j - 5 * M_s - 69.0 * deg2rad);
    } else {
      dlonDeg =
        0.812 * Math.sin(2 * M_j - 5 * M_s - 67.6 * deg2rad) -
        0.229 * Math.cos(2 * M_j - 4 * M_s - 2.0 * deg2rad) +
        0.119 * Math.sin(M_j - 2 * M_s - 3.0 * deg2rad) +
        0.046 * Math.sin(2 * M_j - 6 * M_s - 69.0 * deg2rad) +
        0.014 * Math.sin(M_j - 3 * M_s + 32.0 * deg2rad);
    }
    const rot = dlonDeg * deg2rad;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const x_rot = x_h * cosR - y_h * sinR;
    const y_rot = x_h * sinR + y_h * cosR;
    x_h = x_rot;
    y_h = y_rot;
  }

  // Geocentric vector
  const x_g = x_h - x_e;
  const y_g = y_h - y_e;

  const geocentricLon = Math.atan2(y_g, x_g) * 180 / Math.PI;
  return norm360(geocentricLon);
}

export function getAyanamsa(d: number): number {
  // Lahiri (Chitrapaksha) Ayanamsa (IAEAC / Rashtriya Panchang standard)
  // At J2000.0 mean equinox: 23° 51' 25.5324" = 23.8570923°
  const deltaT = getDeltaTDays(d);
  const T = (d + deltaT) / 36525.0;
  return 23.857092 + (50.290966 * 100 * T + 1.11161 * T * T) / 3600.0;
}

export function generateKundaliPlacements(birthDate: Date, birthTime: string, latitude: number, longitude: number): PlanetaryPosition[] {
  const timeNum = parseTimeToMinutes(birthTime);
  const timeHours = timeNum / 60.0;
  // Birth time is IST (UTC+5:30). Convert to UTC.
  const utHours = timeHours - 5.5;

  // Compute Julian Day for the exact birth moment in UTC (supports years 0001-9999 without two-digit year remap).
  const jdMidnightUTC = 2440587.5 + utcMidnightMs(
    birthDate.getFullYear(), birthDate.getMonth(), birthDate.getDate()
  ) / 86400000.0;
  // Add utHours (may be negative if IST time < 05:30 — previous UTC day)
  const jd = jdMidnightUTC + utHours / 24.0;
  const d = jd - 2451545.0;  // Days from J2000.0

  const ayan = getAyanamsa(d);

  const getPlanetPos = (planetName: string): { signIndex: number, degree: number, rawLong: number } => {
    const tropicalLong = getGeocentricLongitude(planetName, d);
    let siderealLong = (tropicalLong - ayan) % 360;
    if (siderealLong < 0) siderealLong += 360;
    const signIndex = Math.floor(siderealLong / 30);
    const degree = Math.floor(siderealLong % 30);
    return { signIndex, degree, rawLong: siderealLong };
  };

  // Mean Lunar Node (Rahu / Ketu, Meeus Ch. 47)
  const T_node = (d + getDeltaTDays(d)) / 36525.0;
  const rahuTropical = (125.0445479 - 1934.1362891 * T_node + 0.0020754 * T_node * T_node) % 360;
  let rahuSidereal = (rahuTropical - ayan) % 360;
  if (rahuSidereal < 0) rahuSidereal += 360;
  const rahuSignIndex = Math.floor(rahuSidereal / 30);
  const rahuDegree = Math.floor(rahuSidereal % 30);

  let ketuSidereal = (rahuSidereal + 180) % 360;
  if (ketuSidereal < 0) ketuSidereal += 360;
  const ketuSignIndex = Math.floor(ketuSidereal / 30);
  const ketuDegree = Math.floor(ketuSidereal % 30);

  // Ascendant (Lagna) — reuse same JD/d as planets (both must be same UTC moment)
  // dBirth = d (already computed from the same corrected UTC JD)
  const dBirth = d;

  // Step 2: GMST (Greenwich Mean Sidereal Time) at birth in degrees
  // T = Julian centuries from J2000.0 to 0h UT of the birth date
  const jd0hUT = jdMidnightUTC; // midnight UTC of birth date
  const T_birth = (jd0hUT - 2451545.0) / 36525.0; // T for 0h UT
  // GMST at 0h UT (in degrees):
  const GMST0 = (100.4606184 + 36000.770 * T_birth + 0.000387933 * T_birth * T_birth) % 360;
  // Add sidereal rotation for UT hours elapsed since midnight:
  const GMST = ((GMST0 + 360.985647 * (utHours / 24.0)) % 360 + 360) % 360;

  // Step 3: LMST (Local Mean Sidereal Time) = GMST + longitude
  const LMST = (GMST + longitude + 360) % 360;

  // Step 4: RAMC = LMST (in degrees)
  const RAMC = LMST;

  // Step 5: Calculate Obliquity of ecliptic (use full JD including UT hours)
  const T_full = d / 36525.0; // Julian centuries from J2000 at exact birth moment
  const obliquity = 23.4392911 - 0.0130042 * T_full; // degrees
  const eps = obliquity * Math.PI / 180;

  // Step 6: Ascendant from RAMC (tropical)
  // Exact spherical trigonometry formula (Meeus Ch. 14 / BPHS):
  // tan(Asc) = cos(RAMC) / -(sin(eps)*tan(lat) + cos(eps)*sin(RAMC))
  // atan2(cos(RAMC), -(sin(eps)*tan(lat) + cos(eps)*sin(RAMC))) directly gives the eastern horizon longitude in [0, 360) without quadrant hacks.
  const RAMCrad = RAMC * Math.PI / 180;
  const latRad = latitude * Math.PI / 180;
  const y_asc = Math.cos(RAMCrad);
  const x_asc = -(Math.sin(eps) * Math.tan(latRad) + Math.cos(eps) * Math.sin(RAMCrad));
  const ascTropical = ((Math.atan2(y_asc, x_asc) * 180 / Math.PI) + 360) % 360;

  // Step 7: Convert to sidereal (subtract Ayanamsa)
  const ayanBirth = getAyanamsa(dBirth);
  let lagnaDeg = (ascTropical - ayanBirth + 360) % 360;
  const lagnaSign = Math.floor(lagnaDeg / 30);
  const lagnaDegree = Math.floor(lagnaDeg % 30);

  const getHouseNumber = (pSignIndex: number): number => {
    return (pSignIndex - lagnaSign + 12) % 12 + 1;
  };

  const list: PlanetaryPosition[] = [
    { name: "Ascendant", sign: ZODIAC_SIGNS[lagnaSign], degree: lagnaDegree, house: 1, retrograde: false, rawLong: lagnaDeg }
  ];

  const planNames = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  planNames.forEach(name => {
    const pos = getPlanetPos(name);
    let isRetro = false;
    if (["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(name)) {
      const lonBefore = getGeocentricLongitude(name, d - 0.5);
      const lonAfter = getGeocentricLongitude(name, d + 0.5);
      const motion = ((lonAfter - lonBefore + 540) % 360) - 180;
      isRetro = motion < 0;
    }
    list.push({
      name,
      sign: ZODIAC_SIGNS[pos.signIndex],
      degree: pos.degree,
      house: getHouseNumber(pos.signIndex),
      retrograde: isRetro,
      rawLong: pos.rawLong
    });
  });

  // Push Rahu & Ketu
  list.push({
    name: "Rahu",
    sign: ZODIAC_SIGNS[rahuSignIndex],
    degree: rahuDegree,
    house: getHouseNumber(rahuSignIndex),
    retrograde: true,
    rawLong: rahuSidereal
  });
  list.push({
    name: "Ketu",
    sign: ZODIAC_SIGNS[ketuSignIndex],
    degree: ketuDegree,
    house: getHouseNumber(ketuSignIndex),
    retrograde: true,
    rawLong: ketuSidereal
  });

  return list;
}

export function formatMinutesTo12HourTime(totalMinutes: number): string {
  const minutes = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  let h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${period}`;
}

export function formatMinutesToHindiTime(totalMinutes: number): string {
  const roundedTotal = Math.round(totalMinutes);
  const isNextDay = roundedTotal >= 1440;
  const minutes = ((roundedTotal % 1440) + 1440) % 1440;
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;

  const period = h24 >= 12 ? 'PM' : 'AM';
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;

  const timeStr = `${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${period}`;
  if (!isNextDay) return timeStr;
  return h24 < 4 ? `अगले दिन रात ${timeStr}` : `अगले दिन सुबह ${timeStr}`;
}

export function getJulianDateIST(date: Date, localHours: number, localMinutes: number): number {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const localMinutesTotal = localHours * 60 + localMinutes;
  const utcMs = utcMidnightMs(year, month, day) + (localMinutesTotal - 330) * 60000.0;
  return 2440587.5 + utcMs / 86400000.0;
}

const YOGA_HINDI_NAMES = [
  "विष्कम्भ", "प्रीति", "आयुष्मान", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्मा",
  "धृति", "शूल", "गण्ड", "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र",
  "सिद्धि", "व्यतिपात", "वरीयान", "परिघ", "शिव", "सिद्ध", "साध्य", "शुभ",
  "शुक्ल", "ब्रह्म", "ऐन्द्र", "वैधृति"
];

const KARANA_HINDI_NAMES = [
  "बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि (भद्रा)",
  "शकुनि", "चतुष्पद", "नाग", "किस्तुघ्न"
];

const ANANDADI_YOGAS = [
  "आनंद", "कालदंड", "धूम्र", "धाता", "सौम्य", "ध्वांक्ष", "ध्वज",
  "श्रीवत्स", "वज्र", "मुद्गर", "छत्र", "मित्र", "मानस", "पद्म",
  "लुम्ब", "उत्पात", "मृत्यु", "काण", "सिद्धि", "शुभ", "अमृत",
  "मुसल", "गद", "मातंग", "राक्षस", "चर", "स्थिर", "प्रवर्द्धमान"
];

function getTithiNameFromIndex(tithiIndex: number): string {
  const idx = ((tithiIndex % 30) + 30) % 30;
  const tithiNum = (idx % 15) + 1;
  const pakshaHindi = idx >= 15 ? 'कृष्ण पक्ष' : 'शुक्ल पक्ष';
  const names = [
    "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी",
    "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी",
    idx === 14 ? "पूर्णिमा" : "अमावस्या"
  ];
  return `${pakshaHindi} ${names[tithiNum - 1]}`;
}

function getKaranaNameFromHalfTithi(halfTithi: number): string {
  const idx = ((halfTithi % 60) + 60) % 60;
  if (idx === 0) return KARANA_HINDI_NAMES[10]; // Kimstughna
  if (idx === 57) return KARANA_HINDI_NAMES[7]; // Shakuni
  if (idx === 58) return KARANA_HINDI_NAMES[8]; // Chatushpada
  if (idx === 59) return KARANA_HINDI_NAMES[9]; // Naga
  return KARANA_HINDI_NAMES[(idx - 1) % 7];
}

export type PanchangSystem = 'surya_siddhanta' | 'drik';

const SAVANA_DAYS_YUGA = 1577917828.0;
const SUN_REV_YUGA = 4320000.0;
const MOON_REV_YUGA = 57753336.0;
const MOON_APOGEE_REV_YUGA = 488203.0;
const JD_KALI_UJJAIN = 588465.5 - 5.05 / 24.0;

function getSuryaSiddhantaAtJD(jd: number) {
  const ahargana = jd - JD_KALI_UJJAIN;

  // Surya Siddhanta Mean Sun & Manda equation (paridhi 14° to 13°40') with Kashi Bija
  const sunMean = (((ahargana * SUN_REV_YUGA / SAVANA_DAYS_YUGA) * 360.0 - 1.5 / 60) % 360 + 360) % 360;
  const sunApogee = 77.28 + (ahargana * 387.0 / (SAVANA_DAYS_YUGA * 1000.0)) * 360.0;
  const ks = (sunMean - sunApogee) * Math.PI / 180;
  const ps = 14.0 - (20.0 / 60.0) * Math.abs(Math.sin(ks));
  const sunL = ((sunMean - Math.asin((ps / 360.0) * Math.sin(ks)) * 180 / Math.PI) % 360 + 360) % 360;

  // Surya Siddhanta Mean Moon & Manda equation (paridhi 32° to 31°40') with Kashi Bija
  const moonMean = (((ahargana * MOON_REV_YUGA / SAVANA_DAYS_YUGA) * 360.0 - 6.1 / 60) % 360 + 360) % 360;
  const moonApogee = (((90.0 + (ahargana * MOON_APOGEE_REV_YUGA / SAVANA_DAYS_YUGA) * 360.0 - 1.5) % 360) + 360) % 360;
  const km = (moonMean - moonApogee) * Math.PI / 180;
  const pm = 32.0 - (20.0 / 60.0) * Math.abs(Math.sin(km));
  const moonL = ((moonMean - Math.asin((pm / 360.0) * Math.sin(km)) * 180 / Math.PI) % 360 + 360) % 360;

  const diff = ((moonL - sunL) % 360 + 360) % 360;
  const d = jd - 2451545.0;
  const sunT = getGeocentricLongitude("Sun", d);
  return { sunL, moonL, diff, sunT };
}

function getNirayanaAtJD(jd: number, system: PanchangSystem = 'drik') {
  if (system === 'surya_siddhanta') {
    return getSuryaSiddhantaAtJD(jd);
  }
  const d = jd - 2451545.0;
  const ayan = getAyanamsa(d);
  const sunT = getGeocentricLongitude("Sun", d);
  const sunL = ((sunT - ayan) % 360 + 360) % 360;
  const moonT = getMoonLongitude(d);
  const moonL = ((moonT - ayan) % 360 + 360) % 360;
  const diff = ((moonL - sunL) % 360 + 360) % 360;
  return { sunL, moonL, diff, sunT };
}

function formatSignDMS(longitude: number): string {
  const norm = ((longitude % 360) + 360) % 360;
  const signIdx = Math.floor(norm / 30) % 12;
  const degInSign = norm % 30;
  const deg = Math.floor(degInSign);
  const minFloat = (degInSign - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  const adjMin = sec === 60 ? min + 1 : min;
  const adjSec = sec === 60 ? 0 : sec;
  return `${HINDI_ZODIAC_SIGNS[signIdx]} ${deg}° ${adjMin.toString().padStart(2, '0')}' ${adjSec.toString().padStart(2, '0')}"`;
}

function getAnandadiYoga(weekdayIndex: number, nakIndex: number): string {
  const n28 = nakIndex <= 20 ? nakIndex : nakIndex + 1; // Abhijit slot after Uttara Ashadha
  const startOffset = (weekdayIndex * 4) % 28;
  const idx = ((n28 - startOffset) % 28 + 28) % 28;
  return ANANDADI_YOGAS[idx];
}

function getLunarMonthDetails(jdSunrise: number, paksha: 'Shukla' | 'Krishna', system: PanchangSystem = 'drik') {
  const { diff } = getNirayanaAtJD(jdSunrise, system);

  const findNewMoonNear = (jdEst: number) => {
    let low = jdEst - 2.0;
    let high = jdEst + 2.0;
    for (let i = 0; i < 20; i++) {
      const mid = (low + high) / 2;
      const { diff: dMid } = getNirayanaAtJD(mid, system);
      const signed = dMid > 180 ? dMid - 360 : dMid;
      if (signed < 0) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  };

  const jdPrevNM = findNewMoonNear(jdSunrise - diff / 12.19075);
  const jdNextNM = findNewMoonNear(jdSunrise + (360 - diff) / 12.19075);

  const sPrev = Math.floor(getNirayanaAtJD(jdPrevNM, system).sunL / 30) % 12;
  const sNext = Math.floor(getNirayanaAtJD(jdNextNM, system).sunL / 30) % 12;

  const isAdhik = sPrev === sNext;
  const amantaIndex = (sPrev + 1) % 12;
  const purnimantaIndex = isAdhik
    ? amantaIndex
    : paksha === 'Krishna'
      ? (amantaIndex + 1) % 12
      : amantaIndex;

  const amantaName = (isAdhik ? "अधिक " : "") + HINDI_LUNAR_MONTHS[amantaIndex];
  const purnimantaName = (isAdhik ? "अधिक " : "") + HINDI_LUNAR_MONTHS[purnimantaIndex];

  return { amantaIndex, purnimantaIndex, amantaName, purnimantaName, isAdhik };
}

function findNextTransition(
  date: Date,
  sunriseMinutes: number,
  getIndex: (jd: number) => number,
  startMinOffset: number = 0,
  maxHours: number = 24
): { endTime: string; nextIndex: number; totalMinutes: number } | null {
  const getAtOffsetMin = (offsetMin: number) => {
    const totalMin = sunriseMinutes + offsetMin;
    const jd = getJulianDateIST(date, 0, totalMin);
    return getIndex(jd);
  };

  const maxMin = maxHours * 60;
  const startVal = getAtOffsetMin(startMinOffset);

  for (let m = startMinOffset + 60; m <= maxMin + 59; m += 60) {
    const checkMin = Math.min(m, maxMin);
    const val = getAtOffsetMin(checkMin);
    if (val !== startVal) {
      let low = Math.max(startMinOffset, m - 60);
      let high = checkMin;
      for (let iter = 0; iter < 12; iter++) {
        const mid = (low + high) / 2;
        if (getAtOffsetMin(mid) === startVal) low = mid;
        else high = mid;
      }
      const exactOffsetMin = (low + high) / 2;
      const totalMinutes = sunriseMinutes + exactOffsetMin;
      return {
        endTime: formatMinutesToHindiTime(totalMinutes),
        nextIndex: val,
        totalMinutes
      };
    }
    if (checkMin >= maxMin) break;
  }
  return null;
}

export function getPanchangTimes(date: Date, latitude: number, longitude: number, system: PanchangSystem = 'drik') {
  const solarDetails = calculateSunriseSunset(date, latitude, longitude);
  const sunriseMinutes = solarDetails.sunriseRaw;

  const getTithiIdx = (jd: number) => Math.floor(getNirayanaAtJD(jd, system).diff / 12) % 30;
  const getNakIdx = (jd: number) => Math.floor(getNirayanaAtJD(jd, system).moonL / (360 / 27)) % 27;
  const getYogaIdx = (jd: number) => {
    const { moonL, sunL } = getNirayanaAtJD(jd, system);
    return Math.floor(((moonL + sunL) % 360) / (360 / 27)) % 27;
  };
  const getKaranaIdx = (jd: number) => Math.floor(getNirayanaAtJD(jd, system).diff / 6) % 60;
  const getMoonRashiIdx = (jd: number) => Math.floor(getNirayanaAtJD(jd, system).moonL / 30) % 12;

  const tithiTr = findNextTransition(date, sunriseMinutes, getTithiIdx, 0, 24);
  const nakTr = findNextTransition(date, sunriseMinutes, getNakIdx, 0, 24);
  const yogaTr = findNextTransition(date, sunriseMinutes, getYogaIdx, 0, 24);
  const karanaTr = findNextTransition(date, sunriseMinutes, getKaranaIdx, 0, 24);
  const rashiTr = findNextTransition(date, sunriseMinutes, getMoonRashiIdx, 0, 24);

  let karanaSecondEndTime = "";
  let karanaThirdName = "";
  if (karanaTr) {
    const startOffsetMin2 = (karanaTr.totalMinutes - sunriseMinutes) + 2;
    const karanaTr2 = findNextTransition(date, sunriseMinutes, getKaranaIdx, startOffsetMin2, 24);
    if (karanaTr2) {
      karanaSecondEndTime = karanaTr2.endTime;
      karanaThirdName = getKaranaNameFromHalfTithi(karanaTr2.nextIndex);
    }
  }

  return {
    tithiEndTime: tithiTr?.endTime || "",
    tithiNextName: tithiTr ? getTithiNameFromIndex(tithiTr.nextIndex) : "",
    nakshatraEndTime: nakTr?.endTime || "",
    nakshatraNextName: nakTr ? HINDI_NAKSHATRAS[nakTr.nextIndex] : "",
    yogaEndTime: yogaTr?.endTime || "",
    yogaNextName: yogaTr ? YOGA_HINDI_NAMES[yogaTr.nextIndex] : "",
    karanaEndTime: karanaTr?.endTime || "",
    karanaNextName: karanaTr ? getKaranaNameFromHalfTithi(karanaTr.nextIndex) : "",
    karanaSecondEndTime,
    karanaThirdName,
    rashiMoonEndTime: rashiTr?.endTime || "",
    rashiMoonNext: rashiTr ? HINDI_ZODIAC_SIGNS[rashiTr.nextIndex] : ""
  };
}

// 11. Complete Dynamic Panchang details based on Selected Date & Location
export function getFullPanchang(date: Date, latitude: number, longitude: number, system: PanchangSystem = 'drik'): PanchangData {
  const times = getPanchangTimes(date, latitude, longitude, system);
  const solarDetails = calculateSunriseSunset(date, latitude, longitude);
  const dLength = calculateDivamaanRatrimaan(solarDetails.sunriseRaw, solarDetails.sunsetRaw);

  const sunriseMinutes = solarDetails.sunriseRaw;
  const jdSunrise = getJulianDateIST(date, 0, sunriseMinutes);
  const { sunL, moonL, diff, sunT } = getNirayanaAtJD(jdSunrise, system);

  // Also compute live instant values (for Today view when time > sunrise)
  const nowMinutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const jdNow = getJulianDateIST(date, 0, nowMinutes);
  const livePos = getNirayanaAtJD(jdNow, system);

  const dayOfWeekIndex = date.getDay();
  const hindiVaarList = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

  // Tithi at Sunrise & Live
  const tithiIndex = Math.floor(diff / 12) % 30;
  const tithiNum = (tithiIndex % 15) + 1;
  const paksha: 'Shukla' | 'Krishna' = tithiIndex >= 15 ? 'Krishna' : 'Shukla';
  const tithiName = getTithiNameFromIndex(tithiIndex);
  const currentTithi = getTithiNameFromIndex(Math.floor(livePos.diff / 12) % 30);

  // Nakshatra & Pada (0 - 26)
  const nakSpan = 360 / 27;
  const nakIndex = Math.floor(moonL / nakSpan) % 27;
  const nakshatra = HINDI_NAKSHATRAS[nakIndex];
  const nakshatraPada = (Math.floor((moonL % nakSpan) / (nakSpan / 4)) % 4) + 1;

  const liveNakIndex = Math.floor(livePos.moonL / nakSpan) % 27;
  const currentNakshatra = HINDI_NAKSHATRAS[liveNakIndex];
  const currentNakshatraPada = (Math.floor((livePos.moonL % nakSpan) / (nakSpan / 4)) % 4) + 1;

  // Yoga (27 yogas)
  const yogaIndex = Math.floor(((moonL + sunL) % 360) / nakSpan) % 27;
  const yoga = YOGA_HINDI_NAMES[yogaIndex];
  const currentYoga = YOGA_HINDI_NAMES[Math.floor(((livePos.moonL + livePos.sunL) % 360) / nakSpan) % 27];

  // Karana (11 Karanas: 4 fixed, 7 repeating)
  const karanaHalfTithi = Math.floor(diff / 6) % 60;
  const karana = getKaranaNameFromHalfTithi(karanaHalfTithi);
  const liveKaranaHalf = Math.floor(livePos.diff / 6) % 60;
  const currentKarana = getKaranaNameFromHalfTithi(liveKaranaHalf);

  // Bhadra status for the Panchang day
  let bhadraActive = false;
  let bhadraInfo = "आज भद्रा नहीं है";
  if (karana.includes("विष्टि")) {
    bhadraActive = true;
    bhadraInfo = times.karanaEndTime ? `भद्रा प्रातः से ${times.karanaEndTime} तक` : "भद्रा सक्रिय है";
  } else if (times.karanaNextName.includes("विष्टि")) {
    bhadraActive = true;
    bhadraInfo = times.karanaSecondEndTime
      ? `भद्रा ${times.karanaEndTime} से ${times.karanaSecondEndTime} तक`
      : `भद्रा ${times.karanaEndTime} से प्रारंभ`;
  } else if (times.karanaThirdName.includes("विष्टि")) {
    bhadraActive = true;
    bhadraInfo = `भद्रा ${times.karanaSecondEndTime} से प्रारंभ`;
  }

  // Rashi of Sun and Moon
  const rashiSun = HINDI_ZODIAC_SIGNS[Math.floor(sunL / 30) % 12];
  const rashiMoon = HINDI_ZODIAC_SIGNS[Math.floor(moonL / 30) % 12];
  const currentRashiMoon = HINDI_ZODIAC_SIGNS[Math.floor(livePos.moonL / 30) % 12];

  // Ayana (Nirayana: Uttarayana from Makara Sankranti to Karka Sankranti), Gola (Sayana)
  const ayan: 'Uttarayana' | 'Dakshinayana' = (sunL >= 90 && sunL < 270) ? 'Dakshinayana' : 'Uttarayana';
  const gola = sunT >= 180 ? 'दक्षिणगोल' : 'उत्तरगोल';

  // Exact Lunar Month (Purnimanta & Amanta)
  const lunarDetails = getLunarMonthDetails(jdSunrise, paksha, system);
  const lunarMonth = lunarDetails.purnimantaName;
  const solarMonth = rashiSun + " संक्रांति मास";

  // Vedic Ritu from Amanta Hindu Month
  const rituNames = ["वसन्त", "ग्रीष्म", "वर्षा", "शरद", "हेमन्त", "शिशिर"];
  const ritu = rituNames[Math.floor(lunarDetails.amantaIndex / 2) % 6];

  // Vikram Samvat & Shaka Samvat (adjusted for Jan-Apr before Chaitra Shukla Pratipada)
  const beforeNewYear = date.getMonth() < 5 && lunarDetails.amantaIndex >= 9;
  const vikramSamvat = date.getFullYear() + (beforeNewYear ? 56 : 57);
  const shakaSamvat = date.getFullYear() - (beforeNewYear ? 79 : 78);
  const kaliSamvat = vikramSamvat + 3044;

  // Anandadi Yoga
  const anandadiYoga = getAnandadiYoga(dayOfWeekIndex, nakIndex);

  // Mandi & Gulika
  const mg = calculateMandiGulika(solarDetails.sunriseRaw, solarDetails.sunsetRaw, dayOfWeekIndex);

  // Brahma Muhurta, Godhuli Muhurta, Nishita Muhurta
  const brahmaMuhurta = `${formatMinutesTo12HourTime(sunriseMinutes - 96)} - ${formatMinutesTo12HourTime(sunriseMinutes - 48)}`;
  const godhuliMuhurta = `${formatMinutesTo12HourTime(solarDetails.sunsetRaw - 12)} - ${formatMinutesTo12HourTime(solarDetails.sunsetRaw + 12)}`;
  const midNightMin = solarDetails.sunsetRaw + (1440 - (solarDetails.sunsetRaw - sunriseMinutes)) / 2;
  const nishitaMuhurta = `${formatMinutesTo12HourTime(midNightMin - 24)} - ${formatMinutesTo12HourTime(midNightMin + 24)}`;

  // Panchak check: Moon in Aquarius (300°-330°) or Pisces (330°-360°), i.e., Dhanishta 3rd pada to Revati
  const panchak = moonL >= 300 || livePos.moonL >= 300;
  let panchakInfo = "पंचक दोष मुक्त समय है";
  if (moonL >= 300) {
    panchakInfo = "पंचक चालू है (कुंभ/मीन चंद्र — वर्जित कार्य टालें)";
  } else if (livePos.moonL >= 300) {
    panchakInfo = "कुंभ राशि प्रवेश के साथ पंचक प्रारंभ";
  }

  // Gandmool check: Ashwini(0), Ashlesha(8), Magha(9), Jyeshtha(17), Moola(18), Revati(26)
  const gandmool = [0, 8, 9, 17, 18, 26].includes(nakIndex);

  // Local YYYY-MM-DD (avoid UTC shift before 05:30 AM IST)
  const localDateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  return {
    date: localDateStr,
    sunrise: solarDetails.sunrise,
    sunset: solarDetails.sunset,
    localNoon: solarDetails.localNoon,
    divamaan: dLength.divamaan,
    ratrimaan: dLength.ratrimaan,
    tithi: tithiName,
    tithiNum,
    paksha,
    vaar: hindiVaarList[dayOfWeekIndex],
    nakshatra,
    nakshatraNum: nakIndex,
    nakshatraPada,
    nakshatraLords: NAKSHATRA_LORDS[nakIndex % 9],
    yoga,
    yogaEndTime: times.yogaEndTime,
    yogaNextName: times.yogaNextName,
    karana,
    karanaEndTime: times.karanaEndTime,
    karanaNextName: times.karanaNextName,
    karanaSecondEndTime: times.karanaSecondEndTime,
    karanaThirdName: times.karanaThirdName,
    bhadraInfo,
    bhadraActive,
    anandadiYoga,
    rashiMoon,
    rashiMoonEndTime: times.rashiMoonEndTime,
    rashiMoonNext: times.rashiMoonNext,
    currentRashiMoon,
    currentTithi,
    currentNakshatra,
    currentNakshatraPada,
    currentYoga,
    currentKarana,
    rashiSun,
    spashtaSurya: formatSignDMS(sunL),
    spashtaChandra: formatSignDMS(moonL),
    ayan,
    gola,
    ritu,
    solarMonth,
    lunarMonth,
    lunarMonthAmanta: lunarDetails.amantaName,
    vikramSamvat,
    shakaSamvat,
    kaliSamvat,
    panchak,
    panchakInfo,
    gandmool,
    mandiTime: mg.mandi,
    gulikaTime: mg.gulika,
    brahmaMuhurta,
    godhuliMuhurta,
    nishitaMuhurta,
    tithiEndTime: times.tithiEndTime,
    tithiNextName: times.tithiNextName,
    nakshatraEndTime: times.nakshatraEndTime,
    nakshatraNextName: times.nakshatraNextName
  };
}

// 12. Dynamic Sankalpa Mantra Sanskrit lock string
export function generateSankalpaMantra(date: Date, locationName: string, panchang: PanchangData): string {
  const name = "अमुक";
  const ayanText = panchang.ayan === 'Uttarayana' ? 'उत्तरायणे' : 'दक्षिणायने';
  const rituText = (panchang.ritu || "हेमन्त") + " ऋतौ";
  const pakshaText = panchang.paksha === 'Shukla' ? 'शुक्लपक्षे' : 'कृष्णपक्षे';
  const kaliYear = panchang.kaliSamvat || (panchang.vikramSamvat + 3044);

  return `ॐ विष्णुर्विष्णुर्विष्णुः श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य अद्य ब्रह्मणो द्वितीये परार्धे श्वेतवाराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतितमे कलियुगे कलिप्रथमचरणे भूर्लोके जम्बूद्वीपे भारतवर्षे आर्यावर्तान्तर्गतैकदेशे ${locationName || 'पटना'} क्षेत्रे कलि संवत् ${kaliYear}, विक्रम संवत् ${panchang.vikramSamvat} शक संवत् ${panchang.shakaSamvat} नाम संवत्सरे, ${ayanText}, ${rituText}, महामंगलप्रदे ${panchang.lunarMonth} मासे, ${pakshaText}, ${panchang.tithi} तिथौ, ${panchang.vaar} वासरे, ${panchang.nakshatra} नक्षत्रे, ${panchang.yoga} योगे, ${panchang.karana} करणे, अमुक गोत्रोत्पन्नस्य ${name} नाम धारकस्य अहम् मम कायिक वाचिक मानसिक सकल पापनिवारणार्थं श्रुतिस्मृतिपुराणोक्त फलप्राप्त्यर्थं श्री नवग्रह कृपा प्राप्त्यर्थं संकल्पं करिष्यामि।`;
}

export type FestivalCategory =
  | 'ekadashi'
  | 'pradosh'
  | 'chaturthi_panchami'
  | 'purnima_amavasya'
  | 'major';

export interface DynamicFestivalItem {
  name: string;
  date: string;
  dayNum: number;
  time: string;
  type: string;
  hinduDate: string;
  category?: FestivalCategory;
  startTime?: string;
  endTime?: string;
  durationText?: string;
  pujaWindow?: string;
  hasDosh?: boolean;
  doshStatus?: string;
  doshDetail?: string;
}

const GREGORIAN_MONTHS_HI = [
  "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
  "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"
];

const HINDI_WEEKDAY_SHORT = [
  "रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"
];

const SHUKLA_EKADASHI_NAMES: Record<number, string> = {
  0: "कामदा एकादशी",
  1: "मोहिनी एकादशी",
  2: "निर्जला (भीमसेनी) एकादशी",
  3: "देवशयनी एकादशी",
  4: "श्रावण पुत्रदा (पवित्रा) एकादशी",
  5: "परिवर्तिनी (पद्मा) एकादशी",
  6: "पापांकुशा एकादशी",
  7: "देवउठनी (प्रबोधिनी) एकादशी",
  8: "मोक्षदा एकादशी / गीता जयंती",
  9: "पौष पुत्रदा एकादशी",
  10: "जया (भैमी) एकादशी",
  11: "आमलकी (रंगभरी) एकादशी"
};

const KRISHNA_EKADASHI_NAMES: Record<number, string> = {
  0: "पापमोचिनी एकादशी",
  1: "वरूथिनी एकादशी",
  2: "अचला (अपरा) एकादशी",
  3: "योगिनी एकादशी",
  4: "कामिका एकादशी",
  5: "अजा एकादशी",
  6: "इन्दिरा एकादशी",
  7: "रमा एकादशी",
  8: "उत्पन्ना एकादशी",
  9: "सफला एकादशी",
  10: "षटतिला एकादशी",
  11: "विजया एकादशी"
};

const SANKASHTI_CHATURTHI_NAMES: Record<number, string> = {
  0: "भालचन्द्र संकष्टी चतुर्थी",
  1: "विकट संकष्टी चतुर्थी",
  2: "एकदन्त संकष्टी चतुर्थी",
  3: "गजानन संकष्टी चतुर्थी",
  4: "हेरम्ब संकष्टी चतुर्थी (बहुला चौथ)",
  5: "विघ्नराज संकष्टी चतुर्थी",
  6: "वक्रतुण्ड संकष्टी चतुर्थी",
  7: "करवा चौथ / संकष्टी चतुर्थी",
  8: "गणाधिप संकष्टी चतुर्थी",
  9: "अखुरथ संकष्टी चतुर्थी",
  10: "सकट चौथ (तिलकुट संकष्टी चतुर्थी)",
  11: "द्विजप्रिय संकष्टी चतुर्थी"
};

const PURNIMA_NAMES: Record<number, string> = {
  0: "चैत्र पूर्णिमा / हनुमान जयंती",
  1: "बुद्ध पूर्णिमा / वैशाख पूर्णिमा",
  2: "वट पूर्णिमा / ज्येष्ठ पूर्णिमा",
  3: "गुरु पूर्णिमा (व्यास पूजा)",
  4: "श्रावणी पूर्णिमा / रक्षा बंधन",
  5: "भाद्रपद पूर्णिमा (प्रोष्ठपदी / श्राद्ध प्रारंभ)",
  6: "आश्विन पूर्णिमा (स्नान-दान एवं व्रत)",
  7: "कार्तिक पूर्णिमा / देव दीपावली",
  8: "मार्गशीर्ष पूर्णिमा (स्नान-दान एवं व्रत)",
  9: "पौष पूर्णिमा (माघ स्नान प्रारंभ)",
  10: "माघ पूर्णिमा (माघी स्नान महापर्व)",
  11: "फाल्गुन पूर्णिमा (वसन्तोत्सव)"
};

const AMAVASYA_SPECIAL_NAMES: Record<number, string> = {
  2: "वट सावित्री व्रत / ज्येष्ठ अमावस्या (शनि जयंती)",
  4: "हरियाली अमावस्या",
  5: "पिठोरी (कुशग्रहणी) अमावस्या",
  6: "सर्वपितृ अमावस्या (महालय विसर्जन)",
  7: "कार्तिक अमावस्या / दीपावली",
  10: "मौनी अमावस्या (माघी महापर्व)"
};

function getDaysInMonthSafe(year: number, monthIndex: number): number {
  const dt = new Date(0);
  dt.setUTCFullYear(year, monthIndex + 1, 0);
  return dt.getUTCDate();
}

function formatFestivalDateTime(baseDt: Date, minutesFromMidnight: number): string {
  const rounded = Math.round(minutesFromMidnight);
  const dayShift = Math.floor(rounded / 1440);
  const normMin = ((rounded % 1440) + 1440) % 1440;
  const targetDt = new Date(baseDt.getTime() + dayShift * 86400000);
  return `${targetDt.getDate()} ${GREGORIAN_MONTHS_HI[targetDt.getMonth()]} ${formatMinutesTo12HourTime(normMin)}`;
}

function getTithiBoundaryWindow(
  baseDt: Date,
  targetTithiIdx: number,
  approxMinInDay: number,
  system: PanchangSystem
): { startMin: number; endMin: number; startStr: string; endStr: string; durationText: string } {
  const tAt = (min: number) => Math.floor(getNirayanaAtJD(getJulianDateIST(baseDt, 0, min), system).diff / 12) % 30;

  let refMin = approxMinInDay;
  if (tAt(refMin) !== targetTithiIdx) {
    for (let offset = 15; offset <= 960; offset += 15) {
      if (tAt(approxMinInDay + offset) === targetTithiIdx) {
        refMin = approxMinInDay + offset;
        break;
      }
      if (tAt(approxMinInDay - offset) === targetTithiIdx) {
        refMin = approxMinInDay - offset;
        break;
      }
    }
  }

  let startMin = refMin - 1440;
  for (let m = refMin - 30; m >= refMin - 2400; m -= 30) {
    if (tAt(m) !== targetTithiIdx) {
      let low = m;
      let high = m + 30;
      for (let i = 0; i < 14; i++) {
        const mid = (low + high) / 2;
        if (tAt(mid) === targetTithiIdx) high = mid;
        else low = mid;
      }
      startMin = (low + high) / 2;
      break;
    }
  }

  let endMin = refMin + 1440;
  for (let m = refMin + 30; m <= refMin + 2400; m += 30) {
    if (tAt(m) !== targetTithiIdx) {
      let low = m - 30;
      let high = m;
      for (let i = 0; i < 14; i++) {
        const mid = (low + high) / 2;
        if (tAt(mid) === targetTithiIdx) low = mid;
        else high = mid;
      }
      endMin = (low + high) / 2;
      break;
    }
  }

  const startStr = formatFestivalDateTime(baseDt, startMin);
  const endStr = formatFestivalDateTime(baseDt, endMin);
  return {
    startMin,
    endMin,
    startStr,
    endStr,
    durationText: `${startStr} से ${endStr} तक`
  };
}

function inspectVratDosh(
  baseDt: Date,
  startMin: number,
  endMin: number,
  system: PanchangSystem,
  pujaStartMin?: number,
  pujaEndMin?: number
) {
  const isBhadraAt = (min: number) => {
    const kIdx = Math.floor(getNirayanaAtJD(getJulianDateIST(baseDt, 0, min), system).diff / 6) % 60;
    return getKaranaNameFromHalfTithi(kIdx).includes('विष्टि');
  };

  let bhadraEntry: number | null = null;
  let bhadraExit: number | null = null;

  for (let m = startMin + 10; m < endMin - 5; m += 20) {
    if (isBhadraAt(m)) {
      let low = Math.max(startMin, m - 20);
      let high = m;
      if (!isBhadraAt(low)) {
        for (let i = 0; i < 12; i++) {
          const mid = (low + high) / 2;
          if (isBhadraAt(mid)) high = mid;
          else low = mid;
        }
        bhadraEntry = (low + high) / 2;
      } else {
        bhadraEntry = startMin;
      }

      let exitFound = endMin;
      for (let e = m + 20; e <= endMin + 180; e += 20) {
        if (!isBhadraAt(e)) {
          let eLow = e - 20;
          let eHigh = e;
          for (let i = 0; i < 12; i++) {
            const mid = (eLow + eHigh) / 2;
            if (isBhadraAt(mid)) eLow = mid;
            else eHigh = mid;
          }
          exitFound = Math.min(endMin, (eLow + eHigh) / 2);
          break;
        }
      }
      bhadraExit = exitFound;
      break;
    }
  }

  let vaasLabel = '';
  let isEarthBhadra = false;
  if (bhadraEntry !== null && bhadraExit !== null) {
    const midB = (bhadraEntry + bhadraExit) / 2;
    const moonSignB = Math.floor(getNirayanaAtJD(getJulianDateIST(baseDt, 0, midB), system).moonL / 30) % 12;
    if ([3, 4, 10, 11].includes(moonSignB)) {
      isEarthBhadra = true;
      vaasLabel = 'मृत्युलोक (पृथ्वी वास — अशुभ)';
    } else if ([0, 1, 2, 7].includes(moonSignB)) {
      vaasLabel = 'स्वर्ग वास (न्यून दोष)';
    } else {
      vaasLabel = 'पाताल वास (न्यून दोष)';
    }
  }

  const bhadraOverlapsPuja =
    bhadraEntry !== null &&
    bhadraExit !== null &&
    pujaStartMin !== undefined &&
    pujaEndMin !== undefined &&
    Math.max(bhadraEntry, pujaStartMin) < Math.min(bhadraExit, pujaEndMin);

  // Panchak check across the main daylight/puja portion
  const sampleMins = [startMin + 60, (startMin + endMin) / 2, endMin - 60];
  let hasPanchak = false;
  for (const sm of sampleMins) {
    if (getNirayanaAtJD(getJulianDateIST(baseDt, 0, sm), system).moonL >= 300) {
      hasPanchak = true;
      break;
    }
  }
  const weekday = baseDt.getDay();
  const panchakType =
    weekday === 0 ? 'रोग पंचक' :
    weekday === 1 ? 'राज पंचक' :
    weekday === 2 ? 'अग्नि पंचक' :
    weekday === 5 ? 'चोर पंचक' :
    weekday === 6 ? 'मृत्यु पंचक' : 'सामान्य पंचक';

  return {
    hasBhadra: bhadraEntry !== null && bhadraExit !== null,
    bhadraStartStr: bhadraEntry !== null ? formatFestivalDateTime(baseDt, bhadraEntry) : '',
    bhadraEndStr: bhadraExit !== null ? formatFestivalDateTime(baseDt, bhadraExit) : '',
    bhadraEntry,
    bhadraExit,
    isEarthBhadra,
    vaasLabel,
    bhadraOverlapsPuja,
    hasPanchak,
    panchakType
  };
}

function buildStandardDoshInfo(
  dosh: ReturnType<typeof inspectVratDosh>,
  baseNote: string,
  bhadraCriticalForPuja: boolean = false
): { hasDosh: boolean; doshStatus: string; doshDetail: string } {
  const notes: string[] = [];
  let hasDosh = false;

  if (dosh.hasBhadra) {
    const overlapFlag = bhadraCriticalForPuja || dosh.bhadraOverlapsPuja;
    if (overlapFlag) {
      hasDosh = true;
      notes.push(`भद्रा (विष्टि करण) दोष: ${dosh.bhadraStartStr} से ${dosh.bhadraEndStr} तक (${dosh.vaasLabel})। भद्रा काल समाप्त होने के पश्चात ही मुख्य कर्म/पूजा करें।`);
    } else {
      notes.push(`आंशिक भद्रा: ${dosh.bhadraStartStr} से ${dosh.bhadraEndStr} तक (${dosh.vaasLabel}) — मुख्य पूजा काल भद्रा से मुक्त है।`);
    }
  }

  if (dosh.hasPanchak) {
    notes.push(`${dosh.panchakType} प्रभाव (कुंभ/मीन चंद्र) — नित्य व्रत/पूजन में कोई बाधा नहीं, सकाम या वर्जित कर्म टालें।`);
  }

  if (notes.length === 0) {
    return {
      hasDosh: false,
      doshStatus: 'दोष रहित (शुद्ध)',
      doshDetail: `${baseNote} भद्रा व मुख्य दोषों से पूर्णतः मुक्त, निर्विघ्न व्रत-पूजन करें।`
    };
  }

  return {
    hasDosh,
    doshStatus: hasDosh ? 'भद्रा दोष चेतावनी' : (dosh.hasPanchak ? `शुद्ध व्रत (${dosh.panchakType} योग)` : 'आंशिक भद्रा (पूजन शुद्ध)'),
    doshDetail: notes.join(' ')
  };
}

// Dynamic Festivals & Vrats calculator for ANY year and ANY month
export function getDynamicFestivalsForMonth(
  year: number,
  monthIndex: number,
  latitude: number,
  longitude: number,
  system: PanchangSystem = 'surya_siddhanta'
): DynamicFestivalItem[] {
  const daysInMonth = getDaysInMonthSafe(year, monthIndex);
  const festivals: DynamicFestivalItem[] = [];
  const seen = new Set<string>();

  const addFest = (key: string, item: DynamicFestivalItem) => {
    if (seen.has(key)) return;
    seen.add(key);
    festivals.push(item);
  };

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(0);
    dt.setFullYear(year, monthIndex, day);
    dt.setHours(12, 0, 0, 0);
    const solar = calculateSunriseSunset(dt, latitude, longitude);
    const jdSr = getJulianDateIST(dt, 0, solar.sunriseRaw);
    const jdArun = getJulianDateIST(dt, 0, solar.sunriseRaw - 96);
    const jdNoon = getJulianDateIST(dt, 0, (solar.sunriseRaw + solar.sunsetRaw) / 2);
    const jdPradosh = getJulianDateIST(dt, 0, solar.sunsetRaw + 30);
    const jdEvening = getJulianDateIST(dt, 0, solar.sunsetRaw + 90);
    const midNightMin = solar.sunsetRaw + (1440 - (solar.sunsetRaw - solar.sunriseRaw)) / 2;
    const jdNishita = getJulianDateIST(dt, 0, midNightMin);

    const nextDt = new Date(dt.getTime() + 86400000);
    const nextSolar = calculateSunriseSunset(nextDt, latitude, longitude);
    const jdNextSr = getJulianDateIST(nextDt, 0, nextSolar.sunriseRaw);

    const posSr = getNirayanaAtJD(jdSr, system);
    const posArun = getNirayanaAtJD(jdArun, system);
    const posNoon = getNirayanaAtJD(jdNoon, system);
    const posPr = getNirayanaAtJD(jdPradosh, system);
    const posEv = getNirayanaAtJD(jdEvening, system);
    const posNi = getNirayanaAtJD(jdNishita, system);
    const posNextSr = getNirayanaAtJD(jdNextSr, system);

    const tIdxSr = Math.floor(posSr.diff / 12) % 30;
    const tIdxArun = Math.floor(posArun.diff / 12) % 30;
    const tIdxNoon = Math.floor(posNoon.diff / 12) % 30;
    const tIdxPr = Math.floor(posPr.diff / 12) % 30;
    const tIdxEv = Math.floor(posEv.diff / 12) % 30;
    const tIdxNi = Math.floor(posNi.diff / 12) % 30;
    const tIdxNextSr = Math.floor(posNextSr.diff / 12) % 30;

    const sunSignSr = Math.floor(posSr.sunL / 30) % 12;
    const sunSignNextSr = Math.floor(posNextSr.sunL / 30) % 12;

    const paksha: 'Shukla' | 'Krishna' = tIdxSr >= 15 ? 'Krishna' : 'Shukla';
    const lunarSr = getLunarMonthDetails(jdSr, paksha, system);
    const mPurnimanta = lunarSr.purnimantaIndex;
    const pakshaHi = paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण';
    const weekday = dt.getDay();
    const weekdayHi = HINDI_WEEKDAY_SHORT[weekday];
    const dateLabel = `${day} ${GREGORIAN_MONTHS_HI[monthIndex]} ${year} (${weekdayHi})`;
    const hinduLabel = `${lunarSr.purnimantaName} ${pakshaHi} पक्ष`;
    const noonMin = (solar.sunriseRaw + solar.sunsetRaw) / 2;

    // Helper to build a lunar festival/vrat with exact Tithi Start->End + Dosh diagnostics
    const makeLunarEntry = (
      tIdx: number,
      approxMin: number,
      opts: {
        name: string;
        type: string;
        category: FestivalCategory;
        hinduDate: string;
        pujaWindow: string;
        pujaStartMin?: number;
        pujaEndMin?: number;
        bhadraCritical?: boolean;
        baseDoshNote?: string;
        extraDoshOverride?: { hasDosh: boolean; doshStatus: string; doshDetail: string };
      }
    ): DynamicFestivalItem => {
      const win = getTithiBoundaryWindow(dt, tIdx, approxMin, system);
      const dosh = inspectVratDosh(dt, win.startMin, win.endMin, system, opts.pujaStartMin, opts.pujaEndMin);
      const dInfo = opts.extraDoshOverride || buildStandardDoshInfo(dosh, opts.baseDoshNote || `${opts.hinduDate} तिथि शुद्ध है।`, !!opts.bhadraCritical);
      return {
        name: opts.name,
        date: dateLabel,
        dayNum: day,
        time: win.durationText,
        type: opts.type,
        hinduDate: opts.hinduDate,
        category: opts.category,
        startTime: win.startStr,
        endTime: win.endStr,
        durationText: win.durationText,
        pujaWindow: opts.pujaWindow,
        hasDosh: dInfo.hasDosh,
        doshStatus: dInfo.doshStatus,
        doshDetail: dInfo.doshDetail
      };
    };

    // 1. Indian National & Fixed Cultural Days
    if (monthIndex === 0 && day === 13) {
      addFest('nat-lohri', {
        name: "लोहड़ी पर्व",
        date: dateLabel,
        dayNum: day,
        time: `${day} जनवरी सायं प्रदोष से रात्रि तक`,
        type: "भारतीय लोक पर्व",
        hinduDate: hinduLabel,
        category: 'major',
        startTime: `${day} जनवरी ${solar.sunset}`,
        endTime: `${day} जनवरी रात्रि 10:30 PM`,
        durationText: `सूर्यास्त ${solar.sunset} से रात्रि लोहड़ी दहन`,
        pujaWindow: `लोहड़ी अग्नि प्रज्वलन: ${solar.sunset} से रात्रि 08:30 PM`,
        hasDosh: false,
        doshStatus: "दोष रहित (शुद्ध)",
        doshDetail: "मकर संक्रांति की पूर्व संध्या पर मनाया जाने वाला पावन कृषि एवं लोक पर्व।"
      });
    }
    if (monthIndex === 0 && day === 26) {
      addFest('nat-republic-day', {
        name: "गणतंत्र दिवस (Republic Day)",
        date: dateLabel,
        dayNum: day,
        time: "26 जनवरी प्रातः 08:00 AM से दिनभर",
        type: "राष्ट्रीय पर्व",
        hinduDate: hinduLabel,
        category: 'major',
        startTime: "26 जनवरी 08:00 AM",
        endTime: "26 जनवरी 06:00 PM",
        durationText: "26 जनवरी संपूर्ण दिवस",
        pujaWindow: "ध्वजारोहण: प्रातः 08:00 AM - 10:00 AM",
        hasDosh: false,
        doshStatus: "राष्ट्रीय महापर्व",
        doshDetail: "भारत का संवैधानिक राष्ट्रीय दिवस — कोई तिथि/भद्रा दोष लागू नहीं होता।"
      });
    }
    if (monthIndex === 7 && day === 15) {
      addFest('nat-independence-day', {
        name: "स्वतंत्रता दिवस (Independence Day)",
        date: dateLabel,
        dayNum: day,
        time: "15 अगस्त प्रातः 07:30 AM से दिनभर",
        type: "राष्ट्रीय पर्व",
        hinduDate: hinduLabel,
        category: 'major',
        startTime: "15 अगस्त 07:30 AM",
        endTime: "15 अगस्त 06:00 PM",
        durationText: "15 अगस्त संपूर्ण दिवस",
        pujaWindow: "ध्वजारोहण: प्रातः 07:30 AM - 09:30 AM",
        hasDosh: false,
        doshStatus: "राष्ट्रीय महापर्व",
        doshDetail: "भारत का राष्ट्रीय स्वतंत्रता दिवस — कोई तिथि/भद्रा दोष लागू नहीं होता।"
      });
    }
    if (monthIndex === 9 && day === 2) {
      addFest('nat-gandhi-jayanti', {
        name: "गांधी जयंती एवं शास्त्री जयंती",
        date: dateLabel,
        dayNum: day,
        time: "2 अक्टूबर प्रातः से सायं तक",
        type: "राष्ट्रीय पर्व",
        hinduDate: hinduLabel,
        category: 'major',
        startTime: "2 अक्टूबर 07:00 AM",
        endTime: "2 अक्टूबर 06:00 PM",
        durationText: "2 अक्टूबर संपूर्ण दिवस",
        pujaWindow: "प्रार्थना सभा: प्रातः 08:00 AM - 11:00 AM",
        hasDosh: false,
        doshStatus: "राष्ट्रीय पर्व",
        doshDetail: "महात्मा गांधी एवं लाल बहादुर शास्त्री जन्मदिवस — राष्ट्रीय स्मरण दिवस।"
      });
    }

    // 2. Sankranti check (exact ingress minute + Punyakaal)
    if (sunSignNextSr !== sunSignSr) {
      let lowMin = solar.sunriseRaw;
      let highMin = solar.sunriseRaw + 1440;
      for (let i = 0; i < 14; i++) {
        const mid = (lowMin + highMin) / 2;
        const sMid = Math.floor(getNirayanaAtJD(getJulianDateIST(dt, 0, mid), system).sunL / 30) % 12;
        if (sMid === sunSignSr) lowMin = mid;
        else highMin = mid;
      }
      const ingressMin = (lowMin + highMin) / 2;
      const ingressDtShift = Math.floor(Math.round(ingressMin) / 1440);
      const ingressNorm = ((Math.round(ingressMin) % 1440) + 1440) % 1440;
      const ingressDt = new Date(dt.getTime() + ingressDtShift * 86400000);
      const ingressSolar = ingressDtShift === 0 ? solar : nextSolar;
      const sankrantiDay = ingressDt.getDate();
      const sankrantiMonth = ingressDt.getMonth();
      const sankrantiDateLabel = `${sankrantiDay} ${GREGORIAN_MONTHS_HI[sankrantiMonth]} ${ingressDt.getFullYear()} (${HINDI_WEEKDAY_SHORT[ingressDt.getDay()]})`;

      const sankrantiNames: Record<number, { name: string; type: string; kharmas?: string }> = {
        9: { name: "मकर संक्रांति / उत्तरायण (पोंगल / खिचड़ी)", type: "महा पर्व" },
        0: { name: "मेष संक्रांति (बैसाखी / सतुआन)", type: "महा पर्व" },
        3: { name: "कर्क संक्रांति (दक्षिणायन)", type: "संक्रांति" },
        8: { name: "धनु संक्रांति (खरमास प्रारंभ)", type: "संक्रांति", kharmas: "धनु खरमास प्रारंभ — इस मास में विवाह, गृहप्रवेश आदि सकाम मांगलिक कार्य वर्जित रहते हैं।" },
        11: { name: "मीन संक्रांति (खरमास प्रारंभ)", type: "संक्रांति", kharmas: "मीन खरमास प्रारंभ — सकाम मांगलिक कार्य वर्जित, नित्य पूजा व दान अत्यंत पुण्यदायी।" }
      };
      const info = sankrantiNames[sunSignNextSr] || {
        name: `${HINDI_ZODIAC_SIGNS[sunSignNextSr]} संक्रांति`,
        type: "संक्रांति"
      };
      const punyaStart = ingressNorm >= ingressSolar.sunriseRaw && ingressNorm <= ingressSolar.sunsetRaw
        ? formatMinutesTo12HourTime(ingressNorm)
        : ingressSolar.sunrise;
      const punyaEnd = formatMinutesTo12HourTime(Math.min(ingressSolar.sunsetRaw, Math.max(ingressSolar.sunriseRaw + 240, ingressNorm + 384)));

      if (sankrantiMonth === monthIndex) {
        addFest(`sankranti-${sunSignNextSr}-${sankrantiDay}`, {
          name: info.name,
          date: sankrantiDateLabel,
          dayNum: sankrantiDay,
          time: `सूर्य प्रवेश: ${formatMinutesTo12HourTime(ingressNorm)} • पुण्यकाल: ${punyaStart} से ${punyaEnd}`,
          type: info.type,
          hinduDate: hinduLabel,
          category: 'major',
          startTime: `${sankrantiDay} ${GREGORIAN_MONTHS_HI[sankrantiMonth]} ${punyaStart}`,
          endTime: `${sankrantiDay} ${GREGORIAN_MONTHS_HI[sankrantiMonth]} ${ingressSolar.sunset}`,
          durationText: `प्रवेश: ${formatMinutesTo12HourTime(ingressNorm)} | पुण्यकाल: ${punyaStart} से ${punyaEnd} तक`,
          pujaWindow: `महापुण्यकाल: ${punyaStart} - ${formatMinutesTo12HourTime(Math.min(ingressSolar.sunsetRaw, (ingressNorm >= ingressSolar.sunriseRaw && ingressNorm <= ingressSolar.sunsetRaw ? ingressNorm : ingressSolar.sunriseRaw) + 120))}`,
          hasDosh: !!info.kharmas,
          doshStatus: info.kharmas ? "खरमास सावधानी (मांगलिक कार्य वर्जित)" : "पुण्यकाल दोष रहित",
          doshDetail: info.kharmas || `सूर्य के ${HINDI_ZODIAC_SIGNS[sunSignNextSr]} राशि में प्रवेश का पुण्यकाल स्नान, तिल-दान और जप हेतु सर्वोत्तम है।`
        });
      }
    }

    // 3. Month-specific Major Hindu Festivals (North India Purnimanta, non-Adhik)
    const pakshaPr: 'Shukla' | 'Krishna' = tIdxPr >= 15 ? 'Krishna' : 'Shukla';
    const lunarPr = getLunarMonthDetails(jdPradosh, pakshaPr, system);
    const mPr = lunarPr.purnimantaIndex;

    const pakshaNi: 'Shukla' | 'Krishna' = tIdxNi >= 15 ? 'Krishna' : 'Shukla';
    const lunarNi = getLunarMonthDetails(jdNishita, pakshaNi, system);
    const mNi = lunarNi.purnimantaIndex;

    const pakshaNoon: 'Shukla' | 'Krishna' = tIdxNoon >= 15 ? 'Krishna' : 'Shukla';
    const lunarNoon = getLunarMonthDetails(jdNoon, pakshaNoon, system);
    const mNoon = lunarNoon.purnimantaIndex;

    const pakshaEv: 'Shukla' | 'Krishna' = tIdxEv >= 15 ? 'Krishna' : 'Shukla';
    const lunarEv = getLunarMonthDetails(jdEvening, pakshaEv, system);
    const mEv = lunarEv.purnimantaIndex;

    let addedSpecialPurnima = false;
    let addedSpecialAmavasya = false;

    if (!lunarSr.isAdhik) {
      // Chaitra (0)
      if (mPurnimanta === 0 && tIdxSr === 15) {
        addFest('holi', makeLunarEntry(15, solar.sunriseRaw, {
          name: "होली (धुलंडी / रंगोत्सव)",
          type: "महा पर्व",
          category: 'major',
          hinduDate: "चैत्र कृष्ण प्रतिपदा",
          pujaWindow: `प्रातः रंगोत्सव व धुलंडी: ${solar.sunrise} से सायं तक`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw
        }));
      }
      if (mPurnimanta === 0 && tIdxSr === 22) {
        addFest('sheetala-ashtami', makeLunarEntry(22, solar.sunriseRaw, {
          name: "शीतला अष्टमी (बसौड़ा पूजा)",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "चैत्र कृष्ण अष्टमी",
          pujaWindow: `प्रातः पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
      }
      if (mPurnimanta === 0 && tIdxSr === 0) {
        addFest('chaitra-navratri', makeLunarEntry(0, solar.sunriseRaw, {
          name: "चैत्र नवरात्रि प्रारंभ / गुड़ी पड़वा / नव संवत्सर",
          type: "नवरात्रि महापर्व",
          category: 'major',
          hinduDate: "चैत्र शुक्ल प्रतिपदा",
          pujaWindow: `कलश स्थापना: ${solar.sunrise} से ${formatMinutesTo12HourTime(solar.sunriseRaw + 150)} (अभिजित: ${formatMinutesTo12HourTime(noonMin - 24)} - ${formatMinutesTo12HourTime(noonMin + 24)})`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin + 24
        }));
      }
      if (mPurnimanta === 0 && (tIdxNoon === 8 || tIdxSr === 8)) {
        addFest('ram-navami', makeLunarEntry(8, noonMin, {
          name: "श्रीराम नवमी (महानवमी)",
          type: "महा पर्व",
          category: 'major',
          hinduDate: "चैत्र शुक्ल नवमी",
          pujaWindow: `मध्याह्न श्रीराम जन्मोत्सव: ${formatMinutesTo12HourTime(noonMin - 60)} से ${formatMinutesTo12HourTime(noonMin + 60)}`,
          pujaStartMin: noonMin - 60,
          pujaEndMin: noonMin + 60
        }));
      }
      if (mPurnimanta === 0 && tIdxSr === 14) {
        addFest('hanuman-jayanti', makeLunarEntry(14, solar.sunriseRaw, {
          name: "हनुमान जयंती / चैत्र पूर्णिमा",
          type: "महा जयंती",
          category: 'purnima_amavasya',
          hinduDate: "चैत्र पूर्णिमा",
          pujaWindow: `प्रातः बजरंगबली पूजन एवं स्नान-दान: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
        addedSpecialPurnima = true;
      }

      // Vaishakha (1)
      if (mPurnimanta === 1 && tIdxSr === 2) {
        addFest('akshaya-tritiya', makeLunarEntry(2, solar.sunriseRaw, {
          name: "अक्षय तृतीया (परशुराम जयंती)",
          type: "अबूझ मुहूर्त",
          category: 'major',
          hinduDate: "वैशाख शुक्ल तृतीया",
          pujaWindow: `स्वयंसिद्ध अबूझ मुहूर्त: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin,
          baseDoshNote: "स्वयंसिद्ध अबूझ मुहूर्त — कोई पंचांग शुद्धि दोष नहीं, सभी शुभ कार्य व दान अक्षय फलदायी।"
        }));
      }
      if (mPr === 1 && !lunarPr.isAdhik && tIdxPr === 13) {
        addFest('narasimha-jayanti', makeLunarEntry(13, solar.sunsetRaw, {
          name: "श्री नृसिंह जयंती",
          type: "जयंती व्रत",
          category: 'major',
          hinduDate: "वैशाख शुक्ल चतुर्दशी",
          pujaWindow: `सायंकाल नृसिंह पूजन: ${solar.sunset} के आसपास`,
          pujaStartMin: solar.sunsetRaw - 24,
          pujaEndMin: solar.sunsetRaw + 48
        }));
      }
      if (mPurnimanta === 1 && tIdxSr === 14) {
        addFest('buddha-purnima', makeLunarEntry(14, solar.sunriseRaw, {
          name: "बुद्ध पूर्णिमा / वैशाख पूर्णिमा",
          type: "महा पर्व",
          category: 'purnima_amavasya',
          hinduDate: "वैशाख पूर्णिमा",
          pujaWindow: `गंगा स्नान व दान पुण्यकाल: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
        addedSpecialPurnima = true;
      }

      // Jyeshtha (2)
      if (mPurnimanta === 2 && tIdxSr === 29) {
        addFest('vat-savitri', makeLunarEntry(29, solar.sunriseRaw, {
          name: "वट सावित्री व्रत / शनि जयंती (ज्येष्ठ अमावस्या)",
          type: "सौभाग्य व्रत",
          category: 'purnima_amavasya',
          hinduDate: "ज्येष्ठ अमावस्या",
          pujaWindow: `वट पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin,
          baseDoshNote: weekday === 1 ? "सोमवती अमावस्या महायोग भी संयुक्त है!" : "वट सावित्री अमावस्या भद्रा-रहित व शुद्ध है।"
        }));
        addedSpecialAmavasya = true;
      }
      if (mPurnimanta === 2 && tIdxSr === 9) {
        addFest('ganga-dussehra', makeLunarEntry(9, solar.sunriseRaw, {
          name: "गंगा दशहरा",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "ज्येष्ठ शुक्ल दशमी",
          pujaWindow: `गंगा स्नान पुण्यकाल: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
      }

      // Ashadha (3)
      if (mPurnimanta === 3 && tIdxSr === 1) {
        addFest('rath-yatra', makeLunarEntry(1, solar.sunriseRaw, {
          name: "श्री जगन्नाथ रथ यात्रा",
          type: "रथोत्सव",
          category: 'major',
          hinduDate: "आषाढ़ शुक्ल द्वितीया",
          pujaWindow: `रथारोहण व दर्शन: ${solar.sunrise} से सायं तक`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw
        }));
      }
      if (mPurnimanta === 3 && tIdxSr === 14) {
        addFest('guru-purnima', makeLunarEntry(14, solar.sunriseRaw, {
          name: "गुरु पूर्णिमा (व्यास पूजा / आषाढ़ी)",
          type: "महा पर्व",
          category: 'purnima_amavasya',
          hinduDate: "आषाढ़ पूर्णिमा",
          pujaWindow: `गुरु पूजन एवं स्नान-दान: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
        addedSpecialPurnima = true;
      }

      // Shravana (4)
      if (mPurnimanta === 4 && tIdxSr === 29) {
        addFest('hariyali-amavasya', makeLunarEntry(29, solar.sunriseRaw, {
          name: "हरियाली अमावस्या",
          type: "प्रमुख अमावस्या",
          category: 'purnima_amavasya',
          hinduDate: "श्रावण अमावस्या",
          pujaWindow: `स्नान-दान एवं वृक्षारोपण: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
        addedSpecialAmavasya = true;
      }
      if (mPurnimanta === 4 && tIdxSr === 2) {
        addFest('hariyali-teej', makeLunarEntry(2, solar.sunriseRaw, {
          name: "हरियाली तीज (मधुश्रवा तृतीया)",
          type: "सौभाग्य व्रत",
          category: 'major',
          hinduDate: "श्रावण शुक्ल तृतीया",
          pujaWindow: `प्रातः एवं प्रदोष शिव-गौरी पूजन: ${solar.sunrise} से ${solar.sunset}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw
        }));
      }
      if (mPurnimanta === 4 && tIdxSr === 4) {
        addFest('nag-panchami', makeLunarEntry(4, solar.sunriseRaw, {
          name: "नाग पंचमी",
          type: "पर्व एवं व्रत",
          category: 'chaturthi_panchami',
          hinduDate: "श्रावण शुक्ल पंचमी",
          pujaWindow: `प्रातः नाग देव पूजन: ${solar.sunrise} से ${formatMinutesTo12HourTime(solar.sunriseRaw + 160)}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunriseRaw + 160
        }));
      }
      if (mPurnimanta === 4 && tIdxSr === 14) {
        addFest('raksha-bandhan', makeLunarEntry(14, solar.sunriseRaw, {
          name: "रक्षा बंधन / श्रावणी पूर्णिमा",
          type: "महा पर्व",
          category: 'purnima_amavasya',
          hinduDate: "श्रावण पूर्णिमा",
          pujaWindow: `राखी बांधने का शुभ समय (भद्रा उपरांत)`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw,
          bhadraCritical: true
        }));
        addedSpecialPurnima = true;
      }

      // Bhadrapada (5)
      if (mEv === 5 && !lunarEv.isAdhik && tIdxEv === 17) {
        addFest('kajari-teej', makeLunarEntry(17, solar.sunsetRaw + 90, {
          name: "कजरी तीज (सतुआ तीज)",
          type: "सौभाग्य व्रत",
          category: 'major',
          hinduDate: "भाद्रपद कृष्ण तृतीया",
          pujaWindow: `नीमड़ी माता व चंद्रोदय अर्घ्य (रात्रि)`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 240,
          bhadraCritical: false
        }));
      }
      if (mNi === 5 && !lunarNi.isAdhik && tIdxNi === 22) {
        addFest('janmashtami', makeLunarEntry(22, midNightMin, {
          name: "श्री कृष्ण जन्माष्टमी",
          type: "महा व्रत",
          category: 'major',
          hinduDate: "भाद्रपद कृष्ण अष्टमी",
          pujaWindow: `निशीथ काल पूजा: ${formatMinutesTo12HourTime(midNightMin - 24)} से ${formatMinutesTo12HourTime(midNightMin + 24)}`,
          pujaStartMin: midNightMin - 24,
          pujaEndMin: midNightMin + 24
        }));
      }
      if (mPurnimanta === 5 && tIdxSr === 2) {
        addFest('hartalika-teej', makeLunarEntry(2, solar.sunriseRaw, {
          name: "हरितालिका तीज व्रत",
          type: "सौभाग्य महाव्रत",
          category: 'major',
          hinduDate: "भाद्रपद शुक्ल तृतीया",
          pujaWindow: `प्रातः एवं प्रदोष काल पूजन: ${solar.sunset} के पश्चात`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 120,
          baseDoshNote: tIdxNextSr === 3 ? "चतुर्थी युता होने से प्रातः पूजन भी उत्तम, द्वितीया विद्धा न होने से निर्दोष।" : "हरितालिका तीज व्रत शुद्ध है।"
        }));
      }
      if (mNoon === 5 && !lunarNoon.isAdhik && tIdxNoon === 3) {
        addFest('ganesh-chaturthi', makeLunarEntry(3, noonMin, {
          name: "श्री गणेश चतुर्थी (सिद्धिविनायक)",
          type: "महा पर्व",
          category: 'chaturthi_panchami',
          hinduDate: "भाद्रपद शुक्ल चतुर्थी",
          pujaWindow: `मध्याह्न गणेश स्थापना: ${formatMinutesTo12HourTime(noonMin - 75)} से ${formatMinutesTo12HourTime(noonMin + 75)}`,
          pujaStartMin: noonMin - 75,
          pujaEndMin: noonMin + 75,
          bhadraCritical: false
        }));
      }
      if (mNoon === 5 && !lunarNoon.isAdhik && tIdxNoon === 4) {
        addFest('rishi-panchami', makeLunarEntry(4, noonMin, {
          name: "ऋषि पंचमी",
          type: "व्रत",
          category: 'chaturthi_panchami',
          hinduDate: "भाद्रपद शुक्ल पंचमी",
          pujaWindow: `मध्याह्न सप्तर्षि पूजन: ${formatMinutesTo12HourTime(noonMin - 70)} से ${formatMinutesTo12HourTime(noonMin + 70)}`,
          pujaStartMin: noonMin - 70,
          pujaEndMin: noonMin + 70
        }));
      }
      if (mNoon === 5 && !lunarNoon.isAdhik && tIdxNoon === 7) {
        addFest('radhashtami', makeLunarEntry(7, noonMin, {
          name: "श्री राधाष्टमी",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "भाद्रपद शुक्ल अष्टमी",
          pujaWindow: `मध्याह्न राधारानी पूजन: ${formatMinutesTo12HourTime(noonMin - 60)} से ${formatMinutesTo12HourTime(noonMin + 60)}`,
          pujaStartMin: noonMin - 60,
          pujaEndMin: noonMin + 60,
          bhadraCritical: false
        }));
      }
      if (mPurnimanta === 5 && tIdxSr === 13) {
        addFest('anant-chaturdashi', makeLunarEntry(13, solar.sunriseRaw, {
          name: "अनंत चतुर्दशी (गणेश विसर्जन)",
          type: "प्रमुख व्रत",
          category: 'major',
          hinduDate: "भाद्रपद शुक्ल चतुर्दशी",
          pujaWindow: `प्रातः अनंत सूत्र पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
      }

      // Ashvina (6)
      if (mPurnimanta === 6 && tIdxSr === 29) {
        addFest('mahalaya-amavasya', makeLunarEntry(29, noonMin, {
          name: "सर्वपितृ अमावस्या (महालय श्राद्ध समापन)",
          type: "श्राद्ध महापर्व",
          category: 'purnima_amavasya',
          hinduDate: "आश्विन अमावस्या",
          pujaWindow: `कुतुप/अपराह्न पितृ तर्पण व पिंडदान: ${formatMinutesTo12HourTime(noonMin - 24)} से ${formatMinutesTo12HourTime(noonMin + 120)}`,
          pujaStartMin: noonMin - 24,
          pujaEndMin: noonMin + 120
        }));
        addedSpecialAmavasya = true;
      }
      if (mPurnimanta === 6 && tIdxSr === 0) {
        addFest('sharad-navratri', makeLunarEntry(0, solar.sunriseRaw, {
          name: "शारदीय नवरात्रि प्रारंभ (घटस्थापना)",
          type: "नवरात्रि महापर्व",
          category: 'major',
          hinduDate: "आश्विन शुक्ल प्रतिपदा",
          pujaWindow: `कलश स्थापना: ${solar.sunrise} से ${formatMinutesTo12HourTime(solar.sunriseRaw + 180)}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunriseRaw + 180
        }));
      }
      if (mPurnimanta === 6 && tIdxSr === 7) {
        addFest('durga-ashtami', makeLunarEntry(7, solar.sunriseRaw, {
          name: "शारदीय दुर्गा महाष्टमी",
          type: "महा पर्व",
          category: 'major',
          hinduDate: "आश्विन शुक्ल अष्टमी",
          pujaWindow: `प्रातः महाष्टमी पूजन व कन्या पूजन (भद्रा उपरांत शुभ)`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin,
          bhadraCritical: false
        }));
      }
      if (mPurnimanta === 6 && tIdxSr === 8) {
        addFest('maha-navami', makeLunarEntry(8, solar.sunriseRaw, {
          name: "महानवमी (शारदीय हवन व कन्या पूजन)",
          type: "महा पर्व",
          category: 'major',
          hinduDate: "आश्विन शुक्ल नवमी",
          pujaWindow: `हवन व कन्या पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
      }
      if (mPurnimanta === 6 && tIdxSr === 9) {
        addFest('dussehra', makeLunarEntry(9, noonMin + 120, {
          name: "विजयादशमी / दशहरा",
          type: "महा पर्व",
          category: 'major',
          hinduDate: "आश्विन शुक्ल दशमी",
          pujaWindow: `विजय मुहूर्त: ${formatMinutesTo12HourTime(noonMin + 96)} से ${formatMinutesTo12HourTime(noonMin + 144)}`,
          pujaStartMin: noonMin + 96,
          pujaEndMin: noonMin + 144
        }));
      }
      if (mNi === 6 && !lunarNi.isAdhik && tIdxNi === 14) {
        addFest('sharad-purnima', makeLunarEntry(14, midNightMin, {
          name: "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)",
          type: "महा पूर्णिमा",
          category: 'purnima_amavasya',
          hinduDate: "आश्विन पूर्णिमा",
          pujaWindow: `रात्रि अमृत खीर दर्शन व कोजागरी पूजा: ${formatMinutesTo12HourTime(midNightMin - 30)} से ${formatMinutesTo12HourTime(midNightMin + 30)}`,
          pujaStartMin: midNightMin - 30,
          pujaEndMin: midNightMin + 30
        }));
        addedSpecialPurnima = true;
      }

      // Kartika (7)
      if (mEv === 7 && !lunarEv.isAdhik && tIdxEv === 18) {
        addFest('karwa-chauth', makeLunarEntry(18, solar.sunsetRaw + 90, {
          name: "करवा चौथ / संकष्टी चतुर्थी",
          type: "सौभाग्य महाव्रत",
          category: 'chaturthi_panchami',
          hinduDate: "कार्तिक कृष्ण चतुर्थी",
          pujaWindow: `करवा पूजन व चन्द्रोदय अर्घ्य: सायं ${solar.sunset} के पश्चात`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 240,
          bhadraCritical: true
        }));
      }
      if (mNi === 7 && !lunarNi.isAdhik && tIdxNi === 22) {
        addFest('ahoi-ashtami', makeLunarEntry(22, solar.sunsetRaw + 45, {
          name: "अहोई अष्टमी व्रत",
          type: "मातृ व्रत",
          category: 'major',
          hinduDate: "कार्तिक कृष्ण अष्टमी",
          pujaWindow: `संध्या तारा दर्शन पूजन: ${formatMinutesTo12HourTime(solar.sunsetRaw + 20)} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 95)}`,
          pujaStartMin: solar.sunsetRaw + 20,
          pujaEndMin: solar.sunsetRaw + 95
        }));
      }
      if (mPr === 7 && !lunarPr.isAdhik && tIdxPr === 27) {
        addFest('dhanteras', makeLunarEntry(27, solar.sunsetRaw + 30, {
          name: "धनतेरस (धन्वंतरि जयंती / प्रदोष)",
          type: "महा पर्व",
          category: 'pradosh',
          hinduDate: "कार्तिक कृष्ण त्रयोदशी",
          pujaWindow: `प्रदोष काल कुबेर-धन्वंतरि पूजन: ${solar.sunset} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 96)}`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 96,
          bhadraCritical: true
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 28) {
        addFest('narak-chaturdashi', makeLunarEntry(28, solar.sunriseRaw, {
          name: "नरक चतुर्दशी (छोटी दिवाली)",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "कार्तिक कृष्ण चतुर्दशी",
          pujaWindow: `अभ्यंग स्नान: सूर्योदय पूर्व (${formatMinutesTo12HourTime(solar.sunriseRaw - 72)} - ${solar.sunrise})`,
          pujaStartMin: solar.sunriseRaw - 72,
          pujaEndMin: solar.sunriseRaw
        }));
      }
      if ((mPr === 7 && !lunarPr.isAdhik && tIdxPr === 29) || (mPurnimanta === 7 && tIdxSr === 29)) {
        addFest('diwali', makeLunarEntry(29, solar.sunsetRaw + 30, {
          name: "दीपावली / श्री महालक्ष्मी पूजन",
          type: "महा पर्व",
          category: 'purnima_amavasya',
          hinduDate: "कार्तिक अमावस्या",
          pujaWindow: `प्रदोष काल लक्ष्मी पूजा: ${solar.sunset} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 144)}`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 144
        }));
        addedSpecialAmavasya = true;
      }
      if (mPurnimanta === 7 && tIdxSr === 0) {
        addFest('govardhan-puja', makeLunarEntry(0, solar.sunriseRaw, {
          name: "गोवर्धन पूजा / अन्नकूट",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "कार्तिक शुक्ल प्रतिपदा",
          pujaWindow: `प्रातः एवं सायं अन्नकूट पूजा: ${solar.sunrise} से सायं`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw
        }));
      }
      if (mNoon === 7 && !lunarNoon.isAdhik && tIdxNoon === 1) {
        addFest('bhai-dooj', makeLunarEntry(1, noonMin + 90, {
          name: "भैया दूज (यम द्वितीया / चित्रगुप्त पूजा)",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "कार्तिक शुक्ल द्वितीया",
          pujaWindow: `अपराह्न तिलक मुहूर्त: ${formatMinutesTo12HourTime(noonMin + 45)} से ${formatMinutesTo12HourTime(noonMin + 180)}`,
          pujaStartMin: noonMin + 45,
          pujaEndMin: noonMin + 180
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 3) {
        const nkWin = getTithiBoundaryWindow(dt, 3, noonMin, system);
        const nkDosh = inspectVratDosh(dt, nkWin.startMin, nkWin.endMin, system);
        addFest('chhath-nahay-khay', makeLunarEntry(3, noonMin, {
          name: "छठ महापर्व (नहाय-खाय)",
          type: "छठ महापर्व",
          category: 'chaturthi_panchami',
          hinduDate: "कार्तिक शुक्ल चतुर्थी",
          pujaWindow: `प्रातः पवित्र स्नान एवं कद्दू-भात प्रसाद: ${solar.sunrise} से ${solar.localNoon}`,
          extraDoshOverride: {
            hasDosh: false,
            doshStatus: 'दोष रहित (नहाय-खाय शुद्ध)',
            doshDetail: nkDosh.hasBhadra
              ? `प्रातः पवित्र स्नान व सात्विक प्रसाद में भद्रा बाधक नहीं (द्वितीयार्ध भद्रा: ${nkDosh.bhadraStartStr} से ${nkDosh.bhadraEndStr} केवल सकाम मांगलिक कार्यों हेतु)।`
              : 'छठ नहाय-खाय पूर्णतः भद्रा रहित एवं शुद्ध है।'
          }
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 4) {
        addFest('chhath-kharna', makeLunarEntry(4, solar.sunsetRaw + 30, {
          name: "छठ महापर्व (लोहंडा एवं खरना)",
          type: "छठ महापर्व",
          category: 'chaturthi_panchami',
          hinduDate: "कार्तिक शुक्ल पंचमी",
          pujaWindow: `सायं खरना पूजा (खीर-रोटी प्रसाद): ${solar.sunset} के पश्चात`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 120
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 5) {
        addFest('chhath-puja', makeLunarEntry(5, solar.sunsetRaw - 30, {
          name: "छठ पूजा (संध्या अर्घ्य)",
          type: "छठ महापर्व",
          category: 'major',
          hinduDate: "कार्तिक शुक्ल षष्ठी",
          pujaWindow: `अस्ताचलगामी सूर्य अर्घ्य: ${formatMinutesTo12HourTime(solar.sunsetRaw - 45)} से ${solar.sunset}`,
          pujaStartMin: solar.sunsetRaw - 45,
          pujaEndMin: solar.sunsetRaw
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 6) {
        addFest('chhath-usha-arghya', makeLunarEntry(6, solar.sunriseRaw, {
          name: "छठ महापर्व (उषा अर्घ्य एवं पारण)",
          type: "छठ महापर्व",
          category: 'major',
          hinduDate: "कार्तिक शुक्ल सप्तमी",
          pujaWindow: `उदीयमान सूर्य अर्घ्य: ${solar.sunrise} से ${formatMinutesTo12HourTime(solar.sunriseRaw + 45)}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunriseRaw + 45
        }));
      }
      if (mPr === 7 && !lunarPr.isAdhik && tIdxPr === 11) {
        addFest('tulsi-vivah', makeLunarEntry(11, solar.sunsetRaw + 30, {
          name: "तुलसी विवाह (द्वादशी)",
          type: "प्रमुख पर्व",
          category: 'major',
          hinduDate: "कार्तिक शुक्ल द्वादशी",
          pujaWindow: `प्रदोष काल तुलसी-शालिग्राम विवाह: ${solar.sunset} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 96)}`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 96
        }));
      }
      if (mPurnimanta === 7 && tIdxSr === 14) {
        addFest('kartik-purnima', makeLunarEntry(14, solar.sunriseRaw, {
          name: "कार्तिक पूर्णिमा / देव दीपावली",
          type: "महा पूर्णिमा",
          category: 'purnima_amavasya',
          hinduDate: "कार्तिक पूर्णिमा",
          pujaWindow: `गंगा स्नान (प्रातः ${solar.sunrise}) एवं देव दीपावली दीपदान (${solar.sunset})`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: solar.sunsetRaw + 90
        }));
        addedSpecialPurnima = true;
      }

      // Margashirsha (8)
      if (mNoon === 8 && !lunarNoon.isAdhik && tIdxNoon === 4) {
        addFest('vivah-panchami', makeLunarEntry(4, noonMin, {
          name: "विवाह पंचमी (श्रीराम-सीता विवाहोत्सव)",
          type: "प्रमुख पर्व",
          category: 'chaturthi_panchami',
          hinduDate: "मार्गशीर्ष शुक्ल पंचमी",
          pujaWindow: `मध्याह्न एवं सायं विवाहोत्सव पूजन`,
          pujaStartMin: noonMin - 60,
          pujaEndMin: solar.sunsetRaw + 90
        }));
      }
      if (mPurnimanta === 8 && tIdxSr === 5) {
        addFest('skanda-shashthi', makeLunarEntry(5, solar.sunriseRaw, {
          name: "स्कन्द षष्ठी / चम्पा षष्ठी",
          type: "व्रत",
          category: 'major',
          hinduDate: "मार्गशीर्ष शुक्ल षष्ठी",
          pujaWindow: `प्रातः कार्तिकेय पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin
        }));
      }
      if (mPr === 8 && !lunarPr.isAdhik && (tIdxPr === 14 || tIdxSr === 14)) {
        addFest('dattatreya-jayanti', makeLunarEntry(14, solar.sunsetRaw + 30, {
          name: "दत्तात्रेय जयंती (प्रदोष पूर्णिमा)",
          type: "जयंती एवं पूर्णिमा",
          category: 'purnima_amavasya',
          hinduDate: "मार्गशीर्ष पूर्णिमा",
          pujaWindow: `प्रदोष काल पूजन: ${solar.sunset} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 90)}`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 90
        }));
        if (tIdxSr === 14) addedSpecialPurnima = true;
      }

      // Magha (10)
      if (mPurnimanta === 10 && tIdxSr === 29) {
        addFest('mauni-amavasya', makeLunarEntry(29, solar.sunriseRaw, {
          name: "मौनी अमावस्या (माघी महास्नान)",
          type: "महा अमावस्या",
          category: 'purnima_amavasya',
          hinduDate: "माघ अमावस्या",
          pujaWindow: `मौन स्नान-दान पुण्यकाल: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin,
          baseDoshNote: weekday === 1 ? "सोमवती + मौनी अमावस्या महायोग (अत्यंत पावन)!" : "मौनी अमावस्या भद्रा-रहित व अति पवित्र है।"
        }));
        addedSpecialAmavasya = true;
      }
      if (mNoon === 10 && !lunarNoon.isAdhik && tIdxNoon === 4) {
        addFest('vasant-panchami', makeLunarEntry(4, noonMin, {
          name: "वसन्त पंचमी (सरस्वती पूजा)",
          type: "महा पर्व",
          category: 'chaturthi_panchami',
          hinduDate: "माघ शुक्ल पंचमी",
          pujaWindow: `पूर्वाह्न सरस्वती पूजन: ${solar.sunrise} से ${solar.localNoon}`,
          pujaStartMin: solar.sunriseRaw,
          pujaEndMin: noonMin,
          baseDoshNote: "स्वयंसिद्ध अबूझ मुहूर्त (विद्यारंभ, सरस्वती पूजन व शुभ कार्य पूर्णतः निर्दोष)।"
        }));
      }
      if (mPurnimanta === 10 && tIdxSr === 6) {
        addFest('ratha-saptami', makeLunarEntry(6, solar.sunriseRaw, {
          name: "रथ सप्तमी (सूर्य जयंती / अचला सप्तमी)",
          type: "सूर्य पर्व",
          category: 'major',
          hinduDate: "माघ शुक्ल सप्तमी",
          pujaWindow: `अरुणोदय स्नान व सूर्य अर्घ्य: ${formatMinutesTo12HourTime(solar.sunriseRaw - 48)} से ${solar.sunrise}`,
          pujaStartMin: solar.sunriseRaw - 48,
          pujaEndMin: solar.sunriseRaw + 30
        }));
      }

      // Phalguna (11)
      if (mNi === 11 && !lunarNi.isAdhik && tIdxNi === 28) {
        const msWin = getTithiBoundaryWindow(dt, 28, midNightMin, system);
        const msDosh = inspectVratDosh(dt, msWin.startMin, msWin.endMin, system);
        addFest('mahashivaratri', makeLunarEntry(28, midNightMin, {
          name: "महाशिवरात्रि महापर्व",
          type: "महा व्रत",
          category: 'major',
          hinduDate: "फाल्गुन कृष्ण चतुर्दशी",
          pujaWindow: `निशीथ काल शिव पूजन: ${formatMinutesTo12HourTime(midNightMin - 24)} से ${formatMinutesTo12HourTime(midNightMin + 24)}`,
          extraDoshOverride: {
            hasDosh: false,
            doshStatus: 'शुद्ध महाव्रत (शिव पूजन में भद्रा बाधक नहीं)',
            doshDetail: msDosh.hasBhadra
              ? `निशीथ व्यापिनी फाल्गुन कृष्ण चतुर्दशी महाशिवरात्रि हेतु परम शुद्ध है (पूर्वार्ध में ${msDosh.bhadraStartStr} - ${msDosh.bhadraEndStr} तक भद्रा होने पर भी शिव पूजन व रुद्राभिषेक में कोई दोष नहीं माना जाता)।`
              : 'महाशिवरात्रि पूर्णतः दोष रहित एवं परम फलदायी है।'
          }
        }));
      }
      if (mPr === 11 && !lunarPr.isAdhik && tIdxPr === 14) {
        addFest('holika-dahan', makeLunarEntry(14, solar.sunsetRaw + 30, {
          name: "होलिका दहन",
          type: "महा पर्व",
          category: 'purnima_amavasya',
          hinduDate: "फाल्गुन पूर्णिमा",
          pujaWindow: `प्रदोष काल होलिका दहन: ${solar.sunset} के पश्चात (भद्रा पुच्छ/भद्रा समाप्ति अनुसार)`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 150,
          bhadraCritical: true
        }));
        if (tIdxSr === 14) addedSpecialPurnima = true;
      }
    }

    // 4. ALL Monthly Ekadashis (Shukla & Krishna — named & with Dashami-Viddha + Harivasara + Parana rules)
    if (tIdxSr === 10 || tIdxSr === 25 || (tIdxSr === 9 && tIdxNextSr === 11) || (tIdxSr === 24 && tIdxNextSr === 26)) {
      const ekIdx = (tIdxSr === 10 || (tIdxSr === 9 && tIdxNextSr === 11)) ? 10 : 25;
      const isEkShukla = ekIdx === 10;
      const ekPakshaHi = isEkShukla ? 'शुक्ल' : 'कृष्ण';
      const ekMonthIdx = lunarSr.purnimantaIndex;
      const ekName = lunarSr.isAdhik
        ? (isEkShukla ? "पद्मिनी (अधिक) एकादशी" : "परमा (अधिक) एकादशी")
        : (isEkShukla ? (SHUKLA_EKADASHI_NAMES[ekMonthIdx] || "शुक्ल एकादशी") : (KRISHNA_EKADASHI_NAMES[ekMonthIdx] || "कृष्ण एकादशी"));

      const isKshayaEk = (tIdxSr === 9 && tIdxNextSr === 11) || (tIdxSr === 24 && tIdxNextSr === 26);
      const isTwoDayEk = (tIdxSr === ekIdx && tIdxNextSr === ekIdx);
      const isDashamiViddha = !isKshayaEk && (tIdxArun === ekIdx - 1);

      // Find previous day Ekadashi check so Day 2 of 2-day Ekadashi gets labelled Vaishnava clearly
      const prevDt = new Date(dt.getTime() - 86400000);
      const prevSolar = calculateSunriseSunset(prevDt, latitude, longitude);
      const tIdxPrevSr = Math.floor(getNirayanaAtJD(getJulianDateIST(prevDt, 0, prevSolar.sunriseRaw), system).diff / 12) % 30;
      const isSecondDayVaishnava = tIdxPrevSr === ekIdx && tIdxSr === ekIdx;

      const winEk = getTithiBoundaryWindow(dt, ekIdx, isKshayaEk ? solar.sunriseRaw + 360 : solar.sunriseRaw, system);
      const winDwadashi = getTithiBoundaryWindow(dt, ekIdx + 1, winEk.endMin + 120, system);
      const hariVasaraEndMin = winEk.endMin + (winDwadashi.endMin - winEk.endMin) * 0.25;

      // Parana timing on next morning (or day after for 2-day Smarta)
      const paranaBaseDt = isTwoDayEk && !isSecondDayVaishnava ? new Date(dt.getTime() + 2 * 86400000) : nextDt;
      const paranaSolar = calculateSunriseSunset(paranaBaseDt, latitude, longitude);
      const paranaDayOffsetMin = isTwoDayEk && !isSecondDayVaishnava ? 2880 : 1440;
      const paranaStartMin = Math.max(paranaDayOffsetMin + paranaSolar.sunriseRaw, hariVasaraEndMin);
      const paranaEndMin = Math.min(winDwadashi.endMin, paranaDayOffsetMin + paranaSolar.sunriseRaw + (paranaSolar.sunsetRaw - paranaSolar.sunriseRaw) / 5);

      const paranaStr = paranaStartMin < winDwadashi.endMin
        ? `पारण: ${formatFestivalDateTime(dt, paranaStartMin)} से ${formatFestivalDateTime(dt, Math.max(paranaStartMin + 30, paranaEndMin))} (हरिवासर समाप्ति: ${formatFestivalDateTime(dt, hariVasaraEndMin)})`
        : `द्वादशी सूर्योदय से पूर्व समाप्त; अगले प्रातः सूर्योदय (${paranaSolar.sunrise}) पश्चात पारण शुभ`;

      let displayTitle = ekName;
      let hasEkDosh = false;
      let ekDoshStatus = "दोष रहित (शुद्ध एकादशी)";
      let ekDoshDetail = "अरुणोदय काल (सूर्योदय से 96 मिनट पूर्व) में दशमी विद्धा नहीं है — स्मार्त व वैष्णव दोनों के लिए पूर्णतः शुद्ध एवं सर्वसम्मत।";

      if (isSecondDayVaishnava) {
        displayTitle = `${ekName} (वैष्णव / द्वादशी युता)`;
        hasEkDosh = false;
        ekDoshStatus = "सर्वोत्तम शुद्ध (द्वादशी युता)";
        ekDoshDetail = "दशमी विद्धा से पूर्णतः मुक्त वैष्णव एकादशी — विष्णु भक्तों एवं गृहस्थों के लिए परम श्रेष्ठ।";
      } else if (isDashamiViddha && isTwoDayEk) {
        displayTitle = `${ekName} (स्मार्त मत)`;
        hasEkDosh = true;
        ekDoshStatus = "दशमी विद्धा दोष (वैष्णव व्रत कल)";
        ekDoshDetail = `अरुणोदय में दशमी शेष होने से दशमी विद्धा दोष है — स्मार्त आज रख सकते हैं, किंतु वैष्णव मत में कल द्वादशी युता एकादशी रखना श्रेष्ठ है।`;
      } else if (isDashamiViddha) {
        hasEkDosh = true;
        ekDoshStatus = "आंशिक दशमी विद्धा";
        ekDoshDetail = "अरुणोदय के आस-पास दशमी थी, किंतु एकदशी ही मुख्य है; हरिवासर के पश्चात विधिवत पारण करें।";
      } else if (isKshayaEk) {
        hasEkDosh = false;
        ekDoshStatus = "क्षय योग (आज ही व्रत)";
        ekDoshDetail = "एकादशी तिथि सूर्योदय के बाद प्रारंभ होकर अगले सूर्योदय से पहले समाप्त हो रही है, अतः आज ही व्रत सर्वसम्मत है।";
      }

      const doshEk = inspectVratDosh(dt, winEk.startMin, winEk.endMin, system);
      if (doshEk.hasBhadra) {
        ekDoshDetail += ` (एकादशी पर ${doshEk.bhadraStartStr} - ${doshEk.bhadraEndStr} तक भद्रा का ध्यान रखें, यद्यपि विष्णु पूजन में भद्रा बाधक नहीं मानी जाती।)`;
      }

      const keySuffix = isSecondDayVaishnava ? 'vaishnava' : 'main';
      addFest(`ekadashi-${lunarSr.purnimantaName}-${paksha}-${keySuffix}`, {
        name: displayTitle,
        date: dateLabel,
        dayNum: day,
        time: winEk.durationText,
        type: isSecondDayVaishnava ? "वैष्णव एकादशी" : "एकादशी महाव्रत",
        hinduDate: `${lunarSr.purnimantaName} ${ekPakshaHi} एकादशी`,
        category: 'ekadashi',
        startTime: winEk.startStr,
        endTime: winEk.endStr,
        durationText: winEk.durationText,
        pujaWindow: paranaStr,
        hasDosh: hasEkDosh,
        doshStatus: ekDoshStatus,
        doshDetail: ekDoshDetail
      });
    }

    // 5. ALL Monthly Pradosh Vrat (Trayodashi at Pradosh Kaal sunset..sunset+96m)
    if (tIdxPr === 12 || tIdxPr === 27) {
      const pLabel = tIdxPr === 12 ? 'शुक्ल' : 'कृष्ण';
      if (!(mPr === 7 && tIdxPr === 27 && !lunarPr.isAdhik)) {
        const vaarPrefix =
          weekday === 1 ? 'सोम प्रदोष व्रत' :
          weekday === 2 ? 'भौम प्रदोष व्रत' :
          weekday === 6 ? 'शनि प्रदोष व्रत' :
          weekday === 0 ? 'भानु प्रदोष व्रत' :
          weekday === 3 ? 'सौम्य (बुध) प्रदोष व्रत' :
          weekday === 4 ? 'गुरु प्रदोष व्रत' : 'भृगु (शुक्र) प्रदोष व्रत';

        const specialYogaNote =
          weekday === 1 ? 'सोम प्रदोष (इच्छापूर्ति व चंद्र बल हेतु अति पावन)' :
          weekday === 2 ? 'भौम प्रदोष (रोग एवं ऋण मुक्ति हेतु विशेष)' :
          weekday === 6 ? 'शनि प्रदोष (संतान सुख व शनि शांति हेतु महायोग)' : `${vaarsText(weekday)} प्रदोष व्रत`;

        addFest(`pradosh-${lunarPr.purnimantaName}-${pLabel}`, makeLunarEntry(tIdxPr, solar.sunsetRaw + 30, {
          name: `${vaarPrefix} (${pLabel} त्रयोदशी)`,
          type: "त्रयोदशी / प्रदोष",
          category: 'pradosh',
          hinduDate: `${lunarPr.purnimantaName} ${pLabel} त्रयोदशी`,
          pujaWindow: `प्रदोष काल शिव पूजा: ${solar.sunset} से ${formatMinutesTo12HourTime(solar.sunsetRaw + 96)}`,
          pujaStartMin: solar.sunsetRaw,
          pujaEndMin: solar.sunsetRaw + 96,
          bhadraCritical: false,
          baseDoshNote: `${specialYogaNote} — सायंकाल त्रयोदशी व्यापिनी होने से पूर्णतः शुद्ध है।`
        }));
      }
    }

    // 6. ALL Monthly Chaturthi Vrats: Sankashti (Krishna Evening) & Vinayaka (Shukla Madhyahna)
    if (tIdxEv === 18 && !(mEv === 7 && !lunarEv.isAdhik)) {
      const sankName = lunarEv.isAdhik
        ? `अधिक मास संकष्टी चतुर्थी`
        : (SANKASHTI_CHATURTHI_NAMES[mEv] || `संकष्टी गणेश चतुर्थी`);
      const isAngarki = weekday === 2;
      addFest(`sankashti-${lunarEv.purnimantaName}`, makeLunarEntry(18, solar.sunsetRaw + 90, {
        name: isAngarki ? `अंगारकी ${sankName}` : sankName,
        type: isAngarki ? "अंगारकी महायोग" : "चतुर्थी व्रत",
        category: 'chaturthi_panchami',
        hinduDate: `${lunarEv.purnimantaName} कृष्ण चतुर्थी`,
        pujaWindow: `चन्द्रोदय अर्घ्य व गणेश पूजन: सायं ${solar.sunset} के पश्चात`,
        pujaStartMin: solar.sunsetRaw,
        pujaEndMin: solar.sunsetRaw + 240,
        bhadraCritical: false,
        baseDoshNote: isAngarki ? "मंगलवार युता अंगारकी संकष्टी — वर्ष भर की चतुर्थी के समान महाफलदायी व निर्दोष!" : "संकष्टी कृष्ण चतुर्थी भद्रा-रहित व शुद्ध है।"
      }));
    }
    if (tIdxNoon === 3 && !(mNoon === 5 && !lunarNoon.isAdhik) && !(mNoon === 7 && !lunarNoon.isAdhik)) {
      addFest(`vinayaka-chaturthi-${lunarNoon.purnimantaName}`, makeLunarEntry(3, noonMin, {
        name: "विनायक चतुर्थी (वरद चतुर्थी)",
        type: "चतुर्थी व्रत",
        category: 'chaturthi_panchami',
        hinduDate: `${lunarNoon.purnimantaName} शुक्ल चतुर्थी`,
        pujaWindow: `मध्याह्न गणेश पूजा: ${formatMinutesTo12HourTime(noonMin - 60)} से ${formatMinutesTo12HourTime(noonMin + 60)}`,
        pujaStartMin: noonMin - 60,
        pujaEndMin: noonMin + 60,
        bhadraCritical: false,
        baseDoshNote: "मध्याह्न काल में शुक्ल चतुर्थी श्रेष्ठ है (रात्रि में चंद्र दर्शन वर्जित माना जाता है; द्वितीयार्ध में भद्रा रहती है)।"
      }));
    }

    // 7. ALL Monthly Panchami Vrats (Shukla & Krishna)
    if ((tIdxNoon === 4 || tIdxSr === 4) && !(mNoon === 4 && !lunarNoon.isAdhik) && !(mNoon === 5 && !lunarNoon.isAdhik) && !(mNoon === 7 && !lunarNoon.isAdhik) && !(mNoon === 8 && !lunarNoon.isAdhik) && !(mNoon === 10 && !lunarNoon.isAdhik)) {
      const pName = (lunarNoon.purnimantaIndex === 7 && !lunarNoon.isAdhik) ? "लाभ पंचमी" : "शुक्ल पंचमी व्रत";
      addFest(`shukla-panchami-${lunarNoon.purnimantaName}`, makeLunarEntry(4, noonMin, {
        name: pName,
        type: "पंचमी तिथि",
        category: 'chaturthi_panchami',
        hinduDate: `${lunarNoon.purnimantaName} शुक्ल पंचमी`,
        pujaWindow: `प्रातः/मध्याह्न पूजन: ${solar.sunrise} से ${solar.localNoon}`,
        pujaStartMin: solar.sunriseRaw,
        pujaEndMin: noonMin,
        baseDoshNote: "शुक्ल पंचमी नाग एवं श्री पूजन हेतु पूर्णतः शुद्ध (भद्रा रहित) है।"
      }));
    }
    if (tIdxSr === 19 || tIdxNoon === 19) {
      const krName = (mPurnimanta === 0 && !lunarSr.isAdhik) ? "रंग पंचमी" : "कृष्ण पंचमी";
      const krDateTitle = `${lunarSr.purnimantaName} कृष्ण पंचमी`;
      addFest(`krishna-panchami-${lunarSr.purnimantaName}`, makeLunarEntry(19, noonMin, {
        name: krName,
        type: "पंचमी तिथि",
        category: 'chaturthi_panchami',
        hinduDate: krDateTitle,
        pujaWindow: `प्रातः स्नान व देव पूजन: ${solar.sunrise} से ${solar.localNoon}`,
        pujaStartMin: solar.sunriseRaw,
        pujaEndMin: noonMin,
        baseDoshNote: "कृष्ण पंचमी भद्रा-रहित व नित्य देव-उपासना हेतु शुद्ध है।"
      }));
    }

    // 8. Monthly Masik Shivaratri & Durgashtami / Kalashtami
    if (tIdxNi === 28 && !(mNi === 11 && !lunarNi.isAdhik)) {
      const shWin = getTithiBoundaryWindow(dt, 28, midNightMin, system);
      const shDosh = inspectVratDosh(dt, shWin.startMin, shWin.endMin, system);
      addFest(`shivaratri-${lunarNi.purnimantaName}`, makeLunarEntry(28, midNightMin, {
        name: "मासिक शिवरात्रि",
        type: "पाक्षिक व्रत",
        category: 'major',
        hinduDate: `${lunarNi.purnimantaName} कृष्ण चतुर्दशी`,
        pujaWindow: `निशीथ काल शिव पूजन: ${formatMinutesTo12HourTime(midNightMin - 24)} से ${formatMinutesTo12HourTime(midNightMin + 24)}`,
        extraDoshOverride: {
          hasDosh: false,
          doshStatus: shDosh.hasPanchak ? `शुद्ध व्रत (${shDosh.panchakType} योग)` : 'दोष रहित (शिव पूजन में भद्रा बाधक नहीं)',
          doshDetail: shDosh.hasBhadra
            ? `निशीथ व्यापिनी चतुर्दशी मासिक शिवरात्रि हेतु शुद्ध है (पूर्वार्ध में ${shDosh.bhadraStartStr} - ${shDosh.bhadraEndStr} तक भद्रा होने पर भी शिव पूजन निर्दोष है)।`
            : 'मासिक शिवरात्रि पूर्णतः भद्रा-रहित एवं शुद्ध है।'
        }
      }));
    }
    if ((tIdxSr === 7 || tIdxNoon === 7) && !(mPurnimanta === 6 && !lunarSr.isAdhik) && !(mNoon === 5 && !lunarNoon.isAdhik)) {
      addFest(`durgashtami-${lunarNoon.purnimantaName}`, makeLunarEntry(7, noonMin, {
        name: "मासिक दुर्गाष्टमी",
        type: "मासिक व्रत",
        category: 'major',
        hinduDate: `${lunarNoon.purnimantaName} शुक्ल अष्टमी`,
        pujaWindow: `प्रातः/मध्याह्न देवी पूजन: ${solar.sunrise} से ${solar.localNoon}`,
        pujaStartMin: solar.sunriseRaw,
        pujaEndMin: noonMin,
        bhadraCritical: false
      }));
    }
    if (tIdxNi === 22 && !(mNi === 5 && !lunarNi.isAdhik) && !(mNi === 7 && !lunarNi.isAdhik) && !(mPurnimanta === 0 && !lunarSr.isAdhik)) {
      addFest(`kalashtami-${lunarNi.purnimantaName}`, makeLunarEntry(22, midNightMin, {
        name: "मासिक कालाष्टमी (भैरवाष्टमी)",
        type: "मासिक व्रत",
        category: 'major',
        hinduDate: `${lunarNi.purnimantaName} कृष्ण अष्टमी`,
        pujaWindow: `रात्रि कालभैरव पूजन: ${solar.sunset} से ${formatMinutesTo12HourTime(midNightMin + 24)}`,
        pujaStartMin: solar.sunsetRaw,
        pujaEndMin: midNightMin + 24,
        baseDoshNote: "रात्रि व्यापिनी कृष्ण अष्टमी भैरव उपासना हेतु शुद्ध है।"
      }));
    }

    // 9. ALL Monthly Purnima & Amavasya (exact timing + Bhadra + Somvati/Shanishchari)
    if (!addedSpecialPurnima && (tIdxSr === 14 || (tIdxSr === 13 && tIdxNextSr === 15))) {
      const pName = lunarSr.isAdhik
        ? `अधिक ${lunarSr.amantaName.replace('अधिक ', '')} पूर्णिमा`
        : (PURNIMA_NAMES[lunarSr.amantaIndex] || `${lunarSr.amantaName} पूर्णिमा`);
      addFest(`purnima-${lunarSr.amantaName}`, makeLunarEntry(14, solar.sunriseRaw, {
        name: pName,
        type: "पूर्णिमा महाव्रत",
        category: 'purnima_amavasya',
        hinduDate: `${lunarSr.amantaName} शुक्ल पूर्णिमा`,
        pujaWindow: `स्नान-दान (${solar.sunrise}) एवं सत्यनारायण/चन्द्र पूजन (प्रदोष/सायं)`,
        pujaStartMin: solar.sunriseRaw,
        pujaEndMin: solar.sunsetRaw + 60,
        bhadraCritical: false,
        baseDoshNote: "पूर्णिमा के पूर्वार्ध में प्रायः भद्रा रहती है; स्नान-दान व सत्यनारायण कथा शुद्ध एवं शुभ हैं।"
      }));
    }

    if (!addedSpecialAmavasya && (tIdxSr === 29 || (tIdxSr === 28 && tIdxNextSr === 0))) {
      const amaPrefix =
        weekday === 1 ? 'सोमवती अमावस्या • ' :
        weekday === 2 ? 'भौमवती अमावस्या • ' :
        weekday === 6 ? 'शनैश्चरी (शनि) अमावस्या • ' : '';
      const baseAmaName = lunarSr.isAdhik
        ? `अधिक ${lunarSr.purnimantaName.replace('अधिक ', '')} अमावस्या`
        : (AMAVASYA_SPECIAL_NAMES[lunarSr.purnimantaIndex] || `${lunarSr.purnimantaName} अमावस्या`);
      const fullAmaName = amaPrefix ? `${amaPrefix}${baseAmaName}` : baseAmaName;
      addFest(`amavasya-${lunarSr.purnimantaName}`, makeLunarEntry(29, solar.sunriseRaw, {
        name: fullAmaName,
        type: amaPrefix ? "विशेष योग अमावस्या" : "अमावस्या",
        category: 'purnima_amavasya',
        hinduDate: `${lunarSr.purnimantaName} कृष्ण अमावस्या`,
        pujaWindow: `पवित्र स्नान, दान एवं पितृ तर्पण: ${solar.sunrise} से ${formatMinutesTo12HourTime(noonMin + 90)}`,
        pujaStartMin: solar.sunriseRaw,
        pujaEndMin: noonMin + 90,
        baseDoshNote: amaPrefix
          ? `${amaPrefix.replace(' • ', '')} होने से पितृ तर्पण व स्नान-दान का फल सहस्र गुना तथा पूर्णतः दोष रहित है।`
          : "अमावस्या भद्रा-रहित होती है; पितृ तर्पण व स्नान-दान हेतु पूर्णतः शुद्ध।"
      }));
    }
  }

  return festivals.sort((a, b) => a.dayNum - b.dayNum);
}

function vaarsText(weekday: number): string {
  return HINDI_WEEKDAY_SHORT[weekday] || '';
}

export interface DynamicMuhuratCategory {
  title: string;
  dates: string;
  detail: string;
}

export function getDynamicMuhuratsForMonth(
  year: number,
  monthIndex: number,
  latitude: number,
  longitude: number,
  system: PanchangSystem = 'surya_siddhanta'
): DynamicMuhuratCategory[] {
  const daysInMonth = getDaysInMonthSafe(year, monthIndex);
  const marriageDays: string[] = [];
  const grihaDays: string[] = [];
  const vehicleDays: string[] = [];
  const businessDays: string[] = [];

  const monthName = GREGORIAN_MONTHS_HI[monthIndex];

  // Nakshatra indices (0..26): Rohini(3), Mrigashira(4), Pushya(7), U.Phalguni(11), Hasta(12), Swati(14), Anuradha(16), U.Ashadha(20), Shravana(21), Dhanishta(22), Revati(26)
  const shubhVivahNaks = new Set([3, 4, 11, 12, 14, 16, 20, 21, 26]);
  const grihaNaks = new Set([3, 4, 7, 11, 12, 16, 20, 21, 26]);
  const vehicleNaks = new Set([0, 3, 4, 6, 7, 12, 14, 21, 22, 26]);
  const bizNaks = new Set([0, 3, 6, 7, 11, 12, 14, 16, 20, 21, 26]);

  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(0);
    dt.setFullYear(year, monthIndex, day);
    dt.setHours(12, 0, 0, 0);
    const solar = calculateSunriseSunset(dt, latitude, longitude);
    const jdSr = getJulianDateIST(dt, 0, solar.sunriseRaw);
    const pos = getNirayanaAtJD(jdSr, system);

    const tIdx = Math.floor(pos.diff / 12) % 30;
    const tNum = (tIdx % 15) + 1;
    const isShukla = tIdx < 15;
    const nakIdx = Math.floor(pos.moonL / (360 / 27)) % 27;
    const wd = dt.getDay();

    const isRiktaOrAmavasya = tNum === 4 || tNum === 9 || tNum === 14 || tIdx === 29;
    const isPanchak = pos.moonL >= 300;
    const isGandmool = [0, 8, 9, 17, 18, 26].includes(nakIdx);

    if (isRiktaOrAmavasya) continue;

    if (!isPanchak && !isGandmool && shubhVivahNaks.has(nakIdx) && [2, 3, 5, 7, 10, 11, 12, 13].includes(tNum) && [0, 1, 3, 4, 5].includes(wd)) {
      marriageDays.push(`${day} ${monthName}`);
    }
    if (!isPanchak && !isGandmool && isShukla && grihaNaks.has(nakIdx) && [2, 3, 5, 7, 10, 11, 12, 13].includes(tNum) && [1, 3, 4, 5].includes(wd)) {
      grihaDays.push(`${day} ${monthName}`);
    }
    if (vehicleNaks.has(nakIdx) && ![4, 9, 14].includes(tNum) && [0, 1, 3, 4, 5].includes(wd)) {
      vehicleDays.push(`${day} ${monthName}`);
    }
    if (bizNaks.has(nakIdx) && [1, 3, 4, 5].includes(wd)) {
      businessDays.push(`${day} ${monthName}`);
    }
  }

  return [
    {
      title: "शुभ संस्कार / विवाह अनुकूल तिथियाँ (Shubh Vivah / Ceremonies)",
      dates: marriageDays.length ? marriageDays.join(", ") : "इस माह सीमित शुद्ध मुहूर्त (स्थानीय पुरोहित से परामर्श लें)",
      detail: "शुभ नक्षत्र (रोहिणी, मृगशिरा, हस्त, अनुराधा आदि) व रिक्ता-पञ्चक रहित तिथियाँ"
    },
    {
      title: "गृह प्रवेश (House Warming)",
      dates: grihaDays.length ? grihaDays.join(", ") : "इस माह उपयुक्त शुक्ल पक्ष योग सीमित हैं",
      detail: "शुक्ल पक्ष की शुभ तिथियाँ, स्थिर/मृदु नक्षत्र व पञ्चक-गंडमूल रहित दिन"
    },
    {
      title: "वाहन / संपत्ति क्रय (Vehicle & Property)",
      dates: vehicleDays.length ? vehicleDays.join(", ") : "पुष्य / हस्त नक्षत्र के अनुसार चयन करें",
      detail: "अश्विनी, रोहिणी, पुष्य, हस्त, स्वाती, श्रवण, रेवती नक्षत्र युक्त शुभ दिन"
    },
    {
      title: "व्यापार व नवीन कार्य प्रारंभ (Business Opening)",
      dates: businessDays.length ? businessDays.join(", ") : "बुधवार व गुरुवार के लाभ/अमृत चौघड़िया में",
      detail: "सोम, बुध, गुरु, शुक्र के शुभ नक्षत्र एवं अमृत/लाभ चौघड़िया योग"
    }
  ];
}

// 13. Shodashvarga (16 divisional charts) calculation engine
export function calculateVargaSign(longitude: number, vargaId: number): number {
  let adjustedLong = longitude % 360;
  if (adjustedLong < 0) adjustedLong += 360;
  const zodiac_sign = Math.floor(adjustedLong / 30) % 12;
  const degree = adjustedLong % 30;
  const is_odd = (zodiac_sign % 2 === 0); // 0-indexed: Aries(0)=odd, Taurus(1)=even

  let factor = 1;
  switch (vargaId) {
    case 1: factor = 1; break;
    case 2: factor = 2; break;
    case 3: factor = 3; break;
    case 4: factor = 4; break;
    case 7: factor = 7; break;
    case 9: factor = 9; break;
    case 10: factor = 10; break;
    case 12: factor = 12; break;
    case 16: factor = 16; break;
    case 20: factor = 20; break;
    case 24: factor = 24; break;
    case 27: factor = 27; break;
    case 30: factor = 30; break;
    case 40: factor = 40; break;
    case 45: factor = 45; break;
    case 60: factor = 60; break;
    default: factor = 1;
  }

  const part = Math.floor(degree / (30.0 / factor));

  if (vargaId === 1) {
    return zodiac_sign;
  }

  if (vargaId === 2) {
    // D2 HORA per BPHS (Shloka 4-5, Shodashvarga Prakarana):
    // In each sign there are 2 horas of 15° each.
    // Vishama (Odd) sign [0-indexed even: Aries=0, Gemini=2, Leo=4, Libra=6, Sagittarius=8, Aquarius=10]:
    //   1st hora (0°-15°) → Sun's hora → sign Leo (index 4)
    //   2nd hora (15°-30°) → Moon's hora → sign Cancer (index 3)
    // Sama (Even) sign [0-indexed odd: Taurus=1, Cancer=3, Virgo=5, Scorpio=7, Capricorn=9, Pisces=11]:
    //   1st hora (0°-15°) → Moon's hora → sign Cancer (index 3)
    //   2nd hora (15°-30°) → Sun's hora → sign Leo (index 4)
    // is_odd is already: true for Aries(0), Gemini(2), Leo(4)... (0-indexed even = BPHS odd)
    const degInSign = adjustedLong % 30; // exact position within sign (sub-degree precision)
    if (is_odd) {
      // Vishama (odd) sign: Sun first, Moon second
      return degInSign < 15 ? 4 : 3; // Leo(4) if 0-15°, Cancer(3) if 15-30°
    } else {
      // Sama (even) sign: Moon first, Sun second
      return degInSign < 15 ? 3 : 4; // Cancer(3) if 0-15°, Leo(4) if 15-30°
    }
  }

  if (vargaId === 3) { // Drekkana (D3)
    return (zodiac_sign + part * 4) % 12;
  }

  if (vargaId === 4) { // Chaturthamsa (D4)
    return (zodiac_sign + part * 3) % 12;
  }

  if (vargaId === 7) { // Saptamsa (D7)
    const start = is_odd ? zodiac_sign : (zodiac_sign + 6) % 12;
    return (start + part) % 12;
  }

  if (vargaId === 9) { // Navamsa (D9) per BPHS Ch. 6 Shloka 6 (Elemental / Triplicity Start)
    // Fire (Aries 0, Leo 4, Sagittarius 8) -> start Aries (0)
    // Earth (Taurus 1, Virgo 5, Capricorn 9) -> start Capricorn (9)
    // Air (Gemini 2, Libra 6, Aquarius 10) -> start Libra (6)
    // Water (Cancer 3, Scorpio 7, Pisces 11) -> start Cancer (3)
    const start = [0, 9, 6, 3][zodiac_sign % 4];
    return (start + part) % 12;
  }

  if (vargaId === 10) { // Dasamsa (D10)
    const start = is_odd ? zodiac_sign : (zodiac_sign + 8) % 12;
    return (start + part) % 12;
  }

  if (vargaId === 12) { // Dwadasamsa (D12)
    return (zodiac_sign + part) % 12;
  }

  if (vargaId === 16) { // Shodasamsa (D16)
    let start = 0;
    if ([0, 3, 6, 9].includes(zodiac_sign)) start = 0; // moveable => Aries (0)
    else if ([1, 4, 7, 10].includes(zodiac_sign)) start = 4; // fixed => Leo (4)
    else start = 8; // dual => Sagittarius (8)
    return (start + part) % 12;
  }

  if (vargaId === 20) { // Vimsamsa (D20)
    let start = 0;
    if ([0, 3, 6, 9].includes(zodiac_sign)) start = 0; // moveable => Aries (0)
    else if ([1, 4, 7, 10].includes(zodiac_sign)) start = 8; // fixed => Sagittarius (8)
    else start = 4; // dual => Leo (4)
    return (start + part) % 12;
  }

  if (vargaId === 24) { // Chaturvimsamsa (D24)
    const start = is_odd ? 4 : 3; // Leo (4) or Cancer (3)
    return (start + part) % 12;
  }

  if (vargaId === 27) { // Saptavimsamsa (D27)
    let start = 0;
    if ([0, 4, 8].includes(zodiac_sign)) start = 0; // Fire => Aries
    else if ([1, 5, 9].includes(zodiac_sign)) start = 3; // Earth => Cancer
    else if ([2, 6, 10].includes(zodiac_sign)) start = 6; // Air => Libra
    else start = 9; // Water => Capricorn
    return (start + part) % 12;
  }

  if (vargaId === 30) { // Trimamsa (D30) Parashara Rules
    if (is_odd) {
      if (degree < 5) return 0;   // Aries (Mars 5°)
      if (degree < 10) return 10; // Aquarius (Saturn 5°)
      if (degree < 18) return 8;  // Sagittarius (Jupiter 8°)
      if (degree < 25) return 2;  // Gemini (Mercury 7°)
      return 6;                   // Libra (Venus 5°)
    } else {
      if (degree < 5) return 1;   // Taurus (Venus 5°)
      if (degree < 12) return 5;  // Virgo (Mercury 7°)
      if (degree < 20) return 11; // Pisces (Jupiter 8°)
      if (degree < 25) return 9;  // Capricorn (Saturn 5°)
      return 7;                   // Scorpio (Mars 5°)
    }
  }

  if (vargaId === 40) { // Khavedamsa (D40)
    const start = is_odd ? 0 : 6; // Aries (0) or Libra (6)
    return (start + part) % 12;
  }

  if (vargaId === 45) { // Akshavedamsa (D45)
    let start = 0;
    if ([0, 3, 6, 9].includes(zodiac_sign)) start = 0; // moveable => Aries (0)
    else if ([1, 4, 7, 10].includes(zodiac_sign)) start = 4; // fixed => Leo (4)
    else start = 8; // dual => Sagittarius (8)
    return (start + part) % 12;
  }

  if (vargaId === 60) { // Shastiamsa (D60)
    return (zodiac_sign + part) % 12;
  }

  return zodiac_sign;
}

export function generateVargaChartPlanets(planets: PlanetaryPosition[], vargaId: number): PlanetaryPosition[] {
  // Find Ascendant in D1 list
  const asc = planets.find(p => p.name === "Ascendant") || planets[0];

  // Use rawLong (exact sidereal degrees with arc-minutes) for all varga calculations.
  // This is critical for D2 Hora where the 0-15° vs 15-30° boundary matters.
  // rawLong is stored on each PlanetaryPosition during generateKundaliPlacements.
  const ascLong = asc.rawLong ?? (ZODIAC_SIGNS.indexOf(asc.sign) * 30 + asc.degree);
  const ascVargaSign = calculateVargaSign(ascLong, vargaId);

  return planets.map(p => {
    const pLong = p.rawLong ?? (ZODIAC_SIGNS.indexOf(p.sign) * 30 + p.degree);
    const pVargaSign = calculateVargaSign(pLong, vargaId);

    // House = counting from Ascendant's varga sign (1-indexed, wraps modulo 12)
    const house = (pVargaSign - ascVargaSign + 12) % 12 + 1;

    // Varga degree = position within the varga sign
    // For D2: each sign is 15°, so degree within varga = (pLong % 15) scaled to 0-30
    const rawInSign = pLong % 30;
    const vargaPartWidth = 30.0 / vargaId;
    const vargaDegree = Math.floor((rawInSign % vargaPartWidth) * (30.0 / vargaPartWidth));

    return {
      name: p.name,
      sign: ZODIAC_SIGNS[pVargaSign],
      degree: vargaDegree,
      house,
      retrograde: p.retrograde,
      rawLong: pLong
    };
  });
}


// 14. Bhavishyafal dynamic horoscope generator (Complete BPHS analysis)
export interface HousePredictionItem {
  house: number;
  bhavaName: string;
  domain: string;
  sign: string;
  signHindi: string;
  planetsInHouse: string[];
  prediction: string;
}

export interface PlanetEffectItem {
  planet: string;
  planetHindi: string;
  sign: string;
  signHindi: string;
  house: number;
  dignity: string;
  retrograde: boolean;
  effect: string;
}

export interface LuckyAttributes {
  lagnaLord: string;
  luckyDay: string;
  luckyColors: string;
  luckyNumber: string;
  luckyGem: string;
  deity: string;
  mantra: string;
}

export interface AstroPredictions {
  lagnaPrediction: string;
  moonPrediction: string;
  sunPrediction: string;
  healthPrediction: string;
  wealthPrediction: string;
  careerPrediction: string;
  marriagePrediction: string;
  educationPrediction: string;
  familyAndChildrenPrediction: string;
  foreignAndSpiritualityPrediction: string;
  currentDashaPrediction: string;
  housePredictions: HousePredictionItem[];
  planetEffects: PlanetEffectItem[];
  luckyAttributes: LuckyAttributes;
}

export function generateAstroPredictions(planets: PlanetaryPosition[], dashas: DashaPeriod[] = []): AstroPredictions {
  const asc = planets.find(p => p.name === "Ascendant") || planets[0];
  const moon = planets.find(p => p.name === "Moon") || planets[1];
  const sun = planets.find(p => p.name === "Sun") || planets[2];

  const ascSign = asc.sign;
  const moonSign = moon.sign;
  const sunSign = sun.sign;
  const ascSignIdx = Math.max(0, ZODIAC_SIGNS.indexOf(ascSign));

  const planetHindiMap: Record<string, string> = {
    Sun: "सूर्य", Moon: "चंद्रमा", Mars: "मंगल", Mercury: "बुध",
    Jupiter: "बृहस्पति", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु"
  };

  const occupantsByHouse: Record<number, PlanetaryPosition[]> = {};
  for (let h = 1; h <= 12; h++) occupantsByHouse[h] = [];
  planets.forEach(p => {
    if (p.name !== "Ascendant" && p.house >= 1 && p.house <= 12) {
      occupantsByHouse[p.house].push(p);
    }
  });

  const describeHouseOccupants = (h: number): string => {
    const occ = occupantsByHouse[h];
    if (!occ.length) return "";
    return occ.map(p => `${planetHindiMap[p.name] || p.name}${p.retrograde ? "(वक्री)" : ""}`).join(", ");
  };

  const getPlanet = (name: string) => planets.find(p => p.name === name);
  const getDignity = (p?: PlanetaryPosition) => {
    if (!p) return "";
    const idx = ZODIAC_SIGNS.indexOf(p.sign);
    return idx >= 0 ? getHindiDignity(getPlanetaryDignity(p.name, idx)) : "";
  };

  const lagnaHindiMap: Record<string, string> = {
    Aries: "मेष लग्न के जातक साहसी, महत्वाकांक्षी और ऊर्जावान होते हैं। इनमें नेतृत्व करने की अद्भुत क्षमता होती है।",
    Taurus: "वृषभ लग्न के जातक धैर्यवान, शांत और कलाप्रेमी होते हैं। ये जीवन में स्थिरता और सुरक्षा को प्राथमिकता देते हैं।",
    Gemini: "मिथुन लग्न के जातक बुद्धिमान, मिलनसार और बहुमुखी प्रतिभा के धनी होते हैं। इनका संचार कौशल उत्कृष्ट होता है।",
    Cancer: "कर्क लग्न के जातक संवेदनशील, भावुक और परिवार के प्रति समर्पित होते हैं। इनका अंतर्ज्ञान बहुत तीव्र होता है।",
    Leo: "सिंह लग्न के जातक आत्मविश्वासी, उदार और राजसी स्वभाव वाले होते हैं। ये सदैव ध्यान का केंद्र बनना पसंद करते हैं।",
    Virgo: "कन्या लग्न के जातक विश्लेषणात्मक, बुद्धिमान और व्यावहारिक होते हैं। ये हर काम को व्यवस्थित ढंग से करते हैं।",
    Libra: "तुला लग्न के जातक न्यायप्रिय, शांत और कलाप्रिय होते हैं। ये संबंधों में संतुलन बनाए रखने का प्रयास करते हैं।",
    Scorpio: "वृश्चिक लग्न के जातक दृढ़निश्चयी, रहस्यमयी और भावुक होते हैं। इनकी इच्छाशक्ति अत्यधिक प्रबल होती है।",
    Sagittarius: "धनु लग्न के जातक आशावादी, दार्शनिक और ज्ञान के खोजी होते हैं। इन्हें स्वतंत्रता और यात्रा करना पसंद होता है।",
    Capricorn: "मकर लग्न के जातक अनुशासित, महत्वाकांक्षी और व्यावहारिक होते हैं। ये कड़ी मेहनत से सफलता प्राप्त करते हैं।",
    Aquarius: "कुंभ लग्न के जातक परोपकारी, स्वतंत्र विचारों वाले और बुद्धिमान होते हैं। ये लीक से हटकर सोचना पसंद करते हैं।",
    Pisces: "मीन लग्न के जातक संवेदनशील, आध्यात्मिक और कल्पनाशील होते हैं। इनका स्वभाव दयालु और परोपकारी होता है।"
  };

  const moonHindiMap: Record<string, string> = {
    Aries: "चंद्रमा मेष राशि में होने से जातक का मन चंचल और विचारों में तेजी रहती है। कार्य शुरू करने की जल्दी होती है।",
    Taurus: "चंद्रमा वृषभ राशि में उच्च का होता है, जिससे जातक का मन स्थिर, खुशमिजाज और शांत रहता है।",
    Gemini: "चंद्रमा मिथुन राशि में होने से जातक नई चीजें सीखने और बातचीत करने में बहुत रुचि रखता है।",
    Cancer: "चंद्रमा स्वराशि कर्क में होने से जातक अत्यधिक भावुक, दयालु और सहृदय होता है।",
    Leo: "चंद्रमा सिंह राशि में होने से जातक स्वाभिमानी, आत्मविश्वासी और कला-संगीत प्रेमी होता है।",
    Virgo: "चंद्रमा कन्या राशि में होने से जातक तार्किक सोच वाला, स्पष्टवादी और हिसाब-किताब में तेज होता है।",
    Libra: "चंद्रमा तुला राशि में होने से जातक मिलनसार, न्यायप्रिय और कलात्मक अभिरुचि वाला होता है।",
    Scorpio: "चंद्रमा वृश्चिक राशि में होने से जातक के मन में रहस्यमयी विचार और भावुकता का उतार-चढ़ाव बना रहता है।",
    Sagittarius: "चंद्रमा धनु राशि में होने से जातक आशावादी, धार्मिक प्रवृत्ति का और ज्ञान का आकांक्षी होता है।",
    Capricorn: "चंद्रमा मकर राशि में होने से जातक गंभीर, कर्तव्यनिष्ठ और व्यावहारिक स्वभाव का होता है।",
    Aquarius: "चंद्रमा कुंभ राशि में होने से जातक खोजी प्रवृत्ति, दूसरों की मदद करने वाला और एकांतप्रिय होता है।",
    Pisces: "चंद्रमा मीन राशि में होने से जातक कल्पनाशील, कलात्मक और गहरे आध्यात्मिक झुकाव वाला होता है।"
  };

  const sunHindiMap: Record<string, string> = {
    Aries: "सूर्य मेष राशि में उच्च का होने से जातक अत्यंत तेजस्वी, साहसी और समाज में उच्च पद प्राप्त करने वाला होता है।",
    Taurus: "सूर्य वृषभ राशि में होने से जातक दृढ़निश्चयी, भौतिक सुखों का प्रेमी और कला के प्रति आकर्षित होता है।",
    Gemini: "सूर्य मिथुन राशि में होने से जातक बुद्धिमान, चतुर वक्ता और व्यापारिक सूझबूझ वाला होता है।",
    Cancer: "सूर्य कर्क राशि में होने से जातक संवेदनशील, परोपकारी और पारिवारिक मूल्यों को मानने वाला होता है।",
    Leo: "सूर्य स्वराशि सिंह में होने से जातक में राजा के समान तेज, नेतृत्व शक्ति और स्वाभिमान भरा होता है।",
    Virgo: "सूर्य कन्या राशि में होने से जातक तार्किक, कुशल प्रबंधक और बारीकियों पर ध्यान देने वाला होता है।",
    Libra: "सूर्य तुला राशि में नीच का होने से आत्मविश्वास में कभी-कभी कमी आ सकती है, लेकिन संतुलन बनाने में ये माहिर होते हैं।",
    Scorpio: "सूर्य वृश्चिक राशि में होने से जातक साहसी, अनुसंधानकर्ता और कठिनाइयों का डटकर सामना करने वाला होता है।",
    Sagittarius: "सूर्य धनु राशि में होने से जातक धार्मिक, नीतिवान, न्यायप्रिय और गुरुजनों का आदर करने वाला होता है।",
    Capricorn: "सूर्य मकर राशि में शत्रु शनि की राशि में होने से संघर्ष के बाद सफलता मिलती है, जातक अनुशासित होता है।",
    Aquarius: "सूर्य कुंभ राशि में होने से जातक दार्शनिक, समाज सुधारक और स्वतंत्र विचारों वाला होता है।",
    Pisces: "सूर्य मीन राशि में होने से जातक ज्ञानी, परोपकारी, संवेदनशील और कलाप्रेमी होता है।"
  };

  const healthMap: Record<string, string> = {
    Aries: "अग्नि तत्व प्रधान होने से सिरदर्द और पेट की उष्णता से सावधान रहें। प्राणायाम करना लाभदायक होगा।",
    Taurus: "गले और श्वास नली के विकारों के प्रति सचेत रहें। संतुलित आहार से स्वास्थ्य उत्तम रहेगा।",
    Gemini: "स्नायु तंत्र और कंधों में खिंचाव संभव है। ध्यान और योग से मानसिक थकान दूर करें।",
    Cancer: "पाचन क्रिया और छाती के विकारों के प्रति जागरूक रहें। पानी का सेवन प्रचुर मात्रा में करें।",
    Leo: "हृदय और पीठ के हिस्से का ध्यान रखें। नियमित व्यायाम और संतुलित दिनचर्या बेहद आवश्यक है।",
    Virgo: "आंतों और पेट के निचले हिस्से में संवेदनशीलता रह सकती है। हल्का व सुपाच्य भोजन ग्रहण करें।",
    Libra: "गुर्दे और पीठ के निचले हिस्से का ध्यान रखें। योग क्रियाएं आपके लिए सर्वोत्तम हैं।",
    Scorpio: "गुप्तांगों और रक्त प्रवाह से संबंधित सावधानियां बरतें। नियमित स्वास्थ्य परीक्षण कराएं।",
    Sagittarius: "जांघों और यकृत (लीवर) के प्रति सचेत रहें। मीठा खाने पर नियंत्रण रखना हितकर होगा।",
    Capricorn: "घुटनों और हड्डियों के दर्द से बचाव रखें। जोड़ों के व्यायाम नियमित रूप से करें।",
    Aquarius: "पैरों और टखनों में खिंचाव आ सकता है। ध्यान व वॉक करना आपके लिए स्वास्थ्यवर्धक है।",
    Pisces: "पैरों के तलवों और कफ जनित समस्याओं से सावधान रहें। गुनगुने पानी का सेवन लाभदायक है।"
  };

  const wealthMap: Record<string, string> = {
    Aries: "आर्थिक रूप से आप साहसी निर्णय लेंगे। भूमि और साहस के कार्यों से धन प्राप्ति के उत्तम योग बनेंगे।",
    Taurus: "संचित धन में वृद्धि होगी। पैतृक संपत्ति से लाभ और विलासिता की वस्तुओं पर व्यय होगा।",
    Gemini: "आय के एक से अधिक साधन बनेंगे। संचार और बौद्धिक कार्यों से धनार्जन होगा।",
    Cancer: "आर्थिक स्थिति मजबूत रहेगी। जल संबंधी कार्यों, दुग्ध व्यवसाय अथवा चांदी के निवेश से लाभ होगा।",
    Leo: "राजकीय कार्यों और प्रशासनिक संबंधों से धन प्राप्ति होगी। मान-प्रतिष्ठा में वृद्धि होगी।",
    Virgo: "योजनाबद्ध निवेश से ही लाभ मिलेगा। हिसाब-किताब में सतर्कता बरतें, अनावश्यक खर्चे रोकें।",
    Libra: "व्यापारिक साझेदारी और कला-सौंदर्य के क्षेत्रों से प्रचुर मात्रा में धन अर्जित करेंगे।",
    Scorpio: "गुप्त स्रोतों और आकस्मिक धन लाभ के योग बनते हैं। जोखिम भरे निवेश में सावधानी रखें।",
    Sagittarius: "शिक्षा, शिक्षण और सलाहकारी कार्यों से उत्तम धन लाभ होगा। भाग्य हमेशा साथ देगा।",
    Capricorn: "कड़ी मेहनत और लोहे/कोयले/निर्माण कार्यों से आर्थिक स्थिति सुदृढ़ होगी।",
    Aquarius: "सामाजिक कार्यों और नवीन अविष्कारों के बल पर धनोपार्जन करेंगे। खर्चों पर संयम रखें।",
    Pisces: "धार्मिक यात्राओं, पठन-पाठन और शेयर बाजार के विवेकपूर्ण निवेश से अच्छा लाभ होगा।"
  };

  const careerMap: Record<string, string> = {
    Aries: "सैन्य विभाग, पुलिस, इंजीनियरिंग, खेल अथवा प्रशासनिक सेवाओं में करियर उत्कृष्ट रहेगा।",
    Taurus: "बैंकिंग, कला, संगीत, होटल व्यवसाय, रत्न एवं आभूषण के क्षेत्र में बड़ी सफलता मिलेगी।",
    Gemini: "लेखन, पत्रकारिता, सॉफ्टवेयर डेवलपमेंट, शिक्षण अथवा व्यापार में नाम कमाएंगे।",
    Cancer: "चिकित्सा, जल सेना, डेयरी उद्योग, समाज सेवा अथवा अध्यापन क्षेत्र अनुकूल रहेंगे।",
    Leo: "राजनीति, सरकारी उच्च पद, प्रबंधन, आर्म्स डील अथवा आंत्रप्रेन्योरशिप में चमकेंगे।",
    Virgo: "अकाउंटेंसी, डेटा विश्लेषण, वकालत, अनुवादक अथवा शोध कार्यों में सफल रहेंगे।",
    Libra: "फैशन डिजाइनिंग, फिल्म इंडस्ट्री, न्यायपालिका, डिप्लोमेसी अथवा व्यवसाय में उन्नति करेंगे।",
    Scorpio: "जासूसी, गुप्त विद्याएं, सर्जरी, दवा निर्माण अथवा माइनिंग के क्षेत्र उत्तम हैं।",
    Sagittarius: "धार्मिक गुरु, प्रोफेसर, कानून विशेषज्ञ, वित्तीय सलाहकार अथवा लेखक बनेंगे।",
    Capricorn: "इंजीनियरिंग, कॉन्ट्रैक्टर, न्याय सेवा, लोहा उद्योग अथवा कृषि में धाक जमेगी।",
    Aquarius: "वैज्ञानिक अनुसंधान, स्पेस, कंप्यूटर प्रोग्रामिंग, एनजीओ अथवा सामाजिक नेतृत्व करेंगे।",
    Pisces: "अध्यात्म, योग प्रशिक्षक, कला निर्देशन, समुद्री व्यापार अथवा विदेशी शिक्षा में सफल होंगे।"
  };

  const venus = getPlanet("Venus");
  const jupiter = getPlanet("Jupiter");
  const mercury = getPlanet("Mercury");
  const saturn = getPlanet("Saturn");
  const mars = getPlanet("Mars");
  const rahu = getPlanet("Rahu");
  const ketu = getPlanet("Ketu");

  const healthExtra = occupantsByHouse[6].length || occupantsByHouse[8].length || occupantsByHouse[1].length
    ? ` प्रथम भाव (${describeHouseOccupants(1) || "रिक्त"}), षष्ठ भाव (${describeHouseOccupants(6) || "रिक्त"}) एवं अष्टम भाव (${describeHouseOccupants(8) || "रिक्त"}) की स्थिति के अनुसार दिनचर्या, नींद और पाचन को अनुशासित रखना विशेष फलदायी रहेगा।`
    : " लग्न, षष्ठ और अष्टम भाव अनावश्यक बाधाओं से मुक्त हैं; नियमित योग से जीवन शक्ति प्रबल रहेगी।";

  const wealthExtra = occupantsByHouse[2].length || occupantsByHouse[11].length || jupiter
    ? ` द्वितीय भाव (${describeHouseOccupants(2) || "रिक्त"}), एकादश भाव (${describeHouseOccupants(11) || "रिक्त"}) और धन कारक बृहस्पति की ${jupiter?.house ?? "-"}वें भाव (${HINDI_ZODIAC_SIGNS[Math.max(0, ZODIAC_SIGNS.indexOf(jupiter?.sign || "Aries"))]}) में स्थिति बचत व निवेश की दिशा तय करती है।`
    : "";

  const careerExtra = occupantsByHouse[10].length || saturn || sun
    ? ` कर्म (10वें) भाव में ${describeHouseOccupants(10) || `${HINDI_ZODIAC_SIGNS[(ascSignIdx + 9) % 12]} राशि`} तथा कर्मकारक शनि के ${saturn?.house ?? "-"}वें भाव में होने से निरंतर कर्मनिष्ठा और धैर्य से पदोन्नति के योग बनते हैं।`
    : "";

  const marriageBase = venus
    ? `दाम्पत्य भाव (सप्तम भाव) में ${HINDI_ZODIAC_SIGNS[(ascSignIdx + 6) % 12]} राशि${occupantsByHouse[7].length ? ` एवं ${describeHouseOccupants(7)} की उपस्थिति` : ""} तथा विवाह कारक शुक्र की ${venus.house}वें भाव (${HINDI_ZODIAC_SIGNS[Math.max(0, ZODIAC_SIGNS.indexOf(venus.sign))]}, ${getDignity(venus)}) में स्थिति संबंधों में संवाद, पारस्परिक सम्मान और भावनात्मक संतुलन को दर्शाती है।`
    : "सप्तम भाव और शुक्र की स्थिति के अनुसार साझेदारी में धैर्य और मधुर वाणी से जीवन सुखमय रहेगा।";
  const marriageModifier = occupantsByHouse[7].some(p => ["Mars", "Saturn", "Rahu", "Ketu"].includes(p.name))
    ? " सप्तम भाव में ऊर्जावान/छाया ग्रह के प्रभाव के कारण जीवनसाथी से मतभेद से बचकर धैर्यपूर्वक निर्णय लेना लाभकारी रहेगा।"
    : " सप्तम भाव शांत व संतुलित होने से पारिवारिक सामंजस्य और सुखद सहयोग प्राप्त होगा।";

  const educationPrediction = `चतुर्थ भाव (प्रारंभिक शिक्षा) में ${HINDI_ZODIAC_SIGNS[(ascSignIdx + 3) % 12]} राशि${occupantsByHouse[4].length ? ` (${describeHouseOccupants(4)})` : ""} व पंचम भाव (उच्च बुद्धि) में ${HINDI_ZODIAC_SIGNS[(ascSignIdx + 4) % 12]} राशि${occupantsByHouse[5].length ? ` (${describeHouseOccupants(5)})` : ""} है। बुद्धि कारक बुध ${mercury?.house ?? "-"}वें भाव में (${getDignity(mercury)}) एवं ज्ञान कारक गुरु ${jupiter?.house ?? "-"}वें भाव में होने से विश्लेषणात्मक क्षमता, प्रतियोगी परीक्षाओं और निरंतर स्वाध्याय में सफलता प्राप्त होगी।`;

  const familyAndChildrenPrediction = `द्वितीय (कुटुंब) व चतुर्थ (मातृ एवं गृह सुख) तथा पंचम (संतान) भाव की स्थिति पारिवारिक जिम्मेदारियों के प्रति समर्पण दर्शाती है। चंद्रमा ${moon.house}वें भाव में होने से घर के वातावरण और माता के सुख-स्वास्थ्य का विशेष महत्व रहेगा; शुभ अवसरों और बड़ों के आशीर्वाद से कुल में उन्नति होगी।`;

  const foreignAndSpiritualityPrediction = `नवम (भाग्य व धर्म) भाव में ${HINDI_ZODIAC_SIGNS[(ascSignIdx + 8) % 12]} राशि${occupantsByHouse[9].length ? ` (${describeHouseOccupants(9)})` : ""} और द्वादश (विदेश एवं मोक्ष) भाव में ${HINDI_ZODIAC_SIGNS[(ascSignIdx + 11) % 12]} राशि${occupantsByHouse[12].length ? ` (${describeHouseOccupants(12)})` : ""} स्थित है। राहु (${rahu?.house ?? "-"}वें भाव) व केतु (${ketu?.house ?? "-"}वें भाव) का अक्ष दूरस्थ स्थानों से संपर्क, शोध, तीर्थ यात्रा और आध्यात्मिक परिपक्वता प्रदान करता है।`;

  // Active current Dasha prediction
  const nowMs = Date.now();
  const activeMaha = dashas.find(d => nowMs >= d.startMs && nowMs < d.endMs) || dashas[0];
  const activeAntar = activeMaha?.antardashas?.find(a => nowMs >= a.startMs && nowMs < a.endMs) || activeMaha?.antardashas?.[0];
  const activePrat = activeAntar?.pratyantardashas?.find(p => nowMs >= p.startMs && nowMs < p.endMs) || activeAntar?.pratyantardashas?.[0];

  let currentDashaPrediction = "महादशा व अंतर्दशा विवरण के अनुसार वर्तमान गोचर व दशा स्वामी के मंत्र जप से लाभ मिलेगा।";
  if (activeMaha && activeAntar) {
    const mP = getPlanet(activeMaha.planet);
    const aP = getPlanet(activeAntar.planet);
    const pP = activePrat ? getPlanet(activePrat.planet) : undefined;
    currentDashaPrediction =
      `वर्तमान में आपकी कुंडली में ${planetHindiMap[activeMaha.planet] || activeMaha.planet} महादशा (${activeMaha.startDate} – ${activeMaha.endDate}), ` +
      `${planetHindiMap[activeAntar.planet] || activeAntar.planet} अंतर्दशा (${activeAntar.startDate} – ${activeAntar.endDate})` +
      (activePrat ? ` एवं ${planetHindiMap[activePrat.planet] || activePrat.planet} प्रत्यंतर्दशा (${activePrat.startDate} – ${activePrat.endDate})` : "") +
      ` सक्रिय है। ` +
      `महादशानाथ ${planetHindiMap[activeMaha.planet] || activeMaha.planet} कुंडली के ${mP?.house ?? "-"}वें भाव में (${getDignity(mP)}) तथा अंतर्दशानाथ ${planetHindiMap[activeAntar.planet] || activeAntar.planet} ${aP?.house ?? "-"}वें भाव में (${getDignity(aP)}) स्थित हैं` +
      (pP ? ` और प्रत्यंतर्दशा स्वामी ${planetHindiMap[pP.name] || pP.name} ${pP.house}वें भाव में फल दे रहे हैं` : "") +
      `। ${activeAntar.effect}`;
  }

  // 12 Bhava (House) Predictions
  const bhavaMeta: { bhavaName: string; domain: string; baseDesc: string }[] = [
    { bhavaName: "प्रथम भाव (लग्न / तनु)", domain: "शरीर, व्यक्तित्व एवं आत्मबल", baseDesc: "शारीरिक संरचना, स्वभाव, आत्मविश्वास और जीवन की मुख्य दिशा निर्धारित करता है।" },
    { bhavaName: "द्वितीय भाव (धन / कुटुंब)", domain: "संचित धन, वाणी एवं परिवार", baseDesc: "पारिवारिक संस्कार, बैंक बैलेंस, वाणी की मधुरता और प्रारंभिक पोषण को दर्शाता है।" },
    { bhavaName: "तृतीय भाव (सहज / पराक्रम)", domain: "साहस, भाई-बहन एवं संचार", baseDesc: "छोटे भाई-बहन, लेखन-मीडिया, स्व-प्रयास, छोटी यात्राएं और मानसिक दृढ़ता का कारक है।" },
    { bhavaName: "चतुर्थ भाव (सुख / मातृ)", domain: "माता, वाहन, भूमि एवं गृह सुख", baseDesc: "हृदय शांति, माता का स्वास्थ्य, मकान-संपत्ति, वाहन और घरेलू खुशहाली का प्रतिनिधि है।" },
    { bhavaName: "पंचम भाव (विद्या / संतान)", domain: "बुद्धि, प्रेम, संतान एवं रचनात्मकता", baseDesc: "उच्च बुद्धि, पूर्व पुण्य, मंत्र सिद्धि, संतान सुख, प्रेम और सृजनात्मक प्रतिभा दर्शाता है।" },
    { bhavaName: "षष्ठ भाव (रिपु / रोग / सेवा)", domain: "शत्रु, स्वास्थ्य, ऋण एवं सेवा", baseDesc: "प्रतिस्पर्धा में विजय, नौकरी/सेवा, ऋण नियंत्रण और रोग प्रतिरोधक क्षमता बताता है।" },
    { bhavaName: "सप्तम भाव (कलत्र / दाम्पत्य)", domain: "विवाह, साझेदारी एवं व्यवसाय", baseDesc: "जीवनसाथी, वैवाहिक सामंजस्य, व्यापारिक साझेदारी और जनसंपर्क का प्रमुख भाव है।" },
    { bhavaName: "अष्टम भाव (आयु / रहस्य)", domain: "आयु, शोध, परिवर्तन एवं गुप्त ज्ञान", baseDesc: "जीवन में गहरे परिवर्तन, आयु-बल, पैतृक/बीमा लाभ और गूढ़ अनुसंधान का सूचक है।" },
    { bhavaName: "नवम भाव (भाग्य / धर्म)", domain: "सौभाग्य, पिता, गुरु एवं लंबी यात्रा", baseDesc: "पूर्व पुण्य का उदय, धर्म-दर्शन, उच्च शिक्षा, गुरु कृपा और दूरस्थ यात्राएं दर्शाता है।" },
    { bhavaName: "दशम भाव (कर्म / राज्य)", domain: "करियर, प्रतिष्ठा एवं कार्यक्षेत्र", baseDesc: "पेशा, पद-प्रतिष्ठा, प्रशासनिक अधिकार, सामाजिक योगदान और कर्मसिद्धि का केंद्र है।" },
    { bhavaName: "एकादश भाव (लाभ / आय)", domain: "आर्थिक लाभ, इच्छापूर्ति एवं मित्र", baseDesc: "नियमित आय वृद्धि, बड़े भाई-बहन, प्रभावशाली मित्र मंडल और महत्वाकांक्षाओं की पूर्ति है।" },
    { bhavaName: "द्वादश भाव (व्यय / मोक्ष)", domain: "विदेश, निवेश, नींद एवं आध्यात्म", baseDesc: "विदेश गमन, दान-पुण्य, अस्पताल/व्यय नियंत्रण, एकांत और आध्यात्मिक मुक्ति का भाव है।" }
  ];

  const planetHouseRoles: Record<string, string> = {
    Sun: "तेज, नेतृत्व और अधिकार लाता है",
    Moon: "मन, कोमलता और संवेदनशीलता बढ़ाता है",
    Mars: "ऊर्जा, साहस और सक्रियता देता है",
    Mercury: "बुद्धि, तर्क और वाणिज्यिक कुशलता बढ़ाता है",
    Jupiter: "ज्ञान, विस्तार, शुभता और सुरक्षा देता है",
    Venus: "सुख, सौंदर्य, कला और सामंजस्य प्रदान करता है",
    Saturn: "अनुशासन, धैर्य और दीर्घकालिक स्थिरता सिखाता है",
    Rahu: "असामान्य महत्वाकांक्षा और नवीन प्रयोग लाता है",
    Ketu: "गहन सूझबूझ, शोध और आध्यात्मिकता देता है"
  };

  const housePredictions: HousePredictionItem[] = Array.from({ length: 12 }, (_, idx) => {
    const h = idx + 1;
    const signIdx = (ascSignIdx + idx) % 12;
    const occ = occupantsByHouse[h];
    const meta = bhavaMeta[idx];
    const occDetail = occ.length > 0
      ? ` यहाँ ${occ.map(p => `${planetHindiMap[p.name] || p.name} (${getDignity(p)}${p.retrograde ? ", वक्री" : ""}) जो ${planetHouseRoles[p.name] || "विशेष प्रभाव डालता है"}`).join("; ")} विराजमान हैं।`
      : " इस भाव में कोई ग्रह न होने से भाव स्वामी की स्थिति के अनुसार संतुलित व सहज फल प्राप्त होंगे।";
    return {
      house: h,
      bhavaName: meta.bhavaName,
      domain: meta.domain,
      sign: ZODIAC_SIGNS[signIdx],
      signHindi: HINDI_ZODIAC_SIGNS[signIdx],
      planetsInHouse: occ.map(p => p.name),
      prediction: `इस भाव में ${HINDI_ZODIAC_SIGNS[signIdx]} राशि स्थित है। यह भाव ${meta.baseDesc}${occDetail}`
    };
  });

  // Navagraha Planet-by-Planet Effects
  const planetOrder = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const planetEffects: PlanetEffectItem[] = planetOrder
    .map(name => {
      const p = getPlanet(name);
      if (!p) return null;
      const signIdx = Math.max(0, ZODIAC_SIGNS.indexOf(p.sign));
      const rawDignity = getPlanetaryDignity(name, signIdx);
      const dignity = getHindiDignity(rawDignity);
      const bhavaLabel = bhavaMeta[p.house - 1]?.domain || `${p.house}वाँ भाव`;
      const retroNote = p.retrograde ? " वक्री अवस्था के कारण इस ग्रह के फल में अतिरिक्त गहनता और विलंब के बाद मजबूत परिणाम दिखाई देते हैं।" : "";
      const strengthNote = rawDignity.includes("Exalted") || rawDignity.includes("Own") || rawDignity.includes("Moolatrikona")
        ? " ग्रह की उच्च/स्वराशि स्थिति जातक को इस क्षेत्र में विशेष बल, यश और शुभ परिणाम प्रदान करती है।"
        : rawDignity.includes("Debilitated")
          ? " नीच स्थिति के कारण धैर्य, नियमित उपाय और विवेकपूर्ण निर्णय से श्रेष्ठ लाभ प्राप्त होगा।"
          : " सामान्य एवं संतुलित अवस्था के कारण परिश्रम के अनुरूप उत्तम फल प्राप्त होंगे।";
      return {
        planet: name,
        planetHindi: planetHindiMap[name] || name,
        sign: p.sign,
        signHindi: HINDI_ZODIAC_SIGNS[signIdx],
        house: p.house,
        dignity,
        retrograde: p.retrograde,
        effect: `${planetHindiMap[name] || name} आपकी कुंडली के ${p.house}वें भाव (${bhavaLabel}) में ${HINDI_ZODIAC_SIGNS[signIdx]} राशि (${p.degree}°) में स्थित होकर ${planetHouseRoles[name] || "प्रभाव देता है"}।${strengthNote}${retroNote}`
      };
    })
    .filter((x): x is PlanetEffectItem => x !== null);

  // Lucky Attributes by Ascendant Sign (0-11)
  const luckyTable: LuckyAttributes[] = [
    { lagnaLord: "मंगल (Mars)", luckyDay: "मंगलवार, रविवार, गुरुवार", luckyColors: "लाल, केसरिया, सुनहरा", luckyNumber: "9, 1, 3", luckyGem: "मूंगा (Red Coral)", deity: "श्री हनुमान जी", mantra: "ॐ अं अंगारकाय नमः" },
    { lagnaLord: "शुक्र (Venus)", luckyDay: "शुक्रवार, बुधवार, शनिवार", luckyColors: "सफेद, हल्का नीला, क्रीम", luckyNumber: "6, 5, 8", luckyGem: "हीरा / ओपल (Opal)", deity: "माँ लक्ष्मी / दुर्गा जी", mantra: "ॐ शुं शुक्राय नमः" },
    { lagnaLord: "बुध (Mercury)", luckyDay: "बुधवार, शुक्रवार, शनिवार", luckyColors: "हरा, हल्का पीला, सफेद", luckyNumber: "5, 6, 3", luckyGem: "पन्ना (Emerald)", deity: "श्री गणेश जी / विष्णु जी", mantra: "ॐ बुं बुधाय नमः" },
    { lagnaLord: "चंद्रमा (Moon)", luckyDay: "सोमवार, मंगलवार, गुरुवार", luckyColors: "सफेद, मोतिया, हल्का पीला", luckyNumber: "2, 7, 9", luckyGem: "मोती (Pearl)", deity: "भगवान शिव (चंद्रशेखर)", mantra: "ॐ सों सोमाय नमः" },
    { lagnaLord: "सूर्य (Sun)", luckyDay: "रविवार, मंगलवार, गुरुवार", luckyColors: "सुनहरा, नारंगी, लाल", luckyNumber: "1, 9, 3", luckyGem: "माणिक्य (Ruby)", deity: "सूर्यदेव / श्री राम", mantra: "ॐ घृणि सूर्याय नमः" },
    { lagnaLord: "बुध (Mercury)", luckyDay: "बुधवार, शुक्रवार", luckyColors: "हरा, सफेद, नीला", luckyNumber: "5, 6, 1", luckyGem: "पन्ना (Emerald)", deity: "श्री गणेश जी", mantra: "ॐ गं गणपतये नमः" },
    { lagnaLord: "शुक्र (Venus)", luckyDay: "शुक्रवार, शनिवार, बुधवार", luckyColors: "चमकीला सफेद, नीला, हरा", luckyNumber: "6, 5, 8", luckyGem: "हीरा / जरकन / ओपल", deity: "माँ संतोषी / लक्ष्मी जी", mantra: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः" },
    { lagnaLord: "मंगल (Mars)", luckyDay: "मंगलवार, गुरुवार, सोमवार", luckyColors: "सिंदूरी लाल, पीला, सफेद", luckyNumber: "9, 3, 2", luckyGem: "मूंगा (Red Coral)", deity: "श्री हनुमान जी / कार्तिकेय", mantra: "ॐ हं हनुमते नमः" },
    { lagnaLord: "बृहस्पति (Jupiter)", luckyDay: "गुरुवार, रविवार, मंगलवार", luckyColors: "पीला, केसरिया, लाल", luckyNumber: "3, 1, 9", luckyGem: "पुखराज (Yellow Sapphire)", deity: "भगवान विष्णु / दत्तात्रेय", mantra: "ॐ बृं बृहस्पतये नमः" },
    { lagnaLord: "शनि (Saturn)", luckyDay: "शनिवार, शुक्रवार, बुधवार", luckyColors: "नीला, काला, बैंगनी, हरा", luckyNumber: "8, 6, 5", luckyGem: "नीलम (जाँच उपरांत) / अमेथिस्ट", deity: "श्री शनिदेव / भगवान शिव", mantra: "ॐ शं शनैश्चराय नमः" },
    { lagnaLord: "शनि (Saturn)", luckyDay: "शनिवार, शुक्रवार, बुधवार", luckyColors: "आसमानी नीला, बैंगनी, सफेद", luckyNumber: "8, 6, 5", luckyGem: "नीलम (जाँच उपरांत) / गोमेद नहीं, नीली", deity: "भगवान शिव / श्री कालभैरव", mantra: "ॐ नमः शिवाय" },
    { lagnaLord: "बृहस्पति (Jupiter)", luckyDay: "गुरुवार, सोमवार, मंगलवार", luckyColors: "पीला, सफेद, गुलाबी", luckyNumber: "3, 2, 9", luckyGem: "पुखराज (Yellow Sapphire)", deity: "श्री नारायण / गुरुदेव", mantra: "ॐ नमो भगवते वासुदेवाय" }
  ];

  return {
    lagnaPrediction: lagnaHindiMap[ascSign] || "आपका व्यक्तित्व प्रभावशाली है।",
    moonPrediction: moonHindiMap[moonSign] || "आपका मन शांत और कोमल है।",
    sunPrediction: sunHindiMap[sunSign] || "आपमें नेतृत्व की उत्तम क्षमता है।",
    healthPrediction: (healthMap[ascSign] || "नियमित योग और संतुलित आहार से स्वास्थ्य उत्तम रहेगा।") + healthExtra,
    wealthPrediction: (wealthMap[ascSign] || "योजनाबद्ध निवेश और परिश्रम से आर्थिक स्थिति सुदृढ़ होगी।") + wealthExtra,
    careerPrediction: (careerMap[ascSign] || "अपनी रुचि के क्षेत्र में कठिन परिश्रम करें।") + careerExtra,
    marriagePrediction: marriageBase + marriageModifier,
    educationPrediction,
    familyAndChildrenPrediction,
    foreignAndSpiritualityPrediction,
    currentDashaPrediction,
    housePredictions,
    planetEffects,
    luckyAttributes: luckyTable[ascSignIdx] || luckyTable[0]
  };
}

export interface DetailedMatchingResult {
  bride: {
    name: string;
    nakshatra: string;
    pada: number;
    rashi: string;
    rashiLord: string;
    lagna: string;
    isManglik: boolean;
  };
  groom: {
    name: string;
    nakshatra: string;
    pada: number;
    rashi: string;
    rashiLord: string;
    lagna: string;
    isManglik: boolean;
  };
  gunaMilan: GunaMilanResult;
  manglikStatus: string;
  dashaSandhiStatus: string;
}

export function calculateDetailedMatching(
  bName: string, bDate: Date, bTime: string, bLat: number, bLng: number,
  gName: string, gDate: Date, gTime: string, gLat: number, gLng: number
): DetailedMatchingResult {
  const rashiLords = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  const hindiRashiLords = ["मंगल", "शुक्र", "बुध", "चंद्रमा", "सूर्य", "बुध", "शुक्र", "मंगल", "गुरु", "शनि", "शनि", "गुरु"];

  // 1. Calculate Bride positions via exact Kundali engine (Sidereal Lahiri + exact RAMC Lagna)
  const bPlanets = generateKundaliPlacements(bDate, bTime, bLat, bLng);
  const bAsc = bPlanets.find(p => p.name === "Ascendant")!;
  const bMoon = bPlanets.find(p => p.name === "Moon")!;
  const bMars = bPlanets.find(p => p.name === "Mars")!;
  const bMoonLong = bMoon.rawLong ?? (ZODIAC_SIGNS.indexOf(bMoon.sign) * 30 + bMoon.degree);
  const bNakIndex = Math.floor(bMoonLong / (360 / 27)) % 27;
  const bPada = Math.floor((bMoonLong % (360 / 27)) / (360 / 108)) + 1;
  const bRashiIndex = ZODIAC_SIGNS.indexOf(bMoon.sign);
  const bLagnaSign = ZODIAC_SIGNS.indexOf(bAsc.sign);
  const bIsManglik = [1, 4, 7, 8, 12].includes(bMars.house);

  // 2. Calculate Groom positions via exact Kundali engine (Sidereal Lahiri + exact RAMC Lagna)
  const gPlanets = generateKundaliPlacements(gDate, gTime, gLat, gLng);
  const gAsc = gPlanets.find(p => p.name === "Ascendant")!;
  const gMoon = gPlanets.find(p => p.name === "Moon")!;
  const gMars = gPlanets.find(p => p.name === "Mars")!;
  const gMoonLong = gMoon.rawLong ?? (ZODIAC_SIGNS.indexOf(gMoon.sign) * 30 + gMoon.degree);
  const gNakIndex = Math.floor(gMoonLong / (360 / 27)) % 27;
  const gPada = Math.floor((gMoonLong % (360 / 27)) / (360 / 108)) + 1;
  const gRashiIndex = ZODIAC_SIGNS.indexOf(gMoon.sign);
  const gLagnaSign = ZODIAC_SIGNS.indexOf(gAsc.sign);
  const gIsManglik = [1, 4, 7, 8, 12].includes(gMars.house);

  // 3. Ashtakoot matching using shared BPHS / Muhurta Chintamani engine
  const gunaMilan = computeAshtakootCore(
    bNakIndex, bRashiIndex, bMoonLong % 30,
    gNakIndex, gRashiIndex, gMoonLong % 30
  );

  let manglikStatus = "";
  if (bIsManglik && gIsManglik) {
    manglikStatus = "दोनों मांगलिक हैं (Balanced Mangal). वर और वधू दोनों ही मांगलिक होने से दोष स्वतः निरस्त हो जाता है। विवाह अत्यंत उत्तम रहेगा।";
  } else if (!bIsManglik && !gIsManglik) {
    manglikStatus = "दोनों मांगलिक नहीं हैं (No Mangal Dosha). कुंडलियां दोषमुक्त हैं, वैवाहिक जीवन सुखमय रहेगा।";
  } else if (bIsManglik) {
    manglikStatus = "वधू मांगलिक है लेकिन वर नहीं (Unbalanced Mangal). केवल कन्या का मांगलिक होना दोषपूर्ण माना जाता है। विवाह से पूर्व मंगल शांति विधान अथवा घट विवाह की सलाह दी जाती है।";
  } else {
    manglikStatus = "वर मांगलिक है लेकिन वधू नहीं (Unbalanced Mangal). केवल वर का मांगलिक होना अनिष्टकारी हो सकता है। वधू के कल्याण हेतु शांति पूजन अपेक्षित है।";
  }

  const dashaSandhiStatus = Math.abs(bMoonLong - gMoonLong) < 25
    ? "दशा संधि दोष उपस्थित है (Dasha Sandhi warning). दोनों की ग्रहों की महादशाएं लगभग एक ही अवधि में बदल रही हैं। इससे जीवन में संक्रमण कालीन उथल-पुथल हो सकती है।"
    : "दशाएं अनुकूल हैं (Dasha compatibility is good). दोनों की महादशाओं के चक्रों में पर्याप्त अंतर है, विवाह उपरांत स्थिरता बनी रहेगी।";

  return {
    bride: {
      name: bName,
      nakshatra: HINDI_NAKSHATRAS[bNakIndex],
      pada: bPada,
      rashi: HINDI_ZODIAC_SIGNS[bRashiIndex],
      rashiLord: hindiRashiLords[bRashiIndex],
      lagna: HINDI_ZODIAC_SIGNS[bLagnaSign],
      isManglik: bIsManglik
    },
    groom: {
      name: gName,
      nakshatra: HINDI_NAKSHATRAS[gNakIndex],
      pada: gPada,
      rashi: HINDI_ZODIAC_SIGNS[gRashiIndex],
      rashiLord: hindiRashiLords[gRashiIndex],
      lagna: HINDI_ZODIAC_SIGNS[gLagnaSign],
      isManglik: gIsManglik
    },
    gunaMilan: {
      ...gunaMilan,
      manglikMatch: manglikStatus,
    },
    manglikStatus,
    dashaSandhiStatus
  };
}

// 14. BPHS Shodashvarga Deities calculation
export function calculateVargaDeity(longitude: number, vargaId: number): string {
  const zodiac_sign = Math.floor(longitude / 30) % 12;
  const degree = longitude % 30;
  const is_odd = (zodiac_sign % 2 === 0);

  let factor = 1;
  switch (vargaId) {
    case 1: factor = 1; break;
    case 2: factor = 2; break;
    case 3: factor = 3; break;
    case 4: factor = 4; break;
    case 7: factor = 7; break;
    case 9: factor = 9; break;
    case 10: factor = 10; break;
    case 12: factor = 12; break;
    case 16: factor = 16; break;
    case 20: factor = 20; break;
    case 24: factor = 24; break;
    case 27: factor = 27; break;
    case 30: factor = 30; break;
    case 40: factor = 40; break;
    case 45: factor = 45; break;
    case 60: factor = 60; break;
    default: factor = 1;
  }

  const part = Math.floor(degree / (30.0 / factor));

  switch (vargaId) {
    case 1:
      return "-";
    case 2: // Hora (D2)
      return is_odd ? (part === 0 ? "देव (Deva)" : "पितर (Pitra)") : (part === 0 ? "पितर (Pitra)" : "देव (Deva)");
    case 3: // Drekkana (D3)
      const d3Deities = ["नारद (Narada)", "अगस्त्य (Agastya)", "दुर्वासा (Durvasa)"];
      return d3Deities[part] || "-";
    case 4: // Chaturthamsa (D4)
      const d4Deities = ["सनक (Sanaka)", "सनन्दन (Sanandana)", "सनत्कुमार (Sanatkumara)", "सनातन (Sanatana)"];
      return d4Deities[part] || "-";
    case 7: // Saptamsa (D7)
      const d7Deities = ["क्षार (Kshara)", "क्षीर (Ksheera)", "दधि (Dadhi)", "घृत (Ghrita)", "इक्षुरस (Ikshu)", "मद्य (Madya)", "शुद्ध जल (Shuddha Jala)"];
      return is_odd ? d7Deities[part] : d7Deities[6 - part];
    case 9: // Navamsa (D9)
      const d9Deities = ["देव (Deva)", "नर (Nara)", "राक्षस (Rakshasa)"];
      return d9Deities[part % 3] || "-";
    case 10: // Dasamsa (D10)
      const d10Deities = [
        "इन्द्र (Indra)", "अग्नि (Agni)", "यम (Yama)", "राक्षस (Rakshasa)", "वरुण (Varuna)",
        "वायु (Vayu)", "कुबेर (Kubera)", "ईशान (Ishana)", "ब्रह्मा (Brahma)", "अनन्त (Ananta)"
      ];
      return is_odd ? d10Deities[part] : d10Deities[9 - part];
    case 12: // Dwadasamsa (D12)
      const d12Deities = ["गणेश (Ganesha)", "अश्विनीकुमार (Ashwini Kumar)", "यम (Yama)", "अहि (Ahi)"];
      return d12Deities[part % 4] || "-";
    case 16: // Shodasamsa (D16)
      const d16Deities = ["ब्रह्मा (Brahma)", "विष्णु (Vishnu)", "हर (Hara)", "सूर्य (Surya)"];
      return is_odd ? d16Deities[part % 4] : d16Deities[3 - (part % 4)];
    case 20: // Vimsamsa (D20)
      const d20Odd = [
        "काली (Kali)", "गौरी (Gौरी)", "जया (Jaya)", "लक्ष्मी (Lakshmi)", "विजया (Vijaya)",
        "विमला (Vimala)", "सती (Sati)", "तारा (Tara)", "ज्वालामुखी (Jwalamukhi)", "श्वेता (Shweta)",
        "ललिता (Lalita)", "बगलामुखी (Bagalamukhi)", "प्रत्यङ्गिरा (Pratyangira)", "शची (Shachi)", "रौद्री (Raudri)",
        "भवानी (Bhavani)", "वरदा (Varada)", "जया (Jaya)", "त्रिपुरा (Tripura)", "सुमुखी (Sumukhi)"
      ];
      const d20Even = [
        "दया (Daya)", "मेधा (Medha)", "छिन्नशीर्षा (Chhinnasheersha)", "पिशाचिनी (Pishachini)", "धूमावती (Dhumavati)",
        "मातङ्गी (Matangi)", "बाला (Bala)", "भद्रा (Bhadra)", "अरुणा (Aruna)", "अनला (Anala)",
        "पिङ्गला (Pingala)", "छुच्छुका (Chhuchhuka)", "घोरा (Ghora)", "वाराही (Varahi)", "वैष्णवी (Vaishnavi)",
        "सिता (Sita)", "भुवनेशी (Bhubaneswari)", "भैरवी (Bhairavi)", "मङ्गला (Mangala)", "अपराजिता (Aparajita)"
      ];
      return is_odd ? d20Odd[part] : d20Even[part];
    case 24: // Chaturvimsamsa (D24)
      const d24Deities = [
        "स्कन्द (Skanda)", "पशुधर (Pashudhara)", "अनल (Anala)", "विश्वकर्मा (Vishwakarma)", "भग (Bhaga)",
        "मित्र (Mitra)", "यम (Yama)", "अन्तक (Antaka)", "वृषध्वज (Vrishadhwaja)", "गोविन्द (Govinda)",
        "मदन (Madana)", "भीम (Bhima)"
      ];
      return is_odd ? d24Deities[part % 12] : d24Deities[11 - (part % 12)];
    case 27: // Saptavimsamsa (D27)
      const d27Deities = [
        "अश्विनीकुमार (Ashwini Kumar)", "यम (Yama)", "अग्नि (Agni)", "ब्रह्मा (Brahma)", "चन्द्र (Chandra)",
        "शंकर (Shankar)", "अदिति (Aditi)", "जीव (Jeeva)", "अहि (Ahi)", "पितर (Pitra)",
        "भग (Bhaga)", "अर्यमा (Aryama)", "अर्क (Arka)", "त्वष्टा (Twashtar)", "वायु (Vayu)",
        "शक्राग्नि (Shakra-Agni)", "मित्र (Mitra)", "वासव (Vasava)", "निर्र्ऋति (Nirriti)", "उदक (Udaka)",
        "विश्वेदे (Viswadeve)", "गोविन्द (Govinda)", "वसु (Vasu)", "वरुण (Varuna)", "अजपात् (Aja Ekapada)",
        "अहिर्बुध्न्य (Ahirbudhnya)", "पूषा (Pusha)"
      ];
      return d27Deities[part] || "-";
    case 30: // Trimamsa (D30)
      if (is_odd) {
        if (degree < 5) return "वह्नि (Wahni)";
        if (degree < 10) return "वायु (Sameera)";
        if (degree < 18) return "इन्द्र (Shakra)";
        if (degree < 25) return "कुबेर (Dhanada)";
        return "वरुण (Jalada)";
      } else {
        if (degree < 5) return "वरुण (Jalada)";
        if (degree < 12) return "कुबेर (Dhanada)";
        if (degree < 20) return "इन्द्र (Shakra)";
        if (degree < 25) return "वायु (Sameera)";
        return "वह्नि (Wahni)";
      }
    case 40: // Khavedamsa (D40)
      const d40Deities = [
        "विष्णु (Vishnu)", "चन्द्र (Chandra)", "मरीचि (Marichi)", "त्वष्टा (Twashtar)", "धाता (Dhata)",
        "शिव (Shiva)", "रवि (Ravi)", "यम (Yama)", "यक्षेश (Yakshesha)", "गन्धर्व (Gandharva)",
        "काल (Kala)", "वरुण (Varuna)"
      ];
      return d40Deities[part % 12] || "-";
    case 45: // Akshavedamsa (D45)
      let d45Cycle = ["ब्रह्मा (Brahma)", "शिव (Shiva)", "विष्णु (Vishnu)"];
      if ([0, 3, 6, 9].includes(zodiac_sign)) d45Cycle = ["ब्रह्मा (Brahma)", "शिव (Shiva)", "विष्णु (Vishnu)"];
      else if ([1, 4, 7, 10].includes(zodiac_sign)) d45Cycle = ["शिव (Shiva)", "विष्णु (Vishnu)", "ब्रह्मा (Brahma)"];
      else d45Cycle = ["विष्णु (Vishnu)", "ब्रह्मा (Brahma)", "शिव (Shiva)"];
      return d45Cycle[part % 3] || "-";
    case 60: // Shastiamsa (D60)
      const d60Deities = [
        "घोर (Ghora)", "राक्षस (Rakshasa)", "देव (Deva)", "कुबेर (Kubera)", "यक्ष (Yaksha)",
        "किन्नर (Kinnara)", "भ्रष्ट (Bhrashta)", "कुलघ्न (Kulaghna)", "गरल (Garala)", "अग्नि (Agni)",
        "माया (Maya)", "पुरीष (Pureesha)", "वरुण (Varuna)", "इन्द्र (Indra)", "काल (Kala)",
        "सर्प (Sarpa)", "अमृत (Amrita)", "चन्द्र (Chandra)", "मृदु (Mritu)", "कोमल (Komala)",
        "हेरम्ब (Heramba)", "ब्रह्मा (Brahma)", "विष्णु (Vishnu)", "महेश्वर (Maheshwara)", "देव (Deva)",
        "आर्द्र (Ardra)", "कलिनाश (Kalinasha)", "क्षितीश (Kshitisha)", "कमलाकर (Kamalakara)", "गुलिक (Gulika)",
        "मृत्यु (Mrityu)", "काल (Kala)", "दावाग्नि (Davagni)", "घोर (Ghora)", "यम (Yama)",
        "कंटक (Kantaka)", "सुधा (Sudha)", "अमृत (Amrita)", "पूर्णचन्द्र (Poornachandra)", "विषदग्ध (Vishadagdha)",
        "कुलनाश (Kulanasha)", "मुख्य (Mukhya)", "वंशक्षय (Vanshaksheya)", "उत्पात (Utpata)", "काल (Kala)",
        "सौम्य (Saumya)", "कोमल (Komala)", "शीतल (Sheetala)", "करालदंष्ट्र (Karaladanshtra)", "इन्दुमुख (Indumukha)",
        "प्रवीण (Pravina)", "कालाग्नि (Kalagni)", "दण्डभृत् (Dandabhrit)", "निर्मल (Nirmala)", "सौम्य (Saumya)",
        "क्रूर (Krura)", "अतिशीतल (Atisheetala)", "अमृत (Amrita)", "भ्रमण (Bhramana)", "इन्दुरेखा (Indurekha)"
      ];
      return is_odd ? d60Deities[part] : d60Deities[59 - part];
    default:
      return "-";
  }
}

// 15. Planetary Dignity (Relationship) Checker
export function getPlanetaryDignity(planetName: string, signIndex: number): string {
  const exaltation: Record<string, number> = {
    Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6
  };
  const debilitation: Record<string, number> = {
    Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0
  };

  if (exaltation[planetName] === signIndex) return "Exalted (उच्च)";
  if (debilitation[planetName] === signIndex) return "Debilitated (नीच)";

  const ownSigns: Record<string, number[]> = {
    Sun: [4],
    Moon: [3],
    Mars: [0, 7],
    Mercury: [2, 5],
    Jupiter: [8, 11],
    Venus: [1, 6],
    Saturn: [9, 10]
  };

  if (ownSigns[planetName]?.includes(signIndex)) {
    const moolatrikona: Record<string, number> = {
      Sun: 4, Moon: 1, Mars: 0, Mercury: 5, Jupiter: 8, Venus: 6, Saturn: 10
    };
    if (moolatrikona[planetName] === signIndex) return "Moolatrikona (मूलत्रिकोण)";
    return "Own Sign (स्वराशि)";
  }

  const signLords = [0, 1, 2, 3, 4, 2, 1, 0, 5, 6, 6, 5];
  const lordNames = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Jupiter", "Saturn"];
  const signLordName = lordNames[signLords[signIndex]];

  if (!signLordName) return "Neutral (सम)";

  const friends: Record<string, string[]> = {
    Sun: ["Moon", "Mars", "Jupiter"],
    Moon: ["Sun", "Mercury"],
    Mars: ["Sun", "Moon", "Jupiter"],
    Mercury: ["Sun", "Venus"],
    Jupiter: ["Sun", "Moon", "Mars"],
    Venus: ["Mercury", "Saturn"],
    Saturn: ["Mercury", "Venus"]
  };

  const enemies: Record<string, string[]> = {
    Sun: ["Venus", "Saturn"],
    Moon: [],
    Mars: ["Mercury"],
    Mercury: ["Moon"],
    Jupiter: ["Mercury", "Venus"],
    Venus: ["Sun", "Moon"],
    Saturn: ["Sun", "Moon", "Mars"]
  };

  if (friends[planetName]?.includes(signLordName)) return "Friend (मित्र)";
  if (enemies[planetName]?.includes(signLordName)) return "Enemy (शत्रु)";
  return "Neutral (सम)";
}

// 16. Vaisheshikamsa and Vargottama calculations
export interface VaisheshikamsaDetail {
  planet: string;
  isVargottama: boolean;
  dasaCount: number;
  shodasaCount: number;
  dasaTitle: string;
  shodasaTitle: string;
}

export function getVaisheshikamsaDetails(planets: PlanetaryPosition[]): VaisheshikamsaDetail[] {
  const mainPlanets = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const dasaVargaIds = [1, 2, 3, 9, 10, 12, 16, 30, 40, 60];
  const allVargaIds = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];

  const results: VaisheshikamsaDetail[] = [];

  mainPlanets.forEach(name => {
    const planet = planets.find(p => p.name === name);
    if (!planet) return;

    const rawLong = planet.rawLong !== undefined ? planet.rawLong : (ZODIAC_SIGNS.indexOf(planet.sign) * 30 + planet.degree);

    const d1Sign = calculateVargaSign(rawLong, 1);
    const d9Sign = calculateVargaSign(rawLong, 9);
    const isVargottama = (d1Sign === d9Sign);

    let dasaCount = 0;
    dasaVargaIds.forEach(vid => {
      const vsign = calculateVargaSign(rawLong, vid);
      const dignity = getPlanetaryDignity(name, vsign);
      if (dignity.startsWith("Exalted") || dignity.startsWith("Own") || dignity.startsWith("Moolatrikona")) {
        dasaCount++;
      }
    });

    let shodasaCount = 0;
    allVargaIds.forEach(vid => {
      const vsign = calculateVargaSign(rawLong, vid);
      const dignity = getPlanetaryDignity(name, vsign);
      if (dignity.startsWith("Exalted") || dignity.startsWith("Own") || dignity.startsWith("Moolatrikona")) {
        shodasaCount++;
      }
    });

    const dasaTitles: Record<number, string> = {
      2: "पारिजात (Parijata)",
      3: "उत्तम (Uttama)",
      4: "गोपुर (Gopura)",
      5: "सिंहासन (Simhasana)",
      6: "पारावत (Paravata)",
      7: "देवलोक (Devaloka)",
      8: "ब्रह्मलोक (Brahmaloka)",
      9: "शक्रवाहन (Sakravahana)",
      10: "श्रीधाम (Sridhama)"
    };
    const dasaTitle = dasaTitles[dasaCount] || "साधारण (Ordinary)";

    const shodasaTitles: Record<number, string> = {
      2: "भेदक (Bhedaka)",
      3: "कुसुम (Kusuma)",
      4: "नागपुष्प (Nagapushpa)",
      5: "कन्दुक (Kanduka)",
      6: "केरल (Kerala)",
      7: "कल्पवृक्ष (Kalpavriksha)",
      8: "चन्दनवन (Chandanvana)",
      9: "पूर्णचन्द्र (Poornachandra)",
      10: "उच्चैश्रवा (Uchchaisrava)",
      11: "धन्वन्तरि (Dhanvantari)",
      12: "सूर्यकान्त (Suryakanta)",
      13: "विद्रुम (Vidruma)",
      14: "शक्र सिंहासन (Shakra Simhasana)",
      15: "गोलोक (Goloka)",
      16: "श्रीवत्स (Shrivatsa)"
    };
    const shodasaTitle = shodasaTitles[shodasaCount] || "साधारण (Ordinary)";

    results.push({
      planet: name,
      isVargottama,
      dasaCount,
      shodasaCount,
      dasaTitle,
      shodasaTitle
    });
  });

  return results;
}

// 17. Comprehensive BPHS Kundali Yoga Detector & Detailed Analyzer
export interface KundaliYogaItem {
  id: string;
  name: string;
  category: 'Mahapurusha' | 'Rajayoga' | 'Dhana' | 'Chandra-Surya' | 'Special' | 'Challenging';
  categoryHindi: string;
  present: boolean;
  strength: 'प्रबल' | 'मध्यम' | 'सामान्य' | 'अनुपस्थित';
  involvedPlanets: string[];
  involvedHouses: number[];
  formationReason: string;
  detailedEffect: string;
}

export function analyzeKundaliYogas(planets: PlanetaryPosition[]): KundaliYogaItem[] {
  const asc = planets.find(p => p.name === "Ascendant") || planets[0];
  const ascIdx = Math.max(0, ZODIAC_SIGNS.indexOf(asc.sign));

  const SIGN_LORDS = [
    "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
    "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"
  ];
  const PLANET_HI: Record<string, string> = {
    Sun: "सूर्य", Moon: "चंद्रमा", Mars: "मंगल", Mercury: "बुध",
    Jupiter: "बृहस्पति", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु"
  };

  const getP = (name: string) => planets.find(p => p.name === name);
  const getSignIdx = (p?: PlanetaryPosition) => (p ? ZODIAC_SIGNS.indexOf(p.sign) : -1);
  const getSignHi = (p?: PlanetaryPosition) => {
    const idx = getSignIdx(p);
    return idx >= 0 ? HINDI_ZODIAC_SIGNS[idx] : "";
  };
  const houseLord = (h: number) => SIGN_LORDS[(ascIdx + h - 1) % 12];
  const pHi = (name: string) => PLANET_HI[name] || name;
  const relHouse = (fromH: number, targetH: number) => ((targetH - fromH + 12) % 12) + 1;
  const isKendra = (h: number) => [1, 4, 7, 10].includes(h);
  const areSameHouse = (a?: PlanetaryPosition, b?: PlanetaryPosition) => Boolean(a && b && a.house === b.house);
  const are7thAspect = (a?: PlanetaryPosition, b?: PlanetaryPosition) => Boolean(a && b && Math.abs(a.house - b.house) === 6);
  const areExchangingSigns = (a?: PlanetaryPosition, b?: PlanetaryPosition) => {
    if (!a || !b || a.name === b.name) return false;
    const sa = getSignIdx(a);
    const sb = getSignIdx(b);
    return sa >= 0 && sb >= 0 && SIGN_LORDS[sa] === b.name && SIGN_LORDS[sb] === a.name;
  };
  const isStrongDignity = (p?: PlanetaryPosition) => {
    if (!p) return false;
    const d = getPlanetaryDignity(p.name, getSignIdx(p));
    return d.startsWith("Exalted") || d.startsWith("Own") || d.startsWith("Moolatrikona");
  };

  const sun = getP("Sun");
  const moon = getP("Moon");
  const mars = getP("Mars");
  const mercury = getP("Mercury");
  const jupiter = getP("Jupiter");
  const venus = getP("Venus");
  const saturn = getP("Saturn");
  const rahu = getP("Rahu");
  const ketu = getP("Ketu");

  const sevenClassic = [sun, moon, mars, mercury, jupiter, venus, saturn].filter((x): x is PlanetaryPosition => Boolean(x));
  const fiveNonLuminary = [mars, mercury, jupiter, venus, saturn].filter((x): x is PlanetaryPosition => Boolean(x));
  const naturalBenefics = [mercury, jupiter, venus].filter((x): x is PlanetaryPosition => Boolean(x));

  const yogas: KundaliYogaItem[] = [];

  // 1. Pancha Mahapurusha Yogas (Mars, Mercury, Jupiter, Venus, Saturn)
  const mahapurushaDefs: {
    id: string; name: string; planet: string; validSigns: number[];
    effect: string; absentNote: string;
  }[] = [
    {
      id: "ruchaka",
      name: "रूचक योग (पञ्च महापुरुष राजयोग)",
      planet: "Mars",
      validSigns: [0, 7, 9],
      effect: "रूचक योग जातक को अदम्य साहस, नेतृत्व शक्ति, शारीरिक स्फूर्ति और प्रशासनिक/सैन्य अथवा भूमि-संपत्ति के क्षेत्र में उच्च सफलता दिलाता है। शत्रुओं पर विजय और समाज में निर्भीक प्रतिष्ठा प्राप्त होती है।",
      absentNote: "मंगल के केंद्र (1, 4, 7, 10) में मेष, वृश्चिक या मकर राशि में न होने से यह योग नहीं बन रहा।"
    },
    {
      id: "bhadra",
      name: "भद्र योग (पञ्च महापुरुष राजयोग)",
      planet: "Mercury",
      validSigns: [2, 5],
      effect: "भद्र योग प्रखर बुद्धि, वाकपटुता, व्यापारिक कुशलता, लेखन-गणित और कूटनीति में असाधारण निपुणता प्रदान करता है। जातक अपने विवेक व संवाद कौशल से उच्च धन व यश अर्जित करता है।",
      absentNote: "बुध के केंद्र (1, 4, 7, 10) में मिथुन या कन्या राशि में न होने से यह योग नहीं बन रहा।"
    },
    {
      id: "hamsa",
      name: "हंस योग (पञ्च महापुरुष राजयोग)",
      planet: "Jupiter",
      validSigns: [3, 8, 11],
      effect: "हंस योग अत्यंत सात्विक, ज्ञानवान, धर्मनिष्ठ, सम्माननीय एवं न्यायप्रिय व्यक्तित्व देता है। जातक को जीवन में आध्यात्मिक उन्नति, उच्च शिक्षा, सलाहकारी पद और सुखी पारिवारिक जीवन की प्राप्ति होती है।",
      absentNote: "बृहस्पति के केंद्र (1, 4, 7, 10) में कर्क, धनु या मीन राशि में न होने से यह योग नहीं बन रहा।"
    },
    {
      id: "malavya",
      name: "मालव्य योग (पञ्च महापुरुष राजयोग)",
      planet: "Venus",
      validSigns: [1, 6, 11],
      effect: "मालव्य योग जीवन में सौंदर्य, कला, ऐश्वर्य, उत्तम वाहन, सुख-सुविधाएँ और मधुर दाम्पत्य सुख देता है। कला, मीडिया, विलासिता और व्यापार में विशेष समृद्धि व आकर्षण प्राप्त होता है।",
      absentNote: "शुक्र के केंद्र (1, 4, 7, 10) में वृषभ, तुला या मीन राशि में न होने से यह योग नहीं बन रहा।"
    },
    {
      id: "shasha",
      name: "शश योग (पञ्च महापुरुष राजयोग)",
      planet: "Saturn",
      validSigns: [6, 9, 10],
      effect: "शश योग अनुशासन, दीर्घायु, न्यायप्रियता, कठिन परिश्रम से विशाल संगठन/जनसमूह का नेतृत्व और भूमि-खनिज या राजनीति में उच्च पद प्रदान करता है।",
      absentNote: "शनि के केंद्र (1, 4, 7, 10) में तुला, मकर या कुंभ राशि में न होने से यह योग नहीं बन रहा।"
    }
  ];

  mahapurushaDefs.forEach(def => {
    const p = getP(def.planet);
    const sIdx = getSignIdx(p);
    const present = Boolean(p && isKendra(p.house) && def.validSigns.includes(sIdx));
    yogas.push({
      id: def.id,
      name: def.name,
      category: 'Mahapurusha',
      categoryHindi: 'पञ्च महापुरुष योग',
      present,
      strength: present ? (getSignIdx(p) === sIdx && p?.house === 1 ? 'प्रबल' : 'प्रबल') : 'अनुपस्थित',
      involvedPlanets: [def.planet],
      involvedHouses: p ? [p.house] : [],
      formationReason: present && p
        ? `${pHi(p.name)} आपकी कुंडली के ${p.house}वें केंद्र भाव में ${getSignHi(p)} (${getHindiDignity(getPlanetaryDignity(p.name, sIdx))}) राशि में स्थित होकर ${def.name} का निर्माण कर रहे हैं।`
        : def.absentNote,
      detailedEffect: def.effect
    });
  });

  // 2. Gaja Kesari Yoga
  if (moon && jupiter) {
    const relFromMoon = relHouse(moon.house, jupiter.house);
    const gkPresent = isKendra(relFromMoon);
    yogas.push({
      id: "gaja-kesari",
      name: "गजकेसरी योग",
      category: 'Chandra-Surya',
      categoryHindi: 'चन्द्र-गुरु शुभ योग',
      present: gkPresent,
      strength: gkPresent ? (isStrongDignity(jupiter) || isStrongDignity(moon) ? 'प्रबल' : 'मध्यम') : 'अनुपस्थित',
      involvedPlanets: ["Moon", "Jupiter"],
      involvedHouses: Array.from(new Set([moon.house, jupiter.house])),
      formationReason: gkPresent
        ? `देवगुरु बृहस्पति (${jupiter.house}वें भाव, ${getSignHi(jupiter)}) चंद्रमा (${moon.house}वें भाव, ${getSignHi(moon)}) से ${relFromMoon}वें केंद्र भाव में स्थित हैं।`
        : `बृहस्पति (${jupiter.house}वें भाव) चंद्रमा (${moon.house}वें भाव) से ${relFromMoon}वें भाव में होने से केंद्र संबंध (1, 4, 7, 10) नहीं बन रहा।`,
      detailedEffect: "गजकेसरी योग जातक को हाथी के समान ऐश्वर्य और सिंह के समान तेज व पराक्रम देता है। बुद्धि की तीक्ष्णता, उत्तम वाणी, उच्च प्रतिष्ठा, दीर्घकालिक यश और आर्थिक स्थिरता इसकी मुख्य विशेषताएँ हैं।"
    });
  }

  // 3. Budhaditya Yoga
  if (sun && mercury) {
    const baPresent = areSameHouse(sun, mercury);
    yogas.push({
      id: "budhaditya",
      name: "बुधादित्य (निपुण) योग",
      category: 'Chandra-Surya',
      categoryHindi: 'सूर्य-बुध योग',
      present: baPresent,
      strength: baPresent ? ([1, 4, 5, 9, 10, 11].includes(sun.house) ? 'प्रबल' : 'मध्यम') : 'अनुपस्थित',
      involvedPlanets: ["Sun", "Mercury"],
      involvedHouses: Array.from(new Set([sun.house, mercury.house])),
      formationReason: baPresent
        ? `सूर्य और बुध दोनों एक साथ कुंडली के ${sun.house}वें भाव (${getSignHi(sun)} राशि) में युति कर रहे हैं।`
        : `सूर्य (${sun.house}वें भाव) और बुध (${mercury.house}वें भाव) अलग-अलग भावों में हैं।`,
      detailedEffect: "सूर्य (तेज/आत्मा) व बुध (बुद्धि) की युति जातक को अत्यधिक बुद्धिमान, गणित-प्रबंधन व संवाद में कुशल, प्रतिष्ठित और राजकीय/प्रशासनिक कार्यों में सफल बनाती है।"
    });
  }

  // 4. Kendra-Trikona Rajayoga & Dharma-Karmadhipati Yoga
  const kendraHouses = [1, 4, 7, 10];
  const trikonaHouses = [1, 5, 9];
  const rajayogaLinks: string[] = [];
  const rajaPlanetsSet = new Set<string>();
  const rajaHousesSet = new Set<number>();
  let hasDharmaKarma = false;
  let dharmaKarmaReason = "";

  kendraHouses.forEach(kh => {
    trikonaHouses.forEach(th => {
      if (kh === 1 && th === 1) return;
      const klName = houseLord(kh);
      const tlName = houseLord(th);
      if (klName === tlName) {
        // Same Yogakaraka planet owns both a Kendra & Trikona (e.g. Saturn for Taurus/Libra, Venus for Capricorn/Aquarius, Mars for Cancer/Leo)
        const yk = getP(klName);
        if (yk && [1, 2, 4, 5, 7, 9, 10, 11].includes(yk.house)) {
          rajayogaLinks.push(`योगकारक ${pHi(klName)} (${kh}वें व ${th}वें भाव के स्वामी) ${yk.house}वें भाव (${getSignHi(yk)}) में स्थित`);
          rajaPlanetsSet.add(klName);
          rajaHousesSet.add(yk.house);
        }
        return;
      }
      const kp = getP(klName);
      const tp = getP(tlName);
      if (!kp || !tp) return;
      let linkType = "";
      if (areSameHouse(kp, tp)) linkType = `${kp.house}वें भाव में युति`;
      else if (areExchangingSigns(kp, tp)) linkType = `राशि परिवर्तन (एक-दूसरे की राशि में)`;
      else if (are7thAspect(kp, tp)) linkType = `परस्पर सप्तम पूर्ण दृष्टि (${kp.house}वें व ${tp.house}वें भाव से)`;

      if (linkType) {
        const desc = `${kh}वें स्वामी ${pHi(klName)} व ${th}वें स्वामी ${pHi(tlName)} की ${linkType}`;
        if (!rajayogaLinks.includes(desc)) rajayogaLinks.push(desc);
        rajaPlanetsSet.add(klName);
        rajaPlanetsSet.add(tlName);
        rajaHousesSet.add(kp.house);
        rajaHousesSet.add(tp.house);
        if ((kh === 10 && th === 9)) {
          hasDharmaKarma = true;
          dharmaKarmaReason = `नवम (भाग्य) भाव के स्वामी ${pHi(tlName)} (${tp.house}वें भाव, ${getSignHi(tp)}) और दशम (कर्म) भाव के स्वामी ${pHi(klName)} (${kp.house}वें भाव, ${getSignHi(kp)}) के मध्य ${linkType} से श्रेष्ठ धर्म-कर्माधिपति राजयोग बन रहा है।`;
        }
      }
    });
  });

  if (hasDharmaKarma) {
    yogas.push({
      id: "dharma-karma",
      name: "धर्म-कर्माधिपति राजयोग",
      category: 'Rajayoga',
      categoryHindi: 'सर्वोच्च राजयोग',
      present: true,
      strength: 'प्रबल',
      involvedPlanets: [houseLord(9), houseLord(10)],
      involvedHouses: [getP(houseLord(9))?.house || 9, getP(houseLord(10))?.house || 10],
      formationReason: dharmaKarmaReason,
      detailedEffect: "यह पराशरी ज्योतिष के सर्वश्रेष्ठ राजयोगों में से एक है। भाग्य और कर्म के स्वामियों का संबंध जातक को अपने करियर, शासन-प्रशासन या व्यवसाय में सर्वोच्च पद, भाग्य का निरंतर साथ, सम्मान और स्थायी समृद्धि देता है।"
    });
  }

  yogas.push({
    id: "kendra-trikona-rajayoga",
    name: "पराशरी केंद्र-त्रिकोण राजयोग",
    category: 'Rajayoga',
    categoryHindi: 'राजयोग',
    present: rajayogaLinks.length > 0,
    strength: rajayogaLinks.length >= 2 ? 'प्रबल' : rajayogaLinks.length === 1 ? 'मध्यम' : 'अनुपस्थित',
    involvedPlanets: Array.from(rajaPlanetsSet),
    involvedHouses: Array.from(rajaHousesSet),
    formationReason: rajayogaLinks.length > 0
      ? `आपकी कुंडली में केंद्र व त्रिकोण भाव स्वामियों का शुभ संबंध बन रहा है: ${rajayogaLinks.slice(0, 3).join("; ")}।`
      : "केंद्र व त्रिकोण स्वामियों के मध्य प्रत्यक्ष युति, राशि परिवर्तन या परस्पर दृष्टि संबंध नहीं बना है।",
    detailedEffect: "केंद्र (लक्ष्मी/विष्णु स्थान: 1, 4, 7, 10) और त्रिकोण (लक्ष्मी स्थान: 1, 5, 9) के स्वामियों का मिलन जीवन में अधिकार, सामाजिक सम्मान, उन्नति और शुभ दशाओं में असाधारण सफलता प्रदान करता है।"
  });

  // 5. Dhana Yoga & Lakshmi Yoga (2nd, 5th, 9th, 11th, 1st lords)
  const l1 = houseLord(1), l2 = houseLord(2), l5 = houseLord(5), l9 = houseLord(9), l11 = houseLord(11);
  const dhanaReasons: string[] = [];
  const dhanaPlanets = new Set<string>();
  const dhanaHouses = new Set<number>();

  const dhanaPairs: [number, number][] = [[2, 11], [1, 2], [1, 11], [5, 9], [2, 5], [2, 9], [9, 11], [5, 11]];
  dhanaPairs.forEach(([hA, hB]) => {
    const pA = getP(houseLord(hA));
    const pB = getP(houseLord(hB));
    if (!pA || !pB) return;
    if (pA.name === pB.name) {
      if ([1, 2, 4, 5, 9, 10, 11].includes(pA.house)) {
        dhanaReasons.push(`${hA}वें व ${hB}वें भाव के स्वामी ${pHi(pA.name)} शुभ ${pA.house}वें भाव (${getSignHi(pA)}) में स्थित`);
        dhanaPlanets.add(pA.name); dhanaHouses.add(pA.house);
      }
    } else if (areSameHouse(pA, pB) || areExchangingSigns(pA, pB) || are7thAspect(pA, pB)) {
      const rel = areSameHouse(pA, pB) ? `${pA.house}वें भाव में युति` : areExchangingSigns(pA, pB) ? `राशि परिवर्तन` : `परस्पर सप्तम दृष्टि`;
      dhanaReasons.push(`${hA}वें स्वामी ${pHi(pA.name)} व ${hB}वें स्वामी ${pHi(pB.name)} में ${rel}`);
      dhanaPlanets.add(pA.name); dhanaPlanets.add(pB.name);
      dhanaHouses.add(pA.house); dhanaHouses.add(pB.house);
    }
  });
  // Also check own/exalted 2nd or 11th lord in wealth houses [1,2,5,9,10,11]
  [[2, l2], [11, l11]].forEach(([hNum, lName]) => {
    const lp = getP(lName as string);
    if (lp && (lp.house === hNum || isStrongDignity(lp)) && [1, 2, 4, 5, 9, 10, 11].includes(lp.house)) {
      dhanaReasons.push(`${hNum}वें (धन/लाभ) भाव के स्वामी ${pHi(lp.name)} ${lp.house}वें भाव में स्व/उच्च बल से स्थित (${getSignHi(lp)})`);
      dhanaPlanets.add(lp.name); dhanaHouses.add(lp.house);
    }
  });

  yogas.push({
    id: "dhana-yoga",
    name: "अखंड धन एवं लाभ योग",
    category: 'Dhana',
    categoryHindi: 'धनयोग',
    present: dhanaReasons.length > 0,
    strength: dhanaReasons.length >= 2 ? 'प्रबल' : dhanaReasons.length === 1 ? 'मध्यम' : 'अनुपस्थित',
    involvedPlanets: Array.from(dhanaPlanets),
    involvedHouses: Array.from(dhanaHouses),
    formationReason: dhanaReasons.length > 0
      ? `कुंडली में धन-लाभ भावों का सशक्त संबंध बन रहा है: ${dhanaReasons.slice(0, 3).join("; ")}।`
      : "धन भाव (2रा), त्रिकोण (5/9) व लाभ भाव (11वां) के स्वामियों के मध्य प्रत्यक्ष धन-युति नहीं बन रही।",
    detailedEffect: "धनयोग के प्रभाव से जातक के जीवन में आय के विविध स्रोत बनते हैं, संचित धन व संपत्ति में वृद्धि होती है तथा आर्थिक संकट के समय भी मार्ग खुलते जाते हैं। संबंधित दशाओं में विशेष धन लाभ होता है।"
  });

  // 6. Vipareeta Rajayoga (6th, 8th, 12th lords in 6th, 8th, or 12th houses)
  const dusthanaHouses = [6, 8, 12];
  const vipareetaMeta: { h: number; yogaName: string; fruit: string }[] = [
    { h: 6, yogaName: "हर्ष विपरीत राजयोग", fruit: "शत्रुओं और प्रतिस्पर्धाओं पर विजय, रोग से रक्षा तथा कठिन परिस्थितियों से उबरकर सफलता दिलाता है।" },
    { h: 8, yogaName: "सरल विपरीत राजयोग", fruit: "विपरीत व अनिश्चित स्थितियों में भी धैर्य, दीर्घायु, शोध में सफलता और अचानक धन/पद प्राप्ति कराता है।" },
    { h: 12, yogaName: "विमल विपरीत राजयोग", fruit: "अनावश्यक खर्चों पर नियंत्रण, विदेश/दूरस्थ स्थानों से लाभ, उच्च नैतिक चरित्र और आत्मिक शांति प्रदान करता है।" }
  ];
  vipareetaMeta.forEach(vm => {
    const lordName = houseLord(vm.h);
    const lp = getP(lordName);
    if (lp && dusthanaHouses.includes(lp.house)) {
      yogas.push({
        id: `vipareeta-${vm.h}`,
        name: vm.yogaName,
        category: 'Rajayoga',
        categoryHindi: 'विपरीत राजयोग',
        present: true,
        strength: lp.house === vm.h ? 'प्रबल' : 'मध्यम',
        involvedPlanets: [lordName],
        involvedHouses: [lp.house],
        formationReason: `${vm.h}वें भाव के स्वामी ${pHi(lordName)} स्वयं त्रिक भाव (${lp.house}वें भाव, ${getSignHi(lp)}) में स्थित होकर ${vm.yogaName} का निर्माण कर रहे हैं।`,
        detailedEffect: `विपरीत राजयोग संघर्ष के उपरांत असाधारण उत्थान देता है। ${vm.fruit}`
      });
    }
  });

  // 7. Parivartana Yoga (Maha Sign Exchange between planets)
  const parivartanaPairs: string[] = [];
  for (let i = 0; i < sevenClassic.length; i++) {
    for (let j = i + 1; j < sevenClassic.length; j++) {
      const a = sevenClassic[i], b = sevenClassic[j];
      if (areExchangingSigns(a, b)) {
        const isDush = dusthanaHouses.includes(a.house) || dusthanaHouses.includes(b.house);
        const typeLabel = isDush ? "दैन्य/विपरीत" : "महा";
        parivartanaPairs.push(`${pHi(a.name)} (${a.house}वें भाव में ${getSignHi(a)}) और ${pHi(b.name)} (${b.house}वें भाव में ${getSignHi(b)}) के बीच ${typeLabel} परिवर्तन`);
      }
    }
  }
  if (parivartanaPairs.length > 0) {
    yogas.push({
      id: "parivartana",
      name: "राशि परिवर्तन योग",
      category: 'Rajayoga',
      categoryHindi: 'विशिष्ट संबंध योग',
      present: true,
      strength: 'प्रबल',
      involvedPlanets: [],
      involvedHouses: [],
      formationReason: `आपकी कुंडली में ग्रहों का परस्पर राशि विनिमय हो रहा है: ${parivartanaPairs.join("; ")}।`,
      detailedEffect: "राशि परिवर्तन योग में दोनों ग्रह एक-दूसरे के भावों को अत्यंत बलवान बना देते हैं (स्वराशि तुल्य फल)। जीवन में वे दोनों भाव आपसी सहयोग से उच्च फल प्रदान करते हैं।"
    });
  }

  // 8. Chandra Yogas: Sunapha, Anapha, Duradhara, Chandra-Mangala, Adhi Yoga
  if (moon) {
    const secondFromMoon = fiveNonLuminary.filter(p => relHouse(moon.house, p.house) === 2);
    const twelfthFromMoon = fiveNonLuminary.filter(p => relHouse(moon.house, p.house) === 12);
    if (secondFromMoon.length > 0 && twelfthFromMoon.length > 0) {
      yogas.push({
        id: "duradhara",
        name: "दुरधरा चंद्र योग (सुनफा + अनफा युत)",
        category: 'Chandra-Surya',
        categoryHindi: 'चन्द्र योग',
        present: true,
        strength: 'प्रबल',
        involvedPlanets: ["Moon", ...secondFromMoon.map(p => p.name), ...twelfthFromMoon.map(p => p.name)],
        involvedHouses: [moon.house, secondFromMoon[0].house, twelfthFromMoon[0].house],
        formationReason: `चंद्रमा (${moon.house}वें भाव) के आगे 2रे भाव में ${secondFromMoon.map(p => pHi(p.name)).join(", ")} तथा पीछे 12वें भाव में ${twelfthFromMoon.map(p => pHi(p.name)).join(", ")} स्थित हैं।`,
        detailedEffect: "दुरधरा योग जीवन में दोनों ओर से सुरक्षा, मानसिक संतुलन, वाहन-संपत्ति सुख, समाज में अच्छा सहयोग, परोपकारी स्वभाव और पर्याप्त भौतिक संसाधन सुनिश्चित करता है।"
      });
    } else if (secondFromMoon.length > 0) {
      yogas.push({
        id: "sunapha",
        name: "सुनफा चंद्र योग",
        category: 'Chandra-Surya',
        categoryHindi: 'चन्द्र योग',
        present: true,
        strength: 'मध्यम',
        involvedPlanets: ["Moon", ...secondFromMoon.map(p => p.name)],
        involvedHouses: [moon.house, secondFromMoon[0].house],
        formationReason: `चंद्रमा (${moon.house}वें भाव) से द्वितीय भाव (${secondFromMoon[0].house}वें भाव) में ${secondFromMoon.map(p => pHi(p.name)).join(", ")} विराजमान हैं।`,
        detailedEffect: "सुनफा योग जातक को स्व-प्रयास व बुद्धिमत्ता से अर्जित धन, प्रतिष्ठा, दूरदर्शिता और स्वतंत्र नेतृत्व की क्षमता देता है।"
      });
    } else if (twelfthFromMoon.length > 0) {
      yogas.push({
        id: "anapha",
        name: "अनफा चंद्र योग",
        category: 'Chandra-Surya',
        categoryHindi: 'चन्द्र योग',
        present: true,
        strength: 'मध्यम',
        involvedPlanets: ["Moon", ...twelfthFromMoon.map(p => p.name)],
        involvedHouses: [moon.house, twelfthFromMoon[0].house],
        formationReason: `चंद्रमा (${moon.house}वें भाव) से द्वादश भाव (${twelfthFromMoon[0].house}वें भाव) में ${twelfthFromMoon.map(p => pHi(p.name)).join(", ")} स्थित हैं।`,
        detailedEffect: "अनफा योग आकर्षक व्यक्तित्व, उत्तम वाणी, कला-संस्कृति में रुचि, सुख-सुविधाएँ और संतुष्ट एवं सम्मानित जीवन प्रदान करता है।"
      });
    }

    // Adhi Yoga (Benefics in 6, 7, 8 from Moon)
    const beneficsIn678FromMoon = naturalBenefics.filter(p => [6, 7, 8].includes(relHouse(moon.house, p.house)));
    if (beneficsIn678FromMoon.length >= 2) {
      yogas.push({
        id: "adhi-yoga",
        name: "चन्द्राधि योग (Adhi Yoga)",
        category: 'Rajayoga',
        categoryHindi: 'चन्द्र राजयोग',
        present: true,
        strength: beneficsIn678FromMoon.length === 3 ? 'प्रबल' : 'मध्यम',
        involvedPlanets: ["Moon", ...beneficsIn678FromMoon.map(p => p.name)],
        involvedHouses: Array.from(new Set([moon.house, ...beneficsIn678FromMoon.map(p => p.house)])),
        formationReason: `चंद्रमा (${moon.house}वें भाव) से 6, 7 या 8वें भाव में शुभ ग्रह ${beneficsIn678FromMoon.map(p => `${pHi(p.name)} (भाव ${p.house})`).join(", ")} स्थित हैं।`,
        detailedEffect: "अधि योग जातक को विनम्र, प्रभावशाली, दीर्घायु, शत्रुओं से निर्भय और उच्च पद या नेतृत्व क्षमता से युक्त बनाता है।"
      });
    }
  }

  // Chandra-Mangala Yoga
  if (moon && mars && (areSameHouse(moon, mars) || are7thAspect(moon, mars))) {
    yogas.push({
      id: "chandra-mangala",
      name: "चंद्र-मंगल (लक्ष्मी) योग",
      category: 'Dhana',
      categoryHindi: 'धनयोग',
      present: true,
      strength: areSameHouse(moon, mars) ? 'प्रबल' : 'मध्यम',
      involvedPlanets: ["Moon", "Mars"],
      involvedHouses: Array.from(new Set([moon.house, mars.house])),
      formationReason: `चंद्रमा (${moon.house}वें भाव) और मंगल (${mars.house}वें भाव) के मध्य ${areSameHouse(moon, mars) ? "एक ही भाव में युति" : "सप्तम पूर्ण समसप्तक दृष्टि संबंध"} बन रहा है।`,
      detailedEffect: "चंद्र-मंगल योग तीव्र व्यावसायिक बुद्धि, साहसी वित्तीय निर्णय, भूमि/रियल एस्टेट एवं स्व-परिश्रम से निरंतर धनार्जन की शक्ति देता है।"
    });
  }

  // 9. Surya Yogas (Vesi, Vasi, Ubhayachari)
  if (sun) {
    const secondFromSun = fiveNonLuminary.filter(p => relHouse(sun.house, p.house) === 2);
    const twelfthFromSun = fiveNonLuminary.filter(p => relHouse(sun.house, p.house) === 12);
    if (secondFromSun.length > 0 && twelfthFromSun.length > 0) {
      yogas.push({
        id: "ubhayachari",
        name: "उभयचारी सूर्य योग",
        category: 'Chandra-Surya',
        categoryHindi: 'सूर्य योग',
        present: true,
        strength: 'प्रबल',
        involvedPlanets: ["Sun", ...secondFromSun.map(p => p.name), ...twelfthFromSun.map(p => p.name)],
        involvedHouses: [sun.house, secondFromSun[0].house, twelfthFromSun[0].house],
        formationReason: `सूर्य (${sun.house}वें भाव) के आगे (2रे) में ${secondFromSun.map(p => pHi(p.name)).join(", ")} व पीछे (12वें) में ${twelfthFromSun.map(p => pHi(p.name)).join(", ")} स्थित हैं।`,
        detailedEffect: "उभयचारी योग राजसी आत्मविश्वास, प्रखर वक्तृत्व, संतुलित निर्णय क्षमता और समाज व प्रशासन में विशेष मान-सम्मान दिलाता है।"
      });
    } else if (secondFromSun.length > 0) {
      yogas.push({
        id: "vesi",
        name: "वेशि सूर्य योग",
        category: 'Chandra-Surya',
        categoryHindi: 'सूर्य योग',
        present: true,
        strength: 'मध्यम',
        involvedPlanets: ["Sun", ...secondFromSun.map(p => p.name)],
        involvedHouses: [sun.house, secondFromSun[0].house],
        formationReason: `सूर्य (${sun.house}वें भाव) से द्वितीय भाव (${secondFromSun[0].house}वें भाव) में ${secondFromSun.map(p => pHi(p.name)).join(", ")} स्थित हैं।`,
        detailedEffect: "वेशि योग सत्यनिष्ठा, संतुलित दृष्टिकोण, परिश्रमी स्वभाव और जीवन में स्थिर उन्नति प्रदान करता है।"
      });
    } else if (twelfthFromSun.length > 0) {
      yogas.push({
        id: "vasi",
        name: "वाशि सूर्य योग",
        category: 'Chandra-Surya',
        categoryHindi: 'सूर्य योग',
        present: true,
        strength: 'मध्यम',
        involvedPlanets: ["Sun", ...twelfthFromSun.map(p => p.name)],
        involvedHouses: [sun.house, twelfthFromSun[0].house],
        formationReason: `सूर्य (${sun.house}वें भाव) से द्वादश भाव (${twelfthFromSun[0].house}वें भाव) में ${twelfthFromSun.map(p => pHi(p.name)).join(", ")} स्थित हैं।`,
        detailedEffect: "वाशि योग जातक को गुणवान, उदार, कला-विद्या प्रेमी, बुद्धिमान और दूरदृष्टि से युक्त बनाता है।"
      });
    }
  }

  // 10. Lakshmi Narayana, Amala, Saraswati & Neechabhanga Rajayoga
  if (mercury && venus && areSameHouse(mercury, venus)) {
    yogas.push({
      id: "lakshmi-narayana",
      name: "लक्ष्मी-नारायण योग",
      category: 'Dhana',
      categoryHindi: 'शुभ धन-बुद्धि योग',
      present: true,
      strength: [1, 2, 4, 5, 7, 9, 10, 11].includes(mercury.house) ? 'प्रबल' : 'मध्यम',
      involvedPlanets: ["Mercury", "Venus"],
      involvedHouses: [mercury.house],
      formationReason: `बुध और शुक्र दोनों एक साथ ${mercury.house}वें भाव (${getSignHi(mercury)} राशि) में युति कर रहे हैं।`,
      detailedEffect: "लक्ष्मी-नारायण योग तीव्र व्यवसायिक बुद्धि, कलात्मक प्रतिभा, वाणी का आकर्षण, सुखी संबंध और निरंतर आर्थिक समृद्धि प्रदान करता है।"
    });
  }

  // Amala Yoga (Pure benefic in 10th from Lagna or Moon)
  const tenthOccupantsLagna = planets.filter(p => p.name !== "Ascendant" && p.house === 10);
  const amalaLagna = tenthOccupantsLagna.length > 0 && tenthOccupantsLagna.every(p => ["Jupiter", "Venus", "Mercury"].includes(p.name));
  if (amalaLagna) {
    yogas.push({
      id: "amala",
      name: "अमला कीर्ति योग",
      category: 'Special',
      categoryHindi: 'कीर्ति एवं चरित्र योग',
      present: true,
      strength: 'प्रबल',
      involvedPlanets: tenthOccupantsLagna.map(p => p.name),
      involvedHouses: [10],
      formationReason: `दशम (कर्म) भाव में केवल शुभ ग्रह (${tenthOccupantsLagna.map(p => pHi(p.name)).join(", ")}) स्थित हैं।`,
      detailedEffect: "अमला योग जातक को निष्कलंक चरित्र, दान-पुण्य की भावना, परोपकार, श्रेष्ठ प्रतिष्ठा और स्थायी व्यावसायिक सफलता प्रदान करता है।"
    });
  }

  // Neechabhanga Rajayoga
  const debilitations: Record<string, { debSign: number; exaltSign: number; debLord: string; exaltPlanet: string }> = {
    Sun: { debSign: 6, exaltSign: 0, debLord: "Venus", exaltPlanet: "Saturn" },
    Moon: { debSign: 7, exaltSign: 1, debLord: "Mars", exaltPlanet: "" },
    Mars: { debSign: 3, exaltSign: 9, debLord: "Moon", exaltPlanet: "Jupiter" },
    Mercury: { debSign: 11, exaltSign: 5, debLord: "Jupiter", exaltPlanet: "Venus" },
    Jupiter: { debSign: 9, exaltSign: 3, debLord: "Saturn", exaltPlanet: "Mars" },
    Venus: { debSign: 5, exaltSign: 11, debLord: "Mercury", exaltPlanet: "Mercury" },
    Saturn: { debSign: 0, exaltSign: 6, debLord: "Mars", exaltPlanet: "Sun" }
  };

  sevenClassic.forEach(p => {
    const dInfo = debilitations[p.name];
    const sIdx = getSignIdx(p);
    if (!dInfo || sIdx !== dInfo.debSign) return;
    const debLordP = getP(dInfo.debLord);
    const exaltP = dInfo.exaltPlanet ? getP(dInfo.exaltPlanet) : undefined;
    const cancelReasons: string[] = [];
    if (debLordP && (isKendra(debLordP.house) || (moon && isKendra(relHouse(moon.house, debLordP.house))))) {
      cancelReasons.push(`नीच राशि स्वामी ${pHi(debLordP.name)} केंद्र (${debLordP.house}वें भाव) में स्थित हैं`);
    }
    if (exaltP && (isKendra(exaltP.house) || areSameHouse(p, exaltP) || (moon && isKendra(relHouse(moon.house, exaltP.house))))) {
      cancelReasons.push(`उच्च होने वाले ग्रह ${pHi(exaltP.name)} केंद्र/युति (${exaltP.house}वें भाव) में स्थित हैं`);
    }
    if (cancelReasons.length > 0) {
      yogas.push({
        id: `neechabhanga-${p.name}`,
        name: `नीचभंग राजयोग (${pHi(p.name)})`,
        category: 'Rajayoga',
        categoryHindi: 'नीचभंग राजयोग',
        present: true,
        strength: 'प्रबल',
        involvedPlanets: [p.name],
        involvedHouses: [p.house],
        formationReason: `${pHi(p.name)} ${p.house}वें भाव (${getSignHi(p)}) में नीचस्थ होकर भी ${cancelReasons.join(" एवं ")}, जिससे नीचत्व भंग होकर राजयोग बन गया है।`,
        detailedEffect: "नीचभंग राजयोग जीवन के आरंभिक संघर्षों को विशाल सफलता में बदल देता है। जातक कठिनाइयों से तपकर उच्च पद, सम्मान और स्थायी उपलब्धियाँ प्राप्त करता है।"
      });
    }
  });

  // 11. Special / Challenging Yogas requiring mindfulness & remedies (Guru-Chandal, Angarak, Vish, Grahan)
  if (jupiter && ((rahu && areSameHouse(jupiter, rahu)) || (ketu && areSameHouse(jupiter, ketu)))) {
    const nodeName = rahu && areSameHouse(jupiter, rahu) ? "राहु" : "केतु";
    yogas.push({
      id: "guru-chandal",
      name: `गुरु-चांडाल योग (बृहस्पति + ${nodeName})`,
      category: 'Challenging',
      categoryHindi: 'संयोग / सावधानी योग',
      present: true,
      strength: 'मध्यम',
      involvedPlanets: ["Jupiter", nodeName === "राहु" ? "Rahu" : "Ketu"],
      involvedHouses: [jupiter.house],
      formationReason: `देवगुरु बृहस्पति और ${nodeName} दोनों एक साथ ${jupiter.house}वें भाव (${getSignHi(jupiter)}) में युति कर रहे हैं।`,
      detailedEffect: "यह योग पारंपरिक सोच से हटकर अपारंपरिक/तकनीकी या शोध क्षेत्रों में गहरी क्षमता देता है, परंतु गलत संगति, भ्रम या बड़े निर्णयों में जल्दबाजी से बचना चाहिए। (उपाय: गुरुजनों का सम्मान, गुरुवार को हल्दी/चने की दाल दान व विष्णु सहस्रनाम पाठ लाभकारी है।)"
    });
  }

  if (mars && ((rahu && areSameHouse(mars, rahu)) || (ketu && areSameHouse(mars, ketu)))) {
    const nodeName = rahu && areSameHouse(mars, rahu) ? "राहु" : "केतु";
    yogas.push({
      id: "angarak",
      name: `अंगारक योग (मंगल + ${nodeName})`,
      category: 'Challenging',
      categoryHindi: 'संयोग / सावधानी योग',
      present: true,
      strength: 'मध्यम',
      involvedPlanets: ["Mars", nodeName === "राहु" ? "Rahu" : "Ketu"],
      involvedHouses: [mars.house],
      formationReason: `मंगल और ${nodeName} एक साथ ${mars.house}वें भाव (${getSignHi(mars)}) में स्थित हैं।`,
      detailedEffect: "यह योग अत्यधिक ऊर्जा, तकनीकी साहस व महत्वाकांक्षा देता है, किंतु आवेश, क्रोध और अनावश्यक विवादों से बचना आवश्यक होता है। (उपाय: नियमित हनुमान चालीसा पाठ व मंगलवार को मीठा/मसूर दान करें।)"
    });
  }

  if (moon && saturn && areSameHouse(moon, saturn)) {
    yogas.push({
      id: "vish-yoga",
      name: "शनि-चंद्र (विष) योग",
      category: 'Challenging',
      categoryHindi: 'मानसिक संयोग योग',
      present: true,
      strength: 'मध्यम',
      involvedPlanets: ["Moon", "Saturn"],
      involvedHouses: [moon.house],
      formationReason: `मन के कारक चंद्रमा और कर्मकारक शनि एक साथ ${moon.house}वें भाव (${getSignHi(moon)}) में युति कर रहे हैं।`,
      detailedEffect: "यह युति गहन चिंतन, एकाग्रता व संवेदनशीलता देती है, परंतु अनावश्यक चिंता या मानसिक दबाव से बचने के लिए ध्यान-प्राणायाम आवश्यक है। (उपाय: सोमवार को शिवलिंग पर जल/दूध अर्पित करें एवं 'ॐ नमः शिवाय' का जप करें।)"
    });
  }

  if ((sun && ((rahu && areSameHouse(sun, rahu)) || (ketu && areSameHouse(sun, ketu)))) ||
      (moon && ((rahu && areSameHouse(moon, rahu)) || (ketu && areSameHouse(moon, ketu))))) {
    const affected: string[] = [];
    const houses: number[] = [];
    if (sun && ((rahu && areSameHouse(sun, rahu)) || (ketu && areSameHouse(sun, ketu)))) {
      affected.push(`सूर्य-${rahu && areSameHouse(sun, rahu) ? "राहु" : "केतु"} (${sun.house}वें भाव)`);
      houses.push(sun.house);
    }
    if (moon && ((rahu && areSameHouse(moon, rahu)) || (ketu && areSameHouse(moon, ketu)))) {
      affected.push(`चंद्र-${rahu && areSameHouse(moon, rahu) ? "राहु" : "केतु"} (${moon.house}वें भाव)`);
      houses.push(moon.house);
    }
    yogas.push({
      id: "grahan-yoga",
      name: "ग्रहण योग (छाया ग्रह युति)",
      category: 'Challenging',
      categoryHindi: 'संयोग / सावधानी योग',
      present: true,
      strength: 'मध्यम',
      involvedPlanets: ["Sun", "Moon", "Rahu", "Ketu"],
      involvedHouses: Array.from(new Set(houses)),
      formationReason: `आपकी कुंडली में ${affected.join(" एवं ")} की युति बन रही है।`,
      detailedEffect: "यह संयोग गहन कल्पनाशक्ति व गुप्त विद्याओं में रुचि जगाता है, परंतु आत्मविश्वास व मानसिक स्पष्टता बनाए रखने के लिए नियमित सूर्य अर्घ्य व भगवान शिव की आराधना अत्यंत लाभदायक रहती है।"
    });
  }

  // Sort: active positive/special yogas first, then active challenging, then absent reference yogas
  const orderWeight = (y: KundaliYogaItem) => {
    if (!y.present) return 3;
    if (y.category === 'Challenging') return 2;
    return 1;
  };
  return yogas.sort((a, b) => orderWeight(a) - orderWeight(b));
}


