// Production display-only localization: every Japanese string the game can show
// has an English line, exact Japanese fallback, and no progress/storage side effects.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (name) => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const source = read("slice.js"), html = read("index.html");
const pack = JSON.parse(read("locales/en.json"));
const data = JSON.parse(read("depths-shell.json"));
const locale = source.match(/  const Locale = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
assert.ok(locale, "production Locale is extractable");
export const localeSource = locale + "\nconst tr = (source, values) => Locale.text(source, values);";
const originalData = JSON.stringify(data);
const button = { textContent: "沈む", getAttribute() { return null; } };
const note = { hidden: true };
const context = vm.createContext({
  document: { documentElement: { lang: "ja" }, querySelectorAll: () => [button] },
  $: () => note,
  localStorage: new Proxy({}, { get() { throw new Error("locale must not access storage"); } }),
});
vm.runInContext(localeSource + "\nglobalThis.locale = Locale;", context);
const L = context.locale;
assert.equal(L.select("en"), false, "no English without a valid catalog");
for (const invalid of [null, {}, { version: 1, strings: [] }, { version: 1, strings: {} }, { version: 2, strings: pack.strings }, { version: 1, strings: { ...pack.strings, x: "" } }]) {
  assert.throws(() => L.install(invalid), /catalog/);
}
L.install(pack); assert.equal(L.select("en"), true);
assert.equal(button.textContent, "Descend");
assert.equal(context.document.documentElement.lang, "en");
assert.equal(L.select("fr"), false);
assert.equal(L.english, true);
assert.equal(L.text("not cataloged"), "not cataloged", "missing translations remain exact source text");
assert.equal(L.line({ t: "未翻訳", who: "n" })._lang, "ja", "fallback uses Japanese speech language");
assert.equal(L.text("まだ届かない（認識 {value}/{need}）", { value: 3, need: 6 }), "Not yet within reach (attunement 3/6)");
for (const [id, node] of Object.entries(data.nodes)) {
  const fields = [node.title, ...node.lines.map(l => l.t), ...node.choices.flatMap(c => [c.t, c.sub].filter(Boolean))];
  for (const field of fields) assert.ok(L.translated(field), "missing translation for covered node: " + id + ": " + field);
  for (const item of node.lines) {
    const output = L.line(item);
    assert.equal(output._lang, "en"); assert.equal(output.who, item.who);
    assert.equal(output.gap, item.gap);
    assert.ok(L.rate(output, 50) > 0);
    assert.ok([...output.t].length * L.rate(output, 50) <= [...item.t].length * 50 + 0.001, "English does not inflate reveal wait");
  }
}
// Body-route copy promises a real, narrow tradeoff: the quiet choice advances
// without spending a way back, while the other deepens recognition at a cost.
for (const id of ["B_soma", "D_soma", "F_soma", "J_soma", "N_soma", "S_soma", "V_soma", "Y_soma"]) {
  const [deep, quiet] = data.nodes[id].choices;
  assert.equal(data.nodes[id].choices.length, 2, `${id}: the first descent keeps its two-choice shape`);
  assert.equal(deep.deep, true, `${id}: costly choice still deepens recognition`);
  assert.equal(deep.close, 1, `${id}: costly choice still closes a way back`);
  assert.equal(quiet.kind, "descend", `${id}: quiet choice still advances`);
  assert.equal(quiet.to, deep.to, `${id}: the branch still rejoins at the original node`);
  assert.ok(!quiet.close, `${id}: quiet choice must not spend a way back`);
  assert.match(quiet.sub, /戻り道は減らない/, `${id}: subtitle must match its no-loss behavior`);
  assert.match(L.text(quiet.sub), /Ways back unchanged/, `${id}: English subtitle must match too`);
}
for (const id of ["B_reso", "E_reso", "H_reso", "M_reso", "S_reso", "Y_reso"]) {
  const [deep, quiet] = data.nodes[id].choices;
  assert.equal(deep.close, 1);
  assert.equal(quiet.to, deep.to);
  assert.ok(!quiet.close && !quiet.deep);
  assert.match(L.text(deep.sub), /Ways back −1/);
  assert.match(L.text(quiet.sub), /Ways back unchanged/);
}
// The first Structure descent must offer the same legible tradeoff. Later-loop
// display variants must not conceal the unchanged path cost either.
for (const id of ["B", "C", "D"]) {
  const [deep, quiet] = data.nodes[id].choices;
  assert.equal(deep.kind, "descend", `${id}: deep choice remains a descent`);
  assert.equal(deep.deep, true, `${id}: deep choice still grows recognition`);
  assert.equal(deep.close, 1, `${id}: deep choice still spends a way back`);
  assert.equal(quiet.kind, "descend", `${id}: quiet choice still advances`);
  assert.equal(quiet.to, deep.to, `${id}: both choices still reach the same scene`);
  assert.ok(!quiet.close && !quiet.deep, `${id}: quiet choice has no path or recognition cost`);
  assert.match(quiet.sub, /戻り道は減らない/, `${id}: quiet subtitle matches its no-loss behavior`);
}
const choiceVariaSource = source.match(/  const CHOICE_VARIA = (\{[\s\S]*?\n  \});/)?.[1];
assert.ok(choiceVariaSource, "production choice variations are extractable");
const choiceVaria = vm.runInNewContext("(" + choiceVariaSource + ")");
for (const key of ["B>C#descend", "D>E#descend"]) {
  assert.ok(choiceVaria[key]?.length, `${key}: quiet variation bank exists`);
  for (const variant of choiceVaria[key])
    assert.match(variant.sub, /戻り道は減らない/, `${key}: later-loop quiet copy keeps the tradeoff visible`);
}
for (const item of [...data.edge.sankLines, ...data.edge.heldLines]) assert.ok(L.translated(item.t));
const echoBank = source.match(/  const ECHO_BANK = (\{[\s\S]*?\n  \});/)?.[1];
const echo = vm.runInNewContext("(" + echoBank + ")");
for (const phrase of Object.values(echo)) assert.ok(L.translated(phrase), "all true AND decoy fragments must be translated");
const replies = vm.runInNewContext("(" + source.match(/const ECHO_REPLIES = (\{[\s\S]*?\n  \});/)[1] + ")");
for (const [key, reply] of Object.entries(replies)) {
  assert.ok(data.nodes[key] && echo[key], "a reply belongs to a playable memory");
  assert.ok(L.translated(reply), "a recognized memory has an English reply");
}
// HTML parsing folds CRLF/CR to LF before textContent reaches Locale.select.
// Match that boundary, not the platform-dependent bytes from a Git checkout.
const staticTexts = (input) => [...input.replace(/\r\n?/g, "\n")
  .matchAll(/<([\w-]+)\b[^>]*\bdata-i18n(?=[\s>])[^>]*>([^<]+)<\/\1>/g)].map(tag => tag[2]);
const uiTexts = staticTexts(html);
assert.ok(uiTexts.includes("狭間（あわい）\n池の下に、街がある。"), "multiline cover must be checked");
assert.match(html, /<p id="language-note"[^>]*\bhidden><\/p>/, "the note speaks only when English cannot be loaded");
assert.match(read("slice.css"), /\.hz-language-note\[hidden\]\s*\{\s*display:\s*none;/,
  "the hidden note must not occupy visual space");
for (const newline of ["\n", "\r\n", "\r"]) {
  const checkout = html.replace(/\r\n?/g, "\n").replace(/\n/g, newline);
  assert.deepEqual(staticTexts(checkout), uiTexts, "UI keys must not depend on checkout line endings");
}
for (const field of uiTexts) assert.ok(L.translated(field), "missing static UI translation: " + field);
// E90: 部屋の一覧で守る代わりに、slice.js に書かれた日本語の文字列をすべて照合する。
// 訳を要しないもの: 出典の軸の名、結末のふり返り（英語は別に組み立てる）、名札、塔に彫る字、二か国語の案内。
const spokenElsewhere = [/^[体波思財創観空円層]$/, /^、合致$/, /^Hazama 狭間$/, /^読むたび道の名が書きかわる塔に灯$/, /English unavailable/, /Hazama could not start/,
  /^戻り道 \$\{/, /^\$\{route\}の道を下りて/, /^灯っている\$\{/, /^核の外周へは、六つ要る。$/];
export function literals(js) {   // comments and regular expressions are skipped; a template literal is one string
  const found = [];
  for (let i = 0, last = ""; i < js.length; i++) {
    const c = js[i], pair = c + (js[i + 1] || "");
    if (pair === "//") { while (i < js.length && js[i] !== "\n") i++; continue; }
    if (pair === "/*") { i = js.indexOf("*/", i) + 1; continue; }
    if (c === "/" && /[(,=:;!&|?{}\[\n]/.test(last)) {
      for (let set = false, k = i + 1; ; k++) {
        if (js[k] === "\\") k++; else if (js[k] === "[") set = true; else if (js[k] === "]") set = false;
        else if (js[k] === "/" && !set) { i = k; break; }
      }
    } else if (c === '"' || c === "'" || c === "`") {
      let k = i + 1; while (k < js.length && js[k] !== c) k += js[k] === "\\" ? 2 : 1;
      found.push(js.slice(i + 1, k).replace(/\\n/g, "\n").replace(/\\(["'`\\])/g, "$1")); i = k;
    }
    if (!/\s/.test(js[i])) last = js[i];
  }
  return found;
}
// A template built from tr(...) calls: what counts is the strings inside them.
const inside = (text) => [...text.matchAll(/\$\{(tr\((?:[^{}]|\{[^{}]*\})*)\}/g)].flatMap((call) => literals(call[1]));
const written = [...new Set(literals(source.replace(/\r\n?/g, "\n")).flatMap((text) => /\$\{tr\(/.test(text) ? inside(text) : text))]
  .filter((text) => /[ぁ-んァ-ヶ一-龠]/.test(text));
assert.ok(written.length > 900 && written.includes("誰かが、左の靴紐を結んでいる。"), "the reader still finds the game's own strings");
assert.deepEqual(written.filter((text) => !L.translated(text) && !spokenElsewhere.some((shape) => shape.test(text))), [],
  "every Japanese string in the runtime needs an English line");
const pickerSource = source.match(/  const English = \(\(\) => \{[\s\S]*?\n  \}\)\(\);\r?\n  function setupLanguage\(\) \{[\s\S]*?\n  \}/)?.[0];
assert.ok(pickerSource, "production language picker is extractable");
// A picker as the title screen has it: one select, one note, three entrances.
function opening(languages, answer) {
  const heard = {}, attributes = new Map(), asked = [];
  const select = { value: "ja", disabled: true, attributes,
    setAttribute(name, value) { attributes.set(name, value); }, removeAttribute(name) { attributes.delete(name); },
    addEventListener(name, listener) { heard[name] = listener; } };
  const note = { hidden: true, textContent: "" }, doors = { "gate-enter": { disabled: false }, "gate-garden": { disabled: false }, "gate-depth": { disabled: true } };
  const scene = vm.createContext({ console, Object, Array, JSON, Map, WeakMap, Promise, AbortController, document: context.document,
    navigator: { languages }, window: { setTimeout: () => 1, clearTimeout() {} }, entered: false, Music: { label() {} },
    $: (id) => id === "gate-language" ? select : id === "language-note" ? note : doors[id],
    fetch: (url, options) => { asked.push(url); return answer(url, options); } });
  vm.runInContext(locale + pickerSource + "\nglobalThis.L = Locale; globalThis.E = English; globalThis.open = setupLanguage;", scene);
  return { scene, select, note, doors, heard, asked, L: scene.L };
}
const served = () => Promise.resolve({ ok: true, json: () => Promise.resolve(pack) });
const settle = () => new Promise(setImmediate);
{ // 日本語で開いた人には配らない。選んだら、届くまで入口を止めてから切り替える。
  const t = opening(["ja-JP", "en"], served); t.scene.open();
  assert.equal(t.select.disabled, false); assert.deepEqual(t.asked, [], "a Japanese visit does not download the English text");
  t.select.value = "en"; t.heard.change();
  assert.deepEqual([t.doors["gate-enter"].disabled, t.doors["gate-garden"].disabled, t.note.hidden], [true, true, false], "nobody starts in Japanese while English is on its way");
  assert.equal(t.select.attributes.get("aria-describedby"), "language-note");
  await settle();
  assert.equal(t.L.english, true, "the picker switches the display"); assert.equal(t.asked.length, 1);
  assert.deepEqual([t.doors["gate-enter"].disabled, t.doors["gate-garden"].disabled, t.doors["gate-depth"].disabled], [false, false, true], "an entrance that was closed stays closed");
  assert.equal(t.note.hidden, true); assert.equal(t.select.attributes.has("aria-describedby"), false, "a hidden note is not announced");
  t.select.value = "ja"; t.heard.change(); assert.equal(t.L.english, false);
  t.select.value = "en"; t.heard.change(); assert.equal(t.asked.length, 1, "the second choice needs no download");
}
{ // 日本語を読まないブラウザは、最初から英語。
  const t = opening(["en-US", "fr"], served);
  assert.equal(t.scene.E.wanted, true); await t.scene.E.load(); t.scene.open();
  assert.deepEqual([t.select.value, t.L.english, t.asked.length, t.note.hidden], ["en", true, 1, true]);
}
{ // E90: 保存されていた言葉が前の版のものでも、保存分を通らない住所で取り直して、その場で英語になる。
  const older = { ok: true, json: () => Promise.resolve({ version: 1, strings: { 沈む: "Sink" } }) }, how = [];
  const t = opening(["en"], (url, options) => { how.push(options.cache); return url.endsWith("&retry") ? served() : Promise.resolve(older); });
  await t.scene.E.load(); t.scene.open();
  assert.deepEqual([t.L.english, t.asked.length, t.asked[1] === t.asked[0] + "&retry", how.join()], [true, 2, true, "default,no-cache"]);
}
{ // 取れなければ日本語のまま理由を出し、選び直すと取り直す。
  let up = false; const t = opening(["ja"], () => up ? served() : Promise.reject(new Error("offline catalog"))); t.scene.open();
  t.select.value = "en"; t.heard.change(); await settle();
  assert.deepEqual([t.select.value, t.L.english, t.note.hidden, t.doors["gate-enter"].disabled], ["ja", false, false, false], "catalog failure leaves a working Japanese title");
  assert.match(t.note.textContent, /English unavailable/, "catalog failure explains the fallback");
  up = true; t.select.value = "en"; t.heard.change(); await settle();
  assert.deepEqual([t.L.english, t.note.hidden], [true, true], "choosing again retries");
}
{ // E90: 待つあいだに日本語へ戻したら、すぐに入れる。遅れて届いた英語は、もう一度選ぶまで表に出ない。
  let arrive; const t = opening(["ja"], () => new Promise((done) => { arrive = () => done({ ok: true, json: () => Promise.resolve(pack) }); })); t.scene.open();
  const shut = () => [t.doors["gate-enter"].disabled, t.doors["gate-garden"].disabled, t.doors["gate-depth"].disabled];
  t.select.value = "en"; t.heard.change(); assert.deepEqual(shut(), [true, true, true]);
  t.select.value = "ja"; t.heard.change(); assert.deepEqual([...shut(), t.note.hidden, t.select.value], [false, false, true, true, "ja"], "nobody waits for a language they no longer want");
  t.select.value = "en"; t.heard.change(); assert.deepEqual(shut(), [true, true, true]); t.select.value = "ja"; t.heard.change();
  arrive(); await settle(); assert.deepEqual([t.L.english, t.select.value, ...shut(), t.note.hidden], [false, "ja", false, false, true, true], "late words change nothing");
  t.select.value = "en"; t.heard.change(); assert.deepEqual([t.L.english, t.asked.length], [true, 1]);
  let fail; const u = opening(["ja"], () => new Promise((_, no) => { fail = () => no(new Error("late")); })); u.scene.open();
  u.select.value = "en"; u.heard.change(); u.select.value = "ja"; u.heard.change();
  for (const _try of ["the saved words", "the retry"]) { fail(); await settle(); }
  assert.deepEqual([u.note.hidden, u.select.value, u.L.english], [true, "ja", false], "a failure nobody waits for is not announced");
}
L.select("en"); L.select("ja"); assert.equal(button.textContent, "沈む");
const originalLine = data.nodes.zero.lines[0];
assert.equal(L.line(originalLine), originalLine, "Japanese rendering preserves the original line object");
assert.equal(L.rate(originalLine, 50), 50);
assert.equal(JSON.stringify(data), originalData, "localization never mutates source/game data");
assert.ok(!/\b(?:state|Spiral|localStorage|fetch)\b/.test(locale), "Locale is display-only, not a game-state or network owner");
const version = source.match(/depths-shell\.json\?v=([a-z0-9.]+)/)[1];
assert.ok(source.includes("locales/en.json?v=" + version), "catalog fetch version matches runtime");
assert.ok(read("sw.js").includes('`locales/en.json?v=${RELEASE}`'), "optional catalog is offline-cached with its version");
console.log("reading-locale smoke PASS (all rooms and runtime strings, echo candidates, fallback, display-only, pacing, version, LF/CRLF/CR)");
