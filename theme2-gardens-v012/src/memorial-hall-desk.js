// 안내데스크 공용 조각: '별빛 추모관' 자리 고르기 (2026-12-21). 테마별 안내데스크(theme3~8-desk.js)가 같은 화면을 씀.
// 상태: st.area ('old' = 기존 봉안당, 'hall' = 별빛 추모관), st.mk(추모관 1~7), st.hw(벽 1~12), st.hf('A'|'B'). 버튼 data-a: marea · mhall · mhw · mhf · seat (미국 테마 'hall' 과 겹치지 않게).
import { HALL, HALL_RE, hallName, hallSeatLabel, parseHallSeat } from './memorial-halls.js?v=20261221mh2';
const p2 = (n) => String(n).padStart(2, '0');
export { HALL_RE, hallSeatLabel };
export const hallSeatId = (prefix, k, w, f, c, r) => `${prefix}-M${p2(k)}-${p2(w)}${f}-${p2(c)}-${r}`;
// 기존 봉안당 ↔ 별빛 추모관 고르기 줄
export function hallAreaRow(st, oldName, oldCount, halls) {
  const n = halls.length * HALL.walls * HALL.cols * HALL.rows * 2;
  return `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.area !== 'hall' ? ' on' : ''}" data-a="marea" data-v="old" style="flex:1 1 45%">🕌 ${oldName}<small>${oldCount.toLocaleString()}석</small></button><button type="button" class="t4d-b${st.area === 'hall' ? ' on' : ''}" data-a="marea" data-v="hall" style="flex:1 1 45%">✨ 별빛 추모관 ${halls.length}곳<small>${n.toLocaleString()}칸 · 명소 건물 안</small></button></div></div>`;
}
// 추모관 → 벽 → 면 → 칸 (○ 빈자리 · ★ 내 자리 · ● 판매됨)
export function hallPickHtml(st, prefix, halls, mine, taken) {
  const k = st.mk || 1, w = st.hw || 1, f = st.hf || 'A';
  const free = (kk, ww, ff) => { let n = 0; for (let c = 1; c <= HALL.cols; c++) for (let r = 1; r <= HALL.rows; r++) { const id = hallSeatId(prefix, kk, ww, ff, c, r); if (!mine.has(id) && !taken.has(id)) n++; } return n; };
  const hallFree = (kk) => { let n = 0; for (let ww = 1; ww <= HALL.walls; ww++) n += free(kk, ww, 'A') + free(kk, ww, 'B'); return n; };
  const hb = halls.map((h) => `<button type="button" class="t4d-b${k === h.k ? ' on' : ''}" data-a="mhall" data-v="${h.k}" style="flex:1 1 45%">${h.k}. ${h.ko}<small>빈자리 ${hallFree(h.k).toLocaleString()}</small></button>`).join('');
  const wb = Array.from({ length: HALL.walls }, (_, i) => i + 1).map((ww) => `<button type="button" class="t4d-b${w === ww ? ' on' : ''}" data-a="mhw" data-v="${ww}" style="flex:1 1 14%;min-width:44px">${ww}<small>${free(k, ww, f)}</small></button>`).join('');
  const fb = ['A', 'B'].map((ff) => `<button type="button" class="t4d-b${f === ff ? ' on' : ''}" data-a="mhf" data-v="${ff}" style="flex:1 1 45%">${ff === 'A' ? '앞면 (입구 쪽)' : '뒷면 (안쪽)'}</button>`).join('');
  const grid = [];
  for (let r = HALL.rows; r >= 1; r--) for (let c = 1; c <= HALL.cols; c++) {
    const id = hallSeatId(prefix, k, w, f, c, r), m = mine.has(id), tk = !m && taken.has(id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === id ? 'sel' : ''].join(' ').trim();
    grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${id}" title="${id}${m ? ' · 내 자리' : tk ? ' · 판매됨' : ' · 빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${r}단 ${c}</button>`);
  }
  const h = halls.find((q) => q.k === k) || halls[0];
  return `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">🗺️ 추모관 전체 보기</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">🧱 고른 벽 앞에서 보기</button></div></div>
    <div class="t4d-sec"><p class="t4d-l">① 추모관 <span>명소 건물 입구의 금빛 문으로 들어가요</span></p><div class="t4d-row">${hb}</div></div>
    <div class="t4d-sec"><p class="t4d-l">② 벽 <span>${hallName(h)} · 벽 ${HALL.walls}개 · 숫자 아래 = 빈자리</span></p><div class="t4d-row">${wb}</div><div class="t4d-row" style="margin-top:6px">${fb}</div></div>
    <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>한 면 = 10칸 × 6단 · 위가 6단</span></p><div class="t4d-grid" style="grid-template-columns:repeat(10,1fr);font-size:11px">${grid.join('')}</div></div>`;
}
// 버튼 처리: 처리했으면 true. view(v) · draw() 는 데스크 함수
export function hallClick(st, a, v, view, draw) {
  if (a === 'marea') { st.area = v === 'hall' ? 'hall' : 'old'; st.seat = null; view('all'); draw(); return true; }
  if (a === 'mhall') { st.area = 'hall'; st.mk = Number(v); st.hw = 1; st.seat = null; view('all'); draw(); return true; }
  if (a === 'mhw') { st.hw = Number(v); st.seat = null; view('wall'); draw(); return true; }
  if (a === 'mhf') { st.hf = v === 'B' ? 'B' : 'A'; st.seat = null; view('wall'); draw(); return true; }
  return false;
}
// 데스크 카메라: 추모관 전체(천장 걷고 위에서) · 고른 벽 앞(가운데 5번 칸 3단)
export function hallView(garden, st, prefix, v, opt) {
  if (v === 'wall') return garden.deskView({ mode: 'seat', id: hallSeatId(prefix, st.mk || 1, st.hw || 1, st.hf || 'A', 5, 3) }, opt);
  return garden.deskView({ mode: 'mhall', k: st.mk || 1 }, opt); // 'hall' 은 미국 테마(펜타곤 관)가 이미 씀
}
// 자리를 바로 열 때(칸을 눌렀을 때) 상태 맞추기
export function hallOpenSeat(st, id) { const s = parseHallSeat(id); if (!s) return false; st.area = 'hall'; st.mk = s.k; st.hw = s.w; st.hf = s.face; return true; }
// 고른 칸 카드 (자리 보기 · 자리로 가기 · 등록하기) — 테마 데스크마다 카드 모양이 달라서 추모관 칸은 이걸로 통일
export function hallCard(cur, label, mine, taken) {
  if (!cur) return '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<div class="t4d-card"><p>선택한 자리<br><b>${esc(label)}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p><div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>${mine.has(cur.id) || taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · 2,900원</button>'}</div>`;
}
