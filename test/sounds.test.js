'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { SOUND_LEVEL_OPTIONS } = require('../src/main/store');

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

// Records what the player asks Web Audio to do.
function fakeContext(state = 'running') {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const context = {
    state,
    sampleRate: 100,
    currentTime: 0,
    destination: {},
    started: 0,
    resumed: 0,
    createGain: () => ({ gain: param(), connect() {} }),
    createBiquadFilter: () => ({ frequency: param(), Q: param(), connect() {} }),
    createBuffer: (_channels, length) => ({ getChannelData: () => new Float32Array(length) }),
    createBufferSource: () => ({ connect() {}, start() { context.started += 1; }, stop() {} }),
    createOscillator: () => ({ frequency: param(), connect() {}, start() { context.started += 1; }, stop() {} }),
    async resume() { context.resumed += 1; context.state = 'running'; },
    async suspend() { context.state = 'suspended'; }
  };
  return context;
}

async function makePlayer(options = {}) {
  const module = await import('../src/renderer/sounds.mjs');
  const context = options.context || fakeContext();
  const clock = { time: 0 };
  let created = 0;
  const player = module.createSoundPlayer({
    getLevel: options.getLevel || (() => 'normal'),
    createContext: options.createContext || (() => { created += 1; return context; }),
    now: () => clock.time
  });
  return { ...module, player, context, clock, created: () => created };
}

test('the saved sound levels match the levels the player knows', async () => {
  const { SOUND_LEVELS } = await makePlayer();
  assert.deepEqual(Object.keys(SOUND_LEVELS), SOUND_LEVEL_OPTIONS);
  assert.equal(SOUND_LEVELS.off, 0);
  assert.ok(SOUND_LEVELS.quiet < SOUND_LEVELS.normal && SOUND_LEVELS.normal < SOUND_LEVELS.loud);
});

test('every sound is short and has valid envelopes', async () => {
  const { SOUNDS, soundDuration } = await makePlayer();
  for (const [name, sound] of Object.entries(SOUNDS)) {
    assert.ok(Number.isInteger(sound.rank), `${name} needs a rank`);
    assert.ok(soundDuration(name) > 0 && soundDuration(name) <= 1000, `${name} should last under a second`);
    for (const voice of sound.voices) {
      assert.ok(voice.noise || voice.tone, `${name} has a voice with no source`);
      assert.ok((voice.attack || 0.003) < voice.dur, `${name} attack is longer than the voice`);
      assert.ok(voice.gain > 0 && voice.gain < 0.5, `${name} gain is out of range`);
      assert.ok(voice.freq.every((value) => value > 0), `${name} cannot sweep to zero`);
    }
  }
  assert.equal(soundDuration('missing'), 0);
});

test('sound effects stay silent when off and never open the audio device', async () => {
  const { player, context, created } = await makePlayer({ getLevel: () => 'off' });
  assert.equal(player.playNow('done'), 0);
  player.play('tap');
  await wait(30);
  assert.equal(created(), 0);
  assert.equal(context.started, 0);
});

test('one gesture plays only its most important sound', async () => {
  const { player, context, SOUNDS } = await makePlayer();
  player.play('tap');
  player.play('stamp');
  player.play('close');
  await wait(40);
  assert.equal(context.started, SOUNDS.stamp.voices.length);
});

test('a burst of the same sound is limited, and unknown sounds are ignored', async () => {
  const { player, clock, SOUNDS, soundDuration } = await makePlayer();
  assert.equal(player.playNow('done'), soundDuration('done'));
  clock.time = SOUNDS.done.gap - 1;
  assert.equal(player.playNow('done'), 0);
  clock.time = SOUNDS.done.gap;
  assert.equal(player.playNow('done'), soundDuration('done'));
  assert.equal(player.playNow('missing'), 0);
  player.play(undefined);
});

test('a suspended audio device is resumed, and a missing one is not an error', async () => {
  const suspended = await makePlayer({ context: fakeContext('suspended') });
  suspended.player.playNow('tap');
  await wait(5);
  assert.equal(suspended.context.resumed, 1);
  assert.equal(suspended.context.started, suspended.SOUNDS.tap.voices.length);

  let attempts = 0;
  const missing = await makePlayer({ createContext: () => { attempts += 1; throw new Error('No audio device'); } });
  assert.equal(missing.player.playNow('tap'), 0);
  assert.equal(missing.player.playNow('page'), 0);
  assert.equal(attempts, 1);
});
