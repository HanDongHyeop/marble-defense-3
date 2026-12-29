/* 2026-12-29 오너 "가로 탐험인데 유닛이 아직 오른쪽 위를 본다": 탐험 장면의 대원 = 오른쪽 옆모습 한 장(img/xs/<칸>.webp, 표 js/exside5art.js — 굽기 art_src/exp_side_20261229/bake.py).
   ★프로토타입 움직임: 그림은 서 있는 한 장뿐이라 숨쉬기 · 걸음 들썩임 · 공격 내딛기 · 맞을 때 밀림은 코드(자리 · 기울기 · 눌림 값)로 줌. PixelLab 동작 줄이 생기면 표에 walk · atk를 넣어 바꿔 끼움(autodev의 옆모습 준비 문서).
   걸음은 시간이 아니라 움직인 거리로 넘김(한 걸음 = 몸 높이의 0.3배) · 때리는 순간은 원래 공격 그림의 닿는 장과 같은 시각. 끄기 ?exside=0(옛 뒷모습) */
(function () {
  const T = window.EXSIDE_ART || {}, OFF = /[?&]exside=0/.test(location.search), cl = v => Math.max(0, Math.min(1, v)), eo = k => 1 - Math.pow(1 - cl(k), 3), io = k => { k = cl(k); return k * k * (3 - 2 * k); };
  const U = window.EXSIDE = { of: art => OFF ? null : T[art.slice(3)] || null };
  /* 공격 한 번의 자세: t = 지난 장 수, hit = 닿는 장, n = 전체 장 → 앞뒤 자리(몸 높이 몫) · 기울기 · 눌림. 준비 길게(뒤로 젖힘) → 짧게 내딛음 → 첫 자세로 */
  U.pose = (t, hit, n, far) => { const w = hit * 0.84, P = far ? { b: -0.04, br: -0.05, f: -0.09, fr: -0.1 } : { b: -0.12, br: -0.15, f: 0.3, fr: 0.2 };
    if (t < w) { const k = io(t / (w * 0.7)); return { x: P.b * k, r: P.br * k, s: -0.035 * k }; }
    if (t < hit) { const k = Math.pow((t - w) / (hit - w), 2); return { x: P.b + (P.f - P.b) * k, r: P.br + (P.fr - P.br) * k, s: -0.035 + 0.055 * k }; }
    const h = (t - hit) / (n - hit), k = 1 - io((h - 0.22) / 0.78); return { x: P.f * k, r: P.fr * k, s: 0.02 * k }; };
  const wx = (E, m) => { const s = E.s / 2, h = E.bh * s, co = Math.cos(m.r), si = Math.sin(m.r); return (x, y) => [m.x * h + (x * co - y * si) * s, (x * si + y * co) * s * (1 + m.s)]; };
  /* 무기 끝(발밑 기준 좌표, 배율 곱하기 전) — 탄은 여기서 나감 */
  U.tip = (E, hit, n, far) => wx(E, U.pose(hit, hit, n, far))(E.tip[0], E.tip[1]);
  /* 앞으로 무기가 나가는 길이(화면 px) — 적과 서는 거리 · 공격하며 몸이 옮겨 간 만큼 — 그림자가 따라감 */
  U.reach = (E, sc) => (E.w - E.ax) * E.s / 2 * sc;
  U.shift = (E, sc, o) => o.at == null ? 0 : U.pose(o.at, o.hit, o.n, o.far).x * E.bh * E.s / 2 * sc;
  /* o: t 시각 · dist 걸은 거리(화면 px) · walk · at/hit/n 공격 · far · hurt 맞은 뒤 초 · alpha */
  U.draw = (P, E, x, y, sc, o) => { const im = P.img(E.src); if (!im) return false; const c = P.ctx, s = E.s / 2 * sc, h = E.bh * s; let m = { x: 0, r: 0, s: 0 }, up = 0;
    if (o.at != null) m = U.pose(o.at, o.hit, o.n, o.far);
    else if (o.walk) { const st = 0.3 * h, p = o.dist / st, q = p - Math.floor(p); up = 0.03 * h * (1 - Math.cos(2 * Math.PI * q)) / 2; m = { x: 0, r: 0.02 + 0.022 * Math.sin(Math.PI * p), s: -0.022 * (1 + Math.cos(2 * Math.PI * q)) / 2 }; }   /* 발 닿는 순간(q = 0) 가장 낮고 눌림 */
    else m.s = 0.013 * Math.sin(o.t * 3);
    const hk = o.hurt >= 0 && o.hurt < 0.16 ? Math.sin(o.hurt / 0.16 * Math.PI) : 0; m.x -= 0.035 * hk; m.r -= 0.03 * hk;
    const put = () => c.drawImage(im, 0, 0, E.w, E.h, -E.ax * s, -E.ay * s, E.w * s, E.h * s);
    c.save(); c.imageSmoothingEnabled = true; if (o.alpha != null) c.globalAlpha *= o.alpha; c.translate(x + m.x * h, y - up); c.scale(1 - m.s * 0.6, 1 + m.s); c.rotate(m.r); put(); if (o.hurt >= 0 && o.hurt < 0.1) { c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.75; put(); } c.restore(); return true; };
  /* 2026-12-29 오너 "몬스터도 옆면을 봐야 해, 오른쪽에서 나오니 왼쪽을 보는 옆모습으로": 탐험 몬스터 · 보스 = 왼쪽 옆모습 한 장(img/xm/, 표 js/exside5mon.js — 굽기 art_src/exp_mon_side_20261229/bake.py). 본 전투는 그대로.
     ★프로토타입 움직임(코드): 걷는 것 = 거리로 넘기는 들썩임 · 떠다니는 것(fl) = 천천히 오르내림 · 땅에 박힌 것(rt: 촉수 구멍 · 모래 더미 · 용암 못) = 바닥은 그대로 두고 위쪽만 기울임, 등장은 바닥이 먼저 벌어지고 몸이 자라 오름 */
  const TM = window.EXSIDE_MON || {}, BL = 0.35, ML = 0.6;   /* 내딛는 길이 몫: 보스 BL · 붙어 싸우는 무리 ML(앞줄 대원 위로 안 올라감) */
  U.mon = art => OFF ? null : TM[art.slice(4)] || null;
  /* 떠 있는 높이(화면 px) — 생명력 칸이 따라 올라감 */
  U.lift = (E, sc) => E.fl ? 0.08 * E.bh * E.s / 2 * sc : 0;
  U.mtip = (E, sc) => [E.tip[0] * E.s / 2 * sc, E.tip[1] * E.s / 2 * sc - U.lift(E, sc)];
  U.mshift = (E, sc, o) => E.rt || o.at == null || o.die != null ? 0 : -U.pose(o.at, o.hit, o.n, o.far).x * (o.boss ? BL : o.far ? 1 : ML) * E.bh * E.s / 2 * sc;
  /* o: t · dist · walk · at/hit/n/far · hurt 맞은 뒤 초 · born/rise 등장 뒤 초/길이 · cast 포효 뒤 초(0.62초) · die 쓰러진 뒤 초 · boss */
  U.drawMon = (P, E, x, y, sc, o) => { const im = P.img(E.src); if (!im) return false; const c = P.ctx, s = E.s / 2 * sc, h = E.bh * s; let m = { x: 0, r: 0, s: 0 }, up = E.fl ? U.lift(E, sc) + 0.022 * h * Math.sin(o.t * 2.2) : 0, al = 1, dn = 0, gx = 1, gy = 1, fl = o.hurt >= 0 && o.hurt < 0.1 ? 0.9 * (1 - o.hurt / 0.1) : 0;
    if (o.die != null) { const t = o.die; fl = t < 0.12 ? 1 : 0; if (o.boss) { const k = io(t / 0.85); al = cl((1.05 - t) / 0.35); m = { x: t < 0.5 ? 0.012 * Math.sin(t * 90) : 0, r: -0.16 * k, s: -0.1 * k }; up *= 1 - io(t / 0.4); gy = 1 - (E.rt ? 0.62 : 0.4) * k; gx = E.rt ? 1 - 0.12 * k : 1 + 0.05 * k; if (E.rt) m.r *= 0.5; } else { al = cl(1 - t / 0.16); m.s = 0.4 * t; } }
    else if (o.born != null && o.born < o.rise) { const k = eo(o.born / o.rise); if (E.rt) { const q = o.born / o.rise, b = cl((q - 0.18) / 0.82), e = 1 - Math.pow(1 - b, 3); gx = 0.25 + 0.75 * eo(q / 0.32); gy = 0.1 + 0.9 * e + 0.09 * Math.sin(Math.PI * b); al = cl(q / 0.06); } else dn = h * 1.05 * (1 - k); m.x = 0.012 * Math.sin(o.born * 60) * (1 - k); }
    else if (o.cast != null && o.cast < 0.9) { const k = o.cast / 0.62, b = io(k / 0.42), f = eo((k - 0.42) / 0.2) * (1 - io((k - 1) / 0.45)); m = k < 0.42 ? { x: -0.05 * b, r: -0.13 * b, s: -0.04 * b } : { x: -0.05 + 0.15 * f, r: -0.13 + 0.27 * f, s: -0.04 + 0.11 * f }; if (k > 1) { const q = 1 - io((k - 1) / 0.45); m = { x: 0.1 * q, r: 0.14 * q, s: 0.07 * q }; } }
    else if (o.at != null) { m = U.pose(o.at, o.hit, o.n, o.far); m.x *= o.boss ? BL : o.far ? 1 : ML; }
    else if (o.walk && !E.fl && !E.rt) { const st = 0.3 * h, p = o.dist / st, q = p - Math.floor(p); up = 0.03 * h * (1 - Math.cos(2 * Math.PI * q)) / 2; m = { x: 0, r: 0.02 + 0.022 * Math.sin(Math.PI * p), s: -0.022 * (1 + Math.cos(2 * Math.PI * q)) / 2 }; }
    else { m.s = 0.013 * Math.sin(o.t * 3); if (E.rt) m.r = 0.035 * Math.sin(o.t * 1.7); else if (E.fl) m.r = 0.02 * Math.sin(o.t * 1.3); }
    if (o.die == null) { const hk = o.hurt >= 0 && o.hurt < 0.16 ? Math.sin(o.hurt / 0.16 * Math.PI) : 0; m.x -= 0.03 * hk; m.r -= 0.025 * hk; }
    const put = () => c.drawImage(im, 0, 0, E.w, E.h, -E.ax * s, -E.ay * s, E.w * s, E.h * s);
    c.save(); c.imageSmoothingEnabled = true; if (al < 1) c.globalAlpha *= al; if (dn > 0) { c.beginPath(); c.rect(x - h * 2, y - h * 3, h * 4, h * 3 + 1); c.ellipse(x, y + 1, Math.max(E.shw * s * 0.62, 12), h * 0.09, 0, 0, Math.PI); c.clip(); }   /* 땅에서 솟을 때 땅 아래는 안 보임 — 잘리는 끝은 일자가 아니라 구멍 테처럼 둥글게 */
    c.translate(x - (E.rt ? 0 : m.x * h), y - up + dn); c.scale((1 - m.s * 0.6) * gx, (1 + m.s) * gy); if (E.rt) c.transform(1, 0, m.r + m.x * 0.9, 1, 0, 0); else c.rotate(-m.r); put(); if (fl > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha *= Math.min(1, fl); put(); } c.restore(); return true; };
})();
