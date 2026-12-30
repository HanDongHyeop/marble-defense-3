/* 2026-12-30 무한 원정 보상 화면 · 소환서 조각(오너 아이템 56c) — 규칙 = js/mode5.js(M.endRw · endNext) · js/shard5.js.
   그림 = img/shard/(art_src/merc_20261230/bake.py). 코드는 자리와 움직임만 */
(function () {
  const C = window.SHARD5, D = window.D5, M = D && D.MD, U = window.SHU = { on: !!(C && M && window.MODEUI && !window.MODEUI.OLD) }; if (!U.on) return; let X = {}; U.bind = o => { X = o; };
  const W = 270, cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3);
  const file = n => 'img/shard/' + n + '.webp', IC = ['shard', 'book', 'flag', 'md0', 'md1', 'md2', 'md3'];
  function pic(n, cx, cy, h, a, r, sc) { const i = X.P.img(file(n)); if (!i || !i.width) return 0; const c = X.P.ctx, z = h * (sc || 1), w = z * i.width / i.height; c.save(); if (a != null) c.globalAlpha *= a; c.imageSmoothingEnabled = true; c.translate(cx, cy); if (r) c.rotate(r); c.drawImage(i, -w / 2, -z / 2, w, z); c.restore(); if (X.P.qaBox) X.P.qaBox('p', 'shard/' + n, cx - w / 2, cy - z / 2, w, z, i.src); return w; }
  U.frag = (cx, cy, s, a) => pic('shard', cx, cy, s, a); U.medal = (i, cx, cy, s, a) => pic('md' + i, cx, cy, s, a);
  U.want = () => { IC.forEach(n => X.P.want(file(n))); X.P.want('img/rl/glow.webp'); };
  /* 조각 n: 오른쪽 끝 xr 에 맞춤 · 폭을 돌려줌 */
  U.got = (xr, cy, n, dim) => { if (!n) return 0; const s = String(n), w = X.P.tw(s); U.frag(xr - w - 8, cy, 13, dim ? 0.5 : 1); X.P.text(s, xr, cy, dim ? '#9a94a8' : '#dcbcff', { a: 'r', vc: true, ol: true }); return w + 19; };
  const K = () => window.MODEUI.kit, acct = () => M.acct(X.META), up10 = w => Math.ceil(w / 10) * 10, shardFrom = B => up10(B * M.ER.lo);
  /* 지금 겨냥할 자리: 저장된 판이 있으면 그 판의 다음 10웨이브, 없으면 내 기록 다음 10웨이브 */
  const goal = (A, sv) => { const at = sv ? sv.wave - 1 : A.ebest || 0; return { at, w: Math.floor(at / 10) * 10 + 10 }; };
  /* 목록 카드 오른쪽: 조각 n / 30 */
  U.card = (xr, cy) => { const n = C.n(X.META), s = n + ' / ' + C.V.need; X.P.text(s, xr, cy, C.can(X.META) ? '#9fe88a' : '#dcbcff', { a: 'r', vc: true, ol: true }); U.frag(xr - X.P.tw(s) - 9, cy, 14); };
  /* 판 안: 왼쪽 규칙 줄에 깃발(메달 차례면 그 메달) + 남은 웨이브. 누르면 무엇을 받는지 */
  U.rule = G => { const r = M.endNext(X.META, G, G.wave, 1)[0], q = M.endRw(X.META, r.w, M.pathMul ? M.pathMul(r.w) : 1, G.mode.B), left = r.w - G.wave + 1; return { mc: q, left, n: r.w + '웨이브를 깨면' + (q.medal != null ? ' · ' + M.ER.NM[q.medal] : ''), d: (q.sh ? '소환서 조각 ' + q.sh + ' · ' : '') + '기원석 ' + q.orig + (q.mark ? ' · 인장 ' + q.mark : ''), good: 1 }; };
  U.ruleIc = (r, x, y, s) => { pic(r.mc.medal != null ? 'md' + r.mc.medal : 'flag', x, y, s * 1.1); X.pxText(String(r.left), x + 8, y + 7, r.left <= 3 ? '#ffe08a' : '#ffffff', 0.5); };
  /* 보상 한 줄: 기원석 · 인장 · 조각을 오른쪽 끝에 */
  const pay = (xr, cy, r) => { const a = K().reward(xr, cy, r.orig, r.mark); return a + U.got(xr - a, cy, r.sh); };
  function medals(x, y, w, h, A) { const P = X.P, cw = w / 4, nx = M.ER.medal.find(v => !(A.eg || {})[v]); P.nine('ps_well', x, y, w, h); M.ER.medal.forEach((v, i) => { const on = !!(A.eg || {})[v], cx = x + cw * (i + 0.5), nxt = v === nx, z = Math.min(34, h - 17); if (nxt) glow(cx, y + h / 2 - 6, z * 2, 0.35 + 0.15 * Math.sin(X.S.t * 3)); U.medal(i, cx, y + 4 + z / 2, z, on ? 1 : nxt ? 0.75 : 0.32); P.text(v + '웨이브', cx, y + h - 9, on ? '#f1edf8' : nxt ? '#ffbe72' : '#a49db4', { a: 'c', vc: true }); }); }
  const glow = (x, y, z, a) => { const i = X.P.img('img/rl/glow.webp'), c = X.P.ctx; if (!i || !i.width || a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, a); c.imageSmoothingEnabled = true; c.drawImage(i, x - z / 2, y - z / 2, z, z); c.restore(); };
  /* 조각 모으기 줄: 소환서 + 칸. 다 차면 책이 빛나고 떨리며 '소환 가능'(여는 일은 새 계열이 들어올 때) */
  function gauge(x, y, w) { const P = X.P, n = C.n(X.META), can = C.can(X.META), k = cl(n / C.V.need), t = X.S.t, pw = w - 56; P.nine('ig5_slotbox', x, y, w, 40); if (can) glow(x + 22, y + 20, 62, 0.65 + 0.25 * Math.sin(t * 4)); pic('book', x + 22, y + 20, 30, null, can ? Math.sin(t * 9) * 0.05 : 0); P.text(can ? '소환 가능' : '소환서 조각', x + 44, y + 13, can ? '#9fe88a' : '#e6e0f0', { vc: true }); P.text(n + ' / ' + C.V.need, x + w - 13, y + 13, can ? '#9fe88a' : '#dcbcff', { a: 'r', vc: true }); X.pip(6, x + 44, y + 23, pw, 8); if (k > 0) X.pip(11, x + 44, y + 23, Math.max(5, pw * k), 8); }
  /* ───── 출전 전 화면 */
  U.sel = (y, btnY, A, k, sv) => { const P = X.P, c = P.ctx, x = 8, w = W - 16, B = M.endBase(X.META), g = goal(A, sv), G0 = { mode: { B: sv && sv.mode && sv.mode.B || B } }, L = M.endNext(X.META, G0, g.w, 4), room = btnY - 6 - y, ap = i => eo((k - 0.05 - i * 0.07) / 0.2), row = (i, f) => { const a = ap(i); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate((1 - a) * 24, 0); f(); c.restore(); };
    const best = A.ebest || 0, r = L[0], left = r.w - g.at, from = shardFrom(B), tip = C.can(X.META) ? '새 계열이 나오면 열 수 있어요' : from > r.w ? from + '웨이브부터 소환서 조각이 늘 나와요' : '나가도 저장돼요 · 지면 1웨이브부터';
    const fit = Math.min(1, (room - 312) / 60), rh = Math.round(30 + 9 * Math.max(0, fit)), gh = Math.round(84 + 24 * Math.max(0, fit)), mh = Math.round(46 + 10 * Math.max(0, fit));
    /* 시안 셋(세로 등반 · 가로 띠 · 다음 목표 카드) 중 셋째를 고름: 다음 목표 하나를 크게 → 그다음 세 칸 → 메달 → 조각 */
    row(0, () => { P.nine('ps_card', x, y, w, gh); const ix = x + 40, iy = y + gh / 2 - 2; glow(ix, iy, gh * 1.15, 0.35 + 0.12 * Math.sin(X.S.t * 2.5)); pic(r.medal != null ? 'md' + r.medal : 'flag', ix, iy, gh - 32); const tx = x + 74, rx = x + w - 13; X.midText(r.w + '웨이브', tx, y + 21, '#ffbe72', 0.95, 'l'); P.text(sv ? '지금 ' + sv.wave + '웨이브' : best ? '최고 ' + best : '첫 원정', rx, y + 21, '#d5cfe2', { a: 'r', vc: true }); const by = y + Math.round(gh * 0.47); X.pip(6, tx, by - 4, rx - tx, 8); if (left < 10) X.pip(9, tx, by - 4, Math.max(5, (rx - tx) * (10 - left) / 10), 8); const ty = y + gh - 20; P.text(left + '웨이브 더', tx, ty, '#f1edf8', { vc: true }); pay(rx, ty, r); }); y += gh + 4;
    L.slice(1).forEach((q, i) => row(i + 1, () => { const md = q.medal != null, cy = y + rh / 2; P.nine('ig5_slotbox', x, y, w, rh); pic(md ? 'md' + q.medal : 'flag', x + 20, cy, md ? rh - 5 : rh - 10, md ? 1 : 0.8); P.text(q.w + '웨이브', x + 38, cy, md ? '#ffbe72' : '#e6e0f0', { vc: true }); pay(x + w - 12, cy, q); y += rh + 3; }) || (ap(i + 1) <= 0 && (y += rh + 3))); y += 1;
    row(4, () => medals(x, y, w, mh, A)); y += mh + 4; row(5, () => gauge(x, y, w)); y += 40; P.text(tip, W / 2, Math.min(btnY - 8, y + 11), '#cfc9dc', { a: 'c', vc: true }); };
})();
