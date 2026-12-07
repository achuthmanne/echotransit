import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const BROADCAST_STALE_MS = 180000;
export const MAX_HISTORY_PER_STATION = 25;

const BHASHINI_CONFIG_URL = 'https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline';
const BHASHINI_INFERENCE_URL = 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline';
const DEFAULT_PIPELINE_ID = '64392f96daac500b55c543cd';

let envLoaded = false;

/**
 * Loads .env / .env.local entries into process.env without overriding existing shell vars.
 */
export function loadLocalEnvFiles(cwd = process.cwd()) {
  if (envLoaded) return;
  envLoaded = true;
  for (const fname of ['.env', '.env.local']) {
    const fpath = path.join(cwd, fname);
    if (!fs.existsSync(fpath)) continue;
    try {
      const content = fs.readFileSync(fpath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (key && process.env[key] === undefined) {
          process.env[key] = val;
        }
      }
    } catch (e) {
      // Ignore malformed env file lines
    }
  }
}

export function resolveLocalLanIpv4() {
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

const pipelineCache = new Map();

async function getBhashiniConfig(pipelineId, sourceLanguage) {
  loadLocalEnvFiles();
  const userID = (process.env.BHASHINI_USER_ID || '').trim();
  const ulcaApiKey = (process.env.BHASHINI_ULCA_API_KEY || '').trim();
  const staticAuthKey = (process.env.BHASHINI_INFERENCE_API_KEY || '').trim();

  const cacheKey = `${pipelineId}|${sourceLanguage}`;
  const cached = pipelineCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
    return cached;
  }

  if (!userID || !ulcaApiKey) {
    if (staticAuthKey) {
      return {
        inferenceUrl: BHASHINI_INFERENCE_URL,
        authHeaderName: 'Authorization',
        authToken: staticAuthKey,
        asrServiceId: process.env.BHASHINI_ASR_SERVICE_ID || '',
        nmtConfigs: [],
      };
    }
    const err = new Error('BHASHINI_USER_ID and BHASHINI_ULCA_API_KEY are not configured in .env');
    err.missingKeys = true;
    throw err;
  }

  const res = await fetch(BHASHINI_CONFIG_URL, {
    method: 'POST',
    headers: {
      userID,
      ulcaApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pipelineTasks: [
        { taskType: 'asr', config: { language: { sourceLanguage } } },
        { taskType: 'translation', config: { language: { sourceLanguage } } },
      ],
      pipelineRequestConfig: { pipelineId },
    }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(`BHASHINI config failed (${res.status}): ${JSON.stringify(data)}`);
  }

  const ep = data.pipelineInferenceAPIEndPoint || {};
  const inferenceUrl = ep.callbackUrl || BHASHINI_INFERENCE_URL;
  const authHeaderName = ep.inferenceApiKey?.name || 'Authorization';
  const authToken = ep.inferenceApiKey?.value || staticAuthKey;

  const taskConfigs = Array.isArray(data.pipelineResponseConfig) ? data.pipelineResponseConfig : [];
  const asrTask = taskConfigs.find((t) => t.taskType === 'asr');
  const asrConfig = Array.isArray(asrTask?.config) ? asrTask.config[0] : null;
  const nmtTask = taskConfigs.find((t) => t.taskType === 'translation');
  const nmtConfigs = Array.isArray(nmtTask?.config) ? nmtTask.config : [];

  const result = {
    fetchedAt: Date.now(),
    inferenceUrl,
    authHeaderName,
    authToken,
    asrServiceId: asrConfig?.serviceId || '',
    nmtConfigs,
  };
  pipelineCache.set(cacheKey, result);
  return result;
}

/**
 * Transcribes base64 audio via BHASHINI Dhruva ASR and optionally translates
 * the transcript into requested target Indian languages.
 */
export async function runBhashiniAsrAndTranslate({
  audioBase64,
  sourceLanguage = 'te',
  targetLanguages = ['en', 'hi', 'te', 'ta', 'ml'],
  audioFormat = 'wav',
  samplingRate = 16000,
  pipelineId = process.env.BHASHINI_PIPELINE_ID || DEFAULT_PIPELINE_ID,
}) {
  if (!audioBase64) {
    throw new Error('Missing audioBase64');
  }
  const startedMs = Date.now();
  const cfg = await getBhashiniConfig(pipelineId, sourceLanguage);
  if (!cfg.authToken || !cfg.asrServiceId) {
    throw new Error(`Incomplete BHASHINI ASR config for language "${sourceLanguage}"`);
  }

  const headers = {
    Accept: '*/*',
    'Content-Type': 'application/json',
    [cfg.authHeaderName]: cfg.authToken,
  };

  const asrRes = await fetch(cfg.inferenceUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      pipelineTasks: [
        {
          taskType: 'asr',
          config: {
            language: { sourceLanguage },
            serviceId: cfg.asrServiceId,
            audioFormat,
            samplingRate,
          },
        },
      ],
      inputData: {
        audio: [{ audioContent: audioBase64 }],
      },
    }),
  });

  const asrJson = await asrRes.json().catch(() => null);
  if (!asrRes.ok || !asrJson) {
    throw new Error(`BHASHINI ASR failed (${asrRes.status}): ${JSON.stringify(asrJson)}`);
  }

  const transcript = String(asrJson?.pipelineResponse?.[0]?.output?.[0]?.source || '').trim();
  const translations = { [sourceLanguage]: transcript };

  const distinctTargets = (Array.isArray(targetLanguages) ? targetLanguages : []).filter(
    (lang) => lang && lang !== sourceLanguage
  );

  if (transcript && distinctTargets.length > 0 && cfg.nmtConfigs.length > 0) {
    await Promise.all(
      distinctTargets.map(async (targetLanguage) => {
        const match = cfg.nmtConfigs.find(
          (item) =>
            item?.language?.sourceLanguage === sourceLanguage &&
            item?.language?.targetLanguage === targetLanguage
        );
        if (!match?.serviceId) return;
        try {
          const nmtRes = await fetch(cfg.inferenceUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              pipelineTasks: [
                {
                  taskType: 'translation',
                  config: {
                    language: { sourceLanguage, targetLanguage },
                    serviceId: match.serviceId,
                  },
                },
              ],
              inputData: {
                input: [{ source: transcript }],
              },
            }),
          });
          const nmtJson = await nmtRes.json().catch(() => null);
          const translated = nmtJson?.pipelineResponse?.[0]?.output?.[0]?.target;
          if (translated) {
            translations[targetLanguage] = String(translated).trim();
          }
        } catch (e) {
          // Leave target language omitted if a single NMT pair fails
        }
      })
    );
  }

  return {
    ok: true,
    sourceLanguage,
    transcript,
    translations,
    asrServiceId: cfg.asrServiceId,
    latencyMs: Date.now() - startedMs,
  };
}

