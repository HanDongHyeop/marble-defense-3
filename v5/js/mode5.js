/* 2026-12-25 새 콘텐츠 규칙(워커 C): 오늘의 도전 · 주간 보스 토벌 · 무한 원정 · 임무 · 업적.
   캠페인 판(G.mode 없음)은 한 줄도 바뀌지 않는다: 아래 덧씌움은 모두 D.MD.cur(지금 판의 모드)가 있을 때만 일한다. 끄기 = ?modes=0 (로비 입구만 숨김)
   2026-12-26 시련의 탑(30층)을 더함 — 끄기 = ?tower=0
   화면 = js/modeui5.js · 그림 = img/md/ (art_src/mode5_20261225/) · 봇 = tools/mode_bot5.js */
(function (root) {
  const D = root.D5, Game = root.Game5, P = Game.prototype; if (!D || !Game) return;
  const M = D.MD = { cur: null, G: null };
  /* ── 날짜: 기기 시각의 04:00에 하루가 바뀐다 · 주는 월요일 04:00 */
  M.day = t => { const d = new Date((t == null ? Date.now() : t) - 4 * 3600e3); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  M.week = day => Math.floor((day + 3) / 7);   /* 1970-01-01 = 목요일 → +3 = 월요일 시작 */
  M.leftMs = weekly => { const n = new Date(), e = new Date(n.getTime() - 4 * 3600e3); e.setHours(0, 0, 0, 0); const wd = (e.getDay() + 6) % 7; e.setDate(e.getDate() + (weekly ? 7 - wd : 1)); return e.getTime() + 4 * 3600e3 - n.getTime(); };
  const rng = seed => { let a = (seed * 2654435761) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  /* ── 오늘의 도전: 축복 하나 + 시련 둘. pw = 봇으로 잰 난이도 몫(+ 어려움), 합이 너무 쉽거나 어려운 묶음은 뽑지 않는다 */
  M.TW = {
    gold: { good: 1, ic: 'a_8', name: '두둑한 주머니', d: '골드 60을 더 들고 시작', pw: -1 },
    fest: { good: 1, ic: 'a_9', name: '계열 축제', d: '{f} 생명력 · 공격력 +35%', pw: -1 },
    jack: { good: 1, ic: 'a_10', name: '잭팟의 날', d: '잭팟 확률이 세 배', pw: -1 },
    nudge: { good: 1, ic: 'a_11', name: '가득 찬 넛지', d: '웨이브마다 넛지가 가득 참', pw: -2 },
    core: { good: 1, ic: 'a_12', name: '첫 코어 선물', d: '코어 하나를 고르고 시작', pw: -1 },
    elite: { good: 1, ic: 'a_13', name: '정예 소집', d: '높은 등급 확률이 두 배', pw: -2 },
    ess: { good: 1, ic: 'a_14', name: '정수 창고', d: '정수 8을 더 들고 시작', pw: -1 },
    vet: { good: 1, ic: 'a_15', name: '숙련병', d: '새 유닛이 Lv3으로 등장', pw: -2 },
    fort: { good: 1, pl: 1, ic: 'p_0', name: '요새의 날', d: '나무탑 둘을 들고 시작', pw: -1 },
    field: { good: 1, pl: 1, ic: 'p_1', name: '지뢰밭', d: '지뢰 둘 · 가시넝쿨 하나를 들고 시작', pw: -1 },
    fast: { ic: 'a_0', name: '질주', d: '몬스터 이동 +30%', pw: 1 },
    tough: { ic: 'a_1', name: '강철 무리', d: '몬스터 생명력 +20%', pw: 1 },
    camp: { ic: 'a_2', name: '좁은 야영지', d: '유닛 한도 −1', pw: 1 },
    gate: { ic: 'a_3', name: '금 간 성문', d: '목숨 2로 시작', pw: 1 },
    cost: { ic: 'a_4', name: '비싼 주사위', d: '굴림 값 +3', pw: 1 },
    lock: { ic: 'a_5', name: '묶인 넛지', d: '넛지 없음 · 시작 골드 +60', pw: 1, no: 'nudge' },
    horde: { ic: 'a_6', name: '두 배 무리', d: '일반 몬스터 두 배 · 생명력은 절반', pw: 1 },
    boss: { ic: 'a_7', name: '성난 보스', d: '심판 · 보스의 공격력 +35%', pw: 1 },
    frail: { ic: 'p_8', name: '금 간 방패', d: '우리 유닛 생명력 −12%', pw: 1 },
    dull: { ic: 'p_9', name: '지친 부대', d: '우리 유닛 공격력 −10%', pw: 1 },
    armor: { tw: 1, ic: 'e_3', name: '바위 껍질', d: '몬스터가 받는 피해 −15%', pw: 1 },
    swift: { tw: 1, ic: 'e_4', name: '성난 발톱', d: '몬스터 공격 속도 +20%', pw: 1 },
  };
  const PLon = () => !!(D.PL && D.PL.on);
  /* 놓는 아이템을 바로 줌(상점 밖) — 자리가 없으면 안 줌 */
  M.give = (G, k) => { if (!PLon() || !D.PL.spot(G, k, D.PL.K[k].a, D.PL.K[k].zone === 'side' ? 1 : 0)) return false; G.items.push(k); if (G.plAdd(k)) return true; G.items.pop(); return false; };
  M.daily = (day, open) => { const r = rng(day + 77), G = Object.keys(M.TW).filter(k => M.TW[k].good && (!M.TW[k].pl || PLon())), B = Object.keys(M.TW).filter(k => !M.TW[k].good && !M.TW[k].tw), g = G[(r() * G.length) | 0], b = [];
    while (b.length < 2) { const k = B[(r() * B.length) | 0]; if (b.includes(k) || M.TW[k].no === g) continue; b.push(k); }
    const st = Math.min(Math.max(1, open || 1), 3); return { id: 'daily', day, tw: [g, b[0], b[1]], fam: D.FAMS6[(r() * 6) | 0], stage: (r() * st) | 0, seed: (r() * 1e9) | 0 }; };
  /* 2026-12-26 시련의 탑: 30층 · 한 층 = 10웨이브 짧은 판(심판 5 · 보스 10). 층마다 시련이 정해져 있어 어떤 팀과 축복으로 갈지 미리 고민하고, 축복 하나는 셋 중에서 고른다.
     5층마다 문지기(더 뒤의 보스). 실패해도 잃는 것 없음 · 보상은 처음 깰 때만 */
  M.TOWN = 30; M.TOWW = 10;
  M.towGate = n => n % 5 === 0; M.towTier = n => M.towGate(n) ? (n > 15 ? 2 : 1) : n > 20 ? (n % 2 ? 1 : 0) : 0;
  M.towRew = n => ({ orig: Math.round((30 + n * 3.2) / 5) * 5, mark: M.towGate(n) ? (n >= 30 ? 5 : n >= 20 ? 3 : 2) : 0 });
  M.floor = (n, tries) => { const r = rng(n * 131 + 7), B = Object.keys(M.TW).filter(k => !M.TW[k].good), k0 = n > 15 ? 3 : n > 5 ? 2 : 1, tr = []; const HARD = { camp: 1, gate: 1, lock: 1, cost: 1 };
    while (tr.length < k0) { const k = B[(r() * B.length) | 0]; if (tr.includes(k) || (HARD[k] && (n < 4 || tr.some(q => HARD[q])))) continue; tr.push(k); }   /* 살림을 조이는 시련은 한 층에 하나까지 */
    const fam = D.FAMS6[(r() * 6) | 0], r2 = rng(n * 977 + (tries || 0) * 61 + 3), G = Object.keys(M.TW).filter(k => M.TW[k].good && (!M.TW[k].pl || PLon()) && !tr.some(q => M.TW[q].no === k)), bl = []; while (bl.length < 3) bl.push(G.splice((r2() * G.length) | 0, 1)[0]);
    return { fl: n, stage: (n - 1) % 3, tr, bl, fam, tier: M.towTier(n) }; };
  M.twText = (k, fam) => M.TW[k].d.replace('{f}', fam ? D.FAM[fam].name : '');

  /* ── 무한 원정: 보스를 이길 때마다 군세 하나를 고른다 — 다음 10웨이브의 적이 세지고 보상은 바로 받는다(Slotbound 군세와 같은 틀, 여덟 가지 효과 · 보상은 우리 것) */
  M.LG = {
    ash: { ic: 'b_0', name: '잿빛 군세', d: '생명력 +12%', hp: 1.12, rw: '정수 +10', give: G => { G.ess += 10; } },
    pack: { ic: 'b_1', name: '짙은 군세', d: '마릿수 +25%', cnt: 1.25, rw: '골드 +120', give: G => { G.gold += 120; } },
    frost: { ic: 'b_2', name: '서리 군세', d: '생명력 +28% · 이동 −10%', hp: 1.28, spd: 0.9, rw: '코어 하나 고르기', give: G => M.giveCore(G) },
    venom: { ic: 'b_3', name: '맹독 군세', d: '공격력 +25%', atk: 1.25, rw: '모든 유닛 Lv +2', give: G => M.lvAll(G, 2) },
    sand: { ic: 'b_4', name: '모래 군세', d: '이동 +25%', spd: 1.25, rw: '골드 +90 · 정수 +3', give: G => { G.gold += 90; G.ess += 3; } },
    shade: { ic: 'b_5', name: '그림자 군세', d: '공격 속도 +25%', as: 1.25, rw: '다음 유닛 등급 +2', give: G => { G.fateUp = Math.max(G.fateUp, 2); } },
    blood: { ic: 'b_6', name: '핏빛 군세', d: '공격력 +15% · 생명력 +15%', atk: 1.15, hp: 1.15, rw: '목숨 +2', give: G => { G.lives += 2; } },
    iron: { ic: 'b_7', name: '강철 군세', d: '받는 피해 −15%', arm: 0.15, rw: '가장 센 유닛 Lv +6', give: G => { const u = G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv)[0]; if (u) M.lvUp(G, u, 6); } },
  };
  M.lvUp = (G, u, n) => { u.lv = Math.min(D.LV_MAX, u.lv + n); G.emit({ t: 'lvup', id: u.id, v: n }); G.checkPromo(u); };
  M.lvAll = (G, n) => { for (const u of G.units.slice()) M.lvUp(G, u, n); };
  M.giveCore = G => { const pool = D.DICE_CORE_POOL.filter(k => D.CORE[k] && !G.core(k) && (!D.CORE[k].node || G.has(D.CORE[k].node))), o = []; while (o.length < 3 && pool.length) o.push(pool.splice((G.rnd() * pool.length) | 0, 1)[0]); if (o.length && (D.DROP && D.DROP.on || G.cores.length < 6)) G.pending.push({ type: 'core', opts: o }); else G.ess += 8; };
  /* ── 길목: 도전 · 무한에서 심판을 이기면 셋 중 하나를 고름(값을 치르는 것 · 공짜인 것을 섞음). can = 치를 수 있나 · go = 하고 결과 글을 돌려줌 */
  const top = G => G.units.slice().sort((a, b) => b.g - a.g || b.star - a.star || b.lv - a.lv)[0];
  M.RD = {
    altar: { ic: 'c_0', name: '피의 제단', cost: '목숨 −1', rw: '가장 센 유닛 Lv +10', can: G => G.lives > 1 && !!top(G), go: G => { G.lives--; M.lvUp(G, top(G), 10); return 'Lv +10'; } },
    merch: { ic: 'c_1', name: '떠돌이 상인', cost: '골드 −60', rw: '정수 +8', can: G => G.gold >= 60, go: G => { G.gold -= 60; G.ess += 8; return '정수 +8'; } },
    forge: { ic: 'c_2', name: '한밤의 대장간', cost: '정수 −6', rw: '모든 유닛 Lv +3', can: G => G.ess >= 6, go: G => { G.ess -= 6; M.lvAll(G, 3); return '모두 Lv +3'; } },
    camp: { ic: 'c_3', name: '모닥불', rw: '목숨 +1', free: 1, can: () => true, go: G => { G.lives++; return '목숨 +1'; } },
    dice: { ic: 'c_4', name: '주사위 도박꾼', cost: '골드 −40', rw: '반반으로 골드 +120', can: G => G.gold >= 40, go: G => { G.gold -= 40; if (G.rnd() < 0.5) { G.gold += 120; return '골드 +120'; } return '꽝'; } },
    well: { ic: 'c_5', name: '운명의 샘', rw: '다음 유닛 등급 +1', free: 1, can: () => true, go: G => { G.fateUp = (G.fateUp || 0) + 1; return '다음 등급 +1'; } },
    merc: { ic: 'c_6', name: '길 잃은 용병', rw: '희귀 이상 유닛 합류', free: 1, can: () => true, go: G => { const u = G.addUnit(G.pick(D.FAMS6), Math.min(G.maxGrade(), Math.max(1, G.rollGrade()))); return D.GRADES[u.g] + ' 합류'; } },
    scroll: { ic: 'c_7', name: '봉인된 두루마리', cost: '정수 −8', rw: '코어 하나 고르기', can: G => G.ess >= 8 && G.cores.length < (G.coreCap || 6), go: G => { G.ess -= 8; M.giveCore(G); return '코어'; } },
  };
  const plc = k => G => PLon() && !G.plFull(k);
  Object.assign(M.RD, {
    wood: { ic: 'p_3', name: '길가의 목공소', cost: '골드 −50', rw: '나무탑 하나', can: G => G.gold >= 50 && plc('tower')(G), go: G => { if (M.give(G, 'tower')) G.gold -= 50; return '나무탑'; } },
    store: { ic: 'p_4', name: '버려진 화약고', rw: '지뢰 하나', free: 1, can: plc('mine'), go: G => { M.give(G, 'mine'); return '지뢰'; } },
    garden: { ic: 'p_5', name: '가시 정원', rw: '가시넝쿨 하나', free: 1, can: plc('thorn'), go: G => { M.give(G, 'thorn'); return '가시넝쿨'; } },
    cart: { ic: 'p_12', name: '보급 마차', rw: '골드 +30 · 정수 +2', free: 1, can: () => true, go: G => { G.gold += 30; G.ess += 2; return '골드 +30 · 정수 +2'; } },
  });
  M.road = G => { const L = G.mode.rds || (G.mode.rds = []), ok = Object.keys(M.RD).filter(k => M.RD[k].can(G)), nw = ok.filter(k => !L.slice(-3).includes(k)), pool = nw.length >= 3 ? nw : ok, o = []; while (o.length < 3 && pool.length) o.push(pool.splice((G.rnd() * pool.length) | 0, 1)[0]); L.push(...o); if (L.length > 6) L.splice(0, L.length - 6); G.pending.push({ type: 'road', opts: o }); };
  /* 전술(도전 · 토벌): 한쪽으로 치우친 팀이 손해만 보지 않게 — 넷 이상일 때 한 명만 빼고 모두 근접 = 돌격 · 모두 원거리 = 사격 · 한 명이 Lv 6 이상이고 둘째의 두 배 = 선봉장. 하나만 켜진다. 값 = M.V.tac(생명력 · 공격력에 더하는 몫) */
  M.TAC = { mel: { ic: 't_0', name: '돌격 전술', d: '근접 유닛 생명력 · 공격력 +{v}%' }, rng: { ic: 't_1', name: '사격 전술', d: '원거리 유닛 생명력 · 공격력 +{v}%' }, van: { ic: 't_2', name: '선봉장', d: '레벨이 가장 높은 유닛 생명력 · 공격력 +{v}%' } };
  M.isMel = u => D.baseStats(u.fam, u.g, u.star, u.br)[3] < 100;
  M.tac = G => { const L = G.units; if ((!G.mode && !M.CAMP) || (G.mode && G.mode.id === 'endless' && !M.V.endTac) || !M.V.tac || L.length < 4) return null; const m = L.filter(M.isMel).length; if (m >= L.length - 1) return { k: 'mel' }; if (m <= 1) return { k: 'rng' };
    let a = null, b = 0; for (const u of L) { if (!a || u.lv > a.lv) { b = a ? a.lv : 0; a = u; } else if (u.lv > b) b = u.lv; } return a.lv >= 6 && a.lv >= b * 2 ? { k: 'van', id: a.id } : null; };
  M.CAMP = !!(root.location && /[?&]tac=1/.test(root.location.search || ''));   /* 시안 스위치(2026-12-26 · 오너 결정 대기): 본편에도 전술 + 가득 찬 넛지 위의 꽝 골드. 기본은 꺼짐 = 본편 규칙 그대로 */
  M.tacV = k => (!M.cur ? M.V.campTac : M.cur && M.cur.id === 'endless' && M.V.endTac || M.cur && M.cur.id === 'rush' && M.V.rushTac || M.V.tac)[k];   /* 무한 원정은 길어서 치우친 팀이 더 뒤처짐 → 전술 값을 따로 */
  M.npG = i => !i && !M.cur ? M.V.npCamp : (i || (M.cur && M.cur.id)) === 'tower' ? M.V.npTow : M.V.npGold;   /* 가득 찬 넛지 위의 꽝 골드 — 탑은 판이 짧아(10웨이브) 넛지를 아끼는 방식이 가장 약했음(두 난수 · 다섯 구간 방식 차 22~32 → 12~23%p, 2026-12-26) */
  M.tacText = k => M.TAC[k].d.replace('{v}', Math.round(M.tacV(k) * 100));
  /* 2026-12-29 오너(아이템 56): 보스를 이길 때마다 다음 구간의 맵과 보스를 둘 중에서 고름. 후보 = 지금 맵이 아닌 두 맵(그래서 구간마다 풍경이 꼭 바뀜) · 보스는 안 만난 것부터, 두 후보의 세기는 다르게.
     맵 = 적의 힘(동굴 냉기 · 황야 불씨)과 기원석 배수 mul · 보스가 셀수록 이길 때 바로 받는 것 rw 도 커짐. 끄기 = ?path=0 · 노드 MPATH=0(정해진 순서 그대로) */
  M.PT = { on: !((root.location && /[?&]path=0/.test(root.location.search || '')) || (typeof process !== 'undefined' && process.env && process.env.MPATH === '0')), mul: [1.1, 1.5, 1.9],
    rw: [{ s: '골드 +60', L: [['gold', 60]], give: G => { G.gold += 60; } }, { s: '정수 +6', L: [['ess', 6]], give: G => { G.ess += 6; } }, { s: '정수 +6 · 목숨 +1', L: [['ess', 6], ['heart', 1]], give: G => { G.ess += 6; G.lives += 1; } }] };
  M.pathOf = w => { const c = M.cur; return c && c.id === 'endless' && c.path && c.path[Math.floor((w - 1) / 10)] || null; };
  M.pathMul = w => { const p = M.pathOf(w); return p ? M.PT.mul[p.st] : 1 + 0.5 * M.endBoss(w).st; };
  M.bossOrig = (w, st) => Math.round(D.ORIG_WAVE.boss * (w > 60 ? 4 : w > 30 ? 3.5 : 3) * M.PT.mul[st]);
  M.pathOpts = G => { const md = G.mode, s = Math.floor((G.wave - 1) / 10), seen = [], P1 = md.path || {}; for (let i = 0; i < s; i++) { const p = P1[i] || M.endBoss(i * 10 + 1); seen.push(p.st * 3 + p.tier); }
    const o = []; for (const st of [0, 1, 2].filter(x => x !== G.stage)) { let T = [0, 1, 2]; if (s < 2) T = [0, 1]; if (o.length) T = T.filter(t => t !== o[0].tier); const n = t => seen.filter(x => x === st * 3 + t).length, m = Math.min(...T.map(n)), c = T.filter(t => n(t) === m); o.push({ st, tier: c[(G.rnd() * c.length) | 0] }); }
    return o; };
  M.endBoss = w => { const p = M.pathOf(w); if (p) return { st: p.st, tier: p.tier }; const s = Math.floor((w - 1) / 10); return { st: s % 3, tier: (s + Math.floor(s / 3)) % 3 }; };   /* 구간마다 맵과 보스가 바뀜 — 90웨이브 동안 보스 9마리를 모두 만남 */
  /* 2026-12-29 오너(아이템 56b): 지면 마지막으로 깬 10웨이브 다음부터(38에서 지면 31 · 9 이하는 1). 보스를 이기고 다음 길과 군세까지 고른 순간을 체크포인트로 저장 = 골드 · 정수 · 목숨 · 코어 · 아이템 · 고른 맵과 보스 · 군세.
     부대는 새로 짜므로 골드에는 그때까지 굴림에 쓴 골드(md.sp)를 더하고, 첫 준비 동안은 굴림 값이 오르지 않음(md.fx). 이미 받은 웨이브의 기원석은 다시 안 줌(md.pw) · 첫 준비의 굴림과 흡수는 임무와 업적에 안 셈(md.rb). 끄기 = ?ck=0 · 노드 MCK=0 */
  M.CK = { on: !((root.location && /[?&]ck=0/.test(root.location.search || '')) || (typeof process !== 'undefined' && process.env && process.env.MCK === '0')), K: ['ess', 'scr', 'np', 'medals', 'grail', 'fateUp', 'freeNext', 'diceMain', 'diceSub'], get life() { return D.LIVES0; }, roll: 26, lvK: 1.2, gd: 2 };   /* roll = 첫 준비에 굴릴 횟수쯤: 골드가 많아 160~280번을 굴려야 해서 한 번에 md.fk번 몫(값도 fk배)을 굴림 → 나온 유닛은 fk × lvK 레벨로 자란 채 · 등급은 gd번 중 좋은 쪽 */
  M.ckSnap = G => { const md = G.mode, s = { v: 1, w: G.wave, gold: Math.round(G.gold + (md.sp || 0)), n: md.sn || 0, lives: Math.max(M.CK.life, G.lives), stage: G.stage, cores: G.cores.slice(), items: G.items.slice(), lg: md.lg, lgs: md.lgs.slice(-3), path: Object.assign({}, md.path), pw: Math.max(md.pw || 0, G.wave - 1) }; for (const k of M.CK.K) s[k] = G[k]; if (G.dice) s.dice = G.dice; if (G.ndie) s.ndie = G.ndie; if (G.places && G.places.length) { s.places = G.places.map(p => ({ id: p.id, k: p.k, a: p.a, l: p.l, u: null, brk: 0 })); s.plid = G.plid; } if (md.aid) s.aid = { v: md.aid.v, n: md.aid.n, used: 0 }; return JSON.parse(JSON.stringify(s)); };
  M.ckOf = A => { const c = A && A.eck; return M.CK.on && c && c.v === 1 && c.w > 1 && c.w % 10 === 1 ? c : null; };
  /* 더 앞의 저장을 뒤로 물리지 않음(1웨이브부터 다시 할 때) · 같은 웨이브면 새것 */
  M.ckKeep = (A, c) => { if (!A.eck || A.eck.v !== 1 || c.w >= A.eck.w) A.eck = c; return A.eck; };
  const ckLoad = (g, c0) => { const c = JSON.parse(JSON.stringify(c0)), md = g.mode; g.wave = c.w; g.gold = c.gold; g.lives = c.lives; g.stage = c.stage; g.cores = c.cores; g.items = c.items; for (const k of M.CK.K) if (c[k] !== undefined) g[k] = c[k]; if (c.dice) g.dice = c.dice; if (c.ndie) g.ndie = c.ndie; g.places = c.places || []; g.plid = c.plid || 0; md.lg = c.lg; md.lgs = c.lgs; md.path = c.path; if (c.aid) md.aid = c.aid; md.re = c.w; md.cw = c.w; md.pw = c.pw || 0; md.fx = c.w; md.fk = Math.max(1, Math.round(g.gold / D.diceCost(0, c.w) / M.CK.roll)); md.sp = 0; md.sn = 0; g.rollShop(); };
  /* 값(봇으로 맞춤): 무한 30웨이브 뒤 1웨이브마다 곱 · 토벌 보스 아홉의 세기(2026-12-26 저녁 받아치기를 넣으며 뒤쪽 보스 생명력 최대 +60% · 공격 +40%: 받아치기 없이 약 60%, 절반 성공이면 약 80% 승) */
  M.V = { end0: 0.65, endG: 1.14, endA: 1.05, rushHp: [0.82, 1.39, 2.15, 3.25, 4.86, 7.19, 10.51, 14.99, 21.22], rushAt: [0.72, 1.18, 1.85, 2.85, 4.42, 6.7, 10.4, 15.66, 23.52], rushGold: 130, rushWg: 95, dailyHp: 1.1, npGold: 15, npTow: 25, npCamp: 20, campHp: 1.2, campTac: { mel: 0.1, rng: 0.5, van: 0.4 }, endTac: { mel: 0.12, rng: 0.5, van: 0.6 }, rushTac: { mel: 0.15, rng: 0.5, van: 0.25 }, tow: [1.15, 0.06, 1.1, 0.045, 0.15], towF: [1.0, 1.2, 1.08, 0.74, 0.46, 1.0, 1.22, 1.08, 0.82, 0.64, 0.86, 1.0, 0.74, 0.55, 0.72, 0.98, 1.42, 1.07, 1.0, 1.0, 1.47, 2.31, 1.0, 1.97, 1.29, 2.54, 1.29, 1.29, 1.97, 1.67], tac: { mel: 0.15, rng: 0.35, van: 0.25 } };
  /* 위층일수록 뒤 웨이브의 몬스터 무리가 나옴(11층부터 11~19웨이브 · 21층부터 21~29웨이브 구성). 무리의 합이 같게 한 마리 값을 나눔 */
  M.towMul = (w, a) => { const [h, hg, t, tg, r0] = M.V.tow, n = M.cur.fl - 1, v = (a ? t * (1 + tg * n) : h * (1 + hg * n)) * (M.V.towF[n] || 1); return 1 + (v - 1) * (r0 + (1 - r0) * Math.min(1, (w - 1) / 9)); };   /* 층이 오를수록 세지되 첫 웨이브는 어느 층이나 거의 같게(시작 부대는 같으니까) */
  M.towSet = n => Math.min(2, Math.floor((n - 1) / 10));
  const wt = {}; M.wsum = (w, k) => wt[k + w] || (wt[k + w] = D.WAVE_SETS[w].reduce((s, L) => s + L.reduce((q, [m, c]) => q + c * D.MON[Array.isArray(m) ? m[0] : m][k], 0), 0) / D.WAVE_SETS[w].length);
  M.towWK = (w, k) => w % 5 === 0 || !M.towSet(M.cur.fl) ? 1 : Math.max(k === 'hp' ? 0.2 : 0.35, M.wsum(w, k) / M.wsum(w + 10 * M.towSet(M.cur.fl), k));
  M.RUSH_ORIG = [6, 8, 10, 14, 18, 22, 28, 34, 40]; M.RUSH_MARK = { 3: 1, 6: 2, 9: 3 }; M.END_STEP = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  M.DAILY_W = 15; M.dailyBonus = clears => 20 + 10 * Math.min(9, clears);

  /* ── 모드 만들기 */
  M.make = (id, o) => { o = o || {}; if (id === 'daily') return M.daily(o.day == null ? M.day() : o.day, o.open); if (id === 'rush') return { id, week: o.week == null ? M.week(M.day()) : o.week, stage: 0 }; if (id === 'tower') { const n = o.floor || 1, F = M.floor(n, o.tries), b = o.bless || F.bl[0]; return { id, fl: n, stage: F.stage, tier: F.tier, tw: [b].concat(F.tr), fam: F.fam }; } return { id: 'endless', stage: 0, lg: null, lgs: [] }; };
  M.wavesOf = md => md.id === 'daily' ? M.DAILY_W : md.id === 'rush' ? 9 : md.id === 'tower' ? M.TOWW : 999;
  M.start = (id, o) => { M.off(); const md = M.make(id, o), g = new Game(Object.assign({}, o, { stage: md.stage, diff: id === 'endless' ? 2 : id === 'rush' ? 1 : 1, reach: 1e9, seed: o && o.seed != null ? o.seed : id === 'daily' ? md.seed + (((o && o.tries) || 0) * 7919) : undefined }));
    g.mode = md; g.dh = D.DIFF_HP0[g.diff]; M.cur = md; M.G = g; g.waves = M.wavesOf(md);
    if (md.tw) { const h = k => md.tw.includes(k); if (h('gold')) g.gold += 60; if (h('lock')) g.gold += 60; if (h('ess')) g.ess += 8; if (h('gate')) g.lives = 2; if (h('nudge')) g.np = g.npNeed(); if (h('core')) M.giveCore(g); if (h('fort')) { M.give(g, 'tower'); M.give(g, 'tower'); } if (h('field')) { M.give(g, 'mine'); M.give(g, 'mine'); M.give(g, 'thorn'); } }
    if (id === 'endless' && o && o.ck && M.CK.on) ckLoad(g, o.ck);
    if (id === 'rush') { g.gold += M.V.rushGold; M.giveCore(g); g.rollShop(); }
    return g; };
  const tw = k => !!(M.cur && M.cur.tw && M.cur.tw.includes(k)), id = () => M.cur && M.cur.id;
  M.tw = tw;

  /* ── 웨이브 번호를 읽는 규칙(D.*)을 모드에 맞춤 */
  const wrap = (o, k, f) => { const old = o[k]; o[k] = function (...a) { return M.cur ? f.call(this, old, a) : old.apply(this, a); }; };
  const tower = () => id() === 'tower', bossW = w => tower() ? 10 * (M.cur.tier + 1) : id() === 'rush' ? 10 * ((w - 1) % 3 + 1) : id() === 'endless' ? 10 * (M.endBoss(w).tier + 1) : 10;   /* 그 웨이브 보스가 캠페인의 몇 웨이브 보스인가 */
  M.eq = w => { const m = id(); if (m === 'rush') return bossW(w); if (m === 'daily') return w; if (m === 'tower') return w === M.TOWW ? bossW(w) : w === 5 ? 5 : w + 10 * M.towSet(M.cur.fl); return w % 10 === 0 ? bossW(w) : w <= 30 ? w : 21 + (w - 1) % 10; };
  wrap(D, 'waveKind', (o, [w]) => id() === 'rush' ? { judge: false, boss: true } : tower() ? { judge: w === 5, boss: w === M.TOWW } : id() === 'daily' ? { judge: w === 5 || w === 10, boss: w === M.DAILY_W } : o(w));
  wrap(D, 'judgeType', (o, [st, w]) => tower() ? (w === 5 ? o(st, 5) : null) : id() === 'rush' || (id() === 'daily' && w === M.DAILY_W) ? null : id() === 'daily' ? (w === 10 ? o(st, 15) : o(st, w)) : o(st, M.eq(w)));
  wrap(D, 'waveSet', (o, [st, w]) => { const m = id(); if (m === 'tower') return w === M.TOWW ? D.WAVE_SETS[bossW(w)] : o(st, M.eq(w)); if (m === 'daily') return w === M.DAILY_W ? D.WAVE_SETS[10] : w === 10 ? o(st, 15) : w > 10 ? D.WAVE_SETS[w - 1] : o(st, w); if (m === 'rush') return [[[bossW(w) === 10 ? 'boss' : bossW(w) === 20 ? 'boss2' : 'boss3', 1], ['grunt', 2]]]; const e = M.eq(w); return D.waveKind(w).boss ? D.WAVE_SETS[e] : o(st, e); });
  wrap(D, 'bossKey', (o, [st, w]) => o(st, bossW(w))); wrap(D, 'bossName', (o, [st, w]) => o(st, bossW(w))); wrap(D, 'monArt', (o, [st, k, w]) => o(st, k, id() === 'rush' ? 10 : Math.min(30, M.eq(w))));
  const stMul = () => { const g = M.G, st = g ? g.stage : 0; return D.STAGES[st].mul * ((D.DICE_SMUL || [])[st] || 1); }, stAtk = () => D.STAGES[M.G ? M.G.stage : 0].atk;
  wrap(D, 'waveMul', (o, [w]) => { const m = id(); if (m === 'tower') return o(w) / stMul() * M.towMul(w, 0) * M.towWK(w, 'hp'); if (m === 'daily') return o(w) * M.V.dailyHp; const k = 1 / stMul(); if (m === 'rush') return M.V.rushHp[w - 1] * D.ECO_K * k / ((D.WAVE_HPX || [])[w] || 1) / ((D.BOSS_HPX || [])[M.G.stage] || 1) / [1, 1.3, 1.7][(w - 1) % 3]; return o(Math.min(30, w)) * Math.pow(M.V.endG, Math.max(0, w - 30)) * k * Math.min(1, M.V.end0 + (1 - M.V.end0) * w / 20); });
  wrap(D, 'waveAtk', (o, [w]) => { const m = id(); if (m === 'tower') return o(w) / stAtk() * M.towMul(w, 1) * M.towWK(w, 'atk'); if (m === 'daily') return o(w); const k = 1 / stAtk(); if (m === 'rush') return M.V.rushAt[w - 1] * D.ECO_A * k / ((D.WAVE_ATX || [])[w] || 1); return o(Math.min(30, w)) * Math.pow(M.V.endA, Math.max(0, w - 30)) * k; });
  wrap(D, 'waveOrig', (o, [K, st, df]) => { const m = id(); if (m === 'rush') return 0; if (m === 'tower') return Math.round(o(K, st, df) * 0.5); if (m === 'daily') return o(K, st, df); const w = M.G ? M.G.wave : 1, f = w > 60 ? 4 : w > 30 ? 3.5 : 3; return Math.round((K.boss ? D.ORIG_WAVE.boss : K.judge ? D.ORIG_WAVE.judge : 0) * f * M.pathMul(w)); });
  if (root.DiceRule) wrap(root.DiceRule, 'params4', (o, a) => { const r = o(...a); if (tw('jack')) r.JACK4 *= 3; return r; });

  /* ── 판(Game)에 거는 고리 */
  const pre = (k, f) => { const old = P[k]; P[k] = function (...a) { if (this.mode) { M.cur = this.mode; M.G = this; } else if (M.cur) { M.cur = null; M.G = null; } return f.call(this, old, a); }; };
  const cap0 = Object.getOwnPropertyDescriptor(P, 'cap').get; Object.defineProperty(P, 'cap', { get() { return cap0.call(this) - (this.mode && this.mode.tw && this.mode.tw.includes('camp') ? 1 : 0); }, configurable: true });
  pre('odds', function (o, a) { const v = o.apply(this, a); return this.mode && tw('elite') ? v * 2 : v; });
  pre('rollCost', function (o, a) { const v = o.apply(this, a); return this.mode && v > 0 && tw('cost') ? v + 3 : v; });
  /* 체크포인트로 시작한 첫 준비: 굴림 값이 오르지 않음 */
  pre('rollCost', function (o, a) { const md = this.mode; if (!md || md.fx !== this.wave) return o.apply(this, a); const n = this.scrWave; this.scrWave = Math.min(1, n); const v = o.apply(this, a); this.scrWave = n; return (n ? Math.max(0, v - D.DICE_STEP) : v) * (md.fk || 1); });
  const fkOn = g => g.mode && g.mode.fk > 1 && g.mode.fx === g.wave && g.phase === 'prep';
  pre('rollGrade', function (o, a) { let v = o.apply(this, a); if (fkOn(this)) for (let i = 1; i < M.CK.gd; i++) v = Math.max(v, o.apply(this, a)); return v; });
  pre('rollDice', function (o, a) { const md = this.mode, c = md && md.id === 'endless' ? this.rollCost() : 0, r = o.apply(this, a); if (md && md.id === 'endless' && r && r.ok) { md.sp = (md.sp || 0) + c; md.sn = (md.sn || 0) + 1; } return r; });
  pre('canNudge4', function (o, a) { return this.mode && tw('lock') ? 'mode' : o.apply(this, a); });
  pre('stats', function (o, a) { const s = o.apply(this, a); if (this.mode && tw('fest') && a[0].fam === this.mode.fam) { s.hp = Math.round(s.hp * 1.35); s.atk = Math.round(s.atk * 13.5) / 10; } if (this.mode && tw('frail')) s.hp = Math.round(s.hp * 0.88); if (this.mode && tw('dull')) s.atk = Math.round(s.atk * 9) / 10; const tc = (this.mode || M.CAMP) && M.tac(this); if (tc && (tc.k === 'van' ? tc.id === a[0].id : M.isMel(a[0]) === (tc.k === 'mel'))) { const v = 1 + M.tacV(tc.k); s.hp = Math.round(s.hp * v); s.atk = Math.round(s.atk * v * 10) / 10; } return s; });
  pre('addUnit', function (o, a) { const u = o.apply(this, a); const S = this.stat; if (u.g >= 3) S['g' + u.g] = (S['g' + u.g] || 0) + 1; if (this.mode && tw('vet')) u.lv = 3; if (this.mode && this.mode.fk > 1 && this.mode.fx === this.wave && this.phase === 'prep') u.lv = Math.max(u.lv, Math.round(this.mode.fk * M.CK.lvK)); return u; });
  /* 도전 · 토벌: 넛지가 이미 가득 찬 채 꽝이 나오면 버려지던 한 점을 골드로(넛지를 아끼는 방식이 손해만 보던 원인). 넛지가 없는 날(묶인 넛지)은 빼고 */
  pre('rollDice4', function (o, a) { const n0 = this.np || 0, r = o.apply(this, a), v = M.npG(id()); if ((this.mode ? id() !== 'endless' || M.V.endTac : M.CAMP) && v && !tw('lock') && r && r.ok && n0 >= this.npNeed() && this.roll.same < 2) { this.gold += v; this.emit({ t: 'gain', i: -1, k: 'gold', v }); } return r; });
  pre('mkMon', function (o, a) { const m = o.apply(this, a); if (!this.mode || !m) return m; const L = this.mode.lg && M.LG[this.mode.lg];
    if (tw('fast')) m.spf = (m.spf || 1) * 1.3; if (tw('swift')) m.as *= 1.2; if (tw('armor')) m.arm = 1 - (1 - (m.arm || 0)) * 0.85; if (tw('boss') && (m.boss || this.kind().judge)) m.atk *= 1.35;
    if (L) { if (L.spd) m.spf = (m.spf || 1) * L.spd; if (L.as) m.as *= L.as; if (L.atk) m.atk *= L.atk; if (L.arm) m.arm = 1 - (1 - (m.arm || 0)) * (1 - L.arm); } return m; });
  pre('startBattle', function (o, a) { const r = o.apply(this, a); if (r.ok && !this.mode && M.CAMP) for (const q of this.queue) q.hp = Math.max(1, Math.round(q.hp * M.V.campHp)); if (!r.ok || !this.mode) return r; const L = this.mode.lg && M.LG[this.mode.lg], hp = (tw('tough') ? 1.2 : 1) * ((L && L.hp) || 1), hd = tw('horde') && !this.kind().boss, x = hd ? 2 : (L && L.cnt) || 1;
    for (const q of this.queue) q.hp = Math.max(1, Math.round(q.hp * hp * (hd && !D.MON[q.k].boss ? 0.5 : 1)));
    if (x > 1) { const E = this.queue.filter(q => !D.MON[q.k].boss && !q.lead), n = Math.round(E.length * (x - 1)), add = []; for (let i = 0; i < n; i++) { const q = E[Math.floor(i * E.length / n)]; add.push(Object.assign({}, q, { at: q.at + 0.35, y: Math.max(-1, Math.min(1, -q.y * 0.8)) })); } this.queue = this.queue.concat(add).sort((p, q) => p.at - q.at); }
    return r; });
  pre('winWave', function (o, a) { const w = this.wave, K = this.kind(w), S = this.stat; S.kill = (S.kill || 0) + this.mons.filter(m => m.dead && !m.esc).length; S.waves = (S.waves || 0) + 1; if (!this.escaped) S.clean = (S.clean || 0) + 1; if (K.boss) S.boss = (S.boss || 0) + 1; else if (K.judge) S.judge = (S.judge || 0) + 1;
    o.apply(this, a); const md = this.mode; if (!md) return;
    if (tw('nudge')) this.np = this.npNeed();
    if (this.phase !== 'prep') return;
    if (md.id === 'rush') { this.stage = Math.floor((this.wave - 1) / 3); this.gold += M.V.rushWg; if (this.reward) this.reward.gold += M.V.rushWg; if (!this.shop || this.wave % 2 === 0) this.rollShop(); }
    if (K.judge && !K.boss && md.id !== 'rush' && md.id !== 'map' && (md.id !== 'endless' || M.V.endRoad)) M.road(this);   /* 2026-12-28 오너: 길목 카드는 무한 원정에서 빼고 도전 지도의 쉼터 칸(js/map5.js)에만 */
    if (md.id === 'endless') { const st = M.endBoss(this.wave).st; if (K.boss) { const pp = M.PT.on && M.pathOf(w); if (pp) { const R = M.PT.rw[pp.tier]; R.give(this); if (this.reward) this.reward.pt = R.s; } if (M.PT.on) this.pending.push({ type: 'path', opts: M.pathOpts(this) }); else this.stage = st; md.lg = null; const ks = Object.keys(M.LG).filter(k => !md.lgs.slice(-2).includes(k)), op = []; while (op.length < 3) op.push(ks.splice((this.rnd() * ks.length) | 0, 1)[0]); this.pending.push({ type: 'legion', opts: op }); } } });
  pre('finish', function (o, a) { const S = this.stat; if (!a[0]) S.kill = (S.kill || 0) + this.mons.filter(m => m.dead && !m.esc).length; return o.apply(this, a); });
  pre('resolve', function (o, a) { const p = this.pending[0]; if (p && p.type === 'road') { const k = p.opts[a[0] || 0] || p.opts[0], E = M.RD[k]; this.pending.shift(); this.lastRoad = { k, s: E.can(this) ? E.go(this) : '' }; this.emit({ t: 'road', k, s: this.lastRoad.s }); return; }
    if (p && p.type === 'path') { const q = p.opts[a[0] || 0] || p.opts[0], md = this.mode; this.pending.shift(); (md.path || (md.path = {}))[Math.floor((this.wave - 1) / 10)] = { st: q.st, tier: q.tier }; this.stage = q.st; this.emit({ t: 'path', st: q.st, tier: q.tier }); return; }
    if (!p || p.type !== 'legion') return o.apply(this, a); const k = p.opts[a[0] || 0] || p.opts[0]; this.pending.shift(); this.mode.lg = k; this.mode.lgs.push(k); this.emit({ t: 'legion', k }); M.LG[k].give(this); });
  pre('resolve', function (o, a) { const r = o.apply(this, a), md = this.mode; if (M.CK.on && md && md.id === 'endless' && this.phase === 'prep' && this.wave > 1 && this.wave % 10 === 1 && md.cw !== this.wave && !this.pending.length) { md.cw = this.wave; md.ck = M.ckSnap(this); if (M.onCk) M.onCk(this, md.ck); delete md.ck; } return r; });
  /* 이미 받은 웨이브(체크포인트로 되풀이하는 구간)의 기원석은 0 */
  wrap(D, 'waveOrig', (o, a) => { const md = M.cur, w = M.G ? M.G.wave : 1; return md && md.id === 'endless' && md.pw && w <= md.pw ? 0 : o(...a); });
  pre('startBattle', function (o, a) { const md = this.mode, r = o.apply(this, a); if (r && r.ok && md && md.re && !md.rb) { md.rb = 1; const S = this.stat, R = S._r || (S._r = {}); for (const k in S) if (typeof S[k] === 'number') R[k] = S[k]; const V = {}; for (const k in R) V[k] = R[k]; S._r = V; } return r; });
  pre('save', function (o, a) { const s = o.apply(this, a); if (!s || !this.mode) return s; const j = JSON.parse(s); j.mode = this.mode; return JSON.stringify(j); });
  pre('kind', function (o, a) { return o.apply(this, a); });
  const load0 = Game.load; Game.load = (str, meta) => { M.cur = null; M.G = null; const g = load0(str, meta); if (g.mode) { g.waves = M.wavesOf(g.mode); M.cur = g.mode; M.G = g; } return g; };
  M.off = () => { M.cur = null; M.G = null; };

  /* ── 임무 · 업적. v = 모은 수(A = 계정 기록 META.md5) · 칸 = [목표, 기원석, 인장] */
  const T = (id, cat, ic, name, d, v, st) => ({ id, cat, ic, name, d, v, st }), cnt = k => A => A.c[k] || 0;
  M.CATS = [['fight', '전투'], ['call', '소환'], ['grow', '성장'], ['trip', '원정'], ['exp', '탐험']];
  M.ACH = [
    T('kill', 'fight', 'a_6', '사냥꾼', '몬스터 {n}마리 처치', cnt('kill'), [[100, 10], [500, 20], [2000, 40], [8000, 80], [30000, 150]]),
    T('boss', 'fight', 'a_7', '왕을 쓰러뜨린 자', '보스 {n}번 처치', cnt('boss'), [[1, 10], [10, 25], [40, 50], [150, 100, 2]]),
    T('judge', 'fight', 'c_12', '심판을 넘어서', '심판 웨이브 {n}번 승리', cnt('judge'), [[3, 10], [20, 25], [80, 50], [250, 100]]),
    T('clean', 'fight', 'a_3', '철벽 성문', '하나도 놓치지 않고 {n}웨이브 승리', cnt('clean'), [[10, 10], [80, 30], [300, 60], [1000, 120]]),
    T('close', 'fight', 'a_2', '벼랑 끝 승리', '목숨 1로 판을 {n}번 완주', cnt('close'), [[1, 20], [5, 50]]),
    T('mono', 'fight', 'a_9', '한 깃발 아래', '한 계열만 데리고 {n}번 완주', cnt('mono'), [[1, 30], [3, 60], [10, 120, 1]]),
    T('pair', 'call', 'a_4', '짝을 부르는 손', '같은 그림 2개를 {n}번', cnt('pair'), [[30, 10], [200, 20], [1000, 50], [4000, 100]]),
    T('jack', 'call', 'a_10', '잭팟', '같은 그림 3개를 {n}번', cnt('jack'), [[1, 10], [15, 25], [60, 60], [250, 120, 2]]),
    T('nudge', 'call', 'a_11', '밀어붙이기', '넛지를 {n}번 성공', cnt('nudge'), [[5, 10], [50, 25], [250, 60], [1000, 120]]),
    T('leg', 'call', 'a_13', '전설을 부르다', '전설 유닛 {n}명 소환', cnt('leg'), [[1, 20], [10, 50], [50, 120]]),
    T('myth', 'call', 'a_12', '신화의 시작', '신화 유닛 {n}명 소환', cnt('myth'), [[1, 40], [5, 80, 1], [20, 150, 2]]),
    T('seen', 'call', 'c_11', '도감 수집가', '도감에 유닛 {n}종 기록', A => A.x.seen, [[10, 10], [30, 25], [60, 50], [100, 90], [150, 150, 3]]),
    T('star2', 'grow', 'c_15', '전직의 길', '2성 전직 {n}번', cnt('star2'), [[5, 10], [50, 25], [250, 60], [1000, 120]]),
    T('star3', 'grow', 'a_15', '완성된 용사', '3성 전직 {n}번', cnt('star3'), [[1, 15], [20, 40], [100, 80], [400, 150]]),
    T('abs', 'grow', 'c_14', '힘을 삼키는 자', '흡수 {n}번', cnt('abs'), [[10, 10], [150, 25], [800, 60], [3000, 120]]),
    T('tree', 'grow', 'a_14', '뻗어 가는 나무', '성장 트리 {n}칸 열기', A => A.x.tree, [[5, 10], [20, 25], [50, 50], [90, 100], [140, 150, 2]]),
    T('mast', 'grow', 'a_1', '계열의 스승', '계열 숙련을 모두 더해 Lv {n}', A => A.x.mast, [[3, 15], [15, 40], [30, 80], [50, 150, 2]]),
    T('book', 'grow', 'b_13', '빠짐없는 기록', '도감에 적 · 아이템 · 코어 {n}가지 기록', A => A.x.book, [[15, 10], [35, 30], [55, 60], [75, 120, 2]]),
    T('bstar', 'trip', 'b_14', '보스의 별', '도감에서 보스 별 {n}개 모으기', A => A.x.bstar, [[4, 10], [12, 40], [24, 80, 1], [36, 150, 3]]),
    T('clear', 'trip', 'b_15', '세 땅의 주인', '스테이지 · 난이도 {n}곳 깨기', A => A.x.clears, [[1, 10], [3, 30], [6, 60], [9, 150, 3]]),
    T('daily', 'trip', 'b_8', '날마다 도전', '오늘의 도전을 {n}일 완주', cnt('daily'), [[1, 10], [5, 40], [15, 80], [40, 150, 2]]),
    T('rush', 'trip', 'b_9', '토벌대장', '한 주에 토벌 보스 {n}마리', A => A.rbest || 0, [[3, 20], [6, 50], [9, 120, 3]]),
    T('end', 'trip', 'b_10', '끝없는 길', '무한 원정 {n}웨이브 돌파', A => A.ebest || 0, [[10, 20], [20, 30], [30, 50], [50, 100], [70, 150, 2]]),
    T('tower', 'trip', 'e_0', '탑을 오르는 자', '시련의 탑 {n}층 돌파', A => A.tfl || 0, [[5, 20], [10, 40], [20, 80, 1], [30, 150, 3]]),
    T('mis', 'trip', 'b_12', '성실한 용병', '오늘의 임무 {n}개 끝내기', cnt('mis'), [[3, 10], [20, 30], [60, 60], [150, 120]]),
    /* v8.37 탐험 묶음(탐험이 열린 계정에만 보임): 구역 · 신화 대원 · 각성 · 무기 강화 · 상자. 뒤쪽 단계는 성장 트리를 다 연 뒤에 닿으므로 트리 속도에는 거의 안 닿음 */
    T('xzone', 'exp', 'a_0', '먼 길', '탐험 {n}구역까지 열기', A => A.x.xz, [[10, 8], [30, 25], [60, 33], [100, 58, 2], [150, 67, 3]]),
    T('xmyth', 'exp', 'c_6', '신화의 탐험대', '신화 대원 {n}명 모으기', A => A.x.xm, [[1, 17], [3, 42, 1], [6, 67, 2]]),
    T('xawk', 'exp', 'rr_comet', '깨어난 힘', '대원 각성을 모두 더해 {n}단계', A => A.x.xa, [[3, 8], [15, 25], [40, 33], [80, 50, 1], [120, 58, 2]]),
    T('xfg', 'exp', 'c_2', '벼려진 무기', '무기 강화를 모두 더해 +{n}', A => A.x.xf, [[10, 17], [60, 25], [150, 33, 1], [250, 50, 1], [360, 42, 3]]),
    T('xbox', 'exp', 'b_13', '길에서 주운 것', '탐험 상자 {n}개 모으기', A => A.x.xb, [[10, 8], [60, 17], [250, 25], [1000, 58, 1]]),
  ];
  M.catsOf = META => M.CATS.filter(([k]) => k !== 'exp' || !!(META.exp && META.exp.open && root.EXP5 && root.EXP5.on));
  /* 업적 기원석 = 표의 60%(5 단위) — 트리 전체 값(약 20,000)의 15% 안쪽에 머물게 */ for (const a of M.ACH) for (const s of a.st) s[1] = Math.max(5, Math.round(s[1] * 0.6 / 5) * 5);
  M.MIS = [['kill', 'a_6', '몬스터 {n}마리 처치', 80, 10], ['pair', 'a_4', '같은 그림 2개 {n}번', 12, 8], ['nudge', 'a_11', '넛지 {n}번 성공', 4, 8], ['abs', 'c_14', '흡수 {n}번', 8, 8], ['star2', 'c_15', '2성 전직 {n}번', 3, 10], ['star3', 'a_15', '3성 전직 {n}번', 1, 12], ['clean', 'a_3', '놓친 적 없이 {n}웨이브', 8, 10], ['judge', 'c_12', '심판 웨이브 {n}번 승리', 2, 12], ['waves', 'c_10', '웨이브 {n}번 승리', 12, 8]];
  if (D.PL && D.PL.on) M.MIS.push(['put', 'p_7', '놓는 아이템 {n}개 사기', 3, 10]);
  M.missions = day => { const r = rng(day * 31 + 5), L = M.MIS.map((x, i) => i), o = []; while (o.length < 3) o.push(L.splice((r() * L.length) | 0, 1)[0]); return o; };
  M.acct = META => { const A = META.md5 || (META.md5 = {}); A.c = A.c || {}; A.got = A.got || {}; return A; };
  /* 하루 · 한 주가 바뀌면 새로(META를 읽을 때마다 부름) */
  M.roll = (META, now) => { const A = M.acct(META), d = M.day(now), w = M.week(d); if (A.day !== d) { A.day = d; A.base = Object.assign({}, A.c); A.mgot = [0, 0, 0]; A.dwin = 0; A.dbest = 0; A.dtry = 0; } if (A.week !== w) { A.week = w; A.rgot = 0; A.rwk = 0; }
    A.x = { seen: Object.keys(META.seen || {}).length, tree: Object.keys(META.nodes || {}).filter(k => META.nodes[k] && k.indexOf('m_') !== 0).length, mast: Object.keys(META.nodes || {}).filter(k => k.indexOf('m_') === 0).reduce((s, k) => s + (+META.nodes[k] || 0), 0), clears: Object.values(META.prog || {}).reduce((s, v) => s + v, 0) };
    { const E = META.exp || {}, on = E.open && root.EXP5 && root.EXP5.on, V = o => Object.values(o || {}).reduce((s, v) => s + (+v || 0), 0); A.x.xz = on ? +E.z || 1 : 0; A.x.xm = on ? Object.values(E.rec || {}).filter(r => r && r.g >= 4).length : 0; A.x.xa = on ? V(E.aw) : 0; A.x.xf = on ? V(E.fg) : 0; A.x.xb = on ? +E.cnt || 0 : 0; }
    { const c = META.cx || {}, L = o => Object.keys(o || {}).filter(k => o[k] > 0), bs = L(c.m).filter(k => /_(mid|boss\d?)$/.test(k)); A.x.book = L(c.m).length + L(c.i).length + L(c.c).length; A.x.bstar = bs.reduce((s, k) => s + [1, 5, 20].filter(v => c.m[k] >= v).length, 0); } return A; };
  /* 판 기록(G.stat)에서 늘어난 만큼만 계정에 더함 — 저장했다 이어 해도 두 번 세지 않게 마지막 값을 stat._r 에 같이 저장 */
  const SK = { kill: 'kill', boss: 'boss', judge: 'judge', clean: 'clean', waves: 'waves', dsame2: 'pair', dsame3: 'jack', nudgeHit: 'nudge', star2: 'star2', star3: 'star3', absorb: 'abs', put: 'put', g3: 'leg', g4: 'myth' };
  M.record = (META, G) => { const A = M.roll(META), S = G.stat, R = S._r || (S._r = {}); if (G.mode && G.mode.re && !G.mode.rb) return A; for (const k in SK) { const v = S[k] || 0, d = v - (R[k] || 0); if (d > 0) A.c[SK[k]] = (A.c[SK[k]] || 0) + d; R[k] = v; } return A; };
  const pay = (META, R) => { if (root.TREE5 && root.TREE5.gain) root.TREE5.gain(META, R); else { META.orig = (META.orig || 0) + (R.orig || 0); META.mark = (META.mark || 0) + (R.mark || 0); } };
  M.pay = pay;
  /* 웨이브 승리 때: 모드 보상(바로 받음) → 보상 창에 보일 { orig, mark, t } */
  M.onWave = (META, G, w) => { const A = M.record(META, G), md = G.mode; if (!md) return null; let o = 0, k = 0, t = '';
    if (md.id === 'rush') { A.rwk = Math.max(A.rwk || 0, w); A.rbest = Math.max(A.rbest || 0, w); if (md.week === A.week && w > (A.rgot || 0)) { A.rgot = w; o = M.RUSH_ORIG[w - 1]; k = M.RUSH_MARK[w] || 0; t = '이번 주 첫 토벌'; } }
    if (md.id === 'endless') { if (A.eck) A.eck.pw = Math.max(A.eck.pw || 0, w); const b0 = A.ebest || 0; if (w > b0) { A.ebest = w; if (M.END_STEP.includes(w)) { k = 2; t = '새 기록 ' + w + '웨이브'; } } }
    if (md.id === 'daily' && md.day === A.day) { A.dbest = Math.max(A.dbest || 0, w); if (w === M.DAILY_W && !A.dwin) { A.dwin = 1; A.c.daily = (A.c.daily || 0) + 1; o = M.dailyBonus(A.x.clears); k = 1; t = '오늘의 첫 완주'; } }
    if (md.id === 'tower' && w === M.TOWW && md.fl > (A.tfl || 0)) { const R = M.towRew(md.fl); A.tfl = md.fl; A.ttry = 0; o = R.orig; k = R.mark; t = md.fl + '층 첫 돌파'; }
    if (o || k) { pay(META, { orig: o, mark: k }); md.eo = (md.eo || 0) + o; md.ek = (md.ek || 0) + k; } return o || k ? { orig: o, mark: k, t } : null; };
  M.onEnd = (META, G, win) => { const A = M.record(META, G); if (win) { if (G.lives === 1) A.c.close = (A.c.close || 0) + 1; if (G.units.length >= 3 && G.units.every(u => u.fam === G.units[0].fam)) A.c.mono = (A.c.mono || 0) + 1; } return A; };
  M.misOf = A => M.missions(A.day).map((i, q) => { const m = M.MIS[i], v = Math.max(0, (A.c[m[0]] || 0) - ((A.base || {})[m[0]] || 0)); return { q, ic: m[1], name: m[2].replace('{n}', m[3]), v: Math.min(v, m[3]), n: m[3], orig: m[4], got: !!A.mgot[q], ok: v >= m[3] && !A.mgot[q] }; });
  M.achOf = (A, a) => { const g = A.got[a.id] || 0, max = g >= a.st.length, s = a.st[Math.min(g, a.st.length - 1)], v = a.v(A); return { a, g, max, v, n: s[0], orig: s[1], mark: s[2] || 0, ok: !max && v >= s[0] }; };
  M.ready = META => { const A = M.roll(META); return M.misOf(A).filter(m => m.ok).length + M.ACH.filter(a => M.achOf(A, a).ok).length; };
  M.takeMis = (META, q) => { const A = M.roll(META), m = M.misOf(A)[q]; if (!m || !m.ok) return null; A.mgot[q] = 1; A.c.mis = (A.c.mis || 0) + 1; const r = { orig: m.orig, mark: 0 }; pay(META, r); return r; };
  M.takeAch = (META, id2) => { const A = M.roll(META), s = M.achOf(A, M.ACH.find(a => a.id === id2)); if (!s.ok) return null; A.got[id2] = s.g + 1; const r = { orig: s.orig, mark: s.mark }; pay(META, r); return r; };
  /* 열리는 때: 도전 = 숲 쉬움 · 토벌 = 숲 보통 · 무한 · 탑 = 동굴 쉬움(v8.02에서 탑을 황야 쉬움 → 동굴 쉬움으로 당김: 6~17판째에 새로 깨는 것이 없던 구간을 층으로 채움) */
  M.OPEN = { daily: ['숲 쉬움을 깨면 열려요', p => (p.meadow || 0) >= 1], rush: ['숲 보통을 깨면 열려요', p => (p.meadow || 0) >= 2], endless: ['동굴 쉬움을 깨면 열려요', p => (p.snow || 0) >= 1], tower: ['동굴 쉬움을 깨면 열려요', p => (p.snow || 0) >= 1] };
  M.isOpen = (META, id2) => M.OPEN[id2][1](META.prog || {});
})(typeof window !== 'undefined' ? window : globalThis);
