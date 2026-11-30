// 마블 디펜스 3 — 동작 타이밍 · 새 몬스터 6종 규칙 층(2026-11-30, PixelLab 새 그림 연결)
//   ① 공격 = '시작'과 '타격'을 나눔: 공격을 시작하면(atk 사건 → 화면이 공격 동작 재생) 동작의 타격 장(hit_frame · release_frame)이 오는 때에
//      데미지(근접) · 탄 발사(원거리)가 들어간다. 규칙 숫자(피해 · 공속 · 사거리)는 그대로 — 언제 들어가는지만 바뀜
//      공속이 빨라지면 동작도 빨라지되 최대 1.6배, 그보다 빠르면 마무리(recover) 구간을 잘라 맞춤(화면 몫)
//   ② 근접(기사 = light 계열): 탄 없이 타격 장에 바로 맞음(같은 피해 · 같은 관통 규칙)
//   ③ 새 몬스터: 도토리 돌멩이(쓰러지면 작은 돌 3개) · 이끼 방패석(방패 체력이 깨질 때까지 받는 피해 절반) · 굴러오는 눈덩이(갈수록 커지고 빨라짐)
//      얼음 거울(주변 몬스터 첫 타격을 막는 보호막) · 용암 풍선(떠서 이동 · 땅 효과 무시 · 터지면 불씨 2개) · 숯 화로(4초마다 주변 회복)
//      기존 웨이브의 일부 칸을 바꿔 섞음(전체 마릿수는 그대로). 끄기: 주소 ?newmon=0 · Node 환경변수 NEWMON=0 · 동작 타이밍 끄기 ACT3=0
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const FAM = { fire: 'fire', gatling: 'mech', bolt: 'storm', ice: 'frost', light: 'knight', corrode: 'demon', combo: 'mage' };
  const GRADE = { 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5 };
  const CONCEPT = { 1: 'meadow', 2: 'snow', 3: 'volcano', 4: 'meadow', 5: 'snow', 6: 'volcano' };
  const MAX_SPD = 1.6;
  const NEW = {
    acorn:    { name: '도토리 돌멩이', hp: 0.75, spd: 1,    w: 1, gold: 1 },
    pebble:   { name: '작은 돌',       hp: 0.22, spd: 1.25, w: 1, gold: 0.3 },
    shield:   { name: '이끼 방패석',   hp: 1.0,  spd: 0.9,  w: 1, gold: 1.2, shield: 0.6 },
    snowball: { name: '굴러오는 눈덩이', hp: 1.0, spd: 0.8,  w: 1, gold: 1 },
    mirror:   { name: '얼음 거울',     hp: 1.1,  spd: 0.9,  w: 1, gold: 1.2 },
    balloon:  { name: '용암 풍선',     hp: 0.8,  spd: 1.05, w: 1, gold: 1, fly: true },
    ember:    { name: '불씨',          hp: 0.15, spd: 1.4,  w: 1, gold: 0.2 },
    brazier:  { name: '숯 화로',       hp: 1.2,  spd: 0.85, w: 1, gold: 1.3 },
  };
  // 섞기 규칙: [바꿀 원래 종류, 새 종류, 확률, 시작 라운드] — 장 컨셉별
  const MIX = {
    meadow: [['splitter', 'acorn', 1, 1], ['normal', 'acorn', 0.08, 4], ['armor', 'shield', 0.5, 1], ['normal', 'shield', 0.05, 5]],
    snow: [['normal', 'snowball', 0.12, 3], ['barrier', 'mirror', 0.5, 1], ['normal', 'mirror', 0.05, 5]],
    volcano: [['fast', 'balloon', 0.35, 3], ['armor', 'brazier', 0.4, 1], ['barrier', 'brazier', 0.4, 1], ['normal', 'brazier', 0.04, 6]],
  };
  const C = { mirrorR: 1.6, healR: 1.5, healEvery: 5, healK: 0.06, snowGrow: 0.5, snowSpd: 0.7 };
  const envOff = k => isNode && process.env[k] === '0';
  const urlOff = k => { try { return !isNode && new URLSearchParams(location.search).get(k) === '0'; } catch (e) { return false; } };

  function install(SIM, D) {
    D = D || root.DATA;
    const A3 = isNode ? require('./anim3.js') : root.ANIM3;
    const ON = !envOff('ACT3') && !urlOff('act3'), NEWON = !envOff('NEWMON') && !urlOff('newmon');
    for (const k in NEW) if (!D.MONSTERS[k]) D.MONSTERS[k] = NEW[k];
    const Base = SIM.Game;
    // 캐릭터 동작 시간(초): L = 공격 동작 전체, hit = 타격 장이 오는 때
    const TIM = {};
    const timOf = tw => {
      const key = (FAM[tw.type] || 'fire') + '_' + (GRADE[tw.tier] || 1);
      if (TIM[key]) return TIM[key];
      const a = A3 && A3.chars[key] && A3.chars[key].attack;
      return (TIM[key] = a ? { L: a.order.length / a.fps, hit: a.hit / a.fps, melee: A3.chars[key].role === 'melee' } : { L: 0.6, hit: 0.25, melee: tw.type === 'light' });
    };

    class ActGame extends Base {
      constructor(opt) { super(opt); this.pend = []; this.act3 = ON; }
      // 공격 속도에 맞춘 동작 빠르기(최대 1.6배) — 화면도 같은 값을 씀
      actSpeed(i) { const tw = this.tiles[i].tower; if (!tw) return 1; const I = 1 / Math.max(0.2, this.apsOf(i)); return Math.max(1, Math.min(MAX_SPD, timOf(tw).L / I)); }
      attack(i, m, list) {
        if (!ON || this._resolving) return super.attack(i, m, list);
        const tw = this.tiles[i].tower, T = timOf(tw), s = this.actSpeed(i);
        this.emit('atk', { i, id: tw.id, type: tw.type, tier: tw.tier, mid: m.id, tx: m.x, ty: m.y, spd: s, melee: T.melee });
        this.pend.push({ t: this.t + T.hit / s, i, id: tw.id, m });
      }
      special(i) {
        if (!ON || this._resolving) return super.special(i);
        const tw = this.tiles[i].tower, list = this.inRange(i, this.rangeOf(i) + 1), m = this.front(list);
        if (!m) return false;
        const T = timOf(tw), s = this.actSpeed(i);
        this.emit('atk', { i, id: tw.id, type: tw.type, tier: tw.tier, mid: m.id, tx: m.x, ty: m.y, spd: s, melee: T.melee, special: 1 });
        this.pend.push({ t: this.t + T.hit / s, i, id: tw.id, m, special: 1 });
        return true;
      }
      resolvePend() {
        if (!this.pend.length) return;
        const keep = [];
        for (const p of this.pend) {
          if (p.t > this.t) { keep.push(p); continue; }
          const t = this.tiles[p.i], tw = t && t.tower;
          if (!tw || tw.id !== p.id || this.disabled(p.i)) continue;   // 합쳐졌거나 사라졌거나 멈춤 → 취소
          this._resolving = true; this._melee = timOf(tw).melee;
          try {
            if (p.special) super.special(p.i);
            else {
              const list = this.inRange(p.i, this.rangeOf(p.i), tw.type);
              const m = p.m.alive && list.includes(p.m) ? p.m : this.front(list);
              if (!m) { tw.cd = Math.min(tw.cd, 0); continue; }   // 노릴 몬스터가 없어짐 → 다음 공격을 바로 할 수 있게
              const n0 = this.shots.length;
              this._hitFrom = p.i;
              super.attack(p.i, m, list);
              // 탄이 없는 공격(불 · 번개 · 기사의 큰 등급 직접 피해)도 맞는 순간 타격 이펙트가 나오게
              if (!this._melee && this.shots.length === n0) this.emit('impact', { x: m.x, y: m.y - 14 * m.g, tier: tw.tier, type: tw.type, mid: m.id, i: p.i, direct: 1 });
            }
          } finally { this._resolving = false; this._melee = false; this._hitFrom = null; }
        }
        this.pend = keep;
      }
      updateTowers(dt) { this.resolvePend(); super.updateTowers(dt); }
      // 근접: 탄을 만들지 않고 그 자리에서 맞음(같은 피해 · 관통 · 기절 규칙 = 본편 impact 그대로)
      shot(kind, i, m, dmg, speed, delay, extra) {
        if (!this._melee) return super.shot(kind, i, m, dmg, speed, delay, extra);
        const tw = this.tiles[i].tower;
        this.impact(Object.assign({ id: this.ids++, kind, i, type: tw.type, tier: tw.tier, x: m.x, y: m.y, sx: m.x, sy: m.y, m, tx: m.x, ty: m.y - 14 * m.g, dmg, speed, delay: 0, src: this.srcOf(i), age: 0, melee: 1 }, extra || {}));
      }
      impact(s) { const pv = this._impS; this._impS = s; try { return super.impact(s); } finally { this._impS = pv; } }
      emit(ev, o) {
        if (ev === 'impact' && this._impS && o) { o.mid = this._impS.m && this._impS.m.id; o.i = this._impS.i; if (this._impS.melee) o.melee = 1; }
        return super.emit(ev, o);
      }

      // ------------------------------------------------------------ 새 몬스터
      startRound() {
        super.startRound();
        if (!NEWON || !this.spawnQ || !this.spawnQ.length) return;
        const rules = MIX[CONCEPT[this.chapter || 1] || 'meadow'], r = this.round;
        for (const q of this.spawnQ) {
          const k = q.k != null ? q.k : q;
          for (const [from, to, p, r0] of rules) if (k === from && r >= r0 && this.r() < p) { if (q.k != null) q.k = to; break; }
        }
      }
      spawnMonster(kind, f, w, extra) {
        const m = super.spawnMonster(kind, f, w, extra);
        const M = D.MONSTERS[kind];
        if (M && M.shield) m.shieldHp = m.maxHp * M.shield, m.shieldMax = m.shieldHp;
        if (M && M.fly) m.fly = true;
        if (kind === 'brazier') m.healT = C.healEvery * 0.6;
        return m;
      }
      monSpeed(m) {
        if (m.fly) { const fp = this.footprints; this.footprints = []; try { return super.monSpeed(m); } finally { this.footprints = fp; } }   // 떠서 이동: 발자국 · 땅 효과 무시
        const s = super.monSpeed(m);
        if (m.kind === 'snowball') return s * (1 + C.snowSpd * this.growK(m));
        return s;
      }
      growK(m) { return Math.max(0, Math.min(1, (m.dist || 0) / 24)); }   // 눈덩이: 길을 따라 온 만큼(0 → 1)
      damage(m, amt, dtype, src, opts) {
        if (!m.alive) return 0;
        if (m.guard && amt > 0) { m.guard = false; m.hitT = this.t; this.emit('guardBlock', { x: m.x, y: m.y - 20 * m.g, mid: m.id }); return 0; }   // 얼음 거울 보호막: 첫 타격 막음
        if (m.shieldHp > 0 && amt > 0) {
          const half = amt * 0.5; m.shieldHp -= half; amt = half;
          if (m.shieldHp <= 0) { m.shieldHp = 0; this.emit('shieldBreak', { x: m.x, y: m.y - 20 * m.g, mid: m.id }); }
        }
        return super.damage(m, amt, dtype, src, opts);
      }
      kill(m, src) {
        super.kill(m, src);
        const kids = m.kind === 'acorn' ? ['pebble', 3] : m.kind === 'balloon' ? ['ember', 2] : null;
        if (!kids) return;
        for (let k = 0; k < kids[1]; k++) {
          const c = this.spawnMonster(kids[0], m.f - k * 0.12, Math.max(-0.95, Math.min(0.95, m.w + (k - (kids[1] - 1) / 2) * 0.45)), { dir: m.dir, lane: m.lane, rnd: m.rnd });
          c.dir = m.dir; if (m.lane != null) c.lane = m.lane; c.rnd = m.rnd; this.posOf(c);
        }
        this.emit(m.kind === 'acorn' ? 'acornSplit' : 'balloonPop', { x: m.x, y: m.y });
      }
      beforeMove(dt) {
        if (super.beforeMove) super.beforeMove(dt);
        if (!NEWON) return;
        const W = (a, b) => a - b;   // 한 방향 길(f 0 → 24)이라 감싸지 않은 거리
        for (const s of this.monsters) {
          if (!s.alive) continue;
          if (s.kind === 'mirror') for (const o of this.monsters) {
            if (!o.alive || o.boss || o.guardGiven || o.lane !== s.lane || Math.abs(W(o.f, s.f)) > C.mirrorR) continue;
            o.guardGiven = true; o.guard = true; this.emit('guardOn', { mid: o.id, from: s.id });
          }
          if (s.kind === 'brazier') {
            s.healT -= dt;
            if (s.healT <= 0) {
              s.healT += C.healEvery; let n = 0;
              for (const o of this.monsters) if (o.alive && !o.boss && o.kind !== 'truck' && o.lane === s.lane && Math.abs(W(o.f, s.f)) <= C.healR && o.hp < o.maxHp) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * C.healK); n++; this.emit('healed', { mid: o.id, x: o.x, y: o.y }); }
              this.emit('heal', { mid: s.id, x: s.x, y: s.y, n, r: C.healR });
            }
          }
        }
      }
    }
    ActGame.prototype.act3Timing = timOf;
    SIM.Game = ActGame;
    return ActGame;
  }

  const ACT3 = { install, NEW, MIX, C, MAX_SPD };
  if (isNode) module.exports = ACT3; else root.ACT3 = ACT3;
})(typeof window !== 'undefined' ? window : globalThis);
