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


/* Live answer type and both route destinations: actual preview, not the graph panel. */
{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 try{
 await p.route("**/live-route-test",r=>r.fulfill({contentType:"text/html; charset=utf-8",body:"<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'></head><body></body></html>"}));
 await p.goto("http://127.0.0.1:8765/live-route-test");
 await p.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});
 await p.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});
 await p.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});
 await p.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
 await p.evaluate(()=>{const g=StudioFlow.sample();g.play.variables.push({id:"charm",name:"เสน่ห์",type:"number",initial:100,min:0,max:100},{id:"wit",name:"ไหวพริบ",type:"number",initial:50,min:0,max:100});const e=g.edges[0];e.play.conditions=[];e.play.fail=null;e.play.cutscenes={pass:[{type:"story",title:"ฉากเดิม",text:"ผลเดิม"}]};globalThis.routeGraph=g;globalThis.routeBefore=JSON.stringify(g);StudioFlowUI.preview(g,"birth",{get:()=>g,edit:fn=>fn(),edge:()=>{throw Error("must not leave live preview")}})});
 const stage=p.locator(".studio-game-dialog .vn-stage");
 async function openEditor(){await stage.locator(".vn-live-choice .vn-live-dot").first().click();await stage.getByRole("button",{name:"✎ แก้คำตอบ",exact:true}).click();const d=stage.locator(".vn-live-editor[open]");await d.getByRole("button",{name:"ลักษณะคำตอบ / เส้นทาง",exact:true}).click();return d}
 let d=await openEditor();await d.getByLabel("ลักษณะคำตอบ",{exact:true}).selectOption("chance");await d.getByLabel("ค่าพลังที่ใช้วัด",{exact:true}).selectOption("charm");await d.getByLabel("ฉากเมื่อสำเร็จ",{exact:true}).selectOption("work");await d.getByLabel("ฉากเมื่อไม่สำเร็จ",{exact:true}).selectOption("death");await d.getByRole("button",{name:"ยกเลิก",exact:true}).click();
 assert.equal(await p.evaluate(()=>JSON.stringify(routeGraph)),await p.evaluate(()=>routeBefore));
 d=await openEditor();await d.getByLabel("ลักษณะคำตอบ",{exact:true}).selectOption("chance");await d.getByLabel("ค่าพลังที่ใช้วัด",{exact:true}).selectOption("charm");await d.getByLabel("ฉากเมื่อสำเร็จ",{exact:true}).selectOption("work");await d.getByLabel("ฉากเมื่อไม่สำเร็จ",{exact:true}).selectOption("death");await d.getByRole("button",{name:"บันทึกการแก้ไข",exact:true}).click();
 assert.deepEqual(await p.evaluate(()=>{const e=routeGraph.edges[0];return [e.to,e.play.fail.to,e.play.chance.var,e.play.cutscenes.pass[0].title]}),["work","death","charm","ฉากเดิม"]);
 assert.equal(await stage.locator(".vn-choice-stat").first().textContent(),"เสน่ห์");
 await stage.locator(".vn-live-choice .vn-live-dot").first().click();await stage.getByRole("button",{name:"⚄ วัดค่าพลัง / เส้นสำเร็จและไม่สำเร็จ",exact:true}).click();d=stage.locator(".vn-live-editor[open]");await d.getByLabel("ค่าพลังที่ใช้วัด",{exact:true}).selectOption("wit");await d.getByRole("button",{name:"บันทึกเส้นทาง",exact:true}).click();assert.equal(await stage.locator(".vn-choice-stat").first().textContent(),"ไหวพริบ");
 assert.deepEqual(await p.evaluate(()=>{const g=routeGraph,e=g.edges[0];return [e.play.chance.var,e.play.fail.to,StudioFlow.audit(g).length]}),["wit","death",0]);
 console.log("Live answer routing: cancel, convert, power, pass/fail destinations, preserve cutscene and refresh preview passed");
 }finally{await p.close()}
}

