// 복권 바운드 — 화면. 위 = 전장(시안 A 옆에서 보기 · B 위로 올려다보기 · C 대각선), 아래 = 복권
(function () {
  const D = window.D5, P = window.P5, C = P.C, AN = window.AN5, Game = window.Game5;
  const W = P.W; let H = P.H, cv, G = null;
  const S = { screen: 'lobby', layout: 'A', modal: null, drag: null, t: 0, fx: [], flo: [], ua: {}, ma: {}, cellA: {}, hide: {}, speed: 1, acc: 0, shake: 0, banner: null, feed: null, treeSel: null, pressed: null };
  const META_KEY = 'lb5_meta';
  let META = { nodes: {}, orig: 0, layout: 'A' };
  try { const m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); if (m && m.nodes) META = m; } catch (e) { }
  for (const n of D.TREE) if (n.c === 0) META.nodes[n.id] = 1;
  const save = () => { try { localStorage.setItem(META_KEY, JSON.stringify(META)); } catch (e) { } };
  const q = new URLSearchParams(location.search); if (q.get('layout')) META.layout = q.get('layout').toUpperCase(); S.layout = 'ABC'.includes(META.layout) ? META.layout : 'A';
  const HUD = 17;
  function geo() { const f = S.layout === 'A' ? 0.5 : S.layout === 'B' ? 0.65 : 0.56, bh = Math.round(H * f); return { by: 0, bh, py: bh, ph: H - bh }; }
  // 전장 좌표(x = 성문에서 거리 0~700, lane 0/1) → 화면
  const tOf = x => x <= 300 ? x / 300 * 0.47 : 0.47 + (x - 300) / 400 * 0.53;   // 아군 자리(0~300)를 화면에서 넓게
  function pos(x, lane) {
    const g = geo(), L = S.layout, t = tOf(x);
    if (L === 'A') return { x: 18 + t * 248 + (lane - 1) * 5, y: g.bh - 104 + lane * 46 };
    if (L === 'B') return { x: 135 + (lane - 1) * 54, y: g.bh - 26 - t * (g.bh - 26 - HUD - 44) };
    const bx = 30 + t * 214, byy = g.bh - 30 - t * (g.bh - 30 - HUD - 46); return { x: bx + (lane - 1) * 21, y: byy + (lane - 1) * 21 };
  }
  const unitPos = u => pos(D.SLOT_X[u.slot.col], u.slot.lane);
  // ───── 그림
  function frameOf(a, t, once) { const n = a.order.length; let i = Math.floor(t * a.fps); if (once) i = Math.min(n - 1, i); else i %= n; return a.order[i]; }
  function drawAnim(a, sx, sy, t, flip, once, alpha) {   // 원본 해상도 그대로(늘리지 않음)
    const im = P.img(a.src); if (!im) return a.h; const f = frameOf(a, t, once), ctx = P.ctx; sx = Math.round(sx); sy = Math.round(sy);
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha;
    if (flip) { ctx.translate(sx, 0); ctx.scale(-1, 1); ctx.drawImage(im, f * a.w, 0, a.w, a.h, -a.ax, sy - a.ay, a.w, a.h); }
    else ctx.drawImage(im, f * a.w, 0, a.w, a.h, sx - a.ax, sy - a.ay, a.w, a.h);
    ctx.restore(); return a.h;
  }
  function charH(art) { if (window.NEW5 && NEW5[art]) return NEW5[art].h; const c = AN.chars[art]; return c ? c.idle.h : 40; }
  function drawChar(art, sx, sy, o) {   // o: {t, atkT, view: 'e'(옆) | 'n'(뒤) | 없음(앞 · 움직임 있음), alpha}
    o = o || {}; const nw = window.NEW5 && NEW5[art], ni = nw && P.img(nw.src), hasDir = o.view && window.DIR5 && DIR5[art] && DIR5[art][o.view] && P.img(DIR5[art][o.view].src);
    if (nw && !hasDir) { if (!ni) return nw.h; const ctx = P.ctx, lunge = o.atkT != null && o.atkT < 0.14 ? 2 : 0, bob = lunge ? 0 : Math.floor((o.t || 0) * 2.4) % 2; ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.drawImage(ni, Math.round(sx - nw.ax + lunge), Math.round(sy - nw.ay - bob)); ctx.restore(); return nw.h; }
    const c = AN.chars[art]; if (!c && !hasDir) return 40;
    const dv = o.view && window.DIR5 && DIR5[art] && DIR5[art][o.view], di = dv && P.img(dv.src);
    if (di) { const ctx = P.ctx, lunge = o.atkT != null && o.atkT < 0.14 ? 3 : 0, bob = lunge ? 0 : Math.floor((o.t || 0) * 2.4) % 2; ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
      ctx.drawImage(di, Math.round(sx - dv.ax + (o.view === 'e' ? lunge : 0)), Math.round(sy - dv.ay - bob - (o.view === 'n' ? lunge : 0))); ctx.restore(); return dv.h; }
    const def = c.face || 1, flip = def !== 1;
    if (o.atkT != null && c.attack) { const d = c.attack.order.length / c.attack.fps; if (o.atkT < d) return drawAnim(c.attack, sx, sy, o.atkT, flip, true, o.alpha); }
    return drawAnim(c.idle, sx, sy, o.t || 0, flip, false, o.alpha);
  }
  function ring(x, y, star, own) { if (star < 2) return; const col = star === 3 ? '#ffd23a' : '#d4d8e6', r = star === 3 ? 13 : 11; x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < 20; i++) { const a = i * 0.314, px = x + Math.cos(a) * r, py = y - 1 + Math.sin(a) * r * 0.36; P.rect(px, py, 2, 1, i % 2 && star === 3 ? '#fff' : col); } }
  const VIEW = () => S.layout === 'A' ? 'e' : S.layout === 'B' ? 'n' : null;
  // ───── 배경(코드로 그림 · 같은 색 묶음)
  const rr = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  function drawBg() {
    const g = geo(), L = S.layout, bh = g.bh;
    if (L === 'A') {
      const gy = bh - 152; P.rect(0, 0, W, gy, '#7cc8ea'); P.rect(0, gy - 30, W, 30, '#a6dcf0');
      for (let i = 0; i < 6; i++) { const cx = 20 + i * 52, hh = 14 + rr(i) * 16; for (let k = 0; k < hh; k += 2) P.rect(cx - 30 + k * 0.9, gy - k - 2, 60 - k * 1.8, 2, i % 2 ? '#5d9c6a' : '#6aac74'); }
      for (let i = 0; i < 4; i++) { const cx = 30 + i * 70 + rr(i + 9) * 20, cy = 24 + rr(i + 3) * 14; P.rect(cx, cy, 22, 5, '#fff'); P.rect(cx + 4, cy - 3, 12, 3, '#fff'); }
      P.rect(0, gy, W, bh - gy, '#5aa850'); P.rect(0, gy, W, 2, '#3f8440');
      P.rect(0, bh - 134, W, 128, '#c8a468'); P.rect(0, bh - 134, W, 1, '#8d6e40'); P.rect(0, bh - 7, W, 1, '#8d6e40'); for (let i = 0; i < 70; i++) P.rect(rr(i + 3) * W, bh - 130 + rr(i * 3 + 1) * 120, 2, 1, '#b08c54');
      for (let i = 0; i < 30; i++) { const x = rr(i + 50) * W, y = gy + 4 + rr(i + 80) * 14; P.rect(x, y, 1, 2, '#3f8440'); P.rect(x + 1, y + 1, 1, 1, '#7cc86a'); }
      P.rect(0, gy - 26, 12, bh - gy + 26, '#8a8ea4'); P.rect(12, gy - 26, 1, bh - gy + 26, C.line); for (let i = 0; i < 2; i++) P.rect(i * 7, gy - 31, 5, 5, '#8a8ea4'); for (let y = gy - 20; y < bh; y += 8) P.rect(0, y, 12, 1, '#6a6e86');
    } else if (L === 'B') {
      P.rect(0, 0, W, bh, '#5aa850'); P.rect(50, 0, 170, bh, '#c8a468'); P.rect(49, 0, 1, bh, '#8d6e40'); P.rect(220, 0, 1, bh, '#8d6e40');
      for (let i = 0; i < 60; i++) P.rect(54 + rr(i) * 162, HUD + rr(i + 7) * (bh - HUD), 2, 1, '#b08c54');
      for (let i = 0; i < 50; i++) { const x = rr(i + 50) * W, y = HUD + rr(i + 80) * (bh - HUD - 6); if (x > 46 && x < 222) continue; P.rect(x, y, 1, 2, '#3f8440'); P.rect(x + 1, y + 1, 1, 1, '#7cc86a'); }
      for (let i = 0; i < 7; i++) { const x = i < 4 ? 4 + (i % 2) * 22 : 230 + (i % 2) * 20, y = HUD + 30 + rr(i + 20) * (bh - 110); P.rect(x + 3, y + 8, 2, 5, '#7a5230'); P.rect(x, y, 8, 9, '#3f8440'); P.rect(x + 1, y + 1, 5, 4, '#58a858'); }
      P.rect(44, HUD, 182, 22, '#3a3350'); P.rect(58, HUD + 6, 154, 16, '#16121f'); P.rect(44, HUD + 22, 182, 1, C.line);
      P.rect(0, bh - 12, W, 12, '#8a8ea4'); P.rect(0, bh - 13, W, 1, C.line); for (let x = 0; x < W; x += 12) { P.rect(x, bh - 17, 7, 5, '#8a8ea4'); P.rect(x, bh - 6, 12, 1, '#6a6e86'); }
    } else {
      P.rect(0, 0, W, bh, '#5aa850');
      for (let i = 0; i <= 60; i++) { const p = pos(-60 + i * 13, 1); P.rect(p.x - 46, p.y - 22, 92, 40, '#c8a468'); }
      for (let i = 0; i < 40; i++) { const p = pos(rr(i) * 700, 0); P.rect(p.x - 20 + rr(i + 5) * 50, p.y - 4 + rr(i + 9) * 26, 2, 1, '#b08c54'); }
      for (let i = 0; i < 60; i++) { const x = rr(i + 50) * W, y = HUD + rr(i + 80) * (bh - HUD - 4); const t = (x - 30) / 214, ry = bh - 30 - t * (bh - 30 - HUD - 46); if (Math.abs(y - ry) < 62) continue; P.rect(x, y, 1, 2, '#3f8440'); P.rect(x + 1, y + 1, 1, 1, '#7cc86a'); }
      P.rect(0, bh - 46, 26, 46, '#8a8ea4'); P.rect(26, bh - 46, 1, 46, C.line); P.rect(0, bh - 47, 27, 1, C.line); for (let i = 0; i < 3; i++) P.rect(i * 10, bh - 52, 6, 5, '#8a8ea4'); for (let y = bh - 40; y < bh; y += 8) P.rect(0, y, 26, 1, '#6a6e86');
      P.rect(W - 44, HUD, 44, 34, '#3a3350'); P.rect(W - 36, HUD + 8, 36, 26, '#16121f');
    }
  }
  // ───── 전장 그리기
  function plate(u, x, top) {   // 머리 위: 별 3칸(등급 색 테)
    const w = 19, px = Math.round(x - w / 2), py = top - 10;
    P.rect(px - 1, py - 1, w + 2, 9, C.line); P.rect(px, py, w, 7, '#22233c'); P.rect(px, py + 7, w, 1, D.GCOL[u.g]); P.rect(px, py - 1, w, 1, D.GCOL[u.g]);
    for (let i = 0; i < 3; i++) P.icon(i < u.star ? 'star' : 'star0', px + 1 + i * 6, py + 1, 1);
  }
  function pips(u, x, y) {   // 발밑: 레벨 + 흔적(준 계열 색 + 단계)
    const lv = 'Lv' + u.lv, lw = P.tinyW(lv), n = u.traces.length, w = lw + (n ? 3 + n * 6 : 0); let px = Math.round(x - w / 2);
    P.rect(px - 2, y - 1, lw + 4, 7, 'rgba(13,13,26,0.8)'); P.tiny(lv, px, y, '#fff'); px += lw + 4;
    for (const t of u.traces) { const f = traceFam(t.k); P.rect(px - 1, y - 1, 7, 7, C.line); P.rect(px, y, 5, 5, D.FAM[f].col); P.tiny(String(t.lv), px + 1, y, '#14142a'); px += 6; }
  }
  const TF = {}; for (const f of D.FAMS) for (const l of D.LINE[f]) TF[l.tr] = f; const traceFam = k => TF[k];
  function drawField() {
    const L = S.layout, prep = G.phase === 'prep', list = [];
    if (prep) for (let l = 0; l < 3; l++) for (let c = 0; c < 4; c++) { const p = pos(D.SLOT_X[c], l); const occ = G.units.some(u => u.slot.lane === l && u.slot.col === c); if (!occ) { P.rect(p.x - 7, p.y - 1, 14, 3, 'rgba(0,0,0,0.18)'); if (S.drag) P.frame(p.x - 9, p.y - 5, 18, 9, '#fff'); } }
    for (const u of G.units) { if (S.hide[u.id] > S.t) continue; const p = unitPos(u); list.push({ y: p.y, u, p }); }
    for (const m of G.mons) { if (m.dead && !(S.ma[m.id] && S.ma[m.id].die > S.t)) continue; const p = pos(m.x, m.lane); list.push({ y: p.y, m, p }); }
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      if (it.u) { const u = it.u, p = it.p, a = S.ua[u.id] || (S.ua[u.id] = {}); if (S.drag && S.drag.id === u.id && S.drag.moved) continue;
        const art = D.unitArt(u.fam, u.g, u.star, u.br).art, dead = G.phase === 'battle' && u.dead;
        P.rect(p.x - 8, p.y - 1, 16, 3, 'rgba(0,0,0,0.25)'); ring(p.x, p.y, u.star);
        const hurt = a.hurt > S.t ? 1 : 0, h = drawChar(art, p.x + hurt, p.y, { t: S.t + u.id * 0.37, atkT: a.atk != null ? S.t - a.atk : null, view: VIEW(), alpha: dead ? 0.3 : 1 });
        const top = p.y - (h || charH(art)) + 4;
        if (!dead) { plate(u, p.x, top); if (G.phase === 'battle') P.bar(Math.round(p.x - 9), top + 1, 18, 2, u.hp / u.mhp, '#6ad06a'); pips(u, p.x, p.y + 3);
          if (u.lock) P.icon('lock', p.x + 10, top - 2, 1, true);
          if (prep && S.feed && S.feed !== u.id) P.frame(p.x - 13, top - 12, 26, p.y - top + 24, Math.floor(S.t * 4) % 2 ? '#ffd23a' : '#fff');
          if (prep) P.hit(p.x - 13, top - 12, 26, p.y - top + 22, { unit: u.id }); }
      } else { const m = it.m, p = it.p, M = D.MON[m.k], a = S.ma[m.id] || (S.ma[m.id] = {}), mo = AN.mons[M.art]; if (!mo) continue;
        const an = L === 'B' ? mo.move_south : mo.move_east, dying = m.dead ? Math.max(0, (a.die - S.t) / 0.25) : 1;
        P.rect(p.x - (m.boss ? 16 : 8), p.y - 1, m.boss ? 32 : 16, 3, 'rgba(0,0,0,0.25)');
        const h = drawAnim(an, p.x + (a.hurt > S.t ? -1 : 0), p.y, m.stun > 0 ? 0 : S.t + m.id * 0.3, L !== 'B', false, dying) || 30;
        if (!m.dead) { const bw = m.boss ? 40 : 16; P.bar(Math.round(p.x - bw / 2), p.y - h + 1, bw, 2, m.hp / m.mhp, '#ff5a5a');
          let sx = p.x - 6; if (m.burn > 0) { P.rect(sx, p.y - h - 6, 3, 3, '#ff8a2a'); sx += 5; } if (m.slow > 0) { P.rect(sx, p.y - h - 6, 3, 3, '#7ad8ff'); sx += 5; } if (m.stun > 0) { P.rect(sx, p.y - h - 6, 3, 3, '#ffd23a'); sx += 5; } if (m.vuln > 0) P.rect(sx, p.y - h - 6, 3, 3, '#b070ff'); }
      }
    }
    // 효과
    for (const f of S.fx) { const k = (S.t - f.t0) / f.d; if (k < 0) continue;
      if (f.type === 'shot') { const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k; P.rect(x - 2, y - 2, 4, 4, C.line); P.rect(x - 1, y - 1, 2, 2, f.col); const x2 = f.x0 + (f.x1 - f.x0) * Math.max(0, k - 0.2), y2 = f.y0 + (f.y1 - f.y0) * Math.max(0, k - 0.2); P.rect(x2, y2, 1, 1, f.col); }
      else if (f.type === 'slash') { const n = Math.floor(k * 4); for (let i = 0; i < 5; i++) P.rect(f.x - 6 + i * 3 + n, f.y - 12 + i * 3, 3, 2, '#fff'); }
      else if (f.type === 'poof') { for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.s; P.rect(f.x + Math.cos(a) * k * 12, f.y - 8 + Math.sin(a) * k * 10, 2, 2, i % 2 ? '#fff' : f.col || '#c8c8d8'); } }
      else if (f.type === 'ring') { const r = 4 + k * (f.r || 22); for (let i = 0; i < 16; i++) { const a = i * 0.3927; P.rect(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.6, 2, 2, f.col); } }
      else if (f.type === 'arc') { for (let i = 0; i <= 6; i++) { const t = i / 6; P.rect(f.x0 + (f.x1 - f.x0) * t + (i % 2 ? 2 : -2), f.y0 + (f.y1 - f.y0) * t - 8, 2, 2, i % 2 ? '#fff' : '#ffe04a'); } }
      else if (f.type === 'fly') { const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * 3.14) * 30; P.iconC(f.icon, x, y, 2, true); }
    }
    S.fx = S.fx.filter(f => S.t - f.t0 < f.d);
    for (const f of S.flo) { const k = (S.t - f.t0) / 0.7; P.text(f.s, f.x, f.y - k * 14, f.col, { a: 'c', f: f.big ? 'b' : 's', ol: 'full' }); }
    S.flo = S.flo.filter(f => S.t - f.t0 < 0.7);
  }
  const snd = (n, gap) => { if (window.SND5 && n) SND5.play(n, gap); };
  const flo = (s, x, y, col, big) => { if (S.flo.length < 40) S.flo.push({ s, x, y, col: col || '#fff', t0: S.t, big }); };
  const fx = o => { o.t0 = S.t + (o.delay || 0); S.fx.push(o); };
  // ───── 엔진 사건 → 연출
  function cellRect(i) { const g = geo(), cs = 44, x0 = 6, y0 = g.py + 22; const n = G.ticket.n, rows = n / 3, s = Math.min(cs, Math.floor((g.ph - 30) / rows) - 2); return { x: x0 + (i % 3) * (s + 2), y: y0 + ((i / 3) | 0) * (s + 2), s }; }
  function pump() {
    for (const e of G.ev) {
      if (e.t === 'open') { S.cellA[e.i] = S.t; snd(D.FAM[e.as] ? 'build' : e.sym === 'blank' ? 'thud' : e.sym === 'gold' || e.sym === 'gold5' ? 'coin' : 'card'); }
      else if (e.t === 'ticket') S.cellA = {};
      else if (e.t === 'unit') { const u = G.unit(e.id); if (u && e.cell != null) { const c = cellRect(e.cell), p = unitPos(u); S.hide[u.id] = S.t + 0.5; fx({ type: 'fly', icon: D.FAM[u.fam].sym, x0: c.x + c.s / 2, y0: c.y + c.s / 2, x1: p.x, y1: p.y - 14, d: 0.35, delay: 0.15 }); fx({ type: 'poof', x: p.x, y: p.y - 6, d: 0.3, delay: 0.5, s: 1, col: D.FAM[u.fam].col }); } }
      else if (e.t === 'fuse') { snd('tierup'); const u = G.unit(e.id); if (u) { const p = unitPos(u); fx({ type: 'ring', x: p.x, y: p.y - 14, d: 0.5, col: '#ffd23a', r: 26 }); flo('3개! 전직', p.x, p.y - 44, '#ffd23a', true); } }
      else if (e.t === 'line') { snd('jackpot'); S.banner = { s: e.up ? '한 줄 당첨! 등급 +1' : '한 줄 당첨! 정수 +2', t0: S.t, col: '#ffd23a' }; }
      else if (e.t === 'gain') { const c = cellRect(e.i); flo('+' + e.v, c.x + c.s / 2, c.y, e.k === 'gold' ? '#ffd23a' : '#b070ff', true); }
      else if (e.t === 'lvup') { const u = G.unit(e.id); if (u) { const p = unitPos(u); flo('Lv +' + e.v, p.x, p.y - 44, '#6ad06a', true); } }
      else if (e.t === 'absorb') { snd('merge'); const u = G.unit(e.id); if (u) { const p = unitPos(u); fx({ type: 'ring', x: p.x, y: p.y - 14, d: 0.4, col: '#6ad06a', r: 18 }); flo(e.choice === 'conv' ? '레벨로!' : e.k, p.x, p.y - 44, '#6ad06a', true); } }
      else if (e.t === 'promo') { snd('tierup'); const u = G.unit(e.id); if (u) { const p = unitPos(u); fx({ type: 'ring', x: p.x, y: p.y - 14, d: 0.6, col: '#fff', r: 30 }); fx({ type: 'ring', x: p.x, y: p.y - 14, d: 0.6, col: D.GCOL[u.g], r: 20, delay: 0.1 }); } }
      else if (e.t === 'atk') { const u = G.unit(e.u), m = G.mons.find(x => x.id === e.m); if (!u || !m) continue; (S.ua[u.id] || (S.ua[u.id] = {})).atk = S.t; snd({ knight: 'strike', fire: 'shot_flame', frost: 'shot_sharp', mech: 'shot_bullet', storm: 'shot_electric' }[u.fam], 110); const p = unitPos(u), mp = pos(m.x, m.lane);
        if (u.rng >= 100) fx({ type: 'shot', x0: p.x, y0: p.y - 16, x1: mp.x, y1: mp.y - 12, d: 0.14, col: D.FAM[u.fam].col, delay: 0.08 }); else fx({ type: 'slash', x: mp.x, y: mp.y - 6, d: 0.16, delay: 0.1 }); }
      else if (e.t === 'dmg') { const m = G.mons.find(x => x.id === e.m); if (!m) continue; const mp = pos(m.x, m.lane); (S.ma[m.id] || (S.ma[m.id] = {})).hurt = S.t + 0.08; if (e.v >= 3) flo(String(e.v), mp.x + (rr(S.t * 9 + e.v) * 12 - 6), mp.y - 30, e.tag === 'burn' ? '#ff9a3a' : e.tag === 'bolt' ? '#ffe04a' : e.tag === 'aoe' ? '#ffb070' : '#fff'); }
      else if (e.t === 'mdie') { const m = G.mons.find(x => x.id === e.m); if (m) { const mp = pos(m.x, m.lane); (S.ma[m.id] || (S.ma[m.id] = {})).die = S.t + 0.25; fx({ type: 'poof', x: mp.x, y: mp.y - 4, d: 0.35, s: m.id }); } }
      else if (e.t === 'udmg') { const u = G.unit(e.u); if (u) { (S.ua[u.id] || (S.ua[u.id] = {})).hurt = S.t + 0.08; const p = unitPos(u); flo('-' + e.v, p.x, p.y - 36, '#ff7a7a'); } }
      else if (e.t === 'udie') { const u = G.unit(e.u); if (u) { const p = unitPos(u); fx({ type: 'poof', x: p.x, y: p.y - 6, d: 0.4, s: 2, col: '#ff5a5a' }); } }
      else if (e.t === 'arc') { const a = G.mons.find(x => x.id === e.a), b = G.mons.find(x => x.id === e.b); if (a && b) { const pa = pos(a.x, a.lane), pb = pos(b.x, b.lane); fx({ type: 'arc', x0: pa.x, y0: pa.y, x1: pb.x, y1: pb.y, d: 0.15 }); } }
      else if (e.t === 'esc') { snd('boom'); S.shake = S.t + 0.3; flo('목숨 -' + Math.min(e.loss, 9), 40, geo().bh - 60, '#ff5a5a', true); }
      else if (e.t === 'quake' || e.t === 'boom') { const p = pos(e.x, 0); fx({ type: 'ring', x: p.x, y: p.y, d: 0.4, col: '#ffb070', r: 34 }); }
      else if (e.t === 'meteor' || e.t === 'bliz' || e.t === 'stop') S.banner = { s: e.t === 'meteor' ? '메테오!' : e.t === 'bliz' ? '눈보라!' : '시간 정지!', t0: S.t, col: e.t === 'meteor' ? '#ff9a3a' : '#7ad8ff' };
      else if (e.t === 'strike') { const m = G.mons.find(x => x.id === e.m); if (m) { const mp = pos(m.x, m.lane); for (let i = 0; i < 6; i++) fx({ type: 'arc', x0: mp.x + (i % 2 ? 3 : -3), y0: mp.y - 60 + i * 8, x1: mp.x, y1: mp.y - 50 + i * 8, d: 0.2 }); } }
      else if (e.t === 'heal' || e.t === 'revive') { const u = G.unit(e.u); if (u) { const p = unitPos(u); flo(e.t === 'heal' ? '+회복' : '부활!', p.x, p.y - 40, '#6ad06a'); } }
      else if (e.t === 'core') { snd('card'); } if (e.t === 'core') S.banner = { s: '코어: ' + D.CORE[e.k].name, t0: S.t, col: '#b070ff' };
      else if (e.t === 'item') S.banner = { s: D.ITEM[e.k].name + ' 구입', t0: S.t, col: '#b070ff' };
      else if (e.t === 'battle') { if (D.WAVES[G.wave].boss) snd('boss'); }
      else if (e.t === 'wavewin') { snd('win'); META.orig += G.reward.orig; save(); S.modal = { type: 'reward' }; }
      else if (e.t === 'end') { snd(e.win ? 'win' : 'lose'); if (G.reward && G.phase === 'win') META.orig += G.reward.orig; save(); S.modal = { type: 'result' }; }
    }
    G.ev.length = 0;
  }
  // ───── 위쪽 띠
  function drawHud() {
    P.rect(0, 0, W, HUD, 'rgba(13,13,26,0.82)'); P.rect(0, HUD, W, 1, C.line);
    const w = Math.min(G.wave, 10), Wv = D.WAVES[w]; P.text('웨이브 ' + w + '/10', 4, 3, Wv.boss ? '#ff7a7a' : Wv.judge ? '#ffb030' : C.tx, { f: 'b' });
    if (Wv.boss || Wv.judge) P.text(Wv.boss ? '보스' : '심판', 76, 3, Wv.boss ? '#ff7a7a' : '#ffb030', { f: 's' });
    P.icon('heart', 104, 5, 1, true); P.text(String(G.lives), 114, 3, C.tx, { f: 'b' });
    const over = G.units.length > G.cap; P.icon('unit', 134, 6, 1, true); P.text(G.units.length + '/' + G.cap, 142, 3, over ? '#ff5a5a' : C.tx, { f: 'b' });
    P.btn(W - 96, 1, 26, 15, '×' + S.speed, { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 4 : 1; } });
    P.btn(W - 68, 1, 34, 15, '시안' + S.layout, { col: '#5a3a8a', hi: '#8a6ac0', f: 's', fn: () => { S.layout = S.layout === 'A' ? 'B' : S.layout === 'B' ? 'C' : 'A'; META.layout = S.layout; save(); } });
    P.btn(W - 32, 1, 30, 15, '나가기', { col: '#5a3030', hi: '#8a5050', f: 's', fn: () => { S.modal = { type: 'quit' }; } });
  }
  // ───── 아래: 복권
  const WHY = { gold: '골드가 모자라요', cap: '유닛이 한도를 넘었어요 · 먹여서 줄이기', pending: '카드를 먼저 고르세요', open: '', none: '유닛이 없어요', phase: '' };
  function toast(s) { S.banner = { s, t0: S.t, col: '#ff7a7a' }; }
  function drawPanel() {
    const g = geo(), y0 = g.py, prep = G.phase === 'prep';
    P.rect(0, y0, W, g.ph, C.bg); P.rect(0, y0, W, 1, C.line); P.rect(0, y0 + 1, W, 1, C.hi);
    // 복권 종이
    const c0 = cellRect(0), rows = G.ticket.n / 3, tw = 3 * (c0.s + 2) + 6, th = rows * (c0.s + 2) + 22;
    P.panel(2, y0 + 5, tw, th, C.paper2, '#f6efd8'); P.text('복권', 8, y0 + 8, '#5a4a2a', { f: 'b' });
    const cost = G.scratchCost(); P.text('한 칸', 44, y0 + 9, '#5a4a2a', { f: 's' }); P.icon('gold', 72, y0 + 9, 1, true); P.text(cost ? String(cost) : '공짜', 83, y0 + 8, cost ? '#5a3a10' : '#2a8a3a', { f: 'b' });
    if (G.ticket.up) P.icon('up', tw - 12, y0 + 8, 1, true);
    for (let i = 0; i < G.ticket.n; i++) {
      const c = G.ticket.cells[i], r = cellRect(i), a = S.cellA[i] != null ? Math.min(1, (S.t - S.cellA[i]) / 0.28) : (c.open ? 1 : 0);
      P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, C.line);
      if (c.open || c.peek) { const sym = c.as || c.sym, fam = D.FAM[sym]; P.rect(r.x, r.y, r.s, r.s, c.open ? C.paper : '#b9b39c');
        const grp = fam && G.ticket.grp[sym]; if (c.open && grp) { P.frame(r.x, r.y, r.s, r.s, D.GCOL[grp.g]); P.frame(r.x + 1, r.y + 1, r.s - 2, r.s - 2, D.GCOL[grp.g]); }
        P.iconC(fam ? fam.sym : sym, r.x + r.s / 2, r.y + r.s / 2 - 3, 2, true);
        if (c.sym === 'joker' && c.as) P.icon('joker', r.x + 2, r.y + 2, 1, true);
        P.text(fam ? fam.name : D.SPECIAL[sym] ? D.SPECIAL[sym].name : '금화', r.x + r.s / 2, r.y + r.s - 12, '#5a4a2a', { a: 'c', f: 's' });
        if (c.peek && !c.open) { P.frame(r.x, r.y, r.s, r.s, '#3a78d8'); P.icon('peek', r.x + r.s - 10, r.y + 2, 1, true); } }
      if (a < 1 && !(c.peek && !c.open)) {   // 은박(긁으면 조각조각 떨어짐)
        const n = 6, bs = r.s / n; for (let k = 0; k < n * n; k++) { if (rr(k * 7.3 + i) < a * 1.15) continue; const bx = k % n, by = (k / n) | 0; P.rect(r.x + Math.round(bx * bs), r.y + Math.round(by * bs), Math.ceil(bs), Math.ceil(bs), (bx + by) % 2 ? C.silver : C.silver3); }
        if (!c.open) { P.rect(r.x, r.y + r.s - 3, r.s, 3, C.silver2); P.text('?', r.x + r.s / 2, r.y + r.s / 2 - 6, '#5a6078', { a: 'c', f: 'b' }); } }
      if (!c.open && prep) P.hit(r.x, r.y, r.s, r.s, () => { const res = G.scratch(i); if (!res.ok && WHY[res.why]) toast(WHY[res.why]); });
    }
    // 오른쪽 칸
    const rx = tw + 6, rw = W - rx - 3; let y = y0 + 5;
    P.panel(rx, y, rw, 18, C.pan); P.icon('gold', rx + 4, y + 5, 1, true); P.text(String(G.gold), rx + 15, y + 4, C.y, { f: 'b' });
    if (G.has('shop')) { P.icon('ess', rx + 56, y + 5, 1, true); P.text(String(G.ess), rx + 66, y + 4, '#d0a0ff', { f: 'b' }); }
    P.icon('orig', rx + rw - 30, y + 5, 1, true); P.text(String(G.orig), rx + rw - 20, y + 4, C.c, { f: 'b' }); y += 21;
    // 남은 그림
    P.text('남은 그림', rx + 2, y, C.dim, { f: 's' }); y += 11; const cnt = {}; for (const c of G.ticket.cells) if (!c.open) cnt[c.sym] = (cnt[c.sym] || 0) + 1;
    let ix = rx + 2, iy = y; const keys = Object.keys(cnt).sort((a, b) => (D.FAM[b] ? 1 : 0) - (D.FAM[a] ? 1 : 0));
    if (!keys.length) P.text('다 긁었어요', rx + 2, y, C.tx, { f: 's' });
    for (const k of keys) { if (ix + 22 > rx + rw) { ix = rx + 2; iy += 13; } P.icon(D.FAM[k] ? D.FAM[k].sym : k, ix, iy, 1, true); P.tiny('x' + cnt[k], ix + 11, iy + 3, '#fff', true); ix += 24; }
    y = iy + 15;
    const bw = (rw - 3) >> 1, left = G.ticket.cells.some(c => !c.open), ntc = left && !G.core('freshen') ? D.NEW_TICKET : 0;
    P.btn(rx, y, bw, 20, '새 복권 ' + (ntc || '공짜'), { col: '#3a5a9a', hi: '#6a9ae0', f: 's', on: prep && G.gold >= ntc && !G.pending.length, fn: () => { if (prep && !G.pending.length) { const r = G.newTicket(); if (!r.ok) toast(WHY.gold); } } });
    if (G.has('rar')) { const rc = G.rarCost(); P.btn(rx + bw + 3, y, bw, 20, rc == null ? '희귀도 MAX' : '희귀도↑ ' + rc, { col: '#7a4a9a', hi: '#b080e0', f: 's', on: prep && rc != null && G.gold >= rc, fn: () => { if (prep) { if (G.rarUp()) S.banner = { s: '희귀도 Lv' + G.rar + ' · 높은 등급 확률 ×' + (1 + 0.6 * G.rar).toFixed(1), t0: S.t, col: '#b070ff' }; else toast(rc == null ? '이미 최대' : WHY.gold); } } }); }
    y += 23;
    if (G.has('shop')) P.btn(rx, y, bw, 20, '상점', { icon: 'ess', col: '#5a3a8a', hi: '#8a6ac0', f: 's', on: prep && !!G.shop, fn: () => { if (prep && G.shop) S.modal = { type: 'shop' }; else toast('상점은 2웨이브마다 열려요'); } });
    P.btn(rx + bw + 3, y, bw, 20, '확률', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { S.modal = { type: 'odds' }; } }); y += 23;
    // 코어 · 아이템
    if (G.cores.length || G.items.length) { P.text('코어 ' + G.cores.length + '/4 · 아이템 ' + G.items.length, rx + 2, y, C.dim, { f: 's' }); P.hit(rx, y - 2, rw, 13, () => { S.modal = { type: 'bag' }; }); y += 12; }
    // 전투 시작
    const by2 = Math.max(y, y0 + g.ph - 34);
    if (prep) { const why = G.canStart(); P.btn(rx, by2, rw, 30, '전투 시작', { icon: 'swords', col: why ? '#3a3c52' : '#c0502a', hi: why ? '#555a70' : '#ff9a6a', on: !why, fn: () => { const r = G.startBattle(); if (!r.ok) toast(WHY[r.why] || ''); else { S.feed = null; } } }); }
    else { P.panel(rx, by2, rw, 30, '#22233c'); P.text('전투 중', rx + rw / 2, by2 + 4, C.dim, { a: 'c', f: 'b' }); P.text('남은 적 ' + (G.mons.filter(m => !m.dead).length + G.queue.length), rx + rw / 2, by2 + 16, C.tx, { a: 'c', f: 's' }); }
    // 복권 아래 빈 곳: 안내 + 부대 한눈에(누르면 정보 · 끌어서 먹이기)
    let hy = y0 + 5 + th + 3; if (hy + 24 <= H) { const s = S.feed ? '먹일 아군을 누르세요(다시 누르면 취소)' : G.units.length > G.cap ? '한도 초과! 끌어다 다른 아군에게 먹이기' : prep ? '칸을 눌러 긁기 · 같은 그림 3개 = 전직' : ''; hy += P.wrap(s, 4, hy, tw, G.units.length > G.cap ? '#ff7a7a' : C.dim, { f: 's' }); }
    if (H - hy >= 34) { const us = G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv), cw = 27; us.forEach((u, i) => { const cx = 3 + (i % 5) * (cw + 1), cy = hy + 1 + ((i / 5) | 0) * 32; if (cy + 30 > H) return;
      P.panel(cx, cy, cw, 30, S.drag && S.drag.id === u.id ? '#3d4a7a' : '#22233c', D.GCOL[u.g]); P.iconC(D.FAM[u.fam].sym, cx + 8, cy + 9, 1, true); P.tiny(String(u.lv), cx + 15, cy + 6, '#fff'); for (let k = 0; k < 3; k++) P.icon(k < u.star ? 'star' : 'star0', cx + 4 + k * 6, cy + 17, 1);
      for (let k = 0; k < u.traces.length; k++) P.rect(cx + 4 + k * 4, cy + 24, 3, 3, D.FAM[traceFam(u.traces[k].k)].col);
      if (G.pending.some(p => p.uid === u.id)) P.icon('aup', cx + cw - 8, cy + 3, 1, true); if (prep) P.hit(cx, cy, cw, 30, { unit: u.id }); }); }
    if (!prep) P.rect(2, y0 + 5, tw, th, 'rgba(13,13,26,0.55)');
  }
  // ───── 창
  function overlay() { P.rect(0, 0, W, H, 'rgba(8,8,18,0.72)'); P.hits.length = 0; P.hit(0, 0, W, H, () => { }); }
  const statName = ['생명력', '공격력', '공속', '사거리'];
  function statsAt(u, star, br) { const v = { ...u, star, br, traits: u.traits }; const s = G.stats(v); return [s.hp, s.atk, s.as, s.rng]; }
  function arrows(x, y, a, b) { const r = b / a; let n = 0; if (r > 1.01) n = r > 1.6 ? 3 : r > 1.25 ? 2 : 1; else if (r < 0.99) n = r < 0.8 ? -2 : -1; for (let i = 0; i < Math.abs(n); i++) P.icon(n > 0 ? 'aup' : 'adn', x + i * 6, y, 1, true); if (!n) P.rect(x, y + 1, 5, 1, C.dim); }
  function promoCard(u, to, br, x, y, w, h, fn, sel) {
    const L = D.LINE[u.fam][u.g], B = L.br[br], name = to === 2 ? B.n2 : B.n3, trait = to === 2 ? B.t2 : B.t3, art = D.unitArt(u.fam, u.g, to, br);
    P.panel(x, y, w, h, sel ? '#3d4a7a' : C.pan, sel ? '#ffd23a' : C.hi); if (sel) P.frame(x, y, w, h, '#ffd23a');
    P.rect(x + 4, y + 16, w - 8, 50, '#22233c');
    P.stars(x + w / 2 - 9, y + 5, to); ring(x + w / 2, y + 62, to, art.own); if (!art.own) P.text('새 그림 예정', x + w - 6, y + 18, '#7a7c9c', { a: 'r', f: 's' });
    drawChar(art.art, x + w / 2, y + 62, { t: S.t }); P.text(name, x + w / 2, y + 69, '#fff', { a: 'c', f: 'b' }); P.text(B.role, x + w / 2, y + 82, D.GCOL[u.g], { a: 'c', f: 's' });
    const cur = statsAt(u, u.star, u.br), nx = statsAt(u, to, br); let yy = y + 96;
    for (let i = 0; i < 4; i++) { P.text(statName[i], x + 5, yy, C.dim, { f: 's' }); P.text(String(Math.round(cur[i])), x + 42, yy, C.dim, { f: 's' }); P.text('→', x + 60, yy, C.dim, { f: 's' }); P.text(String(Math.round(nx[i])), x + 70, yy, nx[i] > cur[i] ? '#6ad06a' : nx[i] < cur[i] ? '#ff7a7a' : C.tx, { f: 's' }); arrows(x + w - 22, yy + 3, cur[i], nx[i]); yy += 12; }
    P.rect(x + 4, yy + 2, w - 8, 1, C.line); P.text('특성', x + 5, yy + 6, '#ffb030', { f: 's' }); P.text(trait, x + 28, yy + 5, '#ffd23a', { f: 'b' }); P.wrap(D.TRAIT[trait], x + 5, yy + 19, w - 10, C.tx, { f: 's' });
    P.hit(x, y, w, h, fn, 5);
  }
  function drawModal() {
    const M = S.modal; if (!M) return; overlay(); const prepPend = G && G.pending[0];
    if (M.type === 'promo') { const p = prepPend, u = p && G.unit(p.uid); if (!p || !u) { S.modal = null; return; }
      P.text(p.to === 2 ? '전직 · 갈래를 고르세요' : '3성 전직', W / 2, 44, '#ffd23a', { a: 'c', f: 'b' }); P.text(D.unitName(u.fam, u.g, u.star, u.br) + ' Lv' + u.lv + ' · ' + D.GRADES[u.g] + ' ' + D.FAM[u.fam].name, W / 2, 60, C.tx, { a: 'c', f: 's' });
      if (p.to === 2) { for (let b = 0; b < 2; b++) promoCard(u, 2, b, 5 + b * 132, 80, 128, 232, () => { M.sel = b; }, M.sel === b); P.btn(60, 322, 150, 26, M.sel == null ? '카드를 누르세요' : '이 갈래로 전직', { on: M.sel != null, fn: () => { if (M.sel != null) { G.resolve(M.sel); S.modal = null; } }, z: 6 }); }
      else { promoCard(u, 3, u.br, 71, 80, 128, 232, () => { }, true); P.btn(60, 322, 150, 26, '3성으로 전직', { fn: () => { G.resolve(0); S.modal = null; }, z: 6 }); }
      P.text('흔적 · 레벨은 그대로 따라갑니다', W / 2, 354, C.dim, { a: 'c', f: 's' });
    } else if (M.type === 'core' || M.type === 'awake') { const p = prepPend; if (!p) { S.modal = null; return; } const isC = p.type === 'core';
      P.text(isC ? '코어 · 복권 규칙을 하나 고르세요' : '각성 · 하나를 고르세요', W / 2, 70, '#b070ff', { a: 'c', f: 'b' });
      p.opts.forEach((k, i) => { const o = isC ? D.CORE[k] : D.AWAKE[k], y = 92 + i * 62; P.panel(15, y, 240, 56, C.pan, '#b070ff'); P.text(o.name, 23, y + 6, '#ffd23a', { f: 'b' }); P.wrap(o.d, 23, y + 22, 224, C.tx, { f: 's' }); P.hit(15, y, 240, 56, () => { G.resolve(i); S.modal = null; }, 5); });
    } else if (M.type === 'absorb') { const s = G.unit(M.src), d = G.unit(M.dst); if (!s || !d) { S.modal = null; return; } const I = G.absorbInfo(s, d), T = D.TRACE[I.k], x = 20, y = 110, w = 230;
      P.panel(x, y, w, 196, C.pan); P.text('흡수', x + w / 2, y + 6, '#6ad06a', { a: 'c', f: 'b' });
      drawChar(D.unitArt(s.fam, s.g, s.star, s.br).art, x + 50, y + 66, { t: S.t }); P.text('→', x + w / 2, y + 40, '#fff', { a: 'c', f: 'b' }); drawChar(D.unitArt(d.fam, d.g, d.star, d.br).art, x + w - 50, y + 66, { t: S.t });
      P.text('사라짐', x + 50, y + 68, '#ff7a7a', { a: 'c', f: 's' }); P.text('Lv' + d.lv + ' → ' + (d.lv + 1), x + w - 50, y + 68, '#6ad06a', { a: 'c', f: 's' });
      P.rect(x + 6, y + 82, w - 12, 1, C.line); P.text('흔적', x + 8, y + 87, '#ffb030', { f: 's' }); P.text(I.k + ' Ⅰ', x + 34, y + 86, D.FAM[s.fam].col, { f: 'b' }); P.wrap(T.d.replace('{v}', T.v[0]), x + 8, y + 100, w - 16, C.tx, { f: 's' });
      const by = y + 128; const close = () => { S.modal = null; };
      if (I.kind === 'empty') { P.btn(x + 8, by, 104, 24, '받기', { fn: () => { G.absorb(s.id, d.id, 'take'); close(); }, z: 5 }); P.btn(x + 118, by, 104, 24, '취소', { col: '#5a3030', hi: '#8a5050', fn: close, z: 5 }); P.text('빈 흔적 칸에 들어갑니다', x + w / 2, by + 30, C.dim, { a: 'c', f: 's' }); }
      else if (I.kind === 'max') { P.btn(x + 8, by, 104, 24, '레벨로 +' + I.conv, { col: '#3a5a9a', hi: '#6a9ae0', fn: () => { G.absorb(s.id, d.id, 'conv'); close(); }, z: 5 }); P.btn(x + 118, by, 104, 24, '취소', { col: '#5a3030', hi: '#8a5050', fn: close, z: 5 }); P.text('이 흔적은 이미 Ⅴ(최대)', x + w / 2, by + 30, C.dim, { a: 'c', f: 's' }); }
      else { P.text('칸이 가득 · 바꿀 흔적을 누르거나 레벨로', x + w / 2, by - 2, C.dim, { a: 'c', f: 's' }); d.traces.forEach((t, i) => { P.btn(x + 8 + i * 44, by + 11, 42, 20, t.k.slice(0, 3) + t.lv, { col: '#7a4a9a', hi: '#b080e0', f: 's', fn: () => { G.absorb(s.id, d.id, 'swap', i); close(); }, z: 5 }); });
        P.btn(x + 8, by + 36, 104, 24, '레벨로 +' + I.conv, { col: '#3a5a9a', hi: '#6a9ae0', fn: () => { G.absorb(s.id, d.id, 'conv'); close(); }, z: 5 }); P.btn(x + 118, by + 36, 104, 24, '취소', { col: '#5a3030', hi: '#8a5050', fn: close, z: 5 }); }
    } else if (M.type === 'info') { const u = G.unit(M.id); if (!u) { S.modal = null; return; } const x = 12, y = 60, w = 246, h = 330, L = D.LINE[u.fam][u.g], s = G.stats(u), art = D.unitArt(u.fam, u.g, u.star, u.br);
      P.panel(x, y, w, h, C.pan, D.GCOL[u.g]); P.rect(x + 6, y + 6, 70, 70, '#22233c'); P.frame(x + 6, y + 6, 70, 70, D.GCOL[u.g]); drawChar(art.art, x + 41, y + 70, { t: S.t });
      P.text(D.unitName(u.fam, u.g, u.star, u.br), x + 82, y + 7, '#fff', { f: 'b' }); P.icon(D.FAM[u.fam].sym, x + 82, y + 22, 1, true); P.text(D.FAM[u.fam].name + ' · ' + D.GRADES[u.g], x + 94, y + 22, D.GCOL[u.g], { f: 's' });
      P.stars(x + 82, y + 37, u.star); const nxt = u.star === 1 ? D.STAR2[u.g] : u.star === 2 ? D.STAR3[u.g] : null; P.text('Lv ' + u.lv + (nxt ? ' / ' + nxt : ' · 최종'), x + 104, y + 35, C.tx, { f: 'b' });
      if (nxt) { const prev = u.star === 1 ? 1 : D.STAR2[u.g]; P.bar(x + 82, y + 51, 150, 4, (u.lv - prev) / (nxt - prev), '#ffd23a', '#22233c'); P.text(nxt - u.lv > 0 ? (nxt - u.lv) + '번 더 먹이면 ' + (u.star + 1) + '성 전직' : '전직 가능', x + 82, y + 59, C.dim, { f: 's' }); } else P.text('3성 완성 · 계속 먹일 수 있음', x + 82, y + 51, C.dim, { f: 's' });
      const st = [s.hp, s.atk, s.as, s.rng]; for (let i = 0; i < 4; i++) { const bx = x + 6 + i * 59; P.panel(bx, y + 82, 57, 32, '#22233c'); P.text(statName[i], bx + 28, y + 85, C.dim, { a: 'c', f: 's' }); P.text(String(st[i]), bx + 28, y + 98, '#fff', { a: 'c', f: 'b' }); }
      let yy = y + 120; P.text('흔적 ' + u.traces.length + '/' + D.TRACE_SLOTS[u.g] + '칸', x + 8, yy, '#ffb030', { f: 'b' }); yy += 14;
      for (let i = 0; i < 5; i++) { const t = u.traces[i], bx = x + 6 + i * 47, open = i < D.TRACE_SLOTS[u.g]; P.panel(bx, yy, 45, 24, open ? '#22233c' : '#1a1a2a', open ? C.hi : '#2a2a3a'); if (t) { P.rect(bx + 3, yy + 3, 5, 18, D.FAM[traceFam(t.k)].col); P.text(t.k.slice(0, 3), bx + 10, yy + 2, '#fff', { f: 's' }); P.text('ⅠⅡⅢⅣⅤ'[t.lv - 1], bx + 10, yy + 12, '#ffd23a', { f: 's' }); if (M.tr === i) P.frame(bx, yy, 45, 24, '#ffd23a'); P.hit(bx, yy, 45, 24, () => { M.tr = i; }, 5); } else if (open) P.text('빈 칸', bx + 22, yy + 7, '#5a5c7c', { a: 'c', f: 's' }); else P.iconC('lock', bx + 22, yy + 12, 1); }
      yy += 28; const ts = u.traces[M.tr == null ? 0 : M.tr]; if (ts) { const T = D.TRACE[ts.k]; P.wrap(ts.k + ': ' + T.d.replace('{v}', T.v[ts.lv - 1]), x + 8, yy, w - 16, C.tx, { f: 's' }); } else P.wrap('다른 유닛을 먹이면 그 유닛의 흔적이 붙습니다(이 계보가 주는 흔적: ' + L.tr + ')', x + 8, yy, w - 16, C.dim, { f: 's' });
      yy += 26; P.rect(x + 6, yy, w - 12, 1, C.line); yy += 5; P.text('전직 특성', x + 8, yy, '#ffb030', { f: 'b' }); yy += 14;
      if (!u.traits.length) { P.wrap('1성은 특성이 없습니다. 2성 · 3성 전직 카드에서 하나씩 붙습니다', x + 8, yy, w - 16, C.dim, { f: 's' }); yy += 24; }
      for (const t of u.traits) { P.text(t, x + 8, yy, '#ffd23a', { f: 's' }); P.wrap(D.TRAIT[t], x + 62, yy, w - 70, C.tx, { f: 's' }); yy += 23; }
      const by = y + h - 30, prep = G.phase === 'prep';
      P.btn(x + 6, by, 92, 24, '흡수하기', { on: prep && G.units.length > 1, fn: () => { if (prep) { S.feed = u.id; S.modal = null; } }, z: 5 }); P.btn(x + 102, by, 62, 24, u.lock ? '잠금 풀기' : '잠금', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { u.lock = !u.lock; }, z: 5 }); P.btn(x + 168, by, 72, 24, '닫기', { col: '#5a3030', hi: '#8a5050', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'shop') { const Sh = G.shop; P.text('상점', W / 2, 64, '#b070ff', { a: 'c', f: 'b' }); P.icon('ess', W / 2 + 22, 66, 1, true); P.text(String(G.ess), W / 2 + 32, 64, '#d0a0ff', { f: 'b' });
      Sh.items.forEach((k, i) => { const o = D.ITEM[k], y = 86 + i * 62; P.panel(15, y, 240, 56, Sh.sold[i] ? '#22233c' : C.pan, '#b070ff'); P.text(o.name, 23, y + 6, Sh.sold[i] ? C.dim : '#ffd23a', { f: 'b' }); P.wrap(o.d, 23, y + 22, 160, C.tx, { f: 's' }); if (Sh.sold[i]) P.text('샀음', 220, y + 20, C.dim, { a: 'c', f: 'b' }); else P.btn(192, y + 14, 56, 26, String(o.p), { icon: 'ess', col: '#5a3a8a', hi: '#8a6ac0', on: G.ess >= o.p, fn: () => { if (!G.buy(i)) toast('정수가 모자라요'); }, z: 5 }); });
      P.btn(15, 276, 116, 24, '다시 진열 ' + Sh.reroll, { icon: 'ess', col: '#3a5a9a', hi: '#6a9ae0', f: 's', on: G.ess >= Sh.reroll, fn: () => { G.rerollShop(); }, z: 5 }); P.btn(139, 276, 116, 24, '닫기', { col: '#5a3030', hi: '#8a5050', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'reward') { const R = G.reward, x = 35, y = 150, w = 200; P.panel(x, y, w, 132, C.pan, '#ffd23a'); P.text('웨이브 ' + R.wave + ' 승리!', x + w / 2, y + 8, '#ffd23a', { a: 'c', f: 'b' });
      let yy = y + 30; P.icon('gold', x + 40, yy + 1, 1, true); P.text('골드 +' + R.gold + (R.int ? ' (이자 +' + R.int + ')' : ''), x + 54, yy, C.tx); yy += 16; if (R.ess) { P.icon('ess', x + 40, yy + 1, 1, true); P.text('정수 +' + R.ess, x + 54, yy, C.tx); yy += 16; } P.icon('orig', x + 40, yy + 1, 1, true); P.text('기원석 +' + R.orig, x + 54, yy, C.tx); yy += 16;
      P.text('쓰러진 아군 ' + R.deaths + ' · 놓친 적 ' + R.escaped, x + w / 2, yy, C.dim, { a: 'c', f: 's' }); P.btn(x + 40, y + 100, 120, 24, G.shop && G.wave % 2 === 1 ? '상점 열기' : '다음 준비', { fn: () => { S.modal = G.shop && G.wave % 2 === 1 ? { type: 'shop' } : null; }, z: 5 });
    } else if (M.type === 'result') { const R = G.result, x = 35, y = 160, w = 200; P.panel(x, y, w, 120, C.pan, R.win ? '#ffd23a' : '#ff5a5a'); P.text(R.win ? '스테이지 클리어!' : '패배', x + w / 2, y + 12, R.win ? '#ffd23a' : '#ff7a7a', { a: 'c', f: 'b' }); P.text((R.win ? 10 : R.wave) + '웨이브' + (R.win ? ' 모두 막음' : '에서 뚫림'), x + w / 2, y + 34, C.tx, { a: 'c' }); P.icon('orig', x + 62, y + 53, 1, true); P.text('기원석 +' + R.orig, x + 74, y + 52, C.c); P.btn(x + 40, y + 84, 120, 24, '로비로', { fn: () => { G = null; S.modal = null; S.screen = 'lobby'; }, z: 5 });
    } else if (M.type === 'quit') { P.panel(45, 190, 180, 84, C.pan); P.text('판을 그만둘까요?', W / 2, 200, C.tx, { a: 'c', f: 'b' }); P.btn(53, 236, 80, 24, '그만두기', { col: '#5a3030', hi: '#8a5050', fn: () => { G = null; S.modal = null; S.screen = 'lobby'; }, z: 5 }); P.btn(138, 236, 80, 24, '계속', { fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'odds') { const x = 12, y = 70, w = 246; P.panel(x, y, w, 300, C.pan); P.text('등급 확률', x + w / 2, y + 6, '#ffd23a', { a: 'c', f: 'b' }); const m = 1 + 0.6 * G.rar; let rest = 100, yy = y + 26;
      for (let g = 4; g >= 0; g--) { const open = g === 0 || G.has('g' + g), pr = g === 0 ? 0 : open ? D.G_ODDS[g] * m : 0; if (g) rest -= pr; P.text(D.GRADES[g], x + 12, yy + (4 - g) * 0, D.GCOL[g], { f: 'b' }); P.text(g === 0 ? rest.toFixed(1) + '%' : open ? pr.toFixed(2) + '%' : '잠김(성장 트리)', x + 60, yy, open ? C.tx : C.dim, { f: 's' }); yy += 14; }
      yy += 4; P.wrap('희귀도 Lv' + G.rar + ' · 등급은 복권에서 같은 그림이 처음 나올 때 정해지고 끝까지 그대로입니다. 먹이면 레벨만 오릅니다.', x + 10, yy, w - 20, C.dim, { f: 's' }); yy += 42;
      P.text('복권 그림', x + 12, yy, '#ffd23a', { f: 'b' }); yy += 14; for (const k in D.SPECIAL) { const o = D.SPECIAL[k], open = o.open || G.has(o.node); if (k === 'blank' || !open) continue; P.icon(k, x + 10, yy, 1, true); yy += P.wrap(o.name + ': ' + o.d, x + 24, yy - 1, w - 32, C.tx, { f: 's' }) + 1; }
      P.btn(x + 83, y + 272, 80, 22, '닫기', { col: '#5a3030', hi: '#8a5050', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'bag') { const x = 20, y = 100, w = 230; P.panel(x, y, w, 240, C.pan); P.text('이번 판 코어 · 아이템', x + w / 2, y + 6, '#b070ff', { a: 'c', f: 'b' }); let yy = y + 24;
      for (const k of G.cores) { P.text(D.CORE[k].name, x + 8, yy, '#ffd23a', { f: 's' }); yy += 11; yy += P.wrap(D.CORE[k].d + (k === 'picky' && G.picky ? ' → ' + D.FAM[G.picky].name : ''), x + 8, yy, w - 16, C.tx, { f: 's' }) + 2; }
      const ic = {}; for (const k of G.items) ic[k] = (ic[k] || 0) + 1; for (const k in ic) { P.text(D.ITEM[k].name + (ic[k] > 1 ? ' ×' + ic[k] : '') + ' · ' + D.ITEM[k].d, x + 8, yy, C.tx, { f: 's' }); yy += 12; }
      P.btn(x + 75, y + 212, 80, 22, '닫기', { col: '#5a3030', hi: '#8a5050', fn: () => { S.modal = null; }, z: 5 });
    }
  }
  // ───── 로비 · 트리
  function startRun() { G = new Game({ meta: META.nodes, seed: q.get('seed') ? +q.get('seed') : undefined }); S.screen = 'run'; S.modal = null; S.fx = []; S.flo = []; S.ua = {}; S.ma = {}; S.cellA = {}; S.hide = {}; S.feed = null; window.G5 = G; }
  function drawLobby() {
    P.rect(0, 0, W, H, C.bg); for (let i = 0; i < 40; i++) P.rect(rr(i) * W, rr(i + 9) * H * 0.5, 1, 1, i % 3 ? '#555a8c' : '#fff');
    P.text('복권 바운드', W / 2, 46, '#ffd23a', { a: 'c', f: 'big', ol: true }); P.text('긁어서 부대를 만드는 디펜스', W / 2, 76, C.dim, { a: 'c', f: 's' });
    P.rect(0, 150, W, 44, '#5aa850'); P.rect(0, 150, W, 2, '#3f8440'); const show = ['knight_1', 'fire_2', 'frost_2', 'mech_3', 'storm_4', 'knight_5']; show.forEach((a, i) => drawChar(a, 28 + i * 43, 184, { t: S.t + i * 0.3 }));
    P.icon('orig', W / 2 - 24, 206, 1, true); P.text('기원석 ' + META.orig, W / 2 - 12, 204, C.c, { f: 'b' });
    P.btn(55, 226, 160, 34, '게임 시작', { icon: 'swords', col: '#c0502a', hi: '#ff9a6a', fn: startRun }); P.btn(55, 266, 160, 26, '성장 트리', { icon: 'tree', col: '#3a5a9a', hi: '#6a9ae0', fn: () => { S.screen = 'tree'; } });
    P.text('전장 배치 시안', W / 2, 306, C.tx, { a: 'c', f: 'b' });
    const info = { A: ['A 옆에서 보기', '화면 위 절반 · 아군 왼쪽, 적은 오른쪽에서'], B: ['B 위로 올려다보기', '위 65% · 아군은 뒷모습, 적은 위에서 내려옴'], C: ['C 대각선(제안)', '위 56% · 얼굴이 보임 · 지금 그림 그대로 씀'] };
    'ABC'.split('').forEach((k, i) => { const y = 322 + i * 40, on = S.layout === k; P.panel(20, y, 230, 36, on ? '#3d4a7a' : C.pan, on ? '#ffd23a' : C.hi); P.text(info[k][0], 28, y + 5, on ? '#ffd23a' : C.tx, { f: 'b' }); P.text(info[k][1], 28, y + 19, C.dim, { f: 's' }); P.hit(20, y, 230, 36, () => { S.layout = k; META.layout = k; save(); }); });
    P.btn(W - 66, 4, 62, 18, META.mute ? '소리 꺼짐' : '소리 켜짐', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { META.mute = !META.mute; save(); if (window.SND5) SND5.set(!META.mute); } });
    P.text('v5 시안 · 2026-12-01', W / 2, H - 16, '#5a5c7c', { a: 'c', f: 's' });
  }
  function drawTree() {
    P.rect(0, 0, W, H, C.bg); P.text('성장 트리', 8, 8, '#ffd23a', { f: 'b' }); P.icon('orig', 190, 10, 1, true); P.text(String(META.orig), 201, 8, C.c, { f: 'b' }); P.btn(W - 44, 4, 40, 18, '뒤로', { col: '#5a3030', hi: '#8a5050', f: 's', fn: () => { S.screen = 'lobby'; } });
    P.text('기원석은 웨이브를 이길 때마다 +1, 심판 +3, 보스 +6', 8, 26, C.dim, { f: 's' });
    for (const n of D.TREE) { const x = 5 + n.x * 66, y = 44 + n.y * 50, own = META.nodes[n.id], can = !own && (!n.req || META.nodes[n.req]); if (n.req) P.rect(x + 31, y - 6, 2, 6, META.nodes[n.req] ? '#6ad06a' : '#3a3e66');
      P.panel(x, y, 64, 44, own ? '#2a4a3a' : can ? C.pan2 : '#1f2034', S.treeSel === n.id ? '#ffd23a' : own ? '#6ad06a' : C.hi); P.wrap(n.name, x + 4, y + 4, 58, own ? '#b8f0c0' : can ? '#fff' : C.dim, { f: 's' });
      if (own) P.text('열림', x + 32, y + 30, '#6ad06a', { a: 'c', f: 's' }); else { P.icon(can ? 'orig' : 'lock', x + 20, y + 31, 1, true); P.text(String(n.c), x + 30, y + 29, can ? C.c : C.dim, { f: 's' }); }
      P.hit(x, y, 64, 44, () => { S.treeSel = n.id; }); }
    const n = D.TREE.find(t => t.id === S.treeSel), y = 44 + 5 * 50 + 6; P.panel(5, y, W - 10, 70, C.pan);
    if (n) { const own = META.nodes[n.id], can = !own && (!n.req || META.nodes[n.req]); P.text(n.name, 12, y + 6, '#ffd23a', { f: 'b' }); P.wrap(n.d, 12, y + 21, W - 24, C.tx, { f: 's' });
      if (own) P.text('이미 열었습니다', 12, y + 48, '#6ad06a', { f: 's' }); else if (!can) P.text('앞 칸을 먼저 열어야 합니다', 12, y + 48, C.dim, { f: 's' }); else P.btn(12, y + 42, 110, 22, '열기 ' + n.c, { icon: 'orig', on: META.orig >= n.c, fn: () => { if (META.orig >= n.c) { META.orig -= n.c; META.nodes[n.id] = 1; save(); } } }); }
    else P.text('칸을 누르면 설명이 나옵니다', 12, y + 8, C.dim, { f: 's' });
    P.text('시험용', 8, H - 40, '#5a5c7c', { f: 's' }); P.btn(5, H - 28, 84, 22, '전부 열기', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { for (const t of D.TREE) META.nodes[t.id] = 1; save(); } }); P.btn(93, H - 28, 84, 22, '기원석 +20', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { META.orig += 20; save(); } }); P.btn(181, H - 28, 84, 22, '처음으로', { col: '#3a3e66', hi: '#555a8c', f: 's', fn: () => { META.nodes = {}; META.orig = 0; for (const t of D.TREE) if (t.c === 0) META.nodes[t.id] = 1; save(); } });
  }
  // ───── 그리기 한 바퀴
  function draw() {
    P.hits.length = 0; P.ctx.setTransform(1, 0, 0, 1, 0, 0); P.rect(0, 0, W, H, C.bg);
    if (S.screen === 'lobby') drawLobby(); else if (S.screen === 'tree') drawTree();
    else if (G) {
      const g = geo(); P.ctx.save(); P.ctx.beginPath(); P.ctx.rect(0, 0, W, g.bh); P.ctx.clip(); if (S.shake > S.t) P.ctx.translate(Math.round(rr(S.t * 60) * 4 - 2), 0);
      drawBg(); drawField(); P.ctx.restore(); drawHud(); drawPanel();
      if (S.drag && S.drag.moved) { const u = G.unit(S.drag.id); if (u) { drawChar(D.unitArt(u.fam, u.g, u.star, u.br).art, S.drag.x, S.drag.y + 14, { t: S.t, view: VIEW(), alpha: 0.85 }); } }
      if (S.banner) { const k = S.t - S.banner.t0; if (k > 1.6) S.banner = null; else { const w = P.tw(S.banner.s, 'b') + 16, y = HUD + 5; P.panel((W - w) >> 1, y, w, 18, '#22233c', S.banner.col); P.text(S.banner.s, W / 2, y + 4, S.banner.col, { a: 'c', f: 'b' }); } }
      if (!S.modal && G.phase === 'prep' && G.pending.length) S.modal = { type: G.pending[0].type };
      drawModal();
    }
  }
  // ───── 입력
  function at(x, y) { let best = null; for (const h of P.hits) if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h && (!best || h.z >= best.z)) best = h; return best; }
  function ptr(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function tryAbsorb(srcId, dstId) {
    const s = G.unit(srcId), d = G.unit(dstId); if (!s || !d || s === d) return; if (s.lock) { toast('잠긴 유닛은 먹일 수 없어요'); return; }
    const I = G.absorbInfo(s, d); if (I.kind === 'same') G.absorb(s.id, d.id, 'take'); else S.modal = { type: 'absorb', src: s.id, dst: d.id };
  }
  function down(e) { e.preventDefault(); if (window.SND5) SND5.init(); const p = ptr(e), h = at(p.x, p.y); S.pressed = h; if (h && h.fn && h.fn.unit && !S.modal && G && G.phase === 'prep') S.drag = { id: h.fn.unit, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false }; }
  function move(e) { if (!S.drag) return; const p = ptr(e); S.drag.x = p.x; S.drag.y = p.y; if (Math.abs(p.x - S.drag.sx) + Math.abs(p.y - S.drag.sy) > 6) S.drag.moved = true; }
  function up(e) {
    const p = ptr(e), h = at(p.x, p.y), d = S.drag; S.drag = null;
    if (d && G) {
      if (d.moved) { const tgt = h && h.fn && h.fn.unit; if (tgt && tgt !== d.id) tryAbsorb(d.id, tgt);
        else { let best = null, bd = 18 * 18; for (let l = 0; l < 3; l++) for (let c = 0; c < 4; c++) { const q2 = pos(D.SLOT_X[c], l), dd = (q2.x - p.x) ** 2 + (q2.y - 10 - p.y) ** 2; if (dd < bd) { bd = dd; best = { l, c }; } } if (best) G.moveUnit(d.id, best.l, best.c); }
      } else { if (S.feed && S.feed !== d.id) { const f = S.feed; S.feed = null; tryAbsorb(d.id, f); } else if (S.feed === d.id) S.feed = null; else S.modal = { type: 'info', id: d.id }; }
      return;
    }
    const pr = S.pressed; if (h && pr && h.x === pr.x && h.y === pr.y && h.w === pr.w && typeof h.fn === 'function') h.fn();
  }
  // ───── 시작
  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight, ar = Math.max(1.6, Math.min(2.2, vh / vw)); H = Math.round(W * ar); P.H = H; cv.width = W; cv.height = H;
    const s = Math.min(vw / W, vh / H); cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px'; P.ctx.imageSmoothingEnabled = false;
  }
  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; S.t += dt;
    if (G && G.phase === 'battle' && !S.modal) { S.acc += dt * S.speed; let n = 0; while (S.acc >= window.DT5 && n++ < 12) { S.acc -= window.DT5; G.tick(); pump(); if (G.phase !== 'battle') break; } }
    if (G) pump(); draw(); requestAnimationFrame(loop);
  }
  window.addEventListener('load', async () => {
    cv = document.getElementById('cv'); P.init(cv); resize(); window.addEventListener('resize', resize);
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { S.drag = null; });
    try { await Promise.all([document.fonts.load('11px Galmuri11'), document.fonts.load('bold 11px Galmuri11'), document.fonts.load('10px Galmuri9')]); } catch (e) { }
    if (window.NEW5) for (const k in NEW5) P.img(NEW5[k].src);
    for (const k in AN.chars) P.img(AN.chars[k].idle.src); if (window.DIR5) for (const k in DIR5) for (const v in DIR5[k]) P.img(DIR5[k][v].src);
    if (window.SND5) SND5.set(!META.mute);
    if (q.get('start')) startRun();
    window.S5 = S; window.UI5 = { startRun, geo, pos, cellRect, unitPos, at }; requestAnimationFrame(loop);
  });
})();
