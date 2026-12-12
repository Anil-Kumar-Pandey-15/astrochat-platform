import React, { useState, useEffect } from 'react';
import PageLayout from '@/components/PageLayout';
import { useTranslation } from '@/hooks/useTranslation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Sun, Moon, Clock, Award, Compass, ShieldAlert, BookOpen, CalendarCheck, MapPin, LocateFixed, Search, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { Input } from '@/components/ui/input';
import { 
  getFullPanchang, 
  calculateSunriseSunset, 
  calculateDivamaanRatrimaan, 
  calculateMahamuhurats, 
  calculateHora, 
  calculateChoghadiya, 
  generateSankalpaMantra,
  formatMinutesTo12HourTime,
  PanchangData,
  PanchangSystem,
  FestivalCategory,
  getDynamicFestivalsForMonth,
  getDynamicMuhuratsForMonth
} from '@/lib/astroEngine';
import { toast } from 'sonner';

import { INDIAN_CITIES, ALL_CITIES, INDIAN_LOCALITIES, City, searchIndiaPlacesRemote } from '@/data/citiesData';

const DEFAULT_CITY: City = INDIAN_CITIES.find(c => c.name === "Patna") || {
  name: "Patna",
  state: "Bihar",
  lat: 25.5941,
  lng: 85.1376
};

const MIN_SUPPORTED_YEAR = -50000;
const MAX_SUPPORTED_YEAR = 50000;

const MONTH_LABELS_HI = [
  'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
];

