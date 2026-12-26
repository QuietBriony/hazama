// Test the actual settings wiring and music controls without persisting anything.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { localeSource } from "./reading-locale-smoke.mjs";

const source = readFileSync(new URL("../slice.js", import.meta.url), "utf8");
const settings = source.match(/  function setupReadingSettings\(\) \{[\s\S]*?\n  \}/)?.[0];
const music = source.match(/  const Music = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)?.[0];
assert.ok(settings && music, "production settings and Music must be extractable");

function harness(reduced = false) {
  const elements = new Map(), styles = {}, calls = [];
  let finishCount = 0;
  class Element {
    constructor() { this.listeners = new Map(); this.value = ""; this.checked = false; this.open = false; this.isConnected = true; }
    addEventListener(type, fn, options) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add({fn, once:options?.once});
    }
    emit(type) {
      const list=this.listeners.get(type);
      for(const listener of Array.from(list || [])){
        if(listener.once)list.delete(listener);
        listener.fn();
      }
    }
    setAttribute(key, value) { this[key] = value; }
    toggleAttribute(key, value) { this[key] = value; }
    removeAttribute(key) { delete this[key]; }
    querySelector(key) { return this[key] ||= new Element(); }
    scrollIntoView() {}
    click() { if(!this.disabled)this.emit("click"); }
    close() { if(!this.open)return;this.open=false;this.emit("close"); }
    showModal() { this.open = true; calls.push("modal"); }
    focus() { this.focused = true; }
  }
  const $ = (id) => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); };
  const audio = {
    playing: false, volume: 1, suspendedByVisibility: false,
    tier: reduced ? "static" : "full", circuitEnabled: !reduced,
    setCircuitEnabled(enabled) { this.circuitEnabled = Boolean(enabled) && !reduced; },
    start() { this.playing = true; calls.push("start"); },
    toggle() { this.playing = !this.playing; this.suspendedByVisibility = false; calls.push("toggle"); },
    setVolume(v) { this.volume = v; },
    suspendForVisibility() { this.playing = false; this.suspendedByVisibility = true; return true; },
    dispose() { this.playing = false; }
  };
  const document = new Element(); document.documentElement = { style: { setProperty: (k, v) => { styles[k] = v; } } };
  const bodyClasses = new Set();
  document.body = { classList: {
    toggle(name, enabled) { if (enabled) bodyClasses.add(name); else bodyClasses.delete(name); },
    contains(name) { return bodyClasses.has(name); }
  } };
  const context = vm.createContext({
    $, document, window: new Element(), Audio: audio, REDUCED: reduced, entered: false,
    Preferences: { textScale: 1, fullText: false, sound: true, readingComfort: false }, Follow: { release() {} },
    syncReadingControl() {}, calmed() { context.settled = (context.settled || 0) + 1; },
    localStorage: new Proxy({}, { get() { throw new Error("settings must not access storage"); } })
  });
  context.window.location = { reload() { calls.push("reload"); } };
  context.readingFinish = () => { finishCount++; context.readingFinish = null; };
  vm.runInContext(localeSource + "\n" + music + "\n" + settings + "\nsetupReadingSettings(); globalThis.music = Music;", context);
  return { $, context, audio, calls, document, styles, get finishCount() { return finishCount; } };
}

