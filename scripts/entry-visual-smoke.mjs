// E47: entry art, bounded camera motion, the three ways in, story art and the picture for screens without a canvas.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("slice.js", "utf8");
const css = readFileSync("slice.css", "utf8");
const sw = readFileSync("sw.js", "utf8");
// E90: one painting, baked tall and wide. Its box has no object-fit, so any other shape would stretch the traveller.
const title = html.match(/<div class="hz-entry-space">\s*<div class="hz-title-art">\s*<picture>([\s\S]*?)<\/picture>\s*<i id="memory-moon"[^>]*><\/i>\s*<\/div>\s*<\/div>/)?.[1];
assert(title, "only the painting and its moon are inside the camera");
const boxes = [...css.matchAll(/\.hz-title-art \{[^}]*aspect-ratio:(\d+)\/(\d+)/g)].map(([, w, h]) => w / h);
for (const [i, [tag, asset]] of [
  [/<img src="([^"]+)"/, "assets/hazama-title-e90.webp"],
  [/<source media="\(orientation:landscape\)" srcset="([^"]+)"/, "assets/hazama-title-wide-e90.webp"]
].entries()) {
  assert.equal(title.match(tag)?.[1], asset, "initial HTML uses the adopted image");
  const bytes = readFileSync(asset);
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ");
  assert(bytes.length < 150000, "each title picture stays below 150 KB");
  assert(sw.includes(`"${asset}"`), "offline shell includes the entry");
  assert.equal((bytes.readUInt16LE(26) & 0x3fff) / (bytes.readUInt16LE(28) & 0x3fff), boxes[i], `${asset} has the shape of its box`);
}
const camera = css.match(/body:not\(\.reading-comfort\) \.hz-entry-space \{([^}]+)\}/)?.[1];
assert(camera?.includes("hz-entry-descent 36s ease-out 1 both"), "finite one-pass camera, no endless sway");
assert(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*body:not\(\.reading-comfort\) \.hz-entry-space/.test(css), "reduced motion and reading comfort are opt-outs");
assert(css.includes("body.entry-motion-paused .hz-entry-space { animation-play-state: paused; }"));
assert(js.includes('document.addEventListener("visibilitychange", syncEntryMotion)'));
assert(js.includes('window.addEventListener("pageshow", syncEntryMotion)'));
// E90: two fingers may enlarge every scene. Only the two thumb circles keep all touches to themselves.
assert.deepEqual([...css.matchAll(/([^{}]+)\{[^{}]*touch-action:\s*none/g)].map(([, name]) => name.trim().split("\n").at(-1)), ["#stroll-pad", "#hollow-pad"]);

// E90: three ways in. None can be pressed until the story is loaded, and a walk this browser cannot run never shows.
// An English visitor waits for the English words as well, but not for ever: offline the doors open without them.
{
  const menu = html.match(/<div class="hz-crossroads">([\s\S]*?)<div class="hz-gate-settings">/)?.[1] || "";
  const ways = [...menu.matchAll(/<button id="([^"]+)"([^>]*)>[\s\S]*?<span data-i18n>([^<]+)<\/span>/g)]
    .map(([, id, attributes, label]) => ({ id, label, hidden: / hidden\b/.test(attributes), disabled: / disabled\b/.test(attributes) }));
  assert.deepEqual(ways.map(way => way.label), ["庭から歩く", "地下を歩く", "物語を読む"]);
  assert(ways.every(way => way.disabled) && ways[0].hidden && ways[1].hidden && !ways[2].hidden);
  const start = js.slice(js.lastIndexOf("\n", js.lastIndexOf("loadData()")), js.lastIndexOf('window.removeEventListener("error", stuck);'));
  const underground = js.match(/    function begin\(\)\{Preferences\.walk=api;[\s\S]*?\n    gate\.onclick=[^\n]+/)?.[0];
  assert(start && underground);
  for (const walks of [true, false]) {
    const page = Object.fromEntries(ways.map(way => [way.id, { ...way, addEventListener(type, fn) { this.onclick = fn; } }])), opened = [], arrivals = [];
    const Preferences = {}, $ = id => page[id] || null, nothing = () => {}; let saving = 0;
    const enter = () => { opened.push(Preferences.walk ? "walk" : "book"); };
    const DepthWalk = walks ? vm.runInNewContext(`(() => { let firstReply; ${underground}; return { enable }; })()`, {
      gate: page["gate-depth"], resume: {}, api: {}, entered: false, Preferences, Plate: { hide: nothing }, document: { body: { matches: () => false } }, enter
    }) : null;
    vm.runInNewContext(start, {
      $, enter, DepthWalk, Passage: walks ? { open: () => { opened.push("garden"); } } : null, gateEl: { setAttribute: nothing },
      loadData: () => new Promise(done => { arrivals.push(done); }), Spiral: { load: () => false },
      window: { __hazamaArmRetry: text => { opened.push(text); } },
      English: { wanted: walks, load: () => new Promise((_, fail) => { arrivals.push(() => fail(Error("offline"))); }) },
      applyCycleSkin: nothing, setupLanguage: nothing, setupListening: nothing, Glitch: { update: nothing, start: nothing }, registerSlicePWA: () => { saving++; }
    });
    const open = () => Object.values(page).filter(way => !way.hidden && !way.disabled);
    assert.equal(arrivals.length, walks ? 2 : 1, "English is fetched only for those who read it");
    const settle = () => new Promise(setImmediate);
    await settle();
    for (const next of arrivals) {
      assert.deepEqual([open(), saving], [[], 0], "a door opens before its story is there, or the offline copy takes the line");
      next(); await settle();
    }
    assert.equal(saving, 1, "the offline copy is made once the doors are open");
    for (const way of open()) { Preferences.walk = null; way.onclick(); }
    assert.deepEqual(opened, walks ? ["garden", "walk", "book"] : ["book"], "each entrance leads where it says");
  }
}

// E90: without a drawing surface every page and both endings keep their frame and show one still picture.
{
  const source = js.match(/  const kinOf = [\s\S]*?\n  const Plate = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
  assert(source, "the page has its own scene");
  for (const getContext of [undefined, () => null, () => { throw Error("lost"); }]) {
    const classes = new Set(), timers = [];
    const canvas = { getContext, classList: { add() {}, remove() {} } };
    const body = { dataset: { scene: "" }, classList: { add: (...n) => n.forEach(x => classes.add(x)), remove: (...n) => n.forEach(x => classes.delete(x)) } };
    let synced = 0;
    const context = vm.createContext({
      $: (id) => id === "page-plate" ? canvas : null, document: { body, addEventListener() {} }, window: { addEventListener() {} },
      state: { id: "A", visits: {}, activeTrunk: null }, REDUCED: false, Preferences: {}, hashStr: () => 1, syncStoryArt: () => { synced++; },
      Hollow: { places: { A: ["a", "b"] }, plan: () => ({}) }, paintHollow: () => { throw Error("no view"); },
      setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout() {}, cancelAnimationFrame() {}, requestAnimationFrame: () => 1
    });
    vm.runInContext(`${source}; globalThis.plate = Plate;`, context);
    context.plate.room("A", [{}, {}]); timers.forEach(fn => fn());
    assert.equal(body.dataset.scene, "lake"); assert(classes.has("on-page") && synced === 1);
    body.dataset.scene = "ember"; synced = 0;
    context.plate.room("A", [{}, {}]);
    assert.equal(body.dataset.scene, "ember", "an illustrated chapter keeps its own picture"); assert.equal(synced, 0);
    assert.equal(context.plate.show(false), false);
    assert.equal(body.dataset.scene, "lake"); assert(classes.has("on-page") && classes.has("on-shore"), "the ending keeps its layout");
  }
}
console.log("entry-visual smoke PASS (adopted art, finite motion, opt-outs, offline, canvas-free pages)");

// Story art is selected by place, not accumulated pressure. It must leave every
// other route/ending alone and remain available when the installed app is offline.
const scenePicker = js.match(/function storySceneFor\(id, visits\) \{[\s\S]*?\n  \}/)?.[0];
assert(scenePicker);
const sceneFor = vm.runInNewContext(`(${scenePicker})`);
const nodes = JSON.parse(readFileSync("depths-shell.json", "utf8")).nodes;
for (const id of Object.keys(nodes)) {
  const fixed = { C: "rain-door", M_reso: "rain-cup", J_soma: "water", N_soma: "ember" };
  assert.equal(sceneFor(id, 1), id === "J" ? "park-gate" : fixed[id] || "");
  assert.equal(sceneFor(id, 2), id === "J" ? "park-seat" : fixed[id] || "");
}
assert.equal(sceneFor(undefined), "", "initial atmosphere has no story art");
// E90: the body road is painted like its neighbours. Its two pictures belong to the memories on the title.
{
  const line = js.match(/    document\.body\.dataset\.scene = (.*);/)[1];
  const shown = (id, node) => { const document = { body: { dataset: {} } };
    return vm.runInNewContext(line, { document, node, state: { id, visits: { [id]: 1 } }, storySceneFor: sceneFor }); };
  for (const id of ["J_soma", "N_soma"]) assert.deepEqual([shown(id, {}), !!sceneFor(id, 1)], ["", true]);
  assert.deepEqual([shown("C"), shown("J"), shown("M_reso"), shown("B")], ["rain-door", "park-gate", "rain-cup", ""]);
}
const images = {
  lake: "assets/hazama-descent-drift-e90.webp",
  water: "assets/hazama-body-water-e57.webp", ember: "assets/hazama-body-ember-e57.webp",
  "park-gate": "assets/hazama-park-gate-e62.webp", "park-seat": "assets/hazama-park-seat-e62.webp",
  "rain-cup": "assets/hazama-rain-cup-e68.webp",
  "rain-door": "assets/hazama-rain-door-e66.webp"
};
const sizes = {};
for (const [scene, file] of Object.entries(images)) {
  const image = readFileSync(file);
  sizes[scene] = image.length;
  assert.equal(image.toString("ascii", 0, 4), "RIFF");
  assert.equal(image.toString("ascii", 8, 12), "WEBP");
  assert(sw.includes(`"${file}"`) && html.includes(`data-src="${file}"`) && !html.includes(` src="${file}"`));
  assert(css.includes(`${scene === "lake" ? "body" : "body:not(.surfaced):not(.omega)"}[data-scene="${scene}"]`), "endings override story art");
}
assert(sizes.water + sizes.ember < 500000, "the two body illustrations together stay below 500 KB");
assert(sizes["park-gate"] + sizes["park-seat"] < 250000, "both views of the park stay below 250 KB together");
assert(css.includes(".hz-story-art { transition: none; }"), "reduced motion keeps the art still");
const syncArt = js.match(/function syncStoryArt\(\) \{[\s\S]*?\n  \}/)?.[0];
assert(syncArt);
const imageStates = [
  { dataset: { sceneArt: "water", src: "water.webp" }, hasAttribute() { return !!this.src; }, complete: true, naturalWidth: 1536 },
  { dataset: { sceneArt: "ember", src: "ember.webp" }, hasAttribute() { return !!this.src; }, complete: false, naturalWidth: 0 }
];
const body = { dataset: { scene: "ember" } };
const artContext = vm.createContext({ document: { body, querySelectorAll: () => imageStates } });
vm.runInContext(`${syncArt}; syncStoryArt();`, artContext);
assert.equal(imageStates[1].src, "ember.webp", "entering the scene requests its illustration");
assert.equal(imageStates[0].src, undefined, "other scenes do not request an illustration");
assert.equal(imageStates[1].hidden, true, "pending and broken images stay hidden");
imageStates[1].complete = true;
vm.runInContext("syncStoryArt();", artContext);
assert.equal(imageStates[1].hidden, true, "failed image keeps the reading space");
imageStates[1].naturalWidth = 1536;
vm.runInContext("syncStoryArt();", artContext);
assert.equal(imageStates[1].hidden, false, "late load opens this scene's art");
// E90: a phone may take the drawing surfaces away while the game lies in the background. Whatever is on screen is painted
// again once, after the return: also when only the loss was reported, never while the page is still hidden.
{
  const code = js.match(/  let surfaceLost = false[\s\S]*?  document\.addEventListener\("visibilitychange", \(\) => \{ if \(surfaceLost[^\n]*\n/)?.[0];
  assert(code, "the repaint after a lost surface is extractable");
  const heard = {}, timers = new Map(); let painted = 0, garden = 0, next = 0;
  const document = { hidden: false, addEventListener: (type, fn) => { heard[type] = fn; } };
  const later = (fn) => { timers.set(++next, fn); return next; };
  vm.runInNewContext(code, { document, calmed: () => { painted++; }, Passage: { repaint: () => { garden++; } }, clearTimeout: (id) => timers.delete(id),
    window: { setTimeout: later, addEventListener: (type, fn, capture) => { assert.equal(capture, true, "canvas events do not bubble"); heard[type] = fn; } } });
  const pass = () => { for (const [id, fn] of [...timers]) { timers.delete(id); fn(); } };
  heard.visibilitychange(); pass(); assert.equal(painted, 0, "an ordinary return paints nothing twice");
  heard.contextlost(); heard.contextrestored(); heard.contextrestored(); pass(); assert.deepEqual([painted, garden], [1, 1], "one repaint for all surfaces");
  document.hidden = true; heard.contextlost(); pass(); assert.equal(painted, 1, "nothing is painted in the background");
  document.hidden = false; heard.visibilitychange(); pass(); assert.deepEqual([painted, garden], [2, 2], "the return alone is enough");
  heard.visibilitychange(); pass(); assert.equal(painted, 2);
}
console.log("story art smoke PASS (park visits, route isolation, offline assets, image budgets, ending/motion guards)");
