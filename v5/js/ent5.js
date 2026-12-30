/* 2026-12-30 메인 입장 재화 「식량」(오너 확정: 기본 최대 100 · 성장 트리로 150 → 200 → 250 · 한 판 10 · 5분에 1) — 규칙만(화면 = js/entui5.js).
   설계 = _기획/복권바운드/10_입장_재화_설계.md. 본편에만 씀: 도전 네 가지 · 주간 · 탐험 · 이어 하기 · 첫 접속 안내 판은 안 씀. 무한 원정용은 아직 없음.
   앞 스테이지(숲) 보통을 깨기 전에는 쓰지도 보이지도 않음(V.from) · 진 판은 절반 돌려줌(V.back). 끄는 스위치 없음 — 시험은 설정 창 재화 칸.
   저장 = META.ent { n: 가진 수, t: 마지막으로 하나 찬 때(ms) } — 앱을 꺼 둔 동안도 시각 차이로 참. 기기 시계를 뒤로 돌리면 그때부터 다시 셈(줄지 않고, 막혀 버리지도 않음) */
(function (root) {
  const E = root.ENT5 = { V: { max: 100, up: { ze1: 150, ze2: 200, ze3: 250 }, cost: 10, per: 300, back: 5, from: 2 } }, V = E.V;
  const now = t => t == null ? Date.now() : t, PER = () => V.per * 1000;
  E.max = M => { let m = V.max; for (const k in V.up) if (M && M.nodes && M.nodes[k]) m = Math.max(m, V.up[k]); return m; };
  E.on = M => { const D = root.D5, p = (M && M.prog) || {}, S = (D && D.STAGES) || []; return S.some((s, i) => (p[s.id] || 0) >= (i ? 1 : V.from)); };   /* 숲 보통을 깸(또는 그 뒤 스테이지를 하나라도 깸) */
  /* 지금까지 찬 것을 더함 */
  E.sync = (M, t) => { t = now(t); const e = M.ent && Number.isFinite(M.ent.n) && Number.isFinite(M.ent.t) ? M.ent : (M.ent = { n: E.max(M), t }), m = E.max(M); if (t < e.t) e.t = t; if (e.n >= m) { e.t = t; return e; } const k = Math.floor((t - e.t) / PER()); if (k > 0) { e.n = Math.min(m, e.n + k); e.t = e.n >= m ? t : e.t + k * PER(); } return e; };
  E.n = (M, t) => E.sync(M, t).n;
  E.next = (M, t) => { t = now(t); const e = E.sync(M, t); return e.n >= E.max(M) ? 0 : Math.ceil((e.t + PER() - t) / 1000); };                                  /* 다음 하나까지 초(가득이면 0) */
  E.wait = (M, want, t) => { t = now(t); const e = E.sync(M, t), d = Math.min(want, E.max(M)) - e.n; return d <= 0 ? 0 : Math.ceil((e.t + d * PER() - t) / 1000); };   /* want 개가 될 때까지 초 */
  E.can = (M, t) => !E.on(M) || E.n(M, t) >= V.cost;
  /* 한 판 몫을 냄: 낸 수(0 = 공짜 판) · 모자라면 null */
  E.pay = (M, t) => { if (!E.on(M)) return 0; t = now(t); const e = E.sync(M, t); if (e.n < V.cost) return null; e.n -= V.cost; return V.cost; };
  E.add = (M, n, t) => { const e = E.sync(M, t), m = E.max(M); if (n > 0 && e.n < m) e.n = Math.min(m, e.n + n); return e.n; };
  E.set = (M, v, t) => { const e = E.sync(M, t); e.n = Math.max(0, Math.floor(+v || 0)); e.t = now(t); return e.n; };                                          /* 디버그 충전: 최대를 넘겨도 됨 */
  /* 판이 끝남: 졌고 식량을 낸 판이면 절반을 돌려줌(한 판에 한 번) → 실제로 돌아온 수 */
  E.end = (M, G, win, t) => { const p = G && G.ent; if (!p) return 0; G.ent = 0; if (win) return 0; const a = E.n(M, t); return E.add(M, V.back, t) - a; };
  E.clock = s => s >= 3600 ? Math.floor(s / 3600) + '시간' + (Math.floor(s % 3600 / 60) ? ' ' + Math.floor(s % 3600 / 60) + '분' : '') : s >= 60 ? Math.ceil(s / 60) + '분' : Math.max(1, s) + '초';
  E.mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
