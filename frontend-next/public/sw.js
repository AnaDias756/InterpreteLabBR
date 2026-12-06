/* Service worker do InterpreteLabBR.
 *
 * Objetivo: abrir a interface mesmo sem internet (ou com rede instável) e
 * carregar mais rápido nas visitas seguintes.
 *
 * Regras:
 * - Só trata requisições GET do PRÓPRIO site. As chamadas à API (outro domínio,
 *   no Render) passam direto pela rede e nunca são guardadas em cache:
 *   resultados de exame não ficam armazenados no aparelho.
 * - Página (navegação): rede primeiro; sem rede, usa a última versão em cache.
 * - Arquivos de /_next/static/ têm hash no nome (imutáveis): cache primeiro.
 * - Demais arquivos do site (ícones, manifesto): usa o cache e atualiza em segundo plano.
 *
 * Ao mudar a estratégia, incremente CACHE_VERSION para descartar caches antigos.
 */
const CACHE_VERSION = 'interpretelabbr-v1';
const APP_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // API e outros domínios: sem interferência

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put('/', response.clone());
    return response;
  } catch {
    const cached = (await cache.match(request)) || (await cache.match('/'));
    if (cached) return cached;
    throw new Error('Sem conexão e sem versão em cache');
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}
