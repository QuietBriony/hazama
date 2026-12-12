// E55: runtime copy, revisits and scenery. No new routes, state or dependencies.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const data = JSON.parse(read("depths-shell.json"));
const js = read("slice.js"), css = read("slice.css"), html = read("index.html");
const variants = js.match(/  const NODE_VARIANTS = (\{[\s\S]*?\n  \});/)?.[1];
const sign = js.match(/  function crossroadsSign\(choices, cycle, visits\) \{[\s\S]*?\n  \}/)?.[0];
const cycle = js.match(/  function applyCycle\(id, base\) \{[\s\S]*?\n  \}/)?.[0];
const hash = js.match(/  function hashStr\(s\) \{[^\n]+\}/)?.[0];
const random = js.match(/  function mulberry32\(a\) \{[\s\S]*?\n  \}/)?.[0];
assert.ok(variants && sign && cycle, "exercise actual production copy, not a second implementation");
const context = vm.createContext({
  state: { cycle: 0, visits: {} },
  pickR: (rng, values) => values[Math.floor(rng() * values.length)],
  scrawlTier: () => 0, SCRAWL_TIERS: [["（これ、まえも読んだ）"]]
});
vm.runInContext(`${hash}; ${random}; ${sign}; const NODE_VARIANTS = ${variants}; ${cycle}; globalThis.applyCycle = applyCycle;`, context);
const original = JSON.stringify(data);
for (const loop of [0, 1, 2, 7]) {
  for (const visits of [1, 2, 9]) {
    context.state = { cycle: loop, visits: { A: visits } };
    const lines = context.applyCycle("A", data.nodes.A).lines;
    assert.ok(!lines.some(line => /^(体観|波観|思観|財観|創観|観察者観|空観|円観)——/.test(line.t)),
      "entry never dumps the eight names, even with a saved loop");
    for (const id of ["Omega", "reborn"]) {
      context.state.visits[id] = visits;
      const node = context.applyCycle(id, data.nodes[id]);
      assert.ok(!JSON.stringify(node).match(/スマホ|PC|スクリーン|OS|物語／AI／読者/),
        `${id}: revisits must not bring device-name explanations back`);
      assert.deepEqual(node.choices, data.nodes[id].choices, "copy variations do not alter choices");
    }
  }
}
const english = JSON.parse(read("locales/en.json")).strings;
// A replay can be reached at either ending, including from a saved spiral that skipped a path.
for (const [cycle, visited, expected, cue] of [
  [0, [], "B", "月"],
  [1, ["B_soma"], "B_reso", "石"],
  [2, ["B_soma"], "B_casc", "砂"],
  [3, ["B_reso"], "B_other", "影"],
  [4, ["B", "B_soma", "B_reso", "B_other"], "B_casc", "砂"],
  [4, ["B_soma", "B_reso", "B_casc", "B_other"], "B", "月"],
  [4, ["B", "B_reso", "B_casc", "B_other"], "B_soma", "床"],
  [4, ["B", "B_soma", "B_reso", "B_casc", "B_other"], null, "手を離"]
]) {
  const visits = Object.fromEntries(visited.map(id => [id, 1]));
  const options = data.nodes.A.choices;
  const hint = context.crossroadsSign(options, cycle, visits);
  for (const copy of [hint.returning, hint.fork]) assert.ok(copy.includes(cue) && english[copy]);
  if (expected) assert.ok(options.some(c => c.to === expected && (c.minCycle || 0) <= cycle && !visits[c.to]));
  if (cycle > 0) {
    context.state = { cycle, visits };
    assert.equal(context.applyCycle("A", data.nodes.A).lines.at(-1).t, hint.fork);
  }
}
for (const [previous, expected] of [["B_soma", "足裏が冷える"], ["B", "月の割れる場所"]]) {
  context.state = { cycle: 1, visits: { A: 1, [previous]: 1 } };
  const opening = context.applyCycle("A", data.nodes.A).lines[0].t;
  assert.ok(english[opening]);
  assert.ok(opening.includes(expected),
    "the entry remembers the path actually visited");
}
context.state = { cycle: 2, visits: { A: 3, B_soma: 1, B: 1 }, keepsake: { cycle: 1, next: "previous choice" } };
assert.equal(context.applyCycle("A", data.nodes.A).lines[0].t, "previous choice");
context.state.cycle++;
const aggregate = context.applyCycle("A", data.nodes.A).lines[0].t;
assert.ok(aggregate.includes("どちらの道も") && english[aggregate]);
context.state.keepsake = null;
assert.equal(context.applyCycle("A", data.nodes.A).lines[0].t, aggregate, "reloaded aggregate history does not claim a latest choice");
for (const [loop, visits] of [[0, 1], [0, 2], [3, 1], [3, 2], [4, 9]]) {
  context.state = { cycle: loop, visits: { C: visits } };
  const door = context.applyCycle("C", data.nodes.C);
  const knock = door.lines.filter(line => line.who !== "scrawl")[1].t;
  assert.match(knock, visits > 1 ? /膝を二度/ : /戸を叩く音が二度/);
  assert.ok(english[knock], "the knock can be recognized on either visit in English");
  assert.deepEqual(door.choices, data.nodes.C.choices);
  context.state = { cycle: loop, visits: { J: visits } };
  const park = context.applyCycle("J", data.nodes.J);
  const authored = park.lines.filter(line => line.who !== "scrawl");
  assert.equal(authored.length, 4);
  assert.match(authored[0].t, visits > 1 ? /ブランコに座って/ : /柵の向こうに、空のブランコ/);
  assert.match(authored[1].t, visits > 1 ? /私が立っていたところ/ : /座板が一度だけこちらへ/);
  assert.equal(authored[2].t, data.nodes.J.lines[2].t, "the same question is heard from either side");
  for (const line of authored) assert.ok(english[line.t], "both viewpoints have English copy");
  assert.deepEqual(park.choices, data.nodes.J.choices);
}
assert.equal(JSON.stringify(data), original, "copy rendering must not mutate source nodes");
const backdrop = js.match(/  function backdropFor\(rank\) \{[^\n]+\}/)?.[0];
assert.ok(backdrop);
const getBackdrop = vm.runInNewContext(`(${backdrop})`);
for (const [rank, expected] of [[0, "entry"], [1, "entry"], [2, "drift"], [9, "drift"], [10, "shell"], [17, "shell"], [18, "outer"], [26, "outer"], [27, "threshold"], [28, "threshold"]]) {
  assert.equal(getBackdrop(rank), expected);
}
assert.ok(js.includes("document.body.dataset.backdrop = backdropFor(state.rank)"));
assert.ok(!css.includes(".hz-choice.descend .lead::after"), "no red line beneath wrapped choice text");
assert.ok(!/text-decoration:\s*line-through/.test(css), "available choices are never crossed out");
const scrawl = css.match(/\.hz-line\.scrawl\.cross\s*\{([^}]+)\}/)?.[1];
assert.ok(scrawl?.includes("border-left") && scrawl.includes("background: none"), "denial trace stays in the margin");
assert.ok(html.includes('id="settings-refresh"') && html.includes('id="build-version"'));
assert.ok(!/\b(?:three|cdn\.jsdelivr|unpkg)\b/i.test(html), "main runtime stays dependency-free");
// E70: the cover carries one visited scene to the first fork, then lets it go.
const bank = js.match(/  const RECOLLECTIONS = (\[[\s\S]*?\n  \]);/)?.[1];
const arrival = js.match(/  function arrivalOpening\([^)]*\) \{[\s\S]*?\n  \}/)?.[0];
assert.ok(bank && arrival);
const memories = vm.runInContext(`${arrival}; ${bank}`, context);
const translations = JSON.parse(read("locales/en.json")).strings;
const replies = new Set();
for (const memory of memories) {
  assert.ok(data.nodes[memory.id], memory.id);
  for (const key of ["label", "clue", "room", "voice", "reply", "answer", "covered"]) assert.ok(translations[memory[key]], memory[key]);
  context.state = { cycle: 2, visits: { zero: 3, A: 2, [memory.id]: 1 }, recollection: memory };
  const lines = context.applyCycle("zero", data.nodes.zero).lines.filter(l => l.who !== "scrawl");
  assert.ok(lines.every(l => translations[l.t] && !/通知|画面/.test(l.t)), "returning voices stay in the room in both languages");
  assert.equal(lines[2].t, memory.room);
  assert.equal(lines[3].t, memory.voice);
  for (const [from, field] of [["zero", "answer"], ["zero_hold", "covered"]]) {
    const reply = context.arrivalOpening(from, "A", false, false);
    assert.equal(reply, memory[field]);
    replies.add(reply);
  }
}
assert.equal(replies.size, 10, "five places answer both opening choices distinctly");
assert.equal(JSON.stringify(data), original, "cover memories must not rewrite the story");
console.log("immersion-copy smoke PASS (no opening glossary, device-free ending, path memory, five backdrops, readable marks, 10 return replies)");
