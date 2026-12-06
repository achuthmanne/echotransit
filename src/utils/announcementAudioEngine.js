/**
 * EchoTransit Concatenative Railway Announcement Audio Engine
 * 100% Authentic Indian Railways (CRIS / RDSO IPIS) Speech Concatenation
 * No synthetic/robotic TTS voices - Pure authentic announcer voice clips.
 */

export const SECURITY_ALERT_ASSETS = {
  unattended_baggage: {
    te: '/audio_assets/station_alerts/unattended_baggage_te.mp3',
    hi: '/audio_assets/station_alerts/unattended_baggage_hi.mp3',
    en: '/audio_assets/station_alerts/unattended_baggage_en.mp3',
    ta: '/audio_assets/station_alerts/unattended_baggage_ta.mp3',
    ml: '/audio_assets/station_alerts/unattended_baggage_ml.mp3',
  },
  track_crossing_safety: {
    te: '/audio_assets/station_alerts/track_crossing_safety_te.mp3',
    hi: '/audio_assets/station_alerts/track_crossing_safety_hi.mp3',
    en: '/audio_assets/station_alerts/track_crossing_safety_en.mp3',
    ta: '/audio_assets/station_alerts/track_crossing_safety_ta.mp3',
    ml: '/audio_assets/station_alerts/track_crossing_safety_ml.mp3',
  },
  pickpocketing_safety: {
    te: '/audio_assets/station_alerts/pickpocketing_safety_te.mp3',
    hi: '/audio_assets/station_alerts/pickpocketing_safety_hi.mp3',
    en: '/audio_assets/station_alerts/pickpocketing_safety_en.mp3',
    ta: '/audio_assets/station_alerts/pickpocketing_safety_ta.mp3',
    ml: '/audio_assets/station_alerts/pickpocketing_safety_ml.mp3',
  },
  beware_of_strangers: {
    te: '/audio_assets/station_alerts/beware_of_strangers_te.mp3',
    hi: '/audio_assets/station_alerts/beware_of_strangers_hi.mp3',
    en: '/audio_assets/station_alerts/beware_of_strangers_en.mp3',
    ta: '/audio_assets/station_alerts/beware_of_strangers_ta.mp3',
    ml: '/audio_assets/station_alerts/beware_of_strangers_ml.mp3',
  },
  railmadad_139: {
    te: '/audio_assets/station_alerts/railmadad_139_te.mp3',
    hi: '/audio_assets/station_alerts/railmadad_139_hi.mp3',
    en: '/audio_assets/station_alerts/railmadad_139_en.mp3',
    ta: '/audio_assets/station_alerts/railmadad_139_ta.mp3',
    ml: '/audio_assets/station_alerts/railmadad_139_ml.mp3',
  },
  cleanliness_garbage: {
    te: '/audio_assets/station_alerts/cleanliness_garbage_te.mp3',
    hi: '/audio_assets/station_alerts/cleanliness_garbage_hi.mp3',
    en: '/audio_assets/station_alerts/cleanliness_garbage_en.mp3',
    ta: '/audio_assets/station_alerts/cleanliness_garbage_ta.mp3',
    ml: '/audio_assets/station_alerts/cleanliness_garbage_ml.mp3',
  },
};

export function hasSecurityAlertAudio(alertId, langCode) {
  return Boolean(SECURITY_ALERT_ASSETS[alertId] && SECURITY_ALERT_ASSETS[alertId][langCode]);
}

export function getSecurityAlertAudioClip(alertId, langCode) {
  return (SECURITY_ALERT_ASSETS[alertId] && SECURITY_ALERT_ASSETS[alertId][langCode]) || null;
}

export const COMMERCIAL_ADS = [
  {
    id: 'ambica_agarbathies_te',
    title: 'Ambica Agarbathies — ఓ అంబికా ధూపమా',
    sponsor: 'Ambica Group',
    lang: 'te',
    langLabel: 'TELUGU',
    category: 'Regional Brand Jingle',
    durationSec: 17,
    durationLabel: '0:17',
    src: '/audio_assets/commercial/te/ambica_agarbathies.mp3',
    videoSrc: '/video_assets/commercial/te/ambica_agarbathies.mp4',
  },
  {
    id: 'sbi_digital_banking_hi',
    title: 'SBI Video KYC — Solid Bank Ki Solid Banking',
    sponsor: 'State Bank of India',
    lang: 'hi',
    langLabel: 'HINDI',
    category: 'National BFSI Campaign',
    durationSec: 22,
    durationLabel: '0:22',
    src: '/audio_assets/commercial/hi/sbi_digital_banking.mp3',
    videoSrc: '/video_assets/commercial/hi/sbi_digital_banking.mp4',
  },
  {
    id: 'berger_weathercoat_ml',
    title: 'Berger WeatherCoat Long Life',
    sponsor: 'Berger Paints',
    lang: 'ml',
    langLabel: 'MALAYALAM',
    category: 'Regional Home Decor',
    durationSec: 47,
    durationLabel: '0:47',
    src: '/audio_assets/commercial/ml/berger_weathercoat.mp3',
    videoSrc: '/video_assets/commercial/ml/berger_weathercoat.mp4',
  },
  {
    id: 'chennai_silks_ta',
    title: 'The Chennai Silks — Deepavali Celebrations',
    sponsor: 'The Chennai Silks',
    lang: 'ta',
    langLabel: 'TAMIL',
    category: 'Regional Retail Jingle',
    durationSec: 57,
    durationLabel: '0:57',
    src: '/audio_assets/commercial/ta/chennai_silks.mp3',
    imageSrc: '/video_assets/commercial/ta/chennai_silks.jpg',
  },
  {
    id: 'kelloggs_chocos_en',
    title: "Kellogg's Multigrain Chocos",
    sponsor: "Kellogg's India",
    lang: 'en',
    langLabel: 'ENGLISH',
    category: 'National FMCG Campaign',
    durationSec: 22,
    durationLabel: '0:22',
    src: '/audio_assets/commercial/en/kelloggs_chocos.mp3',
    videoSrc: '/video_assets/commercial/en/kelloggs_chocos.mp4',
  },
];

export const TRAIN_ASSETS = {
  'amritsar_shatabdi_express': { name: 'Amritsar Shatabdi Express', file: '/audio_assets/trains/amritsar_shatabdi_express.mp3' },
  'bengaluru_rajdhani_express': { name: 'Bengaluru Rajdhani Express', file: '/audio_assets/trains/bengaluru_rajdhani_express.mp3' },
  'bhopal_shatabdi_express': { name: 'Bhopal Shatabdi Express', file: '/audio_assets/trains/bhopal_shatabdi_express.mp3' },
  'charminar_express': { name: 'Charminar Express', file: '/audio_assets/trains/charminar_express.mp3' },
  'chennai_rajdhani_express': { name: 'Chennai Rajdhani Express', file: '/audio_assets/trains/chennai_rajdhani_express.mp3' },
  'gautami_express': { name: 'Gautami Express', file: '/audio_assets/trains/gautami_express.mp3' },
  'godavari_express': { name: 'Godavari Express', file: '/audio_assets/trains/godavari_express.mp3' },
  'golden_temple_mail': { name: 'Golden Temple Mail', file: '/audio_assets/trains/golden_temple_mail.mp3' },
  'grand_trunk_express': { name: 'Grand Trunk Express', file: '/audio_assets/trains/grand_trunk_express.mp3' },
  'guntur_secunderabad_intercity': { name: 'Guntur Secunderabad Intercity', file: '/audio_assets/trains/guntur_secunderabad_intercity.mp3' },
  'howrah_bengaluru_superfast': { name: 'Howrah Bengaluru Superfast Express', file: '/audio_assets/trains/howrah_bengaluru_superfast.mp3' },
  'howrah_chennai_mail': { name: 'Howrah Chennai Mail', file: '/audio_assets/trains/howrah_chennai_mail.mp3' },
  'howrah_rajdhani_express': { name: 'Howrah Rajdhani Express', file: '/audio_assets/trains/howrah_rajdhani_express.mp3' },
  'karnataka_express': { name: 'Karnataka Express', file: '/audio_assets/trains/karnataka_express.mp3' },
  'kerala_express': { name: 'Kerala Express', file: '/audio_assets/trains/kerala_express.mp3' },
  'mumbai_rajdhani_express': { name: 'Mumbai Rajdhani Express', file: '/audio_assets/trains/mumbai_rajdhani_express.mp3' },
  'mysuru_shatabdi_express': { name: 'Mysuru Shatabdi Express', file: '/audio_assets/trains/mysuru_shatabdi_express.mp3' },
  'pinakini_express': { name: 'Pinakini Express', file: '/audio_assets/trains/pinakini_express.mp3' },
  'secunderabad_repalle_express': { name: 'Secunderabad - Repalle Express', file: '/audio_assets/trains/secunderabad_repalle_express.mp3' },
  'secunderabad_visakhapatnam_vande_bharat': { name: 'Secunderabad Visakhapatnam Vande Bharat', file: '/audio_assets/trains/secunderabad_visakhapatnam_vande_bharat.mp3' },
  'swarna_jayanti_express': { name: 'Swarna Jayanti Express', file: '/audio_assets/trains/swarna_jayanti_express.mp3' },
  'tamil_nadu_express': { name: 'Tamil Nadu Express', file: '/audio_assets/trains/tamil_nadu_express.mp3' },
  'telangana_express': { name: 'Telangana Express', file: '/audio_assets/trains/telangana_express.mp3' },
  'varanasi_new_delhi_vande_bharat': { name: 'Varanasi New Delhi Vande Bharat', file: '/audio_assets/trains/varanasi_new_delhi_vande_bharat.mp3' },
  'venkatadri_express': { name: 'Venkatadri Express', file: '/audio_assets/trains/venkatadri_express.mp3' }
};

