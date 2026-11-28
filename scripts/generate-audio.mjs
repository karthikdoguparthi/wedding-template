// Generates a soft, warm, copyright-free Raga Bhupali (C4-D4-E4-G4-A4-C5)
// Indian tanpura drone + gentle bansuri-like flute melody WAV loop (~24 seconds).
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 22050;
const DURATION_SEC = 24;
const NUM_SAMPLES = SAMPLE_RATE * DURATION_SEC;

const outDir = path.resolve('public/audio');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'wedding-ambience.wav');

// Frequencies in Hz (Sa = C3/C4, Pa = G3, etc.)
const SA_LOW = 130.81;
const PA_LOW = 196.00;
const SA_MID = 261.63;
const RE = 293.66;
const GA = 329.63;
const PA = 392.00;
const DHA = 440.00;
const SA_HIGH = 523.25;

// Gentle bansuri phrase schedule: [startSec, durationSec, freq]
const melody = [
  [1.0, 2.6, GA],
  [3.8, 2.2, RE],
  [6.2, 3.0, SA_MID],
  [9.8, 2.4, PA],
  [12.4, 2.4, DHA],
  [15.0, 3.2, SA_HIGH],
  [18.6, 2.2, DHA],
  [21.0, 2.5, PA],
];

const buffer = new Float32Array(NUM_SAMPLES);

for (let i = 0; i < NUM_SAMPLES; i++) {
  const t = i / SAMPLE_RATE;

  // Soft tanpura-style harmonic drone with slow breathing LFO
  const lfo = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.12 * t);
  const drone =
    0.16 * Math.sin(2 * Math.PI * SA_LOW * t) +
    0.09 * Math.sin(2 * Math.PI * PA_LOW * t) +
    0.05 * Math.sin(2 * Math.PI * SA_MID * t) +
    0.025 * Math.sin(2 * Math.PI * (SA_LOW * 3) * t);

  let flute = 0;
  for (const [start, dur, freq] of melody) {
    if (t >= start && t <= start + dur) {
      const local = t - start;
      const attack = Math.min(1, local / 0.45);
      const release = Math.min(1, (dur - local) / 0.6);
      const env = Math.sin((attack * Math.PI) / 2) * Math.sin((release * Math.PI) / 2);
      // Subtle vibrato like a bansuri
      const vib = 1 + 0.0035 * Math.sin(2 * Math.PI * 4.5 * local);
      const f = freq * vib;
      flute +=
        env *
        (0.22 * Math.sin(2 * Math.PI * f * t) +
          0.04 * Math.sin(2 * Math.PI * f * 2 * t));
    }
  }

  // Smooth loop crossfade at edges (0.8s)
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, (DURATION_SEC - t) / 0.8);
  const edgeEnv = fadeIn * fadeOut;

  buffer[i] = (drone * lfo + flute) * edgeEnv * 0.65;
}

// Encode 16-bit PCM WAV
const wavBuffer = Buffer.alloc(44 + NUM_SAMPLES * 2);
wavBuffer.write('RIFF', 0);
wavBuffer.writeUInt32LE(36 + NUM_SAMPLES * 2, 4);
wavBuffer.write('WAVE', 8);
wavBuffer.write('fmt ', 12);
wavBuffer.writeUInt32LE(16, 16); // PCM chunk size
wavBuffer.writeUInt16LE(1, 20);  // PCM format
wavBuffer.writeUInt16LE(1, 22);  // Mono
wavBuffer.writeUInt32LE(SAMPLE_RATE, 24);
wavBuffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
wavBuffer.writeUInt16LE(2, 32);
wavBuffer.writeUInt16LE(16, 34);
wavBuffer.write('data', 36);
wavBuffer.writeUInt32LE(NUM_SAMPLES * 2, 40);

for (let i = 0; i < NUM_SAMPLES; i++) {
  const s = Math.max(-1, Math.min(1, buffer[i]));
  wavBuffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
}

fs.writeFileSync(outPath, wavBuffer);
console.log(`Generated ${outPath} (${(wavBuffer.length / 1024).toFixed(1)} KB)`);

