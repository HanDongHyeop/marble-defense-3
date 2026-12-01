// 복권 바운드 — 픽셀 그리기 도구. 화면 전체를 가로 270칸짜리 낮은 해상도로 그리고 통째로 키움(그림 · 글자 · 버튼 · 별 · 화살표가 모두 같은 픽셀 크기)
(function (root) {
  const P = {}; P.W = 270; P.H = 540;
  P.C = { bg: '#191a2e', pan: '#2a2c48', pan2: '#3a3e66', line: '#0d0d1a', hi: '#555a8c', tx: '#f4efdc', dim: '#9a9cc0', y: '#ffd23a', o: '#ff9a3a', r: '#ff5a5a', g: '#6ad06a', b: '#4aa8ff', p: '#b070ff', c: '#6ad0ff', paper: '#e9dfbf', paper2: '#cdbf96', silver: '#aab0c4', silver2: '#8088a4', silver3: '#d4d8e6' };
  const PAL = { k: '#14142a', w: '#ffffff', y: '#ffd23a', o: '#ff8a2a', r: '#e83a4a', b: '#3a78d8', c: '#7ad8ff', g: '#b8c0cc', d: '#5a6078', n: '#58c860', p: '#b070ff', q: '#6a3ab0', m: '#9a6a3a' };
  const BM = {
    shield: ['yyyyyyyyy', 'ywyyoyyym', 'yyyoooyym', 'yyyyoyyym', 'yyyyoyymm', 'yyyyoyymm', '.yyyyymm.', '.yyyyymm.', '..yyymm..', '...ymm...'],
    flame: ['....o....', '....oo...', '...ooo...', '..oooro..', '.ooyoorr.', '.oyyyorr.', 'ooywyyorr', 'oyywwyorr', 'roywwyorr', '.rooooor.'],
    snow: ['....c....', '.c..c..c.', '..c.c.c..', '...ccc...', 'ccccwcccc', '...ccc...', '..c.c.c..', '.c..c..c.', '....c....'],
    gear: ['..g.g.g..', '.ggggggg.', 'ggggggggg', '.ggdddgg.', 'gggdkdggg', '.ggdddgg.', 'ggggggggg', '.ggggggg.', '..g.g.g..'],
    bolt: ['....yy.', '...yyy.', '..yyy..', '.yyy...', 'yyyyyy.', '..wyyy.', '...yy..', '..yy...', '.yy....', '.y.....'],
    blank: ['d.....d', '.d...d.', '..d.d..', '...d...', '..d.d..', '.d...d.', 'd.....d'],
    gold: ['..yyyy..', '.ywwyyo.', 'ywyyyyyo', 'ywyooyyo', 'yyyooyyo', 'yyyyyyyo', '.oyyyyo.', '..oooo..'],
    ess: ['..ppp..', '.pwwpp.', 'pwppppp', 'ppppppq', '.ppppq.', '.pppqq.', '..pqq..', '...q...'],
    orig: ['...c...', '..cwc..', '.cwccb.', 'cwcccbb', '.cccbb.', '..cbb..', '...b...'],
    peek: ['.bbbb...', 'bwccb...', 'bcccb...', 'bcccb...', '.bbbb...', '....mm..', '.....mm.', '......mm'],
    bomb: ['.....y..', '....m...', '..dddd..', '.ddwddd.', 'ddwddddd', 'dddddddd', 'dddddddd', '.dddddd.', '..dddd..'],
    up: ['...y...', '..yyy..', '.yyyyy.', 'yyyyyyy', '..yyy..', '..yyy..', '..yyy..', '..yyy..'],
    lunch: ['.mmmmmm.', 'mwwwwwwm', 'mnnrrnnm', 'mmmmmmmm', 'mooooomm', 'mooooomm', '.mmmmmm.'],
    joker: ['p.....r', 'pp...rr', 'ppp.rrr', 'pppyrrr', '.ppyrr.', '..yyy..', '.wwwww.', '.wkwkw.', '..www..'],
    free: ['...n...', '...n...', '...n...', 'nnnnnnn', '...n...', '...n...', '...n...'],
    heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    star: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'],
    star0: ['..d..', '.ddd.', 'ddddd', '.ddd.', '.d.d.'],
    lock: ['.ggg.', 'g...g', 'ggggg', 'ggkgg', 'ggggg'],
    aup: ['..n..', '.nnn.', 'nnnnn'], adn: ['rrrrr', '.rrr.', '..r..'],
    unit: ['.www.', 'wwwww', '.www.', 'wwwww', 'w.w.w'],
    skull: ['.www.', 'wkwkw', 'wwwww', '.wkw.', '.www.'],
    swords: ['w.....w', '.w...w.', '..w.w..', '...w...', '..w.w..', '.m...m.', 'm.....m'],
    cart: ['m......', '.mmmmmm', '.mwmwmm', '.mmmmmm', '..d..d.'],
    tree: ['...n...', '..nnn..', '.nnnnn.', 'nnnnnnn', '...m...', '...m...'],
    x: ['r...r', '.r.r.', '..r..', '.r.r.', 'r...r'],
  };
  BM.gold5 = BM.gold;
  const DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001010010', '8': '111101111101111', '9': '111101111001111', '/': '001001010100100', '+': '000010111010000', '-': '000000111000000', 'L': '100100100100111', 'v': '000101101101010', '.': '000000000000010', '%': '101001010100101', 'x': '000101010101000' };
  let ctx;
  P.init = function (canvas) { ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; P.ctx = ctx; };
  P.rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
  P.frame = (x, y, w, h, c) => { P.rect(x, y, w, 1, c); P.rect(x, y + h - 1, w, 1, c); P.rect(x, y, 1, h, c); P.rect(x + w - 1, y, 1, h, c); };
  // 판: 바깥 어두운 선 1 + 위쪽 밝은 선 1 + 아래 그림자 1(모든 창 · 버튼이 같은 규칙)
  P.panel = function (x, y, w, h, fill, edge) {
    x |= 0; y |= 0; w |= 0; h |= 0; P.rect(x + 1, y, w - 2, h, P.C.line); P.rect(x, y + 1, w, h - 2, P.C.line);
    P.rect(x + 1, y + 1, w - 2, h - 2, fill || P.C.pan); P.rect(x + 2, y + 1, w - 4, 1, edge || P.C.hi); P.rect(x + 2, y + h - 2, w - 4, 1, 'rgba(0,0,0,0.28)');
  };
  P.icon = function (name, x, y, s, outline) {
    const b = BM[name]; if (!b) return; s = s || 1; x |= 0; y |= 0;
    if (outline) { ctx.fillStyle = PAL.k; for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) if (b[r][c] !== '.') ctx.fillRect(x + c * s - 1, y + r * s - 1, s + 2, s + 2); }
    for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) { const ch = b[r][c]; if (ch === '.') continue; ctx.fillStyle = PAL[ch]; ctx.fillRect(x + c * s, y + r * s, s, s); }
  };
  P.iconSize = (name, s) => { const b = BM[name]; return b ? [b[0].length * (s || 1), b.length * (s || 1)] : [0, 0]; };
  P.iconC = function (name, cx, cy, s, outline) { const [w, h] = P.iconSize(name, s); P.icon(name, Math.round(cx - w / 2), Math.round(cy - h / 2), s, outline); };
  // 아주 작은 숫자(3×5) — 머리 위 레벨 · 흔적 단계
  P.tiny = function (str, x, y, col, outline) {
    str = String(str); x |= 0; y |= 0; let cx = x;
    for (const ch of str) { const d = DIG[ch]; if (!d) { cx += 2; continue; }
      if (outline) { ctx.fillStyle = PAL.k; for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(cx + i % 3 - 1, y + ((i / 3) | 0) - 1, 3, 3); }
      cx += 4; }
    cx = x; ctx.fillStyle = col || '#fff';
    for (const ch of str) { const d = DIG[ch]; if (!d) { cx += 2; continue; } for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(cx + i % 3, y + ((i / 3) | 0), 1, 1); cx += 4; }
    return cx - x;
  };
  P.tinyW = str => { let w = 0; for (const ch of String(str)) w += DIG[ch] ? 4 : 2; return w - 1; };
  // 글자: 글꼴을 한 글자씩 작은 임시 캔버스에 그려 '켜짐/꺼짐'으로 굳힌 뒤 사각형으로 찍는다(번짐 없는 픽셀 글자 · 캔버스를 쌓아 두지 않음)
  const FONT = { n: ['12px Galmuri11', 12, 1], b: ['12px Galmuri11', 12, 1], s: ['10px Galmuri9', 10, 1], big: ['12px Galmuri11', 12, 2] };
  const GL = {}; let sc, sx;
  function glyph(ch, f) {
    const key = f + ch; let g = GL[key]; if (g) return g;
    // 4배로 크게 그린 뒤 칸 가운데만 읽는다(반 칸 어긋나도 획이 사라지거나 두꺼워지지 않음)
    const Z = 4, CW = 26, CH = 20; if (!sc) { sc = document.createElement('canvas'); sc.width = CW * Z; sc.height = CH * Z; sx = sc.getContext('2d', { willReadFrequently: true }); }
    const F = FONT[f]; sx.clearRect(0, 0, CW * Z, CH * Z); sx.font = F[0].replace(/^(\d+)px/, (m, n) => (n * Z) + 'px'); sx.textBaseline = 'alphabetic'; sx.textAlign = 'left'; sx.fillStyle = '#fff'; sx.fillText(ch, 4 * Z, 14 * Z);
    const adv = Math.max(1, Math.round(sx.measureText(ch).width / Z)), d = sx.getImageData(0, 0, CW * Z, CH * Z).data, runs = [];
    const on = (x, y) => d[((y * Z + 2) * CW * Z + x * Z + 2) * 4 + 3] >= 128;
    for (let y = 0; y < CH; y++) { let st = -1; for (let x = 0; x <= CW; x++) { const o = x < CW && on(x, y); if (o && st < 0) st = x; else if (!o && st >= 0) { runs.push(st - 4, y - 5, x - st); st = -1; } } }
    return (GL[key] = { adv, runs });
  }
  function runText(str, x, y, f, k) { for (const ch of str) { const g = glyph(ch, f), r = g.runs; for (let i = 0; i < r.length; i += 3) ctx.fillRect(x + r[i] * k, y + r[i + 1] * k, r[i + 2] * k, k); x += g.adv * k; } }
  P.tw = (str, f) => { f = f || 'n'; let w = 0; for (const ch of String(str)) w += glyph(ch, f).adv; return w * FONT[f][2]; };
  P.text = function (str, x, y, col, o) {   // o: {a: 'l'|'c'|'r', f: 'n'|'b'|'s'|'big', ol: true(아래 그림자) | 'full'(테두리)}
    o = o || {}; str = String(str); const f = o.f || 'n', k = FONT[f][2]; x = Math.round(x); y = Math.round(y);
    if (o.a === 'c') x -= P.tw(str, f) >> 1; else if (o.a === 'r') x -= P.tw(str, f);
    if (o.ol === 'full') { ctx.fillStyle = P.C.line; for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) runText(str, x + dx, y + dy, f, k); }
    else if (o.ol) { ctx.fillStyle = 'rgba(8,8,20,0.8)'; runText(str, x, y + k, f, k); }
    ctx.fillStyle = col || P.C.tx; runText(str, x, y, f, k);
  };
  P.wrap = function (str, x, y, w, col, o) {   // 줄바꿈 글 → 쓴 높이
    o = o || {}; const f = o.f || 'n', lh = o.lh || (f === 's' ? 11 : 13); let line = '', yy = y;
    for (const word of (String(str).match(/[^ ]+ ?| /g) || [])) { /* 뒤돌아보기 정규식은 옛 아이폰에서 오류라 쓰지 않음 */ if (P.tw(line + word, f) > w && line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; line = word; } else line += word; }
    if (line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; } return yy - y;
  };
  // 버튼: 같은 규격. 반환 = 눌림 판정용 상자
  P.hits = [];
  P.btn = function (x, y, w, h, label, o) {
    o = o || {}; const on = o.on !== false, col = on ? (o.col || '#3d8a4a') : '#3a3c52', hi = on ? (o.hi || '#7ad08a') : '#555a70';
    P.panel(x, y, w, h, col, hi); const f = o.f || 'b';
    if (o.icon) { const [iw] = P.iconSize(o.icon, 1); const tw = P.tw(label, f); const sx = Math.round(x + (w - iw - 3 - tw) / 2); P.icon(o.icon, sx, y + ((h - P.iconSize(o.icon, 1)[1]) >> 1), 1, true); P.text(label, sx + iw + 3, y + ((h - 11) >> 1), on ? '#fff' : '#9a9cb0', { f, ol: true }); }
    else P.text(label, x + w / 2, y + ((h - 11) >> 1), on ? '#fff' : '#9a9cb0', { a: 'c', f, ol: true });
    if (o.fn) P.hits.push({ x, y, w, h, fn: o.fn, on, z: o.z || 0, label });
  };
  P.hit = (x, y, w, h, fn, z) => P.hits.push({ x, y, w, h, fn, on: true, z: z || 0 });
  P.bar = function (x, y, w, h, r, col, bg) { P.rect(x - 1, y - 1, w + 2, h + 2, P.C.line); P.rect(x, y, w, h, bg || '#3a2030'); P.rect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, r)))), h, col); };
  P.stars = function (x, y, n, max) { for (let i = 0; i < (max || 3); i++) P.icon(i < n ? 'star' : 'star0', x + i * 6, y, 1, true); };
  // 그림(스프라이트 시트) 불러오기
  const IM = {}; P.img = function (src) { let i = IM[src]; if (!i) { i = IM[src] = new Image(); i.src = src; } return i.complete && i.naturalWidth ? i : null; };
  P.BM = BM; P.PAL = PAL; root.P5 = P;
})(window);
