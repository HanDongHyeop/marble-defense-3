// 복권 바운드 — 소리(본편 효과음 파일을 그대로 씀). 같은 소리는 60ms 안에 겹쳐 내지 않음
(function () {
  const N = ['build', 'coin', 'card', 'merge', 'tierup', 'jackpot', 'thud', 'shot_bullet', 'shot_sharp', 'shot_flame', 'shot_electric', 'strike', 'win', 'lose', 'boss', 'boom'];
  const VOL = { shot_bullet: 0.25, shot_sharp: 0.3, shot_flame: 0.3, shot_electric: 0.3, strike: 0.35, thud: 0.5, build: 0.7 };
  const pool = {}, last = {}; let on = true, ready = false;
  function init() { if (ready) return; ready = true; for (const n of N) { pool[n] = []; for (let i = 0; i < (n.startsWith('shot') || n === 'strike' ? 3 : 2); i++) { const a = new Audio('sfx/' + n + '.mp3'); a.preload = 'auto'; a.volume = VOL[n] || 0.6; pool[n].push(a); } pool[n].i = 0; } }
  window.SND5 = {
    init, set(v) { on = v; }, get on() { return on; },
    play(n, gap) { if (!on || !ready || !pool[n]) return; const t = performance.now(); if (t - (last[n] || 0) < (gap || 60)) return; last[n] = t; const p = pool[n], a = p[p.i = (p.i + 1) % p.length]; try { a.currentTime = 0; const r = a.play(); if (r && r.catch) r.catch(() => { }); } catch (e) { } },
  };
})();
