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
const strain = Number(source.match(/const RESIST_STRAIN = (\d+);/)?.[1]);
const waysHome = Number(source.match(/const WAYS_HOME = (\d+);/)?.[1]);
assert.ok([unlockMs, deepLock, strain, waysHome].every(Number.isFinite), "production unlock/turning-back constants must be extractable");
const names = ["recognitionAfter", "spareNote", "crossroadsSign", "nextNightHint", "orderedChoices", "sealedChoices", "gatesOf", "effectPip", "gateMark", "carriedHint", "waysNews", "newsHint", "renderChoices", "confirmThen", "witness", "renderEchoChoices", "renderEdgeChoices"];
const junctions = source.match(/const JUNCTIONS = new Set\((\[[^\]]+\])\)/)[1];
const production = (name) => {
  const match = source.match(new RegExp(`  function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
  assert.ok(match, `production ${name} must be available`);
  return match[0];
};
// E90: the marks, hues, order and road names of the gates, how deep a room is, what the night brought along and the six
// that open the last gate are the production ones too.
const signs = [/  const isAttuned = [^\n]+/, /  const GATE_HUES = \[[\s\S]*?\n  const gateHue = [^\n]+/, /  const ROADS = [^\n]+\n  const roadOf = [^\n]+/,
  /  const SLUICES = [^\n]+\n  const bySluice = [^\n]+/, /  const roomDepth = [^\n]+/, /  const carriedLine = [\s\S]*?\];/, /  const metBoth = [^\n]+/,
  /  const RETURN_PATHS_START = [^\n]+/, /  const FIRST_LIGHT = [^\n]+/, /  let waysShown = [^\n]+/];
const renderers = signs.map((pattern) => {
  const match = source.match(pattern);
  assert.ok(match, `production ${pattern} must be available`);
  return match[0];
}).concat(names.map(production)).join("\n");
const places = vm.runInNewContext(source.match(/    const places = \{[\s\S]*?\n    \};/)[0] + "\nplaces");   // the name each gate goes by on foot
const kin = vm.runInNewContext("(" + source.match(/const ECHO_KIN = (\{[^;]+\});/)[1] + ")");
const attune = vm.runInNewContext("(" + source.match(/const ATTUNE = (\{[^;]+\});/)[1] + ")");
const engine = new vm.Script(localeSource + "\n" + renderers + "\n" + forgetGuard);   // compiled once, run in every harness

function harness(reduced = false, dialogMode = "native") {
  let now = 0, nextTimer = 0;
  const timers = new Map(), actions = [];
  class Element {
    constructor() { this.children = []; this.className = ""; this.disabled = false; this.listeners = new Map(); this.style = { setProperty: (name, value) => { this.style[name] = value; } }; }
    get classList() {
      return {
        contains: (name) => this.className.split(/\s+/).includes(name),
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/), ...names])].join(" "); }
      };
    }
    set innerHTML(html) {
      this.children = []; this.html = html;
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
  const choicesEl = new Element(), sceneEl = new Element(), share = new Element();
  const dialog = dialogMode === "missing" ? null : new Element();
  if (dialogMode === "unsupported") dialog.showModal = undefined;
  if (dialogMode === "throws") dialog.showModal = () => { throw new Error("cannot show"); };
  const context = vm.createContext({
    document, choicesEl, sceneEl, REDUCED: reduced, REDUCED_UNLOCK_MS: unlockMs, RESIST_STRAIN: strain, DEEP_LOCK: deepLock, WAYS_HOME: waysHome, landFocus: true, revealToken: 0,
    $: (id) => ({ "forget-dialog": dialog, "edge-share": share })[id] ?? null,
    englishCatalog, DATA: game, Hollow: { places }, Preferences: {}, descentEchoes: new Map([["B", true]]),
    window: { setTimeout(fn, delay = 0) { timers.set(++nextTimer, { fn, at: now + delay }); return nextTimer; } },
    state: { id: "B", cycle: 0, maxSink: 0, attunement: 0, observer: 1, returnPaths: 5, visits: { B: 1 }, met: [], tried: [], legacy: { detoursSeen: [] } },
    JUNCTIONS: new Set(JSON.parse(junctions)), ATTUNE: attune, CHOICE_VARIA: {}, ECHO_KIN: kin, ECHO_BANK: { B: "seen", C: "unseen", D: "unseen too" },
    onboardHint() {}, attuneGlossHint() {}, setBusy() {}, queueA11yState() {},
    Follow: { stick() {}, showReply() {} }, worldSeed: () => 1, hashStr: () => 2, mulberry32: () => () => 0.5,
    echoOnboarded: true, echoOnboardPending: false,
    choose: (choice) => actions.push(choice.t), echoResolve: (_node, _id, truth) => actions.push(truth),
    descendAgain: () => actions.push("descend"), forgetAll: () => actions.push("forget"), EdgeCard: { share() {} },
    Passage: { open: ({attuned}) => actions.push(attuned ? "moon" : "garden") }
  });
  engine.runInContext(context);
  const node = { choices: [
    { t: "first", to: "C", kind: "descend" },
    { t: "second", to: "D", kind: "descend" },
    { t: "locked", to: "Omega", kind: "descend", sub: "key", requireAttune: true }
  ] };
  function render(kind) {
    if (kind === "echo") context.renderEchoChoices(node, "Q");
    else if (kind === "edge") {
      // E90: forgetting lives inside the drawer of the record, away from the two ways on.
      sceneEl.innerHTML = '<span class="hz-edge-record"></span>';
      context.renderEdgeChoices(false, sceneEl.children[0]);
      return [...choicesEl.querySelectorAll(".hz-choice"), ...sceneEl.querySelectorAll(".hz-choice")];
    }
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
  return { context, choicesEl, sceneEl, document, dialog, actions, node, render, advance };
}

// E90: past the six the core's edge takes, the page and the walk say so before the gate is paid. What it is worth later
// depends on the ending, so nothing is promised about the next night.
for (const [lit, note, english] of [[4,"",""],[5,"",""],[6,"（六つを越えた分）"," (beyond the six)"],[8,"（六つを越えた分）"," (beyond the six)"],[9,"（もう持ちきれない）"," (no room for more)"]]) for (const speaks of ["ja","en"]) {
  const h=harness(true), said=speaks==="en" ? english : note;
  Object.assign(h.context.state,{id:"B_soma",returnPaths:4,observer:18,attunement:lit}); h.context.room={id:"B_soma"};
  h.node.choices=game.nodes.B_soma.choices;
  if(speaks==="en")vm.runInContext("Locale.install(englishCatalog); Locale.select('en');",h.context);
  const button=h.render("normal").find(b=>b.getAttribute("data-portal")==="0"), price=vm.runInContext(source.match(/    function consequence\(button,index\) \{[\s\S]*?\n    \}/)[0]+"\nconsequence",h.context)(button,0);
  assert.ok(price.endsWith("+1"+said),price);
  const pip=button.querySelector(".seen"); assert.equal(pip.textContent,"+1"+said); assert.ok(pip.getAttribute("aria-label").endsWith("+1"+said));
  assert.equal(button.querySelector(".fx").classList.contains("noted"),!!said,"a price with a note goes below the words");
}
// E90: the list is ordered by the night. Like the walk, find a gate's button by its place in the story.
const portal = (buttons, i) => buttons.find((button) => button.getAttribute("data-portal") === String(i));
// The walk reads the same button as the story, including no-cost junctions, the three depths of
// turning back (it costs, it only stops, it no longer works), the last path, both recognition bounds
// and the six staked at the core. E90: the room decides, not the deepest place this night has been to.
const effectSource=source.match(/    function consequence\(button,index\) \{[\s\S]*?\n    \}/)[0];
for (const language of ["ja","en"]) {
  for (const [id,i,paths,attunement,expected] of [
    ["zero",0,5,0,"keep"], ["zero",1,5,0,"spend"], ["C",2,1,3,"spend"], ["C",2,0,3,"empty"],
    ["E",1,1,3,"keep"], ["O",1,1,3,"keep"], ["Q",1,3,3,"locked"], ["Q",1,2,3,"locked"], ["Q",1,0,3,"empty"],
    ["A",0,5,0,"keep"], ["A",1,4,3,"keep"], ["B_soma",0,1,99,"spend"], ["B_soma",0,0,0,"empty"],
    ["reborn",1,2,6,"keep"], ["reborn",1,2,5,null]
  ]) {
    const h=harness(true);
    Object.assign(h.context.state,{id,returnPaths:paths,observer:18,attunement});
    h.context.room={id};
    h.node.choices=game.nodes[id].choices;
    if(language==="en")vm.runInContext("Locale.install(englishCatalog); Locale.select('en');",h.context);
    const button=portal(h.render("normal"),i), retreat=h.node.choices[i].kind==="retreat";
    assert.equal(button.getAttribute("data-ways"),expected,id+", "+paths+" ways");
    const preview=vm.runInContext(effectSource+"\nconsequence",h.context)(button,i);
    if(expected==="spend")assert(preview.includes(paths+" → "+(paths-1)),preview);
    else assert(!preview.includes("→"),preview);
    if(expected==="locked")assert.match(preview,/この深さ|at this depth/);
    assert.equal(/尽きた|No ways/.test(preview),expected==="empty" && retreat,"only a way back can have run out");
    if(expected==="locked")assert.match(preview,/^(戻り道は減らない|Ways back unchanged)　·　/,"what it costs comes first here too");
    assert.equal(preview.includes("+1"),expected==="spend" && (!retreat || id==="zero") && attunement!==99);
    assert.equal(preview.includes("−6"),id==="reborn" && attunement===6,"the core takes six, once they are lit");
    assert(!preview.includes("−1"));
    assert.equal(h.context.state.returnPaths,paths);
    assert.equal(h.context.state.attunement,attunement);
  }
}

// E90: one rule. The ● and ◆ beside a gate, and its words, are what passing it does, in every room and in all the words
// it can wear, however deep the night has already been. A descent lights a recognition when, and only when, it spends a
// way back; Omega's deeper step is the one gift, and the core takes the six that were staked. So does hiding the light at
// the start. Turning back lights nothing: a shallow room spends a way and returns, midway it only stops, deeper it no longer works.
const variations = vm.runInNewContext("(" + source.match(/const CHOICE_VARIA = (\{[\s\S]*?\n  \});/)[1] + ")");
const stake = source.match(/    const attuned = isAttuned\(\) && [^\n]+|    if \(attuned\) state\.attunement [^\n]+/g).join("\n");
for (const language of ["ja", "en"]) {
  const h = harness(true), state = h.context.state;
  if (language === "en") vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  h.context.CHOICE_VARIA = variations;
  let landed = null, turn = 0; const refusals = new Map();
  h.context.pickR = (_rng, words) => words[turn % words.length];
  const pass = vm.runInContext("((onboardPending, CHOICE_MEMORIES, Route, onward, Audio, freshNight, renderNode) => {\n" +
    source.match(/  const doorOf = [^\n]+/)[0] + "\n" + source.match(/  const GATE_REPLIES = \{[\s\S]*?\n  \};/)[0] + "\n" + ["gainRecognition", "choose", "resolveResist"].map(production).join("\n") + "\nfunction renderEdge() {\n" + stake + "\nrenderNode(\"__edge\"); }\nreturn choose;\n})", h.context)(
    false, {}, { resolve: (_id, c) => c.to }, (id) => id, { respond() {} }, () => {}, (id) => { landed = id; });
  const mark = (button, kind) => parseInt((button.querySelector("." + kind)?.textContent ?? "0").replace("−", "-"), 10);
  for (const [id, { choices, observer: depth }] of Object.entries(game.nodes)) {
    for (turn = 0; turn < 4; turn++) for (const returnPaths of [5, 1, 0]) {
      const night = { id, cycle: 2, path: [], observer: turn % 2 ? 18 : 1, returnPaths, attunement: 6, sink: 0, dread: 0, resisted: 0, refused: 0 };
      h.node.choices = choices;
      Object.assign(state, night);
      const buttons = h.render("normal");
      choices.forEach((gate, i) => {
        const button = portal(buttons, i), words = button.querySelector(".sub")?.textContent || "";
        const where = `${id}[${i}], observer ${night.observer}, ${returnPaths} ways, 「${words}」`;
        Object.assign(state, night);
        pass(gate);
        const way = state.returnPaths - returnPaths, seen = state.attunement - 6;
        assert.deepEqual({ way: mark(button, "way"), seen: mark(button, "seen") }, { way, seen }, `${where}: the marks tell what the gate does`);
        assert.doesNotMatch(words, /−1/, `${where}: the price is said once, by the mark`);
        if (gate.kind === "descend") assert.equal(seen, way < 0 || (id === "Omega" && gate.deep) ? 1 : 0, `${where}: a way back is what lights it`);
        if (gate.kind !== "retreat" || gate.terminal) return;
        const returns = depth < strain && returnPaths > 0, stops = depth >= strain && depth < deepLock;
        assert.deepEqual([way, seen], [returns ? -1 : 0, returns && id === "zero" ? 1 : 0], `${where}: only a real return is paid for`);
        assert.equal(landed, (returns ? gate.back : stops ? null : gate.failTo) || gate.to, `${where}: returning, stopping and failing part here`);
        assert.ok(!(returnPaths && /尽きた|No ways/.test(words)), `${where}: with ways left`);
        assert.ok(!(landed === gate.back && /戻れない|引き返せない|can’t return/.test(words)), `${where}: but it returns to ${landed}`);
        if (depth >= deepLock) refusals.set(id, state.resistBeat?.t);
      });
    }
  }
  // Nobody turns back from the depths, and each of these gates says so in its own words; a room of its own answers by itself.
  const spoken = [...refusals].filter(([, words]) => words);
  assert.deepEqual([...refusals].filter(([, words]) => !words).map(([id]) => id), ["S", "X"]);
  assert.deepEqual([spoken.length, new Set(spoken.map(([, words]) => words)).size], [4, 4], "four gates, four answers");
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

// E90: English covers every way out of A, so no gate warns of Japanese ahead. The words carry their own
// language for speech; a line missing from the catalog stays as written and still says it is Japanese.
{
  const h = harness(true);
  Object.assign(h.context.state, { id: "A", cycle: 2 });
  h.node.choices = [...game.nodes.A.choices, { t: "未訳の門", sub: "未訳の一行", kind: "descend", to: "B" }];
  vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  const buttons = h.render("normal");
  h.node.choices.forEach((_gate, i) => [".lead", ".sub"].forEach((part) => {
    const words = portal(buttons, i).querySelector(part);
    assert.equal(words.lang, i < 5 ? "en" : "ja");
    assert.equal(/[ぁ-んァ-ヶ一-龠]/.test(words.textContent), i === 5);
  }));
}

// E90: all five roads stand at the fork from the first night, always in the same order. The two that open later stay
// shut and say which night it will be.
for (const [cycle, open, nights] of [[0, 3, ["次の夜", "その次の夜"]], [1, 4, ["次の夜"]], [2, 5, []], [7, 5, []]]) {
  const h = harness(true);
  Object.assign(h.context.state, { id: "A", cycle });
  h.node.choices = game.nodes.A.choices;
  const gates = h.render("normal"), shut = gates.slice(open);
  h.advance(1000);
  assert.deepEqual(gates.slice(0, open).map((button) => h.node.choices[button.getAttribute("data-portal")].to), ["B_reso", "B_soma", "B", "B_casc", "B_other"].slice(0, open));
  assert.deepEqual(shut.map((button) => button.querySelector(".sub").textContent.split("に、")[0]), nights);
  assert.deepEqual(gates.map((button) => button.disabled), gates.map((_button, i) => i >= open), "a shut road never opens by waiting");
}

// E90: elsewhere the list turns with the night, but a road keeps its colour and its sign, no two in a room look alike,
// and the picture above the words shows the same gates in the same order.
const seeded = [source.match(/  function hashStr\([^\n]+/)[0], production("mulberry32")].join("\n") + "\n({ hashStr, mulberry32 })";
{
  const h = harness(true), turned = new Set();
  Object.assign(h.context, vm.runInNewContext(seeded));
  for (const [id, { choices }] of Object.entries(game.nodes)) {
    const looks = new Map();
    for (let cycle = 0; cycle < 8; cycle++) {
      Object.assign(h.context.state, { id, cycle, attunement: 6 });
      h.node.choices = choices;
      const buttons = h.render("normal"), drawn = [...h.context.gatesOf(h.node)], open = buttons.filter((button) => button.getAttribute("data-portal"));
      assert.equal(drawn.length, buttons.length, `${id}: every gate in the list stands in the picture, open or shut`);
      open.forEach((button, place) => {
        const road = button.getAttribute("data-portal"), look = button.style["--beam"] + button.html.match(/ d="([^"]+)"/)[1];
        assert.deepEqual([String(drawn[place].index), drawn[place].color], [road, button.style["--beam"]], `${id}: the picture and the list agree`);
        assert.equal(looks.get(road) ?? look, look, `${id}[${road}]: the same colour and sign on every night`);
        looks.set(road, look);
        if (place !== Number(road)) turned.add(id);
      });
    }
    assert.equal(new Set(looks.values()).size, choices.length, `${id}: every road can be told from its neighbours`);
  }
  assert.ok(turned.size > 40, "the order does turn");
}

// E90: a night that begins with lights from the last one says so once, at its head.
for (const [language, counts] of [["ja", [/ひとつ/, /ふたつ/, /三つ/]], ["en", [/^One/, /^Two/, /^Three/]]]) for (const id of ["zero", "A"]) for (const lit of [0, 1, 2, 3]) {
  const h = harness(true);
  if (language === "en") vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  Object.assign(h.context.state, { id, attunement: lit });
  h.node.choices = game.nodes[id].choices;
  h.render("normal");
  const notes = h.choicesEl.querySelectorAll(".hz-onboard").map((note) => note.textContent);
  assert.equal(notes.length, id === "zero" && lit ? 1 : 0);
  if (notes.length) assert.match(notes[0], counts[lit - 1]);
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
  // Two go home together with three ways left. With fewer, the last gate says so before it is pressed.
  for (const paths of [0, 1, 2, 3, 5]) {
    h.context.state.returnPaths = paths;
    const home = h.render("normal")[2].querySelector(".sub").textContent;
    assert.match(home, covered ? /^迎えの手/ : /^あの子の手/);
    assert.deepEqual([home.endsWith("て帰る"), home.endsWith("ふたりには足りない")], [paths > 2, paths < 3], paths + " " + home);
    assert.ok(englishCatalog.strings[home], home);
  }
  assert.equal(h.render("edge")[0].querySelector(".sub").textContent, hint);
}

// E90: on the page, a change of the gauges is told once beside the choices. The first light has a note of its own, and the walk speaks for itself.
{
  const h = harness(true), first = vm.runInContext("FIRST_LIGHT", h.context), told = (news) => {
    h.context.news = news; vm.runInContext("waysTold = news", h.context); h.choicesEl.innerHTML = ""; h.context.newsHint();
    return h.choicesEl.children.map((p) => p.textContent).join();
  };
  assert.deepEqual([told("戻り道が、一本だけ消えた。"), told(""), told(first)], ["戻り道が、一本だけ消えた。", "", ""]);
  h.context.Preferences.walk = {}; assert.equal(told("戻り道が、一本だけ消えた。"), "");
  // The note of the first light belongs to a light that has just come on, once; not to one brought along from the night before.
  const gloss = source.match(/  const ATTUNE_GLOSS_KEY[\s\S]*?\n  function attuneGlossHint\(\) \{[\s\S]*?\n  \}/)[0], notes = (news) => {
    const page = harness(true); page.context.news = news; page.context.state.attunement = 1;
    vm.runInContext("waysTold = news; (() => {" + gloss + "\nattuneGlossHint(); attuneGlossHint(); })()", page.context);
    return page.choicesEl.children.length;
  };
  assert.deepEqual([notes(first), notes("")], [1, 0]);
}

// Use the shipped fragments to exercise both mirrors with an older spiral (E90: Q asks about tonight, like Z).
const bank = vm.runInNewContext("(" + source.match(/const ECHO_BANK = (\{[\s\S]*?\n  \});/)[1] + ")");
for (const mirror of ["Q", "Z"]) for (const current of ["J", "J_soma", "N_soma", "H_reso", "S_reso", "E_casc", "S_casc", "E_other", "M_other"]) {
  for (const result of [true, false, null]) {
    const h = harness(true);
    h.context.ECHO_BANK = bank;
    h.context.descentEchoes = new Map([[current, true]]);
    h.context.state.visits = { A: 1, [current]: 1, B: 2 };
    h.context.state.legacy.detoursSeen = ["det_bedrock"];
    h.context.renderEchoChoices(h.node, mirror); h.advance(1000);
    const buttons = h.choicesEl.querySelectorAll(".hz-choice");
    const labels = buttons.map(b => b.querySelector(".lead").textContent);
    assert.equal(buttons[0].getAttribute("aria-describedby"), "hz-hint-ask", "the first answer says what is asked");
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

// E90: two mirrors in one night. On foot they ask first about what was touched, then about what was only heard, and on the
// page about anything that was read to the end. The second never repeats the first, neither its question nor what it lent.
for (const walk of [true, false]) for (const luck of [0, .3, .6, .95]) {
  const h = harness(true), { state, descentEchoes } = h.context;
  descentEchoes.clear();
  h.context.mulberry32 = () => () => luck;
  h.context.ECHO_BANK = bank; h.context.Preferences.walk = walk ? {} : null;
  Object.assign(state, { visits: { A: 1, B: 1, E: 1, H_reso: 1 }, stars: { seen: new Set(["E"]) } });
  for (const [room, shown] of [["B", true], ["E", true], ["H_reso", false]]) descentEchoes.set(room, shown);
  const [first, second] = ["Q", "Z"].map((mirror) => {
    h.context.renderEchoChoices(h.node, mirror); h.advance(1000);
    return { truth: state.stars.asked, shown: h.choicesEl.querySelectorAll(".hz-choice").map((b) => b.getAttribute("data-fragment")).filter(Boolean) };
  });
  if (walk) assert.deepEqual([first.truth, second.truth], ["E", "B"]);
  else assert.deepEqual([first.truth, second.truth].sort(), ["B", "E"]);
  for (const { truth, shown } of [first, second]) {
    assert.ok(shown.length === 3 && shown.includes(truth));
    assert.ok(!shown.includes("H_reso"), "a room passed in silence is neither asked about nor called borrowed");
  }
  assert.equal(first.shown.filter((key) => second.shown.includes(key)).length, 0, "nothing comes back in the second mirror");
}
// A line that is all but the same as one from tonight is never called borrowed.
for (const [lookalike, rooms] of Object.entries(kin)) for (const room of rooms) for (const luck of [0, .2, .4, .6, .8, .99]) {
  const h = harness(true);
  Object.assign(h.context, { ECHO_BANK: bank, mulberry32: () => () => luck, descentEchoes: new Map([["B", true]]) });
  Object.assign(h.context.state, { visits: Object.fromEntries(["A", "B", room, ...Object.keys(bank).filter((id, i) => i % 3 && id !== lookalike)].map((id) => [id, 1])) });
  h.context.renderEchoChoices(h.node, "Q"); h.advance(1000);
  assert.ok(!h.choicesEl.querySelectorAll(".hz-choice").some((b) => b.getAttribute("data-fragment") === lookalike), lookalike + " after " + room);
}

// A depleted path cannot be spent again; the promise on the button must agree
// with the actual floor-at-zero rule in both available display languages.
// E90: the words tell the story, and only the mark beside them names the price.
for (const language of ["ja", "en"]) for (const paths of [1, 0]) {
  const h = harness(), authored = game.nodes.D_soma.choices[0].sub;
  h.context.state.id = "B_soma";
  h.context.state.returnPaths = paths;
  h.node.choices[0].sub = authored;
  h.node.choices[0].close = 1;
  h.node.choices[1].sub = h.node.choices[0].sub;
  if (language === "en") vm.runInContext("Locale.install(englishCatalog); Locale.select('en');", h.context);
  const [costly, unchanged] = h.render("normal"), [story, price] = (language === "en" ? englishCatalog.strings[authored] : authored).split(/ ?[（(]/);
  assert.match(price, /−1/);
  for (const button of [costly, unchanged]) assert.equal(button.querySelector(".sub").textContent, story, `${language}: the story is kept whole, the price is not said twice`);
  const cost = costly.querySelector(".way");
  assert.equal(cost?.textContent, paths ? "−1" : undefined, `${language}: no false one-path loss at zero`);
  if (cost) assert.equal(cost.getAttribute("aria-label"), language === "en" ? "Ways back −1" : "戻り道 −1");
  assert.equal(unchanged.querySelector(".fx"), null, `${language}: no-cost choice shows no price`);
}

// E90: C itself is shallow, so a night that has already been deep turns back here at the same price.
for (const observer of [1, 18]) for (const paths of [1, 0]) {
  const h = harness();
  h.context.state.id = "C"; h.context.state.observer = observer;
  h.context.state.returnPaths = paths;
  h.node.choices = [{ t: "戸から離れ、月の下へ戻る",
    sub: "まだ浅い。戻れる（戻り道 −1・沈下は残る）", kind: "retreat", to: "B", back: "B" }];
  const [retreat] = h.render("normal");
  const lead = retreat.querySelector(".lead").textContent;
  const sub = retreat.querySelector(".sub").textContent;
  if (paths === 0) {
    assert.match(lead, /引き返そうとする/, "C: depleted retreat is presented as an attempt");
    assert.match(sub, /戻り道は尽きた。月の下へは、もう戻れない/, "C: depleted retreat describes its actual consequence");
    assert.doesNotMatch(sub, /戻れる|−1/, "C: depleted retreat does not promise escape or a path loss");
    assert.equal(retreat.querySelector(".fx"), null, "C: depleted retreat shows no price either");
  } else {
    assert.match(lead, /月の下へ戻る/, "C: available retreat keeps the authored label");
    assert.match(sub, /戻れる/, "C: available retreat keeps its promise");
    assert.equal(retreat.querySelector(".way").textContent, "−1", "C: available retreat keeps its true cost");
  }
}

// E90: a price is only ever written at the end of the words, in brackets, where the mark takes it over. Inside a sentence
// it would stay on the button, also in a deep room or with no path left, where it is not true.
for (const sub of [...Object.values(game.nodes).flatMap((node) => node.choices), ...Object.values(variations).flat()].map((c) => c.sub).filter(Boolean))
  for (const words of [sub, englishCatalog.strings[sub]])
    assert.doesNotMatch(words.replace(/\s*[（(][^（()）]*[）)]$/, ""), /−\d|\+\d/, words);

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
assert.ok(walking.sceneEl.querySelector(".hz-edge-record").contains(edgeWithGarden[1]), "erasure is kept inside the record");
assert.ok(!walking.choicesEl.contains(edgeWithGarden[1]), "erasure is not offered beside the ways on");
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

// E90: the way past the core opens at the sixth recognition, not one sooner; going home never waits for it.
for (const attunement of [5, 6]) for (const gate of [1, 2]) {
  const h = harness();
  Object.assign(h.context.state, { id: "reborn", attunement });
  h.node.choices = game.nodes.reborn.choices;
  assert.deepEqual(h.node.choices.map((c) => !!c.wager), [false, true, false]);
  const buttons = h.render("normal");
  h.advance(1000); buttons[gate].click(); h.advance(140);
  assert.deepEqual(h.actions, gate === 1 && attunement < 6 ? [] : [h.node.choices[gate].t], `${attunement} lit, gate ${gate}`);
}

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
  if (stale === "detached") h.choicesEl.innerHTML = h.sceneEl.innerHTML = "";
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

// E90: news that was not told yet waits for the next choices, unless a light has gone out since.
{
  const follow = vm.runInNewContext(["(steps) => { let now; const $ = () => ({}), paintWays = () => now;", ...[/  const ATTUNE = [^\n]+/, /  const RETURN_PATHS_START = [^\n]+/, /  const WAYS_HOME = [^\n]+/, /  const FIRST_LIGHT = [^\n]+/, /  let waysShown = [^\n]+/].map((rule) => source.match(rule)[0]),
    production("waysNews"), production("renderAttune"), "return steps.map(([ways, lit]) => { now = { ways, lit: Math.min(6, lit), over: lit - 6 }; renderAttune(); return waysTold; }); }"].join("\n"), { Math });
  assert.deepEqual([...follow([[5, 2], [4, 3], [4, 3], [4, 2]])], ["", "戻り道が、一本だけ消えた。", "戻り道が、一本だけ消えた。", ""]);
}
// E90: the last page recommends the other answer to the call only to someone who has neither tried it nor met who comes for it.
{
  const c = harness(true).context, plain = "the road that opens next";
  c.crossroadsSign = () => ({ returning: plain });
  for (const [covered, asked, met, tried, told] of [
    [false, true, ["child"], [], "灯を隠したら、誰が来る？"], [false, true, ["child"], ["hand"], plain], [false, true, ["child", "hand"], [], plain],
    [true, true, ["hand"], [], "すぐに応えたら、誰が来る？"], [true, true, ["hand"], ["child"], plain],
    [true, false, [], ["hand"], "あの大きな手の主を、見ないまま帰ってきた。"], [true, false, ["hand"], [], plain], [false, false, [], [], plain]
  ]) {
    Object.assign(c.state, { waiting: { asked, covered }, met, tried });
    assert.equal(c.nextNightHint(), told, JSON.stringify([covered, asked, met, tried]));
  }
}

// E90: both mirrors ask which one was seen tonight. However many nights lie behind, one fragment belongs to this
// descent and no room walked in it is ever called borrowed. Naming it lights one, a borrowed one costs one,
// looking away changes nothing. While walking, the memories touched on the way are the ones that are asked for.
// The second mirror asks for another one than the first.
{
  const h = harness(true), state = h.context.state;
  h.context.ECHO_BANK = bank;
  h.context.mulberry32 = vm.runInNewContext(seeded).mulberry32;
  h.context.echoResolve = vm.runInContext("((Audio, Spiral, ECHO_REPLIES, WHO_CLASS, renderAttune) => {\n" + production("echoResolve") +
    "\nreturn echoResolve;\n})", h.context)({ respond() {} }, { save() {} }, {}, {}, () => {});
  const descent = (first, mirror) => {
    const rooms = ["A"];
    for (let id = first; id !== mirror; id = game.nodes[id].choices[0].to) rooms.push(id);
    return rooms;
  };
  const nights = [["Q", "B"], ...game.nodes.A.choices.map((c) => ["Z", c.to])].map(([mirror, first]) => [mirror, descent(first, mirror)]);
  for (const [mirror, walked] of nights) for (const older of [walked, Object.keys(bank)]) for (const touched of [[], walked.filter((id) => bank[id]).slice(-2)]) {
    h.context.descentEchoes.clear();
    walked.forEach((id) => h.context.witness(id, game.nodes[id].lines.map((line) => line.t).join("\n")));
    h.context.Preferences.walk = touched.length ? {} : null;
    Object.assign(state, { id: mirror, visits: Object.fromEntries(older.map((id) => [id, 1])), echoDone: {}, dread: 0 });
    for (let seed = 0; seed < 12; seed++) {
      const lit = seed % 4, right = [];
      h.sceneEl.innerHTML = "";
      h.context.worldSeed = () => seed * 7919;
      for (let i = 0; i < 4; i++) {
        h.context.revealToken++;
        const recalled = older === walked ? undefined : touched[0] || "det_mirror";
        state.attunement = lit; state.stars = { seen: new Set(touched), recalled };
        h.context.renderEchoChoices(h.node, mirror); h.advance(unlockMs);
        const button = h.choicesEl.querySelectorAll(".hz-choice")[i], room = button.getAttribute("data-fragment");
        button.click();
        const mine = walked.includes(room), where = `${mirror}, ${older === walked ? "first night" : "after many nights"}: ${room}`;
        if (!mine && recalled) assert.notEqual(room, recalled, "the moon's memory must not be a decoy");
        if (mine) right.push(room);
        assert.equal(state.attunement, room === null ? lit : mine ? lit + 1 : Math.max(0, lit - 1), where);
      }
      assert.equal(right.length, 1, `${mirror}: one of three is tonight's`);
      h.context.revealToken++; h.context.renderEchoChoices(h.node, mirror);
      const again = h.choicesEl.querySelectorAll(".hz-choice").map((button) => button.getAttribute("data-fragment")).filter((room) => walked.includes(room));
      assert.ok(again.length === 1 && again[0] !== right[0], `${mirror}: the next mirror asks for another one`);
      if (touched.length) assert.deepEqual([right[0], again[0]].sort(), [...touched].sort(), `${mirror}: what was touched on the way is what is asked`);
    }
  }
  // The gate that was pressed is gone after the answer. With the keyboard the place stays on the page; a tap moves nothing.
  for (const keys of [true, false]) {
    h.context.landFocus = keys; h.document.activeElement = h.document.body;
    h.context.echoResolve(h.node, "Q", true, "B");
    assert.equal(h.document.activeElement === h.sceneEl, keys);
  }
}
console.log("choice-commit smoke PASS (full-set reveal, stale scenes, reduced motion, locks, safe forget/cancel/reopen)");
