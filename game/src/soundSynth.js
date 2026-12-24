// soundSynth.js — all audio is synthesised with WebAudio: a gentle
// pentatonic lute loop that follows the district you are in, plus sword,
// pickup, lantern, splash and boss sounds. No audio files, no network.

let audioContext = null;
let masterGain = null;
let muted = false;
let musicTimer = null;
let chordStep = 0;

// District moods: root note (Hz) and tempo for the lute pattern.
const DISTRICT_MOODS = {
  village: { root: 262, tempo: 460 },
  pinewood: { root: 220, tempo: 560 },
  snowpeak: { root: 294, tempo: 640 },
  dunes: { root: 247, tempo: 520 },
  ruins: { root: 196, tempo: 600 },
  beacon: { root: 262, tempo: 480 },
  lake: { root: 233, tempo: 580 },
};
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const PATTERN = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 3, 2];

export function startAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return;
  }
  const ContextClass = window.AudioContext || window.webkitAudioContext;
  if (!ContextClass) return;
  audioContext = new ContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioContext.destination);
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
  return muted;
}

function pluck(frequency, seconds, volume, type = 'triangle') {
  if (!audioContext || muted) return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(now);
  oscillator.stop(now + seconds + 0.05);
}

function noiseBurst(seconds, volume, filterFrequency) {
  if (!audioContext || muted) return;
  const now = audioContext.currentTime;
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * seconds, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFrequency;
  const gain = audioContext.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(now);
}

// The lute loop: call once; it re-reads the district mood each bar.
export function startMusic(getDistrictId) {
  if (musicTimer) return;
  const playStep = () => {
    const mood = DISTRICT_MOODS[getDistrictId()] || DISTRICT_MOODS.village;
    if (audioContext && !muted) {
      const degree = PATTERN[chordStep % PATTERN.length];
      const semitones = SCALE[degree % SCALE.length];
      pluck(mood.root * Math.pow(2, semitones / 12), 0.9, 0.11);
      if (chordStep % 8 === 0) pluck(mood.root / 2, 2.4, 0.09, 'sine');
      if (chordStep % 16 === 8) pluck(mood.root * 1.5, 1.8, 0.05, 'sine');
    }
    chordStep++;
    musicTimer = setTimeout(playStep, mood.tempo);
  };
  playStep();
}

export const soundEffects = {
  swordSwing() { noiseBurst(0.16, 0.16, 2400); },
  swordHit() { noiseBurst(0.12, 0.22, 900); pluck(180, 0.18, 0.12, 'square'); },
  wispScatter() { pluck(880, 0.5, 0.12); setTimeout(() => pluck(1320, 0.6, 0.1), 70); },
  hurt() { pluck(140, 0.3, 0.18, 'sawtooth'); },
  pickupShard() { pluck(1046, 0.6, 0.13); setTimeout(() => pluck(1568, 0.8, 0.11), 90); },
  pickupCoin() { pluck(1318, 0.35, 0.1); },
  lanternLit() { pluck(659, 0.9, 0.13); setTimeout(() => pluck(988, 1.1, 0.11), 110); },
  questAdvance() { [523, 659, 784].forEach((f, i) => setTimeout(() => pluck(f, 1.0, 0.13), i * 130)); },
  mountHorse() { noiseBurst(0.2, 0.1, 500); pluck(392, 0.4, 0.09); },
  splash() { noiseBurst(0.35, 0.12, 700); },
  bossSlam() { noiseBurst(0.5, 0.3, 140); pluck(65, 0.7, 0.22, 'sine'); },
  chestOpen() { [784, 988, 1175].forEach((f, i) => setTimeout(() => pluck(f, 0.8, 0.11), i * 100)); },
  beaconLit() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => pluck(f, 1.6, 0.13), i * 170)); },
};
