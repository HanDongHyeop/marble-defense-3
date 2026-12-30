/* 2026-12-30 밤 탐험 대원 각성(오너 12-29 "탐험 전투력은 RPG식 성장으로 계속 오르게" — 08_탐험_전투력_성장길.md 의 각성템).
   각성석 = 판이 끝날 때 그 판에서 계열마다 가진 가장 높은 등급이 줌(영웅 1 · 전설 3 · 신화 8) × 이번 판에서 깬 웨이브 / 20(최대 1). 탐험 큰 보스를 이겨도 3개.
     → 신화를 이미 기록한 뒤에도 높은 등급을 뽑을 이유가 남음.
   각성 단계는 계열(대원)마다. 한 단계 = 그 대원 힘 ×1.08, 5단계마다 큰 각성 ×1.25. 한도 = 기록 등급이 영웅 5 · 전설 10 · 신화 20(등급이 올라도 단계는 그대로 남음).
   탐험 전투력에만 닿음 — 판 안 유닛 · 본편 난이도는 한 줄도 안 바뀜. 화면 = js/awakeui5.js · 끄기 ?awake=0 · 재기 = autodev/tools/awake30.js(1초) · AWK=1 tools/tree_curve5.js */
(function (root) {
  const D = root.D5, Game = root.Game5, X = root.EXP5; if (!D || !Game || !X) return;
  const A = root.AWAKE5 = { on: X.on && !(typeof location !== 'undefined' && /[?&]awake=0/.test(location.search)) && !(typeof process !== 'undefined' && process.env && process.env.AWK === '0'),
    K: { SH: [0, 0, 1, 3, 8], wv: 20, c0: 8, cg: 1.12, s: 1.08, b: 1.25, cap: [0, 0, 5, 10, 20], big: 3, gift: 2 } };
  if (!A.on) return; const K = A.K;
  A.acc = M => { const E = X.acc(M); if (!E.aw) E.aw = {}; if (E.as == null) E.as = 0; return E; };
  A.lv = (M, f) => +((M && M.exp && M.exp.aw || {})[f]) || 0;
  A.mulA = a => Math.pow(K.s, a - Math.floor(a / 5)) * Math.pow(K.b, Math.floor(a / 5));
  A.cost = a => Math.round(K.c0 * Math.pow(K.cg, a));
  A.cap = r => r ? K.cap[r.g] : 0;
  /* why: '' 할 수 있음 · none 대원 없음 · low 영웅부터 · cap 이 등급의 끝 · max 신화의 끝 · poor 각성석 모자람 */
  A.can = (M, f) => { const E = A.acc(M), r = E.rec[f], a = A.lv(M, f), cap = A.cap(r); return !r ? 'none' : !cap ? 'low' : a >= cap ? r.g >= 4 ? 'max' : 'cap' : E.as < A.cost(a) ? 'poor' : ''; };
  A.ready = M => X.isOpen(M) ? X.FAMS.filter(f => !A.can(M, f)).length : 0;
  A.up = (M, f) => { if (A.can(M, f)) return null; const E = X.settle(M), a = A.lv(M, f), c0 = X.cp(M), n = A.cost(a); E.as -= n; E.aw[f] = a + 1; return { f, a0: a, a1: a + 1, big: (a + 1) % 5 === 0, cost: n, c0, c1: X.cp(M) }; };
  /* 전투력: 대원 힘에 각성 몫을 곱함 */
  X.pf = (M, R, f) => X.pw(R[f]) * (M ? A.mulA(A.lv(M, f)) : 1);
  /* 판 안에서 계열마다 가진 가장 높은 등급 — 흡수 · 합치기로 사라져도 남게 그때그때 적음(판 저장에 같이 들어감) */
  A.scan = G => { if (!G || !G.units) return; const b = G.awb || (G.awb = {}); for (const u of G.units) if (X.FAMS.includes(u.fam) && !(b[u.fam] >= u.g)) b[u.fam] = u.g; };
  A.wave = (G, win) => win ? G.waves : G.wave - 1;
  A.gain = (G, win) => { A.scan(G); if (G.mode && G.mode.id === 'endless') return 0;   /* 무한 원정의 보상은 10웨이브마다 받는 것뿐(오너 2026-12-30) */ return Math.round(Object.values(G.awb || {}).reduce((s, g) => s + K.SH[g], 0) * Math.min(1, A.wave(G, win) / K.wv)); };
  A.onEnd = (M, G, win) => { if (!X.isOpen(M)) return 0; const E = A.acc(M), n = A.gain(G, win); E.as += n; return n; };
  /* 전부터 탐험을 하던 계정: 지금 대원 등급만큼 한 번 받고 시작 */
  A.boot = M => { const E = X.acc(M); if (!X.isOpen(M) || E.as != null) return 0; const n = X.FAMS.reduce((s, f) => s + (E.rec[f] ? K.SH[E.rec[f].g] : 0), 0) * K.gift; A.acc(M).as = n; return n; };
  const f0 = X.first; X.first = z => { const r = f0(z); r.st = X.big(z) ? K.big : 0; return r; };
  const g0 = X.fight; X.fight = (M, now) => { const r = g0(M, now); if (r && r.win && X.big(r.z)) { A.acc(M).as += K.big; r.st = K.big; } return r; };
  const s0 = Game.prototype.save; Game.prototype.save = function () { const s = s0.apply(this, arguments); if (!s || !this.awb) return s; const q = JSON.parse(s); q.awb = this.awb; return JSON.stringify(q); };
  if (typeof module !== 'undefined' && module.exports) module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
