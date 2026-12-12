import React, { useState, useEffect } from 'react';
import PageLayout from '@/components/PageLayout';
import { useTranslation } from '@/hooks/useTranslation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KundaliChart } from '@/components/KundaliChart';
import { Separator } from "@/components/ui/separator";
import {
  generateKundaliPlacements,
  calculateVimshottariDasha,
  getFullPanchang,
  ZODIAC_SIGNS,
  NAKSHATRAS,
  generateSankalpaMantra,
  calculateUpagrahas,
  generateVargaChartPlanets,
  generateAstroPredictions,
  calculateVargaDeity,
  getPlanetaryDignity,
  getVaisheshikamsaDetails,
  HINDI_ZODIAC_SIGNS,
  parseTimeToMinutes,
  analyzeKundaliYogas,
  getHindiPlanetName,
  getHindiSignName,
  getHindiDignity,
  localizeDegreeSignStr
} from '@/lib/astroEngine';
import { downloadKundaliPdf } from '@/lib/kundaliPdfGenerator';
import {
  calculateBhavaChalit,
  calculateFullGrahSthiti,
  calculateAshtakavarga,
  calculateJaiminiKarakamsaSwamsa,
  calculateShadbala,
  calculateGocharAnalysis,
  calculatePanchadhaMaitri,
  calculateAspectsAndBhavaMadhya,
  calculateAvakahadaAndGhatak,
  calculateShubhAshubh,
} from '@/lib/kundaliExtendedEngine';
import { FileText, Download, Save, Award, Activity, Calendar, Compass, ShieldAlert, Sparkles, Moon, Sun, ChevronRight, ChevronDown, Printer } from 'lucide-react';
import { toast } from 'sonner';

import { ALL_CITIES, INDIAN_CITIES, INDIAN_LOCALITIES, City, searchIndiaPlacesRemote } from '@/data/citiesData';
import { Search, MapPin, LocateFixed, Loader2 } from 'lucide-react';

const VARGA_CHARTS = [
  { id: 1, name: "डी1 - लग्न कुंडली", nameEn: "D1 - Lagna Chart" },
  { id: 2, name: "डी2 - होरा (धन संपत्ति)", nameEn: "D2 - Hora Chart" },
  { id: 3, name: "डी3 - द्रेष्काण (भाई-बहन)", nameEn: "D3 - Drekkana Chart" },
  { id: 4, name: "डी4 - चतुर्थांश (भाग्य व संपत्ति)", nameEn: "D4 - Chaturthamsa Chart" },
  { id: 7, name: "डी7 - सप्तमांश (संतान सुख)", nameEn: "D7 - Saptamsa Chart" },
  { id: 9, name: "डी9 - नवांश (विवाह व भाग्य)", nameEn: "D9 - Navamsa Chart" },
  { id: 10, name: "डी10 - दशमांश (व्यवसाय व करियर)", nameEn: "D10 - Dasamsa Chart" },
  { id: 12, name: "डी12 - द्वादशांश (माता-पिता)", nameEn: "D12 - Dwadasamsa Chart" },
  { id: 16, name: "डी16 - षोडशांश (सुख व वाहन)", nameEn: "D16 - Shodasamsa Chart" },
  { id: 20, name: "डी20 - विंशांश (आध्यात्मिक प्रगति)", nameEn: "D20 - Vimsamsa Chart" },
  { id: 24, name: "डी24 - चतुर्विंशांश (बुद्धि व शिक्षा)", nameEn: "D24 - Chaturvimsamsa Chart" },
  { id: 27, name: "डी27 - सप्तविंशांश (शारीरिक बल)", nameEn: "D27 - Saptavimsamsa Chart" },
  { id: 30, name: "डी30 - त्रिंशांश (अनिष्ट व चरित्र)", nameEn: "D30 - Trimamsa Chart" },
  { id: 40, name: "डी40 - खवेदांश (शुभ फल)", nameEn: "D40 - Khavedamsa Chart" },
  { id: 45, name: "डी45 - अक्षवेदांश (सामान्य चरित्र)", nameEn: "D45 - Akshavedamsa Chart" },
  { id: 60, name: "डी60 - षष्ट्यंश (पूर्व जन्म कर्म)", nameEn: "D60 - Shastiamsa Chart" }
];

