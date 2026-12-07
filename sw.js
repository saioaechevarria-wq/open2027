// Service worker: la app abre aunque no haya cobertura; los datos los sincroniza Firebase.
// También recibe las notificaciones de Lauri (Firebase Cloud Messaging).
const C='open27-v4';
try{
  importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js');
  firebase.initializeApp({"apiKey":"AIzaSyA41AV_CGRA1boQI8QtlZA0Ms9r6Lc8t94","authDomain":"open2027-mai-adri.firebaseapp.com","projectId":"open2027-mai-adri","storageBucket":"open2027-mai-adri.firebasestorage.app","messagingSenderId":"435484594729","appId":"1:435484594729:web:1d325fd86f7c2277a48238"});
  firebase.messaging();
}catch(e){}
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/open2027\.json|parejas\.json|frases\.json/.test(u.pathname)){e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));return}
 const fresco=e.request.mode==='navigate'||/\.html$|\/$/.test(u.pathname);
 e.respondWith(fetch(fresco?u.href:e.request,fresco?{cache:'no-cache',credentials:'same-origin'}:undefined).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
