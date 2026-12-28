/* 결과 창에 붙는 두 줄(2026-12-28 밤 · V8.19): ① 졌을 때 얼마나 가까웠나(보스 생명력 / 남은 적) ② 판 전체에서 가장 많이 때린 유닛 셋.
   숫자는 js/sim5.js 가 셈(u.tot = 싸움마다의 u.dealt 를 모음 · result.top · result.left). 그림은 있는 것만 씀(칸 · 막대 · 유닛 · 해골). 끄기 ?res=0 */
(function () {
  const X = {}, U = window.RES5 = { on: !/[?&]res=0/.test(location.search), bind(o) { Object.assign(X, o); } };
  const cl = v => Math.max(0, Math.min(1, v)), eo = v => 1 - Math.pow(1 - cl(v), 3), SH = 48, LH = 20;
  const left = R => R && !R.win && R.left && (R.left.boss || R.left.n > 0) ? R.left : null, tops = R => R && R.top && R.top.length ? R.top : null;
  /* 이 두 줄이 차지하는 높이(없으면 0) */
  U.h = R => !U.on || !R ? 0 : (left(R) ? LH + 4 : 0) + (tops(R) ? SH + 4 : 0);
  /* k = 이 줄이 나오기 시작한 뒤 흐른 시간(초) */
  U.draw = function (R, x, y, w, k) {
    if (!U.on || !R || k <= 0) return; const { P, S } = X, c = P.ctx, L = left(R), T = tops(R), g0 = c.globalAlpha;
    if (L) { const a = eo(k / 0.18), cy = y + LH / 2; c.globalAlpha = g0 * a; P.nine('ps_well', x, y, w, LH);
      if (L.boss) { const v = cl(L.v), s = eo((k - 0.15) / 0.5), now = 1 - (1 - v) * s, pc = Math.max(1, Math.ceil(now * 100)) + '%', i = P.img('img/md/a_7.png'), t = '보스 생명력', tx = x + 22, bx = tx + P.tw(t) + 6, bw = x + w - 34 - bx; if (i) c.drawImage(i, x + 4, cy - 8, 16, 16); P.text(t, tx, cy, '#ffc0b2', { vc: true }); X.pip(6, bx, cy - 4, bw, 8); if (now > 0.02) X.pip(12, bx, cy - 4, Math.max(3, bw * now), 8); P.text(pc, x + w - 7, cy, v < 0.3 ? '#ffe08a' : '#f1edf8', { a: 'r', vc: true }); }
      else { P.text('남은 적', x + 10, cy, '#ffc0b2', { vc: true }); P.text(L.n + '마리', x + w - 10, cy, L.n <= 3 ? '#ffe08a' : '#f1edf8', { a: 'r', vc: true }); }
      y += LH + 4; }
    if (T) { const cw = (w - 8) / 3; T.forEach((q, i) => { const kk = k - (L ? 0.3 : 0) - i * 0.12, a = eo(kk / 0.2); if (a <= 0) return; const xx = x + i * (cw + 4), v = q.v / (R.sum || 1), s = eo((kk - 0.12) / 0.55), mx = T[0].v || 1; c.save(); c.globalAlpha = g0 * a; c.translate(0, (1 - a) * 8); P.nine('ig5_slotbox', xx, y, cw, SH);
        c.save(); c.beginPath(); c.rect(xx + 3, y + 3, 32, SH - 6); c.clip(); X.drawUnitArt(X.artOf(q.u), xx + 18, y + SH - 7, 'front', { t: S.t + i * 0.3 }); c.restore();
        const bx = xx + 35, bw = cw - 41; P.text(Math.round(v * 100 * s) + '%', bx + bw, y + 18, i ? '#dbd6e8' : '#ffe08a', { a: 'r', vc: true }); X.pip(6, bx, y + 28, bw, 7); if (s > 0.03) X.pip(i ? 8 : 11, bx, y + 28, Math.max(3, bw * q.v / mx * s), 7); c.restore(); }); }
    c.globalAlpha = g0;
  };
})();
