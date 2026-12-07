import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Generates an ISO-standard high-redundancy (ECC Level H, 30%) scannable QR code
 * with clean custom finder eyes and a tight transparent cutout contoured for the center EchoTransit logo.
 */
function buildScannableQrSvgData(urlText) {
  try {
    const qr = QRCode.create(urlText, { errorCorrectionLevel: 'H' });
    const size = qr.modules.size;
    const data = qr.modules.data;

    // public/logo.png is 626x210 (transparent PNG, ~2.981 aspect ratio)
    // Maximize logo legibility (~54% width, ~18% height -> ~10.8% cutout) while staying well inside ECC H (30%) & away from col-6 timing line
    const logoW = Math.min(size * 0.54, size - 15);
    const logoH = logoW / (626 / 210);
    const halfGrid = size / 2;

    // Tight contoured clearance (~0.52 module halo) so QR dots hug the logo cleanly with zero box/bg
    const rx = logoW / 2 + 0.52;
    const ry = logoH / 2 + 0.52;

    const isFinderModule = (r, c) =>
      (r < 7 && c < 7) ||
      (r < 7 && c >= size - 7) ||
      (r >= size - 7 && c < 7);

    const isInsideLogoHalo = (r, c) => {
      const dx = Math.abs(c + 0.5 - halfGrid);
      const dy = Math.abs(r + 0.5 - halfGrid);
      if (dx > rx || dy > ry) return false;
      return Math.pow(dx / rx, 3.2) + Math.pow(dy / ry, 3.2) <= 1;
    };

    const cells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderModule(r, c) || isInsideLogoHalo(r, c)) continue;
        if (data[r * size + c]) {
          cells.push({ r, c });
        }
      }
    }

    const finders = [
      { r: 0, c: 0 },
      { r: 0, c: size - 7 },
      { r: size - 7, c: 0 },
    ];

    return {
      size,
      cells,
      finders,
      logoBox: {
        x: halfGrid - logoW / 2,
        y: halfGrid - logoH / 2,
        w: logoW,
        h: logoH,
      },
    };
  } catch (e) {
    return { size: 21, cells: [], finders: [], logoBox: null };
  }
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
  const shareTimerRef = useRef(null);
  const [playlistIdx, setPlaylistIdx] = useState(0);
  const [shareFeedback, setShareFeedback] = useState(''); // '' | 'copied' | 'shared'
  const [resolvedOrigin, setResolvedOrigin] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : ''
  );

  // If accessed via localhost during local dev, resolve the laptop's LAN IP so phones on Wi-Fi/Hotspot can scan directly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      fetch('/api/network-info')
        .then((res) => (res.ok ? res.json() : null))
        .then((info) => {
          if (info?.origin) {
            setResolvedOrigin(info.origin);
          }
        })
        .catch(() => {});
    } else {
      setResolvedOrigin(window.location.origin);
    }
  }, []);

  const stationCode = (station?.code || 'SC').toUpperCase();
  const qrTargetUrl = `${resolvedOrigin}/live/${stationCode}`;

  const qrSvgData = useMemo(() => buildScannableQrSvgData(qrTargetUrl), [qrTargetUrl]);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, []);

  const showShareStatus = (status) => {
    setShareFeedback(status);
    if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    shareTimerRef.current = setTimeout(() => setShareFeedback(''), 2200);
  };

  const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const renderQrCardPngBlob = async () => {
    const W = 800;
    const H = 960;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Pure crisp white standee background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Header Title & Station Subtitle
    ctx.fillStyle = '#09090b';
    ctx.textAlign = 'center';
    ctx.font = '700 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(`${station?.name || stationCode} (${stationCode})`, W / 2, 74);

    ctx.fillStyle = '#52525b';
    ctx.font = '500 18px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Live Station Board & Multilingual PA Sync', W / 2, 108);

    // Subtle hairline separator
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, 134);
    ctx.lineTo(W - 88, 134);
    ctx.stroke();

    // Draw High-Contrast QR Matrix
    const qrAreaSize = 620;
    const qrLeft = (W - qrAreaSize) / 2;
    const qrTop = 166;
    const scale = qrAreaSize / viewBoxSize;

    // Corner finder eyes
    ctx.fillStyle = '#09090b';
    for (const { r, c } of qrSvgData.finders) {
      const fx = qrLeft + (c + quietPad) * scale;
      const fy = qrTop + (r + quietPad) * scale;
      drawRoundedRectPath(ctx, fx, fy, 7 * scale, 7 * scale, 1.45 * scale);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      drawRoundedRectPath(ctx, fx + scale, fy + scale, 5 * scale, 5 * scale, 0.9 * scale);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      drawRoundedRectPath(ctx, fx + 2 * scale, fy + 2 * scale, 3 * scale, 3 * scale, 0.65 * scale);
      ctx.fill();
    }

    // Data modules
    ctx.fillStyle = '#09090b';
    for (const { r, c } of qrSvgData.cells) {
      drawRoundedRectPath(
        ctx,
        qrLeft + (c + quietPad + 0.04) * scale,
        qrTop + (r + quietPad + 0.04) * scale,
        0.92 * scale,
        0.92 * scale,
        0.22 * scale
      );
      ctx.fill();
    }

    // Transparent EchoTransit Logo in center cutout
    if (qrSvgData.logoBox) {
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const lx = qrLeft + (qrSvgData.logoBox.x + quietPad) * scale;
          const ly = qrTop + (qrSvgData.logoBox.y + quietPad) * scale;
          const lw = qrSvgData.logoBox.w * scale;
          const lh = qrSvgData.logoBox.h * scale;
          ctx.drawImage(img, lx, ly, lw, lh);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = '/logo.png';
      });
    }

    // Bottom scan instruction inside card
    ctx.fillStyle = '#09090b';
    ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('Scan with Phone Camera', W / 2, 846);

    ctx.fillStyle = '#71717a';
    ctx.font = '500 17px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('No app required  •  EchoTransit Live Passenger Sync', W / 2, 882);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  const triggerQrDownload = (blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EchoTransit-${stationCode}-QR.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadQr = async () => {
    const blob = await renderQrCardPngBlob();
    if (!blob) return;
    triggerQrDownload(blob);
    showShareStatus('saved');
  };

  const handleShareQr = async () => {
    const blob = await renderQrCardPngBlob();
    if (!blob) return;

    const qrFile = new File([blob], `EchoTransit-${stationCode}-QR.png`, {
      type: 'image/png',
    });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      (!navigator.canShare || navigator.canShare({ files: [qrFile] }))
    ) {
      try {
        await navigator.share({
          files: [qrFile],
          title: `${station?.name || stationCode} (${stationCode}) • EchoTransit QR`,
          text: `Scan this EchoTransit QR with your phone camera for live announcements at ${station?.name || stationCode}.`,
        });
        showShareStatus('shared');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    // Desktop fallback: copy PNG QR image directly to clipboard for easy WhatsApp/chat paste, else download PNG
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator?.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showShareStatus('copied');
        return;
      }
    } catch (e) {}

    triggerQrDownload(blob);
    showShareStatus('saved');
  };

  // Sync playlist cursor cleanly when junction changes or user picks a specific video ad
  useEffect(() => {
    setPlaylistIdx(0);
  }, [station?.code]);

  useEffect(() => {
    if ((!displayAd?.videoSrc && !displayAd?.imageSrc) || stationVideoAds.length === 0) return;
    const matchIdx = stationVideoAds.findIndex((ad) => ad.id === displayAd.id);
    if (matchIdx !== -1) {
      setPlaylistIdx(matchIdx);
    }
  }, [displayAd?.id, displayAd?.videoSrc, displayAd?.imageSrc, stationVideoAds]);

  // Resolve active media ad: while broadcasting commercial audio, lock to displayAd;
  // while idle, cycle cleanly through this junction's video & image sponsor spots.
  const idlePlaylistAd = stationVideoAds[playlistIdx % Math.max(1, stationVideoAds.length)] || null;
  const activeMediaAd = isCommercialBroadcasting
    ? displayAd
    : (idlePlaylistAd || displayAd);
  const activeVideoSrc = activeMediaAd?.videoSrc || null;
  const activeImageSrc = !activeVideoSrc ? (activeMediaAd?.imageSrc || null) : null;
  const shouldSingleLoop = !isCommercialBroadcasting && stationVideoAds.length <= 1;

  const handleVideoEnded = () => {
    if (!isCommercialBroadcasting && stationVideoAds.length > 1) {
      setPlaylistIdx((prev) => (prev + 1) % stationVideoAds.length);
    }
  };

  // Auto-advance idle image sponsor banner (e.g. Chennai Silks) after 10s when station has multiple media ads
  useEffect(() => {
    if (isCommercialBroadcasting || !activeImageSrc || stationVideoAds.length <= 1) return undefined;
    const timer = setTimeout(() => {
      setPlaylistIdx((prev) => (prev + 1) % stationVideoAds.length);
    }, 10000);
    return () => clearTimeout(timer);
  }, [isCommercialBroadcasting, activeImageSrc, playlistIdx, stationVideoAds.length]);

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

  const quietPad = 2;
  const viewBoxSize = qrSvgData.size + quietPad * 2;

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
                ) : activeImageSrc ? (
                  <img
                    src={activeImageSrc}
                    alt={activeMediaAd?.title || 'Commercial Sponsor Banner'}
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  /* Clean Full-Bleed Sponsor Slide When Text-Only Ad Is On Air */
                  <div className="w-full h-full bg-[#06080d] flex flex-col items-center justify-center p-8 text-center">
                    <span className="text-xs font-mono uppercase tracking-[0.25em] text-zinc-400">
                      {activeMediaAd?.sponsor}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-3 max-w-lg">
                      {activeMediaAd?.title}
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

        {/* RIGHT SIDE: Live Scannable Station Passenger QR */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="w-full flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-5 font-sans">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
              Passenger Live QR
            </label>
            <span className="text-sm font-outfit text-zinc-300 font-medium tracking-wide">
              {stationCode}
            </span>
          </div>

          <div className="w-full flex-1 rounded-lg border border-zinc-800/90 bg-zinc-950/60 p-6 flex flex-col items-center justify-center text-center">
            <div className="p-3.5 rounded-xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
              <svg
                viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                className="w-44 h-44 sm:w-48 sm:h-48 block"
                role="img"
                aria-label={`Branded EchoTransit QR code for ${station?.name || stationCode}`}
              >
                <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />

                {/* Stylized High-Contrast Corner Finder Eyes */}
                {qrSvgData.finders.map(({ r, c }) => (
                  <g key={`finder-${r}-${c}`} transform={`translate(${c + quietPad}, ${r + quietPad})`}>
                    <rect x={0} y={0} width={7} height={7} rx={1.45} fill="#09090b" />
                    <rect x={1} y={1} width={5} height={5} rx={0.9} fill="#ffffff" />
                    <rect x={2} y={2} width={3} height={3} rx={0.65} fill="#09090b" />
                  </g>
                ))}

                {/* Crisp High-Contrast QR Data Modules */}
                {qrSvgData.cells.map(({ r, c }) => (
                  <rect
                    key={`${r}-${c}`}
                    x={c + quietPad + 0.04}
                    y={r + quietPad + 0.04}
                    width={0.92}
                    height={0.92}
                    rx={0.22}
                    fill="#09090b"
                  />
                ))}

                {/* Transparent EchoTransit Logo Directly Embedded in QR Formation (No Border / No Box) */}
                {qrSvgData.logoBox && (
                  <image
                    href="/logo.png"
                    x={qrSvgData.logoBox.x + quietPad}
                    y={qrSvgData.logoBox.y + quietPad}
                    width={qrSvgData.logoBox.w}
                    height={qrSvgData.logoBox.h}
                    preserveAspectRatio="xMidYMid meet"
                  />
                )}
              </svg>
            </div>

            <div className="mt-5 flex flex-col items-center">
              <h4 className="text-sm font-semibold text-white tracking-tight">
                Scan with Phone Camera
              </h4>
              <p className="text-xs text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
                Open your mobile camera to sync live train status, coach positions &amp; multilingual announcements for {station?.name}.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300 tracking-wide">
                <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span>No app required &bull; Instant browser sync</span>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleShareQr}
                  className="h-8 px-3.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-[11px] font-medium text-zinc-200 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  {shareFeedback === 'shared' || shareFeedback === 'copied' ? (
                    <>
                      <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span className="text-emerald-300">
                        {shareFeedback === 'copied' ? 'QR Copied' : 'QR Shared'}
                      </span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>
                      <span>Share QR</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadQr}
                  aria-label="Download QR image"
                  title="Save QR PNG card"
                  className="h-8 px-3 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-[11px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  {shareFeedback === 'saved' ? (
                    <>
                      <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span className="text-emerald-300">Saved</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span>Save QR</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
