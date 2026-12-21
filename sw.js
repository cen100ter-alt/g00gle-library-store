/* خدمة التخزين المؤقت: الصفحة دايماً من الشبكة الأول (عشان مفيش محتوى قديم)، والصور والخطوط بس بتتخزّن. طلبات Apps Script مش بتتخزّن أبداً. */
const PAGE='glc-page-v1',MEDIA='glc-media-v1',MAXMEDIA=150;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==PAGE&&n!==MEDIA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function trim(c){const k=await c.keys();if(k.length>MAXMEDIA)await Promise.all(k.slice(0,k.length-MAXMEDIA).map(x=>c.delete(x)))}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='script.google.com'||u.hostname.endsWith('googleusercontent.com')&&r.destination!=='image')return;
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(PAGE).then(x=>x.put(r,c))}return res}).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(await caches.match('./'))||new Response('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;text-align:center;padding:60px 20px;direction:rtl"><h2>مفيش اتصال بالإنترنت</h2><p>اتأكد من النت وحاول تاني.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));
  return}
 if(r.destination==='image'||r.destination==='font'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(MEDIA).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){c.put(r,res.clone());trim(c)}return res}).catch(()=>hit);return hit||net}));
 }
});
