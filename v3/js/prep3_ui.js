// 마블 디펜스 3 — 준비 · 전투 모드 화면(prep3.js 규칙 위). 본편 ui.js + lab_ui.js + ui3.js 위에 덧붙임
//   ① 준비 띠 + [전투 시작] ② 먹이기 고르는 창(받기 · 취소 / 바꾸기 · 레벨로 · 취소) ③ 등급업 갈래 카드 2장 ④ 각성 카드 3장
//   ⑤ 캐릭터 머리 위: 레벨(등급 색) · 흔적 점 · '!'(고를 카드 있음) · 도시락 ⑥ 정보 카드에 레벨 · 다음 문턱 · 흔적 · 갈래 · 각성
(function (root) {
  const PR = root.PREP3; if (!PR || !root.UI) return;
  const U = root.UI.prototype, D = root.DATA, GR = root.GRADE3, P = PR.P;
  const $ = id => document.getElementById(id);
  const GN = GR.GNAME, GRADE = GR.GRADE;
  const FAMN = { fire: '불', gatling: '기계', bolt: '폭풍', ice: '서리', light: '기사', corrode: '악마', combo: '마법사' };
  const FAM2 = { fire: 'fire', gatling: 'mech', bolt: 'storm', ice: 'frost', light: 'knight', corrode: 'demon', combo: 'mage' };
  const TRC = { fire: '#ff7a3a', gatling: '#9fb3c8', bolt: '#ffe14a', ice: '#7fd8ff', light: '#ffd27a', corrode: '#c07aff', combo: '#7affc8' };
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
      const pend = A.game.towersList().find(t => t.tower.ready || t.tower.awkReady);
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
    this.synPaint(g);
    const sw = g.stoneWave; document.body.classList.toggle('stonewave', !!sw);
    if (sw) { const t = `놓침 ${sw.leaks} / ${sw.max}`; if ($('gaugeTxt').textContent !== t) $('gaugeTxt').textContent = t; $('gauge').classList.toggle('warn', sw.leaks >= sw.max - 1); }
    if (prep) {
      const nx = g.round + 1, boss = nx % 5 === 0, pend = g.towersList().filter(t => t.tower.ready || t.tower.awkReady).length;
      const left = g.prepLeft(), sec = Math.ceil(left), full = g.round ? PR.P.prepTime : PR.P.firstPrep;
      const stoneNx = g.stoneW && g.stoneW.has(nx);
      const t1 = `다음 ${nx}웨이브${boss ? '(보스)' : stoneNx ? '(신화석)' : ''}까지 ${sec}초`, t2 = g.rcOffer ? '판 규칙 카드를 고르세요' : stoneNx && !pend ? `신화석 웨이브! 몬스터를 ${PR.P.stoneLeak}마리 넘게 놓치지 않으면 신화석 +1` : pend ? `등급업 ${pend}명 — 머리 위 ⬆ 캐릭터를 누르세요` : '먹이기 · 자리 옮기기(전투가 시작되면 잠겨요)', t3 = (g.rcOffer || pend) ? '카드 고르기' : '바로 시작';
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
        // 더 센 캐릭터(등급 또는 레벨이 높음)를 약한 쪽에 먹이려 하면 한 번 확인 — 먹힌 쪽 레벨은 넘어오지 않음(슬롯바운드와 같음)
        if (!this.bot && !(a[2] === 'ok') && gOf(A) > gOf(B) && !warnMuted()) { this.ui.feedWarn(a[0], a[1]); return true; }
        const I = g.feedInfo(a[0], a[1]);
        if (I.ask && g.phase === 'prep' && !this.bot) { this.ui.feedAsk(a[0], a[1], I); return true; }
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
  U.feedWarn = function (a, b) {
    const g = this.g, A = g.tiles[a].tower, B = g.tiles[b].tower, gain = 1 + (A.lunch || 0), d = gOf(A) - gOf(B), up = B.tr.filter(t => t.lv < 3).length;
    const card = (tw, cls) => `<div class="fw-c ${cls}"><span class="pf-face">${face(tw.type, gOf(tw))}</span><b class="g${gOf(tw)}">${GN[gOf(tw)]} Lv ${tw.lv}</b><small>${nameOf(tw)}</small></div>`;
    const bon = up ? `흔적 ${Math.min(d, up)}개 +1${d > up ? ` (${d - up}개는 올릴 흔적이 없어 버려져요)` : ''}` : '올릴 흔적이 없어요(모두 최대이거나 없음)';
    const m = this.open(`<div class="mbox prepf"><h2>높은 등급을 먹일까요?</h2><p class="sub">${GN[gOf(A)]}는 ${GN[gOf(B)]}보다 ${d}등급 높아요 → 레벨 +${gain} · 흔적 최대 ${d}개 +1</p>
      <div class="fw-row">${card(A, 'eat')}<span class="pf-arrow">→</span>${card(B, 'keep')}</div>
      <div class="fw-res">받는 쪽: Lv ${B.lv} → <b>${B.lv + gain}</b> · <b>${bon}</b><br><span>${GN[gOf(A)]} Lv ${A.lv}는 사라지고 레벨은 넘어오지 않아요</span></div>
      <div class="pf-btns"><button class="btn sec" data-act="no">취소<small>먹이지 않음</small></button><button class="btn green" data-act="yes">먹이기<small>${GN[gOf(A)]}를 먹여요</small></button></div>
      <label class="fw-mute"><input type="checkbox" id="fwMute"> 오늘은 더 이상 묻지 않기</label></div>`, 'prepm');
    m.onclick = e => {
      const btn = e.target.closest('[data-act]'); if (!btn) return; e.stopPropagation(); root.SFX.click && root.SFX.click();
      const mute = $('fwMute') && $('fwMute').checked;
      this.close(); if (btn.dataset.act === 'yes') { if (mute) try { localStorage.setItem('mdv3_feedwarn', String(Date.now() + WARN_MUTE)); } catch (er) { /* 저장 막힘 */ } this.app.cmd('merge', [a, b, 'ok']); }
    };
  };
  U.feedAsk = function (a, b, I) {
    const g = this.g, A = g.tiles[a].tower, B = g.tiles[b].tower, T = PR.TR[I.k];
    const gain = I.base, lvTo = B.lv + gain, lvConv = B.lv + gain + I.conv;
    const trRow = (t, j, swap) => `<button class="pf-tr ${swap ? 'sw' : ''}" ${swap ? `data-act="swap" data-j="${j}"` : 'disabled'} style="--c:${TRC[t.k]}"><i></i><b>${PR.TR[t.k].n} Lv${t.lv}</b><small>${PR.TR[t.k].d(t.lv)}</small>${swap ? '<em>이것과 바꾸기</em>' : ''}</button>`;
    const head = `<div class="pf-head"><span class="pf-face">${face(A.type, gOf(A))}</span><span class="pf-arrow">→</span><span class="pf-face big">${face(B.type, gOf(B))}</span></div>
      <div class="pf-new" style="--c:${TRC[I.k]}"><i></i><b>새 흔적: ${T.n} Lv1</b><small>${T.d(1)}</small></div>`;
    let body, title;
    if (I.kind === 'empty') {
      title = '흔적을 받을까요?';
      body = `${head}<div class="pf-btns"><button class="btn sec" data-act="cancel">취소<small>먹이지 않음</small></button><button class="btn green" data-act="take">받기<small>Lv ${B.lv} → ${lvTo} · 흔적 칸 ${B.tr.length + 1}/${P.slots[gOf(B)]}</small></button></div>`;
    } else {
      title = '흔적 칸이 가득 찼어요';
      body = `${head}<div class="pf-sec">바꾸기 = 아래 흔적 하나를 버리고 새 흔적 (Lv ${B.lv} → ${lvTo})</div><div class="pf-list">${B.tr.map((t, j) => trRow(t, j, true)).join('')}</div>
        <div class="pf-btns"><button class="btn sec" data-act="cancel">취소<small>먹이지 않음</small></button><button class="btn blue" data-act="level">레벨로<small>흔적 대신 Lv ${B.lv} → ${lvConv} (+${gain + I.conv})</small></button></div>`;
    }
    const m = this.open(`<div class="mbox prepf"><h2>${title}</h2><p class="sub">${nameOf(A)} 를(을) ${nameOf(B)} 에게 먹여요${A.lunch ? ` · 도시락 +${A.lunch}` : ''}</p>${body}</div>`, 'prepm');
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
    if (g.phase !== 'prep') { this.toast('카드는 준비 시간에', '웨이브가 끝나면 고를 수 있어요', '', false, 1.4); return; }
    if (tw.ready) return this.gradeCard(i);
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
    const m = this.open(`<div class="mbox prepg"><div class="lr-tag">신화 각성 ${['Ⅰ', 'Ⅱ', 'Ⅲ'][s]} · Lv ${tw.lv}</div><h2>${nameOf(tw)}</h2>
      <p class="sub">세 장 중 하나를 골라요. 고른 효과는 계속 남아요.</p><div class="gc-wrap three">${cards}</div></div>`, 'prepm');
    m.onclick = e => {
      const c = e.target.closest('[data-id]'); if (!c) return; e.stopPropagation();
      this.close(); if (this.app.cmd('awaken', [i, c.dataset.id])) { if (root.HAPTIC) root.HAPTIC.play('select'); }
    };
  };
  U.prepNext = function () {   // 고를 카드가 더 있으면 이어서(준비 시간에만)
    const g = this.g; if (!g || g.phase !== 'prep' || this.modalOpen()) return;
    const t = g.towersList().find(q => q.tower.ready || q.tower.awkReady); if (t) this.prepCard(t.i);
  };

  // 준비 시간에 '!' 캐릭터를 누르면 카드 · 아니면 정보(레벨 · 흔적)
  const baseShow = U.showInfo;
  U.showInfo = function (i) {
    const g = this.g, tw = g && g.tiles[i] && g.tiles[i].tower;
    if (g && g.prepOn && tw && (tw.ready || tw.awkReady) && g.phase === 'prep') { this.hideInfo && this.hideInfo(); this.prepCard(i); return; }
    baseShow.call(this, i);
    const box = $('infoBox'); if (!box) return;
    box.classList.toggle('pinfo', !!(g && g.prepOn && tw));
    if (!g || !g.prepOn || !tw) return;
    // [2026-11-26 사용자] 정보가 많아져 정보 카드를 새로: 이름 · 계열 · 등급(★) · Lv와 다음 문턱 막대 · 힘/공속/반경 · 흔적 칸(찬 칸 · 빈 칸 · 잠긴 칸) · 메인 강화 · 도시락 · 갈래 · 각성
    const gg = gOf(tw), nx = g.nextLv(tw), st = g.statOf(i), lo = gg < 5 ? PR.P.lvStart[gg] : (tw.awk.length ? PR.P.awk[tw.awk.length - 1] : PR.P.lvStart[5]);
    const k = nx ? Math.max(0, Math.min(1, (tw.lv - lo) / Math.max(1, nx - lo))) : 1;
    const goal = !nx ? '각성 완료' : gg < 5 ? `Lv ${nx}에 <b class="g${gg + 1}">${GN[gg + 1]}</b> 등급업` : `Lv ${nx}에 각성 ${['Ⅰ', 'Ⅱ', 'Ⅲ'][tw.awk.length]}`;
    const unlockAt = n => { for (let q = 1; q <= 5; q++) if (PR.P.slots[q] >= n) return GN[q]; return ''; };
    const slots = [0, 1, 2].map(n => {
      const t = tw.tr[n];
      if (t) return `<div class="pc-slot on" style="--c:${TRC[t.k]}"><i></i><b>${PR.TR[t.k].n}</b><span class="pips">${[1, 2, 3].map(q => `<u class="${q <= t.lv ? 'f' : ''}"></u>`).join('')}</span><small>${PR.TR[t.k].d(t.lv)}</small></div>`;
      if (n < PR.P.slots[gg]) return '<div class="pc-slot empty"><b>빈 칸</b><small>다른 계열을 먹이면 흔적이 들어와요</small></div>';
      return `<div class="pc-slot lock"><b>🔒 ${unlockAt(n + 1)}</b><small>${unlockAt(n + 1)} 등급부터 열려요</small></div>`;
    }).join('');
    const chips = [];
    if (tw.mainUp) chips.push(`<span class="pc-chip main">메인 강화 ${tw.mainUp}/3 · 피해 +${tw.mainUp * 10}%</span>`);
    if (tw.lunch) chips.push(`<span class="pc-chip lunch">도시락 +${tw.lunch} · 먹이면 레벨 +${1 + tw.lunch}</span>`);
    tw.br.forEach((b2, q) => chips.push(`<span class="pc-chip br"><em class="g${q + 2}">${GN[q + 2]}</em> ${PR.BR[b2].n}</span>`));
    const awk = gg >= 5 ? `<div class="pc-awk">${[0, 1, 2].map(q => { const a = tw.awk[q], c = a && PR.AWK_BY[a.id]; return `<span class="${a ? 'on' : ''}"><em>${['Ⅰ', 'Ⅱ', 'Ⅲ'][q]}</em>${c ? c.n : 'Lv ' + PR.P.awk[q]}</span>`; }).join('')}</div>` : '';
    if (!box._lk) { box._lk = 1; box.addEventListener('click', ev => { const lb = ev.target.closest('[data-lock]'); if (!lb) return; ev.stopPropagation(); root.SFX.click && root.SFX.click(); this.app.cmd('lockUnit', [this.infoI]); }); }
    box.innerHTML = `<button class="pc-lock ${tw.locked ? 'on' : ''}" data-lock="1">${tw.locked ? '🔒 잠김' : '🔓 잠금'}</button><div class="pc-top"><div class="pc-pic g${gg}">${face(tw.type, gg)}</div>
        <div class="pc-name"><b>${nameOf(tw)}</b><span class="pc-tags"><em class="fam">${FAMN[tw.type]}</em><em class="g${gg}">${GN[gg]}</em></span><span class="pc-stars g${gg}">${'★'.repeat(gg)}<i>${'★'.repeat(5 - gg)}</i></span></div></div>
      <div class="pc-lv"><b>Lv ${tw.lv}</b><div class="pc-bar"><i style="width:${(k * 100).toFixed(0)}%"></i></div><span>${goal}</span></div>
      ${(() => { const F = PR.P.fam[tw.type]; return F ? `<div class="pc-role"><b>${F.role}</b><span class="gd">강: ${F.good}</span><span class="bd">약: ${F.bad}</span></div>` : ''; })()}
      <div class="pc-stats"><div><span>힘</span><b>×${st.dps >= 100 ? Math.round(st.dps) : st.dps.toFixed(1)}</b></div><div><span>공격 속도</span><b>${st.aps.toFixed(2)}</b></div></div>
      ${(() => { const Gi = g.gateInfo(tw); if (!Gi || gg < 3) return ''; return `<div class="pc-sec">${GN[gg + 1]} 등급업 조건</div><div class="pc-gate">${Gi.list.map(q => `<span class="${q.ok ? 'ok' : ''}">${q.ok ? '✔' : '✘'} ${q.txt}${q.need != null ? ` <b>${Math.min(q.cur, q.need)} / ${q.need}</b>` : ''}</span>`).join('')}</div>`; })()}
      <div class="pc-sec">흔적 칸 <b>${tw.tr.length} / ${PR.P.slots[gg]}</b></div><div class="pc-slots">${slots}</div>
      ${chips.length ? `<div class="pc-chips">${chips.join('')}</div>` : ''}${awk}`;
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
      for (const t of g.towersList()) if (hit(t)) { const p = Rr.drawPos(g, t.i, t.tower); setTimeout(() => { Rr.ring(p[0], p[1] - 40, 46, col, 0.7, 6); if (Rr.mergeFx) Rr.mergeFx(g, t.i, t.tower.tier); if (e.tag) Rr.say(e.tag, col, p[0], p[1] - 130, 1.3, 22); }, 120 + k * 70); k++; }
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
      const p = posOf(e.i); if (p) R.say('Lv ' + e.lv + '  (+' + e.gain + ')', e.lunch ? '#ffd23a' : '#ffffff', p[0], p[1] - 120, 1.0, 26);
      if (e.res === 'up' || e.res === 'empty' || e.res === 'swap') { const t = g.tiles[e.i].tower.tr.find(x => x.k === e.k); if (p && t) R.say(PR.TR[e.k].n + ' Lv' + t.lv, TRC[e.k], p[0], p[1] - 150, 1.1, 22); }
      if (e.bonus && e.bonus.length && p) R.say('흔적 보너스 ' + e.bonus.map(k => PR.TR[k].n).join(' · ') + ' +1', '#ffe14a', p[0], p[1] - 180, 1.4, 22);
      if (e.res === 'main' && p) R.say('메인 강화 ' + g.tiles[e.i].tower.mainUp, '#ffe9a8', p[0], p[1] - 150, 1.1, 22);
      if (R.mergeFx) R.mergeFx(g, e.i, g.tiles[e.i].tower.tier);
      root.SFX.merge && root.SFX.merge(1);
    }
    if (e.ev === 'upReady') { const p = posOf(e.i); if (p) R.say(GN[e.g + 1] + ' 등급업 가능! 눌러 보세요', '#ffe14a', p[0], p[1] - 170, 1.5, 24); }
    if (e.ev === 'awkReady') { const p = posOf(e.i); if (p) R.say('각성 준비!', '#ff9ad0', p[0], p[1] - 170, 1.4, 26); }
    if (e.ev === 'gradeUp' && e.g <= 3) R.banner(GN[e.g] + ' 등급업!', e.g === 2 ? '#7fb8ff' : '#c08cff');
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
    if (e.ev === 'tproc') { const col = TRC[e.k]; R.ring(e.x, e.y, 16, col, 0.35, 4); if (Math.random() < 0.35) R.say(PR.TR[e.k].n, col, e.x, e.y - 18, 0.55, 17); }
    if (e.ev === 'gateNo') this.toast('아직 등급업 조건이 남았어요', '캐릭터를 눌러 조건을 보세요', '', true, 1.4);
    if (e.ev === 'mythStone' && e.n > 0) this.toast('신화석 +' + e.n, e.why || '', '전설 · 신화 등급업에 써요', false, 1.6);
    if (e.ev === 'lock') { this.toast(e.on ? '🔒 잠금' : '잠금 풀림', e.on ? '자기보다 낮은 등급에는 먹여지지 않아요' : '이제 아무 캐릭터에게나 먹일 수 있어요', '', false, 1.4); if (this.infoI === e.i && !$('infoBox').hidden) this.showInfo(e.i); }
    if (e.ev === 'awaken') R.banner('각성 ' + ['Ⅰ', 'Ⅱ', 'Ⅲ'][e.s] + '!', '#ff9ad0');
    if (e.ev === 'battle' && !e.stone) { this.toast(e.round + ' 웨이브', e.boss ? '보스 등장!' : '전투 시작!', '전투 중에도 소환 · 먹이기는 돼요', false, 1.6); this.hideInfo && this.hideInfo(); }
    if (e.ev === 'prep') { this.toast(e.round + ' 웨이브 끝!', '금화 +' + (e.pay + e.interest), `웨이브 보상 ${e.pay} · 이자 ${e.interest} · 준비 ${PR.P.prepTime}초`, false, 2.2); root.SFX.good && root.SFX.good(); }
  };

  // ---------------------------------------------------------------- 규칙 카드(첫 판) · 튜토리얼 끄기
  const baseIntro = U.labIntro;
  U.labIntro = function (back) {
    if (!on()) return baseIntro.call(this, back);
    const R = [`웨이브 몬스터가 판에서 다 없어지면 <b>준비 시간 ${P.prepTime}초</b>. 소환하고 먹여서 조합을 맞추세요. 빨리 끝났으면 <b>[바로 시작]</b>.`, '웨이브가 끝나면 금화 보상 + 이자(가진 금화 25마다 +1). 전투 중에도 소환 · 먹이기는 돼요.',
      '아무 캐릭터나 <b>끌어서 다른 캐릭터에 놓으면 먹이기</b>: 레벨 +1, 먹힌 캐릭터의 <b>계열 흔적</b>을 받아요.', `레벨이 문턱(일반 ${P.thr[1]} · 희귀 ${P.thr[2]} · 영웅 ${P.thr[3]} · 전설 ${P.thr[4]})에 닿으면 <b>갈래 카드 2장</b> 중 골라 한 등급 올라요. 신화가 된 뒤에도 먹이면 <b>각성 카드</b>.`,
      '같은 흔적은 자동으로 레벨업(최대 Lv3). 흔적 칸이 가득 차면 <b>[바꾸기]</b> 또는 <b>[레벨로]</b>.'];
    const m = this.open(`<div class="mbox labrule"><div class="lr-tag">준비 · 전투 모드</div><h2>마블 디펜스 3</h2><ol class="howto">${R.map(s => `<li>${s}</li>`).join('')}</ol><div class="btns"><button class="btn green" data-act="go">${back ? '계속하기' : '시작!'}</button></div></div>`, 'labrule');
    m.onclick = e => { const b = e.target.closest('[data-act]'); if (!b) return; root.SFX.click && root.SFX.click(); this.close(); if (back) back(); else { this.app.paused = false; if (!this.app.hold) root.SFX.music('battle'); } };
  };

  // ---------------------------------------------------------------- 봇(?qa=bot)
  const baseBot = root.LABBOT;
  root.LABBOT = g => (g && g.prepOn ? PR.bot(g) : baseBot && baseBot(g));

  // ---------------------------------------------------------------- 머리 위 표시(fx3 drawAlly · lvBadge 위에)
  const RP = root.V3VIEW && root.V3VIEW.Renderer ? root.V3VIEW.Renderer.prototype : null;
  const patchR = R => {
    if (!R || R._prep) return; R._prep = 1;
    const baseDraw = R.drawAlly, baseBadge = R.lvBadge;
    R.drawAlly = function (c, game, t, hi) {
      const tw = t.tower, T = this.time;
      // 미니릴 · 등급 운으로 나온 캐릭터: 4초 동안 빛기둥 + 'NEW!'(몸 뒤 기둥 · 위 글씨)
      const nk = tw && tw.newT != null && game ? (game.t - tw.newT) : 99, newOn = nk >= 0 && nk < 4;
      let px = null;
      if (newOn) { px = this.drawPos(game, t.i, tw); const a = nk < 3 ? 1 : 4 - nk, col = (GRADE[tw.tier] || 1) >= 3 ? '200,140,255' : (GRADE[tw.tier] || 1) === 2 ? '120,200,255' : '255,220,120';
        const gr = c.createLinearGradient(0, px[1] - 170, 0, px[1]); gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + col + ',' + (0.55 * a).toFixed(2) + ')');
        c.save(); c.fillStyle = gr; c.fillRect(px[0] - 34, px[1] - 170, 68, 170); c.strokeStyle = 'rgba(' + col + ',' + (0.9 * a).toFixed(2) + ')'; c.lineWidth = 4; c.beginPath(); c.ellipse(px[0], px[1] - 4, 40 + Math.sin(T * 8) * 3, 14, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
      if (tw && tw.flyUntil && T < tw.flyUntil) return;
      this._ptw = game && game.prepOn ? tw : null; this._pg = game;
      try { baseDraw.call(this, c, game, t, hi); } finally { this._ptw = null; }
      // 발밑 레벨 진행 막대(숫자 없이 · 다음 문턱까지 · 다 차면 노랑)
      if (game && game.prepOn && tw && tw.lv != null && !(this.drag && this.drag.from === t.i)) { const nx = game.nextLv(tw), g0 = GRADE[tw.tier] || 1, lo = g0 < 5 ? PR.P.lvStart[g0] : (tw.awk.length ? PR.P.awk[tw.awk.length - 1] : PR.P.lvStart[5]), q = nx ? Math.max(0, Math.min(1, (tw.lv - lo) / Math.max(1, nx - lo))) : 1, p0 = this.drawPos(game, t.i, tw), bw = 44, bx = p0[0] - bw / 2, by = p0[1] + 6;
        c.fillStyle = 'rgba(24,27,58,0.85)'; this.rr(c, bx - 2, by - 2, bw + 4, 8, 4); c.fill(); if (q > 0.02) { c.fillStyle = q >= 1 ? '#ffe14a' : '#8ef08c'; this.rr(c, bx, by, bw * q, 4, 2); c.fill(); } }
      if (newOn) { const a = nk < 3 ? 1 : 4 - nk, b = Math.abs(Math.sin(T * 6)) * 6; c.save(); c.globalAlpha = a; c.font = '24px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = '#181b3a'; c.strokeText('NEW!', px[0], px[1] - 128 - b); c.fillStyle = '#ffe14a'; c.fillText('NEW!', px[0], px[1] - 128 - b); c.restore(); }
      // 끌어서 짝 위에 올렸을 때: 먹이면 어떻게 되는지 말풍선(슬롯바운드 흡수 미리보기처럼)
      if (game && game.prepOn && this.drag && this.drag.target === t.i && this.drag.from != null && game.tiles[this.drag.from].tower) {
        const I = game.feedInfo(this.drag.from, t.i), p2 = this.drawPos(game, t.i, tw), gain = I.base + ((I.kind === 'max' || I.kind === 'mainMax') ? I.conv : 0);
        const tr = I.kind === 'main' || I.kind === 'mainMax' ? '메인 강화' + (I.kind === 'mainMax' ? ' 최대 → 레벨로' : ' +1') : I.kind === 'up' ? PR.TR[I.k].n + ' Lv' + (I.lv + 1) : I.kind === 'max' ? PR.TR[I.k].n + ' 최대 → 레벨로' : I.kind === 'empty' ? '새 흔적 ' + PR.TR[I.k].n : '칸 가득 → 고르기';
        const l1 = 'Lv ' + tw.lv + ' → ' + (tw.lv + gain), w = Math.max(c.measureText ? 150 : 150, 18 * Math.max(l1.length, tr.length) * 0.62 + 24), bx = p2[0] - w / 2, by = p2[1] - 196;
        c.save(); c.fillStyle = '#181b3a'; this.rr(c, bx - 3, by - 3, w + 6, 64, 12); c.fill(); c.fillStyle = '#2e3366'; this.rr(c, bx, by, w, 58, 10); c.fill();
        c.beginPath(); c.moveTo(p2[0] - 9, by + 60); c.lineTo(p2[0] + 9, by + 60); c.lineTo(p2[0], by + 72); c.closePath(); c.fillStyle = '#181b3a'; c.fill();
        c.font = '22px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe14a'; c.fillText(l1, p2[0], by + 25); c.font = '18px Disp, Jua, sans-serif'; c.fillStyle = I.kind === 'main' || I.kind === 'mainMax' ? '#ffffff' : TRC[I.k]; c.fillText(tr, p2[0], by + 49); c.restore();
      }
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
      // [2026-11-26 사용자] 레벨 글씨는 지움(등급은 캐릭터 테두리 색으로 · 레벨이 높은 일반이 더 좋아 보이는 착각 방지). 흔적 점 · ! · 도시락 · 잠금만
      const txt = '', ty = y + lift - 6;
      c.save(); c.font = '24px Disp, Jua, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
      // 흔적 점(계열 색 · 레벨만큼 진하게) — 글씨 아래
      const n = tw.tr.length; if (n) { const w = 20, x0 = x - (n - 1) * w / 2; for (let k = 0; k < n; k++) { const t = tw.tr[k]; c.beginPath(); c.arc(x0 + k * w, ty + 12, 8.5, 0, Math.PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(x0 + k * w, ty + 12, 6.5, 0, Math.PI * 2); c.fillStyle = TRC[t.k]; c.fill(); c.font = '11px Disp, Jua, sans-serif'; c.fillStyle = OUT; c.textAlign = 'center'; c.fillText(String(t.lv), x0 + k * w, ty + 16); if (t.lv >= 3) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x0 + k * w, ty + 12, 8.5, 0, Math.PI * 2); c.stroke(); } } }   // [2026-11-30] 흔적 점을 크게 + 레벨 숫자
      // 달성(눌러서 등급업 · 각성) = 노랑 ⬆ / 분홍 ✦ 말풍선(통통 튐) · 미달성(레벨은 찼는데 조건이 남음) = 회색 자물쇠 + 진행 고리
      if (tw.ready || tw.awkReady) {
        const b = Math.abs(Math.sin(this.time * 5)) * 6, cx = x, cy = ty - 22 - b, col = tw.awkReady ? '#ff9ad0' : '#ffe14a';
        c.beginPath(); c.moveTo(cx - 6, cy + 13); c.lineTo(cx + 6, cy + 13); c.lineTo(cx, cy + 21); c.closePath(); c.fillStyle = OUT; c.fill();
        c.beginPath(); c.arc(cx, cy, 15, 0, Math.PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(cx, cy, 12.5, 0, Math.PI * 2); c.fillStyle = col; c.fill();
        c.fillStyle = OUT; if (tw.awkReady) { this.star(c, cx, cy, 8, OUT); } else { c.beginPath(); c.moveTo(cx, cy - 8); c.lineTo(cx + 7, cy); c.lineTo(cx + 3, cy); c.lineTo(cx + 3, cy + 7); c.lineTo(cx - 3, cy + 7); c.lineTo(cx - 3, cy); c.lineTo(cx - 7, cy); c.closePath(); c.fill(); }
      } else if (tw.gateWait) {
        const cx = x, cy = ty - 20, k = Math.max(0, Math.min(1, tw.gateProg || 0));
        c.beginPath(); c.arc(cx, cy, 14, 0, Math.PI * 2); c.fillStyle = OUT; c.fill(); c.beginPath(); c.arc(cx, cy, 11.5, 0, Math.PI * 2); c.fillStyle = '#5a5f8a'; c.fill();
        c.lineWidth = 3.5; c.strokeStyle = '#8ef08c'; c.beginPath(); c.arc(cx, cy, 12.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke();
        c.fillStyle = '#d8dcff'; this.rr(c, cx - 5, cy - 2, 10, 8, 2); c.fill(); c.strokeStyle = '#d8dcff'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy - 2, 3.5, Math.PI, 0); c.stroke();
      }
      // 도시락(먹이면 레벨 +값)
      if (tw.lunch) { const cx = x - 26, cy = ty - 6; c.fillStyle = OUT; this.rr(c, cx - 12, cy - 10, 24, 20, 5); c.fill(); c.fillStyle = '#ffb04a'; this.rr(c, cx - 9.5, cy - 7.5, 19, 15, 3); c.fill(); c.fillStyle = '#fff4d0'; c.fillRect(cx - 9.5, cy - 2, 19, 3); c.font = '13px Disp, Jua, sans-serif'; c.fillStyle = OUT; c.fillText('+' + tw.lunch, cx, cy + 14 + 6); }
      // 잠금(작은 자물쇠 · 머리 위 가운데)
      if (tw.locked) { const lx = x, ly = ty - 8; c.lineWidth = 3; c.strokeStyle = OUT; c.beginPath(); c.arc(lx, ly - 7, 6, Math.PI, 0); c.stroke(); c.strokeStyle = '#ffe14a'; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly - 7, 5, Math.PI, 0); c.stroke(); c.fillStyle = OUT; this.rr(c, lx - 10, ly - 8, 20, 16, 4); c.fill(); c.fillStyle = '#ffe14a'; this.rr(c, lx - 8, ly - 6, 16, 12, 3); c.fill(); c.fillStyle = OUT; c.fillRect(lx - 1.5, ly - 3, 3, 5); }
      c.restore();
    };
  };
  const tryPatch = () => { const A = root.App; if (A && A.renderer) { patchR(A.renderer); return true; } return false; };
  if (RP) patchR(RP); else if (!tryPatch()) { const iv = setInterval(() => { if (tryPatch()) clearInterval(iv); }, 150); }
})(window);
