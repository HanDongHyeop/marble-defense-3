/* 2026-12-27 밤 탐험 화면(오너 아이템 52) — 규칙 = js/exp5.js. 로비 '탐험' → 걷는 길(img/st/ex_*, tools/exp_bake5.py) 위로 내 파티가 걷고, 상자가 쌓임 · 판이 끝나면 '탐험대 기록 갱신'.
   그림은 모두 있는 그린 그림(철판 부품 ps_ · ig5_ · img/md/ 상자 · 장화 · 배낭 · 유닛 그림). 코드는 자리와 움직임만. 그림 먼저 · 글자 마지막 */
(function () {
  const R = window.EXP5, D = window.D5, X = {}, U = window.EXPU = { on: !!(R && R.on && window.MODEUI && !window.MODEUI.OLD), bind(o) { Object.assign(X, o); } }; if (!U.on) return;
  const W = 270, cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3), MU = window.MODEUI, QSEED = /[?&]seed=/.test(location.search) && !/[?&]exnews=1/.test(location.search), CH = { on: 'b_13', open: 'b_14' };
  const art = (f, r) => D.unitArt(f, r.g, r.s || 1, r.b || 0).art, rec = () => R.acc(X.META).rec, gem = (x, y, s) => { const i = X.P.img('img/ui/lb4_ic_gem.png'); if (i) X.P.ctx.drawImage(i, x - s * i.width / i.height / 2, y - s / 2, s * i.width / i.height, s); };
  const f1 = v => v >= 20 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1), tm = m => m >= 60 ? Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분';
  /* 지금까지 깬 곳 가운데 가장 먼 전장을 걸음 */
  const map = () => { let b = 'meadow_d'; const T = window.TERRU; ['meadow', 'cave', 'waste'].forEach((n, i) => { const p = X.progOf(i); if (p > 0) b = n + '_' + 'dnf'[Math.min(2, p - 1)]; }); return b; }; U.roadSrc = () => 'img/st/ex_' + map() + '.webp';   /* v8.09 로비에서 미리 받기 */
  U.isOpen = () => R.isOpen(X.META); U.badge = () => { if (!U.isOpen()) return 0; const s = R.state(X.META); return s.n; }; U.full = () => R.state(X.META).full; U.lobIc = (x, y, s, a) => MU.icon('c_1', x, y, s, a);
  U.boot = () => { if (!U.isOpen() && X.progOf(0) > 0) { const E = R.acc(X.META); E.open = 1; E.t = Date.now(); } };   /* 전부터 하던 계정: 다음 판부터 대원이 모임 */
  U.openScreen = () => { const S = X.S; S.screen = 'exp'; S.exT0 = S.t; S.exSel = null; S.exShow = { o: X.META.orig || 0, m: X.META.mark || 0 }; S.exFly = []; S.exTake = null; };
  /* 판을 하는 동안 0.25초마다 기록을 살핌 */
  U.tick = G => { const S = X.S; if (S.exScan && S.t - S.exScan < 0.25) return; S.exScan = S.t; if (R.scan(X.META, G)) X.save(); };
  U.end = (G, win) => { const M = X.META; R.scan(M, G); let first = false; if (!U.isOpen() && X.progOf(0) > 0) first = R.open(M); const E = R.acc(M); if (!U.isOpen() || !E.snap || QSEED) { X.save(); return; }
    /* 잔잔한 오름은 모아 두었다가, 새 등급이 열리거나 시간당 기원석이 8% 넘게 오르면 보여 줌 */
    const keep = E.snap, N = R.news(M), big = first || N.L.some(q => !q.a || q.b.g > q.a.g) || N.c1.h > N.c0.h * 1.08; if (!big) E.snap = keep; else { N.first = first || !N.L.some(q => q.a) && N.L.length === Object.keys(E.rec).length; X.S.exNews = N; } X.save(); };

  /* ───── 화면 */
  function unit(a, x, y, mode, t, sc) { const c = X.P.ctx; c.save(); c.translate(x, y); c.scale(sc, sc); X.drawUnit(a, 0, 0, mode, { t, walk: mode === 'side' }); c.restore(); }
  function road(x, y, w, h, off, full) { const P = X.P, c = P.ctx, im = P.img('img/st/ex_' + map() + '.webp'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); P.rect(x, y, w, h, '#2a2733'); if (im) { const iw = w + 18, ih = iw * im.height / im.width; c.imageSmoothingEnabled = true; let yy = y + (off % ih) - ih; for (; yy < y + h; yy += ih) c.drawImage(im, x - 9, yy, iw, ih + 0.5); } }
  const UZ = 1.5, FORM = [[0, -34], [-34, -20], [34, -20], [0, 4], [-36, 18], [36, 18]];
  U.draw = function () {
    const { P, S, META } = X, H = X.H(), c = P.ctx, st = R.state(META), E = st.E, B = rec(), T = []; if (S.exT0 == null) U.openScreen();
    const tx = (...a) => T.push(a), x = 8, w = W - 16, sh = S.exShow, fly = S.exFly || [], hold = fly.some(f => S.t < f.t0 + f.d * 0.8), step = (a, b) => Math.abs(b - a) < 1 ? b : a + (b - a) * 0.18; if (!hold && !S.exTake) { sh.o = step(sh.o, META.orig || 0); sh.m = step(sh.m, META.mark || 0); }
    X.steel(0, H, true); X.strip('foot', 26); X.sign(W / 2, 5, 100); X.backB(); X.signT('도전', W / 2, 5);
    MU.topTabs('exp'); const TT = MU.TT, cy1 = 41 + TT; P.nine('ps_well', 8, 31 + TT, 66, 20); P.nine('ps_well', 78, 31 + TT, 44, 20); gem(18, cy1, 12); mark(88, cy1, 12); tx(String(Math.round(sh.o)), 68, cy1, '#d8f4ff', { a: 'r', vc: true }); tx(String(Math.round(sh.m)), 116, cy1, '#ffd9c4', { a: 'r', vc: true });
    /* 시간당 기원석: 이 화면에서 가장 큰 숫자 */
    P.nine('ps_well', 126, 31 + TT, W - 134, 20); tx('시간당', 134, cy1, '#c9c3d6', { vc: true }); gem(W - 20, cy1, 12); tx(f1(st.h), W - 29, cy1, '#9fe88a', { a: 'r', vc: true });
    const cardH = H > 540 ? 66 : 54, foot = 40, rowH = 31, sy = 56 + TT, shh = Math.min(300, H - sy - (cardH * 2 + 3) - rowH - foot - 24), party = D.FAMS6.filter(f => B[f]), full = st.full, spd = 15 + 17 * (120 - st.min) / 80;
    // 걷는 길 + 파티
    P.nine('ps_card', x - 1, sy, w + 2, shh); const rx = x + 6, ry = sy + 7, rw = w - 12, rh = shh - 14, stop = full || !party.length; if (!stop) S.exOff = (S.exOff || 0) + Math.min(0.05, S.t - (S.exLt || S.t)) * spd; S.exLt = S.t; road(rx, ry, rw, rh, S.exOff || 0);
    { const cx = W / 2, cy = ry + rh * 0.55 - 4, k0 = eo((S.t - S.exT0) / 0.4), L = party.slice().sort((a, b) => R.pw(B[b]) - R.pw(B[a])); L.map((f, i) => [f, FORM[i]]).sort((a, b) => a[1][1] - b[1][1]).forEach(([f, q], i) => unit(art(f, B[f]), cx + q[0] * UZ, cy + 8 + q[1] * UZ + (1 - k0) * (40 + i * 6), stop ? 'front' : 'side', S.t + i * 0.13, UZ)); if (!L.length) tx('판에서 유닛을 뽑으면 대원이 돼요', cx, ry + rh * 0.45, '#f4eefc', { a: 'c', vc: true, ol: true }); }
    /* 쌓인 상자 줄: 받을 때 하나씩 열림 */
    { const n = S.exTake ? S.exTake.n : st.n, cap = Math.max(st.cap, n), s = Math.min(22, (rw - 14) / cap), y0 = ry + rh - 15, x0 = W / 2 - s * (cap - 1) / 2; c.globalAlpha = 0.62; P.nine('ig5_row', x0 - s / 2 - 7, y0 - 14, s * cap + 14, 27); c.globalAlpha = 1; for (let i = 0; i < cap; i++) { const op = S.exTake && S.t > S.exTake.t0 + i * 0.09, pk = op ? cl((S.t - S.exTake.t0 - i * 0.09) / 0.22) : 1, b = !S.exTake && i < n ? Math.max(0, Math.sin(S.t * 3 - i * 0.6)) * (full ? 1.8 : 0.7) : 0; MU.icon(op ? CH.open : CH.on, x0 + i * s, y0 - b, s * 0.98, i < n ? 1 : 0.2, op ? 1 + 0.35 * Math.sin(pk * Math.PI) : 1); } }
    c.restore();
    // 다음 상자까지: 장화가 막대 위를 걸어 상자로
    let y = sy + shh + 3; P.nine('ig5_slotbox', x, y, w, rowH); { const bx = x + 12, bw = w - 44, by = y + 19, p = full ? 1 : st.prog; X.pip(6, bx, by, bw, 7); if (p > 0.03) X.pip(full ? 13 : 8, bx, by, Math.max(5, bw * p), 7); MU.icon('a_0', bx + Math.max(4, bw * p), by + 1 - (stop ? 0 : Math.abs(Math.sin(S.t * 6)) * 1.5), 15); MU.icon(CH.on, x + w - 19, y + rowH / 2, 22, 1, full ? 1 + 0.06 * Math.sin(S.t * 5) : 1);
      tx(full ? '상자가 가득 찼어요' : party.length ? '다음 상자까지 ' + tm(st.left) : '아직 떠나지 못했어요', bx, y + 9, full ? '#ffbe72' : '#e6e0f0', { vc: true }); if (party.length) { tx(String(st.orig), x + w - 38, y + 9, '#a9ecff', { a: 'r', vc: true }); gem(x + w - 44 - P.tw(String(st.orig)), y + 9, 10); } }
    // 대원 여섯
    y += rowH + 3; const cw = (w - 6) / 3; if (S.exSel && S.t - S.exSel.t0 > 3) S.exSel = null;
    D.FAMS6.forEach((f, i) => { const r = B[f], xx = x + (i % 3) * (cw + 3), yy = y + Math.floor(i / 3) * (cardH + 3), on = S.exSel && S.exSel.f === f, FM = D.FAM[f], px = 34; P.nine(on ? 'ps_card' : 'ig5_slotbox', xx, yy, cw, cardH);
      c.save(); c.beginPath(); c.rect(xx + 4, yy + 4, px, cardH - 8); c.clip(); if (r) unit(art(f, r), xx + 4 + px / 2, yy + cardH - 8, 'front', S.t + i * 0.4, cardH > 60 ? 1.2 : 1); else { P.iconC(FM.sym, xx + 4 + px / 2, yy + cardH / 2, 2, false); } c.restore();
      const lx = xx + px + 8; tx(FM.name, lx, yy + cardH * 0.24, r ? '#e6e0f0' : '#9a94a8', { vc: true }); if (r) { tx(D.GRADES[r.g], lx, yy + cardH * 0.5, D.GCOL[r.g], { vc: true }); tx('Lv ' + r.lv, lx, yy + cardH * 0.75, '#fff', { vc: true }); X.pip(8 + r.g, xx + 6, yy + cardH - 7, px - 4, 3); } else tx('빈자리', lx, yy + cardH * 0.52, '#8a8496', { vc: true });
      if (r) P.hit(xx, yy, cw, cardH, () => { S.exSel = on ? null : { f, t0: S.t }; X.snd('card'); }, 1, '대원 ' + FM.name); });
    y += cardH * 2 + 5; { const q = S.exSel && B[S.exSel.f], nx = q && q.g < 4 ? D.GRADES[q.g + 1] + '을 열면 시간당 ' : q ? 'Lv을 더 올리면 시간당 ' : '', c2 = q ? R.calc(st.p - R.pw(q) + R.pw(q.g < 4 ? { g: q.g + 1, lv: 1 } : { g: q.g, lv: Math.min(100, q.lv + 10) })) : null; tx(q ? D.FAM[S.exSel.f].name + ': ' + nx.replace('일반을', '일반을').replace(/(희귀|신화)을/, '$1를') + f1(st.h) + ' → ' + f1(c2.h) : '판에서 더 높은 등급 · 레벨을 열수록 빨라져요', W / 2, y + 7, q ? '#9fe88a' : '#d2cde0', { a: 'c', vc: true }); }
    // 받기
    { const by = H - foot + 3, can = st.n > 0 && !S.exTake; P.btn(x + 34, by, w - 68, 30, can ? '받기 · 상자 ' + st.n + '개' : S.exTake ? '여는 중' : '상자를 기다리는 중', { col: can ? 'green' : 'gray', z: 5, fn: () => { if (!can) { X.snd('deny'); return; } take(st.cap); } }); }
    for (const a of T) P.text(...a); drawFly(); if (S.exSel) P.hit(0, 0, W, sy + shh, () => { S.exSel = null; }, 0);
    if (S.exTake && S.t > S.exTake.t0 + S.exTake.n * 0.09 + 0.75) S.exTake = null;
  };
  const mark = (x, y, s) => { const i = X.P.img('img/i/orig_mark.png'); if (i) X.P.ctx.drawImage(i, x - s / 2, y - s / 2, s, s); };
  function take(cap) { const S = X.S, r = R.take(X.META); if (!r) return; X.save(); X.snd('coin'); S.exTake = { n: r.n, t0: S.t, r }; const F = S.exFly = [], n = r.n, rw = W - 28, c1 = Math.max(cap, n), s = Math.min(22, (rw - 14) / c1), H = X.H(), cardH = H > 540 ? 66 : 54, shh = Math.min(300, H - 56 - MU.TT - (cardH * 2 + 3) - 31 - 40 - 24), y0 = 56 + MU.TT + shh - 22, x0 = W / 2 - s * (c1 - 1) / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) F.push({ k: 'g', x: x0 + i * s, y: y0, tx: 18, ty: 41 + MU.TT, t0: S.t + i * 0.09 + 0.05 + j * 0.04, d: 0.6, a: -1.57 + (j - 1) * 0.7, r: 20 + j * 6 }); for (let i = 0; i < r.mark; i++) F.push({ k: 'm', x: W / 2, y: y0, tx: 88, ty: 41 + MU.TT, t0: S.t + n * 0.09 + i * 0.1, d: 0.7, a: -1.57, r: 34 }); }
  function drawFly() { const S = X.S, F = S.exFly; if (!F || !F.length) return; for (const f of F) { const k = (S.t - f.t0) / f.d; if (k < 0) continue; if (k >= 1) { if (!f.hit) { f.hit = 1; X.snd('coin'); } continue; } const o = eo(k / 0.35), g = Math.pow(cl((k - 0.25) / 0.75), 2), bx = f.x + Math.cos(f.a) * f.r * o, by = f.y + Math.sin(f.a) * f.r * o; (f.k === 'm' ? mark : gem)(bx + (f.tx - bx) * g, by + (f.ty - by) * g, f.k === 'm' ? 16 : 12); } S.exFly = F.filter(f => S.t < f.t0 + f.d + 0.05); }

  /* ───── 판 끝: 탐험대 기록 갱신. 결과 창을 닫은 뒤 어느 화면에서든 맨 위에 뜸(닫기 전엔 아래를 못 누름) */
  U.newsOn = () => { const S = X.S, N = S.exNews; if (!N) return false; if (S.modal) { N.seen = 1; return false; } return !!(N.seen || S.screen !== 'run'); };   /* 이김 · 짐 창을 먼저 보고, 닫은 뒤에 */ U.news = function () {
    const { P, S } = X, N = S.exNews, c = P.ctx, H = X.H(); if (!N || S.modal) return; if (N.t0 == null) { N.t0 = S.t; N.L = N.L.slice(0, 6); } P.hits.length = 0;
    const k = S.t - N.t0, n = N.L.length, rh = 34, w = 220, x = (W - w) / 2, h = 34 + n * rh + 36, y = Math.round((H - h - 38) * 0.42), gap = 0.26, t1 = 0.35, end = t1 + n * gap, T = []; P.rect(0, 0, W, H, 'rgba(10,6,14,' + (0.8 * cl(k / 0.18)).toFixed(3) + ')'); if (P.qa) P.qa = { t: [], n: [], p: [] };   /* 겹침 점검: 어둠 막 아래 글자는 다른 층 */
    const a = eo(k / 0.22); c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 14); X.winF(N.first ? '탐험대 결성' : '탐험대 기록 갱신', x, y, w, h);
    N.L.forEach((q, i) => { const kk = k - t1 - i * gap, p = eo(kk / 0.2); if (p <= 0) return; if ((N.sn || 0) <= i) { N.sn = i + 1; X.snd(q.a && q.a.g === q.b.g ? 'card' : 'tierup'); } const yy = y + 30 + i * rh, up = !q.a || q.b.g > q.a.g, z = 1 + 0.3 * Math.sin(cl(kk / 0.28) * Math.PI) * (up ? 1 : 0.5), xx = x + 9; c.save(); c.globalAlpha = a * p; c.translate((1 - p) * 26, 0); P.nine('ig5_slotbox', xx, yy, w - 18, rh - 2); if (up && kk < 0.9) X.fxSheet('dpair', xx + 24, yy + rh / 2, 74, kk / 0.9, true, 0.9, true);
      c.save(); c.beginPath(); c.rect(xx + 4, yy - 8, 40, rh + 3); c.clip(); unit(art(q.f, q.b), xx + 24, yy + rh - 5, 'front', S.t + i * 0.3, 0.72 * z); c.restore();
      const cy = yy + rh / 2 - 1, nm = D.FAM[q.f].name, gr = r => D.GRADES[r.g] + ' Lv' + r.lv; P.text(nm, xx + 48, cy, '#e6e0f0', { vc: true }); const r = xx + w - 27, s1 = gr(q.b); P.text(s1, r, cy, D.GCOL[q.b.g], { a: 'r', vc: true, ol: true }); const x1 = r - P.tw(s1) - 7; X.icAt('lb4_ic_arr_r', x1 - 1, cy, 8); P.text(q.a ? gr(q.a) : '새 대원', x1 - 8, cy, '#a49db4', { a: 'r', vc: true }); c.restore(); });
    /* 시간당 기원석: 줄이 하나 들어올 때마다 굴러 오름 */
    { const v = N.c0.h + (N.c1.h - N.c0.h) * eo((k - t1) / (n * gap + 0.35)), yy = y + 32 + n * rh, z = 1 + 0.25 * Math.max(0, Math.sin(cl((k - end) / 0.3) * Math.PI)); P.nine('ps_well', x + 9, yy, w - 18, 26); P.text('시간당 기원석', x + 20, yy + 13, '#dbd6e8', { vc: true }); gem(x + w - 22, yy + 13, 14); const s = f1(v); c.save(); c.translate(x + w - 34, yy + 13); c.scale(z, z); P.text(s, 0, 0, '#9fe88a', { a: 'r', vc: true, ol: true }); c.restore(); if (N.c0.h > 0) { const x1 = x + w - 44 - P.tw(s); X.icAt('lb4_ic_arr_r', x1, yy + 13, 8); P.text(f1(N.c0.h), x1 - 8, yy + 13, '#a49db4', { a: 'r', vc: true }); } if (k > end && !N.done) { N.done = 1; X.snd('coin'); } }
    c.restore(); if (k < end + 0.15) { P.hit(0, 0, W, H, () => { N.t0 = S.t - 9; N.sn = 9; }, 9); return; } P.hit(0, 0, W, H, () => { }, 8); const by = y + h + 6, off = () => { S.exNews = null; }; const go = S.screen !== 'run'; if (go) { P.btn(x, by, w / 2 - 3, 28, '확인', { col: 'gray', z: 10, fn: off }); P.btn(x + w / 2 + 3, by, w / 2 - 3, 28, '탐험 보기', { col: 'green', z: 10, fn: () => { off(); U.openScreen(); } }); } else P.btn(x + 40, by, w - 80, 28, '확인', { col: 'green', z: 10, fn: off });
  };
})();
