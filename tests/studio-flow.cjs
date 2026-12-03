const assert=require("node:assert/strict"),E=require("../studio-flow.js");
const g=E.sample();assert.deepEqual(E.audit(g),[]);let s=E.start(g);assert.equal(s.node,"birth");s=E.pick(g,s,"continue");assert.equal(s.pending.count,0);for(let i=0;i<29;i++)s=E.tick(g,s);assert.equal(s.node,"birth");assert.equal(s.values.age,29);s=E.tick(g,s);assert.equal(s.node,"work");assert.equal(s.values.age,30);s=E.pick(g,s,"continue");assert.equal(s.values.money,10000);assert.equal(s.node,"death");assert.equal(s.done,true);
const h=E.sample();h.edges[0].play.fail=null;assert.ok(E.audit(h).some(x=>x.code==="fail"));h.edges[0].play.fail={kind:"node",to:"death"};let z=E.pick(h,E.start(h),"continue");assert.equal(z.node,"death");assert.equal(z.done,true);h.nodes[0].play.choices[0].effects=[{variable:"age",op:"add",value:30}];z=E.pick(h,E.start(h),"continue");assert.equal(z.node,"work");assert.equal(z.values.age,30);assert.equal(z.history[0].passed,true);h.play.variables=h.play.variables.filter(v=>v.id!=="age");assert.ok(E.audit(h).some(x=>x.code==="condition"));assert.ok(E.audit(h).some(x=>x.code==="effect"));const k=E.sample();k.edges[0].play.conditions=[{variable:"age",op:"gte",value:30},{variable:"money",op:"gte",value:0}];k.edges[0].play.mode="any";assert.equal(E.pick(k,E.start(k),"continue").node,"work");k.edges[0].play.mode="all";assert.ok(E.pick(k,E.start(k),"continue").pending);k.edges[0].play.fail={kind:"retry"};k.nodes[0].play.choices[0].effects=[{variable:"money",op:"add",value:10}];z=E.pick(k,E.start(k),"continue");assert.equal(z.values.money,0);assert.equal(z.history[0].rolledBack,true);
const typed=E.sample();typed.play.variables.push({id:"name",name:"ชื่อ",type:"text",initial:""},{id:"job",name:"งาน",type:"boolean",initial:false},{id:"status",name:"สถานะ",type:"enum",options:["โสด","แฟน"],initial:"โสด"},{id:"items",name:"ของ",type:"list",initial:[]});typed.nodes[0].play.choices[0].effects=[{variable:"name",op:"set",value:"สมชาย"},{variable:"job",op:"set",value:true},{variable:"status",op:"set",value:"แฟน"},{variable:"items",op:"append",value:"หนังสือ"},{variable:"age",op:"add",value:30}];z=E.pick(typed,E.start(typed),"continue");assert.equal(z.values.name,"สมชาย");assert.equal(z.values.job,true);assert.equal(z.values.status,"แฟน");assert.deepEqual(z.values.items,["หนังสือ"]);assert.equal(z.node,"work");assert.equal(E.start(typed).values.age,0);console.log("Studio Flow: birth/work/death, typed effects, AND/OR, fail routes, wait, retry, missing references passed");
const mid=E.sample();mid.edges[0].play.fail=null;let m=E.startAt(mid,"work",{age:55,money:100});assert.equal(m.values.age,55);m=E.pick(mid,m,"continue");assert.equal(m.node,"death");assert.equal(m.values.money,10100);assert.equal(m.done,true);assert.equal(mid.play.variables[1].initial,0);
{
 const graph=E.sample();
 const age=E.getVar(graph,"age");
 const edge=graph.edges[0];
 edge.play.conditions=[{gate:"age"},{gate:"money"}];
 age.gate={op:"gte",value:10};
 E.getVar(graph,"money").gate={op:"gte",value:50};
 graph.nodes[0].play.choices[0].effects=[{variable:"age",op:"add",value:10},{variable:"money",op:"add",value:-10}];
 edge.play.mode="any";
 let round=E.pick(graph,E.start(graph),"continue");
 assert.equal(round.node,"work");
 assert.equal(round.values.money,-10);
 edge.play.mode="all";
 assert.ok(E.pick(graph,E.start(graph),"continue").pending);
 age.gate.value=11;
 edge.play.mode="any";
 round=E.pick(graph,E.start(graph),"continue");
 assert.equal(E.tick(graph,round).node,"work");
 edge.play.fail=null;
 assert.ok(E.audit(graph).some(issue=>issue.code==="fail"));
 edge.play.conditions=[{gate:"future"}];
 assert.ok(E.audit(graph).some(issue=>issue.code==="condition"));
 graph.play.variables.push({id:"future",name:"ชื่อ",type:"text",initial:"มะลิ",gate:{op:"eq",value:"มะลิ"}});
 edge.play.fail={kind:"end"};
 assert.equal(E.pick(graph,E.start(graph),"continue").node,"work");
}

