// 복권 바운드 — 소리. 효과음은 WebAudio(미리 풀어 둔 소리를 바로 재생 · 아이폰에서 <audio>.play() 를 자주 부르면 화면이 끊긴다), 배경음만 <audio> 하나.
// 파일을 직접 연 경우(file://)나 WebAudio 가 없으면 예전 방식(<audio> 풀)으로 돌아간다.
(function () {
  const N = ['build', 'coin', 'card', 'merge', 'tierup', 'jackpot', 'thud', 'shot_bullet', 'shot_sharp', 'shot_flame', 'shot_electric', 'strike', 'win', 'lose', 'boss', 'boom', 'luck_set', 'luck_hit', 'luck_miss', 'mon_spawn', 'mon_throw', 'mon_die', 'boss_die', 'crit_u', 'crit_m'];   /* v6.40 몬스터 소리(B-107 ③ · B-027, Replicate stable-audio-open 2026-12-09) */
  const VOL = { shot_bullet: 0.25, shot_sharp: 0.3, shot_flame: 0.3, shot_electric: 0.3, strike: 0.35, thud: 0.5, build: 0.7, mon_spawn: 0.3, mon_throw: 0.35, mon_die: 0.45, boss_die: 0.85, crit_u: 0.34, crit_m: 0.5 };
  const AL = { evolve: 'merge', tap: 'card', boss_warn: 'mon_throw' };   /* 2026-12-27 v7.98 파일이 없어 소리가 안 나던 이름 → 있는 소리로(각성 · 완벽한 받아치기 = 합체음 · 누름 = 카드음 · 모래폭풍 예고 = 던지는 바람 소리). 검사 tools/test_snd5.js */
  const BIG = new Set(['boss_die', 'jackpot', 'win', 'lose', 'boss', 'merge', 'tierup', 'luck_hit']);   /* 큰 순간의 소리 = 잔소리가 몰려도 버리지 않음 */
  const pool = {}, last = {}, bufs = {}; let on = true, son = true, ready = false, ac = null, winT = 0, winN = 0;
  let bg = null, want = null, cur = null, retry = 0;
  function bgm(n) {
    if (n !== undefined) want = n; if (!ready) return; const t = on ? want : null; if (t === cur || performance.now() < retry) return;
    if (!bg) { bg = new Audio(); bg.loop = true; bg.volume = 0.32; }
    cur = t; if (!t) { bg.pause(); return; }
    try { bg.src = 'sfx/' + t + '.mp3'; const r = bg.play(); if (r && r.catch) r.catch(() => { cur = null; retry = performance.now() + 1500; }); } catch (e) { cur = null; retry = performance.now() + 1500; }
  }
  /* v7.91: after a phone call / Siri an iPhone leaves the audio context 'interrupted' (not 'suspended') and the music paused, and coming back does not always count as a visible change - so every touch checks both */
  const quiet = r => { if (r && r.catch) r.catch(() => { }); };
  function wake() { if (document.hidden) return; if (ac && ac.state !== 'running') { try { quiet(ac.resume()); } catch (e) { } } if (bg && cur && on && bg.paused && performance.now() > retry) { retry = performance.now() + 1500; try { quiet(bg.play()); } catch (e) { } } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { retry = 0; wake(); return; } if (ac) { try { quiet(ac.suspend()); } catch (e) { } } if (bg) bg.pause(); });
  addEventListener('pageshow', () => { if (ready) wake(); });
  const load = (n, k) => fetch('sfx/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then(buf => { bufs[n] = buf; }).catch(() => { if (k < 4) setTimeout(() => load(n, k + 1), 3000 * (k + 1)); });   /* lost on a short network cut = ask again */
  function init() {
    if (ready) { wake(); return; } ready = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && location.protocol !== 'file:') { try { ac = new AC(); } catch (e) { ac = null; } }
    if (ac) { for (const n of N) load(n, 0); }
    else for (const n of N) { pool[n] = []; for (let i = 0; i < (n.startsWith('shot') || n === 'strike' ? 3 : 2); i++) { const a = new Audio('sfx/' + n + '.mp3'); a.preload = 'auto'; a.volume = VOL[n] || 0.6; pool[n].push(a); } pool[n].i = 0; }
    bgm();
  }
  window.SND5 = {
    init, bgm, set(v) { on = son = v; bgm(); }, sw(b, s) { on = b; son = s; bgm(); }, get on() { return son; }, get bgmOn() { return on; }, get mode() { return ac ? 'webaudio' : 'audio'; },
    play(n, gap) {
      n = AL[n] || n;
      if (!son || !ready) return; const t = performance.now(); if (t - (last[n] || 0) < (gap || (n.startsWith('crit') ? 170 : n.startsWith('shot') || n === 'strike' ? 110 : 70))) return;
      if (t - winT > 60) { winT = t; winN = 0; } if (!BIG.has(n) && winN++ >= 3) return;   /* 60ms 안에 새 잔소리는 3개까지(배속 때 한꺼번에 몰리지 않게) */
      last[n] = t;
      if (ac) { const b = bufs[n]; if (!b) return; try { if (ac.state !== 'running') { wake(); return; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = VOL[n] || 0.6; s.connect(g); g.connect(ac.destination); s.start(); } catch (e) { } return; }
      const p = pool[n]; if (!p) return; const a = p[p.i = (p.i + 1) % p.length]; try { a.currentTime = 0; const r = a.play(); if (r && r.catch) r.catch(() => { }); } catch (e) { }
    },
  };
})();
