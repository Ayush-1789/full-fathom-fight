// Keeps the whole game on the device, so it starts fast and works without internet.
// Every version of the game has a list of its files with a fingerprint of each (see offline/plugin.ts).
// This worker compares the list by itself at every start, because browsers put off looking for a
// new worker for as long as a page is busy, and a game always is.
const PREFIX = 'full-fathom-fight-', LIST = 'files.json', WAIT = 3000;
const at = (path) => new URL(path, self.registration.scope).href;

/** Which kept version each open page belongs to. Null means none: it gets everything from the internet. */
const owners = new Map();
/** Complete versions on this device, newest first. */
let shelf = null, updating = null;

const fingerprint = async (data) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

function versions() {
  return shelf ??= (async () => {
    const all = [];
    for (const name of await caches.keys()) {
      if (!name.startsWith(PREFIX)) continue;
      const cache = await caches.open(name), list = await cache.match(at(LIST));
      if (list) all.push({ name, cache, ...await list.json() });
    }
    return all.sort((a, b) => b.when - a.when);
  })();
}

/** Downloads one file and makes sure it is the right version, because a server may still hand out the last one. */
async function download(path, want) {
  for (const url of [at(path), `${at(path)}?v=${want}`]) {
    const answer = await fetch(url, { cache: 'no-cache' });
    if (!answer.ok) continue;
    const data = await answer.arrayBuffer();
    if (await fingerprint(data) === want) return new Response(data, { headers: { 'content-type': answer.headers.get('content-type') ?? 'application/octet-stream', 'content-length': String(data.byteLength) } });
  }
  throw new Error(`Could not get ${path}`);
}

/** Gets the newest version, reusing every file that has not changed. */
async function update() {
  const answer = await fetch(at(LIST), { cache: 'no-cache' });
  if (!answer.ok) throw new Error('No list of files');
  const { version, files } = await answer.json(), name = PREFIX + version, older = await versions();
  if (older[0]?.name === name) return;
  const cache = await caches.open(name), todo = Object.entries(files);
  const work = async () => {
    for (let next = todo.shift(); next; next = todo.shift()) {
      const [path, want] = next;
      if (await cache.match(at(path))) continue;
      const same = older.find((o) => o.files[path] === want);
      await cache.put(at(path), (same && await same.cache.match(at(path))) || await download(path, want));
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  // Written last, so a version that is only half here does not count.
  await cache.put(at(LIST), new Response(JSON.stringify({ when: Date.now(), files })));
  shelf = null;
  // The version before stays for pages that are still open.
  const keep = (await versions()).slice(0, 2).map((o) => o.name);
  for (const old of await caches.keys()) if (old.startsWith(PREFIX) && !keep.includes(old)) await caches.delete(old);
  shelf = null;
}

const refresh = () => updating ??= update().finally(() => { updating = null; });

/** The newest page when there is internet, the kept one when there is none or it is very slow. */
async function page(event) {
  const all = await versions(), kept = all[0], id = event.resultingClientId;
  let settled = false;
  const fresh = (async () => {
    const answer = await fetch(event.request.url, { cache: 'no-cache' });
    if (!answer.ok && kept) throw new Error('No page');
    const data = await answer.arrayBuffer(), print = await fingerprint(data);
    if (!settled) owners.set(id, all.find((o) => o.files['index.html'] === print)?.name ?? null);
    return new Response(data, { status: answer.status, headers: { 'content-type': answer.headers.get('content-type') ?? 'text/html' } });
  })();
  if (!kept) return fresh;
  const fallback = async () => {
    settled = true;
    owners.set(id, kept.name);
    return kept.cache.match(at('index.html'));
  };
  const slow = new Promise((done) => setTimeout(done, WAIT, null));
  return (await Promise.race([fresh.catch(() => null), slow])) ?? fallback();
}

async function file(path, request, client) {
  const owner = owners.get(client);
  if (owner !== null) {
    for (const v of await versions()) {
      if ((owner && v.name !== owner) || !(path in v.files)) continue;
      const kept = await v.cache.match(at(path));
      if (kept) return kept;
    }
  }
  return fetch(request);
}

self.addEventListener('install', (e) => e.waitUntil(refresh().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url), base = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const path = url.pathname.slice(base.pathname.length);
  if (request.mode === 'navigate') {
    if (path !== '' && path !== 'index.html') return;
    const answer = page(e);
    e.respondWith(answer);
    // Once the page is on its way, see whether there is a newer version to keep.
    e.waitUntil(answer.then(refresh).catch(() => {}));
  } else if (path !== LIST && path !== 'sw.js') e.respondWith(file(path, request, e.clientId));
});