{
// Discover only configured people; unlocks, duplicate evidence and negative weights.
const g=E.sample();g.play.advanced={people:{iris:{name:"อริส",role:"secret",introRole:"เลขา",introBio:"รู้จักกันมานาน",profileUnlocks:{fact:"ข้อมูลใหม่"},authorNotes:"secret",tags:["จีบได้"]},pakin:{name:"ภาคิน",tags:["ผู้ต้องสงสัย"]}},evidenceDefinitions:{a:{name:"A",personWeights:{pakin:3}},b:{name:"B",personWeights:{pakin:-2}}}};
g.nodes[0].play.characterEvents=[{person:"iris"}];g.edges[0].play.conditions=[];g.edges[0].play.cutscenes={pass:[{type:"story",characterEvents:[{person:"pakin"}]}]};g.nodes[1].play.characterEvents=[{person:"iris",unlock:"fact"}];
let s=E.start(g);assert.deepEqual(E.characterChanges(g,null,s),[{id:"iris",kind:"new"}]);assert.equal(E.characterProfiles(g,s,[])[0].role,"เลขา");assert.equal(E.characterProfiles(g,s,[])[0].authorNotes,undefined);assert.equal(E.characterProfiles(g,s,[])[0].facts.length,0);
const next=E.pick(g,s,"continue");assert.deepEqual(E.characterChanges(g,s,next),[{id:"iris",kind:"update"},{id:"pakin",kind:"new"}]);assert.equal(E.characterProfiles(g,next,["a","a","b"])[1].links.length,2);assert.equal(E.characterProfiles(g,next,["a","a","b"])[1].weight,1);assert.equal(E.characterProfiles(g,next,[])[0].facts[0].text,"ข้อมูลใหม่");
}

{
const g=E.sample();g.play.variables.push({id:"energy",name:"พลังงาน",type:"number",initial:50,min:0,max:100});g.play.chapterEnergy={variable:"energy",chapters:[{id:"first",name:"สนามบิน",budget:100},{id:"second",name:"งานศพ",budget:100}]};g.nodes[0].play.chapter="first";g.nodes[1].play.chapter="second";g.nodes[0].play.choices[0].energyCost=75;g.nodes[0].play.choices[0].effects=[];g.nodes[0].play.kind="question";g.nodes[0].play.choices.push({id:"exit",label:"ออก",energyFallback:true,energyCost:0,effects:[]});g.edges[0].play.conditions=[];g.edges.push({id:"energyExit",from:"birth",to:"work",type:"next",play:{choice:"exit",mode:"all",conditions:[]}});assert.deepEqual(E.audit(g),[]);let s=E.start(g);assert.equal(s.values.energy,100);s=E.pick(g,s,"continue");assert.equal(s.chapterGate.passed,true);assert.equal(s.history[0].after.energy,25);s=E.advanceChapter(g,s);assert.equal(s.node,"work");assert.equal(s.values.energy,100);let low=E.startAt(g,"birth",{energy:0});assert.deepEqual(E.playerChoices(g,low).map(x=>x.id),["exit"]);assert.throws(()=>E.pick(g,low,"continue"),/พลังงานไม่เพียงพอ/);const escaped=E.advanceChapter(g,E.pick(g,low,"exit"));assert.equal(escaped.values.energy,100);assert.equal(escaped.node,"work");assert.equal(E.available(g,E.start(g),g.nodes[0].play.choices[1]),false);
g.edges[1].to="birth";g.nodes[1].play.choices[0].energyCost=20;g.nodes[1].play.kind="question";g.nodes[1].play.choices.push({id:"finish",label:"จบ",energyFallback:true,energyCost:0,effects:[]});g.edges.push({id:"finish",from:"work",to:"death",type:"next",play:{choice:"finish",mode:"all",conditions:[]}});assert.ok(E.audit(g).some(x=>x.code==="chapter_backward"));g.play.chapterEnergy.chapters.forEach(c=>c.parallelGroup="parallel");assert.deepEqual(E.audit(g),[]);s=E.advanceChapter(g,E.pick(g,E.start(g),"continue"));assert.equal(s.values.energy,25);s=E.advanceChapter(g,E.pick(g,s,"continue"));assert.equal(s.node,"birth");assert.equal(s.values.energy,5);assert.deepEqual(E.playerChoices(g,s).map(x=>x.id),["exit"]);s=E.advanceChapter(g,E.pick(g,s,"exit"));assert.equal(s.values.energy,5);console.log("Chapter energy: gate, reset, forbidden backward, parallel shared balance and exhaustion exit passed");
}

