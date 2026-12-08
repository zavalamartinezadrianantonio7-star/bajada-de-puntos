// Dirección vieja de TopoPuntos (…/bajada-de-puntos/): la app se mudó a …/topopuntos/.
// Este service worker reemplaza al de la app vieja en los teléfonos y PCs donde estaba instalada (el navegador lo
// descarga solo la próxima vez que la abran con señal):
//   1. borra la copia guardada de la dirección vieja, SOLO la suya: la caché es de todo el sitio (…github.io) y la app
//      nueva también guarda ahí sus archivos;
//   2. se da de baja, para que esta dirección ya no funcione sin señal con la app vieja;
//   3. recarga las ventanas abiertas, que caen en index.html y de ahí pasan a la dirección nueva.
// Sin señal, la app vieja sigue funcionando como antes (con los mismos trabajos) hasta que haya señal.
'use strict';
const VIEJA = new URL('./', self.location).href;   // https://…github.io/bajada-de-puntos/

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const nombre of await caches.keys()) {
    if (/^bajada-v\d+$/.test(nombre)) { await caches.delete(nombre); continue; }   // cachés de la app vieja (bajada-v56…)
    const c = await caches.open(nombre);
    for (const pedido of await c.keys()) if (pedido.url.startsWith(VIEJA)) await c.delete(pedido);
    if (!(await c.keys()).length) await caches.delete(nombre);   // quedó vacía (era solo de la app vieja)
  }
  await self.clients.claim();
  const ventanas = await self.clients.matchAll({ type: 'window' });
  await self.registration.unregister();
  for (const v of ventanas) { try { await v.navigate(v.url); } catch (err) { /* la ventana ya se cerró */ } }
})()));
// sin 'fetch': todo va directo a la red
