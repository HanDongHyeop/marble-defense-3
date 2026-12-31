/* 2026-12-28 밤 유물 · 계열 주사위(오너 아이템 52 확정) — 규칙과 저장만. 화면 = js/relicu5.js · 설계 = autodev/유물설계_20261228b · c/설계표.md · 끄기 ?relics=0
   전용 유물 18종(계열마다 셋) → 셋을 모두 1 · 2 · 4개씩 모으면 그 계열 주사위 Lv1 · 2 · 3. 써서 없어지지 않음. 특별 유물 10종.
   계열 주사위 = 소환 횟수는 그대로(2개 일치 20% · 잭팟 2.3% · 넛지 70/35%), 소환되는 유닛 가운데 그 계열 몫만 늘어남 + 그 계열 능력치.
   공략 = 본편 아홉 곳마다 잘 듣는 계열 둘(피해 +15%, 수첩으로 20%까지).
   먼저 모으는 계열은 다음 단계에 모자란 것이 더 잘 나옴(miss, 이미 채운 것은 1) — 같은 것만 나오는 불운을 줄임. 재기 tools/relic_pace5.js
   판 규칙은 G.rl 하나에 담김(판 시작 때 정하고 저장에 남음 → 이어 하기도 그때 그대로). G.rl이 없는 판(옛 저장 · 봇) = 공략만 켜짐.
   저장 = META.rel { own: {id: 수}, off: {id: 1}, eq: 계열, fav: 먼저 모으는 계열, pl: [[스테이지, 난이도], …] 안 긁은 판, cur: 지금 긁는 판, flag: 깃발 계열, n: 긁은 수 } */
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game) return; const P = Game.prototype, WEB = typeof location !== 'undefined';
  const R = root.RELIC5 = { on: !(WEB && /[?&]relics=0/.test(location.search)) };
  /* ★값(오너가 체감 수치를 고르면 여기만 바꿈). 줄 = Lv 0 1 2 3 */
  const V = R.V = { need: [0, 1, 2, 4], fp: [0, 0.1967, 0.2417, 0.2917], per: [7, 10, 14, 19], show: [0, 3, 7.5, 12.5], atk: [0, 15, 25, 45], crit: [0, 0, 0, 10], as: [0, 0, 0, 0], hp: [0, 15, 25, 45], weak: 15, plateWave: 10, own3: 3, miss: 6, spec: 0.2, rare: 0.5,
    /* 계열마다 다른 값(없으면 위 줄). 기사 Lv3만 낮춤(오너 2026-12-30: 같은 +45% · 치명 +10%로 기사만 승률 +13.1%p → +9.1%p, 설정마다 4,032판) · Lv2는 조금만 낮춤(오너 2026-12-31: 승률 +7.4 → +4.8%p. 능력치만 내려서는 목표 +4~5에 못 닿아 기사 몫도 14 → 12명) */
    fam: { knight: { fp: [0, 0.1967, 0.2192, 0.2917], per: [7, 10, 12, 19], atk: [0, 15, 20, 30], hp: [0, 15, 20, 30], crit: [0, 0, 0, 5] } } };
  R.val = (k, f, l) => ((V.fam[f] || {})[k] || V[k])[l];   /* 계열 주사위 능력치는 모두 이 함수로 읽음(화면 글자도) */
  const F6 = D.FAMS6;
  R.SET = { fire: ['heart', 'fang', 'burner'], frost: ['horn', 'mirror', 'lantern'], storm: ['rod', 'jar', 'feather'], knight: ['shield', 'gauntlet', 'hilt'], sword: ['blade', 'pin', 'tsuba'], mech: ['gearheart', 'gauge', 'monocle'] };
  R.REL = {
    heart: ['굳은 심장', '틈으로 용암이 비치는 돌 심장'], fang: ['용의 송곳니', '아직 달아 있는 이빨 조각'], burner: ['불씨 향로', '꺼지지 않는 작은 화로'],
    horn: ['달 문장 투구', '초승달을 새긴 은빛 투구'], mirror: ['초승달 거울', '얼음물이 고인 둥근 거울'], lantern: ['밤의 등잔', '찬빛이 도는 등잔'],
    rod: ['갈라진 피뢰침', '끝에 보랏빛 수정이 박힌 막대'], jar: ['병 속의 번개', '뚜껑을 닫아 가둔 번개'], feather: ['천둥새 깃털', '가장자리로 전기가 흐르는 깃'],
    shield: ['금 간 사자 방패', '한쪽이 갈라진 붉은 사자'], gauntlet: ['맹세의 장갑', '꽉 쥔 쇠 장갑'], hilt: ['부러진 성검', '짧은 날만 남은 붉은 자루'],
    blade: ['부러진 칼끝', '분홍빛이 도는 칼 조각'], pin: ['매화 비녀', '검은 비녀에 매화 한 송이'], tsuba: ['붉은 술 날밑', '술이 달린 검은 칼 고리'],
    gearheart: ['톱니 심장', '초록 불이 켜진 톱니 뭉치'], gauge: ['멈춘 압력계', '바늘이 부러진 초록 계기판'], monocle: ['초록 외눈경', '톱니가 붙은 둥근 렌즈'] };
  /* 특별 유물: mx = 끝까지 모으는 수(1 또는 4 = 세 단계) · v = 단계 값 · sw = 켜고 끄는 것 · md = 모드가 열린 뒤에만 나옴 */
  R.SP = {
    whistle: { n: '첫 부름의 호각', mx: 1, sw: 1, d: '웨이브 첫 굴림이 맞으면 장착한 계열로 나와요' },
    coin: { n: '돌아오는 동전', mx: 1, d: '판마다 첫 꽝의 굴림 값을 돌려받아요' },
    signpost: { n: '길모퉁이 표지판', mx: 1, md: 1, d: '길목에 드문 넷째 길이 가끔 열려요' },
    brick: { n: '탑의 벽돌', mx: 1, md: 1, d: '시련의 탑에서 축복이 넷 나와요' },
    frame: { n: '기억의 액자', mx: 1, sw: 1, d: '지난 판의 으뜸 유닛이 로비에 서요' },
    tray: { n: '별무늬 굴림판', mx: 1, sw: 1, d: '주사위 판 바닥이 별밤이 돼요' },
    compass: { n: '탐험가의 나침반', mx: 4, v: [1, 2, 3], d: '탐험에서 받는 기원석 +{v}%' },
    banner: { n: '가문의 깃발', mx: 4, v: [4, 8, 12], d: '고른 계열의 탐험대 힘 +{v}%' },
    notebook: { n: '사냥꾼의 수첩', mx: 4, v: [16, 18, 20], d: '공략 계열이 주는 피해 +{v}%' },
    scale: { n: '욕심쟁이 저울', mx: 4, v: [5, 10, 15], d: '긁을 때 {v}%로 하나 더 나와요' } };
  R.SPK = Object.keys(R.SP); R.famOf = id => F6.find(f => R.SET[f].includes(id)) || null; R.nm = id => R.REL[id] ? R.REL[id][0] : R.SP[id].n;
  /* 공략 계열: 여섯 계열이 세 번씩, 난이도마다 한 번씩 */
  R.WEAK = [[['fire', 'sword'], ['frost', 'mech'], ['storm', 'knight']], [['storm', 'mech'], ['fire', 'knight'], ['frost', 'sword']], [['frost', 'knight'], ['storm', 'sword'], ['fire', 'mech']]];
  R.weakOf = (s, d) => (R.WEAK[s] || [])[d] || [];

  /* ── 가진 것 */
  R.acc = M => { const A = M.rel || (M.rel = {}); if (!A.own) A.own = {}; if (!A.off) A.off = {}; if (!A.pl) A.pl = []; return A; };
  R.n = (M, id) => R.acc(M).own[id] || 0;
  const stage = n => n >= V.need[3] ? 3 : n >= V.need[2] ? 2 : n >= V.need[1] ? 1 : 0;
  R.lv = (M, f) => R.SET[f] ? Math.min(...R.SET[f].map(id => stage(R.n(M, id)))) : 0;
  R.spLv = (M, id) => { const S = R.SP[id], n = R.n(M, id); return S.mx === 1 ? +(n > 0) : stage(n); };
  R.spV = (M, id) => { const l = R.spLv(M, id); return l && R.SP[id].v ? R.SP[id].v[l - 1] : 0; };
  R.act = (M, id) => R.on && R.spLv(M, id) > 0 && !R.acc(M).off[id];
  R.toggle = (M, id) => { const A = R.acc(M); if (!R.SP[id].sw || !R.n(M, id)) return false; if (A.off[id]) delete A.off[id]; else A.off[id] = 1; return true; };
  R.equip = (M, f) => { const A = R.acc(M); if (!f) { A.eq = null; return true; } if (!R.lv(M, f)) return false; A.eq = f; return true; };
  R.eq = M => { const A = R.acc(M); return R.on && A.eq && R.lv(M, A.eq) > 0 ? A.eq : null; };
  R.full = id => (R.REL[id] ? V.need[3] : R.SP[id].mx);
  R.text = (id, l) => { const S = R.SP[id]; return S.v ? S.d.replace('{v}', S.v[Math.max(0, (l || 1) - 1)]) : S.d; };
  R.any = M => R.on && !!(R.acc(M).pl.length || R.acc(M).cur || Object.keys(R.acc(M).own).length);

  /* ── 유물판: 본편에서 10웨이브를 넘긴 판마다 한 장(그 뒤에 져도) */
  R.earn = (M, s, d) => { const A = R.acc(M); A.pl.push([s, d]); if (A.pl.length > 30) A.pl.shift(); return A.pl.length; };
  R.onEnd = (M, G, win) => { if (!R.on || !G) return 0; let k = 0; if (!G.mode && (win || G.wave > V.plateWave)) { R.earn(M, G.stage, G.diff); k++; } for (let i = 0; i < ((G.rl && G.rl.pl) || 0); i++) { R.earn(M, G.stage, G.diff); k++; } if (G.rl) G.rl.pl = 0;
    if (G.bestU) R.acc(M).best = G.bestU; return k; };
  R.modeOpen = M => { const MD = D.MD; return !!(MD && MD.isOpen && ['daily', 'map', 'tower'].some(k => MD.OPEN[k] && MD.isOpen(M, k))); };
  /* 나올 수 있는 것과 무게. 처음 3장 = 고른 계열 셋이 한 장씩 */
  R.pool = (M, pl) => { const A = R.acc(M), wk = R.weakOf(pl[0], pl[1]), own = [], sp = []; for (const f of F6) for (const id of R.SET[f]) if (R.n(M, id) < V.need[3]) own.push([id, f === A.fav ? (R.n(M, id) < V.need[Math.min(3, R.lv(M, f) + 1)] ? V.miss : 1) : wk.includes(f) ? V.own3 : 1]); const mo = R.modeOpen(M); for (const id of R.SPK) if (R.n(M, id) < R.SP[id].mx && (!R.SP[id].md || mo)) sp.push([id, 1]); return { own, sp }; };
  R.roll = (M, pl, rnd) => { const A = R.acc(M), r = rnd || Math.random; if (A.fav) { const m = R.SET[A.fav].filter(id => !R.n(M, id)); if ((A.n || 0) < 3 && m.length) return m[(r() * m.length) | 0]; } const q = R.pool(M, pl), L = q.own.length && (!q.sp.length || r() >= V.spec) ? q.own : q.sp; if (!L.length) return null; let t = r() * L.reduce((a, b) => a + b[1], 0); for (const [id, w] of L) { t -= w; if (t < 0) return id; } return L[L.length - 1][0]; };
  /* 판 하나를 꺼냄: 무엇이 나올지 이때 정하고 저장(껐다 켜도 같음). 모두 모았으면 기원석 */
  R.draw = (M, rnd) => { const A = R.acc(M); if (A.cur) return A.cur; const pl = A.pl.shift(); if (!pl) return null; const r = rnd || Math.random, ids = [], a = R.roll(M, pl, r); if (a) { ids.push(a); if (R.act(M, 'scale') && r() < R.spV(M, 'scale') / 100) { A.own[a] = (A.own[a] || 0) + 1; A.n = (A.n || 0) + 1; const b = R.roll(M, pl, r); A.own[a]--; A.n--; if (!A.own[a]) delete A.own[a]; if (b) ids.push(b); } } return A.cur = { ids, orig: a ? 0 : 20 + 10 * (pl[0] + pl[1]) }; };
  /* 받기: 무엇이 자랐는지 돌려줌 */
  R.claim = M => { const A = R.acc(M), c = A.cur; if (!c) return null; const out = []; for (const id of c.ids) { const f = R.famOf(id), l0 = f ? R.lv(M, f) : R.spLv(M, id); A.own[id] = (A.own[id] || 0) + 1; A.n = (A.n || 0) + 1; out.push({ id, f, n: A.own[id], l0, l1: f ? R.lv(M, f) : R.spLv(M, id) }); } if (c.orig) M.orig = (M.orig || 0) + c.orig; A.cur = null; R.sync(M); return { out, orig: c.orig || 0 }; };
  R.tot = M => { let a = 0, b = 0; for (const f of F6) for (const id of R.SET[f]) { a += Math.min(V.need[3], R.n(M, id)); b += V.need[3]; } for (const id of R.SPK) { a += Math.min(R.SP[id].mx, R.n(M, id)); b += R.SP[id].mx; } return [a, b]; };

  /* ── 탐험: 나침반 · 깃발 */
  R.flag = null;   /* 탐험 · 모드 파일은 뒤에 불릴 수 있어(봇) R.late()에서 붙임 */
  R.sync = M => { const A = R.acc(M), v = R.spV(M, 'banner'), f = A.flag || A.eq || A.fav || null, nf = R.on && v && f ? { f, v: v / 100 } : null; if (JSON.stringify(nf) !== JSON.stringify(R.flag)) { if (root.EXP5 && M.exp) root.EXP5.settle(M); R.flag = nf; } };
  /* ── 판 */
  R.start = (M, G) => { if (!R.on) return; const f = R.eq(M), w = R.act(M, 'notebook') ? R.spV(M, 'notebook') : V.weak; G.rl = { f, L: f ? R.lv(M, f) : 0, wp: w, nb: +R.act(M, 'notebook'), wh: +(!!f && R.act(M, 'whistle')), coin: +R.act(M, 'coin'), sg: +R.act(M, 'signpost'), pl: 0 }; };
  const rl = G => G.rl || null, isF = (G, u) => { const q = G.rl; return !!(q && q.f && q.L && u && u.fam === q.f); };
  R.weak = G => { if (!R.on || G.mode) return []; return R.weakOf(G.stage, G.diff); };
  const wrap = (k, f) => { const o = P[k]; P[k] = function (...a) { return f.call(this, o, a); }; };
  /* 그림이 보일 몫만 바꿈: 그 그림 k면 : 다른 그림 20면씩 → 결과 확률은 dice5의 NORM이 기본값에 고정 */
  wrap('wFaces', function (o, a) { const b = o.apply(this, a), q = rl(this); if (!q || !q.f || !q.L || a[2] || !b.includes(q.f)) return b; const n = b.filter(x => x !== q.f).length, k = Math.round(20 * n * R.val('fp', q.f, q.L) / (1 - R.val('fp', q.f, q.L))), r = []; let done = 0; for (const f of b) { if (f === q.f) { if (!done) { done = 1; for (let i = 0; i < k; i++) r.push(f); } } else for (let i = 0; i < 20; i++) r.push(f); } return r; });
  wrap('stats', function (o, a) { const s = o.apply(this, a), q = rl(this); if (isF(this, a[0])) { s.atk = Math.round(s.atk * (1 + R.val('atk', q.f, q.L) / 100) * 10) / 10; s.hp = Math.round(s.hp * (1 + R.val('hp', q.f, q.L) / 100)); } return s; });
  wrap('uAs', function (o, a) { const v = o.apply(this, a); return isF(this, a[0]) ? v * (1 + V.as[this.rl.L] / 100) : v; });
  for (const k of ['unitAttack', 'castSkill']) wrap(k, function (o, a) { const c = isF(this, a[0]) ? R.val('crit', this.rl.f, this.rl.L) : 0; if (!c) return o.apply(this, a); const c0 = this.critAdd || 0; this.critAdd = c0 + c / 100; try { return o.apply(this, a); } finally { this.critAdd = c0; } });
  wrap('hurtM', function (o, a) { const u = a[0]; if (u && u.fam && a[1] && !a[1].dead && !a[1].shrM && R.weak(this).includes(u.fam)) { a[2] *= 1 + ((this.rl && this.rl.wp) || V.weak) / 100; if (this.t - (a[1].wkT == null ? -9 : a[1].wkT) > 0.6) { a[1].wkT = this.t; this.emit({ t: 'weak', m: a[1].id, u: u.id, f: u.fam, nb: this.rl && this.rl.nb }); } } return o.apply(this, a); });
  /* sim5 rollDice4가 부름 — 호각: 웨이브 첫 굴림이 맞았으면 그 그림을 장착 계열로 뒤집음(처음 그림은 화면이 먼저 보여 줌) */
  P.rlWhistle = function (fr, fam, n) { const q = rl(this); if (!q || !q.wh || !q.f || n < 2 || !fam || fam === q.f || (this.wf || {}).rolls !== 1) return null; const f0 = fr.slice(); for (let i = 0; i < 3; i++) fr[i] = fr[i] === fam ? q.f : fr[i] === q.f ? fam : fr[i]; return { f: q.f, from: fam, fr: f0 }; };
  P.rlCoin = function (cost) { const q = rl(this); if (!q || !q.coin || q.coinU || !(cost > 0)) return 0; q.coinU = 1; this.gold += cost; return cost; };
  wrap('startBattle', function (o, a) { const r = o.apply(this, a); if (r.ok) { const q = rl(this); if (q && q.f && q.L && this.units.some(u => u.fam === q.f)) this.emit({ t: 'relic', k: 'dice', f: q.f, L: q.L }); } return r; });
  wrap('winWave', function (o, a) { const b = this.units.slice().filter(u => u.dealt).sort((x, y) => y.dealt - x.dealt)[0]; const T = this.rlD || (this.rlD = {}); for (const u of this.units) if (u.dealt) T[u.id] = (T[u.id] || 0) + u.dealt; const top = this.units.slice().sort((x, y) => (T[y.id] || 0) - (T[x.id] || 0))[0] || b; if (top) this.bestU = { f: top.fam, g: top.g, s: top.star, b: top.br || 0 }; return o.apply(this, a); });
  wrap('save', function (o, a) { const s = o.apply(this, a); if (!s) return s; const q = JSON.parse(s); if (this.rl) q.rl = this.rl; if (this.bestU) { q.bestU = this.bestU; q.rlD = this.rlD; } return JSON.stringify(q); });

  /* ── 모드: 탑의 벽돌(축복 넷) · 길모퉁이 표지판(드문 넷째 길) */
  let doneX = 0, doneM = 0; R.late = () => { const X = root.EXP5, MD = D.MD; if (X && !doneX) { doneX = 1; bindX(X); } if (MD && !doneM) { doneM = 1; bindM(MD); } };
  function bindX(X) {
    const s0 = X.sum; X.sum = (Rr, M) => { const q = R.flag; return s0(Rr, M) + (q && Rr[q.f] ? X.pf(M, Rr, q.f) * q.v : 0); };
    const t0 = X.take; X.take = (M, now) => { const r = t0(M, now), v = r && R.act(M, 'compass') ? R.spV(M, 'compass') : 0; if (v) { const A = R.acc(M), x = r.orig * v / 100 + (A.fr || 0), k = Math.floor(x + 1e-9); A.fr = x - k; M.orig += k; r.orig += k; r.compass = k; } return r; };
  }
  function bindM(MD) {
    R.brick = false;   /* 화면이 켬(R.act(META,'brick')) */
    const f0 = MD.floor; if (f0) MD.floor = (n, tries) => { const F = f0(n, tries); if (!R.brick || F.bl.length > 3) return F; const L = Object.keys(MD.TW).filter(k => MD.TW[k].good && !F.bl.includes(k) && (!MD.TW[k].pl || (D.PL && D.PL.on)) && !F.tr.some(q => MD.TW[q].no === k)); if (L.length) F.bl.push(L[(n * 7 + (tries || 0) * 5 + 3) % L.length]); return F; };
    const best = G => G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv)[0];
    R.RARE = {
      pond: { rare: 1, ic: 'rr_pond', name: '거울 연못', cost: '복제는 레벨 절반', rw: '가장 센 유닛을 복제', can: G => !!best(G) && G.units.length < G.cap, go: G => { const u = best(G), v = G.addUnit(u.fam, u.g); if (v) MD.lvUp(G, v, Math.max(0, Math.floor(u.lv / 2) - v.lv)); return '복제'; } },
      smith: { rare: 1, ic: 'rr_smith', name: '떠도는 대장장이', cost: '레벨이 절반', rw: '유닛 하나의 등급 +1', can: G => G.units.some(u => u.g < 4), go: G => { const u = G.units.filter(x => x.g < 4).sort((a, b) => b.g - a.g || b.lv - a.lv)[0], pos = u.pos, tr = u.traces, lv = Math.max(1, Math.floor(u.lv / 2)); G.removeUnit(u.id); const v = G.addUnit(u.fam, u.g + 1); if (v) { if (pos) v.pos = pos; v.traces = tr.slice(0, D.TRACE_SLOTS[v.g]); MD.lvUp(G, v, Math.max(0, lv - v.lv)); } return D.GRADES[u.g + 1] + '으로'; } },
      giant: { rare: 1, ic: 'rr_giant', name: '잠든 거인', cost: '다음 적 생명력 +30%', rw: '이기면 정수 +15', can: () => true, go: G => { G.rrG = G.wave; return '거인이 깨어남'; } },
      comet: { rare: 1, ic: 'rr_comet', name: '별똥별 자리', free: 1, rw: '3웨이브 동안 첫 굴림이 공짜', can: () => true, go: G => { G.rrC = G.wave + 2; G.freeNext = true; G.rrW = G.wave; return '첫 굴림 공짜'; } },
      grave: { rare: 1, ic: 'rr_grave', name: '유물 무덤', cost: '목숨 −1', rw: '유물판 한 장', can: G => G.lives > 1 && !!G.rl && !G.rl.gv, go: G => { G.lives--; G.rl.pl++; G.rl.gv = 1; return '유물판'; } },
      weight: { rare: 1, ic: 'rr_weight', name: '낡은 저울추', cost: '처음 고른 코어를 버림', rw: '코어를 새로 고르기', can: G => G.cores.length > 0, go: G => { G.cores.shift(); MD.giveCore(G); return '코어'; } } };
    if (MD.RD && MD.road) { const K0 = Object.keys(MD.RD); const r0 = MD.road; MD.road = G => { r0(G); const q = rl(G), p = G.pending[G.pending.length - 1]; if (!q || !q.sg || !p || p.type !== 'road' || G.rnd() >= V.rare) return; const L = Object.keys(R.RARE).filter(k => R.RARE[k].can(G)), s = q.rs || (q.rs = []), nw = L.filter(k => !s.includes(k)), T = nw.length ? nw : L; if (!T.length) return; const k = T[(G.rnd() * T.length) | 0]; s.push(k); if (s.length > 4) s.shift(); p.opts.push(k); };
      for (const k in R.RARE) Object.defineProperty(MD.RD, k, { value: R.RARE[k], enumerable: false }); }   /* 보통 길 뽑기(Object.keys)에는 안 섞임 */
    wrap('startBattle', function (o, a) { const g = this.rrG === this.wave, dh = this.dh; if (g) this.dh = dh * 1.3; const r = o.apply(this, a); this.dh = dh; return r; });
    wrap('winWave', function (o, a) { const g = this.rrG === this.wave; const r = o.apply(this, a); if (g) { this.rrG = 0; this.ess += 15; this.emit({ t: 'gain', i: -1, k: 'ess', v: 15 }); } if (this.phase === 'prep' && this.rrC >= this.wave && this.rrW !== this.wave) { this.rrW = this.wave; this.freeNext = true; } return r; });
    wrap('save', function (o, a) { const s = o.apply(this, a); if (!s || !(this.rrG || this.rrC)) return s; const q = JSON.parse(s); q.rrG = this.rrG; q.rrC = this.rrC; q.rrW = this.rrW; return JSON.stringify(q); });
  }
  R.late();
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
