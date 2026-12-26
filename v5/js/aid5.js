/* 2026-12-26 저녁(오너 6번 '도전 몇 개는 특색 있게' 둘째): 무한 원정 = 지원군. 적을 쓰러뜨리면 뿔나팔이 차고, 다 차면 전투 중에 눌러 하늘에서 떨어지는 동료를 부름
   (가장 몰린 곳에 떨어지며 둘레 피해 + 기절, 그 전투만 같이 싸우고 떠남). 세기는 그 웨이브 적의 양에 맞춤 = 어떤 팀이든 같은 몫. 언제 부르느냐가 판단.
   규칙 = 이 파일 위쪽(봇도 씀) · 화면 = 아래쪽 · 끄기 ?aid=0 · 봇 = AIDP=1 node tools/mode_style5.js endless */
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis, D = root.D5, P = root.Game5.prototype, OFF = typeof location !== 'undefined' && /[?&]aid=0/.test(location.search) || typeof process !== 'undefined' && process.env && process.env.AID === 'off';
  const R = D.AID = { on: OFF ? 0 : 1, need: 14, max: 2, fall: 0.6, r: 110, sh: [0.11, 0.04], st: [0.9, 0.35], dps: 0.009, tank: 14 };   /* 채울 처치 수 · 모아 둘 수 · 떨어지는 초 · 둘레 · 떨어질 때 피해(최대 생명력 몫: 보통, 보스) · 기절 초 · 1초에 그 웨이브 생명력의 몇 · 적 평균 공격 몇 번을 버티나 */
  const has = G => !!(R.on && G && G.mode && G.mode.id === 'endless'), wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o, a); }; };
  P.aidS = function () { return has(this) ? this.mode.aid || (this.mode.aid = { v: 0, n: 1, used: 0 }) : null; };   /* 첫 전투부터 한 번은 써 보게 1개로 시작 */
  const count = G => { const A = G.aidS(); if (!A) return; for (const m of G.mons) if (m.dead && !m.esc && !m.aidC) { m.aidC = 1; if (A.n >= R.max) continue; A.v++; if (A.v >= R.need) { A.v = 0; A.n++; G.emit({ t: 'aidfull', n: A.n }); } } };
  const drop = G => { const L = G.units.filter(u => u.tmp); if (L.length) { const A = L.filter(u => !u.dead).map(u => ({ id: u.id, fam: u.fam, g: u.g, x: u.x, y: u.y })); if (A.length) G.emit({ t: 'aidbye', L: A }); G.units = G.units.filter(u => !u.tmp); } G.aidQ = []; };
  wrap('startBattle', function (o, a) { if (has(this)) drop(this); const r = o.apply(this, a); if (r && r.ok && has(this)) { const q = this.queue, W = this.aidW = { hp: 0, at: 0 }; for (const m of q) { W.hp += m.hp; W.at += m.atk; } W.at /= Math.max(1, q.length); } return r; });
  wrap('tick', function (o, a) { if (!has(this)) return o.apply(this, a); const r = o.apply(this, a); if (this.phase !== 'battle') return r; count(this); for (const q of (this.aidQ || []).slice()) { q.t -= root.DT5; if (q.t <= 0) { this.aidQ.splice(this.aidQ.indexOf(q), 1); land(this, q); } } return r; });
  wrap('winWave', function (o, a) { if (has(this)) { count(this); drop(this); } return o.apply(this, a); });
  wrap('finish', function (o, a) { if (has(this)) drop(this); return o.apply(this, a); });
  /* 떨어질 곳 = 보이는 적 가운데 둘레에 가장 많이 모인 곳(같으면 성문에 가까운 쪽) */
  P.aidSpot = function () { let b = null, bn = 0; for (const m of this.mons) if (!m.dead && m.x < D.FIELD - 30) { let n = m.boss ? 3 : 1; for (const o of this.mons) if (o !== m && !o.dead && this.dist(o, m) <= R.r) n++; if (n > bn || (n === bn && m.x < b.x)) { b = m; bn = n; } } return b && { x: Math.max(30, b.x - 30), y: Math.max(-0.85, Math.min(0.85, b.y + (b.y > 0 ? -0.5 : 0.5))), n: bn };   /* 무리 한가운데가 아니라 빈 가운데 쪽 옆 = 몸이 안 묻힘 */ };
  P.aidCan = function () { const A = this.aidS(); return !!(A && this.phase === 'battle' && A.n > 0 && this.aidSpot()); };
  P.aid = function () { if (!this.aidCan()) return null; const A = this.aidS(), s = this.aidSpot(), F = D.FAMS6 || ['knight', 'sword', 'fire', 'frost', 'storm', 'mech'], fam = F[(A.used * 5 + this.wave) % F.length], g = Math.min(4, 1 + Math.floor(this.wave / 12)); A.n--; A.used++; this.stat.aid = (this.stat.aid || 0) + 1;
    const q = { t: R.fall, x: s.x, y: s.y, fam, g, id: this.uid++ }; (this.aidQ || (this.aidQ = [])).push(q); this.emit({ t: 'aidcall', id: q.id, fam, g, x: q.x, y: q.y, d: R.fall }); return q; };
  function land(G, q) { const b = D.baseStats(q.fam, q.g, 1, 0), W = G.aidW, as = b[2], u = { id: q.id, fam: q.fam, g: q.g, star: 1, br: 0, lv: 1, traces: [], traits: [], awake: [], lock: false, tmp: 1, pos: { a: q.x, l: q.y }, x: q.x, y: q.y, hp: 0, mhp: Math.max(20, Math.round(W.at * R.tank)), atk: Math.max(1, W.hp * R.dps * 30 / (as * D.ATK_SPD)), asv: as, rng: b[3], mv: 0, cd: 0.25, n: 0, dead: false, stun: 0, kbT: 0, kbS: 0, heat: 0, usedUndying: false, usedPhoenix: false, healT: 4, blizT: 8, first: true, st: null, sk: 1e9, guardT: 0, rapidT: 0, chillT: 0, emberT: 0, shd: 0 };
    u.hp = u.mhp; G.units.push(u); let n = 0; G.emit({ t: 'aidland', u: u.id, x: q.x, y: q.y, fam: q.fam }); for (const m of G.mons.slice()) if (!m.dead && G.dist(m, u) <= R.r) { const k = m.boss ? 1 : 0; n++; m.stun = Math.max(m.stun || 0, R.st[k]); G.hurtM(null, m, m.mhp * R.sh[k], 'aoe'); } u.hitN = n; }
  /* 지원군은 팀 전술 · 진영 셈에 안 들어감 */
  for (const [o, k] of [[P, 'factions']]) if (o[k]) { const f = o[k]; o[k] = function (...a) { if (!has(this) || !this.units.some(u => u.tmp)) return f.apply(this, a); const U = this.units; this.units = U.filter(u => !u.tmp); try { return f.apply(this, a); } finally { this.units = U; } }; }
  if (D.MD && D.MD.tac) { const f = D.MD.tac; D.MD.tac = G => { if (!G.units.some(u => u.tmp)) return f(G); const c = Object.create(G); c.units = G.units.filter(u => !u.tmp); return f(c); }; }

  /* ── 화면 ── (단추 = 전투 중 흡수 단추 자리. 그림 = 승인된 img/md/c_10 뿔나팔 · 강철 칸 · 저장된 이펙트 시트) */
  if (typeof document === 'undefined') return;
  let B = null; const V = (/[?&]aidfx=([ABC])/.exec(location.search) || [])[1] || 'A', HORN = 'img/md/c_10.png', OUT = 0.42, FULL = { star: 1, br: 0, lv: 1, traces: [], traits: [], awake: [] };
  const live = () => B && B.S.screen === 'run' && B.G(), art = q => B.artOf(Object.assign({ id: q.id, fam: q.fam, g: q.g }, FULL));
  const U = root.AIDU = { on: R.on, bind(o) { B = o; }, is: () => !!(live() && has(B.G())),
    press() { const G = live(); if (!U.is() || !G.aidCan()) { B.S.aidNo = B.S.t; return; } G.aid(); },
    ev(e) { const S = B.S, G = B.G(); if (e.t === 'aidfull') { S.aidUp = S.t; B.snd('luck_set'); return; }
      if (e.t === 'aidcall') { (S.aidA || (S.aidA = [])).push({ k: 'in', id: e.id, fam: e.fam, g: e.g, p: B.pos(e.x, e.y), g0: G.t, d: e.d, t0: S.t }); B.snd('build'); const p = B.pos(e.x, e.y); B.sfx('sbeam_p', p.x, p.y + 1, { sc: 0.8, at: p.y - 1 }); B.sfx('gring', p.x, p.y + 1, { sc: 0.8, under: 1 }); const W = B.meta(); W.aidN = (W.aidN || 0) + 1; return; }
      if (e.t === 'aidland') { const u = G.unit(e.u); S.aidA = (S.aidA || []).filter(a => a.id !== e.u); if (!u) return; const p = B.uPos(u), A = S.ua[u.id] || (S.ua[u.id] = {}); A.land = S.t - 0.1; B.snd('boom'); S.shake = Math.max(S.shake || 0, S.t + 0.22); S.hstop = Math.max(S.hstop || 0, S.t + 0.06);
        if (V === 'A') { B.sfx('myth_' + u.fam, p.x, p.y - 4, { sc: 1.7, on: u }); B.sfx('b8_dust', p.x, p.y + 2, { sc: 1.8, on: u }); }
        else if (V === 'B') { B.sfx('b8_up_earth', p.x, p.y + 2, { sc: 1.05, on: u }); B.sfx('myth_' + u.fam, p.x, p.y - 4, { sc: 1.3, on: u }); }
        else { B.sfx('b8_bash_forest', p.x, p.y, { sc: 1.9, on: u }); B.sfx('nova', p.x, p.y + 1, { sc: 1.1, on: u, under: 1 }); } return; }
      if (e.t === 'aidbye') for (const q of e.L) { const p = B.pos(q.x, q.y); (S.aidA || (S.aidA = [])).push({ k: 'out', id: q.id, fam: q.fam, g: q.g, p, t0: S.t + 0.25 }); B.sfx('b8_dust', p.x, p.y + 2, { sc: 0.8, delay: 0.3, at: p.y }); } },
    /* 떨어지는 몸 · 떠나는 몸 = 전장 깊이 순서에 끼워 넣음 */
    items(list) { const S = B.S; if (!S.aidA || !S.aidA.length) return; S.aidA = S.aidA.filter(a => a.k === 'in' ? S.t - a.t0 < 3 : S.t - a.t0 < OUT); for (const a of S.aidA) list.push({ y: a.p.y, aid: a, p: a.p }); },
    one(it) { const a = it.aid, S = B.S, G = B.G(); if (a.k === 'in') { const k = Math.min(1, (G.t - a.g0 + Math.max(0, S.acc || 0)) / a.d), f = Math.max(0, (k - 0.45) / 0.55); if (f <= 0) return; const y = a.p.y - (1 - f * f) * Math.max(90, a.p.y - B.FY() + 30); B.draw(art(a), a.p.x, y, 'front', { field: 1, t: S.t, sil: f < 0.75 ? 'flash' : null }); return; }
      const k = (S.t - a.t0) / OUT; if (k < 0) { B.draw(art(a), a.p.x, a.p.y, 'front', { field: 1, t: S.t }); return; } B.draw(art(a), a.p.x, a.p.y - k * k * 120, 'front', { field: 1, t: S.t, sil: k > 0.2 ? 'flash' : null, alpha: 1 - Math.max(0, k - 0.4) / 0.6 }); },
    button(cx, cy) { const S = B.S, G = B.G(), P = B.P, c = P.ctx, A = G.aidS(), im = P.img(HORN), rdy = A.n > 0, can = rdy && G.aidCan(), up = S.aidUp != null ? S.t - S.aidUp : 9, no = S.aidNo != null && S.t - S.aidNo < 0.3 ? Math.sin((S.t - S.aidNo) * 45) * 2 * (1 - (S.t - S.aidNo) / 0.3) : 0, dn = B.pressed('지원군') ? 1 : 0, hop = can ? -Math.abs(Math.sin(S.t * 3.4)) * 1.6 : 0, x0 = cx - 17 + no, y0 = cy - 17 + dn, fill = rdy ? 1 : A.v / R.need, sm = c.imageSmoothingEnabled;
      P.nine(rdy ? 'lb4_sq_on' : 'ig5_inset', x0, y0, 34, 34); if (im) { const z = 27 * (up < 0.3 ? 1 + 0.35 * Math.sin(up / 0.3 * Math.PI) : 1), ix = cx + no - z / 2, iy = cy + dn + hop - z / 2; c.save(); c.imageSmoothingEnabled = true; c.globalAlpha = 0.25; c.drawImage(im, ix, iy, z, z); if (fill > 0) { const sh = im.height * fill; c.globalAlpha = 1; c.drawImage(im, 0, im.height - sh, im.width, sh, ix, iy + z * (1 - fill), z, z * fill); } c.restore(); c.imageSmoothingEnabled = sm; }
      if (up < 0.5) B.sheet('spark', cx, cy, 52, up / 0.5, true); if (rdy) P.text(String(A.n), x0 + 30, y0 + 28, '#ffffff', { a: 'r', ol: 'full', vc: true });
      P.hits.push({ x: cx - 18, y: cy - 18, w: 36, h: 36, on: true, z: 2, label: '지원군', fn: () => U.press() }); },
    /* 규칙 설명은 처음 세 번 부를 때까지만 */
    text() { if (!U.is() || (B.meta().aidN || 0) >= 3) return; const G = B.G(); if (G.phase !== 'battle' || !G.aidCan() || (B.S.aidA || []).length) return; B.P.text('나팔을 눌러 지원군을 불러요!', B.P.W / 2, B.BOT() - 58, '#ffe9b8', { a: 'c', ol: 'full', vc: true, f: 'big' }); } };
})();
