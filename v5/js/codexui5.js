/* 도감 네 쪽(2026-12-26 밤 발전 작업 '모으는 재미'): 유닛(js/ui5.js drawCodex) · 몬스터 27종 · 아이템 · 코어. 여기는 뒤 세 쪽 + 기록.
   기록 = META.cx { m: { forest_boss: 잡은 수 }, i: { 아이템: 산 수 }, c: { 코어: 고른 수 }, nw: { 'm:forest_boss': 1 = 아직 안 눌러 본 새 기록 } }
   별 = 보스 1 · 5 · 20번 / 일반 10 · 100 · 500마리. 끄기 = ?codex=old(유닛 도감만) */
(function () {
  const D = window.D5, Z = window.CODEX5G; if (!D || !Z || /[?&]codex=old/.test(location.search)) return; let B = null; const W = 270, L = '#a9a4b8', TX = '#e6dcc6';
  const TH = [['forest', '열린 숲', 0], ['cave', '깊은 동굴', 1], ['waste', '메마른 황야', 2]], BK = ['mid', 'boss', 'boss2', 'boss3'], MK = ['grunt', 'fast', 'brute', 'shoot', 'shield'], WV = { mid: '심판', boss: '10', boss2: '20', boss3: '30' }, BST = [1, 5, 20], MST = [10, 100, 500];
  const NM = { forest: ['가면 도끼병', '가시 늑대', '통나무 거인', '도토리꾼', '나무방패병'], cave: ['해골 병사', '동굴 박쥐', '수정 골렘', '버섯 주술사', '철벽 기사'], waste: ['삼지창 임프', '불씨 승냥이', '뿔 투사', '불꽃 술사', '칼날 방패병'] };
  const ROLE = { grunt: ['기본', '가장 흔한 적 · 앞에서부터 차례로 싸움'], fast: ['빠름', '생명력은 낮지만 공격이 빠르고 떼로 나옴'], brute: ['묵직', '생명력이 높고 우리 유닛을 뒤로 밀쳐 냄'], shoot: ['던지기', '멀찍이 멈춰 서서 던짐'], shield: ['방패', '받는 피해 30% 줄임'] };
  const WAY = { grunt: '앞줄이 버티는 동안 뒤에서 때리기', fast: '지뢰 · 번지는 피해로 한꺼번에', brute: '한 방이 센 원거리로 먼저 깎기', shoot: '사거리 긴 유닛 · 나무탑 위의 유닛', shield: '지뢰처럼 한 번에 큰 피해' };
  const ABIL = { cave: '맞은 아군은 2초 동안 공격이 느려짐', waste: '맞은 아군은 3초 동안 화상' }, MIDD = { forest: '낫을 넓게 휩쓰는 심판관', cave: '등불에 갇힌 유령이 팔을 뻗음', waste: '쇠추 접시를 기울여 내리찍음' };
  const ST = { stn: '기절', bld: '출혈', brn: '화상', psn: '중독', root: '묶음', fear: '겁먹음' };
  function skD(s) { const n = s.st ? ' · ' + ST[s.st[0]] : '', who = s.tgt === 'back' ? '뒤쪽 아군 ' : '';
    if (s.shape === 'cone') return '앞쪽을 넓게 침' + n; if (s.shape === 'line') return who + '한 줄을 후려침' + n; if (s.shape === 'near') return '둘레의 아군 모두 피해' + n; if (s.shape === 'rush') return '곧장 달려들어 밀쳐 냄' + n;
    if (s.shape === 'circle') return who + '발밑 ' + (s.n3 || 1) + '곳을 터뜨림' + n; if (s.shape === 'revive') return '쓰러진 적 ' + s.n2 + '마리를 되살림';
    if (s.shape === 'summon') return s.guard ? '기둥 ' + s.n2 + '개 · 서 있는 동안 피해 −' + Math.round(s.guard * 100) + '%' : s.share ? '덩이 ' + s.n2 + '개 · 때리면 본체도 다침' : '부하 ' + s.n2 + '마리를 부름';
    if (s.shape === 'buff') return s.refl ? (s.rngMax ? '가까이서' : '멀리서') + ' 때린 피해를 되돌려 줌' : s.redX ? '받는 피해 −' + Math.round((1 - s.redX) * 100) + '%' + (s.t < 90 ? ' (' + s.t + '초)' : '') : s.asX ? '끝까지 공격 ' + Math.round((s.asX - 1) * 100) + '% 빨라짐' : ''; return ''; }
  const items = () => Object.keys(D.ITEM), cores = () => (D.DICE_CORE_POOL || []).filter(k => D.CORE[k]);
  const rec = () => { const M = B.META(), c = M.cx || (M.cx = {}); for (const k of ['m', 'i', 'c', 'nw']) if (!c[k]) c[k] = {}; return c; };
  const U = window.CXU = { TOTAL: 27, NM, skD, dirty: 0,
    bind(o) { B = o; const c = rec(), M = B.META(); if (!c.v) { c.v = 1; for (const [t, , s] of TH) { const p = (M.prog || {})[D.STAGES[s].id] || 0; for (let i = 0; i < p && i < 3; i++) c.m[t + '_' + BK[i + 1]] = Math.max(1, c.m[t + '_' + BK[i + 1]] || 0); if (p) { c.m[t + '_mid'] = 1; for (const k of MK) c.m[t + '_' + k] = 10; } } } },   /* 옛 계정: 깬 난이도만큼은 이미 만난 적으로 */
    n: { m: () => Object.keys(rec().m).length, i: () => items().filter(k => rec().i[k]).length, c: () => cores().filter(k => rec().c[k]).length },
    stars: () => { const m = rec().m; let s = 0; for (const [t] of TH) for (const k of BK) s += BST.filter(v => (m[t + '_' + k] || 0) >= v).length; return s; },
    fresh: () => Object.keys(rec().nw).length,
    add(p, k) { const c = rec(); if (!c[p][k]) c.nw[p + ':' + k] = 1; c[p][k] = (c[p][k] || 0) + 1; U.dirty = 1; },
    /* 게임 이벤트에서: 처치 · 구입 · 코어 고름. 저장은 전투가 끝난 뒤 한 번 */
    ev(e) { const G = B.G(); if (!G) return; if (e.t === 'mdie') { const m = G.mons.find(x => x.id === e.m) || (G.gone || []).find(x => x.id === e.m), a = m && String(m.mid ? D.judgeArt(G.stage) : m.art || ''); if (a && a.indexOf('v8m_') === 0 && Z[a.slice(4)]) U.add('m', a.slice(4)); } else if (e.t === 'item' && D.ITEM[e.k]) U.add('i', e.k); },
    core(G) { const N = G.cores.length; if (G._cxn == null) { G._cxn = N; return; } if (N > G._cxn) for (const k of G.cores.slice(G._cxn)) if (D.CORE[k]) U.add('c', k); G._cxn = N; },
    flush() { if (U.dirty && B.G() && B.G().phase !== 'battle') { U.dirty = 0; B.save(); } } };
  /* 쪽 단추 줄: 긴 홈 하나에 네 자리(계열 줄과 같은 모양) */
  const PG = [['u', '유닛'], ['m', '몬스터'], ['i', '아이템'], ['c', '코어']];
  U.tabs = tx => { const { P, S } = B, cur = S.cxPg || 'u', w = (W - 8) / 4, nw = rec().nw; PG.forEach(([k, l], i) => { const x = 4 + i * w, on = k === cur; P.nine('ig5_slotbox', x, 33, w, 21); if (on) { P.nine('ps_well', x, 34, w, 19); P.nine('ps_sel', x, 34, w, 19); } tx(l, x + w / 2, 34, 19, on ? '#fff' : L, { a: 'c' }); if (Object.keys(nw).some(q => q[0] === k)) B.pip(B.PIP.exp, x + w - 11, 40, 5, 7); P.hit(x, 33, w, 21, () => { S.cxPg = k; S.cxSel = null; }, 1, '도감 쪽 ' + l); }); };
  const sil = (k, cx, foot, hm, wm) => { const im = B.P.img('img/cx/sil.webp'), z = Z[k]; if (!im || !z) return; const s = Math.min(hm / z[5], wm / z[4]), w = z[4] * s, h = z[5] * s, c = B.P.ctx, sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.drawImage(im, z[0], z[1], z[2], z[3], cx - w / 2, foot - h, w, h); c.imageSmoothingEnabled = sm; };
  const mon = (k, cx, foot, hm, wm, t) => { const z = Z[k], a = window.CH8.mon['v8m_' + k]; if (!a || !z) return; const s = Math.min(hm / z[5], wm / z[4]); const c = B.P.ctx; c.save(); c.beginPath(); c.rect(cx - wm / 2 - 3, foot - hm - 6, wm + 6, hm + 10); c.clip(); B.monFit('v8m_' + k, cx, foot, t, (a.bh || a.h) * s, 999); c.restore(); };
  const starN = (n, V) => V.filter(v => n >= v).length, info = k => { const i = k.lastIndexOf('_'), t = k.slice(0, i), r = k.slice(i + 1), ti = TH.findIndex(a => a[0] === t), b = BK.indexOf(r); return { t, r, ti, b, boss: b >= 0, name: b === 0 ? window.MON9.names[t][3] : b > 0 ? window.MON9.names[t][b - 1] : NM[t][MK.indexOf(r)] }; };
  const isNew = (p, k) => rec().nw[p + ':' + k], see = (p, k) => { const c = rec(); if (c.nw[p + ':' + k]) { delete c.nw[p + ':' + k]; B.save(); } B.S.cxSel = p + ':' + k; };
  const newPip = (x, y) => B.pip(B.PIP.exp, x, y, 5, 7);
  U.draw = () => { const { P, S } = B, H = B.H(), pg = S.cxPg, T = [], tx = (...a) => T.push(a), sel = S.cxSel && S.cxSel[0] === pg && S.cxSel[1] === ':' ? S.cxSel.slice(2) : null, C = rec(), dH = 143, y0 = H - dH + 1;
    B.steel(0, H); const lab = { m: '만난 적', i: '써 본 것', c: '고른 것' }[pg], cs = U.n[pg]() + '/' + (pg === 'm' ? 27 : pg === 'i' ? items().length : cores().length); { const w = P.tw(lab + ' ' + cs) + 14; P.nine('ig5_slotbox', 5, 6, w, 17); tx(lab, 12, 6, 17, L); tx(cs, 12 + P.tw(lab + ' '), 6, 17, '#fff'); } U.tabs(tx);
    if (pg === 'm') gridM(tx, C, y0, sel); else gridI(tx, C, y0, sel, pg);
    if (H - y0 > 130 && !sel) B.steel(y0 + 84, H - y0 - 84, true); B.strip('lip', y0); B.headG('도감', 84);
    if (!sel) { P.nine('ig5_slotbox', 8, y0 + 14, W - 16, 42); tx({ m: '적을 누르면 정보가 나와요', i: '아이템을 누르면 정보가 나와요', c: '코어를 누르면 정보가 나와요' }[pg], W / 2, y0 + 20, 15, '#fff', { a: 'c' }); tx({ m: '쓰러뜨리면 기록되고, 많이 잡을수록 별이 늘어나요', i: '상점에서 한 번 사면 기록됩니다', c: '굴리다 보면 나오는 3장 중에서 고르면 기록됩니다' }[pg], W / 2, y0 + 35, 15, L, { a: 'c' }); }
    else if (pg === 'm') infoM(tx, C, y0 + 9, sel, H); else infoI(tx, C, y0 + 9, sel, pg, H);
    for (const a of T) B.rowT(...a); };
  function gridM(tx, C, y0, sel) { const { P, S } = B, th = S.cxTh || 'forest', tw = (W - 12) / 3; P.nine('ig5_slotbox', 4, 55, W - 8, 23);
    TH.forEach(([t, l], i) => { const x = 6 + i * tw, on = t === th, n = [...BK, ...MK].filter(k => C.m[t + '_' + k]).length, s = n + '/9', w1 = P.tw(l), w2 = P.tw(s), x0 = x + (tw - w1 - w2 - 4) / 2; if (on) { P.nine('ps_well', x, 56, tw, 21); P.nine('ps_sel', x, 56, tw, 21); } tx(l, x0, 56, 21, on ? '#fff' : L); tx(s, x0 + w1 + 4, 56, 21, on ? '#ffd76a' : L); P.hit(x, 55, tw, 23, () => { S.cxTh = t; S.cxSel = null; }, 1, '도감 ' + l); });
    const gy = 80, gh = y0 - 3 - gy, two = gh > 320, h1 = Math.round(gh * (two ? 0.67 : 0.58)), h2 = gh - h1 - 2;   /* 긴 화면 = 보스 2 × 2(세로 빈자리를 줄임) */
    [[BK, gy, h1, BST], [MK, gy + h1 + 2, h2, MST]].forEach(([K, y, h, V], q) => { P.nine('ps_well', 4, y, W - 8, h); const col = q === 0 && two ? 2 : K.length, cw = (W - 12) / col, y1 = y; if (col === 2) { h /= 2; P.rect(10, y + h - 0.5, W - 20, 1, 'rgba(20,8,20,0.45)'); } K.forEach((r, i) => { y = y1 + Math.floor(i / col) * h; const k = th + '_' + r, x = 6 + i % col * cw, n = C.m[k] || 0, cx = x + cw / 2, boss = q === 0, top = boss ? 15 : 4, bot = 25, foot = y + h - bot - 1, hm = h - top - bot - 6;
      if (i % col) P.rect(x - 0.5, y + 6, 1, h - 12, 'rgba(20,8,20,0.45)'); if (sel === k) P.nine('ps_sel', x, y, cw, h); if (boss) tx(r === 'mid' ? '심판' : WV[r] + '웨이브', cx, y + 4, 11, TX, { a: 'c' });
      const wm = (cw - 7) * (k === 'cave_fast' ? 0.78 : 1), hx = boss ? hm : Math.min(hm, 62 * (Z[k][5] / 98)); if (n) mon(k, cx, foot, hx, wm, S.t + i * 0.37); else sil(k, cx, foot, hx, wm);
      const nm = n ? info(k).name : '?'; tx(nm, cx, y + h - 24, 11, n ? '#fff' : L, { a: 'c' }); P.stars(cx - 8.25, y + h - 11.5, starN(n, V), 3, 0.7); if (isNew('m', k)) newPip(x + cw - 9, y + (boss ? 6 : 5)); P.hit(x, y, cw, h, () => see('m', k), 1, '도감칸 ' + k); }); }); }
  function gridI(tx, C, y0, sel, p) { const { P, S } = B, K = p === 'i' ? items() : cores(), col = p === 'i' ? 6 : 5, rows = Math.ceil(K.length / col), gy = 56, gh = y0 - 3 - gy, rh = Math.min(78, gh / rows), cw = (W - 12) / col, y1 = gy + (gh - rh * rows) / 2;
    P.nine('ps_well', 4, y1, W - 8, rh * rows); K.forEach((k, i) => { const x = 6 + i % col * cw, y = y1 + Math.floor(i / col) * rh, n = C[p][k], sz = Math.min(cw - 10, rh - 10, 38); if (i % col) P.rect(x - 0.5, y + 6, 1, rh - 12, 'rgba(20,8,20,0.45)'); if (i >= col && !(i % col)) P.rect(10, y - 0.5, W - 20, 1, 'rgba(20,8,20,0.45)');
      if (sel === k) P.nine('ps_sel', x, y, cw, rh); if (n) B.pic((p === 'c' ? 'c_' : '') + k, x + cw / 2, y + rh / 2, sz); else tx('?', x + cw / 2, y, rh, '#8a6a7c', { a: 'c', f: 'big' }); if (isNew(p, k)) newPip(x + cw - 9, y + 5); P.hit(x, y, cw, rh, () => see(p, k), 1, '도감칸 ' + k); }); }
  const head = (tx, y, tag, col) => { const { P } = B; P.nine('ig5_slotbox', 6, y, 54, 15); tx(tag, 33, y, 15, col || TX, { a: 'c' }); P.nine('ps_well', 6, y + 17, 54, 53); };
  function rows(tx, R, y, H) { const { P } = B, rh = Math.max(14, Math.min(18, Math.floor((H - 8 - y) / 4))); B.rowBox(6, y, W - 12, R.length, rh); R.forEach(([a, b, col], i) => { const yy = y + 2 + i * rh, x2 = 14 + P.tw(a) + 7; tx(a, 14, yy, rh, col || L); tx(B.fitT(b, W - 14 - x2), x2, yy, rh, TX); }); }
  function infoM(tx, C, y, k, H) { const { P, S } = B, I = info(k), n = C.m[k] || 0, V = I.boss ? BST : MST, s = starN(n, V), rx = 64, rw = W - 6 - rx; head(tx, y, I.boss ? (I.b ? '보스' : '심판') : ROLE[I.r][0], I.boss ? '#ff9a8a' : TX);
    if (n) mon(k, 33, y + 66, 44, 46, S.t); else sil(k, 33, y + 66, 44, 46);
    P.nine('ig5_slotbox', rx, y, rw, n ? 48 : 70); tx(n ? I.name : '아직 못 만난 적', rx + 8, y + 5, 18, n ? '#fff' : L); P.stars(rx + 8, y + 28, s, 3, 1.2); const where = TH[I.ti][1] + (I.b === 0 ? ' 심판 웨이브' : I.boss ? ' ' + WV[I.r] + '웨이브' : '');
    if (!n) { tx(where + '에서 쓰러뜨리면 기록돼요', rx + 8, y + 46, 14, TX); return; }
    tx(s < 3 ? '별 ' + (s + 1) + '개까지 ' + (V[s] - n) + (I.boss ? '번' : '마리') : '별을 모두 모음', rx + 44, y + 24, 17, s < 3 ? L : '#ffd76a'); P.nine('ig5_slotbox', rx, y + 51, rw, 19); tx('잡은 수 ' + n, rx + 8, y + 51, 19, '#fff'); tx(where, W - 14, y + 51, 19, L, { a: 'r' });
    const R = []; if (I.b > 0) { const Q = D.BOSS_V2[I.ti + ':' + WV[I.r]] || []; for (const q of Q) R.push([q.n, skD(q), '#ffb39a']); } else if (I.b === 0) R.push(['모습', MIDD[I.t]], ['나오는 때', '5 · 15 · 25웨이브의 우두머리']); else { R.push(['특징', ROLE[I.r][1]]); if (ABIL[I.t]) R.push([I.t === 'cave' ? '냉기' : '불씨', ABIL[I.t]]); R.push(['잡는 법', WAY[I.r]]); } rows(tx, R.slice(0, 4), y + 73, H); }
  function infoI(tx, C, y, k, p, H) { const { P } = B, n = C[p][k] || 0, o = p === 'i' ? D.ITEM[k] : D.CORE[k], rx = 64, rw = W - 6 - rx; head(tx, y, p === 'c' ? '코어' : D.PL && D.PL.K[k] ? '놓는 것' : '아이템', p === 'c' ? '#cdb8ff' : TX); if (n) B.pic((p === 'c' ? 'c_' : '') + k, 33, y + 43.5, 36); else tx('?', 33, y + 17, 53, '#8a6a7c', { a: 'c', f: 'big' });
    P.nine('ig5_slotbox', rx, y, rw, 70); if (!n) { tx(p === 'i' ? '아직 안 써 본 아이템' : '아직 안 골라 본 코어', rx + 8, y + 5, 18, L); tx(p === 'i' ? '상점에서 한 번 사면 기록돼요' : '굴리다 나오는 3장에서 고르면 기록', rx + 8, y + 28, 14, TX); tx('성장 트리를 열수록 더 많이 나와요', rx + 8, y + 44, 14, L); return; }
    tx(o.name, rx + 8, y + 5, 18, '#fff'); B.wrapL(o.d, rw - 16).slice(0, 3).forEach((l, i) => tx(l, rx + 8, y + 25 + i * 14, 14, TX)); P.nine('ig5_slotbox', 6, y + 73, W - 12, 19); tx(p === 'i' ? '산 횟수' : '고른 횟수', 14, y + 73, 19, L); tx(n + '번', 14 + P.tw(p === 'i' ? '산 횟수' : '고른 횟수') + 7, y + 73, 19, '#fff'); if (p === 'i') { P.iconC('ess', W - 34, y + 82.5, 1, true); tx(String(o.p), W - 14, y + 73, 19, '#fff', { a: 'r' }); } }
})();
