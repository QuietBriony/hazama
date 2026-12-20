// Run the actual renderers against a small DOM and deterministic clock. Full-text
// reveal must change presentation only: never advance, score, or bypass an echo.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { localeSource } from "./reading-locale-smoke.mjs";

const source = readFileSync(new URL("../slice.js", import.meta.url), "utf8");
const pathSource = source.match(/  const GardenPath = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const GardenPath = vm.runInNewContext(pathSource + "\nGardenPath");
const knotSource = source.match(/  const StarKnot = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const followSource = source.match(/  const Follow = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
assert.ok(followSource, "production scroll-follow controller exists");
for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]) {
  const listeners = new Map();
  const sceneEl = { scrollHeight: 1000, clientHeight: 200, scrollTop: 100, addEventListener: (type, fn) => listeners.set(type, fn) };
  let scrollTop = 100;
  Object.defineProperty(sceneEl, "scrollTop", { get: () => scrollTop, set: (value) => { scrollTop = Math.max(0, Math.min(800, value)); } });
  const context = vm.createContext({ sceneEl });
  vm.runInContext(followSource + "\nglobalThis.follow = Follow;", context);
  listeners.get("keydown")({ target: sceneEl, key, preventDefault() { throw new Error("native scrolling must be preserved"); } });
  context.follow.stick();
  assert.equal(sceneEl.scrollTop, 100, `${key}: reading with keys releases automatic following`);
  sceneEl.scrollTop = 800; listeners.get("scroll")(); context.follow.stick();
  assert.equal(sceneEl.scrollTop, 800, `${key}: reaching the bottom restores following`);
  context.follow.reset();
  listeners.get("keydown")({ target: sceneEl, key: "Tab" }); context.follow.stick();
  assert.equal(sceneEl.scrollTop, 800, "Tab traversal must not alter automatic following");
  context.follow.reset();
  listeners.get("keydown")({ target: {}, key }); context.follow.stick();
  assert.equal(sceneEl.scrollTop, 800, "keys on a child control must not be consumed as story navigation");
  sceneEl.scrollTop = 790; listeners.get("scroll")();
  context.follow.stick();
  assert.equal(sceneEl.scrollTop, 790, "upward scrolling near the bottom must not reactivate following");
  context.follow.showReply();
  assert.equal(sceneEl.scrollTop, 800, "choosing a memory reveals its answer even in full-text mode");
  listeners.get("wheel")(); sceneEl.scrollTop = 500;
  context.follow.stick();
  assert.equal(sceneEl.scrollTop, 500, "the reader can scroll back as soon as the reply appears");
}
const names = ["clearReadingControl", "armReadingControl", "readingAction", "syncReadingControl", "readScene", "showReadingPlace", "arrivalOpening", "landingLine", "shoreChoices", "waitingScene", "nextNightHint", "lastFootsteps", "renderNode", "renderEdge", "endingReflection", "renderEndingRecord"];
const production = names.map((name) => {
  const match = source.match(new RegExp(`  function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
  assert.ok(match, `production ${name} exists`);
  return match[0];
}).join("\n");
const buttonListener = source.split(/\r?\n/).find((line) => line.includes('$("reveal-now").addEventListener'));
assert.ok(buttonListener, "full-text button is wired in production");

function harness(reduced = false) {
  let now = 0, nextTimer = 0, saves = 0;
  const timers = new Map(), choices = [];
  class Element {
    constructor() { this.children = []; this.listeners = new Map(); this.className = ""; this.style = {}; this.dataset = {}; this.scrollTop = 0; this.disabled = false; this.text = ""; }
    get classList() {
      return { add: (...names) => { this.className += " " + names.join(" "); }, contains: (name) => this.className.split(/\s+/).includes(name) };
    }
    get textContent() { return this.text + this.children.map((el) => el.textContent).join(""); }
    set textContent(text) { this.text = text; this.children = []; }
    set innerHTML(_html) { this.text = ""; this.children = []; }
    appendChild(el) { this.children.push(el); return el; }
    querySelectorAll(selector) { return this.children.flatMap((el) => [...(el.classList.contains(selector.slice(1)) ? [el] : []), ...el.querySelectorAll(selector)]); }
    addEventListener(event, fn) { this.listeners.set(event, fn); }
    removeEventListener(event, fn) { if (this.listeners.get(event) === fn) this.listeners.delete(event); }
    getAttribute(name) { return this[name]; }
    setAttribute(name, value) { this[name] = value; }
    click() { if (!this.disabled) this.listeners.get("click")?.(); }
  }
  const scene = new Element(), button = new Element(), place = new Element();
  button.disabled = true;
  const lines = ["first line", "second line", "third line"].map((t) => ({ who: "n", t }));
  const node = (title) => ({ title, lines, choices: [] });
  const state = { steps: 0, visits: {}, cycle: 0, legacy: { maxRank: 0 }, observer: 1, dread: 0, rank: 0, echoDone: {}, attunement: 0, returnPaths: 5, maxSink: 0.5, resisted: 0, refused: 0 };
  const context = vm.createContext({
    state, GardenPath, landFocus: false, DATA: { start: "zero", nodes: { zero: node("entry"), A: node("junction"), Q: node("echo") }, edge: { sankLines: lines, heldLines: lines } },
    document: { createElement: () => new Element(), body: new Element() },
    $: (id) => id === "reveal-now" ? button : place,
    sceneEl: scene, choicesEl: new Element(), readingFinish: null, sceneSkipHandler: null, revealToken: 0,
    descentEchoes: new Set(), ECHO_BANK: { D_soma: "footprints" },
    REDUCED: reduced, Preferences: { fullText: false }, RANK: { zero: 0, A: 1, Q: 17 }, WHO_CLASS: {}, ECHO_GATES: ["Q"], ATTUNE: { omegaThreshold: 6 }, RETURN_PATHS_START: 5,
    window: { setTimeout(fn, delay = 0) { timers.set(++nextTimer, { fn, at: now + delay }); return nextTimer; } },
    applyCycle: (_id, n) => n, maybeForeignDrift: (_id, n) => n, applyCycleSkin() {}, applyAtmosphere() {},
    Spiral: { save() { saves++; } }, Follow: { reset() { scene.scrollTop = 0; }, stick() {}, release() {} }, Peel: { play() {} },
    Audio: { update() {}, breath() {} }, clamp01: (n) => Math.min(1, Math.max(0, n)),
    isAttuned: () => state.attunement >= 6, echoTruthAvail: () => true,
  });
  context.setBusy = busy => {
    context.clearReadingControl();
    scene.setAttribute("aria-busy", String(busy));
    context.syncReadingControl();
  };
  for (const [name, kind] of [["renderChoices", "normal"], ["renderEchoChoices", "echo"], ["renderEdgeChoices", "edge"]]) {
    context[name] = () => { context.setBusy(false); choices.push(kind); };
  }
  vm.runInContext([localeSource,knotSource,production,buttonListener].join("\n"), context);
  function advance(ms) {
    const end = now + ms;
    for (;;) {
      const next = [...timers.entries()].filter(([,timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
      if (!next) break;
      timers.delete(next[0]); now = next[1].at; next[1].fn();
    }
    now = end;
  }
  return { context, state, scene, button, choices, advance, get saves() { return saves; } };
}

// Entering a book by keyboard should give Page Down to the text. WebKit
// can report a closed dialog's button for one more turn. Keep real focus
// in open settings and let a walk own its heading.
for (const origin of ["cover","garden","mouse","settings","walk"]) {
  const h=harness(true), doc=h.context.document, calls=[];
  h.context.landFocus=origin!=="mouse";
  if(origin==="walk")h.context.Preferences.walk={};
  doc.activeElement=origin==="garden" || origin==="settings"
    ? {closest:sel=>origin==="garden" && sel==="dialog:not([open])"} : doc.body;
  h.scene.focus=opts=>calls.push(opts.preventScroll);
  h.context.renderNode("zero"); h.advance(60000);
  h.context.renderNode("A"); h.advance(60000);
  assert.deepEqual(calls,["cover","garden"].includes(origin) ? [true] : [],origin);
}

// Only this night's selection can cross zero. Opening a second night
// with no new discoveries, or untying the star, leaves the cue silent.
for (const tied of ["J_soma",null]) {
  const h=harness(true);
  h.context.Hollow={memoryNames:{J_soma:"水底の粒"}};
  h.state.stars={seen:new Set(["J_soma","A"]),tied,carried:"A"};
  h.context.renderNode("zero"); h.advance(60000);
  assert.equal(h.state.stars.seen.size,0);
  assert.equal(h.state.stars.carried,tied);
  assert.equal(h.state.stars.tied,null);
  h.context.renderNode("A"); h.advance(60000);
  assert.equal(h.scene.textContent.includes("水底の粒"),!!tied);
  assert.doesNotMatch(h.scene.textContent,/\{star\}/);
  h.context.renderNode("zero"); h.advance(60000);
  assert.equal(h.state.stars.carried,null);
}

// The garden and fish are a one-trip prelude, never a change to the authored node.
for (const koi of [-1,0,1,2]) {
  const h = harness(true), direct = harness(true);
  const original = JSON.stringify(h.context.DATA.nodes.zero);
  const carried = { hz: 528, echo: "two pine needles" };
  h.state.fromGarden = carried;
  const forest = { work: "teach", blooms: 3 };
  h.state.fromForest = forest;
  const inlet = { lights: 5, seeds: [2,0,0], koi };
  h.state.fromInlet = inlet;
  h.context.renderNode("zero"); h.advance(60000);
  direct.context.renderNode("zero"); direct.advance(60000);
  const trace = GardenPath.fish[koi]?.trace || "";
  assert.equal(h.scene.textContent, carried.echo + trace + direct.scene.textContent);
  for (const key of ["steps","cycle","rank","attunement","returnPaths"]) assert.equal(h.state[key], direct.state[key]);
  assert.equal(h.state.fromGarden, null);
  assert.equal(h.state.garden, carried);
  assert.equal(h.state.forest, forest);
  assert.equal(h.state.inlet, inlet);
  assert.equal(h.state.fromInlet, null);
  assert.equal(h.state.fromForest, null);
  h.context.renderNode("zero"); h.advance(60000);
  assert.equal(h.state.garden, null);
  assert.equal(h.state.forest, null);
  assert.equal(h.state.inlet, null);
  assert.equal(h.state.cycle, 1);
  assert.ok(!h.scene.textContent.includes(carried.echo));
  if (trace) assert.ok(!h.scene.textContent.includes(trace));
  assert.equal(JSON.stringify(h.context.DATA.nodes.zero), original);
}

// A completed echo can span several screens. The reading button must only move
// its viewport, including after reaching the last line or changing text size.
{
  const h = harness(true);
  h.context.renderNode("Q"); h.advance(60000);
  const before = JSON.stringify(h.state);
  let top = 0;
  Object.assign(h.scene, { clientHeight: 100, scrollHeight: 250 });
  Object.defineProperty(h.scene, "scrollTop", {
    get: () => top, set: n => { top = Math.max(0, Math.min(h.scene.scrollHeight - h.scene.clientHeight, n)); }
  });
  h.scene.getBoundingClientRect = () => ({ top: 0, bottom: 100, height: 100 });
  const positions = [[0, 60], [70, 130], [155, 240]];
  h.scene.querySelectorAll(".hz-line").forEach((line, i) => {
    const [start, end] = positions[i];
    line.getBoundingClientRect = () => ({ top: start - top, bottom: end - top, height: end - start });
  });
  h.context.getComputedStyle = () => ({ lineHeight: "30px" });
  h.context.syncReadingControl();
  assert.equal(h.button.textContent, "続きを読む");
  h.button.click(); assert.equal(top, 70, "the cut paragraph starts the next screen");
  h.button.click(); assert.equal(top, 150);
  assert.equal(h.button.textContent, "読み返す");
  h.button.click(); assert.equal(top, 0);
  h.scene.scrollHeight = h.scene.clientHeight;
  h.context.syncReadingControl(); assert.equal(h.button.disabled, true);
  assert.deepEqual(h.choices, ["echo"]); assert.equal(JSON.stringify(h.state), before);
}

for (const at of [0, 100, 850]) {
  const h = harness(); h.context.renderNode("zero"); h.advance(at);
  h.scene.click();
  assert.equal(h.choices.length, 0, "first-visit scene tap does not skip");
  const before = JSON.stringify(h.state), saves = h.saves;
  h.scene.scrollTop = 17;
  h.button.click(); h.button.click(); h.advance(30000);
  assert.deepEqual(h.choices, ["normal"], "full reveal yields one decision, including after old timers");
  assert.deepEqual(h.scene.children.map((p) => p.textContent), ["first line", "second line", "third line"]);
  assert.ok(h.scene.querySelectorAll(".ch").every((span) => span.classList.contains("lit")));
  assert.equal(h.scene.scrollTop, 17, "manual reveal preserves reading position");
  assert.equal(JSON.stringify(h.state), before, "full reveal never advances or changes recognition");
  assert.equal(h.saves, saves, "full reveal does not persist a progress change");
  assert.equal(h.button.disabled, true);
}
{
  const h = harness(); h.context.renderNode("zero");
  const stale = h.context.readingFinish;
  h.context.renderNode("Q"); stale();
  assert.equal(h.choices.length, 0, "stale finish cannot expose the new scene's choices");
  h.button.click(); h.advance(30000);
  assert.deepEqual(h.choices, ["echo"], "full-text reveal cannot bypass the echo gate");
  assert.equal(h.state.attunement, 0); assert.deepEqual(h.state.echoDone, {});
}
for (const reduced of [false, true]) {
  const h = harness(reduced); h.context.renderNode("zero"); h.advance(30000);
  assert.deepEqual(h.choices, ["normal"], "natural/reduced reveal completes exactly once");
  assert.equal(h.button.disabled, true, "natural/reduced completion disables manual reveal");
}
{
  const h = harness(); h.state.cycle = 1; h.context.renderNode("zero"); h.scene.click(); h.advance(30000);
  assert.deepEqual(h.choices, ["normal"], "existing replay scene-tap shortcut remains available");
}
for (const [recognition, wagered, paths, phrase, sceneLine] of [
  [6, true, 1, "核の外周へ届いた", "first line"],
  [6, false, 4, "届かなかったのではない", "もう一段ぶんの足場"],
  [0, false, 4, "今の認識では", "床板がひとつ鳴る"],
  [0, false, 1, "今の認識では", "肩をすぼめて"]
]) {
  for (const reduced of [false, true]) {
    const h = harness(reduced); h.state.attunement = recognition; h.state.wagered = wagered; h.state.returnPaths = paths; h.state.activeTrunk = "soma";
    h.context.renderEdge(); h.advance(100); h.button.click(); h.advance(30000);
    assert.deepEqual(h.choices, ["edge"], "ending record is rendered exactly once");
    assert.ok(h.scene.children.some(p => p.classList.contains("hz-line") && p.textContent.includes(sceneLine)), "the visible ending fits the available path");
    assert.ok(h.scene.textContent.includes(phrase), "ending distinguishes reaching, choosing to return, and not reaching");
    assert.ok(h.scene.textContent.includes("身体の道"), "reflection matches the selected trunk");
    assert.equal(h.scene.querySelectorAll(".hz-edge-record").length, 1);
    assert.equal(h.button.disabled, true);
  }
}
for (const mode of ["natural", "manual", "reduced"]) {
  const h = harness(mode === "reduced");
  h.state.keepsake = { ending: "park memory", cycle: 0 };
  h.context.renderEdge();
  if (mode === "manual") { h.advance(100); h.button.click(); }
  h.advance(60000);
  assert.deepEqual(h.choices, ["edge"]);
  assert.equal(h.scene.children[0].textContent, "park memory");
  assert.equal(h.scene.children.filter(p => p.textContent === "park memory").length, 1);
  assert.equal(h.scene.querySelectorAll(".hz-edge-record")[0].querySelectorAll(".hz-edge-reflection").length, 1);
  h.state.cycle++;
  h.context.renderEdge(); h.advance(60000);
  assert.ok(!h.scene.textContent.includes("park memory"), "an early return in a later cycle cannot reuse a past action");
  assert.ok(h.scene.children.some(el => el.classList.contains("hz-edge-reflection")));
}
console.log("reading-control smoke PASS (first read, stale timers, echo, replay, reduced motion, three ending states)");

for (const target of ["zero", "Q", "edge"]) {
  const h = harness(); h.context.Preferences.fullText = true;
  if (target === "edge") h.context.renderEdge(); else h.context.renderNode(target);
  assert.equal(h.button.disabled, true, "automatic full text does not require the reveal button");
  assert.equal(h.scene.querySelectorAll(".ch").length, 0, "automatic full text creates no hidden characters");
  h.advance(30000);
  assert.deepEqual(h.choices, [target === "Q" ? "echo" : target === "edge" ? "edge" : "normal"]);
  assert.equal(h.state.attunement, 0, "full-text preference never scores a choice");
}
console.log("automatic full-text smoke PASS (normal, echo, ending)");

// A choice's immediate consequence belongs to this first arrival only. Exercise
// the real renderer so skipping, delayed callbacks, revisits and source mutation
// cannot silently repeat it or replace another scene's opening.
const story = JSON.parse(readFileSync(new URL("../depths-shell.json", import.meta.url), "utf8"));
const english = JSON.parse(readFileSync(new URL("../locales/en.json", import.meta.url), "utf8")).strings;
// The opening choice is per descent. The question inherits the ordinary return
// cost and cannot silently displace the memory chosen on the shore.
for (const covered of [false, true]) {
  for (const origin of ["Omega", "below"]) {
    const h = harness(true);
    const { context: c, state } = h;
    const base = story.nodes[origin], original = JSON.stringify(story.nodes);
    state.recollection = { clue: "the cup", scene: "rain-cup" };
    c.waitingScene("A", story.nodes.A, { from: covered ? "zero_hold" : "zero" });
    const threshold = c.waitingScene(origin, base);
    const ask = threshold.choices.find(o => o.ask);
    const { t, sub, ask: marker, ...cost } = ask;
    assert.ok(marker && english[t] && english[sub]);
    assert.deepEqual({ ...cost, t, sub }, { ...base.choices.find(o => o.to === "reborn"), t, sub });
    assert.equal(threshold.choices.length, base.choices.length + 1);
    assert.equal(threshold.lines[1].t === "the cup", origin === "Omega");
    if (origin === "Omega") assert.equal(threshold.lines[0].landing, threshold.lines[0].t);
    assert.equal(c.waitingScene("reborn", story.nodes.reborn, { from: origin }), story.nodes.reborn);
    assert.ok(!state.waiting.asked, "just seeing the option does not commit the question");
    const reunion = c.waitingScene("reborn", story.nodes.reborn, { from: origin, ask: true });
    assert.ok(english[c.nextNightHint()]);
    assert.equal(reunion.memoryScene, "rain-cup");
    assert.match(reunion.lines[0].t, covered ? /隠して/ : /迎えに来る/);
    assert.ok(reunion.lines.every(l => english[l.t]));
    assert.equal(reunion.choices, story.nodes.reborn.choices);
    for (const wager of [false, true]) {
      state.wagered = wager;
      state.attunement = 8;
      state.keepsake = { cycle: state.cycle, ending: "shore" };
      c.renderEdge(); h.advance(60000);
      const last = c.lastFootsteps(wager, covered);
      assert.ok(english[last]);
      assert.equal(h.scene.children[0].textContent, "shore");
      assert.equal(h.scene.children.filter(p => p.textContent === last).length, 1);
    }
    const next = c.waitingScene("zero", story.nodes.zero);
    assert.ok(next.lines.every(l => english[l.t]) && english[next.choices[0].t] && english[next.choices[0].sub]);
    assert.match(next.lines[2].t, covered ? /返事をして/ : /隠してみて/);
    assert.ok(english[next.lines[0].landing]);
    assert.match(next.lines[0].landing, covered ? /私の声/ : /灯を隠したら/);
    assert.equal(state.waiting, null);
    assert.equal(c.waitingScene("zero", story.nodes.zero), story.nodes.zero);
    assert.equal(JSON.stringify(story.nodes), original);
  }
}
// The boat and the child's question can travel together or independently.
// Either gate repays the encounter exactly once, at the same cost as before.
for (const asked of [false,true]) for (const covered of [false,true]) {
  for (const from of ["zero","zero_hold"]) {
    const {context:c, state} = harness(true);
    const reply = "舟をひらく。私の字で「迎えに来たよ」。";
    const lantern = {to:covered ? "A" : "zero_hold", reply};
    state.waiting = {asked, covered, lantern};
    const zero = c.waitingScene("zero",story.nodes.zero);
    assert.equal(state.waiting,null);
    assert.equal(state.lantern,lantern);
    assert.match(zero.lines[1].t,covered ? /声を返す門/ : /灯を隠す門/);
    assert.ok(english[zero.lines[1].t]);
    const captions = zero.lines.filter(l=>l.landing);
    assert.equal(captions.length,1);
    assert.ok(english[captions[0].landing]);
    const costs = node => Array.from(node.choices,({t,sub,...cost})=>cost);
    assert.deepEqual(costs(zero),costs(story.nodes.zero));
    if (from==="zero_hold") assert.equal(c.waitingScene(from,story.nodes[from]),story.nodes[from]);
    const arrival = c.waitingScene("A",story.nodes.A,{from});
    const line = arrival.lines[0];
    if (covered === (from==="zero_hold")) assert.match(line.t,covered ? /また灯/ : /また声/);
    else assert.equal(line.t,reply);
    assert.ok(english[line.t]);
    assert.equal(line.landing,line.t);
    assert.equal(arrival.choices,story.nodes.A.choices);
    assert.equal(state.lantern,null);
    assert.equal(state.waiting.lantern,undefined);
    assert.equal(c.waitingScene("zero",story.nodes.zero),story.nodes.zero);
  }
}
for (const from of ["zero", "zero_hold"]) {
  const h = harness(true);
  h.context.DATA.nodes.A = story.nodes.A;
  h.state.recollection = { answer: "answered", covered: "covered" };
  h.context.renderNode("A", { from, kind: "descend" });
  h.advance(60000);
  assert.equal(h.scene.children[0].textContent, from === "zero" ? "answered" : "covered");
  assert.equal(h.state.recollection, null, "the cover choice ends at the first fork");
  h.context.renderNode("A", { from, kind: "descend" });
  h.advance(60000);
  assert.equal(h.scene.children[0].textContent, story.nodes.A.lines[0].t);
}
for (const from of ["B_soma", "D_soma", "F_soma", "J_soma", "N_soma"]) {
  const outcomes = [];
  for (const choice of story.nodes[from].choices) {
    const to = choice.to, original = JSON.stringify(story.nodes[to]);
    for (const mode of ["natural", "manual", "full", "reduced"]) {
      const h = harness(mode === "reduced");
      h.context.Preferences.fullText = mode === "full";
      h.context.DATA.nodes[to] = story.nodes[to];
      const arrival = { from, kind: choice.kind, deep: choice.deep === true };
      const consequence = h.context.arrivalOpening(from, to, arrival.deep, true);
      assert.ok(consequence && english[consequence], "every consequence has English trial coverage");
      h.context.renderNode(to, arrival);
      if (mode === "manual") { h.advance(100); h.button.click(); }
      h.advance(60000);
      assert.deepEqual(h.scene.children.map(p => p.textContent), [consequence, ...story.nodes[to].lines.slice(1).map(l => l.t)],
        `${from}/${mode}: the consequence replaces one paragraph, never adds a second copy`);
      assert.deepEqual(h.choices, ["normal"], "consequence reveal exposes one choice set");
      const landing = h.scene.children[0].getAttribute("data-landing");
      assert.ok(landing && english[landing], "same arrival is available when walking in either language");
      assert.notEqual(landing, h.context.landingLine(from, to, !arrival.deep));
      assert.equal(JSON.stringify(story.nodes[to]), original, "canonical story data is never overwritten");
      assert.equal(h.state.attunement, 0, "rendering consequences does not award recognition");
      assert.equal(h.state.returnPaths, 5, "rendering consequences does not spend ways back");
      h.context.renderNode(to, arrival); h.advance(60000);
      assert.equal(h.scene.children[0].textContent, story.nodes[to].lines[0].t, "revisit keeps its own opening");
      assert.ok(!h.scene.children[0].getAttribute("data-landing"), "no stale reply when revisiting");
      h.context.renderNode("A"); h.advance(60000);
      assert.equal(h.scene.children[0].textContent, "first line", "consequence cannot leak into the next scene");
      if (mode === "full") outcomes.push(consequence);
    }
  }
  assert.notEqual(outcomes[0], outcomes[1], `${from}: different choices produce different narrative results`);
}
for (const arrival of [null, { from: "B", kind: "descend", deep: true }, { from: "B_soma", kind: "retreat", deep: true }]) {
  const h = harness(true); h.context.DATA.nodes.D_soma = story.nodes.D_soma;
  h.context.renderNode("D_soma", arrival); h.advance(60000);
  assert.equal(h.scene.children[0].textContent, story.nodes.D_soma.lines[0].t, "direct/other-route/retreat entry keeps canonical copy");
}
{
  const h = harness(true); h.state.cycle = 1; h.context.DATA.nodes.D_soma = story.nodes.D_soma;
  h.context.renderNode("D_soma", { from: "B_soma", kind: "descend", deep: true }); h.advance(60000);
  assert.equal(h.scene.children[0].textContent, story.nodes.D_soma.lines[0].t, "later cycles retain their existing variation rules");
}
console.log("body-choice response smoke PASS (ten outcomes, reveal modes, no replay/leak/mutation, English coverage)");
for (const [from, to, deep, quiet] of [
  ["J", "K", /声が柵を越える/, /鎖の最後のひと鳴り/],
  ["B", "C", /割れた月を覗く/, /月から目を離す/],
  ["C", "D", /その人の唇が動いて/, /あちらでも一歩/],
  ["B_reso", "E_reso", /指先に、細い格子の跡/, /踵を離れた水/],
  ["E_reso", "H_reso", /虫が乾いた石へ/, /虫が私の靴に乗る/],
  ["H_reso", "M_reso", /踵がゆっくり/, /石を二つ/],
  ["M_reso", "S_reso", /ひと口飲む/, /湯気が、幹の向こう/],
  ["S_reso", "Y_reso", /最後の一字/, /コップを返した/],
  ["Y_reso", "Z", /指をほどいても/, /水がもう一度/]
]) {
  for (const loop of [0, 1]) {
    for (const choice of story.nodes[from].choices.filter(c => c.kind === "descend")) {
      const h = harness(true);
      h.state.cycle = loop; h.context.DATA.nodes[to] = story.nodes[to];
      h.context.renderNode(to, { from, kind: choice.kind, deep: choice.deep === true });
      h.advance(60000);
      const opening = h.scene.children[0].textContent;
      assert.match(opening, choice.deep ? deep : quiet);
      assert.ok(english[opening]);
      if (!(from === "S_reso" && choice.deep))
        assert.ok(english[h.scene.children[0].getAttribute("data-landing")], from + " translated walk");
      if (from === "S_reso" && choice.deep) assert.equal(opening, story.nodes[to].lines[0].t);
      else assert.notEqual(opening, story.nodes[to].lines[0].t);
    }
  }
}
{
  const h = harness(true);
  h.context.DATA.nodes.D_soma = story.nodes.D_soma;
  h.context.renderNode("D_soma"); h.advance(60000);
  assert.ok(h.context.descentEchoes.has("D_soma"));
  h.context.renderNode("zero"); h.advance(60000);
  assert.equal(h.context.descentEchoes.size, 0, "a new descent starts a fresh recall pool");
  assert.equal(h.state.visits.D_soma, 1, "older visits remain in the spiral");
}
