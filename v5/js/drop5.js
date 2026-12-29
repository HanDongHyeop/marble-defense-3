/* 2026-12-28 아이템 · 코어 지우기(오너 아이템 56 추가 지시 — 게임 전체 규칙). 화면 = js/ui5.js · js/dropui5.js
   ① 준비 때 언제든 지울 수 있다(상한과 상관없음). 지우면 능력이 사라지고, 나무탑 위에 있던 유닛은 길 안쪽으로 내려온다
   ② 돌려받는 값: 아이템 = 산 값(단계마다 합)의 절반, 코어 = 정수 1 — 둘 다 Slotbound와 같음(아이템 50% · 코어 +1)
   ③ 상한: 코어 = 4 · 5 · 6(난이도), 아이템 = 6가지(오너 2026-12-29, Slotbound와 같음. 8칸보다 본편 봇 승률이 조금 낮음 — 표 = autodev/04_측정.md). 이미 가진 물건의 단계 올리기는 칸을 안 쓴다
   ④ 코어가 꽉 차도 고르기는 나온다: 하나를 지우고 새로 고르거나 그냥 넘어감. 끄기 = ?drop=0 · 노드 DROP=0 */
(function (root) {
  const D = root.D5, Game = root.Game5; if (!D || !Game || D.DROP) return; const P = Game.prototype;
  const off = (root.location && /[?&]drop=0/.test(root.location.search)) || (typeof process !== 'undefined' && process.env && process.env.DROP === '0');
  const X = D.DROP = { on: !off, cap: off ? 99 : typeof process !== 'undefined' && process.env && +process.env.ICAP || 6, core: 1, back: 0.5, up: typeof process !== 'undefined' && process.env && process.env.UPN != null ? +process.env.UPN : 1 };
  const W = (k, fn) => { const o = P[k]; P[k] = function (...a) { return fn.call(this, o, a); }; };
  Object.defineProperty(P, 'coreCap', { get() { return 4 + (this.diff || 0); }, configurable: true });
  P.coreFull = function () { return this.cores.length >= this.coreCap; };
  P.itemKinds = function () { return new Set(this.items).size; };
  P.itemFull = function (k) { return !this.item(k) && this.itemKinds() >= X.cap; };   /* k를 새로 사면 칸이 모자람 */
  X.itemBack = (g, k) => { const n = g.item(k); return n ? Math.ceil(D.ITEM[k].p * n * X.back) : 0; };
  P.canDrop = function () { return X.on && this.phase === 'prep'; };
  P.dropCore = function (k) { const i = this.cores.indexOf(k); if (!this.canDrop() || i < 0) return false; this.cores.splice(i, 1);
    if (k === 'grail') this.grail = 0; if (k === 'ban') this.banNext = null; if (k === 'nmedal') this.medals = 0; if (k === 'leaf') this.halfNext = false; if (k === 'rewind') this.cdisc = 0;   /* 그 코어가 걸어 둔 것도 함께 */
    this.ess += X.core; this.emit({ t: 'drop', core: k, v: X.core }); return true; };
  P.dropItem = function (k) { const n = this.item(k); if (!this.canDrop() || !n) return false; const v = X.itemBack(this, k);
    if (D.PL && D.PL.K && D.PL.K[k] && this.places) { const L = this.places.filter(p => p.k === k); this.places = this.places.filter(p => p.k !== k); for (const p of L) { const u = p.u && this.unit(p.u); if (!u) continue; u.tw = 0; const s = this.freeSpot(D.baseStats(u.fam, u.g, u.star, u.br)[3] < 100); u.pos = { a: s.a, l: s.l }; this.unstack(u); this.emit({ t: 'dropoff', u: u.id, a: p.a, l: p.l }); } }
    if (k === 'charm') this.lives = Math.max(1, this.lives - n);
    this.items = this.items.filter(x => x !== k); this.ess += v; this.emit({ t: 'drop', item: k, v }); return true; };
  if (off) return;
  W('buy', function (o, a) { const k = this.shop && this.shop.items[a[0]]; if (k && this.itemFull(k)) return false; return o.apply(this, a); });
  /* 6칸 보정(2026-12-29): 칸이 꽉 차면 진열 셋 중 X.up 개는 가진 물건의 단계 올리기(더 올릴 것이 있을 때만). 칸이 비어 있을 때는 전과 같음 */
  W('rollShop', function (o, a) { const r = o.apply(this, a), S = this.shop; if (!X.up || this.itemKinds() < X.cap) return r; const own = k => !!this.item(k), can = [...new Set(this.items)].filter(k => D.ITEM[k].v && this.item(k) < D.itemMax(k));
    for (let i = 2; i >= 0 && S.items.filter(own).length < X.up; i--) { if (!S.items[i] || own(S.items[i])) continue; const L = can.filter(k => !S.items.some((q, j) => j !== i && (q === k || D.ITEM[q].g === D.ITEM[k].g))); if (!L.length) break; S.items[i] = L[(this.rnd() * L.length) | 0]; } return r; });
  /* 꽉 찬 채로 고르면(봇 · 「유지하고 넘어가기」) 새 코어 없이 넘어감 */
  W('resolve', function (o, a) { const p = this.pending[0]; if (p && p.type === 'core' && (a[0] === -1 || this.coreFull())) { this.pending.shift(); this.emit({ t: 'coreskip' }); return; } return o.apply(this, a); });
})(typeof window !== 'undefined' ? window : globalThis);
