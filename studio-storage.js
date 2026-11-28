/* IndexedDB storage for Life Story Studio only. Keep legacy localStorage unchanged. */
(function(root){"use strict";
const cache=new Map(),prefixes=["tobegoodman.story-map.studio.v1","life-story-studio.design-spec.v1"],marker="__studio_migration_v1",storeName="records";let db,tail=Promise.resolve(),failure=null;
const isStudio=k=>prefixes.some(p=>k===p||k.startsWith(p+"."));
function txWrite(entries){return new Promise((resolve,reject)=>{let tx;try{tx=db.transaction(storeName,"readwrite");const s=tx.objectStore(storeName);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||new Error("IndexedDB transaction aborted"));tx.onerror=()=>{};for(const [k,v] of entries)if(v===null)s.delete(k);else s.put(v,k)}catch(e){try{tx?.abort()}catch(_){}reject(e)}})}
function report(e){failure=e;root.dispatchEvent(new CustomEvent("studio-storage-error",{detail:e}));}
function enqueue(entries){const run=tail.then(()=>txWrite(entries));tail=run.catch(report);return run}
const ready=new Promise((resolve,reject)=>{let req;try{req=root.indexedDB.open("life-story-studio-storage-v1",1)}catch(e){reject(e);return}
req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(storeName))req.result.createObjectStore(storeName)};
req.onerror=()=>reject(req.error||new Error("IndexedDB open failed"));req.onblocked=()=>reject(new Error("IndexedDB ถูกล็อกโดยแท็บอื่น"));
req.onsuccess=()=>{db=req.result;db.onversionchange=()=>{db.close();report(new Error("ฐานข้อมูลเปลี่ยนรุ่น กรุณารีเฟรช"))};let tx;try{tx=db.transaction(storeName,"readwrite");const store=tx.objectStore(storeName),cur=store.openCursor();tx.onabort=()=>reject(tx.error||new Error("IndexedDB migration aborted"));tx.onerror=()=>{};tx.oncomplete=()=>resolve();cur.onsuccess=()=>{const c=cur.result;if(c){cache.set(String(c.key),c.value);c.continue();return}if(cache.has(marker))return;try{const legacy=root.localStorage;for(let i=0;i<legacy.length;i++){const k=legacy.key(i);if(k&&isStudio(k)&&!cache.has(k)){const v=legacy.getItem(k);if(v!==null){cache.set(k,v);store.put(v,k)}}}}catch(e){try{tx.abort()}catch(_){}reject(new Error("อ่านข้อมูลเดิมไม่ได้: "+e.message));return}cache.set(marker,"1");store.put("1",marker)}}catch(e){try{tx?.abort()}catch(_){}reject(e)}}});
function getItem(k){return cache.get(String(k))??null}
function setItem(k,v){k=String(k);v=String(v);cache.set(k,v);enqueue([[k,v]]).catch(()=>{})}
function removeItem(k){k=String(k);cache.delete(k);enqueue([[k,null]]).catch(()=>{})}
async function commit(entries){const items=entries.map(([k,v])=>[String(k),v===null?null:String(v)]);await enqueue(items);for(const [k,v] of items)if(v===null)cache.delete(k);else cache.set(k,v)}
async function flush(){await tail;if(failure)throw failure}
root.StudioStorage={ready,getItem,setItem,removeItem,commit,flush,backend:"IndexedDB"};
})(globalThis);
