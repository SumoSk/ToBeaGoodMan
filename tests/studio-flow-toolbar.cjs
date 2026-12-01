const {chromium,webkit}=require("playwright"),assert=require("node:assert/strict");
(async()=>{for(const [name,engine] of [["Chromium",chromium],["WebKit",webkit]]){const browser=await engine.launch({headless:true});try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
 await context.addInitScript(()=>sessionStorage.setItem("life-story-studio.admin.session.v1",JSON.stringify({token:"local-browser-fixture",expires_at:"2099-01-01T00:00:00Z"})));
 const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/functions/v1/life-story-studio-admin",route=>{const headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"POST, OPTIONS"};return route.request().method()==="OPTIONS"?route.fulfill({status:204,headers}):route.fulfill({status:200,headers,json:{role:"ADMIN"}})});
 await page.goto("http://127.0.0.1:8765/story-map.html");await page.waitForFunction(()=>!document.documentElement.hasAttribute("data-studio-lock")&&!!window.StudioFlowAPI);
 for(const width of [390,375,820]){await page.setViewportSize({width,height:844});const top=await page.locator("#workspace").evaluate(e=>e.getBoundingClientRect().top);
 for(const id of ["file-menu","module-menu","tools-menu","ai-sql-menu","studio-extra-modules","worktab-menu","chapter-menu","add-menu","edit-menu","view-menu","play-menu"]){
  const trigger=page.locator("#"+id+" > .compact-trigger");await trigger.scrollIntoViewIfNeeded();await trigger.tap();
  const panel=page.locator("#"+id+" > .menu-pop");await panel.waitFor({state:"visible"});
  const hit=await panel.evaluate(p=>{const r=p.getBoundingClientRect(),b=[...p.querySelectorAll("button,a,select")].find(x=>{const a=x.getBoundingClientRect();return a.width>0&&a.height>0&&a.top>=r.top&&a.bottom<=r.bottom});const q=b?.getBoundingClientRect();return {open:p.open&&p.matches(":modal"),left:r.left,right:r.right,width:innerWidth,hit:!!q&&p.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))}});
  assert.ok(hit.open&&hit.left>=0&&hit.right<=hit.width+1&&hit.hit,JSON.stringify({name,width,id,...hit}));assert.equal(await page.locator("#workspace").evaluate(e=>e.getBoundingClientRect().top),top);
  await panel.getByRole("button",{name:"ปิดเมนู",exact:true}).tap();await panel.waitFor({state:"hidden"});
 }
 }
 await page.setViewportSize({width:390,height:844});await page.locator("#module-menu > .compact-trigger").tap();await page.locator('[data-tab="ENGINE"]').tap();assert.equal(await page.locator("body").getAttribute("data-studio-module"),"ENGINE");await page.locator("#module-menu > .compact-trigger").tap();await page.locator('[data-tab="STORY"]').tap();assert.equal(await page.locator("body").getAttribute("data-studio-module"),"STORY");assert.deepEqual(errors,[]);console.log(name+" touch toolbar: every menu visible, hit-tested, no layout shift, module switching passed");
 }finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
