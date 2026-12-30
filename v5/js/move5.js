/* 2026-12-30 기록 옮기기(오너 승인): 설정 → 「기록 옮기기」 → [기록 복사] · [기록 붙여넣기]. 웹 시험 기간용 — 유니티 출시 때는 계정 연결(클라우드 저장)이 대신함(SETUI.DEV 가 false 면 안 보임).
   코드 = LB5.<형식 번호>.<검사값 8자리>.<몸통 길이>.<몸통>, 몸통 = 'lb5_' 로 시작하는 저장 전부(성장 · 도감 · 하던 판까지)를 글자 그대로 LZW 로 줄여 base64 로.
   값은 손대지 않고 그대로 넣은 뒤 게임을 새로 열어, 옛 저장을 새 저장으로 옮기는 규칙(js/ui5.js 첫머리 · js/tree5.js migrate …)이 평소처럼 돈다 → 옛 코드도 된다. 저장 이름을 새로 만들 때 lb5_ 로 시작하게만 하면 저절로 함께 옮겨진다.
   형식을 바꾸면 V 를 올리고 read 에 옛 형식을 남길 것. 시험 tools/test_move5.js · tools/shot_move5.py */
(function (root) {
  const M = root.MOVE5 = {}, V = M.V = 1, RE = /^lb5_/, B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', SEP = '\u0000';
  const crc = s => { let c = -1; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i); for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ((c ^ -1) >>> 0).toString(16).padStart(8, '0'); };
  /* LZW: 표 크기에 맞춰 9 → 16 비트로 늘어나고, 가득 차면 더 늘리지 않음 */
  const MAX = 65536, wid = n => Math.max(9, 32 - Math.clz32(n));
  function pack(str) {
    const by = new TextEncoder().encode(str), D = new Map(); let out = '', acc = 0, nb = 0, n = 256, cur = -1;
    const put = (v, w) => { for (let i = w - 1; i >= 0; i--) { acc = acc << 1 | (v >> i & 1); if (++nb === 6) { out += B64[acc]; acc = nb = 0; } } };
    for (const b of by) { if (cur < 0) { cur = b; continue; } const k = cur * 256 + b, h = D.get(k); if (h != null) { cur = h; continue; } put(cur, wid(n)); if (n < MAX) D.set(k, n++); cur = b; }
    if (cur >= 0) put(cur, wid(n)); if (nb) out += B64[acc << (6 - nb)]; return out;
  }
  function unpack(s) {
    const T = [], out = []; for (let i = 0; i < 256; i++) T.push([i]); let acc = 0, nb = 0, prev = null;
    for (const ch of s) { const v = B64.indexOf(ch); if (v < 0) return null; for (let i = 5; i >= 0; i--) { acc = acc << 1 | (v >> i & 1); const n = Math.min(MAX, T.length + (prev ? 1 : 0)); if (++nb < wid(n)) continue;
      let e = T[acc]; if (!e) { if (!prev || acc !== T.length) return null; e = prev.concat(prev[0]); } for (const b of e) out.push(b); if (prev && T.length < MAX) T.push(prev.concat(e[0])); prev = e; acc = nb = 0; } }
    try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(out)); } catch (e) { return null; }
  }
  const keys = ls => { const K = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (RE.test(k)) K.push(k); } return K.sort(); };
  M.dump = ls => { const d = {}; for (const k of keys(ls)) d[k] = ls.getItem(k); return d; };
  M.make = (d, t) => { const L = [String(t || Date.now())]; for (const k in d) L.push(k, d[k]); const b = pack(L.join(SEP)); return 'LB5.' + V + '.' + crc(V + '.' + b) + '.' + b.length + '.' + b; };
  /* 읽기: {d, t} 또는 {why: none 코드가 아님 · cut 잘림 · new 더 새 형식 · bad 글자가 바뀜}. 메신저가 넣은 줄바꿈 · 빈칸과 앞뒤 다른 글은 걸러 냄 */
  M.read = txt => {
    const s = String(txt || '').replace(/[\s\u200b-\u200d\ufeff]+/g, ''), at = s.indexOf('LB5.'); if (at < 0) return { why: 'none' };
    const m = s.slice(at).match(/^LB5\.(\d+)\.([0-9a-f]{8})\.(\d+)\.([A-Za-z0-9+/]*)/); if (!m) return { why: 'cut' }; if (+m[1] > V) return { why: 'new' }; if (m[4].length < +m[3]) return { why: 'cut' };
    const b = m[4].slice(0, +m[3]); if (crc(m[1] + '.' + b) !== m[2]) return { why: 'bad' }; const r = unpack(b), L = r == null ? [] : r.split(SEP); if (L.length < 3 || L.length % 2 === 0) return { why: 'bad' };
    const d = {}; for (let i = 1; i < L.length; i += 2) { if (!RE.test(L[i])) return { why: 'bad' }; d[L[i]] = L[i + 1]; } try { const o = JSON.parse(d.lb5_meta); if (!o || typeof o.nodes !== 'object' || !o.nodes) throw 0; } catch (e) { return { why: 'bad' }; } return { d, t: +L[0] };
  };
  /* 덮어쓰기: 도중에 실패(저장 공간 모자람)하면 원래 기록을 되돌림 */
  M.put = (ls, d) => { const old = M.dump(ls), set = o => { for (const k of keys(ls)) ls.removeItem(k); for (const k in o) ls.setItem(k, o[k]); }; try { set(d); return true; } catch (e) { try { set(old); } catch (e2) { } return false; } };

  /* ── 화면(설정 창의 쪽: mv 고르기 · mvcode 복사가 막혔을 때 글 칸 · mvin 붙여넣기 · mvok 확인). 그림은 있는 쇠 판 부품만, 글 칸만 브라우저 입력 칸(길게 눌러 복사 · 붙여넣기가 되어야 해서) */
  if (typeof document === 'undefined') return; const WHY = { none: '저장 코드가 아니에요', cut: '코드가 중간에 잘렸어요', bad: '코드가 망가져서 읽을 수 없어요', new: '게임을 새로 연 뒤 다시 해 주세요' }, W = 270; let ta = null, got = null;
  function box(X, x, y, w, h, ro) {   /* 글 칸을 게임 좌표 자리에 얹음 */
    if (!ta) { ta = document.createElement('textarea'); ta.id = 'mvta'; ta.spellcheck = false; for (const a of ['autocomplete', 'autocorrect', 'autocapitalize']) ta.setAttribute(a, 'off'); ta.style.cssText = 'position:fixed;display:none;z-index:7;margin:0;padding:0;border:0;outline:0;resize:none;background:transparent;color:#f1edf8;font:600 16px/1.3 LBSans,sans-serif;word-break:break-all;-webkit-user-select:text;user-select:text;touch-action:pan-y;-webkit-appearance:none;border-radius:0'; document.body.appendChild(ta);
      const all = () => { const f = () => { if (ta.readOnly) ta.setSelectionRange(0, ta.value.length); }; f(); setTimeout(f, 30); };   /* 사파리는 누름이 끝나며 고른 것을 풀어 버려 한 번 더 */ ta.addEventListener('focus', all); ta.addEventListener('click', all); ta.addEventListener('blur', () => window.scrollTo(0, 0)); ta.addEventListener('input', () => { if (ta.readOnly) return; got = M.read(ta.value); if (got.d) ta.blur(); }); }   /* 맞는 코드가 들어오면 자판을 내려 단추가 보이게 */
    const r = document.getElementById('cv').getBoundingClientRect(), k = r.width / W, st = ta.style; if (ta.readOnly !== ro) ta.readOnly = ro; const ph = ro ? '' : '여기를 길게 눌러 붙여 넣어요'; if (ta.placeholder !== ph) ta.placeholder = ph;
    const css = { left: r.left + x * k + 'px', top: r.top + y * k + 'px', width: w * k + 'px', height: h * k + 'px', fontSize: Math.max(16, 11 * k) + 'px', lineHeight: h * k / 4 + 'px', display: 'block' }; for (const q in css) if (st[q] !== css[q]) st[q] = css[q];
  }
  const hide = () => { if (ta && ta.style.display !== 'none') { ta.blur(); ta.style.display = 'none'; ta.value = ''; got = null; } };
  const when = t => { const d = new Date(t); return isNaN(d) ? '' : (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0') + '에 복사한 기록'; };
  const page = (X, pg) => { X.S.setW = { t0: X.S.t - 1, tp: X.S.t, pg }; };
  /* 복사: 누른 순간 바로 불러야 아이폰이 허락함. 막히거나 1.5초 안에 답이 없으면 코드를 글 칸에 보여 줌 */
  function copy(X) {
    X.save(); X.snd('card'); const code = M.make(M.dump(localStorage)); let done = 0; const end = ok => { if (done++) return; if (ok) X.toast('기록을 복사했어요', 'good'); else if (X.S.setW && /^mv(code)?$/.test(X.S.setW.pg)) { page(X, 'mvcode'); box(X, 0, 0, 1, 1, true); ta.value = code; } };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(() => end(1), () => end(0)); setTimeout(() => end(0), 1500); return; }
    const t = document.createElement('textarea'); t.value = code; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px;-webkit-user-select:text;user-select:text'; document.body.appendChild(t); let ok = false; try { t.focus(); t.setSelectionRange(0, code.length); ok = document.execCommand('copy'); } catch (e) { } t.remove(); end(ok);
  }
  /* 붙여넣기 쪽을 열 때 클립보드에 코드가 있으면 바로 채움(아이폰은 '붙여넣기' 풍선이 떠서 누르면 됨). 막히면 글 칸에 손으로 */
  function paste(X) { X.snd('card'); page(X, 'mvin'); box(X, 0, 0, 1, 1, false); ta.value = ''; got = null; if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(t => { const Z = X.S.setW, r = M.read(t); if (Z && Z.pg === 'mvin' && !ta.value && r.why !== 'none') { ta.value = t.trim(); got = r; } }, () => { }); }
  function load(X) { const r = got; if (!r || !r.d) return; if (!M.put(localStorage, r.d)) { X.toast('저장 공간이 모자라 못 불러왔어요'); return; } X.wipe(); location.reload(); }   /* wipe = 이 뒤로 지금 화면의 기록이 덮어쓰지 못하게. 불러온 뒤 알림은 없음 — 로비의 숫자 · 스테이지가 바뀌어 보임(오너 '당연한 알림 금지') */
  M.demo = r => { got = r; };   /* 겹침 검사 장면용 */
  M.frame = X => { const Z = X.S.setW; if (!Z || (Z.pg !== 'mvcode' && Z.pg !== 'mvin' && Z.pg !== 'mvok')) hide(); else if (Z.pg === 'mvok' && ta) ta.style.display = 'none'; };
  M.draw = (X, Z) => { const P = X.P, H = X.H(), S = X.S, w = 226, x = (W - w) / 2, pg = Z.pg, h = { mv: 146, mvcode: 164, mvin: 164, mvok: 112 }[pg], y = Math.max(16, Math.min(Math.round((H - h) / 2), Math.round(H * 0.5) - 14 - h, Math.round(H * 0.69) - 54 - h)), bx = x + 12, bw = w - 24, by = y + h - 37, cen = (s, yy, c) => P.text(s, W / 2, yy, c || '#e6dcc6', { a: 'c', vc: true });   /* 알림 띠가 뜨는 자리(ui5 drawToasts) 위에 창을 둠 */
    P.hits.length = 0; P.hit(0, 0, W, H, () => { }); X.winF({ mv: '기록 옮기기', mvcode: '기록 복사', mvin: '기록 붙여넣기', mvok: '기록 붙여넣기' }[pg], x, y, w, h);
    const two = (l1, f1, l2, col, f2) => { P.btn(bx, by, 88, 25, l1, { col: 'gray', z: 5, fn: f1 }); P.btn(x + w - 100, by, 88, 25, l2, { col, z: 5, on: !!f2, fn: f2 || (() => { }) }); };
    if (pg === 'mv') { cen('저장 코드로 다른 기기에 옮겨요', y + 38); P.btn(bx, y + 51, bw, 26, '기록 복사', { col: 'blue', z: 5, fn: () => copy(X) }); P.btn(bx, y + 80, bw, 26, '기록 붙여넣기', { col: 'gray', z: 5, fn: () => paste(X) }); P.btn(W / 2 - 44, y + h - 32, 88, 23, '닫기', { col: 'gray', z: 5, fn: () => { S.setW = { t0: S.t - 1, pg: 'main' }; } }); return; }
    if (pg === 'mvok') { cen('지금 기록을 덮어씁니다', y + 41, '#ffb0a0'); cen(got && got.d ? when(got.t) : '', y + 56); two('취소', () => page(X, 'mv'), '불러오기', 'red', () => { if (S.t - Z.tp > 0.35) load(X); }); return; }   /* 0.35초: 두 번 톡톡 눌러 바로 덮어쓰지 않게 */
    const io = pg === 'mvin', ok = io && got && got.d; cen(io ? ok ? when(got.t) : '복사한 저장 코드를 넣어 주세요' : '글 칸을 길게 눌러 모두 복사해요', y + 37, ok ? '#b8f0a8' : null); P.nine('ps_well', bx, y + 48, bw, 72); box(X, bx + 7, y + 54, bw - 14, 60, !io);
    if (io) two('취소', () => page(X, 'mv'), '불러오기', 'green', () => { got = M.read(ta.value); if (got.d) { X.snd('card'); ta.blur(); page(X, 'mvok'); } else { X.snd('deny'); X.toast(ta.value.trim() ? WHY[got.why] : '코드를 먼저 넣어 주세요'); } }); else two('닫기', () => page(X, 'mv'), '다시 복사', 'blue', () => copy(X)); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
