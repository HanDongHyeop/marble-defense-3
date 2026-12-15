// 복권 바운드 — 주사위 굴림 · 넛지 생성기 v3(오너 2026-12-15 · _기획/복권바운드/04_주사위_소환_규칙_초안.md 0-2절). 화면 · 게임 상태 없는 순수 함수 — sim5.js 와 proto/dice.html 이 같이 씀.
//   dice  = 주사위 3개의 면 목록 [[계열…], [계열…], [계열…]](면이 늘면 같은 계열이 여러 번)
//   state = { dice, front: [면 번호 ×3], side: [면 번호 ×3] }   (side = 보이는 옆면: 주사위1 왼쪽 아래 · 주사위2 아랫면 · 주사위3 오른쪽 아래)
//   P     = 확률 묶음 — DiceRule.params(D5) 로 만들거나 직접: { P2, P3, Q, TEASE2, TEASE3, HID, CAP, PAIR, TRIPLE, ADD, KEEP }
//   rng   = () => 0~1
(function (root) {
  const SIDE = ['l', 'd', 'r'], KNOWN = { l: 'r', d: 'u', r: 'l' };   // 보이는 옆면 자리 → 그 면이 앞으로 오는 넛지 방향
  const famCount = faces => new Set(faces).size;
  const idxOf = (faces, test, not) => faces.map((f, j) => j).filter(j => !(not || []).includes(j) && test(faces[j]));
  const pick = (a, rng) => a[(rng() * a.length) | 0];
  const shuffle3 = rng => { const a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 면이 늘어난 계열은 그만큼 자주: 그 계열 면 수 ÷ (면 수 ÷ 계열 수). 6면 · 계열 하나씩 = 1
  const mult = (faces, fams, not) => { const rest = idxOf(faces, () => true, not).map(j => faces[j]), n = rest.length; if (!n) return 0; const c = rest.filter(f => fams.includes(f)).length, k = fams.filter(f => rest.includes(f)).length; return k ? (c / n) * famCount(rest) / k : 0; };
  const chance = (p, m, P) => Math.min(P.CAP == null ? 0.85 : P.CAP, p * m);
  function match(fr) { const c = {}; for (const f of fr) c[f] = (c[f] || 0) + 1; let fam = null, n = 0; for (const k in c) if (c[k] > n) { n = c[k]; fam = k; } return { fam, n, kind: n >= 3 ? 'triple' : n === 2 ? 'pair' : 'none' }; }
  // 넛지했을 때 새 짝/3개를 만드는 계열(= 다른 두 주사위 정면 중 내 정면과 다른 것)
  function targets(fr, i) { return [...new Set(fr.filter((f, j) => j !== i && f !== fr[i]))]; }
  // 보이는 옆면 하나 정하기(주사위 i). tease = 미끼 확률(0이면 안 맞는 면만)
  function chooseSide(state, i, tease, want, P, rng) {
    const faces = state.dice[i], fr = state.front.map((j, k) => state.dice[k][j]), not = [state.front[i]];
    if (tease > 0 && want && want.length && rng() < chance(tease, mult(faces, want, not), P)) { const a = idxOf(faces, f => want.includes(f), not); if (a.length) return { j: pick(a, rng), tease: true }; }
    const bad = fr.filter((f, k) => k !== i);   // 안 맞는 면 = 다른 두 주사위 정면 계열이 아님
    let a = idxOf(faces, f => !bad.includes(f), not); if (!a.length) a = idxOf(faces, () => true, not);
    return { j: pick(a, rng), tease: false };
  }
  // 상태에 맞는 미끼(주사위 i 몫): 셋 다 다름 → TEASE2(다른 두 정면 중 하나) · 짝에서 i가 홀로 다름 → TEASE3(짝 계열)
  function teaseFor(fr, i, P) {
    const m = match(fr);
    if (m.n === 1) return { p: P.TEASE2, want: fr.filter((f, k) => k !== i) };
    if (m.n === 2 && fr[i] !== m.fam) return { p: P.TEASE3, want: [m.fam] };
    return { p: 0, want: null };
  }
  const DiceRule = {
    SIDE, KNOWN,
    sideDir: i => SIDE[i],            // 보이는 옆면 자리
    knownDir: i => KNOWN[SIDE[i]],    // 보이는 옆면이 앞으로 오는 넛지 방향(주사위1 = 'r' · 주사위2 = 'u' · 주사위3 = 'l')
    match, targets,
    params(D) { return { SHUF: D.DICE_SHUFFLE == null ? 1 : D.DICE_SHUFFLE, P2: D.DICE_P2, P3: D.DICE_P3, Q: D.DICE_Q, TEASE2: D.DICE_TEASE2, TEASE3: D.DICE_TEASE3, HID: D.DICE_HID3 || 0, CAP: D.DICE_PCAP, PAIR: D.DICE_PAIR, TRIPLE: D.DICE_TRIPLE, ADD: D.DICE_NUDGE_ADD, KEEP: D.DICE_NUDGE_KEEP }; },
    // 굴림(오너 12-15 ②): 규칙 순서(1번 → 2번 → 3번)로 결과를 먼저 다 정한 뒤, 세 결과를 왼 · 가운데 · 오른 자리에 무작위로 섞어 놓는다(P.SHUF).
    //   그래서 미끼 옆면 · 짝 · 잭팟이 늘 오른쪽 주사위에만 생기지 않는다. 화면은 왼쪽부터 하나씩 멈춤. 각 자리 주사위의 면 목록은 그 자리 것을 씀.
    roll(dice, nudgeLeft, P, rng, force) {
      if (!P.SHUF) return DiceRule.rollSeq(dice, nudgeLeft, P, rng, force);
      const perm = shuffle3(rng);                       // 규칙 순서 k번 결과 → 자리 perm[k]
      const r = DiceRule.rollSeq(perm.map(q => dice[q]), nudgeLeft, P, rng, force);
      const front = [], side = [];
      perm.forEach((q, k) => { front[q] = r.front[k]; side[q] = r.side[k]; });
      const state = { dice, front, side }, fr = front.map((j, i) => dice[i][j]);
      return { front: front.slice(), side: side.slice(), fr, sd: side.map((j, i) => dice[i][j]), kind: r.kind, fam: r.fam, n: r.n, units: r.units, tease: r.tease >= 0 ? perm[r.tease] : -1, perm, state };
    },
    // 규칙 순서 그대로(섞지 않음): 1번 → 2번 → 3번. nudgeLeft > 0 일 때만 미끼 옆면. force = 'pair' 면 짝 이상 보장(유닛 0일 때 첫 굴림)
    rollSeq(dice, nudgeLeft, P, rng, force) {
      const f = [], front = [];
      front[0] = (rng() * dice[0].length) | 0; f[0] = dice[0][front[0]];
      // 주사위2
      { const fs = dice[1], hit = force === 'pair' || rng() < chance(P.P2, mult(fs, [f[0]]), P); let a = idxOf(fs, x => hit ? x === f[0] : x !== f[0]); if (!a.length) a = idxOf(fs, () => true); front[1] = pick(a, rng); f[1] = fs[front[1]]; }
      // 주사위3
      { const fs = dice[2]; let a;
        if (f[0] === f[1]) { const hit = rng() < chance(P.P3, mult(fs, [f[0]]), P); a = idxOf(fs, x => hit ? x === f[0] : x !== f[0]); }
        else { const two = [f[0], f[1]], hit = rng() < chance(P.Q, mult(fs, two), P); a = idxOf(fs, x => hit === two.includes(x)); }
        if (!a.length) a = idxOf(fs, () => true); front[2] = pick(a, rng); f[2] = fs[front[2]]; }
      const state = { dice, front, side: [0, 0, 0] }, m = match(f); let tease = -1;
      for (let i = 0; i < 3; i++) {   // 미끼는 셋 다 다름 = 주사위3만 · 짝 = 홀로 다른 주사위만
        let t = { p: 0, want: null };
        if (nudgeLeft > 0) { if (m.n === 1 && i === 2) t = { p: P.TEASE2, want: [f[0], f[1]] }; else if (m.n === 2 && f[i] !== m.fam) t = { p: P.TEASE3, want: [m.fam] }; }
        const s = chooseSide(state, i, t.p, t.want, P, rng); state.side[i] = s.j; if (s.tease) tease = i;
      }
      const units = m.n >= 3 ? P.TRIPLE : m.n === 2 ? P.PAIR : 0;
      return { front, side: state.side.slice(), fr: f.slice(), sd: state.side.map((j, i) => dice[i][j]), kind: m.kind, fam: m.n >= 2 ? m.fam : null, n: m.n, units, tease, state };
    },
    // 넛지: 주사위 i 를 dir(u · d · l · r) 쪽으로. 보이는 옆면 쪽 = 반드시 그 면 · 다른 쪽 = 미는 순간 정함(HID 확률로만 맞는 면, 기본 0 = 절대 안 맞음)
    //   state 를 바꿈. nudgeLeftAfter = 이 넛지를 쓴 뒤 남은 넛지 수(> 0 이면 새 옆면에 미끼 규칙)
    nudge(state, i, dir, nudgeLeftAfter, P, rng) {
      const faces = state.dice[i], fr0 = state.front.map((j, k) => state.dice[k][j]), oldF = fr0[i], known = dir === KNOWN[SIDE[i]], T = targets(fr0, i);
      let nf;
      if (known) nf = state.side[i];
      else { const not = [state.front[i], state.side[i]], hit = T.length > 0 && P.HID > 0 && rng() < chance(P.HID, mult(faces, T, not), P);
        let a = idxOf(faces, x => hit === T.includes(x), not); if (!a.length) a = idxOf(faces, x => !T.includes(x), not); if (!a.length) a = idxOf(faces, () => true, [state.front[i]]); nf = pick(a, rng); }
      state.front[i] = nf; const fr = state.front.map((j, k) => state.dice[k][j]), f = fr[i], cnt = fr.filter(x => x === f).length, m = match(fr);
      const add = f !== oldF && cnt >= 2 ? P.ADD : m.n >= 2 ? (P.KEEP || 0) : 0;
      const t = nudgeLeftAfter > 0 ? teaseFor(fr, i, P) : { p: 0, want: null }, s = chooseSide(state, i, t.p, t.want, P, rng); state.side[i] = s.j;   // 그 주사위 옆면만 새로
      return { i, dir, known, face: f, oldFace: oldF, add, fam: add ? (cnt >= 2 && f !== oldF ? f : m.fam) : null, kind: m.kind, n: m.n, fr, sd: state.side.map((j, k) => state.dice[k][j]), tease: s.tease };
    },
  };
  root.DiceRule = DiceRule;
  if (typeof module !== 'undefined' && module.exports) module.exports = DiceRule;
})(typeof window !== 'undefined' ? window : globalThis);
