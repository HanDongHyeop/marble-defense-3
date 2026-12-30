/* 2026-12-30 입장 재화 「식량」 화면(규칙 = js/ent5.js) — 로비 위 칸(남은 수 / 최대 · 다음 하나까지 시간) · 출전 단추의 값 · 모자랄 때 막힘과 알림 · 결과 창 아래 한 줄.
   그림 = img/ui/ic_food.png(PixelLab, 원본 art_src/ent_20261230) + 있는 칸 부품. 코드는 자리와 움직임만 */
(function () {
  const E = window.ENT5; if (!E) return; const X = {}, V = E.V, W = 270; let tip = null, no = -9, seen = null, pop = -9;
  const U = window.ENTU = { bind(o) { Object.assign(X, o); } }, M = () => X.META;
  U.on = () => E.on(M()); U.can = () => E.can(M());
  U.ic = (x, y, h, a) => X.icAt('ic_food', x, y, h, a);
  /* 모자람: 위 칸이 흔들리고 그 아래에 까닭과 기다릴 시간이 3초 떠 있음 */
  U.deny = () => { no = X.S.t; tip = { t0: X.S.t, no: 1 }; };
  U.lobby = () => { const { P, S } = X; U.box = null; if (!U.on()) return; const n = E.n(M()), m = E.max(M()), s = E.next(M()), num = n + '/' + m, tm = s ? E.mmss(s) : '', x0 = 76, y0 = 6, nw = X.pxW(num, 0.625), tw = tm ? P.tw(tm, 't') : 0, w = Math.round(25 + nw + (tm ? 8 + tw : 0) + 9), k = S.t - no, sx = k < 0.32 ? Math.sin(k * 60) * 3 * (1 - k / 0.32) : 0;
    if (seen != null && n > seen) pop = S.t; seen = n; const pk = S.t - pop, sc = pk < 0.3 ? 1 + 0.3 * Math.sin(pk / 0.3 * Math.PI) : 1;
    P.nine(n < V.cost ? 'lb4_chip_off' : 'lb4_chip', x0 + sx, y0, w, 20); U.ic(x0 + 13 + sx, 16, 13 * sc); X.pxText(num, x0 + 24 + sx, 16, n < V.cost ? '#ffb0a0' : '#fff0d2', 0.625, 'l'); if (tm) P.text(tm, x0 + w - 9 + sx, 16, '#cdb6ec', { a: 'r', f: 't', vc: true });
    X.lhit('food', x0, 0, w, 32, () => { tip = tip && !tip.no ? null : { t0: S.t }; }, '식량'); U.box = [x0, y0, w, 20]; };
  /* 설명 · 알림: 다른 창보다 앞. 어디든 누르면 닫히고 3초 뒤 저절로 닫힘 */
  U.tip = () => { const { P, S } = X; if (!tip) return; const k = S.t - tip.t0; if (k > 3 || !U.on()) { tip = null; return; } const mt = M(), n = E.n(mt), m = E.max(mt), full = n >= m, a = Math.min(1, k / 0.12, (3 - k) / 0.3);
    const L = tip.no && n < V.cost ? ['식량이 모자라요', E.clock(E.wait(mt, V.cost)) + ' 뒤 출전할 수 있어요'] : ['한 판에 식량 ' + V.cost + '개를 써요', full ? '가득 찼어요' : V.per / 60 + '분마다 1개 · 가득 차기까지 ' + E.clock(E.wait(mt, m)), '지면 ' + V.back + '개를 돌려받아요'];
    const w = Math.max(...L.map(s => P.tw(s))) + 26, h = 13 * L.length + 13, x = Math.max(6, Math.min(W - w - 6, 76)), y = 30, c = P.ctx; c.save(); c.globalAlpha = a; c.translate(0, (1 - Math.min(1, k / 0.12)) * -4); P.nine('ps_card', x, y, w, h); L.forEach((s, i) => P.text(s, x + w / 2, y + 13 + i * 13, i || tip.no && !i ? tip.no && !i ? '#ffc0b0' : '#dbd6e8' : '#fff0d2', { a: 'c', vc: true })); c.restore(); if (P.qaBox) P.qaBox('p', 'ent:tip', x, y, w, h); };
  U.down = () => { if (tip && X.S.t - tip.t0 > 0.05) tip = null; };
  /* 출전 단추 오른쪽 값: 빵 + 10 */
  U.cost = (x, cy, ok) => { if (!U.on()) return; const s = String(V.cost), w = X.pxW(s, 0.625); X.pxText(s, x, cy, ok ? '#fff2cf' : '#ffb0a0', 0.625, 'r'); U.ic(x - w - 9, cy, 13, ok ? 1 : 0.7); };
  U.waitS = () => E.mmssL(E.wait(M(), V.cost));
  E.mmssL = s => s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') : E.mmss(s);
  /* 결과 창 단추 아래 한 줄: 남은 식량 · 돌아온 몫 · 모자라면 기다릴 시간 */
  U.line = (cx, y, back) => { if (!U.on()) return; const { P, S } = X, mt = M(), n = E.n(mt), ok = n >= V.cost, a = '식량 ' + n + '/' + E.max(mt), b = ok ? back ? '돌아온 식량 +' + back : '한 판 ' + V.cost : E.clock(E.wait(mt, V.cost)) + ' 뒤 출전할 수 있어요', wa = P.tw(a), wb = P.tw(b), w = 14 + 5 + wa + 10 + wb, k = S.t - no, sx = k < 0.32 ? Math.sin(k * 60) * 3 * (1 - k / 0.32) : 0, x = cx - w / 2 + sx; P.nine('ig5_row', x - 10, y - 9, w + 20, 18); U.ic(x + 7, y, 12); P.text(a, x + 19, y, ok ? '#fff0d2' : '#ffb0a0', { vc: true }); P.text(b, x + w, y, ok ? back ? '#bfe6a8' : '#cfc8dc' : '#ffc0b0', { a: 'r', vc: true }); };
})();