/* Author registry uses actual graph metadata, not a parallel data store. */
await page.evaluate(()=>{const g=StudioFlow.sample();g.play.advanced={people:{iris:{name:"อริส",introRole:"เลขา"},pakin:{name:"ภาคิน"}},evidenceDefinitions:{letter:{name:"จดหมาย",personWeights:{iris:2}}}};globalThis.registryGraph=g;globalThis.registryApi={get:()=>g,workOwner:()=>g.play.workspace,workspaces:()=>[],edit:fn=>fn()};globalThis.registryHost=document.createElement("section");document.body.append(registryHost);StudioFlowUI.characterTab(registryHost,registryApi)});
assert.equal(await page.locator(".studio-registry-card").count(),2);
await page.locator(".studio-registry-card").filter({hasText:"ภาคิน"}).click();await page.getByLabel("ลิงก์ภาพ HTTPS",{exact:true}).fill("https://example.com/pakin.png");await page.getByLabel("ลิงก์ภาพ HTTPS",{exact:true}).press("Tab");
assert.equal(await page.evaluate(()=>registryGraph.play.advanced.people.pakin.portrait),"https://example.com/pakin.png");
await page.evaluate(()=>StudioFlowUI.evidenceTab(registryHost,registryApi));
assert.equal(await page.locator(".studio-registry-card").count(),1);
await page.getByLabel("ลิงก์ภาพ HTTPS",{exact:true}).fill("https://example.com/letter.png");await page.getByLabel("ลิงก์ภาพ HTTPS",{exact:true}).press("Tab");
assert.equal(await page.evaluate(()=>registryGraph.play.advanced.evidenceDefinitions.letter.sceneImage),"https://example.com/letter.png");
assert.equal(await page.evaluate(()=>registryGraph.play.advanced.evidenceDefinitions.letter.personWeights.iris),2);
await page.getByLabel("รหัสหลักฐานใหม่",{exact:true}).fill("receipt");await page.getByLabel("ชื่อหลักฐานใหม่",{exact:true}).fill("ใบเสร็จ");await page.getByRole("button",{name:"+ สร้างหลักฐาน",exact:true}).click();
assert.equal(await page.evaluate(()=>registryGraph.play.advanced.evidenceDefinitions.receipt.name),"ใบเสร็จ");
await page.evaluate(()=>registryHost.remove());console.log("Author character and evidence registry metadata passed");

/* Real desktop preview: the HUD stays to the left, media is uncropped, long text
   scrolls independently, answers remain visible. No touch-layout changes. */
for(const [width,height] of [[1366,768],[1920,1080],[2560,1440]]){
 const pc=await browser.newPage({viewport:{width,height}});
 try{
 await pc.route("**/desktop-hud-test",route=>route.fulfill({contentType:"text/html",body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"></body></html>'}));
 await pc.goto("http://127.0.0.1:8765/desktop-hud-test");await pc.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});
 await pc.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});await pc.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});await pc.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
 await pc.evaluate(()=>{const g=StudioFlow.sample();g.play.variables.push({id:"intelligence",name:"ความฉลาด",type:"number",initial:50},{id:"wit",name:"ไหวพริบ",type:"number",initial:50},{id:"charm",name:"เสน่ห์",type:"number",initial:50},{id:"public_cash",name:"เงินใช้จ่ายทั่วไป",type:"number",initial:1000000000});g.nodes[0].play.sceneImage="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=";g.nodes[0].play.text="ทดสอบบทสนทนา";StudioFlowUI.preview(g,"birth")});
 await pc.locator(".studio-game-dialog .vn-full-toggle").click();const stage=pc.locator(".studio-game-dialog .vn-stage.vn-full");await stage.waitFor();await stage.locator(".vn-scene-image").evaluate(e=>e.decode());
 const metrics=await stage.evaluate(e=>{const box=s=>e.querySelector(s).getBoundingClientRect(),side=box(".vn-side"),main=box(".vn-main"),image=box(".vn-scene-image"),reading=box(".vn-reading"),answers=box(".vn-answers"),nav=box(".vn-nav");return {side:side.width,left:side.right<=main.left,fit:getComputedStyle(e.querySelector(".vn-scene-image")).objectFit,media:image.height,ordered:image.bottom<=reading.top+2,answers:answers.bottom<=nav.top+2,overflow:e.scrollWidth>e.clientWidth+2}});
 assert.ok(metrics.left&&metrics.side>=185&&metrics.side<=249&&metrics.fit==="contain"&&metrics.media>100&&metrics.ordered&&metrics.answers&&!metrics.overflow,JSON.stringify({width,height,...metrics}));
 const compact=await stage.evaluate(e=>{const mast=e.querySelector(".studio-game-mast"),hud=e.querySelector(".vn-hud"),item=hud.querySelector(".vn-hud-item"),a=item.querySelector("small").getBoundingClientRect(),b=item.querySelector("strong").getBoundingClientRect();return {header:mast.getBoundingClientRect().height,hud:hud.getBoundingClientRect().height,oneLine:Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<3}});
 assert.ok(compact.header<=34&&compact.hud<=112&&compact.oneLine,JSON.stringify(compact));
 const long=await stage.evaluate(e=>{const reading=e.querySelector(".vn-reading"),story=e.querySelector(".studio-game-story");story.textContent=Array(100).fill("ข้อความทดสอบสำหรับบทสนทนายาว").join("\n");reading.scrollTop=reading.scrollHeight;return {scroll:reading.scrollTop,answers:e.querySelector(".vn-answers").getBoundingClientRect().bottom,nav:e.querySelector(".vn-nav").getBoundingClientRect().top}});
 assert.ok(long.scroll>0&&long.answers<=long.nav+2,JSON.stringify(long));console.log("Desktop HUD and media viewport passed",width,height);
 }finally{await pc.close()}
}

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
  console.log("Desktop cutscene: floating 80% viewport, image and video, visible continue button passed");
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

