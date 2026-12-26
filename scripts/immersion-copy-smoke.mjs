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
const once = js.match(/  const TOLD_ONCE = .*/)?.[0];
const hash = js.match(/  function hashStr\(s\) \{[^\n]+\}/)?.[0];
const random = js.match(/  function mulberry32\(a\) \{[\s\S]*?\n  \}/)?.[0];
const margin = js.match(/  const SCRAWL_TIERS = \[[\s\S]*?\n  function unwritten\([\s\S]*?\n  \}/)?.[0];
const visitor = [/  function worldSeed\(\) \{[\s\S]*?\n  \}/, /  const Drift = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/, /  function maybeForeignDrift\([\s\S]*?\n  \}/]
  .map(part => js.match(part)?.[0]).join("\n");
assert.ok(variants && sign && cycle && margin && visitor, "exercise actual production copy, not a second implementation");
const context = vm.createContext({
  state: { cycle: 0, visits: {} },
  pickR: (rng, values) => values[Math.floor(rng() * values.length)], tr: text => text
});
vm.runInContext(`${hash}; ${random}; ${margin}; ${visitor}; ${sign}; const NODE_VARIANTS = ${variants}; ${once}; ${cycle}; globalThis.applyCycle = applyCycle;`, context);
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
// E90: the hand in the margin claims an earlier reading only in a room that was entered before.
for (const visits of [1, 2]) {
  const again = Object.keys(data.nodes).filter(id => {
    vm.runInContext("handwriting.pages.clear()", context);   // each room as if it were the first with a line that night
    context.state = { cycle: 1, visits: { [id]: visits } };
    return context.applyCycle(id, data.nodes[id]).lines.some(line => /まえも読んだ|まえと同じ|また、ここ|帰り道でいつも/.test(line.t));
  });
  assert.equal(again.length > 0, visits > 1, `visit ${visits}: ${again}`);
}
// E90: the margin speaks three times a night at the most and never in two rooms running, so that it is still read.
// One line in a room, a visitor's included. No line comes twice in a night, but a reopened page keeps its own.
{
  const hand = page => page.lines.filter(line => line.who === "scrawl"), rooms = Object.keys(data.nodes);
  let entered = 0, marked = 0, visitors = 0, early = 0;
  for (let night = 1; night < 13; night++) for (const road of [/^[B-Y]$/, /_soma$/, /_reso$/, /_casc$/, /_other$/]) {
    const written = [], at = []; let own = 0;
    vm.runInContext("handwriting.pages.clear()", context);
    for (const [depth, id] of ["zero", "A", ...rooms.filter(id => road.test(id)), "Z", "Omega", "reborn"].entries()) {
      context.state = { cycle: night, visits: { [id]: 1 }, rank: depth, legacy: { cycles: night, maxRank: 20, surfaceBounces: 0 } };
      const page = context.applyCycle(id, data.nodes[id]), lines = hand(page);
      assert.deepEqual(hand(context.applyCycle(id, data.nodes[id])), lines, "a reopened page keeps its line: " + id);
      const seen = hand(context.maybeForeignDrift(id, page));
      assert.ok(seen.length < (id === "Omega" ? 1 : 2), "a crowded margin in " + id);
      written.push(...seen.map(line => line.t));
      if (seen.length) { assert.ok(at.at(-1) !== depth - 1, "two rooms running in night " + night + ": " + id); at.push(depth); }
      entered++; own += lines.length; marked += seen.length; visitors += seen.length - lines.length;
    }
    assert.ok(at.length <= 3 && own <= 2, "night " + night + " leaves no room for a visitor: " + [own, at.length]);
    assert.equal(new Set(written).size, written.length, "night " + night + " repeats itself: " + written);
    if (at[0] < 2) early++;
  }
  assert.ok(early < 36, "the hand comes somewhere on the way, not at the door every night: " + early + " of 60");
  assert.ok(visitors && marked > entered * .1 && marked < entered * .35, marked + " of " + entered);
}
const english = JSON.parse(read("locales/en.json")).strings;
// A replay can be reached at either ending, including from a saved spiral that skipped a path.
// E90: it invites to a road not walked yet, and to the water first.
for (const [cycle, visited, expected, cue] of [
  [0, [], "B_reso", "石"],
  [1, ["B_soma"], "B_reso", "石"],
  [1, ["B", "B_soma", "B_reso", "B_casc"], null, "手を離"], // the fifth road is still sealed
  [2, ["B", "B_soma", "B_reso", "B_casc"], "B_other", "影"],
  [3, ["B_reso"], "B", "月"],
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
console.log("immersion-copy smoke PASS (no opening glossary, device-free ending, path memory, readable marks, 10 return replies)");
