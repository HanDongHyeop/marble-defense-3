/* 2026-12-29 아침 시안(오너 결정 대기 · 평소 꺼짐, 켜기 = 주소에 ?hold=1): 심판 웨이브(본편 5 · 15 · 25) = 「버티기」.
   정한 시간을 버티면 이김. 무리를 거의 다 잡으면(남은 적 2 이하) 다음 무리가 바로 나오고 조금씩 튼튼해짐 → 잘 싸울수록 더 많이 만나 누구나 조마조마함.
   시간이 다 되면 남은 적은 무너져 사라짐. 지는 규칙(심판에서 적이 성문에 닿으면 짐)은 그대로.
   값을 정한 근거 = autodev/밤_20261229/심판_두안_측정.md(8방식 승률 70 → 71%, 아슬한 승리 3 · 4 → 16 · 18%). 25웨이브는 아직 재지 않음. */
(function () {
  const root = typeof window !== 'undefined' ? window : globalThis, D = root.D5, P = root.Game5 && root.Game5.prototype; if (!D || !P) return;
  const on = typeof location !== 'undefined' ? /[?&]hold=1/.test(location.search) : !!(typeof process !== 'undefined' && process.env && process.env.HOLD === '1');
  const H = root.HOLD5 = { on, V: { T: { 5: 18, 15: 22, 25: 24 }, hp: { 5: 0.35, 15: 0.5, 25: 0.5 }, up: 0.12, left: 2, gap: 0.3, sq: 0.7 } };   /* 버틸 초 · 첫 무리의 생명력(지금의 몇 배) · 무리마다 더해지는 몫 · 몇 마리 남으면 다음 무리 · 그 뒤 몇 초 · 무리 안 간격 배수 */
  H.is = (G, w) => !!(H.on && G && !G.mode && H.V.T[w == null ? G.wave : w]);
  H.left = G => { const h = G && G.hold; return h && G.phase === 'battle' ? Math.max(0, h.T - G.t) : null; };
  if (!on) return;
  const sb = P.startBattle; P.startBattle = function () { const r = sb.apply(this, arguments); this.hold = null; if (r && r.ok && H.is(this)) { const V = H.V, k = V.hp[this.wave]; for (const q of this.queue) q.hp = Math.max(1, Math.round(q.hp * k)); this.hold = { T: V.T[this.wave], n: 0, base: this.queue.map(q => Object.assign({}, q)) }; } return r; };
  const tk = P.tick; P.tick = function () { const h = this.hold, V = H.V; if (h && this.phase === 'battle') {
    if (this.t >= h.T) { this.queue = []; for (const m of this.mons) if (!m.dead) { m.dead = true; m.hp = 0; this.emit({ t: 'mdie', m: m.id }); } }
    else if (!this.queue.length && this.mons.filter(m => !m.dead).length <= V.left) { h.n++; const f = 1 + V.up * h.n, a0 = h.base[0].at; this.queue = h.base.map(q => Object.assign({}, q, { at: this.t + V.gap + (q.at - a0) * V.sq, hp: Math.round(q.hp * f), lead: 0 })); } }
    return tk.apply(this, arguments); };
  /* 화면: 이름판 글(버티기 · 남은 초) + 그 아래 남은 시간 막대(보스 게이지와 같은 그림, 채움은 밝은 뼈색) — ui5.js 심판 이름판 줄이 부름 */
  H.text = G => { const l = H.left(G); return '버티기' + (l == null ? '' : ' ' + Math.ceil(l)); };
  H.bar = (P5, G, cx, y) => { const l = H.left(G); if (l == null) return; const c = P5.ctx, fr = P5.img('img/g/bb_A.png'), fi = P5.img('img/g/bb_lag.png'), w = 156, h = 11, x = Math.round(cx - w / 2), W = w - 18, v = Math.max(0, Math.min(1, l / G.hold.T)); if (fr && fr.width) c.drawImage(fr, x, y, w, h); const n = Math.round(W * v * 2) / 2; if (fi && fi.width && n > 0) c.drawImage(fi, 0, 0, fi.naturalWidth * v, fi.naturalHeight, x + 9, y + 3, n, 4.5); };
})();
