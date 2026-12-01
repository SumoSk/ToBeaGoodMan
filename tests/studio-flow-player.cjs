const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage();
await page.route("**/player-test",route=>route.fulfill({contentType:"text/html; charset=utf-8",body:'<html><head><meta charset="utf-8"></head><body></body></html>'}));
await page.goto("http://127.0.0.1:8765/player-test");
await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"></body></html>');
await page.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});
await page.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});
await page.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});
await page.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});

const tablet=await browser.newContext({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,deviceScaleFactor:2});
try{
 const tp=await tablet.newPage();
 await tp.route("**/tablet-overlay-test",route=>route.fulfill({contentType:"text/html; charset=utf-8",body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><main class="flow-game vn-stage" data-layout="auto" style="box-sizing:border-box"><div class="vn-body" style="display:flex"><div class="vn-main" style="width:100%"><article class="vn-scene vn-has-image"><img class="vn-scene-image"><div class="vn-reading"><div class="vn-prose"><p class="studio-game-story">Short text</p></div></div></article><div class="vn-answers"><button>Next</button></div></div></div><nav class="vn-nav"><button>Story</button></nav></main></body></html>'}));
 await tp.goto("http://127.0.0.1:8765/tablet-overlay-test");
 await tp.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});
 assert.equal(await tp.evaluate(()=>matchMedia("(any-pointer:coarse)").matches),true);
 for(const full of [false,true]){
  await tp.locator(".vn-stage").evaluate((e,v)=>e.classList.toggle("vn-full",v),full);
  for(const tag of ["img","video"]){
   const metrics=await tp.locator(".vn-scene").evaluate((scene,tag)=>{
    const old=scene.querySelector(".vn-scene-image"),media=document.createElement(tag);media.className="vn-scene-image";old.replaceWith(media);
    const reading=scene.querySelector(".vn-reading"),story=reading.querySelector(".studio-game-story");
    story.textContent="Short text";const shortHeight=media.getBoundingClientRect().height;
    story.textContent=Array(60).fill("Long dialogue to scroll without resizing the image or video.").join("\n\n");
    const a=media.getBoundingClientRect(),b=reading.getBoundingClientRect(),s=scene.getBoundingClientRect();
    reading.scrollTop=reading.scrollHeight;
    return {shortHeight,longHeight:a.height,sceneHeight:s.height,overlayHeight:b.height,fit:getComputedStyle(media).objectFit,position:getComputedStyle(reading).position,scrollTop:reading.scrollTop,bottomGap:s.bottom-b.bottom};
   },tag);
   assert.ok(metrics.longHeight>300,JSON.stringify(metrics));assert.ok(Math.abs(metrics.shortHeight-metrics.longHeight)<2,JSON.stringify(metrics));assert.equal(metrics.fit,"contain");assert.equal(metrics.position,"absolute");assert.ok(metrics.overlayHeight<=metrics.sceneHeight*.45,JSON.stringify(metrics));assert.ok(metrics.scrollTop>0,JSON.stringify(metrics));assert.ok(Math.abs(metrics.bottomGap)<3,JSON.stringify(metrics));
  }
 }
 await tp.setViewportSize({width:834,height:1194});
 assert.notEqual(await tp.locator(".vn-reading").evaluate(e=>getComputedStyle(e).position),"absolute");
 console.log("Tablet landscape overlay: image/video unchanged for short and long text, scrollable dialogue, portrait unchanged");

 await tp.setViewportSize({width:1194,height:834});
 await tp.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});
 await tp.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});
 await tp.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
 await tp.evaluate(()=>{
  const g=StudioFlow.sample();
  const n=g.nodes.find(n=>n.id==="birth");
  n.play.sceneImage="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=";
  n.play.text=Array(70).fill("Long dialogue.").join("\n\n");
  StudioFlowUI.preview(g,"birth");
 });
 await tp.locator(".studio-game-dialog .vn-full-toggle").click();
 const trial=tp.locator(".studio-game-dialog .vn-stage.vn-full"),toggle=trial.locator(".vn-reading-toggle");
 await toggle.waitFor();
 assert.equal(await toggle.getAttribute("aria-expanded"),"true");
 const measure=()=>trial.locator(".vn-scene.vn-has-image").evaluate(s=>({media:s.querySelector(".vn-scene-image").getBoundingClientRect().height,reading:s.querySelector(".vn-reading").getBoundingClientRect().height,scene:s.getBoundingClientRect().height}));
 const expanded=await measure();
 await toggle.click();
 assert.equal(await toggle.getAttribute("aria-expanded"),"false");
 const compact=await measure();
 assert.ok(expanded.reading>compact.reading+30,JSON.stringify({compact,expanded}));
 assert.ok(Math.abs(expanded.media-compact.media)<2,JSON.stringify({compact,expanded}));
 await toggle.click();
 assert.equal(await toggle.getAttribute("aria-expanded"),"true");
 const restored=await measure();
 assert.ok(Math.abs(restored.reading-expanded.reading)<2,JSON.stringify({expanded,restored}));
 console.log("Tablet dialogue toggle: expanded initially, collapses and reopens without resizing media");

}finally{await tablet.close()}