const sharedFixture=await page.evaluate(()=>{
 const g=StudioFlow.sample();g.title="THE HIDDEN HEIR — QA";g.play.workspace="qa_public_studio";g.play.variables.push({id:"intelligence",name:"ความฉลาด",type:"number",initial:50,min:0,max:100},{id:"wit",name:"ไหวพริบ",type:"number",initial:50,min:0,max:100},{id:"charm",name:"เสน่ห์",type:"number",initial:50,min:0,max:100},{id:"energy_current",name:"พลังงานคงเหลือ",type:"number",initial:50,min:0,max:100},{id:"public_cash",name:"เงินใช้จ่ายทั่วไป",type:"number",initial:1000000000},{id:"identity_risk",name:"ความเสี่ยงเปิดเผยตัวตน",type:"number",initial:0,min:0,max:100},{id:"evidence",name:"หลักฐานที่ได้",type:"list",initial:[]},{id:"iris_like",name:"อริส · ความชอบ",type:"number",initial:15,min:0,max:100},{id:"iris_bond",name:"อริส · ความผูกพัน",type:"number",initial:30,min:0,max:100},{id:"iris_trust",name:"อริส · ความไว้วางใจ",type:"number",initial:60,min:0,max:100});
 g.play.advanced={people:{iris:{name:"อริส",age:28,introRole:"เลขาส่วนตัว",introBio:"เพื่อนในวัยเด็ก",tags:["จีบได้"],portrait:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8ZkAAAAASUVORK5CYII=",profileUnlocks:{secret:"ข้อมูลที่ยังไม่เปิดเผย"}}},evidenceDefinitions:{qa:{name:"จดหมายทดสอบ",description:"รายละเอียดจดหมาย",sceneImage:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8ZkAAAAASUVORK5CYII=",personWeights:{iris:1}},unseen:{name:"หลักฐานที่ยังไม่พบ"}}};
 g.nodes[1].play.scenePerson="iris";
 g.nodes[0].play.choices[0].effects=[{variable:"intelligence",op:"add",value:5},{variable:"iris_like",op:"add",value:3},{variable:"public_cash",op:"add",value:-100},{variable:"evidence",op:"append",value:"qa"}];
 g.edges[0].play.conditions=[];g.edges[0].play.fail=null;g.edges[0].play.cutscenes={pass:[{type:"story",title:"พบอริส",text:"อริสแนะนำตัว",characterEvents:[{person:"iris"}]},{type:"response",title:"ผลการตัดสินใจ",showAnswer:true,showScores:true},{type:"story",title:"ขึ้นรถ",text:"ฉากต่อไป"}]};
 return g
});
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:1194,height:834}]){
 for(const mode of ["public","studio"]){
  const q=await browser.newPage({viewport});const errors=[];q.on("pageerror",e=>errors.push(e.message));
  if(mode==="public"){
   await q.route("**/rest/v1/studio_published?**",route=>route.fulfill({status:200,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*"},json:[{project_id:"qa",revision:1,payload:sharedFixture}]}));
   await q.goto("http://127.0.0.1:8765/public-play.html");
  }else{
   await q.goto("http://127.0.0.1:8765/player-test").catch(()=>{});
   await q.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="trial"></main></body></html>');
   await q.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});await q.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});
   await q.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});
   await q.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
   await q.evaluate(g=>{StudioFlowUI.play(document.getElementById("trial"),{get:()=>g})},sharedFixture);
   await q.getByRole("button",{name:"เริ่มทดลองเล่น",exact:true}).click();
  }
  const stage=q.locator(".vn-stage");await stage.locator(".flow-play-answer").first().click();
  await stage.locator(".vn-cutscene-dialog[open]").waitFor();assert.match(await stage.locator(".vn-cutscene-dialog[open]").innerText(),/พบอริส/);await stage.locator(".vn-cutscene-next").click();
  const card=stage.locator(".vn-character-dialog[open]");await card.waitFor();assert.match(await card.innerText(),/อริส/);assert.doesNotMatch(await card.innerText(),/ข้อมูลที่ยังไม่เปิดเผย/);await card.locator(".vn-character-confirm").click();await card.waitFor({state:"detached"});
  await stage.locator(".vn-cutscene-dialog[open]").waitFor();assert.match(await stage.locator(".vn-cutscene-dialog[open]").innerText(),/ผลการตัดสินใจ/);assert.equal(await stage.locator(".vn-cutscene-dialog[open] .vn-cutscene-answer").count(),0,"Selected answer must stay hidden even with legacy showAnswer:true");await stage.locator(".vn-cutscene-next").click();
  const flights=stage.locator(".vn-score-flight-layer");await flights.waitFor();assert.equal(await flights.locator('[data-score-id="intelligence"][data-destination="intelligence"]').count(),1);assert.ok(await flights.locator('[data-score-id="iris_like"]').count()===1);await flights.waitFor({state:"detached"});
  await stage.locator(".vn-cutscene-dialog[open]").waitFor();assert.match(await stage.locator(".vn-cutscene-dialog[open]").innerText(),/ขึ้นรถ/);await stage.locator(".vn-cutscene-next").click();await stage.locator(".vn-cutscene-dialog").waitFor({state:"detached"});
  await stage.locator('[data-character-nav="true"]').click();const dossier=stage.locator(".vn-dossier-list .vn-dossier-card");await dossier.waitFor();assert.match(await dossier.innerText(),/18%/);assert.doesNotMatch(await dossier.innerText(),/ข้อมูลที่ยังไม่เปิดเผย/);
  assert.ok(await dossier.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll(".vn-meter,.vn-track,.vn-person-info")].every(m=>{const b=m.getBoundingClientRect();return b.left>=r.left-1&&b.right<=r.right+1&&b.bottom<=r.bottom+1})}),"Dossier meters must fit inside card");
  await stage.locator('[data-nav-key="evidence"]').click();const evidence=stage.locator(".vn-evidence-card");assert.equal(await evidence.count(),1);assert.match(await evidence.innerText(),/จดหมายทดสอบ/);assert.doesNotMatch(await stage.locator(".vn-extra").innerText(),/หลักฐานที่ยังไม่พบ/);await evidence.getByRole("button",{name:"ดูรูปหลักฐาน จดหมายทดสอบ"}).click();const lightbox=stage.locator(".vn-asset-lightbox[open]");await lightbox.waitFor();assert.equal(await lightbox.locator("img").count(),1);await lightbox.getByRole("button",{name:"✕ ปิด"}).click();await lightbox.waitFor({state:"detached"});assert.deepEqual(errors,[]);await q.close();console.log("Public/studio player parity and acquired evidence image",mode,viewport);
 }
}


