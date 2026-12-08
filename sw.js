/* Service worker: guarda só os arquivos do app (código, estilos, ícones) para abrir rápido e offline.
   Nunca guarda respostas de outros endereços (Google: planilhas e login; Sam's: preços). */
const VERSION = "carteira-v7";
const SHELL = ["./", "app.css", "config.js", "core.js", "tema.js", "extras.js", "icones.js",
  "beneficios/", "beneficios/manifest.webmanifest", "modules/beneficios.js", "icons/beneficios-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  // Só apaga caches deste app; os Painéis (mesmo endereço) têm os seus
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("carteira-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // outros endereços: sempre rede, nunca cache
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
