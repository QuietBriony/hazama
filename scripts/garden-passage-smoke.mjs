// Run the shipped passage against the same minimal controls as the static shell.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
const js = read("slice.js"), html = read("index.html");
const en = JSON.parse(read("locales/en.json")).strings;
const passage = js.match(/  const Music = \(\(\) => \{[\s\S]*?  const Passage = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const pitches = [174, 285, 396, 417, 528, 639, 741, 852, 963];
const assets = new Set();

function element() {
  return {
    children: [], dataset: {}, style: {},
    get firstElementChild() { return this.children[0]; },
    setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; },
    appendChild(child) { this.children.push(child); }, replaceChildren() { this.children = []; },
    querySelector() { return this.children.find(c => c["aria-current"] === "true"); },
    showModal() { this.open = true; }, close() { this.open = false; },
    addEventListener() {}, append() {}, focus() {}
  };
}
function harness(old = false) {
  const dom = new Map([...html.matchAll(/ id="([\w-]+)"/g)].map(([, id]) => [id, element()]));
  const $ = id => dom.get(id);
  for (const [, view] of html.matchAll(/data-view="([\w-]+)"/g)) {
    $("path-views").appendChild({ ...element(), dataset: { view }, textContent: view });
  }
  if (old) dom.delete("path-views");
  const notes = [], state = {}, Audio = {
    on: false, playing: false, volume: 1, setGarden() {},
    start() { this.on = this.playing = true; }, toggle() { this.playing = !this.playing; },
    dispose() { this.on = this.playing = false; }, chime(hz) { notes.push(hz); }
  };
  let time = 0, dives = 0;
  const context = {
    $, state, Audio, Preferences: { sound: true }, REDUCED_UNLOCK_MS: 300, entered: false,
    window: { ...element(), AudioContext: true }, document: { ...element(), createElement: element },
    performance: { now: () => time }, tr(s) { assert.ok(en[s], "missing translation: " + s); return s; },
    enter() { dives++; }, confirmThen() { dives++; }, descendAgain() {}
  };
  const walk = vm.runInNewContext(passage + "\nPassage", context);
  const click = control => {
    const button = typeof control === "string" ? $("path-" + control) : control;
    assert.ok(!button.hidden && !button.disabled);
    time += 350;
    button.onclick();
    assets.add($("path-art").src);
  };
  return { $, click, walk, Audio, state, notes, get dives() { return dives; } };
}

assert.equal(harness(true).walk, null, "a legacy title must still load");
const lines = new Set();
for (const [i, pitch] of pitches.entries()) {
  const h = harness(), { $, click, walk, state, notes } = h;
  walk.open();
  assert.equal(notes.at(-1), 396);
  click("map");
  assert.equal($("path-grid").children.length, 9);
  click($("path-grid").children[i]);
  assert.equal(notes.at(-1), pitch);
  if (pitch === 528) {
    for (const view of $("path-views").children) click(view);
    for (const choice of ["go", "back"]) {
      click("station");
      click(choice);
      assert.equal(notes.at(-1), choice === "go" ? 528 : 852);
      click("go");
      assert.ok($("path-art").src.endsWith("528-far_shore.webp"));
      assert.equal(h.dives, 0);
    }
  }
  click("go");
  click("map");
  click($("path-grid").children[(i + 1) % 9]);
  click("back"); click("map"); click("hear");
  assert.equal(notes.at(-1), pitch, "previewing another garden must not replace the carried note");
  for (let j = 0; j < 6; j++) click("go");
  assert.equal(notes.at(-1), pitch);
  assert.equal(h.dives, 0);
  click("go");
  assert.equal(h.dives, 1);
  state.garden = state.fromGarden;
  assert.equal(state.garden.hz, pitch);
  assert.ok(en[state.garden.echo]);
  state.waiting = { covered: i % 2 === 0 };
  walk.open({ attuned: i === 8 });
  assert.equal(notes.at(-1), pitch);
  assert.equal($("passage").dataset.step, i === 8 ? "9" : i % 2 ? "8" : "7");
  lines.add($("path-keepsake").textContent);
  click("map"); click($("path-grid").children[(i + 1) % 9]); click("go");
  assert.equal($("path-keepsake").textContent, state.garden.homecoming, "the return line belongs to the last descent");
  click("close");
  assert.equal(h.dives, 1);
}
assert.equal(lines.size, 9);
{
  const { walk, state, Audio, $, click } = harness();
  state.activeTrunk = "other";
  walk.open({ attuned: false });
  assert.ok($("path-keepsake").hidden);
  Audio.playing = false;
  Audio.onChange();
  assert.equal($("path-sound").textContent, "音を再開");
  assert.ok($("path-hear").disabled);
  click("sound");
  assert.ok(Audio.playing && !$("path-hear").disabled);
  click("station"); click("back"); click("go");
  assert.equal($("passage").dataset.step, "8");
  assert.deepEqual(state, { activeTrunk: "other" });
}

const optional = vm.runInNewContext(read("sw.js").split('self.addEventListener("install"')[0] + "\nOPTIONAL_PRECACHE_URLS");
assert.equal(assets.size, 18);
assert.deepEqual(new Set(optional.filter(url => url.startsWith("assets/gardens/"))), assets);
for (const file of assets) assert.equal(readFileSync(file).toString("ascii", 8, 12), "WEBP", file);
console.log("garden passage smoke PASS (9 notes and returns, station, retry, legacy shell, 18 offline pictures)");
