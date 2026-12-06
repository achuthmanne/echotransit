import os from 'os';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveLocalLanIpv4() {
  const nets = os.networkInterfaces();
  const candidates = [];

  for (const [name, list] of Object.entries(nets)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family === 'IPv4' && !iface.internal) {
        const score =
          name.toLowerCase().includes('wi-fi') || name.toLowerCase().includes('wlan')
            ? 3
            : iface.address.startsWith('192.168.')
            ? 2
            : 1;
        candidates.push({ address: iface.address, score });
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.address || null;
}

const BROADCAST_STALE_MS = 180000;
const MAX_HISTORY_PER_STATION = 25;

function attachEchoTransitMiddlewares(middlewares, httpServer) {
  const stationStates = new Map();
  const stationHistories = new Map();
  const stationOverrides = new Map();
  const stationStreams = new Map();

  const getHistoryList = (stationCode) => {
    const code = String(stationCode || 'SC').toUpperCase();
    return stationHistories.get(code) || [];
  };

  const getOverridesMap = (stationCode) => {
    const code = String(stationCode || 'SC').toUpperCase();
    return stationOverrides.get(code) || {};
  };

  const recordBroadcastInHistory = (stationCode, parsed) => {
    const isTrainAnn = parsed?.category === 'movement' || parsed?.category === 'coach';
    const isSecurityAnn = parsed?.category === 'security';
    if (!parsed?.active || !parsed?.broadcastId) return;
    if (!isTrainAnn && !isSecurityAnn) return;
    if (isTrainAnn && !parsed?.trainNo) return;
    const code = String(stationCode || 'SC').toUpperCase();
    const prev = stationHistories.get(code) || [];
    const entry = {
      broadcastId: parsed.broadcastId,
      stationCode: code,
      category: parsed.category,
      trainNo: parsed.trainNo || null,
      trainName: parsed.trainName || null,
      phase: parsed.phase,
      coachGuidanceMode: parsed.coachGuidanceMode || 'full_rake',
      platform: parsed.platform || null,
      securityAlertId: parsed.securityAlertId || null,
      securityTitle: parsed.securityTitle || null,
      securityBadge: parsed.securityBadge || null,
      isUrgent: Boolean(parsed.isUrgent),
      scripts: parsed.scripts || {},
      audioMeta: parsed.audioMeta || null,
      startedAtMs: parsed.startedAtMs || Date.now(),
    };
    const existingIdx = prev.findIndex((item) => item.broadcastId === entry.broadcastId);
    if (existingIdx !== -1) {
      const updated = [...prev];
      updated[existingIdx] = { ...prev[existingIdx], ...entry };
      stationHistories.set(code, updated);
    } else {
      stationHistories.set(code, [entry, ...prev].slice(0, MAX_HISTORY_PER_STATION));
    }
  };

  const getFreshStationState = (stationCode) => {
    const code = String(stationCode || 'SC').toUpperCase();
    const history = getHistoryList(code);
    const overrides = getOverridesMap(code);
    const current = stationStates.get(code);
    if (!current) return { stationCode: code, active: false, history, overrides, updatedAt: Date.now() };
    if (current.active && Date.now() - (current.updatedAt || 0) > BROADCAST_STALE_MS) {
      const expired = { stationCode: code, active: false, history, overrides, updatedAt: Date.now() };
      stationStates.set(code, expired);
      return expired;
    }
    return { ...current, history, overrides };
  };

  const pushSseState = (stationCode, stateObj) => {
    const subs = stationStreams.get(stationCode);
    if (!subs || subs.size === 0) return;
    const frame = `event: broadcast\ndata: ${JSON.stringify(stateObj)}\n\n`;
    for (const res of subs) {
      try {
        res.write(frame);
      } catch (e) {
        subs.delete(res);
      }
    }
  };

  middlewares.use('/api/network-info', (req, res) => {
    const lanIp = resolveLocalLanIpv4();
    const addressInfo = httpServer?.address();
    const port = typeof addressInfo === 'object' && addressInfo?.port ? addressInfo.port : 5173;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        lanIp,
        port,
        origin: lanIp ? `http://${lanIp}:${port}` : null,
      })
    );
  });

  middlewares.use('/api/live-stream', (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const stationCode = (url.searchParams.get('station') || 'SC').toUpperCase();

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    if (!stationStreams.has(stationCode)) {
      stationStreams.set(stationCode, new Set());
    }
    const subs = stationStreams.get(stationCode);
    subs.add(res);

    const initial = getFreshStationState(stationCode);
    res.write(`event: broadcast\ndata: ${JSON.stringify(initial)}\n\n`);

    const pingInterval = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch (e) {
        clearInterval(pingInterval);
        subs.delete(res);
      }
    }, 15000);

    req.on('close', () => {
      clearInterval(pingInterval);
      subs.delete(res);
    });
  });

  middlewares.use('/api/live-broadcast', (req, res) => {
    if (req.method === 'GET') {
      const url = new URL(req.url || '/', 'http://localhost');
      const stationCode = (url.searchParams.get('station') || 'SC').toUpperCase();
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(getFreshStationState(stationCode)));
      return;
    }

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end('Method Not Allowed');
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 524288) {
        raw = raw.slice(0, 524288);
      }
    });

    req.on('end', () => {
      try {
        const parsed = JSON.parse(raw || '{}');
        const stationCode = String(parsed.stationCode || 'SC').toUpperCase();
        if (parsed.overrides && typeof parsed.overrides === 'object') {
          stationOverrides.set(stationCode, parsed.overrides);
        }

        if (parsed.syncType === 'overrides') {
          const freshState = getFreshStationState(stationCode);
          pushSseState(stationCode, freshState);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (parsed.syncType === 'heartbeat') {
          const current = stationStates.get(stationCode);
          if (
            current &&
            current.active &&
            (!parsed.broadcastId || current.broadcastId === parsed.broadcastId)
          ) {
            current.updatedAt = Date.now();
            stationStates.set(stationCode, current);
          }
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        // Commercial ads run independently per passenger phone order; never push commercial spots to mobile SSE
        if (parsed.active && parsed.category === 'commercial') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, skipped: 'commercial' }));
          return;
        }

        recordBroadcastInHistory(stationCode, parsed);
        const nextState = {
          ...parsed,
          stationCode,
          history: getHistoryList(stationCode),
          overrides: getOverridesMap(stationCode),
          updatedAt: Date.now(),
        };
        stationStates.set(stationCode, nextState);
        pushSseState(stationCode, nextState);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false }));
      }
    });
  });
}

function liveBroadcastRelayPlugin() {
  return {
    name: 'echotransit-live-broadcast-relay',
    configureServer(server) {
      attachEchoTransitMiddlewares(server.middlewares, server.httpServer);
    },
    configurePreviewServer(server) {
      attachEchoTransitMiddlewares(server.middlewares, server.httpServer);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), liveBroadcastRelayPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
