// Optional, local listening copy. Does not build or modify the published app.
// node scripts/garden-review.mjs [--check namima.json] [--before A.json [--after B.json]]
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = file => readFileSync(resolve(root, file), "utf8");
const source = read("slice.js");
const { values } = parseArgs({ options: { before: { type: "string" }, after: { type: "string" }, check: { type: "string" } } });
const pitches = [...source.matchAll(/\{ hz: (\d+), name: "/g)].map(m => Number(m[1]));
assert.equal(new Set(pitches).size, 9);
function validate(data) {
  assert.equal(data?.version, 1);
  assert.deepEqual(Object.keys(data).sort(), ["cues", "version"]);
  assert.ok(Array.isArray(data.cues));
  assert.deepEqual(data.cues.map(c => c.hz), pitches);
  for (const c of data.cues) {
    assert.deepEqual(Object.keys(c).sort(), ["decayMs", "gain", "hz"]);
    assert.ok(Number.isFinite(c.gain) && c.gain >= .015 && c.gain <= .07);
    assert.ok(Number.isInteger(c.decayMs) && c.decayMs >= 800 && c.decayMs <= 2400);
  }
  return data.cues;
}
const fromFile = file => validate(JSON.parse(readFileSync(file, "utf8")));
const current = validate({ version: 1, cues: JSON.parse(source.match(/const gardenCues = (\[[^;]+\]);/)[1]) });
if (values.check) {
  assert.deepEqual(fromFile(values.check), current, "The nine game cues differ from the namima export");
  console.log("9/9 garden cues match the namima export.");
}
if (values.after && !values.before) throw new Error("Use --before and --after together.");
const before = values.before && fromFile(values.before);
const after = values.after ? fromFile(values.after) : current;

// Reuse the game's own oscillator, visibility, volume and voice limits. The comparison
// controls and both candidate tables exist only in the optional local HTML.
function installReview(a, b) {
  const bar = document.createElement("div");
  bar.id = "listen-review";
  bar.innerHTML = '<button type="button" id="compare-a">A</button><button type="button" id="compare-b">B</button>' +
    '<span id="difference"></span>' +
    '<label>音量 <select id="level"><option value="same">そのまま</option><option value="softer">弱く</option><option value="louder">強く</option></select></label>' +
    '<label>余韻 <select id="tail"><option value="same">そのまま</option><option value="shorter">短く</option><option value="longer">長く</option></select></label>' +
    '<output id="listen-note"></output>';
  $("path-view").after(bar);
  const level = $("level"), tail = $("tail"), note = $("listen-note");
  const notes = new Map();
  function update() {
    const hz = inspecting.hz;
    notes.set(hz, [level.value, tail.value]);
    const lines = [...notes].filter(([, [l, t]]) => l !== "same" || t !== "same")
      .map(([h, [l, t]]) => "--feedback " + h + ":" + l + ":" + t);
    note.textContent = lines.join(" ") || "B をどう変えたいか、音量と余韻で選べます。";
  }
  level.onchange = tail.onchange = update;
  const pairs = [["a", a], ["b", b]];
  for (const [key, cues] of pairs) {
    $("compare-" + key).onclick = () => {
      if (mode !== "visit" || hear.disabled) return;
      Audio.chime(inspecting.hz, cues);
      bar.dataset.last = key;
    };
  }
  return () => {
    if (mode !== "visit") return;
    const hz = inspecting.hz;
    [level.value, tail.value] = notes.get(hz) || ["same", "same"];
    for (const [key, cues] of pairs) {
      const btn = $("compare-" + key);
      btn.disabled = hear.disabled;
      btn.textContent = (key === "a" ? "A　前の音" : "B　調整案") + "　" + hz + " Hz";
    }
    const old = a.find(c => c.hz === hz), next = b.find(c => c.hz === hz);
    const gain = Number((20 * Math.log10(next.gain / old.gain)).toFixed(1));
    const delta = next.decayMs - old.decayMs;
    const signed = n => n > 0 ? "+" + n : String(n);
    $("difference").textContent = gain || delta
      ? "A → B　音量 " + signed(gain) + " dB　余韻 " + signed(delta) + " ms"
      : "A と B は同じ設定です。";
    bar.dataset.last = "";
    update();
  };
}

const compareCSS = [
  "#listen-review{display:none}",
  "#passage[data-mode=visit] #listen-review{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;padding-block:10px;border-top:1px solid var(--thread);font-size:.82rem}",
  "#listen-review button,#listen-review select{color:#eee1c1;background:#172c2a;padding:5px 10px;min-height:44px;border:1px solid #849481;border-radius:4px}",
  "#listen-review button:disabled{opacity:.45}",
  "#listen-review[data-last=a] #compare-a,#listen-review[data-last=b] #compare-b{background:var(--gold);color:#121c1a}",
  "#difference,#listen-note{width:100%;text-align:center;text-wrap:balance;overflow-wrap:anywhere;color:#d1ded4;user-select:all}"
].join("\n");

// Inline local resources only. No server, PWA registration, or network fallback.
const jsValue = obj => JSON.stringify(obj).replaceAll("<", "\\u003c");
function replaceOne(text, pattern, replacement) {
  assert.equal(text.split(pattern).length, 2, "Check the local preview hook: " + pattern);
  return text.replace(pattern, () => replacement);
}
const assets = {};
function embed(file) {
  if (!assets[file]) assets[file] = "data:image/webp;base64," + readFileSync(resolve(root, file)).toString("base64");
  return assets[file];
}
for (const file of [...pitches, ...new Set([...source.matchAll(/\{ art: "(\w+)", hz:/g)].map(m => m[1]))]) embed("assets/gardens/" + file + ".webp");
for (const [, view] of read("index.html").matchAll(/data-view="([\w-]+)"/g)) embed("assets/gardens/" + view + ".webp");
for (const stage of ["drift", "bottom", "surfaced", "omega"]) {
  for (const suffix of ["", "-b"]) embed("assets/hazama-descent-" + stage + suffix + ".webp");
}
let html = read("index.html").replace(/^\s*<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>/gm, "");
html = html.replace(/(data-)?src="(assets\/[\w/-]+\.webp)"/g, (_, lazy, name) => {
  embed(name);
  return (lazy ? "data-src" : "data-immediate") + '="' + name + '"';
});
const backgrounds = [];
const style = read("slice.css").replace(/url\("(assets\/[\w/-]+\.webp)"\)/g, (_, name) => {
  embed(name);
  return "var(--picture-" + backgrounds.push(name) + ")";
}) + (before ? compareCSS : "");
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + style + "</style>");
let js = replaceOne(source, "  registerSlicePWA();", "");
js = replaceOne(js, 'base.src = "assets/hazama-descent-entry-e47.webp"', 'base.src = artFiles["assets/hazama-descent-entry-e47.webp"]');
js = replaceOne(js, 'const next = "assets/hazama-descent-" + img.dataset.stage + suffix + ".webp";',
  'const next = artFiles["assets/hazama-descent-" + img.dataset.stage + suffix + ".webp"];');
js = replaceOne(js, 'id => "assets/gardens/" + id + ".webp"', 'id => artFiles["assets/gardens/" + id + ".webp"]');
if (before) {
  const chime = js.match(/function chime\(hz\) \{\s+const cue = gardenCues\.find\(/)?.[0];
  assert.ok(chime, "Check the single-note preview hook");
  js = replaceOne(js, chime, "function chime(hz, table = gardenCues) {\n      const cue = table.find(");
  js = replaceOne(js, "    hear.onclick = play;", "    hear.onclick = play;\n    const refreshReview = (" +
    installReview.toString() + ")(" + jsValue(before) + "," + jsValue(after) + ");");
  js = replaceOne(js, "hear.disabled = !audible;", "hear.disabled = !audible; refreshReview();");
}
const json = { "depths-shell.json": JSON.parse(read("depths-shell.json")), "locales/en.json": JSON.parse(read("locales/en.json")) };
const inline = "(() => {const artFiles=" + jsValue(assets) + ", books=" + jsValue(json) +
  ";" + jsValue(backgrounds) + ".forEach((name,i)=>document.documentElement.style.setProperty('--picture-'+(i+1), 'url('+artFiles[name]+')'));" +
  "document.querySelectorAll('img[data-src]').forEach(img=>img.dataset.src=artFiles[img.dataset.src]);" +
  "document.querySelectorAll('img[data-immediate]').forEach(img=>img.src=artFiles[img.dataset.immediate]);" +
  ";const fetch=async url=>{const data=books[url.split('?')[0]];return {ok:!!data,json:async()=>data}};\n" + js + "\n})();";
html = html.replace(/<script>[\s\S]*?<\/script>/, () => "<script>" + inline.replace(/<\/script/gi, "<\\/script") + "</script>");
assert.ok(html.includes("const artFiles=") && html.includes("<style>"));
const out = resolve(root, "output/namima");
mkdirSync(out, { recursive: true });
const file = resolve(out, before ? "Hazama-Listen.html" : "Hazama-Gardens.html");
writeFileSync(file, html);
console.log(file);
