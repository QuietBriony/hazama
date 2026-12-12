// E47: entry art, bounded camera motion and the existing four depth/ending variations.
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("slice.js", "utf8");
const css = readFileSync("slice.css", "utf8");
const sw = readFileSync("sw.js", "utf8");
const asset = "assets/hazama-descent-entry-e47.webp";
const bytes = readFileSync(asset);
assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
assert(statSync(asset).size < 1300000, "lossless entry stays below the agreed 1.3 MB budget");
assert(html.includes(`src="${asset}"`), "initial HTML uses the adopted image");
assert(sw.includes(`"${asset}"`), "offline shell includes the entry");
assert(/class="hz-entry-space"[^>]*>\s*<img class="hz-bg-descent"/.test(html), "only the entry image is inside the camera");
const camera = css.match(/body:not\(\.reading-comfort\) \.hz-entry-space \{([^}]+)\}/)?.[1];
assert(camera?.includes("hz-entry-descent 36s ease-out 1 both"), "finite one-pass camera, no endless sway");
assert(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*body:not\(\.reading-comfort\) \.hz-entry-space/.test(css), "reduced motion and reading comfort are opt-outs");
assert(css.includes("body.entry-motion-paused .hz-entry-space { animation-play-state: paused; }"));
assert(js.includes('document.addEventListener("visibilitychange", syncEntryMotion)'));
assert(js.includes('window.addEventListener("pageshow", syncEntryMotion)'));
assert(css.includes("object-position: calc(35% + var(--cycle-pan, 0%)) 50%"), "portrait entry crop preserves the side texture");

// Exercise the actual picker. Changing cycles may change stages, never revert the chosen entry.
const picker = js.match(/function applyArtSet\(\) \{[\s\S]*?\n  \}/)?.[0];
assert(picker, "art picker exists");
for (const cycle of [0, 1, 2, 12]) {
  for (const suffix of ["", "-b"]) {
    const base = { src: "" };
    const stages = ["drift", "bottom", "surfaced", "omega"].map(stage => ({ dataset: { stage }, src: "", getAttribute() { return this.src; } }));
    const context = {
      state: { cycle }, ART_SETS: ["", "-b"], artSetEpoch: 0, REDUCED: true,
      hashStr: () => 0, mulberry32: () => () => 0, pickR: () => suffix,
      getComputedStyle: () => ({ opacity: "0" }), window: { setTimeout: () => 0 },
      document: { querySelector: () => base, querySelectorAll: () => stages }
    };
    vm.runInNewContext(`${picker}; applyArtSet();`, context);
    assert.equal(base.src, asset);
    for (const image of stages) assert.equal(image.src, `assets/hazama-descent-${image.dataset.stage}${cycle ? suffix : ""}.webp`);
  }
}
// E56: a stage that is still visible (fading out, e.g. omega on reborn -> zero) swaps its art only after the fade;
// hidden stages swap at once; a newer applyArtSet call supersedes a pending deferred swap.
{
  const timers = [];
  const stages = ["drift", "bottom", "surfaced", "omega"].map(stage => ({ dataset: { stage }, src: `assets/hazama-descent-${stage}.webp`, getAttribute() { return this.src; } }));
  const context = {
    state: { cycle: 3 }, ART_SETS: ["", "-b"], artSetEpoch: 0, REDUCED: false,
    hashStr: () => 0, mulberry32: () => () => 0, pickR: () => "-b",
    getComputedStyle: (img) => ({ opacity: img.dataset.stage === "omega" ? "0.66" : "0" }),
    window: { setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; } },
    document: { querySelector: () => ({ src: "" }), querySelectorAll: () => stages }
  };
  vm.runInNewContext(`${picker}; applyArtSet();`, context);
  assert.equal(stages[0].src, "assets/hazama-descent-drift-b.webp", "hidden stage swaps immediately");
  assert.equal(stages[3].src, "assets/hazama-descent-omega.webp", "visible stage keeps its art until the fade ends");
  assert.equal(timers.length, 1, "exactly one deferred swap for the visible stage");
  assert.equal(timers[0].ms, 2000, "deferred swap waits past the 1.8s fade");
  timers[0].fn();
  assert.equal(stages[3].src, "assets/hazama-descent-omega-b.webp", "deferred swap applies after the fade");
  context.artSetEpoch += 1; stages[3].src = "assets/hazama-descent-omega.webp";
  timers[0].fn();
  assert.equal(stages[3].src, "assets/hazama-descent-omega.webp", "a superseded deferred swap stays inert");
}
console.log("entry-visual smoke PASS (adopted art, finite motion, opt-outs, offline, cycle-safe entry/stages)");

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
assert(js.includes("document.body.dataset.scene = node?.memoryScene || storySceneFor(state.id, state.visits[state.id])"));
const images = {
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
  assert(css.includes(`body:not(.surfaced):not(.omega)[data-scene="${scene}"]`), "endings override story art");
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
let ready;
const body = { dataset: { scene: "ember" }, classList: { toggle: (name, value) => { ready = value; } } };
const artContext = vm.createContext({ document: { body, querySelectorAll: () => imageStates } });
vm.runInContext(`${syncArt}; syncStoryArt();`, artContext);
assert.equal(imageStates[1].src, "ember.webp", "entering the scene requests its illustration");
assert.equal(imageStates[0].src, undefined, "other scenes do not request an illustration");
assert.equal(ready, false, "a different loaded image cannot open this scene's vignette");
assert.equal(imageStates[1].hidden, true, "pending and broken images stay hidden");
imageStates[1].complete = true;
vm.runInContext("syncStoryArt();", artContext);
assert.equal(ready, false, "failed image keeps the existing background and reading space");
imageStates[1].naturalWidth = 1536;
vm.runInContext("syncStoryArt();", artContext);
assert.equal(ready, true, "late load opens this scene's art");
assert.equal(imageStates[1].hidden, false);
body.dataset.scene = "";
vm.runInContext("syncStoryArt();", artContext);
assert.equal(ready, false, "leaving the scene removes the vignette");
console.log("story art smoke PASS (park visits, route isolation, offline assets, image budgets, ending/motion guards)");
