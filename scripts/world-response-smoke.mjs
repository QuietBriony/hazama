import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createHarness } from "./audio-governor-smoke.mjs";

const source = readFileSync(new URL("../slice.js", import.meta.url), "utf8");
const cues = ["enter", "descend", "recognition", "return", "resist"];
for (const [options, limit] of [[{}, 24], [{ coarse: true }, 12], [{ reduced: true }, 8]]) {
  const h = createHarness(options);
  assert.equal(h.audio.respond("enter"), false, "no context without a gesture");
  assert.equal(h.contexts.length, 0);
  assert.equal(await h.audio.start(), true);
  const ctx = h.contexts[0];
  const output = ctx.compressors[0].connections[0];
  assert.equal(ctx.compressors.length, 1, "one master guardrail for the complete mix");
  for (let i = 0; i < 300; i++) {
    ctx.currentTime += .09;
    h.audio.update((i % 11) / 10, (i % 7) / 6, (i % 5) / 4);
    assert.equal(h.audio.respond(cues[i % cues.length]), true);
    if (i % 9 === 0) h.audio.glitchHit(.8);
    if (i % 13 === 0) h.audio.pulseOnce(.5);
    assert.ok(h.audio.transientCount <= limit, "scheduled + fading + legacy sounds stay within tier budget");
    assert.equal(h.contexts.length, 1);
  }
  for (const node of ctx.bufferSources) {
    for (const sample of node.buffer.getChannelData(0)) assert.ok(Number.isFinite(sample) && Math.abs(sample) <= 1);
  }
  h.audio.setVolume(0);
  h.audio.update(1, 1, 1);
  assert.equal(output.gain.value, 0, "no response can bypass the common final mute");
  const mutedCount = h.audio.transientCount;
  assert.equal(h.audio.respond("return"), false, "muted reading does not schedule new responses");
  assert.equal(h.audio.transientCount, mutedCount);
  h.audio.setVolume(.35);
  assert.equal(h.audio.respond("unknown"), false);
  h.audio.toggle();
  assert.equal(h.audio.transientCount, 0, "pause cancels future notes, not just their clock");
  assert.equal(h.timers.size, 0);
  assert.equal(h.audio.respond("recognition"), false);
  await h.audio.toggle();
  assert.equal(h.audio.transientCount, 0, "manual resume does not replay a stale phrase");
  assert.equal(output.gain.value, .35);
  h.audio.respond("recognition");
  for (const node of [...ctx.oscillators, ...ctx.bufferSources]) node.onended?.();
  assert.equal(h.audio.transientCount, 0, "ended callbacks release voices and connections");
  h.audio.respond("return");
  h.document.hidden = true;
  h.audio.suspendForVisibility();
  assert.equal(h.audio.transientCount, 0);
  assert.equal(h.timers.size, 0);
  h.document.hidden = false;
  assert.equal(h.audio.playing, false, "visible state alone does not resume sound");
  await h.audio.toggle();
  h.audio.respond("resist");
  ctx.state = "interrupted"; ctx.onstatechange();
  assert.equal(h.audio.playing, false);
  assert.equal(h.audio.suspendedByVisibility, true);
  assert.equal(h.audio.transientCount, 0);
  assert.equal(h.timers.size, 0);
  h.audio.dispose();
  assert.equal(ctx.state, "closed");
  assert.equal(output.connections.length, 0);
}

for (const action of ["pause", "hidden", "dispose"]) {
  const h = createHarness({ resume: "deferred" });
  const ready = h.audio.start();
  if (action === "pause") h.audio.toggle();
  if (action === "hidden") { h.document.hidden = true; h.audio.suspendForVisibility(); }
  if (action === "dispose") h.audio.dispose();
  h.pendingResumes.shift()();
  assert.equal(await ready, false, "late resume must not accept a cancelled start: " + action);
  assert.equal(h.audio.playing, false);
  assert.equal(h.audio.transientCount, 0);
  assert.equal(h.timers.size, 0);
  if (action !== "dispose") assert.equal(h.contexts[0].state, "suspended");
  h.audio.dispose();
}
const rejected = createHarness({ resume: "reject" });
let labels = 0; rejected.audio.onChange = () => labels++;
assert.equal(await rejected.audio.start(), false);
assert.equal(rejected.audio.playing, false);
assert.equal(rejected.timers.size, 0);
assert.equal(labels, 1, "resume rejection refreshes the visible audio control");
rejected.audio.dispose();

