// 마블 디펜스 3 — 준비 · 전투 모드(2026-11-26 사용자 확정 · 슬롯바운드 흐름 참고). 지금 방식(실시간)은 그대로 두고 로비에서 고르는 모드.
//   흐름: 웨이브 몬스터가 판에서 다 없어지면(처치 · 수정 도착) 준비 10초(P.prepTime · [바로 시작]으로 건너뜀) → 다음 웨이브(적은 많이) → 다시 준비
//   [2026-11-26 사용자] 준비 시간 제한 없음 → 10초로 · 전투 중 소환 끄기 설정은 없앰(소환은 늘 됨). 고르는 창(갈래 카드 · 각성)은 준비 시간에만(창이 떠 있는 동안 시계 멈춤) — 전투 중엔 머리 위 '!'
//   성장: 합치기 없음. 아무 캐릭터나 끌어 놓으면 '먹이기' = 레벨 +1(+ 도시락) + 먹힌 캐릭터 계열의 흔적 하나.
//         그 등급의 정해진 레벨(P.thr)에 닿으면 갈래 카드 2장 → 한 등급 오름. 신화(최고)가 된 뒤에도 먹이면 P.awk 레벨마다 각성 카드 3장 중 1장
//   흔적: 계열마다 정해진 흔적 하나(05 확정안 표). 칸 = 등급별 P.slots. 빈 칸 = [받기 · 취소] / 같은 흔적 = 자동 레벨업(Lv3이면 자동으로 레벨로) / 칸이 가득 = [바꾸기 · 레벨로 · 취소]
//         먹힌 캐릭터가 받는 쪽과 같은 계열이면 흔적 대신 '메인 강화'(레벨당 피해 +10%, 최대 3 → 그다음은 자동으로 레벨로)
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const P = {
    thr: [0, 8, 18, 30, 45],          // 보이는 등급 g(1 일반 ~ 4 전설)의 레벨이 thr[g]에 닿으면 다음 등급 갈래 카드
    lvStart: [0, 1, 8, 18, 30, 45],   // 그 등급으로 바로 나온 캐릭터(미니릴 · 행운 뽑기)의 시작 레벨
    awk: [60, 80, 100],                // 신화 각성 I · II · III 레벨
    slots: [0, 1, 2, 2, 3, 4],        // [v4] 흔적 칸(일반 1 · 희귀 2 · 영웅 2 · 전설 3 · 신화 4) — 합칠 때 두 캐릭터 흔적이 합쳐지므로 넉넉히
    trMax: 3, feedGold: 8,            // [v4] 흔적 최대 Ⅲ · 흔적을 못 받는 먹이기는 금화(일반 8 · 희귀 16 · 영웅 32 …)
    conv: [0, 1, 2, 3, 4, 5],         // 칸이 가득 찼을 때 [레벨로] 덤 = 먹힌 캐릭터 등급별(일반 +1 ~ 신화 +5) — 기본 +1에 더함
    // 레벨 힘: 피해 × gx[등급] × (1 + slope[등급] × (레벨 − 그 등급 시작 레벨)). 등급 힘(1 · 3 · 9 · 30 · 90)에 곱함
    //   한 등급 안에서는 먹일 때마다 먹힌 캐릭터 힘이 거의 그대로 넘어오고(일반은 1마리 ≈ +0.58배 · 칸이 차서 [레벨로]면 +2 레벨), 문턱에서 등급이 오르면 한 번 뜀
    //   결과 힘(일반 Lv1 = 1): 희귀 Lv8 ≈ 6 · 영웅 Lv18 ≈ 18 · 전설 Lv30 ≈ 48 · 신화 Lv45 ≈ 110(옛 같은 등급 합치기: 2마리 3 · 4마리 9 · 8마리 30 · 16마리 90)
    gx: [0, 1, 2, 2, 1.6, 1.22],
    slope: [0, 0.58, 0.139, 0.091, 0.05, 0.015],
    mainUp: 0.10,                     // 같은 계열 먹이기(메인 강화) 1마다 피해 +10%
    trP: 0.25,                        // 흔적 확률 = 레벨 × 25%(최대 Lv3 = 75%)
    lunchP: 0.06, lunchV: [[1, 0.48], [2, 0.30], [3, 0.22]],   // 도시락: 일반 · 희귀 소환의 6% · 값 +1 / +2 / +3(슬롯바운드 +1~5의 40 · 25 · 18%를 줄여 맞춤)
    killGold: 0.35,                   // 처치 금화는 35%만 바로 · 나머지 65%는 웨이브를 이기면 한꺼번에
    count: 1.5, hp: 0.7,              // 웨이브 몬스터 수 ×1.5 · 한 마리 체력 ×0.7(많이 잡는 맛 · 웨이브 총 체력 ×1.05)
    countFrom: 1.0, countRamp: 5,     // 마릿수 배율은 1웨이브 ×1.0에서 5웨이브 ×1.5까지 늘어남(초반엔 합치기가 없어 힘이 약함)
    earlyHp: 0.45,                    // 1웨이브 체력 ×0.75 → 5웨이브 ×1(한 명을 키우기 전 구간이 가장 약함)
    startGold: 60,                    // 준비 시간에 먼저 소환하라고 시작 금화 +60
    hpMul: 0.65,                      // 밸런스(2026-11-30 신화석 웨이브까지 넣은 뒤 봇: 1장 · 3장 보통 88% · 첫 전설 5.5W · 첫 신화 10.5W)
    interestPer: 25, interestMax: 8,  // 이자 = 가진 금화 25마다 +1(최대 +8)
    prepTime: 10, firstPrep: 15,      // 웨이브 사이 준비 시간(초) · 첫 웨이브 전
    // [2026-11-30 사용자] 배치 한도 · 계열 시너지 · 판 규칙 카드 · 준비 시간 자리 옮기기 · 단거리
    cap: 10,                          // [v4] 판 위 아군 최대 수(8 → 10: 같은 그림을 모을 자리)(넘으면 소환 · 미니릴 · 행운 뽑기가 막힘 → 먹여서 자리 만들기)
    syn: [3, 4, 5],                   // 서로 다른 계열 수 → 시너지 1 · 2 · 3단계(덱은 5계열)
    synFx: [{ aps: 0.2 }, { dmg: 0.35 }, { dmg: 0.4, proc: 0.15 }],   // 단계마다 더해짐(3단계 = 공속 +20% · 피해 +75% · 흔적 확률 +15%p) — 봇: 같은 체력에서 고르게 키우기 100% vs 몰아주기 81%
    short: { fire: 1.2, light: 1.2 }, shortPow: 1.5,
    // [2026-11-30 사용자: 반경이 너무 넓어 위쪽에만 둬도 아래로 내려오지 않음] 반경(100px = 1) — 가장자리 칸에서 길까지 74~92px · 안쪽 칸 150px+. 위쪽 줄에서 아래 길까지는 안 닿게
    rng: { corrode: [1.6, 1.6, 1.8, 1.9, 2.0], bolt: [1.7, 1.8, 1.9, 2.0, 2.2], gatling: [1.8, 1.9, 2.0, 2.2, 2.4], ice: [1.7, 1.7, 1.9, 2.0, 2.2], combo: [2.0, 2.1, 2.3, 2.5, 2.7] },   // 단거리(용 · 기사): 반경 120px(길에 붙은 칸에서만 닿음) · 피해 ×1.5
    rcAt: [2, 5, 8, 11, 14, 17],
    // [2026-11-30 사용자] 전설 · 신화 문턱: 레벨 + 조건. 피해 게이지 = 그 등급 상태로 '직접 넣은 피해'(막타 아님 · 한 피해는 한 캐릭터에게만 기록 → 겹쳐 세지 않음)
    //   전설: Lv30 + 신화석 1 + 영웅으로 넣은 피해 legDmg(일반 몬스터 legDmg마리 몫 — 웨이브 체력 기준이라 웨이브가 지나도 같은 느낌)
    //   신화: Lv45 + 신화석 2 + 전설로 보스에게 넣은 피해(보스 체력의 mythBoss배) + 판 밖 성장 탭에서 그 계열 신화 해금
    legStones: 0, legDmg: 60, mythStones: 1, mythBoss: 0.5,   // [v4] 전설 = 영웅 2개면 바로 · 신화 = 전설 2개 + 신화석 1
    sumOdds: [0.08, 0.015],
    // [2026-11-30 사용자: 유닛이 다 똑같고 다 크다 · 공속이 너무 빠르다 · 지속성] 계열 개성(초당 피해가 같던 것을 역할로 나눔)
    //   dmg = 한 방 피해 배율 · aps = 공격 속도 배율 · rng = 반경(일반 → 신화, 100px = 1) · pierce = 방어 관통(갑옷 피해 −60%를 얼마나 무시) · boss = 보스 피해 배율 · fly = 하늘 몹을 때림 · crit = 치명 확률 +
    fam: {
      fire:    { dmg: 1.0, aps: 0.85, rng: [1.6, 2.0], pierce: 0.3, boss: 0.7, fly: false, role: '단거리 광역 · 화상', good: '떼 · 느린 몹', bad: '보스 · 하늘' },
      light:   { dmg: 2.0, aps: 0.55, rng: [1.6, 2.0], pierce: 1.0, boss: 1.35, fly: false, role: '단거리 큰 한 방 · 방어 관통', good: '갑옷 · 보스', bad: '떼 · 하늘' },
      gatling: { dmg: 0.8, aps: 1.25, rng: [2.2, 2.8], pierce: 0, boss: 1.2, fly: true, role: '중거리 연사 · 가속', good: '방패 · 보스 · 하늘', bad: '갑옷' },
      bolt:    { dmg: 0.85, aps: 0.8, rng: [2.1, 2.7], pierce: 0.3, boss: 0.6, fly: true, role: '연쇄 번개', good: '떼 · 방패', bad: '보스' },
      ice:     { dmg: 0.55, aps: 0.8, rng: [2.0, 2.6], pierce: 0.3, boss: 0.6, fly: true, role: '둔화 · 빙결(묶기)', good: '빠른 몹', bad: '혼자서는 약함' },
      corrode: { dmg: 0.7, aps: 0.8, rng: [2.0, 2.6], pierce: 0.5, boss: 1.0, fly: true, role: '저주(받는 피해 ↑) 지원', good: '보스 · 거대(함께 쓰면)', bad: '혼자서는 약함' },
      combo:   { dmg: 0.9, aps: 0.6, rng: [2.6, 3.4], pierce: 0, boss: 0.9, fly: true, crit: 0.15, role: '장거리 2연타 · 치명', good: '하늘 · 먼 거리', bad: '갑옷' },
    },
    gAps: [0, 1, 1.05, 1.1, 1.18, 1.25],   // 등급별 공격 속도(전: 1 · 1.15 · 1.35 · 2.6 · 3.6) — 초당 피해는 그대로, 강함은 '한 방'으로 보이게 · 공속은 판 밖 성장 · 흔적 · 시너지로 천천히
    // 몬스터 습성(장마다 2~3개) — 떼(mini · 작고 많음) · 갑옷(받는 피해 −60%, 관통으로 무시) · 빠름 · 방패(첫 3번 공격을 막음 · 여러 번 때리는 계열이 유리) · 거대 · 하늘(단거리가 못 때림)
    hab: { 1: ['swarm', 'fast'], 2: ['armor', 'fast'], 3: ['shield', 'giant'], 4: ['fly', 'swarm'], 5: ['armor', 'shield'], 6: ['fly', 'armor', 'shield'] },
    habShare: [0.10, 0.03, 0.55],     // 습성 몹 비율 = 0.10 + 0.03 × 웨이브(최대 55%)
    shieldHits: 2, armorCut: 0.45, flyMelee: 0,   // [v4] 갑옷 −60% → −45% · 방패 3번 → 2번(3 · 5장 벽 완화) · 하늘은 단거리가 못 때림 그대로(반 피해로 바꾸면 4장이 85 → 65%)
    // 습성마다 잘 맞는 계열(판 고르기 추천 · 봇 주력 고르기 공통)
    habGood: { swarm: ['fire', 'bolt'], fast: ['ice', 'gatling'], armor: ['light', 'corrode'], shield: ['gatling', 'bolt', 'combo'], giant: ['light', 'gatling', 'corrode'], fly: ['gatling', 'combo', 'bolt'] },
    hpLate2: 0.14, bossK: 0.5, chRamp: 10,
    chK: [1, 0.75, 1.0, 1.35, 1.5, 1.5, 1.5],   // [v4] 1장은 처음 하는 사람용(강화 · 옮기기를 모르는 화면 조작 플레이어 기준)   // [v4] 같은 그림 합치기로 바꾼 뒤 다시 맞춤(10웨이브까지 서서히)   // [2026-11-30] 장별 체력 배율(판 밖 성장이 의미 있게 — 봇: 3장 성장 없음 = 중간이던 것을 벌림). 목표 = 1장 무성장 75% · 3장 중간 70% · 6장 높음 70%             // 웨이브마다 일반 몹 체력 +hpLate2(중후반 압박) · 보스 체력 배율
    // [2026-11-30 사용자] 신화석 = 보스(확정) + 신화석 웨이브(조건을 채워야). 판 미션의 신화석 보상은 금화로 바꿈(일반 판 중 미션이 섞이면 헷갈림)
    //   신화석 웨이브: 한 판에 2~3번 · 3웨이브부터 · 보스 웨이브(5의 배수) 제외 · 서로 3웨이브 이상 떨어짐. 수정 대신 신화석이 길 끝에 놓이고, 몬스터를 stoneLeak마리보다 많이 놓치면 실패(수정은 안 깎임 · 판은 안 끝남)
    stoneMin: 2, stoneMax: 3, stoneFrom: 3, stoneGap: 3, stoneLeak: 6, misGold: 60,          // [2026-11-30 사용자] 소환 등급 운: 일반 소환이 희귀 8% · 영웅 1.5%로 나옴(그 등급 시작 레벨) — 잭팟 · 판 밖 성장으로 올릴 거리      // 이 웨이브가 끝나면 판 규칙 카드 3장 중 1장
  };
  let on = false;
  if (isNode) { on = !!process.env.PREP; if (process.env.PREPX) Object.assign(P, JSON.parse(process.env.PREPX)); }
  else try {
    const q = new URLSearchParams(location.search);
    const md = q.get('mode'); if (md) { if (md === 'prep') localStorage.removeItem('mdv3_mode'); else localStorage.setItem('mdv3_mode', 'rt'); }
    on = localStorage.getItem('mdv3_mode') !== 'rt';   // [2026-11-30] 기본 = 준비 · 전투 모드
  } catch (e) { /* 저장 막힘 */ }

  // 흔적(05 확정안) — 확률형(화상 · 얼음 · 저주 · 튐 · 한 번 더)과 공속형(기계 · 기사)
  const TR = {
    fire:    { n: '화상', d: lv => `맞힐 때 ${lv * 25}%로 3초 화상(때린 피해의 12%/초)` },
    ice:     { n: '얼음', d: lv => `맞힐 때 ${lv * 25}%로 얼음 1칸(5칸 = 얼림)` },
    corrode: { n: '저주', d: lv => `맞힐 때 ${lv * 25}%로 저주 1칸(받는 피해 ↑ · 최대 3칸)` },
    gatling: { n: '빨라짐', aps: [0.10, 0.20, 0.30], d: lv => `공격 속도 +${lv * 10}%` },
    bolt:    { n: '튐', d: lv => `맞힐 때 ${lv * 25}%로 옆 적에게 50% 피해로 튐` },
    combo:   { n: '한 번 더', d: lv => `맞힐 때 ${lv * 25}%로 한 번 더 때림` },
    light:   { n: '강타', dmg: [0.10, 0.20, 0.30], d: lv => `피해 +${lv * 10}%` },   // [v4] 기계(빨라짐)와 겹치던 공속 → 피해(기사 = 한 방)
  };
  // 등급업 갈래(새 그림 없이 시작 — 사용자 (다)는 아직 답이 없어 기본안). 계열마다 두 갈래
  const BR = {
    atk: { n: '강공형', dmg: 0.20, d: '피해 ▲▲' },
    spd: { n: '속공형', aps: 0.15, d: '공격 속도 ▲▲' },
    rng: { n: '원거리형', rng: 0.35, dmg: 0.08, d: '반경 ▲ · 피해 ▲' },
  };
  const BR_OF = { fire: ['atk', 'spd'], light: ['atk', 'spd'], corrode: ['atk', 'spd'], gatling: ['spd', 'rng'], bolt: ['atk', 'rng'], ice: ['spd', 'rng'], combo: ['atk', 'rng'] };
  // 각성(신화 뒤 · I · II · III 단계 값). 공통 4장 + 계열 2장 중 3장을 보여 줌(고른 것은 다시 안 나옴)
  const AWK_ALL = [
    { id: 'power', n: '집중 공격', k: 'dmg', v: [0.12, 0.18, 0.25], d: '피해 +{v}%' },
    { id: 'haste', n: '전투 본능', k: 'aps', v: [0.10, 0.15, 0.20], d: '공격 속도 +{v}%' },
    { id: 'boss', n: '보스 사냥', k: 'boss', v: [0.20, 0.30, 0.40], d: '보스에게 주는 피해 +{v}%' },
    { id: 'crit', n: '급소 노리기', k: 'crit', v: [0.08, 0.12, 0.16], d: '치명타 확률 +{v}%p' },
  ];
  const AWK_FAM = {
    fire:    [{ id: 'f1', n: '불꽃 강타', k: 'dmg', v: [0.15, 0.22, 0.30], d: '피해 +{v}%' }, { id: 'f2', n: '화염 확산', k: 'rng', v: [0.3, 0.45, 0.6], d: '반경 +{v}칸', raw: 1 }],
    gatling: [{ id: 'g1', n: '과열 회로', k: 'aps', v: [0.12, 0.18, 0.25], d: '공격 속도 +{v}%' }, { id: 'g2', n: '철갑탄', k: 'boss', v: [0.25, 0.35, 0.50], d: '보스에게 주는 피해 +{v}%' }],
    bolt:    [{ id: 'b1', n: '연쇄 증폭', k: 'dmg', v: [0.15, 0.22, 0.30], d: '피해 +{v}%' }, { id: 'b2', n: '먹구름', k: 'rng', v: [0.3, 0.45, 0.6], d: '반경 +{v}칸', raw: 1 }],
    ice:     [{ id: 'i1', n: '혹한', k: 'proc', v: [0.10, 0.15, 0.20], d: '흔적이 터질 확률 +{v}%p' }, { id: 'i2', n: '눈보라', k: 'rng', v: [0.3, 0.45, 0.6], d: '반경 +{v}칸', raw: 1 }],
    light:   [{ id: 'l1', n: '수호의 맹세', k: 'aps', v: [0.12, 0.18, 0.25], d: '공격 속도 +{v}%' }, { id: 'l2', n: '성검', k: 'boss', v: [0.25, 0.35, 0.50], d: '보스에게 주는 피해 +{v}%' }],
    corrode: [{ id: 'c1', n: '깊은 저주', k: 'proc', v: [0.10, 0.15, 0.20], d: '흔적이 터질 확률 +{v}%p' }, { id: 'c2', n: '지옥불', k: 'dmg', v: [0.15, 0.22, 0.30], d: '피해 +{v}%' }],
    combo:   [{ id: 'm1', n: '마력 폭주', k: 'aps', v: [0.12, 0.18, 0.25], d: '공격 속도 +{v}%' }, { id: 'm2', n: '별의 지혜', k: 'rng', v: [0.3, 0.45, 0.6], d: '반경 +{v}칸', raw: 1 }],
  };
  const AWK_BY = {}; for (const c of AWK_ALL) AWK_BY[c.id] = c; for (const k in AWK_FAM) for (const c of AWK_FAM[k]) AWK_BY[c.id] = c;
  const awkText = (c, s) => c.d.replace('{v}', c.raw ? c.v[s] : Math.round(c.v[s] * 100));

  // 계열 시너지 단계 문구(화면 · 문서 공통)
  const SYN_TXT = ['공격 속도 +20%', '피해 +35%', '피해 +40% · 흔적 확률 +15%p'];
  // 판 규칙 카드(보스 코어를 가볍게) — fx = 고른 순간 무엇이 반짝일지(all 아군 · summon 소환 버튼 · gold 금화 · syn 시너지 띠 · fire 불 계열/화상 · trace 흔적 가진 아군)
  const RC = [
    { id: 'pocket', n: '넓은 주머니', d: '모든 캐릭터의 흔적 칸 +1', fx: 'all', tag: '흔적 칸 +1' },
    { id: 'lunch', n: '도시락 풍년', d: '소환할 때 도시락이 붙을 확률 3배(6% → 18%)', fx: 'summon' },
    { id: 'blaze', n: '번지는 불', d: '화상이 옆 적 1명에게도 번져요(60%)', fx: 'fire', tag: '화상 번짐' },
    { id: 'feast', n: '잔치', d: '먹이기로 받는 흔적 레벨 +1 더 · 대신 소환 비용이 30% 더 빨리 올라요', fx: 'all', tag: '흔적 +1' },
    { id: 'twin', n: '쌍둥이 소환', d: '소환할 때 25%로 하나 더(빈 칸 · 한도 안)', fx: 'summon' },
    { id: 'cap', n: '지휘 한도 +2', d: '판 위 아군 한도 +2', fx: 'syn' },
    { id: 'bond', n: '계열 결속', d: '계열 시너지가 한 종류 적어도 켜져요(2 · 3 · 4종)', fx: 'syn' },
    { id: 'lucky', n: '행운의 합치기', d: '합칠 때 10%로 한 등급 더 올라요(전설까지)', fx: 'all', tag: '대박 합치기' },
    { id: 'goldw', n: '황금 웨이브', d: '처치 금화는 0 · 대신 웨이브 보상 ×1.8', fx: 'gold' },
    { id: 'interest', n: '이자 왕', d: '이자 = 금화 15마다 +1 · 최대 +20', fx: 'gold' },
    { id: 'amp', n: '흔적 증폭', d: '모든 흔적 확률 +15%p', fx: 'trace', tag: '흔적 +15%p' },
    { id: 'mythway', n: '신화의 길', d: '전설 2개 → 신화 합치기에 신화석이 필요 없어요', fx: 'all', tag: '신화석 없이' },
    { id: 'giant', n: '거인 사냥꾼', d: '보스에게 주는 피해 +50%', fx: 'all', tag: '보스 +50%' },
    { id: 'rare', n: '행운의 부름', d: '소환할 때 12%로 희귀가 나와요', fx: 'summon' },
    { id: 'cheap', n: '떨이 시장', d: '소환 비용이 오르는 폭이 절반', fx: 'summon' },
    { id: 'lone', n: '정예 부대', d: '판 위 아군이 5명 이하면 모든 아군 피해 +40%', fx: 'all', tag: '5명 이하 +40%' },
    { id: 'swift', n: '빠른 준비', d: '준비 시간 10초 → 6초 · 대신 웨이브 보상 +40%', fx: 'gold' },
  ];
  const RC_BY = {}; for (const c of RC) RC_BY[c.id] = c;

  const UPX = 120 / 1.68;
  function install(SIM, D, G) {
    const Base = SIM.Game, GR = isNode ? require('./grade3.js') : root.GRADE3;
    const GRADE = GR.GRADE, TIER_OF = GR.TIER_OF, ECON = D.ECON;
    const gOf = tw => GRADE[tw.tier] || 1;

    class PrepGame extends Base {
      constructor(opt) {
        super(opt);
        this.prepOn = opt.prep != null ? !!opt.prep : on;
        if (!this.prepOn) return;
        this.phase = 'prep'; this.debt = 0; this.kAcc = 0; this.prepEnd = this.t + P.firstPrep;
        this.stats.feeds = 0; this.stats.gradeUps = 0; this.stats.battleT = []; this.battleT0 = 0;
        this.gold += P.startGold;
        Object.assign(this, { rc: [], rcOffer: null, slotAdd: 0, lunchMul: 1, feedAdd: 0, stepMul: 1, capAdd: 0, bond: 0, mainMax: 3, mainV: P.mainUp, goldw: 0, intPer: P.interestPer, intMax: P.interestMax,
          procAdd: 0, thrMul: 1, bossAdd: 0, rareP: 0, lone: 0, waveK: 1, twinP: 0, blaze: 0, prepT: P.prepTime, costAcc: 0, synStep: 0, stoneWave: null, reelPend: null });
        // 신화석 웨이브 정하기(판 시작에 미리 · 시드로 같게)
        const el = []; for (let w = P.stoneFrom; w < 20; w++) if (w % 5) el.push(w);
        const want = P.stoneMin + (this.r() < 0.5 ? 1 : 0), pick = [];
        for (let tries = 0; tries < 60 && pick.length < want; tries++) { const w = el[this.rand(el.length)]; if (pick.every(q => Math.abs(q - w) >= P.stoneGap)) pick.push(w); }
        this.stoneW = new Set(pick.sort((a, b) => a - b));
      }
      // ---------------------------------------------------------------- 배치 한도 · 계열 시너지
      capOf() { return P.cap + (this.capAdd || 0); }
      capFull() { return this.prepOn && this.towersList().length >= this.capOf(); }
      synInfo() {
        const kinds = new Set(this.towersList().map(t => t.tower.type)), n = kinds.size, need = P.syn.map(v => v - (this.bond ? 1 : 0));
        let step = 0; for (const v of need) if (n >= v) step++;
        return { n, need, step, kinds, max: this.deck.length };
      }
      synMods() {
        if (this._synT === this.t && this._synM) return this._synM;
        const st = this.synInfo().step, o = { dmg: 0, aps: 0, proc: 0 };
        for (let k = 0; k < st; k++) for (const q in P.synFx[k]) o[q] += P.synFx[k][q];
        this._synT = this.t; this._synM = o;
        if (st !== this.synStep) { const up = st > this.synStep; this.synStep = st; this.emit('syn', { step: st, up }); }
        return o;
      }
      slotsOf(tw) { return P.slots[gOf(tw)] + (this.slotAdd || 0); }
      thrOf(g) { return Math.max(P.lvStart[g] + 1, Math.round(P.thr[g] * (this.thrMul || 1))); }
      // 준비 시간에만 빈 칸으로 끌어 자리 옮기기(전투가 시작되면 잠김)
      get canMove() { return this.prepOn ? this.phase === 'prep' : !!this._cm; }
      set canMove(v) { this._cm = v; }
      moveTo(a, b) { if (this.prepOn && this.phase !== 'prep') return false; const ok = super.moveTo(a, b); if (ok) { this._synT = null; this.synMods(); } return ok; }
      // 길을 얼마나 덮는지(봇 · 배치 안내용): 길 위 점 중 반경 r(판 좌표) 안에 드는 비율
      pathCover(i, r) {
        if (!G || !G.laneUV || !G.tiles[i] || !G.tiles[i].padUV) return 0;
        const p = G.tiles[i].padUV, lanes = G.lanes > 1 ? G.lanes : 1; let hit = 0, n = 0;
        for (let L = 0; L < lanes; L++) for (let f = 0.5; f < 24; f += 0.5) { const q = G.laneUV(f, 0, L); n++; if (Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.5 <= r + 0.5) hit++; }
        return n ? hit / n : 0;
      }
      // ---------------------------------------------------------------- 판 규칙 카드
      rcMake() {
        const pool = RC.filter(c => !this.rc.includes(c.id)).map(c => c.id);
        for (let n = pool.length - 1; n > 0; n--) { const j = this.rand(n + 1); [pool[n], pool[j]] = [pool[j], pool[n]]; }
        this.rcOffer = pool.slice(0, 3); this.emit('rcOffer', { ids: this.rcOffer });
      }
      rcPick(id) {
        if (!this.rcOffer || this.over) return false;
        if (!this.rcOffer.includes(id)) id = this.rcOffer[0];
        const c = RC_BY[id]; this.rc.push(id); this.rcOffer = null;
        switch (id) {
          case 'pocket': this.slotAdd++; break;
          case 'lunch': this.lunchMul = 3; break;
          case 'blaze': this.blaze = 1; break;
          case 'feast': this.feedAdd++; this.stepMul *= 1.3; break;
          case 'twin': this.twinP = 0.25; break;
          case 'cap': this.capAdd += 2; break;
          case 'bond': this.bond = 1; break;
          case 'lucky': this.luckyMerge = 0.1; break;
          case 'goldw': this.goldw = 1; break;
          case 'interest': this.intPer = 15; this.intMax = 20; break;
          case 'amp': this.procAdd += 0.15; break;
          case 'mythway': this.mythFree = 1; break;
          case 'giant': this.bossAdd += 0.5; break;
          case 'rare': this.rareP = 0.12; break;
          case 'cheap': this.stepMul *= 0.5; break;
          case 'lone': this.lone = 1; break;
          case 'swift': this.prepT = 6; this.waveK *= 1.4; this.prepEnd = Math.min(this.prepEnd, this.t + 6); break;
        }
        this._synT = null; this.synMods();
        this.emit('rcPick', { id, fx: c.fx, tag: c.tag || '', n: c.n });
        return true;
      }
      // ---------------------------------------------------------------- 흐름: 준비 ↔ 전투
      step(dt) {
        if (!this.prepOn) return super.step(dt);
        if (this.phase !== 'prep') { super.step(dt); this.gateTick(); this.stepBattle(); return; }
        if (this.over || this.paused) return;
        this.t += dt;   // 준비 시간: 몬스터 없음(남은 탄만 마저 날아감) · 시간이 다 되면 다음 웨이브(판 규칙 카드를 고르는 중이면 기다림)
        this.updateShots(dt); this.synMods(); this.gateTick();
        if (this.t >= this.prepEnd && !this.rcOffer) this.startBattle();
      }
      // 전투: 판에 몬스터가 하나도 안 남으면(처치 · 수정 도착) 바로 준비 시간으로(실험실의 '3초 뒤 다음 라운드'를 기다리지 않음)
      stepBattle() {
        if (this.phase !== 'battle' || this.over || this.round < 1) return;
        if (this.spawnQ.length || this.bossWait != null || (this.bossesLeft && this.bossesLeft()) || this.monsters.some(m => m.alive && m.kind !== 'truck')) return;
        this.endBattle();
      }
      gateTick() { if (this._gT != null && this.t - this._gT < 0.25) return; this._gT = this.t; for (const t of this.towersList()) this.checkUp(t.i); }
      prepLeft() { return this.prepOn && this.phase === 'prep' ? Math.max(0, this.prepEnd - this.t) : 0; }
      startBattle() {
        if (!this.prepOn || this.phase !== 'prep' || this.over) return false;
        if (this.rcOffer) this.rcPick(this.rcOffer[0]);   // 안 고르고 시작하면 첫 장
        this.phase = 'battle'; this.battleT0 = this.t; for (const t of this.towersList()) t.tower.dmgW = 0;
        this._go = true; try { this.startRound(); } finally { this._go = false; }
        if (this.stoneW && this.stoneW.has(this.round)) { this.stoneWave = { leaks: 0, max: P.stoneLeak }; this.emit('stoneWave', { round: this.round, max: P.stoneLeak }); }
        this.emit('battle', { round: this.round, boss: this.round % 5 === 0, stone: !!this.stoneWave });
        return true;
      }
      startRound() {
        if (!this.prepOn) return super.startRound();
        if (this._go) {
          super.startRound();
          // 웨이브 몬스터 수 ×P.count(한 마리 체력은 hpR에서 ×P.hp)
          const q = this.spawnQ, want = Math.round(q.length * this.cntMul());
          while (q.length && q.length < want) q.splice(this.rand(q.length + 1), 0, Object.assign({}, q[this.rand(q.length)]));
          // 장 습성: 본편이 섞던 종류(빠름 · 갑옷 · 방울 · 쌍둥이 · 그림자)는 일반으로 돌리고, 장 습성 몹을 웨이브가 갈수록 많이
          const H = this.habits(), share = Math.min(P.habShare[2], P.habShare[0] + P.habShare[1] * this.round);
          for (const e of q) { if (['fast', 'armor', 'barrier', 'splitter', 'stealth'].includes(e.k)) e.k = 'normal'; if (e.k === 'normal' && H.length && this.r() < share) e.k = 'h_' + H[this.rand(H.length)]; }
          for (let n = q.length - 1; n >= 0; n--) if (q[n].k === 'h_swarm') q.splice(n, 0, { k: 'h_swarm', dir: q[n].dir });   // 떼 = 두 마리씩
          this.spawnEvery = ECON.spawnTime / Math.max(1, q.length);
          return;
        }
        // 실험실 step이 '다음 라운드'를 부르는 순간 = 전투 끝 판정. 남은 몬스터 · 보스가 있으면 기다림(웨이브는 다 잡아야 끝)
        if (this.monsters.some(m => m.alive && m.kind !== 'truck') || this.spawnQ.length || this.bossWait != null || (this.bossesLeft && this.bossesLeft())) { this.roundT = ECON.roundTime - 0.5; return; }
        this.endBattle();
      }
      endBattle() {
        this.phase = 'prep';
        for (const m of this.monsters) if (m.alive && m.kind === 'truck') { m.alive = false; this.emit('truckGone', {}); }
        this.monsters = this.monsters.filter(m => m.alive);
        const pay = Math.round(this.debt * this.waveK * (this.goldw ? 1.8 : 1)); this.debt = 0;
        const it = Math.min(this.intMax, Math.floor(this.gold / this.intPer));
        this.gold += pay + it;
        this.stats.battleT.push(+(this.t - this.battleT0).toFixed(1)); this.prepEnd = this.t + this.prepT;
        if (this.stoneWave) { const sw = this.stoneWave; this.stoneWave = null; if (sw.leaks <= sw.max) this.addMyth(1, '신화석 웨이브'); else this.emit('stoneFail', { leaks: sw.leaks, max: sw.max }); }
        { const L = this.towersList().filter(t => t.tower.dmgW > 0).sort((a, b) => b.tower.dmgW - a.tower.dmgW), tot = L.reduce((s, t) => s + t.tower.dmgW, 0); this.lastRank = { round: this.round, tot, list: L.slice(0, 3).map(t => ({ i: t.i, id: t.tower.id, type: t.tower.type, tier: t.tower.tier, dmg: t.tower.dmgW })) }; }
        this.emit('prep', { round: this.round, pay, interest: it, next: this.round + 1, boss: (this.round + 1) % 5 === 0, stoneNext: !!(this.stoneW && this.stoneW.has(this.round + 1)) });
        if (P.rcAt.includes(this.round) && !this.over) this.rcMake();
      }
      // 보스 라운드: 준비 시간을 이미 가졌으니 기다리지 않고 바로 등장
      spawnBoss() { if (!this.prepOn) return super.spawnBoss(); this.bossWait = null; this.bossGap = null; this.spawnBossNow(); }
      cntMul(r) { const k = Math.min(1, ((r || this.round) - 1) / Math.max(1, P.countRamp - 1)); return P.countFrom + (P.count - P.countFrom) * k; }
      hpR(r) { const h = super.hpR(r); if (!this.prepOn) return h; const k = Math.min(1, (Math.max(1, r || this.round) - 1) / 4); return h * P.hp * P.hpMul * (P.earlyHp + (1 - P.earlyHp) * k) * (1 + P.hpLate2 * (Math.max(1, r || this.round) - 1)) * (1 + ((P.chK[this.chapter] || 1) - 1) * Math.min(1, (Math.max(1, r || this.round) - 1) / (P.chRamp - 1))); }   // [v4] 장 배율은 1웨이브 1배 → chRamp웨이브에 다 참(초반은 시원하게 · 장 차이는 후반)
      habits() { return (P.hab[this.chapter] || P.hab[1]).slice(); }
      spawnMonster(kind, f, w, extra) {
        if (this.prepOn && typeof kind === 'string' && kind.startsWith('h_')) {
          const h = kind.slice(2), map = { swarm: 'mini', fast: 'fast', armor: 'armor', shield: 'barrier', giant: 'giant', fly: 'normal' };
          const m = super.spawnMonster(map[h] || 'normal', f, w, Object.assign({}, extra, h === 'swarm' ? { hpMul: 1.3 } : h === 'giant' ? { hpMul: 0.45 } : null));
          m.resist = null; m.hab = h; if (h === 'armor') m.armorP = 1; if (h === 'shield') m.shield = P.shieldHits; if (h === 'fly') m.fly = 1;
          return m;
        }
        if (this.prepOn && (kind === 'armor' || kind === 'barrier')) { const m = super.spawnMonster(kind, f, w, extra); m.resist = null; return m; }
        if (this.prepOn && extra && extra.boss) extra = Object.assign({}, extra, { hpMul: (extra.hpMul || 1) / P.hp * P.bossK / (1 + P.hpLate2 * (Math.max(1, this.round) - 1)) });   // 보스는 마릿수 보정(×0.7)을 받지 않음
        return super.spawnMonster(kind, f, w, extra);
      }
      // 처치 금화: P.killGold만 바로(몬스터 수 ×1.5 몫은 덜어 냄) · 나머지는 웨이브 보상으로
      kill(m, src) {
        if (!this.prepOn || m.boss || m.kind === 'truck') return super.kill(m, src);
        const g0 = this.gold; super.kill(m, src);
        const got = (this.gold - g0) / this.cntMul();
        if (got > 0) { this.gold = g0; const kg = this.goldw ? 0 : P.killGold; this.kAcc += got * kg; const k = Math.floor(this.kAcc); this.kAcc -= k; this.gold += k; this.debt += got * (1 - kg); }
      }

      reachCrystal(m) {
        if (this.prepOn && m.hab === 'giant' && !m.boss && !this.stoneWave) { m.alive = false; this.hitCrystal(2, m); return; }   // [v4] 습성 거인: 수정 피해 3 → 2(몇 마리만 새도 판이 끝나던 절벽)
        if (this.prepOn && this.stoneWave && !m.boss && m.kind !== 'truck') { m.alive = false; this.stoneWave.leaks++; this.emit('stoneLeak', { leaks: this.stoneWave.leaks, max: this.stoneWave.max, x: m.x, y: m.y }); return; }
        return super.reachCrystal(m);
      }
      addMyth(n, why) {
        if (this.prepOn && n > 0 && why !== '보스 처치' && why !== '신화석 웨이브') { const gg = P.misGold * n; this.gold += gg; this.emit('gold', { amt: gg, why: (why || '미션') + ' 보상' }); return; }
        return super.addMyth(n, why);
      }
      summon() {
        if (!this.prepOn) return super.summon();
        if (this.reelPend) { this.emit('reelPend', {}); return false; }
        if (this.capFull()) { this.emit('capFull', { cap: this.capOf() }); return false; }
        const c0 = this.rollCost; this._summoning = true; let ok;
        try { ok = super.summon(); } finally { this._summoning = false; }
        if (!ok) return ok;
        if (this._luck) { const t = this.towersList().find(q => q.tower.born === this.t && q.tower.tier === this._luck); if (t) t.tower.newT = this.t; this.emit('luckSummon', { i: t ? t.i : -1, tier: this._luck }); this._luck = 0; }
        this.costAcc += ECON.rollStep * this.stepMul; const add = Math.floor(this.costAcc); this.costAcc -= add; this.rollCost = c0 + add;
        if (this.twinP && this.r() < this.twinP && !this.capFull()) { const e = this.tiles.filter(t => !t.tower && !t.blocked); if (e.length) { const t = this.pickOne(e); this.build(t.i, this.buildPick(), 1); this.emit('summon', { i: t.i, twin: 1 }); } }
        this._synT = null; this.synMods();
        return ok;
      }
      gambleInfo(kind) { const I = super.gambleInfo(kind); if (this.capFull()) { I.ok = false; I.empty = false; } return I; }
      burn(m, dps) {
        super.burn(m, dps);
        if (this.prepOn && this.blaze && !this._bz && m && m.alive) { const o = this.near(m, 1.2)[0]; if (o) { this._bz = 1; try { super.burn(o, dps * 0.6); } finally { this._bz = 0; } } }
      }
      // ---------------------------------------------------------------- 캐릭터 상태
      build(i, type, tier) {
        if (this.prepOn && this._summoning && tier === 1) { const x = this.r(), [p2, p3] = P.sumOdds; if (x < p3) tier = 3; else if (x < p3 + p2 + (this.rareP || 0)) tier = 2; if (tier > 1) this._luck = tier; }
        const r = super.build(i, type, tier), tw = this.tiles[i].tower;
        if (this.prepOn && tw) {
          const g = gOf(tw);
          Object.assign(tw, { lv: null, tr: [], br: [], awk: [], mainUp: 0 });
          if (g <= 2 && this.r() < P.lunchP * (this.lunchMul || 1)) { let x = this.r(); tw.lunch = 3; for (const [v, p] of P.lunchV) { x -= p; if (x <= 0) { tw.lunch = v; break; } } }
        }
        return r;
      }
      mods(tw) {
        const o = { dmg: 0, aps: 0, rng: 0, boss: 0, crit: 0, proc: 0 }; if (!tw) return o;
        for (const b of tw.br || []) { const B = BR[b]; if (B) for (const k in o) if (B[k]) o[k] += B[k]; }
        for (const a of tw.awk || []) { const c = AWK_BY[a.id]; if (c) o[c.k] += c.v[a.s]; }
        for (const t of tw.tr || []) { const T = TR[t.k]; if (T && T.aps) o.aps += T.aps[t.lv - 1]; if (T && T.dmg) o.dmg += T.dmg[t.lv - 1]; }
        return o;
      }
      famOf(tw) { return P.fam[tw.type] || { dmg: 1, aps: 1, rng: [1.6, 2], pierce: 0.3, boss: 1, fly: true }; }
      apsK(tw) { const T = D.TIER; return P.gAps[gOf(tw)] / Math.max(0.01, T.aps[tw.tier]); }   // 등급 공속을 낮춘 만큼 한 방을 키움(초당 피해 유지)
      dmgMul(i) { const m = super.dmgMul(i); if (!this.prepOn) return m; const tw = this.tiles[i].tower, o = this.mods(tw), F = this.famOf(tw); const S = this.synMods(); return m * this.lvMul(tw) * (1 + this.mainV * (tw.mainUp || 0)) * (1 + o.dmg) * (1 + S.dmg) * F.dmg / this.apsK(tw) / (this.allRange ? 1 : ({ fire: 1.3, light: 1.12 }[tw.type] || 1))   /* grade3의 단거리 배율은 계열 개성(fam.dmg)으로 대신 */ * (this.lone && this.towersList().length <= 5 ? 1.4 : 1); }
      lvMul(tw) { if (tw.lv == null) return 1; const g = gOf(tw); return P.gx[g] * (1 + P.slope[g] * Math.max(0, (tw.lv || 1) - P.lvStart[g])); }
      apsOf(i) { const a = super.apsOf(i); if (!this.prepOn) return a; const tw = this.tiles[i].tower; return Math.min(6, a * this.apsK(tw) * this.famOf(tw).aps * (1 + this.mods(tw).aps + this.synMods().aps)); }
      rangeOf(i) { const r = super.rangeOf(i), tw = this.tiles[i].tower; if (!this.prepOn || !tw) return r; const RG = this.famOf(tw).rng, base = this.allRange ? r : (RG[0] + (RG[1] - RG[0]) * (gOf(tw) - 1) / 4) * 100 / UPX - 1; return base + this.mods(tw).rng * 100 / UPX; }
      srcOf(i) { const s = super.srcOf(i); if (this.prepOn) { const tw = this.tiles[i].tower; s.critChance += this.mods(tw).crit + (this.famOf(tw).crit || 0); } return s; }
      // 하늘 몹: 단거리(fly=false)는 못 때림
      inRange(i, range, type) { const L = super.inRange(i, range, type); if (!this.prepOn) return L; const tw = this.tiles[i].tower; return tw && !this.famOf(tw).fly && !P.flyMelee ? L.filter(m => !m.fly) : L; }
      credit(tw, m, dealt) {   // [v4] 웨이브 피해 기록(정보 카드 · 웨이브 끝 피해 순위 = 누가 좋은지) + 옛 등급업 게이지
        if (!tw || !(dealt > 0)) return; const g = gOf(tw); tw.dmgW = (tw.dmgW || 0) + dealt; tw.dmgAll = (tw.dmgAll || 0) + dealt;
        if (g === 3 && !m.boss) tw.gHero = (tw.gHero || 0) + dealt / Math.max(1, this.hpR());
        if (g === 4 && m.boss) tw.gBoss = (tw.gBoss || 0) + dealt / Math.max(1, m.maxHp);
      }
      damage(m, amt, dtype, src, opts) {
        if (this.prepOn && src && src.tile != null && m && m.alive) { const tw0 = this.tiles[src.tile] && this.tiles[src.tile].tower, hp0 = m.hp; const r0 = this._dmgIn(m, amt, dtype, src, opts); this.credit(tw0, m, Math.min(hp0, Math.max(0, hp0 - m.hp))); return r0; }
        return this._dmgIn(m, amt, dtype, src, opts);
      }
      _dmgIn(m, amt, dtype, src, opts) {
        if (!this.prepOn || !src || src.tile == null || (opts && opts.tr)) return super.damage(m, amt, dtype, src, opts);
        const tw = this.tiles[src.tile] && this.tiles[src.tile].tower, o = tw ? this.mods(tw) : null;
        if (o && m.boss) amt *= (1 + o.boss + this.bossAdd) * this.famOf(tw).boss;
        if (tw && m.shield > 0 && !(opts && opts.tr)) { m.shield--; m.hitT = this.t; this.emit('shieldHit', { x: m.x, y: m.y - 30 * (m.g || 1), left: m.shield }); return 0; }
        if (tw && m.armorP) amt *= 1 - P.armorCut * (1 - this.famOf(tw).pierce);
        if (tw && m.fly && !this.famOf(tw).fly) amt *= P.flyMelee;   // [v4] 단거리 → 하늘 몹은 피해 일부만(아예 못 때리던 벽)
        const r = super.damage(m, amt, dtype, src, opts);
        if (tw && tw.tr && tw.tr.length) this.procs(tw, m, amt, dtype, src, o.proc + this.procAdd + this.synMods().proc);
        return r;
      }
      procs(tw, m, amt, dtype, src, add) {
        for (const t of tw.tr) {
          const T = TR[t.k]; if (!T || T.aps || T.dmg || this.r() >= P.trP * t.lv + (add || 0)) continue;
          if (!m._tp || this.t - (m._tp[t.k] || -9) > 0.3) { (m._tp = m._tp || {})[t.k] = this.t; this.emit('tproc', { k: t.k, x: m.x, y: m.y - 30 * (m.g || 1) }); }
          if (t.k === 'fire') { if (m.alive) this.burn(m, amt * 0.12); }
          else if (t.k === 'ice') { if (m.alive) this.addFreeze(m, 1); }
          else if (t.k === 'corrode') { if (m.alive) this.addCorrode(m, 1, 3); }
          else if (t.k === 'bolt') { const o = this.near(m, 1.8)[0]; if (o) { this.damage(o, amt * 0.5, dtype, src, { tr: 1, quiet: true }); this.emit('chain', { pts: [[m.x, m.y - 14 * m.g], [o.x, o.y - 14 * o.g]] }); } }
          else if (t.k === 'combo') { if (m.alive) this.damage(m, amt, dtype, src, { tr: 1, quiet: true }); }
        }
      }

      // ---------------------------------------------------------------- [2026-12-01 v4 코어] 같은 그림 2개 = 합치기 · 다른 그림 = 먹이기
      //   사용자: '동일 등급이면 다 먹일 수 있다는 게 인지가 안 된다 · 운빨존많겜처럼 같은 캐릭터가 나을까' → 같은 계열 + 같은 등급(= 똑같은 그림)끼리만 합쳐져 다음 등급
      //   합치기: 가만히 있던 쪽이 한 등급 오름(계열 그대로) · 두 캐릭터의 흔적이 합쳐짐(같은 흔적은 레벨이 더해짐 · 칸이 모자라면 높은 것부터)
      //           전설 2 → 신화 = 신화석 P.mythStones + 그 계열 신화 해금 · 신화 2 → 각성(카드 3장 중 1장 · 최대 3번)
      //   먹이기: 그림이 다르면 → 끌어 놓은 캐릭터가 사라지고 받는 쪽에 '먹힌 계열의 흔적'(흔적 레벨 = 먹힌 캐릭터 등급 · 최대 3 · 도시락이면 +값)
      //           같은 흔적 = 레벨 오름 · 빈 칸 = 새 흔적 · 칸이 가득 = [바꾸기 · 금화로 · 취소] · 이미 최대 = 금화
      pairKind(a, b) {
        const A = this.tiles[a] && this.tiles[a].tower, B = this.tiles[b] && this.tiles[b].tower;
        if (!A || !B || a === b) return null;
        if (A.type === B.type && A.tier === B.tier) return gOf(B) >= 5 ? 'awk' : 'merge';
        return 'feed';
      }
      mergeBlock(a, b) {   // 같은 그림인데 못 합치는 이유(없으면 null)
        const k = this.pairKind(a, b); if (k !== 'merge' && k !== 'awk') return null;
        const Bt = this.tiles[b].tower, g = gOf(Bt);
        if (k === 'awk') return Bt.awk.length >= 3 || Bt.awkReady ? '각성 Ⅲ까지 끝났어요' : null;
        if (g === 4) {
          if (this.mythOpen && !this.mythOpen.has(Bt.type)) return '성장 탭에서 이 계열 신화를 먼저 열어요';
          if (this.mythStones < P.mythStones && !this.mythFree) return '신화석 ' + P.mythStones + '개가 필요해요(보스 · 신화석 웨이브)';
        }
        return null;
      }
      canMerge(a, b) {
        if (!this.prepOn) return super.canMerge(a, b);
        if (a === b) return false;
        const A = this.tiles[a] && this.tiles[a].tower, Bt = this.tiles[b] && this.tiles[b].tower;
        if (!(A && Bt && !this.tiles[a].occ && !this.tiles[b].occ)) return false;
        const k = this.pairKind(a, b);
        if (this._mateOnly) return k !== 'feed' && !this.mergeBlock(a, b);   // 화면: 짝 표시는 같은 그림만
        if (k === 'feed') return !A.locked;   // 잠긴 캐릭터는 먹이로 안 쓰임(같은 그림 합치기는 됨)
        return !this.mergeBlock(a, b);
      }
      lockUnit(i) { const tw = this.tiles[i] && this.tiles[i].tower; if (!tw || !this.prepOn) return false; tw.locked = !tw.locked; this.emit('lock', { i, on: tw.locked }); return true; }
      dragMerge(a, b) { return this.prepOn ? this.feed(a, b) : super.dragMerge(a, b); }
      trGain(A) { return Math.min(P.trMax, gOf(A)) + (A.lunch || 0) + (this.feedAdd || 0); }
      feedGold(A) { return Math.round(P.feedGold * Math.pow(2, gOf(A) - 1)); }
      // 먹이면 어떻게 되는지: kind = up(같은 흔적 레벨 오름) · max(이미 최대 → 금화) · empty(새 흔적) · full(칸 가득 → 고르기)
      feedInfo(a, b) {
        const A = this.tiles[a].tower, Bt = this.tiles[b].tower, k = A.type, gain = this.trGain(A), gold = this.feedGold(A);
        const have = Bt.tr.find(x => x.k === k);
        if (have) return have.lv < P.trMax ? { kind: 'up', k, lv: have.lv, to: Math.min(P.trMax, have.lv + gain), gain, gold } : { kind: 'max', k, lv: have.lv, gain, gold, auto: 'gold' };
        if (Bt.tr.length < this.slotsOf(Bt)) return { kind: 'empty', k, to: Math.min(P.trMax, gain), gain, gold };
        return { kind: 'full', k, to: Math.min(P.trMax, gain), gain, gold, ask: ['swap', 'gold', 'cancel'], auto: 'gold' };
      }
      // 합치면 어떻게 되는지(끌기 말풍선 · 확인용): 결과 등급 · 합쳐진 흔적
      mergeInfo(a, b) {
        const A = this.tiles[a].tower, Bt = this.tiles[b].tower, g = gOf(Bt), tr = Bt.tr.map(t => ({ k: t.k, lv: t.lv }));
        for (const t of A.tr) { const h = tr.find(x => x.k === t.k); if (h) h.lv = Math.min(P.trMax, h.lv + t.lv); else tr.push({ k: t.k, lv: t.lv }); }
        const ng = g >= 5 ? 5 : g + 1, S = P.slots[ng] + (this.slotAdd || 0); tr.sort((x, y) => y.lv - x.lv); const lost = tr.length > S ? tr.splice(S) : [];
        return { g, ng, awk: g >= 5, tr, lost, stone: g === 4 && !this.mythFree ? P.mythStones : 0, block: this.mergeBlock(a, b) };
      }
      feed(a, b, pick, sw) {
        if (this.over || !this.canMerge(a, b)) return false;
        const kind = this.pairKind(a, b);
        if (kind === 'merge' || kind === 'awk') return this.mergeTw(a, b);
        const I = this.feedInfo(a, b); pick = pick || I.auto || 'take';
        if (pick === 'cancel') return false;
        const A = this.tiles[a].tower, Bt = this.tiles[b].tower;
        let res = I.kind, gold = 0;
        if (I.kind === 'up') Bt.tr.find(x => x.k === I.k).lv = I.to;
        else if (I.kind === 'empty') Bt.tr.push({ k: I.k, lv: I.to });
        else if (I.kind === 'full' && pick === 'swap') { const j = sw != null && Bt.tr[sw] ? sw : Bt.tr.reduce((m, t, q) => (t.lv < Bt.tr[m].lv ? q : m), 0); Bt.tr[j] = { k: I.k, lv: I.to }; res = 'swap'; }
        else { gold = I.gold; res = 'gold'; this.gold += gold; }
        this.tiles[a].tower = null; this.tiles[a].warn = null;
        this.stats.feeds++;
        const h = Bt.tr.find(x => x.k === I.k);
        this.emit('feed', { i: b, a, k: I.k, res, lv: h ? h.lv : 0, gold, lunch: A.lunch || 0, type: Bt.type, typeA: A.type, tierA: A.tier });
        this._synT = null; this.synMods();
        return true;
      }
      mergeTw(a, b) {
        const A = this.tiles[a].tower, Bt = this.tiles[b].tower, g = gOf(Bt), I = this.mergeInfo(a, b);
        if (I.block) { this.emit('mergeNo', { i: b, why: I.block }); return false; }
        this.tiles[a].tower = null; this.tiles[a].warn = null; this.tiles[b].warn = null;
        this.stats.merges++;
        this.emit('mergeFrom', { a, b, type: Bt.type, tier: Bt.tier, typeA: A.type });
        if (g >= 5) {   // 신화 2 → 각성 카드
          for (const t of A.tr) { const h = Bt.tr.find(x => x.k === t.k); if (h) h.lv = Math.min(P.trMax, h.lv + t.lv); }
          Bt.awkReady = 1; Bt.awkOpts = this.awkOffer(Bt); this.emit('awkReady', { i: b }); this.emit('pmerge', { i: b, g: 5, awk: 1, type: Bt.type });
          this._synT = null; this.synMods(); return true;
        }
        if (g === 4 && !this.mythFree) this.mythStones -= P.mythStones;
        let ng = g + 1;
        if (this.luckyMerge && ng < 4 && this.r() < this.luckyMerge) ng++;   // 판 규칙 카드 '행운의 합치기'
        Bt.tr = I.tr; Bt.lunch = 0; Bt.born = this.t; Bt.dmgW = (Bt.dmgW || 0) + (A.dmgW || 0); Bt.dmgAll = (Bt.dmgAll || 0) + (A.dmgAll || 0);
        this.setTier(b, TIER_OF[ng], ng === 4 ? 'legend' : ng === 5 ? 'mythic' : 'merge');
        { const S = this.slotsOf(Bt); if (Bt.tr.length > S) { Bt.tr.sort((x, y) => y.lv - x.lv); Bt.tr.length = S; } }
        this.stats.gradeUps++;
        if (ng === 4) { this.stats.legendsMade++; if (!this._firstLeg) this._firstLeg = this.round; this.misAdd('legend2', 1); }
        if (ng === 5) { this.stats.myths++; if (!this._firstMyth) this._firstMyth = this.round; }
        if (ng === 3 && !this._firstHero) this._firstHero = this.round;
        this.emit('pmerge', { i: b, g: ng, from: g, type: Bt.type, jump: ng - g > 1, lost: I.lost.length });
        this.misAdd('merge20', 1); this._synT = null; this.synMods();
        return true;
      }
      // 옛 레벨 문턱 · 갈래 카드(v4에서 뺌 — 화면 · 봇이 부르면 아무것도 안 함)
      gateInfo() { return null; }
      checkUp() { }
      nextLv() { return null; }
      branches() { return ['atk']; }
      preview(i) { const s = this.statOf(i); return { now: s, nx: s }; }
      gradeUp() { return false; }
      statOf(i) {   // 화면용: 공격력(탄 1발 피해) · 초당 피해 · 공격 속도(초당) · 사거리(칸)
        const T = D.TIER, tw = this.tiles[i].tower, hit = this.dmgMul(i) * T.dmg[tw.tier], aps = this.apsOf(i);
        const n = tw.type === 'gatling' ? (tw.tier <= 3 ? 3 * T.shots[tw.tier] : 3) : Math.max(1, T.shots[tw.tier]);
        const base = D.TOWERS[tw.type].atk * T.dmg[1] * T.shots[1] * D.TOWERS[tw.type].aps * T.aps[1];
        return { hit, n, dps: hit * n * aps, idx: hit * n * aps / Math.max(1e-6, base), aps, rng: this.rangePx ? this.rangePx(i) / 100 : 0 };
      }
      awkOffer(tw) {
        const pool = AWK_ALL.concat(AWK_FAM[tw.type] || []).filter(c => !tw.awk.some(a => a.id === c.id)).map(c => c.id);
        for (let n = pool.length - 1; n > 0; n--) { const j = this.rand(n + 1); [pool[n], pool[j]] = [pool[j], pool[n]]; }
        return pool.slice(0, 3);
      }
      awaken(i, id) {
        const tw = this.tiles[i] && this.tiles[i].tower; if (!tw || !tw.awkReady || this.over) return false;
        if (!(tw.awkOpts || []).includes(id)) id = tw.awkOpts[0];
        tw.awk.push({ id, s: tw.awk.length }); tw.awkReady = 0; tw.awkOpts = null;
        this.emit('awaken', { i, id, s: tw.awk.length - 1, type: tw.type });
        return true;
      }
      // 보스 교란이 등급을 바꾸면(망치 −1 · 마술사 +1) 레벨도 그 등급 범위로
      setTier(i, tier, why, lucky) {
        const tw = this.tiles[i] && this.tiles[i].tower, g0 = tw ? gOf(tw) : 0;
        const r = super.setTier(i, tier, why, lucky);
        if (this.prepOn && tw && tw.lv != null && why !== 'merge') { const g = gOf(tw); if (g !== g0) { tw.lv = Math.max(P.lvStart[g], Math.min(tw.lv, g < 5 ? this.thrOf(g) - 1 : tw.lv)); tw.ready = 0; this.checkUp(i); } }
        return r;
      }
    }
    for (const k of Object.keys(Base)) if (!(k in PrepGame)) PrepGame[k] = Base[k];
    PrepGame.__short = P.short;
    SIM.Game = PrepGame;
    return PrepGame;
  }

  // ---------------------------------------------------------------- 봇(밸런스 · 자동 확인용)
  // 봇 카드 선호(앞일수록 먼저) — BOTRC='ids,...'로 바꿔 비교
  const BOT_RC = (isNode && process.env.BOTRC ? process.env.BOTRC.split(',') : ['bond', 'cap', 'lucky', 'pocket', 'amp', 'mythway', 'giant', 'rare', 'twin', 'cheap', 'feast', 'interest', 'goldw', 'lunch', 'blaze', 'swift', 'lone']);
  // [v4] 봇 = 같은 그림 짝을 보면 바로 합침(높은 등급 · 장 습성에 맞는 계열 먼저) → 강화 → 소환 → 한도가 차면 짝 없는 약한 캐릭터를 센 캐릭터에 먹임
  function bot(g) {
    if (g.over || !g.prepOn) return;
    if (g.rcOffer) { const pick = BOT_RC.find(id => g.rcOffer.includes(id)) || g.rcOffer[0]; g.rcPick(pick); return; }
    for (const t of g.towersList()) if (t.tower.awkReady) { g.awaken(t.i, t.tower.awkOpts[0]); return; }
    const D = g.constructor.__D || (isNode ? require('../../js/data.js') : root.DATA);
    if (g.cmdReady && g.cmdReady() && D.COMMANDERS[g.cmd.id] && D.COMMANDERS[g.cmd.id].mode === 'tap' && g.phase === 'battle') g.useCommander();
    const fit = k => (g.habits ? g.habits() : []).reduce((a, h) => a + ((P.habGood[h] || []).includes(k) ? 1 : 0), 0);
    const L = g.towersList().filter(t => !t.occ), gr = t => GRADE_(g, t.tower);
    const cov = t => g.pathCover(t.i, g.rangeOf(t.i));
    // 1) 합치기: 같은 계열 + 같은 등급 짝(못 합치는 짝 제외) — 남는 자리는 길을 더 덮는 쪽
    let best = null, bs = -1;
    for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++) {
      const p = L[x], q = L[y]; if (p.tower.type !== q.tower.type || p.tower.tier !== q.tower.tier) continue;
      if (!g.canMerge(p.i, q.i)) continue;
      const s = gr(p) * 10 + fit(p.tower.type); if (s > bs) { bs = s; best = cov(p) >= cov(q) ? [q.i, p.i] : [p.i, q.i]; }
    }
    if (best && !(isNode && process.env.BOTNOMERGE)) { g.feed(best[0], best[1]); return; }
    const empty = g.tiles.filter(t => !t.tower && !t.blocked).length, full = g.capFull ? g.capFull() : false;
    // 2) 강화: 판 위 힘(등급 3^g)이 가장 큰 계열
    if (g.round >= 2) {
      const cl = {}; for (const t of L) cl[t.tower.type] = (cl[t.tower.type] || 0) + Math.pow(3, gr(t));
      const top = Object.keys(cl).sort((a, b) => cl[b] - cl[a])[0];
      if (top && g.gold >= g.upgradeCost(top) && (g.upgradeCost(top) <= g.rollCost * 2.2 || g.gold - g.upgradeCost(top) >= g.rollCost * 1.5)) { g.upgrade(top); return; }   // 남는 금화(소환 1.5번 몫 넘게)는 강화로
    }
    // 3) 소환
    if (g.gold >= g.rollCost && empty > 0 && !full) { g.summon(); return; }
    // 4) 한도가 차면: 짝이 없는 가장 약한 캐릭터(습성에 안 맞고 · 계열이 둘 이상인 것 먼저)를 흔적이 오르는 센 캐릭터에 먹임
    if ((full || empty === 0) && g.gold >= g.rollCost * 0.9 && L.length >= 3) {
      const cnt = {}; for (const t of L) cnt[t.tower.type] = (cnt[t.tower.type] || 0) + 1;
      const fod = L.filter(t => !t.tower.locked).sort((a, b) => (gr(a) * 10 + fit(a.tower.type) * 3 + (cnt[a.tower.type] === 1 ? 5 : 0)) - (gr(b) * 10 + fit(b.tower.type) * 3 + (cnt[b.tower.type] === 1 ? 5 : 0)))[0];
      if (fod) {
        const tg = L.filter(t => t !== fod && g.pairKind(fod.i, t.i) === 'feed').map(t => ({ t, I: g.feedInfo(fod.i, t.i) }))
          .sort((a, b) => ((b.I.kind === 'up' || b.I.kind === 'empty') - (a.I.kind === 'up' || a.I.kind === 'empty')) || (gr(b.t) - gr(a.t)))[0];
        if (tg) { g.feed(fod.i, tg.t.i, tg.I.kind === 'full' ? 'gold' : null); return; }
      }
    }
    // 5) 준비 시간: 길을 덜 덮는 캐릭터를 더 덮는 빈 칸으로(단거리 먼저 · 센 캐릭터 먼저)
    if (g.phase === 'prep' && g.canMove && !(isNode && process.env.BOTNOMOVE)) {
      const free = g.tiles.filter(t => !t.tower && !t.blocked);
      const sh = t => (P.fam[t.tower.type] && !P.fam[t.tower.type].fly ? 1 : 0);
      const order = L.slice().sort((x, y) => sh(y) - sh(x) || gr(y) - gr(x));
      for (const t of order) {
        const r = g.rangeOf(t.i), c0 = g.pathCover(t.i, r); let bi = null, bc = c0 + 0.04;
        for (const e of free) { const c = g.pathCover(e.i, r); if (c > bc) { bc = c; bi = e.i; } }
        if (bi != null) { g.moveTo(t.i, bi); return; }
      }
    }
    if (g.phase === 'prep') g.startBattle();
  }
  const GRADE_ = (g, tw) => (g.constructor.GRADE || {})[tw.tier] || tw.tier;

  const API = { install, P, TR, BR, BR_OF, AWK_ALL, AWK_FAM, AWK_BY, awkText, bot, RC, RC_BY, SYN_TXT, get on() { return on; } };
  if (isNode) module.exports = API; else root.PREP3 = API;
})(typeof window !== 'undefined' ? window : globalThis);
