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
const sourceLines = source.split(/\r?\n/);
const oneLine = (start) => sourceLines.find((line) => line.startsWith("  " + start)) ?? assert.fail(`production ${start} exists`);
// The places, the road through them and each gate's reply are read as they ship.
const placeSource = source.match(/  const Hollow = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const Hollow = vm.runInNewContext([oneLine("const clamp01 "), oneLine("function hashStr("), placeSource, "Hollow"].join("\n"));
const routeSource = source.match(/  const DETOURS = \[[\s\S]*?\n  const Route = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const replySource = source.match(/  const GATE_REPLIES = \{[\s\S]*?\n  \};/)[0];
const bankSource = source.match(/  const ECHO_BANK = \{[\s\S]*?\n  \};/)[0];
const coverSource = source.match(/  const RECOLLECTIONS = \[[\s\S]*?\n  \];/)[0];
const wovenSource = source.match(/  const WOVEN = \{[\s\S]*?\n  \};/)[0];
const untoldSource = source.match(/  const UNTOLD = \{[\s\S]*?\n  \};/)[0];
const story = JSON.parse(readFileSync(new URL("../depths-shell.json", import.meta.url), "utf8"));
const followSource = source.match(/  const Follow = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
assert.ok(followSource, "production scroll-follow controller exists");
const followScript = new vm.Script(followSource + "\nglobalThis.follow = Follow;");
for (const key of ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]) {
  const listeners = new Map();
  const sceneEl = { scrollHeight: 1000, clientHeight: 200, scrollTop: 100, addEventListener: (type, fn) => listeners.set(type, fn) };
  let scrollTop = 100;
  Object.defineProperty(sceneEl, "scrollTop", { get: () => scrollTop, set: (value) => { scrollTop = Math.max(0, Math.min(800, value)); } });
  const context = vm.createContext({ sceneEl, pageEl: null, document: { body: { classList: { contains: () => false } } } });
  followScript.runInContext(context);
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
// E90: on an illustrated page new lines never move the one being read. An answer is only
// brought into view, and the next room begins at its head.
{
  const shown = [], pageEl = { scrollTop: 340 };
  const sceneEl = { scrollHeight: 1000, clientHeight: 200, scrollTop: 120, addEventListener() {}, lastElementChild: { scrollIntoView: ({ block }) => shown.push(block) } };
  const context = vm.createContext({ sceneEl, pageEl, document: { body: { classList: { contains: (name) => name === "on-page" } } } });
  followScript.runInContext(context);
  context.follow.stick();
  assert.deepEqual([sceneEl.scrollTop, pageEl.scrollTop, ...shown], [120, 340]);
  context.follow.showReply();
  assert.deepEqual([sceneEl.scrollTop, pageEl.scrollTop, ...shown], [120, 340, "nearest"]);
  context.follow.reset();
  assert.deepEqual([sceneEl.scrollTop, pageEl.scrollTop], [0, 0]);
}
const names = ["clearReadingControl", "armReadingControl", "readingAction", "syncReadingControl", "readScene", "showReadingPlace", "arrivalOpening", "landingLine", "shoreChoices", "waitingScene", "nextNightHint", "lastFootsteps", "landOnPage", "witness", "readThrough", "knockBack", "wovenIn", "renderNode", "renderEdge", "endingReflection", "renderEndingRecord", "edgeGates",
  "mulberry32", "setupRecollection", "recognitionAfter", "spareNote", "gainRecognition", "choose", "resolveResist", "freshNight"];
const rules = ["const RETURN_PATHS_START ", "const RESIST_STRAIN ", "const DEEP_LOCK ", "const ATTUNE ", "const WAYS_HOME ", "const isAttuned ", "const readingBox ", "const choicesOwn ", "const choicesLeft ", "function showEnding(", "function hashStr(", "const ROADS ", "const roadOf ", "const SLUICES ", "const bySluice ", "const roomDepth ", "const ECHO_GATES ", "const doorOf ", "const metBoth ", "const KNOCKED ", "const WAYS_LEFT ", "const lastVisited "].map(oneLine);
const production = rules.concat(names.map((name) => {
  const match = source.match(new RegExp(`  function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
  assert.ok(match, `production ${name} exists`);
  return match[0];
}), routeSource, replySource, bankSource, coverSource, wovenSource, untoldSource).join("\n");
const buttonListener = sourceLines.find((line) => line.includes('$("reveal-now").addEventListener'));
assert.ok(buttonListener, "full-text button is wired in production");
for (const part of ["sceneEl", "pageEl", "choicesEl"]) assert.match(source, new RegExp(`  ${part}\\??\\.?addEventListener\\("scroll", syncReadingControl`), `the button follows ${part}`);
assert.match(source, /  choicesEl\.addEventListener\("transitionend", syncReadingControl\)/, "the button looks again where the choices have come to rest");
const engine = new vm.Script([localeSource, knotSource, production, buttonListener].join("\n"));   // compiled once, run in every harness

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
    append(...els) { els.forEach((el) => this.appendChild(typeof el === "string" ? Object.assign(new Element(), { text: el }) : el)); }
    replaceChildren(...els) { this.textContent = ""; this.append(...els); }
    toggleAttribute(name, on) { this[name] = on ? "" : null; }
    querySelectorAll(selector) { return this.children.flatMap((el) => [...(el.classList.contains(selector.slice(1)) ? [el] : []), ...el.querySelectorAll(selector)]); }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    addEventListener(event, fn) { this.listeners.set(event, fn); }
    removeEventListener(event, fn) { if (this.listeners.get(event) === fn) this.listeners.delete(event); }
    getAttribute(name) { return this[name]; }
    setAttribute(name, value) { this[name] = value; }
    click() { if (!this.disabled) this.listeners.get("click")?.(); }
    focus() {}
  }
  const scene = new Element(), page = new Element(), button = new Element(), place = new Element();
  page.appendChild(scene);
  button.disabled = true;
  const lines = ["first line", "second line", "third line"].map((t) => ({ who: "n", t }));
  const node = (title) => ({ title, lines, choices: [] });
  const state = { steps: 0, visits: {}, cycle: 0, legacy: { maxRank: 0, surfaceBounces: 0, detoursSeen: [] }, observer: 1, sink: 0, dread: 0, rank: 0, echoDone: {}, attunement: 0, returnPaths: 5, maxSink: 0.5, resisted: 0, refused: 0, path: [], met: [], tried: [] };
  const context = vm.createContext({
    state, GardenPath, Hollow, landFocus: false, DATA: { start: "zero", nodes: { zero: node("entry"), A: node("junction"), Q: node("echo") }, edge: { sankLines: lines, heldLines: lines } },
    document: { createElement: () => new Element(), createElementNS: () => new Element(), body: new Element(), documentElement: {}, querySelectorAll: () => [] },
    $: (id) => id === "reveal-now" ? button : place,
    sceneEl: scene, pageEl: page, choicesEl: new Element(), readingFinish: null, sceneSkipHandler: null, revealToken: 0,
    Plate: { show: () => true, room() {}, hide() {} }, gatesOf: () => [], onboardPending: false, CHOICE_MEMORIES: {},
    descentEchoes: new Map([["B", true]]),   // one thing seen tonight, so a mirror has something to ask
    REDUCED: reduced, Preferences: { fullText: false }, RANK: { zero: 0, A: 1, Q: 17 }, WHO_CLASS: {},
    window: { setTimeout(fn, delay = 0) { timers.set(++nextTimer, { fn, at: now + delay }); return nextTimer; } },
    applyCycle: (_id, n) => n, maybeForeignDrift: (_id, n) => n, applyCycleSkin() {}, applyAtmosphere() {},
    Spiral: { save() { saves++; } }, Follow: { reset() { scene.scrollTop = 0; }, stick() {}, release() {} },
    Audio: { update() {}, breath() {}, respond() {}, setAxis() {} }, clamp01: (n) => Math.min(1, Math.max(0, n)),
    echoTruthAvail: () => true,
  });
  context.setBusy = busy => {
    context.clearReadingControl();
    scene.setAttribute("aria-busy", String(busy));
    context.syncReadingControl();
  };
  for (const [name, kind] of [["renderChoices", "normal"], ["renderEchoChoices", "echo"], ["renderEdgeChoices", "edge"]]) {
    context[name] = () => { context.setBusy(false); choices.push(kind); };
  }
  engine.runInContext(context);
  function advance(ms) {
    const end = now + ms;
    for (;;) {
      const next = [...timers.entries()].filter(([,timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
      if (!next) break;
      timers.delete(next[0]); now = next[1].at; next[1].fn();
    }
    now = end;
  }
  return { context, state, scene, page, button, choices, advance, get saves() { return saves; } };
}

// Entering a book should give Page Down to the text, and so does every page turned after it,
// by key, mouse or finger (E90). WebKit can report a closed dialog's button for one more turn.
// Keep real focus in open settings and let a walk own its heading until it ends.
for (const origin of ["cover","garden","mouse","settings","walk"]) {
  const h=harness(true), doc=h.context.document, calls=[];
  h.context.landFocus=origin!=="mouse";
  if(origin==="walk")h.context.Preferences.walk={finish(){h.context.Preferences.walk=null;}};
  doc.activeElement=origin==="garden" || origin==="settings"
    ? {closest:sel=>origin==="garden" && sel==="dialog:not([open])"} : doc.body;
  h.scene.focus=opts=>calls.push(opts.preventScroll);
  h.context.renderNode("zero"); h.advance(60000);
  h.context.renderNode("A"); h.advance(60000);
  assert.deepEqual(calls,["settings","walk"].includes(origin) ? [] : [true,true],origin);
  calls.length=0; h.context.renderEdge(); h.advance(60000);
  assert.deepEqual(calls,origin==="settings" ? [] : [true],origin+", ending");
}

// Only this night's selection can cross zero. Opening a second night
// with no new discoveries, or untying the star, leaves the cue silent.
for (const tied of ["J_soma",null]) {
  const h=harness(true);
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
// E90: that viewport is the whole illustrated page, or the text alone where there is none.
for (const frame of ["scene", "page"]) {
  const h = harness(true), view = h[frame];
  h.context.renderNode("Q"); h.advance(60000);
  const before = JSON.stringify(h.state);
  let top = 0;
  Object.assign(view, { clientHeight: 100, scrollHeight: 250 });
  Object.defineProperty(view, "scrollTop", {
    get: () => top, set: n => { top = Math.max(0, Math.min(view.scrollHeight - view.clientHeight, n)); }
  });
  view.getBoundingClientRect = () => ({ top: 0, bottom: 100, height: 100 });
  // E90: the choices follow the text on an illustrated page, so the button can say which of the two is out of sight.
  if (frame === "page") h.scene.getBoundingClientRect = () => ({ bottom: 240 - top });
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
  for (const [cut, whole] of [[30, false], [12, true], [0, true]]) {
    view.scrollHeight = view.clientHeight + cut;
    h.context.syncReadingControl(); assert.equal(h.button.disabled, whole, "a cut line calls for the button, a cut margin does not");
  }
  if (frame === "page") {
    const says = (at, height) => { top = at; view.scrollHeight = height; h.context.syncReadingControl(); return h.button.textContent; };
    h.context.choicesEl.children = [300, 360].map((end) => Object.assign(new h.scene.constructor(), { className: "hz-choice", getBoundingClientRect: () => ({ top: end - 50 - top, bottom: end - top, height: 50 }) }));
    assert.equal(says(145, 400), "選択肢を見る", "only choices are hidden");
    h.button.click(); assert.ok(top > 145, "and the button goes to them"); assert.equal(h.choices.length, 1);
    assert.equal(says(120, 400), "続きを読む", "a line of text is still hidden");
    // With every choice in sight, the last bit of margin or notice is not "more". A press would bring up nothing.
    assert.equal(says(262, 400), "読み返す");
    assert.equal(says(262, 460), "続きを読む", "something longer stands below the choices");
    // A choice on its way in stands eight pixels low, and a cut rim hides no word. Neither calls for a press that moves nothing.
    assert.deepEqual([says(253, 400), says(250, 400), says(246, 400)], ["読み返す", "読み返す", "選択肢を見る"]);
    view.scrollHeight = view.clientHeight + 12; top = 0;
    Object.assign(h.button, { textContent: "選択肢を見る", disabled: false }); h.button.click();
    assert.deepEqual([top, h.button.textContent, h.button.disabled], [0, "全文を表示", true], "a label that is out of date is put right by the press");
    // Lying down, the choices are a column of their own. The words are over; the third choice may still be out of sight.
    const column = h.context.choicesEl; let along = 0;
    Object.assign(column, { clientHeight: 100, scrollHeight: 200, getBoundingClientRect: () => ({ top: 0, bottom: 100, height: 100 }) });
    Object.defineProperty(column, "scrollTop", { get: () => along, set: n => { along = Math.max(0, Math.min(100, n)); } });
    h.context.getComputedStyle = () => ({ lineHeight: "30px", overflowY: "auto" });
    assert.equal(says(0, 250), "続きを読む", "the words come first");
    assert.equal(says(150, 250), "選択肢を見る"); h.button.click();
    assert.ok(along > 0 && top === 150, "the column moves, the words stay");
    for (let press = 0; press < 3 && h.button.textContent === "選択肢を見る"; press++) h.button.click();
    assert.deepEqual([along, h.button.textContent], [100, "読み返す"]);
    h.button.click(); assert.deepEqual([along, top], [0, 0], "both go back to their heads");
    h.context.getComputedStyle = () => ({ lineHeight: "30px", overflowY: "visible" });
    assert.equal(says(150, 250), "読み返す", "a column that shows everything hides nothing");
    // An ending stops at its last words. The record of the night does not come up on the same screen.
    h.scene.querySelector = (what) => { assert.equal(what, ".hz-gates"); return { previousElementSibling: { getBoundingClientRect: () => ({ bottom: 130 - top }) } }; };
    says(0, 250); h.button.click(); assert.equal(top, 44);
    h.button.click(); assert.ok(top > 100, "and the next press goes on to the record");
  }
  assert.deepEqual(h.choices, ["echo"]); assert.equal(JSON.stringify(h.state), before);
}

// E90: while the words are still coming out, they can run on below the fold. The button leads there first,
// moves nothing by itself, and brings out the rest once everything written so far is in view.
{
  const h = harness(), view = h.page;
  let top = 0;
  Object.assign(view, { clientHeight: 100, scrollHeight: 100 });
  Object.defineProperty(view, "scrollTop", { get: () => top, set: n => { top = Math.max(0, Math.min(view.scrollHeight - view.clientHeight, n)); } });
  view.getBoundingClientRect = () => ({ top: 0, bottom: 100, height: 100 });
  h.context.getComputedStyle = () => ({ lineHeight: "30px" });
  h.context.renderNode("zero"); h.advance(100);
  assert.equal(h.button.textContent, "全文を表示");
  h.scene.children.forEach((line) => { line.getBoundingClientRect = () => ({ top: 60 - top, bottom: 150 - top, height: 90 }); });
  h.scene.getBoundingClientRect = () => ({ top: -top, bottom: 160 - top, height: 160 });
  view.scrollHeight = 160;   // the first line has grown past the fold
  h.context.syncReadingControl();
  assert.equal(h.button.textContent, "続きを読む"); assert.equal(top, 0, "the page never moves by itself");
  h.button.click();
  assert.equal(top, 60); assert.equal(h.choices.length, 0, "going on is not skipping");
  assert.equal(h.button.textContent, "全文を表示");
  h.button.click(); assert.equal(h.choices.length, 1);
}

// E90: on a first visit too, touching the text brings out the rest, just like the button.
for (const at of [0, 100, 850]) for (const press of ["button", "scene"]) {
  const h = harness(); h.context.renderNode("zero"); h.advance(at);
  assert.equal(h.choices.length, 0, "nothing is skipped before the reader asks");
  const before = JSON.stringify(h.state), saves = h.saves;
  h.scene.scrollTop = 17;
  h[press].click();
  assert.equal(h.choices.length, 1, `${press}: the rest comes out at once`);
  h[press].click(); h.advance(30000);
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
  h.context.descentEchoes.set("B", true);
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
// E90: going past the core spends the six that were staked, and nothing else does. At most three of the
// rest go on into the next night, as the last page says. Three ways left bring the reader home to a lit
// door, whatever is known by then; with fewer, the record says so.
for (const [recognition, wagered, paths, kept, phrase, sceneLine] of [
  [6, true, 1, 0, "核の外周へ届いた", "first line"],
  [8, true, 5, 2, "残ったふたつは", "first line"],
  [10, true, 5, 4, "残ったうちの三つは", "first line"],
  [6, false, 4, 6, "引き返すことを選んだ", "もう一段ぶんの足場"],
  [7, false, 2, 7, "引き返すことを選んだ", "もう一段ぶんの足場"],
  [0, false, 3, 0, "灯りをひとつも持たずに", "底には、まだ指が届かない"],
  [5, false, 2, 5, "核の外周へは、六つ要る", "床板がひとつ鳴る"],
  [0, false, 1, 0, "灯りをひとつも持たずに", "肩をすぼめて"]
]) {
  for (const reduced of [false, true]) {
    const h = harness(reduced); h.state.attunement = recognition; h.state.wagered = wagered; h.state.returnPaths = paths; h.state.activeTrunk = "soma";
    h.context.DATA.nodes.A = story.nodes.A;
    let saved; h.context.Spiral.save = () => { saved = h.state.attunement; };
    h.context.renderEdge(); h.advance(100); h.button.click(); h.advance(30000);
    assert.deepEqual([h.state.attunement, saved], [kept, kept], "six are given up for the core, and only there, for good");
    const home = !wagered && paths >= 3, record = h.scene.querySelectorAll(".hz-edge-record")[0].textContent;
    assert.equal(h.scene.textContent.includes("奥から「おかえり」と、先に言われた。"), home, "three ways left open the front door");
    assert.equal(record.includes("三本以上残して帰ると"), !wagered && !home, "the record hints at it only when it was missed");
    assert.ok(record.includes(`残った戻り道${paths} / 5`) && record.includes(wagered ? "認識六つを手放した" : `認識${recognition}`), "the record tells this night as it was");
    assert.deepEqual(h.choices, ["edge"], "ending record is rendered exactly once");
    assert.ok(h.scene.children.some(p => p.classList.contains("hz-line") && p.textContent.includes(sceneLine)), "the visible ending fits the available path");
    assert.ok(h.scene.textContent.includes(phrase), "ending distinguishes reaching, choosing to return, and not reaching");
    assert.ok(h.scene.textContent.includes("身体の道"), "reflection matches the selected trunk");
    assert.equal(h.scene.querySelectorAll(".hz-edge-record").length, 1);
    assert.equal(h.button.disabled, true);
    assert.equal(h.scene.textContent.includes("次の夜へ"), kept > 0, "nothing is promised to the next night when nothing is left");
    h.context.renderNode("zero");
    assert.equal(h.state.attunement, Math.min(3, kept), "three at most are still lit when the next night begins");
  }
}
// E90: whoever takes the hand down to the core with three ways kept looks back and sees them lit, the child's or the big one's.
for (const covered of [false, true]) for (const paths of [2, 3]) {
  const h = harness(true);
  h.context.DATA.nodes.A = story.nodes.A;
  Object.assign(h.state, { attunement: 6, wagered: true, returnPaths: paths, activeTrunk: "soma", waiting: { asked: true, covered } });
  h.context.renderEdge(); h.advance(60000);
  assert.equal(h.scene.textContent.includes("振り向けば、残しておいた戻り道が、上までずっと灯っている。"), paths === 3, `the kept ways, seen from the core: ${covered} ${paths}`);
}
// E90: the five gates stand in the ending as they do at the fork, in the same order, under the same names and signs.
// Each tells how far it is: tonight's, one passed before, one still to pass, one that opens next. The one after that is nameless.
for (const [cycle, trunk, seen, told] of [
  [0, null, [], "open open tonight next veiled"],
  [1, "soma", ["B", "B_reso"], "known tonight known open next"],
  [2, "other", ["B", "B_soma", "B_reso", "B_casc"], "known known known known tonight"]
]) {
  const h = harness(true);
  h.context.DATA.nodes.A = story.nodes.A;
  Object.assign(h.state, { cycle, activeTrunk: trunk, visits: Object.fromEntries(seen.map((id) => [id, 1])) });
  h.context.renderEdge(); h.advance(60000);
  const [list, all] = h.scene.querySelectorAll(".hz-gates")[0].children, signs = vm.runInContext("StarKnot.gates", h.context);
  assert.equal(list.children.map((gate) => gate.dataset.gate).join(" "), told);
  list.children.forEach((gate, place) => {
    const road = [2, 1, 0, 3, 4][place], [sign, name] = gate.children;
    assert.equal(name.textContent, gate.dataset.gate === "veiled" ? "？" : Hollow.places.A[3][road]);
    assert.equal(sign.children[0].getAttribute("d"), signs[road], `${name.textContent}: its own sign`);
  });
  assert.equal(!!all, !/open|next|veiled/.test(told), "the last road is said to be the last");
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
// E90: the cover opens on the room visited last, and the ending promises that only when there is one.
{
  const h = harness(true), c = h.context, { state } = h, memories = vm.runInContext("RECOLLECTIONS", c), [one, two] = memories.map((m) => m.id);
  const farewell = () => { c.renderEdge(); h.advance(60000); return h.scene.querySelectorAll(".hz-edge-more")[0].textContent.includes("次に開くと、表紙の月が今夜を覚えている"); };
  c.DATA.nodes[one] = c.DATA.nodes[two] = c.DATA.nodes.A;
  for (const id of ["zero", two, one, "A"]) c.renderNode(id);
  assert.deepEqual(Object.keys(state.visits), ["zero", two, one, "A"]);
  assert.ok(farewell());
  c.renderNode("zero"); assert.ok(!farewell(), "last night's room is not tonight's");
  c.renderNode(two); assert.ok(farewell());
  assert.deepEqual(Object.keys(state.visits), [one, "A", "zero", two], "a room visited again is the latest one");
  c.Spiral.blocked = "device"; assert.ok(!farewell(), "a night that was not saved is not remembered"); c.Spiral.blocked = "";
  const parts = {}, find = (id) => parts[id] ||= { children: [], dataset: {}, style: { setProperty() {} }, appendChild(el) { this.children.push(el); }, addEventListener(_type, fn) { this.press = fn; }, setAttribute() {} };
  Object.assign(c, { $: find, storySceneFor: (id) => "art of " + id });
  Object.assign(c.document, { querySelector: (what) => what === ".hz-gate-sub" ? find("sub") : { dataset: { src: what } }, createElement: () => ({ setAttribute() {} }) });
  c.setupRecollection();
  assert.deepEqual([state.recollection.id, find("memory-moon").dataset.art], [two, "art of " + two]);
  assert.deepEqual(find("memory-caption").children.filter((label) => !label.hidden).map((label) => label.textContent), [memories.find((m) => m.id === two).label]);
}
// E90: the chapter above a place does not say the place again, whatever its capitals.
for (const [title, shown] of [["深度B — Split Moon", "深度B"], ["深度B — Someone else", "深度B　Someone else"]]) {
  const h = harness(true), kept = []; h.context.$ = () => ({ toggleAttribute() {}, replaceChildren(...els) { kept.push(...els); } });
  h.context.showReadingPlace(title, "Split moon");
  assert.equal(kept[0].textContent, shown);
}
// E90: a star that is put back is said to be left behind, not still to be chosen.
{
  const h = harness(true), { state } = h, page = h.context.document;
  class Leaf extends page.createElement().constructor { prepend(el) { this.children.unshift(el); } contains() { return true; } get lastChild() { return this.children.at(-1); } }
  page.createElement = (type) => Object.assign(new Leaf(), { tagName: type.toUpperCase() });
  const book = page.createElement("details"); state.stars = { seen: new Set(["B"]), tied: null };
  vm.runInContext("StarKnot", h.context).journal(book); book.open = true;
  const press = () => { let found; (function look(el) { if (el.onclick) found = el; el.children.forEach(look); })(book); found.onclick(); return book.children[0].textContent; };
  assert.ok(book.children[0].textContent.includes("記憶をひとつ選ぶ"));
  assert.ok(!press().includes("置いていく")); assert.equal(state.stars.tied, "B");
  assert.ok(press().includes("置いていくことにした")); assert.equal(state.stars.tied, null);
}

// A choice's immediate consequence belongs to this first arrival only. Exercise
// the real renderer so skipping, delayed callbacks, revisits and source mutation
// cannot silently repeat it or replace another scene's opening.
const catalog = JSON.parse(readFileSync(new URL("../locales/en.json", import.meta.url), "utf8")), english = catalog.strings;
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
    const { t, sub, name, ask: marker, ...cost } = ask;
    assert.ok(marker && english[t] && english[sub] && english[name], "the third gate has words and a name of its own");
    assert.deepEqual({ ...cost, t, sub }, { ...base.choices.find(o => o.to === "reborn"), t, sub });
    assert.equal(threshold.choices.length, base.choices.length + 1);
    assert.equal(threshold.lines[1].t === "the cup", origin === "Omega");
    if (origin === "Omega") assert.equal(threshold.lines[0].landing, threshold.lines[0].t);
    assert.equal(c.waitingScene("reborn", story.nodes.reborn, { from: origin }), story.nodes.reborn);
    assert.ok(!state.waiting.asked, "just seeing the option does not commit the question");
    const reunion = c.waitingScene("reborn", story.nodes.reborn, { from: origin, ask: true });
    assert.ok(english[c.nextNightHint()]);
    assert.match(reunion.lines[0].t, covered ? /約束した手/ : /って言った人/);
    assert.ok(reunion.lines.every(l => english[l.t]));
    assert.equal(reunion.choices, story.nodes.reborn.choices);
    // E90: what is held out under the desk comes from tonight's road. The laces are a discovery once, a habit after.
    const reunions = [null, "soma", "reso", "casc", "other"].map((road) => {
      state.activeTrunk = road;
      return c.waitingScene("reborn", story.nodes.reborn, { from: origin, ask: true }).lines.map((l) => l.t);
    });
    assert.ok(new Set(reunions.map((lines) => lines[1])).size === 5 && reunions.flat().every((t) => english[t]), "every road leaves something of its own");
    assert.ok(covered || /結び直した紙コップ/.test(reunions[3][1]) && story.nodes.S_casc.lines[2].t.startsWith("結び直した線"), "a string that was tied again on the way is not cut under the desk");
    assert.equal(reunions[0][4] === reunion.lines[4].t, covered, "the laces are discovered once");
    state.activeTrunk = null; state.met.length = 1;
    const steps = new Set();
    for (const wager of [false, true]) for (const home of [false, true]) {
      state.wagered = wager;
      state.attunement = 8;
      state.returnPaths = home ? 3 : covered ? 0 : origin === "below" ? 1 : 2;
      state.keepsake = { cycle: state.cycle, ending: "shore" };
      c.renderEdge(); h.advance(60000);
      const last = c.lastFootsteps(wager, covered, home);
      steps.add(last);
      const few = ["もう一本も残っていなかった", "残った戻り道は一本", "残った戻り道は二本"].findIndex((t) => h.scene.textContent.includes(t));
      assert.equal(few, wager || home ? -1 : state.returnPaths, "too few ways are counted before the one pair of shoes");
      assert.ok(h.scene.querySelectorAll(".hz-line").every((p) => p.textContent && !p.textContent.includes("undefined")));
      assert.ok(english[last]);
      assert.equal(h.scene.children[wager ? 1 : 0].textContent, "shore");
      if (wager) assert.match(h.scene.children[0].textContent, /灯った六つを、ひとつずつ手放す/);
      assert.equal(h.scene.children.filter(p => p.textContent === last).length, 1);
      assert.ok(!h.scene.textContent.includes("先に言われた"), "whoever was waiting tells the way home instead");
    }
    assert.equal(steps.size, 3, "coming home with three ways left is told differently; past the core it makes no difference");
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
    // On foot the first caption is what is seen on arriving: the child's question, or else the boat.
    const captions = zero.lines.filter(l=>l.landing);
    assert.equal(captions.length,!asked && covered ? 2 : 1);
    assert.match(captions[0].landing,asked ? /あの子|誰が来る/ : /あの紙舟/);
    assert.ok(captions.every(l=>english[l.landing]));
    const costs = node => Array.from(node.choices,({t,sub,...cost})=>cost);
    assert.deepEqual(costs(zero),costs(story.nodes.zero));
    if (from==="zero_hold") {
      const held = c.waitingScene(from,story.nodes[from]);
      if (asked) assert.match(held.lines[0].landing,/もうひとつ手が重なる/);
      else assert.equal(held,story.nodes[from]);
    }
    const arrival = c.waitingScene("A",story.nodes.A,{from});
    const line = arrival.lines[0];
    if (covered === (from==="zero_hold")) assert.match(line.t,covered ? /また灯/ : /また声/);
    else assert.equal(line.t,reply);
    assert.ok(english[line.t]);
    assert.equal(line.landing,line.t);
    assert.equal(arrival.lines.filter(l=>l.t.includes("机の下をのぞく")).length,asked && from==="zero" ? 1 : 0);
    assert.equal(arrival.choices,story.nodes.A.choices);
    assert.equal(state.lantern,null);
    assert.equal(state.waiting.lantern,undefined);
    // E90: a night that hid the light and never looked round begins again with the warmth of that hand, and nothing else changes.
    const again = c.waitingScene("zero",story.nodes.zero);
    if (from==="zero") assert.equal(again,story.nodes.zero);
    else {
      const felt = again.lines.filter((l,i)=>l!==story.nodes.zero.lines[i]);
      assert.equal(felt.length,2);
      assert.match(felt[0].t,/節の太い手のぬくもり/); assert.match(felt[1].t,/底で振り向いて/);
      assert.ok(felt.every(l=>english[l.t]) && english[felt[0].landing]);
      assert.equal(again.choices,story.nodes.zero.choices);
    }
  }
}
// E90: what the child asks for in room zero is answered in the very next room, and nowhere else: hide the light and
// a hand comes to meet yours, call back and the shoes under the desk are still warm. The way back is told as it closes.
for (const asked of [true, false]) for (const hide of [true, false]) {
  const h = harness(true), { context: c, state } = h, told = [];
  Object.assign(c.DATA.nodes, story.nodes);
  Object.assign(state, { steps: 1, waiting: { asked, covered: !hide } });
  c.renderNode("zero");
  for (const gate of [story.nodes.zero.choices[hide ? 1 : 0], ...(hide ? story.nodes.zero_hold.choices : []), story.nodes.A.choices[1]]) {
    c.choose(gate); told.push(h.scene.textContent);
  }
  assert.equal(state.id, "B_soma");
  assert.deepEqual(told.map((page) => /もうひとつ手が重なる|机の下をのぞく/.test(page)), told.map((_, i) => asked && i === 0));
  assert.deepEqual([state.returnPaths, told[0].split("戻り道が一本").length - 1], hide ? [4, 1] : [5, 0]);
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
      const consequence = h.context.arrivalOpening(from, to, arrival.deep);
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
      const untold = vm.runInContext("UNTOLD", h.context)[from + ">" + to][arrival.deep ? 1 : 0].split("|")[0];
      assert.equal(h.scene.children[0].getAttribute("data-untold") || "", untold, "the walk knows what its short line leaves out");
      assert.equal(JSON.stringify(story.nodes[to]), original, "canonical story data is never overwritten");
      assert.equal(h.state.attunement, 0, "rendering consequences does not award recognition");
      assert.equal(h.state.returnPaths, 5, "rendering consequences does not spend ways back");
      h.context.renderNode(to, arrival); h.advance(60000);
      assert.equal(h.scene.children[0].textContent, consequence, "E90: the same gate is answered on every visit");
      h.context.renderNode(to); h.advance(60000);
      assert.equal(h.scene.children[0].textContent, story.nodes[to].lines[0].t, "a revisit by no gate keeps the room's own opening");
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
  assert.equal(h.scene.children[0].textContent, h.context.arrivalOpening("B_soma", "D_soma", true), "E90: later nights answer the gate too");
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
  ["S_reso", "Y_reso", /八つ目は、ただの丸/, /コップを返した/],
  ["Y_reso", "Z", /指をほどいても/, /水がもう一度/]
]) {
  for (const loop of [0, 1]) {
    for (const choice of story.nodes[from].choices.filter(c => c.kind === "descend")) {
      const h = harness(true);
      h.state.cycle = loop; h.context.DATA.nodes[to] = story.nodes[to];
      h.context.renderNode(to, { from, kind: choice.kind, deep: choice.deep === true, door: story.nodes[from].choices.indexOf(choice) });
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
// E90: whichever gate is taken on the five roads, the next room begins with one answer to it, a line on the page and
// a shorter one for the walk, then tells its own page. The rim read on the shore needs none: the next page is itself
// the answer. The rooms before the fork and past the last mirror have none; a side road answers like any other room.
const passing = harness(true);
Object.assign(passing.context.DATA.nodes, story.nodes);
for (const [from, room] of Object.entries(story.nodes)) {
  if (/^(zero|zero_hold|A|Z|Omega|below|reborn)$/.test(from)) continue;
  const answers = [], h = passing;
  for (const gate of room.choices.filter((c) => c.kind === "descend" && !(from === "S_reso" && c.deep))) {
    Object.assign(h.state, { id: from, visits: {}, tonight: null, rejoin: null });
    h.context.choose(gate);
    const told = h.scene.children.map((p) => p.textContent), own = story.nodes[h.state.id].lines.map((l) => l.t);
    assert.deepEqual(h.scene.children.flatMap((p, i) => p.getAttribute("data-landing") ? [i] : []), [0], `${from}: one answer, at the head`);
    assert.ok([own.length, own.length - 1].includes(told.length - 1), `${from}: at most one line of the room gives way`);
    assert.deepEqual(told.slice(1), own.slice(1 - told.length), `${from}: the room goes on with its own page`);
    answers.push(told[0], h.scene.children[0].getAttribute("data-landing"));
  }
  assert.equal(new Set(answers).size, answers.length, `${from}: each gate has its own answer`);
}
// E90: the road of twenty-six rooms is walked in nights. Each keeps the same bones and the order of the letters and
// shows about half of them, whichever gates are taken; six nights leave no room unseen.
{
  const h = harness(true), { context: c, state } = h, ladder = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  Object.assign(c.DATA.nodes, story.nodes);
  for (let night = 1; night <= 6; night++) {
    const walked = [];
    for (c.renderNode("zero"); state.id !== "Omega"; ) {
      const gates = story.nodes[state.id].choices.filter((gate) => !gate.back);
      c.choose(gates[/^(zero|A)$/.test(state.id) ? 0 : (night + walked.length) % gates.length]);
      if (ladder.includes(state.id)) walked.push(state.id);
    }
    assert.deepEqual(walked, ladder.filter((id) => walked.includes(id)), `night ${night}: in order, no room twice`);
    assert.ok([..."ABCDEJKMQYZ"].every((id) => walked.includes(id)), `night ${night}: the bones never change`);
    assert.ok(walked.length > 12 && walked.length < 18, `night ${night}: about half the road (${walked.length})`);
  }
  assert.deepEqual(ladder.filter((id) => !state.visits[id]), [], "nothing is left out for good");
}
// E90: the four roads that meet the rooms of letters at Z each bring a strand of their own, in place of the two lines of reasoning.
{
  const h = harness(true), { context: c, state } = h, own = story.nodes.Z.lines.map((l) => l.t), strands = [];
  c.DATA.nodes.Z = story.nodes.Z;
  for (const trunk of ["deep", "soma", "reso", "casc", "other"]) {
    state.activeTrunk = trunk; c.renderNode("Z"); h.advance(60000);
    const told = h.scene.children.map((p) => p.textContent), strand = told.filter((t) => !own.includes(t));
    if (trunk === "deep") assert.deepEqual(told, own);
    else { assert.equal(told.length, own.length - 2); assert.equal(strand.length, 1); assert.ok(english[strand[0]]); strands.push(strand[0]); }
  }
  assert.equal(new Set(strands).size, 4);
}
// Someone in the house knocks on the wall after the shadow was asked. The first gate of that room can knock back: other
// words, the same way on at the same price, and the next room begins with the one who held their breath.
for (const asked of [true, false]) {
  const h = harness(true), { context: c, state } = h, ways = ({ t, sub, name, knock, ...way }) => way;
  Object.assign(c.DATA.nodes, story.nodes);
  c.renderNode("E"); c.choose(story.nodes.E.choices[asked ? 0 : 1]);
  const own = story.nodes[state.id].choices, gates = [...state.node.choices], answer = "向こうで、誰かが息をのんだ。";
  assert.deepEqual(gates.map(ways), own.map(ways));
  assert.deepEqual(gates.map((gate) => !!gate.knock), own.map((_, i) => asked && !i));
  if (asked) assert.ok([gates[0].t, gates[0].sub, gates[0].name].every((words) => english[words]));
  c.choose(gates[0]); h.advance(60000);
  assert.equal(h.scene.children[0].textContent.endsWith(answer), asked);
}
// E90: a mirror may only ask for what was really shown tonight: not for a page that was worded differently this time,
// and not for the fork, where every night begins.
{
  const h = harness(true), { context: c, state } = h, known = () => Object.fromEntries(c.descentEchoes);
  Object.assign(c.DATA.nodes, story.nodes);
  const read = (...rooms) => rooms.forEach((id) => { c.renderNode(id); h.advance(60000); });
  read("zero", "A"); c.renderNode("J_soma");
  assert.deepEqual(known(), { J_soma: false }, "a page is known once all of it is out");
  assert.ok(!state.stars.seen.has("J_soma"));
  h.advance(60000);
  assert.deepEqual(known(), { J_soma: true });
  assert.ok(state.stars.seen.has("J_soma"), "what was read can be taken into the next night, like what was touched");
  c.applyCycle = (_id, node) => ({ ...node, lines: [{ who: "n", t: "in other words" }] });
  read("N_soma", "J_soma");
  assert.deepEqual(known(), { J_soma: true, N_soma: false }, "what was shown once tonight stays known");
  c.renderNode("zero");
  assert.equal(c.descentEchoes.size, 0, "a new descent starts a fresh recall pool");
  assert.equal(state.visits.J_soma, 2, "older visits remain in the spiral");
}
// While walking, a room is known once it has been listened to. With nothing to ask for, the mirror stays dark and lets the walker by.
for (const heard of [false, true]) {
  const h = harness(true), { context: c, state } = h;
  Object.assign(c.DATA.nodes, story.nodes); c.Preferences.walk = {};
  for (const id of ["zero", "N"]) c.renderNode(id);
  if (heard) c.witness("N", h.scene.textContent);
  for (const mirror of ["Q", "Z"]) {
    c.renderNode(mirror); h.advance(60000);
    assert.equal(h.choices.at(-1), heard ? "echo" : "normal", `${mirror}: ${heard ? "asks" : "asks nothing"}`);
    assert.equal(h.scene.children[0].textContent.startsWith("鏡は暗いまま"), !heard);
    assert.equal(state.attunement, 0);
  }
}
// In either language the words a mirror quotes are words of the page they come from, or no reader could be asked for them.
for (const language of ["ja", "en"]) {
  const h = harness(true), c = h.context;
  Object.assign(c, { catalog }); Object.assign(c.DATA.nodes, story.nodes);
  if (language === "en") vm.runInContext("Locale.install(catalog); Locale.select('en');", c);
  const lost = [...vm.runInContext("Object.keys(ECHO_BANK)", c)].filter((id) => { c.renderNode(id); h.advance(60000); return id !== "A" && !c.descentEchoes.get(id); });
  assert.deepEqual(lost, [], `${language}: rooms whose memory is not on their page`);
  // E90: a line someone else left says so, in the language of the page.
  c.maybeForeignDrift = (_id, node) => ({ ...node, lines: [...node.lines, { who: "scrawl", t: "……まだ、読んでるの？", foreign: true }] });
  c.renderNode("D"); h.advance(60000);
  const mark = "ほかの夜に、誰かが残した一行";
  assert.equal(h.scene.children.at(-1).dataset.mark, language === "en" ? english[mark] : mark);
}
