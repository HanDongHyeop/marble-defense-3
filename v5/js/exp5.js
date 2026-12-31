/* 2026-12-27 밤 탐험(오너 아이템 52): 자리를 비운 동안에도 보물 상자가 쌓이는 시간제 보상.
   파티 = 계열마다 판 안에서 한 번이라도 연 가장 높은 등급, 그 등급에서 가장 높은 레벨(기록 없는 계열은 빈칸) — 저절로 짜임, 고르는 것 없음.
   한 사람 힘 = GP[등급] × (1 + 레벨 몫, Lv100에서 두 배 · 낮은 레벨일수록 한 칸이 큼) → 등급이 오르면 레벨이 1로 돌아가도 힘이 절대 줄지 않는다.
   ★2026-12-29 오너 "유닛 자리는 그대로, 왼쪽 → 오른쪽으로 넘어가며 실제로 싸우는 탐험 · 전투력만 보이기 · 기준 미달이면 보스에게 짐":
     전투력 = 대원 힘의 합 × 12 × (1 + 계정 성장 몫 — 성장 트리 칸 · 계열 숙련 · 도감 · 유물, 아래 GROW)
     구역 z(1 ~) = 지금 사냥하는 곳. 상자에 걸리는 시간 · 기원석은 구역이 정한다(힘이 아니라). 구역 보스를 이기면 다음 구역 → 시간당 보상이 오름
     보스 = 전투력 ≥ X.need(z) 이면 이김, 모자라면 짐(남은 생명력을 보여 줌). 도전은 언제든 · 잃는 것 없음 · 운 없음
   판 규칙 · 값은 한 줄도 안 건드린다. 화면 = js/expui5.js · 끄기 ?exp=0 · 관문 간격 확인 = EXPD=6 node tools/tree_curve5.js */
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game) return;
  const X = root.EXP5 = { on: !(typeof location !== 'undefined' && /[?&]exp=0/.test(location.search)), GP: [1, 2, 4, 8, 16], LVC: 100, LVP: 0.6, CAPH: 8, V: { n0: 140, n1: 9000, nk: 0.8, h0: 1, h1: 34, hk: 0.7, tMax: 120, tMin: 40, rw: 0.8, mark: 20, fz: 40, fk: 2, hz: 50, hx: 1.2 } };
  X.pw = r => r ? X.GP[r.g] * (1 + Math.pow(Math.min(X.LVC, Math.max(1, r.lv)) / X.LVC, X.LVP)) : 0;
  X.better = (a, b) => !b || a.g > b.g || (a.g === b.g && a.lv > b.lv);
  X.acc = M => { const E = M.exp || (M.exp = {}); if (!E.rec) E.rec = {}; return E; };
  X.pf = (M, R, f) => X.pw(R[f]);   /* 그 계정에서의 대원 힘 — 각성(js/awake5.js)이 여기에 곱함. M 없이 부르면 맨 힘 */
  X.FAMS = D.FAMS6;   /* 탐험 대원이 될 수 있는 계열 — 계열이 늘면(6 → 10종) 여기에만 더하면 힘 · 자리 · 각성이 따라옴 */
  X.sum = (R, M) => X.FAMS.reduce((s, f) => s + X.pf(M, R, f), 0);
  /* 계정 성장 몫: 새 성장(유물 …)이 생기면 여기에 한 줄 — k 이름표 · n 화면 글 · f(META) = 더해지는 몫 */
  const N = o => Object.keys(o || {}).filter(k => o[k] > 0).length;
  X.GROW = [{ k: 'tree', n: '성장', f: M => 0.012 * Object.keys(M.nodes || {}).filter(k => M.nodes[k] && k.indexOf('m_') !== 0).length + 0.005 * Math.max(0, Math.min(60, +(M.nodes || {}).zinf || 0) - 1) },   /* 반복 칸(별의 단련)은 첫 단계가 칸 하나, 그 뒤 단계마다 0.5% */
    { k: 'mast', n: '숙련', f: M => 0.02 * D.FAMS6.reduce((s, f) => s + Math.min(D.MAST.max, +(M.nodes || {})['m_' + f] || 0), 0) },
    { k: 'book', n: '도감', f: M => { const c = M.cx || {}; return 0.004 * (N(c.m) + N(c.i) + N(c.c)); } },
    { k: 'relic', n: '유물', f: M => { const R = root.RELIC5; return R && R.on && M.rel ? 0.02 * D.FAMS6.reduce((t, f) => t + R.lv(M, f), 0) : 0; } }];   /* 계열 주사위 단계(계열마다 유물 셋을 모두 1 · 2 · 4개 = 1 · 2 · 3단계)마다 2% · 여섯 계열을 다 채우면 36%. 가문의 깃발은 따로 그 계열 대원 힘을 올림(relic5.js) */
  X.mul = M => 1 + X.GROW.reduce((s, g) => s + g.f(M), 0); X.cpOf = (M, R) => Math.round(X.sum(R, M) * 12 * X.mul(M)); X.cp = M => X.cpOf(M, X.acc(M).rec);
  /* 2026-12-29 오너: 40구역(fz)부터는 구역을 fk배로 잘게 나눔 — 옛 한 구역이 두 구역. ez = 옛 간격으로 친 자리(요구 전투력 · 시간당 보상은 이 자리로 셈 → 같은 전투력이면 시간당 기원석이 전과 같음),
     늘어난 보스 수만큼 이길 때 받는 기원석은 1/fk · 인장 주는 큰 보스는 5 × fk 구역마다. 끄기 = V.fk 1. 재기 = autodev/tools/expzone58.js */
  X.ez = z => { const V = X.V; return z <= V.fz ? z : V.fz + (z - V.fz) / V.fk; };
  /* 구역 보스가 요구하는 전투력 · 구역의 상자. 5구역마다 큰 보스(전투력 한 단 더 · 인장 1) */
  X.big = z => X.ez(z) % 5 === 0; X.need = z => { const V = X.V, e = X.ez(z), q = (e - 1) / 44; return Math.round(V.n0 * Math.pow(V.n1 / V.n0, e <= 45 ? Math.pow(q, V.nk) : 1 + (q - 1) * 0.8) * (X.big(z) ? 1 + 0.05 / (z >= V.fz ? V.fk : 1) : 1) / 5) * 5; };
  /* z = 구역 → { min: 상자 하나에 걸리는 분, orig: 상자 하나의 기원석, h: 한 시간에 기원석 } */
  X.calc = (z, plus) => { const V = X.V, q = Math.min(1.35, (X.ez(z) - 1) / 44), min = Math.round(V.tMax - (V.tMax - V.tMin) * Math.min(1, q)), qh = Math.min(q, (V.hz - 1) / 44), h9 = V.h0 * Math.pow(V.h1 / V.h0, Math.pow(qh, V.hk)) + V.hx * Math.max(0, X.ez(z) - V.hz) + (plus || 0), h = h9 * V.rw, orig = h * min / 60; return { min, orig, h }; };   /* orig 는 소수 그대로(상자마다 반올림하면 구역이 올라도 시간당이 줄어 보였음) — 받을 때 정수만 주고 남은 소수는 E.fr 로 넘김 */
  X.first = z => ({ orig: Math.max(2, Math.round(X.calc(z).h * 0.6 / (z > X.V.fz ? X.V.fk : 1))), mark: X.big(z) ? 1 : 0 });   /* 보스를 이기면 바로 받는 것 */
  X.zone = M => { const E = X.acc(M), V = X.V; if (!E.fk) { if (E.z > V.fz) E.z = V.fz + (E.z - V.fz) * V.fk; E.fk = V.fk; }   /* V8.27까지의 저장: 40구역 뒤는 같은 자리의 새 번호로(시간당 보상 그대로) */
    if (!E.z) { E.z = 1; if (Object.keys(E.rec).length) { const c = X.cp(M), p = X.sum(E.rec); while (E.z < 200 && c >= X.need(E.z)) E.z++; E.z = Math.max(1, E.z - 3); const m0 = Math.round(120 - 80 * Math.min(1, p / 190)), h0 = Math.max(1, Math.round(0.09 * Math.pow(p, 1.13) * m0 / 60)) * 60 / m0; E.bo = +Math.max(0, h0 - X.calc(E.z).h / X.V.rw + 0.005).toFixed(2); } } return E.z; };   /* 전부터 하던 계정: 이길 수 있는 곳보다 세 구역 앞에서 시작(바로 세 번 이겨 봄) · bo = 옛 규칙(v8.02)이 보여 주던 시간당 기원석보다 적어지지 않게 채워 주는 몫(상자 반올림까지 셈) */
  /* 2026-12-30: 60구역(ez = hz)부터 시간당은 구역마다 +0.6씩 끝없이 — 전에는 80구역에서 멈췄고, 각성(js/awake5.js)으로 거기까지 가면 그 사이가 너무 가팔랐음 */
  X.at = (M, z) => X.calc(z, X.acc(M).bo);   /* 이 계정이 그 구역에서 받는 상자 */
  X.boss = M => { const z = X.zone(M), cp = X.cp(M), need = X.need(z), r = cp / need; return { z, cp, need, r, win: cp >= need, left: r >= 1 ? 0 : Math.max(0.03, 1 - Math.pow(r, 1.6)) }; };
  X.wins = M => { const c = X.cp(M); let z = X.zone(M), n = 0; if (!X.sum(X.acc(M).rec)) return 0; while (n < 99 && c >= X.need(z + n)) n++; return n; };
  /* 보스 도전: 누르는 순간 결과가 정해지고 저장됨(보는 동안 꺼도 그대로) */
  X.fight = (M, now) => { const b = X.boss(M), E = X.settle(M, now), c0 = X.at(M, b.z); if (!b.cp) return null; if (!b.win) { E.lose = (E.lose || 0) + 1; return Object.assign(b, { h0: c0.h, h1: c0.h }); } const f = X.first(b.z); E.z = b.z + 1; M.orig = (M.orig || 0) + f.orig; M.mark = (M.mark || 0) + f.mark; return Object.assign(b, { h0: c0.h, h1: X.at(M, E.z).h, orig: f.orig, mark: f.mark }); };
  /* v8.35 한꺼번에 돌파: 이길 수 있는 보스가 여럿 쌓였으면 그중 가장 먼 보스와 한 번 싸워 그 사이 구역을 모두 엶. 받는 것 = 하나씩 이겼을 때의 합과 똑같음(X.fight 를 그만큼 부름) */
  X.rush = (M, now) => { const n = X.wins(M); if (n < 2) return X.fight(M, now); const L = []; for (let i = 0; i < n; i++) { const r = X.fight(M, now); if (!r || !r.win) break; L.push(r); } const a = L[0], b = L[L.length - 1], sum = k => L.reduce((s, r) => s + (r[k] || 0), 0); return Object.assign(b, { n: L.length, z0: a.z, h0: a.h0, orig: sum('orig'), mark: sum('mark'), st: sum('st') }); };
  X.isOpen = M => X.on && !!(M.exp && M.exp.open);
  /* 판 안에서 지금 있는 유닛을 훑어 기록을 올림(오르면 true). 처음 오를 때의 옛 기록을 snap에 남겨 판 끝에 견줌 */
  X.scan = (M, G) => { if (!X.on || !G || !G.units) return false; const E = X.acc(M); let up = false; for (const u of G.units) { if (!X.FAMS.includes(u.fam)) continue; const n = { g: u.g, lv: u.lv, s: u.star, b: u.br || 0 }, o = E.rec[u.fam]; if (!X.better(n, o)) continue; const S = E.snap || (E.snap = {}); if (!(u.fam in S)) S[u.fam] = o || null; X.settle(M); E.rec[u.fam] = n; up = true; } return up; };
  /* 기록이 바뀌기 전 속도로 지금까지 온 길을 셈해 둠: prog = 다음 상자까지 온 몫(0~1) · n = 쌓인 상자 · go = 지금 쌓인 상자의 기원석 합 */
  X.settle = (M, now) => { const E = X.acc(M); now = now == null ? Date.now() : now; if (!E.open) return E; if (E.t == null || now < E.t) { E.t = now; return E; } const z = X.zone(M), c = X.at(M, z); if (!X.sum(E.rec)) { E.t = now; return E; }
    const cap = X.cap(c), room = cap - (E.n || 0); let add = (now - E.t) / 6e4 / c.min + (E.prog || 0), k = Math.floor(add + 1e-9); if (k >= room) { k = Math.max(0, room); E.prog = 0; } else E.prog = add - k; E.t = now;
    for (let i = 0; i < k; i++) { E.n = (E.n || 0) + 1; E.go = (E.go || 0) + c.orig; E.cnt = (E.cnt || 0) + 1; if (E.cnt % X.V.mark === 0) E.gm = (E.gm || 0) + 1; } return E; };
  X.cap = c => Math.max(1, Math.floor(X.CAPH * 60 / c.min));   /* 8시간이면 가득 참 */
  X.state = (M, now) => { const E = X.settle(M, now), p = X.sum(E.rec, M), z = X.zone(M), c = X.at(M, z), cap = X.cap(c); return { E, p, z, min: c.min, orig: p ? c.orig : 0, h: p ? c.h : 0, cap, n: E.n || 0, full: (E.n || 0) >= cap, prog: E.prog || 0, left: Math.ceil((1 - (E.prog || 0)) * c.min) }; };
  X.take = (M, now) => { const E = X.settle(M, now), all = (E.go || 0) + (E.fr || 0), r = { orig: Math.floor(all + 1e-6), mark: E.gm || 0, n: E.n || 0 }; if (!r.n) return null; E.fr = Math.max(0, all - r.orig); E.n = 0; E.go = 0; E.gm = 0; M.orig = (M.orig || 0) + r.orig; M.mark = (M.mark || 0) + r.mark; return r; };
  /* 숲 쉬움을 처음 깨면 열림 — 첫 상자 하나는 바로 받을 수 있게 들고 시작 */
  X.open = (M, now) => { const E = X.acc(M); if (E.open) return false; E.open = 1; E.z = 1; E.fk = X.V.fk; E.t = now == null ? Date.now() : now; const c = X.calc(1); E.n = 1; E.go = Math.max(1, Math.round(c.orig)); E.cnt = 1; E.prog = 0; return true; };
  /* 판 끝에 보여 줄 기록 갱신 목록(없으면 null). 부르면 비워짐 · c0 → c1 = 전투력 · w = 지금 이길 수 있는 보스 수(w0 = 기록 전) */
  X.news = M => { const E = X.acc(M), S = E.snap; if (!S) return null; delete E.snap; const L = Object.keys(S).map(f => ({ f, a: S[f], b: E.rec[f] })), R0 = Object.assign({}, E.rec); for (const q of L) if (q.a) R0[q.f] = q.a; else delete R0[q.f]; const c0 = X.cpOf(M, R0), c1 = X.cp(M), z = X.zone(M); L.sort((x, y) => (X.pw(y.b) - X.pw(y.a)) - (X.pw(x.b) - X.pw(x.a))); return { L, c0, c1, z, w: X.wins(M), w0: c0 >= X.need(z) ? 1 : 0 }; };
})(typeof window !== 'undefined' ? window : globalThis);
