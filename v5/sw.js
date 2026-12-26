/* 복권 바운드 · 기기 저장(서비스 워커) 2026-12-26 v7.90
   목적: 두 번째 실행부터 바뀐 파일만 받음 · 인터넷이 끊겨도 켜짐. 옛 그림이 남지 않게 '내용 지문'이 같은 것만 꺼내 씀.
   - 첫 문서(index.html)는 늘 서버에 먼저 물어봄(4초 안에 답이 없으면 저장된 것) → 그 안의 판 번호(?v=)로 files.json(파일 지문 목록)을 고름
   - 그림 · 글꼴 · 효과음 = 경로 + 지문이 열쇠 / js = 주소 전체(?v= 포함)가 열쇠 / 목록에 없거나 조금이라도 이상하면 그냥 인터넷
   - 배경음(<audio> · sfx/bgm_*)은 절대 건드리지 않음 — 사파리는 206 부분 응답이 아니면 재생을 안 함
   끄기: 주소 뒤 ?sw=0(기기 저장을 지우고 끔). 급할 때 모두 끄기 = 이 파일을 self.registration.unregister() 한 줄로 바꿔 배포 */
const C = 'lb5-files', M = 'lb5-meta', S = new URL('./', self.location).href; let map = null, mapP = null;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const rel = u => { const x = new URL(u); return x.origin === self.location.origin && x.href.startsWith(S) ? decodeURIComponent(x.pathname.slice(new URL(S).pathname.length)) : null; };
const keyOf = p => S + encodeURI(p) + '?h=' + map.f[p];
async function lastMap() { try { const r = await (await caches.open(M)).match(S + 'files.json'); return r ? await r.json() : null; } catch (e) { return null; } }
async function useVer(v) {   /* 이 판의 지문 목록으로 바꿈. 못 받거나 판이 다르면 목록 없음 = 전부 인터넷 */
  if (map && map.v === v) return; const old = await lastMap(); if (old && old.v === v) { map = old; return; } map = null; await (await caches.open(M)).delete(S + 'files.json');   /* 새 판인데 옛 목록이 남으면 옛 그림이 나옴 → 먼저 지움 */
  try { const r = await fetch(S + 'files.json?v=' + v, { cache: 'no-store' }); if (!r.ok) return; const j = await r.clone().json(); if (j.v !== v) return; await (await caches.open(M)).put(S + 'files.json', r); map = j; clean(); } catch (e) { map = null; } }
async function clean() { try { const m = map, c = await caches.open(C); for (const q of await c.keys()) { const p = rel(q.url), s = new URL(q.url).searchParams; if (map !== m) return; if (/\.js$/.test(p) ? s.get('v') !== m.v : m.f[p] !== s.get('h')) await c.delete(q); } } catch (e) { } }
async function page(req) { const c = await caches.open(M), k = S + 'index.html'; let done = null;
  const net = fetch(k, { cache: 'no-cache' }).then(async r => { if (!r.ok) throw new Error(r.status); const t = await r.clone().text(), v = (/js\/ui5\.js\?v=(\d+)/.exec(t) || [])[1]; if (v && !done) await useVer(v); if (!done) await c.put(k, r.clone()); return r; });
  const old = await c.match(k); if (!old) return net.catch(() => fetch(req)); net.catch(() => { });
  const r = await Promise.race([net.catch(() => null), new Promise(f => setTimeout(() => f(null), 4000))]); if (r) return r;
  done = 1; map = await lastMap(); return old; }
async function file(req, p) {
  if (!map) map = await (mapP || (mapP = lastMap())); mapP = null; const js = /\.js$/.test(p); let k = null;
  if (js) k = new URL(req.url).searchParams.get('v') ? req.url : null; else if (map && map.f[p]) k = keyOf(p);
  if (!k) return fetch(req); const c = await caches.open(C), hit = await c.match(k); if (hit) return hit;
  let r; try { r = await fetch(k); } catch (e) { return fetch(req); } if (!r.ok) return fetch(req);
  if (r.status === 200) { const cp = r.clone(); c.put(k, cp).catch(() => { }); } return r; }
self.addEventListener('fetch', e => { const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return; const p = rel(q.url); if (p == null || /^sfx\/bgm_/.test(p) || q.destination === 'audio' || q.destination === 'video') return;
  if (q.mode === 'navigate') { if (p === '' || p === 'index.html') { if (/[?&]sw=0/.test(q.url)) return; e.respondWith(page(q).catch(() => fetch(q))); } return; }
  if (/^(js|img|font|sfx|proto\/img)\//.test(p)) e.respondWith(file(q, p).catch(() => fetch(q))); });
/* 첫 실행에서 이미 받은 파일을 다시 받지 않고 저장(브라우저가 갖고 있는 것 → 지문이 같을 때만) */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
self.addEventListener('message', e => { const d = e.data || {}; if (d.t !== 'keep') return; e.waitUntil((async () => { if (d.v) await useVer(d.v); const m = map; if (!m) return; const c = await caches.open(C); if (d.v && !(await (await caches.open(M)).match(S + 'index.html'))) { const r = await fetch(S + 'index.html', { cache: 'no-cache' }), t = await r.clone().text(); if (r.ok && t.includes('js/ui5.js?v=' + d.v)) await (await caches.open(M)).put(S + 'index.html', r); }
  const L = d.L.slice(), one = async () => { while (L.length && map === m) { const u = L.shift(), p = rel(u); if (!p) continue; const js = /\.js$/.test(p), k = js ? u : m.f[p] ? keyOf(p) : null; if (!k || await c.match(k)) continue; try { const r = await fetch(u, { cache: 'force-cache' }); if (r.status !== 200) continue; if (!js) { const b = await r.clone().arrayBuffer(); if (hex(await crypto.subtle.digest('SHA-256', b)).slice(0, 12) !== m.f[p]) continue; } await c.put(k, r); } catch (x) { } } };
  await Promise.all([one(), one(), one()]); if (e.source) e.source.postMessage({ t: 'kept' }); })()); });