const energyFixture=await page.evaluate(()=>{const g=StudioFlow.sample();g.title="QA · ทางออกเมื่อพลังงานเหลือน้อย";g.play.workspace="qa_energy_exit";g.play.variables.push({id:"energy_current",name:"พลังงานคงเหลือ",type:"number",initial:100,min:0,max:100});g.play.chapterEnergy={variable:"energy_current",chapters:[{id:"event",name:"งานศพ",budget:100},{id:"rest",name:"กลับบ้าน",budget:100}]};const [birth,work,death]=g.nodes;birth.title="เริ่มสำรวจ";work.title="พบผู้บริหาร";death.title="พักผ่อน";birth.play={kind:"question",chapter:"event",text:"เลือกกิจกรรม",choices:[{id:"spend",label:"สำรวจงาน",energyCost:99,effects:[]},{id:"leave",label:"กลับก่อน",energyCost:0,effects:[]}]};work.play={kind:"question",chapter:"event",text:"ตัดสินใจ",choices:[{id:"talk",label:"สอบถามต่อ",energyCost:5,effects:[]},{id:"reveal",label:"เปิดเผยตัวตน",energyCost:1,effects:[]},{id:"exit",label:"ขอตัวออกจากงาน",energyCost:0,energyFallback:true,effects:[]}]};death.play={kind:"question",end:true,chapter:"rest",text:"ถึงบ้าน",choices:[]};g.nodes.push({...death,id:"lost",title:"Game Over",play:{kind:"question",end:true,failureEnding:true,text:"แพ้",choices:[]}});g.edges=[["birth","spend","work"],["birth","leave","death"],["work","talk","death"],["work","reveal","lost"],["work","exit","death"]].map(([from,choice,to],i)=>({id:"edge"+i,from,to,type:"next",play:{choice,mode:"all",conditions:[],fail:null}}));return g});
for(const mode of ["public","studio"]){
 const q=await browser.newPage({viewport:{width:390,height:844}}),errors=[];q.on("pageerror",e=>errors.push(e.message));
 if(mode==="public"){
  await q.route("**/rest/v1/studio_published?**",route=>route.fulfill({status:200,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"*"},json:[{project_id:"qa_energy",revision:1,payload:energyFixture}]}));
  await q.goto("http://127.0.0.1:8765/public-play.html");
 }else{
  await q.route("**/energy-test",route=>route.fulfill({contentType:"text/html",body:'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="trial"></main></body></html>'}));
  await q.goto("http://127.0.0.1:8765/energy-test");
  await q.addStyleTag({url:"http://127.0.0.1:8765/studio-flow.css"});await q.addScriptTag({url:"http://127.0.0.1:8765/studio-flow.js"});await q.evaluate(()=>{globalThis.StudioDesign={database:()=>({variables:[],mechanisms:[],trial:{}})}});await q.addScriptTag({url:"http://127.0.0.1:8765/studio-flow-ui.js"});
  await q.evaluate(g=>StudioFlowUI.play(document.getElementById("trial"),{get:()=>g}),energyFixture);await q.getByRole("button",{name:"เริ่มทดลองเล่น",exact:true}).click();
 }
 const stage=q.locator(".vn-stage");const spend=stage.getByRole("button",{name:"สำรวจงาน",exact:true});assert.match(await spend.innerText(),/99/);assert.equal(await spend.locator(".studio-game-letter").count(),0);assert.equal(await spend.locator(".vn-cost-value").innerText(),"99");assert.equal(await spend.locator(".vn-energy-cost").evaluate(e=>e===e.parentElement.firstElementChild),true);assert.ok(await stage.locator(".vn-nav button").first().evaluate(e=>e.getBoundingClientRect().height)>=54);await spend.click();
 const exit=stage.getByRole("button",{name:"ขอตัวออกจากงาน",exact:true});await exit.waitFor();assert.equal(await exit.isEnabled(),true);assert.equal(await stage.locator(".flow-play-answer").count(),2);assert.equal(await stage.getByRole("button",{name:"เปิดเผยตัวตน",exact:true}).isEnabled(),true);
 await stage.locator(".vn-score-flight-layer").waitFor({state:"detached"});await exit.click();await stage.locator(".vn-prose").getByText("ถึงบ้าน",{exact:true}).waitFor();assert.match(await stage.locator(".vn-chapter-label").innerText(),/กลับบ้าน/);assert.match(await stage.locator('[data-score-id="energy_current"]').first().innerText(),/100/);assert.deepEqual(errors,[]);await q.close();console.log("Energy exit and new chapter refill browser test passed",mode);
}


}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
