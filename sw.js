/* Service worker: guarda só os arquivos do app (código, estilos, ícones) para abrir rápido e offline.
   Nunca guarda respostas de outros endereços (Google: planilhas e login; Sam's: preços). */
const VERSION = "carteira-v11";
const SHELL = ["./", "app.css", "config.js", "core.js", "tema.js", "extras.js", "icones.js",
  "beneficios/", "beneficios/manifest.webmanifest", "modules/beneficios.js", "icons/beneficios-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  // Só apaga caches deste app; os Painéis (mesmo endereço) têm os seus
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("carteira-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Rede primeiro (pega versões novas), mas sem travar com sinal fraco (aeroporto, viagem):
// se já existe cópia guardada e a rede não responde em 3 s, abre com a cópia; a resposta da rede,
// quando chegar, atualiza a cópia para a próxima vez. Depois de um arquivo estourar o tempo, os
// seguintes usam a cópia na hora por 30 s ("modo sinal fraco"), em vez de esperar 3 s cada um em fila.
// Sem cópia guardada, espera a rede normalmente. cache: "no-cache" força conferir com o servidor.
const ESPERA_REDE_MS = 3000, MODO_LENTO_MS = 30000;
let lentoAte = 0;
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // outros endereços (Google): sempre rede, nunca cache
  const rede = fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const cp = r.clone(); return caches.open(VERSION).then(c => c.put(e.request, cp)).then(() => r, () => r); }
    return r;
  });
  e.waitUntil(rede.catch(() => {})); // deixa a rede terminar e guardar, mesmo se a cópia já foi usada
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request)).then(guardado => {
    if (!guardado) return rede;
    if (Date.now() < lentoAte) return guardado;
    const tempo = new Promise(res => setTimeout(() => res(null), ESPERA_REDE_MS));
    return Promise.race([rede, tempo]).then(r => {
      if (r) return r;
      lentoAte = Date.now() + MODO_LENTO_MS;
      return guardado;
    }, () => { lentoAte = Date.now() + MODO_LENTO_MS; return guardado; });
  }));
});
