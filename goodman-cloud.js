/* Shared data adapter for TO BE A GOOD MAN. and Life Story Studio.
   A publishable API key is intentionally public. Authorization is enforced by SUMOWEB RLS. */
(function(root){
"use strict";
if(typeof document==="undefined")return;
if(new URLSearchParams(location.search).get("storylab")==="1")document.documentElement.setAttribute("data-studio-lock","");
const URL="https://jeqbyhzbpivscsduwkcj.supabase.co", KEY="sb_publishable_yEaGo1wDqb4qehdi702eMQ_ZqyVcHuf";
const prefix="goodman.cloud.session.v1.";
const get=scope=>{try{return JSON.parse(sessionStorage.getItem(prefix+scope)||"null")}catch(_){return null}};
function set(scope,s){if(s)sessionStorage.setItem(prefix+scope,JSON.stringify(s));else sessionStorage.removeItem(prefix+scope)}
function err(data,res){return new Error(data?.message||data?.msg||data?.error_description||data?.error||("HTTP "+res.status))}
async function request(path,{method="GET",data,token,prefer}={}){
 const headers={apikey:KEY,Accept:"application/json"};
 if(token)headers.Authorization="Bearer "+token;
 if(data!==undefined)headers["Content-Type"]="application/json";
 if(prefer)headers.Prefer=prefer;
 const r=await fetch(URL+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),cache:"no-store"});
 const raw=await r.text();let body=null;try{body=raw?JSON.parse(raw):null}catch(_){body=raw}
 if(!r.ok)throw err(body,r);
 return body;
}
async function signIn(scope,email,password,signup=false){
 const s=await request(signup?"/auth/v1/signup":"/auth/v1/token?grant_type=password",{method:"POST",data:{email,password}});
 if(!s?.access_token)return false;
 set(scope,{access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600),user:s.user});
 return true;
}
const refreshing=new Map();
async function session(scope){
 const s=get(scope);if(!s?.access_token)return null;
 if(s.expires_at>Math.floor(Date.now()/1000)+60)return s;
 if(!s.refresh_token){set(scope,null);return null}
 if(refreshing.has(scope))return refreshing.get(scope);
 const pending=(async()=>{try{
  const n=await request("/auth/v1/token?grant_type=refresh_token",{method:"POST",data:{refresh_token:s.refresh_token}});
  const next={access_token:n.access_token,refresh_token:n.refresh_token,expires_at:n.expires_at||Math.floor(Date.now()/1000)+(n.expires_in||3600),user:n.user||s.user};
  set(scope,next);return next;
 }catch(_){set(scope,null);return null}finally{refreshing.delete(scope)}})();
 refreshing.set(scope,pending);return pending;
}
async function api(scope,path,opt={}){
 const s=await session(scope);if(!s)throw Error("กรุณาเข้าสู่ระบบใหม่");
 return request("/rest/v1/"+path,{...opt,token:s.access_token});
}
const adminKey="life-story-studio.admin.session.v1";
function readAdmin(){try{return JSON.parse(sessionStorage.getItem(adminKey)||"null")}catch(_){return null}}
function setAdmin(value){if(value)sessionStorage.setItem(adminKey,JSON.stringify(value));else sessionStorage.removeItem(adminKey)}
async function adminApi(action,data={}){
 const s=readAdmin();if(!s?.token||new Date(s.expires_at).getTime()<=Date.now()){setAdmin(null);throw Error("กรุณาเข้าสู่ระบบ ADMIN ใหม่")}
 return request("/functions/v1/life-story-studio-admin",{method:"POST",data:{action,token:s.token,data}});
}
async function isAdmin(){try{return (await adminApi("status")).role==="ADMIN"}catch(_){return false}}
async function logoutAdmin(){try{await adminApi("logout")}finally{setAdmin(null)}}
async function signOut(scope){const s=get(scope);set(scope,null);if(s?.access_token)try{await request("/auth/v1/logout?scope=local",{method:"POST",token:s.access_token})}catch(_){}}
function node(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
function modal(title){
 const d=node("dialog");d.className="gc-dialog";
 const h=node("h2",title), msg=node("p",""), body=node("div"), close=node("button","ปิด");
 msg.className="gc-message";close.type="button";close.onclick=()=>d.close();
 d.append(h,body,msg,close);document.body.append(d);d.addEventListener("close",()=>d.remove(),{once:true});d.showModal();
 return {d,body,msg,close};
}
function action(parent,label,fn,m){const b=node("button",label);b.type="button";b.onclick=async()=>{b.disabled=true;if(m)m.msg.textContent="";try{await fn()}catch(e){if(m)m.msg.textContent=e.message||"ทำรายการไม่ได้";else alert(e.message)}finally{b.disabled=false}};parent.append(b);return b}
function field(parent,label,type,value=""){const l=node("label",label),i=node("input");i.type=type;i.value=value;i.required=true;i.autocomplete=type==="password"?"current-password":"email";l.append(i);parent.append(l);return i}
function loginDialog(scope,done){
 const m=modal("บัญชีผู้เล่น TO BE A GOOD MAN.");
 const form=node("form");m.body.append(form);
 const email=field(form,"อีเมล","email"),pw=field(form,"รหัสผ่าน","password");
 const submit=node("button","เข้าสู่ระบบ");submit.type="submit";form.append(submit);
 async function login(signup){if(!form.reportValidity())return;submit.disabled=true;m.msg.textContent="";try{
  const ok=await signIn("player",email.value.trim(),pw.value,signup);pw.value="";
  if(!ok){m.msg.textContent="ตรวจสอบอีเมลยืนยันบัญชี แล้วกลับมาเข้าสู่ระบบ";return}
  m.d.close();await done();
 }catch(e){m.msg.textContent=e.message||"เข้าสู่ระบบไม่ได้"}finally{submit.disabled=false}}
 form.onsubmit=e=>{e.preventDefault();login(false)};
 action(form,"สมัครบัญชี",()=>login(true),m);
 requestAnimationFrame(()=>email.focus());
}
function pinDialog(done){
 const m=modal("ADMIN");m.d.classList.add("gc-pin");
 m.d.setAttribute("aria-label","PIN สำหรับผู้ดูแล");
 m.d.querySelector("h2").hidden=true;
 const dots=node("div");dots.className="gc-pin-dots";dots.setAttribute("aria-label","จำนวนหลัก PIN");
 const pad=node("div");pad.className="gc-keypad";
 m.body.append(dots,pad);
 let digits="",busy=false;
 const controls=[];
 function display(){dots.replaceChildren();for(let i=0;i<6;i++){const d=node("span");d.className=i<digits.length?"filled":"";dots.append(d)}dots.setAttribute("aria-label","กรอกแล้ว "+digits.length+" จาก 6 หลัก")}
 async function submit(){
  if(busy||digits.length!==6)return;busy=true;controls.forEach(x=>x.disabled=true);m.msg.textContent="";m.d.setAttribute("aria-busy","true");
  try{
   const r=await request("/functions/v1/life-story-studio-admin",{method:"POST",data:{action:"login",pin:digits}});
   if(!r?.ok||r.role!=="ADMIN"||!r.token)throw Error("รหัส PIN ไม่ถูกต้อง");
   setAdmin({token:r.token,expires_at:r.expires_at});digits="";display();m.d.close();await done();
  }catch(e){digits="";display();m.msg.textContent=e.message?.includes("Too many")?"กรอกผิดหลายครั้ง กรุณาลองอีกครั้งใน 15 นาที":"รหัส PIN ไม่ถูกต้อง หรือยังไม่ได้ตั้งค่า ADMIN"}
  finally{busy=false;m.d.removeAttribute("aria-busy");controls.forEach(x=>x.disabled=false)}
 }
 function digit(n){if(busy||digits.length>=6)return;m.msg.textContent="";digits+=n;display();if(digits.length===6)submit()}
 function clear(){if(!busy){digits="";display();m.msg.textContent=""}}
 function erase(){if(!busy){digits=digits.slice(0,-1);display();m.msg.textContent=""}}
 for(const n of ["1","2","3","4","5","6","7","8","9","↺","0","⌫"]){
  const b=node("button",n);b.type="button";if(n==="↺"||n==="⌫")b.className="gc-pin-secondary";if(n==="↺")b.setAttribute("aria-label","ล้าง PIN");if(n==="⌫")b.setAttribute("aria-label","ลบตัวเลขล่าสุด");
  b.onclick=()=>n==="↺"?clear():n==="⌫"?erase():digit(n);controls.push(b);pad.append(b)
 }
 m.d.addEventListener("keydown",e=>{if(/^[0-9]$/.test(e.key)){e.preventDefault();digit(e.key)}else if(e.key==="Backspace"){e.preventDefault();erase()}});
 m.close.textContent="×";m.close.setAttribute("aria-label","ปิด");display();
}
function openStudio(){root.location.href="story-map.html?v=20261130-home"}
async function developer(){if(!(await isAdmin())){pinDialog(openStudio);return}openStudio()}
async function guard(){
 const path=location.pathname.split("/").pop(), lab=new URLSearchParams(location.search).get("storylab")==="1";
 const locked=path==="story-map.html"||lab;
 if(locked){if(await isAdmin()){document.documentElement.removeAttribute("data-studio-lock");return}
  if(window.parent!==window){document.body.replaceChildren(node("p","ต้องเข้าสู่ระบบผู้พัฒนา"));document.documentElement.removeAttribute("data-studio-lock");return}
  location.replace("index.html");return;
 }
 document.addEventListener("click",e=>{if(e.target.closest?.(".brand,.gc-home-title"))developer().catch(err=>alert(err.message))});
 document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest?.(".brand,.gc-home-title")){e.preventDefault();developer().catch(err=>alert(err.message))}});
 const brand=document.querySelector(".brand");if(brand){brand.setAttribute("role","button");brand.tabIndex=0;}
}
async function player(getSave,applySave){
 throw Error("ระบบบัญชีผู้เล่น Cloud ยังไม่เปิดใช้งาน");

 if(!(await session("player"))){loginDialog("player",()=>player(getSave,applySave));return}
 const m=modal("บัญชีและเซฟเกม Cloud");
 async function draw(){
  m.body.replaceChildren();m.msg.textContent="";
  const s=await session("player");if(!s)throw Error("กรุณาเข้าสู่ระบบใหม่");
  m.body.append(node("p",s.user?.email||"บัญชีผู้เล่น"));
  const rows=await api("player","goodman_saves?select=slot_id,label,updated_at,schema_version&order=updated_at.desc");
  const current=getSave();
  action(m.body,"บันทึกชีวิตเป็นเซฟ Cloud ใหม่",async()=>{
   const payload=getSave();if(!payload)throw Error("ยังไม่มีชีวิตที่บันทึกในเครื่อง");
   const name=String(payload.origin?.name||"ชีวิต").slice(0,120);
   await api("player","goodman_saves",{method:"POST",data:{slot_id:crypto.randomUUID(),label:name,schema_version:payload.version||4,payload,updated_at:new Date().toISOString()}});
   await draw();m.msg.textContent="บันทึก Cloud แล้ว";
  },m).disabled=!current;
  for(const row of rows){const card=node("section");card.className="gc-row";card.append(node("strong",row.label),node("small",new Date(row.updated_at).toLocaleString("th-TH")));
   action(card,"โหลด",async()=>{const data=await api("player","goodman_saves?slot_id=eq."+encodeURIComponent(row.slot_id)+"&select=payload");if(!data.length)throw Error("ไม่พบเซฟ");if(await applySave(data[0].payload))m.d.close()},m);
   action(card,"บันทึกทับ",async()=>{const payload=getSave();if(!payload)throw Error("ไม่มีเซฟในเครื่อง");if(!confirm("บันทึกทับเซฟ Cloud นี้หรือไม่?"))return;
    const out=await api("player","goodman_saves?slot_id=eq."+encodeURIComponent(row.slot_id),{method:"PATCH",prefer:"return=representation",data:{label:String(payload.origin?.name||"ชีวิต").slice(0,120),schema_version:payload.version||4,payload,updated_at:new Date().toISOString()}});
    if(!out?.length)throw Error("บันทึกไม่สำเร็จ");await draw();m.msg.textContent="บันทึก Cloud แล้ว";
   },m).disabled=!current;m.body.append(card);
  }
  action(m.body,"ออกจากบัญชี",async()=>{await signOut("player");m.d.close()},m);
 }
 try{await draw()}catch(e){m.msg.textContent=e.message}
}
const studio={
 async masterRead(revision){return adminApi("master_read",revision?{revision}:{})},
 async masterSave(revision,body_markdown,change_note){return adminApi("master_save",{revision,body_markdown,change_note})},
 async masterHistory(){return adminApi("master_history")},
 async list(){return adminApi("list")},
 async read(id){const r=await adminApi("read",{id});if(!r)throw Error("ไม่พบโปรเจกต์");return r},
 async history(id){return adminApi("history",{id})},
 async revision(id,revision){const r=await adminApi("revision",{id,revision});if(!r)throw Error("ไม่พบเวอร์ชัน");return r},
 async save(id,revision,title,payload){return adminApi("save",{id,revision,title,payload})},
 async rename(id,revision,title){return adminApi("rename",{id,revision,title})},
 async remove(id,revision){return adminApi("delete",{id,revision})},
 async mainStatus(){return adminApi("main_status")},
 async publishMain(id,revision){return adminApi("publish_main",{id,revision})}
};
async function published(){const rows=await request("/rest/v1/studio_published?select=project_id,revision,payload&limit=2");if(!Array.isArray(rows)||!rows.length)throw Error("ยังไม่มีเซฟหลักที่เผยแพร่ กรุณากลับมาใหม่เมื่อเกมพร้อม");if(rows.length!==1)throw Error("ยังไม่ได้กำหนดเซฟหลักเพียงรายการเดียว");return rows[0]}
async function uploadGameImageDirect(file,kind,id,onProgress=()=>{}){const session=readAdmin();if(!session?.token)throw Error("กรุณาเข้าสู่ระบบ ADMIN");if(!["scenes","characters","videos"].includes(kind))throw Error("ประเภทสื่อไม่ถูกต้อง");if(!(file instanceof Blob)||file.size<12||file.size>(kind==="videos"?20000000:8000000))throw Error("ขนาดไฟล์ไม่ถูกต้อง");const assetId=String(id||"").replace(/^goodman-local:/,"")||crypto.randomUUID();if(!/^[0-9a-f-]{36}$/.test(assetId))throw Error("รหัสไฟล์ไม่ถูกต้อง");onProgress("ขอสิทธิ์ฝากสื่อ");const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),20000);let ticket;try{const res=await fetch(URL+"/functions/v1/goodman-media-upload",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({action:"sign",token:session.token,kind,id:assetId,size:file.size}),cache:"no-store",signal:ac.signal});ticket=await res.json();if(!res.ok||!ticket.ok)throw Error(ticket.message||"ขอสิทธิ์ฝากสื่อไม่สำเร็จ")}catch(e){if(e.name==="AbortError")throw Error("ขอสิทธิ์ฝากสื่อเกินเวลา");throw e}finally{clearTimeout(timer)}const resource=kind==="videos"?"video":"image",expected="goodman/"+kind+"/"+assetId;if(!/^[A-Za-z0-9_-]+$/.test(ticket.cloud)||ticket.resource!==resource||ticket.params?.public_id!==expected||ticket.params?.overwrite!=="false"||typeof ticket.signature!=="string")throw Error("ข้อมูลสิทธิ์อัปโหลดไม่ถูกต้อง");onProgress("อ่านต้นฉบับในเครื่อง");const bytes=await file.arrayBuffer();if(bytes.byteLength!==file.size)throw Error("อ่านต้นฉบับไม่ครบ");const ext=kind==="videos"?"mp4":file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";const data=new FormData();for(const [k,v] of Object.entries(ticket.params))data.append(k,String(v));data.append("api_key",ticket.api_key);data.append("signature",ticket.signature);data.append("file",new Blob([bytes],{type:file.type}),"game-media."+ext);return await new Promise((resolve,reject)=>{const xhr=new XMLHttpRequest();xhr.open("POST","https://api.cloudinary.com/v1_1/"+ticket.cloud+"/"+resource+"/upload");xhr.timeout=180000;xhr.upload.onprogress=e=>onProgress(e.lengthComputable?"อัปโหลด "+Math.round(e.loaded/e.total*100)+"%":"กำลังส่งไฟล์");xhr.upload.onload=()=>onProgress("ส่งครบแล้ว · รอ Cloudinary ยืนยัน");xhr.onerror=()=>reject(Error("เชื่อมต่อ Cloudinary ไม่สำเร็จ"));xhr.ontimeout=()=>reject(Error("Cloudinary ไม่ตอบกลับภายในเวลาที่กำหนด"));xhr.onabort=()=>reject(Error("การอัปโหลดถูกยกเลิก"));xhr.onload=()=>{try{const out=JSON.parse(xhr.responseText);if(xhr.status<200||xhr.status>=300)throw Error("Cloudinary HTTP "+xhr.status+": "+String(out.error?.message||"ไม่รับไฟล์").slice(0,250));const url=new globalThis.URL(out.secure_url);if(out.resource_type!==resource||out.public_id!==expected||url.protocol!=="https:"||url.hostname!=="res.cloudinary.com"||!url.pathname.startsWith("/"+ticket.cloud+"/"+resource+"/upload/")||!url.pathname.includes("/"+expected+"."))throw Error("ลิงก์สื่อไม่ตรงกับไฟล์ที่ส่ง");resolve(url.href)}catch(e){reject(e)}};onProgress("อัปโหลด 0%");xhr.send(data)})}
async function mediaApi(action,fields={}){const session=readAdmin();if(!session?.token)throw Error("กรุณาเข้าสู่ระบบ ADMIN");const data=await request("/functions/v1/goodman-media-upload",{method:"POST",data:{action,token:session.token,...fields}});if(!data?.ok)throw Error(data?.message||"เข้าคลังสื่อไม่ได้");return data}
const media={
 async list(){let items=[],offset=0;do{const r=await mediaApi("catalog",{offset});items.push(...r.items);offset=r.next}while(offset!==null);return items},
 async rename(url,name){return (await mediaApi("rename",{url,name})).item}
};
const pendingMedia=new Map();
async function uploadGameImage(file,kind,id,onProgress=()=>{},filename=""){if(!(file instanceof Blob)||!["scenes","characters","videos"].includes(kind)||file.size<12||file.size>(kind==="videos"?20000000:8000000)||!(kind==="videos"?["video/mp4"]:["image/jpeg","image/png","image/webp"]).includes(file.type))throw Error("ชนิดหรือขนาดไฟล์ไม่ถูกต้อง");onProgress("ตรวจไฟล์ซ้ำ");const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await file.arrayBuffer()))).map(x=>x.toString(16).padStart(2,"0")).join("");const canonical=kind==="videos"?"videos":"scenes",key=canonical+":"+hash,assetId=hash.slice(0,8)+"-"+hash.slice(8,12)+"-"+hash.slice(12,16)+"-"+hash.slice(16,20)+"-"+hash.slice(20,32),name=(filename||file.name||"สื่อ "+hash.slice(0,8)).replace(/[\u0000-\u001f]/g,"").trim().slice(0,180)||"สื่อ "+hash.slice(0,8);if(pendingMedia.has(key)){onProgress("รอไฟล์เดียวกันที่กำลังอัปโหลด");return pendingMedia.get(key)}const job=(async()=>{const args={kind:canonical,hash},found=await mediaApi("find",args);if(found.item){onProgress("พบไฟล์เดิม · ใช้ลิงก์เดิม");return found.item.url}let url;try{url=await uploadGameImageDirect(file,canonical,assetId,onProgress)}catch(e){try{const saved=await mediaApi("recover",{...args,id:assetId,name,size:file.size});if(saved.item){onProgress("พบไฟล์เดิมบน Cloudinary");return saved.item.url}}catch(_){}throw e}onProgress("ลงทะเบียนลิงก์ในคลัง");const result=await mediaApi("register",{...args,url,name,size:file.size});if(!result.item?.url)throw Error("ลงทะเบียนไม่สำเร็จ · ไฟล์ที่อัปโหลดแล้วจะใช้รหัสเดิมเมื่อทำซ้ำ");return result.item.url})();pendingMedia.set(key,job);try{return await job}finally{pendingMedia.delete(key)}}
root.GoodmanCloud={developer,player,studio,isAdmin,modal,action,node,published,uploadGameImage,media};
document.addEventListener("DOMContentLoaded",()=>guard().catch(()=>{if(document.documentElement.hasAttribute("data-studio-lock"))location.replace("index.html")}));
})(window);
