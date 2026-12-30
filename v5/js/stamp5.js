/* 2026-12-28 계열 주사위 도장판(오너 아이템 57 · 55 추천안 A) — 규칙과 저장만. 화면 = js/codexui5.js 「도장판」 쪽.
   주사위 6계열 × 전장 9(스테이지 3 × 난이도 3) = 54칸. 그 계열 주사위를 끼고 본편 그 곳을 이기면 도장.
   찍는 곳 = js/relicu5.js U.end(본편 승리 · 계열 주사위를 낀 판).
   저장 = META.stamp { v: 1, d: { 'fire:meadow:0': 이긴 수 } } — 스테이지는 id로 적음(순서가 바뀌거나 늘어도 안 깨짐).
   보상 = 꾸미기(꾸미기)만. 힘 · 유물과 섞지 않음. 받은 것은 도장에서 바로 계산(따로 저장하지 않음) */
(function (root) {
  const D = root.D5 || (typeof require === 'function' ? require('./data5.js') : null), T = root.STAMP5 = {};
  const fams = () => D.FAMS6, stages = () => D.STAGES.filter(s => s.ready !== false);
  const rec = M => { const s = M.stamp; if (!s || !s.d) M.stamp = { v: 1, d: {} }; return M.stamp.d; }, key = (f, si, d) => f + ':' + D.STAGES[si].id + ':' + d;
  T.key = key; T.fams = fams;
  T.has = (M, f, si, d) => !!(M.stamp && M.stamp.d && M.stamp.d[key(f, si, d)]);
  T.all = () => { const L = []; for (const f of fams()) stages().forEach((s, si) => { for (let d = 0; d < 3; d++) L.push([f, si, d]); }); return L; };
  T.count = (M, f) => T.all().filter(([g, si, d]) => (!f || f === g) && T.has(M, g, si, d)).length;
  /* 찍기: 처음이면 { first, got: 이번에 새로 채운 보상 } */
  T.add = (M, f, si, d) => { if (!fams().includes(f) || !stages()[si] || !(d >= 0 && d < 3)) return null; const r = rec(M), k = key(f, si, d), b = T.rewards(M, f).map(q => q.ok); r[k] = (r[k] || 0) + 1; if (r[k] === 1) (M.stamp.nw || (M.stamp.nw = {}))[k] = 1; return { first: r[k] === 1, key: k, got: T.rewards(M, f).filter((q, i) => q.ok && !b[i]).map(q => q.k) }; };
  /* 계열마다 셋: 쉬움 줄 = 깃발 · 보통 줄 = 신화 유닛 · 모두 = 굴림판 */
  T.rewards = (M, f) => { const S = stages(), row = d => S.filter((s, si) => T.has(M, f, si, d)).length, n = S.length; return [['flag', row(0), n], ['unit', row(1), n], ['mat', T.count(M, f), n * 3]].map(([k, v, m]) => ({ k, v, n: m, ok: v >= m })); };
  /* 받은 꾸미기 쓰기(2026-12-30): 깃발 = 탐험 장면 위쪽에 걸림 · 신화 유닛 = 로비 판 위에 섬 · 굴림판 = 판 안 주사위 칸 바닥에 깔림. 한 가지씩만, 다시 누르면 내림. 힘에는 안 닿음. 저장 = META.stamp.on { flag, unit, mat: 계열 } */
  T.WEAR = ['flag', 'unit', 'mat'];
  /* 아직 안 찍어 보인 도장(2026-12-30 오너 "도장 탭에 들어가면 달성한 칸이 자동으로 찍히게"): 이긴 순간 저장은 끝났고, 도장판을 열면 한꺼번에 쾅. 저장 = META.stamp.nw { 도장 이름: 1 } */
  T.pend = M => { const w = (M.stamp && M.stamp.nw) || {}; return T.all().filter(([f, si, d]) => w[key(f, si, d)] && T.has(M, f, si, d)); };
  /* 찍어 보임: 이번에 찍히는 칸 + 그 덕에 새로 채워진 보상. 그 자리가 비어 있던 꾸미기는 바로 씀(on = 지금 걸린 것) */
  T.land = M => { const L = T.pend(M); if (!L.length) return null; const got = [], fs = [...new Set(L.map(q => q[0]))], w = M.stamp.nw, d0 = M.stamp.d, d1 = {}; for (const k in d0) if (!w[k]) d1[k] = d0[k];
    for (const f of fs) { const b = T.rewards({ stamp: { d: d1 } }, f); T.rewards(M, f).forEach((q, i) => { if (q.ok && !b[i].ok) got.push({ f, k: q.k }); }); } M.stamp.nw = {}; for (const g of got) if (!T.worn(M, g.k)) T.wear(M, g.k, g.f); for (const g of got) g.on = T.worn(M, g.k) === g.f; return { L, got }; };
  /* 정리(켤 때마다): ① 그 계열 주사위를 한 번도 못 가졌는데 찍힌 칸 = 옛 시험 단추로 찍힌 것 → 지우지 않고 stamp.old로 옮김(오너 12-30 "기사 주사위를 가진 적이 없는데 9칸이 다 찍혔다") ② 예전에 받았지만 안 걸린 보상은 한 번만 걸어 줌 */
  T.tidy = (M, has) => { const s = M.stamp; if (!s || !s.d) return 0; let n = 0; if (has) for (const k in s.d) if (!has(k.split(':')[0])) { (s.old || (s.old = {}))[k] = s.d[k]; delete s.d[k]; if (s.nw) delete s.nw[k]; n++; }
    if (s.on) for (const k in s.on) if (s.on[k] && !T.worn(M, k)) s.on[k] = null; if (!s.w2) { s.w2 = 1; const p = T.pend(M).map(q => q[0]); for (const k of T.WEAR) if (!T.worn(M, k) && (k === 'mat' || !s.on)) { const f = T.fams().find(f => !p.includes(f) && T.rewards(M, f).some(q => q.k === k && q.ok)); if (f) T.wear(M, k, f); } n++; } return n; };
  const got = (M, k, f) => fams().includes(f) && T.rewards(M, f).some(q => q.k === k && q.ok);
  T.worn = (M, k) => { const f = M.stamp && M.stamp.on && M.stamp.on[k]; return f && got(M, k, f) ? f : null; };
  T.wear = (M, k, f) => { if (!T.WEAR.includes(k) || !got(M, k, f)) return null; rec(M); const o = M.stamp.on || (M.stamp.on = {}); if (T.worn(M, k) === f) delete o[k]; else o[k] = f; return T.worn(M, k); };
  T.clear = M => { M.stamp = { v: 1, d: {} }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
