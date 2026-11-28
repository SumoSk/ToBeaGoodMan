const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{const browser=await chromium.launch({headless:true});try{const context=await browser.newContext({viewport:{width:1500,height:950}}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.type()==="prompt"?d.accept(d.defaultValue()):d.accept());await context.addInitScript(()=>{sessionStorage.setItem("life-story-studio.admin.session.v1",JSON.stringify({token:"local-browser-fixture",expires_at:"2099-01-01T00:00:00Z"}))});
await page.route("**/functions/v1/life-story-studio-admin",async route=>{const req=route.request(),headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"POST, OPTIONS"};if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});assert.equal(req.postDataJSON().action,"status");return route.fulfill({status:200,headers,json:{role:"ADMIN"}})});
await page.goto("http://127.0.0.1:8765/story-map.html");await page.waitForFunction(()=>!document.documentElement.hasAttribute("data-studio-lock"));await page.locator("#tab-sql-quick").click();const fileInput=page.locator("#sql-file");await fileInput.setInputFiles({name:"probe.sql",mimeType:"application/sql",buffer:Buffer.from("SELECT 1;")});await page.waitForFunction(()=>document.querySelector("#sql-input").value==="SELECT 1;");assert.equal(await page.locator("#sql-apply").isDisabled(),true);assert.match(await page.locator("#sql-file-name").innerText(),/probe.sql/);await page.locator("#sql-target").selectOption({label:"ทั้งโครงการ"});assert.equal(await page.locator("#sql-input").inputValue(),"SELECT 1;");assert.equal(await page.locator("#sql-apply").isDisabled(),true);await page.evaluate(()=>document.querySelector("#sql-studio").hidden=true);await page.locator('.flow-node[data-node-id="birth"] .flow-node-head').click();await page.getByRole("button",{name:"ไอเดีย / งาน",exact:true}).click();assert.match(await page.locator("#inspect").innerText(),/โน้ตส่งงาน/);await page.getByRole("button",{name:"รายละเอียด",exact:true}).click();await page.getByLabel("เพิ่มแท็ก").fill("วัยเด็ก,ครอบครัว");await page.getByLabel("เพิ่มแท็ก").press("Enter");assert.match(await page.locator("#inspect").innerText(),/วัยเด็ก/);assert.match(await page.locator("#inspect").innerText(),/ครอบครัว/);await page.getByRole("button",{name:"เรื่องราว",exact:true}).last().click();assert.match(await page.locator("#inspect").innerText(),/บล็อกไอเดีย/);await page.locator("#flow-preview").click();const info=page.locator(".flow-preview-dialog");assert.match(await info.innerText(),/แผนผังอ้างอิง/);await info.getByRole("button",{name:"เปิดตัวอย่างที่เล่นได้",exact:true}).click();await page.locator(".flow-node").first().waitFor();assert.equal(await page.locator(".flow-node").count(),3);const birth=page.locator('.flow-node[data-node-id="birth"]');assert.equal(await birth.locator(".flow-port-row").count(),0);const closedHeight=await birth.evaluate(n=>n.offsetHeight);await birth.locator(".flow-answer-toggle").click();assert.equal(await birth.locator(".flow-port-row").count(),1);assert.ok(await birth.evaluate(n=>n.offsetHeight)>closedHeight);assert.ok(await birth.evaluate(n=>n.lastElementChild.getBoundingClientRect().bottom<=n.getBoundingClientRect().bottom+1));await birth.locator(".flow-answer-toggle").click();assert.equal(await birth.locator(".flow-port-row").count(),0);await page.locator('[data-tab="TEST PLAY"]').click();await page.getByRole("button",{name:"เริ่มทดลองเล่น",exact:true}).click();await page.getByRole("button",{name:"ดำเนินชีวิตต่อ",exact:true}).click();await page.getByRole("button",{name:"เดินเวลา / เพิ่มค่า 1 รอบ",exact:true}).click();assert.equal(await page.locator(".flow-round-stats").first().getAttribute("open"),null);await page.locator(".flow-round-stats summary").first().click();await page.getByRole("button",{name:"ดูทุกถัง",exact:true}).click();assert.match(await page.locator(".flow-game").innerText(),/อายุ\s*1/);await page.getByRole("button",{name:"รอจนผ่านหรือถึงจำนวนรอบสูงสุด",exact:true}).click();assert.match(await page.locator(".flow-game").innerText(),/อายุ\s*30/);assert.match(await page.locator(".flow-game h2").innerText(),/ทำงาน/);await page.getByRole("button",{name:"ดำเนินชีวิตต่อ",exact:true}).click();assert.match(await page.locator(".flow-game").innerText(),/เงิน\s*10000/);assert.match(await page.locator(".flow-game").innerText(),/จบเกม/);
await page.locator('[data-tab="STORY"]').click();await page.getByRole("button",{name:"ลองเล่น ทำงาน",exact:true}).click();const mini=page.locator(".flow-preview-dialog");await mini.waitFor();assert.match(await mini.locator(".flow-game h2").innerText(),/ทำงาน/);await mini.getByRole("button",{name:"ดำเนินชีวิตต่อ",exact:true}).click();await mini.locator(".flow-round-stats summary").first().click();await mini.getByRole("button",{name:"ดูทุกถัง",exact:true}).click();assert.match(await mini.locator(".flow-game").innerText(),/เงิน\s*10000/);assert.match(await mini.locator(".flow-game").innerText(),/จบเกม/);await mini.getByRole("button",{name:"ปิด",exact:true}).click();await page.locator('.flow-node[data-node-id="birth"] .flow-node-head').click();await page.getByRole("button",{name:"แก้เส้นเชื่อม → ทำงาน",exact:true}).click();await page.locator("#inspect label").filter({hasText:"กรณีไม่ผ่าน"}).locator("select").selectOption("");await page.locator('[data-tab="TEST PLAY"]').click();assert.match(await page.locator("#ls-design-panel").innerText(),/ยังไม่ได้กำหนดกรณีไม่ผ่าน/);
await page.locator('[data-tab="STORY"]').click();await page.locator("#flow-preview").click();await page.locator(".flow-preview-dialog").getByRole("button",{name:"▶ ทำงาน",exact:true}).click();await mini.getByRole("button",{name:"ดำเนินชีวิตต่อ",exact:true}).click();assert.match(await mini.locator(".flow-game").innerText(),/จบเกม/);await mini.getByRole("button",{name:"ปิด",exact:true}).click();await page.reload();await page.waitForFunction(()=>!document.documentElement.hasAttribute("data-studio-lock"));await page.getByRole("button",{name:"เกิด → ทำงาน → ตาย",exact:true}).first().click();await page.locator('[data-tab="TEST PLAY"]').click();assert.match(await page.locator("#ls-design-panel").innerText(),/ยังไม่ได้กำหนดกรณีไม่ผ่าน/);
await page.locator('[data-tab="DATABASE"]').click();
await page.getByRole("button",{name:"ดูส่วนกลาง",exact:true}).click();await page.getByRole("button",{name:"+ สร้างถังข้อมูล",exact:true}).click();
const editor=page.locator(".flow-editor");
await editor.getByLabel("รหัสถาวร (อังกฤษ/ตัวเลข/_/-)",{exact:true}).fill("shared_trust");
await editor.getByLabel("ชื่อถัง",{exact:true}).fill("ความสนิทกลาง");
await editor.getByLabel("ค่า",{exact:true}).fill("40");
await editor.getByRole("button",{name:"บันทึกถัง",exact:true}).click();
assert.match(await page.locator("#ls-design-panel").innerText(),/ความสนิทกลาง/);
await page.locator('[data-tab="ENGINE"]').click();
await page.getByRole("button",{name:"+ สร้างกลไก",exact:true}).click();await editor.getByLabel("ชื่อกลไก",{exact:true}).fill("สนิทพอ");await editor.getByRole("button",{name:"+ เงื่อนไข",exact:true}).click();await editor.getByLabel("ถังข้อมูล",{exact:true}).selectOption("shared_trust");await editor.getByLabel("คำสั่ง",{exact:true}).selectOption("gte");await editor.getByLabel("ค่า",{exact:true}).fill("50");await editor.getByLabel("ค่า",{exact:true}).press("Tab");await editor.getByRole("button",{name:"บันทึกกลไก",exact:true}).click();const mech=await page.evaluate(()=>globalThis.StudioDesign.database().mechanisms.find(m=>m.name==="สนิทพอ").id);
const makeGraph=(name,delta)=>({schema:1,title:name,play:{entry:"q",variables:[]},nodes:[{id:"q",title:"คำถาม",type:"decision",x:30,y:30,play:{kind:"question",text:"ทดลอง",end:false,choices:[{id:"answer",label:"ตอบ",effects:[{variable:"shared_trust",op:"add",value:delta}]}]}},{id:"ok",title:"ผ่าน",type:"end",x:400,y:30,play:{kind:"question",end:true,choices:[]}},{id:"no",title:"ไม่ผ่าน",type:"end",x:400,y:250,play:{kind:"question",end:true,choices:[]}}],edges:[{id:"e",from:"q",to:"ok",type:"next",play:{choice:"answer",mode:"all",conditions:[{mechanism:mech}],fail:{kind:"node",to:"no"}}}]});
for(const [name,delta,expected,target] of [["ทดลอง A",15,55,"ผ่าน"],["ทดลอง B",-10,30,"ไม่ผ่าน"]]){
 await page.locator('[data-tab="STORY"]').click();
 await page.locator("#flow-new").click();
 await page.locator("#file").setInputFiles({name:"trial.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(makeGraph(name,0)))});
 await page.locator(".flow-node[data-node-id=q]").waitFor();
 await page.locator('.flow-node[data-node-id="q"] .flow-node-head').click();
 const signed=page.getByLabel("คะแนนที่เพิ่ม/ลด (+ หรือ -)",{exact:true});
 await signed.fill(delta>0?"+"+delta:String(delta));
 await signed.press("Enter");
 assert.equal(await page.evaluate(()=>globalThis.StudioFlowAPI.get().nodes.find(n=>n.id==="q").play.choices[0].effects[0].value),delta);
 await page.locator('[data-tab="TEST PLAY"]').click();
 await page.getByRole("button",{name:"เริ่มทดลองเล่น",exact:true}).click();
 await page.getByRole("button",{name:"ตอบ",exact:true}).click();
 await page.locator(".flow-round-stats summary").first().click();await page.getByRole("button",{name:"ดูทุกถัง",exact:true}).click();assert.match(await page.locator(".flow-game").innerText(),new RegExp("ความสนิทกลาง\\s*"+expected));assert.equal(await page.evaluate(()=>globalThis.StudioDesign.database().trial.shared_trust),undefined);
 assert.equal(await page.locator(".flow-game h2").innerText(),target);await page.getByRole("button",{name:"เริ่มรอบใหม่",exact:true}).click();await page.locator(".flow-round-stats summary").first().click();await page.getByRole("button",{name:"ดูทุกถัง",exact:true}).click();assert.match(await page.locator(".flow-game").innerText(),/ความสนิทกลาง\s*40/);
}
await page.reload();await page.waitForFunction(()=>!document.documentElement.hasAttribute("data-studio-lock"));
await page.locator('[data-tab="DATABASE"]').click();await page.getByRole("button",{name:"ดูส่วนกลาง",exact:true}).click();
assert.match(await page.locator("#ls-design-panel").innerText(),/ค่าทดลองที่เคยบันทึก ไม่มี/);
assert.match(await page.locator("#ls-design-panel").innerText(),/ความสนิทกลาง/);
console.log("Browser: shared database creation, central gate, isolated per-workspace rounds and reload passed");
await page.locator('[data-tab="STORY"]').click();const originalMenu=page.locator("#customtabs .workspace-tab-menu").last();const originalLabel=await originalMenu.getAttribute("aria-label");await originalMenu.click();await page.getByRole("button",{name:"คัดลอกแท็บ",exact:true}).click();const duplicateLabel=originalLabel+" · สำเนา";await page.getByRole("button",{name:duplicateLabel,exact:true}).waitFor();await page.getByRole("button",{name:duplicateLabel,exact:true}).click();await page.getByRole("button",{name:"ลบแท็บ",exact:true}).click();assert.equal(await page.getByRole("button",{name:duplicateLabel,exact:true}).count(),0);await page.reload();await page.waitForFunction(()=>!document.documentElement.hasAttribute("data-studio-lock"));assert.equal(await page.getByRole("button",{name:duplicateLabel,exact:true}).count(),0);assert.ok(await page.getByRole("button",{name:originalLabel,exact:true}).count()>=1);await page.locator('[data-tab="DATABASE"]').click();assert.match(await page.locator("#ls-design-panel").innerText(),/ค่าทดลองที่เคยบันทึก ไม่มี/);assert.deepEqual(errors,[]);console.log("Browser: real Studio tabs, sample graph, runtime, condition edit, validation and reload passed");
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
   node.title="เรื่องราวในค่ำคืนนี้";
   node.play.text="คุณพบเอกสารสำคัญบนโต๊ะ และต้องตัดสินใจว่าจะทำอย่างไรต่อไป";
   node.play.choices=Array.from({length:4},(_,i)=>({id:"c"+i,label:["ตรวจสอบเอกสารอย่างละเอียด","ชวนคุยเพื่อสอบถามข้อมูล","เก็บหลักฐานไว้ก่อน","เดินออกจากห้อง"][i],result:"คุณได้รับข้อมูลใหม่ พร้อมเบาะแสที่ช่วยให้เข้าใจเรื่องราวมากขึ้น",effects:[{variable:"intelligence",op:"add",value:5},{variable:"public_cash",op:"add",value:-100},{variable:"evidence",op:"append",value:"จดหมายลับ"}]}));
  }
  g.edges=["birth","work"].flatMap((from)=>Array.from({length:4},(_,i)=>({id:from+i,from,to:from==="birth"?"work":"death",type:"next",play:{choice:"c"+i,mode:"all",conditions:[],fail:null}})));
  StudioFlowUI.preview(g,"birth");
 });
 await page.locator(".studio-game-dialog .vn-full-toggle").click();
 const stage=page.locator(".vn-stage.vn-full");
 await stage.locator(".flow-play-answer").first().click();
 await stage.locator(".studio-game-result").waitFor();
 const reward=stage.locator(".studio-game-result");
 assert.match(await reward.innerText(),/ความฉลาด[\s\S]*\+5/);
 assert.match(await reward.innerText(),/−100/);
 assert.match(await reward.innerText(),/ได้รับ จดหมายลับ/);
 assert.equal(await reward.locator(".studio-game-score-changes").isVisible(),true);
 const bounds=await stage.evaluate(s=>{
  const rect=x=>{const r=x.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
  return {stage:rect(s),result:rect(s.querySelector(".studio-game-result")),scene:rect(s.querySelector(".vn-scene")),answers:[...s.querySelectorAll(".flow-play-answer")].map(rect),overflow:s.scrollWidth>s.clientWidth+1};
 });
 assert.ok(bounds.result.bottom<=bounds.scene.top+1,"Feedback must precede the question");
 assert.ok(!bounds.overflow,"Player must not overflow horizontally");
 for(const a of bounds.answers){assert.ok(a.top>=bounds.stage.top);assert.ok(a.bottom<=bounds.stage.bottom,JSON.stringify({viewport,bounds}));}
 await stage.locator(".vn-full-toggle").click();
 await page.locator(".studio-game-dialog .flow-preview-bar").getByRole("button",{name:"ปิด",exact:true}).click();
}
console.log("Player: desktop and iPhone viewport choices, result order and real rewards passed");
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});