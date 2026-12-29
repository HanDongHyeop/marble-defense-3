/* 2026-12-30 밤 탐험 대원 각성 화면 — 규칙 = js/awake5.js. 대원 줄을 누르면 장면 위에 각성 창이 뜨고, [각성]을 누르면 각성석 조각이 몸으로 모였다가 터진다(5단계마다 큰 각성 + 발밑 문양).
   그림 = img/fxa/(art_src/awake_20261230/make.py). 코드는 자리와 움직임만. 연결은 expui5.js · ui5.js · modeui5.js 에 한 줄씩 */
(function () {
  const A = window.AWAKE5, D = window.D5, F = window.FXA || {}, U = window.AWU = { on: !!(A && A.on) }; if (!U.on) return; let X = {}; U.bind = o => { X = o; };
  const W = 270, cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3), HIT = 0.45, R = window.EXP5, num = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ',');
  U.HIT = HIT; U.src = () => { const L = ['img/fxa/stone.png'], M = X.META; D.FAMS6.forEach(f => { const i = ringOf(A.lv(M, f)); if (i) L.push(F['ring' + i].src); }); return [...new Set(L)]; };
  U.want = () => { for (const k in F) X.P.want(F[k].src); for (let i = 1; i < 6; i++) X.P.want('img/fxa/sh' + i + '.png'); X.P.want('img/rl/glow.webp'); };
  const ringOf = a => Math.min(4, Math.floor(a / 5));
  const pic = (n, x, y, s, r, a) => { const i = X.P.img('img/fxa/' + n + '.png'), c = X.P.ctx; if (!i || !i.width) return; const h = s, w = s * i.width / i.height; c.save(); if (a != null) c.globalAlpha *= a; c.imageSmoothingEnabled = true; c.translate(x, y); if (r) c.rotate(r); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); };
  U.stone = (x, y, s, a) => pic('stone', x, y, s, 0, a);
  function sheet(k, x, y, sc, t, loop, al) { const f = F[k], im = f && X.P.img(f.src); if (!im || t < 0) return; let i = Math.floor(t * f.fps); if (loop) i %= f.n; else if (i >= f.n) return; const c = X.P.ctx, z = sc / 2; c.save(); if (al != null) c.globalAlpha *= al; c.imageSmoothingEnabled = true; c.drawImage(im, i * f.w, 0, f.w, f.h, x - f.ax * z, y - f.ay * z, f.w * z, f.h * z); c.restore(); }
  /* 발밑 문양(5단계마다 색이 바뀜) — 몸 뒤 바닥 층 */
  U.ring = (f, x, y, sc, a) => { const i = ringOf(a == null ? A.lv(X.META, f) : a); if (i) sheet('ring' + i, x, y, sc, X.S.t + f.length * 0.37, true); };
  /* 대원 줄: 지금 각성할 수 있는 대원에게 각성석이 통통 */
  U.cell = (f, x, y, w) => { if (A.can(X.META, f)) return; U.stone(x + w - 8, y + 8 - Math.abs(Math.sin(X.S.t * 4 + f.length)) * 3, 14); };
  /* 아래 한 줄 안내: 창이 열려 있을 때 · 한 번도 안 해 봤을 때 */
  U.tip = () => { const M = X.META; if (X.S.exSel) return '각성석은 판에서 높은 등급을 뽑을수록 더 받아요'; return A.ready(M) && !Object.keys(A.acc(M).aw).length ? '반짝이는 대원을 누르면 각성할 수 있어요' : ''; };
  const wt = k => { const q = X.S.awA; return q && X.S.t - q.t0 < (k || HIT) ? q : null; };
  U.shown = () => { const q = wt(); return q ? q.s0 : A.acc(X.META).as; };   /* 조각이 닿기 전에는 옛 값 */
  U.cp = v => { const q = wt(); return q ? q.r.c0 : v; };
  function press(f, sx, sy) { const S = X.S, why = A.can(X.META, f); if (wt(HIT + (S.awA && S.awA.r.big ? 0.5 : 0.12))) return; if (why) { X.snd('deny'); S.awNo = S.t; return; } const s0 = A.acc(X.META).as, r = A.up(X.META, f); if (!r) return; X.save(); S.awA = { r, f, t0: S.t, s0, sx, sy, P: [...Array(r.big ? 13 : 8)].map((_, i, L) => ({ i: 1 + i % 5, a: i / L.length * 6.28 + 0.4, d: i * 0.012, r: 20 + (i * 7) % 13, v: (i % 2 ? 1 : -1) * (5 + i % 4) })) }; X.snd('luck_set'); }
  /* 창: 왼쪽 = 대원 · 오른쪽 = 단계와 값 · 아래 = 탐험대 전투력과 단추. V = 장면 칸 */
  U.panel = (V, unit, art, B) => { const S = X.S, q0 = S.exSel, P = X.P, c = P.ctx, M = X.META; if (!q0) return; const f = q0.f, r = B[f]; if (!r) return; if (S.awA && S.awA.f !== f) S.awA = null;
    const An = S.awA && S.t - S.awA.t0 < 2 ? S.awA : null, k = An ? S.t - An.t0 - HIT : 9, a = An && k < 0 ? An.r.a0 : A.lv(M, f), cap = A.cap(r), why = A.can(M, f), hold = An && k < 0, w = 214, h = 178, x = (W - w) / 2, y = V.y + Math.max(2, (V.h - h) * 0.4), o = eo((S.t - q0.t0) / 0.16);
    c.save(); c.globalAlpha = o; c.translate(0, (1 - o) * 8); if (P.qa) P.qa = { t: [], n: [], p: [] }; X.winF(D.FAM[f].name + ' 각성', x, y, w, h); P.hit(x, y, w, h, () => { }, 5);
    // 대원
    const ux = x + 50, uy = y + 105, big = An && An.r.big; P.nine('ps_well', x + 9, y + 26, 82, 92); { const gk = hold ? cl((S.t - An.t0) / HIT) : An && k < 0.4 ? 1 - k / 0.4 : 0, gl = P.img('img/rl/glow.webp'); U.ring(f, ux, uy, 1.4, a);
      if (gl && gl.width && gk > 0) { const z = (50 + 44 * gk) * (big ? 1.25 : 1); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= gk * 0.8; c.imageSmoothingEnabled = true; c.drawImage(gl, ux - z / 2, uy - 30 - z / 2, z, z); c.restore(); }
      const s = hold ? 1 - 0.07 * gk : k < 0.34 ? 1 + (big ? 0.3 : 0.18) * Math.sin(cl(k / 0.34) * Math.PI) * (1 - k) : 1; unit(art(f, r), ux, uy, 'front', { t: S.t, sil: An && k >= 0 && k < 0.09 ? 'flash' : null }, 2 * s); }
    // 단계
    const rx = x + 99, rw = w - 109; P.text(D.GRADES[r.g] + ' Lv' + r.lv, rx, y + 34, D.GCOL[r.g], { vc: true, ol: true }); { const z = An && k >= 0 ? 1 + 0.35 * Math.max(0, Math.sin(cl(k / 0.25) * Math.PI)) : 1; P.text('각성', rx, y + 50, '#dbd6e8', { vc: true }); c.save(); c.translate(rx + P.tw('각성') + 6, y + 50); c.scale(z, z); P.text(a + '단계', 0, 0, a ? '#ffd9a0' : '#a49db4', { vc: true, ol: true }); c.restore(); if (cap) P.text('끝 ' + cap, rx + rw, y + 50, '#a49db4', { a: 'r', vc: true }); }
    { const n = a && a % 5 === 0 && (a >= cap || An && k < 0.7) ? 5 : a % 5, gp = 3, pw = (rw - gp * 4) / 5; for (let i = 0; i < 5; i++) { const xx = rx + i * (pw + gp), nw = An && k >= 0 && k < 0.3 && i === n - 1 ? 2 * Math.sin(k / 0.3 * Math.PI) : 0; X.pip(6, xx, y + 60 - nw / 2, pw, 8 + nw); if (i < n) X.pip(11, xx, y + 60 - nw / 2, pw, 8 + nw); else if (i === n && !why && !hold) { c.save(); c.globalAlpha *= 0.3 + 0.25 * Math.sin(S.t * 5); X.pip(11, xx, y + 60, pw, 8); c.restore(); } } }
    const end = a >= cap; P.text(!cap ? '영웅부터 각성해요' : end ? r.g >= 4 ? '끝까지 각성했어요' : D.GRADES[r.g] + '의 끝이에요' : a % 5 === 4 ? '다음은 큰 각성이에요' : '큰 각성까지 ' + (5 - a % 5) + '번', rx, y + 78, a % 5 === 4 && !end && cap ? '#ffbe72' : '#c9c3d6', { vc: true });
    const no = S.awNo && S.t - S.awNo < 0.3 ? Math.sin((S.t - S.awNo) * 45) * 2.5 : 0, sx = rx + 8, sy = y + 100, need = A.cost(a), have = U.shown(); if (cap && !end) { P.nine('ps_well', rx - 2, y + 89, rw + 4, 22); U.stone(sx + no, sy, 16); P.text(have + ' / ' + need, rx + rw - 5 + no, sy, have >= need ? '#9fe88a' : '#ffb49c', { a: 'r', vc: true }); }
    // 전투력
    const cp = R.cp(M), yy = y + 122; P.nine('ps_well', x + 9, yy, w - 18, 22); if (cap && !end || hold) { const c0 = hold ? An.r.c0 : cp, E = A.acc(M), a9 = A.lv(M, f), v0 = An && !hold ? An.r.c0 + (cp - An.r.c0) * eo(k / 0.45) : c0; E.aw[f] = a9 + (hold ? 0 : 1); const c1 = R.cp(M); E.aw[f] = a9; if (!a9) delete E.aw[f]; P.text('전투력', x + 18, yy + 11, '#dbd6e8', { vc: true }); const s1 = num(c1), x1 = x + w - 18 - P.tw(s1); P.text(s1, x + w - 18, yy + 11, '#9fe88a', { a: 'r', vc: true, ol: true }); X.icAt('lb4_ic_arr_r', x1 - 8, yy + 11, 8); P.text(num(v0), x1 - 16, yy + 11, '#ffe9b0', { a: 'r', vc: true }); }
    else { const n2 = r.g < 4 ? { g: r.g + 1, lv: 1 } : { g: r.g, lv: Math.min(100, r.lv + 10) }, up = Math.max(0, R.cpOf(M, Object.assign({}, B, { [f]: n2 })) - cp); P.text(r.g < 4 ? D.GRADES[r.g + 1] + ' 대원이 되면' : '레벨을 올리면', x + 18, yy + 11, '#dbd6e8', { vc: true }); P.text('전투력 +' + num(up), x + w - 18, yy + 11, '#9fe88a', { a: 'r', vc: true }); }
    const by = y + 148, can = !why && !hold; if (cap && !end) P.btn(x + 9, by, w - 18, 24, '각성', { col: can ? 'green' : 'gray', z: 7, fn: () => press(f, sx, sy) }); else P.btn(x + 9, by, w - 18, 24, '확인', { col: 'gray', z: 7, fn: () => { S.exSel = null; } });
    // 연출: 조각이 모임 → 터짐
    if (An) { const t = S.t - An.t0; if (hold) for (const p of An.P) { const u = cl((t - p.d) / (HIT - p.d)), g = Math.pow(cl((u - 0.3) / 0.7), 2), e = eo(u / 0.4), px = An.sx + Math.cos(p.a) * p.r * e, py = An.sy + Math.sin(p.a) * p.r * 0.8 * e; if (u > 0) pic('sh' + p.i, px + (ux - px) * g, py + (uy - 30 - py) * g, 11 - 3 * g, u * p.v, 1); }
      else { if (!An.hit) { An.hit = 1; X.snd(big ? 'promo' : 'tierup'); if (big) { X.snd('thud'); S.shake = S.t + 0.22; } } sheet(big ? 'aw2' : 'aw1', ux, uy, big ? 1.45 : 1.7, k); } }
    c.restore(); };
  /* 결과 창에서 받은 각성석: 톡 튀어나옴. 돌려주는 값 = 차지한 폭 */
  U.gotW = n => n ? X.P.tw('+' + n) + 18 : 0;
  U.got = (x, cy, n, k, Mo) => { if (!n || k <= 0) return; const z = k < 0.26 ? 1 + 0.5 * Math.sin(cl(k / 0.26) * Math.PI) : 1; if (Mo && !Mo.awS) { Mo.awS = 1; X.snd('coin'); } U.stone(x + 6, cy, 14 * z, cl(k / 0.08)); X.P.text('+' + n, x + 14, cy, '#ffc487', { vc: true }); };
})();
