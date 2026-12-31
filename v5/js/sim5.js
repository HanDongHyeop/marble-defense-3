// 복권 바운드 — 규칙 엔진(화면 없음 · 봇도 같이 씀). 복권 긁기 · 흡수(레벨 + 흔적) · 전직 · 코어 · 상점 · 전투
(function (root) {
  const D = root.D5;
  if (!root.DiceRule && typeof require !== 'undefined') require('./dice5.js');   /* v6.97 주사위 생성기 v3(js/dice5.js — 화면에선 index.html이 먼저 불러옴) */
  const mulberry = self => () => { let a = self.rs | 0; a = a + 0x6D2B79F5 | 0; self.rs = a; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const DT = 1 / 30;
  class Game {
    constructor(o) {
      o = o || {}; this.meta = o.meta || {}; this.rs = o.seed == null ? (Math.random() * 1e9) | 0 : o.seed; this.rnd = mulberry(this); this.headless = !!o.headless; this.stage = o.stage || 0; this.diff = o.diff || 0; this.dh = this.diff ? (D.DIFF_HP || [])[this.diff] || 1 : 1; this.br5 = D.BREATH ? 1 : 0; this.lt5 = D.LATE ? 1 : 0; this.reach = o.reach || 0; this.origFirst = 0; this.waves = D.DIFF[this.diff].waves;
      this.gold = D.GOLD0 + (this.has('gold1') ? 5 : 0) + (this.has('gold2') ? 5 : 0) + (this.has('gold3') ? 10 : 0); this.ess = (this.has('ess') ? 2 : 0) + (this.has('ess2') ? 2 : 0); this.lives = D.LIVES0 + (this.has('life1') ? 1 : 0) + (this.has('life2') ? 1 : 0) + (this.has('life3') ? 1 : 0); this.shieldUsed = false;
      this.wave = 1; this.phase = 'prep'; this.units = []; this.uid = 1; this.cores = []; this.items = [];
      this.scr = 0; this.scrWave = 0; this.freeNext = false; this.pending = []; this.ev = []; this.orig = 0; this.picky = null;
      this.shop = null; this.mons = []; this.queue = []; this.t = 0; this.log = []; this.stat = { scr: 0, unitsMade: 0, fuse: 0, line: 0, absorb: 0 };
      this.fate = D.FATE.map(() => ({ base: 0, done: false })); this.fateUp = 0;
      this.ticket = null; if (!D.DICE) this.newTicket(true); this.nudgeUsed = 0; if (D.useDiceTree) D.useDiceTree(); if (D.DICE) this.newDice(); if (D.t2init) D.t2init(this);   /* v7.01 B-197 ② 주사위 판엔 카드판(복권 판)을 만들지 않음 · v6.93 B-196 주사위(판 시작 때 면 배치를 정하고 판 동안 그대로) · v6.95 트리 '복권' 칸 글을 소환 방식에 맞춤 */
    }
    has(n) { return !!this.meta[n]; }
    core(k) { return this.cores.includes(k); }
    item(k) { return this.items.filter(x => x === k).length; }   /* 가진 개수 = 단계 */
    iv(k) { const n = this.item(k), v = n && D.ITEM[k] && D.ITEM[k].v; return v ? v[Math.min(n, v.length) - 1] / (D.ITEM[k].b || v[0]) : n; }   /* 단계의 세기 — 아래 수식에 적힌 값(b, 없으면 1단계 값)을 1로 봄 */
    get cap() { return D.CAP0 + (this.has('cap1') ? 1 : 0) + (this.has('cap2') ? 1 : 0) + (this.has('cap3') ? 1 : 0) + this.item('reserve'); }
    emit(e) { if (!this.headless) this.ev.push(e); }
    pick(a) { return a[(this.rnd() * a.length) | 0]; }
    // ───── 복권
    get cols() { return 3; }
    newTicket(free) {
      // 한 판 = 9칸을 보여 주고 섞은 뒤 PICKS 번만 고른다. 다 고르면 새 판은 공짜, 고를 기회가 남았는데 바꾸면 값을 낸다.
      if (this.dice) return { ok: false, why: 'dice' };   /* v7.01 B-197 ② 주사위 판에선 카드판 API(새 판 · 긁기 · 카드 뽑기 · 행운)를 모두 막음 — 전환표 1절 */
      const cost = free || !this.ticket || this.ticket.done || this.core('freshen') ? 0 : D.NEW_TICKET;
      if (this.gold < cost) return { ok: false, why: 'gold' };
      this.gold -= cost;
      const n = 9, fams = D.FAMS.filter(f => f !== this.picky), feat = this.pick(fams), cells = [];
      const sp = Object.keys(D.SPECIAL).filter(k => (D.SPECIAL[k].open || this.has(D.SPECIAL[k].node)) && !(D.DRAW3 && D.DRAW_NO.includes(k)));   /* v6.63 새 규칙(B-135)엔 폭탄 · 등급 별 없음 */
      const spW = sp.reduce((s, k) => s + D.SPECIAL[k].w, 0);
      // 판 구성: 주인공 계열 k칸(3~6 · 많을수록 드묾) + 다른 계열 + 유닛 아닌 그림. 3번 고르므로 k 가 클수록 '같은 그림 3개'가 잘 나온다(3칸 1% · 4칸 5% · 5칸 12% · 6칸 24%)
      if (D.DRAW3) { let r = this.rnd(), k = 2; for (const [kk, w] of D.DRAW_FEAT_K) { r -= w; if (r < 0) { k = kk; break; } } if (this.core('feat')) k = Math.min(5, k + 1);   /* v6.63 B-135 새 규칙 판: 주인공 계열 2~4칸 + 다른 계열 1~2칸 — 셋을 골라 룰렛에 여러 계열이 걸리게 */
        const oth = fams.filter(f => f !== feat), no = D.DRAW_OTHER[0] + ((this.rnd() * (D.DRAW_OTHER[1] - D.DRAW_OTHER[0] + 1)) | 0);
        for (let i = 0; i < k; i++) cells.push({ sym: feat, open: false }); for (let i = 0; i < no; i++) cells.push({ sym: oth.length ? this.pick(oth) : feat, open: false });
        while (cells.length < n) { let q = this.rnd() * spW, key = sp[0]; for (const x of sp) { q -= D.SPECIAL[x].w; if (q < 0) { key = x; break; } } cells.push({ sym: key, open: false }); } }
      else { let r = this.rnd(), k = 3; for (const [kk, w] of D.FEAT_K) { r -= w; if (r < 0) { k = kk; break; } } if (this.core('feat')) k = Math.min(7, k + 1);
        const F = D.OTHER_FAM ? Math.min(8, Math.max(k, this.rnd() < 0.5 ? 3 : 4)) : k,   /* v6.51 B-100 「세 번째 밀기」와 한 묶음: 다른 계열 유닛 칸 없앰(D.OTHER_FAM 0) — 그 자리는 유닛 아닌 그림 */   /* v6.16 유닛 그림 칸: 5~6칸 → 3~4칸(주인공 계열이 더 많으면 그만큼) — 한 번 긁어 유닛이 나올 확률 60% → 45%쯤 */ oth = fams.filter(f => f !== feat);
        for (let i = 0; i < k; i++) cells.push({ sym: feat, open: false });
        for (let i = k; i < F; i++) cells.push({ sym: oth.length ? this.pick(oth) : feat, open: false });
        for (let i = F; i < n; i++) { let q = this.rnd() * spW, key = sp[0]; for (const x of sp) { q -= D.SPECIAL[x].w; if (q < 0) { key = x; break; } } cells.push({ sym: key, open: false }); } }
      if (this.core('joker') && !cells.some(c => c.sym === 'joker')) { const b = cells.filter(c => !D.FAM[c.sym]); (b.length ? this.pick(b) : this.pick(cells)).sym = 'joker'; }
      if (this.core('noblank')) { const bl = cells.filter(c => c.sym === 'blank'); if (bl.length) { const c = this.pick(bl); c.sym = 'gold5'; c.was = 'blank'; } }   /* was = 꽝에서 바뀐 칸(뒤집을 때 꽝 → 금화 연출) · v6.50 B-099 복권마다 한 칸만(원작엔 꽝 → 금화 직접 코어가 없음 — 오너가 좋다고 한 연출은 남기고 양만 줄임) */
      for (let i = n - 1; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
      this.ticket = { cells, n, grp: {}, up: false, opened: 0, picks: 0, max: D.PICKS + (this.core('big') ? 1 : 0), done: false, fams: 0, no: (this.ticket ? this.ticket.no || 0 : 0) + 1 };
      if (this.core('peekone')) this.pick(cells).peek = true;
      this.emit({ t: 'ticket' }); return { ok: true, cost };
    }
    luckSyms() { const o = []; if (this.ticket) for (const c of this.ticket.cells) if (!c.open && c.sym !== 'blank' && o.indexOf(c.sym) < 0) o.push(c.sym); return o.sort((a, b) => (D.FAM[b] ? 1 : 0) - (D.FAM[a] ? 1 : 0)); }   /* 행운 팝업에 나열할 그림: 이 복권에 깔린 것 중 안 긁은 것(꽝 제외) */
    luckCands() {   /* v6.51 B-100 「세 번째 밀기」(흐름서 M-02b): 같은 유닛 그림 2칸을 연 뒤에만 — 그 두 칸의 상하좌우에 붙은 안 긁은 칸이 후보 [{ j, f }] */
      const T = this.ticket; if (D.DRAW3 || D.LUCK_RULE !== 'push3' || this.luckUsed || this.phase !== 'prep' || !T || T.done || this.pending.length) return [];
      const fam = i => { const c = T.cells[i], s = c.as || c.sym; return c.open && D.FAM[s] ? s : null; }, cnt = {}, o = [], rows = T.n / 3;
      for (let i = 0; i < T.n; i++) { const f = fam(i); if (f) cnt[f] = (cnt[f] || 0) + 1; }
      for (let i = 0; i < T.n; i++) { const f = fam(i); if (!f || cnt[f] < 2) continue; const r = (i / 3) | 0, c = i % 3;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= rows || cc < 0 || cc > 2) continue; const j = rr * 3 + cc; if (!T.cells[j].open && !o.some(q => q.j === j)) o.push({ j, f }); } }
      return o;
    }
    pushLuck(j) {   /* 후보 칸 하나를 밀어 봄: 그 그림(또는 조커)이면 공짜로 열려 3개 맞춤(긁기 횟수 · 값 안 씀) · 아니면 그림만 보이고 덮인 채 남음(peek = 정보) · 웨이브에 한 번 */
      const cd = this.luckCands().find(q => q.j === j); if (!cd) return { ok: false };
      const T = this.ticket, c = T.cells[j], hit = c.sym === cd.f || c.sym === 'joker'; this.luckUsed = true;
      if (hit) { this.stat.luck = (this.stat.luck || 0) + 1; this.emit({ t: 'luck', i: j, hit: true, sym: cd.f, push: 1 }); this.openCell(j); T.fams = (T.fams || 0) + 1; if (!T.cells.some(x => !x.open)) T.done = true; }
      else { c.peek = true; this.emit({ t: 'luck', i: j, hit: false, sym: c.sym, push: 1 }); }
      return { ok: true, hit, f: cd.f };
    }
    setLuck(sym) { if (D.DRAW3 || D.LUCK_RULE === 'push3' || this.luckUsed || this.phase !== 'prep' || !this.ticket || this.ticket.done || this.luckSyms().indexOf(sym) < 0) return false; this.luck = sym; return true; }
    scratchCost() { if (this.freeNext) return 0; if (this.core('lastfree') && this.ticket && !this.ticket.done && this.ticket.picks === this.ticket.max - 1) return 0; const v = D.SCRATCH_BASE + this.scrWave * D.SCRATCH_STEP; return Math.round(this.core('regular') && this.scrWave === 1 ? v * 0.5 : v); }   /* v6.50 B-099 단골: 웨이브 두 번째 긁기만 반값(원작 '양분의 잎' = 웨이브 첫 흡수 뒤 다음 스핀 −50% 조건부. 전엔 오름폭이 늘 절반) */
    canScratch(i) {
      if (this.dice || !this.ticket) return 'dice'; if (this.ticket.done) return 'done'; const c = this.ticket.cells[i]; if (!c || c.open) return 'open'; if (this.pending.length) return 'pending';
      if (this.units.length > this.cap) return 'cap'; if (!this.freeNext && this.scrWave >= D.SCRATCH_MAX) return 'max';   /* 웨이브마다 6번(공짜 긁기는 세지 않음) */ if (this.gold < this.scratchCost()) return 'gold'; return '';
    }
    scratch(i) {
      if (this.dice || !this.ticket) return { ok: false, why: 'dice' };
      if (this.ticket.done && this.headless) this.newTicket(true);   /* 화면에서는 ui5 가 잠깐 보여 준 뒤 새 판을 연다 */
      const why = this.canScratch(i); if (why) return { ok: false, why };
      const cost = this.scratchCost(); this.gold -= cost; if (this.freeNext) { if (this.freeMore) this.freeMore--; else this.freeNext = false; } else this.scrWave++;
      this.scr++; this.stat.scr++;
      const T = this.ticket;
      if (this.core('first') && T.opened === 0 && !D.FAM[T.cells[i].sym]) { const j = T.cells.findIndex(c => !c.open && D.FAM[c.sym]); if (j >= 0) { [T.cells[i].sym, T.cells[j].sym] = [T.cells[j].sym, T.cells[i].sym]; [T.cells[i].was, T.cells[j].was] = [T.cells[j].was, T.cells[i].was]; } }
      if (!this.units.length && !T.cells[i].peek && !D.FAM[T.cells[i].sym] && T.cells[i].sym !== 'joker') { const j = T.cells.findIndex(c => !c.open && !c.peek && D.FAM[c.sym]); if (j >= 0) { [T.cells[i].sym, T.cells[j].sym] = [T.cells[j].sym, T.cells[i].sym]; [T.cells[i].was, T.cells[j].was] = [T.cells[j].was, T.cells[i].was]; } }   /* v6.51 유닛이 하나도 없으면 이번 긁기는 반드시 유닛(유닛 칸을 줄여 첫 웨이브에 0명으로 막히는 일 방지 — 전투는 유닛이 있어야 시작) */
      { const lk = this.luck; if (lk) { const hit = T.cells[i].sym === lk; this.luck = null; this.luckUsed = true; this.dbl = hit; this.stat.luck = (this.stat.luck || 0) + (hit ? 1 : 0); this.emit({ t: 'luck', i, hit, sym: lk }); } }   /* 행운: 고른 그림이 이 칸이면 효과 2배 · 아니면 그냥 지나감(웨이브에 한 번) */
      this.openCell(i); this.dbl = false; T.picks++; { const c = T.cells[i], sy = c.as || c.sym; if (D.FAM[sy]) T.fams = (T.fams || 0) + 1; if (sy === 'blank' && this.core('refund') && cost) { this.gold += cost; this.emit({ t: 'gain', i, k: 'gold', v: cost }); } }
      if (T.picks >= T.max || !T.cells.some(c => !c.open)) { T.done = true; if (this.core('triple') && T.fams >= T.picks) { this.ess += 1; this.emit({ t: 'gain', i, k: 'ess', v: 1 }); } }
      if (D.CORE_AT.includes(this.scr) && this.cores.length < 4 + this.diff) {
        const pool = Object.keys(D.CORE).filter(k => !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node)) && !(D.DRAW3 && (D.DRAW_CORE_NO || []).includes(k)) && !D.CORE[k].dice);   /* v6.69 카드 뽑기에서 효과 없는 코어 빼기(D.DRAW_CORE_NO) */ const opts = [];   /* 트리에서 연 코어만 */
        while (opts.length < 3 && pool.length) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        if (opts.length) this.pending.push({ type: 'core', opts }); else { this.ess += 1; this.emit({ t: 'gain', i, k: 'ess', v: 1 }); }   /* v6.23 고를 코어가 없으면 빈 창 대신 정수 +1(B-078) */
      }
      return { ok: true, cost };
    }
    openCell(i) {
      const T = this.ticket, c = T.cells[i]; if (c.open) return; c.open = true; c.peek = false; T.opened++; const dbl = !!this.dbl, m2 = dbl ? 2 : 1; this.dbl = false;
      let s = c.sym;
      if (s === 'joker') { let best = null, bn = 0; for (const f in T.grp) if (T.grp[f].n > bn) { bn = T.grp[f].n; best = f; } s = best || this.pick(D.FAMS.filter(f => f !== this.picky)); c.as = s; }
      this.emit({ t: 'open', i, sym: c.sym, as: s });
      if (D.FAM[s]) { const r0 = this.gotFam(s, i); if (dbl) this.gotFam(s, i); return r0; }
      const gm = this.core('golden') ? 2 : 1;
      if (s === 'gold') { this.gold += 10 * gm * m2; this.emit({ t: 'gain', i, k: 'gold', v: 10 * gm * m2 }); }
      else if (s === 'gold5') { this.gold += 3 * gm * m2; this.emit({ t: 'gain', i, k: 'gold', v: 3 * gm * m2 }); }
      else if (s === 'ess') { this.ess += m2; this.emit({ t: 'gain', i, k: 'ess', v: m2 }); }
      else if (s === 'free') { this.freeNext = true; if (dbl) this.freeMore = (this.freeMore || 0) + 1; }
      else if (s === 'up') { T.up = true; if (dbl) { this.ess += 1; this.emit({ t: 'gain', i, k: 'ess', v: 1 }); } }
      else if (s === 'peek') { const cl = T.cells.map((x, j) => j).filter(j => !T.cells[j].open && !T.cells[j].peek); for (let k = 0; k < 2 * m2 && cl.length; k++) T.cells[cl.splice((this.rnd() * cl.length) | 0, 1)[0]].peek = true; }
      else if (s === 'bomb') { const x = i % 3, y = (i / 3) | 0; for (const [dx, dy] of (dbl ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]])) { const nx = x + dx, ny = y + dy, j = ny * 3 + nx; if (nx >= 0 && nx < 3 && ny >= 0 && j < T.n && !T.cells[j].open) this.openCell(j); } }
      else if (s === 'lunch') { const u = this.units.slice().sort((a, b) => b.lv - a.lv)[0]; if (u) { u.lv += m2; this.emit({ t: 'lvup', id: u.id, v: m2 }); this.checkPromo(u); } }
    }
    // ───── v6.63 B-135 ① 카드 뽑기 새 규칙(D.DRAW3 — 흐름서 M-30 · 오너 보정 2026-12-11 18:20). 켜기(묶음 값 한 번) → 3장 고르기(즉시 카드는 바로) → 룰렛으로 하나
    drawMax() { const W = D.DRAW_MAX_W; if (W) for (const [k, v] of W) if (this.wave <= k) return v; return D.DRAW_MAX; }   /* v6.68 B-135 ④ 웨이브당 묶음 수 — 초반은 적게(F3-1 초반 0.7~1.2명) · 뒤로 갈수록 늘림 */
    drawCost() { return this.freeNext ? 0 : D.DRAW_COST[Math.min(this.scrWave, D.DRAW_COST.length - 1)]; }
    canDraw() { const T = this.ticket; if (this.dice) return 'dice'; if (this.phase !== 'prep') return 'phase'; if (T && T.on) return 'on'; if (this.pending.length) return 'pending'; if (this.units.length > this.cap) return 'cap'; if (!this.freeNext && this.scrWave >= this.drawMax()) return 'max'; if (this.gold < this.drawCost()) return 'gold'; return ''; }
    drawOn() {   /* 켜기: 묶음 값을 한 번 냄. 판이 이미 쓰였으면 새 판(공짜) */
      const why = this.canDraw(); if (why) return { ok: false, why };
      if (!this.ticket || this.ticket.done || this.ticket.picks) this.newTicket(true);
      const T = this.ticket, cost = this.drawCost(), val = D.DRAW_COST[Math.min(this.scrWave, D.DRAW_COST.length - 1)], free = !!this.freeNext;
      this.gold -= cost; if (free) { if (this.freeMore) this.freeMore--; else this.freeNext = false; } else this.scrWave++;
      Object.assign(T, { on: true, cost, val, free, picks: 0, max: Math.min(D.DRAW_PICKS_MAX, D.DRAW_PICKS + (this.core('big') ? 1 : 0)) });
      this.emit({ t: 'drawon', cost }); return { ok: true, cost };
    }
    drawOff() {   /* 끄기: 한 장도 안 골랐을 때만 — 값을 그대로 돌려받음 */
      const T = this.ticket; if (!T || !T.on) return { ok: false, why: 'off' }; if (T.picks) return { ok: false, why: 'picked' };
      this.gold += T.cost; if (T.free) this.freeNext = true; else this.scrWave--; T.on = false; T.cost = 0; this.emit({ t: 'drawoff' }); return { ok: true };
    }
    drawPick(i) {   /* 한 장 고르기: 유닛 · 조커 · 도시락은 후보로 남고, 돋보기 · 정수 · 한 번 더(+1장) · 금화는 바로 */
      const T = this.ticket; if (!T || !T.on) return { ok: false, why: 'off' }; if (this.pending.length) return { ok: false, why: 'pending' }; const c = T.cells[i]; if (!c || c.open) return { ok: false, why: 'open' };
      const isU = x => !!D.FAM[x.sym] || x.sym === 'joker';
      if (!c.peek && !isU(c) && ((this.core('first') && T.opened === 0) || (!this.units.length && !T.cells.some(x => x.pick && isU(x))))) { const j = T.cells.findIndex(x => !x.open && !x.peek && D.FAM[x.sym]); if (j >= 0) { [c.sym, T.cells[j].sym] = [T.cells[j].sym, c.sym]; [c.was, T.cells[j].was] = [T.cells[j].was, c.was]; } }   /* v6.80 B-184: was(꽝에서 바뀐 칸 표시)도 같이 바꿈 — 안 바꾸면 화면은 환불 동전을 그리는데 실제로는 유닛 후보가 됨(플레이 테스트 2026-12-13) */   /* 유닛이 하나도 없으면 묶음에 유닛 후보 하나는 꼭(전투는 유닛이 있어야 시작) */
      c.open = true; c.peek = false; c.pick = true; T.opened++; T.picks++; this.scr++; this.stat.scr++;
      const s = c.sym; if (D.FAM[s]) c.g = this.rollGrade();
      this.emit({ t: 'open', i, sym: s, as: s, g: c.g, draw: 1 });
      const gm = this.core('golden') ? 2 : 1;
      if (s === 'gold') { this.gold += 10 * gm; this.emit({ t: 'gain', i, k: 'gold', v: 10 * gm }); }   /* 금화 카드는 B-135 ④에서 뺌 */
      else if (s === 'gold5') { this.gold += 3 * gm; this.emit({ t: 'gain', i, k: 'gold', v: 3 * gm }); }
      else if (s === 'ess') { this.ess += 1; this.emit({ t: 'gain', i, k: 'ess', v: 1 }); }
      else if (s === 'peek') { const cl = T.cells.map((x, j) => j).filter(j => !T.cells[j].open && !T.cells[j].peek); for (let k = 0; k < 2 && cl.length; k++) T.cells[cl.splice((this.rnd() * cl.length) | 0, 1)[0]].peek = true; }
      else if (s === 'free') { const m0 = T.max; T.max = Math.min(D.DRAW_PICKS_MAX, T.max + 1); this.emit({ t: 'again', i, more: T.max > m0 }); }
      if (T.picks >= T.max || !T.cells.some(x => !x.open)) return this.drawResolve();
      return { ok: true };
    }
    drawResolve() {   /* 룰렛: 고른 유닛 · 도시락 카드마다 같은 몫. 같은 그림 수(조커 포함) 2 = 코인 · 3 이상 = 코인 + Lv +1. 조커만 = 스테이지 계열 랜덤 */
      const T = this.ticket, picked = T.cells.map((c, j) => j).filter(j => T.cells[j].pick), sy = j => T.cells[j].sym;
      const cand = picked.filter(j => D.FAM[sy(j)] || (sy(j) === 'lunch' && this.units.length)),   /* 도시락은 먹일 아군이 있을 때만 후보 */ jok = picked.filter(j => sy(j) === 'joker');
      T.on = false; T.done = true; const R = { cand, jok: jok.length, win: -1, sym: null, same: 0, gold: 0, lv: 0, unit: null, jokerOnly: false };
      if (cand.length) { R.win = cand[(this.rnd() * cand.length) | 0]; R.sym = sy(R.win); R.same = cand.filter(j => sy(j) === R.sym).length + jok.length; }
      else if (jok.length) { R.jokerOnly = true; R.win = jok[0]; R.sym = this.pick(D.FAMS.filter(f => f !== this.picky)); R.same = jok.length; }
      for (const j of jok) T.cells[j].as = R.sym;
      if (R.sym) {
        const pct = R.jokerOnly && R.same < 2 ? D.DRAW_JOKER_ONLY : D.DRAW_SAME[Math.min(3, R.same)], up = R.same >= 3 ? D.DRAW_LV3 : 0;
        if (R.sym === 'lunch') { const u = this.units.slice().sort((a, b) => b.lv - a.lv)[0]; if (u) { R.lv = 1 + up; R.unit = u.id; u.lv += R.lv; this.emit({ t: 'lvup', id: u.id, v: R.lv, lunch: 1 }); this.checkPromo(u); } }   /* 도시락 = 소환 대신 가장 레벨 높은 아군 Lv +1(오너 보정) */
        else { let g = !R.jokerOnly && T.cells[R.win].g != null ? T.cells[R.win].g : this.rollGrade(); if (this.fateUp) { g = Math.min(Math.max(this.maxGrade(), g), g + this.fateUp); this.fateUp = 0; }
          const u = this.addUnit(R.sym, g, R.win); R.unit = u.id; if (up) { u.lv += up; R.lv = up; this.emit({ t: 'lvup', id: u.id, v: up }); this.checkPromo(u); } }
        R.gold = Math.round((T.val || 0) * pct); if (R.gold) { this.gold += R.gold; this.emit({ t: 'gain', i: R.win, k: 'gold', v: R.gold }); }
      }
      if (this.core('triple') && picked.length && picked.every(j => D.FAM[sy(j)] || sy(j) === 'joker')) { this.ess += 1; this.emit({ t: 'gain', i: R.win, k: 'ess', v: 1 }); }
      const s0 = this.scr - T.picks; if (D.CORE_AT.some(a => a > s0 && a <= this.scr) && this.cores.length < 4 + this.diff) {   /* 코어 고르기: 고른 장 수로 센 문턱을 이번 묶음에서 넘었으면 */
        const pool = Object.keys(D.CORE).filter(k => !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node)) && !(D.DRAW3 && (D.DRAW_CORE_NO || []).includes(k)) && !D.CORE[k].dice);   /* v6.69 카드 뽑기에서 효과 없는 코어 빼기(D.DRAW_CORE_NO) */ const opts = [];
        while (opts.length < 3 && pool.length) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        if (opts.length) this.pending.push({ type: 'core', opts }); else { this.ess += 1; this.emit({ t: 'gain', i: R.win, k: 'ess', v: 1 }); } }
      this.stat.draw = (this.stat.draw || 0) + 1; if (R.same >= 2) this.stat['same' + Math.min(3, R.same)] = (this.stat['same' + Math.min(3, R.same)] || 0) + 1;
      T.res = R; this.emit(Object.assign({ t: 'roulette' }, R)); return { ok: true, res: R };
    }
    // ───── v6.93 B-196 ② 주사위 소환(D.DICE — 규칙 = _기획/복권바운드/04_주사위_소환_규칙_초안.md 0절). 화면 없음(시안 확인 뒤)
    //   주사위 = { faces: [계열…], front: 앞면 번호, rot: 앞면 둘레 돌림 0~3 }. 면 i의 이웃 = i±1 · i±2(6면이면 정육면체 그대로 — 맞은편 = i+3), 둘레 순서 [위 · 오른쪽 · 아래 · 왼쪽]
    newDice() { const mk = () => { const f = D.FAMS6.slice(); for (let i = f.length - 1; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [f[i], f[j]] = [f[j], f[i]]; } return { faces: f, front: 0, rot: 0 }; }; this.dice = [0, 1, 2].map(mk); if (D.DICE_V4) { this.ndie = mk(); const tn = D.diceTree && D.diceTree('nudge'); this.np = tn && this.has && this.has(tn) ? 1 : 0; }   /* v7.55 주사위 v4: 넛지 주사위(4번째) · 넛지 포인트 */ this.roll = null; this.nudgeUsed = 0; this.diceMain = null; this.diceSub = null; }
    dieNb(n, i) { const a = [(i + 1) % n, (i + 2) % n, (i + n - 2) % n, (i + n - 1) % n]; return i % 2 ? a.reverse() : a; }   /* 홀수 면은 둘레 순서를 뒤집어야 모든 면이 같은 손잡이(정육면체에서 확인 — test_dice5) */
    dieAt(d, pos) { if (pos === 'f') return d.front; const K = { u: 0, r: 1, d: 2, l: 3 }; return this.dieNb(d.faces.length, d.front)[(K[pos] + d.rot) % 4]; }   /* 그 자리(f · u · r · d · l)에 있는 면 번호 */
    diceView() { return (this.dice || []).map((d, i) => { const sp = D.DICE_SIDE[i]; return { front: d.faces[d.front], side: d.faces[(D.DICE_V2 || D.DICE_V3) && d.side != null ? d.side : this.dieAt(d, sp)], sidePos: sp, knownDir: { l: 'r', d: 'u', r: 'l' }[sp], n: d.faces.length }; }); }   /* knownDir = 보이는 옆면이 앞으로 오는 넛지 방향 */
    // ───── v6.96 B-196 ⑤ 굴림 · 넛지 규칙 v2(오너 2026-12-14 14:20 · 04 초안 0-1절 G1~G6, D.DICE_V2 = 1). 정육면체 그대로면 넛지 적중 83~94%라 → '오너가 바라는 확률'을 내는 생성기.
    //   G1 굴림 = 주사위마다 면 목록에서 고르게(결과 종류 확률표 다름 55.6 · 짝 41.7 · 3개 2.8%와 같음, 면이 늘어난 계열은 그만큼 자주 · 없는 계열은 안 나옴)
    //   G4 · G5 보이는 옆면은 굴리는 순간(넛지한 주사위는 넛지 순간) 정하고 그 굴림 동안 그대로 — 그쪽으로 밀면 반드시 그 면. 안 보이는 쪽은 넛지하는 순간 정함(보이는 옆면 자리는 빼고).
    //   '맞는 면'(T) = 그 주사위가 바뀌어 새 짝/3개를 만드는 계열 = 다른 두 주사위 앞면 중 자기 앞면과 다른 것.
    dTargets(i) { const fr = this.dice.map(d => d.faces[d.front]), own = fr[i]; return [...new Set(fr.filter((f, j) => j !== i && f !== own))]; }
    dMult(i, T) { const d = this.dice[i], n = d.faces.length; if (!T.length || n < 2) return 0; const c = d.faces.filter((f, j) => j !== d.front && T.includes(f)).length; return (c / (n - 1)) / (Math.min(T.length, 5) / 5); }   /* 면이 늘어난 계열은 그만큼 더 자주 — 6면 · 계열 하나씩이면 1 */
    dPick(i, T, hit, not) { const d = this.dice[i], all = d.faces.map((f, j) => j).filter(j => j !== d.front && j !== not); let idx = all.filter(j => hit === T.includes(d.faces[j])); if (!idx.length) idx = hit ? [] : all; return idx.length ? this.pick(idx) : -1; }
    dSides(only) {   /* 보이는 옆면 정하기: 상태(짝 = SEE3 · 다름 = SEE2)의 확률로 '맞는 면'이 보이는 주사위가 하나 생김. only = 넛지한 그 주사위만 새로(나머지는 이미 보인 면 그대로) */
      const st = this.diceMatch().n, see = st >= 3 ? 0 : st === 2 ? D.DICE_NUDGE_SEE3 : D.DICE_NUDGE_SEE2, ids = only != null ? [only] : [0, 1, 2], Ts = ids.map(i => this.dTargets(i));
      let lucky = -1; if (only == null) { const ok = ids.filter((i, k) => Ts[k].length && this.dMult(i, Ts[k]) > 0), mm = ok.reduce((a, i) => a + this.dMult(i, this.dTargets(i)), 0) / 3; if (ok.length && this.rnd() < see * mm) lucky = this.pick(ok); }
      else if (Ts[0].length && this.rnd() < (1 - Math.pow(1 - see, 1 / 3)) * this.dMult(only, Ts[0])) lucky = only;   /* 한 주사위 몫 = 셋 합이 see가 되는 값 */
      ids.forEach((i, k) => { const j = this.dPick(i, Ts[k], i === lucky); this.dice[i].side = j >= 0 ? j : this.dPick(i, [], false); });
    }
    diceMatch() { const c = {}; for (const d of this.dice) { const s = d.faces[d.front]; c[s] = (c[s] || 0) + 1; } let f = null, n = 0; for (const k in c) if (c[k] > n) { n = c[k]; f = k; } return { f, n }; }
    rollMax() { if (D.DICE_ECO2 && !D.DICE_MAX) return Infinity;   /* v7.56 오너 12-22 b: 웨이브 굴림 한도 없음 — 값이 끝없이 올라 골드로만 막힘 */ const W = D.DICE_MAX_W; if (W) for (const [k, v] of W) if (this.wave <= k) return v; return D.DICE_MAX; }
    rollCost() { if (this.core('dfree') && this.scrWave === 0) return 0;   /* v7.01 B-197 ④ 코어 「공짜 굴림」 */ if (this.freeNext) return 0; let c = D.diceCost ? D.diceCost(this.scrWave, this.wave) : D.DICE_COST[Math.min(this.scrWave, D.DICE_COST.length - 1)]; c -= this.cdisc || 0; if (this.halfNext) c = Math.ceil(c / 2); return Math.max(0, c); }   /* v7.56 코어 되감는 시계 · 트리 넛지 숙련(cdisc) · 코어 양분의 잎(halfNext) */
    canRoll() { if (!this.dice) return 'off'; if (this.phase !== 'prep') return 'phase'; if (this.pending.length) return 'pending'; if (this.units.length > this.cap) return 'cap'; if (!this.freeNext && this.scrWave >= this.rollMax()) return 'max'; if (this.gold < this.rollCost()) return 'gold'; return ''; }
    nudgeMax() { const tn = D.diceTree && D.diceTree('nudge'); return D.DICE_NUDGE + (tn && this.has(tn) ? 1 : 0) + (this.core('dnudge') ? 1 : 0); }   /* v6.95 B-196 ③ 트리 '넛지 +1'(D.DICE_TREE) · 코어 '한 번 더 밀기' */
    canNudge() { if (D.DICE_V4) return this.canNudge4(); if (!this.dice || this.phase !== 'prep') return 'phase'; if (this.pending.length) return 'pending'; if (!this.roll || this.roll.wave !== this.wave) return 'noroll'; if (this.wave === 1 && !D.DICE_W1_NUDGE) return 'w1'; if (this.nudgeUsed >= this.nudgeMax()) return 'none'; return ''; }   /* 그 웨이브에 굴린 주사위에만(지난 웨이브 주사위를 공짜로 다시 맞추지 못하게). 한도 초과여도 됨(오너 0절 6) */
    diceSummon(f, k, R, o) { const gold = D.DICE_ECO2 ? !!(o && o.gold) : this.core('dgold') && (!this.diceMain || this.diceMain === f); for (let q = 0; q < k; q++) { let g = this.rollGrade(); if (o && o.best2 && q === 0) g = Math.max(g, this.rollGrade());   /* v7.56 조커의 미소 */ if (gold) g = Math.min(this.maxGrade(), g + 1);   /* v7.01 B-197 ④ 코어 「금테 주사위」: 주력 계열(처음 소환한 계열) 등급 +1, 열어 둔 등급까지 */ if (this.fateUp) { g = Math.min(Math.max(this.maxGrade(), g), g + this.fateUp); this.fateUp = 0; } const u = this.addUnit(f, g, -1); R.units.push(u.id); } R.got += k; if (k) this.diceFamGot(f); }
    diceFamGot(f) {   /* v6.95 B-196 ③ 트리 '주력 면' · '주력 면 Ⅱ' · '보조 면' · '보조 면 Ⅱ'(D.DICE_TREE): 그 판에서 처음 소환한 계열 = 주력, 두 번째로 소환한 다른 계열 = 보조 — 정해지는 순간 그 계열 면을 늘림(판 동안 그대로) */
      const T = k => { const n = D.diceTree && D.diceTree(k); return n && this.has(n); };
      if (!this.diceMain) { this.diceMain = f; const k = (T('main') ? 1 : 0) + (T('main2') ? 1 : 0); if (k) this.addFaces(f, k, null, 'main'); }
      else if (!this.diceSub && f !== this.diceMain) { this.diceSub = f; const k = (T('sub') ? 1 : 0) + (T('sub2') ? 1 : 0); if (k) this.addFaces(f, k, null, 'sub'); }
    }
    rollDice() {
      const why = this.canRoll(); if (why) return { ok: false, why };
      const cost = this.rollCost(); this.gold -= cost; const wasFree = !!this.freeNext; if (this.freeNext) { if (this.freeMore) this.freeMore--; else this.freeNext = false; } else this.scrWave++;
      if (!wasFree) { this.cdisc = 0; this.halfNext = false; }   /* v7.56 할인은 다음 '돈 내는' 굴림에 한 번 */
      const s0 = this.scr; this.scr++; this.stat.scr++;
      if (D.DICE_V4) return this.rollDice4(cost, s0);   /* v7.55 주사위 v4(오너 2026-12-22) */
      if (D.DICE_V3) return this.rollDice3(cost, s0);   /* v6.97 굴림 · 넛지 v3(오너 2026-12-15) */
      for (const d of this.dice) { d.front = (this.rnd() * d.faces.length) | 0; d.rot = (this.rnd() * 4) | 0; }
      let safe = false; if (!this.units.length && this.diceMatch().n < 2) { safe = true; const d0 = this.dice[0], d2 = this.dice[2], s = d0.faces[d0.front], idx = d2.faces.map((x, j) => j).filter(j => d2.faces[j] === s); if (idx.length) d2.front = this.pick(idx); }   /* 유닛이 하나도 없으면 이번 굴림은 꼭 2개 맞춤(전투는 유닛이 있어야 시작 — 카드 뽑기와 같은 보장) */
      if (D.DICE_V2) this.dSides();   /* v6.96 G4 · G5 보이는 옆면은 굴리는 순간 정함 */
      const m = this.diceMatch(), R = { wave: this.wave, fam: m.f, same: m.n, best: safe && D.DICE_SAFE_LOCK ? 9 : m.n, got: 0, units: [], nudge: [], safe };
      this.diceSummon(m.f, m.n >= 3 ? D.DICE_TRIPLE : m.n === 2 ? D.DICE_PAIR : 0, R);
      this.roll = R; this.stat.dice = (this.stat.dice || 0) + 1; this.stat['dsame' + m.n] = (this.stat['dsame' + m.n] || 0) + 1;
      this.emit({ t: 'dice', faces: this.dice.map(d => d.faces[d.front]), fam: m.f, same: m.n, got: R.got, units: R.units.slice(), cost });
      if (D.CORE_AT.some(a => a > s0 && a <= this.scr) && this.cores.length < 4 + this.diff) {
        const pool = Object.keys(D.CORE).filter(k => !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node)) && !(D.DICE_CORE_NO || []).includes(k) && !D.CORE[k].v56), opts = [];
        while (opts.length < 3 && pool.length) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        if (opts.length) this.pending.push({ type: 'core', opts }); else { this.ess += 1; this.emit({ t: 'gain', i: -1, k: 'ess', v: 1 }); } }
      return { ok: true, cost, res: R };
    }
    nudge(i, dir) {   /* 주사위 i를 dir(u · d · l · r) 쪽으로 한 칸 굴림 — 위로 = 아랫면이 앞으로 · 왼쪽으로 = 오른쪽 면이 앞으로. 그 굴림에서 맞춘 최고 개수보다 늘면 추가 소환(이미 나온 유닛은 그대로) */
      const why = this.canNudge(); if (why) return { ok: false, why }; if (D.DICE_V4) return this.nudge4();   /* v7.55 v4: 방향 없음 — 넛지 주사위 하나 더 굴림 */ const d = this.dice[i]; if (!d || !{ u: 1, d: 1, l: 1, r: 1 }[dir]) return { ok: false, why: 'arg' };
      if (D.DICE_V3) return this.nudge3(i, dir, d);
      if (D.DICE_V2) return this.nudge2(i, dir, d);
      const K = { u: 0, r: 1, d: 2, l: 3 }, opp = { u: 'd', d: 'u', l: 'r', r: 'l' }, old = d.front, nf = this.dieAt(d, opp[dir]);
      d.front = nf; d.rot = (this.dieNb(d.faces.length, nf).indexOf(old) - K[dir] + 4) % 4; this.nudgeUsed++;
      const R = this.roll, m = this.diceMatch(), b0 = R.best; let add = 0;
      if (m.n > b0) { for (let s = b0; s < m.n; s++) add += s === 1 ? D.DICE_NUDGE_PAIR : D.DICE_NUDGE3_ADD; R.best = m.n; }
      const k0 = R.got; if (add) this.diceSummon(m.f, add, R); R.nudge.push({ i, dir, face: d.faces[nf], add });
      this.stat.nudge = (this.stat.nudge || 0) + 1; if (add) this.stat.nudgeHit = (this.stat.nudgeHit || 0) + 1;
      this.emit({ t: 'nudge', i, dir, face: d.faces[nf], fam: m.f, same: m.n, add, units: R.units.slice(k0) });
      return { ok: true, hit: add > 0, add, face: d.faces[nf] };
    }
    nudge2(i, dir, d) {   /* v6.96 G3 · G4 · G5: 보이는 옆면 쪽 = 반드시 그 면 · 다른 쪽 = 넛지 순간 정함(짝 상태 HID3 · 다름 HID2 확률로 '맞는 면'). 움직인 주사위가 새 짝/3개를 만들면 +DICE_NUDGE_ADD(언제나 1명) · 이미 있던 짝을 남긴 넛지 = DICE_NUDGE_KEEP(기본 0) */
      const st = this.diceMatch().n, T = this.dTargets(i), oldF = d.faces[d.front], known = dir === { l: 'r', d: 'u', r: 'l' }[D.DICE_SIDE[i]] && d.side != null;
      let nf; if (known) nf = d.side; else { const p = st >= 3 ? 0 : (st === 2 ? D.DICE_NUDGE_HID3 : D.DICE_NUDGE_HID2) * this.dMult(i, T); nf = this.dPick(i, T, T.length > 0 && this.rnd() < p, d.side); if (nf < 0) nf = this.dPick(i, T, false, d.side); if (nf < 0) nf = this.dPick(i, [], false); }
      d.front = nf; this.nudgeUsed++; this.dSides(i);
      const R = this.roll, f = d.faces[nf], cnt = this.dice.filter(x => x.faces[x.front] === f).length, m = this.diceMatch();
      let add = f !== oldF && cnt >= 2 ? D.DICE_NUDGE_ADD : m.n >= 2 ? D.DICE_NUDGE_KEEP : 0; if (R.safe && D.DICE_SAFE_LOCK) add = 0;
      const k0 = R.got; if (add) this.diceSummon(cnt >= 2 && f !== oldF ? f : m.f, add, R); if (m.n > R.best) R.best = m.n; R.nudge.push({ i, dir, face: f, add, known });
      this.stat.nudge = (this.stat.nudge || 0) + 1; if (add) this.stat.nudgeHit = (this.stat.nudgeHit || 0) + 1; this.stat['nudgeS' + st] = (this.stat['nudgeS' + st] || 0) + 1; if (add) this.stat['nudgeH' + st] = (this.stat['nudgeH' + st] || 0) + 1;
      this.emit({ t: 'nudge', i, dir, face: f, fam: m.f, same: m.n, add, units: R.units.slice(k0) });
      return { ok: true, hit: add > 0, add, face: f };
    }
    // ───── v6.97 굴림 · 넛지 규칙 v3(오너 2026-12-15 · 04 초안 0-2절, D.DICE_V3 = 1) — 생성기는 js/dice5.js(DiceRule, 프로토타입과 같이 씀)
    //   왼쪽 → 가운데 → 오른쪽 하나씩: 주사위2 = P2로 같음 · 주사위3 = 앞 둘이 같으면 P3 · 다르면 Q로 둘 중 하나 — 안 걸리면 같은 그림이 절대 안 나옴.
    //   보이는 옆면 미끼는 남은 넛지가 있을 때만(셋 다 다름 → 주사위3 옆면 TEASE2 · 짝 → 홀로 다른 주사위 옆면 TEASE3). 안 보이는 쪽 넛지는 맞는 그림이 안 나옴(HID3 0).
    nudgeLeft(extra) { if (this.wave === 1 && !D.DICE_W1_NUDGE) return 0; return Math.max(0, this.nudgeMax() - this.nudgeUsed - (extra || 0)); }
    rollDice3(cost, s0) {
      const safe = !this.units.length, r = root.DiceRule.roll(this.dice.map(d => d.faces), this.nudgeLeft(), root.DiceRule.params(D), this.rnd, safe ? 'pair' : null);   /* 유닛이 하나도 없으면 꼭 짝(전투는 유닛이 있어야 시작) */
      this.dice.forEach((d, i) => { d.front = r.front[i]; d.side = r.side[i]; d.rot = 0; });
      const R = { wave: this.wave, fam: r.fam, same: r.n, best: safe && D.DICE_SAFE_LOCK ? 9 : r.n, got: 0, units: [], nudge: [], safe, tease: r.tease };
      this.diceSummon(r.fam, r.units, R);
      this.roll = R; this.stat.dice = (this.stat.dice || 0) + 1; this.stat['dsame' + r.n] = (this.stat['dsame' + r.n] || 0) + 1; if (r.tease >= 0) this.stat.dtease = (this.stat.dtease || 0) + 1;
      this.emit({ t: 'dice', faces: r.fr.slice(), sides: r.sd.slice(), fam: r.fam, same: r.n, got: R.got, units: R.units.slice(), cost, tease: r.tease });
      if (D.CORE_AT.some(a => a > s0 && a <= this.scr) && this.cores.length < 4 + this.diff) {
        const pool = Object.keys(D.CORE).filter(k => !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node)) && !(D.DICE_CORE_NO || []).includes(k) && !D.CORE[k].v56), opts = [];
        while (opts.length < 3 && pool.length) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        if (opts.length) this.pending.push({ type: 'core', opts }); else { this.ess += 1; this.emit({ t: 'gain', i: -1, k: 'ess', v: 1 }); } }
      return { ok: true, cost, res: R };
    }
    nudge3(i, dir, d) {
      const st = this.diceMatch().n, state = { dice: this.dice.map(x => x.faces), front: this.dice.map(x => x.front), side: this.dice.map(x => x.side != null ? x.side : 0) };
      const r = root.DiceRule.nudge(state, i, dir, this.nudgeLeft(1), root.DiceRule.params(D), this.rnd);
      this.dice.forEach((x, k) => { x.front = state.front[k]; x.side = state.side[k]; }); this.nudgeUsed++;
      const R = this.roll; let add = r.add; if (R.safe && D.DICE_SAFE_LOCK) add = 0;
      if (!add && this.core('dback') && this.dbackWave !== this.wave) { this.dbackWave = this.wave; this.nudgeUsed--; }   /* v7.01 B-197 ④ 코어 「넛지 돌려받기」: 웨이브 첫 빗나간 넛지 한 번 */
      const k0 = R.got; if (add) this.diceSummon(r.fam, add, R); if (r.n > R.best) R.best = r.n; R.nudge.push({ i, dir, face: r.face, add, known: r.known });
      this.stat.nudge = (this.stat.nudge || 0) + 1; if (add) this.stat.nudgeHit = (this.stat.nudgeHit || 0) + 1; this.stat['nudgeS' + st] = (this.stat['nudgeS' + st] || 0) + 1; if (add) this.stat['nudgeH' + st] = (this.stat['nudgeH' + st] || 0) + 1;
      this.emit({ t: 'nudge', i, dir, face: r.face, fam: r.fam || this.diceMatch().f, same: r.n, add, units: R.units.slice(k0), side: r.sd[i] });
      return { ok: true, hit: add > 0, add, face: r.face };
    }
    // ───── v7.55 주사위 v4(오너 2026-12-22 — D.DICE_V4 = 1, 생성기 = js/dice5.js roll4 · nudge4). 옆면 없음 · 넛지 = 넛지 주사위(this.ndie) 하나 더 굴림.
    //   넛지 포인트 this.np: 소환 못 한 굴림마다 +npGain()(최대 npNeed()) · 가득이면 그 웨이브 마지막 굴림에 넛지 1번(포인트 0으로) · 잭팟이면 못 굴림 · 한 굴림에 넛지 한 번
    npNeed() { return D.DICE_NP_NEED || 3; }   /* v7.60 오너: 꽝 3번에 넛지 1번 — 언제나 3칸(트리 '넛지 예열'은 판 시작 때 1칸 채워 줌, newDice) */
    npGain() { return 1 + (this.core('dnudge') ? 1 : 0); }
    canNudge4() { if (!this.dice || this.phase !== 'prep') return 'phase'; if (this.pending.length) return 'pending'; if (!this.roll || this.roll.wave !== this.wave) return 'noroll'; if (this.wave === 1 && !D.DICE_W1_NUDGE) return 'w1'; if (this.roll.nd) return 'done'; if (this.diceMatch().n >= 3) return 'jack'; if ((this.np || 0) < this.npNeed()) return 'np'; return ''; }
    /* 잭팟 천장(D.DICE_PITY): 잭팟이면 처음부터, 아니면 한 번 세고 from번부터 lo~hi 사이에서 뽑은 만큼 더 오름. 소환 운이 바뀌지 않게 따로 도는 난수로 뽑음 */
    dryStep(jack) { const Y = D.DICE_PITY; if (jack) { this.dry = 0; this.dryUp = 0; return; } this.dry = (this.dry || 0) + 1; if (Y && this.dry >= Y.from) this.dryUp = (this.dryUp || 0) + Y.lo + (Y.hi - Y.lo) * mulberry({ rs: (this.rs ^ 0x3a7f19c5) + this.rollN * 7919 | 0 })(); }
    dryFill() { const Y = D.DICE_PITY; return Y ? Math.max(0, this.dry - Y.from + 1) * (Y.lo + Y.hi) / 2 : 0; }   /* V8.26 때 저장한 판: 쌓인 수만 있으니 가운데 값으로 채움 */
    rollDice4(cost, s0) {
      const R0 = {};
      const safe = !this.units.length, wf = this.wf || (this.wf = {}); wf.rolls = (wf.rolls || 0) + 1; this.rollN = (this.rollN || 0) + 1;
      let faces = this.dice.map(d => d.faces); const banF = this.banNext; this.banNext = null; if (banF) faces = faces.map(a => this.wFaces(a, banF, true));   /* v7.70 금지 도장: 이번 굴림만 그 그림이 안 나옴 */
      faces = faces.map(a => this.wFaces(a));   /* 계열 주사위(relic5)가 여기서 그림 몫을 바꿈 */
      const P4 = root.DiceRule.params4(D); P4.NORM = !!(this.rl && this.rl.L); if (this.dry == null) this.dry = (D.DICE_PITY || {}).start || 0; if (this.dryUp == null) this.dryUp = this.dryFill(); if (P4.JACK4 === D.DICE_R4.jack) P4.JACK4 = D.jackP(this.dryUp); const r = root.DiceRule.roll4(faces, P4, this.rnd, safe ? 'pair' : null);   /* 유닛이 하나도 없으면 꼭 2개(전투는 유닛이 있어야 시작) */
      const fr = r.fr.slice(); let n = r.n, fam = r.fam; const fire = [];
      if (D.DICE_ECO2) { const M = () => { const c = {}; for (const f of fr) c[f] = (c[f] || 0) + 1; let ff = null, nn = 0; for (const k in c) if (c[k] > nn) { nn = c[k]; ff = k; } n = nn; fam = nn >= 2 ? ff : null; };
        /* 조커(씨앗 · 와일드카드 · 검은 쪽지 · 찢어진 쪽지): 주사위 하나가 다른 그림을 따라감 */
        const pj = (this.core('seed') ? D.DICE_JOKER.seed : 0) + (this.core('wild') ? D.DICE_JOKER.wild : 0), forceJ = (this.core('black') && wf.rolls === 1) || (this.core('torn') && this.rollN % D.DICE_TORN === 0);
        if (n < 3 && (forceJ || (pj && this.rnd() < pj))) { if (n === 2) { const k = fr.findIndex(f => f !== fam); fr[k] = fam; } else { const j = (this.rnd() * 3) | 0, o = [0, 1, 2].filter(x => x !== j); fr[j] = fr[this.pick(o)]; } M(); R0.joker = true; fire.push(forceJ ? (this.core('black') && wf.rolls === 1 ? 'black' : 'torn') : this.core('wild') ? 'wild' : 'seed'); }
        if (n === 1 && this.core('cherry') && wf.rolls === 1 && this.rnd() < D.DICE_CHERRY) { fr[2] = fr[0]; M(); fire.push('cherry'); }
        else if (n === 1 && this.core('fang') && !wf.fang && this.rnd() < D.DICE_FANG) { wf.fang = true; fr[2] = fr[1]; M(); fire.push('fang'); }
        if (n === 2 && this.core('torch') && !wf.torch) { wf.torch = true; const k = fr.findIndex(f => f !== fam), a = this.dice[k].faces, hit = this.rnd() < a.filter(x => x === fam).length / a.length; if (hit) { fr[k] = fam; M(); } fire.push('torch'); }
      }
      const wh = this.rlWhistle ? this.rlWhistle(fr, fam, n) : null; if (wh) fam = wh.f;   /* 유물 「첫 부름의 호각」 */
      this.dryStep(n >= 3);   /* 잭팟 없이 굴린 수(D.DICE_PITY) — 조커 · 코어로 만든 잭팟도, 넛지 잭팟(nudge4)도 0으로 */
      this.dice.forEach((d, i) => { let j = d.faces.indexOf(fr[i]); if (j < 0) j = 0; d.front = j; d.side = null; d.rot = 0; });
      let units = n >= 3 ? D.DICE_TRIPLE : n === 2 ? D.DICE_PAIR : 0;
      if (units && D.DICE_ECO2) { if (this.core('anvil') && !wf.anvil) { wf.anvil = true; units++; fire.push('anvil'); } if (R0.joker && this.core('wild')) units++; }
      const R = Object.assign(R0, { wave: this.wave, fam, same: n, best: n, got: 0, units: [], nudge: [], safe, pos: r.pos, nd: null }); r.fr = fr; r.n = n; r.fam = fam; r.units = units;
      const lever = this.core('dgold') && D.DICE_ECO2 && this.rollN % D.DICE_LEVER === 0; if (lever && units) fire.push('dgold');
      this.diceSummon(fam, units, R, { gold: lever, best2: R.joker && this.core('smile') && !wf.smile }); if (R.joker && units && this.core('smile') && !wf.smile) { wf.smile = true; fire.push('smile'); }   /* v7.68 Slotbound text: ONE unit rolls its grade twice, one unit per wave (was: every unit of every joker summon) */
      const back = !units && this.rlCoin ? this.rlCoin(cost) : 0;   /* 유물 「돌아오는 동전」 */ const np0 = this.np || 0; if (!units) this.np = Math.min(this.npNeed(), np0 + this.npGain());   /* 소환 실패 = 넛지 포인트 */
      if (D.DICE_ECO2) { const wasTail = this.tailRoll; this.tailRoll = false;
        if (units) { this.lastFam = fam; if (this.core('tooth') && !wf.tooth) { wf.tooth = true; this.freeNext = true; fire.push('tooth'); } if (this.core('grail')) this.grail = Math.min(D.DICE_GRAIL[1], (this.grail || 0) + D.DICE_GRAIL[0]); }
        else { if (this.core('rewind')) { this.cdisc = (this.cdisc || 0) + D.DICE_REWIND; fire.push('rewind'); } if (this.core('mirror') && !wf.mirror) { wf.mirror = true; this.ess += 1; this.emit({ t: 'gain', i: -1, k: 'ess', v: 1, core: 'mirror' }); fire.push('mirror'); } if (this.core('grail')) this.grail = 0;
          if (this.core('bell') && wf.rolls === 1) { this.freeNext = true; fire.push('bell'); }
          if (this.core('tail')) { if (wf.rolls === 3 && wf.tail == null) wf.tail = 2; if ((wf.rolls === 3 || wasTail) && wf.tail > 0) { wf.tail--; this.freeNext = true; this.tailRoll = true; fire.push('tail'); } } } }
      if (!units) { wf.miss = (wf.miss || 0) + 1; if (this.core('nshield') && wf.miss <= D.NSH[1]) fire.push('nshield'); } if (n >= 3 && this.medal()) fire.push('nmedal');   /* 2026-12-28 새 코어 */
      R.fire = fire;
      this.roll = R; this.stat.dice = (this.stat.dice || 0) + 1; this.stat['dsame' + r.n] = (this.stat['dsame' + r.n] || 0) + 1;
      this.emit({ t: 'dice', faces: r.fr.slice(), sides: [null, null, null], fam: r.fam, same: r.n, got: R.got, units: R.units.slice(), cost, np: this.np, np0, pos: r.pos, fire: R.fire || [], joker: !!R.joker, wh, back });
      for (const k of (R.fire || [])) this.emit({ t: 'corefire', k });   /* v7.56 어느 코어가 작동했는지(코어 칸 반짝) */
      if (D.CORE_AT.some(a => a > s0 && a <= this.scr) && (this.cores.length < 4 + this.diff || D.DROP && D.DROP.on)) {
        const pool = (D.DICE_ECO2 && D.DICE_CORE_POOL ? D.DICE_CORE_POOL : Object.keys(D.CORE)).filter(k => D.CORE[k] && !this.core(k) && (!D.CORE[k].node || this.has(D.CORE[k].node)) && (D.DICE_ECO2 || (!(D.DICE_CORE_NO || []).includes(k) && !D.CORE[k].v56))), opts = [];   /* v7.56 주사위 코어 = Slotbound 구성(D.DICE_CORE_POOL) */
        while (opts.length < 3 && pool.length) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        if (opts.length) this.pending.push({ type: 'core', opts }); else { this.ess += 1; this.emit({ t: 'gain', i: -1, k: 'ess', v: 1 }); } }
      return { ok: true, cost, res: R };
    }
    medal() { if (!this.core('nmedal') || (this.medals || 0) >= D.NMD[1]) return false; this.medals = (this.medals || 0) + 1; return true; }   /* 세 겹 메달: 잭팟마다 하나 */
    chairs() { return this.core('nchair') ? Math.max(0, Math.min(D.NCH[1], this.cap - this.units.length)) : 0; }   /* 빈 의자: 비워 둔 유닛 자리 */
    nudge4() {
      if (!this.ndie) this.ndie = { faces: D.FAMS6.slice(), front: 0, rot: 0 };
      const fr = this.dice.map(x => x.faces[x.front]), st = this.diceMatch().n, P4 = root.DiceRule.params4(D), wf = this.wf || (this.wf = {}), fire = []; P4.NORM = !!(this.rl && this.rl.L);
      if (D.DICE_ECO2 && this.core('candle')) { P4.NNONE += D.DICE_CANDLE; P4.NPAIR += D.DICE_CANDLE; fire.push('candle'); }   /* v7.56 광대의 촛불 */
      const nf = this.wFaces(this.ndie.faces);
      let r = root.DiceRule.nudge4(fr, nf, P4, this.rnd); if (!r) return { ok: false, why: 'jack' };
      if (D.DICE_ECO2 && !r.hit && this.core('recoil') && !wf.recoil) { wf.recoil = true; r = root.DiceRule.nudge4(fr, nf, P4, this.rnd) || r; fire.push('recoil'); }   /* v7.56 반동축: 빗나가면 한 번 더 */
      const np1 = this.np; this.np = 0; this.ndie.front = Math.max(0, this.ndie.faces.indexOf(r.face)); const R = this.roll; R.nd = { face: r.face, hit: r.hit, n: r.n }; this.nudgeUsed++;
      if (!r.hit && this.core('dback') && this.dbackWave !== this.wave) { this.dbackWave = this.wave; this.np = this.npNeed(); fire.push('dback'); }   /* 코어 「예비 전지」(옛 넛지 돌려받기): 웨이브 첫 빗나간 넛지의 포인트를 돌려받음 */
      if (D.DICE_ECO2) { const T = k => { const id = D.diceTree && D.diceTree(k); return id && this.has(id); };
        if (r.hit) { if (this.core('crest') && !wf.crest) { wf.crest = true; this.np = np1; fire.push('crest'); } if (r.n >= 3 && T('ncart')) { this.gold += 15; this.emit({ t: 'gain', i: -1, k: 'gold', v: 15 }); } }
        else { if (T('nmaster')) this.cdisc = (this.cdisc || 0) + 5; if (T('pearl') && (wf.pearl || 0) < 10) { wf.pearl = (wf.pearl || 0) + 5; this.gold += 5; this.emit({ t: 'gain', i: -1, k: 'gold', v: 5 }); } } }
      if (r.n >= 3) this.dryStep(true); if (r.hit && r.n >= 3 && st < 3 && this.medal()) fire.push('nmedal');
      for (const k of fire) this.emit({ t: 'corefire', k });
      const k0 = R.got; if (r.add) { this.diceSummon(r.fam, r.add, R); this.lastFam = r.fam; } if (r.n > R.best) R.best = r.n; R.nudge.push({ i: 3, face: r.face, add: r.add, hit: r.hit });
      this.stat.nudge = (this.stat.nudge || 0) + 1; if (r.add) this.stat.nudgeHit = (this.stat.nudgeHit || 0) + 1; this.stat['nudgeS' + st] = (this.stat['nudgeS' + st] || 0) + 1; if (r.add) this.stat['nudgeH' + st] = (this.stat['nudgeH' + st] || 0) + 1;
      this.emit({ t: 'nudge', i: 3, face: r.face, fam: r.fam || this.diceMatch().f, same: r.n, add: r.add, hit: r.hit, from: st, units: R.units.slice(k0), v4: true });
      return { ok: true, hit: r.hit, add: r.add, face: r.face, n: r.n };
    }
    /* v7.70 오너 2026-12-23: 금지 도장 = Slotbound처럼 그림을 직접 고름(옛 v7.56: 저절로 면 +1 · 판 내내 뺌) */
    wFaces(a, ban, only) { if (ban) { const b = a.filter(x => x !== ban); if (b.length >= 2) a = b; } return a; }
    canBan() { if (!this.core('ban') || !this.dice) return 'none'; if (this.phase !== 'prep') return 'phase'; if (this.wf && this.wf.ban) return 'used'; return ''; }
    banOpts() { return [...new Set(this.dice.map(d => d.faces[d.front]))]; }   /* Slotbound: '현재 슬롯의 심볼 하나' = 지금 주사위에 보이는 그림만 */
    setBan(f) { if (this.canBan() || !this.banOpts().includes(f)) return false; (this.wf || (this.wf = {})).ban = true; this.banNext = f; this.emit({ t: 'corefire', k: 'ban' }); return true; }
    addFaces(f, k, which, why) {   /* 면 수 늘리기(트리 · 코어 — 오너 0절 1 · 5): 주사위마다 그 계열 면 k개를 더하고 면 순서를 다시 섞음(판 동안 그대로). v6.95: 지금 앞면 그림은 그대로 둠(굴린 결과 · 넛지가 흔들리지 않게) */
      if (!this.dice) return; for (const i of which || [0, 1, 2]) { const d = this.dice[i], was = d.faces[d.front], ws = d.side != null ? d.faces[d.side] : null; for (let q = 0; q < (k || 2); q++) d.faces.push(f); const a = d.faces; for (let x = a.length - 1; x > 0; x--) { const j = (this.rnd() * (x + 1)) | 0; [a[x], a[j]] = [a[j], a[x]]; } d.front = Math.max(0, a.indexOf(was)); if (ws != null) d.side = a.findIndex((x, j) => j !== d.front && x === ws); }   /* v6.96: 보이는 옆면 그림도 그대로 */
      if (this.ndie && !which) { for (let q = 0; q < (k || 2); q++) this.ndie.faces.push(f); }   /* v7.55 v4: 넛지 주사위도 같은 면 수 */
      this.emit({ t: 'dicefaces', f, k: k || 2, why: why || '' });
    }
    odds(g) { return g >= 1 && this.has('g' + g) ? D.G_RES[g][(this.has('r' + g + 'a') ? 1 : 0) + (this.has('r' + g + 'b') ? 1 : 0) + (this.has('r' + g + 'c') ? 1 : 0)] : 0; }   /* 등급 확률(%) = 트리에서 연 것 + 연구 단계 */
    rollGrade() {
      const r = this.rnd() * 100; let acc = 0;
      for (let g = 4; g >= 1; g--) { acc += this.odds(g); if (r < acc) return g; }
      return 0;
    }
    maxGrade() { let g = 0; while (g < 4 && this.has('g' + (g + 1))) g++; return g; }
    gotFam(f, i) {
      const T = this.ticket; let G = T.grp[f];
      if (!G) { G = T.grp[f] = { n: 0, g: this.rollGrade(), cur: [], cells: [] }; if (T.up) { T.up = false; const mx = Math.max(this.maxGrade(), G.g); if (G.g < mx) G.g++; else { this.ess += 2; this.emit({ t: 'upmax' }); } }   /* v6.20 등급 별은 트리에서 열어 둔 등급까지만(오너 결정). 이미 가장 높은 등급이면 한 줄 당첨과 같이 정수 +2 */ if (this.fateUp) { G.g = Math.min(Math.max(this.maxGrade(), G.g), G.g + this.fateUp); this.fateUp = 0; } }
      G.n++; G.cells.push(i);
      G.cur = G.cur.filter(id => { const u = this.unit(id); return u && u.star === 1 && u.fam === f && u.g === G.g; });
      if (G.cur.length >= 2) {   // 같은 그림 3개 = 전직(2성)
        const base = this.unit(G.cur[0]), other = this.unit(G.cur[1]); this.stat.fuse++;
        this.removeUnit(other.id); base.lv += 1;
        // 한 줄 당첨: 방금 맞춘 세 칸이 한 줄이면 등급 +1(열린 등급 안에서) · 아니면 정수 +2
        const last3 = G.cells.slice(-3), line = this.isLine(last3);
        if (line) { this.stat.line++; if (base.g < this.maxGrade()) { base.g++; this.emit({ t: 'line', id: base.id, up: true }); } else { this.ess += 2; this.emit({ t: 'line', id: base.id, up: false }); }
          if (this.core('line')) { this.ess += 2; this.freeNext = true; } }
        base.lv = Math.max(base.lv + 1, D.STAR2[base.g]); G.cur = []; G.g = Math.max(G.g, 0);
        for (const j of last3) if (T.cells[j]) T.cells[j].tri = 3;   /* B-083 칸 표시: 전직한 세 칸 모두 3/3 */
        this.emit({ t: 'fuse', id: base.id, from: other.id, i }); this.checkPromo(base);
        if (this.core('four')) { base.lv += 3; this.emit({ t: 'lvup', id: base.id, v: 3 }); this.checkPromo(base); }
        return;
      }
      const u = this.addUnit(f, G.g, i); G.cur.push(u.id); if (T.cells[i]) T.cells[i].tri = G.cur.length;   /* B-083 이 복권에서 같은 그림 몇 칸째인지(1/3 · 2/3) */
      if (G.n === 2 && this.core('twin') && this.rnd() < 0.25) { this.addUnit(f, G.g, i); }
    }
    isLine(c) {
      if (c.length < 3) return false; const p = c.map(i => [i % 3, (i / 3) | 0]);
      const sx = p.every(q => q[0] === p[0][0]), sy = p.every(q => q[1] === p[0][1]);
      if (sy) return true; if (sx) { const ys = p.map(q => q[1]).sort(); return ys[2] - ys[0] === 2; }
      const ys = p.map(q => q[1]).sort((a, b) => a - b); if (ys[2] - ys[0] !== 2 || ys[1] - ys[0] !== 1) return false;
      const byY = p.slice().sort((a, b) => a[1] - b[1]); return Math.abs(byY[1][0] - byY[0][0]) === 1 && byY[2][0] - byY[1][0] === byY[1][0] - byY[0][0];
    }
    // ───── 유닛
    unit(id) { return this.units.find(u => u.id === id); }
    addUnit(f, g, cell) {
      const u = { id: this.uid++, fam: f, g, star: 1, br: 0, lv: 1, traces: [], traits: [], awake: [], lock: false, pos: this.freeSpot(D.baseStats(f, g, 1, 0)[3] < 100) };   /* v7.40: 1성 덧씌움(D.ONE_OV) 사거리로 앞/뒤 자리 */
      this.units.push(u); this.unstack(u); this.stat.unitsMade++; this.emit({ t: 'unit', id: u.id, cell }); return u;
    }
    // 자리 = 길 위 아무 곳(a = 성문에서 거리 30~PLACE_MAX, l = 길 폭 −1~1). 전투 시작 전까지 마음대로 옮김
    freeSpot(melee) {
      const base = melee ? 300 : 170; let best = null, bd = -1;
      for (let k = 0; k < 40; k++) { const a = Math.max(40, Math.min(D.PLACE_MAX, base + (this.rnd() - 0.5) * 150)), l = (this.rnd() * 2 - 1) * 0.85; let md = 1e9; for (const u of this.units) md = Math.min(md, Math.hypot(u.pos.a - a, (u.pos.l - l) * D.LAT)); if (this.places) for (const p of this.places) if (D.PL.UP[p.k]) md = Math.min(md, Math.hypot(p.a - a, (p.l - l) * D.LAT)); if (md > bd) { bd = md; best = { a, l }; } if (md > 60) break; }
      return best;
    }
    moveUnit(id, a, l) {
      if (this.phase !== 'prep') return false; const u = this.unit(id); if (!u) return false;
      u.pos = { a: Math.max(D.PLACE_MIN, Math.min(D.PLACE_MAX, a)), l: Math.max(-1, Math.min(1, l)) }; this.unstack(u); return true;
    }
    unstack(u) {   /* 겹쳐 놓을 수 있다. 다만 거의 같은 자리(6 안쪽)면 고를 수 없으니 옆으로 10만큼만 비켜 놓는다 */
      for (let k = 0; k < 8; k++) { let moved = false; for (const o of this.units) { if (o === u) continue; let dx = u.pos.a - o.pos.a, dy = (u.pos.l - o.pos.l) * D.LAT, d = Math.hypot(dx, dy); if (d >= 6) continue; if (d < 0.5) { dx = 1; dy = 0.4 + k * 0.3; d = Math.hypot(dx, dy); } const p = 10 - d; u.pos.a = Math.max(D.PLACE_MIN, Math.min(D.PLACE_MAX, u.pos.a + dx / d * p)); u.pos.l = Math.max(-1, Math.min(1, u.pos.l + dy / d * p / D.LAT)); moved = true; } if (!moved) break; }
    }
    removeUnit(id) { this.units = this.units.filter(u => u.id !== id); this.pending = this.pending.filter(p => p.uid !== id); }
    stats(u) {
      const b = D.baseStats(u.fam, u.g, u.star, u.br), m = D.lvMul(u.lv, u.star, u.g); let hp = b[0] * m[0], atk = b[1] * m[1], as = b[2] * m[2], rng = b[3];
      { const ml = Math.min(D.MAST.max, +this.meta['m_' + u.fam] || 0); if (ml) { hp *= 1 + D.MAST.v * ml; atk *= 1 + D.MAST.v * ml; } }   /* 계열 숙련 */
      hp *= 1 + 0.15 * this.iv('armor'); atk *= 1 + 0.06 * this.iv('fist'); if (rng >= 100 && this.item('bowstr')) { atk *= 1 + 0.45 * this.iv('bowstr'); as *= 0.75; } if (u.star >= 2) atk *= 1 + 0.12 * this.iv('crown'); as *= 1 + 0.08 * this.iv('metro'); if (rng >= 100) rng += 30 * this.iv('scope');
      for (const a of u.awake) { const A = D.AWAKE[a]; if (A.k === 'hp') hp *= 1 + A.v; if (A.k === 'atk') atk *= 1 + A.v; if (A.k === 'as') as *= 1 + A.v; if (A.k === 'rng') rng += A.v; }
      if (u.traits.includes('도발')) hp *= 1.15; const p = this.tv(u, '긴 사거리'); if (p) rng += p; if (b[3] <= 85) rng = Math.min(85, rng);   /* 근접 무기는 무기 끝이 닿는 85까지만(그 위는 탄 · 기운을 쓰는 원거리 연출) */
      const F = this.factions(); hp *= 1 + F.guard.v / 100; atk *= 1 + F.charge.v / 100; as *= 1 + F.hunt.v / 100;
      { const q = 1 + (this.chairs() * D.NCH[0] + (this.core('nmedal') ? this.medals || 0 : 0) * D.NMD[0]) / 100; hp *= q; atk *= q; }   /* 새 코어: 빈 의자 · 세 겹 메달 */
      return { hp: Math.round(hp), atk: Math.round(atk * 10) / 10, as: Math.round(as), rng: Math.round(rng) };
    }
    factions() { const c = {}; for (const u of this.units) { const f = D.factionOf(u.fam, u.g, u.star, u.br); if (!f) continue; (c[f] = c[f] || new Set()).add(u.fam + u.g + u.br); } const o = {}; for (const k in D.FACTION) { const n = c[k] ? c[k].size : 0; o[k] = { n, lv: n >= 4 ? 2 : n >= 2 ? 1 : 0, v: n >= 4 ? D.FACTION[k].v[1] : n >= 2 ? D.FACTION[k].v[0] : 0 }; if (!this.has(D.FACTION_NODE[k])) o[k] = { n: 0, lv: 0, v: 0 };   /* 트리에서 연 진영만 */ } return o; }
    tv(u, k) { const t = u.traces.find(x => x.k === k); return t ? D.TRACE[k].v[t.lv - 1] * (1 + 0.2 * this.iv('horn')) : 0; }
    absorbInfo(src, dst) {
      const k = D.LINE[src.fam][src.g].tr, ex = dst.traces.find(t => t.k === k), slots = D.TRACE_SLOTS[dst.g], take = D.absorbTake(src.lv, src.g), conv = D.ABS_OLD ? 1 + D.CONV_LV[src.g] : take + 1;   /* v6.73 B-159 먹힌 레벨 반영 */
      return { k, conv, take, kind: ex ? (ex.lv < 5 ? 'same' : 'max') : dst.traces.length < slots ? 'empty' : 'full', lv: ex ? ex.lv : 0 };
    }
    absorb(srcId, dstId, choice, idx) {   // choice: take(받기 · 같은 흔적 올리기) | swap(바꾸기 idx) | conv(레벨로)
      const s = this.unit(srcId), d = this.unit(dstId); if (!s || !d || s === d || this.phase !== 'prep') return { ok: false }; if (s.tot) d.tot = (d.tot || 0) + s.tot;
      if (D.DICE_ECO2 && this.dice) { const wf = this.wf || (this.wf = {}); if (!wf.absorbed) { wf.absorbed = true; if (this.core('leaf')) { this.halfNext = true; this.emit({ t: 'corefire', k: 'leaf' }); } } }   /* v7.56 양분의 잎 · 혈통의 인장: 웨이브 첫 흡수 */
      const I = this.absorbInfo(s, d); if (I.kind === 'max' || (I.kind === 'full' && choice === 'take')) choice = choice === 'swap' ? 'swap' : 'conv';
      if (I.kind === 'max') choice = 'conv';
      if (choice === 'conv') d.lv += I.conv;
      else { d.lv += I.take; const amp = this.core('amp') && this.rnd() < 0.25 ? 1 : 0;
        if (I.kind === 'same') { const t = d.traces.find(t => t.k === I.k); t.lv = Math.min(5, t.lv + 1 + amp); }
        else if (I.kind === 'empty') d.traces.push({ k: I.k, lv: 1 + amp });
        else d.traces[idx || 0] = { k: I.k, lv: 1 + amp }; }
      this.removeUnit(s.id); this.stat.absorb++; this.emit({ t: 'absorb', id: d.id, k: I.k, choice }); this.checkPromo(d); return { ok: true, choice };
    }
    /* v6.71 B-160 ① 꾹 눌러 연달아 흡수 — 규칙만(흐름서 M-31 규칙 표). 화면 · 연출은 다음 조각 */
    chainList(srcId, dstId) {   // 먹는 순서: 끌어 온 유닛 먼저, 그다음 같은 계열 · 같은 등급 · 1성 · 잠금 아님 · 받는 유닛 아님을 레벨 낮은 순. 새 흔적 받기(empty) · LV 100 · 전직 대기 중이면 빈 목록
      const s = this.unit(srcId), d = this.unit(dstId); if (!s || !d || s === d || this.phase !== 'prep') return [];
      if (this.absorbInfo(s, d).kind === 'empty' || d.lv >= D.LV_MAX || this.pending.some(p => p.uid === d.id)) return [];
      const rest = this.units.filter(u => u !== d && u !== s && !u.lock && u.star === 1 && u.fam === s.fam && u.g === s.g).sort((a, b) => a.lv - b.lv || a.id - b.id);
      return [s.id].concat(rest.map(u => u.id));
    }
    chainStep(srcId, dstId) {   // 한 명 먹기: 같은 흔적 → 단계 +1(Ⅴ면 레벨로) · 칸 다 참/최대 → 레벨로(칸 바꾸기 안 함). stop = 'promo'(전직 문턱) | 'max'(LV 100) | null
      const s = this.unit(srcId), d = this.unit(dstId); if (!s || !d || s === d) return { ok: false };
      const I = this.absorbInfo(s, d); if (I.kind === 'empty' || d.lv >= D.LV_MAX) return { ok: false };
      const r = this.absorb(srcId, dstId, I.kind === 'same' ? 'take' : 'conv'); if (!r.ok) return r;
      return { ok: true, choice: r.choice, stop: this.pending.some(p => p.uid === d.id) ? 'promo' : d.lv >= D.LV_MAX ? 'max' : null };
    }
    checkPromo(u) {
      if (u.lv > D.LV_MAX) u.lv = D.LV_MAX;   /* v6.70 B-159 LV 100에서 멈춤(흔적은 계속 받음) */
      if (this.pending.some(p => p.uid === u.id)) return;
      if (u.star === 1 && u.lv >= D.STAR2[u.g]) this.pending.push({ type: 'promo', uid: u.id, to: 2 });
      else if (u.star === 2 && u.lv >= D.STAR3[u.g]) this.pending.push({ type: 'promo', uid: u.id, to: 3 });
      else if (u.star === 3 && this.has('awake') && u.awake.length < 3 && u.lv >= [30, 60, 100][u.awake.length]) {
        const pool = D.AWAKE.map((a, i) => i), opts = []; while (opts.length < 3) opts.push(pool.splice((this.rnd() * pool.length) | 0, 1)[0]);
        this.pending.push({ type: 'awake', uid: u.id, opts });
      }
    }
    resolve(choice) {   // 맨 앞 대기 카드 처리
      const p = this.pending[0]; if (!p) return; const u = p.uid && this.unit(p.uid);
      if (p.type === 'promo' && u) { const x = D.LINE[u.fam][u.g].br; if (p.to === 2) { u.star = 2; u.br = choice ? 1 : 0; u.traits.push(x[u.br].t2); this.stat.star2 = (this.stat.star2 || 0) + 1; } else { u.star = 3; u.traits.push(x[u.br].t3); this.stat.star3 = (this.stat.star3 || 0) + 1; } this.emit({ t: 'promo', id: u.id }); }
      if (p.type === 'core') { const k = p.opts[choice] || p.opts[0]; if (k) this.cores.push(k); if (k && D.CORE[k].dice && D.CORE[k].fam) this.addFaces(D.CORE[k].fam, D.DICE_FACE_CORE, null, 'core'); if (k === 'picky') { const cnt = {}; for (const f of D.FAMS) cnt[f] = this.units.filter(x => x.fam === f).length; this.picky = D.FAMS.slice().sort((a, b) => cnt[a] - cnt[b])[0]; } if (k) this.emit({ t: 'core', k }); }
      if (p.type === 'awake' && u) u.awake.push(p.opts[choice] == null ? p.opts[0] : p.opts[choice]);
      this.pending.shift(); if (u) this.checkPromo(u);
    }
    fateOn(i) { return this.has('fate') && this.has(D.FATE_NODE[i]); }   /* 트리에서 연 운명 스톤만 */
    fateProg(i) { if (!this.fateOn(i)) return 0; const F = D.FATE[i], f = this.fate[i]; /* 심판 뒤 새로 받은 카드(f.re)는 그 뒤에 새로 2성 · 3성이 된 것만 센다. 첫 카드 · 옛 저장은 지금 데리고 있는 수 */
      const v = F.key === 'absorb' ? this.stat.absorb - f.base : f.re ? (this.stat[F.key] || 0) - (f.sb || 0) : F.key === 'star2' ? this.units.filter(u => u.star >= 2).length : this.units.filter(u => u.star >= 3).length; return Math.max(0, Math.min(F.need, v)); }
    fateName(i) { const F = D.FATE[i]; return this.fate[i] && this.fate[i].re && F.re ? F.re : F.name; }
    claimFate(i) { const F = D.FATE[i], f = this.fate[i]; if (!f || f.done || !this.fateOn(i) || this.fateProg(i) < F.need) return false; f.done = true; this.fateUp = Math.max(this.fateUp, F.up); this.freeNext = true; this.emit({ t: 'fate', i }); return true; }
    buyFate(i) { const F = D.FATE[i], f = this.fate[i]; if (!f || f.done || !this.fateOn(i) || !this.has('stand')) return false; f.done = true; f.bought = true; this.fateUp = Math.max(this.fateUp, F.up); this.freeNext = true; this.emit({ t: 'fate', i }); return true; }   /* 스톤 가판대: 기원석 값은 화면(ui5)이 치른다 */
    kind(w) { return D.waveKind(w == null ? this.wave : w); }
    // ───── 상점
    rollShop() { const ok = k => { const o = D.ITEM[k]; return (!o.node || this.has(o.node)) && !(o.pl && this.plFull(k)) && this.item(k) < D.itemMax(k); }, all = Object.keys(D.ITEM).filter(ok), last = (this.shop && this.shop.items) || [], a = [];   /* 트리에서 연 아이템만 · 끝 단계까지 산 물건은 안 나옴 */
      /* v6.53 B-106: 바로 앞 진열에 있던 것은 다시 안 나옴(후보가 모자랄 때만 허용) · 2026-12-28 오너: 한 진열에 같은 효과 묶음(g)은 하나만 */
      const free = L => L.filter(k => !a.some(q => q === k || D.ITEM[q].g === D.ITEM[k].g)); while (a.length < 3) { let L = free(all.filter(k => !last.includes(k))); if (!L.length) L = free(all); if (!L.length) break; /* 다 사서 겹치지 않는 물건이 없으면 칸을 비워 둠(겹치게 채우지 않음) */ a.push(L[(this.rnd() * L.length) | 0]); }
      this.shop = { items: a, sold: a.map(() => false), reroll: this.has('sreroll') ? 0 : 1 }; }
    buy(i) { const S = this.shop; if (!S || S.sold[i] || !S.items[i]) return false; const k = S.items[i], p = D.ITEM[k].p; if (this.ess < p || this.item(k) >= D.itemMax(k)) return false; this.ess -= p; S.sold[i] = true; this.items.push(k); if (k === 'charm') this.lives += 1; this.emit({ t: 'item', k, lv: D.ITEM[k].v ? this.item(k) : 0 }); return true; }
    rerollShop() { const S = this.shop; if (!S || this.ess < S.reroll) return false; this.ess -= S.reroll; const r = S.reroll + 1; this.rollShop(); this.shop.reroll = r; return true; }
    // ───── 전투
    canStart() { if (this.phase !== 'prep') return 'phase'; if (this.pending.length) return 'pending'; if (D.DRAW3 && this.ticket && this.ticket.on) return 'draw';   /* v6.63 B-135: 켠 묶음을 다 고르기 전엔 전투 못 함 */ if (!this.units.length) return 'none'; return ''; }   /* v6.18: 한도를 넘어도 전투는 시작된다(슬롯바운드: 넘으면 스핀만 멈춤). 긁기는 canScratch 가 막는다 */
    startBattle() {
      const why = this.canStart(); if (why) return { ok: false, why };
      if (this.grail) { this.gold += this.grail; this.emit({ t: 'gain', i: -1, k: 'gold', v: this.grail }); this.emit({ t: 'corefire', k: 'grail' }); this.grail = 0; }   /* v7.56 탐욕의 성배 */
      this.crnd = mulberry({ rs: (this.rs ^ 0x5bd1e995) + this.wave * 7919 | 0 }); this.critAdd = 0; this.critXAdd = 0; if (D.critMeta) D.critMeta(this);   /* 2026-12-25 치명타 · 보스 기술 간격은 따로 도는 난수(소환 운을 건드리지 않음) · critAdd = 트리 등에서 더한 확률 */
      this.phase = 'battle'; this.t = 0; this.kbCD = 0; this.kbN = 0; this.engaged = false; this.engT = 0; this.mons = []; this.gone = []; this.queue = []; this.mid = 1; this.escaped = 0; this.deaths = 0;
      const W = this.kind(), ST = D.STAGES[this.stage], mul = D.waveMul(this.wave) * ST.mul * (D.DICE ? (D.DICE_SMUL || [])[this.stage] || 1 : 1) * ((D.WAVE_HPX || [])[this.wave] || 1) * this.dh * (this.br5 && !this.mode ? D.BREATH[this.diff][Math.min(this.wave, 30)] || 1 : 1) * (this.lt5 && !this.mode ? D.lateMul(this.stage, this.diff, this.wave) : 1), am = D.waveAtk(this.wave) * ST.atk * ((D.WAVE_ATX || [])[this.wave] || 1);   /* v6.72 B-166 웨이브별 곱 */ let n = 0; this.curMul = mul; this.curAtk = am;
      const set = D.waveSet ? D.waveSet(this.stage, this.wave) : D.WAVE_SETS[this.wave], vr = set[(this.rnd() * set.length) | 0], cm = D.DIFF[this.diff].cnt; this.jt = D.judgeType ? D.judgeType(this.stage, this.wave) : null; const JT = this.jt && set !== D.WAVE_SETS[this.wave] ? D.JUDGE_TYPES[this.jt] : null;   /* v6.89 B-109 ② 심판 타입(M-33) */
      const list = []; for (const [k, c] of vr) { const cc = D.MON[k].boss ? c : Math.max(1, Math.round(c * cm)); for (let i = 0; i < cc; i++) list.push(k); }
      if (D.MON_ROLES && D.ROLE_ADD && !W.boss && !W.judge) for (const [k, c] of (D.ROLE_ADD[this.wave] || [])) for (let i = 0, cc = Math.max(1, Math.round(c * cm)); i < cc; i++) list.push(k);   /* 몬스터 역할(07 설계): 궁수 · 돌진 */
      if (D.MON_V2 && D.MON_V2_ADD && !W.boss && !W.judge) for (const [k, c] of (D.MON_V2_ADD[this.wave] || [])) for (let i = 0, cc = Math.max(1, Math.round(c * cm)); i < cc; i++) { const j = D.MON_V2_REPL ? list.findIndex(x => x === 'grunt' || x === 'fast') : -1; if (j >= 0) list[j] = k; else list.push(k); }   /* v7.06 B-203 ② 몬스터 v2: 주술사 · 분열 — REPL = 돌블록 · 날개돌 자리를 바꿔 마릿수 그대로 */
      if (!W.boss && !(JT && JT.ord)) for (let i = list.length - 1; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      const gap = (W.judge ? 0.38 : 0.75) * D.PAIR;   /* v6.58 B-132(오너 2026-12-11): 동굴에서 두 마리씩 같은 순간에 나옴 — 쌍 사이 간격 = 예전 한 마리 간격 × D.PAIR(1.6) — 웨이브 총 마릿수 · 종류는 그대로, 다 나오는 데 걸리는 시간은 80%. 보스는 혼자 한 칸 */   /* v6.59 B-133(오너 2026-12-11 '보스가 길 위쪽에서 UI에 가려 안 보임'): 보스는 길 가운데(±D.BOSS_Y0)에서 나옴 — 전엔 보스 웨이브는 섞지 않아 보스가 늘 첫 칸 = 맨 위 줄(−0.62)이었음. 성문 닿음 3% 그대로(meet5 · 26%는 다시 재 보니 재현 안 됨) */
      let slot = 0, half = 0; for (const k of list) { const M = D.MON[k], solo = !!M.boss; if (solo && half) { slot++; half = 0; }
        const c = ((slot % 3) - 1) * D.PAIR_MID, y = solo ? (this.rnd() - 0.5) * 2 * D.BOSS_Y0 : Math.max(-1, Math.min(1, c + (half ? D.PAIR_Y : -D.PAIR_Y) + (this.rnd() - 0.5) * 0.16));
        this.queue.push({ at: 0.5 + slot * gap + (half ? D.PAIR_LAG : 0), k, hp: Math.round(M.hp * mul * (M.boss ? D.ECO_B * ((D.BOSS_HPX && D.BOSS_HPX[this.stage]) || 1) : 1)), atk: M.atk * am * (M.boss ? D.ECO_BA : 1), y, pair: solo ? 0 : 1 + half }); n++;
        if (solo || half) { slot++; half = 0; } else half = 1; }
      if (W.judge && D.JUDGE_LEAD && this.queue.length > 1) { let L = this.queue[0]; for (const q of this.queue) if (q.hp > L.hp) L = q; let add = 0; for (const q of this.queue) if (q !== L) { const c = Math.floor(q.hp * D.JUDGE_LEAD); q.hp -= c; add += c; } L.hp += add; L.lead = 1; }   /* night 2026-12-24 judge boss: the toughest one of the wave leads it (total health unchanged, no extra random numbers) */
      const rn = !this.mode && !W.boss && !W.judge && D.RUSH_W ? D.RUSH_W[this.wave] || 0 : 0;   /* 2026-12-26 아이템 48: 돌진 박쥐 = 웨이브 중간에 끼어듦. 자리는 따로 도는 난수(소환 운을 안 건드림) */
      if (rn) { const rr = mulberry({ rs: (this.rs ^ 0x2c1b3c6d) + this.wave * 6007 | 0 }), T = this.queue[this.queue.length - 1].at, M = D.MON.rush, s0 = rr() < 0.5 ? -1 : 1; for (let i = 0; i < rn; i++) { const at = Math.max(0.5, T * 0.5) + i * D.RUSH_GAP, q = { at, k: 'rush', hp: Math.round(M.hp * mul), atk: 0, y: (i % 2 ? -s0 : s0) * (0.25 + rr() * 0.3), pair: 0 }; let j = this.queue.findIndex(o => o.at > at); if (j < 0) j = this.queue.length; this.queue.splice(j, 0, q); } }
      let allAs = 0, weak = 0;
      for (const u of this.units) { const s = this.stats(u); Object.assign(u, { hp: s.hp, mhp: s.hp, atk: s.atk, asv: s.as, rng: s.rng, x: u.pos.a, y: u.pos.l, mv: 0, cd: 0.3 + this.rnd() * 0.4, n: 0, dead: false, stun: 0, kbT: 0, kbS: 0, heat: 0, usedUndying: false, usedPhoenix: false, healT: 4, blizT: 8, first: true, st: null });   /* v7.06 st = 상태 이상(웨이브마다 비움) */
        if (u.traits.includes('지휘')) allAs += 8; allAs += this.tv(u, '폭풍의 눈'); weak += this.tv(u, '위엄'); }
      this.allAs = allAs; this.weak = Math.min(60, weak); this.blastV = this.factions().blast.v; for (const u of this.units) { u.sk = u.star >= 2 ? D.skillOf(u.fam, u.g, u.br).cd * (0.4 + this.rnd() * 0.3) : 1e9; u.guardT = 0; u.rapidT = 0; u.chillT = 0; u.emberT = 0; u.shd = u.mhp * 0.08 * this.iv('buckler'); } this.stopT = 0; this.trapN = this.item('trap') ? 1 : 0; this.frzT = 0; this.trapW = 0; this.bandN = this.item('bandage'); this.medT = 0;   /* v6.53 나무 방패 · 붕대 */
      { const n = this.core('nshield') ? Math.min(D.NSH[1], (this.wf || {}).miss || 0) : 0, u = n && this.units.slice().sort((a, b) => b.x - a.x)[0], c = this.chairs(); if (u) { u.shd += u.mhp * D.NSH[0] / 100 * n; this.emit({ t: 'ncore', k: 'nshield', u: u.id, n }); } if (c) this.emit({ t: 'ncore', k: 'nchair', n: c }); }
      this.emit({ t: 'battle' }); this.ipOnce = {}; if (this.units.length) for (const k of ['buckler', 'aegis', 'drum']) if (this.item(k)) this.emit({ t: 'iproc', k, all: 1 });   /* v6.53 M-13: 전투 시작에 켜지는 아이템(방패 · 결계 · 북) */ return { ok: true };
    }
    alive() { return this.units.filter(u => !u.dead); }
    uAs(u) { let a = u.asv * (1 + this.allAs / 100); if (this.t < 6) a *= 1 + 0.25 * this.iv('drum'); if (u.chillT > 0) a *= 0.75; if (u.rapidT > 0) a *= 1.8; if (u.traits.includes('선제') && this.t < 4) a *= 1.5; const od = this.tv(u, '오버드라이브'); if (od && this.t < 5) a *= 1 + od / 100; if (u.heat) a *= 1 + u.heat * this.tv(u, '과열') / 100; return a; }
    /* 2026-12-25 오너: 치명타(D.CRIT) — 평균 피해는 그대로 두고 들쭉날쭉함만 더함: 보통 타격 = 1/(1 + p(x-1)), 치명 = 그 x배. 돌려주는 값 = 곱하기, this.crOn = 이번에 치명이었나 */
    critU() { const C = D.CRIT; this.crOn = 0; if (!C.on) return 1; const n = 1 / (1 + C.up * (C.ux - 1)); if (this.crnd() < C.up + (this.critAdd || 0)) { this.crOn = 1; return n * (C.ux + (this.critXAdd || 0)); } return n; }
    critM(m) { const C = D.CRIT; this.crOn = 0; if (!C.on) return 1; const b = m.boss || m.mid, p = b ? C.bp : C.mp, x = b ? C.bx : C.mx, n = 1 / (1 + p * (x - 1)); if (this.crnd() < p) { this.crOn = 1; return n * x; } return n; }
    hurtM(u, m, dmg, tag, cr) {   // 아군 → 몬스터
      if (m.dead) return 0; if (m.shrM) { if (m.shrM.dead) return 0; const r = this.hurtM(u, m.shrM, dmg, tag, cr); this.emit({ t: 'dmg', m: m.id, v: r, tag, shr: 1, cr }); return r; }   /* v7.07 체력 공유(M-47): 쪼개진 몸이 맞은 피해는 보스 생명력에서 */ if (m.bub > 0 && tag !== 'burn' && tag !== 'thorn') { m.bub--; if (!m.bub && m.rageB) m.as *= 1 + m.rageB; this.emit({ t: 'bub', m: m.id, n: m.bub }); return 0; }   /* v7.06 방패막(M-41 예정): 한 대(범위 한 번도 한 대)를 통째로 막음 · 지속 피해는 통과 */ let d = dmg; if (m.boss && this.item('bell')) { d *= 1 + 0.2 * this.iv('bell'); if (u && this.ipOnce && !this.ipOnce.bell) { this.ipOnce.bell = 1; this.emit({ t: 'iproc', k: 'bell', m: m.id }); } }   /* v6.53 M-13 사냥 종: 보스 첫 타격에 한 번 */ if (u && tag !== 'burn' && this.item('venom')) { m.burn = 3; m.burnD = Math.max(m.burnD || 0, u.atk * 0.1 * this.iv('venom')); m.burnU = u.id; if (this.ipOnce && !this.ipOnce.venom) { this.ipOnce.venom = 1; this.emit({ t: 'iproc', k: 'venom', m: m.id }); } } if ((tag === 'aoe' || tag === 'bolt') && u && this.ipOnce && !this.ipOnce.powder && this.item('powder')) { this.ipOnce.powder = 1; this.emit({ t: 'iproc', k: 'powder', m: m.id }); }   /* 2026-12-28 발동은 늘 보이게: 독병 · 화약 = 전투에서 처음 닿는 순간 */ if (m.vuln > 0) d *= 1 + m.vulnV / 100; if (m.arm) d *= 1 - m.arm; if (m.armF) d = Math.max(d * D.MON_V2_ARMMIN, d - m.armF); if (m.redT > 0) d *= 1 - m.redX; if (m.gdV && this.mons.some(o => !o.dead && o.gd === m)) d *= 1 - m.gdV; if (m.rfT > 0 && u && !u.dead && u.rng <= m.rfMax && u.rng >= m.rfMin) this.hurtU(m, u, dmg * m.rfV);   /* v7.07 보스 v2: 수정 기둥이 살아 있으면 덜 받음 · 반사(친 유닛 사거리로 가름) */   /* v7.06 장갑(M-42 예정) */ d = Math.max(1, Math.round(d));
      m.hp -= d; if (u) u.dealt = (u.dealt || 0) + d; this.emit({ t: 'dmg', m: m.id, v: d, tag, cr });
      if (u && u.traits.includes('흡혈') && !u.dead) u.hp = Math.min(u.mhp, u.hp + d * 0.15);
      const ex = u ? this.tv(u, '단죄') : 0; if (ex && !m.boss && m.hp > 0 && m.hp / m.mhp <= ex / 100) { m.hp = 0; this.emit({ t: 'exec', m: m.id }); }
      if (m.hp <= 0) { m.dead = true; this.emit({ t: 'mdie', m: m.id }); if (m.bv) for (const o of this.mons) if (o.shrM === m && !o.dead) { o.dead = true; o.hp = 0; this.emit({ t: 'mdie', m: o.id }); } if (m.splitN) this.splitM(m); if (u && u.traits.includes('현상금')) this.gold += 2; }
      return d;
    }
    dist(a, b) { return Math.hypot(a.x - b.x, (a.y - b.y) * D.LAT); }
    near(m, r, ex) { return this.mons.filter(o => !o.dead && o !== m && this.dist(o, m) <= r && !(ex && ex.includes(o))); }
    unitAttack(u, tg) {
      u.n++; let mult = 1; const tr = u.traits;
      if (tr.includes('첫 일격') && u.first) mult *= 3; { let v0; if (u.first && (v0 = this.tv(u, '거합'))) mult *= v0; } u.first = false;
      { let v0; if ((v0 = this.tv(u, '일격')) && this.rnd() < v0 / 100) { mult *= 2; u.oneHit = 1; } if ((v0 = this.tv(u, '선혈')) && tg.hp >= tg.mhp) mult *= 1 + v0 / 100; if ((v0 = this.tv(u, '무쌍'))) { if (u.musW !== this.wave) { u.musW = this.wave; u.mus = 0; } mult *= 1 + u.mus * v0 / 100; } }   /* v6.93 B-196 ① 검객 흔적 */
      if (tr.includes('강타') && u.n % 3 === 0) mult *= 2; if (tr.includes('분노') && u.hp < u.mhp / 2) mult *= 1.4; if (tr.includes('저격')) mult *= 1.25;
      if (tr.includes('처형') && tg.hp / tg.mhp <= 0.25) mult *= 2; if (tg.boss) { if (tr.includes('보스 사냥')) mult *= 1.4; for (const a of u.awake) if (D.AWAKE[a].k === 'boss') mult *= 1 + D.AWAKE[a].v; }
      const cm = this.critU(), cr = this.crOn || u.oneHit ? 1 : 0; u.oneHit = 0; const base = u.atk * mult * cm, sp = 1 + 0.3 * this.iv('powder') + (this.blastV || 0) / 100;
      this.emit({ t: 'atk', u: u.id, m: tg.id, big: mult >= 2, cr }); this.hurtM(u, tg, base, undefined, cr);
      if (!tg.dead && !tg.snared && tg.mv && this.item('snare')) { tg.snared = 1; tg.stun = Math.max(tg.stun, 0.8 * this.iv('snare')); this.emit({ t: 'iproc', k: 'snare', m: tg.id }); }   /* v6.53 올가미: 걸어오는 적을 처음 때리면 묶음(적마다 한 번) */
      if (!tg.dead && !tg.cut && u.rng < 100 && this.item('rust')) { tg.cut = 1; tg.burn = 3; tg.burnD = Math.max(tg.burnD || 0, u.atk * 0.4 * this.iv('rust')); tg.burnU = u.id; this.emit({ t: 'iproc', k: 'rust', m: tg.id }); }   /* v6.53 톱니 단검: 근접 첫 베기 → 3초 매초 20%(지속 피해는 0.5초마다 burnD × 0.5) */
      if (tr.includes('광역')) for (const o of this.near(tg, 60)) this.hurtM(u, o, base * 0.5 * sp, 'aoe');
      if (tr.includes('관통탄')) { const o = this.mons.filter(o => !o.dead && o !== tg && o.x >= tg.x).sort((a, b) => a.x - b.x)[0]; if (o) this.hurtM(u, o, base * 0.6); }
      if (tr.includes('감전')) for (const o of this.near(tg, 140).slice(0, 2)) { this.hurtM(u, o, base * 0.4 * sp, 'bolt'); this.emit({ t: 'arc', a: tg.id, b: o.id }); }
      { const j = D.SPLASH && D.SPLASH[u.fam + '.' + u.g]; if (j) for (const o of this.near(tg, j[2]).sort((a, b) => this.dist(a, tg) - this.dist(b, tg)).slice(0, j[1])) { this.hurtM(u, o, base * j[0] * sp, 'bolt'); this.emit({ t: 'arc', a: tg.id, b: o.id }); } }   /* 2026-12-28 폭풍 희귀의 튀는 번개 */
      if (tr.includes('빙결타') && this.rnd() < 0.15) tg.stun = Math.max(tg.stun, tg.boss ? 0.3 : 0.8);
      if (tr.includes('몰아치기') && this.rnd() < 0.2) this.hurtM(u, tg, base * 0.8);
      let v;
      if ((v = this.tv(u, '충격타')) && this.rnd() < 0.18) tg.stun = Math.max(tg.stun, tg.boss ? v * 0.4 : v);
      if ((v = this.tv(u, '지진')) && this.rnd() < 0.12) { for (const o of this.near(tg, 120).concat([tg])) this.hurtM(u, o, u.atk * v / 100 * sp, 'aoe'); this.emit({ t: 'quake', x: tg.x }); }
      if ((v = this.tv(u, '화상'))) { tg.burn = 3; tg.burnD = Math.max(tg.burnD || 0, u.atk * v / 100 * (tr.includes('화상 강화') ? 1.6 : 1)); tg.burnU = u.id; }
      if ((v = this.tv(u, '번짐')) && this.rnd() < v / 100) { const o = this.near(tg, 100)[0]; if (o) this.hurtM(u, o, base * 0.5 * sp, 'aoe'); }
      if ((v = this.tv(u, '메테오')) && u.n % 10 === 0) { for (const o of this.mons.filter(o => !o.dead)) this.hurtM(u, o, u.atk * v / 100 * sp, 'aoe'); this.emit({ t: 'meteor' }); }
      if ((v = this.tv(u, '냉기'))) { tg.slow = 2; tg.slowV = Math.max(tg.slowV || 0, v); }
      if ((v = this.tv(u, '얼음')) && this.rnd() < v / 100) tg.stun = Math.max(tg.stun, tg.boss ? 0.4 : 1);
      if ((v = this.tv(u, '타임리스')) && this.stopT <= -3 && this.rnd() < v / 100) { this.stopT = 1; for (const o of this.mons) if (!o.dead) o.stun = Math.max(o.stun, o.boss ? 0.5 : 1); this.emit({ t: 'stop' }); }
      if ((v = this.tv(u, '연타')) && u.n % 3 === 0) this.hurtM(u, tg, u.atk * v / 100);
      if ((v = this.tv(u, '쌍격')) && u.n % 4 === 0 && !tg.dead) this.hurtM(u, tg, u.atk * v / 100);
      if (tg.dead && this.tv(u, '무쌍')) { if (u.musW !== this.wave) { u.musW = this.wave; u.mus = 0; } u.mus = Math.min(5, u.mus + 1); }
      if ((v = this.tv(u, '충격파'))) for (const o of this.mons.filter(o => !o.dead && o !== tg && o.x >= tg.x).sort((a, b) => a.x - b.x).slice(0, v)) this.hurtM(u, o, base * 0.35);
      if (this.tv(u, '과열')) u.heat = Math.min(5, u.heat + 1);
      if ((v = this.tv(u, '전이')) && this.rnd() < 0.25) { const os = this.near(tg, 400); if (os.length) { const o = this.pick(os); this.hurtM(u, o, u.atk * v / 100, 'bolt'); this.emit({ t: 'arc', a: tg.id, b: o.id }); } }
      if ((v = this.tv(u, '대전'))) { tg.vuln = 3; tg.vulnV = Math.max(tg.vulnV || 0, v); }
      if ((v = this.tv(u, '연쇄'))) { let cur = tg; const hit = [tg]; for (let i = 0; i < v; i++) { const o = this.near(cur, 150, hit).sort((a, b) => Math.abs(a.x - cur.x) - Math.abs(b.x - cur.x))[0]; if (!o) break; this.hurtM(u, o, base * 0.4 * sp, 'bolt'); this.emit({ t: 'arc', a: cur.id, b: o.id }); hit.push(o); cur = o; } }
      if ((v = this.tv(u, '낙뢰')) && this.rnd() < 0.15) { const o = this.mons.filter(o => !o.dead).sort((a, b) => b.hp - a.hp)[0]; if (o) { this.hurtM(u, o, u.atk * v / 100, 'bolt'); this.emit({ t: 'strike', m: o.id }); } }
    }
    mkMon(k, hp, atk, x, y, raw) { const M = D.MON[k];
      const m = { id: this.mid++, k, art: D.monArt(this.stage, k, this.wave), hp, mhp: hp, atk, as: M.as, rng: M.rng, arm: M.arm || 0, boss: !!M.boss, x, y, cd: 0.5, stun: 0, slow: 0, burn: 0, vuln: 0, dead: false, mv: 0, skT: 5, role: M.role || null, spf: D.MON_SPD && !M.boss && !M.role && M.spd ? Math.pow(M.spd / D.MON_SPD_REF, D.MON_SPD) : 1, mid: !M.boss && !raw && M.hp >= 80 && !!this.kind(this.wave).judge };   /* v7.67 mid = the big ones of a judge wave (mid-boss class: heavier death effect than normal monsters) */   /* v7.05 B-203 ② D.MON spd를 실제 이동에(07 1절 ⚠ — 스위치 D.MON_SPD 0 = 지금 그대로) */
      if (D.MON_V2) { const SM = (D.MON_V2_MOD[this.stage % 3] || {})[k] || {};   /* v7.06 B-203 ② 몬스터 v2(07b 1 · 2절) */
        if (k === 'shield') { m.arm = 0; m.bub = SM.bub || D.MON_V2_BUB; m.rageB = SM.rage || 0; } if (!raw && !m.boss) m.hp = m.mhp = Math.max(1, Math.round(hp * (D.MON_V2_HPX[k] || 1) * D.MON_V2_HPALL)); if (k === 'brute') m.armF = m.mhp * D.MON_V2_ARM * (SM.armX || 1); if (SM.third) m.third = SM.third; if (m.role === 'shaman') { m.shT = 2; m.shK = D.MON_V2_SHAMAN[this.stage % 3]; } }
      if ((D.MON_V2 || D.BOSS_SK) && M.split) m.splitN = D.MON_V2_SPLIT[2] || M.split;
      if ((D.MON_V2 || D.BOSS_SK) && m.boss && D.BOSS_V2) { const L = D.BOSS_V2[D.bossKey(this.stage, this.wave)]; if (L) { m.bv = L; m.bT = L.map((s, i) => (i === 0 ? 2.5 : 1.5) * this.bJit()); m.bph = 0; } }   /* 2026-12-24 h 보스 기술만 따로 켜는 스위치 D.BOSS_SK */
      return m; }
    splitM(m) { const [hf, af] = D.MON_V2_SPLIT; for (let i = 0; i < m.splitN; i++) { const o = this.mkMon('mini', Math.max(1, Math.round(m.mhp * hf)), m.atk * af, m.x + (i - 1) * 12, Math.max(-1, Math.min(1, m.y + (i - 1) * 0.22)), 1); o.stun = 0.25; this.mons.push(o); } this.emit({ t: 'msplit', m: m.id, n: m.splitN }); }   /* v7.06 분열(M-44 예정): 꼬마는 0.25초 서 있다 출발 · 다시 안 갈라짐 */
    shamanCast(m) { const near = this.mons.filter(o => !o.dead && !o.boss && o !== m && this.dist(o, m) <= 140);   /* v7.06 주술사(M-43 예정) */
      const V = D.MON_V2_SHV[m.shK];
      if (m.shK === 'heal') { m.shT = V.cd; for (const o of near.concat([m])) o.hp = Math.min(o.mhp, o.hp + o.mhp * V.v); }
      else if (m.shK === 'drum') { m.shT = V.cd; for (const o of near) o.drumT = V.v; }
      else { m.shT = V.cd; const o = this.mons.filter(o => o.dead && !o.esc && !o.boss && !o.rev && o.k !== 'shaman' && o.k !== 'mini').sort((a, b) => this.dist(a, m) - this.dist(b, m))[0]; if (!o) { m.shT = 1; return; } o.rev = 1; const r = this.mkMon(o.k, Math.max(1, Math.round(o.mhp * V.v)), o.atk, o.x, o.y, 1); r.rev = 1; r.splitN = 0; r.stun = 0.5; this.mons.push(r); }
      this.emit({ t: 'mskill', m: m.id, k: m.shK }); }
    stRes(k) { if (this.item('courage') && (k === 'fear' || this.t < 4)) return 0; let r = 1; if ((k === 'psn' || k === 'bld' || k === 'brn') && this.item('antidote')) r *= 0.4; if ((k === 'stn' || k === 'root') && this.item('ironboots')) r *= 0.4; if (this.has('temper')) r *= 0.85; return r; }   /* v7.06 풀어 주는 수단(07b 3절) — 아이템 · 트리 칸은 아직 없음(상점 · 트리에 넣을 때 이 이름으로) */
    stU(u, k, dur, m) { const S = D.STATUS[k]; const t = (dur || S.t) * this.stRes(k); if (t <= 0.05) { this.emit({ t: 'ust', u: u.id, k, imm: 1 }); return; } const st = u.st || (u.st = {});   /* v7.06 아군 상태 이상(M-40 예정): 같은 상태는 시간만 새로(독만 max번 겹침) */
      if (k === 'psn') st.psnN = Math.min(S.max, (st.psn > 0 ? st.psnN : 0) + 1); if (S.v && k !== 'psn' && m) st[k + 'D'] = Math.max(st[k] > 0 ? st[k + 'D'] || 0 : 0, m.atk * S.v); st[k] = Math.max(st[k] || 0, t); this.emit({ t: 'ust', u: u.id, k, d: t }); }
    stTick(u, dt, pmv, SPD) { const st = u.st; st.bt = (st.bt || 0) + dt; const pulse = st.bt >= 0.5; if (pulse) st.bt = 0;
      if (pulse) { let d = 0; if (st.psn > 0) d += u.mhp * D.STATUS.psn.v * st.psnN * 0.5; if (st.bld > 0) d += (st.bldD || 0) * 0.5 * (pmv ? D.STATUS.bld.mv : 1); if (st.brn > 0) d += (st.brnD || 0) * 0.5; if (d > 0) { this.hurtU(null, u, d); if (u.dead) return true; } }
      for (const k of ['psn', 'bld', 'brn', 'stn', 'fear', 'root']) if (st[k] > 0) st[k] -= dt;
      if (st.stn > 0) return true; if (st.fear > 0) { u.x = Math.max(8, u.x - SPD * D.UNIT_MOVE * dt); u.mv = 1; return true; } return false; }
    bJit() { return D.BOSS_JIT && this.crnd ? 1 + (this.crnd() * 2 - 1) * D.BOSS_JIT : 1; }   /* 2026-12-25 오너 승인: 보스 기술을 다시 쓰는 시간 ±20% */
    bossPick(m, L, live) {   /* 2026-12-25 쓸 기술 고르기: 준비된 것이 여럿이면 무작위 · 같은 기술을 이어 쓰지 않음(다른 기술이 열려 있으면 그것을 먼저 쓰고, 남은 시간을 서로 바꿔 전체 횟수는 그대로) */
      const can = i => { const S = L[i]; return S.at <= m.bph && !((S.shape === 'cone' || S.shape === 'near') && !live.some(u => this.dist(u, m) <= S.r + 20)); };
      const rd = L.map((s, i) => i).filter(i => m.bT[i] <= 0 && can(i)); if (!rd.length) return -1; if (!D.BOSS_JIT) return rd[0];
      const ot = rd.filter(i => i !== m.bLast); if (ot.length) return ot[Math.min(ot.length - 1, (this.crnd() * ot.length) | 0)];
      const nx = L.map((s, i) => i).filter(i => i !== m.bLast && L[i].cd < 99 && can(i)).sort((a, b) => m.bT[a] - m.bT[b])[0]; if (nx == null) return rd[0]; m.bSwap = m.bT[nx]; return nx; }
    bossV2(m, dt, al) {   /* v7.07 보스 v2: 체력 단계(70 · 40%)마다 기술이 열림(M-46) · 기술마다 예고 장판(M-45) → 발동. 예고 · 단계 멈춤 중엔 걷기 · 공격 안 함 — true = 이 틱 끝 */
      const L = m.bv; if (m.redT > 0) m.redT -= dt; if (m.rfT > 0) m.rfT -= dt;
      if (m.cast > 0) { m.cast -= dt; return true; }
      const ph = m.hp / m.mhp <= 0.4 ? 2 : m.hp / m.mhp <= 0.7 ? 1 : 0; if (ph > m.bph) { m.bph = ph; m.cast = D.BPH_CAST; for (let i = 0; i < L.length; i++) if (L[i].at === ph) m.bT[i] = Math.min(m.bT[i], D.BPH_CAST + 0.2); this.emit({ t: 'bphase', m: m.id, i: ph, v2: 1, sk: L.filter(s => s.at === ph).map(s => s.n) }); return true; }
      if (m.tele) { m.tele.t -= dt; if (m.tele.t <= 0) { const T = m.tele; m.tele = null; this.bossFire(m, T, al); } return true; }
      if (m.ru) { const R = m.ru, px = m.x; m.x = Math.max(R.x1, m.x - D.RUSH_V * dt); m.mv = 1; const got = al.filter(u => !u.dead && !R.hit.has(u.id) && u.x <= px + 14 && u.x >= m.x - 20 && Math.abs(u.y - m.y) <= R.s.w);   /* 2026-12-24 h 돌진 = 한 번에 옮기지 않고 실제로 달리며, 지나가는 순간 그 유닛을 때림 */
        for (const u of got) { R.hit.add(u.id); u.kbT = D.KB.slide; u.kbV = D.KB.dist / D.KB.slide; u.kbS = D.KB.stag; this.hurtU(m, u, m.atk * (R.s.mul || 1), 1); if (R.s.st && !u.dead) this.stU(u, R.s.st[0], R.s.st[1], m); } if (got.length) this.emit({ t: 'bhit', m: m.id, us: got.map(u => u.id) }); if (m.x <= R.x1) m.ru = null; return true; }
      if (m.x > D.BOSS_IN) return false; for (let i = 0; i < L.length; i++) if (L[i].at <= m.bph) m.bT[i] -= dt;
      if (!al.some(u => !u.dead)) return false; const live = al.filter(u => !u.dead);
      { const i = this.bossPick(m, L, live); if (i < 0) return false; const S = L[i]; if (m.bSwap != null) { m.bT[m.bLast] = m.bSwap; m.bSwap = null; }
        m.bT[i] = S.cd * this.bJit(); m.bLast = i; const tg = S.tgt === 'back' ? live.slice().sort((a, b) => b.rng - a.rng || a.x - b.x)[0] : live.slice().sort((a, b) => this.dist(a, m) - this.dist(b, m))[0];
        const pts = S.shape === 'circle' ? (S.tgt === 'back' ? live.slice().sort((a, b) => b.rng - a.rng || a.x - b.x) : S.tgt === 'front' ? live.slice().sort((a, b) => a.x - b.x) : live.slice().sort(() => this.rnd() - 0.5)).slice(0, S.n3 || 1).map(u => ({ x: u.x, y: u.y })) : null;
        m.tele = { s: S, t: S.tele, x: tg.x, y: tg.y, pts }; this.emit({ t: 'btele', m: m.id, i, n: S.n, shape: S.shape, x: tg.x, y: tg.y, r: S.r || 0, d: S.tele }); return true; } }
    bossFire(m, T, al) { const S = T.s, live = al.filter(u => !u.dead); let hit = [];
      if (S.shape === 'cone') { const ax = T.x - m.x, ay = (T.y - m.y) * D.LAT, a0 = Math.atan2(ay, ax); hit = live.filter(u => { const dx = u.x - m.x, dy = (u.y - m.y) * D.LAT, d = Math.hypot(dx, dy); if (d > S.r + 14) return false; let da = Math.abs(Math.atan2(dy, dx) - a0); if (da > Math.PI) da = 2 * Math.PI - da; return d < 24 || da <= S.ang * Math.PI / 180; }); }
      else if (S.shape === 'near') hit = live.filter(u => this.dist(u, m) <= S.r + 14);
      else if (S.shape === 'circle') hit = live.filter(u => T.pts.some(p => this.dist(u, p) <= S.r + 10));   /* v7.07 예고 원 자리(예고 순간 대상 발밑 — 그사이 비키면 안 맞음) */
      else if (S.shape === 'line') hit = live.filter(u => Math.abs(u.y - T.y) <= S.w);
      else if (S.shape === 'rush') m.ru = { s: S, x1: Math.max(20, m.x - S.dist), hit: new Set() };
      else if (S.shape === 'summon' && !S.guard && !S.share) this.summonGrunts(m, S.n2, S.k);   /* 2026-12-24 h 부른 몬스터도 뒤 동굴에서 걸어 나옴(오너 B-115: 아군 속에 생기면 바로 쓰러져 안 보임) */
      else if (S.shape === 'summon') { const G0 = D.MON[S.k]; for (let i = 0; i < S.n2; i++) { const o = this.mkMon(S.k, Math.max(1, Math.round(G0.hp * this.curMul)), G0.atk * this.curAtk, m.x + 10, Math.max(-1, Math.min(1, m.y + (i - 1) * 0.35))); o.stun = 0.35; o.summ = m.id; if (S.guard) { o.gd = m; m.gdV = S.guard; o.x = m.x - 30; } if (S.share) { o.shrM = m; o.atk = m.atk * 0.5; } this.mons.push(o); } }
      else if (S.shape === 'revive') { const ds = this.mons.filter(o => o.dead && !o.esc && !o.boss && !o.rev && o.k !== 'mini').slice(-S.n2); for (const o of ds) { o.rev = 1; const r = this.mkMon(o.k, Math.max(1, Math.round(o.mhp * 0.5)), o.atk, o.x, o.y, 1); r.rev = 1; r.splitN = 0; r.stun = 0.5; this.mons.push(r); this.emit({ t: 'brev', m: r.id }); } }
      else if (S.shape === 'buff') { if (S.asX) m.as *= S.asX; if (S.spdX) m.spf = (m.spf || 1) * S.spdX; if (S.redX) { m.redX = S.redX; m.redT = S.t; } if (S.refl) { m.rfV = S.refl; m.rfT = S.t; m.rfMax = S.rngMax || 9999; m.rfMin = S.rngMin || 0; } }
      for (const u of hit) { this.hurtU(m, u, m.atk * (S.mul || 1), 1); if (S.st && !u.dead) this.stU(u, S.st[0], S.st[1], m); }
      this.emit({ t: 'bcast', m: m.id, i: m.bv.indexOf(S), n: S.n, shape: S.shape, x: T.x, y: T.y, pts: T.pts, hit: hit.map(u => u.id) }); }
    summonGrunts(m, n, kd) { const k0 = kd || 'grunt', G0 = D.MON[k0]; for (let i = 0; i < n; i++) { const q = { at: this.t + D.GRUNT_OUT + i * D.GRUNT_GAP, k: k0, hp: Math.round(G0.hp * this.curMul), atk: G0.atk * this.curAtk, y: Math.max(-1, Math.min(1, (i % 2 ? 0.55 : -0.55) + (this.rnd() - 0.5) * 0.2)), summ: m.id }; let j = 0; while (j < this.queue.length && this.queue[j].at <= q.at) j++; this.queue.splice(j, 0, q); } if (!m.bv) this.emit({ t: 'bskill', m: m.id, k: 'summon', n }); }   /* v6.57 B-115 재지적(오너 2026-12-11): 졸개는 뒤 동굴(D.FIELD)에서 D.GRUNT_OUT초 뒤 D.GRUNT_GAP 간격으로 걸어 나와 아군을 공격 — 전엔 보스 앞 34(v6.41)에 생겨 아군 무리 속에서 바로 쓰러져 '안 나옴'으로 보였음. 대기열(queue)에 끼워 넣어 보통 몬스터와 같은 등장 길을 탄다 */
    castSkill(u, live) {
      const S = D.skillOf(u.fam, u.g, u.br), k = u.star >= 3 ? 1.5 : 1, al = live.filter(m => !m.dead), near = al.slice().sort((a, b) => this.dist(u, a) - this.dist(u, b)); u.sk = S.cd; this.emit({ t: 'skill', u: u.id, name: S.name });
      const cm = this.critU(), cr = this.crOn;   /* 스킬 한 번에 치명 한 번 */
      const hit = (m, mul, tag) => {   /* 계열 덧효과: 불 = 화상 · 서리 = 느려짐 · 폭풍 = 피해 더 받음 · 기계 = 피해 +20% */
        if (!m || m.dead) return; this.hurtM(u, m, u.atk * mul * cm * k * (u.fam === 'mech' ? 1.2 : u.fam === 'sword' ? 1.3 : 1), tag || 'aoe', cr); if (m.dead) return;
        if (u.fam === 'fire') { m.burn = 3; m.burnD = Math.max(m.burnD || 0, u.atk * 0.4); m.burnU = u.id; } else if (u.fam === 'frost') { m.slow = 2; m.slowV = Math.max(m.slowV || 0, 30); } else if (u.fam === 'storm') { m.vuln = 3; m.vulnV = Math.max(m.vulnV || 0, 15); } };
      if (S.kind === 'guard') { u.guardT = 3 * k; hit(near[0], 1); }
      else if (S.kind === 'smash') { hit(near[0], 3, 'bolt'); if (near[0]) this.emit({ t: 'strike', m: near[0].id }); }
      else if (S.kind === 'rally') { u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.2 * k); this.emit({ t: 'heal', u: u.id }); hit(near[0], 1.8); }
      else if (S.kind === 'exec') { const m = al.slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; hit(m, 3.5, 'bolt'); if (m) this.emit({ t: 'strike', m: m.id }); }
      else if (S.kind === 'rapid') u.rapidT = 4 * k;
      else if (S.kind === 'snipe') { const m = al.slice().sort((a, b) => b.hp - a.hp)[0]; hit(m, 4, 'bolt'); if (m) this.emit({ t: 'strike', m: m.id }); }
      else if (S.kind === 'blast') { for (const m of al) if (this.dist(u, m) <= 110) hit(m, 2.2); this.emit({ t: 'boom', x: u.x, y: u.y }); }
      else if (S.kind === 'cheer') { for (const o of this.alive()) { o.hp = Math.min(o.mhp, o.hp + o.mhp * 0.12 * k); this.emit({ t: 'heal', u: o.id }); } }
      if (u.fam === 'knight') u.guardT = Math.max(u.guardT, 1.5 * k);
    }
    hurtU(m, u, dmg, roll) {   // 몬스터 → 아군(roll = 직접 때린 것: 치명타를 굴림 · 되맞기 · 지속 피해는 안 굴림)
      let cr = 0; if (roll && m) { dmg *= this.critM(m); cr = this.crOn; }
      let d = dmg * (1 - this.weak / 100); if (this.t < 5) d *= 1 - Math.min(0.6, 0.3 * this.iv('aegis')); if (u.guardT > 0) d *= 0.5; if (u.traits.includes('철벽')) d *= 0.8; const h = this.tv(u, '굳히기'); if (h) d *= 1 - h / 100;
      if (this.alive().some(o => o !== u && o.x > u.x + 10 && o.traits.includes('수호'))) d *= 0.85;
      const front = Math.max(...this.alive().map(o => o.x)); if (u.x === front && this.item('flag')) { d *= 1 - 0.15 * this.iv('flag'); if (this.ipOnce && !this.ipOnce.flag) { this.ipOnce.flag = 1; this.emit({ t: 'iproc', k: 'flag', u: u.id }); } }   /* v6.53 M-13 깃발: 맨 앞 아군이 처음 맞을 때 한 번 */
      d = Math.max(1, Math.round(d)); if (u.shd > 0) { const ab = Math.min(u.shd, d); u.shd -= ab; d -= ab; if (u.shd <= 0) this.emit({ t: 'iproc', k: 'buckler', u: u.id, brk: 1 }); if (d <= 0) return; }   /* v6.53 나무 방패 보호막이 먼저 받음 */
      u.hp -= d; this.emit({ t: 'udmg', u: u.id, v: d, cr, m: m ? m.id : 0 });
      if (this.bandN > 0 && u.hp > 0 && u.hp < u.mhp * 0.3) { this.bandN--; u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.2); this.emit({ t: 'iproc', k: 'bandage', u: u.id }); }   /* v6.53 붕대: 전투마다 개수만큼 */
      { const ab = m && D.STAGES[this.stage].abil; if (ab) { if (ab.k === 'chill') u.chillT = 2; else if (ab.k === 'ember' && !D.MON_V2) u.emberT = 3; } }   /* 스테이지 몬스터 능력 */
      if (D.MON_V2 && m && u.hp > 0) { const SS = (D.MON_V2_ST[this.stage % 3] || {})[m.k]; if (SS && (SS[2] == null || this.rnd() < SS[2])) this.stU(u, SS[0], SS[1], m); }   /* v7.06 몬스터 v2: 맞은 아군에게 상태 이상(황야 불씨는 화상으로 합침) */
      let ref = (u.traits.includes('가시') ? 0.3 : 0) + this.tv(u, '가시갑옷') / 100; if (ref && m && !m.dead) this.hurtM(null, m, u.atk * ref, 'thorn');
      if (u.hp <= 0) {
        if (u.traits.includes('불사') && !u.usedUndying) { u.usedUndying = true; u.hp = 1; return; }
        const ph = this.tv(u, '불사조'); if (ph && !u.usedPhoenix) { u.usedPhoenix = true; u.hp = u.mhp * ph / 100; this.emit({ t: 'revive', u: u.id }); return; }
        u.dead = true; u.hp = 0; this.deaths++; this.emit({ t: 'udie', u: u.id });
        const bx = (u.traits.includes('폭발') ? 3 : 0) + this.tv(u, '자폭'); if (bx) { for (const o of this.mons.filter(o => !o.dead && this.dist(o, u) <= 130)) this.hurtM(null, o, u.atk * bx * (1 + 0.3 * this.iv('powder')), 'aoe'); this.emit({ t: 'boom', x: u.x }); }
      }
    }
    tick() {
      if (this.phase !== 'battle') return; const dt = DT, SM = D.speedMul(this.wave), SPD = D.MOVE * SM; this.t += dt; this.stopT -= dt;
      while (this.queue.length && this.queue[0].at <= this.t) { const q = this.queue.shift(), M = D.MON[q.k];
        const m = this.mkMon(q.k, q.hp, q.atk, D.FIELD, q.y);   /* v7.06 B-203 ②: 몬스터 만들기를 mkMon으로(분열 꼬마 · 되살림도 같은 길) */ if (q.lead) { m.mid = true; m.lead = 1; m.art = D.judgeArt(this.stage) || m.art; } if (q.summ) { m.summ = q.summ; m.stun = 0.35; }   /* 보스 졸개: 동굴에서 솟는 0.35초 동안 서 있다 출발(M-28) */
        if (this.frzT > 0) { m.stun = Math.max(m.stun || 0, this.frzT); m.frz = 1; } this.mons.push(m); this.emit({ t: 'spawn', m: m.id }); }
      /* v7.89 오너 2026-12-26 '나오자마자 멈춰 효용이 없다': 덫 = 그 웨이브의 적이 모두 나와 모습을 드러낸 순간, 살아 있는 전원(심판 · 보스 포함)이 D.TRAP_T초 멈춤 · 전투마다 한 번 · 덫이 여럿이면 하나마다 +D.TRAP_ADD초.
         '모습을 드러낸' = 땅에서 솟는 심판 · 보스가 관문 뒤에 숨어 있는 구간(D.TRAP_IN)을 지났거나 이미 맞은 뒤. 끝까지 안 나오면 D.TRAP_MAXW초 뒤에라도 발동 */
      if (this.item('medkit') && (this.medT = (this.medT || 0) + dt) >= 4) { const L = this.alive().filter(u => u.hp < u.mhp * 0.97).map(u => u.id).slice(0, 8); if (L.length) { this.medT = 0; this.emit({ t: 'iproc', k: 'medkit', us: L }); } }   /* 구급상자: 4초마다 다친 아군에게 초록 숨결 */
      if (this.trapN > 0 && !this.queue.length) { const L = this.mons.filter(m => !m.dead); this.trapW += dt; if (L.length && (this.trapW >= D.TRAP_MAXW || L.every(m => m.hp < m.mhp || m.x <= D.TRAP_IN[m.boss ? 2 : m.mid ? 1 : 0]))) { const T = D.TRAP_T + D.TRAP_ADD * (this.item('trap') - 1); this.trapN = 0; this.frzT = this.frzD = T; for (const m of L) { m.stun = Math.max(m.stun || 0, T + dt /* 이 틱에서 바로 한 번 깎임 → 풀림이 정확히 같은 틱 */); m.frz = 1; } this.emit({ t: 'iproc', k: 'trap', quiet: 1 }); this.emit({ t: 'freeze', d: T, n: L.length }); } }
      else if (this.frzT > 0) { this.frzT -= dt; if (this.frzT <= 0) { this.frzT = 0; for (const m of this.mons) { m.frz = 0; } this.emit({ t: 'thaw' }); } else for (const m of this.mons) if (m.frz && !m.dead && m.stun < this.frzT + dt) m.stun = this.frzT + dt;   /* 유닛의 짧은 기절이 덮어써도 끝까지 멈춤 */ }
      const al = this.alive(), live = this.mons.filter(m => !m.dead);
      // 아군: 가장 가까운 적에게 다가가 사거리 안이면 공격(저격 = 사거리 안에서 가장 먼 적)
      for (const u of al) {
        if (u.dead) continue; const pmv = u.mv; u.mv = 0;
        if (u.st && this.stTick(u, dt, pmv, SPD)) continue;   /* v7.06 상태 이상: 기절 · 공포면 이 틱은 끝 */
        if (u.kbT > 0) { u.x = Math.max(8, u.x - u.kbV * dt); u.kbT -= dt; continue; } if (u.kbS > 0) { u.kbS -= dt; continue; }   /* v6.61 B-134 넉백: 미끄러지는 동안 · 경직 동안 아무것도 못 함 */
        if (u.traits.includes('재생')) u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.02 * dt); if (this.item('medkit')) u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.01 * this.iv('medkit') * dt);
        if (u.traits.includes('치유')) { u.healT -= dt; if (u.healT <= 0) { u.healT = 4; const o = al.filter(o => !o.dead && o.hp < o.mhp).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]; if (o) { o.hp = Math.min(o.mhp, o.hp + u.atk * 1.5); this.emit({ t: 'heal', u: o.id }); } } }
        const bz = this.tv(u, '눈보라'); if (bz) { u.blizT -= dt; if (u.blizT <= 0) { u.blizT = 8; for (const o of this.mons) if (!o.dead) { this.hurtM(u, o, u.atk * bz / 100, 'aoe'); o.slow = 2; o.slowV = Math.max(o.slowV || 0, 30); } this.emit({ t: 'bliz' }); } }
        if (u.guardT > 0) u.guardT -= dt; if (u.rapidT > 0) u.rapidT -= dt; u.sk -= dt; if (u.chillT > 0) u.chillT -= dt; if (u.emberT > 0) { u.emberT -= dt; u.hp = Math.max(1, u.hp - u.mhp * 0.02 * dt); }
        if (u.sk <= 0 && live.some(m => !m.dead && this.dist(u, m) <= Math.max(u.rng, 90))) this.castSkill(u, live);
        u.cd -= dt; let tg = null, bd = 1e9, far = null, fd = -1;
        if (D.TGT_FRONT) {   /* 오너 2026-12-15: 몬스터 중 가장 앞(성문 쪽 = x가 가장 작은) 적부터 때림 · 유닛을 지나 뒤로 넘어간 적은 앞에 칠 적이 없을 때(D.TGT_BEHIND, 아래) */
          let fx = 1e9, inF = null, inFx = 1e9; for (const m of live) { if (m.dead || m.x < u.x - D.TGT_BACK) continue; const d = this.dist(u, m); if (m.x < fx) { fx = m.x; tg = m; bd = d; } if (d <= u.rng) { if (m.x < inFx) { inFx = m.x; inF = m; } if (d > fd) { fd = d; far = m; } } }
          if (inF) { tg = inF; bd = this.dist(u, inF); }
          else if (D.TGT_BEHIND) { let nb = 1e9, nm = null, cb = 1e9, cm = null; for (const m of live) { if (m.dead || m.x >= u.x - D.TGT_BACK) continue; const d = this.dist(u, m); if (d <= u.rng) { if (d < nb) { nb = d; nm = m; } } else if (m.role !== 'rush' && d < cb) { cb = d; cm = m; } }
            if (nm) { tg = nm; bd = nb; } else if (!tg && cm) { tg = cm; bd = cb; } }   /* 2026-12-26 아이템 48 오너: '뒤로 돌진한 적(보스 돌진 포함)은 유닛이 돌아서 때린다'. 앞쪽 사거리 안에 칠 적이 없으면 뒤쪽 사거리 안의 적을 치고, 앞에 적이 하나도 없으면 뒤의 적에게 돌아가 붙음(성문으로 달리는 돌진 몬스터는 따라가지 않고 지나갈 때만 침 → 놓치면 성문에서 목숨 -1) */
        } else for (const m of live) { if (m.dead) continue; const d = this.dist(u, m); if (d < bd) { bd = d; tg = m; } if (d <= u.rng && d > fd) { fd = d; far = m; } }
        if (!tg) continue; if (u.traits.includes('저격') && far) { tg = far; bd = fd; }
        u.tx = tg.x; u.ty = tg.y;
        if (bd <= u.rng) { if (u.cd <= 0) { u.cd = 30 / (this.uAs(u) * D.ATK_SPD); this.unitAttack(u, tg); } }
        else if (!u.tw && !(u.st && u.st.root > 0) && this.t >= D.UNIT_WAIT / SM && (this.engaged || ((this.engaged = bd <= D.ENGAGE || this.t >= D.ENGAGE_T) && (this.engT = this.t))) && this.t >= this.engT + D.REACT) {   /* 2026-12-09 오너: 알아챈 뒤 REACT(0.5초) 있다가 출발 → 몬스터가 더 들어와서 맞붙음 */   /* 한 명이라도 적이 가까워지면 모두 함께 출발(따로 나가면 앞 유닛만 맞는다) */ const k = Math.min(1, SPD * D.UNIT_MOVE * (1 + 0.25 * this.iv('boots')) * dt / bd); u.x += (tg.x - u.x) * k; u.y += (tg.y - u.y) * k; u.mv = 1; }   /* v6.17: 전진 한계선 없음(사격형 몬스터에게도 끝까지 다가간다). 대신 적이 ENGAGE 거리 안에 들어와야 출발 → 싸움이 가운데 근처에서 붙는다 */
      }
      // 몬스터: 가장 가까운 아군에게(도발 우선) · 아군이 없으면 성문으로
      const al2 = this.alive();
      for (const m of this.mons) {
        if (m.dead) continue; m.mv = 0;
        if (m.burn > 0) { m.burn -= dt; m.bt = (m.bt || 0) + dt; if (m.bt >= 0.5) { m.bt = 0; this.hurtM(this.unit(m.burnU) || null, m, m.burnD * 0.5, 'burn'); if (m.dead) continue; } }
        if (m.vuln > 0) m.vuln -= dt; if (m.slow > 0) { m.slow -= dt; if (m.slow <= 0) m.slowV = 0; } if (m.drumT > 0) m.drumT -= dt;
        if (m.stun > 0) { m.stun -= dt; continue; }
        if (m.shK) { m.shT -= dt; if (m.shT <= 0) this.shamanCast(m); }
        if (m.role === 'rush') { const sl0 = m.slow > 0 ? 1 - m.slowV / 100 : 1; m.x -= SPD * D.MON_MOVE * (D.MON[m.k].spdX || 1) * sl0 * dt; m.mv = 1; m.tx = 0; m.ty = m.y;   /* 돌진(07 설계): 유닛 무시 · 공격 없음 · 성문에 닿으면 목숨 -1(심판 · 보스여도 판을 끝내지 않음) */
          if (m.x <= 0) { m.dead = true; m.esc = true; this.escaped++; let loss = 1; if (this.has('shield') && !this.shieldUsed && this.wave <= 4) { this.shieldUsed = true; loss = 0; this.emit({ t: 'shield' }); } this.lives -= loss; this.emit({ t: 'esc', m: m.id, loss, end: false, n: this.escaped, rush: 1 }); } continue; }
        if (m.role === 'laser') { const sl0 = m.slow > 0 ? 1 - m.slowV / 100 : 1, back = al2.filter(u => !u.dead && u.rng >= 100), pool = back.length ? back : al2.filter(u => !u.dead);   /* 궁수(07 설계): 후열 우선(사거리 100 넘는 유닛 중 가장 뒤) · 도발 무시 */
          let tg = null; for (const u of pool) if (!tg || u.x < tg.x) tg = u;
          if (!tg) { m.x -= SPD * D.MON_MOVE * (m.spf || 1) * sl0 * dt; m.mv = 1; m.tx = 0; m.ty = m.y; if (m.x <= 0) { m.dead = true; m.esc = true; this.escaped++; const KW = this.kind(this.wave), end = !!(KW.judge || KW.boss); const loss = end ? 99 : 1; this.lives -= loss; this.emit({ t: 'esc', m: m.id, loss, end, n: this.escaped }); } continue; }
          const d = this.dist(tg, m); m.tx = tg.x; m.ty = tg.y;
          if (m.aimT > 0) { m.aimT -= dt; if (m.aimT <= 0) { const t2 = this.unit(m.aimU); if (t2 && !t2.dead) { this.emit({ t: 'matk', m: m.id, u: t2.id, laser: 1 }); this.hurtU(m, t2, m.atk, 1); } } continue; }   /* 조준 중에는 움직이지 않음(예고) */
          if (d <= m.rng) { m.cd -= dt * sl0; if (m.cd <= 0) { m.cd = 30 / (m.as * D.ATK_SPD); m.aimT = (D.MON[m.k].aim || 0.6)   /* v7.67: the aim telegraph is NOT shortened by ATK_SPD (reading time for the player) */; m.aimU = tg.id; this.emit({ t: 'laim', m: m.id, u: tg.id, d: m.aimT }); } }
          else { const k = Math.min(1, SPD * D.MON_MOVE * (m.spf || 1) * sl0 * dt / d); m.x += (tg.x - m.x) * k; m.y += (tg.y - m.y) * k; m.mv = 1; }
          continue; }
        if (m.bv) { if (this.bossV2(m, dt, al2)) continue; } else   /* v7.07 B-203 ② 보스 v2 기술(켰을 때 · 그 보스 표가 있을 때 — 옛 단계 소환 · 소환 · 내려치기 대신) */
        { const PH = D.MON[m.k].ph; if (PH) {   /* v6.34 보스 체력 단계(B-102 · 흐름서 M-25): 문턱을 넘으면 D.BPH_CAST초 멈춰 울부짖고(예고) → 졸개 2마리 */
            if (m.cast > 0) { m.cast -= dt; if (m.cast <= 0) { const N = D.MON[m.k].phN; this.summonGrunts(m, N ? N[Math.max(0, (m.phI || 1) - 1)] || 2 : 2); } continue; }   /* v7.48 B-229 단계마다 졸개 수(phN) */
            m.phI = m.phI || 0; if (m.phI < PH.length && m.hp / m.mhp <= PH[m.phI]) { m.phI++; m.cast = D.BPH_CAST; this.emit({ t: 'bphase', m: m.id, i: m.phI }); continue; } } }
        if (!m.bv) { const sk = D.MON[m.k].sk; if (sk) { m.skT -= dt;   /* 보스 기술 */
            if (sk === 'slam' && !m.rage && m.hp < m.mhp / 2) { m.rage = true; m.as *= 1.4; this.emit({ t: 'bskill', m: m.id, k: 'rage' }); }
            if (m.skT <= 0 && al2.some(u => !u.dead)) { m.skT = sk === 'summon' ? 8 : 7;
              if (sk === 'summon') this.summonGrunts(m, 2);
              else { this.emit({ t: 'bskill', m: m.id, k: 'slam' }); for (const u of al2) if (!u.dead && this.dist(u, m) <= 170) this.hurtU(m, u, m.atk * 0.6, 1); } } } }
        const sl = m.slow > 0 ? 1 - m.slowV / 100 : 1; let tg = null, bd = 1e9;
        for (const u of al2) { if (u.dead) continue; let d = this.dist(u, m); if (u.tw) d += D.PL.back;   /* 나무탑 위 유닛은 나중에 노림(js/place5.js) */ if (u.traits.includes('도발') && d < 220) d -= 150; if (d < bd) { bd = d; tg = u; } }
        if (tg && this.places && this.places.length) tg = this.plDoll(m, tg);   /* 허수아비가 가까우면 그쪽부터 */
        if (tg) { const d = this.dist(tg, m); m.tx = tg.x; m.ty = tg.y;
          if (d <= m.rng && D.MON[m.k].kb) {   /* v6.61 B-134 넉백(흐름서 M-29): 맞붙고 KB.first초 → 예고 KB.wind초(공격 멈춤) → 밀치기 */
            if (m.kbW > 0) { m.kbW -= dt; if (m.kbW <= 0) this.knock(m, tg); continue; }
            m.kbR = (m.kbR == null ? D.KB.first : m.kbR) - dt; if (m.kbR <= 0 && this.t >= this.kbCD) { m.kbR = D.KB.cd; this.kbCD = this.t + D.KB.cd; m.kbW = D.KB.wind; this.emit({ t: 'kbw', m: m.id }); continue; } }
          if (d <= m.rng) { m.cd -= dt * sl * (m.drumT > 0 ? 1.3 : 1); if (m.cd <= 0) { m.cd = 30 / (m.as * D.ATK_SPD); this.emit({ t: 'matk', m: m.id, u: tg.id }); m.hn = (m.hn || 0) + 1; this.hurtU(m, tg, m.atk * (m.third && m.hn % 3 === 0 ? m.third : 1), 1); } }
          else { const k = Math.min(1, SPD * D.MON_MOVE * (m.spf || 1) * (m.boss ? 0.6 : 1) * (m.drumT > 0 ? 1.2 : 1) * sl * dt / d); m.x += (tg.x - m.x) * k; m.y += (tg.y - m.y) * k; if (m.boss) m.y = Math.max(-D.BOSS_Y, Math.min(D.BOSS_Y, m.y)); m.mv = 1; } }   /* v6.59 B-133 보스는 길 가운데 띠(±BOSS_Y) 안에서만 — 위쪽 끝으로 올라가 UI에 가려지지 않게 */
        else { m.x -= SPD * D.MON_MOVE * (m.spf || 1) * sl * dt; m.mv = 1; m.tx = 0; m.ty = m.y;
          if (m.x <= 0) { m.dead = true; m.esc = true; this.escaped++; const KW = this.kind(this.wave), end = !!(KW.judge || KW.boss); let loss = end ? 99 : 1;   /* v6.36 오너 2026-12-09(B-108) 슬롯바운드대로: 일반 웨이브는 빠져나간 적 하나마다 목숨 -1 · 심판 · 보스는 하나라도 놓치면 그 판이 끝남 */ if (!end && loss && this.has('shield') && !this.shieldUsed && this.wave <= 4) { this.shieldUsed = true; loss = 0; this.emit({ t: 'shield' }); }   /* 트리 '초보 방패' */ this.lives -= loss; this.emit({ t: 'esc', m: m.id, loss, end, n: this.escaped }); } }
      }
      // 겹치지 않게 살짝 밀어내기(같은 편끼리)
      for (const arr of [al2, live]) for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) { const a = arr[i], b = arr[j]; if (a.dead || b.dead) continue; const dx = (a.x - b.x) / D.SEP[0], dy = (a.y - b.y) * D.LAT / D.SEP[1], d = Math.hypot(dx, dy); if (d < 1 && d > 0.0004) { const p = (1 - d) / 2 * 0.3 / d, px = dx * p * D.SEP[0], py = dy * p * D.SEP[1] / D.LAT; a.x += px; b.x -= px; a.y = Math.max(-1.1, Math.min(1.1, a.y + py)); b.y = Math.max(-1.1, Math.min(1.1, b.y - py)); if (a.boss) a.y = Math.max(-D.BOSS_Y, Math.min(D.BOSS_Y, a.y)); if (b.boss) b.y = Math.max(-D.BOSS_Y, Math.min(D.BOSS_Y, b.y)); } }
      if (this.lives <= 0) { this.lives = 0; this.phase = 'over'; this.finish(false); return; }
      if (!this.queue.length && this.mons.every(m => m.dead)) this.winWave();
      if (this.t > 180) { const KW = this.kind(this.wave), end = !!(KW.judge || KW.boss); let left = 0; for (const m of this.mons) if (!m.dead) { m.dead = true; left++; } if (left) { if (end) this.lives = 0; else this.lives -= left; this.escaped += left;   /* v6.36 B-108: 시간 초과로 남은 적도 하나마다 목숨 -1 */ if (this.lives <= 0) { this.lives = 0; this.phase = 'over'; this.finish(false); return; } this.winWave(); } }
    }
    knock(m, tg) {   /* v6.61 B-134: 맞은 유닛 둘레 KB.r 안 아군 중 몬스터에 가까운 KB.n명을 성문 쪽으로 */
      const us = this.alive().filter(u => !u.dead && (u === tg || this.dist(u, tg) <= D.KB.r)).sort((a, b) => this.dist(a, m) - this.dist(b, m)).slice(0, D.KB.n);
      for (const u of us) { u.kbT = D.KB.slide; u.kbV = D.KB.dist / D.KB.slide; u.kbS = D.KB.stag; } this.kbN++;
      this.hurtU(m, tg, m.atk, 1); this.emit({ t: 'kb', m: m.id, us: us.map(u => u.id) }); }
    winWave() {
      const w = this.wave; let g = (D.DICE && D.diceWaveGold ? D.diceWaveGold(w) : D.WAVE_GOLD(w) + (D.DICE ? D.DICE_GOLD_W || 0 : 0)) + 5 * this.item('piggy') + (this.has('win') ? 1 : 0) + (this.has('win2') ? 1 : 0), it = 0; const fail = this.escaped > 0; if (fail) g = Math.round(g * D.FAIL_GOLD);   /* 몬스터를 하나라도 놓친 웨이브 = 실패 → 골드 절반 */
      if (this.has('int')) { it = Math.min((5 + (this.has('int2') ? 3 : 0)) * (this.core('rich') ? 2 : 1), Math.floor(this.gold * 0.1)); }
      const K = this.kind(w); this.gold += g + it; const EW = D.ESS_WAVE || { n: 2, j: 4, b: 4 }, e = K.boss ? EW.b : K.judge ? EW.j : EW.n; this.ess += e;   /* v6.87 B-180 */
      if (this.has('gate') && (K.judge || K.boss)) this.lives += 1;   /* 트리 '관문 회복' */
      const oR = D.waveOrig(K, this.stage, this.diff), o1 = Math.round(oR), fr = o1 > 0 && w > (this.reach || 0), o = fr ? Math.round(oR * (D.ORIG_FIRST || 2)) : o1; this.orig += o; if (fr) this.origFirst = (this.origFirst || 0) + (o - o1);   /* v6.64 B-146 ②: 처음 닿음 배수 D.ORIG_FIRST(1.5, 전 2) — first = 더 받은 몫 */   /* v6.49 B-127: 일반 웨이브 0 · 처음 닿은 심판 · 보스는 두 배(최초 도달) */
      const top = this.units.filter(u => u.dealt).sort((x, y) => y.dealt - x.dealt).slice(0, 3).map(u => ({ id: u.id, v: u.dealt })); for (const u of this.units) { u.dead = false; u.tot = (u.tot || 0) + (u.dealt || 0); u.dealt = 0; }
      if (this.item('piggy')) this.emit({ t: 'iproc', k: 'piggy', hud: 1 });
      this.reward = { gold: g, int: it, ess: e, orig: o, oR, first: fr ? o - o1 : 0, wave: w, deaths: this.deaths, escaped: this.escaped, top, fail };
      this.wave++; this.scrWave = 0; this.luck = null; this.luckUsed = false; this.gone = this.mons.filter(m => m.dead && !m.esc);   /* v7.67 owner 2026-12-23 (8): the monsters killed in the tick that ends the wave stay findable for the screen - before, the list was emptied first, so the LAST monster of every wave (usually the judge / boss wave's boss) vanished without its death effect */ this.mons = []; this.nudgeUsed = 0; this.wf = {};   /* v7.56 웨이브마다 한 번인 코어 표시 */
      if (this.wave > this.waves) { this.phase = 'win'; this.finish(true); return; }
      this.phase = 'prep'; if (this.wave % 2 === 1) this.rollShop();
      if (K.judge) this.fate = D.FATE.map(F => ({ base: this.stat.absorb, sb: this.stat[F.key] || 0, re: true, done: false }));
      this.emit({ t: 'wavewin' });
    }
    finish(win) { if (this.quit) this.phase = 'over'; this.result = { quit: this.quit ? 1 : 0, win, wave: this.wave, orig: this.orig, first: this.origFirst || 0, stage: this.stage, diff: this.diff };
      /* 2026-12-28 밤 결과 창(js/resui5.js): 판 전체에서 많이 때린 셋 · 졌을 때 보스가 얼마나 남았나 */
      { const V = this.units.map(u => ({ u, v: (u.tot || 0) + (u.dealt || 0) })).filter(q => q.v > 0).sort((a, b) => b.v - a.v); this.result.sum = V.reduce((s, q) => s + q.v, 0); this.result.top = V.slice(0, 3); if (!win && !this.quit) { const B = this.mons.find(m => (m.boss || m.mid) && m.hp > 0), al = this.mons.filter(m => (!m.dead || m.esc) && m.hp > 0); this.result.left = B ? { boss: 1, v: B.hp / B.mhp } : { n: al.length + this.queue.length }; } } this.emit({ t: 'end', win }); }
    save() { if (this.phase !== 'prep') return null; const o = {}; for (const k of ['stage', 'diff', 'dh', 'br5', 'lt5', 'waves', 'fate', 'fateUp', 'rs', 'gold', 'ess', 'lives', 'wave', 'phase', 'units', 'uid', 'cores', 'items', 'shieldUsed', 'scr', 'scrWave', 'freeNext', 'pending', 'orig', 'reach', 'origFirst', 'picky', 'shop', 'ticket', 'stat', 'dice', 'roll', 'nudgeUsed', 'diceMain', 'diceSub', 'dbackWave', 'ndie', 'np', 'dry', 'dryUp', 'wf', 'cdisc', 'halfNext', 'medals', 'grail', 'lastFam', 'rollN', 'tailRoll', 'banNext', 'ent', 'bk']) o[k] = this[k]; return JSON.stringify(o); }
    static load(str, meta) { const o = JSON.parse(str), g = new Game({ meta, seed: 1 }); Object.assign(g, o); { const cm = L => (L || []).map(k => D.CORE_OLD[k] || k).filter((k, i, a) => D.CORE[k] && a.indexOf(k) === i); g.cores = cm(g.cores); for (const p of g.pending || []) if (p.type === 'core') p.opts = cm(p.opts); if (g.mode && g.mode.lend) g.mode.lend = D.CORE_OLD[g.mode.lend] || g.mode.lend; }   /* 없앤 코어 셋 → 새 코어 */ D.fixItems(g); { const RN = D.RENAME; for (const u of (g.units || [])) { if (u.traces) for (const t of u.traces) t.k = RN[t.k] || t.k; if (u.traits) u.traits = u.traits.map(t => RN[t] || t); } } g.diff = g.diff || 0; if (o.dh == null) { g.dh = (D.DIFF_HP0 || [])[g.diff] || 1; g.br5 = 0; } if (o.lt5 == null) g.lt5 = 0;   /* v7.99 전 저장 = 그때 배수 그대로 */ g.waves = D.DIFF[g.diff].waves;   /* 옛 저장 = 쉬움 */ g.ev = []; g.mons = []; g.queue = []; if (g.ticket && g.ticket.picks == null && !D.DICE) g.newTicket(true);   /* 예전 저장(3번 고르기 전 규칙)은 새 판으로 */ if (D.DICE && !o.roll && g.scrWave > 0 && g.phase === 'prep') g.scrWave = 0;   /* v7.10 B-204 ④: 카드판에서 저장한 판을 주사위(새 화면)로 이어 하면 카드 뽑은 횟수가 굴림 횟수로 넘어와 '이번 웨이브 끝'으로 막힘(유닛 0명이면 전투도 못 함) → 이번 웨이브 굴림을 처음부터 */
      if (D.DICE) { g.ticket = null; if (!g.dice) g.newDice(); if (D.DICE_V4 && !g.ndie) { g.ndie = { faces: D.FAMS6.slice(), front: 0, rot: 0 }; g.np = g.np || 0; } }   /* v7.55 옛 저장 = 넛지 주사위 새로 */ else { g.dice = null; g.roll = null; if (!g.ticket) g.newTicket(true); }   /* v7.01 B-197 ② 카드판 저장을 주사위 판에서 불러오면 주사위로 옮겨 이어 감(카드판은 버림) · 반대도 */
      g.ev = []; return g; }
    runBattle() { let n = 0; while (this.phase === 'battle' && n++ < 30 * 200) this.tick(); }
  }
  root.Game5 = Game; root.DT5 = DT;
  if (typeof require !== 'undefined' && typeof window === 'undefined') { require('./tree5.js'); require('./place5.js'); require('./terr5.js'); require('./drop5.js'); require('./relic5.js'); }   /* 2026-12-25 성장 트리 2판(js/tree5.js) — 화면에선 index.html이 부름 */
})(typeof window !== 'undefined' ? window : globalThis);