export const KundaliPage: React.FC = () => {
  const { t, language } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    birthDate: '',
    birthTime: '',
    birthPlace: 'Delhi'
  });

  const [selectedCityObj, setSelectedCityObj] = useState<City>(
    () => INDIAN_CITIES.find(c => c.name === 'Delhi') || ALL_CITIES[0]
  );
  const [citySearch, setCitySearch] = useState("Delhi, Delhi");
  const [isEditingCity, setIsEditingCity] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [remoteCities, setRemoteCities] = useState<City[]>([]);
  const [isSearchingRemote, setIsSearchingRemote] = useState(false);
  const [isLocatingGPS, setIsLocatingGPS] = useState(false);

  const localCityMatches = React.useMemo(() => {
    const q = isEditingCity ? citySearch.trim().toLowerCase() : '';
    if (!q) return INDIAN_CITIES;
    return [...ALL_CITIES, ...INDIAN_LOCALITIES].filter(city =>
      city.name.toLowerCase().includes(q) ||
      city.state.toLowerCase().includes(q)
    );
  }, [citySearch, isEditingCity]);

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
            const specific = addr.neighbourhood || addr.suburb || addr.village || addr.town || addr.city || cityName;
            const parent = addr.city || addr.town || addr.state_district || '';
            cityName = parent && specific.toLowerCase() !== parent.toLowerCase() ? `${specific}, ${parent}` : specific;
            stateName = addr.state || stateName;
          }
        } catch {
          // Keep coordinates label
        }
        const gpsCity: City = { name: cityName, state: stateName, lat, lng };
        setSelectedCityObj(gpsCity);
        setFormData(prev => ({ ...prev, birthPlace: gpsCity.name }));
        setCitySearch(`${gpsCity.name}, ${gpsCity.state}`);
        setIsEditingCity(false);
        setShowCityDropdown(false);
        setIsLocatingGPS(false);
        toast.success(language === 'en' ? `Location set to ${cityName}` : `जन्म स्थान सेट: ${cityName}, ${stateName}`);
      },
      () => {
        setIsLocatingGPS(false);
        toast.error(language === 'en' ? 'Could not access GPS location' : 'लोकेशन प्राप्त नहीं हो सकी');
      },
      { timeout: 8000 }
    );
  };

  const [generatedData, setGeneratedData] = useState<any>(null);
  const [selectedVarga2, setSelectedVarga2] = useState<number>(9); // Default D9 Navamsa
  const [selectedMahaIdx, setSelectedMahaIdx] = useState<number>(0);
  const [selectedAntarIdx, setSelectedAntarIdx] = useState<number>(0);
  const [selectedPrastaraPlanet, setSelectedPrastaraPlanet] = useState<string>('Sun');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);

  const PLANET_HINDI: Record<string, string> = {
    Ascendant: "लग्न", Sun: "सूर्य", Moon: "चंद्रमा", Mars: "मंगल", Mercury: "बुध",
    Jupiter: "बृहस्पति", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु"
  };

  const getPlanetLabel = (name: string) =>
    language === 'en' ? name : (PLANET_HINDI[name] || getHindiPlanetName(name));

  const getSignLabel = (sign: string) =>
    language === 'en' ? sign : getHindiSignName(sign);

  const stripParenEn = (val: string) =>
    language === 'en' ? val : (val || '').replace(/\s*\([A-Za-z0-9\s\-\/&.,']+\)/g, '').trim();

  const getLagnaDescription = (planetsList: any[]) => {
    if (!planetsList || planetsList.length === 0) return "";
    const asc = planetsList.find(p => p.name === "Ascendant");
    if (!asc) return "";
    const signIdx = ZODIAC_SIGNS.indexOf(asc.sign);
    if (signIdx === -1) return "";

    const rashiLordsHi = [
      "मंगल", "शुक्र", "बुध", "चंद्रमा", "सूर्य", "बुध",
      "शुक्र", "मंगल", "बृहस्पति", "शनि", "शनि", "बृहस्पति"
    ];
    const rashiLordsEn = [
      "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
      "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"
    ];

    const signName = language === 'en' ? ZODIAC_SIGNS[signIdx] : HINDI_ZODIAC_SIGNS[signIdx];
    const lordName = language === 'en' ? rashiLordsEn[signIdx] : rashiLordsHi[signIdx];

    return language === 'en'
      ? `Lagna: ${signName} | Lagna Lord: ${lordName}`
      : `लग्न: ${signName} | लग्न स्वामी: ${lordName}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.birthDate || !formData.birthTime) {
      toast.error(language === 'en' ? "Please fill in all details." : "कृपया सभी विवरण भरें।");
      return;
    }

    const qPlace = citySearch.trim();
    const qLower = qPlace.toLowerCase();
    const formattedSelected = `${selectedCityObj.name}, ${selectedCityObj.state}`.toLowerCase();
    let city: City = selectedCityObj;

    if (qPlace && qLower !== selectedCityObj.name.toLowerCase() && qLower !== formattedSelected) {
      const localMatch = [...ALL_CITIES, ...INDIAN_LOCALITIES].find(
        c => c.name.toLowerCase() === qLower || `${c.name}, ${c.state}`.toLowerCase() === qLower
      );
      if (localMatch) {
        city = localMatch;
        setSelectedCityObj(localMatch);
        setFormData(prev => ({ ...prev, birthPlace: localMatch.name }));
      } else {
        const remoteMatch = remoteCities.find(
          c => c.name.toLowerCase() === qLower || `${c.name}, ${c.state}`.toLowerCase() === qLower
        ) || remoteCities[0];
        if (remoteMatch) {
          city = remoteMatch;
          setSelectedCityObj(remoteMatch);
          setFormData(prev => ({ ...prev, birthPlace: remoteMatch.name }));
          setCitySearch(`${remoteMatch.name}, ${remoteMatch.state}`);
        } else if (qPlace.length >= 2) {
          try {
            const liveMatches = await searchIndiaPlacesRemote(qPlace);
            if (liveMatches.length > 0) {
              city = liveMatches[0];
              setSelectedCityObj(liveMatches[0]);
              setFormData(prev => ({ ...prev, birthPlace: liveMatches[0].name }));
              setCitySearch(`${liveMatches[0].name}, ${liveMatches[0].state}`);
            }
          } catch {
            // Keep selected city fallback if offline
          }
        }
      }
    }
    const [bYear, bMonth, bDay] = formData.birthDate.split('-').map(Number);
    const bDate = new Date(bYear, (bMonth || 1) - 1, bDay || 1);
    bDate.setFullYear(bYear);

    // Generate planetary positions (D1)
    const planets = generateKundaliPlacements(bDate, formData.birthTime, city.lat, city.lng);

    // Generate all 16 Shodashvarga chart positions
    const vargasData: Record<number, any> = {};
    [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60].forEach(vid => {
      vargasData[vid] = generateVargaChartPlanets(planets, vid);
    });

    const moonPlanet = planets.find(p => p.name === "Moon");
    const moonLong = moonPlanet?.rawLong ?? (moonPlanet ? (ZODIAC_SIGNS.indexOf(moonPlanet.sign) * 30 + moonPlanet.degree) : 120);

    // Moon chart puts Moon sign in the 1st house (Chandra Kundali)
    const moonSignIdx = moonPlanet ? ZODIAC_SIGNS.indexOf(moonPlanet.sign) : 0;
    const moonChartPlanets = [
      {
        name: "Ascendant",
        sign: moonPlanet?.sign || "Aries",
        degree: moonPlanet?.degree ?? 0,
        house: 1,
        retrograde: false,
        rawLong: moonLong
      },
      ...planets
        .filter(p => p.name !== "Ascendant")
        .map(p => {
          const pSignIdx = ZODIAC_SIGNS.indexOf(p.sign);
          const moonHouse = (pSignIdx - moonSignIdx + 12) % 12 + 1;
          return { ...p, house: moonHouse };
        })
    ];

    // Calculate Dashas using exact local birth date + time
    const birthMinutes = parseTimeToMinutes(formData.birthTime);
    const dashaBirthDate = new Date(bYear, (bMonth || 1) - 1, bDay || 1, Math.floor(birthMinutes / 60), birthMinutes % 60, 0);
    dashaBirthDate.setFullYear(bYear);
    const dashas = calculateVimshottariDasha(moonLong, dashaBirthDate);

    // Focus currently active Mahadasha & Antardasha by default
    const nowMs = Date.now();
    const activeMIdx = Math.max(0, dashas.findIndex(d => nowMs >= d.startMs && nowMs < d.endMs));
    const activeAIdx = Math.max(0, (dashas[activeMIdx]?.antardashas || []).findIndex(a => nowMs >= a.startMs && nowMs < a.endMs));
    setSelectedMahaIdx(activeMIdx);
    setSelectedAntarIdx(activeAIdx);

    // Calculate Panchang
    const panchang = getFullPanchang(bDate, city.lat, city.lng);

    // Upagrahas
    const sunPlanet = planets.find(p => p.name === "Sun");
    const sunLong = sunPlanet?.rawLong ?? (sunPlanet ? (ZODIAC_SIGNS.indexOf(sunPlanet.sign) * 30 + sunPlanet.degree) : 15);
    const upagrahas = calculateUpagrahas(sunLong);

    // Sankalpa
    const sankalpa = generateSankalpaMantra(bDate, city.name, panchang);

    // Dynamic Predictions (Full Bhavishyafal including active Dasha)
    const predictions = generateAstroPredictions(planets, dashas);

    // Dynamic Doshas & Yogas Check
    const marsHouse = planets.find(p => p.name === "Mars")?.house ?? 0;
    const isManglik = [1, 4, 7, 8, 12].includes(marsHouse);

    // Kaal Sarp Dosha: all 7 classical grahas lie strictly on one side of the Rahu-Ketu axis
    const rahuPlanet = planets.find(p => p.name === "Rahu");
    const rahuLong = rahuPlanet?.rawLong ?? 0;
    const sevenPlanets = planets.filter(p => ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(p.name));
    const allInFirstHalf = sevenPlanets.every(p => {
      const pLong = p.rawLong ?? 0;
      const rel = ((pLong - rahuLong) % 360 + 360) % 360;
      return rel > 0 && rel < 180;
    });
    const allInSecondHalf = sevenPlanets.every(p => {
      const pLong = p.rawLong ?? 0;
      const rel = ((pLong - rahuLong) % 360 + 360) % 360;
      return rel > 180 && rel < 360;
    });
    const isKaalSarp = sevenPlanets.length === 7 && (allInFirstHalf || allInSecondHalf);

    // Sade Sati Status: current Saturn transit sign vs natal Moon sign
    const todayPlanets = generateKundaliPlacements(new Date(), "12:00", city.lat, city.lng);
    const transitSatSign = todayPlanets.find(p => p.name === "Saturn")?.sign || "Aquarius";
    const transitSatIdx = ZODIAC_SIGNS.indexOf(transitSatSign);
    const satDiff = (transitSatIdx - moonSignIdx + 12) % 12;
    let sadeSatiStatus = language === 'en' ? "Neutral Period (No Sade Sati Active)" : "सामान्य समय (साढ़े साती सक्रिय नहीं है)";
    if (satDiff === 11) {
      sadeSatiStatus = language === 'en' ? "Active — 1st Phase (Rising / 12th from Moon)" : "सक्रिय — साढ़े साती का प्रथम चरण (द्वादश शनि)";
    } else if (satDiff === 0) {
      sadeSatiStatus = language === 'en' ? "Active — 2nd Phase (Peak / Over Natal Moon)" : "सक्रिय — साढ़े साती का मध्य शिखर चरण (जन्म शनि)";
    } else if (satDiff === 1) {
      sadeSatiStatus = language === 'en' ? "Active — 3rd Phase (Setting / 2nd from Moon)" : "सक्रिय — साढ़े साती का अंतिम चरण (द्वितीय शनि)";
    } else if (satDiff === 3 || satDiff === 7) {
      sadeSatiStatus = language === 'en' ? "Dhaiya / Kantak Shani Active (4th/8th from Moon)" : "शनि ढैय्या सक्रिय है (चतुर्थ / अष्टम गोचर)";
    }

    const doshas = [
      {
        name: language === 'en' ? "Manglik Dosha" : "मांगलिक दोष",
        status: isManglik
          ? (language === 'en' ? `Present (Mars in House ${marsHouse})` : `मांगलिक दोष उपस्थित है (मंगल भाव ${marsHouse})`)
          : (language === 'en' ? "Absent" : "दोष नहीं है"),
        remedy: language === 'en' ? "Chant Hanuman Chalisa. Worship Mangal Yantra." : "हनुमान चालीसा का पाठ करें। मंगल यंत्र की पूजा करें।"
      },
      {
        name: language === 'en' ? "Kaal Sarp Dosha" : "काल सर्प दोष",
        status: isKaalSarp
          ? (language === 'en' ? "Present (Planets hemmed between Rahu & Ketu)" : "काल सर्प दोष उपस्थित है (सभी ग्रह राहु-केतु के मध्य)")
          : (language === 'en' ? "Absent (Free from Kaal Sarp)" : "मुक्त (कोई दोष नहीं है)"),
        remedy: language === 'en' ? "Worship Lord Shiva. Offer water/milk to Shivling." : "महामृत्युंजय मंत्र का जप करें। शिव जी का रुद्राभिषेक कराएं।"
      },
      {
        name: language === 'en' ? "Sade Sati Status" : "शनि साढ़े साती स्थिति",
        status: sadeSatiStatus,
        remedy: language === 'en' ? "Donate mustard oil on Saturdays. Light a lamp under a Peepal tree." : "शनिवार को सरसों तेल का दान करें और पीपल वृक्ष के नीचे दीया जलाएं।"
      }
    ];

    const yogas = analyzeKundaliYogas(planets);

    // Extended Classical Jyotish Suite (Chalit, Grah Sthiti, Ashtakavarga, Jaimini, Shadbala, Gochar, Maitri, Aspects, Avakahada, Shubh-Ashubh)
    const chalit = calculateBhavaChalit(planets, bDate, formData.birthTime, city.lat, city.lng);
    const fullGrahSthiti = calculateFullGrahSthiti(planets);
    const ashtakavarga = calculateAshtakavarga(planets);
    const jaimini = calculateJaiminiKarakamsaSwamsa(planets, vargasData[9] || []);
    const shadbala = calculateShadbala(planets, formData.birthTime);
    const gochar = calculateGocharAnalysis(planets, city.lat, city.lng);
    const maitri = calculatePanchadhaMaitri(planets);
    const aspects = calculateAspectsAndBhavaMadhya(planets, chalit.bhavaTable);
    const avakahadaGhatak = calculateAvakahadaAndGhatak(planets);
    const shubhAshubh = calculateShubhAshubh(planets);

    setGeneratedData({
      planets,
      moonChartPlanets,
      dashas,
      panchang,
      upagrahas,
      sankalpa,
      doshas,
      yogas,
      vargasData,
      predictions,
      chalit,
      fullGrahSthiti,
      ashtakavarga,
      jaimini,
      shadbala,
      gochar,
      maitri,
      aspects,
      avakahadaGhatak,
      shubhAshubh
    });
    toast.success(language === 'en' ? "Janam Kundali generated successfully!" : "जन्म कुंडली सफलतापूर्वक तैयार हो गई है!");
  };

  const handleSave = () => {
    if (!generatedData) return;
    const saved = JSON.parse(localStorage.getItem('saved_kundalis') || '[]');
    const newRecord = {
      id: Date.now(),
      name: formData.name,
      birthDate: formData.birthDate,
      birthTime: formData.birthTime,
      birthPlace: formData.birthPlace,
      data: generatedData
    };
    saved.push(newRecord);
    localStorage.setItem('saved_kundalis', JSON.stringify(saved));
    toast.success(language === 'en' ? "Kundali saved to your dashboard!" : "कुंडली आपके डैशबोर्ड में सहेज ली गई है!");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!generatedData || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadKundaliPdf({
        formData,
        generatedData,
        vargaCharts: VARGA_CHARTS,
        language,
      });
      toast.success(language === 'en' ? 'Kundali PDF downloaded!' : 'कुंडली पीडीएफ सफलतापूर्वक डाउनलोड हो गई!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error(language === 'en' ? 'Failed to generate PDF, please try Print.' : 'पीडीएफ बनाने में समस्या आई, कृपया प्रिंट विकल्प का उपयोग करें।');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <PageLayout>
      <div className="container mx-auto py-8 px-4 max-w-6xl no-print">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-400">
            {language === 'en' ? 'Janam Kundali (Vedic Birth Chart)' : 'जन्म कुंडली (वैदिक जन्म पत्रिका)'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {language === 'en' ? 'Get highly precise planetary positions, charts, doshas, and remedies' : 'सटीक ग्रह स्थिति, जन्म चक्र, दोष, महादशा और लाल किताब उपाय प्राप्त करें'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Side */}
          <div className="lg:col-span-1">
            <Card className="border-purple-900/30 bg-purple-950/10">
              <CardHeader>
                <CardTitle className="text-purple-300">
                  {language === 'en' ? 'Enter Birth Details' : 'जन्म का विवरण दर्ज करें'}
                </CardTitle>
                <CardDescription>
                  {language === 'en' ? 'Provide accurate date and place of birth' : 'कुंडली की सत्यता के लिए सटीक समय और स्थान दर्ज करें'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGenerate} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      {language === 'en' ? 'Full Name' : 'पूरा नाम'}
                    </label>
                    <Input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={language === 'en' ? 'John Doe' : 'अमित कुमार'}
                      className="bg-black/35 border-purple-900/40"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      {language === 'en' ? 'Gender' : 'लिंग'}
                    </label>
                    <Select
                      value={formData.gender}
                      onValueChange={(val) => handleSelectChange('gender', val)}
                    >
                      <SelectTrigger className="bg-black/35 border-purple-900/40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">{language === 'en' ? 'Male' : 'पुरुष'}</SelectItem>
                        <SelectItem value="Female">{language === 'en' ? 'Female' : 'महिला'}</SelectItem>
                        <SelectItem value="Other">{language === 'en' ? 'Other' : 'अन्य'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      {language === 'en' ? 'Birth Date' : 'जन्म तिथि'}
                    </label>
                    <Input
                      type="date"
                      name="birthDate"
                      min="0001-01-01"
                      max="9999-12-31"
                      value={formData.birthDate}
                      onChange={handleChange}
                      className="bg-black/35 border-purple-900/40"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">
                      {language === 'en' ? 'Birth Time' : 'जन्म समय'}
                    </label>
                    <Input
                      type="time"
                      name="birthTime"
                      value={formData.birthTime}
                      onChange={handleChange}
                      className="bg-black/35 border-purple-900/40"
                    />
                  </div>

                  <div className="relative z-50">
                    <label className="text-sm font-medium mb-1 block">
                      {language === 'en' ? 'Birth Place (City / Area / Village)' : 'जन्म स्थान (शहर / मोहल्ला / कस्बा / गाँव)'}
                    </label>
                    <div className="relative">
                      <div className="flex items-center bg-black/35 border border-purple-900/40 rounded-md px-3 py-2">
                        <Search className="h-4 w-4 text-purple-400 mr-2 shrink-0" />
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
                          className="bg-transparent border-0 outline-none p-0 text-sm w-full focus-visible:ring-0 focus-visible:ring-offset-0 h-5 text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={handleUseCurrentLocation}
                          title={language === 'en' ? "Use current GPS location" : "वर्तमान GPS स्थान चुनें"}
                          className="ml-1 text-purple-400 hover:text-purple-200 p-0.5 rounded shrink-0"
                        >
                          {isLocatingGPS ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
                        </button>
                      </div>
                      {showCityDropdown && (
                        <div className="absolute left-0 right-0 mt-1 bg-purple-950/95 border border-purple-900/60 rounded-md shadow-lg max-h-[240px] overflow-y-auto z-50 divide-y divide-purple-900/20">
                          {localCityMatches.map(city => (
                            <button
                              type="button"
                              key={`${city.name}-${city.state}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setSelectedCityObj(city);
                                handleSelectChange('birthPlace', city.name);
                                setCitySearch(`${city.name}, ${city.state}`);
                                setIsEditingCity(false);
                                setShowCityDropdown(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs hover:bg-purple-900/40 transition-colors flex justify-between items-center ${
                                selectedCityObj.name === city.name && selectedCityObj.state === city.state
                                  ? 'bg-purple-900/50 text-amber-300'
                                  : 'text-slate-200'
                              }`}
                            >
                              <span className="font-medium">{city.name}</span>
                              <span className="text-[10px] text-purple-400 font-semibold">{city.state}</span>
                            </button>
                          ))}
                          {isSearchingRemote && (
                            <div className="p-2 text-[11px] text-purple-300 flex items-center justify-center gap-1.5">
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              {language === 'en' ? 'Searching across India...' : 'भारत में स्थान खोज रहे हैं...'}
                            </div>
                          )}
                          {remoteCities.map((city, i) => (
                            <button
                              type="button"
                              key={`remote-${city.name}-${i}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setSelectedCityObj(city);
                                handleSelectChange('birthPlace', city.name);
                                setCitySearch(`${city.name}, ${city.state}`);
                                setIsEditingCity(false);
                                setShowCityDropdown(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-purple-900/40 text-emerald-200 transition-colors flex justify-between items-center"
                            >
                              <span className="font-medium flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                {city.name}
                              </span>
                              <span className="text-[10px] text-emerald-400 font-semibold">{city.state}</span>
                            </button>
                          ))}
                          {localCityMatches.length === 0 && !isSearchingRemote && remoteCities.length === 0 && (
                            <div className="p-2 text-xs text-muted-foreground text-center">
                              {language === 'en' ? "Type 2+ letters to search any Indian place" : "भारत के किसी भी छोटे स्थान के लिए 2+ अक्षर लिखें"}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {language === 'en' ? 'Generate Kundali' : 'कुंडली बनाएं'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Results Side */}
          <div className="lg:col-span-2">
            {!generatedData ? (
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-purple-900/20 rounded-xl p-12 h-full text-center bg-purple-950/5">
                <FileText className="h-16 w-16 text-purple-800/40 mb-4 animate-bounce" />
                <h3 className="text-xl font-medium text-purple-200">
                  {language === 'en' ? 'Waiting for birth details' : 'जन्म विवरण की प्रतीक्षा है'}
                </h3>
                <p className="text-muted-foreground mt-2 max-w-sm">
                  {language === 'en' ? 'Fill out the form and click Generate to run the Vedic calculations' : 'बाएं हाथ पर दिए गए फॉर्म को भरकर कुंडली तैयार करें'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={handleSave}>
                    <Save className="mr-2 h-4 w-4 text-emerald-500" />
                    {language === 'en' ? 'Save Chart' : 'डैशबोर्ड में सहेजें'}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    {isDownloadingPdf
                      ? (language === 'en' ? 'Preparing PDF...' : 'पीडीएफ तैयार हो रही है...')
                      : (language === 'en' ? 'Download PDF' : 'पीडीएफ डाउनलोड करें')}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4 text-purple-400" />
                    {language === 'en' ? 'Print' : 'प्रिंट करें'}
                  </Button>
                </div>

                <Tabs defaultValue="charts" className="w-full">
                  <TabsList className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 w-full h-auto gap-1 p-1 bg-purple-950/20">
                    <TabsTrigger value="charts" className="text-xs py-1.5">{language === 'en' ? 'Charts' : 'जन्म चक्र'}</TabsTrigger>
                    <TabsTrigger value="planets" className="text-xs py-1.5">{language === 'en' ? 'Grah & Panchang' : 'ग्रह, चलित व पञ्चाङ्ग'}</TabsTrigger>
                    <TabsTrigger value="strengths" className="text-xs py-1.5">{language === 'en' ? 'Varga & Bala' : 'अष्टकवर्ग व षड्बल'}</TabsTrigger>
                    <TabsTrigger value="transit" className="text-xs py-1.5">{language === 'en' ? 'Gochar & Chakra' : 'गोचर व अवकहड़ा'}</TabsTrigger>
                    <TabsTrigger value="yogas" className="text-xs py-1.5">{language === 'en' ? 'Yogas' : 'दोष और योग'}</TabsTrigger>
                    <TabsTrigger value="dashas" className="text-xs py-1.5">{language === 'en' ? 'Dashas' : 'महादशा'}</TabsTrigger>
                    <TabsTrigger value="bhavishyafal" className="text-xs py-1.5">{language === 'en' ? 'Predictions' : 'भविष्यफल'}</TabsTrigger>
                    <TabsTrigger value="remedies" className="text-xs py-1.5">{language === 'en' ? 'Remedies' : 'लाल किताब'}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="charts" className="mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left: Lagna Chart D1 */}
                      <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                        <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                          <CardTitle className="text-purple-300 text-sm font-semibold">
                            {language === 'en' ? "Lagna Chart (D1)" : "लग्न कुंडली (डी1)"}
                          </CardTitle>
                          <CardDescription className="text-xs text-amber-300 font-medium mt-1">
                            {getLagnaDescription(generatedData.planets)}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 flex-grow flex items-center justify-center">
                          <KundaliChart
                            planets={generatedData.planets}
                            title=""
                          />
                        </CardContent>
                      </Card>

                      {/* Right: Shodashvarga Chart selector */}
                      <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                        <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex flex-col min-w-0">
                              <CardTitle className="text-purple-300 text-sm font-semibold truncate">
                                {VARGA_CHARTS.find(vc => vc.id === selectedVarga2)?.[language === 'en' ? 'nameEn' : 'name'] || 'Divisional Chart'}
                              </CardTitle>
                              <CardDescription className="text-xs text-amber-300 font-medium mt-1 truncate">
                                {getLagnaDescription(generatedData.vargasData[selectedVarga2])}
                              </CardDescription>
                            </div>
                            <div className="shrink-0">
                              <Select
                                value={selectedVarga2.toString()}
                                onValueChange={(val) => setSelectedVarga2(Number(val))}
                              >
                                <SelectTrigger className="w-[140px] bg-black/35 border-purple-900/40 text-xs h-7">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="max-h-[300px]">
                                  {VARGA_CHARTS.map(vc => (
                                    <SelectItem key={vc.id} value={vc.id.toString()} className="text-xs">
                                      {language === 'en' ? vc.nameEn : vc.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 flex-grow flex items-center justify-center">
                          <KundaliChart
                            planets={generatedData.vargasData[selectedVarga2]}
                            title=""
                          />
                        </CardContent>
                      </Card>
                    </div>

                    {/* Special Kundalis: Chandra, Chalit, Karakamsa, Swamsa */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                      <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                        <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                          <CardTitle className="text-purple-300 text-sm font-semibold">
                            {language === 'en' ? 'Chandra Kundali (Moon Chart)' : 'चन्द्र कुंडली (राशि चक्र)'}
                          </CardTitle>
                          <CardDescription className="text-xs text-amber-300 font-medium mt-1">
                            {getLagnaDescription(generatedData.moonChartPlanets)}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 flex-grow flex items-center justify-center">
                          <KundaliChart planets={generatedData.moonChartPlanets} title="" />
                        </CardContent>
                      </Card>

                      <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                        <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                          <CardTitle className="text-purple-300 text-sm font-semibold">
                            {language === 'en' ? 'Sripati Bhava Chalit Chart' : 'श्रीपति भाव चलित चक्र'}
                          </CardTitle>
                          <CardDescription className="text-xs text-amber-300 font-medium mt-1">
                            {getLagnaDescription(generatedData.chalit?.chalitPlanets || generatedData.planets)}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 flex-grow flex items-center justify-center">
                          <KundaliChart planets={generatedData.chalit?.chalitPlanets || generatedData.planets} title="" />
                        </CardContent>
                      </Card>

                      {generatedData.jaimini && (
                        <>
                          <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                            <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                              <CardTitle className="text-purple-300 text-sm font-semibold">
                                {language === 'en' ? 'Karakamsa Chart (Jaimini)' : 'कारकांश कुंडली (जैमिनी)'}
                              </CardTitle>
                              <CardDescription className="text-xs text-amber-300 font-medium mt-1">
                                आत्मकारक: {generatedData.jaimini.atmakarakaPlanetHindi} • कारकांश लग्न: {generatedData.jaimini.karakamsaSignHindi}
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow flex items-center justify-center">
                              <KundaliChart planets={generatedData.jaimini.karakamsaPlanets} title="" />
                            </CardContent>
                          </Card>

                          <Card className="bg-purple-950/5 border-purple-900/20 overflow-hidden flex flex-col justify-between">
                            <CardHeader className="py-3 px-4 border-b border-purple-900/10">
                              <CardTitle className="text-purple-300 text-sm font-semibold">
                                {language === 'en' ? 'Swamsa Chart (Jaimini)' : 'स्वांश कुंडली (जैमिनी)'}
                              </CardTitle>
                              <CardDescription className="text-xs text-amber-300 font-medium mt-1">
                                स्वांश लग्न: {generatedData.jaimini.karakamsaSignHindi}
                              </CardDescription>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow flex items-center justify-center">
                              <KundaliChart planets={generatedData.jaimini.swamsaPlanets} title="" />
                            </CardContent>
                          </Card>
                        </>
                      )}
                    </div>

                    {/* Shodashvarga Deities and Placements Table */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
                      {/* Left: Vaisheshikamsa & Vargottama Strength Analysis */}
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader className="py-3 px-4">
                          <CardTitle className="text-purple-300 text-sm flex items-center gap-2">
                            <Award className="h-4 w-4 text-purple-400" />
                            {language === 'en' ? 'Vaisheshikamsa & Vargottama Strength' : 'वैशेषिकांश एवं वर्गोत्तम बल विश्लेषण'}
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-400">
                            {language === 'en'
                              ? 'Strength of planets based on placement in superior divisional charts (BPHS Ch. 6)'
                              : 'अधिपति वर्गों में ग्रह स्थिति के अनुसार शास्त्रीय वैशेषिकांश एवं वर्गोत्तम स्थिति'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                              <thead>
                                <tr className="border-b border-purple-900/20 text-purple-200">
                                  <th className="py-2 pr-2 font-semibold">{language === 'en' ? 'Planet' : 'ग्रह'}</th>
                                  <th className="py-2 px-2 font-semibold text-center">{language === 'en' ? 'Vargottama' : 'वर्गोत्तम'}</th>
                                  <th className="py-2 px-2 font-semibold">{language === 'en' ? 'Dasa Varga' : 'दशवर्ग बल'}</th>
                                  <th className="py-2 pl-2 font-semibold">{language === 'en' ? 'Shodasa Varga' : 'षोडशवर्ग बल'}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {getVaisheshikamsaDetails(generatedData.planets).map((detail, idx) => (
                                  <tr key={idx} className="border-b border-purple-900/10 hover:bg-purple-900/5">
                                    <td className="py-2.5 pr-2 font-medium text-slate-200">
                                      {getPlanetLabel(detail.planet)}
                                    </td>
                                    <td className="py-2.5 px-2 text-center">
                                      {detail.isVargottama ? (
                                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                                          {language === 'en' ? 'YES' : 'हाँ'}
                                        </span>
                                      ) : (
                                        <span className="text-slate-500">-</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-2">
                                      <div className="flex flex-col">
                                        <span className="font-semibold text-purple-300">{stripParenEn(detail.dasaTitle)}</span>
                                        <span className="text-[10px] text-slate-400">{detail.dasaCount} / 10 {language === 'en' ? 'Vargas' : 'वर्ग'}</span>
                                      </div>
                                    </td>
                                    <td className="py-2.5 pl-2">
                                      <div className="flex flex-col">
                                        <span className="font-semibold text-purple-300">{stripParenEn(detail.shodasaTitle)}</span>
                                        <span className="text-[10px] text-slate-400">{detail.shodasaCount} / 16 {language === 'en' ? 'Vargas' : 'वर्ग'}</span>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Right: Selected Varga Placements & Deities */}
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader className="py-3 px-4">
                          <CardTitle className="text-purple-300 text-sm flex items-center gap-2">
                            <Compass className="h-4 w-4 text-purple-400" />
                            {VARGA_CHARTS.find(vc => vc.id === selectedVarga2)?.[language === 'en' ? 'nameEn' : 'name'] || 'Divisional Details'} - {language === 'en' ? 'Deities & Placements' : 'स्पष्ट स्थिति एवं अधिपति देव'}
                          </CardTitle>
                          <CardDescription className="text-xs text-slate-400">
                            {language === 'en'
                              ? 'Planetary signs, houses, dignities, and ruling deities in the selected division'
                              : 'चयनित वर्ग कुंडली में ग्रहों की राशि, भाव स्थिति, संबंध मैत्री एवं उनके अधिपति देव'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="px-4 pb-4 pt-0">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                              <thead>
                                <tr className="border-b border-purple-900/20 text-purple-200">
                                  <th className="py-2 pr-2 font-semibold">{language === 'en' ? 'Planet' : 'ग्रह'}</th>
                                  <th className="py-2 px-2 font-semibold">{language === 'en' ? 'Sign' : 'वर्ग राशि'}</th>
                                  <th className="py-2 px-2 font-semibold text-center">{language === 'en' ? 'House' : 'भाव'}</th>
                                  <th className="py-2 px-2 font-semibold">{language === 'en' ? 'Relationship' : 'सम्बन्ध'}</th>
                                  <th className="py-2 pl-2 font-semibold">{language === 'en' ? 'Deity (Devata)' : 'अधिपति देव (Devata)'}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.vargasData[selectedVarga2].map((p: any, idx: number) => {
                                  const signIdx = ZODIAC_SIGNS.indexOf(p.sign);
                                  const rawLong = p.rawLong !== undefined ? p.rawLong : (signIdx * 30 + p.degree);
                                  const deity = calculateVargaDeity(rawLong, selectedVarga2);
                                  const dignity = getPlanetaryDignity(p.name, signIdx);

                                  let relationshipColor = "text-slate-300";
                                  if (dignity.startsWith("Exalted") || dignity.startsWith("Moolatrikona")) {
                                    relationshipColor = "text-emerald-400 font-semibold";
                                  } else if (dignity.startsWith("Own")) {
                                    relationshipColor = "text-teal-400 font-semibold";
                                  } else if (dignity.startsWith("Friend")) {
                                    relationshipColor = "text-purple-300";
                                  } else if (dignity.startsWith("Enemy") || dignity.startsWith("Debilitated")) {
                                    relationshipColor = "text-rose-400";
                                  }

                                  return (
                                    <tr key={idx} className="border-b border-purple-900/10 hover:bg-purple-900/5">
                                      <td className="py-2.5 pr-2 font-medium text-slate-200">
                                        {getPlanetLabel(p.name)}
                                      </td>
                                      <td className="py-2.5 px-2 text-slate-300">
                                        {signIdx !== -1 ? `${signIdx + 1} - ${language === 'en' ? p.sign : HINDI_ZODIAC_SIGNS[signIdx]}` : getSignLabel(p.sign)}
                                      </td>
                                      <td className="py-2.5 px-2 text-center text-purple-300 font-bold">
                                        {p.house}
                                      </td>
                                      <td className={`py-2.5 px-2 ${relationshipColor}`}>
                                        {language === 'en' ? dignity : getHindiDignity(dignity)}
                                      </td>
                                      <td className="py-2.5 pl-2 text-amber-300 font-medium">
                                        {stripParenEn(deity)}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="planets" className="mt-4 space-y-4">
                    {/* Birth Day Full Panchang Details */}
                    <Card className="bg-purple-950/5 border-purple-900/20">
                      <CardHeader>
                        <CardTitle className="text-purple-300 flex items-center">
                          <Sun className="mr-2 text-amber-400" />
                          {language === 'en' ? 'Birth Day Complete Panchang Details' : 'जन्म दिन का पूर्ण पञ्चाङ्ग विवरण'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">वार (दिन)</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.vaar}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">विक्रम / शक संवत्</span>
                            <span className="font-semibold text-amber-300">वि.सं. {generatedData.panchang.vikramSamvat} / शक {generatedData.panchang.shakaSamvat}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">तिथि व समाप्ति</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.tithi} {generatedData.panchang.tithiEndTime ? `(${generatedData.panchang.tithiEndTime} तक)` : ''}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">नक्षत्र, चरण व स्वामी</span>
                            <span className="font-semibold text-sky-300">{generatedData.panchang.nakshatra} (चरण {generatedData.panchang.nakshatraPada}) • {getPlanetLabel(generatedData.panchang.nakshatraLords)}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">योग</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.yoga} {generatedData.panchang.yogaEndTime ? `(${generatedData.panchang.yogaEndTime} तक)` : ''}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">करण</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.karana} {generatedData.panchang.karanaEndTime ? `(${generatedData.panchang.karanaEndTime} तक)` : ''}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">चन्द्र / सौर मास</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.lunarMonth} / {generatedData.panchang.solarMonth}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">अयन एवं ऋतु</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.ayan === 'Uttarayana' ? 'उत्तरायण' : 'दक्षिणायन'} • {generatedData.panchang.ritu}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">सूर्योदय / सूर्यास्त</span>
                            <span className="font-semibold text-emerald-300">{generatedData.panchang.sunrise} / {generatedData.panchang.sunset}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">दिनमान / रात्रिमान</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.divamaan} / {generatedData.panchang.ratrimaan}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">पञ्चक / गंडमूल</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.panchak ? 'पञ्चक सक्रिय' : 'पञ्चक नहीं'} / {generatedData.panchang.gandmool ? 'गंडमूल' : 'गंडमूल नहीं'}</span>
                          </div>
                          <div className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block">गुलिक / मांडी काल</span>
                            <span className="font-semibold text-slate-100">{generatedData.panchang.gulikaTime} / {generatedData.panchang.mandiTime}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Complete Grah Sthiti Table */}
                    <Card className="bg-purple-950/5 border-purple-900/20">
                      <CardHeader>
                        <CardTitle className="text-purple-300 flex items-center">
                          <Activity className="mr-2 text-purple-400" />
                          {language === 'en' ? 'Full Planetary Positions (Grah Sthiti)' : 'संपूर्ण ग्रह स्थिति तालिका (अंश-कला-विकला, नक्षत्र, अस्त व बल)'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-purple-900/15 text-purple-200">
                              <tr>
                                <th className="p-2.5 font-semibold">ग्रह</th>
                                <th className="p-2.5 font-semibold">राशि</th>
                                <th className="p-2.5 font-semibold">अंश-कला-विकला</th>
                                <th className="p-2.5 font-semibold">नक्षत्र (चरण)</th>
                                <th className="p-2.5 font-semibold">नक्षत्र स्वामी</th>
                                <th className="p-2.5 font-semibold text-center">भाव</th>
                                <th className="p-2.5 font-semibold">अवस्था (वक्री/अस्त)</th>
                                <th className="p-2.5 font-semibold">बल / सम्बन्ध</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(generatedData.fullGrahSthiti || []).map((g: any, idx: number) => (
                                <tr key={idx} className="border-b border-purple-900/10 hover:bg-purple-900/5">
                                  <td className="p-2.5 font-medium text-slate-200">{language === 'en' ? g.name : g.nameHindi}</td>
                                  <td className="p-2.5 text-slate-300">{language === 'en' ? g.sign : g.signHindi}</td>
                                  <td className="p-2.5 font-mono text-slate-300">{g.dms}</td>
                                  <td className="p-2.5 text-sky-300">{g.nakshatraHindi} ({g.pada})</td>
                                  <td className="p-2.5 text-slate-300">{g.nakshatraLordHindi}</td>
                                  <td className="p-2.5 text-center text-purple-300 font-semibold">{g.house}</td>
                                  <td className="p-2.5">
                                    <span className={g.retrograde ? 'text-rose-400 font-medium' : 'text-emerald-400'}>
                                      {g.retrograde ? 'वक्री' : 'मार्गी'}
                                    </span>
                                    {g.isCombust && <span className="ml-1.5 text-amber-400 font-semibold">• अस्त</span>}
                                  </td>
                                  <td className="p-2.5 text-amber-200">{g.dignityHindi}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Shadow Planets / Upagrahas */}
                        <div className="mt-6 border-t border-purple-900/20 pt-5">
                          <h4 className="font-semibold text-purple-300 mb-3 flex items-center text-sm">
                            <Compass className="mr-2 h-4 w-4" />
                            {language === 'en' ? 'Shadow Planets & Constants' : 'अप्रकाशित उपग्रह एवं काल चक्र'}
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">धूम</span>
                              <span className="text-purple-300 font-medium">{localizeDegreeSignStr(generatedData.upagrahas.dhoom, language !== 'en')}</span>
                            </div>
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">व्यतिपात</span>
                              <span className="text-purple-300 font-medium">{localizeDegreeSignStr(generatedData.upagrahas.vyatipata, language !== 'en')}</span>
                            </div>
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">परिवेष</span>
                              <span className="text-purple-300 font-medium">{localizeDegreeSignStr(generatedData.upagrahas.parivesha, language !== 'en')}</span>
                            </div>
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">इन्द्रचाप</span>
                              <span className="text-purple-300 font-medium">{localizeDegreeSignStr(generatedData.upagrahas.indrachapa, language !== 'en')}</span>
                            </div>
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">उपकेतु</span>
                              <span className="text-purple-300 font-medium">{localizeDegreeSignStr(generatedData.upagrahas.upaketu, language !== 'en')}</span>
                            </div>
                            <div className="bg-purple-950/20 p-2.5 rounded border border-purple-900/10">
                              <span className="text-muted-foreground block">शनि सुत - गुलिक काल</span>
                              <span className="text-purple-300 font-medium">{generatedData.panchang.gulikaTime}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Chalit Talika */}
                    {generatedData.chalit?.bhavaTable && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 text-base">
                            {language === 'en' ? 'Sripati Bhava Chalit Table' : 'श्रीपति भाव चलित तालिका (भाव आरंभ - मध्य - अंत)'}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2.5">भाव</th>
                                  <th className="p-2.5">राशि</th>
                                  <th className="p-2.5">भाव आरंभ</th>
                                  <th className="p-2.5">भाव मध्य</th>
                                  <th className="p-2.5">भाव अंत</th>
                                  <th className="p-2.5">चलित भाव में ग्रह</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.chalit.bhavaTable.map((row: any) => (
                                  <tr key={row.house} className="border-b border-purple-900/10 hover:bg-purple-900/5">
                                    <td className="p-2.5 font-semibold text-purple-200">{row.bhavaName}</td>
                                    <td className="p-2.5 text-slate-300">{row.signHindi}</td>
                                    <td className="p-2.5 font-mono text-slate-300">{row.startStr}</td>
                                    <td className="p-2.5 font-mono text-amber-300 font-medium">{row.midStr}</td>
                                    <td className="p-2.5 font-mono text-slate-300">{row.endStr}</td>
                                    <td className="p-2.5 text-emerald-300 font-medium">
                                      {row.planetsInBhava.length ? row.planetsInBhava.map((n: string) => getPlanetLabel(n)).join(', ') : '-'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>

                  {/* NEW TAB: Ashtakavarga, Prastarashtakavarga, Shadbala, Bhava Madhya Drishti, Maitri, Chara Karakas */}
                  <TabsContent value="strengths" className="mt-4 space-y-4">
                    {/* Shadbala Table */}
                    {generatedData.shadbala && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 text-base">षड्बल तालिका (सप्तग्रह बल - विरूप व रूप में)</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2">ग्रह</th>
                                  <th className="p-2">स्थान बल</th>
                                  <th className="p-2">दिग् बल</th>
                                  <th className="p-2">काल बल</th>
                                  <th className="p-2">चेष्टा बल</th>
                                  <th className="p-2">नैसर्गिक</th>
                                  <th className="p-2">दृग् बल</th>
                                  <th className="p-2">कुल (विरूप / रूप)</th>
                                  <th className="p-2">क्षमता % (क्रम)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.shadbala.map((r: any) => (
                                  <tr key={r.planet} className="border-b border-purple-900/10">
                                    <td className="p-2 font-bold text-slate-200">{r.planetHindi}</td>
                                    <td className="p-2">{r.sthanaBala}</td>
                                    <td className="p-2">{r.digBala}</td>
                                    <td className="p-2">{r.kalaBala}</td>
                                    <td className="p-2">{r.chestaBala}</td>
                                    <td className="p-2">{r.naisargikaBala}</td>
                                    <td className="p-2">{r.drikBala}</td>
                                    <td className="p-2 font-semibold text-purple-300">{r.totalVirupas} / {r.totalRupas} रू.</td>
                                    <td className="p-2 font-semibold text-emerald-300">{r.ratioPercent}% (#{r.rank})</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Sarvashtakavarga & Bhinnashtakavarga */}
                    {generatedData.ashtakavarga && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 text-base">
                            अष्टकवर्ग — भिन्नाष्टकवर्ग एवं सर्वाष्टकवर्ग (कुल {generatedData.ashtakavarga.sarvaTotal} बिंदु)
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-center">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2 text-left">ग्रह \ राशि</th>
                                  {HINDI_ZODIAC_SIGNS.map(s => <th key={s} className="p-2">{s}</th>)}
                                  <th className="p-2">योग</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.ashtakavarga.planetNames.map((pn: string, idx: number) => (
                                  <tr key={pn} className="border-b border-purple-900/10">
                                    <td className="p-2 text-left font-bold text-slate-200">{generatedData.ashtakavarga.planetNamesHindi[idx]}</td>
                                    {generatedData.ashtakavarga.bhinnashtakavarga[pn].map((b: number, si: number) => (
                                      <td key={si} className={`p-2 ${b >= 5 ? 'text-emerald-300 font-bold' : b <= 2 ? 'text-rose-400' : 'text-slate-300'}`}>{b}</td>
                                    ))}
                                    <td className="p-2 font-bold text-amber-300">{generatedData.ashtakavarga.bhinnashtakavargaTotals[pn]}</td>
                                  </tr>
                                ))}
                                <tr className="bg-purple-950/40 font-bold text-purple-200">
                                  <td className="p-2 text-left">सर्वाष्टकवर्ग</td>
                                  {generatedData.ashtakavarga.sarvashtakavarga.map((b: number, si: number) => (
                                    <td key={si} className={`p-2 ${b >= 30 ? 'text-emerald-300' : b < 25 ? 'text-rose-400' : 'text-amber-200'}`}>{b}</td>
                                  ))}
                                  <td className="p-2 text-amber-300">{generatedData.ashtakavarga.sarvaTotal}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Prastarashtakavarga Interactive 7-Planet Switcher */}
                          <div className="pt-4 border-t border-purple-900/20">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <h4 className="font-bold text-sm text-sky-300">प्रस्ताराष्टकवर्ग (ग्रह अनुसार प्रस्तार चक्र)</h4>
                              <div className="flex flex-wrap gap-1.5">
                                {generatedData.ashtakavarga.prastarashtakavarga.map((pt: any) => (
                                  <button
                                    key={pt.planet}
                                    type="button"
                                    onClick={() => setSelectedPrastaraPlanet(pt.planet)}
                                    className={`px-2.5 py-1 rounded text-xs border transition-colors ${
                                      selectedPrastaraPlanet === pt.planet
                                        ? 'bg-purple-600 text-white border-purple-400'
                                        : 'bg-black/30 text-slate-300 border-purple-900/30 hover:border-purple-600'
                                    }`}
                                  >
                                    {pt.planetHindi} ({pt.totalBindus})
                                  </button>
                                ))}
                              </div>
                            </div>
                            {(() => {
                              const curPrast = generatedData.ashtakavarga.prastarashtakavarga.find((p: any) => p.planet === selectedPrastaraPlanet) || generatedData.ashtakavarga.prastarashtakavarga[0];
                              if (!curPrast) return null;
                              return (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-xs text-center">
                                    <thead className="bg-sky-950/50 text-sky-200">
                                      <tr>
                                        <th className="p-2 text-left">कारक \ राशि</th>
                                        {HINDI_ZODIAC_SIGNS.map(s => <th key={s} className="p-2">{s}</th>)}
                                        <th className="p-2">योग</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {curPrast.contributors.map((c: any) => (
                                        <tr key={c.contributor} className="border-b border-purple-900/10">
                                          <td className="p-2 text-left font-semibold text-slate-200">{c.contributorHindi}</td>
                                          {c.bindus.map((v: number, si: number) => (
                                            <td key={si} className={`p-2 ${v === 1 ? 'text-emerald-300 font-bold' : 'text-slate-600'}`}>{v}</td>
                                          ))}
                                          <td className="p-2 font-bold text-purple-300">{c.rowTotal}</td>
                                        </tr>
                                      ))}
                                      <tr className="bg-purple-950/30 font-bold text-amber-300">
                                        <td className="p-2 text-left">कुल बिंदु</td>
                                        {curPrast.signTotals.map((v: number, si: number) => <td key={si} className="p-2">{v}</td>)}
                                        <td className="p-2">{curPrast.totalBindus}</td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </div>
                              );
                            })()}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Panchadha Maitri Chakra + Aspects + Chara Karakas */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                      {generatedData.maitri && (
                        <Card className="bg-purple-950/5 border-purple-900/20">
                          <CardHeader>
                            <CardTitle className="text-purple-300 text-base">पंचधा मैत्री चक्र (नैसर्गिक + तात्कालिक)</CardTitle>
                          </CardHeader>
                          <CardContent className="overflow-x-auto">
                            <table className="w-full text-[11px] text-center">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2 text-left">ग्रह</th>
                                  {generatedData.maitri.planetsHindi.map((ph: string) => <th key={ph} className="p-2">{ph}</th>)}
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.maitri.planets.map((p1: string, rIdx: number) => (
                                  <tr key={p1} className="border-b border-purple-900/10">
                                    <td className="p-2 text-left font-bold text-slate-200">{generatedData.maitri.planetsHindi[rIdx]}</td>
                                    {generatedData.maitri.planets.map((p2: string) => {
                                      const val = generatedData.maitri.panchadha[p1]?.[p2] || '-';
                                      const cls = val.includes('मित्र') ? 'text-emerald-300' : val.includes('शत्रु') ? 'text-rose-400' : 'text-amber-200';
                                      return <td key={p2} className={`p-2 ${cls}`}>{val}</td>;
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </CardContent>
                        </Card>
                      )}

                      {generatedData.jaimini && (
                        <Card className="bg-purple-950/5 border-purple-900/20">
                          <CardHeader>
                            <CardTitle className="text-purple-300 text-base">जैमिनी चर कारक (आत्मकारक व कारकांश)</CardTitle>
                            <CardDescription className="text-xs text-amber-300">{generatedData.jaimini.interpretation}</CardDescription>
                          </CardHeader>
                          <CardContent className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2">कारक</th>
                                  <th className="p-2">ग्रह</th>
                                  <th className="p-2">राशि</th>
                                  <th className="p-2">अंश</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.jaimini.karakas.map((k: any) => (
                                  <tr key={k.karakaCode} className="border-b border-purple-900/10">
                                    <td className="p-2 font-semibold text-purple-200">{k.karakaHindi}</td>
                                    <td className="p-2 font-bold text-slate-100">{k.planetHindi}</td>
                                    <td className="p-2 text-slate-300">{k.signHindi}</td>
                                    <td className="p-2 font-mono text-amber-300">{k.degreeStr}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </CardContent>
                        </Card>
                      )}
                    </div>

                    {generatedData.aspects && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 text-base">भाव मध्य एवं ग्रह दृष्टि सारणी</CardTitle>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-purple-900/15 text-purple-200">
                              <tr>
                                <th className="p-2.5">ग्रह</th>
                                <th className="p-2.5">स्थित भाव</th>
                                <th className="p-2.5">भाव मध्य</th>
                                <th className="p-2.5">दृष्टि भाव</th>
                                <th className="p-2.5">दृष्ट ग्रह</th>
                              </tr>
                            </thead>
                            <tbody>
                              {generatedData.aspects.map((a: any) => (
                                <tr key={a.planet} className="border-b border-purple-900/10">
                                  <td className="p-2.5 font-bold text-slate-200">{a.planetHindi}</td>
                                  <td className="p-2.5 text-purple-300">भाव {a.fromHouse}</td>
                                  <td className="p-2.5 font-mono text-slate-300">{a.bhavaMadhyaDegStr}</td>
                                  <td className="p-2.5 text-sky-300">{a.aspectedHouses.map((h: number) => `${h}वां`).join(', ')}</td>
                                  <td className="p-2.5 text-amber-300">{a.aspectedPlanetsHindi.length ? a.aspectedPlanetsHindi.join(', ') : '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>

                  {/* NEW TAB: Gochar, Avakahada, Ghatak & Shubh-Ashubh */}
                  <TabsContent value="transit" className="mt-4 space-y-4">
                    {generatedData.gochar && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 text-base">
                            वर्तमान गोचर चक्र एवं फलादेश ({generatedData.gochar.transitDateStr})
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                          <div className="max-w-[300px] mx-auto w-full">
                            <KundaliChart planets={generatedData.gochar.gocharPlanets} title="" />
                          </div>
                          <div className="lg:col-span-2 overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-purple-900/15 text-purple-200">
                                <tr>
                                  <th className="p-2">ग्रह</th>
                                  <th className="p-2">गोचर राशि</th>
                                  <th className="p-2">चन्द्र से भाव</th>
                                  <th className="p-2">फल</th>
                                  <th className="p-2">संक्षिप्त प्रभाव</th>
                                </tr>
                              </thead>
                              <tbody>
                                {generatedData.gochar.rows.map((r: any) => (
                                  <tr key={r.planet} className="border-b border-purple-900/10">
                                    <td className="p-2 font-bold text-slate-200">{r.planetHindi}</td>
                                    <td className="p-2 text-slate-300">{r.transitSignHindi} {r.degree}°{r.retrograde ? ' (व)' : ''}</td>
                                    <td className="p-2 text-purple-300 font-semibold">भाव {r.houseFromMoon}</td>
                                    <td className={`p-2 font-bold ${r.status === 'शुभ' ? 'text-emerald-400' : r.status === 'मध्यम' ? 'text-amber-300' : 'text-rose-400'}`}>{r.status}</td>
                                    <td className="p-2 text-slate-300">{r.effect}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {generatedData.avakahadaGhatak && (
                        <>
                          <Card className="bg-purple-950/5 border-purple-900/20">
                            <CardHeader>
                              <CardTitle className="text-purple-300 text-base">अवकहड़ा चक्र</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-2.5 text-xs">
                              {generatedData.avakahadaGhatak.avakahada.map((item: any) => (
                                <div key={item.label} className="bg-black/25 p-2.5 rounded border border-purple-900/20">
                                  <span className="text-muted-foreground block text-[10px]">{item.label}</span>
                                  <span className="font-semibold text-slate-100">{item.value}</span>
                                </div>
                              ))}
                            </CardContent>
                          </Card>

                          <Card className="bg-purple-950/5 border-purple-900/20">
                            <CardHeader>
                              <CardTitle className="text-rose-300 text-base">घातक चक्र (सावधानी समय)</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-2.5 text-xs">
                              {generatedData.avakahadaGhatak.ghatak.map((item: any) => (
                                <div key={item.label} className="bg-black/25 p-2.5 rounded border border-rose-900/20">
                                  <span className="text-muted-foreground block text-[10px]">{item.label}</span>
                                  <span className="font-semibold text-rose-200">{item.value}</span>
                                </div>
                              ))}
                            </CardContent>
                          </Card>
                        </>
                      )}
                    </div>

                    {generatedData.shubhAshubh && (
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-emerald-300 text-base">शुभ-अशुभ विचार</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                          <div className="bg-black/25 p-3 rounded border border-emerald-900/20">
                            <span className="text-muted-foreground block text-[10px]">शुभ / कारक ग्रह</span>
                            <span className="font-semibold text-emerald-300">{generatedData.shubhAshubh.favourablePlanets}</span>
                          </div>
                          <div className="bg-black/25 p-3 rounded border border-emerald-900/20">
                            <span className="text-muted-foreground block text-[10px]">योगकारक ग्रह</span>
                            <span className="font-semibold text-emerald-300">{generatedData.shubhAshubh.yogakaraka}</span>
                          </div>
                          <div className="bg-black/25 p-3 rounded border border-rose-900/20">
                            <span className="text-muted-foreground block text-[10px]">मारक एवं बाधक स्थान</span>
                            <span className="font-semibold text-rose-300">{generatedData.shubhAshubh.marakaPlanets} • {generatedData.shubhAshubh.badhakaDetails}</span>
                          </div>
                          <div className="bg-black/25 p-3 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block text-[10px]">शुभ दिन व भाग्यांक</span>
                            <span className="font-semibold text-slate-100">{generatedData.shubhAshubh.favourableDays} • अंक: {generatedData.shubhAshubh.luckyNumbers}</span>
                          </div>
                          <div className="bg-black/25 p-3 rounded border border-purple-900/20">
                            <span className="text-muted-foreground block text-[10px]">शुभ धातु व रत्न</span>
                            <span className="font-semibold text-amber-300">{generatedData.shubhAshubh.favourableMetals} • {generatedData.shubhAshubh.favourableGems}</span>
                          </div>
                          <div className="bg-black/25 p-3 rounded border border-rose-900/20">
                            <span className="text-muted-foreground block text-[10px]">सावधानी / अशुभ विचार</span>
                            <span className="font-semibold text-slate-200">{generatedData.shubhAshubh.unfavourableSummary}</span>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>

                  <TabsContent value="yogas" className="mt-4">
                    <div className="space-y-4">
                      {/* Doshas */}
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 flex items-center">
                            <ShieldAlert className="mr-2 text-rose-500" />
                            {language === 'en' ? 'Option Dosha Analysis' : 'प्रमुख कुण्डली दोष परीक्षण'}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {generatedData.doshas.map((d: any, idx: number) => (
                            <div key={idx} className="border-b border-purple-900/10 pb-3 last:border-b-0 last:pb-0">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold text-slate-200">{d.name}</span>
                                <span className={`px-2 py-0.5 rounded text-xs ${d.status.includes('Absent') || d.status.includes('नहीं')
                                  ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/40'
                                  : 'bg-rose-950/30 text-rose-400 border border-rose-900/40'
                                  }`}>
                                  {d.status}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground font-medium">
                                <span className="text-purple-400 font-semibold">{language === 'en' ? 'Remedy: ' : 'निवारण उपाय: '}</span>
                                {d.remedy}
                              </p>
                            </div>
                          ))}
                        </CardContent>
                      </Card>

                      {/* Active & Detailed Planetary Yogas */}
                      <Card className="bg-purple-950/5 border-purple-900/20">
                        <CardHeader>
                          <CardTitle className="text-purple-300 flex items-center">
                            <Sparkles className="mr-2 text-amber-500" />
                            {language === 'en' ? 'Yogas Forming in This Kundali (Detailed)' : 'इस कुंडली में बन रहे योग एवं उनका विस्तृत वर्णन'}
                          </CardTitle>
                          <CardDescription>
                            {language === 'en'
                              ? 'Classical BPHS Rajayogas, Dhana Yogas, Mahapurusha, Chandra-Surya and special combinations evaluated for this birth chart.'
                              : 'बृहत्पाराशर होराशास्त्र के अनुसार कुंडली में बन रहे सभी राजयोग, धनयोग, पञ्च महापुरुष, चंद्र-सूर्य एवं विशेष योगों का कारण सहित विस्तृत विवरण।'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                          {(() => {
                            const allYogas: any[] = generatedData.yogas || [];
                            const activeYogas = allYogas.filter(y => y.present);
                            const absentYogas = allYogas.filter(y => !y.present);
                            return (
                              <>
                                {activeYogas.length > 0 ? (
                                  <div className="space-y-3.5">
                                    {activeYogas.map((y: any, idx: number) => {
                                      const isChallenging = y.category === 'Challenging';
                                      return (
                                        <div
                                          key={y.id || idx}
                                          className={`p-4 rounded-xl border ${
                                            isChallenging
                                              ? 'bg-amber-950/15 border-amber-700/35'
                                              : 'bg-purple-950/25 border-purple-500/30'
                                          } space-y-2`}
                                        >
                                          <div className="flex flex-wrap justify-between items-center gap-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span className="font-bold text-sm text-slate-100">{y.name}</span>
                                              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/50 text-purple-200 border border-purple-700/40">
                                                {y.categoryHindi}
                                              </span>
                                            </div>
                                            <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
                                              isChallenging
                                                ? 'bg-amber-950/40 text-amber-300 border-amber-600/40'
                                                : 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40'
                                            }`}>
                                              {isChallenging ? 'सक्रिय (सावधानी/उपाय)' : `पूर्ण सक्रिय • ${y.strength}`}
                                            </span>
                                          </div>
                                          <div className="text-xs text-sky-200/95 bg-black/30 px-3 py-2 rounded border border-purple-900/20">
                                            <span className="font-semibold text-sky-300">कुंडली में निर्माण कारण: </span>
                                            {y.formationReason}
                                          </div>
                                          <p className="text-xs text-slate-300 leading-relaxed">
                                            <span className="font-semibold text-purple-300">विस्तृत फल एवं प्रभाव: </span>
                                            {y.detailedEffect}
                                          </p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <p className="text-xs text-muted-foreground">
                                    {language === 'en' ? 'No special classical Yogas detected in this chart.' : 'इस कुंडली में कोई विशेष योग नहीं बन रहा है।'}
                                  </p>
                                )}

                                {absentYogas.length > 0 && (
                                  <div className="pt-4 border-t border-purple-900/20">
                                    <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                                      {language === 'en' ? 'Other Checked Yogas (Not Formed)' : 'अन्य प्रमुख योग स्थिति (इस कुंडली में नहीं बन रहे)'}
                                    </h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                      {absentYogas.map((y: any, idx: number) => (
                                        <div key={y.id || idx} className="p-2.5 rounded-lg bg-black/20 border border-purple-900/15 text-xs">
                                          <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className="font-medium text-slate-300">{y.name}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700/40 shrink-0">
                                              अनुपस्थित
                                            </span>
                                          </div>
                                          <p className="text-[11px] text-slate-400">{y.formationReason}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="dashas" className="mt-4">
                    <Card className="bg-purple-950/5 border-purple-900/20">
                      <CardHeader>
                        <CardTitle className="text-purple-300 flex items-center">
                          <Calendar className="mr-2 text-purple-400" />
                          {language === 'en' ? 'Vimshottari Mahadasha, Antardasha & Pratyantardasha' : 'विंशोत्तरी महादशा, अंतर्दशा एवं प्रत्यंतर्दशा पूर्ण विवरण'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'en'
                            ? "Click any Mahadasha to view its 9 Antardashas, and click any Antardasha to view all Pratyantardashas."
                            : "किसी भी महादशा पर क्लिक करके उसकी अंतर्दशा (भुक्ति) और किसी भी अंतर्दशा पर क्लिक करके उसकी प्रत्यंतर्दशा देखें।"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {(() => {
                          const dashas: any[] = generatedData.dashas || [];
                          const nowMs = Date.now();
                          const activeMaha = dashas.find(d => nowMs >= d.startMs && nowMs < d.endMs) || dashas[0];
                          const activeAntar = activeMaha?.antardashas?.find((a: any) => nowMs >= a.startMs && nowMs < a.endMs) || activeMaha?.antardashas?.[0];
                          const activePrat = activeAntar?.pratyantardashas?.find((p: any) => nowMs >= p.startMs && nowMs < p.endMs) || activeAntar?.pratyantardashas?.[0];
                          const selMaha = dashas[selectedMahaIdx] || dashas[0];
                          const selAntars: any[] = selMaha?.antardashas || [];
                          const selAntar = selAntars[selectedAntarIdx] || selAntars[0];
                          const selPrats: any[] = selAntar?.pratyantardashas || [];

                          return (
                            <>
                              {/* Current Running Dasha Banner */}
                              {activeMaha && activeAntar && (
                                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/50 to-indigo-950/40 border border-purple-500/30 space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                                      {language === 'en' ? 'Current Active Dasha (Today)' : 'वर्तमान सक्रिय दशा स्थिति (आज)'}
                                    </span>
                                    <span className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-semibold">
                                      {getPlanetLabel(activeMaha.planet)} → {getPlanetLabel(activeAntar.planet)}
                                      {activePrat ? ` → ${getPlanetLabel(activePrat.planet)}` : ''}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs pt-1">
                                    <div className="bg-black/30 p-2 rounded border border-purple-900/30">
                                      <span className="text-slate-400 block text-[10px]">{language === 'en' ? 'Mahadasha' : 'महादशा'}</span>
                                      <span className="font-bold text-slate-100">{getPlanetLabel(activeMaha.planet)}</span>
                                      <span className="text-[11px] text-purple-300 block">{activeMaha.startDate} – {activeMaha.endDate}</span>
                                    </div>
                                    <div className="bg-black/30 p-2 rounded border border-purple-900/30">
                                      <span className="text-slate-400 block text-[10px]">{language === 'en' ? 'Antardasha (Bhukti)' : 'अंतर्दशा (भुक्ति)'}</span>
                                      <span className="font-bold text-slate-100">{getPlanetLabel(activeAntar.planet)}</span>
                                      <span className="text-[11px] text-sky-300 block">{activeAntar.startDate} – {activeAntar.endDate}</span>
                                    </div>
                                    {activePrat && (
                                      <div className="bg-black/30 p-2 rounded border border-purple-900/30">
                                        <span className="text-slate-400 block text-[10px]">{language === 'en' ? 'Pratyantardasha' : 'प्रत्यंतर्दशा'}</span>
                                        <span className="font-bold text-slate-100">{getPlanetLabel(activePrat.planet)}</span>
                                        <span className="text-[11px] text-emerald-300 block">{activePrat.startDate} – {activePrat.endDate} ({activePrat.durationDays} {language === 'en' ? 'days' : 'दिन'})</span>
                                      </div>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-300 leading-relaxed pt-1">{activeAntar.effect}</p>
                                </div>
                              )}

                              {/* Level 1: All 9 Mahadashas */}
                              <div>
                                <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-3">
                                  {language === 'en' ? '1. Select Mahadasha (120-Year Cycle)' : '1. महादशा चुनें (120 वर्षीय पूर्ण चक्र)'}
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                  {dashas.map((d: any, idx: number) => {
                                    const isCurrent = nowMs >= d.startMs && nowMs < d.endMs;
                                    const isSelected = idx === selectedMahaIdx;
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => {
                                          setSelectedMahaIdx(idx);
                                          const aActive = (d.antardashas || []).findIndex((a: any) => nowMs >= a.startMs && nowMs < a.endMs);
                                          setSelectedAntarIdx(aActive >= 0 ? aActive : 0);
                                        }}
                                        className={`text-left p-3 rounded-lg border transition-all ${
                                          isSelected
                                            ? 'bg-purple-900/40 border-purple-400 ring-1 ring-purple-400/50'
                                            : 'bg-black/30 border-purple-900/30 hover:border-purple-600/50'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                                            {getPlanetLabel(d.planet)}
                                            {isCurrent && (
                                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                                {language === 'en' ? 'Active' : 'सक्रिय'}
                                              </span>
                                            )}
                                          </span>
                                          {isSelected ? <ChevronDown className="h-4 w-4 text-purple-300" /> : <ChevronRight className="h-4 w-4 text-slate-500" />}
                                        </div>
                                        <div className="text-[11px] text-purple-300 mt-1">{d.startDate} – {d.endDate}</div>
                                        <div className="text-[10px] text-muted-foreground mt-0.5">{d.durationLabel || `${d.durationYears.toFixed(1)} वर्ष`}</div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Level 2: Antardashas under Selected Mahadasha */}
                              {selMaha && (
                                <div className="border-t border-purple-900/30 pt-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                    <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                                      {language === 'en'
                                        ? `2. Antardashas in ${selMaha.planet} Mahadasha`
                                        : `2. ${getPlanetLabel(selMaha.planet)} महादशा में अंतर्दशा (भुक्ति)`}
                                    </h4>
                                    <span className="text-[11px] text-muted-foreground">{selMaha.effect}</span>
                                  </div>
                                  <div className="overflow-x-auto rounded-lg border border-purple-900/30">
                                    <table className="w-full text-xs text-left">
                                      <thead className="bg-purple-950/60 text-purple-200">
                                        <tr>
                                          <th className="p-2.5">{language === 'en' ? 'MD / AD Lord' : 'महादशा / अंतर्दशा'}</th>
                                          <th className="p-2.5">{language === 'en' ? 'Duration' : 'अवधि'}</th>
                                          <th className="p-2.5">{language === 'en' ? 'Start Date' : 'प्रारंभ तिथि'}</th>
                                          <th className="p-2.5">{language === 'en' ? 'End Date' : 'समाप्ति तिथि'}</th>
                                          <th className="p-2.5 hidden md:table-cell">{language === 'en' ? 'Indicative Effect' : 'फल संकेत'}</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-purple-900/20">
                                        {selAntars.map((a: any, aIdx: number) => {
                                          const isACurrent = nowMs >= a.startMs && nowMs < a.endMs;
                                          const isASelected = aIdx === selectedAntarIdx;
                                          return (
                                            <tr
                                              key={aIdx}
                                              onClick={() => setSelectedAntarIdx(aIdx)}
                                              className={`cursor-pointer transition-colors ${
                                                isASelected
                                                  ? 'bg-sky-950/50 text-sky-100'
                                                  : 'bg-black/20 hover:bg-purple-950/30 text-slate-200'
                                              }`}
                                            >
                                              <td className="p-2.5 font-semibold whitespace-nowrap">
                                                <span className="flex items-center gap-1.5">
                                                  {PLANET_HINDI[selMaha.planet] || selMaha.planet} / {PLANET_HINDI[a.planet] || a.planet}
                                                  <span className="text-[10px] text-slate-400">({selMaha.planet}-{a.planet})</span>
                                                  {isACurrent && (
                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                                      {language === 'en' ? 'Now' : 'वर्तमान'}
                                                    </span>
                                                  )}
                                                </span>
                                              </td>
                                              <td className="p-2.5 whitespace-nowrap text-slate-300">{a.durationLabel}</td>
                                              <td className="p-2.5 whitespace-nowrap text-purple-300">{a.startDate}</td>
                                              <td className="p-2.5 whitespace-nowrap text-purple-300">{a.endDate}</td>
                                              <td className="p-2.5 text-[11px] text-slate-400 hidden md:table-cell max-w-xs">{a.effect}</td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}

                              {/* Level 3: Pratyantardashas under Selected Antardasha */}
                              {selAntar && (
                                <div className="border-t border-purple-900/30 pt-4">
                                  <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-3">
                                    {language === 'en'
                                      ? `3. Pratyantardashas in ${selMaha.planet}-${selAntar.planet}`
                                      : `3. ${getPlanetLabel(selMaha.planet)} → ${getPlanetLabel(selAntar.planet)} में प्रत्यंतर्दशा विवरण`}
                                  </h4>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                    {selPrats.map((p: any, pIdx: number) => {
                                      const isPCurrent = nowMs >= p.startMs && nowMs < p.endMs;
                                      return (
                                        <div
                                          key={pIdx}
                                          className={`p-2.5 rounded-lg border text-xs ${
                                            isPCurrent
                                              ? 'bg-emerald-950/40 border-emerald-400/60'
                                              : 'bg-black/25 border-purple-900/25'
                                          }`}
                                        >
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-100">
                                              {PLANET_HINDI[selMaha.planet] || selMaha.planet}-{PLANET_HINDI[selAntar.planet] || selAntar.planet}-{PLANET_HINDI[p.planet] || p.planet}
                                            </span>
                                            <span className="text-[10px] text-slate-400">
                                              {p.durationDays} {language === 'en' ? 'days' : 'दिन'}
                                            </span>
                                          </div>
                                          <div className="text-[11px] text-emerald-300 mt-1 flex items-center justify-between">
                                            <span>{p.startDate} – {p.endDate}</span>
                                            {isPCurrent && (
                                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-200 font-semibold">
                                                {language === 'en' ? 'Active' : 'सक्रिय'}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Comprehensive Bhavishyafal / Predictions */}
                  <TabsContent value="bhavishyafal" className="mt-4">
                    <Card className="bg-purple-950/5 border-purple-900/20">
                      <CardHeader>
                        <CardTitle className="text-purple-300 flex items-center">
                          <FileText className="mr-2 text-purple-400 animate-pulse" />
                          {language === 'en' ? 'Complete Horoscope & Bhavishyafal Report' : 'संपूर्ण जन्मपत्रिका भविष्यफल (पूर्ण विवरण)'}
                        </CardTitle>
                        <CardDescription>
                          {language === 'en'
                            ? 'Comprehensive predictions covering Dasha, Lucky Traits, 10 Life Domains, All 9 Planets, and All 12 Houses'
                            : 'लग्न, चंद्र, सूर्य, वर्तमान दशा, शुभ तत्व, दसों जीवन क्षेत्र, नवग्रह फल एवं द्वादश भावों का पूर्ण विश्लेषण'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6 pt-2">
                        {/* Lucky Attributes & Deity Card */}
                        {generatedData.predictions.luckyAttributes && (
                          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/30 to-purple-950/30 border border-amber-500/25">
                            <h4 className="font-bold text-amber-300 text-sm mb-3 flex items-center gap-2">
                              <Sparkles className="h-4 w-4" />
                              {language === 'en' ? 'Lucky Elements & Ishta Devta' : 'शुभ तत्व, भाग्यांक एवं इष्ट देव'}
                            </h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">लग्न स्वामी (Lagna Lord)</span>
                                <span className="font-semibold text-slate-100">{generatedData.predictions.luckyAttributes.lagnaLord}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">शुभ वार (Lucky Days)</span>
                                <span className="font-semibold text-slate-100">{generatedData.predictions.luckyAttributes.luckyDay}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">शुभ रंग (Lucky Colors)</span>
                                <span className="font-semibold text-slate-100">{generatedData.predictions.luckyAttributes.luckyColors}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">भाग्यांक (Lucky Numbers)</span>
                                <span className="font-semibold text-amber-300">{generatedData.predictions.luckyAttributes.luckyNumber}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">भाग्य रत्न (Lucky Gem)</span>
                                <span className="font-semibold text-emerald-300">{generatedData.predictions.luckyAttributes.luckyGem}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20">
                                <span className="text-slate-400 block text-[10px]">इष्ट देव (Ishta Devta)</span>
                                <span className="font-semibold text-purple-200">{generatedData.predictions.luckyAttributes.deity}</span>
                              </div>
                              <div className="bg-black/30 p-2.5 rounded border border-purple-900/20 sm:col-span-2">
                                <span className="text-slate-400 block text-[10px]">शुभ मंत्र (Daily Mantra)</span>
                                <span className="font-semibold text-amber-200">{generatedData.predictions.luckyAttributes.mantra}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Current Dasha Prediction */}
                        {generatedData.predictions.currentDashaPrediction && (
                          <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/30">
                            <h4 className="font-bold text-purple-200 text-sm mb-1.5 flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-purple-400" />
                              वर्तमान दशा-अंतर्दशा फलादेश (Current Period Forecast)
                            </h4>
                            <p className="text-xs text-slate-200 leading-relaxed">{generatedData.predictions.currentDashaPrediction}</p>
                          </div>
                        )}

                        {/* Core Lagna / Moon / Sun */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-purple-950/20 p-4 rounded-xl border border-purple-900/10">
                            <span className="text-xs text-amber-400 font-bold block mb-1">लग्न फलादेश (Lagna & Personality)</span>
                            <p className="text-xs text-slate-300 leading-relaxed">{generatedData.predictions.lagnaPrediction}</p>
                          </div>

                          <div className="bg-purple-950/20 p-4 rounded-xl border border-purple-900/10">
                            <span className="text-xs text-sky-400 font-bold block mb-1">चंद्र राशि फलादेश (Mind & Emotions)</span>
                            <p className="text-xs text-slate-300 leading-relaxed">{generatedData.predictions.moonPrediction}</p>
                          </div>

                          <div className="bg-purple-950/20 p-4 rounded-xl border border-purple-900/10">
                            <span className="text-xs text-orange-400 font-bold block mb-1">सूर्य राशि फलादेश (Soul & Ambition)</span>
                            <p className="text-xs text-slate-300 leading-relaxed">{generatedData.predictions.sunPrediction}</p>
                          </div>
                        </div>

                        <Separator className="bg-purple-900/20" />

                        {/* 7 Detailed Life Domains */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                              स्वास्थ्य एवं जीवन शक्ति (Health & Vitality)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.healthPrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-purple-500 mr-2" />
                              वित्त, धन एवं संपत्ति (Finance & Wealth)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.wealthPrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2" />
                              करियर, नौकरी एवं व्यवसाय (Career & Profession)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.careerPrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-pink-500 mr-2" />
                              विवाह, प्रेम एवं दाम्पत्य (Marriage & Relationships)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.marriagePrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-sky-500 mr-2" />
                              शिक्षा एवं बौद्धिक क्षमता (Education & Intellect)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.educationPrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-amber-500 mr-2" />
                              परिवार, माता-पिता एवं संतान (Family & Children)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.familyAndChildrenPrediction}</p>
                          </div>

                          <div className="p-3.5 bg-purple-950/10 rounded-lg border border-purple-900/15 md:col-span-2">
                            <h4 className="font-semibold text-purple-300 text-sm mb-1.5 flex items-center">
                              <span className="w-2 h-2 rounded-full bg-teal-400 mr-2" />
                              भाग्य, विदेश यात्रा एवं आध्यात्म (Luck, Foreign & Spirituality)
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed pl-4">{generatedData.predictions.foreignAndSpiritualityPrediction}</p>
                          </div>
                        </div>

                        <Separator className="bg-purple-900/20" />

                        {/* Navagraha Effects (All 9 Planets) */}
                        {generatedData.predictions.planetEffects?.length > 0 && (
                          <div>
                            <h4 className="font-bold text-purple-300 text-sm mb-3">
                              नवग्रह स्थिति एवं व्यक्तिगत फल विवरण (Navagraha Analysis)
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {generatedData.predictions.planetEffects.map((pe: any) => (
                                <div key={pe.planet} className="p-3 rounded-lg bg-black/25 border border-purple-900/25 space-y-1">
                                  <div className="flex flex-wrap items-center justify-between gap-1">
                                    <span className="font-bold text-xs text-purple-200">
                                      {pe.planetHindi} ({pe.planet}) • {pe.signHindi} (भाव {pe.house})
                                    </span>
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950/60 border border-purple-700/30 text-amber-300">
                                      {pe.dignity}{pe.retrograde ? ' • वक्री' : ''}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-relaxed">{pe.effect}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <Separator className="bg-purple-900/20" />

                        {/* 12 Bhavas Analysis */}
                        {generatedData.predictions.housePredictions?.length > 0 && (
                          <div>
                            <h4 className="font-bold text-purple-300 text-sm mb-3">
                              द्वादश भाव संपूर्ण फलादेश (All 12 Houses / Bhava Phal)
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {generatedData.predictions.housePredictions.map((hp: any) => (
                                <div key={hp.house} className="p-3 rounded-lg bg-black/25 border border-purple-900/25 space-y-1">
                                  <div className="flex flex-wrap items-center justify-between gap-1">
                                    <span className="font-bold text-xs text-sky-300">{hp.bhavaName}</span>
                                    <span className="text-[10px] text-purple-300 font-semibold">
                                      राशि: {hp.signHindi}
                                      {hp.planetsInHouse.length > 0 ? ` • ग्रह: ${hp.planetsInHouse.map((n: string) => PLANET_HINDI[n] || n).join(', ')}` : ''}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-relaxed">{hp.prediction}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="remedies" className="mt-4">
                    <Card className="bg-purple-950/5 border-purple-900/20">
                      <CardHeader>
                        <CardTitle className="text-purple-300 flex items-center">
                          <Award className="mr-2 text-emerald-400" />
                          {language === 'en' ? 'Lal Kitab Remedies & Gems' : 'लाल किताब उपाय एवं रत्न परामर्श'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-purple-950/20 p-3.5 rounded-lg border border-purple-900/10">
                            <span className="font-semibold text-purple-300 text-sm block mb-1">
                              {language === 'en' ? 'Gemstone Recommendation' : 'भाग्यशाली रत्न परामर्श'}
                            </span>
                            <p className="text-xs text-slate-300">
                              {generatedData.panchang.nakshatraNum % 3 === 0
                                ? (language === 'en' ? 'Pukhraj (Yellow Sapphire) for wisdom, career, and luck' : 'पुखराज रत्न धारण करें - स्वास्थ्य, भाग्य और शिक्षा में प्रगति दिलाता है।')
                                : generatedData.panchang.nakshatraNum % 3 === 1
                                  ? (language === 'en' ? 'Moti (Pearl) for calm mind and emotional balance' : 'मोती रत्न धारण करें - मानसिक शांति और एकाग्रता बढ़ाता है।')
                                  : (language === 'en' ? 'Moonga (Red Coral) for energy and removing obstacles' : 'मूंगा रत्न धारण करें - साहस प्रदान करता है और शत्रुओं पर विजय दिलाता है।')}
                            </p>
                          </div>

                          <div className="bg-purple-950/20 p-3.5 rounded-lg border border-purple-900/10">
                            <span className="font-semibold text-purple-300 text-sm block mb-1">
                              {language === 'en' ? 'Charity & Donation (दान)' : 'दान-पुण्य उपाय'}
                            </span>
                            <p className="text-xs text-slate-300">
                              {language === 'en'
                                ? "Donate grains (saptadhanya) to birds on Wednesdays. Feed green grass to cows."
                                : "बुधवार के दिन पक्षियों को सात प्रकार के अनाज खिलाएं। गाय को हरा चारा खिलाना अत्यंत शुभ है।"}
                            </p>
                          </div>

                          <div className="bg-purple-950/20 p-3.5 rounded-lg border border-purple-900/10">
                            <span className="font-semibold text-purple-300 text-sm block mb-1">
                              {language === 'en' ? 'Lucky Colors & Directions' : 'शुभ रंग एवं शुभ दिशा'}
                            </span>
                            <p className="text-xs text-slate-300">
                              {language === 'en'
                                ? "Lucky Color: Yellow/Green | Favorable Direction: North-East"
                                : "शुभ रंग: पीला, हल्का हरा | अनुकूल दिशा: ईशान कोण (North-East)"}
                            </p>
                          </div>

                          <div className="bg-purple-950/20 p-3.5 rounded-lg border border-purple-900/10">
                            <span className="font-semibold text-purple-300 text-sm block mb-1">
                              {language === 'en' ? 'Mantra & Daily Practice' : 'दैनिक मंत्र साधना'}
                            </span>
                            <p className="text-xs text-slate-300 font-mono">
                              {language === 'en'
                                ? "Chant 'Om Gram Greem Groum Sah Gurave Namah' 108 times daily."
                                : "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः - प्रतिदिन कम से कम 108 बार जाप करें।"}
                            </p>
                          </div>
                        </div>

                        {/* Sankalpa lock */}
                        <div className="mt-4 bg-purple-950/30 p-4 rounded border border-purple-800/20">
                          <span className="text-xs text-purple-400 font-semibold uppercase block mb-1">
                            {language === 'en' ? 'Vedic Time Stamp (Sankalpa Mantra)' : 'वैदिक काल-GPS मंत्र (संकल्प)'}
                          </span>
                          <p className="text-xs text-slate-400 leading-relaxed font-sans">{generatedData.sankalpa}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PRINT LAYOUT (Hidden on Screen) */}
      <div className="print-only p-8 text-black bg-white select-text w-full max-w-full">
        {generatedData && (
          <div className="space-y-8 text-black">
            {/* Page 1: Cover & Birth Details */}
            <div className="text-center border-b-4 border-purple-800 pb-6 mb-8">
              <h1 className="text-4xl font-extrabold text-purple-900 tracking-wide uppercase">
                {language === 'en' ? 'Janam Kundali Report' : 'वैदिक जन्म कुंडली प्रतिवेदन'}
              </h1>
              <p className="text-sm text-gray-600 mt-2 font-medium">
                {language === 'en' ? 'Personalized Astro-Analysis & Predictions' : 'व्यक्तिगत ज्योतिषीय विश्लेषण एवं भविष्यफल'}
              </p>
              <div className="w-24 h-1 bg-purple-600 mx-auto mt-4 rounded"></div>
            </div>

            <div className="bg-purple-50/50 p-6 rounded-xl border border-purple-200/60 mb-8 page-break-inside-avoid">
              <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-200 pb-2 mb-4">
                {language === 'en' ? 'Birth Profile Details' : 'जन्म विवरण विवरणिका'}
              </h3>
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Name' : 'नाम'}:</span>
                  <span className="font-bold text-gray-900">{formData.name}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Gender' : 'लिंग'}:</span>
                  <span className="font-bold text-gray-900">{formData.gender === 'Male' ? (language === 'en' ? 'Male' : 'पुरुष') : formData.gender === 'Female' ? (language === 'en' ? 'Female' : 'महिला') : (language === 'en' ? 'Other' : 'अन्य')}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Date of Birth' : 'जन्म तिथि'}:</span>
                  <span className="font-bold text-gray-900">{formData.birthDate.includes('-') ? formData.birthDate.split('-').reverse().join('/') : formData.birthDate}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Time of Birth' : 'जन्म समय'}:</span>
                  <span className="font-bold text-gray-900">{formData.birthTime}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Place of Birth' : 'जन्म स्थान'}:</span>
                  <span className="font-bold text-gray-900">{formData.birthPlace}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Sun Sign' : 'सूर्य राशि'}:</span>
                  <span className="font-bold text-gray-900">{getSignLabel(generatedData.panchang.rashiSun || generatedData.planets.find((p: any) => p.name === 'Sun')?.sign || '')}</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Nakshatra' : 'नक्षत्र'}:</span>
                  <span className="font-bold text-gray-900">{generatedData.panchang.nakshatra} ({generatedData.panchang.nakshatraPada} {language === 'en' ? 'Pada' : 'चरण'})</span>
                </div>
                <div className="flex justify-between border-b border-purple-100/50 py-1">
                  <span className="text-gray-500 font-medium">{language === 'en' ? 'Tithi' : 'तिथि'}:</span>
                  <span className="font-bold text-gray-900">{generatedData.panchang.tithi}</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200/60 text-xs text-amber-950 font-serif leading-relaxed text-center italic">
                <strong>{language === 'en' ? 'Sankalpa Mantra' : 'वैदिक संकल्प पाठ'}:</strong>
                <p className="mt-1">{generatedData.sankalpa}</p>
              </div>
            </div>

            {/* Birth Day Full Panchang + Avakahada/Ghatak + Shubh-Ashubh (Print) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-gray-300 mb-6 page-break-inside-avoid">
              <h3 className="font-bold text-base text-purple-900 border-b border-purple-300 pb-1.5 mb-3">
                {language === 'en' ? 'Birth Day Complete Panchang' : 'जन्म दिन का पूर्ण पञ्चाङ्ग विवरण'}
              </h3>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div><strong>वार:</strong> {generatedData.panchang.vaar}</div>
                <div><strong>संवत्:</strong> वि.सं. {generatedData.panchang.vikramSamvat} / शक {generatedData.panchang.shakaSamvat}</div>
                <div><strong>तिथि:</strong> {generatedData.panchang.tithi} {generatedData.panchang.tithiEndTime ? `(${generatedData.panchang.tithiEndTime})` : ''}</div>
                <div><strong>नक्षत्र:</strong> {generatedData.panchang.nakshatra} (चरण {generatedData.panchang.nakshatraPada})</div>
                <div><strong>योग:</strong> {generatedData.panchang.yoga}</div>
                <div><strong>करण:</strong> {generatedData.panchang.karana}</div>
                <div><strong>मास:</strong> {generatedData.panchang.lunarMonth} / {generatedData.panchang.solarMonth}</div>
                <div><strong>अयन/ऋतु:</strong> {generatedData.panchang.ayan === 'Uttarayana' ? 'उत्तरायण' : 'दक्षिणायन'} • {generatedData.panchang.ritu}</div>
                <div><strong>सूर्योदय/स्त:</strong> {generatedData.panchang.sunrise} / {generatedData.panchang.sunset}</div>
                <div><strong>दिनमान:</strong> {generatedData.panchang.divamaan}</div>
                <div><strong>रात्रिमान:</strong> {generatedData.panchang.ratrimaan}</div>
                <div><strong>गुलिक/मांडी:</strong> {generatedData.panchang.gulikaTime}</div>
              </div>
            </div>

            {generatedData.avakahadaGhatak && (
              <div className="grid grid-cols-2 gap-4 mb-6 text-xs page-break-inside-avoid">
                <div className="border border-gray-300 rounded-lg p-3 bg-white">
                  <h4 className="font-bold text-purple-900 border-b border-gray-200 pb-1 mb-2">अवकहड़ा चक्र</h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {generatedData.avakahadaGhatak.avakahada.map((a: any) => (
                      <div key={a.label}><strong>{a.label}:</strong> {a.value}</div>
                    ))}
                  </div>
                </div>
                <div className="border border-gray-300 rounded-lg p-3 bg-white">
                  <h4 className="font-bold text-rose-800 border-b border-gray-200 pb-1 mb-2">घातक चक्र एवं शुभ-अशुभ</h4>
                  <div className="grid grid-cols-2 gap-1.5">
                    {generatedData.avakahadaGhatak.ghatak.map((g: any) => (
                      <div key={g.label}><strong>{g.label}:</strong> {g.value}</div>
                    ))}
                  </div>
                  {generatedData.shubhAshubh && (
                    <div className="mt-2 pt-1.5 border-t border-gray-200 space-y-0.5 text-[10.5px]">
                      <div><strong>शुभ ग्रह:</strong> {generatedData.shubhAshubh.favourablePlanets} • <strong>योगकारक:</strong> {generatedData.shubhAshubh.yogakaraka}</div>
                      <div><strong>मारक:</strong> {generatedData.shubhAshubh.marakaPlanets} • <strong>{generatedData.shubhAshubh.badhakaDetails}</strong></div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Page 1 Break */}
            <div className="page-break-before" />

            {/* Page 2: Full Grah Sthiti + Chalit Talika + Upagrahas */}
            <div className="page-break-inside-avoid">
              <h3 className="font-bold text-xl text-purple-900 border-b-2 border-purple-800 pb-2 mb-4 uppercase tracking-wide">
                {language === 'en' ? 'Full Grah Sthiti (Degrees, Nakshatra, Dignity)' : 'संपूर्ण ग्रह स्थिति तालिका (अंश-कला-विकला, नक्षत्र, अस्त व बल)'}
              </h3>
              <table className="w-full text-[11px] text-left border-collapse border border-gray-300 shadow-sm rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-purple-900 text-white">
                    <th className="border border-gray-300 p-2 font-semibold">ग्रह</th>
                    <th className="border border-gray-300 p-2 font-semibold">राशि</th>
                    <th className="border border-gray-300 p-2 font-semibold">अंश-कला-विकला</th>
                    <th className="border border-gray-300 p-2 font-semibold">नक्षत्र (चरण)</th>
                    <th className="border border-gray-300 p-2 font-semibold">स्वामी</th>
                    <th className="border border-gray-300 p-2 font-semibold text-center">भाव</th>
                    <th className="border border-gray-300 p-2 font-semibold">अवस्था</th>
                    <th className="border border-gray-300 p-2 font-semibold">बल</th>
                  </tr>
                </thead>
                <tbody>
                  {(generatedData.fullGrahSthiti || []).map((g: any, idx: number) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                      <td className="border border-gray-300 p-2 font-bold text-purple-950">{g.nameHindi}</td>
                      <td className="border border-gray-300 p-2 text-gray-800">{g.signHindi}</td>
                      <td className="border border-gray-300 p-2 font-mono text-gray-700">{g.dms}</td>
                      <td className="border border-gray-300 p-2 text-gray-800">{g.nakshatraHindi} ({g.pada})</td>
                      <td className="border border-gray-300 p-2 text-gray-800">{g.nakshatraLordHindi}</td>
                      <td className="border border-gray-300 p-2 text-center text-purple-800 font-bold">{g.house}</td>
                      <td className="border border-gray-300 p-2">{g.retrograde ? 'वक्री' : 'मार्गी'}{g.isCombust ? ' / अस्त' : ''}</td>
                      <td className="border border-gray-300 p-2 text-gray-800">{g.dignityHindi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {generatedData.chalit?.bhavaTable && (
                <div className="mt-6">
                  <h4 className="font-bold text-purple-900 mb-2 text-base">श्रीपति भाव चलित तालिका</h4>
                  <table className="w-full text-[10.5px] text-left border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1.5">भाव</th>
                        <th className="border border-gray-300 p-1.5">राशि</th>
                        <th className="border border-gray-300 p-1.5">भाव आरंभ</th>
                        <th className="border border-gray-300 p-1.5">भाव मध्य</th>
                        <th className="border border-gray-300 p-1.5">भाव अंत</th>
                        <th className="border border-gray-300 p-1.5">स्थित ग्रह</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.chalit.bhavaTable.map((r: any, idx: number) => (
                        <tr key={r.house} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1.5 font-bold">{r.bhavaName}</td>
                          <td className="border border-gray-300 p-1.5">{r.signHindi}</td>
                          <td className="border border-gray-300 p-1.5 font-mono">{r.startStr}</td>
                          <td className="border border-gray-300 p-1.5 font-mono">{r.midStr}</td>
                          <td className="border border-gray-300 p-1.5 font-mono">{r.endStr}</td>
                          <td className="border border-gray-300 p-1.5">{r.planetsInBhava.length ? r.planetsInBhava.map((n: string) => getPlanetLabel(n)).join(', ') : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-6">
                <h4 className="font-bold text-purple-900 mb-2 text-base">अप्रकाशित उपग्रह एवं काल चक्र स्थिति</h4>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">धूम:</span><span className="text-purple-800 font-bold">{localizeDegreeSignStr(generatedData.upagrahas.dhoom, true)}</span></div>
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">व्यतिपात:</span><span className="text-purple-800 font-bold">{localizeDegreeSignStr(generatedData.upagrahas.vyatipata, true)}</span></div>
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">परिवेष:</span><span className="text-purple-800 font-bold">{localizeDegreeSignStr(generatedData.upagrahas.parivesha, true)}</span></div>
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">इन्द्रचाप:</span><span className="text-purple-800 font-bold">{localizeDegreeSignStr(generatedData.upagrahas.indrachapa, true)}</span></div>
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">उपकेतु:</span><span className="text-purple-800 font-bold">{localizeDegreeSignStr(generatedData.upagrahas.upaketu, true)}</span></div>
                  <div className="bg-gray-50 p-2 rounded border border-gray-200"><span className="text-gray-500 block">गुलिक काल:</span><span className="text-purple-800 font-bold">{generatedData.panchang.gulikaTime}</span></div>
                </div>
              </div>
            </div>

            {/* Special Charts Print: Chandra, Chalit, Karakamsa, Swamsa */}
            <div className="page-break-before" />
            <div>
              <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1.5 mb-5 uppercase">
                चन्द्र, चलित, कारकांश एवं स्वांश कुंडली चक्र
              </h3>
              <div className="grid grid-cols-2 gap-6 justify-items-center">
                <div className="w-[290px] flex flex-col items-center page-break-inside-avoid">
                  <h4 className="font-bold text-purple-900 text-xs mb-1">चन्द्र कुंडली (राशि चक्र)</h4>
                  <div className="w-[250px] h-[250px] border border-gray-300 rounded bg-white">
                    <KundaliChart planets={generatedData.moonChartPlanets} title="" />
                  </div>
                </div>
                <div className="w-[290px] flex flex-col items-center page-break-inside-avoid">
                  <h4 className="font-bold text-purple-900 text-xs mb-1">श्रीपति भाव चलित चक्र</h4>
                  <div className="w-[250px] h-[250px] border border-gray-300 rounded bg-white">
                    <KundaliChart planets={generatedData.chalit?.chalitPlanets || generatedData.planets} title="" />
                  </div>
                </div>
                {generatedData.jaimini && (
                  <>
                    <div className="w-[290px] flex flex-col items-center page-break-inside-avoid">
                      <h4 className="font-bold text-purple-900 text-xs mb-1">कारकांश कुंडली ({generatedData.jaimini.karakamsaSignHindi})</h4>
                      <div className="w-[250px] h-[250px] border border-gray-300 rounded bg-white">
                        <KundaliChart planets={generatedData.jaimini.karakamsaPlanets} title="" />
                      </div>
                    </div>
                    <div className="w-[290px] flex flex-col items-center page-break-inside-avoid">
                      <h4 className="font-bold text-purple-900 text-xs mb-1">स्वांश कुंडली ({generatedData.jaimini.karakamsaSignHindi})</h4>
                      <div className="w-[250px] h-[250px] border border-gray-300 rounded bg-white">
                        <KundaliChart planets={generatedData.jaimini.swamsaPlanets} title="" />
                      </div>
                    </div>
                  </>
                )}
              </div>
              {generatedData.jaimini && (
                <div className="mt-4 p-3 border border-purple-200 rounded bg-purple-50/40 text-xs page-break-inside-avoid">
                  <strong>जैमिनी चर कारक:</strong> {generatedData.jaimini.karakas.map((k: any) => `${k.karakaHindi}: ${k.planetHindi} (${k.signHindi})`).join(' | ')}
                  <p className="mt-1">{generatedData.jaimini.interpretation}</p>
                </div>
              )}
            </div>

            {/* Page 2 Break */}
            <div className="page-break-before" />

            {/* Page 3+: Shodashvarga Charts (D1 to D60, 4 charts cleanly per page) */}
            <div>
              {[0, 4, 8, 12].map((startIdx, pageGroupIdx) => (
                <div key={startIdx} className={pageGroupIdx > 0 ? 'page-break-before' : ''}>
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1.5 mb-5 uppercase tracking-wide">
                    {language === 'en'
                      ? `Shodashvarga Divisional Charts (Part ${pageGroupIdx + 1})`
                      : `षोडशवर्ग जन्म चक्र (डी1 से डी60) — भाग ${pageGroupIdx + 1}`}
                  </h3>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-6 justify-items-center">
                    {VARGA_CHARTS.slice(startIdx, startIdx + 4).map((vc) => (
                      <div key={vc.id} className="w-[300px] flex flex-col items-center page-break-inside-avoid">
                        <h4 className="text-center font-bold text-purple-900 text-xs mb-1">
                          {language === 'en' ? vc.nameEn : vc.name}
                        </h4>
                        <p className="text-[10px] text-amber-700 font-bold mb-2">
                          {getLagnaDescription(generatedData.vargasData[vc.id])}
                        </p>
                        <div className="w-[260px] h-[260px] border border-gray-300 rounded shadow-sm overflow-hidden bg-white">
                          <KundaliChart planets={generatedData.vargasData[vc.id]} title="" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Shadbala, Maitri, Aspects, Ashtakavarga, Prastarashtakavarga, Gochar (Print) */}
            <div className="page-break-before" />
            <div className="space-y-6">
              {generatedData.shadbala && (
                <div className="page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1 mb-2">षड्बल तालिका</h3>
                  <table className="w-full text-[10.5px] border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1.5">ग्रह</th>
                        <th className="border border-gray-300 p-1.5">स्थान</th>
                        <th className="border border-gray-300 p-1.5">दिग्</th>
                        <th className="border border-gray-300 p-1.5">काल</th>
                        <th className="border border-gray-300 p-1.5">चेष्टा</th>
                        <th className="border border-gray-300 p-1.5">नैस.</th>
                        <th className="border border-gray-300 p-1.5">दृग्</th>
                        <th className="border border-gray-300 p-1.5">कुल (विरूप/रूप)</th>
                        <th className="border border-gray-300 p-1.5">क्षमता (क्रम)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.shadbala.map((r: any, idx: number) => (
                        <tr key={r.planet} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1.5 font-bold">{r.planetHindi}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.sthanaBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.digBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.kalaBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.chestaBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.naisargikaBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.drikBala}</td>
                          <td className="border border-gray-300 p-1.5 text-center font-bold">{r.totalVirupas} / {r.totalRupas}</td>
                          <td className="border border-gray-300 p-1.5 text-center font-bold">{r.ratioPercent}% (#{r.rank})</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {generatedData.maitri && (
                <div className="page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1 mb-2">पंचधा मैत्री चक्र</h3>
                  <table className="w-full text-[10px] text-center border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1.5 text-left">ग्रह</th>
                        {generatedData.maitri.planetsHindi.map((ph: string) => <th key={ph} className="border border-gray-300 p-1.5">{ph}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.maitri.planets.map((p1: string, rIdx: number) => (
                        <tr key={p1} className={rIdx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1.5 text-left font-bold">{generatedData.maitri.planetsHindi[rIdx]}</td>
                          {generatedData.maitri.planets.map((p2: string) => (
                            <td key={p2} className="border border-gray-300 p-1.5">{generatedData.maitri.panchadha[p1]?.[p2] || '-'}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {generatedData.ashtakavarga && (
                <div className="page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1 mb-2">
                    सर्वाष्टकवर्ग एवं भिन्नाष्टकवर्ग (कुल {generatedData.ashtakavarga.sarvaTotal})
                  </h3>
                  <table className="w-full text-[9.5px] text-center border-collapse border border-gray-300 mb-4">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1 text-left">ग्रह</th>
                        {HINDI_ZODIAC_SIGNS.map(s => <th key={s} className="border border-gray-300 p-1">{s}</th>)}
                        <th className="border border-gray-300 p-1">योग</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.ashtakavarga.planetNames.map((pn: string, idx: number) => (
                        <tr key={pn} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1 text-left font-bold">{generatedData.ashtakavarga.planetNamesHindi[idx]}</td>
                          {generatedData.ashtakavarga.bhinnashtakavarga[pn].map((b: number, si: number) => <td key={si} className="border border-gray-300 p-1">{b}</td>)}
                          <td className="border border-gray-300 p-1 font-bold">{generatedData.ashtakavarga.bhinnashtakavargaTotals[pn]}</td>
                        </tr>
                      ))}
                      <tr className="bg-purple-100 font-bold">
                        <td className="border border-gray-300 p-1 text-left">सर्वाष्टक</td>
                        {generatedData.ashtakavarga.sarvashtakavarga.map((b: number, si: number) => <td key={si} className="border border-gray-300 p-1">{b}</td>)}
                        <td className="border border-gray-300 p-1">{generatedData.ashtakavarga.sarvaTotal}</td>
                      </tr>
                    </tbody>
                  </table>

                  <h4 className="font-bold text-sm text-purple-900 mb-2">प्रस्ताराष्टकवर्ग (सभी 7 ग्रह)</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {generatedData.ashtakavarga.prastarashtakavarga.map((pt: any) => (
                      <div key={pt.planet} className="page-break-inside-avoid">
                        <div className="text-[10px] font-bold text-purple-950 mb-0.5">{pt.planetHindi} प्रस्ताराष्टकवर्ग (योग: {pt.totalBindus})</div>
                        <table className="w-full text-[9px] text-center border-collapse border border-gray-300">
                          <thead>
                            <tr className="bg-gray-200">
                              <th className="border border-gray-300 p-0.5 text-left">कारक</th>
                              {HINDI_ZODIAC_SIGNS.map(s => <th key={s} className="border border-gray-300 p-0.5">{s}</th>)}
                              <th className="border border-gray-300 p-0.5">योग</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pt.contributors.map((c: any) => (
                              <tr key={c.contributor}>
                                <td className="border border-gray-300 p-0.5 text-left font-semibold">{c.contributorHindi}</td>
                                {c.bindus.map((v: number, si: number) => <td key={si} className="border border-gray-300 p-0.5">{v}</td>)}
                                <td className="border border-gray-300 p-0.5 font-bold">{c.rowTotal}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {generatedData.aspects && (
                <div className="page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1 mb-2">भाव मध्य एवं ग्रह दृष्टि सारणी</h3>
                  <table className="w-full text-[10px] border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1.5">ग्रह</th>
                        <th className="border border-gray-300 p-1.5">भाव</th>
                        <th className="border border-gray-300 p-1.5">भाव मध्य</th>
                        <th className="border border-gray-300 p-1.5">दृष्टि भाव</th>
                        <th className="border border-gray-300 p-1.5">दृष्ट ग्रह</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.aspects.map((a: any, idx: number) => (
                        <tr key={a.planet} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1.5 font-bold">{a.planetHindi}</td>
                          <td className="border border-gray-300 p-1.5 text-center">{a.fromHouse}</td>
                          <td className="border border-gray-300 p-1.5 font-mono">{a.bhavaMadhyaDegStr}</td>
                          <td className="border border-gray-300 p-1.5">{a.aspectedHouses.map((h: number) => `${h}वां`).join(', ')}</td>
                          <td className="border border-gray-300 p-1.5">{a.aspectedPlanetsHindi.length ? a.aspectedPlanetsHindi.join(', ') : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {generatedData.gochar && (
                <div className="page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1 mb-2">वर्तमान गोचर ({generatedData.gochar.transitDateStr})</h3>
                  <table className="w-full text-[10px] border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="border border-gray-300 p-1.5">ग्रह</th>
                        <th className="border border-gray-300 p-1.5">गोचर राशि</th>
                        <th className="border border-gray-300 p-1.5">चन्द्र से भाव</th>
                        <th className="border border-gray-300 p-1.5">फल</th>
                        <th className="border border-gray-300 p-1.5">प्रभाव</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.gochar.rows.map((r: any, idx: number) => (
                        <tr key={r.planet} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="border border-gray-300 p-1.5 font-bold">{r.planetHindi}</td>
                          <td className="border border-gray-300 p-1.5">{r.transitSignHindi} {r.degree}°</td>
                          <td className="border border-gray-300 p-1.5 text-center">{r.houseFromMoon}</td>
                          <td className="border border-gray-300 p-1.5 font-bold">{r.status}</td>
                          <td className="border border-gray-300 p-1.5">{r.effect}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Page Break after charts */}
            <div className="page-break-before" />

            {/* Page 4: Yogas, Doshas, and Vimshottari Dasha */}
            <div className="grid grid-cols-1 gap-8">
              {/* Yogas & Doshas */}
              <div className="page-break-inside-avoid">
                <h3 className="font-bold text-xl text-purple-900 border-b-2 border-purple-800 pb-2 mb-4 uppercase tracking-wide">
                  {language === 'en' ? 'Yogas & Doshas Analysis' : 'कुंडली योग एवं प्रमुख दोष विश्लेषण'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-sm text-purple-800 mb-2">{language === 'en' ? 'Dosha Checks' : 'दोष निरूपण'}</h4>
                    <ul className="text-xs space-y-2 border border-gray-200 p-3 rounded-lg bg-gray-50/50">
                      {generatedData.doshas.map((d: any, idx: number) => (
                        <li key={idx} className="border-b border-gray-200/60 pb-2 last:border-b-0 last:pb-0">
                          <div className="flex justify-between items-center mb-1">
                            <strong className="text-purple-950 font-bold">{d.name}</strong>
                            <span className="font-semibold text-rose-700">{d.status}</span>
                          </div>
                          <p className="text-[11px] text-gray-600">
                            <strong>{language === 'en' ? 'Remedy:' : 'निवारण उपाय:'}</strong> {d.remedy}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <h4 className="font-bold text-sm text-purple-800 mb-2">
                      {language === 'en' ? 'Active Yogas Forming in This Kundali (Detailed)' : 'इस कुंडली में बन रहे सक्रिय योग एवं उनका विस्तृत वर्णन'}
                    </h4>
                    <ul className="text-xs space-y-2.5 border border-gray-200 p-3 rounded-lg bg-gray-50/50">
                      {(generatedData.yogas || []).filter((y: any) => y.present).map((y: any, idx: number) => (
                        <li key={y.id || idx} className="border-b border-gray-200/70 pb-2.5 last:border-b-0 last:pb-0 page-break-inside-avoid">
                          <div className="flex justify-between items-center mb-1">
                            <strong className="text-emerald-900 font-bold">{y.name} <span className="text-[10px] font-normal text-purple-700">({y.categoryHindi})</span></strong>
                            <span className="font-semibold text-emerald-700 text-[11px]">{y.strength}</span>
                          </div>
                          <p className="text-[11px] text-slate-700 mb-0.5"><strong>निर्माण कारण:</strong> {y.formationReason}</p>
                          <p className="text-[11px] text-gray-700"><strong>विस्तृत प्रभाव:</strong> {y.detailedEffect}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Vimshottari Mahadasha */}
              <div className="page-break-inside-avoid mt-6">
                <h3 className="font-bold text-xl text-purple-900 border-b-2 border-purple-800 pb-2 mb-4 uppercase tracking-wide">
                  {language === 'en' ? 'Vimshottari Mahadasha Periods' : 'विंशोत्तरी महादशा काल चक्र (120 वर्ष)'}
                </h3>
                <div className="overflow-hidden border border-gray-300 rounded-lg shadow-sm">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-purple-900 text-white">
                        <th className="p-2.5 font-semibold">{language === 'en' ? 'Planet' : 'दशा स्वामी'}</th>
                        <th className="p-2.5 font-semibold text-center">{language === 'en' ? 'Duration' : 'अवधि'}</th>
                        <th className="p-2.5 font-semibold text-center">{language === 'en' ? 'Start Date' : 'प्रारम्भ तिथि'}</th>
                        <th className="p-2.5 font-semibold text-center">{language === 'en' ? 'End Date' : 'पूर्णता तिथि'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {generatedData.dashas.map((d: any, idx: number) => (
                        <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-purple-50/20"}>
                          <td className="p-2.5 font-bold text-purple-950">{getPlanetLabel(d.planet)}</td>
                          <td className="p-2.5 text-center text-gray-800">{d.durationLabel || `${d.durationYears.toFixed(1)} वर्ष`}</td>
                          <td className="p-2.5 text-center text-gray-700">{d.startDate}</td>
                          <td className="p-2.5 text-center text-gray-700 font-medium">{d.endDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Complete Antardasha Schedule across all 9 Mahadashas */}
              <div className="mt-6">
                <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1.5 mb-3 uppercase tracking-wide">
                  {language === 'en' ? 'Complete Antardasha (Bhukti) Schedule' : 'संपूर्ण महादशा एवं अंतर्दशा (भुक्ति) विवरण'}
                </h3>
                <div className="grid grid-cols-3 gap-3 text-[10px]">
                  {generatedData.dashas.map((d: any, idx: number) => (
                    <div key={idx} className="border border-gray-300 rounded overflow-hidden page-break-inside-avoid">
                      <div className="bg-purple-800 text-white font-bold px-2 py-1 text-center">
                        {PLANET_HINDI[d.planet] || d.planet} ({d.startDate} – {d.endDate})
                      </div>
                      <table className="w-full text-left border-collapse">
                        <tbody>
                          {(d.antardashas || []).map((a: any, aIdx: number) => (
                            <tr key={aIdx} className={aIdx % 2 === 0 ? "bg-white" : "bg-purple-50/30"}>
                              <td className="px-1.5 py-0.5 font-semibold text-purple-950">{PLANET_HINDI[a.planet] || a.planet}</td>
                              <td className="px-1.5 py-0.5 text-right text-gray-700">{a.startDate} – {a.endDate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Mahadasha Full Pratyantardasha Breakdown */}
              {(() => {
                const nowMs = Date.now();
                const curM = generatedData.dashas.find((d: any) => nowMs >= d.startMs && nowMs < d.endMs) || generatedData.dashas[0];
                if (!curM) return null;
                return (
                  <div className="mt-6">
                    <h3 className="font-bold text-lg text-purple-900 border-b-2 border-purple-800 pb-1.5 mb-3 uppercase tracking-wide">
                      {language === 'en'
                        ? `Pratyantardasha Details (${curM.planet} Mahadasha)`
                        : `सक्रिय ${PLANET_HINDI[curM.planet] || curM.planet} महादशा — पूर्ण प्रत्यंतर्दशा विवरण`}
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5 text-[9.5px]">
                      {(curM.antardashas || []).map((a: any, aIdx: number) => (
                        <div key={aIdx} className="border border-gray-300 rounded overflow-hidden page-break-inside-avoid">
                          <div className="bg-indigo-900 text-white font-bold px-2 py-1 text-center">
                            {PLANET_HINDI[curM.planet]}-{PLANET_HINDI[a.planet]} ({a.startDate} – {a.endDate})
                          </div>
                          <table className="w-full text-left border-collapse">
                            <tbody>
                              {(a.pratyantardashas || []).map((p: any, pIdx: number) => (
                                <tr key={pIdx} className={pIdx % 2 === 0 ? "bg-white" : "bg-indigo-50/30"}>
                                  <td className="px-1.5 py-0.5 font-semibold text-indigo-950">{PLANET_HINDI[p.planet] || p.planet}</td>
                                  <td className="px-1.5 py-0.5 text-right text-gray-700">{p.startDate} – {p.endDate}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Page 4 Break */}
            <div className="page-break-before" />

            {/* Page 5: Complete Predictions (Bhavishyafal) */}
            <div>
              <h3 className="font-bold text-xl text-purple-900 border-b-2 border-purple-800 pb-2 mb-4 uppercase tracking-wide">
                {language === 'en' ? 'Complete Horoscope Predictions (Bhavishyafal)' : 'संपूर्ण जन्मपत्रिका फलादेश (भविष्यफल पूर्ण विवरण)'}
              </h3>

              {/* Lucky Attributes Print Table */}
              {generatedData.predictions.luckyAttributes && (
                <div className="mb-4 p-3 bg-amber-50/60 border border-amber-200 rounded text-[11px] text-gray-800 page-break-inside-avoid">
                  <strong className="text-amber-950 block text-xs mb-1.5">शुभ तत्व, भाग्यांक एवं इष्ट देव:</strong>
                  <div className="grid grid-cols-3 gap-2">
                    <div><strong>लग्न स्वामी:</strong> {stripParenEn(generatedData.predictions.luckyAttributes.lagnaLord)}</div>
                    <div><strong>शुभ वार:</strong> {generatedData.predictions.luckyAttributes.luckyDay}</div>
                    <div><strong>भाग्यांक:</strong> {generatedData.predictions.luckyAttributes.luckyNumber}</div>
                    <div><strong>शुभ रंग:</strong> {generatedData.predictions.luckyAttributes.luckyColors}</div>
                    <div><strong>भाग्य रत्न:</strong> {stripParenEn(generatedData.predictions.luckyAttributes.luckyGem)}</div>
                    <div><strong>इष्ट देव:</strong> {generatedData.predictions.luckyAttributes.deity}</div>
                    <div className="col-span-3"><strong>शुभ मंत्र:</strong> {generatedData.predictions.luckyAttributes.mantra}</div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-xs leading-relaxed text-gray-800">
                {generatedData.predictions.currentDashaPrediction && (
                  <div className="p-2.5 bg-purple-100/50 rounded border border-purple-200 page-break-inside-avoid">
                    <strong className="text-purple-950 block text-xs mb-0.5">वर्तमान दशा-अंतर्दशा फलादेश:</strong>
                    <p>{generatedData.predictions.currentDashaPrediction}</p>
                  </div>
                )}

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Lagna Prediction (Personality)' : 'लग्न फलादेश (व्यक्तित्व एवं स्वभाव)'}:</strong>
                  <p>{generatedData.predictions.lagnaPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Moon Sign Prediction (Mind & Emotions)' : 'चंद्र राशि फलादेश (मन एवं भावनाएं)'}:</strong>
                  <p>{generatedData.predictions.moonPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Sun Sign Prediction (Soul & Ambition)' : 'सूर्य राशि फलादेश (आत्मा एवं महत्वाकांक्षा)'}:</strong>
                  <p>{generatedData.predictions.sunPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Health & Vitality' : 'स्वास्थ्य एवं शारीरिक बल फलादेश'}:</strong>
                  <p>{generatedData.predictions.healthPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Finance & Wealth' : 'वित्त, संचित धन एवं संपत्ति फलादेश'}:</strong>
                  <p>{generatedData.predictions.wealthPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">{language === 'en' ? 'Career & Profession' : 'करियर, आजीविका एवं व्यवसाय फलादेश'}:</strong>
                  <p>{generatedData.predictions.careerPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">विवाह, प्रेम एवं दाम्पत्य फलादेश:</strong>
                  <p>{generatedData.predictions.marriagePrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">शिक्षा एवं बौद्धिक क्षमता फलादेश:</strong>
                  <p>{generatedData.predictions.educationPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">परिवार, माता-पिता एवं संतान सुख:</strong>
                  <p>{generatedData.predictions.familyAndChildrenPrediction}</p>
                </div>

                <div className="p-2.5 bg-purple-50/40 rounded border border-purple-100 page-break-inside-avoid">
                  <strong className="text-purple-950 block text-xs mb-0.5">भाग्य, विदेश यात्रा एवं आध्यात्म फलादेश:</strong>
                  <p>{generatedData.predictions.foreignAndSpiritualityPrediction}</p>
                </div>
              </div>

              {/* Navagraha Print Details */}
              {generatedData.predictions.planetEffects?.length > 0 && (
                <div className="mt-5">
                  <h4 className="font-bold text-sm text-purple-900 border-b border-purple-300 pb-1 mb-2">
                    {language === 'en' ? 'Navagraha Planet Analysis' : 'नवग्रह स्थिति एवं फलादेश'}
                  </h4>
                  <div className="space-y-1.5 text-[10.5px] text-gray-800">
                    {generatedData.predictions.planetEffects.map((pe: any) => (
                      <div key={pe.planet} className="p-2 border border-gray-200 rounded bg-gray-50/50 page-break-inside-avoid">
                        <strong className="text-purple-950">{pe.planetHindi} ({pe.signHindi}, भाव {pe.house} — {getHindiDignity(pe.dignity)}{pe.retrograde ? ', वक्री' : ''}): </strong>
                        <span>{pe.effect}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 12 Bhava Print Details */}
              {generatedData.predictions.housePredictions?.length > 0 && (
                <div className="mt-5">
                  <h4 className="font-bold text-sm text-purple-900 border-b border-purple-300 pb-1 mb-2">
                    {language === 'en' ? '12 Houses Analysis' : 'द्वादश भाव संपूर्ण फलादेश'}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-800">
                    {generatedData.predictions.housePredictions.map((hp: any) => (
                      <div key={hp.house} className="p-2 border border-gray-200 rounded bg-gray-50/50 page-break-inside-avoid">
                        <strong className="text-purple-950 block">{hp.bhavaName} ({hp.signHindi})</strong>
                        <p>{hp.prediction}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Page 5 Break */}
            <div className="page-break-before" />

            {/* Page 6: Lal Kitab Remedies & Gems Recommendations */}
            <div className="page-break-inside-avoid">
              <h3 className="font-bold text-xl text-purple-900 border-b-2 border-purple-800 pb-2 mb-4 uppercase tracking-wide">
                {language === 'en' ? 'Lal Kitab Remedies & Gems Recommendations' : 'लाल किताब उपाय एवं रत्न धारण विमर्श'}
              </h3>

              <div className="grid grid-cols-2 gap-4 text-xs mt-2 text-gray-800">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-bold text-purple-950 text-sm block mb-1">
                    {language === 'en' ? 'Gemstone Recommendation' : 'अनुकूल भाग्यशाली रत्न परामर्श'}
                  </span>
                  <p className="leading-relaxed">
                    {generatedData.panchang.nakshatraNum % 3 === 0
                      ? (language === 'en' ? 'Pukhraj (Yellow Sapphire) for wisdom, career, and luck' : 'पुखराज रत्न धारण करें - स्वास्थ्य, भाग्य और शिक्षा में प्रगति दिलाता है।')
                      : generatedData.panchang.nakshatraNum % 3 === 1
                        ? (language === 'en' ? 'Moti (Pearl) for calm mind and emotional balance' : 'मोती रत्न धारण करें - मानसिक शांति और एकाग्रता बढ़ाता है।')
                        : (language === 'en' ? 'Moonga (Red Coral) for energy and removing obstacles' : 'मूंगा रत्न धारण करें - साहस प्रदान करता है और शत्रुओं पर विजय दिलाता है।')}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-bold text-purple-950 text-sm block mb-1">
                    {language === 'en' ? 'Charity & Donation (दान)' : 'दान-पुण्य सुझाये गए उपाय'}
                  </span>
                  <p className="leading-relaxed">
                    {language === 'en'
                      ? "Donate grains (saptadhanya) to birds on Wednesdays. Feed green grass to cows."
                      : "बुधवार के दिन पक्षियों को सात प्रकार के अनाज खिलाएं। गाय को हरा चारा खिलाना अत्यंत शुभ है।"}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-bold text-purple-950 text-sm block mb-1">
                    {language === 'en' ? 'Lucky Colors & Directions' : 'शुभ रंग एवं दिशा सुसंगतता'}
                  </span>
                  <p className="leading-relaxed">
                    {language === 'en'
                      ? "Lucky Color: Yellow/Green | Favorable Direction: North-East"
                      : "शुभ रंग: पीला, हल्का हरा | अनुकूल दिशा: ईशान कोण (North-East)"}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="font-bold text-purple-950 text-sm block mb-1">
                    {language === 'en' ? 'Mantra & Daily Practice' : 'दैनिक मंत्र जाप अनुष्ठान'}
                  </span>
                  <p className="font-serif leading-relaxed">
                    {language === 'en'
                      ? "Chant 'Om Gram Greem Groum Sah Gurave Namah' 108 times daily."
                      : "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः - प्रतिदिन कम से कम 108 बार जाप करें।"}
                  </p>
                </div>
              </div>

              <div className="mt-8 p-4 rounded-xl border-2 border-purple-700 bg-purple-50 text-center space-y-1 page-break-inside-avoid">
                <p className="text-sm font-bold text-purple-950">पंडित ज्योतिषाचार्य अनिल कुमार पाण्डेय (Pandit Jyotishacharya Anil Kumar Pandey)</p>
                <p className="text-xs text-gray-700">वैदिक ज्योतिष एवं वास्तु परामर्शदाता • पटना, बिहार</p>
                <p className="text-xs font-bold text-purple-900">मोबाइल नं.: 7294110236, 7991131115 &nbsp;|&nbsp; ईमेल: anilpandey15b@gmail.com</p>
                <p className="text-[10px] text-gray-500 pt-1">© {new Date().getFullYear()} AstroChat • प्रमाणित वैदिक खगोलीय गणना चक्र</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default KundaliPage;
