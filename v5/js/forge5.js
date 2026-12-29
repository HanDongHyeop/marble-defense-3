/* 2026-12-30 밤 탐험 대원 무기 강화 — 성장 트리를 다 연 뒤의 다음 길(오너 12-29 "하나를 끝까지 키울 즈음 다음 길이 열리게").
   왜: 봇 9계정으로 재니 트리 · 숙련 · 별의 단련까지 130판쯤이면 다 끝나고, 그 뒤 판마다 받는 기원석 약 1,150개와 보스 인장을 쓸 곳이 없었음.
   열림 = 성장 트리의 칸(반복 칸 빼고)을 모두 엶. 대원(계열)마다 +1씩, 끝 +60. 값 = 기원석, 10번째마다 보스 인장도.
   한 번 = 그 대원 힘 ×s, 10번째는 큰 강화 ×b. 실패 · 깨짐 없음(운으로 잃는 것 없음).
   탐험 전투력에만 닿음 — 판 안 유닛 · 본편 난이도는 한 줄도 안 바뀜. 저장 = META.exp.fg { 계열: 단계 } · 화면 = js/awakeui5.js 의 [각성 | 무기] · 끄기 ?forge=0 · 재기 = FG=1 tools/tree_curve5.js */
(function (root) {
  const D = root.D5, X = root.EXP5, A = root.AWAKE5; if (!D || !X || !A || !A.on) return;
  const F = root.FORGE5 = { on: !(typeof location !== 'undefined' && /[?&]forge=0/.test(location.search)) && !(typeof process !== 'undefined' && process.env && process.env.FG === '0'), K: { c0: 150, cg: 1.07, s: 1.035, b: 1.15, max: 60, step: 10, mk: 10 } };
  if (!F.on) return; const K = F.K;
  F.open = M => X.isOpen(M) && D.TREE.every(n => n.rep || (M.nodes || {})[n.id]);
  F.lv = (M, f) => +((M && M.exp && M.exp.fg || {})[f]) || 0;
  F.mulA = a => { const b = Math.floor(a / K.step); return Math.pow(K.s, a - b) * Math.pow(K.b, b); };
  F.cost = a => Math.round(K.c0 * Math.pow(K.cg, a) / 5) * 5;
  F.mark = a => (a + 1) % K.step === 0 ? K.mk * (a + 1) / K.step : 0;   /* a → a+1 에 드는 보스 인장 */
  /* why: '' 할 수 있음 · lock 트리가 남음 · none 대원 없음 · max 끝 · poor 기원석 모자람 · mark 인장 모자람 */
  F.can = (M, f) => { const a = F.lv(M, f); return !F.open(M) ? 'lock' : !X.acc(M).rec[f] ? 'none' : a >= K.max ? 'max' : (M.orig || 0) < F.cost(a) ? 'poor' : (M.mark || 0) < F.mark(a) ? 'mark' : ''; };
  F.sum = M => X.FAMS.reduce((s, f) => s + F.lv(M, f), 0);
  F.fresh = M => F.open(M) && !F.sum(M) && X.FAMS.some(f => !F.can(M, f)) ? 1 : 0;   /* 처음 열렸는데 아직 한 번도 안 해 봄 */
  F.up = (M, f) => { if (F.can(M, f)) return null; const E = X.settle(M), a = F.lv(M, f), c0 = X.cp(M), n = F.cost(a), m = F.mark(a); M.orig -= n; if (m) M.mark -= m; (E.fg || (E.fg = {}))[f] = a + 1; return { f, a0: a, a1: a + 1, big: (a + 1) % K.step === 0, cost: n, mark: m, c0, c1: X.cp(M) }; };
  const p0 = X.pf; X.pf = (M, R, f) => p0(M, R, f) * (M ? F.mulA(F.lv(M, f)) : 1);
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
