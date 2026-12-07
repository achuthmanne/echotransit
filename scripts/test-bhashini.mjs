import fs from 'node:fs';
import path from 'node:path';
import { MPEGDecoder } from 'mpg123-decoder';
import { loadLocalEnvFiles, runBhashiniAsrAndTranslate } from '../server/echoTransitRelay.js';

function resampleLinear(samples, fromRate, toRate) {
  if (fromRate === toRate) return samples;
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const srcIdx = i * ratio;
    const idx0 = Math.floor(srcIdx);
    const idx1 = Math.min(samples.length - 1, idx0 + 1);
    const frac = srcIdx - idx0;
    out[i] = samples[idx0] * (1 - frac) + samples[idx1] * frac;
  }
  return out;
}

function encodeMonoWav16k(floatSamples, sampleRate = 16000) {
  const numSamples = floatSamples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34); // 16-bit
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, floatSamples[i]));
    buf.writeInt16LE(clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767), 44 + i * 2);
  }
  return buf;
}

async function fileToWav16kBase64(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const rawBuf = fs.readFileSync(filePath);
  if (ext === '.wav') {
    return rawBuf.toString('base64');
  }
  const decoder = new MPEGDecoder();
  await decoder.ready;
  try {
    const decoded = decoder.decode(new Uint8Array(rawBuf));
    const left = decoded.channelData[0] || new Float32Array(0);
    const right = decoded.channelData[1] || null;
    const mono = new Float32Array(left.length);
    if (right) {
      for (let i = 0; i < left.length; i++) {
        mono[i] = (left[i] + right[i]) * 0.5;
      }
    } else {
      mono.set(left);
    }
    const resampled = resampleLinear(mono, decoded.sampleRate, 16000);
    // Keep up to first 25 seconds so test payload stays fast and compact
    const maxSamples = 16000 * 25;
    const sliced = resampled.length > maxSamples ? resampled.slice(0, maxSamples) : resampled;
    return encodeMonoWav16k(sliced, 16000).toString('base64');
  } finally {
    decoder.free();
  }
}

async function main() {
  loadLocalEnvFiles();
  const audioFile = process.argv[2] || 'public/audio/announcement-telugu.mp3';
  const sourceLanguage = process.argv[3] || 'te';

  if (!fs.existsSync(audioFile)) {
    throw new Error(`Audio file not found: ${audioFile}`);
  }

  console.log(`Converting ${audioFile} to 16kHz Mono WAV...`);
  const audioBase64 = await fileToWav16kBase64(audioFile);
  console.log(`WAV payload ready (${(audioBase64.length / 1024).toFixed(1)} KB base64). Calling BHASHINI (${sourceLanguage})...`);

  const result = await runBhashiniAsrAndTranslate({
    audioBase64,
    sourceLanguage,
    targetLanguages: ['en', 'hi', 'te', 'ta', 'ml'],
    audioFormat: 'wav',
    samplingRate: 16000,
  });

  console.log('BHASHINI_TEST_SUCCESS', JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error('BHASHINI_TEST_ERROR:', err?.message || err);
  process.exitCode = 1;
});
