// Exercise production choice renderers with a deterministic clock: no choice may
// commit before all candidates are readable, and late callbacks must stay inert.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { localeSource } from "./reading-locale-smoke.mjs";

const source = readFileSync(new URL("../slice.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../slice.css", import.meta.url), "utf8");
const game = JSON.parse(readFileSync(new URL("../depths-shell.json", import.meta.url), "utf8"));
const englishCatalog = JSON.parse(readFileSync(new URL("../locales/en.json", import.meta.url), "utf8"));
const forgetGuard = source.match(/  const ForgetGuard = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
assert.ok(forgetGuard, "production forget confirmation must be available");
// E57: 本番の定数をソースから抽出して注入する（直書きだと本番値が変わっても旧い値で通ってしまう）。
const unlockMs = Number(source.match(/const REDUCED_UNLOCK_MS = (\d+);/)?.[1]);
const deepLock = Number(source.match(/const DEEP_LOCK = (\d+);/)?.[1]);
assert.ok(Number.isFinite(unlockMs) && Number.isFinite(deepLock), "production unlock/deep-lock constants must be extractable");
const names = ["recognitionAfter", "crossroadsSign", "nextNightHint", "takesCycleDetour", "renderChoices", "confirmThen", "renderEchoChoices", "renderEdgeChoices"];
const junctions = source.match(/const JUNCTIONS = new Set\((\[[^\]]+\])\)/)[1];
const renderers = names.map((name) => {
  const match = source.match(new RegExp(`  function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
  assert.ok(match, `production ${name} must be available`);
  return match[0];
}).join("\n");

function harness(reduced = false, dialogMode = "native") {
  let now = 0, nextTimer = 0;
  const timers = new Map(), actions = [];
  class Element {
    constructor() { this.children = []; this.className = ""; this.disabled = false; this.listeners = new Map(); this.style = {}; }
    get classList() {
      return {
        contains: (name) => this.className.split(/\s+/).includes(name),
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/), ...names])].join(" "); }
      };
    }
    set innerHTML(html) {
      this.children = [];
      for (const match of html.matchAll(/<span class="([^"]+)"/g)) {
        const span = new Element(); span.className = match[1]; this.appendChild(span);
      }
    }
    appendChild(child) { this.children.push(child); return child; }
    contains(child) { return this === child || this.children.some((el) => el.contains(child)); }
    querySelectorAll(selector) {
      return this.children.flatMap((el) => [
        ...(el.classList.contains(selector.slice(1)) ? [el] : []), ...el.querySelectorAll(selector)
      ]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    setAttribute(name,value) { (this.attrs ||= {})[name]=String(value); }
    getAttribute(name) { return this.attrs?.[name] ?? null; }
    addEventListener(event, fn, options) { this.listeners.set(event, { fn, once: options?.once }); }
    emit(event) { this.listeners.get(event)?.fn(); }
    showModal() { this.open = true; this.opens = (this.opens || 0) + 1; }
    close(value) { this.open = false; if (value !== undefined) this.returnValue = value; this.emit("close"); }
    click() {
      if (this.disabled) return;
      const listener = this.listeners.get("click");
      if (listener?.once) this.listeners.delete("click");
      listener?.fn();
    }
    focus() { document.activeElement = this; }
  }
  const document = { body: new Element(), documentElement: { lang: "ja" },
    createElement: () => new Element(), querySelectorAll: () => [] };
  document.activeElement = document.body;
  const choicesEl = new Element(), sceneEl = new Element();
  const dialog = dialogMode === "missing" ? null : new Element();
  if (dialogMode === "unsupported") dialog.showModal = undefined;
  if (dialogMode === "throws") dialog.showModal = () => { throw new Error("cannot show"); };
  const context = vm.createContext({
    document, choicesEl, sceneEl, REDUCED: reduced, REDUCED_UNLOCK_MS: unlockMs, DEEP_LOCK: deepLock, landFocus: true, revealToken: 0, $: () => dialog,
    englishCatalog, DATA: game,
    window: { setTimeout(fn, delay = 0) { timers.set(++nextTimer, { fn, at: now + delay }); return nextTimer; } },
    state: { id: "B", cycle: 0, maxSink: 0, attunement: 0, observer: 1, returnPaths: 5, visits: { B: 1 }, legacy: { detoursSeen: [] } },
    JUNCTIONS: new Set(JSON.parse(junctions)), ATTUNE: vm.runInNewContext("("+source.match(/const ATTUNE = (\{[^;]+\});/)[1]+")"), CHOICE_VARIA: {}, ECHO_BANK: { B: "seen", C: "unseen", D: "unseen too" },
    isAttuned: () => false, orderedChoices: (node) => node.choices,
    onboardHint() {}, attuneGlossHint() {}, setBusy() {}, queueA11yState() {},
    Follow: { stick() {} }, worldSeed: () => 1, hashStr: () => 2, mulberry32: () => () => 0.5,
    echoOnboarded: true, echoOnboardPending: false,
    choose: (choice) => actions.push(choice.t), echoResolve: (_node, _id, truth) => actions.push(truth),
    descendAgain: () => actions.push("descend"), forgetAll: () => actions.push("forget"), EdgeCard: { share() {} },
    Passage: { open: ({attuned}) => actions.push(attuned ? "moon" : "garden") }
  });
  vm.runInContext(localeSource + "\n" + renderers + "\n" + forgetGuard, context);
  const node = { choices: [
    { t: "first", to: "C", kind: "descend" },
    { t: "second", to: "D", kind: "descend" },
    { t: "locked", to: "Omega", kind: "descend", sub: "key", requireAttune: true }
  ] };
  function render(kind) {
    if (kind === "echo") context.renderEchoChoices(node, "Q");
    else if (kind === "edge") context.renderEdgeChoices(false);
    else context.renderChoices(node);
    return choicesEl.querySelectorAll(".hz-choice");
  }
  function advance(ms) {
    const end = now + ms;
    for (;;) {
      const next = [...timers.entries()].filter(([,timer]) => timer.at <= end)
        .sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
      if (!next) break;
      timers.delete(next[0]); now = next[1].at; next[1].fn();
    }
    now = end;
  }
  return { context, choicesEl, document, dialog, actions, node, render, advance };
}

// The walk reads the same button as the story, including no-cost junctions,
// observer 9 (a blocked retreat), the last path and both recognition bounds.
const effectSource=source.match(/    function consequence\(button,index\) \{[\s\S]*?\n    \}/)[0];
for (const language of ["ja","en"]) {
  for (const [id,i,paths,observer,attunement,expected] of [
    ["zero",0,5,1,0,"keep"], ["zero",1,5,1,0,"spend"],
    ["C",2,1,deepLock-1,3,"spend"], ["C",2,1,deepLock,3,"locked"],
    ["C",2,0,deepLock,3,"empty"], ["A",0,5,2,0,"spend"], ["A",1,4,2,3,"keep"],
    ["B_soma",0,1,3,99,"spend"], ["B_soma",0,0,3,0,"empty"]
  ]) {
    const h=harness(true);
    Object.assign(h.context.state,{id,returnPaths:paths,observer,attunement});
    h.context.room={id};
    h.node.choices=game.nodes[id].choices;
    if(language==="en")vm.runInContext("Locale.install(englishCatalog); Locale.select('en');",h.context);
    const button=h.render("normal")[i];
    assert.equal(button.getAttribute("data-ways"),expected);
    const preview=vm.runInContext(effectSource+"\nconsequence",h.context)(button,i);
    if(expected==="spend")assert(preview.includes(paths+" → "+(paths-1)),preview);
    else assert(!preview.includes("→"),preview);
    if(expected==="locked")assert.match(preview,/深さ|Too deep/);
    if(expected==="empty")assert.match(preview,/尽きた|No ways/);
    assert.equal(preview.includes("+1"),i===0 && id!=="zero" && attunement!==99);
    assert(!preview.includes("−1"));
    assert.equal(h.context.state.returnPaths,paths);
    assert.equal(h.context.state.attunement,attunement);
  }
}

// The cover's promise takes precedence over the usual repeat-visit variations.
{
  const h = harness(true);
  Object.assign(h.context.state, { id: "zero", cycle: 3, recollection: { reply: "cup reply" } });
  h.node.choices = h.context.DATA.nodes.zero.choices;
  h.context.CHOICE_VARIA["zero>A#descend"] = [{ t: "unrelated response" }];
  h.context.pickR = () => { throw new Error("a cover reply must not be randomized"); };
  const leads = h.render("normal").map(b => b.querySelector(".lead").textContent);
  assert.deepEqual(leads, ["cup reply", h.node.choices[1].t]);
}

// English coverage follows the actual path out of A, including the repeat-only detour.
for (const cycle of [0, 1]) {
  const h = harness(true);
  h.context.state.id = "A"; h.context.state.cycle = cycle;
  h.node.choices = [
    { t: "structure", kind: "descend", to: "B" },
    { t: "body", kind: "surface", to: "B_soma" },
    { t: "flow", kind: "descend", trunk: "reso", to: "B_reso" },
    { t: "fracture", kind: "descend", trunk: "casc", to: "B_casc" }
  ];
  vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  const tags = h.render("normal").map(b => b.querySelector(".hz-language-tag")?.textContent);
  assert.deepEqual(tags, [cycle ? "Detour may include Japanese" : undefined, undefined, undefined, "Japanese text ahead"]);
}

// Both ways of beginning another descent point at the same available path.
for (const [cycle, visits, cue] of [[0, { B_soma: 1 }, /水音/],
  [4, { B: 1, B_soma: 1, B_reso: 1, B_casc: 1, B_other: 1 }, /手を離/]]) {
  const h = harness(true);
  Object.assign(h.context.state, { id: "reborn", cycle, visits });
  h.node.choices = game.nodes.reborn.choices;
  const direct = h.render("normal")[0].querySelector(".sub").textContent;
  assert.match(direct, cue);
  assert.equal(h.render("edge")[0].querySelector(".sub").textContent, direct);
}

for (const covered of [false, true]) {
  const h = harness(true);
  Object.assign(h.context.state, { id: "reborn", waiting: { covered, asked: true } });
  h.node.choices = game.nodes.reborn.choices;
  const buttons = h.render("normal");
  const hint = buttons[0].querySelector(".sub").textContent;
  assert.match(hint, covered ? /応えたら/ : /隠したら/);
  assert.match(buttons[1].querySelector(".sub").textContent, /まだ届かない/);
  assert.match(buttons[2].querySelector(".sub").textContent, covered ? /迎えの手/ : /あの子の手/);
  assert.equal(h.render("edge")[0].querySelector(".sub").textContent, hint);
}

// Use the shipped fragments to exercise the last gate with an older spiral.
const bank = vm.runInNewContext("(" + source.match(/const ECHO_BANK = (\{[\s\S]*?\n  \});/)[1] + ")");
for (const current of ["J", "J_soma", "N_soma", "H_reso", "S_reso", "E_casc", "S_casc", "E_other", "M_other"]) {
  for (const result of [true, false, null]) {
    const h = harness(true);
    h.context.ECHO_BANK = bank;
    h.context.descentEchoes = new Set([current]);
    h.context.state.visits = { A: 1, [current]: 1, B: 2 };
    h.context.state.legacy.detoursSeen = ["det_bedrock"];
    h.context.renderEchoChoices(h.node, "Z"); h.advance(1000);
    const buttons = h.choicesEl.querySelectorAll(".hz-choice");
    const labels = buttons.map(b => b.querySelector(".lead").textContent);
    const correct = labels.indexOf("『" + bank[current] + "』");
    assert.ok(correct >= 0, "this descent takes precedence over older memories");
    assert.equal(new Set(labels).size, 4);
    for (const button of buttons.slice(0,-1)) {
      const key=button.getAttribute("data-fragment");
      assert.equal(button.querySelector(".lead").textContent,"『"+bank[key]+"』","keep the title on the shuffled scene");
    }
    assert.equal(buttons.at(-1).getAttribute("data-fragment"),null);
    for (const past of ["A", "B", "det_bedrock"]) assert.ok(!labels.includes("『" + bank[past] + "』"));
    const target = result === null ? 3 : result ? correct : (correct + 1) % 3;
    buttons[target].click();
    assert.deepEqual(h.actions, [result]);
  }
}

// A depleted path cannot be spent again; the promise on the button must agree
// with the actual floor-at-zero rule in both available display languages.
for (const language of ["ja", "en"]) {
  const h = harness();
  h.context.state.id = "B_soma"; // E57: 翻訳はカバー対象ノードでだけ適用される
  h.context.state.returnPaths = 0;
  h.node.choices[0].sub = "身体に問う＝地盤が一枚固くなる（戻り道 −1）";
  h.node.choices[0].close = 1;
  h.node.choices[1].sub = h.node.choices[0].sub;
  if (language === "en") vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  const [costly, unchanged] = h.render("normal");
  const cost = costly.querySelector(".sub").textContent;
  assert.match(cost, language === "en" ? /No ways back remain/ : /戻り道は尽きた/);
  assert.doesNotMatch(cost, /−1/, `${language}: no false one-path loss at zero`);
  assert.match(unchanged.querySelector(".sub").textContent, language === "en" ? /Ways back −1/ : /戻り道 −1/,
    `${language}: no-cost choice is not rewritten`);
}

for (const paths of [1, 0]) {
  const h = harness();
  h.context.state.id = "C";
  h.context.state.returnPaths = paths;
  h.node.choices = [{ t: "戸から離れ、月の下へ戻る",
    sub: "まだ浅い。戻れる（戻り道 −1・沈下は残る）", kind: "retreat", to: "B", back: "B" }];
  const [retreat] = h.render("normal");
  const lead = retreat.querySelector(".lead").textContent;
  const sub = retreat.querySelector(".sub").textContent;
  if (paths === 0) {
    assert.match(lead, /引き返そうとする/, "C: depleted retreat is presented as an attempt");
    assert.match(sub, /戻っても沈下は深まる/, "C: depleted retreat describes its actual consequence");
    assert.doesNotMatch(sub, /戻れる|−1/, "C: depleted retreat does not promise escape or a path loss");
  } else {
    assert.match(lead, /月の下へ戻る/, "C: available retreat keeps the authored label");
    assert.match(sub, /戻れる（戻り道 −1/, "C: available retreat keeps its true cost");
  }
}

// E56: a retreat that resolveResist will refuse (deep lock: observer >= DEEP_LOCK, or no path left) must not
// promise "−1" in either language; C keeps its attempt wording with the matching consequence.
for (const [observer, paths, expectJa, expectEn] of [
  [18, 5, /戻り道は効かない/, /ways back no longer hold/],
  [1, 0, /戻り道は尽きた/, /no ways back remain/]
]) {
  for (const language of ["ja", "en"]) {
    const h = harness();
    h.context.state.id = "zero"; h.context.state.observer = observer; h.context.state.returnPaths = paths;
    h.node.choices = [{ t: "答えず、掌で明かりを覆う", sub: "返事をしなくても、戻り道 −1", kind: "retreat", to: "zero_hold" }];
    if (language === "en") vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
    const [retreat] = h.render("normal");
    const sub = retreat.querySelector(".sub").textContent;
    assert.match(sub, language === "en" ? expectEn : expectJa, `${language}: failing retreat (observer=${observer}, paths=${paths}) states its real outcome`);
    assert.doesNotMatch(sub, /−1/, `${language}: failing retreat does not promise a path loss`);
  }
}
{
  const h = harness();
  h.context.state.id = "C"; h.context.state.observer = 18; h.context.state.returnPaths = 3;
  h.node.choices = [{ t: "戸から離れ、月の下へ戻る",
    sub: "まだ浅い。戻れる（戻り道 −1・沈下は残る）", kind: "retreat", to: "B", back: "B" }];
  const [retreat] = h.render("normal");
  assert.match(retreat.querySelector(".lead").textContent, /引き返そうとする/, "C: deep-locked retreat is presented as an attempt");
  assert.match(retreat.querySelector(".sub").textContent, /戻り道は効かない。戻っても沈下は深まる/, "C: deep-locked retreat states that paths no longer hold");
}

// A retreat may feel heavier without resembling a disabled or locked option.
const heavyStyle = css.match(/\.hz-choice\.retreat\.heavy\s*\{([^}]*)\}/)?.[1];
assert.ok(heavyStyle, "heavy retreat styling exists");
assert.doesNotMatch(heavyStyle, /opacity/, "enabled retreat does not lose opacity");
assert.match(heavyStyle, /border-style:\s*dashed/, "weight remains visible as a border treatment");
assert.match(css, /\.hz-choice\.retreat\.heavy \.sub\s*\{\s*color:\s*var\(--ink\)/,
  "heavy retreat's explanatory text uses readable ink");
assert.doesNotMatch(css, /\.hz-choice\.retreat\.heavy \.lead\s*\{/, "heavy retreat's action keeps normal ink");

// Invisible decisions cannot accept early taps or consume their click listener.
for (const kind of ["normal", "echo", "edge"]) {
  for (const reduced of [false, true]) {
    const h = harness(reduced), buttons = h.render(kind);
    assert.ok(buttons.every((button) => button.disabled), `${kind}: all unrevealed choices are disabled`);
    buttons.forEach((button) => button.click());
    assert.deepEqual(h.actions, [], `${kind}: early input cannot commit a decision`);
    assert.equal(h.dialog.opens || 0, 0, `${kind}: early input cannot open forget confirmation`);
    assert.equal(h.context.revealToken, 0, `${kind}: early input cannot invalidate the pending appearance`);
    h.advance(1000);
    buttons[0].click(); h.advance(140);
    assert.equal(h.actions.length, 1, `${kind}: an ignored early tap does not consume the later choice`);
  }
}

const appearance = harness(), edgeButtons = appearance.render("edge");
appearance.advance(199);
assert.ok(edgeButtons.every((button) => button.disabled), "edge: both controls stay disabled before first appearance");
appearance.advance(1);
assert.equal(edgeButtons[0].disabled, true, "edge: first control stays inert while the other is hidden");
assert.equal(edgeButtons[0].classList.contains("in"), true);
assert.equal(edgeButtons[1].disabled, true, "edge: second control waits for its own appearance");
edgeButtons[1].click();
assert.equal(appearance.dialog.opens || 0, 0, "edge: forget remains inert while only descent is visible");
appearance.advance(159);
assert.equal(edgeButtons[1].disabled, true);
appearance.advance(1);
assert.equal(edgeButtons[1].disabled, true, "edge: both controls wait through the final fade");
assert.equal(edgeButtons[1].classList.contains("in"), true);
appearance.advance(399);
assert.ok(edgeButtons.every((button) => button.disabled), "edge: no action before both labels can be read");
appearance.advance(1);
assert.ok(edgeButtons.every((button) => !button.disabled), "edge: both controls enable together at 760ms");
assert.equal(appearance.document.activeElement, edgeButtons[0], "edge: focus lands when the full decision is available");

const walking = harness(), edgeWithGarden = walking.render("edge");
const returnToGarden = walking.choicesEl.querySelector(".path-return");
assert.equal(walking.choicesEl.children[1],returnToGarden,"both ways to continue precede erasure");
assert.ok(walking.choicesEl.querySelector(".hz-edge-tools").contains(edgeWithGarden[1]));
walking.advance(759); returnToGarden.click();
assert.deepEqual(walking.actions, [], "garden waits for the ending controls");
walking.advance(1); returnToGarden.click();
assert.deepEqual(walking.actions, ["garden"], "viewing the garden commits no ending action");
assert.ok(edgeWithGarden.every(button => !button.disabled));
edgeWithGarden[0].click(); returnToGarden.click(); walking.advance(140);
assert.deepEqual(walking.actions, ["garden", "descend"], "no reopening during a committed descent");

const edgeCommit = harness(), committedButtons = edgeCommit.render("edge");
edgeCommit.advance(759); committedButtons[0].click();
assert.deepEqual(edgeCommit.actions, [], "edge: pre-fade input cannot commit");
edgeCommit.advance(1); committedButtons[0].click();
edgeCommit.advance(139);
assert.deepEqual(edgeCommit.actions, [], "edge: preserve the existing commit beat");
edgeCommit.advance(1);
assert.equal(committedButtons[1].disabled, true, "edge: a committed choice closes the other control");
committedButtons[1].click(); edgeCommit.advance(1000);
assert.deepEqual(edgeCommit.actions, ["descend"]);
assert.equal(edgeCommit.dialog.opens || 0, 0, "edge: a committed descent cannot open the old forget dialog");

for (const kind of ["normal", "echo", "edge"]) {
  for (const stale of ["token", "detached"]) {
    const h = harness(), buttons = h.render(kind);
    if (stale === "token") h.context.revealToken++;
    else h.choicesEl.innerHTML = "";
    h.advance(1000);
    assert.ok(buttons.every((button) => button.disabled), `${kind} ${stale}: stale appearance leaves old controls disabled`);
    assert.equal(h.document.activeElement, h.document.body, `${kind} ${stale}: no stale focus transfer`);
  }
}

for (const kind of ["normal", "echo"]) {
  const unlockAt = kind === "normal" ? 820 : 970;
  for (const clickAt of [160, 270, unlockAt - 1]) {
    const h = harness(), buttons = h.render(kind);
    h.advance(clickAt);
    buttons[0].click(); buttons[1].click();
    assert.ok(buttons.every((button) => button.disabled), `${kind}: partial reveal cannot be chosen`);
    assert.equal(h.actions.length, 0, `${kind}: partial reveal has no effect`);
    h.advance(unlockAt - clickAt);
    assert.equal(buttons[0].disabled, false, `${kind}: first candidate is ready`);
    assert.equal(buttons[1].disabled, false, `${kind}: second candidate is ready at the same time`);
    if (kind === "normal") assert.equal(buttons[2].disabled, true, "normal: locked key stays locked");
    buttons[0].click(); buttons[1].click();
    assert.equal(h.actions.length, 0, `${kind}: preserve the confirmation beat`);
    h.advance(140);
    assert.equal(h.actions.length, 1, `${kind}: exactly one choice effect`);
    assert.equal(buttons[1].disabled, true, `${kind}: confirmation closes the other choice`);
  }
}

for (const kind of ["normal", "echo", "edge"]) {
  const h = harness(), buttons = h.render(kind);
  h.advance(1000);
  buttons[0].click();
  h.document.activeElement = h.document.body;
  h.context.revealToken++; // A newer scene replaces this decision before its commit runs.
  h.choicesEl.innerHTML = "";
  h.advance(1000);
  assert.equal(h.actions.length, 0, `${kind}: stale commit must not affect a newer scene`);
  assert.equal(h.document.activeElement, h.document.body, `${kind}: stale appearance must not steal focus`);
  const next = h.render(kind);
  h.advance(1000);
  next[0].click(); h.advance(140);
  assert.equal(h.actions.length, 1, `${kind}: next decision remains playable`);

  const reduced = harness(true), instant = reduced.render(kind);
  reduced.advance(0);
  assert.ok(instant.every((button) => button.classList.contains("in")), `${kind}: reduced motion shows every candidate immediately`);
  instant[0].click();
  assert.equal(reduced.actions.length, 0, `${kind}: reduced motion still holds input for the unlock beat (E56 double-tap guard)`);
  reduced.advance(unlockMs - 1); instant[0].click();
  assert.equal(reduced.actions.length, 0, `${kind}: reduced motion holds input until the unlock beat ends`);
  reduced.advance(1); instant[0].click(); instant[1].click();
  assert.equal(reduced.actions.length, 1, `${kind}: reduced motion commits once after the unlock beat`);
}

const locked = harness(), lockedButtons = locked.render("normal");
lockedButtons[0].click();
assert.equal(locked.actions.length, 0, "unrevealed choice must not fire");
locked.advance(1000); lockedButtons[2].click(); locked.advance(140);
assert.equal(locked.actions.length, 0, "locked Omega choice must stay locked");

// E44: the actual edge renderer and guard must never erase on an opening/cancel.
for (const reduced of [false, true]) {
  const h = harness(reduced), buttons = h.render("edge");
  h.advance(1000);
  const token = h.context.revealToken;
  buttons[1].click(); buttons[1].click();
  assert.equal(h.dialog.opens, 1, "rapid open clicks cannot replace the pending request");
  assert.equal(h.dialog.returnValue, "cancel", "every opening defaults to keeping memory");
  assert.equal(h.context.revealToken, token, "opening confirmation must not commit a choice");
  assert.ok(buttons.every((button) => !button.disabled));
  assert.equal(h.choicesEl.querySelector(".chosen"), null);
  h.dialog.open = false; // Native close dispatch can be queued after the open attribute clears.
  buttons[1].click();
  assert.equal(h.dialog.opens, 1, "a queued close must finish before another request can replace it");
  h.dialog.close("cancel"); h.advance(1000);
  assert.deepEqual(h.actions, []);
  assert.equal(h.document.activeElement, buttons[1], "cancel returns to the original forget control");
  buttons[1].click();
  h.dialog.returnValue = "forget"; h.dialog.emit("cancel"); h.dialog.close();
  assert.deepEqual(h.actions, [], "Escape cannot reuse a destructive return value");
  buttons[1].click(); h.dialog.close("forget"); h.dialog.emit("close"); buttons[1].click();
  h.advance(1000);
  assert.deepEqual(h.actions, ["forget"], "only explicit confirmation erases, exactly once");
}
for (const stale of ["token", "detached", "disabled", "chosen"]) {
  const h = harness(), buttons = h.render("edge");
  h.advance(1000); buttons[1].click();
  if (stale === "token") h.context.revealToken++;
  if (stale === "detached") h.choicesEl.innerHTML = "";
  if (stale === "disabled") buttons[1].disabled = true;
  if (stale === "chosen") buttons[0].classList.add("chosen");
  h.document.activeElement = h.document.body;
  h.dialog.close("forget"); h.advance(1000);
  assert.deepEqual(h.actions, [], `${stale}: stale confirmation cannot erase another scene`);
  assert.equal(h.document.activeElement, h.document.body, `${stale}: stale dialog cannot steal focus`);
}
for (const mode of ["missing", "unsupported", "throws"]) {
  const h = harness(false, mode), buttons = h.render("edge");
  h.advance(1000); buttons[1].click(); h.advance(1000);
  assert.deepEqual(h.actions, [], `${mode}: unavailable confirmation must fail closed`);
  buttons[0].click(); h.advance(1000);
  assert.deepEqual(h.actions, ["descend"], `${mode}: memory-preserving descent remains playable`);
}
console.log("choice-commit smoke PASS (full-set reveal, stale scenes, reduced motion, locks, safe forget/cancel/reopen)");
