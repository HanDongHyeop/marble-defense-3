/* 2026-12-25 새 콘텐츠 화면(워커 C): 로비 '도전' → 오늘의 도전 · 보스 토벌 · 무한 원정 · 임무와 업적. 규칙 = js/mode5.js · 그림 = img/md/(PixelLab, art_src/mode5_20261225/bake.py) + 승인된 철판 부품 ps_*.
   코드는 자리와 움직임만. 그림 먼저 · 글자 마지막. 끄기 = ?modes=0 */
(function () {
  const X = {}, MU = window.MODEUI = { OLD: /[?&]modes=0/.test(location.search), bind(o) { Object.assign(X, o); for (const k in o) if (typeof o[k] === 'function') X[k] = o[k]; } };
  const D = window.D5, M = D.MD, TOW = !/[?&]tower=0/.test(location.search), MAP = M.map && M.map.on ? M.map : null, IDS = [MAP ? 'map' : 'daily', 'rush', 'endless'].concat(TOW ? ['tower'] : []), NM = { map: '도전 지도', daily: '오늘의 도전', rush: '보스 토벌', endless: '무한 원정', tower: '시련의 탑' }, IC = { map: 'mapic', daily: 'b_8', rush: 'b_9', endless: 'b_10', tower: 'e_0' }, W = 270;
  const cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3), im = n => X.P.img('img/md/' + n + '.png');
  const FILES = [MAP ? 'map' : 'daily', 'rush', 'endless'].concat('road', ...['a', 'b', 'c'].map(g => [...Array(16)].map((x, i) => g + '_' + i).filter(n => !/^c_(8|9|13)$/.test(n))), 't_0', 't_1', 't_2', ...[0, 1, 3, 4, 5, 6, 7, 8, 9, 12].map(i => 'p_' + i), 'tower', 'tower2', 'e_0', 'e_1', 'e_3', 'e_4', 'mapic');
  MU.preload = () => FILES.forEach(im);
  /* 그림 하나: 가운데 (cx, cy) · 크기 s */
  function ic(n, cx, cy, s, a, sc) { const i = im(n); if (!i) return; const c = X.P.ctx, z = s * (sc || 1), sm = c.imageSmoothingEnabled; c.save(); c.imageSmoothingEnabled = true; if (a != null) c.globalAlpha *= a; c.drawImage(i, cx - z / 2, cy - z / 2, z, z); c.restore(); c.imageSmoothingEnabled = sm; if (X.P.qaBox) X.P.qaBox('p', 'md/' + n, cx - z / 2, cy - z / 2, z, z, i.src); }
  function banner(n, x, y, w, h, a, fy) { const i = im(n); if (!i) return; const c = X.P.ctx, k = Math.max(w / i.width, h / i.height), sw = w / k, sh = h / k, sm = c.imageSmoothingEnabled; c.save(); if (a != null) c.globalAlpha *= a; c.imageSmoothingEnabled = true; c.drawImage(i, (i.width - sw) / 2, (i.height - sh) * (fy == null ? 0.45 : fy), sw, sh, x, y, w, h); c.restore(); c.imageSmoothingEnabled = sm; }
  const markIm = () => window.TREE5 && window.TREE5.gain ? X.P.img('img/i/orig_mark.png') : null;
  function coin(k, cx, cy, s) { if (k === 'orig') { const i = X.P.img('img/ui/lb4_ic_gem.png'); if (i) { const h = s, w = s * i.width / i.height; X.P.ctx.drawImage(i, cx - w / 2, cy - h / 2, w, h); return; } X.P.iconC('orig', cx, cy, 1, true); } else { const i = markIm(); if (i) X.P.ctx.drawImage(i, cx - s / 2, cy - s / 2, s, s); else ic('b_15', cx, cy, s); } }
  /* 보상 묶음(보석 n · 인장 n)을 오른쪽 끝 xr 에 맞춰. 폭을 돌려줌 */
  function reward(xr, cy, o, k, dim) { const P = X.P; let x = xr; for (const [t, v] of [['mark', k], ['orig', o]]) { if (!v) continue; const s = String(v), w = P.tw(s); coin(t, x - w - 7, cy, 11); P.text(s, x, cy, dim ? '#9a94a8' : t === 'orig' ? '#a9ecff' : '#ffc3a0', { a: 'r', vc: true, ol: true }); x -= w + 17; } return xr - x; }
  const hm = ms => { const m = Math.max(0, Math.ceil(ms / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d ? d + '일 ' + h % 24 + '시간' : h ? h + '시간 ' + m % 60 + '분' : m + '분'; };
  const acc = () => M.roll(X.META), open = id => M.isOpen(X.META, id), clears = () => acc().x.clears, stOpen = () => { let n = 1; for (let i = 1; i < 3; i++) if (X.stageOpen(i)) n = i + 1; return n; };
  /* 저장한 판: 날 · 주가 지난 판은 버림 */
  const KEY = id => 'lb5_run_' + id; MU.key = G => G && G.mode ? KEY(G.mode.id) : 'lb5_run';
  function saved(id) { try { const s = localStorage.getItem(KEY(id)); if (!s) return null; const j = JSON.parse(s), A = acc(); if (!j.mode || (id === 'daily' && j.mode.day !== A.day) || (id === 'rush' && j.mode.week !== A.week) || (id === 'tower' && j.mode.fl !== floorN(A))) { localStorage.removeItem(KEY(id)); return null; } return j; } catch (e) { return null; } }
  const floorN = A => Math.min(M.TOWN, (A.tfl || 0) + 1);   /* 지금 도전할 층 */
  function start(id) { const A = acc(); try { localStorage.removeItem(KEY(id)); } catch (e) { } const o = { meta: X.META.nodes, open: stOpen(), day: A.day, week: A.week, tries: A.dtry || 0 }; if (id === 'daily') { A.dtry = (A.dtry || 0) + 1; } if (id === 'map') { o.map = Math.min(MAP.best(A) + 1, X.S.mapN || 99); o.tries = A.mtry = (A.mtry || 0) + 1; } if (id === 'tower') { const n = floorN(A); o.floor = n; o.tries = A.ttry || 0; o.bless = M.floor(n, o.tries).bl[X.S.mdBl || 0]; A.ttry = (A.ttry || 0) + 1; X.S.mdBl = null; } X.save(); const s = new URLSearchParams(location.search).get('seed'); if (s) o.seed = +s; const g = M.start(id, o), b0 = id === 'endless' ? A.ebest : id === 'rush' ? A.rbest : null; if (b0 != null) g.mode.b0 = b0; X.enter(g); X.S.mdIn = X.S.t; }
  const go = id => { if (saved(id)) X.resume(KEY(id)); else start(id); };
  MU.ready = () => MU.OLD ? 0 : M.ready(X.META) + (open('daily') && !acc().dwin ? 1 : 0);
  MU.openHub = () => { const S = X.S; S.screen = 'mode'; S.mdTab = S.mdTab || 'play'; S.mdSel = null; S.mdT0 = S.t; MU.preload(); if (open('endless')) ['ar_storm_meadow', 'side_storm_meadow_L', 'side_storm_meadow_R', 'prop_storm_meadow'].forEach(n => X.P.img('img/g/' + n + '.png')); };

  MU._enter = g => { X.enter(g); X.S.mdIn = X.S.t; };   /* 시험용 */
  MU.icon = ic; MU.NM = NM; MU.ids = IDS;
  MU.lobIc = (x, y, s) => ic('b_9', x, y, s);
  /* ───── 윗 탭 [도전 | 탐험](2026-12-28 오너 아이템 57): 하단 '도전' 하나로 들어와 여기서 나눔. 상자가 쌓이면 탐험 탭의 배낭이 들썩이고 빨간 수 · 가득 차면 상자 그림으로 바뀜 */
  const EX = () => window.EXPU && window.EXPU.on ? window.EXPU : null, TT = MU.TT = /[?&]exp=0/.test(location.search) ? 0 : 33;
  MU.topTabs = cur => { const e = EX(); if (!e) return; const { P, S } = X, c = P.ctx, w = (W - 12) / 2, h = 31, y = 28, eo2 = e.isOpen(), n = e.badge(), full = eo2 && e.full();
    [['mode', '도전', 'b_9', true, MU.ready()], ['exp', '탐험', full ? 'b_13' : 'c_1', eo2, n]].forEach(([k, l, i, on, nb], q) => { const x = 5 + q * (w + 2), sel = cur === k, key = 'top_' + k, L = S.lshake, sx = L && L.k === key && S.t - L.t0 < 0.32 ? Math.sin((S.t - L.t0) * 55) * 3 : 0, bob = !sel && nb && k === 'exp' ? Math.abs(Math.sin(S.t * 4)) * 2 : 0, tw = P.tw(l, 'big') * 0.7, gx = x + (w - 26 - tw) / 2 + sx;
      P.nine(sel ? 'ig5_tab_on' : 'ig5_tab', x, y + (sel ? 0 : 2), w, h - (sel ? 0 : 2)); ic(i, gx + 11, y + h / 2 + 1.5 - bob, 23, on ? 1 : 0.4); if (!on) X.icAt('lb4_ic_lock', gx + 11, y + h / 2 + 2, 13); X.midText(l, gx + 26, y + h / 2 + 2, sel ? '#ffffff' : on ? '#d5cfe2' : '#8f89a0', 0.7, 'l'); if (nb && !sel && on) dot(x + w - 11, y + 11, nb, k === 'exp');
      P.hit(x, y, w, h, () => { if (sel) return; if (!on) { X.lbNo(key); return; } X.snd('card'); if (k === 'exp') e.openScreen(); else { S.screen = 'mode'; S.mdSel = null; S.mdT0 = S.t; MU.preload(); } }, 3, '윗 탭 ' + l); }); };
  /* ───── 허브 */
  MU.draw = function () {
    const { P, S } = X, H = X.H(), META = X.META, A = acc(); if (S.mdTab == null) S.mdTab = 'play'; if (S.mdT0 == null) S.mdT0 = S.t;
    if (S.mdSel === 'map' && window.MAPU) { window.MAPU.pre(H, A, { saved: saved('map'), back: () => { S.mdSel = null; S.mdT0 = S.t; }, start: n => { S.mapN = n; start('map'); }, resume: () => go('map') }); return; }
    X.steel(0, H, true); X.strip('foot', 26); X.sign(W / 2, 5, 100);
    X.backB(() => { if (S.mdSel) { S.mdSel = null; S.mdT0 = S.t; } else S.screen = 'lobby'; }); X.signT(S.mdSel ? NM[S.mdSel] : '도전', W / 2, 5);
    // 재화 두 칸: 숫자는 날아온 보석이 닿을 때 굴림
    const sh = S.mdShow || (S.mdShow = { o: META.orig || 0, m: META.mark || 0 }), hold = (S.mdFly || []).some(f => S.t < f.t0 + f.d), step = (a, b) => Math.abs(b - a) < 1 ? b : a + (b - a) * 0.18; if (!hold) { sh.o = step(sh.o, META.orig || 0); sh.m = step(sh.m, META.mark || 0); }
    if (S.mdSel) { drawSel(S.mdSel, H, A); return; }
    MU.topTabs('mode'); const cy = 41 + TT; P.nine('ps_well', 8, 31 + TT, 60, 20); P.nine('ps_well', 70, 31 + TT, 42, 20); coin('orig', 18, cy, 12); coin('mark', 80, cy, 12); P.text(String(Math.round(sh.o)), 62, cy, '#d8f4ff', { a: 'r', vc: true }); P.text(String(Math.round(sh.m)), 106, cy, '#ffd9c4', { a: 'r', vc: true });
    const nr = M.ready(META); [['play', '도전', open('daily') && !A.dwin ? 1 : 0], ['mis', '임무 · 업적', nr]].forEach(([k, l, n], i) => { const w = i ? 86 : 60, x = i ? 180 - 2 : 116; P.btn(x, 31 + TT, w - (i ? 2 : 0), 20, l, { col: S.mdTab === k ? 'blue' : 'gray', fn: () => { S.mdTab = k; S.mdT0 = S.t; } }); if (n && S.mdTab !== k) dot(x + w - 6, 37 + TT, n); });
    if (S.mdTab === 'play') drawCards(H, A); else drawMis(H, A);
    drawFly();
  };
  function dot(x, y, n, red) { const P = X.P, b = Math.sin(X.S.t * 5) > 0.6 ? 0.5 : 0; P.nine(red ? 'lb4_chip_red' : 'lb4_chip_on', x - 9.5, y - 9 - b, 19, 19); X.pxText(String(Math.min(9, n || 1)), x, y + 0.5 - b, '#fff', 0.5); }   /* 로비 배지와 같은 판 */
  function drawCards(H, A) {
    const { P, S } = X, c = P.ctx, y0 = 57 + TT, gap = 6, ch = Math.min(158, Math.floor((H - y0 - 8 - gap * (IDS.length - 1)) / IDS.length)), bot = 38;
    IDS.forEach((id, i) => { const ap = eo((S.t - S.mdT0 - i * 0.06) / 0.22); if (ap <= 0) return; const x = 7, w = W - 14, y = y0 + i * (ch + gap), on = open(id), sv = on && saved(id), done = id === 'daily' ? A.dwin : id === 'rush' ? (A.rgot || 0) >= 9 : id === 'tower' ? (A.tfl || 0) >= M.TOWN : 0, key = 'md_' + id;
      c.save(); c.globalAlpha = ap; c.translate(0, (1 - ap) * 14); X.pressPop(key, x, y, w, ch, () => {
        P.nine('ps_card', x, y, w, ch); banner(id, x + 7, y + 7, w - 14, ch - 14 - bot + 6, on ? 1 : 0.3);
        const by = y + ch - bot - 1, ty = by + bot / 2 - 2; ic(IC[id], x + 25, ty, 30, on ? 1 : 0.45); if (!on) X.icAt('lb4_ic_lock', W / 2, y + (ch - bot) / 2 + 3, 22);
        if (done) ic('b_15', x + w - 26, y + 25, 32); else if (sv) ic('b_11', x + w - 26, y + 25, 0.01);
        X.midText(NM[id], x + 45, ty - 7, on ? '#f1edf8' : '#b8b3c4', 0.75, 'l');
        const d = !on ? M.OPEN[id][0] : sv ? id === 'map' ? '이어 하기 · 지도 ' + sv.mode.n : '이어 하기 · ' + sv.wave + '웨이브' : id === 'map' ? '지도 ' + (MAP.best(A) + 1) + ' · 길을 골라 보스까지' : id === 'daily' ? (A.dwin ? '완주! 새 도전까지 ' + hm(M.leftMs()) : '규칙 셋이 날마다 바뀌어요') : id === 'rush' ? (A.rwk ? '이번 주 ' + A.rwk + ' / 9마리' : window.PARU && window.PARU.on ? '보스의 기술을 받아치는 싸움' : '보스 아홉과 연달아 싸워요') : id === 'tower' ? (done ? '꼭대기까지 올랐어요' : floorN(A) + '층 · 층마다 규칙이 달라요') : A.ebest ? '최고 기록 ' + A.ebest + '웨이브' : window.AIDU && window.AIDU.on ? '폭풍 속, 지원군과 함께 버텨요' : '어디까지 버틸 수 있을까요';
        P.text(X.fitT(d, w - 62), x + 45, ty + 8, on ? sv ? '#a8f090' : '#dbd6e8' : '#ffd08a', { vc: true });
        if (on && !done) { if (id === 'map') { if (!A.dwin) reward(x + w - 12, ty - 7, M.dailyBonus(clears()), 1); } else if (id === 'daily') reward(x + w - 12, ty - 7, M.dailyBonus(clears()), 1); else if (id === 'rush') { let o = 0, k = 0; for (let n = (A.rgot || 0) + 1; n <= 9; n++) { o += M.RUSH_ORIG[n - 1]; k += M.RUSH_MARK[n] || 0; } reward(x + w - 12, ty - 7, o, k); } else if (id === 'tower') { const R = M.towRew(floorN(A)); reward(x + w - 12, ty - 7, R.orig, R.mark); } else { const nx = M.END_STEP.find(n => n > (A.ebest || 0)); if (nx) { const rw = reward(x + w - 12, ty - 7, 0, 2); P.text(nx + '웨이브', x + w - 14 - rw, ty - 7, '#dbd6e8', { a: 'r', vc: true }); } } }
      }); c.restore();
      X.lhit(key, x, y, w, ch, () => { if (!on) { X.lbNo(key); return; } S.mdSel = id; S.mdT0 = S.t; S.mdBl = null; }, NM[id]); });
  }
  /* ───── 상세 */
  const box = (x, y, w, h) => X.P.nine('ps_well', x, y, w, h);
  function drawSel(id, H, A) {
    const { P, S } = X, c = P.ctx, k = S.t - S.mdT0, bh = Math.min(150, Math.round(H * 0.225)), btnY = H - 42, x = 8, w = W - 16; let y = 34;
    P.nine('ps_card', x - 1, y, w + 2, bh); banner(id === 'tower' ? 'tower2' : id, x + 6, y + 7, w - 12, bh - 14, 1, id === 'tower' ? 0.3 : null); y += bh + 5;
    const ap = i => eo((k - 0.05 - i * 0.07) / 0.2), row = (i, f) => { const a = ap(i); if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate((1 - a) * 24, 0); f(); c.restore(); }, room = btnY - 6 - y;
    if (id === 'daily') { const md = M.daily(A.day, stOpen()), foot = 46 + TIPH, rh = Math.min(64, Math.floor((room - foot - 22) / 3) - 4);
      box(x, y, w, 20); P.text(D.STAGES[md.stage].name + ' · ' + M.DAILY_W + '웨이브', x + 10, y + 10, '#e6e0f0', { vc: true }); P.text('심판 5 · 10  보스 15', x + w - 10, y + 10, '#ffbe72', { a: 'r', vc: true }); y += 24;
      md.tw.forEach((t, i) => { const T = M.TW[t], yy = y + i * (rh + 4); row(i, () => { P.nine('ig5_slotbox', x, yy, w, rh); ic(T.ic, x + 24, yy + rh / 2, Math.min(40, rh - 6)); X.midText(T.name, x + 48, yy + rh / 2 - 8, T.good ? '#9fe88a' : '#ffc0b2', 0.75, 'l'); P.text(X.fitT(M.twText(t, md.fam), w - 58), x + 48, yy + rh / 2 + 8, '#d5cfe2', { vc: true }); }); });
      y = tips(y + 3 * (rh + 4), md.tw.includes('lock')); foots(y, btnY, [['첫 완주 보상', 0, () => A.dwin ? stamp(x + w - 18) : 0, A.dwin ? 0 : M.dailyBonus(clears()), A.dwin ? 0 : 1], [A.dbest ? '오늘 최고 ' + A.dbest + '웨이브' : '오늘 첫 도전', '새 도전까지 ' + hm(M.leftMs())]]);
    } else if (id === 'rush') { const foot = 24 + TIPH, ch = Math.floor((room - foot) / 3) - 3, cw = Math.floor((w - 8) / 3);
      for (let n = 1; n <= 9; n++) { const st = Math.floor((n - 1) / 3), t = (n - 1) % 3, xx = x + t * (cw + 4), yy = y + st * (ch + 3), got = n <= (A.rgot || 0), kk = ['boss', 'boss2', 'boss3'][t]; row(st + t * 0.5, () => { P.nine('ig5_slotbox', xx, yy, cw, ch); c.save(); c.beginPath(); c.rect(xx + 4, yy + 4, cw - 8, ch - 8 - 26); c.clip(); X.drawMon(D.monArt(st, kk, 10 * (t + 1)), xx + cw / 2, yy + ch - 32, S.t + n * 0.3, ch - 40, cw - 12, got); c.restore(); if (got) ic('b_15', xx + cw - 14, yy + 15, 20);
          P.text(X.fitT(D.bossName(st, 10 * (t + 1)), cw - 8), xx + cw / 2, yy + ch - 23, got ? '#8f8a9c' : '#efe9f8', { a: 'c', vc: true }); const mk = M.RUSH_MARK[n] || 0, rw = P.tw(String(M.RUSH_ORIG[n - 1])) + 13 + (mk ? P.tw(String(mk)) + 17 : 0); reward(xx + cw / 2 + rw / 2, yy + ch - 10, M.RUSH_ORIG[n - 1], mk, got); }); }
      y = tips(y + 3 * (ch + 3), 0, window.PARU && window.PARU.on); foots(y, btnY, [['이번 주 ' + (A.rwk || 0) + ' / 9마리', '새 토벌까지 ' + hm(M.leftMs(true))]]);
    } else if (id === 'tower') { const n = floorN(A), F = M.floor(n, A.ttry || 0), gate = M.towGate(n), R = M.towRew(n), all = (A.tfl || 0) >= M.TOWN;
      /* 층 · 장소 · 보스 → 이 층의 시련(고정) → 축복 셋 중 하나 고르기 → 첫 돌파 보상 */
      P.nine('ps_well', x, y, w, 26); if (gate) ic('e_1', x + 18, y + 13, 20); X.midText(n + '층', x + (gate ? 34 : 12), y + 13, gate ? '#ffbe72' : '#f1edf8', 0.8, 'l'); P.text(D.STAGES[F.stage].name, x + (gate ? 34 : 12) + 38, y + 13, '#dbd6e8', { vc: true }); P.text((gate ? '문지기 ' : '보스 ') + D.bossName(F.stage, 10 * (F.tier + 1)), x + w - 10, y + 13, '#ffc0b2', { a: 'r', vc: true }); y += 30;
      const bw = Math.floor((w - 8) / 3), nt = F.tr.length, free = btnY - 6 - y - 46 - 66 - 21 - nt * 31, LD = free >= 50 ? 50 : 0, ex = Math.max(0, free - LD), bhh = 66 + Math.min(18, Math.round(ex * 0.35)), th = 28 + Math.min(18, Math.floor((ex - (bhh - 66)) / nt));
      F.tr.forEach((t, i) => { const T = M.TW[t], yy = y + i * (th + 3); row(i, () => { P.nine('ig5_slotbox', x, yy, w, th); ic(T.ic, x + 20, yy + th / 2, Math.min(30, th - 5)); const nw = 84; P.text(X.fitT(T.name, nw), x + 40, yy + th / 2, '#ffc0b2', { vc: true }); P.text(X.fitT(M.twText(t, F.fam), w - 50 - 72), x + 112, yy + th / 2, '#d5cfe2', { vc: true }); }); }); y += nt * (th + 3) + 1;
      const pick = S.mdBl, bz = S.mdBz != null && S.t - S.mdBz < 0.35 ? Math.sin((S.t - S.mdBz) * 60) * 2.5 : 0; P.text(pick == null ? '축복 하나를 고르세요' : M.TW[F.bl[pick]].name + ' · ' + X.fitT(M.twText(F.bl[pick], F.fam), w - 24 - P.tw(M.TW[F.bl[pick]].name + ' · ')), W / 2, y + 7, pick == null ? '#ffbe72' : '#9fe88a', { a: 'c', vc: true }); y += 16;
      F.bl.forEach((t, i) => { const T = M.TW[t], xx = x + i * (bw + 4), on = pick === i; row(nt + i * 0.6, () => { c.save(); c.translate(bz, 0); if (pick != null && !on) c.globalAlpha *= 0.55; P.nine(on ? 'ps_card' : 'ig5_slotbox', xx, y, bw, bhh); const k2 = on && S.mdBlT != null ? S.t - S.mdBlT : 9; ic(T.ic, xx + bw / 2, y + bhh / 2 - 7, 34, 1, k2 < 0.2 ? 1 + 0.18 * Math.sin(k2 / 0.2 * Math.PI) : 1); P.text(X.fitT(T.name, bw - 12), xx + bw / 2, y + bhh - 13, on ? '#9fe88a' : '#e6e0f0', { a: 'c', vc: true }); c.restore(); });
        P.hit(xx, y, bw, bhh, () => { S.mdBl = i; S.mdBlT = S.t; X.snd('card'); }, 5, '축복 ' + T.name); }); y += bhh + 4;
      if (LD) { P.nine('ig5_slotbox', x, y, w, 46); const b0 = n - 1 - (n - 1) % 5; for (let i = 0; i < 5; i++) { const q = b0 + i + 1, cx = x + 28 + i * (w - 56) / 4, ok = q <= (A.tfl || 0), cur = q === n && !ok, b = cur ? Math.sin(S.t * 3) * 1.2 : 0; if (i) X.pip(ok || cur ? 13 : 6, cx - (w - 56) / 4 + 13, y + 16, (w - 56) / 4 - 26, 5); ic(ok ? 'b_15' : q % 5 ? 'e_0' : 'e_1', cx, y + 18 + b, cur ? 26 : 22, ok || cur ? 1 : 0.6); P.text(q + '층', cx, y + 37, cur ? '#ffbe72' : ok ? '#ffd0b8' : '#9a94a8', { a: 'c', vc: true }); } y += 50; }
      foots(y, btnY, [[all ? '모든 층을 올랐어요' : '첫 돌파 보상', '', null, all ? 0 : R.orig, all ? 0 : R.mark], [all ? '언제든 다시 오를 수 있어요' : A.ttry ? '이 층 도전 ' + A.ttry + '번' : '이 층은 처음', all ? '' : gate ? '문지기 층' : '문지기까지 ' + (5 - n % 5) + '층']]);
    } else { const best = A.ebest || 0; box(x, y, w, 20); P.text(M.V.endRoad ? '10웨이브마다 새 맵과 보스 · 심판 뒤에는 길목' : '10웨이브마다 새 맵과 보스가 나와요', x + 10, y + 10, '#e6e0f0', { vc: true }); y += 24;
      if (M.V.endTac) y = tips(y, 0, window.AIDU && window.AIDU.on ? 2 : 0); const gh = Math.min(190, room - 24 - 24 - 62 - (M.V.endTac ? TIPH : 0)); P.nine('ig5_slotbox', x, y, w, gh); X.midText('보스를 이기면 군세 하나를 골라요', W / 2, y + 14, '#ffbe72', 0.7); const ks = Object.keys(M.LG), cw = (w - 16) / 4, rh = (gh - 28) / 2;
      ks.forEach((q, i) => { const cx = x + 8 + cw * (i % 4 + 0.5), cy = y + 25 + rh * Math.floor(i / 4); row(i * 0.4, () => { const s = Math.min(48, rh - 16); ic(M.LG[q].ic, cx, cy + s / 2, s); P.text(M.LG[q].name.replace(' 군세', ''), cx, cy + s + 6, '#d5cfe2', { a: 'c', vc: true }); }); }); y += gh + 5;
      box(x, y, w, 52); P.text('새 기록마다', x + 10, y + 11, '#dbd6e8', { vc: true }); reward(x + w - 10, y + 11, 0, 2); M.END_STEP.forEach((n, i) => { const cx = x + 17 + i * (w - 34) / 9, ok = best >= n; if (ok) ic('b_15', cx, y + 28, 16); else X.pip(6, cx - 7, y + 25, 14, 7); P.text(String(n), cx, y + 42, ok ? '#ffd0b8' : '#9a94a8', { a: 'c', vc: true }); }); y += 57;
      foots(y, btnY, [['최고 기록 ' + best + '웨이브', '다음 목표 ' + (M.END_STEP.find(n => n > best) || '끝없이')]]); }
    const sv = saved(id), two = !!sv, nb = id === 'tower' && S.mdBl == null, nz = () => { S.mdBz = S.t; X.snd('thud'); }; if (two) { P.btn(x + 4, btnY, 82, 30, '새로 시작', { col: 'gray', fn: () => nb ? nz() : start(id), z: 5 }); P.btn(x + 92, btnY, w - 96, 30, '이어 하기 · ' + sv.wave + '웨이브', { col: 'green', fn: () => go(id), z: 5 }); } else P.btn(x + 34, btnY, w - 68, 30, nb ? '축복을 고르세요' : '출전', { col: nb ? 'gray' : 'green', fn: () => nb ? nz() : go(id), z: 5 });
  }
  /* 두 모드에만 있는 규칙 두 줄 */
  const TIPH = 34; function tips(y, lock, par) { const P = X.P, w = W - 16; box(8, y, w, TIPH - 3); if (par) { P.text(X.fitT(par === 2 ? '지원군: 적을 쓰러뜨려 나팔을 채우고 눌러서 불러요' : '받아치기: 고리가 겹치는 순간 화면을 눌러요', w - 20), 18, y + 9, '#ffe2a6', { vc: true }); P.text(X.fitT(par === 2 ? '적이 몰린 곳에 떨어져 그 전투를 함께 싸워요' : '보스의 기술이 끊기고, 비틀거리며 피해를 더 받아요', w - 20), 18, y + 22, '#e6e0f0', { vc: true }); return y + TIPH; } P.text(X.fitT('근접 · 원거리 · 한 명에게 몰면 전술이 켜져요', w - 20), 18, y + 9, '#9fe88a', { vc: true }); P.text(X.fitT(lock ? '오늘은 넛지를 쓸 수 없어요' : '넛지가 가득 찬 뒤에는 꽝마다 골드 ' + M.V.npGold, w - 20), 18, y + 22, '#e6e0f0', { vc: true }); return y + TIPH; }
  let stY = 0; const stamp = cx => ic('b_15', cx, stY + 10, 18);
  function foots(y, lim, L) { const P = X.P; for (const [a, b, f, o, k] of L) { if (y + 20 > lim) break; box(8, y, W - 16, 20); stY = y; P.text(a, 18, y + 10, '#dbd6e8', { vc: true }); if (b) P.text(b, W - 18, y + 10, '#dbd6e8', { a: 'r', vc: true }); if (f) f(); if (o || k) reward(W - 18, y + 10, o, k); y += 23; } }

  /* ───── 임무 · 업적 */
  function drawMis(H, A) {
    const { P, S } = X, c = P.ctx, x = 7, w = W - 14; let y = 56 + TT; const list = M.misOf(A), mh = 26;
    P.text('오늘의 임무', x + 4, y + 7, '#ffbe72', { vc: true }); P.text(hm(M.leftMs()) + ' 뒤 새 임무', x + w - 4, y + 7, '#d2cde0', { a: 'r', vc: true }); y += 15;
    P.nine('ig5_slotbox', x, y, w, mh * 3 + 6); list.forEach((m, i) => line('m' + i, m, x, y + 3 + i * mh, w, mh, () => M.takeMis(X.META, m.q))); y += mh * 3 + 11;
    if (!S.mdCat) S.mdCat = 'fight'; const tw = (w - 9) / 4; M.CATS.forEach(([k, l], i) => { const xx = x + i * (tw + 3), n = M.ACH.filter(a => a.cat === k && M.achOf(A, a).ok).length; P.btn(xx, y, tw, 21, l, { col: S.mdCat === k ? 'blue' : 'gray', fn: () => { S.mdCat = k; } }); if (n) dot(xx + tw - 6, y + 1, n); }); y += 25;
    const L = M.ACH.filter(a => a.cat === S.mdCat), ah = Math.min(58, Math.floor((H - y - 12) / Math.max(6, L.length))); P.nine('ig5_slotbox', x, y, w, ah * L.length + 6);
    L.forEach((a, i) => { const s = M.achOf(A, a); line(a.id, { ic: a.ic, title: a.name, name: a.d.replace('{n}', s.n), v: Math.min(s.v, s.n), n: s.n, orig: s.orig, mark: s.mark, got: s.max, ok: s.ok, g: s.g, gm: a.st.length }, x, y + 3 + i * ah, w, ah, () => M.takeAch(X.META, a.id)); });
  }
  function line(key, m, x, y, w, h, take) {
    const { P, S } = X, c = P.ctx, k = S.mdPop && S.mdPop.k === key ? S.t - S.mdPop.t0 : 9, z = k < 0.3 ? 1 + 0.22 * Math.sin(k / 0.3 * Math.PI) : 1, two = !!m.title, s = Math.min(30, h - 4), tx = x + 40, bw = 50, right = x + w - 7;
    if (y > 0 && !/^m0$/.test(key)) P.rect(x + 6, y, w - 12, 0.5, 'rgba(150,144,170,0.2)');
    ic(m.ic, x + 21, y + h / 2, s, m.got ? 0.5 : 1, z);
    const rw = m.ok ? bw + 4 : m.got ? 24 : 54, tw = right - rw - tx, cy = y + h / 2;
    const bar = yy => { const p = cl(m.v / m.n), bwid = tw - 4; X.pip(6, tx, yy, bwid, 6); if (p > 0.02) X.pip(m.ok ? 13 : 8, tx, yy, bwid * p, 6); };
    if (!m.got) bar(two ? cy + 11 : cy + 5); if (m.ok) { P.btn(right - bw, cy - 10, bw, 20, '받기', { col: 'green', z: 5, fn: () => { const r = take(); if (!r) return; X.save(); X.snd('coin'); S.mdPop = { k: key, t0: S.t }; fly(right - bw / 2, cy, r); } }); }
    if (m.got) ic('b_15', right - 10, cy, 20, 1, z);
    if (two) { P.text(m.title, tx, cy - 11, m.got ? '#9a94a8' : '#f1edf8', { vc: true }); if (m.gm > 1) P.text(Math.min(m.g + 1, m.gm) + '/' + m.gm, tx + P.tw(m.title) + 6, cy - 11, '#8f89a0', { vc: true }); P.text(X.fitT(m.name, tw), tx, cy + 1, '#b9b2ca', { vc: true }); }
    else P.text(X.fitT(m.name, tw), tx, cy - 4, m.got ? '#9a94a8' : '#e6e0f0', { vc: true });
    if (!m.ok && !m.got) { reward(right, two ? cy - 6 : cy - 5, m.orig, m.mark); P.text(m.v + '/' + m.n, right, two ? cy + 9 : cy + 7, '#8f89a0', { a: 'r', vc: true }); }
  }
  /* 받기: 보석과 인장이 위 칸으로 날아가고, 닿으면 숫자가 굴러 오름 */
  function fly(x, y, r) { const S = X.S, F = S.mdFly = (S.mdFly || []).filter(f => S.t < f.t0 + f.d); const n = Math.min(9, 3 + Math.floor((r.orig || 0) / 12)); for (let i = 0; i < n; i++) F.push({ k: 'orig', x, y, tx: 18, ty: 41 + TT, t0: S.t + i * 0.035, d: 0.5, a: (i * 2.4) % 6.28, r: 14 + (i % 3) * 5 }); for (let i = 0; i < (r.mark || 0); i++) F.push({ k: 'mark', x, y, tx: 80, ty: 41 + TT, t0: S.t + 0.12 + i * 0.09, d: 0.6, a: 4.2 + i, r: 20 }); }
  function drawFly() { const S = X.S, F = S.mdFly; if (!F || !F.length) return; for (const f of F) { const k = (S.t - f.t0) / f.d; if (k < 0) continue; if (k >= 1) { if (!f.hit) { f.hit = 1; X.snd('coin'); } continue; } const o = eo(k / 0.35), g = Math.pow(cl((k - 0.25) / 0.75), 2), bx = f.x + Math.cos(f.a) * f.r * o, by = f.y + Math.sin(f.a) * f.r * o; coin(f.k, bx + (f.tx - bx) * g, by + (f.ty - by) * g, f.k === 'mark' ? 15 : 12); } S.mdFly = F.filter(f => S.t < f.t0 + f.d + 0.05); }

  /* ───── 군세 고르기: 카드가 하나씩 들어온 뒤에만 눌림(코어 창과 같은 박자) */
  MU.legion = function (Mo) {
    const { P, S } = X, c = P.ctx, G = X.G(), p = G.pending[0], k = S.t - S.modalT; X.overlay(0.78 * cl(k / 0.2) || 0.001); if (!p) { S.modal = null; return; }
    c.save(); c.globalAlpha = cl(k / 0.18); X.midText('다가오는 군세', W / 2, 62, '#ffbe72', 1); P.text('다음 10웨이브의 적과 지금 받을 보상을 골라요', W / 2, 82, '#e6e0f0', { a: 'c', vc: true }); c.restore();
    const h = 66, end = 0.12 + (p.opts.length - 1) * 0.11 + 0.24; p.opts.forEach((q, i) => { const L = M.LG[q], cu = cl((k - 0.12 - i * 0.11) / 0.24), y = 98 + i * (h + 6), x = 12, w = W - 24; if (cu <= 0) return; if ((Mo.sn || 0) <= i) { Mo.sn = i + 1; X.snd('card'); }
      c.save(); c.globalAlpha = cl(cu * 2.5); c.translate((1 - eo(cu)) * 150, 0); P.nine('ps_card', x, y, w, h); ic(L.ic, x + 36, y + h / 2, 50); X.midText(L.name, x + 68, y + 17, '#f1edf8', 0.75, 'l'); P.text(X.fitT('적 ' + L.d, w - 80), x + 68, y + 34, '#ff9c8a', { vc: true }); P.text(X.fitT('보상 ' + L.rw, w - 80), x + 68, y + 49, '#9fe88a', { vc: true }); c.restore();
      if (k >= end) P.hit(x, y, w, h, () => { X.snd('thud'); S.modal = null; G.resolve(i); S.dirty = true; S.mdFlag = { k: L.ic, t0: S.t }; }, 6, L.name); });
  };
  /* ───── 길목: 심판을 이긴 뒤 셋 중 하나 — 위에 갈림길 그림, 카드가 하나씩 들어옴 */
  MU.road = function (Mo) {
    const { P, S } = X, c = P.ctx, G = X.G(), p = G.pending[0], k = S.t - S.modalT; X.overlay(0.78 * cl(k / 0.2) || 0.001); if (!p) { S.modal = null; return; }
    const x = 12, w = W - 24, by = 44, bh = 92, h = 56, y0 = by + bh + 34, end = 0.2 + (p.opts.length - 1) * 0.11 + 0.24, a = eo(k / 0.25);
    c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * -10); P.nine('ps_card', x, by, w, bh); banner('road', x + 7, by + 7, w - 14, bh - 14, 1, 0.55); X.midText('길목', W / 2, by + bh + 17, '#ffbe72', 1); c.restore();
    p.opts.forEach((q, i) => { const L = M.RD[q], cu = cl((k - 0.2 - i * 0.11) / 0.24), y = y0 + i * (h + 5); if (cu <= 0) return; if ((Mo.sn || 0) <= i) { Mo.sn = i + 1; X.snd('card'); }
      c.save(); c.globalAlpha = cl(cu * 2.5); c.translate((1 - eo(cu)) * 150, 0); P.nine('ps_card', x, y, w, h); ic(L.ic, x + 34, y + h / 2, 42); X.midText(L.name, x + 64, y + h / 2 - 9, '#f1edf8', 0.75, 'l'); let tx = x + 64; if (L.cost) { P.text(L.cost, tx, y + h / 2 + 10, '#ffc0b2', { vc: true }); tx += P.tw(L.cost) + 8; } P.text(X.fitT(L.rw, x + w - 10 - tx), tx, y + h / 2 + 10, '#9fe88a', { vc: true }); c.restore();
      if (k >= end) P.hit(x, y, w, h, () => { X.snd('thud'); S.modal = null; G.resolve(i); S.dirty = true; const r = G.lastRoad; S.mdRoad = { ic: L.ic, s: r.s, t0: S.t }; }, 6, L.name); });
  };
  /* 길목 결과: 고른 그림이 전장 가운데에 내려앉고 얻은 것이 아래에 뜬 뒤 사라짐 */
  function roadFx() { const { P, S } = X, f = S.mdRoad; if (!f) return; const k = S.t - f.t0; if (k > 1.3) { S.mdRoad = null; return; } const c = P.ctx, dn = eo(k / 0.18), out = cl((k - 1.0) / 0.3), y = X.FY() + 100; if (k >= 0.16 && !f.th) { f.th = 1; X.snd(f.s === '꽝' ? 'thud' : 'coin'); } c.save(); c.globalAlpha = dn * (1 - out); ic(f.ic, W / 2, y - (1 - dn) * 40 - out * 8, 54, null, k > 0.18 && k < 0.36 ? 1 + 0.1 * Math.sin((k - 0.18) / 0.18 * Math.PI) : 1); if (k > 0.18 && f.s) X.midText(f.s, W / 2, y + 38 - out * 8, f.s === '꽝' ? '#c9c4d6' : '#9fe88a', 0.9); c.restore(); }
  /* ───── 전장: 지금 규칙 그림(왼쪽 세로 줄) · 누르면 설명 */
  const mapRules = md => { const L = md.tw.filter(t => M.TW[t] && t !== 'boss').map(t => ({ ic: M.TW[t].ic, n: M.TW[t].name, d: M.TW[t].d })); if (md.lend) L.push({ cg: md.lend, ic: '', n: D.CORE[md.lend].name + ' (빌림)', d: D.CORE[md.lend].d, good: 1 }); return L; }, ric = (r, x, y, s, a, z) => { if (!r.cg) return ic(r.ic, x, y, s, a, z); const i = X.P.img('img/i/cg_' + r.cg + '.png'), q = s * 0.86 * (z || 1); if (i) X.P.ctx.drawImage(i, x - q / 2, y - q / 2, q, q); };   /* 도전 지도: 이 칸의 전투 방식 + 빌린 코어 */
  const HUDX = 13, HS = 19;
  const rules = md => md.id === 'map' ? mapRules(md) : md.tw ? md.tw.map(t => ({ ic: M.TW[t].ic, n: M.TW[t].name, d: M.twText(t, md.fam), good: M.TW[t].good })) : md.lg ? [{ ic: M.LG[md.lg].ic, n: M.LG[md.lg].name, d: M.LG[md.lg].d }] : [];
  MU.hud = function () {
    const { P, S } = X, c = P.ctx, G = X.G(), md = G && G.mode; if (!md && !(G && M.CAMP)) return; if (md && !S.modal) roadFx(); const R = md ? rules(md) : [], tc = M.tac(G), tk = tc && tc.k; if (S.mdTac !== tk) { if (tk && S.mdTac !== undefined) X.snd('card'); S.mdTac = tk; S.mdTacT = S.t; } if (!R.length && !tk) return; const n0 = R.length; if (tk) R.push({ ic: M.TAC[tk].ic, n: M.TAC[tk].name, d: M.tacText(tk), good: 1, tac: 1 }); const y0 = X.FY() + 50 + (Object.values(G.factions()).filter(f => f.n).length > 3 ? 13 : 0), fl = S.mdFlag && S.t - S.mdFlag.t0 < 0.95 ? S.t - S.mdFlag.t0 : null, kin = S.mdIn != null && md && md.tw ? S.t - S.mdIn : 9;
    R.forEach((r, i) => { const y = y0 + i * (HS + 5); let cx = HUDX, cy = y, s = HS; if (r.tac) { const q = S.t - S.mdTacT; ic(r.ic, cx, cy, s, cl(q / 0.12), 1 + 0.7 * (1 - eo(q / 0.28))); return; } const k = fl != null ? fl : kin < 1.7 ? kin - 0.3 - i * 0.16 : 9; if (k < 0) return;   /* 처음에는 가운데에 크게 내려앉은 뒤 제자리로 */
      if (k < 0.95) { const dn = eo(k / 0.18), mv = eo((k - 0.55) / 0.4), bx = W / 2 + (i - (n0 - 1) / 2) * (n0 > 3 ? 58 : 62), by = X.FY() + 96; cx = bx + (HUDX - bx) * mv; cy = by - (1 - dn) * 40 + (y - by) * mv; s = 54 + (HS - 54) * mv; if (k >= 0.16 && !(S.mdTh || {})[i + ':' + (fl != null ? S.mdFlag.t0 : S.mdIn)]) { (S.mdTh = S.mdTh || {})[i + ':' + (fl != null ? S.mdFlag.t0 : S.mdIn)] = 1; X.snd('thud'); } }
      ric(r, cx, cy, s); });
    if (S.modal) return; P.hit(0, y0 - 13, 28, R.length * (HS + 5) + 4, () => { S.mdTip = S.tipWas === 'md' ? null : S.t; }, 4, '지금 규칙');
    if (S.mdTip != null && S.t - S.mdTip >= 3) S.mdTip = null; if (S.mdTip != null) { S.toast = null; S.banner = null; const h = 10 + R.length * 25, w = Math.min(196, 24 + Math.max(...R.map(r => Math.max(P.tw(r.n), P.tw(r.d))))), x = 27, y = y0 - 14; P.nine('ig5_slotbox', x, y, w, h); R.forEach((r, i) => { P.text(r.n, x + 10, y + 11 + i * 25, r.good ? '#9fe88a' : '#ffc0b2', { vc: true }); P.text(X.fitT(r.d, w - 18), x + 10, y + 22 + i * 25, '#e6e0f0', { vc: true }); }); }
  };
  /* ───── 내 기록(무한 원정 · 보스 토벌, 2026-12-29): 기록을 넘을 수 있는 웨이브가 오면 웨이브 판 옆에 흐린 인장이 숨 쉬고, 이기면 보상 창이 닫힌 뒤 크게 찍혀 판이 끝날 때까지 남는다. 글자 없음 · 끄기 ?rec=0 */
  const RECON = !/[?&]rec=0/.test(location.search);
  MU.recMark = (cx, y) => { const { S } = X, G = X.G(), md = G && G.mode; if (!RECON || !md || !md.b0 || G.wave <= md.b0) return; const over = G.wave > md.b0 + 1 || G.phase === 'win'; if (!over) { ic('b_15', cx, y, 17, 0.3 + 0.16 * Math.sin(S.t * 3.2)); return; }
    if (!md.rk) { if (S.modal || G.phase !== 'prep') return ic('b_15', cx, y, 17, 0.4); md.rk = 1; S.mdRk = S.t; } const k = S.mdRk == null ? 9 : S.t - S.mdRk - 0.25; if (k < 0) return ic('b_15', cx, y, 17, 0.4); const a = cl(k / 0.07), z = k < 0.13 ? 2.6 - 1.6 * eo(k / 0.13) : k < 0.3 ? 1 + 0.14 * Math.sin((k - 0.13) / 0.17 * Math.PI) : 1; if (k >= 0.1 && S.mdRkS !== S.mdRk) { S.mdRkS = S.mdRk; X.snd('thud'); S.shake = S.t + 0.18; } ic('b_15', cx, y, 19, a, z); };
  /* ───── 결과: 완주와 실패 모두 */
  MU.waveWin = (G, w) => { const r = M.onWave(X.META, G, w); if (r && G.reward) G.reward.md = r; X.save(); };
  MU.end = (G, win) => { const A0 = acc(), b0 = A0.ebest || 0; if (win) MU.waveWin(G, G.waves); M.onEnd(X.META, G, win); X.save(); try { localStorage.removeItem(MU.key(G)); } catch (e) { } };
  MU.campEnd = (G, win) => { M.onEnd(X.META, G, win); };
  MU.result = function (Mo) {
    const { P, S } = X, c = P.ctx, H = X.H(), G = X.G(), md = G.mode, id = md.id, R = G.result, A = acc(), k = S.t - Mo.t0, w = 226, x = (W - w) / 2, bh = 86, got = R.win ? G.waves : Math.max(0, G.wave - 1), nr = M.ready(X.META), rh = window.RES5 ? window.RES5.h(R) : 0, h = bh + 116 + rh, y = Math.max(50, Math.min(X.BOT() - 14 - h - 36, Math.round((H - h - 40) * (H < 530 ? 0.25 : 0.4)))); X.overlay(0.74 * cl(k / 0.2) || 0.001);
    const a = eo(k / 0.25); c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 12); P.nine('ps_card', x, y, w, h); banner(id, x + 7, y + 7, w - 14, bh - 7, R.win || id === 'endless' ? 1 : 0.6);
    const mp = id === 'map', best = mp ? MAP.best(A) : id === 'daily' ? A.dbest || 0 : id === 'rush' ? A.rbest || 0 : id === 'tower' ? A.tfl || 0 : A.ebest || 0, rec = mp ? !!md.first : id === 'tower' ? !!md.eo : md.b0 != null ? got > md.b0 : got > 0 && got >= best, sk = k - 0.45; if (R.win && sk > 0) { const z = sk < 0.14 ? 2.2 - 1.2 * eo(sk / 0.14) : 1; if (sk > 0.1 && !Mo.st) { Mo.st = 1; X.snd('thud'); S.shake = S.t + 0.18; } ic('b_15', x + w - 34, y + 36, 46, cl(sk / 0.08), z); }
    X.midText(R.win ? (mp ? '지도 ' + md.n + ' 완주!' : id === 'rush' ? '토벌 완료' : id === 'tower' ? md.fl + '층 돌파!' : '완주!') : id === 'endless' ? '원정 끝' : '성문이 뚫렸어요', W / 2, y + bh + 17, R.win ? '#ffe08a' : id === 'endless' ? '#cdb6ec' : '#ffc0b2', 1);
    P.text(mp ? R.win ? rec ? '지도 ' + (md.n + 1) + '이 열렸어요' : '모은 재화를 모두 받았어요' : md.done.length ? '여기까지 모은 재화의 절반을 받아요' : '다음에는 더 멀리 갈 수 있어요' : id === 'tower' ? md.fl + '층 · ' + (R.win ? (rec ? '처음 넘은 층' : '다시 넘음') : got + '웨이브까지') + ' · 최고 ' + best + '층' : NM[id] + ' · ' + (id === 'rush' ? '보스 ' + got + ' / 9' + (G.stat && G.stat.par ? ' · 받아침 ' + G.stat.par : '') : got + '웨이브') + (rec ? ' · 최고 기록' : ' · 최고 ' + best), W / 2, y + bh + 38, '#e6e0f0', { a: 'c', vc: true });
    const O = (R.orig || 0) + (md.eo || 0), q = cl((k - 0.35) / 0.5), yy = y + bh + 52; box(x + 14, yy, w - 28, 24); P.text('얻은 보상', x + 24, yy + 12, '#dbd6e8', { vc: true }); if (O || md.ek) reward(x + w - 24, yy + 12, Math.round(O * eo(q)), Math.round((md.ek || 0) * q)); else P.text('없음', x + w - 24, yy + 12, '#9a94a8', { a: 'r', vc: true });
    if (rh) window.RES5.draw(R, x + 14, yy + 28, w - 28, k - 0.7);
    if (nr) P.text('받을 수 있는 임무 · 업적 ' + nr + '개', W / 2, y + h - 21, '#9fe88a', { a: 'c', vc: true }); c.restore();
    if (k > 0.8) { const by = y + h + 8, lv = s => { X.leave(); S.mdTab = nr && s !== 'again' ? 'mis' : 'play'; S.mdSel = nr ? null : id; S.mdT0 = S.t; }; P.btn(x, by, 109, 28, id === 'tower' && R.win ? '다음 층' : mp && R.win ? '다음 지도' : '다시 도전', { col: 'blue', z: 5, fn: () => { lv('again'); if (id === 'tower') { S.mdSel = 'tower'; S.mdBl = null; } else if (mp) { S.mapN = md.n + (R.win ? 1 : 0); S.mdSel = 'map'; } else start(id); } }); P.btn(x + 117, by, 109, 28, nr ? '보상 받기' : '확인', { col: 'green', z: 5, fn: () => lv() }); }
  };
})();