// Execute the real rules and routing functions, mocking only the page and the sound, not the cue decision.
const story = JSON.parse(readFileSync(new URL("../depths-shell.json", import.meta.url)));
const translations = JSON.parse(readFileSync(new URL("../locales/en.json", import.meta.url))).strings;
const lift = (name, end) => {
  const code = source.match(new RegExp("^  (?:const|function) " + name + "\\b" + end, "m"))?.[0];
  assert.ok(code, name);
  return code;
};
const rules = [
  ...["clamp01", "hashStr", "RETURN_PATHS_START", "RESIST_STRAIN", "DEEP_LOCK", "ATTUNE", "isAttuned", "JUNCTIONS", "LADDER", "BONES", "BENDS", "roomDepth", "doorOf", "KNOCKED"].map(name => lift(name, ".*$")),
  ...["Hollow", "mulberry32", "recognitionAfter", "gainRecognition", "DETOURS", "tonightRooms", "onward", "takesCycleDetour", "Route",
    "CHOICE_MEMORIES", "GATE_REPLIES", "arrivalOpening", "landingLine", "UNTOLD", "shoreChoices", "choose", "resolveResist", "freshNight"].map(name => lift(name, "[\\s\\S]*?^  [}\\]].*$"))
].join("\n");
const events = [];
let arrival;
const state = { id: "B", attunement: 0, visits: { B: 1 }, path: [], sink: 0, dread: 0, returnPaths: 4,
  observer: 1, resisted: 0, refused: 0, cycle: 0, tonight: null,
  legacy: { surfaceBounces: 0, maxRank: 0, detoursSeen: [] } };
