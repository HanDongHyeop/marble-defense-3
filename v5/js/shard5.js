/* 2026-12-30 소환서 조각(오너 아이템 56c) — 무한 원정에서만 나옴. 모으면 새 계열을 여는 재화(기본 여섯 계열은 처음부터 열려 있음).
   지금은 조각이 쌓이고 need(100)개가 되면 '소환 가능'이 되는 데까지. 새 계열 그림과 여는 일은 다음 작업(오너 범위).
   아직 안 정한 것은 V 두 칸으로 바꿈 — 조각을 읽고 쓰는 곳은 모두 n · add · ready 만 거치므로 다른 파일은 안 고침:
     kind  'one' = 조각 하나로 모든 계열 · 'fam' = 계열마다 따로(fams 에 새 계열 이름을 적으면 켜짐)
     order 'next' = fams 차례대로 · 'pick' = 골라서
   저장: 하나로 = META.shard(수) · 계열마다 = META.shardF { 계열: 수 } · 연 계열 = META.famOpen [계열] */
(function (root) {
  const C = root.SHARD5 = { V: { need: 100, kind: 'one', order: 'next', fams: [] } }, V = C.V;
  const whole = v => Math.max(0, Math.floor(+v || 0)), per = () => V.kind === 'fam' && V.fams.length > 0;
  C.opened = M => (M && M.famOpen) || [];
  C.left = M => V.fams.filter(f => !C.opened(M).includes(f));                      /* 아직 안 연 새 계열 */
  C.now = M => per() ? C.left(M)[0] || V.fams[0] : null;                            /* 계열마다일 때 지금 모으는 계열 */
  C.n = (M, f) => !M ? 0 : per() ? whole((M.shardF || {})[f || C.now(M)]) : whole(M.shard);
  C.add = (M, n, f) => { if (per()) { const S = M.shardF || (M.shardF = {}), k = f || C.now(M); return S[k] = whole(whole(S[k]) + (+n || 0)); } return M.shard = whole(whole(M.shard) + (+n || 0)); };
  C.set = (M, v, f) => C.add(M, whole(v) - C.n(M, f), f);                          /* 디버그 충전 */
  C.can = (M, f) => C.n(M, f) >= V.need;                                            /* 소환 가능 */
  /* 지금 열 수 있는 계열 목록(다음 작업의 여는 화면이 씀) */
  C.ready = M => { const L = C.left(M); if (per()) { const R = L.filter(f => C.can(M, f)); return V.order === 'next' ? R.filter(f => f === L[0]) : R; } return !C.can(M) ? [] : V.order === 'next' ? L.slice(0, 1) : L; };
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
