// 복권 바운드 — 그리기 도구 v2(슬롯바운드 풍). 화면 = 가로 540칸. 좌표는 270칸 단위로 쓰고 2배로 찍는다(UI · 배경 = 2칸 픽셀, 캐릭터 · 글자 = 1칸 픽셀)
(function (root) {
  const P = {}; P.W = 270; P.H = 540;
  P.C = { bg: '#17131c', pan: '#3b3142', pan2: '#4a3f53', lo: '#241d2b', line: '#0f0b13', hi: '#63566d', tx: '#f3ead6', dim: '#cdbb98', y: '#f2c84b', o: '#ef9a3c', r: '#e2574f', g: '#7ed06a', b: '#62b0f0', p: '#b98af0', c: '#7fd6f2', tan: '#d8c59b', tan2: '#9a845a', tan3: '#f1e6c6', paper: '#eadfc0', paper2: '#cdbd94', silver: '#aeb2c2', silver2: '#7d8296', silver3: '#d6d9e4' };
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
    mark: ['...c...', '..cwc..', '.cwccb.', 'cwcccbb', '.cccbb.', '..cbb..', '...b...'],   /* 2026-12-25 보스 인장 = 그림 img/icon/mark.png(이 비트맵은 자리 크기만) */
    peek: ['.bbbb...', 'bwccb...', 'bcccb...', 'bcccb...', '.bbbb...', '....mm..', '.....mm.', '......mm'],
    bomb: ['.....y..', '....m...', '..dddd..', '.ddwddd.', 'ddwddddd', 'dddddddd', 'dddddddd', '.dddddd.', '..dddd..'],
    up: ['...y...', '..yyy..', '.yyyyy.', 'yyyyyyy', '..yyy..', '..yyy..', '..yyy..', '..yyy..'],
    lunch: ['.mmmmmm.', 'mwwwwwwm', 'mnnrrnnm', 'mmmmmmmm', 'mooooomm', 'mooooomm', '.mmmmmm.'],
    joker: ['p.....r', 'pp...rr', 'ppp.rrr', 'pppyrrr', '.ppyrr.', '..yyy..', '.wwwww.', '.wkwkw.', '..www..'],
    free: ['...n...', '...n...', '...n...', 'nnnnnnn', '...n...', '...n...', '...n...'],
    heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    clover: ['.nn...nn.', 'nwnn.nnwn', 'nnnn.nnnn', '.nnnennn.', '....e....', '.nnnennn.', 'nnnn.nnnn', '.nn.m.nn.', '.....m...'],
    star: ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '.yyyyy.', '.yy.yy.', '.y...y.'],
    star0: ['...d...', '...d...', 'ddddddd', '.ddddd.', '.ddddd.', '.dd.dd.', '.d...d.'],
    lock: ['.ggg.', 'g...g', 'ggggg', 'ggkgg', 'ggggg'],
    aup: ['..n..', '.nnn.', 'nnnnn'], adn: ['rrrrr', '.rrr.', '..r..'],
    unit: ['..e..', '.eee.', '..e..', '.eee.', 'e.e.e', '.e.e.'],
    skull: ['.eeeee.', 'eeeeeee', 'ekkekke', 'eeeeeee', '.eekee.', '.e.e.e.'],
    battle: ['ee...........ee', 'eee.........eee', '.eee.......eee.', '..eee.....eee..', '...eee...eee...', '....eee.eee....', '.....eeeee.....', '......eee......', '.....eeeee.....', '....eee.eee....', '.y.eee...eee.y.', '.yyee.....eeyy.', '..yy.......yy..', '.mmyy.....yymm.', 'mm...y...y...mm'],
    bagi: ['..mmmm..', '.m....m.', 'yyyyyyyy', 'ynnnnnny', 'ynnyynny', 'ynnnnnny', 'yyyyyyyy'],
    swords: ['e.....e', '.e...e.', '..e.e..', '...e...', '..e.e..', '.m...m.', 'm.....m'],
    tree: ['...n...', '..nnn..', '.nnnnn.', 'nnnnnnn', '...m...', '...m...'],
    x: ['e...e', '.e.e.', '..e..', '.e.e.', 'e...e'],
    s_hp: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    s_atk: ['.....ee', '....eee', '...eee.', 'm.eee..', '.mee...', '.mm....', 'm..m...'],
    s_as: ['c..c...', '.c..c..', '..c..c.', '.c..c..', 'c..c...'],
    s_rng: ['.rrr.', 'r...r', 'r.r.r', 'r...r', '.rrr.'],
    ban: ['.ddd.', 'd..dd', 'd.d.d', 'dd..d', '.ddd.'],
    check: ['......w', '.....ww', 'w...ww.', 'ww.ww..', '.www...', '..w....'],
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
  P.frame = (x, y, w, h, c) => { if (P.qaBox && w > 8 && h > 8) P.qaBox('b', 'frame', x, y, w, h); P.rect(x, y, w, 1, c); P.rect(x, y + h - 1, w, 1, c); P.rect(x, y, 1, h, c); P.rect(x + w - 1, y, 1, h, c); };
  /* 2026-12-10 톤 바꾸기(autodev/11_톤_기준서.md · 시안 art_src/tone_v1/mock_A.png → 부품 모음 kit_K.png → tools/ui_kit5.py → img/ui/): 판 · 칸 · 단추를 그림 9분할로.
     그림 1px = 캔버스 뒷면 1px = 논리 0.5px. c = 모서리(그림 px), 작은 칸에서는 모서리를 비율대로 줄임. 그림이 아직 안 왔으면 예전 코드 그리기로 */
  P.UI = { m_inset: { c: 7 }, m_chip: { c: 6 }, m_slot: { c: 6 }, m_stitch: { c: 8 }, m_blue: { c: 8 }, m_green: { c: 8 }, m_red: { c: 8 }, m_gold: { c: 8 }, m_off: { c: 8 }, m_gray: { c: 6 },   /* 시안 A에서 직접 자른 부품(tools/ui_mock5.py, 2026-12-10 오너 '황동 · 디테일 과함' 뒤) */
    inset: { c: 16 }, slot: { c: 16 }, chip: { c: 13 }, banner: { c: 18 }, stitch: { c: 18 }, frame: { c: 26, m: 10 }, tab_on: { c: 14 }, tab_off: { c: 14 }, t_on: { c: 6 }, t_off: { c: 6 }, btn_blue: { c: 15 }, btn_green: { c: 15 }, btn_gold: { c: 15 }, btn_red: { c: 15 }, btn_off: { c: 15 }, grade: { c: 12 }, unit: { c: 16 } };
  /* v7.44 오너 2차(2026-12-21) '월계관 · 황금 테두리 · 옛 판타지풍 장식이 올드' → 갈색 + 금테 판 · 단추 · 띠를 스팀형 무광 자주 키트(img/ui/lb4_*, PixelLab create_ui_asset · tools/lobby4_cut5.py)로 바꿔 끼움.
     같은 자리 · 같은 크기, 그림만 바뀜(코드 도형 아님). ?skin=v743 = 바로 전 갈색 + 금테 비교용 */
  const SKIN = /[?&]skin=v743/.test(location.search) ? {} : { m_inset: 'lb4_tile', m_chip: 'lb4_sq', m_slot: 'lb4_sq', m_stitch: 'lb4_panel', m_blue: 'lb4_btn2_blue', m_green: 'lb4_btn2_go', m_red: 'lb4_btn2_red', m_gold: 'lb4_btn2_or', m_off: 'lb4_btn2_off', m_gray: 'lb4_btn2',
    inset: 'lb4_tile', slot: 'lb4_sq', chip: 'lb4_chip', banner: 'lb4_chip', stitch: 'lb4_panel', frame: 'lb4_panel', tab_on: 'lb4_btn_on', tab_off: 'lb4_btn', btn_blue: 'lb4_btn2_blue', btn_green: 'lb4_btn2_go', btn_gold: 'lb4_btn2_or', btn_red: 'lb4_btn2_red', btn_off: 'lb4_btn2_off',
    t_on: 'lb4_btn_on', t_off: 'lb4_btn', r_wave: 'lb4_chip', r_boss: 'lb4_btn2_red', r_tut: 'lb4_chip_on', r_warn: 'lb4_btn2_red', r_tag: 'lb4_chip', m_tray: 'lb4_tile', '../g/hud_plate': 'lb4_chip', '../g/wave_strip': 'lb4_chip' };
  /* v7.45 오너 3차(2026-12-21) '인게임도 제대로 된 스팀형 · 한 줄 선 상자 나열은 스팀형이 아님 · 금 대신 은색' → 은색 강철 키트(img/ui/ig5_*, PixelLab · tools/ingame5_cut.py)를 한 겹 더 얹음.
     창 · 단추 · 칸 · 띠가 같은 강철 판(두께 · 리벳 · 안쪽 홈 · 위 빛 · 아래 그림자). 로비 큰 판 · PLAY 도 같은 키트(한 풍). ?ig=v744 = 바로 전 무광 자주 키트 */
  const IG5 = !/[?&](skin=v743|ig=v744)/.test(location.search);
  if (IG5) Object.assign(SKIN, { m_inset: 'ig5_inset', m_chip: 'ig5_inset', m_slot: 'ig5_inset', m_stitch: 'ig5_panel', m_blue: 'ig5_blue', m_green: 'ig5_green', m_red: 'ig5_red', m_gold: 'ig5_or', m_off: 'ig5_off', m_gray: 'ig5_btn',
    inset: 'ig5_inset', slot: 'ig5_inset', chip: 'ig5_plate', banner: 'ig5_plate', stitch: 'ig5_panel', frame: 'ig5_panel', tab_on: 'ig5_blue', tab_off: 'ig5_btn', btn_blue: 'ig5_blue', btn_green: 'ig5_green', btn_gold: 'ig5_or', btn_red: 'ig5_red', btn_off: 'ig5_off',
    t_on: 'ig5_blue', t_off: 'ig5_btn', r_wave: 'ig5_lcd', r_boss: 'ig5_red', r_tut: 'ig5_blue', r_warn: 'ig5_red', r_tag: 'ig5_plate', m_tray: 'ig5_inset', '../g/wave_strip': 'ig5_lcd',
    lb4_panel: 'ig5_panel', lb4_panel_on: 'ig5_panel_on', lb4_btn: 'ig5_btn', lb4_btn_go: 'ig5_green', lb4_btn2: 'ig5_btn', lb4_btn2_go: 'ig5_green', lb4_btn2_off: 'ig5_off', lb4_btn2_red: 'ig5_red', lb4_btn2_blue: 'ig5_blue', lb4_btn2_or: 'ig5_or',
    lb4_btn_red: 'ig5_red', lb4_btn_blue: 'ig5_blue', lb4_btn_or: 'ig5_or' });
  /* v7.46 오너 4차(2026-12-21 '버튼 디테일 위에 글자가 올라가 선 · 무늬가 비침 · 장식 과함 · 글자 둘레 여백 넉넉히'): 모든 단추 = 단순한 육각 판(ig5_h*, 가운데 무늬 없는 깨끗한 면 · 얇은 은색 안쪽 선).
     ?btn=v745 = 바로 전 강철 단추(안쪽 테 · 리벳) 비교용 */
  const HB = IG5 && !/[?&]btn=v745/.test(location.search);
  if (HB) Object.assign(SKIN, { m_blue: 'ig5_hblue', m_green: 'ig5_hgo', m_red: 'ig5_hred', m_gold: 'ig5_hor', m_off: 'ig5_hoff', m_gray: 'ig5_hbtn', tab_on: 'ig5_hblue', tab_off: 'ig5_hbtn', btn_blue: 'ig5_hblue', btn_green: 'ig5_hgo', btn_gold: 'ig5_hor', btn_red: 'ig5_hred', btn_off: 'ig5_hoff',
    t_on: 'ig5_hblue', t_off: 'ig5_hbtn', lb4_btn: 'ig5_hbtn', lb4_btn_go: 'ig5_hgo', lb4_btn2: 'ig5_hbtn', lb4_btn2_go: 'ig5_hgo', lb4_btn2_off: 'ig5_hoff', lb4_btn2_red: 'ig5_hred', lb4_btn2_blue: 'ig5_hblue', lb4_btn2_or: 'ig5_hor', lb4_btn_red: 'ig5_hred', lb4_btn_blue: 'ig5_hblue', lb4_btn_or: 'ig5_hor' });
  Object.assign(P.UI, { ig5_dwin: { c: 20 }, ig5_dwin2: { c: 20 }, ig5_panel_fail: { c: 28 }, ig5_tray: { c: 2 }, ig5_tray_v767: { c: 2 }, ig5_slotbox: { c: 14 }, ig5_tray_v760: { c: 2 }, ig5_tray_v766: { c: 2 }, ig5_panel: { c: 28 }, ig5_panel_on: { c: 28 }, ig5_plate: { c: 22 }, ig5_inset: { c: 18 }, ig5_row: { c: 6 }, ig5_cream: { c: 8 }, ig5_btn: { c: 16 }, ig5_green: { c: 16 }, ig5_red: { c: 16 }, ig5_blue: { c: 16 }, ig5_or: { c: 16 }, ig5_off: { c: 16 },
    ig5_lcd: { c: 16 }, ig5_bar: { c: 12 }, ig5_tab: { c: 24 }, ig5_tab_on: { c: 24 }, ig5_nudge: { c: 6 }, ig5_roll_go: { c: 12 }, ig5_roll_red: { c: 12 }, ig5_roll_off: { c: 12 }, ig5_hud_div: { c: 2 }, ig5_hbtn: { c: 17 }, ig5_hgo: { c: 17 }, ig5_hvio: { c: 17 }, ig5_hred: { c: 17 }, ig5_hblue: { c: 17 }, ig5_hor: { c: 17 }, ig5_hoff: { c: 17 }, sb_cy: { c: 8 }, sb_gr: { c: 8 }, sb_pk: { c: 8 }, sb_gy: { c: 8 }, sb_btn: { c: 8 }, sb_on: { c: 8 }, sb_go: { c: 8 }, sb_no: { c: 8 } });
  P.SKIN = SKIN; P.IG5 = IG5; P.HB = HB;
  P.nine = function nineBase(name, x, y, w, h, a) {
    { const sk = SKIN[name]; if (sk && P.UI[sk]) { const r = nineBase(sk, x, y, w, h, a); if (r) return r; } }   /* 새 키트가 아직 안 불렸으면 예전 그림으로(정렬 점검 기록은 바깥 이름 하나만) */
    const im = P.img('img/ui/' + name + '.png'), U = P.UI[name]; if (!im || !U) return false;
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w <= 0 || h <= 0) return true;
    const iw = im.naturalWidth, ih = im.naturalHeight, c = U.c, cl = Math.min(c / 2, w / 2, h / 2), ctx2 = P.ctx;   /* cl = 그릴 모서리(논리 px) */
    const m = U.m, sx = [0, c, m ? c + m : iw - c, iw], sy = [0, c, m ? c + m : ih - c, ih], sx2 = m ? iw - c : sx[2], sy2 = m ? ih - c : sy[2], dx = [x, x + cl, x + w - cl, x + w], dy = [y, y + cl, y + h - cl, y + h];
    const sm = ctx2.imageSmoothingEnabled; ctx2.imageSmoothingEnabled = cl < c / 2;   /* 줄여 그릴 때만 부드럽게 */
    if (a != null) ctx2.globalAlpha = a;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const s0x = i === 2 ? sx2 : sx[i], s0y = j === 2 ? sy2 : sy[j], sw = i === 2 ? iw - sx2 : sx[i + 1] - sx[i], sh = j === 2 ? ih - sy2 : sy[j + 1] - sy[j], dw = dx[i + 1] - dx[i], dh = dy[j + 1] - dy[j]; if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx2.drawImage(im, s0x, s0y, sw, sh, dx[i], dy[j], dw + (i < 2 ? 0.5 : 0), dh + (j < 2 ? 0.5 : 0)); }   /* 이음매 0.5px 겹침(세로 선 방지) */
    if (a != null) ctx2.globalAlpha = 1; ctx2.imageSmoothingEnabled = sm; return true;
  };
  P.pic = function (name, x, y, w, h) { const im = P.img('img/ui/' + name + '.png'); if (!im) return false; const sm = P.ctx.imageSmoothingEnabled; P.ctx.imageSmoothingEnabled = true; P.ctx.drawImage(im, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); P.ctx.imageSmoothingEnabled = sm; return true; };
  const UI_OLD = new Set([undefined, null, '#3b3142', '#4a3f53', '#2a2330', '#241d2b', '#1b1620', '#1a1520', '#17131c', '#2e2734']);   /* 예전 기본 보라 회색 = 그림 부품으로 바꿈. 그 밖의 색(초록 안내 · 빨강 경고 등)은 그 색을 살려 그림 위에 얹음 */
  P.panel = function (x, y, w, h, fill, edge) {   /* 창: 어두운 테 + 몸 + 위 밝은 줄 + 아래 그림자 */
    if (P.IG5 && !P.rawPanel && x <= 1 && x + w >= P.W - 1) { const t = y <= 1, b = y + h >= P.H - 1; if (P.nine(h >= 40 ? 'ig5_panel' : 'ig5_bar', x - 14, t ? y - 14 : y, w + 28, h + (t ? 14 : 0) + (b ? 14 : 0))) return; }   /* v7.45 오너 3차: 화면 폭 가득 판(아래 판 · 위 머리 띠)은 왼쪽 · 오른쪽(· 위/아래 끝) 테를 화면 밖으로 = 양옆 끝까지 이어짐 */
    const big = w >= 110 && h >= 56, gr = P.IG5 && big ? 3 : 0;   /* v7.46 오너 5차 '글자 둘레 여백 · 장식 위 글자 금지': 강철 창 테가 예전보다 두꺼워 줄 글자가 테에 닿음 → 창 그림만 바깥으로 3px 키움(안 내용 자리는 그대로) */
    if (!P.rawPanel && P.nine(big ? 'm_stitch' : 'm_inset', x - gr, y - gr, w + gr * 2, h + gr * 2)) { if (!UI_OLD.has(fill)) { const k = Math.min(3, h / 6); ctx.globalAlpha = 0.55; P.rect(x + k, y + k, w - k * 2, h - k * 2, fill); ctx.globalAlpha = 1; } return; }
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); P.rect(x + 1, y, w - 2, h, P.C.line); P.rect(x, y + 1, w, h - 2, P.C.line);
    P.rect(x + 1, y + 1, w - 2, h - 2, fill || P.C.pan); P.rect(x + 2, y + 1, w - 4, 1, edge || P.C.hi); P.rect(x + 2, y + h - 2, w - 4, 1, 'rgba(0,0,0,0.3)');
  };
  P.inset = function (x, y, w, h, fill) {   /* 칸: 안으로 들어간 어두운 칸 */
    if (P.IG5 && h < 40 && P.nine('ig5_row', x, y, w, h)) { if (!UI_OLD.has(fill)) { ctx.globalAlpha = 0.6; P.rect(x + 2, y + 2, w - 4, h - 4, fill); ctx.globalAlpha = 1; } return; }   /* v7.60 오너 2026-12-22 '글자가 칸 테와 겹침': 글자 줄(높이 40 미만 — 두 줄 칸까지) = 테 2px 얇은 칸(ig5_row — 안쪽 홈 그림에서 자름, tools/ui_row5.py). 전엔 5px 경사 테가 눌려 글자 밑으로 들어옴 · 높이 15 미만은 코드 네모였음 */
    if (h < 15 && P.img('img/ui/m_chip.png')) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (P.qaBox) P.qaBox('b', 'chip', x, y, w, h); P.rect(x, y, w, h, '#150d0b'); P.rect(x + 0.5, y + 0.5, w - 1, h - 1, '#5e4230'); P.rect(x + 1, y + 1, w - 2, h - 2, '#2a1d19'); P.rect(x + 1, y + 1, w - 2, 0.5, 'rgba(255,220,170,0.12)'); if (!UI_OLD.has(fill)) { ctx.globalAlpha = 0.6; P.rect(x + 1, y + 1, w - 2, h - 2, fill); ctx.globalAlpha = 1; } return; }   /* 시안 칩과 같은 색 · 테, 작은 칸은 리벳이 뭉쳐 보여서 뺌 */
    if (P.nine('m_chip', x, y, w, h)) { if (!UI_OLD.has(fill)) { const k = Math.min(2.5, h / 6); ctx.globalAlpha = 0.6; P.rect(x + k, y + k, w - k * 2, h - k * 2, fill); ctx.globalAlpha = 1; } return; }
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); P.rect(x + 1, y, w - 2, h, P.C.line); P.rect(x, y + 1, w, h - 2, P.C.line); P.rect(x + 1, y + 1, w - 2, h - 2, fill || P.C.lo); P.rect(x + 1, y + 1, w - 2, 1, 'rgba(0,0,0,0.35)'); P.rect(x + 2, y + h - 1, w - 4, 1, 'rgba(255,255,255,0.08)');
  };
  P.parch = function (x, y, w, h) { P.rect(x - 1, y - 1, w + 2, h + 2, P.C.line); P.rect(x, y, w, h, P.C.tan); P.rect(x, y, w, 1, P.C.tan3); P.rect(x, y + h - 1, w, 1, P.C.tan2); P.rect(x + 3, y + 3, w - 6, h - 6, P.C.line); };
  /* 아이콘: 점마다 색을 바꿔 칠하지 않고, (이름 · 배율)마다 색별 경로를 한 번 만들어 두고 색 수만큼만 칠한다 */
  const IC = {};
  function iconPaths(name, s) { const key = name + '|' + s; let o = IC[key]; if (!o) { const b = BM[name], ol = new Path2D(), by = {}; for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) { const ch = b[r][c]; if (ch === '.') continue; ol.rect(c * s - 1, r * s - 1, s + 2, s + 2); (by[ch] || (by[ch] = new Path2D())).rect(c * s, r * s, s, s); } o = IC[key] = { ol, cols: Object.keys(by).map(ch => [PAL[ch], by[ch]]) }; } return o; }
  /* 2026-12-26 배포본은 PNG를 화질 손실 없는 WebP로 바꿔 올림(tools/webp_deploy5.py → js/wp5.js 목록) */ const wp5 = P.wp5 = s => { const n = s.indexOf('?'), k = (n < 0 ? s : s.slice(0, n)).replace(/[^/]+\/\.\.\//g, ''); return window.WP5 && window.WP5[k] ? k.slice(0, -3) + 'webp' + (n < 0 ? '' : s.slice(n)) : s; };   /* 주소 뒤 ?v= 가 붙은 그림도 바꿈(2026-12-26 빠뜨려 일부 유닛 앞모습이 안 나왔음) */
  const ICIMG = {}; P.iconImg = name => { if (!(name in ICIMG)) { const im = new Image(); im.src = wp5('img/icon/' + name + '.png'); im.onerror = () => { ICIMG[name] = null; }; ICIMG[name] = im; } const im = ICIMG[name]; return im && im.complete && im.naturalWidth ? im : null; };   /* 2026-12-10 코드 비트맵(BM) 대신 그린 아이콘(img/icon/, tools/icon_sheet5.py) — 없으면 예전 비트맵 */
  P.icon = function (name, x, y, s, outline) {
    if (name === 'sword' && !BM.sword) name = 'swords';   /* v7.38 B-208: 검객 계열 심볼 = 그린 엇갈린 칼 아이콘(img/icon/swords.png · 주사위 검객 심볼과 같은 그림) */
    if (!BM[name]) return; s = s || 1; x = Math.round(x); y = Math.round(y);
    if (name === 'orig' && P.IG5) { const im = P.img('img/ui/lb4_ic_gem.png'); if (im) { const b = BM[name], w = b[0].length * s, h = b.length * s, zh = h * 1.4, zw = zh * im.naturalWidth / im.naturalHeight, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, x + w / 2 - zw / 2, y + h / 2 - zh / 2, zw, zh); ctx.imageSmoothingEnabled = sm; if (P.qaBox) P.qaBox('p', 'icon:orig', x + w / 2 - zw / 2, y + h / 2 - zh / 2, zw, zh, im.src); return; } }   /* 2026-12-27 v7.97 기원석 그림을 하나로: 로비 · 도전의 청록 수정(옛 푸른 다이아와 섞여 다른 재화처럼 보였음) */
    { const im = P.iconImg(name === 'gold5' ? 'gold' : name); if (im) { const b = BM[name], w = b[0].length * s, h = b.length * s, z = Math.max(w, h) * 1.3, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, x + w / 2 - z / 2, y + h / 2 - z / 2, z, z); ctx.imageSmoothingEnabled = sm; if (P.qaBox) P.qaBox('p', 'icon:' + name, x + w / 2 - z / 2, y + h / 2 - z / 2, z, z, im.src); return; } }   /* 같은 자리 · 조금 크게(그림 아이콘은 가장자리 여백이 있음) */
    const o = iconPaths(name, s); if (P.qaBox) P.qaBox('i', 'bm:' + name, x, y, BM[name][0].length * s, BM[name].length * s);
    ctx.translate(x, y); if (outline) { ctx.fillStyle = PAL.k; ctx.fill(o.ol, 'nonzero'); } for (const [col, p] of o.cols) { ctx.fillStyle = col; ctx.fill(p); } ctx.translate(-x, -y);
  };
  P.iconSize = (name, s) => { const b = BM[name] || (name === 'sword' && BM.swords); return b ? [b[0].length * (s || 1), b.length * (s || 1)] : [0, 0]; };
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
  /* 속도: 글자 조각을 하나씩 칠하지 않고, 문자열마다 경로(Path2D)를 한 번 만들어 두고 한 번에 칠한다(프레임당 칠하기 횟수가 수천 → 수십) */
  const TP = new Map();
  function tpath(str, k) { const key = k + '|' + str; let p = TP.get(key); if (!p) { if (TP.size > 4000) TP.clear(); p = new Path2D(); let x = 0; for (const ch of str) { const g = glyph(ch), r = g.runs; for (let i = 0; i < r.length; i += 3) p.rect(x + r[i] * k, r[i + 1] * k, r[i + 2] * k, k); x += g.adv * k; } TP.set(key, p); } return p; }
  function tpathOL(str, k) { const key = 'o' + k + '|' + str; let p = TP.get(key); if (!p) { p = new Path2D(); let x = 0; for (const ch of str) { const g = glyph(ch), r = g.runs; for (let i = 0; i < r.length; i += 3) p.rect(x + r[i] * k - k, r[i + 1] * k - k, r[i + 2] * k + 2 * k, 3 * k); x += g.adv * k; } TP.set(key, p); } return p; }
  function runText(str, x, y, k) { if (P.noPath) { for (const ch of str) { const g = glyph(ch), r = g.runs; for (let i = 0; i < r.length; i += 3) ctx.fillRect(x + r[i] * k, y + r[i + 1] * k, r[i + 2] * k, k); x += g.adv * k; } return; } ctx.translate(x, y); ctx.fill(tpath(str, k)); ctx.translate(-x, -y); }
  /* 글 그림 캐시: (글꼴 · 테두리 · 색 · 문자열)마다 작은 그림(Image)을 한 번 만들어 두고 찍는다. 한 프레임에 몇 개씩만 만들어 끊기지 않게 한다 */
  const TI = new Map(); let tc2, tx3, mkT = 0, mkN = 0;
  function textImg(str, f, k, col, ol) {
    const key = f + (ol === 'full' ? 'F' : ol ? 'S' : 'N') + col + '|' + str; let e = TI.get(key);
    if (e && e.im) return e.im.complete && e.im.naturalWidth ? e : null;
    const cnt = (e || 0) + 1; if (cnt < 90) { if (TI.size > 2500) TI.clear(); TI.set(key, cnt); return null; }   /* 90번(약 1.5초) 넘게 그린 글만 그림으로 — 금방 사라지는 숫자는 그림을 만들지 않는다(폰에서 끊김 원인) */
    const now = performance.now(); if (now - mkT < 40 || !str) return null; mkT = now;
    const u = k * 2, OX = 3, OY = 7; let adv = 0; for (const ch of str) adv += glyph(ch).adv; const cw = Math.max(1, Math.ceil((adv + OX * 2) * u)), chh = Math.ceil(28 * u);
    if (!tc2) { tc2 = document.createElement('canvas'); tx3 = tc2.getContext('2d'); } tc2.width = cw; tc2.height = chh;
    const put = (dx, dy, grow) => { let x = 0; for (const ch of str) { const g = glyph(ch), r = g.runs; for (let i = 0; i < r.length; i += 3) tx3.fillRect((x + r[i] + OX - grow) * u + dx, (r[i + 1] + OY - grow) * u + dy, (r[i + 2] + 2 * grow) * u, (1 + 2 * grow) * u); x += g.adv; } };
    if (ol === 'full') { tx3.fillStyle = P.C.line; put(0, 0, 1); } else if (ol) { tx3.fillStyle = 'rgba(10,6,14,0.85)'; put(0, u, 0); }
    tx3.fillStyle = col; put(0, 0, 0);
    const im = new Image(); im.src = tc2.toDataURL(); e = { im, ox: OX * k, oy: OY * k, w: cw / 2, h: chh / 2 }; TI.set(key, e); return null;
  }
  P.tw = (str, f) => { let w = 0; for (const ch of String(str)) w += glyph(ch).adv; return Math.ceil(w * KS[f || 'n']); };
  P.text = function (str, x, y, col, o) {   /* o: {a: 'l'|'c'|'r', f: 'n'|'big', ol: true(그림자) | 'full'(테두리)} */
    o = o || {}; str = String(str); const f = o.f || 'n', k = KS[f]; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
    if (o.a === 'c') x -= Math.round(P.tw(str, f)) / 2; else if (o.a === 'r') x -= P.tw(str, f);
    if (!P.noImg) { const e = textImg(str, f, k, col || P.C.tx, o.ol); if (e) { ctx.drawImage(e.im, x - e.ox, y - e.oy, e.w, e.h); return; } }   /* 같은 글은 그림 한 장으로(가장 빠름) · 아직 준비 안 됐으면 아래 경로로 */
    if (o.ol === 'full') { ctx.fillStyle = P.C.line; if (P.noPath) { for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k], [k, k], [-k, k], [k, -k], [-k, -k]]) runText(str, x + dx, y + dy, k); } else { ctx.translate(x, y); ctx.fill(tpathOL(str, k), 'nonzero'); ctx.translate(-x, -y); } }   /* 테두리 = 글자 조각을 사방으로 한 칸씩 키운 경로 하나 */
    else if (o.ol) { ctx.fillStyle = 'rgba(10,6,14,0.85)'; runText(str, x, y + k, k); }
    ctx.fillStyle = col || P.C.tx; runText(str, x, y, k);
  };
  P.wrap = function (str, x, y, w, col, o) {
    o = o || {}; const f = o.f || 'n', lh = o.lh || (f === 'big' ? 18 : 10); let line = '', yy = y;
    for (const word of (String(str).match(/[^ ]+ ?| /g) || [])) { if (P.tw(line + word, f) > w && line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; line = word; } else line += word; }
    if (line) { P.text(line.trimEnd(), x, yy, col, o); yy += lh; } return yy - y;
  };
  /* B-181(오너 2026-12-13 '알림 글 · UI 글자가 올드함'): 글꼴로 쓰는 글자 = Pretendard Bold를 게임 글자만 남겨 이름을 바꾼 LBSans(font/LBSans-Bold.woff2, SIL OFL 1.1 · font/LBSans-OFL.txt).
     그림 캔버스(540px 바탕을 폰 화면으로 픽셀 확대)에 매끈한 글꼴을 그리면 흐려지므로, 글자만 그 위의 글자 전용 캔버스(#tv)에 기기 해상도로 그린다.
     층 순서: 글자를 그린 뒤 그 자리에 판 · 칸 · 덮개(P.rect 큰 것 · P.nine · P.pic)를 그리면, 그 겹친 부분의 글자만 그림 캔버스로 옮겨(부드럽게 줄여) 그 아래 층이 되게 한다(P.cover).
     ?font=old = 예전 픽셀 글꼴(NeoDGM · Galmuri11) */
  P.modern = !/[?&]font=old/.test(location.search);
  { const oText = P.text, oTw = P.tw; let tv = null, tx = null, R = 2; const pend = [], TW = new Map();
    const FS = { n: 8.6, b: 8.6, s: 8.6, big: 16.5, t: 7, px: 16 }, BL = { n: 7.1, b: 7.1, s: 7.1, big: 14, t: 5.4, px: 14 }, FF = 'LBSans, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
    /* v7.43(오너 2026-12-21 '글자가 코드로 친 느낌 · 어긋남'): 디자인 글자 — 큰 글 = Pretendard Black(LBSans 900), 외곽선 = 둥근 짙은 고동 테 + 아래 그림자 + 위가 밝은 세로 그라데이션 채움(시안 screen_v1 · ref_full_screen 글자 결).
       ?txt=old = 예전(굵기 700 · 평평한 채움). 세로 가운데 = o.vc(글 y가 글자 '가'의 가운데) — 글꼴 실제 잉크 높이로 맞춤 */
    const TXT_OLD = /[?&]txt=old/.test(location.search), TXT_GOLD = /[?&]txt=v743/.test(location.search);   /* v7.44 오너 2차 '황금색 · 서체 올드' → 기본 = 평평한 채움 + 짙은 자주 테(금속 그라데이션 · 갈색 테 없음), ?txt=v743 = 바로 전(금속 그라데이션) 비교용 */
    const PXF = /[?&]font=pix/.test(location.search) ? 'LBPix' : 'LBDisp';   /* v7.44 오너 2차 '서체 올드' → 영문 = 굵은 고딕 픽셀(LBDisp, PixelLab create_font) · ?font=pix = 첫 판 굵은 세리프 픽셀(LBPix) 비교용 */
    /* v7.46 오너 4차(2026-12-21 '글자가 너무 굵고 도트 글자라 읽기 어렵다 · 너무 볼드하지 않게 · 그림은 도트여도 글자는 읽기 쉬운 글꼴'): 기본 글 = Pretendard SemiBold(LBSans 600) · 큰 글 = Bold(700) · 영문 제목(px)도 같은 매끈한 글꼴 Bold, 테는 얇게.
       ?txt=v745 = 바로 전(굵은 Black + 픽셀 영문 + 두꺼운 테) 비교용 */
    const TXT45 = TXT_OLD || TXT_GOLD || /[?&]txt=v745/.test(location.search);
    const fnt = f => f === 'px' ? (TXT45 ? '16px ' + PXF + ', ' + FF : '700 14px ' + FF) : (TXT45 ? (f === 'big' && !TXT_OLD ? '900 ' : '700 ') : f === 'big' ? '700 ' : '600 ') + (FS[f] || FS.n) + 'px ' + FF;   /* px = v7.44 영문 픽셀 글꼴(그림 1칸 = 논리 1px, 키울 땐 ctx.scale 정수배) */
    const VC = {}; const vcOf = f => { let v = VC[f]; if (v == null) { tx.save(); tx.setTransform(1, 0, 0, 1, 0, 0); tx.font = fnt(f); const m = tx.measureText(f === 'px' ? 'H' : '가'); v = VC[f] = (m.actualBoundingBoxAscent != null ? (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : (FS[f] || FS.n) * 0.4); tx.restore(); } return v; };
    const GC = new Map(); const shade = (col, k) => { const key = col + '|' + k; let v = GC.get(key); if (v !== undefined) return v; let r, g, b, m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(col || ''); if (!m) { GC.set(key, null); return null; }
      let h = m[1]; if (h.length === 3) h = h.replace(/./g, c => c + c); r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
      const t = k > 0 ? 255 : 0, a = Math.abs(k); v = 'rgb(' + Math.round(r + (t - r) * a) + ',' + Math.round(g + (t - g) * a) + ',' + Math.round(b + (t - b) * a) + ')'; GC.set(key, v); return v; };
    const darkOf = col => { const m = /^#([0-9a-f]{6})$/i.exec(col || ''); if (!m) return null; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 0.3 + g * 0.59 + b * 0.11) < 110; };
    P.textInit = function (canvas) { if (!P.modern || !canvas) return; tv = canvas; tx = tv.getContext('2d'); };
    P.textSize = function (r, wpx, hpx) { if (!tv) return; R = r; tv.width = Math.round(P.W * R); tv.height = Math.round(P.H * R); };
    P.textBegin = function () { pend.length = 0; if (P.qa) P.qa = { t: [], n: [], p: [] }; if (!tx) return; tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalAlpha = 1; tx.clearRect(0, 0, tv.width, tv.height); };
    P.textReset = function () { TW.clear(); for (const k in VC) delete VC[k]; };
    P.cover = function (x, y, w, h) {   /* 이 네모 안에 먼저 그려 둔 글자를 그림 캔버스로 옮김(그 위를 덮을 그림이 오기 직전에 부름) */
      if (!pend.length) return; const m = ctx.getTransform(), X0 = (m.a * x + m.e) / 2, Y0 = (m.d * y + m.f) / 2, X1 = X0 + w * m.a / 2, Y1 = Y0 + h * m.d / 2;
      const cx0 = Math.min(X0, X1), cx1 = Math.max(X0, X1), cy0 = Math.min(Y0, Y1), cy1 = Math.max(Y0, Y1); let ux0 = 1e9, uy0 = 1e9, ux1 = -1e9, uy1 = -1e9;
      for (let i = pend.length - 1; i >= 0; i--) { const b = pend[i], ix0 = Math.max(b[0], cx0), iy0 = Math.max(b[1], cy0), ix1 = Math.min(b[2], cx1), iy1 = Math.min(b[3], cy1); if (ix1 <= ix0 || iy1 <= iy0) continue;
        ux0 = Math.min(ux0, ix0); uy0 = Math.min(uy0, iy0); ux1 = Math.max(ux1, ix1); uy1 = Math.max(uy1, iy1); if (ix0 <= b[0] && iy0 <= b[1] && ix1 >= b[2] && iy1 >= b[3]) pend.splice(i, 1); }
      if (ux1 <= ux0) return; const sx0 = Math.max(0, Math.floor(ux0 * R)), sy0 = Math.max(0, Math.floor(uy0 * R)), sx1 = Math.min(tv.width, Math.ceil(ux1 * R)), sy1 = Math.min(tv.height, Math.ceil(uy1 * R)); if (sx1 <= sx0 || sy1 <= sy0) return;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tv, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 * 2 / R, sy0 * 2 / R, (sx1 - sx0) * 2 / R, (sy1 - sy0) * 2 / R); ctx.restore();
      tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
    };
    P.tw = function (str, f) { if (!tx) return oTw(str, f); f = f || 'n'; str = String(str); const key = f + '|' + str; let w = TW.get(key); if (w == null) { if (TW.size > 6000) TW.clear(); tx.save(); tx.setTransform(1, 0, 0, 1, 0, 0); tx.font = fnt(f); w = Math.ceil(tx.measureText(str).width); tx.restore(); TW.set(key, w); } return w; };
    P.text = function (str, x, y, col, o) {
      if (!tx) return oText(str, x, y, col, o); o = o || {}; str = String(str); if (!str) return; const f = o.f || 'n', w = P.tw(str, f);
      if (o.a === 'c') x -= w / 2; else if (o.a === 'r') x -= w;
      const m = ctx.getTransform(), s = R / 2, big = f === 'big'; tx.setTransform(m.a * s, m.b * s, m.c * s, m.d * s, m.e * s, m.f * s);
      tx.globalAlpha = P.qaNoText ? 0 : ctx.globalAlpha; tx.font = fnt(f); tx.textBaseline = 'alphabetic'; tx.textAlign = 'left';   /* qaNoText = 겹침 점검(tools/qa_overlap5.py)만: 글자 없이 바탕만 찍음 */
      let vco = o.vc ? vcOf(f) : 0; if (o.vc === 'ink') { const mi = tx.measureText(str); if (mi.actualBoundingBoxAscent != null) vco = (mi.actualBoundingBoxAscent - mi.actualBoundingBoxDescent) / 2; }   /* 기호 한 자(− + ×)는 그 글자 잉크로 가운데(브라우저마다 기호 높이가 달라 '가' 기준이면 웹킷에서 1.5px 아래) */
      const by = o.vc ? y + vco : y + (BL[f] || BL.n); if (o.vc) y = by - (BL[f] || BL.n);
      col = col || P.C.tx; tx.lineJoin = 'round'; tx.miterLimit = 2;
      if (TXT_OLD) { if (o.ol === 'full') { tx.lineWidth = big ? 3 : 2; tx.strokeStyle = P.C.line; tx.strokeText(str, x, by); } else if (o.ol) { tx.fillStyle = 'rgba(10,6,14,0.85)'; tx.fillText(str, x, by + (big ? 1 : 0.7)); } tx.fillStyle = col; tx.fillText(str, x, by); }
      else if (f === 'px' && TXT45) {   /* 픽셀 글꼴: 둥근 테 대신 그림 1칸짜리 각진 테(8방향) + 아래 2칸 그림자 + 평평한 채움(스팀 인디 글자 결) */
        if (o.ol) { const ink = o.ink || '#140a18'; tx.fillStyle = 'rgba(6,2,10,0.6)'; for (const [dx, dy] of [[-1, 2], [0, 2], [1, 2], [0, 3]]) tx.fillText(str, x + dx, by + dy); tx.fillStyle = ink; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) tx.fillText(str, x + dx, by + dy); }
        tx.fillStyle = col; tx.fillText(str, x, by); }
      else {
        const hb = big || f === 'px', lw = TXT45 ? (o.ol === 'full' ? (big ? 3.4 : 2.3) : o.ol ? (big ? 2.2 : 1.6) : 0) : o.ol === 'full' ? (hb ? 2.2 : 1.5) : o.ol ? (hb ? 1.7 : 1.15) : 0,   /* v7.46 테 얇게 */ ink = o.ink || (TXT_GOLD ? '#24130a' : '#1a0f24');
        if (lw) { tx.strokeStyle = 'rgba(8,4,10,0.55)'; tx.lineWidth = lw; tx.strokeText(str, x, by + (hb ? 1.3 : 0.8)); tx.strokeStyle = ink; tx.strokeText(str, x, by); }   /* 아래 그림자 테 → 짙은 테 */
        else if (!darkOf(col)) { tx.fillStyle = 'rgba(20,10,6,0.35)'; tx.fillText(str, x, by + 0.6); }   /* 테 없는 밝은 글도 얇은 그림자 */
        const hi = lw && TXT_GOLD ? shade(col, 0.42) : null, lo = lw && TXT_GOLD ? shade(col, -0.16) : null;
        if (hi && lo) { const fs = FS[f] || FS.n, gr = tx.createLinearGradient(0, by - fs * 0.78, 0, by); gr.addColorStop(0, hi); gr.addColorStop(0.5, col); gr.addColorStop(1, lo); tx.fillStyle = gr; } else tx.fillStyle = col;
        tx.fillText(str, x, by); }
      if (P.qa) { const mm = tx.measureText(str), X0 = x - (mm.actualBoundingBoxLeft || 0), X1 = x + (mm.actualBoundingBoxRight || w), Y0 = by - (mm.actualBoundingBoxAscent || 6), Y1 = by + (mm.actualBoundingBoxDescent || 0);
        P.qa.t.push({ q: P.qa.q = (P.qa.q || 0) + 1, s: str, f, a: o.a || 'l', al: ctx.globalAlpha, x0: (m.a * X0 + m.c * Y0 + m.e) / 2, y0: (m.b * X0 + m.d * Y0 + m.f) / 2, x1: (m.a * X1 + m.c * Y1 + m.e) / 2, y1: (m.b * X1 + m.d * Y1 + m.f) / 2 }); }   /* 정렬 점검(tools/qa_align5.py)만: 글자 실제 잉크 상자(논리 좌표) */
      const ax = (m.a * x + m.c * y + m.e) / 2, ay = (m.b * x + m.d * y + m.f) / 2, sw = w * m.a / 2, fz = FS[f] || FS.n, yt = ay + (by - y - fz * 0.95 - 2.2) * m.d / 2, yb = ay + (by - y + fz * (/^[0-9×+ ]+$/.test(str) ? 0.04 : 0.3) + (f === 'px' ? 4 : 2.8)) * m.d / 2;
      pend.push([ax - 2, yt, ax + sw + 2, yb]);   /* v7.90: the box = the real ink (outline and shadow included). The old box was 2-3 px too tall, so plates that never touch the text forced a full copy of the text canvas every frame */
    };
    const oTiny = P.tiny, oTinyW = P.tinyW;   /* 작은 숫자(3×5 점 숫자)도 같은 글꼴 작은 크기로 */
    P.tiny = function (str, x, y, col) { if (!tx) return oTiny(str, x, y, col); P.text(str, x, y, col || '#fff', { f: 't', ol: true }); };
    P.tinyW = str => tx ? P.tw(str, 't') : oTinyW(str);
    const oRect = P.rect, oNine = P.nine, oPic = P.pic;
    P.rect = (x, y, w, h, c) => { if (pend.length && w * h >= 24) P.cover(x, y, w, h); oRect(x, y, w, h, c); };
    const qaBox = (k, name, x, y, w, h, src) => { if (!P.qa) return; const m = ctx.getTransform(); (P.qa[k] || (P.qa[k] = [])).push({ q: P.qa.q = (P.qa.q || 0) + 1, n: name, src, al: ctx.globalAlpha, x0: (m.a * x + m.e) / 2, y0: (m.d * y + m.f) / 2, x1: (m.a * (x + w) + m.e) / 2, y1: (m.d * (y + h) + m.f) / 2 }); }; P.qaBox = qaBox;
    P.nine = function (name, x, y, w, h, a) { if (pend.length) P.cover(x, y, w, h); const r = oNine(name, x, y, w, h, a); if (r) qaBox('n', name, x, y, w, h); return r; };
    P.pic = function (name, x, y, w, h) { if (pend.length) P.cover(x, y, w, h); const r = oPic(name, x, y, w, h); if (r) qaBox('p', name, x, y, w, h, 'img/ui/' + name + '.png'); return r; };
  }
  /* 은박(안 긁은 칸) 그림: 칸 크기마다 한 번만 만들어 그림으로 찍는다(매 프레임 네모 64개씩 칠하던 것) */
  const CK = {}; P.checker = function (sz) { let im = CK[sz]; if (!im) { const c = document.createElement('canvas'); c.width = sz * 2; c.height = sz * 2; const x2 = c.getContext('2d'), n = 8, bs = sz / n; for (let k = 0; k < n * n; k++) { const bx = k % n, by = (k / n) | 0; x2.fillStyle = (bx + by) % 2 ? P.C.silver : P.C.silver3; x2.fillRect(Math.round(bx * bs) * 2, Math.round(by * bs) * 2, Math.ceil(bs) * 2, Math.ceil(bs) * 2); } x2.fillStyle = P.C.silver2; x2.fillRect(0, (sz - 2) * 2, sz * 2, 4); x2.fillStyle = '#fff'; x2.fillRect(0, 0, sz * 2, 2); im = CK[sz] = new Image(); im.src = c.toDataURL(); } return im.complete && im.naturalWidth ? im : null; };
  P.hits = [];
  P.BTN = { green: ['#4f9a4a', '#8fdc7c'], red: ['#b8443a', '#f08a6a'], blue: ['#3f6aa8', '#7fb0f0'], gray: ['#51465a', '#7b6d86'], gold: ['#b98a2a', '#f2d06a'], off: ['#2e2734', '#463c4f'] };
  P.btn = function (x, y, w, h, label, o) {
    o = o || {}; const pk = P.pressKey, prs = !!(o.fn && o.on !== false && pk && pk.x === x && pk.y === y && pk.w === w && pk.h === h); if (prs) { const c = P.ctx; c.save(); c.translate(x + w / 2, y + h / 2 + 1); c.scale(0.94, 0.94); c.translate(-x - w / 2, -y - h / 2); }   /* night 2026-12-23 M-55 B: the button under the finger shrinks to 0.94 and sinks 1px (motion only - no darkening) */
    const on = o.on !== false, st = P.BTN[on ? (o.col || 'gray') : 'off'], BN = { green: 'm_green', blue: 'm_blue', red: 'm_red', gold: 'm_gold', gray: 'm_gray', off: 'm_off' }[on ? (o.col || 'gray') : 'off'] || 'm_gray';
    if (!P.nine(BN, x, y, w, h)) { P.rawPanel = 1; P.panel(x, y, w, h, st[0], st[1]); P.rawPanel = 0; P.rect(x + 1, y + h - 3, w - 2, 2, 'rgba(0,0,0,0.22)'); }
    const tc = on ? '#fff' : '#8f869a', f = o.f || 'n', ty = y + h / 2;   /* v7.44 정렬 점검(qa_align5): 글자 잉크 가운데 = 단추 가운데(vc) — 전엔 (h-8)/2-1 어림값이라 1px 위 */
    if (o.icon) { const sz = P.iconSize(o.icon, 1), tw = label ? P.tw(label, f) + 3 : 0, sx0 = Math.round(x + (w - sz[0] - tw) / 2); P.icon(o.icon, sx0, Math.round(y + (h - sz[1]) / 2), 1, true); if (label) P.text(label, sx0 + sz[0] + 3, ty, tc, { f, ol: true, vc: true }); }
    else P.text(label, x + w / 2, ty, tc, { a: 'c', f, ol: true, vc: String(label).length === 1 && !/[\uAC00-\uD7A3A-Za-z0-9]/.test(label) ? 'ink' : true });
    if (prs) P.ctx.restore();
    if (o.fn) P.hits.push({ x, y, w, h, fn: o.fn, on, z: o.z || 0, label });
  };
  P.hit = (x, y, w, h, fn, z, label) => P.hits.push({ x, y, w, h, fn, on: true, z: z || 0, label });
  P.bar = function (x, y, w, h, r, col, bg) { P.rect(x - 1, y - 1, w + 2, h + 2, P.C.line); P.rect(x, y, w, h, bg || '#3a2030'); P.rect(x, y, Math.max(0, Math.round(w * Math.max(0, Math.min(1, r)))), h, col); };
  P.stars = function (x, y, n, max, s) { s = s || 1; for (let i = 0; i < (max || 3); i++) P.icon(i < n ? 'star' : 'star0', x + i * 8 * s, y, s, true); };
  /* v7.91: long runs (endless) kept every picture of every map they had passed (375 -> 493 MB unpacked by wave 23). In the prep phase drop battle pictures nobody asked for in `age` seconds, oldest first, until the total is under maxMB. They come back from the cache when needed */
  const RT = P.imgRetry = {};   /* a picture lost to a short network cut used to stay missing for the whole session: ask again after 1.5, 3, 4.5 ... s (6 times) */
  P.tick = 0; P.mb = () => { let n = 0; for (const k in IM) { const i = IM[k]; if (i && i.complete) n += i.naturalWidth * i.naturalHeight; } return n / 262144; };
  P.trim = function (maxMB, age) { let mb = P.mb(); if (mb <= maxMB) return []; const L = Object.keys(IM).filter(k => /^(img\/(v9|fx\d*|bg10)\/|img\/g\/(ar|side|prop)_|v9\/)/.test(k) && IM[k].complete && P.tick - (IM[k].u || 0) > age).sort((x, y) => (IM[x].u || 0) - (IM[y].u || 0)), out = [];
    for (const k of L) { if (mb <= maxMB) break; const i = IM[k]; mb -= i.naturalWidth * i.naturalHeight / 262144; delete IM[k]; out.push(k); } return out; };
  /* v8.21 그림 받는 차례(폰에서 판을 처음 시작하면 그림 260장 11MB를 한꺼번에 청해, 정작 먼저 보여야 할 전장 80KB가 3~18초 밀려 빈 초록 바닥이 보였음 — tools/shot_slow5.py):
     그리다가 청한 화면 부품 · 지금 전장 · 유닛(st · ui · g · pl · v9 …)은 바로, 나머지와 미리 받기는 줄을 세워 4장씩(가림막이 있는 동안은 멈춤 P.hold) — 유닛 → 몬스터 · 타격 → 큰 이펙트. 판 밖 화면(로비 · 트리 · 도감)이 그리다 청한 것은 P.hot 으로 바로. 끄기 ?netq=0 */
  const NETQ = typeof location !== 'undefined' && /^https?:/.test(location.protocol) && !/[?&]netq=0/.test(location.search), PQ = [], FL = new Set(); P.netq = NETQ; P.miss = 0; P.hot = P.inDraw = P.hold = false; P.pumpQ = () => pumpQ();
  const prio = s => /^img\/(st|ui|pl|dk|md|map|tut|rl|sym)\//.test(s) ? 0 : /^img\/g\//.test(s) ? (!P.inDraw && /\/(ar|side|prop)_/.test(s) ? 3 : 0) : /^img\/v9\/(?!m\/)/.test(s) ? (P.inDraw ? 0 : 1) : /^img\/(v9|v8|bg10|i)\//.test(s) ? 2 : /^img\/fxp\/|^proto\//.test(s) ? 4 : 3;
  const fetchIm = (i, src) => { i._q = 0; i.src = wp5(src); if (i.decode) i.decode().catch(() => { }); }, pumpQ = () => { while (!P.hold && FL.size < 4 && PQ.length) { const [, src, i] = PQ.shift(); if (IM[src] !== i) continue; FL.add(i); const done = () => { if (FL.delete(i)) pumpQ(); }; i.addEventListener('load', done); i.addEventListener('error', done); setTimeout(done, 15000); fetchIm(i, src); } };
  P.want = src => { if (IM[src] && !IM[src]._q) return; const k = PQ.findIndex(q => q[1] === src); if (k >= 0) { const [, s2, i] = PQ.splice(k, 1)[0]; if (IM[s2] === i) fetchIm(i, s2); } else if (!IM[src]) { const h = P.hot; P.hot = true; P.img(src); P.hot = h; } };   /* 줄에 서 있어도 지금 바로 */
  const IM = P.IM = {}; P.img = function (src) { let i = IM[src]; if (!i) { i = IM[src] = new Image(); i.onerror = () => { const n = RT[src] = (RT[src] || 0) + 1; if (/^https?:/.test(location.protocol)) setTimeout(() => { if (IM[src] === i) delete IM[src]; }, n < 7 ? 1500 * n : 15000); }; const pr = P.hot || !NETQ ? 0 : prio(src) + (P.inDraw ? 0 : 1); if (!pr) fetchIm(i, src); else { let k = PQ.length; while (k && PQ[k - 1][0] > pr) k--; i._q = 1; PQ.splice(k, 0, [pr, src, i]); pumpQ(); } } else if (i._q && P.inDraw && (P.hot || !prio(src))) P.want(src); i.u = P.tick; const ok = i.complete && i.naturalWidth; if (!ok && !RT[src] && /^img\/(st|ui|pl|cx)\/|^img\/g\//.test(src)) P.miss++; return ok ? i : null; };   /* decode(): 그림을 미리 풀어 둔다(처음 그릴 때 풀면 그 프레임이 끊김) */
  /* 그림을 한 색 실루엣으로(선택 테두리용 · 임시 캔버스 하나만 돌려 씀) */
  /* 테두리 그림: (그림 · 프레임 · 색)마다 '사방으로 한 칸 번진 한 색 실루엣'을 한 번만 만들어 그림(Image)으로 둔다. 매 프레임 임시 캔버스로 다시 만들던 것을 없앰(아이폰에서 큰 끊김 원인) */
  const OL = new Map(); let tc, tx2, olT = 0, olLive = false;
  P.outline = function (im, sx0, sy0, sw, sh, col) {
    const key = im.src + '|' + sx0 + '|' + sy0 + '|' + col; let o = olLive ? null : OL.get(key); if (o) return o.complete && o.naturalWidth ? o : null;
    const now = performance.now(); if (!olLive) { if (now - olT < 30) return null; olT = now; if (OL.size > 400) OL.clear(); }
    if (!tc) { tc = document.createElement('canvas'); tx2 = tc.getContext('2d'); } tc.width = sw + 2; tc.height = sh + 2; tx2.globalCompositeOperation = 'source-over';
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) tx2.drawImage(im, sx0, sy0, sw, sh, 1 + ox, 1 + oy, sw, sh);
    tx2.globalCompositeOperation = 'source-in'; tx2.fillStyle = col; tx2.fillRect(0, 0, sw + 2, sh + 2);
    if (olLive) return tc;   /* 그림으로 굳힐 수 없는 환경(파일을 직접 연 PC 시험)에서는 그때그때 그린 임시 캔버스를 그대로 씀 */
    try { o = new Image(); o.src = tc.toDataURL(); OL.set(key, o); return null; } catch (e) { olLive = true; return tc; }
  };

  P.BM = BM; P.PAL = PAL; root.P5 = P;
})(window);
