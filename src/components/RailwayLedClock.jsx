import React, { useEffect, useMemo, useState } from 'react';

// Authentic 5x7 (digits) & 3x7 (hyphen) Indian Railways LED Dot-Matrix Glyphs
const GLYPH_MATRIX = {
  '0': [
    '01110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  '1': [
    '00100',
    '01100',
    '00100',
    '00100',
    '00100',
    '00100',
    '01110',
  ],
  '2': [
    '01110',
    '10001',
    '00001',
    '00110',
    '01000',
    '10000',
    '11111',
  ],
  '3': [
    '01110',
    '10001',
    '00001',
    '00110',
    '00001',
    '10001',
    '01110',
  ],
  '4': [
    '00010',
    '00110',
    '01010',
    '10010',
    '11111',
    '00010',
    '00010',
  ],
  '5': [
    '11111',
    '10000',
    '11110',
    '00001',
    '00001',
    '10001',
    '01110',
  ],
  '6': [
    '01110',
    '10000',
    '10000',
    '11110',
    '10001',
    '10001',
    '01110',
  ],
  '7': [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '01000',
    '01000',
  ],
  '8': [
    '01110',
    '10001',
    '10001',
    '01110',
    '10001',
    '10001',
    '01110',
  ],
  '9': [
    '01110',
    '10001',
    '10001',
    '01111',
    '00001',
    '00001',
    '01110',
  ],
  '-': [
    '000',
    '000',
    '000',
    '111',
    '000',
    '000',
    '000',
  ],
  ':': [
    '0',
    '0',
    '1',
    '0',
    '1',
    '0',
    '0',
  ],
};

const TOTAL_ROWS = 7;
const PITCH = 4.4;
const DOT_RADIUS = 1.5;

const IST_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function getIstDateTimeState() {
  const now = new Date();
  const parts = IST_FORMATTER.formatToParts(now);
  const map = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });
  const dateStr = `${map.day || '01'}-${map.month || '01'}-${map.year || '2026'}`;
  const timeStr = `${map.hour || '00'}:${map.minute || '00'}:${map.second || '00'}`;
  const colonLit = now.getMilliseconds() < 600;
  return { dateStr, timeStr, colonLit };
}

/**
 * Renders a continuous LED dot-matrix panel for any string made of 0-9, '-' and ':'.
 */
function LedMatrixPanel({ text, blinkColons = false, colonLit = true, widthClass, gradientId, filterId }) {
  const layout = useMemo(() => {
    let colOffset = 0;
    const placements = [];
    const chars = text.split('');
    chars.forEach((ch, idx) => {
      const glyph = GLYPH_MATRIX[ch] || GLYPH_MATRIX['0'];
      const charWidth = glyph[0].length;
      placements.push({ ch, glyph, startCol: colOffset, charWidth });
      colOffset += charWidth + (idx < chars.length - 1 ? 1 : 0);
    });
    const totalCols = colOffset;
    const allCells = [];
    for (let r = 0; r < TOTAL_ROWS; r++) {
      for (let c = 0; c < totalCols; c++) {
        allCells.push({
          key: `${c},${r}`,
          cx: c * PITCH + PITCH / 2,
          cy: r * PITCH + PITCH / 2,
        });
      }
    }
    return { totalCols, placements, allCells };
  }, [text]);

  const litCells = useMemo(() => {
    const lit = new Set();
    layout.placements.forEach(({ ch, glyph, startCol, charWidth }) => {
      if (ch === ':' && blinkColons && !colonLit) return;
      for (let r = 0; r < TOTAL_ROWS; r++) {
        const rowStr = glyph[r];
        for (let c = 0; c < charWidth; c++) {
          if (rowStr[c] === '1') {
            lit.add(`${startCol + c},${r}`);
          }
        }
      }
    });
    return lit;
  }, [layout, blinkColons, colonLit]);

  const svgWidth = layout.totalCols * PITCH;
  const svgHeight = TOTAL_ROWS * PITCH;

  return (
    <div className="relative rounded-[4px] bg-[#060101] px-2 sm:px-2.5 py-1.5 border border-black shadow-[inset_0_2px_6px_rgba(0,0,0,0.98)] overflow-hidden">
      {/* Subtle smoked acrylic reflection */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.045] via-transparent to-transparent"
        aria-hidden="true"
      />

      <svg
        viewBox={`-1.5 -1.5 ${svgWidth + 3} ${svgHeight + 3}`}
        className={`relative z-10 ${widthClass} h-auto block`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#ff9b9b" />
            <stop offset="42%" stopColor="#ff2424" />
            <stop offset="85%" stopColor="#d90707" />
            <stop offset="100%" stopColor="#990000" />
          </radialGradient>

          <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Unlit physical dark-red epoxy LED lenses */}
        <g>
          {layout.allCells.map((cell) => (
            <circle
              key={`off-${cell.key}`}
              cx={cell.cx}
              cy={cell.cy}
              r={DOT_RADIUS}
              fill="#1d0606"
            />
          ))}
        </g>

        {/* Active lit red LEDs */}
        <g filter={`url(#${filterId})`}>
          {layout.allCells.map((cell) =>
            litCells.has(cell.key) ? (
              <circle
                key={`on-${cell.key}`}
                cx={cell.cx}
                cy={cell.cy}
                r={DOT_RADIUS * 1.03}
                fill={`url(#${gradientId})`}
              />
            ) : null
          )}
        </g>
      </svg>
    </div>
  );
}

export default function RailwayLedClock() {
  const [dateTimeState, setDateTimeState] = useState(getIstDateTimeState);

  useEffect(() => {
    const interval = setInterval(() => {
      setDateTimeState(getIstDateTimeState());
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="w-full flex items-center justify-between gap-2 sm:gap-4 select-none"
      role="timer"
      aria-label={`Indian Railways Date ${dateTimeState.dateStr} Time ${dateTimeState.timeStr} IST`}
      title={`${dateTimeState.dateStr} • ${dateTimeState.timeStr} IST`}
    >
      {/* Left End: DD-MM-YYYY Date LED Board */}
      <div className="inline-flex rounded-lg bg-gradient-to-b from-zinc-800/95 via-zinc-900 to-zinc-950 p-[3px] border border-zinc-700/75 shadow-[0_3px_14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <LedMatrixPanel
          text={dateTimeState.dateStr}
          widthClass="w-[138px] sm:w-[192px]"
          gradientId="railwayDateLedOn"
          filterId="railwayDateLedGlow"
        />
      </div>

      {/* Right End: HH:MM:SS Time LED Board */}
      <div className="inline-flex rounded-lg bg-gradient-to-b from-zinc-800/95 via-zinc-900 to-zinc-950 p-[3px] border border-zinc-700/75 shadow-[0_3px_14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <LedMatrixPanel
          text={dateTimeState.timeStr}
          blinkColons
          colonLit={dateTimeState.colonLit}
          widthClass="w-[104px] sm:w-[140px]"
          gradientId="railwayTimeLedOn"
          filterId="railwayTimeLedGlow"
        />
      </div>
    </div>
  );
}
