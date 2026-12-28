/* 2026-12-28 밤 첫 접속 튜토리얼(오너): 로비 PLAY → 웨이브 1~3에서 굴림 · 배치 · 전투 · 넛지 · 흡수 · 코어 · 전직 · 상점을 직접 해 보고 → 판이 끝난 뒤 로비에서 성장까지.
   규칙: ① 한 번 끝나면(META.tu) 다시 안 나옴 · 설정의 전체 초기화 = lb5_ 저장이 지워져 다시 나옴 ② 굴림 결과는 미리 정해 둠(꼭 성공) ③ 강제 단계는 밝은 곳만 눌림 · 고르는 창(코어 · 전직)은 자유
        ④ 앱을 끄면 그 단계 시작 때의 판(lb5_tut)에서 이어짐 ⑤ 5초 넘게 막혀 있으면 [건너뛰기]가 나옴(갇히지 않게)
   그리기 = 맨 위 전용 캔버스(#tu): 어두운 막(TD) − 밝은 구멍(img/tut/hole) + 빛 테(img/tut/ring = 선택 테 ps_sel 그림에서 구움) + 장갑 손(img/tut/hand) + 쇠 판 안내 글. 코드는 자리 · 크기 · 투명도만.
   시험 tools/shot_tuto5.py · 끄기 ?tuto=0 · 시험 주소(?seed=)에서는 ?tuto=1 일 때만 켜짐 */