{
const g=E.sample();g.play.variables.push({id:"energy",name:"พลังงาน",type:"number",initial:100,min:0,max:100});g.play.chapterEnergy={variable:"energy",chapters:[{id:"first",name:"งานศพ",budget:100}]};const n=g.nodes[0];n.play.chapter="first";n.play.kind="question";n.play.choices[0].energyCost=5;g.edges[0].play.conditions=[];g.edges[0].play.fail=null;g.nodes[2].title="GAME OVER";g.nodes[2].play.failureEnding=true;n.play.choices.push({id:"danger",label:"เปิดเผย",energyCost:1,effects:[]},{id:"exit",label:"กลับ",energyCost:0,energyFallback:true,effects:[]});g.edges.push({id:"danger",from:"birth",to:"death",type:"next",play:{choice:"danger",mode:"all",conditions:[]}},{id:"exit",from:"birth",to:"work",type:"next",play:{choice:"exit",mode:"all",conditions:[]}});assert.deepEqual(E.audit(g),[]);for(let i=0;i<5;i++){const s=E.startAt(g,"birth",{energy:i}),cs=E.playerChoices(g,s);assert.ok(cs.some(c=>c.id==="exit"&&E.available(g,s,c)));assert.ok(cs.length<=4);assert.equal(E.advanceChapter(g,E.pick(g,s,"exit")).node,"work")}const s=E.startAt(g,"birth",{energy:5});assert.equal(E.available(g,s,n.play.choices[2]),false);assert.equal(E.guaranteedLoss(g,n,n.play.choices[1]),true);console.log("Safe exhaustion exit: voluntary Game Over never blocks safe exit at energy 0–4");
}


// Direct stat checks: diminishing returns, independent pity and reset.
{
const g=E.sample();g.play.variables.push({id:"charm",name:"เสน่ห์",type:"number",initial:50,min:0,max:100},{id:"wit",name:"ไหวพริบ",type:"number",initial:50,min:0,max:100});
const e=g.edges[0];e.play.conditions=[];e.play.chance={var:"charm"};e.play.fail={kind:"node",to:"birth"};
assert.deepEqual(E.audit(g),[]);
for(const [v,p] of [[0,30],[10,38],[40,62],[50,70],[60,78],[70,86],[80,90.66666666666667],[90,95.33333333333333],[100,100]])assert.ok(Math.abs(E.statChance(v)-p)<1e-9);
for(let i=1;i<=100;i++)assert.ok(E.statChance(i)>=E.statChance(i-1));
let s=E.start(g);let seed=0;while(((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296<.99)seed++;
for(const expected of [70,80,90]){s.world.seed=seed;s=E.pick(g,s,"continue");assert.equal(s.history.at(-1).randomCheck.chance,expected);assert.equal(s.history.at(-1).passed,false);assert.notEqual(s.world.seed,seed)}
assert.equal(s.world.statMisses.charm,3);assert.equal(s.world.statMisses.wit,undefined);
e.play.chance={var:"wit"};s.world.seed=seed;s=E.pick(g,s,"continue");assert.equal(s.history.at(-1).randomCheck.chance,70);assert.equal(s.world.statMisses.wit,1);
e.play.chance={var:"charm"};s.world.seed=seed;s=E.pick(g,s,"continue");assert.equal(s.history.at(-1).randomCheck.chance,100);assert.equal(s.history.at(-1).passed,true);assert.equal(s.world.statMisses.charm,0);assert.equal(s.world.statMisses.wit,1);assert.equal(s.node,"work");
console.log("Stat chance curve, independent pity and reset passed");
}


// Voluntary replay restores the start-of-chapter checkpoint, not a second reward.
{
const g=E.sample();g.play.variables.push({id:"energy",name:"energy",type:"number",initial:100,min:0,max:100},{id:"charm",name:"charm",type:"number",initial:50,min:0,max:100});
g.play.chapterEnergy={variable:"energy",upgradeVariables:["charm"],chapters:[{id:"first",name:"first",budget:100,upgradePoints:20},{id:"second",name:"second",budget:100}]};
g.nodes[0].play.chapter="first";g.nodes[1].play.chapter="second";g.nodes[0].play.kind="question";g.nodes[0].play.choices[0].energyCost=10;g.nodes[0].play.choices[0].effects=[{variable:"money",op:"add",value:50}];g.edges[0].play.conditions=[];g.edges[0].play.fail=null;
g.nodes[0].play.choices.push({id:"exit",label:"exit",energyFallback:true,energyCost:0,effects:[]});g.edges.push({id:"exit",from:"birth",to:"work",type:"next",play:{choice:"exit",mode:"all",conditions:[]}});
let s=E.start(g);s=E.confirmChapterUpgrade(g,s,{charm:20});s=E.pick(g,s,"continue");assert.equal(s.chapterGate.passed,true);assert.equal(s.values.money,50);assert.equal(s.values.energy,90);
let replay=E.advanceChapter(g,s,true);assert.equal(replay.node,"birth");assert.equal(replay.chapterGate,undefined);assert.equal(replay.values.money,0);assert.equal(replay.values.energy,100);assert.equal(replay.values.charm,70);assert.equal(E.upgradeInfo(g,replay),null);assert.equal(replay.history.length,0);assert.equal(replay.chapterProgress.intro,true);
replay=E.pick(g,replay,"continue");assert.equal(replay.values.money,50);assert.equal(E.advanceChapter(g,replay).node,"work");
console.log("Voluntary chapter replay restores score, energy, history, and preserves allocated upgrade once");
}