const sandbox = {
  state, onboardPending: false, DATA: story,
  Audio: { respond: cue => events.push(["sound", cue, state.id]), setAxis() {} },
  renderNode(id, context) { arrival = context; state.id = id; state.visits[id] = (state.visits[id] || 0) + 1; events.push(["node", id]); },
  renderEdge() { events.push(["edge"]); }
};
vm.createContext(sandbox);
const replies = vm.runInContext(rules + "\nGATE_REPLIES", sandbox);
// The part of renderNode that puts the answer to the last gate on the page.
const answer = source.match(/    if \(arrival\?\.kind === "descend" \|\| arrival\?\.from === "A"\) \{[\s\S]*?\n    \}/)[0];
const page = vm.runInContext("(id, arrival, node) => {\n" + answer + "\nreturn node.lines; }", sandbox);
function run(c) { events.length = 0; sandbox.choose(c); return events.at(-1); }
assert.deepEqual(run({ kind: "descend", close: true, to: "C" }), ["sound", "recognition", "C"]);
assert.deepEqual(events[0], ["node", "C"], "response follows the new atmosphere, not the old node");
assert.equal(arrival.from, "B", "arrival records the source before renderNode changes it");
assert.equal(arrival.kind, "descend");
assert.equal(arrival.deep, false);
assert.deepEqual(run({ kind: "descend", close: true, to: "D" }), ["sound", "descend", "D"], "not every attunement point plays a motif");
assert.deepEqual(run({ kind: "descend", to: "C" }), ["sound", "return", "C"]);
state.attunement = 5;
assert.deepEqual(run({ kind: "descend", close: true, to: "E" }), ["sound", "recognition", "E"]);
run({ kind: "descend", deep: true, to: "F" });
assert.equal(arrival.from, "E");
assert.equal(arrival.deep, true, "the actual selected choice reaches the story renderer");
for (const id of ["C", "E", "Q"]) {
  Object.assign(state, { id, returnPaths: 4 });
  assert.equal(run({ kind: "retreat", to: "hold", back: "back", failTo: "fail" })[1], "resist");
}
assert.deepEqual(run({ kind: "descend", to: "__edge" }), ["edge"], "edge breath has no overlapping choice motif");
// E90: every authored gate takes the price it prints, and a light comes only for a way back. Then the next room answers it once.
// The room decides whether turning back still works, not the deepest place of the night. Past the last room a new night has all five ways.
for (const [id, node] of Object.entries(story.nodes)) node.choices.forEach((c, i) => {
  const depth = node.observer, step = c.kind === "retreat" && !c.terminal, where = id + " " + i;
  for (const ways of [3, 0]) {
    Object.assign(state, { id, attunement: 2, returnPaths: ways, observer: 18, resisted: 0, refused: 0, resistBeat: null, rejoin: null, cycle: 0, tonight: null, wagered: null });
    arrival = null;
    const cue = run({ ...c });
    const spent = (state.id === "zero" ? 5 : ways) - state.returnPaths, light = state.attunement - 2;
    assert.equal(spent, ways && (step ? depth < 3 : c.close) ? 1 : 0, where + ": ways back");
    if (ways) assert.equal(/戻り道 −1/.test(c.sub), spent === 1, where + ": the printed price");
    if (step) {
      assert.equal(light, id === "zero" ? spent : 0, where + ": turning back teaches nothing, but whoever hides the light carries another");
      assert.equal(cue[1], "resist");
      // Shallow: one room back for a way, and down without one. Middle: held where the page says. Deep: it no longer works.
      const lost = depth >= 9 || depth < 3 && !ways;
      assert.deepEqual([state.resisted, state.refused], lost ? [0, 1] : [id === "zero" ? 0 : 1, 0], where);
      const to = depth < 3 && ways ? c.back || c.to : lost ? c.failTo || c.to : c.to;
      if (to.length > 1 || depth < 9) assert.equal(state.id, to, where); else assert.ok(state.id > id, where + ": further down");
    } else {
      assert.equal(light, c.kind === "surface" ? (id === "A" ? 0 : -1) : spent + (id === "Omega" && c.to === "below" ? 1 : 0), where + ": recognition");
      if (c.terminal) assert.deepEqual([cue[0], state.wagered], ["edge", !!c.wager], where + ": the wager");
    }
  }
  if (c.kind !== "descend") return;
  const reply = replies[id]?.[i], opening = sandbox.arrivalOpening(id, c.to, c.deep === true);
  // The first two rooms, the five roads, the core and the read rim are answered by the next page itself.
  const own = /^(?:zero.*|A|Z|Omega|below|reborn)$/.test(id) || id === "S_reso" && c.deep;
  assert.equal(!!reply + !!opening, own ? 0 : 1, where + ": one reply");
  const next = story.nodes[state.id], [first, ...rest] = page(state.id, arrival, next);
  assert.deepEqual(rest, reply ? next.lines : next.lines.slice(1), where + ": the page itself follows");
  if (own) {   // their first sentence is the reply, and the walk hears just that sentence first
    const { landing, whole, untold, ...line } = first;
    assert.deepEqual(JSON.stringify(line), JSON.stringify(next.lines[0]), where);
    return assert.ok(!landing || whole && line.t.includes(landing), where + ": the walk hears the page's own sentence");
  }
  assert.equal(first.t, reply ? reply[0] : opening, where + ": the gate that was taken is answered, not its neighbour");
  assert.ok(first.landing.length < first.t.length, where + ": one longer line on the page, one shorter while walking");
});
// A side road that opens on the way answers the gate that was taken, too. (The one at the fork has its own words, see Route.)
{
  const sides = Object.keys(story.nodes).filter((id) => id.startsWith("det_"));
  assert.ok(sides.length > 5);
  for (const id of sides) for (const [from, door] of [["E", 0], ["K", 0]]) {
    const [first] = page(id, { from, kind: "descend", deep: true, door }, story.nodes[id]);
    assert.deepEqual([first.t, first.landing], [...replies[from][door]], from + " to " + id);
  }
}
// Whatever belongs to one night is new again in one place. The totals, and what one night hands to the next, stay.
{
  const first = vm.runInNewContext(lift("state", ".*$") + "\nstate", { RETURN_PATHS_START: 5, freshLegacy: () => ({}) }), kept = { ...state };
  for (const key in first) state[key] = "worn";
  sandbox.lastPhase = "worn"; sandbox.freshNight();
  assert.deepEqual(Object.keys(first).filter(key => state[key] === "worn"), ["id", "steps", "belowLoop", "cycle", "keepsake", "recollection", "waiting", "lantern", "laced", "visits", "attunement", "met", "tried", "legacy"]);
  for (const key in first) if (state[key] !== "worn") assert.equal(JSON.stringify(state[key]), JSON.stringify(first[key]), key + " starts the night as new");
  assert.equal(sandbox.lastPhase, "surface");
  Object.assign(state, kept);
}
// About half of the twenty-six rooms a night. The frame stays, the bends turn to the rooms seen least, and nothing stays out of reach.
state.visits = {};
for (let night = 0; night < 6; night++) {
  Object.assign(state, { id: "A", cycle: night, observer: 1, returnPaths: 5 });
  state.visits.A = night + 1;
  const walked = ["A"];
  for (let step = 0; state.id !== "Omega"; step++) {
    assert.ok(step < 40, "the road ends");
    const gates = story.nodes[state.id].choices.filter(c => c.kind === "descend");
    run(gates[state.id === "A" ? 0 : night % gates.length]);
    if (state.id.length === 1) walked.push(state.id);
  }
  assert.deepEqual(walked, [...new Set(walked)].sort(), "always downwards");
  assert.ok(walked.length >= 14 && walked.length <= 17, "about half: " + walked.join(""));
  for (const id of "ABCDEJKMQYZ") assert.ok(walked.includes(id), id + " belongs to every night");
}
for (const id of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.ok(state.visits[id], id + " comes within six nights");
const endings = new Set(), openings = new Set();
for (const id of ["J", "J_soma", "E_reso", "E_casc", "E_other"]) {
  for (const choice of story.nodes[id].choices) {
    Object.assign(state, { id, cycle: 2, keepsake: null });
    run(choice);
    const memory = state.keepsake;
    assert.equal(memory?.cycle, 2, `${id}: committed choice leaves a memory`);
    assert.ok(translations[memory.ending] && translations[memory.next], "both lines are translated");
    endings.add(memory.ending); openings.add(memory.next);
    state.id = "K";
    run({ kind: "descend", to: "L" });
    assert.equal(state.keepsake, memory, "ordinary progress preserves the selected memory");
  }
}
assert.equal(endings.size, 11);
assert.equal(openings.size, 11);
// At the shore the water recalls the grate action and the cup recalls the later rim action.
const shore = story.nodes.Y_reso.choices;
const unchanged = JSON.stringify(shore);
for (const grate of story.nodes.E_reso.choices) {
  for (const rim of story.nodes.S_reso.choices) {
    for (const cup of [false, true]) {
      Object.assign(state, { id: "E_reso", cycle: 2, keepsake: null });
      run(grate);
      const water = state.keepsake;
      const options = sandbox.shoreChoices(shore, { from: "S_reso", kind: rim.kind, deep: !!rim.deep });
      assert.equal(state.keepsake, water, "seeing the cup option does not commit it");
      const choice = options.find(c => !!c.deep === cup);
      assert.ok(translations[choice.t]);
      state.id = "Y_reso"; run(choice);
      if (cup) {
        assert.match(state.keepsake.ending, rim.deep ? /七つの字/ : /取っ手/);
        assert.match(state.keepsake.next, rim.deep ? /あの一字/ : /手渡し/);
        assert.ok(translations[state.keepsake.ending] && translations[state.keepsake.next]);
      } else {
        assert.equal(state.keepsake, water, "both original grate choices survive at the water exit");
      }
    }
  }
}
assert.equal(JSON.stringify(shore), unchanged, "a later reader gets the original choices");

assert.ok(source.includes('Audio.respond("recognition");'), "echo recognition is wired");
assert.ok(source.includes('Audio.respond("mistake");'), "a wrong answer has its own voice");
// E90: back from another app, the next tap or key resumes. Coming back alone, a muted game and the sound button itself do not.
const wake = source.match(/    const wakeSound = (\(e\) => \{[\s\S]*?\n    \});/)[1];
for (const [event, box, expected] of [[{}, {}, 1], [{ key: "ArrowUp" }, {}, 1], [{}, { sound: false }, 0], [{}, { playing: true }, 0],
  [{}, { entered: false }, 0], [{}, { hidden: true }, 0], [{ key: "Tab", altKey: true }, {}, 0], [{ button: true }, {}, 0],
  [{ button: true, key: "Enter" }, {}, 0], [{ button: true, key: "ArrowUp" }, {}, 1],
  // Back through the browser's history: the garden's sound was closed with the page, before any story began.
  [{}, { entered: false, cut: true }, 1], [{}, { entered: false, cut: true, sound: false }, 0]]) {
  let toggled = 0;
  vm.runInNewContext("(" + wake + ")", { Preferences: { sound: box.sound ?? true }, entered: box.entered ?? true, cut: !!box.cut, document: { hidden: !!box.hidden },
    Audio: { available: true, on: false, playing: !!box.playing, toggle: () => toggled++ }, label() {} })({ ...event, target: { closest: () => event.button || null } });
  assert.equal(toggled, expected, JSON.stringify([event, box]));
}
// Until then the button says so. Whoever had muted the game, or never heard it, is not told to resume.
const asleep = source.match(/    function needsResume\(\) \{[\s\S]*?\n    \}/)[0];
for (const [sound, on, playing, cut, expected] of [[true, false, false, true, true], [false, false, false, true, false], [true, false, false, false, false], [true, true, true, true, false]])
  assert.equal(vm.runInNewContext(asleep + "; needsResume()", { Preferences: { sound }, cut, Audio: { on, playing, suspendedByVisibility: false } }), expected, [sound, on, playing, cut].join());
assert.ok(!/import\s|fetch\(|localStorage|sessionStorage|\.mp3|\.wav/.test(
  source.slice(source.indexOf("  const Audio = (() => {"), source.indexOf("\n  // ---------- 音の裂け"))),
  "production Audio remains built-in, without assets, dependencies or persistence");
console.log("world-response smoke PASS (cue routing, shared mix, bounded voices, mute, tiers, cancellation, interruption, resume races)");
