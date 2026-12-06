const CHANNEL_NAME = 'echotransit_live_sync_v1';

/**
 * Publishes active/stopped console announcement state or board overrides to both
 * same-browser tabs (BroadcastChannel) and LAN mobile devices (/api/live-broadcast -> SSE).
 */
export function publishStationBroadcast(payload, { beacon = false } = {}) {
  if (!payload || !payload.stationCode) return;
  const normalized = {
    ...payload,
    stationCode: String(payload.stationCode).toUpperCase(),
    clientTimestampMs: Date.now(),
  };

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(normalized);
      ch.close();
    } catch (e) {}
  }

  if (typeof window === 'undefined') return;
  const bodyStr = JSON.stringify(normalized);

  if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
    try {
      const blob = new Blob([bodyStr], { type: 'application/json' });
      navigator.sendBeacon('/api/live-broadcast', blob);
      return;
    } catch (e) {}
  }

  fetch('/api/live-broadcast', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: bodyStr,
    keepalive: true,
  }).catch(() => {});
}

/**
 * Subscribes a mobile /live/:stationCode client to real-time station broadcasts
 * via Server-Sent Events, 1.5s visibility-aware LAN fallback sync, focus/wake refresh,
 * and BroadcastChannel same-device sync.
 */
export function subscribeStationBroadcast(stationCode, onState) {
  const code = String(stationCode || 'SC').toUpperCase();
  let disposed = false;
  let lastSignature = '';

  const deliver = (data) => {
    if (disposed || !data) return;
    if (String(data.stationCode || '').toUpperCase() !== code) return;
    const sig = `${Boolean(data.active)}|${data.broadcastId || ''}|${data.updatedAt || ''}|${
      Array.isArray(data.history) ? data.history.length : 0
    }|${data.overrides ? JSON.stringify(data.overrides) : ''}`;
    if (sig === lastSignature) return;
    lastSignature = sig;
    onState(data);
  };

  const fetchSnapshot = () => {
    if (disposed || typeof fetch === 'undefined') return;
    fetch(`/api/live-broadcast?station=${encodeURIComponent(code)}&t=${Date.now()}`, {
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((snap) => deliver(snap))
      .catch(() => {});
  };

  // Immediate snapshot fetch right on mount/refresh
  fetchSnapshot();

  // Safety sync poll every 1.5s while tab is visible so Wi-Fi/screen-sleep SSE drops recover fast
  const pollTimer =
    typeof window !== 'undefined'
      ? setInterval(() => {
          if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
            fetchSnapshot();
          }
        }, 1500)
      : null;

  let es = null;
  const openSse = () => {
    if (disposed || typeof EventSource === 'undefined') return;
    if (es) {
      try {
        es.close();
      } catch (e) {}
      es = null;
    }
    const nextEs = new EventSource(`/api/live-stream?station=${encodeURIComponent(code)}`);
    nextEs.addEventListener('broadcast', (ev) => {
      try {
        deliver(JSON.parse(ev.data));
      } catch (e) {}
    });
    nextEs.onerror = () => {
      // Allow wake/visibility/online handlers or poll loop to recover cleanly if closed
      if (!disposed && nextEs.readyState === 2) {
        setTimeout(() => {
          if (!disposed && es === nextEs && nextEs.readyState === 2) {
            openSse();
            fetchSnapshot();
          }
        }, 1000);
      }
    };
    es = nextEs;
  };

  const handleWake = () => {
    if (disposed) return;
    if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
      if (!es || es.readyState === 2) {
        openSse();
      }
      fetchSnapshot();
      // Mobile Wi-Fi radios sometimes need ~400ms after screen unlock to settle sockets
      setTimeout(() => {
        if (!disposed) fetchSnapshot();
      }, 450);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', handleWake);
    window.addEventListener('pageshow', handleWake);
    window.addEventListener('online', handleWake);
    document.addEventListener('visibilitychange', handleWake);
  }

  openSse();

  let bc = null;
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => deliver(ev.data);
    } catch (e) {}
  }

  return () => {
    disposed = true;
    if (pollTimer) clearInterval(pollTimer);
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', handleWake);
      window.removeEventListener('pageshow', handleWake);
      window.removeEventListener('online', handleWake);
      document.removeEventListener('visibilitychange', handleWake);
    }
    if (es) es.close();
    if (bc) bc.close();
  };
}
