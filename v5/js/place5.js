// 복권 바운드 — 전장에 놓는 아이템 6종(오너 2026-12-26 밤): 나무탑 · 지뢰 · 가시넝쿨 · 진흙 · 굴림 바위 · 허수아비
//   규칙만(화면 = js/placeui5.js · 그림 = img/pl/ ← art_src/place_20261226/). 상점에서 사면 그 자리에 놓이고, 준비 때 끌어서 옮긴다. 한 번 산 것은 판이 끝날 때까지 남고 웨이브마다 다시 채워진다.
//   값을 바꾸는 곳은 아래 K 하나. 끄기 = 주소 ?place=0 · 노드 PLACE=0 (상점에 안 나오고 옛 판과 난수까지 같음)
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game || D.PL) return;
  const off = (root.location && /[?&]place=0/.test(root.location.search)) || (typeof process !== 'undefined' && process.env && process.env.PLACE === '0');
  /* a = 성문(0) → 동굴(700) 거리, l = 가로(-1 ~ 1 = 유닛이 서는 폭). 싸움의 90%가 a 360~480에서 벌어진다(autodev/tools/night26/meet.js) → 길에 놓는 것은 유닛 자리(~320)보다 앞(470)까지 */
  const K = {
    tower: { up: 1, zone: 'side', max: 2, from: 1, rngX: 1.5, hpX: 1.2, a: 285 },            /* 올라간 유닛 사거리 1.5배 · 내구도 = 그 유닛 생명력 x 1.2 */
    mine:  { up: 1, zone: 'lane', max: 2, from: 1, trig: 32, r: 82, dmg: 2.6, self: 0.25, a: 405 },   /* dmg = 그 웨이브 돌블록 생명력의 배수 · self = 우리 유닛 최대 생명력 비율 */
    thorn: { up: 1, zone: 'lane', max: 2, from: 1, hx: 21, hl: 0.62, dps: 0.42, a: 425 },
    mud:   { zone: 'lane', max: 2, from: 4, hx: 24, hl: 0.66, slow: 45, a: 455 },
    rock:  { zone: 'lane', max: 1, from: 6, trig: 34, hl: 0.5, push: 120, run: 250, v: 330, stun: 0.7, a: 385 },
    doll:  { zone: 'lane', max: 1, from: 6, r: 150, hpX: 0.9, a: 440 }
  };
  const WD = D.WIDE || 1; for (const k of ['thorn', 'mud', 'rock']) K[k].hl /= WD;   /* 판이 넓어져도 물건 크기는 화면에서 그대로 */
  /* PADS = 나무탑이 놓이는 자리(성문에서의 거리) x 왼쪽 · 오른쪽 = 네 곳뿐(오너 2026-12-28). 돌 테두리는 새로 사거나 옮길 때만 화면이 그림(js/placeui5.js) */
  const PL = D.PL = root.PLACE5 = { on: !off, K, PADS: [178, 308], SIDE: 1.15, VIS: WD > 1 ? 1.87 : 2.06, A0: 140, A1: 330, L0: 60, L1: 470, LMAX: 0.92, back: 80 };
  if (off) return;
  Object.assign(D.ITEM, {
    tower: { name: '나무탑', d: '길옆 네 자리에 놓음 · 유닛을 올리면 사거리 1.5배, 탑이 대신 맞음', p: 5, pl: 1 },
    mine:  { name: '지뢰', d: '길에 놓음 · 적이 밟으면 큰 폭발(둘레의 아군도 다침)', p: 4, pl: 1 },
    thorn: { name: '가시넝쿨', d: '길에 놓음 · 위에 있는 적이 계속 피해를 받음', p: 3, pl: 1 },
    mud:   { name: '진흙탕', d: '길에 놓음 · 위에 있는 적이 45% 느려짐', p: 3, pl: 1 },
    rock:  { name: '굴림 바위', d: '길에 놓음 · 적이 다가오면 굴러가 뒤로 밀어냄', p: 4, pl: 1 },
    doll:  { name: '허수아비', d: '길에 놓음 · 가까운 적이 먼저 때림', p: 4, pl: 1 }
  });
  const G = Game.prototype, W = (k, fn) => { const o = G[k]; G[k] = function (...a) { return fn.call(this, o, a); }; };
  const P = g => g.places || (g.places = []), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* 놓을 수 있는 자리로 맞춤 */
  const LM = WD > 1 ? { mud: 0.68, thorn: 0.74, rock: 0.88, doll: 0.92 } : { mud: 0.6, thorn: 0.68, rock: 0.86, doll: 0.9 };   /* 그림이 넓은 것은 초록 구역 밖으로 안 삐져나오게 덜 옆으로 */
  PL.fit = (k, a, l) => K[k].zone === 'side' ? { a: PL.PADS.reduce((b, v) => Math.abs(v - a) < Math.abs(b - a) ? v : b), l: (l < 0 ? -1 : 1) * PL.SIDE } : { a: cl(a, PL.L0, PL.L1), l: cl(l, -(LM[k] || PL.LMAX), LM[k] || PL.LMAX) };
  /* 서로 안 겹치는 거리(놓인 것끼리): 가로 · 세로 */
  const GAP = { tower: [96, 9], mine: [60, 0.62 / WD], thorn: [62, 1.15 / WD], mud: [66, 1.15 / WD], rock: [92, 0.75 / WD], doll: [92, 0.66 / WD] };
  PL.free = (g, k, a, l, not) => !P(g).some(p => { if (p.id === not || (K[p.k].zone === 'side') !== (K[k].zone === 'side')) return false; if (K[k].zone === 'side' && p.l * l < 0) return false; const A = GAP[k], B = GAP[p.k]; return Math.abs(p.a - a) < (A[0] + B[0]) / 2 && Math.abs(p.l - l) < (A[1] + B[1]) / 2; });
  const UP = { rock: 1, doll: 1 }; PL.UP = UP;   /* 서 있는 물건: 유닛 그림과 같은 자리에 겹쳐 서지 않게 비킴(자리가 없을 때만 겹침 허용) */
  const uCl = (g, k, a, l) => !UP[k] || !g.units.some(u => !u.tw && Math.abs(u.pos.a - a) < 64 && Math.abs(u.pos.l - l) < 0.56 / WD);
  PL.spot = (g, k, a, l, not) => { const r = spot0(g, k, a, l, not, uCl); if (!UP[k] || (r && Math.abs(r.a - PL.fit(k, a, l).a) < 110)) return r; return spot0(g, k, a, l, not, () => true) || r; };   /* 비키다가 쓸모없는 뒤쪽까지 밀리면 그냥 앞에 */
  const spot0 = (g, k, a, l, not, clr) => { const f = PL.fit(k, a, l); if (PL.free(g, k, f.a, f.l, not) && clr(g, k, f.a, f.l)) return f; let b = null, bd = 1e9; const side = K[k].zone === 'side', ls = side ? [1, -1] : [0, -0.36, 0.36, -0.64, 0.64, -0.92, 0.92], A = side ? [PL.A0, PL.A1] : [PL.L0, PL.L1]; for (let x = A[0]; x <= A[1]; x += 5) for (const y of ls.concat(side ? [] : [f.l])) { const q = PL.fit(k, x, y); if (!PL.free(g, k, q.a, q.l, not) || !clr(g, k, q.a, q.l)) continue; const d = Math.hypot(q.a - f.a, (q.l - f.l) * 60); if (d < bd) { bd = d; b = q; } } return b; };
  G.plFull = function (k) { const q = K[k]; return !!q && (this.wave < q.from || this.item(k) >= q.max + (q.up && this.has('zp10') ? 1 : 0) || !PL.spot(this, k, q.a, q.zone === 'side' ? 1 : 0)); };   /* 상점 후보에서 뺌: 아직 이른 웨이브 · 이미 다 가짐 */
  /* 나무탑의 빈자리(왼쪽 아래 · 위 · 오른쪽 아래 · 위 가운데 다른 탑이 없는 곳). not = 지금 들고 있는 탑 */
  PL.open = (g, not) => { const r = []; for (const s of [-1, 1]) for (const a of PL.PADS) if (PL.free(g, 'tower', a, s * PL.SIDE, not)) r.push({ a, l: s * PL.SIDE }); return r; };
  G.plAdd = function (k, at) { const q = K[k], L = P(this), n = L.filter(p => p.k === k).length, f = at ? (PL.free(this, k, at.a, at.l) ? PL.fit(k, at.a, at.l) : null) : PL.spot(this, k, q.a - (q.zone === 'side' ? 0 : n * 60), q.zone === 'side' ? (L.some(p => p.k === k && p.l > 0) ? -1 : 1) : 0); if (!f) return null; this.plid = (this.plid || 0) + 1; const p = { id: 'p' + this.plid, k, a: f.a, l: f.l, u: null, brk: 0 }; L.push(p); this.emit({ t: 'pladd', p: p.id, k }); return p; };
  G.plOf = function (id) { return P(this).find(p => p.id === id); };
  G.plMove = function (id, a, l) { if (this.phase !== 'prep') return false; const p = this.plOf(id); if (!p) return false; let f; if (K[p.k].zone === 'side') { f = PL.fit(p.k, a, l); if (!PL.free(this, p.k, f.a, f.l, id)) return false; } else f = PL.spot(this, p.k, a, l, id); if (!f) return false;   /* 나무탑: 찬 자리면 안 옮김(다른 빈자리로 저절로 가지 않음) */ p.a = f.a; p.l = f.l; const u = p.u && this.unit(p.u); if (u) u.pos = { a: p.a, l: p.l }; return true; };
  G.towerOf = function (u) { return u && u.tw ? this.plOf(u.tw) : null; };
  G.plOff = function (u) { const p = P(this).find(q => q.u === u.id); if (p) p.u = null; u.tw = 0; };
  G.mount = function (uid, pid) { if (this.phase !== 'prep') return false; const u = this.unit(uid), p = this.plOf(pid); if (!u || !p || p.k !== 'tower') return false; if (p.u === uid) return true; const v = p.u && this.unit(p.u), was = this.towerOf(u), old = { a: u.pos.a, l: u.pos.l }; if (v) this.plOff(v); this.plOff(u);
    if (v) { if (was) { was.u = v.id; v.tw = was.id; v.pos = { a: was.a, l: was.l }; } else { v.pos = { a: cl(old.a, D.PLACE_MIN, D.PLACE_MAX), l: cl(old.l, -1, 1) }; } } p.u = uid; u.tw = pid; u.pos = { a: p.a, l: p.l }; this.emit({ t: 'plup', p: pid, u: uid }); return true; };
  /* 봇 · 자동: 빈 탑에 가장 센 원거리 유닛 */
  G.plAuto = function () { for (const p of P(this)) if (p.k === 'tower' && !(p.u && this.unit(p.u))) { let b = null, bv = 0; for (const u of this.units) { if (u.tw) continue; const s = this.stats(u); if (s.rng >= 100 && s.atk * s.as > bv) { bv = s.atk * s.as; b = u; } } if (b) this.mount(b.id, p.id); } };
  W('buy', function (o, a) { const k = this.shop && this.shop.items[a[0]]; if (k && K[k] && (this.plFull(k) || (a[1] && !PL.free(this, k, a[1].a, a[1].l)))) return false; const r = o.apply(this, a); if (r && K[k]) { this.plAdd(k, a[1]);   /* a[1] = 손으로 고른 자리 {a, l} */ this.stat.put = (this.stat.put || 0) + 1; } return r; });
  W('moveUnit', function (o, a) { const u = this.unit(a[0]); if (u && u.tw && this.phase === 'prep') this.plOff(u); return o.apply(this, a); });
  W('removeUnit', function (o, a) { const u = this.unit(a[0]); if (u && u.tw) this.plOff(u); return o.apply(this, a); });
  /* v8.02까지 저장한 판의 탑 · 넓은 물건도 새 자리(받침 · 길 폭)에 맞춤 */
  { const L0 = Game.load; Game.load = function (...a) { const g = L0.apply(this, a); for (const p of P(g)) if (K[p.k]) { const f = PL.fit(p.k, p.a, p.l), side = K[p.k].zone === 'side', cl9 = side && P(g).some(q => q !== p && q.ok9 && q.a === f.a && q.l === f.l); if (cl9) f.a = PL.PADS.find(v => !P(g).some(q => q.ok9 && q.a === v && q.l === f.l)) || f.a; p.a = f.a; p.l = f.l; if (side) p.ok9 = 1; const u = p.u && g.unit(p.u); if (u) u.pos = { a: p.a, l: p.l }; } for (const p of P(g)) delete p.ok9; return g; }; }
  W('save', function (o, a) { const s = o.apply(this, a); if (!s || !P(this).length) return s; const j = JSON.parse(s); j.places = P(this).map(p => ({ id: p.id, k: p.k, a: p.a, l: p.l, u: p.u, brk: 0 })); j.plid = this.plid; return JSON.stringify(j); });
  // ───── 전투
  const base = g => D.MON.grunt.hp * (g.curMul || 1);   /* 피해의 자: 그 웨이브 돌블록 한 마리의 생명력 → 웨이브가 올라가도 값어치가 같음 */
  W('startBattle', function (o, a) { const r = o.apply(this, a); if (!r.ok || !P(this).length) return r; let sum = 0; for (const u of this.units) sum += u.mhp; const av = sum / Math.max(1, this.units.length);
    for (const p of P(this)) { const q = K[p.k]; Object.assign(p, { brk: 0, used: 0, x: p.a, y: p.l, hp: 0, mhp: 0, dead: false, pt: 0, rx: 0, hitS: null, traits: [] }); const u = p.u && this.unit(p.u); if (p.u && !u) p.u = null;
      if (p.k === 'tower') { p.mhp = p.hp = Math.round((u ? u.mhp : av) * q.hpX * (this.has('zp1') ? 1.3 : 1)); if (u) { u.tw = p.id; u.x = p.a; u.y = p.l; u.rng = Math.round(u.rng * q.rngX); if (this.has('zp4')) { u.atk *= 1.12; u.twA = 1; } } } else if (p.k === 'doll') p.mhp = p.hp = Math.round(av * q.hpX * (this.has('zp1') ? 1.3 : 1)); p.re = 0; }
    return r; });
  G.plHurt = function (p, d) { if (p.brk) return; d = Math.max(1, Math.round(d)); p.hp -= d; this.emit({ t: 'pdmg', p: p.id, v: d }); if (p.hp > 0) return; p.hp = 0; p.brk = 1; p.dead = true; this.emit({ t: 'pbreak', p: p.id, k: p.k }); if (p.k === 'doll' && this.has('zp9')) { this.emit({ t: 'pburst', p: p.id }); for (const m of this.mons) if (!m.dead && this.dist(m, p) <= 110) m.stun = Math.max(m.stun || 0, m.boss ? 0.4 : 1.2); }
    const u = p.u && this.unit(p.u); if (p.k === 'tower' && u && u.tw) { u.tw = 0; u.rng = Math.round(u.rng / K.tower.rngX); if (u.twA) { u.atk /= 1.12; u.twA = 0; } u.y = p.l < 0 ? -0.95 : 0.95; u.kbT = 0; u.kbS = 0.6; this.emit({ t: 'plfall', p: p.id, u: u.id }); } };   /* 부서지면 위의 유닛은 길로 떨어져(0.6초 휘청) 이어 싸움 */
  W('hurtU', function (o, a) { const [m, u, d] = a; if (u.k && K[u.k]) return this.plHurt(u, d); const t = u.tw && this.towerOf(u); if (t && !t.brk) { if (d > 0) this.plHurt(t, d); return; } return o.apply(this, a); });
  W('stU', function (o, a) { const u = a[0]; if (u.tw || K[u.k]) return; return o.apply(this, a); });   /* 탑 위 유닛 · 허수아비는 상태 이상을 받지 않음 */
  G.plDoll = function (m, tg) { for (const p of P(this)) if (p.k === 'doll' && !p.brk && p.x > 0 && this.dist(m, p) <= K.doll.r && m.x > p.x - 20) return p; return tg; };
  W('hurtM', function (o, a) { const m = a[1]; if (m && m.mudT > this.t && this.has('zp5')) a[2] *= 1.15; return o.apply(this, a); });
  const on = (m, p, q) => Math.abs(m.x - p.x) <= q.hx && Math.abs(m.y - p.y) <= q.hl;
  W('tick', function (o, a) { const L = this.places; if (!L || !L.length || this.phase !== 'battle') return o.apply(this, a); const tw = this.units.filter(u => u.tw && !u.dead); for (const u of tw) { u.kbT = 0; u.kbS = 0; }
    const r = o.apply(this, a); if (this.phase !== 'battle') return r; const dt = root.DT5;
    for (const u of tw) if (u.tw) { const t = this.towerOf(u); u.x = t.a; u.y = t.l; u.mv = 0; }
    for (const p of L) { const q = K[p.k]; if (p.k === 'mine') { if (p.used) { if (p.used === 1 && !p.re && this.has('zp6') && this.t - p.ut >= 5) { p.used = 0; p.re = 1; this.emit({ t: 'plre', p: p.id }); } continue; } const hit = this.mons.find(m => !m.dead && this.dist(m, p) <= q.trig); if (!hit) continue; p.used = 1; p.ut = this.t; let sum = 0; const B = base(this) * q.dmg * (this.has('zp2') ? 1.3 : 1); for (const m of this.mons.slice()) if (!m.dead && this.dist(m, p) <= q.r) sum += this.hurtM(null, m, B, 'mine') || 0; this.emit({ t: 'pmine', p: p.id, v: Math.round(sum) }); for (const u of this.alive()) if (this.dist(u, p) <= q.r) this.hurtU(null, u, u.mhp * q.self); }
      else if (p.k === 'thorn') { p.pt -= dt; if (p.pt > 0) continue; const B = base(this) * q.dps * 0.5 * (this.has('zp3') ? 1.35 : 1); let n = 0; for (const m of this.mons.slice()) if (!m.dead && on(m, p, q)) { n++; this.hurtM(null, m, B, 'thorn'); } if (n) { p.pt = 0.5; this.emit({ t: 'pthorn', p: p.id }); } }
      else if (p.k === 'mud') { for (const m of this.mons) if (!m.dead && on(m, p, q)) { if (!(m.mudT > this.t)) this.emit({ t: 'pmud', p: p.id, m: m.id }); m.mudT = this.t + 0.4; m.slow = Math.max(m.slow || 0, 0.25); m.slowV = Math.max(m.slowV || 0, m.boss ? q.slow / 2 : q.slow); } }
      else if (p.k === 'rock') { if (p.used === 2) continue; if (!p.used) { if (this.mons.some(m => !m.dead && Math.abs(m.y - p.y) <= q.hl + 0.25 && m.x - p.x <= q.trig && m.x > p.x - 20)) { p.used = 1; p.hitS = {}; this.emit({ t: 'prock', p: p.id }); } continue; }
        const sp = q.v * (p.rx < 30 ? 0.45 + 0.55 * p.rx / 30 : 1) * dt; p.rx += sp; p.x += sp; for (const m of this.mons) if (!m.dead && !p.hitS[m.id] && Math.abs(m.y - p.y) <= q.hl && Math.abs(m.x - p.x) <= 26) { p.hitS[m.id] = 1; const big = m.boss || m.mid; m.plT = 0.28; m.plV = q.push * (big ? 0.3 : 1) / 0.28; if (!m.boss) m.stun = Math.max(m.stun || 0, big ? 0.3 : q.stun); this.emit({ t: 'pbump', p: p.id, m: m.id }); if (this.has('zp8')) this.hurtM(null, m, base(this) * 0.9, 'rock'); }
        if (p.rx >= q.run || p.x > D.FIELD - 60) { p.used = 2; this.emit({ t: 'prend', p: p.id }); } } }
    for (const m of this.mons) if (m.plT > 0) { m.plT -= dt; if (!m.dead) m.x = Math.min(D.FIELD - 10, m.x + m.plV * dt); }   /* 바위에 밀림 */
    return r; });
  W('winWave', function (o, a) { const L = P(this), bk = L.filter(p => p.brk || p.used).map(p => p.id); const r = o.apply(this, a); for (const p of L) { const u = p.u && this.unit(p.u); if (u) { u.tw = p.id; u.pos = { a: p.a, l: p.l }; } p.used = 0; p.brk = 0; p.dead = false; p.x = p.a; } if (bk.length) this.emit({ t: 'plfix', ps: bk }); return r; });
})(typeof window !== 'undefined' ? window : globalThis);
