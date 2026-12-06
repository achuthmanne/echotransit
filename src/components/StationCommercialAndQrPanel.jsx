import React, { useEffect, useMemo, useRef, useState } from 'react';

const QR_SIZE = 25;

/**
 * Generates a realistic deterministic 25x25 QR-style binary matrix
 * with standard 7x7 finder eyes, 5x5 alignment pattern, and timing tracks.
 */
function buildStationDummyQrMatrix(seedText) {
  const grid = Array.from({ length: QR_SIZE }, () => Array(QR_SIZE).fill(false));

  const placeFinderEye = (startR, startC) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isOuterBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInnerCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startR + r][startC + c] = isOuterBorder || isInnerCore;
      }
    }
  };

  placeFinderEye(0, 0);
  placeFinderEye(0, QR_SIZE - 7);
  placeFinderEye(QR_SIZE - 7, 0);

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const isEdge = r === 0 || r === 4 || c === 0 || c === 4;
      const isCenter = r === 2 && c === 2;
      grid[16 + r][16 + c] = isEdge || isCenter;
    }
  }

  for (let i = 8; i < QR_SIZE - 8; i++) {
    const val = i % 2 === 0;
    grid[6][i] = val;
    grid[i][6] = val;
  }

  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const isReservedCell = (r, c) => {
    if (r <= 7 && c <= 7) return true;
    if (r <= 7 && c >= QR_SIZE - 8) return true;
    if (r >= QR_SIZE - 8 && c <= 7) return true;
    if (r >= 16 && r <= 20 && c >= 16 && c <= 20) return true;
    if (r === 6 || c === 6) return true;
    return false;
  };

  for (let r = 0; r < QR_SIZE; r++) {
    for (let c = 0; c < QR_SIZE; c++) {
      if (isReservedCell(r, c)) continue;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      grid[r][c] = (seed & 1) === 1;
    }
  }

  return grid;
}