export const PHRASE_ASSETS = {
  en: {
    attention_please: '/audio_assets/phrases/attention_please.mp3',
    urgent_attention_please: '/audio_assets/phrases/urgent_attention_please.mp3',
    at: '/audio_assets/phrases/at.mp3',
    is_approaching: '/audio_assets/phrases/is_approaching.mp3',
    arriving_shortly: '/audio_assets/phrases/arriving_shortly_on_platform.mp3',
    has_arrived: '/audio_assets/phrases/has_arrived_on_platform.mp3',
    ready_to_leave: '/audio_assets/phrases/ready_to_leave_platform.mp3',
    running_late: '/audio_assets/phrases/running_late_by.mp3',
    cancelled: '/audio_assets/phrases/has_been_cancelled.mp3',
    thank_you: '/audio_assets/phrases/thank_you.mp3',
  },
  hi: {
    attention_please: '/audio_assets/phrases_hi/yatrigan_kripya_dhyan_dein.mp3',
    urgent_attention_please: '/audio_assets/phrases_hi/aavashyak_soochna.mp3',
    at: '/audio_assets/phrases_hi/bajkar.mp3',
    is_approaching: '/audio_assets/phrases_hi/nikat_aa_rahi_hai.mp3',
    thodi_hi_der_mein: '/audio_assets/phrases_hi/thodi_hi_der_mein.mp3',
    par_aa_chuki_hai: '/audio_assets/phrases_hi/par_aa_chuki_hai.mp3',
    se_prasthan_karne_ke_liye_taiyar_hai: '/audio_assets/phrases_hi/se_prasthan_karne_ke_liye_taiyar_hai.mp3',
    radd_kar_di_gayi_hai: '/audio_assets/phrases_hi/radd_kar_di_gayi_hai.mp3',
    dhanyawaad: '/audio_assets/phrases_hi/dhanyawaad.mp3',
  },
  te: {
    attention_please: '/audio_assets/phrases_te/prayaanikulaku_vignapthi.mp3',
    urgent_attention_please: '/audio_assets/phrases_te/atyavasara_gamanika.mp3',
    at: '/audio_assets/phrases_te/nimishalaku.mp3',
    is_approaching: '/audio_assets/phrases_te/sameepisthunnadi.mp3',
    marikoddi_nimishamulalo: '/audio_assets/phrases_te/marikoddi_nimishamulalo.mp3',
    paiki_raanunnadi: '/audio_assets/phrases_te/number_platform_paiki_raanunnadi.mp3',
    paiki_cherukunnadi: '/audio_assets/phrases_te/number_platform_paiki_cherukunnadi.mp3',
    raddu_cheyabadinadi: '/audio_assets/phrases_te/raddu_cheyabadinadi.mp3',
    dhanyavaadamulu: '/audio_assets/phrases_te/dhanyavaadamulu.mp3',
  },
  ta: {
    attention_please: '/audio_assets/phrases_ta/payanigalin_gavanathirku.mp3',
    urgent_attention_please: '/audio_assets/phrases_ta/avasara_arivippu.mp3',
    at: '/audio_assets/phrases_ta/manikku.mp3',
    is_approaching: '/audio_assets/phrases_ta/nerungi_kondirukkiradhu.mp3',
    nandri: '/audio_assets/phrases_ta/nandri.mp3',
  },
  ml: {
    attention_please: '/audio_assets/phrases_ml/yathrakkarude_shraddhaykku.mp3',
    urgent_attention_please: '/audio_assets/phrases_ml/adiyanthara_ariyippu.mp3',
    at: '/audio_assets/phrases_ml/manikku.mp3',
    is_approaching: '/audio_assets/phrases_ml/aduthethiyirikkunnu.mp3',
    nanni: '/audio_assets/phrases_ml/nanni.mp3',
  },
};

const KNOWN_COACH_LETTERS = new Set([
  'A', 'AB', 'B', 'C', 'D', 'DL', 'DTC', 'E', 'EOG', 'H', 'HA', 'L', 'M', 'R', 'S',
]);

const COACH_TYPE_AUDIO = {
  english: {
    ENG: '/audio_assets/phrases/engine.mp3',
    GEN: '/audio_assets/phrases/general.mp3',
    GS: '/audio_assets/phrases/general.mp3',
    PC: '/audio_assets/phrases/pantry_car.mp3',
    GRD: '/audio_assets/phrases/guard.mp3',
  },
  hindi: {
    ENG: '/audio_assets/phrases_hi/engine.mp3',
    GEN: '/audio_assets/phrases_hi/general.mp3',
    GS: '/audio_assets/phrases_hi/general.mp3',
    PC: '/audio_assets/phrases_hi/pantry_car.mp3',
    GRD: '/audio_assets/phrases_hi/guard.mp3',
  },
  telugu: {
    ENG: '/audio_assets/phrases_te/engine.mp3',
    GEN: '/audio_assets/phrases_te/general.mp3',
    GS: '/audio_assets/phrases_te/general.mp3',
    PC: '/audio_assets/phrases_te/pantry_car.mp3',
    GRD: '/audio_assets/phrases_te/guard.mp3',
  },
  tamil: {
    ENG: '/audio_assets/phrases_ta/engine.mp3',
    GEN: '/audio_assets/phrases_ta/general.mp3',
    GS: '/audio_assets/phrases_ta/general.mp3',
    PC: '/audio_assets/phrases_ta/pantry_car.mp3',
    GRD: '/audio_assets/phrases_ta/guard.mp3',
  },
  malayalam: {
    ENG: '/audio_assets/phrases_ml/engine.mp3',
    GEN: '/audio_assets/phrases_ml/general.mp3',
    GS: '/audio_assets/phrases_ml/general.mp3',
    PC: '/audio_assets/phrases_ml/pantry_car.mp3',
    GRD: '/audio_assets/phrases_ml/guard.mp3',
  },
};

function appendSingleCoachClips(sequence, rawCoach, language) {
  const code = String(rawCoach || '').trim().toUpperCase();
  if (!code) return;

  const langMap = COACH_TYPE_AUDIO[language] || COACH_TYPE_AUDIO.english;
  if (langMap[code]) {
    sequence.push(langMap[code]);
    return;
  }

  if (code === 'SLR') {
    sequence.push('/audio_assets/coaches/S.mp3');
    sequence.push('/audio_assets/coaches/L.mp3');
    sequence.push('/audio_assets/coaches/R.mp3');
    return;
  }

  if (KNOWN_COACH_LETTERS.has(code)) {
    sequence.push(`/audio_assets/coaches/${code}.mp3`);
    return;
  }

  const match = code.match(/^([A-Z]+?)(\d+)$/);
  if (match) {
    const [, prefix, numStr] = match;
    if (KNOWN_COACH_LETTERS.has(prefix)) {
      sequence.push(`/audio_assets/coaches/${prefix}.mp3`);
    } else {
      prefix.split('').forEach((ch) => {
        if (KNOWN_COACH_LETTERS.has(ch)) {
          sequence.push(`/audio_assets/coaches/${ch}.mp3`);
        }
      });
    }
    const numVal = parseInt(numStr, 10);
    if (!isNaN(numVal) && numVal >= 0 && numVal <= 60) {
      sequence.push(`/audio_assets/numbers_en/${numVal}.mp3`);
    } else {
      numStr.split('').forEach((d) => {
        sequence.push(`/audio_assets/numbers_en/${d}.mp3`);
      });
    }
    return;
  }

  code.split('').forEach((ch) => {
    if (KNOWN_COACH_LETTERS.has(ch)) {
      sequence.push(`/audio_assets/coaches/${ch}.mp3`);
    }
  });
}

function appendCoachPositionClips(sequence, coaches, language) {
  const list = Array.isArray(coaches) && coaches.length > 0
    ? coaches
    : ['ENG', 'GS', 'S1', 'S2', 'B1', 'A1', 'GRD'];

  list.forEach((coachCode, idx) => {
    if (idx > 0) {
      sequence.push({ pauseMs: 200 });
    }
    appendSingleCoachClips(sequence, coachCode, language);
  });
}

/**
 * Builds the sequence of authentic MP3 file paths for the given announcement configuration.
 */
