/* 돌진 박쥐 그림(아이템 48 · 2026-12-26) — 동굴 '날개' 박쥐 그림의 색만 연두로 바꿈(빨강은 황야의 붉은 악마 · 동굴의 자홍 박쥐에 묻힘 · tools/rush_bake5.py, 새 생성 0건). mon9.js(자동 생성) 뒤에 불러 세 전장 모두 같은 박쥐로. 나오는 웨이브 = js/data5.js D.RUSH_W */
(function () { const M = (window.CH8 || {}).mon, B = M && M.v8m_cave_fast; if (!B || !B.n9) return;
  const R = Object.assign({}, B, { src: 'img/v9/m/rush_walk.png', idle: Object.assign({}, B.idle, { src: 'img/v9/m/rush_idle.png' }) }); delete R.atk;   /* 공격하지 않는 몬스터라 공격 그림 없음 */
  for (const t of ['forest', 'cave', 'waste']) { M['v8m_' + t + '_rush'] = R; if (window.STRIDE5 && STRIDE5.v8m_cave_fast) STRIDE5['v8m_' + t + '_rush'] = STRIDE5.v8m_cave_fast; } })();
