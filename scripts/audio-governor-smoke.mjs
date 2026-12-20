import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const slice = readFileSync(new URL("../slice.js", import.meta.url), "utf8");
const audioStart = slice.indexOf("  const Audio = (() => {");
const audioEnd = slice.indexOf("\n  // ---------- 手続き的曼荼羅", audioStart);
assert.ok(audioStart >= 0 && audioEnd > audioStart, "production Audio IIFE must be extractable");
const audioSource = slice.slice(audioStart, audioEnd).replace(/^  /gm, "");

class FakeParam {
  constructor(value = 0) { this.value = value; }
  setTargetAtTime(value) { assert.ok(Number.isFinite(value)); this.value = value; }
  setValueAtTime(value) { assert.ok(Number.isFinite(value)); this.value = value; }
  linearRampToValueAtTime(value) { this.setValueAtTime(value); }
  exponentialRampToValueAtTime(value) { assert.ok(value > 0); this.setValueAtTime(value); }
  cancelScheduledValues() {}
}

class FakeNode {
  constructor(kind = "node") { this.kind = kind; this.connections = []; }
  connect(target) { this.connections.push(target); return target; }
  disconnect() { this.connections = []; }
}

class FakeGain extends FakeNode {
  constructor() { super("gain"); this.gain = new FakeParam(1); }
}

class FakeOscillator extends FakeNode {
  constructor() {
    super("oscillator");
    this.frequency = new FakeParam();
    this.detune = new FakeParam();
    this.type = "sine";
    this.started = false;
    this.stopped = false;
  }
  start(at) { this.started = true; this.startAt = at; }
  stop(at) { this.stopped = true; this.stopAt = at; }
  addEventListener(event,fn) { if (event==="ended") this.end=fn; }
}

class FakeFilter extends FakeNode {
  constructor() {
    super("filter");
    this.frequency = new FakeParam();
    this.Q = new FakeParam();
    this.type = "lowpass";
  }
}

class FakeCompressor extends FakeNode {
  constructor() {
    super("compressor");
    this.threshold = new FakeParam();
    this.knee = new FakeParam();
    this.ratio = new FakeParam();
    this.attack = new FakeParam();
    this.release = new FakeParam();
  }
}

class FakeConvolver extends FakeNode {
  constructor() { super("convolver"); this.buffer = null; }
}

class FakeBufferSource extends FakeNode {
  constructor() { super("buffer-source"); this.buffer = null; }
  start() { this.started = true; }
  stop() { this.stopped = true; }
}

