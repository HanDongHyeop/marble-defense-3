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
  T.add = (M, f, si, d) => { if (!fams().includes(f) || !stages()[si] || !(d >= 0 && d < 3)) return null; const r = rec(M), k = key(f, si, d), b = T.rewards(M, f).map(q => q.ok); r[k] = (r[k] || 0) + 1; return { first: r[k] === 1, key: k, got: T.rewards(M, f).filter((q, i) => q.ok && !b[i]).map(q => q.k) }; };
  /* 계열마다 셋: 쉬움 줄 = 깃발 · 보통 줄 = 신화 유닛 · 모두 = 굴림판 */
  T.rewards = (M, f) => { const S = stages(), row = d => S.filter((s, si) => T.has(M, f, si, d)).length, n = S.length; return [['flag', row(0), n], ['unit', row(1), n], ['mat', T.count(M, f), n * 3]].map(([k, v, m]) => ({ k, v, n: m, ok: v >= m })); };
  /* 받은 꾸미기 쓰기(2026-12-30): 깃발 = 탐험 장면 위쪽에 걸림 · 신화 유닛 = 로비 판 위에 섬. 한 가지씩만, 다시 누르면 내림. 힘에는 안 닿음. 저장 = META.stamp.on { flag: 계열, unit: 계열 } · 굴림판은 아직 쓰는 곳 없음 */
  T.WEAR = ['flag', 'unit'];
  const got = (M, k, f) => fams().includes(f) && T.rewards(M, f).some(q => q.k === k && q.ok);
  T.worn = (M, k) => { const f = M.stamp && M.stamp.on && M.stamp.on[k]; return f && got(M, k, f) ? f : null; };
  T.wear = (M, k, f) => { if (!T.WEAR.includes(k) || !got(M, k, f)) return null; rec(M); const o = M.stamp.on || (M.stamp.on = {}); if (T.worn(M, k) === f) delete o[k]; else o[k] = f; return T.worn(M, k); };
  T.clear = M => { M.stamp = { v: 1, d: {} }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
