// Pen-and-paper sound effects, synthesized with Web Audio so nothing is bundled or downloaded.
// Each sound is a short list of voices. A noise voice is filtered hiss (paper, nib, crumple);
// a tone voice is an oscillator (knock, stamp, bell). Times are in seconds.

export const SOUND_LEVELS = { off: 0, quiet: 0.3, normal: 0.65, loud: 1.2 };

export const SOUNDS = {
  // nib tapping the desk: plain button presses
  tap: { rank: 0, voices: [
    { noise: 'bandpass', freq: [2600, 1700], q: 1.2, dur: 0.035, gain: 0.2 },
    { tone: 'sine', freq: [310, 180], dur: 0.05, gain: 0.09 }
  ] },
  // moving through the command palette
  tick: { rank: 0, gap: 45, voices: [
    { noise: 'bandpass', freq: [3600, 3000], q: 3, dur: 0.022, gain: 0.32 }
  ] },
  // a sheet sliding away or onto the desk
  close: { rank: 1, voices: [
    { noise: 'bandpass', freq: [1900, 600], q: 0.8, dur: 0.15, attack: 0.03, gain: 0.27 }
  ] },
  open: { rank: 2, voices: [
    { noise: 'bandpass', freq: [650, 2200], q: 0.8, dur: 0.17, attack: 0.06, gain: 0.32 }
  ] },
  // a two-stroke pencil tick: check boxes, choices, dropdowns
  pick: { rank: 2, voices: [
    { noise: 'bandpass', freq: [3000, 4200], q: 2.2, dur: 0.045, gain: 0.34 },
    { noise: 'bandpass', freq: [4300, 2900], q: 2.2, at: 0.05, dur: 0.08, attack: 0.01, gain: 0.34 }
  ] },
  // turning a page: moving to another tool
  page: { rank: 3, voices: [
    { noise: 'bandpass', freq: [800, 3000], q: 0.7, dur: 0.2, attack: 0.06, gain: 0.3 },
    { noise: 'highpass', freq: [3800, 3000], q: 0.5, at: 0.12, dur: 0.1, attack: 0.02, gain: 0.1 }
  ] },
  // crumpling a slip of paper: removing files or jobs
  remove: { rank: 3, voices: [
    { noise: 'bandpass', freq: [2600, 1500], q: 1, dur: 0.05, gain: 0.32 },
    { noise: 'bandpass', freq: [1700, 2900], q: 1.3, at: 0.045, dur: 0.045, gain: 0.27 },
    { noise: 'bandpass', freq: [3100, 1300], q: 1, at: 0.1, dur: 0.09, gain: 0.25 }
  ] },
  // a sheet landing on the pile: files added
  drop: { rank: 4, voices: [
    { tone: 'sine', freq: [190, 88], dur: 0.12, gain: 0.26 },
    { noise: 'lowpass', freq: [1500, 420], q: 0.6, dur: 0.1, gain: 0.2 }
  ] },
  // one small bell: something saved, copied, or loaded
  success: { rank: 5, gap: 150, voices: [
    { tone: 'sine', freq: [783.99, 783.99], dur: 0.36, gain: 0.12 },
    { tone: 'sine', freq: [2351.97, 2351.97], dur: 0.12, gain: 0.02 }
  ] },
  // a rubber stamp: jobs queued
  stamp: { rank: 6, voices: [
    { tone: 'sine', freq: [155, 58], dur: 0.16, gain: 0.36 },
    { noise: 'lowpass', freq: [1000, 280], q: 0.7, dur: 0.07, gain: 0.26 },
    { noise: 'bandpass', freq: [2400, 1800], q: 1.5, at: 0.11, dur: 0.04, gain: 0.07 }
  ] },
  // stamp, then two rising bells: a job finished
  done: { rank: 7, gap: 450, voices: [
    { tone: 'sine', freq: [150, 70], dur: 0.1, gain: 0.18 },
    { tone: 'sine', freq: [659.25, 659.25], at: 0.03, dur: 0.5, gain: 0.13 },
    { tone: 'sine', freq: [987.77, 987.77], at: 0.15, dur: 0.75, gain: 0.13 },
    { tone: 'sine', freq: [2963.3, 2963.3], at: 0.15, dur: 0.2, gain: 0.018 }
  ] },
  // two low knocks: something needs attention
  error: { rank: 8, gap: 250, voices: [
    { tone: 'triangle', freq: [207.65, 196], dur: 0.14, gain: 0.2 },
    { tone: 'triangle', freq: [155.56, 146.83], at: 0.14, dur: 0.26, gain: 0.22 }
  ] },
  // dictation starting and stopping
  record: { rank: 9, voices: [
    { tone: 'sine', freq: [587.33, 587.33], dur: 0.1, gain: 0.14 },
    { tone: 'sine', freq: [880, 880], at: 0.09, dur: 0.14, gain: 0.14 }
  ] },
  stop: { rank: 9, voices: [
    { tone: 'sine', freq: [880, 880], dur: 0.1, gain: 0.14 },
    { tone: 'sine', freq: [587.33, 587.33], at: 0.09, dur: 0.18, gain: 0.14 }
  ] }
};

