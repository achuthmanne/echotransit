import React from 'react';

function isEngineCode(code) {
  const upper = String(code || '').trim().toUpperCase();
  return upper === 'ENG' || upper === 'LOCO';
}

function isDtcCode(code) {
  return String(code || '').trim().toUpperCase() === 'DTC';
}

function isAcCoach(code) {
  const upper = String(code || '').trim().toUpperCase();
  return /^(A\d+|B\d+|C\d+|E\d+|H\d+|M\d+|EA\d*|EC\d*|EV\d*|PC)$/.test(upper);
}

/**
 * Monochrome white-outline SVG railcar unit (Engine, Vande Bharat DTC, or Coach)
 * sharing a unified y=48.5 rail baseline and centered coach code typography.
 */
function TrainCoachUnit({ code, isFirst, isLast, totalCount }) {
  const label = String(code || '').trim().toUpperCase();
  const isEngine = isEngineCode(label);
  const isDtc = isDtcCode(label);
  const isTrailing = !isFirst && isLast && totalCount > 1;
  const fontSize = label.length >= 4 ? '10.5' : label.length === 3 ? '12' : '13.5';

  if (isEngine) {
    const viewW = 98;
    const textX = isTrailing ? viewW - 56 : 56;
    return (
      <div className="shrink-0 select-none" aria-label={`Locomotive ${label}`}>
        <svg
          width="98"
          height="56"
          viewBox="0 0 98 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block overflow-visible"
        >
          <g transform={isTrailing ? `translate(${viewW} 0) scale(-1 1)` : undefined}>
            {/* Roof Pantograph */}
            <path
              d="M52 12L55.5 8L64.5 8L68 12M55.5 8L53 4.5M64.5 8L67 4.5M48 4.5H72"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Coupler to adjacent coach */}
            {totalCount > 1 && (
              <line
                x1="93"
                y1="31.5"
                x2="98"
                y2="31.5"
                stroke="rgba(255,255,255,0.58)"
                strokeWidth="1.5"
              />
            )}
            {/* Locomotive Outline Body */}
            <path
              d="M21 12H90C91.7 12 93 13.3 93 15V36C93 37.7 91.7 39 90 39H9.5C6.2 39 5.2 37.4 6 34.8L10.2 22.8C12 17.6 15.2 13.8 18.8 12.4C19.5 12.1 20.2 12 21 12Z"
              fill="#05070a"
              stroke="#ffffff"
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            {/* Front Cab Windshield */}
            <path
              d="M13 21.5L16.8 15H22.8V21.5H13Z"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.58)"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Headlight Accent */}
            <circle cx="8.2" cy="31.5" r="1.35" fill="#ffffff" fillOpacity="0.88" />
            {/* Underframe Hairline */}
            <line
              x1="9"
              y1="35.6"
              x2="90.5"
              y2="35.6"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            {/* Twin Bogies & Wheels */}
            <rect
              x="19"
              y="39"
              width="22"
              height="3"
              rx="0.9"
              fill="#05070a"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="1"
            />
            <circle cx="24" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="24" cy="44.5" r="0.95" fill="#ffffff" />
            <circle cx="36" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="36" cy="44.5" r="0.95" fill="#ffffff" />

            <rect
              x="59"
              y="39"
              width="22"
              height="3"
              rx="0.9"
              fill="#05070a"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="1"
            />
            <circle cx="64" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="64" cy="44.5" r="0.95" fill="#ffffff" />
            <circle cx="76" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="76" cy="44.5" r="0.95" fill="#ffffff" />
          </g>

          {/* Continuous Rail Baseline */}
          <line x1="0" y1="48.5" x2="98" y2="48.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          {/* Centered Engine Name */}
          <text
            x={textX}
            y="25.8"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
            fontSize={fontSize}
            fontWeight="700"
            letterSpacing="0.06em"
          >
            {label}
          </text>
        </svg>
      </div>
    );
  }

  if (isDtc) {
    const viewW = 98;
    const textX = isTrailing ? viewW - 60 : 60;
    return (
      <div className="shrink-0 select-none" aria-label={`Driving Trailer Coach ${label}`}>
        <svg
          width="98"
          height="56"
          viewBox="0 0 98 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block overflow-visible"
        >
          <g transform={isTrailing ? `translate(${viewW} 0) scale(-1 1)` : undefined}>
            {/* Coupler to adjacent coach */}
            {totalCount > 1 && (
              <line
                x1="93"
                y1="31.5"
                x2="98"
                y2="31.5"
                stroke="rgba(255,255,255,0.58)"
                strokeWidth="1.5"
              />
            )}
            {/* Aerodynamic Vande Bharat Nose Cone Shell */}
            <path
              d="M41 12H90C91.7 12 93 13.3 93 15V36C93 37.7 91.7 39 90 39H8.2C4.5 39 3.6 37.3 4.8 34.2C8.4 25.1 20.2 14.8 36 12.4C37.7 12.1 39.4 12 41 12Z"
              fill="#05070a"
              stroke="#ffffff"
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            {/* Sleek Aerodynamic Cockpit Windshield */}
            <path
              d="M15.5 23.8C19.2 18.8 25.2 15.6 32.8 14.8V21.5L15.5 23.8Z"
              fill="rgba(255,255,255,0.07)"
              stroke="rgba(255,255,255,0.62)"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Nose Headlight Dot */}
            <circle cx="8.2" cy="33.5" r="1.25" fill="#ffffff" fillOpacity="0.82" />
            {/* Lower Fairing Hairline */}
            <line
              x1="12"
              y1="35.6"
              x2="90.5"
              y2="35.6"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            {/* Twin Bogies & Wheels */}
            <rect
              x="21"
              y="39"
              width="21"
              height="3"
              rx="0.9"
              fill="#05070a"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="1"
            />
            <circle cx="25.5" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="25.5" cy="44.5" r="0.95" fill="#ffffff" />
            <circle cx="37.5" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="37.5" cy="44.5" r="0.95" fill="#ffffff" />

            <rect
              x="60"
              y="39"
              width="21"
              height="3"
              rx="0.9"
              fill="#05070a"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="1"
            />
            <circle cx="64.5" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="64.5" cy="44.5" r="0.95" fill="#ffffff" />
            <circle cx="76.5" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
            <circle cx="76.5" cy="44.5" r="0.95" fill="#ffffff" />
          </g>

          {/* Continuous Rail Baseline */}
          <line x1="0" y1="48.5" x2="98" y2="48.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          {/* Centered Coach Code */}
          <text
            x={textX}
            y="25.8"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
            fontSize={fontSize}
            fontWeight="700"
            letterSpacing="0.06em"
          >
            {label}
          </text>
        </svg>
      </div>
    );
  }

  const showAcUnit = isAcCoach(label);
  return (
    <div className="shrink-0 select-none" aria-label={`Coach ${label}`}>
      <svg
        width="80"
        height="56"
        viewBox="0 0 80 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block overflow-visible"
      >
        {/* Left & Right Coupler Buffers */}
        {!isFirst && (
          <line x1="0" y1="31.5" x2="4" y2="31.5" stroke="rgba(255,255,255,0.58)" strokeWidth="1.5" />
        )}
        {!isLast && (
          <line x1="76" y1="31.5" x2="80" y2="31.5" stroke="rgba(255,255,255,0.58)" strokeWidth="1.5" />
        )}

        {/* Subtle AC Roof Unit Accent */}
        {showAcUnit && (
          <path
            d="M24 12V10.5C24 9.9 24.5 9.5 25 9.5H55C55.5 9.5 56 9.9 56 10.5V12"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="1.05"
          />
        )}

        {/* Passenger Coach White Outline Body */}
        <rect
          x="4"
          y="12"
          width="72"
          height="27"
          rx="2.8"
          fill="#05070a"
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.5"
        />

        {/* Minimal Left & Right Vestibule Door Outlines (Middle Remains Open) */}
        <rect
          x="7.2"
          y="15.5"
          width="3.4"
          height="20"
          rx="0.6"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.9"
        />
        <rect
          x="69.4"
          y="15.5"
          width="3.4"
          height="20"
          rx="0.6"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="0.9"
        />

        {/* Subtle Underframe Skirt Line */}
        <line
          x1="5.5"
          y1="35.6"
          x2="74.5"
          y2="35.6"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
        />

        {/* Twin Bogies & Wheels */}
        <rect
          x="12"
          y="39"
          width="17"
          height="3"
          rx="0.9"
          fill="#05070a"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1"
        />
        <circle cx="16" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
        <circle cx="16" cy="44.5" r="0.95" fill="#ffffff" />
        <circle cx="25" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
        <circle cx="25" cy="44.5" r="0.95" fill="#ffffff" />

        <rect
          x="51"
          y="39"
          width="17"
          height="3"
          rx="0.9"
          fill="#05070a"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1"
        />
        <circle cx="55" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
        <circle cx="55" cy="44.5" r="0.95" fill="#ffffff" />
        <circle cx="64" cy="44.5" r="3.4" fill="#05070a" stroke="rgba(255,255,255,0.92)" strokeWidth="1.35" />
        <circle cx="64" cy="44.5" r="0.95" fill="#ffffff" />

        {/* Continuous Rail Baseline */}
        <line x1="0" y1="48.5" x2="80" y2="48.5" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

        {/* Centered Coach Name */}
        <text
          x="40"
          y="25.8"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#ffffff"
          fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
          fontSize={fontSize}
          fontWeight="700"
          letterSpacing="0.05em"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

/**
 * Horizontal scrolling white-outline train & coach position strip displayed below the mobile TADDB board.
 */
export default function TrainCoachFormationStrip({ coaches = [] }) {
  if (!Array.isArray(coaches) || coaches.length === 0) return null;

  return (
    <div className="w-full mt-4 animate-step-fade">
      <div className="flex items-center justify-between px-0.5 mb-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          Coach Position
        </span>
        <span className="font-inter tabular-nums text-[10px] font-medium text-zinc-500">
          {coaches.length} Coaches
        </span>
      </div>

      <div className="w-full rounded-xl bg-[#040609] border border-zinc-800/85 px-2.5 pt-2.5 pb-1.5 overflow-x-auto no-scrollbar touch-pan-x">
        <div className="inline-flex items-end min-w-max pr-1">
          {coaches.map((coachCode, idx) => (
            <TrainCoachUnit
              key={`${idx}-${coachCode}`}
              code={coachCode}
              isFirst={idx === 0}
              isLast={idx === coaches.length - 1}
              totalCount={coaches.length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
