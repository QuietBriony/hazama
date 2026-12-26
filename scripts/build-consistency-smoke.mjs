/* build-consistency — Hazama 本番ビルド(没入版・単一)の実体検証。
   リポジトリは1ビルドのみ: root に没入ランタイム(index.html + slice.* + depths-shell.json + PWA)。
   forward 一式・slice/ 重複は撤去済み。ここで build の整合を依存なしで一括検証する。 */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import "./audio-governor-smoke.mjs";
import "./garden-passage-smoke.mjs";
import "./hollow-smoke.mjs";
import "./world-response-smoke.mjs";
import "./fly-circuit-smoke.mjs";
import "./sensory-frame-smoke.mjs";
import "./scene-response-smoke.mjs";
import "./neural-modulator-smoke.mjs";
import "./choice-commit-smoke.mjs";
import "./reading-control-smoke.mjs";
import "./reading-settings-smoke.mjs";
import { literals } from "./reading-locale-smoke.mjs";
import "./entry-visual-smoke.mjs";
import "./immersion-copy-smoke.mjs";
import "./depth-loading-smoke.mjs";

const root = process.cwd();
const failures = [];
const repoPath = (p) => path.join(root, p);
// 改行は LF に正規化して照合する＝autocrlf=true の新しい clone（CRLF 作業ツリー）でも契約が同じ結果になる（2026-10-24 文書監査 J3: 新しい clone で 3 契約が FAIL していた）。
const read = (p) => readFileSync(repoPath(p), "utf8").replace(/\r\n?/g, "\n");
const assert = (c, m) => { if (!c) failures.push(m); };
const has = (t, n, label) => assert(t.includes(n), `${label} missing: ${n}`);
const nonEmpty = (p) => { const fp = repoPath(p); assert(existsSync(fp), `missing: ${p}`); if (existsSync(fp)) assert(statSync(fp).size > 0, `empty: ${p}`); };

// 必須ファイル（このビルドの全構成）
for (const f of ["index.html", "slice.js", "slice.css", "depths-shell.json", "manifest.webmanifest", "sw.js"]) {
  assert(existsSync(repoPath(f)), `missing build file: ${f}`);
}

// forward / 重複が残っていないこと（=1ビルドの担保）
for (const stale of ["hazama-main.js", "hazama-gate-run.js", "hazama-depths.json", "hazama-index.html", "hazama-style.css", "slice/index.html"]) {
  assert(!existsSync(repoPath(stale)), `stale file should be removed (single-build): ${stale}`);
}

const html = read("index.html");
const js = read("slice.js");
// E58: 文字数窓でなく関数全体（`function name(` から次の 2 字下げ `}` まで）を検査する。
const fnSrc = (name) => { const i = js.indexOf("function " + name + "("); if (i < 0) return ""; const j = js.indexOf("\n  }", i); return j < 0 ? "" : js.slice(i, j + 4); };
const lineSrc = (start) => js.split("\n").find((line) => line.startsWith("  " + start)) || "";   // E90: 一行で書かれた定数や関数
const css = read("slice.css");
const sw = read("sw.js");