const h = harness();
h.$("settings-gate").emit("click");
assert.equal(h.$("settings-dialog").open, true);
assert.equal(h.$("settings-size").value, "1");
assert.equal(h.$("settings-reading").value, "reveal");
assert.equal(h.$("settings-comfort").checked, false, "reading focus is opt-in");
assert.equal(h.$("settings-circuit").checked, true);
assert.equal(h.$("listen-gate").hidden, false, "E90: the comparison of sounds is offered here, from the cover");
for (const enabled of [false, true]) {
  h.$("settings-circuit").checked = enabled; h.$("settings-circuit").emit("change");
  assert.equal(h.audio.circuitEnabled, enabled);
  assert.equal(h.audio.playing, false, "circuit preference never starts audio");
}
for (const enabled of [true, false, true]) {
  h.$("settings-comfort").checked = enabled; h.$("settings-comfort").emit("change");
  assert.equal(h.context.Preferences.readingComfort, enabled);
  assert.equal(h.document.body.classList.contains("reading-comfort"), enabled);
  assert.equal(h.context.Preferences.fullText, false, "reading focus must not change text reveal");
  assert.equal(h.finishCount, 0, "reading focus must not skip the current text");
  assert.equal(h.audio.playing, false, "reading focus must not start audio");
}
assert.equal(h.context.settled, 3, "a room already on the screen settles, or moves again, at once");
assert.equal(h.$("settings-volume-value").textContent, "100%");
h.$("settings-gate").emit("click");
assert.deepEqual(h.calls, ["modal"], "reopening an open modal is harmless and never starts audio");
h.$("settings-size").value = "1.3"; h.$("settings-size").emit("change");
assert.equal(h.styles["--reading-scale"], "1.3");
h.$("settings-size").value = "999"; h.$("settings-size").emit("change");
assert.equal(h.context.Preferences.textScale, 1.3, "only supported text sizes are accepted");
assert.equal(h.$("settings-size").value, "1.3", "invalid input is resynchronized");
h.$("settings-reading").value = "full"; h.$("settings-reading").emit("change");
h.$("settings-reading").emit("change");
assert.equal(h.finishCount, 1, "changing preference finishes the current text at most once");
assert.equal(h.context.Preferences.fullText, true);
h.$("settings-sound").checked = false; h.$("settings-sound").emit("change");
h.$("settings-volume").value = "35"; h.$("settings-volume").emit("input");
assert.equal(h.audio.volume, 0.35);
assert.equal(h.$("settings-volume")["aria-valuetext"], "35%");
assert.deepEqual(h.calls, ["modal"], "sound/volume on the cover cannot start audio");
h.$("settings-dialog").open = false; h.$("settings-dialog").emit("close");
assert.equal(h.$("settings-gate").focused, true, "closing returns focus to the opener");
h.$("settings-comfort").checked = false;
h.$("settings-gate").emit("click");
assert.equal(h.$("settings-comfort").checked, true, "reopening syncs the in-page preference");
h.context.entered = true; h.context.music.startPrimary();
assert.equal(h.audio.playing, false, "sound-off before entry stays silent");
h.$("settings-sound").checked = true; h.$("settings-sound").emit("change");
assert.equal(h.audio.playing, true, "explicit in-game toggle starts audio");
h.$("settings-volume").value = "0"; h.$("settings-volume").emit("input");
assert.equal(h.$("audio-toggle").textContent, "♪ 音量0");
h.context.music.cycle();
assert.equal(h.$("settings-sound").checked, false, "footer toggle synchronizes settings");
h.context.music.cycle();
h.document.hidden = true; h.document.emit("visibilitychange");
assert.equal(h.$("settings-sound").checked, false);
const callsAfterHidden = h.calls.length;
h.$("settings-volume").value = "50"; h.$("settings-volume").emit("input");
assert.equal(h.calls.length, callsAfterHidden, "volume changes never undo visibility suspension");
assert.equal(h.$("audio-toggle").textContent, "♪ 再開");

