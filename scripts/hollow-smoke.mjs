// Exercise the geometry used by both the guide and the analogue stick.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = name => readFileSync(name, "utf8").replace(/\r\n?/g, "\n");
const js = read("slice.js");
const nodes = JSON.parse(read("depths-shell.json")).nodes;
const en = JSON.parse(read("locales/en.json")).strings;
const cut = (text, re) => {
  const match = text.match(re);
  assert.ok(match, String(re));
  return match[0];
};
const extract = re => cut(js, re);
// The walk's own functions, to be run with a clock and buttons of our making.
const walk = js.slice(js.indexOf("  const DepthWalk = "));
const own = name => cut(walk, new RegExp("    (?:const "+name+"=.*|function "+name+"\\([^)]*\\)\\s*\\{[\\s\\S]*?\n    \\})"));
const { Hollow: world, ECHO_BANK: echoes } = vm.runInNewContext([
  extract(/^  const clamp01 = .*$/m),
  extract(/^  function hashStr\(s\) .*$/m),
  extract(/  const ECHO_BANK = \{[\s\S]*?\n  \};/),
  extract(/  const Hollow = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/),
  "({ Hollow, ECHO_BANK })"
].join("\n"), { Math });
const { places, length, floor, move, route, plan } = world;
// The walk's own rule for standing at a gate. -1 means none.
const standing = vm.runInNewContext("(room,player)=>{ "+extract(/const next=room\.gates\.findIndex\(.*\);/)+"\nreturn next; }", { Math });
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
  // E90: a gate's whole island speaks for that gate, and for no other. Pushing on ends at its sill.
  for (const p of [map.spawn,...map.wells]) assert.equal(standing(map,p),-1,map.id+" speaks for a gate from afar");
  map.gates.forEach((g,i)=>{
    for(const dx of [-.9,0,.9])assert.equal(standing(map,{x:g.x+dx*g.r,y:g.y-.52}),i,map.id+" is silent at its gate");
    for(const dx of [-2,0,2]) {
      const q=move(map,g,dx,-4);
      assert.ok(map.stones.every(s=>s.kind!=="gate" || Math.abs(q.x-s.x)>=s.r || q.y>=s.y),map.id+" walks behind a gate");
    }
  });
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
    assert.equal(standing(map,here),-1,map.id+" speaks for a gate beside the memory");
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
// All five sluices stand at the junction every night, the ones still shut included.
// A memory question, an extra turn at the shell and the ordinary paths use the same geometry.
const sluices = nodes.A.choices.length;
for (const [id, count] of [["A",sluices],["Q",4],["Z",4],["Omega",3],["below",3]]) inspect(plan(id,count,2));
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
  extract(/    function advance\(x,y,free\) \{[\s\S]*?\n    \}/),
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
// E90: later nights move the gates about, the sluices apart. Over each of them the walk hangs the name, the
// colour and the sign of its road, as the book does. The answers at a mirror belong to no road, and a road
// that is still sealed has a grey no open one wears.
{
  const state={cycle:3}, room={};
  const {gatesOf,marker}=vm.runInNewContext([
    ...[/  function mulberry32\([\s\S]*?\n  \}/, /  function hashStr\(.*/, /  const roadOf = .*/, /  const GATE_HUES = .*/,
      /  const SLUICES = [\s\S]*?\n  function orderedChoices\([\s\S]*?\n  \}/, /  const gateHue = [\s\S]*?\n  function sealedChoices\([\s\S]*?\n  \}/].map(extract),
    own("marker"),"({gatesOf,marker})"
  ].join("\n"),{state,room,Hollow:world,isAttuned:()=>true,DATA:{nodes},tr:text=>text,consequence:()=>"",labels:{appendChild(){}},document:{createElement:()=>
    ({style:{setProperty(){}},appendChild(){},setAttribute(){},toggleAttribute(){},addEventListener(){}})}});
  const hang=(attrs,i,names,...classes)=>{
    const {name,glyph,color}=marker({classList:{contains:name=>classes.includes(name)},getAttribute:key=>attrs[key]??null,querySelector:()=>({textContent:""})},i,names);
    return [name,glyph,color];
  };
  let moved=0;
  for(const [id,node] of Object.entries(nodes)) {
    state.id=id;
    gatesOf(node).forEach((g,i)=>{
      moved+=g.index!==i;
      assert.deepEqual(hang({"data-portal":String(g.index)},i,places[id][3]),[places[id][3][g.index],g.glyph,g.color],id+" "+i);
    });
  }
  assert.ok(moved>20);
  Object.assign(state,{id:"A",cycle:0});
  const fork=gatesOf(nodes.A), open=fork.filter(g=>!g.locked).map(g=>g.color), shut=fork.filter(g=>g.locked);
  assert.ok(open.length && shut.length);
  for(const {color} of shut) {
    assert.ok(!open.includes(color),"a sealed road looks open");
    assert.deepEqual(hang({},4,places.A[3],"locked","ghost"),["封印",0,color]);
  }
  room.echo=true;
  assert.deepEqual(hang({"data-fragment":"C"},2,[]).slice(0,2),[world.memoryNames.C,2]);
}
// E90: what the page talks about stands on the landing: a bowl, a grate, a cup, or the desk of the
// one who waited, a child if the voice was answered. Each is drawn as itself.
{
  const state={}, pictures=new Map(), touched=new Set(), log=[], rec=(_,name)=>(...a)=>{log.push([name,...a]);};
  const {furnish,paint,TOUCHED}=vm.runInNewContext([
    "let map; const still=false;", ...[/  const kinOf = [\s\S]*?\n  const furnish = [\s\S]*?\n  \};/,
      /    function fixture\([\s\S]*?\n    \}/, /    function deskside\([\s\S]*?\n    \}/, /    function doorway\([\s\S]*?\n    \}/].map(extract),
    "({furnish,TOUCHED,paint(room){map=room;fixture(1.2);}})"
  ].join("\n"),{state,Math,sin:Math.sin,unit:40,screen:p=>p,moon:"moon",moss:"moss",gold:"gold",dark:"dark",MOONLIT:["a","b","c","d","e"],c:new Proxy({},{get:rec}),
    ...Object.fromEntries(["traveler","oval","stroke","shape","halo","by","fade","finish"].map(name=>[name,rec(0,name)]))});
  for(const waiting of [null,{covered:true},{asked:true,covered:false},{asked:true,covered:true}])for(const id of Object.keys(nodes)) {
    state.waiting=waiting;state.doorOpen=!!waiting?.asked;
    const room=furnish(plan(id,nodes[id].choices.length,1)), thing=room.aside;
    if(id==="reborn")assert.deepEqual([thing?.kind,thing?.kin>1],waiting?.asked ? ["desk",waiting.covered]:[undefined,false]);
    if(!thing)continue;
    // E90: whatever stands on the shore answers a touch, in both languages, and each in its own words.
    touched.add(TOUCHED[thing.mine ? "hand":thing.kind]);
    assert.ok(length(thing,floor(room,thing))<.001 && standing(room,thing)<0,"in the water at "+id);
    // Whoever hid the light sits under that desk now. Everything else leaves the path free.
    if(id==="reborn")assert.equal(length(thing,room.spawn)<.1,waiting.covered,"whose desk is it");
    for(const p of [...thing.mine ? []:[room.spawn],...room.wells])assert.ok(length(thing,p)>1.2,"in the way at "+id);
    log.length=0;paint(room);
    assert.ok(log.length>5 && log.flat(9).every(v=>typeof v!=="number" || Number.isFinite(v)),id);
    pictures.set(thing.kind+(thing.kind==="desk" ? thing.kin:""),JSON.stringify(log));
  }
  assert.deepEqual([...touched].sort(),Object.values(TOUCHED).sort());
  // The guide names it too, for whoever cannot walk up to it: each by its own name.
  assert.ok(touched.size===6 && [...touched].every(said=>said.length===2 && said.every(line=>en[line])));
  assert.equal(new Set([...touched].flat()).size,12);
  assert.ok(pictures.size>4);
  assert.equal(new Set(pictures.values()).size,pictures.size,"two different things look the same");
}
// E90: the walk tells a change of the gauges once, where it happened. A night opens with what was
// carried into it, three at most. Each step: ways left, recognition, and whether it is worth a word.
{
  const state={id:"zero",steps:0}, hunt={}, told=new Set(); let now;
  const {gauges,carriedLine}=vm.runInNewContext([...[/  const ATTUNE = .*/, /  const RETURN_PATHS_START = .*/, /  const WAYS_HOME = .*/, /  const FIRST_LIGHT = .*/,
      /  const carriedLine = [\s\S]*?;/, /  function waysNews\([\s\S]*?\n  \}/].map(extract),
    own("gauges"),"({gauges,carriedLine})"].join("\n"),{state,hunt,$:()=>null,paintWays:()=>now,Math});
  for(const [carried,night] of [[0,"50- 41+ 41- 32+"],[1,"51+ 41+ 32+ 23-"],[2,"52+ 43+ 34+ 25- 16+ 06+ 07+ 08-"],[3,"53+ 44+ 15- 05+ 06+"]]) {
    hunt.gauge=null;state.attunement=carried;
    for(const [step,ways,lit,word] of night.matchAll(/(\d)(\d)([-+])/g)) {
      now={ways:+ways,lit:Math.min(6,lit),over:lit-6};state.steps++;
      const text=gauges(true);
      assert.equal(!!text,word==="+",night+" at "+step+": "+text);
      if(text){ assert.ok(en[text],text); told.add(text); }
    }
  }
  assert.equal(told.size,9);
  state.id="A";assert.equal(carriedLine(),"");
  // Whatever changed while the book was open is old news on the way back to the walk.
  now={ways:5,lit:0,over:-6};gauges(true);state.steps+=4;now={ways:0,lit:6,over:0};
  assert.equal(gauges(true),"");
}
// A tied star gets its own line on crossing a sluice. The act of
// approaching a gate must not consume it or rewrite a later visit.
const crossings=[];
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
      crossings.push({id,to,line});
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
    extract(/    function ground\(x,y\)[^\n]*/),
    extract(/    function gateSize\(\)[^\n]*/),
    extract(/    function pedestal\(\) \{[\s\S]*?\n    \}/),
    extract(/    function signHeight\([\s\S]*?\n    \}/),
    extract(/    function hit\(x,y\) \{[\s\S]*?\n    \}/),
    "return {screen,gateSize,pedestal,signHeight,hit};}"
  ];
  const project=vm.runInNewContext(projection.join("\n"),{Hollow:world,swimmer:null});
  const state={};
  const furnish=vm.runInNewContext(extract(/  const kinOf = [\s\S]*?\n  const furnish = [\s\S]*?\n  \};/)+"\nfurnish",{state});
  for(const [width,height] of [[390,844],[1280,800],[844,390],[568,320],[480,320]]) {
    const play=height<550?width-54:width;
    for(const [id,n] of [["C",3],["J",3],["Y",3],["A",sluices]])for(const visit of [1,2]){
      const map=plan(id,n,visit),unit=world.baseUnit(play,height,n);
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
        // E90　軒先と尖塔も門。幅を広げても、隣の門とは重ならない。
        for(const dx of [-1.4,0,1.4]){
          const h=v.hit(p.x+dx*unit,p.y-unit*(dx?2.4:3.6));
          if(h?.kind!=="relic")assert.equal(map.gates[h?.i],gate,"eaves belong to their gate "+[id,width,n,dx]);
        }
        const low=v.signHeight(d,p.x,p.y,false,star);
        if(Math.abs(star.x-p.x)<d.half)assert.ok(low+d.hitHalf<tip,
          "memory star covered at "+[id,width,height,n,visit]);
        const close=v.signHeight(d,p.x,p.y+rise*5,true,star);
        assert.ok(close+d.textHalf<p.y+rise*4.35-v.gateSize()*2.3,"the raised sign clears its emblem");
      }
    }
    // E90: whatever stands on the shore can be touched, and no gate, well, star or moon lies over it.
    for(const [id,waiting] of [["B_reso"],["E_reso"],["M_reso"],["D"],["reborn",{asked:true,covered:false}],["reborn",{asked:true,covered:true}]]) {
      state.waiting=waiting;state.doorOpen=true;
      const n=nodes[id].choices.length, map=furnish(plan(id,n,1)), unit=world.baseUnit(play,height,n);
      const rise=Math.min(height*.0305,unit*(n>2?1.02:.85));
      const v=project({map,unit,rise,camX:play/2,camY:height*.515,doors:map.gates,overlays:[],dial:null}), at=v.screen(map.aside);
      for(const dx of [-.5,0,.5])assert.equal(v.hit(at.x+dx*unit,at.y-unit*.6)?.kind,"thing","out of reach: "+[id,width,height,dx]);
      assert.notEqual(v.hit(at.x+unit*3,at.y)?.kind,"thing");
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
// E90: the press that opened the last gate is too early to open this one.
for(const condition of ["open","still","locked","disabled","stale","early","mirror"]) {
  let clicks=0,wakes=0,crossing=false;
  const button={disabled:condition==="disabled",click(){clicks++;}};
  const room={step:2,echo:condition==="mirror",since:condition==="early"?651:650};
  const commit=vm.runInNewContext(extract(/    const early=.*/)+"\n"+extract(/    function commit\(\) \{[\s\S]*?\n    \}/)+"\ncommit",{
    passed:0,performance:{now:()=>1000},room,clock:12,near:0,doors:[{button,glyph:4,color:"#abc",locked:condition==="locked"}],
    state:{steps:condition==="stale"?3:2},choicesEl:{contains:b=>b===button,querySelector:()=>null},
    labels:{toggleAttribute(name,on){crossing=on;}},
    stops:[],take:{},committed:false,open:()=>true,releaseInput(){},Audio:{stopLake(){}},
    still:()=>condition==="still",wake(){wakes++;}
  });
  commit();commit();
  const marked=condition==="open" || condition==="still";
  assert.equal(clicks,Number(marked || condition==="mirror"),condition);
  assert.equal(wakes,Number(condition==="open"),condition);
  assert.equal(crossing,marked,condition);
  assert.deepEqual(room.departure && {...room.departure},marked?{index:0,glyph:4,color:"#abc",at:12}:undefined,condition);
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
// E90: a page opens with two short lines, the answer to the last gate and the place.
// The rest is told one paragraph at a time. No sentence of the page may be lost,
// and the press that opened the gate does not tell any of it. The button says how many
// are left. A mirror may ask for a memory only once its words have been on the screen.
assert.ok(!/id="hollow-take"[^>]*aria-describedby/.test(read("index.html")),"the caption speaks for itself");
{
  const listen=vm.runInNewContext([
    "(room,sceneEl,state,english,tr)=>{",
    "  let notice='',until=0,clock=0,committed=false,near=-1,target=null,heard=0,now=349,passed=0,lapse=0; const window={clearTimeout(){}};",
    "  const Locale={english}, doors=[], desk=false, still=()=>false, hunt={found:[],tones:[],trial:'',guide:-1,seen:new Set()}, descentEchoes=new Map();",
    "  const document={documentElement:{lang:''}}, performance={now:()=>now};",
    "  const [line,hint,take,recall,price]=[0,0,0,0,0].map(()=>({textContent:'',dataset:{},attrs:{},style:{},classList:{toggle(){}},",
    "    toggleAttribute(k,on){this.dataset[k]=on;},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}}));",
    "  let woke=false; function open(){return true;} function wake(){woke=true;} function canTry(){return false;} function show(el,on){el.hidden=!on;}",
    extract(/  function witness\(id, text\) \{[\s\S]*?\n  \}/),
    extract(/  const sentences = .*/),
    ...["label","plain","early","more","shoreVoice","spoken","gatherTale","tell","describe","speak"].map(own),
    "  const said=[],offers=[],hear=()=>{said.push(line.textContent);offers.push(take.hidden ? '':take.textContent);",
    "    if('aria-describedby' in take.attrs)throw Error('the line is read out twice');};",
    "  const known=()=>!!descentEchoes.get(state.id);",extract(/    line\.onclick=.*/),
    "  gatherTale();describe();hear();tell();",
    "  const hasty=line.textContent!==said[0], first=known();",
    "  for(now=350;more();){if(!line.dataset['data-more'])throw Error('the words do not say they go on');line.onclick();hear();}",
    "  if(line.dataset['data-more'])throw Error('nothing is left to hear');",
    "  return {said,offers,hasty,first,woke,known:known(),plain,hands:room.tale.map(t=>t.who)};",
    "}"
  ].join("\n"),{Hollow:world,DATA:{nodes},ECHO_BANK:echoes});
  const {GATE_REPLIES:replies,arrivalOpening,landingLine,UNTOLD,sentences:cut}=vm.runInNewContext([
    extract(/  const GATE_REPLIES = \{[\s\S]*?\n  \};/), extract(/  const UNTOLD = \{[\s\S]*?\n  \};/), extract(/  const sentences = .*/),
    ...["arrivalOpening","landingLine"].map(name=>extract(new RegExp("  function "+name+"\\([\\s\\S]*?\n  \\}"))),
    "({ GATE_REPLIES, arrivalOpening, landingLine, UNTOLD, sentences })"
  ].join("\n"),{state:{}});
  const pages=Object.entries(nodes).map(([id,node])=>[id,node.lines]);
  pages.push(["zero",nodes.zero.lines,{hz:528}]);   // from the garden the shore asks its question at once, in one short line
  for(const [from,node] of Object.entries(nodes))node.choices.forEach((c,i)=>{
    if(!nodes[c.to] || c.kind!=="descend")return;
    const reply=replies[from]?.[i], t=arrivalOpening(from,c.to,!!c.deep), lines=nodes[c.to].lines;
    if(reply)pages.push([c.to,[{t:reply[0],landing:reply[1]},...lines]]);
    else if(t) {
      const untold=UNTOLD[from+">"+c.to]?.[c.deep ? 1:0], landing=landingLine(from,c.to,!!c.deep);
      assert.equal(typeof untold,"string","no note of what the short line leaves out: "+from+">"+c.to);
      // Sentences that exist, in both languages; and never the ones the short line has already said in so many words.
      untold.split("|").forEach((which,i)=>{
        const all=cut(i ? en[t]:t), short=i ? en[landing]:landing;
        for(const k of which)assert.ok(all[k] && !short.includes(all[k].trim()),from+">"+c.to+" "+(c.deep ? "deep":"free")+" "+i+": "+all[k]);
      });
      pages.push([c.to,[{t,landing,whole:true,untold},...lines.slice(1)]]);
    }
  });
  // What was called across the fence is told too: the voice behind it asks because of that.
  assert.ok(UNTOLD["J>K"][1].split("|").every((which,i)=>cut(i ? en[arrivalOpening("J","K",true)]:arrivalOpening("J","K",true)).some((s,k)=>which.includes(k) && /白い支柱|white post/i.test(s))));
  for(const english of [false,true])for(const [id,lines,garden] of pages) {
    const tr=(text,values)=>(english && text ? en[text]:text).replace(/\{(\w+)\}/g,(all,key)=>values[key]);
    const page=lines.map(l=>({textContent:tr(l.t),dataset:{},classList:{contains:()=>false},
      getAttribute:name=>name==="data-untold" ? l.untold?.split("|")[english ? 1:0]??null:l.landing ? tr(l.landing):null, hasAttribute:()=>!!l.whole}));
    const room={...plan(id,nodes[id].choices.length,1),since:0,reply:page[0].getAttribute()};
    const {said,offers,hasty,first,woke,known,plain}=listen(room,{querySelectorAll:()=>page},{id,garden,steps:9,stars:{}},english,tr);
    if(said.length>=3)assert.ok(woke,"the reading tip must expire even after a long pause in "+id);
    if(garden)assert.equal(said[0],tr("消したはずの画面に『まだ、見ている？』"));
    assert.ok(!hasty,"the press that opened the gate tells nothing "+id);
    assert.equal(new Set(said).size,said.length,"told twice "+id);
    // The rest of the paragraph that was shortened is told next, and nothing else of it.
    const kept=lines[0].untold?.split("|")[english ? 1:0], rest=kept && cut(tr(lines[0].t)).filter((_,k)=>kept.includes(k)).join("").trim();
    if(rest)assert.equal(said[1],rest,"what the short line left out of "+id);
    const sentences=said.flatMap(t=>t.match(/[^。.!?\n]+/g)).map(plain).filter(s=>s.length>(english ? 24:9));
    assert.equal(new Set(sentences).size,sentences.length,"the opening line comes back in the page "+id);
    assert.deepEqual([...offers],Array.from(said,(_,i)=>said.length-1-i ? tr("続きを聞く（{n}）",{n:said.length-1-i}):""),id);
    const echo=id!=="A" && echoes[id] ? tr(echoes[id]):"", low=t=>t.toLowerCase();
    for(const [texts,kept] of [[said.slice(0,1),first],[said,known]]) {
      if(kept)assert.ok(echo && low(texts.join("")).includes(low(echo)),"remembers what was never shown in "+id);
      else assert.ok(!echo || !texts.some(t=>t.includes(echo)),"forgets what was shown in "+id);
    }
    const heard=plain(said.join("")), short=(world.retold[id]||[]).map(k=>nodes[id].lines[k]);
    if(echo && lines.some(l=>!short.includes(l) && low(tr(l.t)).includes(low(echo))))assert.ok(known,"heard to the end, yet never asked at the mirror: "+id);
    for(const l of lines)if(!short.includes(l) && (l.whole || !l.landing))
      for(const [k,s] of cut(tr(l.t)).entries())if(!l.untold || l.untold.split("|")[english ? 1:0].includes(k))
        assert.ok(heard.includes(plain(s).replace(/[.!?]+$/,"")),"never told in "+id+": "+s);
  }
}
// E90: whose hand it is stays with a line on the walk: my own, or someone else's.
{
  const room={...plan("D",2,1),reply:""}, page=[["scrawl"],["scrawl","foreign"],[]].map((names,i)=>({textContent:"行"+i,dataset:{},classList:{contains:name=>names.includes(name)},getAttribute:()=>null,hasAttribute:()=>false}));
  vm.runInNewContext(["let garden=null;",extract(/  const sentences = .*/),...["plain","shoreVoice","spoken","gatherTale"].map(own),"gatherTale();"].join("\n"),
    {room,sceneEl:{querySelectorAll:()=>page},state:{id:"D",stars:{},steps:9},Hollow:world,descentEchoes:new Map(),tr:text=>text,Locale:{},document:{documentElement:{}}});
  assert.deepEqual(Array.from(room.tale,line=>line.who),["scrawl","foreign",""]);
}
// E90: what a gate does to the ways and the lights is said before it opens, also when it does nothing.
{
  const state={returnPaths:5,attunement:2}, says=(c,change="")=>vm.runInNewContext(own("consequence")+"\nconsequence(button,0)",{state,WAYS_HOME:3,ATTUNE:{omegaThreshold:6},spareNote:()=>"",room:{id:"x"},
    DATA:{nodes:{x:{choices:[c]}}},recognitionAfter:choice=>state.attunement+(choice.close ? 1:0),button:{getAttribute:()=>change},
    tr:(text,values)=>{ assert.ok(en[text],text); return text.replace(/\{(\w+)\}/g,(all,key)=>values[key]); }});
  assert.equal(says({to:"B",close:1},"spend"),"戻り道 5 → 4本　·　認識 +1");
  assert.deepEqual([says({to:"B"},"free"),says({to:"zero"},"free")],["戻り道は減らない",""]);
  assert.equal(says({to:"B",kind:"retreat"},"locked"),"戻り道は減らない　·　この深さでは引き返せない");
  assert.equal(says({to:"Omega",wager:true},"spend"),"認識 −6");
  state.returnPaths=0;
  assert.deepEqual([says({to:"B",kind:"retreat"},"empty"),says({to:"B"},"empty"),says({to:"B"},"free")],["戻り道は尽きた","",""]);
}
// E90: a gate that was reached opens on a second press, on E, or on a long push towards it that fills the button.
// Its words and its price come first: nothing that began before they could be read opens it.
{
  const outing=vm.runInNewContext([
    "(script,{locked=false,quiet=false,lag=0}={})=>{",
    "  let now=1000,frame=null,raf=0,last=0,idle=0,clock=0,push=0,near=-1,nearAt=0,target=null,stops=[],trail=[],since;",
    "  let notice='',until=0,committed=false,framesDue=false,dx=0,dy=0,nudges=0,ripe=0,leant=0,most=0;",
    "  const window={setTimeout(fn,ms){wake.due={fn,at:now+ms};return 1;},clearTimeout(){wake.due=null;}}, early=[];",
    "  const room={...Hollow.plan('K',1,1),atRelic:false}, player={...room.spawn,stride:0,walk:0}, view=true, landFocus=false;",
    "  const keys=new Set(), arrows=['arrowup','arrowleft'], doors=[{locked,button:{}}], hunt={found:[0,1,2]}, stick={style:{}};",
    "  let dim=0; const take={offsetWidth:0,removeAttribute(k){if(k==='data-early')early.push(now-nearAt);},setAttribute(){nudges++;},toggleAttribute(_k,on){dim+=on;},",
    "    style:{setProperty(k,v){most=Math.max(most,+v);}}}, performance={now:()=>now}, Audio={gate(){}};",
    "  function open(){return true;} function still(){return quiet;} function describe(){} function draw(){}",
    "  function releaseInput(){keys.clear();} function commit(){committed=true;} function tell(){}",
    "  function more(){return false;} function presentGuide(){throw Error('nobody asked for the guide');}",
    "  function requestAnimationFrame(f){frame=f;return 1;} function cancelAnimationFrame(){frame=null;}",
    extract(/  const REST = .*/),extract(/  const clamp01 = .*/),
    cut(walk,/const RIPE=.*/),...["stop","place","advance","finishWalk","follow","ripen","lean","press","walkTo","input","sleepFrame","wake","tick"].map(own),cut(walk,/take\.onclick=.*/),
    "  let down; const dialog={addEventListener(type,fn){down=fn;}};",cut(walk,/dialog\.addEventListener\("keydown",e=>\{[\s\S]*?\n    \}\);/),
    "  const act={press:()=>walkTo({kind:'gate',i:0}),button:()=>take.onclick(),e:()=>down({key:'e',preventDefault(){}}),",
    "    up:()=>down({key:'ArrowUp',preventDefault(){}}),side:()=>down({key:'ArrowLeft',preventDefault(){}}),off:()=>{keys.clear();wake();}};",
    "  for(const [what,ms] of script) {",
    "    act[what]();",
    "    // 0: until the gate is reached and the walk is over. -1: until the gate's words are up, still walking.",
    "    for(const end=now+(ms>0 ? ms:9000);now<end && !committed && (ms>0 || near<0 || target && !ms);now+=1000/60){",
    "      const f=frame;frame=null;f?.(now-lag);if(wake.due && now>=wake.due.at){const {fn}=wake.due;wake.due=null;fn();}}",
    "    since??=now-nearAt;",
    "  }",
    "  const gone=now; while(!committed && frame && now<gone+2e5){now+=1000/60;const f=frame;frame=null;f(now);}",
    "  return {end:committed ? 'through':near===0 ? 'at the gate':'on the way',since,nudges,most,leant,early,dim,rest:(now-gone)/1000,REST};",
    "}"
  ].join("\n"),{Hollow:world,Math});
  for(const [script,end,options] of [
    [[["press",0]],"at the gate"],
    [[["press",0],["press",1000],["press",50]],"through"],
    [[["press",0],["press",1000],["press",50]],"through",{quiet:true}],
    [[["press",0],["press",1000],["press",50]],"at the gate",{locked:true}],
    [[["press",0],["e",1000],["e",50]],"through"],
    [[["press",0],["button",1000],["button",50]],"through"],
    // Reaching the gate changes the words on the button. A finger on its way to "stop" does not pass.
    [[["press",0],["e",50]],"at the gate"],
    [[["press",0],["button",50]],"at the gate"],
    [[["press",0],["button",50]],"at the gate",{quiet:true}],
    [[["press",500],["button",3000]],"on the way"],
    [[["press",500],["e",3000]],"on the way"],   // on the road E is the stop button
    [[["e",50]],"on the way"],   // and with nothing left to hear it opens nothing
    [[["press",0],["press",400]],"at the gate"],
    [[["press",0],["press",500],["press",50]],"through"],
    [[["up",20000]],"at the gate"],
    [[["up",0],["off",600],["up",1000]],"through"],
    [[["up",0],["off",600],["up",700],["off",3000]],"at the gate"],   // let go before the button is full
    [[["up",0],["off",600],["up",700],["off",200],["up",700],["off",200]],"at the gate"],   // and two halves are no whole
    [[["up",0],["off",100],["up",5000]],"through"],   // a push that began after the arrival counts, from half a second on
    [[["up",0],["off",100],["up",1100],["off",200]],"at the gate"],
    [[["up",0],["off",600],["side",60],["up",800],["off",500]],"at the gate"],   // only the push towards the gate is counted
    [[["up",0],["off",600],["up",1000]],"at the gate",{locked:true}],
    // Pressed a moment before the traveller stands still. The time of the first frame is that of its start, before the press.
    ...[0,8,17].map(lag=>[[["press",-1],["up",1500]],"through",{lag}])
  ])assert.equal(outing(script,options).end,end,JSON.stringify([script,options]));
  assert.equal(outing([["press",0],["press",50]]).nudges,1,"a hasty press points at the button");
  assert.ok(outing([["press",0]]).dim>0,"until then the button looks as unripe as it is");
  assert.ok(outing([["press",0]]).since<40,"led by the guide, the pause is counted from where the walk ends");
  // The button fills while the push lasts, and is empty again when it stops. It wakes by itself, a little after the arrival.
  const half=outing([["up",0],["off",600],["up",500],["off",100]]);
  assert.ok(half.most>.45 && half.most<.7 && half.leant===0,JSON.stringify(half));
  assert.equal(outing([["up",0],["off",600],["up",500]],{locked:true}).most,0,"a sealed gate never fills");
  for(const quiet of [false,true]) {
    const {early}=outing([["press",0],["off",2000]],{quiet});
    assert.ok(early.length===1 && early[0]>=440 && early[0]<500,"the button stays dim: "+early);
  }
  // The lake settles by itself about a minute later. In quiet mode it never moves on its own.
  const {rest,REST}=outing([["press",0]]);
  assert.ok(Math.abs(rest-REST)<1,"still moving after "+rest);
  assert.ok(outing([["up",0],["off",20]],{quiet:true}).rest<1);
}
// Walk the shipped routes. A tap on the star used to take the drop first
// because the path crosses its centre. Free walking must still sound the drop.
const collectRoute=vm.runInNewContext([
  "(room,route,tones,guide=-1)=>{",
  extract(/    function place\(\)\s*\{[\s\S]*?\n    \}/),
  extract(/    function advance\(x,y,free\) \{[\s\S]*?\n    \}/),
  extract(/    function follow\(distance\) \{[\s\S]*?\n    \}/),
  extract(/    function collect\(i\) \{[\s\S]*?\n    \}/),
  extract(/    function callWhale\(first\) \{[\s\S]*?\n    \}/),
  `const Locale={english:false},state={},hunt={tones,guide,found:[],hz:528},player={...room.spawn,stride:0},clock=0;
   let call,stops,target,near=-1,nearAt=0,notice;
   function still(){return true;}
   function finishWalk(){target=null;}
   function play(){} function wake(){} function speak(){} function tune(){} function describe(){} function ripen(){}
   function toneTitle(){return "";} function tr(s){return s;} function guideName(){return "koi";}
   for(const [kind,i] of route){
     const end=kind==="gate"?room.gates[i]:room.wells[i];
     target={kind,i};
     stops=Hollow.route(room,player,end);
     follow(70);
   }
   return state;
  }`
].join("\n"),{Hollow:world,Math,performance:{now:()=>0},Passage:{canVisit:()=>true}});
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
// E90: a page scrolled until its picture has no height once drew the same ridge for ever. Now it gives way to the still picture.
{
  const roomFor=vm.runInNewContext("(wide)=>{"+extract(/const roomFor=[^\n]+/)+" return roomFor; }");
  for (const cut of [0,-40,8,NaN,undefined]) assert.throws(()=>roomFor(false)(cut),/no room/);
  roomFor(false)(9); roomFor(true)(0);
  for (const painter of [/    function settle\(size,cut\) \{[\s\S]*?\n    \}/,/    function compose\(size,cut,left=0\) \{[\s\S]*?\n    \}/])
    assert.match(extract(painter).split("rise=")[0],/roomFor\(cut\);/,"asked before anything is measured from the height");
}
// E90: what a touched thing answers and what the marks are for is heard at a gate too. Other news never covers a price there.
{
  const RULE="●戻り道が三本あれば、ふたりで帰れる。◆認識が六つ灯れば、核の外周まで行ける。";
  const shore=vm.runInNewContext([
    "(aside,calm=false)=>{",
    "  let notice='',until=0,clock=0,aloud=false,committed=false,near=-1,target=null,heard=0,passed=9,stops=0,lapse=0,pointer=null,later=null,thumb;",
    "  const window={setTimeout(fn,ms){later={fn,ms};return 1;},clearTimeout(){later=null;}}, still=()=>calm, pad={addEventListener(_type,fn){thumb=fn;},setPointerCapture(){}}, moveStick=()=>{};",
    "  const Locale={english:false}, desk=false, hunt={found:[],tones:[],trial:'',guide:-1,seen:new Set()}, descentEchoes=new Map(), state={id:'B',stars:{},steps:9};",
    "  const document={documentElement:{lang:'ja'}}, mark=()=>({textContent:'',dataset:{},style:{setProperty(){}},classList:{toggle(){}},toggleAttribute(){},setAttribute(){},getAttribute(){},removeAttribute(){}});",
    "  const [line,hint,take,recall,price,ways]=[0,0,0,0,0,0].map(mark), $=()=>ways, doors=[{lead:'門の言葉',sub:'門の値打ち',effect:'',button:{},label:mark()}];",
    "  const room={...Hollow.plan('B',1,1),aside,since:0,reply:'',tale:[],told:0};",
    "  const open=()=>true, player={}, ripen=()=>{}, landFocus=false;",
    "  document.createElement=()=>({});",
    "  line.replaceChildren=(a,span,b)=>{line.textContent=a+span.textContent+b;line.span=span;};",
    own("finishWalk"),cut(walk,/    recall\.onclick=\(\)=>\{[\s\S]*?\n    \};/),
    "  function canTry(){return false;} function show(el,on){el.hidden=!on;} function wake(){} function stop(){stops++;target=null;}",
    extract(/  function witness\(id, text\) \{[\s\S]*?\n  \}/),extract(/  const sentences = .*/),extract(/  const TOUCHED = \{[\s\S]*?\n  \};/),
    ...["label","more","shoreVoice","spoken","describe","speak","touch"].map(own),cut(walk,/const RULE=.*/),cut(walk,/const MIRROR_ASKS=.*/),cut(walk,/\$\("hollow-ways"\)\.onclick=.*/),cut(walk,/pad\.addEventListener\("pointerdown",e=>\{[\s\S]*?\n    \}\);/),
    "  return {room,state,recall,line,hintEl:hint,known:()=>descentEchoes.get(room.id),revisit(){target={kind:'relic'};finishWalk();},",
    "    later:()=>later,walk(){thumb({button:0,pointerId:1,preventDefault(){}});describe();},touch,speak,rule:()=>ways.onclick(),go(i,on){near=i;target=on ? {title:''}:null;notice='';describe();},hint:()=>hint.textContent,stops:()=>stops};",
    "}"
  ].join("\n"),{Hollow:world,DATA:{nodes},ECHO_BANK:echoes,tr:text=>text});
  // Yesterday is a comparison, not proof of seeing tonight's memory at the same place.
  const moon=shore(null,true);
  Object.assign(moon.room,{id:"A",knot:"B"});moon.go(-1);
  assert.ok(!moon.recall.hidden && !moon.hintEl.hidden && moon.hint().includes("どの門"));
  moon.recall.onclick();assert.ok(moon.hintEl.hidden);moon.recall.onclick();
  moon.speak("読む",6);assert.ok(moon.recall.hidden);assert.equal(moon.later().ms,6000);
  moon.later().fn();assert.ok(!moon.recall.hidden);
  moon.speak("灯った。",Infinity);assert.equal(moon.later(),null);
  Object.assign(moon.room,{id:"B",shown:""});moon.go(-1);moon.recall.onclick();
  assert.equal(moon.line.textContent,echoes.B);assert.equal(moon.state.stars.recalled,"B");
  moon.recall.onclick();assert.ok(!moon.known() && !moon.room.shown.includes(echoes.B));
  Object.assign(moon.room,{atRelic:true,onward:true,tale:[{t:"続き"}],told:1});moon.go(-1);
  assert.equal(moon.line.textContent,"続き");moon.revisit();
  assert.equal(moon.line.textContent,echoes.B);assert.equal(moon.room.told,1);assert.ok(moon.known());
  const back=shore(null);
  Object.assign(back.room,{knot:"B",reply:"脇道",starReply:"月の返事"});
  back.go(0);back.go(0,true);back.go(-1);  // door, tap the floor, arrive
  assert.equal(back.line.textContent,"脇道\n月の返事");
  assert.equal(back.line.span?.textContent,"月の返事");
  for(const [aside,answer] of [[{kind:"bowl"},"水に触れると、輪がひとつ、縁までひろがった。"],[{kind:"desk",mine:true},"大きな手は、あたたかい。爪のかたちが、私と同じだ。"]]) {
    const at=shore(aside);
    for(const gate of [-1,0]) {
      at.go(gate);at.touch();assert.equal(at.hint(),answer);
      at.go(gate);at.rule();assert.equal(at.hint(),RULE);
      at.go(gate);at.speak("知らせ",5);assert.equal(at.hint(),gate ? "知らせ":"門の値打ち");
    }
    at.go(-1,true);at.rule();assert.notEqual(at.hint(),RULE,"on the road a tap belongs to the walk");
    assert.equal(at.stops(),0);at.touch();assert.deepEqual([at.stops(),at.hint()],[1,answer],"touching a thing ends the walk");
    // News waits for the next step. A step with the circle counts like one with the keys.
    at.go(-1);at.speak("知らせ",Infinity);at.walk();assert.notEqual(at.hint(),"知らせ","the circle leaves the news standing");
    at.go(-1);at.rule();assert.equal(at.later(),null,"while the water moves, its own clock ends a notice");
    // On a still screen that clock rests. The price of a gate must not stay covered.
    const calm=shore(aside,true);
    for(const [say,text] of [["rule",RULE],["touch",answer]]) {
      calm.go(0);calm[say]();assert.equal(calm.hint(),text);
      const {fn,ms}=calm.later();assert.ok(ms>=4000 && ms<=8000,"it stays for "+ms);fn();
      assert.equal(calm.hint(),"門の値打ち");
    }
    calm.go(0);calm.rule();const old=calm.later();calm.touch();old.fn();assert.equal(calm.hint(),answer,"an older timer ends a newer answer");
  }
  // The same thing, and the same sentence, for whoever does not use a finger on the picture.
  const guided=vm.runInNewContext([
    "(aside,found=[])=>{",
    "  const made=()=>({children:[],style:{setProperty(){}},dataset:{},querySelector:made,replaceChildren(){},appendChild(){},append(){},setAttribute(){},focus(){},showModal(){this.open=true;},close(){this.open=false;}}), els={}, $=id=>els[id]||=made();",
    "  let committed=false,redrawChart,touched=0; const room={aside}, doors=[], hunt={found,tones:[0,1,2].map(tree=>({tree})),guide:-1,seen:new Set()}, state={returnPaths:5,attunement:2}, player={}, pond={}, panel={}, guide=$('soundings');",
    "  const Passage=null, StarKnot={journal(){}}, Inlet={colors:[]}, document={createElement:made}, open=()=>true, stop=()=>{}, sleepFrame=stop, waterPanel=stop, wake=stop, describe=stop, toneTitle=()=>'', isAttuned=()=>false, chartHollow=()=>null, touch=()=>{touched++;};",
    extract(/  const TOUCHED = \{[\s\S]*?\n  \};/),extract(/  const ATTUNE = .*/),cut(walk,/const RULE=.*/),...["label","presentGuide","dismissGuide"].map(own),
    "  presentGuide(); const thing=$('soundings-thing');",
    "  return {carry:$('soundings-carry').textContent,rule:$('soundings-rule').textContent,hidden:thing.hidden,name:thing.textContent,press(){thing.onclick();return touched+' '+guide.open;}};",
    "}"
  ].join("\n"),{tr:text=>text});
  const names=[{kind:"bowl"},{kind:"door"},{kind:"desk"},{kind:"desk",mine:true}].map(thing=>guided(thing));
  assert.deepEqual(names.map(g=>g.name),["石鉢の水に触れる","戸口の私に手をのばす","机の下に手をのばす","大きな手に触れる"]);
  for(const g of names)assert.deepEqual([g.rule,g.hidden,g.press()],[RULE,false,"1 false"]);
  assert.equal(guided(null).hidden,true,"nothing to touch, nothing to offer");
  // With all three notes a mark calls the whale. It no longer leads anywhere, and the guide no longer says so.
  for(const found of [[],[0],[0,1],[0,1,2]]) {
    const {carry}=guided(null,found);
    assert.deepEqual([carry.includes("音のそばへ"),carry.endsWith("帰りの池にもついてきます。"),!!en[carry]],[found.length<3,true,true]);
  }
  assert.ok(names.every(g=>en[g.name]) && en[RULE]);
}
// E90: after a mirror the line that met us on arrival is not said a second time. News of the lights stays until the next
// step, also where the page itself is read first; a new gate is mentioned only while nothing has been read.
{
  const build=vm.runInNewContext([
    "(id,views,english=false)=>{",
    "  let hunt=null,room=null,view=null,player,near=-1,nearAt=0,stops=[],trail=[],target=null,doors=[],notice='',committed=false,call=0,firstReply='',clock=7,shown;",
    "  const state={id,steps:3,cycle:0,visits:{},stars:{seen:new Set()},waiting:null}, Preferences={walk:{}}, Locale={english}, said=[], nothing=()=>{};",
    "  const tr=t=>english ? en[t]||t : t;",
    "  const el=()=>({dataset:{},replaceChildren:nothing,setAttribute:nothing,removeAttribute:nothing,showModal:nothing,focus:nothing}), $=el, labels=el(), dialog=el(), heading=el(), canvas=null, ctx=null;",
    "  const document={documentElement:{lang:'ja'},body:{classList:{add:nothing}}}, performance={now:()=>9}, requestAnimationFrame=nothing;",
    "  const [sleepFrame,releaseInput,ripen,lean,label,sound,tune,still,paintHollow,place,describe,resize,wake]=Array(13).fill(nothing), baseTones=()=>[], marker=button=>({button}), gauges=()=>shown.news||'', furnish=map=>map, speak=(...what)=>said.push(what);",
    "  const choicesEl={querySelectorAll:()=>[{classList:{contains:name=>name===(shown.echo ? 'echo':shown.opened ? 'newly':'')}}]};",
    "  const page=()=>shown.lines.map(([text,landing,knot])=>({textContent:tr(text),dataset:{},classList:{contains:()=>false},",
    "    getAttribute:name=>name==='data-landing' ? tr(landing)||null : name==='data-knot' ? knot||null:null,hasAttribute:()=>false}));",
    "  const sceneEl={get lastElementChild(){return shown.verdict ? {hasAttribute:()=>true,textContent:shown.verdict}:null;},",
    "    querySelector:name=>page().find(p=>p.getAttribute(name.slice(1,-1))),",
    "    querySelectorAll:name=>page().filter(p=>!name.includes(':not([data-knot])') || !p.getAttribute('data-knot'))};",
    extract(/  const sentences = .*/),cut(walk,/const MIRROR_ASKS=.*/),...["plain","shoreVoice","spoken","gatherTale","build"].map(own),
    "  for(shown of views)build();",
    "  return {told:[room.reply,...room.tale.map(p=>p.t)],opening:spoken(),said};",
    "}"
  ].join("\n"),{Hollow:world,DATA:{nodes},en});
  const lines=[["長い廊下を渡って、窓の無い部屋に着いた。","廊下の先は、窓の無い部屋。"],["壁の時計だけが、まだ動いている。"]];
  const {told}=build("Q",[{echo:true,lines},{verdict:"視た。",lines}]);
  assert.equal(told[0],"視た。");
  // The question already stands in the small print. Asking for the next line brings a new one.
  assert.ok(build("Q",[{echo:true,lines}]).told.length>1 && !build("Q",[{echo:true,lines}]).told.some(t=>t.includes("今夜、見たのは")),"the question is told twice");
  assert.ok(told.includes(lines[1][0]) && !told.some(t=>t.includes("廊下")),"the arrival is told twice: "+told);
  const news=(id,view)=>[...build(id,[{lines,...view}]).said.flat()];
  for(const id of ["B","below"])assert.deepEqual(news(id,{news:"灯った。"}),["灯った。",Infinity],"the news is lost in "+id);
  assert.deepEqual([news("B",{opened:true}),news("below",{opened:true}),news("B",{news:"灯った。",lines:[["星","星","C"]]})],[["新しい門が、ひとつ開いている。",Infinity],[],[]]);

  // E91: the real second-night detour puts its own beat before the star.
  // Test the caption as well as the page. Each answer belongs on it exactly once.
  const state={cycle:1,visits:{A:2},legacy:{detoursSeen:[],surfaceBounces:0,maxRank:26}};
  const route=vm.runInNewContext([
    extract(/  function mulberry32\([\s\S]*?\n  \}/),extract(/  function hashStr\(.*/),
    extract(/  const DETOURS = \[[\s\S]*?  const Route = \(\(\) => \{[\s\S]*?\n  \}\)\(\);/),"Route"
  ].join("\n"),{state,Audio:{setAxis(){}}});
  route.resolve("A",nodes.A.choices.find(c=>c.to==="B"));
  const beat=state.resistBeat, detours=Object.keys(nodes).filter(id=>id.startsWith("det_"));
  assert.ok(beat.landing && en[beat.landing] && detours.length);
  for(const english of [false,true])for(const {id,to,line} of crossings) {
    const tr=t=>english ? en[t]:t;
    const side=to.startsWith("det_");
    for(const room of side ? detours:[to]) {
      const page=[[line.t,line.landing,id],...nodes[room].lines.map(l=>[l.t])];
      if(side)page.unshift([beat.t,beat.landing]);
      const {opening,told}=build(room,[{lines:page}],english);
      const answer=tr(line.t), spoken=[opening,...told.slice(1)].join("\n");
      assert.ok(opening.startsWith((side ? tr(beat.landing)+"\n":"")+answer),room+" loses "+id);
      assert.equal(spoken.split(answer).length,2,room+" repeats "+id);
      assert.ok(spoken.includes(tr(places[room][2])),room+" loses the place after "+id);
    }
  }
  const long="ほし".repeat(32);
  const overflow=build("det_mirror",[{lines:[[beat.t,beat.landing],[long,long,"C"]]}]);
  assert.equal(overflow.opening,beat.landing);
  assert.equal(overflow.told[1],long,"a longer translation must survive in the very next line");
}
// E90: at the rim of an island a push finds the bridge that leads that way, and no bridge that leads elsewhere.
{
  let seed=7, dead=0, led=0;
  for(const id of Object.keys(nodes)) {
    const map=plan(id,nodes[id].choices.length,1), ends=map.lanes.flatMap(l=>[[l.a,l.b],[l.b,l.a]]);
    for(let n=0,p=map.spawn,q;n<80;n++,p=q) {
      const [x,y]=[[0,-1],[0,1],[-1,0],[1,0]][(seed=seed*48271%2147483647)>>8&3];
      const ways=ends.filter(([s])=>length(p,s)<=s.r).map(([s,e])=>((e.x-s.x)*x+(e.y-s.y)*y)/length(s,e));
      q=p;for(let i=0;i<24;i++)q=move(map,q,x*.09,y*.09,x||1);
      if(ways.some(along=>along>.25) && length(p,q)<.02)dead++;
      if(ways.length && ways.every(along=>along<.15) && (q.x-p.x)*x+(q.y-p.y)*y<-.05)led++;
    }
  }
  assert.deepEqual([dead,led],[0,0]);
}
// E90: it rains alike on the walk and on the page, twice over in the room of two rains. The lamps of the kept ways share one painted glow.
{
  const drops=vm.runInNewContext("(map)=>{ let n=0; const w=390,moon='',gold='',stroke=()=>{n++;};\n"+extract(/    function rainfall\(time,H\) \{[\s\S]*?\n    \}/)+"\nrainfall(1,300); return n; }",{Math});
  const wet=Object.keys(nodes).map(id=>plan(id,nodes[id].choices.length,1)).filter(map=>{
    const n=drops(map);assert.equal(n,map.style!=="rain" || map.id==="H_reso" ? 0:map.id==="H_other" ? 150:100,map.id);return n; });
  assert.ok(wet.length>1);
  assert.equal(js.match(/\n      rainfall\(time,/g)?.length,2,"the rain falls on one of the two pictures only");
  const lit=vm.runInNewContext("frames=>{ let glim=null,halos=0,drawn=0; const layer=()=>({getContext:()=>c}), use=x=>x, halo=()=>{halos++;}, screen=p=>p, unit=9, still=true, time=9, stroke=()=>{}, shape=stroke, gold='', dark='', ctx={drawImage(){drawn++;}}, map={home:true,stones:Array(6).fill({x:0,y:0,r:1})}; let c=ctx; while(frames--){\n"+
    extract(/      if\(map\.home && !glim\) \{[\s\S]*?\n      \}\n      if\(map\.home\)map\.stones[\s\S]*?\n      \}\);/)+"\n} return [halos,drawn]; }",{Math});
  assert.deepEqual([...lit(3)],[1,15]);
}
console.log("hollow smoke PASS ("+Object.keys(nodes).length+" rooms, "+styles.size+" palettes, "+
  forms.size+" layouts, "+memories.size+" memories, "+walks+" walks, "+
  (4*Object.keys(nodes).length+1)+" timed walks)");
