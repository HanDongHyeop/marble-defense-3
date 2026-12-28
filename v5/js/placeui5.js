/* 전장에 놓는 아이템 화면(오너 2026-12-26 밤) — 규칙 = js/place5.js · 그림 = img/pl/(tools/bake_place5.py · PixelLab). 여기는 자리 · 순서 · 타이밍만.
   층: 구역 표시(길 = 초록 판 · 나무탑 = 돌 테두리 네 자리) → 바닥 것(지뢰 · 넝쿨 · 진흙) → [발 y 순서로 섞음: 유닛 · 몬스터 · 나무탑 · 바위 · 허수아비] · 탑 위 유닛은 언제나 자기 탑 바로 위 */
(function () {
  const D = window.D5, PL = D.PL, Z = window.PLACE5G; if (!PL || !PL.on || !Z) return; let B = null; const K = PL.K, SC = 0.5 * D.UNIT_SCALE;
  const AX = { tower: [48, 78], mine: [32, 36], thorn: [48, 50], mud: [48, 50], rock: [32, 57], doll: [32, 60] }, KS = { mine: 0.85 }, GR = { mine: 1, thorn: 1, mud: 1 }, DECK = 21.5, TOPY = { tower: 40, mine: 12, thorn: 14, mud: 12, rock: 30, doll: 33 }, HB = { tower: [23, 34, 12], mine: [15, 13, 12], thorn: [26, 14, 13], mud: [26, 13, 13], rock: [16, 30, 3], doll: [13, 32, 2] };
  const U = window.PLU = { bind(o) { B = o; setTimeout(() => { for (const k in Z) img(k); }, 900); }, GR };
  const img = k => B.P.img('img/pl/' + k + '.webp'), cl = v => Math.max(0, Math.min(1, v)), eb = k => { k = cl(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const st = id => { const m = B.S.pa || (B.S.pa = {}), g = B.G(); if (B.S.paG !== g) { B.S.paG = g; B.S.pa = {}; B.S.plq = []; return st(id); } return m[id] || (m[id] = {}); }, list = () => (B && B.G() && B.G().places) || [];
  /* 화면 자리: 탑은 길 바깥(좌우)에 그림 · 바위는 구르는 만큼 */
  const vis = (k, a, l) => K[k].zone === 'side' ? B.pos(a, l < 0 ? -PL.VIS : PL.VIS) : B.pos(a, l);
  /* 나무탑은 들고 있는 동안 손끝을 따라오고, 놓으면 제자리까지 미끄러짐(st().px · py = 지금 보이는 발 자리, 없으면 제자리) */
  const home = p => p.buy ? { x: p.hx, y: p.hy } : vis(p.k, p.a, p.l);
  const ppos = p => { const dg = B.S.pdrag; if (p.k === 'tower') { const a = st(p.id); if (a.px != null && B.G().phase === 'prep') return { x: a.px, y: a.py }; if (p.buy) return home(p); } if (dg && dg.id === p.id && dg.f) return { x: dg.x9, y: dg.y9 }; const bt = B.G().phase === 'battle'; if (bt && p.k === 'rock' && p.used === 1) return B.pos(Math.max(p.a, p.x - K.rock.v * Math.max(0, window.DT5 - (B.S.acc || 0))), p.l); return vis(p.k, bt && p.x != null ? p.x : p.a, p.l); };
  U.block = (x, y) => list().some(p => PL.UP[p.k] && Math.abs(ppos(p).x - x) < 27 && Math.abs(ppos(p).y - y) < 25);   /* 서 있는 물건 자리에는 유닛을 겹쳐 놓지 않음 */
  U.pos = ppos; U.vis = vis; const flip = p => p.k === 'tower' && (p.buy || st(p.id).px != null ? ppos(p).x < B.pos(0, 0).x : p.l < 0);
  /* 탑 위 유닛 자리(내려앉는 탑 · 떨어지는 몸까지). 탑과 상관없으면 null */
  U.upos = u => { if (!B) return null; if (u.tw) { const p = B.G().plOf(u.tw); if (!p) return null; const q = ppos(p), a = st(p.id), dy = a.in > B.S.t ? 0 : a.dy || 0; return { x: q.x + (flip(p) ? 0.8 : -0.8), y: q.y - DECK + dy }; }
    const f = B.S.pfall && B.S.pfall[u.id]; if (f) { const k = (B.S.t - f.t0) / 0.36; if (k >= 1 || k < 0) { delete B.S.pfall[u.id]; return null; } const g = B.pos(u.x, u.y); return { x: f.x + (g.x - f.x) * k, y: f.y + (g.y - f.y) * k * k - Math.sin(k * Math.PI) * 9 * (1 - k) }; } return null; };
  U.uy = u => { const p = u.tw && B.G().plOf(u.tw); return p ? ppos(p).y + 0.2 : null; };
  U.shw = p => p.k === 'tower' ? 50 : p.k === 'rock' ? 30 : 17;
  /* 맞는 자리: 탑 위 유닛을 때리면 탑 몸통 · 허수아비는 몸 가운데 */
  U.hit = id => { const G = B.G(), u = G.unit(id), p = u ? G.towerOf && G.towerOf(u) : G.plOf && G.plOf(id); if (!p || p.brk) return null; const q = ppos(p); return { p, x: q.x, y: q.y, my: q.y - (p.k === 'tower' ? 9 : 17) }; };
  function put(k, i, x, y, fl, al, sx, sy, rot) { const g = Z[k], a = img(k); if (!g || !a) return; const base = k.replace(/_.*/, ''), ol = /_ol$/.test(k) ? 1 : 0, s = SC * (KS[base] || 1), c = B.P.ctx, ax = AX[base][0] + ol, ay = AX[base][1] + ol, w = g[0], h = g[1], sm = c.imageSmoothingEnabled; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale((fl ? -1 : 1) * (sx || 1), sy || 1); c.globalAlpha *= al == null ? 1 : al; c.imageSmoothingEnabled = true; c.drawImage(a, i * w, 0, w, h, -ax * s, -ay * s, w * s, h * s); c.restore(); c.imageSmoothingEnabled = sm; }
  const anim = (k, t) => Math.floor(Math.max(0, t) * Z[k][3]) % Z[k][2], once = (k, t) => Math.min(Z[k][2] - 1, Math.floor(Math.max(0, t) * Z[k][3]));
  const drawP = p => { const S = B.S, t = S.t, a = st(p.id), q = ppos(p), bt = B.G().phase === 'battle', fl = flip(p); let x = q.x, y = q.y, al = 1, sx = 1, sy = 1, dy = 0; if (a.wait || a.in > t) return null;
    if (a.in != null && t - a.in < 0.5) { const k = t - a.in; if (k < 0.16) { const e = k / 0.16; dy = -46 * (1 - e * e); al = cl(e * 2.5); } else { const e = (k - 0.16) / 0.34, w = Math.sin(e * Math.PI * 1.6) * (1 - e); sx = 1 + 0.13 * w; sy = 1 - 0.13 * w; if (!a.landed) { a.landed = 1; B.snd('build'); B.sfx('b8_dust', x, y + 2, { sc: p.k === 'tower' || p.k === 'rock' ? 1.05 : 0.7, on: GR[p.k] ? undefined : p, at: y }); } } }
    if (a.pop != null && t - a.pop < 0.3) { const e = eb((t - a.pop) / 0.3); sx *= 0.4 + 0.6 * e; sy *= 0.4 + 0.6 * e; al = cl((t - a.pop) * 12); }
    if (a.hurt != null && t - a.hurt < 0.22 && !p.brk) { const k = (t - a.hurt) / 0.22; x += Math.sin(k * Math.PI * 5) * 1.1 * (1 - k); }
    a.dy = dy; y += dy; if (p.buy && !(S.pdrag && S.pdrag.moved)) y += Math.sin((t - p.t0) * 4) * 1.5; const on = p.buy || (S.pdrag && S.pdrag.id === p.id && (S.pdrag.f || (p.k === 'tower' && S.pdrag.moved))) ? 1 : S.ptip && S.ptip.id === p.id ? 0 : p.k === 'tower' && S.drag && S.drag.moved && !S.absorb && B.G().unit(S.drag.id) ? (S.drag.tw === p.id ? 1 : 0) : -1;
    if (on >= 0) put(p.k + '_ol', on, x, y, fl, on === 0 && S.drag ? 0.55 + 0.35 * Math.sin(t * 7) : 1, sx, sy);
    const k = p.k, go = (n, i, r) => put(n, i, x, y, fl, al, sx, sy, r);
    if (k === 'mine') { if (bt && p.used) go('mine_end', 0); else go('mine', bt ? anim('mine', t + x) : 0); }
    else if (k === 'thorn') { if (a.hit != null && t - a.hit < Z.thorn_hit[2] / Z.thorn_hit[3]) go('thorn_hit', once('thorn_hit', t - a.hit)); else go('thorn', anim('thorn', t + x)); }
    else if (k === 'mud') go('mud', anim('mud', t + x));
    else if (k === 'rock') { if (p.used === 1) go('rock_roll', Math.floor((p.rx || 0) / 9) % 8); else if (p.used === 2) go('rock_brk', once('rock_brk', t - (a.brk || 0))); else if (a.fix != null && t - a.fix < 0.4) go('rock_brk', Math.max(0, 6 - Math.floor((t - a.fix) / 0.4 * 7))); else go('rock', 0); }
    else { const n = k + '_brk'; if (p.brk) go(n, once(n, t - (a.brk || 0))); else if (a.fix != null && t - a.fix < 0.55) go(n, Math.max(0, Z[n][2] - 1 - Math.floor((t - a.fix) / 0.55 * Z[n][2]))); else go(k, k === 'doll' ? anim('doll', t) : 0); }
    if (!B.S.modal) { const h = HB[k]; B.P.hit(x - h[0], y - h[1], h[0] * 2, h[1] + h[2], { place: p.id }); }
    if (bt && !p.brk && p.mhp && (k === 'doll' || p.u || p.hp < p.mhp)) B.hpG(x, Math.round(k === 'doll' ? y - 40 : y + 9), k === 'doll' ? 24 : 32, 6, p.hp / p.mhp, 0);
    return q; };
  U.one = it => drawP(it.pl);
  /* 구역 표시(그린 초록 판을 아홉 조각으로 늘림) */
  function zone(x0, y0, x1, y1, al) { const a = img('zone'); if (!a) return; const c = B.P.ctx, g = Z.zone, s = 10, d = 7, w = g[0], h = g[1], X = [0, s, w - s, w], Y = [0, s, h - s, h], x = [x0, x0 + d, x1 - d, x1], y = [y0, y0 + d, y1 - d, y1], sm = c.imageSmoothingEnabled; c.save(); c.imageSmoothingEnabled = true; c.globalAlpha = al; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.drawImage(a, X[i], Y[j], X[i + 1] - X[i], Y[j + 1] - Y[j], x[i], y[j], x[i + 1] - x[i], y[j + 1] - y[j]); c.restore(); c.imageSmoothingEnabled = sm; }
  /* 나무탑 자리 = 돌 테두리(그린 그림 img/st/pad_<전장>.webp · tools/stage_bake5.py). 오너 2026-12-28: 늘 보이지 않고, 새로 사거나 옮기려고 들었을 때만 빈자리에 반투명으로. 층 = 배경 바로 위, 모든 몸 아래 */
  let PADN = null; const padImg = () => PADN && B.P.img('img/st/pad_' + PADN + '.webp');
  U.pads = n => { if (n) { PADN = n.replace('_b', ''); padImg(); } };   /* 지금 전장 이름만 받아 둠(그림을 미리 불러 첫 순간에 비지 않게) */
  const held = () => { const S = B.S, d = S.pdrag; return S.pbuy ? S.pbuy : d && d.moved && !d.f && (B.G().plOf(d.id) || {}).k === 'tower' ? B.G().plOf(d.id) : null; };
  function drawPads(dt) { const S = B.S, h = B.G().phase === 'prep' && !S.modal && held(), Q = S.pq || (S.pq = { k: 0, L: [] }); if (h) Q.L = PL.open(B.G(), h.id).map(o => Object.assign(o, { h: (Q.L.find(z => z.a === o.a && z.l === o.l) || {}).h || 0 })); Q.k = cl(Q.k + (h ? dt : -dt) / 0.16); if (!Q.k) { Q.L = []; return; }
    const im = padImg(), c = B.P.ctx, sm = c.imageSmoothingEnabled, d = S.pdrag; if (!im) return; c.save(); c.imageSmoothingEnabled = true;
    for (const o of Q.L) { const on = h && d && d.pad && d.pad.a === o.a && d.pad.l === o.l; o.h = cl(o.h + (on ? dt : -dt) / 0.1); const q = vis('tower', o.a, o.l), w = 50 * (1 + 0.1 * o.h), hh = w * im.height / im.width; c.globalAlpha = Q.k * (0.52 + 0.1 * Math.sin(S.t * 5) * (1 - o.h) + 0.48 * o.h); c.drawImage(im, q.x - w / 2, q.y - 3 - hh / 2, w, hh); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.45; c.drawImage(im, q.x - w / 2, q.y - 3 - hh / 2, w, hh); c.globalCompositeOperation = 'source-over'; }   /* 두 번째 = 같은 그림을 빛으로 얹음(어두운 전장에서도 보이게) */
    c.restore(); c.imageSmoothingEnabled = sm; }
  U.ground = () => { const S = B.S, G = B.G(), L = list(), dt = Math.min(0.05, Math.max(0, S.t - (S.pzL || 0))); S.pzL = S.t; if (!L.length && !S.pbuy) { S.pzA = 0; S.pq = null; return; } tick(dt); drawPads(dt); const dg = S.pdrag && S.pdrag.f && G.plOf(S.pdrag.id), k = dg ? dg.k : S.pzK && S.t < S.pzT ? S.pzK : null; if (k) S.pzN = k; S.pzA = Math.max(0, Math.min(1, (S.pzA || 0) + (k && G.phase === 'prep' ? dt : -dt) / 0.16));
    if (S.pzA > 0 && S.pzN) { const al = S.pzA * (0.86 + 0.14 * Math.sin(S.t * 5)); { const q0 = B.pos(PL.L1, 0), q1 = B.pos(PL.L0, 0), w = PL.LMAX * (B.pos(0, 1).x - B.pos(0, 0).x) + 15; zone(q0.x - w, q0.y - 13, q0.x + w, q1.y + 13, al); } }
    for (const p of L) if (GR[p.k]) drawP(p); };
  U.items = out => { for (const p of list()) if (!GR[p.k]) { const q = ppos(p); out.push({ y: q.y, pl: p, p: q }); } const b = B.S.pbuy; if (b && B.G().phase === 'prep') { const q = ppos(b); out.push({ y: q.y, pl: b, p: q }); } };
  function tick(dt) { const S = B.S, G = B.G(), q = S.plq || []; st('_'); if (q.length && !S.modal && S.tab !== 'shop' && !(S.shopK > 0.02)) { q.forEach((id, i) => { const p = G.plOf(id), a = st(id); if (p) { a.wait = 0; a.in = S.t + 0.12 + i * 0.18; a.landed = 0; if (p.k !== 'tower') { S.pzK = p.k; S.pzT = S.t + 1.7; } } }); const M = B.META(), last = G.plOf(q[q.length - 1]); if (last && !(M.plh & 1)) { M.plh = (M.plh || 0) | 1; B.toast('끌어서 놓을 자리를 바꿀 수 있어요', 'info'); B.save(); } if (q.some(id => (G.plOf(id) || {}).k === 'tower')) upHint(); S.plq = []; }
    if (S.pbuy && (S.modal || G.phase !== 'prep')) { S.pbuy = null; if (S.pdrag && S.pdrag.buy) S.pdrag = null; }
    for (const p of S.pbuy ? list().concat(S.pbuy) : list()) if (p.k === 'tower') { const a = st(p.id), d = S.pdrag, mine = d && d.id === p.id && d.moved; if (a.px == null) continue; const v = mine ? (d.pad ? vis('tower', d.pad.a, d.pad.l) : { x: d.fx, y: d.fy }) : home(p), e = 1 - Math.exp(-dt * (mine && !d.pad ? 45 : 20)); a.px += (v.x - a.px) * e; a.py += (v.y - a.py) * e; if (!mine && Math.hypot(v.x - a.px, v.y - a.py) < 0.4) a.px = a.py = null; }
    const dg = S.pdrag; if (dg && dg.f) { const p = G.plOf(dg.id); if (p) { const v = vis(p.k, dg.f.a, dg.f.l), e = Math.min(1, 0.35); dg.x9 += (v.x - dg.x9) * e; dg.y9 += (v.y - dg.y9) * e; } } }
  const upHint = () => { const M = B.META(); if ((M.plh || 0) & 2) return; M.plh = (M.plh || 0) | 2; B.toast('유닛을 끌어서 탑 위에 올리세요', 'info', 0.3); B.save(); };
  /* 나무탑 사기: 값은 자리에 놓는 순간에 치름 → 상점이 내려가고 탑이 길 앞에 떠서 기다림. 돌 테두리에 끌어 놓으면(또는 테두리를 누르면) 삼, 다른 곳이면 취소하고 상점으로 돌아감 */
  U.buy = i => { const S = B.S, G = B.G(), k = G.shop && G.shop.items[i]; if (k !== 'tower') return null; if (G.phase !== 'prep' || G.shop.sold[i] || G.ess < D.ITEM[k].p || G.plFull(k)) return false; const q = B.pos(70, 0); S.pbuy = { buy: 1, id: 'buy', k, i, u: null, hx: q.x, hy: q.y, t0: S.t }; const a = st('buy'); a.px = a.py = null; a.in = S.t + 0.14; a.landed = 0; S.ptip = null; B.tab(null); const M = B.META(); if (!((M.plh || 0) & 4)) { M.plh = (M.plh || 0) | 4; B.toast('돌 테두리로 끌어 놓으세요', 'info', 0.3); B.save(); } return true; };
  const unbuy = () => { B.S.pbuy = null; B.snd('thud'); B.tab('shop'); };
  const land = p => { const S = B.S, q = home(p), a = st(p.id), far = a.px != null && Math.hypot(a.px - q.x, a.py - q.y) > 8; a.in = null; B.later(far ? 0.16 : 0, () => { B.sfx('b8_dust', q.x, q.y + 2, { sc: 0.8, on: p, at: q.y }); B.snd('build'); }); S.dirty = true; };
  const buyAt = o => { const S = B.S, G = B.G(), b = S.pbuy, was = ppos(b); S.pbuy = null; if (!G.buy(b.i, { a: o.a, l: o.l })) { B.snd('thud'); return; } const p = G.places[G.places.length - 1], a = st(p.id); a.hand = 1; a.px = was.x; a.py = was.y; B.snd('coin'); land(p); upHint(); };
  const padAt = (x, y, id) => { let b = null, bd = 1; const L = PL.open(B.G(), id); for (const s of [-1, 1]) for (const a of PL.PADS) { const l = s * PL.SIDE, q = vis('tower', a, l), d = Math.hypot((x - q.x) / 30, (y - q.y + 2) / 27); if (d < bd) { bd = d; b = L.find(o => o.a === a && o.l === l) || 0; } } return b; };   /* null = 어느 자리도 아님 · 0 = 가장 가까운 자리가 차 있음(옆 빈자리로 새지 않음) */
  U.buyDown = p => { const S = B.S, b = S.pbuy; if (!b) return false; const q = ppos(b); if (Math.abs(p.x - q.x) < 30 && p.y > q.y - 58 && p.y < q.y + 20) { S.pdrag = { id: 'buy', buy: 1, sx: p.x, sy: p.y, moved: false, f: null }; return true; } const o = padAt(p.x, p.y, 'buy'); if (o) buyAt(o); else unbuy(); return true; };
  /* 손가락 */
  U.down = (id, p) => { const S = B.S; S.pdrag = { id, sx: p.x, sy: p.y, moved: false, f: null }; };
  U.move = p => { const S = B.S, d = S.pdrag, G = B.G(); if (!d || G.phase !== 'prep') return; const o = d.buy ? S.pbuy : G.plOf(d.id); if (!o) { S.pdrag = null; return; } if (!d.moved && Math.abs(p.x - d.sx) + Math.abs(p.y - d.sy) > 5) { d.moved = true; const q = ppos(o); if (o.k === 'tower') { const a = st(o.id); a.px = q.x; a.py = q.y; a.in = null; d.ox = q.x - d.sx; d.oy = q.y - d.sy; } else { d.x9 = q.x; d.y9 = q.y; } B.snd('card'); } if (!d.moved) return; if (o.k === 'tower') { d.fx = p.x + d.ox; d.fy = p.y + d.oy; const was = d.pad; d.pad = padAt(d.fx, d.fy, o.id); if (d.pad === null) d.pad = padAt(p.x, p.y, o.id); if (d.pad && !(was && was.a === d.pad.a && was.l === d.pad.l)) B.snd('card'); return; } const v = B.unpos(p.x, p.y + 8); d.f = PL.spot(G, o.k, v.a, v.l, o.id) || { a: o.a, l: o.l }; };
  U.up = () => { const S = B.S, d = S.pdrag, G = B.G(); S.pdrag = null; if (!d) return false; if (d.buy) { if (S.pbuy && d.moved) { if (d.pad) buyAt(d.pad); else unbuy(); } return true; } const o = G.plOf(d.id); if (!o) return true; if (d.moved && o.k === 'tower') { if (d.pad && G.plMove(o.id, d.pad.a, d.pad.l)) land(o); else B.snd('thud'); } else if (d.moved) { if (d.f) { G.plMove(o.id, d.f.a, d.f.l); st(o.id).in = null; B.sfx('b8_dust', vis(o.k, o.a, o.l).x, vis(o.k, o.a, o.l).y + 2, { sc: 0.6, on: GR[o.k] ? undefined : o, at: vis(o.k, o.a, o.l).y }); B.snd('build'); S.dirty = true; } } else if (S.tipWas !== 'p' + o.id) { S.ptip = { id: o.id, k: o.k, t0: S.t }; B.snd('card'); } return true; };
  U.towerAt = (x, y) => { for (const p of list()) if (p.k === 'tower') { const q = ppos(p); if (Math.abs(x - q.x) < 25 && y > q.y - 56 && y < q.y + 14) return p.id; } return null; };
  U.tips = mini => { const S = B.S, T = S.ptip; if (!T) return; const p = B.G().plOf(T.id); if (!p || !p.k) { S.ptip = null; return; } const q = ppos(p); T.x = q.x; T.y = q.y - TOPY[p.k] - (p.k === 'tower' && p.u ? 30 : 0); if (T.y < B.FY() + 44) T.y = q.y + 58; if (!mini(T, D.ITEM[p.k].name, D.ITEM[p.k].d, '#7ed06a')) S.ptip = null; };
  /* 사건 */
  U.ev = e => { const S = B.S, G = B.G(), p = G.plOf && G.plOf(e.p); if (e.t === 'pladd') { if (st(e.p).hand) return true; st(e.p).wait = 1; (S.plq || (S.plq = [])).push(e.p); return true; }
    if (e.t === 'plfix') { for (const id of e.ps) { const o = G.plOf(id); if (!o) continue; const a = st(id), q = vis(o.k, o.a, o.l); if (o.k === 'mine') a.pop = S.t + 0.1; else a.fix = S.t; a.brk = null; if (!GR[o.k]) B.sfx('b8_dust', q.x, q.y + 2, { sc: 0.7, on: o, at: q.y }); } B.snd('build'); return true; }
    if (!p) return /^p(l|dmg|burst|break|mine|thorn|mud|rock|bump|rend)/.test(e.t); const a = st(p.id), q = ppos(p);
    if (e.t === 'plup') { B.sfx('b8_dust', q.x, q.y - DECK + 2, { sc: 0.55, on: G.unit(e.u) || p, at: q.y }); B.snd('build'); }
    else if (e.t === 'pdmg') a.hurt = S.t;
    else if (e.t === 'pbreak') { a.brk = S.t; B.sfx('b8_dust', q.x, q.y + 3, { sc: p.k === 'tower' ? 1.5 : 1, on: p, delay: 0.12, at: q.y }); B.snd('thud'); S.shake = Math.max(S.shake || 0, S.t + 0.14); }
    else if (e.t === 'plfall') { (S.pfall || (S.pfall = {}))[e.u] = { t0: S.t, x: q.x, y: q.y - DECK }; const u = G.unit(e.u); B.later(0.36, () => { if (!u || u.dead) return; const g = B.uPos(u); B.sfx('b8_dust', g.x, g.y + 2, { sc: 0.7, on: u, at: g.y }); B.snd('thud'); }); }
    else if (e.t === 'pmine') { U.boom(q.x, q.y); if (e.v) B.flo(String(e.v), q.x, q.y - 46, '#ffc04a', true, 0.03); }   /* 한 번에 여럿이 맞으므로 숫자는 합쳐서 하나 */
    else if (e.t === 'plre') { a.pop = S.t; B.sfx('b8_dust', q.x, q.y + 2, { sc: 0.6, at: q.y }); B.snd('build'); }   /* 이중 뇌관: 지뢰가 다시 살아남 */
    else if (e.t === 'pburst') { B.sfx('gring', q.x, q.y + 2, { sc: 1.1 }); B.sfx('boom', q.x, q.y - 14, { sc: 1.1, at: q.y + 1 }); B.snd('boom'); }
    else if (e.t === 'pthorn') a.hit = S.t;
    else if (e.t === 'pmud') { const m = G.mons.find(x => x.id === e.m); if (m) { const g = B.mpos(m); B.sfx('b8_dust', g.x, g.y + 2, { sc: 0.55, a: 0.8, on: m, at: g.y }); } }
    else if (e.t === 'prock') { B.snd('thud'); for (let i = 0; i < 4; i++) B.later(0.12 + i * 0.16, () => { if (p.used !== 1) return; const g = ppos(p); B.sfx('b8_dust', g.x, g.y + 4, { sc: 0.75, on: p, under: 1, at: g.y }); }); }
    else if (e.t === 'pbump') { const m = G.mons.find(x => x.id === e.m); if (m) { const g = B.mpos(m); B.sfx('b8_knock', g.x, g.y + 2, { sc: 0.8, on: m }); B.snd('thud', 90); S.shake = Math.max(S.shake || 0, S.t + 0.1); } }
    else if (e.t === 'prend') { a.brk = S.t; B.sfx('b8_dust', q.x, q.y + 3, { sc: 1.05, on: p, delay: 0.1, at: q.y }); B.snd('thud'); }
    else return false; return true; };
  /* 지뢰 폭발: art_src/place_20261226/기준표.md 의 고른 안 */
  U.boom = (x, y) => { const o = d => ({ at: y + 1, delay: d || 0 }), S = B.S, F = U.BOOM || 'C';
    if (F === 'A') { B.sfx('gring', x, y + 1, { sc: 1.25 }); B.sfx('b8_waste_b30', x, y + 4, Object.assign(o(), { sc: 1.05 })); B.sfx('smoke', x, y + 2, Object.assign(o(0.22), { sc: 1.5, a: 0.85 })); }
    else if (F === 'B') { B.sfx('gring', x, y + 1, { sc: 1.25 }); B.sfx('myth_fire', x, y + 4, Object.assign(o(), { sc: 1.1 })); B.sfx('b8_dust', x, y + 3, Object.assign(o(0.08), { sc: 1.6 })); }
    else { B.sfx('gring', x, y + 1, { sc: 1.25 }); B.sfx('boom', x, y - 6, Object.assign(o(), { sc: 2.2 })); B.sfx('fire', x, y - 6, Object.assign(o(0.04), { sc: 1.4 })); B.sfx('smoke', x, y + 2, Object.assign(o(0.2), { sc: 1.5, a: 0.85 })); }
    B.snd('boom'); S.shake = Math.max(S.shake || 0, S.t + 0.22); B.hitStop(0.06); };
})();
