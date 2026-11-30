// 마블 디펜스 3 — 준비 · 전투 모드 화면(prep3.js 규칙 위). 본편 ui.js + lab_ui.js + ui3.js 위에 덧붙임
//   [2026-12-01 v4] 같은 그림 2개 = 합치기(별 +1) · 다른 그림 = 먹이기(흔적). 판 위: 발판 색 = 등급 · 머리 위 별 = 등급(합칠 때마다 +1) · 발밑 보석 = 흔적(점 = 흔적 레벨)
//   · 짝이 있으면 별 옆에 통통 튀는 ⇧ · 끌면 같은 그림만 밝게 + 말풍선(합치기 결과 그림 / 먹이기 흔적) · 정보 카드 = 공격력 · 공속 · 사거리 · 흔적 줄 · 다음 등급 식
(function (root) {
  const PR = root.PREP3; if (!PR || !root.UI) return;
  const U = root.UI.prototype, D = root.DATA, GR = root.GRADE3, P = PR.P;
  const $ = id => document.getElementById(id);
  const GN = GR.GNAME, GRADE = GR.GRADE;
  const FAMN = { fire: '불', gatling: '기계', bolt: '폭풍', ice: '서리', light: '기사', corrode: '악마', combo: '마법사' };
  const FAM2 = { fire: 'fire', gatling: 'mech', bolt: 'storm', ice: 'frost', light: 'knight', corrode: 'demon', combo: 'mage' };
  const TRC = { fire: '#ff7a3a', gatling: '#ff86d6', bolt: '#ffe14a', ice: '#7fd8ff', light: '#e9eef8', corrode: '#c07aff', combo: '#7affc8' };   // [v4] 빨라짐 분홍 · 강타 은색(얼음 · 튐과 헷갈림 — 7차 인지 테스트)
  const GCOL = { 1: '#e9e5dd', 2: '#4fb0ff', 3: '#b86cff', 4: '#ffc22a', 5: '#ff5a3c' }, GDK = { 1: '#8d8a84', 2: '#1f6fc0', 3: '#6a2fb8', 4: '#c07a00', 5: '#b8261a' };
  const ROM = ['', '1단계', '2단계', '3단계'];   // [v4] 로마 숫자는 작으면 안 읽힘(8차 인지 테스트)
  const stars = g => `<span class="pc-stars g${g}">${'★'.repeat(g)}<i>${'★'.repeat(5 - g)}</i></span>`;
  const TRSVG = {
    fire: '<path d="M0-7Q6-1 4 4Q2 7 0 7Q-5 6-4.5 2Q-4-2 0-7Z" fill="#181b3a"/>',
    ice: '<g stroke="#181b3a" stroke-width="2.2" stroke-linecap="round"><path d="M7 0H-7"/><path d="M3.5 6.06L-3.5-6.06"/><path d="M-3.5 6.06L3.5-6.06"/></g>',
    corrode: '<path d="M0-7Q6 1 0 6Q-6 1 0-7Z" fill="#181b3a"/>',
    gatling: '<g stroke="#181b3a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-6-5L-1 0L-6 5"/><path d="M0-5L5 0L0 5"/></g>',
    bolt: '<path d="M2-7L-4 1H0L-2 7L4-1H0Z" fill="#181b3a"/>',
    combo: '<text x="0" y="5" text-anchor="middle" font-size="14" font-family="Jua, sans-serif" fill="#181b3a">×2</text>',
    light: '<g stroke="#181b3a" stroke-width="2.2" stroke-linecap="round"><path d="M-5 5L5-5"/><path d="M-5 1L-1 5"/></g>',
  };
  const trIco = k => `<i class="tri svg" style="--c:${TRC[k]}"><svg viewBox="-13.5 -13.5 27 27" width="100%" height="100%"><circle r="13" fill="#181b3a"/><circle r="11" fill="${TRC[k]}"/>${TRSVG[k] || ''}</svg></i>`;
  const face = (type, g) => `<img src="v3/img/px/ally2/${FAM2[type]}_${g}.png" alt="">`;
  const gOf = tw => GRADE[tw.tier] || 1;
  const nameOf = tw => (D.CHAR && D.CHAR[tw.type] ? D.CHAR[tw.type].tiers[tw.tier] : FAMN[tw.type]);
  const on = () => { const a = root.App, g = a && a.game; return !!(g && g.prepOn); };

  // ---------------------------------------------------------------- 준비 띠 + [전투 시작]
  function bar() {
    let b = $('prepBar'); if (b) return b;
    b = document.createElement('div'); b.id = 'prepBar'; b.hidden = true;
    b.innerHTML = '<i class="pb-fill" id="pbFill"></i><div class="pb-t"><b id="pbTitle">준비 시간</b><span id="pbSub"></span></div><button id="pbGo" class="pb-go">바로 시작</button>';
    $('stage').appendChild(b);
    $('pbGo').addEventListener('click', e => {
      e.stopPropagation(); const A = root.App, ui = A.ui; if (!A.game || ui.inputLocked && ui.inputLocked()) return;
      root.SFX.init && root.SFX.init();
      if (A.game.rcOffer) { ui.rcCard(); return; }
      const pend = A.game.towersList().find(t => t.tower.awkReady);
      if (pend) { ui.prepCard(pend.i); return; }   // 고를 카드가 남아 있으면 먼저
      if (A.cmd('startBattle')) { root.SFX.click && root.SFX.click(); if (root.HAPTIC) root.HAPTIC.play('select'); }
    });
    return b;
  }

  const baseUpdate = U.update;
  U.update = function () {
    baseUpdate.call(this);
    const g = this.g; if (!g || !g.prepOn) { const b = $('prepBar'); if (b) b.hidden = true; document.body.classList.remove('prepmode', 'inprep'); return; }
    document.body.classList.add('prepmode');
    const b = bar(), prep = g.phase === 'prep' && !g.over;
    document.body.classList.toggle('inprep', prep);
    if (b.hidden === prep) b.hidden = !prep;
    this.synPaint(g); this.rankPaint(g);
    // [v4] 강화 안내: 준비 시간에 판이 꽉 찼는데 금화가 남아 있으면(소환 3번 몫 이상) 한 판에 2번까지 — E2E에서 강화를 모르면 금화만 쌓이고 짐
    if (!this.app.bot && !g.over && g.phase === 'prep' && g.capFull() && g.gold >= g.rollCost * 3 && (this._upHint || 0) < 2 && (!this._upHintT || g.t - this._upHintT > 60)) {
      const top = g.deck.slice().sort((a, b) => g.upgradeCost(a) - g.upgradeCost(b))[0];
      if (top && g.gold >= g.upgradeCost(top)) { this._upHint = (this._upHint || 0) + 1; this._upHintT = g.t; this.toast('금화가 남아요!', '아래 [강화]로 계열 전체를 세게', '판이 꽉 찼을 때는 강화가 이득이에요', false, 2.6); flashEl($('upBtn'), 'rcfx'); }
    }
    if (!this.app.bot && !g.over && !this._pairHinted && !(this.app.renderer && this.app.renderer.drag)) {
      let seen = 0; try { seen = +(localStorage.getItem('mdv3_v4hint') || 0); } catch (e) { /* 저장 막힘 */ }
      if (seen < 3) { const L = g.towersList(); let pr = null;
        for (let x = 0; x < L.length && !pr; x++) for (let y = x + 1; y < L.length; y++) if (L[x].tower.type === L[y].tower.type && L[x].tower.tier === L[y].tower.tier && !g.mergeBlock(L[x].i, L[y].i)) { pr = [L[x].i, L[y].i]; break; }
        if (pr) { this._pairHinted = 1; try { localStorage.setItem('mdv3_v4hint', String(seen + 1)); } catch (e) { /* 저장 막힘 */ }
          const R = this.app.renderer; R.pairHint = { a: pr[0], b: pr[1], t: R.time };
          root.SFX.good && root.SFX.good(); } }
    }
    const sw = g.stoneWave; document.body.classList.toggle('stonewave', !!sw);
    if (sw) { const t = `놓침 ${sw.leaks} / ${sw.max}`; if ($('gaugeTxt').textContent !== t) $('gaugeTxt').textContent = t; $('gauge').classList.toggle('warn', sw.leaks >= sw.max - 1); }
    if (prep) {
      const nx = g.round + 1, boss = nx % 5 === 0, pend = g.towersList().filter(t => t.tower.awkReady).length;
      const left = g.prepLeft(), sec = Math.ceil(left), full = g.round ? PR.P.prepTime : PR.P.firstPrep;
      const stoneNx = g.stoneW && g.stoneW.has(nx);
      const t1 = `다음 ${nx}웨이브${boss ? '(보스)' : stoneNx ? '(신화석)' : ''}까지 ${sec}초`, t2 = g.rcOffer ? '판 규칙 카드를 고르세요' : stoneNx && !pend ? `신화석 웨이브! 몬스터를 ${PR.P.stoneLeak}마리 넘게 놓치지 않으면 신화석 +1` : pend ? `각성 ${pend}명 — 캐릭터를 눌러 카드를 고르세요` : '같은 그림끼리 합치기 · 자리 옮기기는 지금만', t3 = (g.rcOffer || pend) ? '카드 고르기' : '바로 시작';
      $('pbFill').style.width = Math.max(0, Math.min(100, left / full * 100)) + '%'; $('prepBar').classList.toggle('hurry', sec <= 3);
      if ($('pbTitle').textContent !== t1) $('pbTitle').textContent = t1;
      if ($('pbSub').textContent !== t2) $('pbSub').textContent = t2;
      if ($('pbGo').textContent !== t3) { $('pbGo').textContent = t3; $('pbGo').classList.toggle('pend', !!(pend || g.rcOffer)); }
      const tt = $('timerTxt'), tx = '0:' + String(sec).padStart(2, '0'); if (tt && tt.textContent !== tx) tt.textContent = tx;
    }
  };

  // ---------------------------------------------------------------- 끌어 놓기 = 먹이기(고르는 창은 준비 시간에만 · 전투 중엔 기본값으로 바로)
  const hookCmd = () => {
    const A = root.App; if (!A || !A.cmd || A._prepCmd) return !!(A && A._prepCmd); A._prepCmd = 1;
    const base = A.cmd;
    A.cmd = function (name, a) {
      const g = this.game;
      if (name === 'merge' && g && g.prepOn && a && g.canMerge(a[0], a[1])) {
        const A = g.tiles[a[0]].tower, B = g.tiles[a[1]].tower;
        if (g.pairKind(a[0], a[1]) !== 'feed') return base.call(this, 'feed', [a[0], a[1]]);   // 같은 그림 = 합치기(묻지 않음)
        // 더 센 캐릭터를 약한 쪽에 먹이려 하면 한 번 확인
        if (!this.bot && !(a[2] === 'ok') && gOf(A) > gOf(B) && !warnMuted()) { this.ui.feedWarn(a[0], a[1]); return true; }
        const I = g.feedInfo(a[0], a[1]);
        if (I.ask && !this.bot) { this.ui.feedAsk(a[0], a[1], I); return true; }
        return base.call(this, 'feed', [a[0], a[1], I.auto || null]);
      }
      return base.call(this, name, a);
    };
    return true;
  };
  if (!hookCmd()) { const iv = setInterval(() => { if (hookCmd()) clearInterval(iv); }, 150); }

  // '오늘은 더 이상 묻지 않기' — 지금은 1시간(나중에 하루로 바꿀 것: WARN_MUTE)
  const WARN_MUTE = 60 * 60 * 1000;
  const warnMuted = () => { try { return Date.now() < +(localStorage.getItem('mdv3_feedwarn') || 0); } catch (e) { return false; } };
  const feedLine = (g, a, b) => { const I = g.feedInfo(a, b), T = PR.TR[I.k]; return I.kind === 'up' ? `${T.n} ${ROM[I.lv]} → <b>${ROM[I.to]}</b>` : I.kind === 'empty' ? `새 흔적 <b>${T.n} ${ROM[I.to]}</b>` : I.kind === 'max' ? `${T.n} 이미 최대 → <b>금화 +${I.gold}</b>` : `흔적 칸이 가득 → 바꾸기 또는 금화 +${I.gold}`; };
  U.feedWarn = function (a, b) {
    const g = this.g, A = g.tiles[a].tower, B = g.tiles[b].tower;
    const card = (tw, cls) => `<div class="fw-c ${cls}"><span class="pf-face">${face(tw.type, gOf(tw))}</span>${stars(gOf(tw))}<small>${nameOf(tw)}</small></div>`;
    const m = this.open(`<div class="mbox prepf"><h2>더 센 캐릭터를 먹일까요?</h2><p class="sub"><b class="g${gOf(A)}">${GN[gOf(A)]}</b>를 <b class="g${gOf(B)}">${GN[gOf(B)]}</b>에게 먹이면 사라지고 흔적만 남아요</p>
      <div class="fw-row">${card(A, 'eat')}<span class="pf-arrow">→</span>${card(B, 'keep')}</div>
      <div class="fw-res">${trIco(A.type)} ${feedLine(g, a, b)}</div>
      <div class="pf-btns"><button class="btn sec" data-act="no">취소<small>먹이지 않음</small></button><button class="btn green" data-act="yes">먹이기<small>흔적으로 바꿔요</small></button></div>
      <label class="fw-mute"><input type="checkbox" id="fwMute"> 오늘은 더 이상 묻지 않기</label></div>`, 'prepm');
    m.onclick = e => {
      const btn = e.target.closest('[data-act]'); if (!btn) return; e.stopPropagation(); root.SFX.click && root.SFX.click();
      const mute = $('fwMute') && $('fwMute').checked;
      this.close(); if (btn.dataset.act === 'yes') { if (mute) try { localStorage.setItem('mdv3_feedwarn', String(Date.now() + WARN_MUTE)); } catch (er) { /* 저장 막힘 */ } this.app.cmd('merge', [a, b, 'ok']); }
    };
  };
  U.feedAsk = function (a, b, I) {   // 흔적 칸이 가득: 하나를 골라 바꾸기 · 금화로 · 취소
    const g = this.g, A = g.tiles[a].tower, B = g.tiles[b].tower, T = PR.TR[I.k];
    const trRow = (t, j) => `<button class="pf-tr sw" data-act="swap" data-j="${j}" style="--c:${TRC[t.k]}">${trIco(t.k)}<b>${PR.TR[t.k].n} ${ROM[t.lv]}</b><small>${PR.TR[t.k].d(t.lv)}</small><em>이것과 바꾸기</em></button>`;
    const m = this.open(`<div class="mbox prepf"><h2>흔적 칸이 가득 찼어요</h2><p class="sub">${nameOf(A)} → ${nameOf(B)}</p>
      <div class="pf-new" style="--c:${TRC[I.k]}">${trIco(I.k)}<b>새 흔적: ${T.n} ${ROM[I.to]}</b><small>${T.d(I.to)}</small></div>
      <div class="pf-sec">버릴 흔적을 고르세요</div><div class="pf-list">${B.tr.map(trRow).join('')}</div>
      <div class="pf-btns"><button class="btn sec" data-act="cancel">취소<small>먹이지 않음</small></button><button class="btn blue" data-act="gold">금화로<small>흔적 대신 금화 +${I.gold}</small></button></div></div>`, 'prepm');
    m.onclick = e => {
      const btn = e.target.closest('[data-act]'); if (!btn) return; e.stopPropagation();
      const act = btn.dataset.act; root.SFX.click && root.SFX.click();
      this.close();
      if (act === 'cancel') return;
      const ok = this.app.cmd('feed', [a, b, act, act === 'swap' ? +btn.dataset.j : null]);
      if (ok && root.HAPTIC) root.HAPTIC.play('select');
    };
  };

  // ---------------------------------------------------------------- 등급업 갈래 카드 · 각성 카드
  const fx1 = v => (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(0) : v.toFixed(1));
  const arrows = (a, b) => { const k = b / Math.max(1e-6, a); return k >= 1.6 ? '▲▲▲' : k >= 1.25 ? '▲▲' : k > 1.01 ? '▲' : ''; };
  U.prepCard = function (i) {
    const g = this.g, t = g.tiles[i], tw = t && t.tower; if (!tw) return;
    if (tw.awkReady) return this.awkCard(i);
  };
  U.gradeCard = function (i) {
    const g = this.g, tw = g.tiles[i].tower, gg = gOf(tw), nt = GR.TIER_OF[gg + 1];
    const brs = g.branches(i);
    const cards = brs.map(br => {
      const B = PR.BR[br], pv = g.preview(i, br), n = pv.now, x = pv.nx;
      const row = (k, a, b, f) => `<div class="gc-row"><span>${k}</span><b>${f(a)}</b><i>→</i><b class="nx">${f(b)}</b><em>${arrows(a, b)}</em></div>`;
      return `<button class="gc-card" data-br="${br}"><div class="gc-face">${face(tw.type, gg + 1)}</div>
        <div class="gc-name">${D.CHAR[tw.type].tiers[nt]}<span>${B.n}</span></div><div class="gc-d">${B.d}</div>
        ${row('힘', n.dps, x.dps, fx1)}${row('공격 속도', n.aps, x.aps, v => v.toFixed(2))}${row('반경', n.rng, x.rng, v => v.toFixed(1) + '칸')}
        <div class="gc-pick">이걸로!</div></button>`;
    }).join('');
    const m = this.open(`<div class="mbox prepg"><div class="lr-tag">등급업 · Lv ${tw.lv}</div><h2>${FAMN[tw.type]} ${GN[gg]} → <span class="g${gg + 1}">${GN[gg + 1]}</span></h2>
      <p class="sub">지금 상태에서 어느 쪽으로 키울지 골라요. 레벨 · 흔적 · 각성은 그대로 이어져요.${gg === 3 ? ` · <b class="gem">신화석 ${PR.P.legStones}개를 써요</b>` : gg === 4 ? ` · <b class="gem">신화석 ${PR.P.mythStones}개를 써요</b>` : ''}</p><div class="gc-wrap">${cards}</div></div>`, 'prepm');
    m.onclick = e => {
      const c = e.target.closest('[data-br]'); if (!c) return; e.stopPropagation();
      this.close(); if (this.app.cmd('gradeUp', [i, c.dataset.br])) { if (root.HAPTIC) root.HAPTIC.play('select'); }
    };
  };
  U.awkCard = function (i) {
    const g = this.g, tw = g.tiles[i].tower, s = tw.awk.length;
    const cards = (tw.awkOpts || []).map(id => { const c = PR.AWK_BY[id]; return `<button class="gc-card aw" data-id="${id}"><div class="aw-ico">${['Ⅰ', 'Ⅱ', 'Ⅲ'][s]}</div><div class="gc-name">${c.n}</div><div class="gc-d big">${PR.awkText(c, s)}</div><div class="gc-pick">이걸로!</div></button>`; }).join('');
    const m = this.open(`<div class="mbox prepg"><div class="lr-tag">신화 각성 ${['Ⅰ', 'Ⅱ', 'Ⅲ'][s]} · 신화 2개를 합쳤어요</div><h2>${nameOf(tw)}</h2>
      <p class="sub">세 장 중 하나를 골라요. 고른 효과는 계속 남아요.</p><div class="gc-wrap three">${cards}</div></div>`, 'prepm');
    m.onclick = e => {
      const c = e.target.closest('[data-id]'); if (!c) return; e.stopPropagation();
      this.close(); if (this.app.cmd('awaken', [i, c.dataset.id])) { if (root.HAPTIC) root.HAPTIC.play('select'); }
    };
  };
  U.prepNext = function () {   // 고를 카드가 더 있으면 이어서(준비 시간에만)
    const g = this.g; if (!g || g.phase !== 'prep' || this.modalOpen()) return;
    const t = g.towersList().find(q => q.tower.awkReady); if (t) this.prepCard(t.i);
  };

  // 각성 준비된 캐릭터를 누르면 카드 · 아니면 정보 카드
  const num = v => (v >= 1e8 ? (v / 1e8).toFixed(1) + '억' : v >= 1e5 ? Math.round(v / 1e4).toLocaleString('ko-KR') + '만' : Math.round(v).toLocaleString('ko-KR'));   // [v4] K 단위는 안 읽힘(11차 인지 테스트) → 쉼표 숫자 · 만 · 억
  const baseShow = U.showInfo;
  U.showInfo = function (i) {
    const g = this.g, tw = g && g.tiles[i] && g.tiles[i].tower;
    if (g && g.prepOn && tw && tw.awkReady) { this.hideInfo && this.hideInfo(); this.prepCard(i); return; }
    baseShow.call(this, i);
    const box = $('infoBox'); if (!box) return;
    box.classList.toggle('pinfo', !!(g && g.prepOn && tw));
    if (!g || !g.prepOn || !tw) return;
    const rankAll = g.towersList().map(q => ({ i: q.i, d: g.statOf(q.i).dps })).sort((a, b) => b.d - a.d), myRank = rankAll.findIndex(q => q.i === i) + 1;
    const gg = gOf(tw), st = g.statOf(i), F = PR.P.fam[tw.type] || {}, S = g.slotsOf(tw), upg = (g.upg && g.upg[tw.type]) || 0;
    const unlockAt = n => { for (let q = 1; q <= 5; q++) if (PR.P.slots[q] + (g.slotAdd || 0) >= n) return GN[q]; return ''; };
    const nSlot = Math.max(S, Math.min(4, tw.tr.length + 1), gg < 5 ? PR.P.slots[gg + 1] + (g.slotAdd || 0) : S);
    const slots = []; for (let n = 0; n < nSlot; n++) {
      const t = tw.tr[n];
      if (t) slots.push(`<div class="pc-slot on" style="--c:${TRC[t.k]}">${trIco(t.k)}<b>${PR.TR[t.k].n} <em>${ROM[t.lv]}</em></b><small>${PR.TR[t.k].d(t.lv)}</small></div>`);
      else if (n < S) slots.push('<div class="pc-slot empty"><b>빈 칸</b><small>다른 캐릭터를 먹이면 그 계열 흔적이 들어와요</small></div>');
      else slots.push(`<div class="pc-slot lock"><b>🔒 잠긴 칸</b><small>${unlockAt(n + 1)}이 되면 열려요</small></div>`);
    }
    const mates = g.towersList().filter(q => q.i !== i && q.tower.type === tw.type && q.tower.tier === tw.tier).length;
    const nxt = gg < 5 ? `<div class="pc-next"><span class="pc-eq"><span class="pf-face s">${face(tw.type, gg)}</span><em>+</em><span class="pf-face s">${face(tw.type, gg)}</span><em>=</em><span class="pf-face s g${gg + 1}">${face(tw.type, gg + 1)}</span></span>
        <span class="pc-nt"><b class="g${gg + 1}">${GN[gg + 1]}</b> ${stars(gg + 1)}<small>${mates ? `<b class="ok">판에 짝이 있어요!</b> 끌어서 겹치세요` : '똑같은 캐릭터 1명 더'}${gg === 4 ? ` · 신화석 ${PR.P.mythStones}개` : ''}</small></span></div>`
      : `<div class="pc-next myth"><b>최고 등급</b><small>신화끼리 합치면 각성 카드(${tw.awk.length}/3)</small>${tw.awk.length ? `<span class="pc-awk">${tw.awk.map((a, q) => `<em>${ROM[q + 1]} ${PR.AWK_BY[a.id].n}</em>`).join('')}</span>` : ''}</div>`;
    if (!box._lk) { box._lk = 1; box.addEventListener('click', ev => { const lb = ev.target.closest('[data-lock]'); if (!lb) return; ev.stopPropagation(); root.SFX.click && root.SFX.click(); this.app.cmd('lockUnit', [this.infoI]); }); }
    box.innerHTML = `<button class="pc-lock ${tw.locked ? 'on' : ''}" data-lock="1">${tw.locked ? '🔒 먹이 안 됨' : '🔓 먹이 잠금'}</button>
      <div class="pc-top"><div class="pc-pic g${gg}">${face(tw.type, gg)}</div>
        <div class="pc-name"><b>${nameOf(tw)}</b><span class="pc-tags"><em class="fam" style="--c:${TRC[tw.type]}">${FAMN[tw.type]} 계열</em><em class="gr g${gg}">${GN[gg]}</em></span>${stars(gg)}</div></div>
      <div class="pc-stats"><div class="atk"><span>공격력</span><b>${num(st.hit)}${st.n > 1 ? `<small>×${st.n}발</small>` : ''}</b><em class="rk">아군 ${rankAll.length}명 중 ${myRank}위</em></div><div><span>공격 속도</span><b>${st.aps.toFixed(1)}<small>/초</small></b></div><div><span>사거리</span><b>${st.rng.toFixed(1)}<small>칸</small></b></div></div>
      <div class="pc-role"><b>${F.role || ''}</b><span class="gd">강: ${F.good || '-'}</span><span class="bd">약: ${F.bad || '-'}</span></div>
      <div class="pc-sec">흔적 <b>${tw.tr.length} / ${S}</b>${tw.lunch ? `<span class="pc-lunch">도시락 +${tw.lunch} · 먹이면 흔적 +${tw.lunch}</span>` : ''}</div><div class="pc-slots">${slots.join('')}</div>
      ${nxt}
      <div class="pc-foot"><span>계열 강화 <b>Lv ${upg}</b> <small>(${FAMN[tw.type]} 전체)</small></span><span>초당 피해 <b>${num(st.dps)}</b></span></div>`;
  };

  // ---------------------------------------------------------------- [v4] 웨이브 피해 순위(슬롯바운드 '최고 유닛' · 랜다2 기여도처럼 — 누가 좋은지 한눈에) · 준비 시간 동안 판 오른쪽 위
  U.rankPaint = function (g) {
    let el = $('dmgRank'); const L = g.lastRank, R0 = this.app && this.app.renderer, show = g.phase === 'prep' && L && L.list.length && !g.over && !(R0 && R0.drag);
    if (!show) { if (el && !el.hidden) el.hidden = true; return; }
    if (!el) { el = document.createElement('div'); el.id = 'dmgRank'; $('stage').appendChild(el); el.addEventListener('click', e => { const r = e.target.closest('[data-i]'); if (!r) return; e.stopPropagation(); const ui = root.App.ui, i = +r.dataset.i; if (ui.g.tiles[i] && ui.g.tiles[i].tower) ui.showInfo(i); }); }
    const sig = L.round + ':' + L.list.map(q => q.id).join(',');
    if (el._sig !== sig) { el._sig = sig; const top = L.list[0].dmg || 1;
      el.innerHTML = `<b class="dr-h">${L.round}웨이브에 실제로 넣은 피해</b>` + L.list.map((q, n) => { const tw = g.towersList().find(t => t.tower.id === q.id), i = tw ? tw.i : -1, gg = GRADE[q.tier] || 1;
        return `<div class="dr-row" data-i="${i}"><em>${n + 1}</em><span class="pf-face s g${gg}">${face(q.type, gg)}</span><span class="dr-bar"><i style="width:${Math.max(6, q.dmg / top * 100).toFixed(0)}%;background:${GCOL[gg]}"></i></span><b>${Math.round(q.dmg / Math.max(1, L.tot) * 100)}%</b></div>`; }).join(''); }
    if (el.hidden) el.hidden = false;
  };

  // ---------------------------------------------------------------- 계열 시너지 띠(위쪽 · 시간 오른쪽) + 배치 한도
  const SYM = { fire: 'fire', gatling: 'mech', bolt: 'storm', ice: 'frost', light: 'knight', corrode: 'demon', combo: 'mage' };
  const symImg = k => `v3/img/sym/${SYM[k]}.png`;
  function synBar() {
    let b = $('synBar'); if (b) return b;
    b = document.createElement('button'); b.id = 'synBar'; b.type = 'button'; b.setAttribute('aria-label', '계열 시너지');
    b.innerHTML = '<span class="sb-k">계열</span><span class="sb-ic" id="sbIc"></span><span class="sb-st" id="sbSt"></span><span class="sb-cap" id="sbCap"></span>';
    $('stage').appendChild(b);
    b.addEventListener('click', e => { e.stopPropagation(); const ui = root.App && root.App.ui; if (!ui || !ui.g) return; root.SFX.click && root.SFX.click(); ui.synSheet(); });
    return b;
  }
  U.synPaint = function (g) {
    const b = synBar(); if (b.hidden) b.hidden = false;
    const I = g.synInfo(), deck = g.deck.slice(0, 5);
    const sig = deck.map(k => I.kinds.has(k) ? 1 : 0).join('') + '|' + I.step + '|' + g.towersList().length + '/' + g.capOf() + '|' + (g.bond ? 1 : 0);
    if (sig === this._synSig) return; this._synSig = sig;
    $('sbIc').innerHTML = deck.map(k => `<i class="${I.kinds.has(k) ? 'on' : ''}" style="background-image:url(${symImg(k)})"></i>`).join('');
    const CUM = [[], ['공속 +20%'], ['공속 +20%', '피해 +35%'], ['공속 +20%', '피해 +75%', '흔적 +15%p']];
    $('sbSt').innerHTML = `<span class="pips">${I.need.map((v, k) => `<u class="${k < I.step ? 'f' : ''}">${v}</u>`).join('')}</span>` + (I.step ? `<span class="fx">${CUM[I.step].map(t => `<em>${t}</em>`).join('')}</span>` : `<span class="fx off">${I.need[0]}계열부터 켜져요</span>`);
    const n = g.towersList().length, cap = g.capOf();
    $('sbCap').innerHTML = `<small>아군</small><b class="${n >= cap ? 'full' : ''}">${n}/${cap}</b>`;
    b.dataset.step = I.step;
    // 소환 버튼: 한도가 차면 '먹여서 자리 만들기'
    const rb = $('rollBtn'); if (rb) { rb.classList.toggle('capfull', n >= cap); rb.dataset.cap = '아군 ' + n + '/' + cap + ' · 먹여서 자리 만들기'; }
  };
  U.synSheet = function () {
    const g = this.g, I = g.synInfo(), cum = [];
    const rows = I.need.map((v, k) => { cum.push(PR.SYN_TXT[k]); return `<div class="ss-row ${k < I.step ? 'on' : ''}"><span class="ss-n">${v}계열</span><span class="ss-t">${PR.SYN_TXT[k]}</span><span class="ss-s">${k < I.step ? '켜짐' : '꺼짐'}</span></div>`; }).join('');
    const ic = g.deck.slice(0, 5).map(k => `<span class="ss-f ${I.kinds.has(k) ? 'on' : ''}"><img src="${symImg(k)}" alt=""><em>${FAMN[k]}</em></span>`).join('');
    const rc = g.rc.length ? g.rc.map(id => { const c = PR.RC_BY[id]; return `<div class="ss-rc"><b>${c.n}</b><small>${c.d}</small></div>`; }).join('') : '<p class="sub">아직 없어요 · 2 · 5 · 8 · 11 · 14 · 17웨이브가 끝나면 3장 중 1장</p>';
    const m = this.open(`<div class="mbox prepg synsheet"><div class="lr-tag">계열 시너지</div><h2>서로 다른 계열 ${I.n} / ${I.max}</h2>
      <p class="sub">판 위에 서로 다른 계열이 많을수록 <b>모든 아군</b>이 세져요. 단계 효과는 더해져요.</p><div class="ss-fam">${ic}</div>${rows}
      <div class="ss-hab"><b>${g.chapter}장 습성</b> ${this.habText().hab}<br><small>추천: ${this.habText().good}</small></div>
      <div class="lr-tag" style="margin-top:12px">흔적 보석 뜻(다른 계열을 먹이면 생겨요 · 숫자 = 단계 1~3)</div><div class="ss-trs">${Object.keys(PR.TR).sort((a, b) => (g.deck.includes(b) ? 1 : 0) - (g.deck.includes(a) ? 1 : 0)).map(k => `<span>${trIco(k)}<b>${PR.TR[k].n}</b><small>${FAMN[k]} 계열 · ${PR.TR[k].d(1)}</small></span>`).join('')}</div>
      <div class="ss-cap">판 위 아군 <b>${g.towersList().length} / ${g.capOf()}</b> — 한도가 차면 소환이 막혀요. 먹여서 자리를 만드세요.</div>
      <div class="lr-tag" style="margin-top:14px">이번 판 규칙 카드</div>${rc}
      <div class="btns"><button class="btn green" data-act="ok">닫기</button></div></div>`, 'prepm');
    m.onclick = e => { if (e.target.closest('[data-act]')) { root.SFX.click && root.SFX.click(); this.close(); } };
  };

  // ---------------------------------------------------------------- 판 규칙 카드 3장 중 1장 + 고른 뒤 적용 연출
  const RCC = { all: '#ffe14a', summon: '#8ef08c', gold: '#ffd23a', syn: '#8fd0ff', fire: '#ff7a3a', trace: '#c07aff' };
  const RCI = { all: '✦', summon: '＋', gold: '●', syn: '◆', fire: '♨', trace: '◎' };
  U.rcCard = function () {
    const g = this.g; if (!g || !g.rcOffer) return;
    const cards = g.rcOffer.map(id => { const c = PR.RC_BY[id]; return `<button class="gc-card rc" data-rc="${id}" style="--c:${RCC[c.fx] || '#ffe14a'}"><div class="rc-ico">${RCI[c.fx] || '✦'}</div><div class="gc-name">${c.n}</div><div class="gc-d big">${c.d}</div><div class="gc-pick">이걸로!</div></button>`; }).join('');
    const m = this.open(`<div class="mbox prepg"><div class="lr-tag">${g.round}웨이브 보상 · 판 규칙 카드</div><h2>이번 판 규칙을 바꿔요</h2>
      <p class="sub">고른 카드는 이 판 끝까지 계속돼요</p><div class="gc-wrap three">${cards}</div></div>`, 'prepm');
    m.onclick = e => {
      const c = e.target.closest('[data-rc]'); if (!c) return; e.stopPropagation();
      const r = c.getBoundingClientRect(), html = c.outerHTML;
      this.close();
      if (this.app.cmd('rcPick', [c.dataset.rc])) { this.rcFly(html, r); if (root.HAPTIC) root.HAPTIC.play('select'); }
    };
  };
  // 고른 카드가 판 가운데로 날아가 사라짐(DOM) → 판 위 물결 · 해당 아군 반짝 + 글씨 · 관련 버튼이 번쩍(렌더러 · CSS)
  U.rcFly = function (html, r) {
    const st = $('stage'), sr = st.getBoundingClientRect(), k = sr.width / 720;
    const d = document.createElement('div'); d.className = 'rcfly'; d.innerHTML = html;
    d.style.left = ((r.left - sr.left) / k) + 'px'; d.style.top = ((r.top - sr.top) / k) + 'px'; d.style.width = (r.width / k) + 'px';
    st.appendChild(d); requestAnimationFrame(() => d.classList.add('go'));
    setTimeout(() => d.remove(), 900);
  };
  const flashEl = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 1600); };
  U.rcApplyFx = function (e) {
    const g = this.g, Rr = this.app.renderer, col = RCC[e.fx] || '#ffe14a';
    setTimeout(() => {
      const G2 = root.GEOM, b = G2.boardRect || { x: 60, y: 300, w: 600, h: 500 }, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      Rr.ring(cx, cy, 80, col, 0.9, 10); Rr.ring(cx, cy, 160, col, 1.1, 6); Rr.ring(cx, cy, 260, col, 1.3, 4);
      Rr.banner(e.n + ' 적용!', col);
      const hit = t => e.fx === 'all' ? true : e.fx === 'fire' ? (t.tower.type === 'fire' || t.tower.tr.some(q => q.k === 'fire')) : e.fx === 'trace' ? t.tower.tr.length > 0 : false;
      let k = 0;
      for (const t of g.towersList()) if (hit(t)) { const p = Rr.drawPos(g, t.i, t.tower); setTimeout(() => { Rr.ring(p[0], p[1] - 40, 46, col, 0.7, 6); if (Rr.mergeFx && t.tower) Rr.mergeFx(g, t.i, t.tower.tier); if (e.tag) Rr.say(e.tag, col, p[0], p[1] - 130, 1.3, 22); }, 120 + k * 70); k++; }
      if (e.fx === 'summon') flashEl($('rollBtn'), 'rcfx');
      if (e.fx === 'gold') flashEl($('goldRow'), 'rcfx');
      if (e.fx === 'syn') flashEl($('synBar'), 'rcfx');
      root.SFX.good && root.SFX.good();
    }, 650);
  };

  // ---------------------------------------------------------------- 신화석 웨이브
  U.stoneIntro = function (e) {
    const A = this.app, Rr = A.renderer; Rr._stoneT = 1e9; A.paused = true; this.dropHold && this.dropHold(); this.hideInfo && this.hideInfo();
    let ov = $('stoneIntro'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'stoneIntro';
    ov.innerHTML = `<div class="si-box"><div class="si-morph"><img class="cr" src="v3/img/obj/crystal.png" alt=""><i class="gm"></i><i class="fl"></i></div><b>신화석 웨이브!</b><span>몬스터를 <em>${e.max}마리</em> 넘게 놓치지 않으면 <em>신화석 +1</em></span><small>이번 웨이브는 놓쳐도 수정이 깎이지 않아요</small></div>`;
    $('stage').appendChild(ov);
    root.SFX.card && root.SFX.card(); if (root.HAPTIC) root.HAPTIC.play('select');
    setTimeout(() => { ov.classList.add('out'); }, 2300);
    setTimeout(() => { ov.remove(); Rr._stoneT = Rr.time; if (A.game && A.game.stoneWave) A.paused = false; }, 2650);   // 연출이 끝나면 길 끝 신화석이 톡 커지며 나타남
  };
  // 길 끝: 신화석 웨이브 동안 수정 대신 신화석(마젠타 마름모 · 금테 · 반짝 · 위에 '놓침 n/m')
  const patchCry = R0 => {
    if (!R0 || R0._stoneP) return; R0._stoneP = 1;
    const baseCry = R0.drawCrystal;
    R0.drawCrystal = function (c, game) {
      if (!game || !game.stoneWave) return baseCry.call(this, c, game);
      const [x, y] = this.cryPos(), T = this.time, k0 = this._stoneT != null ? Math.max(0, Math.min(1, (T - this._stoneT) / 0.6)) : 1, s = (0.6 + 0.4 * k0) * (1 + Math.sin(T * 3) * 0.04), cy = y - 46 + Math.sin(T * 2) * 3;
      c.save(); c.fillStyle = 'rgba(20,10,30,0.28)'; c.beginPath(); c.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2); c.fill();
      const gl = c.createRadialGradient(x, cy, 4, x, cy, 60); gl.addColorStop(0, 'rgba(255,140,255,0.45)'); gl.addColorStop(1, 'rgba(255,140,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, cy, 60, 0, Math.PI * 2); c.fill();
      c.translate(x, cy); c.scale(s, s); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -36); c.lineTo(30, 0); c.lineTo(0, 36); c.lineTo(-30, 0); c.closePath(); c.fillStyle = '#d86cff'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#181b3a'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffd23a'; c.stroke();
      c.beginPath(); c.moveTo(0, -28); c.lineTo(-20, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#f6c8ff'; c.fill();
      c.restore();
      for (let q = 0; q < 3; q++) { const ph = (T / 1.6 + q / 3) % 1; if (ph > 0.25) continue; const a = Math.sin(ph / 0.25 * Math.PI), px = x + [-22, 20, 2][q], py = cy + [-20, -6, -34][q], sz = 2 + a * 4; c.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; c.fillRect(px - sz, py - 1, sz * 2, 2); c.fillRect(px - 1, py - sz, 2, sz * 2); }
      const sw = game.stoneWave, t = `놓침 ${sw.leaks}/${sw.max}`; c.save(); c.font = '22px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#181b3a'; c.strokeText(t, x, cy - 50); c.fillStyle = sw.leaks > sw.max ? '#ff6a6a' : '#ffd8ff'; c.fillText(t, x, cy - 50); c.restore();
      if (k0 > 0 && k0 < 1) { c.save(); c.globalAlpha = (1 - k0) * 0.8; c.strokeStyle = '#ffd8ff'; c.lineWidth = 6; c.beginPath(); c.arc(x, cy, 40 + 60 * k0, 0, Math.PI * 2); c.stroke(); c.restore(); }
    };
  };
  { const tryC = () => { const A = root.App; if (A && A.renderer && A.renderer.drawCrystal) { patchCry(A.renderer); return true; } return false; }; if (!tryC()) { const iv = setInterval(() => { if (tryC()) clearInterval(iv); }, 150); } }

  // ---------------------------------------------------------------- 미니릴 소환: 소환 단추에서 그 칸으로 날아가 '뿅'(일반 회색 · 희귀 파랑 · 영웅 보라 — 등급이 높을수록 화려하게)
  U.reelFly = function (e) {
    const g = this.g, Rr = this.app.renderer, tw = g && g.tiles[e.i] && g.tiles[e.i].tower; if (!tw) return;
    const st = $('stage'), rb = $('rollBtn'); if (!st || !rb) return;
    const sr = st.getBoundingClientRect(), k = sr.width / 720, br = rb.getBoundingClientRect();
    const x0 = (br.left + br.width / 2 - sr.left) / k, y0 = (br.top + br.height * 0.35 - sr.top) / k, p = Rr.drawPos(g, e.i, tw), x1 = p[0], y1 = p[1] - 40;
    const dur = e.tier >= 3 ? 700 : e.tier === 2 ? 600 : 480;
    tw.flyUntil = Rr.time + dur / 1000;   // 도착할 때까지 캐릭터를 그리지 않음
    const mx = (x0 + x1) / 2 + (x1 > x0 ? -80 : 80), my = Math.min(y0, y1) - 160;
    const pt = q => { const u = 1 - q; return [u * u * x0 + 2 * u * q * mx + q * q * x1, u * u * y0 + 2 * u * q * my + q * q * y1]; };
    const kf = [0, 0.25, 0.5, 0.75, 1].map(q => { const [x, y] = pt(q); return { transform: `translate(${x}px, ${y}px) scale(${1 - q * 0.2})`, offset: q }; });
    const cls = e.tier >= 3 ? 'g3' : e.tier === 2 ? 'g2' : 'g1', n = e.tier >= 3 ? 7 : e.tier === 2 ? 5 : 3;
    for (let j = 0; j < n; j++) {
      const d = document.createElement('i'); d.className = 'sfly ' + cls + (j ? ' tail' : ' head'); d.style.setProperty('--s', (1 - j * 0.12).toFixed(2)); st.appendChild(d);
      const an = d.animate(kf, { duration: dur, delay: j * 38, easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'both' }); an.onfinish = () => d.remove();
    }
    setTimeout(() => {
      tw.flyUntil = 0; const col = e.tier >= 3 ? '#c08cff' : e.tier === 2 ? '#5aa8ff' : '#c9c4bd';
      Rr.ring(x1, y1 + 36, 30, col, 0.5, 6); Rr.ring(x1, y1 + 36, e.tier >= 2 ? 70 : 48, col, 0.7, 4); if (Rr.mergeFx) Rr.mergeFx(g, e.i, tw.tier);
      if (e.tier >= 3) { Rr.ring(x1, y1 + 36, 120, '#ffd8ff', 0.9, 3); Rr.flash = Math.max(Rr.flash || 0, 0.18); }
      if (root.HAPTIC) root.HAPTIC.play(e.tier >= 2 ? 'select' : 'tap');
    }, dur + 20);
  };
  // 장 습성 안내(첫 준비 시간 · 시너지 창에도)
  const HABN = { swarm: '떼', fast: '빠름', armor: '갑옷', shield: '방패', giant: '거대', fly: '하늘' };
  U.habText = function () { const g = this.g, H = g.habits(), good = [...new Set(H.flatMap(h => PR.P.habGood[h] || []))].filter(k => g.deck.includes(k)); return { hab: H.map(h => HABN[h]).join(' · '), good: good.map(k => FAMN[k]).join(' · ') }; };
  U.habToast = function () { if (!this.g || !this.g.prepOn) return; const T = this.habText(); this.toast(this.g.chapter + '장 몬스터 습성: ' + T.hab, '추천 계열: ' + (T.good || '—'), '맞는 계열을 주력으로 키우세요 · 위쪽 띠를 누르면 자세히', false, 3.2); };

  // ---------------------------------------------------------------- 알림
  const baseEv = U.onEvent;
  U.onEvent = function (e) {
    baseEv.call(this, e);
    const g = this.g; if (!g || !g.prepOn) return;
    const R = this.app.renderer, posOf = i => { const tw = g.tiles[i] && g.tiles[i].tower; return tw ? R.drawPos(g, i, tw) : null; };
    if (e.ev === 'feed') {
      const p = posOf(e.i);
      if (p) { if (e.res === 'gold') R.say('금화 +' + e.gold, '#ffd23a', p[0], p[1] - 130, 1.0, 26); else R.say((e.res === 'up' ? '' : '새 흔적 ') + PR.TR[e.k].n + ' ' + ROM[e.lv], TRC[e.k], p[0], p[1] - 130, 1.2, 26); R.ring(p[0], p[1] - 4, 44, TRC[e.k], 0.45, 6); }
      if (R.tpop) R.tpop[e.i] = { k: e.k, t: R.time };
      root.SFX.merge && root.SFX.merge(1);
    }
    if (e.ev === 'awkReady' && !this.app.bot) setTimeout(() => { if (this.g === g && !this.modalOpen()) this.prepCard(e.i); }, 700);
    if (e.ev === 'pmerge' && !e.awk) { const p = posOf(e.i); if (p) { R.say('★'.repeat(e.g) + ' ' + GN[e.g] + '!', GCOL[e.g], p[0], p[1] - 150, 1.3, e.g >= 3 ? 32 : 28); R.ring(p[0], p[1] - 4, 60, GCOL[e.g], 0.6, 8); if (e.g >= 3) R.ring(p[0], p[1] - 4, 110, GCOL[e.g], 0.9, 5); }
      if (e.g === 3) R.banner('영웅 탄생!', '#d9a8ff'); if (e.jump) R.banner('행운의 합치기! 두 등급 ↑', '#ffe14a'); if (e.lost) this.toast('흔적 칸이 모자라요', '레벨이 낮은 흔적 ' + e.lost + '개는 사라졌어요', '', true, 1.4); }
    if (e.ev === 'mergeNo') this.toast('아직 못 합쳐요', e.why, '', true, 1.6);
    if (e.ev === 'rcOffer' && !this.app.bot) setTimeout(() => { if (this.g === g && g.rcOffer && !this.modalOpen()) this.rcCard(); }, 1200);
    if (e.ev === 'rcPick') this.rcApplyFx(e);
    if (e.ev === 'syn') {
      flashEl($('synBar'), e.up ? 'synup' : 'syndown');
      if (e.up) { R.banner('계열 시너지 ' + e.step + '단계!', '#8fd0ff'); this.toast('계열 시너지 ' + e.step + '단계', PR.SYN_TXT[e.step - 1], '모든 아군 · 위쪽 띠를 누르면 자세히', false, 1.8); }
      else this.toast('계열 시너지 ' + (e.step ? e.step + '단계로 내려감' : '꺼짐'), e.step ? PR.SYN_TXT[e.step - 1] : '서로 다른 계열이 줄었어요', '', true, 1.5);
    }
    if (e.ev === 'capFull') { this.toast('아군 한도 ' + e.cap + '명', '먹여서 자리를 만드세요', '캐릭터를 다른 캐릭터에 끌어 놓기', true, 1.5); root.SFX.error && root.SFX.error(); flashEl($('synBar'), 'rcfx'); }
    if (e.ev === 'luckSummon') { R.banner(e.tier >= 3 ? '영웅 소환!' : '희귀 소환!', e.tier >= 3 ? '#d9a8ff' : '#8fd0ff'); const p = posOf(e.i); if (p) { R.ring(p[0], p[1] - 40, 60, e.tier >= 3 ? '#c08cff' : '#5aa8e8', 0.9, 8); if (R.mergeFx) R.mergeFx(g, e.i, g.tiles[e.i].tower.tier); } root.SFX.jackpot && root.SFX.jackpot(); }
    if (e.ev === 'stoneWave') this.stoneIntro(e);
    if (e.ev === 'stoneLeak') { R.say('놓침 ' + e.leaks + '/' + e.max, e.leaks > e.max ? '#ff6a6a' : '#ffb0e0', e.x, e.y - 40, 0.9, 24); if (e.leaks === e.max + 1) this.toast('신화석 웨이브 실패…', '몬스터를 ' + e.max + '마리 넘게 놓쳤어요', '수정은 그대로 · 판은 계속돼요', true, 2); }
    if (e.ev === 'mythStone' && e.why === '신화석 웨이브') { R.banner('신화석 획득!', '#e08cff'); const cp = R.cryPos ? R.cryPos() : null; if (cp) { R.ring(cp[0], cp[1] - 40, 70, '#e08cff', 1, 8); R.ring(cp[0], cp[1] - 40, 130, '#ffd8ff', 1.2, 4); } root.SFX.jackpot && root.SFX.jackpot(); }
    if (e.ev === 'prep' && e.stoneNext) setTimeout(() => this.toast('다음은 신화석 웨이브!', '몬스터를 ' + PR.P.stoneLeak + '마리 넘게 놓치지 않으면 신화석 +1', '실패해도 수정은 안 깎여요', false, 2.4), 2300);
    if (e.ev === 'reelPend') { this.toast('미니릴', '계열을 먼저 고르세요', '소환 단추 자리에서 골라요', true, 1.2); }
    if (e.ev === 'reelLunch') { R.banner('도시락 +' + e.v + ' 소환!', '#ffb04a'); }
    if (e.ev === 'reelFly') this.reelFly(e);
    if (e.ev === 'feed' && R.ghosts && root.GEOM) { const a = root.GEOM.tiles[e.a] && root.GEOM.tiles[e.a].tower, b = root.GEOM.tiles[e.i] && root.GEOM.tiles[e.i].tower; if (a && b) R.ghosts.push({ type: e.typeA, tier: e.tierA, x: a[0], y: a[1] + root.GEOM.CFG.cell * 0.3, tx: b[0], ty: b[1] + root.GEOM.CFG.cell * 0.3, t: R.time, life: 0.32 }); }
    if (e.ev === 'prep' && e.round <= 1) setTimeout(() => this.habToast(), 2600);
    if (e.ev === 'shieldHit' && Math.random() < 0.5) R.say('막음', '#8fd8ff', e.x, e.y, 0.4, 16);
    if (e.ev === 'tproc') { const col = TRC[e.k]; R.ring(e.x, e.y, 16, col, 0.35, 4); const seen = (g._trSeen = g._trSeen || {}); if (!seen[e.k]) { seen[e.k] = 1; R.say(PR.TR[e.k].n + '!', col, e.x, e.y - 40, 1.6, 30); if (!this.app.bot && !R.pairHint) this.toast('흔적 ' + PR.TR[e.k].n + ' 발동', PR.TR[e.k].d(1).replace(/^맞힐 때 \d+%로 /, '맞히면 가끔 '), FAMN[e.k] + ' 계열을 먹이면 생기는 보석이에요', false, 1.8); } else if (Math.random() < 0.35) R.say(PR.TR[e.k].n, col, e.x, e.y - 18, 0.55, 17); }   // [v4] 판마다 흔적이 처음 터지면 이름 · 효과를 크게(보석 이름을 플레이 중에 익히게)
    if (e.ev === 'mythStone' && e.n > 0) this.toast('신화석 +' + e.n, e.why || '', '전설 2개를 신화로 합칠 때 써요', false, 1.6);
    if (e.ev === 'lock') { this.toast(e.on ? '🔒 잠금' : '잠금 풀림', e.on ? '먹이로 쓰이지 않아요(같은 그림 합치기는 돼요)' : '이제 먹이로 쓸 수 있어요', '', false, 1.4); if (this.infoI === e.i && !$('infoBox').hidden) this.showInfo(e.i); }
    if (e.ev === 'awaken') R.banner('각성 ' + ['Ⅰ', 'Ⅱ', 'Ⅲ'][e.s] + '!', '#ff9ad0');
    if (e.ev === 'battle' && !e.stone) { this.toast(e.round + ' 웨이브', e.boss ? '보스 등장!' : '전투 시작!', '전투 중에도 소환 · 합치기 · 먹이기는 돼요', false, 1.6); this.hideInfo && this.hideInfo(); }
    if (e.ev === 'prep') { this.toast(e.round + ' 웨이브 끝!', '금화 +' + (e.pay + e.interest), `웨이브 보상 ${e.pay} · 이자 ${e.interest} · 준비 ${PR.P.prepTime}초`, false, 2.2); root.SFX.good && root.SFX.good(); }
  };

  // ---------------------------------------------------------------- 규칙 카드(첫 판) · 튜토리얼 끄기
  const baseIntro = U.labIntro;
  U.labIntro = function (back) {
    if (!on()) return baseIntro.call(this, back);
    const R = ['<b>똑같은 캐릭터 2명</b>을 끌어서 겹치면 <b>합치기</b> → 한 등급 위 캐릭터(머리 위 <b>별 +1</b>). 짝이 있으면 별판이 <b>초록으로 빛나고 ▲</b>가 떠요.',
      '<b>다른 캐릭터</b>에 놓으면 <b>먹이기</b> → 받는 쪽 발판에 그 계열 <b>흔적 보석</b>(화상 · 얼음 · 튐 …). 보석 옆 숫자 = 단계 1→2→3. 놓은 캐릭터는 사라져요.',
      '등급 = 발판 색 + 별: 일반 <span class="pc-stars g1">★</span> · 희귀 <span class="pc-stars g2">★★</span> · 영웅 <span class="pc-stars g3">★★★</span> · 전설 <span class="pc-stars g4">★★★★</span> · 신화 <span class="pc-stars g5">★★★★★</span>',
      `웨이브가 끝나면 <b>준비 ${P.prepTime}초</b>(자리 옮기기는 이때만). 금화 보상 + 이자. 캐릭터를 누르면 공격력 · 흔적이 보여요.`];
    const m = this.open(`<div class="mbox labrule"><div class="lr-tag">준비 · 전투 모드</div><h2>마블 디펜스 3</h2><ol class="howto">${R.map(s => `<li>${s}</li>`).join('')}</ol><div class="ss-trs lr-trs">${(this.g ? this.g.deck : Object.keys(PR.TR)).filter(k => PR.TR[k]).map(k => `<span>${trIco(k)}<b>${PR.TR[k].n}</b><small>${FAMN[k]} 계열을 먹이면 · ${PR.TR[k].d(1)}</small></span>`).join('')}</div><div class="btns"><button class="btn green" data-act="go">${back ? '계속하기' : '시작!'}</button></div></div>`, 'labrule');
    m.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; root.SFX.click && root.SFX.click(); this.close(); if (back) back(); else { this.app.paused = false; if (!this.app.hold) root.SFX.music('battle'); } };
  };

  // ---------------------------------------------------------------- 봇(?qa=bot)
  const baseBot = root.LABBOT;
  root.LABBOT = g => (g && g.prepOn ? PR.bot(g) : baseBot && baseBot(g));

  // ---------------------------------------------------------------- 판 위 그리기 도우미(별 · 흔적 보석 · 말풍선)
  const TIERS = GR.TIER_OF;
  const starPath = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); };
  function starRow(R, c, x0, y, n, r, gap, pop) {
    const col = GCOL[Math.max(1, Math.min(5, n))], s = pop || 1;
    for (let k = 0; k < n; k++) { const x = x0 + k * gap; c.lineJoin = 'round'; starPath(c, x, y, r * s); c.lineWidth = 4.5; c.strokeStyle = '#181b3a'; c.stroke(); c.fillStyle = col; c.fill(); starPath(c, x - r * 0.15, y - r * 0.2, r * 0.38 * s); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill(); }
  }
  // 흔적 보석: 계열 색 원 + 흔적 그림(화상 불꽃 · 얼음 눈송이 · 저주 방울 · 빨라짐 » · 튐 번개 · 한 번 더 2 · 공속 칼) + 아래 점(Ⅰ~Ⅲ)
  function trGem(c, x, y, k, lv, s) {
    s = s || 1; const r = 11 * s, O = '#181b3a';
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(0, 0, r + 2.5, 0, Math.PI * 2); c.fillStyle = O; c.fill();
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = TRC[k]; c.fill();
    c.fillStyle = O; c.strokeStyle = O; c.lineWidth = 2.2 * s; c.lineCap = 'round'; c.lineJoin = 'round'; const u = r / 11;
    if (k === 'fire') { c.beginPath(); c.moveTo(0, -7 * u); c.quadraticCurveTo(6 * u, -1 * u, 4 * u, 4 * u); c.quadraticCurveTo(2 * u, 7 * u, 0, 7 * u); c.quadraticCurveTo(-5 * u, 6 * u, -4.5 * u, 2 * u); c.quadraticCurveTo(-4 * u, -2 * u, 0, -7 * u); c.fill(); }
    else if (k === 'ice') { for (let q = 0; q < 3; q++) { const a = q * Math.PI / 3; c.beginPath(); c.moveTo(Math.cos(a) * 7 * u, Math.sin(a) * 7 * u); c.lineTo(-Math.cos(a) * 7 * u, -Math.sin(a) * 7 * u); c.stroke(); } }
    else if (k === 'corrode') { c.beginPath(); c.moveTo(0, -7 * u); c.quadraticCurveTo(6 * u, 1 * u, 0, 6 * u); c.quadraticCurveTo(-6 * u, 1 * u, 0, -7 * u); c.fill(); }
    else if (k === 'gatling') { for (const dx of [-3, 3]) { c.beginPath(); c.moveTo((dx - 3) * u, -5 * u); c.lineTo((dx + 2) * u, 0); c.lineTo((dx - 3) * u, 5 * u); c.stroke(); } }
    else if (k === 'bolt') { c.beginPath(); c.moveTo(2 * u, -7 * u); c.lineTo(-4 * u, 1 * u); c.lineTo(0, 1 * u); c.lineTo(-2 * u, 7 * u); c.lineTo(4 * u, -1 * u); c.lineTo(0, -1 * u); c.closePath(); c.fill(); }
    else if (k === 'combo') { c.font = Math.round(15 * u) + 'px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×2', 0, 1 * u); }
    else if (k === 'light') { c.beginPath(); c.moveTo(-5 * u, 5 * u); c.lineTo(5 * u, -5 * u); c.stroke(); c.beginPath(); c.moveTo(-5 * u, 1 * u); c.lineTo(-1 * u, 5 * u); c.stroke(); }
    // 레벨 점(Ⅰ~Ⅲ): 아래 테두리에 박힘
    { const bx = r * 0.98, by = r * 0.9, col = lv >= 3 ? '#ffd23a' : lv === 2 ? '#e6ecff' : '#d9a066';   // 단계 배지 Ⅰ 구리 · Ⅱ 은 · Ⅲ 금(점은 작아 못 센다 — 5차 인지 테스트)
      c.beginPath(); c.arc(bx, by, 10, 0, Math.PI * 2); c.fillStyle = O; c.fill(); c.beginPath(); c.arc(bx, by, 8, 0, Math.PI * 2); c.fillStyle = col; c.fill();
      c.fillStyle = O; c.font = '15px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '16px Disp, Jua, sans-serif'; c.fillText(String(Math.max(1, Math.min(3, lv))), bx, by + 1); }
    c.restore();
  }
  function bubble(R, c, bx, by, w, h, tipX, col) {
    c.fillStyle = '#181b3a'; R.rr(c, bx - 3, by - 3, w + 6, h + 6, 14); c.fill();
    if (tipX > -900) { c.beginPath(); c.moveTo(tipX - 11, by + h + 2); c.lineTo(tipX + 11, by + h + 2); c.lineTo(tipX, by + h + 16); c.closePath(); c.fill(); }
    c.fillStyle = col; R.rr(c, bx, by, w, h, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,0.12)'; R.rr(c, bx + 4, by + 3, w - 8, h * 0.4, 9); c.fill();
  }
  // 끌어서 다른 캐릭터 위에 올렸을 때 말풍선: 합치기 결과(다음 등급 그림 · 별) / 먹이기 결과(흔적 보석) — 프레임 맨 위(어둡게 덮는 층 위)
  // 끌어서 다른 캐릭터 위에 올렸을 때 미리보기: 판 위쪽 고정 자리(슬롯바운드 흡수 창처럼) · 얼굴 그림으로 '누가 + 누가 = 무엇' / '누가 → 누구 + 흔적'
  function dragBubble(R, c, game) {
    const d = R.drag; if (!d || d.from == null || d.fx == null || !game.tiles[d.from].tower) return;
    let ti = d.target; if (ti == null) { let bd = 70; for (const q of game.towersList()) { if (q.i === d.from || game.pairKind(d.from, q.i) === 'feed') continue; const pp = R.drawPos(game, q.i, q.tower), dd = Math.hypot(pp[0] - d.fx, pp[1] - d.fy); if (dd < bd) { bd = dd; ti = q.i; } } }
    if (ti == null) return;
    const tw = game.tiles[ti].tower, A = game.tiles[d.from].tower, T = R.time; if (!tw) return;
    const gA = GRADE[A.tier] || 1, gB = GRADE[tw.tier] || 1, k = game.pairKind(d.from, ti);
    { const pp = R.drawPos(game, ti, tw), b = 0.5 + 0.5 * Math.sin(T * 9); c.save(); c.strokeStyle = 'rgba(255,255,255,' + (0.7 + 0.3 * b) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(pp[0], pp[1] - 4, 44 + 3 * b, 15 + b, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
    const w = 600, h = 112, bx = 360 - w / 2, by = Math.max(130, ((root.GEOM && root.GEOM.boardRect) ? root.GEOM.boardRect.y : 400) - h - 150);   // 위쪽 띠 바로 아래(판 · 손가락을 가리지 않게)
    const merge = k === 'merge' || k === 'awk', I = merge ? game.mergeInfo(d.from, ti) : game.feedInfo(d.from, ti);
    const col = merge ? (I.block ? '#b8261a' : GDK[I.ng]) : '#2e3366';
    c.save(); c.globalAlpha = 0.97; bubble(R, c, bx, by, w, h, -999, col); c.globalAlpha = 1;
    const pic = (type, tier, x, s) => { const im = R.allyPic(type, tier); if (!im) return; const hh = s * im.naturalHeight / im.naturalWidth; c.drawImage(im, x - s / 2, by + h - 14 - hh * 0.92, s, hh); };
    const tag = (x, gg) => starRow(R, c, x - (gg - 1) * 7, by + h - 12, gg, 6.5, 14);
    c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    if (merge) {
      pic(A.type, A.tier, bx + 56, 76); tag(bx + 56, gA); pic(tw.type, tw.tier, bx + 148, 76); tag(bx + 148, gB);
      c.font = '30px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('+', bx + 102, by + 62); c.fillText('=', bx + 196, by + 62);
      if (I.block) { c.textAlign = 'left'; c.font = '26px Disp, Jua, sans-serif'; c.fillStyle = '#fff'; c.fillText('아직 못 합쳐요', bx + 226, by + 44); c.font = '18px Disp, Jua, sans-serif'; c.fillStyle = '#ffd0c8'; wrapTxt(c, I.block, bx + 226, by + 74, w - 240, 22); }
      else {
        pic(tw.type, TIERS[I.ng], bx + 262, 92); tag(bx + 262, I.ng);
        c.textAlign = 'left'; c.font = '28px Disp, Jua, sans-serif'; c.fillStyle = '#fff'; c.fillText(I.awk ? '각성!' : '합치기!', bx + 322, by + 42);
        c.font = '22px Disp, Jua, sans-serif'; c.fillStyle = GCOL[I.ng]; c.fillText(I.awk ? '각성 카드 3장 중 1장' : (GN[I.ng] + ' ' + nameOf({ type: tw.type, tier: TIERS[I.ng] })), bx + 322, by + 72);
        c.font = '17px Disp, Jua, sans-serif'; c.fillStyle = '#d8dcff'; c.fillText(I.awk ? '' : ('흔적 ' + I.tr.length + '개 함께' + (I.lost.length ? ' · ' + I.lost.length + '개는 칸이 모자라 사라짐' : '') + (I.stone ? ' · 신화석 ' + I.stone : '')), bx + 322, by + 98);
      }
    } else {
      pic(A.type, A.tier, bx + 56, 76); tag(bx + 56, gA);
      c.font = '30px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe14a'; c.fillText('→', bx + 106, by + 62);
      pic(tw.type, tw.tier, bx + 156, 76); tag(bx + 156, gB);
      trGem(c, bx + 236, by + 50, I.k, I.kind === 'max' ? I.lv : I.to, 1.7);
      const T2 = PR.TR[I.k]; c.textAlign = 'left';
      c.font = '26px Disp, Jua, sans-serif'; c.fillStyle = '#ffe14a'; c.fillText('먹이기', bx + 272, by + 40); c.font = '17px Disp, Jua, sans-serif'; c.fillStyle = '#c9cdf5'; c.fillText('(' + FAMN[A.type] + ' 계열 → 흔적)', bx + 362, by + 40);
      c.font = '22px Disp, Jua, sans-serif'; c.fillStyle = '#fff';
      c.fillText(I.kind === 'up' ? "'" + T2.n + "' " + ROM[I.lv] + ' → ' + ROM[I.to] : I.kind === 'empty' ? "새 흔적 '" + T2.n + "' " + ROM[I.to] : I.kind === 'max' ? T2.n + ' 최대 → 금화 +' + I.gold : '흔적 칸 가득 → 고르기', bx + 272, by + 70);
      c.font = '17px Disp, Jua, sans-serif'; c.fillStyle = gA > gB ? '#ffb0a0' : '#c9cdf5'; c.fillText(gA > gB ? '더 센 캐릭터가 사라져요!' : '끌고 있는 캐릭터는 사라지고 흔적이 돼요', bx + 272, by + 96);
    }
    c.restore();
  }
  // 첫 짝 안내: A → B 점선 화살표 + 오가는 손가락(4초 · 둘 중 하나가 사라지면 끝)
  function pairHintDraw(R, c, game) {
    const h = R.pairHint, k = (R.time - h.t) / 4.5, A = game.tiles[h.a] && game.tiles[h.a].tower, B = game.tiles[h.b] && game.tiles[h.b].tower;
    if (k > 1 || !A || !B || A.type !== B.type || A.tier !== B.tier) { R.pairHint = null; return; }
    const pa = R.drawPos(game, h.a, A), pb = R.drawPos(game, h.b, B), ax = pa[0], ay = pa[1] - 50, bx = pb[0], by = pb[1] - 50, al = Math.min(1, (1 - k) * 4);
    c.globalAlpha = al; c.lineCap = 'round'; c.setLineDash([14, 10]); c.lineDashOffset = -R.time * 40;
    const mx = Math.max(200, Math.min(520, (ax + bx) / 2)), my = Math.max(150, Math.min(ay, by) - 70);
    c.strokeStyle = '#181b3a'; c.lineWidth = 11; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.stroke();
    c.strokeStyle = '#5be05b'; c.lineWidth = 6; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.stroke(); c.setLineDash([]);
    const q = (R.time * 0.8) % 1, u = 1 - q, hx = u * u * ax + 2 * u * q * mx + q * q * bx, hy = u * u * ay + 2 * u * q * my + q * q * by;
    c.fillStyle = '#ffffff'; c.strokeStyle = '#181b3a'; c.lineWidth = 4; c.beginPath(); c.arc(hx, hy, 15, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#181b3a'; c.font = '18px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('☝', hx, hy + 1);
    for (const [x, y] of [[ax, ay + 46], [bx, by + 46]]) { const b = 0.5 + 0.5 * Math.sin(R.time * 9); c.strokeStyle = 'rgba(91,224,91,' + (0.6 + 0.4 * b) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, 46 + 3 * b, 16 + b, 0, 0, Math.PI * 2); c.stroke(); }
    { const tx = mx, ty2 = my - 18; c.font = '24px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw2 = c.measureText('똑같은 캐릭터! 끌어서 겹치기').width + 30;
      c.fillStyle = '#181b3a'; R.rr(c, tx - tw2 / 2 - 3, ty2 - 21, tw2 + 6, 42, 14); c.fill(); c.fillStyle = '#2e8a32'; R.rr(c, tx - tw2 / 2, ty2 - 18, tw2, 36, 12); c.fill(); c.fillStyle = '#fff'; c.fillText('똑같은 캐릭터! 끌어서 겹치기', tx, ty2 + 1); }
    c.globalAlpha = 1;
  }
  function wrapTxt(c, s, x, y, w, lh) { const words = s.split(' '); let line = '', yy = y; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > w && line) { c.fillText(line, x, yy); line = wd; yy += lh; } else line = tt; } if (line) c.fillText(line, x, yy); }

  // ---------------------------------------------------------------- 머리 위 표시(fx3 drawAlly · lvBadge 위에)
  const RP = root.V3VIEW && root.V3VIEW.Renderer ? root.V3VIEW.Renderer.prototype : null;
  const patchR = R => {
    if (!R || R._prep) return; R._prep = 1; R.tpop = R.tpop || {};
    const baseDraw = R.drawAlly, baseBadge = R.lvBadge;
    // 한 프레임 동안 '합칠 짝'(밝게 · 발밑 고리) = 같은 그림만(먹이기 대상은 끌어 올렸을 때 말풍선으로)
    const baseFrame = R.frame; if (baseFrame) R.frame = function (game, dt, ui) { if (game && game.prepOn) game._mateOnly = true; let r; try { r = baseFrame.call(this, game, dt, ui); } finally { if (game) game._mateOnly = false; } if (game && game.prepOn && this.drag) { const c = this.ctx; c.save(); dragBubble(this, c, game); c.restore(); } if (game && game.prepOn && this.pairHint && !this.drag) { const c = this.ctx; c.save(); pairHintDraw(this, c, game); c.restore(); } return r; };
    R.drawAlly = function (c, game, t, hi) {
      const tw = t.tower, T = this.time;
      // 미니릴 · 등급 운으로 나온 캐릭터: 4초 동안 빛기둥 + 'NEW!'(몸 뒤 기둥 · 위 글씨)
      const nk = tw && tw.newT != null && game ? (game.t - tw.newT) : 99, newOn = nk >= 0 && nk < 4;
      let px = null;
      if (newOn) { px = this.drawPos(game, t.i, tw); const a = nk < 3 ? 1 : 4 - nk, col = (GRADE[tw.tier] || 1) >= 3 ? '200,140,255' : (GRADE[tw.tier] || 1) === 2 ? '120,200,255' : '255,220,120';
        const gr = c.createLinearGradient(0, px[1] - 170, 0, px[1]); gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + col + ',' + (0.55 * a).toFixed(2) + ')');
        c.save(); c.fillStyle = gr; c.fillRect(px[0] - 34, px[1] - 170, 68, 170); c.strokeStyle = 'rgba(' + col + ',' + (0.9 * a).toFixed(2) + ')'; c.lineWidth = 4; c.beginPath(); c.ellipse(px[0], px[1] - 4, 40 + Math.sin(T * 8) * 3, 14, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
      if (tw && tw.flyUntil && T < tw.flyUntil) return;
      const pg = game && game.prepOn && tw, gg = tw ? (GRADE[tw.tier] || 1) : 1;
      // 발판(등급 색 원판) — 그림자 위 · 캐릭터 아래. 전설 · 신화는 테두리가 빛남
      if (pg) { const p0 = this.drawPos(game, t.i, tw), x = p0[0], y = p0[1] - 4, dr = this.drag && this.drag.from === t.i;
        if (!dr) { c.save(); c.fillStyle = '#181b3a'; c.beginPath(); c.ellipse(x, y + 2, 41, 15, 0, 0, Math.PI * 2); c.fill();
          const gr = c.createLinearGradient(0, y - 12, 0, y + 14); gr.addColorStop(0, GCOL[gg]); gr.addColorStop(1, GDK[gg]); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, 37, 12, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(x - 6, y - 4, 20, 4, 0, 0, Math.PI * 2); c.fill();
          if (gg >= 4) { const b = 0.5 + 0.5 * Math.sin(T * 4 + t.i); c.strokeStyle = gg >= 5 ? 'rgba(255,220,120,' + (0.6 + 0.4 * b) + ')' : 'rgba(255,255,255,' + (0.5 + 0.4 * b) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 39, 13, 0, 0, Math.PI * 2); c.stroke(); }
          c.restore(); } }
      this._ptw = pg ? tw : null; this._pg = game;
      try { baseDraw.call(this, c, game, t, hi); } finally { this._ptw = null; }
      // 발밑 흔적 보석(계열 색 · 그림 · 아래 점 = 흔적 레벨) — 발판 앞
      if (pg && tw.tr.length && !(this.drag && this.drag.from === t.i)) { const p0 = this.drawPos(game, t.i, tw), n = tw.tr.length, w = 33, x0 = p0[0] - (n - 1) * w / 2 - 4, y0 = p0[1] - 16, tp = this.tpop && this.tpop[t.i];   // 발판 앞면에 가로로(아래 줄 별판과 안 겹치는 높이 — 2차 인지 테스트)
        c.save(); c.fillStyle = 'rgba(24,27,58,0.7)'; this.rr(c, x0 - 15, y0 - 14, (n - 1) * w + 34, 32, 13); c.fill(); c.restore();
        for (let k = 0; k < n; k++) { const q = tw.tr[k], pk = tp && tp.k === q.k ? Math.max(0, 1 - (T - tp.t) / 0.5) : 0; trGem(c, x0 + k * w, y0, q.k, q.lv, 0.92 + pk * 0.6); } }
      if (newOn) { const a = nk < 3 ? 1 : 4 - nk, b = Math.abs(Math.sin(T * 6)) * 6; c.save(); c.globalAlpha = a; c.font = '24px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#181b3a'; c.strokeText('NEW!', px[0], px[1] - 150 - b); c.fillStyle = '#ffe14a'; c.fillText('NEW!', px[0], px[1] - 150 - b); c.restore(); }
    };
    // 몬스터 상태 표식: 화상(불꽃) · 얼음 칸(1~4, 5칸이면 얼어붙음) · 저주 칸 — 흔적 · 메인 효과가 눈에 보이게
    const baseMon = R.drawMonster;
    if (baseMon && !R._pmon) { R._pmon = 1; R.drawMonster = function (c, game, m) {
      baseMon.call(this, c, game, m); if (!game || m.kind === 'truck') return;
      const T = this.time, x = m.x, y = m.y, sz = m.boss ? 124 : 58, top = y - sz * 0.95;
      c.save();
      if (m.burn && game.t < m.burn.until) for (let k = 0; k < 3; k++) { const ph = (T * 2.2 + k / 3) % 1, fx = x + (k - 1) * 10, fy = y - sz * 0.35 - ph * 22, r = 6 * (1 - ph); c.globalAlpha = 0.9 * (1 - ph); c.fillStyle = k === 1 ? '#ffd23a' : '#ff6a2a'; c.beginPath(); c.arc(fx, fy, r + 2, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
      const pip = (n, max, col, yy) => { const w = 9, x0 = x - (max * w) / 2; for (let k = 0; k < max; k++) { c.fillStyle = '#181b3a'; c.fillRect(x0 + k * w, yy, w - 2, 7); if (k < n) { c.fillStyle = col; c.fillRect(x0 + k * w + 1, yy + 1, w - 4, 5); } } };
      if (m.shield > 0) { for (let k = 0; k < m.shield; k++) { const sx = x - (m.shield - 1) * 7 + k * 14, sy = top - 26; c.fillStyle = '#181b3a'; c.beginPath(); c.moveTo(sx, sy - 7); c.lineTo(sx + 6, sy - 4); c.lineTo(sx + 5, sy + 3); c.lineTo(sx, sy + 7); c.lineTo(sx - 5, sy + 3); c.lineTo(sx - 6, sy - 4); c.closePath(); c.fill(); c.fillStyle = '#8fd8ff'; c.beginPath(); c.moveTo(sx, sy - 5); c.lineTo(sx + 4, sy - 3); c.lineTo(sx + 3, sy + 2); c.lineTo(sx, sy + 5); c.lineTo(sx - 3, sy + 2); c.lineTo(sx - 4, sy - 3); c.closePath(); c.fill(); } }
      if (m.fly) { const fl = Math.sin(T * 14 + m.id) * 0.35; for (const sd of [-1, 1]) { c.save(); c.translate(x + sd * sz * 0.34, y - sz * 0.55); c.rotate(sd * (0.5 + fl)); c.fillStyle = '#ffffff'; c.strokeStyle = '#181b3a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(sd * 9, 0, 11, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); } }
      if (m.hab === 'fast') { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2.5; for (let k = 0; k < 3; k++) { const ly = y - sz * (0.25 + k * 0.17), lx = x + (m.dir < 0 ? 1 : -1) * (sz * 0.38 + (T * 60 + k * 9) % 14); c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + (m.dir < 0 ? 1 : -1) * 12, ly); c.stroke(); } }
      if (m.frz > 0) pip(m.frz, 5, '#7fd8ff', top - 10);
      if (m.cor > 0) pip(Math.min(m.cor, 6), Math.max(3, Math.min(6, m.cor)), '#c07aff', top - (m.frz > 0 ? 20 : 10));
      c.restore();
    }; }
    R.lvBadge = function (c, x, y, g, age, seed) {
      const tw = this._ptw; if (!tw) return;   // [2026-11-30 사용자] 실시간 모드도 머리 위 'Lv.1~MAX'(= 등급) 글씨를 지움 — 등급은 캐릭터 테두리 색으로
      const GT = { 1: '#ffffff', 2: '#8fd0ff', 3: '#d9a8ff', 4: '#ffc35a', 5: '#ff7a8a' }, OUT = '#181b3a';
      let lift = 0; if (age >= 0 && age < 0.4) lift = -Math.sin(age / 0.4 * Math.PI) * 10;
      // [2026-12-01 v4] 머리 위 = 별(등급 · 합칠 때마다 +1). 별이 튀어 오르며 바뀜 · 신화는 각성 수만큼 금 마름모
      const ty = y + lift + 4;   // 별판을 조금 내림(위 줄 발판과 덜 겹치게)
      c.save(); c.font = '24px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      const sw = 19, sx0 = x - (g - 1) * sw / 2;
      c.fillStyle = 'rgba(24,27,58,0.95)'; this.rr(c, sx0 - 15, ty - 14, (g - 1) * sw + 30, 28, 14); c.fill();
      starRow(this, c, x - (g - 1) * sw / 2, ty, g, 10.5, sw, age >= 0 && age < 0.6 ? 1 + Math.sin(age / 0.6 * Math.PI) * 0.5 : 1);
      if (g >= 5 && tw.awk && tw.awk.length) for (let k = 0; k < tw.awk.length; k++) { const dx = x + (k - (tw.awk.length - 1) / 2) * 14, dy = ty - 20; c.fillStyle = OUT; c.beginPath(); c.moveTo(dx, dy - 8); c.lineTo(dx + 7, dy); c.lineTo(dx, dy + 8); c.lineTo(dx - 7, dy); c.closePath(); c.fill(); c.fillStyle = '#ffe14a'; c.beginPath(); c.moveTo(dx, dy - 5); c.lineTo(dx + 4.5, dy); c.lineTo(dx, dy + 5); c.lineTo(dx - 4.5, dy); c.closePath(); c.fill(); }
      // 짝이 판에 있으면(같은 그림 · 합칠 수 있음) 별 오른쪽에 다음 등급 색 ⇧가 통통
      const pg2 = this._pg; let mate = false;
      if (pg2 && !this.drag && g < 5 || (pg2 && !this.drag && g >= 5 && tw.awk.length < 3)) { for (const q of pg2.towersList()) if (q.tower !== tw && q.tower.type === tw.type && q.tower.tier === tw.tier) { const ai = pg2.tiles.findIndex(z => z.tower === tw); if (ai >= 0 && !pg2.mergeBlock(q.i, ai)) { mate = true; break; } } }
      if (mate) { const b = 0.5 + 0.5 * Math.sin(this.time * 6), up = Math.abs(Math.sin(this.time * 5)) * 4;   // 합칠 짝 있음 = 별판 테두리 초록 깜빡 + 별판 위 가운데 초록 화살표(별 줄 옆에 두면 별로 셈 — 3 · 4 · 6차 인지 테스트)
        c.lineWidth = 4; c.strokeStyle = 'rgba(91,224,91,' + (0.55 + 0.45 * b).toFixed(2) + ')'; this.rr(c, sx0 - 17, ty - 16, (g - 1) * sw + 34, 32, 16); c.stroke();
        const ax = sx0 - 24, ay = ty - 14 - up; c.beginPath(); c.moveTo(ax, ay - 11); c.lineTo(ax + 12, ay + 3); c.lineTo(ax - 12, ay + 3); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = OUT; c.stroke(); c.fillStyle = '#5be05b'; c.fill(); }
      // [v4] 판에서 세기 1위(초당 피해 계산값) = 별판 오른쪽 위 금색 '1위' 표 — 누가 좋은지 판 위에서 바로(9차 인지 테스트)
      if (pg2 && !this.drag && pg2.towersList().length >= 3) { if (pg2._topT == null || pg2.t - pg2._topT > 0.5) { pg2._topT = pg2.t; let best = null, bd = -1; for (const q of pg2.towersList()) { const d = pg2.statOf(q.i).dps; if (d > bd) { bd = d; best = q.tower.id; } } pg2._topId = best; }
        if (pg2._topId === tw.id) { const tx = x, tyy = ty - 26; c.fillStyle = OUT; this.rr(c, tx - 20, tyy - 12, 40, 24, 10); c.fill(); c.fillStyle = '#ffd23a'; this.rr(c, tx - 18, tyy - 10, 36, 20, 8); c.fill(); c.fillStyle = OUT; c.font = '16px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1위', tx, tyy + 1); c.textBaseline = 'alphabetic'; } }
      if (tw.awkReady) {
        const b = Math.abs(Math.sin(this.time * 5)) * 6, cx = x, cy = ty - 34 - b, col = '#ff9ad0';
        c.beginPath(); c.moveTo(cx - 6, cy + 13); c.lineTo(cx + 6, cy + 13); c.lineTo(cx, cy + 21); c.closePath(); c.fillStyle = OUT; c.fill();
        c.beginPath(); c.arc(cx, cy, 15, 0, Math.PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(cx, cy, 12.5, 0, Math.PI * 2); c.fillStyle = col; c.fill();
        c.fillStyle = OUT; if (tw.awkReady) { this.star(c, cx, cy, 8, OUT); } else { c.beginPath(); c.moveTo(cx, cy - 8); c.lineTo(cx + 7, cy); c.lineTo(cx + 3, cy); c.lineTo(cx + 3, cy + 7); c.lineTo(cx - 3, cy + 7); c.lineTo(cx - 3, cy); c.lineTo(cx - 7, cy); c.closePath(); c.fill(); }
      }
      // 도시락(먹이면 흔적 +값)
      if (tw.lunch) { const cx = sx0 - 30, cy = ty; c.fillStyle = OUT; this.rr(c, cx - 12, cy - 10, 24, 20, 5); c.fill(); c.fillStyle = '#ffb04a'; this.rr(c, cx - 9.5, cy - 7.5, 19, 15, 3); c.fill(); c.fillStyle = '#fff4d0'; c.fillRect(cx - 9.5, cy - 2, 19, 3); c.font = '13px Disp, Jua, sans-serif'; c.fillStyle = OUT; c.fillText('+' + tw.lunch, cx, cy + 14 + 6); }
      // 잠금(작은 자물쇠 · 머리 위 가운데)
      if (tw.locked) { const lx = sx0 - 28 - (tw.lunch ? 28 : 0), ly = ty + 2; c.lineWidth = 3; c.strokeStyle = OUT; c.beginPath(); c.arc(lx, ly - 7, 6, Math.PI, 0); c.stroke(); c.strokeStyle = '#ffe14a'; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly - 7, 5, Math.PI, 0); c.stroke(); c.fillStyle = OUT; this.rr(c, lx - 10, ly - 8, 20, 16, 4); c.fill(); c.fillStyle = '#ffe14a'; this.rr(c, lx - 8, ly - 6, 16, 12, 3); c.fill(); c.fillStyle = OUT; c.fillRect(lx - 1.5, ly - 3, 3, 5); }
      c.restore();
    };
  };
  // 못 합치는 같은 그림(신화석 없음 등)에 놓았을 때 이유 알림
  { const tryD = () => { const ui = root.App && root.App.ui; if (!ui || !ui.dragUp || ui._pdu) return !!(ui && ui._pdu); ui._pdu = 1; const base = ui.dragUp;
      ui.dragUp = function (e) { const g = this.g, R = this.app.renderer, d = R && R.drag; if (g && g.prepOn && d && d.target == null && d.fx != null) { for (const t of g.tiles) { if (!t.tower || t.i === d.from) continue; const q = root.GEOM.tiles[t.i].tower, dd = Math.hypot(q[0] - d.fx, q[1] + root.GEOM.CFG.FOOT - d.fy); if (dd < 60 && g.mergeBlock(d.from, t.i)) { this.toast('아직 못 합쳐요', g.mergeBlock(d.from, t.i), '', true, 1.6); root.SFX.error && root.SFX.error(); break; } } } return base.call(this, e); };
      return true; }; if (!tryD()) { const iv = setInterval(() => { if (tryD()) clearInterval(iv); }, 200); } }
  const tryPatch = () => { const A = root.App; if (A && A.renderer) { patchR(A.renderer); return true; } return false; };
  if (RP) patchR(RP); else if (!tryPatch()) { const iv = setInterval(() => { if (tryPatch()) clearInterval(iv); }, 150); }
})(window);
