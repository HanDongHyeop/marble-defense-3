// 마블 디펜스 3 — PixelLab 새 그림 재생 층(2026-11-30). view3.js · fx3.js 위에 덮음
//   캐릭터: 정면 대기(반복) · 공격(한 번). 공격을 '시작할 때만' 좌우를 정함(오너 승인 시안 '좌우뒤집기_시안.html'):
//     발 기준 좌우 칸 폭 ¼ 안 = 정면 구역(보던 방향 유지 · 처음이면 그림 기본 방향) / 그보다 왼쪽 · 오른쪽이면 그쪽 /
//     반대로 바꾸려면 칸 폭 ⅖를 넘어가야 함(흔들림 방지) / 공격이 끝나고 0.6초 뒤 정면 대기로
//   공격 동작 빠르기 = 시뮬(act3.js)이 정한 값(최대 1.6배). 다음 공격이 오면 마무리 구간을 자르고 다시 시작
//   몬스터: 걷는 방향에 따라 앞(아래로) · 옆(오른쪽 그림, 왼쪽이면 뒤집기) · 뒤(위로), 맞으면 하얗게 번쩍 + 살짝 밀림 + 피격 동작
//     [차분하게 2026-11-30 오너 "몬스터 모션 50~60% 줄여 달라 · 크기 말고 흔들림 과장"] 흔들림은 약 45%만 남김(js/anim3_calm.js · tools/bake_calm.py):
//       걷기 = 프레임마다 깡충 높이 · 좌우 흔들림을 되돌림(그림자는 제자리) · 재생 0.85배 / 맞기 = 가장 크게 젖히는 장을 빼고 남은 장도 덜 젖히게 / 밀림 5→2.2px
//       끄기(비교용): 주소에 ?calm=0
//   이펙트: 공격 이펙트(fx_*)는 동작의 시작 장에 그 캐릭터의 발사/타격 자리에서, 타격 이펙트(hit_*)는 맞는 순간 몬스터의 맞는 자리에서
//     불 계열 폭발은 몸 뒤에 · 앞으로 조금 밀어 · 4~5단계는 줄여 그림(몸을 가리지 않게) / 서리 꼬리는 0.75초로 자름 / 타격 1단계는 크게
//   그림 = img/px/anim · img/px/fx2 시트(tools/bake_anim.py · 재생 표 js/anim3.js). 시트를 못 받았으면 정지 그림으로(아이폰: 오프스크린 캔버스 없음)
(function (root) {
  const R = root.Renderer && root.Renderer.prototype, A3 = root.ANIM3, G = root.GEOM;
  if (!R || !A3) return;
  try { if (new URLSearchParams(location.search).get('anim3') === '0') return; } catch (e) { }   // 끄기(비교 · 문제 생길 때): ?anim3=0
  const TAU = Math.PI * 2, SPR = 0.52, OUT = '#1d1b3a';
  // [크기 키우기 2026-11-30 오너 "타일 대비 캐릭터가 좀 작다"] 모든 등급 같은 배율(머리 위 표시 · 등급 테두리 · 이펙트 · 발사 자리는 charScale을 따라 같이 커짐)
  //   비교용 주소 ?csz=1.2 · 1.3 / 발 위치 = geom3.js MAPS.foot(판석 윗면 안) · 검사 tools/qa_feet3.py
  let CHAR_K = 1.25;
  try { const q = parseFloat(new URLSearchParams(location.search).get('csz')); if (q > 0.5 && q < 2) CHAR_K = q; } catch (e) { }
  root.CHAR_K = CHAR_K;
  let CALM = root.ANIM3_CALM || null;
  try { if (new URLSearchParams(location.search).get('calm') === '0') CALM = null; } catch (e) { }
  const MON_KEEP = CALM ? CALM.keep : 1;   // 코드로 더하는 몬스터 흔들림(밀림 · 숨쉬기)도 같은 몫만 남김
  const FAM = { fire: 'fire', gatling: 'mech', bolt: 'storm', ice: 'frost', light: 'knight', corrode: 'demon', combo: 'mage' };
  const GRADE = { 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5 };
  const CONCEPT = { 1: 'meadow', 2: 'snow', 3: 'volcano', 4: 'meadow', 5: 'snow', 6: 'volcano' };
  const GC = ['', ['#eceae6', '#aaa69e'], ['#a8d4ff', '#4a90e0'], ['#d8b0ff', '#8a4ae0'], ['#ffd27a', '#f08a1a'], ['#ff9aa8', '#e0304a']];
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const keyOf = tw => (FAM[tw.type] || 'fire') + '_' + (GRADE[tw.tier] || 1);
  const BACK_FX = { fire: 1 };          // 몸 뒤에 그리는 공격 이펙트(입 앞 폭발이 몸을 가림 — 이펙트 보고서 1번)
  const FX_MUL = { fire_4: 0.85, fire_5: 0.8 };
  const FX_PUSH = { fire: 10 };          // 앞으로 미는 거리(무대 px)
  const FX_MAXT = { frost: 0.75 };       // 서리 꼬리(최대 1.33초) 자르기
  const HIT_MUL = { 1: 1.45, 2: 1.2 };   // 타격 1 · 2단계는 크게(보고서 3번)
  // 새 몬스터 종류 → 그림 이름 · 크기
  const NEWPIC = { acorn: ['acorn', 52], pebble: ['acorn', 30], shield: ['shield', 60], snowball: ['snowball', 48], mirror: ['mirror', 58], balloon: ['balloon', 56], brazier: ['brazier', 60] };

  R.sheet = function (A) { return A ? this.pic('S_' + A.src, A.src) : null; };
  // 시트 한 칸 그리기 — 원점 = 발 기준점(또는 이펙트 기준점). sc = 원래 크기(4배 그림) px → 무대 px
  R.cell = function (c, A, fi, sc, im) {
    im = im || this.sheet(A); if (!im) return false;
    const n = A.order.length, cell = A.order[Math.max(0, Math.min(n - 1, fi))], k = A.k || 1, cw = A.w * k, ch = A.h * k;
    c.drawImage(im, (cell % A.cols) * cw, Math.floor(cell / A.cols) * ch, cw, ch, -A.ax * sc, -A.ay * sc, A.w * sc, A.h * sc);
    return true;
  };
  const baseAllySize = R.allySize;
  R.allySize = function (tier) { return baseAllySize.call(this, tier) * CHAR_K; };
  // 발밑 빛 · 고리 크기(칸 크기를 따라감 — 판석 윗면 밖으로 안 나가게). cy = 발 기준점에서 위로
  R.groundGeo = function () { const s = G.CFG.cell || 100; return { rx: s * 0.38, ry: s * 0.11, cy: 6, glowRx: s * 0.405, glowRy: s * 0.12 }; };
  R.charScale = function (tw) { const ch = A3.chars[keyOf(tw)]; return this.allySize(tw.tier) * SPR / ((ch && ch.canvas) || 208); };
  // 판이 뜨면 그 판의 컨셉 몬스터 · 덱 캐릭터 시트를 미리 받음(아직 못 받은 동안은 정지 그림)
  R.preload3 = function (game) {
    if (this._pre3 === game) return; this._pre3 = game;
    const cpt = CONCEPT[game.chapter || 1] || 'meadow';
    for (const n in A3.mons) if (n.indexOf(cpt + '_') === 0) for (const an of ['move_south', 'move_east', 'move_north', 'hit_east']) this.sheet(A3.mons[n][an]);
    const deck = game.deck || Object.keys(FAM);
    for (const ty of deck) { const f = FAM[ty]; if (!f) continue; for (let g = 1; g <= 5; g++) { const ch = A3.chars[f + '_' + g]; if (ch) { this.sheet(ch.idle); this.sheet(ch.attack); } const fx = A3.fx[f + '_' + g]; if (fx) this.sheet(fx); const h = A3.hit[f + '_' + g]; if (h) this.sheet(h); const pj = A3.proj && A3.proj[f + '_' + g]; if (pj) this.sheet(pj); } }
  };
  const baseFrame = R.frame;
  R.frame = function (game, dt, ui) { if (game) this.preload3(game); return baseFrame.call(this, game, dt, ui); };

  // ------------------------------------------------------------------ 캐릭터 상태
  R.ally3 = function (id) { const s = this.ast || (this.ast = {}); return s[id] || (s[id] = { mode: 'idle', face: 0, t0: 0, spd: 1, end: -9 }); };
  // 공격 시작: 좌우 정하기(정면 구역 ¼ · 바꾸기 문턱 ⅖) → 동작 다시 시작(타격 장 전이면 이어서)
  R.atkStart = function (game, e) {
    const t = game.tiles[e.i], tw = t && t.tower; if (!tw) return;
    const st = this.ally3(tw.id), ch = A3.chars[keyOf(tw)]; if (!ch) return;
    const p = this.drawPos(game, e.i, tw), cs = G.CFG.cell || 100, dx = e.tx - p[0], DZ = cs * 0.25, HY = cs * 0.4;
    let f = st.face || 0;
    if (Math.abs(dx) <= DZ) f = f || (ch.face || 1);
    else if (f === 1 && dx < 0 && dx > -HY) f = 1;
    else if (f === -1 && dx > 0 && dx < HY) f = -1;
    else f = dx < 0 ? -1 : 1;
    if (st.mode === 'atk') { const fi = Math.floor((this.time - st.t0) * st.spd * ch.attack.fps); if (fi < ch.attack.hit) return; }   // 아직 타격 전 → 이어서
    st.face = f; st.mode = 'atk'; st.t0 = this.time; st.spd = e.spd || 1; st.fxDone = false; st.key = keyOf(tw);
  };
  // 발사 · 타격 자리(무대 좌표): 공격 그림 안의 점을 보는 방향에 맞춰 옮김
  R.relPoint = function (game, i) {
    const t = game.tiles[i], tw = t && t.tower; if (!tw) return null;
    const ch = A3.chars[keyOf(tw)]; if (!ch) return null;
    const a = ch.attack, st = this.ally3(tw.id), sc = this.charScale(tw), p = this.drawPos(game, i, tw);
    const flip = st.face && st.face !== (ch.face || 1) ? -1 : 1;   // drawAlly의 그림 뒤집기와 같은 규칙
    return [p[0] + flip * (a.px - a.ax) * sc, p[1] - 3 + (a.py - a.ay) * sc];
  };
  R.muzzle = function (game, i) { return this.relPoint(game, i); };   // fx3 탄 그리기가 쓰는 발사 위치

  // ------------------------------------------------------------------ 사건
  const prevConsume = R.consume;
  R.consume = function (game, events, A) {
    if (!this.face) { this.face = {}; this.fx3 = []; this.trail = {}; this.lvSeen = {}; this.lvPop = {}; }
    if (!this.fx2) this.fx2 = [];
    const rest = [];
    for (const e of events) {
      if (e.ev === 'atk') { this.atkStart(game, e); continue; }
      if (e.ev === 'fire') {
        if (!game.act3) this.atkStart(game, Object.assign({ spd: 1 }, e));   // 동작 타이밍을 끈 판(?act3=0)은 쏘는 순간 시작
        if (A && A.fire) A.fire(e.type, e.tier);
        continue;
      }
      if (e.ev === 'impact') { this.hit3(game, e); continue; }
      if (e.ev === 'heal') { this.fx2.push({ k: 'heal', x: e.x, y: e.y, t0: this.time, life: 0.8 }); continue; }
      if (e.ev === 'healed') { this.say('+', '#7dff8a', e.x, e.y - 50, 0.7, 26); continue; }
      if (e.ev === 'guardBlock') { this.ring(e.x, e.y, 30, '#bff0ff', 0.35, 5); this.say('막음!', '#d8f6ff', e.x, e.y - 30, 0.7, 20); continue; }
      if (e.ev === 'shieldBreak') { for (let n = 0; n < 6; n++) this.shard(e.x, e.y); this.say('방패 깨짐!', '#ffe9a8', e.x, e.y - 34, 0.9, 22); continue; }
      if (e.ev === 'balloonPop') { this.burst(e.x, e.y - 24, 26, '#ff8a3a'); continue; }
      if (e.ev === 'acornSplit') { this.burst(e.x, e.y - 12, 18, '#c8b48a'); continue; }
      rest.push(e);
    }
    return prevConsume.call(this, game, rest, A);
  };
  // 맞는 순간: 몬스터 맞는 자리(보고서 표) + 타격 이펙트 + 밀림
  R.monInfo = function (game, m) {
    const cpt = CONCEPT[(game && game.chapter) || 1] || 'meadow', kind = m.kind, np = NEWPIC[kind];
    if (np) return { name: cpt === 'meadow' || cpt === 'snow' || cpt === 'volcano' ? (kind === 'acorn' || kind === 'pebble' || kind === 'shield' ? 'meadow_' : kind === 'snowball' || kind === 'mirror' ? 'snow_' : 'volcano_') + np[0] : null, size: np[1] };
    const boss = !!m.boss, base = boss ? 'boss' : kind === 'fast' || kind === 'mini' || kind === 'ember' ? 'fast' : kind === 'giant' || kind === 'elite' ? 'giant' : 'normal';
    const lv = this.monLv(game, m);
    let size = boss ? 124 : base === 'giant' ? 78 : base === 'fast' ? 54 : 58;   // 거인 84 → 78(2026-11-30 길 폭 54에 비해 너무 넓어 조금 줄임)
    if (kind === 'mini') size *= 0.72; if (kind === 'ember') size *= 0.6; if (kind === 'splitter') size *= 0.86; if (kind === 'goldmon') size *= 0.9;
    size *= 1 + (lv - 1) * 0.06;
    return { name: cpt + '_' + base + (boss ? '' : '_' + lv), size, base, lv };
  };
  R.hit3 = function (game, e) {
    if (e.x == null) return;
    const m = e.mid != null ? game.monsters.find(q => q.id === e.mid) : null;
    const f = FAM[e.type] || 'fire', g = GRADE[e.tier] || 1, H = A3.hit[f + '_' + g];
    let x = e.x, y = e.y, sc = 0.3, ax = null;
    if (e.i != null && game.tiles[e.i] && game.tiles[e.i].tower) ax = this.drawPos(game, e.i, game.tiles[e.i].tower)[0];
    if (m) {
      const mi = this.monInfo(game, m), M = A3.mons[mi.name], hp = A3.monHit[mi.name], at = this.monAt(game, m) || [m.x, m.y];
      if (M) { sc = mi.size * (m.kind === 'snowball' && game.growK ? 1 + 0.5 * game.growK(m) : 1) / M.canvas; const fromLeft = ax == null || ax < m.x, pt = hp ? (e.melee ? (fromLeft ? hp.melee_from_left : hp.melee_from_right) : hp.ranged) : [0, -100]; x = at[0] + pt[0] * sc; y = at[1] + 3 + pt[1] * sc; }
      const ms = this.mst3(m.id); ms.kick = ax == null ? 0 : (ax < m.x ? 1 : -1); ms.kickT = this.time; if (this.time - (ms.hitStart || -9) > 1.0) ms.hitStart = this.time;
    }
    if (!H || this.fx2.length > 70) return;
    const flip = ax != null && ax > x;
    this.fx2.push({ k: 'hit', A: H, x, y, sc: sc * (HIT_MUL[g] || 1), flip, t0: this.time, life: H.order.length / H.fps });
  };
  // 몬스터를 그리는 자리(2026-11-30): 규칙 좌표(m.x · m.y)는 그대로 두고, 화면에서만 길 가운데 쪽으로 당겨 발 · 그림자가 길(폭 54) 안에 들게.
  //   세로 길 = 좌우로 비켜 선 만큼을 '길 반폭 − 1 − 발 반폭'까지만, 가로 길 = 아래로 비켜 선 만큼을 '길 반폭 − 1 − 발 아래 끝'까지만. 발이 길보다 넓으면 가운데로.
  //   발 폭 표 = js/anim3_foot.js(tools/bake_foot.py) · 검사 tools/qa_feet3.py
  const FOOT3 = root.ANIM3_FOOT || {}, HALF = (G.CFG.RW || 54) / 2 - 1;
  R.monAt = function (game, m) {
    if (!m || m.kind === 'truck' || m.f == null) return null;
    const mi = this.monInfo(game, m), F = mi.name && FOOT3[mi.name], M = mi.name && A3.mons[mi.name]; if (!F || !M) return null;
    const sc = mi.size * (m.kind === 'snowball' && game.growK ? 1 + 0.5 * game.growK(m) : 1) / M.canvas;
    const c = G.lanePx(m.f, 0, m.lane), dx = m.x - c[0], dy = m.y - c[1];
    if (Math.abs(c[3]) > Math.abs(c[2])) { const lim = Math.max(0, HALF - F[0] * sc); return [c[0] + Math.max(-lim, Math.min(lim, dx)), m.y]; }
    const lim = Math.max(0, HALF - 3 - F[1] * sc); return [m.x, c[1] + Math.max(-HALF, Math.min(lim, dy))];
  };
  R.mst3 = function (id) { const s = this.mst || (this.mst = {}); return s[id] || (s[id] = { hitStart: -9, kickT: -9, kick: 0 }); };

  // ------------------------------------------------------------------ 캐릭터 그리기
  const fxPush = (self, game, t, tw, ch, st, sc, x, y, flip) => {
    const fx = A3.fx[keyOf(tw)]; if (!fx || st.fxDone) return;
    st.fxDone = true;
    const f = FAM[tw.type], a = ch.attack, s = (FX_MUL[keyOf(tw)] || 1);
    const px = x + flip * ((a.px - a.ax) * sc + (FX_PUSH[f] || 0)), py = y + (a.py - a.ay) * sc;
    self.fx2.push({ k: 'fx', A: fx, x: px, y: py, sc: sc * s, flip: flip < 0, t0: self.time, life: Math.min(FX_MAXT[f] || 9, fx.order.length / fx.fps), full: fx.order.length / fx.fps, back: BACK_FX[f] ? tw.id : null });
  };
  R.drawAlly = function (c, game, t, hi) {
    if (!this.face) { this.face = {}; this.fx3 = []; this.trail = {}; this.lvSeen = {}; this.lvPop = {}; }
    if (!this.fx2) this.fx2 = [];
    const tw = t.tower, T = this.time, pos = this.drawPos(game, t.i, tw), x = pos[0], y = pos[1], size = this.allySize(tw.tier);
    const f = FAM[tw.type] || 'fire', g = GRADE[tw.tier] || 1, ch = A3.chars[keyOf(tw)], st = this.ally3(tw.id);
    const drg = this.drag && this.drag.from === t.i;
    const pop = this.pop[tw.id] != null ? T - this.pop[tw.id] : 9;
    let oy = 0, sx = 1, sy = 1;
    if (pop >= 0 && pop < 0.35) { const k = pop / 0.35, b = Math.sin(k * Math.PI); sx = 1 + b * 0.22; sy = 1 - b * 0.14; if (k < 0.25) { sx *= 0.6 + k * 1.6; sy *= 0.6 + k * 1.6; } }
    const dis = game.disabled ? game.disabled(t.i) : false, stop = game.t < (t.stopUntil || 0);
    const col = GC[g][1];
    const GG = this.groundGeo();
    if (drg) { oy -= 14; sx *= 1.1; sy *= 1.1;
      if (this.drag.moveTo != null) { const h = G.tiles[this.drag.moveTo].tower, hy = h[1] + G.CFG.FOOT - GG.cy, b = 0.5 + 0.5 * Math.sin(T * 9); c.save(); c.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * b) + ')'; c.lineWidth = 4; c.setLineDash([10, 7]); c.lineDashOffset = -T * 30; c.beginPath(); c.ellipse(h[0], hy, GG.rx, GG.ry, 0, 0, TAU); c.stroke(); c.restore(); } }
    // 합칠 짝 표시(fx3와 같음)
    const src = this.drag ? this.drag.from : this.sel, mate = game.dragMode && src != null && src !== t.i && game.canMerge(src, t.i), tgt = this.drag && this.drag.target === t.i;
    if (mate) { const b = 0.5 + 0.5 * Math.sin(T * 9); oy -= 3 * b; c.save(); c.strokeStyle = rgba(tgt ? '#ffffff' : GC[g][0], tgt ? 1 : 0.55 + 0.4 * b); c.lineWidth = tgt ? 6 : 4; c.beginPath(); c.ellipse(x, y - GG.cy, GG.rx - 3 + 3 * b + (tgt ? 3 : 0), GG.ry - 1 + b + (tgt ? 1 : 0), 0, 0, TAU); c.stroke(); c.restore(); }
    // 발밑 등급 빛(그림자는 그림 안에 있음 — 들었을 때만 옅은 그림자)
    c.save();
    if (drg || !ch) { c.fillStyle = 'rgba(20,10,30,' + (drg ? 0.16 : 0.26) + ')'; c.beginPath(); c.ellipse(x, y - 4, GG.rx * (drg ? 0.6 : 0.75), GG.ry * 0.7, 0, 0, TAU); c.fill(); }
    if (g >= 2) { const gl = c.createRadialGradient(x, y - GG.cy, 2, x, y - GG.cy, GG.glowRx); gl.addColorStop(0, rgba(col, g >= 4 ? 0.6 : 0.4)); gl.addColorStop(1, rgba(col, 0)); c.fillStyle = gl; c.beginPath(); c.ellipse(x, y - GG.cy, GG.glowRx, GG.glowRy, 0, 0, TAU); c.fill(); }
    if (g >= 4) {
      c.strokeStyle = rgba(GC[g][0], 0.9); c.lineWidth = 3; c.setLineDash([9, 7]); c.lineDashOffset = -T * 34; c.beginPath(); c.ellipse(x, y - GG.cy, GG.rx, GG.ry, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      if (g >= 5) for (let k = 0; k < 3; k++) { const a = T * 1.6 + k * TAU / 3, px = x + Math.cos(a) * GG.rx, py = y - GG.cy + Math.sin(a) * GG.ry - 10 * Math.abs(Math.sin(T * 2 + k)); this.star(c, px, py, 4, '#fff2b0'); }
    }
    c.restore();
    // 동작 고르기
    const sc = this.charScale(tw);
    let A = ch ? ch.idle : null, fi = 0, flip = 1, top = 62;
    if (ch) {
      if (st.mode === 'atk' && st.key === keyOf(tw)) {
        const e = (T - st.t0) * st.spd * ch.attack.fps; fi = Math.floor(e);
        if (fi >= ch.attack.order.length) { st.mode = 'idle'; st.end = T; }
        else A = ch.attack;
      } else if (st.mode === 'atk') st.mode = 'idle';   // 합쳐져 다른 캐릭터가 됨
      if (A === ch.idle) fi = Math.floor((T + (tw.id % 7) * 0.37) * ch.idle.fps) % ch.idle.order.length;
      const def = ch.face || 1, showDir = st.mode === 'atk' || T - st.end < 0.6;
      flip = showDir && st.face && st.face !== def ? -1 : 1;
      if (A === ch.attack && fi >= (A3.fx[keyOf(tw)] ? A3.fx[keyOf(tw)].start : 99)) fxPush(this, game, t, tw, ch, st, sc, x, y - 3 + oy, flip);
      top = (ch.idle.ay - 14) * sc;
    }
    if (dis || stop) A = ch ? ch.idle : A, fi = 0;
    const auH = size * 0.62; this.gradeAura(c, x, y - 4 + oy, g, auH, t.i, false);
    // 몸 뒤 이펙트(불 계열 폭발)
    for (const e of this.fx2) if (e.back === tw.id) this.drawFx2One(c, e);
    c.save(); c.translate(x, y - 3 + oy); c.scale(flip * sx, sy);
    if (dis || stop) { c.globalAlpha = 0.75; c.filter = 'grayscale(0.85) brightness(0.8)'; }
    let ok = A && this.cell(c, A, fi, sc);
    if (!ok) {   // 시트를 아직 못 받음 → 정지 그림(+ 등급 테두리)
      const im = this.allyPic(tw.type, tw.tier), ol = im ? this.olPic(tw.type, tw.tier, false) : null;
      if (im) { const w = size * SPR, h = w * im.naturalHeight / im.naturalWidth; if (ol) c.drawImage(ol, -w / 2, -h * 0.94 + 1, w, h); c.drawImage(im, -w / 2, -h * 0.94 + 1, w, h); }
    }
    c.filter = 'none';
    c.restore();
    this.gradeAura(c, x, y - 4 + oy, g, auH, t.i, true);
    if (drg) { const b = Math.abs(Math.sin(T * 6)) * 8, ax = x, ay = y - 4 + oy - top - 44 - b; c.save(); c.lineJoin = 'round'; c.fillStyle = '#ffe14a'; c.strokeStyle = OUT; c.lineWidth = 5; c.beginPath(); c.moveTo(ax - 15, ay - 12); c.lineTo(ax + 15, ay - 12); c.lineTo(ax, ay + 8); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    if (this.lvSeen[tw.id] !== tw.tier) { if (this.lvSeen[tw.id] != null) this.lvPop[tw.id] = T; this.lvSeen[tw.id] = tw.tier; }
    this.lvBadge(c, x, y - 4 + oy - top - 6, g, T - (this.lvPop[tw.id] != null ? this.lvPop[tw.id] : -9), t.i);
    if (tw.tier === 5 && game.mythState && !game.dragMode) {
      const s2 = game.mythState(t.i), k = s2 ? s2.gauge : 0, bw = 58, by = y + 10;
      c.fillStyle = 'rgba(20,14,30,0.75)'; this.rr(c, x - bw / 2 - 2, by - 2, bw + 4, 10, 5); c.fill();
      c.fillStyle = k >= 1 ? (Math.sin(T * 8) > 0 ? '#ffe14a' : '#ff8a3a') : '#ff9a3a'; if (k > 0.04) { this.rr(c, x - bw / 2, by, bw * k, 6, 3); c.fill(); }
    }
    if (t.occ) { c.fillStyle = 'rgba(80,20,40,0.55)'; this.rr(c, x - 44, y - 96, 88, 96, 18); c.fill(); }
    if (t.warn) { const k = Math.max(0, (t.warn.until - game.t) / 15); c.strokeStyle = '#ff4a4a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y - 44, 50, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); }
  };
  // 합쳐지며 사라지는 아군: 대기 첫 장
  R.drawGhost = function (c, gh) {
    const a = Math.min(1, (this.time - gh.t) / (gh.life || 0.2)), tw = { type: gh.type, tier: gh.tier }, ch = A3.chars[keyOf(tw)];
    c.save(); c.globalAlpha = 1 - a * 0.6; c.translate(gh.x, gh.y - 3); c.scale(1 - a * 0.3, 1 - a * 0.3);
    if (!(ch && this.cell(c, ch.idle, 0, this.charScale(tw)))) { const im = this.allyPic(gh.type, gh.tier), size = this.allySize(gh.tier); if (im) { const w = size * SPR, h = w * im.naturalHeight / im.naturalWidth; c.drawImage(im, -w / 2, -h * 0.92, w, h); } }
    c.restore();
  };

  // ------------------------------------------------------------------ 몬스터 그리기
  const baseMon = R.drawMonster;
  R.drawMonster = function (c, game, m) {
    if (m.kind === 'truck') return baseMon.call(this, c, game, m);
    const mi = this.monInfo(game, m), M = mi.name && A3.mons[mi.name];
    if (!M) return baseMon.call(this, c, game, m);
    const T = this.time, boss = !!m.boss, ms = this.mst3(m.id);
    const grow = m.kind === 'snowball' && game.growK ? 1 + 0.5 * game.growK(m) : 1;
    const size = mi.size * grow, sc = size / M.canvas;
    const stunned = game.t < m.stunUntil, frozen = game.t < (m.frozenUntil || 0);
    const d = G.laneDir(m.f, m.dir || 1, m.lane);
    // 방향: 위 · 아래로 더 많이 가면 뒤 · 앞, 아니면 옆(오른쪽 그림 · 왼쪽이면 뒤집기)
    let an = Math.abs(d[1]) > Math.abs(d[0]) * 1.2 ? (d[1] > 0 ? 'move_south' : 'move_north') : 'move_east';
    let flip = an === 'move_east' ? (d[0] < 0 ? -1 : 1) : 1;
    if (an === 'move_east') ms.side = flip; else if (ms.side == null) ms.side = 1;
    const hitAge = T - ms.hitStart, CM = CALM && CALM.mons[mi.name], CH = CM && CM.hit_east;
    let A = M[an], fi, ox = 0, oy = 0, clipY = null;
    const hitN = M.hit_east ? (CH ? CH.pick.length : M.hit_east.order.length) : 0;
    if (M.hit_east && hitAge >= 0 && hitAge < Math.min(0.5, hitN / M.hit_east.fps)) {
      A = M.hit_east; const k = Math.floor(hitAge * A.fps); fi = CH ? CH.pick[k] : k; if (CH) ox = CH.ox[k] || 0;
      flip = an === 'move_east' ? flip : (ms.kick > 0 ? -1 : 1);
    } else {
      const CW = CM && CM[an];
      fi = stunned || frozen ? 0 : Math.floor((T * (CW ? CW.fps : A.fps)) + m.id * 1.7) % A.order.length;
      if (CW) { ox = CW.ox[fi] || 0; oy = CW.oy[fi] || 0; clipY = CW.clip; }
    }
    const kAge = T - ms.kickT, kx = kAge < 0.15 ? ms.kick * 5 * MON_KEEP * (1 - kAge / 0.15) : 0;
    const ghost = m.stealth && game.t >= (m.revealUntil || 0);
    const hitK = Math.max(0, 1 - (game.t - (m.hitT || -9)) * 8);
    const x = m.x, y = m.y;
    c.save();
    if (ghost) c.globalAlpha = 0.45;
    c.translate(x + kx, y + 3); c.scale(flip, 1);
    const im = this.sheet(A);
    // 몸 그리기: 프레임별 되돌림(ox · oy). oy가 있으면 그림자 줄(clipY) 아래는 제자리, 위(몸)만 내림
    const paint = () => {
      if (oy && clipY != null) {
        const cy = clipY * sc;
        c.save(); c.beginPath(); c.rect(-4000, cy, 8000, 4000); c.clip(); c.translate(ox * sc, 0); this.cell(c, A, fi, sc, im); c.restore();
        c.save(); c.beginPath(); c.rect(-4000, cy - 4000, 8000, 4000); c.clip(); c.translate(ox * sc, oy * sc); this.cell(c, A, fi, sc, im); c.restore();
      } else if (ox) { c.save(); c.translate(ox * sc, 0); this.cell(c, A, fi, sc, im); c.restore(); }
      else this.cell(c, A, fi, sc, im);
    };
    if (im) { paint(); if (hitK > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (ghost ? 0.45 : 1) * hitK * 0.7; paint(); } }
    else { c.scale(flip, 1); c.translate(0, -3); const st = boss ? this.bossPic(CONCEPT[game.chapter || 1] || 'meadow') : this.pic('mS_' + mi.name, 'v3/img/px/mon/' + mi.name + '.png'); if (st) { const w = size, h = w * st.naturalHeight / st.naturalWidth; c.drawImage(st, -w / 2, -h * 0.9, w, h); } }
    c.restore();
    // 상태 표식
    const top = size * 0.95;
    if (m.guard) { const b = 0.5 + 0.5 * Math.sin(T * 6 + m.id); c.save(); c.strokeStyle = 'rgba(170,235,255,' + (0.55 + 0.35 * b) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - size * 0.42, size * 0.55, size * 0.52, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(170,235,255,0.12)'; c.fill(); c.restore(); }
    if (m.kind === 'barrier' && !boss) { c.strokeStyle = 'rgba(140,220,255,0.75)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - size * 0.42, size * 0.56, 0, TAU); c.stroke(); }
    if (m.kind === 'armor' && !boss) { c.fillStyle = '#b8c4d4'; c.strokeStyle = OUT; c.lineWidth = 2.5; this.rr(c, x - 12, y - top, 24, 14, 5); c.fill(); c.stroke(); }
    if (m.kind === 'elite') this.crown(c, x, y - size * 0.98, 16);
    if (frozen) { c.fillStyle = 'rgba(180,235,255,0.45)'; this.rr(c, x - size * 0.42, y - size * 0.9, size * 0.84, size * 0.84, 12); c.fill(); }
    if (stunned && !frozen) { c.fillStyle = '#ffe14a'; for (let k = 0; k < 3; k++) { const a = T * 5 + k * 2.1; c.beginPath(); c.arc(x + Math.cos(a) * 18, y - top + Math.sin(a) * 5, 4, 0, TAU); c.fill(); } }
    if (!boss && (m.hp < m.maxHp || (m.shieldMax && m.shieldHp > 0 && m.shieldHp < m.shieldMax))) {
      const bw = Math.max(36, size * 0.6), k = Math.max(0, m.hp / m.maxHp), by = y + 10;
      c.fillStyle = 'rgba(20,14,30,0.75)'; this.rr(c, x - bw / 2 - 2, by - 2, bw + 4, 9, 4); c.fill();
      c.fillStyle = k > 0.5 ? '#7fe07a' : k > 0.25 ? '#ffd23a' : '#ff5a5a'; this.rr(c, x - bw / 2, by, bw * k, 5, 2.5); c.fill();
    }
    if (m.shieldMax && m.shieldHp > 0) { const bw = Math.max(36, size * 0.6), k = m.shieldHp / m.shieldMax, by = y + 18; c.fillStyle = 'rgba(20,14,30,0.75)'; this.rr(c, x - bw / 2 - 2, by - 2, bw + 4, 7, 3); c.fill(); c.fillStyle = '#8fd0ff'; this.rr(c, x - bw / 2, by, bw * k, 3, 1.5); c.fill(); }
    if (boss) { const bw = 120, k = Math.max(0, m.hp / m.maxHp), by = y + 14; c.fillStyle = 'rgba(20,14,30,0.8)'; this.rr(c, x - bw / 2 - 3, by - 3, bw + 6, 14, 6); c.fill(); c.fillStyle = '#ff4a5a'; this.rr(c, x - bw / 2, by, bw * k, 8, 4); c.fill(); }
  };
  // 입구에 앉은 보스도 새 그림(앞 걷기 첫 장 · 숨쉬기)
  const baseDen = R.drawDen;
  R.drawDen = function (c, game) {
    const S0 = G.startPx; if (!S0) return;
    if ((game.boss && game.boss.alive) || (game.boss2 && game.boss2.alive)) return;
    const cpt = CONCEPT[game.chapter || 1] || 'meadow', M = A3.mons[cpt + '_boss'], A = M && M.move_south;
    if (!A || !this.sheet(A)) return baseDen.call(this, c, game);
    const T = this.time, b = Math.sin(T * 2.2), sc = 112 / M.canvas;
    c.save(); c.translate(S0[0] + 2, S0[1] + 50); c.scale(1 + b * 0.025 * MON_KEEP, 1 - b * 0.03 * MON_KEEP); this.cell(c, A, 0, sc); c.restore();
  };

  // ------------------------------------------------------------------ 이펙트(공격 · 타격 · 회복)
  R.drawFx2One = function (c, e) {
    const q = this.time - e.t0; if (q < 0 || q > e.life) return;
    if (e.k === 'heal') {
      const a = q / e.life, r = 40 + a * 70; c.save(); c.globalAlpha = 1 - a; c.strokeStyle = '#7dff8a'; c.lineWidth = 5 * (1 - a) + 1; c.beginPath(); c.ellipse(e.x, e.y - 10, r, r * 0.45, 0, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(125,255,138,' + (0.18 * (1 - a)) + ')'; c.fill(); c.restore(); return;
    }
    const A = e.A, fi = Math.floor(q * A.fps); if (fi >= A.order.length) return;
    const fade = e.full && e.life < e.full && q > e.life - 0.2 ? Math.max(0, (e.life - q) / 0.2) : 1;
    c.save(); c.globalAlpha = fade; c.translate(e.x, e.y); if (e.flip) c.scale(-1, 1); this.cell(c, A, fi, e.sc); c.restore();
  };
  R.drawFx2 = function (c) {
    if (!this.fx2) return;
    for (const e of this.fx2) if (e.back == null) this.drawFx2One(c, e);
    const T = this.time; this.fx2 = this.fx2.filter(e => T - e.t0 < e.life);
  };
  const baseSel = R.drawSel;
  R.drawSel = function (c, game) { baseSel.call(this, c, game); this.drawFx2(c); };   // 몬스터 · 아군을 다 그린 다음(탄 층 아래)
  // ------------------------------------------------------------------ 계열별 발사체(오너 추가 요청 2026-11-30)
  //   PixelLab vfx_workbench로 만든 그림(img/px/fx2/proj_<계열>_<단계>.png · 오른쪽으로 나는 모습, 기준점 = 탄 머리). 날아가는 방향으로 돌리고,
  //   왼쪽으로 갈 때는 좌우를 뒤집어(해골 · 별이 뒤집히지 않게) 돌림. 막 떠난 탄은 작게 시작해 자람(몸을 덮지 않게). 기판 해상도 캔버스에 그림(픽셀 층 아님)
  const PROJ_SC = 0.45;   // 그림 px → 무대 px(캐릭터 배율과 같은 결)
  const baseShots = R.drawShots;
  R.drawShots = function (fc, game) {
    const c = this.ctx, T = this.time, rest = [];
    for (const s of game.shots) {
      if (s.delay > 0 || s.done) continue;
      const f = FAM[s.type], g = GRADE[s.tier] || 1, P = f && A3.proj && A3.proj[f + '_' + g], im = P && this.sheet(P);
      if (!im) { rest.push(s); continue; }
      const t = game.tiles[s.i], mz = t && t.tower && t.tower.type === s.type ? this.relPoint(game, s.i) : null;
      const tot = Math.hypot(s.tx - s.sx, s.ty - s.sy) || 1, pr = Math.min(1, Math.hypot(s.x - s.sx, s.y - s.sy) / tot);
      const SX = mz ? mz[0] : s.sx, SY = mz ? mz[1] : s.sy, X = s.x + (SX - s.sx) * (1 - pr), Y = s.y + (SY - s.sy) * (1 - pr);
      const dx = s.tx - SX, dy = s.ty - SY, left = dx < 0, a = Math.atan2(dy, left ? -dx : dx) * (left ? -1 : 1);
      const grow = Math.min(1, 0.6 + pr * tot / 60);
      c.save(); c.translate(X, Y); if (left) c.scale(-1, 1); c.rotate(left ? -a : a); c.scale(grow, grow);
      this.cell(c, P, Math.floor((T + s.id * 0.13) * P.fps) % P.order.length, PROJ_SC, im);
      c.restore();
    }
    if (rest.length) { const keep = game.shots; game.shots = rest; try { baseShots.call(this, fc, game); } finally { game.shots = keep; } }
  };
  // 예전 구운 타격 시트(pixelfx) · 손으로 그린 총구 효과는 새 이펙트로 바뀜 → fx3 층의 'hit' · 'mz'는 더 생기지 않음
})(window);
