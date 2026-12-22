// Offline cache for a self-hosted copy. The app opens with no network after one online visit.
const C='pyq-v3';
const LIBS=['pdf.js/3.11.174/pdf.min.js','pdf.js/3.11.174/pdf.worker.min.js','mammoth/1.6.0/mammoth.browser.min.js'].map(p=>'https://cdnjs.cloudflare.com/ajax/libs/'+p);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon.png',...LIBS])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin,cdn=/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if(e.request.method!=='GET'||!(own||cdn))return;
  const save=r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r};
  // own files: network first so updates arrive; libraries: cache first
  e.respondWith(own?fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true})):caches.match(e.request).then(h=>h||fetch(e.request).then(save)));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
