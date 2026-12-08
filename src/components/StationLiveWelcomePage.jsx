import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  RAILWAY_TRAINS,
  TRAIN_NAME_TRANSLATIONS,
  doesTrainServeStation,
  findRailwayStationByCode,
} from '../utils/railwayStations';
import {
  COMMERCIAL_ADS,
  WebAudioAnnouncementPlayer,
  buildRailwayAudioSequence,
  getSecurityAlertAudioClip,
} from '../utils/announcementAudioEngine';
import { subscribeStationBroadcast } from '../utils/liveBroadcastSync';
import { getIstNowMinutes, resolveTrainLifecycle } from '../utils/stationLifecycleEngine';
import TrainCoachFormationStrip from './TrainCoachFormationStrip';

const LANG_KEY_MAP = {
  te: 'telugu',
  hi: 'hindi',
  en: 'english',
  ta: 'tamil',
  ml: 'malayalam',
};

const PHASE_BADGE_LABELS = {
  approaching: 'Arriving Shortly',
  arrival: 'Has Arrived',
  halting: 'Halting',
  departure: 'Ready to Depart',
  terminated: 'Terminated',
  delayed: 'Delay Alert',
  platform_change: 'Platform Change',
  diverted: 'Route Diverted',
  cancelled: 'Cancelled',
};

function formatClockSec(sec) {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatIstClock(ms) {
  if (!ms) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  } catch (e) {
    return '';
  }
}

function formatIstDate(ms) {
  if (!ms) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch (e) {
    return '';
  }
}

function resolvePhaseLabel(item) {
  if (!item) return '';
  if (item.category === 'security') {
    return item.securityTitle || 'Security Alert';
  }
  if (item.category === 'coach') {
    return item.coachGuidanceMode === 'front_rear' ? 'Coach Position' : 'Coach Guidance';
  }
  return PHASE_BADGE_LABELS[item.phase] || 'Live Announcement';
}

function resolvePfLabel(platformStr) {
  if (!platformStr) return '';
  return /^PF\s*/i.test(platformStr) ? platformStr : `PF ${platformStr}`;
}

const PASSENGER_SESSION_TTL_MS = 6 * 60 * 60 * 1000;

function readPassengerSession(code) {
  const key = `echotransit_session_${code}`;
  for (const store of [
    typeof sessionStorage !== 'undefined' ? sessionStorage : null,
    typeof localStorage !== 'undefined' ? localStorage : null,
  ]) {
    if (!store) continue;
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed?.savedAtMs && Date.now() - parsed.savedAtMs > PASSENGER_SESSION_TTL_MS) {
        continue;
      }
      if (parsed && parsed.step === 'ready' && parsed.selectedLang && parsed.selectedTrainNo) {
        return parsed;
      }
    } catch (e) {}
  }
  return null;
}

function readSavedHistory(code) {
  const key = `echotransit_hist_${code}`;
  for (const store of [
    typeof sessionStorage !== 'undefined' ? sessionStorage : null,
    typeof localStorage !== 'undefined' ? localStorage : null,
  ]) {
    if (!store) continue;
    try {
      const raw = store.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
  }
  return [];
}

const PASSENGER_LANGUAGES = [
  { id: 'en', label: 'English', script: 'English', fontClass: 'font-sans' },
  { id: 'te', label: 'Telugu', script: 'తెలుగు', fontClass: 'font-telugu' },
  { id: 'hi', label: 'Hindi', script: 'हिन्दी', fontClass: 'font-hindi' },
  { id: 'ta', label: 'Tamil', script: 'தமிழ்', fontClass: 'font-tamil' },
  { id: 'ml', label: 'Malayalam', script: 'മലയാളം', fontClass: 'font-malayalam' },
];

/**
 * Dynamically scales the junction title font size to maximize single-line
 * width inside its container without wrapping or shrinking unnecessarily.
 */
function AutoFitJunctionTitle({ text, minPx = 18, maxPx = 40, className = '' }) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [fontSizePx, setFontSizePx] = useState(maxPx);

  const fitText = () => {
    const container = containerRef.current;
    const el = textRef.current;
    if (!container || !el) return;

    const availWidth = container.clientWidth;
    if (availWidth <= 0) return;

    el.style.fontSize = `${maxPx}px`;
    const naturalWidth = el.scrollWidth;
    if (naturalWidth <= availWidth) {
      el.style.fontSize = `${maxPx}px`;
      setFontSizePx(maxPx);
      return;
    }

    const fitted = Math.max(minPx, Math.floor((availWidth / naturalWidth) * maxPx * 0.985));
    el.style.fontSize = `${fitted}px`;
    setFontSizePx(fitted);
  };

  useLayoutEffect(() => {
    fitText();
  }, [text, maxPx, minPx]);

  useEffect(() => {
    let active = true;
    const refit = () => {
      if (active) fitText();
    };

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(refit).catch(() => {});
    }

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      ro = new ResizeObserver(refit);
      ro.observe(containerRef.current);
    } else {
      window.addEventListener('resize', refit);
    }

    return () => {
      active = false;
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', refit);
    };
  }, [text, maxPx, minPx]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden text-center">
      <h1
        ref={textRef}
        style={{ fontSize: `${fontSizePx}px` }}
        className={`inline-block whitespace-nowrap leading-[1.1] ${className}`}
      >
        {text}
      </h1>
    </div>
  );
}

