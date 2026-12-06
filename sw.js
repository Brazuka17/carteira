/* Service worker: guarda sÃ³ os arquivos do app (cÃ³digo, estilos, Ã­cones) para abrir rÃ¡pido e offline.
   Nunca guarda respostas do Google (dados das planilhas ou login). */
const VERSION = "carteira-v4";
const SHELL = ["./", "app.css", "config.js", "core.js", "tema.js", "extras.js", "icones.js",
  "beneficios/", "beneficios/manifest.webmanifest", "modules/beneficios.js", "icons/beneficios-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  // SÃ³ apaga caches deste app; os PainÃ©is (mesmo endereÃ§o) tÃªm os seus
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("carteira-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // Google: sempre rede, nunca cache
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
