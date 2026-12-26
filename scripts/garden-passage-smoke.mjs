// Run the shipped passage against the same minimal controls as the static shell.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
const js = read("slice.js"), html = read("index.html");
const en = JSON.parse(read("locales/en.json")).strings;
const passage = js.match(/  const Music = \(\(\) => \{[\s\S]*?  const Passage = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)[0];
const pitches = [174, 285, 396, 417, 528, 639, 741, 852, 963];
const assets = new Set();

function element() {
  return {
    children: [], dataset: {}, style: {},
    get firstElementChild() { return this.children[0]; },
    setAttribute(k, v) { this[k] = v; }, getAttribute(k) { return this[k]; },
    appendChild(child) { this.children.push(child); }, replaceChildren() { this.children = []; },
    querySelector() { return this.children.find(c => c["aria-current"] === "true"); },
    showModal() { this.open = true; }, close() { this.open = false; },
    addEventListener(name, fn) { (this.on ||= {})[name] = fn; }, removeEventListener() {},
    append() {}, focus() {}, click() { if (!this.disabled) (this.onclick || this.on.click)(); }
  };
}
function harness(old = false, missingCanvas = false, canWalk = false, bridge = false) {
  const dom = new Map([...html.matchAll(/ id="([\w-]+)"/g)].map(([, id]) => [id, element()]));
  const $ = id => dom.get(id);
  for (const [, view] of html.matchAll(/data-view="([\w-]+)"/g)) {
    $("path-views").appendChild({ ...element(), dataset: { view }, textContent: view });
  }
  if (old) dom.delete("path-views");
  if (missingCanvas) $("stroll-scene").getContext = () => null;
  if (bridge) { $("stroll-scene").getContext = () => ({}); $("stroll-pad").appendChild(element()); }
  const notes = [], songs = [], state = {}, Audio = {
    forestSong(hz, song) { assert.ok(pitches.includes(hz)); songs.push(song); }, stopForest() {},
    on: false, playing: false, volume: 1, setGarden() {},
    start() { this.on = this.playing = true; }, toggle() { this.playing = !this.playing; },
    dispose() { this.on = this.playing = false; }, chime(hz) { notes.push(hz); }
  };
  let time = 0, dives = 0, walks = 0;
  const context = {
    $, state, Audio, Preferences: { sound: true, canWalk }, REDUCED: true, REDUCED_UNLOCK_MS: 300, entered: false,
    DepthWalk: { begin() { walks++; } },
    Path2D: class {}, // koi marks in the raster-free pond test
    window: { ...element(), AudioContext: true, matchMedia: () => ({}), dispatchEvent(e) { this.on[e.type](e); } },
    KeyboardEvent: class { constructor(type, init) { Object.assign(this, init, { type }); } preventDefault() {} }, document: { ...element(), createElement: element },
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    performance: { now: () => time }, tr(s) { assert.ok(en[s], "missing translation: " + s); return s; },
    enter() { dives++; }, confirmThen() { dives++; }, descendAgain() {}
  };
  const { walk, Forest, GardenPath, Inlet } = vm.runInNewContext(passage + "\n({ walk: Passage, Forest, GardenPath, Inlet })", context);
  if (bridge) context.paintGarden = () => () => {}; // the painter has its own test below
  const click = control => {
    const button = typeof control === "string" ? $("path-" + control) : control;
    assert.ok(!button.hidden && !button.disabled);
    time += 350;
    button.onclick();
    assets.add($("path-art").src);
  };
  const goBack = () => { time += 350; $("passage").on.cancel({ cancelable: true, preventDefault() {} }); };
  return { $, click, goBack, walk, Forest, GardenPath, Inlet, Audio, state, notes, songs,
    get dives() { return dives; }, get walks() { return walks; } };
}

assert.equal(harness(true).walk, null, "a legacy title must still load");
// Both routes leave the very same waterline with exactly the same gift.
for (const route of ["go","read"]) {
  const h = harness(false,false,true);
  h.walk.open();
  for (let i=0;i<6;i++) {
    assert.ok(h.$("path-read").hidden);
    h.click("go");
  }
  assert.equal(h.$("path-go").textContent, "地下を歩く");
  assert.equal(h.$("path-read").hidden, false);
  h.click("map");
  assert.equal(h.$("path-read").hidden, true);
  h.click("map");
  h.click(route);
  assert.equal(h.dives, 1);
  assert.equal(h.walks, Number(route==="go"));
  assert.equal(h.state.fromGarden.hz, 396);
}
// E90: every ending comes home to the pond. Its page on the homeward path lies one step behind,
// and opens at once where there is nothing to paint the pond on.
for (let n=0;n<=3;n++) for (const canvas of [true,false]) {
  const h = harness(false,!canvas,true,canvas), {$}=h;
  if(n) h.state[n===3?"whale":"ripples"]={hz:528,stones:Array.from({length:n},(_,tree)=>({tree}))};
  h.walk.open({attuned:true});
  if(canvas) {
    assert.deepEqual([$("passage").dataset.mode,$("stroll-place").textContent,$("stroll-exit").textContent],["stroll","水鏡","帰り道へ"]);
    $("stroll-exit").click();
    assert.equal($("path-wander").textContent,"石橋の池へ");
  }
  assert.deepEqual([$("passage").dataset.mode,$("passage").dataset.step],["walk","9"]);
  assert.equal($("path-wander").hidden,!canvas);
  assert.equal($("path-keepsake").textContent.includes("鯨"),canvas && n===3,"only a pond that can be seen is spoken of");
  h.click("back");
  assert.equal(h.dives, 1);
  assert.equal(h.walks, 1);
}
// E90: the phone's Back button is Escape: one step back, never straight out of the garden.
for (const [way,steps] of [
  [[],["水鏡","石橋","walk 8"]],
  [["stroll-water"],["walk 6","水鏡","石橋","walk 8"]],
  [["stroll-exit","path-map",1],["visit","map","walk 8"]],
  [["stroll-exit","path-station","path-ride"],["forest","station","walk 8"]]
]) {
  const h = harness(false,false,true,true), {walk,$,state,click}=h, dialog=$("passage");
  state.activeTrunk="other";
  walk.open({attuned:false});
  for (const id of way) {
    const button = $(id) || $("path-grid").children[id];
    button.onclick ? click(button) : button.click();
  }
  const seen=[];
  while (dialog.open && seen.length<9) {
    const {mode,step}=dialog.dataset;
    seen.push(mode==="stroll" ? $("stroll-place").textContent : mode==="walk" ? "walk "+step : mode);
    h.goBack();
  }
  assert.deepEqual(seen,steps);
  assert.equal(h.dives+h.walks,0,"going back never starts a night");
}
// A visit borrows the garden controls, even with the drawing surface lost.
// Closing, using the cove and crossing the path all resume exactly once.
for(const exit of ["close","inlet","cross"]) {
  const h=harness(false,true,true), {walk,state,$,click}=h;
  const tide=h.Inlet.empty(), song={hz:528,stones:[{tree:2}]};
  Object.assign(state,{id:"B_soma",steps:6,returnPaths:2,inlet:tide,ripples:song});
  let resumed=0;
  assert.ok(walk.canVisit());
  walk.open(null,()=>resumed++);
  assert.ok(!walk.canVisit());
  assert.equal($("path-close").textContent,"地下に戻る");
  if(exit==="inlet"){
    click("inlet");
    for(const i of [2,1,0])click($("isle-"+i));
    assert.equal(tide.seeds.length,0);
    assert.equal($("inlet-dive").textContent,"地下に戻る");
    click($("inlet-dive"));
    assert.deepEqual(Array.from(state.inlet.seeds),[2,1,0]);
  } else if(exit==="cross"){
    click("map");click($("path-grid").children[1]);
    assert.equal($("path-go").textContent,"帰り道に残す");
    click("go");
    for(let i=0;i<6;i++)click("go");
    assert.equal($("path-go").textContent,"地下に戻る");
    assert.ok($("path-read").hidden);
    click("go");
    assert.equal(state.garden.hz,285);
  } else click("close");
  $("path-close").onclick();
  assert.equal(resumed,1);
  assert.equal(h.dives+h.walks,0);
  assert.equal(state.ripples,song);
  assert.deepEqual([state.id,state.steps,state.returnPaths],["B_soma",6,2]);
}
// E90: the station lies beyond the far bank. Cross with the real stroll; the
// window, the train, the forest and Escape all lead back to that same bank.
for (const way of ["go","back","ride","escape"]) {
  const h = harness(false,false,false,true), {walk,$,click}=h;
  const follow=$("stroll-follow"), water=$("stroll-water"), place=$("stroll-place"), mode=()=>$("passage").dataset.mode;
  walk.open();
  for (const label of ["Aidaと石橋へ","奥岸へ渡る"]) {
    assert.equal(follow.textContent,label);
    follow.click();
  }
  assert.deepEqual([place.textContent,water.textContent,water.hidden],["奥岸","星の停まる駅へ",false]);
  water.click();
  assert.equal(mode(),"station");
  assert.equal($("path-progress").textContent,"","no garden is carried on the platform");
  if (way==="escape") h.goBack();
  else {
    click(way);
    if (way==="ride") for (const next of ["go","go"]) {
      for (const i of [2,0,1]) click($("tree-"+i));
      click(next);
      if ($("passage").dataset.step==="plan") click("back");
    }
    assert.equal($("path-go").textContent,way==="ride" ? "帰りの列車に乗る" : "奥岸に戻る");
    click("go");
  }
  assert.deepEqual([mode(),place.textContent,follow.textContent],["stroll","奥岸","橋へ戻る"],way);
  assert.ok(water.hidden,"having come from the station, the bridge is next");
  assert.equal($("stroll-help").textContent==="池の底で、街の灯りがともった。橋から、のぞいてみて。",way!=="ride","the forest's gift is told on the bank, or what the three stones lit");
  follow.click();
  assert.equal(place.textContent,"石橋");
  if (way==="go") {
    water.click();assert.equal(place.textContent,"水鏡");
    h.goBack();
    assert.deepEqual([place.textContent,$("stroll-help").textContent],["石橋","石を踏むか、印に触れて鳴らす"],"one look, and it is no news any more");
  }
  $("stroll-exit").click();
  assert.deepEqual([mode(),$("passage").dataset.step,h.dives],["walk","0",0]);
}
// E90: whoever has walked in the city needs no telling that its lights are on.
{
  const h = harness(false,false,true,true), {walk,$}=h, follow=$("stroll-follow"), help=$("stroll-help"), heard=[];
  h.state.activeTrunk="other";
  walk.open({attuned:false});h.goBack();
  assert.equal($("stroll-place").textContent,"石橋");
  for (const bank of ["州浜","奥岸"]) for (let i=0;i<6 && $("stroll-place").textContent!==bank;i++) { follow.click();heard.push(help.textContent); }   // over all three stones
  assert.equal($("stroll-place").textContent,"奥岸");
  $("stroll-water").click();assert.equal($("passage").dataset.mode,"station");
  h.goBack();heard.push(help.textContent);   // rebuilt on the way back, with no note still ringing
  assert.ok(heard.every(t=>t && !t.includes("街の灯りがともった")),heard.join(" / "));
}
const lines = new Set(), replies = new Set();
for (const [i, pitch] of pitches.entries()) {
  const h = harness(), { $, click, walk, state, notes } = h;
  walk.open();
  assert.equal(notes.at(-1), 396);
  click("map");
  assert.equal($("path-grid").children.length, 9);
  click($("path-grid").children[i]);
  assert.equal(notes.at(-1), pitch);
  if (pitch === 528) {
    for (const view of $("path-views").children) click(view);
    for (const choice of ["go", "back"]) {
      click("station");
      click(choice);
      assert.equal(notes.at(-1), choice === "go" ? 528 : 852);
      click("go");
      assert.ok($("path-art").src.endsWith("528-far_shore.webp"));
      assert.equal(h.dives, 0);
    }
  }
  click("go");
  click("map");
  click($("path-grid").children[(i + 1) % 9]);
  click("back"); click("map"); click("hear");
  assert.equal(notes.at(-1), pitch, "previewing another garden must not replace the carried note");
  for (let j = 0; j < 6; j++) click("go");
  assert.equal(notes.at(-1), pitch);
  assert.equal(h.dives, 0);
  click("go");
  assert.equal(h.dives, 1);
  state.garden = state.fromGarden;
  assert.equal(state.garden.hz, pitch);
  assert.ok(en[state.garden.echo]);
  assert.ok(en[state.garden.reply]);
  replies.add(state.garden.reply);
  state.waiting = { covered: i % 2 === 0 };
  walk.open({ attuned: i === 8 });
  assert.equal(notes.at(-1), pitch);
  assert.equal($("passage").dataset.step, i === 8 ? "9" : i % 2 ? "8" : "7");
  lines.add($("path-keepsake").textContent);
  click("map"); click($("path-grid").children[(i + 1) % 9]); click("go");
  assert.equal($("path-keepsake").textContent, state.garden.homecoming, "the return line belongs to the last descent");
  click("close");
  assert.equal(h.dives, 1);
}
assert.equal(lines.size, 9);
assert.equal(replies.size, 9);
{
  const { walk, state, Audio, $, click } = harness();
  state.activeTrunk = "other";
  walk.open({ attuned: false });
  assert.ok($("path-keepsake").hidden);
  Audio.playing = false;
  Audio.onChange();
  assert.equal($("path-sound").textContent, "音を再開");
  assert.ok($("path-hear").disabled);
  click("sound");
  assert.ok(Audio.playing && !$("path-hear").disabled);
  click("station"); click("back"); click("go");
  assert.equal($("passage").dataset.step, "8");
  assert.deepEqual(state, { activeTrunk: "other" });
}

const optional = vm.runInNewContext(read("sw.js").split('self.addEventListener("install"')[0] + "\nOPTIONAL_PRECACHE_URLS");
assert.equal(assets.size, 18);
assert.deepEqual(new Set(optional.filter(url => url.startsWith("assets/gardens/"))), assets);
for (const file of assets) assert.equal(readFileSync(file).toString("ascii", 8, 12), "WEBP", file);
console.log("garden passage smoke PASS (9 notes and returns, station, retry, legacy shell, 18 offline pictures)");

// Every three-note phrase is playable. All water has a destination, including wraparound.
// The child's fourth beat is a reply, not a free drop.
const phrases = Array.from({ length: 27 }, (_, n) => [Math.floor(n / 9), Math.floor(n / 3) % 3, n % 3]);
const { arrange } = harness().Forest;
const outcomes = new Set();
for (const first of phrases) for (const rain of phrases) for (const work of ["canal", "teach"]) {
  const { levels, blooms, duet, ending } = arrange(first, work, rain);
  const other = work === "teach" ? first : rain.map(i => (i + 1) % 3);
  const drops = first.concat(rain, other);
  assert.deepEqual(Array.from(levels), [0, 1, 2].map(i => drops.filter(n => n === i).length));
  assert.equal(blooms, levels.filter(n => n >= 3).length);
  outcomes.add(work + "/" + blooms);
  assert.deepEqual(Array.from(duet, n => n.tree), rain.flatMap((n, i) => [n, other[i]]));
  assert.equal(ending.length, work === "teach" ? 7 : 6);
  assert.ok(ending.every((n, i) => !i || n.at > ending[i - 1].at));
  if (work === "teach") {
    assert.equal(ending[6].voice, "child");
    assert.equal(levels[ending[6].tree], Math.min(...levels));
  }
}
assert.equal(outcomes.size, 6);
for (const teach of [true, false]) {
  const h = harness(), { walk, $, click, songs, state } = h;
  walk.open(); click("station"); click("ride");
  assert.ok($("path-go").disabled);
  const water = i => click($("tree-" + i));
  water(1); click("back"); assert.ok($("path-back").disabled);
  [0, 1, 2].forEach(water); click("go");
  assert.equal($("passage").dataset.step, "plan");
  click(teach ? "back" : "go");
  [2, 0, 1].forEach(water); click("go");
  assert.equal($("passage").dataset.step, "dawn");
  assert.match($("forest-hint").textContent, /3 \/ 3/);
  const final = songs.at(-1);
  assert.equal(final.length, teach ? 7 : 6);
  click("ride"); assert.deepEqual(songs.at(-1), final, "changing the view preserves the score");
  click("back"); click(teach ? "go" : "back");
  [0, 0, 0].forEach(water); click("go");
  assert.notDeepEqual(songs.at(-1), final);
  click("go");
  assert.equal($("passage").dataset.step, "0");
  assert.ok($("forest").hidden);
  assert.equal(h.dives, 0);
  assert.deepEqual(state, {});
  for (let i = 0; i < 5; i++) click("go");
  assert.equal($("path-reflection").hidden, false);
  click("go"); click("go");
  assert.equal(state.fromForest.work, teach ? "canal" : "teach");
  assert.equal(h.dives, 1);
}
{
  const h = harness(), { walk, $, click, state } = h;
  state.activeTrunk = "other";
  walk.open({ attuned: true }); click("station"); click("back"); click("ride");
  click($("tree-1")); click("map"); click("go"); click("close");
  assert.deepEqual(state, { activeTrunk: "other" }, "cancel the train without starting a new cycle");
  assert.equal(h.dives, 0);
}
console.log("forest smoke PASS (1,458 scores, two arrangements, fourth beat, rewind, reflection, cancel)");

{
  const h = harness(false, true);
  h.walk.open();
  assert(h.$("path-wander").disabled, "the first tap already tried the canvas");
  assert(h.$("path-wander").hidden, "do not advertise an unavailable walk");
  assert(h.$("stroll").hidden);
  assert.equal(h.$("passage").dataset.step, "0");
  assert.deepEqual(h.notes, [396], "only the bamboo chime sounds on fallback");
  h.click("go");
  assert.equal(h.$("passage").dataset.step, "1", "the illustrated path still works without a canvas");
  assert.deepEqual(h.state, {});
}
{
  // The canvas may be lost later, too. Then the page behind the pond is all there is.
  const {walk, $, state, click} = harness(false,false,true,true);
  state.waiting = {covered:true};
  walk.open({attuned:false});
  $("stroll-exit").click();
  assert.equal($("path-wander").textContent,"石橋の池へ");
  $("stroll-scene").getContext = () => null;
  click("wander");
  assert.ok($("path-wander").disabled && $("path-wander").hidden);
  assert.equal($("path-touch").hidden,false);
  assert.equal(state.waiting.lantern,undefined);
  click("go");
  assert.equal($("passage").dataset.step,"0");
}
{
  const { move, guide, target, height, place, atPier, span, middle, home, end, koi } = harness().GardenPath;
  assert(!atPier({ z:home, yaw:0 }));
  assert(!atPier({ z:middle, yaw:Math.PI }));
  assert(!atPier({ z:home, yaw:Math.PI, peek:true }));
  const p = { x: 3, z: -.1, yaw: 0, tilt: 0 };
  move(p, 0, .2);
  assert.equal(p.z, 0, "water blocks walking");
  move(p, -3, 0);
  move(p, 0, .2);
  move(p, 2, 0);
  assert(p.x < 1 && p.z > 0, "stay within the sides of the bridge");
  assert(height(middle) > height(0) && Math.abs(height(0) - height(span)) < 1e-6);
  for (const x of [-4.2, 0, 4.2]) {
    for (const z of [-5, 0, span, 13]) {
      const camera = { x, z, yaw: 3.8, tilt: -.23 };
      const stops = z >= span ? [middle,home,middle,end] : [middle,end,middle,home];
      for (const stop of stops) {
        assert.equal(target(camera), stop);
        const returning = stop < camera.z;
        let done = false;
        for (let i = 0; i < 380 && !done; i++) {
          done = guide(camera, stop, .05);
          if (camera.z > 0 && camera.z < span) assert(Math.abs(camera.x) <= .97);
        }
        assert(done && camera.z === stop && camera.x === 0);
        assert.equal(camera.yaw, returning ? Math.PI : 0);
        assert.equal(atPier(camera), stop===home);
        assert(en[place(stop)]);
      }
    }
  }
  assert.deepEqual([0,1,2].map(i => koi(i,0).hz), [528,417,639]);
  const chimes=html.match(/id="stroll-chimes"[\s\S]*?<\/div>/)[0];
  assert.equal((chimes.match(/<button type="button">/g) || []).length,3);
  for (const key of ["石を鳴らす","石を踏むか、印に触れて鳴らす","橋を戻ると、石は逆の順に鳴る。","池の底で、街の灯りがともった。橋から、のぞいてみて。",
    "州浜へ戻る","小舟で入江へ。島に触れると、橋の音が変わる。","音声なし"]) assert(en[key]);
  for (const id of ["path-wander", "stroll-exit"]) {
    const name = html.match(new RegExp('id="' + id + '"[^>]*>([^<]+)'))[1];
    assert(en[name]);
  }
}
const { GardenPath, Inlet } = harness();
// Exercise the actual painter without a rasterizer. At rest the second frame
// must keep its moving targets without retracing the whole bridge.
{
  let lines=0, images=0;
  const skip=()=>{}, gradient=()=>({addColorStop:skip});
  function canvas() {
    const image={width:390,height:844,getContext:()=>ctx};
    const ctx={canvas:image,createLinearGradient:gradient,createRadialGradient:gradient,
      lineTo(){lines++;},moveTo:skip,arc:skip,ellipse:skip,rect:skip,clip:skip,drawImage(){images++;},
      beginPath:skip,closePath:skip,fill:skip,stroke:skip,fillRect:skip,clearRect:skip,
      translate:skip,rotate:skip,scale:skip,save:skip,restore:skip,bezierCurveTo:skip,quadraticCurveTo:skip};
    return image;
  }
  const source=js.slice(js.indexOf("  function paperBoat("),js.indexOf("  function stroll528("));
  const brush=js.match(/  function lakeBrush\(context\) \{[\s\S]*?\n  \}/)[0];
  const paintGarden=vm.runInNewContext(source+"\n"+brush+"\npaintGarden",
    {GardenPath,Inlet,document:{createElement:canvas}});
  // E90: the city under the pond is there from the first look, and each stone that has rung lights one third of it.
  // Someone who has walked down there sees every window lit.
  {
    const lamps=(tide,w,h)=>{
      const panes=[], glass=canvas(), town=()=>{
        const image=canvas(), c=image.getContext(), at={};
        c.fillRect=(x,y,a,b)=>{ if(c.fillStyle==="#ffeab4" && c.globalAlpha===1)panes.push(x/image.width); };
        return image;
      };
      const look=vm.runInNewContext(source+"\n"+brush+"\npaintGarden",{GardenPath,Inlet,document:{createElement:town}});
      Object.assign(glass,{width:w,height:h});
      const p={x:0,z:GardenPath.middle,yaw:0,tilt:0,stones:Inlet.bridge(tide,null).stones,tune:"",inlays:[],carried:[],peek:true};
      look(glass,glass.getContext(),tide)(p,1,null,GardenPath.dock(w,h));
      return [0,1,2].map(i=>panes.filter(x=>x>=i/3 && x<(i+1)/3).length>4);
    };
    for(const [w,h] of [[390,844],[1280,800],[568,320]]) {
      for(let city=0;city<8;city++)
        assert.deepEqual(lamps({...Inlet.empty(),city},w,h),[0,1,2].map(i=>!!(city & 1<<i)),`city ${city} at ${w}`);
      assert.deepEqual(lamps({...Inlet.empty(),been:true},w,h),[true,true,true]);
    }
    // Only the stone that rang lights its part, and only a visit that came from below begins with all of it.
    const shown=(quiet,steps,been=false)=>{
      const tide={...Inlet.empty(),been}, p={z:-1};
      return vm.runInNewContext([
        "(steps)=>{ let strike=null,until,woke,said; const ring=()=>{}, help={set textContent(t){said=t;},get textContent(){return said;}}, write=(el,t)=>{el.textContent=t;};",
        "  const label={}, place=()=>'', span=9, gift=null, song=null, echo=null, ripples=null, sentAt=null, sung=false, fish=null, stop=null, pier=false, bank=false, touchedFish=false, hint='手引き';",
        js.match(/    function soundStones\([\s\S]*?\n    \}/)[0],
        "  const showBeat=()=>{ if(p.peek)strike=null; return strike ? '音'+strike.hits[0].tree : ''; }, status=()=>{", js.match(/      const note=showBeat\(\);[\s\S]*?stop \|\| p\.z>=0 \? "[^"]*" : hint\);/)[0], "  };",
        "  return steps.map(([z,i,fades])=>{ p.z=z; p.peek=z===5; if(i!==undefined)soundStones([{i,tree:i}]); if(fades)strike=null; status(); return said.startsWith('池の底で') ? '灯':said; }); }"
      ].join("\n"),{tide,p,Inlet,quiet,time:0,REST:60,performance:{now:()=>0},state:{waiting:null},GardenPath:{fish:[]}})(steps);
    };
    // On a still screen the name of a note stays for good. On the bridge it makes room for the news; on the bank there is none yet.
    assert.deepEqual([...shown(true,[[-1,0],[-1,1],[-1,2],[2],[2,1],[5],[2,1]])],["音0","音1","音2","灯","灯","鯉に触れると、一匹ずつ違う音","音1"]);
    assert.deepEqual([...shown(true,[[2,0],[2,1],[2,2]])],["音0","音1","灯"]);
    assert.deepEqual([...shown(false,[[2,0],[2,1],[2,2],[2,undefined,true]])],["音0","音1","音2","灯"],"where names fade, each has its moment");
    assert.deepEqual([...shown(true,[[2,0],[2,1],[2,2]],true)],["音0","音1","音2"],"someone who came from below is told nothing");
    assert.match(js,/ returning = edge \|\| outing;[\s\S]{0,400}\n      if \(returning\) tide\.been = true;/);
  }
  const screen=canvas(),tide=Inlet.empty(),paint=paintGarden(screen,screen.getContext(),tide);
  const p={x:0,z:GardenPath.home,yaw:0,tilt:0,stones:Inlet.bridge(tide,null).stones,
    tune:"first",inlays:[],carried:[]};
  let time=0;
  function frame(changes={}) {
    lines=images=0;
    paint(Object.assign(p,changes),time+=.1,null,GardenPath.dock(screen.width,screen.height));
    return lines;
  }
  const start=frame(), hand=p.hit.y, marks=p.inlays.slice(), firstPass=images;
  assert.ok(marks.length);
  assert.ok(frame()<start/2);
  assert.ok(images<firstPass/2,"a still view reuses the reflections as well as the bridge");
  assert.notEqual(p.hit.y,hand);
  assert.deepEqual(p.inlays,marks);
  const center=p.hit.x;
  frame({x:.5});
  assert.ok(p.hit.x<center,"a sideways step invalidates the reflected view");
  frame({x:0});
  assert.equal(p.hit.x,center);
  frame({moving:true,z:4.5});
  assert.ok(p.inlays.length && p.inlays.every(m=>m.stone.z>4.5));
  frame({moving:false});
  tide.seeds=[2,2,1];
  frame({tune:"second",stones:Inlet.bridge(tide,null).stones});
  assert.ok(p.inlays.length && p.inlays.every(m=>m.stone===p.stones[m.stone.i]));
  frame({peek:true});
  assert.equal(p.inlays.length,0);
  assert.equal(p.hit,null);
  const leaf=GardenPath.leaf(screen.width,screen.height);
  const visit={leaf:{...leaf,scale:leaf.size/screen.width},escort:1,to:"A",lag:.08};
  GardenPath.floatBoat(visit,.63);
  assert.equal(visit.glide,0);
  GardenPath.floatBoat(visit,1.2);
  assert.ok(Math.abs(visit.glide-.5)<1e-6);
  assert.equal(GardenPath.koi(0,time,visit).turn,0);
  assert.ok(GardenPath.koi(1,time,visit).turn>.99);
  frame({visit,carried:[1]});
  GardenPath.floatBoat(visit,2);
  assert.equal(visit.glide,1);
  frame();
  frame({peek:false,yaw:Math.PI});
  assert.ok(p.inlays.length && p.inlays.every(m=>m.stone.z<4.5));

  // The optional crossing painting follows one koi. Maps, quick exits and
  // the text-only path must never inherit a previous stroke.
  const wake=canvas(), pending=new Map(), poses=[];
  let serial=0;
  const fx={
    GardenPath, $:id=>id==="path-wake" ? wake:null, document:{hidden:false},
    step:6, selected:null, inspecting:false, walkHz:0, shore:null, inletOrigin:null,
    performance:{now:()=>0}, Preferences:{readingComfort:false}, REDUCED:false,
    requestAnimationFrame(fn){ pending.set(++serial,fn); return serial; },
    cancelAnimationFrame(id){ pending.delete(id); },
    paintKoi(c,i,x,y,a,size){ poses.push({i,x,y,size}); }
  };
  const stroke=js.match(/    let diveFrame=0;[\s\S]*?\n    \}/)[0];
  const back=js.match(/    function returnToShore\(\) \{[\s\S]*?\n    \}/)[0];
  const [paintCrossing,returnToShore]=vm.runInNewContext('"use strict";\n'+stroke+"\n"+back+"\n[crossingKoi,returnToShore]",fx);
  const advance=now=>{
    const [[id,fn]]=pending;
    pending.delete(id); fn(now);
  };
  paintCrossing(-1);
  assert.equal(wake.hidden,true);
  for(const i of [0,1,2]){
    paintCrossing(i);
    assert.equal(wake.hidden,false);
    assert.equal(poses.at(-1).i,i);
    const start=poses.at(-1);
    advance(620); advance(1400);
    assert.ok(poses.at(-1).size<start.size && poses.at(-1).y>start.y);
    assert.equal(pending.size,0);
  }
  paintCrossing(2); paintCrossing(-1);
  assert.ok(wake.hidden && !pending.size);
  for(const from of ["pond","inlet"]) {
    const original={from,step:2,walkHz:741,selected:{hz:741},inspecting:true};
    Object.assign(fx,{shore:original,enterStroll:skip,openInlet:skip,step:6,walkHz:0});
    paintCrossing(0); advance(120); returnToShore();
    assert.ok(wake.hidden && !pending.size,"returning to "+from+" stops the crossing immediately");
    assert.equal(fx.shore,null);
    for(const key of ["step","walkHz","selected","inspecting"]) assert.equal(fx[key],original[key]);
  }
  for(const [pref,key] of [[fx.Preferences,"readingComfort"],[fx,"REDUCED"]]) {
    pref[key]=true;
    const before=poses.length;
    paintCrossing(1);
    assert.ok(!wake.hidden && !pending.size && poses.length===before+1);
    pref[key]=false;
  }
  wake.getContext=()=>null;
  paintCrossing(0);
  assert.ok(wake.hidden && !pending.size);
}
console.log("528 stroll smoke PASS (banks, deck, guide, three koi, crossing, cached reflections, stone targets, canvas fallback)");