export default function StationLiveWelcomePage({ stationCode }) {
  const station = useMemo(() => findRailwayStationByCode(stationCode), [stationCode]);
  const initialSession = useMemo(() => readPassengerSession(station.code), [station.code]);

  const [step, setStep] = useState(() => (initialSession ? 'ready' : 'welcome')); // 'welcome' | 'lang' | 'train' | 'ready'
  const [selectedLang, setSelectedLang] = useState(() => initialSession?.selectedLang || null);
  const [selectedTrainNo, setSelectedTrainNo] = useState(() => initialSession?.selectedTrainNo || null);
  const [isTrainSearchOpen, setIsTrainSearchOpen] = useState(false);
  const [trainQuery, setTrainQuery] = useState('');
  const [liveBroadcast, setLiveBroadcast] = useState(null);
  const [hasInitialLiveSync, setHasInitialLiveSync] = useState(false);
  const [stationOverrides, setStationOverrides] = useState({});
  const [liveClockTick, setLiveClockTick] = useState(() => ({
    nowMinutes: getIstNowMinutes(),
    nowMs: Date.now(),
  }));
  const [localHistory, setLocalHistory] = useState(() => readSavedHistory(station.code));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [returnToReadyAfterLang, setReturnToReadyAfterLang] = useState(false);
  const [replayingItem, setReplayingItem] = useState(null);
  const [adPlaylistIdx, setAdPlaylistIdx] = useState(0);
  const [outgoingSlide, setOutgoingSlide] = useState(null);
  const [isAdMuted, setIsAdMuted] = useState(true);
  const [isPassengerAudioPlaying, setIsPassengerAudioPlaying] = useState(false);
  const [isPassengerAudioPaused, setIsPassengerAudioPaused] = useState(false);
  const [passengerAudioTime, setPassengerAudioTime] = useState({ current: 0, total: 0 });
  const searchInputRef = useRef(null);
  const adVideoRef = useRef(null);
  const adPlayerRef = useRef(null);
  const adPrevClipActiveRef = useRef(false);
  const adSessionChirpPlayedRef = useRef(false);
  const passengerPlayerRef = useRef(null);
  const lastPlayedBroadcastIdRef = useRef(null);
  const isPostRefreshBlockedRef = useRef(false);
  const prevIsLiveRef = useRef(false);
  const lastSlideRef = useRef(null);
  const outgoingTimerRef = useRef(null);

  const prevStationCodeRef = useRef(station.code);

  // Restore saved session on refresh/reopen; only reset broadcast state when switching stations
  useEffect(() => {
    const stationChanged = prevStationCodeRef.current !== station.code;
    prevStationCodeRef.current = station.code;

    const saved = readPassengerSession(station.code);
    setIsTrainSearchOpen(false);
    setTrainQuery('');
    if (stationChanged) {
      setLiveBroadcast(null);
      setStationOverrides({});
    }
    setHasInitialLiveSync(false);
    setReplayingItem(null);
    setIsHistoryOpen(false);
    setReturnToReadyAfterLang(false);
    setAdPlaylistIdx(0);
    lastPlayedBroadcastIdRef.current = null;
    setLocalHistory(readSavedHistory(station.code));

    const fallbackSyncTimer = setTimeout(() => {
      setHasInitialLiveSync(true);
    }, 650);

    if (saved) {
      setStep('ready');
      setSelectedLang(saved.selectedLang);
      setSelectedTrainNo(saved.selectedTrainNo);
      return () => clearTimeout(fallbackSyncTimer);
    }

    setStep('welcome');
    setSelectedLang(null);
    setSelectedTrainNo(null);
    const timer = setTimeout(() => {
      setStep('lang');
    }, 1800);
    return () => {
      clearTimeout(fallbackSyncTimer);
      clearTimeout(timer);
    };
  }, [station.code]);

  // Persist passenger's selected language, train & ready state across browser refresh and QR reopens
  useEffect(() => {
    const payload = JSON.stringify({
      step,
      selectedLang,
      selectedTrainNo,
      savedAtMs: Date.now(),
    });
    const key = `echotransit_session_${station.code}`;
    try {
      sessionStorage.setItem(key, payload);
    } catch (e) {}
    try {
      localStorage.setItem(key, payload);
    } catch (e) {}
  }, [station.code, step, selectedLang, selectedTrainNo]);

  // Keep mobile Electric A/D Board IST clock synced every 15s with console StationTaddbBoard
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setLiveClockTick({
        nowMinutes: getIstNowMinutes(),
        nowMs: Date.now(),
      });
    }, 15000);
    return () => clearInterval(clockTimer);
  }, []);

  // Subscribe to real-time station broadcasts, TADDB overrides & history
  useEffect(() => {
    const unsubscribe = subscribeStationBroadcast(station.code, (payload) => {
      setHasInitialLiveSync(true);
      setLiveBroadcast(payload);
      if (!payload) return;

      if (payload.overrides && typeof payload.overrides === 'object') {
        setStationOverrides(payload.overrides);
      }

      const incoming = [];
      if (Array.isArray(payload.history)) {
        incoming.push(...payload.history);
      }
      if (
        payload.active &&
        payload.broadcastId &&
        ((payload.trainNo && (payload.category === 'movement' || payload.category === 'coach')) ||
          payload.category === 'security')
      ) {
        incoming.push({
          broadcastId: payload.broadcastId,
          stationCode: payload.stationCode,
          category: payload.category,
          trainNo: payload.trainNo || null,
          trainName: payload.trainName || null,
          phase: payload.phase,
          coachGuidanceMode: payload.coachGuidanceMode || 'full_rake',
          platform: payload.platform || null,
          securityAlertId: payload.securityAlertId || null,
          securityTitle: payload.securityTitle || null,
          securityBadge: payload.securityBadge || null,
          isUrgent: Boolean(payload.isUrgent),
          scripts: payload.scripts || {},
          audioMeta: payload.audioMeta || null,
          startedAtMs: payload.startedAtMs || Date.now(),
        });
      }

      if (incoming.length > 0) {
        setLocalHistory((prev) => {
          const map = new Map();
          for (const item of [...incoming, ...prev]) {
            if (item?.broadcastId && !map.has(item.broadcastId)) {
              map.set(item.broadcastId, item);
            }
          }
          const merged = Array.from(map.values())
            .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0))
            .slice(0, 30);
          const histJson = JSON.stringify(merged);
          const histKey = `echotransit_hist_${station.code}`;
          try {
            sessionStorage.setItem(histKey, histJson);
          } catch (e) {}
          try {
            localStorage.setItem(histKey, histJson);
          } catch (e) {}
          return merged;
        });
      }
    });
    return () => unsubscribe();
  }, [station.code]);

  // Auto-focus full-page search input when opened
  useEffect(() => {
    if (isTrainSearchOpen && searchInputRef.current) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [isTrainSearchOpen]);

  const stationTrains = useMemo(() => {
    const serving = RAILWAY_TRAINS.filter((t) => doesTrainServeStation(t, station));
    return serving
      .map((train) => {
        const override = stationOverrides?.[train.no] || null;
        const lifecycle = resolveTrainLifecycle(
          train,
          station,
          liveClockTick.nowMinutes,
          override,
          liveClockTick.nowMs
        );
        return { train, lifecycle };
      })
      .sort((a, b) => (
        a.lifecycle.tier !== b.lifecycle.tier
          ? a.lifecycle.tier - b.lifecycle.tier
          : a.lifecycle.sortDelta - b.lifecycle.sortDelta
      ));
  }, [station, liveClockTick, stationOverrides]);

  const filteredTrains = useMemo(() => {
    const q = trainQuery.trim().toLowerCase();
    if (!q) return stationTrains;
    return stationTrains.filter(
      ({ train }) =>
        train.no.toLowerCase().includes(q) ||
        train.name.toLowerCase().includes(q) ||
        train.from.toLowerCase().includes(q) ||
        train.to.toLowerCase().includes(q)
    );
  }, [stationTrains, trainQuery]);

  const selectedBoardIndex = useMemo(
    () => stationTrains.findIndex(({ train }) => train.no === selectedTrainNo),
    [stationTrains, selectedTrainNo]
  );

  const selectedTrainEntry = selectedBoardIndex !== -1 ? stationTrains[selectedBoardIndex] : null;

  // Mirrors Console StationTaddbBoard: whenever this train serves the active station, keep Electric Board synced live
  const isTrainOnNtesBoard = Boolean(selectedTrainEntry);

  const liveTrainCoaches = useMemo(() => {
    if (!selectedTrainEntry) return [];
    const customRake = stationOverrides?.__customRakes?.[selectedTrainEntry.train.no];
    if (Array.isArray(customRake) && customRake.length > 0) return customRake;
    const overrideCoaches = stationOverrides?.[selectedTrainEntry.train.no]?.coaches;
    if (Array.isArray(overrideCoaches) && overrideCoaches.length > 0) return overrideCoaches;
    return Array.isArray(selectedTrainEntry.train.coaches) ? selectedTrainEntry.train.coaches : [];
  }, [selectedTrainEntry, stationOverrides]);

  const electricBoardTrainName = useMemo(() => {
    if (!selectedTrainEntry) return '';
    const langCode = selectedLang || 'en';
    if (langCode === 'en') {
      return selectedTrainEntry.train.name.toUpperCase();
    }
    return (
      TRAIN_NAME_TRANSLATIONS?.[selectedTrainEntry.train.trainKey]?.[langCode] ||
      selectedTrainEntry.train.name.toUpperCase()
    );
  }, [selectedTrainEntry, selectedLang]);

  const selectedLangObj = useMemo(
    () => PASSENGER_LANGUAGES.find((l) => l.id === selectedLang) || null,
    [selectedLang]
  );

  // Prioritized silent ad playlist: selected language visual spot first, then station visual spots
  const visualAdsPlaylist = useMemo(() => {
    const allVisual = COMMERCIAL_ADS.filter((ad) => Boolean(ad.videoSrc || ad.imageSrc));
    const stationLangs = station.languages || ['te', 'hi', 'en'];
    const scoped = allVisual.filter(
      (ad) => ad.lang === selectedLang || ad.lang === 'all' || stationLangs.includes(ad.lang)
    );
    const pool = scoped.length > 0 ? scoped : allVisual;
    return [...pool].sort((a, b) => {
      if (a.lang === selectedLang && b.lang !== selectedLang) return -1;
      if (b.lang === selectedLang && a.lang !== selectedLang) return 1;
      const idxA = stationLangs.indexOf(a.lang);
      const idxB = stationLangs.indexOf(b.lang);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
  }, [station.languages, selectedLang]);

  useEffect(() => {
    setAdPlaylistIdx(0);
  }, [selectedLang, station.code]);

  const activeLiveAnnouncementText = useMemo(() => {
    if (!liveBroadcast || !liveBroadcast.active) return '';
    if (String(liveBroadcast.stationCode || '').toUpperCase() !== station.code) return '';
    const isSecurityBroadcast = liveBroadcast.category === 'security';
    const isSelectedTrainBroadcast =
      Boolean(selectedTrainNo && liveBroadcast.trainNo === selectedTrainNo) &&
      (liveBroadcast.category === 'movement' || liveBroadcast.category === 'coach');
    if (!isSecurityBroadcast && !isSelectedTrainBroadcast) return '';
    const langKey = selectedLang || 'en';
    return liveBroadcast.scripts?.[langKey] || liveBroadcast.scripts?.en || '';
  }, [liveBroadcast, station.code, selectedTrainNo, selectedLang]);

  const isLiveForSelectedTrain = Boolean(activeLiveAnnouncementText);

  // Past announcements merged from station SSE history + local session history (selected train + station-wide security alerts)
  const pastTrainAnnouncements = useMemo(() => {
    const serverHistory = Array.isArray(liveBroadcast?.history) ? liveBroadcast.history : [];
    const seen = new Set();
    const combined = [];
    for (const item of [...serverHistory, ...localHistory]) {
      if (item?.broadcastId && !seen.has(item.broadcastId)) {
        seen.add(item.broadcastId);
        combined.push(item);
      }
    }
    const langKey = selectedLang || 'en';
    const liveId = isLiveForSelectedTrain ? liveBroadcast?.broadcastId : null;

    return combined
      .filter(
        (item) =>
          item &&
          item.broadcastId !== liveId &&
          ((item.trainNo === selectedTrainNo &&
            (item.category === 'movement' || item.category === 'coach')) ||
            item.category === 'security') &&
          Boolean(item.scripts?.[langKey] || item.scripts?.en)
      )
      .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0))
      .slice(0, 12);
  }, [liveBroadcast?.history, liveBroadcast?.broadcastId, localHistory, isLiveForSelectedTrain, selectedTrainNo, selectedLang]);

  const isReplayMode = !isLiveForSelectedTrain && Boolean(replayingItem);
  const activeDisplayItem = isLiveForSelectedTrain ? liveBroadcast : isReplayMode ? replayingItem : null;
  const activeDisplayText = activeDisplayItem
    ? activeDisplayItem.scripts?.[selectedLang || 'en'] || activeDisplayItem.scripts?.en || ''
    : '';
  const isAnnouncementVisible = Boolean(activeDisplayText);

  const currentAd = visualAdsPlaylist.length > 0
    ? visualAdsPlaylist[adPlaylistIdx % visualAdsPlaylist.length]
    : null;

  // Reset replay & history drawer if selected train changes or user leaves the ready screen
  useEffect(() => {
    if (step !== 'ready') {
      setReplayingItem(null);
      setIsHistoryOpen(false);
    }
  }, [step, selectedTrainNo]);

  // Clean up both announcement & ad WebAudio players on unmount or station change
  useEffect(() => {
    return () => {
      if (passengerPlayerRef.current) {
        passengerPlayerRef.current.stop();
      }
      if (adPlayerRef.current) {
        adPlayerRef.current.stop();
      }
    };
  }, [station.code]);

  const ensureAdPlayer = () => {
    if (!adPlayerRef.current) {
      adPlayerRef.current = new WebAudioAnnouncementPlayer();
    }
    return adPlayerRef.current;
  };

  // Ad visual & full IPIS protocol sync (opening mic_chirp ONCE at start of ad block, muted OR unmuted)
  useEffect(() => {
    if (step !== 'ready' || !hasInitialLiveSync || isAnnouncementVisible || !currentAd) {
      adPlayerRef.current?.stop();
      if (adVideoRef.current && !adVideoRef.current.paused) {
        adVideoRef.current.pause();
      }
      adPrevClipActiveRef.current = false;
      adSessionChirpPlayedRef.current = false;
      return;
    }

    const vid = adVideoRef.current;
    if (vid) {
      vid.muted = true;
      vid.defaultMuted = true;
    }

    if (!currentAd.src) {
      if (vid && vid.paused) {
        vid.play().catch(() => {});
      }
      return;
    }

    const adPlayer = ensureAdPlayer();
    adPlayer.setMuted(isAdMuted);
    adPrevClipActiveRef.current = false;

    if (vid && !vid.paused) {
      vid.pause();
    }
    if (vid) {
      try {
        vid.currentTime = 0;
      } catch (e) {}
    }

    adPlayer.onProgress = ({ adClipActive, clipTime }) => {
      const video = adVideoRef.current;
      if (!video) return;
      if (adClipActive) {
        const target = Math.max(0, clipTime || 0);
        if (!adPrevClipActiveRef.current || Math.abs((video.currentTime || 0) - target) > 0.45) {
          try {
            video.currentTime = target;
          } catch (e) {}
        }
        if (video.paused) {
          video.play().catch(() => {});
        }
        adPrevClipActiveRef.current = true;
      } else {
        if (!video.paused) {
          video.pause();
        }
        if (!adPrevClipActiveRef.current) {
          try {
            video.currentTime = 0;
          } catch (e) {}
        }
        adPrevClipActiveRef.current = false;
      }
    };

    adPlayer.onEnded = () => {
      adPrevClipActiveRef.current = false;
      if (visualAdsPlaylist.length > 1) {
        setAdPlaylistIdx((prev) => (prev + 1) % visualAdsPlaylist.length);
      } else if (step === 'ready' && !isAnnouncementVisible) {
        setAdPlaylistIdx((prev) => prev + 1);
      }
    };

    adPlayer.onError = () => {
      adPrevClipActiveRef.current = false;
    };

    adPlayer.onAutoplayBlocked = () => {
      setIsAdMuted(true);
    };

    const needsOpeningChirp = !adSessionChirpPlayedRef.current;
    adSessionChirpPlayedRef.current = true;

    adPlayer.play({
      sequence: [currentAd.src],
      withChime: false,
      withAmbience: true,
      withOpeningChirp: needsOpeningChirp,
      withClosingChirp: false,
      muted: isAdMuted,
    }).catch(() => {});

    return () => {
      adPlayerRef.current?.stop();
    };
  }, [step, hasInitialLiveSync, isAnnouncementVisible, currentAd?.id, currentAd?.src, adPlaylistIdx, visualAdsPlaylist.length]);

  // Apply mute/unmute live via GainNode without interrupting or restarting current ad
  useEffect(() => {
    ensureAdPlayer().setMuted(isAdMuted);
  }, [isAdMuted]);

  const ensurePassengerPlayer = () => {
    if (!passengerPlayerRef.current) {
      passengerPlayerRef.current = new WebAudioAnnouncementPlayer();
    }
    return passengerPlayerRef.current;
  };

  const unlockPassengerAudio = () => {
    ensurePassengerPlayer().unlock();
    ensureAdPlayer().unlock();
  };

  const startPassengerAnnouncementAudio = (audioMeta, langId) => {
    if (!audioMeta) return;
    if (adPlayerRef.current?.isPlaying) {
      adPlayerRef.current.stop();
    }
    const player = ensurePassengerPlayer();
    player.unlock();
    const langCode = langId || 'en';
    let seq = [];
    if (audioMeta?.type === 'security' && audioMeta?.securityAlertId) {
      const clip =
        getSecurityAlertAudioClip(audioMeta.securityAlertId, langCode) ||
        getSecurityAlertAudioClip(audioMeta.securityAlertId, 'en');
      if (clip) seq = [clip];
    } else {
      const language = LANG_KEY_MAP[langCode] || 'english';
      seq = buildRailwayAudioSequence({
        language,
        ...audioMeta,
      });
    }

    player.onProgress = ({ current, total }) => {
      setPassengerAudioTime({
        current: current || 0,
        total: total || 0,
      });
    };
    player.onEnded = () => {
      setIsPassengerAudioPlaying(false);
      setIsPassengerAudioPaused(false);
      setPassengerAudioTime((prev) => ({
        current: prev.total || 0,
        total: prev.total || 0,
      }));
    };
    player.onError = () => {
      setIsPassengerAudioPlaying(false);
      setIsPassengerAudioPaused(false);
    };
    player.onAutoplayBlocked = () => {
      isPostRefreshBlockedRef.current = true;
      setIsPassengerAudioPlaying(true);
      setIsPassengerAudioPaused(true);
    };

    isPostRefreshBlockedRef.current = false;
    setIsPassengerAudioPaused(false);
    setIsPassengerAudioPlaying(true);
    setPassengerAudioTime({ current: 0, total: 0 });

    player.play({
      sequence: seq,
      withChime: true,
      withAmbience: true,
      withChirp: true,
    }).catch(() => {
      setIsPassengerAudioPlaying(false);
      setIsPassengerAudioPaused(false);
    });
  };

  // Auto-play localized CRIS audio whenever selected train goes live (prioritized over any replay)
  useEffect(() => {
    const wasLive = prevIsLiveRef.current;
    prevIsLiveRef.current = isLiveForSelectedTrain;

    if (step !== 'ready') {
      if (passengerPlayerRef.current?.isPlaying) {
        passengerPlayerRef.current.stop();
      }
      setIsPassengerAudioPlaying(false);
      setIsPassengerAudioPaused(false);
      setPassengerAudioTime({ current: 0, total: 0 });
      return;
    }

    if (isLiveForSelectedTrain) {
      if (replayingItem) {
        setReplayingItem(null);
      }
      if (isHistoryOpen) {
        setIsHistoryOpen(false);
      }
      const incomingId = liveBroadcast?.broadcastId || null;
      if (incomingId && incomingId !== lastPlayedBroadcastIdRef.current && liveBroadcast?.audioMeta) {
        lastPlayedBroadcastIdRef.current = incomingId;
        startPassengerAnnouncementAudio(liveBroadcast.audioMeta, selectedLang || 'en');
      }
    } else {
      if (!liveBroadcast?.active) {
        lastPlayedBroadcastIdRef.current = null;
      }
      if (wasLive && !replayingItem) {
        if (passengerPlayerRef.current?.isPlaying) {
          passengerPlayerRef.current.stop();
        }
        setIsPassengerAudioPlaying(false);
        setIsPassengerAudioPaused(false);
        setPassengerAudioTime({ current: 0, total: 0 });
      }
    }
  }, [step, isLiveForSelectedTrain, liveBroadcast?.broadcastId, liveBroadcast?.active, liveBroadcast?.audioMeta, selectedLang, replayingItem]);

  // On first screen touch after page refresh, unlock WebAudio and auto-resume only if blocked by refresh policy
  useEffect(() => {
    const unlockOnTouch = () => {
      unlockPassengerAudio();
      const player = passengerPlayerRef.current;
      if (isPostRefreshBlockedRef.current && player && player.isPlaying && player.isPaused && isLiveForSelectedTrain) {
        isPostRefreshBlockedRef.current = false;
        player.resume();
        setIsPassengerAudioPaused(false);
      }
    };
    window.addEventListener('pointerdown', unlockOnTouch, { passive: true });
    return () => window.removeEventListener('pointerdown', unlockOnTouch);
  }, [isLiveForSelectedTrain]);

  const handleTogglePassengerPlayPause = () => {
    isPostRefreshBlockedRef.current = false;
    const activeAudioMeta = activeDisplayItem?.audioMeta;
    if (!isAnnouncementVisible || !activeAudioMeta) return;
    const player = ensurePassengerPlayer();
    player.unlock();

    if (isPassengerAudioPlaying && !isPassengerAudioPaused) {
      player.pause();
      setIsPassengerAudioPaused(true);
    } else if (isPassengerAudioPlaying && isPassengerAudioPaused) {
      player.resume();
      setIsPassengerAudioPaused(false);
    } else {
      startPassengerAnnouncementAudio(activeAudioMeta, selectedLang || 'en');
    }
  };

  const handlePlayEarlierAnnouncement = (item) => {
    if (!item) return;
    unlockPassengerAudio();
    setIsHistoryOpen(false);
    setReplayingItem(item);
    if (item.audioMeta) {
      startPassengerAnnouncementAudio(item.audioMeta, selectedLang || 'en');
    }
  };

  const handleExitReplay = () => {
    if (passengerPlayerRef.current?.isPlaying) {
      passengerPlayerRef.current.stop();
    }
    setIsPassengerAudioPlaying(false);
    setIsPassengerAudioPaused(false);
    setPassengerAudioTime({ current: 0, total: 0 });
    setReplayingItem(null);
  };

  const handleToggleAdMute = () => {
    const next = !isAdMuted;
    ensureAdPlayer().setMuted(next);
    setIsAdMuted(next);
  };

  const audioProgressPct =
    passengerAudioTime.total > 0
      ? Math.min(100, Math.max(0, (passengerAudioTime.current / passengerAudioTime.total) * 100))
      : 0;

  const activePhaseLabel = resolvePhaseLabel(activeDisplayItem);
  const activePlatformLabel =
    activeDisplayItem?.category === 'security'
      ? activeDisplayItem?.securityBadge || 'RPF'
      : resolvePfLabel(activeDisplayItem?.platform);
  const activeTimeLabel = isReplayMode ? formatIstClock(activeDisplayItem?.startedAtMs) : '';

  const activeBoardSlide = useMemo(() => {
    if (isAnnouncementVisible) {
      return {
        key: `ann-${activeDisplayItem?.broadcastId || 'active'}`,
        type: 'announcement',
        isLive: isLiveForSelectedTrain,
        isUrgent: Boolean(activeDisplayItem?.isUrgent),
        phaseLabel: activePhaseLabel,
        platformLabel: activePlatformLabel,
        timeLabel: activeTimeLabel,
        text: activeDisplayText,
        fontClass: selectedLangObj?.fontClass || '',
      };
    }
    if (!hasInitialLiveSync) {
      return {
        key: 'sync-wait',
        type: 'sync',
      };
    }
    return {
      key: `ad-${currentAd?.id || 'idle'}-${adPlaylistIdx}`,
      type: 'ad',
      ad: currentAd,
    };
  }, [
    isAnnouncementVisible,
    hasInitialLiveSync,
    activeDisplayItem?.broadcastId,
    activeDisplayItem?.isUrgent,
    isLiveForSelectedTrain,
    activePhaseLabel,
    activePlatformLabel,
    activeTimeLabel,
    activeDisplayText,
    selectedLangObj?.fontClass,
    currentAd,
    adPlaylistIdx,
  ]);

  // Smooth directional slide transition: outgoing card exits LEFT while incoming card glides IN from RIGHT
  useEffect(() => {
    if (step !== 'ready') {
      lastSlideRef.current = null;
      setOutgoingSlide(null);
      if (outgoingTimerRef.current) {
        clearTimeout(outgoingTimerRef.current);
        outgoingTimerRef.current = null;
      }
      return;
    }

    const prevSlide = lastSlideRef.current;
    if (prevSlide && prevSlide.type !== 'sync' && prevSlide.key !== activeBoardSlide.key) {
      setOutgoingSlide(prevSlide);
      if (outgoingTimerRef.current) {
        clearTimeout(outgoingTimerRef.current);
      }
      outgoingTimerRef.current = setTimeout(() => {
        setOutgoingSlide(null);
        outgoingTimerRef.current = null;
      }, 580);
    }
    lastSlideRef.current = activeBoardSlide;
  }, [step, activeBoardSlide]);

  useEffect(() => {
    return () => {
      if (outgoingTimerRef.current) {
        clearTimeout(outgoingTimerRef.current);
      }
    };
  }, []);

  const headerSubtitle =
    step === 'lang'
      ? 'Pick your preferred language to continue'
      : step === 'train'
      ? 'Find and select your train'
      : selectedTrainEntry
      ? `${selectedTrainEntry.train.no} · ${selectedTrainEntry.train.name}`
      : 'Live passenger sync';

  const openFullPageTrainSearch = () => {
    setTrainQuery('');
    setIsTrainSearchOpen(true);
  };

  return (
    <div
      className="min-h-[100dvh] w-full bg-black text-white flex flex-col items-center px-6 pt-5 sm:pt-7 pb-20 select-none overflow-x-hidden antialiased"
      style={{
        fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
        colorScheme: 'dark',
      }}
    >
      {/* STEP 1: Pure Black Welcome Intro (1.8s) */}
      {step === 'welcome' && (
        <main className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-md animate-blur-clarity">
          <p className="font-outfit text-base sm:text-lg font-light tracking-[0.04em] text-zinc-400 mb-2.5">
            Welcome to
          </p>
          <AutoFitJunctionTitle
            text={station.name}
            minPx={20}
            maxPx={48}
            className="font-outfit font-bold tracking-[-0.03em] text-white"
          />
          <p className="mt-3.5 text-xs sm:text-[13px] font-normal tracking-[0.1em] text-zinc-400">
            {station.code} &middot; Indian Railways
          </p>
        </main>
      )}

      {/* PERSISTENT SHELL FOR STEP 2 & STEP 3:
          Top Date/Time Strip, Junction Title & Sticky Bottom Footer remain rock-steady while ONLY subtitle & middle content transition */}
      {step !== 'welcome' && (
        <main className="w-full max-w-md flex-1 flex flex-col items-center">
          {/* Top Edge Status Strip: Left Date & Right Live IST Time */}
          <div className="w-full flex items-center justify-between gap-3 pb-3 mb-1 border-b border-zinc-800/80 font-inter tabular-nums text-xs font-medium tracking-wide shrink-0">
            <span className="text-zinc-100">
              {formatIstDate(liveClockTick.nowMs)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-white font-semibold">
              <span>{formatIstClock(liveClockTick.nowMs)}</span>
              <span className="text-[10px] font-medium text-zinc-300 uppercase">IST</span>
            </span>
          </div>

          {/* Persistent Top Junction Header — Locked Title Slot Height Across All Junctions */}
          <header className={`w-full text-center shrink-0 ${step === 'ready' ? 'pt-2 pb-5' : 'pt-4 pb-8'}`}>
            <div className="w-full h-11 flex items-center justify-center">
              <AutoFitJunctionTitle
                text={station.name}
                minPx={18}
                maxPx={38}
                className="font-outfit font-semibold tracking-[-0.03em] text-white"
              />
            </div>
            {step === 'ready' && selectedTrainEntry ? (
              <div key="subtitle-ready" className="mt-2 flex items-center justify-center animate-step-fade">
                <button
                  type="button"
                  onClick={() => setStep('train')}
                  className="inline-flex items-baseline justify-center gap-2 max-w-full px-3 py-1 rounded-full hover:bg-zinc-900/70 transition-colors cursor-pointer"
                >
                  <span className="font-inter tabular-nums text-sm font-medium text-zinc-400 tracking-[-0.01em] shrink-0">
                    {selectedTrainEntry.train.no}
                  </span>
                  <span className="text-[15px] sm:text-base font-medium text-zinc-100 truncate">
                    {selectedTrainEntry.train.name}
                  </span>
                </button>
              </div>
            ) : (
              <p
                key={step}
                className="text-[13px] sm:text-sm text-zinc-400 mt-2 font-normal animate-step-fade"
              >
                {headerSubtitle}
              </p>
            )}
          </header>

          {/* STEP 2: Preferred Language */}
          {step === 'lang' && (
            <section
              key="step-lang"
              className="w-full flex-1 flex flex-col items-center justify-center pb-6 animate-step-slide"
            >
              <span className="text-xs sm:text-[13px] font-medium uppercase tracking-[0.16em] text-zinc-400 mb-5">
                Preferred Language
              </span>

              <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-sm">
                {PASSENGER_LANGUAGES.map((lang) => {
                  const isSelected = selectedLang === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setSelectedLang(lang.id)}
                      aria-pressed={isSelected}
                      className={`h-11 px-5 rounded-full text-sm leading-none font-medium transition-all cursor-pointer inline-flex items-center justify-center active:scale-[0.98] ${
                        isSelected
                          ? 'bg-white text-black border border-white shadow-[0_2px_12px_rgba(255,255,255,0.14)]'
                          : 'bg-zinc-950 text-zinc-300 border border-zinc-800 [@media(hover:hover)]:hover:border-zinc-500 [@media(hover:hover)]:hover:text-white'
                      } ${lang.fontClass}`}
                    >
                      {lang.script}
                    </button>
                  );
                })}
              </div>

              <div className="w-full max-w-sm mt-10 h-12 flex items-center justify-center">
                {selectedLang && (
                  <button
                    type="button"
                    onClick={() => {
                      unlockPassengerAudio();
                      if (returnToReadyAfterLang && selectedTrainEntry) {
                        setReturnToReadyAfterLang(false);
                        setStep('ready');
                      } else {
                        setStep('train');
                      }
                    }}
                    className="w-full h-12 rounded-full bg-white text-black border border-white text-sm font-semibold tracking-tight [@media(hover:hover)]:hover:bg-zinc-200 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 animate-step-fade shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
                  >
                    <span>Continue</span>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* STEP 3: Open Boxless SaaS Search -> Clean Selected Train + Back & Continue */}
          {step === 'train' && (
            <section
              key="step-train"
              className="w-full flex-1 flex flex-col items-center justify-center pb-6 animate-step-slide"
            >
              <div className="w-full max-w-sm flex flex-col items-center">
                {!selectedTrainEntry ? (
                  <>
                    {/* Weightless Open Search Bar (No Box Border — Sleek Bottom Hairline) */}
                    <button
                      type="button"
                      onClick={openFullPageTrainSearch}
                      className="group w-full pb-3.5 pt-2 border-b border-zinc-800 hover:border-zinc-400 transition-colors cursor-pointer flex items-center gap-3.5 text-left"
                    >
                      <svg
                        className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <span className="font-outfit text-lg sm:text-xl font-light text-zinc-400 group-hover:text-zinc-200 transition-colors flex-1 truncate">
                        Search train name or no.
                      </span>
                    </button>

                    <div className="w-full flex items-center justify-between mt-3 px-0.5 text-[11px] text-zinc-500">
                      <span>Tap to browse {stationTrains.length} trains at {station.code}</span>
                      <span className={selectedLangObj?.fontClass || ''}>{selectedLangObj?.script}</span>
                    </div>

                    {/* Clean Back Pill */}
                    <button
                      type="button"
                      onClick={() => setStep('lang')}
                      className="mt-10 h-10 px-5 rounded-full border border-zinc-800 hover:border-zinc-600 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-2"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                      </svg>
                      <span>Back</span>
                    </button>
                  </>
                ) : (
                  /* After Selection: ONLY Selected Train + Back & Continue */
                  <div className="w-full flex flex-col gap-6 animate-step-fade">
                    {/* Open Hairline-Framed Selected Train Row */}
                    <div className="w-full py-4 border-y border-zinc-800/90 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 truncate">
                          <span className="font-inter tabular-nums text-[15px] font-semibold text-zinc-400 tracking-[-0.01em] shrink-0">
                            {selectedTrainEntry.train.no}
                          </span>
                          <span className="text-base font-semibold text-white truncate">
                            {selectedTrainEntry.train.name}
                          </span>
                        </div>
                        <div className="font-inter text-xs text-zinc-400 mt-1.5 flex items-center gap-2 tabular-nums">
                          <span>
                            {selectedTrainEntry.train.from.split(' ')[0]} &rarr; {selectedTrainEntry.train.to.split(' ')[0]}
                          </span>
                          <span className="text-zinc-600">&middot;</span>
                          <span className="text-zinc-300 font-medium">{selectedTrainEntry.lifecycle.time}</span>
                          <span className="text-zinc-600">&middot;</span>
                          <span className="text-zinc-300 font-medium">{selectedTrainEntry.lifecycle.pfLabel}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={openFullPageTrainSearch}
                        className="text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer shrink-0 py-1 px-2"
                      >
                        Change
                      </button>
                    </div>

                    {/* Clean Action Row: Back + Continue */}
                    <div className="w-full flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setStep('lang')}
                        className="h-12 px-5 rounded-full border border-zinc-800 hover:border-zinc-600 text-xs sm:text-[13px] font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="19" y1="12" x2="5" y2="12" />
                          <polyline points="12 19 5 12 12 5" />
                        </svg>
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          unlockPassengerAudio();
                          setStep('ready');
                        }}
                        className="flex-1 h-12 rounded-full bg-white text-black border border-white text-sm font-semibold tracking-tight [@media(hover:hover)]:hover:bg-zinc-200 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
                      >
                        <span>Continue</span>
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {step === 'ready' && selectedTrainEntry && (
            <section
              key="step-ready"
              className="w-full flex-1 flex flex-col items-center justify-start pt-1 pb-6 animate-step-slide"
            >
              <div className="w-full max-w-sm">
                {/* Directional Carousel Viewport: Outgoing slides LEFT while Incoming enters cleanly from RIGHT */}
                <div className="relative w-full overflow-hidden rounded-2xl">
                  {outgoingSlide && (
                    <div
                      key={`out-${outgoingSlide.key}`}
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 z-10 pointer-events-none animate-slide-out-left"
                    >
                      {outgoingSlide.type === 'announcement' ? (
                        <div
                          className={`w-full rounded-2xl bg-[#06080b] border overflow-hidden ${
                            outgoingSlide.isUrgent ? 'border-amber-500/40' : 'border-zinc-800'
                          }`}
                        >
                          <div className="px-4 py-2 border-b border-zinc-800/80 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {outgoingSlide.isLive ? (
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    outgoingSlide.isUrgent ? 'bg-amber-400' : 'bg-emerald-400'
                                  }`}
                                />
                              ) : outgoingSlide.timeLabel ? (
                                <span className="font-inter tabular-nums text-[11px] font-medium text-zinc-400 shrink-0">
                                  {outgoingSlide.timeLabel}
                                </span>
                              ) : null}
                              <span
                                className={`text-[11px] font-semibold uppercase tracking-[0.12em] truncate ${
                                  outgoingSlide.isLive
                                    ? outgoingSlide.isUrgent
                                      ? 'text-amber-300'
                                      : 'text-emerald-300'
                                    : 'text-zinc-200'
                                }`}
                              >
                                {outgoingSlide.phaseLabel}
                              </span>
                            </div>
                            {outgoingSlide.platformLabel && (
                              <span className="font-inter tabular-nums text-xs font-semibold text-zinc-200 shrink-0">
                                {outgoingSlide.platformLabel}
                              </span>
                            )}
                          </div>
                          <div className="px-4 py-3.5 sm:py-4 min-h-[112px] flex items-center">
                            <p
                              className={`text-[15px] sm:text-[16px] leading-[1.58] font-medium text-white text-left tracking-normal antialiased ${outgoingSlide.fontClass}`}
                            >
                              {outgoingSlide.text}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full rounded-2xl bg-[#050608] border border-zinc-800 overflow-hidden">
                          <div className="relative w-full aspect-video bg-black overflow-hidden">
                            {outgoingSlide.ad?.videoSrc ? (
                              <video
                                src={outgoingSlide.ad.videoSrc}
                                muted
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-cover bg-black"
                              />
                            ) : outgoingSlide.ad?.imageSrc ? (
                              <img
                                src={outgoingSlide.ad.imageSrc}
                                alt=""
                                className="w-full h-full object-contain bg-black"
                              />
                            ) : null}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Active Incoming Slide (Announcement OR Back-to-Back Ads Carousel) */}
                  {isAnnouncementVisible ? (
                    <div
                      key={activeBoardSlide.key}
                      className={`w-full rounded-2xl bg-[#06080b] border overflow-hidden ${
                        outgoingSlide ? 'animate-slide-in-right' : 'animate-step-fade'
                      } ${
                        activeDisplayItem?.isUrgent
                          ? 'border-amber-500/40'
                          : 'border-zinc-800'
                      }`}
                    >
                      {/* Live Status or Replay Timestamp + PF Header Strip */}
                      <div className="px-4 py-2 border-b border-zinc-800/80 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isLiveForSelectedTrain ? (
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${
                                activeDisplayItem?.isUrgent ? 'bg-amber-400' : 'bg-emerald-400'
                              }`}
                            />
                          ) : activeTimeLabel ? (
                            <span className="font-inter tabular-nums text-[11px] font-medium text-zinc-400 shrink-0">
                              {activeTimeLabel}
                            </span>
                          ) : null}
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-[0.12em] truncate ${
                              isLiveForSelectedTrain
                                ? activeDisplayItem?.isUrgent
                                  ? 'text-amber-300'
                                  : 'text-emerald-300'
                                : 'text-zinc-200'
                            }`}
                          >
                            {activePhaseLabel}
                          </span>
                        </div>

                        {activePlatformLabel && (
                          <span className="font-inter tabular-nums text-xs font-semibold text-zinc-200 shrink-0">
                            {activePlatformLabel}
                          </span>
                        )}
                      </div>

                      {/* Compact Localized Announcement Text */}
                      <div className="px-4 py-3.5 sm:py-4 min-h-[112px] flex items-center">
                        <p
                          className={`text-[15px] sm:text-[16px] leading-[1.58] font-medium text-white text-left tracking-normal antialiased ${
                            selectedLangObj?.fontClass || ''
                          }`}
                        >
                          {activeDisplayText}
                        </p>
                      </div>
                    </div>
                  ) : !hasInitialLiveSync ? (
                    <div
                      key="sync-wait"
                      className="w-full rounded-2xl bg-[#06080b] border border-zinc-800 overflow-hidden"
                    >
                      <div className="w-full aspect-video flex flex-col items-center justify-center gap-2.5 text-zinc-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 animate-pulse" />
                        <span className="text-[11px] font-medium uppercase tracking-[0.14em]">
                          Syncing Station PA...
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={activeBoardSlide.key}
                      className={`w-full rounded-2xl bg-[#050608] border border-zinc-800 overflow-hidden ${
                        outgoingSlide ? 'animate-slide-in-right' : 'animate-step-fade'
                      }`}
                    >
                      {/* Edge-to-Edge Mute/Unmute Commercial Display */}
                      <div className="relative w-full aspect-video bg-black overflow-hidden">
                        {currentAd?.videoSrc ? (
                          <video
                            ref={adVideoRef}
                            key={currentAd.videoSrc}
                            src={currentAd.videoSrc}
                            muted
                            playsInline
                            preload="auto"
                            className="w-full h-full object-cover bg-black"
                          />
                        ) : currentAd?.imageSrc ? (
                          <img
                            src={currentAd.imageSrc}
                            alt={currentAd.title}
                            className="w-full h-full object-contain bg-black"
                          />
                        ) : null}

                        {/* Clean Icon-Only Mute / Unmute Toggle */}
                        <button
                          type="button"
                          onClick={handleToggleAdMute}
                          aria-label={isAdMuted ? 'Unmute ad' : 'Mute ad'}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/80 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                        >
                          {isAdMuted ? (
                            <svg className="w-3.5 h-3.5 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <line x1="23" y1="9" x2="17" y2="15" />
                              <line x1="17" y1="9" x2="23" y2="15" />
                            </svg>
                          ) : (
                            <svg className="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* SaaS Line-Filling Audio Scrubber + Play/Pause Control (Shown ONLY During Live or Earlier Replay) */}
                {isAnnouncementVisible && (
                  <div className="w-full mt-5 animate-step-fade">
                    {/* Slim 60fps Scrubber Line + Numeric Timestamps */}
                    <div className="w-full">
                      <div className="w-full h-1 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full w-full bg-white rounded-full origin-left will-change-transform"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, audioProgressPct / 100))})` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between font-inter text-[11px] font-medium text-zinc-500 tabular-nums tracking-[-0.01em]">
                        <span>{formatClockSec(passengerAudioTime.current)}</span>
                        <span>{formatClockSec(passengerAudioTime.total)}</span>
                      </div>
                    </div>

                    {/* Centered Circular Play / Pause + Clean Back Pill when Replaying Earlier Announcement */}
                    <div className="relative mt-3 flex items-center justify-center min-h-[48px]">
                      {isReplayMode && (
                        <button
                          type="button"
                          onClick={handleExitReplay}
                          className="absolute left-0 h-10 px-4 rounded-full border border-zinc-800 hover:border-zinc-600 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="19" y1="12" x2="5" y2="12" />
                            <polyline points="12 19 5 12 12 5" />
                          </svg>
                          <span>Back</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleTogglePassengerPlayPause}
                        aria-label={isPassengerAudioPlaying && !isPassengerAudioPaused ? 'Pause' : 'Play'}
                        className="w-12 h-12 rounded-full bg-white [@media(hover:hover)]:hover:bg-zinc-200 text-black flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-[0_8px_24px_rgba(255,255,255,0.14)]"
                      >
                        {isPassengerAudioPlaying && !isPassengerAudioPaused ? (
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 fill-current translate-x-[1px]" viewBox="0 0 24 24">
                            <polygon points="6 3 20 12 6 21 6 3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Visible Announcements History Pill Button (Shown Cleanly Below Ads Whenever Standby) */}
                {!isAnnouncementVisible && (
                  <div className="w-full mt-5 flex items-center justify-center animate-step-fade">
                    <button
                      type="button"
                      onClick={() => setIsHistoryOpen(true)}
                      className="h-10 px-5 rounded-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-xs font-medium text-zinc-200 transition-colors cursor-pointer inline-flex items-center gap-2"
                    >
                      <svg className="w-3.5 h-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>Announcements History</span>
                      {pastTrainAnnouncements.length > 0 && (
                        <span className="font-inter tabular-nums px-1.5 py-0.5 rounded-full bg-white text-black text-[10px] font-semibold leading-none">
                          {pastTrainAnnouncements.length}
                        </span>
                      )}
                    </button>
                  </div>
                )}

                {/* Dedicated Mobile Electric TADDB (Train A/D) Board for Selected Train & Language (Hidden when not on live NTES board) */}
                {isTrainOnNtesBoard && (
                  <div className="w-full mt-6 rounded-xl bg-gradient-to-b from-zinc-800/95 via-zinc-900 to-zinc-950 p-[4px] border border-zinc-700/75 shadow-[0_10px_28px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] animate-step-fade">
                    {/* Top Navy Station Nameplate Strip */}
                    <div className="w-full px-3.5 py-2 rounded-t-[6px] bg-[#0b1b33] border-b border-zinc-700/80 flex items-center justify-between gap-2 font-sans font-bold uppercase text-white">
                      <span className="text-[10px] text-white tracking-[0.13em] truncate">
                        TRAIN ARRIVAL / DEPARTURE BOARD
                      </span>
                      <span className="text-[10px] text-amber-300 font-mono tracking-widest shrink-0">
                        {(selectedLang || 'en').toUpperCase()}
                      </span>
                    </div>

                    {/* Recessed P10 Tricolor LED Matrix Panel */}
                    <div
                      className="relative w-full rounded-b-[6px] bg-[#040101] overflow-hidden border border-black"
                      style={{
                        backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)',
                        backgroundSize: '4px 4px',
                      }}
                    >
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.025] via-transparent to-transparent z-20"
                        aria-hidden="true"
                      />

                      <div className="relative z-10">
                        {/* Train No + Localized Train Name Row */}
                        <div className="px-3.5 py-3 flex items-center gap-3">
                          <span
                            className="font-mono text-sm sm:text-[15px] font-bold tracking-[0.12em] tabular-nums shrink-0"
                            style={{ color: '#ff3232', textShadow: '0 0 9px rgba(255,35,35,0.6)' }}
                          >
                            {selectedTrainEntry.train.no}
                          </span>
                          <span
                            className={`text-[15px] font-semibold truncate ${selectedLangObj?.fontClass || 'font-mono tracking-[0.05em]'}`}
                            style={{ color: '#ffae19', textShadow: '0 0 8px rgba(255,165,0,0.4)' }}
                          >
                            {electricBoardTrainName}
                          </span>
                        </div>

                        {/* LED Telemetry Header Strip */}
                        <div className="grid grid-cols-[62px_42px_1fr_42px] gap-2 px-3.5 py-1.5 bg-[#080202] border-y border-zinc-800/90 text-[10px] font-mono font-bold uppercase tracking-[0.14em]">
                          <div style={{ color: '#ffb81c', textShadow: '0 0 6px rgba(255,180,0,0.4)' }}>TIME</div>
                          <div className="text-center" style={{ color: '#ff3636', textShadow: '0 0 6px rgba(255,40,40,0.45)' }}>A/D</div>
                          <div style={{ color: '#25ff64', textShadow: '0 0 6px rgba(34,255,95,0.35)' }}>STATUS</div>
                          <div className="text-right" style={{ color: '#ff3636', textShadow: '0 0 6px rgba(255,40,40,0.45)' }}>PF</div>
                        </div>

                        {/* Live Electric Status Values */}
                        <div className="grid grid-cols-[62px_42px_1fr_42px] gap-2 px-3.5 py-3 items-center">
                          <div
                            className="font-mono text-sm sm:text-[15px] font-bold tracking-[0.08em] tabular-nums"
                            style={{ color: '#ffd028', textShadow: '0 0 8px rgba(255,208,40,0.45)' }}
                          >
                            {selectedTrainEntry.lifecycle.time}
                          </div>
                          <div
                            className="text-center font-mono text-sm font-bold tracking-wider"
                            style={{ color: '#ff5232', textShadow: '0 0 7px rgba(255,60,40,0.45)' }}
                          >
                            {selectedTrainEntry.lifecycle.ad}
                          </div>
                          <div
                            className="font-mono text-[13px] font-bold tracking-[0.06em] truncate"
                            style={
                              selectedTrainEntry.lifecycle.tone === 'red'
                                ? { color: '#ff3636', textShadow: '0 0 8px rgba(255,40,40,0.6)' }
                                : selectedTrainEntry.lifecycle.tone === 'amber'
                                ? { color: '#ffbe18', textShadow: '0 0 8px rgba(255,176,0,0.5)' }
                                : { color: '#25ff64', textShadow: '0 0 8px rgba(34,255,95,0.45)' }
                            }
                          >
                            {selectedTrainEntry.lifecycle.status}
                          </div>
                          <div
                            className={`text-right font-mono text-sm sm:text-[15px] font-bold tracking-[0.1em] tabular-nums ${
                              selectedTrainEntry.lifecycle.status === 'PF CHANGED' ? 'animate-pulse' : ''
                            }`}
                            style={
                              selectedTrainEntry.lifecycle.pf === '--' || selectedTrainEntry.lifecycle.status === 'PF CHANGED'
                                ? { color: '#ff3636', textShadow: '0 0 10px rgba(255,40,40,0.75)' }
                                : { color: '#25ff64', textShadow: '0 0 10px rgba(34,255,95,0.6)' }
                            }
                          >
                            {selectedTrainEntry.lifecycle.pf}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Horizontal Scrolling White-Outline Train & Coach Formation Strip Below Live Board */}
                {isTrainOnNtesBoard && liveTrainCoaches.length > 0 && (
                  <TrainCoachFormationStrip coaches={liveTrainCoaches} />
                )}

                {/* Side-by-Side Quick Switch Actions Below Board */}
                <div className="w-full mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setReturnToReadyAfterLang(true);
                      setStep('lang');
                    }}
                    className="flex-1 h-10 px-3 rounded-full bg-zinc-950 border border-zinc-800 [@media(hover:hover)]:hover:border-zinc-600 text-xs font-medium text-zinc-300 [@media(hover:hover)]:hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="2" y1="12" x2="22" y2="12" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                    <span className="truncate">Change Language</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setReturnToReadyAfterLang(false);
                      setStep('train');
                    }}
                    className="flex-1 h-10 px-3 rounded-full bg-zinc-950 border border-zinc-800 [@media(hover:hover)]:hover:border-zinc-600 text-xs font-medium text-zinc-300 [@media(hover:hover)]:hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="3" width="16" height="16" rx="2" />
                      <path d="M4 11h16" />
                      <path d="M12 3v8" />
                      <path d="m8 19-2 3" />
                      <path d="m18 22-2-3" />
                      <circle cx="8.5" cy="15" r="1" />
                      <circle cx="15.5" cy="15" r="1" />
                    </svg>
                    <span className="truncate">Change Train</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      )}

      {/* DEDICATED FULL-PAGE ANNOUNCEMENTS HISTORY SHEET */}
      {isHistoryOpen && selectedTrainEntry && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-step-fade">
          <div className="w-full max-w-md mx-auto px-5 pt-5 pb-3.5 border-b border-zinc-800 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(false)}
              className="h-9 px-3 rounded-full flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
              aria-label="Back"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back</span>
            </button>

            <div className="min-w-0 text-right">
              <div className="text-xs font-semibold text-white">Announcements History</div>
              <div className="font-inter tabular-nums text-[11px] text-zinc-400 truncate">
                {selectedTrainEntry.train.no} &middot; {selectedTrainEntry.train.name}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar w-full max-w-md mx-auto px-5 pb-10">
            {pastTrainAnnouncements.length > 0 ? (
              <div className="divide-y divide-zinc-900 pt-2">
                {pastTrainAnnouncements.map((item) => {
                  const itemPhase = resolvePhaseLabel(item);
                  const itemPf =
                    item.category === 'security'
                      ? item.securityBadge || 'RPF'
                      : resolvePfLabel(item.platform);
                  const itemTime = formatIstClock(item.startedAtMs);
                  const itemPreview =
                    item.scripts?.[selectedLang || 'en'] || item.scripts?.en || '';

                  return (
                    <button
                      key={item.broadcastId}
                      type="button"
                      onClick={() => handlePlayEarlierAnnouncement(item)}
                      className="w-full py-4 text-left flex items-center justify-between gap-3 hover:bg-zinc-950/60 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center shrink-0">
                          <svg className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" viewBox="0 0 24 24">
                            <polygon points="6 3 20 12 6 21 6 3" />
                          </svg>
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">
                            {itemPhase}
                          </div>
                          <p className={`text-xs text-zinc-400 line-clamp-2 mt-1 ${selectedLangObj?.fontClass || ''}`}>
                            {itemPreview}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {itemPf && (
                          <div className="font-inter tabular-nums text-xs font-medium text-zinc-200">
                            {itemPf}
                          </div>
                        )}
                        {itemTime && (
                          <div className="font-inter tabular-nums text-[11px] text-zinc-500 mt-0.5">
                            {itemTime}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-20 text-center">
                <p className="text-sm font-medium text-zinc-300">No announcements yet</p>
                <p className="text-xs text-zinc-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                  Earlier broadcasts for <span className="font-inter tabular-nums text-zinc-400">{selectedTrainEntry.train.no}</span> at {station.name} will appear here automatically.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DEDICATED FULL-PAGE SEARCH VIEW (Boxless Open Spotlight Search) */}
      {isTrainSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-step-fade">
          {/* Open Boxless Search Input Line */}
          <div className="w-full max-w-md mx-auto px-5 pt-5 pb-3 border-b border-zinc-800 flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsTrainSearchOpen(false)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
              aria-label="Back"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>

            <input
              ref={searchInputRef}
              type="text"
              placeholder={`Search train at ${station.code}...`}
              value={trainQuery}
              onChange={(e) => setTrainQuery(e.target.value)}
              className="flex-1 h-11 bg-transparent text-base font-normal text-white placeholder-zinc-500 focus:outline-none"
            />

            {trainQuery && (
              <button
                type="button"
                onClick={() => setTrainQuery('')}
                className="w-6 h-6 rounded-full bg-zinc-800 text-zinc-300 hover:text-white text-xs flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Clear query"
              >
                &times;
              </button>
            )}
          </div>

          {/* Full-Page Clean Hairline Train Results List */}
          <div className="flex-1 overflow-y-auto no-scrollbar w-full max-w-md mx-auto px-5 pb-10">
            <div className="pt-4 pb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              <span>
                {trainQuery.trim() ? 'Matching Trains' : `Serving ${station.name}`}
              </span>
              <span>{filteredTrains.length}</span>
            </div>

            {filteredTrains.length > 0 ? (
              <div className="divide-y divide-zinc-900">
                {filteredTrains.map(({ train, lifecycle }) => {
                  const isCurrent = selectedTrainNo === train.no;
                  const fromCode = train.from.split(' ')[0];
                  const toCode = train.to.split(' ')[0];

                  return (
                    <button
                      key={train.no}
                      type="button"
                      onClick={() => {
                        setSelectedTrainNo(train.no);
                        setIsTrainSearchOpen(false);
                      }}
                      className="w-full py-4 text-left flex items-center justify-between gap-3 hover:bg-zinc-950/60 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5 truncate">
                          <span className="font-inter tabular-nums text-sm font-medium text-zinc-400 tracking-[-0.01em] shrink-0">
                            {train.no}
                          </span>
                          <span className={`text-[15px] truncate ${isCurrent ? 'font-semibold text-white' : 'font-medium text-zinc-100'}`}>
                            {train.name}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-500 mt-1 flex items-center gap-1.5">
                          <span>{fromCode} &rarr; {toCode}</span>
                          <span>&middot;</span>
                          <span className="text-zinc-400">{train.type}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-3">
                        <div>
                          <div className="font-inter text-[13px] font-medium text-zinc-200 tabular-nums tracking-[-0.01em]">
                            {lifecycle.time}
                          </div>
                          <div className="font-inter text-[11px] font-normal text-zinc-500 tabular-nums mt-0.5">
                            {lifecycle.pfLabel}
                          </div>
                        </div>
                        {isCurrent && (
                          <svg className="w-4 h-4 text-white shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-zinc-500">
                No train matching &ldquo;{trainQuery}&rdquo; serves {station.name}.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Persistent Sticky Bottom Bar across Mobile App (Pure Black + Inset Hairline Border) */}
      <footer className="fixed inset-x-0 bottom-0 z-40 bg-black px-6">
        <div className="mx-auto w-full max-w-md border-t border-zinc-800/80 h-14 flex items-center justify-center gap-2.5">
          <span className="text-xs font-normal tracking-[0.03em] text-zinc-400 leading-none">
            Powered by
          </span>
          <img
            src="/logo.png"
            alt="EchoTransit"
            className="h-7 sm:h-8 w-auto object-contain brightness-0 invert block"
          />
        </div>
      </footer>
    </div>
  );
}
