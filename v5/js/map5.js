/* 2026-12-28 도전 지도(오너 아이템 56): 벌집 지도를 아래에서 위로. 규칙만 — 화면 = js/mapui5.js · 그림 = img/map/ · 봇 = tools/map_bot5.js · 시험 = tools/test_map5.js
   칸 하나 = 전투 한 번. 유닛 · 레벨 · 남은 피 · 아이템 · 코어 · 골드가 모두 다음 칸으로 이어진다. 끄기 = ?map=0(옛 「오늘의 도전」)
   줄: 가운데(C)는 정수 높이 0~7, 양옆(L · R)은 반 칸 높이 0.5~7.5, 맨 위 8 = 보스(셋 다에서 들어감). 갈 수 있는 곳 = 위 · 왼쪽 위 · 오른쪽 위 */
(function (root) {
  const D = root.D5, Game = root.Game5, M = D && D.MD; if (!M || M.map) return; const P = Game.prototype, E = typeof process !== 'undefined' && process.env || {};
  const X = M.map = { on: !(root.location && /[?&]map=0/.test(root.location.search)), TOP: 8 };
  /* 값(봇 8방식 × 성장 단계로 맞춤 · tools/map_bot5.js). hp · atk = 높이마다의 세기(지난 웨이브 몇의 적인가 e, 그 위에 곱하는 호흡 b) */
  const V = X.V = { hp: 1, atk: 1, gn: 1.05, gna: 1.03, gx: 1.057, gxa: 1.034 /* 지도 11부터 한 장마다 더(다 키운 계정이 30까지 100%였음) */, hard: 1, hardA: 1, mid: 0.36, midA: 0.6, boss: 0.85, bossA: 0.9, ease: [0.76, 0.88] /* 지도 1 · 2는 처음 하는 사람 몫 */, low: 0.06, abs: 0.3, heal: [0.3, 0.5], gold: 40, hg: 200, eg: 22, ess: 2,
    e: { 0: 1, 0.5: 2, 1: 3, 1.5: 4, 2.5: 5, 3: 6, 3.5: 7, 4: 9, 5.5: 9, 6: 11, 6.5: 10, 7.5: 12, 8: 14 },
    b: { 0: 0.8, 0.5: 0.95, 1: 1, 1.5: 1, 2.5: 0.95, 3: 1, 3.5: 1.05, 4: 1.05, 5.5: 0.85, 6: 1, 6.5: 1, 7.5: 0.95, 8: 1.05 } };
  if (E.MV) { const o = JSON.parse(E.MV); for (const k in o) V[k] = typeof o[k] === 'object' && !Array.isArray(o[k]) ? Object.assign(V[k], o[k]) : o[k]; }
  const rng = seed => { let a = (seed * 2654435761) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const EASYT = ['fast', 'swift', 'frail', 'dull'], HARDT = ['tough', 'horde', 'armor'];
  X.fight = c => !!c && /^(start|easy|hard|mid|boss)$/.test(c.k);
  X.next = (mp, id) => { const c = mp.cells[id]; if (!c) return []; const at = (q, y) => y >= X.TOP ? mp.cells.B : mp.cells[q + y], L = c.c === 'C' ? [at('L', c.y + 0.5), at('C', c.y + 1), at('R', c.y + 0.5)] : c.c === 'L' ? [at('L', c.y + 1), at('C', c.y + 0.5)] : c.c === 'R' ? [at('C', c.y + 0.5), at('R', c.y + 1)] : []; return [...new Set(L.filter(q => q && q.k !== 'void' && (q.id !== 'B' || c.y >= 7)))].map(q => q.id); };
  /* 지도 만들기: 뼈대는 같고 씨앗(지도 번호)마다 빈 칸 · 옆길의 어려운 칸 · 쉼터 자리 · 코어 · 전투가 바뀐다. 규칙에 안 맞으면 다음 씨앗으로 */
  X.core = (r, meta, used, lend) => { const ok = k => D.CORE[k] && !used.includes(k) && (!D.CORE[k].node || (meta || {})[D.CORE[k].node]) && !(lend && ['crown', 'ban', 'seal', 'echo', 'grail', 'leaf'].includes(k)), L = D.DICE_CORE_POOL.filter(ok); const k = L[(r() * L.length) | 0] || null; if (k) used.push(k); return k; };
  X.make = (n, meta) => { for (let t = 0; t < 40; t++) { const mp = build(n, meta, t); if (!X.bad(mp)) return mp; } return build(1, meta, 0); };
  function build(n, meta, t) { const r = rng(n * 613 + t * 97 + 29), cells = {}, used = [], pk = L => L[(r() * L.length) | 0], put = (c, y, k, o) => { const id = c === 'B' ? 'B' : c + y; return cells[id] = Object.assign({ id, c, y, k }, o); };
    const s = r() < 0.5 ? 'L' : 'R', z = s === 'L' ? 'R' : 'L', sw = r() < 0.5;
    ['start', 'hard', sw ? 'rest' : 'heal', 'hard', 'mid', 'heal', 'hard', sw ? 'heal' : 'rest'].forEach((k, y) => put('C', y, k)); cells.C5.h = 1; if (cells.C2.k === 'heal') cells.C2.h = 0; if (cells.C7.k === 'heal') cells.C7.h = 0;
    for (const c of ['L', 'R']) for (let y = 0.5; y < 8; y++) put(c, y, y === 4.5 ? 'void' : 'easy');
    if (n > 1) { cells[s + pk([2.5, 6.5])].k = 'void'; const q = pk([1.5, 3.5, 5.5, 7.5]); cells[z + q].k = 'hard'; if (r() < 0.6) { const w = cells[s + pk([3.5, 5.5])]; if (w.k === 'easy') { w.k = 'heal'; w.h = 0; } } }
    put('B', X.TOP, 'boss'); const q = 1 + 0.12 * (n - 1), R = v => Math.max(1, Math.round(v * q)); let g = 0;
    for (const c of Object.values(cells).sort((a, b) => a.y - b.y)) { if (!X.fight(c)) continue; c.tr = c.k === 'hard' ? pk(HARDT) : c.k === 'easy' ? pk(EASYT) : c.k === 'boss' ? 'boss' : null;
      if (c.k === 'hard' || c.k === 'mid') { c.core = X.core(r, meta, used); } else if (c.k === 'easy') { c.core = X.core(r, meta, used.slice(-6), 1); c.lend = 1; }
      c.rw = c.k === 'hard' ? { orig: R(7), gold: V.hg } : c.k === 'mid' ? { orig: R(12), ess: 3 } : c.k === 'boss' ? { orig: R(20), mark: 1 } : c.k === 'easy' ? (g++ % 3 === 2 ? { orig: R(2) } : g % 2 ? { gold: V.eg } : { ess: V.ess }) : {}; }
    return { n, t, st: (n - 1) % 3, tier: Math.floor((n - 1) / 3) % 3, cells }; }
  /* 지도 확인: 막다른 길 0 · 어려운 칸을 하나도 안 밟는 길이 있음 · 길 하나뿐인 자리가 있음. 돌려주는 값 = 어긋난 까닭('' = 통과) */
  X.paths = mp => { const o = []; (function go(id, L) { const q = L.concat(id); if (id === 'B') return o.push(q); X.next(mp, id).forEach(k => go(k, q)); })('C0', []); return o; };
  X.bad = mp => { const C = mp.cells; for (const id in C) if (C[id].k !== 'void' && id !== 'B' && !X.next(mp, id).length) return '막다른 길 ' + id; const L = X.paths(mp); if (!L.length) return '길 없음'; const hard = p => p.filter(k => C[k].k === 'hard').length, f = p => p.filter(k => X.fight(C[k])).length;
    if (!L.some(p => !hard(p))) return '쉬운 길 없음'; if (!L.some(p => hard(p) >= 3)) return '지름길 없음'; if (!L.every(p => p.includes('C4'))) return '중간 보스를 피함'; if (Math.max(...L.map(f)) > 13) return '너무 김'; const seen = new Set(L.flat()); for (const id in C) if (C[id].k !== 'void' && !seen.has(id)) return '못 가는 칸 ' + id; return ''; };

  /* ── 판 */
  const isM = () => !!(M.cur && M.cur.id === 'map'), cell = () => M.cur.mp.cells[M.cur.at], raw = (o, a) => { const c = M.cur; M.cur = null; try { return o.apply(D, a); } finally { M.cur = c; } };
  X.cell = G => G.mode.mp.cells[G.mode.at];
  { const o = M.make; M.make = (id, q) => { if (id !== 'map') return o(id, q); q = q || {}; const n = q.map || 1, mp = X.make(n, q.meta); return { id, n, stage: mp.st, mp, at: 'C0', fw: 1, done: [], tw: [], lend: null, pick: 0, got: {} }; }; }
  { const o = M.wavesOf; M.wavesOf = md => md.id === 'map' ? 999 : o(md); }
  { const o = M.start; M.start = (id, q) => { const g = o(id, q); if (id === 'map') { g.gold += V.gold; X.enter(g, 'C0'); } return g; }; }
  X.enter = (G, id) => { const md = G.mode, c = md.mp.cells[id]; md.at = id; md.fw = G.wave; md.pick = 0; md.tw = c.tr ? [c.tr] : []; md.lend = c.lend && !G.cores.includes(c.core) ? c.core : null; return c; };
  X.can = (G, id) => !!(G.mode.pick && G.phase === 'prep' && !G.pending.length && X.next(G.mode.mp, G.mode.at).includes(id));
  /* 다음 칸으로. 돌려주는 값 = { c, heal: [유닛마다 전 · 후] } · 쉼터는 길목 카드가 열림 */
  X.go = (G, id) => { if (!X.can(G, id)) return null; const md = G.mode, c = md.mp.cells[id]; if (X.fight(c)) return { c: X.enter(G, id) }; md.at = id; md.done.push(id); const r = { c };
    if (c.k === 'heal') { const v = V.heal[c.h]; r.heal = G.units.map(u => { const a = X.hr(u), b = Math.min(1, a + v); u.hr = b; return { id: u.id, a, b }; }); G.stat.mheal = (G.stat.mheal || 0) + 1; }
    if (c.k === 'rest') { M.cur = md; M.G = G; M.road(G); } return r; };
  X.hr = u => u.hr == null ? 1 : u.hr;
  X.star = G => G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv || a.id - b.id)[0] || null;   /* 대표 = 가장 센 유닛 */
  X.hold = md => { const o = { orig: 0, mark: 0 }; for (const id of md.done) { const w = md.mp.cells[id].rw || {}; o.orig += w.orig || 0; o.mark += w.mark || 0; } return o; };   /* 이 지도에서 모은 재화 */

  /* ── 웨이브 번호를 읽는 규칙 */
  const wrap = (k, f) => { const o = D[k]; D[k] = function (...a) { return isM() ? f(o, a) : o.apply(this, a); }; }, now = w => w === M.cur.fw, sets = () => Math.min(2, Math.floor((M.cur.n - 1) / 3)), bw = () => 10 * (M.cur.mp.tier + 1), kd = () => cell().k;
  const comp = c => c.k === 'mid' ? 15 : c.k === 'boss' ? 10 : V.e[c.y] % 5 === 0 ? V.e[c.y] + 1 : V.e[c.y];   /* 어느 웨이브의 적 무리인가 */
  const cw = c => c.k === 'boss' ? bw() : c.y < 1 ? comp(c) /* 첫 칸은 어느 지도나 거의 이김 */ : comp(c) + (c.k === 'mid' ? 0 : comp(c) > 9 && sets() > 1 ? 10 : comp(c) < 10 ? 10 * sets() : 10 * Math.min(1, sets()));
  wrap('waveKind', (o, [w]) => now(w) ? { judge: kd() === 'mid', boss: kd() === 'boss' } : { judge: false, boss: false });
  wrap('judgeType', (o, [st]) => kd() === 'mid' ? raw(o, [st, 15]) : null);
  wrap('waveSet', (o, [st]) => { const c = cell(); return c.k === 'boss' ? D.WAVE_SETS[bw()] : raw(o, [st, cw(c)]); });
  wrap('bossKey', (o, [st]) => raw(o, [st, bw()])); wrap('bossName', (o, [st]) => raw(o, [st, bw()])); wrap('monArt', (o, [st, k]) => raw(o, [st, k, kd() === 'boss' ? bw() : Math.min(29, cw(cell()))]));
  const nk = (c, k) => c.k === 'boss' ? M.wsum(10, k) / M.wsum(bw(), k) : c.k === 'mid' ? M.wsum(10 - 1, k) / M.wsum(15, k) * 1.5 : M.wsum(comp(c), k) / M.wsum(cw(c), k);
  const mul = (o, k, w) => { const G = M.G, st = G ? G.stage : 0, c = cell(), hp = k === 'hp', S = D.STAGES[st], base = hp ? S.mul * ((D.DICE_SMUL || [])[st] || 1) : S.atk, gr = c.y < 1 ? Math.min(3, M.cur.n - 1) * 0.5 : M.cur.n - 1, wx = ((hp ? D.WAVE_HPX : D.WAVE_ATX) || [])[w] || 1, bx = hp && c.k === 'boss' ? (D.BOSS_HPX || [])[st] || 1 : 1;
    return raw(o, [V.e[c.y]]) / base / wx / bx * nk(c, k) * (hp ? V.hp : V.atk) * V.b[c.y] * (V.ease[M.cur.n - 1] || 1) * Math.pow(hp ? V.gn : V.gna, gr) * (c.y < 1 ? 1 : Math.pow(hp ? V.gx : V.gxa, Math.max(0, M.cur.n - 10))) * (c.k === 'hard' ? hp ? V.hard : V.hardA : c.k === 'mid' ? hp ? V.mid : V.midA : c.k === 'boss' ? hp ? V.boss : V.bossA : 1); };
  wrap('waveMul', (o, [w]) => mul(o, 'hp', w)); wrap('waveAtk', (o, [w]) => mul(o, 'atk', w)); wrap('waveOrig', () => 0);
  if (E.MAPDBG) X.mul = (G, id) => { M.cur = G.mode; M.G = G; };

  /* ── 판에 거는 고리 */
  const pre = (k, f) => { const o = P[k]; P[k] = function (...a) { if (!this.mode || this.mode.id !== 'map') return o.apply(this, a); M.cur = this.mode; M.G = this; return f.call(this, o, a); }; };
  pre('core', function (o, a) { return this.mode.lend === a[0] || o.apply(this, a); });
  pre('startBattle', function (o, a) { if (this.mode.pick) return { ok: false, why: 'map' }; const r = o.apply(this, a); if (r.ok) for (const u of this.units) u.hp = Math.max(1, Math.round(u.mhp * X.hr(u))); return r; });
  pre('winWave', function (o, a) { const md = this.mode, c = cell(); for (const u of this.units) u.hr = u.dead ? V.low : Math.max(V.low, Math.min(1, u.hp / u.mhp));
    if (c.k === 'boss') this.waves = this.wave; const w = c.rw || {}, r = o.apply(this, a); md.done.push(c.id); if (this.reward) { if (w.gold) { this.gold += w.gold; this.reward.gold += w.gold; } if (w.ess) { this.ess += w.ess; this.reward.ess += w.ess; } }
    if (this.phase !== 'prep') return r; md.lend = null; md.pick = 1; if (!this.shop) this.rollShop();
    if (c.core && !c.lend && !this.cores.includes(c.core)) { if (this.coreFull()) this.pending.push({ type: 'core', opts: [c.core], map: 1 }); else { this.pending.push({ type: 'core', opts: [c.core] }); this.resolve(0); this.newCore = c.core; } }
    return r; });
  pre('absorb', function (o, a) { const s = this.unit(a[0]), h = s ? X.hr(s) : 1, r = o.apply(this, a), d = this.unit(a[1]); if (r.ok && d) d.hr = Math.min(1, X.hr(d) + V.abs * h); return r; });   /* 흡수 = 먹은 유닛의 기운만큼 회복 */
  pre('resolve', function (o, a) { const p = this.pending[0], u = p && p.type === 'promo' && this.unit(p.uid), r = o.apply(this, a); if (u) u.hr = 1; return r; });   /* 전직하면 가득 */
  /* ── 재화: 보스를 이기면 모두, 지면 절반. 칸마다 지도에서 한 번씩만(A.mp[지도][칸] = 이미 받은 몫) */
  X.best = A => A.mapN || 0;
  X.settle = (META, G, win) => { const A = M.roll(META), md = G.mode, B = A.mp || (A.mp = {}), g = B[md.n] || (B[md.n] = {}), f = win ? 1 : 0.5; let o = 0, k = 0; for (const id of md.done) { const w = md.mp.cells[id].rw; if (!w) continue; const d = f - (g[id] || 0); if (d <= 0) continue; g[id] = f; o += (w.orig || 0) * d; if (win) k += w.mark || 0; }
    o = Math.round(o); if (win) { if (md.n > X.best(A)) { A.mapN = md.n; md.first = 1; for (const q in B) if (+q < md.n - 2) delete B[q]; } if (!A.dwin) { A.dwin = 1; A.c.daily = (A.c.daily || 0) + 1; md.db = M.dailyBonus(A.x.clears); o += md.db; k += 1; } } else A.mapFar = Object.assign({}, { n: md.n, y: Math.max(0, ...md.done.map(i => md.mp.cells[i].y)) });
    if (o || k) M.pay(META, { orig: o, mark: k }); md.eo = o; md.ek = k; return { orig: o, mark: k }; };
  X.paid = (A, n, id) => ((A.mp || {})[n] || {})[id] || 0;
  { const o = M.onWave; M.onWave = (META, G, w) => { if (!G.mode || G.mode.id !== 'map') return o(META, G, w); M.record(META, G); const q = X.cell(G).rw || {}, A = M.acct(META), fr = 1 - (((A.mp || {})[G.mode.n] || {})[G.mode.at] || 0); return fr > 0 && (q.orig || q.mark) ? { orig: Math.round((q.orig || 0) * fr), mark: q.mark || 0, t: '모은 보상' } : null; }; }
  { const o = M.onEnd; M.onEnd = (META, G, win) => { const r = o(META, G, win); if (G.mode && G.mode.id === 'map') X.settle(META, G, win); return r; }; }
  if (X.on) { M.OPEN.map = M.OPEN.daily; const a = M.ACH.find(q => q.id === 'daily'); if (a) a.d = '도전 지도를 {n}일 완주'; }
})(typeof window !== 'undefined' ? window : globalThis);
