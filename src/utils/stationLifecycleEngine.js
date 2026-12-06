const IST_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function getIstNowMinutes() {
  const parts = IST_TIME_FORMATTER.formatToParts(new Date());
  const map = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });
  const h = parseInt(map.hour || '0', 10) || 0;
  const m = parseInt(map.minute || '0', 10) || 0;
  return h * 60 + m;
}

export function parseTimeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [hStr, mStr] = hhmm.split(':');
  const h = Math.min(23, Math.max(0, parseInt(hStr, 10) || 0));
  const m = Math.min(59, Math.max(0, parseInt(mStr, 10) || 0));
  return h * 60 + m;
}

export function addMinutesFormatted(baseHHMM, addMins) {
  const total = (parseTimeToMinutes(baseHHMM) + addMins) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatDelayShort(delayHours, delayMinutes) {
  const totalMins = (delayHours || 0) * 60 + (delayMinutes || 0);
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `LATE +${h}:${String(m).padStart(2, '0')}`;
}

/**
 * Circular delta in minutes relative to current IST minute: [-120 .. +1319].
 * Negative values up to -120 represent trains that just arrived/departed recently.
 */
export function computeCircularDelta(targetMin, nowMinutes) {
  let diffMin = targetMin - nowMinutes;
  if (diffMin < -120) diffMin += 1440;
  if (diffMin >= 1320) diffMin -= 1440;
  return diffMin;
}

function isOverrideExpired(override, effectiveDiffMin, nowMs) {
  if (!override) return true;
  const ageMin = override.appliedAtMs ? (nowMs - override.appliedAtMs) / 60000 : 0;
  const ph = override.phase;

  if (ph === 'cancelled') {
    return ageMin >= 20;
  }
  if (ph === 'departure') {
    return ageMin >= 6 && (effectiveDiffMin < -5 || ageMin >= 8);
  }
  if (ph === 'arrival' || ph === 'halting' || ph === 'terminated') {
    return (ageMin >= 10 && effectiveDiffMin < -9) || ageMin >= 15;
  }
  // delayed / platform_change / diverted / approaching
  if (ageMin < 12) return false;
  return effectiveDiffMin < -10;
}

/**
 * Single Source of Truth for Indian Railways TADDB + Auto PA Real-Time Lifecycle.
 * Handles Originating (D), Terminating (TR), Through (A -> A/D -> D -> Auto-Expire),
 * plus controller overrides with automatic post-departure expiry.
 */
export function resolveTrainLifecycle(train, station, nowMinutes, override, nowMs = Date.now()) {
  const isTerminating = train.toKey === station.audioKey;
  const isOriginating = train.fromKey === station.audioKey;
  const baseAd = isTerminating ? 'TR' : isOriginating ? 'D' : 'A';

  const baseSta = train.sta || '06:45';
  const staMin = parseTimeToMinutes(baseSta);
  const diffMin = computeCircularDelta(staMin, nowMinutes);

  const overrideTotalDelay = override
    ? (override.delayHours || 0) * 60 + (override.delayMinutes || 0)
    : 0;
  const effectiveEtaHHMM = override?.phase === 'delayed' && overrideTotalDelay > 0
    ? (override.etaTime || addMinutesFormatted(baseSta, overrideTotalDelay))
    : baseSta;
  const effectiveDiffMin = override?.phase === 'delayed' && overrideTotalDelay > 0
    ? computeCircularDelta(parseTimeToMinutes(effectiveEtaHHMM), nowMinutes)
    : diffMin;

  const activeOverride = override && !isOverrideExpired(override, effectiveDiffMin, nowMs)
    ? override
    : null;

  const rawPf = parseInt(((activeOverride?.platform || train.platform || 'PF 1').replace(/\D/g, '')), 10) || 1;
  const clampedPf = Math.min(station.platforms || 10, Math.max(1, rawPf));
  const pfDisplay = String(clampedPf).padStart(2, '0');
  const pfLabel = `PF ${clampedPf}`;

  if (activeOverride) {
    const ph = activeOverride.phase;
    if (ph === 'cancelled') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: '--:--',
        ad: baseAd,
        status: 'CANCELLED',
        tone: 'red',
        pf: '--',
        pfLabel,
        paPhase: 'cancelled',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: '--:--',
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'platform_change') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: isTerminating ? 'TR' : isOriginating ? 'D' : 'A',
        status: 'PF CHANGED',
        tone: 'red',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'platform_change',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'diverted') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: baseAd,
        status: 'DIVERTED',
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'diverted',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'delayed') {
      if (overrideTotalDelay === 0) {
        return {
          tier: 0,
          sortDelta: diffMin,
          time: baseSta,
          ad: baseAd,
          status: 'RIGHT TIME',
          tone: 'green',
          pf: pfDisplay,
          pfLabel,
          paPhase: 'delayed',
          isLiveWindow: true,
          overrideActive: true,
          effectiveEtaHHMM: baseSta,
          delayHours: 0,
          delayMinutes: 0,
        };
      }
      return {
        tier: 0,
        sortDelta: effectiveDiffMin,
        time: effectiveEtaHHMM,
        ad: baseAd,
        status: formatDelayShort(activeOverride.delayHours, activeOverride.delayMinutes),
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'delayed',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM,
        delayHours: activeOverride.delayHours || 0,
        delayMinutes: activeOverride.delayMinutes || 0,
      };
    }
    if (ph === 'approaching') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: isTerminating ? 'TR' : 'A',
        status: 'APPROACHING',
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'approaching',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'arrival') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: isTerminating ? 'TR' : 'A/D',
        status: 'ARRIVED',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: isTerminating ? 'terminated' : 'arrival',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'halting') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'A/D',
        status: 'ARRIVED',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'halting',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'departure') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'D',
        status: 'READY',
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'departure',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (ph === 'terminated') {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'TR',
        status: 'ARRIVED',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'terminated',
        isLiveWindow: true,
        overrideActive: true,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
  }

  // Autonomous Real-Time NTES Clock Lifecycle
  if (isOriginating) {
    if (diffMin >= -5 && diffMin <= 10) {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'D',
        status: 'READY',
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'departure',
        isLiveWindow: true,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (diffMin > 10 && diffMin <= 25) {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'D',
        status: 'ON TIME',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'departure',
        isLiveWindow: true,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (diffMin < -5) {
      // Departed (> +5m past STD): auto-expire into next-day loop
      return {
        tier: 2,
        sortDelta: diffMin + 1440,
        time: baseSta,
        ad: 'D',
        status: 'ON TIME',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'departure',
        isLiveWindow: false,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    return {
      tier: 1,
      sortDelta: diffMin,
      time: baseSta,
      ad: 'D',
      status: 'ON TIME',
      tone: 'green',
      pf: pfDisplay,
      pfLabel,
      paPhase: 'departure',
      isLiveWindow: false,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }

  if (isTerminating) {
    if (diffMin >= -9 && diffMin <= 0) {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'TR',
        status: 'ARRIVED',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'terminated',
        isLiveWindow: true,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (diffMin > 0 && diffMin <= 15) {
      return {
        tier: 0,
        sortDelta: diffMin,
        time: baseSta,
        ad: 'TR',
        status: 'APPROACHING',
        tone: 'amber',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'approaching',
        isLiveWindow: true,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    if (diffMin < -9) {
      return {
        tier: 2,
        sortDelta: diffMin + 1440,
        time: baseSta,
        ad: 'TR',
        status: 'ON TIME',
        tone: 'green',
        pf: pfDisplay,
        pfLabel,
        paPhase: 'approaching',
        isLiveWindow: false,
        overrideActive: false,
        effectiveEtaHHMM: baseSta,
        delayHours: 0,
        delayMinutes: 0,
      };
    }
    return {
      tier: 1,
      sortDelta: diffMin,
      time: baseSta,
      ad: 'TR',
      status: 'ON TIME',
      tone: 'green',
      pf: pfDisplay,
      pfLabel,
      paPhase: 'approaching',
      isLiveWindow: false,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }

  // Through / Intermediate Junction Halting Train Lifecycle:
  // +1..+15m => APPROACHING -> 0..-4m => ARRIVED (Halting) -> -5..-9m => READY (Departing) -> <= -10m => Expired
  if (diffMin >= -4 && diffMin <= 0) {
    return {
      tier: 0,
      sortDelta: diffMin,
      time: baseSta,
      ad: 'A/D',
      status: 'ARRIVED',
      tone: 'green',
      pf: pfDisplay,
      pfLabel,
      paPhase: diffMin === 0 ? 'arrival' : 'halting',
      isLiveWindow: true,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }
  if (diffMin >= -9 && diffMin < -4) {
    return {
      tier: 0,
      sortDelta: diffMin,
      time: baseSta,
      ad: 'D',
      status: 'READY',
      tone: 'amber',
      pf: pfDisplay,
      pfLabel,
      paPhase: 'departure',
      isLiveWindow: true,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }
  if (diffMin > 0 && diffMin <= 15) {
    return {
      tier: 0,
      sortDelta: diffMin,
      time: baseSta,
      ad: 'A',
      status: 'APPROACHING',
      tone: 'amber',
      pf: pfDisplay,
      pfLabel,
      paPhase: 'approaching',
      isLiveWindow: true,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }
  if (diffMin < -9) {
    return {
      tier: 2,
      sortDelta: diffMin + 1440,
      time: baseSta,
      ad: 'A',
      status: 'ON TIME',
      tone: 'green',
      pf: pfDisplay,
      pfLabel,
      paPhase: 'approaching',
      isLiveWindow: false,
      overrideActive: false,
      effectiveEtaHHMM: baseSta,
      delayHours: 0,
      delayMinutes: 0,
    };
  }

  return {
    tier: 1,
    sortDelta: diffMin,
    time: baseSta,
    ad: 'A',
    status: 'ON TIME',
    tone: 'green',
    pf: pfDisplay,
    pfLabel,
    paPhase: 'approaching',
    isLiveWindow: false,
    overrideActive: false,
    effectiveEtaHHMM: baseSta,
    delayHours: 0,
    delayMinutes: 0,
  };
}
