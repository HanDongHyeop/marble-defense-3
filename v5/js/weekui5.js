/* 2026-12-30 밤 주간 점수전 화면 — 규칙 = js/week5.js. 도전 허브의 카드 하나 · 준비 화면(이번 주 규칙 넷 · 메달 셋 · 기록 · 도전장) · 판 안의 점수판 · 결과 창.
   그림 = 전부터 있던 「오늘의 도전」 배너 · 해시계(img/md/daily · b_8, 도전 지도로 바뀐 뒤 쉬던 그림) + 철판 부품. 코드는 자리와 움직임만. modeui5.js 가 부품(kit)을 넘겨 주고 다섯 곳에서 부름 */
(function () {
  const D = window.D5, M = D && D.MD, R = M && M.wk, U = window.WKU = { on: !!(R && R.on) }; if (!U.on) return; let X = {}, K = {}; const W = 270;
  U.bind = (x, k) => { X = x; K = k; R.late(); open1(); };
  /* 도전장 주소(?c=LB-…)를 누르고 들어오면 친구 점수를 받아 두고, 로비가 뜨면 점수전 준비 화면을 바로 엶. 아직 잠겼거나 첫 안내 중이면 점수만 받아 둠 */
  function open1() { const m = /[?&]c=(LB-[0-9A-Z-]{11})/i.exec(location.search); if (!m) return; let n = 0; const iv = setInterval(() => { const S = X.S; if (++n > 240) return clearInterval(iv); if (!S || !S.uiOK || !X.META || S.screen !== 'lobby' || S.modal) return; clearInterval(iv); try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])c=[^&]*&?/, '$1').replace(/[?&]$/, '')); } catch (e) { } const on = M.isOpen(X.META, 'week'); if (on) { window.MODEUI.openHub(); S.mdTab = 'play'; S.mdSel = 'week'; } U.got(m[1]); }, 250); }
  const cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3), num = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','), isW = G => !!(G && G.mode && G.mode.id === 'week'), C = { good: '#9fe88a', bad: '#ffc0b2', pt: '#ffe2a6', tx: '#e6e0f0', dim: '#b9b2ca' };
  /* 이번 주 규칙 넷: 축복 · 시련 · 점수 규칙 둘 */
  U.rules = md => md.tw.map(t => ({ ic: M.TW[t].ic, n: M.TW[t].name, d: M.twText(t, md.fam), good: M.TW[t].good })).concat(md.pt.map(k => ({ ic: R.PT[k].ic, n: R.PT[k].name, d: R.ptText(k, md.fam), pt: k })));
  U.line = A => { const q = R.acc(X.META); return q.b ? '이번 주 최고 ' + num(q.b) + '점' : '모두 같은 조건 · 가장 높은 점수'; };
  U.reward = () => { const m = R.acc(X.META).m; let o = 0, k = 0; for (let i = m; i < 3; i++) { o += R.V.orig[i]; k += R.V.mark[i]; } return [o, k]; };
  /* 메달 = 봉인 도장. 받은 것은 또렷하게, 남은 것은 흐리게 + 점수 */
  function medals(x, y, w, bars, have, o) { const P = X.P; bars.forEach((b, i) => { const cx = x + w * (i + 0.5) / 3, on = i < have, z = o && o.z ? o.z(i) : 1, a = o && o.a ? o.a(i) : on ? 1 : 0.3; if (a > 0) for (let j = 0; j <= i; j++) K.ic('b_15', cx + (j - i / 2) * 11, y + 11, 18, a, z); P.text(num(b) + '점', cx, y + 28, on ? '#ffd0b8' : '#dbd6e8', { a: 'c', vc: true }); }); }

  /* ───── 준비 화면(배너 아래) */
  U.sel = function (y, btnY, A, k) {
    const { P, S } = X, c = P.ctx, x = 8, w = W - 16, md = R.of(A.week), q = R.acc(X.META), L = U.rules(md), bars = R.bars(A.week), ap = i => eo((k - 0.05 - i * 0.07) / 0.2), row = (i, f) => { const a = ap(i); if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate((1 - a) * 24, 0); f(); c.restore(); };
    const foot = 58 + 24 + 27, rh = Math.min(46, Math.floor((btnY - 6 - y - 24 - foot) / 4) - 3);
    K.box(x, y, w, 20); P.text(D.STAGES[md.stage].name + ' · 질 때까지', x + 10, y + 10, C.tx, { vc: true }); P.text('새 규칙까지 ' + K.hm(M.leftMs(true)), x + w - 10, y + 10, '#ffbe72', { a: 'r', vc: true }); y += 24;
    L.forEach((r, i) => row(i, () => { const yy = y + i * (rh + 3), two = rh >= 31; P.nine('ig5_slotbox', x, yy, w, rh); K.ic(r.ic, x + 23, yy + rh / 2, Math.min(34, rh - 3)); const col = r.pt ? C.pt : r.good ? C.good : C.bad; if (two) { P.text(r.n, x + 46, yy + rh / 2 - 7, col, { vc: true }); P.text(X.fitT(r.d, w - 56), x + 46, yy + rh / 2 + 7, C.tx, { vc: true }); } else { P.text(X.fitT(r.n, 66), x + 42, yy + rh / 2, col, { vc: true }); P.text(X.fitT(r.d, w - 122), x + 112, yy + rh / 2, C.tx, { vc: true }); } })); y += 4 * (rh + 3) + 1;
    row(4, () => { P.nine('ig5_slotbox', x, y, w, 54); medals(x + 4, y + 2, w - 8, bars, q.m); for (let i = 0; i < 3; i++) { const cx = x + 4 + (w - 8) * (i + 0.5) / 3; if (i < q.m) continue; const tw = P.tw(String(R.V.orig[i])) + P.tw(String(R.V.mark[i])) + 34; K.reward(cx + tw / 2, y + 43, R.V.orig[i], R.V.mark[i]); } }); y += 58;
    row(5, () => { K.box(x, y, w, 20); P.text(q.b ? '이번 주 최고 ' + num(q.b) : '이번 주 첫 도전', x + 10, y + 10, q.b ? '#ffd0b8' : C.tx, { vc: true }); if (A.wkp) P.text('지난주 ' + num(A.wkp.b), x + w - 10, y + 10, C.dim, { a: 'r', vc: true }); }); y += 24;
    /* 도전장: 내 점수를 친구에게 · 친구 점수를 여기에. 받으면 도장이 내려앉음 */
    row(6, () => { const sh = S.wkNo != null && S.t - S.wkNo < 0.32 ? Math.sin((S.t - S.wkNo) * 55) * 3 : 0, bw = 58, why = S.wkWhy && S.t - S.wkNo < 2.6 ? S.wkWhy : null; K.box(x, y, w, 24); if (q.ch && !why) { const u = S.wkChT != null ? S.t - S.wkChT : 9, z = u < 0.14 ? 2.2 - 1.2 * eo(u / 0.14) : 1; K.ic('b_12', x + 17, y + 12, 18, cl(u / 0.08), z); } P.text(X.fitT(why || (q.ch ? '친구 ' + num(q.ch) + (q.b > q.ch ? ' · 넘었어요' : '') : '친구와 겨루기'), w - bw * 2 - 20 - (q.ch && !why ? 20 : 0)), x + (q.ch && !why ? 30 : 10) + sh, y + 12, why ? C.bad : q.ch ? q.b > q.ch ? C.good : C.pt : C.tx, { vc: true });
      P.btn(x + w - bw * 2 - 5, y + 2, bw, 20, '받기', { col: 'gray', z: 5, fn: take }); P.btn(x + w - bw - 3, y + 2, bw, 20, sent('보내기'), { col: q.b ? 'blue' : 'gray', z: 5, fn: () => { if (!q.b) { S.wkNo = S.t; S.wkWhy = '먼저 한 판 해 보세요'; X.snd('thud'); return; } send(q.b); } }); });
  };
  /* 도전장 글: 점수와 코드, 게임 주소만(이름 · 계정 정보 없음). 공유 창이 없으면 복사 */
  U.text = s => '복권 바운드 주간 점수전 ' + num(s) + '점! 같은 조건으로 넘어 보세요.\n' + location.origin.replace('null', '') + location.pathname + '?c=' + R.code(R.acc(X.META).w, s);
  const sent = t => X.S.wkSent != null && X.S.t - X.S.wkSent < 1.8 ? '복사했어요' : t;   /* 공유 창이 없는 곳(PC): 복사된 것을 단추 글로 */
  function say(t, no) { const S = X.S; S.wkNo = S.t; S.wkWhy = t; if (no) X.snd('thud'); }
  function send(s) { const t = U.text(s), S = X.S; X.snd('card'); const cp = () => (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { S.wkSent = S.t; }, () => { try { window.prompt('도전장을 복사하세요', t.replace(/\n/g, ' ')); } catch (e) { } }); if (navigator.share) navigator.share({ text: t }).catch(e => { if (!e || e.name !== 'AbortError') cp(); }); else cp(); }
  U.got = txt => { const q = R.acc(X.META), r = R.read(txt, q.w), S = X.S; if (r.s == null) { say(r.why === 'week' ? '다른 주의 도전장이에요' : '도전장을 못 찾았어요', 1); return false; } q.ch = r.s; S.wkChT = S.t; S.wkWhy = null; X.save(); X.snd('thud'); S.shake = S.t + 0.14; return true; };
  function take() { X.snd('card'); const ask = () => { let t = null; try { t = window.prompt('친구가 보낸 도전장을 붙여 넣으세요'); } catch (e) { } if (t) U.got(t); }; if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(t => { if (/LB-/i.test(t || '')) U.got(t); else ask(); }, ask); else ask(); }

  /* ───── 판 안: 웨이브 띠 아래 점수판. 얻은 점수는 규칙 그림과 함께 떠올랐다가 판으로 빨려 들고, 닿을 때 숫자가 굴러 오름 */
  U.hud = function () {
    const { P, S } = X, G = X.G(); if (!isW(G) || S.modal && /^(result|reward)$/.test(S.modal.type)) return; const c = P.ctx, md = G.mode, cx = W / 2, y = X.FY() + 35, Q = S.wkH && S.wkH.g === G ? S.wkH : (S.wkH = { g: G, sh: R.score(G), P: {}, F: [], ws: md.ws || 0, fs: md.fs || 0, z: -9 });
    const B = R.bonus(G); if (!Q.in) { Q.in = 1; for (const b of B) Q.P[b.k] = b.v; } const push = (ic, v, w) => Q.F.push({ ic, v, w, t0: null });
    if (!S.modal) { if ((md.ws || 0) > Q.ws) { push(null, (md.ws || 0) - Q.ws, '웨이브 '); Q.ws = md.ws; } if ((md.fs || 0) > Q.fs) { push(null, (md.fs || 0) - Q.fs, '빨리 이김 '); Q.fs = md.fs; } for (const b of B) if (b.v > Q.P[b.k]) { push(R.PT[b.k].ic, b.v - Q.P[b.k]); Q.P[b.k] = b.v; } }
    if (Q.ph !== G.phase) { if (Q.ph === 'battle') Q.ho = S.t + 1.6; Q.ph = G.phase; } const HO = S.modal || S.t < (Q.ho || 0);   /* 웨이브 점수는 승리 창을 닫은 뒤에 올라감(승리 글과 겹치지 않게) */
    let wait = 0; Q.F.forEach((f, i) => { if (f.t0 == null) { const pv = Q.F[i - 1]; if (i && (pv.t0 == null || S.t - pv.t0 < 0.42)) { wait += f.v; return; } if (HO) { wait += f.v; return; } f.t0 = S.t; } if (S.t - f.t0 < 0.85) wait += f.v; else if (!f.hit) { f.hit = 1; Q.z = S.t; X.snd('coin'); } }); Q.F = Q.F.filter(f => f.t0 == null || S.t - f.t0 < 0.9);
    const to = md.sc - wait; Q.sh = Math.abs(to - Q.sh) < 2 ? to : Q.sh + (to - Q.sh) * 0.22;
    const bars = R.bars(md.week), m = bars.filter(b => Q.sh >= b).length, zk = S.t - Q.z, z = zk < 0.22 ? 1 + 0.16 * Math.sin(zk / 0.22 * Math.PI) : 1; if (Q.m == null) Q.m = m; if (m > Q.m) { Q.m = m; Q.mt = S.t; X.snd('boss_warn'); S.shake = S.t + 0.16; }
    const t = num(Q.sh), tw = P.tw(t, 'big') * 0.62, bw = Math.max(74, tw + 40), x0 = cx - bw / 2; P.nine('ps_well', x0, y - 9, bw, 18); { const mk = Q.mt == null ? 9 : S.t - Q.mt, mz = mk < 0.14 ? 2.2 - 1.2 * eo(mk / 0.14) : 1; K.ic('b_15', x0 + 13, y, 14, m ? 1 : 0.45, mz); if (m) P.tiny(String(m), x0 + 21, y - 2, '#ffd0b8'); }
    c.save(); c.translate(cx + 9, y); c.scale(z, z); X.midText(t, 0, 0.5, '#f1edf8', 0.62); c.restore();
    { const nx = bars[m], pv = m ? bars[m - 1] : 0; if (nx) { X.pip(6, x0 + 6, y + 10, bw - 12, 4); const p = cl((Q.sh - pv) / (nx - pv)); if (p > 0.03) X.pip(8, x0 + 6, y + 10, (bw - 12) * p, 4); } }
    if (!S.modal) for (const f of Q.F) { if (f.t0 == null) continue; const k = S.t - f.t0, up = eo(k / 0.2), g = Math.pow(cl((k - 0.55) / 0.3), 2), yy = y + 34 - up * 8 - (18) * g, a = cl(k / 0.08) * (1 - cl((k - 0.78) / 0.1)), s = 1 - 0.45 * g, tx = (f.w || '') + '+' + num(f.v), w2 = P.tw(tx, 'big') * 0.66 * s; c.save(); c.globalAlpha = a; if (f.ic) K.ic(f.ic, cx - w2 / 2 - 2, yy, 20 * s, null, k < 0.2 ? 1.5 - 0.5 * up : 1); X.midText(tx, cx + (f.ic ? 11 : 0), yy, '#ffe2a6', 0.66 * s); c.restore(); }
  };

  /* ───── 결과: 네 몫이 하나씩 더해지며 점수가 오르고 → 기준을 넘을 때마다 도장이 쾅 → 새 기록 · 친구 점수 */
  U.result = function (Mo) {
    const { P, S } = X, c = P.ctx, H = X.H(), G = X.G(), md = G.mode, q = R.acc(X.META), k = S.t - Mo.t0, w = 230, x = (W - w) / 2, B = R.bonus(G), bars = R.bars(md.week), tot = R.score(G), nr = M.ready(X.META);
    const L = [{ n: '깬 웨이브 ' + (G.wave - 1), v: md.ws || 0 }, { n: '빨리 이김', v: md.fs || 0 }].concat(B.map(b => ({ ic: R.PT[b.k].ic, n: R.PT[b.k].name + ' ' + b.n + (b.k === 'save' ? '0골드' : '번'), v: b.v })), [{ n: '마지막 웨이브', v: md.lp || 0 }]);
    const rh = window.RES5 && H >= 560 ? window.RES5.h(G.result) : 0, bh = H < 530 ? 4 : 66 /* 작은 폰: 단추가 아래 판에 걸리지 않게 그림을 뺀다 */, lh = H < 530 ? 16 : 17, h = bh + 40 + L.length * lh + 8 + 50 + 26 + (rh ? rh + 4 : 0) + (nr ? 14 : 0), y = Math.max(30, Math.min(X.BOT() - 14 - h - 36, Math.round((H - h - 40) * 0.4))), T0 = 0.35, ST = 0.26, t1 = T0 + L.length * ST + 0.2; X.overlay(0.74 * cl(k / 0.2) || 0.001);
    const a = eo(k / 0.25); c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 12); P.nine('ps_card', x, y, w, h); if (bh > 20) K.banner('daily', x + 7, y + 7, w - 14, bh - 7, 1);
    let sum = 0; L.forEach((r, i) => { const u = (k - T0 - i * ST) / 0.22; sum += r.v * eo(u); if (u >= 1 && (Mo.sn || 0) <= i) { Mo.sn = i + 1; if (r.v) X.snd('coin'); } }); const pz = (k - T0) % ST, big = k < t1 - 0.2 && k > T0 ? 1 + 0.06 * Math.sin(cl(pz / 0.2) * Math.PI) : 1; if (k > t1) sum = tot;
    c.save(); c.translate(W / 2, y + bh + 19); c.scale(big, big); X.midText(num(sum) + '점', 0, 0, '#ffe2a6', 1.25); c.restore(); let yy = y + bh + 38;
    P.nine('ig5_slotbox', x + 12, yy, w - 24, L.length * lh + 6); L.forEach((r, i) => { const u = eo((k - T0 - i * ST) / 0.18), ly = yy + 3 + lh * (i + 0.5); if (u <= 0) return; c.save(); c.globalAlpha *= u; c.translate((1 - u) * 16, 0); if (r.ic) K.ic(r.ic, x + 27, ly, 15); P.text(X.fitT(r.n, 130), x + 38, ly, r.ic ? C.pt : C.tx, { vc: true }); P.text(num(r.v), x + w - 22, ly, r.v ? '#f1edf8' : '#9a94a8', { a: 'r', vc: true }); c.restore(); }); yy += L.length * lh + 10;
    K.box(x + 12, yy, w - 24, 46); const mt = i => k - t1 - i * 0.24, got = bars.filter(b => tot >= b).length; for (let i = 0; i < got; i++) if (mt(i) > 0.1 && (Mo.ms || 0) <= i) { Mo.ms = i + 1; X.snd('thud'); S.shake = S.t + 0.16; }
    medals(x + 14, yy + 3, w - 28, bars, got, { a: i => i < got ? (mt(i) > 0 ? cl(mt(i) / 0.07) : 0.3) : 0.3, z: i => i < got && mt(i) > 0 && mt(i) < 0.14 ? 2.2 - 1.2 * eo(mt(i) / 0.14) : 1 }); yy += 50;
    { const t2 = t1 + got * 0.24 + 0.1, u = eo((k - t2) / 0.2), rec = tot > (md.b1 || 0) && md.b1 != null, fr = q.ch; if (u > 0) { c.save(); c.globalAlpha *= u; P.text(X.fitT(fr && !rec ? tot > fr ? '친구를 넘었어요' : '친구까지 ' + num(fr - tot) : (rec ? '이번 주 최고 기록' : '이번 주 최고 ' + num(q.b)) + (fr && tot > fr ? ' · 친구 넘음' : ''), md.eo ? 134 : 200), x + 16, yy + 8, rec ? '#ffd0b8' : C.tx, { vc: true }); if (md.eo || md.ek) K.reward(x + w - 16, yy + 8, Math.round((md.eo || 0) * cl((k - t2) / 0.5)), md.ek); c.restore(); } } yy += 22;
    if (rh) { window.RES5.draw(G.result, x + 12, yy, w - 24, k - t1); yy += rh + 4; } if (nr) P.text('받을 수 있는 임무 · 업적 ' + nr + '개', W / 2, y + h - 14, '#9fe88a', { a: 'c', vc: true }); c.restore();
    if (k > 0.8) { const by = y + h + 8, lv = t => { X.leave(); S.mdTab = t; S.mdCat = S.mdOrd = null; S.mdSel = t === 'mis' ? null : 'week'; S.mdT0 = S.t; }; const bw = (w - 8) / 3; P.btn(x, by, bw, 28, '다시 도전', { col: 'blue', z: 5, fn: () => { lv('play'); K.start('week'); } }); P.btn(x + bw + 4, by, bw, 28, sent('도전장'), { col: 'gray', z: 5, fn: () => send(q.b || tot) }); P.btn(x + (bw + 4) * 2, by, bw, 28, nr ? '보상 받기' : '확인', { col: 'green', z: 5, fn: () => lv(nr ? 'mis' : 'play') }); }
  };
})();
