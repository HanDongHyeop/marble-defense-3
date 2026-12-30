// 복권 바운드 — 스테이지마다 다른 고유 규칙(오너 2026-12-27 저녁: 스테이지끼리도, 같은 스테이지의 이지 · 노멀 · 하드도 달라야 한다)
//   규칙만(화면 = js/terrui5.js). 본편에만 — 도전 네 가지 · v7.99 전에 저장한 판에는 없음. 설계 = autodev/16_스테이지_난이도_호흡_설계.md
//   숲 = 자리(빛이 드는 자리에 누구를 세울까) · 동굴 = 낙석(돌이 떨어질 자리를 비우고 적을 그 밑으로) · 황야 = 모래폭풍(부는 동안 앞줄로 버팀)
//   값을 바꾸는 곳은 아래 K 하나. 끄기 = 주소 ?terr=0 · 노드 TERR=0
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game || D.TR) return;
  const off = (root.location && /[?&]terr=0/.test(root.location.search)) || (typeof process !== 'undefined' && process.env && process.env.TERR === '0');
  const K = {
    spot: { ra: 38, rl: 0.42 / (D.WIDE || 1), up: 0.25, dark: 0.15, burn: 0.02, from: [3, 2, 2], good: [1, 2, 1], bad: [0, 0, 2] },                       /* up = 빛 자리 공격 · dark = 보통에서 빛 밖 · burn = 불붙은 자리 1초 피해(최대 생명력) */
    rock: { r: 62, dmg: 1.5, self: 0.22, stun: 0.45, t0: 5, cd: [7, 7, 6], fast: [7, 7, 4.5], warn: 1.3, n: [1, 2, 2], left: 3, slow: 35, burn: 0.015, from: [2, 2, 2] },   /* dmg = 그 웨이브 돌블록 생명력의 배수 · self = 우리 유닛 최대 생명력 */
    storm: { t0: 6, cd: 12, d: [4, 4, 5], rs: 0.5, push: 0.3, heat: 0.01, warn: 1.2, from: [2, 2, 2] }                                                           /* rs = 멀리 쏘는 공격이 느려지는 비율 · push = 적이 바람을 업고 빨라짐 · heat = 1초 피해 */
  };
  const KIND = { forest: 'spot', cave: 'rock', waste: 'storm' };
  /* 한 줄 규칙: 로비 · 판 시작 안내에 같은 글 */
  const RULE = { spot: { n: '빛 자리', d: ['햇살 자리에 세운 유닛은 공격이 25% 세져요', '달빛 자리는 둘 · 빛 밖은 어두워 공격이 약해져요', '빛 자리는 하나 · 불붙은 자리에 서면 계속 다쳐요'] },
    rock: { n: '낙석', d: ['금 간 자리에 돌이 떨어져 적도 아군도 다쳐요', '돌이 두 곳에 떨어져요 · 서리를 밟으면 모두 느려져요', '돌이 두 곳에 점점 빨리 떨어지고 불이 남아요'] },
    storm: { n: '모래폭풍', d: ['폭풍이 불면 멀리 쏘는 공격이 느려져요', '폭풍을 등에 업은 적이 더 빨리 와요', '뜨거운 폭풍이 불면 모두 조금씩 다쳐요'] } };
  const TR = D.TR = root.TERR5 = { on: !off, K, KIND, RULE, kind: st => KIND[D.v8Theme(st)] || 'spot', rule: (st, d) => { const k = TR.kind(st); return { k, n: RULE[k].n, d: RULE[k].d[d || 0] }; } };
  const G = Game.prototype, W = (k, fn) => { const o = G[k]; G[k] = function (...a) { return fn.call(this, o, a); }; };
  if (off) { G.terr = () => null; G.terrAuto = () => { }; return; }
  const h = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  /* 이 웨이브의 자리: 웨이브마다 바뀌고, 준비 때부터 보임(소환 운과 다른 난수 — 판마다 씨앗 하나) */
  G.terr = function () {
    if (this.mode || !this.br5 || this.phase === 'win' || this.phase === 'over') return null; const k = TR.kind(this.stage), q = K[k], d = this.diff || 0, w = this.wave; if (w < q.from[d]) return null;
    if (this.tsd == null) this.tsd = 1 + (this.rs >>> 0) % 9973; const id = w * 100 + d * 10 + this.stage; if (this._tr && this._tr.id === id) return this._tr;
    const r = i => h(this.tsd * 0.317 + w * 7.13 + i * 3.71), T = { id, k, d, spots: [], rocks: [] };
    if (k === 'spot') { const n = q.good[d] + q.bad[d], L = [-0.62, 0, 0.62], s = Math.floor(r(1) * 3); for (let i = 0; i < n; i++) T.spots.push({ a: 205 + (n > 1 && i % 2 ? 62 : 0) + r(i + 2) * 38, l: L[(s + i) % 3] + (r(i + 5) - 0.5) * 0.12, bad: i >= q.good[d] ? 1 : 0 }); }
    else if (k === 'rock') { const n = q.n[d], s = r(1) < 0.5 ? -1 : 1; for (let i = 0; i < n; i++) T.rocks.push({ a: 385 + r(i + 2) * 62, l: n > 1 ? (i ? -s : s) * (0.56 + r(i + 5) * 0.14) : (r(4) - 0.5) * 1.1 }); }
    return this._tr = T; };
  TR.inn = (s, p) => Math.pow((p.a - s.a) / K.spot.ra, 2) + Math.pow((p.l - s.l) / K.spot.rl, 2) <= 1;
  TR.at = (g, u) => { const T = g.terr(); if (!T || T.k !== 'spot' || u.tw) return null; return T.spots.find(s => TR.inn(s, u.pos)) || null; };
  /* 봇: 가장 센 유닛을 빛 자리에 · 불붙은 자리는 비움(사람이 할 만한 만큼만) */
  G.terrAuto = function () { const T = this.terr(); if (!T || T.k !== 'spot') return; for (const u of this.units) { const s = TR.at(this, u); if (s && s.bad) this.moveUnit(u.id, Math.max(D.PLACE_MIN, s.a - 75), u.pos.l); }
    for (const s of T.spots) if (!s.bad) { let b = null, bv = 0; for (const u of this.units) { if (u.tw || TR.at(this, u)) continue; const q = this.stats(u), v = q.atk * q.as; if (v > bv) { bv = v; b = u; } } if (b) this.moveUnit(b.id, s.a, s.l); } };
  W('startBattle', function (o, a) { const T = this.terr(), was = T && T.k === 'spot' ? new Map(this.units.map(u => [u.id, TR.at(this, u)])) : null, r = o.apply(this, a); if (!r.ok) return r; this.tst = null; this.mcy = 0; for (const u of this.units) { u.lit = 0; u.brnS = 0; } if (!T) return r; const q = K[T.k];
    if (T.k === 'spot') { let lit = 0; for (const u of this.units) { const s = was.get(u.id); if (s && !s.bad) { u.atk *= 1 + q.up; u.lit = 1; lit++; } else { if (T.d === 1) u.atk *= 1 - q.dark; if (s && s.bad) u.brnS = 1; } } if (lit) this.stat.lit = (this.stat.lit || 0) + lit; }
    this.tst = { k: T.k, d: T.d, n: T.id, next: q.t0, w: 0, on: 0, left: [], acc: 0 }; return r; });
  const base = g => D.MON.grunt.hp * (g.curMul || 1), nick = (g, u, v) => { if (u.dead) return; u.hp = Math.max(1, u.hp - u.mhp * v); };   /* 땅 · 바람에 다치는 것만으로는 쓰러지지 않음 */
  W('tick', function (o, a) { const s = this.tst; if (!s || this.phase !== 'battle') return o.apply(this, a); const q = K[s.k], dt = root.DT5, T = this._tr; const x0 = s.k === 'storm' && s.on > 0 && s.d === 1 ? new Map(this.mons.map(m => [m.id, m.x])) : null;
    const r = o.apply(this, a); if (this.phase !== 'battle') return r;
    if (s.k === 'spot') { if (s.d === 2) for (const u of this.units) if (u.brnS && this.t < 12) nick(this, u, q.burn * dt); return r; }
    if (s.k === 'rock') { if (!s.w && this.t >= s.next - q.warn) { s.w = 1; this.emit({ t: 'trwarn', d: q.warn }); }
      if (this.t >= s.next) { s.w = 0; s.next += this.t > 20 ? q.fast[s.d] : q.cd[s.d]; T.rocks.forEach((p, i) => { const P = { x: p.a, y: p.l }; let sum = 0; for (const m of this.mons.slice()) if (!m.dead && this.dist(m, P) <= q.r) { sum += this.hurtM(null, m, base(this) * q.dmg, 'rock') || 0; if (!m.boss && !m.dead) m.stun = Math.max(m.stun || 0, q.stun); } for (const u of this.alive()) if (this.dist(u, P) <= q.r) this.hurtU(null, u, u.mhp * q.self); this.emit({ t: 'trfall', i, v: Math.round(sum) }); if (s.d) s.left.push({ i, x: p.a, y: p.l, t: this.t + q.left }); }); }
      s.left = s.left.filter(z => z.t > this.t); if (s.left.length) { s.acc += dt; const go = s.acc >= 0.5; if (go) s.acc = 0; for (const z of s.left) { for (const m of this.mons) if (!m.dead && this.dist(m, z) <= q.r) { if (s.d === 1) { m.slow = Math.max(m.slow || 0, 0.3); m.slowV = Math.max(m.slowV || 0, m.boss ? q.slow / 2 : q.slow); } else if (go) this.hurtM(null, m, base(this) * 0.12, 'burn'); } for (const u of this.alive()) if (!u.tw && this.dist(u, z) <= q.r) { if (s.d === 1) u.chillT = Math.max(u.chillT || 0, 0.3); else nick(this, u, q.burn * dt); } } }
      return r; }
    /* 모래폭풍 */
    if (s.on > 0) { s.on -= dt; for (const u of this.units) if (!u.dead && u.rng >= 100 && u.cd > 0) u.cd += dt * q.rs; for (const m of this.mons) if (!m.dead && m.rng >= 100 && m.cd > 0) m.cd += dt * q.rs;
      if (x0) for (const m of this.mons) { const p = x0.get(m.id); if (!m.dead && m.mv && p != null && m.x < p) m.x -= (p - m.x) * q.push; }
      if (s.d === 2) { for (const u of this.units) nick(this, u, q.heat * dt); s.acc += dt; if (s.acc >= 1) { s.acc = 0; for (const m of this.mons) if (!m.dead) { const n9 = this.ev ? this.ev.length : 0; this.hurtM(null, m, m.mhp * q.heat * (m.boss ? 0.3 : 1), 'burn'); if (this.ev) for (let i = n9; i < this.ev.length; i++) if (this.ev[i].t === 'dmg') this.ev[i].heat = 1; } } }
      if (s.on <= 0) { s.on = 0; s.next = this.t + q.cd - q.d[s.d]; this.emit({ t: 'trcalm' }); } }
    else { if (!s.w && this.t >= s.next - q.warn) { s.w = 1; this.emit({ t: 'trwarn', d: q.warn }); } if (this.t >= s.next) { s.w = 0; s.on = q.d[s.d]; s.acc = 0; this.emit({ t: 'trstorm', d: s.on }); } }
    return r; });
  /* 첫 웨이브 보정(오너 '1웨이브는 웬만하면 이기게'): 우리 편 생명력이 45% 아래로 떨어지면 그 전투가 끝날 때까지 덜 아프고 조금 더 세게 — 글자 없이. 끄기 ?mercy=0 */
  const M1 = TR.M1 = { on: !(root.location && /[?&]mercy=0/.test(root.location.search)), at: 0.45, dn: 0.5, up: 1.3 };
  const low = g => { if (!M1.on || g.mode || !g.br5 || g.wave !== 1 || g.phase !== 'battle') return false; if (g.mcy) return true; let a = 0, b = 0; for (const u of g.units) { a += Math.max(0, u.hp); b += u.mhp; } if (a >= b * M1.at) return false; g.mcy = 1; return true; };
  W('hurtU', function (o, a) { if (this.wave === 1 && low(this)) a[2] *= M1.dn; return o.apply(this, a); });
  W('hurtM', function (o, a) { if (this.wave === 1 && low(this)) a[2] *= M1.up; return o.apply(this, a); });
  W('save', function (o, a) { const s = o.apply(this, a); if (!s || this.tsd == null) return s; const j = JSON.parse(s); j.tsd = this.tsd; return JSON.stringify(j); });
})(typeof window !== 'undefined' ? window : globalThis);