const SETTLE_MS = 12;      // requests this close together come from one gesture
const IDLE_MS = 4000;      // then the audio device is released
const DEFAULT_GAP_MS = 60; // the same sound never repeats faster than this
const LEAD_SECONDS = 0.005;
const SILENT = 0.0001;

export function soundDuration(name) {
  const sound = SOUNDS[name];
  if (!sound) return 0;
  return Math.round(Math.max(...sound.voices.map((voice) => (voice.at || 0) + voice.dur)) * 1000);
}

export function scheduleSound(context, destination, noiseBuffer, name, level, startAt, pitch = 1) {
  for (const voice of SOUNDS[name].voices) {
    const start = startAt + (voice.at || 0);
    const end = start + voice.dur;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(SILENT, start);
    envelope.gain.linearRampToValueAtTime(voice.gain * level, start + (voice.attack || 0.003));
    envelope.gain.exponentialRampToValueAtTime(SILENT, end);
    envelope.connect(destination);

    let source;
    let swept;
    if (voice.noise) {
      source = context.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = voice.noise;
      filter.Q.value = voice.q;
      swept = filter.frequency;
      source.connect(filter);
      filter.connect(envelope);
      source.start(start, Math.random() * 0.8);
    } else {
      source = context.createOscillator();
      source.type = voice.tone;
      swept = source.frequency;
      source.connect(envelope);
      source.start(start);
    }
    // Only paper and wood drift in pitch; the bells stay in tune.
    const drift = voice.freq[0] === voice.freq[1] ? 1 : pitch;
    swept.setValueAtTime(voice.freq[0] * drift, start);
    swept.exponentialRampToValueAtTime(voice.freq[1] * drift, end);
    source.stop(end + 0.02);
  }
}

export function createNoiseBuffer(context) {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return buffer;
}

export function createSoundPlayer({
  getLevel,
  createContext = () => new AudioContext({ latencyHint: 'interactive' }),
  now = () => performance.now()
}) {
  let context = null;
  let noiseBuffer = null;
  let unavailable = false;
  let pending = null;
  let idleTimer = null;
  const lastPlayed = new Map();

  function level() {
    return SOUND_LEVELS[getLevel()] || 0;
  }

  // Suspending releases the audio device, so an idle app does not keep Windows awake.
  function releaseWhenIdle(durationMs) {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      Promise.resolve(context.suspend()).catch(() => {});
    }, durationMs + IDLE_MS);
    idleTimer.unref?.();
  }

  // Plays at once and returns the length in ms, or 0 when nothing was played.
  function playNow(name) {
    const volume = level();
    if (!SOUNDS[name] || !volume || unavailable) return 0;
    const time = now();
    if (time - (lastPlayed.get(name) ?? -Infinity) < (SOUNDS[name].gap || DEFAULT_GAP_MS)) return 0;
    lastPlayed.set(name, time);
    try {
      if (!context) {
        context = createContext();
        noiseBuffer = createNoiseBuffer(context);
      }
      const pitch = 0.95 + Math.random() * 0.1;
      const schedule = () => scheduleSound(context, context.destination, noiseBuffer, name, volume, context.currentTime + LEAD_SECONDS, pitch);
      if (context.state === 'suspended') Promise.resolve(context.resume()).then(schedule).catch(() => {});
      else schedule();
    } catch {
      // No usable audio device: the app works the same without sound.
      unavailable = true;
      return 0;
    }
    const duration = soundDuration(name);
    releaseWhenIdle(duration);
    return duration;
  }

  // One gesture can ask for several sounds (a tap, a drawer closing, a page turning).
  // Only the most important one is played.
  function play(name) {
    if (!SOUNDS[name] || !level()) return;
    if (pending) {
      if (SOUNDS[name].rank > SOUNDS[pending].rank) pending = name;
      return;
    }
    pending = name;
    setTimeout(() => {
      const next = pending;
      pending = null;
      playNow(next);
    }, SETTLE_MS);
  }

  return { play, playNow };
}