export function createHarness({ coarse = false, reduced = false, resume = "immediate" } = {}) {
  const contexts = [];
  const timers = new Map();
  let nextTimer = 1;
  const document = { hidden: false };
  const pendingResumes = [];

  class FakeAudioContext {
    constructor() {
      this.sampleRate = 100;
      this.currentTime = 0;
      this.state = "suspended";
      this.destination = new FakeNode("destination");
      this.oscillators = [];
      this.compressors = [];
      this.convolvers = [];
      this.bufferSources = [];
      contexts.push(this);
    }
    createGain() { return new FakeGain(); }
    createDynamicsCompressor() {
      const node = new FakeCompressor();
      this.compressors.push(node);
      return node;
    }
    createBiquadFilter() { return new FakeFilter(); }
    createConvolver() {
      const node = new FakeConvolver();
      this.convolvers.push(node);
      return node;
    }
    createOscillator() {
      const node = new FakeOscillator();
      this.oscillators.push(node);
      return node;
    }
    createBufferSource() { const node = new FakeBufferSource(); this.bufferSources.push(node); return node; }
    createBuffer(channels, length) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return { numberOfChannels: channels, length, getChannelData: (channel) => data[channel] };
    }
    resume() {
      if (resume === "reject") return Promise.reject(new Error("resume rejected"));
      if (resume === "deferred") return new Promise(resolve => pendingResumes.push(() => { this.state = "running"; resolve(); }));
      this.state = "running"; return Promise.resolve();
    }
    suspend() { this.state = "suspended"; return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
  }

  const sandbox = {
    REDUCED: reduced,
    window: {
      AudioContext: FakeAudioContext,
      matchMedia: () => ({ matches: coarse })
    },
    document,
    setInterval: (callback, delay) => {
      const id = nextTimer++;
      timers.set(id, { callback, delay });
      return id;
    },
    clearInterval: (id) => { timers.delete(id); },
    clamp01: (value) => Math.max(0, Math.min(1, Number(value) || 0)),
    console
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(audioSource + "\nglobalThis.__audio = Audio;", sandbox);
  return { audio: sandbox.__audio, contexts, timers, document, pendingResumes };
}

const full = createHarness();
full.audio.start();
assert.equal(full.audio.tier, "full");
assert.equal(full.contexts.length, 1, "start creates one context");
assert.equal(full.contexts[0].oscillators.length, 7, "full creates six drones and one LFO");
assert.equal(full.contexts[0].convolvers[0].buffer.length, 280, "full uses the 2.8 second IR budget");
assert.equal(full.contexts[0].compressors.length, 1, "full creates one master guardrail");
assert.equal(full.contexts[0].compressors[0].threshold.value, -18);
assert.equal(full.timers.size, 1, "full schedules one pulse timer");
full.audio.start();
assert.equal(full.contexts.length, 1, "repeated start does not create a second context");

// E42: a final volume stage preserves compression and applies to every layer.
const fullOutput = full.contexts[0].compressors[0].connections[0];
assert.equal(fullOutput.kind, "gain", "volume follows the existing compressor");
assert.equal(fullOutput.connections[0], full.contexts[0].destination, "no output bypasses final volume");
assert.equal(fullOutput.gain.value, 1, "100% preserves the previous level");
full.audio.setVolume(0.35);
full.audio.update(1, 1, 1);
full.audio.glitchHit(1);
assert.equal(fullOutput.gain.value, 0.35, "depth/glitch changes must not override user volume");
full.audio.setVolume(NaN); full.audio.setVolume(Infinity);
assert.equal(full.audio.volume, 0.35, "invalid volume leaves the last valid level");
full.audio.setVolume(-1);
assert.equal(fullOutput.gain.value, 0, "lower bound is silence");
full.audio.setVolume(2);
assert.equal(fullOutput.gain.value, 1, "volume never boosts beyond the previous level");
full.audio.setVolume(0.2);
full.audio.dispose();
assert.equal(fullOutput.connections.length, 0, "dispose disconnects the volume stage");
full.audio.start();
assert.equal(full.contexts[1].compressors[0].connections[0].gain.value, 0.2, "in-page volume survives audio recreation");
full.audio.dispose();

const quietStart = createHarness();
quietStart.audio.setVolume(0);
assert.equal(quietStart.contexts.length, 0, "setting volume on the cover does not start sound");
quietStart.audio.start();
assert.equal(quietStart.contexts[0].compressors[0].connections[0].gain.value, 0, "zero volume is applied before audio starts");
quietStart.audio.dispose();

const light = createHarness({ coarse: true });
light.audio.start();
assert.equal(light.audio.tier, "light");
assert.equal(light.contexts[0].oscillators.length, 4, "light creates three drones and one LFO");
assert.equal(light.contexts[0].convolvers[0].buffer.length, 80, "light uses the 0.8 second IR budget");
assert.equal(light.timers.size, 1);
light.document.hidden = true;
assert.equal(light.audio.suspendForVisibility(), true);
assert.equal(light.audio.playing, false);
assert.equal(light.audio.suspendedByVisibility, true);
assert.equal(light.contexts[0].state, "suspended");
assert.equal(light.timers.size, 0, "hidden clears the pulse timer");
light.document.hidden = false;
await light.audio.toggle();
assert.equal(light.audio.playing, true, "explicit toggle resumes intent");
assert.equal(light.audio.suspendedByVisibility, false);
assert.equal(light.contexts[0].state, "running");
assert.equal(light.timers.size, 1, "explicit resume restores one timer");
light.audio.dispose();
assert.equal(light.contexts[0].state, "closed");
assert.equal(light.audio.on, false);
assert.equal(light.timers.size, 0);
light.audio.start();
assert.equal(light.contexts.length, 2, "dispose permits a fresh single context");
assert.equal(light.contexts[0].state, "closed", "the previous context stays closed");
assert.equal(light.contexts[1].state, "running");
light.audio.dispose();

const reduced = createHarness({ reduced: true });
reduced.audio.start();
assert.equal(reduced.audio.tier, "static");
assert.equal(reduced.contexts[0].oscillators.length, 0, "static creates no continuous oscillators");
assert.equal(reduced.contexts[0].convolvers.length, 0, "static creates no IR");
assert.equal(reduced.timers.size, 0, "static creates no automatic pulse timer");
reduced.audio.pulseOnce(1);
assert.equal(reduced.contexts[0].oscillators.length, 1, "static keeps the explicit pulse without the old scale accent");
reduced.audio.dispose();

// Ground and underground must share a single context and the same mute/visibility gate.
const courtyard = createHarness();
const engine = courtyard.audio;
engine.setGarden(true);
assert.equal(engine.chime(528), false, "no sound before a gesture");
assert.equal(courtyard.contexts.length, 0);
await engine.start();
const gardenContext = courtyard.contexts[0];
assert.equal(courtyard.timers.size, 0, "no heartbeat above ground");
assert.equal(engine.chime(440), false, "only authored pitches");
for (const hz of [174,285,396,417,528,639,741,852,963]) {
  assert.ok(engine.chime(hz));
  const tone = gardenContext.oscillators.at(-1);
  assert.equal(tone.frequency.value, hz);
  assert.equal(tone.connections[0].connections[0], gardenContext.compressors[0]);
}
const song = [
  { tree: 0, voice: "rain", at: 0 }, { tree: 1, voice: "water", at: .16 },
  { tree: 2, voice: "reply", at: .33 }, { tree: 0, voice: "child", at: 1.92 }
];
assert.ok(engine.forestSong(528, song));
const band = gardenContext.oscillators.slice(-4);
assert.deepEqual(band.map(t => t.frequency.value), [528, 330, 1584, 528]);
assert.ok(band.every(t => t.connections[0].connections[0] === gardenContext.compressors[0]));
engine.setVolume(0);
assert.equal(engine.transientCount, 0);
assert.equal(engine.forestSong(528, song), false);
assert.equal(engine.chime(396), false);
engine.setVolume(.5);
engine.toggle();
assert.equal(engine.chime(528), false);
await engine.toggle();
courtyard.document.hidden = true;
assert.equal(engine.chime(528), false);
assert.equal(engine.forestSong(528, song), false);
courtyard.document.hidden = false;
engine.setGarden(false);
assert.equal(engine.forestSong(528, song), false);
assert.equal(engine.chime(852), false);
assert.equal(courtyard.timers.size, 1, "underground pulse resumes once");
assert.equal(courtyard.contexts.length, 1);
engine.dispose();

// Compare the actual first drop from a canal, including every oscillator
// start. Three hearings must never enter the three-note whale branch.
const single = vm.runInNewContext(slice.match(/    function phrase\(stones\) \{[\s\S]*?\n    \}/)[0] +
  '\nphrase([{tree:0, answer:"water"}])');
const calls = list => list.map(o => [o.type,o.frequency.value,Math.round(o.startAt*1000),Math.round((o.stopAt-o.startAt)*1000)]);
for (const coarse of [false,true]) {
  const h = createHarness({coarse}), a = h.audio, original = a.circuitState, results = [];
  assert.deepEqual(Array.from(a.sampleGaps()),[64,14,-78]);
  assert.equal(h.contexts.length,0,"a preview does not start audio by itself");
  for (const varying of [false,true,true,false]) {
    assert.ok(await a.playSample(single,varying,value=>results.push(value)));
    const ctx = h.contexts.at(-1);
    const expected = (varying ? [624,574,482] : [560,560,560]).flatMap((ms,i) => [
      ["sine",264,25+i*1800,1700],["triangle",132,25+i*1800+ms,1700]
    ]);
    assert.deepEqual(calls(ctx.oscillators),expected);
    assert.ok(ctx.oscillators.every(o=>o.connections[0].connections[0]===ctx.compressors[0]));
    assert.equal(h.timers.size,0);
    assert.equal(a.circuitState,original);
    assert.equal(a.on,false);
    assert.equal(a.transientCount,6);
    ctx.oscillators.at(-1).end();
    assert.equal(a.transientCount,0);
    assert.equal(ctx.state,"closed");
  }
  assert.deepEqual(results,[true,true,true,true]);
  a.setCircuitEnabled(false);
  assert.deepEqual(Array.from(a.sampleGaps()),[0,0,0]);
  assert.equal(await a.playSample(single,true),false);
  a.setVolume(0);
  assert.equal(await a.playSample(single,false),false);
  a.setVolume(.3);
  h.document.hidden=true;
  assert.equal(await a.playSample(single,false),false);
  h.document.hidden=false;
  a.setGarden(true);
  assert.equal(await a.playSample(single,false),false);
  assert.equal(h.contexts.length,4);
  a.setGarden(false);
  a.setCircuitEnabled(true);
  await a.start();
  assert.equal(await a.playSample(single,true),false);
  assert.ok(a.soundLake(528,single));
  const ctx=h.contexts.at(-1);
  assert.deepEqual(calls(ctx.oscillators.slice(-2)),[["sine",264,20,1700],["triangle",132,580,1700]]);
  assert.equal(a.on,true,"the audition cannot replace the game");
  assert.equal(a.waterOffset(),0,"wait for the first live frame");
  const [pulse]=h.timers.values(), readings=new Set();
  assert.equal(pulse.delay,100);
  for(let i=0;i<50;i++){
    pulse.callback();
    const frame=a.circuitState, shift=a.waterOffset();
    assert.equal(a.circuitState,frame,"listening does not advance the circuit");
    assert.ok(Math.abs(shift)<=.08);
    readings.add(shift);
  }
  assert.ok(readings.size>1);
  assert.equal(h.timers.size,1);
  h.document.hidden=true; assert.equal(a.waterOffset(),0); h.document.hidden=false;
  a.setVolume(0); assert.equal(a.waterOffset(),0); a.setVolume(.3);
  const crossing=a.waterOffset(), last=a.circuitState;
  assert.equal(a.waterOffset(true),0,"the pond cannot borrow time until we arrive");
  a.setGarden(true);
  assert.equal(a.waterOffset(),0);
  assert.equal(a.waterOffset(true),crossing,"Aida reuses the last interval");
  assert.equal(a.circuitState,last);
  h.document.hidden=true; assert.equal(a.waterOffset(true),0); h.document.hidden=false;
  a.setVolume(0); assert.equal(a.waterOffset(true),0); a.setVolume(.3);
  assert.equal(h.timers.size,0);
  assert.ok(a.chime(528));
  const gardenVoice=ctx.oscillators.at(-1);
  a.setGarden(false,true);
  assert.equal(gardenVoice.stopAt,ctx.currentTime+.035,"fade the garden on return");
  gardenVoice.onended();
  assert.equal(a.transientCount,0);
  assert.equal(h.timers.size,1);
  a.setCircuitEnabled(false); assert.equal(a.waterOffset(),0);
  a.dispose();
}
{
  const h=createHarness({reduced:true});
  assert.equal(await h.audio.playSample(single,true),false);
  assert.deepEqual(Array.from(h.audio.sampleGaps()),[0,0,0]);
  assert.equal(h.contexts.length,0);
}
{
  const h=createHarness({resume:"deferred"});
  const first=h.audio.playSample(single,true);
  const second=h.audio.playSample(single,false);
  h.pendingResumes[1]();
  assert.ok(await second);
  h.pendingResumes[0]();
  assert.equal(await first,false,"a late first tap cannot interrupt the second");
  assert.equal(h.contexts[0].oscillators.length,0);
  h.audio.stopSample();
  assert.equal(h.contexts[1].state,"closed");
  assert.equal(h.audio.transientCount,0);
}

console.log("audio-governor smoke PASS");
