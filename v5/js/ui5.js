// 복권 바운드 — 화면 v2(슬롯바운드 풍 · 시안 C 확정). 위 = 전장(대각선 길), 아래 = 복권 기계. 좌표 = 270칸 단위(화면에는 2배로 찍음)
(function () {
  const D = window.D5, P = window.P5, C = P.C, AN = window.AN5, Game = window.Game5, NEW = window.NEW5 || {}, DIR = window.DIR5 || {}, SIDE = window.SIDE5 || {}, MON = window.MON5 || {}, SFX = window.FX5 || {};
  const W = P.W; let H = P.H, cv, G = null;
  const S = { screen: 'lobby', modal: null, drag: null, t: 0, fx: [], flo: [], ua: {}, ma: {}, cellA: {}, cellK: {}, cfly: [], sq: [], sumq: [], hide: {}, speed: 1, acc: 0, shake: 0, banner: null, toast: null, glow: null, sel: null, tip: null, absorb: null, treeSel: null, pressed: null, conf: [], look: { win: /[?&]win=new/.test(location.search), pick: /[?&]pick=new/.test(location.search) } };   /* look = 오너가 고르기 전의 새 디자인 스위치(승리 창 · 고르기 창) */
  const META_KEY = 'lb5_meta'; let META = { nodes: {}, orig: 0 };
  try { const m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); if (m && m.nodes) META = m; } catch (e) { }
  /* 옛 트리(2026-12-02 이전 타일형) 저장을 새 트리로 옮김: 시작 골드 · 목숨 칸은 둘로 나뉨 · 상점/코어는 늘 열림 · 무언가 열어 둔 계정은 봉인 해제를 가진 것으로 */
  { const N = META.nodes; if (N.zp8) { META.orig = (META.orig || 0) + 210; delete N.zp8; }   /* 굴림 바위를 없애며(2026-12-28) 그 성장 칸을 연 계정에는 기원석을 돌려줌 */
    if (N.gold) { N.gold1 = N.gold2 = 1; } if (N.life) { N.life1 = N.life2 = 1; } for (const k of ['rar', 'gold', 'life', 'shop', 'core']) delete N[k]; if (Object.keys(N).length && !N.seal) N.seal = 1;
    if (!META.won) { META.won = {}; if ((META.clear || 0) >= 1) META.won.meadow = 1; if ((META.clear || 0) >= 2) META.won.snow = 1; } }
  const treeOwn = id => !!META.nodes[id];
  /* v6.11 진행: META.prog[스테이지 id] = 깬 난이도 수(0~3 · 쉬움 → 보통 → 어려움 순서). 옛 저장(won)은 쉬움을 깬 것으로, 이미 열려 있던 스테이지는 그대로 열어 둔다(legacy) */
  if (!META.prog) { META.prog = {}; for (const St of D.STAGES) if ((META.won || {})[St.id]) META.prog[St.id] = 1; META.legacy = META.clear || 0; }
  const progOf = i => (META.prog || {})[D.STAGES[i].id] || 0;
  /* v6.49 B-127 최초 도달: META.reach['스테이지id:난이도'] = 그곳에서 이긴 가장 먼 웨이브. 이미 깬 곳(옛 저장)은 끝까지 닿은 것으로 */
  const reachOf = (si, di) => Math.max(((META.reach || {})[D.STAGES[si].id + ':' + di]) || 0, progOf(si) > di ? D.DIFF[di].waves : 0);
  const reachSet = (si, di, w) => { const R0 = META.reach || (META.reach = {}), k = D.STAGES[si].id + ':' + di; if (!(R0[k] >= w)) R0[k] = w; };
  const stageOpen = i => D.STAGES[i] && D.STAGES[i].ready !== false && (i === 0 || progOf(i - 1) >= 2 || i <= (META.legacy || 0));   /* ready: false = 준비 중(몬스터 그림 대기) */
  const diffOpen = (i, d) => stageOpen(i) && d <= progOf(i);
  const clears = () => D.STAGES.reduce((s2, St, i) => s2 + progOf(i), 0);
  const mastLv = f => Math.min(D.MAST.max, +META.nodes['m_' + f] || 0);
  const mastCan = f => !!META.nodes.mast && mastLv(f) < D.mastCap(clears());
  const treeCond = n => { if (n.cond == null) return true; const o = D.condOf(n.cond); return progOf(o.s) > o.d; };
  const treeGate = n => !n.gate || D.TREE.filter(t => t.sec === n.sec && t.id !== n.id && treeOwn(t.id)).length >= n.gate;
  const treeCan = n => (!treeOwn(n.id) || n.rep && +META.nodes[n.id] < n.rep) && (!n.req || treeOwn(n.req)) && treeCond(n) && treeGate(n);
  const treePay = n => META.orig >= n.c && (META.mark || 0) >= (n.m || 0), TU = window.TREEUI && window.TREEUI.on ? window.TREEUI : null, T5 = window.TREE5 && D.TREE2 ? window.TREE5 : null; if (T5) T5.meta = META; if (T5 && !META.t2v) { T5.migrate(META); setTimeout(() => save(), 0); }   /* 2026-12-25 성장 트리 2판(js/tree5.js · js/treeui5.js) — 보스 인장 · 옛 저장 옮기기, 끄기 ?tree=old */
  const buyable = () => D.TREE.filter(n => treeCan(n) && treePay(n)).length + D.FAMS6.filter(f => mastCan(f) && META.orig >= D.MAST.cost[mastLv(f)]).length;   /* 지금 기원석으로 살 수 있는 것 수(로비 · 결과 화면 알림) */
  let wiped = 0; const save = () => { if (wiped) return; try { localStorage.setItem(META_KEY, JSON.stringify(META)); } catch (e) { } };
  const tipOnce = (k, n) => { const T = META.tips || (META.tips = {}); if ((T[k] || 0) >= (n || 2)) return false; T[k] = (T[k] || 0) + 1; save(); return true; };   /* B-224 사용법 안내는 처음 n번(기본 2)만 — 계정에 남김(오너 '당연한 알림 금지 · 사용법은 처음 1회') */
  const q = new URLSearchParams(location.search);
  if (q.get('draw') === '1') D.DRAW3 = 1; if (q.get('draw') === '0') D.DRAW3 = 0;   /* v6.68 기본 = 카드 뽑기(B-135 ④). ?draw=0 = 옛 한 칸 긁기(비교 · 옛 시험용) */
  const TUTO = window.TUT || null;
  const snd = (n, gap) => { if (window.SND5 && n) SND5.play(n, gap); }, sndR = (n, rate, vol) => { if (window.SND5) SND5.play(n, 1, rate, vol); };
  /* 2026-12-27 v7.98 대기 네 장의 끝 → 첫 장이 툭 튀는 유닛(실루엣 13~19%, 보통 4~6%)은 한 바퀴 대신 왕복으로 넘김. 재는 도구 autodev/tools/motion_audit27.py */
  const PP9 = /\/(knight_1_b3_front|(mech_2_a2|storm_2_s1|storm_2_a2|mech_3_b3|mech_3_b2)_backL?)\.webp/;
  const idleF = (A, t, fps) => { const i = Math.floor(t * fps); if (A.pp === undefined) A.pp = A.n > 2 && PP9.test(A.src); if (!A.pp) return i % A.n; const c = 2 * A.n - 2, k = i % c; return k < A.n ? k : c - k; };
  const rr = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  // ───── 자리(전장)
  const UIG = q.get('ui') === 'g' || (q.get('ui') !== 'old' && !!D.UI_G);
  if (q.get('mon') === 'old' || q.get('ui') === 'old') D.MON_V8 = 0;
  if (q.get('ch') === 'old' || q.get('ui') === 'old') D.CHAR_V8 = 0; else if (q.get('ch') === 'v8') D.CHAR_V8 = 1;   /* v7.12 B-205 ② 새 캐릭터 그림 — 옛 화면(?ui=old)은 옛 그림 그대로(옛 시험 · 기준 사진) */   /* v7.08 B-204 새 화면(시안 G) — 위 HUD 그림 띠 · 내려다보는 전투장 · 웨이브 띠. ?ui=g 켬 · ?ui=old 끔 */
  if (UIG) { D.DICE = 1; D.DRAW3 = 0; if (D.useDiceTree) D.useDiceTree();   /* 2026-12-26 v7.86: 앱을 켜고 판을 시작하기 전에 트리를 열면 옛 카드판 이름 · 설명이 나왔음(글 맞추기를 판 시작 때만 했음) */ }   /* B-204 ② 새 화면 = 주사위 소환(카드판 코드는 꺼 두기만) */
  const TOP = UIG ? 25 : 21, BG = UIG ? D.BG_G : D.BG;   // BG = { src, w, h, gate: [x, y], cave: [x, y], half }
  const FX = UIG ? 0 : 3, FY = UIG ? TOP : TOP + 3, FW = UIG ? W : W - 6, TABH = 20; let FH = BG.h, BOT = TOP + FH + 6, CS = 46, IH = 28, RH = 40;   /* FH = 전장 높이 · BOT = 아래 영역 시작 · CS = 복권 한 칸 · IH = 아이템 줄 · RH = 부대 칸 — resize() 가 화면에 맞춰 정함 */   // 전장 안쪽 네모 · 아래 기계가 시작하는 y
  const OX = FX - Math.round((BG.w - FW) / 2), OY = FY;
  // 길 = 꺾은선. a(0~FIELD)를 길이로 나눠 따라가고, l(−1~1)은 그 자리의 옆 방향으로 민다
  const PT = BG.path, SEG = []; let PLEN = 0; function buildPath() { SEG.length = 0; PLEN = 0; for (let i = 0; i < PT.length - 1; i++) { const dx = PT[i + 1][0] - PT[i][0], dy = PT[i + 1][1] - PT[i][1], len = Math.hypot(dx, dy); SEG.push({ x: PT[i][0], y: PT[i][1], dx: dx / len, dy: dy / len, len, s0: PLEN }); PLEN += len; } } buildPath();
  function pos(a, l) { let d = a / D.FIELD * PLEN, g = SEG[0]; if (d > 0) for (const s2 of SEG) { g = s2; if (d <= s2.s0 + s2.len) break; } const t = d - g.s0; return { x: OX + g.x + g.dx * t - g.dy * l * BG.half, y: OY + g.y + g.dy * t + g.dx * l * BG.half }; }
  function unpos(x, y) { const px = x - OX, py = y - OY; let best = null, bd = 1e9; for (const g of SEG) { const t = Math.max(0, Math.min(g.len, (px - g.x) * g.dx + (py - g.y) * g.dy)), qx = g.x + g.dx * t, qy = g.y + g.dy * t, d = Math.hypot(px - qx, py - qy); if (d < bd) { bd = d; best = { a: (g.s0 + t) / PLEN * D.FIELD, l: ((px - qx) * -g.dy + (py - qy) * g.dx) / BG.half }; } } return best; }
  const landed = () => G.units.filter(u => !u.tmp && !(S.hide[u.id] > S.t));   /* B-092 ① 전장에 내려앉은 유닛만(날아오는 중인 유닛은 HUD 수 · 부대 줄 · 한도에 아직 안 셈) */
  const CXU = window.CXU || null;   /* 2026-12-26 도감 몬스터 · 아이템 · 코어 쪽(js/codexui5.js) */
  const TRU = window.TRU || null;   /* 2026-12-27 스테이지 고유 규칙 · 스테이지 × 난이도 전장(js/terrui5.js) */
  const PLU = window.PLU || null;   /* 2026-12-26 전장에 놓는 아이템 화면(js/placeui5.js) */
  /* v7.89 오너 2026-12-26 '모든 보스 · 몬스터가 유닛보다 앞': 몬스터는 그릴 때만 mLift 만큼 위(유닛 머리가 덜 가리게), 순서는 아래 zKey(v8.01). 몬스터 자리는 반드시 mpos 로 얻는다(이펙트 · 체력바 · 그림자가 같이 움직임) */
  /* v8.01 오너 2026-12-27 밤: 그리는 순서 = 화면에 그려진 발 y(아래일수록 앞 · 같은 높이면 오른쪽이 앞) — 유닛 · 몬스터 · 놓은 물건이 모두 같은 규칙. zKey 하나로만 견준다(x 몫은 끝에서 끝까지 3px: 같은 높이의 앞뒤를 가르되, 옆으로 붙어 걸을 때 앞뒤가 깜박이지 않음). 12-26 '몬스터가 언제나 앞'(MON_FRONT 36)은 ?monfront=1 */ const MFRONT = /[?&]monfront=1/.test(location.search) ? 36 : D.MON_FRONT, zKey = (y, x) => y + (x == null ? 135 : x) * 0.012, mLift = m => D.MON_LIFT[m.boss ? 2 : m.mid ? 1 : 0], mpos = m => { const p = pos(m.x, m.y); p.y -= mLift(m); return mouth(p); };
  /* v8.05: 판이 넓어져 양쪽 끝 몬스터가 굴 어귀 옆 바위 앞에서 나타나던 것 → 화면에서만 굴 어귀 폭으로 모여 나와 60px 내려오는 동안 제 줄로 벌어짐(자리 · 맞는 판정 계산은 그대로) */
  function mouth(p) { if (EMG) { const u = (p.y - EMD()[0]) / 60; if (u < 1) { const k = Math.max(0, u); p.x = W / 2 + (p.x - W / 2) * (0.45 + 0.55 * k * k * (3 - 2 * k)); } } return p; }
  const uPos = u => (PLU && (u.tw || S.pfall) && PLU.upos(u)) || (G.phase === 'battle' && u.x != null ? pos(u.x, u.y) : pos(u.pos.a, u.pos.l));
  // ───── 그림(캐릭터 = 원본 1칸을 화면 1칸으로 → 좌표로는 절반 크기)
  let SPR_SC = 1, FLASH_A = 0.75;   /* FLASH_A: 맞을 때 번쩍 세기(1을 넘으면 한 번 더 겹쳐 거의 흰 실루엣 — B-073 착지) */   /* 전장에서만 D.UNIT_SCALE(1.25) — 부대 칸 · 도감 · 창에서는 1 */
  function sprite(im, sx, sy, sw, sh, x, y, ax, ay, flip, alpha, sil) {
    const ctx = P.ctx, sc = SPR_SC, dw = sw / 2 * sc, dh = sh / 2 * sc; ax *= sc; ay *= sc; ctx.save(); if (alpha != null) ctx.globalAlpha = alpha; ctx.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); if (flip) ctx.scale(-1, 1);
    if (sil && sil !== 'flash') { const t = P.outline(im, sx, sy, sw, sh, sil); if (t) ctx.drawImage(t, -ax / 2 - 0.5 * sc, -ay / 2 - 0.5 * sc, dw + sc, dh + sc); }   /* 테두리 = 미리 만들어 둔 그림 한 장 */
    ctx.drawImage(im, sx, sy, sw, sh, -ax / 2, -ay / 2, dw, dh); if (P.qa && P.qaBox) P.qaBox('p', 'spr', -ax / 2, -ay / 2, dw, dh, im.src + '#' + sx + ',' + sy + ',' + sw + ',' + sh);   /* 정렬 점검 기록(qa_align5만) */
    if (sil === 'flash') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, FLASH_A); ctx.drawImage(im, sx, sy, sw, sh, -ax / 2, -ay / 2, dw, dh); if (FLASH_A > 1) { ctx.globalAlpha = Math.min(1, FLASH_A - 1); ctx.drawImage(im, sx, sy, sw, sh, -ax / 2, -ay / 2, dw, dh); } }   /* 맞을 때 번쩍 = 같은 그림을 밝게 한 번 더(임시 캔버스 안 씀) */
    ctx.restore(); return dh;
  }
  function animFrame(a, t, once) { const n = a.order.length; let i = Math.floor(t * a.fps); if (once) i = Math.min(n - 1, i); else i %= n; return a.order[i]; }
  // 캐릭터: mode 'front'(준비 · 앞모습 움직임) | 'side'(전투 · 옆모습) — o: {t, alpha, sil, flip, big}
  /* 번개 해파리의 독구름(2026-12-02 오너: 모양은 그대로, 독구름 이펙트만) — PixelLab 이펙트 도구로 만든 8장짜리 연기 조각(img/fx/puff.png)을 몸 둘레 세 곳에서 번갈아 피움 */
  const PUFF = { storm_2: [[-13, -9, 0], [12, -20, 0.45], [-4, -31, 0.8]] };
  function puffs(art, back) { const L = PUFF[art], im = L && P.img('img/fx/puff.png'); if (!im) return; for (let i = 0; i < L.length; i++) { if ((i === 1) !== back) continue; const u = ((S.t || 0) / 1.5 + L[i][2]) % 1, f = Math.min(7, Math.floor(u * 9)); if (u * 9 < 8) sprite(im, f * 26, 0, 26, 28, L[i][0], L[i][1] - u * 5, 13, 14, false, 0.85); } }
  function drawUnitArt(art, x, y, mode, o) {
    o = o || {}; if (art && art.charCodeAt(0) === 118 && art.indexOf('v8_') === 0) return drawV8(art.slice(3), x, y, mode, o);
    const k = o.big ? 2 : 1, ctx = P.ctx; let h = 20;
    ctx.save(); ctx.translate(x, y); if (k !== 1) ctx.scale(k, k);
    const pf = PUFF[art] && !o.sil && (o.alpha == null || o.alpha > 0.6); if (pf) puffs(art, true);
    const se = mode === 'side' && FACE_SE() && DIR[art] && DIR[art].se, sei = se && P.img(se.src);
    if (sei) { h = sprite(sei, 0, 0, se.w, se.h, 0, o.walk ? -(Math.floor((o.t || 0) * 7) % 2) * 0.5 : 0, se.ax, se.ay, o.flip, o.alpha, o.sil); ctx.restore(); return h * k; }   /* B안: 비스듬한 그림(멈춘 그림) */
    const d = mode === 'side' && DIR[art] && DIR[art].e, di = d && P.img(d.src), sd = mode === 'side' && SIDE[art];
    const sa = sd && ((o.atkT != null && o.atkT < 0.42 && sd.atk) || (o.walk && sd.walk)), si = sa && P.img(sa.src);
    if (si) { const f = sa === sd.atk ? Math.min(7, Math.floor(o.atkT / 0.42 * 8)) : Math.floor((o.t || 0) * 10) % 8; h = sprite(si, f * sa.w, 0, sa.w, sa.h, 0, 0, sa.ax, sa.ay, o.flip, o.alpha, o.sil); if (d) h = d.h / 2; }
    else if (di) h = sprite(di, 0, 0, d.w, d.h, 0, 0, d.ax, d.ay, o.flip, o.alpha, o.sil);
    else if (NEW[art]) { const n = NEW[art], ni = P.img(n.src); if (ni) h = sprite(ni, 0, 0, n.w, n.h, 0, -(Math.floor((o.t || 0) * 2.2) % 2) * 0.5, n.ax, n.ay, o.flip, o.alpha, o.sil); }
    else { const c = AN.chars[art]; if (c) { const a = c.idle, im = P.img(a.src); if (im) { const f = animFrame(a, o.t || 0); h = sprite(im, f * a.w, 0, a.w, a.h, 0, 0, a.ax, a.ay, (c.face || 1) !== 1 ? !o.flip : o.flip, o.alpha, o.sil); } } }
    if (pf) puffs(art, false);
    ctx.restore(); return h * k;
  }
  /* v7.12 B-205 ② 새 캐릭터 그림(js/ch8.js · tools/bake_ch8.py): 대기 · 준비 = 정면, 전투(옆모습 자리) = 확정 뒷모습이 있으면 뒷모습(16종), 없으면 정면(B-206 모션 전까지).
     크기: 전장(o.field) = 그린 크기 그대로(키 64칸 × 전장 배율 ≈ 화면 높이 6.5%, 시안 G), 창 · 목록 칸 = 0.7배(옛 그림 칸 크기에 맞춤). 정면 대기 = 숨쉬기(세로 크기만 ±2.5%) — 코드는 크기 · 자리 값만 */
  /* 공격 모션 시간: 그림 길이(n/fps)가 공격 간격(30/공속)보다 길면 간격의 92%로 줄여 다음 공격과 안 겹치게. ts = 시간 배율 · hitT = 시작 → 맞는 장 */
  /* 몬스터 공격 8장 프레임: T = 그림 길이(일반 0.6초 · 보스 0.75초, 공격 간격의 90%를 넘지 않게) · pre = 시작 → 때리는 장. 조준 몬스터(aim)는 laim 동안 aim 장까지 0.05초씩 → 붙잡음 → matk 에 나머지 */
  function monTime(m, A) { const per = 30 / (Math.max(1, m.as || 24) * D.ATK_SPD), N = A.n || 8, T = Math.min((A.T || (m.boss ? 0.75 : 0.6)) / D.ATK_SPD, 0.9 * per); return { T, pre: A.hit / N * T, N }; }
  function monAtkF(m, a, A) { const r = monTime(m, A);
    if (A.aim != null) { if (a.aimG != null && !(a.atkG >= a.aimG) && G.t - a.aimG < (a.aimD || 0.6) + 0.05) return Math.min(A.aim, Math.floor((G.t - a.aimG) / 0.05));
      if (a.atkG != null && G.t - a.atkG >= 0 && G.t - a.atkG < (r.N - 1 - A.aim) / r.N * r.T) return Math.min(r.N - 1, A.aim + 1 + Math.floor((G.t - a.atkG) / r.T * r.N)); return null; }
    if (a.atkG != null && G.t - a.atkG >= 0 && G.t - a.atkG < (r.N - A.hit) / r.N * r.T) return Math.min(r.N - 1, A.hit + Math.floor((G.t - a.atkG) / r.T * r.N));
    if (!m.mv && m.tx != null && m.cd > 0 && m.cd <= r.pre && !(m.stun > 0) && !(m.kbW > 0)) return windF((r.pre - m.cd) / r.pre, A.hit);
    return null; }
  /* night 2026-12-24 new monsters / bosses (js/mon9.js): extra drawn poses on the CH8.mon entry - rise (coming out of the ground), cast (roar / skill), idle, die (collapse before the pixel shards), glide (bodies without legs: frames by time, not by distance). null = the old walk / attack path */
  const MU = window.MODEUI && !window.MODEUI.OLD ? window.MODEUI : null, MD = window.D5.MD || null;   /* 2026-12-25 새 콘텐츠(오늘의 도전 · 토벌 · 무한 · 임무) = js/mode5.js · js/modeui5.js, 끄기 ?modes=0 */
  const RLU = window.RELU && window.RELU.on ? window.RELU : null;   /* 2026-12-28 유물 시안(오너 고르기 전) = js/relicui5.js, ?relic=1 일 때만 */
  const EXU = MU && window.EXPU && window.EXPU.on ? window.EXPU : null;   /* 2026-12-27 밤 탐험 = js/exp5.js · js/expui5.js, 끄기 ?exp=0 */
  const PARU = window.PARU && window.PARU.on ? window.PARU : null, AIDU = window.AIDU && window.AIDU.on ? window.AIDU : null, MSK = window.MSK10 || null, MSKN = !!(MSK && !MSK.OLD && UIG), BGM = window.BG10F || null;   /* 2026-12-24 e monster skills + boss entrance / kill / gauge = js/msk10.js, moving background = js/bg10.js */
  function pose9(m, a, K, maf) { if (!K || !K.n9) return null;
    if (m.dead) { const A = K.die; if (!A || a.dieT == null) return null; return { A, f: Math.max(0, Math.min(A.n - 1, Math.floor((S.t - a.dieT) / Math.max(0.05, a.die - a.dieT) * A.n))) }; }
    if (K.rise && a.born != null && S.t - a.born < K.rise.n / K.rise.fps) return { A: K.rise, f: Math.max(0, Math.floor((S.t - a.born) * K.rise.fps)) };
    if (K.cast && m.cast > 0) return { A: K.cast, f: Math.min(K.cast.n - 1, Math.floor((1 - m.cast / D.BPH_CAST) * K.cast.n)) };
    { const z = MSK && MSK.pose(m, a, K); if (z) return z; }   /* 2026-12-24 e skill wind-up / strike, shield brace (js/msk10.js) */
    if (maf != null) return null;
    if (K.cast && a.sk9 != null && S.t - a.sk9 < 0.5) return { A: K.cast, f: Math.min(K.cast.n - 1, (K.cast.pk || 0) + Math.floor((S.t - a.sk9) / 0.5 * (K.cast.n - (K.cast.pk || 0)))) };
    if (K.idle && !m.mv) return { A: K.idle, f: Math.floor((S.t + m.id * 0.31) * K.idle.fps) % K.idle.n };
    if (K.glide && !(m.stun > 0)) return { A: K, f: K.order[Math.floor((S.t + m.id * 0.31) * K.fps) % K.order.length] };
    return null; }
  /* 2026-12-24 put the content hash on every unit sheet once, before anything loads: the prep-screen preload used the bare address and drawing used the hashed one, so each sheet was decoded twice (about 85 MB in a 20-unit battle) */
  { const X = window.PX8 || {}; for (const k in X) { if (X[k]._v) continue; X[k]._v = 1; for (const a in X[k]) if (X[k][a] && X[k][a].v && X[k][a].src.indexOf('?') < 0) X[k][a].src += '?v=' + X[k][a].v; } }
  /* 유닛 공격 그린 프레임: PixelLab 캐릭터(PX8.atk)가 있으면 그것, 없으면 옛 확정분(ATK8) */
  function atk8Of(art) { if (!art || art.indexOf('v8_') !== 0) return null; const k = art.slice(3); return (window.PX8 && window.PX8[k] && window.PX8[k].atk) || (window.ATK8 && window.ATK8[k]) || null; }
  function atkTime(u, A) { const per = 30 / (Math.max(1, u.asv || 30) * D.ATK_SPD), d0 = A.n / A.fps, ts = Math.min(1 / D.ATK_SPD, 0.92 * per / d0);   /* v7.67 owner: attack animation also x 1/1.2 */ return { ts, dur: d0 * ts, hitT: A.hit / A.fps * ts }; }
  /* v7.60 오너 규칙 '이동 모션은 걸음에 맞춘다'(autodev/14): 걷기 그림은 시간이 아니라 화면에서 움직인 거리로 넘김 — 한 주기(왼발 + 오른발) = 몸 높이 × WALK_K.
     멈추면 그 자리에서 발 디딘 장(0 또는 n/2)으로 짧게 마무리, 느려지면 걸음도 느려지고 돌진하면 빨라짐(통 미끄러짐 없음). 순간 이동 · 밀려남(한 프레임 8px 넘게)은 걸음으로 세지 않음. ?walk=old = 옛 시간 기준(비교 캡처용) */
  const DRAGTIP = /[?&]dragtip=1/.test(location.search);
  const WALK_OLD = /[?&]walk=old/.test(location.search), WALK_K = 1.8, WALK_V760 = /[?&]walk=v760/.test(location.search), STR = window.STRIDE5 || {};
  /* v7.67 owner 2026-12-23 'still slipping - one step covers 2~3 footprints': v7.60 used one constant (a full cycle = body height x 1.8, so ONE step carried the body 0.9 body heights while the drawn foot moves 0~2px).
     Now (1) the distance of one step comes per sheet from the art (tools/stride_measure5.py -> js/stride5.js: leg length x 2.2 inside 0.22~0.40 body heights) = 2~4x more steps for the same travel, speed unchanged
         (2) step lock: around the contact frame the drawn body holds still (feet stay on their ground spot), then moves on during the swing with a tiny lift. cyc = screen px of one full cycle (2 steps), c0 = contact frame. ?walk=v760 = previous constant (compare captures) */
  const MSTEP = m => m.boss || m.mid ? 1 : 1.12;   /* 2026-12-24 h owner: normal monsters take ~11% fewer steps for the same travel (a little slip is fine), speed unchanged */
  function strideCyc(key, sc, hpx) { const t = STR[key]; return WALK_V760 || !t ? hpx * WALK_K : t[0] * sc; }
  function strideC0(key, order) { const t = STR[key]; if (WALK_V760 || !t) return 0; if (!order) return t[1]; const i = order.indexOf(Math.round(t[1])); return i < 0 ? 0 : i; }
  /* v7.69 owner 2026-12-23 'monsters bounce too much on the way down': the v7.67 hold-then-dash pushed the body +-20% of a step = 14% of body height every step (tools/bounce5.py). Now one smooth sine per step, capped: along the path MV.sway, up MV.lift (x body height, peak to peak), lowest on the contact frame.
     Shorter steps (js/stride5.js 0.24~0.30 body heights) keep the feet planted instead. Rule = autodev/14 */
  const MV = { sway: 0.04, lift: 0.01, push: 0.035, pushT: 0.16, pushGap: 0.3 };
  const windF = (q, hit) => hit < 2 ? 0 : q >= 0.88 ? hit - 1 : Math.max(0, Math.floor(q / 0.88 * (hit - 1)));   /* v7.69 wind-up long, strike short: the last frame before the hit gets only 12% of the wind-up time (the hit moment itself = sim, unchanged) */
  const IPX = new WeakMap(), ipMark = () => { for (const L of [G.mons, G.units]) for (const o of L) if (o.x != null) { const q = IPX.get(o); if (q) { q[0] = o.x; q[1] = o.y; } else IPX.set(o, [o.x, o.y]); } };
  /* v7.69 sim runs 30 ticks a second, the screen 60: draw bodies between the last two ticks (was one jump every 2nd frame). Jumps over 20 (knock back, respawn) are not blended */
  function ipPos(o) { if (PLU && (o.tw || (S.pfall && o.pos))) { const t = PLU.upos(o); if (t) return t; } const q = G.phase === 'battle' && IPX.get(o), k = Math.min(1, (S.acc || 0) / window.DT5); if (!q || Math.abs(o.x - q[0]) > 20 || Math.abs(o.y - q[1]) > 0.3) return o.fam == null ? mpos(o) : pos(o.x, o.y); const r = pos(q[0] + (o.x - q[0]) * k, q[1] + (o.y - q[1]) * k); if (o.fam == null) { r.y -= mLift(o); mouth(r); } return r; }
  function stride(a, x, y, moving, n, cyc, c0, hpx) { const dtv = Math.min(0.1, Math.max(0, S.t - (a.wt == null ? S.t : a.wt))); a.wt = S.t; c0 = c0 || 0; const ex = a.wx == null ? 0 : x - a.wx, ey = a.wx == null ? 0 : y - a.wy; let d = Math.hypot(ex, ey); a.wx = x; a.wy = y; if (d > 8) d = 0; else if (d > 0.001) { a.wdx = ex / d; a.wdy = ey / d; } if (a.wp == null) a.wp = c0; cyc = Math.max(4, cyc); const hf = n / 2;
    if (moving) { const h0 = Math.floor((a.wp - c0) / hf); a.wp += d / cyc * n; a.wd = (a.wd || 0) + d; if (Math.floor((a.wp - c0) / hf) !== h0) a.stepT = S.t; a.wrest = false; } else { const tg = Math.round((a.wp - c0) / hf) * hf + c0, st = 14 * dtv; a.wp += Math.max(-st, Math.min(st, tg - a.wp)); a.wrest = Math.abs(tg - a.wp) < 0.01; }
    let k = 0, lift = 0; if (moving && !WALK_V760) { const ph = (((a.wp - c0) / hf) % 1 + 1) % 1, H1 = hpx || 36; k = -Math.min(MV.sway * H1, 0.2 * cyc / 2) / 2 * Math.sin(2 * Math.PI * ph); lift = MV.lift * H1 * (1 - Math.cos(2 * Math.PI * ph)) / 2; }
    const mx = 40 * dtv; a.wk = (a.wk || 0) + (moving ? k - (a.wk || 0) : Math.max(-mx, Math.min(mx, -(a.wk || 0)))); a.wox = (a.wdx || 0) * a.wk; a.woy = (a.wdy || 0) * a.wk - lift;
    return ((Math.floor(a.wp + 1e-6) % n) + n) % n; }
  /* 2026-12-24 new tone walk (px9.js walk.dx): each frame lasts exactly the distance its planted foot slides back in the drawing, so the foot stays on its ground spot; body bob is in the drawing (no code sway) */
  function stride9(a, x, y, moving, A, u) { const dtv = Math.min(0.1, Math.max(0, S.t - (a.wt == null ? S.t : a.wt))); a.wt = S.t; const n = A.n, hf = n / 2; let d = a.wx == null ? 0 : Math.hypot(x - a.wx, y - a.wy); a.wx = x; a.wy = y; if (d > 8) d = 0; if (a.wp == null) a.wp = 0; a.wox = a.woy = 0; a.wk = 0;
    if (moving) { const h0 = Math.floor(a.wp / hf); for (let g = 0; d > 1e-6 && g < 60; g++) { const i = Math.floor(a.wp + 1e-9), st = Math.max(0.5, A.dx[((i % n) + n) % n] * u), need = (i + 1 - a.wp) * st; if (d >= need) { a.wp = i + 1; d -= need; } else { a.wp += d / st; d = 0; } } if (Math.floor(a.wp / hf) !== h0) a.stepT = S.t; a.wrest = false; }
    else { const tg = Math.round(a.wp / hf) * hf, st = 14 * dtv; a.wp += Math.max(-st, Math.min(st, tg - a.wp)); a.wrest = Math.abs(tg - a.wp) < 0.01; }
    return ((Math.floor(a.wp + 1e-6) % n) + n) % n; }
  function drawV8(key, x, y, mode, o) {
    { const PX = window.PX8 && window.PX8[key]; if (PX && !PX._v) { PX._v = 1; for (const a in PX) if (PX[a] && PX[a].v && PX[a].src.indexOf('?') < 0) PX[a].src += '?v=' + PX[a].v; }   /* 2026-12-20 폰 캐시: 다시 구운 공격 그림(얼굴 방향)이 옛 그림으로 남지 않게 내용 지문을 붙여 부름 */   /* 2026-12-17 PixelLab 캐릭터(js/px8.js · tools/bake_px8.py): 준비 = 앞모습 숨쉬기 · 전투 = 뒷모습 숨쉬기 / 걷기 / 공격(그린 프레임) — 코드는 자리 · 장 번호만 */
      if (PX) { if (!PX._pre) { PX._pre = 1; for (const a in PX) if (PX[a] && PX[a].src) P.img(PX[a].src); }   /* 처음 그릴 때 대기 · 뒷모습 · 걷기 · 공격 줄 그림을 한꺼번에 미리 부름(준비 화면에서 이미 받아 둠 → 전투 첫 공격에 빈 장 없음) */
        let A, f; if (mode === 'side' && o.af != null && PX.atk) { A = PX.atk; f = Math.min(A.n - 1, o.af); } else if (mode === 'side' && (o.walk || o.wst) && PX.walk) { A = PX.walk; f = o.wst && !WALK_OLD && PX.walk.dx ? stride9(o.wst, o.wxy[0], o.wxy[1], !!o.walk, o.pxflip && PX.walkL || PX.walk, SPR_SC * (o.big ? 2 : 1) * PX.walk.s / 2) : o.wst && !WALK_OLD ? stride(o.wst, o.wxy[0], o.wxy[1], !!o.walk, A.n, strideCyc('u_' + key, SPR_SC * (o.big ? 2 : 1), 34 * SPR_SC * (o.big ? 2 : 1)), strideC0('u_' + key), 34 * SPR_SC * (o.big ? 2 : 1)) : Math.floor((o.t || 0) * A.fps) % A.n; if (o.wst && !WALK_OLD && o.walk) { x += o.wst.wox || 0; y += o.wst.woy || 0; } if (!o.walk && o.wst && (WALK_OLD ? f % (A.n / 2) === 0 : o.wst.wrest)) { A = PX.back || PX.front; f = idleF(A, o.t || 0, A.fps); } }   /* v7.60 걷기 = 움직인 거리로 넘김(stride) · 멈추면 디딘 장까지 마무리한 뒤 쉼 자세 */ else { A = mode === 'side' ? (PX.back || PX.front) : (PX.front || PX.back); f = idleF(A, o.t || 0, A.fps); }
        let own = false; if (o.pxflip && A) { const q9 = A === PX.atk ? PX.atkL : A === PX.walk ? PX.walkL : A === PX.back ? PX.backL : null; if (q9 && P.img(q9.src)) { A = q9; own = true; } }   /* 2026-12-24 new tone units: real left-facing art instead of mirroring (weapon stays in the right hand) */
        let im = A && P.img(A.src); if (!im) { for (const k9 of [own ? 'backL' : 'back', 'front', 'walk', 'atk']) { const q9 = PX[k9], i9 = q9 && P.img(q9.src); if (i9) { A = q9; im = i9; f = Math.floor((o.t || 0) * 5) % (k9 === 'back' || k9 === 'backL' || k9 === 'front' ? A.n : 1); break; } } if (!im) return 34 * SPR_SC * (o.big ? 2 : 1) * (o.field ? 1 : 0.7); }   /* 2026-12-24 e owner 'the summoned unit still has the old design': while the new sheet was loading this fell through to the OLD v8 picture. Now another pose of the same new unit, or nothing for a moment - never the old art (tools/qa_oldart5.py) */
        if (im) { const ctx = P.ctx, k = (o.big ? 2 : 1) * (o.field ? 1 : 0.7), s0 = SPR_SC; if (A.s) SPR_SC *= A.s; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); if (A.s) ctx.imageSmoothingEnabled = true; sprite(im, f * A.w, 0, A.w, A.h, 0, 0, A.ax, A.ay, !!o.pxflip && !own, o.alpha, o.sil); SPR_SC = s0; ctx.restore(); return 34 * s0 * k; } } }   /* 2026-12-21 오너 '가까운 적에게 무기 끝이 아니라 옆에서 이펙트': 전투 중 적이 왼쪽에 있으면 좌우를 뒤집어 그쪽을 봄(o.pxflip = drawIt 의 a.fl, ?flipu=0 이면 예전처럼 늘 오른쪽) */   /* 높이 = v8 정지 그림과 같은 값(체력 막대 자리 고정) */
    const C8 = window.CH8, back = mode === 'side' && C8.back[key], at = back || C8.front[key], im = at && P.img(back ? C8.back_src : C8['front_src_' + key.slice(0, key.indexOf('_'))]); if (!im) return 20;
    const A8 = o.af != null && mode === 'side' && window.ATK8 && window.ATK8[key], ai = A8 && P.img(A8.src);   /* 2026-12-17 오너 확정 공격 모션(그린 프레임, js/atk8.js · tools/bake_atk8.py) — 프레임 번호는 drawIt 가 sim 공격 시각에 맞춰 줌 */
    const ctx = P.ctx, k = (o.big ? 2 : 1) * (o.field ? 1 : 0.7), s0 = SPR_SC; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (ai) { const h = sprite(ai, o.af * window.ATK8.cell, 0, window.ATK8.cell, window.ATK8.cell, 0, 0, window.ATK8.ax, window.ATK8.ay, false, o.alpha, o.sil); SPR_SC = s0; ctx.restore(); return h * k * 0.8; }
    if (back) o.flip = false;   /* 옛 뒷모습 그림(CH8, ?ui=old 등) = 오른쪽 면이 보이게. ★2026-12-21 오너 확정: PixelLab 유닛(PX8)은 전투 중 적이 왼쪽이면 돌아섬(o.pxflip, 얼굴은 옆모습까지 OK) — 옛 '뒷모습 = 언제나 오른쪽'(2026-12-16) 규칙은 이 결정으로 바뀜 */
    if (!o.walk && (o.atkT == null || o.atkT > 0.45)) ctx.scale(1, 1 + 0.025 * Math.sin((o.t || 0) * 3.2));   /* v7.16 뒷모습도 숨쉬기(서 있을 때 · 공격 직후 0.45초 빼고) — 뒷모습 대기 8장은 디자인이 바뀌어 막다른 길(art_src/anim_auto/idle_back/README.md) */
    const h = sprite(im, at[0], at[1], C8.cell, C8.cell, 0, 0, C8.ax, C8.ay, o.flip, o.alpha, o.sil); SPR_SC = s0; ctx.restore(); return h * k * 0.8;
  }
  /* v7.68 owner 2026-12-23: core symbols must not look like items -> cores = one-tone pale violet engraved glyphs (img/i/cg_<core>.png, PixelLab, tools/core_glyph5.py), items keep their full-colour pictures. Used everywhere a core is shown (sockets, pick 1 of 3, lists, tree). ?coreart=v767 = old coloured icons */
  const CGS = /[?&]coreart=v767/.test(location.search) ? {} : Object.fromEntries('crown rewind bell tail cherry seed torn seal echo leaf mirror ban dback tooth grail black anvil smile recoil torch fang wild candle dgold crest'.split(' ').map(k => [k, 1]));
  function pic(key, cx, cy, size) { if (key.indexOf('c_') === 0 && CGS[key.slice(2)] && (D.CORE[key.slice(2)] || {}).dice) key = 'cg_' + key.slice(2); else { const dc = key.indexOf('c_') === 0 && D.CORE[key.slice(2)]; if (dc && dc.ic) key = 'c_' + dc.ic; else if (dc && dc.dice) return picDice(key.slice(2), dc, cx, cy, size); }   /* v7.56 Slotbound 코어 = 카드 판 코어 그림을 같이 씀(ic) */ const im = P.img('img/i/' + key + '.png'); if (im) { P.ctx.drawImage(im, Math.round(cx - size / 2), Math.round(cy - size / 2), size, size); if (P.qa && P.qaBox) P.qaBox('p', 'item:' + key, Math.round(cx - size / 2), Math.round(cy - size / 2), size, size, im.src); } return !!im; }
  function picDice(k, o, cx, cy, size) {   /* v7.11 B-204 ④-나 QA: 주사위 코어(dc_* · dc2_* · dnudge · dfree · dback · dgold)는 img/i 아이콘이 없어 빈 칸이었음 → 시안 G 주사위 부품(img/g die_C · em_<계열> · arr_u · hi_gold)을 겹쳐 그림(그린 그림만, 자리 · 크기만 코드) */
    const X = P.ctx, die = P.img('img/g/' + DBN('die_C') + '.png'); if (!die) return false; const dw = size, dh = size * 84 / 82; X.drawImage(die, Math.round(cx - dw / 2), Math.round(cy - dh / 2), Math.round(dw), Math.round(dh));
    const put = (n, s2, dx, dy) => { const im = P.img('img/g/' + DBN(n) + '.png'); if (!im) return; const w = Math.round(size * s2), h = Math.round(w * im.naturalHeight / im.naturalWidth); X.drawImage(im, Math.round(cx - w / 2 + (dx || 0) * size), Math.round(cy - h / 2 - size * 0.06 + (dy || 0) * size), w, h); };
    if (o.fam) { put('em_' + o.fam, 0.42); if (k.indexOf('dc2_') === 0) put('em_' + o.fam, 0.26, 0.28, 0.26); } else if (k === 'dnudge' || k === 'dback' || k === 'recoil' || k === 'candle') put('arr_u', 0.3, 0, 0); else if (k === 'crest') { put('arr_u', 0.3, 0, 0); put('hi_gold', 0.22, 0.26, 0.26); } else put('hi_gold', 0.42); return true; }
  const FACE_SE = () => q.get('face') === 'se';   /* 2026-12-02 사용자 확정: 전투는 옆모습(e). 비스듬한 그림은 주소에 ?face=se 를 붙였을 때만(보관용) */   /* 전투 방향: e = 완전 옆(걷기 · 공격 그림 있음) / se = 비스듬히(미리보기) */
  const GLIDE = /^(storm_[123]$|storm_[012]_|mech_[12]$|mech_[01]_|fire_1$|fire_0_|frost_1$|frost_0_)/;
  const artOf = u => D.unitArt(u.fam, u.g, u.star, u.br).art;
  /* ★오너 확정(2026-12-21 2차): 적이 왼쪽에 있으면 유닛이 돌아서는 지금 동작 그대로(얼굴은 옆모습까지) — ?flipu=0 은 비교용 예전 동작으로만 남김.
     2026-12-21 발사점 전수 점검: 바라보는 쪽(a.fl = 왼쪽) — 적이 10px 넘게 왼쪽이면 왼쪽으로, 4px 넘게 오른쪽으로 돌아오면 오른쪽으로(사이에서는 그대로 = 떨림 없음) */
  const FLIPU = q.get('flipu') !== '0';
  const uFace = (a, ux, tx, dy) => { if (!FLIPU) { a.fl = false; return false; } const th = dy == null ? 10 : Math.min(10, Math.max(3, Math.abs(dy) * 0.3)); if (!a.fl && tx < ux - th) a.fl = true; else if (a.fl && tx > ux + Math.min(4, th)) a.fl = false; return !!a.fl; };   /* 2026-12-26 오너 4번: 돌아서는 기준 = 거리에 맞춤(약 17도). 옛 '10픽셀'은 바로 앞에 붙은 근접이 왼쪽 위 적을 오른쪽을 보고 침(근접 공격의 8%) */
  /* 2026-12-26 아이템 48(오너: 정옆 · 앞 공격 그림은 유료로 안 만듦 → 있는 그림 + 코드 동작 = 프로토타입). 그려진 자리 기준으로 적이 화면 아래(20도 넘게)면 '앞을 보고' 침: 앞모습 그림 + 뒤로 젖힘 → 닿는 순간 적 쪽 돌진 → 0.25초에 되돌아옴.
     정옆(±20도)은 옆으로 뻗은 atk / atkL 그림을 그대로 씀. 되돌림 각도(14도)를 따로 있어 떨림 없음. 판정 시각 · 피해는 sim 그대로 */
  const fDown = (a, dx, dy) => { const r = dy / (Math.abs(dx) + 0.01); if (!a.fd && dy > 3 && r > 0.364) a.fd = true; else if (a.fd && r < 0.25) a.fd = false; return !!a.fd; };
  const dnSee = (u, a, p) => { if (u.tx == null || (!u.mv && Math.hypot(u.x - u.tx, (u.y - u.ty) * D.LAT) > u.rng + 6)) return !!(a.fd = false); const t = pos(u.tx, u.ty); return fDown(a, t.x - p.x, t.y - 9 - p.y); };   /* 9 = 몬스터를 위로 올려 그리는 몫(D.MON_LIFT 가운데) */
  const LUNGE = { back: 3, go: 9, ret: 0.25, sq: 0.1 };
  /* q = 예비 동작 0~1(없으면 null) · t = 닿은 뒤 지난 시간(없으면 null) → [적 쪽으로 간 거리 px, 가로 배율, 세로 배율] */
  const lunge = (q, t, amp) => { if (t != null && t >= 0 && t < LUNGE.ret) { const k = Math.max(0, (t - 0.04) / (LUNGE.ret - 0.04)), e = (1 - k) * (1 - k); return [LUNGE.go * amp * e, 1 - LUNGE.sq * e, 1 + LUNGE.sq * e]; } if (q != null) { const e = q < 0.88 ? Math.sin(q / 0.88 * Math.PI / 2) : 1 - (q - 0.88) / 0.12 * 1.6; return [-LUNGE.back * amp * e, 1 + LUNGE.sq * 0.7 * Math.max(0, e), 1 - LUNGE.sq * 0.7 * Math.max(0, e)]; } return null; };
  /* 무기 끝(발사점): js/tip8.js(tools/tip_calc5.py — 공격 장마다 · 손본 값 art_src/anim_auto/tip_fix.json) → 없으면 px8.js 의 맞는 장 한 점. 좌표 = 공격 줄 그림 한 칸, 기준점 ax · ay 에서 떨어진 만큼 × 크기 · 뒤집으면 좌우 거울 */
  const tipOf = (key, A, fr, mon) => { const T = window.TIP8 && window.TIP8[mon ? 'm' : 'u'][key]; if (T && T[fr]) return T[fr]; if (!mon && A && A.tip) return typeof A.tip[0] === 'number' ? A.tip : A.tip[fr] || A.tip[A.hit]; return null; };
  // ───── 전장 그리기
  /* v7.67 owner 2026-12-23 (5) arena sides: the arena picture is drawn larger than the screen is wide, so its left / right ~16% (walls, banners, bushes, rubble) was cut off and the sides (where no unit or monster can stand) were bare ground.
     Layers, back to front:  1 arena picture  ->  2 side scenery (img/g/side_<stage>_L/R.png = the cut-off part of the same picture, baked by tools/arena_side5.py, inner edge fades out over ground)
                             ->  3 side gimmick slot (SIDE_GIM: nothing yet - a shooting-range style gimmick goes here, between scenery and units)  ->  4 units / monsters / effects.
     The side layers sit at the screen edges only when the picture is cropped (tall phones). ?side=0 = off (compare) */
  const SIDE_OFF = /[?&]side=0/.test(location.search), SIDE_GIM = [], SIDE9 = { w: 225, edge: 150, x: 50 };   /* SIDE9 = 새 전장 양옆 그림: 폭 · 길과 만나는 줄(원본 px) · 그 줄이 놓이는 화면 x. SIDE_GIM: [{ side: 'L' | 'R', draw(ctx, x, y, w, h) }] */
  function drawArenaSide(ctx, aw) { if (SIDE_OFF) return; const x0 = Math.round((W - aw) / 2), a9 = arenaG(), st9 = a9.startsWith('img/st/'); if (x0 > -6 && !(st9 && D.WIDE > 1)) return; const nm = a9.replace('/ar_', '/side_').replace(/(_b)?\.\w+$/, st9 ? '' : '$1'), x9 = st9 ? '.webp' : '.png', L = P.img(nm + '_L' + x9), R = P.img(nm + '_R' + x9), sw = (st9 ? 190 : 150) / 810 * aw;
    if (st9 && D.WIDE > 1) { const k = aw / 810, w9 = SIDE9.w * k, o9 = SIDE9.x - SIDE9.edge * k; if (L) ctx.drawImage(L, o9, OY, w9, aw); if (R) ctx.drawImage(R, W - o9 - w9, OY, w9, aw); if (PLU && PLU.pads) PLU.pads(a9.replace(/^.*\/ar_|\.\w+$/g, '')); }   /* v8.03: 폰 길이와 상관없이 땅 끝이 늘 같은 자리(화면 폭 270 중 50 · 220) → 넓어진 길 + 받침 자리가 어긋나지 않음 */
    else { if (L) ctx.drawImage(L, 0, OY, sw, aw); if (R) ctx.drawImage(R, W - sw, OY, sw, aw); }
    for (const g of SIDE_GIM) g.draw(ctx, g.side === 'L' ? 0 : W - sw, OY, sw, aw); }
  /* v7.68 owner 2026-12-23 'middle props = mockup B': ruined pillars, rubble, sword + shield, horned skull only along both edges of the lane, the lane itself stays empty.
     img/g/prop_<stage>.png (tools/arena_props5.py, same props and places as art_src/center_props_20261223 layer B, re-toned per arena). Glued to the arena picture (same scale), so it never drifts from the lane.
     Order: 1 arena -> 2 side scenery -> 3 side gimmicks -> 4 PROPS -> 5 PROP_GIM (empty slot for later middle gimmicks) -> units / monsters / effects. ?props=0 = off */
  const PROP_OFF = /[?&]props=0/.test(location.search), PROP_BOX = [200, 180, 420, 460], PROP_GIM = [];   /* PROP_BOX = x, y, w, h in arena px (810); PROP_GIM: [{ draw(ctx, x0, y0, k) }], k = screen units per arena px */
  function drawArenaProps(ctx, aw) { if (PLU && PLU.pads && !arenaG().startsWith('img/st/')) PLU.pads(/storm|moon/.test(arenaG()) ? 'cave_n' : /cave/.test(arenaG()) ? 'cave_d' : /waste/.test(arenaG()) ? 'waste_d' : /boss/.test(arenaG()) ? 'waste_n' : 'meadow_d'); if (PROP_OFF) return; const k = aw / 810, x0 = Math.round((W - aw) / 2), im = arenaG().startsWith('img/st/') ? null : P.img(arenaG().replace('img/g/ar_', 'img/g/prop_'));   /* 새 전장(img/st)은 소품이 그림에 들어 있음 */
    if (im) for (const [x, y, w, h, ox, oy] of D.WIDE > 1 ? [[0, 0, 205, 200, -20, 0], [0, 200, 205, 260, -20, -57], [205, 0, 215, 380, 20, 0], [205, 380, 215, 80, 20, 46]] : [[0, 0, 420, 460, 0, 0]]) { const q = im.width / 420; ctx.drawImage(im, x * q, y * q, w * q, h * q, x0 + (PROP_BOX[0] + x + ox) * k, OY + (PROP_BOX[1] + y + oy) * k, w * k, h * k); }   /* v8.03: 넓어진 만큼 좌우 소품도 바깥으로(유닛 자리에 안 걸리게) */ for (const g of PROP_GIM) g.draw(ctx, x0, OY, k); }
  function drawField() {
    { const sm = window.CH8 && window.CH8.mon && D.MON_V8 ? {} : D.STAGES[G.stage].art; /* 2026-12-24 e: old monster sheets are never drawn with the new set */ for (const k in sm) for (const nm of [].concat(sm[k])) { const q = MON[nm]; if (q) P.img(q.src); const q2 = AN.mons[nm]; if (q2) P.img(q2.move_east.src); } { const M8 = window.CH8 && window.CH8.mon; if (M8 && D.MON_V8) for (const k in D.MON) { const q8 = M8[D.monArt(G.stage, k, G.wave)]; if (q8) { P.img(q8.src); for (const y9 of ['atk', 'idle', 'cast', 'rise', 'die', 'sk', 'gd']) if (q8[y9]) P.img(q8[y9].src); } } { const q9 = M8 && M8['v8m_' + D.v8Theme(G.stage) + '_mid']; if (q9) for (const y9 of [q9, q9.atk, q9.idle, q9.rise, q9.die]) if (y9) P.img(y9.src); } } if (F10.edge && G.items.includes('trap')) P.img(F10.edge); for (const k in SFX) P.img(SFX[k].src); for (const k in (window.FX6P || {})) P.img(window.FX6P[k].src); if (window.FX6R) P.img(window.FX6R.src); }   /* 몬스터 공격 그림 · 이펙트 그림 미리 불러 두기 */
    const ctx = P.ctx, prep = G.phase === 'prep', battle = G.phase === 'battle';
    if (!UIG) P.parch(FX - 3, FY - 3, FW + 6, FH + 6); ctx.save(); ctx.beginPath(); ctx.rect(FX, FY, FW, FH); ctx.clip();
    if (S.shake > S.t) ctx.translate(Math.round(rr(S.t * 60) * 3 - 1.5), 0);
    if (UIG) { const bg = P.img(arenaG()) || P.img(BG.src); if (bg) { const sm = ctx.imageSmoothingEnabled, sc = arenaSc(), aw = BG.w * sc; ctx.imageSmoothingEnabled = true; ctx.drawImage(bg, Math.round((W - aw) / 2), OY, aw, aw); drawArenaSide(ctx, aw); if (BGM) { const x9 = Math.round((W - aw) / 2); BGM.arena(P, arenaG().replace('img/g/ar_', '').replace('.png', '').replace('storm_', '').replace('moon', 'boss'), x9, OY, aw / 810, W, !SIDE_OFF && x9 <= -6, S.t, stormOn()); } drawArenaProps(ctx, aw); ctx.imageSmoothingEnabled = sm; } else P.rect(FX, FY, FW, FH, '#4a4a2e'); }   /* B-204 전투장 그림(스테이지 · 보스 웨이브) */
    else { const bg = P.img(D.bgOf(G.stage, G.diff)) || P.img(D.STAGES[G.stage].bg) || P.img(BG.src); if (bg) ctx.drawImage(bg, OX, OY, BG.w, BG.h); else P.rect(FX, FY, FW, FH, '#5a9a4a'); }
    /* 2026-12-20 오너 '유닛 옮길 때 무슨 점 표시(버그)': 끌 때 그리던 놓을 곳 점 격자 + 앞 한계 빨강·흰 점선(코드 도형) 없앰. 놓을 수 없는 곳은 끄는 유닛 테두리가 빨강(아래 drag 그리기)으로만 알림 */
    if (MSKN) { MSK.tick(); MSK.dim(0, FY, W, BOT - FY); if (PARU) PARU.dim(0, FY, W, BOT - FY); MSK.ground(); }
    if (TRU) TRU.ground();   /* 스테이지 고유 규칙 바닥 표시(js/terrui5.js) */
    if (PLU) PLU.ground();   /* 2026-12-26 배치 아이템 바닥 층(구역 표시 · 지뢰 · 넝쿨 · 진흙) = 모든 몸 아래 */
    if (S.absorb) P.rect(FX, FY, FW, FH, 'rgba(10,6,14,0.5)');
    if (S.sfx) { ctx.imageSmoothingEnabled = true; for (const f of S.sfx) { if (!SFX_GROUND[f.k]) continue; const F = SFX[f.k], im = P.img(F.src), i = Math.floor((S.t - f.t0) * F.fps); if (i < 0 || !im || i >= F.n) continue; const w = F.w / 2 * f.sc, h = F.h / 2 * f.sc; ctx.globalAlpha = f.a; ctx.globalCompositeOperation = SFX_ADD[f.k] ? 'lighter' : 'source-over'; ctx.drawImage(im, i * F.w, 0, F.w, F.h, f.x - F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); if (F.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f.a * 0.5; ctx.drawImage(im, i * F.w, 0, F.w, F.h, f.x - F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); } } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; }   /* 톤 2026-12-10: 마법진 = 발밑 바닥 층(지침 사례 24) */   /* 톤 2026-12-10: 마법진은 발밑 = 바닥 층(지침 사례 24) */
    const list = [];
    for (const u of G.units) { if (S.hide[u.id] > S.t) continue; if (S.drag && S.drag.id === u.id && S.drag.moved) continue; if (battle && u.dead && !((S.ua[u.id] || {}).dieT > S.t - 0.35)) continue;   /* 2026-12-21 오너 버그 '죽은 유닛이 맵에 반투명하게 남음': 쓰러지면 0.35초 흐려지고 사라짐(다음 준비 때 다시 보임) */ const p = battle && u.x != null ? ipPos(u) : uPos(u); list.push({ y: PLU && u.tw ? PLU.uy(u) || p.y : p.y, u, p }); }
    for (const m of (G.gone && G.gone.length ? G.mons.concat(G.gone) : G.mons)) { if (m.dead && !(S.ma[m.id] && S.ma[m.id].die > S.t)) continue; const p = m.dead ? mpos(m) : ipPos(m); { const A = S.ma[m.id], K = A && A.w9 != null && ((window.CH8 || {}).mon || {})[m.art];   /* night 2026-12-24: a boss that comes out of the ground stays hidden behind the gate and the name plate, then bursts out below them (or at once when hit) */ if (K) { const go = p.y + mLift(m) >= FY + (m.boss ? (MSKN ? 142 : 106) : MSKN ? 96 : 80) || m.dead || (A.hurt0 != null && A.hurt0 <= S.t && A.hurt0 > A.w9); if (!go) { if (EMG && p.y < EMD()[0] + EMD()[1]) continue; if (Math.floor((S.t - A.w9) / 0.45) !== A.wn9) { A.wn9 = Math.floor((S.t - A.w9) / 0.45); sfx(MSKN ? 'stepd' : 'puff', p.x + (A.wn9 % 2 ? 9 : -9), p.y + 3, { sc: 1.5, on: m }); } continue; } if (MSKN && !m.dead && MSK.enter(m, A, p)) { if (A.w9 != null) continue; } else { A.w9 = null; A.born = S.t; if (!m.dead) { sfx('b8_rise', p.x, p.y + 2, { sc: m.boss ? 1.5 : 1.1, on: m, under: 1 }); S.shake = Math.max(S.shake || 0, S.t + 0.25); if (S.speed < 4) snd('thud', 200); } } } const N = A && !m.dead && m.mv && ((window.CH8 || {}).mon || {})[m.art]; if (N && N.nosh && Math.floor(S.t / 0.28) !== A.dg9) { A.dg9 = Math.floor(S.t / 0.28); sfx(MSKN ? 'stepd' : 'puff', p.x + ((A.dg9 * 37) % 5 - 2) * 9, p.y + 5, { sc: 1.1, on: m }); }   /* bodies in a hole / sand / lava break the floor in front of them while they move */ } if (EMG && !m.dead) { const A = S.ma[m.id] || (S.ma[m.id] = {}); if (A.em != null && A.em < 1) { const [e0, eR] = EMD(), u = (p.y - e0 - (m.boss ? 8 : 0)) / eR, hit = A.hurt0 != null && A.hurt0 <= S.t; A.em = hit ? 1 : Math.max(0, Math.min(1, u)); if (A.em >= 1 && !A.emd) { A.emd = 1; sfx('b8_dust', p.x, p.y + 2, { sc: 0.8 * (m.boss ? 2.2 : D.MON[m.k].hp >= 80 ? 1.4 : 1), on: m }); } if (A.em <= 0) continue; } }   /* v8.02 굴 천장 · 웨이브 판 밑에서 튀어나와 떠 있던 것 → 굴 어귀에 발이 닿을 때부터 어둠에서 걸어 나옴(자리 · 속도 · 맞는 판정은 그대로) */ list.push({ y: p.y + (MFRONT ? mLift(m) + MFRONT : 0), m, p }); }
    if (PLU) PLU.items(list); if (AIDU) AIDU.items(list); if (TRU) TRU.items(list);
    for (const it of list) it.z = zKey(it.y, it.p && it.p.x); list.sort((a, b) => a.z - b.z);
    const drawIt = it => { if (it.pl) { PLU.one(it); return; } if (it.aid) { AIDU.one(it); return; } if (it.tr) { TRU.one(it); return; }   /* v6.59 B-133: 한 항목 그리기 — 보스는 UI(웨이브 띠 · 진영 · 흡수 단추) 위에 한 번 더 그림 */
      if (it.u) { const u = it.u, p = it.p, a = S.ua[u.id] || (S.ua[u.id] = {}), dead = battle && u.dead, art = artOf(u), A8u = atk8Of(art);
        let x = p.x, y = p.y, flip = false, sil = null;
        if (battle && !dead) { const tp = u.tx != null ? pos(u.tx, u.ty) : { x: p.x + 10, y: p.y - 5 }; flip = tp.x < p.x - 2; uFace(a, p.x, tp.x, tp.y - p.y); const dx = tp.x - p.x, dy = tp.y - p.y, dl = Math.hypot(dx, dy) || 1;
          if (u.mv && !FACE_SE() && !(SIDE[art] && SIDE[art].walk)) y -= GLIDE.test(art) ? Math.sin((S.t + u.id) * 5) * 0.5 : Math.abs(Math.sin((S.t + u.id) * 11)) * 1.5;   /* 떠다니거나 굴러가는 것은 미끄러지듯 */
          if (a.atk != null && !A8u) { const k = (S.t - a.atk) / 0.2, amp = !FACE_SE() && SIDE[art] && SIDE[art].atk ? 0.35 : 1; if (k < 1) { const e = (k < 0.25 ? -k * 4 : Math.sin((k - 0.25) / 0.75 * Math.PI) * 3) * amp; x += dx / dl * e; y += dy / dl * e; } }
          if (u.mv && SIDE[art] && SIDE[art].walk) y = p.y; }
        if (a.hurt > S.t) x += 0.5; x += noShake('u' + u.id);   /* v7.43 잠긴 유닛을 먹이려 함 = 그 유닛이 옆으로 흔들림(글 대신) */
        if (S.sel === u.id || (S.tip && S.tip.id === u.id) || (S.drag && S.drag.moved && S.drag.id === u.id)) sil = '#ffffff'; if (S.absorb) sil = S.drag && S.drag.moved && S.drag.id === u.id ? '#e2574f' : S.drag && S.drag.over === u.id ? '#ffffff' : '#7ed06a'; else if (S.drag && S.drag.moved && S.drag.over === u.id) sil = '#7ed06a';   /* B-222 ② 모드가 아닐 때 받을 유닛 = 초록 테 */
        if (a.kb != null && S.t - a.kb < D.KB.slide + D.KB.stag) { const k = S.t - a.kb; if (k < 0.12) { sil = 'flash'; FLASH_A = 1.6; } else if (k > D.KB.slide) x += Math.sin(k * 45) * 1.5; }   /* v6.61 B-134 밀린 유닛: 맞는 순간 흰 번쩍 0.12초 → 경직 동안 좌우로 떨림(검토 2026-12-11 '누가 밀렸는지 모름') */
        const bk = a.land ? S.t - a.land : 9; let bsq = null; if (a.born && S.t - a.born < 0.4) sil = D.GCOL[u.g];   /* born = 흡수 · 스킬 때 등급색 테 */   /* B-073 착지: 12px 위에서 작게 시작해 커지며 떨어지는 흰 실루엣(0.1초) → '착' 눌렸다 돌아옴 + 색이 차오름(0.2초) → 희귀 이상은 등급색 테 0.4초 */
        if (bk >= 0 && bk < 0.6) { if (bk < 0.1) { const q = bk / 0.1; y -= 12 * (1 - q * q); bsq = [0.6 + 0.3 * q, 0.75 + 0.45 * q]; } else if (bk < 0.3) { const q = (bk - 0.1) / 0.2, e = Math.sin(q * Math.PI) * (1 - q * 0.5); bsq = [1 + 0.22 * e, 1 - 0.2 * e]; }
          if (bk < 0.28) { sil = 'flash'; FLASH_A = bk < 0.1 ? 2 : 2 * (1 - (bk - 0.1) / 0.18); } else if (u.g >= 1) sil = D.GCOL[u.g]; }
        if (a.pro && S.t < a.pro.t0 + a.pro.d) { const q = (S.t - a.pro.t0) / a.pro.d; sil = 'flash'; FLASH_A = 2 * (1 - Math.max(0, (q - 0.45) / 0.55)); bsq = q < 0.35 ? [1 + 0.1 * Math.sin(q / 0.35 * Math.PI), 1 + 0.14 * Math.sin(q / 0.35 * Math.PI)] : null; }   /* 아이템 54: 빛기둥 안에서 흰 몸 → 새 모습의 색이 차오름 */
        /* 2026-12-24 e owner: the dotted star ring under 2 / 3 star units looked like leftover pixels (code-drawn dots) - removed, stars are shown on cards and tips */
        const hop = 0;   /* 전투 시작 때 폴짝 뛰지 않고 바로 옆모습으로 */
        if (!battle) { fx9Load(u, a); const sd = SIDE[art]; if (FACE_SE()) { if (DIR[art] && DIR[art].se) P.img(DIR[art].se.src); } else if (sd) { if (sd.atk) P.img(sd.atk.src); if (sd.walk) P.img(sd.walk.src); } }   /* 전투 그림 미리 불러 두기 */
        const sideNow = battle && (G.t >= D.UNIT_WAIT / D.speedMul(G.wave) || (a.trnW === G.wave) || (a.atk != null && S.t - a.atk < 0.6) || (A8u && u.tx != null && u.cd <= atkTime(u, A8u).hitT + 0.1 && Math.hypot(u.x - u.tx, (u.y - u.ty) * D.LAT) <= u.rng));   /* 전투 시작 뒤 기다리는 동안은 앞모습 → 기다린 다음 옆으로 돌고 이동(먼저 쏘게 된 유닛만 바로 돎) · 2026-12-26 아이템 48 오너 '앞을 보는데 공격은 뒤로': 먼저 쏘는 유닛은 닿는 장이 아니라 예비 동작 시작 전에 돌아서고, 한 번 돌아서면 그 전투 동안 앞모습으로 되돌아가지 않음 */ if (sideNow) a.trnW = G.wave; else if (!battle) a.trnW = null;
        const dn = sideNow && !dead && !!A8u && dnSee(u, a, p); let lq = null, lt = null;
        let af = null; if (A8u && battle && !dead && sideNow) { const r = atkTime(u, A8u);   /* 2026-12-17 그린 공격 모션: 맞는 장(hit) = sim 공격 순간. 그 전 예비 동작은 다음 공격까지 남은 시간(u.cd)으로 미리 재생 */
          if (a.atkG != null && G.t - a.atkG >= 0) lt = G.t - a.atkG; if (lt != null && lt < r.dur - r.hitT) af = Math.min(A8u.n - 1, A8u.hit + Math.floor((G.t - a.atkG) / r.ts * A8u.fps));
          else if (!u.mv && u.tx != null && u.cd > 0 && u.cd <= r.hitT && Math.hypot(u.x - u.tx, (u.y - u.ty) * D.LAT) <= u.rng) { const q9 = lq = (r.hitT - u.cd) / r.hitT; if (A8u.tm) { af = 0; while (af + 1 < A8u.hit && A8u.tm[af + 1] <= q9) af++; if (u.cd <= 0.075 * (S.speed || 1)) fx9Pre(u, a, x, y); } else af = windF(q9, A8u.hit); } }
        if (dn && u.mv) { a.dw = (a.dw || 0) + Math.min(8, a.dx9 == null ? 0 : Math.hypot(p.x - a.dx9, p.y - a.dy9)); y -= Math.abs(Math.sin(a.dw / 9 * Math.PI)) * 2; } a.dx9 = p.x; a.dy9 = p.y;   /* 뒤로 돌아 걸어갈 때: 앞을 보는 걷기 그림이 없어 앞모습 + 걸음(9px)마다 2px 들썩 */
        if (dn && !u.mv) { const t = pos(u.tx, u.ty), ex = t.x - p.x, ey = t.y - 9 - p.y, el = Math.hypot(ex, ey) || 1, L = lunge(lq, lt, u.rng > 85 ? -0.45 : 1); if (L) { x += ex / el * L[0]; y += ey / el * L[0]; if (!bsq) bsq = [L[1], L[2]]; } af = null; }   /* 원거리는 반동(쏘는 반대쪽으로 짧게) */
        a.dn = dn; if (bsq) { ctx.save(); ctx.translate(x, y); ctx.scale(bsq[0], bsq[1]); ctx.translate(-x, -y); }
        if (!battle || dead) a.fl = false; SPR_SC = D.UNIT_SCALE; const h = drawUnitArt(art, x, y + hop, sideNow && !dn ? 'side' : 'front', { af, pxflip: !!(sideNow && !dn && a.fl), field: 1, t: S.t + u.id * 0.37, alpha: dead ? Math.max(0, 1 - (S.t - (a.dieT || 0)) / 0.35) * 0.85 : 1, sil, flip, atkT: battle && a.atk != null ? S.t - a.atk : null, walk: battle && u.mv, wst: battle && !dead ? a : null, wxy: [x, y] }); SPR_SC = 1; FLASH_A = 0.75; if (bsq) ctx.restore();
        /* 머리 위 등급 글자는 넣지 않음 — 착지 자리 바로 위에 이름 (등급) · 확률 알림이 같은 때 뜸(겹쳐 가려짐, 2026-12-09 c3 캡처) */
        if (!dead) { if (battle) { if (MSKN) MSK.status(u, x, y, h); if (UIG) hpG(x, Math.round(y - h - 9), 26, 6, u.hp / u.mhp, 0); else P.bar(Math.round(x - 4.5), Math.round(y - h - 3), 9, 1, u.hp / u.mhp, '#7ed06a'); let sx = x - 5; for (const [on, col] of [[u.chillT > 0, '#7fd6f2'], [u.emberT > 0, '#ef8a2a'], [u.guardT > 0, '#f2c84b']]) if (on) { P.rect(sx, y - h - (UIG ? 13 : 6), 2, 2, col); sx += 3; } } if (u.lock && prep) P.icon('lock', x + 4, y - h - 2, 0.5);
          if (prep && G.pending.some(q2 => q2.uid === u.id)) P.icon('aup', x - 2.5, y - h - 5 - (Math.floor(S.t * 3) % 2), 1, true);
          if (!u.tmp) P.hit(x - 11, y - h - 3, 22, h + 8, { unit: u.id }); a.h = h; }
      } else { const m = it.m, p = it.p, M = D.MON[m.k], a = S.ma[m.id] || (S.ma[m.id] = {}), mo = AN.mons[m.art] || AN.mons[M.art] || AN.mons.meadow_boss; if (!mo) return;
        const v8m = window.CH8 && window.CH8.mon && window.CH8.mon[m.art], an = v8m || mo.move_east, im = P.img(an.src);   /* v7.12 B-205 ② 새 몬스터 = 정면 정지 그림 한 장(걷기 · 공격 그림은 B-206) — 움직임은 아래 코드(내딛기 · 걸음 들썩 · 보스 쿵쿵) */ if (!im) return; const N9 = v8m && v8m.n9 ? v8m : null, BS9 = (m.boss && UIG ? D.BOSS_SC : 1) * ((v8m && v8m.sc) || 1), dying = m.dead ? Math.max(0, Math.min(1, (a.die - S.t) / (N9 && N9.die ? 0.09 : m.boss ? 0.35 : m.mid ? 0.2 : 0.1))) : a.em != null && a.em < 1 ? a.em : 1;   /* v6.40 보스는 0.6초에 걸쳐 흐려짐(M-17 보스) */
        let x = p.x, y = p.y; if (m.dead && (m.boss || m.mid)) { x += (rr(Math.floor(S.t * 45) + m.id * 7) - 0.5) * (m.boss ? 3.2 : 2); y += (rr(Math.floor(S.t * 45) * 1.7 + m.id) - 0.5) * (m.boss ? 1.6 : 1); }   /* v7.67 (8) the boss-class body shakes while it holds white before bursting */ const tp = m.tx != null ? pos(m.tx, m.ty) : { x: p.x - 10, y: p.y + 5 }, flip = tp.x < p.x + 2, dx = tp.x - p.x, dy = tp.y - p.y, dl = Math.hypot(dx, dy) || 1;
        const v8a = v8m && v8m.atk, mk = m.art || M.art, ma = v8a || MON[mk], mi = ma && P.img(ma.src), at = a.atk != null ? S.t - a.atk : 9, AT = (m.boss && !mi && !m.dead ? 0.55 : 0.4) / D.ATK_SPD, maf = v8a && mi && !m.dead ? monAtkF(m, a, v8a) : null;   /* 2026-12-17 새 몬스터 공격 8장(js/ch8.js mon.atk): 때리는 장(hit) = sim 공격 순간 · 그 전 장은 다음 공격까지 남은 시간(m.cd)으로 미리 */   /* v6.41 B-115 그림 없는 보스는 0.55초(예고 0.17초가 보이게) */   /* 공격 그림(8장 · 0.4초) */
        const bz = m.boss && !mi && !m.dead;   /* v6.41 B-115 공격 그림 · 걸음 그림이 약한 보스(고목 등): 코드로 걸음 · 내려찍기 자세(오너 2026-12-09 22:45 '이동 모션 없이 다가오고 공격 모션도 없다') */
        if (at < AT) { const k = at / AT, e = (k < 0.3 ? -k / 0.3 : Math.sin((k - 0.3) / 0.7 * Math.PI) * 1.6) * (v8a ? 0 : mi ? 1.2 : bz ? 6 : 2.2); x += dx / dl * e; y += dy / dl * e; if (bz) y -= k < 0.3 ? k / 0.3 * 10 : Math.max(0, 10 - (k - 0.3) / 0.12 * 10); }
        let ml = null; if (v8a && !m.dead && m.tx != null && dy < Math.abs(dx) * 0.364 && !(m.stun > 0) && !(m.kbW > 0)) { ml = lunge(maf != null && maf < v8a.hit ? maf / Math.max(1, v8a.hit) * 0.88 : null, a.atkG != null && G.t >= a.atkG ? G.t - a.atkG : null, m.rng >= 100 ? -0.3 : m.boss ? 0.5 : 0.85); if (ml) { x += dx / dl * ml[0]; y += dy / dl * ml[0]; } }   /* 2026-12-26 아이템 48: 몬스터 그림은 앞모습뿐 → 맞는 유닛이 정옆 · 위(몬스터가 유닛 뒤)면 공격 그림 + 그쪽으로 짧은 돌진(원거리는 반동) */
        let bw2 = 0; if (bz && m.mv && !(at < AT) && m.stun <= 0) { const ph = (S.t + m.id * 0.37) * 1.7, st = Math.abs(Math.sin(ph * Math.PI)); y -= st * 2; bw2 = Math.sin(ph * Math.PI); const sn = Math.floor(ph); if (a.stp !== sn) { if (a.stp != null) { sfx('stepd', p.x + (sn % 2 ? 7 : -7), p.y + 1, { sc: 1.5, on: m }); S.shake = Math.max(S.shake || 0, S.t + 0.03); } a.stp = sn; } }
        if (v8m && (v8m.n === 1 || v8m.bob) && !bz && m.mv && !m.dead && !(at < AT) && !(m.stun > 0)) { if (WALK_OLD) y -= Math.abs(Math.sin((S.t + m.id * 0.37) * 9)) * 2; else { const hp = an.h / 2 * D.UNIT_SCALE, d0 = a.bx == null ? 0 : Math.hypot(p.x - a.bx, p.y - a.by); a.bd = (a.bd || 0) + (d0 > 8 ? 0 : d0); const ph = a.bd / Math.max(4, strideCyc(m.art, D.UNIT_SCALE, hp) * MSTEP(m)) * 2, st = Math.sin(ph * Math.PI) ** 2; y -= st * 0.008 * hp; } } a.bx = p.x; a.by = p.y;   /* v7.60 걷기 그림이 없는 몬스터: 한 걸음(몸 높이 × 0.9)마다 한 번 들썩 — 거리 기준이라 멈추면 같이 멈춤 */   /* v7.12 새 몬스터 정지 그림: 걸을 때 들썩(자리 값만) — v7.16 걷기 8장 그림이 있는 몬스터는 그림이 걸으므로 들썩 안 함(다리가 가려진 3마리 = bob 은 들썩도) */
        { const q = a.push == null ? 9 : (S.t - a.push) / MV.pushT; if (q >= 0 && q < 1) { const hk = (q < 0.2 ? q / 0.2 : (1 - (q - 0.2) / 0.8) ** 2) * MV.push * an.h / 2 * D.UNIT_SCALE * (m.boss ? 0.5 : 1); x -= dx / dl * hk; y -= dy / dl * hk; } }   /* v7.69 hit push: 3.5% of body height, eased, at most once per 0.3s (was 2.5px on every hit = the body jittered under fast attacks); the white flash still answers every hit */
        const X9 = pose9(m, a, v8m, maf); SPR_SC = D.UNIT_SCALE * BS9 * (bz && at < AT ? (at / AT < 0.3 ? 1 + 0.14 * at / AT / 0.3 : 1.14 - 0.14 * Math.min(1, (at / AT - 0.3) / 0.2)) : bz && m.mv ? 1 + 0.025 * Math.abs(bw2) : 1); if (a.hurt > S.t && !(a.hurt0 > S.t)) FLASH_A = 0.75 + 1.25 * Math.min(1, (a.hurt - S.t) / 0.1); const bnk = a.born != null ? (S.t - a.born) / 0.4 : 1; if (bnk < 1 && !(N9 && N9.rise)) { SPR_SC *= 0.45 + 0.55 * easeB(bnk); FLASH_A = 0.01 + 2 * (1 - bnk); } const dfl9 = N9 && N9.die && m.dead ? (S.t - (a.dieT || 0) < 0.07 || a.die - S.t < 0.12) : true; if (m.dead) { FLASH_A = 2; SPR_SC *= 1 + (N9 && N9.die ? 0.04 : 0.12) * (1 - dying); } const wf = (a.hurt > S.t && !(a.hurt0 > S.t)) || (bnk < 0.85 && !(N9 && N9.rise)) || (m.dead && dfl9 && !(a.hurt0 > S.t));   /* v6.40 B-107 ③ 등장 = 흰 실루엣으로 작게 솟아 0.4초에 색이 차오름 · 쓰러짐 = 흰 실루엣으로 부풀며 흐려짐(M-17 ②) */   /* v6.35 B-107 맞은 몸 흰 채움(M-16 ③): 처음엔 거의 흰 실루엣 → 0.1초에 걸쳐 원래 번쩍 세기로 */ let h; const FZ9 = !m.dead && m.frz && G.frzT > 0 ? a.fzL || (a.fzL = a.last || null) : (a.fzL = null); if (FZ9 && FZ9.im) { sprite(FZ9.im, FZ9.sx, 0, FZ9.sw, FZ9.sh, p.x, p.y, FZ9.ax, FZ9.ay, FZ9.flip, 1, wf ? 'flash' : '#aee9ff'); h = (N9 && N9.bh || an.h) / 2 * SPR_SC; } else if (m.dead && N9 && !N9.die && a.last && a.last.im) { const L = a.last; sprite(L.im, L.sx, 0, L.sw, L.sh, x, y, L.ax, L.ay, flip, dying, wf ? 'flash' : null); h = (N9.bh || an.h) / 2 * SPR_SC; } else if (X9 && P.img(X9.A.src)) { const A = X9.A, ig = P.img(A.src); if (!m.dead) a.last = { im: ig, sx: X9.f * A.w, sw: A.w, sh: A.h, x, y, ax: A.ax, ay: A.ay, flip, sc: SPR_SC }; stride(a, p.x, p.y, false, 2, 20, 0, 40); sprite(ig, X9.f * A.w, 0, A.w, A.h, x, y, A.ax, A.ay, flip, dying, wf ? 'flash' : null); h = (N9.bh || an.h) / 2 * SPR_SC; } else if (v8a ? maf != null : (mi && at < AT && !m.dead)) { const af = v8a ? maf : Math.min(7, Math.floor(at / AT * 8)); a.last = { im: mi, sx: af * ma.w, sw: ma.w, sh: ma.h, x, y, ax: ma.ax, ay: ma.ay, flip, sc: SPR_SC }; sprite(mi, af * ma.w, 0, ma.w, ma.h, x, y, ma.ax, ma.ay, flip, dying, wf ? 'flash' : null); h = an.h / 2 * SPR_SC; }
        else { const wmv = !(m.stun > 0) && !!m.mv && !m.dead, f = WALK_OLD || an.order.length < 2 ? animFrame(an, wmv ? S.t + m.id * 0.3 : 0.01) : an.order[stride(a, p.x, p.y, wmv, an.order.length, strideCyc(m.art, D.UNIT_SCALE * BS9, an.h / 2 * D.UNIT_SCALE * BS9) * MSTEP(m), strideC0(m.art, an.order), an.h / 2 * D.UNIT_SCALE * BS9)], cs = m.cast > 0 && !m.dead; if (!WALK_OLD && wmv && an.order.length > 1) { x += a.wox || 0; y += a.woy || 0; } if (!WALK_OLD && wmv && a.stepT != null) { if (a.stepT === S.t && (m.boss || m.k === 'brute') && S.speed < 4) sfx('stepd', x, y + 1, { sc: m.boss ? 1.5 : 1, on: m, a: 0.9 }); }   /* night 2026-12-23 B-241: body settles on the foot contact frame, big monsters kick drawn dust */   /* v7.60 걷기 그림 = 움직인 거리로 넘김(옛: 시간 기준 — 느려져도 · 막혀도 같은 빠르기로 걸었음) */ if (cs) SPR_SC *= 1 + 0.07 * Math.min(1, (D.BPH_CAST - m.cast) / 0.25); if (m.kbW > 0 && !m.dead) { const kk = 1 - m.kbW / D.KB.wind, e = kk * kk; SPR_SC *= 1 + 0.22 * e; x += (flip ? 1 : -1) * 8 * e; y -= 3 * e; }   /* v6.61 B-134 넉백 예고(M-29 ①): 0.45초 동안 22% 부풀며 아군 반대쪽으로 8px 젖힘(맞음 번쩍과 헷갈리지 않게 번쩍 없음 — 검토 2026-12-11) */ if (!m.dead) a.last = { im, sx: f * an.w, sw: an.w, sh: an.h, x, y, ax: an.ax, ay: an.ay, flip, sc: SPR_SC }; h = sprite(im, f * an.w, 0, an.w, an.h, x, y, an.ax, an.ay, flip, dying, wf || (cs && (S.t * 8 | 0) % 2) ? 'flash' : null); }   /* v6.40 날개돌 바람 줄(코드로 그린 흰 선 3개)은 뺌 — B-121 오너 2026-12-10 '그림자 말고 흰 선 3개가 바닥에 더 있어' · 코드 디자인 금지. 다시 넣으려면 그린 그림 시트로 */ SPR_SC = 1; FLASH_A = 0.75;   /* v6.34 보스 체력 단계 멈춤(M-25): 몸이 0.25초에 걸쳐 7% 부풀고 0.125초마다 번쩍 */
        if (!m.dead) { if (N9 && N9.bh) h = N9.bh / 2 * SPR_SC + 3;   /* night 2026-12-24 health bar height = body height, the same in every pose */ a.hx = x; a.hy = y - h; const bw = m.boss ? 32 : 9, bh = m.boss ? 3 : 1, by = m.boss ? Math.max(TOP + 2, Math.round(y - h - 6)) : Math.round(y - h - 3);   /* 2026-12-10 몸 크기 −12.8%에 맞춤 */   /* v6.59 B-133 보스 체력바 21×1 → 32×3(화면 46×4px — 확대 없이 보이게) */ const hb = !(m.boss && D.waveKind(G.wave).boss) && !(a.em < 0.8);   /* v6.59 B-133 보스 웨이브에서는 위쪽 이름판의 큰 체력 막대가 보스 체력 — 머리 위 바는 숨김(같은 정보 두 개 방지, 검토 2026-12-11) */ if (hb && UIG) hpG(x, by + (m.boss ? -5 : 1), m.boss ? 44 : 26, m.boss ? 7 : 6, m.hp / m.mhp, 1); else if (hb) P.bar(Math.round(x - bw / 2), by, bw, bh, m.hp / m.mhp, '#e2574f'); { const PH = hb && !UIG && D.MON[m.k] && D.MON[m.k].ph; if (PH) PH.forEach((th, i) => P.rect(Math.round(x - bw / 2) + Math.round(bw * th), by - 1, 1, bh + 2, (m.phI || 0) > i ? '#e2574f' : '#f4efe6')); }   /* v6.34 보스 체력 단계 문턱 눈금(M-25): 남은 문턱 흰색 · 지난 문턱 붉게 */ let sx = x - 4; for (const [on, col] of [[m.burn > 0, '#ef8a2a'], [m.slow > 0, '#7fd6f2'], [m.stun > 0, '#f2c84b'], [m.vuln > 0, '#b98af0']]) if (on) { P.rect(sx, y - h - (UIG ? 13 : 6), 2, 2, col); sx += 3; } }
      }
    };
    // 효과 — 2026-12-21 오너 '이펙트가 다 맨 위': 유닛 · 몬스터와 같은 깊이(발 y) 줄에 섞어 그림. 맞는 대상의 발보다 0.5 앞 → 그 대상 위 · 그보다 앞(아래)에 선 유닛 뒤. 화면 전체 연출(flash)만 맨 위
    const fxOne = f => { const k = (S.t - f.t0) / f.d; if (k < 0 || k >= 1) return;   /* k ≥ 1(끝난 프레임)에서 1−k가 음수면 globalAlpha가 무시돼 불투명하게 그려짐 */
      if (f.type === 'p9') { const F = SFX[f.k], im = F && P.img(F.src); if (im) { const i = Math.floor((S.t - f.t0) * F.fps + f.x0) % F.n; ctx.save(); ctx.translate(f.x0 + (f.x1 - f.x0) * k, f.y0 + (f.y1 - f.y0) * k); ctx.rotate(Math.atan2(f.y1 - f.y0, f.x1 - f.x0)); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, i * F.w, 0, F.w, F.h, -F.ax / 2 * f.sc, -F.ay / 2 * f.sc, F.w / 2 * f.sc, F.h / 2 * f.sc); ctx.restore(); } }
      else if (f.type === 'fam') famFx(ctx, f, k);
      else if (f.type === 'rune') { } else if (f.type === 'bolt2') boltFx(ctx, f, k); else if (f.type === 'fire') fireFx(ctx, f, k); else if (f.type === 'smoke') smokeFx(ctx, f, k);
      else if (f.type === 'mon') monFx(ctx, f, k);
      else if (f.type === 'shot') { const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k; P.rect(x - 1, y - 1, 2, 2, C.line); ctx.fillStyle = f.col; ctx.fillRect(x - 0.5, y - 0.5, 1, 1); const k2 = Math.max(0, k - 0.25); ctx.fillRect(f.x0 + (f.x1 - f.x0) * k2, f.y0 + (f.y1 - f.y0) * k2, 0.5, 0.5); }
      else if (f.type === 'slash') { ctx.fillStyle = '#fff'; const n = Math.floor(k * 3); for (let i = 0; i < 5; i++) ctx.fillRect(f.x - 3 + i * 1.5 + n, f.y - 6 + i * 1.5, 1.5, 1); }
      else if (f.type === 'spark') { ctx.fillStyle = f.col || '#fff'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + f.s; ctx.fillRect(f.x + Math.cos(a) * k * 5, f.y + Math.sin(a) * k * 4, 1, 1); } }
      else if (f.type === 'poof') { for (let i = 0; i < 7; i++) { const a = i * 0.9 + f.s; ctx.fillStyle = i % 2 ? '#fff' : f.col || '#c8c8d8'; ctx.fillRect(f.x + Math.cos(a) * k * 7, f.y - 4 + Math.sin(a) * k * 6, 1.5 * (1 - k) + 0.5, 1.5 * (1 - k) + 0.5); } }
      else if (f.type === 'ring') { const R6 = window.FX6R, im = R6 && P.img(R6.src); if (im && im.width) {   /* v6.60 B-107: 점 18개 타원 대신 그린 고리(tools/proj_sheet5.py · GPT 모델 gpt-image-2) — 색은 가장 가까운 칸, 퍼지며 흐려짐 */
          const ci = ringIdx(f.col), e = 1 - (1 - k) * (1 - k), r = 3 + e * (f.r || 12) * 1.15, al = k < 0.12 ? 1 : Math.pow(1 - (k - 0.12) / 0.88, 1.6); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = al * al; ctx.drawImage(im, ci * R6.w, 0, R6.w, R6.w, f.x - r, f.y - r * 0.55, r * 2, r * 1.1); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.65;   /* 흐려질 때는 불투명 겹이 먼저 빠지고 빛 겹만 남음(흙길 위에서 갈색으로 탁해지지 않게 — 검토 2차 지적) */ ctx.drawImage(im, ci * R6.w, 0, R6.w, R6.w, f.x - r, f.y - r * 0.55, r * 2, r * 1.1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; } }
      else if (f.type === 'arc') { const F = SFX.bolt, im = F && P.img(F.src); if (im && im.width) { const dx = f.x1 - f.x0, dy = f.y1 - f.y0, fr = Math.min(4, 1 + Math.floor(k * 4)); ctx.save(); ctx.translate(f.x0, f.y0 - 5); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, fr * F.w, 0, F.w, F.h, -18, 0, 36, Math.hypot(dx, dy)); ctx.restore(); } }   /* night 2026-12-23: chain lightning = the drawn bolt sheet laid from one monster to the next (was 7 dots) */
      else if (f.type === 'dust') { const n = f.n || 6, e = 1 - (1 - k) * (1 - k); ctx.globalAlpha = (1 - k) * 0.9; for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, sp = 6 + (i >> 1) * 3 + rr(f.s + i) * 3, sz = k < 0.5 ? 3 : 2; P.rect(Math.round(f.x + sd * (3 + e * sp) - sz / 2), Math.round(f.y - e * (3 + (i >> 1) * 1.5)), sz, sz, i % 3 ? '#efe4c8' : '#bfb196'); } ctx.globalAlpha = 1; }   /* B-073 착지 먼지(좌우로 퍼지며 떠오름, 등급이 높을수록 많이) */
      else if (f.type === 'mark') { const pu = 0.5 + 0.5 * Math.sin(k * Math.PI * 4); ctx.globalAlpha = 0.5 + 0.5 * pu; ctx.fillStyle = f.col; for (let i = 0; i < 16; i++) { const a = i * 0.393, r = 5 + k * 3; ctx.fillRect(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.35, 1.5, 1); } P.rect(f.x - 1, f.y - 1 - pu * 2, 2, 2, '#fff'); ctx.globalAlpha = 1; }   /* 신화 착지 자리 예고 */
      else if (f.type === 'oval') { const e = 1 - (1 - k) * (1 - k), r = 6 + e * f.r; ctx.globalAlpha = 1 - k; ctx.fillStyle = f.col; for (let i = 0; i < 40; i++) { const a = i * 0.157; ctx.fillRect(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.3, 2, 1); } ctx.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const a = i * 0.262; ctx.fillRect(f.x + Math.cos(a) * r * 0.7, f.y + Math.sin(a) * r * 0.21, 1, 1); } ctx.globalAlpha = 1; }   /* B-073 신화: 바닥에 퍼지는 타원 충격파 */
      else if (f.type === 'flash') { ctx.globalAlpha = (1 - k) * 0.55; P.rect(FX, FY, FW, FH, '#fff6dc'); ctx.globalAlpha = 1; }
      else if (f.type === 'shake') S.shake = Math.max(S.shake || 0, S.t + 0.04);
      else if (f.type === 'pillar') { const al = f.drop ? (k < 0.08 ? 1 : 1 - Math.max(0, k - 0.75) / 0.25) : k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8, w = f.w * (f.drop ? (k < 0.08 ? 0.5 : 1 - 0.25 * Math.sin(k * 14) ** 2) : 0.6 + 0.4 * Math.sin(k * 20)), bot = f.drop ? FY + (f.y - FY) * Math.min(1, k / 0.07) : f.y; ctx.globalAlpha = Math.max(0, al) * 0.85; P.rect(f.x - w / 2, FY, w, bot - FY, f.col); P.rect(f.x - w / 4, FY, w / 2, bot - FY, '#fff');   /* drop = 하늘에서 내리꽂힌 뒤 1초 남음(신화) */ ctx.globalAlpha = 1; for (let i = 0; i < 10; i++) { const a = i * 0.628 + k * 3; ctx.fillStyle = i % 2 ? '#fff' : f.col; ctx.fillRect(f.x + Math.cos(a) * k * f.w * 2.2, f.y + Math.sin(a) * k * f.w, 1.5, 1); } }
    };
    // [pixelfx 가져옴] impacts/hit-spark · bullet-impact · crit-hit · blunt-hit, lightning/zap-hit · lightning-strike, explosions/small-explosion, ice/frost-nova, spawn/poof · summon-rise · 4배 매끄럽게 구운 것을 줄여 씀 · MIT (pixelfx_가져온목록.md)
    const sfxOne = f => { const F = SFX[f.k], im = P.img(F.src), i = f.fi != null ? f.fi : Math.floor((S.t - f.t0) * F.fps); if (i < 0 || !im || i >= F.n) return; ctx.imageSmoothingEnabled = true; const w = F.w / 2 * f.sc, h = F.h / 2 * f.sc; if (f.rot) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.translate(-f.x, -f.y); }
        { const bk = i / F.n; if (BLOOM[f.k] && !(window.FX6 || {})[f.k] && bk < 0.6) bloom(ctx, f.x, f.y - h * 0.15, Math.max(w, h) * 0.55, BLOOM[f.k], (1 - bk / 0.6) * 0.55 * f.a); }   /* 톤 2026-12-10: 이펙트 뒤 더하기 빛 번짐 */
        ctx.globalAlpha = f.a; ctx.globalCompositeOperation = SFX_ADD[f.k] ? 'lighter' : 'source-over'; if (f.flip) { ctx.save(); ctx.translate(f.x, 0); ctx.scale(-1, 1); ctx.drawImage(im, i * F.w, 0, F.w, F.h, -F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); ctx.restore(); } else { const fc = F.c || F.n; ctx.drawImage(im, i % fc * F.w, (i / fc | 0) * F.h, F.w, F.h, f.x - F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); }
        if (F.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f.a * 0.45; if (f.flip) { ctx.save(); ctx.translate(f.x, 0); ctx.scale(-1, 1); ctx.drawImage(im, i * F.w, 0, F.w, F.h, -F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); ctx.restore(); } else { const fc = F.c || F.n; ctx.drawImage(im, i % fc * F.w, (i / fc | 0) * F.h, F.w, F.h, f.x - F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, w, h); } }    /* 그림 이펙트: 불투명하게 한 번 + 빛만 한 번 더(밝은 길 위에서도 짙은 테가 남고 빛도 남) */
      if (f.rot) ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; };
    fx9Touch();
    if (UIG) { const sh = P.img('img/g/sh_contact.png'); if (sh) { ctx.imageSmoothingEnabled = true; const K8 = (window.CH8 || {}).mon || {}; for (const it of list) { const m = it.m, u = it.u; if ((m && (m.dead || (S.ma[m.id] || {}).em < 0.6 || (K8[m.art] || {}).nosh)) || (u && u.dead)) continue; const M9 = m && K8[m.art] || {}, w = it.pl ? PLU.shw(it.pl) : m ? (M9.shw || M9.w || 60) / 2 * D.UNIT_SCALE * (m.boss ? D.BOSS_SC : 1) * (M9.sc || 1) * 0.62 : 43 * D.UNIT_SCALE * 0.5; ctx.drawImage(sh, it.p.x - w / 2 + 1, it.p.y - w * 0.2, w, w * 0.375); } ctx.imageSmoothingEnabled = false; } }   /* night 2026-12-23 lighting rule 4: contact shadow under every unit / monster so nothing floats (baked shadow layer, size follows the body) */
    /* 2026-12-24 e OWNER RULE (came back twice, do not break again): an effect belongs to the body it hits (on: unit | monster object) and is drawn DIRECTLY above that body - every body standing in front (lower on screen) covers it.
         unit -> monster effect: on: m   |   monster -> unit effect: on: u   |   shots: on: the target   |   muzzle / own aura: on: the owner   |   under: 1 = directly below the body   |   SFX_GROUND = under every body   |   only FX_TOP (flash, shake) may be above all.
         The place is looked up every frame from the body list, so it stays right while bodies walk, are pushed or die. tools/qa_fxlayer5.py (in check5) fails on an effect without 'on' and compares real pixels both ways. */
    { const TOPF = [], RK = new Map(), n = list.length, ZL = list.map((it, i) => { RK.set(it.u || it.m || it.pl || it.aid, i); return [i, it]; }), rank = f => { const o = f.on, r = o && RK.get(o); if (r != null) return r + (f.under ? -0.5 : 0.5); if (!o) return null; const q = o.fam ? uPos(o) : o.k && o.x != null ? mpos(o) : pos(o.x == null ? o.a : o.x, o.y == null ? o.l : o.y); return byY(q.y + (o.k && o.x != null ? MFRONT : 0), q.x); }, byY = (y, x) => { const z = zKey(y, x); let c = 0; while (c < n && list[c].z <= z) c++; return c - 0.5; };
      for (const f of S.fx) { const k = (S.t - f.t0) / f.d; if (k < 0 || k >= 1) continue; const r = rank(f), z = r == null ? fxZ(f, k) : 0; if (r != null) ZL.push([r, { f }]); else if (z == null) TOPF.push(f); else ZL.push([byY(z, f.x), { f }]); }
      if (S.sfx) for (const f of S.sfx) if (!SFX_GROUND[f.k]) { const r = rank(f); ZL.push([r == null ? byY(f.at != null ? f.at : f.y, f.x) : r, { s: f }]); }
      frzIce(ZL, rank); ZL.sort((a, b) => a[0] - b[0]); if (window.QAFX) window.QAFX(ZL, TOPF, S); const FZ = MSKN ? MSK.frozen() : null; for (const [, it] of ZL) { if (it.f) fxOne(it.f); else if (it.s) sfxOne(it.s); else if (FZ != null && !(it.m && (it.m.boss || it.m.mid))) { const t9 = S.t; S.t = FZ; drawIt(it); S.t = t9; } else drawIt(it); } for (const f of TOPF) fxOne(f); if (FRV > 'C') frzSym(ctx); frzEdge(ctx); }
    if (S.sfx && S.sfx.length) S.sfx = S.sfx.filter(f => (S.t - f.t0) * SFX[f.k].fps < SFX[f.k].n);
    if (S.ip && S.ip.length) { S.ip = S.ip.filter(p => S.t - p.t0 < 0.9); for (const p of S.ip) { const k = S.t - p.t0; if (k < 0) continue; const tu = p.u != null ? G.unit(p.u) : null, tm = p.m != null ? G.mons.find(x => x.id === p.m) : null; if (!tu && !tm) continue; const q = tu ? uPos(tu) : mpos(tm), a2 = tm && S.ma[tm.id], im = P.img('img/i/' + p.k + '.png'); if (!im) continue;   /* v6.53 아이템 발동 그림: 0.12초에 1.25배로 튀어나와 1배로 앉고, 0.6초 뒤 위로 떠오르며 사라짐 · 처음 0.2초는 같은 그림을 더하기로 한 번 더(번쩍) */
        const sc = k < 0.12 ? easeB(k / 0.12) * 1.25 : k < 0.22 ? 1.25 - (k - 0.12) / 0.1 * 0.25 : 1, al = k > 0.6 ? Math.max(0, (0.9 - k) / 0.3) : 1, sz = Math.max(2, Math.round(20 * sc)), yy = (a2 && a2.hy != null ? a2.hy - 14 : q.y - 34) - (k > 0.6 ? (k - 0.6) * 24 : 0); ctx.globalAlpha = al; ctx.drawImage(im, Math.round(q.x - sz / 2), Math.round(yy - sz / 2), sz, sz);
        if (k < 0.2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * (1 - k / 0.2) * 0.85; ctx.drawImage(im, Math.round(q.x - sz / 2), Math.round(yy - sz / 2), sz, sz); ctx.globalCompositeOperation = 'source-over'; } ctx.globalAlpha = 1; } }
    if (MSKN) MSK.critArt();   /* 치명타 글자 그림 = 숫자(글자층)보다 먼저 */
    for (const f of S.flo) { const k = (S.t - f.t0) / 0.7, up = 1 - (1 - k) * (1 - k); if (k < 0 || (MSKN && MSK.critOver(f.x, f.y - up * 11))) continue; P.text(f.s, f.x, f.y - up * 11, f.col, { a: 'c', ol: 'full', f: f.big ? 'big' : 'n' }); }   /* 숫자는 튀어 올랐다가 느려짐 · 큰 피해는 큰 글씨 */
    ctx.restore();
    S.fx = S.fx.filter(f => S.t - f.t0 < f.d); S.flo = S.flo.filter(f => S.t - f.t0 < 0.7);
    if (TRU) TRU.tint(0, FY, W, BOT - FY); if (BGM && UIG) BGM.air(P, /_b\.webp$/.test(arenaG()) ? 'boss' : arenaG().replace('img/g/ar_', '').replace('.png', '').replace('storm_', '').replace('moon', 'boss'), /ar_moon/.test(arenaG()) ? '' : D.v8Theme(G.stage), W, FY, BOT, S.t, Math.max(stormOn() ? 0.45 : 0, MSKN ? MSK.storm() : 0, TRU ? TRU.storm() : 0), stormOn(), !!TRU && TRU.hot());   /* 2026-12-27: 월식 제단(토벌)에 숲잎 · 나비가 날리던 것 없앰 · 폭풍 전장은 잿빛 보라 잎 */
    // 웨이브 띠(전장 위)
    const bossOn = battle && G.mons.find(m => m.boss && !m.dead);   /* v6.59 B-133 보스가 살아 있는 동안 이름표 자리 = 이름 + 큰 체력 막대 */
    const w = shownW(), cx = W / 2;
    if (UIG) waveStripG(w, cx);   /* B-204 시안 G 웨이브 띠(지난 2 · 지금 크게 · 다음 2) */
    else { if (!P.nine('r_wave', cx - 54, FY - 1, 108, 15)) { P.rect(cx - 46, FY, 92, 13, 'rgba(18,12,22,0.8)'); }   /* 2026-12-10 웨이브 띠 = 그림(리본 모음) */
    P.icon('swords', cx - 42, FY + 3, 1, true); }
    if (!UIG) for (let i = -1; i <= 2; i++) { const n = w + i; if (n < 1 || n > G.waves) continue; const Wv = D.waveKind(n), col = Wv.boss ? '#e2574f' : Wv.judge ? '#ef9a3c' : i === 0 ? '#fff' : '#bfae8c'; if (i === 0) P.text(String(n), cx - 3, FY - 1, col, { a: 'c', f: 'big', ol: 'full' }); else P.text(String(n), cx - 3 + i * 17 + (i > 0 ? 3 : -3), FY + 3, col, { a: 'c', ol: true }); }
    const Wn = D.waveKind(w), bG = MSKN && Wn.boss ? MSK.boss() : null; if (bG) { S.bgW = w; S.bgG = G; const a2 = S.ma[bG.id] || {}, hid = !bG.dead && a2.hy != null && a2.hy < FY + 50 && a2.hx > cx - 84 && a2.hx < cx + 84; MSK.gauge(bG, D.bossName(G.stage, w), cx, FY, hid ? 0.6 : 1); }
    else if (Wn.boss && bossOn) { const s = D.bossName(G.stage, w), m = bossOn, r = Math.max(0, m.hp / m.mhp), py = FY + (UIG ? 21 : 12); let pw = 132, px, bwd; const a2 = S.ma[m.id] || {}; pw = Math.max(pw, P.tw(s, 'big') + (UIG ? 36 : 26));   /* v7.57: plate sits below the wave strip, name keeps clear of the plate frame */ px = Math.round(cx - pw / 2); bwd = pw - 18; const bx = px + 9;   /* v6.59 B-133(오너 '보스 체력바가 높게 노출', 검토 '큰 체력 막대 · 이름'): 그린 부품만 — 판 r_tag · 홈 m_inset · 채움 m_red(남은 만큼 잘라서) */
      const cov = UIG && a2.hy != null && a2.hy < py + 40 && a2.hx > px - 6 && a2.hx < px + pw + 6 ? D.BOSS_PLATE_A : 1;   /* v7.50 B-231 ⑤ 보스 머리가 이름판 뒤에 있으면 판을 흐리게(등장 때 머리 · 칼을 가리던 것) */ ctx.globalAlpha = cov; const PB = UIG ? 6 : 0; P.nine('r_tag', px, py, pw, 32 + PB, cov); ctx.globalAlpha = cov; { const bk = UIG && S.bsk && S.bsk.id === m.id ? S.t - S.bsk.t0 : -1, na = bk < 0 || bk > 1.75 ? 1 : Math.max(0, 1 - bk / 0.05, (bk - 1.58) / 0.17); if (na > 0) { ctx.globalAlpha = cov * na; P.text(s, cx, py + (UIG ? 5 : 3), '#ff8a7c', { a: 'c', ol: 'full', f: 'big' }); ctx.globalAlpha = cov; } }   /* 2026-12-24: while a skill banner sits in the name row, the name steps aside */ P.nine('m_inset', bx, py + 17 + PB, bwd, 10, cov); if (a2.lag == null || a2.lag < r) a2.lag = r; else a2.lag = Math.max(r, a2.lag - 0.6 * Math.min(0.1, Math.max(0, S.t - (a2.lagT || S.t)))); a2.lagT = S.t; const lw = Math.round((bwd - 2) * a2.lag), fw = Math.round((bwd - 2) * r); if (lw > fw) P.nine('m_gold', bx + 1, py + 18 + PB, lw, 8, 0.8 * cov); if (fw > 0) P.nine('m_red', bx + 1, py + 18 + PB, fw, 8, cov); { const PH = D.MON[m.k].ph, pi = m.phI || 0; if (a2.phI0 == null) a2.phI0 = pi; if (pi > a2.phI0) { a2.phT = S.t; a2.phX = pi - 1; a2.phI0 = pi; }   /* v7.50 B-231 ④ 문턱을 넘은 순간 기록 */
        if (UIG && PH && a2.phT != null && S.t - a2.phT < 0.35) { const k = (S.t - a2.phT) / 0.35, mx = bx + 1 + Math.round((bwd - 2) * PH[a2.phX]); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.9 * cov; P.nine('m_red', bx + 1, py + 18 + PB, Math.max(0, mx - bx - 1), 8); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = cov; }   /* v7.50 B-231 ④ 문턱 넘는 순간 남은 막대가 0.35초 밝게 번쩍(같은 그림을 더하기로 한 번 더) */
        if (PH) PH.forEach((th, i) => { const mx = bx + 1 + Math.round((bwd - 2) * th), gone = pi > i, MW = UIG ? D.BOSS_MARK[0] : 3, MH = UIG ? D.BOSS_MARK[1] : 12; P.nine(gone ? 'm_red' : UIG ? 'ig5_cream' : 'm_gold', mx - MW / 2, py + 22 + PB - MH / 2, MW, MH, cov); });   /* 남은 문턱 = 밝은 크림 눈금(4×16) · 지난 문턱 = 붉게 (검토 '가늘고 어두운 금색') */
        if (UIG && PH && a2.phT != null && S.t - a2.phT < 0.6) { const k = (S.t - a2.phT) / 0.6, R6 = window.FX6R, im = R6 && P.img(R6.src), mx = bx + 1 + Math.round((bwd - 2) * PH[a2.phX]), e = 1 - (1 - k) * (1 - k), rr0 = 8 + e * 18; if (im && im.width) { ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * cov; for (const ci of [ringIdx('#fff'), ringIdx('#e2574f')]) ctx.drawImage(im, ci * R6.w, 0, R6.w, R6.w, mx - rr0, py + 22 + PB - rr0 * 0.75, rr0 * 2, rr0 * 1.5); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; } ctx.globalAlpha = (k < 0.25 ? 1 : 1 - (k - 0.25) / 0.75) * cov; P.nine('ig5_cream', mx - 4, py + 14 + PB, 8, 16, (1 - k) * cov); }   /* v7.50 B-231 ④ 문턱 넘는 순간(0.6초): 그 눈금에서 그린 고리(흰 · 붉은, FX6R)가 퍼지며 사라지고 지난 칸 막대가 한 번 번쩍 · 눈금이 크게 빛남(M-46 ① '눈금이 깨지듯 번쩍') */
        ctx.globalAlpha = 1; } }   /* 깎인 만큼 금빛으로 잠깐 남았다 줄어듦 · 체력 단계 문턱 = 금빛 눈금(지나면 붉게) */
    else if (MSKN && Wn.boss && S.bgW === w && S.bgG === G) { } else if (Wn.boss || Wn.judge) { const s = Wn.boss ? '보스 · ' + D.bossName(G.stage, w) : '심판', tw0 = P.tw(s) + 14, ty0 = FY + (UIG ? 22 : 12); if (P.IG5 && UIG) { sign(cx, ty0 - 1, P.tw(s) + 46); rowT(s, cx, ty0 + 2, 13.5, Wn.boss ? '#ff8a7c' : '#ffbe72', { a: 'c' }); } else { P.nine('r_tag', cx - tw0 / 2, ty0, tw0, 15); P.text(s, cx, ty0 + 3, Wn.boss ? '#ff6a5c' : '#ffad4a', { a: 'c', ol: 'full' }); } } else if (UIG && P.IG5 && RUSHTIP && G.phase === 'prep' && !G.mode && (D.RUSH_W || {})[w]) { const s = '돌진 박쥐 ' + D.RUSH_W[w] + '마리', ty0 = FY + 22; sign(cx, ty0 - 1, P.tw(s) + 46); rowT(s, cx, ty0 + 2, 13.5, '#c4e07a', { a: 'c' }); }   /* 2026-12-27 돌진 박쥐는 유닛을 지나쳐 목숨을 깎음 → 준비 때 미리 알림(심판 · 보스 이름판과 같은 판 · 끄기 ?rushtip=0) */
    else if (G.phase === 'prep' && !UIG) { const s = D.DIFF[G.diff].name + ' ' + w + '/' + G.waves, tw0 = P.tw(s) + 14; P.nine('r_tag', cx - tw0 / 2, FY + 12, tw0, 15); P.text(s, cx, FY + 15, '#efe0bd', { a: 'c', ol: 'full' }); }   /* B-122: 풀밭 위 회색 글 → 민무늬 판(r_tag 그림) 위 밝은 글 */ ctx.globalAlpha = 1;
    { const F = G.factions(); let fy = FY + 4; for (const k in D.FACTION) { const f = F[k], Fd = D.FACTION[k]; if (!f.n) continue; P.rect(FX + 2, fy, 35, 10, 'rgba(18,12,22,0.8)'); P.rect(FX + 2, fy, 2, 10, f.lv ? Fd.col : '#8f7a5c'); P.text(Fd.name, FX + 6, fy + 1, f.lv ? Fd.col : '#cdbb98'); P.tiny(f.n + '/' + (f.n >= 2 ? 4 : 2), FX + 24, fy + 3, f.lv ? '#fff' : '#cdbb98'); fy += 11; } if (fy > FY + 4) P.hit(FX + 2, FY + 4, 35, fy - FY - 4, () => { S.modal = { type: 'faction' }; }, 1, '진영');   /* 오너 2026-12-26: 보이는 진영 칸이 있을 때만 눌림(없으면 빈 곳을 눌러도 창이 안 뜸) */ }
    drawFieldButtons(prep);
    { const bw = 34, bx = FX + FW - 2 - bw; let fy = FY + 4; for (let i = 0; i < 3; i++) { if (!G.fateOn(i)) continue; const F = D.FATE[i], f = G.fate[i], pr = Math.min(G.fateProg(i), F.need), ok = !f.done && pr >= F.need; P.rect(bx, fy, bw, 13, 'rgba(18,12,22,0.8)'); P.frame(bx, fy, bw, 13, f.done ? '#463c4f' : ok ? (Math.floor(S.t * 3) % 2 ? '#fff' : C.y) : '#8a6a2e'); rowT(F.tier, bx + 4, fy, 13, f.done ? '#8f7a5c' : ok ? C.y : C.tx); P.tiny(f.done ? '-' : pr + '/' + F.need, bx + 17, fy + 4, f.done ? '#8f7a5c' : '#fff'); fy += 15; } if (fy > FY + 4) P.hit(bx, FY + 4, bw, fy - FY - 6, () => { S.modal = { type: 'fate' }; }, 1, '운명'); }   /* 2026-12-26 v7.86: 옆으로 세 칸(폭 20)이면 글자가 테에 얹히고 두 자리 웨이브 판에 붙음 → 왼쪽 진영 표시처럼 세로로 쌓고 칸을 넓힘 · 누르는 곳은 켜진 칸만큼 */
    if (S.absorb) { const s = S.drag && S.drag.moved ? '받을 유닛 위에 놓으세요' : '먹일 유닛을 끌어 옮기세요', ay = FY + FH - (UIG ? 44 : 17); P.inset(cx - 64, ay - 3, 128, 19, '#24402c'); rowT(s, cx, ay - 3, 19, '#b8f0a8', { a: 'c' }); }   /* 2026-12-20: 새 화면은 아래 판 위 끝(소환 판 · 깃발)이 전장 아래 약 30px 를 덮어 글이 가려졌음 → 그 위로 */
    if (S.glow && S.t >= S.glow.t0 && S.t - S.glow.t0 < S.glow.d) { const k = 1 - (S.t - S.glow.t0) / S.glow.d; ctx.globalAlpha = k * 0.9; for (let i = 0; i < 3; i++) P.frame(FX - 3 + i, FY - 3 + i, FW + 6 - i * 2, FH + 6 - i * 2, i === 1 ? '#fff' : S.glow.col); ctx.globalAlpha = 1; }
    if (battle) { const bi = list.find(it => it.m && it.m.boss && !it.m.dead); if (bi) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, FY + 30); ctx.rect(FX, FY + 30, 72, 22); ctx.rect(FX + FW - 66, FY + 30, 66, 10); ctx.clip(); drawIt(bi); ctx.restore(); } }   /* v6.59 B-133(오너 2026-12-11 'UI랑 가리더라도 보스 디자인과 체력바가 높게 노출'): 보스를 UI 위 층에 한 번 더 — 위쪽 UI 띠(HUD · 웨이브 띠 · 이름표 · 운명) · 왼쪽 진영 · 흡수 단추 자리만(앞에 선 유닛을 덮지 않게). 전장 위 끝(FY)에서 잘리던 머리 · 체력바도 이 층에서 보임 */
    if (MSKN) { if (S.bsk && S.t - S.bsk.t0 > 1.75) S.bsk = null; if (PARU) PARU.draw(); MSK.words(); MSK.crits(); if (PARU) PARU.text(); if (AIDU) AIDU.text(); }   /* 2026-12-24 e owner: no pop-up plate, a small word floats up from the body */
    else if (S.bsk) { const B = S.bsk, k = S.t - B.t0, m = G.mons.find(x => x.id === B.id), a = m && S.ma[m.id]; if (k > 1.75 || !a || a.hx == null) S.bsk = null; else if (k >= 0) {   /* v6.57 B-115 재지적(오너 2026-12-11 '울부짖음 · 졸개 소환 워딩과 글 모션이 올드'): 기술 고유 이름 + 문장 + 이름판(그린 그림 r_bsk · bsk_<기술> · bsk_glint, GPT 모델 gpt-image-2) — 0~0.16초 오른쪽에서 미끄러져 들어오며 가로로 넓었다 제자리 · 문장이 0.06초부터 톡 · 글자가 0.04초 간격으로 한 자씩 · 0.24~0.6초 빛 줄기가 판을 쓸고 지나감 · 1.4초부터 위로 빠지며 흐려짐(흐름서 M-28 ②, 조사 autodev/log/boss_callout_20261211.md) */
        const pl = P.img('img/ui/r_bsk.png'), em = P.img('img/ui/bsk_' + B.ic + '.png'), gl = P.img('img/ui/bsk_glint.png'), ph = 26, nw = P.tw(B.s, 'big'), pw = Math.round(nw + ph * D.BSK_TXT + 16);
        const kin = Math.min(1, k / 0.16), e = 1 - Math.pow(1 - kin, 3), out = k > 1.4 ? Math.min(1, (k - 1.4) / 0.35) : 0, yB = UIG && bossOn && bossOn.id === B.id, cx = yB ? Math.round(W / 2) : Math.max(pw / 2 + 3, Math.min(W - pw / 2 - 3, Math.round(a.hx))), y0 = Math.round(yB ? FY + D.BOSS_BSK_UP : Math.max(FY + 22, a.hy - ph - 10) - out * 16), sx = 1 + 0.35 * (1 - e), x0 = Math.round(cx - pw * sx / 2 + (1 - e) * 30);
        ctx.save(); ctx.globalAlpha = Math.min(1, k / 0.07) * (yB ? Math.max(0, 1 - out * 2) : 1 - out);
        if (pl) { const ih = pl.naturalHeight, iw = pl.naturalWidth, L = D.BSK_CAP[0], R = D.BSK_CAP[1], f = ph / ih, lw = Math.round(L * f), rw = Math.round(R * f), w = Math.round(pw * sx), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
          ctx.drawImage(pl, 0, 0, L, ih, x0, y0, lw, ph); ctx.drawImage(pl, L, 0, iw - L - R, ih, x0 + lw, y0, w - lw - rw + 0.5, ph); ctx.drawImage(pl, iw - R, 0, R, ih, x0 + w - rw, y0, rw, ph); ctx.imageSmoothingEnabled = sm; }
        else P.nine('r_boss', x0, y0 + 3, Math.round(pw * sx), ph - 6);
        if (em) { const q = Math.min(1, k / 0.14), es = Math.round((ph + 8) * (q < 1 ? 0.6 + easeB(q) * 0.55 : 1)), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(em, Math.round(x0 + ph * D.BSK_SOCK - es / 2), Math.round(y0 + ph / 2 - es / 2), es, es); ctx.imageSmoothingEnabled = sm; }
        if (k > 0.05) { const n = Math.min(B.s.length, Math.floor((k - 0.05) / 0.035) + 1), str = B.s.slice(0, n), tx = x0 + Math.round(ph * D.BSK_TXT) + 3, ty = y0 + Math.round(ph / 2) - 6, ts = k < 0.17 ? 1.3 - 0.3 * (k - 0.05) / 0.12 : 1; ctx.save(); if (ts !== 1) { ctx.translate(tx, ty + 6); ctx.scale(ts, ts); ctx.translate(-tx, -ty - 6); } P.text(str, tx, ty, (k < 0.5 && n === B.s.length && (S.t * 16 | 0) % 2) ? '#fff' : '#ffe2d6', { f: 'big', ol: true }); ctx.restore(); }
        if (gl && k > 0.24 && k < 0.6) { const q = (k - 0.24) / 0.36, gw = ph * 0.7, gx = x0 - gw + q * (pw + gw * 2); ctx.beginPath(); ctx.rect(x0, y0, Math.round(pw * sx), ph); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.85; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(gl, Math.round(gx), y0 - 4, Math.round(gw), ph + 8); ctx.imageSmoothingEnabled = sm; }
        ctx.restore(); } }
    P.hit(FX, FY, FW, FH, { field: 1 }, -1);
  }
  // 전장 위 단추(둥근 메달 모양): 왼쪽 위 = 흡수(켜짐/꺼짐이 모양으로 보임 · 바뀔 때 튀는 동작) / 오른쪽 아래 = 전투 시작(맞댄 칼)
  /* v6.21 B-003: 첫 판 첫 웨이브에 더 긁을 수 없으면(골드 모자람 · 6번 다 긁음 · 복권 끝) 안내를 [전투 시작]으로 넘기고 단추를 강조 */
  function tutGo() { return !!G && !META.tut && G.wave === 1 && G.phase === 'prep' && G.units.length >= 1 && !G.pending.length && (D.DRAW3 ? !G.ticket.on && !roulBusy(0) && ['max', 'gold'].includes(G.canDraw()) : ((!G.freeNext && G.scrWave >= D.SCRATCH_MAX) || G.gold < G.scratchCost())); }   /* v6.69 B-162 QA: 카드 뽑기(기본)는 '이번 웨이브 묶음을 다 씀 · 골드 모자람'이 더 못 뽑음 */
  function tutDraw() {   /* v6.69 B-162 QA 첫 판 안내 — 카드 뽑기 규칙대로(전엔 옛 긁기 문구 '한 칸마다 골드' · '같은 그림 3칸 = 전직'이 그대로 떴음) */
    const T = G.ticket; if (tutGo()) return '④ 이번 웨이브 뽑기 끝 · 오른쪽 아래 [전투 시작]!';
    if (T.on) return T.picks ? '② 같은 그림 2장 = 금화 · 3장 = Lv +1' : '① 카드 3장을 고르면 그중 1명 소환';
    if (!G.units.length) return '① 오른쪽 [카드 3장 뽑기]를 눌러 켜요';
    return S.sel || S.tip ? '③ 유닛을 끌면 자리 이동 · 다른 유닛 위에 놓으면 흡수' : '④ 유닛을 눌러 보거나, 준비되면 [전투 시작]';
  }   /* v6.25 다 고른 복권은 새 판이 공짜로 오므로 '더 못 긁음'이 아님 */
  const DSC = {}; function disc(cx, cy, r, col) { let sp = DSC[r]; if (!sp) { sp = DSC[r] = []; for (let y = -r; y <= r; y++) sp.push(Math.floor(Math.sqrt(r * r - y * y) + 0.5)); } const ctx = P.ctx; ctx.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); for (let i = 0; i < sp.length; i++) ctx.fillRect(cx - sp[i], cy - r + i, sp[i] * 2 + 1, 1); }
  /* B-204 ③ 체력 막대 = 시안 G 그림(hp_kit2 → img/g/hp_bg · hp_g · hp_r) 3조각 늘이기. 채움은 남은 만큼 잘라서(코드 도형 아님) */
  const HPC = 9;   /* 그림 양 끝 장식 폭(원본 px) */
  function slice3(im, x, y, w, h) { const ctx = P.ctx, c = HPC, dc = Math.max(1, Math.round(c * h / im.naturalHeight)); ctx.drawImage(im, 0, 0, c, im.naturalHeight, x, y, dc, h); ctx.drawImage(im, c, 0, im.naturalWidth - 2 * c, im.naturalHeight, x + dc, y, w - 2 * dc, h); ctx.drawImage(im, im.naturalWidth - c, 0, c, im.naturalHeight, x + w - dc, y, dc, h); }
  function hpG(cx, y, w, h, r, red) { const bg = P.img('img/g/hp_bg.png'), fg = P.img(red ? 'img/g/hp_r.png' : 'img/g/hp_g.png'); const x = Math.round(cx - w / 2); if (!bg || !fg) { P.bar(x, y, w, Math.max(1, h - 2), r, red ? '#e2574f' : '#7ed06a'); return; }
    const ctx = P.ctx, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; slice3(bg, x, y, w, h); r = Math.max(0, Math.min(1, r || 0));
    if (r > 0) { const ins = 4 * h / bg.naturalHeight, cw = ins + (w - 2 * ins) * r; ctx.save(); ctx.beginPath(); ctx.rect(x, y - 1, cw, h + 2); ctx.clip(); slice3(fg, x, y, w, h); ctx.restore(); }
    ctx.imageSmoothingEnabled = sm; }
  /* B-204 ③ 보스 경고(09 흐름서 M-51 · 박자 = art_src/screen_v1/parts_g/boss_warning.py): 어두워짐 + 가장자리 붉은 빛(더하기) → 띠가 왼쪽에서 들어와 멈춤 → 해골 튀어나옴 → 맥박 → 띠 오른쪽으로 나감.
     그동안 전투 계산은 멈춤(S.hstop) = 몬스터는 문 밖에서 기다림. 배속과 상관없이 같은 길이(실제 시간 S.t) */
  const BW_HOLD = 2.6, eo3 = u => { u = Math.min(Math.max(u, 0), 1); return 1 - (1 - u) * (1 - u) * (1 - u); };
  function drawBossWarnG() { const B = S.bw; if (!B) return; const t = S.t - B.t0; if (t > 3.1) { S.bw = null; return; } const ctx = P.ctx, y0 = FY, ah = BOT - FY;
    const gi = t < 2.5 ? Math.min(t / 0.25, 1) * (0.65 + 0.35 * Math.abs(Math.sin(2 * Math.PI * 1.5 * t))) : Math.max(0, 1 - (t - 2.5) / 0.5) * 0.65;
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, ah); ctx.clip();
    if (gi > 0) { P.rect(0, y0, W, ah, 'rgba(8,2,6,' + (0.28 * Math.min(gi, 1) * 0.8).toFixed(3) + ')');   /* 살짝 어둡게(상태 표시) */
      const gv = P.img('img/g/bw_glow_v.png'), gh = P.img('img/g/bw_glow_h.png'), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, gi);
      if (gv) { ctx.drawImage(gv, 0, y0, 42, ah); ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(gv, 0, y0, 42, ah); ctx.restore(); }
      if (gh) ctx.drawImage(gh, 0, y0, W, 34);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; }
    const band = P.img('img/g/bw_band2.png'), sk = P.img('img/g/bw_skull2.png'), bw = 256, bh = 46, cy = Math.round(y0 + ah * 0.46);
    if (band && t >= 0.25 && t <= 2.6) { let x; if (t < 0.5) x = -bw + eo3((t - 0.25) / 0.25) * ((W - bw) / 2 + bw); else if (t < 2.3) x = (W - bw) / 2; else x = (W - bw) / 2 + eo3((t - 2.3) / 0.3) * (W + bw) / 1.5;
      const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(band, Math.round(x), cy - bh / 2, bw, bh); ctx.imageSmoothingEnabled = sm;
      ctx.save(); ctx.translate(Math.round(x + bw / 2), cy); ctx.scale(1.35, 1.35); P.text('BOSS', 0, -8, '#fff1ee', { a: 'c', f: 'big', ol: 'full' }); ctx.restore(); }
    if (sk && t >= 0.45 && t <= 2.5) { const u = eo3((t - 0.45) / 0.22), sc = 1.6 - 0.6 * u, a = t < 2.3 ? u : Math.max(0, 1 - (t - 2.3) / 0.2), sw = 65 * sc, sh = sw * sk.naturalHeight / sk.naturalWidth;
      const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = a; ctx.drawImage(sk, Math.round(W / 2 - sw / 2), Math.round(cy - bh / 2 - sh + 12), sw, sh); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; }
    ctx.restore(); }
  const pressedOn = label => S.pressed && S.pressed.label === label && S.down;
  /* v7.43(오너 2026-12-21 '상호작용은 글자가 아니라 디자인 · 모션으로'): 안 되는 누름 = 그 부품만 0.32초 옆으로 흔들림 + '툭' — 글 알림(토스트) 대신 */
  const noTap = key => { (S.noK || (S.noK = {}))[key] = S.t; snd('deny'); };
  const noShake = key => { const t0 = S.noK && S.noK[key]; if (t0 == null) return 0; const u = S.t - t0; return u >= 0 && u < 0.32 ? Math.sin(u * 55) * 3 * (1 - u / 0.32) : 0; };
  const noRed = key => { const t0 = S.noK && S.noK[key]; return t0 != null && S.t - t0 < 0.4 && ((S.t - t0) * 12 | 0) % 2 === 0; };
  function drawFieldButtons(prep) {
    const ctx = P.ctx;
    // ── 흡수: 어둠 마법사 얼굴. 꺼짐 = 크림색 눈 / 켜짐 = 눈에 불이 붙고 테두리가 주황으로. 바뀌는 순간 살짝 튀고 불씨가 퍼진다
    if (AIDU && AIDU.is() && !prep) AIDU.button(FX + 24, BOT - 26); else { const cx = UIG ? FX + 24 : FX + 47, cy = UIG ? BOT - 26 : FY + 22, on = !!S.absorb,   /* v6.92 B-189 ⑥: 20 → 22(큰 금화 +숫자와 겹치지 않게) */   /* 성벽과 예전 자리(FX+62)의 가운데 */ can = prep && G.units.length > 1, k = S.absT != null ? (S.t - S.absT) / 0.3 : 9, hop = k < 1 ? -Math.round(Math.sin(k * Math.PI) * 3) : 0, dn = pressedOn('흡수') ? 1 : 0;
      const gu = S.why && S.why.k === 'cap' && !on ? S.t - S.why.t0 : 9, over = prep && !on && G.units.length > G.cap, gHop = gu < 1.8 ? -Math.round(Math.abs(Math.sin(gu * Math.PI * 2.2)) * 7 * (1 - gu / 1.8)) : over ? -Math.round(Math.max(0, Math.sin(S.t * 4.2)) * 2) : 0;   /* B-226: 막힌 굴리기(유닛 넘침)를 누르면 흡수 단추가 통통 튀며 반짝(고칠 곳) · 넘친 동안은 살짝 들썩 — 글 대신 모션 */
      if (P.IG5) {   /* v7.46 오너 5차 '흡수 단추 = 망토 캐릭터 얼굴 말고 흡수 심볼': 멈춤 단추와 같은 강철 홈 칸 + 그린 소용돌이(img/i/absorb*.png, PixelLab). 켜짐 = 밝은 그림이 안으로 돌고(회전) 살짝 숨쉼 · 누름 = 1px 내려감 · 못 씀 = 흐림 */
        const im = P.img(on ? 'img/i/absorb_on.png' : 'img/i/absorb.png'); P.img(on ? 'img/i/absorb.png' : 'img/i/absorb_on.png');
        const x0 = cx - 17, y0 = cy - 17 + hop + dn + gHop, al = can || on ? 1 : 0.5; P.rect(cx - 13, cy + 16, 26, 3, 'rgba(0,0,0,0.3)'); P.nine(on ? 'lb4_sq_on' : 'ig5_inset', x0, y0, 34, 34, al);   /* 켜짐 = 로비 고른 칸과 같은 청록 테 */
        if (im) { const pu = on ? 1 + 0.05 * Math.sin(S.t * 6) : 1, sz = 26 * pu; ctx.save(); ctx.globalAlpha = al; ctx.translate(cx, y0 + 17); if (on) ctx.rotate(-S.t * 2.4); ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
        if (k < 1) fxSheet('spark', cx, y0 + 17, 44, k, true);
        if (gu < 1.8) { const q = (gu % 0.45) / 0.45; fxSheet('spark', cx, y0 + 17, 52, q, true, 0.9); } }
      else {
      const im = P.img(on ? 'img/i/mage_on.png' : 'img/i/mage_off.png'); P.img(on ? 'img/i/mage_off.png' : 'img/i/mage_on.png');
        const x0 = cx - 17, y0 = cy - 17 + hop + dn; ctx.globalAlpha = can || on ? 1 : 0.5; P.rect(cx - 11, cy + 14, 22, 3, 'rgba(0,0,0,0.35)'); if (im) ctx.drawImage(im, x0, y0, 34, 34);
        if (on) { for (const ex of [13, 20]) for (let i = 0; i < 4; i++) { const f = (S.t * 9 + ex + i * 1.7) % 4, fx2 = x0 + ex + Math.round(Math.sin(S.t * 13 + i * 2 + ex) * 0.8), fy = y0 + 18 - f * 1.6; P.rect(fx2, fy, f < 1.2 ? 2 : 1, 1, f < 1 ? '#fff3a0' : f < 2.4 ? '#ffb040' : '#e2574f'); }
          if (k < 1) for (let i = 0; i < 10; i++) { const a = i * 0.628, r = 6 + k * 16; P.rect(cx + Math.cos(a) * r, cy + 2 + Math.sin(a) * r * 0.8, 1, 1, i % 2 ? '#fff3a0' : '#ff9a3c'); } }
      }
      ctx.globalAlpha = 1;
      P.hits.push({ x: cx - 17, y: cy - 17, w: 34, h: 34, on: can || on, z: 2, label: '흡수', fn: () => { if (!prep) return; if (!S.absorb && G.units.length < 2) { toast('유닛이 둘 이상 있어야 해요'); return; } S.absorb = S.absorb ? null : { src: null }; S.absT = S.t; S.sel = null; snd(S.absorb ? 'tierup' : 'card'); } }); }
    // ── 전투 시작: 강철 메달 + 금테 + 맞댄 칼(2026-12-02: 절반 크기 — 지름 46 → 24, 누르는 범위는 손가락에 맞게 40). 시작할 수 있으면 금테가 숨 쉬듯 밝아지고 빛 점이 돈다
    const cx = FX + FW - 17, cy = FY + FH - 17;
    if (prep && !UIG) { const why = G.canStart(), ok = !why, dn = pressedOn('전투 시작') ? 1 : 0, br = ok ? 0.5 + 0.5 * Math.sin(S.t * 4) : 0;
      disc(cx + 1, cy + 2, 12, 'rgba(0,0,0,0.4)'); disc(cx, cy + dn, 12, C.line); disc(cx, cy + dn, 11, ok ? (br > 0.6 ? '#fff0b0' : '#f2c84b') : '#8f7a5c'); disc(cx, cy + dn, 10, C.line); disc(cx, cy + dn, 9, ok ? '#2c3350' : '#2b2431'); disc(cx, cy - 1 + dn, 7, ok ? '#3a4470' : '#342b3c');
      if (ok) for (let i = 0; i < 6; i++) { const a = -S.t * 1.6 + i * 1.047, px = cx + Math.cos(a) * 15, py = cy + Math.sin(a) * 15; P.rect(px, py, 1, 1, i % 2 ? '#fff' : '#f2c84b'); }
      if (ok && tutGo()) { const pr = 17 + 2 * Math.abs(Math.sin(S.t * 3.2)); for (let i = 0; i < 12; i++) { const a = S.t * 0.8 + i * 0.5236; P.rect(Math.round(cx + Math.cos(a) * pr) - 1, Math.round(cy + Math.sin(a) * pr) - 1, 2, 2, i % 3 ? '#7ed06a' : '#d8ffd0'); } }   /* B-003: 첫 판 안내가 가리키는 단추 — 안내 띠와 같은 초록 고리가 숨 쉬듯 */
      ctx.globalAlpha = ok ? 1 : 0.45; P.iconC('battle', cx, cy + dn, 1, true); ctx.globalAlpha = 1;
      if (why === 'draw') { const T = G.ticket, n = Math.max(1, (T.max || 3) - (T.picks || 0)), br2 = 0.75 + 0.25 * Math.sin(S.t * 5.2); const lb2 = '카드 ' + n + '장 더 고르기', lw2 = P.tw(lb2, 'big') + 18, lx2 = cx - 17 - lw2, ly2 = cy - 10; P.nine('r_tut', lx2, ly2, lw2, 20) || P.panel(lx2, ly2, lw2, 20, '#3b3142', '#8a6a2e'); ctx.globalAlpha = br2; P.text(lb2, lx2 + lw2 / 2, ly2 + 3, '#fff', { a: 'c', f: 'big', ol: true }); ctx.globalAlpha = 1; P.icon('lock', cx - 4, cy + 4 + dn, 1, true); }   /* v6.65 B-135 ②: 켠 묶음을 다 고르기 전엔 전투 잠김 — 이유를 단추 옆에 */
      P.hits.push({ x: cx - 23, y: cy - 23, w: 40, h: 40, on: ok, z: 2, label: '전투 시작', fn: () => { const pre = G.save(), r = G.startBattle(); if (!r.ok) toast(WHY[r.why] || ''); else { setTab(null); S.absorb = null; saveBattle(pre); } } }); }
    else if (G.phase === 'battle') { const n = G.mons.filter(m => !m.dead).length + G.queue.length, tw2 = P.tw('남은 적 ' + n) + 28,   /* night 2026-12-23: +6 so the number never touches the right cap (WebKit text is wider) */ cx2 = FX + FW - tw2 - 6, by = UIG ? BOT - 22 : FY + FH - 18; if (!(UIG && P.nine('r_tag', cx2 - 2, by - 3, tw2 + 4, 20))) P.rect(cx2, by, tw2, 14, 'rgba(18,12,22,0.8)'); P.icon('skull', cx2 + 3, by + 4, 1, true); P.text('남은 적 ' + n, cx2 + 14, by + 7, C.tx, { vc: true }); }
  }
  // 아래 영역 탭(양피지 두루마리): 복권 판 ↔ 상점. 누른 탭이 아래 영역을 바꾼다
  const setTab = k => { if ((S.tab || null) !== k) { S.tab = k; S.tabT = S.t; S.sel = null; if (k === 'shop' && G) S.shV = G.wave; } };
  /* 상점이 올라온 정도(0 = 내려감 · 1 = 다 올라옴): 탭을 바꾼 뒤 0.22초 동안 부드럽게 */
  const shopK = () => { const k = Math.min(1, (S.t - (S.tabT == null ? -9 : S.tabT)) / 0.22), e = k * k * (3 - 2 * k); return S.tab === 'shop' ? e : 1 - e; };
  function drawTabs(prep, by0, z) {
    by0 = by0 == null ? BOT : by0; z = z || 2;
    const tabs = [[UIG ? '소환' : '복권', 'gold', null], ['상점', 'skull', 'shop']]; let x = 5; const y = by0 + 2;
    P.rect(3, by0 + TABH - 1, W - 6, 1, P.SKIN.t_on ? '#6a5878' : '#8a6a2e');   /* 탭 줄 아래 선(탭이 그 위를 덮어 붙어 보이게) */
    for (const [name, icon, key] of tabs) { 
      const act = (S.tab || null) === key, w = 62, h = act ? 18 : 15, yy = y + (act ? 0 : 3), dis = key === 'shop' && !prep;
      const paper = act ? '#eadfc0' : '#a8966a', edge = act ? '#f6eed4' : '#bfae84', roll = act ? '#c9b684' : '#8a7850', ink = P.SKIN.t_on ? (act ? '#ffffff' : '#cfc2dc') : act ? '#4a3a1a' : '#f1e2c0';   /* v7.44 키트 탭(자주 판) = 밝은 글 */
      if (P.nine(act ? 't_on' : 't_off', x, yy - 1, w, h + 2)) { }   /* B-119(오너 2026-12-10): 무늬 없는 단색 탭(tools/tab_plain5.py) */ else { P.rect(x + 2, yy - 1, w - 4, h + 1, C.line); P.rect(x + 3, yy, w - 6, h, paper); P.rect(x + 3, yy, w - 6, 1, edge);                                   /* 종이 몸 */
      for (const rx of [x, x + w - 5]) { P.rect(rx - 1, yy - 2, 7, h + 3, C.line); P.rect(rx, yy - 1, 5, h + 1, roll); P.rect(rx + 1, yy - 1, 1, h + 1, edge); P.rect(rx + 3, yy - 1, 1, h + 1, 'rgba(0,0,0,0.25)'); }   /* 양쪽 말린 끝 */
      if (!act) { P.rect(x + 3, yy + h - 2, w - 6, 2, 'rgba(0,0,0,0.25)'); } }
      const ix0 = P.HB ? Math.round(x + (w - P.iconSize(icon, 1)[0] - 3 - P.tw(name)) / 2) : x + 9, tx0 = P.HB ? ix0 + P.iconSize(icon, 1)[0] + 3 : x + 20;   /* v7.46 오너 5차: 아이콘 + 글 묶음을 탭 가운데로 */
      P.ctx.globalAlpha = dis ? 0.45 : 1; P.icon(icon, ix0, Math.round(yy + h / 2 - 3.5), 1, true); P.text(name, tx0, yy + h / 2, ink, { vc: true, ol: !!P.SKIN.t_on });   /* v7.44 정렬: 판 가운데(vc) */ P.ctx.globalAlpha = 1;
      if (key === 'shop' && prep && G.shop && G.shop.sold.some(v => !v) && !act) { P.rect(x + w - 12, yy - 3, 7, 7, C.line); P.rect(x + w - 11, yy - 2, 5, 5, C.r); }
      P.hits.push({ x, y: y - 2, w, h: 21, on: !dis, z, label: name, fn: () => { if (dis) { toast('전투 중에는 상점을 열 수 없어요'); return; } if ((S.tab || null) !== key) { setTab(key); snd('card'); } } });
      x += w + 4; }
  }
  /* 2026-12-28 오너: 적용 · 발동은 언제나 이펙트로(글자 금지). 묶음마다 다른 그린 이펙트를 그 물건 덕을 보는 유닛에게만.
     itemOn = 산 순간 · 전투 시작에 유닛마다 한 겹 · S.ufx = 화면 고정 자리(상점 칸 그림 · 위쪽 숫자) */
  const IGRP = { fist: 'atk', crown: 'atk', bowstr: 'atk', powder: 'atk', bell: 'atk', rust: 'atk', armor: 'def', flag: 'def', buckler: 'def', aegis: 'def', metro: 'spd', drum: 'spd', boots: 'spd', scope: 'spd', medkit: 'heal', bandage: 'heal', horn: 'etc', venom: 'etc', trap: 'etc', snare: 'etc' };
  const IFOR = { bowstr: u => u.rng >= 100, scope: u => u.rng >= 100, rust: u => u.rng < 100, crown: u => u.star >= 2, horn: u => (u.traces || []).length > 0 }, IPAS = ['fist', 'crown', 'bowstr', 'armor', 'metro', 'boots', 'scope', 'horn'], IHUD = { piggy: 28, charm: 77, reserve: 117 };
  const itemOn = (ks, dl) => { S.dly = S.dly || []; const g0 = G; S.dly.push({ at: S.t + dl, fn: () => { if (G !== g0) return; for (const k of ks) (S.ipk || (S.ipk = {}))[k] = S.t; landed().filter(u => !u.dead && ks.some(k => !IFOR[k] || IFOR[k](u.rng != null ? u : Object.assign({}, u, G.stats(u))))).slice(0, 10).forEach((u, i) => { const q = uPos(u); sfx('i5_a_' + IGRP[ks[0]], q.x, q.y + 3, { sc: IGRP[ks[0]] === 'def' ? 1.2 : 0.85, delay: i * 0.03, on: u }); }); } }); };
  const battleItems = () => { const L = {}; for (const k of IPAS) if (G.item(k)) (L[IGRP[k]] = L[IGRP[k]] || []).push(k); const g = ['atk', 'spd', 'def', 'etc'].filter(q => L[q]); g.forEach((q, i) => itemOn(L[q], 0.05 + i * 0.28)); return g.length; };
  const ufx = (k, x, y, sc, dl) => { (S.ufx = S.ufx || []).push({ k, x, y, sc: sc || 1, t0: S.t + (dl || 0) }); };
  const drawUfx = () => { if (!S.ufx || !S.ufx.length) return; const c = P.ctx; S.ufx = S.ufx.filter(f => (S.t - f.t0) * SFX[f.k].fps < SFX[f.k].n); c.save(); c.imageSmoothingEnabled = true; for (const f of S.ufx) { const F = SFX[f.k], im = P.img(F.src), i = Math.floor((S.t - f.t0) * F.fps); if (i >= 0 && im) c.drawImage(im, i * F.w, 0, F.w, F.h, f.x - F.ax / 2 * f.sc, f.y - F.ay / 2 * f.sc, F.w / 2 * f.sc, F.h / 2 * f.sc); } c.restore(); };
  /* 등급 칸 그림(tools/grade_ui5.py) · 단계 눈금: 켜진 것 = 가진 단계, 숨 쉬는 것 = 이번에 살 단계 */
  const grIm = (n, k, x, y, w, h) => { const im = P.img('img/ui/gr_' + n + '_' + ((D.ITEM[k] || {}).r || 0) + '.png'); if (im) P.ctx.drawImage(im, x, y, w, h); return !!im; };
  const pips = (k, x, y, lv, next, z) => { const c = P.ctx, n = D.itemMax(k), r = D.ITEM[k].r, s = z || 1; for (let i = 0; i < n; i++) { const xx = x + i * 8 * s, on = P.img('img/ui/gr_pip_' + r + '.png'), off = P.img('img/ui/gr_pip_off.png'); if (off) c.drawImage(off, xx, y, 7 * s, 5 * s); const a = i < lv ? 1 : i === lv && next ? 0.4 + 0.35 * Math.sin(S.t * 5) : 0; if (on && a > 0) { const a0 = c.globalAlpha; c.globalAlpha = a0 * a; c.drawImage(on, xx, y, 7 * s, 5 * s); c.globalAlpha = a0; } } };
  const pipW = (k, z) => (D.itemMax(k) * 8 - 1) * (z || 1), hasLv = k => !!(D.ITEM[k] && D.ITEM[k].v), itD = k => D.itemD(k, G.item(k) || 1);
  Object.assign(P.UI, { gr_card_0: { c: 14 }, gr_card_1: { c: 14 }, gr_card_2: { c: 14 }, gr_card_3: { c: 14 } });
  const IPFX = { buckler: ['i5_a_def', 3, 1.2], aegis: ['i5_a_def', 3, 1.3], drum: ['i5_a_spd', 3, 0.8], medkit: ['i5_a_heal', 3, 0.6], powder: ['b8_bash_waste', 2, 0.6], venom: ['b8_hit_mag', -4, 0.7], trap: ['poof', 0, 0.8], rust: ['slash', -10, 0.9], snare: ['blunt', 0, 0.7], bandage: ['i5_a_heal', 3, 0.85], bell: ['zap', -18, 0.9], flag: ['i5_a_def', 3, 1.2] };   /* 아이템별 그린 이펙트: [시트, 발밑에서 y, 크기] */
  /* v8.02 피해 숫자끼리 겹쳐 읽히지 않던 것 → 아직 떠 있는 숫자와 겹치면 옆 · 위 빈자리로(최대 두 칸). 숫자만 — 이름 · 알림 글은 그대로 */
  const FLO_TRY = [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [0, -2], [1, -2], [-1, -2], [2, 0], [-2, 0], [2, -1], [-2, -1], [0, -3]], floUp = d => { const k = Math.max(0, Math.min(1, d / 0.7)); return (1 - (1 - k) * (1 - k)) * 11; }, floSz = f => f.big ? [f.s.length * 10.4, 13] : [f.s.length * 6 + 1, 9];
  const floFree = (s, x, y, big, t0) => { const [w, h] = floSz({ s, big }), L = S.flo.filter(f => /^\d+$/.test(f.s) && Math.abs(f.t0 - t0) < 0.7); if (!L.length) return [x, y]; for (const [i, j] of FLO_TRY) { const nx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x + i * (w + 3))), ny = y + j * h; if (!L.some(f => { const [w2, h2] = floSz(f); return Math.abs(f.x - nx) < (w + w2) / 2 + 1.5 && [0, 0.12, 0.3, 0.6].some(q => { const c1 = t0 + q - f.t0; return c1 > -0.05 && c1 < 0.7 && Math.abs(f.y - floUp(c1) - ny + floUp(q)) < (h + h2) / 2 - 1; }); })) return [nx, ny]; } return null; };   /* 뜨는 동안의 자리까지 견줌 · 빈자리가 없으면 그 숫자는 안 띄움(피해는 그대로) */
  const flo = (s, x, y, col, big, dly) => { if (/^\d+$/.test(s)) { const q = floFree(s, x, y, big, S.t + (dly || 0)); if (!q) return; [x, y] = q; } if (S.flo.length < 40) S.flo.push({ s, x, y, col: col || '#fff', t0: S.t + (dly || 0), big: !!big }); };
  Object.assign(SFX, window.FX6 || {}); Object.assign(SFX, window.FX7 || {}); Object.assign(SFX, window.FX8 || {}); Object.assign(SFX, window.FXP || {}); /* 2026-12-28 별 오름 빛기둥 1 · 2 · 3성(art_src/promofx_20261228) */ Object.assign(SFX, window.FXI || {}); /* 2026-12-28 상점 아이템 적용 · 발동 · 구입(art_src/itemfx_20261228) */   /* night 2026-12-23: drawn sheets (PixelLab vfx_workbench, tools/fx7_bake5.py) replace code-drawn ring / spark / poof / dust */   /* 2026-12-10 이펙트 시트(GPT 모델 gpt-image-2, 시안 mock_B 그림체 · tools/fx_sheet5.py) */
  const SFX_BIG = { crit: 1.25, boom: 1.6, nova: 1.45, rise: 1.2 };   /* 톤 2026-12-10: 큰 이펙트는 크게(시안 B) */
  const SFX_ADD = { hit: 1, shot: 1, zap: 1, crit: 1, bolt: 1, nova: 1, rise: 1 }; for (const k in (window.FX6 || {})) SFX_ADD[k] = window.FX6[k].add ? 1 : 0;
  const SFX_GROUND = { rune: 1, rune_r: 1, gring: 1 }; if (SFX.rune) { SFX.rune_r = Object.assign({}, SFX.rune, { src: 'img/fx6/rune_r.png' }); SFX_ADD.rune_r = SFX_ADD.rune; }   /* v7.50 B-231 ③ 보스 경고용 붉은 마법진(같은 그림 · 색만 돌림, autodev 도구 rune_red) */   /* 발밑 이펙트 = 바닥 층 */
  const HITFX = { knight: 'slash', fire: 'firehit', frost: 'ice', mech: 'spark', storm: 'zap' };   /* 계열별 타격 그림 */   /* 빛나는 이펙트는 밝게 더해 그림 */
  const sfx = (k, x, y, o) => { if (!SFX[k]) return; if (!S.sfx) S.sfx = []; if (S.sfx.length >= (k === 'hurt' || k === 'stepd' ? 18 : 34)) return; o = o || {}; S.sfx.push({ k, x, y, t0: S.t + (o.delay || 0), sc: (o.sc || 1) * (SFX_BIG[k] || 1), flip: !!o.flip, a: o.a || 1, at: o.at, on: o.on, under: o.under, rot: o.rot }); };
  /* 2026-12-24 new tone effects (owner: A2 look = bright core + family colour + second colour + sparks + afterglow). Sheets js/fx9.js <- art_src/unit_motion_20261223/fx/recipe.py. [pixelfx 가져옴] melee, impacts, explosions, ice, fire, lightning, holy, projectiles - baked 4x, MIT (pixelfx_가져온목록.md) */
  for (const k in (window.FX9 || {})) { Object.defineProperty(SFX, k, { value: window.FX9[k], enumerable: false }); SFX_ADD[k] = 0; }
  const F9 = 64 / 104, F9ARC = { chop: 'smash', flail: 'smash', sweep: 'sweep', draw: 'sweep', dual: 'dual', thrust: 'stab', punch: 'stab', bash: 'smash', lampswing: 'smash', lamp: 'smash', point: 'sweep', banner: 'strike' }, F9SHOT = { throw: 1, shoot: 1, bow: 1, gun: 1, guns: 1, shoulder: 1, hose: 1, net: 1 };
  const f9 = (n, x, y, o) => { const F = SFX[n]; if (F) sfx(n, x, y, Object.assign({}, o, { sc: F9 * D.UNIT_SCALE * (o.sc || 1), delay: (o.delay || 0) - (o.pre ? 0 : (F.hit || 0) / F.fps) })); };
  const f9sc = u => 0.62 + u.g * 0.09 + (u.star - 1) * 0.06;   /* common units small, mythic about 1 */
  const f9arc = u => { const PX = window.PX8[artOf(u).slice(3)], n = PX && F9ARC[PX.k]; if (!n || u.rng > 85) return null; const k = n + '_' + u.fam; return SFX[k] ? k : 'smash_' + u.fam; };
  const WARM9 = {}; let warmT = -1;
  function fx9Load(u, a) { const PX = window.PX8 && window.PX8[artOf(u).slice(3)]; if (!PX || !PX.k || S.t < warmT || (S.lands || []).some(t => t > S.t - 0.45)) return; const key = artOf(u); if (a.f9L === key) return; let left = 0;
    for (const q of [PX.walk, PX.back, SFX.sbeam, PX.atk, PX.atkL, PX.walkL, PX.backL, ...[f9arc(u), 'hit_' + u.fam, 'proj_' + u.fam, 'strike_' + u.fam, u.g >= 4 && 'myth_' + u.fam].map(k => k && SFX[k])]) { if (!q || WARM9[q.src]) continue; const im = P.img(q.src); left++; if (!im) continue; WARM9[q.src] = 1; warmT = S.t + 0.13; const c = P.ctx, g = c.globalAlpha; c.globalAlpha = 0.01; c.drawImage(im, 0, 0, 8, 8, W / 2, OY + BG.h / 2, 8, 8); c.globalAlpha = g; return; }
    if (!left) a.f9L = key; }   /* prep screen: decode and upload one sheet every 0.13 s (v7.90: it was every frame, a row of dropped frames right while the new unit was landing), so the first swing of a new unit does not stutter */
  /* battle start: the browser may have dropped sheets decoded on the prep screen, so while both sides are still walking touch the attack sheets again, one every other frame (many first swings in one frame = 60-70 ms stall) */
  let tq9 = [], tw9 = null, tn9 = 0;
  function fx9Touch() { const id = G.phase === 'battle' ? G.wave : null; if (id !== tw9) { tw9 = id; tn9 = 0; const o = {}; tq9 = []; if (id != null) for (const u of G.units) { const PX = !u.dead && window.PX8 && window.PX8[artOf(u).slice(3)]; if (!PX || !PX.k) continue; for (const q of [PX.atk, PX.atkL, ...[f9arc(u), 'hit_' + u.fam, u.g >= 4 && 'myth_' + u.fam].map(k => k && SFX[k])]) if (q && !o[q.src]) { o[q.src] = 1; tq9.push(q.src); } } }
    if (!tq9.length || tn9++ % 2) return; const im = P.img(tq9.shift()), c = P.ctx; if (!im) return; const g = c.globalAlpha; c.globalAlpha = 0.01; c.drawImage(im, 0, 0, 8, 8, W / 2, OY + BG.h / 2, 8, 8); c.globalAlpha = g; }
  /* the swing trail starts 1-2 drawn frames before contact, so the brightest frame is the contact frame */
  /* 앞을 보고(아래로) 칠 때의 빛 호 — 이미 있는 계열 시트만 씀(새 그림 없음). ?dnfx=A 자기 무기 호를 적 쪽으로 돌림 · B 내려찍는 호(smash) · C 찌르는 빛(stab)을 적 쪽으로. 기준표 art_src/atkdir_20261226/기준표.md */
  const DNFX = (location.search.match(/[?&]dnfx=([ABC])/) || [])[1] || 'B';
  function f9dn(u, k, ux, uy, mp) { const L = mp.x < ux - 1, ang = Math.atan2(mp.y - uy, mp.x - ux), s = k.slice(0, k.indexOf('_')), nm = DNFX === 'A' ? s : DNFX === 'B' ? 'smash' : 'stab', rot = nm === 'smash' ? 0 : L ? ang - Math.PI : ang; return [SFX[nm + '_' + u.fam] ? nm + '_' + u.fam : k, { flip: L, rot: rot || undefined }]; }
  function fx9Pre(u, a, x, y) { if (a.f9T > S.t - 0.35) return; const k = f9arc(u), m = k && G.mons.filter(q => !q.dead).sort((p, q) => Math.hypot(p.x - u.tx, (p.y - u.ty) * D.LAT) - Math.hypot(q.x - u.tx, (q.y - u.ty) * D.LAT))[0]; if (!m) return; const mp = mpos(m); a.f9T = S.t; if (a.fd) { const q = f9dn(u, k, x, y, mp); f9(q[0], mp.x + (x - mp.x) * 0.15, mp.y - 3, Object.assign(q[1], { sc: f9sc(u), on: m, pre: 1 })); return; } f9(k, mp.x + (x - mp.x) * 0.15, mp.y - 3, { sc: f9sc(u), flip: mp.x < x + 9, on: m, pre: 1 }); }
  function fx9Atk(u, ua, p, mp, my, A8, ufl, big, m) { const PX = window.PX8[artOf(u).slice(3)], K = PX.k, z = f9sc(u), k = f9arc(u); const A = ufl && PX.atkL || A8, T = A.tip && A.tip[A.hit], s2 = A.s / 2 * D.UNIT_SCALE; let fly = 0;
    if (k && ua.fd) { if (!(ua.f9T > S.t - 0.3)) { const q = f9dn(u, k, p.x, p.y, mp); f9(q[0], mp.x + (p.x - mp.x) * 0.15, mp.y - 3, Object.assign(q[1], { sc: z, on: m })); } }
    else if (k) { if (!(ua.f9T > S.t - 0.3)) f9(k, mp.x + (p.x - mp.x) * 0.15, mp.y - 3, { sc: z, flip: mp.x < p.x + 9, on: m }); }
    else if (F9SHOT[K] || (u.rng > 85 && u.fam !== 'storm' && F9ARC[K])) { const dn = ua.fd, ox = dn ? p.x - (ua.h || 34) * 0.28 : T ? p.x + T[0] * s2 : p.x, oy = dn ? p.y - (ua.h || 34) * 0.42 : T ? p.y + T[1] * s2 : p.y - 20; if (dn && SFX['stab_' + u.fam]) { const an = Math.atan2(my - oy, mp.x - ox); f9('stab_' + u.fam, ox, oy, { sc: z * 0.42, rot: an, on: u }); } fly = Math.max(0.05, Math.min(0.16, Math.hypot(mp.x - ox, my - oy) / 620)); fx({ type: 'p9', k: 'proj_' + u.fam, x0: ox, y0: oy, x1: mp.x, y1: my, d: fly, sc: F9 * D.UNIT_SCALE * z * 1.1, on: m }); f9('hit_' + u.fam, mp.x, my, { sc: z, delay: fly, flip: ufl, on: m }); }
    else f9('strike_' + u.fam, mp.x, mp.y + 1, { sc: z * 0.8, flip: ufl, on: m });   /* casters, supporters and guards without a reaching weapon: the effect appears on the monster itself (owner 2026-12-23) */
    if (u.g >= 4 && SFX['myth_' + u.fam]) { f9('myth_' + u.fam, mp.x, mp.y + 1, { sc: z * 0.95, delay: fly, flip: ufl, on: m }); }   /* mythic = one step above legendary: a wide ground burst with a double family element on every blow, long embers (owner 2026-12-24) */
    if (big || u.g >= 3 && (ua.n9 = (ua.n9 || 0) + 1) % 3 === 0) { if (k || fly) f9('strike_' + u.fam, mp.x, mp.y + 1, { sc: z * (big ? 0.85 : 0.65), delay: fly, flip: ufl, on: m }); sfx('gring', mp.x, mp.y + 1, { delay: fly, sc: 0.42 + u.g * 0.04 }); if (big) { hitStop(0.06); S.shake = Math.max(S.shake || 0, S.t + 0.1); } }
    return fly; }
  /* 타격 멈춤: 큰 한 방이 들어간 순간 전투를 아주 잠깐 세운다(0.35초에 한 번까지 · 4배속에서는 안 함) */
  /* v7.89 덫 = 전원 정지(sim5 freeze / thaw). 기준표 = art_src/freeze_20261226/기준표.md. 그림 = js/fx10.js(없으면 이미 있는 얼음 시트). 적마다 발을 가두는 얼음은 그 몸 바로 위 층(on: 적), 화면 가장자리 얼음은 전장 맨 위 한 장. 글자는 쓰지 않는다(오너 2026-12-26: 멈춤 글자는 쓰지 말 것 — 얼음 연출로만, 검사 tools/shot_owner26.py ② · test_nostopword5.js) */
  const RUSHTIP = !/[?&]rushtip=0/.test(location.search);
  const FRV = (location.search.match(/[?&]frz=([A-E])/) || [])[1] || 'A', F10 = window.FX10 || {}; Object.assign(SFX, F10.sfx || {});
  function freezeOn(e) { S.frz = { g: G, t0: S.t, d: e.d, n: e.n, off: null }; snd('shot_sharp'); setTimeout(() => snd('crit_u'), 60);   /* v7.98: 없는 소리(evolve)를 불러 얼어붙는 순간이 비어 있던 것 */ S.shake = Math.max(S.shake || 0, S.t + 0.16); hitStop(0.07); for (const m of G.mons) if (!m.dead && m.frz) { const q = mpos(m); sfx('nova', q.x, q.y + 2, { sc: m.boss ? 0.95 : 0.55, on: m, under: 1 }); } }
  function freezeOff() { const F = S.frz; if (!F || F.off != null) return; F.off = S.t; snd('thud'); for (const m of G.mons) if (!m.dead) { const q = mpos(m), z = m.boss ? 1.5 : m.mid ? 1.15 : 0.8; sfx(SFX.frz_brk ? 'frz_brk' : 'b8_up_ice', q.x, q.y + 3, { sc: z * (SFX.frz_brk ? 1 : 0.6), on: m }); } }
  /* 얼음 시트의 장 번호: 0 번쩍 · 1 솟음 · 2 다 자람 · 3 머묾 · 4 금(풀리기 0.35초 전 예고) */
  const frzF = () => { const t = S.t - S.frz.t0; return t < 0.07 ? 0 : t < 0.14 ? 1 : t < 0.26 ? 2 : G.frzT < 0.35 * (S.speed || 1) ? 4 : 3; };
  function frzIce(ZL, rank) { const F = S.frz; if (!F || F.g !== G || F.off != null || !(G.frzT > 0) || !SFX.frz_ice || FRV === 'C') return; const fi = frzF(); for (const m of G.mons) if (!m.dead && m.frz) { const q = mpos(m), f = { k: 'frz_ice', on: m, x: q.x, y: q.y + 3, t0: F.t0, sc: m.boss ? 1.5 : m.mid ? 1.15 : 0.8, a: 1, fi, flip: m.id % 2 === 1 }, r = rank(f); if (r != null) ZL.push([r - 0.1, { s: f }]); } }
  /* 시안(기본 꺼짐): 멈춘 적 머리 위 상징 — D 얼음 결정 · E 멈춘 시계(tools/freeze_sym5.py). 톡 튀어나와 0.9초 뒤 사라짐 */
  function frzSym(ctx) { const F = S.frz, im = P.img('img/fx10/sym_' + FRV.toLowerCase() + '.png'); if (!im || !F || F.g !== G || F.off != null) return; for (const m of G.mons) { const a = S.ma[m.id]; if (m.dead || !m.frz || !a || a.hx == null) continue; const t = S.t - F.t0 - 0.12; if (t < 0 || t > 1.1) continue; const k = t < 0.16 ? 0.4 + t / 0.16 * 0.9 : t < 0.26 ? 1.3 - (t - 0.16) * 3 : 1, w = im.width / 4 * (m.boss ? 1.6 : m.mid ? 1.3 : 1) * k, h = w * im.height / im.width; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = t > 0.85 ? (1.1 - t) / 0.25 : 1; ctx.drawImage(im, a.hx - w / 2, Math.max(TOP + 1, a.hy - 7 - h / 2 - w * 0.4), w, h); ctx.restore(); } }
  function frzEdge(ctx) { const F = S.frz; if (!F) return; if (F.g !== G || (F.off != null && S.t - F.off > 0.4)) { S.frz = null; return; } const t = S.t - F.t0, o = F.off == null ? 0 : (S.t - F.off) / 0.4, inn = easeO(Math.min(1, t / 0.12)), al = inn * (1 - o), im = F10.edge && FRV !== 'B' ? P.img(F10.edge) : null, h = BOT - FY;
    if (im) { const g = (1 - inn) * 0.16 + o * 0.12, w2 = W * (1 + g * 2), h2 = h * (1 + g * 2); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = al * (0.76 + 0.08 * Math.sin(t * 5)); ctx.drawImage(im, W / 2 - w2 / 2, FY + h / 2 - h2 / 2, w2, h2); const fl = t < 0.3 ? 1 - t / 0.3 : G.frzT < 0.35 && o === 0 ? 0.35 : 0; if (fl > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * fl; ctx.drawImage(im, W / 2 - w2 / 2, FY + h / 2 - h2 / 2, w2, h2); } ctx.restore(); }
    if (F10.clock && FRV === 'C') { const c = P.img(F10.clock); if (c) { const w = 210 * (0.6 + 0.4 * inn), hh = w * c.height / c.width; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = al * 0.7; ctx.drawImage(c, W / 2 - w / 2, FY + 112 - hh / 2, w, hh); ctx.restore(); } } }
  const hitStop = d => { if (S.speed >= 4 || S.t - (S.hsLast || -9) < 0.35) return; S.hstop = S.t + d; S.hsLast = S.t; };
  ['fx_rim_C', 'fx_rim_L', 'fx_fanfare'].forEach(n => P.img('proto/img/' + n + '.png'));   /* first win must not start with an empty frame */
  ['death_flash', 'death_ring', 'death_dust'].forEach(n => P.img('img/fx6/' + n + '.png'));   /* 죽음 이펙트 시트 미리 불러오기(첫 죽음에 비지 않게) */
  /* 이펙트 깊이(발 y 기준) — 2026-12-21: null = 맨 위(화면 전체 연출). zy(맞는 대상 발 + 0.5)를 넣어 만든 것은 그 값, 탄은 쏜 쪽 → 맞는 쪽으로 날며 깊이도 옮겨 감 */
  const EMG = MSKN && !/[?&]emg=0/.test(location.search), EMD = () => /^img\/st\//.test(arenaG()) ? [FY + 58, 16] : [FY + 37, 10];   /* [굴 어귀 발 y, 다 밝아질 때까지 거리] — 옛 전장(도전 네 가지 · ?map=old)은 문이 더 위에 있음 */
  const FX_TOP = { flash: 1, shake: 1 }, LERP = (a, b, k) => a + (b - a) * k;
  const fxZ = (f, k) => { if (FX_TOP[f.type]) return null; if (f.zy0 != null) return LERP(f.zy0, f.zy1, k); if (f.zy != null) return f.zy;
    if (f.x0 != null && f.y1 != null) return LERP(f.y0, f.y1, k) + 10; if (f.L) return f.L.y + 0.5; if (f.type === 'pillar' || f.type === 'mark' || f.type === 'oval') return f.y - 0.5; return f.y != null ? f.y + 8 : null; };
  const fx = o => { if ((o.type === 'fam' || o.type === 'mon') && S.fx.length > 320) return; o.t0 = S.t + (o.delay || 0); S.fx.push(o); };   /* 계열 타격 이펙트는 화면에 320개가 넘으면 건너뜀(성능) */
  /* v6.35 B-107 계열별 타격 이펙트(M-16 계열 고유, 오너 2026-12-09 "이펙트 훨씬 많고 화려하게 · 조금 쨍해도"): 총구 빛 · 탄(얼음 창 · 예광탄 · 번개 줄기 · 불덩이) · 베기(기사 흰 초승달 · 불 화염 초승달) · 착탄 파편 · 고리.
     g = 등급 + (별 − 1) × 0.5 — 높을수록 크고 알이 많고 빛이 넓다. 모두 밝게 더해 그림(lighter). 오프스크린 캔버스 안 씀(아이폰) */
  const FAMFX = { knight: ['#fffbe8', '#f2c84b'], fire: ['#ffe680', '#ff5a24'], frost: ['#ffffff', '#5cc8ff'], mech: ['#fff6b8', '#ffa82a'], storm: ['#ffffff', '#ffe04a'] };
  const FXW0 = new Set(Object.values(FAMFX).map(v => v[0]));   /* 흰 속빛만 밝게 더하고, 계열 색 빛은 그대로 칠함(밝은 길 위에서 하얗게 날아가지 않게) */
  const fxGlow = (ctx, x, y, r, col, a) => { if (r <= 0 || a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = FXW0.has(col) ? 'lighter' : 'source-over'; if (!FXW0.has(col)) a *= 0.75; ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = op; };   /* 빛은 밝게 더하고, 알 · 줄은 그대로 칠해 밝은 길 위에서도 색이 보이게 */
  /* 2026-12-10 톤 바꾸기(autodev/11_톤_기준서.md 2절 · 시안 art_src/tone_v1/mock_B.png): 흰 심 + 더하기 빛 번짐 + 겹. 그라데이션 객체만 쓰고 오프스크린 캔버스는 안 씀(아이폰) */
  const bloom = (ctx, x, y, r, col, a, sy) => { if (r <= 0 || a <= 0) return; const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(x, y); if (sy && sy !== 1) ctx.scale(1, sy); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = op; };
  const BLOOM = { hit: '#ffe9b0', shot: '#ffe9b0', zap: '#bfe0ff', crit: '#ffcf60', bolt: '#c9b8ff', boom: '#ff9a40', nova: '#a8e8ff', rise: '#fff0b0' };
  /* 마법진(스킬 시전): 발밑 타원 고리 두 겹 + 도는 룬 눈금 8개 + 팔각 선 + 떠오르는 불씨, 안쪽이 하얗게 숨 쉼 */
  const runeFx = (ctx, f, k) => { const R = f.r || 16, gr = k < 0.15 ? 0.5 + 0.5 * easeO(k / 0.15) : 1, al = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25, r = R * gr, rot = k * 2.4, SY = 0.38, gold = '#ffd36a';
    bloom(ctx, f.x, f.y, r * 1.6, f.col, 0.8 * al, SY); bloom(ctx, f.x, f.y, r * 1.1, '#ffcf60', 0.55 * al, SY); bloom(ctx, f.x, f.y, r * 0.7, '#fff6d8', (0.6 + 0.3 * Math.sin(k * 25)) * al, SY);
    ctx.globalAlpha = al; ctx.fillStyle = gold;
    for (let i = 0; i < 72; i++) { const t = i / 72 * Math.PI * 2; ctx.fillRect(f.x + Math.cos(t) * r - 0.75, f.y + Math.sin(t) * r * SY - 0.75, 1.5, 1.5); ctx.fillRect(f.x + Math.cos(t) * r * 1.06 - 0.5, f.y + Math.sin(t) * r * 1.06 * SY - 0.5, 1, 1); }   /* 바깥 고리 두 줄(굵게) */
    ctx.fillStyle = '#fff6d8'; for (let i = 0; i < 36; i++) { const t = i / 36 * Math.PI * 2 - rot; ctx.fillRect(f.x + Math.cos(t) * r * 0.72 - 0.5, f.y + Math.sin(t) * r * 0.72 * SY - 0.5, 1, 1); }
    ctx.fillStyle = gold; for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + rot, cx = f.x + Math.cos(t) * r * 0.86, cy = f.y + Math.sin(t) * r * 0.86 * SY; ctx.fillRect(cx - 1, cy - 1.5, 2, 3); }
    ctx.strokeStyle = 'rgba(255,214,120,0.8)'; ctx.lineWidth = 0.75; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI * 2 - rot * 0.5, x = f.x + Math.cos(t) * r * 0.5, y = f.y + Math.sin(t) * r * 0.5 * SY; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
    for (let i = 0; i < 10; i++) { const q = (k * 1.6 + rr(f.s + i)) % 1, x = f.x + (rr(f.s + i * 3) - 0.5) * r * 1.6, y = f.y - q * (14 + r * 0.6); ctx.globalAlpha = al * (1 - q); ctx.fillStyle = i % 3 ? gold : '#fff'; ctx.fillRect(x, y, 1, 1.5); }
    ctx.globalAlpha = 1; };
  /* 번개 기둥: 넓은 보라 번짐 → 하늘색 몸 → 흰 심, 갈래 번개, 바닥 섬광. 0.06초 안에 내리꽂고 깜빡이며 빠짐 */
  const boltFx = (ctx, f, k) => { const al = k < 0.06 ? k / 0.06 : 1 - Math.max(0, k - 0.45) / 0.55, fl = 0.75 + 0.25 * Math.sin(k * 60), bot = f.y, top = FY, W0 = f.w || 10;
    const band = (bw, col, a) => { const g = ctx.createLinearGradient(f.x - bw, 0, f.x + bw, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(f.x - bw, top, bw * 2, bot - top); };
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    band(W0 * 3, '#7a4cff', 0.7 * al * fl); band(W0 * 1.4, '#a8c8ff', 0.95 * al * fl); ctx.globalAlpha = al * 0.9; ctx.fillStyle = '#c9b0ff'; ctx.fillRect(f.x - W0 * 0.45, top, W0 * 0.9, bot - top); ctx.globalAlpha = al; ctx.fillStyle = '#ffffff'; ctx.fillRect(f.x - W0 * 0.25, top, W0 * 0.5, bot - top);
    ctx.strokeStyle = '#e6dcff'; ctx.lineWidth = 1.5; for (let b = 0; b < 7; b++) { let x = f.x, y = top + (bot - top) * (0.25 + 0.15 * b); const d = rr(f.s + b + Math.floor(k * 12)) < 0.5 ? -1 : 1; ctx.globalAlpha = al * 0.9; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += d * (3 + rr(f.s + b * 7 + j) * 5); y += 1 + rr(f.s + j * 11 + b) * 4; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.globalCompositeOperation = op; bloom(ctx, f.x, bot, W0 * 3.2, '#d6c8ff', 0.9 * al, 0.4); bloom(ctx, f.x, bot, W0 * 1.4, '#ffffff', al, 0.45); };
  /* 화염 폭발: 흰 심 → 노랑 → 주황 빛 번짐 + 위로 솟는 불 혀 + 불씨 */
  const fireFx = (ctx, f, k) => { const R = f.r || 14, e = easeO(Math.min(1, k / 0.25)), al = k < 0.25 ? 1 : 1 - (k - 0.25) / 0.75, r = R * (0.5 + 0.5 * e);
    bloom(ctx, f.x, f.y, r * 2.0, '#ff6a20', 0.7 * al); bloom(ctx, f.x, f.y, r * 1.2, '#ffc040', 0.9 * al); bloom(ctx, f.x, f.y, r * 0.55, '#fffbe8', al);
    for (let i = 0; i < 6; i++) { const a2 = (i / 6) * Math.PI * 2 + rr(f.s + i), d = r * 0.45 * e, bx = f.x + Math.cos(a2) * d, by = f.y + Math.sin(a2) * d * 0.6 - k * r * 0.8, br = r * (0.42 + rr(f.s + i * 7) * 0.2) * (1 - k * 0.35);   /* 둥근 불 덩어리(시안 B 화염) */
      for (const [q, col] of [[1, '#b8361e'], [0.82, '#f07a28'], [0.58, '#ffc845'], [0.3, '#fff8dc']]) { ctx.globalAlpha = al * (q === 1 ? 0.95 : 1); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by - (1 - q) * br * 0.3, br * q, 0, Math.PI * 2); ctx.fill(); } }
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const t = -Math.PI / 2 + (i - 3) * 0.32, L = r * (0.9 + rr(f.s + i) * 0.7) * (1 - k * 0.5), bx = f.x + Math.cos(t) * r * 0.3, by = f.y + Math.sin(t) * r * 0.3; ctx.globalAlpha = al * 0.85; ctx.fillStyle = i % 2 ? '#ffb030' : '#ffe070'; ctx.beginPath(); ctx.moveTo(bx - 2, by); ctx.lineTo(bx + Math.cos(t) * L, by + Math.sin(t) * L); ctx.lineTo(bx + 2, by); ctx.closePath(); ctx.fill(); }
    ctx.globalCompositeOperation = op; ctx.fillStyle = '#ffd060'; for (let i = 0; i < 9; i++) { const a2 = rr(f.s + i * 5) * Math.PI * 2, d = (6 + rr(f.s + i) * R) * easeO(k); ctx.globalAlpha = al; ctx.fillRect(f.x + Math.cos(a2) * d, f.y + Math.sin(a2) * d * 0.6 - k * 8, 1, 1); } ctx.globalAlpha = 1; };
  /* 연기: 짙은 갈색 덩어리가 부풀며 떠오르고 옅어짐(빛 다음에 식는 단계) */
  const smokeFx = (ctx, f, k) => { const R = f.r || 10; for (let i = 0; i < 6; i++) { const e = easeO(k), a2 = (i / 6) * Math.PI * 2 + rr(f.s + i), d = R * 0.5 * e, x = f.x + Math.cos(a2) * d, y = f.y - e * (6 + R * 0.6) + Math.sin(a2) * d * 0.5, rad = R * (0.35 + 0.45 * e) * (0.8 + rr(f.s + i * 3) * 0.4);
      ctx.globalAlpha = (1 - k) * 0.75; ctx.fillStyle = i % 2 ? '#3b2b27' : '#55403a'; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = '#7a5a4a'; ctx.beginPath(); ctx.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.45, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; };
  const RING_IX = { '#ffb0a0': 5, '#ffb070': 5, '#e2574f': 5 }, ringIdx = col => { if (RING_IX[col] != null) return RING_IX[col]; const h = c => { c = String(c || '#fff').replace('#', ''); if (c.length === 3) c = c.replace(/./g, x => x + x); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) || 0); }, q = h(col), cs = (window.FX6R || { cols: ['#fff'] }).cols; let bi = 0, bd = 1e9; cs.forEach((c, i) => { const v = h(c), d = (v[0] - q[0]) ** 2 + (v[1] - q[1]) ** 2 + (v[2] - q[2]) ** 2; if (d < bd) { bd = d; bi = i; } }); return (RING_IX[col] = bi); };   /* 고리 색 → 그린 고리 6색 중 가장 가까운 칸 */
  const fxLine = (ctx, x0, y0, x1, y1, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  /* v6.40 B-107 조각 ③ 몬스터 이펙트(흐름서 M-27 · 검증표 F0-2): 등장 흙먼지 · 근접 할퀴기 · 투석 탄 · 맞음 파편 · 방패 막음 · 쓰러짐 연기 덩어리 · 보스 쓰러짐 섬광.
     b = 크기(일반 1 · 큰 몬스터 1.4 · 보스 2~2.2). 모두 그 자리에서 그림(오프스크린 캔버스 안 씀 — 아이폰) */
  const MDEB = ['#8a7f6e', '#6a6254', '#a89c84', '#7a9a4a'];
  function monFx(ctx, f, k) {
    const b = f.b || 1, e = 1 - (1 - k) * (1 - k);
    if (f.k === 'spawn') {   /* 동굴에서 튀어나옴: 바닥 흙먼지 고리 + 위로 튀었다 떨어지는 돌 부스러기 + 어두운 먼지 */
      ctx.globalAlpha = (1 - k) * 0.95; for (let i = 0; i < 12; i++) { const a = i * 0.524 + f.s, r = (4 + e * 13) * b; P.rect(Math.round(f.x + Math.cos(a) * r - 2), Math.round(f.y + Math.sin(a) * r * 0.32 - 1.5), 4, 3, i % 2 ? '#fff6e0' : '#d8c8a0'); }
      for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, vx = sd * (3 + rr(f.s + i) * 6) * b, vy = -(12 + rr(f.s + i * 3) * 8) * b, t = k * f.d; P.rect(Math.round(f.x + vx * t * 2.2), Math.round(f.y - 4 + vy * t * 2.2 + 90 * t * t), 3, 3, MDEB[i % 3]); }
      ctx.globalAlpha = (1 - k) * 0.6; for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.s, r = (2 + e * 8) * b; P.rect(Math.round(f.x + Math.cos(a) * r - 2), Math.round(f.y - 6 - e * 8 * b + Math.sin(a) * r * 0.5 - 2), 4, 4, '#5a4f5e'); }
      ctx.globalAlpha = 1; }
    else if (f.k === 'claw') {   /* 근접 몬스터가 아군을 침: 굵은 붉은 할퀴기 세 줄(앞 30%에 그어짐, 길이 20 × b) + 붉은 빛 + 흰 속빛 + 파편 — 아군 금빛 이펙트와 색으로 갈림 */
      const n = Math.min(1, k / 0.3), L = 20 * b, sd = f.fl ? -1 : 1, al = k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7; fxGlow(ctx, f.x, f.y, 16 * b, '#ff3a24', 0.9 * al); ctx.globalAlpha = al; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const x0 = f.x + (i - 1) * 6 * b + sd * L / 2, y0 = f.y - L / 2, x1 = x0 - sd * L * n, y1 = y0 + L * n; fxLine(ctx, x0, y0, x1, y1, '#7a0c08', 5.5 * b); fxLine(ctx, x0, y0, x1, y1, '#ff3a24', 4 * b); fxLine(ctx, x0, y0, x1, y1, '#fff0e6', 1.4 * b); }
      ctx.lineCap = 'butt'; fxGlow(ctx, f.x, f.y, 10 * b * (1 - k * 0.5), '#ffffff', 0.8 * (1 - k));
      ctx.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const a = i * 0.7 + f.s; P.rect(Math.round(f.x + Math.cos(a) * (3 + e * 16) * b - 1.5), Math.round(f.y + Math.sin(a) * (3 + e * 11) * b - 1.5), 3, 3, i % 2 ? '#ffd0b0' : '#e2241c'); }
      ctx.globalAlpha = 1; }
    else if (f.k === 'shot9') { const F = SFX[f.im], im = F && P.img(F.src); if (im && im.width) { const arc = f.im.indexOf('shoot') > 0 ? 10 : 0, at = q => [LERP(f.x0, f.x1, q), LERP(f.y0, f.y1, q) - Math.sin(q * Math.PI) * arc], [x, y] = at(k), [x2, y2] = at(Math.min(1.02, k + 0.03)), fr = Math.floor((S.t - f.t0) * F.fps) % F.n; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y, x2 - x)); ctx.imageSmoothingEnabled = true; const z = 0.5 * (F.s9 || 0.62); ctx.drawImage(im, fr * F.w, 0, F.w, F.h, -F.ax * z, -F.ay * z, F.w * z, F.h * z); ctx.restore(); ctx.imageSmoothingEnabled = false; } }   /* night 2026-12-24 monster projectiles: drawn sheet turned to the flight direction */
    else if (f.k === 'rock') {   /* night 2026-12-23: thrown rock = drawn spinning rock sheet (PixelLab) on the same arc, two fading afterimages */
      const at = q => [f.x0 + (f.x1 - f.x0) * q, f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 24], F = SFX.rock7, im = F && P.img(F.src);
      if (im && im.width) { for (let i = 2; i >= 0; i--) { const [x, y] = at(Math.max(0, k - i * 0.07)), fr = (Math.floor(k * 18) + F.n - i) % F.n; ctx.globalAlpha = i ? 0.3 / i : 1; ctx.drawImage(im, fr * F.w, 0, F.w, F.h, Math.round(x - F.ax / 2), Math.round(y - F.ay / 2), F.w / 2, F.h / 2); } ctx.globalAlpha = 1; } }
    else if (f.k === 'thump') {   /* 투석 착탄: 흰 빛 + 흙 · 껍질 조각 */
      fxGlow(ctx, f.x, f.y, 14, '#ffffff', 0.85 * (1 - k)); ctx.globalAlpha = 1 - k; for (let i = 0; i < 10; i++) { const a = i * 0.628 + f.s; P.rect(Math.round(f.x + Math.cos(a) * (3 + e * 13) - 1.5), Math.round(f.y + Math.sin(a) * (3 + e * 9) - 1.5 + 12 * k * k), 3, 3, i % 3 ? '#b4743a' : '#efe4c8'); } ctx.globalAlpha = 1; }
    else if (f.k === 'hit') {   /* 몬스터가 맞음: 흰 속 사각이 0.06초 번쩍 → 파편 6알이 퍼짐(예전 1px 5알보다 두 배 크게) */
      if (k < 0.3) { ctx.globalAlpha = 1 - k / 0.3; P.rect(Math.round(f.x - 2.5), Math.round(f.y - 2.5), 5, 5, '#fff'); }
      ctx.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) { const a = i * 1.047 + f.s; P.rect(Math.round(f.x + Math.cos(a) * (2 + e * 8) - 1), Math.round(f.y + Math.sin(a) * (2 + e * 6) - 1), 2, 2, i % 2 ? '#fff' : f.col); } ctx.globalAlpha = 1; }
    else if (f.k === 'guard') {   /* 방패돌이 피해를 줄임: 몬스터 몸 앞면(아군 쪽)에 붙은 꽉 찬 은빛 방패 호가 번쩍 → 흐려짐 + 쇠 불꽃 */
      const al = k < 0.25 ? 1 : 1 - (k - 0.25) / 0.75, cx = f.x + 3, r = 9 + k * 2; fxGlow(ctx, cx - r, f.y, 10, '#ffffff', 0.8 * al); ctx.globalAlpha = al; ctx.lineCap = 'round';
      for (const [w, c] of [[6, '#3a5a78'], [4.5, '#cfe8ff'], [1.6, '#ffffff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(cx, f.y, r, r * 1.2, 0, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke(); }
      ctx.lineCap = 'butt'; if (k < 0.45) for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.45, q = k / 0.45; P.rect(Math.round(cx + Math.cos(a) * (r + 2 + q * 9) - 1), Math.round(f.y + Math.sin(a) * (r + 2 + q * 9) - 1), 2, 2, i % 2 ? '#fff' : '#ffe9a0'); }
      ctx.globalAlpha = 1; }
    else if (f.k === 'die') {   /* 쓰러짐(M-17): 처음 0.25 흰 섬광 + 흰 연기 덩어리가 퍼지며 떠오름 + 돌 조각이 튀었다 떨어짐 */
      const n = f.n || 9; if (k < 0.25) fxGlow(ctx, f.x, f.y - 5 * b, (9 + 12 * k) * b, '#ffffff', (1 - k / 0.25) * 0.95);
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.5); for (let i = 0; i < n; i++) { const a = i * (6.283 / n) + f.s, r = (2 + e * 10) * b * (0.7 + rr(f.s + i) * 0.5), sz = Math.max(2, Math.round((6 - k * 4) * Math.min(1.5, b))); P.rect(Math.round(f.x + Math.cos(a) * r - sz / 2), Math.round(f.y - 5 * b - e * 6 * b + Math.sin(a) * r * 0.6 - sz / 2), sz, sz, i % 3 ? '#ffffff' : '#ddd6ca'); }
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.5); for (let i = 0; i < (f.c || 2); i++) { const sd = i % 2 ? 1 : -1, vx = sd * (4 + rr(f.s + i * 7) * 9) * b, vy = -(10 + rr(f.s + i * 5) * 10) * b, t = k * f.d; P.rect(Math.round(f.x + vx * t * 2.2), Math.round(f.y - 6 + vy * t * 2.2 + 80 * t * t), 3, 2, MDEB[i % MDEB.length]); }
      ctx.globalAlpha = 1; }
    else if (f.k === 'dfx') {   /* 그린 이펙트 시트 한 줄(n장, 검은 바탕 · 더하기 섞기) — 죽음 섬광 · 고리 · 반짝이 가루 */
      const im = P.img(f.im); if (!im || !im.width) return; const fw = im.width / f.n, fh = im.height, i = Math.min(f.n - 1, Math.floor(k * f.n)), w = f.w, h = w * fh / fw;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, i * fw, 0, fw, fh, f.x - w / 2, f.y - h / 2, w, h); ctx.restore();
    }
    else if (f.k === 'shard') {   /* 오너 12-15 죽음 연출: 몬스터의 마지막 그림을 n×n 조각으로 잘라 그 자리에서 바깥 · 위로 튀며 작아지고 투명해짐. 처음 0.12초는 조각이 하얗게 번쩍(타격감). 그림 = 몬스터 그림 그대로(임시 캔버스 안 씀) */
      const L = f.L, im = L.im; if (!im || !im.width) return; const n = f.n, cw = L.sw / n, ch = L.sh / n, sc = L.sc, w0 = cw / 2 * sc, h0 = ch / 2 * sc, T = k * f.d, rad = L.sw / 4 * sc || 1;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const r1 = rr(f.s * 13 + i * 7 + j * 31), r2 = rr(f.s * 7 + i * 17 + j * 3 + 0.5), r3 = rr(f.s + i * 5 + j * 11 + 0.25), st = (j / n) * 0.06 + r3 * 0.05, q = Math.max(0, Math.min(1, (T - st) / (f.d - st)));
        let lx = (-L.ax / 2 + (i + 0.5) * cw / 2) * sc; const ly = (-L.ay / 2 + (j + 0.5) * ch / 2) * sc; if (L.flip) lx = -lx;
        const e = 1 - (1 - q) * (1 - q), vx = (lx / rad) * 14 + (r1 - 0.5) * 16, vy = -10 - r2 * 22 + (ly / rad) * 4;
        const px = L.x + lx + vx * e, py = L.y + ly + vy * e - 10 * q * q, z = 1 - 0.55 * q, al = q < 0.15 ? 1 : Math.max(0, (1 - q) / 0.85);
        if (al <= 0.01) continue; const dw = w0 * z + 0.4, dh = h0 * z + 0.4;
        ctx.save(); ctx.globalAlpha = al; ctx.translate(px, py); if (L.flip) ctx.scale(-1, 1);
        ctx.drawImage(im, L.sx + i * cw, j * ch, cw, ch, -dw / 2, -dh / 2, dw, dh);
        const wf = 1 - T / 0.12; if (wf > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * Math.min(1, wf * 1.6); ctx.drawImage(im, L.sx + i * cw, j * ch, cw, ch, -dw / 2, -dh / 2, dw, dh); ctx.drawImage(im, L.sx + i * cw, j * ch, cw, ch, -dw / 2, -dh / 2, dw, dh); }
        ctx.restore(); }
    }
    else if (f.k === 'bdie') {   /* 보스 쓰러짐: 꽉 찬 흰 원이 반지름 50까지 퍼지며 흐려짐(0.5초) + 굵은 테 */
      const r = 6 + e * 50; ctx.globalAlpha = (1 - k) * 0.75; ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 12, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.k === 'gold') {   /* 보스 처치 뒤 아군 발밑 금빛 고리(굵은 실선, 퍼지며 흐려짐) */
      const r = 5 + e * 12; ctx.globalAlpha = 1 - k; ctx.lineWidth = 2.5; ctx.strokeStyle = '#f2c84b'; ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#fff6c8'; ctx.beginPath(); ctx.ellipse(f.x, f.y, r * 0.75, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  function famFx(ctx, f, k) {
    const [c0, c1] = FAMFX[f.f] || FAMFX.knight, t = f.g || 0, sz = 1.8 + t * 0.32;
    ctx.save(); ctx.lineCap = 'round';
    if (f.k === 'muzz') { const F = SFX[f.f === 'fire' ? 'firehit' : f.f === 'frost' ? 'ice' : f.f === 'storm' ? 'zap' : 'spark'], im = F && P.img(F.src); if (im && im.width) { const s = (0.26 + t * 0.05) * (1 - k * 0.3), fr = Math.min(F.n - 1, Math.floor(k * 3)); ctx.globalAlpha = 1 - k * 0.6; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, fr * F.w, 0, F.w, F.h, f.x - F.ax * s, f.y - F.ay * s, F.w * s, F.h * s); ctx.imageSmoothingEnabled = false; } }   /* night 2026-12-23: muzzle light = first frames of the drawn family hit sheet, small (was a code radial glow) */
    else if (f.k === 'proj') {   /* v6.60 B-107: 원거리 탄 = 그린 탄 그림(tools/proj_sheet5.py · GPT 모델 gpt-image-2) — 날아가는 방향으로 돌려 그림. 등급 · 별(t)이 높을수록 크고, 영웅 이상은 잔상 한 겹 · 전설 이상은 두 겹 */
      const PP = window.FX6P || {}, dx = f.x1 - f.x0, dy = f.y1 - f.y0, L = Math.hypot(dx, dy) || 1, an = Math.atan2(dy, dx), sc = 1 + t * 0.2;
      const pdraw = (im, F, x, y, w, h, al, gl) => { ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(im, -F.ax / F.w * w, -h / 2, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * (gl == null ? 0.5 : gl); ctx.drawImage(im, -F.ax / F.w * w, -h / 2, w, h); ctx.restore(); };
      ctx.imageSmoothingEnabled = true;
      if (f.f === 'storm') {   /* 번개 줄기: 쏜 쪽에서 맞는 쪽까지 늘려 그림 · 두 모양을 번갈아(깜빡임) */
        const F = PP[Math.floor(k * 10) % 2 ? 'storm2' : 'storm'], im = F && P.img(F.src);
        if (im && im.width) { const gr = Math.min(1, k / 0.3), lx = f.x0 + dx * gr, ly = f.y0 + dy * gr; pdraw(im, F, lx, ly, L * gr + 4, F.h / 2 * (0.42 + t * 0.12), (1 - k * 0.5) * 0.9, 0.15); }   /* 쏜 쪽에서 맞는 쪽으로 0.04초에 뻗어 나감 · 빛 겹침은 약하게(네온 티 줄임) */
      } else {
        const F = PP[f.f] || PP.fire, im = F && P.img(F.src);
        if (im && im.width) { const w = F.w / 2 * sc, h = F.h / 2 * sc;
          if (t >= 3) pdraw(im, F, f.x0 + dx * Math.max(0, k - 0.5), f.y0 + dy * Math.max(0, k - 0.5), w * 0.7, h * 0.7, 0.35, 0.2);
          if (t >= 2) pdraw(im, F, f.x0 + dx * Math.max(0, k - 0.27), f.y0 + dy * Math.max(0, k - 0.27), w * 0.85, h * 0.85, 0.55, 0.3);
          pdraw(im, F, f.x0 + dx * k, f.y0 + dy * k, w, h, 1); }
      }
      ctx.imageSmoothingEnabled = false;
    }
    else if (f.k === 'slash') {   /* 초승달 베기: 0.07초에 휘둘러 그려지고 0.09초에 흐려짐(M-16 ② 흰 초승달 + 계열 색 테) */
      const R = 13 + t * 3.4, sw = Math.min(1, k / 0.4), a0 = -1.9, a1 = a0 + 2.6 * sw, dir = f.fl ? -1 : 1, al = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5;
      for (const [w, c, rs, aa] of [[4.6 + t * 0.9, c1, 1, 0.9], [2 + t * 0.45, c0, 0.95, 1]].concat(t >= 2 ? [[2 + t * 0.3, c1, 1.28, 0.45]] : [])) {   /* 영웅 이상: 바깥에 잔상 초승달 한 겹 */ ctx.globalAlpha = al * aa; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10, px = f.x - dir * 2 + dir * Math.cos(a) * R * rs, py = f.y + Math.sin(a) * R * rs * 0.8; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
      fxGlow(ctx, f.x, f.y, R, c1, 0.4 * al);
    }
    else if (f.k === 'burst') {   /* 착탄 파편: 불 = 위로 오르는 불티 · 서리 = 얼음 조각 · 기계 = 튀는 불꽃 줄 · 번개 = 지지직 · 기사 = 금빛 불꽃 */
      const n = 8 + Math.floor(t * 2), e = 1 - (1 - k) * (1 - k);
      fxGlow(ctx, f.x, f.y, (9 + t * 2.4) * (0.6 + 0.4 * (1 - k)), c1, 0.9 * (1 - k) * (1 - k)); fxGlow(ctx, f.x, f.y, (4 + t * 0.9) * (1 - k), c0, 1 - k);
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(f.s + i) * 0.8, sp = (5 + rr(f.s + i * 7) * 6) * sz, x = f.x + Math.cos(a) * sp * e, y = f.y + Math.sin(a) * sp * e * 0.7 + (f.f === 'fire' ? -k * 10 : k * k * 7);
        ctx.globalAlpha = 1 - k; const c = i % 2 ? c0 : c1;
        if (f.f === 'frost' || f.f === 'mech' || f.f === 'storm') { const L2 = (f.f === 'mech' ? 2.4 : 1.8) * sz * (1 - k * 0.5); fxLine(ctx, x - Math.cos(a) * L2, y - Math.sin(a) * L2 * 0.7, x, y, c, f.f === 'frost' ? 1.8 : 1.3); }
        else { const s2 = (1.6 - k) * sz; ctx.fillStyle = c; ctx.fillRect(x - s2 / 2, y - s2 / 2, s2, s2); } }
    }
    else if (f.k === 'halo') { const e = 1 - (1 - k) * (1 - k), r = (12 + t * 3.5) * (0.35 + 0.65 * e), n = t >= 4 ? 8 : 6, rot = f.s * 0.37; ctx.globalAlpha = 1 - k;   /* 전설 이상 · 큰 한 방: 착탄 자리 빛살(신화는 8갈래) — 광역 고리와 헷갈리지 않게 고리 대신 살 */
      for (let i = 0; i < n; i++) { const a = rot + i / n * 6.283, L3 = r * (i % 2 ? 0.6 : 1); fxLine(ctx, f.x + Math.cos(a) * L3 * 0.25, f.y + Math.sin(a) * L3 * 0.25 * 0.7, f.x + Math.cos(a) * L3, f.y + Math.sin(a) * L3 * 0.7, c1, 2.2); fxLine(ctx, f.x + Math.cos(a) * L3 * 0.3, f.y + Math.sin(a) * L3 * 0.3 * 0.7, f.x + Math.cos(a) * L3 * 0.85, f.y + Math.sin(a) * L3 * 0.85 * 0.7, c0, 0.9); }
      fxGlow(ctx, f.x, f.y, r * 0.7, c0, 0.6 * (1 - k)); }
    ctx.restore();
  }
  // ───── 말풍선(유닛을 누르면 3초 뒤 사라짐 · 다른 곳을 누르면 바로 닫힘(오너 2026-12-26) · 누르고 있거나 들고 있으면 계속)
  const TIP_HOLD = 2.7, TIP_FADE = 0.3, TIP_WAIT = 0.12;
  /* v7.67 owner 2026-12-23 (8): when a boss-class monster is the last kill, the reward / result window waits until its death beat (white hold -> shockwave -> shards) has played: boss 1.5s, judge-wave big one 1.0s, otherwise the given rest */
  function bossBeat(rest) { let r = rest; for (const m of (G && G.gone) || []) { const a = S.ma[m.id]; if (a && a.die > S.t - 0.05 && (m.boss || m.mid)) r = Math.max(r, (((window.CH8 || {}).mon || {})[m.art] || {}).die ? (m.boss ? 1.8 : 1.2) : m.boss ? 1.5 : 1.0); } return r; }
  function drawTip() {
    const T = S.tip; if (!T || !G) return; if (S.ab) return;   /* 흡수 판이 떠 있는 동안은 능력치 창을 숨김(판이 같은 내용을 보여 줌) */ const u = G.unit(T.id), hold = S.drag && S.drag.id === T.id, age = S.t - T.t0; if (hold && !S.drag.moved && age < TIP_WAIT) return;   /* B-175 누른 채 0.12초 동안은 아직 안 그림 — 바로 끌면 창이 한 번 번쩍했다 사라지지 않게(탭 · 누르고 있기는 그대로 뜸) */ const TA = hold || age <= TIP_HOLD ? 1 : 1 - (age - TIP_HOLD) / TIP_FADE; if (!u || TA <= 0) { S.tip = null; return; }
    const s = G.phase === 'battle' && u.mhp ? { hp: Math.max(0, Math.round(u.hp)), atk: u.atk, as: Math.round(G.uAs(u)), rng: u.rng } : G.stats(u), name = D.unitName(u.fam, u.g, u.star, u.br);
    const p = hold && S.drag.moved ? { x: S.drag.x, y: S.drag.y + 6 } : uPos(u), w = Math.max(46, P.tw(name) + 18), h = 66; let x = Math.round(p.x + 10), y = Math.round(p.y - h - 6); if (x + w > W - 4) x = Math.round(p.x - w - 10); x = Math.max(4, x); y = Math.max(FY + 2, Math.min(y, H - h - 4)); if (UIG && S.sel && G.unit(S.sel)) y = Math.max(FY + 2, Math.min(y, H - detH(G.unit(S.sel)) - h - 6));   /* v7.67 owner 2026-12-23: the small tip never sits on the big unit panel - it stays above the panel's top edge */
    { const pk = easeB((age - (hold ? TIP_WAIT : 0)) / 0.12); if (pk !== 1) y += Math.round((1 - pk) * 6); }   /* 톡 튀어나옴 */ P.ctx.globalAlpha = TA; if (!P.nine('ig5_lcd', x - 4, y - 5, w + 8, h + 9, TA)) { P.rect(x, y, w, h, '#17131c'); P.frame(x, y, w, h, D.GCOL[u.g]); P.frame(x - 1, y - 1, w + 2, h + 2, C.line); } P.ctx.globalAlpha = TA;   /* night 2026-12-23 v7.66: the unit tip sits on the drawn LCD plate (was a code box: rect + two frames) - grade colour is on the divider line */
    P.icon(D.FAM[u.fam].sym, x + 3, y + 3, 0.5); P.text(name, x + 10, y + 2, u.g ? D.GCOL[u.g] : '#fff'); P.rect(x + 3, y + 13, w - 6, 1, D.GCOL[u.g]);   /* v7.67 owner: grade is readable by colour - name in the grade colour (common = white) */
    const rows = [['s_hp', s.hp, '#8fe07c'], ['s_atk', s.atk, '#f3ead6'], ['s_as', s.as, '#8fe07c'], ['s_rng', s.rng, '#f3ead6']];
    rows.forEach((r, i) => { P.iconC(r[0], x + 8, y + 19 + i * 9, 1, false); P.text(String(r[1]), x + 17, y + 15 + i * 9, r[2]); });   /* v7.67: number 2px further from its icon (WebKit: the attack-speed icon touched the first digit) */
    P.stars(x + (w - 23) / 2, y + 56, u.star, 3, 1); P.ctx.globalAlpha = 1;   /* v7.67: +2px between the last stat row and the stars (WebKit draws digits slightly taller - 2 overlaps) */
  }
  // ───── 엔진 사건 → 연출
  function cellRect(i) { return { x: 7 + (i % 3) * (CS + 2), y: BOT + TABH + 22 + ((i / 3) | 0) * (CS + 2), s: CS }; }
  function gradeOdds(g) { let rest = 100; const o = [0, 0, 0, 0, 0]; for (let k = 4; k >= 1; k--) { o[k] = G.odds(k); rest -= o[k]; } o[0] = rest; return o[g]; }
  /* new-tone sheet of a unit loaded? (also starts loading) - the summon light waits for it, up to 3 s on a slow phone */
  function artReady(ar) { const PX = ar && ar.indexOf('v8_') === 0 && window.PX8 && window.PX8[ar.slice(3)]; return !PX || !PX.front || !!P.img(PX.front.src); }
  function summonFx(u, cell, lk, up) {
    const g = Math.min(4, u.g + (up || 0)), col = D.GCOL[u.g], p = pos(u.pos.a, u.pos.l), c = typeof cell === 'string' ? dieRect(+cell.slice(1)) : cell != null && cell >= 0 ? cellRect(cell) : null, a = S.ua[u.id] || (S.ua[u.id] = {});
    const L = 0.45 + (g >= 4 ? 0.3 : 0);   /* B-073 착지 시각: 구슬이 0.45초에 닿고, 신화는 0.3초 뜸 뒤 하늘에서 기둥이 내리꽂히며 착지 */
    S.hide[u.id] = S.t + L; a.land = S.t + L; (S.lands || (S.lands = [])).push(S.t + L); S.lands = S.lands.filter(t => t > S.t - 1);
    if (c) { const x0 = lk ? W / 2 : c.x + c.s / 2, y0 = lk ? FY + 34 : c.y + c.s / 2; S.conf.push({ orb: 1, x0, y0, x1: p.x, y1: p.y - 6, t0: S.t, d: 0.45, col: lk && !g ? '#bff0a8' : col, r: 1.5 + g * 0.6 }); }   /* 행운이면 하늘의 클로버 문장에서 내려옴 */
    if (lk) { fx({ type: 'ring', x: p.x, y: p.y - 4, col: '#7ed06a', r: 18 + g * 5, d: 0.6, delay: L, on: u }); fx({ type: 'ring', x: p.x, y: p.y - 4, col: '#f2c84b', r: 10 + g * 4, d: 0.45, delay: L + 0.05, on: u }); (S.lkLand || (S.lkLand = [])).push({ x: p.x, y: p.y - 4, t0: S.t + L }); }
    /* B-073 등급 사다리(09_연출흐름서 M-03, 우리 등급으로 한 칸씩): 모두 = 흰 실루엣 → 색 → '착' + 발밑 먼지 / 희귀 + 등급색 고리 · 머리 위 등급 글자 / 영웅 + 짧은 빛기둥 · 별 섬광 · 전장 테 / 전설 + 충격파 고리 · 색종이 · 흔들림 / 신화 + 하늘에서 내리꽂히는 기둥(1.2초 남음) · 바닥 타원 충격파 · 전장 번쩍 */
    const gc = g >= 4 || up ? '#ffd98a' : col;   /* 신화 연출은 금빛(등급색 붉은 분홍은 경고처럼 읽힘 — 검토 2026-12-09 c3) */
    sfx('stepd', p.x, p.y + 1, { delay: L, sc: 1.1 + g * 0.2, on: u });   /* night 2026-12-23: landing dust = drawn sheet, on the landing frame */
    if (g >= 1) { fx({ type: 'ring', x: p.x, y: p.y - 2, col: gc, r: 10 + g * 4, d: 0.5, delay: L + 0.08, on: u }); if (g < 4) sfx(up || g >= 3 ? 'sbeam' : g === 2 ? 'sbeam_p' : 'sbeam_b', p.x, p.y + 1, { delay: L - 0.07, sc: 0.26 + g * 0.1, on: u, under: 1 }); S.glow = { col: gc, t0: S.t + L, d: 0.5 + g * 0.4 }; }   /* 희귀부터: 등급색 고리 · 짧은 빛기둥 · 전장 테 */
    /* 2026-12-28 오너: 새 빛기둥(pillar)은 전직할 때만 — 소환은 V8.12 그대로(일반 = 기둥 없음 · 희귀부터 등급색 기둥) */
    if (g === 2) sfx('gring', p.x, p.y + 1, { delay: L, sc: 0.8 });   /* 영웅: 바닥 충격파(희귀와 모양으로 갈림) */
    if (g >= 2) sfx('crit', p.x, p.y - 12, { delay: L + 0.02, sc: 0.8 + g * 0.12, on: u });   /* 영웅부터: 별 섬광 */
    if (g >= 3) { sfx(SFX.summon ? 'summon' : 'rise', p.x, p.y + 2, { delay: L - 0.2, sc: 0.8 + g * 0.15, on: u }); sfx('gring', p.x, p.y + 1, { delay: L, sc: g >= 4 ? 1.7 : 1.15 }); fx({ type: 'shake', d: g >= 4 ? 0.5 : 0.3, delay: L + 0.08 });   /* 전설부터: 소환 마법진 · 바닥 충격파 · 흔들림 · 색종이 */
      for (let i = 0; i < 20 + g * 12; i++) S.conf.push({ x: W / 2 + (rr(i * 3.1 + S.t) - 0.5) * 220, y: BOT - 4 - rr(i * 7.7) * 30, vx: (rr(i * 1.3) - 0.5) * 60, vy: -60 - rr(i * 2.9) * 90, col: ['#f2c84b', '#e2574f', '#62b0f0', '#7ed06a', '#b98af0', '#fff'][i % 6], t0: S.t + L + rr(i) * 0.3, d: 1.6 }); }
    if (g >= 4) { sfx('gring', p.x, p.y + 1, { delay: 0.42, sc: 0.5 }); sfx('sbeam', p.x, p.y + 1, { delay: L - 0.07, sc: 1, on: u, under: 1 }); fx({ type: 'flash', d: 0.12, delay: L }); }   /* 신화: 구슬이 닿은 자리에 금빛 표시가 맥박 치며 0.3초 뜸 → 하늘에서 기둥이 내리꽂힘 → 전장 번쩍 */
    S.toast = { s: (lk ? '행운! ' : up ? '잭팟! ' : '') + D.unitName(u.fam, u.g, u.star, u.br) + (up ? '' : ' (' + D.GRADES[u.g] + ')'), sub: lk ? (D.LUCK_RULE === 'push3' ? '행운 · 세 번째 칸' : '행운 적중 · 두 명') : up ? '같은 그림 3장 · Lv +1' : (gradeOdds(u.g) >= 99.95 ? (G.has('g1') || !tipOnce('g1tree') ? '' : '더 높은 등급은 성장 트리에서') : gradeOdds(u.g) < 0.005 ? '' : '확률 ' + gradeOdds(u.g).toFixed(u.g >= 3 ? 2 : 1) + '%'), g: up ? Math.max(u.g, 3) : u.g, t0: S.t + L - 0.1 };   /* v6.53 B-085: 한 등급만 나올 때 '확률 100.0%'(빈 정보) 대신 다음 등급이 열리는 곳 */   /* 행운으로 나온 유닛은 확률 대신 행운 표시 · 이름은 착지 때 */
    snd('orb'); S.sq.push({ n: ['summon', 'summon_1', 'summon_2', 'summon_3', 'summon_3'][g], at: S.t + L });   /* 소리도 착지에 */
  }
  // 새 판 연출: 9칸을 보여 준다(DA초) → 은박으로 덮는다(DB초) → 섞는다(DC초). 섞는 그림은 연출일 뿐이고 실제 자리는 규칙 엔진이 따로 정해 둔 것이라, 느리게 봐도 따라갈 수 없다.
  const DA = 0.85, DB = 0.2, DR = 0.13, DN = 5, DC = DR * DN;
  function startDeal() {
    const ord = k => { const i = D.FAMS.indexOf(k); return i >= 0 ? i : 10 + Object.keys(D.SPECIAL).indexOf(k); };
    const show = G.ticket.cells.map(c => c.sym).sort((a, b) => ord(a) - ord(b)), rounds = [];
    for (let r = 0; r < DN; r++) { const ix = show.map((x, i) => i); for (let i = ix.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [ix[i], ix[j]] = [ix[j], ix[i]]; } const to = show.map((x, i) => i); for (let i = 0; i + 1 < ix.length; i += 2) { to[ix[i]] = ix[i + 1]; to[ix[i + 1]] = ix[i]; } rounds.push(to); }
    S.deal = { t0: S.t, show, rounds, snd: -1 };
  }
  /* v6.83 B-182 카드판 현대식: 매끈한 둥근 카드 앞면 · 청록 금 문양 뒷면 · 얇은 판(시안 art_src/board_v2/mock_final.png 에서 자른 그림). ?board=old = 예전 양피지 · 돌 카드 */
  const B2 = !/[?&]board=old/.test(location.search), CARD_BACK = B2 ? 'm_card2' : 'm_card', cardFace = sym => B2 ? (sym === 'blank' ? 'm_card_miss2' : 'm_card_open2') : 'm_card_open';
  function drawFace(sym, r, col) { const fam = D.FAM[sym]; if (!P.pic(cardFace(sym), r.x - 1, r.y - 1, r.s + 2, r.s + 2)) { P.rect(r.x, r.y, r.s, r.s, col || C.paper); P.rect(r.x, r.y, r.s, 1, '#fff8e0'); } P.iconC(fam ? fam.sym : sym, r.x + r.s / 2, r.y + r.s / 2 - 3, 2, true); P.text(fam ? fam.name : D.SPECIAL[sym] ? D.SPECIAL[sym].name : '금화', r.x + r.s / 2, r.y + r.s - 10, '#5a4a2a', { a: 'c' }); }
  function drawCk(x, y, s) { if (P.pic(CARD_BACK, x - 1, y - 1, s + 2, s + 2)) return true; if (B2) return false;   /* v7.01 B-201 QA: 새 카드판은 뒷면 그림이 덜 불러와졌을 때 옛 은박 체크무늬(코드 그림)를 그리지 않음 — 느린 폰 · 불러오기 4초 넘김에서 '회색 체크 칸'으로 보였다(B-185와 같은 모양) */ const ck = P.checker(s); if (ck) { P.ctx.drawImage(ck, x, y, s, s); return; } const n = 8, bs = s / n; for (let k = 0; k < n * n; k++) { const bx = k % n, by = (k / n) | 0; P.rect(x + Math.round(bx * bs), y + Math.round(by * bs), Math.ceil(bs), Math.ceil(bs), (bx + by) % 2 ? C.silver : C.silver3); } P.rect(x, y + s - 2, s, 2, C.silver2); P.rect(x, y, s, 1, '#fff'); }   /* 은박 무늬: 그 크기 그림이 아직 안 만들어졌으면(화면 크기가 바뀐 첫 프레임) 칸으로 그린다 — 빈 그림을 drawImage 하면 그리기 고리가 멈춰 화면이 까매진다(2026-12-09 QA) */
  function drawCover(x, y, s) { x = Math.round(x); y = Math.round(y); if (B2) { drawCk(x, y, s); return; } P.rect(x - 1, y - 1, s + 2, s + 2, C.line); drawCk(x, y, s); P.text('?', x + s / 2, y + s / 2 - 8, '#6a6f86', { a: 'c', f: 'big' }); }
  function drawDeal() {
    const d = S.deal, t = S.t - d.t0, n = G.ticket.n;
    if (t >= DA + DB + DC) { S.deal = null; return false; }
    if (t < DA + DB) {   /* 보여 주기 → 위에서부터 은박이 덮임 */
      const k = t < DA ? 0 : (t - DA) / DB; if (k > 0 && d.snd < 0) { d.snd = 0; snd('card'); }
      for (let i = 0; i < n; i++) { const r = cellRect(i); if (B2) { const kk = Math.min(1, Math.max(0, k * 1.25 - (i % 3) * 0.05 - ((i / 3) | 0) * 0.03)), sx = Math.abs(Math.cos(kk * Math.PI)), mx = r.x + r.s / 2, my = r.y + r.s / 2, ctx = P.ctx, sc = kk === 0 && D.FAM[d.show[i]] && t < DA ? 1 + 0.07 * (Math.floor(t * 6) % 2) : 1; ctx.save(); ctx.translate(mx, my); ctx.scale(Math.max(0.04, sx) * sc, sc); ctx.translate(-mx, -my); if (kk < 0.5) drawFace(d.show[i], r); else drawCk(r.x, r.y, r.s); ctx.restore(); continue; }   /* 유닛 카드는 보여 주는 동안 톡톡 커졌다 돌아옴(크기 값만) */ P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, C.line); drawFace(d.show[i], r); if (D.FAM[d.show[i]] && t < DA) { const b = Math.floor(t * 6) % 2; P.frame(r.x, r.y, r.s, r.s, b ? '#f2c84b' : '#fff8e0'); }
        if (k > 0) { const hh = Math.round(r.s * Math.min(1, k * 1.2)); P.rect(r.x, r.y, r.s, hh, C.silver); P.rect(r.x, r.y + hh - 1, r.s, 1, '#fff'); } }
      return true; }
    const q = (t - DA - DB) / DR, ri = Math.min(DN - 1, Math.floor(q)), k = q - ri, e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), to = d.rounds[ri];
    if (d.snd < ri + 1) { d.snd = ri + 1; snd('card'); }
    const ord = to.map((x, i) => i).sort((a, b) => (to[a] === a ? -1 : 0) - (to[b] === b ? -1 : 0));
    for (const i of ord) { const a = cellRect(i), b = cellRect(to[i]), lift = to[i] === i ? 0 : Math.sin(k * Math.PI) * (i < to[i] ? -4 : 4), row = a.y === b.y; drawCover(a.x + (b.x - a.x) * e + (row ? 0 : lift), a.y + (b.y - a.y) * e + (row ? lift : 0), a.s); }
    return true;
  }
  function cellConv(i, k, v) { const K = S.cellK[i]; K.conv = true; K.core = k; K.v = v || K.v || 0; S.sq.push({ n: 'coin', at: S.t + 0.54 }); S.coreBlink = { k, t0: S.t + 0.56 }; const r = cellRect(i); S.cfly.push({ x0: r.x + r.s / 2, y0: r.y + r.s / 2 - 3, t0: S.t + 0.66, K, last: true }); }
  function goldFly(i, v, n, dl, lk) { const r = cellRect(i), K = { v }; for (let q = 0; q < n; q++) S.cfly.push({ lk, x0: r.x + r.s / 2 + (q - (n - 1) / 2) * 5, y0: r.y + r.s / 2 - 3, t0: S.t + 0.42 + (dl || 0) + q * (n > 3 ? 0.05 : 0.07), K, last: q === n - 1 }); }   /* 금화 칸: 금화 1개(금화 3) · 3개(금화 10)가 차례로 HUD 골드로 */
  function pump() {
    if (S.sq.length) { for (const q of S.sq) if (S.t >= q.at) q.r ? sndR(q.n, q.r) : snd(q.n); S.sq = S.sq.filter(q => S.t < q.at); }
    if (S.sumq.length) { for (const q of S.sumq) if (S.t >= q.at) { if (q.at0 == null) q.at0 = q.at; const u = G.unit(q.id); if (u && !artReady(artOf(u)) && S.t < q.at0 + 3) { q.at = S.t + 0.03; S.hide[q.id] = S.t + 0.5; } } else q.at0 = q.at; const go = S.sumq.filter(q => S.t >= q.at); S.sumq = S.sumq.filter(q => S.t < q.at); for (const q of go) { const u = G.unit(q.id); if (u) { summonFx(u, q.cell, q.lk, q.up); if (q.sub && S.toast) S.toast.sub = q.sub === 'two' ? '같은 그림 2장 · 금화 +' + ((S.roul && S.roul.gold) || 0) : q.sub === 'miss' ? '아깝다! 같은 그림 2장이 빗나감' : '카드 ' + ((S.roul && S.roul.picked && S.roul.picked.length) || 3) + '장 중 1장 당첨'; } }   /* B-151 알림 둘째 줄 = 이번 결과(검토 지적: 결과와 상관없는 문구 · 액수 없음) */ }   /* B-071 ④ 뜸 뒤에 소환 연출 */
    if (S.dly && S.dly.length) { const go = S.dly.filter(q => S.t >= q.at); S.dly = S.dly.filter(q => S.t < q.at); for (const q of go) q.fn(); }   /* v6.65 룰렛 뒤로 미룬 일 */
    if (G.ev.length) { markSeen(); S.dirty = true; if (CXU) for (const e of G.ev) CXU.ev(e); } if (CXU) { CXU.core(G); CXU.flush(); }
    { const ro = D.DRAW3 && G.ev.find(e => e.t === 'roulette'); if (ro) roulStart(ro); }
    const dz = !UIG ? 0 : G.ev.some(e => e.t === 'dice') ? ROLL_STOP[2] : G.ev.some(e => e.t === 'nudge' && e.v4) ? NUDGE_STOP : 0;
    let shotDl = 0;   /* B-240: ranged attack = hit marks wait for the shot to land */
    for (const e of G.ev) {
      if (e.t === 'open') { for (const j in S.cellK) { const K0 = S.cellK[j], a = S.t - S.cellA[j]; if (+j === e.i || !K0.hold || a < 0.19 || a >= 0.19 + K0.hold) continue; const rem = 0.19 + K0.hold - a; S.cellA[j] -= rem; S.sumq.forEach(q => { if (q.cell === +j) q.at -= rem; }); S.conf.forEach(c => { if (c.cell === +j && c.t0 > S.t) c.t0 -= rem; }); S.sq.forEach(q => { if (q.n === 'build' && q.at > S.t) q.at = Math.max(S.t, q.at - rem); }); }   /* B-071 ④ E6: 뜸 도중 다른 칸을 누르면 그 뜸은 바로 끝내고 앞면으로 */
        S.cellA[e.i] = S.t; const c = G.ticket.cells[e.i], conv = !!(c && c.was === 'blank'), bl = e.sym === 'blank' || conv;   /* B-071 ① 칸 뒤집기: 눌림 0.08 → 뒤집기 0.18 → 결과별 반응(09_연출흐름서 M-01) */
        S.cellK[e.i] = { bl, conv, gold: !bl && (e.as === 'gold' || e.as === 'gold5'), big: e.as === 'gold', rep: bl && Object.keys(S.cellK).some(j => S.cellK[j].bl) };
        { const LF = S.luckFx; if (LF && LF.hit && LF.i === e.i && LF.t0 === S.t && !bl) { S.cellK[e.i].lk = 1; S.cellK[e.i].hold = LK_HOLD; } }   /* B-072 행운 적중: 폭이 0인 순간 0.15초 더 멈추고 클로버 빛이 먼저 새어 나옴 */
        if (bl) S.sq.push({ n: 'thud', at: S.t + (conv ? 0.2 : 0.38) }); else S.sq.push({ n: D.FAM[e.as] ? 'build' : e.sym === 'gold' || e.sym === 'gold5' ? 'coin' : 'card', at: S.t + 0.19 + (S.cellK[e.i].hold || 0) });
        if (conv) cellConv(e.i, c.sym === 'gold5' ? 'noblank' : 'refund', 0);
        else if (bl && !G.ticket.done) S.blankHint = { t0: S.t + 0.58 }; }
      else if (e.t === 'ticket') { S.cellA = {}; S.cellK = {}; S.blankHint = null; startDeal(); }
      else if (e.t === 'unit') { { const u0 = G.unit(e.id), ar = u0 && artOf(u0), c0 = ar && AN.chars[ar], n0 = ar && NEW[ar]; if (c0) P.img(c0.idle.src); if (n0) P.img(n0.src); artReady(ar); }   /* 날아오는 동안 그림을 미리 불러 둠(착지 때 빈 그림 방지 · 아이폰) */
        const u = G.unit(e.id), K = u && e.cell != null && S.cellA[e.cell] === S.t ? S.cellK[e.cell] : null;
        if (u && K) {   /* B-071 ④ 방금 뒤집은 칸의 유닛: 등급별 뜸 → 앞면 → 칸 반응 → 그 뒤에 빛 구슬이 떠남(앞면보다 먼저 떠나지 않게) */
          const first = !K.unit; K.unit = 1; K.g = Math.max(K.g || 0, u.g); const h0 = K.hold || 0; K.hold = HOLD[Math.min(4, K.g)] + (K.lk ? LK_HOLD : 0); const dh = K.hold - h0;
          if (dh) S.sq.forEach(q => { if ((q.n === 'build' || q.n === 'luck_hit') && q.at > S.t) q.at += dh; });   /* 앞면 소리를 뜸만큼 늦춤 */
          const at = S.t + 0.3 + K.hold + (K.lk ? 0.4 : 0) + (first ? 0 : K.lk ? 0.15 : 0.1); S.hide[u.id] = at + 0.6; S.sumq.push({ id: u.id, cell: e.cell, at, lk: K.lk });
          if (K.lk && first) { const r = cellRect(e.cell); S.conf.push({ orb: 1, x0: r.x + r.s / 2, y0: r.y + r.s / 2, x1: W / 2, y1: FY + 34, t0: at - 0.34, d: 0.3, col: '#7ed06a', r: 2.2 }); S.luckSky = { x: W / 2, y: FY + 34, t0: at - 0.06 }; }   /* B-072 행운 적중 유닛: 칸 → 전장 하늘의 클로버 문장 → 두 명이 차례로 내려옴 */
          if (first) { const r = cellRect(e.cell), cx = r.x + r.s / 2, cy = r.y + r.s / 2, n = [5, 9, 14, 20, 24][K.g], col = D.GCOL[K.g];   /* 칸에서 터지는 색종이(등급이 높을수록 많고 멀리) */
            for (let q = 0; q < n; q++) { const ang = rr(q * 2.7 + e.cell) * 6.283, sp = 40 + rr(q * 4.1) * (40 + K.g * 25); S.conf.push({ x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 50, col: q % 3 ? col : '#fff', t0: S.t + 0.19 + K.hold, d: 0.7 + K.g * 0.15, cell: e.cell }); } } }
        else if (u) { S.sumq.push({ id: u.id, cell: e.cell, at: S.t, nc: 1, t0: S.t, g: u.g }); const same = S.sumq.filter(q => q.nc && q.t0 === S.t).sort((x, y) => x.g - y.g || x.id - y.id); same.forEach((q, i) => { q.at = S.t + i * 0.15; S.hide[q.id] = q.at + 0.45; }); } }   /* B-073 E4 한꺼번에 여럿(한 줄 · 폭탄 · 행운 등): 낮은 등급부터 0.15초 간격, 가장 높은 등급이 마지막 */
      else if (e.t === 'fuse') { const LF = S.luckFx, d = LF && LF.push && LF.hit && LF.t0 === S.t ? 0.19 + LK_HOLD + 0.12 : 0.22; S.sq.push({ n: 'tierup', at: S.t + d }); const u = G.unit(e.id); if (u) { const p = uPos(u); fx({ type: 'ring', x: p.x, y: p.y - 6, d: 0.5, col: '#f2c84b', r: 16, delay: d, on: u }); sfx('crit', p.x, p.y - 8, { sc: 1.4, delay: d, on: u }); sysToast('같은 그림 3칸! 전직', 'good', d); } }   /* v6.51 칸 앞면이 보인 뒤에(뒤집기 0.19초 · 행운 뜸) — 전엔 뒤집히기 전에 전장이 먼저 알려 줌(검토 20261210_2002 c1) */
      else if (e.t === 'corefire') S.coreBlink = { k: e.k, t0: rolling() ? Math.max(...S.dAnim.land) + 0.05 : S.t + 0.95 };   /* v7.56 작동한 코어 칸 반짝(주사위가 멈춘 뒤) */
      else if (e.t === 'dice' && UIG) { if (S.tcW && S.tcW.roll === G.wave) teachDone('roll'); diceStart(e); }
      else if (e.t === 'nudge' && UIG) { teachDone('nudge'); nudgeStart(e); }
      else if (e.t === 'upmax') { snd('coin'); sysToast('이미 가장 높은 등급 · 정수 +2', 'good'); }
      else if (e.t === 'line') { snd('pair'); sysToast(e.up ? '한 줄 당첨! 등급 +1' : '한 줄 당첨! 정수 +2', 'good'); S.glow = { col: '#f2c84b', t0: S.t, d: 1.2 }; }
      else if (e.t === 'luck') { const b = S.luckBtn || { x: W - 40, y: H - 40 }; S.luckFx = { i: e.i, hit: e.hit, t0: S.t, sym: e.sym, bx: b.x, by: b.y, push: e.push }; S.luckSet = null; S.luckPick = null; S.sq.push(e.hit ? { n: 'luck_hit', at: S.t + 0.02 } : { n: 'luck_miss', at: S.t + (e.push ? 0.36 : 0.42) }); }   /* B-072 소리: 적중 = 뜸 동안 오르다 앞면에서 '팡' · 빗나감 = 앞면 뒤 낮은 두 음 */
      else if (e.t === 'gain' && e.k === 'gold' && S.cellK[e.i] && S.cellK[e.i].bl) { if (!S.cellK[e.i].conv) { S.cellK[e.i].conv = true; S.blankHint = null; S.sq = S.sq.filter(q => q.n !== 'thud' || q.at > S.t + 0.25); S.sq.push({ n: 'thud', at: S.t + 0.2 }); cellConv(e.i, 'refund', e.v); } else S.cellK[e.i].v = e.v; hudHold('gold', e.v, S.t + 1.16); }   /* 꽝 → 금화(꽝 환불 · 꽝 없는 복권): 숫자는 금화가 HUD에 닿을 때 */
      else if (e.t === 'gain' && e.k === 'gold' && S.cellK[e.i] && S.cellK[e.i].gold) { const K = S.cellK[e.i], dl = K.hold || 0; goldFly(e.i, e.v, (K.big ? 3 : 1) * (K.lk ? 2 : 1), dl, K.lk); hudHold('gold', e.v, S.t + 0.92 + dl + (K.lk ? 0.1 : 0)); if (K.lk) S.hudLuck = { t0: S.t + 0.92 + dl, v: e.v }; }   /* 숫자는 HUD에 닿을 때 */
      else if (e.t === 'gain' && e.core && UIG) { hudHold(e.k, e.v, S.t + dz + 0.45); S.essUp = { g: G, k: e.core, v: e.v, n: G.ess, t0: S.t + dz }; }   /* v7.89 오너 2026-12-26: 다중의 거울 정수 +1 = 하단 판의 그 거울 칸에서 떠오름(drawEssUp) · 주사위가 멈춘 뒤 한 번 */
      else if (e.t === 'gain' && e.i < 0 && dz) { hudHold(e.k, e.v, S.t + dz); const c = cellRect(e.i), v = e.v, k = e.k; (S.dly || (S.dly = [])).push({ at: S.t + dz, fn: () => flo('+' + v, c.x + c.s / 2, c.y + 4, k === 'gold' ? '#f2c84b' : '#b98af0') }); }   /* 2026-12-24 g: coins / essence a roll earns show only when the last die has stopped */
      else if (e.t === 'gain') { const c = cellRect(e.i), f = () => flo('+' + e.v, c.x + (B2 ? Math.round(c.s * 0.3) : c.s / 2), c.y + (B2 ? Math.round(c.s * 0.55) : 4), e.k === 'gold' ? '#f2c84b' : '#b98af0'); if (roulNow()) { S.dly.push({ at: S.roul.end + 0.25, fn: f }); if (e.k === 'gold') { S.roul.gold = (S.roul.gold || 0) + e.v; const n = (S.roul.same || 0) >= 3 ? 9 : 5, dl = S.roul.end + 0.2 - S.t - 0.42; goldFly(e.i, e.v, n, dl); hudHold('gold', e.v, S.t + 0.92 + dl + n * 0.05); } } else f(); }   /* v6.66 같은 그림 코인 = 그린 금화 5개(같은 3 = 9개)가 HUD로 · 숫자는 닿을 때 */
      else if (e.t === 'lvup') { if (e.lunch && roulNow()) (S.lvHold || (S.lvHold = {}))[e.id] = { v: e.v, at: S.roul.end + 0.44 };   /* B-151 도시락: 부대 칸 레벨 숫자는 도시락이 닿는 순간에 오름 */ const f = () => { const u = G.unit(e.id); if (u) { const p = uPos(u); if (D.DRAW3 && window.FX6B) (S.lvb || (S.lvb = [])).push({ id: u.id, v: Math.min(3, e.v), t0: S.t }); else flo('Lv +' + e.v, p.x, p.y - 26, '#7ed06a', !!e.lunch); } }; if (roulNow()) S.dly.push({ at: S.roul.end + (e.lunch ? 0.62 : 0.9), fn: f }); else f(); }
      else if (e.t === 'roulette') roulFix();
      else if (e.t === 'again') { const c = cellRect(e.i); flo(e.more ? '한 장 더!' : '최대 4장', c.x + c.s / 2, c.y + 4, '#7ed06a'); }
      else if (e.t === 'absorb') { snd('merge'); const u = G.unit(e.id); if (u) { const p = uPos(u); fx({ type: 'ring', x: p.x, y: p.y - 6, d: 0.4, col: '#7ed06a', r: 12, on: u }); flo(e.choice === 'conv' ? '레벨로!' : e.k, p.x, p.y - 26, '#7ed06a'); (S.ua[u.id] || (S.ua[u.id] = {})).born = S.t; } }
      else if (e.t === 'promo' && PRO) proUp(G.unit(e.id));   /* 2026-12-28 아이템 54: 별 오름 빛기둥(proUp) */
      else if (e.t === 'promo') { snd('tierup'); const u = G.unit(e.id); if (u) { const p = uPos(u); sfx('sbeam', p.x, p.y + 1, { sc: 0.5, on: u, under: 1 }); fx({ type: 'ring', x: p.x, y: p.y - 6, d: 0.6, col: '#fff', r: 18, on: u }); S.toast = { s: D.unitName(u.fam, u.g, u.star, u.br) + ' ' + '★'.repeat(u.star), sub: u.star + '성 전직', g: u.g, t0: S.t }; } }
      else if (e.t === 'battle') { if (!D.waveKind(G.wave).boss) snd('wave'); if (D.waveKind(G.wave).boss && UIG) { snd('boss'); S.bw = { t0: S.t }; S.hstop = Math.max(S.hstop || 0, S.t + BW_HOLD); } else if (D.waveKind(G.wave).boss) { snd('boss'); sysToast(D.bossName(G.stage, G.wave) + ' 등장', 'warn'); } { const n9 = battleItems(); if (n9) { S.ipAllT = S.t; S.ipAllN = n9 - 1; } } for (const u of G.units) (S.ua[u.id] || (S.ua[u.id] = {})).turn = S.t + rr(u.id) * 0.15; S.sel = null; S.absorb = null; }
      else if (e.t === 'atk') { shotDl = 0; const u = G.unit(e.u), m = G.mons.find(x => x.id === e.m); if (!u || !m) continue; const ua = S.ua[u.id] || (S.ua[u.id] = {}); ua.atk = S.t; ua.atkG = G.t; snd({ sword: 'shot_blade', knight: 'strike', fire: 'shot_flame', frost: 'shot_sharp', mech: 'shot_bullet', storm: 'shot_electric' }[u.fam], 110); const p = uPos(u), mp = mpos(m);
        const gs = 0.85 + u.g * 0.13 + (u.star - 1) * 0.12, fl = mp.x < p.x;   /* 등급 · 별이 높을수록 타격 이펙트가 커짐 */
        const ft = u.g + (u.star - 1) * 0.5, fs = e.m * 7 + u.id * 13 + Math.floor(S.t * 10), lite = S.speed >= 4, hd = u.rng >= 100 ? 0.17 : 0.08;   /* v6.35 B-107 계열 고유 타격(M-16): ft = 등급 + 별 단계 → 크기 · 알 수 · 빛 */
        /* 2026-12-17 오너 '이펙트가 캐릭터 뒤쪽에서 겹쳐 날아감 · 탄은 총구 끝 · 타격은 행동 후': 새 그림(v8)은 키가 커서 옛 자리(발 위 8)가 배 · 다리 쪽이었음.
           그린 공격 모션(ATK8)이 있으면 이 순간이 그림의 맞는 장 → 탄은 그 장의 무기 끝(tip)에서 바로, 근접 타격은 지연 없이. 모션이 없는 v8 유닛은 머리 위(키 85%)에서 */
        const art8 = artOf(u), v8 = art8.indexOf('v8_') === 0, A8 = atk8Of(art8), MA8 = S.ma[m.id], my = window.CH8 && window.CH8.mon && window.CH8.mon[m.art] && MA8 && MA8.hy != null ? (mp.y + MA8.hy) / 2 : mp.y - 7;   /* 맞는 자리 = 새 몬스터 그림은 몸 가운데(발 ~ 머리 중간) */
        let ox = p.x, oy = p.y - (v8 ? (ua.h ? ua.h * 0.85 : 22) : 8), d0 = 0.04, d1 = 0.06, d2 = 0.17, dm = 0.06;
        const ufl = A8 ? uFace(ua, p.x, u.tx != null ? pos(u.tx, u.ty).x : mp.x, (u.tx != null ? pos(u.tx, u.ty).y : mp.y) - p.y) : false, TP = A8 ? tipOf(art8.slice(3), A8, A8.hit) : null;   /* 2026-12-21: 바라보는 쪽 · 무기 끝을 그리는 쪽과 같은 규칙으로 */
        if (A8) { d0 = 0; d1 = 0.01; d2 = 0.14; dm = 0; if (TP) { const sc = D.UNIT_SCALE, aX = A8.ax != null ? A8.ax : window.ATK8.ax, aY = A8.ay != null ? A8.ay : window.ATK8.ay; ox = p.x + (ufl ? -1 : 1) * (TP[0] - aX) / 2 * sc; oy = p.y + (TP[1] - aY) / 2 * sc; } }
        if (A8 && A8.tm) { dnSee(u, ua, p); shotDl = fx9Atk(u, ua, p, mp, my, A8, ufl, e.big, m); continue; }
        if (u.rng >= 100 || (A8 && TP && (A8.tip || u.rng >= 100))) { const pd = u.fam === 'storm' ? 0.13 : Math.max(0.05, Math.min(0.13, Math.hypot(mp.x - ox, my - oy) / 700)), ph = u.fam === 'storm' ? 0.04 : pd;   /* night 2026-12-23 B-240: shot time follows distance (close targets do not wait 0.13s), lightning reaches the target in 0.04s */ if (!lite && !(A8 && A8.nomuzz)) fx({ type: 'fam', k: 'muzz', f: u.fam, x: ox, y: oy, d: 0.12, g: ft, delay: d0, on: u }); fx({ type: 'fam', k: 'proj', f: u.fam, x0: ox, y0: oy, x1: mp.x, y1: my + 1, d: pd, g: ft, s: fs, delay: d1, on: m }); shotDl = d1 + ph; sfx(HITFX[u.fam] || 'spark', mp.x, my, { delay: d1 + ph, sc: gs, flip: fl, on: m }); }
        else { sfx(HITFX[u.fam] || 'slash', mp.x, my, { delay: dm, sc: gs, flip: fl, on: m }); }   /* 2026-12-10 코드로 그린 베기 · 착탄 원 대신 그린 타격 그림(오너: '원형 도형을 잘라 만든 느낌') */
        if (false) fx({ type: 'fam', k: 'halo', f: u.fam, x: mp.x, y: mp.y - 7, d: 0.3, g: ft + (e.big ? 1 : 0), s: fs, delay: hd, on: m });   /* 전설 이상 · 큰 한 방: 착탄 자리에 계열 색 고리 한 겹 더 */
        if (u.g >= 2 || u.star >= 3) sfx('crit', mp.x, mp.y - 7, { delay: shotDl, sc: 0.55 + u.g * 0.08, a: 0.7, on: m });   /* 영웅 등급 이상 · 3성은 매 타격에 빛 고리가 한 겹 더 */
        if (e.big) { sfx('crit', mp.x, mp.y - 7, { delay: shotDl, sc: 1 + u.g * 0.1, on: m }); sfx('hitbig', mp.x, my, { delay: shotDl, sc: 1.1 + u.g * 0.08, on: m }); sfx('gring', mp.x, mp.y + 1, { delay: shotDl, sc: 0.42 + u.g * 0.04 });   /* night 2026-12-23: big hit = 3+ parts (flash star + radial streaks + debris + ground ring), starts on the contact frame */ hitStop(0.06); S.shake = Math.max(S.shake || 0, S.t + 0.1); } }
      else if (TRU && e.t[0] === 't' && TRU.ev(e)) { }   /* 스테이지 고유 규칙(js/terrui5.js) */
      else if (PLU && e.t[0] === 'p' && PLU.ev(e)) { }   /* 2026-12-26 배치 아이템(js/placeui5.js) */
      else if (e.t === 'spawn') { const m = G.mons.find(x => x.id === e.m); if (m) { const A = S.ma[m.id] = {} /* v8.05: 번호는 웨이브마다 1부터 다시 → 앞 웨이브의 '맞은 시각'이 남아 2번째 웨이브부터 굴에서 걸어 나오지 않던 것 */, mp = mpos(m), rq = m.role === 'rush' && MSKN && MSK.word(m, 'dash', 0.55), b = m.boss ? 2.2 : D.MON[m.k].hp >= 80 ? 1.4 : 1; A.born = S.t; const K9 = ((window.CH8 || {}).mon || {})[m.art]; if (EMG && !(K9 && K9.rise)) { A.em = 0; A.born = null; } if (K9 && K9.rise) { A.w9 = S.t; S.shake = Math.max(S.shake || 0, S.t + 0.3); } if (MSKN) { if (!(K9 && K9.rise) && !EMG) sfx('b8_dust', mp.x, mp.y + 2, { sc: 0.8 * b, on: m }); } else { sfx('puff', mp.x - 4, mp.y + 2, { sc: b * 1.35, on: m }); sfx('puff', mp.x + 7, mp.y + 1, { sc: b * 0.95, delay: 0.14, on: m }); } if (m.boss && !(K9 && K9.rise) && !EMG) { sfx('smoke', mp.x, mp.y + 2, { sc: 1.5, delay: 0.05, on: m }); S.shake = Math.max(S.shake || 0, S.t + 0.15); } if (S.speed < 4) snd('mon_spawn', 260); } }   /* v6.60 B-107: 코드로 그린 흙먼지 고리(monFx spawn · 안 보였음) 대신 그린 먼지 구름(puff) · 보스는 그린 연기(smoke)까지 / v6.40 B-107 ③ 몬스터 등장(M-27 ①): 흙먼지 + 흰 실루엣으로 작게 솟아 색이 차오름(그리기 쪽 born) */
      else if (e.t === 'kbw') { const m = G.mons.find(x => x.id === e.m); if (m) { const mp = mpos(m); if (!MSKN) { sfx('spark', mp.x, mp.y - 34, { sc: 1.8, on: m }); sfx('spark', mp.x, mp.y - 36, { sc: 1.5, delay: 0.22, on: m }); } sfx(MSKN ? 'b8_dust' : 'puff', mp.x + 8, mp.y + 2, { sc: 1.3, on: m }); if (S.speed < 4) snd('mon_throw', 200); } }   /* v6.61 B-134 넉백 예고(M-29 ①): 머리 위 그린 섬광 두 번 + 발밑 그린 먼지 */
      else if (e.t === 'kb') { const m = G.mons.find(x => x.id === e.m); if (m) { const mp = mpos(m), us = (e.us || []).map(id => G.unit(id)).filter(Boolean); if (S.speed < 4) snd('thud', 120);
          if (MSKN) MSK.onKb(m, us); else { const t = us[0] ? uPos(us[0]) : mp; sfx('blunt', (mp.x + t.x) / 2, (mp.y + t.y) / 2 - 10, { sc: 2.8, on: us[0] || m }); } S.shake = Math.max(S.shake || 0, S.t + 0.18); hitStop(0.08);
          us.forEach((u, i) => { const p = uPos(u), q = pos(u.x - D.KB.dist, u.y), dl = i * 0.04; for (let k = 0; k < 4; k++) { const f = k / 3; sfx(MSKN ? 'b8_dust' : 'puff', p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f + 2, { sc: 1.1 - f * 0.3, delay: dl + f * D.KB.slide, on: u }); }
            for (let k = 0; k < 3; k++) sfx('spark', q.x, q.y - 30, { sc: 1.3, delay: dl + D.KB.slide + k * D.KB.stag / 3, on: u }); (S.ua[u.id] || (S.ua[u.id] = {})).kb = S.t; }); } }   /* v6.61 B-134 밀치기(M-29 ②③④): 둘 사이 그린 둔기 타격 2.8배 · 흔들림 · 멈춤 → 밀린 유닛이 지나는 길에 그린 먼지 4번(흙 자국) → 멈춘 자리 머리 위 섬광 세 번(경직) */
      else if (e.t === 'laim') { const A = S.ma[e.m] || (S.ma[e.m] = {}); A.aimG = G.t; A.aimD = e.d || 0.6; }   /* 2026-12-17 궁수 · 외눈 조준 시작 → 공격 그림 aim 장까지 들고 붙잡음 */
      else if (e.t === 'matk') { const m = G.mons.find(x => x.id === e.m); if (m) { const MA = S.ma[m.id] || (S.ma[m.id] = {}); MA.atk = S.t; MA.atkG = G.t; const ht = PLU && PLU.hit(e.u), u = ht ? ht.p : G.unit(e.u); if (u) { const p = ht || uPos(u), mp = mpos(m), rg = m.rng >= 100, b = m.boss ? 2 : m.k === 'brute' ? 1.4 : 1;
          const K8 = window.CH8 && window.CH8.mon && window.CH8.mon[m.art] && window.CH8.mon[m.art].atk, hd = K8 ? (K8.aim != null ? Math.max(0, K8.hit - K8.aim - 1) / (K8.n || 8) * monTime(m, K8).T : 0) : null;   /* 2026-12-17 그린 공격 8장: 이 순간이 때리는 장(조준 몬스터는 aim 다음 장부터 hit 까지) → 할퀴기 · 돌은 지연 없이 */
          if (hd != null && hd > 0) (S.ua[u.id] || (S.ua[u.id] = {})).rockT = S.t + hd;
          const uy = ht ? ht.my : artOf(u).indexOf('v8_') === 0 ? p.y - Math.max(8, ((S.ua[u.id] || {}).h || 16) * 0.5) : p.y - 7;   /* 맞는 자리 = 새 그림(v8)은 몸 가운데(키 절반) — 옛 '발 위 7'은 다리 쪽이었음 */   /* v6.40 B-107 ③ 몬스터 공격(M-27 ②): 투석 = 도토리 돌이 포물선으로 날아가 착탄 · 근접 = 붉은 할퀴기(큰 몬스터 · 보스는 크게 + 발밑 먼지) */
          const N9 = ((window.CH8 || {}).mon || {})[m.art]; if (N9 && N9.hit9 && !rg) { const big = m.boss || N9.big9; sfx(N9.hit9, p.x, big ? p.y + 2 : uy + 9, { delay: hd || 0, sc: N9.hs || 1, flip: big ? false : mp.x < p.x, on: u }); if (big) { S.shake = Math.max(S.shake || 0, S.t + (m.boss ? 0.13 : 0.08)); hitStop(0.05); } }   /* night 2026-12-24: every boss has its own drawn impact, starts on the contact frame */
          else if (N9 && N9.shot9 && rg) { const r0 = hd || 0, MT = tipOf(m.art, K8, K8.hit, true), mfl = p.x < mp.x + 2, rx = MT ? mp.x + (mfl ? -1 : 1) * (MT[0] - K8.ax) / 2 * D.UNIT_SCALE : mp.x - 4, ry = MT ? mp.y + (MT[1] - K8.ay) / 2 * D.UNIT_SCALE : mp.y - 14, dd = Math.max(0.12, Math.min(0.3, Math.hypot(p.x - rx, uy - ry) / 420)); fx({ type: 'mon', k: 'shot9', im: N9.shot9, x0: rx, y0: ry, x1: p.x, y1: uy, d: dd, delay: r0, on: u }); sfx(N9.hs9 || 'b8_hit_forest', p.x, uy + 9, { delay: r0 + dd, sc: 1, on: u }); (S.ua[u.id] || (S.ua[u.id] = {})).rockT = S.t + r0 + dd; if (S.speed < 4) snd('mon_throw', 200); }
          else if (rg) { const r0 = hd != null ? hd : 0.1, MT = K8 ? tipOf(m.art, K8, K8.hit, true) : null, mfl = (u ? p.x : mp.x) < mp.x + 2, rx = MT ? mp.x + (mfl ? -1 : 1) * (MT[0] - K8.ax) / 2 * D.UNIT_SCALE : mp.x - 4, ry = MT ? mp.y + (MT[1] - K8.ay) / 2 * D.UNIT_SCALE : mp.y - 10;   /* 2026-12-21 몬스터 탄도 그 몬스터 공격 그림의 무기 끝(손 · 활 · 눈)에서 — 예전엔 발 위 10 고정 */ fx({ type: 'mon', k: 'rock', x0: rx, y0: ry, x1: p.x, y1: uy, d: 0.34, delay: r0, on: u }); sfx('thump7', p.x, uy, { delay: r0 + 0.34, sc: 1, on: u }); (S.ua[u.id] || (S.ua[u.id] = {})).rockT = S.t + r0 + 0.34; if (S.speed < 4) snd('mon_throw', 200); }
          else { const dl = hd != null ? hd : m.boss && !MON[m.art || D.MON[m.k].art] ? 0.17 : 0.12;   /* v6.41 B-115 그림 없는 보스: 예고(0.17초) 뒤 내려찍는 순간에 맞음 */ sfx('claw', p.x, uy - 1, { delay: dl, sc: 0.8 + b * 0.25, flip: mp.x < p.x, on: u }); if (b > 1) { sfx('stepd', mp.x, mp.y + 1, { delay: dl, sc: m.boss ? 1.9 : 1.4, on: m }); if (m.boss) sfx('gring', p.x, p.y + 1, { delay: dl, sc: 0.6 }); } }
          if (!(N9 && (N9.hit9 || N9.shot9))) sfx('blunt', p.x, uy, { delay: rg ? (hd != null ? hd : 0.1) + 0.34 : hd != null ? hd : 0.14, sc: m.boss ? 1.3 : 0.8, on: u }); if (m.boss) { S.shake = Math.max(S.shake || 0, S.t + 0.12); hitStop(0.05); } } } }
      else if (e.t === 'dmg') { const m = G.mons.find(x => x.id === e.m); if (!m) continue; const mp = mpos(m), dl = e.tag === 'burn' || e.tag === 'thorn' ? 0 : shotDl; if (e.heat) { if (!EMG || !(S.ma[m.id] && S.ma[m.id].em < 1)) sfx('firehit', mp.x, mp.y - 6, { sc: 0.45, on: m }); continue; }   /* v8.05 뜨거운 폭풍: 1초마다 전원이 하얗게 번쩍이고 숫자가 뜨던 것 · 굴 안 몬스터가 드러나던 것 → 작은 불씨만 */ { const A1 = S.ma[m.id] || (S.ma[m.id] = {}); A1.hurt0 = S.t + dl; if (A1.push == null || A1.hurt0 - A1.push >= MV.pushGap) A1.push = A1.hurt0; A1.hurt = S.t + dl + 0.1; A1.ddl = dl; } if (e.tag && e.tag !== 'main' && (S.sfx || []).length < 22) sfx(e.tag === 'burn' ? 'firehit' : e.tag === 'bolt' ? 'zap' : 'spark', mp.x, mp.y - 6, { delay: dl, sc: 0.45, on: m });   /* night 2026-12-23: tagged damage (burn / chain / thorn) = small drawn sheet; a direct hit already has its family hit sheet */ if (m.arm > 0 && e.tag !== 'burn') { const A0 = S.ma[m.id]; if (!(A0.gT > S.t)) { A0.gT = S.t + 0.35; sfx('guard7', mp.x, mp.y - 6, { delay: dl, sc: 1, on: m }); } }   /* v6.40 B-107 ③ 맞음 파편 · 방패돌 막음(M-27 ③④) */ const cr = e.cr && MSKN && MSK.crit('m' + m.id, mp.x, mp.y - 16, e.v, 1, dl); if (cr) { sfx('b8_crit_u', mp.x, mp.y + 2, { delay: dl, sc: m.boss ? 0.9 : 0.7, on: m }); (S.sq || (S.sq = [])).push({ n: 'crit_u', at: S.t + dl }); (S.dly || (S.dly = [])).push({ at: S.t + dl, fn: () => hitStop(0.04) }); }   /* 2026-12-25 우리 유닛 치명타: 금색 글자 + 닿는 장에 터짐(합산 숫자에는 다시 안 더함) */ if (e.tag !== 'mine') { const A = S.ma[m.id]; if (cr) A.dnext = Math.max(A.dnext || 0, S.t + dl + 0.55); else A.dsum = (A.dsum || 0) + e.v; if (!(A.dnext > S.t) && A.dsum >= 4) { const bigN = A.dsum >= m.mhp * 0.3 && A.dsum >= 20; flo(String(A.dsum), mp.x + (rr(S.t * 9 + e.v) * 8 - 4), mp.y - 16, bigN ? '#ffe04a' : e.tag === 'burn' ? '#ef9a3c' : e.tag === 'bolt' ? '#ffe04a' : e.tag === 'aoe' ? '#ffb070' : '#fff', bigN, dl); A.dsum = 0; A.dnext = S.t + 0.3; } } }   /* 피해 숫자: 몬스터마다 0.3초에 한 번 합쳐서 */
      else if (e.t === 'mdie') { const m = G.mons.find(x => x.id === e.m) || (G.gone || []).find(x => x.id === e.m); if (m) { const mp = mpos(m); const A9 = S.ma[m.id] || (S.ma[m.id] = {}), dl9 = A9.hurt0 > S.t ? A9.ddl || 0 : 0; const D9 = ((window.CH8 || {}).mon || {})[m.art], X = D9 && D9.die ? (m.boss ? 0.5 : 0.36) : 0; A9.dieT = S.t + dl9; A9.die = S.t + dl9 + X + (m.boss ? 0.35 : m.mid ? 0.2 : 0.1); if (MSKN) MSK.onKill(m, A9); if (X && P.img(D9.die.src)) { const A = D9.die, L = A9.last; A9.last = { im: P.img(A.src), sx: (A.n - 1) * A.w, sw: A.w, sh: A.h, x: L ? L.x : mp.x, y: L ? L.y : mp.y, ax: A.ax, ay: A.ay, flip: L ? L.flip : false, sc: D.UNIT_SCALE * (m.boss && UIG ? D.BOSS_SC : 1) * (D9.sc || 1) }; } { const bg = m.boss ? 2.2 : D.MON[m.k].hp >= 80 ? 1.4 : 1; if (A9.last) { const L9 = A9.last, cy = L9.y - L9.sh / 4 * L9.sc, z = m.boss ? 2.4 : m.mid ? 1.8 : bg > 1 ? 1.3 : 1; fx({ type: 'mon', k: 'shard', L: L9, n: m.boss ? 12 : m.mid ? 10 : bg > 1 ? 9 : 8, s: m.id, d: m.boss ? 1.1 : m.mid ? 0.85 : 0.65, delay: dl9 + X + (m.boss ? 0.3 : m.mid ? 0.17 : 0.06), on: m }); fx({ type: 'mon', k: 'dfx', im: 'img/fx6/death_flash.png', n: 6, x: L9.x, y: cy, w: 30 * z, d: 0.22, delay: dl9 + X + (m.boss ? 0.25 : m.mid ? 0.13 : 0.02), on: m }); fx({ type: 'mon', k: 'dfx', im: 'img/fx6/death_ring.png', n: 8, x: L9.x, y: L9.y - 1, w: (X && m.boss ? 30 : 46) * z, d: 0.5, delay: dl9 + X + (m.boss ? 0.3 : m.mid ? 0.17 : 0.05), on: m }); fx({ type: 'mon', k: 'dfx', im: 'img/fx6/death_dust.png', n: 8, x: L9.x, y: cy - 4 * z, w: 34 * z, d: 0.8, delay: dl9 + X + (m.boss ? 0.35 : m.mid ? 0.2 : 0.08), on: m }); if (m.boss) fx({ type: 'mon', k: 'dfx', im: 'img/fx6/death_ring.png', n: 8, x: L9.x, y: L9.y - 1, w: (X ? 46 : 80) * z, d: 0.7, delay: X + 0.55, on: m }); }   /* 오너 12-15 두 번째 지적: 픽셀로 사라지기만 하면 안 됨 → 영상처럼 흰 섬광 · 무지갯빛 충격 고리 · 몽환 반짝이 가루가 위로(그린 시트 · 더하기 섞기) */ if (m.boss || m.mid) { const bd = dl9 + X + (m.boss ? 0.3 : 0.17); if (X || m.mid) sfx('b8_die', mp.x, mp.y + 2, { delay: bd, sc: m.boss ? 1.25 : 0.85, on: m }); sfx('gring', mp.x, mp.y + 1, { delay: bd, sc: m.boss ? 1.5 : 1.05, on: m, under: 1 }); if (m.boss) { sfx('gring', mp.x, mp.y + 1, { delay: bd + 0.14, sc: 2.4, on: m, under: 1 }); if (!X) fx({ type: 'flash', d: 0.12, delay: bd }); } }   /* v7.67 owner 2026-12-23 (8) boss class (boss + judge-wave big ones): white hold with a shake -> drawn ground shockwave ellipse(s) spreading from the feet -> pixel shards. Normal monsters keep the short version */ if (m.boss) sfx('puff', mp.x, mp.y + 2, { sc: 0.7 + bg * 0.3, on: m }); else if (m.mid) { hitStop(0.07); S.shake = Math.max(S.shake || 0, S.t + 0.16); } else if (dl9) { S.dly = S.dly || []; S.dly.push({ at: S.t + dl9, fn: () => hitStop(0.035) }); } else hitStop(0.035);   /* 오너 12-15(영상): 죽을 때 = 흰 번쩍(0.1초) + 짧은 멈춤 → 몬스터 그림 자체가 픽셀 조각으로 쪼개져 위로 흩어지며 투명해짐(조각 = 그 몬스터의 색 그대로 · 돌이면 돌가루) */ if (m.boss && !X) { sfx('fire', mp.x, mp.y - 10, { sc: 1.5, on: m }); sfx('smoke', mp.x, mp.y + 2, { sc: 1.2, delay: 0.3, on: m }); }   /* night 2026-12-24: smoke would cover the drawn collapse */   /* v6.40 B-107 ③ 쓰러짐(M-17 · M-27 ⑤): 흰 섬광 + 흰 연기 덩어리 + 돌 조각 · 보스 = 흰 원형 섬광 + 아군 발밑 금빛 고리 */
            if (m.boss) { G.units.filter(u => !u.dead).forEach((u, i) => { const p = uPos(u); sfx('gring', p.x, p.y + 1, { delay: 0.15 + i * 0.03, sc: 0.32 });   /* night 2026-12-23: drawn ground ring under each ally after a boss kill (was code ellipse strokes) */ }); } if (dl9 > 0.02) { S.dly = S.dly || []; S.dly.push({ at: S.t + dl9, fn: () => snd('mon_die', 90) }); } else snd(m.boss ? 'boss_die' : 'mon_die', m.boss ? 0 : 90); } /* v6.40 쓰러짐 연기는 흰 연기(monFx die)만 — 예전 연보라 poof 그림은 독 구름처럼 보여 뺌(검토 지적) */ if (m.boss) { hitStop(0.18); S.shake = Math.max(S.shake || 0, S.t + 0.45); } } }
      else if (e.t === 'udmg') { const u = G.unit(e.u); if (u) { const A = S.ua[u.id] || (S.ua[u.id] = {}), dl = A.rockT > S.t ? A.rockT - S.t : 0; A.hurt = S.t + dl + 0.07; if (S.speed < 4) snd('hurt', 190); const p = uPos(u); sfx('hurt', p.x + (rr(e.v + u.id * 7) * 6 - 3), artOf(u).indexOf('v8_') === 0 ? p.y - Math.max(8, (A.h || 16) * 0.5) : p.y - 6, { delay: dl, sc: 0.9, on: u }); if (e.cr && MSKN) { const mb = G.mons.find(x => x.id === e.m), bb = !!(mb && (mb.boss || mb.mid)); if (MSK.crit('u' + u.id, p.x, p.y - Math.max(18, (A.h || 30) * 0.7), e.v, 0, dl, bb)) { sfx('b8_crit_m', p.x, p.y + 2, { delay: dl, sc: bb ? 1.05 : 0.75, on: u }); (S.sq || (S.sq = [])).push({ n: 'crit_m', at: S.t + dl }); if (bb) { S.shake = Math.max(S.shake || 0, S.t + dl + 0.12); hitStop(0.05); } } } } }   /* 2026-12-25 오너: 몬스터 · 보스 치명타가 눈에 보이게 — 붉은 글자 + 닿는 장에 터짐, 맞은 유닛 바로 위 층 */
      else if (e.t === 'udie') { const u = G.unit(e.u); if (u) { snd('unit_die'); const p = uPos(u); sfx('poof7', p.x, p.y - 10, { sc: 1.15, on: u }); (S.ua[u.id] || (S.ua[u.id] = {})).dieT = S.t; } }
      else if (e.t === 'bphase') { const m = G.mons.find(x => x.id === e.m); if (MSKN && m && (S.ma[m.id] || {}).w9 != null) continue; S.bsk = { id: e.m, s: D.BSK.roar, ic: 'roar', t0: S.t }; if (m && MSKN) MSK.word(m, 'roar', 0.15); if (m && ((window.CH8 || {}).mon || {})[m.art] && window.CH8.mon[m.art].cast) { const rp = mpos(m), a9 = S.ma[m.id] || {}; sfx('b8_roar', rp.x, a9.hy != null ? (rp.y + a9.hy) / 2 : rp.y - 24, { delay: 0.18, sc: 1.15, on: m, under: 1 }); }   /* night 2026-12-24: the roar bursts from the body on the open-mouth frame */ else if (m) { const rp = mpos(m); sfx('rune_r', rp.x, rp.y + 2, { sc: 1.1 * (UIG ? D.BOSS_SC : 1) }); }   /* v6.57 땅울림: 발밑 그린 마법진 · v7.50 B-231 ③ 금빛(버프로 읽힘) → 붉은 경고 판 */ S.shake = Math.max(S.shake || 0, S.t + 0.12); snd('boss'); if (m) { const mp = mpos(m); for (let i = 0; i <= e.i; i++) sfx('gring', mp.x, mp.y + 1, { sc: 1.1 + i * 0.25, delay: i * 0.15 }); } }   /* v6.34 보스 체력 단계 예고(M-25): 멈춤은 sim이 함 · 단계 2는 고리 한 겹 더 */
      else if (AIDU && e.t.slice(0, 3) === 'aid') AIDU.ev(e); else if (PARU && e.t === 'parry') PARU.ev(e); else if (MSKN && e.t === 'btele') MSK.onTele(e); else if (MSKN && e.t === 'bcast') MSK.onCast(e); else if (MSKN && e.t === 'bhit') MSK.onHit(e); else if (MSKN && e.t === 'brev') MSK.onRev(e);   /* 2026-12-24 h boss skills (js/msk10.js) */
      else if (e.t === 'bskill') { const m = G.mons.find(x => x.id === e.m); S.bsk = { id: e.m, s: D.BSK[e.k] || D.BSK.slam, ic: D.BSK[e.k] ? e.k : 'slam', t0: S.t };   /* v6.57 B-115 재지적: 행동 설명('졸개 소환!' · '격노! 공속 +40%') 대신 기술 고유 이름(D.BSK) + 문장 그림 */ if (m) { const mp = mpos(m), N9 = ((window.CH8 || {}).mon || {})[m.art]; (S.ma[m.id] || (S.ma[m.id] = {})).sk9 = S.t; if (MSKN) MSK.onSkill(m, D.BSK[e.k] ? e.k : 'slam'); if (N9 && N9.hit9 && e.k === 'slam') { sfx(N9.hit9, mp.x, mp.y + 4, { sc: (N9.hs || 1) * 1.35, on: m }); for (const u of G.units) if (!u.dead && Math.hypot(u.x - m.x, (u.y - m.y) * D.LAT) <= 170) { const q = uPos(u); sfx('b8_bash', q.x, q.y + 2, { delay: 0.04, sc: 1, on: u }); } } else if (N9 && N9.cast) sfx('b8_roar', mp.x, mp.y - 24, { sc: e.k === 'rage' ? 1.3 : 0.9, on: m, under: 1 }); else sfx('poof7', mp.x, mp.y - 12, { sc: 1.6, on: m }); if (e.k === 'summon') { const n = e.n || 2; for (let i = 0; i < n; i++) { const cp = pos(D.FIELD - 4, i % 2 ? 0.55 : -0.55), dl = D.GRUNT_OUT + i * D.GRUNT_GAP; sfx('smoke', cp.x, cp.y + 3, { delay: dl - 0.2, sc: 0.75, at: cp.y }); sfx('rune', cp.x, cp.y + 1, { delay: Math.max(0, dl - 0.35), sc: 0.55 }); } }   /* v6.57 졸개는 뒤 동굴에서 나옴: 나오기 직전 동굴 입구에 그린 연기 · 마법진(fx6 smoke · rune) — 졸개 자체의 등장은 보통 몬스터처럼(M-27 ①) */ if (e.k !== 'summon') { S.shake = Math.max(S.shake || 0, S.t + 0.18); hitStop(0.06); if (!(N9 && N9.n9)) sfx('blunt', mp.x, mp.y - 10, { sc: 1.8, on: m }); }   if (N9 && N9.n9) { /* own drawn effects above */ } else if (e.k === 'rage') { sfx('fire', mp.x, mp.y - 6, { sc: 0.9, on: m }); sfx('fire', mp.x - 10, mp.y - 2, { sc: 0.6, delay: 0.12, on: m }); sfx('fire', mp.x + 10, mp.y - 2, { sc: 0.6, delay: 0.2, flip: true, on: m }); } else if (e.k === 'slam') { sfx('boom', mp.x - 14, mp.y + 2, { sc: 1.1, delay: 0.05, on: m }); sfx('smoke', mp.x - 6, mp.y + 6, { sc: 0.9, delay: 0.1, on: m }); }   /* v6.57 검토 지적(이름만 있고 몸 쪽 결과 없음): 격노 = 몸에서 그린 불꽃 세 번 · 대지 파쇄 = 앞쪽 폭발 + 연기(fx6 · fx 그린 시트) */ } snd(e.k === 'summon' ? 'card' : 'boss'); }
      else if (e.t === 't2') { const m = e.m != null && G.mons.find(x => x.id === e.m), u = e.u != null && G.unit(e.u), b = m || u, p = m ? mpos(m) : u ? uPos(u) : null, h = m && m.boss ? 1.4 : 1;   /* 2026-12-25 트리 규칙이 터진 순간(js/tree5.js) — 맞는 몸 바로 위 층 */
        if (!p && e.k !== 'last') { /* 맞은 몸이 이미 치워짐 = 그림 없음 */ } else if (e.k === 'boom' || e.k === 'boom2') { sfx('firehit', p.x, p.y - 8, { sc: (e.k === 'boom2' ? 1.7 : 1.15) * h, on: b }); sfx('gring', p.x, p.y + 1, { sc: e.k === 'boom2' ? 0.9 : 0.6, on: b }); } else if (e.k === 'ice') sfx('ice', p.x, p.y - 8, { sc: 1.1 * h, on: b }); else if (e.k === 'shot') sfx('spark', p.x, p.y - 8, { sc: 1, delay: 0.08, on: b }); else if (e.k === 'wall' || e.k === 'med') sfx('guard7', p.x, p.y - 8, { sc: e.k === 'med' ? 1.1 : 0.9, on: b });
        else if (e.k === 'last') { S.shake = S.t + 0.25; snd('tierup'); for (const x of G.units) { const q2 = uPos(x); sfx('sbeam', q2.x, q2.y + 1, { sc: 1, on: x }); } } }
      else if (e.t === 'arc') { const a = G.mons.find(x => x.id === e.a), b = G.mons.find(x => x.id === e.b); if (a && b) { const pa = mpos(a), pb = mpos(b); fx({ type: 'arc', x0: pa.x, y0: pa.y, x1: pb.x, y1: pb.y, d: 0.24, on: b }); } }
      else if (e.t === 'esc') { { const m = G.mons.find(x => x.id === e.m); if (m) S.lastEsc = mpos(m); } if (e.loss === 0) { snd('thud'); if (S.lastEsc) sfx('guard7', S.lastEsc.x, S.lastEsc.y - 12, { sc: 1.8, at: S.lastEsc.y }); }   /* night 2026-12-23 M-54 F: blocked by the shield item = no shake, no red flash, a drawn shield arc at the gate */ else { snd('boom'); S.shake = S.t + 0.3; S.glow = { col: '#e2574f', t0: S.t, d: 0.6 }; if (S.lastEsc) { sfx('breach', S.lastEsc.x, S.lastEsc.y - 18, { sc: 1, at: S.lastEsc.y }); sfx('gring', S.lastEsc.x, S.lastEsc.y + 1, { sc: 0.9 }); } }   /* night 2026-12-23 B-236: gate breach = drawn burst + ground ring where the monster got through */ if (e.loss === 1 && UIG) { const Q = S.lifeQ || (S.lifeQ = []), lastA = Q.length ? Q[Q.length - 1].at : -9, back = Q.filter(q => S.t < q.at).length, t0 = Math.max(S.t + 0.06, lastA + (back >= 3 ? 0.12 : 0.22)); Q.push({ x: S.lastEsc ? S.lastEsc.x : FX + 6, y: S.lastEsc ? S.lastEsc.y - 18 : FY + 60, t0, at: t0 + 0.3 }); S.lifeN = (S.lifeN || 0) + 1; }   /* night 2026-12-23 M-54 A/B: one heart per lost life flies from the breach spot to the HUD heart cell (real time, queued 0.22s apart so each one is seen at x4) */ if (e.loss >= 99) S.endLoss = G; else if (e.loss > 0 && tipOnce('esc', 1)) sysToast('성문이 뚫리면 목숨 −1', 'warn', 0, 'esc'); }   /* the rule is told once per account; after that the motion is the signal (owner: no status text) */
      else if (e.t === 'quake' || e.t === 'boom') { const p = pos(e.x, e.y || 0); sfx('gring', p.x, p.y + 1, { sc: 0.85 }); if (e.t === 'boom') { sfx('fire', p.x, p.y - 6, { sc: 1, at: p.y }); sfx('smoke', p.x, p.y + 2, { sc: 0.8, delay: 0.25, a: 0.9, at: p.y }); } S.shake = S.t + 0.18; hitStop(0.05); }
      else if (e.t === 'meteor' || e.t === 'bliz' || e.t === 'stop') { if (e.t !== 'stop') sysToast(e.t === 'meteor' ? '메테오!' : '눈보라!', 'info'); else for (const m of G.mons) if (!m.dead) { const q = mpos(m); sfx('nova', q.x, q.y + 2, { sc: m.boss ? 0.95 : 0.55, on: m, under: 1 }); }   /* 멈춤은 글자 없이 적마다 얼음으로 */ S.glow = { col: e.t === 'meteor' ? '#ef9a3c' : '#7fd6f2', t0: S.t, d: 0.5 }; if (e.t === 'bliz') { const ms = G.mons.filter(m => !m.dead); if (ms.length) { const c = pos(ms.reduce((a, m) => a + m.x, 0) / ms.length, ms.reduce((a, m) => a + m.y, 0) / ms.length); sfx('nova', c.x, c.y, { sc: 1, at: c.y }); } } else if (e.t === 'meteor') { const ms = G.mons.filter(m => !m.dead); if (ms.length) { const c = mpos(ms[0]); sfx('boom', c.x, c.y - 2, { sc: 1.3, on: ms[0] }); ms.slice(0, 6).forEach((m, j) => { const q = mpos(m); sfx('fire', q.x, q.y - 6, { sc: 0.9, delay: j * 0.06, on: m }); sfx('smoke', q.x, q.y + 2, { sc: 0.7, delay: 0.3 + j * 0.06, a: 0.85, on: m }); }); fx({ type: 'flash', d: 0.15 }); } S.shake = S.t + 0.25; hitStop(0.08); } }
      else if (e.t === 'strike') { const m = G.mons.find(x => x.id === e.m); if (m) { const mp = mpos(m); fx({ type: 'flash', d: 0.1, delay: 0.1 }); sfx('bolt', mp.x, mp.y + 2, { sc: 1.1, on: m }); hitStop(0.07); S.shake = Math.max(S.shake || 0, S.t + 0.12); } }
      else if (e.t === 'heal' || e.t === 'revive') { const u = G.unit(e.u); if (u) { const p = uPos(u); flo(e.t === 'heal' ? '+' : '부활!', p.x, p.y - 22, '#7ed06a'); } }
      else if (e.t === 'skill') { const u = G.unit(e.u); if (u) { const p = uPos(u); snd('tierup', 300); flo(e.name, p.x, p.y - 24, D.FAM[u.fam].col); sfx('gring', p.x, p.y + 1, { sc: 0.5, a: 0.9 }); sfx('rune', p.x, p.y + 1, { sc: 0.9 + u.g * 0.12 }); (S.ua[u.id] || (S.ua[u.id] = {})).born = S.t; } }
      else if (e.t === 'core') { S.coreNew = { g: G, k: e.k }; snd('card'); sysToast('코어: ' + D.CORE[e.k].name, 'good'); }
      else if (e.t === 'item') { teachDone('shop'); const i0 = S.buyI; if (i0 != null && S.shopY) ufx('i5_g' + D.ITEM[e.k].r, S.shopY[i0][0], S.shopY[i0][1], 0.75); S.buyI = null; (S.lvP || (S.lvP = {}))[e.k] = S.t; if (IHUD[e.k]) ufx('i5_a_etc', IHUD[e.k], 26, 0.55, 0.18); else if (IGRP[e.k]) itemOn([e.k], 0.15); }   /* 산 칸에서 등급 빛 → 받는 유닛에게 한 겹(글 알림 없음) */
      else if (e.t === 'freeze') freezeOn(e); else if (e.t === 'thaw') freezeOff();
      else if (e.t === 'iproc' && e.hud) { (S.ipk || (S.ipk = {}))[e.k] = S.t; ufx('i5_a_etc', IHUD[e.k] || 28, 26, 0.55, 0.25); }
      else if (e.t === 'iproc') { const od = S.ipAllT === S.t ? ++S.ipAllN : (S.ipAllT = S.t, S.ipAllN = 0), dl = od * (e.all ? 0.35 : 0.2);   /* 같은 순간 둘 이상(단검 + 올가미가 같은 적에게 등)이면 0.2초씩 늦추고 이름표 줄을 띄움 */ (S.ipk || (S.ipk = {}))[e.k] = S.t + dl; const seen = G.ipSeen || (G.ipSeen = {}), first = !seen[e.k]; seen[e.k] = 1; S.ip = S.ip || [];   /* E4: 전투 시작에 여러 개가 켜지면 0.35초 간격으로 차례로 */   /* v6.53 B-106 · M-13: 아이템 발동 = 아이템 줄 칸이 솟아 밝아짐 + 작용한 유닛/적 머리 위에 그 아이템 그림이 튀어 오름 · 판에서 처음이면 이름표 */
        const tg = e.us ? e.us.map(u => ({ u })) : e.all ? G.alive().slice(0, 8).map(u => ({ u: u.id })) : [{ u: e.u, m: e.m }]; const fxk = IPFX[e.k];
        tg.forEach((t, i) => { if (!e.us) S.ip.push({ k: e.k, u: t.u, m: t.m, t0: S.t + dl + i * 0.05 }); const uu = t.u != null ? G.unit(t.u) : null, mm = t.m != null ? G.mons.find(x => x.id === t.m) : null, qq = uu ? uPos(uu) : mm ? mpos(mm) : null; if (qq && fxk && !e.brk) sfx(fxk[0], qq.x, qq.y + fxk[1], { sc: fxk[2], delay: dl + i * 0.05, on: uu || mm }); });   /* 아이템마다 다른 그린 이펙트(img/fx · img/fx6 시트) */
        const t0 = tg[0], tu = t0.u != null ? G.unit(t0.u) : null, tm = t0.m != null ? G.mons.find(x => x.id === t0.m) : null, q = tu ? uPos(tu) : tm ? mpos(tm) : null;
        if (q && e.k === 'bandage') flo('+', q.x, q.y - 22, '#7ed06a'); }   /* 2026-12-28 오너 '글자 금지': 첫 발동 이름표를 뺌 — 칸 빛 · 그림 튐 · 이펙트로만 */
      else if (e.t === 'wavewin') { if (!META.tut) { META.tut = 1; } snd('win'); META.orig += G.reward.orig; if (T5) T5.onWave(META, G); if (G.mode && MU) MU.waveWin(G, G.reward.wave); else { reachSet(G.stage, G.diff, G.reward.wave); if (MD) MD.onWave(META, G, G.reward.wave); } save(); { const g0 = G, bb = bossBeat(G.reward.fail ? 0.25 : 0.40); S.holdW = { g: G, w: G.reward.wave, until: S.t + bb + 0.1 }; S.dly = S.dly || []; S.dly.push({ at: S.t + bb, fn: () => { if (G === g0 && S.screen === 'run' && G.phase === 'prep' && G.reward && !S.modal) S.modal = { type: 'reward', t0: S.t }; } }); } }   /* v7.57 M-58: the field stays visible 0.4s after the last kill, then the window opens */
      else if (e.t === 'end') { const R = G.result; R.unlock = []; if (MU) { if (G.mode) MU.end(G, e.win); else MU.campEnd(G, e.win); }
        if (e.win && !G.mode) { (META.won = META.won || {})[D.STAGES[G.stage].id] = 1; const id = D.STAGES[G.stage].id, was = progOf(G.stage);
          if (was <= G.diff) { const capWas = D.mastCap(clears()), mdWas = MD ? Object.keys(MD.OPEN).filter(q => MD.isOpen(META, q)) : []; META.prog[id] = G.diff + 1; 
            if (G.diff < 2) R.unlock.push(D.DIFF[G.diff + 1].name + ' 난이도(' + D.DIFF[G.diff + 1].waves + '웨이브)');
            if (G.diff === 1 && G.stage + 1 < D.STAGES.length && G.stage + 1 > (META.legacy || 0)) R.unlock.push('새 스테이지: ' + D.STAGES[G.stage + 1].name);
            const nn = D.TREE.filter(n => n.cond === G.stage * 3 + G.diff).length; if (nn) R.unlock.push('성장 트리 새 칸 ' + nn + '개');
            if (META.nodes.mast && D.mastCap(clears()) > capWas) R.unlock.push('계열 숙련 한도 Lv' + D.mastCap(clears())); if (MU) for (const q of MU.ids) if (!mdWas.includes(q) && MD.isOpen(META, q)) R.unlock.push('새 도전: ' + MU.NM[q]); } }
        if (G.reward && G.phase === 'win') { META.orig += G.reward.orig; if (!G.mode) reachSet(G.stage, G.diff, G.reward.wave); } if (T5) T5.onEnd(META, G); if (EXU) EXU.end(G, e.win); save();
        if (!e.win && UIG) { const gp = S.lastEsc || { x: W / 2, y: BOT - 20 }; S.endBeat = { t0: S.t, x: gp.x, y: gp.y }; S.hstop = S.t + 0.45; S.shake = S.t + 0.5; snd('boom'); sfx('boom', gp.x, gp.y - 6, { sc: 2.4, at: gp.y }); sfx('smoke', gp.x, gp.y - 4, { sc: 2, delay: 0.18, at: gp.y }); sfx('death_dust', gp.x - 14, gp.y, { sc: 1.6, delay: 0.1, at: gp.y }); sfx('death_dust', gp.x + 14, gp.y, { sc: 1.6, delay: 0.16, at: gp.y });
          S.dly = S.dly || []; S.dly.push({ at: S.t + 1.8, fn: () => { snd('lose'); S.modal = { type: 'result', t0: S.t }; S.banner = null; S.toasts = []; } }); }   /* v7.55 오너 12-22 '결과 창이 너무 빨리 뜸' → 끝나는 박자 1.8초 */
        else { const hq = e.win ? bossBeat(0.45) : S.lifeQ && S.lifeQ.length ? Math.max(0, S.lifeQ[S.lifeQ.length - 1].at + 0.9 - S.t) : 0, open = () => { snd(e.win ? 'win' : 'lose'); S.modal = { type: 'result', t0: S.t }; S.banner = null; S.toasts = []; }; if (hq > 0) { S.dly = S.dly || []; S.dly.push({ at: S.t + hq, fn: open }); } else open(); } }   /* night 2026-12-23 M-54 D: the last heart lands and breaks before the result window covers it */   /* B-230: drop toasts on result (escape lines covered DEFEAT title + HUD) */   /* QA 2026-12-09: 결과 창이 뜨면 '뚫렸다' 띠가 결과 창 위 · 단추 아래로 비치던 것 지움 */
    }
    G.ev.length = 0;
  }
  // ───── 위쪽 띠(재화 · 목숨 · 인원)
  /* B-074 HUD 숫자(09_연출흐름서 M-04): 화면에 보이는 숫자만 굴린다(G 값은 바로 바뀜). 날아오는 금화 몫은 닿는 순간부터 굴림 */
  const HK = UIG ? { gold: [12, 46], lives: [63, 35], ess: [103, 44], orig: [103, 44] } : { gold: [4, 56], lives: [62, 30], ess: [136, 30], orig: [168, 30] }, HTIP = { gold: UIG ? '골드 · 굴리기에 써요' : '골드 · 긁기와 새 판에 써요', lives: UIG ? '목숨 · 놓친 적 하나마다 −1(심판 · 보스는 바로 패배)' : '목숨 · 성문을 빠져나간 적 하나마다 하나 줄어요', unit: UIG ? '유닛 수 / 한도 · 넘으면 굴리기가 막혀요(흡수로 줄이기)' : '유닛 수 / 한도 · 넘으면 긁기가 막혀요', wave: '웨이브 · 지금 / 전체', judge: '다음 심판 · 보스까지 남은 웨이브', ess: '정수 · 상점에서 아이템을 사요', orig: '기원석 · 판 밖 성장 트리에 써요' };
  const hudVal = k => k === 'gold' ? G.gold : k === 'lives' ? G.lives : k === 'ess' ? G.ess : G.orig;
  const facN = () => { if (!G || !G.factions) return 0; const F = G.factions(); let n = 0; for (const k in D.FACTION) if (F[k].n) n++; return n; };
  function hudHold(k, v, at) { if (v > 0) (S.hudHold || (S.hudHold = [])).push({ k, v, at }); }
  function hudSeg(h, k, d, t0) { const a = Math.abs(d), big = d > 0 && (k === 'gold' ? d >= 20 : k !== 'lives' && d >= 4), dur = k === 'lives' ? 0.2 : d < 0 ? Math.min(0.5, 0.3 + a / 100) : Math.min(big ? 1 : 0.8, 0.4 + a / 60); h.segs.push({ d, t0, dur, big }); (S.hudFx || (S.hudFx = [])).push({ k, d, t0, dur, big }); }
  function hudStep() {
    const H = S.hud || (S.hud = {});
    for (const k in HK) { const val = hudVal(k); let h = H[k]; if (!h || h.g !== G) { H[k] = { g: G, base: val, segs: [] }; continue; }   /* 새 판 · 이어 하기는 굴리지 않음 */
      let d = val - h.segs.reduce((a, q) => a + q.d, h.base);
      if (S.hudHold) for (const q of S.hudHold) if (q.k === k && !q.used) { q.used = 1; d -= q.v; hudSeg(h, k, q.v, Math.max(S.t, q.at)); }   /* 같은 순간의 긁기 값(−)과 금화(+)를 나눔: −는 바로, +는 금화가 닿을 때 */
      if (d < 0 && k === 'lives' && S.lifeQ) for (const q of S.lifeQ) { if (d >= 0) break; if (q.seg) continue; q.seg = 1; d += 1; hudSeg(h, k, -1, Math.max(S.t, q.at)); }   /* M-54: the shown number follows the flying heart */
      if (d) hudSeg(h, k, d, S.t);
      h.segs = h.segs.filter(q => { if (S.t >= q.t0 + q.dur) { h.base += q.d; return false; } return true; }); }
    if (S.hudHold) S.hudHold = S.hudHold.filter(q => !q.used && S.t < q.at + 1.5);
    if (S.hudFx) S.hudFx = S.hudFx.filter(f => S.t < f.t0 + f.dur + 1.2);
  }
  const hudShown = k => { const h = S.hud && S.hud[k]; if (!h || h.g !== G) return hudVal(k); let v = h.base; for (const q of h.segs) { const a = (S.t - q.t0) / q.dur; if (a > 0) v += Math.round(q.d * Math.min(1, a)); } return v; };
  // ───── 위쪽 띠(재화 · 목숨 · 인원)
  function drawTop() {
    if (UIG) return drawTopG();
    hudStep(); const ctx = P.ctx;
    P.panel(1, 1, W - 2, TOP - 2, '#3b3142', '#8a6a2e'); P.rect(3, TOP - 4, W - 6, 1, '#241d2b');
    const cell = (k, x, w, icon, s, col, strong) => {
      let sc = 1, flash = 0, sx = 0, fr = strong ? '#8a6a22' : null, tint = col || C.tx;
      for (const f of (S.hudFx || [])) { if (f.k !== k) continue; const u = S.t - f.t0; if (u < 0) continue; const e = u - f.dur;
        if (u < 0.14) { sc = Math.max(sc, 1 + (f.big ? 0.4 : 0.15) * (1 - u / 0.14)); flash = Math.max(flash, 1 - u / 0.14); }   /* 닿는 순간 튐(큰 얻음은 '팡') */
        if (e >= 0 && e < 0.12) sc = Math.max(sc, 1 + 0.08 * Math.sin(e / 0.12 * Math.PI));   /* 다 굴러간 뒤 한 번 더 */
        if (u < f.dur) tint = f.d > 0 ? (k === 'lives' ? '#a8f090' : '#fff3c4') : '#ff9a90';
        if (f.big && u < f.dur + 0.4) fr = (u * 8 | 0) % 2 ? '#f2c84b' : '#fff3c4';
        if (k === 'lives' && f.d < 0 && u < 0.6) { fr = '#e2574f'; if (u > 0.28) sx = Math.round(Math.sin(u * 60) * 1.5 * (0.6 - u) / 0.32 * 1.4); } }
      if (S.hudNo && (S.hudNo.k || 'gold') === k && S.t - S.hudNo.t0 < 0.35) { const u = S.t - S.hudNo.t0; fr = (u * 12 | 0) % 2 ? '#7a2a2a' : '#e2574f'; sx = Math.round(Math.sin(u * 70) * 2); tint = C.r; }   /* 모자람: 골드 칸이 빨갛게 깜빡 */
      if (k === 'unit' && S.lands) for (const t of S.lands) { const v = S.t - t; if (v >= 0 && v < 0.22) { const ov = landed().length > G.cap; sc = Math.max(sc, 1 + (ov ? 0.4 : 0.2) * (1 - v / 0.22)); flash = Math.max(flash, 1 - v / 0.22); if (ov) fr = (v * 14 | 0) % 2 ? '#e2574f' : '#ffd0c8'; } }   /* B-092 ① 유닛이 착지하는 순간 유닛 수 칸이 튐(한도를 넘기면 빨갛게 크게) */
      for (const f of S.cfly) { const v = S.t - f.t0 - 0.5; if (k === 'gold' && v >= 0 && v < 0.12) sc = Math.max(sc, 1 + 0.15 * (1 - v / 0.12)); }   /* 금화 하나 닿을 때마다 튐 */
      const crisis = k === 'lives' && G.lives === 1 && G.phase !== 'over';
      P.inset(x + sx, 3, w, 14, '#241d2b'); if (fr) P.frame(x + sx, 3, w, 14, fr);
      if (S.hudTip && S.hudTip.k === k && S.t - S.hudTip.t0 < 3) P.frame(x - 1, 2, w + 2, 16, '#ffffff');
      if (flash) { ctx.globalAlpha = flash * 0.35; P.rect(x + 1 + sx, 4, w - 2, 12, '#fff8e0'); ctx.globalAlpha = 1; }
      const hb = k === 'lives' && S.hudFx && S.hudFx.some(f => f.k === 'lives' && f.d < 0 && S.t - f.t0 >= 0 && S.t - f.t0 < 0.28);
      const hs = crisis ? (ph => 1 + 0.4 * Math.max(0, 1 - ph / 0.14) + 0.25 * Math.max(0, 1 - Math.abs(ph - 0.26) / 0.1))(S.t % 1.1) : 1;   /* 목숨 1 = 하트가 두근(두 번 뛰고 쉼) + 숫자 붉게 */
      if (crisis) { tint = '#ff7a70'; ctx.globalAlpha = 0.45 + 0.45 * Math.max(0, 1 - (S.t % 1.1) / 0.4); P.frame(x, 3, w, 14, '#e2574f'); P.frame(x - 1, 2, w + 2, 16, '#7a2a2a'); ctx.globalAlpha = 1; }
      if (!hb) { if (hs > 1.001) { const ix = x + 8 + sx; ctx.save(); ctx.translate(ix, 10); ctx.scale(hs, hs); ctx.translate(-ix, -10); P.iconC(icon, ix, 10, 1, true); ctx.restore(); } else P.iconC(icon, x + 8 + sx, 10, 1, true); }   /* 목숨을 잃는 동안 하트는 깨져 떨어짐(drawHudFx) */
      if (sc > 1.001) { const tw = P.tw(s), cx = x + 15 + tw / 2 + sx, cy = 10; ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); P.text(s, x + 15 + sx, 5, tint); ctx.restore(); } else P.text(s, x + 15 + sx, 5, tint);
      P.hit(x, 1, w, 18, () => { S.hudTip = S.tipWas === 'h' + k ? null : { k, t0: S.t, x, w }; }, 0, 'HUD ' + k); };
    cell('gold', 4, 56, 'gold', String(hudShown('gold')), C.y, true); cell('lives', 62, 30, 'heart', String(hudShown('lives')), '#f08a80'); const nl = landed().length, over = nl > G.cap; cell('unit', 94, 40, 'unit', nl + '/' + G.cap, over ? C.r : C.tx);
    cell('ess', 136, 30, 'ess', String(hudShown('ess')), '#d0b0ff'); cell('orig', 168, 30, 'orig', String(hudShown('orig')), C.c);
    P.btn(W - 62, 3, 24, 14, '×' + S.speed, { col: 'gray', fn: () => { S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 4 : 1; } });
    P.btn(W - 36, 3, 32, 14, '나가기', { col: 'gray', fn: () => { S.modal = { type: 'quit' }; } });   /* v6.92 B-189 ④: 글 폭 23 이 28 폭 단추 테에 닿음(360 · 아이폰 엔진) → 32 폭 · 배속 단추 26 → 24 */
  }
  /* ───── B-204 새 화면(시안 G) 위 HUD · 웨이브 띠 — 그림 = img/g/(tools/cut_g5.py 가 art_src/screen_v1/parts_g/ 에서 자름). 글자만 게임 글꼴 */
  Object.assign(P.UI, { '../g/hud_plate': { c: 16 }, '../g/wave_strip': { c: 22 } });
  const GPIC = (n, x, y, w, h) => P.pic('../g/' + n, x, y, w, h);
  /* 2026-12-24 QA M4: the rules move on to the next wave the moment the last monster dies; the picture (arena, wave strip, HUD) stays on the finished wave until its death scene and the reward window are over */
  function shownW() { const h = S.holdW; if (h && G && h.g === G && G.phase === 'prep' && G.wave === h.w + 1 && (S.t < h.until || (S.modal && S.modal.type === 'reward'))) return h.w; return Math.min(G.wave, G.waves); }
  /* 2026-12-26 e (owner item 6, second mode): endless = the violet storm. Same four arenas under a storm light (tools/storm_bake5.py), a thin wind all the time. ?storm=0 = off */
  const STM_OFF = /[?&]storm=0/.test(location.search), stormOn = () => !STM_OFF && !!(G && G.mode && G.mode.id === 'endless');
  function arenaG() { if (PARU && PARU.moon()) return 'img/g/ar_moon.png'; if (TRU && G && !G.mode) { const b9 = D.waveKind(shownW()).boss, n9 = TRU.map(G.stage, G.diff, b9), f9 = n9 && 'img/st/ar_' + n9 + '.webp'; if (f9 && P.img(f9)) return f9; if (b9 && n9 && P.img(f9.replace('_b.', '.'))) return f9.replace('_b.', '.'); }   /* v8.00 스테이지 × 난이도마다 다른 전장 */ const k = G && D.waveKind(shownW()).boss ? BG.boss : BG.st[G ? G.stage : 0] || BG.st[0];
    if (stormOn()) { if (!S.stmLd) { S.stmLd = 1; for (const n of BG.st.concat(BG.boss)) { const m = n.replace('ar_', ''); for (const q of ['ar_storm_' + m, 'side_storm_' + m + '_L', 'side_storm_' + m + '_R', 'prop_storm_' + m]) if (!LQ.includes('img/g/' + q + '.png')) LQ.push('img/g/' + q + '.png'); } }   /* the other maps come in the background */
      const f = 'img/g/' + k.replace('ar_', 'ar_storm_') + '.png'; if (P.img(f)) return f; } return 'img/g/' + k + '.png'; }
  function judgeLeft() { const w0 = shownW(); for (let n = w0; n <= G.waves; n++) { const k = D.waveKind(n); if (k.judge || k.boss) return n - w0; } return 0; }
  function waveStripG(w, cx) {
    const y0 = FY + 1; if (!P.nine('../g/wave_strip', cx - 52, y0 - 2, 104, 25)) P.rect(cx - 46, y0, 92, 13, 'rgba(40,20,50,0.85)');   /* v7.60 띠 높이 19 → 25: 큰 숫자가 띠 테에 닿지 않게(칸을 늘림) */   /* v7.57: strip grows to the big number height (the number used to stick out of the bar) */
    const w3 = w > 97 ? 1 : 2, wg = w > 97 ? 23 : 15;   /* 무한 원정의 세 자리 웨이브: 양옆 하나씩만, 넓게 */
    for (let i = -w3; i <= w3; i++) { const n = w + i; if (n < 1 || n > G.waves) continue; const Wv = D.waveKind(n), col = Wv.boss ? '#ff7a6a' : Wv.judge ? '#ffb45a' : i === 0 ? '#fff6e0' : '#b9a7c8';
      if (i === 0) P.text(String(n), cx, y0 + 10.5, col, { a: 'c', f: 'big', ol: 'full', vc: true }); else P.text(String(n), cx + i * wg + (i > 0 ? 4 : -4), y0 + 10.5, col, { a: 'c', ol: true, vc: true }); }
  }
  /* ───── B-204 ② 아래 주사위 판(시안 G · art_src/screen_v1/parts_g/ → tools/cut_g5.py tray → img/g/). 그림 = 빈 판 · 주사위 몸통 3시점 · 심볼(앞면 갈색 · 옆면 흑백) · 화살표 · 탭 아이콘, 이펙트 = proto/img/fx_frame · fx_confetti(오너 12-15 결) · 글자만 게임 글꼴.
     자리(판 위 끝 기준, 논리 px): 소환 판 13 · 주사위 44(x 83 · 135 · 187) · 넛지 71 · 굴리기 96 · 부대 수 줄 124 · 탭 166 */
  const TRAYH = 185, TRAYO = 11, DIE_X = [83, 135, 187], DIE_Y = 44, DIE_H = 36, DSIDE = ['L', 'C', 'R'];
  const DGEO = { L: { f: [0.575, 0.47], s: [0.10, 0.48, 0.34, 0.33, 1] }, C: { f: [0.50, 0.43], s: [0.50, 0.915, 0.62, 1, 0.22] }, R: { f: [0.415, 0.47], s: [0.895, 0.48, 0.34, 0.33, 1] } };   /* 앞면 심볼 가운데 · 옆면 [가운데 x, y, 크기(몸통 높이 대비), 가로 줄임, 세로 줄임] */
  const arenaSc = () => UIG ? Math.max(1, (FH + TRAYO) / BG.w) : 1;
  const DICEB = !/[?&]dice=old/.test(location.search), DBN = n => DICEB && /^(die_[LCR]|em_[a-z]+)$/.test(n) ? 'db_' + n : n;   /* v7.71 오너 2026-12-23 '주사위 톤은 B로': 살짝 픽셀 + 차가운 뼈색(tools/dice_px5.py b · dicefx_bake6.py). 어두운 줄 위 작은 계열 표시는 옛 그림(GI) 그대로 · ?dice=old = 옛 크림색 */
  const GI = n => P.img('img/g/' + n + '.png'), GD = n => P.img('img/g/' + DBN(n) + '.png');
  function dieRect(i) { if (D.DICE_V4 && P.IG5) { const x = dieX4(i, dice4K()); return { x: x - 8, y: BOT + DY4 - 8, s: 16 }; } return { x: DIE_X[i] - 8, y: BOT + DIE_Y - 8, s: 16 }; }
  /* ───── v7.55 주사위 v4(오너 2026-12-22): 옆면 눈 없음 · 넛지 = 넛지 주사위 하나 더(칸 3 → 4, 창이 살짝 길어짐) · 창 = ig5_dwin(판 그림의 창을 잘라 청록 펠트로 색 변형, art_src/dice_v4/cut_dwin.py)
     자리(논리 px): 3칸 주사위 x 83 · 135 · 187 / 4칸 66 · 112 · 158 · 204 · 창 x 41 폭 188 → x 33 폭 204 · 주사위 가운데 y 52 */
  const D4X3 = [83, 135, 187], D4X4 = [66, 112, 158, 204], DWIN3 = [41, 188], DWIN4 = [33, 204], DY4 = 52;
  function dice4K() { const A = S.dAnim, R = G && G.roll, on = !!(R && R.wave === G.wave && R.nd);   /* 0 = 3칸 · 1 = 4칸 */
    if (A && A.kind === 'nudge4') return A.wave === G.wave ? Math.min(1, Math.max(0, (S.t - A.t0) / 0.22)) : 0;
    if (A && A.kind === 'roll' && A.from4) return Math.max(0, 1 - (S.t - A.t0 + 0.05) / 0.16);
    return on ? 1 : 0; }
  const smooth = k => k * k * (3 - 2 * k);
  function dieX4(i, k) { return i < 3 ? D4X3[i] + (D4X4[i] - D4X3[i]) * smooth(k) : D4X4[3]; }
  function gDraw(im, x, y, w, h, al) { if (!im) return false; const ctx = P.ctx, sm = ctx.imageSmoothingEnabled; if (P.cover) P.cover(x, y, w, h); ctx.imageSmoothingEnabled = true; if (al != null) ctx.globalAlpha = al; ctx.drawImage(im, x, y, w, h); if (al != null) ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; if (P.qaBox) P.qaBox('p', 'g:' + (im.src || '').split('/').pop(), x, y, w, h, im.src); return true; }
  const DFXQ = []; function dfxFlush() { DFXQ.sort((a, b) => (a[0] === 'djack') - (b[0] === 'djack')); for (const q of DFXQ) fxSheet(q[0], q[1], q[2], q[3], q[4], true, 1, true); DFXQ.length = 0; }   /* v7.60 주사위 당첨 이펙트는 주사위를 다 그린 뒤 한꺼번에(옆 주사위에 가리지 않게) · 잭팟이 맨 위 */
  function fxSheet(n, cx, cy, sz, k, add, al, px) { const im = P.img('proto/img/fx_' + n + '.png'); if (!im || k < 0 || k >= 1) return; const N = Math.max(1, Math.round(im.width / im.height)), fw = im.width / N, i = Math.min(N - 1, Math.floor(k * N)), ctx = P.ctx; ctx.save(); ctx.imageSmoothingEnabled = !px; ctx.globalAlpha = al == null ? 1 : al; if (add) ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, i * fw, 0, fw, im.height, cx - sz / 2, cy - sz / 2 * im.height / fw, sz, sz * im.height / fw); ctx.restore(); }   /* 그린 이펙트 시트(검은 바탕 · 더하기) */
  /* v7.71 오너 2026-12-23 '맞았을 때 화려한 이펙트로 색감 · 2개랑 잭팟 다르게(3개가 더 화려)': 보통 합성(뼈색 위에서 하얗게 안 날아감) · 색 덩어리(_b)는 주사위 뒤, 파편(_f)은 앞
     2개 = 맞은 계열 색 한 가지 폭발(주사위마다 · 0.65초) / 잭팟 = 금 · 자홍 · 하늘 세 겹 폭발 + 색종이 + 뒤따르는 작은 폭발 5번(1.2초) 위에 주사위마다 계열 색 폭발. 기준표 art_src/dicefx_20261223 · 굽기 tools/dicefx_bake6.py · ?dfx=v760 = 옛 흰 · 노랑 빛 */
  /* v7.76 owner 2026-12-24 e: 'the star burst on a dice match is too much -> back to a BORDER; only the jackpot a little fancier, Slotbound style fanfare, not many pieces'.
     pair = drawn rim that hugs the die outline in the family colour, brightest on the stop frame, a light runs around it (0.6 s) / jackpot = gold rim on all three (0.95 s) + paper pieces shot up from both ends of the dice window (1.1 s).
     sheets proto/img/fx_rim_C|L.png (rows = family) and fx_fanfare.png <- tools/dicefx_bake7.py, sheet notes art_src/dicefx_20261224/기준표.md. ?dfx=v760 = old white light */
  const DFX2 = !/[?&]dfx=v760/.test(location.search), DP_T = 0.6, DJ_T = 1.1, RIMF = ['knight', 'sword', 'frost', 'mech', 'fire', 'storm', 'jack'], RIMN = 11;
  function dieRim(x, cy, sq, sd, fam, el) { const jk = fam === 'jack', T = jk ? 0.95 : DP_T, r = RIMF.indexOf(fam); if (r < 0 || el < 0 || el >= T) return; const im = P.img('proto/img/fx_rim_' + (sd === 'C' ? 'C' : 'L') + '.png'); if (!im) return; const fw = im.width / RIMN, fh = im.height / RIMF.length, u = DIE_H / 46 / 2, w = fw * u * (sq ? sq[0] : 1), h = fh * u * (sq ? sq[1] : 1), i = Math.min(RIMN - 1, Math.floor(el / T * RIMN)), ctx = P.ctx, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, i * fw, r * fh, fw, fh, x - w / 2, cy - h / 2, w, h); ctx.imageSmoothingEnabled = sm; }
  function diceFan(wx, ww, y, el) { if (el == null || el < 0 || el >= DJ_T) return; const im = P.img('proto/img/fx_fanfare.png'); if (!im) return; const i = Math.min(19, Math.floor(el / DJ_T * 20)), ctx = P.ctx, sm = ctx.imageSmoothingEnabled, u = (ww + 6) / 300; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, i % 5 * 300, Math.floor(i / 5) * 230, 300, 230, wx - 3, y - 230 * u, 300 * u, 230 * u); ctx.imageSmoothingEnabled = sm; }
  function diceShow() { const A = S.dAnim; return !!(A && A.land && S.t < Math.max(...A.land) + (A.same >= 3 || (A.big && A.hit !== false) ? DJ_T : A.same >= 2 || A.hit ? DP_T : 0.2)); }   /* v7.71 주사위가 구르거나 당첨 이펙트가 나오는 동안은 코어 고르기 창을 미룸(전에는 멈추기도 전에 창이 열려 이펙트를 어둡게 덮음) */
  /* 2026-12-24 f owner: the core window must not open over a field that is still moving. Busy = dice / win light, units still flying or landing, boss kill slow-motion, boss entrance, wave-end beat, a finger drag. After the last busy frame: 0.35s rest, touches held, then open. 5s cap so it can never get stuck */
  const CORE_REST = 0.35, CORE_IN = i => 0.1 + i * 0.11, CORE_DUR = 0.24;
  function fieldBusy() { if (diceShow() || S.sumq.length || S.ko || S.om || S.drag || (S.holdW && S.holdW.g === G && S.holdW.until > S.t)) return true; for (const u of G.units) { if (S.hide[u.id] > S.t) return true; const a = S.ua[u.id]; if (a && a.land && a.land <= S.t + 1 && S.t < a.land + 0.35 + u.g * 0.15) return true; } return false; }
  function coreWait() { const p = G.pending[0]; if (!p || (p.type !== 'core' && p.type !== 'awake')) { S.cw = null; return false; } const w = S.cw && S.cw.p === p && S.cw.t0 <= S.t ? S.cw : (S.cw = { p, t0: S.t, q: S.t }); if (w.q === S.t && p.type === 'core') for (const k of p.opts || []) P.img('img/i/cg_' + k + '.png'); if (fieldBusy()) w.q = S.t; if (S.t - w.q >= CORE_REST || S.t - w.t0 > 5) return false; if (!S.drag) { P.hits.length = 0; P.hit(0, 0, W, H, () => { }); } return true; }
  /* 2026-12-24 g owner: the three dice start together and stop ONE BY ONE from the left; nothing tells the result before the last one stops (light, sound, core blink, coins, next price, nudge gauge all wait for land[2]).
     Slotbound measured (video 0:06:13, 30 fps): reels stop 1.2 / 1.5 / 1.85 s after the pull = gaps 0.30 and 0.35 s, same gaps on every spin. Ours keeps the gaps and shortens the run-up. Touches are held until the result light ends (diceShow, see inLock) */
  const ROLL_STOP = [0.65, 0.95, 1.38], NUDGE_STOP = 0.62;
  const rolling = () => { const A = S.dAnim; return !!(A && A.land && S.t < Math.max(...A.land)); };
  function rollHands() { S.drag = null; S.pressed = null; S.down = false; if (S.ab && S.ab.phase === 'peek') S.ab = null; }   /* a finger already dragging a unit lets go */
  function diceStart(e) {   /* 굴림: 셋이 같이 구르기 시작 → 왼 · 가운데 · 오른 차례로 멈춤 → 마지막이 멈춘 순간 판정 · 맞은 주사위 모두 한꺼번에 → 유닛이 주사위에서 전장으로 */
    const T = S.t, land = ROLL_STOP.map(d => T + d); rollHands();
    const from4 = !!(S.dAnim && S.dAnim.kind === 'nudge4' && S.dAnim.wave === G.wave);   /* v7.55 v4: 넛지로 4칸이던 창을 줄이며 굴림 */
    S.dAnim = { kind: 'roll', t0: T, land, faces: e.faces.slice(), sides: e.sides.slice(), same: e.same, fam: e.fam, got: e.got, win: e.faces.map((f, i) => e.same >= 2 && f === e.fam ? i : -1).filter(i => i >= 0), from4, np: e.np, np0: e.np0 };
    if (D.DICE_V4 && e.np > (e.np0 || 0)) S.npPop = { t0: land[2] + 0.15, i: e.np - 1, n0: e.np0 || 0 };   /* 꽝 = 넛지 포인트 한 칸 참(주사위가 다 멈춘 뒤) */
    if (window.SND5) SND5.roll(ROLL_STOP[2]); land.forEach((t, i) => S.sq.push({ n: i < 2 ? 'die_stop' : 'die_last', at: t, r: 1 + i * 0.05 }));   /* 2026-12-28 소리: 구르는 드르륵 → 탁 · 탁 · 쿵(마지막이 조금 묵직 = 판정 순간, 결과와는 상관없이 늘 같음) */
    const end = land[2] + 0.1, wi = S.dAnim.win.length ? S.dAnim.win : [1];
    if (e.same >= 3) { S.sq.push({ n: 'jackpot', at: land[2] + 0.07 }); S.dly = S.dly || []; S.dly.push({ at: land[2], fn: () => { S.shake = S.t + 0.25; } }); }
    else if (e.same === 2) { S.sq.push({ n: 'pair', at: land[2] + 0.07 }); S.dly = S.dly || []; }
    else { S.sq.push({ n: 'miss', at: land[2] + 0.09 }); S.dly = S.dly || []; S.dly.push({ at: end, fn: () => sysToast(D.DICE_V4 ? (G.canNudge() === '' ? (NDG_OFF && tipOnce('nudge4') ? '넛지 가득 · 주사위 하나 더!' : '') : (tipOnce('miss4') ? '꽝 — 넛지 포인트 +1' : '')) : G.nudgeLeft() > 0 ? (tipOnce('nudge') ? '셋 다 다름 · 화살표로 넛지!' : '') : (tipOnce('miss') ? '꽝 — 셋 다 다름' : ''), 'info') }); }
    let k = 0; for (const q of S.sumq) if (e.units.includes(q.id)) { q.at = end + 0.2 + k * 0.15; q.cell = 'd' + wi[k % wi.length]; S.hide[q.id] = q.at + 0.5; k++; }
  }
  function nudgeStart(e) {
    if (e.v4) { const T = S.t, land = T + NUDGE_STOP; rollHands(); if (S.coreBlink && S.coreBlink.t0 > T) S.coreBlink.t0 = land + 0.05;   /* v7.55 v4: 창이 0.22초에 4칸으로 → 넛지 주사위가 위에서 떨어지며 구르다 0.62초에 멈춤 → 판정 */
      S.dAnim = { kind: 'nudge4', wave: G.wave, t0: T, land: [land, land, land, land], nf: e.face, hit: e.hit, big: e.same >= 3, fam: e.fam };
      snd('nudge'); if (window.SND5) SND5.roll(NUDGE_STOP, 1); S.sq.push({ n: 'die_last', at: land }); S.sq.push({ n: e.add ? (e.same >= 3 ? 'jackpot' : 'pair') : 'miss', at: land + 0.07 });
      const win = e.add ? [0, 1, 2, 3].filter(i => (i === 3 ? e.face : G.dice[i].faces[G.dice[i].front]) === e.fam) : [];
      S.dly = S.dly || []; S.dly.push({ at: land, fn: () => { if (S.dAnim && S.dAnim.kind === 'nudge4') { S.dAnim.win = win; S.dAnim.hitT = S.t; } if (e.add && e.same >= 3) S.shake = S.t + 0.25; if (!e.add) (S.noK || (S.noK = {}))['die3'] = S.t; } });
      let k = 0; for (const q of S.sumq) if (e.units.includes(q.id)) { q.at = land + 0.2 + k * 0.15; q.cell = 'd3'; S.hide[q.id] = q.at + 0.5; k++; }
      return; }
    const T = S.t, land = T + 0.3; S.dAnim = Object.assign(S.dAnim || {}, { kind: 'nudge', i: e.i, dir: e.dir, t0: T, land: [land, land, land], nf: e.face, ns: e.side });
    snd('nudge'); S.sq.push({ n: 'die_stop', at: land }); S.sq.push({ n: e.add ? 'pair' : 'miss', at: land + 0.07 });
    const win = e.add ? [0, 1, 2].filter(i => (i === e.i ? e.face : G.dice[i].faces[G.dice[i].front]) === e.fam) : [];
    S.dly = S.dly || []; S.dly.push({ at: land, fn: () => { if (S.dAnim) { S.dAnim.win = win; S.dAnim.hitT = S.t; S.dAnim.big = e.same >= 3; } if (e.add && e.same >= 3) S.shake = S.t + 0.2; } });
    let k = 0; for (const q of S.sumq) if (e.units.includes(q.id)) { q.at = land + 0.2 + k * 0.15; q.cell = 'd' + e.i; S.hide[q.id] = q.at + 0.5; k++; }
  }
  function drawDie(i, x, cy, front, side, al, tumble, sq, sdO, lit) {   /* 몸통 그림 + 앞면 심볼 + 보이는 옆면 심볼(흑백) · v7.55 v4 = side 없음(옆면 눈 안 그림), sdO = 몸통 시점(L · C · R) 지정 */
    const sd = sdO || DSIDE[i], body = GD('die_' + sd), g = DGEO[sd]; if (!body) return; const h = DIE_H * (sq ? sq[1] : 1), w = DIE_H * body.width / body.height * (sq ? sq[0] : 1), x0 = x - w / 2, y0 = cy - h / 2;
    gDraw(body, x0, y0, w, h, al);
    if (front) { const em = lit && DICEB ? P.img('img/g/db_em_' + front + '_lit.png') || GD('em_' + front) : GD('em_' + front); if (em) { const eh = h * 0.46 * (tumble ? 0.85 : 1), ew = eh * em.width / em.height; gDraw(em, x0 + w * g.f[0] - ew / 2, y0 + h * g.f[1] - eh / 2, ew, eh, al); } }
    if (side) { const em = GI('em_' + side + '_side'); if (em) { const eh = h * g.s[2] * g.s[4], ew = h * g.s[2] * em.width / em.height * g.s[3]; gDraw(em, x0 + w * g.s[0] - ew / 2, y0 + h * g.s[1] - eh / 2, ew, eh, (al == null ? 1 : al) * 0.85); } }
  }
  function drawDice4(y0, prep, A) {   /* v7.55 v4 주사위 판: 펠트 창(3칸 ↔ 4칸) + 주사위(옆면 눈 없음) + 넛지 주사위(4번째) */
    const ctx = P.ctx, k = dice4K(), e = smooth(k), wx = DWIN3[0] + (DWIN4[0] - DWIN3[0]) * e, ww = DWIN3[1] + (DWIN4[1] - DWIN3[1]) * e;
    P.nine('ig5_dwin2', wx, y0 + 20, ww, 62);   /* v7.60 무광 자주 창(새 파일 이름 — 폰 캐시에 옛 청록이 남지 않게) */
    if (S.panelHit && S.t - S.panelHit < 0.12) { ctx.globalAlpha = 0.16 * (1 - (S.t - S.panelHit) / 0.12); P.rect(wx + 6, y0 + 27, ww - 12, 50, '#fff3d0'); ctx.globalAlpha = 1; }
    const V = G.diceView(), R = G.roll, nd = A && A.kind === 'nudge4' && A.wave === G.wave ? A : null, has4 = !!(nd || (R && R.wave === G.wave && R.nd)) && k > 0.98;
    const ht0 = A ? (A.kind === 'roll' ? (A.same >= 2 ? A.land[2] : null) : A.hitT) : null;   /* 당첨 순간 = 언제나 마지막 주사위가 멈출 때(2026-12-24 g) */
    const n = has4 ? 4 : 3, jackW = !!(A && A.win && A.win.length >= 3), fxT = DFX2 && A && A.win && A.win.length >= 2 && ht0 != null && A.fam ? S.t - ht0 : null, rims = [];
    for (let i = 0; i < n; i++) { const v = i < 3 ? V[i] : null; let x = i < 3 ? dieX4(i, k) : D4X4[3], cy = y0 + DY4, front = i < 3 ? (v && v.front) : (nd && S.t < nd.land[0] ? null : G.ndie && G.ndie.faces[G.ndie.front]), tumble = false, sq = null, al = prep ? 1 : 0.55;
      if (i < 3 && !v) continue;
      if (A && A.kind === 'roll' && i < 3 && S.t < A.land[i]) { const el = S.t - A.t0; if (el >= 0) { tumble = true; const ph = Math.floor(el / 0.06 + i * 2); front = D.FAMS6[(ph * 7 + i * 3) % 6]; const b = Math.abs(Math.sin((A.land[i] - S.t) * 18)); cy -= b * 4; const sx = 1 - b * 0.12; sq = [sx, 1 + (1 - sx) * 0.5]; } }
      else if (A && A.kind === 'roll' && i < 3 && S.t - A.land[i] < 0.18) { const q = (S.t - A.land[i]) / 0.18, b = 0.15 * Math.sin(q * Math.PI); sq = [1 + b, 1 - b]; cy += b * DIE_H / 2; }   /* touches the floor on the stop frame, then one small squash with the feet kept on the floor */
      if (i === 3 && nd && S.t < nd.land[0]) { const t1 = nd.t0 + 0.2, q = Math.max(0, Math.min(1, (S.t - t1) / (nd.land[0] - t1))), b = q < 0.7 ? q / 0.7 : 1, hop = q < 0.7 ? 0 : Math.sin((q - 0.7) / 0.3 * Math.PI) * 5;   /* 위에서 떨어져 한 번 튀고 멈춤 */
        if (S.t < t1) continue; tumble = true; const ph = Math.floor((S.t - t1) / 0.06); front = D.FAMS6[(ph * 5 + 2) % 6]; cy = y0 + 16 + (y0 + DY4 - (y0 + 16)) * (b * b) - hop; al = Math.min(1, q * 4) * al; const sx = 1 - Math.abs(Math.sin(S.t * 18)) * 0.12; sq = [sx, 1 + (1 - sx) * 0.5]; }
      else if (i === 3 && nd && S.t - nd.land[0] < 0.16) { const q = (S.t - nd.land[0]) / 0.16; sq = [1 + 0.1 * Math.sin(q * Math.PI), 1 - 0.1 * Math.sin(q * Math.PI)]; }
      if (i === 3) { x += noShake('die3'); if (R && R.nd && !R.nd.hit && (!nd || S.t > nd.land[0] + 0.35)) al *= 0.55; }   /* 빗나간 넛지 주사위: 옆으로 흔들린 뒤 흐려짐 */
      const won = A && A.win && A.win.includes(i), ht = ht0, hk = won && ht != null && S.t >= ht ? (S.t - ht) / 0.55 : 9;
      if (hk < 0.25) { const pop = 1 + 0.14 * Math.sin(hk / 0.25 * Math.PI); sq = [pop, pop]; cy -= Math.sin(hk / 0.25 * Math.PI) * 3; }
      const sd = i === 0 ? 'L' : i === n - 1 ? 'R' : 'C';
      drawDie(i, x, cy, front, null, al, tumble, sq, sd, won && fxT != null && fxT >= 0); if (won && fxT != null) rims.push([x, cy, sq, sd]);
      if (hk < 1) { if (!DFX2) DFXQ.push(['dpair', x, cy - 1, DIE_H * 2.3, hk]); if (!S.panelHit || S.panelHit < ht) S.panelHit = ht; }   /* v7.60 당첨 빛 = PixelLab 이펙트 시트(섬광 → 고리 → 방사 불꽃 → 별) · 닿는 프레임(ht)에 시작 · 주사위를 다 그린 뒤 위에 */
    }
    for (const r of rims) dieRim(r[0], r[1], r[2], r[3], jackW ? 'jack' : A.fam, fxT); if (jackW && fxT != null) diceFan(wx, ww, y0 + 84, fxT);
    if (!DFX2 && A && A.win && A.win.length >= 3 && ht0 != null && S.t >= ht0 && S.t - ht0 < 0.95) DFXQ.push(['djack', W / 2, y0 + DY4, 210, (S.t - ht0) / 0.95]);   /* 잭팟: 2개 일치보다 2.7배 큰 폭발 */
    dfxFlush();
  }
  const NGK = /[?&]ng=ring/.test(location.search) ? 'ring' : 'die', NGI = n => P.img('img/ui/ng_' + NGK + '_' + n + '.png');   /* v7.60 넛지 게이지 그림(PixelLab · tools/nudge_gauge5.py): 주사위 모양 3칸(기본) · ?ng=ring = 원형(비교용) */
  function drawNudgeBtn(y0, prep, A, busy) {   /* v7.60 오너 2026-12-22 c: 점 3개 → 게이지(꽝 한 번에 한 칸, 3칸 = 넛지 1번) · 차오를 때 톡 튀며 불꽃 · 가득 차면 크게 터진 뒤 주황 '넛지' 단추로 */
    const ctx = P.ctx, cx = 239, cy = y0 + 94.5, need = G.npNeed(), np = Math.min(need, G.np || 0), why = prep ? G.canNudge() : 'phase', ready = !why && !busy, dn = pressedOn('넛지') ? (ready ? 1 : 0.35) : 0, nsx = noShake('넛지');
    const pp = S.npPop && S.t >= S.npPop.t0 ? S.t - S.npPop.t0 : (S.npPop ? -1 : 9), shown = pp < 0 ? Math.min(np, S.npPop.n0 || 0) : np, full = shown >= need, filling = pp >= 0 && pp < 0.55;
    ctx.save(); ctx.translate(nsx, dn * 1.5);
    if (ready && !(filling && full)) { const b = 1 + 0.05 * Math.max(0, Math.sin(S.t * 6)); ctx.translate(cx, cy); ctx.scale(b, b); ctx.translate(-cx, -cy); P.nine('ig5_hor', cx - 26, cy - 10.5, 52, 21);
      const ic = NGI(need), ih = 13, iw = ic ? ih * ic.width / ic.height : 0, tw = P.tw('넛지'), gx = Math.round(cx - (iw + 3 + tw) / 2); if (ic) gDraw(ic, gx, cy - ih / 2, iw, ih); P.text('넛지', gx + iw + 3, cy, '#fff6e8', { vc: true, ol: 'full', ink: '#4a2408' }); }
    else { const dim = !prep || (!busy && (why === 'jack' || why === 'done')), ic = NGI(Math.min(need, shown)), k = filling ? Math.min(1, pp / 0.3) : 1, pop = filling ? 1 + (full ? 0.42 : 0.24) * Math.sin(k * Math.PI) : 1, gs = 26 * pop;
      if (ic) gDraw(ic, cx - gs / 2, cy - gs / 2 - (filling ? Math.sin(k * Math.PI) * 2 : 0), gs, gs, dim ? 0.6 : 1); }
    ctx.restore();
    if (ready && !filling && (S.t % 1.4) < 0.5) fxSheet('spark', cx + 14, cy - 6, 26, (S.t % 1.4) / 0.5, true, 0.8);
    if (filling) { if (full) fxSheet('dpair', cx, cy, 64, pp / 0.55, true, 1, true); else fxSheet('spark', cx, cy + (NGK === 'die' ? 6 - shown * 6 + 6 : 0), 30, pp / 0.45, true, 0.95); }   /* 차오름 = 그 칸에서 불꽃 · 가득 = 당첨 빛과 같은 섬광 고리 */
    P.hits.push({ x: cx - 26, y: cy - 12, w: 52, h: 24, on: true, z: 2, label: '넛지', fn: () => { if (busy || (A && S.t < Math.max(...A.land))) return; if (!ready) { noTap('넛지'); if (why !== 'phase') S.why = { k: 'n_' + why, t0: S.t }; return; } const r = G.nudge(0, 'u'); if (!r.ok) noTap('넛지'); } });
  }
  /* v7.91 (2026-12-26): three things a new player must find out, and the wave-1 guide is over before any of them matters. Bot, first run on Forest Easy (tools/first_run5.js): knows all 73% cleared / never nudges 20% / never shops 31% / leaves gold 9%.
     Each one is taught at the moment it can be used, until it has been done twice: one line + an arrow on the button. Leaving for battle without it shakes that button once instead (press again = battle), at most twice per thing for the whole account.
     Accounts that have already cleared something never see it. ?ndg=0 = off */
  const NDG_OFF = /[?&]ndg=0/.test(location.search), TEACH = { nudge: ['넛지를 누르면 주사위 하나 더!', '넛지'], shop: ['정수로 아이템을 살 수 있어요', '탭 items'], roll: ['골드가 남았어요 · 더 굴려요', '굴리기'] };
  function teachK(leave) { if (NDG_OFF || !UIG || !D.DICE_V4 || !G || G.phase !== 'prep') return null; const T = META.teach || (META.teach = Object.keys(META.prog || {}).length ? { nudge: 2, shop: 2, roll: 2 } : { nudge: 0, shop: 0, roll: 0 });
    if (S.tcG !== G) { S.tcG = G; S.tcW = {}; S.shV = S.tcL = null; } if (S.modal || S.tab || S.drag || diceShow() || !(META.tut || G.wave > 1)) return null; const ask = k => leave ? S.tcL !== G.wave && !T[k] && ((T.a || (T.a = {}))[k] || 0) < 2 && (S.tcW || (S.tcW = {}))[k] !== G.wave : 1;
    if (T.nudge < 2 && G.canNudge() === '' && ask('nudge')) return 'nudge'; const Q = G.shop; if (T.shop < 2 && Q && S.shV !== G.wave && Q.items.some((k, n) => !Q.sold[n] && D.ITEM[k].p <= G.ess) && ask('shop')) return 'shop';
    if (T.roll < 2 && G.wave >= 2 && G.roll && G.units.length < G.cap && G.gold >= G.rollCost() * 1.5 && (leave ? ask('roll') : S.tcW && S.tcW.roll === G.wave)) return 'roll'; return null; }
  function teachLeave() { if (TUTO && TUTO.on()) return false; const k = teachK(1); if (!k) return false; const T = META.teach; S.tcW[k] = S.tcL = G.wave; T.a[k] = (T.a[k] || 0) + 1; noTap(TEACH[k][1]); if (k === 'roll') S.rollNo = { t0: S.t }; return true; }
  function teachDone(k) { const T = META.teach; if (T && T[k] < 2) T[k]++; }
  /* v7.92 (2026-12-26): a judge / boss wave is lost by ONE escape however many lives are left. 79% of a new account's lost first runs end that way (300 bot runs) and nothing on screen ever said so.
     Said twice per account at the start of such a wave; the lives cell and the defeat window say it too */
  const endW = () => { if (!G) return false; const K = G.kind(G.wave); return !!(K.judge || K.boss); };
  /* v7.99: one-line how-to during a fight (parry · reinforcements) = the same row plate as the first-run lines, in the gap between the bottom-left button and the '남은 적' tag. It was a big bare text over the tag / over the units */
  function fightHint(s) { const n = G.mons.filter(m => !m.dead).length + G.queue.length, x0 = 43, x1 = FX + FW - P.tw('남은 적 ' + n) - 28 - 6 - 5, w = Math.min(P.tw(s) + 18, x1 - x0), x = (x0 + x1 - w) / 2, y = BOT - 25; P.nine('ig5_row', x, y, w, 19); rowT(fitT(s, w - 8), x + w / 2, y, 19, '#ffe9a8', { a: 'c' }); }
  function endRule() { if (!UIG || G.phase !== 'prep' || S.modal || S.tab || diceShow() || !endW() || G.pending.length || S.holdW && S.holdW.g === G && S.t < S.holdW.until + 0.3) return; const k = G.wave; if (S.endG === G && S.endK === k) return; S.endG = G; S.endK = k; if (tipOnce('endw', 2)) sysToast((G.kind(k).boss ? '보스' : '심판') + ' 웨이브는 하나라도 놓치면 패배!', 'warn', 0, 'endw'); }
  /* v8.00 (2026-12-27): the stage's own rule is told once per stage x difficulty (twice at most), at the first prep where its marks are on the ground */
  function terrRule() { if (!TRU || !UIG || !G || G.mode || G.phase !== 'prep' || S.modal || S.tab || diceShow() || G.pending.length || endW() || S.holdW && S.holdW.g === G && S.t < S.holdW.until + 0.3 || S.terG === G) return; const T = G.terr && G.terr(); if (!T) return; S.terG = G; if (tipOnce('tr_' + T.k + T.d, 2)) sysToast(D.TR.rule(G.stage, T.d).d, 'info', 0, 'terr'); }
  function drawTeach() { const K = teachK(); if (S.ndgK !== K) { S.ndgK = K; S.ndgT = S.t; } if (!K) return; const t = S.t - S.ndgT - 0.35; if (t <= 0) return; const e = Math.min(1, t / 0.2), ctx = P.ctx, st = TEACH[K][0], key = TEACH[K][1], bw = P.tw(st) + 28, by = BOT - 38, im = P.img('img/ui/lb4_ic_arr_r.png'), al = ctx.globalAlpha, no = S.noK && S.noK[key] != null ? Math.max(0, 1 - (S.t - S.noK[key]) / 0.4) : 0, h = P.hits.find(q => q.label === key);
    ctx.globalAlpha = al * e; P.nine('ig5_row', (W - bw) / 2, by, bw, 19); rowT(st, W / 2, by, 19, '#ffe9a8', { a: 'c' });
    if (im && h) { const z = 13 + no * 5, b = Math.abs(Math.sin(S.t * 4.2)) * 4, sm = ctx.imageSmoothingEnabled, q = z * im.height / im.width, side = K === 'roll'; ctx.save(); ctx.imageSmoothingEnabled = true; if (side) ctx.translate(h.x - 5 - b, h.y + h.h / 2); else { ctx.translate(h.x + h.w / 2, h.y - (K === 'nudge' ? 5.5 : 6) - b); ctx.rotate(Math.PI / 2); } ctx.drawImage(im, -z / 2, -q / 2, z, q); ctx.restore(); ctx.imageSmoothingEnabled = sm; } ctx.globalAlpha = al; }
  function tutDice() { if (diceShow() && S.tutMsg) return S.tutMsg; if (!G.roll) return '① [굴리기] — 같은 그림 2개면 유닛 소환'; if (G.canNudge() === '' && G.roll && G.roll.got === 0) return D.DICE_V4 ? '② 넛지 = 주사위 하나 더(꽝 3번마다)' : '② 주사위 밑 화살표 = 넛지(옆면이 앞으로)'; return S.sel || S.tip ? '③ 끌면 자리 이동 · [흡수] 켜고 겹치면 흡수' : '④ 준비되면 아래 [전투]'; }
  // v7.68 owner 2026-12-23 (feedback on the first try): items and cores looked the same side by side under the roll button. Items stay there (centred, square slots = things that act on the battlefield);
  //   cores moved to the dice window (they change the dice): hexagon gem sockets bolted on both sides of it, violet glass when filled (img/ui/core_sock_0/1.png, PixelLab, art_src/core_socket_20261223).
  //   Limit = 4 + difficulty (easy 4, normal 5, hard 6), left column first. Tap a core = description on the spot, empty = rolls until the next pick, header = full list.
  //   Number beside the socket (outside the icon) = countdown (torn note, golden lever), grail = saved gold, tail = free re-rolls left. The socket flashes when its core fires (S.coreBlink).
  //   ?core=top / ?core=summon = the two rejected places (comparison shots only)
  const CORE_GLOW = 1.05;   /* v7.89 오너 2026-12-26: 코어를 고르고 창이 닫히면 장착된 칸이 약 1초 한 번만 빛남(S.coreNew = 고를 때 만들고, 다 빛나면 지움 → 창을 다시 열어도 되풀이 없음) */
  const COREPOS = (location.search.match(/[?&]core=(\w+)/) || [])[1] || 'side';
  function drawCoreSlots(y0) { const ctx = P.ctx, NC = 4 + (G.diff || 0), L = Math.ceil(NC / 2), SW = 20, SH = 18, side = COREPOS === 'side', nt = G.cores.length + '/' + NC;
    const pos = i => side ? { r: i >= L, x: i < L ? 11.5 : W - 11.5, y: y0 + 35 + (i < L ? i : i - L) * 19 } : COREPOS === 'top' ? { x: i < 4 ? 12 + i * 20 : W - 12 - (5 - i) * 20, y: 38 } : { x: W - 10 - (NC - 1 - i) * (NC > 4 ? 14.5 : 21), y: y0 };
    const list = () => { S.modal = { type: 'bag' }; snd('card'); };
    const held = S.dAnim && diceShow() && S.coreNum, left = k => held ? held[k] : k === 'torn' ? D.DICE_TORN - (G.rollN || 0) % D.DICE_TORN : k === 'dgold' ? D.DICE_LEVER - (G.rollN || 0) % D.DICE_LEVER : k === 'grail' && G.grail ? G.grail : k === 'tail' && G.wf && G.wf.tail > 0 ? G.wf.tail : null;
    S.sockXY = {}; { const N = S.coreNew; if (N && N.g !== G) S.coreNew = null; else if (N && N.t0 == null && !S.modal && !coreWait() && G.cores.includes(N.k)) { N.t0 = S.t; } else if (N && N.t0 != null && S.t - N.t0 >= CORE_GLOW) S.coreNew = null; }
    if (!held) { S.coreNum = {}; for (const k of G.cores) S.coreNum[k] = left(k); }   /* numbers beside the sockets (grail, tail) change after the roll, not before the dice stop */
    for (let i = 0; i < NC; i++) { const q = pos(i), k = G.cores[i], im = P.img('img/ui/core_sock_' + (k ? 1 : 0) + '.png'), u = k && S.coreBlink && S.coreBlink.k === k ? S.t - S.coreBlink.t0 : 9, on = u >= 0 && u < 0.5, pop = on ? 1 + 0.18 * Math.sin(u / 0.5 * Math.PI) : 1, sel = S.ctip && S.ctip.k === (k || 'empty') && (k || S.ctip.i === i), w = SW * pop, h = SH * pop;
      if (k) S.sockXY[k] = { x: q.x, y: q.y, r: !side || q.r }; else if (i === G.cores.length) S.sockNext = { x: q.x, y: q.y };
      const nk = k && S.coreNew && S.coreNew.t0 != null && S.coreNew.k === k && G.cores.lastIndexOf(k) === i ? S.t - S.coreNew.t0 : -1; if (nk >= 0) coreGlow(q.x, q.y, nk, 0);
      gDraw(im, q.x - w / 2, q.y - h / 2, w, h, k ? 1 : 0.85); if (k) pic('c_' + k, q.x, q.y, on && u < 0.25 ? 16 : 14);
      if (on || sel) { ctx.globalCompositeOperation = 'lighter'; gDraw(im, q.x - w / 2, q.y - h / 2, w, h, on ? 1 - u / 0.5 : 0.45); ctx.globalCompositeOperation = 'source-over'; }
      if (nk >= 0) coreGlow(q.x, q.y, nk, 1, im);
      const n = k ? left(k) : null; if (n != null && side) { const s2 = String(n); P.tiny(s2, q.r ? q.x - SW / 2 - 0.5 - P.tinyW(s2) : q.x + SW / 2 + 0.5, q.y - 2.5, '#fff'); }
      const pf = side && D.DICE_ECO2 && (k === 'crown' ? G.crownFam : k === 'ban' ? G.banNext : null); if (pf) { const ex = q.r ? q.x - SW / 2 - 5 : q.x + SW / 2 + 5; miniDie(pf, ex, q.y, 11, 1); if (k === 'ban') P.iconC('ban', ex, q.y, 1, false); }   /* v7.70 고른 그림을 소켓 옆에(왕관 = 자주 나옴 · 도장 = 다음 굴림에 안 나옴) */
      if (k === 'ban' && !on && cpickOk('ban') && G.roll) { ctx.globalCompositeOperation = 'lighter'; gDraw(im, q.x - w / 2, q.y - h / 2, w, h, 0.16 + 0.14 * Math.sin(S.t * 4)); ctx.globalCompositeOperation = 'source-over'; }   /* 이번 웨이브에 아직 쓸 수 있음 = 은은히 숨 쉼 */
      P.hits.push({ x: side ? q.x - 20.5 : q.x - 10 /* centred on the socket, covers the number beside it; the part outside the screen is harmless */, y: q.y - 9.5, w: side ? 41 : 20, h: 19, on: true, z: 2, label: '코어 칸 ' + (k || '빈 ' + i), fn: () => { const kk = k || 'empty'; S.itip = null; if (cpickOk(kk)) { S.ctip = null; S.modal = { type: 'cpick', core: kk }; snd('card'); return; } if (!k || S.tipWas === 'c' + k) { S.ctip = null; return; } S.ctip = { k: kk, i, x: q.x, y: COREPOS === 'top' ? q.y + 60 : y0 - 2 /* above the tray: never covers SUMMON or the n/limit label */, t0: S.t }; snd('card'); } }); }
    if (side && (!S.modal || S.modal.type === 'core')) /* a window half-covers the labels */ { P.text('코어', 11.5, y0 + 20, '#d9c0ff', { a: 'c', vc: true, ol: 'full' }); P.tiny(nt, W - 11.5 - P.tinyW(nt) / 2, y0 + 16.5, '#d9c0ff'); for (const x of [-9, W - 32]) P.hits.push({ x, y: y0 + 14.5, w: 41, h: 11, on: true, z: 2, label: '코어 칸 목록', fn: list }); }   /* 2026-12-24 e: labels last - a socket picture over text made the text layer copy itself every frame */
  }
  /* v7.89 코어 장착 빛: 0~0.12초 확 켜짐(가장 밝음) → 0.35초까지 머묾 → 1.05초까지 사그라듦. 뒤 겹 = 그린 빛 번짐(t5/sel) · 앞 겹 = 소켓 그림을 더하기로 + 그린 불꽃 시트. 화면 옆으로 넘치지 않게 전장 폭 안에서 자름 */
  function coreGlow(x, y, t, front, im) { const ctx = P.ctx, on = Math.min(1, t / 0.12), off = t < 0.35 ? 1 : Math.max(0, 1 - (t - 0.35) / (CORE_GLOW - 0.35)), al = on * off; if (al <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!front) { const g = P.img('img/t5/sel.webp'); if (g) { const z = 27 + 11 * easeO(Math.min(1, t / 0.3)) + 2 * Math.sin(t * 16) * off, h = z * g.height / g.width; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = al; ctx.drawImage(g, x - z / 2, y - h / 2, z, h); } }
    else { const z = 1 + 0.22 * Math.sin(Math.min(1, t / 0.3) * Math.PI), w = 20 * z, h = 18 * z; gDraw(im, x - w / 2, y - h / 2, w, h, al); if (t < 0.12) gDraw(im, x - w / 2, y - h / 2, w, h, 1 - t / 0.12); }
    ctx.restore(); if (front && t < 0.5) fxSheet('spark', x, y, 40, t / 0.5, true, 0.95); }
  /* v7.89 다중의 거울 정수 +1: 거울 칸 안쪽에서 "+1"이 톡 튀어나와(0.12초) 떠오르고(0.55초) 위로 흩어지며 사라짐(0.95초). 0.45초 뒤 '아이템' 탭(정수를 쓰는 곳) 위에 지금 정수 숫자가 튀며 잠깐 보임(1.5초까지) */
  function drawEssUp(y0) { const E = S.essUp; if (!E) return; const t = S.t - E.t0, ctx = P.ctx; if (E.g !== G || t > 1.75 || !P.HB) { S.essUp = null; return; } if (t < 0) return; const q = (S.sockXY || {})[E.k], txt = [];
    if (q && t < 0.95) { const s2 = '+' + E.v, tw = P.tw(s2), gw = tw * 1.55, up = 15 * easeO(Math.min(1, t / 0.7)), pop = t < 0.12 ? 0.5 + 0.9 * t / 0.12 : t < 0.22 ? 1.4 - 0.4 * (t - 0.12) / 0.1 : 1, al = t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.35), sp = t < 0.6 ? 0 : (t - 0.6) * 12, cx = q.r ? q.x - 12 - gw / 2 : q.x + 12 + gw / 2, cy = q.y - up;
      if (t < 0.4) fxSheet('spark', q.x, q.y, 34, t / 0.4, true, 0.9); if (t > 0.5) fxSheet('spark', cx, cy - 1, 26, (t - 0.5) / 0.45, true, 0.8);
      txt.push(() => { ctx.save(); ctx.globalAlpha = al; ctx.translate(cx, cy - sp); ctx.scale(pop * 1.55, pop * 1.55); P.text(s2, 0, 0, '#f0e2ff', { a: 'c', ol: 'full', vc: true }); ctx.restore(); }); }
    const t2 = t - 0.45; if (t2 >= 0 && S.tab !== 'shop') { const n = String(t2 < 0.1 ? E.n - E.v : E.n), nw = P.tw(String(E.n)), w = 24 + nw, x = 101.5, y = y0 + 148.7, al = Math.min(1, t2 / 0.08) * Math.min(1, (1.3 - t2) / 0.25), z = t2 >= 0.1 && t2 < 0.36 ? 1 + 0.45 * Math.sin((t2 - 0.1) / 0.26 * Math.PI) : 1; if (al > 0) { P.nine('ig5_slotbox', x - w / 2, y - 7.5, w, 15, al); ctx.globalAlpha = al; P.iconC('ess', x - w / 2 + 9, y, 1, true); ctx.globalAlpha = 1; if (t2 >= 0.1 && t2 < 0.45) fxSheet('spark', x - w / 2 + 9, y, 24, (t2 - 0.1) / 0.35, true, 0.8);
      txt.push(() => { ctx.save(); ctx.globalAlpha = al; ctx.translate(x - w / 2 + 16 + nw / 2, y); ctx.scale(z, z); P.text(n, 0, 0, '#e2ccff', { a: 'c', ol: 'full', vc: true }); ctx.restore(); }); } }
    for (const f of txt) f(); ctx.globalAlpha = 1; }
  /* v7.70 owner 2026-12-23 'pick the symbol yourself like Slotbound': worn crown (any time in prep) and ban seal (once a wave, only symbols showing on the dice now). Opened by tapping the socket; crown also opens right after it is gained */
  function cpickOk(k) { return !!(D.DICE_ECO2 && D.DICE_V4 && G.phase === 'prep' && (k === 'crown' ? G.core('crown') : k === 'ban' && G.canBan() === '')); }
  function miniDie(f, cx, cy, sz, al) { const d = GD('die_C'), em = GD('em_' + f); if (!d) return; const w = sz, h = sz * d.height / d.width, g = DGEO.C; gDraw(d, cx - w / 2, cy - h / 2, w, h, al); if (em) { const eh = h * 0.5, ew = eh * em.width / em.height; gDraw(em, cx - w / 2 + w * g.f[0] - ew / 2, cy - h / 2 + h * g.f[1] - eh / 2, ew, eh, al); } }   /* the same drawn die as the reel, small */
  function drawCorePick(M) {
    const crown = M.core === 'crown', C0 = D.CORE[M.core], x = 25, w = 220, h = 236, y = Math.max(TOP + 32, Math.round((BOT - h) / 2)), opts = crown ? D.FAMS6 : G.banOpts(); if (M.sel === undefined) M.sel = crown ? G.crownFam : opts.length === 1 ? opts[0] : null;
    winF(C0.name, x, y, w, h); pic('c_' + M.core, x + 26, y + 40, 22);
    rowT(crown ? '자주 나올 그림을 고르세요' : '다음 굴림에서 뺄 그림을 고르세요', x + w / 2 + (crown ? 0 : 8), y + 33, 14, '#e6dcc6', { a: 'c' });
    D.FAMS6.forEach((f, i) => { const tx = x + 14 + (i % 3) * 65, ty = y + 56 + ((i / 3) | 0) * 68, on = opts.includes(f), sel = M.sel === f, dn = on && pressedOn('그림 ' + f) ? 1 : 0, al = on ? 1 : 0.35;
      P.nine(sel ? 'lb4_sq_on' : 'ig5_slotbox', tx, ty + dn, 62, 64, on ? 1 : 0.6); miniDie(f, tx + 31, ty + 20 + dn, 26, al);
      rowT(D.FAM[f].name, tx + 31, ty + 33 + dn, 12, on ? (sel ? '#ffffff' : C.tx) : '#7d7488', { a: 'c' });
      const p = crown ? G.faceOdds(f, M.sel) : 0; rowT(crown ? (100 * p).toFixed(0) + '%' : on ? (sel ? '안 나옴' : '나온 그림') : '-', tx + 31, ty + 44 + dn, 12, crown ? (sel ? '#8fe07a' : C.dim) : sel ? '#ff9a8a' : on ? C.dim : '#7d7488', { a: 'c' });
      P.hits.push({ x: tx, y: ty, w: 62, h: 64, on: true, z: 5, label: '그림 ' + f, fn: () => { if (!on) { noTap('그림 ' + f); return; } M.sel = f; snd('card'); } }); });
    P.btn(x + 16, y + h - 38, 90, 24, crown && M.first ? '나중에' : '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 6 });
    P.btn(x + w - 106, y + h - 38, 90, 24, crown ? '이걸로' : '빼기', { col: 'green', on: M.sel != null, fn: () => { if (M.sel == null) return; if (crown) G.setCrown(M.sel); else G.setBan(M.sel); S.modal = null; }, z: 6 });
  }
  function drawTrayG() {
    const ctx = P.ctx, y0 = BOT, prep = G.phase === 'prep', A = S.dAnim;
    /* v7.44 오너 2차 '월계관 · 황금 장식 올드' → 통짜 판 그림(tray.png: 갈색 나무 + 금테 + 월계관 '소환' 머리판 + 백합 깃발 · 등불) 대신 무광 자주 키트 조각(lb4_*)을 같은 자리에 깜.
       머리판 = 평평한 칩 + 영문 'SUMMON'(굵은 고딕 픽셀). ?skin=v743 = 바로 전 통짜 그림 */
    /* v7.45 오너 3차 '하단 판 = 직사각형 상자가 아니라 양옆 끝까지' · '인게임도 스팀형' → 통짜 강철 기계 그림 ig5_tray(PixelLab, 270 = 화면 폭 그대로 · 왼쪽 · 오른쪽 테 없음).
       주사위 창 · 넛지 줄 · 부대 LCD 는 판 그림에 있고, 넛지 단추 · 굴리기 단추만 따로 그린 조각(상태 = 색 변형 · 눌림 = 위치) */
    const IG = P.IG5 && P.nine(/[?&]tray=v760/.test(location.search) ? 'ig5_tray_v760' : /[?&]tray=v766/.test(location.search) ? 'ig5_tray_v766' : /[?&](tray=v767|itemrow=0)/.test(location.search) ? 'ig5_tray_v767' : 'ig5_tray', 0, y0, W, TRAYH)   /* v7.67 owner 2026-12-23: steel detail (rivets, straps, seams, grain) back on the wide plate - tools/tray_steel5.py; ?tray=v766 = flat plate, ?tray=v760 = boxed plate */;
    const KIT = IG || (!!P.SKIN.m_inset && P.nine('lb4_panel', 0, y0 + TRAYO, W, TRAYH - TRAYO));
    if (IG) { pxText('SUMMON', W / 2 - 5, y0 + 10.5, '#e6eaf2', 0.625); if (prep && !S.tab) P.hits.push({ x: W / 2 - 46, y: y0, w: 92, h: 20, fn: () => { S.modal = { type: 'odds' }; }, on: true, z: 1, label: '확률' }); P.text('%', W / 2 + 21.5, y0 + 10.5, '#a9a4b8', { a: 'c', f: 't', vc: true }); }   /* 2026-12-24 h: 새 화면이 되며 사라졌던 '등급 확률' 창 들어가는 곳을 이름판에 되살림 */
    else if (KIT) { P.nine('lb4_tile', 33, y0 + 21, 204, 61); P.nine('lb4_btn', 40, y0 + 110, 190, 29); P.nine('lb4_chip', 92, y0 + 1, 86, 19); pxText('SUMMON', W / 2, y0 + 10.5, '#f3ead6', 0.625); }
    else if (!gDraw(GI('tray'), 0, y0, W, TRAYH)) P.rect(0, y0 + TRAYO, W, TRAYH - TRAYO, '#2a1d14');
    P.hits.push({ x: 0, y: y0 + TRAYO, w: W, h: TRAYH - TRAYO, fn: () => { }, on: true, z: 0 });   /* 판 빈 곳을 눌러도 전장 · 유닛이 눌리지 않게 */
    if (!KIT) P.text('소환', W / 2, y0 + 8, '#f0deb0', { a: 'c', ol: 'full' });
    const V4 = !!(D.DICE_V4 && IG); if (V4) drawDice4(y0, prep, A); else {   /* v7.55 주사위 v4 = 옆면 없음 · 넛지 주사위 · 넛지 단추는 굴리기 오른쪽 */
    // 주사위 3개
    const V = G.diceView(); if (S.panelHit && S.t - S.panelHit < 0.12) { ctx.globalAlpha = 0.18 * (1 - (S.t - S.panelHit) / 0.12); (IG ? P.rect(47, y0 + 24, 176, 39, '#fff3d0') : P.rect(36, y0 + 24, 198, 40, '#fff3d0')); ctx.globalAlpha = 1; }
    for (let i = 0; i < 3; i++) { const v = V[i]; if (!v) continue; let x = DIE_X[i], cy = y0 + DIE_Y, front = v.front, side = v.side, tumble = false, sq = null, al = prep ? 1 : 0.55;
      if (A && A.kind === 'roll' && S.t < A.land[i]) { const el = S.t - A.t0; if (el >= 0) { tumble = true; const ph = Math.floor(el / 0.06 + i * 2); front = D.FAMS6[(ph * 7 + i * 3) % 6]; side = D.FAMS6[(ph * 5 + i + 1) % 6]; cy -= Math.abs(Math.sin(el * 18 + i)) * 4; const sx = 1 - Math.abs(Math.sin(el * 18 + i)) * 0.12; sq = [sx, 1 + (1 - sx) * 0.5]; } }
      else if (A && A.kind === 'roll' && S.t - A.land[i] < 0.16) { const k = (S.t - A.land[i]) / 0.16; sq = [1 + 0.1 * Math.sin(k * Math.PI), 1 - 0.1 * Math.sin(k * Math.PI)]; }   /* 멈춘 순간 '톡' 눌림 */
      if (A && A.kind === 'nudge' && A.i === i && S.t < A.land[0]) { const k = Math.max(0, (S.t - A.t0) / 0.3), hor = A.dir === 'l' || A.dir === 'r'; sq = hor ? [Math.abs(Math.cos(k * Math.PI)), 1] : [1, Math.abs(Math.cos(k * Math.PI))]; if (k > 0.5) { front = A.nf; side = A.ns; } else { front = v.front; } }   /* 넛지: 한 칸 굴러 옆면이 앞으로 */
      const won = A && A.win && A.win.includes(i), ht = A ? (A.kind === 'roll' ? (A.same >= 2 ? A.land[2] : null) : A.hitT) : null, hk = won && ht != null && S.t >= ht ? (S.t - ht) / 0.55 : 9;
      if (hk < 0.25) { const pop = 1 + 0.14 * Math.sin(hk / 0.25 * Math.PI); sq = [pop, pop]; cy -= Math.sin(hk / 0.25 * Math.PI) * 3; }   /* 당첨: 톡 튐 */
      drawDie(i, x, cy, front, side, al, tumble, sq);
      if (hk < 1) { DFXQ.push(['dpair', x, cy - 1, DIE_H * 2.3, hk]); if (!S.panelHit || S.panelHit < ht) S.panelHit = ht; }   /* v7.60 당첨 빛 = PixelLab 이펙트 시트 · 판 잠깐 밝아짐 */
      if (won && ht != null && (A.same >= 3 || A.big) && S.t >= ht && S.t - ht < 0.95 && i === 1) DFXQ.push(['djack', DIE_X[1], cy, 210, (S.t - ht) / 0.95]);   /* 잭팟: 큰 폭발 */
    }
    dfxFlush();
    // 넛지 화살표(주사위 밑 판 자리): 보이는 옆면이 앞으로 오는 방향(왼 → · 가운데 ↑ · 오른 ←)
    const nOk = prep && G.canNudge() === '' && !(A && S.t < Math.max(...A.land)), DIRS = ['r', 'u', 'l'];
    for (let i = 0; i < 3; i++) { const im = (P.SKIN.m_inset && LB('lb4_ic_nu_' + DIRS[i])) || GI('arr_' + DIRS[i]), br = nOk ? 0.8 + 0.2 * Math.sin(S.t * 5 + i) : 0.25, dn = pressedOn('넛지' + i) ? (nOk ? 1 : 0.3) : 0, bump = nOk ? 1 + 0.08 * Math.max(0, Math.sin(S.t * 5 + i)) : 1, nsx = noShake('넛지' + i); if (IG) P.nine('ig5_nudge', DIE_X[i] - 10.5 + nsx, y0 + 65 + dn, 21, 14, nOk ? 1 : 0.7);   /* v7.45 그린 넛지 단추(판 그림에서 자름) + 방향 아이콘 */
      if (im) { const h = (IG ? (DIRS[i] === 'u' ? 9 : 7.5) : DIRS[i] === 'u' ? 13 : 10) * bump, w = h * im.width / im.height; gDraw(im, DIE_X[i] - w / 2 + nsx, y0 + (IG ? 72 : 71) - h / 2 + dn, w, h, br); }
      P.hits.push({ x: DIE_X[i] - 16, y: y0 + 63, w: 32, h: 17, on: nOk, z: 2, label: '넛지' + i, fn: () => { if (A && S.t < Math.max(...A.land)) return; const r = G.nudge(i, DIRS[i]); if (!r.ok) noTap('넛지' + i); } }); }
    }
    // 굴리기 단추(판에 그려진 금 판 위) — v7.43(오너 2026-12-21 '굴리기 글자 빼고 비용만 가운데 · 상태는 글 대신 디자인과 모션')
    //   굴릴 수 있음 = 금화 + 값(누르면 0.12초 눌렸다 튀어나옴) · 골드 모자람 = 값이 빨강, 누르면 살짝만 눌리고 옆으로 흔들림 + HUD 골드가 빨갛게 깜빡
    //   못 굴리는 다른 까닭(한도 넘음 · 이번 웨이브 다 뽑음 · 카드 먼저 · 전투 중) = 흐린 금화 + 값(전투 중은 칼 아이콘), 누르면 흔들림 — 한도 넘음은 HUD 인원 칸이 빨갛게 깜빡. 글 알림 없음
    //   굴리면: HUD 골드 칸에서 금화 한 닢이 단추로 날아와 반짝(그린 시트 fx_spark) — HUD 골드 숫자는 제자리에서 줄어듦(칸 · 주사위는 움직이지 않음)
    const why = prep ? G.canRoll() : 'phase', busy = diceShow(), can = !why && !busy, cost = !prep ? 0 : busy && S.costLast != null ? S.costLast : G.rollCost();   /* 2026-12-24 g: while the dice roll or the light plays the button stays plain off - no red, no new price */
    { const bx = W / 2, by = y0 + (IG ? 94 : 96), nu = S.rollNo ? S.t - S.rollNo.t0 : 9, shx = nu < 0.34 ? Math.sin(nu * 52) * 3.2 * (1 - nu / 0.34) : 0, dn = pressedOn('굴리기') ? (can ? 1 : 0.35) : 0;
      /* v7.55 오너 12-22: 굴릴 때 HUD에서 금화가 날아오는 모션은 뺌(과함) · 굴림 값이 오르면 딱 바뀌지 않고 위로 세어 올라감(0.4초) + 끝에 톡 */
      if (S.costLast == null || !prep) S.costLast = cost; if (cost !== S.costLast) { S.costAn = cost > S.costLast ? { a: S.costLast, b: cost, t0: S.t + 0.12 } : null; S.costLast = cost; }
      const ca = S.costAn, cu = ca ? (S.t - ca.t0) / 0.4 : 9, costShown = ca && cu < 1 ? Math.round(ca.a + (ca.b - ca.a) * easeO(Math.max(0, cu))) : cost, pop = ca && cu >= 1 && cu < 1.45 ? 1 + 0.2 * Math.sin((cu - 1) / 0.45 * Math.PI) : 1, sc = (dn ? 1 - 0.06 * dn : 1) * pop; if (ca && cu >= 1.5) S.costAn = null;
      const gold = why === 'gold' && !busy, dim = busy || (!!why && !gold), battle = why === 'phase';
      const str = String(costShown), col = KIT ? (gold ? '#ffb4a8' : !cost ? '#c8ffb0' : '#fff6e0') : gold ? '#e0402a' : !cost ? '#2f8a2a' : '#4a2c10', ic = battle ? GI('tab_battle') : GI('hi_gold'), ih = 15, iw2 = ic ? ih * ic.width / ic.height : ih;
      const tw = battle ? 0 : P.tw(str, 'big'), gap = battle ? 0 : 4, tot = iw2 + gap + tw, x0 = bx - tot / 2 + shx;
      if (IG) { ctx.save(); ctx.translate(shx, dn * 1.5); (P.HB ? P.nine(can ? 'ig5_hgo' : gold ? 'ig5_hred' : 'ig5_hoff', 60, y0 + 82, 150, 25) : P.nine(can ? 'ig5_roll_go' : gold ? 'ig5_roll_red' : 'ig5_roll_off', 66, y0 + 83, 138, 23)); ctx.restore(); }   /* v7.45 판 그림의 초록 단추를 잘라 낸 조각 · 빨강/흐림 = 같은 조각 색 변형 */
      else if (KIT) { const rb = can ? 'lb4_btn2_go' : gold ? 'lb4_btn2_red' : 'lb4_btn2_off'; ctx.save(); ctx.translate(shx, dn * 1.5); P.nine(rb, 62, y0 + 84, 146, 23); ctx.restore(); }   /* 키트 판: 굴릴 수 있음 = 초록 · 골드 모자람 = 빨강 · 그 밖 = 흐림(글 대신 색) */
      ctx.save(); ctx.translate(bx, by + dn * 1.5); ctx.scale(sc, sc); ctx.translate(-bx, -by); ctx.globalAlpha = dim ? 0.45 : 1;
      if (ic) gDraw(ic, x0, by - ih / 2, iw2, ih, dim ? 0.45 : 1);
      if (!battle) P.text(str, x0 + iw2 + gap, by, gold && nu < 0.34 && (nu * 12 | 0) % 2 ? '#ff8a6a' : col, { f: 'big', vc: true, ol: gold || KIT ? 'full' : false, ink: gold ? '#3a0a04' : undefined });
      ctx.restore(); ctx.globalAlpha = 1;
      if (S.spend && S.t - S.spend.t0 > 1) S.spend = null; }
    P.hits.push({ x: IG ? 66 : 62, y: y0 + 82, w: IG ? 138 : 146, h: 25, on: can, z: 2, label: '굴리기', fn: () => { if (!can) { if (busy) return; S.rollNo = { t0: S.t }; snd('deny'); if (why !== 'phase') S.why = { k: why, t0: S.t }; if (why === 'gold') S.hudNo = { t0: S.t }; else if (why === 'cap') S.hudNo = { t0: S.t, k: 'unit' }; return; } const c0 = G.rollCost(), r = G.rollDice(); if (!r.ok) { S.rollNo = { t0: S.t }; snd('deny'); } else { S.sel = null; if (c0 > 0) S.spend = { t0: S.t, cost: c0 }; } } });
    // B-226(플레이 테스트 세 사람 · 두 번 연속 '막힌 굴리기 단추가 이유 없이 안 눌림'): 막힌 단추를 누르면 그 자리(단추 바로 위)에 이유 그림 + 짧은 말 1.8초 · 고칠 곳(흡수 단추 / 전투 탭)이 튀어 오름. 저절로 뜨지 않음 = 누를 때만(오너 '당연한 알림 금지 · 설명은 그 자리에')
    { const Y = S.why, u = Y ? S.t - Y.t0 : 9; if (u < 1.8 && prep) { const WH = { cap: ['hi_unit', '유닛 넘침 · 흡수로 줄이기'], max: ['tab_battle', '이번 웨이브 굴림 끝 · 전투!'], gold: ['hi_gold', '골드 부족 · 전투로 벌기'], pending: ['hi_unit', '먼저 고르세요'], left: ['die_C', '이번 웨이브 남은 굴림'], n_np: ['die_C', '꽝 ' + (D.DICE_NP_NEED || 3) + '번이면 넛지 · 지금 ' + (G.np || 0) + '/' + G.npNeed()], n_jack: ['die_C', '잭팟엔 넛지 없음'], n_done: ['die_C', '이번 굴림은 넛지 끝'], n_noroll: ['die_C', '먼저 굴리기'], n_pending: ['hi_unit', '먼저 고르세요'] }[Y.k];
        if (WH) { const ic = GI(WH[0]), ih = 11, iw = ic ? ih * ic.width / ic.height : 0, tw = P.tw(WH[1]), bw = Math.round(iw + 5 + tw + 20), bh = 19, bx = Math.round(W / 2 - bw / 2), by = y0 + 59 - Math.round((1 - easeO(Math.min(1, u / 0.12))) * 4), al = Math.min(1, u / 0.08, (1.8 - u) / 0.25);
          ctx.globalAlpha = al; P.nine('ig5_lcd', bx, by, bw, bh) || P.panel(bx, by, bw, bh, '#1a1420', '#cfc4d8'); if (ic) gDraw(ic, bx + 10, by + bh / 2 - ih / 2, iw, ih, al); P.text(WH[1], bx + 10 + iw + 5, by + bh / 2, '#ffe2dc', { vc: true, ol: 'full' }); ctx.globalAlpha = 1; } }
      else if (u >= 1.8) S.why = null; }
    // B-223 조각: 남은 굴림 칸(굴리기 단추 오른쪽 · 그린 LCD 칸 + 주사위 그림 + 남은 수) — 다 쓰기 전에 보이게(calc '굴림 한도가 화면에 없음 · 계획이 깨짐')
    if (V4) drawNudgeBtn(y0, prep, A, busy);   /* v7.55 오너 12-22: '남은 굴림' 칸 → 넛지 단추(5번 답 · 보고서) */
    else if (G.dice && (IG || KIT) && !D.DICE_ECO2) { const mx = G.rollMax(), left = Math.max(0, mx - G.scrWave), dim = !prep, cx = 239, cy = y0 + 94.5, ic = GD('die_C'), ih = 14, iw = ic ? ih * ic.width / ic.height : 0, s2 = String(left), tw = P.tw(s2, 'big'), lw = 46, lh = 21;
      P.nine('ig5_lcd', cx - lw / 2, cy - lh / 2, lw, lh, dim ? 0.6 : 1); const gx = Math.round(cx - (iw + 3 + tw) / 2); if (ic) { gDraw(ic, gx, cy - ih / 2, iw, ih, dim ? 0.5 : 1); const sy = GI('em_knight'); if (sy) gDraw(sy, gx + iw / 2 - 3.5, cy - 4.5, 7, 8, dim ? 0.5 : 1); }   /* 주사위 그림 = 판 주사위와 같은 몸통 + 심볼(그린 그림 겹침) */
      ctx.globalAlpha = dim ? 0.5 : 1; P.text(s2, gx + iw + 3, cy, left ? '#e8f4ff' : '#ff9a90', { f: 'big', vc: true, ol: 'full' }); ctx.globalAlpha = 1;
      P.hits.push({ x: cx - lw / 2, y: cy - lh / 2, w: lw, h: lh, on: true, z: 2, label: '남은 굴림', fn: () => { S.why = { k: 'left', t0: S.t }; } }); }
    // v7.67 owner 2026-12-23 (6): item slots - what was bought in the shop sits here (the family-count row was removed: unit count is in the HUD like Slotbound, families have no set bonus).
    //   Slotbound = item strip under the field, 6 slots, the slot lights up when the item triggers, hover = description. Ours: 6 slots in the tray's inset row, tap = description on the spot (S.itip), stack count under the icon,
    //   state (green) under the icon while fighting (drum / aegis = seconds left, bandage / trap = uses left; spent = dimmed), the slot pops when the item triggers (S.ipk). ?itemrow=0 = the old family-count row
    if (/[?&]itemrow=0/.test(location.search)) { const cnt = {}; for (const u of landed()) cnt[u.fam] = (cnt[u.fam] || 0) + 1; const top3 = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3), CX = [72, 135, 197];
      if (!top3.length) P.text('유닛 없음', W / 2, y0 + (IG ? 123.5 : KIT ? 124.5 : 119), '#a89878', { a: 'c', vc: KIT });
      top3.forEach((f, i) => { gDraw(GI('em_' + f), CX[i] - 18, y0 + (IG ? 116.5 : KIT ? 117.5 : 117), 12, 14); P.text('×' + cnt[f], CX[i] - 2, y0 + (IG ? 123.5 : KIT ? 124.5 : 119), '#f0deb0', { ol: 'full', vc: KIT }); }); }
    else { const ic = {}, ord = []; for (const k of G.items) { if (!ic[k]) ord.push(k); ic[k] = (ic[k] || 0) + 1; } const NS = 6, sz = 23, gap = 3, iw = 8 + NS * sz + (NS - 1) * gap, bx0 = Math.round((W - iw) / 2), x0 = bx0 + 4, by0 = y0 + (IG ? 107 : KIT ? 108 : 102.5), sh = 26, sy = by0 + 3.5, more = ord.length > NS ? ord.length - (NS - 1) : 0;
      const stOf = k => { if (prep) return null; const t = G.t; if (k === 'drum') return t < 6 ? { n: Math.ceil(6 - t) } : { off: 1 }; if (k === 'aegis') return t < 5 ? { n: Math.ceil(5 - t) } : { off: 1 }; if (k === 'bandage') return G.bandN > 0 ? { n: G.bandN } : { off: 1 }; if (k === 'trap') return G.frzT > 0 ? { n: Math.ceil(G.frzT) } : G.trapN > 0 ? null : { off: 1 }; return null; };
      P.nine('ig5_slotbox', bx0, by0, iw, 33);
      for (let i = 0; i < NS; i++) { const sx = x0 + i * (sz + gap), k = more && i === NS - 1 ? null : ord[i], cx = sx + sz / 2, cy = sy + 10; (k && grIm('row', k, sx, sy, sz, sh)) || P.nine('ig5_row', sx, sy, sz, sh, k || (more && i === NS - 1) ? 1 : 0.55) || P.inset(sx, sy, sz, sh, '#241d2b');
        if (more && i === NS - 1) { P.text('+' + more, cx, sy + sh / 2, '#f0deb0', { a: 'c', vc: true, ol: 'full' }); P.hits.push({ x: sx - 1, y: by0, w: sz + 2, h: 33, on: true, z: 2, label: '아이템 칸 더', fn: () => { S.modal = { type: 'bag' }; snd('card'); } }); continue; }
        if (!k) continue;   /* 오너 2026-12-26: 빈 칸은 눌러도 아무 팝업도 안 뜸 */  const st = stOf(k), iu = S.ipk && S.ipk[k] != null ? S.t - S.ipk[k] : 9, lf = iu >= 0.06 && iu < 0.3 ? -2 : iu >= 0.3 && iu < 0.7 ? Math.round(-2 + (iu - 0.3) / 0.4 * 2) : 0, isz = Math.round(16 * (iu >= 0.06 && iu < 0.3 ? 1.2 : 1));
        ctx.globalAlpha = st && st.off ? 0.4 : 1; pic(k, cx, cy + lf, isz); ctx.globalAlpha = 1;
        if (iu >= 0.06 && iu < 0.5) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, 1.6 * (1 - (iu - 0.06) / 0.44)); pic(k, cx, cy + lf, isz); P.nine('ig5_row', sx, sy, sz, sh, ctx.globalAlpha); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        if (S.itip && S.itip.k === k) { ctx.globalCompositeOperation = 'lighter'; P.nine('ig5_row', sx, sy, sz, sh, 0.7); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
        if (hasLv(k) && !(st && st.n != null)) { const up9 = S.lvP && S.lvP[k] != null ? S.t - S.lvP[k] : 9; pips(k, cx - pipW(k, 0.8) / 2, sy + sh - 7.5, ic[k] - (up9 < 0.35 ? 1 : 0), up9 < 0.35, 0.8); } { const a = ic[k] > 1 && !hasLv(k) ? String(ic[k]) : '', b = st && st.n != null ? String(st.n) : ''; if (a) P.tiny(a, b ? sx + sz - 3 - P.tinyW(a) : Math.round(cx - P.tinyW(a) / 2), sy + sh - 7.5, '#fff'); if (b) P.tiny(b, a ? sx + 3 : Math.round(cx - P.tinyW(b) / 2), sy + sh - 7.5, '#8fe07c'); }   /* under the icon: green = left this battle, white = stack */
        P.hits.push({ x: sx - 1, y: by0, w: sz + 2, h: 33, on: true, z: 2, label: '아이템 칸 ' + k, fn: () => { S.ctip = null; S.itip = S.tipWas === 'i' + k ? null : { k, x: cx, y: by0 + 1, t0: S.t }; snd('card'); } }); } }
    if (!/[?&](itemrow=0|tray=v76)/.test(location.search)) drawCoreSlots(y0);
    // 아래 탭: 유닛 · 아이템 · 코어 · 전투
    const TABS = P.HB ? [['units', '유닛', 4, 63], ['items', '아이템', 70, 63], ['cores', '코어', 137, 63], ['battle', prep ? '전투' : '×' + S.speed, 203, 63]]   /* v7.46 오너 4차 '글자 둘레 여백 넉넉히': 육각 판 끝(8.5px)을 빼고도 아이콘 + 글이 들어가게 폭 63 */
      : [['units', '유닛', 10, 58], ['items', '아이템', 76, 55], ['cores', '코어', 139, 55], ['battle', prep ? '전투' : '×' + S.speed, 202, 54]], st = !prep ? '' : diceShow() && S.stHold != null ? S.stHold : (S.stHold = G.canStart());
    for (const [k, name, x, w] of TABS) { const on = k === 'battle' ? (prep ? !st : true) : k === 'items' ? prep : true, dnT = pressedOn('탭 ' + k) ? 1 : 0, ty = y0 + 169 + dnT,   /* v7.44 오너 '아이콘 4개 줄 심볼 · 글자가 위로 치우침': 판 그림 칸 가운데(y0+169, qa_align5 측정) — 전엔 글 위끝 y0+160 = 3.5px 위 */ br = k === 'battle' && prep && !st ? 0.85 + 0.15 * Math.sin(S.t * 4) : 1;
      const tsx = noShake('탭 ' + k), gu2 = k === 'battle' && prep && S.why && (S.why.k === 'max' || S.why.k === 'gold') ? S.t - S.why.t0 : 9;   /* B-226: 굴림 끝 · 골드 부족이면 전투 탭이 튀어 오르며 반짝(고칠 곳) */
      if (gu2 < 1.8) { ctx.save(); ctx.translate(0, -Math.round(Math.abs(Math.sin(gu2 * Math.PI * 2.2)) * 5 * (1 - gu2 / 1.8))); } if (KIT) P.nine(k === 'battle' && prep && !st ? 'lb4_btn_go' : 'lb4_btn', x + tsx, y0 + 157 + dnT, w, 23, on ? 1 : 0.6); ctx.globalAlpha = on ? br : 0.45; const gx0 = P.HB ? Math.round(x + (w - 15 - P.tw(name)) / 2) : x + 6; gDraw(k === 'battle' && !prep && S.wipe && LB('lb4_ic_lock') || GI('tab_' + k), gx0 + tsx, ty - 6, 12, 12);   /* v7.55 전멸 = 배속 잠김(자물쇠) */ if (on) ctx.globalAlpha = 1;   /* 2026-12-27: 누를 수 있는 '전투' 글자는 흐려지지 않음(숨쉬기는 아이콘만) */ P.text(name, gx0 + 15 + tsx, ty, P.HB ? '#f2f4f8' : '#efe0bd', { ol: P.HB ? true : 'full', vc: true }); ctx.globalAlpha = 1; if (gu2 < 1.8) { ctx.restore(); fxSheet('spark', x + 14, y0 + 162, 36, (gu2 % 0.45) / 0.45, true, 0.8); }   /* v7.46 육각 판: 아이콘 + 글 묶음을 판 가운데로 */
      P.hits.push({ x, y: y0 + 156, w, h: 26, on: true, z: 2, label: '탭 ' + k, fn: () => {
        if (k === 'battle') { if (!prep) { S.speed = S.speed === 1 ? 2 : 1;   /* v7.67 owner 2026-12-23: speed up to x2 of the new base only - no x4 */ return; } if (teachLeave()) return; const pre = G.save(), r = G.startBattle(); if (!r.ok) { noTap('탭 battle'); if (r.why === 'cap' || r.why === 'none') S.hudNo = { t0: S.t, k: 'unit' }; } else { const lg = !G.mode && G.dice && G.wave >= 2 && G.wave <= 4 && !Object.keys(META.prog || {}).length && G.units.length < G.cap && G.gold >= G.rollCost() * 2; setTab(null); S.absorb = null; saveBattle(pre); if (lg && NDG_OFF && tipOnce('gleft', 1)) toast('남은 골드로 더 굴릴 수 있어요', 'info');   /* 2026-12-26 v7.87: 처음 하는 사람이 웨이브마다 한 번만 굴리면 첫 판 85%가 5웨이브 전에 끝남(봇) → 첫 스테이지를 깨기 전 한 번만 알려 줌 */ } }
        else if (k === 'items') { if (!prep) { noTap('탭 items'); return; } setTab(S.tab === 'shop' ? null : 'shop'); snd('card'); }
        else if (k === 'cores') { S.modal = { type: 'bag' }; snd('card'); }
        else if (k === 'units') { S.modal = { type: 'army' }; snd('card'); } } }); }
    drawEssUp(y0);
    if (A && S.t > Math.max(...A.land) + 1.2 && A.kind === 'nudge' && !A.win) S.dAnim = null;
  }
  const HG = { gold: [12, 46], lives: [63, 35], unit: [103, 44], wave: [152, 45], judge: [202, 35] };
  function drawTopG() {
    hudStep(); const ctx = P.ctx;
    const IGH = P.IG5 && P.nine('ig5_bar', -8, -4, W + 16, 29);   /* v7.45 오너 3차: 칸마다 상자(칩 나열) 대신 강철 띠 하나 + 그린 구분선 — 위 · 양옆 끝은 화면 밖 */
    if (IGH) { for (const x of [60.5, 100.5, 149.5, 199.5, 240.5]) P.nine('ig5_hud_div', x - 2, 3, 4, 18); }
    else if (P.SKIN.m_inset && P.nine('lb4_chip', -8, -8, W + 16, 31)) { }   /* v7.44 오너 2차: 나무 + 금 띠 → 무광 자주 띠(위 · 양옆 모서리는 화면 밖) */
    else { if (!GPIC('hud_bar', 0, 0, W, 22)) P.rect(0, 0, W, 22, '#2a1d14'); GPIC('hud_edge', 0, 21, W, 4.5); }
    const cell = (k, icon, s, col) => { const [x, w] = HG[k];
      let sc = 1, flash = 0, sx = 0, tint = col || '#f4ead2', red = false;
      for (const f of (S.hudFx || [])) { if (f.k !== k) continue; const u = S.t - f.t0; if (u < 0) continue; const e = u - f.dur;
        const still = k === 'gold' && f.d < 0;   /* v7.43 쓰기(골드 −) = 칸은 그대로, 숫자만 굴러 내려감 · v7.55 오너 12-22: + 숫자가 커졌다 작아짐(0.26초) */
        if (still && u < 0.26) sc = Math.max(sc, 1 + 0.3 * Math.sin(u / 0.26 * Math.PI));
        if (u < 0.14 && !still) { sc = Math.max(sc, 1 + (f.big ? 0.4 : 0.15) * (1 - u / 0.14)); flash = Math.max(flash, 1 - u / 0.14); }
        if (e >= 0 && e < 0.12 && !still) sc = Math.max(sc, 1 + 0.08 * Math.sin(e / 0.12 * Math.PI));
        if (u < f.dur) tint = f.d > 0 ? (k === 'lives' ? '#a8f090' : '#fff3c4') : '#ff9a90';
        if (k === 'lives' && f.d < 0 && u < 0.6) { red = true; if (u > 0.28) sx = Math.round(Math.sin(u * 60) * 1.5 * (0.6 - u) / 0.32 * 1.4); } }
      if (S.hudNo && (S.hudNo.k || 'gold') === k && S.t - S.hudNo.t0 < 0.35) { const u = S.t - S.hudNo.t0; red = (u * 12 | 0) % 2 === 0; sx = Math.round(Math.sin(u * 70) * 2); tint = C.r; }
      if (k === 'unit' && S.lands) for (const t of S.lands) { const v = S.t - t; if (v >= 0 && v < 0.22) { const ov = landed().length > G.cap; sc = Math.max(sc, 1 + (ov ? 0.4 : 0.2) * (1 - v / 0.22)); flash = Math.max(flash, 1 - v / 0.22); if (ov) red = true; } }
      for (const f of S.cfly) { const v = S.t - f.t0 - 0.5; if (k === 'gold' && v >= 0 && v < 0.12) sc = Math.max(sc, 1 + 0.15 * (1 - v / 0.12)); }
      const crisis = k === 'lives' && G.lives >= 1 && G.lives <= 2 && G.phase !== 'over', cp = G.lives === 1 ? 1.1 : 1.6, cw = G.lives === 1 ? 1 : 0.5;   /* night 2026-12-23 M-54 (8): danger breath starts at 2 lives (half strength, 1.6s), 1 life as before */
      if (!IGH && !P.nine('../g/hud_plate', x + sx, 3, w, 17)) P.rect(x + sx, 3, w, 17, '#2a1d14');
      if (red || crisis) { ctx.globalAlpha = Math.max(red ? 0.4 : 0, crisis ? (0.25 + 0.3 * Math.max(0, 1 - (S.t % cp) / 0.4)) * cw : 0); P.rect(x + 3 + sx, 5, w - 6, 13, '#e2574f'); ctx.globalAlpha = 1; }
      if (flash) { ctx.globalAlpha = flash * 0.35; P.rect(x + 3 + sx, 5, w - 6, 13, '#fff8e0'); ctx.globalAlpha = 1; }
      if (S.hudTip && S.hudTip.k === k && S.t - S.hudTip.t0 < 3) { ctx.globalAlpha = 0.25; P.rect(x + 3, 5, w - 6, 13, '#ffffff'); ctx.globalAlpha = 1; }
      const hb = k === 'lives' && S.hudFx && S.hudFx.some(f => f.k === 'lives' && f.d < 0 && S.t - f.t0 >= 0 && S.t - f.t0 < 0.28);
      const hs = crisis ? (ph => 1 + cw * (0.4 * Math.max(0, 1 - ph / 0.14) + 0.25 * Math.max(0, 1 - Math.abs(ph - 0.26) / 0.1)))(S.t % cp) : 1; if (crisis && G.lives === 1) tint = '#ff7a70';
      const gw = IGH ? 12 + P.tw(s) : 0, gx = IGH ? Math.round(x + (w - gw) / 2) : 0;   /* v7.46 칸 상자가 없는 띠: 아이콘 + 숫자 묶음을 칸 가운데로(qa_align5) */
      const ix = (IGH ? gx : x + 5) + sx, iw = 10, iy = 6.5; if (!hb) { if (hs > 1.001) { ctx.save(); ctx.translate(ix + iw / 2, iy + 5); ctx.scale(hs, hs); ctx.translate(-ix - iw / 2, -iy - 5); } GPIC('hi_' + icon, ix, iy, iw, 10); if (hs > 1.001) ctx.restore(); }
      const tx0 = x + 16 + sx, tcx = IGH ? gx + 12 + P.tw(s) / 2 + sx : (tx0 + x + w - 4) / 2; if (sc > 1.001) { ctx.save(); ctx.translate(tcx, 11.5); ctx.scale(sc, sc); ctx.translate(-tcx, -11.5); } P.text(s, tcx, 7, tint, { a: 'c', ol: 'full' }); if (sc > 1.001) ctx.restore();
      P.hit(x, 1, w, 21, () => { S.hudTip = S.tipWas === 'h' + k ? null : { k, t0: S.t, x, w }; }, 0, 'HUD ' + k); };
    const nl = landed().length, over = nl > G.cap, w = shownW();
    cell('gold', 'gold', String(hudShown('gold')), '#ffe7a0'); cell('lives', 'heart', String(hudShown('lives'))); cell('unit', 'unit', nl + '/' + G.cap, over ? '#ff8a80' : null);
    cell('wave', 'skull', G.waves > 900 ? String(w) : w + '/' + G.waves); cell('judge', 'swords', String(judgeLeft()), judgeLeft() === 0 ? '#ffb45a' : null);
    const pr = S.pressed && S.pressed.label === '멈춤';
    if (P.SKIN.m_inset && P.nine('lb4_sq', 244, pr ? 3 : 2, 20, 19)) lpic('lb4_ic_pause', 249.5, pr ? 6.5 : 5.5, 9, 11.5);   /* v7.44 오너 2차: 청동 팔각 → 무광 칸 + 그린 멈춤 아이콘(PixelLab) */
    else if (!GPIC('hud_pause', 243, pr ? 3 : 2, 21, 20)) P.btn(243, 2, 21, 20, 'Ⅱ', { col: 'gray' });
    P.hit(240, 0, 30, 24, () => { S.modal = { type: 'quit' }; }, 0, '멈춤');
  }
  /* HUD 아래로 내려오는 것(전장 위에 그림): +n / −n 글자 · 깨진 하트 · 큰 얻음 반짝 · 칸 설명 */
  function drawHudFx() {
    const ctx = P.ctx;
    if (S.lifeQ && S.lifeQ.length) { const tx = HK.lives[0] + (UIG ? 13 : 8), ty = 11; S.lifeQ = S.lifeQ.filter(q => S.t < q.at + 1); if (!S.modal) for (const q of S.lifeQ) { const k = (S.t - q.t0) / (q.at - q.t0); if (k < 0 || k >= 1) continue; const e = k * k * (3 - 2 * k); GPIC('hi_heart', q.x + (tx - q.x) * e - 7.5, q.y + (ty - q.y) * e - Math.sin(k * Math.PI) * 22 - 7, 15, 14); } }   /* M-54 flying heart: drawn HUD heart, 15px, arc inside the arena */
    for (const f of (S.hudFx || [])) { const u = S.t - f.t0; if (u < 0) continue; const [x, w] = HK[f.k], cx = x + w / 2;
      if (u < 1.1 && !(UIG && (f.k === 'gold' && f.d < 0 || f.k === 'ess' || f.k === 'orig'))) {   /* v7.89: 새 화면 위쪽에는 정수 · 기원석 칸이 없는데 옛 자리(유닛 수 칸 옆)에 +1이 떠서 유닛이 는 것처럼 보였음 */ const al = u > 0.8 ? (1.1 - u) / 0.3 : 1, yy = (f.big ? 15 : Math.round(18 + easeO(Math.min(1, u / 0.35)) * 4)) + TOP - 21;   /* v6.92 B-189 ⑥: 큰 숫자(16.5px)는 내려오지 않음 — 내려오면 전장 왼쪽 위 그림을 덮음(아이폰 엔진 '+954') */ ctx.globalAlpha = al; { const st = (f.d > 0 ? '+' : '−') + Math.abs(f.d), ff = f.big ? 'big' : 'n', tw = P.tw(st, ff), tx = cx + (f.k === 'gold' ? Math.max(8, facN() ? 40 + tw / 2 - cx : 0) /* v7.88 진영 표시(왼쪽 폭 37)가 있으면 그 오른쪽 */ : f.k === 'lives' && UIG ? Math.min(4, 81 - tw / 2 - cx) : 4);   /* 2026-12-25: 목숨 −1 이 웨이브 판 왼쪽 모서리에 걸침 → 판 왼쪽에 멈춤 */ ctx.globalAlpha = al * 0.7; P.rect(Math.round(tx - tw / 2 - 2), yy - 1, Math.round(tw + 4), f.big ? 15 : 10, '#1a1420'); ctx.globalAlpha = al; P.text(st, tx, yy, f.d > 0 ? '#7ed06a' : '#ff7a70', { a: 'c', ol: 'full', f: ff }); } ctx.globalAlpha = 1; }
      if (f.big && u < 0.6) { const g = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.45, L = Math.round(1 + g * 4); ctx.globalAlpha = Math.max(0, g);   /* 큰 얻음: 칸 둘레 별 */
        for (const [sx, sy] of [[x - 1, 4], [x + w, 6], [x + w - 6, 18], [x + 4, 17]]) { P.rect(sx - L, sy, L * 2 + 1, 1, '#fff3c4'); P.rect(sx, sy - L, 1, L * 2 + 1, '#fff3c4'); } ctx.globalAlpha = 1; }
      if (f.k === 'lives' && f.d < 0 && u < 0.5) { const hx = x + (UIG ? 13 : 8), k = u / 0.5;   /* 하트가 두 쪽으로 깨져 떨어짐 */
        for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(hx + sd * (1 + k * 9), 12 + k * k * 30); ctx.rotate(sd * k * 0.9); GPIC(sd < 0 ? 'hi_heart_l' : 'hi_heart_r', -11, -10, 22, 20); ctx.restore(); }   /* night 2026-12-23 M-54: halves cut from the drawn HUD heart (tools/heart_split5.py), twice the old size, fall 30px (was the old code icon) */
        if (u < 0.15) { ctx.globalAlpha = (0.15 - u) / 0.15 * 0.3; P.rect(1, 1, W - 2, TOP - 2, '#e2574f'); ctx.globalAlpha = 1; } } }
    if (UIG && S.hudFx) S.hudFx = S.hudFx.filter(f => f.k !== 'ess' && f.k !== 'orig' || S.t < f.t0);   /* 새 HUD엔 정수 · 기원석 칸이 없음(아이템 탭 · 로비에서 보임) */
    const T = S.hudTip; if (T && S.t - T.t0 < 3) { const s = T.k === 'lives' && UIG && endW() ? '이번 웨이브는 하나라도 놓치면 패배예요' : HTIP[T.k], tw = P.tw(s) + 10, x = Math.max(3, Math.min(W - tw - 3, T.x + T.w / 2 - tw / 2)), al = Math.min(1, (S.t - T.t0) / 0.08, (3 - (S.t - T.t0)) / 0.3), dy = Math.round((1 - Math.min(1, (S.t - T.t0) / 0.1)) * -3);
      ctx.globalAlpha = al; P.panel(x, TOP + dy, tw, 15, '#241d2b', '#cfc4d8'); P.rect(T.x + T.w / 2 - 1, TOP - 2 + dy, 3, 2, '#cfc4d8'); P.text(s, x + 5, TOP + 3 + dy, C.tx); ctx.globalAlpha = 1; } else S.hudTip = null;
    for (const f of (S.sfly || [])) { const u = (S.t - f.t0) / 0.28; if (u < 0 || u >= 1) continue; const e = u * u, qx = (12 + f.x) / 2 + 20, qy = Math.min(10, f.y) - 6, px = (1 - e) * (1 - e) * 12 + 2 * (1 - e) * e * qx + e * e * f.x, py = (1 - e) * (1 - e) * 10 + 2 * (1 - e) * e * qy + e * e * f.y;   /* 씀: 동전 하나가 HUD에서 긁은 칸으로 */
      ctx.globalAlpha = 1 - u * 0.5; P.iconC('gold', Math.round(px), Math.round(py), 1, true); ctx.globalAlpha = 1; }
    if (S.sfly) S.sfly = S.sfly.filter(f => S.t - f.t0 < 0.3);
  }
  // ───── 아래: 복권 기계
  const WHY = { draw: '카드를 마저 고르세요', on: '카드를 마저 고르세요', max: '이번 웨이브는 다 긁었어요(6번)', gold: '골드가 모자라요', cap: '유닛이 한도를 넘었어요 · 흡수로 줄이기', pending: '카드를 먼저 고르세요', none: '유닛이 없어요' };
  const toast = (s, kind) => sysToast(s, kind || 'warn');   /* v6.74 B-168: 막힘 이유 = 경고 토스트(정보는 'info') */
  /* v6.74 B-168 시스템 글 토스트(오너 2026-12-12 16:10 · 흐름서 M-32): 0.15초 나타남(6px 아래에서) → 머묾(정보 · 좋음 1.4초 · 경고 1.6초) → 0.45초 위로 10px 오르며 사라짐 · 최대 3개 쌓임(새 것이 아래) · 같은 글 연타는 시간만 새로 + '톡'.
     장식 없는 글(외곽선 · 그라데이션 금지) — 종류는 글 색으로만, 바탕 = 그린 둥근 띠 하나(FX6T pill, GPT 모델 gpt-image-2 · tools/roul_sheet5.py). S.banner 는 마지막 토스트(시험 · 첫 판 안내가 읽음) */
  const TCOL = { info: '#ffffff', good: '#f2d27a', warn: '#ff9b8f' }, T_IN = 0.15, T_OUT = 0.45;
  function sysToast(s, kind, dl, key) { if (!s) return; if (S.modal && S.modal.type === 'result') return; dl = dl || 0; kind = TCOL[kind] ? kind : 'info'; const L = S.toasts || (S.toasts = []), hold = kind === 'warn' ? 1.6 : 1.4;   /* B-230: key = same-kind lines share one row (text replaced) · nothing over result */
    const q0 = L.find(q => (key ? q.k === key : q.s === s) && S.t - q.t0 < T_IN + q.hold); if (q0) { q0.s = s; q0.t0 = S.t - T_IN; q0.pk = S.t; } else { L.push({ s, kind, t0: S.t + dl, hold, slot: 0, ps: 0, st: S.t, k: key }); const live = L.filter(q => S.t - q.t0 < T_IN + q.hold); if (live.length > 3) live[0].t0 = S.t - T_IN - live[0].hold; }   /* 넘치면 가장 오래된 것 바로 사라짐 단계로 */
    S.banner = { s, t0: S.t + dl, col: TCOL[kind] }; }
  if (window.FX6T) P.img(FX6T.src); if (window.FX6L) P.img(FX6L.src);   /* 첫 토스트 · 첫 룰렛 전에 미리 불러옴(1차 검토: 360 로비 첫 토스트 바탕이 안 보임) */
  function toastPill(x, y, w, h, al) { const F = window.FX6T, im = F && P.img(F.src); if (!im) return false; const b = F.box.pill, cap = b[3] / 2, dc = h / 2, ctx = P.ctx, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = al;
    ctx.drawImage(im, b[0], b[1], cap, b[3], x, y, dc, h); ctx.drawImage(im, b[0] + cap, b[1], b[2] - cap * 2, b[3], x + dc, y, w - dc * 2 + 0.5, h); ctx.drawImage(im, b[0] + b[2] - cap, b[1], cap, b[3], x + w - dc, y, dc, h); ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = 1; return true; }   /* 둥근 띠 3조각(양 끝 반원 · 가운데 늘림) */
  function drawToasts() {
    const L = S.toasts; if (!L || !L.length) { if (S.banner && S.t - S.banner.t0 > 2.2) S.banner = null; return; }
    if (UIG && (S.bw || S.modal && S.modal.type === 'reward')) { const d = S.t - (S.toastHT || S.t); L.forEach(q => { q.t0 += d; q.st += d; }); S.toastHT = S.t; if (S.banner) S.banner.t0 += d; return; } S.toastHT = 0;   /* 2026-12-25: 승리 · 버팀 창 위(웨이브 판 테 · 큰 제목)에 겹치던 알림 → 창이 닫힌 뒤에 이어서 보임 */
    S.toasts = L.filter(q => S.t - q.t0 < T_IN + q.hold + T_OUT); if (S.banner && !S.toasts.some(q => q.s === S.banner.s)) S.banner = null; if (!S.toasts.length) return;
    const ctx = P.ctx, menu = S.screen === 'lobby' || S.screen === 'mast' || S.screen === 'tree' || S.screen === 'codex' || !G;
    const by = menu ? (S.screen === 'lobby' && !S.lob ? Math.round(H * 0.69 - 40) : S.screen === 'mast' ? H - 36 : Math.round(H * 0.5)) : S.modal ? FY + 16 : UIG && S.tab === 'shop' ? BOT - Math.max(0, Math.min(FH - 46, SHOP_NEED - (H - BOT - TABH))) - 24 : G.phase === 'battle' ? FY + Math.round(FH * 0.3) : FY + FH - 36;   /* 자리: 로비 = 게임 시작 단추 위 · 숙련 = 아래 · 그 밖 메뉴 = 가운데 · 준비 중 = 전장 아래 끝 위(카드 판 · 단추를 가리지 않음) · 전투 중 = 전장 위쪽 3분의 1 */
    const n = S.toasts.length, one = !menu && !!S.modal, dm = one && S.toastMT ? S.t - S.toastMT : 0, cur = one ? S.toasts.findIndex(q => q.kind === 'warn') : -1; S.toastMT = one ? S.t : 0;   /* 2026-12-26 v7.86~87: 창이 떠 있을 때 알림이 쌓이면 화면 밖 · 위 숫자 줄 · 창 제목을 덮었음 → 그 창에서 누른 결과(경고)만 하나씩 보이고, 안내는 시간을 멈춘 채 기다렸다 창이 닫히면 나옴 */
    S.toasts.forEach((q, i) => { if (one && i !== cur) { q.t0 += dm; q.st += dm; return; } const slot = one ? 0 : n - 1 - i; if (slot !== q.slot) { q.ps = q.ps + (q.slot - q.ps) * Math.min(1, (S.t - q.st) / 0.12); q.slot = slot; q.st = S.t; } const so = (q.ps + (q.slot - q.ps) * Math.min(1, (S.t - q.st) / 0.12)) * 21;   /* B-224 줄 간격 18 → 21(띠 16 + 맥박 1.04배에도 안 겹침) · 먼저 것은 0.12초에 한 줄 위로 밀려 올라감 */
      const age = S.t - q.t0; if (age < 0) return; const e = Math.min(1, age / T_IN), fo = age > T_IN + q.hold ? (age - T_IN - q.hold) / T_OUT : 0, al = age < T_IN ? 1 - Math.pow(1 - e, 2) : 1 - fo, dy = age < T_IN ? (1 - (1 - Math.pow(1 - e, 3))) * 6 : -10 * fo;
      const pk = q.pk && S.t - q.pk < 0.12 ? 1 + 0.04 * Math.sin((S.t - q.pk) / 0.12 * Math.PI) : 1, w = Math.min(W - 8, P.tw(q.s) + 22) * pk, h = 16 * pk, x = W / 2 - w / 2, y = by - so + dy - (h - 16) / 2;
      toastPill(x, y, w, h, Math.max(0, al) * (menu ? 0.94 : 0.86)); ctx.globalAlpha = Math.max(0, al); P.text(q.s, W / 2, y + 4 + (h - 16) / 2, TCOL[q.kind], { a: 'c', ol: true }); ctx.globalAlpha = 1; });
  }
  /* B-071 ① 칸 뒤집기 자세: 눌림(0~0.08) → 세로축 뒤집기 + 들림(0.08~0.26) → 결과별(꽝 = 더 들렸다 '착' · 꽝→금화 = 꽝 0.12초 뒤 한 번 더 뒤집혀 금화 · 그 밖 = 내려앉음). null = 끝남 */
  const LK_HOLD = 0.15, LK_FLY = 0.26;   /* B-072 행운 적중 뜸 · 찍은 그림이 단추로 날아가는 시간 */
  const HOLD = [0, 0.2, 0.3, 0.45, 0.6];   /* B-071 ④ 유닛 등급별 뜸(초): 일반 없음 · 희귀 · 영웅 · 전설 · 신화 — 폭이 0인 순간 멈추고 등급색 빛이 새어 나옴 */
  function flipPose(a, K) {
    if (a < 0.08) { const s = 1 - 0.06 * a / 0.08; return { sx: s, sy: s, face: 'cover' }; }
    if (K.hold && a >= 0.19) { if (a < 0.19 + K.hold) { const h = (a - 0.19) / K.hold, tr = K.g >= 2 ? Math.sin(a * 90) * 0.012 * h : 0; return { sx: 0.05 + 0.03 * h, sy: 1.0 + 0.04 * h + tr, face: 'cover', hold: h }; } a -= K.hold; }   /* 뜸 동안 얇은 띠로 멈춤(영웅부터 떨림) → 뒤는 평소대로 */
    if (K.unit && a >= 0.3) { if (a < 0.5) { const v = (a - 0.3) / 0.2, pk = 1.12 + 0.025 * K.g, s = v < 0.35 ? 1.06 + (pk - 1.06) * v / 0.35 : pk - (pk - 1) * easeO((v - 0.35) / 0.65); return { sx: s, sy: s, face: 'front' }; } return null; }   /* 유닛: 튀어 오름(등급이 높을수록 크게) */
    if (a < 0.3) { const u = (a - 0.08) / 0.22, l = 0.94 + 0.12 * easeO(u); return { sx: Math.max(0.04, Math.abs(Math.cos(Math.PI * u))) * l, sy: l, face: u < 0.5 ? 'cover' : K.conv ? 'blank' : 'front' }; }
    if (K.conv) { if (a < 0.46) return { sx: 1.06, sy: 1.06, face: 'blank' }; if (a < 0.62) { const v = (a - 0.46) / 0.16; return { sx: Math.max(0.04, Math.abs(Math.cos(Math.PI * v))) * 1.06, sy: 1.06, face: v < 0.5 ? 'blank' : 'front' }; }
      if (a < 0.8) { const v = (a - 0.62) / 0.18, s = v < 0.35 ? 1.06 + 0.1 * v / 0.35 : 1.16 - 0.16 * easeO((v - 0.35) / 0.65); return { sx: s, sy: s, face: 'front' }; } return null; }
    if (K.bl) { if (a < 0.38) { const s = 1.06 + 0.06 * easeO((a - 0.3) / 0.08); return { sx: s, sy: s, face: 'front' }; }   /* 꽝: 더 들렸다가 '착' — 짧게 납작해졌다(가로 1.08 · 세로 0.9) 돌아옴 */
      if (a < 0.58) { const v = (a - 0.38) / 0.2; if (v < 0.22) { const w = v / 0.22; return { sx: 1.12 - 0.04 * w, sy: 1.12 - 0.22 * w, face: 'front' }; } const w = easeO((v - 0.22) / 0.78); return { sx: 1.08 - 0.08 * w, sy: 0.9 + 0.1 * w, face: 'front' }; } return null; }
    if (K.gold) { if (a < 0.5) { const v = (a - 0.3) / 0.2, s = v < 0.3 ? 1.06 - 0.14 * v / 0.3 : v < 0.6 ? 0.92 + 0.24 * (v - 0.3) / 0.3 : 1.16 - 0.16 * easeO((v - 0.6) / 0.4); return { sx: s, sy: s, face: 'front' }; } return null; }   /* 금화: 0.92로 움츠렸다 1.16으로 튐 */
    if (a < 0.4) { const s = 1.06 - 0.06 * easeO((a - 0.3) / 0.1); return { sx: s, sy: s, face: 'front' }; } return null;
  }
  /* 칸 위 효과(전장 위에 그림): 꽝 검은 연기 · 꽝→금화 연기 빨려 듦 + 반짝 · 금화가 HUD 골드로 날아가 닿으면 골드 칸 번쩍 + 초록 +n */
  function drawCellFx() {
    const ctx = P.ctx;
    if (G.phase === 'prep') for (const j in S.cellK) { const K = S.cellK[j], a0 = S.cellA[j]; if (a0 != null && K.gold) { const a = S.t - a0 - (K.hold || 0), r = cellRect(+j); if (a >= 0.36 && a < 0.7) { const k = (a - 0.36) / 0.34, g = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7, L = Math.round(1 + g * (K.big ? 4 : 2));   /* 금화 칸 반짝(금화 10이 더 큼) */
          for (const [sx, sy] of (K.big ? [[r.x + 4, r.y + 5], [r.x + r.s - 5, r.y + 8], [r.x + 6, r.y + r.s - 14], [r.x + r.s - 7, r.y + r.s - 12]] : [[r.x + 6, r.y + 6], [r.x + r.s - 8, r.y + r.s - 14]])) { ctx.globalAlpha = Math.max(0, g); P.rect(sx - L, sy, L * 2 + 1, 1, '#fff3c4'); P.rect(sx, sy - L, 1, L * 2 + 1, '#fff3c4'); P.rect(sx, sy, 1, 1, '#fff'); } ctx.globalAlpha = 1; } continue; }
      if (a0 == null || !K.bl) continue; const a = S.t - a0, r = cellRect(+j), cx = r.x + r.s / 2, cy = r.y + r.s / 2;
      if (!K.conv) { const d = K.rep ? 0.4 : 0.6, n = K.rep ? 5 : 9, k = (a - 0.4) / d; if (k < 0 || k >= 1) continue;   /* 두 번째 꽝부터 짧게(E5) */
        for (let q = 0; q < n; q++) { const ang = -Math.PI / 2 + (rr(q * 3.1 + +j) - 0.5) * 2.4, sp = 8 + rr(q * 5.7 + +j) * 14, e = easeO(k), sz = Math.round(3 + rr(q * 1.7 + +j) * 2 + k * 4), x = Math.round(cx + Math.cos(ang) * sp * e * 1.2 - sz / 2), y = Math.round(cy + 4 + Math.sin(ang) * sp * e - k * 14 - sz / 2);   /* 연기 한 알 = 어두운 몸 + 밝은 윗가장자리 */
          ctx.globalAlpha = (1 - k * k) * 0.8; P.rect(x, y, sz, sz, ['#3a3442', '#24202a', '#4a4452'][q % 3]); P.rect(x + 1, y, sz - 2, 1, '#6a6472'); }
        ctx.globalAlpha = 1; continue; }
      if (a >= 0.22 && a < 0.6) { const k = a < 0.46 ? easeO((a - 0.22) / 0.24) : 1 - easeO((a - 0.46) / 0.14);   /* 꽝 연기가 퍼지다가 거꾸로 빨려 들어감 */
        for (let q = 0; q < 8; q++) { const ang = q / 8 * 6.283 + 0.4, d = k * (9 + rr(q * 2.3 + +j) * 8); ctx.globalAlpha = 0.8 * Math.min(1, k * 2); P.rect(Math.round(cx + Math.cos(ang) * d - 1), Math.round(cy + Math.sin(ang) * d * 0.8 - 1), 3, 3, ['#4a4452', '#2b2631'][q % 2]); } ctx.globalAlpha = 1; }
      if (a >= 0.62 && a < 1.02) { const k = (a - 0.62) / 0.4, g = k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7, L = Math.round(1 + g * 4);   /* 금화 반짝: 가장자리 별 4개 */
        for (const [sx, sy] of [[r.x + 4, r.y + 5], [r.x + r.s - 5, r.y + 8], [r.x + 6, r.y + r.s - 14], [r.x + r.s - 7, r.y + r.s - 12]]) { ctx.globalAlpha = Math.max(0, g); P.rect(sx - L, sy, L * 2 + 1, 1, '#fff3c4'); P.rect(sx, sy - L, 1, L * 2 + 1, '#fff3c4'); P.rect(sx, sy, 1, 1, '#fff'); } ctx.globalAlpha = 1; } }
    for (const j in S.cellK) { const K = S.cellK[j], a0 = S.cellA[j]; if (!K.unit || K.g < 3 || a0 == null) continue; const ar = S.t - a0 - K.hold; if (ar >= 0.19 && ar < 0.29) { ctx.globalAlpha = (1 - (ar - 0.19) / 0.1) * 0.85; P.rect(0, 0, W, H, '#fff'); ctx.globalAlpha = 1; } }   /* B-071 ④ 전설부터 앞면 순간 화면 전체 흰 번쩍 0.1초 */
    for (const f of S.cfly) { const u = S.t - f.t0; if (u < 0) continue;
      if (u < 0.5) { const t = u / 0.5, e = 0.3 * t + 0.7 * t * t, hx = 12, hy = 10, qx = Math.max(f.x0, hx) + 34, qy = (f.y0 + hy) / 2, x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * qx + e * e * hx, y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * qy + e * e * hy;   /* 위로 볼록한 곡선, 끝에 빨라짐 */
        P.iconC('gold', Math.round(x), Math.round(y), f.lk ? 2 : 1, true); }
      else { const v = u - 0.5; if (v < 0.2) { ctx.globalAlpha = 1 - v / 0.2; P.frame(4, 3, 56, 14, '#fff3c4'); P.frame(3, 2, 58, 16, '#f2c84b'); ctx.globalAlpha = 1; }
      } }
    S.cfly = S.cfly.filter(f => S.t - f.t0 < 1.45);
  }
  /* B-072 행운(09_연출흐름서 M-02): 찍은 그림이 단추로 날아감 · 걸려 있는 동안 안 긁은 칸 위로 옅은 클로버 빛 · 적중(단추 → 칸 빛줄 · 클로버 문장 팡 · '행운! ×2' · 이중 테 · 칸에 남는 클로버 자국 · 하늘 문장 · 금화 HUD '행운') · 빗나감(배지가 흔들리다 흐려지며 떨어짐) */
  function drawLuckFx() {
    const ctx = P.ctx, GR = '#7ed06a', GL = '#bff0a8', B = S.luckBtn, pop = (cx, cy, sc, f) => { ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); f(); ctx.restore(); };
    { const PM = S.pushMiss; if (PM && (PM.tk !== G.ticket || G.ticket.done || G.ticket.cells[PM.i].open)) S.pushMiss = null; else if (PM && !(S.luckFx && S.luckFx.push && !S.luckFx.hit && S.t - S.luckFx.t0 < 1.2)) { const c = cellRect(PM.i); P.rect(c.x - 1, c.y - 1, c.s + 2, c.s + 2, C.line); drawCk(c.x, c.y, c.s); P.inset(c.x + c.s - 18, c.y + 1, 17, 17); P.icon(D.FAM[PM.sym] ? D.FAM[PM.sym].sym : PM.sym, c.x + c.s - 15, c.y + 4, 1, true); P.icon('peek', c.x + c.s - 27, c.y + 2, 1, true); } }   /* v6.51 세 번째 밀기 빗나감: 칸은 덮인 채, 귀퉁이에 본 그림이 작게 남음(이 복권이 끝날 때까지 = 다음 긁기 판단에 씀) */
    const CD = S.luckCds; if (CD && G.phase === 'prep' && G.ticket && !G.ticket.done && !S.modal) { const rk = S.luckRdy ? S.t - S.luckRdy.t0 : 9, isC = i => CD.some(q => q.j === i);   /* v6.51 B-100 세 번째 밀기 후보(M-02b ②): 켜진 뒤 0.3초부터 후보 칸에 클로버 테가 0.05초 간격으로 차례로 · 1.2초 주기 숨 쉼 / 고르는 중 = 후보만 밝고 나머지 어둡게 + 후보 칸 가운데 클로버 + 한 줄 */
      if (S.luckPick) { const pa = Math.min(1, (S.t - S.luckPick.t0) / 0.12); for (let i = 0; i < G.ticket.n; i++) if (!isC(i)) { const r = cellRect(i); ctx.globalAlpha = 0.5 * pa; P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, '#140f19'); } ctx.globalAlpha = 1;
        const r0 = cellRect(0), r2 = cellRect(2), hx = r0.x - 3, hw = r2.x + r2.s + 3 - hx; P.inset(hx, r0.y - 19, hw, 15); P.text('어느 칸을 밀까요?', Math.round(hx + hw / 2), r0.y - 16, '#e8ffd8', { a: 'c', ol: 'full' }); }   /* 등급 확률 줄 위에 민무늬 판을 덮고 한 줄 */
      CD.forEach((q, n) => { const r = cellRect(q.j), ap = rk - 0.3 - n * 0.05; if (ap < 0) return; const br = S.luckPick ? 1 : 0.8 + 0.2 * Math.sin(S.t * 5.2); ctx.globalAlpha = Math.min(1, ap / 0.1) * br; P.frame(r.x - 1, r.y - 1, r.s + 2, r.s + 2, GR); P.frame(r.x - 2, r.y - 2, r.s + 4, r.s + 4, GL); P.frame(r.x - 3, r.y - 3, r.s + 6, r.s + 6, GR);
        if (S.luckPick) { ctx.globalAlpha = 0.35 + 0.25 * Math.sin(S.t * 6); P.rect(r.x, r.y, r.s, r.s, '#e8ffd8'); ctx.globalAlpha = 1; P.iconC('clover', r.x + 7, r.y + 7, 1, true); } else { ctx.globalAlpha = Math.min(1, ap / 0.1); P.iconC('clover', r.x + 7, r.y + 7, 1, true); } ctx.globalAlpha = 1; }); }
    const LC = S.luckClose; if (LC && B) { const u = (S.t - LC.t0) / 0.12; if (u >= 1) S.luckClose = null; else if (u >= 0) { const e = u * u, w = LC.w * (1 - e * 0.85), h = LC.h * (1 - e * 0.85), x = LC.x + (B.x - LC.x - LC.w / 2) * e + (LC.w - w) / 2, y = LC.y + (B.y - LC.y - LC.h / 2) * e + (LC.h - h) / 2;   /* 팝업이 단추 쪽으로 접히며 사라짐(0.12초) · 고른 그림은 1.2배로 튐 */
        ctx.globalAlpha = 0.5 * (1 - u); P.rect(0, 0, W, H, '#0b0810'); ctx.globalAlpha = 1 - u * 0.6; P.panel(Math.round(x), Math.round(y), Math.round(w), Math.round(h), '#3b3142'); ctx.globalAlpha = 1; pop(LC.cx, LC.cy, 1.2 + 0.3 * Math.sin(u * Math.PI), () => { P.rect(LC.cx - 11, LC.cy - 11, 22, 22, '#5a4a22'); P.frame(LC.cx - 11, LC.cy - 11, 22, 22, GR); P.iconC(D.FAM[LC.k] ? D.FAM[LC.k].sym : LC.k, LC.cx, LC.cy, 2, true); }); } }
    const LS = S.luckSet; if (LS && B) { const u = (S.t - LS.t0) / LK_FLY; if (u >= 0 && u < 1) { const e = u * u * (3 - 2 * u), x = LS.x0 + (B.x - 6 - LS.x0) * e, y = LS.y0 + (B.y - LS.y0) * e - Math.sin(u * Math.PI) * 26;   /* 고른 그림이 단추 쪽으로 접혀 날아감 */
        for (let q = 1; q <= 5; q++) { const v = Math.max(0, u - q * 0.05), ex = v * v * (3 - 2 * v); ctx.globalAlpha = 0.5 * (1 - q / 6); P.rect(Math.round(LS.x0 + (B.x - 6 - LS.x0) * ex) - 1, Math.round(LS.y0 + (B.y - LS.y0) * ex - Math.sin(v * Math.PI) * 26) - 1, 3, 3, q % 2 ? GL : GR); }
        ctx.globalAlpha = 1; pop(x, y, 2 - u, () => P.iconC(D.FAM[LS.k] ? D.FAM[LS.k].sym : LS.k, Math.round(x), Math.round(y), 1, true)); } }
    if (G.luck && G.phase === 'prep' && G.ticket && !G.ticket.done && !S.deal) { const ph = (S.t % 1.5) / 0.7; if (ph < 1) { const r0 = cellRect(0), r8 = cellRect(8), X0 = r0.x - 20, X1 = r8.x + r8.s + 20, bx = X0 + (X1 - X0) * ph;   /* 걸려 있는 동안: 안 긁은 칸 위로 옅은 클로버 빛이 1.5초마다 한 번 지나감 */
        G.ticket.cells.forEach((c, i) => { if (c.open) return; const r = cellRect(i); ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.s, r.s); ctx.clip(); ctx.globalAlpha = 0.16 * Math.sin(ph * Math.PI); ctx.fillStyle = GL; ctx.beginPath(); ctx.moveTo(bx - 6, r.y + r.s); ctx.lineTo(bx + 4, r.y + r.s); ctx.lineTo(bx + 14, r.y); ctx.lineTo(bx + 4, r.y); ctx.closePath(); ctx.fill(); ctx.restore(); }); } }
    for (const j in S.cellK) { const K = S.cellK[j], a0 = S.cellA[j]; if (!K.lk || a0 == null) continue; const r = cellRect(+j), fa = S.t - a0 - 0.19 - (K.hold || 0); if (fa < 0.4) continue; ctx.globalAlpha = 1; P.iconC('clover', r.x + 7, r.y + 7, 1, true); ctx.globalAlpha = 1; }   /* 칸에 남는 클로버 자국(이 복권이 끝날 때까지) */
    const f = S.luckFx; if (f) { const u = S.t - f.t0, c = cellRect(f.i), mx = c.x + c.s / 2, my = c.y + c.s / 2;
      if (f.hit) { const K = S.cellK[f.i] || {}, fT = 0.19 + (K.hold || 0), k = u - fT;
        const bu = u - (fT - 0.2); if (bu >= 0 && bu < 0.22) { const v = Math.min(1, bu / 0.2), e = easeO(v), x = f.bx + (mx - f.bx) * e, y = f.by + (my - f.by) * e;   /* 단추의 배지가 빛줄기처럼 칸으로 날아가 박힘(단추와 칸이 이어져 보이게) */
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.globalAlpha = 0.5 * (1 - v * 0.5); ctx.strokeStyle = GR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.bx + (mx - f.bx) * Math.max(0, e - 0.35), f.by + (my - f.by) * Math.max(0, e - 0.35)); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
          P.iconC(D.FAM[f.sym] ? D.FAM[f.sym].sym : f.sym, Math.round(x), Math.round(y), 1, true); }
        if (k >= 0 && k < 1.2) { const pk = k < 0.12 ? 0.6 + 0.8 * easeO(k / 0.12) : k < 0.25 ? 1.4 - 0.3 * easeO((k - 0.12) / 0.13) : 1.1, al = k < 0.85 ? 1 : 1 - (k - 0.85) / 0.35;   /* 판정: 큰 클로버 문장 0.6 → 1.4 → 1.1 팡 + '행운! ×2' + 클로버 · 금 이중 테 */
          if (k < 0.08) { ctx.globalAlpha = (1 - k / 0.08) * 0.8; P.rect(c.x, c.y, c.s, c.s, '#f4ffe8'); }
          ctx.globalAlpha = al; P.frame(c.x - 1, c.y - 1, c.s + 2, c.s + 2, GR); P.frame(c.x - 2, c.y - 2, c.s + 4, c.s + 4, '#f2c84b'); P.frame(c.x - 3, c.y - 3, c.s + 6, c.s + 6, GR);
          if (k < 0.5) { const v = k / 0.5; ctx.globalAlpha = 1 - v; for (let q = 0; q < 4; q++) { const a = q * 1.5708 + 0.785, d = c.s * 0.35 + easeO(v) * 16; pop(mx + Math.cos(a) * d, my + Math.sin(a) * d, 1, () => P.iconC('clover', Math.round(mx + Math.cos(a) * d), Math.round(my + Math.sin(a) * d), 1, true)); } }   /* 네 귀퉁이로 작은 클로버가 튐 */
          if (k < 0.4) { const q = k < 0.25 ? 0 : easeO((k - 0.25) / 0.15), ex = mx + (c.x + 7 - mx) * q, ey = my - 2 + (c.y + 7 - my + 2) * q; ctx.globalAlpha = 0.95; pop(ex, ey, pk * (1 - q * 0.67), () => P.iconC('clover', Math.round(ex), Math.round(ey), 3, true)); }   /* 클로버 문장 팡 → 칸 왼쪽 위 자국 자리로 줄어들어 들어감(그 뒤 결과 그림이 그대로 보임) */
          ctx.globalAlpha = al; const lt = f.push ? '3개!' : '행운 ×2', big = P.tw(lt, 'big') <= c.s - 4, ty = (f.push ? c.y + Math.round(c.s / 2) - 6 : c.y + 3) + (k < 0.2 ? (1 - k / 0.2) * 4 : 0); P.text(big ? lt : f.push ? '3!' : '×2', Math.round(mx + (big ? 0 : 6)), Math.round(ty), '#f2c84b', { a: 'c', f: 'big', ol: 'full' });   /* 칸 안 위쪽(아래쪽은 그림 이름). 칸이 작으면 '×2'만 */ ctx.globalAlpha = 1; } }
      else if (f.push) { const k = u - 0.3;   /* v6.51 B-100 세 번째 밀기 빗나감(M-02b): 0~0.3초 칸이 밀렸다 돌아오며 클로버 빛이 새어 나옴(성공과 같은 뜸) → 그림이 반투명으로 드러남 · 테가 회색으로 흐려지며 떨어짐 · '빗나감' · 그 칸은 덮인 채 그림이 보이는 칸(미리 본 칸)으로 남음 */
        if (u < 0.3) { const sh = Math.round(Math.sin(u / 0.3 * Math.PI) * 3), pul = 0.6 + 0.4 * Math.sin(u * 40); P.rect(c.x - 1, c.y - 1, c.s + 2, c.s + 2, '#6b6252'); drawCk(c.x + sh, c.y, c.s); ctx.globalAlpha = pul; P.frame(c.x - 2 + sh, c.y - 2, c.s + 4, c.s + 4, GR); P.frame(c.x - 3 + sh, c.y - 3, c.s + 6, c.s + 6, GL); ctx.globalAlpha = 1; }
        else if (k < 0.6) { const fl = Math.min(1, k / 0.3), dy = Math.round(fl * fl * 10); ctx.globalAlpha = 0.4; P.rect(c.x, c.y, c.s, c.s, '#e9e1cf'); ctx.globalAlpha = (1 - fl) * 0.9; P.frame(c.x - 2, c.y - 2 + dy, c.s + 4, c.s + 4, '#9a96a0'); ctx.globalAlpha = 1; }   /* 그림이 반투명으로(얻은 것이 아님) · 테가 회색으로 흐려지며 떨어짐 */
        else if (k < 0.9) { const v = (k - 0.6) / 0.3, sx = Math.abs(Math.cos(v * Math.PI)); P.rect(c.x - 1, c.y - 1, c.s + 2, c.s + 2, '#6b6252'); ctx.save(); ctx.translate(mx, my); ctx.scale(Math.max(0.02, sx), 1); ctx.translate(-mx, -my); if (v < 0.5) { P.pic(cardFace(f.sym), c.x - 1, c.y - 1, c.s + 2, c.s + 2); ctx.globalAlpha = 0.5; P.iconC(D.FAM[f.sym] ? D.FAM[f.sym].sym : f.sym, Math.round(mx), Math.round(my - 3), 2, true); ctx.globalAlpha = 1; } else drawCk(c.x, c.y, c.s); ctx.restore(); }   /* 다시 뒤집혀 덮임 */
        if (k >= 0.6 && !S.pushMiss) { S.pushMiss = { i: f.i, sym: f.sym, tk: G.ticket }; S.sq.push({ n: 'card', at: S.t }); }
        if (u > 1.4) S.luckFx = null; }
      else { const k = u - 0.3, bx = f.bx - 6, by = f.by;   /* 빗나감: 칸은 원래 결과대로 · 단추의 배지가 살짝 흔들린 뒤 흐려지며 떨어짐 + '빗나감' 작게(화면 경고 없음) */
        if (u < 0.3) P.iconC(D.FAM[f.sym] ? D.FAM[f.sym].sym : f.sym, bx, by, 1, true);
        else if (k < 0.7) { const sh = k < 0.18 ? Math.sin(k * 70) * 2 * (1 - k / 0.18) : 0, fl = k < 0.18 ? 0 : (k - 0.18) / 0.52; ctx.globalAlpha = 1 - fl; pop(bx + sh, by + fl * fl * 14, 1, () => P.iconC(D.FAM[f.sym] ? D.FAM[f.sym].sym : f.sym, Math.round(bx + sh), Math.round(by + fl * fl * 14), 1, true)); if (fl > 0) { ctx.globalAlpha = fl * (1 - fl) * 2.4; P.rect(bx - 7, by - 7 + fl * fl * 14, 15, 15, '#4a4452'); }
          ctx.globalAlpha = Math.max(0, Math.min(1, (0.7 - k) / 0.25)); P.tiny('빗나감', Math.round(f.bx - 12), Math.round(f.by - 18 - k * 5), '#b8b0c8'); ctx.globalAlpha = 1; } }
      if (u > 3) S.luckFx = null; }
    if (S.luckSky) { const k = S.t - S.luckSky.t0, L = S.luckSky; if (k > 1.1) S.luckSky = null; else if (k >= 0) { const al = k < 0.15 ? k / 0.15 : k < 0.75 ? 1 : 1 - (k - 0.75) / 0.35, sc = 1.6 + 1.4 * easeO(Math.min(1, k / 0.3));   /* 전장 하늘에 클로버 문장이 열림(반투명) */
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * 0.35; ctx.fillStyle = GR; ctx.beginPath(); ctx.ellipse(L.x, L.y, 10 * sc, 6 * sc, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = al * 0.6; ctx.strokeStyle = GL; ctx.lineWidth = 1; for (let q = 0; q < 8; q++) { const a = q * 0.785 + k * 1.5; ctx.beginPath(); ctx.moveTo(L.x + Math.cos(a) * 6 * sc, L.y + Math.sin(a) * 4 * sc); ctx.lineTo(L.x + Math.cos(a) * 10 * sc, L.y + Math.sin(a) * 6.5 * sc); ctx.stroke(); } ctx.restore();
        ctx.globalAlpha = al * 0.85; pop(L.x, L.y, sc / 3 + 0.4, () => P.iconC('clover', L.x, L.y, 3, true)); ctx.globalAlpha = 1; } }
    if (S.lkLand) { S.lkLand = S.lkLand.filter(o => S.t - o.t0 < 0.7); for (const o of S.lkLand) { const k = (S.t - o.t0) / 0.7; if (k < 0) continue; ctx.globalAlpha = 1 - k; for (let q = 0; q < 4; q++) { const a = q * 1.5708 + 0.785, d = 6 + easeO(k) * 14; P.iconC('clover', Math.round(o.x + Math.cos(a) * d), Math.round(o.y + Math.sin(a) * d * 0.6), 1, true); } ctx.globalAlpha = 1; } }   /* 착지 자리에 클로버 네 잎이 퍼짐 */
    if (S.hudLuck) { const k = S.t - S.hudLuck.t0; if (k > 1.3) S.hudLuck = null; else if (k >= 0) { const pk = k < 0.2 ? 1 + 0.4 * Math.sin(k / 0.2 * Math.PI) : 1, al = k < 1 ? 1 : 1 - (k - 1) / 0.3;   /* 금화 행운: HUD 골드 칸 옆에 '행운 ×2'가 팡 */
        ctx.globalAlpha = al; P.frame(3, 2, 58, 16, GR); pop(10, 43, pk, () => { P.iconC('clover', 10, 43, 1, true); P.text('행운 ×2', 17, 38, GL, { ol: 'full' }); });   /* '+n' 글자 아래 줄(겹치지 않게) */ ctx.globalAlpha = 1; } }
  }
  function drawMachine() {
    if (G.phase !== 'prep' && S.tab) setTab(null);
    const y0 = BOT + TABH, prep = G.phase === 'prep';
    P.panel(1, BOT, W - 2, H - BOT - 1, '#3b3142', '#8a6a2e'); drawTabs(prep);
    // 확률 띠(복권 위)
    let ox = 5; for (let g = 0; g < 5; g++) { const open = g === 0 || G.has('g' + g), s = open ? gradeOdds(g).toFixed(g >= 3 ? 2 : g ? 1 : 0) + '%' : '-', w = P.tw(D.GRADES[g] + s) + 8; P.inset(ox, y0 + 4, w, 12, '#241d2b'); P.rect(ox + 1, y0 + 5, 2, 10, D.GCOL[g]); P.text(D.GRADES[g], ox + 5, y0 + 6, open ? D.GCOL[g] : '#b3a07f'); P.text(s, ox + 5 + P.tw(D.GRADES[g]) + 1, y0 + 6, open ? C.tx : '#b3a07f');   /* v6.84 B-189 ① 잠긴 등급 글 #8f7a5c(어두운 갈색 위에서 흐림) → 밝힘 */ ox += w + 1; }
    P.hit(4, y0 + 3, ox, 14, () => { S.modal = { type: 'odds' }; }, 1, '확률');
    // 복권
    const c0 = cellRect(0), rows = G.ticket.n / 3, tw = 3 * (c0.s + 2) + 6, th = rows * (c0.s + 2) + 6;
    if (!(B2 && P.nine('m_tray', 2, y0 + 17, tw + 4, th + 4))) { P.rect(4, y0 + 19, tw, th, C.line); P.rect(5, y0 + 20, tw - 2, th - 2, C.paper2); P.rect(5, y0 + 20, tw - 2, 1, C.tan3); }
    const dealing = prep && S.deal ? drawDeal() : (S.deal = null, false);
    if (D.DRAW3 && prep && !dealing) drawRoulBack();
    if (prep && G.ticket.done && !dealing && !S.modal && !G.pending.length) { if (!S.doneAt) S.doneAt = S.t; else if (S.t - S.doneAt > 2.0 && !roulBusy(S.roul && S.roul.kind === 'jack' ? 1.9 : 1.2)) { S.doneAt = 0; G.newTicket(true); } } else S.doneAt = 0;   /* 다 골랐으면 잠깐 보여 주고 새 판 — v6.24 마지막 칸 결과만 0.9초 → 안 긁은 칸 공개 1.1초 → 새 판(눌러서 넘기기 가능, B-086) */
    const RS = D.DRAW3 && B2 && G.ticket.done ? (() => { const R = S.roul, on = !!(R && R.tk === G.ticket && R.kind), d = on ? Math.max(0, Math.min(1, (S.t - (R.t0 - 0.25)) / 0.2)) : 0, sT = on ? R.end - 0.22 : 1e9, k = Math.max(0, Math.min(1, (S.t - sT) / 0.12)); return (i, c) => { if (!c.pick) return d > 0 ? { sc: 1 - 0.18 * easeO(d), al: 1 } : null; if (on && R.kind !== 'none' && S.t >= sT) return i === R.win ? { sc: 1 + 0.05 * k, al: 1 } : (R.mates || []).includes(i) ? null : { sc: 1 - 0.1 * k, al: 1 }; return null; }; })() : null;   /* v6.86 B-190 ① · B-183(회고 2026-12-13 '칸 그림의 상태로'): 공개 화면을 어둡게 누르지 않는다 — 안 고른 칸 = 0.82배(투명도 없음 — 1차 검토 '갈색 판 위 투명도도 어둡게 누른 것과 같음') · 안 고른 칸 앞면 공개는 당첨 강조가 끝난 뒤(판정 +0.62초, 1차 검토 '같은 순간이라 시선이 둘로 갈림') · 고른 탈락 칸 = 크림 그대로 0.9배(테 없음) · 당첨 칸 = 1.05배 + 테가 새 판까지 남음. 되돌리기 = autodev/snap/20261213_1203_c5 */
    for (let i = 0; i < G.ticket.n && !dealing; i++) {
      const c = G.ticket.cells[i], r = cellRect(i), K = S.cellK[i] || {}, ps = c.open && S.cellA[i] != null ? flipPose(S.t - S.cellA[i], K) : null;   /* B-071 ① 뒤집기 자세(flipPose) */
      const rs = RS && RS(i, c); if (rs) { const ctx = P.ctx, mx = r.x + r.s / 2, my = r.y + r.s / 2; ctx.save(); ctx.translate(mx, my); ctx.scale(rs.sc, rs.sc); ctx.translate(-mx, -my); ctx.globalAlpha = rs.al; }
      const ar = K.unit && S.cellA[i] != null ? S.t - S.cellA[i] - (K.hold || 0) : -1;   /* B-071 ④ 앞면이 보인 뒤 시간(0.19 = 앞면) */
      if (K.unit && K.g >= 2 && ar >= 0.19 && ar < 0.19 + (K.g >= 3 ? 1.3 : 0.8)) { const k = (ar - 0.19) / (K.g >= 3 ? 1.3 : 0.8), al = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85, cx = r.x + r.s / 2, cy = r.y + r.s / 2, R = r.s * (0.9 + 0.5 * easeO(Math.min(1, k * 3))), rot = ar * 1.6, ctx = P.ctx;   /* 영웅부터 칸 뒤 빛살이 돎(전설 · 신화는 더 길게) */
        ctx.save(); ctx.beginPath(); ctx.rect(5, y0 + 20, tw - 2, th - 2); ctx.clip(); ctx.globalAlpha = al * 0.55; ctx.fillStyle = D.GCOL[K.g]; for (let q = 0; q < 8; q++) { const t0 = rot + q * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t0 - 0.13) * R, cy + Math.sin(t0 - 0.13) * R); ctx.lineTo(cx + Math.cos(t0 + 0.13) * R, cy + Math.sin(t0 + 0.13) * R); ctx.closePath(); ctx.fill(); } ctx.restore(); }
      if (!B2) P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, ps ? '#6b6252' : C.line);   /* 뒤집히는 동안 뒤 = 칸 홈(바탕보다 어둡게, 검정은 아님) */
      const rev = G.ticket.done && !c.open && S.doneAt && S.t - S.doneAt > 0.9 && !(RS && S.roul && S.roul.tk === G.ticket && S.roul.kind && S.t < S.roul.end + 0.4);   /* 다 고른 뒤: 안 긁은 칸도 잠깐 뒤집어 보여 준다 → 처음 보여 준 구성(종류 · 개수)과 같다는 것을 눈으로 확인 */
      if (ps) { P.ctx.save(); const mx = r.x + r.s / 2, my = r.y + r.s / 2; P.ctx.translate(mx, my); P.ctx.scale(ps.sx, ps.sy); P.ctx.translate(-mx, -my); if (!B2) P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, C.line); }
      if (ps && ps.face === 'cover') { if (!drawCk(r.x, r.y, r.s)) { P.rect(r.x, r.y + r.s - 2, r.s, 2, C.silver2); P.rect(r.x, r.y, r.s, 1, '#fff'); } if (!P.img('img/ui/' + CARD_BACK + '.png')) P.text('?', r.x + r.s / 2, r.y + r.s / 2 - 8, '#6a6f86', { a: 'c', f: 'big' }); }
      else if (c.open || c.peek || rev) { const sym = K.conv ? (ps && ps.face === 'blank' ? 'blank' : 'gold5') : c.as || c.sym, fam = D.FAM[sym]; if (!P.pic(cardFace(sym), r.x - 1, r.y - 1, r.s + 2, r.s + 2)) { P.rect(r.x, r.y, r.s, r.s, c.open ? C.paper : rev ? '#8f8a7c' : '#b9b39c'); P.rect(r.x, r.y, r.s, 1, '#fff8e0'); } else if (!c.open && !(rev && RS)) { P.ctx.globalAlpha = rev ? 0.35 : 0.22; P.rect(r.x, r.y, r.s, r.s, '#3a2c22'); P.ctx.globalAlpha = 1; }   /* 2026-12-10 긁은 칸 = 시안 카드의 은막을 종이로 바꾼 그림(m_card_open) · 미리 본 칸 · 안 긁은 공개 칸은 옅게 눌러 구분 */
        const grp = fam && G.ticket.grp[sym]; if (c.open && grp) { P.frame(r.x, r.y, r.s, r.s, D.GCOL[grp.g]); P.frame(r.x + 1, r.y + 1, r.s - 2, r.s - 2, D.GCOL[grp.g]); }
        P.iconC(fam ? fam.sym : sym, r.x + r.s / 2, r.y + r.s / 2 - (B2 ? Math.round(r.s * 0.1) : 3), B2 ? Math.max(1.6, Math.min(2.5, r.s * 0.049)) : 2, true); if (c.sym === 'joker' && c.as) P.icon('joker', r.x + (B2 ? 6 : 2), r.y + (B2 ? 6 : 2), 1, true);   /* v6.86 B-190 ④ 그림이 카드의 약 40%(시안보다 작음) → 약 55% · ② 조커 표시가 카드 모서리 밖으로 삐져나옴 → 카드 안쪽으로 */
        P.text(fam ? fam.name : K.conv && sym === 'gold5' && K.core === 'refund' ? '환불' : D.SPECIAL[sym] ? D.SPECIAL[sym].name : '금화', r.x + r.s / 2, r.y + r.s - 10, '#5a4a2a', { a: 'c' });
        if (c.open && K.bl && !K.conv) { const g = S.cellA[i] == null ? 1 : Math.min(1, Math.max(0, (S.t - S.cellA[i] - 0.4) / 0.2)); if (g > 0) { P.ctx.globalAlpha = g * 0.22; P.rect(r.x, r.y, r.s, r.s, '#3a3442'); P.ctx.globalAlpha = 1; } }   /* 꽝은 안착하며 칸이 가라앉음 */
        if (c.open && c.tri && !K.conv) { const fa = S.cellA[i] != null ? S.t - S.cellA[i] - (K.hold || 0) - 0.19 : 9; if (fa >= 0.2) { const ta = (S.triA || (S.triA = {}))[i]; if (!ta || ta.n !== c.tri) S.triA[i] = { n: c.tri, t: S.t }; const k = Math.min(1, Math.min(fa - 0.2, S.t - S.triA[i].t) / 0.18), sc = k < 1 ? 0.4 + 0.6 * easeO(k) + 0.25 * Math.sin(k * Math.PI) : 1, n = S.luckFx && S.luckFx.push && S.luckFx.hit && S.t - S.luckFx.t0 < 0.19 + LK_HOLD + 0.05 ? Math.min(2, c.tri) : c.tri, live = n === 2 && !G.ticket.done && G.ticket.cells.some(x => !x.open && (x.sym === (c.as || c.sym) || x.sym === 'joker')), sm = r.s < 40, bw = sm ? 15 : 17, bh = sm ? 9 : 11, bx = r.x + r.s - bw - 1, by = r.y + 1, ctx = P.ctx, pu = live ? 0.5 + 0.5 * Math.sin(S.t * 6) : 0;   /* B-083 같은 그림 몇 칸째(1/3 · 2/3 · 3/3) — 앞면이 보인 뒤 톡 튀어나옴. 2/3이고 고를 기회가 남았으면 칸이 숨 쉼(하나 더면 전직) */
          if (live) { ctx.globalAlpha = 0.5 + 0.5 * pu; P.frame(r.x - 2, r.y - 2, r.s + 4, r.s + 4, '#f2c84b'); P.frame(r.x - 3, r.y - 3, r.s + 6, r.s + 6, '#f2c84b'); P.frame(r.x - 1, r.y - 1, r.s + 2, r.s + 2, '#fff3c4'); ctx.globalAlpha = 1; }
          ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(sc, sc); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
          P.rect(bx, by, bw, bh, n >= 3 ? '#8a6a22' : n === 2 ? '#5a3d12' : '#3b3142'); P.frame(bx, by, bw, bh, n >= 3 ? '#fff3c4' : n === 2 ? '#f2c84b' : '#cdbb98'); if (live) { ctx.globalAlpha = 0.3 * pu; P.rect(bx + 1, by + 1, bw - 2, bh - 2, '#fff3c4'); ctx.globalAlpha = 1; }
          { const tc = n >= 2 ? '#fff3c4' : '#d9cfe0'; if (sm) { P.tiny(String(Math.min(3, n)), bx + 2, by + 2, tc); P.rect(bx + 6, by + 5, 1, 2, tc); P.rect(bx + 7, by + 4, 1, 1, tc); P.rect(bx + 8, by + 2, 1, 2, tc); P.tiny('3', bx + 10, by + 2, tc); } else P.text(Math.min(3, n) + '/3', bx + bw / 2, by + 1, tc, { a: 'c' }); } ctx.restore(); } }   /* 작은 화면(칸 40 미만)은 작은 숫자 글꼴로 아이콘을 덜 가림 */
        if (c.peek && !c.open) { P.frame(r.x, r.y, r.s, r.s, '#3f7fdc'); P.icon('peek', r.x + r.s - 10, r.y + 2, 1, true); } }
      else { if (!drawCk(r.x, r.y, r.s)) P.text('?', r.x + r.s / 2, r.y + r.s / 2 - 8, '#6a6f86', { a: 'c', f: 'big' });
        if (S.blankHint && prep && !G.ticket.done) { const ix = G.ticket.cells.slice(0, i).filter(x => !x.open).length, ph = S.t - S.blankHint.t0 - ix * 0.1; if (ph >= 0 && ph < 0.3) { const al = 1 - ph / 0.3; P.ctx.globalAlpha = al * 0.25; P.rect(r.x, r.y, r.s, r.s, '#fff'); P.ctx.globalAlpha = al * 0.8; P.frame(r.x, r.y, r.s, r.s, '#fff8e0'); P.ctx.globalAlpha = 1; } } }   /* 꽝 뒤: 남은 칸이 차례로 살짝 반짝(다음 할 일) */
      if (ps) P.ctx.restore();
      if (ps && ps.hold != null) { const h = ps.hold, col = K.lk && (!K.g || S.t - S.cellA[i] - 0.19 < LK_HOLD) ? '#7ed06a' : D.GCOL[K.g || 0], cx = r.x + r.s / 2, ctx = P.ctx, pul = 0.75 + 0.25 * Math.sin(S.t * 30);   /* 뜸: 얇은 띠가 등급색으로 달아오르고 칸 테두리 밖으로 빛이 새어 나옴(뜸이 길수록 진함) */
        ctx.globalAlpha = Math.min(1, 0.4 + h) * pul; P.rect(Math.round(cx - 1), r.y - 1, 3, r.s + 2, col); P.rect(Math.round(cx), r.y + 2, 1, r.s - 4, '#fff');
        ctx.globalAlpha = (0.3 + 0.5 * h) * pul; P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, col); ctx.globalAlpha = (0.15 + 0.45 * h) * pul; P.rect(r.x + 3, r.y + 3, r.s - 6, r.s - 6, '#fff8e0'); const L = Math.round(4 + h * 10); ctx.globalAlpha = (0.3 + 0.6 * h) * pul; P.rect(Math.round(cx), r.y - 1 - L, 1, L, col); P.rect(Math.round(cx), r.y + r.s + 1, 1, L, col);   /* 띠 위아래로 빛이 새어 나감 */
        for (let q = 1; q <= 3; q++) { ctx.globalAlpha = (0.3 + 0.6 * h) * (1 - q / 4) * pul; P.frame(r.x - q * 2, r.y - q * 2, r.s + q * 4, r.s + q * 4, col); } ctx.globalAlpha = 1; }
      if (K.unit && ar >= 0.19 && ar < 0.65) { const k = (ar - 0.19) / 0.46, col = K.g ? D.GCOL[K.g] : '#fff'; P.ctx.globalAlpha = 1 - k; P.frame(r.x - 1, r.y - 1, r.s + 2, r.s + 2, col); P.frame(r.x - 2, r.y - 2, r.s + 4, r.s + 4, col); if (k < 0.25) { P.ctx.globalAlpha = (1 - k / 0.25) * 0.6; P.rect(r.x, r.y, r.s, r.s, '#fff'); } P.ctx.globalAlpha = 1; }   /* 앞면이 보인 순간 테두리 번쩍(일반 = 흰색) */
      if (rs) P.ctx.restore();
      if (prep && G.ticket.done && S.doneAt && S.t - S.doneAt > 0.35 && !roulBusy(0.3)) P.hit(r.x, r.y, r.s, r.s, () => { S.doneAt = 0; G.newTicket(true); }, 1);   /* 결과를 본 뒤 누르면 바로 새 판 */
      if (!c.open && prep && !G.ticket.done) P.hit(r.x, r.y, r.s, r.s, () => { if (D.DRAW3) { drawTap(i); return; } if (S.luckPick) { S.luckPick = null; const pr = G.luckCands().some(q => q.j === i) ? G.pushLuck(i) : null; if (pr && pr.ok) { saveT = -9; snd('card'); } return; }   /* v6.51 행운 고르는 중: 후보 칸 = 밀어 봄 · 다른 칸 = 취소 */ const g0 = G.gold, res = G.scratch(i); if (res.ok) saveT = -9;   /* 긁은 결과는 바로 저장: 1.2초 안에 새로 고침하면 긁기 전으로 돌아가 칸 하나를 공짜로 엿볼 수 있었다(2026-12-09 QA) */ if (!res.ok && res.why === 'gold') S.hudNo = { t0: S.t }; else if (!res.ok && WHY[res.why]) toast(WHY[res.why]);   /* 모자람은 띠 경고 없이 그 자리(긁기 값 · HUD 골드)만 */ else if (G.gold < g0) (S.sfly || (S.sfly = [])).push({ t0: S.t, x: r.x + r.s / 2, y: r.y + r.s / 2 }); }, 1);
    }
    if (D.DRAW3 && prep && !dealing) drawBoardState(y0, tw, th);
    if (!dealing) for (const j in S.cellK) { const K = S.cellK[j], a0 = S.cellA[j]; if (!K.unit || a0 == null || !K.g) continue; const a = S.t - a0, ar = a - K.hold, bx = 4, by = y0 + 19, ctx = P.ctx;   /* B-071 ④ 판 전체: 전설부터 뜸 동안 다른 칸이 어두워짐 · 희귀부터 앞면 순간 판 테두리가 등급색으로 번쩍 */
      if (K.g >= 3 && a >= 0.19 && ar < 0.19) { const h = Math.min(1, (a - 0.19) / 0.15); for (let i = 0; i < G.ticket.n; i++) if (i !== +j) { const r = cellRect(i); ctx.globalAlpha = 0.35 * h; P.rect(r.x - 1, r.y - 1, r.s + 2, r.s + 2, '#140f19'); } ctx.globalAlpha = 1; }
      if (ar >= 0.19 && ar < 0.19 + 0.3 + K.g * 0.1) { const k = (ar - 0.19) / (0.3 + K.g * 0.1), col = D.GCOL[K.g]; ctx.globalAlpha = (1 - k) * 0.9; P.frame(bx - 1, by - 1, tw + 2, th + 2, col); P.frame(bx - 2, by - 2, tw + 4, th + 4, col); ctx.globalAlpha = (1 - k) * 0.16; P.rect(bx, by, tw, th, col); ctx.globalAlpha = 1; } }
    // 오른쪽 칸: 긁기 값(크게) · 남은 그림/횟수 · 새 판/희귀도 · 코어
    const rx = tw + 8, rw = W - rx - 4, bot = y0 + 19 + th; let y = y0 + 19;
    if (D.DRAW3) drawBox(rx, y, rw, prep, dealing); else { const cost = G.scratchCost(), can = G.gold >= cost; P.inset(rx, y, rw, 30, '#241d2b'); P.frame(rx, y, rw, 30, can ? '#8a6a22' : '#7a2a2a'); P.text('한 칸 긁기', rx + 4, y + 2, C.dim);
    P.iconC('gold', rx + 11, y + 20, 1, true); { const nu = S.hudNo ? S.t - S.hudNo.t0 : 9, nx = nu < 0.3 ? Math.round(Math.sin(nu * 70) * 2) : 0; P.text(cost ? String(cost) : '공짜', rx + 19 + nx, y + 12, cost ? (nu < 0.3 && (nu * 12 | 0) % 2 ? '#fff' : can ? C.y : C.r) : C.g, { f: 'big', ol: 'full' }); } if (G.ticket.up) P.icon('up', rx + rw - 11, y + 3, 1, true); if (G.freeNext) P.icon('free', rx + rw - 21, y + 4, 1, true);
    if (!can && cost) P.text('모자람', rx + rw - 4, y + 18, C.r, { a: 'r' }); } y += 32;
    P.inset(rx, y, rw, 26); { const T = G.ticket, mx = T.max || 3, lf = mx - (T.picks || 0), pv = S.pickPrev; if (pv && pv.tk === T && lf < pv.lf) S.pickOff = { k: lf, t0: S.t }; S.pickPrev = { tk: T, lf };   /* B-084 남은 긁기: 이름 · 쓸 때 점이 하얗게 꺼짐 · 마지막 한 번은 숨 쉼 · 다 쓰면 이유 한 줄 */
      if (T.done && !dealing) P.text((D.DRAW3 ? ['다 골랐어요 · 다시 뽑기', '다 고름 · 다시 뽑기', '다 고름'] : [mx + '번 다 골랐어요 · 곧 새 판', '다 골랐어요 · 곧 새 판', '다 고름 · 곧 새 판']).find(m => P.tw(m) <= rw - 8) || '다 고름', rx + 4, y + 2, C.y);
      else { P.text('남은 그림', rx + 4, y + 2, C.dim); const d0 = rx + rw - 5 - mx * 6; if (!D.DRAW3) P.text('긁기', d0 - P.tw('긁기') - 2, y + 2, lf === 1 ? C.y : C.dim);
        for (let k = 0; k < mx; k++) { const px = d0 + k * 6, on = k < lf, last = on && lf === 1, po = S.pickOff && S.pickOff.k === k ? S.t - S.pickOff.t0 : 9; P.rect(px, y + 3, 5, 5, C.line); P.rect(px + 1, y + 4, 3, 3, on ? C.y : '#4a3f53');
          if (last) { const br = 0.5 + 0.5 * Math.sin(S.t * 6); P.ctx.globalAlpha = 0.25 + 0.6 * br; P.rect(px + 1, y + 4, 3, 3, '#fff3c4'); P.frame(px - 1, y + 2, 7, 7, C.y); P.ctx.globalAlpha = 1; }
          if (po >= 0 && po < 0.35) { const al = 1 - po / 0.35; P.ctx.globalAlpha = al; P.rect(px, y + 3, 5, 5, '#fff'); P.frame(px - 1 - Math.round(po * 8), y + 2 - Math.round(po * 8), 7 + Math.round(po * 16), 7 + Math.round(po * 16), '#fff3c4'); P.ctx.globalAlpha = 1; } } } }   /* 이 판에서 고를 수 있는 횟수 */
    const cnt = {}; let flipping = false; G.ticket.cells.forEach((c, i) => { let hid = !c.open; if (!hid && S.cellA[i] != null) { const p = flipPose(S.t - S.cellA[i], S.cellK[i] || {}); hid = !!(p && p.face === 'cover'); if (hid) flipping = true; } if (hid) cnt[c.sym] = (cnt[c.sym] || 0) + 1; });   /* B-096 앞면이 보인 칸만 뺀다(누르자마자 줄면 뒤집기 전에 결과가 새어 나감) */
    { const pv = S.remPrev, tk = G.ticket; if (pv && pv.tk === tk) for (const k in pv.c) if ((cnt[k] || 0) < pv.c[k]) (S.remBump || (S.remBump = {}))[k] = S.t; S.remPrev = { tk, c: cnt }; }   /* 줄어든 그림은 한 번 튐 */
    let ix = rx + 4; const keys = Object.keys(cnt).sort((a, b) => (D.FAM[b] ? 1 : 0) - (D.FAM[a] ? 1 : 0)); if (dealing) keys.length = 0; if (!keys.length && !dealing) P.text('다 긁었어요', rx + 4, y + 13, C.tx);
    for (const k of keys) { if (ix + 17 > rx + rw) break; const bu = S.remBump && S.remBump[k] != null ? S.t - S.remBump[k] : 9, bp = bu >= 0 && bu < 0.35 ? Math.sin(bu / 0.35 * Math.PI) : 0; P.icon(D.FAM[k] ? D.FAM[k].sym : k, ix, y + 13 - Math.round(bp * 3), 1, true); P.tiny(String(cnt[k]), ix + 11, y + 17, bp > 0 ? '#ffe27a' : '#fff'); if (bp > 0) { P.ctx.globalAlpha = bp * 0.7; P.frame(ix - 1, y + 12, 17, 12, '#fff3c4'); P.ctx.globalAlpha = 1; } ix += 18; } y += 28;
    const bw = D.DRAW3 ? rw : (rw - 2) >> 1, ntc = G.ticket.done || G.core('freshen') ? 0 : D.NEW_TICKET, pend = G.pending.length, dOn = D.DRAW3 && (G.ticket.on || roulBusy(0.3));   /* v6.65 B-135 ②: 새 규칙엔 행운 단추 없음(B-136 아이템으로) — 새 판이 줄을 다 씀 · 켠 동안은 새 판 못 함 */
    P.btn(rx, y, bw, 18, '새 판' + (ntc ? ' ' + ntc : ''), { col: 'blue', on: prep && G.gold >= ntc && !pend && !dealing && !S.luckPick && !dOn, fn: () => { if (prep && !pend && !dealing && !dOn) { const r = G.newTicket(); if (!r.ok) S.hudNo = { t0: S.t }; } } });
    if (D.DRAW3) { S.luckBtn = null; S.luckCds = null; S.luckPick = null; }
    else if (D.LUCK_RULE === 'push3') { /* v6.51 B-100 행운 「세 번째 밀기」(흐름서 M-02b): 같은 그림 2칸을 열기 전엔 잠김 → 열면 자물쇠가 풀리며 '팡' · 후보 칸에 클로버 테 → 누르면 후보만 밝고 나머지 어둡게 · 후보 칸을 누르면 밀어 봄 */
      const lx = rx + bw + 2, lw = rw - bw - 2, cds = prep && !pend && !dealing && !flipping ? G.luckCands() : [], rdy = cds.length > 0; S.luckBtn = { x: lx + lw / 2, y: y + 9, w: lw }; S.luckCds = rdy ? cds : null;
      if (rdy && !S.luckRdyP) { S.luckRdy = { t0: S.t }; snd('luck_set'); } S.luckRdyP = rdy; if (!rdy) S.luckPick = null;
      const rk = S.luckRdy ? S.t - S.luckRdy.t0 : 9, pk = rk < 0.24 ? 1 + 0.12 * Math.sin(rk / 0.24 * Math.PI) : S.luckPick ? 1.04 : 1, cx = lx + lw / 2, cy = y + 9;
      P.ctx.save(); P.ctx.translate(cx, cy); P.ctx.scale(pk, pk); P.ctx.translate(-cx, -cy);
      P.btn(lx, y, lw, 18, G.luckUsed ? '사용함' : '행운', { col: rdy ? 'green' : 'off', on: true, fn: () => { if (rdy) { S.luckPick = S.luckPick ? null : { t0: S.t }; snd('card'); } else if (G.luckUsed) toast('행운은 웨이브에 한 번'); else toast('같은 그림 2칸을 열면 행운을 쓸 수 있어요'); } });
      P.ctx.restore();
      if (!rdy && !G.luckUsed && rk > 0.2) P.icon('lock', lx + 3, y + 4, 1, true);   /* 잠김: 자물쇠(그림 아이콘) */
      if (rk < 0.3) { const fl = rk / 0.3; P.ctx.globalAlpha = 1 - fl; P.icon('lock', lx + 3, Math.round(y + 4 + fl * fl * 12), 1, true); P.ctx.globalAlpha = (1 - fl) * 0.9; P.frame(lx - 2, y - 2, lw + 4, 22, '#fff3c4'); P.ctx.globalAlpha = 1; }   /* 풀림: 자물쇠가 떨어지며 사라짐 · 단추 1.0 → 1.12 → 1.0 */
      if (rdy && !S.luckPick && rk >= 0.3) { const br = 0.5 + 0.5 * Math.sin(S.t * 5.2); P.ctx.globalAlpha = 0.2 + 0.45 * br; P.frame(lx - 1, y - 1, lw + 2, 20, '#bff0a8'); P.ctx.globalAlpha = 1; } }   /* 걸 수 있는 동안 단추 테가 숨 쉼 */
    else { /* 행운(옛 규칙 D.LUCK_RULE 'pick'): 그림 하나를 찍어 두고, 다음에 긁은 칸이 그 그림이면 2배(웨이브에 한 번). 찍어 두면 단추가 은은히 빛난다 */
      const lx = rx + bw + 2, lw = rw - bw - 2, lon = prep && !pend && !dealing && !flipping && !G.luckUsed && !G.ticket.done, armed = !!G.luck; S.luckBtn = { x: lx + lw / 2, y: y + 9, w: lw };
      P.btn(lx, y, lw, 18, armed ? '' : '행운', { col: G.luckUsed ? 'off' : 'green', on: lon, fn: () => { if (lon) { S.modal = { type: 'luck', t0: S.t }; snd('card'); } else if (G.luckUsed) toast('행운은 웨이브에 한 번'); } });
      if (S.blankHint && lon && !armed) { const ph = S.t - S.blankHint.t0; if (ph >= 0 && ph < 0.7) { const al = Math.sin(ph / 0.7 * Math.PI); P.ctx.globalAlpha = al * 0.9; P.frame(lx - 1, y - 1, lw + 2, 20, '#fff3c4'); P.ctx.globalAlpha = al * 0.5; P.frame(lx - 2, y - 2, lw + 4, 22, '#7ed06a'); P.ctx.globalAlpha = 1; } }   /* 꽝 뒤 다음 할 일: 행운이 한 번 숨 쉼 */
      if (lon && !armed && !S.blankHint) { const br = 0.5 + 0.5 * Math.sin(S.t * 5.2); P.ctx.globalAlpha = 0.12 + 0.3 * br; P.frame(lx - 1, y - 1, lw + 2, 20, '#bff0a8'); P.ctx.globalAlpha = 1; }   /* B-072 쓸 수 있으면 단추 테가 1.2초 주기로 숨 쉼 */
      if (armed) { const k = G.luck, gl = 0.55 + 0.45 * Math.sin(S.t * 4), ls = S.luckSet && S.luckSet.k === k ? S.t - S.luckSet.t0 : 9; if (ls >= LK_FLY) { const pk = ls < LK_FLY + 0.2 ? 1 + 0.5 * Math.sin((ls - LK_FLY) / 0.2 * Math.PI) : 1, ix = lx + 9, iy = y + 8; P.ctx.save(); P.ctx.translate(ix, iy); P.ctx.scale(pk, pk); P.ctx.translate(-ix, -iy); P.icon(D.FAM[k] ? D.FAM[k].sym : k, lx + 5, y + 4, 1, true); P.ctx.restore(); } P.text('x2', lx + lw - 4, y + 5, '#fff3c4', { a: 'r', ol: 'full' }); P.ctx.globalAlpha = gl; P.frame(lx - 1, y - 1, lw + 2, 20, '#fff3c4'); P.ctx.globalAlpha = gl * 0.5; P.frame(lx - 2, y - 2, lw + 4, 22, '#f2c84b'); P.ctx.globalAlpha = 1; }
      if (G.luckUsed) P.tiny('사용함', lx + 4, y + 7, '#cdbb98'); }
    y += 21;
       /* 희귀도 올리기는 판 밖 트리의 연구로 옮김(2026-12-02) */
    // 코어 4칸(오른쪽 칸에 자리가 있으면 여기, 없으면 아이템 줄 앞에)
    const coreSlot = (x, yy, sz, i) => { const k = G.cores[i]; P.inset(x, yy, sz, sz, k ? '#3f2d5a' : '#1b1620'); if (k) { pic('c_' + k, x + sz / 2, yy + sz / 2, sz >= 24 ? 22 : 16); if (S.ctip && S.ctip.k === k) P.frame(x, yy, sz, sz, C.p); if (S.coreBlink && S.coreBlink.k === k) { const u = S.t - S.coreBlink.t0; if (u >= 0 && u < 0.5) { P.ctx.globalAlpha = (1 - u / 0.5) * 0.4; P.rect(x, yy, sz, sz, '#fff3c4'); P.ctx.globalAlpha = 1 - u / 0.5; P.frame(x - 1, yy - 1, sz + 2, sz + 2, '#f2c84b'); P.ctx.globalAlpha = 1; } }   /* 어디서 온 효과인지 */ P.hit(x, yy, sz, sz, () => { S.ctip = { k, x: x + sz / 2, y: yy, t0: S.t }; }, 1); } };
    const csz = Math.min(26, Math.floor(rw / 4) - 1), coreRight = y + 12 + csz <= bot + 1;
    if (coreRight) { P.text('코어', rx + 2, y + 2, C.dim); P.tiny(G.cores.length + '/4', rx + 24, y + 4, '#cdbb98'); for (let i = 0; i < 4; i++) coreSlot(rx + i * (csz + 1), y + 12, csz, i); }
    if (!prep) { P.rect(rx, y0 + 19, rw, 30, 'rgba(15,11,19,0.45)'); }
    // 아이템 줄(누르면 그 자리에서 설명이 뜸 · 창을 열지 않음)
    const by = bot + 3, ih = IH; { P.inset(4, by, W - 8, ih); let x = 8; const sz = ih - 2;
      if (!coreRight) { P.text('코어', x, by + (ih - 8) / 2, C.dim); x += 20; for (let i = 0; i < 4; i++) { coreSlot(x, by + 1, sz, i); x += sz + 1; } x += 5; }
      P.text('아이템', x, by + (ih - 8) / 2, C.dim); x += 28; const ic = {}; for (const k of G.items) ic[k] = (ic[k] || 0) + 1; if (!G.items.length) P.text(['없음 · 상점 탭에서 정수로 구매', '없음 · 상점 탭에서 구매', '상점 탭에서 구매'].find(t => x + P.tw(t) <= W - 6) || '상점에서 구매',   /* v6.90 B-179 ⑤ 끊긴 문장처럼 읽힘 · v6.92: 좁은 줄(360 · 코어 칸 옆)에서 오른쪽 끝이 잘림 → 들어가는 가장 긴 글 */ x, by + (ih - 8) / 2, C.dim);   /* v6.84 B-189 ① */
      for (const k in ic) { if (x + sz > W - 6) break; const xx = x; P.inset(xx, by + 1, sz, sz, '#2d4a3a'); { const iu = S.ipk && S.ipk[k] != null ? S.t - S.ipk[k] : 9, lf = iu < 0.06 ? 1 : iu < 0.3 ? -2 : iu < 0.7 ? Math.round(-2 + (iu - 0.3) / 0.4 * 2) : 0, isz = Math.round((sz >= 24 ? 22 : 16) * (iu >= 0.06 && iu < 0.3 ? 1.2 : 1));   /* v6.53 M-13 공통 박자: 꺼짐 → 솟으며 밝아짐 → 제자리 */ pic(k, xx + sz / 2, by + 1 + sz / 2 + lf, isz); if (iu >= 0.06 && iu < 0.5) { P.ctx.globalCompositeOperation = 'lighter'; P.ctx.globalAlpha = Math.min(1, 1.6 * (1 - (iu - 0.06) / 0.44)); pic(k, xx + sz / 2, by + 1 + sz / 2 + lf, isz); pic(k, xx + sz / 2, by + 1 + sz / 2 + lf, isz); P.ctx.globalAlpha = 1; P.ctx.globalCompositeOperation = 'source-over'; } } if (ic[k] > 1) P.tiny(String(ic[k]), xx + sz - 5, by + sz - 5, '#fff'); if (S.itip && S.itip.k === k) P.frame(xx, by + 1, sz, sz, C.g); P.hit(xx, by + 1, sz, sz, () => { S.itip = { k, x: xx + sz / 2, y: by + 1, t0: S.t }; }, 1); x += sz + 1; } }
    // 부대 한눈에(작은 유닛을 고르기 쉽게 · 누르면 정보, 끌면 전장으로)
    const ry = by + ih + 3; { const us = landed().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv), hh = H - ry - 3, big = false, cw = Math.min(32, Math.floor((W - 8) / Math.max(8, us.length)));   /* 부대 칸: 높이 40(작은 화면 36) · 캐릭터는 전장과 같은 크기 · 화면 맨 아래에 딱 맞음 */
      us.forEach((u, i) => { const cx = 4 + i * cw; if (cx + cw > W - 3) return; P.inset(cx, ry, cw - 1, hh, S.sel === u.id ? '#4a3f53' : '#241d2b'); P.rect(cx + 1, ry + 1, cw - 3, 2, D.GCOL[u.g]); const lq = S.t - ((S.ua[u.id] || {}).land || -9), lp = lq >= 0 && lq < 0.35 ? 1 - lq / 0.35 : 0; drawUnitArt(artOf(u), cx + cw / 2 - 0.5, ry + hh - 8 - Math.round(Math.sin(Math.min(1, lq / 0.25) * Math.PI) * 3 * (lp > 0)), 'front', { t: S.t + u.id, big }); if (lp) { P.ctx.globalAlpha = lp; P.frame(cx, ry, cw - 1, hh, '#fff'); P.ctx.globalAlpha = 1; }   /* B-092 ① 착지 순간 부대 칸이 생기며 톡 튐 */ for (let k = 0; k < u.star; k++) P.rect(cx + 3 + k * 4, ry + hh - 6, 3, 3, C.y); const lh = S.lvHold && S.lvHold[u.id], lvS = String(lh && S.t < lh.at ? u.lv - lh.v : u.lv); P.tiny(lvS, cx + cw - 3 - P.tinyW(lvS), ry + hh - 7, lh && S.t >= lh.at && S.t < lh.at + 0.8 ? '#ffe27a' : '#fff'); if (lh && S.t >= lh.at && S.t < lh.at + 0.6) { const k = (S.t - lh.at) / 0.6, pp = 1 + 0.18 * Math.sin(Math.min(1, k * 3) * Math.PI); DFX('frame', cx + cw / 2, ry + hh / 2, (cw + 8) * pp, (hh + 8) * pp, 1 - k, 0, 1); DFX('burst', cx + cw - 7, ry + hh - 5, 34 + k * 20, 34 + k * 20, (1 - k) * 0.9, k * 3, 1); }   /* B-151 도시락이 닿는 순간 부대 칸 그린 테 번쩍 + 레벨 숫자 금색 */ if (prep) P.hit(cx, ry, cw - 1, hh, { unit: u.id }, 1); }); }
    if (!prep) P.rect(4, y0 + 19, tw, th, 'rgba(15,11,19,0.55)');
    { const overCap = prep && G.units.filter(u => !(S.hide[u.id] > S.t - 0.35)).length > G.cap;   /* 흡수 모드는 착지 '착'이 끝난 뒤(0.35초) 켜짐 — 착지 연출을 덮지 않게 */   /* 한도를 넘는 순간 흡수 단추가 저절로 켜진다(한 번만 · 꺼도 다시 켜지지 않음). 넘은 채로 전투를 시작할 수는 있다 */
      if (overCap && !S.capWas && !S.absorb && !S.modal && !G.pending.length) { S.absorb = { src: null }; S.absT = S.t; S.sel = null; S.hudNo = { t0: S.t, k: 'unit' }; }
      if (!G.pending.length && !S.modal) S.capWas = overCap;
      if (overCap) { /* B-122: r_warn 양 끝 줄무늬(약 11px)에 글자가 걸리지 않게 = 글 폭은 띠 폭 − 26 */ P.nine('r_warn', 4, y0 + 19 + th / 2 - 10, tw, 20) || P.panel(4, y0 + 19 + th / 2 - 9, tw, 18, '#5a2028', '#e2574f'); S.capTw = tw - 26; P.text(S.capMsg = ['한도 초과 · 긁기 멈춤(흡수하거나 전투)', '한도 초과 · 흡수하거나 전투', '한도 초과 · 흡수나 전투'].find(m => P.tw(m) <= tw - 26) || '한도 초과', 4 + tw / 2, y0 + 19 + th / 2 - 4, '#ffd0c8', { a: 'c' }); } }
  }
  // ───── v6.65 B-135 ② 카드 뽑기 화면(흐름서 M-30). D.DRAW3 일 때만. 룰렛 포커스 테는 프로토타입(코드 임시 그림) — B-135 ③에서 그린 시트로 바꿈
  const DWHY = { gold: '골드 부족', cap: '한도 초과', max: '다음 웨이브에', pending: '카드 먼저', phase: '' }, DWHY_L = { gold: '골드가 모자라요', cap: '유닛이 한도를 넘었어요 · 흡수로 줄이기', max: '이번 웨이브는 다 뽑았어요', pending: '카드를 먼저 고르세요' };
  const roulBusy = pad => !!(D.DRAW3 && S.roul && S.t < S.roul.end + pad);
  const roulNow = () => !!(D.DRAW3 && S.roul && S.roul.at === S.t);
  function drawBox(x, y, w, prep, dealing) {
    const T = G.ticket, on = !!(T && T.on), why = on ? '' : G.canDraw(), val = G.drawCost(), can = !why && prep && !roulBusy(0), ctx = P.ctx;   /* v6.79 B-178: 새 판 나눠 주기 연출 중에도 켤 수 있게 보임(누르면 연출을 건너뜀) */
    const nd = S.drawNo ? S.t - S.drawNo.t0 : 9, sx = nd < 0.3 ? Math.round(Math.sin(nd * 63) * 6 * (1 - nd / 0.3)) : 0, pf = S.drawOnFx ? S.t - S.drawOnFx.t0 : 9;
    const sc = pf < 0.08 ? 0.94 : pf < 0.45 ? 0.94 + 0.06 * (pf - 0.08) / 0.37 : pf < 0.67 ? 1 + 0.2 * Math.sin((pf - 0.45) / 0.22 * Math.PI) : can ? 1 + 0.02 * (1 + Math.sin(S.t * 5.24)) : 1, cx = x + w / 2, cy = y + 15;   /* 켤 수 있으면 숨 쉼(1.0 ↔ 1.04, 1.2초) · 켤 때 눌림 0.94 → 켜짐 '팡' 1.2 */
    ctx.save(); ctx.translate(cx + sx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    const rb = roulBusy(0) || !!(B2 && !on && S.roul && S.roul.kind && S.roul.tk === T && S.t < S.roul.end + 1.0); P.btn(x, y, w, 30, '', { col: on || rb ? 'green' : can ? 'gold' : 'off', on: on || can || rb });
    if (rb) { const R0 = S.roul, jd = S.t >= R0.t0; const gd = R0.gold ? '금화 +' + R0.gold : '', k0 = R0.kind; let l1 = !jd ? '여는 중…' : R0.none ? '소환 없음' : k0 === 'jack' ? '잭팟! ×3' : k0 === 'two' ? '같은 그림 ×2' : k0 === 'lunch' ? '도시락!' : '당첨!', l2 = !jd ? '고른 ' + ((R0.picked && R0.picked.length) || 3) + '장 중 1장 당첨' : R0.none ? (gd || '유닛 카드 없음') : k0 === 'lunch' ? 'Lv +' + (R0.lv || 1) : gd ? '1명 소환 · ' + gd : '1명 소환'; if (P.tw(l2) > w - 8) l2 = gd || '1명 소환'; P.text(l1, cx, y + 5, jd && (k0 === 'jack' || k0 === 'two') ? '#fff3a0' : '#fff', { a: 'c', ol: 'full' }); P.text(l2, cx, y + 17, '#e8ffd8', { a: 'c', ol: true }); }   /* v6.88 B-191 ②(v6.86 검토 '같은 2 · 잭팟도 같은 글 · 0.3초 만에 바뀌어 ×2 · +금화가 뭔지 모름'): 결과 종류별 글 + 받은 금화 · 판정 뒤 1초 더 보임 · ⑤ 전부 꽝 '이번엔 빗나감' → '소환 없음 · 금화 +n'(흐름서는 '빗나감' 순간을 없앰) */   /* B-186(플레이 테스트 2026-12-13 셋 다): 판정 전(3장째 공개 · 숨)에는 '당첨!'을 미리 띄우지 않고 규칙 한 줄 · 판정 뒤에 결과 */
    else if (on) { P.text('고르는 중 ' + T.picks + '/' + T.max, cx, y + 5, '#fff', { a: 'c', ol: 'full' }); P.text(T.picks ? (T.max > D.DRAW_PICKS ? '한 번 더 · +1장' : '다 고르면 1명 소환') : '누르면 끄기(환불)', cx, y + 17, '#e8ffd8', { a: 'c', ol: true }); }
    else { P.text('카드 ' + D.DRAW_PICKS + '장 뽑기', cx, y + 5, can ? '#fff' : '#b8aec2', { a: 'c', ol: 'full' }); if (why && why !== 'phase' && DWHY[why] && why !== 'gold') P.text(DWHY[why], cx, y + 17, '#ff9c8c', { a: 'c', ol: true }); else { const s = val ? String(val) : '공짜', tw2 = P.tw(s) + 11, ix = Math.round(cx - tw2 / 2); P.iconC('gold', ix + 4, y + 21, 1, true); P.text(s, ix + 11, y + 17, val ? (nd < 0.3 && (nd * 12 | 0) % 2 ? '#fff' : why === 'gold' ? C.r : C.y) : C.g, { ol: 'full' }); if (why === 'gold') P.text('모자람', x + w - 4, y + 17, C.r, { a: 'r' }); } }   /* 골드 부족 = 값 숫자 빨강 + '모자람'(값은 그대로 보임) */
    ctx.restore();
    if (pf >= 0.4 && pf < 0.85) { const k = (pf - 0.4) / 0.45; if (!DFX('burst', cx, y + 15, 56 + k * 60, 56 + k * 60, (1 - k) * 1.0, k * 0.8, 1)) { ctx.globalAlpha = 1 - k; P.frame(x - 2 - Math.round(k * 6), y - 2 - Math.round(k * 6), w + 4 + Math.round(k * 12), 34 + Math.round(k * 12), '#fff3c4'); ctx.globalAlpha = 1; } }   /* v6.66 켜짐 '팡' = 그린 빛살(GPT 시트) */
    P.hit(x, y, w, 30, () => {
      if (!prep || roulBusy(0)) return;
      if (dealing || S.deal) S.deal = null;   /* v6.79 B-178(QA 20261212_2320 c1): 새 판 연출 1.7초 동안 누름이 소리 · 알림 없이 버려지던 것 → 연출을 끝으로 건너뛰고 그대로 켬(섞는 그림은 연출일 뿐 — 실제 자리는 이미 정해짐) */
      if (on) { const r = G.drawOff(); if (r.ok) { saveT = -9; snd('card'); S.drawOnFx = null; } else toast('카드를 마저 고르세요'); return; }
      const r = G.drawOn(); if (r.ok) { saveT = -9; snd('coin'); S.drawOnFx = { t0: S.t }; S.roul = null; } else { S.drawNo = { t0: S.t }; snd('deny'); if (r.why === 'gold') S.hudNo = { t0: S.t }; if (DWHY_L[r.why]) toast(DWHY_L[r.why]); } }, 1, '카드 뽑기');
  }
  function drawTap(i) {
    const T = G.ticket; if (roulBusy(0)) return;
    if (!T.on) { S.drawNo = { t0: S.t }; snd('deny'); toast('먼저 카드 뽑기를 켜세요'); return; }
    const res = G.drawPick(i); if (res.ok) saveT = -9; else if (WHY[res.why]) toast(WHY[res.why]);
  }
  function roulStart(ro) {   /* v6.78 B-177(오너 2026-12-12 20:45 · 흐름서 M-30c) 룰렛 없앰: 3장째 공개(0.55초) → 숨 0.25초(같은 웨이브 두 번째 묶음부터 0.15 · 잭팟 +0.15) → ② 당첨 칸 그린 테 '팡' 한 번 + 탈락한 고른 칸 같은 프레임에 딤드 → 0.27초 뒤 소환(고르기 끝 → 소환 약 1.1초). 옮겨 다니는 포커스 · 감속 · 머뭇 · 짝 예고 · 빗나감 갈라짐 없음 — 되돌리기 = autodev/snap/20261213_1203_c1 의 js/ui5.js · js/data5.js(D.roulPlan) */
    const Tc = G.ticket.cells, again = S.roulW === G.wave && S.roulTk !== G.ticket; S.roulW = G.wave; S.roulTk = G.ticket;
    const jack = ro.win >= 0 && (ro.same || 0) >= 3, t2 = S.t + 0.55 + (again ? 0.15 : 0.25) + (jack ? 0.15 : 0), steps = ro.win >= 0 ? [{ i: ro.win, t: t2 }] : [];
    S.roul = { at: S.t, t0: t2, steps, end: t2 + 0.22, slow: null, hold: 0, win: ro.win, cand: ro.cand.slice(), none: ro.win < 0, jok: ro.jok, unit: ro.unit, picked: Tc.map((c, j) => c.pick ? j : -1).filter(j => j >= 0) };   /* end − 0.22 = ② 판정 시각(drawRoulFx sT) */
    { const R = S.roul; R.tk = G.ticket; R.same = ro.same || 0; R.lv = ro.lv || 0; R.kind = ro.win < 0 ? 'none' : ro.sym === 'lunch' ? 'lunch' : R.same >= 3 ? 'jack' : R.same >= 2 ? 'two' : 'solo'; R.mates = R.same >= 2 ? R.picked.filter(j => j !== ro.win && (Tc[j].sym === ro.sym || Tc[j].sym === 'joker')) : []; R.pair = null; R.hes = null; R.miss = null; }   /* B-135 ③ 결과별 반응(drawRoulFx): 다 다름 · 같은 2 · 같은 3(잭팟) · 도시락 · 전부 꽝 */
    S.sq.push({ n: ro.win < 0 ? 'thud' : 'build', at: t2 });   /* ② 당첨 '딩' 하나(룰렛 '딱' 줄 없앰 — E8) */
    S.dly = S.dly || [];
  }
  function roulFix() { { const R = S.roul; if (!R || R.unit == null) return; S.sumq.forEach(q => { if (q.id === R.unit) { q.at = Math.max(q.at, R.end + 0.05); S.hide[q.id] = Math.max(S.hide[q.id] || 0, q.at + 0.6); if (R.kind === 'jack') q.up = 2; else q.sub = R.kind === 'two' ? 'two' : R.miss ? 'miss' : 'solo'; } });   /* B-151 잭팟(같은 3) 소환은 전장 등장을 두 등급 위 문법으로(빛기둥 · 충격파 · 금빛) */ S.conf.forEach(c => { if (c.cell === R.win && c.t0 >= R.at) c.t0 = Math.max(c.t0, R.end); }); } }   /* 이 묶음 소환은 룰렛이 멈춘 뒤('roulette' 사건 — 같은 묶음의 'unit' 사건 바로 뒤에 옴) */
  const RFX = (n, cx, cy, w, h, al, rot, add) => fxCell(window.FX6L, n, cx, cy, w, h, al, rot, add);   /* v6.74 B-167 룰렛 가벼운 테 3단(FX6L — thinB 은테 · glint 모서리 반짝 · mid 중간 금테 · glow · ghost 잔상 · flash 멈춤 번쩍, GPT 모델 gpt-image-2 · tools/roul_sheet5.py) */
  const DFX = (n, cx, cy, w, h, al, rot, add) => fxCell(window.FX6D, n, cx, cy, w, h, al, rot, add);
  const fxCell = (F, n, cx, cy, w, h, al, rot, add) => { const im = F && P.img(F.src); if (!im || !im.width) return false; if (al <= 0) return true; const ctx = P.ctx, b = F.box[n], i = F.k[n]; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(cx, cy); if (rot) ctx.rotate(rot); ctx.globalAlpha = Math.min(1, al); if (add) ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, i * F.w + b[0], b[1], b[2], b[3], -w / 2, -h / 2, w, h); ctx.restore(); return true; };   /* v6.66 B-135 ③ 룰렛 그린 이펙트 한 칸 그리기(FX6D — 0 테 · 1 띠 · 2 빛살 · 3 잭팟 · 4 먹는 반짝 · 5 색종이) */
  const BDG = (n, cx, cy, h) => { const B = window.FX6B, im = B && P.img(B.src), b = B && B.box[n]; if (!im || !im.width || !b) return false; const w = h * b[2] / b[3], ctx = P.ctx; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, b[0], b[1], b[2], b[3], Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), h); ctx.restore(); return true; };   /* v6.66 그린 배지(×2 · ×3 · Lv+n, GPT 모델 gpt-image-2 · tools/draw_sheet5.py) */
  function drawLvB() {
    if (S.lvb) { S.lvb = S.lvb.filter(q => S.t - q.t0 < 1.3); for (const q of S.lvb) { const u = G.unit(q.id); if (!u) continue; const p = uPos(u), k = S.t - q.t0, sc = k < 0.12 ? 0.5 + 0.7 * k / 0.12 : k < 0.3 ? 1.2 - 0.2 * (k - 0.12) / 0.18 : 1; P.ctx.save(); P.ctx.globalAlpha = k < 1.0 ? 1 : 1 - (k - 1.0) / 0.3; BDG('lv' + q.v, Math.min(W - 30, p.x + 30), p.y - 14 - Math.min(1, k / 0.3) * 6, Math.round(18 * sc));   /* 머리 오른쪽(위쪽 소환 알림과 안 겹치게) */ P.ctx.restore(); } }   /* v6.66 머리 위 그린 'Lv+n' 표 — 팡 하고 떠올라 1.3초(이름표보다 위) */
  }
  function drawRoulBack() {   /* v6.86 B-183 ① 잭팟 반응을 카드 뒤 층에서(판 그림 바로 위 · 칸 그림 아래) — 2회 검토 '폭발 · 빛살이 맞은 세 카드를 하얗게 덮어 무엇이 맞았는지 안 보임'(진하기만 줄인 고침은 같은 점수) */
    const R = S.roul; if (!R || !R.kind || R.kind === 'none' || G.ticket !== R.tk) return; const a = S.t - (R.end - 0.22); if (a < 0 || a > 1.2) return;
    const big = R.kind === 'jack' || (R.kind === 'lunch' && R.same >= 3); if (!big) return;
    const ctx = P.ctx, wr = cellRect(R.win), wx = wr.x + wr.s / 2, wy = wr.y + wr.s / 2, b0 = cellRect(0), b8 = cellRect(8), bx = b0.x - 3, by = b0.y - 3, bw = b8.x + b8.s - b0.x + 6, bh = b8.y + b8.s - b0.y + 6, bcx = bx + bw / 2, bcy = by + bh / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 4, by - 4, bw + 8, bh + 8); ctx.clip();
    if (a < 1.1) { const e = Math.min(1, a / 0.35), al = a < 0.5 ? 1 : 1 - (a - 0.5) / 0.6, sz = Math.max(bw, bh) * (0.7 + 0.55 * e); DFX('jack', bcx, bcy, sz, sz, al * 0.95, a * 0.5, 1); DFX('frame', bcx, bcy, bw * 1.04, bh * 1.04, (a < 0.15 ? a / 0.15 : al), 0, 1); }   /* 뒤라서 진하게(0.45 → 0.95) — 칸 사이 틈 · 작아진 안 고른 칸 둘레로 터져 나옴 */
    if (a < 0.7) { const k = a / 0.7, sz = wr.s * (1.9 + k * 1.6); DFX('burst', wx, wy, sz, sz, (1 - k) * 0.9, a * 2.2, 1); }
    for (const [q, j] of (R.mates || []).entries()) { const r2 = cellRect(j), d2 = a - 0.25 - q * 0.08; if (d2 > 0 && d2 < 0.9) DFX('burst', r2.x + r2.s / 2, r2.y + r2.s / 2, r2.s * 2, r2.s * 2, (1 - d2 / 0.9) * 0.9, d2, 1); }
    ctx.restore();
  }
  function drawRoulFx() {   /* v6.66 B-135 ③ 결과별 반응 — 멈춘 순간(sT)부터. 흐름서 M-30 '결과별 ④ 반응' */
    const R = S.roul; if (!R || !R.kind) return; const sT = R.end - 0.22, a = S.t - sT;
    const bclip = () => { const b0 = cellRect(0), b8 = cellRect(8); P.ctx.save(); P.ctx.beginPath(); P.ctx.rect(b0.x - 3, b0.y - 3, b8.x + b8.s - b0.x + 6, b8.y + b8.s - b0.y + 6); P.ctx.clip(); };
    if (a < 0) return;   /* v6.78 B-177: ② 전에는 아무것도 안 그림(룰렛 동안 짝 예고 은테 없앰) */
    if (a > 2.2) return;
    if (R.kind === 'none') { const Sm = (window.FX6 || {}).smoke, im = Sm && P.img(Sm.src); if (G.ticket !== R.tk || a > 1.0) return; const ctx = P.ctx;   /* v6.66 전부 꽝: 고른 칸이 같이 가라앉고 그린 연기 한 번(세 칸 합쳐 한 번 — E5) */
      /* v6.78 딤드는 drawBoardState(고른 칸 0.32 · 안 고른 칸 0.6 — 어디를 골랐는지 남게, 새 판까지) */
      if (im && im.width && B2) { bclip(); }
      if (im && im.width) { const fi = Math.min(Sm.n - 1, Math.floor(a * Sm.fps * 1.3)), c0 = cellRect(R.picked[0]), c1 = cellRect(R.picked[R.picked.length - 1]), cx = (c0.x + c1.x + c1.s) / 2, cy = (c0.y + c1.y + c1.s) / 2 + 8, w = Sm.w * 0.62, h = Sm.h * 0.62; ctx.globalAlpha = a < 0.75 ? 0.9 : 0.9 * (1 - (a - 0.75) / 0.25); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, fi * Sm.w, 0, Sm.w, Sm.h, cx - w / 2, cy - h, w, h); ctx.imageSmoothingEnabled = false; if (B2) ctx.restore(); }   /* v6.86 1차 검토 '꽝 연기가 판 밖 등급 띠를 덮음' → 판 안에서만 */
      ctx.globalAlpha = 1; return; }
    const ctx = P.ctx, wr = cellRect(R.win), wx = wr.x + wr.s / 2, wy = wr.y + wr.s / 2, b0 = cellRect(0), b8 = cellRect(8), bx = b0.x - 3, by = b0.y - 3, bw = b8.x + b8.s - b0.x + 6, bh = b8.y + b8.s - b0.y + 6, bcx = bx + bw / 2, bcy = by + bh / 2;
    const big = R.kind === 'jack' || (R.kind === 'lunch' && R.same >= 3), two = R.same >= 2;
    const onB = G.ticket === R.tk; ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();   /* 판 안에서만(E10) · 새 판이 깔리면 판 위 반응은 끝 */
    if (onB) {
    /* v6.86 B-183 ① 잭팟 판 폭발 · 판 테 번쩍 · 금 빛살은 drawRoulBack(카드 뒤 층)으로 옮김 — 맞은 카드를 덮지 않고 뒤에서 터짐 */
    if (two && a < 1.3) for (const [q, j] of R.mates.entries()) { const r2 = cellRect(j), x2 = r2.x + r2.s / 2, y2 = r2.y + r2.s / 2, L = Math.hypot(x2 - wx, y2 - wy), g = Math.min(1, a / 0.25), al = a < 0.9 ? 1 : 1 - (a - 0.9) / 0.4, ex = wx + (x2 - wx) * g, ey = wy + (y2 - wy) * g;
      const TF = big ? DFX : RFX, tn = big ? 'frame' : 'mid';   /* v6.74 B-167 같은 2 = 중간 금테 · 두꺼운 금 테는 잭팟만 */
      if (L < r2.s * 1.5) { const pz = 1 + 0.08 * Math.sin(Math.min(1, a / 0.3) * Math.PI); TF(tn, (wx + x2) / 2, (wy + y2) / 2, (Math.abs(x2 - wx) + r2.s * 1.22) * pz, (Math.abs(y2 - wy) + r2.s * 1.22) * pz, al, 0, 1); TF(tn, (wx + x2) / 2, (wy + y2) / 2, Math.abs(x2 - wx) + r2.s * 1.22, Math.abs(y2 - wy) + r2.s * 1.22, al * (big ? 0.8 : 0.5), 0, 0); } else TF(tn, x2, y2, r2.s * 1.22, r2.s * 1.22, al * 0.85, 0, big ? 1 : 0);   /* B-151 붙은 칸 짝 = 두 칸을 한 그린 테로 묶음 · 떨어진 짝 = 그 칸에도 같은 테(띠는 가운데 카드를 지나 헷갈림) */
      const d2 = a - 0.25 - q * 0.08; if (d2 > 0 && d2 < 0.9) { const pp = d2 < 0.22 ? 1 + 0.25 * Math.sin(d2 / 0.22 * Math.PI) : 1; TF(tn, x2, y2, r2.s * 1.18 * pp, r2.s * 1.18 * pp, (d2 < 0.6 ? 1 : 1 - (d2 - 0.6) / 0.3), 0, 0); } }   /* 짝 칸도 같이 튐 + 그린 테(잭팟 짝 칸 빛살은 drawRoulBack) */
    if (a < 0.7) { const k = a / 0.7; if (two && big) { } else if (two) { if (a < 0.45) RFX('glint', wx, wy, wr.s * (1.25 + k * 0.3), wr.s * (1.25 + k * 0.3), (1 - a / 0.45), 0, 1); } else if (a < 0.35) { const q = a / 0.35, sz = wr.s * (0.5 + q * 0.35); RFX('flash', wr.x + wr.s - 4, wr.y + 4, sz, sz, (1 - q) * 0.8, 0, 1); } }   /* 멈춘 칸: 잭팟만 금 빛살 · v6.74 B-167 같은 2 = 모서리 반짝 · 다 다름 · 도시락 = 칸 오른쪽 위 모서리에 작은 흰 번쩍(카드 그림을 지우지 않게 — 1차 검토) */
    if (big && a > 0.15 && a < 2.0) { const k = (a - 0.15) / 1.85; ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip(); for (let l = 0; l < 2; l++) DFX('conf', bcx + (l ? 18 : -14), by + bh * (0.25 + 0.55 * k) + l * 10, bw * (l ? 0.9 : 1.05), bh * 0.8, (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3), l ? 0.3 : -0.2, 1); ctx.restore(); }   /* 금 색종이가 판 위로 떨어짐(판 안에서만) */
    if (two && a > 0.12) { const d = a - 0.12, al = d < 1.3 ? 1 : 1 - (d - 1.3) / 0.4; if (al > 0) { const pp = d < 0.12 ? 0.5 + 0.8 * (d / 0.12) : d < 0.3 ? 1.3 - 0.3 * ((d - 0.12) / 0.18) : 1, bxk = wr.x + wr.s - 13, byk = wr.y + 13;   /* '×2' · '×3' 표 — 멈춘 칸 오른쪽 위에 팡 */
      ctx.save(); ctx.globalAlpha = al; ctx.translate(bxk, byk); ctx.scale(pp, pp); if (!BDG('x' + Math.min(4, R.same), 0, 0, Math.min(28, Math.round(wr.s * 0.46)))) P.text('×' + Math.min(3, R.same), 0, -8, big ? '#fff3a0' : '#ffd84a', { a: 'c', f: 'big', ol: 'full' }); ctx.restore(); } }
    }
    ctx.restore();
    if (big && a < 1.0) { const al = a < 0.1 ? a / 0.1 : a < 0.6 ? 1 : 1 - (a - 0.6) / 0.4; DFX('beam', W / 2, 7, W + 60, 30, al, 0, 1); DFX('beam', W / 2, H - 7, W + 60, 30, al, 0, 1); DFX('beam', 7, H / 2, H + 60, 30, al, Math.PI / 2, 1); DFX('beam', W - 7, H / 2, H + 60, 30, al, Math.PI / 2, 1); if (!R.shk) { R.shk = 1; S.shake = Math.max(S.shake || 0, S.t + 0.25); } }
    if (R.kind === 'jack' && a > 0.5 && a < 1.9) { const u = R.unit != null && G.unit(R.unit); if (u) { const p = uPos(u), k = (a - 0.5) / 1.4, top = FY + 4, hh = p.y - top, al = k < 0.08 ? k / 0.08 : 1 - Math.max(0, k - 0.5) / 0.5, wd = 30 + 26 * (k < 0.15 ? 1 - k / 0.15 : 0); DFX('beam', p.x, top + hh / 2, hh, wd + 22, al * 0.6, Math.PI / 2, 1); DFX('beam', p.x, top + hh / 2, hh, wd, al, Math.PI / 2, 1); if (k < 0.35) DFX('jack', p.x, p.y - 6, 60 + k * 160, 60 + k * 160, (1 - k / 0.35) * 0.9, k, 1); } }   /* B-151 잭팟: 전장에 그린 금빛 기둥이 그 유닛 위로 내리꽂힘 + 발밑 잭팟 폭발(빛 구슬과 다르게 — 검토 지적 '가는 흰 선') */   /* B-151 잭팟: 화면 네 테두리에 그린 금빛 띠 1초 + 흔들림 — 판 밖까지 커짐 */
    if (R.kind === 'lunch') { const u = R.unit != null && G.unit(R.unit); if (u) { const p = uPos(u), tx = p.x, ty = p.y - 14;   /* 도시락: 칸에서 떠올라 가장 레벨 높은 아군에게 날아감 → 먹는 반짝 · 하트 → 머리 위 큰 'Lv +n'(0.84초) */
      if (a >= 0.08 && a < 0.66) { const k = (a - 0.08) / 0.58, e = k * k * (3 - 2 * k), x = wx + (tx - wx) * e, y = wy + (ty - wy) * e - Math.sin(e * Math.PI) * 46, sc = 2 + Math.sin(k * Math.PI) * 0.8; DFX('burst', x, y, 34, 34, 0.75, a * 6, 1); P.iconC('lunch', x, y, sc, true); }
      if (a >= 0.62 && a < 1.5) { const k = (a - 0.62) / 0.88; DFX('eat', tx, ty - 16 - k * 14, 46, 58, k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, 0, 1); if (k < 0.35) DFX('burst', tx, ty, 30 + k * 90, 30 + k * 90, 1 - k / 0.35, k, 1); }
      if (a < 1.5) P.hits.push({ x: 0, y: 0, w: W, h: H, fn: () => { }, on: true, z: 99 }); } }   /* 도시락 연출 동안 조작 잠금(오너 허락) */
  }
  function drawBoardState(y0, tw, th) {   /* 판 켜짐/꺼짐 · 룰렛 동안 후보만 밝게 */
    const T = G.ticket, R = S.roul, fx = S.drawOnFx, ctx = P.ctx, showRes = T.done && R && S.t < R.end + (R.kind === 'jack' ? 1.9 : 1.2);   /* B-151 잭팟은 판 결과를 0.7초 더 */
    if (!T.on && !showRes) { for (let i = 0; i < T.n; i++) { const rc = cellRect(i); ctx.globalAlpha = B2 ? 0.25 : 0.5; P.rect(rc.x - 1, rc.y - 1, rc.s + 2, rc.s + 2, '#140f19'); } ctx.globalAlpha = 1;
      const wy = G.canDraw(); let lb = wy === 'gold' ? '골드 부족 · 전투로 벌기' : wy === 'max' ? '이번 웨이브 뽑기 끝 · 전투!' : wy === 'cap' ? '한도 초과 · 흡수나 전투' : T.done ? '다시 뽑기를 켜세요' : '카드 뽑기를 켜세요'; if (wy && wy !== 'phase' && P.tw(lb, 'big') + 24 > tw - 8) lb = wy === 'gold' ? '골드 부족' : wy === 'max' ? '뽑기 끝' : wy === 'cap' ? '한도 초과' : lb; if (P.tw(lb, 'big') + 24 > tw - 8) lb = '뽑기를 켜세요'; const br = 0.7 + 0.3 * Math.sin(S.t * 5.24); const fb = P.tw(lb, 'big') + 24 <= tw - 8 ? 'big' : 'n', bw2 = Math.min(tw - 8, P.tw(lb, fb) + 24), bx2 = Math.round(4 + tw / 2 - bw2 / 2), by2 = Math.round(y0 + 19 + th / 2 - 10); P.nine('r_tut', bx2, by2, bw2, 20, P.modern ? 0.8 + 0.2 * br : null) || P.panel(bx2, by2, bw2, 20, '#3b3142', '#8a6a2e'); if (!P.modern) ctx.globalAlpha = br; P.text(lb, 4 + tw / 2, by2 + (fb === 'big' ? 3 : 6), '#fff', { a: 'c', f: fb, ol: P.modern ? 'full' : true });   /* 작은 화면은 작은 글꼴(띠 안에) · B-181 새 글꼴: 글은 늘 또렷하게(짙은 테) · 숨 쉬는 밝기는 띠 쪽으로 */ ctx.globalAlpha = 1; return; }   /* 안내 띠 = 그린 띠(r_tut) 위에 */
    if (T.on && fx) { const a0 = S.t - fx.t0 - 0.45; if (a0 < 0.6) for (let i = 0; i < T.n; i++) { const k = Math.min(1, Math.max(0, (a0 - i * 0.04) / 0.2)); if (k < 1) { const rc = cellRect(i); ctx.globalAlpha = (B2 ? 0.25 : 0.5) * (1 - k); P.rect(rc.x - 1, rc.y - 1, rc.s + 2, rc.s + 2, '#140f19'); } } ctx.globalAlpha = 1; }   /* 켜짐: 왼쪽 위부터 0.04초 간격 물결로 밝아짐 */
    if (!R || !T.done || S.t < R.t0 - 0.25) return;
    const sT = R.end - 0.22, d = Math.min(1, (S.t - (R.t0 - 0.25)) / 0.2), fade = 1;   /* 1차 검토(20261213_1203 c1): 딤드가 +0.87초에 풀려 '다시 고를 수 있나'로 읽힘 → 새 판이 깔릴 때까지 그대로(M-30c ⑤) */
    if (!B2) for (let i = 0; i < T.n; i++) if (R.cand.indexOf(i) < 0) { const rc = cellRect(i), pk = R.none && R.picked.indexOf(i) >= 0; if (pk && S.t < sT) continue; ctx.globalAlpha = (pk ? 0.32 : 0.6) * d * fade; P.rect(rc.x - 1, rc.y - 1, rc.s + 2, rc.s + 2, '#140f19'); }   /* 후보가 아닌 칸(꽝 · 즉시 카드 · 안 고른 칸)은 딤드 — ② 전에는 고른 유닛 카드만 밝음 */
    ctx.globalAlpha = 1;
    if (R.kind === 'jack' && S.t < sT) R.picked.forEach((j, q) => { const k = (S.t - (sT - 0.24 + q * 0.08)) / 0.22; if (k < 0 || k > 1) return; const rc = cellRect(j); RFX('glow', rc.x + rc.s / 2, rc.y + rc.s / 2, rc.s * 1.2, rc.s * 1.2, (1 - k) * (B2 ? 0.5 : 0.85), 0, 1); });   /* v6.86 1차 검토 '잭팟 판정 직전 가운데 카드가 빛에 씻김' → 0.5 */   /* M-30c 잭팟만 ② 앞 0.15초 더 숨 — 세 칸이 0.08초 간격 차례로 빛남 */
    if (S.t < sT || !R.kind) return;
    const k = S.t - sT, g = Math.min(1, k / 0.04) * fade, keep = j => j === R.win || (R.mates || []).includes(j);
    if (B2) { }   /* v6.86 B-190 ① 고른 탈락 칸 = 어둡게 누르지 않고 크림 그대로(크기 0.9배는 칸 그리기 RS) — 전부 꽝도 테 없음(1차 검토: 고른 칸 은테가 단독 당첨 은테와 같은 모양) */
    else if (R.kind !== 'none') for (const j of R.picked) if (!keep(j)) { const rc = cellRect(j), sh = Math.round(rc.s * 0.02 * g); ctx.globalAlpha = 0.6 * g; P.rect(rc.x - 1, rc.y - 1, rc.s + 2, rc.s + 2, '#140f19'); ctx.globalAlpha = 0.9 * g; P.frame(rc.x - 1 + sh, rc.y - 1 + sh, rc.s + 2 - sh * 2, rc.s + 2 - sh * 2, '#140f19'); ctx.globalAlpha = 1; }   /* ② 같은 프레임(1차 검토: 0.15초 번지면 한 박자 늦어 보임 → 0.04초): 탈락한 고른 칸 밝기 0.4 + 살짝 가라앉음(테두리 안쪽으로) — 무슨 카드였는지는 보이게(흑백 아님) */
    if (R.win < 0) return;
    const rc = cellRect(R.win), cx = rc.x + rc.s / 2, cy = rc.y + rc.s / 2, ffade = S.t > R.end + 0.4 ? Math.max(B2 ? 0.75 : 0, 1 - (S.t - R.end - 0.4) / 0.3) : 1, tier = R.kind === 'jack' || (R.kind === 'lunch' && R.same >= 3) ? 3 : R.kind === 'two' ? 2 : 1;   /* M-30c 테 단계: 1 다 다름 · 도시락 = 은테 · 2 같은 2 = 중간 금테 · 3 잭팟 = 두꺼운 금테 */
    const pop = k < 0.15 ? 1 + 0.25 * (k / 0.15) : k < 0.3 ? 1.25 - 0.25 * ((k - 0.15) / 0.15) : 1, cp = k < 0.1 ? 1 + 0.1 * (k / 0.1) : k < 0.25 ? 1.1 - 0.1 * ((k - 0.1) / 0.15) : 1;   /* 테 1.0 → 1.25 → 1.0(0.3초) · 칸 1.1배 튐 */
    ctx.save(); ctx.beginPath(); ctx.rect(-2, y0 + 13, tw + 12, th + 12); ctx.clip();   /* 판 안에서만(E10) — 판 테두리까지 6px 여유(모서리 칸 테 '팡'이 잘리지 않게) */
    if (k < 0.3) { ctx.save(); ctx.translate(cx, cy); ctx.scale(cp, cp); ctx.translate(-cx, -cy); ctx.globalAlpha = (1 - k / 0.3) * (tier >= 3 ? 0.45 : 0.3) * ffade; P.rect(rc.x, rc.y, rc.s, rc.s, '#fff8e0'); ctx.restore(); }   /* 칸이 튀며 밝아짐 */
    if (k < 0.15) RFX('glow', cx, cy, rc.s * (1.3 + 0.5 * k / 0.15), rc.s * (1.3 + 0.5 * k / 0.15), (1 - k / 0.15) * ffade, 0, 1);   /* 테 바깥 빛 번쩍 0.15초(지름 = 칸 1.3~1.8배) */
    const fs = rc.s * 1.18 * pop; ctx.globalAlpha = ffade; let drawn;
    if (tier === 3) { drawn = DFX('frame', cx, cy, fs, fs, ffade); if (drawn) DFX('frame', cx, cy, fs, fs, ffade * 0.9, 0, 1); }
    else if (tier === 2) { drawn = RFX('mid', cx, cy, fs, fs, ffade); if (drawn && k < 0.3) RFX('mid', cx, cy, fs, fs, ffade * (1 - k / 0.3) * 0.6, 0, 1); }
    else { const ta = B2 ? 1 : 0.7; drawn = RFX('thin', cx, cy, fs, fs, ffade * ta); if (drawn) { RFX('thin', cx, cy, fs, fs, ffade * ta, Math.PI); RFX('thin', cx, cy, fs, fs, ffade * (k < 0.3 ? 0.8 : B2 ? 0.8 : 0.45), Math.PI / 2, 1); if (B2) RFX('thin', cx, cy, fs * 1.04, fs * 1.04, ffade * 0.6, -Math.PI / 2, 1); }   /* v6.86 1차 검토 '다 다름 당첨 표시가 얇은 흰 테 하나라 360에서 거의 안 보임' → 진하기 0.7 → 1 · 빛 겹 0.45 → 0.8 + 한 겹 더 */   /* 2차 검토: thin 그림은 왼쪽 · 아래에 그림자가 있어 한쪽으로 치우친 흰 띠로 보임 → 180° · 90° 돌린 사본을 겹쳐 네 변을 같게 */ RFX('glint', cx, cy, fs * 1.08, fs * 1.08, (k < 0.5 ? 1 : Math.max(0.55, 1 - (k - 0.5) / 0.5)) * ffade, 0, 1); }   /* 은테 = 깨끗한 얇은 테(thin) + 빛 겹 · 네 모서리 반짝이 남아 '당첨'으로 읽히게(1차 검토: thinB는 거친 흰 사각 · 커서처럼 보임) */
    if (!drawn && !DFX('frame', cx, cy, fs, fs, ffade)) for (let q = 0; q < 4; q++) P.frame(rc.x - 1 + q, rc.y - 1 + q, rc.s + 2 - q * 2, rc.s + 2 - q * 2, q === 1 ? '#fff' : '#ffc83a');   /* 그림이 아직 안 왔을 때만(첫 프레임) */
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // 코어 · 아이템 설명(누른 그림 위에 뜨는 반투명 창 · 3초 뒤 사라짐 · 코어와 아이템은 따로 뜸)
  const MT_HOLD = 2.7, MT_FADE = 0.3;   /* 오너 2026-12-26: 작은 팝업은 3초 뒤 저절로 닫힘 · 다른 곳을 누르면 바로 닫힘(down) · 빈 칸은 팝업 없음 */
  function miniTip(T, name, desc, col) {
    const age = S.t - T.t0, al = age <= MT_HOLD ? 1 : 1 - (age - MT_HOLD) / MT_FADE; if (al <= 0) return false;
    const w = 128, ctx = P.ctx; let lines = 1, line = ''; for (const word of (desc.match(/[^ ]+ ?| /g) || [])) { if (P.tw(line + word) > w - 10 && line) { lines++; line = word; } else line += word; }
    const h = 17 + lines * 10; let x = Math.round(T.x - w / 2), y = Math.round(T.y - h - 4); x = Math.max(3, Math.min(W - w - 3, x));
    ctx.globalAlpha = al; if (!(P.IG5 && P.nine('ig5_lcd', x - 4, y - 4, w + 8, h + 8, al))) { ctx.globalAlpha = 0.92 * al; P.rect(x, y, w, h, '#17131c'); ctx.globalAlpha = al; P.frame(x, y, w, h, col); P.frame(x - 1, y - 1, w + 2, h + 2, C.line); } ctx.globalAlpha = al; P.text(name, x + 5, y + 3, col);   /* v7.67: on-the-spot description sits on the drawn LCD plate in the new screen */ P.wrap(desc, x + 5, y + 14, w - 10, C.tx); ctx.globalAlpha = 1; return true;
  }
  function drawMiniTips() {
    if (S.ctip) { const o = D.CORE[S.ctip.k]; if (!o || !miniTip(S.ctip, o.name, o.d + (S.ctip.k === 'picky' && G.picky ? ' → ' + D.FAM[G.picky].name : ''), C.p)) S.ctip = null; }
    if (PLU && G) PLU.tips(miniTip);
    if (S.itip) { const o = D.ITEM[S.itip.k], n = G.item(S.itip.k); if (!o || !miniTip(S.itip, o.name + (n > 1 && !o.v ? ' ×' + n : ''), itD(S.itip.k), C.g)) S.itip = null; }
    drawUfx();
  }
  // 상점 탭: 아래 영역이 통째로 상점으로 바뀐다(전장은 그대로 보임 · 닫으면 다시 복권 판)
  // 상점 = 아래에서 올라오는 판. 탭을 누르면 아래 영역이 '목록 3칸 + 단추가 겹치지 않을 만큼' 위로 올라오고(전장 아래쪽을 조금 덮음), 복권 탭을 누르면 다시 내려간다
  const SHOP_NEED = 90 + 3 * 57 + 4 + 22 + 5;   /* 상인 줄 90 + 목록 3칸(54 + 틈 3) + 단추 22 */
  function drawShopTab(k) {
    const rise = Math.max(0, Math.min(FH - 46, SHOP_NEED - (H - BOT - TABH))), top = BOT - Math.round(rise * k) + Math.round((1 - k) * (rise ? 0 : 8)), y0 = top + TABH, Sh = G.shop, ctx = P.ctx, Z = 5;
    ctx.globalAlpha = rise ? 1 : Math.min(1, k * 1.5);
    P.rect(0, top - 2, W, 2, 'rgba(0,0,0,0.35)'); if (!(P.IG5 && P.nine('ig5_panel', -14, top, W + 28, H - top + 14))) P.panel(1, top, W - 2, H - top - 1, '#2a2132', '#8a6a2e');   /* v7.45 오너 3차: 아래 판은 양옆 끝까지(강철 판의 왼쪽 · 오른쪽 · 아래 테는 화면 밖) */ P.hits.push({ x: 0, y: top - 2, w: W, h: H - top + 2, fn: () => { }, on: true, z: 4 });   /* 올라온 판 아래의 전장 · 복권은 눌리지 않게 */
    drawTabs(true, top, Z);
    const box = (x, y, w, h, c) => { if (!(UIG && P.nine('ig5_slotbox', x, y, w, h))) P.inset(x, y, w, h, c); };   /* 2026-12-25: 상점만 옛 판(지저분한 홈 · 글자가 왼쪽 테에 얹힘)으로 남아 있었음 → 유닛 정보 창과 같은 철판 부품 */
    if (UIG) { steel(y0 + 2, H - y0 - 2); strip('lip', y0 + 2); } else if (P.IG5) P.nine('ig5_bar', -6, y0 + 1, W + 12, 10); else { for (let i = 0; i < 12; i++) P.rect(3 + i * 22, y0 + 2, 22, 7, i % 2 ? '#5a3f7a' : '#3a2a4e'); P.rect(3, y0 + 9, W - 6, 1, C.line); for (let i = 0; i < 12; i++) P.rect(3 + i * 22 + 9, y0 + 9, 4, 2, i % 2 ? '#5a3f7a' : '#3a2a4e'); }   /* v7.45: 코드 줄무늬 차양 → 그린 강철 띠 */
    const mi = P.img('img/i/merchant.png'); if (!(UIG && P.nine('ps_well', 5, y0 + 14, 70, 70))) P.inset(5, y0 + 14, 70, 70, '#1a1520'); if (mi) ctx.drawImage(mi, 8, y0 + 17 + Math.round(Math.sin(S.t * 2) * 0.5 + 0.5), 64, 64);
    P.text('해골 상점', 82, y0 + 15, C.p, { f: 'big', ol: 'full' }); { const es = String(G.ess), ew = 20 + P.tw(es) + 5 + P.tw('정수') + 7; box(82, y0 + 35, ew, 16, '#241d2b'); P.iconC('ess', 91, y0 + 43, 1, true); rowT(es, 100 + noShake('ess'), y0 + 35, 16, noRed('ess') ? '#ff6a5a' : '#d0b0ff'); rowT('정수', 100 + P.tw(es) + 5, y0 + 35, 16, C.dim); }   /* v7.60 숫자가 길어지면 칸이 늘어남(전엔 '정수' 글자가 고정 자리라 큰 숫자와 겹침) */
    if (!(P.IG5 && P.nine(UIG ? 'ig5_slotbox' : 'ig5_inset', 82, y0 + 55, 183, UIG ? 26 : 28))) { P.rect(82, y0 + 54, 180, 28, '#3a2e44'); P.frame(82, y0 + 54, 180, 28, '#8a6a2e'); P.rect(78, y0 + 64, 4, 4, '#3a2e44'); }   /* v7.45: 말 칸 = 그린 안쪽 홈 */
    { const say = Sh ? (Sh.sold.every(x => x) ? '오늘 건 다 팔렸어… 새로 깔아 줄까?' : '어서 와. 정수만 있으면 뭐든 내주지.') : '아직 물건이 안 왔어. 2웨이브마다 들르라고.'; if (P.tw(say) <= 168) P.text(say, 90, y0 + 68, C.tx, { vc: true }); else P.wrap(say, 90, y0 + 58, 168, C.tx); }   /* v7.46 한 줄이면 말 칸 세로 가운데 */
    const lt = y0 + 90, by = H - 27, ch = Math.max(46, Math.min(54, Math.floor((by - 4 - lt) / 3) - 3));   /* 목록은 단추 줄(by) 위에서 끝난다 — 겹치지 않음 */
    if (Sh) Sh.items.forEach((key, i) => { const o = D.ITEM[key], y = lt + i * (ch + 3), sold = Sh.sold[i], ok = G.ess >= o.p;
      const lvN = G.item(key), lvd = hasLv(key), up9 = S.lvP && S.lvP[key] != null ? S.t - S.lvP[key] : 9, pop = up9 < 0.3 ? 1 + 0.3 * Math.sin(up9 / 0.3 * Math.PI) : 1; if (!(UIG && P.nine(sold ? 'ig5_slotbox' : 'gr_card_' + o.r, 5, y, W - 10, ch))) P.panel(5, y, W - 10, ch, sold ? '#2e2734' : '#3b3142', sold ? '#463c4f' : C.tan); const is = ch - 14; (S.shopY || (S.shopY = []))[i] = [12 + is / 2, y + 7 + is / 2]; ctx.globalAlpha = sold && up9 > 0.6 ? 0.5 : 1; if (!grIm('well', key, 12, y + 7, is, is)) P.inset(12, y + 7, is, is, '#1a1520'); ctx.globalAlpha = sold && up9 > 0.6 ? 0.35 : 1; pic(key, 12 + is / 2, y + 7 + is / 2, Math.min(32, is - 6) * pop); ctx.globalAlpha = 1;
      { const own = lvN, tx0 = 16 + is, tw0 = W - 74 - tx0, ot = own && !lvd ? '가진 수 ' + own : '', ow = lvd ? pipW(key) + 6 : ot ? P.tw(ot) + 6 : 0, py = Math.max(7, Math.round((ch - 31) / 2)); rowT(fitT(o.name, tw0 - ow), tx0, y + py, 11, sold ? C.dim : C.y); if (lvd) pips(key, tx0 + tw0 - pipW(key), y + py + 3, own, !sold); if (ot) rowT(ot, tx0 + tw0, y + py, 11, '#cdbb98', { a: 'r' }); const L = wrapL(lvd ? D.itemD(key, sold ? own : own + 1, sold ? 0 : own) : o.d, tw0); L.slice(0, 2).forEach((ln, q) => rowT(q === 1 && L.length > 2 ? fitT(ln + '…', tw0) : ln, tx0, y + py + 12 + q * 10, 10, sold ? C.dim : C.tx)); }   /* v7.60 이름 · 설명 · 가진 수가 카드 테 안쪽에(이름 줄 오른쪽에 가진 수) — 전엔 이름이 카드 위 테에 얹힘 */
      if (!sold) { const bsx = noShake('buy' + i); ctx.save(); ctx.translate(bsx, 0); P.btn(W - 68, y + (ch - 24) / 2, 58, 24, String(o.p), { icon: 'ess', col: ok ? 'green' : 'off', on: ok, z: Z, fn: () => { const w9 = PLU ? PLU.buy(i) : null; if (w9) { snd('card'); return; }   /* 나무탑 = 자리에 놓는 순간에 값을 치름 */ S.buyI = i; if (w9 === false || !G.buy(i)) { S.buyI = null; noTap('buy' + i); noTap('ess'); } else { snd('buy'); S.dirty = true; } } }); ctx.restore(); } });
    else { box(5, lt, W - 10, 60, '#241d2b'); P.text('가진 아이템 ' + G.items.length + '개', W / 2, lt + 22, C.dim, { a: 'c', vc: true }); P.text('다음 진열: ' + (G.wave % 2 === 0 ? '이번 전투 뒤' : '전투 두 번 뒤'), W / 2, lt + 38, C.tx, { a: 'c', vc: true }); }   /* v7.44 정렬 점검: 두 줄 묶음을 판 세로 가운데로(전엔 4px 위) */
    if (Sh) P.btn(5, by, 126, 22, '다시 진열 ' + Sh.reroll, { icon: 'ess', col: 'blue', on: G.ess >= Sh.reroll, z: Z, fn: () => { G.rerollShop(); S.dirty = true; } });
    P.btn(Sh ? 137 : 5, by, Sh ? 128 : W - 10, 22, UIG ? '소환 판으로' : '복권 판으로', { col: 'gray', z: Z, fn: () => { setTab(null); } });
    ctx.globalAlpha = 1;
  }
  // ───── 유닛 정보(아래 영역 · 전장을 가리지 않음)
  const statIcon = ['s_hp', 's_atk', 's_as', 's_rng'], statName = ['생명력', '공격력', '공속', '사거리'], ROM = 'ⅠⅡⅢⅣⅤ';
  const TF = {}; for (const f of D.FAMS6 || D.FAMS) for (const l of D.LINE[f]) TF[l.tr] = f;   /* v7.35 플레이 테스트 2026-12-21: 검객 흔적(일격 · 쌍격 · 거합 · 선혈 · 무쌍)도 — 빠져서 흡수 창 · 상세 창에서 그리기 오류 */
  function drawDetail() {
    if (S.selRef !== S.sel) { S.selRef = S.sel; S.selT = S.t; } const dk = easeO((S.t - S.selT) / 0.18), ctxd = P.ctx; ctxd.save(); if (dk < 1) ctxd.translate(0, Math.round((1 - dk) * 40));   /* 아래에서 올라옴 */
    try { return drawDetailIn(); } finally { ctxd.restore(); }
  }
  /* v7.60 오너 2026-12-22 '글자 · 캐릭터 · 별이 칸 밖으로 나가거나 서로/테와 겹침 — 칸을 늘려서' : 글자 줄 공용 도우미.
     rowT = 칸(y, h)의 세로 가운데에 글자 · fitT = 칸 폭을 넘으면 … 으로 줄임(넘쳐서 옆 칸 · 테를 덮지 않게) */
  const rowT = (str, x, y, h, col, o) => P.text(str, x, y + h / 2, col, Object.assign({ vc: true }, o || {}));
  const fitT = (str, w, f) => { str = String(str); if (w <= 0) return ''; if (P.tw(str, f) <= w) return str; while (str.length > 1 && P.tw(str + '…', f) > w) str = str.slice(0, -1); return str + '…'; };
  const wrapL = (str, w, f) => { const out = []; let line = ''; for (const word of (String(str).match(/[^ ]+ ?| /g) || [])) { if (P.tw(line + word, f) > w && line) { out.push(line.trimEnd()); line = word; } else line += word; } if (line) out.push(line.trimEnd()); return out; };
  const winT = (title, x, y, w, col) => rowT(title, x + w / 2, y + 11, 18, col || C.y, { a: 'c', f: 'big', ol: 'full' });   /* 창 제목: 창 테 안쪽 선(위에서 9px) 아래 */
  /* ───── 철판 부품(2026-12-24 h 오너 '오래돼 보이는 화면 5곳' — 도감 · 유닛 정보 · 계열 숙련 · 등급 확률 · 심판 이름표)
     그림 = 승인된 하단 철판 · 주사위 창 · 로비 고름 테에서 자른 조각(tools/panel_steel5.py → img/ui/ps_*). 코드는 자리만. 그림 먼저 · 글자 마지막(글자층 복사 방지) */
  Object.assign(P.UI, { ps_card: { c: 20 }, ps_well: { c: 12 }, ps_sel: { c: 10 } });
  for (const n of ['wall', 'lip', 'foot', 'sign', 'card', 'well', 'sel', 'pip']) P.img('img/ui/ps_' + n + '.png');
  const psIm = n => P.img('img/ui/ps_' + n + '.png');
  function steel(y, h, riv) { const im = psIm('wall'), ctx = P.ctx; P.rect(0, y, W, h, '#4e4d54'); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, h); ctx.clip(); for (let i = 0; i * 120 < h; i++) { ctx.save(); if (i % 2) { ctx.translate(W, 0); ctx.scale(-1, 1); } if (riv) ctx.drawImage(im, 0, y + i * 120, 270, 120); else { ctx.drawImage(im, 70, 0, 400, 240, 0, y + i * 120, 200, 120); ctx.drawImage(im, 70, 0, 140, 240, 200, y + i * 120, 70, 120); } ctx.restore(); }   /* riv = 양옆 리벳 기둥까지(빈 자리에만 — 칸 사이로 반쯤 보이면 지저분함) */ ctx.restore(); if (P.qaBox) P.qaBox('n', 'ps_wall', 0, y, W, h); }
  const strip = (n, y) => { const im = psIm(n); if (im) P.ctx.drawImage(im, 0, y, W, 6); };
  function sign(cx, y, w) { const im = psIm('sign'); if (!im) return; const ctx = P.ctx, x = Math.round(cx - w / 2); if (P.cover) P.cover(x, y, w, 19); ctx.drawImage(im, 0, 0, 36, 38, x, y, 18, 19); ctx.drawImage(im, 36, 0, 116, 38, x + 18, y, w - 36, 19); ctx.drawImage(im, 152, 0, 36, 38, x + w - 18, y, 18, 19); if (P.qaBox) P.qaBox('n', 'ps_sign', x + 16, y + 3.5, w - 32, 13.5); }
  const signT = (s2, cx, y, col) => midText(s2, cx, y + 10, col || '#e6eaf2', 0.7);
  const winY = (y, h, y1 = 40) => !G || S.screen === 'lobby' || y + h <= BOT - 3 ? y : BOT - 3 - h >= y1 ? BOT - 3 - h : y + h < BOT + 22 ? y1 : y + h > BOT + 82 && y + h < BOT + 106 ? Math.max(y1, BOT + 82 - h) : y;   /* 창 아래 테가 뒤에 비치는 하단 판 글자(SUMMON · 굴림 값)에 걸치지 않게 — 전장 안에 들어가는 창은 하단 판 위에 띄움(높이가 내용에 따라 변하는 창 — 진영 · 운명 스톤 · 유닛 · 가방) */
  const winF = (title, x, y, w, h) => { P.nine('ps_card', x, y + 9, w, h - 9); sign(x + w / 2, y + 2, Math.max(116, P.tw(title, 'big') * 0.7 + 56)); signT(title, x + w / 2, y + 2); };   /* 2026-12-27 v7.97 판 안 창(진영 · 유닛 · 가방 · 운명 스톤 · 멈춤)도 등급 확률 · 도감과 같은 쇠 판 + 쇠 명패 제목(옛 연보라 이중 틀 + 금색 제목 없앰) */
  function pip(i, x, y, w, h) { const im = psIm('pip'); if (!im || w < 2) return; const ctx = P.ctx, c = Math.min(2, w / 2); ctx.drawImage(im, 0, i * 14, 4, 14, x, y, c, h); ctx.drawImage(im, 4, i * 14, 16, 14, x + c, y, w - c * 2, h); ctx.drawImage(im, 20, i * 14, 4, 14, x + w - c, y, c, h); }
  const PIP = { off: 6, lock: 7, g: 8, exp: 13 };
  /* 2026-12-28 오너 아이템 57: 뒤로 = 어느 화면이나 왼쪽 위, 화살표 그림만(글자 없음). 새 화면도 이것만 씀 */
  function backB(fn) { pressPop('back', 5, 4, 27, 21, () => { P.nine('lb4_sq', 5, 4, 27, 21); icAt('lb4_ic_arr_l', 18.5, 14.5, 12); }); P.hit(0, 0, 37, 29, () => { S.lpress = { k: 'back', t0: S.t }; (fn || (() => { S.screen = 'lobby'; }))(); snd('card'); }, 7, '뒤로'); }
  function headG(title, w) { strip('foot', 26); sign(W / 2, 5, w); backB(); signT(title, W / 2, 5); }
  /* 줄 묶음 칸: 칸 하나에 여러 줄(줄마다 네모를 겹겹이 두르지 않음) · 줄 사이는 가는 홈 */
  function rowBox(x, y, w, n, rh) { P.nine('ig5_slotbox', x, y, w, n * rh + 4); for (let i = 1; i < n; i++) P.rect(x + 5, y + 2 + i * rh, w - 10, 0.5, 'rgba(150,144,170,0.22)'); }
  const DLH = 14, detRows = u => { const o = D.TRACE_SLOTS[u.g]; return [2 + o + (o < 5 ? 1 : 0), 2 + (u.traits[0] || u.traits[1] ? 2 : 1)]; };
  const detH = u => { const [a, b] = detRows(u); return 169 + (a + b) * DLH; };   /* 창 높이 = 쓸 줄만큼(잠긴 흔적 칸 4줄 → 한 줄) */
  function drawDetailIn() {
    const u = S.sel && G.unit(S.sel); if (!u) { S.sel = null; return false; } const dh = detH(u), y0 = UIG ? H - dh : BOT, w = W - 2, gc = D.GCOL[u.g], s = G.stats(u), prep = G.phase === 'prep', [n1, n2] = detRows(u), slots = D.TRACE_SLOTS[u.g];
    const T = [], tx = (...a) => T.push(a), L = '#a9a4b8';   /* 글자는 모아 두었다 그림 뒤에 한 번에 */
    steel(y0, H - y0); strip('lip', y0);
    // 머리: 계열 심볼 + 이름 + 닫기
    let y = y0 + 9; P.nine('ig5_slotbox', 4, y, W - 32, 19); P.iconC(D.FAM[u.fam].sym, 16, y + 9.5, 1, true); tx(fitT(D.unitName(u.fam, u.g, u.star, u.br), W - 66), 27, y, 19, '#fff'); y += 22;
    // 왼쪽: 등급 줄 + 초상 창
    P.nine('ig5_slotbox', 4, y, 62, 15); pip(PIP.g + u.g, 7, y + 4, 4, 7); pip(PIP.g + u.g, 59, y + 4, 4, 7); tx(D.GRADES[u.g], 35, y, 15, gc, { a: 'c' });
    P.nine('ps_well', 4, y + 17, 62, 58); { const c2 = P.ctx; c2.save(); c2.beginPath(); c2.rect(6, y + 19, 58, 53); c2.clip(); c2.translate(35, y + 71); c2.scale(0.98, 0.98); c2.translate(-35, -(y + 71)); drawUnitArt(artOf(u), 35, y + 71, 'front', { t: S.t, big: true }); c2.restore(); }
    // 오른쪽: 별 · 레벨 · 경험(한 칸 세 줄)
    const rx = 69, rw = W - 4 - rx, nxt = u.star === 1 ? D.STAR2[u.g] : u.star === 2 ? D.STAR3[u.g] : null, prev = u.star === 1 ? 1 : u.star === 2 ? D.STAR2[u.g] : D.STAR3[u.g], more = nxt || u.lv < D.LV_MAX;
    P.nine('ig5_slotbox', rx, y, rw, 75); P.stars(rx + 8, y + 9, u.star, 3, 1.5); tx(u.star + '성', rx + 52, y + 4, 21, '#fff');
    tx('LV', rx + 8, y + 27, 24, L); tx(String(u.lv), rx + 24, y + 27, 24, '#fff', { f: 'big' }); tx(nxt ? '다음 전직 Lv' + nxt : more ? '3성 · 최대 Lv' + D.LV_MAX : '최고 레벨', W - 12, y + 27, 24, '#e6dcc6', { a: 'r' });
    tx('경험', rx + 8, y + 52, 18, L); { const bx = rx + 33, bw = rw - 41, r = more ? (nxt ? (u.lv - prev) / (nxt - prev) : (u.lv - prev) / (D.LV_MAX - prev)) : 1; pip(PIP.off, bx, y + 57, bw, 8); if (r > 0) pip(PIP.exp, bx, y + 57, Math.max(5, bw * Math.min(1, r)), 8); } if (!more) tx('MAX', W - 12, y + 4, 21, '#ffd76a', { a: 'r' });
    y += 78;
    // 능력치: 한 칸 네 자리
    { const sv = [s.hp, s.atk, s.as, s.rng], cw = (W - 8) / 4; P.nine('ig5_slotbox', 4, y, W - 8, 19); for (let i = 0; i < 4; i++) { if (i) P.nine('ig5_hud_div', 4 + i * cw - 1, y + 4, 2, 11); P.iconC(statIcon[i], 4 + i * cw + 13, y + 9.5, 1, true); tx(fitT(String(sv[i]), cw - 28), 4 + i * cw + 23, y, 19, '#fff'); } y += 22; }
    // 흔적: 남기는 것 · 받은 것(빈 칸) · 잠긴 칸은 한 줄로
    { rowBox(4, y, W - 8, n1, DLH); let yy = y + 2; const own = D.LINE[u.fam][u.g].tr, To = D.TRACE[own]; let x = 12; tx('남기는 흔적', x, yy, DLH, L); x += P.tw('남기는 흔적') + 6; tx(own, x, yy, DLH, '#ffd76a'); x += P.tw(own) + 6; if (To) tx(fitT(To.d.replace('{v}', To.v[0]), W - 12 - x), x, yy, DLH, C.tx); yy += DLH;
      tx('받은 흔적', 12, yy, DLH, L); { const c = u.traces.length + '/' + slots + '칸', x2 = 12 + P.tw('받은 흔적') + 6; tx(c, x2, yy, DLH, '#fff'); tx('다른 유닛을 흡수하면 채워짐', W - 12, yy, DLH, '#a9a4b8', { a: 'r' }); } yy += DLH;
      for (let i = 0; i < slots; i++, yy += DLH) { const t = u.traces[i]; if (!t) { pip(PIP.off, 12, yy + 3.5, 7, 7); tx('빈 칸', 25, yy, DLH, '#8f889e'); continue; } const Tr = D.TRACE[t.k], fc = D.FAM[TF[t.k]], nm = t.k + ' ' + ROM[t.lv - 1], x2 = 25 + P.tw(nm) + 6; P.iconC(fc.sym, 16, yy + DLH / 2, 1, true); tx(nm, 25, yy, DLH, '#ffd76a'); tx(fitT(Tr.d.replace('{v}', Tr.v[t.lv - 1]), W - 12 - x2), x2, yy, DLH, C.tx); }
      if (slots < 5) { P.iconC('lock', 16, yy + DLH / 2, 1, true); tx('잠긴 칸 ' + (5 - slots) + '개 · 등급이 높을수록 더 열림', 25, yy, DLH, '#a9a4b8'); } y += n1 * DLH + 7; }
    // 스킬 · 진영 · 특성
    { rowBox(4, y, W - 8, n2, DLH); let yy = y + 2; const fk = D.factionOf(u.fam, u.g, u.star, u.br), Sk = D.skillOf(u.fam, u.g, u.br), vx = 38, off = '#a9a4b8', lock = t => { P.iconC('lock', vx + 4, yy + DLH / 2, 1, true); tx(fitT(t, W - 24 - vx), vx + 12, yy, DLH, off); };
      const line = (nm, d, col) => { tx(nm, vx, yy, DLH, col); const x2 = vx + P.tw(nm) + 6; if (d) tx(fitT(d, W - 12 - x2), x2, yy, DLH, C.tx); };
      tx('스킬', 12, yy, DLH, L); if (u.star >= 2) line(Sk.name, Sk.d, C.c); else lock('2성부터 · ' + Sk.name); yy += DLH;
      tx('진영', 12, yy, DLH, L); if (fk) line(D.FACTION[fk].name, '같은 진영 2명 · 4명이면 켜짐', D.FACTION[fk].col); else lock('2성부터'); yy += DLH;
      tx('특성', 12, yy, DLH, L); if (n2 === 3) lock('2성 · 3성 전직 때 하나씩'); else for (let i = 0; i < 2; i++, yy += DLH) { const t = u.traits[i]; if (t) line(t, D.TRAIT[t], '#ffd76a'); else lock((i + 2) + '성 전직 때'); } y += n2 * DLH + 8; }
    const bw = (W - 12) / 3; P.btn(W - 25, y0 + 9, 21, 19, '', { icon: 'x', col: 'red', fn: () => { S.sel = null; }, z: 3 });
    P.btn(4, y, bw, 21, '흡수', { icon: 'feed', col: 'green', on: prep && G.units.length > 1, fn: () => { if (prep) { S.absorb = { src: null }; S.sel = null; } }, z: 3 }); P.btn(6 + bw, y, bw, 21, u.lock ? '잠금 풀기' : '잠금', { icon: 'lock', col: 'gray', fn: () => { u.lock = !u.lock; }, z: 3 }); P.btn(8 + bw * 2, y, bw, 21, '닫기', { col: 'gray', fn: () => { S.sel = null; }, z: 3 });
    for (const a of T) rowT(...a);
    P.hit(1, y0, w, H - y0, () => { }, 2); return true;
  }
  // ───── 창
  function overlay(a) { const oc = 'rgba(10,6,14,' + (a || 0.78) + ')'; P.rect(0, 0, W, H, oc); if (S.modal && S.t - S.modalT < 0.3) { P.rect(-24, -48, 24, H + 96, oc); P.rect(W, -48, 24, H + 96, oc); P.rect(0, -48, W, 48, oc); P.rect(0, H, W, 48, oc); }   /* 2026-12-27: 창이 90%에서 커지는 첫 순간 어두운 막도 같이 작아져 화면 가장자리가 밝은 띠로 보이던 것 → 바깥 띠까지 덮음 */ P.hits.length = 0; P.hit(0, 0, W, H, () => { }); }
  function statsAt(u, star, br) { const s = G.stats({ ...u, star, br }); return [s.hp, s.atk, s.as, s.rng]; }
  function arrows(x, y, a, b) { const r = b / a; let n = 0; if (r > 1.01) n = r > 1.6 ? 3 : r > 1.25 ? 2 : 1; else if (r < 0.99) n = r < 0.8 ? -2 : -1; for (let i = 0; i < Math.abs(n); i++) P.icon(n > 0 ? 'aup' : 'adn', x + i * 6, y, 1, true); if (!n) P.rect(x, y + 1, 5, 1, C.dim); }
  const midY = (t, b) => Math.max(0, Math.round((H - t - b) / 2));   /* v7.85 고르기 창(전직 · 코어 · 각성)이 위쪽에 붙어 긴 폰에서 아래 절반이 비고 엄지가 안 닿던 것 → 화면 가운데 */
  /* v7.85 전직 카드를 새로 만듦: 옛 카드는 별이 캐릭터 머리에 겹치고 숫자가 칸 테두리에 얹혔음(겹침 검사 목록에 이 창이 없었음) → 별은 칸 밖 위쪽 · 능력치는 한 칸 네 줄. 색과 판은 옛 모습 그대로(기본) · ?pick=new = 철판 톤 시안(고른 카드는 청록 테 + 살짝 튀고 나머지는 흐려짐)
     시안의 3성 전직은 넓은 카드 한 장에 '지금 모습 → 다음 모습'. 글자는 T에 모아 그림 뒤에 한 번에 */
  const PCH = 222;
  /* ── 2026-12-28 아이템 54(오너): 전직을 고르면 고른 카드가 살짝 흔들리며 뒤에 후광 → 하얗게 번쩍 → 유닛 자리로 빨려 들어감 → 그 자리에 빛기둥(1성 < 2성 < 3성, 계열 공통)
     박자 = Slotbound 전직(눌림 0.9배 → 1.2배 · 깜박임 · 후광 · 흰 번쩍 · 기둥 속 흰 몸)을 3.6초 → 1.2~1.5초로 줄인 것. 기준표 art_src/promofx_20261228 · 끄기 ?pro=old */
  const PRO = !!window.FXP && !/[?&]pro=old/.test(location.search), PRO_T = { hit: 0.92, fly: 1.38, end: 1.6 }, PRO_T3 = { hit: 1.16, fly: 1.7, end: 1.94 }, COR_T = { hit: 0.52, fly: 0.8, end: 1.0 };
  /* 2026-12-28 밤(오너 '너무 짧고 바로 사라진다 · 두두두 흔들리며 기대를 쌓은 뒤 터지게'): Slotbound 전직은 배속이 아닌 실제 속도로 누른 뒤 약 4초(유닛 대기 동작 주기가 초반과 똑같이 0.3초라 확인). 우리 = 눌림 → 두두두(점점 빠르고 크게) → 터짐 → 능력치 오름 → 유닛에게 → 기둥 + 여운.
     PRO_B = 두두두가 치는 순간들: 간격 0.13초 → 0.05초. 한 번 칠 때마다 카드가 한쪽으로 튀었다 돌아옴(부르르 떠는 것과 다름) */
  const PRO_B = hit => { const B = []; let t = 0.1; while (t < hit - 0.03) { B.push(t); t += 0.13 - 0.08 * (t / hit); } return B; }, PB = {}, proB = hit => PB[hit] || (PB[hit] = PRO_B(hit));
  function proKick(k, hit) { const B = proB(hit); let n = -1; for (let j = 0; j < B.length; j++) if (B[j] <= k) n = j; if (n < 0 || k > hit) return { x: 0, r: 0, p: 0, q: 0 }; const a = k - B[n], q = B[n] / hit, e = Math.exp(-a * 20) * Math.cos(a * 62), d = n % 2 ? 1 : -1; return { x: d * (1.2 + 3.6 * q) * e, y: -(0.6 + 1.8 * q) * Math.exp(-a * 16), r: d * (0.008 + 0.03 * q) * e, p: Math.exp(-a * 14) * (0.35 + 0.65 * q), q }; }
  function proSnd(hit, big) { S.sq.push({ n: 'pick', at: S.t }); proB(hit).forEach((b, j) => S.sq.push({ n: 'shake', at: S.t + b, r: 0.88 + 0.3 * b / hit })); S.sq.push({ n: 'rise', at: S.t + Math.max(0, hit - 1), r: 1 }); S.sq.push({ n: big ? 'burst' : 'deal', at: S.t + hit }); }
  const pillar = (n, p, u, delay) => sfx('pil' + n, p.x, p.y + 1, { delay: delay || 0, sc: window.FXP['pil' + n].k, on: u, under: 1 });
  function proUp(u) { if (!u) return; const n = Math.max(2, Math.min(3, u.star)), p = uPos(u), a = S.ua[u.id] || (S.ua[u.id] = {}); snd(PRO ? (n === 3 ? 'promo_3' : 'promo') : 'tierup'); pillar(n, p, u); a.pro = { t0: S.t, d: n === 3 ? 0.72 : 0.54 }; S.proT = S.t + (n === 3 ? 1.15 : 0.85); if (n === 3) S.shake = Math.max(S.shake || 0, S.t + 0.18); }
  function promoGo(M, p, u, oy) {
    const ctx = P.ctx, TT = p.to === 3 ? PRO_T3 : PRO_T, k = S.t - M.go.t0, i = M.go.i, two = p.to === 2, N = S.look.pick, cl = v => Math.max(0, Math.min(1, v)), eo = v => 1 - Math.pow(1 - cl(v), 3); if (k >= TT.end) { S.modal = null; G.resolve(i); return; }
    const w = two || !N ? 129 : 210, x0 = two ? 4 + i * 133 : N ? 30 : 70, y0 = 62 + oy, ux = uPos(u), h = k - TT.hit, f = cl((k - TT.fly) / (TT.end - TT.fly)), f2 = f * f, mv = two ? eo((k - 0.08) / 0.28) : 1, cx0 = x0 + w / 2 + (W / 2 - x0 - w / 2) * mv, cy0 = y0 + PCH / 2, cx = cx0 + (ux.x - cx0) * f2, cy = cy0 + (ux.y - 14 - cy0) * f2, K = proKick(k, TT.hit), ch = cl(k / TT.hit);
    const card = (br, x, sel) => { const T = []; promoCard(T, u, p.to, br, x, y0, w, null, sel, false, sel && h >= 0 ? cl((h - 0.06) / 0.3) : 1); for (const [al, a] of T) { ctx.save(); ctx.globalAlpha *= al; rowT(...a); ctx.restore(); } };
    if (h >= 0 && !M.go.b) { M.go.b = 1; S.shake = Math.max(S.shake || 0, S.t + (two ? 0.12 : 0.2)); }
    /* 후광: 쌓이는 동안은 카드 뒤에서 새어 나오는 만큼만(칠 때마다 움찔), 터지면 활짝 + 한 겹이 밖으로 퍼져 나감 */
    const hb = P.img('img/fxp/halo.webp'); if (hb) { const s = h < 0 ? 0.3 + 0.3 * ch * ch + 0.05 * K.p : (0.6 + 0.46 * eo(h / 0.16) - 0.06 * cl((h - 0.16) / 0.2)) * (1 - 0.78 * f2), z = (two ? 400 : 440) * s, ga = h < 0 ? cl((k - 0.1) / 0.3) * (0.3 + 0.35 * ch + 0.3 * K.p * ch) : 1 - f * 0.5; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(cx, cy); const L = [[k * 0.9, 1, 1], [-k * 0.6 + 0.3, 0.8, 0.7]]; if (h >= 0 && h < 0.34) L.push([k * 0.4 + 1, 1 + 0.9 * eo(h / 0.34), 0.9 * (1 - h / 0.34)]); for (const [r, m, al] of L) { ctx.save(); ctx.rotate(r); ctx.globalAlpha = cl(ga * al); ctx.drawImage(hb, -z * m / 2, -z * m / 2, z * m, z * m); ctx.restore(); } ctx.restore(); }
    if (two && k < 0.26) { const q = cl(k / 0.26), q2 = q * q, sd = i ? -1 : 1, ox = 4 + (1 - i) * 133; ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(ox + w / 2 + sd * 46 * q2, cy0 + 26 * q2); ctx.rotate(sd * 0.12 * q2); ctx.scale(1 - 0.12 * q, 1 - 0.12 * q); ctx.translate(-ox - w / 2, -cy0); card(1 - i, ox, false); ctx.restore(); }   /* 안 고른 카드 = 옆으로 기울며 흐려짐 */
    const sc = h < 0 ? (k < 0.07 ? 1 - 0.07 * k / 0.07 : 0.93 + 0.13 * eo((k - 0.07) / 0.3) + 0.04 * ch * ch + 0.016 * K.p) : 1.1 + 0.15 * Math.sin(cl(h / 0.24) * Math.PI) * (1 - 0.3 * cl(h / 0.24));
    ctx.save(); ctx.translate(cx + K.x, cy + (K.y || 0)); ctx.rotate(K.r); ctx.scale(sc * (1 - 0.96 * eo(f * 1.15)), sc * (1 - 0.72 * f2)); ctx.globalAlpha = 1 - cl(f * 1.5); ctx.translate(-x0 - w / 2, -cy0); card(i, x0, true);
    const wf = h < 0 ? 0.26 * K.p * K.q * K.q + 0.5 * cl((k - TT.hit + 0.05) / 0.05) : Math.max(0.96 * (1 - cl((h - 0.03) / 0.2)), 0.9 * cl((k - TT.fly + 0.07) / 0.07)); if (wf > 0.01) P.rect(x0, y0, w, PCH, 'rgba(255,250,228,' + wf.toFixed(3) + ')');   /* 칠 때마다 조금씩 밝아짐 → 터질 때 하얗게 → 능력치가 오르는 걸 보여 주고 → 다시 하얗게 접혀 유닛에게 */
    ctx.restore();
  }
  function promoCard(T, u, to, br, x, y, w, fn, sel, dim, cq) {
    const N = S.look.pick, box = (bx, by, bw, bh) => P.nine(N ? 'ig5_slotbox' : 'ig5_row', bx, by, bw, bh), B = D.LINE[u.fam][u.g].br[br], name = to === 2 ? B.n2 : B.n3, trait = to === 2 ? B.t2 : B.t3, gc = D.GCOL[u.g], ctx = P.ctx, al = dim ? 0.5 : 1, k = sel && S.modal.selT != null ? S.t - S.modal.selT : 9, tx = (...a) => T.push([al, a]), ix = x + 8, iw = w - 16;
    ctx.save(); if (k < 0.2) { const z = 1 + 0.035 * Math.sin(k / 0.2 * Math.PI); ctx.translate(x + w / 2, y + PCH / 2); ctx.scale(z, z); ctx.translate(-x - w / 2, -y - PCH / 2); }
    if (N) { P.nine('ps_card', x, y, w, PCH); if (sel) P.nine('ps_sel', x - 1, y - 1, w + 2, PCH + 2); } else { P.panel(x, y, w, PCH, sel ? '#4a3f53' : '#3b3142', sel ? C.y : '#8a6a2e'); if (sel) { P.frame(x, y, w, PCH, C.y); P.frame(x + 1, y + 1, w - 2, PCH - 2, C.y); } }
    const well = (wx, ww, st, bb) => { P.stars(wx + ww / 2 - 11.5, y + 9, st, 3, 1); if (N) P.nine('ps_well', wx, y + 20, ww, 62); else P.inset(wx, y + 20, ww, 62, '#1a1520'); ctx.save(); ctx.beginPath(); ctx.rect(wx + 2, y + 22, ww - 4, 57); ctx.clip(); drawUnitArt(D.unitArt(u.fam, u.g, st, bb).art, wx + ww / 2, y + 77, 'front', { t: S.t, big: true }); ctx.restore(); };
    if (N && to === 3) { const ww = (iw - 22) / 2; well(ix, ww, 2, u.br); well(ix + iw - ww, ww, 3, br); const im = P.img('img/ui/l2_chev.png'), bx = Math.sin(S.t * 5) * 1.5; if (im) ctx.drawImage(im, x + w / 2 - 6 + bx, y + 42, 12, 17.5); } else well(ix, iw, to, br);
    tx(fitT(name, iw), x + w / 2, y + 84, 14, '#fff', { a: 'c' }); tx(B.role, x + w / 2, y + 98, 12, gc, { a: 'c' });
    const cur = statsAt(u, u.star, u.br), nx = statsAt(u, to, br), mx = N && to === 3 ? x + w / 2 - 6 : x + 59; box(ix, y + 113, iw, 62);
    for (let i = 0; i < 4; i++) { const yy = y + 116 + i * 14, c0 = Math.round(cur[i]), n0 = Math.round(cq == null ? nx[i] : cur[i] + (nx[i] - cur[i]) * (1 - Math.pow(1 - cq, 2)));   /* cq = 고른 뒤 터질 때 지금 값 → 다음 값으로 굴러 오름 */ P.iconC(statIcon[i], ix + 10, yy + 7, 1, true); tx(String(c0), mx - 7, yy, 14, '#b9b2ca', { a: 'r' }); tx('→', mx, yy, 14, '#8f889e', { a: 'c' }); tx(String(n0), mx + 8, yy, 14, n0 > c0 ? C.g : n0 < c0 ? C.r : C.tx); arrows(ix + iw - 22, yy + 4, cur[i], nx[i]); }
    box(ix, y + 178, iw, 36); tx(trait, ix + 6, y + 180, 11, '#ffd76a'); wrapL(D.TRAIT[trait], iw - 11).slice(0, 2).forEach((l, i) => tx(l, ix + 6, y + 191 + i * 10.5, 10.5, C.tx));
    if (dim) P.rect(x + 1, y + 1, w - 2, PCH - 2, 'rgba(14,9,20,0.6)'); ctx.restore(); if (fn) P.hit(x, y, w, PCH, fn, 5);
  }
  function bigTitleOld(s, y, col, k) { const ctx = P.ctx, t = Math.min(1, k * 4), sc = 1 + (1 - t) * 0.6, w = P.tw(s, 'big'); ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc * 1.5, sc * 1.5); { const rn = /DEFEAT|실패|FAIL|패배|버팀/.test(s) ? 'r_defeat' : 'r_victory', rw = Math.max(140, w + 64),   /* v6.90 B-179 ③ 한국어 제목은 짧아 리본이 작아지지 않게 최소 폭 */ rh = rw * 92 / 322; if (!P.pic(rn, -rw / 2, 9 - rh / 2, rw, rh)) { P.rect(-w / 2 - 10, 1, w + 20, 16, 'rgba(15,11,19,0.85)'); } }   /* 2026-12-10 결과 제목 = 리본 그림 */ P.text(s, 0, 1, col, { a: 'c', f: 'big', ol: 'full' }); ctx.restore(); }
  /* v7.44 오너 2차(2026-12-21) '글자 옆 월계관 · 황금 장식 · 서체가 올드' → 결과 제목 = 리본 · 월계관 없이 굵은 고딕 픽셀 영문 큰 글자(스팀 인디 결: VICTORY! · DEFEAT)
     평평한 채움 + 그림 1칸 각진 짙은 자주 테 + 아래 그림자(P.text 'px'), 정수배로 키움. 등장 = 크게 → 제자리(0.25초) + 살짝 튐. ?txt=v743 = 바로 전 리본 제목 비교용 */
  const TITLE_EN = { '승리': ['VICTORY!', '#ffe66b'], '버팀': ['SURVIVED', '#f3ead6'], '스테이지 클리어': ['STAGE CLEAR!', '#ffe66b'], '패배': ['DEFEAT', '#ff6b5e'] };
  function bigTitle(s, y, col, k) {
    const en = TITLE_EN[s]; if (!en || /[?&]txt=v743/.test(location.search)) return bigTitleOld(s, y, col, k);
    const ctx = P.ctx, t = Math.min(1, k * 4), kk = en[0].length > 9 ? 1.5 : 2, sc = kk * (1 + (1 - t) * 0.5) * (t >= 1 && k < 0.4 ? 1 + 0.06 * Math.sin((k - 0.25) / 0.15 * Math.PI) : 1);
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); P.text(en[0], 0, 0, en[1], { a: 'c', f: 'px', ol: true, vc: true }); ctx.restore(); }
  /* 2026-12-26 승리 창: 실패 창(깨진 방패)과 짝 — 같은 방패가 온전한 모습으로 내려앉고(img/ui/win_shield.png · art_src/victory_20261226) 뒤에서 큰 빛이 터짐 → STAGE CLEAR → 함께 이긴 부대 → 기원석이 굴러 오름 →
     새로 열린 것이 그림과 함께 하나씩 → 단추 [다음 도전] [성장] [로비로]. 누르면 끝 장면으로 건너뜀. 취향이 갈리는 디자인이라 오너가 고르기 전에는 ?win=new 로만 보임(autodev/03 '밤에 확정하지 않는다') */
  const ULI = [[/^새 도전: (.*)/, s => ({ '오늘의 도전': 'b_8', '보스 토벌': 'b_9', '무한 원정': 'b_10', '시련의 탑': 'e_0' })[s]], [/^새 스테이지/, () => 'c_3'], [/난이도/, () => 'a_7'], [/^성장 트리/, () => 'a_14'], [/^계열 숙련/, () => 'a_1']];
  function drawWinG(M) {
    overlay(0.74); const ctx = P.ctx, R = G.result, k = S.t - M.t0, Dn = D.DIFF[G.diff], cx = W / 2, cl = v => Math.max(0, Math.min(1, v)), eo = v => 1 - Math.pow(1 - cl(v), 3);
    const us = G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv).slice(0, 8), ul = R.unlock || [], nb = buyable(), uh = H < 500 ? 19 : 22, sqh = us.length ? 52 : 0, usc = us.length < 6 ? 1.4 : us.length < 8 ? 1.25 : 1, ph = 16 + sqh + 22 + (ul.length ? 15 + ul.length * uh : 0), sh = P.img('img/ui/win_shield.png'), sw = 104, shh = sh ? sw * sh.height / sh.width : 98;
    const all = shh + 52 + ph + (nb ? 46 : 36), top0 = Math.max(6, Math.round((H - all) * 0.36)), cb = top0 + shh + 47 + ph - BOT, top = Math.max(6, top0 - (cb > -14 && cb < 16 ? cb + 14 : 0)), cy = top + shh / 2, land = 0.28, fall = cl(k / land), x = 17, w = 236;
    if (k >= land && !M.thud) { M.thud = 1; snd('thud'); S.shake = S.t + 0.2; }
    if (k >= land) { fxSheet('djack', cx, cy, 230, (k - land) / 0.95, true, 1, true); }
    if (sh) { const sy = cy - (1 - fall * fall) * 60, sc = k < land ? 1.3 - 0.3 * fall : 1 + 0.1 * Math.max(0, Math.sin(cl((k - land) / 0.2) * Math.PI)); ctx.save(); ctx.globalAlpha = cl(k / 0.1); ctx.imageSmoothingEnabled = false; ctx.translate(cx, sy); ctx.scale(sc, sc); ctx.drawImage(sh, -sw / 2, -shh / 2, sw, shh); ctx.restore(); }
    const ty = top + shh + 13; if (k > land) bigTitle('스테이지 클리어', ty, C.y, (k - land) * 0.9);
    ctx.globalAlpha = cl((k - 0.5) / 0.2); P.text(D.STAGES[G.stage].name + ' · ' + Dn.name + ' · ' + Dn.waves + '웨이브를 모두 막았어요', cx, ty + 22, '#eef0f6', { a: 'c', vc: true });
    const y = ty + 34, a = eo((k - 0.55) / 0.22); ctx.globalAlpha = a; ctx.save(); ctx.translate(0, (1 - a) * 12); P.nine('ps_card', x, y, w, ph); let yy = y + 8;
    if (us.length) { const cw = Math.min(40, (w - 20) / us.length), x0 = cx - cw * us.length / 2; P.nine('ig5_slotbox', x + 8, yy, w - 16, 48); us.forEach((u, i) => { const p = eo((k - 0.65 - i * 0.05) / 0.2); if (p <= 0) return; const hop = k > 1.1 ? Math.max(0, Math.sin((k * 1.6 - i * 0.12) * Math.PI)) * (k < 2.6 ? 3 : 0) : 0, s0 = SPR_SC; ctx.save(); ctx.globalAlpha = a * p; ctx.translate(x0 + cw * (i + 0.5), yy + 42 - hop); ctx.scale(usc, usc); drawUnitArt(artOf(u), 0, 0, 'front', { t: S.t + i * 0.31 }); ctx.restore(); SPR_SC = s0; }); yy += sqh; }
    const q = cl((k - 0.95) / 0.5), o = Math.round(R.orig * eo(q)); P.nine('ps_well', x + 8, yy, w - 16, 19); P.icon('orig', x + 15, yy + 5.5, 1, true); P.text('이번 판 기원석 +' + o, x + 30, yy + 9.5, C.c, { vc: true }); if (R.first) P.text('첫 도달 +' + R.first, x + w - 17, yy + 9.5, '#ffbe72', { a: 'r', vc: true }); yy += 24;
    const t0 = 1.25; if (ul.length) { ctx.save(); ctx.globalAlpha = a * cl((k - t0 + 0.1) / 0.15); P.text('새로 열림', x + 14, yy + 4, '#9fe88a', { vc: true }); ctx.restore(); yy += 11; } ul.forEach((s, i) => { const p = eo((k - t0 - i * 0.22) / 0.2); if (p <= 0) return; if ((M.sn || 0) <= i) { M.sn = i + 1; if (k < t0 + ul.length * 0.22 + 0.3) snd('card'); } const E = ULI.map(([re, f]) => { const m = s.match(re); return m && f(m[1]); }).find(Boolean); ctx.save(); ctx.globalAlpha = a * p; ctx.translate((1 - p) * 30, 0); P.nine('ig5_slotbox', x + 8, yy, w - 16, uh - 2); if (E) MU.icon(E, x + 22, yy + (uh - 2) / 2, uh - 4); P.text(fitT(s, w - 56), x + 36, yy + (uh - 2) / 2, '#f1edf8', { vc: true }); ctx.restore(); yy += uh; });
    ctx.restore(); ctx.globalAlpha = 1; const end = t0 + ul.length * 0.22;
    if (k < end) { P.hit(0, 0, W, H, () => { M.t0 = S.t - 9; }, 4); return; }
    const by = y + ph + 8, st = G.stage, df = G.diff, nx = df < 2 && diffOpen(st, df + 1) ? [st, df + 1, D.DIFF[df + 1].name + ' 도전'] : stageOpen(st + 1) ? [st + 1, 0, '다음 스테이지'] : null, out = f => () => { G = null; S.modal = null; f(); }; let b2 = by;
    if (nb) { P.text('지금 열 수 있는 성장 ' + nb + '개', cx, by + 5, '#a8e0a0', { a: 'c', vc: true }); b2 += 13; }
    const B = [nb ? ['성장', 'gray', out(() => { S.screen = 'tree'; }), 'tree'] : null, nx ? [nx[2], 'blue', out(() => { S.stage = nx[0]; S.diff = nx[1]; startRun(); })] : null, ['로비로', nx ? 'gray' : 'green', out(() => { S.screen = 'lobby'; })]].filter(Boolean), bw = (w - (B.length - 1) * 4) / B.length;
    B.forEach(([l, col, fn, icon], i) => P.btn(x + i * (bw + 4), b2, bw, 26, l, { col, fn, icon, z: 5 }));
  }
  /* v7.55 오너 12-22 '실패 팝업은 실패를 상징하는 디자인' — 깨진 은색 방패(PixelLab, img/ui/fail_shield.png)가 떨어져 쿵 → 갈라진 두 쪽이 벌어짐 → DEFEAT → 차가운 판(ig5_panel 색 변형)
     에 어디까지 버텼는지 · 최고 기록 · 기원석 → 단추 [다시 도전] [로비로](+ 열 수 있는 성장이 있으면 [성장 트리]). 금색 없음 */
  function drawDefeatG(M) {
    overlay(0.72); const ctx = P.ctx, R = G.result, k = S.t - M.t0, Dn = D.DIFF[G.diff], cx = W / 2;
    const sh = P.img('img/ui/fail_shield.png'), sw = 84, shh = sh ? sw * sh.height / sh.width : 80, land = 0.3, fall = Math.min(1, k / land), cy = 62 + shh / 2 - 6;
    if (k >= land && k < land + 0.04 && !M.thud) { M.thud = 1; snd('thud'); S.shake = S.t + 0.25; }
    if (sh) { const sy = cy - (1 - fall * fall) * 70, sc = k < land ? 1.25 - 0.25 * fall : 1 + 0.08 * Math.max(0, Math.sin(Math.min(1, (k - land) / 0.18) * Math.PI)), gap = k < land + 0.05 ? 0 : Math.min(1.5, (k - land - 0.05) / 0.25 * 1.5), al = Math.min(1, k / 0.12);
      ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingEnabled = false; ctx.translate(cx, sy); ctx.scale(sc, sc);
      for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(sd < 0 ? -sw : 0, -shh, sw, shh * 2); ctx.clip(); ctx.translate(sd * gap, sd * gap * 0.3); ctx.rotate(sd * gap * 0.012); ctx.drawImage(sh, -sw / 2, -shh / 2, sw, shh); ctx.restore(); }   /* 갈라진 두 쪽이 벌어짐(그린 그림을 반씩 잘라 움직임) */
      ctx.restore(); }
    const ty = cy + shh / 2 + 16; if (k > land) bigTitle('패배', ty, C.r, (k - land) * 0.9);
    const a1 = Math.min(1, Math.max(0, (k - 0.55) / 0.2)); ctx.globalAlpha = a1;
    const best = Math.max(0, G.reach || 0), got = Math.max(0, R.wave - 1), rec = got > best;
    P.text(D.STAGES[G.stage].name + ' · ' + Dn.name, cx, ty + 20, '#c9ccd8', { a: 'c' });
    P.text(R.wave + ' / ' + Dn.waves + (S.endLoss === G ? '웨이브 · ' + (G.kind(R.wave).boss ? '보스' : '심판') + '전은 하나라도 놓치면 패배' : '웨이브에서 성문이 무너졌어요'), cx, ty + 32, '#eef0f6', { a: 'c' });
    const x = 35, w = 200, y = ty + 46, nb = buyable(), ph = 70; if (!P.nine('ig5_panel_fail', x, y, w, ph)) P.panel(x, y, w, ph, '#2e3038', '#9aa0b0');
    P.text(rec && got > 0 ? '새 최고 기록 · ' + got + '웨이브 버팀' : '버틴 웨이브 ' + got + ' · 최고 ' + best, cx, y + 21, rec && got > 0 ? '#bfe6ff' : '#dfe2ea', { a: 'c', vc: true });
    { const s2 = '이번 판 기원석 +' + R.orig, tw = P.tw(s2) + 14, gx = Math.round(cx - tw / 2); P.icon('orig', gx, y + 31, 1, true); P.text(s2, gx + 14, y + 35, C.c, { vc: true }); }
    P.text('가진 기원석 ' + META.orig, cx, y + 49, '#aeb3c2', { a: 'c', vc: true });
    ctx.globalAlpha = 1;
    if (k > 0.8) { const by = y + ph + 10, st = G.stage, df = G.diff, retry = () => { G = null; S.modal = null; S.stage = st; S.diff = df; startRun(); }, lobby = () => { G = null; S.modal = null; S.screen = 'lobby'; };
      if (nb) { P.text('지금 열 수 있는 성장 ' + nb + '개', cx, by, '#a8e0a0', { a: 'c' }); const b2 = by + 10; P.btn(x, b2, 64, 24, '성장', { icon: 'tree', col: 'gray', fn: () => { G = null; S.modal = null; S.screen = 'tree'; }, z: 5 }); P.btn(x + 68, b2, 64, 24, '다시 도전', { col: 'blue', fn: retry, z: 5 }); P.btn(x + 136, b2, 64, 24, '로비로', { col: 'gray', fn: lobby, z: 5 }); }
      else { P.btn(x, by, 98, 24, '다시 도전', { col: 'blue', fn: retry, z: 5 }); P.btn(x + 102, by, 98, 24, '로비로', { col: 'gray', fn: lobby, z: 5 }); } }
  }
  function drawModal() {
    const M0 = S.modal; if (!M0) { S.modalRef = null; return; } if (S.modalRef !== M0) { S.modalRef = M0; S.modalT = S.t; }
    const ko = M0.out != null && M0.type === 'quit' ? (S.t - M0.out) / 0.12 : 0; if (ko >= 1) { S.modal = null; S.modalRef = null; return; }   /* night 2026-12-23 M-55 C: the pause window closes in 0.12s (shrinks to 0.94 and fades) instead of vanishing in one frame */
    const mk = M0.type === 'absorb' || M0.type === 'core' || M0.type === 'awake' ? 1 : easeB((S.t - S.modalT) / 0.16), ctx0 = P.ctx; if (M0.type === 'quit') { const da = 0.55 * Math.min(1, (S.t - S.modalT) / 0.13) * (1 - ko); P.rect(0, 0, W, H, 'rgba(10,6,14,' + da.toFixed(3) + ')'); M0.dim = 0.001; }   /* M-55 A: the dark layer fades in over 0.13s to 0.55 (was 0.78 from the first frame); drawn before the window scale so it always covers the screen */
    ctx0.save(); if (ko > 0) { const sc = 1 - 0.06 * ko; ctx0.translate(W / 2, H * 0.45); ctx0.scale(sc, sc); ctx0.translate(-W / 2, -H * 0.45); ctx0.globalAlpha = 1 - ko; } else if (mk !== 1) { const sc = 0.9 + 0.1 * mk; ctx0.translate(W / 2, H * 0.45); ctx0.scale(sc, sc); ctx0.translate(-W / 2, -H * 0.45); }   /* 창이 열릴 때 0.16초 동안 살짝 커지며 자리 잡음 */
    try { drawModalIn(); } finally { ctx0.restore(); } if (ko > 0) { P.hits.length = 0; P.hit(0, 0, W, H, () => { }); }   /* no second press while closing */
  }
  function drawModalIn() {
    const M = S.modal; if (!M) return; const p0 = G && G.pending[0];
    if (M.type === 'promo') { overlay(M.go ? 0.78 * (1 - Math.max(0, Math.min(1, (S.t - M.go.t0 - (p0 && p0.to === 3 ? PRO_T3 : PRO_T).fly) / 0.22))) || 0.001 : 0); if (!M.go) P.rect(0, BOT - 4, W, H - BOT + 4, 'rgba(10,6,14,0.6)');   /* v6.75 B-172: 창 아래(복권 · 탭)를 더 어둡게 — 단추 · 안내 글이 탭 위에 겹쳐 보이지 않게 */ const p = p0, u = p && G.unit(p.uid); if (!p || !u) { S.modal = null; return; }
      const oy = midY(28, 337), T = [], pk = i => () => { if (M.sel !== i) { M.sel = i; M.selT = S.t; snd('card'); } }, go = i => () => { if (!PRO) { G.resolve(i); S.modal = null; } else if (!M.go) { M.go = { i, t0: S.t }; proSnd((p.to === 3 ? PRO_T3 : PRO_T).hit, 1); } };
      if (M.go) { promoGo(M, p, u, oy); return; }
      if (p.to === 2) P.nine('ig5_slotbox', 7, 65 + oy, W - 14, PCH - 6);   /* 두 카드 틈으로 뒤 글자가 비치지 않게 */
      if (p.to === 2) for (let b = 0; b < 2; b++) promoCard(T, u, 2, b, 4 + b * 133, 62 + oy, 129, pk(b), M.sel === b, S.look.pick && M.sel != null && M.sel !== b); else if (S.look.pick) promoCard(T, u, 3, u.br, 30, 62 + oy, 210, null, false); else promoCard(T, u, 3, u.br, 70, 62 + oy, 129, null, true);
      P.text(p.to === 2 ? '전직 · 갈래를 고르세요' : '3성 전직', W / 2, 40 + oy, C.y, { a: 'c', f: 'big', ol: 'full', vc: true }); rowT(D.unitName(u.fam, u.g, u.star, u.br) + ' Lv' + u.lv + ' · ' + D.GRADES[u.g], W / 2, 49 + oy, 12, C.tx, { a: 'c' });
      for (const [al, a] of T) { P.ctx.save(); P.ctx.globalAlpha *= al; rowT(...a); P.ctx.restore(); }
      if (p.to === 2) P.btn(55, 290 + oy, 160, 26, M.sel == null ? '카드를 누르세요' : '이 갈래로 전직', { col: 'green', on: M.sel != null, fn: () => { if (M.sel != null) go(M.sel)(); }, z: 6 }); else P.btn(55, 290 + oy, 160, 26, '3성으로 전직', { col: 'green', fn: go(0), z: 6 });
      P.nine('ig5_slotbox', 40, 319 + oy, 190, 17); rowT('흔적 · 레벨은 그대로 따라가요', W / 2, 319 + oy, 17, '#b9b2ca', { a: 'c' });
    } else if (M.type === 'core' || M.type === 'awake') { const ck = S.t - S.modalT, cq = v => Math.max(0, Math.min(1, v)), cctx = P.ctx, go1 = M.go ? 1 - cq((S.t - M.go.t0 - COR_T.fly) / (COR_T.end - COR_T.fly)) : 1; overlay(0.78 * cq(ck / 0.2) * go1 || 0.001); P.rect(0, BOT - 4, W, H - BOT + 4, 'rgba(10,6,14,' + (0.6 * cq(ck / 0.2) * go1).toFixed(3) + ')'); const p = p0; if (!p) { S.modal = null; return; } const isC = p.type === 'core'; if (!p.opts || !p.opts.length) { G.resolve(0); S.modal = null; return; }   /* v6.23 고를 것이 없는 창(옛 저장)은 열지 않고 넘김(B-078) */
      const oy = Math.max(0, Math.min(midY(56, 92 + p.opts.length * 48), Math.round(BOT) - 8 - 92 - p.opts.length * 48));   /* 짧은 화면 = 하단 판의 코어 글자에 카드가 걸치지 않게 판 위에서 멈춤 */ cctx.save(); cctx.globalAlpha = cq(ck / 0.18) * (M.go ? 1 - cq((S.t - M.go.t0) / 0.2) : 1);
      P.text(isC ? '코어' : '각성', W / 2, 60 + oy, '#b98af0', { a: 'c', f: 'big', ol: 'full' }); P.text(isC ? (D.DICE ? '소환 규칙을 하나 고르세요' : '복권 규칙을 하나 고르세요') : '하나를 고르세요', W / 2, 80 + oy, C.tx, { a: 'c' }); cctx.restore();   /* 2026-12-24 f owner: dark fades in, then the cards slide in from the right one by one (0.11s apart, 0.24s each); taps count only after the last card has stopped */
      const inEnd = CORE_IN(p.opts.length - 1) + CORE_DUR, gk = M.go ? S.t - M.go.t0 : -1, take = i => { const k = p.opts[i]; G.resolve(i); S.modal = isC && k === 'crown' && D.DICE_ECO2 ? { type: 'cpick', core: 'crown', first: 1 } : null; };
      if (M.go && gk >= COR_T.end) { take(M.go.i); return; } const gh = gk - COR_T.hit, gf = cq((gk - COR_T.fly) / (COR_T.end - COR_T.fly)), gK = M.go ? proKick(gk, COR_T.hit) : null, gs = S.sockNext || { x: W / 2, y: BOT }, ord = p.opts.map((_, i) => i).sort((a, b) => M.go ? (a === M.go.i) - (b === M.go.i) : a - b);   /* 고른 칸은 맨 위에 */
      if (M.go) { const cy0 = 118 + oy + M.go.i * 48, cy = cy0 + (gs.y - cy0) * gf * gf, cx = W / 2 + (gs.x - W / 2) * gf * gf, hb = P.img('img/fxp/halo.webp'), hs = gh < 0 ? 0.35 + 0.2 * cq(gk / COR_T.hit) + 0.05 * gK.p : 0.8 + 0.25 * easeO(cq(gh / 0.16)); if (hb) { const z = 300 * hs * (1 - 0.8 * gf); cctx.save(); cctx.imageSmoothingEnabled = true; cctx.translate(cx, cy); cctx.scale(1, 0.62 + 0.38 * gf); for (const [m, a, al] of [[1, gk * 0.9, 1], [gh > 0 ? 1 + 0.8 * easeO(cq(gh / 0.3)) : 0.8, -gk * 0.6, gh > 0 ? 1 - cq(gh / 0.3) : 0.7]]) { cctx.save(); cctx.rotate(a); cctx.globalAlpha = cq((gh < 0 ? 0.25 + 0.4 * cq(gk / COR_T.hit) + 0.25 * gK.p : 1 - 0.4 * gf) * al); cctx.drawImage(hb, -z * m / 2, -z * m / 2, z * m, z * m); cctx.restore(); } cctx.restore(); } }
      ord.forEach(i => { const k = p.opts[i]; const o = isC ? D.CORE[k] : D.AWAKE[k], y = 96 + oy + i * 48, cu = cq((ck - CORE_IN(i)) / CORE_DUR); if (cu <= 0) return; if ((M.sn || 0) <= i) { M.sn = i + 1; snd('card'); } cctx.save(); cctx.globalAlpha = cq(cu * 2.5); cctx.translate((1 - easeO(cu)) * 150, 0); const me = M.go && M.go.i === i;
        if (M.go && !me) { const q = cq(gk / 0.22); if (q >= 1) { cctx.restore(); return; } cctx.globalAlpha = 1 - q; cctx.translate(-40 * q * q, 0); }   /* 안 고른 코어 = 옆으로 빠지며 흐려짐 */
        else if (me) { const sc = (gh < 0 ? (gk < 0.06 ? 1 - 0.05 * gk / 0.06 : 0.95 + 0.07 * cq((gk - 0.06) / 0.2) + 0.012 * gK.p) : 1.02 + 0.09 * Math.sin(cq(gh / 0.2) * Math.PI)), f2 = gf * gf; cctx.globalAlpha = 1 - cq((gf - 0.55) / 0.45); cctx.translate(W / 2 + gK.x * 0.9 + (gs.x - W / 2) * f2, y + 22 + (gK.y || 0) + (gs.y - y - 22) * f2); cctx.rotate(gK.r * 0.6); cctx.scale(sc * (1 - 0.93 * easeO(gf)), sc * (1 - 0.7 * f2)); cctx.translate(-W / 2, -y - 22); }
        if (S.look.pick) { P.nine('ps_card', 15, y, 240, 44); P.nine('ps_well', 20, y + 4, 36, 36); if (isC) pic('c_' + k, 38, y + 22, 30); else P.iconC('star', 38, y + 22, 3, true); P.nine('ig5_slotbox', 59, y + 4, 191, 36); rowT(fitT(o.name, 180), 65, y + 5, 13, C.y); { const L0 = wrapL(o.d, 180), L = L0.slice(0, 2); L.forEach((ln, q) => rowT(q === 1 && L0.length > 2 ? fitT(ln + '…', 180) : ln, 65, y + 18 + q * 10.5, L.length > 1 ? 10.5 : 17, C.tx)); } } else { P.panel(15, y, 240, 44, '#3b3142', '#b98af0'); P.inset(19, y + 4, 36, 36, '#1a1520'); if (isC) pic('c_' + k, 37, y + 22, 32); else P.iconC('star', 37, y + 22, 3, true); P.inset(58, y + 3, 193, 16, '#241d2b'); rowT(fitT(o.name, 183), 64, y + 3, 16, C.y); { const L = wrapL(o.d, 186).slice(0, 2); L.forEach((ln, q) => rowT(q === 1 && wrapL(o.d, 186).length > 2 ? fitT(ln + '…', 186) : ln, 62, y + 21 + q * 10, 10, C.tx)); } } if (me) { const wf = gh < 0 ? 0.22 * gK.p * gK.q : Math.max(0.95 * (1 - cq(gh / 0.18)), 0.9 * cq((gk - COR_T.fly + 0.06) / 0.06)); if (wf > 0.01) P.rect(15, y, 240, 44, 'rgba(255,250,228,' + wf.toFixed(3) + ')'); } cctx.restore(); if (ck >= inEnd && !M.go) P.hit(15, y, 240, 44, () => { if (!PRO) { take(i); return; } M.go = { i, t0: S.t }; proSnd(COR_T.hit, 0); }, 5); });   /* 2026-12-28 밤: 고른 코어도 두두두 → 터짐 → 코어 칸으로 빨려 들어감(1.0초) */   /* v7.70 낡은 왕관을 얻으면 바로 그림 고르기 */
    } else if (M.type === 'cpick') { overlay(); drawCorePick(M);
    } else if (M.type === 'absorb') { P.hits.length = 0; P.hit(0, 0, W, H, () => { }); P.rect(0, 0, W, abY0(), 'rgba(10,6,14,0.45)'); if (!S.ab || S.ab.phase !== 'pick') { S.modal = null; return; } drawAbPanel();
    } else if (M.type === 'reward') {   /* v7.57 M-58 (B-216): rest 0.4s before open, then title > subtitle > panel > rows > damage > button in order, 0.12s close. Positions and alpha only, no new art */
      const R = G.reward, ctx = P.ctx, ko = M.out != null ? Math.min(1, (S.t - M.out) / 0.12) : 0, k = S.t - M.t0, cl = v => Math.max(0, Math.min(1, v)), ga = 1 - ko, oy = -6 * ko;
      overlay(0.55 * cl(k / 0.13) * ga);
      const top = R.top && R.top.length ? R.top : null, nr = 1 + (R.ess ? 1 : 0) + (R.orig > 0 ? 1 : 0) + (R.md ? 1 : 0) + (R.mark ? 1 : 0), tR = 0.40 + nr * 0.08, tB = tR + (top ? 0.25 + top.length * 0.06 : 0.15);
      ctx.save(); ctx.globalAlpha = ga; ctx.translate(0, oy);
      bigTitle(R.fail ? '버팀' : '승리', 61, R.fail ? C.tx : C.y, k);
      { const a = cl((k - 0.20) / 0.15); if (a > 0) { ctx.save(); ctx.globalAlpha = ga * a; P.text('웨이브 ' + R.wave + (G.waves > 900 ? '' : ' / ' + G.waves) + (R.fail ? ' · 놓친 적 ' + R.escaped : ' 통과'), W / 2, 89 + 4 * (1 - a), R.fail ? '#d9a0a0' : C.tx, { a: 'c', ol: true }); ctx.restore(); } }
      const x = 35, y = 107 /* 2026-12-25 제목이 웨이브 판을 덮어 9칸 내림 */, w = 200, ph = 12 + nr * 18 + (top ? 80 : 16) + 12, ap = cl((k - 0.30) / 0.17);   /* v7.60 줄 16 · 글자 세로 가운데 · 피해 숫자는 초상 칸 아래(큰 숫자가 칸을 넘지 않게) */
      if (ap > 0) {
        const sc = 0.94 + 0.06 * ap; ctx.save(); ctx.globalAlpha = ga * ap; ctx.translate(x + w / 2, y + ph / 2 - 6 * (1 - ap)); ctx.scale(sc, sc); ctx.translate(-(x + w / 2), -(y + ph / 2));
        if (!P.nine('ps_card', x, y, w, ph)) P.panel(x - 3, y, w + 6, ph, '#3b3142', C.y); let yy = y + 12, ri = 0;   /* 2026-12-27 v7.97 도전 결과 창과 같은 쇠 판 */
        const row = (ic, s2, col) => { const a = cl((k - 0.40 - ri * 0.08) / 0.12); ri++; if (a > 0) { ctx.save(); ctx.globalAlpha = ga * ap * a; ctx.translate(-6 * (1 - a), 0); P.inset(x + 12, yy, w - 24, 16, '#241d2b'); P.iconC(ic, x + 22, yy + 8, 1, true); rowT(fitT(s2, w - 24 - 26), x + 32, yy, 16, col || C.tx); ctx.restore(); } yy += 18; };
        row('gold', '골드 +' + Math.round(R.gold * cl((k - 0.40) / 0.35)) + (R.int ? '  이자 +' + R.int : '') + (R.fail ? ' · 놓침 ×' + D.FAIL_GOLD : ''), C.y); if (R.ess) row('ess', '정수 +' + R.ess, '#d0b0ff'); if (R.orig > 0) row('orig', '기원석 +' + R.orig + (R.first ? ' · 첫 도달 ×' + (T5 && G.has('zx7') ? 3 : D.ORIG_FIRST || 2) : ''), R.first ? C.y : C.c); if (R.mark) row('mark', '보스 인장 +' + R.mark, '#ffc3a0'); if (R.md) row('star', R.md.t + (R.md.orig ? ' · 기원석 +' + R.md.orig : '') + (R.md.mark ? ' · 인장 +' + R.md.mark : ''), '#ffc3a0');
        { const a = cl((k - tR) / 0.12); if (a > 0) { ctx.save(); ctx.globalAlpha = ga * ap * a; rowT('쓰러진 아군 ' + R.deaths + ' · 놓친 적 ' + R.escaped, x + w / 2, yy, 14, '#e6dcc6', { a: 'c' }); if (top) rowT('이번 전투 피해', x + w / 2, yy + 14, 14, '#e6dcc6', { a: 'c' }); ctx.restore(); } }
        if (top) { const dy = yy + 30; top.forEach((t, i) => { const u = G.unit(t.id); if (!u) return; const q = cl((k - tR - 0.1 - i * 0.06) / 0.14); if (q <= 0) return; const cx = x + w / 2 - (top.length * 60 - 4) / 2 + i * 60, ps = q < 0.6 ? 0.9 + 0.14 * (q / 0.6) : 1.04 - 0.04 * ((q - 0.6) / 0.4);
          ctx.save(); ctx.translate(cx + 28, dy + 18); ctx.scale(ps, ps); ctx.translate(-(cx + 28), -(dy + 18)); P.inset(cx, dy, 56, 36, '#241d2b'); { ctx.save(); ctx.beginPath(); ctx.rect(cx + 3, dy + 3, 50, 30); ctx.clip(); drawUnitArt(artOf(u), cx + 28, dy + 29, 'front', { t: S.t }); ctx.restore(); } rowT(String(t.v), cx + 28, dy + 37, 13, i ? C.tx : C.y, { a: 'c' }); ctx.restore(); }); }
        ctx.restore();
      }
      const shop = G.shop && G.wave % 2 === 1, bx = x + 40, by2 = y + ph + 6, qb = cl((k - tB) / 0.12), fail2 = !!R.fail;
      if (qb > 0) { const ps = 1 + (fail2 ? 0.04 : 0.08) * (1 - qb), dn = !M.out && pressedOn(shop ? '상점으로' : '다음 준비') ? 1 : 0, s3 = ps * (dn ? 0.94 : 1); ctx.save(); ctx.globalAlpha = ga * cl(qb * 2); ctx.translate(bx + 60, by2 + 11 + dn); ctx.scale(s3, s3); ctx.translate(-(bx + 60), -(by2 + 11)); P.btn(bx, by2, 120, 22, shop ? '상점으로' : '다음 준비', { col: 'green' }); ctx.restore(); }
      ctx.restore();
      if (M.out != null) { if (ko >= 1) { S.modal = null; setTab(shop ? 'shop' : null); } }
      else P.hit(bx, by2, 120, 22, () => { if (S.t - M.t0 < tB) M.t0 = S.t - 9; else M.out = S.t; }, 5, shop ? '상점으로' : '다음 준비');   /* a press during the beats jumps to the last frame (fast players are not held back) */
    } else if (M.type === 'legion' && MU) { MU.legion(M);
    } else if (M.type === 'road' && MU) { MU.road(M);
    } else if (M.type === 'result' && MU && G.mode) { MU.result(M);
    } else if (M.type === 'result' && UIG && G.result && G.result.win && MU && S.look.win) { drawWinG(M);   /* 2026-12-26 승리 창 */
    } else if (M.type === 'result' && UIG && G.result && !G.result.win) { drawDefeatG(M);   /* v7.55 오너 12-22 실패 창 */
    } else if (M.type === 'result') { overlay(0.7); const R = G.result, k = S.t - M.t0, Dn = D.DIFF[G.diff]; bigTitle(R.win ? '스테이지 클리어' : '패배', 58, R.win ? C.y : C.r, k);
      const sy = H < 500 ? -11 : 0;   /* 짧은 화면: 새로 열린 것이 많으면 아래 글자가 SUMMON 판에 걸려서 제목 아래를 당김 */ P.text(D.STAGES[G.stage].name + ' · ' + Dn.name, W / 2, 104 + sy, R.win ? C.y : C.tx, { a: 'c' }); P.text(R.win ? Dn.waves + '웨이브를 모두 막았어요' : R.wave + ' / ' + Dn.waves + '웨이브에서 성문이 뚫렸어요', W / 2, 116 + sy, C.tx, { a: 'c' });
      const x = 35, y = 134 + sy, w = 200, ul = R.unlock || [], nb = buyable(), ph = 12 + 18 + (R.first ? 18 : 0) + (ul.length ? 14 + ul.length * 12 + 2 : 0) + 16 + 12; P.panel(x - 3, y, w + 6, ph, '#3b3142', R.win ? C.y : C.r); let yy = y + 12;   /* v7.60 줄 16 · 세로 가운데 · 창 안쪽 선 안으로 */
      const row = (s, col, v) => { P.inset(x + 12, yy, w - 24, 16, '#241d2b'); P.iconC('orig', x + 21, yy + 8, 1, true); rowT(s, x + 30, yy, 16, col); rowT(v, x + w - 18, yy, 16, col, { a: 'r' }); yy += 18; };
      row('이번 판 기원석', C.c, '+' + R.orig); if (R.first) row('그중 첫 도달 보너스', C.y, '+' + R.first);
      if (ul.length) { rowT('새로 열림', x + 19, yy, 14, '#7ed06a'); yy += 14; for (const s2 of ul) { rowT(fitT('· ' + s2, w - 40), x + 21, yy, 12, C.tx); yy += 12; } yy += 2; }
      rowT('가진 기원석 ' + META.orig, x + w / 2, yy, 16, C.dim, { a: 'c' });
      const by = y + ph + 8; if (nb) { P.text('지금 열 수 있는 성장 ' + nb + '개', W / 2, by, '#7ed06a', { a: 'c' }); P.btn(x, by + 13, 98, 24, '성장 트리', { icon: 'tree', col: 'blue', fn: () => { G = null; S.modal = null; S.screen = 'tree'; }, z: 5 }); P.btn(x + 102, by + 13, 98, 24, '로비로', { col: 'green', fn: () => { G = null; S.modal = null; S.screen = 'lobby'; }, z: 5 }); }
      else P.btn(x + 40, by + 4, 120, 24, '로비로', { col: 'green', fn: () => { G = null; S.modal = null; S.screen = 'lobby'; }, z: 5 });
    } else if (M.type === 'quit') { overlay(M.dim || 0.55); const qy = UIG ? -22 : 0;   /* night 2026-12-23: 22px higher - the window bottom used to cut the top row of units */ if (UIG) { winF('멈춤', 33, 140 + qy, 204, 130);   /* 2026-12-25 단추가 판 안쪽 장식선에 얹히지 않게 180 → 204 */ P.btn(90, 174 + qy, 90, 20, '속도 ×' + S.speed, { col: 'gray', fn: () => { if (G && G.phase === 'battle') S.speed = S.speed === 1 ? 2 : 1; }, on: !!G && G.phase === 'battle', z: 5 }); } else P.panel(45, 190, 180, 70, '#3b3142'); if (UIG) { const bt = G && G.phase === 'battle'; P.text('로비로 나갈까요?', W / 2, 206 + qy, C.tx, { a: 'c', vc: true }); P.text(bt ? '이 웨이브는 처음부터' : '돌아오면 이어서 해요', W / 2, 218 + qy, bt ? '#ffc0b0' : '#e6dcc6', { a: 'c', vc: true }); }   /* night 2026-12-23 M-55: same question in both phases, what happens on the second line */ else P.text(G && G.phase === 'battle' ? '나가면 이 전투는 처음부터 다시' : '로비로 나갈까요? (이어하기 가능)', W / 2, 206, C.tx, { a: 'c', vc: true }); P.btn(53, 230 + qy, 80, 22, '나가기', { col: 'red', fn: () => { saveT = -9; autosave(); G = null; S.modal = null; S.toasts = []; S.screen = 'lobby'; }, z: 5 }); P.btn(138, 230 + qy, 80, 22, '계속', { col: 'green', fn: () => { M.out = S.t; }, z: 5 });
    } else if (M.type === 'odds') { overlay(); const w = 246, x = 12, notes = ['등급 확률은 성장 트리 연구로 올려요', D.DICE ? '등급은 소환될 때 정해져요' : '등급은 그 복권에서 처음 나올 때 정해져요', '흡수하면 레벨만 올라요'];
      const sp = D.DICE ? [] : Object.keys(D.SPECIAL).filter(k => k !== 'blank' && (D.SPECIAL[k].open || G.has(D.SPECIAL[k].node))), h = 22 + 5 * 22 + 6 + notes.length * 13 + sp.length * 24 + 8 + 22 + 13, y = Math.max(16, Math.round((H - h) / 2) - 16), T = [];
      P.nine('ps_card', x, y, w, h); sign(W / 2, y - 7, 116); let yy = y + 20;
      for (let g = 4; g >= 0; g--, yy += 22) { const open = g === 0 || G.has('g' + g), pv = open ? +gradeOdds(g) : 0; P.nine('ig5_slotbox', x + 11, yy, w - 22, 19); pip(PIP.g + g, x + 15, yy + 5, 4, 9); T.push([D.GRADES[g], x + 24, yy, 19, D.GCOL[g]]);
        if (open) { const bx = x + 58, bw = w - 22 - 58 - 38; pip(PIP.off, bx, yy + 5.5, bw, 8); if (pv > 0) pip(PIP.g + g, bx, yy + 5.5, Math.max(4, bw * pv / 100), 8); T.push([pv.toFixed(2) + '%', x + w - 17, yy, 19, '#fff', { a: 'r' }]); }   /* 막대 길이 = 확률 그대로 */
        else { P.iconC('lock', x + 63, yy + 9.5, 1, true); T.push(['성장 트리에서 열기', x + 71, yy, 19, '#a9a4b8']); } }
      yy += 6; for (const n of notes) { pip(PIP.off, x + 15, yy + 4.5, 4, 4); T.push([n, x + 24, yy, 13, '#e6dcc6']); yy += 13; }
      P.btn(W / 2 - 40, y + h - 13 - 22, 80, 22, '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 5 });
      signT('등급 확률', W / 2, y - 7); for (const a of T) rowT(...a); for (const k of sp) { const o = D.SPECIAL[k]; P.icon(k, x + 14, yy, 1, true); P.wrap(o.name + ': ' + o.d, x + 28, yy, w - 42, C.tx); yy += 24; }
    } else if (M.type === 'faction') { overlay(); const x = 12, nf = Object.keys(D.FACTION).length, hh = 60 + nf * 30 + 6 + 20 + 14, y = winY(Math.max(40, Math.round((H - hh) / 2) - 20), hh), w = 246, F = G.factions(); winF('진영', x, y, w, hh); P.wrap('2성부터 갈래의 역할에 따라 진영이 붙어요. 같은 진영의 서로 다른 유닛이 2명 · 4명이면 켜져요.', x + 14, y + 32, w - 28, '#e6dcc6'); let yy = y + 60;   /* v7.60 두 줄 칸 28 · 글자 세로 가운데 */
      for (const k in D.FACTION) { const Fd = D.FACTION[k], f = F[k], nm = Fd.name + '  ' + f.n + '명', rl = Fd.roles.join(' · '); P.inset(x + 12, yy, w - 24, 28, '#241d2b'); P.rect(x + 14, yy + 3, 3, 22, f.lv ? Fd.col : '#8f7a5c'); rowT(nm, x + 21, yy + 3, 11, f.lv ? Fd.col : C.dim); rowT(fitT(rl, w - 24 - 18 - P.tw(nm) - 8), x + w - 17, yy + 3, 11, C.dim, { a: 'r' }); rowT(fitT('2명: ' + Fd.d.replace('{v}', Fd.v[0]) + '   4명: ' + Fd.v[1] + '%', w - 24 - 14), x + 21, yy + 14, 11, f.lv ? C.tx : '#a79cb4'); yy += 30; }
      P.btn(x + 83, yy + 6, 80, 20, '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'luck') { overlay(); const ks = G.luckSyms(), x = 20, w = W - 40, rows = Math.ceil(ks.length / 4), hh = 66 + rows * 46, y = Math.round((H - hh) / 2) - 20;   /* 행운: 이 복권에 깔린 그림(꽝 제외)을 늘어놓고 하나를 찍는다 → 찍으면 창이 닫힌다 · 그냥 닫으면 안 찍힘 */
      P.panel(x, y, w, hh, '#3b3142'); P.text('행운', W / 2, y + 6, C.y, { a: 'c', f: 'big', ol: 'full' }); P.text('그림 하나를 찍으세요', W / 2, y + 24, C.tx, { a: 'c' }); P.text('다음에 긁은 칸이 그 그림이면 2배 · 웨이브에 한 번', W / 2, y + 35, C.dim, { a: 'c' });
      const cw = Math.floor((w - 16) / 4); ks.forEach((k, i) => { const cx2 = x + 8 + (i % 4) * cw, cy2 = y + 50 + Math.floor(i / 4) * 46, n = G.ticket.cells.filter(c => !c.open && c.sym === k).length, cur = G.luck === k;
        const pq = Math.max(0, Math.min(1, (S.t - (M.t0 || 0) - i * 0.04) / 0.16)), pk = pq < 1 ? Math.max(0.01, easeB(pq)) : 1; P.ctx.save(); P.ctx.globalAlpha = Math.min(1, pq * 3); P.ctx.translate(cx2 + cw / 2, cy2 + 21); P.ctx.scale(pk, pk); P.ctx.translate(-(cx2 + cw / 2), -(cy2 + 21));   /* B-072 그림이 0.04초 간격으로 차례로 튐 */
        P.inset(cx2 + 2, cy2, cw - 4, 42, cur ? '#5a4a22' : '#241d2b'); if (cur) P.frame(cx2 + 2, cy2, cw - 4, 42, '#f2c84b'); P.icon(D.FAM[k] ? D.FAM[k].sym : k, cx2 + (cw >> 1) - 7, cy2 + 3, 2, true); P.text(D.FAM[k] ? D.FAM[k].name : D.SPECIAL[k] ? D.SPECIAL[k].name : k === 'gold5' ? '작은 금화' : k === 'gold' ? '금화' : k, cx2 + (cw >> 1), cy2 + 20, C.tx, { a: 'c' }); P.tiny(n + '칸', cx2 + (cw >> 1) - 5, cy2 + 33, '#cdbb98'); P.ctx.restore();
        P.hit(cx2 + 2, cy2, cw - 4, 42, () => { if (G.setLuck(k)) { S.modal = null; S.luckSet = { k, t0: S.t + 0.08, x0: cx2 + cw / 2, y0: cy2 + 10 }; S.luckClose = { t0: S.t, x, y, w, h: hh, k, cx: cx2 + cw / 2, cy: cy2 + 10 }; snd('luck_set'); } }, 2, 'luck:' + k); });
      P.btn(W / 2 - 34, y + hh - 22, 68, 18, '닫기', { col: 'gray', on: true, fn: () => { S.modal = null; } });
    } else if (M.type === 'fate') { overlay();   /* 2026-12-26 v7.86: 글이 안쪽 테두리에 붙고 '구매 30'이 단추를 넘치던 것 → 칸을 늘림(판 · 색은 그대로). 말도 주사위에 맞게(옛 카드판 말 '긁기' 뺌) */
      const x = 9, w = 252, L = wrapL('미션을 깨면 다음에 나오는 유닛의 등급이 올라요(열어 둔 등급까지). 심판을 이기면 새 미션을 받아요.', w - 36), rh = 40, hh = 36 + L.length * 12 + 6 + 3 * rh + 36, y = winY(Math.round((H - hh) / 2) - 10, hh); winF('운명 스톤', x, y, w, hh);
      let yy = y + 36; for (const l of L) { rowT(l, x + 18, yy - 2, 12, '#e6dcc6'); yy += 12; } yy += 6;
      D.FATE.forEach((F, i) => { const bh = rh - 3; P.inset(x + 12, yy, w - 24, bh, '#241d2b'); if (!G.fateOn(i)) { P.icon('lock', x + 20, yy + (bh - P.iconSize('lock', 1)[1]) / 2, 1, true); rowT(F.tier + ' 스톤 · 성장 트리에서 열어요', x + 38, yy, bh, C.dim); yy += rh; return; }
        const f = G.fate[i], pr = G.fateProg(i), ok = !f.done && pr >= F.need, buy = !f.done && !ok && G.has('stand'), bw = buy ? 68 : 48, bx = x + w - 18 - bw; rowT(F.tier, x + 27, yy, bh, ok ? C.y : C.tx, { f: 'big', a: 'c' });
        rowT(fitT(G.fateName(i) + '  ' + Math.min(pr, 99) + '/' + F.need, bx - x - 44), x + 40, yy + 4, 14, f.done ? C.dim : '#fff'); rowT(fitT('다음 유닛 등급 +' + F.up + ' · 굴림 공짜', bx - x - 44), x + 40, yy + 19, 14, C.dim);
        if (f.done) rowT(f.bought ? '구매함' : '받음', bx + bw / 2, yy, bh, C.dim, { a: 'c' }); else if (buy) { const sc2 = D.STAND[i] * (G.diff + 1); P.btn(bx, yy + 7, bw, 23, '구매 ' + sc2, { icon: 'orig', col: META.orig >= sc2 ? 'blue' : 'off', on: true, fn: () => { if (META.orig < sc2) { toast('기원석이 모자라요'); return; } if (G.buyFate(i)) { META.orig -= sc2; save(); snd('chest'); sysToast('스톤 가판대 · 다음 유닛 등급 +' + F.up, 'good'); S.modal = null; } }, z: 5 }); } else P.btn(bx, yy + 7, bw, 23, '수령', { col: ok ? 'green' : 'off', on: ok, fn: () => { if (G.claimFate(i)) { snd('jackpot'); sysToast('운명 스톤 ' + F.tier + ' · 다음 유닛 등급 +' + F.up, 'good'); S.modal = null; } }, z: 5 }); yy += rh; });
      P.btn(W / 2 - 40, y + hh - 33, 80, 20, '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'army') { overlay(); const x = 12, w = 246, L = G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv), rh = 22, hh = Math.min(H - 120, 36 + Math.max(1, L.length) * rh + 36), y = winY(60, hh, 44); winF('유닛 ' + landed().length + '/' + G.cap, x, y, w, hh); let yy = y + 34;   /* B-204 ② 유닛 탭 · v7.60 글자 세로 가운데 */
      for (const u of L) { if (yy > y + hh - 56) { rowT('… ' + (L.length - L.indexOf(u)) + '명 더', x + w / 2, yy, 14, '#e6dcc6', { a: 'c' }); break; } const rt = '★' + u.star + ' · Lv ' + u.lv; P.inset(x + 12, yy, w - 24, rh - 2, '#241d2b'); gDraw(GI('em_' + u.fam), x + 16, yy + 3, 12, 14); rowT(fitT(D.unitName(u.fam, u.g, u.star, u.br), w - 24 - 24 - P.tw(rt) - 12), x + 33, yy, rh - 2, D.GCOL[u.g]); rowT(rt, x + w - 18, yy, rh - 2, C.tx, { a: 'r' }); P.hit(x + 12, yy, w - 24, rh - 2, () => { S.modal = null; S.sel = u.id; S.selT = S.t; }, 5, '유닛 ' + u.id); yy += rh; }
      if (!L.length) rowT('아직 유닛이 없어요 · [굴리기]', x + w / 2, yy, 16, '#e6dcc6', { a: 'c' });
      P.btn(x + w / 2 - 40, y + hh - 34, 80, 20, '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 5 });
    } else if (M.type === 'bag') { overlay(); const x = 12, w = 246, ic = {}; for (const k of G.items) ic[k] = (ic[k] || 0) + 1;   /* v7.60 줄 높이 = 내용만큼(설명이 길면 두 줄) · 넘치면 '… n개 더' · 창 높이도 내용만큼 */
      const rows = []; for (const k of G.cores) { const d = D.CORE[k].d + (k === 'picky' && G.picky ? ' → ' + D.FAM[G.picky].name : k === 'crown' && G.crownFam ? ' → ' + D.FAM[G.crownFam].name : k === 'ban' && G.banNext ? ' → ' + D.FAM[G.banNext].name : ''), L = wrapL(d, w - 24 - 34).slice(0, 2); rows.push({ core: k, name: D.CORE[k].name, L, h: 6 + 11 + L.length * 10 + 3 }); }
      for (const k in ic) { const name = D.ITEM[k].name + (ic[k] > 1 && !hasLv(k) ? ' ×' + ic[k] : ''), d = itD(k), fit = P.tw(d) <= w - 24 - 24 - 6 - 5 - P.tw(name) - 6, L = fit ? null : wrapL(d, w - 24 - 34); rows.push({ item: k, name, d, L, h: fit ? 20 : 6 + 11 + L.length * 10 + 3 }); }
      const maxH = H - 110;   /* 2026-12-27: 쪽 넘기기가 생겨 길어도 '…'로 자르지 않음 */
      const pgs = [[]]; { let u = 0; for (const r of rows) { if (u + r.h + 2 > maxH - 80 && pgs[pgs.length - 1].length) { pgs.push([]); u = 0; } pgs[pgs.length - 1].push(r); u += r.h + 2; } }   /* 2026-12-27: '… n개 더'로 끝나 나머지를 볼 길이 없던 것 → 쪽 넘기기 */
      const pn = pgs.length, pi = (M.pg || 0) % pn, used = pgs[pi].reduce((s, r) => s + r.h + 2, 0);
      const hh = 34 + Math.max(20, pn > 1 ? Math.max(...pgs.map(p => p.reduce((s, r) => s + r.h + 2, 0))) : used) + 46, y = winY(Math.max(40, Math.round((H - hh) / 2) - 10), hh); winF('코어 · 아이템', x, y, w, hh); let yy = y + 34;
      pgs[pi].forEach(r => { P.nine('ig5_row', x + 12, yy, w - 24, r.h) || P.inset(x + 12, yy, w - 24, r.h, '#241d2b');   /* 높은 칸도 테가 얇은 칸으로(P.inset은 높이 40부터 두꺼운 테 그림이라 글이 테에 얹힘) */
        if (r.item) grIm('well', r.item, x + 15, yy + r.h / 2 - 9, 18, 18); if (r.L) { pic(r.core ? 'c_' + r.core : r.item, x + 24, yy + r.h / 2, 16); rowT(fitT(r.name, w - 24 - 34), x + 36, yy + 3, 11, r.core ? C.y : '#c0f0c8'); r.L.forEach((ln, q) => rowT(ln, x + 36, yy + 14 + q * 10, 10, C.tx)); }
        else { pic(r.item, x + 24, yy + r.h / 2, 16); rowT(r.name, x + 36, yy, r.h, '#c0f0c8'); const x2 = x + 36 + P.tw(r.name) + 6; rowT(fitT(r.d, x + w - 17 - x2), x2, yy, r.h, C.tx); }
        yy += r.h + 2; });
      if (!rows.length) rowT('아직 없어요', x + w / 2, yy, 20, '#e6dcc6', { a: 'c' });
      if (pn > 1) P.btn(x + w / 2 + 4, y + hh - 36, 80, 20, '다음 ' + (pi + 1) + '/' + pn, { col: 'gray', fn: () => { M.pg = (pi + 1) % pn; }, z: 5 }); P.btn(pn > 1 ? x + w / 2 - 84 : x + 83, y + hh - 36, 80, 20, '닫기', { col: 'gray', fn: () => { S.modal = null; }, z: 5 });
    }
  }
  // ───── 로비 · 트리
  const RUN_KEY = 'lb5_run', runKey = () => MU ? MU.key(G) : RUN_KEY; let saveT = 0;   /* 모드 판은 모드마다 따로 저장(캠페인 판을 지우지 않게) */
  function autosave() { if (!G || !S.dirty || S.t - saveT < 1.2 || G.phase === 'battle' || S.deal) return; S.dirty = false; saveT = S.t; try { if (G.phase === 'prep' && !G.pending.length) { const s2 = G.save(); if (s2) localStorage.setItem(runKey(), s2); } else if (G.phase === 'over' || G.phase === 'win') localStorage.removeItem(runKey()); } catch (e) { } }
  function saveBattle(pre) { try { if (!pre) return; const o = JSON.parse(pre); o.inBattle = 1; localStorage.setItem(runKey(), JSON.stringify(o)); } catch (e) { } }   /* 전투 시작 직전 상태 + '전투 중' 표시: 전투 도중 나가거나 새로 고쳐도 준비 화면으로 무를 수 없다(B-014) */
  /* 판을 여는 세 길(새 판 · 이어 하기 · 모드 판)의 화면 상태 초기화는 이 한 곳에서만 — 2026-12-26: 새 판에만 endBeat(진 판의 끝 연출 = 터치 막기)가 안 지워져, 지고 나서 다시 시작하면 아무 터치도 안 먹던 것(v7.55부터). 시험 = tools/shot_again5.py */
  const freshRun = () => Object.assign(S, { wipe: null, endBeat: null, lastEsc: null, holdW: null, ko: null, om: null, dly: [], dAnim: null, cw: null, ab: null, drag: null, pdrag: null, pbuy: null, pq: null, stHold: null, speed: 1, screen: 'run', modal: null, fx: [], flo: [], ua: {}, ma: {}, cellA: {}, cellK: {}, cfly: [], sq: [], sumq: [], hide: {}, sel: null, tip: null, ptip: null, itip: null, ctip: null, absorb: null, conf: [], toast: null, glow: null, banner: null, mdFlag: null, mdRoad: null, mdTip: null, mdTh: {} });
  function resumeRun(key) { preItems(); try { const s2 = localStorage.getItem(typeof key === 'string' ? key : RUN_KEY); if (!s2) return false; G = Game.load(s2, META.nodes); const inB = G.inBattle; delete G.inBattle; freshRun(); window.G5 = G; if (inB) G.startBattle(); return true; } catch (e) { return false; } }   /* 전투 중에 나갔던 판은 같은 전투를 처음부터 바로 다시 시작(같은 씨앗 = 같은 흐름) */
  const hasRun = () => { try { return !!localStorage.getItem(RUN_KEY); } catch (e) { return false; } };
  const preItems = () => setTimeout(() => { for (const k in D.ITEM) P.img('img/i/' + k + '.png'); P.img('img/i/merchant.png'); for (const k in window.FXI || {}) P.img(FXI[k].src); }, 700);   /* v7.82 상점 그림 미리 받기(첫 열기 때 0.2초 빈 칸) */
  function startRun() { if (TUTO && TUTO.on()) { const g9 = TUTO.start(); if (g9) { preItems(); G = g9; TUTO.opened(G); freshRun(); window.G5 = G; return; } } preItems(); try { localStorage.removeItem(RUN_KEY); } catch (e) { } const st0 = stageOpen(S.stage || 0) ? S.stage || 0 : 0, df0 = diffOpen(st0, S.diff || 0) ? S.diff || 0 : 0; G = new Game({ meta: META.nodes, stage: st0, diff: df0, reach: reachOf(st0, df0), seed: q.get('seed') ? +q.get('seed') : undefined }); freshRun(); window.G5 = G; }
  function enterRun(g) { preItems(); G = g; freshRun(); window.G5 = G; }
  /* 도전 화면의 보스 그림: 칸(높이 hm · 폭 wm)에 맞춰 걷는 그림 */
  function drawMonFit(name, cx, foot, t, hm, wm, dim) { const a = (window.CH8 && window.CH8.mon || {})[name] || MON[name]; if (!a) return; const im = P.img(a.src); if (!im) return; const b = a.bh || a.h, k = Math.min(hm / b, wm / a.w * 1.25), ctx = P.ctx, sm = ctx.imageSmoothingEnabled, f = animFrame(a, dim ? 0 : t); ctx.save(); ctx.imageSmoothingEnabled = true; if (dim) ctx.globalAlpha *= 0.45; ctx.drawImage(im, f * a.w, 0, a.w, a.h, cx - a.ax * k, foot - a.ay * k, a.w * k, a.h * k); ctx.restore(); ctx.imageSmoothingEnabled = sm; }
  function drawMonArt(name, x, y, t, sc, dark) { const mo = AN.mons[name]; if (!mo) return 0; const an = mo.move_east, im = P.img(an.src); if (!im) return 0; const f = animFrame(an, t); SPR_SC = sc || 1; const h = sprite(im, f * an.w, 0, an.w, an.h, x, y, an.ax, an.ay, true, 1, dark ? 'dark' : null); SPR_SC = 1; return h; }
  /* ───── 로비 3화면(2026-12-10 오너: Slotbound식 전용 로비 · 코드 디자인 금지) — 시안 art_src/bg_v2/mock_lobby.png
     그림: img/ui/l_*.png(시안에서 직접 자름, tools/lobby_cut5.py) · img/ui/k_*.png(시안을 그대로 베낀 빈 부품, tools/ui_kit5.py --lobby). 코드는 배치 · 투명도 · 글자(글꼴)만 */
  Object.assign(P.UI, { r_wave: { c: 24 }, r_boss: { c: 34 }, r_alert: { c: 14 }, r_tut: { c: 14 }, r_warn: { c: 22 }, r_title: { c: 32 }, r_tag: { c: 12 }, l_screen: { c: 46 }, k_card: { c: 20 }, k_card_off: { c: 20 }, k_title: { c: 48 }, k_info: { c: 20 }, k_row: { c: 36 }, k_board: { c: 24 }, k_banner: { c: 24 }, l2_wall: { c: 150 }, k_btn_blue: { c: 36 }, k_btn_green: { c: 36 }, l2_chip: { c: 20 }, m_tray: { c: 20 } });   /* 9분할 모서리(그림 px) */
  const LB = n => P.img('img/ui/' + n + (n === 'lb3_bg' ? '.jpg' : '.png'));   /* 새 로비 바탕은 사진 같은 그림이라 JPEG(1.7MB → 약 0.3MB) */
  const LOBBY_IMGS = ['l2_wall', 'l2_scene', 'l2_logo', 'l2_ic_tree', 'l2_ic_mast', 'l2_ic_codex', 'l2_ic_set', 'l2_tk', 'l2_sw', 'l2_chip', 'l2_gem', 'l2_chev', 'k_sign', 'k_back', 'k_btn_blue', 'k_btn_green', 'l2_st_meadow', 'l2_st_snow', 'l2_st_volcano', 'l2_st_ruins', 'l2_st_hell', 'l2_st_space', 'k_card', 'k_card_off', 'k_lock', 'k_med_g', 'k_med_s', 'k_med_b', 'k_d0', 'k_d1', 'k_d2', 'k_d2_lock', 'k_title', 'k_info', 'k_row', 'k_board', 'k_banner'];
  const lpic = (n, x, y, w, h, a) => { const im = LB(n); if (!im) return false; const ctx = P.ctx, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; if (a != null) ctx.globalAlpha = a; ctx.drawImage(im, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; if (P.qaBox) P.qaBox('p', n, x, y, w, h, im.src); return true; };
  const lsize = (n, k) => { const im = LB(n); return im ? [im.naturalWidth / 2 * (k || 1), im.naturalHeight / 2 * (k || 1)] : [0, 0]; };   /* 그림 1px = 뒷면 1px = 논리 0.5 */
  const bgArt = (src, x, y, w, h, a) => { const im = P.img(src); if (!im) return; const ctx = P.ctx, sw = im.naturalWidth, sh = im.naturalHeight, k = Math.max(w / sw, h / sh) * 1.25, cw = w / k, ch = h / k, sx = (sw - cw) * 0.45, sy = (sh - ch) * 0.42;   /* 길 가운데쯤을 잘라 창에 맞춤 */
    ctx.save(); if (a != null) ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, sx, sy, cw, ch, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.restore(); };
  const pressPop = (key, x, y, w, h, f) => { const k = S.lpress && S.lpress.k === key ? S.t - S.lpress.t0 : 9, sc = k < 0.12 ? 0.94 : k < 0.24 ? 0.94 + 0.06 * easeB((k - 0.12) / 0.12) : 1; if (sc === 1) { f(); return; } const ctx = P.ctx, cx = x + w / 2, cy = y + h / 2; ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); f(); ctx.restore(); };   /* 누름: 0.12초 눌렸다 튀어나옴(움직임만 코드) */
  const lhit = (key, x, y, w, h, fn, label) => P.hit(x, y, w, h, () => { S.lpress = { k: key, t0: S.t }; const n0 = S.lshake; fn(); if (S.lshake === n0) snd('card'); else S.lpress = null; }, 1, label);   /* v7.43 안 됨(lbNo)이면 눌림 없이 흔들림 + '툭'만 */
  const medalOf = pr => pr >= 3 ? 'k_med_g' : pr >= 2 ? 'k_med_s' : pr >= 1 ? 'k_med_b' : null;
  function lobbyBg() { if (!P.nine('l2_wall', 0, 0, W, H)) P.rect(0, 0, W, H, '#2a1d19'); }   /* B-126: 바탕 나무 판 한 장(가로는 1:1, 세로만 가운데 나뭇결이 늘어남) */
  /* 큰 글(단추 이름): 게임 글꼴 'big'을 1.5배 — 글꼴 1칸 = 뒷면 3px(정수)라 또렷함 */
  /* 2026-12-20 오너 '텍스트 빗나감': 'big'(16.5px) 글을 22px 칸 · 아래 끝에 그대로 두면 테두리에 닿음 → 크기 k 로 줄여 가운데 cy 에 맞춤(한글 'big' 글자 가운데 = 글 y + 8.25) */
  const midText = (s2, x, cy, col, k, a) => { const ctx = P.ctx; ctx.save(); ctx.translate(Math.round(x * 2) / 2, Math.round(cy * 2) / 2); ctx.scale(k, k); P.text(s2, 0, 0, col, { a: a || 'c', f: 'big', ol: 'full', vc: true }); ctx.restore(); };   /* v7.43: 세로 가운데를 글꼴 잉크 높이로(vc) — 예전 8.25 어림값 대신 */
  const bigText = (s2, x, y, col, k) => { const ctx = P.ctx; k = k || 1.5; ctx.save(); ctx.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); ctx.scale(k, k); P.text(s2, 0, 0, col, { a: 'c', f: 'big', ol: 'full' }); ctx.restore(); };
  /* 그림 단추(B-126): 빈 단추 판(9분할) + 아이콘 그림 + 글꼴 이름 — 시안에서 글자째 잘라 늘리던 l_start · l_go 대신 */
  const plateBtn = (plate, ic, label, x, y, w, h) => { P.nine(plate, x, y, w, h) || P.panel(x, y, w, h); const tw = P.tw(label, 'big') * 1.5, [iw2, ih2] = lsize(ic), icw = Math.min(iw2, h * 0.8), ich = iw2 ? icw / iw2 * ih2 : 0, gap = 9, x0 = x + (w - icw - gap - tw) / 2; lpic(ic, x0, y + (h - ich) / 2, icw, ich); midText(label, x0 + icw + gap + tw / 2, y + h / 2, '#fff8e6', 1.5); };
  /* 스테이지 그림(B-126): 스테이지마다 따로 그린 풍경(img/ui/l2_st_*.png) — 없으면 전장 배경을 잘라 씀 */
  const stArt = (si, x, y, w, h, a) => { const St = D.STAGES[si], im = LB('l2_st_' + St.id); if (!im) return bgArt(St.bg, x, y, w, h, a); const ctx = P.ctx, sw = im.naturalWidth, sh = im.naturalHeight, k = Math.max(w / sw, h / sh), cw = w / k, ch = h / k; ctx.save(); if (a != null) ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, (sw - cw) / 2, (sh - ch) / 2, cw, ch, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.restore(); };
  /* v7.51 B-199: 진행 중인 판이 있을 때 PLAY = 확인 창(전엔 확인 없이 판을 지움). 창 = 은색 판 · 단추 = 그린 단추 판 */
  function goPlay() { if (hasRun()) { S.lobConf = 1; return; } S.lob = null; startRun(); }
  function drawRunConf() {
    if (!S.lobConf || S.screen !== 'lobby') return; overlay(0.7); const w = 210, h = 96, x = Math.round((W - w) / 2), y = Math.round(H * 0.44 - h / 2), bw = 86, bh = 24;
    winF('새 판을 시작할까요?', x, y, w, h); P.text('진행 중인 판은 지워져요', W / 2, y + 35, '#e6dcc6', { a: 'c' });
    P.btn(W / 2 - bw - 6, y + h - bh - 14, bw, bh, '새 판', { col: 'red', fn: () => { S.lobConf = 0; S.lob = null; startRun(); }, z: 5 });
    P.btn(W / 2 + 6, y + h - bh - 14, bw, bh, '이어 하기', { col: 'green', fn: () => { S.lobConf = 0; resumeRun(); }, z: 5 });
  }
  function drawLobby() {
    if (!S.preB) { S.preB = 1; if (!UIG) for (const T2 of D.STAGES) for (let d = 0; d < 3; d++) P.img(D.bgOf(D.STAGES.indexOf(T2), d)); for (const n of LOBBY_IMGS) LQ.push('img/ui/' + n + '.png'); }   /* 2026-12-26 옛 전장 배경 18장(2.2MB)은 새 화면에서 안 그림 · 나머지는 뒤에서 받는 줄로 */
    if (S.stage == null) { let s0 = 0; for (let i = 0; i < D.STAGES.length; i++) if (stageOpen(i)) s0 = i; S.stage = s0; S.diff = Math.min(2, progOf(s0)); }
    if (!LOBBY_OLD) { if (LOBBY_V3) drawLobby3(); else drawLobby4(); drawRunConf(); return SETUI.draw(); }
    if (S.lob === 'stages') return drawStages(); if (S.lob === 'diff') return drawDiff();
    const ctx = P.ctx; lobbyBg();
    // B-126(오너 2026-12-10): 통짜 시안 대신 층 — 장면(글자 · UI 없음) · 로고 · 재화 칸 · 메뉴 판 · 단추를 따로 그린 그림으로 조립. 코드는 배치 · 움직임 · 글꼴 글자만
    const hr = hasRun(), shh = 40, sw = W - 40, contH = 9 + shh + 6 + (hr ? 26 : 0) + 26 + 6, by = H - 80 - contH, sH = by + 8;   /* 판 = 내용 높이, 장면 = 나머지 */
    { const im = LB('l2_scene'); if (im) { const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(W * 2 / iw, sH * 2 / ih), cw = W * 2 / k, ch = sH * 2 / k; ctx.imageSmoothingEnabled = k > 1.01; ctx.drawImage(im, (iw - cw) / 2, (ih - ch) * (sH < 300 ? 0.75 : 0.12), cw, ch, 0, 0, W, sH); ctx.imageSmoothingEnabled = false; } }   /* 폭은 1:1(그림 1px = 뒷면 1px), 키 작은 화면은 주로 아래 풀밭을 자름(로고 자리 하늘을 남김) */
    { const [lw, lh] = lsize('l2_logo'), w = Math.min(W - 44, lw, (sH - 100) * 0.9), h = lw ? w / lw * lh : 0, ly = Math.max(24, Math.min(46, sH * 0.07)) + Math.round(Math.sin(S.t * 1.4) * 1.5); lpic('l2_logo', (W - w) / 2, ly, w, h); }   /* 로고: 천천히 1.5px 떠오름 */
    P.nine('l2_chip', 5, 5, 70, 18) || P.inset(5, 5, 70, 18); { const [gw, gh] = lsize('l2_gem'); lpic('l2_gem', 11, 14 - gh / 2, gw, gh); } P.text(String(META.orig), 29, 10, '#f3e3bd', { ol: true });
    P.text('v7.60 · 2026-12-22', W - 5, 9, 'rgba(240,225,200,0.75)', { a: 'r', ol: true });
    // 메뉴 판: 게임 시작 · (이어 하기) · 스테이지 줄
    P.nine('k_board', 4, by, W - 8, contH) || P.panel(4, by, W - 8, contH);
    let y = by + 9;
    pressPop('start', (W - sw) / 2, y, sw, shh, () => plateBtn('k_btn_blue', 'l2_tk', '게임 시작', (W - sw) / 2, y, sw, shh)); lhit('start', (W - sw) / 2, y, sw, shh, () => { S.lob = 'diff'; }, '게임 시작'); y += shh + 6;
    const row = (key, label, sub, fn, hl) => { const rx = 16, rw = W - 32, rh = 22; pressPop(key, rx, y, rw, rh, () => { P.nine('k_row', rx, y, rw, rh) || P.inset(rx, y, rw, rh); if (sub) { P.text(label, rx + 12, y + 7, hl ? C.y : C.dim, { ol: true }); midText(sub, rx + rw - 27, y + rh / 2, '#f3e3bd', 0.82, 'r'); } else midText(label, rx + 12, y + rh / 2, hl ? C.y : '#f3e3bd', 0.82, 'l');   /* v6.84 B-189 ② 고를 정보(단계 이름 · 난이도)를 크게, 칸 이름은 작게 */ }); lhit(key, rx, y, rw, rh, fn, label); y += rh + 4; };
    if (hr) row('resume', '이어 하기', '진행 중인 판', resumeRun, true);
    row('stages', '스테이지', D.STAGES[S.stage].name + ' · ' + D.DIFF[S.diff || 0].name, () => { S.lob = 'stages'; });
    // 아래 둥근 단추 4개: 단추 그림(이름 없음) + 이름은 글꼴
    const nb = D.TREE.filter(n => treeCan(n) && treePay(n)).length, nm2 = D.FAMS6.filter(f => mastCan(f) && META.orig >= D.MAST.cost[mastLv(f)]).length;
    const ics = [['l2_ic_tree', '성장 트리', () => { S.screen = 'tree'; }, nb, true], ['l2_ic_mast', '계열 숙련', () => { if (!META.nodes.mast) { toast('성장 트리에서 계열 숙련을 열어야 해요'); return; } S.screen = 'mast'; }, nm2, !!META.nodes.mast],
      ['l2_ic_codex', '도감', () => { if (!META.nodes.codex) { toast('성장 트리에서 도감을 열어야 해요'); return; } S.screen = 'codex'; S.cxSel = null; }, 0, !!META.nodes.codex], ['l2_ic_set', META.mute ? '소리 꺼짐' : '소리 켜짐', () => { META.mute = !META.mute; save(); if (window.SND5) SND5.set(!META.mute); toast(META.mute ? '소리를 껐어요' : '소리를 켰어요', 'info'); }, 0, true]];
    const iw = 50, ih = 68, gap = (W - 8 - iw * 4) / 5; ics.forEach(([n, lab, fn, badge, on], i) => { const x = 4 + gap + i * (iw + gap), yy = H - ih - 6, nm = ['성장', '숙련', '도감', '설정'][i]; pressPop(n, x, yy, iw, ih, () => { lpic(n, x, yy, iw, iw * 1.03, on ? 1 : 0.5); if (!on) P.icon('lock', x + iw / 2 - 3, yy + 21, 1, true); midText(nm, x + iw / 2, yy + iw + 8.5, on ? '#f3e3bd' : '#9a8a74', 0.86); });
      if (badge) { P.nine('l2_chip', x + iw - 15, yy - 1, 17, 13) || P.panel(x + iw - 15, yy - 1, 17, 13); P.text(String(Math.min(9, badge)), x + iw - 6.5, yy + 1.5, '#fff', { a: 'c', ol: true }); }
      lhit(n, x, yy, iw, ih, fn, lab); });
  }
  /* ───── 새 로비 v7.43(오너 2026-12-21 '로비가 통짜 한 장이라 올드함 → Slotbound처럼 난이도 카드 · 디자인 글자 · 열리지 않은 곳은 잠금 표시, 세로로')
     한 화면에 다 모음: 로고 → 스테이지 판(◀ ▶로 바꿈) → 난이도 카드 3장(쉬움 · 보통 · 어려움, 잠긴 곳 = 사슬 · 자물쇠 카드) → 출전 판 → (이어 하기) → 아래 아이콘 4개.
     그림 = img/ui/lb3_*.png(GPT 모델 gpt-image-2 — 그림교환으로 노트북에 맡김, art_src/lobby_v3/p_*.txt · tools/lobby3_cut5.py). 코드는 배치 · 움직임(누름 · 숨 · 흔듦)과 글꼴 글자만.
     안 됨(잠긴 카드 · 잠긴 스테이지 출전 · 잠긴 메뉴)은 글 대신 흔들림 + '툭' 소리. ?lobby=old = 예전 로비(3화면) */
  const LOBBY_OLD = q.get('lobby') === 'old';
  const LB3_IMGS = ['lb3_bg', 'lb3_card_easy', 'lb3_card_normal', 'lb3_card_hard', 'lb3_card_lock', 'lb3_w_easy', 'lb3_w_normal', 'lb3_w_hard', 'lb3_w_go', 'lb3_plate', 'lb3_arr_l', 'lb3_arr_r', 'lb3_play', 'lb3_lock', 'lb3_medal_b', 'lb3_medal_s', 'lb3_medal_g'];
  const LB3_CARD = ['lb3_card_easy', 'lb3_card_normal', 'lb3_card_hard'], LB3_W = ['lb3_w_easy', 'lb3_w_normal', 'lb3_w_hard'], LB3_MED = ['lb3_medal_b', 'lb3_medal_s', 'lb3_medal_g'];
  const lbNo = key => { S.lshake = { k: key, t0: S.t }; snd('thud'); };   /* 안 됨: 그 부품만 옆으로 흔들림(0.32초) */
  const lbShakeX = key => { const L = S.lshake; if (!L || L.k !== key) return 0; const u = S.t - L.t0; return u < 0.32 ? Math.sin(u * 55) * 3.2 * (1 - u / 0.32) : 0; };
  const lbAsp = n => { const im = LB(n); return im && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 0.3; };
  function drawLobby3() {
    const ctx = P.ctx; for (const n of LB3_IMGS) LB(n);
    if (S.lview != null && (S.lview < 0 || S.lview >= D.STAGES.length || S.lview === S.stage)) S.lview = null;
    const si = S.lview != null ? S.lview : S.stage, St = D.STAGES[si], ready = St.ready !== false, sOpen = stageOpen(si) && ready;   /* S.lview = 넘겨 보는 잠긴 스테이지(고른 스테이지 S.stage 는 열린 곳만) */ if (sOpen && !diffOpen(si, S.diff || 0)) S.diff = Math.min(2, progOf(si)); const di = S.diff || 0;
    // 바탕: 보랏빛 저녁 야영지(위쪽 성 · 천막을 남기고 자름)
    { const im = LB('lb3_bg'); if (im) { const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(W / iw, H / ih), cw = W / k, ch = H / k; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, (iw - cw) / 2, (ih - ch) * 0.25, cw, ch, 0, 0, W, H); ctx.restore(); } else lobbyBg(); }
    // 자리 계산(폰 세로 375×667 = 논리 약 270×480 까지)
    const hr = hasRun(), topY = 24, icH = 68, icY = H - icH - 6, plW = Math.min(W - 84, 190), plH = plW * lbAsp('lb3_plate'), arW = 30, arH = arW * lbAsp('lb3_arr_l');
    const pyW = Math.min(W - 36, 238), pyH = pyW * lbAsp('lb3_play'), rsH = hr ? 26 : 0, avail = icY - 6 - topY, fixed = Math.max(plH, arH) + pyH + rsH;
    const rs = lbAsp('lb3_card_easy') + lbAsp('lb3_card_normal') + lbAsp('lb3_card_hard');
    const cw = Math.min(W - 22, (avail - fixed - 108) / rs), cGap = 5, cardsH = cw * rs + cGap * 2;
    let logoH = Math.min(112, avail - fixed - cardsH - 30); if (logoH < 34) logoH = 0; const gapN = logoH ? 5 : 4, g = Math.max(4, (avail - fixed - cardsH - logoH) / gapN);
    let y = topY + (logoH ? g * 0.4 : g);
    if (logoH) { const [lw, lh] = lsize('l2_logo'), h = logoH, w = lw ? Math.min(W - 30, h / lh * lw) : 0, hh = lw ? w / lw * lh : 0; lpic('l2_logo', (W - w) / 2, y + (h - hh) / 2 + Math.round(Math.sin(S.t * 1.4) * 1.5), w, hh); y += h + g * 0.9; }   /* 로고: 천천히 떠오름 */
    // 재화 · 판 번호
    P.nine('l2_chip', 5, 5, 70, 18) || P.inset(5, 5, 70, 18); { const [gw, gh] = lsize('l2_gem'); lpic('l2_gem', 11, 14 - gh / 2, gw, gh); } P.text(String(META.orig), 29, 14, '#f3e3bd', { ol: true, vc: true });
    P.text('v7.60 · 2026-12-22', W - 5, 9, 'rgba(240,225,200,0.75)', { a: 'r', ol: true });
    // 스테이지 판: ◀ 이름 ▶ (열린 곳까지만 넘김, 잠긴 다음 스테이지도 보여 줌 = 자물쇠)
    { const rowH = Math.max(plH, arH), px = (W - plW) / 2, py = y + (rowH - plH) / 2, sx = lbShakeX('stage');
      const canL = si > 0, canR = si + 1 < D.STAGES.length && sOpen;   /* 잠긴 곳은 바로 다음 하나까지만 넘겨 봄 */
      const arrow = (n, ax, ok, dir) => { const ay = y + (rowH - arH) / 2; pressPop(n, ax, ay, arW, arH, () => lpic(n, ax, ay, arW, arH, ok ? 1 : 0.35)); lhit(n, ax - 4, ay - 4, arW + 8, arH + 8, () => { if (!ok) { lbNo(n); return; } const ni = si + dir; if (stageOpen(ni) && D.STAGES[ni].ready !== false) { S.stage = ni; S.lview = null; S.diff = Math.min(2, progOf(ni)); } else S.lview = ni; S.lshake = null; }, dir < 0 ? '이전 스테이지' : '다음 스테이지'); };
      arrow('lb3_arr_l', px - arW - 6, canL, -1); arrow('lb3_arr_r', px + plW + 6, canR, 1);
      lpic('lb3_plate', px + sx, py, plW, plH);
      if (sOpen) midText(St.name, W / 2 + sx, py + plH / 2, '#fbe9c2', 0.92);
      else { const lh = plH * 0.62, lw2 = lh * lbAsp('lb3_lock') ** -1; lpic('lb3_lock', W / 2 - lw2 / 2 + sx, py + (plH - lh) / 2, lw2, lh); }   /* 잠긴 스테이지 = 이름 대신 자물쇠 */
      lhit('stage', px, py, plW, plH, () => { if (!sOpen) lbNo('stage'); }, '스테이지 ' + (sOpen ? St.name : '잠김'));
      y += rowH + g; }
    // 난이도 카드 3장
    for (let d = 0; d < 3; d++) { const open = sOpen && diffOpen(si, d), on = open && di === d, n = open ? LB3_CARD[d] : 'lb3_card_lock', ch = cw * lbAsp(LB3_CARD[d]), x = (W - cw) / 2, cy0 = y, key = 'd' + d, sx = lbShakeX(key);
      const hc = cw * lbAsp(n), yy = cy0 + (ch - hc) / 2;
      pressPop(key, x, cy0, cw, ch, () => { const pop = on ? 1 + 0.018 * Math.sin(S.t * 4) : 0.965, cx = x + cw / 2, cyy = cy0 + ch / 2; ctx.save(); ctx.translate(cx + sx, cyy); ctx.scale(pop, pop); ctx.translate(-cx, -cyy);
        lpic(n, x, yy, cw, hc, on || !open ? 1 : 0.82);
        if (on) { ctx.globalCompositeOperation = 'lighter'; lpic(n, x, yy, cw, hc, 0.16 + 0.1 * Math.sin(S.t * 4)); ctx.globalCompositeOperation = 'source-over'; }   /* 고른 카드: 같은 그림이 빛으로 한 겹 숨 쉼 */
        const body = cw * 0.3, medal = open && progOf(si) > d, mh = body * 0.86, mw = mh / lbAsp(LB3_MED[d]), mx = x + cw - mw - cw * 0.05;
        if (medal) lpic(LB3_MED[d], mx, cyy - mh / 2 + 1, mw, mh);   /* 깬 난이도 = 메달(쉬움 동 · 보통 은 · 어려움 금) */
        const wn = LB3_W[d], wa = lbAsp(wn), wh = open ? body * 0.6 : body * (d === 2 ? 0.34 : 0.4), ww = wh / wa, wcx = open ? (x + cw * 0.27 + (medal ? mx : x + cw * 0.96)) / 2 : x + cw * (d === 2 ? 0.84 : 0.815);
        lpic(wn, wcx - ww / 2, cyy - wh / 2, ww, wh, open ? 1 : 0.92);   /* 이름 = 그린 글자(잠긴 카드는 자물쇠 오른쪽에 작게) */
        ctx.restore(); });
      lhit(key, x, cy0, cw, ch, () => { if (!open) { lbNo(key); return; } S.diff = d; }, '난이도 ' + D.DIFF[d].name);
      y += ch + cGap; }
    y += g - cGap;
    // 출전 판(엄지 자리)
    { const x = (W - pyW) / 2, sx = lbShakeX('go'), ok = sOpen && diffOpen(si, di);
      pressPop('go', x, y, pyW, pyH, () => { lpic('lb3_play', x + sx, y, pyW, pyH, ok ? 1 : 0.55); if (ok) { ctx.globalCompositeOperation = 'lighter'; lpic('lb3_play', x, y, pyW, pyH, 0.08 + 0.07 * Math.sin(S.t * 3)); ctx.globalCompositeOperation = 'source-over'; }
        const wh = pyH * 0.62, ww = wh / lbAsp('lb3_w_go'); lpic('lb3_w_go', W / 2 - ww / 2 + sx, y + pyH / 2 - wh / 2 - 1, ww, wh, ok ? 1 : 0.6); });
      lhit('go', x, y, pyW, pyH, () => { if (!ok) { lbNo('go'); return; } goPlay(); }, '출전');
      y += pyH; }
    if (hr) { y += 5; const w = Math.min(W - 110, 150), h = 21, x = (W - w) / 2; pressPop('resume', x, y, w, h, () => { lpic('lb3_plate', x, y, w, h); midText('이어 하기', W / 2, y + h / 2, '#a8f090', 0.72); }); lhit('resume', x, y, w, h, resumeRun, '이어 하기'); }
    // 아래 아이콘 4개(성장 · 숙련 · 도감 · 소리): 잠긴 메뉴 = 흐린 아이콘 + 자물쇠 그림, 누르면 흔들림
    const nb = D.TREE.filter(n => treeCan(n) && treePay(n)).length, nm2 = D.FAMS6.filter(f => mastCan(f) && META.orig >= D.MAST.cost[mastLv(f)]).length;
    const ics = [['l2_ic_tree', '성장 트리', '성장', () => { S.screen = 'tree'; }, nb, true], ['l2_ic_mast', '계열 숙련', '숙련', () => { S.screen = 'mast'; }, nm2, !!META.nodes.mast],
      ['l2_ic_codex', '도감', '도감', () => { S.screen = 'codex'; S.cxSel = null; }, 0, !!META.nodes.codex], ['l2_ic_set', META.mute ? '소리 꺼짐' : '소리 켜짐', '소리', () => { META.mute = !META.mute; save(); if (window.SND5) SND5.set(!META.mute); }, 0, true]];
    const iw = 50, gap = (W - 8 - iw * 4) / 5; ics.forEach(([n, lab, nm, fn, badge, on], i) => { const x = 4 + gap + i * (iw + gap), yy = icY, sx = lbShakeX(n), dim = !on || (i === 3 && META.mute);
      pressPop(n, x, yy, iw, icH, () => { lpic(n, x + sx, yy, iw, iw * 1.03, dim ? 0.5 : 1); if (!on) { const lh = 20, lw2 = lh / lbAsp('lb3_lock'); lpic('lb3_lock', x + iw / 2 - lw2 / 2 + sx, yy + iw * 0.5 - lh / 2, lw2, lh); } midText(nm, x + iw / 2 + sx, yy + iw + 8.5, dim ? '#a8977e' : '#f3e3bd', 0.82); });
      if (badge && on) { P.nine('l2_chip', x + iw - 15, yy - 1, 17, 13) || P.panel(x + iw - 15, yy - 1, 17, 13); P.text(String(Math.min(9, badge)), x + iw - 6.5, yy + 5.5, '#fff', { a: 'c', ol: true, vc: true }); }
      lhit(n, x, yy, iw, icH, () => { if (!on) { lbNo(n); return; } if (i < 3) S.lview = null; fn(); }, lab); });   /* 다른 화면으로 가면 넘겨 보던 잠긴 스테이지는 접음 */
  }
  /* ───── 스팀형 로비 v7.44(오너 2026-12-21 2차: '로비 풍이 너무 올드 · 한글 표기도 올드 → 슬롯 바운드처럼 스팀형 디자인으로 그대로')
     기준 = 슬롯 바운드 타이틀 · 난이도 화면(art_src/lobby_v4/ref_steam/sb_title_diff.jpg): 차분한 픽셀 풍경 위에 영문 픽셀 로고 · 무광 자주 판 하나 · 픽셀 대문자 글자 · 작은 픽셀 아이콘.
     우리 것: 그림 = PixelLab(바탕 · 판 · 아이콘 16 · 글꼴 LBDisp · 예전 LBPix) + 로고 = GPT 모델(gpt-image-2) — 그림교환으로 노트북에 맡김(art_src/lobby_v4, tools/lobby4_cut5.py). 슬롯 바운드 그림 · 로고 · 캐릭터는 쓰지 않음.
     코드 = 배치 · 움직임(누름 · 흔듦 · 숨) · 정해진 글꼴 글자만. 상태 = 색 · 모양(금테 = 고름 · 회색 판 + 자물쇠 = 잠김 · 메달 = 깸). ?lobby=v3 = 바로 전 로비 · ?lobby=old = 예전 3화면 */
  Object.assign(P.UI, { lb4_panel: { c: 40 }, lb4_btn: { c: 18 }, lb4_btn_on: { c: 18 }, lb4_btn_off: { c: 18 }, lb4_btn_go: { c: 18 }, lb4_tile: { c: 20 }, lb4_tile_on: { c: 20 }, lb4_tile_off: { c: 20 }, lb4_sq: { c: 16 }, lb4_sq_on: { c: 16 }, lb4_sq_off: { c: 16 }, lb4_chip: { c: 16 }, lb4_chip_on: { c: 16 }, lb4_chip_red: { c: 16 }, lb4_btn2: { c: 16 }, lb4_btn2_go: { c: 16 }, lb4_btn2_off: { c: 16 }, lb4_btn2_on: { c: 16 }, lb4_btn2_blue: { c: 16 }, lb4_btn2_red: { c: 16 }, lb4_btn2_or: { c: 16 }, lb4_btn_blue: { c: 18 }, lb4_btn_red: { c: 18 }, lb4_btn_or: { c: 18 }, lb4_chip_off: { c: 16 }, lb4_panel_on: { c: 40 }, lb4_panel_off: { c: 40 } });
  const LOBBY_V3 = q.get('lobby') === 'v3';
  const LB4_IMGS = ['lb4_bg', 'lb4_logo', 'lb4_panel', 'lb4_btn', 'lb4_btn_go', 'lb4_tile', 'lb4_tile_on', 'lb4_tile_off', 'lb4_sq', 'lb4_sq_off', 'lb4_chip', 'lb4_chip_on', 'lb4_btn2_go', 'lb4_btn2_off',
    'lb4_ic_tree', 'lb4_ic_swords', 'lb4_ic_book', 'lb4_ic_pause', 'lb4_ic_lock', 'lb4_ic_medal_b', 'lb4_ic_medal_s', 'lb4_ic_medal_g', 'lb4_ic_arr_l', 'lb4_ic_arr_r', 'lb4_ic_play', 'lb4_ic_gem', 'lb4_ic_helm_easy', 'lb4_ic_helm_normal', 'lb4_ic_helm_hard', 'lb4_ic_helm_easy_off', 'lb4_ic_helm_normal_off', 'lb4_ic_helm_hard_off'];
  const LB4_HELM = ['lb4_ic_helm_easy', 'lb4_ic_helm_normal', 'lb4_ic_helm_hard'], LB4_MED = ['lb4_ic_medal_b', 'lb4_ic_medal_s', 'lb4_ic_medal_g'], LB4_DCOL = ['#8fe07a', '#ffd75e', '#ff7a6b'];   /* 난이도 글 색 = 슬롯 바운드 판 시작 띠와 같은 뜻(쉬움 초록 · 보통 노랑 · 어려움 빨강) */
  /* 픽셀 글자: 글꼴 1칸 = 논리 k px, (x, cy) = 글자 가운데 */
  const pxText = (s2, x, cy, col, k, a, ink) => { const ctx = P.ctx; ctx.save(); ctx.translate(Math.round(x * 2) / 2, Math.round(cy * 2) / 2); ctx.scale(k, k); P.text(s2, 0, 0, col, { a: a || 'c', f: 'px', ol: true, vc: true, ink }); ctx.restore(); };
  const pxW = (s2, k) => P.tw(s2, 'px') * k;
  /* 그림 하나를 높이 h로(가로는 비율대로), 가운데 (cx, cy) */
  const icAt = (n, cx, cy, h, a) => { const r = lbAsp(n) || 1, w = h / r; return lpic(n, cx - w / 2, cy - h / 2, w, h, a); };
  function drawLobby4() {
    const ctx = P.ctx; for (const n of LB4_IMGS) LB(n);
    if (S.lview != null && (S.lview < 0 || S.lview >= D.STAGES.length || S.lview === S.stage)) S.lview = null;
    const si = S.lview != null ? S.lview : S.stage, St = D.STAGES[si], ready = St.ready !== false, sOpen = stageOpen(si) && ready; if (sOpen && !diffOpen(si, S.diff || 0)) S.diff = Math.min(2, progOf(si)); const di = S.diff || 0;
    // 바탕: 안개 낀 저녁 숲 · 무너진 제단의 금빛 주사위(아래를 남기고 자름)
    { const im = LB('lb4_bg'); if (im) { const iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(W / iw, H / ih), cw = W / k, ch = H / k; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, (iw - cw) / 2, (ih - ch) * 0.85, cw, ch, 0, 0, W, H); ctx.restore(); } else P.rect(0, 0, W, H, '#241a2c'); }
    // 위: 기원석 · 판 번호
    P.nine('lb4_chip', 6, 6, 66, 20); icAt('lb4_ic_gem', 17, 16, 13); pxText(String(META.orig), 28, 16, '#e9f6ff', 0.625, 'l');
    pxText('V8.19', W - 39, 16, 'rgba(214,198,232,0.8)', 0.5, 'r');
    // 자리 계산
    const hr = hasRun(), icS = 38, labK = 0.5, icRowH = icS + 4 + 9, icY = H - icRowH - 8, pw = Math.min(W - 24, 250), pad = 14, tw = (pw - pad * 2 - 16) / 3, th = Math.round(tw * 1.36), playH = 36, rsH = hr ? 30 : 0;
    const RL = TRU && D.TR.on && sOpen && G !== undefined ? D.TR.rule(si, di) : null, rlH = TRU && D.TR.on ? 32 : 0, SM = TRU && St.ready !== false ? TRU.map(si, 0) : null;   /* v8.00 오너 2026-12-27: 스테이지마다 상징 · 난이도 칸마다 그 전장 풍경 · 고른 칸의 규칙 한 줄 */
    if (S.lbS !== si) { S.lbD = S.lbS == null ? 0 : si > S.lbS ? 1 : -1; S.lbS = si; S.lbT = S.t; if (TRU) for (let d9 = 0; d9 < 3; d9++) { const m9 = TRU.map(si, d9); if (m9) P.img('img/st/th_' + m9 + '.webp'); } } S.lbOn = S.t; if (TRU && sOpen) TRU.pre(si, di);
    /* 손가락으로 좌우로 밀어 스테이지 넘기기(화살표와 같은 일): 미는 동안 살짝 따라오고, 넘어가면 그 방향에서 미끄러져 들어옴 */
    const LX = S.lsw && S.lsw.mv ? Math.max(-34, Math.min(34, S.lsw.dx * 0.45)) : (S.lbD || 0) * 40 * Math.pow(1 - Math.min(1, (S.t - S.lbT) / 0.26), 3);
    const panelH = pad + 24 + 4 + 12 + 10 + th + rlH + 12 + playH + rsH + pad, top = 30, avail = icY - 10 - top, lr = lbAsp('lb4_logo') || 0.5;
    const logoH = Math.max(0, Math.min(150, (W - 40) * lr, avail - panelH - 18)), gap = Math.max(6, (avail - panelH - logoH) / 3);
    const logoY = top + gap * 0.9, py = Math.round(logoY + logoH + gap * 1.2), px = Math.round((W - pw) / 2);
    // 로고: 영문 픽셀 로고(천천히 떠오름)
    if (logoH > 30) { const lw = logoH / lr, ly = logoY + Math.round(Math.sin(S.t * 1.3) * 1.5); if (!lpic('lb4_logo', (W - lw) / 2, ly, lw, logoH)) { pxText('LOTTO', W / 2, ly + logoH * 0.3, '#f3dcf2', 2); pxText('BOUND', W / 2, ly + logoH * 0.72, '#f3dcf2', 2); } }
    // 판
    if (!S.setW) {   /* 설정 창이 떠 있을 땐 판을 안 그림 — 창 테두리에 반쯤 잘린 글자가 비침(2026-12-28 겹침 점검) */
    P.nine('lb4_panel', px, py, pw, panelH, 0.97); let y = py + pad;
    { const sq = 24, canL = si > 0, canR = si + 1 < D.STAGES.length && sOpen, sx = lbShakeX('stage') + LX; S.lbGo = dir => { const ok = dir < 0 ? canL : canR, key = 'arr' + dir; if (!ok) { lbNo(key); return; } const ni = si + dir; if (stageOpen(ni) && D.STAGES[ni].ready !== false) { S.stage = ni; S.lview = null; S.diff = Math.min(2, progOf(ni)); } else S.lview = ni; S.lshake = null; snd('card'); };
      const arrow = (n, ax, ok, dir) => { const key = 'arr' + dir; pressPop(key, ax, y, sq, sq, () => { P.nine(ok ? 'lb4_sq' : 'lb4_sq_off', ax, y, sq, sq); icAt(n, ax + sq / 2, y + sq / 2, 13, ok ? 1 : 0.35); });
        lhit(key, ax - 5, y - 5, sq + 10, sq + 10, () => S.lbGo(dir), dir < 0 ? '이전 스테이지' : '다음 스테이지'); };
      arrow('lb4_ic_arr_l', px + pad, canL, -1); arrow('lb4_ic_arr_r', px + pw - pad - sq, canR, 1);
      { const em = SM && P.img('img/st/em_' + SM.split('_')[0] + '.webp'), sw = pxW('STAGE ' + (si + 1), 1), ew = em ? 26 : 0, k9 = Math.min(1, (S.t - S.lbT) / 0.28), po = em ? 1 + 0.35 * Math.sin(k9 * Math.PI) * (1 - k9 * 0.4) : 1, x9 = W / 2 - (sw + ew) / 2; if (em) { const z = 25 * po; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = sOpen ? 1 : 0.35; ctx.drawImage(em, x9 + 11 - z / 2 + sx, y + sq / 2 - z / 2, z, z); ctx.globalAlpha = 1; }   /* 스테이지 상징: 넘길 때 한 번 톡 커짐 */
        pxText('STAGE ' + (si + 1), x9 + ew + sw / 2 + sx, y + sq / 2, sOpen ? '#f6ecff' : '#9b8eab', 1); }
      y += sq + 4;
      if (sOpen) pxText(St.en || St.name, W / 2 + sx, y + 6, '#cdb6ec', 0.625);
      else { const s2 = ready ? '???' : 'COMING SOON', w2 = pxW(s2, 0.625); icAt('lb4_ic_lock', W / 2 - w2 / 2 - 7 + sx, y + 6, 11); pxText(s2, W / 2 + 6 + sx, y + 6, '#9b8eab', 0.625); }
      lhit('stage', px + pad + sq + 6, y - sq - 4, pw - (pad + sq + 6) * 2, sq + 4 + 15, () => { if (!sOpen) lbNo('stage'); }, '스테이지 ' + (sOpen ? St.name : '잠김'));
      y += 12 + 10; }
    // 난이도 3칸: 투구 + 영문 이름 + 웨이브 수 · 깬 곳 = 메달 · 잠김 = 회색 판 + 어두운 투구 + 자물쇠
    for (let d = 0; d < 3; d++) { const open = sOpen && diffOpen(si, d), on = open && di === d, x = px + pad + d * (tw + 8), key = 'd' + d, sx = lbShakeX(key), Dn = D.DIFF[d];
      pressPop(key, x, y, tw, th, () => { ctx.save(); ctx.translate(sx + LX * 0.6, on ? -2 : 0);
        P.nine(on ? 'lb4_tile_on' : open ? 'lb4_tile' : 'lb4_tile_off', x, y, tw, th);
        if (on) { ctx.globalCompositeOperation = 'lighter'; P.nine('lb4_tile_on', x, y, tw, th, 0.1 + 0.07 * Math.sin(S.t * 4)); ctx.globalCompositeOperation = 'source-over'; }   /* 고른 칸: 같은 그림이 빛으로 숨 쉼 */
        const hcy = y + th * 0.36 + (on ? Math.round(Math.sin(S.t * 3) * 1) : 0), th9 = SM && P.img('img/st/th_' + TRU.map(si, d) + '.webp');
        if (th9) { const iw = tw - 12, ih = th * 0.52, ix = x + 6, iy = y + 6, a9 = th9.width / th9.height, cw9 = Math.min(th9.width, th9.height * iw / ih), ch9 = cw9 * ih / iw; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = open ? 1 : 0.28; ctx.drawImage(th9, (th9.width - cw9) * 0.55, (th9.height - ch9) / 2, cw9, ch9, ix, iy, iw, ih); ctx.globalAlpha = 1; if (P.qaBox) P.qaBox('p', 'st:th', ix, iy, iw, ih); }
        else icAt(open ? LB4_HELM[d] : LB4_HELM[d] + '_off', x + tw / 2, hcy, Math.min(tw * 0.62, th * 0.5));
        if (!open) icAt('lb4_ic_lock', x + tw / 2, th9 ? y + 6 + th * 0.26 : hcy, 15);
        if (open && progOf(si) > d) icAt(LB4_MED[d], x + tw - 13, y + 13, 17);
        const lk = Math.min(0.625, (tw - 8) / pxW(Dn.en, 1)); pxText(Dn.en, x + tw / 2, y + th * 0.7, open ? LB4_DCOL[d] : '#6f6479', lk);
        P.text(Dn.waves + '웨이브', x + tw / 2, y + th * 0.84, open ? '#c9b9dd' : '#6a6075', { a: 'c', f: 't', vc: true });   /* v7.55 오너 12-22 답 ①: 로고 · PLAY만 영문, 웨이브 · 이어 하기 · 아이콘 이름은 한글 */
        ctx.restore(); });
      lhit(key, x, y, tw, th, () => { if (!open) { lbNo(key); return; } S.diff = d; }, '난이도 ' + Dn.name); }
    y += th;
    if (rlH) { if (RL) { const f9 = P.tw(RL.d) <= pw - pad * 2 ? undefined : 't'; P.text(RL.n, W / 2 + LX * 0.6, y + 14, LB4_DCOL[di], { a: 'c', vc: true, ol: true }); P.text(RL.d, W / 2 + LX * 0.6, y + 28, '#e9dcf6', { a: 'c', f: f9, vc: true, ol: true }); } y += rlH; }
    y += 12;
    // PLAY
    { const w = pw - pad * 2, x = px + pad, sx = lbShakeX('go'), ok = sOpen && diffOpen(si, di);
      pressPop('go', x, y, w, playH, () => { P.nine(ok ? 'lb4_btn2_go' : 'lb4_btn2_off', x + sx, y, w, playH); if (ok) { ctx.globalCompositeOperation = 'lighter'; P.nine('lb4_btn2_go', x, y, w, playH, 0.06 + 0.06 * Math.sin(S.t * 3)); ctx.globalCompositeOperation = 'source-over'; }
        const k = 1.125, tw2 = pxW('PLAY', k), ih = 15, iw = ih / (lbAsp('lb4_ic_play') || 1), gx = W / 2 - (iw + 7 + tw2) / 2 + sx; icAt('lb4_ic_play', gx + iw / 2, y + playH / 2, ih, ok ? 1 : 0.4); pxText('PLAY', gx + iw + 7 + tw2 / 2, y + playH / 2, ok ? '#fff2cf' : '#8d8297', k); });
      lhit('go', x, y, w, playH, () => { if (!ok) { lbNo('go'); return; } goPlay(); }, '출전');
      y += playH; }
    if (hr) { y += 6; const w = 132, h = 24, x = (W - w) / 2; pressPop('resume', x, y, w, h, () => { P.nine('lb4_btn', x, y, w, h); P.text('이어 하기', W / 2, y + h / 2, '#a8f090', { a: 'c', vc: true, ol: true }); }); lhit('resume', x, y, w, h, resumeRun, '이어 하기'); }
    }
    // 아래 아이콘 4개(도전 · 성장 · 숙련 · 도감): 네모 판 + 아이콘 + 영문 이름, 잠김 = 회색 판 + 흐린 아이콘 + 자물쇠
    const nb = D.TREE.filter(n => treeCan(n) && treePay(n)).length, nm2 = D.FAMS6.filter(f => mastCan(f) && META.orig >= D.MAST.cost[mastLv(f)]).length;
    const ics = [...(MU ? [['md', '도전 · 임무', '도전', () => MU.openHub(), MU.ready() + (EXU ? EXU.badge() : 0), true]] : []), ['lb4_ic_tree', '성장 트리', '성장', () => { S.screen = 'tree'; }, nb, true], ['lb4_ic_swords', '계열 숙련', '숙련', () => { S.screen = 'mast'; }, nm2, !!META.nodes.mast],
      ['lb4_ic_book', '도감', '도감', () => { S.screen = 'codex'; S.cxSel = null; }, CXU ? CXU.fresh() : 0, !!META.nodes.codex]];
    const slot = (W - 8) / ics.length; ics.forEach(([n, lab, en, fn, badge, on], i) => { const cx = 4 + slot * (i + 0.5), x = Math.round(cx - icS / 2), yy = icY, key = 'ic' + i, sx = lbShakeX(key), dim = !on;
      pressPop(key, x, yy, icS, icRowH, () => { P.nine(on ? 'lb4_sq' : 'lb4_sq_off', x + sx, yy, icS, icS); if (n === 'md') MU.lobIc(cx + sx, yy + icS / 2, 27); else icAt(n, cx + sx, yy + icS / 2, 24, dim ? 0.4 : 1); if (!on) icAt('lb4_ic_lock', cx + sx, yy + icS / 2, 15);
        P.text(en, cx + sx, yy + icS + 4 + 4.5, dim ? '#8a7d99' : '#ece1f7', { a: 'c', vc: true, ol: true }); });   /* v7.55 한글 이름(오너 12-22 답 ①) */
      if (badge && on) { const bx = x + icS - 9, by = yy - 4; P.nine(n === 'md' && EXU && EXU.badge() ? 'lb4_chip_red' : 'lb4_chip_on', bx - 2, by - 3, 19, 19); pxText(String(Math.min(9, badge)), bx + 7.5, by + 6.5, '#fff', 0.5); }   /* v7.60 배지 칸 15×13 → 19×19(숫자가 칸 테에 닿지 않게) */
      lhit(key, Math.round(cx - slot / 2) + 1, yy, Math.round(slot) - 2, icRowH, () => { if (!on) { lbNo(key); return; } S.lview = null; fn(); }, lab); });
    // 오른쪽 위: 설정(멈춤) 단추
    pressPop('set', W - 33, 4, 27, 24, () => { P.nine('lb4_sq', W - 33, 4, 27, 24); icAt('lb4_ic_pause', W - 19.5, 16, 13); }); lhit('set', W - 42, 0, 42, 34, () => SETUI.open(), '설정');
  }
  function drawStages() {
    const ctx = P.ctx; lobbyBg();
    const [bw0, bh0] = lsize('k_back'), bk = 28 / (bh0 || 28); pressPop('back', 7, 7, bw0 * bk, 28, () => lpic('k_back', 7, 7, bw0 * bk, 28)); lhit('back', 4, 4, bw0 * bk + 8, 34, () => { S.lob = null; }, '뒤로');
    const [gw, gh] = lsize('k_sign'); const sgw = Math.min(W - 100, gw), sgh = gw ? sgw / gw * gh : 0; lpic('k_sign', (W - sgw) / 2, 0, sgw, sgh); bigText('스테이지', W / 2, sgh * 0.62 - 9, '#f3e3bd', 1.25);   /* 줄에 매달린 빈 간판 + 글꼴 */
    const top = Math.max(44, sgh + 10), cw = (W - 24) / 2, ch = Math.min((H - top - 10) / 3 - 6, cw * 1.12);
    D.STAGES.forEach((St, i) => { const c = i % 2, r = (i / 2) | 0, x = 8 + c * (cw + 8), y = top + r * (ch + 8) + 6, open = stageOpen(i), ready = St.ready !== false, pr = progOf(i), on = S.stage === i;
      pressPop('st' + i, x, y, cw, ch, () => {
        const ax = x + cw * 0.075, ay = y + ch * 0.07, aw = cw * 0.85, ah = ch * 0.62; stArt(i, ax, ay, aw, ah, open ? 1 : 0.45);
        P.nine(open ? 'k_card' : 'k_card_off', x, y, cw, ch);
        { const big = P.tw(St.name, 'big') <= cw - 24; P.text(St.name, x + cw / 2, y + ch * (big ? 0.755 : 0.79), open ? '#3a2716' : '#4e3e2e', { a: 'c', f: big ? 'big' : 'n' }); }
        if (!open) { const [lw, lh] = lsize('k_lock', 0.5); lpic('k_lock', x + cw / 2 - lw / 2, y + ch * 0.3 - lh / 2, lw, lh); { const s = ready ? '???' : '준비 중', tw0 = P.tw(s) + 14, ty = y + ch * 0.3 + lh / 2 + 2; P.nine('r_tag', x + cw / 2 - tw0 / 2, ty - 3, tw0, 15); P.text(s, x + cw / 2, ty, '#f6e8c6', { a: 'c', ol: 'full' }); } }   /* B-122: 풍경 그림 위 작은 글 → 민무늬 판(r_tag 그림) 위로 */
        const md = medalOf(pr); if (open && md) { const [mw, mh] = lsize(md, 0.45); lpic(md, x + cw / 2 - mw / 2, y - mh * 0.35, mw, mh); }
        if (on && open) { ctx.globalAlpha = 0.35 + 0.25 * Math.sin(S.t * 4); P.nine('k_card', x - 1, y - 1, cw + 2, ch + 2); ctx.globalAlpha = 1; } });   /* 고른 카드: 같은 카드 그림이 한 겹 숨 쉼 */
      lhit('st' + i, x, y, cw, ch, () => { if (open) { S.stage = i; S.diff = Math.min(2, progOf(i)); S.lob = 'diff'; } else toast(!ready ? St.name + ' — 준비 중(몬스터 그림 만드는 중)' : D.STAGES[i - 1].name + ' 보통을 깨면 열려요'); }, '스테이지 ' + St.name); });
  }
  function drawDiff() {
    const ctx = P.ctx; lobbyBg(); const si = S.stage, St = D.STAGES[si]; if (!diffOpen(si, S.diff || 0)) S.diff = Math.min(2, progOf(si)); const di = S.diff || 0, Dn = D.DIFF[di];
    const [bw0, bh0] = lsize('k_back'), bk = 28 / (bh0 || 28); pressPop('back', 7, 7, bw0 * bk, 28, () => lpic('k_back', 7, 7, bw0 * bk, 28)); lhit('back', 4, 4, bw0 * bk + 8, 34, () => { S.lob = 'stages'; }, '뒤로');
    const tw = 170, th = 30; P.nine('k_title', (W - tw) / 2, 34, tw, th); P.text(St.name, W / 2, 42, '#f3e3bd', { a: 'c', f: 'big', ol: 'full' });
    // 그 난이도의 전장 그림(쉬움 기본 · 보통 밤 · 어려움 불길)
    const gy = 70, gh = Math.max(84, Math.min(165, H - 70 - 16 - 110 - 8 - 66 - 12 - 56)), x0 = 10, w0 = W - 20; stArt(si, x0 + 12, gy + 10, w0 - 24, gh - 20); P.nine('k_banner', x0, gy, w0, gh);   /* 스테이지 풍경(B-126 — 전장 길을 잘라 쓰던 것 대신) */
    // 난이도 카드 3장(투구는 그림에 들어 있음 · 이름은 글꼴)
    const cy = gy + gh + 16, cw = (W - 28) / 3, ch = Math.min(150, cw * 1.25, H - cy - 126); ['k_d0', 'k_d1', 'k_d2'].forEach((n, d) => { const x = 8 + d * (cw + 6), open = diffOpen(si, d), on = di === d, done = progOf(si) > d;
      pressPop('d' + d, x, cy, cw, ch, () => { const pop = on ? 1 + 0.03 * Math.sin(S.t * 5) : 1; ctx.save(); ctx.translate(x + cw / 2, cy + ch / 2); ctx.scale(pop, pop); ctx.translate(-(x + cw / 2), -(cy + ch / 2));
        lpic(d === 2 && !open ? 'k_d2_lock' : n, x, cy, cw, ch, open ? 1 : 0.8); ctx.restore();   /* 투구가 찌그러지지 않게 통째로 */
        if (on) { P.nine('k_banner', x - 4, cy - 4, cw + 8, ch + 8); ctx.globalCompositeOperation = 'lighter'; lpic(n, x, cy, cw, ch, 0.22 + 0.12 * Math.sin(S.t * 5)); ctx.globalCompositeOperation = 'source-over';
          const [cw2, chh] = lsize('l2_chev', 1.1), bob = Math.round(Math.abs(Math.sin(S.t * 4)) * 3); ctx.save(); ctx.translate(x + cw / 2, cy - 4 - bob); ctx.rotate(Math.PI / 2); lpic('l2_chev', -chh / 2 + 2, -cw2 / 2, cw2, chh); ctx.restore(); }   /* 고른 카드: 위에서 금색 꺾쇠가 가리킴(그림 · 움직임만 코드, B-126 검토 '고른 칸이 안 보임') */   /* 고른 카드: 같은 그림이 빛으로 한 겹 숨 쉼 */
        P.text(D.DIFF[d].name, x + cw / 2, cy + ch * 0.66, !open ? '#a89a86' : d === 0 ? '#3a2716' : '#f0e2c0', { a: 'c', f: 'big', ol: d === 0 ? false : 'full' });
        if (done) { const md = d === 0 ? 'k_med_b' : d === 1 ? 'k_med_s' : 'k_med_g', [mw, mh] = lsize(md, 0.16); lpic(md, x + cw / 2 - mw / 2, cy + ch * 0.81, mw, mh); }
        else if (!open) { const [lw, lh] = lsize('k_lock', 0.16); lpic('k_lock', x + cw / 2 - lw / 2, cy + ch * 0.82, lw, lh); }  });
      lhit('d' + d, x, cy, cw, ch, () => { if (open) S.diff = d; else toast(D.DIFF[d - 1].name + '을 먼저 깨야 해요'); }, '난이도 ' + D.DIFF[d].name); });
    // 정보 판
    const iy = cy + ch + 8, ih = 66; P.nine('k_info', 10, iy, W - 20, ih); { const done = progOf(si) > di, mul = (D.ORIG_MUL[si] || 1) * Dn.orig;
      { const t1 = '웨이브 ' + Dn.waves + ' · 보스 ' + (di + 1), tw = P.tw(t1, 'big'), [sw2, sh2] = lsize('l2_sw', 0.42), x1 = (W - tw - sw2 - 5) / 2; lpic('l2_sw', x1, iy + 19 - sh2 / 2, sw2, sh2); P.text(t1, x1 + sw2 + 5, iy + 12, '#3a2716', { f: 'big' }); }   /* 시안처럼 아이콘 그림 + 큰 글(B-126) */
      const nx = []; if (!done) { if (di < 2) nx.push(D.DIFF[di + 1].name); if (di === 1 && si + 1 < D.STAGES.length && !stageOpen(si + 1)) nx.push(D.STAGES[si + 1].name); }
      P.text('기원석 ×' + mul + ' · ' + (done ? '깬 곳 · 다시 돌아도 받음' : '처음 닿는 심판 · 보스 ×' + (D.ORIG_FIRST || 2)), W / 2, iy + 34, '#5a3f22', { a: 'c' });
      if (nx.length) P.text('깨면 열림: ' + nx.join(' · '), W / 2, iy + 46, '#6d5232', { a: 'c' }); }
    // 출전(화면 아래쪽에 — 엄지 자리)
    const gw = W - 60, ghh = 42, gyy = Math.min(H - ghh - 14, Math.max(iy + ih + 10, H - ghh - 44));
    pressPop('go', (W - gw) / 2, gyy, gw, ghh, () => plateBtn('k_btn_green', 'l2_sw', '출전', (W - gw) / 2, gyy, gw, ghh)); lhit('go', (W - gw) / 2, gyy, gw, ghh, () => { S.lob = null; startRun(); }, '출전');
  }
  // ───── 계열 숙련: 기원석을 되풀이해 쓰는 곳. 계열마다 Lv10 · Lv당 생명력 · 공격력 +2% · 한도는 깬 스테이지 · 난이도 수에 따라
  function drawMast() {
    const T = [], tx = (...a) => T.push(a), cap = D.mastCap(clears()), pct = Math.round(D.MAST.v * 100), n = D.FAMS6.length, y1 = 65, rh = Math.min(100, Math.floor((H - y1 - 19) / n)), ch = rh - 3;
    steel(0, H); { const os = String(META.orig), ow = 24 + P.tw(os) + 8, ox = W - 5 - ow; P.nine('ig5_slotbox', ox, 6, ow, 17); P.iconC('orig', ox + 11, 14.5, 1, true); tx(os, ox + 21 + noShake('orig'), 6, 17, noRed('orig') ? '#ff6a5a' : C.c); }
    P.nine('ig5_slotbox', 5, 34, W - 10, 28); tx('Lv마다 그 계열 유닛의 생명력 · 공격력 +' + pct + '%', W / 2, 35.5, 13, '#fff', { a: 'c' }); tx('지금 한도 Lv' + cap + ' · 난이도를 하나 깰 때마다 +1(최대 ' + D.MAST.max + ')', W / 2, 47.5, 13, '#dbd6e8', { a: 'c' });
    D.FAMS6.forEach((f, i) => { const y = y1 + i * rh, F = D.FAM[f], lv = mastLv(f), max = lv >= D.MAST.max, lim = !max && lv >= cap, c = D.MAST.cost[lv], mid = y + ch / 2, big = ch >= 74, x0 = 73;
      P.nine('ps_card', 5, y, W - 10, ch); P.nine('ps_well', 15, y + 7, 50, ch - 16); drawUnitArt(D.unitArt(f, 0, 1, 0).art, 40 + (f === 'fire' ? 3 : f === 'storm' ? -3 : 0), y + ch - 13 - (big ? (ch - 73) * 0.46 : 6.5), 'front', { t: S.t + i, big });
      const ty = mid - 25; P.iconC(F.sym, x0 + 5, ty + 8, 1, true); T.push(['big', F.name, x0 + 14, ty + 8, F.col]); tx('Lv ' + lv + ' / ' + D.MAST.max, x0 + 50, ty, 16, '#fff');
      tx('생명력 · 공격력 +' + lv * pct + '%', x0, ty + 18, 13, lv ? '#8fe07c' : '#dbd6e8');
      for (let q = 0; q < D.MAST.max; q++) pip(q < lv ? i : q < cap ? PIP.off : PIP.lock, x0 + q * 10.5, ty + 36, 10, 8);
      const bx = W - 82, bw = 66, by = mid - 14;
      if (max) tx('MAX', bx + bw / 2, by, 26, '#ffd76a', { a: 'c' }); else if (lim) { P.iconC('lock', bx + bw / 2 - 14, by + 6, 1, true); tx('한도', bx + bw / 2 - 5, by, 12, '#fff'); tx('난이도를', bx + bw / 2, by + 12, 11, '#dbd6e8', { a: 'c' }); tx('더 깨기', bx + bw / 2, by + 23, 11, '#dbd6e8', { a: 'c' }); }
      else { tx('+' + pct + '%', bx + bw / 2, by - 5, 12, '#8fe07c', { a: 'c' }); P.btn(bx, by + 8, bw, 24, String(c), { icon: 'orig', col: META.orig >= c ? 'green' : 'off', on: true, fn: () => { if (META.orig < c) { noTap('orig'); return; } META.orig -= c; META.nodes['m_' + f] = lv + 1; save(); snd('stamp'); sysToast(F.name + ' 숙련 Lv' + (lv + 1), 'good'); } }); } });
    const left = D.FAMS6.reduce((s2, f) => { let t = 0; for (let l = mastLv(f); l < D.MAST.max; l++) t += D.MAST.cost[l]; return s2 + t; }, 0); tx('끝까지 올리는 데 남은 기원석 ' + left, W / 2, y1 + n * rh, 14, '#e6dcc6', { a: 'c' });
    headG('계열 숙련', 112); for (const a of T) if (a[0] === 'big') midText(a[1], a[2], a[3], a[4], 0.8, 'l'); else rowT(...a);
  }
  // ───── 도감: 계열 5개 탭 × (등급 5줄 × [1성 · 갈래 A 2성 · A 3성 · 갈래 B 2성 · B 3성]) = 125종. 한 번이라도 가져 본 유닛만 보임(META.seen)
  const seenKey = (fam, g, star, br) => fam + '_' + g + '_' + star + '_' + (star >= 2 ? br || 0 : 0);
  function markSeen() { if (!G) return; if (!META.seen) META.seen = {}; let ch = false; for (const u of G.units) { if (u.tmp) continue; const k = seenKey(u.fam, u.g, u.star, u.br); if (!META.seen[k]) { META.seen[k] = 1; ch = true; } } if (ch) save(); }
  function drawCodex() {
    if (CXU && S.cxPg && S.cxPg !== 'u') return CXU.draw(); const dT = CXU ? 21 : 0;
    const seen = META.seen || {}, fam = S.cxFam || D.FAMS[0], tot = Object.keys(seen).length, T = [], tx = (...a) => T.push(a), L = '#a9a4b8';
    steel(0, H); { const cs = tot + '/' + D.FAMS6.length * 25, w = P.tw(cs) + 14; P.nine('ig5_slotbox', W - 5 - w, 6, w, 17); tx(cs, W - 12, 6, 17, '#fff', { a: 'r' }); }
    // 계열 탭: 긴 홈 하나에 여섯 자리, 고른 계열만 켜진 판
    const tw = (W - 12) / D.FAMS6.length; if (CXU) CXU.tabs(tx); P.nine('ig5_slotbox', 4, 34 + dT, W - 8, 30); D.FAMS6.forEach((f, i) => { const on = f === fam, x = 6 + i * tw, n = Object.keys(seen).filter(k => k.startsWith(f + '_')).length; if (on) { P.nine('ps_well', x, 35 + dT, tw, 28); P.nine('ps_sel', x, 35 + dT, tw, 28); } P.iconC(D.FAM[f].sym, x + 10, 49 + dT, 1, true); tx(D.FAM[f].name, x + 17, 39 + dT, 11, on ? '#fff' : L); tx(n + '/25', x + 17, 49.5 + dT, 10, on ? '#fff' : L, { f: 't' }); P.hit(x, 34 + dT, tw, 30, () => { S.cxFam = f; S.cxSel = null; }, 1, '도감 ' + D.FAM[f].name); });
    // 등급 5줄: 줄마다 자주 창 하나(칸마다 두꺼운 테를 두르지 않음)
    const dH = 143, gy = 78 + dT, gx = 19, gw = W - 4 - gx, cw = (gw - 4) / 5, ch = Math.min(72, Math.floor((H - gy - dH) / 5));
    const cols = [[1, 0], [2, 0], [3, 0], [2, 1], [3, 1]], head = ['1성', 'A 2성', 'A 3성', 'B 2성', 'B 3성'];
    head.forEach((h, c) => tx(h, gx + 2 + (c + 0.5) * cw, 65 + dT, 12, '#e6dcc6', { a: 'c' }));
    for (let g = 0; g < 5; g++) { const y = gy + g * ch, hh = ch - 2; P.nine('ig5_slotbox', 4, y, 14, hh); pip(PIP.g + g, 7, y + 4, 8, 4); { const nm = D.GRADES[g]; for (let i = 0; i < nm.length; i++) tx(nm[i], 11, y + hh / 2 + 1.5 + (i - nm.length / 2) * 11, 11, D.GCOL[g], { a: 'c' }); } P.nine('ps_well', gx, y, gw, hh);
      cols.forEach(([star, br], c) => { const x = gx + 2 + c * cw, k = seenKey(fam, g, star, br), has = !!seen[k];
        if (c) P.rect(x - 0.5, y + 6, 1, hh - 12, 'rgba(20,8,20,0.45)'); if (S.cxSel === k) P.nine('ps_sel', x, y, cw, hh);
        if (has) { const ak = Math.min(1, (hh - 14) / 50), c2 = P.ctx; c2.save(); c2.beginPath(); c2.rect(x - 2, y + 3, cw + 4, hh - 5); c2.clip(); c2.translate(x + cw / 2, y + hh - 11); c2.scale(ak, ak); drawUnitArt(D.unitArt(fam, g, star, br).art, 0, 0, 'front', { t: S.t + g + c * 0.4, big: true }); c2.restore(); P.stars(x + cw / 2 - star * 2.75, y + hh - 9.5, star, star, 0.7); } else tx('?', x + cw / 2, y, hh, '#8a6a7c', { a: 'c', f: 'big' });
        P.hit(x, y, cw, hh, () => { S.cxSel = k; }, 1); }); }
    // 아래 정보
    const y0 = gy + 5 * ch + 1, sk = S.cxSel; if (H - y0 > 130 && (!sk || !sk.startsWith(fam + '_') || !seen[sk])) steel(y0 + 84, H - y0 - 84, true); strip('lip', y0); headG('도감', 84); const flush = () => { for (const a of T) rowT(...a); };
    if (!sk || !sk.startsWith(fam + '_')) { P.nine('ig5_slotbox', 8, y0 + 14, W - 16, 42); tx('유닛을 누르면 정보가 나와요', W / 2, y0 + 20, 15, '#fff', { a: 'c' }); tx('전투에서 한 번 가져 보면 도감에 기록돼요', W / 2, y0 + 35, 15, L, { a: 'c' }); flush(); return; }
    const pr = sk.split('_'), g = +pr[1], star = +pr[2], br = +pr[3], has = !!seen[sk], Ln = D.LINE[fam][g], B = Ln.br[br], y = y0 + 9;
    P.nine('ig5_slotbox', 6, y, 54, 15); pip(PIP.g + g, 9, y + 4, 4, 7); tx(D.GRADES[g], 34, y, 15, D.GCOL[g], { a: 'c' });
    P.nine('ps_well', 6, y + 17, 54, 53); if (has) { const c2 = P.ctx; c2.save(); c2.beginPath(); c2.rect(8, y + 19, 50, 48); c2.clip(); c2.translate(33, y + 66); c2.scale(0.88, 0.88); drawUnitArt(D.unitArt(fam, g, star, br).art, 0, 0, 'front', { t: S.t, big: true }); c2.restore(); } else tx('?', 33, y + 17, 53, '#8a6a7c', { a: 'c', f: 'big' });
    const rx = 64, rw = W - 6 - rx; P.nine('ig5_slotbox', rx, y, rw, has ? 48 : 70); tx(fitT(has ? D.unitName(fam, g, star, br) : '아직 못 만난 유닛', rw - 16), rx + 8, y + 5, 18, has ? '#fff' : L); P.stars(rx + 8, y + 28, star, 3, 1.2); if (star >= 2) tx(B.role, rx + 42, y + 24, 17, C.c);
    if (!has) { const how = star === 1 ? D.FAM[fam].name + (D.DICE ? ' 주사위가 맞으면 나와요(' : ' 그림을 긁으면 나와요(') + D.GRADES[g] + ' 등급)' : star === 2 ? Ln.n + ((Ln.n.charCodeAt(Ln.n.length - 1) - 0xAC00) % 28 ? '을 ' : '를 ') + D.STAR2[g] + (D.DICE ? '레벨까지 키우면 전직' : '레벨까지 키우거나 한 복권에서 같은 그림 3칸으로 전직') : '2성을 ' + D.STAR3[g] + '레벨까지 키워 전직'; wrapL(how, rw - 16).slice(0, 2).forEach((l, i) => tx(l, rx + 8, y + 42 + i * 12, 12, '#e6dcc6')); flush(); return; }
    { const bs = D.baseStats(fam, g, star, br), c4 = rw / 4; P.nine('ig5_slotbox', rx, y + 51, rw, 19); for (let i = 0; i < 4; i++) { if (i) P.nine('ig5_hud_div', rx + i * c4 - 1, y + 55, 2, 11); P.iconC(statIcon[i], rx + i * c4 + 11, y + 60.5, 1, true); tx(fitT(String(Math.round(bs[i])), c4 - 23), rx + i * c4 + 20, y + 51, 19, '#fff'); } }
    { const Tr = D.TRACE[Ln.tr], K = D.skillOf(fam, g, br), rows = [['흔적', Ln.tr, Tr ? Tr.d.replace('{v}', Tr.v[0]) : '', '#ffd76a']]; if (star >= 2) { const t = star === 2 ? B.t2 : B.t3; rows.push(['특성', t, D.TRAIT[t] || '', C.g], ['스킬', K.name, K.d, C.c], ['', '+ ' + K.r, '', '#e6dcc6']); } else rows.push(['특성'], ['스킬']);
      const by = y + 73, rh = Math.max(14, Math.min(18, Math.floor((H - 8 - by) / 4))); rowBox(6, by, W - 12, rows.length, rh);
      rows.forEach(([lab, nm, d, col], i) => { const yy = by + 2 + i * rh; if (lab) tx(lab, 14, yy, rh, L); if (nm == null) { P.iconC('lock', 44, yy + rh / 2, 1, true); tx('전직(2성)부터', 52, yy, rh, L); return; } tx(d ? nm : fitT(nm, W - 54), 40, yy, rh, col); if (d) { const x2 = 40 + P.tw(nm) + 6; tx(fitT(d, W - 14 - x2), x2, yy, rh, C.tx); } }); }
    flush();
  }
  /* 성장 트리(v6.15 · 2026-12-04 — 슬롯바운드 트리 영상대로 단순하게):
     · 공개: 연 마디 + 그 다음 마디만 보인다. 새 계정은 '봉인 해제' 하나. 마디를 열면 다음 마디가 선과 함께 나타난다.
     · 마디 = 네모 칸(남색 바탕 + 금색 단색 심볼). 테두리 · 이어진 선의 색으로만 상태를 말한다: 초록 = 지금 가진 기원석으로 열 수 있음 · 붉은색 = 모자라거나 조건이 안 됨 · 연 것 = 푸른 테두리 + 뒤에 은은한 아우라.
     · 선은 가는 직선, 흐르는 무늬 없음. 움직임은 나타날 때 · 열 때 · 설명 판뿐.
     · 보기: 끌어서 옮기기 · 두 손가락/휠/단추로 확대 · 축소 · [전체]. [초기화](디버그) = 쓴 기원석을 모두 돌려받고 처음으로.
     · 심볼: img/i/t_*.png(GPT 모델 gpt-image-2 시트 → tools/bake_treeicons5.py, 금색 한 계열) · 코어/아이템은 기존 그림을 금색 톤으로 바꾼 g_*.png */
  const TREE_U = 42, TZ0 = 0.25, TZ1 = 1.6, TREE_VT = 32, TREE_PH = 112;
  const TREE_HUB = { seal: 1 };
  const TC = { own: '#8fc0dc', ok: '#6cc08a', no: '#c0606e', aura: '#6878e0', tile: '#161a2e', ray: '#1d2340' };
  const TREE_IC = { lock: 't_seal', heart: 't_heart', gold: 't_gold', shield: 't_shield', bag: 't_bag', chart: 't_chart', aup: 't_gate', star: 't_win', ess: 't_ess', unit: 't_cap', skull: 't_reroll', peek: 't_peek', lunch: 't_lunch', bomb: 't_bomb', up: 't_up', menu: 't_book' };
  const treeArt = n => { const ic = n.ic || {}, tc = D.DICE_TREE_CORE && D.DICE_TREE_CORE[n.id]; if (tc && CGS[tc]) return 'cg_' + tc; if (ic.img) return 'g_' + ic.img; if (n.id === 'awake') return 't_awake'; if (n.id === 'mast') return 't_mast'; if (n.id === 'gold3') return 't_chest'; if (n.id === 'win2') return 't_trophy'; if (ic.gem != null) return 't_gem' + ic.gem; if (ic.txt) return ic.txt === '?' ? 't_fate' : ic.txt === '$' ? 't_stand' : 't_stone'; if (ic.flag) return ic.flag === '#f2c84b' ? 't_crest' : ic.flag === '#7ed06a' ? 't_fhunt' : 't_fblast'; return TREE_IC[ic.bm] || null; };
  const tHash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };
  const treeById = (() => { let m = null; return () => { if (!m) { m = {}; for (const n of D.TREE) m[n.id] = n; } return m; }; })();
  const treeVis = n => treeOwn(n.id) || !n.req || treeOwn(n.req);                     /* 보이는 마디: 연 것 + 바로 다음 것 */
  const treeGateN = n => D.TREE.filter(t => t.sec === n.sec && t.id !== n.id && treeOwn(t.id)).length;
  function treeIcon(n, x, y, lit, sz) {
    const ctx = P.ctx, k = treeArt(n), ic = n.ic || {}, a0 = ctx.globalAlpha; sz = sz || 16; ctx.globalAlpha = a0 * (lit === false ? 0.45 : 1);
    if (!(k && pic(k, x, y, sz))) { ctx.fillStyle = '#c8a850'; ctx.beginPath(); ctx.arc(x, y, sz * 0.2, 0, 6.3); ctx.fill(); }
    if (sz >= 13) { if (ic.txt && 'CBA'.indexOf(ic.txt) >= 0) P.text(ic.txt, Math.round(x), Math.round(y - 4), '#fff3c4', { a: 'c', ol: 'full' });
      if (ic.pips) for (let q2 = 0; q2 < ic.pips; q2++) { P.rect(Math.round(x - ic.pips * 2.5 + q2 * 5), Math.round(y + sz / 2 - 2), 4, 3, '#0c0e1a'); P.rect(Math.round(x - ic.pips * 2.5 + q2 * 5) + 1, Math.round(y + sz / 2 - 1), 2, 1, '#ffe9a0'); } }
    ctx.globalAlpha = a0;
  }
  function treeFit() {   /* 보이는 마디가 다 들어오는 자리 · 배율 */
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const n of D.TREE) if (treeVis(n)) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
    const vh = H - TREE_PH - TREE_VT, z = Math.max(TZ0, Math.min(1.15, Math.min((W - 30) / ((x1 - x0 + 1.2) * TREE_U), (vh - 34) / ((y1 - y0 + 1.2) * TREE_U))));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z };
  }
  function treeZoom(f, px, py) { if (TU) return TU.zoom(f, px, py);   /* (px, py) 화면 점을 붙잡고 배율 바꾸기 */
    const c = S.tcam; if (!c) return; const vh = H - TREE_PH - TREE_VT, cx = W / 2, cy = TREE_VT + vh / 2, z1 = Math.max(TZ0, Math.min(TZ1, c.tz * f)); if (px == null) { px = cx; py = cy; }
    const wx = c.tx + (px - cx) / (TREE_U * c.tz), wy = c.ty + (py - cy) / (TREE_U * c.tz); c.tz = z1; c.tx = wx - (px - cx) / (TREE_U * z1); c.ty = wy - (py - cy) / (TREE_U * z1);
  }
  function treeSelect(id) { if (S.treeSel !== id) { S.treeSel = id; S.tselT = S.t; } }
  function treeBuy(n) {
    if (META.orig < n.c) { noTap('orig'); S.tshake = S.t; return; }
    META.orig -= n.c; META.nodes[n.id] = 1; save(); snd('tierup'); S.treeFx = { id: n.id, t0: S.t };
    let i = 0, sx = n.x, sy = n.y, cnt = 1; for (const t of D.TREE) if (t.req === n.id) { S.trev[t.id] = S.t + 0.2 + i * 0.08; i++; sx += t.x; sy += t.y; cnt++; }   /* 다음 마디가 하나씩 나타난다 · 화면이 그쪽을 살짝 따라간다 */
    if (S.tcam) { S.tcam.tx += (sx / cnt - S.tcam.tx) * 0.5; S.tcam.ty += (sy / cnt - S.tcam.ty) * 0.5; }
  }
  function treeReset() {   /* 디버그: 트리 · 계열 숙련에 쓴 기원석을 모두 돌려받고 처음(봉인 해제 하나)으로 */
    let back = 0; for (const t of D.TREE) if (META.nodes[t.id]) back += t.c; for (const f of D.FAMS6) { const lv = mastLv(f); for (let i = 0; i < lv; i++) back += D.MAST.cost[i]; }
    META.nodes = {}; META.orig += back; save(); S.tLast = null; S.treeSel = null; S.treeFx = null; toast('초기화: 기원석 ' + back + ' 돌려받음', 'info');
  }
  function drawTree() { if (TU) return TU.draw();
    const ctx = P.ctx, byId = treeById(), VT = TREE_VT, VB = H - TREE_PH, cx = W / 2, cy = VT + (VB - VT) / 2, dt = Math.min(0.05, Math.max(0, S.t - (S.tLast || 0)));
    if (!S.tcam || S.tLast == null || S.t - S.tLast > 0.4) {   /* 들어온 순간: 보이는 만큼만 화면에 맞춘다 */
      for (const n of D.TREE) { const k = treeArt(n); if (k) P.img('img/i/' + k + '.png'); }
      const f = treeFit(); S.tcam = { x: f.x, y: f.y, z: f.z * 0.85, tx: f.x, ty: f.y, tz: f.z }; S.trev = {}; S.tp = {}; S.tpin = null; S.tdrag = null; S.tOrig = META.orig;
      for (const n of D.TREE) if (treeVis(n)) S.trev[n.id] = S.t + 0.03 + (n.dp || 0) * 0.04;
      if (!S.treeSel || !byId[S.treeSel] || !treeVis(byId[S.treeSel])) { const c = D.TREE.filter(n => treeCan(n)).sort((a, b) => a.c - b.c)[0]; S.treeSel = c ? c.id : 'seal'; S.tselT = S.t; }
    }
    S.tLast = S.t; const cam = S.tcam;
    { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const n of D.TREE) if (treeVis(n)) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
      cam.tx = Math.max(x0 - 1.5, Math.min(x1 + 1.5, cam.tx)); cam.ty = Math.max(y0 - 1.5, Math.min(y1 + 1.5, cam.ty)); cam.tz = Math.max(TZ0, Math.min(TZ1, cam.tz)); }
    const ek = S.tdrag || S.tpin ? 1 : Math.min(1, dt * 11); cam.x += (cam.tx - cam.x) * ek; cam.y += (cam.ty - cam.y) * ek; cam.z += (cam.tz - cam.z) * ek;
    const z = cam.z, U = TREE_U * z, X = n => cx + (n.x - cam.x) * U, Y = n => cy + (n.y - cam.y) * U;
    const ap = n => { const t0 = S.trev[n.id]; return t0 == null ? 1 : Math.max(0, Math.min(1, (S.t - t0) / 0.3)); };   /* 0 → 1: 선이 뻗고(앞 절반) 칸이 나타난다(뒤 절반) */
    const half = n => Math.max(3, Math.round((TREE_HUB[n.id] ? 12 : 10) * z));
    const stateOf = n => treeOwn(n.id) ? 'own' : treeCan(n) && treePay(n) ? 'ok' : 'no';
    // ── 바탕: 어두운 보라 안개(한 가지 색) + 잔별
    P.rect(0, 0, W, H, '#110c17'); ctx.save(); ctx.beginPath(); ctx.rect(0, VT, W, VB - VT); ctx.clip();
    const glow = (px, py, r, col, a) => { if (px < -r || px > W + r || py < VT - r || py > VB + r) return; const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2); ctx.globalAlpha = 1; };
    glow(cx - cam.x * U * 0.5, cy - cam.y * U * 0.5, 190, '#3a2a4e', 0.55); glow(cx + (4 - cam.x * 0.5) * U, cy + (-3 - cam.y * 0.5) * U, 120, '#4a2a48', 0.22);
    for (let i = 0; i < 46; i++) { const h1 = tHash('s' + i), h2 = tHash('t' + i * 7), px = cx + ((h1 * 2 - 1) * 14 - cam.x * 0.4) * U * 0.7, py = cy + ((h2 * 2 - 1) * 14 - cam.y * 0.4) * U * 0.7; if (px < 0 || px > W || py < VT || py > VB) continue; ctx.globalAlpha = 0.25 + h2 * 0.35; P.rect(Math.round(px), Math.round(py), 1, 1, '#a8a0c0'); } ctx.globalAlpha = 1;
    // ── 연 마디 뒤 아우라(은은하게 · 아주 느린 숨)
    for (const n of D.TREE) if (treeOwn(n.id)) { const a1 = ap(n); if (a1 < 1) continue; const fxo = S.treeFx && S.treeFx.id === n.id ? Math.min(1, (S.t - S.treeFx.t0) / 0.6) : 1; glow(X(n), Y(n), half(n) * 3.1, TC.aura, (0.56 + 0.05 * Math.sin(S.t * 0.9 + tHash(n.id) * 6)) * fxo); }
    // ── 선: 부모 → 자식, 가는 직선. 색 = 자식의 상태
    for (const n of D.TREE) { if (!n.req || !treeVis(n)) continue; const q = byId[n.req], x0 = X(q), y0 = Y(q), x1 = X(n), y1 = Y(n), g = Math.min(1, ap(n) / 0.5); if (g <= 0) continue;
      if ((x0 < -20 && x1 < -20) || (x0 > W + 20 && x1 > W + 20) || (y0 < VT - 20 && y1 < VT - 20) || (y0 > VB + 20 && y1 > VB + 20)) continue;
      ctx.strokeStyle = TC[stateOf(n)]; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1, 1.5 * z); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * g, y0 + (y1 - y0) * g); ctx.stroke(); ctx.globalAlpha = 1; }
    // ── 구역 이름: 그 구역의 마디가 보일 때, 가장 바깥 마디 너머에(한 가지 색)
    if (z > 0.45) { const far = {}; for (const n of D.TREE) if (treeVis(n) && n.sec !== 'etc' && ap(n) >= 1) { const d = Math.hypot(n.x, n.y); if (!far[n.sec] || d > far[n.sec].d) far[n.sec] = { d, n }; }
      for (const k in far) { const f = far[k].n, a = Math.atan2(f.y, f.x), lx = X(f) + Math.cos(a) * (half(f) + 14), ly = Y(f) + Math.sin(a) * (half(f) + 9); P.text(D.TREE_SEC[k].name, Math.round(lx), Math.round(ly - 4), '#b8b0c8', { a: 'c', ol: 'full' }); } }
    // ── 마디: 네모 칸
    const fx = S.treeFx && S.t - S.treeFx.t0 < 0.6 ? S.treeFx : null;
    for (const n of D.TREE) { if (!treeVis(n)) continue; const x = Math.round(X(n)), y = Math.round(Y(n)); if (x < -24 || x > W + 24 || y < VT - 24 || y > VB + 24) continue;
      const a1 = ap(n); if (a1 <= 0.5) continue; const k = (a1 - 0.5) / 0.5, st = stateOf(n), can = treeCan(n), sel = S.treeSel === n.id; let h = half(n); if (k < 1) h = Math.max(2, Math.round(h * (0.6 + 0.4 * easeO(k))));
      ctx.globalAlpha = k;
      P.rect(x - h - 1, y - h - 1, h * 2 + 2, h * 2 + 2, '#0a0812');                               /* 바깥 어두운 테 */
      P.rect(x - h, y - h, h * 2, h * 2, TC[st]);                                                  /* 상태 색 테두리 */
      const b = z > 0.7 ? 2 : 1; P.rect(x - h + b, y - h + b, h * 2 - b * 2, h * 2 - b * 2, '#0c0e1a'); const i2 = b + (z > 0.7 ? 1 : 0), w2 = h * 2 - i2 * 2;
      P.rect(x - h + i2, y - h + i2, w2, w2, TC.tile);
      if (z > 0.55) { ctx.save(); ctx.beginPath(); ctx.rect(x - h + i2, y - h + i2, w2, w2); ctx.clip(); ctx.fillStyle = TC.ray; for (let r = 0; r < 4; r++) { const a = r * Math.PI / 2 + 0.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * h * 2, y + Math.sin(a) * h * 2); ctx.lineTo(x + Math.cos(a + 0.6) * h * 2, y + Math.sin(a + 0.6) * h * 2); ctx.closePath(); ctx.fill(); } ctx.restore(); }   /* 칸 안쪽 빛살 무늬 */
      ctx.globalAlpha = k * (st === 'own' || st === 'ok' ? 1 : can ? 0.8 : 0.5); treeIcon(n, x, y, true, Math.max(5, Math.round(w2 * 0.9))); ctx.globalAlpha = k;
      if (st !== 'own' && !can && z > 0.6) { P.rect(x + h - 7, y + h - 7, 9, 9, '#0a0812'); P.icon('lock', x + h - 5, y + h - 5, 1, false); }
      if (fx && fx.id === n.id) { const u = (S.t - fx.t0) / 0.6; ctx.globalAlpha = Math.max(0, 1 - u * 2.2); P.rect(x - h, y - h, h * 2, h * 2, '#ffffff'); ctx.globalAlpha = Math.max(0, 1 - u); ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = 1.5; const g2 = h + 2 + easeO(u) * 12; ctx.strokeRect(x - g2, y - g2, g2 * 2, g2 * 2); }   /* 연 순간: 칸이 번쩍 + 네모 테가 한 번 퍼짐 */
      ctx.globalAlpha = 1;
      if (sel) { const g2 = h + 3, L = Math.max(3, Math.round(h * 0.5)); for (const [sx2, sy2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.rect(sx2 < 0 ? x - g2 : x + g2 - L, sy2 < 0 ? y - g2 : y + g2 - 1, L, 1, '#ffffff'); P.rect(sx2 < 0 ? x - g2 : x + g2 - 1, sy2 < 0 ? y - g2 : y + g2 - L, 1, L, '#ffffff'); } }
      const hr = Math.max(h + 4, 12); if (!(x > W - 86 && y > VB - 30) && !(x < 50 && y > VB - 30)) P.hits.push({ x: x - hr, y: Math.max(VT, y - hr), w: hr * 2, h: Math.max(0, Math.min(VB, y + hr) - Math.max(VT, y - hr)), fn: () => { treeSelect(n.id); snd('card'); }, on: true, z: 1, label: 'node:' + n.id }); }
    ctx.restore();
    // ── 머리: 이름 · 기원석(쓸 때 숫자가 줄어드는 것이 보임) · 뒤로
    S.tOrig = S.tOrig == null ? META.orig : Math.abs(S.tOrig - META.orig) < 0.6 ? META.orig : S.tOrig + (META.orig - S.tOrig) * Math.min(1, dt * 9);
    P.panel(1, 1, W - 2, 30, '#3b3142'); rowT('성장 트리', 8, 3, 26, C.y, { f: 'big', ol: 'full' }); const spend = S.treeFx && S.t - S.treeFx.t0 < 0.5, os = String(Math.round(S.tOrig)), ow = 20 + P.tw(os) + 7, ox = W - 54 - ow; P.inset(ox, 8, ow, 16, spend ? '#4a3a24' : '#241d2b'); P.iconC('orig', ox + 10, 16, 1, true); rowT(os, ox + 19, 8, 16, spend ? '#fff3c4' : C.c);   /* v7.60 기원석 칸은 숫자 길이만큼 */
    P.btn(W - 50, 7, 44, 18, '뒤로', { col: 'gray', fn: () => { S.screen = 'lobby'; } });
    const ownN = D.TREE.filter(t => treeOwn(t.id)).length; rowT(ownN + '/' + D.TREE.length, ox - 6, 8, 16, C.dim, { a: 'r' });
    // ── 확대 · 축소 · 전체 / 초기화(디버그 — 나중에 뺀다)
    ctx.globalAlpha = 0.75; P.rect(W - 82, VB - 26, 82, 26, '#110c17'); P.rect(0, VB - 26, 48, 26, '#110c17'); ctx.globalAlpha = 1;
    P.btn(W - 112, VB - 22, 32, 18, '−', { col: 'gray', on: true, z: 2, fn: () => treeZoom(1 / 1.35) }); P.btn(W - 78, VB - 22, 32, 18, '+', { col: 'gray', on: true, z: 2, fn: () => treeZoom(1.35) }); P.btn(W - 44, VB - 22, 42, 18, '전체', { col: 'gray', on: true, z: 2,   /* v7.60: 확대 · 축소 단추가 밑에 깔린 마디보다 먼저 눌리게(z 2) */ fn: () => { const f = treeFit(); cam.tx = f.x; cam.ty = f.y; cam.tz = f.z; } });
    P.btn(4, VB - 22, 52, 18, '초기화', { col: 'gray', on: true, fn: treeReset });
    // ── 아래 설명 판: 고른 마디가 바뀌면 아래에서 올라온다
    const n = byId[S.treeSel], y0 = VB; P.panel(1, y0, W - 2, H - y0 - 1, '#2a2132', '#8a6a2e'); const yc = y0 + 10;   /* v7.60 내용은 판 위 테 아래로 10 */
    if (n && treeVis(n)) { const own = treeOwn(n.id), can = treeCan(n), sc = D.TREE_SEC[n.sec], k = easeO((S.t - (S.tselT || 0)) / 0.2), oy = Math.round((1 - k) * 10), st = stateOf(n);
      ctx.save(); ctx.beginPath(); ctx.rect(2, y0 + 2, W - 4, H - y0 - 4); ctx.clip(); ctx.globalAlpha = k;
      P.rect(8, yc + 7 + oy, 30, 30, TC[st]); P.rect(9, yc + 8 + oy, 28, 28, '#0c0e1a'); P.rect(10, yc + 9 + oy, 26, 26, TC.tile); treeIcon(n, 23, yc + 22 + oy, true, 24);
      P.text(n.name, 44, yc + 6 + oy, C.y, { f: 'big', ol: 'full' }); P.text(sc.name, W - 14, yc + 9 + oy, '#b8b0c8', { a: 'r' });
      P.wrap(n.d, 44, yc + 24 + oy, W - 58, C.tx);
      const cond = []; if (n.req && !treeOwn(n.req)) cond.push([false, '먼저: ' + byId[n.req].name]); if (n.cond != null) cond.push([treeCond(n), D.condName(n.cond) + ' 클리어']); if (n.gate) cond.push([treeGate(n), sc.name + ' 구역 ' + n.gate + '칸 열기 (' + Math.min(n.gate, treeGateN(n)) + '/' + n.gate + ')']);
      if (!own) cond.forEach((c, i) => { const yy = yc + 46 + i * 11 + oy; P.rect(10, yy, 8, 8, c[0] ? TC.ok : TC.no); P.rect(11, yy + 1, 6, 6, '#1b1621'); if (c[0]) P.rect(12, yy + 2, 4, 4, TC.ok); P.text(c[1], 22, yy, c[0] ? '#9adfae' : '#e08a94'); });
      const by = H - 30 + oy, sh = S.tshake && S.t - S.tshake < 0.3 ? Math.round(Math.sin((S.t - S.tshake) * 60) * 3) : 0;
      if (own) { P.icon('check', 10, by + 7, 1, true); P.text('열었어요', 22, by + 6, TC.own); }
      else if (can) P.btn(8 + sh, by, 150, 24, '열기  ' + n.c, { icon: 'orig', col: META.orig >= n.c ? 'green' : 'off', on: true, fn: () => treeBuy(n) });
      else { P.text('조건을 채우면 열 수 있어요', 10, by + 6, C.dim); P.icon('orig', W - 44, by + 6, 1, true); P.text(String(n.c), W - 32, by + 6, C.dim); }
      ctx.restore(); ctx.globalAlpha = 1;
    } else { P.text('마디를 누르면 설명이 나와요', 10, yc + 10, C.dim); P.text('끌어서 둘러보고, 두 손가락으로 확대 · 축소', 10, yc + 24, C.dim); P.text('기원석: 심판 · 보스 웨이브 · 처음 닿으면 ×' + (D.ORIG_FIRST || 2), 10, yc + 40, '#cdbb98'); P.text('× 스테이지(1 · 2 · 4) × 난이도(1 · 4 · 5)', 10, yc + 51, '#cdbb98'); }
    if (q.get('dev')) { P.btn(W - 106, H - 30, 48, 24, '전부', { col: 'gray', fn: () => { for (const t of D.TREE) META.nodes[t.id] = 1; for (const St of D.STAGES) META.prog[St.id] = 3; save(); S.tLast = null; } }); P.btn(W - 56, H - 30, 24, 24, '+50', { col: 'gray', fn: () => { META.orig += 50; save(); } }); P.btn(W - 30, H - 30, 26, 24, '0', { col: 'gray', fn: () => { META.nodes = {}; META.orig = 0; META.won = {}; META.prog = {}; META.reach = {}; META.legacy = 0; save(); S.tLast = null; S.treeSel = null; } }); }   /* 시험용 단추는 주소 뒤 ?dev=1 일 때만 */
  }
  /* 트리 입력: 한 손가락 = 옮기기 · 두 손가락 = 확대/축소 · 휠 = 확대/축소 */
  function treeDown(e, p) { const c = S.tcam; if (!c) return; S.tp = S.tp || {}; S.tp[e.pointerId] = { x: p.x, y: p.y }; const ids = Object.keys(S.tp);
    if (ids.length >= 2) { const a = S.tp[ids[0]], b = S.tp[ids[1]]; S.tpin = { d0: Math.max(8, Math.hypot(a.x - b.x, a.y - b.y)), z0: c.tz }; if (S.tdrag) S.tdrag.moved = true; else S.tdrag = { sx: p.x, sy: p.y, cx: c.tx, cy: c.ty, moved: true }; }
    else S.tdrag = { sx: p.x, sy: p.y, cx: c.tx, cy: c.ty, moved: false }; }
  function treeMove(e, p) { const c = S.tcam, d = S.tdrag; if (!c || !d) return; if (S.tp && S.tp[e.pointerId]) S.tp[e.pointerId] = { x: p.x, y: p.y };
    if (S.tpin) { const ids = Object.keys(S.tp); if (ids.length >= 2) { const a = S.tp[ids[0]], b = S.tp[ids[1]], dd = Math.max(8, Math.hypot(a.x - b.x, a.y - b.y)), f = S.tpin.z0 * dd / S.tpin.d0 / c.tz; treeZoom(f, (a.x + b.x) / 2, (a.y + b.y) / 2); c.x = c.tx; c.y = c.ty; c.z = c.tz; } return; }
    if (Math.abs(p.x - d.sx) + Math.abs(p.y - d.sy) > 5) d.moved = true; if (d.moved) { c.tx = c.x = d.cx - (p.x - d.sx) / (TREE_U * c.z); c.ty = c.y = d.cy - (p.y - d.sy) / (TREE_U * c.z); } }
  function treeUp(e) { if (S.tp) delete S.tp[e.pointerId]; if (S.tpin) { S.tpin = null; if (S.tdrag && S.tcam) { const ids = Object.keys(S.tp || {}); if (ids.length) { const a = S.tp[ids[0]]; S.tdrag = { sx: a.x, sy: a.y, cx: S.tcam.tx, cy: S.tcam.ty, moved: true }; return true; } } } return false; }
  // ───── 화면 위 연출(빛 덩어리 · 색종이 · 가운데 알림)
  // 소환 빛꼬리: 복권 칸에서 태어날 자리까지 휘어 날아가는 빛줄기(부드러운 선 · 뒤로 갈수록 가늘고 옅게) + 도착 순간 빛살
  function cometFx(c, k) {
    const ctx = P.ctx, pt = q2 => { const e = q2 * q2 * (3 - 2 * q2); return [c.x0 + (c.x1 - c.x0) * e, c.y0 + (c.y1 - c.y0) * e - Math.sin(q2 * Math.PI) * 30]; };
    const N = 16, span = 0.32, w0 = 2.2 + c.r * 0.9; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { const q0 = k - span * i / N, q1 = k - span * (i + 1) / N; if (q0 <= 0) break; const a = pt(Math.max(0, q0)), b = pt(Math.max(0, q1)), f = 1 - i / N;
      ctx.globalAlpha = (pass ? 0.9 : 0.35) * f * f; ctx.strokeStyle = pass ? '#ffffff' : c.col; ctx.lineWidth = (pass ? 0.45 : 1.6) * w0 * f + 0.3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const h = pt(k), s2 = w0 * (1.3 + 0.3 * Math.sin(S.t * 40)); ctx.globalAlpha = 0.9; ctx.fillStyle = c.col; ctx.beginPath(); ctx.arc(h[0], h[1], s2 * 0.9, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(h[0], h[1], s2 * 0.45, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6; for (const [dx, dy] of [[1, 0], [0, 1]]) { ctx.beginPath(); ctx.moveTo(h[0] - dx * s2 * 2.2, h[1] - dy * s2 * 2.2); ctx.lineTo(h[0] + dx * s2 * 2.2, h[1] + dy * s2 * 2.2); ctx.stroke(); }
    if (k > 0.86) { const kk = (k - 0.86) / 0.14; ctx.globalAlpha = 1 - kk; ctx.strokeStyle = c.col; ctx.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, r0 = 2 + kk * 6, r1 = r0 + 5 + c.r * 2; ctx.beginPath(); ctx.moveTo(c.x1 + Math.cos(a) * r0, c.y1 + Math.sin(a) * r0 * 0.7); ctx.lineTo(c.x1 + Math.cos(a) * r1, c.y1 + Math.sin(a) * r1 * 0.7); ctx.stroke(); } }
    ctx.restore();
  }
  function drawMenuBanner() { drawToasts(); }   /* v6.74 B-168: 로비 · 메뉴도 같은 시스템 토스트(옛 빨간 r_alert 띠 + 외곽선 글 없앰) */
  function drawOver() {
    const ctx = P.ctx;
    for (const c of S.conf) { const k = (S.t - c.t0) / c.d; if (k < 0 || k > 1) continue;
      if (c.orb) { cometFx(c, k); }
      else { const t = S.t - c.t0; ctx.globalAlpha = 1 - k * k; P.rect(c.x + c.vx * t, c.y + c.vy * t + 110 * t * t, 2, 1.5 + Math.sin(t * 20 + c.x), c.col); ctx.globalAlpha = 1; } }
    S.conf = S.conf.filter(c => S.t - c.t0 < c.d);
    if (S.toast && S.modal && S.modal.type !== 'absorb') S.toast = null; if (S.toast && G && G.phase === 'battle' && (D.waveKind(G.wave).boss || D.waveKind(G.wave).judge)) S.toast = null;   /* v7.50 B-231 ①: 보스 · 심판 웨이브가 시작되면 소환 이름표를 지움(위 보스 이름판 밑에 흐린 정보 창이 남던 것) */   /* v7.11 QA: 창(코어 · 승리 …)이 열리면 등장 이름표를 지움 — 360 화면에서 '코어' 제목과 이름표 글자가 겹침 */
    const T = S.toast; if (T) { const k = S.t - T.t0; if (k > 1.8) S.toast = null; else if (k >= 0) { const al = k < 0.12 ? k / 0.12 : k > 1.3 ? 1 - (k - 1.3) / 0.5 : 1, col = D.GCOL[T.g], w = Math.max(P.tw(T.s), P.tw(T.sub || '')) + 22, cx = W / 2, cy = FY + 44; ctx.globalAlpha = Math.max(0, al);
        if (!P.nine('ig5_row', cx - w / 2, cy, w, 24)) { P.rect(cx - w / 2, cy, w, 24, 'rgba(15,11,19,0.9)'); P.frame(cx - w / 2, cy, w, 24, col); }   /* night 2026-12-23: summon name plate = the drawn row plate (was a code box with dotted rays) */ P.text(T.s, cx, cy + (T.sub ? 3 : 8), T.g ? col : C.tx, { a: 'c' }); P.text(T.sub || '', cx, cy + 13, C.dim, { a: 'c' }); ctx.globalAlpha = 1; } }
    if (!META.tut && G.wave === 1 && G.phase === 'prep' && !S.modal && !S.banner && !(UIG && S.ab) && !(TUTO && TUTO.on())) { const st = S.tutMsg = UIG ? tutDice() : D.DRAW3 ? tutDraw() : tutGo() ? '④ 더 긁을 수 없어요 · 오른쪽 아래 [전투 시작]!' : G.stat.scr === 0 ? '① 복권 9칸 중 3칸을 골라 긁어요(한 칸마다 골드)' : !G.ticket.done && Object.keys(G.ticket.grp).some(f => { const q = G.ticket.grp[f]; return q.cur && q.cur.filter(id => G.unit(id)).length === 2 && G.ticket.cells.some(x => !x.open && (x.sym === f || x.sym === 'joker')); }) ? '★ 같은 그림 하나 더 긁으면 전직!' : G.units.length < 2 ? '② 한 복권에서 같은 그림 3칸 = 전직(2성)' : S.sel || S.tip ? '③ 유닛을 끌면 자리 이동 · 다른 유닛 위에 놓으면 흡수' : '④ 유닛을 눌러 보거나, 준비되면 [전투 시작]'; const w = P.tw(st) + 14, y = FY + FH - (UIG ? 30 : 18), bob = Math.floor(S.t * 2) % 2; if (UIG) { const su = S.sel && G.unit(S.sel), bw = w + 14, by = Math.min(FY + FH - 38, su ? H - detH(su) - 25 : 999) - bob;   /* 유닛 정보 창이 열리면 그 위로(글자를 가로질러 덮었음) · 상점 탭에서는 안 띄움 */ if (S.tab !== 'shop') { P.nine('ig5_row', (W - bw) / 2, by, bw, 19); rowT(st, W / 2, by, 19, '#ffe9a8', { a: 'c' }); } }   /* 2026-12-25: 첫 안내가 옛 판의 장식선 위 어두운 초록 글씨라 안 읽혔음(시험 계정이 모두 안내를 끝낸 계정이라 검사가 못 봄) → 다른 줄 판과 같은 판 · 밝은 글 */
      else if (!P.nine('r_tut', ((W - w) >> 1) - 4, y - bob - 1, w + 8, 16)) P.panel((W - w) >> 1, y - bob, w, 14, '#2d4a3a', '#7ed06a'); if (!UIG) P.text(st, W / 2, y + 3 - bob, '#1f3a1a', { a: 'c' }); }
    if (!(TUTO && TUTO.on())) { endRule(); terrRule(); drawTeach(); }
    /* v6.74 B-168 토스트는 drawModal 뒤(맨 위 층)에서 그림 — 2차 검토: 결과 창 밑에 깔려 잘림 */
  }
  // ───── 한 바퀴
  const LOB = ['ig5_hgo', 'ig5_hoff', 'ig5_hbtn', 'ig5_panel', 'lb4_bg', 'lb4_logo', 'lb4_tile', 'lb4_tile_on', 'lb4_tile_off', 'lb4_sq', 'lb4_sq_on', 'lb4_sq_off', 'lb4_chip', 'lb4_chip_on', 'lb4_chip_red', 'lb4_chip_off', 'lb4_btn', 'lb4_btn_on', 'lb4_btn_off', 'lb4_btn2_go', 'lb4_btn2_off', 'lb4_ic_arr_l', 'lb4_ic_arr_r', 'lb4_ic_book', 'lb4_ic_gem', 'lb4_ic_helm_easy', 'lb4_ic_helm_normal', 'lb4_ic_helm_hard', 'lb4_ic_helm_easy_off', 'lb4_ic_helm_normal_off', 'lb4_ic_helm_hard_off', 'lb4_ic_lock', 'lb4_ic_medal_b', 'lb4_ic_medal_g', 'lb4_ic_medal_s', 'lb4_ic_play', 'lb4_ic_pause', 'lb4_ic_swords', 'lb4_ic_tree'], LQ = [];
  const LOBS = [...LOB.map(n => 'img/ui/' + n + '.png'), 'img/md/b_9.png', ...['meadow', 'cave', 'waste'].flatMap(k => ['img/st/em_' + k + '.webp', ...[...'dnf'].map(d => 'img/st/th_' + k + '_' + d + '.webp')])];   /* v8.08: 로비가 쓰는 그림 전부(도전 · 탐험 아이콘이 빠져 처음 켤 때 빈 네모로 떴음) — 새로 쓰면 여기에. 검사 tools/shot_firstlobby5.py */
  /* 뒤에서 받는 차례: 작고 바로 보이는 판 그림 먼저(v8.09: 위쪽 숫자 아이콘 6KB 가 옛 전장 3MB 뒤에 있었음), 옛 전장(g/ar_ · side_ = 도전에서만 씀)과 옛 부품(k_ · m_ · r_ …) 나중 */
  const lqR = k => { const n = k.replace(/^img\/(ui\/)?(\.\.\/)?/, ''); return /^g\/hi_/.test(n) ? -2 : /^(ig5_(h|bar|row|slotbox|dwin2|panel)|lb4_ic_|md\/)/.test(n) ? -1 : /^g\/(tray|die_|db_|hud_|wave_|hi_|tab_|hp_)/.test(n) ? 0 : /^(ig5_|ng_|core_|lb4_|md\/|st\/ex_)/.test(n) ? 1 : TRU && /^g\/(ar|side)_/.test(n) ? 5 : k[0] === '@' ? 2 : /^g\//.test(n) ? 3 : k[0] === '*' ? 3 : /^(k_|m_|btn_|card_|l2_|t_|tab_)/.test(n) ? 6 : 4; };
  const lqOne = k => k[0] === '*' ? P.iconImg(k.slice(1)) : k[0] === '@' ? artReady(k.slice(1)) : P.img(k), lqGo = () => { while (LQ.length) lqOne(LQ.shift()); };
  let lqF = []; const lqPump = () => { if (!S.uiOK || !LQ.length) return; if (S.screen === 'run') while (LQ.length && lqR(LQ[0]) < 6) lqOne(LQ.shift()); lqF = lqF.filter(k => { const im = P.IM[k]; return im && !im.complete; }); while (lqF.length < 6 && LQ.length) { const k = LQ.shift(); lqOne(k); if (P.IM[k]) lqF.push(k); } };
  const UIPRE = ["gr_well_0", "gr_well_1", "gr_well_2", "gr_well_3", "gr_card_0", "gr_card_1", "gr_card_2", "gr_card_3", "gr_row_0", "gr_row_1", "gr_row_2", "gr_row_3", "gr_pip_0", "gr_pip_1", "gr_pip_2", "gr_pip_3", "gr_pip_off", "ig5_hblue", "ig5_hbtn", "ig5_hgo", "ig5_hoff", "ig5_hor", "ig5_hred", "ig5_hvio", "ig5_row", "lb4_ic_pause", "core_sock_0", "core_sock_1", "ig5_slotbox", "ng_die_0", "ng_die_1", "ng_die_2", "ng_die_3", "ig5_dwin2", "ig5_panel_fail", "fail_shield", "win_shield", "ig5_tray", "ig5_tray_v760", "ig5_tray_v766", "ig5_panel", "ig5_panel_on", "ig5_plate", "ig5_inset", "ig5_btn", "ig5_green", "ig5_red", "ig5_blue", "ig5_or", "ig5_off", "ig5_lcd", "ig5_bar", "ig5_nudge", "ig5_roll_go", "ig5_roll_red", "ig5_roll_off", "ig5_hud_div", "lb4_panel", "lb4_tile", "lb4_tile_on", "lb4_tile_off", "lb4_sq", "lb4_sq_on", "lb4_chip", "lb4_chip_on", "lb4_btn", "lb4_btn_on", "lb4_btn_go", "lb4_btn2", "lb4_btn2_go", "lb4_btn2_off", "lb4_btn2_blue", "lb4_btn2_red", "lb4_btn2_or", "banner", "r_bsk", "bsk_summon", "bsk_roar", "bsk_rage", "bsk_slam", "bsk_glint", "btn_blue", "btn_gold", "btn_green", "btn_off", "btn_red", "card_cover", "card_open", "chip", "frame", "grade", "inset", "k_back", "k_banner", "k_board", "k_btn_blue", "k_btn_green", "k_card", "k_card_off", "k_chip", "k_d0", "k_d1", "k_d2", "k_d2_lock", "k_info", "k_lock", "k_med_b", "k_med_g", "k_med_s", "k_row", "k_sign", "k_title", "l2_wall", "l2_scene", "l2_logo", "l2_ic_tree", "l2_ic_mast", "l2_ic_codex", "l2_ic_set", "l2_tk", "l2_sw", "l2_chip", "l2_gem", "m_blue", "m_card", "m_card_open", "m_card2", "m_card_open2", "m_card_miss2", "m_tray", "m_chip", "m_gold", "m_gray", "m_green", "m_inset", "m_off", "m_red", "m_slot", "m_stitch", "r_alert", "r_boss", "r_defeat", "r_luck", "r_max", "r_tag", "r_title", "r_tut", "r_victory", "r_warn", "r_wave", "r_x2", "slot", "stitch", "tab_off", "tab_on", "t_off", "t_on", "unit"], ICPRE = ["aup", "ban", "battle", "blank", "bolt", "bomb", "check", "clover", "ess", "feed", "flame", "free", "gear", "gold", "heart", "joker", "lock", "lunch", "orig", "peek", "s_as", "s_atk", "s_hp", "s_rng", "shield", "skull", "snow", "star", "star0", "swords", "tree", "unit", "up", "x"];
  function draw() {
    if (S.modal && !S.drag) S.tip = S.itip = S.ctip = S.ptip = S.hudTip = S.mdTip = null;   /* v7.88: 큰 창(승리 · 고르기 등)이 뜨면 작은 팝업은 모두 닫힘(승리 글 뒤에 남아 겹치던 것) */
    const ctx = P.ctx; P.pressKey = S.down && S.pressed && !S.drag ? S.pressed : null; P.hits.length = 0; ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false; if (P.textBegin) P.textBegin(); P.rect(0, 0, W, H, '#17131c');
    if (!S.uiOK && /[?&]seed=/.test(location.search)) S.uiOK = true;   /* 시험 주소(?seed=)는 불러오는 중 화면을 건너뜀 — 기능 시험이 켜자마자 누름 */
    if (!S.uiOK) { const all = LOBS.map(n => P.img(n)), got = all.filter(Boolean).length; if (got === LOBS.length || S.t > 4) S.uiOK = true; else { P.rect(0, 0, W, H, '#1a120f'); P.text('불러오는 중 ' + Math.round(got / LOBS.length * 100) + '%', W / 2, H / 2 - 4, '#e8d6b0', { a: 'c' }); return; } }   /* 2026-12-10 UI 그림이 다 올 때까지(최대 4초) — 그 사이 옛 코드 모양이 보이지 않게 */
    if ((S.gpuWarm = (S.gpuWarm || 0) + 1) <= 3) { for (const op of ['source-over', 'lighter']) for (const a of [1, 0.5]) { ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; const g = ctx.createRadialGradient(0.6, 0.6, 0, 0.6, 0.6, 0.6); g.addColorStop(0, '#ff5a24'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1.2, 1.2); ctx.restore(); } }   /* v7.37 B-209: 첫 공격 0.5초 멈춤 막기 — Chrome(Graphite)은 '불투명도 정확히 1인 원형 그라데이션'을 처음 그릴 때 GPU shader를 새로 만들며 0.5초 멈춤(전투 첫 불빛 fxGlow). 켜진 뒤 첫 3프레임에 왼쪽 위 1px로 같은 종류(보통 · 더하기 × 불투명도 1 · 0.5)를 미리 한 번 그려 둠 — 화면에 보이는 그림이 아님(곧 덮임). 원인 기록 autodev/log/perf_20261221_c4.md */
    if (window.SND5) SND5.bgm(S.screen === 'lobby' || S.screen === 'tree' || S.screen === 'codex' || S.screen === 'mast' || S.screen === 'mode' || S.screen === 'relic' || !G ? 'bgm_lobby' : S.screen === 'exp' ? 'bgm_exp' : G.phase === 'battle' && D.waveKind(G.wave).boss ? 'bgm_boss' : ['bgm_battle', 'bgm_battle_ch2', 'bgm_battle_ch3'][G.stage] || 'bgm_battle');   /* 배경음: 로비 · 스테이지별 · 보스 */
    if (MD) { const on = S.screen === 'run' && G && G.mode; MD.cur = on ? G.mode : null; MD.G = on ? G : null; }   /* 모드 규칙은 모드 판을 그릴 때만 */
    if (S.screen === 'mode' && MU) MU.draw(); else if (S.screen === 'exp' && EXU) EXU.draw(); else if (S.screen === 'relic' && RLU) RLU.draw(); else if (S.screen === 'lobby') drawLobby(); else if (S.screen === 'mast') drawMast(); else if (S.screen === 'tree') drawTree(); else if (S.screen === 'codex') drawCodex();
    if (S.screen === 'lobby' || S.screen === 'mast' || S.screen === 'tree' || S.screen === 'codex' || S.screen === 'mode' || S.screen === 'exp') drawMenuBanner();   /* B-137(QA 20261211_0922 c3): 잠긴 숙련 · 도감 · 스테이지 · 난이도를 누르면 이유 문구가 로비 쪽 화면에서도 보이게(전에는 판 화면에서만 그림) */
    else if (G) {
      if (UIG) { drawTop(); { const eb = S.endBeat && G.phase === 'over' ? Math.max(0, Math.min(1, (S.t - S.endBeat.t0 - 0.35) / 1.05)) : 0; if (eb > 0) ctx.filter = 'grayscale(' + (eb * 0.85).toFixed(3) + ') brightness(' + (1 - eb * 0.3).toFixed(3) + ')'; drawField(); if (eb > 0) ctx.filter = 'none'; } drawBossWarnG(); drawTrayG(); if (S.sel && G.phase !== 'battle') drawDetail(); else S.selRef = null; drawHudFx(); }   /* B-204 ② */
      else { drawTop(); drawMachine(); if (S.sel && G.phase !== 'battle') drawDetail(); else S.selRef = null; drawField(); drawCellFx(); drawLuckFx(); drawHudFx(); if (D.DRAW3) drawRoulFx(); }   /* B-072 행운 그림은 전장 위에(하늘 문장 · 날아가는 그림) */
      { const sk = G.phase === 'prep' ? shopK() : 0; if (sk > 0.001) drawShopTab(sk); }   /* 상점 판은 전장 위로 올라온다 */
      if (S.drag && S.drag.moved && !S.absorb) updOver();   /* B-222 ② 손가락이 멈춰 있어도 머묾 시간이 흐름 */
      if (S.drag && S.drag.moved) { const u = G.unit(S.drag.id); if (u) { const v = unpos(S.drag.x, S.drag.y + 6), ok = S.absorb ? false : S.drag.tw || placeOk(S.drag.x, S.drag.y + 6); SPR_SC = D.UNIT_SCALE; drawUnitArt(artOf(u), S.drag.x, S.drag.y + 6, 'front', { t: S.t, alpha: 0.9, sil: S.absorb ? (S.drag.over ? '#ffffff' : '#e2574f') : S.drag.over ? '#7ed06a' : ok ? '#ffffff' : '#e2574f' }); SPR_SC = 1; } }
      if (S.ab && S.ab.phase !== 'pick') drawAbPanel();
      if (MU && (G.mode || (MD && MD.CAMP))) MU.hud(); drawMiniTips(); drawTip(); drawOver();
      if (!S.modal && !(S.proT > S.t && S.proT < S.t + 2) && G.phase === 'prep' && G.pending.length && !coreWait() && !((G.pending[0].type === 'legion' || G.pending[0].type === 'road') && S.dly && S.dly.length) && !diceShow() && !(S.ab && S.ab.phase === 'done') && !roulBusy(S.roul && S.roul.kind === 'lunch' ? 1.5 : 0.6) && !(S.luckFx && S.luckFx.push && S.luckFx.hit && S.t - S.luckFx.t0 < 1.05)) { S.modal = { type: G.pending[0].type }; S.sel = null; }
      drawModal(); if (D.DRAW3 && !S.modal) drawLvB();   /* v6.66 Lv 표는 소환 알림(토스트)보다 위 */
      drawToasts();   /* v6.74 B-168 시스템 토스트 = 맨 위 층(창이 열려 있으면 전장 맨 위쪽) */
    }
    if (RLU && S.screen === 'lobby' && !S.modal) P.btn(W / 2 - 42, 4, 84, 22, '유물 시안', { col: 'blue', z: 9, fn: RLU.open });
    if (EXU) { if (S.screen === 'run' && G) EXU.tick(G); if (EXU.newsOn()) EXU.news(); }
    if (S.off) SETUI.offDraw();
  }
  // ───── 입력
  function at(x, y) { let best = null; for (const h of P.hits) if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h && (!best || h.z >= best.z)) best = h; return best; }
  function unitAt(x, y, not) { let best = null, bd = 1e9; for (const h of P.hits) { if (!h.fn || !h.fn.unit || h.fn.unit === not) continue; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { const d = Math.abs(x - (h.x + h.w / 2)) + Math.abs(y - (h.y + h.h / 2)); if (d < bd) { bd = d; best = h.fn.unit; } } } return best; }
  function ptr(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  // ───── 흡수 판(v6.12): 끌어서 받을 유닛과 겹치는 순간 아래에서 올라와 '어느 칸에 무엇이 들어가는지'를 미리 보여 준다(peek). 손을 떼면 고르기(pick), 확인하면 칸이 채워지는 움직임(done) 뒤 내려간다
  const easeO = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3), easeB = k => { k = Math.max(0, Math.min(1, k)); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  function abSnap(s, d) { const I = G.absorbInfo(s, d); return { src: s.id, dst: d.id, sArt: artOf(s), sName: D.unitName(s.fam, s.g, s.star, s.br), sFam: s.fam, k: I.k, kind: I.kind, conv: I.conv, take: I.take, lv0: d.lv, tr0: d.traces.map(t => ({ k: t.k, lv: t.lv })), row: I.kind === 'same' ? d.traces.findIndex(t => t.k === I.k) : I.kind === 'empty' ? d.traces.length : -1 }; }
  function abDo(choice, idx) {   /* 확인: 규칙 적용 → 결과 움직임 */
    const A = S.ab; if (!A) return; const s = G.unit(A.src), d = G.unit(A.dst); if (!s || !d) { S.ab = null; S.modal = null; return; }
    const r = G.absorb(s.id, d.id, choice, idx); S.modal = null; if (!r.ok) { S.ab = null; return; }
    /* v7.60 오너 2026-12-22 c: 흡수 모드는 유닛 하나를 흡수해도 꺼지지 않음 — 오너가 흡수 단추를 다시 누를 때까지 켜 둠(연속 흡수). 옛 B-222 ①(한도 안에 들어오면 저절로 꺼짐)은 없앰. 전투 시작 · 탭 이동 때만 꺼짐 */
    A.phase = 'done'; A.t0 = S.t; A.choice = r.choice; A.row = r.choice === 'conv' ? -1 : r.choice === 'swap' ? (idx || 0) : A.row; A.lv1 = d.lv; S.dirty = true;
  }
  function abY0() { return UIG ? H - 244 : BOT; }   /* (첫 판 안내 말풍선도 흡수 판이 열린 동안은 안 그림 — 판 위 받는 유닛 칸을 덮었음) B-221(플레이 테스트 20261221 세 사람): 새 화면은 아래 판(185)이 흡수 판 내용(약 225)보다 낮아 받기 · 레벨로 · 흡수 취소 단추가 화면 밖으로 잘림 → 상세 창(H - 254)처럼 필요한 높이만큼 위로 */
  function drawAbPanel() {
    const A = S.ab; if (!A || !G) return; const d = G.unit(A.dst); if (!d || G.phase !== 'prep') { S.ab = null; return; }
    const peekOn = A.phase === 'peek' && S.drag && S.drag.moved && S.drag.over === A.dst, age = S.t - A.t0;
    if (A.phase === 'peek') { if (peekOn) A.open = Math.min(1, (A.open || 0) + 0.12); else { A.open = (A.open || 0) - 0.16; if (A.open <= 0) { S.ab = null; return; } } }
    else if (A.phase === 'pick') A.open = Math.min(1, (A.open || 0) + 0.12);
    else { if (age > (G.pending.some(q => q.uid === A.dst && q.type === 'promo') ? 0.45 : 1.05)) { A.open -= 0.14;   /* v6.75 B-172: 전직이 걸린 흡수는 칸 번쩍 · LV 오름까지만(0.45초) 보이고 내려간 뒤 전직 창 */ if (A.open <= 0) { S.ab = null; return; } } else A.open = Math.min(1, (A.open || 0) + 0.12); }
    const ctx = P.ctx, y0 = abY0(), w = W - 2, h = H - y0 - 1, off = Math.round((1 - easeO(A.open)) * (h + 4)), pick = A.phase === 'pick', done = A.phase === 'done', T = D.TRACE[A.k], fc = D.FAM[A.sFam], gc = D.GCOL[d.g];
    ctx.save(); ctx.translate(0, off); if (pick || done) { /* 고르는 동안은 아래 단추들을 가린다 */ }
    const stl = UIG && !!psIm('wall'); if (stl) { steel(y0, H - y0 + 8); strip('lip', y0); P.nine('ig5_slotbox', 4, y0 + 8, W - 8, 17); P.iconC('feed', 14, y0 + 16.5, 1, true); rowT(done ? '흡수 완료' : pick ? '흡수 — 어디에 넣을지 고르세요' : '흡수 미리보기 — 손을 떼면 골라요', 24, y0 + 8, 17, '#b8f0a8'); }   /* 2026-12-27 v7.97 유닛 상세 판과 같은 쇠 판(양옆 끝까지) — 옛 보라 틀은 양옆 · 아래 테가 보이고 초록 띠가 튀어나왔음 */
    else { P.panel(1, y0, w, h, '#2f2738', '#7ed06a'); P.rect(2, y0 + 1, w - 2, 15, '#24402c'); P.icon('feed', 6, y0 + 4, 1, true); P.text(done ? '흡수 완료' : pick ? '흡수 — 어디에 넣을지 고르세요' : '흡수 미리보기 — 손을 떼면 골라요', 19, y0 + 4, '#b8f0a8'); }
    // 먹히는 쪽 → 받는 쪽
    let y = y0 + (stl ? 28 : 20); if (stl) P.nine('ps_well', 4, y, 40, 40); else P.inset(4, y, 40, 40, '#1a1520'); if (!done) { drawUnitArt(A.sArt, 24, y + 37, 'front', { t: S.t }); } else { const k = Math.min(1, age / 0.25); if (k < 1) drawUnitArt(A.sArt, 24 + k * 40, y + 37, 'front', { t: S.t, alpha: 1 - k }); else P.text('—', 24, y + 15, '#8f7a5c', { a: 'c' }); }
    P.text(done ? '' : '사라짐', 24, y + 42, '#ff9a8f', { a: 'c' });
    for (let i = 0; i < 3; i++) { const ph = (S.t * 3 + i * 0.33) % 1, ax = 50 + i * 7; ctx.globalAlpha = done ? 0.2 : 0.3 + 0.7 * (1 - ph); P.text('›', ax, y + 13, '#7ed06a', { f: 'big' }); } ctx.globalAlpha = 1;
    if (stl) P.nine('ps_well', 74, y, 40, 40); else P.inset(74, y, 40, 40, '#1a1520'); P.frame(74, y, 40, 40, gc); { const pop = done && age < 0.3 ? -Math.sin(age / 0.3 * Math.PI) * 3 : 0; drawUnitArt(artOf(d), 94, y + 37 + pop, 'front', { t: S.t }); }
    P.text(D.unitName(d.fam, d.g, d.star, d.br), 120, y + 1, '#fff'); P.stars(120, y + 12, d.star, 3, 1);
    { const add = A.kind === 'max' || A.choice === 'conv' ? A.conv : A.take, shown = done ? Math.min(A.lv1, A.lv0 + Math.ceil((A.lv1 - A.lv0) * Math.min(1, age / 0.3))) : A.lv0, pop = done && age < 0.35 ? Math.round(-Math.sin(age / 0.35 * Math.PI) * 4) : 0;
      P.text('LV', 120, y + 26, '#d8d2e4'); P.text(String(shown), 134, y + 22 + pop, done ? '#b8f0a8' : '#fff', { f: 'big', ol: 'full' });
      if (!done) { const bob = Math.floor(S.t * 3) % 2; P.text(A.lv0 >= D.LV_MAX ? 'MAX' : '+' + (pick && A.kind === 'full' ? A.take + ' 또는 ' + A.conv : add), 136 + P.tw(String(shown), 'big') + 4, y + 26 - bob, A.lv0 >= D.LV_MAX ? C.y : '#7ed06a'); }   /* v6.70 B-159 LV 100이면 +n 대신 MAX */
      else if (age < 0.9 && A.lv1 > A.lv0) { ctx.globalAlpha = Math.max(0, 1 - age / 0.9); P.text('+' + (A.lv1 - A.lv0), 136 + P.tw(String(shown), 'big') + 4, y + 26 - Math.round(age * 10), '#7ed06a'); ctx.globalAlpha = 1; } }
    // 넘어가는 흔적
    y += 52; P.inset(4, y, w - 6, 28, '#241d2b'); P.rect(5, y + 1, 3, 26, fc.col); P.iconC(fc.sym, 16, y + 8.5, 1, true); rowT('넘어가는 흔적', 24, y + 3, 11, C.o); rowT(A.k + ' Ⅰ', 24 + P.tw('넘어가는 흔적') + 6, y + 3, 11, C.y); if (T) rowT(fitT(T.d.replace('{v}', T.v[0]), w - 22), 11, y + 14, 11, C.tx);
    // 받는 쪽 흔적 칸 5개
    y += 32; const tr = done ? d.traces : A.tr0, slots = D.TRACE_SLOTS[d.g], rh = 17;
    for (let i = 0; i < 5; i++) { const t = tr[i], open = i < slots, yy = y + i * (rh + 1), tgt = i === A.row, ty = yy + rh / 2, V = { vc: true };
      P.inset(4, yy, w - 6, rh, open ? '#241d2b' : '#1b1620');
      if (t) { const Tt = D.TRACE[t.k], f2 = D.FAM[TF[t.k]]; let k2 = 1; if (done && tgt && A.choice !== 'conv') k2 = easeO(age / 0.22);   /* 새로 들어온 칸: 왼쪽에서 채워짐 */
        ctx.save(); ctx.beginPath(); ctx.rect(4, yy, (w - 6) * k2, rh); ctx.clip(); if (done && tgt) P.rect(5, yy + 1, w - 8, rh - 2, '#2d4a3a'); P.rect(5, yy + 1, 3, rh - 2, f2.col); P.iconC(f2.sym, 16, yy + rh / 2, 1, true);
        const nm = t.k + ' ' + ROM[t.lv - 1], bx2 = !done && tgt && A.kind === 'same' ? w - 46 : pick && A.kind === 'full' ? w - 50 : w - 6; P.text(nm, 24, ty, C.y, V); P.text(fitT(Tt.d.replace('{v}', Tt.v[t.lv - 1]), bx2 - (24 + P.tw(nm) + 5)), 24 + P.tw(nm) + 5, ty, C.tx, V); ctx.restore();
        if (!done && tgt && A.kind === 'same') { const a2 = 0.5 + 0.5 * Math.sin(S.t * 8); ctx.globalAlpha = 0.35 + 0.65 * a2; P.frame(4, yy, w - 6, rh, '#7ed06a'); ctx.globalAlpha = 1; P.rect(w - 44, yy + 1, 40, rh - 2, '#2d4a3a'); P.text(ROM[t.lv - 1] + ' → ' + ROM[Math.min(4, t.lv)], w - 24, ty, '#b8f0a8', { a: 'c', vc: true }); }
        if (pick && A.kind === 'full') P.btn(w - 48, yy, 44, rh, '바꾸기', { col: 'gold', fn: () => abDo('swap', i), z: 6 }); }
      else if (open) { if (!done && tgt) { const a2 = 0.5 + 0.5 * Math.sin(S.t * 8); ctx.globalAlpha = 0.3 + 0.5 * a2; P.rect(5, yy + 1, 3, rh - 2, fc.col); P.iconC(fc.sym, 16, yy + rh / 2, 1, true); P.text('+ ' + A.k + ' Ⅰ', 24, ty, C.y, V); ctx.globalAlpha = 0.4 + 0.6 * a2; P.frame(4, yy, w - 6, rh, '#7ed06a'); ctx.globalAlpha = 1;
          if (pick) P.btn(w - 30, yy + 1, 26, rh - 2, '', { icon: 'check', col: 'green', fn: () => abDo('take'), z: 6 }); } else P.text('빈 칸', 12, ty, '#6a5f76', V); }
      else { P.iconC('lock', 13, yy + rh / 2, 1, true); P.text('잠김', 20, ty, '#8f7a5c', V); }
      if (done && tgt && A.choice !== 'conv') {   /* 강조: 흰 번쩍 → 테두리가 퍼지며 사라짐 → 반짝이 */
        if (age < 0.4) { ctx.globalAlpha = Math.max(0, 0.75 * (1 - age / 0.4)); P.rect(4, yy, w - 6, rh, '#ffffff'); ctx.globalAlpha = 1; }
        if (age < 0.6) { const e = Math.round(easeO(age / 0.6) * 5); ctx.globalAlpha = Math.max(0, 1 - age / 0.6); P.frame(4 - e, yy - e, w - 6 + e * 2, rh + e * 2, '#ffffff'); P.frame(3 - e, yy - 1 - e, w - 4 + e * 2, rh + 2 + e * 2, '#7ed06a'); ctx.globalAlpha = 1; }
        else { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 6); P.frame(4, yy, w - 6, rh, '#7ed06a'); ctx.globalAlpha = 1; }
        for (let q = 0; q < 6; q++) { const pk = age / 0.7 - q * 0.05; if (pk <= 0 || pk >= 1) continue; const px = 20 + q * (w - 40) / 5, py = yy + rh / 2 - easeO(pk) * (8 + (q % 3) * 4); ctx.globalAlpha = 1 - pk; P.rect(px, py, 2, 2, q % 2 ? '#ffffff' : '#f2c84b'); ctx.globalAlpha = 1; } } }
    // 아래 줄: 안내 · 단추
    const by = y + 5 * (rh + 1) + 3;
    if (pick) { if (A.kind === 'empty') { P.btn(4, by, 128, 22, '받기', { icon: 'check', col: 'green', fn: () => abDo('take'), z: 6 }); P.btn(136, by, 130, 22, '흡수 취소', { col: 'red', fn: () => { S.modal = null; S.ab = null; }, z: 6 }); }
      else if (A.kind === 'max') { P.btn(4, by, 128, 22, '레벨로 +' + A.conv, { col: 'blue', fn: () => abDo('conv'), z: 6 }); P.btn(136, by, 130, 22, '흡수 취소', { col: 'red', fn: () => { S.modal = null; S.ab = null; }, z: 6 }); }
      else { P.btn(4, by, 128, 22, '레벨로 +' + A.conv, { col: 'blue', fn: () => abDo('conv'), z: 6 }); P.btn(136, by, 130, 22, '흡수 취소', { col: 'red', fn: () => { S.modal = null; S.ab = null; }, z: 6 }); } }
    else if (done) { if (A.choice === 'conv') { const k = Math.min(1, age / 0.3); ctx.globalAlpha = k; P.text('흔적 대신 레벨 +' + (A.lv1 - A.lv0), w / 2, by + 6, '#8fd0ff', { a: 'c' }); ctx.globalAlpha = 1; } else P.text(A.k + (A.kind === 'same' ? ' 단계가 올랐어요' : ' 흔적을 받았어요'), w / 2, by + 6, '#b8f0a8', { a: 'c' }); }
    else P.text(A.kind === 'same' ? '같은 흔적 → 단계가 오릅니다(손을 떼면 바로)' : A.kind === 'empty' ? '빈 칸에 들어가요' : A.kind === 'full' ? '칸이 가득 → 바꿀 칸을 고르거나 레벨로' : '이미 최고 단계 → 레벨로 +' + A.conv, w / 2, by + 6, '#e6dcc6', { a: 'c' });
    ctx.restore();
  }
  /* v8.01 오너 2026-12-27 밤 '놓을 수 없는 곳에 놓으면 전혀 다른 곳으로 순간이동 · 흡수를 누르지 않는 한 겹쳐 놓을 수 있어야': 놓은 바로 그 자리에 둔다(다른 유닛과 겹쳐도 됨 — sim unstack 이 거의 같은 자리만 10 비킴). 놓을 수 없는 곳(길 밖 · 앞쪽 끝 너머 · 서 있는 물건 위)이면 null = 원래 자리 그대로. 길 끝을 조금(26px 안) 벗어난 것만 끝으로 당긴다. v7.52(2026-12-22 B-235)의 '겹치면 80px 까지 빈자리로 옮기기'(freeSpot)는 없앰 — 다시 넣지 말 것 */
  function dropAt(x, y) { const v = unpos(x, y); if (!((UIG || x >= OX + PT[0][0] - 6) && v.a <= D.PLACE_MAX + 15 && Math.abs(v.l) <= 1.2 && y < FY + FH)) return null; const a = Math.max(D.PLACE_MIN, Math.min(D.PLACE_MAX, v.a)), l = Math.max(-1, Math.min(1, v.l)), q = pos(a, l); return Math.hypot(q.x - x, q.y - y) > 26 || (PLU && PLU.block(q.x, q.y)) ? null : { a, l }; }
  const placeOk = (x, y) => !!dropAt(x, y);
  function tryAbsorb(srcId, dstId) {
    const s = G.unit(srcId), d = G.unit(dstId); if (!s || !d || s === d) return; if (s.lock) { noTap('u' + s.id); return; }
    S.tip = null; S.sel = null; if (S.toast && S.t - S.toast.t0 < 1.3) S.toast.t0 = Math.min(S.toast.t0, S.t - 1.3);   /* B-174 등장 이름표는 바로 흐려지기 시작(0.5초) */ const op = S.ab && S.ab.dst === d.id ? S.ab.open : 0; S.ab = Object.assign(abSnap(s, d), { phase: 'pick', t0: S.t, open: op });
    if (S.ab.kind === 'same') abDo('take'); else S.modal = { type: 'absorb', src: s.id, dst: d.id };   /* 같은 흔적은 고를 것이 없으니 바로 · 나머지는 고르기 */
  }
  function down(e) { e.preventDefault(); if (inLock()) { S.pressed = null; S.down = false; return; } if (window.SND5) SND5.init(); const p = ptr(e), h = at(p.x, p.y); if (TUTO && TUTO.down(p.x, p.y)) { S.pressed = null; S.down = false; S.drag = null; return; } S.lp = p; if (PARU && PARU.tap(p.x, p.y)) { S.pressed = null; S.down = false; return; } S.pressed = h; S.down = true; S.tipWas = S.itip ? 'i' + S.itip.k : S.ctip ? 'c' + S.ctip.k : null; S.tipWas = S.ptip ? 'p' + S.ptip.id : S.hudTip ? 'h' + S.hudTip.k : S.mdTip != null ? 'md' : S.tipWas; S.itip = S.ctip = S.ptip = S.hudTip = S.mdTip = null; S.pdrag = null; if (PLU && G && S.pbuy && !S.modal && PLU.buyDown(p)) { S.pressed = null; S.tip = null; return; }   /* 작은 팝업은 어디를 누르든 바로 닫힘(같은 칸을 다시 누르면 닫힌 채로) */
    if (S.screen === 'tree') { treeDown(e, p); return; }   /* 트리 화면: 끌어서 둘러보기 */
    if (S.tip && G && (S.modal || (S.tip.id !== (h && h.fn && h.fn.unit) && !(p.y >= FY && p.y < FY + FH && h && h.fn && (h.fn.unit || h.fn.field))))) S.tip = null;   /* 전장 위 단추를 눌러도 정보 창은 바로 꺼짐 */
    if (!G && !S.modal && !S.lobConf && !S.setW && !S.off && S.lbOn != null && S.t - S.lbOn < 0.25) S.lsw = { x: p.x, y: p.y, dx: 0, mv: 0 };
    if (S.modal || !G) return;
    if (S.ab && S.ab.phase === 'done' && S.t - S.ab.t0 > 0.25) S.ab = null;   /* 결과를 보는 중에 다른 곳을 누르면 바로 닫힘 */
    const uid = h && h.fn && (h.fn.unit && h.z >= 1 ? h.fn.unit : (h.fn.unit || h.fn.field) ? unitAt(p.x, p.y) : null);   /* 겹쳐 있으면 누른 곳에 가장 가까운 유닛 */ if (S.tip && S.tip.id !== uid && p.y >= FY && p.y < FY + FH) S.tip = null; if (uid) { S.tip = { id: uid, t0: S.t }; if (G.phase === 'prep') S.drag = { id: uid, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false }; } else if (PLU && h && h.fn && h.fn.place) { S.tip = null; PLU.down(h.fn.place, p); } }
  function move(e) { if (inLock()) return; if (S.lsw) { const p9 = ptr(e); S.lsw.dx = p9.x - S.lsw.x; if (Math.abs(S.lsw.dx) > 9 && Math.abs(S.lsw.dx) > 1.4 * Math.abs(p9.y - S.lsw.y)) { S.lsw.mv = 1; S.pressed = null; } return; } if (S.screen === 'tree' && S.tdrag) { treeMove(e, ptr(e)); return; }
    if (S.pdrag) { PLU.move(ptr(e)); return; } if (!S.drag) return; const p = ptr(e); S.drag.x = p.x; S.drag.y = p.y; if (!S.drag.moved && Math.abs(p.x - S.drag.sx) + Math.abs(p.y - S.drag.sy) > 5) { S.drag.moved = true; if (!DRAGTIP && S.tip && S.tip.id === S.drag.id) S.tip = null; }   /* v7.67: ?dragtip=1 = the stat tip follows the finger while dragging (the 2026-12-01 behaviour, removed on the owner's 2026-12-12 answer B-175) - owner asked about it again on 2026-12-23, kept off until decided */   /* B-175(오너 2026-12-12 20:35, Slotbound와 같음) 끌기가 시작되면(자리 옮기기 · 흡수 모두) 능력치 창을 닫고 끌기 중엔 안 띄움 — 2026-12-01 '손가락을 따라다님'을 대체. 되돌리기 = 조건 앞에 S.absorb && (v6.76 B-174) */ if (S.drag.moved) updOver(); }
  /* B-222 ②(플레이 테스트 20261220 c2 · 20261222 c7 — 흡수 = 단추 켜기 → 끌기 → 확인 → 끄기 4단계, 모드가 아닐 때 끌면 반응 없음): Slotbound 처럼 흡수 단추 없이도 유닛을 다른 유닛 위에 끌어 '잠깐(D.ABS_DWELL 초) 멈추면' 흡수 판이 열리고 그대로 떼면 흡수. 자리 옮기기 중 다른 유닛 위를 스쳐 지나가는 것은 흡수가 아님(머묾 시간). 흡수 모드에서는 예전대로 겹치는 순간. 자물쇠 유닛은 흡수 안 함(자리 옮기기). 되돌리기 = D.ABS_DWELL = 0 */
  function updOver() { const dr = S.drag; if (!dr || !dr.moved || !G || G.phase !== 'prep') return; const su = G.unit(dr.id); dr.tw = PLU && !S.absorb ? PLU.towerAt(dr.x, dr.y) : null; const c = dr.tw ? null : unitAt(dr.x, dr.y + 2, dr.id);
    if (S.absorb) dr.over = c; else if (!D.ABS_DWELL || !su || su.lock) dr.over = null; else { if (c !== dr.cand) { dr.cand = c; dr.candT = S.t; } dr.over = c && S.t - dr.candT >= D.ABS_DWELL ? c : null; }
    const ov = dr.over, s0 = ov && su, d0 = ov && G.unit(ov);   /* 겹치는 순간(모드) · 머문 뒤(모드 아님) 흡수 판이 열린다(다시 빼면 닫힘) */
    if (s0 && d0 && !s0.lock && (!S.ab || S.ab.phase !== 'peek' || S.ab.dst !== ov || S.ab.src !== s0.id)) { const op = S.ab && S.ab.phase === 'peek' ? S.ab.open : 0; S.ab = Object.assign(abSnap(s0, d0), { phase: 'peek', t0: S.t, open: op }); snd('card'); } }
  function up(e) { if (inLock()) { S.pressed = null; S.down = false; S.drag = null; return; }
    const p = ptr(e); if (TUTO && TUTO.up(p.x, p.y)) { S.pressed = null; S.down = false; return; } const h = at(p.x, p.y), d = S.drag; S.drag = null; S.down = false; if (S.lsw) { const w9 = S.lsw; S.lsw = null; if (w9.mv) { const d9 = p.x - w9.x; if (Math.abs(d9) > 30 && S.lbGo) S.lbGo(d9 < 0 ? 1 : -1); return; } } if (S.pdrag && G) { PLU.up(); return; }
    if (S.tdrag) { if (treeUp(e)) return; const td = S.tdrag; S.tdrag = null; if (td.moved) return; }   /* 트리를 끌던 손을 떼면 누르기로 치지 않음 */
    if (d && G) {
      if (d.moved) { S.tip = null; const tg2 = unitAt(p.x, p.y + 2, d.id); if (S.absorb) { if (tg2) { tryAbsorb(d.id, tg2); S.dirty = true; } }   /* 흡수 모드: 겹치는 유닛에 먹임 */
        else if (d.over && tg2 === d.over) { tryAbsorb(d.id, tg2); S.dirty = true; }   /* B-222 ② 모드가 아니어도 다른 유닛 위에 머물러 흡수 판이 열린 채 떼면 흡수 */
        else if (PLU && PLU.towerAt(p.x, p.y)) { G.mount(d.id, PLU.towerAt(p.x, p.y)); S.dirty = true; }   /* 나무탑 위에 놓음 = 올라감(이미 누가 있으면 자리 바꿈) */
        else { const v = dropAt(p.x, p.y + 6); if (v) { G.moveUnit(d.id, v.a, v.l); S.dirty = true; } else noTap('u' + d.id); } }   /* 평소에는 놓은 그 자리(겹쳐도 됨) · 못 놓는 곳이면 원래 자리에서 옆으로 흔들림 */
      else if (S.absorb) toast('누른 채로 끌어서 받을 유닛에 놓으세요', 'info');   /* 흡수 모드: 누르기만 해서는 안 먹임 */
      else { S.sel = S.sel === d.id ? null : d.id; S.tip = { id: d.id, t0: S.t }; }
      return;
    }
    const pr = S.pressed; if (h && pr && h.x === pr.x && h.y === pr.y && h.w === pr.w) { if (typeof h.fn === 'function') h.fn(); else if (h.fn && h.fn.field && !S.modal) { S.sel = null; } }
  }
  function resize() {
    /* 아이폰(홈 화면에 추가한 웹앱)은 상태 표시줄 아래 얼마간을 시스템이 뿌옇게 덮는다 → 그 구간에는 아무것도 두지 않는다: 위 여백 = 안전 영역 + 28(노치/섬이 있는 폰만) */
    const sa = document.getElementById('sa'), cs2 = sa ? getComputedStyle(sa) : null, sat = cs2 ? parseFloat(cs2.paddingTop) || 0 : 0, sab = cs2 ? parseFloat(cs2.paddingBottom) || 0 : 0;
    /* 위쪽 여백 = 안전 영역 + 4px(맨 위 단색 띠 #topband 높이와 같음 · 흐림 원인과 처리는 index.html 주석). 예전처럼 화면을 아래로 내려 피하지 않는다(오너: 노치에 붙여 달라). 시험: ?top=숫자(여백) · ?band=0(띠 끔) · ?ruler=1(눈금) */
    const qs = new URLSearchParams(location.search), qTop = qs.get('top'), band = document.getElementById('topband'); if (band && qs.get('band') === '0') band.style.display = 'none';
    const padT = Math.round(qTop != null ? +qTop : sat + 4), padB = Math.round(sab * 0.5); S.padInfo = 'sat ' + Math.round(sat) + ' pad ' + padT + ' ih ' + window.innerHeight; document.body.style.paddingTop = padT + 'px'; document.body.style.paddingBottom = padB + 'px';
    const vw = window.innerWidth, vh = window.innerHeight - padT - padB, ar = Math.max(1.5, Math.min(2.3, vh / vw)), Hraw = Math.round(W * ar);
    /* 세로 배치: 위 띠 + 전장 + [탭 20 + 확률 19 + 복권 3×(CS+2)+6 + 아이템 IH + 부대 RH + 틈 9]. 화면이 길면 복권 칸을 키우고(최대 54), 그래도 남으면 캔버스를 그만큼 짧게 해서 아래에 붙인다(남는 높이는 위쪽 여백으로) */
    if (UIG) { FH = Math.max(240, Math.min(+(qs.get('fhmax') || 440), Hraw - TOP - TRAYH + TRAYO));   /* 2026-12-20 오너 'UI 깨짐': 최대 320 이면 긴 폰(390×844 등)에서 캔버스가 짧아져 위에 검은 띠 약 90px · HUD 가 노치에서 떨어짐 → 화면 길이만큼 전장을 늘림(전장 그림은 높이에 맞춰 커지고 양옆이 조금 잘림 · 전투 계산은 화면과 무관). 시험 = ?fhmax=320 */ BOT = FY + FH - TRAYO; H = BOT + TRAYH; P.H = H; const sc = arenaSc(); PT[0][0] = PT[1][0] = W / 2; PT[0][1] = FH - 12; PT[1][1] = Math.round(30 * sc); buildPath(); }   /* B-204 ② 길 = 성문(판 바로 위)에서 위 문까지 */
    else { const fixed = TOP + 6 + TABH + 19 + 6 + 9; RH = 40; IH = 28; let rem = Hraw - fixed - RH - IH; if (rem < 170 + 3 * 36) { RH = 36; IH = 22; rem = Hraw - fixed - RH - IH; }
    CS = Math.max(34, Math.min(54, Math.floor((rem - BG.h) / 3) - 2)); FH = Math.max(150, Math.min(BG.h, rem - 3 * (CS + 2))); BOT = TOP + FH + 6;
    H = Math.min(Hraw, fixed + FH + 3 * (CS + 2) + IH + RH); P.H = H; } cv.width = W * 2; cv.height = H * 2;
    const sc = Math.min(vw / W, vh / H); cv.style.width = Math.floor(W * sc) + 'px'; cv.style.height = Math.floor(H * sc) + 'px'; P.ctx.imageSmoothingEnabled = false;
    { const tv = document.getElementById('tv'); if (tv && P.modern && P.textSize) { const cw = Math.floor(W * sc), chh = Math.floor(H * sc), r = Math.max(2, Math.min(4.5, cw * (window.devicePixelRatio || 1) / W)); P.textSize(r); tv.style.width = cw + 'px'; tv.style.height = chh + 'px'; const b = cv.getBoundingClientRect(); tv.style.left = b.left + 'px'; tv.style.top = b.top + 'px'; tv.style.display = 'block'; } }   /* B-181 글자 전용 캔버스 = 그림 캔버스와 같은 자리 · 같은 크기, 기기 해상도(최대 4.5배) */
  }
  let last = 0, avg = 4, slow = false, skip = false;
  /* 그리기 중 오류가 나도 고리는 계속 돈다(전에는 한 번의 오류로 화면이 까맣게 영원히 멈췄다 — 2026-12-09 QA). 같은 오류는 한 번만 밖으로 던져 시험(pageerror)에는 그대로 잡힌다 */
  function drawFail(e) { { const c = P.ctx; for (let i = 0; i < 64; i++) c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }   /* v7.35 오류 난 프레임의 save · clip 이 남아 다음 프레임부터 그림이 다 잘려 사라지던 것(플레이 테스트 2026-12-21) */ const k = String(e && e.message || e); S.drawErrs = S.drawErrs || {}; if (S.drawErrs[k]) return; S.drawErrs[k] = 1; setTimeout(() => { throw e; }); }
  /* v7.55 오너 12-22 ① 전멸 순간: 배속과 상관없이 즉시 ×1 + 판이 끝날 때까지 모든 조작 막음(배속 단추 포함) — 몬스터가 성문으로 내려와 목숨을 깎는 장면이 보이게.
     다음 전투도 ×1로 시작(2026-12-24 g 오너: 2배는 웨이브마다 꺼짐). ② 판이 끝나는 박자(패배): 성문 폭발 · 멈춤 · 흔들림(0~0.45초) → 전장 색이 빠짐(0.35~1.4초) → 1.8초에 실패 창 */
  /* 2026-12-24 g owner: x2 is for the fight only and is switched off after every wave - the next battle always starts at x1 (dice, summon light, windows, buttons and idle poses run on S.t, never multiplied). Check tools/shot_speed5.py */
  function wipeCheck() {
    if (G.phase !== 'battle') S.speed = 1;
    if (G.phase === 'battle' && !S.wipe && G.units.length && !G.alive().length && !(G.aidQ && G.aidQ.length)) { S.wipe = { t0: S.t }; S.speed = 1; S.hstop = S.t + 0.3; S.shake = Math.max(S.shake || 0, S.t + 0.3); snd('thud'); }
    if (S.wipe && G.phase === 'prep') S.wipe = null; }
  const inLock = () => !!(G && S.screen === 'run' && ((G.phase === 'prep' && !S.modal && diceShow()) || (S.wipe && G.phase === 'battle') || (S.endBeat && !S.modal)));
  const TRIM_OFF = /[?&]trim=0/.test(location.search);
  function loop(ts) {
    const raw = (ts - last) / 1000 || 0.016, dt = Math.min(0.05, raw) * (MSKN ? MSK.slow(Math.min(0.05, raw)) : 1); last = ts; S.t += dt; S.fps = (S.fps || 60) * 0.95 + (1 / Math.max(0.004, raw)) * 0.05;
    const pf0 = performance.now();
    P.tick = S.t; lqPump(); if (G && G.phase === 'prep' && S.trW !== G.wave && !TRIM_OFF) { S.trW = G.wave; for (const k of P.trim(360, 100)) delete WARM9[k]; }
    if (G && G.phase === 'battle' && !S.modal && S.t >= (S.hstop || 0)) { S.acc += dt * S.speed * (PARU ? PARU.rate() : 1); let n = 0; while (S.acc >= window.DT5 && n++ < 12) { S.acc -= window.DT5; ipMark(); G.tick(); pump(); if (G.phase !== 'battle') break; } }
    if (G) { pump(); autosave(); }
    if (G && UIG) wipeCheck();
    const pf1 = performance.now(); if (S.pf) { S.pf.tick = Math.max(S.pf.tick, pf1 - pf0); S.pf.gap = Math.max(S.pf.gap, raw * 1000); }   /* 계측(tools/perf5.py) */
    /* 느린 기기 방어: 그리기가 오래 걸리면 한 번 걸러 그린다(계산은 그대로) */
    if (!(slow && (skip = !skip))) { const t0 = performance.now(); try { draw(); } catch (e) { drawFail(e); } if (q.get('fps')) { P.rect(0, H - 11, 180, 11, '#000'); P.text(Math.round(S.fps) + 'fps ' + avg.toFixed(1) + 'ms' + (slow ? ' 절반' : '') + ' · ' + (S.padInfo || ''), 2, H - 10, '#7ed06a'); }   /* 주소 뒤에 ?fps=1 → 폰에서 프레임 확인 */ const dms = performance.now() - t0; if (S.pf) S.pf.draw = Math.max(S.pf.draw, dms); avg = avg * 0.9 + dms * 0.1; S.avg = avg; slow = avg > 24 ? true : avg < 16 ? false : slow; }   /* 그리기가 24ms 를 넘을 때만 한 번 걸러 그림(전에는 14ms 부터라 60↔30fps 를 오가며 끊겨 보였음) */
    if (TUTO) TUTO.tick();
    requestAnimationFrame(loop);
  }
  window.addEventListener('load', async () => {
    cv = document.getElementById('cv'); P.init(cv); if (P.textInit) P.textInit(document.getElementById('tv')); resize(); window.addEventListener('resize', resize);
    for (const k in CGS) P.img('img/i/cg_' + k + '.png');
    setTimeout(() => { for (const n of D.TREE) { const k = treeArt(n); if (k) P.img('img/i/' + k + '.png'); } }, 400);   /* 성장 트리 심볼 미리 불러 두기(들어갔을 때 빈 칸으로 보이지 않게) */
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { S.drag = null; S.pdrag = null; S.tdrag = null; S.tpin = null; S.tp = {}; }); cv.addEventListener('wheel', e => { if (S.screen === 'tree' && S.tcam) { e.preventDefault(); const p = ptr(e); treeZoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, p.x, p.y); } }, { passive: false });
    if (P.modern && document.fonts) Promise.all([document.fonts.load('600 12px LBSans', '가Aa1'), document.fonts.load('700 12px LBSans', '가Aa1'), document.fonts.load('900 12px LBSans', '가Aa1'), document.fonts.load('16px LBPix', 'PLAY 1'), document.fonts.load('16px LBDisp', 'PLAY 1')]).then(() => { if (P.textReset) P.textReset(); }, () => { });   /* B-181 새 글꼴은 기다리지 않음(첫 화면이 늦어짐) — 오면 폭 재기를 다시 */
    try { if (P.modern) await Promise.race([Promise.all([document.fonts.load('600 12px LBSans', '가Aa1'), document.fonts.load('700 12px LBSans', '가Aa1')]), new Promise(r => setTimeout(r, 1500))]); else await Promise.all([document.fonts.load('16px NeoDGM', '가Aa1'), document.fonts.load('12px Galmuri11', '가')]); } catch (e) { }   /* 2026-12-26 새 글꼴을 쓸 때는 안 쓰는 옛 글꼴(0.64MB)을 기다리지도 받지도 않음 */
    /* 2026-12-26 첫 로딩: 로비가 그리는 그림(LOB, 0.4MB)만 먼저 받고 로비를 연 뒤, 나머지(전장 · 주사위 · 이펙트 12MB)는 뒤에서 몇 장씩. 판을 시작하면(lqGo) 남은 것을 한꺼번에 = 예전과 같음. 시험 주소(?seed=)는 처음부터 한꺼번에 */
    for (const n of LOBS) P.img(n); const LP = k => LQ.push(k);
    LP(BG.src); for (const n of ['daily', 'b_8', 'b_13', 'a_0', 'c_1', 't_2']) LP('img/md/' + n + '.png'); for (const n of ['ps_card', 'ps_well', 'ps_sign', 'lb4_ic_note_on', 'lb4_ic_note_off', 'lb4_ic_snd_on', 'lb4_ic_snd_off', 'ig5_tab', 'ig5_tab_on']) LP('img/ui/' + n + '.png'); for (const f of D.FAMS6) for (const n of ['seal', 'flag', 'mat']) LP('img/dk/' + n + '_' + f + '.png'); LP('img/dk/tool.png');   /* v8.09 도전 · 탐험 화면을 처음 열 때 비던 그림 */ for (const f in D.LINE) LP('@' + D.unitArt(f, 0, 1, 0).art);   /* 2026-12-24 e: the six old v8 sheets are no longer loaded; first-roll units instead */   /* PixelLab 캐릭터 줄 그림은 전부 미리 부르지 않음(150종 ≈ 30MB — 폰 첫 로딩) → drawV8 이 그 유닛을 처음 그릴 때 4동작을 한꺼번에 부름(2026-12-17 밤) */ if (UIG) { LP('img/ui/../g/hi_heart_l.png'); LP('img/ui/../g/hi_heart_r.png'); } if (UIG) for (const n of ['hp_bg', 'hp_g', 'hp_r', 'bb_A', 'bb_fill', 'bb_lag', 'bb_stud', 'bw_band2', 'bw_skull2', 'bw_glow_v', 'bw_glow_h']) LP('img/g/' + n + '.png'); if (window.FX6R) LP(window.FX6R.src); if (window.FX6D) LP(window.FX6D.src); if (window.FX6B) LP(window.FX6B.src); for (const k in (window.FXP || {})) LP(window.FXP[k].src); if (PRO) LP('img/fxp/halo.webp'); for (const k in (window.FX6P || {})) LP(window.FX6P[k].src); for (const St of D.STAGES) LP(St.bg); for (const n of UIPRE) LP('img/ui/' + n + '.png'); if (UIG) { for (const n of ['tray', 'die_L', 'die_C', 'die_R', 'arr_r', 'arr_l', 'arr_u', ...(DICEB ? ['db_die_L', 'db_die_C', 'db_die_R', ...D.FAMS6.map(f => 'db_em_' + f), ...D.FAMS6.map(f => 'db_em_' + f + '_lit')] : []), 'tab_units', 'tab_items', 'tab_cores', 'tab_battle', ...D.FAMS6.map(f => 'em_' + f), ...D.FAMS6.map(f => 'em_' + f + '_side'), ...BG.st, BG.boss, 'hud_bar', 'hud_edge', 'hud_plate', 'hud_pause', 'wave_strip', 'hi_gold', 'hi_heart', 'hi_unit', 'hi_skull', 'hi_swords']) LP('img/g/' + n + '.png'); for (const n of [...BG.st, BG.boss]) for (const sd of 'LR') LP('img/g/' + n.replace('ar_', 'side_') + '_' + sd + '.png'); for (const n of ['frame', 'confetti', 'jack']) LP('proto/img/fx_' + n + '.png'); }   /* B-204 새 화면 그림 */ for (const n of ICPRE) LP('*' + n);   /* 2026-12-10 그림 부품 · 아이콘을 켤 때 모두 미리 불러옴(늦게 오면 그 사이 옛 코드 모양이 보임) */ if (!(D.CHAR_V8 && window.PX8)) { for (const k in AN.chars) LP(AN.chars[k].idle.src); for (const k in DIR) if (DIR[k].e) LP(DIR[k].e.src); for (const k in NEW) LP(NEW[k].src); for (const k in SIDE) for (const a in SIDE[k]) LP(SIDE[k][a].src); }   /* 2026-12-24 e: 500 old unit sheets (22 MB) were loaded and never drawn */
    LQ.sort((a, b) => lqR(a) - lqR(b)); if (/[?&]seed=/.test(location.search)) lqGo();
    if (window.SND5) SETUI.bind({ P, S, META, save, overlay, winF, pip, icAt, snd, H: () => H, wipe: () => { wiped = 1; } }); SETUI.snd(); if (q.get('start')) startRun();
    if (CXU) CXU.bind({ backB, snd, icAt, fxSheet, drawUnit: drawUnitArt, mapOf: (si, d) => TRU && TRU.map(si, d), grIm, P, S, D, steel, strip, headG, rowT, fitT, wrapL, rowBox, pip, PIP, pic, monFit: drawMonFit, save, META: () => META, G: () => G, H: () => H });
    { const o9 = { P, S, D, flo, pos, mpos, unpos, uPos, sfx, snd, hpG, hitStop, toast, tab: k => setTab(k), save, META: () => META, G: () => G, FY: () => FY, later: (d, fn) => { (S.dly || (S.dly = [])).push({ at: S.t + d, fn }); } }; if (PLU) PLU.bind(o9); if (TRU) TRU.bind(o9); }
    if (AIDU) AIDU.bind({ P, S, hint: fightHint, D, sfx, snd, pos, uPos, artOf, draw: drawUnitArt, meta: () => META, G: () => G, FY: () => FY, BOT: () => BOT, pressed: pressedOn, sheet: fxSheet, later: (d, fn) => { (S.dly || (S.dly = [])).push({ at: S.t + d, fn }); } }); if (PARU) PARU.bind({ P, S, hint: fightHint, sfx, snd, mpos, meta: () => META, G: () => G, FY: () => FY, BOT: () => BOT, later: (d, fn) => { (S.dly || (S.dly = [])).push({ at: S.t + d, fn }); } }); if (MSK) MSK.bind({ P, S, D, sfx, fx, snd, pos, mpos, uPos, G: () => G, FY: () => FY, later: (d, fn) => { (S.dly || (S.dly = [])).push({ at: S.t + d, fn }); } });
    if (TU) TU.bind({ backB, P, S, CGS, D, meta: () => META, H: () => H, save, snd, noTap, toast, pic, fitT, wrapL, steel, strip, sign, signT, pip, PIP, SFX, can: treeCan, cond: treeCond, gate: treeGate, dev: !!q.get('dev') });
    if (RLU) RLU.bind({ P, S, D, steel, sign, signT, snd, fxSheet, drawUnit: drawUnitArt, H: () => H });
    if (EXU) setTimeout(() => LQ.unshift(EXU.roadSrc()), 0); if (EXU) { EXU.bind({ backB, P, S, META, D, save, steel, strip, sign, signT, winF, pip, fitT, icAt, snd, fxSheet, progOf, drawUnit: drawUnitArt, H: () => H }); EXU.boot(); }
    if (MU) MU.bind({ backB, P, S, C, META, save, steel, strip, sign, signT, pip, fitT, wrapL, midText, pxText, icAt, pressPop, lhit, lbNo, overlay, snd, stageOpen, drawMon: drawMonFit, H: () => H, G: () => G, FY: () => FY, enter: enterRun, resume: resumeRun, leave: () => { G = null; S.modal = null; S.screen = 'mode'; } });
    if (TUTO) TUTO.bind({ P, S, META, save, snd, uPos, pos, unitAt, treeCan, cv: () => cv, H: () => H, FY: () => FY, BOT: () => BOT, G: () => G, busy: () => diceShow() || !!(S.dAnim && S.dAnim.kind === 'nudge4' && S.dAnim.hitT == null) || !!(G && G.pending.length), diceR: () => ({ x: 42, y: BOT + 22, w: W - 84, h: 58 }), load: s2 => { try { return Game.load(s2, META.nodes); } catch (e) { return null; } }, fresh: () => new Game({ meta: META.nodes, stage: 0, diff: 0, reach: reachOf(0, 0) }), shopR: () => { const Q = G && G.shop, i = Q ? Q.items.findIndex((k, n) => !Q.sold[n] && D.ITEM[k].p <= G.ess && !D.ITEM[k].pl) : -1, j = i >= 0 ? i : Q ? Q.items.findIndex((k, n) => !Q.sold[n] && D.ITEM[k].p <= G.ess) : -1; if (j < 0) return null; const L = P.hits.filter(h => h.label === String(D.ITEM[Q.items[j]].p) && h.x > W - 80).sort((a, b) => a.y - b.y), same = Q.items.map((k, n) => n).filter(n => !Q.sold[n] && D.ITEM[Q.items[n]].p === D.ITEM[Q.items[j]].p).indexOf(j); const h = L[same]; return h && { x: h.x, y: h.y, w: h.w, h: h.h }; } });
    window.S5 = S; window.UI5 = { LOBS, startRun, resumeRun, pos, mpos, ipPos, unpos, cellRect, uPos, at, hudShown, sysToast, get BOT() { return BOT; }, _draw: draw }; requestAnimationFrame(loop);
  });
})();
