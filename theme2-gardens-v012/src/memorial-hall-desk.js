// 안내데스크 공용 조각: '기억의 정원 · 별빛 등불' 자리 고르기 (2026-12-21 별빛 추모관 → 2026-12-22 포탈문 없이 테마 곳곳 등불 묶음). 테마별 안내데스크(theme3~8-desk.js) · 정원 · 등대가 같은 화면을 씀.
// 상태: st.area ('old' = 기존 자리, 'hall' = 기억의 정원), st.mk(구역 1~7), st.hg(묶음 1~24). 버튼 data-a: marea · mhall · mhg · seat. 화면 'wall' = 고른 묶음 앞에서 보기(이름은 예전 그대로).
// 단추 속은 숫자 · 기호만 두고, 설명(title)은 '{n}번 등불 · 빈자리' 꼴로 써서 starlight-halls-i18n.js 가 9개 언어로 바꿈.
import { HALL_RE, hallName, hallSeatLabel, parseHallSeat, hallUnit } from './memorial-halls.js?v=20261222mf1';
import { FIELD } from './memorial-field-data.js?v=20261222mf2';
const p2 = (n) => String(n).padStart(2, '0');
export { HALL_RE, hallSeatLabel };
export const hallSeatId = (prefix, k, w, f, c, r) => `${prefix}-M${p2(k)}-${p2(w)}${f}-${p2(c)}-${r}`;
// 묶음 g(1~24) · 등불 n(1~60) → 자리 번호 (묶음 = (벽-1)×2 + 면 A 1 · B 2, 등불 = (단-1)×10 + 칸)
const lightId = (prefix, k, g, n) => hallSeatId(prefix, k, Math.ceil(g / 2), g % 2 ? 'A' : 'B', ((n - 1) % 10) + 1, Math.ceil(n / 10));
// 이 테마에 실제로 놓인 묶음 번호 (구역별 · 궁궐 · 정원 · 등대는 땅이 좁아 24개보다 적음)
const groupsOf = (prefix, k) => (FIELD[prefix]?.u || []).filter((u) => u[0] === k).map((u) => u[1]).sort((a, b) => a - b);
// 기존 자리 ↔ 기억의 정원 고르기 줄
export function hallAreaRow(st, oldName, oldCount, halls, prefix) {
  const n = (FIELD[prefix]?.u.length || 0) * 60, z = halls.filter((h) => groupsOf(prefix, h.k).length).length;
  if (!z) return ''; // (2026-12-22 밤) 기억의 정원을 지움: 고르기 줄을 안 보임
  return `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.area !== 'hall' ? ' on' : ''}" data-a="marea" data-v="old" style="flex:1 1 45%">🕌 ${oldName}<small>${oldCount.toLocaleString()}석</small></button><button type="button" class="t4d-b${st.area === 'hall' ? ' on' : ''}" data-a="marea" data-v="hall" style="flex:1 1 45%">🏮 기억의 정원 ${z}곳<small>${n.toLocaleString()}칸 · 지도 곳곳 등불</small></button></div></div>`;
}
// 구역 → 묶음 → 등불 (○ 빈자리 · ★ 내 자리 · ● 판매됨)
export function hallPickHtml(st, prefix, halls, mine, taken) {
  const zs = halls.filter((h) => groupsOf(prefix, h.k).length); if (!zs.length) return '';
  const k = zs.some((h) => h.k === st.mk) ? st.mk : zs[0].k, gs = groupsOf(prefix, k), g = gs.includes(st.hg) ? st.hg : gs[0];
  const free = (kk, gg) => { let n = 0; for (let j = 1; j <= 60; j++) { const id = lightId(prefix, kk, gg, j); if (!mine.has(id) && !taken.has(id)) n++; } return n; };
  const zb = zs.map((h) => { let f = 0; for (const gg of groupsOf(prefix, h.k)) f += free(h.k, gg); return `<button type="button" class="t4d-b${k === h.k ? ' on' : ''}" data-a="mhall" data-v="${h.k}" style="flex:1 1 45%">${h.ko}<small>빈자리 ${f.toLocaleString()}</small></button>`; }).join('');
  const gb = gs.map((gg) => `<button type="button" class="t4d-b${g === gg ? ' on' : ''}" data-a="mhg" data-v="${gg}" style="flex:1 1 14%;min-width:44px">${gg}<small>${free(k, gg)}</small></button>`).join('');
  const grid = [];
  for (let n = 1; n <= 60; n++) {
    const id = lightId(prefix, k, g, n), m = mine.has(id), tk = !m && taken.has(id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === id ? 'sel' : ''].join(' ').trim();
    grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${id}" title="${n}번 등불 · ${m ? '내 자리' : tk ? '판매됨' : '빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${n}</button>`);
  }
  const h = zs.find((q) => q.k === k);
  return `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">🗺️ 정원 전체 보기</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">🏮 고른 묶음 앞에서 보기</button></div></div>
    <div class="t4d-sec"><p class="t4d-l">① 기억의 정원 <span>지도 곳곳 등불 정원 · 숫자 아래 = 빈자리</span></p><div class="t4d-row">${zb}</div></div>
    <div class="t4d-sec"><p class="t4d-l">② 묶음 <span>${hallName(h)} · 묶음 ${gs.length}개</span></p><div class="t4d-row">${gb}</div></div>
    <div class="t4d-sec"><p class="t4d-l">③ 등불 <span>한 묶음 = 등불 60개 · 1번 = 앞줄 왼쪽</span></p><div class="t4d-grid" style="grid-template-columns:repeat(10,1fr);font-size:11px">${grid.join('')}</div></div>`;
}
// 버튼 처리: 처리했으면 true. view(v) · draw() 는 데스크 함수
export function hallClick(st, a, v, view, draw) {
  if (a === 'marea') { st.area = v === 'hall' ? 'hall' : 'old'; st.seat = null; view('all'); draw(); return true; }
  if (a === 'mhall') { st.area = 'hall'; st.mk = Number(v); st.hg = 0; st.seat = null; view('all'); draw(); return true; }
  if (a === 'mhg') { st.hg = Number(v); st.seat = null; view('wall'); draw(); return true; }
  return false;
}
// 데스크 카메라: 구역 전체(위에서) · 고른 묶음 앞(가운데 25번 등불)
export function hallView(garden, st, prefix, v, opt) {
  const k = st.mk || 1, gs = groupsOf(prefix, k), g = gs.includes(st.hg) ? st.hg : gs[0];
  if (v === 'wall' && g) return garden.deskView({ mode: 'seat', id: lightId(prefix, k, g, 25) }, opt);
  return garden.deskView({ mode: 'mhall', k }, opt); // 'hall' 은 미국 테마(펜타곤 관)가 이미 씀
}
// 자리를 바로 열 때(등불을 눌렀을 때) 상태 맞추기
export function hallOpenSeat(st, id) { const s = parseHallSeat(id); if (!s) return false; st.area = 'hall'; st.mk = s.k; st.hg = hallUnit(s); return true; }
// 고른 등불 카드 (자리 보기 · 자리로 가기 · 등록하기) — 테마 데스크마다 카드 모양이 달라서 기억의 정원 자리는 이걸로 통일
export function hallCard(cur, label, mine, taken) {
  if (!cur) return '<p class="t4d-note">등불을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<div class="t4d-card"><p>선택한 자리<br><b>${esc(label)}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p><div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>${mine.has(cur.id) || taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · USD 2.90</button>'}</div>`;
}