export function buildRailwayAudioSequence({
  language = 'english',
  trainNumber = '12723',
  trainKey = 'telangana_express',
  fromStation = 'hyderabad',
  toStation = 'new_delhi',
  viaStations = [],
  skippedStations = [],
  coaches = [],
  spotCoach = 'GS',
  coachPlacement = 'front', // 'front' | 'rear'
  platform = '4',
  oldPlatform = '1',
  status = 'arriving', // 'approaching' | 'arriving' | 'arrived' | 'ready_to_leave' | 'running_late' | 'cancelled' | 'platform_change' | 'coach_position' | 'coach_front_rear'
  isUrgent = false,
  delayHours = 0,
  delayMinutes = 15,
  depHours = '06',
  depMins = '45'
} = {}) {
  const sequence = [];
  const digits = String(trainNumber).replace(/\D/g, '').split('');
  const platNum = Math.min(24, Math.max(1, parseInt(platform, 10) || 1));
  const oldPlatNum = Math.min(24, Math.max(1, parseInt(oldPlatform, 10) || 1));
  const isCoachAnnouncement = status === 'coach_position' || status === 'coach_front_rear';

  if (language === 'english') {
    // 1. Attention Please / Urgent Notice
    if (isUrgent) {
      sequence.push('/audio_assets/phrases/urgent_attention_please.mp3');
    } else {
      sequence.push('/audio_assets/phrases/attention_please.mp3');
    }

    // 2. Train Number ("Train number")
    sequence.push('/audio_assets/phrases/train_number.mp3');

    // 3. Train Number Digits ("1", "2", "7", "2", "3")
    digits.forEach(d => {
      sequence.push(`/audio_assets/numbers_en/${d}.mp3`);
    });

    // 4. Train Name ("Telangana Express")
    if (TRAIN_ASSETS[trainKey]) {
      sequence.push(TRAIN_ASSETS[trainKey].file);
    }

    // 5. From Station ("from Hyderabad") — omitted in Running Late / Platform Change / Diverted / Coach Guidance
    if (fromStation && !isCoachAnnouncement && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push('/audio_assets/phrases/from.mp3');
      sequence.push(`/audio_assets/stations/${fromStation}.mp3`);
    }

    // 6. To Station ("to New Delhi")
    if (toStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push('/audio_assets/phrases/to.mp3');
      sequence.push(`/audio_assets/stations/${toStation}.mp3`);
    }

    // 6.1 Via Stations ("via Secunderabad, Bhopal, and Hazrat Nizamuddin")
    if (viaStations && viaStations.length > 0 && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted' && status !== 'cancelled') {
      sequence.push('/audio_assets/phrases/via.mp3');
      viaStations.forEach((vKey, idx) => {
        if (idx === viaStations.length - 1 && viaStations.length > 1) {
          sequence.push('/audio_assets/phrases/and.mp3');
        }
        sequence.push(`/audio_assets/stations/${vKey}.mp3`);
      });
    }

    // 7. Status / Platform
    if (status === 'approaching') {
      sequence.push('/audio_assets/phrases/arriving_shortly_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
    } else if (status === 'arrival' || status === 'arrived') {
      sequence.push('/audio_assets/phrases/has_arrived_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
    } else if (status === 'terminated') {
      sequence.push('/audio_assets/phrases/terminates_here.mp3');
      sequence.push('/audio_assets/phrases/has_arrived_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
    } else if (status === 'halting') {
      // Halting scheduled departure time ("scheduled to depart at 6 45")
      sequence.push('/audio_assets/phrases/scheduled_to_depart_at.mp3');
      const hNum = parseInt(depHours, 10) || 6;
      const mNum = parseInt(depMins, 10) || 0;

      // Natural speech: e.g. "6" ("six") instead of "06" ("zero six")
      sequence.push(`/audio_assets/numbers_en/${hNum}.mp3`);

      if (mNum > 0) {
        sequence.push(`/audio_assets/numbers_en/${mNum}.mp3`);
      } else {
        sequence.push('/audio_assets/phrases/hours.mp3');
      }

      // Halting platform arrival ("has arrived on platform number 1")
      sequence.push('/audio_assets/phrases/has_arrived_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
    } else if (status === 'ready_to_leave') {
      sequence.push('/audio_assets/phrases/ready_to_leave_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
    } else if (status === 'running_late') {
      if (delayHours === 0 && delayMinutes === 0) {
        sequence.push('/audio_assets/phrases/running_on_right_time.mp3');
      } else {
        sequence.push('/audio_assets/phrases/running_late_by.mp3');
        if (delayHours > 0) {
          sequence.push(`/audio_assets/numbers_en/${delayHours}.mp3`);
          sequence.push(`/audio_assets/phrases/${delayHours === 1 ? 'hour' : 'hours'}.mp3`);
          if (delayMinutes > 0) sequence.push('/audio_assets/phrases/and.mp3');
        }
        if (delayMinutes > 0) {
          sequence.push(`/audio_assets/numbers_en/${delayMinutes}.mp3`);
          sequence.push(`/audio_assets/phrases/${delayMinutes === 1 ? 'minute' : 'minutes'}.mp3`);
        }
        sequence.push('/audio_assets/phrases/inconvenience_regretted.mp3');
      }
    } else if (status === 'platform_change') {
      sequence.push('/audio_assets/phrases/scheduled_to_arrive_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${oldPlatNum}.mp3`);
      sequence.push('/audio_assets/phrases/will_now_arrive_on_platform.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases/note_the_change.mp3');
      sequence.push('/audio_assets/phrases/inconvenience_regretted.mp3');
    } else if (status === 'diverted') {
      if (viaStations && viaStations.length > 0) {
        sequence.push('/audio_assets/phrases/diverted_via.mp3');
        viaStations.forEach((vKey, idx) => {
          if (idx === viaStations.length - 1 && viaStations.length > 1) {
            sequence.push('/audio_assets/phrases/and.mp3');
          }
          sequence.push(`/audio_assets/stations/${vKey}.mp3`);
        });
      }
      if (skippedStations && skippedStations.length > 0) {
        sequence.push('/audio_assets/phrases/and_will_not_touch.mp3');
        skippedStations.forEach((sKey, idx) => {
          if (idx === skippedStations.length - 1 && skippedStations.length > 1) {
            sequence.push('/audio_assets/phrases/and.mp3');
          }
          sequence.push(`/audio_assets/stations/${sKey}.mp3`);
        });
      }
      sequence.push('/audio_assets/phrases/inconvenience_regretted.mp3');
    } else if (status === 'cancelled') {
      sequence.push('/audio_assets/phrases/has_been_cancelled.mp3');
      sequence.push('/audio_assets/phrases/inconvenience_regretted.mp3');
    } else if (status === 'coach_position') {
      sequence.push('/audio_assets/phrases/platform_number.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases/coach_position_from_engine_to_guard_is_as_follows.mp3');
      sequence.push({ pauseMs: 180 });
      appendCoachPositionClips(sequence, coaches, 'english');
    } else if (status === 'coach_front_rear') {
      sequence.push('/audio_assets/phrases/platform_number.mp3');
      sequence.push(`/audio_assets/numbers_en/${platNum}.mp3`);
      appendSingleCoachClips(sequence, spotCoach, 'english');
      sequence.push(
        coachPlacement === 'rear'
          ? '/audio_assets/phrases/is_at_the_rear.mp3'
          : '/audio_assets/phrases/is_at_the_front.mp3'
      );
    }

    // 8. Thank you ("Thank you.") — omitted in Platform Change phase (ends with regret notice)
    if (status !== 'platform_change') {
      sequence.push('/audio_assets/phrases/thank_you.mp3');
    }

  } else if (language === 'hindi') {
    // 1. Yatrigan kripya dhyan dein / Aavashyak Soochna
    if (isUrgent) {
      sequence.push('/audio_assets/phrases_hi/aavashyak_soochna.mp3');
    } else {
      sequence.push('/audio_assets/phrases_hi/yatrigan_kripya_dhyan_dein.mp3');
    }

    // 2. Gaadi sankhya ("गाड़ी संख्या")
    sequence.push('/audio_assets/phrases_hi/gaadi_sankhya.mp3');

    // 3. Train Number Digits ("एक", "दो", "सात", "दो", "तीन")
    digits.forEach(d => {
      sequence.push(`/audio_assets/numbers_hi/${d}.mp3`);
    });

    // 4. Train Name ("तेलंगाना एक्सप्रेस")
    if (TRAIN_ASSETS[trainKey]) {
      sequence.push(TRAIN_ASSETS[trainKey].file);
    }

    // 5. From Station ("हैदराबाद से चलकर") — omitted in Terminated / Running Late / Platform Change / Diverted / Coach Guidance
    if (fromStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_hi_ml/${fromStation}.mp3`);
      sequence.push('/audio_assets/phrases_hi/se_chalkar.mp3');
    }

    // 5.1 Via Stations ("सिकंदराबाद, भोपाल और हज़रत निज़ामुद्दीन के रास्ते")
    if (viaStations && viaStations.length > 0 && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted' && status !== 'cancelled') {
      viaStations.forEach((vKey, idx) => {
        if (idx === viaStations.length - 1 && viaStations.length > 1) {
          sequence.push('/audio_assets/phrases_hi/aur.mp3');
        }
        sequence.push(`/audio_assets/stations_hi_ml/${vKey}.mp3`);
      });
      sequence.push('/audio_assets/phrases_hi/ke_raaste.mp3');
    }

    // 6. To Station ("नई दिल्ली को जाने वाली")
    if (toStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      const destFile = toStation === 'new_delhi' ? 'nai_dilli' : toStation;
      sequence.push(`/audio_assets/stations_hi_ml/${destFile}.mp3`);
      sequence.push('/audio_assets/phrases_hi/ko_jaane_wali.mp3');
    }

    // 7. Status / Platform ("थोड़ी ही देर में प्लेटफार्म संख्या 4 पर आ रही है")
    if (status === 'approaching') {
      sequence.push('/audio_assets/phrases_hi/thodi_hi_der_mein.mp3');
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aa_rahi_hai.mp3');
    } else if (status === 'arrival' || status === 'arrived') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aa_chuki_hai.mp3');
    } else if (status === 'terminated') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aa_chuki_hai.mp3');
      sequence.push('/audio_assets/phrases_hi/yahin_samaapt_hogi.mp3');
    } else if (status === 'halting') {
      // Halting departure first: "06 बजकर 45 मिनट पर प्रस्थान करेगी"
      const hNum = parseInt(depHours, 10) || 6;
      const mNum = parseInt(depMins, 10) || 0;
      sequence.push(`/audio_assets/numbers_hi/${hNum}.mp3`);
      if (mNum > 0) {
        sequence.push('/audio_assets/phrases_hi/bajkar.mp3');
        sequence.push(`/audio_assets/numbers_hi/${mNum}.mp3`);
        sequence.push('/audio_assets/phrases_hi/minute_par.mp3');
      } else {
        sequence.push('/audio_assets/phrases_hi/baje.mp3');
      }
      sequence.push('/audio_assets/phrases_hi/prasthan_karegi.mp3');

      // Followed by platform arrival: "प्लेटफार्म संख्या 1 पर आ चुकी है"
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aa_chuki_hai.mp3');
    } else if (status === 'ready_to_leave') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/se_prasthan_karne_ke_liye_taiyar_hai.mp3');
    } else if (status === 'running_late') {
      if (delayHours === 0 && delayMinutes === 0) {
        sequence.push('/audio_assets/phrases_hi/apne_nirdharit_samay_par_chal_rahi_hai.mp3');
      } else {
        sequence.push('/audio_assets/phrases_hi/apne_nirdharit_samay_se.mp3');
        if (delayHours > 0) {
          sequence.push(`/audio_assets/numbers_hi/${delayHours}.mp3`);
          sequence.push(`/audio_assets/phrases_hi/${delayHours === 1 ? 'ghanta' : 'ghante'}.mp3`);
        }
        if (delayMinutes > 0) {
          sequence.push(`/audio_assets/numbers_hi/${delayMinutes}.mp3`);
          sequence.push('/audio_assets/phrases_hi/minute_ki_deri_se_chal_rahi_hai.mp3');
        } else if (delayHours > 0) {
          sequence.push('/audio_assets/phrases_hi/ki_deri_se_chal_rahi_hai.mp3');
        }
        sequence.push('/audio_assets/phrases_hi/huyi_asuvidha_ke_liye_humein_khed_hai.mp3');
      }
    } else if (status === 'platform_change') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${oldPlatNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aane_wali_thi.mp3');
      sequence.push('/audio_assets/phrases_hi/ab_platform_sankhya.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/par_aayegi.mp3');
      sequence.push('/audio_assets/phrases_hi/yatri_kripya_is_parivartan_par_dhyan_dein.mp3');
      sequence.push('/audio_assets/phrases_hi/huyi_asuvidha_ke_liye_humein_khed_hai.mp3');
    } else if (status === 'diverted') {
      if (viaStations && viaStations.length > 0) {
        viaStations.forEach((vKey, idx) => {
          if (idx === viaStations.length - 1 && viaStations.length > 1) {
            sequence.push('/audio_assets/phrases_hi/aur.mp3');
          }
          sequence.push(`/audio_assets/stations_hi_ml/${vKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_hi/ke_raaste_parivartit_ki_gayi_hai.mp3');
      }
      if (skippedStations && skippedStations.length > 0) {
        sequence.push('/audio_assets/phrases_hi/aur.mp3');
        skippedStations.forEach((sKey, idx) => {
          if (idx === skippedStations.length - 1 && skippedStations.length > 1) {
            sequence.push('/audio_assets/phrases_hi/aur.mp3');
          }
          sequence.push(`/audio_assets/stations_hi_ml/${sKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_hi/hokar_nahin_jaayegi.mp3');
      }
      sequence.push('/audio_assets/phrases_hi/huyi_asuvidha_ke_liye_humein_khed_hai.mp3');
    } else if (status === 'cancelled') {
      sequence.push('/audio_assets/phrases_hi/radd_kar_di_gayi_hai.mp3');
      sequence.push('/audio_assets/phrases_hi/huyi_asuvidha_ke_liye_humein_khed_hai.mp3');
    } else if (status === 'coach_position') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      sequence.push('/audio_assets/phrases_hi/engine_se_guard_tak_kochon_ki_sthiti.mp3');
      sequence.push({ pauseMs: 180 });
      appendCoachPositionClips(sequence, coaches, 'hindi');
    } else if (status === 'coach_front_rear') {
      sequence.push('/audio_assets/phrases_hi/platform_sankhya_core.mp3');
      sequence.push(`/audio_assets/numbers_hi/${platNum}.mp3`);
      appendSingleCoachClips(sequence, spotCoach, 'hindi');
      sequence.push(
        coachPlacement === 'rear'
          ? '/audio_assets/phrases_hi/peeche_ki_or_hai.mp3'
          : '/audio_assets/phrases_hi/aage_ki_or_hai.mp3'
      );
    }

    // 8. Dhanyawaad ("धन्यवाद।") — omitted in Platform Change
    if (status !== 'platform_change') {
      sequence.push('/audio_assets/phrases_hi/dhanyawaad.mp3');
    }

  } else if (language === 'telugu') {
    // 1. Attention: Prayaanikulaku vignapthi / Atyavasara Gamanika
    if (isUrgent) {
      sequence.push('/audio_assets/phrases_te/atyavasara_gamanika.mp3');
    } else {
      sequence.push('/audio_assets/phrases_te/prayaanikulaku_vignapthi.mp3');
    }

    // 2. Railu number ("రైలు నంబరు")
    sequence.push('/audio_assets/phrases_te/railu_number.mp3');

    // 3. Train Number Digits (0 to 9 in digits_te) ("ఒకటి", "రెండు", "ఏడు", "రెండు", "మూడు")
    digits.forEach(d => {
      sequence.push(`/audio_assets/digits_te/${d}.mp3`);
    });

    // 4. Train Name ("తెలంగాణ ఎక్స్‌ప్రెస్")
    sequence.push(`/audio_assets/trains_te/${trainKey}.mp3`);

    // 5. From Station ("హైదరాబాద్ నుండి") — omitted in Terminated / Running Late / Platform Change / Diverted / Coach Guidance
    if (fromStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_te/${fromStation}.mp3`);
      sequence.push('/audio_assets/phrases_te/nundi.mp3');
    }

    // 5.1 Via Stations ("సికింద్రాబాద్, భోపాల్ మరియు హజ్రత్ నిజాముద్దీన్ మీదుగా")
    if (viaStations && viaStations.length > 0 && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted' && status !== 'cancelled') {
      viaStations.forEach((vKey, idx) => {
        if (idx === viaStations.length - 1 && viaStations.length > 1) {
          sequence.push('/audio_assets/phrases_te/mariyu.mp3');
        }
        sequence.push(`/audio_assets/stations_te/${vKey}.mp3`);
      });
      sequence.push('/audio_assets/phrases_te/meeduga.mp3');
    }

    // 6. To Station ("న్యూఢిల్లీ వరకు వెళ్ళునది")
    if (toStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_te/${toStation}.mp3`);
      sequence.push('/audio_assets/phrases_te/varaku.mp3');
      sequence.push('/audio_assets/phrases_te/vellunadi.mp3');
    }

    // 7. Status & Platform
    if (status === 'approaching') {
      sequence.push('/audio_assets/phrases_te/marikoddi_nimishamulalo.mp3');
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_raanunnadi.mp3');
    } else if (status === 'arrival' || status === 'arrived') {
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_cherukunnadi.mp3');
    } else if (status === 'terminated') {
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_cherukunnadi.mp3');
      sequence.push('/audio_assets/phrases_te/ikkaditho_tana_prayaananni_mugistundi.mp3');
    } else if (status === 'halting') {
      // Halting departure first: "06 గంటల 45 నిమిషములకు బయలుదేరవలసినది"
      const hNum = parseInt(depHours, 10) || 6;
      const mNum = parseInt(depMins, 10) || 0;
      sequence.push(`/audio_assets/numbers_te/${hNum}.mp3`);
      if (mNum > 0) {
        sequence.push('/audio_assets/phrases_te/gantala.mp3');
        sequence.push(`/audio_assets/numbers_te/${mNum}.mp3`);
        sequence.push('/audio_assets/phrases_te/nimishalaku.mp3');
      } else {
        sequence.push('/audio_assets/phrases_te/gantalaku.mp3');
      }
      sequence.push('/audio_assets/phrases_te/bayaludeeravalasinadi.mp3');

      // Followed by platform arrival: "1 వ నంబరు ప్లాట్‌ఫారమ్ పైకి చేరుకున్నది"
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_cherukunnadi.mp3');
    } else if (status === 'ready_to_leave') {
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_nundi_bayaluderutaku_siddhanga_unnadi.mp3');
    } else if (status === 'running_late') {
      if (delayHours === 0 && delayMinutes === 0) {
        sequence.push('/audio_assets/phrases_te/tana_nirneetha_samayaaniki_nadustunnadi.mp3');
      } else {
        if (delayHours > 0) {
          if (delayHours === 1) {
            sequence.push('/audio_assets/phrases_te/oka.mp3');
            sequence.push('/audio_assets/phrases_te/ganta.mp3');
          } else {
            sequence.push(`/audio_assets/numbers_te/${delayHours}.mp3`);
            sequence.push(`/audio_assets/phrases_te/${delayMinutes > 0 ? 'gantala' : 'gantalu'}.mp3`);
          }
        }
        if (delayMinutes > 0) {
          sequence.push(`/audio_assets/numbers_te/${delayMinutes}.mp3`);
          sequence.push('/audio_assets/phrases_te/nimishaalu_aalasyanga_nadustunnadi.mp3');
        } else if (delayHours > 0) {
          sequence.push('/audio_assets/phrases_te/aalasyanga_nadustunnadi.mp3');
        }
        sequence.push('/audio_assets/phrases_te/prayaanikulaku_kaligina_asaukaryaaniki_chintistunnamu.mp3');
      }
    } else if (status === 'platform_change') {
      const safeOldPlat = Math.min(24, Math.max(1, oldPlatNum));
      const safeNewPlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safeOldPlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_raavalasinadi.mp3');
      sequence.push('/audio_assets/phrases_te/ikapai.mp3');
      sequence.push(`/audio_assets/platforms_te/${safeNewPlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform_paiki_vachunu.mp3');
      sequence.push('/audio_assets/phrases_te/prayaanikulu_ee_maarpunu_gamaninchagalaru.mp3');
      sequence.push('/audio_assets/phrases_te/prayaanikulaku_kaligina_asaukaryaaniki_chintistunnamu.mp3');
    } else if (status === 'diverted') {
      if (viaStations && viaStations.length > 0) {
        viaStations.forEach((vKey, idx) => {
          if (idx === viaStations.length - 1 && viaStations.length > 1) {
            sequence.push('/audio_assets/phrases_te/mariyu.mp3');
          }
          sequence.push(`/audio_assets/stations_te/${vKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_te/meeduga_daari_mallinchabadinadi.mp3');
      }
      if (skippedStations && skippedStations.length > 0) {
        sequence.push('/audio_assets/phrases_te/mariyu.mp3');
        skippedStations.forEach((sKey, idx) => {
          if (idx === skippedStations.length - 1 && skippedStations.length > 1) {
            sequence.push('/audio_assets/phrases_te/mariyu.mp3');
          }
          sequence.push(`/audio_assets/stations_te/${sKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_te/meeduga_velladu.mp3');
      }
      sequence.push('/audio_assets/phrases_te/prayaanikulaku_kaligina_asaukaryaaniki_chintistunnamu.mp3');
    } else if (status === 'cancelled') {
      sequence.push('/audio_assets/phrases_te/raddu_cheyabadinadi.mp3');
      sequence.push('/audio_assets/phrases_te/prayaanikulaku_kaligina_asaukaryaaniki_chintistunnamu.mp3');
    } else if (status === 'coach_position') {
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform.mp3');
      sequence.push('/audio_assets/phrases_te/engine_nundi_guard_varaku_bogila_kramam.mp3');
      sequence.push({ pauseMs: 180 });
      appendCoachPositionClips(sequence, coaches, 'telugu');
    } else if (status === 'coach_front_rear') {
      const safePlat = Math.min(24, Math.max(1, platNum));
      sequence.push(`/audio_assets/platforms_te/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_te/number_platform.mp3');
      appendSingleCoachClips(sequence, spotCoach, 'telugu');
      sequence.push(
        coachPlacement === 'rear'
          ? '/audio_assets/phrases_te/venuka_bhagamlo_unnadi.mp3'
          : '/audio_assets/phrases_te/mundu_bhagamlo_unnadi.mp3'
      );
    }

    // 8. Closing: Dhanyavaadamulu ("ధన్యవాదములు.") — omitted in Platform Change
    if (status !== 'platform_change') {
      sequence.push('/audio_assets/phrases_te/dhanyavaadamulu.mp3');
    }

  } else if (language === 'tamil') {
    if (isUrgent) {
      sequence.push('/audio_assets/phrases_ta/avasara_arivippu.mp3');
    } else {
      sequence.push('/audio_assets/phrases_ta/payanigalin_gavanathirku.mp3');
    }
    sequence.push('/audio_assets/phrases_ta/vandi_en.mp3');
    digits.forEach(d => {
      sequence.push(`/audio_assets/digits_ta/${d}.mp3`);
    });
    sequence.push(`/audio_assets/trains_ta/${trainKey}.mp3`);
    if (fromStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_ta/${fromStation}.mp3`);
      sequence.push('/audio_assets/phrases_ta/ilirundhu.mp3');
    }
    if (viaStations && viaStations.length > 0 && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted' && status !== 'cancelled') {
      viaStations.forEach((vKey, idx) => {
        if (idx === viaStations.length - 1 && viaStations.length > 1) {
          sequence.push('/audio_assets/phrases_ta/matrum.mp3');
        }
        sequence.push(`/audio_assets/stations_ta/${vKey}.mp3`);
      });
      sequence.push('/audio_assets/phrases_ta/sellum_vazhiyaaga.mp3');
    }
    if (toStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_ta/${toStation}.mp3`);
    }
    const safePlat = Math.min(24, Math.max(1, platNum));
    if (status === 'approaching') {
      sequence.push('/audio_assets/phrases_ta/sattru_neerathil.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vandhu_serum.mp3');
    } else if (status === 'arrival' || status === 'arrived') {
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vandhu_serndhulladhu.mp3');
    } else if (status === 'terminated') {
      sequence.push('/audio_assets/phrases_ta/nadaimedai_en.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vandhu_serndhulladhu.mp3');
      sequence.push('/audio_assets/phrases_ta/iththudan_thanadhu_payanaththai_mudiththuk_kolgiradhu.mp3');
    } else if (status === 'halting') {
      const hNum = parseInt(depHours, 10) || 6;
      const mNum = parseInt(depMins, 10) || 0;
      sequence.push(`/audio_assets/numbers_ta/${hNum}.mp3`);
      sequence.push('/audio_assets/phrases_ta/manikku.mp3');
      if (mNum > 0) {
        sequence.push(`/audio_assets/numbers_ta/${mNum}.mp3`);
      }
      sequence.push('/audio_assets/phrases_ta/ilirundhu_purappadum.mp3');

      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vandhu_serndhulladhu.mp3');
    } else if (status === 'ready_to_leave') {
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/ilirundhu_purappada_thayaaraaga_ulladhu.mp3');
    } else if (status === 'running_late') {
      if (delayHours === 0 && delayMinutes === 0) {
        sequence.push('/audio_assets/phrases_ta/thanadhu_kurippitta_neerathirku_odikondirukiradhu.mp3');
      } else {
        sequence.push('/audio_assets/phrases_ta/thanadhu_kurippitta_neerathilirundhu.mp3');
        if (delayHours > 0) {
          if (delayHours === 1) {
            sequence.push('/audio_assets/phrases_ta/oru.mp3');
          } else {
            sequence.push(`/audio_assets/numbers_ta/${delayHours}.mp3`);
          }
          sequence.push('/audio_assets/phrases_ta/mani.mp3');
        }
        if (delayMinutes > 0) {
          sequence.push(`/audio_assets/numbers_ta/${delayMinutes}.mp3`);
          sequence.push('/audio_assets/phrases_ta/nimidangal_thaamadhamaaga_odikondirukiradhu.mp3');
        } else if (delayHours > 0) {
          sequence.push('/audio_assets/phrases_ta/thaamadhamaaga_odikondirukiradhu.mp3');
        }
        sequence.push('/audio_assets/phrases_ta/eerpattra_shiramaththirku_varundhugirom.mp3');
      }
    } else if (status === 'platform_change') {
      const safeOldPlat = Math.min(24, Math.max(1, oldPlatNum));
      sequence.push('/audio_assets/phrases_ta/nadaimedai_en.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safeOldPlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vara_vendiya.mp3');
      sequence.push('/audio_assets/phrases_ta/ini_nadaimedai_en.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/il_vandhu_serum_change.mp3');
      sequence.push('/audio_assets/phrases_ta/payanigal_indha_maatraththai_gavanaththil_kollavum.mp3');
      sequence.push('/audio_assets/phrases_ta/eerpattra_shiramaththirku_varundhugirom.mp3');
    } else if (status === 'diverted') {
      if (viaStations && viaStations.length > 0) {
        viaStations.forEach((vKey, idx) => {
          if (idx === viaStations.length - 1 && viaStations.length > 1) {
            sequence.push('/audio_assets/phrases_ta/matrum.mp3');
          }
          sequence.push(`/audio_assets/stations_ta/${vKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_ta/vazhiyaaga_maatrividappattulladhu.mp3');
      }
      if (skippedStations && skippedStations.length > 0) {
        sequence.push('/audio_assets/phrases_ta/matrum.mp3');
        skippedStations.forEach((sKey, idx) => {
          if (idx === skippedStations.length - 1 && skippedStations.length > 1) {
            sequence.push('/audio_assets/phrases_ta/matrum.mp3');
          }
          sequence.push(`/audio_assets/stations_ta/${sKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_ta/vazhiyaaga_sellaadhu.mp3');
      }
      sequence.push('/audio_assets/phrases_ta/eerpattra_shiramaththirku_varundhugirom.mp3');
    } else if (status === 'cancelled') {
      sequence.push('/audio_assets/phrases_ta/raththu_seiyyappattulladhu.mp3');
      sequence.push('/audio_assets/phrases_ta/eerpattra_shiramaththirku_varundhugirom.mp3');
    } else if (status === 'coach_position') {
      sequence.push('/audio_assets/phrases_ta/nadaimedai_en.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ta/engine_muthal_guard_varai_pettigalin_varisai.mp3');
      sequence.push({ pauseMs: 180 });
      appendCoachPositionClips(sequence, coaches, 'tamil');
    } else if (status === 'coach_front_rear') {
      sequence.push('/audio_assets/phrases_ta/nadaimedai_en.mp3');
      sequence.push(`/audio_assets/platforms_ta/${safePlat}.mp3`);
      appendSingleCoachClips(sequence, spotCoach, 'tamil');
      sequence.push(
        coachPlacement === 'rear'
          ? '/audio_assets/phrases_ta/pinpaguthiyil_ulladhu.mp3'
          : '/audio_assets/phrases_ta/munpaguthiyil_ulladhu.mp3'
      );
    }
    if (status !== 'platform_change') {
      sequence.push('/audio_assets/phrases_ta/nandri.mp3');
    }

  } else if (language === 'malayalam') {
    if (isUrgent) {
      sequence.push('/audio_assets/phrases_ml/adiyanthara_ariyippu.mp3');
    } else {
      sequence.push('/audio_assets/phrases_ml/yathrakkarude_shraddhaykku.mp3');
    }
    sequence.push('/audio_assets/phrases_ml/train_number.mp3');
    digits.forEach(d => {
      sequence.push(`/audio_assets/digits_ml/${d}.mp3`);
    });
    if (TRAIN_ASSETS[trainKey]) {
      sequence.push(TRAIN_ASSETS[trainKey].file);
    }
    if (fromStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_hi_ml/${fromStation}.mp3`);
      sequence.push('/audio_assets/phrases_ml/muthal.mp3');
    }
    if (viaStations && viaStations.length > 0 && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted' && status !== 'cancelled') {
      viaStations.forEach((vKey) => {
        sequence.push(`/audio_assets/stations_hi_ml/${vKey}.mp3`);
      });
      sequence.push('/audio_assets/phrases_ml/vazhi.mp3');
    }
    if (toStation && !isCoachAnnouncement && status !== 'terminated' && status !== 'running_late' && status !== 'platform_change' && status !== 'diverted') {
      sequence.push(`/audio_assets/stations_hi_ml/${toStation}.mp3`);
      sequence.push('/audio_assets/phrases_ml/vare_pokunna.mp3');
    }
    const safePlat = Math.min(24, Math.max(1, platNum));
    if (status === 'approaching') {
      sequence.push('/audio_assets/phrases_ml/alpa_samayathinakam.mp3');
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformilekku_ethicherunnathaanu.mp3');
    } else if (status === 'arrival' || status === 'arrived') {
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformil_ethichernnirikkunnu.mp3');
    } else if (status === 'terminated') {
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformil_ethichernnirikkunnu.mp3');
      sequence.push('/audio_assets/phrases_ml/ivide_yaathra_avasanippikkunnathaanu.mp3');
    } else if (status === 'halting') {
      const hNum = parseInt(depHours, 10) || 6;
      const mNum = parseInt(depMins, 10) || 0;
      sequence.push(`/audio_assets/minutes_ml/${hNum}.mp3`);
      sequence.push('/audio_assets/phrases_ml/manikku.mp3');
      if (mNum > 0) {
        sequence.push(`/audio_assets/minutes_ml/${mNum}.mp3`);
      }
      sequence.push('/audio_assets/phrases_ml/platformil_ninnum_purappedunnathaanu.mp3');

      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformil_ethichernnirikkunnu.mp3');
    } else if (status === 'ready_to_leave') {
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformil_ninnum_purappedan_thayyarayi_nilkkunnu.mp3');
    } else if (status === 'running_late') {
      if (delayHours === 0 && delayMinutes === 0) {
        sequence.push('/audio_assets/phrases_ml/kkrithya_samayath_odikkondirikkunnu.mp3');
      } else {
        sequence.push('/audio_assets/phrases_ml/nischitha_samayatthekkal.mp3');
        if (delayHours > 0) {
          if (delayHours === 1) {
            sequence.push('/audio_assets/phrases_ml/oru.mp3');
          } else {
            sequence.push(`/audio_assets/minutes_ml/${delayHours}.mp3`);
          }
          sequence.push('/audio_assets/phrases_ml/manikoor.mp3');
        }
        if (delayMinutes > 0) {
          sequence.push(`/audio_assets/minutes_ml/${delayMinutes}.mp3`);
          sequence.push('/audio_assets/phrases_ml/minute_vaikiyaan_odunnathu.mp3');
        } else if (delayHours > 0) {
          sequence.push('/audio_assets/phrases_ml/vaikiyaan_odunnathu.mp3');
        }
        sequence.push('/audio_assets/phrases_ml/yaathrakkaarkkundaya_asowkaryathil_khedikkunnu.mp3');
      }
    } else if (status === 'platform_change') {
      const safeOldPlat = Math.min(24, Math.max(1, oldPlatNum));
      sequence.push(`/audio_assets/platforms_ml/${safeOldPlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformilekku_etthendiyirunna.mp3');
      sequence.push('/audio_assets/phrases_ml/ini_muthal.mp3');
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformilekku_varunnathaanu.mp3');
      sequence.push('/audio_assets/phrases_ml/yaathrakkaar_ee_maattam_shraddhikkendathaanu.mp3');
      sequence.push('/audio_assets/phrases_ml/yaathrakkaarkkundaya_asowkaryathil_khedikkunnu.mp3');
    } else if (status === 'diverted') {
      if (viaStations && viaStations.length > 0) {
        viaStations.forEach((vKey, idx) => {
          if (idx === viaStations.length - 1 && viaStations.length > 1) {
            sequence.push('/audio_assets/phrases_ml/koodathe.mp3');
          }
          sequence.push(`/audio_assets/stations_hi_ml/${vKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_ml/vazhi_thirichuvittirikkunnu.mp3');
      }
      if (skippedStations && skippedStations.length > 0) {
        sequence.push('/audio_assets/phrases_ml/koodathe.mp3');
        skippedStations.forEach((sKey, idx) => {
          if (idx === skippedStations.length - 1 && skippedStations.length > 1) {
            sequence.push('/audio_assets/phrases_ml/koodathe.mp3');
          }
          sequence.push(`/audio_assets/stations_hi_ml/${sKey}.mp3`);
        });
        sequence.push('/audio_assets/phrases_ml/vazhi_kadannupokunnathalla.mp3');
      }
      sequence.push('/audio_assets/phrases_ml/yaathrakkaarkkundaya_asowkaryathil_khedikkunnu.mp3');
    } else if (status === 'cancelled') {
      sequence.push('/audio_assets/phrases_ml/raddhaakkiyirikkunnu.mp3');
      sequence.push('/audio_assets/phrases_ml/yaathrakkaarkkundaya_asowkaryathil_khedikkunnu.mp3');
    } else if (status === 'coach_position') {
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformilekku_varunnathaanu.mp3');
      sequence.push('/audio_assets/phrases_ml/engine_muthal_guard_vare_coach_kramam.mp3');
      sequence.push({ pauseMs: 180 });
      appendCoachPositionClips(sequence, coaches, 'malayalam');
    } else if (status === 'coach_front_rear') {
      sequence.push(`/audio_assets/platforms_ml/${safePlat}.mp3`);
      sequence.push('/audio_assets/phrases_ml/platformilekku_varunnathaanu.mp3');
      appendSingleCoachClips(sequence, spotCoach, 'malayalam');
      sequence.push(
        coachPlacement === 'rear'
          ? '/audio_assets/phrases_ml/pinbhagathaanu.mp3'
          : '/audio_assets/phrases_ml/munbhagathaanu.mp3'
      );
    }
    if (status !== 'platform_change') {
      sequence.push('/audio_assets/phrases_ml/nanni.mp3');
    }
  }

  // Opening mic key-tone / chirp (plays right after the 3-tone chime)
  sequence.unshift('/audio_assets/mic_chirp.mp3');

  // Closing mic key-tone / chirp (plays at the very end of the announcement)
  sequence.push('/audio_assets/mic_chirp.mp3');

  return sequence;
}

/**
 * Preloads audio metadata to obtain real total duration before/during playback.
 */
export async function calculateSequenceDuration(filePaths) {
  const promises = filePaths.map(src => {
    return new Promise((resolve) => {
      if (src && typeof src === 'object' && typeof src.pauseMs === 'number') {
        resolve(src.pauseMs / 1000);
        return;
      }
      const audioUrl = typeof src === 'string' ? src : (src?.src || '');
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.src = audioUrl;

      let resolved = false;
      const done = (dur) => {
        if (!resolved) {
          resolved = true;
          audio.onloadedmetadata = null;
          audio.onerror = null;
          resolve(dur);
        }
      };

      // Failsafe timer (300ms) so slow Wi-Fi clips never delay playback startup
      const timer = setTimeout(() => done(0.85), 300);

      audio.onloadedmetadata = () => {
        clearTimeout(timer);
        done((audio.duration && isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 0.85);
      };

      audio.onerror = () => {
        clearTimeout(timer);
        done(0.85);
      };
    });
  });
  const durations = await Promise.all(promises);
  const total = durations.reduce((sum, d) => sum + d, 0);
  return { total, durations };
}

/**
 * Plays the authentic Indian Railway 3-Tone chime MP3 recorded clip,
 * with Web Audio API synthesis as fallback.
 */
export function playRailwayChime(audioContext) {
  return new Promise((resolve) => {
    try {
      const audio = new Audio('/audio_assets/railway_chime.mp3');
      let resolved = false;
      const done = () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      };

      audio.onended = done;
      audio.onerror = () => {
        synthesizeRailwayChime(audioContext).then(done);
      };
      audio.play().catch(() => {
        synthesizeRailwayChime(audioContext).then(done);
      });
    } catch {
      synthesizeRailwayChime(audioContext).then(resolve);
    }
  });
}

function synthesizeRailwayChime(audioContext) {
  return new Promise((resolve) => {
    try {
      const ctx = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const notes = [
        { freq: 523.25, start: 0, dur: 0.42 },     // C5
        { freq: 659.25, start: 0.38, dur: 0.42 },   // E5
        { freq: 783.99, start: 0.76, dur: 0.75 }    // G5
      ];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.25, ctx.currentTime);
      masterGain.connect(ctx.destination);

      notes.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + dur + 0.05);
      });

      setTimeout(() => {
        resolve();
      }, 1550);
    } catch {
      resolve();
    }
  });
}

/**
 * High-performance gapless concatenative player for Indian Railway announcements.
 * Guaranteed zero overlap across language switches, train changes, and operational phases.
 */
export class RailwayAnnouncementPlayer {
  constructor({ onProgress, onEnded, onError, onAutoplayBlocked } = {}) {
    this.onProgress = onProgress || (() => {});
    this.onEnded = onEnded || (() => {});
    this.onError = onError || (() => {});
    this.onAutoplayBlocked = onAutoplayBlocked || null;
    this.isPlaying = false;
    this.isPaused = false;
    this.currentAudio = null;
    this.ambienceAudio = null;
    this.audioContext = null;
    this.currentIndex = 0;
    this.sequence = [];
    this.durations = [];
    this.totalDuration = 0;
    this.elapsedBefore = 0;
    this.animId = null;
    this.pauseTimeout = null;
    this.pauseStart = 0;
    this.pauseRemainingMs = 0;
    this.sessionId = 0;
    this.langMeta = null;
  }

  unlock() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.audioContext) {
          this.audioContext = new AudioCtx();
        }
        if (this.audioContext.state === 'suspended') {
          this.audioContext.resume().catch(() => {});
        }
        const buf = this.audioContext.createBuffer(1, 1, 22050);
        const src = this.audioContext.createBufferSource();
        src.buffer = buf;
        src.connect(this.audioContext.destination);
        src.start(0);
      }
    } catch (e) {}
  }

  pause() {
    if (!this.isPlaying || this.isPaused) return;
    this.isPaused = true;

    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }

    if (this.pauseTimeout) {
      clearTimeout(this.pauseTimeout);
      this.pauseTimeout = null;
      const elapsedPause = Math.max(0, performance.now() - this.pauseStart);
      const itemDur = ((this.sequence[this.currentIndex]?.pauseMs) || 400);
      this.pauseRemainingMs = Math.max(20, itemDur - elapsedPause);
    }

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch (e) {}
    }

    if (this.ambienceAudio) {
      try {
        this.ambienceAudio.pause();
      } catch (e) {}
    }
  }

  resume() {
    if (!this.isPlaying || !this.isPaused) return;
    this.isPaused = false;
    const activeSession = this.sessionId;

    if (this.ambienceAudio) {
      this.ambienceAudio.play().catch(() => {});
    }

    const item = this.sequence[this.currentIndex];
    if (item && typeof item === 'object' && typeof item.pauseMs === 'number') {
      const remain = this.pauseRemainingMs > 0 ? this.pauseRemainingMs : item.pauseMs;
      this.pauseStart = performance.now() - (item.pauseMs - remain);
      this.pauseTimeout = setTimeout(() => {
        this.pauseTimeout = null;
        this.pauseRemainingMs = 0;
        if (!this.isPlaying || this.isPaused || this.sessionId !== activeSession) return;
        this.elapsedBefore += (this.durations[this.currentIndex] || item.pauseMs / 1000);
        this.currentIndex++;
        this._playNext(activeSession);
      }, remain);
    } else if (this.currentAudio) {
      this.currentAudio.play().catch((err) => {
        if (err?.name === 'NotAllowedError' && this.onAutoplayBlocked) {
          this.stop();
          this.onAutoplayBlocked(err);
        }
      });
    }

    this._startProgressLoop(activeSession);
  }

  async play({ sequence, withChime = true, withAmbience = true, withChirp = true, preloadMetadata = true }) {
    // 1. Invalidate any ongoing run immediately and halt all active sounds
    this.stop();

    // 2. Generate unique execution token for this session
    const currentSessionId = ++this.sessionId;
    this.isPlaying = true;

    // Ensure opening and closing mic chirps are present if withChirp is enabled
    let fullSequence = [...sequence];
    if (withChirp) {
      const firstSrc = typeof fullSequence[0] === 'string' ? fullSequence[0] : (fullSequence[0]?.src || '');
      if (fullSequence.length > 0 && firstSrc !== '/audio_assets/mic_chirp.mp3') {
        fullSequence.unshift({ src: '/audio_assets/mic_chirp.mp3', isChirp: true, lang: null });
      }
      const lastSrc = typeof fullSequence[fullSequence.length - 1] === 'string'
        ? fullSequence[fullSequence.length - 1]
        : (fullSequence[fullSequence.length - 1]?.src || '');
      if (fullSequence.length > 0 && lastSrc !== '/audio_assets/mic_chirp.mp3') {
        fullSequence.push({ src: '/audio_assets/mic_chirp.mp3', isChirp: true, lang: null });
      }
    }
    this.sequence = fullSequence;
    this.currentIndex = 0;
    this.elapsedBefore = 0;
    this.lastReportedCurrent = 0;

    // Avoid firing 18 simultaneous HTTP preloads on mobile Wi-Fi unless requested
    const metaPromise = preloadMetadata
      ? calculateSequenceDuration(this.sequence)
      : Promise.resolve((() => {
          const durations = this.sequence.map((item) => {
            if (item && typeof item === 'object' && typeof item.pauseMs === 'number') {
              return item.pauseMs / 1000;
            }
            const itemSrc = typeof item === 'string' ? item : (item?.src || '');
            return itemSrc.includes('mic_chirp') ? 0.35 : 0.85;
          });
          return {
            durations,
            total: durations.reduce((sum, d) => sum + d, 0),
          };
        })());

    // 3. Play authentic station ambient background noise from start to finish
    if (withAmbience) {
      try {
        const amb = new Audio('/audio_assets/station_ambience.mp3');
        amb.loop = true;
        amb.volume = 0.28;
        this.ambienceAudio = amb;
        amb.play().catch(e => console.warn('Ambience playback note:', e));
      } catch (e) {
        console.warn('Ambience init note:', e);
      }
    }

    // 4. Play authentic 3-tone chime first if requested
    if (withChime) {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.audioContext = new AudioCtx();
      }
      await playRailwayChime(this.audioContext);
      // Strictly verify session is still active after chime resolves
      if (!this.isPlaying || this.sessionId !== currentSessionId) return;
    }

    // 5. Resolve pre-calculated real durations cleanly
    const meta = await metaPromise;
    if (!this.isPlaying || this.sessionId !== currentSessionId) return;

    this.totalDuration = meta.total;
    this.durations = meta.durations;

    // Precompute language boundaries and total durations for live teleprompter
    this.langMeta = {};
    this.sequence.forEach((item, idx) => {
      const l = typeof item === 'object' ? item?.lang : null;
      if (l) {
        if (!this.langMeta[l]) {
          this.langMeta[l] = { total: 0, startIdx: idx, endIdx: idx };
        }
        this.langMeta[l].total += (this.durations[idx] || 0.85);
        this.langMeta[l].endIdx = idx;
      }
    });

    this.onProgress({
      current: 0,
      total: this.totalDuration || 1,
      index: 0,
      file: '',
      activeLang: null,
      langProgress: {},
      clipTime: 0,
    });

    // 6. Begin strictly sequential chain
    this._playNext(currentSessionId);
    this._startProgressLoop(currentSessionId);
  }

  _playNext(currentSessionId) {
    if (!this.isPlaying || this.isPaused || this.sessionId !== currentSessionId) return;

    if (this.currentIndex >= this.sequence.length) {
      const finalProgress = {};
      if (this.langMeta) {
        for (const lang of Object.keys(this.langMeta)) {
          finalProgress[lang] = 1.0;
        }
      }
      this.onProgress({
        current: this.totalDuration,
        total: this.totalDuration,
        index: this.sequence.length,
        file: '',
        activeLang: null,
        langProgress: finalProgress
      });
      this.stop();
      this.onEnded();
      return;
    }

    // Clean up any previously attached audio completely
    if (this.currentAudio) {
      try {
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
      } catch (e) {}
      this.currentAudio = null;
    }

    const item = this.sequence[this.currentIndex];
    if (item && typeof item === 'object' && typeof item.pauseMs === 'number') {
      const pauseDurationSec = item.pauseMs / 1000;
      this.pauseStart = performance.now();
      this.pauseTimeout = setTimeout(() => {
        this.pauseTimeout = null;
        if (!this.isPlaying || this.sessionId !== currentSessionId) return;
        this.elapsedBefore += (this.durations[this.currentIndex] || pauseDurationSec);
        this.currentIndex++;
        this._playNext(currentSessionId);
      }, item.pauseMs);
      return;
    }

    const src = typeof item === 'string' ? item : (item?.src || '');
    const audio = new Audio(src);
    this.currentAudio = audio;
    const stepIdx = this.currentIndex;

    audio.onloadedmetadata = () => {
      if (!this.isPlaying || this.sessionId !== currentSessionId) return;
      if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
        const prevDur = this.durations[stepIdx] || 0;
        const delta = audio.duration - prevDur;
        if (Math.abs(delta) > 0.02) {
          this.durations[stepIdx] = audio.duration;
          this.totalDuration = Math.max(0.5, this.totalDuration + delta);
        }
      }
    };

    let advanced = false;
    const advanceStep = (success = false) => {
      if (advanced) return;
      advanced = true;

      // Unhook listeners to avoid duplicate callbacks
      audio.onloadedmetadata = null;
      audio.onended = null;
      audio.onerror = null;

      if (!this.isPlaying || this.sessionId !== currentSessionId) {
        try {
          audio.pause();
        } catch (e) {}
        return;
      }

      if (success) {
        const realDur = (audio.duration && isFinite(audio.duration) && audio.duration > 0)
          ? audio.duration
          : (this.durations[stepIdx] || 0);
        const prevDur = this.durations[stepIdx] || realDur;
        if (Math.abs(realDur - prevDur) > 0.02) {
          this.durations[stepIdx] = realDur;
          this.totalDuration = Math.max(0.5, this.totalDuration + (realDur - prevDur));
        }
        this.elapsedBefore += realDur;
      }
      this.currentIndex++;
      this._playNext(currentSessionId);
    };

    audio.onended = () => {
      advanceStep(true);
    };

    audio.onerror = (e) => {
      console.warn(`[AudioEngine] Clip failed to load: ${src}`, e);
      advanceStep(false);
    };

    audio.play().catch((err) => {
      if (err.name === 'AbortError') {
        // Paused or stopped deliberately, do NOT advance
        return;
      }
      if (err.name === 'NotAllowedError' && this.onAutoplayBlocked) {
        this.stop();
        this.onAutoplayBlocked(err);
        return;
      }
      console.warn(`[AudioEngine] Playback error: ${src}`, err);
      advanceStep(false);
    });
  }

  _startProgressLoop(currentSessionId) {
    const update = () => {
      if (!this.isPlaying || this.isPaused || this.sessionId !== currentSessionId) return;

      const currentItem = this.sequence[this.currentIndex];
      const src = typeof currentItem === 'string' ? currentItem : (currentItem?.src || '');
      const activeLang = typeof currentItem === 'object' ? (currentItem?.lang || null) : null;
      const currentClipTime = (currentItem && typeof currentItem === 'object' && typeof currentItem.pauseMs === 'number')
        ? Math.min(currentItem.pauseMs / 1000, Math.max(0, (performance.now() - this.pauseStart) / 1000))
        : (this.currentAudio ? this.currentAudio.currentTime : 0);
      const rawCurrent = Math.min(this.totalDuration, this.elapsedBefore + currentClipTime);
      const current = Math.max(this.lastReportedCurrent || 0, rawCurrent);
      this.lastReportedCurrent = current;

      const langProgress = {};
      if (this.langMeta) {
        for (const lang of Object.keys(this.langMeta)) {
          const meta = this.langMeta[lang];
          if (this.currentIndex > meta.endIdx) {
            langProgress[lang] = 1.0;
          } else if (this.currentIndex < meta.startIdx) {
            langProgress[lang] = 0.0;
          } else {
            let elapsedInLang = 0;
            for (let k = meta.startIdx; k < this.currentIndex; k++) {
              if (this.sequence[k]?.lang === lang) {
                elapsedInLang += (this.durations[k] || 0.8);
              }
            }
            if (this.sequence[this.currentIndex]?.lang === lang) {
              elapsedInLang += currentClipTime;
            }
            const totalInLang = meta.total || 1;
            langProgress[lang] = Math.min(1.0, Math.max(0.0, elapsedInLang / totalInLang));
          }
        }
      }

      this.onProgress({
        current,
        total: this.totalDuration || 10,
        index: this.currentIndex,
        file: src,
        activeLang,
        langProgress,
        clipTime: currentClipTime,
      });

      this.animId = requestAnimationFrame(update);
    };

    this.animId = requestAnimationFrame(update);
  }

  stop() {
    // Invalidate running session immediately
    this.sessionId++;
    this.isPlaying = false;
    this.isPaused = false;
    this.pauseRemainingMs = 0;
    this.lastReportedCurrent = 0;
    this.langMeta = null;

    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }

    if (this.pauseTimeout) {
      clearTimeout(this.pauseTimeout);
      this.pauseTimeout = null;
    }

    if (this.currentAudio) {
      try {
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {
        // ignore
      }
      this.currentAudio = null;
    }

    if (this.ambienceAudio) {
      try {
        const amb = this.ambienceAudio;
        amb.pause();
        amb.currentTime = 0;
      } catch (e) {
        // ignore
      }
      this.ambienceAudio = null;
    }
  }
}

const DECODED_BUFFER_CACHE = new Map();
let sharedMobileAudioCtx = null;

function getMobileAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedMobileAudioCtx) {
    sharedMobileAudioCtx = new AudioCtx();
  }
  return sharedMobileAudioCtx;
}

/**
 * Pure Gapless WebAudio Player for mobile phones:
 * Stitches speech clips into a single continuous AudioBuffer on AudioContext so
 * Android/iOS Chrome NEVER pops up media download controls or notification bars,
 * plays with zero inter-clip clicks/gaps, and drives a true 60fps hardware clock.
 */
export class WebAudioAnnouncementPlayer {
  constructor({ onProgress, onEnded, onError, onAutoplayBlocked } = {}) {
    this.onProgress = onProgress || (() => {});
    this.onEnded = onEnded || (() => {});
    this.onError = onError || (() => {});
    this.onAutoplayBlocked = onAutoplayBlocked || null;
    this.isPlaying = false;
    this.isPaused = false;
    this.totalDuration = 0;
    this.pausedOffset = 0;
    this.startedAtCtxTime = 0;
    this.combinedBuffer = null;
    this.ambienceBuffer = null;
    this.withAmbience = false;
    this.contentStartSec = 0;
    this.contentEndSec = 0;
    this.sourceNode = null;
    this.ambienceNode = null;
    this.ambienceGain = null;
    this.masterGain = null;
    this.isMuted = false;
    this.manualSourceStop = false;
    this.animId = null;
    this.sessionId = 0;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    try {
      const ctx = getMobileAudioContext();
      if (!this.isMuted) {
        this.unlock();
      }
      if (ctx && this.masterGain) {
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 1, ctx.currentTime);
      }
    } catch (e) {}
  }

  unlock() {
    try {
      const ctx = getMobileAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
  }

  async _decodeClip(ctx, url) {
    if (DECODED_BUFFER_CACHE.has(url)) {
      return DECODED_BUFFER_CACHE.get(url);
    }
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arr);
    DECODED_BUFFER_CACHE.set(url, decoded);
    return decoded;
  }

  async play({
    sequence,
    withChime = true,
    withAmbience = true,
    withChirp = true,
    withOpeningChirp = withChirp,
    withClosingChirp = withChirp,
    muted,
  }) {
    this.stop();
    const currentSessionId = ++this.sessionId;
    this.isPlaying = true;
    this.isPaused = false;
    this.pausedOffset = 0;
    if (typeof muted === 'boolean') {
      this.isMuted = muted;
    }
    this.withAmbience = Boolean(withAmbience);
    this.contentStartSec = 0;
    this.contentEndSec = 0;

    const ctx = getMobileAudioContext();
    if (!ctx) {
      this.isPlaying = false;
      this.onError(new Error('WebAudio unavailable'));
      return;
    }

    if (ctx.state === 'suspended') {
      try {
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 120)),
        ]);
      } catch (e) {}
    }

    // Normalize caller sequence (strip redundant chirps so protocol order is always exact)
    const contentSeq = (sequence || [])
      .filter((item) => {
        if (item && typeof item === 'object' && typeof item.pauseMs === 'number') return true;
        const src = typeof item === 'string' ? item : (item?.src || '');
        if (!src || src.includes('mic_chirp') || src.includes('railway_chime')) return false;
        return true;
      })
      .map((item) =>
        item && typeof item === 'object' && typeof item.pauseMs === 'number'
          ? { pauseMs: item.pauseMs, role: 'content' }
          : { src: typeof item === 'string' ? item : item.src, role: 'content' }
      );

    const orderedPlan = [];
    if (withChime) {
      orderedPlan.push({ src: '/audio_assets/railway_chime.mp3', role: 'protocol' });
    }
    if (withOpeningChirp) {
      orderedPlan.push({ src: '/audio_assets/mic_chirp.mp3', role: 'protocol' });
    }
    orderedPlan.push(...contentSeq);
    if (withClosingChirp) {
      orderedPlan.push({ src: '/audio_assets/mic_chirp.mp3', role: 'protocol' });
    }

    try {
      const ambiencePromise = withAmbience
        ? this._decodeClip(ctx, '/audio_assets/station_ambience.mp3').catch(() => null)
        : Promise.resolve(null);

      const foregroundPromise = Promise.all(
        orderedPlan.map(async (item) => {
          if (typeof item.pauseMs === 'number') {
            return { pauseSec: item.pauseMs / 1000, role: item.role };
          }
          try {
            const buf = await this._decodeClip(ctx, item.src);
            return buf ? { buffer: buf, role: item.role } : null;
          } catch (e) {
            return null;
          }
        })
      );

      const [ambBuf, decodedSegments] = await Promise.all([ambiencePromise, foregroundPromise]);

      if (!this.isPlaying || this.sessionId !== currentSessionId) return;

      const validSegments = decodedSegments.filter(Boolean);
      if (validSegments.length === 0) {
        this.stop();
        this.onEnded();
        return;
      }

      const sampleRate = ctx.sampleRate || 44100;
      let maxChannels = 1;
      let totalSamples = 0;

      for (const seg of validSegments) {
        if (seg.buffer) {
          maxChannels = Math.max(maxChannels, Math.min(2, seg.buffer.numberOfChannels));
          totalSamples += seg.buffer.length;
        } else if (seg.pauseSec) {
          totalSamples += Math.round(seg.pauseSec * sampleRate);
        }
      }

      if (totalSamples <= 0) {
        this.stop();
        this.onEnded();
        return;
      }

      const combined = ctx.createBuffer(maxChannels, totalSamples, sampleRate);
      let cursor = 0;
      let contentStartSample = null;
      let contentEndSample = null;

      for (const seg of validSegments) {
        const segStart = cursor;
        if (seg.buffer) {
          const buf = seg.buffer;
          for (let ch = 0; ch < maxChannels; ch++) {
            const targetData = combined.getChannelData(ch);
            const srcChannel = buf.getChannelData(Math.min(ch, buf.numberOfChannels - 1));
            targetData.set(srcChannel, cursor);
          }
          cursor += buf.length;
        } else if (seg.pauseSec) {
          cursor += Math.round(seg.pauseSec * sampleRate);
        }

        if (seg.role === 'content') {
          if (contentStartSample === null) contentStartSample = segStart;
          contentEndSample = cursor;
        }
      }

      this.ambienceBuffer = ambBuf || null;
      this.combinedBuffer = combined;
      this.totalDuration = combined.duration;
      this.contentStartSec = contentStartSample !== null ? contentStartSample / sampleRate : 0;
      this.contentEndSec = contentEndSample !== null ? contentEndSample / sampleRate : this.totalDuration;

      this.onProgress({
        current: 0,
        total: this.totalDuration,
        adClipActive: this.contentStartSec <= 0,
        clipTime: 0,
      });

      this._startFromOffset(0, currentSessionId);
    } catch (err) {
      if (!this.isPlaying || this.sessionId !== currentSessionId) return;
      this.stop();
      this.onError(err);
    }
  }

  _startFromOffset(offsetSec, currentSessionId) {
    const ctx = getMobileAudioContext();
    if (!ctx || !this.combinedBuffer || !this.isPlaying || this.sessionId !== currentSessionId) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (ctx.state === 'suspended' && !this.isMuted && this.onAutoplayBlocked) {
      this.pausedOffset = Math.min(Math.max(0, offsetSec), Math.max(0, this.totalDuration - 0.01));
      this.isPaused = true;
      this.onProgress({
        current: this.pausedOffset,
        total: this.totalDuration,
        adClipActive: false,
        clipTime: 0,
      });
      this.onAutoplayBlocked(new Error('AudioContext suspended'));
      return;
    }

    this._stopSourceOnly();

    const master = ctx.createGain();
    master.gain.setValueAtTime(this.isMuted ? 0 : 1, ctx.currentTime);
    master.connect(ctx.destination);
    this.masterGain = master;

    const safeOffset = Math.min(Math.max(0, offsetSec), Math.max(0, this.totalDuration - 0.01));
    const source = ctx.createBufferSource();
    source.buffer = this.combinedBuffer;
    source.connect(master);
    this.manualSourceStop = false;
    this.sourceNode = source;
    this.startedAtCtxTime = ctx.currentTime - safeOffset;

    // Continuous authentic station background ambience loop mixed smoothly
    if (this.withAmbience && this.ambienceBuffer) {
      try {
        const amb = ctx.createBufferSource();
        amb.buffer = this.ambienceBuffer;
        amb.loop = true;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.28, ctx.currentTime);
        amb.connect(gain);
        gain.connect(master);
        const ambOffset = safeOffset % Math.max(0.1, this.ambienceBuffer.duration);
        amb.start(0, ambOffset);
        this.ambienceNode = amb;
        this.ambienceGain = gain;
      } catch (e) {}
    }

    source.onended = () => {
      if (this.manualSourceStop || !this.isPlaying || this.isPaused || this.sessionId !== currentSessionId) {
        return;
      }
      this.onProgress({
        current: this.totalDuration,
        total: this.totalDuration,
        adClipActive: false,
        clipTime: Math.max(0, this.contentEndSec - this.contentStartSec),
      });
      this.stop();
      this.onEnded();
    };

    source.start(0, safeOffset);
    this._startProgressLoop(currentSessionId);
  }

  _startProgressLoop(currentSessionId) {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    const ctx = getMobileAudioContext();
    const tick = () => {
      if (!this.isPlaying || this.isPaused || this.sessionId !== currentSessionId || !ctx) return;
      const elapsed = Math.min(this.totalDuration, Math.max(0, ctx.currentTime - this.startedAtCtxTime));
      const adClipActive = elapsed >= this.contentStartSec && elapsed < this.contentEndSec;
      const clipTime = Math.max(0, elapsed - this.contentStartSec);
      this.onProgress({
        current: elapsed,
        total: this.totalDuration,
        adClipActive,
        clipTime,
      });
      this.animId = requestAnimationFrame(tick);
    };
    this.animId = requestAnimationFrame(tick);
  }

  _stopSourceOnly() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.sourceNode) {
      this.manualSourceStop = true;
      try {
        this.sourceNode.onended = null;
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch (e) {}
      this.sourceNode = null;
    }
    if (this.ambienceNode) {
      try {
        this.ambienceNode.stop();
        this.ambienceNode.disconnect();
      } catch (e) {}
      this.ambienceNode = null;
    }
    if (this.ambienceGain) {
      try {
        this.ambienceGain.disconnect();
      } catch (e) {}
      this.ambienceGain = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch (e) {}
      this.masterGain = null;
    }
  }

  pause() {
    if (!this.isPlaying || this.isPaused) return;
    const ctx = getMobileAudioContext();
    if (ctx) {
      this.pausedOffset = Math.min(this.totalDuration, Math.max(0, ctx.currentTime - this.startedAtCtxTime));
    }
    this.isPaused = true;
    this._stopSourceOnly();
  }

  resume() {
    if (!this.isPlaying || !this.isPaused) return;
    this.isPaused = false;
    this._startFromOffset(this.pausedOffset, this.sessionId);
  }

  stop() {
    this.sessionId++;
    this.isPlaying = false;
    this.isPaused = false;
    this.pausedOffset = 0;
    this.combinedBuffer = null;
    this.ambienceBuffer = null;
    this.withAmbience = false;
    this._stopSourceOnly();
  }
}