const editPage=await browser.newPage({viewport:{width:1194,height:834}});
try{
 await editPage.route("**/next-scene-test",route=>route.fulfill({contentType:"text/html; charset=utf-8",body:"<!doctype html><html><body></body></html>"}));
 await editPage.goto("http://127.0.0.1:8765/next-scene-test");
 await editPage.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});
 await editPage.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});
 await editPage.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});
 await editPage.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
 await editPage.evaluate(()=>{const g=StudioFlow.sample();g.edges[0].play.conditions=[];g.edges[0].play.fail=null;globalThis.editGraph=g;globalThis.beforeEdges=JSON.stringify(g.edges);StudioFlowUI.preview(g,"birth",{get:()=>g,edit:fn=>fn()})});
 await editPage.locator(".studio-game-dialog .vn-full-toggle").click();
 const stage=editPage.locator(".vn-stage.vn-full");
 async function openRoute(){await stage.locator(".vn-live-choice .vn-live-dot").first().click();await stage.getByRole("button",{name:/↪ แก้ฉากถัดไป/}).click();return stage.locator(".vn-live-editor[open]")}
 const metadata=await editPage.evaluate(()=>JSON.stringify(editGraph.edges[0].play));
 let editor=await openRoute();await editor.getByRole("button",{name:"ตาย",exact:true}).click();await editor.getByRole("button",{name:"บันทึกการเชื่อม",exact:true}).click();
 assert.equal(await editPage.evaluate(()=>editGraph.edges[0].to),"death");assert.equal(await editPage.evaluate(()=>JSON.stringify(editGraph.edges[0].play)),metadata);
 editor=await openRoute();await editor.getByText("＋ สร้างฉากใหม่และเชื่อม",{exact:true}).click();await editor.getByLabel("ชื่อฉากใหม่",{exact:true}).fill("ฉากใหม่");await editor.getByLabel("เนื้อเรื่อง / คำถาม",{exact:true}).fill("เนื้อหาฉากใหม่");await editor.getByLabel("คำตอบ 1",{exact:true}).fill("เดินหน้าต่อ");await editor.getByRole("button",{name:"สร้างและเชื่อมฉากใหม่",exact:true}).click();
 assert.equal(await editPage.evaluate(()=>editGraph.nodes.find(n=>n.id===editGraph.edges[0].to).title),"ฉากใหม่");assert.equal(await editPage.evaluate(()=>JSON.stringify(editGraph.edges[0].play)),metadata);assert.equal(await editPage.evaluate(()=>editGraph.nodes.find(n=>n.id==="work").title),"ทำงาน");assert.match(await stage.locator(".vn-prose").innerText(),/เกิด/);
 await stage.locator(".flow-play-answer").first().click();assert.match(await stage.locator(".vn-prose").innerText(),/เนื้อหาฉากใหม่/);console.log("Next-scene routing: retarget existing and create linked scene, original edge metadata intact");
}finally{await editPage.close()}