const reduced = harness(true);
reduced.$("settings-gate").emit("click");
assert.equal(reduced.$("settings-reading").disabled, true, "OS reduced motion cannot be overridden by the text setting");
assert.equal(reduced.$("settings-circuit").disabled, true);
assert.equal(reduced.$("settings-circuit").checked, false);
assert.equal(reduced.$("settings-reading").value, "full");
reduced.$("settings-comfort").checked = true; reduced.$("settings-comfort").emit("change");
assert.equal(reduced.$("settings-reading").disabled, true, "reading focus cannot override OS reduced motion");
assert.equal(harness().context.Preferences.readingComfort, false, "a new session restores the original presentation");
const refresh = harness();
refresh.$("settings-refresh").emit("click");
assert.deepEqual(refresh.calls, ["reload"], "explicit refresh reloads without erasing memory or starting audio");
// Exercise the real blind-pair and settings flows independently of the
// oscillator tests. A late callback from an interrupted clip is not a vote.
const listen = source.match(/  function setupListening\(\) \{[\s\S]*?\n  \}/)?.[0];
assert.ok(listen);
for(const side of [0,1]){
  const { $, context, audio, document }=harness();
  const clips=[];
  const starts=[];
  context.Preferences.canWalk=true;
  context.DepthWalk={startWalk:mode=>starts.push(mode)};
  Object.assign(context.window,{
    crypto:{getRandomValues:() => [side]}, setTimeout(){}, clearTimeout(){}
  });
  context.window.location.hash="#listen";
  context.Inlet={phrase:()=>[{at:0},{at:.56}]};
  Object.assign(audio,{
    available:true, sampleGaps:()=>[64,14,-78], stopSample(){},
    playSample(notes,variable,end){clips.push({variable,end});return true;}
  });
  vm.runInContext(listen+"\nsetupListening();",context);
  const a=$("listen-a"), b=$("listen-b"), reveal=$("listen-reveal");
  assert.ok($("listening").open && reveal.disabled && !clips.length);
  assert.ok(a.small.hidden && b.small.hidden && $("listen-answer").hidden);
  const choices=[$("listen-walk-a"),$("listen-walk-b")];
  assert.ok($("listen-walk").hidden && choices.every(b=>b.disabled && !b.textContent));
  a.click();
  document.hidden=true;document.emit("visibilitychange");document.hidden=false;
  clips[0].end(true);b.click();clips[0].end(true);clips[1].end(true);
  assert.equal(reveal.disabled,true,"the hidden clip did not count");
  a.click();clips[2].end(true);
  assert.deepEqual(clips.map(c=>c.variable),[side===0,side===1,side===0]);
  assert.ok(!reveal.disabled && a.small.hidden && b.small.hidden);
  reveal.click();
  assert.equal([a,b][side].small.textContent,"ハエの回路");
  assert.equal([a,b][1-side].small.textContent,"固定");
  assert.ok(!$("listen-walk").hidden && choices.every(b=>!b.disabled));
  assert.ok(choices[side].textContent.includes("ゆらぎ"));
  assert.ok(choices[1-side].textContent.includes("固定"));
  reveal.click();
  assert.ok(reveal.disabled && a.small.hidden && b.small.hidden && $("listen-answer").hidden);
  $("listen-close").click();
  audio.volume=0;
  // E90: the comparison is opened from the settings. One dialog gives way to the other, and closing lands on the opener.
  $("settings-gate").click();$("listen-gate").click();
  assert.ok($("listening").open && !$("settings-dialog").open);
  $("settings-gate").focused=false;$("listen-close").click();
  assert.ok($("settings-gate").focused);
  $("listen-gate").click();
  assert.ok(a.disabled && b.disabled && !$("listen-settings").hidden);
  $("listen-settings").click();
  $("settings-volume").value="40";$("settings-volume").emit("input");
  $("settings-dialog").close();
  assert.ok($("listening").open && !a.disabled && !b.disabled);
  assert.equal(clips.length,3,"returning from settings is silent");
  $("listen-close").click();
  $("settings-gate").click();$("settings-dialog").close();
  assert.ok(!$("listening").open,"only return from settings once");
  $("listen-gate").click();
  a.click(); clips.at(-1).end(true);
  b.click(); clips.at(-1).end(true);
  reveal.click();
  a.click(); choices[0].click();
  assert.deepEqual(starts,[],"wait until playback stops");
  clips.at(-1).end(true);
  choices[0].click(); choices[1].click();
  assert.ok(!$("listening").open);
  assert.deepEqual(starts,[side===0?"fly":"fixed"]);
  context.entered=true;$("settings-gate").click();
  assert.ok($("listen-gate").hidden,"a night under way is not left for a comparison");
  $("listen-gate").click();assert.ok(!$("listening").open);
}
// E90: what the stylesheet promises to people who read in other ways: forced colours, the easy reading, an English cover
// that has not got its words yet, and the marks on the walk, which answer a tap.
{
  const sheet = readFileSync(new URL("../slice.css", import.meta.url), "utf8").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, "");
  const forced = sheet.match(/@media \(forced-colors:active\) \{\n[\s\S]*?\n\}/)[0];
  const says = (css, selector) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, names]) => names.split(/,(?![^(]*\))/).some((name) => name.trim() === selector)).map(([, , rules]) => rules).join(";").replace(/\s+/g, "");
  for (const [css, rule, ...selectors] of [
    [forced, "box-shadow:none!important", ".hz-choice", ".hz-choice *"],
    [forced, "background:ButtonFace!important", "#hollow-recall", "#inlet > header > button", '#inlet-sea > button[id^="isle"]', "#stroll-inlet > span", "#stroll-board", ".hz-knot-open", "#stroll-chimes svg"],
    [forced, "border:1pxsolidButtonText!important", ":is(#path-sound,#path-close,#path-back,#path-hear)"],
    [forced, "forced-color-adjust:none", '#passage[data-mode="station"] #path-frame::before', '#passage[data-mode="station"] #path-frame::after'],
    [sheet, "transform:none", "body.reading-comfort #hollow-line[data-who]", "body.reading-comfort .hz-line.foreign::after"],
    [sheet, "visibility:hidden", 'html:lang(en) .hz-gate[aria-busy="true"] :is(.hz-gate-sub,#gate-enter,.hz-gate-settings)'],
    [sheet, "pointer-events:auto", "#hollow-ways"],
    [sheet, "grid-row:3", ".hz-choice > .fx.noted"]
  ]) for (const selector of selectors) assert.ok(says(css, selector).includes(rule), `${selector} { ${rule} }`);
}
console.log("reading-settings smoke PASS (reading focus, bounds, modal focus, silent blind pairs, volume/mute sync, reduced motion)");