// index: 没入シェル構造＋ランタイム参照（version一致: index の css/js・slice.js の depths fetch・sw cache）
const cssV = (html.match(/slice\.css\?v=([a-z0-9.]+)/) || [])[1];
const jsV = (html.match(/slice\.js\?v=([a-z0-9.]+)/) || [])[1];
assert(cssV && jsV && cssV === jsV, `index runtime version mismatch: css=${cssV} js=${jsV}`);
const fetchV = (js.match(/depths-shell\.json\?v=([a-z0-9.]+)/) || [])[1];
assert(fetchV === jsV, `slice.js depths fetch version mismatch: fetch=${fetchV} index=${jsV}`);
const swV = (sw.match(/const VERSION = "hazama-pwa-([a-z0-9.]+)"/) || [])[1];
assert(swV === jsV, `sw.js cache version mismatch: sw=${swV} index=${jsV}`);
const visibleV = (html.match(/id="build-version">([A-Z0-9.]+)<\//) || [])[1];
assert(visibleV?.toLowerCase() === jsV, `visible release mismatch: shown=${visibleV} index=${jsV}`);
const bootSwV = (html.match(/const SW_URL = "sw\.js\?v=([a-z0-9.]+)"/) || [])[1];
const bootRuntimeV = (html.match(/const RUNTIME_URL = "slice\.js\?v=([a-z0-9.]+)"/) || [])[1];
const runtimeSwV = (js.match(/serviceWorker\.register\("sw\.js\?v=([a-z0-9.]+)"/) || [])[1];
assert(bootSwV === jsV, `boot SW version mismatch: sw=${bootSwV} index=${jsV}`);
assert(bootRuntimeV === jsV, `boot runtime version mismatch: runtime=${bootRuntimeV} index=${jsV}`);
assert(runtimeSwV === jsV, `runtime SW registration version mismatch: sw=${runtimeSwV} index=${jsV}`);
has(js, 'if (!["http:", "https:"].includes(window.location.protocol)) return;',
  "desktop bundle must not register the web-only PWA cache");
const inlineScripts = [...html.matchAll(/<script>\s*([\s\S]*?)\s*<\/script>/gi)].map((m) => m[1]);
const bootScript = inlineScripts.find((code) => code.includes("__hazamaArmRetry"));
assert(Boolean(bootScript), "inline boot script missing");
if (bootScript) {
  try { new vm.Script(bootScript, { filename: "index-inline-boot.js" }); }
  catch (err) { failures.push(`inline boot script syntax: ${err.message}`); }
}
// E90: 返事の来ない見た目の読み込みは、十秒で一度だけやり直す。link の後ろに置くと、この script 自体が待たされる。
{
  const again = inlineScripts.find((code) => code.includes("&retry")) || "";
  assert(again && html.indexOf(again) < html.indexOf('<link rel="stylesheet"'), "E90 the style sheet's second try stands before the link");
  for (const [sheet, href, expected] of [[null, "slice.css?v=1", "slice.css?v=1&retry"], [{}, "slice.css?v=1", "slice.css?v=1"], [null, "slice.css?v=1&retry", "slice.css?v=1&retry"]]) {
    const link = { sheet, href }; let due = 0;
    vm.runInNewContext(again, { document: { querySelector: () => link }, setTimeout: (fn, ms) => { due = ms; fn(); } });
    assert(due === 10000 && link.href === expected, `E90 style sheet after ten seconds: ${link.href}`);
  }
}
assert(!html.includes("preview"), "production index.html should not say preview");
// E90: 背景は「表紙の絵・記憶の月・場面絵・頁の挿絵」だけ。見えない層と、それを動かす仕掛けを戻さない。
const backLayer = (html.match(/<div class="hz-bg"[\s\S]*?\n  <\/div>/) || [""])[0];
assert([...new Set([...backLayer.matchAll(/<\w+\b[^>]*class="([^"]+)"/g)].map((m) => m[1]))].join() ===
  "hz-bg,hz-entry-space,hz-title-art,hz-memory-moon,hz-story-art,hz-plate", "E90 background holds only layers a player can see");
assert([...html.matchAll(/<canvas[^>]*id="([^"]+)"/g)].map((m) => m[1]).sort().join() ===
  "forest-sky,hollow-lake,inlet-scene,page-plate,path-wake,soundings-chart,stroll-scene", "E90 every canvas belongs to a scene");
for (const gone of ["hz-bg-descent", "hz-vignette", "hz-bg-garden", "hz-bg-mandala", "hz-bg-abyss", "hz-bg-grid", "hz-bg-leak", "hz-glitch", "hz-scanline", "hz-grain", "hz-peel", "hz-stage", "glitch-hard", "glitch-soft", "leak-on", "phase-break", "peeling", "hz-gauge", "hz-observer", "hz-attune-pulse"]) {
  assert(!html.includes(gone) && !css.includes(gone) && !js.includes(gone), `E90 retired layer came back: ${gone}`);
}
assert(!/const (?:Garden|Mandala|Peel) = /.test(js), "E90 retired layer modules stay removed");
has(css, "body.on-page .hz-bg > :not(.hz-plate,.hz-story-art) { visibility:hidden; animation:none; }", "E90 a page shows only its own scene");
for (const el of ['id="scene"', 'id="choices"', 'id="gate-enter"', 'id="page-ways"', 'rel="manifest"']) has(html, el, "index element");
has(html, 'id="gate" class="hz-gate" aria-busy="true"', "E33 gate load state");
has(html, '<h1 class="hz-gate-title">HAZAMA</h1>', "E50 single visible title heading");
has(html, 'aria-describedby="gate-note"', "E33 entry audio/load description");
has(html, 'id="gate-note" class="hz-gate-note" role="status" aria-live="polite"', "E33 visible gate load status");
has(html, 'id="a11y-state" class="hz-sr-only" role="status" aria-live="polite" aria-atomic="true"', "E34 gauge state live summary");
has(html, "window.__hazamaArmRetry = armRetry", "E34 shared boot/data retry handler");
has(html, "window.location.reload()", "E34 retry action reloads the static shell");
has(html, 'current.scriptURL === expectedController', "E33/E56 current-controller version guard");
has(html, 'navigator.serviceWorker.addEventListener("controllerchange", onControllerChange)', "E33 old SW takeover wait");
const takeoverBody = (html.match(/const onControllerChange = \(\) => \{[\s\S]*?\n      \};/) || [""])[0];
has(takeoverBody, "finish(() => window.location.reload())", "E35 old SW takeover reloads the complete shell");
assert(!takeoverBody.includes("startRuntime"), "E35 old-controller navigation must not mix old CSS with current runtime");
assert(!/<script\s+[^>]*src=["']slice\.js\?v=/i.test(html), "E33 runtime must wait for SW takeover instead of direct script load");
has(js, 'gateEl.setAttribute("inert", "")', "E33 departed gate inert state");
has(js, 'gateEl.setAttribute("aria-hidden", "true")', "E33 departed gate accessibility state");
// E33/E34/E90: 起動の最後のひと続きを実走する。入口は、押した時の受け手が付いてから開く。言葉は、聴き比べが文字を描く前に決まる。本文が届かなければ再試行へ渡す
//   （知らせは入口の一行だけ＝本文の側では繰り返さない）。英語を待つ間と、英語だけが届かない時は entry-visual が見る。
{
  const source = (js.match(/\n  Promise\.all\(\[loadData\(\)[\s\S]*?\n  \}\);\n/) || [""])[0];
  const open = async (story, boot) => {
    const told = [], label = {}, enter = () => {};
    const button = { addEventListener: (_, fn) => { told.push(fn === enter ? "受け手" : "読み直し"); }, querySelector: () => label, set disabled(shut) { told.push(shut ? "閉じる" : "開く"); } };
    await vm.runInNewContext(source, {
      $: (id) => (id === "gate-enter" ? button : id === "gate-note" ? { classList: { add() {} } } : id === "scene" ? told.push("本文") && {} : null),
      loadData: async () => { if (!story) throw new Error("offline"); }, English: { wanted: false }, enter, Spiral: { load: () => false }, applyCycleSkin() {}, Glitch: { update() {}, start() {} },
      DepthWalk: null, Passage: null, gateEl: { setAttribute() {} }, setupListening() { told.push("聴き比べ"); }, setupLanguage() { told.push("言葉"); }, registerSlicePWA() { told.push("控え"); },
      console: { warn: (_, e) => { if (e.message !== "offline") told.push(e.message); } }, window: boot ? { __hazamaArmRetry: (words) => { told.push(words.split("。")[0]); } } : {}
    });
    return told.join(" ");
  };
  for (const [name, story, boot, expected] of [
    ["E33 the gate opens only once it is wired", true, true, "受け手 開く 言葉 聴き比べ 控え"],
    ["E34 a failed depth load hands over to retry", false, true, "控え 深度データを読み込めません"],
    ["E34 without the boot helper the gate itself reloads", false, false, "控え 開く 読み直し"]
  ]) { const told = await open(story, boot); assert(told === expected, `${name}: ${told}`); }
}
assert(/\.hz-chip\[hidden\]\s*\{[^}]*display:\s*none/.test(css),
  "E34 hidden audio chip must not render or enter the focus order before descent");
const gateErrorCss = (css.match(/\.hz-gate-note\.is-error\s*\{[^}]*\}/) || [""])[0];
assert(parseFloat((gateErrorCss.match(/font-size:\s*([\d.]+)rem/) || [])[1]) >= 0.8, "E34 readable boot error size");
assert(/color:\s*var\(--warn\)/.test(gateErrorCss), "E34 contrasted boot error color");
const choicesCss = (css.match(/\.hz-choices\s*\{[\s\S]*?\n\}/) || [""])[0];
for (const contract of ["flex: 0 0 auto", "min-height: 0", "max-height: min(56dvh, 34rem)", "overflow-y: auto", "overscroll-behavior: contain"]) {
  has(choicesCss, contract, `E34 short-viewport choices ${contract}`);
}
// E90: 挿絵のある頁は、本文と択をひと続きに送る。低い画面でも、頁そのものが縮んで中を送れる。
const pageCss = (css.match(/body\.on-page \.hz-page \{[^}]*\}/) || [""])[0];
for (const contract of ["flex:1 1 auto", "min-height:0", "overflow-y:auto", "overscroll-behavior:contain"]) has(pageCss, contract, "E90 page scroller");
has(js, "function queueA11yState", "E34 gauge state summary renderer");
for (const renderer of ["renderChoices", "renderEchoChoices", "renderEdgeChoices"]) {
  const body = (js.match(new RegExp(`function ${renderer}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`)) || [""])[0];
  assert((body.match(/queueA11yState\(\)/g) || []).length === 1,
    `E34 gauge summary must run exactly once in ${renderer}`);
}
assert((js.match(/^      queueA11yState\(\);/gm) || []).length === 3,   // E57: 解放タイマー内（着地の後）
  "E34 gauge summary must have exactly three renderer call-sites");
has(js, "if (b && a11yStateTimer)", "E34 stale gauge summary cancellation on next scene");
has(js, "戻り道 ${state.returnPaths}本。認識 ${lit}/${need}", "E34 gauge summary values");

// slice.js: 認識/Ωゲート(逆統合の核)＋二極終端＋認識インジケータ
has(js, "function gainRecognition", "recognition gain");
has(js, "isAttuned", "omega attunement gate");
has(js, "function renderEdge(", "edge terminal");
has(js, "浮上 — 表層へ帰る", "two-pole surface ending");
has(js, "核の外周に到達", "omega ending");
has(js, "function renderAttune", "recognition indicator");
has(css, ".hz-ways .seen", "slice.css recognition indicator style");

// E1: 記憶（spiral 層）＋縁の二択＋縁カード
has(js, '"hazama_spiral_v1"', "spiral storage key");
has(js, "function renderEdgeChoices", "edge two-way choices");
has(js, "function descendAgain", "descend-again (cycle deepen)");
has(js, 'mk("descend", "もう一度、沈む"', "edge re-descend label");
has(js, "すべて忘れる", "edge forget label");
has(js, "const EdgeCard", "edge share card");
// E44: safe destructive confirmation + keyboard-scrollable narrative, no new save fields.
has(html, 'aria-labelledby="reading-place" tabindex="-1"', "E44 cover keeps the inactive story out of Tab order");
has(js, "sceneEl.tabIndex = 0", "E44 active story is keyboard-scrollable");
const forgetDialog = (html.match(/<dialog id="forget-dialog"[\s\S]*?<\/dialog>/) || [""])[0];
has(forgetDialog, 'aria-describedby="forget-note"', "E44 memory erasure warning is associated with dialog");
has(forgetDialog, 'value="cancel" autofocus', "E44 non-destructive choice receives initial focus");
has(forgetDialog, 'value="forget"', "E44 erasure requires an explicit destructive answer");
assert(!/value="forget"[^>]*autofocus/.test(forgetDialog), "E44 destructive answer cannot be the default");
has(html, 'id="settings-comfort"', "E44 opt-in reading focus control");
has(css, "body.reading-comfort .hz-scene", "E44 isolated reading focus styling");

// E3: 認識2.0（読解の試験化）＝深い構造読み＋エコー門。原典給餌(E2)の燃料が揃っていること。
has(js, "const ECHO_BANK", "E3 echo bank");
const echoBank = (js.match(/const ECHO_BANK = \{[\s\S]*?\n  \};/) || [""])[0];   // E58: バンク内に限定
const echoKeys = [...echoBank.matchAll(/^\s{4}([A-Za-z_]+): "/gm)].map((m) => m[1]);
// E14: 中盤深度 G/I/O/R/W の真候補を追加＝Q/Z の門が中盤を取りこぼさない（≥20）。
assert(echoKeys.length >= 20, `E3/E14 echo bank entries: ${echoKeys.length} (need >=20)`);
for (const k of ["G", "I", "O", "R", "W"]) assert(echoKeys.includes(k), `E14 ECHO_BANK missing mid-depth key: ${k}`);
const litGates = (read("depths-shell.json").match(/"close":\s*1/g) || []).length;   // E90: 認識を灯すのは、戻り道を使う門
assert(litGates >= 10, `E3/E90 gates that light a recognition: ${litGates} (need >=10)`);
has(js, "surfaceErosion", "E3 surface erosion (recognition strips)");
has(js, "renderEchoChoices", "E3 echo gate renderer");
has(js, "ECHO_GATES", "E3 echo gate nodes");

// E7: 別の観測の痕跡（漂着・静的種・サーバ/保存なし）。fail-open seam(ingest)＋曖昧マーカー＋冷たい別の手。
has(js, "const Drift", "E7 drift module");
has(js, "foreign: true", "E7 foreign trace flag");
has(js, "function ingest", "E7 fail-open ingest seam");
assert(css.includes(".hz-line.scrawl.foreign"), "E7 foreign scrawl style");
assert(/\.hz-line\.scrawl\[data-mark\]::after \{[^}]*content: attr\(data-mark\)/.test(css), "E7 a drifted line carries its mark (not a fake live count)");

// E8: 漂着を below 以外（深い降下中＋戻ってきた表紙）にも届かせる＝大多数のプレイヤーが見える。
has(js, "function maybeForeignDrift", "E8 mid-descent drift");
has(js, "hz-gate-drift", "E8 returning-title drift");
assert(css.includes(".hz-gate-drift"), "E8 gate drift style");

// E9: 初回オンボーディング（一度きり・最小ヒント・没入を壊さない）。永続キーで二度と出ない。
has(js, "function onboardHint", "E9 onboarding hint");
has(js, '"hazama_onboarded_v1"', "E9 onboarding persist key");
assert(css.includes(".hz-onboard"), "E9 onboarding style");
// E90: 古いタブは新しい記録も忘却も上書きしない。忘れた後はまた書ける。保存できない時は理由だけを持つ。
{
  const module = [/  const state = \{[^\n]+/, /  const Spiral = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/].map((re) => (js.match(re) || [""])[0]).join("\n");
  const tab = (store, entered = true) => {
    const events = {}; let reloads = 0;
    const world = { entered, RETURN_PATHS_START: 5, freshLegacy: () => ({}),
      localStorage: { getItem: () => store.value, setItem: (key, value) => { if (store.full) throw new Error("full"); store.value = value; }, removeItem: () => { store.value = null; } },
      document: { hidden: false, querySelector: () => null, addEventListener() {} },
      window: { addEventListener: (type, fn) => { events[type] = fn; }, location: { reload: () => { reloads += 1; } } } };
    const { spiral, state } = vm.runInNewContext(`${module}\n({ spiral: Spiral, state })`, world);
    state.rank = 1; spiral.load();
    return { spiral, state, heard: () => events.storage(), reloads: () => reloads };
  };
  const store = { value: null }, a = tab(store), b = tab(store), title = tab(store, false);
  a.spiral.save(); b.state.attunement = 5;
  const first = store.value; b.spiral.save();
  // 残すのは集計だけ。戻り道・圧・観測者・鏡の門・今夜の道・賭け・遺言・案内の済み印は、どれも混ぜない。
  assert(JSON.stringify(Object.entries(JSON.parse(first)).sort()) === '[["attunement",0],["belowLoop",0],["cycle",0],["legacy",{}],["sank",true],["v",1],["visits",{}]]', `spiral save holds only the totals: ${first}`);
  assert(store.value === first && b.spiral.blocked === "tab" && a.spiral.blocked === "", "E90 an older tab must not overwrite newer progress");
  a.spiral.wipe(); b.spiral.save(); a.spiral.save(); const fresh = store.value; b.heard(); b.spiral.save();
  assert(store.value === fresh, "E90 an older tab must not bring back a forgotten record");
  b.spiral.wipe(); b.spiral.save();
  assert(store.value !== null && b.spiral.blocked === "", "E90 forgetting lets a stopped tab save again");
  title.heard();
  assert(title.reloads() === 1 && b.reloads() === 0, "E90 only a tab on the title reloads");
  title.state.attunement = 0; title.spiral.consumeCycleBump();
  assert(title.state.attunement === 5, "E90 a night begins from the newest record");
  // 二度試した応え方は、訪ねた数から分かる。保存する中身は増やさない。会ったかどうかは分からないので、会ったことにはしない。
  const back = (visits) => tab({ value: JSON.stringify({ v: 1, cycle: 1, attunement: 0, belowLoop: 0, visits, legacy: {}, sank: true }) }).state;
  const nights = [{}, { zero: 1 }, { zero: 2 }, { zero: 1, zero_hold: 1 }, { zero: 3, zero_hold: 1 }, { zero: 2, zero_hold: 2 }, { zero: 4, zero_hold: 2 }];
  assert(nights.map((visits) => back(visits).tried.join()).join("|") === "||child||child|hand|child,hand", "E90 a reload still knows what was tried twice");
  assert(nights.every((visits) => !back(visits).met.length), "E90 a reload never claims a meeting");
  const full = tab({ value: null, full: true }); full.spiral.save();
  assert(full.spiral.blocked === "device", "E90 a failed save is reported");
}

// E10: エコー門の初回グロス（一度きり・別キー永続）。
has(js, '"hazama_echo_onboarded_v1"', "E10 echo onboarding persist key");
has(js, "視たものだけが、ここを通る", "E10 echo gloss line");
assert(css.includes(".hz-onboard-echo"), "E10 echo gloss style");

// E5: 視覚の磨きとパターン変化（A1 surfaced / A4 phase-break / B1 focus / B3 title / B4 cycle）。
// css に新層・状態・a11y・タイトル擬似要素が立ち、dead CSS(.hz-tl-c) は回収済みであること。
has(css, "body.surfaced", "E5/A1 surfaced wash style");
// E12: Ω 突破の専用ウォッシュ（浮上の対極＝核が前面化）。両極の終端が視覚的に揃っていること。
has(css, "body.omega", "E12 omega breakthrough wash style");
has(js, 'classList.add("omega")', "E12 omega class applied at attuned edge");
assert(fnSrc("restart").includes('remove("surfaced", "omega"'), "E12 omega class cleared on restart");
// E13/E90: 持ち帰る絵も二極＝核の外周は底の光、浮上は上の光。画面で見た岸を、その夜の道の稜線で描き、今夜の門だけを、その道の印と名で灯す。
const moduleSrc = (name) => (js.match(new RegExp(`  const ${name} = \\(\\(\\) => \\{[\\s\\S]*?\\n  \\}\\)\\(\\);`)) || [""])[0];
const edgeCardBody = moduleSrc("EdgeCard");
{
  const roads = ["deep", "soma", "reso", "casc", "other"];   // StarKnot の印と、A の門の名が並ぶ順
  const story = JSON.parse(read("depths-shell.json"));
  const card = (attuned, road, ways = 3) => {
    let shore; const letters = [], gates = [];
    const pen = new Proxy({ measureText: () => ({ width: 1 }), createLinearGradient: () => ({ addColorStop() {} }), fillText: (letter) => { letters.push(letter); },
      fill() { gates.push({ lit: this.fillStyle === "#ffdf9f" }); }, stroke(mark) { if (mark) gates.at(-1).mark = mark.d; } }, { get: (own, key) => (key in own ? own[key] : () => {}) });
    vm.runInNewContext(`${["const WAYS_HOME = ", "const kinOf = ", "const roadOf = ", "const SLUICES = ", "const bySluice = "].map(lineSrc).join("\n")}\n${moduleSrc("Plate")}\n${edgeCardBody}\nEdgeCard.draw(${attuned})`, {
      $: () => null, window: { addEventListener() {} }, document: { body: {}, addEventListener() {}, createElement: () => ({ getContext: () => pen }) }, Path2D: class { constructor(d) { this.d = d; } },
      DATA: story, state: { activeTrunk: road === "deep" ? null : road, cycle: 0, attunement: 2, returnPaths: ways }, RETURN_PATHS_START: 5, ATTUNE: { omegaThreshold: 6 }, Locale: {}, tr: (text) => text, hashStr: () => 1,
      StarKnot: { gates: roads }, Hollow: { places: { A: ["", "", "", roads.map((name) => `〈${name}〉`)] } },
      paintHollow: (_canvas, _pen, map) => { shore = map; return { resize() {}, draw() {}, release() {} }; }
    });
    return { shore, words: letters.join(""), marks: gates.map((gate) => gate.mark).join(), lit: gates.filter((gate) => gate.lit).map((gate) => gate.mark).join() };
  };
  const core = card(true, "deep"), dawn = card(false, "deep");
  assert(core.shore.finale === "core" && core.words.includes("核の外周") && dawn.shore.finale === "dawn" && dawn.words.includes("浮上"), "E13/E90 the card keeps the two endings apart");
  // E90: 灯った戻り道と玄関を描くのは、文が玄関を語る夜（三本以上残して、水面へ帰った夜）だけ。
  assert([0, 2, 3, 5].map((ways) => +card(false, "deep", ways).shore.home).join("") === "0011" && !card(true, "deep", 5).shore.home, "E90 the porch is drawn only on the nights whose words lead to it");
  const cards = roads.map((road) => card(false, road));
  assert(new Set(cards.map((kept) => kept.shore.ridge)).size === 5, "E90 each road leaves its own skyline on the card");
  assert(cards.every((kept, i) => kept.marks === "reso,soma,deep,casc,other" && kept.lit === roads[i] && kept.words.match(/〈\w+〉/g)?.join() === `〈${roads[i]}〉`),
    `E90 the gates stand on the card as they do at the fork, and only tonight's is lit, with its own symbol and name: ${cards.map((kept) => kept.lit)}`);
}
// E39: 画像共有を受け取った先から作品へ戻れるよう、対応 Web Share payload に正規 URL を添える。
// 組み合わせ非対応なら従来の files-only payload、Web Share 非対応なら PNG 保存を維持する。
assert(edgeCardBody.includes('const SHARE_URL = "https://quietbriony.github.io/hazama/"'), "E39 EdgeCard canonical share URL present");
assert(/const shareData = \{[\s\S]*?files: \[file\][\s\S]*?url: SHARE_URL/.test(edgeCardBody), "E39 EdgeCard share payload carries file and URL");
assert(edgeCardBody.includes("navigator.canShare(shareData)"), "E39 EdgeCard preserves files-only fallback when combined share is unsupported");
{
  const sent = [];
  await vm.runInNewContext(`${edgeCardBody.replace("const cv = draw(attuned);", "const cv = card;")}\nEdgeCard.share(true)`, {
    card: { toBlob: (take) => take({}) }, File: class { constructor(_parts, name) { this.name = name; } }, state: { cycle: 2 }, tr: (text) => `〈${text}〉`, Date,
    navigator: { canShare: () => true, share: async (payload) => { sent.push(payload); } }
  });
  assert(sent.length === 1 && /^〈.+〉$/.test(sent[0].text) && sent[0].url === "https://quietbriony.github.io/hazama/" && sent[0].files[0].name === "hazama-edge-c2.png",
    `E90 the card is shared once, with a sentence in the player's own language: ${JSON.stringify(sent)}`);
}
// E14/E15/E56/E57: 縁の二つの決着は対。押した瞬間に択を消して一行と一音を返し、一拍おいて移る。終端の光は、その一拍のあいだ残す。
//   忘れる時は、言葉より先に記録と今夜の状態を消す。別の描画が先に入ったら、残りの一拍は捨てる。
{
  const decide = (name, interrupted) => {
    const told = [], later = [], glow = new Set(["surfaced", "omega"]);
    const context = vm.createContext({
      state: { returnPaths: 0 }, revealToken: 1, lastPhase: "", REDUCED: false, RETURN_PATHS_START: 5, DATA: {}, Preferences: {}, tr: (text) => text, Follow: { showReply() {} }, Plate: { hide() {} },
      choicesEl: { innerHTML: "択" }, sceneEl: { appendChild: (p) => { told.push(p.textContent.split("。")[0]); } }, window: { setTimeout: (fn) => { later.push(fn); } },
      document: { createElement: () => ({}), body: { classList: { remove: (...names) => { names.forEach((n) => glow.delete(n)); } } } },
      Audio: { pulseOnce: () => { told.push("沈む脈"); }, glitchHit: () => { told.push("破断音"); } },
      Spiral: { wipe: () => { told.push("記録を消す"); } }, clearRun: () => { told.push("今夜を消す"); }, restart: () => { told.push("初めから"); }, renderNode: (id) => { told.push(id); }
    });
    vm.runInContext(`${fnSrc("freshNight")}\n${fnSrc(name)}\n${name}()`, context);
    const now = [...told, `択「${context.choicesEl.innerHTML}」`, `光${glow.size}`].join(" ");
    if (interrupted) context.revealToken += 1;
    told.length = 0; later.forEach((fn) => fn());
    return [now, [...told, `光${glow.size}`].join(" "), context.state.returnPaths];
  };
  for (const [name, now, then] of [
    ["descendAgain", "——足の下で、床がほどける 沈む脈 択「」 光2", "zero 光0"],
    ["forgetAll", "記録を消す 今夜を消す ——消えた 破断音 択「」 光2", "初めから 光2"]
  ]) {
    const calm = decide(name, false), cut = decide(name, true);
    assert(calm[0] === now, `E14/E15 ${name} answers at once: ${calm[0]}`);
    assert(calm[1] === then, `E15/E56 ${name} moves on after the beat: ${calm[1]}`);
    assert(cut[0] === now && cut[1] === "光2", `E56 ${name} gives way to a newer page: ${cut[1]}`);
  }
  assert(decide("descendAgain", false)[2] === 5, "E90 the night after an ending begins with all five ways back");
}
// E16: 複線化（降りる幹を分ける）＝A の岐路が deep 幹(構造)/soma 幹(身体)を選び、Z で再合流（終端は共有）。
has(js, "activeTrunk", "E16 active-trunk state field");
assert(/fromId === "A"[\s\S]{0,240}activeTrunk/.test(js), "E16 fork selects the descent trunk at junction A");
// E17/E90: 流れの道は初めの夜から、崩壊の道は二夜目、並行の道は三夜目に A で開く。minCycle ゲート＋trunk フィールドで分岐。
assert(/filter\(\(c\) => !c\.minCycle/.test(js), "E17 cycle-gate filters choices by minCycle");
assert(/state\.activeTrunk = c\.trunk \|\|/.test(js), "E17 fork honors c.trunk (third trunk)");
// E90: 結末は、A で選んだ門と同じ道の名で語る。記録の「降り方」も同じ名を引く。
for (const activeTrunk of [null, "soma", "reso", "casc", "other"]) {
  const [road, told] = vm.runInNewContext(`${(js.match(/const ROADS = [^\n]+/) || [""])[0]}\n${fnSrc("endingReflection")}\n[ROADS[state.activeTrunk || "deep"], endingReflection(false)]`,
    { state: { activeTrunk }, isAttuned: () => false, Locale: {} });
  assert(told.startsWith(`${road}を下りて`), `E16/E90 the ending names the road that was taken: ${road} / ${told}`);
}
assert(fnSrc("renderEndingRecord").includes("tr(ROADS[trunk])"), "E17/E18/E20 the ending record names the road as well");
// E21: 音の軸色（幹ごとの微変調 setAxis ＋ 縁の呼気 breath）。human-gate＝耳で採否＝コード存在のみ検証。
has(js, "function setAxis", "E21 per-trunk audio axis");
has(js, "function breath", "E21 edge breath (呼気)");
has(js, "Audio.setAxis(state.activeTrunk)", "E21 axis set at trunk fork");
has(js, "Audio.breath(attuned, state.garden?.hz)", "E21/E90 the garden answers at the edge");

// E31: production audio governor（単一AudioContextのままmobile budget・peak guard・lifecycleを強化）。
has(js, "const AUDIO_BUDGETS", "E31 production audio tier budgets");
has(js, 'window.matchMedia("(pointer: coarse)")', "E31 coarse-pointer light tier");
has(js, "createDynamicsCompressor", "E31 master compressor guardrail");
has(js, "function suspendForVisibility", "E31 hidden-page audio suspend");
has(js, "function dispose", "E31 pagehide audio dispose");
has(js, "Audio.suspendForVisibility()", "E31 visibility lifecycle wiring");
has(js, "Audio.dispose()", "E31 pagehide lifecycle wiring");
has(js, "dryGain.gain.value = 0.85", "E31 preserves the production dry gain");
assert(!js.includes('import "./tools/sensory') && !js.includes('fetch("tools/sensory')
  && !/\bnew\s+Tone\b/.test(js) && !/\bTone\.(?:Player|Transport|Oscillator)\b/.test(js),
  "E31 production audio remains dependency-free and single-runtime");
// E19: 終端を勝ち取る＝reborn の Ω 貫きは認識が満ちるまで“見える鍵”でロック。賭けて勝ち取った時だけ Ω 終端。
assert(/requireAttune && !isAttuned\(\)/.test(js), "E19 Ω wager choice locked until attuned");
assert(/attuned = isAttuned\(\) && state\.wagered/.test(js), "E19 omega ending requires the wager");
assert(css.includes(".hz-choice.locked"), "E19 locked Ω door style");
// E14: choices の暴発タップ防止＝reveal 中は disabled・appear タイマーで false。
assert(js.includes("btn.disabled = true"), "E14 choice button disabled until appear");
assert(js.includes("btn.disabled = false"), "E14 choice button enabled after appear timer");
// E14/E90: 触れても、門はその門の色のまま明るくなる。頁では印と同じ --beam、結末の二枚では札の --rim。
assert(/body\.on-page:not\(\.on-shore\) \.hz-choice:hover:enabled \{[^}]*border-color:var\(--beam\)/.test(css), "E14/E90 hover keeps each gate's own hue");
assert(/body\.on-shore :is\(\.hz-choice\.descend,\.hz-chip\.path-return\):hover:enabled \{[^}]*border-color:var\(--rim\)/.test(css), "E14/E90 hover keeps each ending card's own hue");
// E14: 縁カード以外でも Q/Z のエコー門が文面で差分化（Z は外殻最終の質感）。
has(js, '外殻の最果て', "E14 echo gate Z intro line");
has(js, '目を閉じ、外殻に手を置く', "Z skip stays at the shell for its next choice");
// E14: chip タッチターゲット 44px（min-height）。
has(css, "min-height: 44px", "E14 chip 44px touch target");
// E14: onboard タイポ漂泊是正＝合成斜体回避（normal）＋ palt。
assert(/\.hz-onboard\s*\{[^}]*font-style:\s*normal/.test(css), "E14 onboard font-style normalized");
assert(/\.hz-onboard\s*\{[^}]*palt/.test(css), "E14 onboard uses palt feature");
has(css, ":focus-visible", "E5/B1 focus-visible a11y");
assert(!css.includes(".hz-gate-title::before") && !css.includes(".hz-gate-title::after"),
  "E50 title must have one readable layer");
assert(!css.includes(".hz-tl-c"), "E5/B3 dead CSS removed (.hz-tl-c must not remain)");
// js: dev hook・周回スキン・phase 跨ぎ検知。
has(js, "__hz", "E5/A3 dev hook namespace");
has(js, "applyCycleSkin", "E5/B4 cycle skin");
// E5/A4/E90: 深い相へ跨いだ瞬間だけ音が裂ける。音の低さは部屋の番号で沈み、圧は深いほど強く届く（沈下は途中で上限に着くため）。
{
  const visit = (REDUCED, ...rooms) => {
    const hits = [], heard = [], torn = [];
    const context = vm.createContext({
      REDUCED, state: { visits: {}, maxSink: 0 }, lastPhase: "surface", clamp01: (x) => Math.max(0, Math.min(1, x)), document: { body: { dataset: {} } },
      storySceneFor() {}, syncStoryArt() {}, renderAttune() {}, renderStatus() {},
      Audio: { glitchHit: () => { hits.push(1); }, update: (...v) => { heard.push(v.map((n) => +n.toFixed(3)).join()); } }, Glitch: { update: (...v) => { torn.push(v.join()); } }
    });
    vm.runInContext(`${js.match(/const SINK_SCALE = [^\n]+/)[0]}\n${js.match(/const PHASE_ORDER = [^\n]+/)[0]}\n${js.match(/function phaseFor\([^\n]+/)[0]}\n${fnSrc("applyAtmosphere")}`, context);
    const crossed = rooms.map(([sink, rank = 0, dread = 0, observer = 1]) => { Object.assign(context.state, { sink, rank, dread, observer }); hits.length = 0; context.applyAtmosphere(); return hits.length; });
    return { crossed: crossed.join(""), heard, torn };
  };
  const sinks = [[0], [5], [7], [11], [5], [11], [17], [40]];
  assert(visit(false, ...sinks).crossed === "01010110", "E5/E90 only a step into a deeper phase breaks the sound");
  assert(visit(true, ...sinks).crossed === "00000000", "E5/E90 reduced motion never breaks the sound");
  const { heard, torn } = visit(false, [22, 14, 1, 10], [22, 28, 1, 19], [0, 14]);
  assert(heard.join(" ") === "0.5,0.675,0.5 1,1,1 0.5,0,0", `E90 the room number lowers the sound, and dread weighs more the deeper it is: ${heard.join(" ")}`);
  assert(torn.join(" ") === "1,1 1,1 0.5,0", `E90 depth and dread reach the tearing: ${torn.join(" ")}`);
}
assert(!html.includes('data-text="Hazama"'), "E50 title must not keep the old text clone");

// docs 参照整合: README/AGENTS が存在しない scripts を案内していないこと（forward 撤去後の漂流防止）
for (const docFile of ["README.md", "AGENTS.md"]) {
  const t = read(docFile);
  for (const m of t.matchAll(/scripts\/[a-z0-9-]+\.(?:mjs|sh)/g)) {
    assert(existsSync(repoPath(m[0])), `${docFile} references missing ${m[0]}`);
  }
}

// manifest（root スコープ PWA）
let manifest;
try { manifest = JSON.parse(read("manifest.webmanifest")); } catch { failures.push("manifest invalid JSON"); }
if (manifest) {
  assert(typeof manifest.name === "string" && manifest.name.length > 0, "manifest name");
  assert(manifest.display === "standalone", "manifest display standalone");
  assert(Array.isArray(manifest.icons) && manifest.icons.some((i) => i.sizes === "192x192"), "manifest 192 icon");
  assert(manifest.icons.some((i) => i.sizes === "512x512"), "manifest 512 icon");
  assert(manifest.icons.some((i) => i.purpose === "maskable"), "manifest maskable icon");
  assert(!("orientation" in manifest) && manifest.id === "/hazama/", "E90 manifest: no orientation lock, stable app id");
}

// service worker（root スコープ・旧cache掃除prefix・build一式を precache）
has(sw, 'const CACHE_PREFIX = "hazama-pwa-"', "sw cache prefix");
for (const url of ["index.html", "manifest.webmanifest"]) has(sw, url, `sw precache ${url}`);
has(sw, '`slice.js?v=${RELEASE}`', "sw precache versioned slice.js");
has(sw, '`slice.css?v=${RELEASE}`', "sw precache versioned slice.css");
has(sw, "const CORE_PRECACHE_URLS", "sw atomic core precache list");
has(sw, "const OPTIONAL_PRECACHE_URLS", "sw optional visual precache list");
has(sw, "cache.addAll(CORE_PRECACHE_URLS.map(freshRequest))", "sw core precache rejects install atomically (E56: fresh requests)");
const corePrecache = (sw.match(/const CORE_PRECACHE_URLS = \[[\s\S]*?\n\];/) || [""])[0];
for (const core of ['"./"', '"index.html"', '`slice.css?v=${RELEASE}`', '`slice.js?v=${RELEASE}`', '`depths-shell.json?v=${RELEASE}`']) {
  has(corePrecache, core, `sw required core ${core}`);
}
assert(!corePrecache.includes(".catch"), "sw core precache failure must reject install and preserve the active cache");
const optionalPrecache = (sw.match(/const OPTIONAL_PRECACHE_URLS = \[[\s\S]*?\n\];/) || [""])[0];
assert(optionalPrecache.includes("icons/") && optionalPrecache.includes("assets/"),
  "sw optional precache should contain visual extras");
assert(!sw.includes("ignoreSearch"), "E90 sw: every versioned file, the rooms included, is answered by its exact version only");
// E90: 最初の訪問をすぐ閉じても、次の圏外で同じ表紙と言葉で始まる。
assert(/^const OPTIONAL_PRECACHE_URLS = \[\s*(?:\/\/[^\n]*\s*)*"assets\/hazama-title-e90\.webp",\s*"assets\/hazama-title-wide-e90\.webp",\s*`locales\/en\.json\?v=\$\{RELEASE\}`,/.test(optionalPrecache),
  "E90 sw: the title pictures and the English words are saved before the other extras");

// E33: core欠損時はinstallを失敗させ、旧Hazama cacheを消すactivateへ進ませない。
// 画像・iconだけの欠損はbest-effortでinstallを通す。実network/filesystemは使わないVM検証。
const missingPicture = "assets/gardens/through.webp";
async function simulateSwInstall({ failCore = false, failOptional = false, pictureFailures = 0, stale = "", whole = false } = {}) {
  const handlers = {};
  const deleted = [];
  // 版の印を確かめる相手は、実際に配る中身。stale だけは、前の版のものに替える（色の番号などに残る「e90」は、印ではない）。
  const core = new Map(), served = (url) => {
    const file = url.split("?")[0].replace("./", "index.html"), text = read(file);
    return file === stale ? text.replaceAll("?v=" + jsV, "?v=e0").replaceAll("release " + jsV, "release e0") + " #" + jsV + "ce9" : text;
  };
  const saved = new Set(), attempts = new Map();
  let skipWaitingCalls = 0;
  let active = 0, peak = 0;
  let coreRequests = [];
  const cache = {
    addAll: async (requests) => { coreRequests = requests; if (failCore) throw new Error("core miss"); for (const { url } of requests) core.set(url, served(url)); },
    delete: async (url) => core.delete(url),
    async add({ url }) {
      attempts.set(url, (attempts.get(url) || 0) + 1);
      peak = Math.max(peak, ++active);
      await Promise.resolve();
      active--;
      if (failOptional || (url === missingPicture && attempts.get(url) <= pictureFailures)) throw new Error("optional miss");
      saved.add(url);
    },
    keys: async () => Array.from(saved, url => ({ url: new URL(url, worker.location.href).href })),
    put: async () => {},
    match: async url => core.has(url) ? { text: async () => core.get(url) } : saved.has(url)
  };
  const cacheApi = {
    open: async () => cache,
    keys: async () => ["hazama-pwa-e30-static", "hazama-pwa-e30-runtime", "hazama-pwa-e32-static", "music-cache"],
    delete: async (key) => { deleted.push(key); return true; },
    match: async () => null
  };
  const worker = {
    location: new URL("https://example.test/hazama/sw.js?v=" + jsV),
    clients: { claim: async () => {} },
    skipWaiting: async () => { skipWaitingCalls += 1; },
    addEventListener: (type, handler) => { handlers[type] = handler; }
  };
  vm.runInNewContext(sw, {
    self: worker,
    caches: cacheApi,
    console: { log() {}, warn() {}, error() {} },
    URL,
    // E56: freshRequest（cache: "no-cache"）。Node の Request は相対 URL を受けないので VM では記録だけの代替。
    Request: class { constructor(url, init) { this.url = url; this.cache = init && init.cache; } },
    Promise
  });

  if (whole) for (const url of vm.runInNewContext(sw + "\nCORE_PRECACHE_URLS", { self: { location: worker.location, addEventListener() {} }, URL, Request: class {} })) core.set(url, read(url.split("?")[0].replace("./", "index.html")));
  let installPromise = Promise.resolve();
  handlers.install({ waitUntil: (promise) => { installPromise = Promise.resolve(promise); } });
  let installResolved = true;
  try { await installPromise; } catch { installResolved = false; }
  if (installResolved) {
    let activatePromise = Promise.resolve();
    handlers.activate({ waitUntil: (promise) => { activatePromise = Promise.resolve(promise); } });
    await activatePromise;
    // The first GET keeps the same background task alive, even when it
    // started at activation. A second GET must not start a new batch.
    const held = [];
    const request = { method: "GET", url: "https://other.test/", headers: new Map() };
    for (let i = 0; i < 2; i++) handlers.fetch({ request, waitUntil(p) { held.push(p); } });
    assert(held.length === 1, "hold background precache on the first fetch only");
    await held[0];
  }
  return { installResolved, skipWaitingCalls, attempts, peak, saved, deleted, coreRequests, core };
}
// E90: 配信の途中で前の版がひとつ混じったら、導入をやめて、それを捨てる。いまの版は、そのまま続く。
{
  const signOf = vm.runInNewContext(sw + "\nsignOf", { self: { location: new URL("https://example.test/hazama/sw.js"), addEventListener() {} }, URL, Request: class {} });
  const rooms = signOf(read("depths-shell.json")), kept = Number(sw.match(/const ROOMS_SIGN = (-?\d+);/)?.[1]);
  assert(kept === rooms, `E90 sw: the rooms have changed; set ROOMS_SIGN to ${rooms}`);
  for (const file of ["index.html", "slice.css", "slice.js", "depths-shell.json"]) {
    const mixed = await simulateSwInstall({ stale: file });
    assert(!mixed.installResolved && mixed.skipWaitingCalls === 0 && !mixed.deleted.length, `E90 sw: an older ${file} must stop the install and leave the running release alone`);
    assert(mixed.core.size >= 4 && ![...mixed.core.keys()].some((url) => url.startsWith(file)), `E90 sw: an older ${file} is not kept`);
    // 揃っている保存分は、同じ版の導入がもう一度走っても、そのまま使う。前の版を渡す配信で上書きしない。
    const again = await simulateSwInstall({ stale: file, whole: true });
    assert(again.installResolved && !again.coreRequests.length, `E90 sw: a whole store is never fetched over (${file})`);
  }
}
// E90: 名前と中身の版が違うかもしれないもの（別の版の名前が付いたもの）は、渡すだけで保存しない。
{
  const handlers = {}, kept = [], store = { put: async (request) => { kept.push(request.url); }, match: async () => undefined, keys: async () => [], add: async () => {} };
  vm.runInNewContext(sw, { self: { location: new URL("https://example.test/hazama/sw.js?v=" + jsV), addEventListener: (type, fn) => { handlers[type] = fn; } }, URL, Promise, setTimeout, console: { log() {}, warn() {} }, Request: class { constructor(url) { this.url = url; } },
    caches: { open: async () => store, match: async () => undefined }, fetch: async (request) => ({ ok: true, status: 200, url: request.url, clone() { return this; } }) });
  const ask = async (path) => {
    let answer = null; const url = new URL(path, "https://example.test/hazama/").href;
    handlers.fetch({ request: { method: "GET", url, headers: new Map() }, waitUntil() {}, respondWith(p) { answer = p; } });
    const given = (await answer)?.url === url; await new Promise((resolve) => setImmediate(resolve));
    return [given, kept.includes(url)].join();
  };
  const seen = []; for (const path of [`slice.js?v=${jsV}`, "assets/new.webp", "slice.js?v=e0", `slice.css?v=${jsV}&retry`]) seen.push(await ask(path));
  assert(seen.join(" ") === "true,true true,true true,false true,false", `E90 sw: only this release's own names are kept: ${seen.join(" ")}`);
}

const coreMiss = await simulateSwInstall({ failCore: true });
assert(!coreMiss.installResolved, "sw core miss must reject install");
assert(coreMiss.skipWaitingCalls === 0, "sw core miss must not skip waiting");
assert(coreMiss.deleted.length === 0, "sw core miss must preserve the active Hazama caches");
const optionalMiss = await simulateSwInstall({ failOptional: true });
assert(optionalMiss.installResolved && optionalMiss.skipWaitingCalls === 1,
  "sw optional visual miss should keep the complete core install usable");
assert(optionalMiss.attempts.size > 0 && [...optionalMiss.attempts.values()].every(n => n === 1),
  "do not retry the entire batch during a total outage");
for (const pictureFailures of [1, 2]) {
  const pass = await simulateSwInstall({ pictureFailures });
  assert(pass.peak > 0 && pass.peak <= 4, "bounded background requests");
  assert(pass.attempts.size === optionalMiss.attempts.size && pass.attempts.get(missingPicture) === 2,
    "retry a missing image exactly once");
  assert(pass.saved.has(missingPicture) === (pictureFailures === 1), "recover from a single drop");
  for (const [url,n] of pass.attempts) if (url !== missingPicture) assert(n === 1, "duplicate request " + url);
}
assert(optionalMiss.deleted.includes("hazama-pwa-e30-static") && optionalMiss.deleted.includes("hazama-pwa-e30-runtime"),
  "sw successful install should retire old Hazama caches");
assert(optionalMiss.deleted.includes("hazama-pwa-e32-static"),
  "sw successful install should retire the immediately previous Hazama cache");
assert(!optionalMiss.deleted.includes("music-cache"), "sw must not delete non-Hazama caches");
assert(optionalMiss.coreRequests.length >= 5 && optionalMiss.coreRequests.every((r) => r && r.cache === "no-cache"),
  "E56 sw core precache must revalidate every entry (cache: no-cache)");

// アイコン/アセット実体
for (const a of ["icons/icon-96.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/apple-touch-icon.png"]) nonEmpty(a);

// E90: 頁で使う絵は必ず在り、圏外でも出る。控えに挙げたものは、どれも実体がある。
const hasRe = (re, label) => assert(re.test(css), `${label} missing: ${re}`);
const usedArt = new Set([...css.matchAll(/url\("(assets\/[^"]+)"\)/g), ...html.matchAll(/(?:src|srcset)="(assets\/[^"]+)"/g)].map((m) => m[1]));
assert(usedArt.size >= 10, `E90 pictures are extractable: ${usedArt.size}`);
for (const file of usedArt) assert(optionalMiss.attempts.has(file), `E90 offline copy of a picture the pages use: ${file}`);
for (const url of optionalMiss.attempts.keys()) nonEmpty(url.split("?")[0]);

// E30: OG 堅牢化＝先頭 og:image は 1200×630 JPG（webp 非対応クライアント欠落対策）＋寸法宣言。
// og-card.jpg は LP と共有（E90: 中身は歩く地下の実画面＋題字）。png は後続フォールバックで残す。
// E32: indexOf の素朴比較（body の img でも成立し得た）を og:image 群のパースに置換＝契約を実体でロック。
nonEmpty("assets/og-card.jpg");
const ogImages = [...html.matchAll(/property="og:image"\s+content="([^"]+)"/g)].map((m) => m[1]);
assert(ogImages.length === 2, `E90 og:image count must stay 2 (got ${ogImages.length})`);
assert(ogImages[0] === "https://quietbriony.github.io/hazama/assets/og-card.jpg",
  "E30 first og:image must be the 1200x630 JPG (legacy/WhatsApp parsers take only the first)");
assert(ogImages[1].endsWith("icons/icon-512.png"), "E90 png og:image fallback retained");
const ogJpg = readFileSync(repoPath("assets/og-card.jpg")), ogSof = ogJpg.findIndex((b, i) => b === 0xff && (ogJpg[i + 1] === 0xc0 || ogJpg[i + 1] === 0xc2));
assert(ogJpg.readUInt16BE(ogSof + 5) === 630 && ogJpg.readUInt16BE(ogSof + 7) === 1200 && ogJpg.length < 205000, "E90 og-card.jpg must really be 1200x630 and stay light");
assert(ogImages.every((u) => u.startsWith("https://quietbriony.github.io/hazama/")), "E30 og:image must be absolute URLs");
has(html, 'property="og:image:width"', "E30 og:image width declared");
has(html, 'property="og:image:height"', "E30 og:image height declared");
const wIdx = html.indexOf('property="og:image:width"');
assert(wIdx > html.indexOf(ogImages[0]) && wIdx < html.indexOf(ogImages[1]),
  "E30 og:image:width/height must bind to the first og:image (declared between 1st and 2nd)");
has(html, 'property="og:image:alt"', "E32 og:image alt declared");
const cardAlts = [html, read("lp.html")].flatMap((page) => [...page.matchAll(/:image:alt" content="([^"]+)"/g)].map((m) => m[1]));
assert(cardAlts.length === 4 && new Set(cardAlts).size === 1, "E90 the shared card has one description on both pages");

// E36: 周回の変奏＝択の並び（kind 内 seeded shuffle）＋択の文言（CHOICE_VARIA バンク）＋zero_hold 変奏。
// 初見 cycle0 不変・決定論（worldSeed 系）・機構（to/sink/deep）不変・縁/エコー門は対象外、を契約でロック。
// E90: A の五つの水門だけは毎晩同じ順。並び・色・印・開く夜は choice-commit が、結末の五つの門は reading-control が実走する。
has(js, "const CHOICE_VARIA", "E36 choice varia bank");
has(js, "function orderedChoices", "E36 ordered choices fn");
assert(/state\.cycle < 1/.test(fnSrc("orderedChoices")), "E36 shuffle must be cycle-gated (cycle0 = authored order)");
assert(["renderChoices", "gatesOf", "renderEchoChoices", "renderEdgeChoices"].map((name) => fnSrc(name).includes("orderedChoices(node)")).join() === "true,true,false,false",
  "E36/E90 the gates in the picture stand in the order of the list; echo and edge keep their own");
assert(/state\.cycle >= 1 && CHOICE_VARIA\[/.test(js), "E36 label varia must be cycle-gated");
has(js, '"zero>A#descend"', "E36 varia key format (entry band)");
has(js, "月の明るい方へ、引き返す", "E36 seductive retreat variant");
has(js, "zero_hold: {", "E36 zero_hold node variants");
// 変奏は表示だけ＝choose(c) に渡る choice オブジェクトの機構フィールドへは触れない（t/sub の再代入が無いこと）
assert(!/c\.t\s*=|c\.sub\s*=/.test(js), "E36 varia must not mutate choice objects (display-only lead/sub)");

// E38: picker の seed 規約＝周回錨（transient 非依存）＋hashStr 拡散。回帰防止:
//  (1) picker は worldSeed() を参照しない（rank/maxRank で同周回の見えが揺れる）
//  (2) cycle 項に Math.imul を使わない（worldSeed 定数との XOR 相殺／imul 対の先頭 draw 縞）
const pickerSrc = (name) => fnSrc(name.replace(/^function /, ""));
for (const name of ["function orderedChoices"]) {
  const src = pickerSrc(name);
  assert(src.length > 0, `E38 picker present: ${name}`);
  assert(!/worldSeed\(/.test(src), `E38 ${name} must not depend on worldSeed() (transient rank/maxRank)`);
  assert(!/Math\.imul\((state\.cycle|c) \+ 1/.test(src), `E38 ${name} must diffuse cycle via hashStr, not imul`);
}
const labelLine = (js.match(/const vr = mulberry32\([^\n]*/) || [""])[0];
assert(labelLine.includes('hashStr("label:') && !labelLine.includes("worldSeed(") && !labelLine.includes("Math.imul("),
  "E38 label varia seed must be cycle-anchored hashStr (no worldSeed/imul)");

// depths-shell（本文データ）: start＋ノード数＋choice到達性
let depths;
try { depths = JSON.parse(read("depths-shell.json")); } catch { failures.push("depths-shell.json invalid JSON"); }
if (depths) {
  assert(depths.start && depths.nodes && depths.nodes[depths.start], "depths start node");
  assert(Object.keys(depths.nodes).length >= 30, "depths node count");
  const ids = new Set(Object.keys(depths.nodes));
  const missing = [];
  for (const [id, node] of Object.entries(depths.nodes)) {
    for (const c of node.choices || []) {
      const t = c.to;
      if (!t || t.startsWith("__") || t === "below") continue;
      if (!ids.has(t)) missing.push(`${id} -> ${t}`);
    }
  }
  assert(missing.length === 0, `depths missing choice targets: ${missing.join(", ")}`);
  // E4/E90: 鏡の門の一節は、どれもその部屋の本文にそのまま在る（見ていない言葉を「見た」と答えさせない）。
  for (const [k, words] of Object.entries(vm.runInNewContext(`${echoBank}; ECHO_BANK`))) {
    assert(depths.nodes[k]?.lines.some((line) => line.t.includes(words)), `E90 ECHO_BANK fragment is not in the text of its room: ${k} ${words}`);
  }
  // E6(監査)/E90: 深い読み(deep)も、戻り道を使う門(close)も、降りる門だけ＝「使えば必ず灯る」を破る門を作らない。
  for (const [id, node] of Object.entries(depths.nodes)) {
    for (const c of node.choices || []) {
      assert(!((c.deep || c.close) && c.kind !== "descend"), `deep/close on non-descend choice: ${id} -> ${c.to} (kind=${c.kind})`);
    }
  }
  // E6(監査): ECHO_GATES の発火ノード(Q/Z 等)が depths に実在すること（リネームで門が永久に出ない事故を止める）。
  const gateMatch = js.match(/const ECHO_GATES = \[([^\]]*)\]/);
  const gateNodes = gateMatch ? (gateMatch[1].match(/"([^"]+)"/g) || []).map((s) => s.replace(/"/g, "")) : [];
  assert(gateNodes.length > 0, "ECHO_GATES not parseable");
  for (const g of gateNodes) assert(depths.nodes[g], `ECHO_GATES node not in depths: ${g}`);
  // E16: soma 幹（複線化）の実在＋A surface→soma 入口＋Y_soma→Z 再合流。
  for (const sid of ["B_soma", "D_soma", "F_soma", "J_soma", "N_soma", "S_soma", "V_soma", "Y_soma"]) {
    assert(depths.nodes[sid], `E16 soma trunk node missing: ${sid}`);
  }
  const aSurface = (depths.nodes["A"]?.choices || []).find((c) => c.kind === "surface");
  assert(aSurface && aSurface.to === "B_soma", "E16 A surface choice enters soma trunk (B_soma)");
  const ySomaTargets = (depths.nodes["Y_soma"]?.choices || []).map((c) => c.to);
  assert(ySomaTargets.includes("Z"), "E16 soma trunk reconverges to Z");
  // E17: reso 幹（第3の幹）の実在＋A の reso 選択＋Y_reso→Z 再合流。
  for (const rid of ["B_reso", "E_reso", "H_reso", "M_reso", "S_reso", "Y_reso"]) {
    assert(depths.nodes[rid], `E17 reso trunk node missing: ${rid}`);
  }
  const aReso = (depths.nodes["A"]?.choices || []).find((c) => c.trunk === "reso");
  assert(aReso && aReso.to === "B_reso", "E17 A reso choice enters reso trunk");
  const yResoTargets = (depths.nodes["Y_reso"]?.choices || []).map((c) => c.to);
  assert(yResoTargets.includes("Z"), "E17 reso trunk reconverges to Z");
  // E18: casc 幹（第4の幹）の実在＋A の casc 選択＋Y_casc→Z 再合流。
  for (const cid of ["B_casc", "E_casc", "H_casc", "M_casc", "S_casc", "Y_casc"]) {
    assert(depths.nodes[cid], `E18 casc trunk node missing: ${cid}`);
  }
  const aCasc = (depths.nodes["A"]?.choices || []).find((c) => c.trunk === "casc");
  assert(aCasc && aCasc.to === "B_casc", "E18 A casc choice enters casc trunk");
  const yCascTargets = (depths.nodes["Y_casc"]?.choices || []).map((c) => c.to);
  assert(yCascTargets.includes("Z"), "E18 casc trunk reconverges to Z");
  // E20: other 幹（第5の幹）の実在＋A の other 選択＋Y_other→Z 再合流。
  for (const oid of ["B_other", "E_other", "H_other", "M_other", "S_other", "Y_other"]) {
    assert(depths.nodes[oid], `E20 otherself trunk node missing: ${oid}`);
  }
  const aOther = (depths.nodes["A"]?.choices || []).find((c) => c.trunk === "other");
  assert(aOther && aOther.to === "B_other", "E20 A otherself choice enters other trunk");
  const yOtherTargets = (depths.nodes["Y_other"]?.choices || []).map((c) => c.to);
  assert(yOtherTargets.includes("Z"), "E20 otherself trunk reconverges to Z");
  // E17/E18/E20/E90: 初めの夜は三つ、その先は一夜にひとつずつ開く＝封じた門の「次の夜に」「その次の夜に」がいつも本当になる。
  assert((depths.nodes["A"]?.choices || []).map((c) => c.minCycle || 0).join() === "0,0,0,1,2", "E90 A opens three roads on the first night, then one more each night");
  // E19: reborn に Ω 貫き(requireAttune・wager) と安全な浮上(賭けない) の2終端。
  const rebornEndings = (depths.nodes["reborn"]?.choices || []).filter((c) => c.to === "__edge");
  assert(rebornEndings.length >= 2, "E19 reborn has wager + safe-surface endings");
  assert(rebornEndings.some((c) => c.requireAttune && c.wager), "E19 reborn has locked Ω wager ending");
  assert(rebornEndings.some((c) => !c.requireAttune), "E19 reborn keeps an always-open surface ending");
}

// E22: 紹介 LP（表玄関）＋OG カード。ゲーム本体とは別ページ・自己完結（slice ランタイム非依存）・ゲームへ導線。
nonEmpty("lp.html");
const lpHtml = read("lp.html");
has(lpHtml, 'href="./"', "E22 LP links into the game (./)");
has(lpHtml, 'href="./#listen"', "E81 LP links to the silent A/B screen");
has(lpHtml, "assets/og-card.jpg", "E22 LP references the OG card");
const lpPictures = [...lpHtml.matchAll(/<img src="(assets\/[^"]+)"/g)].map((m) => m[1]);
assert(lpPictures.length === 2, "E90 LP shows the garden and the gates");
for (const file of lpPictures) assert(readFileSync(repoPath(file)).length < 72000, `E90 LP picture stays light: ${file}`);
has(lpHtml, 'og:image:width" content="1200"', "E22 LP OG card declares 1200x630");
assert(!lpHtml.includes("slice.js") && !lpHtml.includes("slice.css"), "E22 LP is self-contained (no game runtime deps)");

// E23: 遺言（限界の声が testament を遺して消える）＝Drift seam の attuned 専用 departed-voice（単一 seat）。
has(js, "function pickTestament", "E23 testament picker");
has(js, "const TESTAMENT", "E23 testament bank");
has(js, "遺言", "E23 testament mark (departed-voice)");
const driftFn = (js.match(/function maybeForeignDrift\([\s\S]*?\n  \}/) || [""])[0];
assert(driftFn && !driftFn.includes("pickTestament"), "E23 mid-descent seat must not emit testament (single seat)");

// E24: GUI 品質の磨き（既定不変・追加のみ）＝細い palette スクロールバー・タップ発光除去・選択色・prefers-contrast a11y。
has(css, "scrollbar-width", "E24 thin scrollbar");
has(css, "-webkit-tap-highlight-color", "E24 tap-highlight removed");
has(css, "::selection", "E24 palette selection");
has(css, "prefers-contrast: more", "E24 opt-in high-contrast a11y (game)");
has(lpHtml, "prefers-contrast: more", "E24 opt-in high-contrast a11y (LP)");
has(lpHtml, "scrollbar-width", "E24 LP thin scrollbar");

// E25: design レビュー反映（既定不変・feedback/a11y）＝認識パルス・focus 移動・soma 幹中立・safe-area 左右・onboard SR。
has(css, ".hz-ways i[data-turned] { animation:hollow-pip", "E25 recognition pulse feedback");
has(css, "env(safe-area-inset-right)", "E25 landscape safe-area (right)");
has(css, "env(safe-area-inset-left)", "E25 landscape safe-area (left)");
has(js, "preventScroll", "E25 focus first choice after reveal (a11y)");
assert(/JUNCTIONS\.has\(state\.id\)\) return before;/.test(js) && depths.nodes.A.choices.every((c) => !c.close && !c.requireAttune), "E25/E90 the five roads at A cost nothing and light nothing");
has(js, 'p.id = "hz-hint-onboard"', "E25/E57 onboarding hint is described via the landing choice");

// E26: design レビュー propose 反映＝replay 発見性/初◆グロス/浮上の音戻し/新幹 affordance。
assert(depths?.nodes?.reborn?.choices?.some(c => c.to === "zero"), "reborn keeps a direct route to the next fork");
has(js, "ATTUNE_GLOSS_KEY", "E26 first-recognition gloss (one-time, own key)");
has(js, "function attuneGlossHint", "E26 attune gloss hint");
has(js, "Audio.update(0.16", "E26 surface pole reopens audio (音が戻る)");
assert(/state\.cycle === c\.minCycle/.test(js), "E26 newly-opened trunk affordance");
has(css, "hz-choice-open", "E26 newly-opened trunk glow");

// E27/E90: 押下の確定感／本文に触れれば、初見でも残りが出る（実走は reading-control）／封印された扉。
has(js, 'classList.add("chosen")', "E27 choice confirm juice");
has(js, "sceneSkipHandler", "E27 revisit fast-forward handler");
assert(/\n      sceneSkipHandler = finish;\n      sceneEl\.addEventListener\("click", sceneSkipHandler\);/.test(fnSrc("renderNode")), "E27/E90 touching the text brings out the rest, first visit included");
has(js, "locked ghost", "E27 sealed-door ghost choice");
has(css, ".hz-choice.chosen", "E27 chosen style");
has(css, ".hz-choice.ghost", "E27 ghost style");

// E28: 操作言語の統一＝押下の確定感と focus 着地をエコー門・縁の択にも（renderChoices と同じイディオム）。
has(js, "function confirmThen", "E28 shared confirm helper");
assert(["renderChoices", "renderEchoChoices", "renderEdgeChoices"].every((name) => fnSrc(name).includes("confirmThen(btn, ")), "E28 confirmThen wired to choices + echo + edge");
assert((js.match(/focus\(\{ preventScroll: true \}\)/g) || []).length >= 3, "E28 focus landing at choices + echo + edge");

// E56: レビュー輪（5レンズ：変奏×後続変更／起動・PWA／選択の状態機械／CSS・性能／QA 正典）の客観是正を契約でロック。
// (1) 版の同期＝locales fetch も照合・index/slice の全 ?v= 参照が同版・RELEASE の導出式を固定
const localeV = (js.match(/"locales\/en\.json\?v=([a-z0-9.]+)"/) || [])[1];
assert(localeV === jsV, `E56 slice.js locale catalog version mismatch: locale=${localeV} index=${jsV}`);
for (const [name, text] of [["index.html", html], ["slice.js", js]]) {
  for (const m of text.matchAll(/\b(?:slice\.(?:css|js)|sw\.js|depths-shell\.json|locales\/en\.json)\?v=([a-z0-9.]+)/g)) {
    assert(m[1] === jsV, `E56 ${name} stale version ref: ${m[0]} (index=${jsV})`);
  }
}
has(sw, 'const RELEASE = VERSION.replace("hazama-pwa-", "")', "E56 sw RELEASE derives from VERSION");
// (2) SW: network の HTML を cache に書かない・offline fallback は scope 直下だけ・precache は再検証・optional は activate 後
const htmlBranch = (sw.match(/if \(isHtmlRequest\(request\)\) \{[\s\S]*?\n    return;\n  \}/) || [""])[0];
assert(htmlBranch && !htmlBranch.includes("putIfOk"), "E56 sw HTML branch must not cache network HTML (old SW + new HTML offline mix)");
// E90: 保存分があれば4秒で見切り、無ければ待ち続ける。本文データは途中で止まっても見切る。配信側の不調（400番以上）でも保存分を出し、
//   無ければその返事のまま。転送（0番）はそのままブラウザへ渡す。
{
  const source = (sw.match(/const STALL_MS[\s\S]*?\n\}\n/) || [""])[0];
  const race = async (network, saved) => {
    let fire = null, ms = 0;
    const go = vm.runInNewContext(source + "freshOrSaved", { Promise, setTimeout: (fn, wait) => { fire = fn; ms = wait; } });
    let result = "waiting";
    go(network(), async () => saved && { status: saved }).then((v) => { result = v?.status; }, () => { result = "network error"; });
    const settle = () => new Promise((resolve) => setImmediate(resolve));
    await settle(); const early = result; fire(); await settle();
    return [early, result, ms].join(" / ");
  };
  const never = () => new Promise(() => {}), offline = () => Promise.reject(new Error("offline")), answer = (status) => async () => ({ status });
  for (const [network, saved, expected] of [
    [answer(200), "saved", "200 / 200 / 4000"],
    [answer(0), "saved", "0 / 0 / 4000"],
    [answer(404), "saved", "saved / saved / 4000"],
    [answer(503), "saved", "saved / saved / 4000"],
    [answer(503), undefined, "503 / 503 / 4000"],
    [never, "saved", "waiting / saved / 4000"],
    [never, undefined, "waiting / waiting / 4000"],
    [offline, "saved", "saved / saved / 4000"],
    [offline, undefined, "network error / network error / 4000"]
  ]) { const seen = await race(network, saved); assert(seen === expected, `E90 sw stalled or failing network: expected ${expected}, got ${seen}`); }
  assert((sw.match(/freshOrSaved\(fetch\(request, \{ cache: "no-cache" \}\)/g) || []).length === 1, "E90 sw a page that does not arrive gives way to the saved one");
}
has(sw, 'new Request(url, { cache: "no-cache" })', "E56 sw precache revalidates (no HTTP-cache reuse)");
const installBody = (sw.match(/addEventListener\("install"[\s\S]*?\n\}\);/) || [""])[0];
assert(installBody && !installBody.includes("OPTIONAL_PRECACHE_URLS"), "E56 sw install waits for core only");
has(sw, "function precacheOptional", "E56 sw optional precache after activate");
assert(/clients\.claim\(\)\)\s*\n\s*\.then\(\(\) => \{ ensureOptional\(\); \}\)/.test(sw), "E56/E57 sw optional precache is fire-and-forget after claim");
// (3) inline boot: opaque origin ガード・runtime 停止の期限・takeover 失敗時の cache 起動（controllerchange は待ち続ける）
has(bootScript, "/^https?:$/.test(window.location.protocol)", "E56 boot protocol guard");
has(bootScript, "const cachedShell", "E56 boot cached-shell fallback");
has(bootScript, "window.clearTimeout(stalled); disarmRetry();\n            if (!window.__hz) failBoot(", "E56/E57 boot runtime stall timer (disarmed on load)");
has(bootScript, "const timeoutId = window.setTimeout(giveUp, 10000)", "E56 boot timeout routes through giveUp");
assert(!/if \(ready\) return finish\(\(\) => window\.location\.reload\(\)\)/.test(bootScript), "E56 cached-shell path starts runtime, never reloads");
has(bootScript, "if (ready) return finish(() => { disarmRetry(); startRuntime(true); })", "E56/E57 cached-shell path starts runtime (retry disarmed)");
// (4) slice.js: 退路の約束／キーリピート／reduced の解放猶予／drift 周回錨
has(js, "const spends = isRetreat ?", "E56 unified path-spend predicate");
has(js, 'if (!e.repeat || (e.key !== "Enter" && e.key !== " ")) return;', "E56 key-repeat guard");
assert((js.match(/REDUCED \? REDUCED_UNLOCK_MS :/g) || []).length === 3, "E56 reduced unlock delay on all three renderers");
has(js, 'hashStr("drift8c:"', "E56 foreign drift cycle anchor (cycle0 unchanged)");
// (5) css: 「濃く」が薄くならない・locked/扉の出現順・死に規則の除去
const lumOf = (hex) => {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};
const inkDim = (css.match(/:root\s*\{[^}]*--ink-dim:\s*(#[0-9a-f]{6})/i) || [])[1];
const inkDimMore = (css.match(/prefers-contrast: more\)\s*\{[\s\S]*?--ink-dim:\s*(#[0-9a-f]{6})/i) || [])[1];
assert(inkDim && inkDimMore && lumOf(inkDimMore) > lumOf(inkDim), `E56 prefers-contrast:more must not lower --ink-dim below default (${inkDimMore} vs ${inkDim})`);
hasRe(/\.hz-choice:is\(\.locked, \.ghost, \.echo-skip\):not\(\.in\)\s*\{\s*opacity:\s*0/, "E56 locked/ghost wait for appearance");
assert(!css.includes(".hz-choices::before"), "E56 dead choices fade removed");
assert(!css.includes(".hz-strike"), "E56 unused strike class removed");

// E56: inline boot の状態機械を VM で実走（SW / cache / timer を模擬・network なし）。
//   fresh / current controller → 即起動／旧 controller → takeover 待ち → controllerchange で reload／
//   timeout・register 失敗 → 新版 css/js が cache にあれば起動、無ければ再試行＋controllerchange 待ち続行／
//   非 http(s)・serviceWorker getter が投げる origin → 起動／runtime script 停止 → 20s で再試行。
//   E90: cache に無くても、いまの worker 越しに同じ版の runtime が届けば起動。served はそこで届く版（"offline"＝圏外・"silent"＝返事なし）。
//        版は中身で見る。style は見た目だけの版、savedAs は保存分の中身の版、tag は worker 越しの控え／tagNow は配信元の札。
const currentCss = `slice.css?v=${cssV}`;
const currentJs = `slice.js?v=${jsV}`;
const fullShell = [currentCss, currentJs];
async function simulateBoot({ controller = null, incoming = null, register = "resolve", cachedUrls = [], protocol = "https:", throwingNavigator = false, registration = {}, served = controller ? "e0" : jsV, style = served, savedAs = jsV, tag = "old", tagNow = "new", languages = ["ja"] } = {}) {
  const timers = [], asked = []; let now = 0, mute = false;
  const written = (url, version) => String(url).startsWith("slice.css") ? `/* release ${version} #e90ace */` : `register("sw.js?v=${version}") // e90`;
  const listeners = { controllerchange: [] };
  const appended = [];
  const noteEl = { textContent: "", classList: { add() {}, remove() {} } };
  const labelEl = { textContent: "物語を読む" };
  const gateButton = { disabled: true, clicks: [], querySelector: () => labelEl, addEventListener(type, fn) { this.clicks.push(fn); }, removeEventListener(type, fn) { this.clicks = this.clicks.filter((f) => f !== fn); } };
  const document = {
    documentElement: { lang: "ja" },
    baseURI: "https://example.test/hazama/",
    querySelector: (sel) => (sel === 'link[rel="stylesheet"]' ? { getAttribute: () => currentCss } : null),
    getElementById: (id) => (id === "gate" ? { setAttribute() {} } : id === "gate-enter" ? gateButton : id === "gate-note" ? noteEl : null),
    createElement: () => ({}),
    body: { appendChild: (el) => appended.push(el) }
  };
  const sw = {
    controller,
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    removeEventListener: (type, fn) => { listeners[type] = (listeners[type] || []).filter((f) => f !== fn); },
    register: () => (register === "reject" ? Promise.reject(new Error("offline")) : Promise.resolve({ installing: incoming })),
    getRegistration: async () => registration
  };
  let dropped = 0; const deleted = [];
  registration.unregister = async () => { dropped += 1; return true; };
  const navigator = { languages };
  if (throwingNavigator) Object.defineProperty(navigator, "serviceWorker", { get() { throw new Error("SecurityError"); } });
  else navigator.serviceWorker = sw;
  let reloads = 0;
  const cacheEntries = cachedUrls.map((url) => new URL(url, document.baseURI));
  const window = {
    location: { protocol, reload: () => { reloads += 1; } },
    setTimeout: (fn, ms) => { timers.push({ fn, at: now + ms }); return timers.length; },
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].fn = null; },
    caches: {
      keys: async () => ["hazama-pwa-e0-static", "music-cache"],
      delete: async (key) => { deleted.push(key); return true; },
      async match(url, { ignoreSearch = false } = {}) {
        const request = new URL(url, document.baseURI);
        const hit = cacheEntries.find((entry) => entry.href === request.href ||
          (ignoreSearch && entry.origin === request.origin && entry.pathname === request.pathname));
        return hit && { url: hit.href, text: async () => written(url, savedAs) };
      }
    }
  };
  const network = async (url, { method = "GET", cache = "default" } = {}) => {
    asked.push([method, url, cache].join(" "));
    if (served === "offline") throw new Error("offline");
    return mute || served === "silent" || style === "silent" && String(url).startsWith("slice.css") ? new Promise(() => {}) : { ok: true, headers: { get: () => method === "HEAD" ? tagNow : tag }, text: async () => written(url, String(url).startsWith("slice.css") ? style : served) };
  };
  const context = vm.createContext({ document, navigator, window, caches: window.caches, URL, Promise, console, fetch: network });
  const flush = async () => { for (let i = 0; i < 12; i++) await new Promise((resolve) => setImmediate(resolve)); };
  const advance = async (ms) => {
    const end = now + ms;
    for (;;) {
      const due = timers.map((t, i) => ({ t, i })).filter(({ t }) => t.fn && t.at <= end).sort((a, b) => a.t.at - b.t.at)[0];
      if (!due) break;
      now = due.t.at; const fn = due.t.fn; due.t.fn = null; fn();
      await flush();
    }
    now = end; await flush();
  };
  vm.runInContext(bootScript, context);
  await flush();
  const controllerChange = async (next) => { sw.controller = next; for (const fn of listeners.controllerchange.slice()) fn(); await flush(); };
  return { mute() { mute = true; }, appended, asked, document, noteEl, labelEl, gateButton, listeners, advance, controllerChange, window, deleted, dropped: () => dropped, reloads: () => reloads };
}
const CURRENT = { scriptURL: "https://example.test/hazama/sw.js?v=" + jsV };
const OLD = { scriptURL: "https://example.test/hazama/sw.js?v=e0" };
{
  const fresh = await simulateBoot();
  assert(fresh.appended.length === 1 && fresh.reloads() === 0, "E56 boot: no controller starts the runtime at once");
  const current = await simulateBoot({ controller: CURRENT });
  assert(current.appended.length === 1 && current.reloads() === 0, "E56 boot: current controller starts the runtime at once");
  const bundled = await simulateBoot({ controller: OLD, protocol: "app:", served: jsV });
  assert(bundled.appended.length === 1, "E56 boot: non-http(s) origin never waits for a service worker");
  const opaque = await simulateBoot({ throwingNavigator: true });
  assert(opaque.appended.length === 1, "E56 boot: a throwing serviceWorker getter still starts the runtime");
  // E90: 見張りの worker がいない訪問では、新しい頁に前の版の runtime や見た目が届いたら、始めずにそう言う。再試行は、ブラウザの控えも取り直す。
  for (const [halfway, what] of [[{ served: "e0" }, "runtime"], [{ style: "e0" }, "stylesheet"]]) {
    const early = await simulateBoot(halfway), press = () => early.gateButton.clicks[0]({ preventDefault() {}, stopImmediatePropagation() {} });
    assert(!early.appended.length && early.noteEl.textContent.startsWith("更新の途中です") && early.labelEl.textContent === "再試行" && !early.gateButton.disabled, `E90 boot: an older ${what} under the new page does not start`);
    await early.advance(30000);
    assert(early.noteEl.textContent.startsWith("更新の途中です"), "E90 boot: and it is not called slow later");
    press();
    assert(early.noteEl.textContent.startsWith("深度を読み込み中") && early.gateButton.disabled && early.labelEl.textContent !== "再試行", "E90 boot: the press is answered at once");
    await early.advance(1);
    assert(early.reloads() === 1 && [currentJs, currentCss].every((url) => early.asked.includes(`GET ${url} reload`)), "E90 boot: trying again asks past the browser's own copy");
  }
  // 取り直しの返事が来なくても、二十秒で開き直す。見た目だけが届かないなら、四秒待って始める。
  const adrift = await simulateBoot({ served: "e0" }); adrift.mute(); adrift.gateButton.clicks[0]({ preventDefault() {}, stopImmediatePropagation() {} });
  await adrift.advance(19000); assert(adrift.reloads() === 0, "E90 boot: a slow line is given its time");
  await adrift.advance(2000); assert(adrift.reloads() === 1, "E90 boot: a silent line does not end the visit");
  const unstyled = await simulateBoot({ style: "silent" });
  await unstyled.advance(3000); assert(unstyled.appended.length === 0, "E90 boot: the stylesheet gets a moment to answer");
  await unstyled.advance(1500); assert(unstyled.appended.length === 1, "E90 boot: a stylesheet that never answers does not lock the door");
  const unread = await simulateBoot({ served: "offline" }), hanging = await simulateBoot({ served: "silent" });
  assert(unread.appended.length === 1, "E90 boot: what cannot be read is left to the script itself");
  await hanging.advance(20000);
  assert(!hanging.appended.length && hanging.labelEl.textContent === "再試行", "E90 boot: a first visit without an answer ends in retry after twenty seconds");
  assert(current.asked.length === 0, "E90 boot: a current worker already vouches for its files");

  const handoff = await simulateBoot({ controller: OLD });
  assert(handoff.appended.length === 0 && handoff.noteEl.textContent === "更新を確認中…", "E56 boot: old controller waits for takeover");
  await handoff.advance(500);
  await handoff.controllerChange(CURRENT);
  assert(handoff.reloads() === 1 && handoff.appended.length === 0, "E56 boot: takeover reloads the shell exactly once");
  assert(handoff.listeners.controllerchange.length === 0, "E56 boot: settled takeover stops listening");

  const cachedLate = await simulateBoot({ controller: OLD, cachedUrls: fullShell });
  const atOnce = cachedLate.appended.length;
  await cachedLate.advance(10000);
  assert(atOnce === 1 && cachedLate.appended.length === 1 && cachedLate.reloads() === 0, "E56/E90 boot: a release that is already saved starts at once, and once");
  const refused = { state: "installing", addEventListener(_, fn) { this.changed = fn; } };
  const unsaved = await simulateBoot({ controller: OLD, incoming: refused, served: jsV }), before = unsaved.appended.length;
  refused.state = "redundant"; refused.changed?.(); await unsaved.advance(1);
  assert(before === 0 && unsaved.appended.length === 1 && unsaved.reloads() === 0, "E90 boot: an install that fails does not cost the visitor ten seconds");
  assert(cachedLate.listeners.controllerchange.length === 0, "E56 boot: runtime started from cache stops listening (no reload mid-game)");
  await cachedLate.controllerChange(CURRENT);
  assert(cachedLate.reloads() === 0, "E56 boot: a late controllerchange cannot reload a running game");

  const offline = await simulateBoot({ controller: OLD, register: "reject" });
  assert(offline.appended.length === 0 && offline.labelEl.textContent === "再試行" && offline.gateButton.disabled === false,
    "E56 boot: failed takeover without cache arms retry");
  assert(offline.listeners.controllerchange.length === 1, "E56 boot: retry state keeps waiting for a late activation");
  await offline.controllerChange(CURRENT);
  assert(offline.reloads() === 1, "E56 boot: late activation after a failed takeover reloads automatically");

  const offlineCached = await simulateBoot({ controller: OLD, register: "reject", cachedUrls: fullShell });
  assert(offlineCached.appended.length === 1 && offlineCached.labelEl.textContent === "物語を読む", "E56 boot: failed takeover with cached shell starts offline");

  for (const [asset, cachedUrls] of [
    ["CSS", [currentCss, "slice.js?v=e0"]],
    ["JS", ["slice.css?v=e0", currentJs]]
  ]) {
    const mixed = await simulateBoot({ controller: OLD, register: "reject", cachedUrls });
    assert(mixed.appended.length === 0 && mixed.labelEl.textContent === "再試行" && !mixed.gateButton.disabled,
      `E56 boot: only current ${asset} cached must offer retry without starting the runtime`);
    await mixed.controllerChange(CURRENT);
    assert(mixed.reloads() === 1 && mixed.appended.length === 0,
      `E56 boot: only current ${asset} cached must reload on takeover`);
  }

  const stall = await simulateBoot();
  await stall.advance(19999);
  assert(stall.labelEl.textContent === "物語を読む", "E56 boot: runtime stall timer is silent before 20s");
  await stall.advance(1);
  assert(stall.labelEl.textContent === "再試行", "E56 boot: a stalled runtime script arms retry at 20s");
  const loaded = await simulateBoot();
  loaded.window.__hz = {};
  loaded.appended[0].onload();
  await loaded.advance(30000);
  assert(loaded.labelEl.textContent === "物語を読む", "E56 boot: a loaded runtime clears the stall timer");
  // E57: 20s を過ぎて遅着した runtime は「再試行」状態（ラベル・reload listener）を引き継がない
  const late = await simulateBoot();
  late.window.__hz = {};
  await late.advance(20000);
  assert(late.labelEl.textContent === "再試行" && late.gateButton.clicks.length === 1, "E57 boot: stalled runtime arms retry first");
  late.appended[0].onload();
  assert(late.labelEl.textContent === "物語を読む" && late.gateButton.clicks.length === 0 && late.gateButton.disabled === true,
    "E57 boot: late runtime load disarms retry (label, listener, disabled until ready)");
  // E90: 届いても動かせない runtime は、その旨を出す。
  const unable = await simulateBoot();
  unable.appended[0].onload();
  assert(unable.noteEl.textContent.startsWith("このブラウザでは動かせません") && !unable.gateButton.disabled, "E90 boot: a runtime that cannot run says so");
  // E90: 更新に失敗したら、通信が届く時だけ古い登録と Hazama の保存分を外す。導入中・圏外・保存分で始められる時は外さない。
  const trapped = await simulateBoot({ controller: OLD, register: "reject" });
  assert(trapped.dropped() === 1 && trapped.deleted.join() === "hazama-pwa-e0-static", "E90 boot: a failed update lets go of the old worker and only Hazama caches");
  // 見た目だけが前の版でも、崩れた画面では始めない。
  for (const [tagNow, gone] of [["old", 0], ["new", 1]]) {
    const plain = await simulateBoot({ controller: OLD, register: "reject", served: jsV, style: "e0", tagNow });
    assert(!plain.appended.length && plain.labelEl.textContent === "再試行" && plain.dropped() === gone, `E90 boot: an older stylesheet through the old worker does not start the game (${tagNow})`);
  }
  // 前の版の頁に新しい runtime が届いて止まったら、その頁の再試行を出す。いまの頁では、動かせない理由を頁が言う。
  {
    const guard = js.match(/  const stuck = \(\) => [\s\S]*?\n  window\.addEventListener\("error", stuck\);/)?.[0] || "";
    for (const [busy, says] of [["true", 1], ["false", 0]]) {
      const heard = {}, told = [];
      vm.runInNewContext(guard, { document: { getElementById: () => ({ getAttribute: () => busy }) }, window: { setTimeout: (fn) => fn(), addEventListener: (type, fn) => { heard[type] = fn; }, __hazamaArmRetry: (text) => told.push(text) } });
      heard.error?.(); assert(told.length === says && told.every((text) => /再試行.*try again/.test(text)), `E90 boot: a runtime that stops half-way on an older page says so (${busy})`);
    }
    assert(js.lastIndexOf('window.removeEventListener("error", stuck);') > js.lastIndexOf("Promise.all([loadData()"), "E90 boot: that watch ends once the start-up has run");
  }
  const halfway = await simulateBoot({ controller: OLD, register: "reject", tagNow: "old" });
  assert(halfway.dropped() === 0 && !halfway.deleted.length && halfway.labelEl.textContent === "再試行", "E90 boot: while the site still hands out the older file, the old worker stays");
  const misnamed = await simulateBoot({ controller: OLD, register: "reject", cachedUrls: fullShell, savedAs: "e0" });
  assert(!misnamed.appended.length && misnamed.labelEl.textContent === "再試行", "E90 boot: a saved file of another release does not start, whatever its name says");
  const unreachable = await simulateBoot({ controller: OLD, register: "reject", served: "offline" });
  assert(unreachable.dropped() === 0 && !unreachable.deleted.length, "E90 boot: offline keeps the old worker");
  const kept = await simulateBoot({ controller: OLD, register: "reject", cachedUrls: fullShell });
  assert(kept.dropped() === 0, "E90 boot: a cached shell keeps its worker");
  const worker = { state: "installing", addEventListener(type, fn) { this.changed = fn; } }, installing = { installing: worker };
  const slow = await simulateBoot({ controller: OLD, registration: installing });
  await slow.advance(10000);
  assert(slow.labelEl.textContent === "再試行" && slow.dropped() === 0, "E90 boot: an install in progress is never unregistered");
  worker.state = "redundant"; installing.installing = null; worker.changed?.({ target: worker });
  await slow.advance(1);
  assert(slow.dropped() === 1, "E90 boot: the old worker goes once that install has failed");
  const lateCached = await simulateBoot({ controller: OLD, register: "reject" });
  assert(lateCached.labelEl.textContent === "再試行", "E57 boot: failed takeover arms retry");
  const taken = await simulateBoot({ controller: OLD, register: "reject", registration: { active: CURRENT } });
  assert(taken.dropped() === 0, "E90 boot: a new worker that arrived meanwhile is never let go");
  // E90: 新しい worker が入らなくても、同じ版の runtime が届くなら始める。返事が無いままなら、30秒で再試行へ。
  const through = await simulateBoot({ controller: OLD, register: "reject", served: jsV });
  assert(through.appended.length === 1 && through.reloads() === 0 && through.dropped() === 0 && through.labelEl.textContent === "物語を読む", "E90 boot: the current runtime that comes through the old worker starts the game");
  const waited = await simulateBoot({ controller: OLD, served: jsV });
  await waited.advance(9999); const early = waited.appended.length; await waited.advance(1);
  assert(early === 0 && waited.appended.length === 1 && waited.reloads() === 0, "E90 boot: after ten seconds without a takeover the current runtime starts as well");
  const silent = await simulateBoot({ controller: OLD, register: "reject", served: "silent" });
  await silent.advance(29999); const patient = silent.labelEl.textContent; await silent.advance(1);
  assert(patient === "物語を読む" && silent.labelEl.textContent === "再試行" && !silent.gateButton.disabled, "E90 boot: a silent network ends in retry after thirty seconds");
  // E90: 辞書より先に出る言葉も、ブラウザの言語で出す。日本語を読む設定がひとつでもあれば日本語。
  for (const [languages, label] of [[["en-US", "ja"], "再試行"], [["en-US", "fr"], "Try again"]]) {
    const { labelEl, noteEl, document } = await simulateBoot({ controller: OLD, register: "reject", languages });
    const { noteEl: first } = await simulateBoot({ languages });
    assert(document.documentElement.lang === (label === "再試行" ? "ja" : "en") && first.textContent === (label === "再試行" ? "" : "Loading…"), `E90 boot: the very first words are in the reader's language: ${languages}`);
    assert(labelEl.textContent === label && /[ぁ-ん]/.test(noteEl.textContent) === (label === "再試行"), `E90 boot: ${languages} reads ${labelEl.textContent} / ${noteEl.textContent}`);
  }
  assert(literals(bootScript).filter((text) => /[ぁ-んァ-ヶ一-龠]/.test(text)).every((text) => bootScript.includes(`say("${text}", "`)), "E90 boot: every message has its English");
}

// E57: 第2輪レビュー（E56 差分の別目／depths 監査／英語カタログ／a11y・SR・キーボード／QA F40〜F61 実走）の客観是正を契約でロック。
// (1) 英語: 漂着の印は英語の言い方で・使われない訳なし・プレースホルダ整合（訳の漏れは reading-locale が全文字列で見る）
assert(/p\.dataset\.mark = tr\(line\.last \? "[^"]+" : "[^"]+"\)/.test(js), "E57/E90 a drifted line says whose it is, in the language of the page");
{
  const pack = JSON.parse(read("locales/en.json"));
  // E90: 注釈や長い文の一部に在るだけでは「使われている」と数えない。コードの文字列・物語・画面の data-i18n に、そのまま在ること。
  const asked = new Set([...literals(js), ...[...js.matchAll(/\btr\("([^"]+)"/g), ...html.matchAll(/\bdata-i18n(?=[\s>])[^>]*>([^<]+)</g)].map((m) => m[1])]);
  JSON.stringify(depths, (_, value) => (asked.add(value), value));
  const orphans = Object.keys(pack.strings).filter((k) => !asked.has(k));
  assert(orphans.length === 0, `E57 english catalog has ${orphans.length} orphan keys: ${orphans.map((k) => JSON.stringify(k)).join(" ")}`);
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  const badPh = Object.entries(pack.strings).filter(([k, v]) => ph(k) !== ph(v)).map(([k]) => k);
  assert(badPh.length === 0, `E57 english catalog placeholder mismatch: ${badPh.join(" | ")}`);
  const badWays = Object.entries(pack.strings).filter(([k, v]) => k.includes("戻り道 −1") && !/[Ww]ays back −1/.test(v)).map(([k]) => k);
  assert(badWays.length === 0, `E57 english "ways back −1" contract: ${badWays.join(" | ")}`);
}
// (2) depths/変奏: CHOICE_VARIA の各キーはちょうど1択に対応（close の有無が違う択へ同じ費用文が出ない）・det_scar は未見のときだけ優先
{
  const depths = JSON.parse(read("depths-shell.json"));
  const bank = (js.match(/const CHOICE_VARIA = \{[\s\S]*?\n  \};/) || [""])[0];
  const keys = [...bank.matchAll(/^\s{4}"([^"]+)": \[/gm)].map((m) => m[1]);
  assert(keys.length >= 9, "E57 CHOICE_VARIA keys extractable");
  for (const key of keys) {
    const [id, rest] = key.split(">"); const [to, kindDeep] = rest.split("#");
    const deep = kindDeep.endsWith("+"); const kind = deep ? kindDeep.slice(0, -1) : kindDeep;
    const n = ((depths.nodes[id] || {}).choices || []).filter((c) => c.to === to && (c.kind || "") === kind && !!c.deep === deep).length;
    assert(n === 1, `E57 CHOICE_VARIA key must match exactly one choice: ${key} (${n})`);
  }
}
has(js, 'const scar = unseen.length ? pool.filter((d) => d.id === "det_scar")[0] : null;', "E57 det_scar priority only while unseen");
// E57/E90: 深度∞は一段目だけ原典のまま。その先は、一頁に同じ軸を並べず、前の頁の一文も続けない。遺言は、認識の満ちた夜にだけ混じる。
{
  let wills = 0;
  const night = { attuned: false }, state = { cycle: 4 };
  const { page, axes } = vm.runInNewContext(["UCM_AXES", "BELOW_SELVES", "BELOW_VOICES"].map((name) => js.match(new RegExp(`const ${name} = \\[[\\s\\S]*?(?:"|\\n ) \\];`))[0])
    .concat(lineSrc("const handwriting = "), fnSrc("unwritten"), fnSrc("mulberry32"), fnSrc("genBelowNode"), "({ page: genBelowNode, axes: UCM_AXES })").join("\n"),
    { state, DATA: depths, isAttuned: () => night.attuned, Drift: { pick: (seed) => ({ who: "scrawl", t: "よその手 " + seed % 5, foreign: true }), pickTestament: () => { wills += 1; return null; } } });
  assert(page(1).lines === depths.nodes.below.lines, "E90 the first floor of the endless depth is the authored one");
  for (let loop = 2, before = []; loop <= 200; loop++) {
    const told = page(loop).lines.map((line) => line.t), used = axes.filter((axis) => axis.p.some((t) => told.includes(t))), phrases = axes.flatMap((axis) => axis.p).filter((t) => told.includes(t));
    assert(used.length === phrases.length && used.length >= 2 && new Set(told).size === told.length, `E57 below axes never repeat on a page (loop ${loop})`);
    assert(!told.some((t) => before.includes(t)), `E90 below repeats the page before (loop ${loop})`);
    before = told;
  }
  assert(wills === 0, "E23 testament only on attuned deep run");
  // よその誰かの一行は、底でも一晩に三つまで。続きの部屋には出さず、同じ行は二度出さない。いつも場面の終わりに。
  for (state.cycle = 5; state.cycle < 9; state.cycle++) {
    const found = [];
    for (let loop = 2; loop <= 60; loop++) {
      const { lines } = page(loop), at = lines.findIndex((line) => line.foreign);
      if (at >= 0) { found.push([loop, lines[at].t]); assert(at === lines.length - 1, `E90 a stray line in the middle of the bottomless room ${loop}`); }
    }
    assert(found.length === 3 && new Set(found.map(([, t]) => t)).size === 3 && found.every(([loop], i) => !i || loop - found[i - 1][0] > 1), `E90 below keeps the night's limit on stray lines: ${JSON.stringify(found)}`);
  }
  night.attuned = true; for (let loop = 2; loop <= 200; loop++) { state.cycle++; page(loop); }
  assert(wills > 0, "E23 an attuned deep run finds a testament");
}
// E90: 起動が済んだら、次の訪問のために保存を頼む。スタイルの取得は、一度しくじっても、もう一度だけ取り直す。
{
  const asked = [], register = (url, options) => { asked.push(url + " " + options.updateViaCache); return Promise.resolve({}); };
  vm.runInNewContext(`${fnSrc("registerSlicePWA")}\nregisterSlicePWA();`, { navigator: { serviceWorker: { register } }, document: { readyState: "complete" }, window: { location: { protocol: "https:" } }, console });
  assert(asked.join() === `sw.js?v=${swV} none`, `E90 the page asks to be kept for the next visit: ${asked}`);
  // 二度とも届かなければ、文字だけの頁にする。大きな背景の絵が、言葉の前に並ばない。
  const failed = (html.match(/<link rel="stylesheet" href="slice\.css\?v=[a-z0-9.]+" onerror="([^"]+)"/) || [])[1]?.replaceAll("&amp;", "&") || "", marks = [];
  const link = { href: "slice.css?v=1" }, page = { document: { documentElement: { setAttribute: (name) => marks.push(name) } } };
  link.onerror = vm.runInNewContext(`(function () { ${failed} })`, page);
  link.onerror(); const once = [link.href, marks.length].join(); link.onerror(); link.onerror();
  assert(once === "slice.css?v=1&retry,0" && link.href === "slice.css?v=1&retry" && marks[0] === "data-plain", "E90 the stylesheet is asked for once more, then the page goes on without it");
  assert(/<style>html\[data-plain\] \.hz-bg \{ display: none; \}<\/style>/.test(html), "E90 without the stylesheet the pictures behind the words are left out");
}
// (3) 入力・a11y: モダリティ追従の着地・ヒントの describedby・進行要約は着地後・見出し・音量 output・chip の data-on
has(js, 'document.addEventListener("pointerdown", (e) => { landFocus = !(e.pointerType === "mouse"', "E57 input modality tracker");
assert((js.match(/landFocus && document\.activeElement === document\.body/g) || []).length === 3, "E57 landing gated by modality on all three renderers");
has(js, 'first.setAttribute("aria-describedby", hintIds)', "E57 hint described via the landing choice");
has(js, 'p.id = "hz-hint-attune"', "E57 attune gloss id");
has(html, 'id="reading-place" class="hz-reading-place" role="heading" aria-level="2"', "E57 in-game heading");
has(html, '<output id="settings-volume-value" for="settings-volume" aria-hidden="true">', "E57 volume output hidden from the slider name");
has(js, 'chip.setAttribute("data-on", Audio.playing', "E57 audio chip state via data-on");
assert(!/<button\b(?=[^>]*id="audio-toggle")[^>]*\baria-pressed/.test(html) &&
  !/(?:\bchip|\$\(["']audio-toggle["']\))\s*\.\s*(?:setAttribute\(\s*["']aria-pressed|ariaPressed\s*=)/.test(js) &&
  /\.hz-chip\[data-on="true"\]/.test(css), "E57 audio chip no aria-pressed double state");
has(js, 'b.setAttribute("aria-pressed",String(i===tide.koi))', "E77 koi selection is announced");
const gateMarks = [...js.matchAll(/<svg class="mark"[^>]*>/g)].map((m) => m[0]);   // E90: 字の ↑・⤳ に代わる、門と鏡の印
assert(gateMarks.length === 2 && gateMarks.every((tag) => tag.includes('aria-hidden="true"')), "E57/E90 gate marks stay out of the spoken name");
hasRe(/\.hz-choices \.hz-choice:focus-visible, \.hz-edge-record summary:focus-visible \{ outline-offset: -3px; \}/, "E57 focus ring drawn inside clipping parents");
// (4) レイアウト・色: 低い表示で本文を確保・濃くの phase 上書き
// Keep the scroll contract even when the same rule adds safe-area padding.
hasRe(/@media\s*\(max-height:\s*520px\)\s*\{\s*\.hz-app\s*\{\s*overflow-y:\s*auto;\s*(?:padding-top:[^;}]+;\s*)?\}/, "E57 low-height layout scrolls the app");
const shortLandscape = css.match(/@media\s*\(min-width:\s*540px\) and \(max-height:\s*520px\) and \(orientation:\s*landscape\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1] || "";
assert(/\.hz-app\s*\{[^}]*display:\s*grid;/.test(shortLandscape) &&
  /\.hz-scene\s*\{[^}]*grid-area:\s*3\/1;/.test(shortLandscape) &&
  /\.hz-choices\s*\{[^}]*grid-area:\s*3\/2;/.test(shortLandscape), "E86 short landscape keeps text and choices side by side");
// E90: その幅では、頁をひと続きの箱にまとめない（まとめると、本文と択が左の一升に押し込まれる）。横に並べる規則は、どれも同じ幅から始まる。
hasRe(/@media not all and \(min-width:540px\) and \(max-height:520px\) and \(orientation:landscape\) \{\s*body\.on-page \.hz-page \{/, "E86/E90 the one-column page leaves short landscape screens from 540px up");
const sideBySide = [...css.matchAll(/\(min-width:\s*(\d+)px\)(?: and \([^()]*\))* and \(orientation:\s*landscape\)/g)].map((m) => Number(m[1])).filter((width) => width < 980);
assert(sideBySide.length > 3 && sideBySide.every((width) => width === 540), `E90 every landscape layout begins at 540px: ${sideBySide}`);
hasRe(/@media \(max-height: 520px\) \{[\s\S]*?\.hz-scene \{ flex: 0 0 auto; height: max\(8\.5em, 62dvh\)/, "E57 low-height layout reserves scene height");
hasRe(/prefers-contrast: more\)\s*\{[\s\S]*?body\[data-phase\] \{ --ink-dim: #b3c0cd/, "E57 contrast-more overrides phase palettes");
// E90: 場面の上では、一本指が歩き、二本指は拡大できる（指をまるごと預かる親指の円は entry-visual が見る）。
for (const scene of ["#inlet-sea", "#stroll", "#stroll-scene", "#hollow", "#hollow-lake"]) hasRe(new RegExp(`\\n${scene} \\{[^}]*touch-action:\\s*pinch-zoom;`), `E90 one finger walks and two may zoom on ${scene}`);
// E90: 色を置き換える表示でも、押せる門と閉じた門は見分けられる。
hasRe(/@media \(forced-colors:active\) \{[\s\S]*?\n  \.hz-choice \{[^}]*ButtonText[^}]*\}[\s\S]*?\n  \.hz-choice:is\(:disabled,\.locked\) \{[^}]*GrayText[\s\S]*?\n\}/, "E90 forced colours keep an open gate apart from a closed one");
// (5) runtime: clearRun・SW の控えの頁と optional 再走・boot の disarm
has(js, "function clearRun()", "E57 run-state reset split from restart");
has(sw, "function ensureOptional()", "E57 optional precache single-run");
has(sw, "event.waitUntil(ensureOptional());", "E57 optional precache held on first fetch");
// E57/E90: 圏外でも配信側の不調でも、入口（./ と index.html）は控えの頁で開く。紹介ページや文書には入口を返さず、通信の結果のまま見せる。
{
  const at = (page) => new URL(page.url || page, "https://example.test/hazama/").href;
  const policies = new Set();
  const visit = async (path, status, kept, mode = "navigate") => {
    const handlers = {}; let shown;
    vm.runInNewContext(sw, {
      URL, Promise, Request: class {}, setTimeout() {}, console: { log() {}, warn() {} },
      self: { location: new URL(at("sw.js?v=" + jsV)), navigator: { onLine: false }, addEventListener: (type, fn) => { handlers[type] = fn; } },
      caches: { open: async () => ({ match: async () => true }), match: async (page) => (kept.some((one) => at(one) === at(page)) ? { status: "控え" } : undefined) },
      fetch: async (_, init) => { if (mode === "navigate") policies.add(init?.cache); if (!status) throw new Error("offline"); return { status }; }
    });
    handlers.fetch({ request: { method: "GET", mode, url: at(path), headers: new Map() }, waitUntil() {}, respondWith: (answer) => { shown = answer; } });
    return shown.then((page) => page?.status, () => "圏外");
  };
  for (const [path, status, kept, expected] of [
    ["./", 0, ["index.html"], "控え"], ["index.html", 0, ["./"], "控え"], ["./?from=lp", 503, ["index.html"], "控え"], ["./", 200, ["./", "index.html"], 200], ["./", 404, [], 404],
    ["lp.html", 0, ["./", "index.html"], "圏外"], ["docs/qa/", 404, ["./", "index.html"], 404]
  ]) { const shown = await visit(path, status, kept); assert(shown === expected, `E57/E90 sw page ${path} (${status || "offline"}): ${shown}`); }
  assert([...policies].join() === "no-cache", "E90 sw: a page is asked for afresh, or an old copy in the browser hides the saved release when offline");
  // E90: 部屋の文は、同じ版のページにだけ控えから渡す。前の版でも次の版でも、通信の結果のまま（混ざるくらいなら、再試行へ）。
  const rooms = "depths-shell.json?v=";
  for (const [version, status, expected] of [[jsV, 0, "控え"], [jsV, 200, "控え"], ["e0", 200, 200], ["e0", 0, "圏外"]]) {
    const shown = await visit(rooms + version, status, [rooms + jsV], "cors");
    assert(shown === expected, `E90 sw rooms for ${version} (${status || "offline"}): ${shown}`);
  }
}
has(bootScript, "const disarmRetry = () => {", "E57 boot disarmRetry");
has(js, "if (myToken === revealToken && p.isConnected) p.textContent = line.t;", "E57 revealed lines collapse per-character spans");
has(js, 'if (q.querySelector && q.querySelector(".ch")) q.textContent = q.textContent;', "E57 fast-forward collapses per-character spans");
// E58: 衛生輪（コード衛生レンズ）の是正を契約でロック＝死にコードの再混入を防ぐ・微修正の固定。
assert(!html.includes('id="app"') && !css.includes("--reveal-ms") && !css.includes("--hand-gold") && !js.includes("--reveal-ms"), "E58 dead ids/vars stay removed");
hasRe(/\.hz-line\.hz-edge-more \{[^}]*color: var\(--ink-dim\)/, "E58 ending hint uses the current dim ink (contrast)");
assert(fnSrc("orderedChoices").includes("return out;"), "E58 whole-function extraction covers the picker");
has(js, "if (sharing || Date.now() < coolUntil) return;", "E58 edge card share has an in-flight guard and cooldown");
has(js, 'e.name === "InvalidStateError")) return;', "E58 share-in-progress does not fall back to download");
has(js, "try { if (!navigator.serviceWorker) return; } catch (_) { return; }", "E58 runtime SW probe tolerates opaque origins");
// E59/E90: 音の裂けは一本の連鎖だけ。鳴るのは頁で半分、歩くあいだは四分の一。背景タブでは止まり、動きを抑える設定の間は黙る（途中で切り替えても従う）。画面には触れない。
{
  const source = [...["const MOTION = ", "let REDUCED = ", "if (MOTION && ", "const calmed = "].map(lineSrc), moduleSrc("Glitch")].join("\n");
  const run = (reduced, hidden, walk = null, dice = []) => {
    const timers = new Map(), hits = [], drawn = []; let id = 0, onVisibility, onMotion;
    const document = { hidden, addEventListener: (_, fn) => { onVisibility = fn; } };
    const context = vm.createContext({
      document, clamp01: (x) => Math.max(0, Math.min(1, x)), Audio: { glitchHit: (amount) => hits.push(+amount.toFixed(3)) }, Preferences: { walk }, Plate: { refresh() { drawn.push("頁"); } },
      Math: Object.assign(Object.create(Math), { random: () => dice.shift() ?? 0 }),
      window: { setTimeout: (fn, ms) => { timers.set(++id, { fn, ms }); return id; }, matchMedia: () => ({ matches: reduced, addEventListener: (_, fn) => { onMotion = fn; } }) }, clearTimeout: (key) => timers.delete(key)
    });
    vm.runInContext(`${source}; globalThis.glitch = Glitch;`, context);
    context.glitch.update(1, 1); context.glitch.start(); context.glitch.start();
    return { timers, hits, drawn, calm(matches) { onMotion?.({ matches }); }, show(on) { document.hidden = !on; onVisibility(); }, fire() { const [key, timer] = [...timers][0]; timers.delete(key); timer.fn(); } };
  };
  const live = run(false, false);
  assert(live.timers.size === 1, "E59 one glitch chain however often it starts");
  for (const [walk, hard, heard, expected] of [[null, .1, .4, "1.05"], [null, .9, .4, "0.6"], [null, .1, .6, ""], [{}, .1, .4, ""], [{}, .1, .2, "1.05"]]) {
    const beat = run(false, false, walk, [0, hard, heard]); beat.fire();
    assert(beat.hits.join() === expected && beat.timers.size === 1, `E90 each beat is at most one sound, then one next timer: ${beat.hits} / ${expected}`);
  }
  live.show(false); assert(live.timers.size === 0, "E59 a hidden tab stops the chain");
  live.show(true); assert(live.timers.size === 1, "E59 the chain returns once");
  const late = run(false, true); assert(late.timers.size === 0, "E59 glitch chain starts paused when hidden");
  late.show(true); assert(late.timers.size === 1, "E59 a background start does not double the chain");
  const quiet = run(true, false); quiet.fire();
  const heard = [quiet.hits.length, ...[false, true].map((on) => { quiet.calm(on); quiet.fire(); return quiet.hits.length; })];
  assert(quiet.drawn.length === 2, "E90 the picture on the screen is drawn again whenever the setting changes");
  assert(heard.join() === "0,1,1" && quiet.timers.size === 1, `E90 reduced motion silences the tears, and a switch on the way is followed: ${heard}`);
}
// E90: 「戻る」は一段だけ。足すのは手を動かした時だけで、表紙では足さない。
has(js, 'if (!e.isTrusted || !(entered || top())) return;', "E90 back guard waits for a gesture away from the title");
has(js, "if (e.button > 2 || e.altKey ||", "E90 the back shortcut itself must not add an entry (it would trap the player)");
assert((js.match(/\.pushState\(/g) || []).length === 1, "E90 back guard adds one entry in one place");
has(js, "try { Music.startPrimary(); }", "E90 a sound failure must not stop the first page");
assert(/function restart\(\) \{[\s\S]*?walkedToEdge && Preferences\.canWalk\) DepthWalk\.begin\(\);[\s\S]*?renderNode/.test(js), "E90 forgetting keeps the walking view");

if (failures.length) {
  console.error("build-consistency smoke FAIL");
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}
console.log("build-consistency smoke passed");