// The landing order is a musical phrase, including when several seeds share an island.
assert.deepEqual(Array.from(Inlet.bridge(Inlet.empty(),null).stones,s=>[s.tree,s.z,s.answer]),
  [[0,1.5,""],[1,4.5,""],[2,7.5,""]]);
{
  const { fish, current, dock } = GardenPath;
  for (const [w,h,layout] of [[480,320,"side"],[740,360,"side"],[420,420,"compact"],[320,568,"compact"],[390,844,"below"]]) {
    const berth = dock(w,h);
    const leaf=GardenPath.leaf(w,h);
    assert.ok(leaf.size>=44 && leaf.x*w+leaf.size/2<w);
    assert.ok(leaf.y*h+leaf.size/2<berth.y*h-24);
    assert.equal(berth.layout,layout);
    assert(berth.x > .71 || berth.y > .64);
  }
  assert.equal(Inlet.leader(Inlet.empty()), -1);
  for (const [i,koi] of fish.entries()) {
    assert(en[koi.name] && en[koi.guide] && en[koi.trace]);
    assert(html.includes('id="koi-' + i + '"'));
    const tide = { ...Inlet.empty(), koi: i };
    assert.equal(Inlet.leader(tide), i);
    const other = (i+1)%3;
    Inlet.land(tide, null, other);
    assert.equal(Inlet.leader(tide), -1);
    assert.deepEqual(Array.from(tide.seeds), [other]);
    tide.seeds.pop();
    assert.equal(Inlet.leader(tide), i);
    Object.assign(tide, { been:i===0, city:1<<i });
    const returned = Inlet.harvest(tide, { first:[other,i,i] });
    assert.deepEqual([returned.koi,returned.been,returned.city], [i,i===0,1<<i], "the forest puts out no light under the pond");
    assert.equal(Inlet.leader(returned), -1);
    assert.equal(returned.lights, 0);
  }
  for (const [x,y] of [[36,85],[11,15],[20,60]]) {
    const stream = current(20,60,x,y,-42);
    assert.deepEqual([stream(0).x,stream(0).y,stream(1).x,stream(1).y],[20,60,x,y]);
    for (const t of [0,.5,1]) assert(Number.isFinite(stream(t).angle));
  }
}
// Try every arrangement, including songs consisting entirely of one sound.
for(const seeds of phrases) {
  const stones=Inlet.bridge({...Inlet.empty(),seeds},null).stones;
  const before=JSON.stringify(stones);
  assert.equal(Inlet.koiGuide(null,stones,[]),-1);
  for(const koi of [-1,0,1,2]) {
    if(koi>=0) {
      assert.match(Inlet.koiLine(koi,stones,false),seeds.includes(koi) ? /音を探している/ : /光の糸/);
      assert.match(Inlet.koiLine(koi,null,true),/背に/);
      assert.doesNotMatch(Inlet.koiLine(koi,null,false),/音を探している|背に/);
    }
    for(const found of [[],[0],[1],[2],[0,1],[0,2],[2,1],[0,1,2]]) {
      const expected=found.some(i=>seeds[i]===koi) ? -1 : seeds.indexOf(koi);
      assert.equal(Inlet.koiGuide({koi},stones,found),expected);
    }
  }
  assert.equal(JSON.stringify(stones),before);
}
console.log("Koi guide smoke PASS (three guides, free choice, undo, return, current, all melodies)");
for (const seeds of phrases) {
  const tide = Inlet.empty();
  for (const tree of seeds) assert.equal(Inlet.land(tide, null, tree)[0].tree, tree);
  Inlet.land(tide, null, 2);
  assert.deepEqual(Array.from(tide.seeds), seeds, "a fourth tap only replays");
  assert.deepEqual(Array.from(Inlet.grow(tide, null)), Array.from(arrange(seeds, "", []).levels));
  for (const rain of phrases) for (const work of ["canal", "teach"]) {
    const { levels, ending } = arrange(seeds, work, rain);
    const gift = { levels, notes: ending, work };
    const returned = Inlet.harvest(tide, { first: seeds });
    const before = Array.from(levels);
    for (const i of [1,1,2,0]) {
      const echo = Inlet.land(returned, gift, i);
      assert.equal(echo[0].tree, i);
      assert.equal(echo[1]?.voice, ending.filter(n => n.tree === i && n.voice !== "rain").at(-1)?.voice);
    }
    assert.equal(returned.lights, 7);
    assert.deepEqual(Array.from(Inlet.grow(returned, gift)), before, "lights never add water");
    assert.equal(tide.lights, 0);
  }
}
// All six lighting orders, with two different partners. An island can
// lead the next round without replaying the forest or rewriting its tune.
for (const work of ["canal","teach"]) for (const order of phrases.filter(p => new Set(p).size === 3)) {
  const tide = Inlet.empty(), gift = { work, notes: [] };
  const [a,b,c] = order;
  for (const i of [a,a,b]) Inlet.land(tide, gift, i);
  assert.equal(Inlet.round(tide,gift), null);
  Inlet.land(tide,gift,c);
  const notes = Inlet.round(tide,gift);
  const { stones, cross } = Inlet.bridge(tide,gift);
  const keys = steps => Array.from(steps, s=>s.tree);
  assert.deepEqual(keys(stones),order);
  assert.deepEqual(Inlet.phrase(cross(-3.9,11.8)),notes);
  assert.deepEqual(keys(cross(11.8,-3.9)),[c,b,a]);
  assert.deepEqual(keys(cross(-3.9,4.5)),[a,b]);
  for (let n=0;n<6;n++) {
    assert.deepEqual(keys(cross(4.5,4.45)),[]);
    assert.deepEqual(keys(cross(4.45,4.55)),[]);
    assert.deepEqual(keys(cross(4.55,4.5)),[]);
  }
  assert.deepEqual(keys(cross(4.5,11.8)),[c]);
  assert.deepEqual(keys(cross(11.8,4.5)),[c,b]);
  assert.deepEqual(keys(cross(4.5,-3.9)),[a]);
  assert.deepEqual(keys(cross(-3.9,1.65)),[a]);
  assert.deepEqual(keys(cross(1.65,1.95)),[]);
  assert.deepEqual(keys(cross(1.95,1.35)),[a]);
  assert.equal(notes.length, 6);
  for (const [i,tree] of order.entries()) {
    const [call, answer] = notes.slice(2*i,2*i+2);
    assert.equal(call.tree, tree);
    assert.equal(answer.tree, tree);
    assert.equal(call.voice, "rain");
    assert.equal(answer.voice, work === "teach" ? "reply" : "water");
    assert.equal(call.at, i*.56);
    assert.equal(answer.at, (i+1)*.56);
  }
  const previous = tide.order;
  Inlet.land(tide,gift,b);
  assert.deepEqual(Array.from(tide.order), [b,a,c]);
  assert.deepEqual(keys(Inlet.bridge(tide,gift).stones),[b,a,c]);
  assert.deepEqual(Array.from(previous), order);
  assert.equal(tide.lights, 7);
  assert.equal(Inlet.harvest(tide, { first: [0,0,0] }).order.length, 0);
}
for (const seeds of phrases) {
  const tide = { ...Inlet.empty(), seeds:seeds.slice() };
  const bare = Inlet.bridge(tide,null);
  assert.deepEqual(Array.from(bare.stones,s=>s.tree),seeds);
  assert.equal(Inlet.phrase(bare.stones).length,3);
  const gift={work:"teach",notes:[]};
  Inlet.land(tide,gift,2);
  const {stones}=Inlet.bridge(tide,gift);
  assert.equal(new Set(stones.map(s=>s.tree)).size,3);
  assert.equal(stones[0].tree,2);
  assert.deepEqual(Array.from(Inlet.phrase(stones),n=>n.voice),["rain","reply","rain","rain"]);
  assert.deepEqual(tide.seeds,seeds);
}
console.log("Singing bridge PASS (seeds, lit order, both voices, crossings and return)");
assert.equal(Inlet.lilies(0).length, 0);
assert.deepEqual(Array.from(Inlet.lilies(3)), [4,3,5]);
assert.equal(new Set(Inlet.lilies(9999)).size, 9);
for (const teach of [false,true]) {
  // The same flow remains playable with no canvas or pointer events.
  const h = harness(), { $, click, state, songs } = h;
  const button = id => click($(id));
  h.walk.open();
  if (teach) { click("map"); click($("path-grid").children[3]); }
  click("inlet");
  assert.equal($("passage").dataset.mode, "inlet");
  button("isle-2"); button("inlet-undo");
  assert($("inlet-train").hidden);
  const marks = () => Array.from($("inlet-score").children, el => el.dataset.key).join("");
  assert.equal(marks(), "");
  for (const i of [2,1,0]) button("isle-"+i);
  assert.equal(marks(), "210");
  button("inlet-song"); const theme = songs.at(-1);
  assert.deepEqual(Array.from(theme, n => n.tree), [2,1,0]);
  button("inlet-train"); assert.deepEqual(songs.at(-1), theme);
  click("back"); click("map"); button("inlet-train");
  assert.deepEqual(songs.at(-1), theme, "cancelling a forest visit preserves the planted order");
  click("go"); click(teach ? "back" : "go");
  for (const i of [1,0,2]) button("tree-"+i);
  click("go"); const finale = songs.at(-1);
  click("go");
  assert.equal($("passage").dataset.mode, "inlet");
  assert.deepEqual(songs.at(-1), finale);
  assert($("inlet-undo").hidden);
  for (const i of [2,0,2,1]) button("isle-"+i);
  assert.equal(marks(), "201");
  assert.equal(songs.at(-1).length, 6);
  button("isle-1");
  assert.equal(marks(), "120");
  button("inlet-sound");
  const silent = songs.length;
  assert.equal($("inlet-song").textContent,"拍をたどる");
  for (const n of [1,2,3,4,1]) {
    button("inlet-song");
    assert.ok($("inlet-help").textContent.startsWith(n + " / 4"));
    if (n === 2) {
      assert.equal($("isle-1").dataset.beat, teach ? "reply" : "water");
      assert.equal($("isle-2").dataset.beat, "rain");
    }
  }
  assert.equal(songs.length, silent);
  button("inlet-sound");
  assert.equal(songs.at(-1).length, 6);
  assert.equal($("isle-1").dataset.beat,"");
  assert.deepEqual(state, {});
  button("inlet-dive");
  assert.equal($("path-back").textContent,"入江に戻る");
  click("back");
  assert.equal($("passage").dataset.mode,"inlet");
  assert.deepEqual(state,{},"stepping back at the waterline starts no descent");
  button("inlet-dive"); click("go");
  assert.equal(h.dives, 1);
  assert.equal(state.fromGarden.hz, 417);
  assert.equal(state.fromInlet.lights, 7);
  assert.equal(state.fromForest.work, teach ? "teach" : "canal");
  state.garden = state.fromGarden;
  state.inlet = state.fromInlet;
  state.forest = state.fromForest;
  h.walk.open({ attuned: false });
  assert.equal($("path-back").textContent, "灯を連れて沈む");
  click("inlet"); button("isle-0");
  assert.equal(marks(), "012");
  assert.deepEqual(Array.from(state.inlet.order), [1,2,0], "visiting does not rewrite the previous descent");
  button("inlet-exit"); click("back");
  assert.deepEqual(Array.from(state.fromInlet.order), [0,1,2]);
}
// An intentional choice on the map survives a detour through the cove,
// including the second approach after turning back at the waterline.
for (const returning of [false,true]) {
  const {walk,state,$,click}=harness();
  if (returning) state.waiting={covered:false};
  walk.open(returning ? {attuned:false} : null);
  click("map"); click($("path-grid").children[6]); click("go");
  click("inlet");
  for (const i of [2,0,1]) click($("isle-"+i));
  assert.equal($("inlet-dive").textContent,"選んだ音と沈む");
  click($("inlet-dive"));
  click("back"); click($("inlet-dive")); click("go");
  assert.equal(state.fromGarden.hz,741);
}
console.log("tidal cove smoke PASS (27 melodies, 1,458 returns, 12 rounds, silent steps, lilies, undo, cancel, dive)");
