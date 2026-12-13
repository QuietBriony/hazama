// Exercise the geometry used by both the guide and the analogue stick.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = name => readFileSync(name, "utf8").replace(/\r\n?/g, "\n");
const js = read("slice.js");
const nodes = JSON.parse(read("depths-shell.json")).nodes;
const en = JSON.parse(read("locales/en.json")).strings;
const extract = re => {
  const match = js.match(re);
  assert.ok(match, String(re));
  return match[0];
};
const { Hollow: world, ECHO_BANK: echoes } = vm.runInNewContext([
  extract(/^  const clamp01 = .*$/m),
  extract(/^  function hashStr\(s\) .*$/m),
  extract(/  const ECHO_BANK = \{[\s\S]*?\n  \};/),
  extract(/  const Hollow = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/),
  "({ Hollow, ECHO_BANK })"
].join("\n"), { Math });
const { places, length, floor, move, route, plan } = world;
const forms = new Set(), styles = new Set(), memories = new Set();
assert.deepEqual(Object.keys(places).sort(), Object.keys(nodes).sort());
let walks = 0;
function visit(map, origin, end) {
  const name = map.id + " (" + origin.x + "," + origin.y + ") -> (" + end.x + "," + end.y + ")";
  assert.ok(length(end, floor(map, end)) < .001, "offshore destination " + name);
  const path = route(map, origin, end);
  assert.ok(path.length, "no guide path " + name);
  let p = origin, distance = 0;
  for (const next of path) {
    for (let steps = 0; length(p, next) > .005; steps++) {
      assert.ok(steps < 400, "stuck " + name);
      const d = length(p, next), step = Math.min(.09, d);
      const q = move(map, p, (next.x-p.x)*step/d, (next.y-p.y)*step/d);
      const ds = length(p,q);
      assert.ok(ds > .0001 && ds <= step + .001, "skipped footing " + name);
      assert.ok(length(q, floor(map,q)) < .001, "left bridge " + name);
      p = q;
      distance += step;
    }
  }
  assert.ok(length(p, end) < .006, "wrong destination " + name);
  assert.ok(distance < 70, "guide failed to finish in reduced motion " + name);
  walks++;
}
function inspect(map) {
  assert.equal(map.wells.length, 3);
  forms.add(map.form);
  styles.add(map.style);
  // Standing on the landing, a gate or a neighbouring tone must never
  // collect a note. The entrance to a memory must not commit a choice.
  for (const p of [map.spawn,...map.gates]) {
    for (const w of map.wells) assert.ok(length(p,w)>1.67);
  }
  for (const goal of [...map.gates,...map.wells]) visit(map,map.spawn,goal);
  visit(map,map.wells[1],map.wells[2]);
  visit(map,map.wells[2],map.gates[0]);
  visit(map,map.gates.at(-1),map.spawn);
  const r = map.relic;
  assert.equal(!!r, !!echoes[map.id], map.id);
  if (r) {
    assert.ok(en[r.action] && en[echoes[map.id]], map.id);
    memories.add(map.id);
    const here = {x:r.x-Math.sign(r.x)*1.04, y:r.y+.29};
    assert.ok(length(here,r) < 1.34);
    assert.ok(map.gates.every(g => length(here,g)>1.43));
    visit(map,map.spawn,here);
    visit(map,here,map.gates.at(-1));
  }
}
for (const [id, node] of Object.entries(nodes)) {
  const count = node.choices.length;
  const map = plan(id,count,1);
  assert.deepEqual(map,plan(id,count,1));
  assert.equal(map.labels.length,count,id);
  assert.equal(map.gates.length,count,id);
  for (const s of [map.name,map.cue,...map.labels]) assert.ok(s && en[s],id + " " + s);
  inspect(map);
}
// The junction opens more gates on later visits. A memory question, an
// extra turn at the shell and the ordinary paths use the same geometry.
for (const [id, count] of [["A",3],["A",4],["Q",4],["Z",4],["Omega",3]]) inspect(plan(id,count,2));
assert.equal(forms.size,5);
assert.deepEqual([...memories].sort(),Object.keys(echoes).sort());
const start=plan("zero",2,1);
const blocked=move(start,start.spawn,0,9);
assert.ok(blocked.y < start.spawn.y+start.spawn.r && blocked.y > start.spawn.y);
console.log("hollow smoke PASS ("+Object.keys(nodes).length+" rooms, "+styles.size+" palettes, "+
  forms.size+" layouts, "+memories.size+" memories, "+walks+" walks)");
