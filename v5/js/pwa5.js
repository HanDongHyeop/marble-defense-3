/* 기기 저장 켜기(sw.js). 배포 주소에서만 · ?sw=0 = 지우고 끔 · 로비가 다 뜬 뒤에 시작해 첫 로딩을 늦추지 않음 */
(function () {
  try { performance.setResourceTimingBufferSize(3000); } catch (e) { }   /* 사파리 기본 250개 */
  const n = navigator.serviceWorker, q = location.search; if (!n || !/^https?:$/.test(location.protocol)) return; const V = ([...document.scripts].map(s => (/js\/ui5\.js\?v=(\d+)/.exec(s.src) || [])[1]).find(Boolean)); if (!V) return;   /* 판 번호가 없는 곳(개발 폴더)에서는 안 켬 */
  if (/[?&]sw=0/.test(q)) { n.getRegistrations().then(L => L.forEach(r => { if (r.scope.startsWith(new URL('./', location.href).href)) r.unregister(); })); if (window.caches) for (const k of ['lb5-files', 'lb5-meta']) caches.delete(k); return; }
  let sent = 0; const keep = () => { const w = n.controller; if (!w || sent) return; sent = 1; const L = new Set([...document.scripts].map(s => s.src).filter(Boolean)); for (const e of performance.getEntriesByType('resource')) if (/\/(font|sfx|img)\//.test(e.name) && !/\/bgm_/.test(e.name)) L.add(e.name); for (const k in window.P5.IM) { const i = window.P5.IM[k]; if (i && i.src && !i._q && (i.naturalWidth || !i.complete)) L.add(i.src); }   /* 받는 중인 그림도 넣음(v8.22부터 줄 세워 받아, 이 순간 받던 그림이 빠져 다음 배포 때 다시 받았음) */ w.postMessage({ t: 'keep', v: V, L: [...L].filter(u => /^https?:/.test(u)) }); };
  n.addEventListener('message', e => { if (e.data && e.data.t === 'kept') window.PWA5 = 'kept'; });
  const go = () => { if (!(window.S5 && window.S5.uiOK && window.P5)) return setTimeout(go, 500); setTimeout(() => { n.register('sw.js').then(() => n.ready).then(() => { if (n.controller) keep(); else n.addEventListener('controllerchange', keep); }).catch(() => { }); }, 4000); }; go();
})();
