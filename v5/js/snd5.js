// 복권 바운드 — 소리(2026-12-28 밤 다시 만듦). 효과음과 배경음 모두 WebAudio: 아이폰은 <audio>.volume 을 무시해 배경음이 늘 최대로 나던 것 · 곡이 바뀔 때 뚝 끊기던 것을 없앰.
// 소리 파일 = 실제 녹음(CC0)과 우리가 만든 소리를 tools/sfx_build29.py 가 구움(크기는 파일에 이미 맞춰 둠) · 배경음 = tools/bgm_loop29.py · 출처 sfx/출처_라이선스.md
// 파일을 직접 연 경우(file://)나 WebAudio 가 없으면 <audio> 풀로 돌아간다.
(function () {
  const N = ['tick', 'die_stop', 'die_last', 'pair', 'jackpot', 'miss', 'nudge', 'ngfull', 'orb', 'summon', 'summon_1', 'summon_2', 'summon_3', 'card', 'open', 'close', 'deny', 'deal', 'pick', 'shake', 'rise', 'burst', 'promo', 'promo_3', 'merge', 'tierup', 'thud', 'coin', 'buy', 'build', 'chest', 'stamp', 'stamp_big', 'evolve', 'tut', 'strike', 'shot_blade', 'shot_flame', 'shot_sharp', 'shot_bullet', 'shot_electric', 'crit_u', 'crit_m', 'hurt', 'unit_die', 'boom', 'mon_spawn', 'mon_throw', 'mon_die', 'wave', 'boss', 'boss_warn', 'boss_die', 'win', 'lose', 'luck_set', 'luck_hit', 'luck_miss'];
  const ALT = { tick: 3, die_stop: 2, deal: 2, shake: 2, strike: 2, shot_blade: 2, shot_flame: 2, shot_sharp: 2, shot_bullet: 2, shot_electric: 2, mon_die: 2 };   /* 되풀이되는 소리 = 닮은 파일을 번갈아(이름_2 · 이름_3) */
  const AL = { tap: 'card', heal: 'luck_set' };
  const BIG = new Set(['boss_die', 'jackpot', 'win', 'lose', 'boss', 'wave', 'merge', 'tierup', 'luck_hit', 'pair', 'summon_1', 'summon_2', 'summon_3', 'burst', 'promo', 'promo_3', 'evolve', 'chest', 'die_stop', 'die_last', 'pick', 'rise', 'shake', 'stamp', 'stamp_big']);   /* 큰 순간 = 잔소리가 몰려도 버리지 않음 */
  const DUCK = { jackpot: 1.5, summon_3: 1.3, burst: 1, promo_3: 1.8, boss: 1.8, boss_die: 2, win: 2.8, lose: 2.4, wave: 0.7, evolve: 1.2, stamp_big: 0.9, chest: 0.9, summon_2: 0.8 };   /* 이 소리가 나는 동안(초) 배경음을 살짝 낮춤 */
  const grp = n => n === 'strike' || n.startsWith('shot') ? 'shot' : n.startsWith('mon') || n.startsWith('crit') || n === 'hurt' || n === 'thud' ? 'hit' : n === 'card' || n === 'open' || n === 'close' || n === 'deny' || n === 'coin' || n === 'deal' ? 'ui' : BIG.has(n) ? 'big' : 'etc';
  const CAP = { shot: 4, hit: 4, ui: 3, etc: 4, big: 8 };   /* 묶음마다 한꺼번에 울리는 수 */
  const LEN = { bgm_lobby: 78.2981, bgm_battle: 79.9999, bgm_battle_ch2: 84.0355, bgm_battle_ch3: 89.3023, bgm_boss: 81.6, bgm_exp: 80.0124 }, PAD = 0.5;   /* = sfx/bgm_len.json (한 바퀴 길이) */
  const BV = { bgm_lobby: 0.34, bgm_exp: 0.3, bgm_battle: 0.24, bgm_battle_ch2: 0.24, bgm_battle_ch3: 0.24, bgm_boss: 0.27 }, SV = 0.9;
  const pool = {}, last = {}, bufs = {}, live = [], turn = {}, songs = {}; let on = true, son = true, ready = false, ac = null, out = null, sfxB = null, bgmB = null, winT = 0, winN = 0;
  let want = null, cur = null, now = null, bg = null, retry = 0;
  const quiet = r => { if (r && r.catch) r.catch(() => { }); };
  const ramp = (p, v, t) => { const a = ac.currentTime; if (p.setTargetAtTime) { if (p.cancelScheduledValues) p.cancelScheduledValues(a); p.setTargetAtTime(v, a, Math.max(0.01, t / 3)); } else p.value = v; };
  const node = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  /* v8.21 파일만 미리 받기: 로비가 뜬 뒤 효과음 69개(0.6MB) → 로비 곡. 전에는 첫 터치 뒤에야 받기 시작해 느린 통신에서 첫 단추 · 첫 굴림 소리가 빠졌음. 소리로 푸는 일은 전처럼 첫 터치 때(아이폰 규칙) */
  const RAW = {}, get = n => fetch('sfx/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }), bytes = n => { const r = RAW[n]; delete RAW[n]; return r ? r.catch(() => get(n)) : get(n); };
  function pre() { if (!/^https?:$/.test(location.protocol) || !(window.AudioContext || window.webkitAudioContext)) return; if (!(window.S5 && window.S5.uiOK)) return void setTimeout(pre, 300); const L = []; for (const n of N) L.push(...files(n)); L.push('bgm_lobby'); const next = () => { if (ready || !L.length) return; const n = L.shift(); (RAW[n] = get(n)).then(next, () => { delete RAW[n]; next(); }); }; for (let i = 0; i < 4; i++) next(); }
  setTimeout(pre, 300);
  /* ── 배경음: 화면이 바뀌면 앞 곡이 0.9초에 잦아드는 동안 새 곡이 1.4초에 걸쳐 스며듦. 새 곡이 아직 안 왔으면 앞 곡을 그대로 이어 둠. 메모리에는 두 곡까지만. */
  function song(n) { const s = songs[n] || (songs[n] = { t: 0 }); s.t = performance.now(); if (s.buf || s.busy || performance.now() < (s.no || 0)) return s; if (now && window.P5 && window.P5.hold) return s;   /* 첫 화면 그림을 받는 동안 새 곡(1MB)은 잠깐 미룸 */ s.busy = true;
    bytes(n).then(b => new Promise((y, x) => ac.decodeAudioData(b, y, x))).then(b => { s.buf = b; s.busy = false; for (const k of Object.keys(songs).filter(k => songs[k].buf && k !== n && !(now && now.n === k)).sort((a, b) => songs[b].t - songs[a].t).slice(now && now.n !== n ? 0 : 1)) delete songs[k]; bgm(); }).catch(() => { s.busy = false; s.no = performance.now() + 4000; }); return s; }
  function stopSong(sec) { if (!now) return; const o = now; now = null; ramp(o.g.gain, 0, sec); try { o.s.stop(ac.currentTime + sec * 1.6); } catch (e) { } }
  function bgm(n) {
    if (n !== undefined) want = n; if (!ready) return; const t = on ? want : null;
    if (ac && ac.createDynamicsCompressor) {
      if (!t) { stopSong(0.35); cur = null; return; } if (now && now.n === t) return; if (ac.state !== 'running') return;
      const s = song(t); if (!s.buf) return; stopSong(0.9); cur = t;
      const src = ac.createBufferSource(), g = node(0); src.buffer = s.buf; src.loop = true; src.loopStart = PAD; src.loopEnd = Math.min(s.buf.duration, PAD + (LEN[t] || s.buf.duration - PAD * 2)); src.connect(g); g.connect(bgmB); src.start(0, PAD); ramp(g.gain, BV[t] || 0.25, 1.4); now = { n: t, s: src, g }; return;
    }
    if (ac || t === cur || performance.now() < retry) return;
    if (!bg) { bg = new Audio(); bg.loop = true; bg.volume = 0.25; } cur = t; if (!t) { bg.pause(); return; }
    try { bg.src = 'sfx/' + t + '.mp3'; const r = bg.play(); if (r && r.catch) r.catch(() => { cur = null; retry = performance.now() + 1500; }); } catch (e) { cur = null; retry = performance.now() + 1500; }
  }
  /* v7.91: after a phone call / Siri an iPhone leaves the audio context 'interrupted' (not 'suspended'), and coming back does not always count as a visible change - so every touch checks */
  function wake() { if (document.hidden) return; if (ac && ac.state !== 'running') { try { const r = ac.resume(); if (r && r.then) r.then(() => bgm(), () => { }); } catch (e) { } } if (bg && cur && on && bg.paused && performance.now() > retry) { retry = performance.now() + 1500; try { quiet(bg.play()); } catch (e) { } } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { retry = 0; wake(); return; } if (ac) { try { quiet(ac.suspend()); } catch (e) { } } if (bg) bg.pause(); });
  addEventListener('pageshow', () => { if (ready) wake(); });
  const files = n => [n].concat(Array.from({ length: (ALT[n] || 1) - 1 }, (_, i) => n + '_' + (i + 2)));
  const load = (n, k) => bytes(n).then(b => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then(buf => { bufs[n] = buf; }).catch(() => { if (k < 4) setTimeout(() => load(n, k + 1), 3000 * (k + 1)); });   /* lost on a short network cut = ask again */
  function init() {
    if (ready) { wake(); return; } ready = true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && location.protocol !== 'file:') { try { try { if (window.navigator && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } /* 아이폰 무음 스위치가 켜져 있어도 소리가 나게(예전 배경음과 같은 동작) */ ac = new AC(); } catch (e) { ac = null; } }
    if (ac) {
      out = ac.destination; if (ac.createDynamicsCompressor) { const c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.2; c.connect(ac.destination); out = c; }   /* 소리가 몰려도 찢어지지 않게 */
      sfxB = node(SV); sfxB.connect(out); bgmB = node(1); bgmB.connect(out); for (const n of N) for (const f of files(n)) load(f, 0);
    } else for (const n of N) { pool[n] = []; for (let i = 0; i < (n.startsWith('shot') || n === 'strike' ? 3 : 2); i++) { const a = new Audio('sfx/' + n + '.mp3'); a.preload = 'auto'; a.volume = 0.8; pool[n].push(a); } pool[n].i = 0; }
    bgm();
  }
  function fire(n, dl, rate, vol) {
    let f = n; if (ALT[n]) { turn[n] = ((turn[n] || 0) + 1) % ALT[n]; if (turn[n]) f = n + '_' + (turn[n] + 1); } const b = bufs[f] || bufs[n]; if (!b) return;
    if (ac.state !== 'running') { wake(); return; } const t = ac.currentTime || 0, k = grp(n), at = t + (dl || 0);
    for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
    if (!dl) { const L = live.filter(x => x.k === k && x.at <= t); if (L.length >= CAP[k]) { if (k !== 'big') return; const o = L[0]; try { ramp(o.g.gain, 0, 0.12); o.s.stop(t + 0.2); } catch (e) { } o.end = 0; } }
    const s = ac.createBufferSource(), g = node(vol == null ? 1 : vol), r = (rate || 1) * (k === 'shot' || k === 'hit' || n === 'tick' || n === 'card' ? 0.96 + Math.random() * 0.08 : 1); s.buffer = b; if (s.playbackRate) s.playbackRate.value = r; s.connect(g); g.connect(sfxB); s.start(at); live.push({ k, s, g, at, end: at + (b.duration || 0.3) / r });
    if (DUCK[n] && bgmB.gain.setTargetAtTime) { const p = bgmB.gain; p.cancelScheduledValues(at); p.setTargetAtTime(0.42, at, 0.05); p.setTargetAtTime(1, at + DUCK[n], 0.45); }
  }
  window.SND5 = {
    init, bgm, set(v) { on = son = v; bgm(); }, sw(b, s) { on = b; son = s; bgm(); }, get on() { return son; }, get bgmOn() { return on; }, get mode() { return ac ? 'webaudio' : 'audio'; }, get state() { return { ctx: ac && ac.state, bgm: now ? now.n : bg && !bg.paused ? cur : null, live: live.length, want, songs: Object.keys(songs).filter(k => songs[k].buf) }; },
    play(n, gap, rate, vol) {
      n = AL[n] || n; if (!son || !ready) return; const t = performance.now(), big = BIG.has(n); if (t - (last[n] || 0) < (gap || (n.startsWith('crit') ? 170 : grp(n) === 'shot' ? 110 : 70))) return;
      if (t - winT > 60) { winT = t; winN = 0; } if (!big && winN++ >= 3) return;   /* 60ms 안에 새 잔소리는 3개까지(배속 때 한꺼번에 몰리지 않게) */
      last[n] = t; if (window.SNDLOG) window.SNDLOG.push([Math.round(t), n]);
      if (ac) { try { fire(n, 0, rate, vol); } catch (e) { } return; }
      const p = pool[n]; if (!p) return; const a = p[p.i = (p.i + 1) % p.length]; try { a.currentTime = 0; quiet(a.play()); } catch (e) { }
    },
    /* 주사위 구르는 "드르륵": 0.075초 간격으로 미리 예약(화면이 끊겨도 고르게) · 멈출 때마다 조금씩 성겨짐 */
    roll(sec, n) { if (!son || !ready || !ac) return; if (window.SNDLOG) window.SNDLOG.push([Math.round(performance.now()), 'roll']); try { let t = 0.02, i = 0; while (t < sec - 0.05) { const k = t / sec; fire('tick', t, 1 - 0.12 * k, (n ? 0.8 : 1) * (0.75 + 0.35 * ((i++) % 2))); t += 0.068 + 0.03 * k * k; } } catch (e) { } },
  };
})();
