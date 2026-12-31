/* 2026-12-30 밤 주간 점수전(오너 12-27 확정 "사람과 엮기는 주간 점수전부터"): 규칙만 — 화면 = js/weekui5.js · 봇 = autodev/tools/week30.js · 시험 = tools/test_week5.js
   모두 같은 조건 = 같은 맵 · 같은 주사위 순서(n번째 굴림은 누가 언제 굴려도 같음) · 같은 적 · 빌려주는 성장(트리를 모두 연 상태, 유물과 숙련은 꺼짐). 한 주 동안 몇 번이든, 가장 높은 점수만 남음.
   규칙은 주마다 바뀜: 축복 하나 + 시련 하나 + 점수 규칙 둘. 끝은 없음 — 뒤로 갈수록 급하게 세져 20웨이브 안팎에서 진다.
   점수 = 깬 웨이브 + 빨리 이김 + 이번 주 점수 규칙 + 진 웨이브에서 깎은 몫. 순위표(서버)는 유니티 뒤 — 지금은 메달 셋 · 내 기록 · 친구 도전장(글로 주고받음). 끄기 = ?week=0 */
(function (root) {
  const D = root.D5, Game = root.Game5, M = D && D.MD; if (!M || M.wk) return; const P = Game.prototype, E = typeof process !== 'undefined' && process.env || {};
  const X = M.wk = { on: !(root.location && /[?&]week=0/.test(root.location.search)) };
  const V = X.V = { hp: 3, g: 1.2, at: 1.8, ga: 1.1, from: 5, wp: 100, fast: 0.5, par: 40, last: 0.5, medal: [0.5, 0.8, 1.1] /* 그 주 봇 점수(가운데 값)의 몇 배 */, base: 22000, orig: [40, 60, 80].map(v => Math.round(v * D.RW)), mark: [1, 1, 1] };   /* 2026-12-31 보상 20% 줄임: 40 · 60 · 80 → 32 · 48 · 64, 인장 4 → 3 */
  if (E.WV) Object.assign(V, JSON.parse(E.WV));
  /* 점수 규칙: n(G) = 지금까지 한 수 · p = 하나마다 점수 */
  const st = k => G => G.stat[k] || 0;
  X.PT = {
    jack: { ic: 'a_10', name: '잭팟 사냥', d: '잭팟마다', p: 500, n: st('dsame3') },
    nudge: { ic: 'a_11', name: '밀어붙이기', d: '넛지에 성공할 때마다', p: 150, n: st('nudgeHit'), no: 'lock' },
    abs: { ic: 'c_14', name: '삼키는 힘', d: '흡수할 때마다', p: 50, n: st('absorb') },
    star: { ic: 'a_15', name: '전직의 날', d: '전직할 때마다', p: 400, n: G => (G.stat.star2 || 0) + (G.stat.star3 || 0) },
    high: { ic: 'a_13', name: '귀한 손님', d: '전설 · 신화를 부를 때마다', p: 700, n: G => (G.stat.g3 || 0) + (G.stat.g4 || 0) },
    few: { ic: 'a_2', name: '작은 부대', d: '3명 이하로 이긴 웨이브마다', p: 400, n: G => G.mode.few || 0 },
    save: { ic: 'a_8', name: '아끼는 손', d: '이길 때 남은 골드 10마다(100까지)', p: 40, n: G => G.mode.sv || 0 },
    fam: { ic: 'c_6', name: '계열 모으기', d: '이길 때 {f} 유닛 하나마다', p: 80, n: G => G.mode.fn || 0 },
  };
  const rng = seed => { let a = (seed * 2654435761) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const h = (s, k, n) => { let a = (s ^ Math.imul(k + 1, 0x9E3779B1) ^ Math.imul(n + 1, 0x85EBCA6B)) | 0; a = Math.imul(a ^ a >>> 16, 0x45d9f3b); a = Math.imul(a ^ a >>> 16, 0x45d9f3b); return a ^ a >>> 16; };
  /* 이번 주 조건: 주 번호 하나로 모두 정해짐(기기마다 같음) */
  X.of = w => { const r = rng(w * 193 + 41), pk = L => L[(r() * L.length) | 0], T = M.TW, tw = [pk(Object.keys(T).filter(k => T[k].good))]; tw.push(pk(Object.keys(T).filter(k => !T[k].good && !T[k].tw && T[k].no !== tw[0] && k !== 'gate')));
    const K = Object.keys(X.PT).filter(k => !tw.includes(X.PT[k].no)), pt = []; while (pt.length < 2) { const k = pk(K); if (!pt.includes(k)) pt.push(k); } const fam = pk(D.FAMS6); return { id: 'week', week: w, stage: (w + ((r() * 2) | 0)) % 3, tw, fam, pt, seed: (r() * 1e9) | 0 }; };
  X.ptText = (k, fam) => X.PT[k].d.replace('{f}', D.FAM[fam].name) + ' +' + X.PT[k].p;
  X.lend = () => { const o = {}; for (const t of D.TREE || []) o[t.id] = 1; return o; };
  const isW = g => !!(g && g.mode && g.mode.id === 'week');

  { const o = M.make; M.make = (id, q) => id === 'week' ? X.of(q && q.week != null ? q.week : M.week(M.day())) : o(id, q); }
  { const o = M.wavesOf; M.wavesOf = md => md.id === 'week' ? 999 : o(md); }
  { const o = M.start; M.start = (id, q) => { if (id !== 'week') return o(id, q); const w = q && q.week != null ? q.week : M.week(M.day()), S = X.of(w); return o(id, Object.assign({}, q, { week: w, seed: S.seed, meta: X.lend() })); }; }
  { const o = Game.load; Game.load = (s, meta) => o(s, /"id":"week"/.test(s) ? X.lend() : meta); }

  /* ── 웨이브: 무한 원정처럼 10웨이브마다 더 센 보스. from 웨이브 뒤로 1웨이브마다 g배씩 급하게 */
  const cur = () => !!(M.cur && M.cur.id === 'week'), raw = (o, a) => { const c = M.cur; M.cur = null; try { return o.apply(D, a); } finally { M.cur = c; } }, eq = w => w <= 30 ? w : 21 + (w - 1) % 10, tier = w => Math.min(3, Math.ceil(w / 10)) * 10;
  const wrap = (k, f) => { const o = D[k]; D[k] = function (...a) { return cur() ? f(o, a) : o.apply(this, a); }; };
  wrap('waveKind', (o, [w]) => raw(o, [w])); wrap('judgeType', (o, [s, w]) => raw(o, [s, eq(w)])); wrap('waveSet', (o, [s, w]) => raw(o, [s, w % 10 ? eq(w) : tier(w)]));
  for (const k of ['bossKey', 'bossName']) wrap(k, (o, [s, w]) => raw(o, [s, tier(w)])); wrap('monArt', (o, [s, k, w]) => raw(o, [s, k, Math.min(30, eq(w))]));
  const up = (g, w) => Math.pow(g, Math.max(0, w - V.from)), sm = hp => { const s = M.G ? M.G.stage : 0, S = D.STAGES[s]; return hp ? S.mul * ((D.DICE_SMUL || [])[s] || 1) : S.atk; };   /* 맵이 달라도 세기는 같게 */
  wrap('waveMul', (o, [w]) => raw(o, [Math.min(30, w)]) / sm(1) * V.hp * up(V.g, w)); wrap('waveAtk', (o, [w]) => raw(o, [Math.min(30, w)]) / sm(0) * V.at * up(V.ga, w)); wrap('waveOrig', () => 0);

  /* ── 같은 주사위 순서: 굴림 · 상점 · 전투 · 웨이브 뒤마다 난수의 출발점을 주 씨앗에서 다시 정함. 굴림은 끝나면 난수를 되돌려 순서가 밀리지 않게 */
  const pre = (k, f) => { const o = P[k]; P[k] = function (...a) { if (!isW(this)) return o.apply(this, a); M.cur = this.mode; M.G = this; return f.call(this, o, a); }; };
  const iso = (g, kind, n, f) => { const r = g.rs; g.rs = h(g.mode.seed, kind, n); try { return f(); } finally { g.rs = r; } };
  pre('rollDice', function (o, a) { const r = iso(this, 1, this.rollN || 0, () => o.apply(this, a)); X.score(this); return r; });
  pre('nudge', function (o, a) { const r = iso(this, 2, this.rollN || 0, () => o.apply(this, a)); X.score(this); return r; });
  pre('rollShop', function (o, a) { this.mode.sh = (this.mode.sh || 0) + 1; return iso(this, 3, this.wave * 50 + (this.shop && this.mode.shw === this.wave ? this.mode.sh : 0), () => { this.mode.shw = this.wave; return o.apply(this, a); }); });
  pre('startBattle', function (o, a) { this.rs = h(this.mode.seed, 4, this.wave); const r = o.apply(this, a); if (r.ok) this.mode.th = this.queue.reduce((s, q) => s + q.hp, 0); return r; });
  pre('absorb', function (o, a) { const r = o.apply(this, a); X.score(this); return r; }); pre('resolve', function (o, a) { const r = o.apply(this, a); X.score(this); return r; });
  pre('winWave', function (o, a) { const md = this.mode, w = this.wave, t = this.t, n = this.units.length; const q = X.wave(w, t); md.ws = (md.ws || 0) + q.b; md.fs = (md.fs || 0) + q.f; if (n <= 3) md.few = (md.few || 0) + 1; md.fn = (md.fn || 0) + this.units.filter(u => u.fam === md.fam).length; md.sv = (md.sv || 0) + Math.min(10, Math.floor(this.gold / 10)); md.lw = { w, b: q.b, f: q.f };
    const r = o.apply(this, a); this.rs = h(md.seed, 5, w); X.score(this); return r; });
  pre('finish', function (o, a) { if (!a[0] && this.phase === 'prep') this.mode.lp = 0; /* 준비 중에 나감 = 안 싸운 웨이브는 0점 */ else if (!a[0]) { const md = this.mode, left = this.mons.filter(m => !m.dead).reduce((s, m) => s + Math.max(0, m.hp), 0) + this.queue.reduce((s, q) => s + q.hp, 0); md.lp = Math.round(this.wave * V.wp * V.last * Math.max(0, Math.min(1, 1 - left / Math.max(1, md.th || 1)))); } X.score(this); return o.apply(this, a); });

  X.wave = (w, t) => ({ b: w * V.wp, f: Math.round(w * V.wp * V.fast * Math.max(0, Math.min(1, 1 - t / V.par)) / 5) * 5 });
  X.bonus = G => G.mode.pt.map(k => ({ k, n: X.PT[k].n(G), v: X.PT[k].n(G) * X.PT[k].p }));
  X.score = G => { const md = G.mode; return md.sc = (md.ws || 0) + (md.fs || 0) + (md.lp || 0) + X.bonus(G).reduce((s, b) => s + b.v, 0); };
  /* 주마다 조건이 달라 점수도 크게 다름 → 봇 7방식이 미리 해 본 가운데 점수(백 단위)로 메달 기준을 그 주에 맞춤. 다시 굽기 = BAKE=1 node autodev/tools/week30.js 112 2970 */
  X.BAR = { from: 2970, v: [310,237,168,316,285,225,288,217,239,225,309,245,184,269,206,304,204,259,265,235,245,228,308,163,283,464,256,194,271,297,289,288,212,241,257,279,226,162,335,280,240,278,180,297,175,232,161,277,296,201,294,212,298,287,265,106] };
  X.bars = w => { const m = (X.BAR.v[w - X.BAR.from] || V.base / 100) * 100; return V.medal.map(k => Math.max(1000, Math.round(m * k / 500) * 500)); };
  X.medal = (s, w) => X.bars(w).filter(m => s >= m).length;

  /* ── 계정: A.wk = { w 주, b 최고, n 번, m 받은 메달, ch 친구 점수 } · A.wkp = 지난주 최고 · A.wkb = 통틀어 최고 */
  X.acc = META => { const A = M.roll(META), w = A.week; if (!A.wk || A.wk.w !== w) { if (A.wk && A.wk.b) A.wkp = { w: A.wk.w, b: A.wk.b }; A.wk = { w, b: 0, n: 0, m: 0 }; } return A.wk; };
  { const o = M.onEnd; M.onEnd = (META, G, win) => { const r = o(META, G, win); if (!isW(G)) return r; const A = M.acct(META), K = X.acc(META), md = G.mode, s = X.score(G); md.b1 = K.b; if (md.week !== K.w) return r;   /* 주가 바뀐 뒤 끝난 판은 기록 안 함 */
      if (s > K.b) K.b = s; A.wkb = Math.max(A.wkb || 0, s); const m = X.medal(s, md.week); let q = 0, k = 0; for (let i = K.m; i < m; i++) { q += V.orig[i]; k += V.mark[i]; } md.m0 = K.m; if (m > K.m) K.m = m; if (q || k) { M.pay(META, { orig: q, mark: k }); md.eo = q; md.ek = k; } return r; }; }
  M.OPEN.week = M.OPEN.rush;

  /* ── 친구 도전장: 주 번호 + 점수 + 확인 글자(손으로 고친 점수를 거름 · 개인 정보 없음). 다른 주 것은 안 받음 */
  const A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', enc = (v, n) => { let s = ''; for (let i = 0; i < n; i++) { s = A32[v & 31] + s; v = Math.floor(v / 32); } return s; }, dec = s => { let v = 0; for (const c of s) { const i = A32.indexOf(c); if (i < 0) return -1; v = v * 32 + i; } return v; };
  const sum = (w, s) => (h(w * 7 + 11, 9, s) >>> 0) % 32768;
  X.code = (w, s) => { const c = enc(w % 1024, 2) + enc(Math.min(1048575, s), 4) + enc(sum(w, s), 3); return 'LB-' + c.slice(0, 3) + '-' + c.slice(3, 6) + '-' + c.slice(6); };
  X.read = (txt, w) => { const m = /LB-([2-9A-Z]{3})-([2-9A-Z]{3})-([2-9A-Z]{3})/.exec(String(txt || '').toUpperCase()); if (!m) return { why: 'none' }; const c = m[1] + m[2] + m[3], k = dec(c.slice(0, 2)), s = dec(c.slice(2, 6)); if (k < 0 || s < 0) return { why: 'none' }; if (k !== w % 1024) return { why: 'week' }; return dec(c.slice(6)) === sum(w, s) ? { s } : { why: 'none' }; };

  /* 빌린 성장으로 노는 판이라 탐험 기록 · 각성석 · 유물에는 안 닿음 */
  X.late = () => { const R = root.EXP5, K = root.AWAKE5, L = root.RELIC5; if (R && R.scan && !R._wk) { R._wk = 1; const o = R.scan; R.scan = (m, G) => isW(G) ? false : o(m, G); } if (K && K.onEnd && !K._wk) { K._wk = 1; const o = K.onEnd; K.onEnd = (m, G, w) => isW(G) ? 0 : o(m, G, w); } if (L && L.start && !L._wk) { L._wk = 1; const o = L.start; L.start = (m, G) => { if (isW(G)) { G.rl = null; return; } return o(m, G); }; } };
  X.late(); if (typeof module !== 'undefined' && module.exports) module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
