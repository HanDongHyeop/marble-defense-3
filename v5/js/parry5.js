/* 2026-12-26 저녁(오너 6번 '도전 몇 개는 특색 있게'): 보스 토벌 = 받아치기. 보스가 기술을 모으는 동안 고리가 줄어들고, 고리가 겹치는 순간 전장을 누르면
   기술이 끊기고 보스가 비틀거림(그동안 받는 피해 증가 + 반격 피해). 너무 일찍 누르면 그 기술에는 다시 못 씀(벌은 없음). 캠페인 · 다른 도전은 그대로.
   규칙 = 이 파일 위쪽(봇도 씀) · 화면 = 아래쪽(그림 tools/parry_bake5.py) · 끄기 ?parry=0 · 봇 = PARRY=0.6 PARPF=0.3 node tools/mode_style5.js rush */
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis, D = root.D5, P = root.Game5.prototype, OFF = typeof location !== 'undefined' && /[?&]parry=0/.test(location.search) || typeof process !== 'undefined' && process.env && process.env.PARRY === 'off';
  const R = D.PARRY = { on: OFF ? 0 : 1, win: 0.42, pf: 0.17, tele: 1.25, min: 0.95, st: [1.4, 2.2], vul: [1.3, 1.5], dmg: [0.02, 0.04] };   /* 누를 수 있는 때(발동 앞 초) · 완벽 · 예고 늘림 · 가장 짧은 예고 · 비틀 초 · 받는 피해 배수 · 반격 = 최대 생명력 몫 — [성공, 완벽] */
  const has = G => !!(R.on && G && G.mode && G.mode.id === 'rush'), wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o, a); }; };
  P.parM = function () { return has(this) && this.phase === 'battle' ? this.mons.find(m => m.bv && !m.dead && m.tele && !(m.stun > 0)) || null : null; };
  wrap('bossV2', function (o, a) { const m = a[0], t0 = m.tele, r = o.apply(this, a); if (has(this) && m.tele && m.tele !== t0) { m.tele.d = m.tele.t = Math.max(R.min, m.tele.s.tele * R.tele); } return r; });
  wrap('hurtM', function (o, a) { const m = a[1]; if (m && m.parV) { if (m.stun > 0) a[2] *= m.parV; else m.parV = 0; } return o.apply(this, a); });
  P.parry = function () { const m = this.parM(); if (!m) return null; const T = m.tele; if (T.no) return { ok: 0, again: 1 }; const S = this.stat;
    if (T.t > R.win) { T.no = 1; this.emit({ t: 'parry', m: m.id, ok: 0 }); return { ok: 0 }; }
    const pf = T.t <= R.pf ? 1 : 0; m.tele = null; m.stun = R.st[pf]; m.parS = m.stun; m.parV = R.vul[pf]; S.par = (S.par || 0) + 1; S.parRow = (S.parRow || 0) + 1; if (pf) S.parPf = (S.parPf || 0) + 1; this.emit({ t: 'parry', m: m.id, ok: 1, pf, n: T.s.n, d: m.stun });
    this.hurtM(null, m, m.mhp * R.dmg[pf], 'parry'); return { ok: 1, pf }; };

  /* ── 화면 ── */
  if (typeof document === 'undefined') return;
  let B = null; const V = (/[?&]parfx=([ABC])/.exec(location.search) || [])[1] || 'A', IM = 'img/fx10/par.webp', cl = v => Math.max(0, Math.min(1, v)), RR = 25;   /* RR = 맞출 고리 반지름 */
  const live = () => B && B.S.screen === 'run' && B.G(), ctr = m => { const a = B.S.ma[m.id] || {}, p = B.mpos(m), hy = a.hy != null ? a.hy : p.y - 64; return { x: a.hx != null ? (a.hx + p.x) / 2 : p.x, y: Math.max(B.FY() + 92, (hy + p.y) / 2 + 2), hx: a.hx != null ? a.hx : p.x, hy }; };
  const ring = (i, x, y, r, al) => { const im = B.P.img(IM); if (!im || al <= 0) return; const c = B.P.ctx, w = r * 2 * 160 / 126; c.globalAlpha = Math.min(1, al); c.drawImage(im, i * 160, 0, 160, 160, x - w / 2, y - w / 2, w, w); c.globalAlpha = 1; };
  const U = root.PARU = { on: R.on, bind(o) { B = o; if (window.MSK10) Object.assign(window.MSK10.TXT, { par: ['PARRY', '#ffe2a6'], parp: ['PERFECT!', '#fff6d2'], parn: ['EARLY', '#a8a2b8'] }); },
    is: () => !!(R.on && live() && B.G().mode && B.G().mode.id === 'rush'), moon: () => U.is() && !/[?&]moon=0/.test(location.search),
    pre() { if (U.is()) { B.P.img(IM); for (const k of ['fx10/par.webp']) B.P.img('img/' + k); } },
    /* 고리가 떠 있는 동안은 배속을 풀어 1배속으로(누를 틈) */
    rate: () => { const G = live(), m = U.is() && G.parM && G.parM(); return m && !m.tele.no && B.S.speed > 1 ? 1 / B.S.speed : 1; },
    tap(x, y) { const G = live(); if (!U.is() || !G.parM || B.S.modal || y < B.FY() || y > B.BOT()) return false; if (!G.parM()) return false; G.parry(); return true; },
    ev(e) { const S = B.S, G = B.G(), m = G.mons.find(q => q.id === e.m); if (!m) return; const p = B.mpos(m), c = ctr(m), K = window.MSK10; S.parF = { id: m.id, t0: S.t, ok: e.ok, pf: e.pf, x: c.x, y: c.y };
      if (S.skw) S.skw = S.skw.filter(w => w.id !== m.id); if (!e.ok) { K.word(m, 'parn'); B.snd('tap'); return; }
      const z = e.pf ? 1.35 : 1; S.crq = []; S.parQ = S.t + 0.7; K.word(m, e.pf ? 'parp' : 'par', 0.06); S.hstop = Math.max(S.hstop || 0, S.t + (e.pf ? 0.16 : 0.09)); S.shake = Math.max(S.shake || 0, S.t + (e.pf ? 0.3 : 0.18)); B.snd('shot_sharp'); B.later(0.05, () => B.snd(e.pf ? 'evolve' : 'thud'));
      if (V === 'A') { B.sfx('b8_crit_u', c.x, c.y, { sc: 1.7 * z, on: m }); B.sfx('gring', p.x, p.y + 1, { sc: 1.25 * z }); if (e.pf) B.sfx('crit', c.x, c.y, { sc: 1.6, on: m, delay: 0.05 }); }
      else if (V === 'B') { for (const f of [false, true]) B.sfx('b8_guard', c.x, c.y + 14, { sc: 2 * z, on: m, flip: f }); B.sfx('gring', p.x, p.y + 1, { sc: 1.25 * z }); }
      else { B.sfx('b8_bash', c.x, c.y, { sc: 1.9 * z, on: m }); B.sfx('nova', p.x, p.y + 2, { sc: 0.9 * z, on: m, under: 1 }); }
      const W = window.D5.MD && B.meta && B.meta(); if (W) { W.parN = (W.parN || 0) + 1; } },
    dim(x, y, w, h) { const G = live(), m = U.is() && G.parM && G.parM(); const S = B && B.S; if (!S) return; const to = m && !m.tele.no ? 1 : 0; S.parD = (S.parD || 0) + (to - (S.parD || 0)) * 0.18; if (S.parD > 0.02) { B.P.ctx.fillStyle = 'rgba(6,3,18,' + (0.34 * S.parD).toFixed(3) + ')'; B.P.ctx.fillRect(x, y, w, h); } },
    draw() { if (!U.is()) return; const S = B.S, G = B.G(), P = B.P, X = P.ctx, sm = X.imageSmoothingEnabled, m = G.phase === 'battle' && G.parM(); X.imageSmoothingEnabled = true;
      if (m) { const T = m.tele, c = ctr(m), el = T.d - T.t, inn = cl(el / 0.14), hit = R.pf * 0.5, k = Math.max(0, (T.t - hit) / Math.max(0.2, T.d - hit)), on = T.t <= R.win; if (T.no) { ring(0, c.x, c.y, RR, 0.3); } else { const pu = on ? 1 + 0.05 * Math.sin(S.t * 38) : 1; ring(0, c.x, c.y, RR * (1.25 - 0.25 * inn) * pu, inn * (on ? 1 : 0.9)); ring(on ? 2 : 1, c.x, c.y, RR * (1 + 1.75 * k), inn); } }
      const F = S.parF; if (F && !F.ok && S.t - F.t0 < 0.4) { const t = (S.t - F.t0) / 0.4; ring(3, F.x, F.y + t * 5, RR * (1.35 + 0.1 * t), 1 - t); } if (F && F.ok && S.t - F.t0 < 0.34) { const t = (S.t - F.t0) / 0.34, e = 1 - (1 - t) * (1 - t); ring(2, F.x, F.y, RR * (1 + (F.pf ? 2.4 : 1.6) * e), 1 - t); if (F.pf && t > 0.15) ring(2, F.x, F.y, RR * (1 + 1.3 * e), (1 - t) * 0.8); }
      /* 비틀거리는 동안 머리 위 별(그린 시트) */
      for (const b of G.mons) if (b.parV && b.stun > 0 && !b.dead) { const Q = (window.FX8 || {}).b8_st_stn, im = Q && P.img(Q.src), c = ctr(b); if (im) { const z = 0.62, i = Math.floor(S.t * Q.fps) % Q.n, w = Q.w * z, h = Q.h * z; X.globalAlpha = Math.min(1, b.stun / 0.2); X.drawImage(im, i * Q.w, 0, Q.w, Q.h, c.hx - w / 2, Math.max(B.FY() + 58, c.hy - h * 0.55), w, h); X.globalAlpha = 1; } }
      X.imageSmoothingEnabled = sm; },
    /* 규칙 설명은 처음 세 번 성공할 때까지만(글자 = 규칙 설명만) */
    text() { if (!U.is()) return; const W = B.meta(), G = B.G(), m = G.phase === 'battle' && G.parM(); if (!m || (W.parN || 0) >= 3 || m.tele.no) return; const s = '고리가 겹칠 때 화면을 눌러요!'; B.P.text(s, B.P.W / 2, B.BOT() - 16, '#ffe9b8', { a: 'c', ol: 'full', vc: true, f: 'big' }); } };
})();
