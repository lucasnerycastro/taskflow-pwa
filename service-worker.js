
/* =====================================================
   TASKFLOW - SERVICE WORKER
   Gerenciamento de cache e funcionamento offline
===================================================== */


/* =====================================================
   1. CONFIGURAÇÃO DO CACHE
===================================================== */

const CACHE_NAME = "taskflow-cache-v1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

const APP_URLS = new Set(
    APP_FILES.map(file => new URL(file, self.location.href).href)
);


/* =====================================================
   2. INSTALAÇÃO DO SERVICE WORKER
===================================================== */

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(APP_FILES);
            })
            .then(() => {
                return self.skipWaiting();
            })
    );

});


/* =====================================================
   3. ATIVAÇÃO E LIMPEZA DE CACHES ANTIGOS
===================================================== */

self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys()
            .then(cacheNames => {

                return Promise.all(
                    cacheNames
                        .filter(cacheName =>
                            cacheName.startsWith("taskflow-cache-") &&
                            cacheName !== CACHE_NAME
                        )
                        .map(cacheName => caches.delete(cacheName))
                );

            })
            .then(() => {
                return self.clients.claim();
            })
    );

});


/* =====================================================
   4. INTERCEPTAÇÃO DE REQUISIÇÕES
===================================================== */

self.addEventListener("fetch", event => {

    const request = event.request;
    const requestURL = new URL(request.url);

    // Não intercepta operações de escrita.
    if (request.method !== "GET") {
        return;
    }

    // Não intercepta requisições externas, como as do Make.
    if (requestURL.origin !== self.location.origin) {
        return;
    }

    // Intercepta apenas os arquivos essenciais da aplicação.
    if (!APP_URLS.has(requestURL.href)) {
        return;
    }

    // Estratégia Network First com fallback para o cache.
    event.respondWith(

        fetch(request)
            .then(async response => {

                if (response.ok) {

                    const cache = await caches.open(CACHE_NAME);

                    await cache.put(request, response.clone());

                }

                return response;

            })
            .catch(async () => {

                const cachedResponse = await caches.match(request);

                if (cachedResponse) {
                    return cachedResponse;
                }

                return new Response(
                    "Recurso indisponível sem conexão com a internet.",
                    {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain; charset=utf-8"
                        }
                    }
                );

            })

    );

});