const formatLocalDateISO = (d: Date) => {
  const y = d.getFullYear();
  const yStr = y < 0 ? `-${String(Math.abs(y)).padStart(4, '0')}` : String(y).padStart(4, '0');
  return `${yStr}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const parseLocalDateISO = (dateStr: string): Date | null => {
  const match = /^(-?\d+)-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(y) || y < MIN_SUPPORTED_YEAR || y > MAX_SUPPORTED_YEAR || m < 1 || m > 12 || day < 1 || day > 31) {
    return null;
  }
  const dt = new Date(0);
  dt.setFullYear(y, m - 1, day);
  dt.setHours(12, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== day) {
    return null;
  }
  return dt;
};

const PanchangPage = () => {
  const { t, language } = useTranslation();
  const [selectedDate, setSelectedDate] = useState<string>(() => formatLocalDateISO(new Date()));
  const [yearInput, setYearInput] = useState<string>(() => String(new Date().getFullYear()));
  const [selectedCityObj, setSelectedCityObj] = useState<City>(DEFAULT_CITY);
  const [citySearch, setCitySearch] = useState(`${DEFAULT_CITY.name}, ${DEFAULT_CITY.state}`);
  const [isEditingCity, setIsEditingCity] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [remoteCities, setRemoteCities] = useState<City[]>([]);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);
  const [isLocatingGPS, setIsLocatingGPS] = useState(false);
  const [panchangSystem, setPanchangSystem] = useState<PanchangSystem>('surya_siddhanta');
  
  const [panchang, setPanchang] = useState<PanchangData | null>(null);
  const [muhurats, setMuhurats] = useState<any[]>([]);
  const [horas, setHoras] = useState<any[]>([]);
  const [choghadiya, setChoghadiya] = useState<any[]>([]);
  const [sankalpa, setSankalpa] = useState<string>('');

  const [abhijitTime, setAbhijitTime] = useState<string>('');
  const [rahuTime, setRahuTime] = useState<string>('');
  const [yamaTime, setYamaTime] = useState<string>('');
  const [gulikaTime, setGulikaTime] = useState<string>('');
  const [isWednesday, setIsWednesday] = useState<boolean>(false);
  const [liveTime, setLiveTime] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('panchang');
  const [festivalFilter, setFestivalFilter] = useState<'all' | FestivalCategory>('all');
  const [festivalScope, setFestivalScope] = useState<'month' | 'year'>('month');
  const [festivalSearch, setFestivalSearch] = useState<string>('');

  const isToday = (dateStr: string) => {
    return dateStr === formatLocalDateISO(new Date());
  };

  // Filtered built-in cities + localities (Indian cities prioritized; includes sub-places when searching)
  const localMatches = React.useMemo(() => {
    const q = isEditingCity ? citySearch.trim().toLowerCase() : '';
    if (!q) return INDIAN_CITIES;
    const pool = [...ALL_CITIES, ...INDIAN_LOCALITIES];
    return pool.filter(city =>
      city.name.toLowerCase().includes(q) ||
      city.state.toLowerCase().includes(q)
    );
  }, [citySearch, isEditingCity]);

  // Live India-wide sub-place & locality geocoding (any mohalla, colony, town, village, PIN code)
  useEffect(() => {
    if (!isEditingCity) {
      setRemoteCities([]);
      return;
    }
    const q = citySearch.trim();
    if (q.length < 2) {
      setRemoteCities([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingRemote(true);
      try {
        const mapped = await searchIndiaPlacesRemote(q, controller.signal);
        setRemoteCities(mapped);
      } catch {
        // Ignore abort / offline fallback
      } finally {
        setIsSearchingRemote(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [citySearch, isEditingCity]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error(language === 'en' ? 'Geolocation not supported' : 'ब्राउज़र लोकेशन उपलब्ध नहीं है');
      return;
    }
    setIsLocatingGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        let cityName = 'Current Location';
        let stateName = 'India';
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            cityName = addr.city || addr.town || addr.village || addr.state_district || cityName;
            stateName = addr.state || stateName;
          }
        } catch {
          // Keep fallback coordinates label
        }
        const customCity: City = { name: cityName, state: stateName, lat, lng };
        setSelectedCityObj(customCity);
        setCitySearch(`${customCity.name}, ${customCity.state}`);
        setIsEditingCity(false);
        setShowCityDropdown(false);
        setIsLocatingGPS(false);
        toast.success(language === 'en' ? `Location set to ${cityName}` : `स्थान सेट: ${cityName}, ${stateName}`);
      },
      () => {
        setIsLocatingGPS(false);
        toast.error(language === 'en' ? 'Could not access GPS location' : 'लोकेशन प्राप्त नहीं हो सकी');
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    const parsedDate = parseLocalDateISO(selectedDate);
    if (!parsedDate) return;

    const isTodayVal = isToday(selectedDate);

    const runCalculation = () => {
      const cityObj = selectedCityObj;
      const now = new Date();

      if (isTodayVal) {
        setLiveTime(now.toLocaleTimeString(language === 'en' ? 'en-US' : 'hi-IN'));
      } else {
        setLiveTime('');
      }

      const dateObj = isTodayVal ? now : parsedDate;
      const dayOfWeek = dateObj.getDay();
      setIsWednesday(dayOfWeek === 3);

      // Calculate Panchang
      const pData = getFullPanchang(dateObj, cityObj.lat, cityObj.lng, panchangSystem);
      setPanchang(pData);

      // Calculate solar raw times for Muhurat splits
      const solarTimes = calculateSunriseSunset(dateObj, cityObj.lat, cityObj.lng);

      // Calculate 30 Muhurats
      const mData = calculateMahamuhurats(solarTimes.sunriseRaw, solarTimes.sunsetRaw);
      setMuhurats(mData);

      // Calculate Hora
      const hData = calculateHora(solarTimes.sunriseRaw, dayOfWeek);
      setHoras(hData);

      // Calculate Choghadiya
      const cData = calculateChoghadiya(solarTimes.sunriseRaw, solarTimes.sunsetRaw, dayOfWeek);
      setChoghadiya(cData);

      // Sankalpa
      const sMantra = generateSankalpaMantra(dateObj, `${cityObj.name} (${cityObj.state})`, pData);
      setSankalpa(sMantra);

      // Dynamic calculations for Abhijit, Rahu, Yamaganda, Gulika based on Sunrise-Sunset
      const dayLength = solarTimes.sunsetRaw - solarTimes.sunriseRaw;
      const dayPart = dayLength / 8;

      // Abhijit (8th Muhurat of 15 day divisions)
      const abhijitStart = solarTimes.sunriseRaw + 7 * (dayLength / 15);
      const abhijitEnd = solarTimes.sunriseRaw + 8 * (dayLength / 15);
      setAbhijitTime(`${formatMinutesTo12HourTime(abhijitStart)} - ${formatMinutesTo12HourTime(abhijitEnd)}`);

      // Rahu Kaal
      const rahuOctants = [7, 1, 6, 4, 5, 3, 2];
      const rahuStart = solarTimes.sunriseRaw + rahuOctants[dayOfWeek] * dayPart;
      setRahuTime(`${formatMinutesTo12HourTime(rahuStart)} - ${formatMinutesTo12HourTime(rahuStart + dayPart)}`);

      // Yamaganda
      const yamaOctants = [4, 3, 2, 1, 0, 6, 5];
      const yamaStart = solarTimes.sunriseRaw + yamaOctants[dayOfWeek] * dayPart;
      setYamaTime(`${formatMinutesTo12HourTime(yamaStart)} - ${formatMinutesTo12HourTime(yamaStart + dayPart)}`);

      // Gulika
      const gulikaOctants = [6, 5, 4, 3, 2, 1, 0];
      const gulikaStart = solarTimes.sunriseRaw + gulikaOctants[dayOfWeek] * dayPart;
      setGulikaTime(`${formatMinutesTo12HourTime(gulikaStart)} - ${formatMinutesTo12HourTime(gulikaStart + dayPart)}`);
    };

    runCalculation();

    const clockInterval = isTodayVal
      ? setInterval(() => {
          setLiveTime(new Date().toLocaleTimeString(language === 'en' ? 'en-US' : 'hi-IN'));
        }, 1000)
      : null;

    const panchangInterval = isTodayVal
      ? setInterval(runCalculation, 30000)
      : null;

    return () => {
      if (clockInterval) clearInterval(clockInterval);
      if (panchangInterval) clearInterval(panchangInterval);
    };
  }, [selectedDate, selectedCityObj, panchangSystem, language]);

  const parsedSelected = React.useMemo(() => parseLocalDateISO(selectedDate) || new Date(), [selectedDate]);
  const activeYear = parsedSelected.getFullYear();
  const activeMonth = parsedSelected.getMonth();

  const applyDateParts = (newYear: number, newMonth: number, newDay: number) => {
    const clampedYear = Math.max(MIN_SUPPORTED_YEAR, Math.min(MAX_SUPPORTED_YEAR, Math.floor(newYear)));
    setYearInput(String(clampedYear));
    const maxDay = new Date(0);
    maxDay.setUTCFullYear(clampedYear, newMonth + 1, 0);
    const safeDay = Math.max(1, Math.min(newDay, maxDay.getUTCDate()));
    const nextDt = new Date(0);
    nextDt.setFullYear(clampedYear, newMonth, safeDay);
    nextDt.setHours(12, 0, 0, 0);
    setSelectedDate(formatLocalDateISO(nextDt));
  };

  const applyYearChange = (newYear: number) => {
    applyDateParts(newYear, activeMonth, parsedSelected.getDate());
  };

  // Dynamic Festivals & Muhurats calculated for ANY selected year and month (or full 12 months)
  const dynamicFestivals = React.useMemo(
    () => getDynamicFestivalsForMonth(activeYear, activeMonth, selectedCityObj.lat, selectedCityObj.lng, panchangSystem),
    [activeYear, activeMonth, selectedCityObj.lat, selectedCityObj.lng, panchangSystem]
  );

  const yearlyFestivals = React.useMemo(() => {
    if (festivalScope !== 'year') return [];
    const all: typeof dynamicFestivals = [];
    for (let m = 0; m < 12; m++) {
      all.push(...getDynamicFestivalsForMonth(activeYear, m, selectedCityObj.lat, selectedCityObj.lng, panchangSystem));
    }
    return all;
  }, [festivalScope, activeYear, selectedCityObj.lat, selectedCityObj.lng, panchangSystem]);

  const scopedFestivals = festivalScope === 'year' ? yearlyFestivals : dynamicFestivals;

  const filteredFestivals = React.useMemo(() => {
    const q = festivalSearch.trim().toLowerCase();
    return scopedFestivals.filter(f => {
      if (festivalFilter !== 'all' && f.category !== festivalFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.hinduDate.toLowerCase().includes(q) ||
        f.date.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q) ||
        (f.doshStatus || '').toLowerCase().includes(q)
      );
    });
  }, [scopedFestivals, festivalFilter, festivalSearch]);

  const todayMatchedFestivals = React.useMemo(
    () => dynamicFestivals.filter(f => f.dayNum === parsedSelected.getDate()),
    [dynamicFestivals, parsedSelected]
  );

  const dynamicMuhurats = React.useMemo(
    () => getDynamicMuhuratsForMonth(activeYear, activeMonth, selectedCityObj.lat, selectedCityObj.lng, panchangSystem),
    [activeYear, activeMonth, selectedCityObj.lat, selectedCityObj.lng, panchangSystem]
  );


  return (
    <PageLayout>
      <div className="container mx-auto py-8 px-4 max-w-5xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-400">
            {language === 'en' ? 'Daily Panchang & Muhurat Hub' : 'दैनिक हिन्दू पंचांग एवं शुभ मुहूर्त'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {language === 'en' ? 'Real-time calculations for Sunrise, Sunset, Tithi, Nakshatra, Hora and Choghadiya' : 'त्रिकोणमितीय गणित पर आधारित सूर्योदय, सूर्यास्त, तिथि, नक्षत्र, होरा और चौघड़िया गणना'}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-8 bg-purple-950/15 p-4 rounded-xl border border-purple-900/20">
          <div className="flex flex-wrap gap-4 items-center justify-center sm:justify-start">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider">
                {language === 'en' ? 'Date' : 'तिथि चुनें'}:
              </span>
              {activeYear >= 1 && activeYear <= 9999 ? (
                <Input 
                  type="date"
                  min="0001-01-01"
                  max="9999-12-31"
                  value={selectedDate} 
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedDate(val);
                    const p = parseLocalDateISO(val);
                    if (p) setYearInput(String(p.getFullYear()));
                  }}
                  className="bg-black/35 border-purple-900/40 text-sm max-w-[165px]"
                />
              ) : (
                <div className="flex items-center gap-1.5">
                  <Select
                    value={String(parsedSelected.getDate())}
                    onValueChange={(v) => applyDateParts(activeYear, activeMonth, Number(v))}
                  >
                    <SelectTrigger className="bg-black/35 border-purple-900/40 text-xs h-9 w-[66px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: (() => { const d = new Date(0); d.setUTCFullYear(activeYear, activeMonth + 1, 0); return d.getUTCDate(); })() }, (_, i) => i + 1).map(dayNum => (
                        <SelectItem key={dayNum} value={String(dayNum)}>{dayNum}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(activeMonth)}
                    onValueChange={(v) => applyDateParts(activeYear, Number(v), parsedSelected.getDate())}
                  >
                    <SelectTrigger className="bg-black/35 border-purple-900/40 text-xs h-9 w-[104px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MONTH_LABELS_HI.map((mLabel, mIdx) => (
                        <SelectItem key={mIdx} value={String(mIdx)}>{mLabel}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="flex items-center gap-1 bg-black/35 border border-purple-900/40 rounded-md px-1.5 py-0.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => applyYearChange(activeYear - 1000)}
                  title={language === 'en' ? '1000 Years Back' : '1000 वर्ष पहले'}
                  className="px-1.5 py-0.5 text-[11px] text-purple-300 hover:bg-purple-900/40 rounded"
                >
                  -1000Y
                </button>
                <button
                  type="button"
                  onClick={() => applyYearChange(activeYear - 1)}
                  title={language === 'en' ? 'Previous Year' : 'पिछला वर्ष'}
                  className="px-1.5 py-0.5 text-[11px] text-purple-300 hover:bg-purple-900/40 rounded"
                >
                  -1Y
                </button>
                <Input
                  type="number"
                  min={MIN_SUPPORTED_YEAR}
                  max={MAX_SUPPORTED_YEAR}
                  value={yearInput}
                  onChange={(e) => {
                    const v = e.target.value;
                    setYearInput(v);
                    if (v === '' || v === '-') return;
                    const n = Number(v);
                    if (Number.isInteger(n) && n >= MIN_SUPPORTED_YEAR && n <= MAX_SUPPORTED_YEAR) {
                      const maxDay = new Date(0);
                      maxDay.setUTCFullYear(n, activeMonth + 1, 0);
                      const safeDay = Math.min(parsedSelected.getDate(), maxDay.getUTCDate());
                      const nextDt = new Date(0);
                      nextDt.setFullYear(n, activeMonth, safeDay);
                      nextDt.setHours(12, 0, 0, 0);
                      setSelectedDate(formatLocalDateISO(nextDt));
                    }
                  }}
                  aria-label="Year"
                  placeholder="Year"
                  className="bg-transparent border-0 text-center text-xs font-mono w-[72px] h-6 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-amber-300"
                />
                <button
                  type="button"
                  onClick={() => applyYearChange(activeYear + 1)}
                  title={language === 'en' ? 'Next Year' : 'अगला वर्ष'}
                  className="px-1.5 py-0.5 text-[11px] text-purple-300 hover:bg-purple-900/40 rounded"
                >
                  +1Y
                </button>
                <button
                  type="button"
                  onClick={() => applyYearChange(activeYear + 5000)}
                  title={language === 'en' ? '5000 Years Later' : '5000 वर्ष बाद'}
                  className="px-1.5 py-0.5 text-[11px] text-purple-300 hover:bg-purple-900/40 rounded"
                >
                  +5000Y
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setSelectedDate(formatLocalDateISO(now));
                    setYearInput(String(now.getFullYear()));
                  }}
                  className="px-1.5 py-0.5 text-[10px] font-semibold bg-purple-700/40 text-purple-200 hover:bg-purple-700/60 rounded ml-0.5"
                >
                  {language === 'en' ? 'Today' : 'आज'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 relative z-50">
              <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider">
                {language === 'en' ? 'Location' : 'स्थान'}:
              </span>
              <div className="relative w-[230px]">
                <div className="flex items-center bg-black/35 border border-purple-900/40 rounded-md px-2 py-1">
                  <Search className="h-3.5 w-3.5 text-purple-400 mr-1.5 shrink-0" />
                  <Input 
                    type="text"
                    value={citySearch}
                    onChange={(e) => {
                      setIsEditingCity(true);
                      setCitySearch(e.target.value);
                      setShowCityDropdown(true);
                    }}
                    onFocus={() => {
                      setIsEditingCity(false);
                      setShowCityDropdown(true);
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setShowCityDropdown(false);
                        setIsEditingCity(false);
                        setCitySearch(`${selectedCityObj.name}, ${selectedCityObj.state}`);
                      }, 250);
                    }}
                    placeholder={language === 'en' ? "City, area, village or PIN..." : "शहर, मोहल्ला, कस्बा या गाँव खोजें..."}
                    className="bg-transparent border-0 outline-none p-0 text-xs w-full focus-visible:ring-0 focus-visible:ring-offset-0 h-6 text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    title={language === 'en' ? "Use current GPS location" : "वर्तमान GPS स्थान चुनें"}
                    className="ml-1 text-purple-400 hover:text-purple-200 p-1 rounded shrink-0"
                  >
                    {isLocatingGPS ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {showCityDropdown && (
                  <div className="absolute left-0 right-0 mt-1 bg-purple-950/95 border border-purple-900/60 rounded-md shadow-lg max-h-[240px] overflow-y-auto z-50 divide-y divide-purple-900/20">
                    {localMatches.map(city => (
                      <button
                        key={`${city.name}-${city.state}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSelectedCityObj(city);
                          setCitySearch(`${city.name}, ${city.state}`);
                          setIsEditingCity(false);
                          setShowCityDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-[11px] hover:bg-purple-900/40 transition-colors flex justify-between items-center ${
                          selectedCityObj.name === city.name && selectedCityObj.state === city.state
                            ? 'bg-purple-900/50 text-amber-300'
                            : 'text-slate-200'
                        }`}
                      >
                        <span className="font-medium">{city.name}</span>
                        <span className="text-[9px] text-purple-400 font-semibold">{city.state}</span>
                      </button>
                    ))}
                    {isSearchingRemote && (
                      <div className="p-2 text-[10px] text-purple-300 flex items-center justify-center gap-1.5">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        {language === 'en' ? 'Searching across India...' : 'भारत में स्थान खोज रहे हैं...'}
                      </div>
                    )}
                    {remoteCities.map((city, i) => (
                      <button
                        key={`remote-${city.name}-${i}`}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSelectedCityObj(city);
                          setCitySearch(`${city.name}, ${city.state}`);
                          setIsEditingCity(false);
                          setShowCityDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-[11px] hover:bg-purple-900/40 text-emerald-200 transition-colors flex justify-between items-center"
                      >
                        <span className="font-medium flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                          {city.name}
                        </span>
                        <span className="text-[9px] text-emerald-400 font-semibold">{city.state}</span>
                      </button>
                    ))}
                    {localMatches.length === 0 && !isSearchingRemote && remoteCities.length === 0 && (
                      <div className="p-2 text-[10px] text-muted-foreground text-center">
                        {language === 'en' ? "Type 3+ letters to search any Indian location" : "भारत के किसी भी शहर के लिए 3+ अक्षर लिखें"}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="flex items-center bg-black/40 border border-purple-900/40 rounded-lg p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPanchangSystem('surya_siddhanta')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  panchangSystem === 'surya_siddhanta'
                    ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {language === 'en' ? 'Traditional (Surya Siddhanta)' : 'पारम्परिक (सूर्य सिद्धान्त)'}
              </button>
              <button
                type="button"
                onClick={() => setPanchangSystem('drik')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  panchangSystem === 'drik'
                    ? 'bg-purple-600/35 text-purple-200 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {language === 'en' ? 'Drik Ganita (Lahiri)' : 'दृक् गणित (लाहिड़ी)'}
              </button>
            </div>
            <Badge variant="outline" className="border-purple-700/50 bg-purple-950/40 text-purple-200 text-xs py-1 px-2.5 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-amber-400" />
              {selectedCityObj.name}, {selectedCityObj.state} ({selectedCityObj.lat.toFixed(2)}°N, {selectedCityObj.lng.toFixed(2)}°E)
            </Badge>
            {liveTime && (
              <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-lg text-rose-400 font-mono text-xs sm:text-sm font-bold animate-pulse">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                LIVE: {liveTime}
              </div>
            )}
          </div>
        </div>

        {panchang && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-3 sm:grid-cols-6 w-full h-auto bg-purple-950/20 text-xs sm:text-sm gap-1 p-1">
              <TabsTrigger value="panchang">{language === 'en' ? 'Panchang' : 'मुख्य पंचांग'}</TabsTrigger>
              <TabsTrigger value="festivals" className="text-amber-300 data-[state=active]:text-amber-200">
                {language === 'en' ? 'Festivals & Vrats' : 'त्योहार व व्रत'}
              </TabsTrigger>
              <TabsTrigger value="muhurats">{language === 'en' ? 'Muhurats' : '30 मुहूर्त'}</TabsTrigger>
              <TabsTrigger value="choghadiya">{language === 'en' ? 'Choghadiya' : 'चौघड़िया'}</TabsTrigger>
              <TabsTrigger value="hora">{language === 'en' ? 'Hora' : 'होरा चक्र'}</TabsTrigger>
              <TabsTrigger value="muhuratFinder">{language === 'en' ? 'Finder' : 'मुहूर्त शोधक'}</TabsTrigger>
            </TabsList>

            {/* Panchang Tab */}
            <TabsContent value="panchang" className="mt-4 space-y-6">
              {/* Samvat, Masa, Paksha, Ayana, Ritu Header Banner */}
              <div className="bg-gradient-to-r from-amber-950/30 via-purple-950/30 to-indigo-950/30 border border-amber-800/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25">
                    विक्रम संवत् {panchang.vikramSamvat}
                  </Badge>
                  <Badge variant="outline" className="border-purple-700/40 text-purple-200">
                    शक संवत् {panchang.shakaSamvat}
                  </Badge>
                  <span className="font-bold text-amber-200">
                    {panchang.lunarMonth} मास • {panchang.paksha === 'Shukla' ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="bg-black/30 px-2.5 py-1 rounded border border-purple-900/30">
                    {panchang.ayan === 'Uttarayana' ? 'उत्तरायण' : 'दक्षिणायन'}
                  </span>
                  {panchang.gola && (
                    <span className="bg-black/30 px-2.5 py-1 rounded border border-purple-900/30">
                      {panchang.gola}
                    </span>
                  )}
                  {panchang.ritu && (
                    <span className="bg-black/30 px-2.5 py-1 rounded border border-purple-900/30">
                      {panchang.ritu} ऋतु
                    </span>
                  )}
                  {panchang.anandadiYoga && (
                    <span className="bg-black/30 px-2.5 py-1 rounded border border-purple-900/30 text-amber-300">
                      आनन्दादि योग: {panchang.anandadiYoga}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Sun & Moon Timings */}
                <Card className="bg-purple-950/5 border-purple-900/20 md:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-purple-300 text-base flex items-center gap-1.5">
                      <Sun className="h-5 w-5 text-amber-500" />
                      {language === 'en' ? 'Solar & Lunar Times' : 'सूर्य एवं मुहूर्त समय'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm pt-3">
                    <div className="flex justify-between items-center border-b border-purple-900/10 pb-2">
                      <span className="text-muted-foreground">{language === 'en' ? 'Sunrise' : 'सूर्योदय'}</span>
                      <span className="font-semibold text-amber-400">{panchang.sunrise}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-purple-900/10 pb-2">
                      <span className="text-muted-foreground">{language === 'en' ? 'Sunset' : 'सूर्यास्त'}</span>
                      <span className="font-semibold text-rose-400">{panchang.sunset}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-purple-900/10 pb-2">
                      <span className="text-muted-foreground">{language === 'en' ? 'Local Noon' : 'मध्याह्न दोपहर'}</span>
                      <span className="font-semibold text-purple-300">{panchang.localNoon}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-purple-900/10 pb-2">
                      <span className="text-muted-foreground">दिवामान / रात्रिमान</span>
                      <span className="font-medium text-slate-200 text-xs text-right">
                        {panchang.divamaan} <br /> {panchang.ratrimaan}
                      </span>
                    </div>
                    {panchang.brahmaMuhurta && (
                      <div className="flex justify-between items-center border-b border-purple-900/10 pb-2 text-xs">
                        <span className="text-muted-foreground">ब्रह्म मुहूर्त</span>
                        <span className="font-medium text-emerald-300">{panchang.brahmaMuhurta}</span>
                      </div>
                    )}
                    {panchang.godhuliMuhurta && (
                      <div className="flex justify-between items-center border-b border-purple-900/10 pb-2 text-xs">
                        <span className="text-muted-foreground">गोधूलि मुहूर्त</span>
                        <span className="font-medium text-amber-300">{panchang.godhuliMuhurta}</span>
                      </div>
                    )}
                    {panchang.spashtaSurya && (
                      <div className="flex justify-between items-center text-xs pt-0.5">
                        <span className="text-muted-foreground">औदयिक स्पष्ट सूर्य</span>
                        <span className="font-mono text-amber-200">{panchang.spashtaSurya}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Main 5 Limbs */}
                <Card className="bg-purple-950/5 border-purple-900/20 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-purple-300 text-base flex items-center gap-1.5">
                      <Compass className="h-5 w-5 text-purple-400" />
                      {language === 'en' ? '5 Limbs of Panchang' : 'पंचांग के पाँच अंग विवरण (उदयकालीन व परिवर्तन समय)'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 text-sm">
                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">तिथि (Tithi)</span>
                      <span className="font-medium text-slate-200">{panchang.tithi}</span>
                      {panchang.tithiEndTime ? (
                        <span className="text-xs text-amber-400 block mt-1">
                          {panchang.tithiEndTime} तक (तदुपरान्त {panchang.tithiNextName})
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400/70 block mt-1">पूर्ण दिन (अगले सूर्योदय तक)</span>
                      )}
                      {isToday(selectedDate) && panchang.currentTithi && panchang.currentTithi !== panchang.tithi && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                          • वर्तमान में: {panchang.currentTithi}
                        </span>
                      )}
                    </div>

                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">नक्षत्र (Nakshatra)</span>
                      <span className="font-medium text-slate-200">
                        {panchang.nakshatra} {panchang.nakshatraPada ? `(चरण ${panchang.nakshatraPada})` : ''} • {panchang.nakshatraLords}
                      </span>
                      {panchang.nakshatraEndTime ? (
                        <span className="text-xs text-amber-400 block mt-1">
                          {panchang.nakshatraEndTime} तक (तदुपरान्त {panchang.nakshatraNextName})
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400/70 block mt-1">पूर्ण दिन (अगले सूर्योदय तक)</span>
                      )}
                      {isToday(selectedDate) && panchang.currentNakshatra && panchang.currentNakshatra !== panchang.nakshatra && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                          • वर्तमान में: {panchang.currentNakshatra} (चरण {panchang.currentNakshatraPada})
                        </span>
                      )}
                    </div>

                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">योग (Yoga)</span>
                      <span className="font-medium text-slate-200">{panchang.yoga} योग</span>
                      {panchang.yogaEndTime ? (
                        <span className="text-xs text-amber-400 block mt-1">
                          {panchang.yogaEndTime} तक (तदुपरान्त {panchang.yogaNextName})
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400/70 block mt-1">पूर्ण दिन</span>
                      )}
                      {isToday(selectedDate) && panchang.currentYoga && panchang.currentYoga !== panchang.yoga && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                          • वर्तमान में: {panchang.currentYoga} योग
                        </span>
                      )}
                    </div>

                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">करण (Karana)</span>
                      <span className="font-medium text-slate-200">{panchang.karana}</span>
                      {panchang.karanaEndTime ? (
                        <span className="text-xs text-amber-400 block mt-1">
                          {panchang.karanaEndTime} तक → {panchang.karanaNextName}
                          {panchang.karanaSecondEndTime ? ` (${panchang.karanaSecondEndTime} तक → ${panchang.karanaThirdName})` : ''}
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400/70 block mt-1">पूर्ण दिन</span>
                      )}
                      {isToday(selectedDate) && panchang.currentKarana && panchang.currentKarana !== panchang.karana && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                          • वर्तमान में: {panchang.currentKarana}
                        </span>
                      )}
                    </div>

                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">वार एवं संवत्सर (Vaar & Masa)</span>
                      <span className="font-medium text-slate-200">{panchang.vaar}</span>
                      <span className="text-xs text-slate-400 block mt-1">
                        पूर्णिमान्त: {panchang.lunarMonth}
                        {panchang.lunarMonthAmanta && panchang.lunarMonthAmanta !== panchang.lunarMonth ? ` | अमान्त: ${panchang.lunarMonthAmanta}` : ''}
                      </span>
                    </div>

                    <div className="bg-purple-950/20 p-3 rounded-lg border border-purple-900/10">
                      <span className="text-xs text-purple-400 font-bold block mb-1">चंद्र / सूर्य राशि (Moon & Sun Rashi)</span>
                      <span className="font-medium text-slate-200">
                        सूर्योदय चंद्र: {panchang.rashiMoon} | सूर्य: {panchang.rashiSun}
                      </span>
                      {panchang.rashiMoonEndTime && (
                        <span className="text-xs text-amber-400 block mt-1">
                          {panchang.rashiMoonNext} राशि प्रवेश: {panchang.rashiMoonEndTime}
                        </span>
                      )}
                      {isToday(selectedDate) && panchang.currentRashiMoon && panchang.currentRashiMoon !== panchang.rashiMoon && (
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-1">
                          • वर्तमान चंद्र राशि: {panchang.currentRashiMoon}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sanskrit GPS Sankalpa lock */}
              <Card className="bg-purple-950/10 border-purple-900/30">
                <CardHeader className="pb-1">
                  <CardTitle className="text-xs font-semibold tracking-wider text-purple-400 uppercase">
                    {language === 'en' ? 'Sankalpa Mantra (Cosmic Coordinates Lock)' : 'वैदिक संकल्प मंत्र (ब्रह्माण्डीय दिशा ग्रिड)'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2 text-xs text-slate-400 leading-relaxed font-sans select-text">
                  {sankalpa}
                </CardContent>
              </Card>

              {/* Panchak, Gandmool & Bhadra warning flags */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`p-4 rounded-lg border flex items-center justify-between ${
                  panchang.panchak 
                    ? 'bg-rose-950/20 border-rose-900/30 text-rose-400' 
                    : 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400'
                }`}>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <div>
                      <span className="font-bold text-sm block">पंचक विचार (Panchak)</span>
                      <span className="text-xs text-slate-400">
                        {panchang.panchakInfo || (panchang.panchak ? "पंचक चालू है (वर्जित कार्य टालें)" : "पंचक दोष मुक्त समय है")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg border flex items-center justify-between ${
                  panchang.gandmool 
                    ? 'bg-rose-950/20 border-rose-900/30 text-rose-400' 
                    : 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400'
                }`}>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <div>
                      <span className="font-bold text-sm block">गंडमूल विचार (Gandmool)</span>
                      <span className="text-xs text-slate-400">
                        {panchang.gandmool ? "गंडमूल नक्षत्र चालू है (शांति पूजा आवश्यक)" : "गंडमूल दोष मुक्त समय है"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`p-4 rounded-lg border flex items-center justify-between ${
                  panchang.bhadraActive 
                    ? 'bg-amber-950/25 border-amber-800/40 text-amber-300' 
                    : 'bg-emerald-950/20 border-emerald-900/30 text-emerald-400'
                }`}>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <div>
                      <span className="font-bold text-sm block">भद्रा विचार (Bhadra / विष्टि)</span>
                      <span className="text-xs text-slate-400">
                        {panchang.bhadraInfo || "आज भद्रा नहीं है"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Selected Day / Month Festivals & Vrats Preview inside Main Panchang */}
              <Card className="bg-purple-950/10 border-amber-800/30">
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-amber-300 text-sm sm:text-base flex items-center gap-2">
                      <CalendarCheck className="h-4 w-4 text-amber-400" />
                      {language === 'en'
                        ? `${MONTH_LABELS_HI[activeMonth]} ${activeYear} — Festivals & Vrats`
                        : `${MONTH_LABELS_HI[activeMonth]} ${activeYear} के प्रमुख व्रत एवं त्योहार`}
                    </CardTitle>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveTab('festivals')}
                      className="h-7 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-950/40"
                    >
                      {language === 'en' ? 'View Full Year & Dosh Details →' : 'सभी त्योहार, पूरे साल व दोष विवरण देखें →'}
                    </Button>
                  </div>
                  {todayMatchedFestivals.length > 0 && (
                    <div className="mt-2 p-2.5 rounded-lg bg-amber-950/30 border border-amber-600/40 text-xs text-amber-200 flex flex-wrap items-center gap-2">
                      <span className="font-bold text-amber-300">आज का विशेष पर्व/व्रत:</span>
                      {todayMatchedFestivals.map((tf, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 bg-black/30 px-2 py-0.5 rounded border border-amber-700/30">
                          <span className="font-semibold text-white">{tf.name}</span>
                          <span className="text-[11px] text-emerald-300">({tf.doshStatus})</span>
                        </span>
                      ))}
                    </div>
                  )}
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs pt-2">
                  {dynamicFestivals.slice(0, 6).map((f, idx) => (
                    <div
                      key={`summary-${f.name}-${idx}`}
                      onClick={() => setActiveTab('festivals')}
                      className="cursor-pointer rounded-lg border border-purple-900/30 bg-black/25 hover:bg-purple-950/30 p-2.5 transition-colors flex flex-col gap-1"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-100 line-clamp-1">{f.name}</span>
                        <span className="text-[10px] font-mono text-amber-300 shrink-0">{f.dayNum} {MONTH_LABELS_HI[activeMonth]}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 line-clamp-1">{f.durationText || f.time}</span>
                      <span className={`text-[10px] font-medium ${f.hasDosh ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {f.doshStatus}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <p className="text-[11px] text-muted-foreground text-center pt-1">
                {panchangSystem === 'surya_siddhanta'
                  ? (language === 'en'
                      ? `Calculated using Traditional Surya Siddhanta (Kashi/Bihar Panchang tradition) with local Sunrise/Sunset for ${selectedCityObj.name}, ${selectedCityObj.state} in IST.`
                      : `गणना पद्धति: पारम्परिक सूर्य सिद्धान्त (काशी/बिहार पंचांग परंपरा) — स्थानीय सूर्योदय-सूर्यास्त ${selectedCityObj.name}, ${selectedCityObj.state} (IST) पर आधारित।`)
                  : (language === 'en'
                      ? `Calculated using Drik Ganita (Lahiri Chitrapaksha Ayanamsa) for ${selectedCityObj.name}, ${selectedCityObj.state} in IST.`
                      : `गणना पद्धति: दृक् गणित (लाहिड़ी चित्रापक्ष अयनांश) — ${selectedCityObj.name}, ${selectedCityObj.state} के सटीक अक्षांश-देशांतर व IST पर आधारित।`)}
              </p>
            </TabsContent>

            {/* Dedicated Festivals & Vrats Tab (Month + Full Year) */}
            <TabsContent value="festivals" className="mt-4">
              <Card className="bg-purple-950/5 border-purple-900/20">
                <CardHeader className="pb-3 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-amber-300 text-base flex items-center">
                        <CalendarCheck className="mr-2 text-amber-500 h-5 w-5" />
                        {festivalScope === 'year'
                          ? (language === 'en' ? `All Festivals & Vrats (${activeYear})` : `संपूर्ण वर्ष ${activeYear} के सभी व्रत, हिन्दू एवं भारतीय त्योहार`)
                          : (language === 'en' ? `Festivals & Vrats (${MONTH_LABELS_HI[activeMonth]} ${activeYear})` : `${MONTH_LABELS_HI[activeMonth]} ${activeYear} — व्रत, त्योहार, तिथि समय एवं दोष विवरण`)}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {language === 'en'
                          ? 'Every Ekadashi, Pradosh, Chaturthi, Panchami, Purnima, Amavasya & Major Festivals with exact start-end & Dosh rules'
                          : 'हर एकादशी, प्रदोष (त्रयोदशी), चतुर्थी, पंचमी, पूर्णिमा, अमावस्या व सभी हिन्दू/राष्ट्रीय त्योहार — कब हैं, कब से कब तक और किसमें दोष है किसमें नहीं'}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        type="button"
                        size="sm"
                        variant={festivalScope === 'month' ? 'default' : 'outline'}
                        onClick={() => setFestivalScope('month')}
                        className={`h-8 text-xs ${festivalScope === 'month' ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'border-purple-800/40 text-slate-300'}`}
                      >
                        इस माह ({MONTH_LABELS_HI[activeMonth]})
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={festivalScope === 'year' ? 'default' : 'outline'}
                        onClick={() => setFestivalScope('year')}
                        className={`h-8 text-xs ${festivalScope === 'year' ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'border-purple-800/40 text-slate-300'}`}
                      >
                        पूरा वर्ष ({activeYear} — 12 माह)
                      </Button>
                      <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-300 shrink-0">
                        {filteredFestivals.length} पर्व / व्रत
                      </Badge>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'all', label: 'सभी' },
                        { id: 'ekadashi', label: 'एकादशी' },
                        { id: 'pradosh', label: 'त्रयोदशी / प्रदोष' },
                        { id: 'chaturthi_panchami', label: 'चतुर्थी व पंचमी' },
                        { id: 'purnima_amavasya', label: 'पूर्णिमा व अमावस्या' },
                        { id: 'major', label: 'प्रमुख त्योहार' }
                      ] as const).map(tab => (
                        <Button
                          key={tab.id}
                          type="button"
                          size="sm"
                          variant={festivalFilter === tab.id ? 'default' : 'outline'}
                          onClick={() => setFestivalFilter(tab.id)}
                          className={`h-7 text-[11px] px-2.5 ${
                            festivalFilter === tab.id
                              ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-500'
                              : 'border-purple-800/40 text-slate-300 hover:bg-purple-950/40'
                          }`}
                        >
                          {tab.label}
                        </Button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-[240px]">
                      <Search className="h-3.5 w-3.5 text-purple-400 absolute left-2.5 top-2.5" />
                      <Input
                        type="text"
                        value={festivalSearch}
                        onChange={(e) => setFestivalSearch(e.target.value)}
                        placeholder="त्योहार खोजें (दिवाली, छठ, एकादशी...)"
                        className="pl-8 h-8 text-xs bg-black/35 border-purple-900/40 text-slate-100"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs max-h-[700px] overflow-y-auto">
                  {filteredFestivals.length === 0 ? (
                    <div className="py-8 text-center text-slate-400">
                      चयनित श्रेणी या खोज के लिए कोई व्रत/त्योहार नहीं मिला।
                    </div>
                  ) : (
                    filteredFestivals.map((f, idx) => (
                      <div
                        key={`tab-${f.name}-${f.date}-${idx}`}
                        className={`flex flex-col rounded-lg border p-3 gap-2 ${
                          f.hasDosh
                            ? 'bg-amber-950/15 border-amber-700/35'
                            : 'bg-purple-950/20 border-purple-900/25'
                        }`}
                      >
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-sm text-slate-100">{f.name}</span>
                            <span className="text-[11px] text-purple-300">{f.hinduDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-800/40 font-mono">
                              {f.date}
                            </span>
                            <Badge variant="cosmic" className="text-[10px] px-2 py-0.5">
                              {f.type}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] bg-black/20 rounded px-2.5 py-2 border border-purple-900/20">
                          <div>
                            <span className="text-slate-400">कब से कब तक: </span>
                            <span className="text-slate-200 font-medium">{f.durationText || f.time}</span>
                          </div>
                          {f.pujaWindow && (
                            <div>
                              <span className="text-slate-400">पूजन / पारण समय: </span>
                              <span className="text-emerald-300 font-medium">{f.pujaWindow}</span>
                            </div>
                          )}
                        </div>

                        <div className={`flex items-start gap-2 rounded px-2.5 py-1.5 text-[11px] ${
                          f.hasDosh
                            ? 'bg-amber-950/30 border border-amber-600/30 text-amber-200'
                            : 'bg-emerald-950/25 border border-emerald-700/25 text-emerald-200'
                        }`}>
                          {f.hasDosh ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className="font-semibold">
                              {f.doshStatus || (f.hasDosh ? 'दोष चेतावनी' : 'दोष रहित (शुद्ध)')}:
                            </span>{' '}
                            <span className="text-slate-300">{f.doshDetail}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Muhurats Tab */}
            <TabsContent value="muhurats" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Auspicious/Inauspicious Kaals summary */}
                <Card className="bg-purple-950/5 border-purple-900/20 md:col-span-1">
                  <CardHeader>
                    <CardTitle className="text-purple-300 text-sm flex items-center">
                      <Clock className="mr-2 text-purple-400" />
                      {language === 'en' ? 'Auspicious & Verboten Windows' : 'आज के शुभ-अशुभ काल खंड'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    <div className={`p-2.5 rounded border ${isWednesday ? 'bg-amber-950/30 border-amber-900/30' : 'bg-emerald-950/30 border-emerald-900/30'}`}>
                      <span className={`font-bold block mb-0.5 ${isWednesday ? 'text-amber-400' : 'text-emerald-400'}`}>अभिजीत मुहूर्त (Abhijit)</span>
                      <span className="text-slate-300 font-medium">{abhijitTime}</span>
                      <span className="text-[10px] text-muted-foreground block mt-1">
                        {isWednesday ? "आज बुधवार है — बुधवार को अभिजीत मुहूर्त वर्जित माना जाता है।" : "सर्वश्रेष्ठ मांगलिक मुहूर्त (बुधवार वर्जित)"}
                      </span>
                    </div>

                    <div className="p-2.5 rounded bg-rose-950/30 border border-rose-900/30">
                      <span className="font-bold text-rose-400 block mb-0.5">राहु काल (Rahu Kaal)</span>
                      <span className="text-slate-300 font-medium">{rahuTime}</span>
                      <span className="text-[10px] text-muted-foreground block mt-1">इस समय कोई नया व्यापार या शुभ कार्य न करें।</span>
                    </div>

                    <div className="p-2.5 rounded bg-purple-950/30 border border-purple-900/20">
                      <span className="font-bold text-purple-400 block mb-0.5">यमगंड काल (Yamaganda)</span>
                      <span className="text-slate-300 font-medium">{yamaTime}</span>
                    </div>

                    <div className="p-2.5 rounded bg-purple-950/30 border border-purple-900/20">
                      <span className="font-bold text-purple-400 block mb-0.5">गुलिक काल (Gulika)</span>
                      <span className="text-slate-300 font-medium">{gulikaTime}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* 30 Daily Muhurats Table */}
                <Card className="bg-purple-950/5 border-purple-900/20 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-purple-300 text-sm">
                      {language === 'en' ? '30 Daily Mahamuhurats (Day & Night)' : 'दिन और रात के 30 महा-मुहूर्त समय खंड'}
                    </CardTitle>
                    <CardDescription>
                      {language === 'en' ? 'Calculated based on actual Sunrise and Sunset duration divisions' : 'स्थानीय सूर्योदय-सूर्यास्त आधारित घटी-पल अनुपातिक मुहूर्त सूची'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-[400px] overflow-y-auto pt-2">
                    <div className="overflow-x-auto text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-purple-900/10 text-purple-200">
                          <tr>
                            <th className="p-2">क्र.</th>
                            <th className="p-2">मुहूर्त नाम</th>
                            <th className="p-2">समय खिड़की</th>
                            <th className="p-2">स्वभाव (Nature)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-900/10">
                          {muhurats.map((m, idx) => (
                            <tr key={idx} className="hover:bg-purple-900/5">
                              <td className="p-2 font-medium text-slate-300">{idx + 1}</td>
                              <td className="p-2 font-bold text-slate-200">{m.name}</td>
                              <td className="p-2 text-slate-300 font-mono">{m.time}</td>
                              <td className="p-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] ${
                                  m.isAuspicious 
                                    ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/30' 
                                    : 'bg-rose-950/20 text-rose-400 border border-rose-900/30'
                                }`}>
                                  {m.nature}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Choghadiya Tab */}
            <TabsContent value="choghadiya" className="mt-4">
              <Card className="bg-purple-950/5 border-purple-900/20">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center">
                    <Award className="mr-2 text-purple-400" />
                    {language === 'en' ? 'Day & Night Choghadiya Matrix' : 'दिन और रात का चौघड़िया समय चक्र'}
                  </CardTitle>
                  <CardDescription>
                    {language === 'en' ? '8 Day-time and 8 Night-time segments for instant auspicious timing' : 'यात्रा, व्यापार, और खरीदारी के लिए अमृत, शुभ, लाभ के चौघड़िया काल खंड'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-purple-900/10 text-purple-200">
                        <tr>
                          <th className="p-3 font-semibold">चौघड़िया (Name)</th>
                          <th className="p-3 font-semibold">समय (Time Window)</th>
                          <th className="p-3 font-semibold">स्वामी ग्रह (Ruler)</th>
                          <th className="p-3 font-semibold">गुण (Quality)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-900/10">
                        {choghadiya.map((c, idx) => (
                          <tr key={idx} className="hover:bg-purple-900/5">
                            <td className="p-3 font-bold text-slate-200">{c.name}</td>
                            <td className="p-3 font-mono text-slate-300">{c.time}</td>
                            <td className="p-3 text-slate-400">{c.ruler}</td>
                            <td className="p-3">
                              <span className={`px-2.5 py-0.5 rounded font-medium ${
                                ['Amrit', 'Shubh', 'Labh'].includes(c.quality)
                                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/30'
                                  : c.quality === 'Chal'
                                    ? 'bg-blue-950/30 text-blue-400 border border-blue-900/30'
                                    : 'bg-rose-950/30 text-rose-400 border border-rose-900/30'
                              }`}>
                                {c.quality}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Hora Tab */}
            <TabsContent value="hora" className="mt-4">
              <Card className="bg-purple-950/5 border-purple-900/20">
                <CardHeader>
                  <CardTitle className="text-purple-300 flex items-center">
                    <BookOpen className="mr-2 text-purple-400" />
                    {language === 'en' ? '24-Hour Planetary Hora Cycle' : '24 घंटे का होरा शास्त्र तालिका चक्र'}
                  </CardTitle>
                  <CardDescription>
                    {language === 'en' ? 'Chaldean planetary sequence starting from Sunrise of the weekday' : 'त्वरित कार्यों के लिए अनुकूल ग्रह होरा का चयन करें'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[400px] overflow-y-auto pt-2">
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-purple-900/10 text-purple-200">
                        <tr>
                          <th className="p-2">घंटा (Hora)</th>
                          <th className="p-2">समय (Time)</th>
                          <th className="p-2">रूलर (Ruler)</th>
                          <th className="p-2">शुभ कार्य हेतु अनुकूल (Good For)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-900/10">
                        {horas.map((h, idx) => (
                          <tr key={idx} className="hover:bg-purple-900/5">
                            <td className="p-2 font-medium text-slate-300">{h.hourNum}</td>
                            <td className="p-2 font-mono text-slate-300">{h.time}</td>
                            <td className="p-2 font-bold text-purple-300">{h.ruler}</td>
                            <td className="p-2 text-slate-300">{h.favorableActivities.join(", ")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Finder & Festivals Tab */}
            <TabsContent value="muhuratFinder" className="mt-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Dynamic Muhurat Finder */}
                <Card className="bg-purple-950/5 border-purple-900/20 lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="text-purple-300 text-sm flex items-center">
                      <CalendarCheck className="mr-2 text-purple-400" />
                      {language === 'en' ? `Muhurat Finder (${activeYear})` : `शुभ मुहूर्त शोधक (${activeYear})`}
                    </CardTitle>
                    <CardDescription>
                      {language === 'en'
                        ? 'Dynamically computed from Tithi, Nakshatra & Vaar for the selected month and year'
                        : 'चयनित वर्ष और माह के वास्तविक तिथि-नक्षत्र-वार के आधार पर गणन'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs">
                    {dynamicMuhurats.map((cat, idx) => (
                      <div key={idx} className="p-3 rounded bg-purple-950/20 border border-purple-900/10">
                        <span className="font-bold text-purple-300 block mb-1">{cat.title}</span>
                        <p className="text-amber-300 font-medium mb-1">{cat.dates}</p>
                        <p className="text-[11px] text-slate-400">{cat.detail}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Dynamic Festival Calendar */}
                <Card className="bg-purple-950/5 border-purple-900/20 lg:col-span-2">
                  <CardHeader className="pb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <CardTitle className="text-purple-300 text-sm flex items-center">
                          <CalendarCheck className="mr-2 text-amber-500" />
                          {language === 'en' ? `Festivals, Vrats & Dosh Status (${activeYear})` : `संपूर्ण व्रत, त्योहार, तिथि समय एवं दोष विवरण (${activeYear})`}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {language === 'en'
                            ? 'Exact start-to-end window, Puja/Parana time, and Bhadra/Viddha/Panchak dosh check'
                            : 'प्रत्येक एकादशी, प्रदोष, चतुर्थी, पंचमी, पूर्णिमा, अमावस्या व प्रमुख पर्व — कब से कब तक और दोष विचार'}
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="text-[11px] border-amber-500/30 text-amber-300 w-fit shrink-0">
                        {filteredFestivals.length} व्रत / पर्व
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {([
                        { id: 'all', label: 'सभी' },
                        { id: 'ekadashi', label: 'एकादशी' },
                        { id: 'pradosh', label: 'त्रयोदशी / प्रदोष' },
                        { id: 'chaturthi_panchami', label: 'चतुर्थी व पंचमी' },
                        { id: 'purnima_amavasya', label: 'पूर्णिमा व अमावस्या' },
                        { id: 'major', label: 'प्रमुख त्योहार' }
                      ] as const).map(tab => (
                        <Button
                          key={tab.id}
                          type="button"
                          size="sm"
                          variant={festivalFilter === tab.id ? 'default' : 'outline'}
                          onClick={() => setFestivalFilter(tab.id)}
                          className={`h-7 text-[11px] px-2.5 ${
                            festivalFilter === tab.id
                              ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-500'
                              : 'border-purple-800/40 text-slate-300 hover:bg-purple-950/40'
                          }`}
                        >
                          {tab.label}
                        </Button>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs max-h-[650px] overflow-y-auto">
                    {filteredFestivals.length === 0 ? (
                      <div className="py-8 text-center text-slate-400">
                        इस श्रेणी में चयनित माह के लिए कोई पर्व नहीं है।
                      </div>
                    ) : (
                      filteredFestivals.map((f, idx) => (
                        <div
                          key={`${f.name}-${f.dayNum}-${idx}`}
                          className={`flex flex-col rounded-lg border p-3 gap-2 ${
                            f.hasDosh
                              ? 'bg-amber-950/15 border-amber-700/35'
                              : 'bg-purple-950/20 border-purple-900/25'
                          }`}
                        >
                          <div className="flex flex-wrap justify-between items-start gap-2">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-sm text-slate-100">{f.name}</span>
                              <span className="text-[11px] text-purple-300">{f.hinduDate}</span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap justify-end">
                              <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/30 px-2 py-0.5 rounded border border-amber-800/40 font-mono">
                                {f.date}
                              </span>
                              <Badge variant="cosmic" className="text-[10px] px-2 py-0.5">
                                {f.type}
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] bg-black/20 rounded px-2.5 py-2 border border-purple-900/20">
                            <div>
                              <span className="text-slate-400">कब से कब तक: </span>
                              <span className="text-slate-200 font-medium">{f.durationText || f.time}</span>
                            </div>
                            {f.pujaWindow && (
                              <div>
                                <span className="text-slate-400">पूजन / पारण समय: </span>
                                <span className="text-emerald-300 font-medium">{f.pujaWindow}</span>
                              </div>
                            )}
                          </div>

                          <div className={`flex items-start gap-2 rounded px-2.5 py-1.5 text-[11px] ${
                            f.hasDosh
                              ? 'bg-amber-950/30 border border-amber-600/30 text-amber-200'
                              : 'bg-emerald-950/25 border border-emerald-700/25 text-emerald-200'
                          }`}>
                            {f.hasDosh ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <span className="font-semibold">
                                {f.doshStatus || (f.hasDosh ? 'दोष चेतावनी' : 'दोष रहित (शुद्ध)')}:
                              </span>{' '}
                              <span className="text-slate-300">{f.doshDetail}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </PageLayout>
  );
};

export default PanchangPage;
