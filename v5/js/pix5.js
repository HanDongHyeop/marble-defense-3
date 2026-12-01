// 복권 바운드 — 그리기 도구 v2(슬롯바운드 풍). 화면 = 가로 540칸. 좌표는 270칸 단위로 쓰고 2배로 찍는다(UI · 배경 = 2칸 픽셀, 캐릭터 · 글자 = 1칸 픽셀)
(function (root) {
  const P = {}; P.W = 270; P.H = 540;
  P.C = { bg: '#17131c', pan: '#3b3142', pan2: '#4a3f53', lo: '#241d2b', line: '#0f0b13', hi: '#63566d', tx: '#f3ead6', dim: '#a89fb2', y: '#f2c84b', o: '#ef9a3c', r: '#e2574f', g: '#7ed06a', b: '#62b0f0', p: '#b98af0', c: '#7fd6f2', tan: '#d8c59b', tan2: '#9a845a', tan3: '#f1e6c6', paper: '#eadfc0', paper2: '#cdbd94', silver: '#aeb2c2', silver2: '#7d8296', silver3: '#d6d9e4' };
  const PAL = { k: '#120e16', w: '#ffffff', y: '#f2c84b', o: '#ef8a2a', r: '#e2474a', b: '#3f7fdc', c: '#7fd6f2', g: '#b9c0cc', d: '#5c6076', n: '#6fcf5f', p: '#b98af0', q: '#6a3ab0', m: '#9a6a3a', t: '#d8c59b', e: '#f3ead6' };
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
    star: ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '.yyyyy.', '.yy.yy.', '.y...y.'],
    star0: ['...d...', '...d...', 'ddddddd', '.ddddd.', '.ddddd.', '.dd.dd.', '.d...d.'],
    lock: ['.ggg.', 'g...g', 'ggggg', 'ggkgg', 'ggggg'],
    aup: ['..n..', '.nnn.', 'nnnnn'], adn: ['rrrrr', '.rrr.', '..r..'],
    unit: ['..e..', '.eee.', '..e..', '.eee.', 'e.e.e', '.e.e.'],
    skull: ['.eeeee.', 'eeeeeee', 'ekkekke', 'eeeeeee', '.eekee.', '.e.e.e.'],
    battle: ['ee...........ee', 'eee.........eee', '.eee.......eee.', '..eee.....eee..', '...eee...eee...', '....eee.eee....', '.....eeeee.....', '......eee......', '.....eeeee.....', '....eee.eee....', '.y.eee...eee.y.', '.yyee.....eeyy.', '..yy.......yy..', '.mmyy.....yymm.', 'mm...y...y...mm'],
    swords: ['e.....e', '.e...e.', '..e.e..', '...e...', '..e.e..', '.m...m.', 'm.....m'],
    tree: ['...n...', '..nnn..', '.nnnnn.', 'nnnnnnn', '...m...', '...m...'],
    x: ['e...e', '.e.e.', '..e..', '.e.e.', 'e...e'],
    s_hp: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    s_atk: ['.....ee', '....eee', '...eee.', 'm.eee..', '.mee...', '.mm....', 'm..m...'],
    s_as: ['c..c...', '.c..c..', '..c..c.', '.c..c..', 'c..c...'],
    s_rng: ['.rrr.', 'r...r', 'r.r.r', 'r...r', '.rrr.'],
    ban: ['.ddd.', 'd..dd', 'd.d.d', 'dd..d', '.ddd.'],
    feed: ['..nnn..', '.n...n.', 'n..n..n', 'n.nnn.n', 'n..n..n', '.n...n.', '..nnn..'],
    bag: ['..mm..', '.m..m.', '.mmmm.', 'mmyymm', 'mmyymm', '.mmmm.'],
    chart: ['....b', '..n.b', '..n.b', 'r.n.b', 'r.n.b'],
    ff: ['e..e..', 'ee.ee.', 'eeeeee', 'ee.ee.', 'e..e..'],
    menu: ['eeeee', '.....', 'eeeee', '.....', 'eeeee'],
  };
  BM.gold5 = BM.gold;
  const DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001010010', '8': '111101111101111', '9': '111101111001111', '/': '001001010100100', '+': '000010111010000', '-': '000000111000000', 'L': '100100100100111', 'v': '000101101101010', '.': '000000000000010', '%': '101001010100101', 'x': '000101010101000' };
  let ctx;
  P.init = function (canvas) { ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; P.ctx = ctx; };
  P.rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  P.frame = (x, y, w, h, c) => { P.rect(x, y, w, 1, c); P.rect(x, y + h - 1, w, 1, c); P.rect(x, y, 1, h, c); P.rect(x + w - 1, y, 1, h, c); };
  P.panel = function (x, y, w, h, fill, edge) {   /* 창: 어두운 테 + 몸 + 위 밝은 줄 + 아래 그림자 */
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); P.rect(x + 1, y, w - 2, h, P.C.line); P.rect(x, y + 1, w, h - 2, P.C.line);
    P.rect(x + 1, y + 1, w - 2, h - 2, fill || P.C.pan); P.rect(x + 2, y + 1, w - 4, 1, edge || P.C.hi); P.rect(x + 2, y + h - 2, w - 4, 1, 'rgba(0,0,0,0.3)');
  };
  P.inset = function (x, y, w, h, fill) {   /* 칸: 안으로 들어간 어두운 칸 */
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); P.rect(x + 1, y, w - 2, h, P.C.line); P.rect(x, y + 1, w, h - 2, P.C.line); P.rect(x + 1, y + 1, w - 2, h - 2, fill || P.C.lo); P.rect(x + 1, y + 1, w - 2, 1, 'rgba(0,0,0,0.35)'); P.rect(x + 2, y + h - 1, w - 4, 1, 'rgba(255,255,255,0.08)');
  };
  P.parch = function (x, y, w, h) { P.rect(x - 1, y - 1, w + 2, h + 2, P.C.line); P.rect(x, y, w, h, P.C.tan); P.rect(x, y, w, 1, P.C.tan3); P.rect(x, y + h - 1, w, 1, P.C.tan2); P.rect(x + 3, y + 3, w - 6, h - 6, P.C.line); };
  P.icon = function (name, x, y, s, outline) {
    const b = BM[name]; if (!b) return; s = s || 1; x = Math.round(x); y = Math.round(y);
    if (outline) { ctx.fillStyle = PAL.k; for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) if (b[r][c] !== '.') ctx.fillRect(x + c * s - 1, y + r * s - 1, s + 2, s + 2); }
    for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) { const ch = b[r][c]; if (ch === '.') continue; ctx.fillStyle = PAL[ch]; ctx.fillRect(x + c * s, y + r * s, s, s); }
  };
  P.iconSize = (name, s) => { const b = BM[name]; return b ? [b[0].length * (s || 1), b.length * (s || 1)] : [0, 0]; };
  P.iconC = function (name, cx, cy, s, outline) { const [w, h] = P.iconSize(name, s); P.icon(name, Math.round(cx - w / 2), Math.round(cy - h / 2), s, outline); };
  P.tiny = function (str, x, y, col) { str = String(str); x = Math.round(x); y = Math.round(y); let cx = x; ctx.fillStyle = col || '#fff'; for (const ch of str) { const d = DIG[ch]; if (!d) { cx += 2; continue; } for (let i = 0; i < 15; i++) if (d[i] === '1') ctx.fillRect(cx + i % 3, y + ((i / 3) | 0), 1, 1); cx += 4; } return cx - x; };
  P.tinyW = str => { let w = 0; for (const ch of String(str)) w += DIG[ch] ? 4 : 2; return w - 1; };
  /* 글자: Neo둥근모 16px을 한 글자씩 켜짐/꺼짐으로 굳혀 1칸(화면 540 기준) 픽셀로 찍는다. n = 본문(높이 8) · big = 제목(높이 16) */
  const KS = { n: 0.5, b: 0.5, s: 0.5, big: 1 };
  const GL = {}; let sc, sx;
  function glyph(ch) {
    let g = GL[ch]; if (g) return g;
    const Z = 3, CW = 26, CH = 24; if (!sc) { sc = document.createElement('canvas'); sc.width = CW * Z; sc.height = CH * Z; sx = sc.getContext('2d', { willReadFrequently: true }); }
    sx.clearRect(0, 0, CW * Z, CH * Z); sx.font = (16 * Z) + 'px NeoDGM, Galmuri11'; sx.textBaseline = 'alphabetic'; sx.textAlign = 'left'; sx.fillStyle = '#fff'; sx.fillText(ch, 4 * Z, 18 * Z);
    const adv = Math.max(1, Math.round(sx.measureText(ch).width / Z)), d = sx.getImageData(0, 0, CW * Z, CH * Z).data, runs = [];
    const on = (x, y) => d[((y * Z + 1) * CW * Z + x * Z + 1) * 4 + 3] >= 128;
    for (let y = 0; y < CH; y++) { let st = -1; for (let x = 0; x <= CW; x++) { const o = x < CW && on(x, y); if (o && st < 0) st = x; else if (!o && st >= 0) { runs.push(st - 4, y - 5, x - st); st = -1; } } }
    return (GL[ch] = { adv, runs });
  }
  function runText(str, x, y, k) { for (const ch of str) { const g = glyph(ch), r = g.runs; for (let i = 0; i < r.length; i += 3) ctx.fillRect(x + r[i] * k, y + r[i + 1] * k, r[i + 2] * k, k); x += g.adv * k; } }
  P.tw = (str, f) => { let w = 0; for (const ch of String(str)) w += glyph(ch).adv; return Math.ceil(w * KS[f || 'n']); };
  P.text = function (str, x, y, col, o) {   /* o: {a: 'l'|'c'|'r', f: 'n'|'big', ol: true(그림자) | 'full'(테두리)} */
    o = o || {}; str = String(str); const f = o.f || 'n', k = KS[f]; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
    if (o.a === 'c') x -= Math.round(P.tw(str, f)) / 2; else if (o.a === 'r') x -= P.tw(str, f);
    if (o.ol === 'full') { ctx.fillStyle = P.C.line; for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k], [k, k], [-k, k], [k, -k], [-k, -k]]) runText(str, x + dx, y + dy, k); }
    else if (o.ol) { ctx.fillStyle = 'rgba(10,6,14,0.85)'; runText(str, x, y + k, k); }
    ctx.fillStyle = col || P.C.tx; runText(str, x, y, k);
  };
  P.wrap = function (str, x, y, w, col, o) {
    o = o || {}; const f = o.f || 'n', lh = o.lh || (f === 'big' ? 18 : 10); let line = '', yy = y;
    for (const word of (String(str).match(/[^ ]+ ?| /g) || [])) { if (P.tw(line + word, f) > w && line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; line = word; } else line += word; }
    if (line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; } return yy - y;
  };
  P.hits = [];
  P.BTN = { green: ['#4f9a4a', '#8fdc7c'], red: ['#b8443a', '#f08a6a'], blue: ['#3f6aa8', '#7fb0f0'], gray: ['#51465a', '#7b6d86'], gold: ['#b98a2a', '#f2d06a'], off: ['#2e2734', '#463c4f'] };
  P.btn = function (x, y, w, h, label, o) {
    o = o || {}; const on = o.on !== false, st = P.BTN[on ? (o.col || 'gray') : 'off']; P.panel(x, y, w, h, st[0], st[1]); P.rect(x + 1, y + h - 3, w - 2, 2, 'rgba(0,0,0,0.22)');
    const tc = on ? '#fff' : '#8f869a', f = o.f || 'n', ty = y + ((h - 8) >> 1) - 1;
    if (o.icon) { const sz = P.iconSize(o.icon, 1), tw = label ? P.tw(label, f) + 3 : 0, sx0 = Math.round(x + (w - sz[0] - tw) / 2); P.icon(o.icon, sx0, y + ((h - sz[1]) >> 1) - 1, 1, true); if (label) P.text(label, sx0 + sz[0] + 3, ty, tc, { f, ol: true }); }
    else P.text(label, x + w / 2, ty, tc, { a: 'c', f, ol: true });
    if (o.fn) P.hits.push({ x, y, w, h, fn: o.fn, on, z: o.z || 0, label });
  };
  P.hit = (x, y, w, h, fn, z, label) => P.hits.push({ x, y, w, h, fn, on: true, z: z || 0, label });
  P.bar = function (x, y, w, h, r, col, bg) { P.rect(x - 1, y - 1, w + 2, h + 2, P.C.line); P.rect(x, y, w, h, bg || '#3a2030'); P.rect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, r)))), h, col); };
  P.stars = function (x, y, n, max, s) { s = s || 1; for (let i = 0; i < (max || 3); i++) P.icon(i < n ? 'star' : 'star0', x + i * 8 * s, y, s, true); };
  const IM = {}; P.img = function (src) { let i = IM[src]; if (!i) { i = IM[src] = new Image(); i.src = src; } return i.complete && i.naturalWidth ? i : null; };
  /* 그림을 한 색 실루엣으로(선택 테두리용 · 임시 캔버스 하나만 돌려 씀) */
  let tc, tx2; P.silhouette = function (im, sx0, sy0, sw, sh, col) { if (!tc) { tc = document.createElement('canvas'); tc.width = 160; tc.height = 160; tx2 = tc.getContext('2d'); } tx2.globalCompositeOperation = 'source-over'; tx2.clearRect(0, 0, 160, 160); tx2.drawImage(im, sx0, sy0, sw, sh, 0, 0, sw, sh); tx2.globalCompositeOperation = 'source-in'; tx2.fillStyle = col; tx2.fillRect(0, 0, sw, sh); return tc; };
  P.BM = BM; P.PAL = PAL; root.P5 = P;
})(window);
