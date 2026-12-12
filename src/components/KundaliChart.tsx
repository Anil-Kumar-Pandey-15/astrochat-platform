import React, { useState } from 'react';
import { PlanetaryPosition, ZODIAC_SIGNS, HINDI_ZODIAC_SIGNS } from '../lib/astroEngine';
import { useTranslation } from '../hooks/useTranslation';

interface KundaliChartProps {
  planets: PlanetaryPosition[];
  title?: string;
}

export const KundaliChart: React.FC<KundaliChartProps> = ({ planets, title = "Lagna Chart" }) => {
  const { t, language } = useTranslation();
  const [style, setStyle] = useState<'north' | 'south'>('north');

  const isHindi = ['hi', 'mr', 'ta', 'te', 'gu', 'bn', 'kn'].includes(language);

  // Find Ascendant (Lagna) sign index (0-11)
  const ascendantPlanet = planets.find(p => p.name === "Ascendant");
  const ascendantSign = ascendantPlanet ? ascendantPlanet.sign : "Aries";
  const ascIndex = ZODIAC_SIGNS.indexOf(ascendantSign);
  const lagnaDegree = ascendantPlanet ? ascendantPlanet.degree : 0;

  // Lagna sign name
  const lagnaHindiName = HINDI_ZODIAC_SIGNS[ascIndex] || '';
  const lagnaEnName = ZODIAC_SIGNS[ascIndex] || '';

  // Group planets by house (1-12)
  const planetsByHouse: Record<number, PlanetaryPosition[]> = {};
  for (let i = 1; i <= 12; i++) planetsByHouse[i] = [];
  planets.forEach(p => {
    if (p.name !== "Ascendant") planetsByHouse[p.house]?.push(p);
  });

  // Group planets by sign index (0-11) for South Indian
  const planetsBySign: Record<number, PlanetaryPosition[]> = {};
  for (let i = 0; i < 12; i++) planetsBySign[i] = [];
  planets.forEach(p => {
    const si = ZODIAC_SIGNS.indexOf(p.sign);
    if (si !== -1 && p.name !== "Ascendant") planetsBySign[si].push(p);
  });

  // Planet abbreviations
  const getPlanetAbbr = (name: string) => {
    if (isHindi) {
      switch (name) {
        case "Sun": return "सू";
        case "Moon": return "च";
        case "Mars": return "मं";
        case "Mercury": return "बु";
        case "Jupiter": return "गु";
        case "Venus": return "शु";
        case "Saturn": return "श";
        case "Rahu": return "रा";
        case "Ketu": return "के";
        default: return name.substring(0, 2);
      }
    } else {
      switch (name) {
        case "Sun": return "Su";
        case "Moon": return "Mo";
        case "Mars": return "Ma";
        case "Mercury": return "Me";
        case "Jupiter": return "Ju";
        case "Venus": return "Ve";
        case "Saturn": return "Sa";
        case "Rahu": return "Ra";
        case "Ketu": return "Ke";
        default: return name.substring(0, 2);
      }
    }
  };

  // Sign number (1-indexed) for a given house in North Indian chart
  const getSignNumForNorthHouse = (houseNum: number) => {
    return ((ascIndex + houseNum - 1) % 12) + 1;
  };

  // Render stacked planet list centered at (cx, cy)
  // Planets stack vertically, 2 per row, centered
  const renderPlanetsAt = (housePlanets: PlanetaryPosition[], cx: number, cy: number) => {
    if (housePlanets.length === 0) return null;
    const rows: string[][] = [];
    let cur: string[] = [];
    housePlanets.forEach((p, i) => {
      const retroSuffix = p.retrograde ? (isHindi ? "(व)" : "(R)") : "";
      const abbr = getPlanetAbbr(p.name) + retroSuffix;
      cur.push(abbr);
      if (cur.length === 2 || i === housePlanets.length - 1) {
        rows.push([...cur]);
        cur = [];
      }
    });
    const lh = 12;
    const totalH = rows.length * lh;
    const startY = cy - totalH / 2 + lh / 2 + 2;
    return rows.map((row, ri) => (
      <text
        key={ri}
        x={cx}
        y={startY + ri * lh}
        textAnchor="middle"
        fontSize="10"
        fill="#e879f9"
        fontWeight="700"
      >
        {row.join(" ")}
      </text>
    ));
  };

  const renderNorthIndian = () => {
    // North Indian fixed diamond chart (400×400 viewbox, 10px padding)
    // Coordinates verified inside each triangle/diamond polygon so neither sign numbers nor planets cross diagonal borders.
    const houses: { house: number; sx: number; sy: number; px: number; py: number }[] = [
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

    return (
      <svg
        className="w-full h-full border border-purple-900/30 rounded bg-black/40 shadow-inner"
        viewBox="0 0 400 400"
      >
        {/* Outer square border */}
        <rect x="10" y="10" width="380" height="380" fill="none" stroke="#7c3aed" strokeWidth="2" />

        {/* Diagonals: corner to corner */}
        <line x1="10" y1="10" x2="390" y2="390" stroke="#7c3aed" strokeWidth="1.5" />
        <line x1="390" y1="10" x2="10" y2="390" stroke="#7c3aed" strokeWidth="1.5" />

        {/* Inner diamond: mid-points connected */}
        <line x1="200" y1="10" x2="10" y2="200" stroke="#7c3aed" strokeWidth="1.5" />
        <line x1="10" y1="200" x2="200" y2="390" stroke="#7c3aed" strokeWidth="1.5" />
        <line x1="200" y1="390" x2="390" y2="200" stroke="#7c3aed" strokeWidth="1.5" />
        <line x1="390" y1="200" x2="200" y2="10" stroke="#7c3aed" strokeWidth="1.5" />

        {/* House cells */}
        {houses.map(({ house, sx, sy, px, py }) => {
          const signNum = getSignNumForNorthHouse(house);
          const hp = planetsByHouse[house] || [];
          return (
            <g key={house} className="select-none">
              {/* Sign number (rashi number in this house) — tucked cleanly at inner apex */}
              <text
                x={sx}
                y={sy}
                textAnchor="middle"
                fontSize="11"
                fontWeight="bold"
                fill="#94a3b8"
              >
                {signNum}
              </text>

              {/* Lagna indicator (ल 2°) cleanly inside House 1 away from borders */}
              {house === 1 && (
                <text
                  x={200}
                  y={hp.length > 0 ? 54 : 108}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#a855f7"
                  fontWeight="bold"
                >
                  {isHindi ? `ल ${lagnaDegree}°` : `Lg ${lagnaDegree}°`}
                </text>
              )}

              {/* Planet abbreviations — stacked, centered in house */}
              {renderPlanetsAt(hp, px, py)}
            </g>
          );
        })}
      </svg>
    );
  };

  const renderSouthIndian = () => {
    // South Indian: 4×4 grid with center 2×2 blank; signs fixed at positions
    const getBoxSignIdx = (col: number, row: number): number => {
      if (row === 0 && col === 0) return 11; // Pisces
      if (row === 0 && col === 1) return 0;  // Aries
      if (row === 0 && col === 2) return 1;  // Taurus
      if (row === 0 && col === 3) return 2;  // Gemini
      if (row === 1 && col === 3) return 3;  // Cancer
      if (row === 2 && col === 3) return 4;  // Leo
      if (row === 3 && col === 3) return 5;  // Virgo
      if (row === 3 && col === 2) return 6;  // Libra
      if (row === 3 && col === 1) return 7;  // Scorpio
      if (row === 3 && col === 0) return 8;  // Sagittarius
      if (row === 2 && col === 0) return 9;  // Capricorn
      if (row === 1 && col === 0) return 10; // Aquarius
      return -1;
    };

    const w = 95, h = 95, pad = 10;

    return (
      <svg
        className="w-full h-full border border-purple-900/30 rounded bg-black/40 shadow-inner"
        viewBox="0 0 400 400"
      >
        {Array.from({ length: 4 }).map((_, r) =>
          Array.from({ length: 4 }).map((_, c) => {
            if (r > 0 && r < 3 && c > 0 && c < 3) {
              if (r === 1 && c === 1) {
                return (
                  <g key="center">
                    <rect x={pad + w} y={pad + h} width={w * 2} height={h * 2}
                      fill="#a855f7" fillOpacity="0.04" stroke="#7c3aed" strokeWidth="1" />
                    <text x={pad + w * 2} y={pad + h + h} textAnchor="middle" fontSize="8" fill="#7c3aed" opacity="0.5">
                      {isHindi ? 'दक्षिण\nभारतीय' : 'South\nIndian'}
                    </text>
                  </g>
                );
              }
              return null;
            }
            const x = pad + c * w;
            const y = pad + r * h;
            const signIdx = getBoxSignIdx(c, r);
            if (signIdx === -1) return null;
            const isLagna = signIdx === ascIndex;
            const hp = planetsBySign[signIdx] || [];

            const rows: string[][] = [];
            let cur: string[] = [];
            hp.forEach((p, i) => {
              const abbr = getPlanetAbbr(p.name) + (p.retrograde ? "(R)" : "");
              cur.push(abbr);
              if (cur.length === 2 || i === hp.length - 1) { rows.push([...cur]); cur = []; }
            });
            const lh = 13;
            const totalPH = rows.length * lh;
            const startPY = y + h / 2 + 10 - totalPH / 2 + lh / 2;

            return (
              <g key={`${r}-${c}`}>
                <rect x={x} y={y} width={w} height={h}
                  fill={isLagna ? "rgba(168,85,247,0.09)" : "none"}
                  stroke="#7c3aed" strokeWidth="1.5" />

                {/* Lagna diagonal */}
                {isLagna && (
                  <>
                    <line x1={x} y1={y} x2={x + w} y2={y + h}
                      stroke="#e879f9" strokeWidth="1" strokeDasharray="3" />
                    <text x={x + w - 4} y={y + 14} textAnchor="end" fontSize="9" fill="#a855f7" fontWeight="bold">
                      {isHindi ? 'ल' : 'L'}
                    </text>
                  </>
                )}

                {/* Sign number */}
                <text x={x + 6} y={y + 14} fontSize="10" fill="#94a3b8" fontWeight="bold">{signIdx + 1}</text>

                {/* Sign name abbreviation */}
                <text x={x + w / 2} y={y + 27} textAnchor="middle" fontSize="8" fill="#64748b">
                  {isHindi ? HINDI_ZODIAC_SIGNS[signIdx] : ZODIAC_SIGNS[signIdx].substring(0, 3)}
                </text>

                {/* Planets */}
                {rows.map((row, ri) => (
                  <text key={ri} x={x + w / 2} y={startPY + ri * lh}
                    textAnchor="middle" fontSize="11" fill="#e879f9" fontWeight="700">
                    {row.join("  ")}
                  </text>
                ))}
              </g>
            );
          })
        )}
      </svg>
    );
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex justify-between w-full items-center mb-3 no-print">
        {title && <h3 className="text-sm font-semibold text-purple-200">{title}</h3>}
        <div className="inline-flex rounded-md shadow-sm ml-auto">
          <button
            onClick={() => setStyle('north')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-l-md transition-all ${style === 'north'
              ? 'bg-purple-600 text-white'
              : 'bg-purple-950/40 text-purple-300 border border-purple-900/50 hover:bg-purple-900/30'
              }`}
          >
            {isHindi ? 'उत्तर भारतीय' : 'North Indian'}
          </button>
          <button
            onClick={() => setStyle('south')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-r-md transition-all ${style === 'south'
              ? 'bg-purple-600 text-white'
              : 'bg-purple-950/40 text-purple-300 border border-purple-900/50 hover:bg-purple-900/30'
              }`}
          >
            {isHindi ? 'दक्षिण भारतीय' : 'South Indian'}
          </button>
        </div>
      </div>

      <div className="w-full max-w-[400px] aspect-square mx-auto">
        {style === 'north' ? renderNorthIndian() : renderSouthIndian()}
      </div>
    </div>
  );
};

export default KundaliChart;
