/* 2026-12-27 밤 탐험(오너 아이템 52): 자리를 비운 동안에도 보물 상자가 쌓이는 시간제 보상.
   파티 = 계열마다 판 안에서 한 번이라도 연 가장 높은 등급, 그 등급에서 가장 높은 레벨(기록 없는 계열은 빈칸) — 저절로 짜임, 고르는 것 없음.
   한 사람 힘 = GP[등급] × (1 + 레벨 몫, Lv100에서 두 배 · 낮은 레벨일수록 한 칸이 큼) → 등급이 오르면 레벨이 1로 돌아가도 힘이 절대 줄지 않는다.
   힘의 합 → 상자 하나에 걸리는 시간(걸음)과 상자에 든 기원석(짐). 판 규칙 · 값은 한 줄도 안 건드린다. 화면 = js/expui5.js · 끄기 ?exp=0 · 수치 확인 = EXPD=6 node tools/tree_curve5.js */
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game) return;
  const X = root.EXP5 = { on: !(typeof location !== 'undefined' && /[?&]exp=0/.test(location.search)), GP: [1, 2, 4, 8, 16], LVC: 100, LVP: 0.6, CAPH: 8, V: { rate: 0.09, pow: 1.13, tMax: 120, tMin: 40, pFull: 190, mark: 16 } };
  X.pw = r => r ? X.GP[r.g] * (1 + Math.pow(Math.min(X.LVC, Math.max(1, r.lv)) / X.LVC, X.LVP)) : 0;
  X.better = (a, b) => !b || a.g > b.g || (a.g === b.g && a.lv > b.lv);
  X.acc = M => { const E = M.exp || (M.exp = {}); if (!E.rec) E.rec = {}; return E; };
  X.sum = R => D.FAMS6.reduce((s, f) => s + X.pw(R[f]), 0);
  /* p = 힘의 합 → { min: 상자 하나에 걸리는 분, orig: 상자 하나의 기원석, h: 한 시간에 기원석 } */
  X.calc = p => { const V = X.V, min = Math.round(V.tMax - (V.tMax - V.tMin) * Math.min(1, p / V.pFull)), h = V.rate * Math.pow(p, V.pow), orig = p > 0 ? Math.max(1, Math.round(h * min / 60)) : 0; return { min, orig, h: orig * 60 / min }; };
  X.isOpen = M => X.on && !!(M.exp && M.exp.open);
  /* 판 안에서 지금 있는 유닛을 훑어 기록을 올림(오르면 true). 처음 오를 때의 옛 기록을 snap에 남겨 판 끝에 견줌 */
  X.scan = (M, G) => { if (!X.on || !G || !G.units) return false; const E = X.acc(M); let up = false; for (const u of G.units) { if (!D.FAMS6.includes(u.fam)) continue; const n = { g: u.g, lv: u.lv, s: u.star, b: u.br || 0 }, o = E.rec[u.fam]; if (!X.better(n, o)) continue; const S = E.snap || (E.snap = {}); if (!(u.fam in S)) S[u.fam] = o || null; X.settle(M); E.rec[u.fam] = n; up = true; } return up; };
  /* 기록이 바뀌기 전 속도로 지금까지 온 길을 셈해 둠: prog = 다음 상자까지 온 몫(0~1) · n = 쌓인 상자 · go = 지금 쌓인 상자의 기원석 합 */
  X.settle = (M, now) => { const E = X.acc(M); now = now == null ? Date.now() : now; if (!E.open) return E; if (E.t == null || now < E.t) { E.t = now; return E; } const c = X.calc(X.sum(E.rec)); if (!c.orig) { E.t = now; return E; }
    const cap = X.cap(c), room = cap - (E.n || 0); let add = (now - E.t) / 6e4 / c.min + (E.prog || 0), k = Math.floor(add + 1e-9); if (k >= room) { k = Math.max(0, room); E.prog = 0; } else E.prog = add - k; E.t = now;
    for (let i = 0; i < k; i++) { E.n = (E.n || 0) + 1; E.go = (E.go || 0) + c.orig; E.cnt = (E.cnt || 0) + 1; if (E.cnt % X.V.mark === 0) E.gm = (E.gm || 0) + 1; } return E; };
  X.cap = c => Math.max(1, Math.floor(X.CAPH * 60 / c.min));   /* 8시간이면 가득 참 */
  X.state = (M, now) => { const E = X.settle(M, now), p = X.sum(E.rec), c = X.calc(p), cap = X.cap(c); return { E, p, min: c.min, orig: c.orig, h: c.h, cap, n: E.n || 0, full: (E.n || 0) >= cap, prog: E.prog || 0, left: Math.ceil((1 - (E.prog || 0)) * c.min) }; };
  X.take = (M, now) => { const E = X.settle(M, now), r = { orig: E.go || 0, mark: E.gm || 0, n: E.n || 0 }; if (!r.n) return null; E.n = 0; E.go = 0; E.gm = 0; M.orig = (M.orig || 0) + r.orig; M.mark = (M.mark || 0) + r.mark; return r; };
  /* 숲 쉬움을 처음 깨면 열림 — 첫 상자 하나는 바로 받을 수 있게 들고 시작 */
  X.open = (M, now) => { const E = X.acc(M); if (E.open) return false; E.open = 1; E.t = now == null ? Date.now() : now; const c = X.calc(X.sum(E.rec)); E.n = 1; E.go = c.orig || 1; E.cnt = 1; E.prog = 0; return true; };
  /* 판 끝에 보여 줄 기록 갱신 목록(없으면 null). 부르면 비워짐 */
  X.news = M => { const E = X.acc(M), S = E.snap; if (!S) return null; delete E.snap; const L = Object.keys(S).map(f => ({ f, a: S[f], b: E.rec[f] })), R0 = Object.assign({}, E.rec); for (const q of L) if (q.a) R0[q.f] = q.a; else delete R0[q.f]; const c0 = X.calc(X.sum(R0)), c1 = X.calc(X.sum(E.rec)); L.sort((x, y) => (X.pw(y.b) - X.pw(y.a)) - (X.pw(x.b) - X.pw(x.a))); return { L, c0, c1 }; };
})(typeof window !== 'undefined' ? window : globalThis);