await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>{const g=StudioFlow.sample();g.play.advanced={people:{iris:{name:"อริส",introRole:"เลขา",introBio:"เพื่อนวัยเด็ก",tags:["จีบได้"],profileUnlocks:{secret:"ข้อมูลภายหลัง"}}}};g.edges[0].play.conditions=[];g.edges[0].play.fail=null;g.edges[0].play.cutscenes={pass:[{type:"story",title:"สนามบิน",text:"พบเลขา",characterEvents:[{person:"iris"}]},{type:"story",title:"หลังพบเลขา",text:"เดินไปที่รถ"}]};StudioFlowUI.preview(g,"birth")});
const dossierStage=page.locator(".studio-game-dialog .vn-stage");
await dossierStage.locator(".flow-play-answer").first().click();
await dossierStage.locator(".vn-cutscene-dialog[open]").waitFor();assert.equal(await dossierStage.locator(".vn-character-dialog").count(),0);
await dossierStage.locator(".vn-cutscene-next").click();
const intro=dossierStage.locator(".vn-character-dialog[open]");await intro.waitFor();assert.match(await intro.innerText(),/อริส/);assert.doesNotMatch(await intro.innerText(),/ข้อมูลภายหลัง/);
await intro.locator(".vn-character-confirm").click();await intro.waitFor({state:"detached"});await dossierStage.locator(".vn-cutscene-dialog[open]").waitFor();assert.match(await dossierStage.locator(".vn-cutscene-dialog[open]").innerText(),/หลังพบเลขา/);await dossierStage.locator(".vn-cutscene-next").click();await dossierStage.locator(".vn-cutscene-dialog").waitFor({state:"detached"});
await dossierStage.locator('[data-character-nav="true"]').click();assert.match(await dossierStage.locator(".vn-dossier-list").innerText(),/อริส/);assert.doesNotMatch(await dossierStage.locator(".vn-dossier-list").innerText(),/ข้อมูลภายหลัง/);
await dossierStage.locator(".vn-dossier-tabs").getByRole("button",{name:"ผู้ต้องสงสัย",exact:true}).click();assert.match(await dossierStage.locator(".vn-dossier-list").innerText(),/ยังไม่มี/);
await page.locator(".studio-game-dialog .flow-preview-bar").getByRole("button",{name:"ปิด",exact:true}).click();await page.locator(".studio-game-dialog").waitFor({state:"detached"});
console.log("Character dossier: exact cut timing, no spoiler and filter passed");
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:375,height:667}]){
 await page.setViewportSize(viewport);
 await page.evaluate(()=>{
  const E=StudioFlow,g=E.sample();
  g.title="ทายาทไร้ตัวตน";
  g.play.variables.push(
   {id:"intelligence",name:"ความฉลาด",type:"number",initial:35},
   {id:"wit",name:"ไหวพริบ",type:"number",initial:30},
   {id:"charm",name:"เสน่ห์",type:"number",initial:35},
   {id:"energy_current",name:"พลังงานคงเหลือ",type:"number",initial:15},
   {id:"public_cash",name:"เงินใช้จ่ายทั่วไป",type:"number",initial:35000},
   {id:"identity_risk",name:"ความเสี่ยงเปิดเผยตัวตน",type:"number",initial:15},
   {id:"evidence",name:"หลักฐานที่ได้",type:"list",initial:[]}
  );
  for(const node of g.nodes.filter(n=>!n.play.end)){
   node.play.kind="question";node.title="07D · เรื่องราวในค่ำคืนนี้";
   node.play.text="คุณพบเอกสารสำคัญบนโต๊ะ และต้องตัดสินใจว่าจะทำอย่างไรต่อไป";
   node.play.choices=Array.from({length:4},(_,i)=>({id:"c"+i,label:["ตรวจสอบเอกสารอย่างละเอียด","ชวนคุยเพื่อสอบถามข้อมูล","เก็บหลักฐานไว้ก่อน","เดินออกจากห้อง"][i],result:"คุณได้รับข้อมูลใหม่ พร้อมเบาะแสที่ช่วยให้เข้าใจเรื่องราวมากขึ้น",effects:[{variable:"intelligence",op:"add",value:5},{variable:"public_cash",op:"add",value:-100},{variable:"evidence",op:"append",value:"จดหมายลับ"}]}));
  }
  g.edges=["birth","work"].flatMap((from)=>Array.from({length:4},(_,i)=>({id:from+i,from,to:from==="birth"?"work":"death",type:"next",play:{choice:"c"+i,mode:"all",conditions:[],fail:null}})));
  StudioFlowUI.preview(g,"birth");
 });
 await page.locator(".studio-game-dialog .vn-full-toggle").click();
 const stage=page.locator(".vn-stage.vn-full");
 assert.equal(await stage.locator(".vn-prose").getByText("เรื่องราวในค่ำคืนนี้",{exact:true}).textContent(),"เรื่องราวในค่ำคืนนี้");
 if(viewport.width===1366){
  for(const tag of ["img","video"]){
   const cut=await stage.evaluate((s,tag)=>{const d=document.createElement("dialog");d.className="vn-cutscene-dialog";d.innerHTML=`<section class="vn-cutscene-panel"><header class="vn-cutscene-heading">Cutscene</header><${tag} class="vn-cutscene-media vn-scene-image"></${tag}><div class="vn-cutscene-reading">Dialogue</div><footer class="vn-cutscene-footer"><button>Continue</button></footer></section>`;s.append(d);d.showModal();const r=d.getBoundingClientRect(),m=d.querySelector(".vn-cutscene-media"),mr=m.getBoundingClientRect(),b=d.querySelector("button").getBoundingClientRect(),result={width:r.width/innerWidth,height:r.height/innerHeight,mediaHeight:mr.height,fit:getComputedStyle(m).objectFit,buttonVisible:b.bottom<=r.bottom+1};d.close();d.remove();return result},tag);
   assert.ok(Math.abs(cut.width-.8)<.02,JSON.stringify(cut));assert.ok(Math.abs(cut.height-.8)<.02,JSON.stringify(cut));assert.ok(cut.mediaHeight>viewport.height*.45,JSON.stringify(cut));assert.equal(cut.fit,"contain");assert.ok(cut.buttonVisible,JSON.stringify(cut));
  }
  console.log("Desktop cutscene: 80% viewport, image and video, visible continue button passed");
 }
 await stage.locator(".flow-play-answer").first().click();
 await stage.locator(".studio-game-result").waitFor();
 const reward=stage.locator(".studio-game-result");
 assert.match(await reward.innerText(),/ความฉลาด[\s\S]*\+5/);
 assert.match(await reward.innerText(),/−100/);
 assert.match(await reward.innerText(),/ได้รับ จดหมายลับ/);
 assert.equal(await reward.locator(".studio-game-score-changes").isVisible(),true);
 const bounds=await stage.evaluate(s=>{
  const rect=x=>{const r=x.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
  return {stage:rect(s),result:rect(s.querySelector(".studio-game-result")),scene:rect(s.querySelector(".vn-scene")),question:rect(s.querySelector(".vn-prose")),answers:[...s.querySelectorAll(".flow-play-answer")].map(rect),overflow:s.scrollWidth>s.clientWidth+1};
 });
 assert.ok(bounds.result.bottom<=bounds.question.top+1,"Feedback must precede the question");
 assert.ok(!bounds.overflow,"Player must not overflow horizontally");
 for(const a of bounds.answers){assert.ok(a.top>=bounds.stage.top);assert.ok(a.bottom<=bounds.stage.bottom,JSON.stringify({viewport,bounds}));}
 const exit=stage.locator(".vn-full-toggle");if(await exit.isVisible())await exit.click();else await stage.locator(".vn-mobile-exit").click();
 await page.locator(".studio-game-dialog .flow-preview-bar").getByRole("button",{name:"ปิด",exact:true}).click();
 await page.locator(".studio-game-dialog").waitFor({state:"detached"});
 console.log("Player viewport passed",viewport);
}
console.log("Player: desktop and iPhone viewport choices, result order and real rewards passed");

}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