export default function StationCommercialAndQrPanel({
  station,
  displayAd,
  stationVideoAds = [],
  isCommercialBroadcasting,
  adClipActive,
  adClipTime,
  commercialPlaybackTime,
}) {
  const videoRef = useRef(null);
  const prevClipActiveRef = useRef(false);
  const [playlistIdx, setPlaylistIdx] = useState(0);

  const qrMatrix = useMemo(
    () => buildStationDummyQrMatrix(`ECHOTRANSIT-${station?.code || 'SC'}`),
    [station?.code]
  );

  // Sync playlist cursor cleanly when junction changes or user picks a specific video ad
  useEffect(() => {
    setPlaylistIdx(0);
  }, [station?.code]);

  useEffect(() => {
    if (!displayAd?.videoSrc || stationVideoAds.length === 0) return;
    const matchIdx = stationVideoAds.findIndex((ad) => ad.id === displayAd.id);
    if (matchIdx !== -1) {
      setPlaylistIdx(matchIdx);
    }
  }, [displayAd?.id, displayAd?.videoSrc, stationVideoAds]);

  // Actively show live audio-only sponsor billboard ONLY while that audio-only commercial is broadcasting;
  // otherwise cycle continuously through this junction's real station video ads.
  const isPlayingAudioOnlySpot = isCommercialBroadcasting && !displayAd?.videoSrc;
  const idlePlaylistAd = stationVideoAds[playlistIdx % Math.max(1, stationVideoAds.length)] || null;
  const activeVideoSrc = isPlayingAudioOnlySpot
    ? null
    : isCommercialBroadcasting
    ? (displayAd?.videoSrc || null)
    : (idlePlaylistAd?.videoSrc || displayAd?.videoSrc || null);
  const shouldSingleLoop = !isCommercialBroadcasting && stationVideoAds.length <= 1;

  const handleVideoEnded = () => {
    if (!isCommercialBroadcasting && stationVideoAds.length > 1) {
      setPlaylistIdx((prev) => (prev + 1) % stationVideoAds.length);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeVideoSrc) return;

    if (isCommercialBroadcasting) {
      video.loop = false;

      if (adClipActive) {
        const targetTime = Math.max(0, adClipTime || 0);
        if (!prevClipActiveRef.current) {
          try {
            video.currentTime = targetTime;
          } catch (e) {}
        } else if (Math.abs((video.currentTime || 0) - targetTime) > 0.45) {
          try {
            video.currentTime = targetTime;
          } catch (e) {}
        }

        if (video.paused) {
          video.play().catch(() => {});
        }
        prevClipActiveRef.current = true;
      } else {
        // Hold frame 0 during opening/closing 1.3s mic_chirp tone for clean AV lock
        if (!video.paused) {
          video.pause();
        }
        if (!prevClipActiveRef.current) {
          try {
            video.currentTime = 0;
          } catch (e) {}
        }
        prevClipActiveRef.current = false;
      }
    } else {
      // Idle station signage mode: continuous smooth silent video playlist rotation
      prevClipActiveRef.current = false;
      video.loop = shouldSingleLoop;
      if (video.paused) {
        video.play().catch(() => {});
      }
    }
  }, [activeVideoSrc, isCommercialBroadcasting, adClipActive, adClipTime, shouldSingleLoop]);

  return (
    <div className="w-full bg-black border border-zinc-800 rounded-xl p-6 sm:p-8 flex flex-col animate-fadeIn select-none">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* LEFT SIDE: Real Station Concourse LED Ad Display Board */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="w-full flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-5 font-sans">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
              Ad Display Board
            </label>
            <span className="text-sm font-outfit text-zinc-300 font-medium tracking-wide">
              {station?.name}
            </span>
          </div>

          {/* Sleek Real-World Brushed Aluminum & Matte-Black Station LED Cabinet */}
          <div className="w-full flex-1 flex flex-col justify-center">
            <div className="w-full rounded-[6px] bg-gradient-to-b from-zinc-700/85 via-zinc-900 to-zinc-950 p-[6px] sm:p-[8px] border border-zinc-700/80 shadow-[0_14px_40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.12)]">
              {/* Edge-to-Edge Recessed LED Video Panel */}
              <div className="relative w-full aspect-video bg-black rounded-[2px] overflow-hidden border border-black">
                {activeVideoSrc ? (
                  <video
                    ref={videoRef}
                    key={activeVideoSrc}
                    src={activeVideoSrc}
                    autoPlay
                    loop={shouldSingleLoop}
                    muted
                    playsInline
                    preload="auto"
                    onEnded={handleVideoEnded}
                    className="w-full h-full object-cover bg-black"
                  />
                ) : (
                  /* Clean Full-Bleed Sponsor Slide When Audio-Only Ad Is On Air */
                  <div className="w-full h-full bg-[#06080d] flex flex-col items-center justify-center p-8 text-center">
                    <span className="text-xs font-mono uppercase tracking-[0.25em] text-zinc-400">
                      {displayAd?.sponsor}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-3 max-w-lg">
                      {displayAd?.title}
                    </h3>
                    <div className="w-48 h-1 rounded-full bg-zinc-800 overflow-hidden mt-6">
                      <div
                        className="h-full bg-white transition-all duration-150"
                        style={{
                          width: `${Math.min(100, Math.max(0, ((commercialPlaybackTime?.current || 0) / (commercialPlaybackTime?.total || 1)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Subtle Real LED Glass Sheen + Micro-Pixel Grid Texture */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 0.5px, transparent 0.5px)',
                    backgroundSize: '3px 3px',
                  }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Minimal Bottom Hardware Bezel Accent Strip (Like Physical Station LED TV Frames) */}
              <div className="w-full pt-1.5 pb-0.5 px-2 flex items-center justify-between">
                <div className="w-10 h-[2px] rounded-full bg-zinc-700/60" />
                <div className="w-6 h-[2px] rounded-full bg-zinc-700/50" />
                <div className="w-10 h-[2px] rounded-full bg-zinc-700/60" />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Clean Passenger QR Board */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="w-full flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-5 font-sans">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
              Passenger Live QR
            </label>
            <span className="text-sm font-outfit text-zinc-300 font-medium tracking-wide">
              {station?.code}
            </span>
          </div>

          <div className="w-full flex-1 rounded-lg border border-zinc-800/90 bg-zinc-950/60 p-6 flex flex-col items-center justify-center text-center">
            <div className="p-3.5 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
              <svg
                viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
                className="w-40 h-40 sm:w-44 sm:h-44 block"
                shapeRendering="crispEdges"
                role="img"
                aria-label={`Passenger live board QR code for ${station?.name || 'Station'}`}
              >
                <rect width={QR_SIZE} height={QR_SIZE} fill="#ffffff" />
                {qrMatrix.map((row, r) =>
                  row.map((filled, c) =>
                    filled ? (
                      <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#09090b" />
                    ) : null
                  )
                )}
              </svg>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-semibold text-white tracking-tight">
                Scan for Live Station Board
              </h4>
              <p className="text-xs text-zinc-400 mt-1 max-w-[230px] leading-relaxed">
                Live arrivals, coach positions &amp; multilingual announcements for {station?.name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
