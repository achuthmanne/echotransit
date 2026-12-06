import React, { useEffect, useMemo, useState } from 'react';
import { getIstNowMinutes, resolveTrainLifecycle } from '../utils/stationLifecycleEngine';

const ROWS_PER_PAGE = 5;

const ZONE_FULL_NAMES = {
  SCR: 'SOUTH CENTRAL RAILWAY',
  SR: 'SOUTHERN RAILWAY',
  NR: 'NORTHERN RAILWAY',
  WCR: 'WEST CENTRAL RAILWAY',
  ECoR: 'EAST COAST RAILWAY',
};

export default function StationTaddbBoard({
  station,
  trains,
  trainTranslations,
  liveTrainOverrides,
}) {
  const [clockTick, setClockTick] = useState(() => ({
    nowMinutes: getIstNowMinutes(),
    nowMs: Date.now(),
  }));
  const [pageIndex, setPageIndex] = useState(0);
  const [langCycleIdx, setLangCycleIdx] = useState(0);

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setClockTick({
        nowMinutes: getIstNowMinutes(),
        nowMs: Date.now(),
      });
    }, 15000);
    return () => clearInterval(clockTimer);
  }, []);

  const boardLanguages = useMemo(() => {
    const stationLangs = station?.languages || ['te', 'hi', 'en'];
    const ordered = ['en'];
    if (stationLangs.includes('hi')) ordered.push('hi');
    stationLangs.forEach((l) => {
      if (l !== 'en' && l !== 'hi' && !ordered.includes(l)) {
        ordered.push(l);
      }
    });
    return ordered;
  }, [station]);

  useEffect(() => {
    setLangCycleIdx(0);
    const langTimer = setInterval(() => {
      setLangCycleIdx((prev) => (prev + 1) % boardLanguages.length);
    }, 4000);
    return () => clearInterval(langTimer);
  }, [boardLanguages]);

  const sortedRows = useMemo(() => {
    const rows = (trains || []).map((train) => {
      const override = liveTrainOverrides?.[train.no] || null;
      const meta = resolveTrainLifecycle(train, station, clockTick.nowMinutes, override, clockTick.nowMs);
      return { train, ...meta };
    });

    rows.sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      return a.sortDelta - b.sortDelta;
    });
    return rows;
  }, [trains, station, clockTick, liveTrainOverrides]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / ROWS_PER_PAGE));

  useEffect(() => {
    setPageIndex(0);
  }, [station?.id]);

  // Silent background auto-paging every 10 seconds when more than 5 trains serve the junction
  useEffect(() => {
    if (totalPages <= 1) return undefined;
    const pageTimer = setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, 10000);
    return () => clearInterval(pageTimer);
  }, [totalPages]);

  const safePage = Math.min(pageIndex, totalPages - 1);
  const visibleRows = sortedRows.slice(safePage * ROWS_PER_PAGE, safePage * ROWS_PER_PAGE + ROWS_PER_PAGE);
  const activeLangCode = boardLanguages[langCycleIdx % boardLanguages.length] || 'en';

  const getTrainDisplayName = (train) => {
    if (activeLangCode === 'en') {
      return train.name.toUpperCase();
    }
    const translated = trainTranslations?.[train.trainKey]?.[activeLangCode];
    return translated || train.name.toUpperCase();
  };

  const nameFontClass =
    activeLangCode === 'te' ? 'font-telugu' :
    activeLangCode === 'hi' ? 'font-hindi' :
    activeLangCode === 'ta' ? 'font-tamil' :
    activeLangCode === 'ml' ? 'font-malayalam' :
    'font-mono tracking-[0.06em]';

  const ledStatusStyle = (tone) => {
    if (tone === 'red') {
      return {
        color: '#ff3636',
        textShadow: '0 0 8px rgba(255,40,40,0.6)',
      };
    }
    if (tone === 'amber') {
      return {
        color: '#ffbe18',
        textShadow: '0 0 8px rgba(255,176,0,0.5)',
      };
    }
    return {
      color: '#25ff64',
      textShadow: '0 0 8px rgba(34,255,95,0.45)',
    };
  };

  const zoneFullName = ZONE_FULL_NAMES[station?.zone] || 'INDIAN RAILWAYS';

  return (
    <div className="w-full bg-black border border-zinc-800 rounded-xl p-6 sm:p-8 flex flex-col animate-fadeIn select-none">
      {/* Clean Display Board Heading */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-5 font-sans">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
          Display Board
        </label>
        <span className="text-sm font-outfit text-zinc-300 font-medium tracking-wide">
          {station.name}
        </span>
      </div>

      {/* Large Physical Brushed-Metal Indian Railways TADDB Hardware Cabinet */}
      <div className="w-full rounded-lg bg-gradient-to-b from-zinc-800/95 via-zinc-900 to-zinc-950 p-[5px] border border-zinc-700/75 shadow-[0_10px_32px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)]">
        {/* Top Station Nameplate Strip */}
        <div className="w-full px-5 py-2.5 rounded-t-[5px] bg-[#0b1b33] border-b border-zinc-700/80 flex items-center justify-between gap-3 font-sans font-bold uppercase text-white">
          <span className="text-[11px] sm:text-xs text-sky-200/90 tracking-[0.14em] hidden sm:inline">
            {zoneFullName}
          </span>
          <span className="text-xs sm:text-[13px] text-white tracking-[0.16em]">
            {station.name} ({station.code}) — TRAIN ARRIVAL / DEPARTURE BOARD
          </span>
          <span className="text-[11px] text-amber-300/95 font-mono tracking-widest shrink-0">
            {activeLangCode.toUpperCase()}
          </span>
        </div>

        {/* Recessed Pitch-Black P10 Tricolor LED Matrix Screen */}
        <div
          className="relative w-full rounded-b-[5px] bg-[#040101] overflow-x-auto no-scrollbar border border-black shadow-[inset_0_3px_14px_rgba(0,0,0,0.98)]"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
            backgroundSize: '4px 4px',
          }}
        >
          {/* Subtle Smoked Glass Reflection */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.025] via-transparent to-transparent z-20"
            aria-hidden="true"
          />

          <div className="relative z-10 min-w-[780px]">
            {/* LED Column Header Strip */}
            <div className="grid grid-cols-[106px_minmax(280px,1fr)_94px_68px_168px_72px] gap-4 px-5 py-3 bg-[#080202] border-b border-zinc-800/90 text-xs sm:text-[13px] font-mono font-bold uppercase tracking-[0.16em]">
              <div style={{ color: '#ff3636', textShadow: '0 0 6px rgba(255,40,40,0.45)' }}>TR. NO</div>
              <div style={{ color: '#ffb81c', textShadow: '0 0 6px rgba(255,180,0,0.4)' }}>TRAIN NAME</div>
              <div style={{ color: '#ffb81c', textShadow: '0 0 6px rgba(255,180,0,0.4)' }}>TIME</div>
              <div className="text-center" style={{ color: '#ff3636', textShadow: '0 0 6px rgba(255,40,40,0.45)' }}>A/D</div>
              <div style={{ color: '#25ff64', textShadow: '0 0 6px rgba(34,255,95,0.35)' }}>STATUS</div>
              <div className="text-right" style={{ color: '#ff3636', textShadow: '0 0 6px rgba(255,40,40,0.45)' }}>PF</div>
            </div>

            {/* 5 Large Physical LED Train Rows */}
            <div className="divide-y divide-zinc-900/95">
              {Array.from({ length: ROWS_PER_PAGE }, (_, rowIdx) => {
                const row = visibleRows[rowIdx];
                if (!row) {
                  return (
                    <div
                      key={`empty-${rowIdx}`}
                      className="grid grid-cols-[106px_minmax(280px,1fr)_94px_68px_168px_72px] gap-4 px-5 h-14 sm:h-16 items-center font-mono text-base sm:text-lg tracking-widest text-[#1c0707]"
                    >
                      <div>88888</div>
                      <div>••••••••••••••••••••</div>
                      <div>88:88</div>
                      <div className="text-center">•</div>
                      <div>••••••••••</div>
                      <div className="text-right">88</div>
                    </div>
                  );
                }

                return (
                  <div
                    key={row.train.no}
                    className="w-full grid grid-cols-[106px_minmax(280px,1fr)_94px_68px_168px_72px] gap-4 px-5 h-14 sm:h-16 items-center text-left bg-transparent"
                  >
                    {/* TR. NO (Glowing Red LED) */}
                    <div
                      className="font-mono text-base sm:text-lg font-bold tracking-[0.12em] tabular-nums"
                      style={{ color: '#ff3232', textShadow: '0 0 9px rgba(255,35,35,0.6)' }}
                    >
                      <span>{row.train.no}</span>
                    </div>

                    {/* TRAIN NAME (Large Amber-Orange LED, EN <-> HI <-> Regional) */}
                    <div
                      className={`text-base sm:text-lg font-semibold truncate ${nameFontClass}`}
                      style={{ color: '#ffae19', textShadow: '0 0 8px rgba(255,165,0,0.4)' }}
                    >
                      {getTrainDisplayName(row.train)}
                    </div>

                    {/* TIME (Large Yellow LED) */}
                    <div
                      className="font-mono text-base sm:text-lg font-bold tracking-[0.1em] tabular-nums"
                      style={{ color: '#ffd028', textShadow: '0 0 8px rgba(255,208,40,0.45)' }}
                    >
                      {row.time}
                    </div>

                    {/* A/D (Red/Amber LED) */}
                    <div
                      className="text-center font-mono text-sm sm:text-[15px] font-bold tracking-wider"
                      style={{ color: '#ff5232', textShadow: '0 0 7px rgba(255,60,40,0.45)' }}
                    >
                      {row.ad}
                    </div>

                    {/* STATUS (Green / Amber / Red Tricolor LED) */}
                    <div
                      className="font-mono text-sm sm:text-[15px] font-bold tracking-[0.08em] truncate"
                      style={ledStatusStyle(row.tone)}
                    >
                      {row.status}
                    </div>

                    {/* PF (Large Bright Red/Green LED) */}
                    <div
                      className={`text-right font-mono text-base sm:text-lg font-bold tracking-[0.12em] tabular-nums ${
                        row.status === 'PF CHANGED' ? 'animate-pulse' : ''
                      }`}
                      style={
                        row.pf === '--' || row.status === 'PF CHANGED'
                          ? { color: '#ff3636', textShadow: '0 0 10px rgba(255,40,40,0.75)' }
                          : { color: '#25ff64', textShadow: '0 0 10px rgba(34,255,95,0.6)' }
                      }
                    >
                      {row.pf}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