function readJsonBody(req, maxBytes = 524288) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw || '{}'));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

/**
 * Attaches all EchoTransit API endpoints (LAN discovery, SSE live relay, broadcast state,
 * and BHASHINI ASR proxy) onto a Connect/Express-style middleware stack or custom router.
 */
export function attachEchoTransitMiddlewares(middlewares, httpServer) {
  loadLocalEnvFiles();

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
    const addressInfo = httpServer?.address?.();
    const port =
      typeof addressInfo === 'object' && addressInfo?.port
        ? addressInfo.port
        : Number(process.env.PORT || 5173);
    sendJson(res, 200, {
      lanIp,
      port,
      origin: lanIp ? `http://${lanIp}:${port}` : null,
      bhashiniConfigured: Boolean(
        (process.env.BHASHINI_USER_ID && process.env.BHASHINI_ULCA_API_KEY) ||
          process.env.BHASHINI_INFERENCE_API_KEY
      ),
    });
  });

  middlewares.use('/api/bhashini-asr', async (req, res) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end('Method Not Allowed');
      return;
    }
    try {
      const body = await readJsonBody(req, 15 * 1024 * 1024);
      const result = await runBhashiniAsrAndTranslate(body);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, err?.missingKeys ? 400 : 502, {
        ok: false,
        missingKeys: Boolean(err?.missingKeys),
        error: err?.message || 'BHASHINI ASR request failed',
      });
    }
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

  middlewares.use('/api/live-broadcast', async (req, res) => {
    if (req.method === 'GET') {
      const url = new URL(req.url || '/', 'http://localhost');
      const stationCode = (url.searchParams.get('station') || 'SC').toUpperCase();
      sendJson(res, 200, getFreshStationState(stationCode));
      return;
    }

    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end('Method Not Allowed');
      return;
    }

    try {
      const parsed = await readJsonBody(req, 524288);
      const stationCode = String(parsed.stationCode || 'SC').toUpperCase();
      if (parsed.overrides && typeof parsed.overrides === 'object') {
        stationOverrides.set(stationCode, parsed.overrides);
      }

      if (parsed.syncType === 'overrides') {
        const freshState = getFreshStationState(stationCode);
        pushSseState(stationCode, freshState);
        sendJson(res, 200, { ok: true });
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
        sendJson(res, 200, { ok: true });
        return;
      }

      // Commercial ads run independently per passenger phone order; never push commercial spots to mobile SSE
      if (parsed.active && parsed.category === 'commercial') {
        sendJson(res, 200, { ok: true, skipped: 'commercial' });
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
      sendJson(res, 200, { ok: true });
    } catch (e) {
      sendJson(res, 400, { ok: false });
    }
  });
}
