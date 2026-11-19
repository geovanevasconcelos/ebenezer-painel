// Service worker do painel: rede primeiro. Só a casca (página, ícones, manifesto) tem cópia de reserva
// para abrir sem rede. dados/ (pacotes criptografados, ao vivo) e outros domínios nunca passam pelo cache.
const CACHE = "painel-casca-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  if (url.pathname.includes("/dados/")) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(req, { cache: "no-store" });
      if (r.ok) (await caches.open(CACHE)).put(url.pathname, r.clone());
      return r;
    } catch (err) {
      const c = await caches.match(url.pathname);
      if (c) return c;
      throw err;
    }
  })());
});
