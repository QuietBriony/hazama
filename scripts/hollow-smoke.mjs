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
  // At either side well, a walker must still see the other choice. Test
  // intermediary steps too, including the outer rim reached with the stick.
  const count=map.gates.length,outer=Math.abs(map.gates[0].x);
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,800]]) {
    const base=world.baseUnit(width,height,count);
    const margin=Math.min(54,width/2-outer*base);
    const opening=world.camera(width,base,outer,margin,0);
    assert.equal(opening.unit,base);
    assert.equal(opening.x,width/2);
    for(const x of [-10.28,-8.55,-6,-3,0,3,6,8.55,10.28]){
      const frame=world.camera(width,base,outer,margin,x);
      const player=frame.x+x*frame.unit;
      assert.ok(player>=20 && player<=width-20, map.id+" lost the traveller");
      for(const g of map.gates) {
        const px=frame.x+g.x*frame.unit;
        assert.ok(px>=margin-.01 && px<=width-margin+.01,map.id+" lost a gate");
      }
      if(count>1)assert.ok(frame.unit*(map.gates[1].x-map.gates[0].x)>=44,"overlapping tap targets");
    }
  }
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
assert.deepEqual(Object.keys(world.memoryNames).sort(),Object.keys(echoes).sort());
for(const names of [Object.values(world.memoryNames),Object.values(world.memoryNames).map(name=>en[name])]) {
  assert.ok(names.every(Boolean));
  assert.equal(new Set(names).size,names.length,"each fragment has its own short name");
}
// A frame can end a fraction of a step past a corner. The remaining
// distance is too small to move, but that is not a collision.
const guide = vm.runInNewContext([
  "(room,stops,player,frames) => {",
  extract(/    function advance\(x,y\) \{[\s\S]*?\n    \}/),
  extract(/    function follow\(distance\) \{[\s\S]*?\n    \}/),
  "  let done=false;",
  "  function still(){return true;}",
  "  function place(){}",
  "  function finishWalk(){done=true;}",
  "  for(const ms of frames) { if(done) break; follow(5.9*ms/1000); }",
  "  return done;",
  "}"
].join("\n"), { Hollow:world, Math });
function timedWalk(map,goal,deltas) {
  const p={x:map.spawn.x,y:map.spawn.y,stride:0};
  const path=route(map,p,goal);
  assert.ok(guide(map,path,p,deltas), "did not finish " + map.id);
  assert.ok(length(p,goal)<.006,"stopped at a turn " + map.id + " " + JSON.stringify([p.x,p.y]));
}
const shore=plan("B_soma",2,1);
// 1,466.5 ms to the first bend. The last fraction used to cancel the walk.
const cadence=Array.from({length:250},(_,i)=>i===87?16.5:(i+1)%3===0?16.6:16.7);
timedWalk(shore,shore.gates[0],cadence);
for(const id of Object.keys(nodes)) {
  const map=plan(id,nodes[id].choices.length);
  for(const ms of [1000/120,1000/60,1000/30,150]) {
    timedWalk(map,map.gates[0],Array(Math.ceil(6500/ms)).fill(ms));
  }
}
const start=plan("zero",2,1);
// A tied star gets its own line on crossing a sluice. The act of
// approaching a gate must not consume it or rewrite a later visit.
{
  const state={}, jaReplies=new Set(), enReplies=new Set();
  const knot=vm.runInNewContext(
    extract(/  const StarKnot = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/)+"\nStarKnot",
    {state,Hollow:world,tr:text=>text});
  const before=JSON.stringify(nodes);
  for(const id of memories) {
    assert.ok(en[world.memoryNames[id]] && knot.mark(id),id);
    for(const choice of nodes.A.choices) {
      state.stars={carried:id,tied:"A",seen:new Set(["A"])};
      assert.equal(knot.cross("zero_hold",nodes.zero_hold,{from:"zero"}),nodes.zero_hold);
      const cue=knot.cross("A",nodes.A,{from:"zero_hold"}).lines.at(-1);
      assert.equal(cue.knot,id);
      assert.ok(en[cue.t]?.includes("{star}"));
      assert.equal(cue.values.star,world.memoryNames[id]);
      assert.equal(state.stars.carried,id);
      state.activeTrunk=choice.trunk || (choice.kind==="surface" ? "soma" : "deep");
      const to=state.activeTrunk==="deep" ? "det_mirror" : choice.to;
      const arrival={from:"A",kind:choice.kind};
      const result=knot.cross(to,nodes[to],arrival), line=result.lines[0];
      assert.equal(line.knot,id);
      assert.equal(line.t,line.landing);
      assert.equal(result.choices,nodes[to].choices);
      assert.equal(result.lines[1],nodes[to].lines[0]);
      assert.ok(line.t && en[line.t],id+" / "+to);
      jaReplies.add(line.t);enReplies.add(en[line.t]);
      assert.equal(state.stars.carried,null);
      assert.equal(state.stars.tied,"A");
      assert.equal(knot.cross(to,nodes[to],arrival),nodes[to]);
    }
  }
  assert.equal(jaReplies.size,memories.size*nodes.A.choices.length);
  assert.equal(enReplies.size,jaReplies.size);
  assert.equal(JSON.stringify(nodes),before);
}
// In a short projection the label for Trace used to take a tap on the
// memory star. Check the entire hit box, including its invisible padding.
{
  const projection=[
    "({map,unit,rise,camX,camY,doors,overlays,dial})=>{",
    extract(/    function screen\(p\) \{ return \{x:camX[^\n]*/),
    extract(/    function gateSize\(\)[^\n]*/),
    extract(/    function pedestal\(\) \{[\s\S]*?\n    \}/),
    extract(/    function signHeight\([\s\S]*?\n    \}/),
    extract(/    function hit\(x,y\) \{[\s\S]*?\n    \}/),
    "return {screen,gateSize,pedestal,signHeight,hit};}"
  ];
  const project=vm.runInNewContext(projection.join("\n"),{Hollow:world,swimmer:null});
  for(const [width,height] of [[390,844],[1280,800],[844,390],[568,320],[480,320]]) {
    const play=height<550?width-54:width;
    for(const n of [3,4,5])for(const visit of [1,2]){
      const map=plan("A",n,visit),unit=world.baseUnit(play,height,n);
      const rise=Math.min(height*.0305,unit*(n>2?1.02:.85));
      const dial={x:-100,y:-100,r:22};
      const v=project({map,unit,rise,camX:play/2,camY:height*.515,doors:map.gates,overlays:[],dial});
      map.knot="A";
      assert.equal(v.hit(dial.x,dial.y)?.kind,"moon");
      const star=v.pedestal(), tip=star.y-star.size*1.876;
      dial.x=star.x;dial.y=tip;
      assert.equal(v.hit(star.x,tip)?.kind,"relic");
      for(const gate of map.gates) {
        const d={half:width<768?36:49,hitHalf:23,textHalf:16};
        const p=v.screen(gate);
        dial.x=p.x;dial.y=p.y-unit*2;
        assert.equal(v.hit(dial.x,dial.y)?.kind,"gate","gate crest in front of moon");
        const low=v.signHeight(d,p.x,p.y,false,star);
        if(Math.abs(star.x-p.x)<d.half)assert.ok(low+d.hitHalf<tip,
          "memory star covered at "+[width,height,n,visit]);
        const close=v.signHeight(d,p.x,p.y+rise*5,true,star);
        assert.ok(close+d.textHalf<p.y+rise*4.35-v.gateSize()*2.3,"the raised sign clears its emblem");
      }
    }
  }
}
// Background buffers are rounded up to a physical pixel. Fractional DPI
// should not resample an entire lake. A real change in zoom still should.
{
  const calls=[],c={drawImage(...args){calls.push(args);},setTransform(...args){this.matrix=args;}};
  const stamp=vm.runInNewContext(extract(/    function stampLayer\([\s\S]*?\n    \}/)+"\nstampLayer",
    {c,ratio:1.8});
  const layer={width:890,height:1520};
  stamp(layer,-52.17,0,494.34,844);
  assert.deepEqual(calls.pop(),[layer,-94,0]);
  assert.deepEqual(c.matrix,[1.8,0,0,1.8,0,0]);
  stamp(layer,11.33,4,401,744);
  assert.deepEqual(calls.pop(),[layer,11.33,4,401,744]);
}
// One accepted passage leaves one emblem. A stale or locked door leaves
// nothing, and answers at the mirror never look like an ordinary crossing.
for(const condition of ["open","still","locked","disabled","stale","mirror"]) {
  let clicks=0,wakes=0;
  const button={disabled:condition==="disabled",click(){clicks++;}};
  const room={step:2,echo:condition==="mirror"};
  const commit=vm.runInNewContext(extract(/    function commit\(\) \{[\s\S]*?\n    \}/)+"\ncommit",{
    room,clock:12,near:0,doors:[{button,color:"#abc",locked:condition==="locked"}],
    state:{steps:condition==="stale"?3:2},choicesEl:{contains:b=>b===button,querySelector:()=>null},
    stops:[],take:{},committed:false,open:()=>true,releaseInput(){},Audio:{stopLake(){}},
    still:()=>condition==="still",wake(){wakes++;}
  });
  commit();commit();
  const marked=condition==="open" || condition==="still";
  assert.equal(clicks,Number(marked || condition==="mirror"),condition);
  assert.equal(wakes,Number(condition==="open"),condition);
  assert.deepEqual(room.departure && {...room.departure},marked?{index:0,color:"#abc",at:12}:undefined,condition);
}
// The garden used to replace the only question an arriving walker could hear.
{
  const state={};
  const room={...start};
  const cue=vm.runInNewContext(extract(/    function shoreVoice\(\) \{[\s\S]*?\n    \}/)+"\nshoreVoice",
    {state,room,tr:key=>{ assert.ok(en[key],key);return key; }});
  assert.equal(cue(),start.cue);
  state.garden={hz:528};
  assert.match(cue(),/まだ、見ている？/);
  Object.assign(room,plan("A",3,1));
  assert.equal(cue(),room.cue);
  state.waiting={covered:false};
  assert.match(cue(),/返した声/);
  state.waiting.covered=true;
  assert.match(cue(),/灯を隠した手/);
  Object.assign(room,plan("B",2,1));
  assert.equal(cue(),room.cue);
}
// Walk the shipped routes. A tap on the star used to take the drop first
// because the path crosses its centre. Free walking must still sound the drop.
const collectRoute=vm.runInNewContext([
  "(room,route,tones,guide=-1)=>{",
  extract(/    function place\(\)\s*\{[\s\S]*?\n    \}/),
  extract(/    function advance\(x,y\) \{[\s\S]*?\n    \}/),
  extract(/    function follow\(distance\) \{[\s\S]*?\n    \}/),
  extract(/    function collect\(i\) \{[\s\S]*?\n    \}/),
  extract(/    function callWhale\(first\) \{[\s\S]*?\n    \}/),
  `const state={},hunt={tones,guide,found:[],hz:528},player={...room.spawn,stride:0},clock=0;
   let call,stops,target,near=-1,notice;
   function still(){return true;}
   function finishWalk(){target=null;}
   function play(){} function wake(){} function speak(){} function tune(){} function describe(){}
   function toneTitle(){return "";} function tr(s){return s;} function guideName(){return "koi";}
   for(const [kind,i] of route){
     const end=kind==="gate"?room.gates[i]:room.wells[i];
     target={kind,i};
     stops=Hollow.route(room,player,end);
     follow(70);
   }
   return state;
  }`
].join("\n"),{Hollow:world,Math,Passage:{canVisit:()=>true}});
const visitNotes=(indices,trees=[0,1,2])=>collectRoute(start,
  [...indices.map(i=>["well",i]),["gate",1]],trees.map((tree,i)=>({tree,i})));
assert.deepEqual(Object.keys(visitNotes([])),[],"going straight to a gate is a valid silent trip");
assert.equal(collectRoute(start,[["floor",0]],[{tree:0}]).ripples.stones.length,1);
for (const order of [[0],[1],[2],[2,0],[0,2],[1,2],[2,1],[1,0],[0,1],[2,0,1]]) {
  const state=visitNotes([...order,order[0]]);
  const full=order.length===3;
  assert.equal(!!state.whale,full);
  assert.equal(!!state.ripples,!full);
  assert.deepEqual(Array.from((state.whale||state.ripples).stones,s=>s.i),order);
  if(!full)assert.deepEqual(Array.from(state.ripples.remaining,s=>s.i),[0,1,2].filter(i=>!order.includes(i)));
}
assert.deepEqual(Array.from(visitNotes([0],[2,2,1]).ripples.remaining,s=>s.tree),[1]);
assert.deepEqual(Array.from(visitNotes([1,0],[2,2,1]).ripples.stones,s=>s.tree),[2,2]);
// A carried mark must follow the selected note through ripples and the whale,
// without marking another occurrence or editing the original island stones.
for(const order of [[1],[0,1],[0,1,2],[2,0]]) {
  const original=[0,1,1].map(tree=>Object.freeze({tree,answer:"reply"}));
  const state=collectRoute(start,order.map(i=>["well",i]),original.slice(),1);
  const stones=(state.ripples||state.whale).stones;
  assert.deepEqual(Array.from(stones,s=>[s.tree,s.answer,!!s.guided]),
    order.map(i=>[original[i].tree,"reply",i===1]));
  assert.ok(original.every(s=>!("guided" in s)));
}

// Exercise the actual event list, including a first pickup away from slot 0.
// Trying a different reply must never rewrite a stone or the whale's phrase.
{
  const phrase=vm.runInNewContext(extract(/    function phrase\(stones\) \{[\s\S]*?\n    \}/)+"\nphrase");
  const trial=extract(/    function play\(sequence, preview=false\) \{[\s\S]*?\n    \}/);
  const hunt={found:[2],hz:528,tones:[]};
  let allowed=true;
  const play=vm.runInNewContext(trial+"\nplay",{
    hunt, Inlet:{phrase}, clock:3, still:()=>false, canTry:()=>allowed, wake(){},
    Audio:{waterOffset:()=>-.08, soundLake:hz=>hz===528}
  });
  for(const answer of ["","water","reply"]){
    hunt.tones=[0,1,2].map(tree=>Object.freeze({tree,answer}));
    const original=indices=>phrase(indices.map(i=>hunt.tones[i]));
    for(const mode of ["","fixed","fly"]) {
      hunt.trial=mode;
      const notes=play([2]);
      if(!mode || answer==="reply")assert.deepEqual(notes,original([2]));
      else {
        assert.equal(notes[1].voice,"water");
        assert.equal(Math.round(notes[1].at*1000),mode==="fly"?480:560);
        assert.equal(hunt.ring.well,2);
      }
      assert.deepEqual(play([2],true),notes);
      assert.equal(hunt.ring,null);
      assert.deepEqual(play([0]),original([0]));
      assert.deepEqual(play([2,0,1]),original([2,0,1]));
      allowed=false;
      assert.deepEqual(play([2]),original([2]));
      allowed=true;
    }
  }
  assert.deepEqual(hunt.found,[2]);
}
// Rejoin the same memory question, without re-rolling notes already collected.
for(const found of [[],[2],[2,0],[2,0,1]]) {
  const original=[0,1,2], fresh=[2,1,0];
  const room={id:"Z",step:38,echo:true}, state={id:"Z",steps:38,garden:{hz:285}};
  const hunt={tones:original,found,hz:528,trial:"fly"}, calls=[];
  const visit=vm.runInNewContext(extract(/    function visitPond\(\) \{[\s\S]*?\n    \}/)+"\nvisitPond",{
    hunt,room,state,committed:false,guide:{open:true},
    Passage:{canVisit:()=>true, open(edge,resume){ assert.equal(edge,null);calls.push("pond");resume(); }},
    releaseView(){calls.push("release");}, baseTones:()=>fresh,
    begin(){calls.push("begin");}, arrive(){calls.push("arrive");}
  });
  visit();
  assert.deepEqual(calls,["release","pond","begin","arrive"]);
  assert.equal(hunt.tones,found.length?original:fresh);
  assert.equal(hunt.hz,found.length?528:285);
  assert.equal(hunt.trial,"fly");
  assert.deepEqual(room,{id:"Z",step:38,echo:true});
}
const blocked=move(start,start.spawn,0,9);
assert.ok(blocked.y < start.spawn.y+start.spawn.r && blocked.y > start.spawn.y);
console.log("hollow smoke PASS ("+Object.keys(nodes).length+" rooms, "+styles.size+" palettes, "+
  forms.size+" layouts, "+memories.size+" memories, "+walks+" walks, "+
  (4*Object.keys(nodes).length+1)+" timed walks)");
