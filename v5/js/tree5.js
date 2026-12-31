// 복권 바운드 — 성장 트리 2판(오너 2026-12-25 "금방 달성되고 종류도 없다"): 새 칸 95개 + 그 칸들의 규칙 + 보스 인장.
//   끄기 = 주소 ?tree=old · 노드 TREE=old · 코드 D.TREE2 = 0(이 파일이 하는 일이 모두 없어지고 옛 74칸만 남음)
//   칸을 늘리거나 값을 바꾸는 곳은 이 파일 하나. 자리(x · y)는 tools/tree_layout5.js 가 계산해 js/tree5pos.js 에 적음(칸을 더하면 다시 돌림)
//   재화: 기원석 META.orig(옛 그대로) · 보스 인장 META.mark — 캠페인 보스 웨이브 승리(처음 +2 · 다시 +1), 모드 보상은 TREE5.gain
(function (root) {
  const D = root.D5; if (!D || !root.Game5 || root.TREE5) return;
  if (D.TREE2 == null) D.TREE2 = (root.location && /[?&]tree=old/.test(root.location.search)) || (typeof process !== 'undefined' && process.env && process.env.TREE === 'old') ? 0 : 1;
  const API = root.TREE5 = {
    gain(META, r) { if (r.orig) META.orig = (META.orig || 0) + r.orig; if (r.mark) META.mark = (META.mark || 0) + r.mark; },
    /* 옛 저장 옮기기(한 번): 칸 이름은 그대로라 연 칸 · 기원석은 손대지 않음. 이미 잡은 보스 몫의 인장만 채워 줌(그 스테이지 · 난이도에서 이긴 보스 웨이브마다 2) */
    migrate(META) { if (META.t2v || !D.TREE2) return 0; let n = 0;
      D.STAGES.forEach((St, i) => D.DIFF.forEach((Df, d) => { const w = Math.max(((META.reach || {})[St.id + ':' + d]) || 0, ((META.prog || {})[St.id] || 0) > d ? Df.waves : 0); n += Math.floor(w / 10) * 2; }));
      META.mark = (META.mark || 0) + n; META.t2v = 1; return n; },
    onWave(META, G) { if (G.reward && G.reward.mark) this.gain(META, { mark: G.reward.mark }); },
    onEnd(META, G) { const R = G.result || {}; if (G.phase === 'win') this.onWave(META, G); else { if (R.lesson) this.gain(META, { orig: R.lesson }); const n = this.first3(META, G); if (n) { this.gain(META, { orig: n }); R.orig = (R.orig || 0) + n; } } },
    /* 2026-12-26 v7.87 첫 걸음: 성장 트리를 아직 안 연 계정이 본편에서 지면 가진 기원석을 3까지 채워 줌(봉인 해제 1 + 추가 목숨 2). 처음 하는 사람은 첫 판의 59~85%가 기원석 0으로 끝나 성장을 시작도 못 했음. 봉인을 열면 끝 — 모아 둘 수 없음 */
    first3(META, G) { return G.mode || G.quit && G.wave <= 1 || (META.nodes || {}).seal ? 0 : Math.max(0, 3 - (META.orig || 0)); }
  };
  if (!D.TREE2) return;
  const FN = { knight: '기사', fire: '불', frost: '서리', mech: '기계', storm: '번개', sword: '검객' };
  /* 계열마다 다른 것: [특성 이름, 특성 설명 Ⅰ, Ⅱ, 각성 이름, 각성 설명, 대각성 설명] */
  const FX = {
    knight: ['두꺼운 갑옷', '기사 생명력 +8%', '기사 생명력 +10% 더', '성벽', '전투 시작 때 기사마다 최대 생명력 12% 보호막', '기사가 살아 있으면 모든 아군이 받는 피해 −8%'],
    fire:   ['번지는 불', '불 유닛의 범위 피해 +12%', '불 유닛의 범위 피해 +15% 더', '잔불 폭발', '불 유닛이 적을 처치하면 둘레가 폭발(공격력 100%)', '잔불 폭발이 공격력 200% · 더 넓게'],
    frost:  ['얼음 시계', '서리 유닛 스킬이 12% 빨리 돌아옴', '서리 유닛 스킬이 12% 더 빨리 돌아옴', '빙결', '서리 공격 10%로 적을 0.5초 얼림(보스는 느려짐)', '얼거나 느려진 적이 받는 피해 +10%'],
    mech:   ['빠른 톱니', '기계 공격 속도 +6%', '기계 공격 속도 +8% 더', '이중 발사', '기계 유닛이 5번째 공격마다 한 발 더(60%)', '이중 발사가 3번째 공격마다'],
    storm:  ['번개 시계', '번개 유닛 스킬이 12% 빨리 돌아옴', '번개 유닛 스킬이 12% 더 빨리 돌아옴', '갈래 번개', '번개 공격 20%로 옆 적에게 튐(공격력 50%)', '갈래 번개가 35%로 · 두 명에게'],
    sword:  ['날 세우기', '검객 공격력 +6%', '검객 공격력 +8% 더', '마무리', '생명력 30% 아래인 적에게 검객 피해 +30%', '검객이 적을 처치하면 3초 동안 공격 속도 +30%'],
  };
  Object.assign(D.TREE_SEC, { fam: { name: '계열', col: '#e58a5a' }, boss: { name: '보스', col: '#e0605a' }, trip: { name: '탐험', col: '#67d3d8' } }); D.TREE_SEC.lot.name = '주사위';
  const T = D.TREE, by = {}; for (const n of T) by[n.id] = n;
  const N = (id, sec, name, d, c, req, img, o) => { const n = Object.assign({ id, sec, name, d, c, req, x: 0, y: 0, ic: {}, img, t2: 1 }, o || {}); if (n.m && (D.TREE_FIX || {}).zd4) n.m = { 12: 18, 14: 20, 16: 24 }[n.m] || n.m;   /* v8.07 마지막 칸 12개의 인장만 올림: 다 여는 때는 기원석이 아니라 인장이 정함 → 평균 81 → 95판(60판째까지는 그대로) · 옛 값 ?treefix=0 */ T.push(n); by[id] = n; };   /* o: cond 깬 곳 · gate 구역 칸 수 · m 보스 인장 · pips · kind 1 규칙(팔각) 2 각성(육각) */
  // ── 계열 6갈래 × 7칸
  N('zhall', 'etc', '계열의 전당', '여섯 계열의 성장이 열림', 10, 'seal', 'hall', { kind: 1 });
  for (const f of D.FAMS6) { const n = FN[f], X = FX[f], z = i => 'zf_' + f + '_' + i, im = i => 'f_' + f + '_' + i, F = { fam: f };
    N(z(1), 'fam', n + ' 수련', n + ' 유닛의 생명력 · 공격력 +4%', 12, 'zhall', im(1), F);
    N(z(2), 'fam', X[0], X[1], 30, z(1), im(2), { fam: f, cond: 0 });
    N(z(3), 'fam', n + ' 정예병', '웨이브마다 처음 나오는 ' + n + ' 유닛이 Lv +1로 시작', 130, z(1), im(3), { fam: f, cond: 4, kind: 1 });
    N(z(4), 'fam', X[3], '각성: ' + X[4], 110, z(1), im(4), { fam: f, cond: 3, m: 6, kind: 2 });
    N(z(5), 'fam', X[0] + ' Ⅱ', X[2], 210, z(2), im(2), { fam: f, cond: 6, pips: 2 });
    N(z(6), 'fam', n + ' 결속', n + ' 유닛이 3명 이상이면 ' + n + ' 생명력 · 공격력 +10%', 380, z(3), im(6), { fam: f, cond: 7, m: 8, kind: 1 });
    N(z(7), 'fam', X[3] + ' Ⅱ', '대각성: ' + X[5], 640, z(4), im(5), { fam: f, cond: 7, m: 16, kind: 2 }); }
  // ── 보스전
  N('zb1', 'boss', '보스 사냥 Ⅰ', '보스에게 주는 피해 +5%', 20, 'seal', 'b_hunt1', { cond: 0 });
  N('zb2', 'boss', '보스 사냥 Ⅱ', '보스에게 주는 피해 +5% 더', 90, 'zb1', 'b_hunt2', { cond: 3 });
  N('zb3', 'boss', '보스 사냥 Ⅲ', '보스에게 주는 피해 +6% 더', 420, 'zb2', 'b_hunt3', { cond: 7, m: 3 });
  N('zb4', 'boss', '현상금', '보스 웨이브를 이기면 골드 +15', 45, 'zb1', 'b_bounty', { cond: 1 });
  N('zb5', 'boss', '현상금 Ⅱ', '보스 웨이브 골드 +15 더', 190, 'zb4', 'b_sack', { cond: 4 });
  N('zb6', 'boss', '심판의 몫', '심판 웨이브를 이기면 정수 +1', 50, 'zb1', 'b_gavel', { cond: 0 });
  N('zb7', 'boss', '기선 제압', '보스전 첫 8초 동안 받는 피해 −20%', 80, 'zb6', 'b_guard', { cond: 1, kind: 1 });
  N('zb8', 'boss', '약점 간파', '생명력이 절반 아래인 보스에게 피해 +12%', 240, 'zb2', 'b_eye', { cond: 4, m: 3, kind: 1 });
  N('zb9', 'boss', '버팀목', '보스 웨이브에 아군 최대 생명력 +10%', 160, 'zb7', 'b_pillar', { cond: 3 });
  N('zb10', 'boss', '최후의 저항', '보스전에서 모두 쓰러지면 판에 한 번, 생명력 30%로 함께 일어남', 480, 'zb9', 'b_phoenix', { cond: 6, m: 12, kind: 2 });
  N('zb11', 'boss', '인장 수집가', '보스 웨이브를 이길 때마다 보스 인장 +1 더', 320, 'zb5', 'b_case', { cond: 6, m: 6, kind: 2 });
  // ── 주사위(넛지 확률 70/35는 건드리지 않음 — 오너 확정 2026-12-24)
  N('zd1', 'lot', '첫 굴림 할인', '웨이브마다 첫 굴림 값 −2', 15, 'sp_peek', 'd_coin');
  N('zd2', 'lot', '잭팟 상금', '굴려서 잭팟이 나오면 골드 +5', 25, 'zd1', 'd_jack', { cond: 0 });
  N('zd3', 'lot', '잭팟 상금 Ⅱ', '잭팟 상금이 골드 +15로', 150, 'zd2', 'd_jack', { cond: 4, pips: 2 });
  N('zd4', 'lot', '꽝 위로', '꽝이 4번 이어지면 다음 굴림 공짜', (D.TREE_FIX || {}).zd4 || 60, 'zd1', 'd_clover', { cond: 1, kind: 1 });
  N('zd5', 'lot', '결전의 굴림', '보스 웨이브의 첫 굴림이 공짜', 120, 'zd4', 'd_skull', { cond: 3, kind: 1 });
  N('zd6', 'lot', '왕관 주사위', '잭팟의 첫 유닛은 등급을 두 번 뽑아 높은 쪽', 210, 'zd3', 'd_crown', { cond: 4, m: 5, kind: 2 });
  N('zd7', 'lot', '첫 만남', '판에서 처음 나온 유닛이 Lv +2로 시작', 35, 'sp_peek', 'd_egg', { cond: 0, kind: 1 });
  N('zd8', 'lot', '운명의 계단', '12번째로 나오는 유닛마다 등급 +1(열어 둔 등급까지)', 480, 'zd5', 'd_stair', { cond: 7, m: 14, kind: 2 });
  N('zd9', 'lot', '첫 굴림 할인 Ⅱ', '웨이브마다 첫 굴림 값 −2 더', 320, 'zd5', 'd_coin', { cond: 6, pips: 2 });
  // ── 보급
  N('zs1', 'supply', '재도전 보급', '몬스터를 놓친 웨이브 뒤에 골드 +10', 14, 'life1', 's_retry');
  N('zs2', 'supply', '재도전 보급 Ⅱ', '재도전 보급이 골드 +15로', 52, 'zs1', 's_retry', { cond: 3, pips: 2 });
  N('zs3', 'supply', '군자금 Ⅱ', '시작 골드 +10 더', 180, 'gold3', 't_chest', { cond: 2, pips: 3 });
  N('zs4', 'supply', '알뜰한 장부', '웨이브를 끝낼 때마다 골드 +2', 300, 'win2', 's_ledger', { cond: 7 });
  N('zs5', 'supply', '마지막 보루', '목숨이 하나 남으면 아군 공격력 +15%', 130, 'life3', 's_tower', { cond: 4, kind: 1 });
  N('zs6', 'supply', '추가 목숨 Ⅳ', '목숨 +1 더', 560, 'zs5', 't_heart', { cond: 8, m: 12, pips: 4 });
  /* 2026-12-30 오너: 입장 재화 최대 100 → 150 → 200 → 250(js/ent5.js V.up). 뒤 두 칸은 꽤 후반 */
  N('ze1', 'supply', '에너지 창고', '에너지를 150개까지 모아 둠', 120, 'zs2', 'energy', { cond: 3 });
  N('ze2', 'supply', '에너지 창고 Ⅱ', '에너지를 200개까지 모아 둠', 360, 'ze1', 'energy', { cond: 6, m: 6, pips: 2 });
  N('ze3', 'supply', '에너지 창고 Ⅲ', '에너지를 250개까지 모아 둠', 700, 'ze2', 'energy', { cond: 8, m: 12, pips: 3 });
  // ── 유닛
  N('zu1', 'unit', '신병 훈련', '일반 등급 유닛의 생명력 · 공격력 +6%', 40, 'cap1', 'u_dummy', { cond: 0 });
  N('zu2', 'unit', '개전 함성', '전투 첫 4초 동안 아군 공격 속도 +12%', 50, 'zu1', 'u_horn', { cond: 1, kind: 1 });
  N('zu3', 'unit', '급소 훈련', '아군 치명타 확률 +2%p', 70, 'zu1', 'u_target', { cond: 1 });
  N('zu4', 'unit', '급소 훈련 Ⅱ', '아군 치명타 확률 +3%p 더', 250, 'zu3', 'u_target', { cond: 4, pips: 2 });
  N('zu5', 'unit', '깊은 상처', '아군 치명타 피해 배수 +0.2', 420, 'zu4', 'u_dagger', { cond: 7, m: 3 });
  N('zu6', 'unit', '흡수 달인', '웨이브마다 첫 흡수 때 레벨 +1 더', 160, 'cap2', 'u_absorb', { cond: 4, kind: 1 });
  N('zu7', 'unit', '응급 처치', '전투마다 처음 위험해진 아군에게 최대 생명력 15% 보호막', 170, 'zu2', 'u_medic', { cond: 4, kind: 1 });
  N('zu8', 'unit', '별의 불씨', '3성이 되는 순간 레벨 +2', 360, 'zu6', 'u_ember', { cond: 6, m: 6, kind: 2 });
  N('zu9', 'unit', '마지막 한 명', '아군이 하나만 남으면 공격력 +40% · 공격 속도 +20%', 220, 'zu7', 'u_lone', { cond: 5, kind: 1 });
  // ── 상점
  N('zh1', 'shop', '흥정', '정수 4개 이상인 아이템을 사면 정수 1개 돌려받음', 55, 'sreroll', 'h_trade', { cond: 1, kind: 1 });
  N('zh2', 'shop', '첫 손님 선물', '판의 첫 상점이 열릴 때 정수 +2', 30, 'sreroll', 'h_gift', { cond: 0 });
  N('zh3', 'shop', '단골 손님 Ⅱ', '다시 진열 값이 정수 1개를 넘지 않음', 150, 'zh1', 'h_tag', { cond: 4 });
  N('zh4', 'shop', '수집가', '다른 아이템이 4개 이상이면 아군 생명력 · 공격력 +6%', 340, 'zh3', 'h_shelf', { cond: 6, m: 5, kind: 2 });
  // ── 전장 시설(2026-12-26 · 놓는 아이템 js/place5.js 를 키우는 칸 · 보스 인장 쓸 곳). 놓는 아이템을 끄면(?place=0) 같이 없음
  if (!((root.location && /[?&]place=0/.test(root.location.search)) || (typeof process !== 'undefined' && process.env && process.env.PLACE === '0'))) {
    N('zp1', 'shop', '공방 망치', '나무탑 · 허수아비 생명력 +30%', 28, 'zh2', 'p_hammer', { cond: 0 });
    N('zp2', 'shop', '화약통', '지뢰 피해 +30%', 48, 'zp1', 'p_powder', { cond: 1 });
    N('zp3', 'shop', '억센 넝쿨', '가시넝쿨 피해 +35%', 48, 'zp1', 'p_vine', { cond: 1 });
    N('zp4', 'shop', '높은 발판', '나무탑 위 유닛의 공격력 +12%', 130, 'zp1', 'p_tower', { cond: 3 });
    N('zp5', 'shop', '깊은 수렁', '진흙탕에 빠진 적이 받는 피해 +15%', 170, 'zp3', 'p_mud', { cond: 4, kind: 1 });
    N('zp6', 'shop', '이중 뇌관', '지뢰가 터지고 5초 뒤 한 번 더 살아남', 260, 'zp2', 'p_mine', { cond: 4, m: 4, kind: 1 });
    N('zp7', 'shop', '개척자의 짐', '나무탑 · 지뢰 · 넝쿨 중 하나를 가지고 판을 시작', 150, 'zp4', 'p_pack', { cond: 3, m: 3, kind: 1 });
    N('zp9', 'shop', '폭죽 인형', '허수아비가 부서질 때 둘레의 적이 1.2초 기절', 280, 'zp7', 'p_doll', { cond: 6, m: 4, kind: 1 });
    N('zp10', 'shop', '시설 대가', '나무탑 · 지뢰 · 가시넝쿨을 1개씩 더 놓을 수 있음', 520, 'zp6', 'p_master', { cond: 7, m: 14, kind: 2 });
  }
  // ── 코어(Slotbound '앞당긴 선택' · '빛나는 첫 선택' · '빛의 여운')
  N('zk1', 'core', '앞당긴 선택', '코어 고르기가 굴림 1번씩 빨리 옴', 45, 'c_freshen', 'k_glass', { cond: 0, kind: 1 });
  N('zk2', 'core', '빛나는 첫 선택', '첫 코어 선택지에 고급 이상이 꼭 하나 나옴', 90, 'zk1', 'k_gem', { cond: 1, kind: 1 });
  N('zk3', 'core', '빛의 여운', '두 번째 코어 선택지에도 고급 이상이 꼭 하나', 240, 'zk2', 'k_twin', { cond: 4 });
  N('zk4', 'core', '코어 공명', '코어를 고를 때마다 정수 +1', 60, 'zk1', 'k_wave', { cond: 3 });
  N('zk5', 'core', '완성된 장치', '코어 칸을 다 채우면 아군 생명력 · 공격력 +8%', 460, 'zk4', 'k_machine', { cond: 7, m: 14, kind: 2 });
  // ── 탐험(보상 — 캠페인 판에만)
  N('zx1', 'trip', '기원석 탐지', '심판 · 보스 기원석 +5%', 20, 'seal', 'x_compass', { cond: 0 });
  N('zx2', 'trip', '기원석 탐지 Ⅱ', '심판 · 보스 기원석 +5% 더', 80, 'zx1', 'x_compass', { cond: 1, pips: 2 });
  N('zx3', 'trip', '기원석 탐지 Ⅲ', '심판 · 보스 기원석 +5% 더', 320, 'zx2', 'x_compass', { cond: 4, pips: 3 });
  N('zx4', 'trip', '기원석 탐지 Ⅳ', '심판 · 보스 기원석 +5% 더', 800, 'zx3', 'x_compass', { cond: 8, m: 12, pips: 4 });
  N('zx5', 'trip', '패배의 교훈', '판을 져도 기원석 +2, 이긴 웨이브 5개마다 +2 더', 15, 'seal', 'x_map', { kind: 1 });
  N('zx6', 'trip', '남은 금화 환전', '판을 이기면 남은 골드 20마다 기원석 1개(최대 10)', 60, 'zx5', 'x_scale', { cond: 1 });
  N('zx7', 'trip', '첫 발자국', '처음 닿은 심판 · 보스의 기원석이 2배 대신 3배', 40, 'zx1', 'x_step', { cond: 0, kind: 1 });
  /* 2026-12-30 오너 56d: 무한 원정은 1배속으로 시작, 이 칸을 열면 배속 단추로 2배까지(js/ui5.js spOk) */
  N('zx8', 'trip', '빠른 원정', '무한 원정에서 2배속으로 싸울 수 있음', 60, 'zx2', 'boot', { cond: 3, kind: 1, pips: 2 });
  /* 반복 칸(트리를 다 연 뒤에도 기원석 · 인장 쓸 곳): 단계마다 +0.5% · 값 200부터 15씩 · 최대 60단계. 단계 = META.nodes.zinf 숫자 */
  N('zinf', 'trip', '별의 단련', '', 0, 'zx4', 'u_ember', { cond: 8, m: 3, kind: 2, rep: 60 });
  { const n = by.zinf, lv = () => (API.meta && +API.meta.nodes.zinf) || 0; Object.defineProperty(n, 'c', { get: () => 200 + 15 * Math.min(59, lv()), enumerable: true }); Object.defineProperty(n, 'd', { get: () => '모든 아군 생명력 · 공격력 +0.5%씩 (지금 Lv' + lv() + '/60)', enumerable: true }); }
  API.refund = (n, v) => { let g = 0; for (let i = 0; i < (n.rep ? v : 1); i++) g += n.rep ? 200 + 15 * i : n.c; return [g, (n.m || 0) * (n.rep ? v : 1)]; };
  { const dp = n => n.dp != null ? n.dp : (n.dp = n.req ? dp(by[n.req]) + 1 : 0); T.forEach(dp); }
  for (const n of T) if (!n.t2) n.kind = /^(g[1-4]|fate|awake|mast|crest|f_|stand|shield|int$|gate|codex|seal|sreroll)/.test(n.id) ? 1 : 0;
  { const P0 = root.TREE5POS || (typeof require !== 'undefined' ? (() => { try { return require('./tree5pos.js'); } catch (e) { return null; } })() : null); if (P0) for (const n of T) if (P0[n.id]) { n.x = P0[n.id][0]; n.y = P0[n.id][1]; } }

  // ───── 규칙: 엔진(sim5.js)의 함수를 감싼다. 트리 칸이 하나도 없으면 난수 순서까지 옛 판과 같음
  const G = root.Game5.prototype, W = (k, fn) => { const o = G[k]; G[k] = function (...a) { return fn.call(this, o, a); }; };
  const st = g => g.t2 || (g.t2 = { miss: 0, n8: 0, sum: 0, of: 0 }), zf = (g, f, i) => g.has('zf_' + f + '_' + i);
  D.t2init = g => { st(g); if (g.has('zs3')) g.gold += 10; if (g.has('zs6')) g.lives += 1; if (g.has('zk1')) g.scr += 1; if (g.plAdd && g.has('zp7')) { const k = ['tower', 'mine', 'thorn'][(g.rnd() * 3) | 0]; g.items.push(k); g.plAdd(k); } };   /* sim5 constructor 끝에서 부름 */
  D.critMeta = (o => g => { if (o) o(g); g.critAdd = (g.critAdd || 0) + (g.has('zu3') ? 0.02 : 0) + (g.has('zu4') ? 0.03 : 0); g.critXAdd = (g.critXAdd || 0) + (g.has('zu5') ? 0.2 : 0); })(D.critMeta);
  W('save', function (o, a) { const s = o.apply(this, a); if (!s) return s; const j = JSON.parse(s); j.t2 = st(this); return JSON.stringify(j); });
  const uniq = a => new Set(a).size;
  W('stats', function (o, a) { const s = o.apply(this, a), u = a[0], f = u.fam; let hp = 1, atk = 1, as = 1;
    if (zf(this, f, 1)) { hp *= 1.04; atk *= 1.04; } const v = (zf(this, f, 2) ? 1 : 0) + (zf(this, f, 5) ? 1 : 0);
    if (v && f === 'knight') hp *= v > 1 ? 1.18 : 1.08; if (v && f === 'mech') as *= v > 1 ? 1.14 : 1.06; if (v && f === 'sword') atk *= v > 1 ? 1.14 : 1.06;
    if (zf(this, f, 6) && this.units.filter(x => x.fam === f).length >= 3) { hp *= 1.1; atk *= 1.1; }
    if (u.g === 0 && this.has('zu1')) { hp *= 1.06; atk *= 1.06; } if (this.has('zh4') && uniq(this.items) >= 4) { hp *= 1.06; atk *= 1.06; } if (this.has('zk5') && this.cores.length >= 4 + this.diff) { hp *= 1.08; atk *= 1.08; }
    { const z = Math.min(60, +(this.meta || {}).zinf || 0) * 0.005; if (z) { hp *= 1 + z; atk *= 1 + z; } }
    if (hp !== 1) s.hp = Math.round(s.hp * hp); if (atk !== 1) s.atk = Math.round(s.atk * atk * 10) / 10; if (as !== 1) s.as = Math.round(s.as * as); return s; });
  const cdK = (g, u) => u.fam === 'frost' || u.fam === 'storm' ? 1 - 0.12 * ((zf(g, u.fam, 2) ? 1 : 0) + (zf(g, u.fam, 5) ? 1 : 0)) : 1;
  W('startBattle', function (o, a) { const r = o.apply(this, a); if (!r.ok) return r; const boss = !!this.kind().boss, last = this.has('zs5') && this.lives === 1, B = this.t2b = { boss, med: this.has('zu7'), boom: 0 };
    B.guard = this.has('zb7') && boss; B.kn7 = zf(this, 'knight', 7); B.lone = this.has('zu9'); B.cry = this.has('zu2'); B.fr7 = zf(this, 'frost', 7); B.bd = 1 + (this.has('zb1') ? 0.05 : 0) + (this.has('zb2') ? 0.05 : 0) + (this.has('zb3') ? 0.06 : 0); B.weak = this.has('zb8');
    for (const u of this.units) { if (boss && this.has('zb9')) { u.mhp = Math.round(u.mhp * 1.1); u.hp = u.mhp; } if (last) u.atk = Math.round(u.atk * 11.5) / 10; u.sk *= cdK(this, u); u.t2as = 0;
      if (u.fam === 'knight' && zf(this, 'knight', 4)) { u.shd = (u.shd || 0) + u.mhp * 0.12; this.emit({ t: 't2', k: 'wall', u: u.id }); } }
    return r; });
  W('castSkill', function (o, a) { const r = o.apply(this, a), u = a[0], k = cdK(this, u); if (k !== 1 && u.sk > 0) u.sk *= k; return r; });
  const lone = (g, u) => g.t2b && g.t2b.lone && g.units.length > 1 && g.alive().length === 1;
  W('uAs', function (o, a) { let v = o.apply(this, a); const u = a[0], B = this.t2b; if (!B) return v; if (B.cry && this.t < 4) v *= 1.12; if (u.t2as > this.t) v *= 1.3; if (B.lone && lone(this, u)) v *= 1.2; return v; });
  W('hurtM', function (o, a) { let [u, m, dmg, tag, cr] = a; const B = this.t2b; if (!B || m.dead) return o.apply(this, a);
    if (u) { if (m.boss) { dmg *= B.bd; if (B.weak && m.hp < m.mhp * 0.5) dmg *= 1.12; } if (u.fam === 'fire' && tag === 'aoe') dmg *= 1 + (zf(this, 'fire', 2) ? 0.12 : 0) + (zf(this, 'fire', 5) ? 0.15 : 0);
      if (u.fam === 'sword' && m.hp < m.mhp * 0.3 && zf(this, 'sword', 4)) dmg *= 1.3; if (B.fr7 && (m.stun > 0 || m.slow > 0)) dmg *= 1.1; if (B.lone && lone(this, u)) dmg *= 1.4; }
    const r = o.call(this, u, m, dmg, tag, cr);
    if (u && !u.dead && m.dead) {
      if (u.fam === 'sword' && zf(this, 'sword', 7)) u.t2as = this.t + 3;
      if (u.fam === 'fire' && !B.boom && zf(this, 'fire', 4)) { const big = zf(this, 'fire', 7); B.boom = 1; this.emit({ t: 't2', k: big ? 'boom2' : 'boom', m: m.id }); for (const q of this.near(m, big ? 100 : 70)) this.hurtM(u, q, u.atk * (big ? 2 : 1), 'aoe'); B.boom = 0; } }   /* 폭발이 폭발을 부르지 않음 */
    return r; });
  W('unitAttack', function (o, a) { const r = o.apply(this, a), [u, tg] = a; if (!this.t2b) return r;
    if (u.fam === 'mech' && !tg.dead && zf(this, 'mech', 4) && u.n % (zf(this, 'mech', 7) ? 3 : 5) === 0) { this.emit({ t: 't2', k: 'shot', u: u.id, m: tg.id }); this.hurtM(u, tg, u.atk * 0.6); }
    if (u.fam === 'frost' && !tg.dead && zf(this, 'frost', 4) && this.rnd() < 0.1) { if (tg.boss) { tg.slow = Math.max(tg.slow || 0, 1.5); tg.slowV = Math.max(tg.slowV || 0, 20); } else tg.stun = Math.max(tg.stun || 0, 0.5); this.emit({ t: 't2', k: 'ice', m: tg.id }); }
    if (u.fam === 'storm' && zf(this, 'storm', 4)) { const big = zf(this, 'storm', 7); if (this.rnd() < (big ? 0.35 : 0.2)) for (const q of this.near(tg, 140).slice(0, big ? 2 : 1)) { this.emit({ t: 'arc', a: tg.id, b: q.id }); this.hurtM(u, q, u.atk * 0.5, 'bolt'); } }
    return r; });
  W('hurtU', function (o, a) { const [m, u, dmg, roll] = a, B = this.t2b; if (!B) return o.apply(this, a); let d = dmg; if (B.guard && this.t < 8) d *= 0.8; if (B.kn7 && this.units.some(x => x.fam === 'knight' && !x.dead)) d *= 0.92;
    const r = o.call(this, m, u, d, roll);
    if (B.med && !u.dead && u.hp > 0 && u.hp < u.mhp * 0.3) { B.med = false; u.shd = (u.shd || 0) + u.mhp * 0.15; this.emit({ t: 't2', k: 'med', u: u.id }); }
    if (u.dead && B.boss && !st(this).last && this.has('zb10') && !this.units.some(x => !x.dead)) { st(this).last = 1; for (const x of this.units) { x.dead = false; x.hp = Math.max(1, Math.round(x.mhp * 0.3)); x.stun = 0; x.st = null; this.deaths--; this.emit({ t: 'revive', u: x.id }); } this.emit({ t: 't2', k: 'last' }); }
    return r; });
  // 준비 단계
  W('rollCost', function (o, a) { const c = o.apply(this, a); if (!(c > 0) || this.scrWave !== 0) return c; if (this.has('zd5') && this.kind().boss) return 0; return Math.max(1, c - (this.has('zd1') ? 2 : 0) - (this.has('zd9') ? 2 : 0)); });
  const jack = g => { const v = g.has('zd3') ? 15 : g.has('zd2') ? 5 : 0; if (v) { g.gold += v; g.emit({ t: 'gain', i: -1, k: 'gold', v }); } };
  W('rollDice', function (o, a) { const np = this.pending.length, r = o.apply(this, a); if (!r.ok) return r; const S = st(this), n = r.res ? r.res.same : 0;
    if (n >= 3) jack(this); if (n >= 2) S.miss = 0; else if (this.has('zd4') && ++S.miss >= 4) { S.miss = 0; this.freeNext = true; this.emit({ t: 't2', k: 'free' }); }
    const p = this.pending.length > np && this.pending[this.pending.length - 1], cn = this.cores.length;
    if (p && p.type === 'core' && (cn === 0 && this.has('zk2') || cn === 1 && this.has('zk3')) && !p.opts.some(k => 'URL'.includes(D.CORE[k].r || '-'))) { const pool = (D.DICE_CORE_POOL || []).filter(k => 'URL'.includes((D.CORE[k] || {}).r || '-') && !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node))); if (pool.length) p.opts[(this.rnd() * p.opts.length) | 0] = this.pick(pool); }
    return r; });
  W('nudge', function (o, a) { const r = o.apply(this, a); if (r.ok && r.add && r.n >= 3) jack(this); return r; });
  W('diceSummon', function (o, a) { const [f, k, R, op] = a; if (this.has('zd6') && k > 0 && (R.nd ? R.nd.n >= 3 : R.same >= 3)) return o.call(this, f, k, R, Object.assign({}, op, { best2: true })); return o.apply(this, a); });
  W('addUnit', function (o, a) { let [f, g, c] = a; const S = st(this); S.sum++; if (this.has('zd8') && ++S.n8 >= 12) { S.n8 = 0; g = Math.min(Math.max(g, this.maxGrade()), g + 1); }
    const u = o.call(this, f, g, c); const wf = this.wf || (this.wf = {}), el = zf(this, f, 3) && !wf['el_' + f]; if (el) wf['el_' + f] = 1; u.lv += (el ? 1 : 0) + (this.has('zd7') && S.sum === 1 ? 2 : 0); if (u.lv >= D.STAR2[u.g]) this.checkPromo(u); return u; });
  W('absorb', function (o, a) { const r = o.apply(this, a); if (r.ok && this.has('zu6')) { const wf = this.wf || (this.wf = {}), d = this.unit(a[1]); if (!wf.t2ab && d) { wf.t2ab = 1; d.lv++; this.emit({ t: 'lvup', id: d.id, v: 1 }); this.checkPromo(d); } } return r; });
  W('resolve', function (o, a) { const p = this.pending[0], u = p && p.uid && this.unit(p.uid), up = p && p.type === 'promo' && p.to === 3 && u && this.has('zu8'); if (up) u.lv += 2; const r = o.apply(this, a); if (p && p.type === 'core' && this.has('zk4')) { this.ess += 1; this.emit({ t: 'gain', i: -1, k: 'ess', v: 1 }); } return r; });
  W('buy', function (o, a) { const k = this.shop && this.shop.items[a[0]], r = o.apply(this, a); if (r && this.has('zh1') && D.ITEM[k].p >= 4) this.ess += 1; return r; });
  W('rollShop', function (o, a) { const r = o.apply(this, a), S = st(this); if (this.has('zh2') && !S.gift) { S.gift = 1; this.ess += 2; } return r; });
  W('rerollShop', function (o, a) { const r = o.apply(this, a); if (r && this.has('zh3')) this.shop.reroll = Math.min(1, this.shop.reroll); return r; });
  // 웨이브 · 판 끝
  const bonus = g => { const R = g.reward; if (!R || R.t2) return; R.t2 = 1; const K = g.kind(R.wave), S = st(g); let gold = 0, ess = 0;
    if (R.fail && g.has('zs1')) gold += g.has('zs2') ? 15 : 10; if (g.has('zs4')) gold += 2; if (K.boss) gold += (g.has('zb4') ? 15 : 0) + (g.has('zb5') ? 15 : 0); if (K.judge && !K.boss && g.has('zb6')) ess = 1;
    g.gold += gold; R.gold += gold; g.ess += ess; R.ess += ess; if (g.mode) return;
    const first = R.first > 0, o1 = R.orig - R.first; if (o1 > 0) { let add = first && g.has('zx7') ? Math.max(0, Math.round(3 * (R.oR || o1)) - R.orig) : 0; g.origFirst = (g.origFirst || 0) + add; R.first += add; const pc = ['zx1', 'zx2', 'zx3', 'zx4'].filter(k => g.has(k)).length * 0.05; if (pc) { S.of += (R.orig + add) * pc; const n = Math.floor(S.of + 1e-6); S.of -= n; add += n; } R.orig += add; g.orig += add; }
    if (K.boss) { const n0 = g.stat.mk0 || 0, n1 = n0 + (R.wave > (g.reach || 0) ? 2 : 1) + (g.has('zb11') ? 1 : 0); g.stat.mk0 = n1; R.mark = D.markCut(n1) - D.markCut(n0); } };   /* 인장도 20% 줄임: 이 판에서 모은 수 전체에 곱해 반올림한 만큼씩(보스마다 반올림하면 1개짜리가 안 줄거나 0이 됨) */
  W('winWave', function (o, a) { const r = o.apply(this, a); bonus(this); this.t2b = null; return r; });
  W('finish', function (o, a) { const win = a[0]; let n = 0; if (win) { bonus(this); if (!this.mode && this.has('zx6')) { n = Math.min(10, Math.floor(this.gold / 20)); this.reward.orig += n; this.orig += n; } } else if (!this.mode && this.has('zx5') && !(this.quit && this.wave <= 1)) { n = 2 + 2 * Math.floor((this.wave - 1) / 5); this.orig += n; }
    const r = o.apply(this, a); if (win) this.result.swap = n; else this.result.lesson = n; return r; });
})(typeof window !== 'undefined' ? window : globalThis);
