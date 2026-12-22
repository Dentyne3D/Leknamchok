// Offline shell for เลขนำโชค. Network first, so new versions show up right away.
const CACHE = "leknamchok-v40-notifications";
const SHELL = ["./","virtual-pets.css","virtual-pets.js","smart-dashboard.css","smart-checker.css","smart-scanner.css","smart-scanner.js","smart-notifications.css","smart-notifications.js","hero-cats.css","hero-cats.js","hero-feed-yuki.webp","hero-feed-yoshi.webp","hero-groom.webp","hero-chase.webp","living-world.css","living-world.js","world-day-idle.webp","world-day-play.webp","world-day-nap.webp","village-play.webp","village-nap.webp","village.js","village.css","village-interior.css","tokens.webp","blink.webp","village.webp", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "lucky-3d.css", "lucky-3d.js", "yuki-yoshi-reference-v21.png", "yuki-yoshi-poses-v22.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("index.html")))
  );
});

// Open only known app routes on notification click.
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const path=["#home","#check","#stats"].includes(e.notification.data?.path)?e.notification.data.path:"#home";
  const url=new URL("/"+path,self.location.origin).href;
  e.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const win=windows.find(c=>new URL(c.url).origin===self.location.origin);
    if(win){try{await win.navigate(url);await win.focus();return}catch(err){}}
    await self.clients.openWindow(url);
  })());
});