(function () {
  const X = {}, T = window.TUT = {}, W = 270, TD = 0.62, KEY = 'lb5_tut', qs = location.search;
  const ON = /[?&]tuto=1/.test(qs) || !/[?&](tuto=0|seed=|start=)/.test(qs), cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3);
  let cv = null, c = null, k = 2, on = false, st = null, t0 = 0, cur = null, a = 0, rects = [], blocked = 0, blockT = 0, skipOn = false, force = null, tgt = null, hand = 0, gone = 0, wasOn = false, shakeT = -9, card = null, cardHit = [], textBox = null;
  const M = () => X.META, S = () => X.S, G = () => X.G(), D = () => window.D5;
  const hit = f => { const P = X.P; let b = null; for (const h of P.hits) if (h.label && (typeof f === 'function' ? f(h) : h.label === f) && (!b || h.z >= b.z)) b = h; return b && { x: b.x, y: b.y, w: b.w, h: b.h }; };
  const unitR = u => { if (!u) return null; const p = X.uPos(u); return { x: p.x - 19, y: p.y - 37, w: 38, h: 44, u: u.id }; };
  const byFam = f => G().units.filter(u => u.fam === f), first = f => byFam(f)[0], U = id => G().unit(id);
  const calm = () => { const s = S(); return s.screen === 'run' && !s.modal && !X.busy() && !s.sumq.length && !(s.lands || []).some(t => t > s.t - 0.25) && !s.drag && !(s.ab) && !(s.holdW && s.holdW.g === G() && s.t < s.holdW.until + 0.25) && !(s.wipe) && s.t > (s.proT || 0); };
  const prep = w => () => G() && G().phase === 'prep' && G().wave === w && calm();
  const roll = (faces, pre) => ({ k: 'tap', f: () => hit('굴리기'), do: () => { force = { r: faces }; }, pre, end: g => g.stat.scr > (st.n0 || 0), in: g => { st.n0 = g.stat.scr; } });
  const field = () => ({ x: 34, y: X.FY() + 92, w: W - 68, h: X.BOT() - X.FY() - 96 });
  /* k = tap(밝은 곳만 눌림) · next(아무 데나 누르면 다음) · drag(전장에서 끌기) · free(고르는 창, 막지 않음) · card(가운데 안내 판) / f = 밝힐 곳 / end = 끝난 조건 */
  const L = [
    { id: 'hello', k: 'card', when: () => S().screen === 'lobby', ti: 'LOTTO BOUND', tx: ['주사위를 굴려 유닛을 부르고', '몰려오는 몬스터를 막아 보세요'], b: ['시작하기', '건너뛰기'] },
    { id: 'play', k: 'tap', when: () => S().screen === 'lobby', f: () => hit('출전'), tx: ['{PLAY}를 눌러 첫 전투로 가요'], end: () => S().screen === 'run' && G() },
    { id: 'r1', w: 1, ...roll(['frost', 'frost', 'mech']), also: () => X.diceR(), tx: ['{금화}를 내고 주사위를 굴려요'] },
    { id: 'u1', w: 1, k: 'next', f: () => unitR(first('frost')), tx: ['같은 그림 {2개}면 소환!', '서리 유닛이 왔어요'] },
    { id: 'r2', w: 1, ...roll(['knight', 'fire', 'knight']), also: () => X.diceR(), tx: ['금화가 남았어요', '한 번 더 굴려 볼까요?'] },
    { id: 'mv', w: 1, k: 'drag', in: () => { const u = first('knight'); st.id = u && u.id; st.a = u && u.pos.a; st.l = u && u.pos.l; }, f: field, from: () => unitR(U(st.id)), to: () => { const u = U(st.id), q = X.pos(D().PLACE_MAX - 12, u && u.pos.l > 0.2 ? -0.1 : 0.3); return { x: q.x, y: q.y - 6 }; }, can: id => id === st.id, end: () => { const u = U(st.id); return !u || u.pos.a !== st.a || u.pos.l !== st.l; }, tx: ['{기사}를 끌어 앞줄에 세워요', '앞에서 몬스터를 막아 줘요'] },
    { id: 'b1', w: 1, k: 'tap', f: () => hit('탭 battle'), tx: ['준비 끝! {전투}를 눌러요', '유닛은 알아서 싸워요'], end: g => g.phase === 'battle' || g.wave > 1 },
    { id: 'rw', k: 'free', mk: 'r3', when: () => G() && G().wave === 2 && S().modal && S().modal.type === 'reward' && S().t - S().modal.t0 > 1.2, y: 'low', tx: ['막아내면 {금화}와 {정수}를 받아요'], end: g => g.wave >= 2 && !(S().modal && S().modal.type === 'reward') && !(S().holdW && S().t < S().holdW.until + 0.2) },
    { id: 'r3', w: 2, ...roll(['frost', 'fire', 'mech']), also: () => X.diceR(), tx: ['받은 금화로 다시 굴려요'] },
    { id: 'np', w: 2, k: 'next', in: g => { const n0 = g.np || 0; g.np = g.npNeed(); if (g.np > n0) S().npPop = { t0: S().t + 0.15, i: g.np - 1, n0 }; }, f: () => hit('넛지'), also: () => X.diceR(), tx: ['꽝이어도 괜찮아요', '꽝마다 {넛지}가 차올라요', '이번엔 가득 채워 드릴게요'] },
    { id: 'ng', w: 2, k: 'tap', f: () => hit('넛지'), also: () => X.diceR(), do: () => { force = { n: 'frost' }; }, tx: ['가득 차면 {주사위 하나를 더!}', '넛지를 눌러요'], end: g => byFam('frost').length > 1 || (g.roll && g.roll.nd) },
    { id: 'ab', w: 2, k: 'tap', skip: () => byFam('frost').length < 2 || S().absorb, f: () => hit('흡수'), tx: ['같은 유닛이 둘이네요', '{흡수}를 켜서 하나로 합쳐요'], end: () => !!S().absorb },
    { id: 'am', w: 2, k: 'drag', skip: () => byFam('frost').length < 2, in: () => { S().absorb = S().absorb || { src: null }; }, f: field, from: () => unitR(byFam('frost')[1]), to: () => { const p = X.uPos(first('frost')); return { x: p.x, y: p.y - 14 }; }, can: id => (U(id) || {}).fam === 'frost', drop: (x, y, id) => { const o = byFam('frost').find(u => u.id !== id), p = o && X.uPos(o); return p && Math.hypot(x - p.x, y - (p.y - 14)) < 30 ? null : 1; }, tx: ['서리를 다른 서리에 {겹쳐요}'], end: () => byFam('frost').length < 2 || (S().modal && S().modal.type === 'absorb') },
    { id: 'aok', k: 'tap', when: () => S().modal && S().modal.type === 'absorb', skip: () => byFam('frost').length < 2 && !(S().modal), f: () => hit('받기'), y: 'high', tx: ['{받기}를 누르면', '레벨과 흔적이 옮겨 가요'], end: () => !(S().modal && S().modal.type === 'absorb') && byFam('frost').length < 2 },
    { id: 'r4', w: 2, ...roll(['fire', 'fire', 'storm']), in: g => { st.n0 = g.stat.scr; S().absorb = null; g.gold = Math.max(g.gold, g.rollCost()); }, also: () => X.diceR(), tx: ['합치면 더 강해져요!', '유닛을 하나 더 모아요'] },
    { id: 'b2', w: 2, k: 'tap', f: () => hit('탭 battle'), tx: ['두 번째 {전투}예요'], end: g => g.phase === 'battle' || g.wave > 2 },
    { id: 'sh', w: 3, k: 'tap', skip: () => S().tab === 'shop' || G().items.length > 0, in: g => { const Q = g.shop; if (!Q) g.rollShop(); g.ess = Math.max(g.ess, Math.min(...g.shop.items.map(q => D().ITEM[q].p))); }, f: () => hit('탭 items'), tx: ['모은 {정수}로 아이템을 사요'], end: () => S().tab === 'shop' },
    { id: 'buy', k: 'tap', mk: 'sh', when: () => S().tab === 'shop' && S().t - S().tabT > 0.3, skip: g => g.items.length > 0, in: g => { st.n0 = g.items.length; g.ess = Math.max(g.ess, 2); }, f: () => X.shopR(), y: 'mid', tx: ['{정수}로 하나 사 볼까요?', '아이템은 전투에서 저절로 써요'], end: g => g.items.length > st.n0 || g.items.length > 0 },
    { id: 'bk', k: 'tap', mk: 'bk', when: () => S().tab === 'shop', skip: () => S().tab !== 'shop', f: () => hit('소환 판으로') || hit('복권 판으로'), y: 'high', tx: ['다시 {주사위}로 돌아가요'], end: () => S().tab !== 'shop' },
    { id: 'r5', w: 3, ...roll(['frost', 'frost', 'frost']), also: () => X.diceR(), tx: ['{다섯 번째} 굴림이에요', '주사위를 바꿀 코어가 열려요'] },
    { id: 'co', k: 'free', when: () => S().modal && S().modal.type === 'core' && S().t - S().modalT > 0.9, y: 'low', tx: ['{코어}는 이번 판 주사위를 바꿔요', '마음에 드는 걸 골라요'], end: g => !!g.cores.length },
    { id: 'a3', w: 3, k: 'tap', skip: () => byFam('frost').length < 2 || S().absorb, in: () => { for (const u of byFam('frost').slice(1)) u.lv = Math.max(u.lv, 2); }, f: () => hit('흡수'), tx: ['잭팟! 서리가 둘 더 왔어요', '{흡수}를 켜서 Lv 5를 만들어요'], end: () => !!S().absorb },
    { id: 'am3', w: 3, k: 'drag', skip: () => byFam('frost').length < 2, in: () => { S().absorb = S().absorb || { src: null }; for (const u of byFam('frost').slice(1)) u.lv = Math.max(u.lv, 2); }, f: field, from: () => unitR(byFam('frost')[1]), to: () => { const p = X.uPos(first('frost')); return { x: p.x, y: p.y - 14 }; }, can: id => (U(id) || {}).fam === 'frost' && id !== first('frost').id, drop: (x, y, id) => { const p = X.uPos(first('frost')); return Math.hypot(x - p.x, y - (p.y - 14)) < 30 ? null : 1; }, tx: ['나머지 서리도 모두 {겹쳐요}'], busyOk: 1, end: g => byFam('frost').length < 2 || g.pending.some(p => p.type === 'promo') || first('frost').star > 1 },
    { id: 'pr', k: 'free', when: () => S().modal && S().modal.type === 'promo' && S().t - S().modalT > 0.5 && !S().modal.go, y: 'low', tx: ['Lv 5 {전직}!', '둘 중 하나를 골라요'], skip: g => !g.pending.some(p => p.type === 'promo') && g.units.some(u => u.star > 1), end: g => g.units.some(u => u.star > 1) },
    { id: 'b3', w: 3, k: 'tap', f: () => hit('탭 battle'), tx: ['이제 {전투}로!'], end: g => g.phase === 'battle' || g.wave > 3 },
    { id: 'bye', k: 'card', mk: 'bye', when: () => G() && G().phase === 'prep' && G().wave === 4 && calm(), ti: '준비 완료', tx: ['5웨이브마다 강한 적이 와요', '그땐 하나라도 놓치면 끝!', '이제 직접 막아 보세요'], b: ['좋아요'] },
  ];
  /* 로비 성장(두 번째 토막): 첫 판을 마치고 돌아와 기원석으로 살 수 있는 칸이 있을 때 */
  const N1 = () => D().TREE.filter(n => X.treeCan(n) && n.c <= M().orig).sort((p, q) => p.c - q.c)[0];
  const L2 = [
    { id: 'g1', k: 'tap', when: () => S().screen === 'lobby' && !S().setW && !S().lobConf, f: () => hit('성장 트리'), tx: ['{기원석}이 모였어요!', '성장에서 계속 강해져요'], end: () => S().screen === 'tree' },
    { id: 'g2', k: 'tap', when: () => S().screen === 'tree', in: () => { const n = N1(); st.id = n && n.id; st.o = M().orig; }, skip: () => !N1(), f: () => hit('node:' + st.id), tx: ['빛나는 칸을 눌러요'], end: () => S().treeSel === st.id },
    { id: 'g3', k: 'tap', when: () => S().screen === 'tree', in: () => { st.o = M().orig; }, skip: () => !buyR(), f: () => buyR(), y: 'pan', tx: ['{성장}! 다음 판부터 계속 적용돼요'], end: () => M().orig < st.o },
  ];
  const buyR = () => hit(h => (h.label === '열기' || h.label === '단련') && h.w > 200);
  const list = () => (M().tu && M().tu.d ? L2 : L), save = () => X.save();
  T.want = () => on || !!(M().tu && M().tu.d === 1 && N1());   /* 로비 안내가 곧 나옴 → 유물판 · 도장 창은 그 뒤에(겹치면 안내가 가리킨 곳이 가려져 5초 막힘, 2026-12-29) */
  T.on = () => on; T.id = () => on && cur ? cur.id : null; T.steps = L; T.steps2 = L2;
  /* 필요한가: 새 계정(기록이 하나도 없음) */
  const fresh = () => { const m = M(); return !m.tu && !m.tut && !Object.keys(m.prog || {}).length && !Object.keys(m.won || {}).length && !Object.keys(m.nodes || {}).length; };
  T.bind = o => { Object.assign(X, o); if (!ON) return; cv = document.getElementById('tu'); if (!cv) return; c = cv.getContext('2d'); for (const n of ['hand', 'ring', 'hole']) X.P.img('img/tut/' + n + '.png');
    const m = M(); if (fresh()) { m.tu = { i: 0, d: 0, g: 0 }; try { localStorage.removeItem(KEY); } catch (e) { } } if (!m.tu) { m.tu = { i: 0, d: 2, g: 2 }; save(); }
    if (m.tu.d === 0) { on = true; go(m.tu.i || 0, 1); try { localStorage.removeItem('lb5_run'); } catch (e) { } if (m.tu.i > 1) { cur = L[1]; t0 = X.S.t; } }
    const R = window.DiceRule, r4 = R.roll4, n4 = R.nudge4;   /* 정해 둔 결과: 튜토리얼 단계가 걸어 둔 다음 한 번만 */
    R.roll4 = function (...q) { const F = on && force && force.r; force = null; if (!F) return r4.apply(this, q); const ct = {}; F.forEach(f => { ct[f] = (ct[f] || 0) + 1; }); const f0 = Object.keys(ct).sort((x, y) => ct[y] - ct[x])[0], n = ct[f0], P4 = q[1] || {}; return { front: [0, 1, 2].map(i => Math.max(0, q[0][i].indexOf(F[i]))), fr: F.slice(), kind: n >= 3 ? 'triple' : n === 2 ? 'pair' : 'none', fam: n >= 2 ? f0 : null, n, units: n >= 3 ? P4.TRIPLE : n === 2 ? P4.PAIR : 0, pos: n === 2 ? F.map((f, i) => f === f0 ? i : -1).filter(i => i >= 0) : null, p: {} }; };
    R.nudge4 = function (...q) { const f = on && force && force.n; force = null; const r = n4.apply(this, q); if (!f || !r || !q[0].includes(f)) return r; const n = q[0].filter(x => x === f).length + 1, P4 = q[2] || {}; return Object.assign(r, { j: Math.max(0, q[1].indexOf(f)), face: f, hit: true, add: n >= 3 ? P4.TRIPLE - P4.PAIR : P4.PAIR, fam: f, kind: n >= 3 ? 'triple' : 'pair', n }); };
  };
  function go(i, quiet) { const A = list(); st = {}; blocked = 0; skipOn = false; force = null; textBox = null; card = null; if (!A[i]) { finish(); return; } cur = A[i]; t0 = 1e9; const m = M().tu; if (m.d === 0) m.i = i; else m.gi = i; if (!quiet) save(); }
  function finish(skip) { const m = M().tu; force = null; if (m.d === 0) { m.d = 1; m.i = 0; M().tut = 1; if (!skip) M().teach = Object.assign({ roll: 0 }, M().teach, { nudge: 2, shop: 2 }); try { localStorage.removeItem(KEY); } catch (e) { } } else { m.d = 2; m.g = 1; } if (skip === 2) m.d = 2; on = false; cur = null; save(); S().dirty = true; }
  T.skip = () => { finish(2); };
  /* PLAY: 튜토리얼이 끝나지 않았으면 저장해 둔 단계의 판으로 */
  T.start = () => { if (!on || M().tu.d !== 0) return null; let o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } if (o && o.run) { M().tu.i = o.i; const g = X.load(o.run); if (g) { go(o.i, 1); return g; } } go(2, 1); return X.fresh(); };
  T.opened = g => { if (on && g && M().tu.d === 0) g.rollGrade = () => 0; };   /* 튜토리얼 동안 소환 등급은 일반 */
  function mark() { const g = G(); if (M().tu.d !== 0 || !g || g.phase !== 'prep' || g.pending.length) return; try { const s = g.save(); if (s) localStorage.setItem(KEY, JSON.stringify({ i: cur.mk ? L.findIndex(q => q.id === cur.mk) : L.indexOf(cur), run: s })); } catch (e) { } }
  T.tick = () => {
    if (!cv) return; const m = M().tu; if (!on) { if (m && m.d === 1 && S().screen === 'lobby' && !S().setW && !S().lobConf && !S().off && N1() && !(X.news && X.news())) { on = true; go(0); } else { if (wasOn || a > 0) draw(); return; } }
    const s = S(), g = G(), A = list();
    if (m.d === 0 && g && s.screen === 'run' && (g.mode || g.phase === 'over' || (g.phase === 'win'))) { on = false; draw(); return; }   /* 튜토리얼 판이 끝나 버림(거의 없음) = 다음 PLAY에서 이어서 */
    if (m.d === 0 && s.screen === 'lobby' && !g && cur && L.indexOf(cur) > 1) { cur = L[1]; t0 = 1e9; st = {}; }   /* 나갔다 옴 */
    if (m.d === 1 && cur && s.screen !== 'lobby' && s.screen !== 'tree') { on = false; draw(); return; }
    for (let q = 0; q < 6 && on && cur; q++) {
      const live = t0 < 1e8;
      if (!live) { if (cur.w && g && (g.wave > cur.w || (g.wave === cur.w && g.phase === 'battle')) && cur.k !== 'card') { go(A.indexOf(cur) + 1); continue; }
        const rdy = cur.when ? cur.when() : cur.busyOk ? g && g.phase === 'prep' && g.wave === cur.w && !s.modal && !X.busy() && !s.sumq.length : cur.w ? prep(cur.w)() : false;
        if (!rdy) { if (cur.skip && g && !X.busy() && !s.sumq.length && cur.skip(g) && calm()) { go(A.indexOf(cur) + 1); continue; } break; } if (cur.skip && cur.skip(g)) { go(A.indexOf(cur) + 1); continue; }
        if (cur.w || cur.mk) mark(); if (cur.in) cur.in(g); t0 = s.t; if (window.SND5) SND5.play(cur.k === 'card' ? 'open' : 'tut'); break; }
      if (cur.end && cur.end(g)) { const last = cur; go(A.indexOf(cur) + 1); if (last.id === 'play') go(Math.max(2, m.i), 1); continue; }
      break;
    }
    draw();
  };
  const inR = (r, x, y, p) => r && x >= r.x - (p || 0) && x <= r.x + r.w + (p || 0) && y >= r.y - (p || 0) && y <= r.y + r.h + (p || 0);
  /* 누르기: 막아야 하면 true. x · y = 게임 좌표 */
  T.down = (x, y) => {
    if (!on || !cur) return false; const s = S(), g = G(), live = t0 < 1e8, age = live ? s.t - t0 : 0;
    if (skipOn && inR(T.skR, x, y, 4)) { T.skip(); X.snd('card'); return true; }
    if (card) { for (const h of cardHit) if (inR(h, x, y, 2) && age > 0.35) { X.snd('card'); h.p = s.t; h.fn(); } return true; }
    if (!live) { if (s.screen !== 'run' || (g && g.phase === 'battle') || s.modal) return false; return true; }   /* 단계 사이 짧은 틈 = 잠깐 막음 */
    if (cur.k === 'free') return false; if (cur.k === 'next') { if (age > 0.45) { X.snd('card'); go(list().indexOf(cur) + 1); } return true; }
    if (cur.k === 'drag') { const id = X.unitAt(x, y); if (id && cur.can(id)) return false; return no(); }
    const r = tgt && tgt[0]; if (inR(r, x, y, 3)) { if (cur.do) cur.do(); return false; } return no();
  };
  T.up = (x, y) => { if (!on || !cur || cur.k !== 'drag' || t0 > 1e8 || !cur.drop) return false; const d = S().drag; if (!d || !d.moved) return !!d && (S().drag = null, true); if (cur.drop(x, y, d.id)) { S().drag = null; S().ab = null; no(); return true; } return false; };   /* 겹치지 않은 곳에 놓으면 제자리 */
  function no() { blocked++; shakeT = S().t; X.snd('deny'); if (blocked >= 6 || S().t - t0 > 25) skipOn = true; return true; }
  /* ── 그리기 */
  function size() { const b = X.cv().getBoundingClientRect(), r = Math.min(3, Math.max(2, b.width * (window.devicePixelRatio || 1) / W)), w = Math.round(W * r), h = Math.round(X.H() * r); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } k = w / W; const ey = Math.max(0, b.top); if (cv._l !== b.left || cv._t !== b.top || cv._w !== b.width) { cv._l = b.left; cv._t = b.top; cv._w = b.width; cv.style.left = b.left + 'px'; cv.style.top = b.top + 'px'; cv.style.width = b.width + 'px'; cv.style.height = b.height + 'px'; } }
  const nine = (im, e, x, y, w, h, d) => { if (!im) return; const iw = im.naturalWidth, ih = im.naturalHeight, sx = [0, e, iw - e, iw], sy = [0, e, ih - e, ih], dx = [x, x + d, x + w - d, x + w], dy = [y, y + d, y + h - d, y + h]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) c.drawImage(im, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]); };
  const ui = (n, x, y, w, h) => { const P = X.P, sk = P.SKIN[n], nm = sk && P.UI[sk] ? sk : n, im = P.img('img/ui/' + nm + '.png'), u = P.UI[nm] || { c: 12 }; nine(im, u.c, x, y, w, h, Math.min(u.c / 2, w / 2, h / 2)); };
  const font = (z, b) => { c.font = (b || 600) + ' ' + z + 'px LBSans, sans-serif'; }, plain = s => s.replace(/[{}]/g, '');
  function line(s, cx, y, z, col) { font(z); const w = c.measureText(plain(s)).width; let x = cx - w / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; for (const [i, q] of s.split(/[{}]/).entries()) { if (!q) continue; c.fillStyle = i % 2 ? '#ffe08a' : col || '#f4f0fa'; c.fillText(q, x, y); x += c.measureText(q).width; } return w; }
  function draw() {
    const s = S(), show = on && cur && t0 < 1e8, age = show ? s.t - t0 : 0; if (!show && a <= 0.01) { if (wasOn) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); cv.style.display = 'none'; wasOn = false; } card = null; return; }
    if (!wasOn) { cv.style.display = 'block'; wasOn = true; } size(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingEnabled = true; const P = X.P, H = X.H();
    const dim = show && cur.k !== 'free' && !(s.drag && s.drag.moved); a += ((dim ? 1 : 0) - a) * 0.2; if (!dim && a < 0.02) a = 0;
    if (show && cur.k !== 'free' && cur.k !== 'card') { tgt = [cur.f(), cur.also && cur.also()].filter(Boolean); if (!cur.f()) tgt = []; if (!tgt.length && age > 5) skipOn = true; } else if (show) tgt = null;
    if (a > 0) { c.globalAlpha = 1; c.fillStyle = 'rgba(10,6,16,' + (TD * a).toFixed(3) + ')'; c.fillRect(0, 0, W, H); if (tgt) { const g = c.globalCompositeOperation; c.globalCompositeOperation = 'destination-out'; const o = 1 + 0.35 * (1 - eo(age / 0.28)); for (const r of tgt) { const p = 7 * o; nine(P.img('img/tut/hole.png'), 18, r.x - p, r.y - p, r.w + p * 2, r.h + p * 2, 13); } c.globalCompositeOperation = g; } }
    textBox = null; card = null; if (!show) return; const e = eo(age / 0.22), pop = 1 + 0.06 * Math.sin(cl(age / 0.22) * Math.PI);
    if (cur.k === 'card') { card = cur; drawCard(age); return; }
    const sh = s.t - shakeT < 0.35 ? Math.sin((s.t - shakeT) * 48) * 3 * (1 - (s.t - shakeT) / 0.35) : 0, main = tgt && tgt[0], drag = cur.k === 'drag';
    if (main && !drag) { const b = 1.5 + 1.5 * Math.sin(s.t * 5), q = 8 + b; c.globalAlpha = e * (0.82 + 0.18 * Math.sin(s.t * 5)); nine(P.img('img/tut/ring.png'), 28, main.x - q - 6 + sh, main.y - q - 6, main.w + (q + 6) * 2, main.h + (q + 6) * 2, 18); c.globalAlpha = 1; }
    /* 안내 글: 밝은 곳을 가리지 않는 쪽(위 먼저, 자리가 없으면 아래) · 화면 안 */
    const Tx = cur.tx, z = 12.5, lh = 16.5, nx = cur.k === 'next'; font(z); const w = Math.min(W - 16, Math.max(...Tx.map(q => c.measureText(plain(q)).width)) + 30), h = Tx.length * lh + 13 + (nx ? 13 : 0); let y, cx = W / 2;
    const all = tgt && tgt.length ? tgt : null, top = all && Math.min(...all.map(r => r.y)), bot = all && Math.max(...all.map(r => r.y + r.h));
    if (cur.y === 'low') y = H - h - 14; else if (cur.y === 'high') y = X.FY() + 16; else if (cur.y === 'pan' && all) y = top - 118 - h; /* 아래 설명 판 위 */ else if (cur.y === 'mid') y = Math.max(X.FY() + 16, H * 0.5 - h - 18); else if (drag) y = X.FY() + 34; else if (all && top - h - 20 > X.FY() + 4) y = top - h - 20 - (all[0].y > H - 46 ? 26 : 0); else if (all) y = Math.min(H - h - 6, bot + 34); else y = H * 0.3;
    if (all && !drag && all[0].w < 90) cx = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, all[0].x + all[0].w / 2));
    const by = y + (1 - e) * 6; c.save(); c.globalAlpha = e; c.translate(cx, by + h / 2); c.scale(pop, pop); c.translate(-cx, -by - h / 2); ui('ig5_slotbox', cx - w / 2, by, w, h); Tx.forEach((q, i) => line(q, cx, by + 7 + lh * (i + 0.5), z)); if (nx) { c.globalAlpha = e * (0.55 + 0.45 * Math.sin(s.t * 4)); line('화면을 눌러 계속', cx, by + h - 11, 10, '#bfb3d6'); } c.restore(); textBox = { x: cx - w / 2, y, w, h };
    /* 손: 누르기 = 콕콕 · 끌기 = 잡고 끌어다 놓기 */
    const hi = P.img('img/tut/hand.png'); if (hi && !nx && !(s.drag && s.drag.moved) && age > 0.2 && cur.k !== 'free') { let hx, hy, pr = 0, al = cl((age - 0.2) / 0.2); if (drag) { const f = cur.from(), to = cur.to(), q = ((s.t - t0) % 1.9) / 1.9; if (f && to) { const m2 = eo((q - 0.22) / 0.42), fx = f.x + f.w / 2, fy = f.y + f.h * 0.55; hx = fx + (to.x - fx) * m2; hy = fy + (to.y - fy) * m2; pr = q > 0.12 && q < 0.72 ? 1 : 0; al *= q < 0.1 ? q / 0.1 : q > 0.86 ? (1 - q) / 0.14 : 1; c.globalAlpha = al * 0.9; } } else if (main) { hx = main.x + main.w * (main.w > 90 ? 0.68 : 0.62); hy = main.y + main.h * (main.y > H - 46 ? 0.1 : 0.62); pr = Math.max(0, Math.sin(s.t * 5)); }
      if (hx != null) { const hw = 34 * (1 - 0.1 * pr), hh = hw * hi.naturalHeight / hi.naturalWidth, dn = !drag && main.y > H - 46, fl = dn ? hx > 60 : hx > W - 40; c.save(); c.globalAlpha = al; c.translate(hx + (fl ? -1 : 1) * 5 * (1 - pr), hy + (dn ? -5 : 5) * (1 - pr)); if (dn) c.rotate(Math.PI); if (fl !== dn) c.scale(-1, 1); c.drawImage(hi, -hw * 0.08, -hh * 0.05, hw, hh); c.restore(); } }
    if (skipOn) { const sw = 74, sx = W - sw - 6, sy = X.FY() + 6; T.skR = { x: sx, y: sy, w: sw, h: 22 }; c.globalAlpha = 1; ui('m_gray', sx, sy, sw, 22); line('건너뛰기', sx + sw / 2, sy + 11, 11); }
  }
  function drawCard(age) {
    const s = S(), H = X.H(), Q = cur, e = eo(age / 0.24), n = Q.tx.length, w = 222, h = 34 + n * 18 + 46, x = (W - w) / 2, y = Math.round(H * (s.screen === 'lobby' ? 0.45 : 0.4) - h / 2); cardHit = []; c.save(); c.globalAlpha = e; c.translate(W / 2, y + h / 2); c.scale(0.94 + 0.06 * e, 0.94 + 0.06 * e); c.translate(-W / 2, -y - h / 2);
    ui('ps_card', x, y + 9, w, h - 9); { font(13, 700); const tw = Math.max(120, c.measureText(Q.ti).width + 56); ui('ps_sign', W / 2 - tw / 2, y - 1, tw, 20); line(Q.ti, W / 2, y + 9, 13); }
    Q.tx.forEach((q, i) => line(q, W / 2, y + 40 + i * 18, 12.5)); const bw = Q.b.length > 1 ? 92 : 120, tot = Q.b.length * bw + (Q.b.length - 1) * 10;
    Q.b.forEach((t, i) => { const bx = W / 2 - tot / 2 + i * (bw + 10), by = y + h - 36; ui(i ? 'm_gray' : 'm_green', bx, by, bw, 25); line(t, bx + bw / 2, by + 12.5, 12.5); cardHit.push({ x: bx, y: by, w: bw, h: 25, fn: () => { if (i) T.skip(); else go(list().indexOf(Q) + 1); } }); }); c.restore();
    textBox = { x, y, w, h };
  }
  T.dbg = () => ({ id: T.id(), live: t0 < 1e8, tgt, textBox, skipOn, card: cardHit.map(h => ({ x: h.x, y: h.y, w: h.w, h: h.h })), d: M().tu });
})();
