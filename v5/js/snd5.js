// 복권 바운드 — 소리(본편 효과음 파일을 그대로 씀). 같은 소리는 60ms 안에 겹쳐 내지 않음
(function () {
  const N = ['build', 'coin', 'card', 'merge', 'tierup', 'jackpot', 'thud', 'shot_bullet', 'shot_sharp', 'shot_flame', 'shot_electric', 'strike', 'win', 'lose', 'boss', 'boom'];
  const VOL = { shot_bullet: 0.25, shot_sharp: 0.3, shot_flame: 0.3, shot_electric: 0.3, strike: 0.35, thud: 0.5, build: 0.7 };
  const pool = {}, last = {}; let on = true, ready = false;
  // 배경음: 소리 요소 하나만 돌려 쓴다(아이폰에서 두 곡이 겹치지 않게 · 음량은 고정). 첫 터치(init) 뒤부터 나옴
  let bg = null, want = null, cur = null, retry = 0;
  function bgm(n) {
    if (n !== undefined) want = n; if (!ready) return; const t = on ? want : null; if (t === cur || performance.now() < retry) return;
    if (!bg) { bg = new Audio(); bg.loop = true; bg.volume = 0.32; }
    cur = t; if (!t) { bg.pause(); return; }
    try { bg.src = 'sfx/' + t + '.mp3'; const r = bg.play(); if (r && r.catch) r.catch(() => { cur = null; retry = performance.now() + 1500; }); } catch (e) { cur = null; retry = performance.now() + 1500; }
  }
  document.addEventListener('visibilitychange', () => { if (!bg) return; if (document.hidden) bg.pause(); else if (cur && on) { const r = bg.play(); if (r && r.catch) r.catch(() => { }); } });
  function init() { if (ready) return; ready = true; for (const n of N) { pool[n] = []; for (let i = 0; i < (n.startsWith('shot') || n === 'strike' ? 3 : 2); i++) { const a = new Audio('sfx/' + n + '.mp3'); a.preload = 'auto'; a.volume = VOL[n] || 0.6; pool[n].push(a); } pool[n].i = 0; } bgm(); }
  window.SND5 = {
    init, bgm, set(v) { on = v; bgm(); }, get on() { return on; },
    play(n, gap) { if (!on || !ready || !pool[n]) return; const t = performance.now(); if (t - (last[n] || 0) < (gap || 60)) return; last[n] = t; const p = pool[n], a = p[p.i = (p.i + 1) % p.length]; try { a.currentTime = 0; const r = a.play(); if (r && r.catch) r.catch(() => { }); } catch (e) { } },
  };
})();
