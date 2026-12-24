const root=new URL('./',self.location.href);
const prefix='sacalacuenta:'+root.pathname+':',version=prefix+'3';
const home=new URL('index.html',root).href;
const assets=['index.html','manifest.webmanifest','saca-192.png','saca-512.png','saca-mask.png','manrope.woff2','saca.svg','privacidad/','terminos/','soporte/'].map(x=>new URL(x,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==root.origin)return;
 url.search='';
 const page=req.mode==='navigate'&&(url.href===root.href||url.href===home);
 if(!page&&!assets.includes(url.href))return;
 e.respondWith((async()=>{
 const cache=await caches.open(version),key=page?home:url.href;
 try{
  const res=await fetch(req,{cache:'no-cache'});
  if(res.ok){await cache.put(key,res.clone()).catch(()=>{});return res}
  return (await cache.match(key))||res
 }catch{return (await cache.match(key))||Response.error()}
 })())
});
