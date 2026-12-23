// 테마3 궁궐 안내데스크 (2026-12-10)
// 테마1 · 테마4 안내데스크처럼: 데스크(안내 직원)를 누르면 카메라가 별빛전 봉안당 층을 위에서(윗층 · 천장은 잘라서) 보여 주고,
// 오른쪽(모바일은 아래) 패널에서 층 → 벽 → 칸 순서로 자리를 고름. 칸을 누르면 카메라가 그 칸 앞으로 날아감.
// 결제는 테마4 안내데스크와 같은 길 (본섭 = 서버 주문 + 토스 상점 키 결제창 / 프리뷰 = 토스 테스트 결제창, 실제 청구 없음)
import { SEAT_RE, readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261223t3x1';
import { hallAreaRow, hallPickHtml, hallClick, hallView, hallOpenSeat, hallCard, HALL_RE, hallSeatLabel } from './memorial-hall-desk.js?v=20261223qa1'; // (2026-12-22) 기억의 정원 · 별빛 등불(지도 곳곳 등불 묶음 · 구역 → 묶음 → 등불)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { T3X_RE, seatLabel as t3xLabel, groupName as t3xGroup, groups as t3xGroups } from './t3x-plan.js?v=20261223t3x1'; // (2026-12-23 1만 칸 J안) 지하 별빛궁 · 별빛 신실

const FLOORS = [
  { n: 1, name: '1층 추모홀' },
  { n: 2, name: '2층 봉안실' },
  { n: 3, name: '3층 별빛 가족실' },
];
const WALLS = { N1: '북쪽 벽 · 왼쪽', N2: '북쪽 벽 · 오른쪽', W1: '서쪽 벽', E1: '동쪽 벽', IN1: '가운데 봉안장 · 북면', IS1: '가운데 봉안장 · 남면' };
const WALL_ORDER = ['N1', 'N2', 'W1', 'E1', 'IN1', 'IS1'];
export const PENDING_KEY = 'petstarway.t3.pendingSeat';
export function hasPendingSeat() { try { const p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); return !!p?.id && Date.now() - (p.at || 0) < 60 * 60 * 1000; } catch { return false; } }
const floorName = (n) => (FLOORS.find((f) => f.n === n) || FLOORS[0]).name;
const seatLabel = (s) => (T3X_RE.test(s.id) ? t3xLabel(s.id, 0) : HALL_RE.test(s.id) ? hallSeatLabel(MEMORIAL_HALLS.T3, s.id) : `별빛전 ${floorName(s.floor)} · ${WALLS[s.wall] || s.wall} · ${s.row}단 ${s.col}번`);

const XAREA = { vault: '지하 별빛궁', shrine: '별빛 신실' }; // (2026-12-23) 구역: 별빛전(old) · 지하 별빛궁 · 별빛 신실

export function createPalaceDesk({ palace, notify = () => {}, openLegacyGuide = null }) {
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = 't3Desk'; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '궁궐 안내데스크');
  document.body.append(el);
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { floor: 1, wall: 'N1', seat: null, step: 'pick', busy: false, live: false, area: 'old', mk: 1, hw: 1, hf: 'A', view: 'all', photo: null, age: '', scope: 'private', name: undefined };
  let mine = new Set(), taken = new Set(); // taken: 다른 분이 이미 산 자리 (서버 /api/occupancy, 2026-12-15 p3)
  const seats = () => palace?.seatList?.() || [];
  const isOpen = () => el.classList.contains('on');
  // (2026-12-12 대표 제안 5-2) 좁은 화면(폭 1024 이하)에서는 오른쪽 패널 대신 아래에서 올라오는 시트로 · 3D 화면을 덜 가리게
  const NARROW = 1024, narrow = () => innerWidth <= NARROW;
  if (!document.getElementById('t3dSheetCss')) { const cs = document.createElement('style'); cs.id = 't3dSheetCss'; cs.textContent = '@media (max-width:' + NARROW + 'px){#t3Desk.psw-desk{top:auto;left:0;right:0;bottom:0;width:auto;max-height:46vh;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom)}#t3Desk.psw-desk.on{animation:none}#t3Desk .t4d-head{padding:10px 14px 6px}#t3Desk h2{font-size:16px}#t3Desk .t4d-sub{display:none}#t3Desk .t4d-head::before{content:"";position:absolute;left:50%;top:5px;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:rgba(255,255,255,.28)}#t3Desk .t4d-head{position:relative}}'; document.head.append(cs); }
  const inset = () => { if (!isOpen()) return null; const r = el.getBoundingClientRect(); return narrow() ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  // 좁은 화면에서 데스크를 열면 왼쪽 '별빛 기능' 패널은 접어 둠
  const foldDock = () => { if (!narrow()) return; const d = document.getElementById('slDock'); if (d && !d.classList.contains('is-collapsed')) document.getElementById('slDockToggle')?.click(); };
  const wallsOf = (f) => WALL_ORDER.filter((w) => seats().some((s) => s.floor === f && s.wall === w));
  const onPick = (key) => { if (key.startsWith('g:')) { st.wall = key.slice(2); st.seat = null; floorView(); draw(); } };
  const floorView = () => palace.deskView({ mode: 'floor', floor: st.floor, wall: st.wall }, { onPick, inset });
  const seatView = () => palace.deskView({ mode: 'seat', id: st.seat }, { onPick, inset });
  const xView = (grp) => palace.deskView(grp ? { mode: 'xgroup', area: st.area, key: st.xkey, seg: st.xseg } : { mode: 'xarea', area: st.area }, { onPick, inset }); // (2026-12-23) 칸 방 보기
  const signedIn = () => { try { return !!window.petstarwaySeats?.signedIn?.(); } catch { return false; } };
  if (!document.getElementById('t3dCodeCss')) { const cs = document.createElement('style'); cs.id = 't3dCodeCss'; cs.textContent = '.t3x-grid{gap:2px!important;margin-bottom:6px}.t3x-grid button{padding:3px 0!important;font-size:10px!important;min-width:0;line-height:1.15}.t3x-grid button b{display:block;font-size:9px}.t3x-groups{flex-wrap:wrap}.t3x-groups .t4d-b{flex:1 1 22%!important;min-width:64px!important}.t3x-groups .t4d-b b{display:block;font-weight:600}.t4d-code{font-size:11px;opacity:.6;letter-spacing:.02em}.t3d-photo{display:flex;gap:10px;align-items:center}.t3d-pick{width:72px;height:96px;flex:0 0 72px;border-radius:10px;border:1px dashed rgba(232,196,140,.6);display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.4;color:#e2bd84;cursor:pointer;overflow:hidden;background:rgba(255,255,255,.05)}.t3d-pick img{width:100%;height:100%;object-fit:cover}#t3Desk select.t4d-in{width:100%}'; document.head.append(cs); }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refreshMine() {
    mine = new Set(readUsaSeats().map((r) => r.seat));
    window.petstarwaySeats?.taken?.().then((s) => { taken = s; if (isOpen()) draw(); }).catch(() => {});
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (SEAT_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }

  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    const head = `<div class="t4d-head"><div><p class="t4d-k">별빛 궁궐 · 안내데스크</p><h2>💁 궁궐 안내데스크</h2><p class="t4d-sub">별빛 궁궐에서 아이가 머물 자리를 골라 주세요. 모두 ${all.length.toLocaleString()}칸</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur && !st.busy && taken.has(cur.id) && !mine.has(cur.id)) { st.step = 'pick'; notify('이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요.'); } // 결제 화면을 연 뒤 판매됨으로 확인되면 되돌림 (bh20261215-0232)
    // (2026-12-12 대표 제안 2-2) 로그인 전에는 결제 화면 대신 로그인 안내 → 로그인 후 고른 자리로 돌아와 결제를 이어감
    if (st.step === 'pay' && cur && !signedIn()) {
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 로그인 필요</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><small class="t4d-code">자리 번호 ${cur.id}</small></p>
        <p class="t4d-note" style="margin:10px 0 12px">자리 등록은 로그인한 보호자만 할 수 있어요. 로그인하면 지금 고른 자리로 바로 돌아와 등록 · 결제를 이어서 할 수 있어요.</p>
        <button type="button" class="t4d-go" data-a="login">🔐 로그인하고 계속하기</button></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><small class="t4d-code">자리 번호 ${cur.id}</small></p>
        <div class="t4d-sum"><span>추모 자리 1개월 이용권</span><b>USD 2.90</b></div>
        <label class="t4d-l" for="t3dPet" style="display:block;margin-top:10px">자리에 새길 아이 이름 <span style="color:#ffb4a8">(필수)</span></label>
        <input id="t3dPet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(st.name ?? pet)}">
        <!-- (2026-12-12 대표 제안 2-2) 기존 자리 등록 기획과 같은 입력: 사진 · 이름 · 나이 · 공개 범위 -->
        <label class="t4d-l" style="display:block;margin-top:10px">아이 사진 <span style="opacity:.7">(선택 · JPG/PNG/WEBP)</span></label>
        <div class="t3d-photo"><label class="t3d-pick">${st.photo ? `<img src="${esc(st.photo)}" alt="아이 사진 미리보기">` : '<span>📷<br>사진 고르기</span>'}<input id="t3dPhoto" type="file" accept="image/jpeg,image/png,image/webp" hidden></label>
          <div style="flex:1;min-width:0"><p class="t4d-note" style="margin:0">사진은 추모 자리 액자에 맞춰 줄여서 올라가요.</p>${st.photo ? '<button type="button" class="t4d-b" data-a="photo-x" style="margin-top:6px">사진 빼기</button>' : ''}</div></div>
        <label class="t4d-l" for="t3dAge" style="display:block;margin-top:10px">나이 <span style="opacity:.7">(선택)</span></label>
        <input id="t3dAge" class="t4d-in" inputmode="numeric" maxlength="3" placeholder="예: 7 또는 0" value="${esc(st.age || '')}">
        <label class="t4d-l" for="t3dScope" style="display:block;margin-top:10px">사진 · 이름 공개 범위</label>
        <select id="t3dScope" class="t4d-in"><option value="private"${st.scope === 'public' ? '' : ' selected'}>나만 보기</option><option value="public"${st.scope === 'public' ? ' selected' : ''}>방문자 공개</option></select>
        <label class="t4d-chk" id="t3dPubRow"${st.scope === 'public' ? '' : ' hidden'}><input type="checkbox" id="t3dPubAgree"${st.pubAgree ? ' checked' : ''}> 다른 방문자에게 사진과 이름이 보이는 것에 동의해요.</label>
        <div class="t4d-msg" id="t3dFieldMsg"></div>
        <label class="t4d-chk"><input type="checkbox" id="t3dAgree"${st.agree ? ' checked' : ''}> USD 2.90 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요.</label>
        <button type="button" class="t4d-go" data-a="pay" disabled>USD 2.90 결제하기</button>
        <div class="t4d-msg" id="t3dMsg"></div>
        <p class="t4d-note">결제하기를 누르면 토스페이먼츠 결제창이 열려요.${st.live ? '' : ' 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'}</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (XAREA[st.area]) { // (2026-12-23 1만 칸) 지하 별빛궁 · 별빛 신실: ① 줄 · 면 → ② 구간(칸 25개씩) → ③ 칸
      const xs = all.filter((s) => s.area === st.area), gs = t3xGroups(st.area); if (!gs.includes(st.xkey)) st.xkey = gs[0];
      const gl = xs.filter((s) => s.key === st.xkey), segs = [...new Set(gl.map((s) => s.seg))].sort((a, b) => a - b); if (!segs.includes(st.xseg)) st.xseg = segs[0];
      const list = gl.filter((s) => s.seg === st.xseg), c0 = Math.min(...list.map((s) => s.col)), c1 = Math.max(...list.map((s) => s.col)), half = Math.ceil((c1 - c0 + 1) / 2);
      const gName = (k) => { const n = t3xGroup(st.area, k, 0), m = /^(.+?) (북쪽 면|남쪽 면)$/.exec(n); return m ? `<b>${m[1]}</b><small>${m[2]}</small>` : `<b>${n}</b>`; };
      const free = (L) => L.filter((s) => !mine.has(s.id) && !taken.has(s.id)).length;
      const cell = (s) => { const m = mine.has(s.id), tk = !m && taken.has(s.id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === s.id ? 'sel' : ''].join(' ').trim(); return `<button type="button" class="${cls}" data-a="seat" data-v="${s.id}" title="${s.id}${m ? ' · 내 자리' : tk ? ' · 판매됨' : ' · 빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${s.col}</button>`; };
      const gridOf = (a, b) => { const out = []; for (let r = 5; r >= 1; r--) for (let c = a; c <= b; c++) { const s = list.find((q) => q.row === r && q.col === c); out.push(s ? cell(s) : '<span></span>'); } return `<div class="t4d-grid t3x-grid" style="grid-template-columns:repeat(${b - a + 1},1fr)">${out.join('')}</div>`; };
      const segBtn = (g) => { const L = gl.filter((s) => s.seg === g), a = Math.min(...L.map((s) => s.col)), b = Math.max(...L.map((s) => s.col)); return `<button type="button" class="t4d-b${st.xseg === g ? ' on' : ''}" data-a="xseg" data-v="${g}">${a}~${b}번<small>빈자리 ${free(L)}</small></button>`; };
      body = `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${!st.seat ? ' on' : ''}" data-a="xview">🗺️ ${XAREA[st.area]} 전체 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">${st.area === 'vault' ? '① 줄 · 면' : '① 장 · 면'}</p><div class="t4d-row t3x-groups">${gs.map((k) => `<button type="button" class="t4d-b${st.xkey === k ? ' on' : ''}" data-a="xkey" data-v="${k}">${gName(k)}<small>빈자리 ${free(xs.filter((s) => s.key === k))}</small></button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 구간 <span>칸 25개씩 나눠 보여요</span></p><div class="t4d-row">${segs.map(segBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 칸 번호</span></p>${list.length ? gridOf(c0, Math.min(c1, c0 + half - 1)) + (c1 >= c0 + half ? gridOf(c0 + half, c1) : '') : '<p class="t4d-note">칸을 준비하고 있어요…</p>'}</div>
        ${cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><small class="t4d-code">자리 번호 ${cur.id}</small>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) ? '<button type="button" class="t4d-b" data-a="share" style="width:100%;margin-top:8px">🔗 가족 · 친구에게 자리 링크 보내기</button>' : taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · USD 2.90</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>'}`;
    } else if (st.area === 'hall') {
      palace?.paintSeats?.(taken, mine);
      body = hallAreaRow(st, '별빛전 봉안당', all.filter((s) => s.wall !== 'M').length, MEMORIAL_HALLS.T3, 'T3') + hallPickHtml(st, 'T3', MEMORIAL_HALLS.T3, mine, taken) + hallCard(cur, cur ? seatLabel(cur) : '', mine, taken);
    } else {
      const floorBtn = (f) => { const free = all.filter((s) => s.floor === f.n && !mine.has(s.id) && !taken.has(s.id)).length; return `<button type="button" class="t4d-b${st.floor === f.n ? ' on' : ''}" data-a="floor" data-v="${f.n}">${f.name.replace(' ', '<br>')}<small>빈자리 ${free}</small></button>`; };
      const ws = wallsOf(st.floor); if (!ws.includes(st.wall)) st.wall = ws[0] || 'N1';
      const list = all.filter((s) => s.floor === st.floor && s.wall === st.wall);
      const rows = Math.max(0, ...list.map((s) => s.row)), cols = Math.max(0, ...list.map((s) => s.col));
      const grid = [];
      for (let r = rows; r >= 1; r--) for (let c = 1; c <= cols; c++) {
        const s = list.find((q) => q.row === r && q.col === c);
        if (!s) { grid.push('<span></span>'); continue; }
        const m = mine.has(s.id), tk = !m && taken.has(s.id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === s.id ? 'sel' : ''].join(' ').trim();
        grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${s.id}" title="${s.id}${m ? ' · 내 자리' : tk ? ' · 판매됨' : ' · 빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${r}단 ${c}</button>`);
      }
      body = hallAreaRow(st, '별빛전 봉안당', all.filter((s) => s.floor).length, MEMORIAL_HALLS.T3, 'T3') + `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${!st.seat ? ' on' : ''}" data-a="fview">🗺️ ${floorName(st.floor)} 전체 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">① 층 <span>별빛전 봉안당 · 3층은 큰 가족 칸</span></p><div class="t4d-row">${FLOORS.map(floorBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 벽 <span>지도 이름표를 눌러도 돼요</span></p><div class="t4d-row">${ws.map((w) => `<button type="button" class="t4d-b${st.wall === w ? ' on' : ''}" data-a="wall" data-v="${w}" style="flex:1 1 30%">${WALLS[w]}<small>${all.filter((s) => s.floor === st.floor && s.wall === w).length}석</small></button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 ${rows}단 · 숫자 = 왼쪽부터 번호</span></p><div class="t4d-grid" style="grid-template-columns:repeat(${Math.max(1, cols)},1fr)">${grid.join('') || '<p class="t4d-note">봉안당을 준비하고 있어요…</p>'}</div></div>
        ${cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><small class="t4d-code">자리 번호 ${cur.id}</small>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) ? '<button type="button" class="t4d-b" data-a="share" style="width:100%;margin-top:8px">🔗 가족 · 친구에게 자리 링크 보내기</button>' : taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · USD 2.90</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>'}`;
    }
    if (st.step !== 'pay' && st.area !== 'hall') { // (2026-12-23) 구역 고르기: 별빛전 봉안당 · 지하 별빛궁 · 별빛 신실 
      const n = (a) => all.filter((s) => (a === 'old' ? s.floor : s.area === a)).length, on = (a) => st.area === a || (a === 'old' && !XAREA[st.area]);
      const ab = (a, name) => `<button type="button" class="t4d-b${on(a) ? ' on' : ''}" data-a="xarea" data-v="${a}" style="flex:1 1 30%">${name}<small>${n(a).toLocaleString()}석</small></button>`;
      body = `<div class="t4d-sec"><p class="t4d-l">구역</p><div class="t4d-row">${ab('old', '별빛전 봉안당')}${ab('vault', '지하 별빛궁')}${ab('shrine', '별빛 신실')}</div></div>` + body;
    }
    const foot = openLegacyGuide ? '<div class="t4d-foot"><button type="button" class="t4d-b" data-a="legacy">📋 내 자리 보기 · 로그인 · 기존 안내</button></div>' : '';
    el.innerHTML = head + `<div class="t4d-body">${body}</div>` + foot;
    syncPay();
  }
  // 입력값 검사: 이름 필수 · 나이는 0~100 숫자 · 방문자 공개면 공개 동의 필요
  function fieldsOk() {
    const nm = el.querySelector('#t3dPet'), ag = el.querySelector('#t3dAge'), sc = el.querySelector('#t3dScope'), fm = el.querySelector('#t3dFieldMsg');
    if (!nm) return false;
    st.name = nm.value; st.age = ag?.value.trim() || ''; st.scope = sc?.value || 'private';
    const pubRow = el.querySelector('#t3dPubRow'); if (pubRow) pubRow.hidden = st.scope !== 'public';
    let err = '';
    if (st.age && !/^\d{1,3}$/.test(st.age)) err = '나이는 숫자로 적어 주세요. (예: 7 또는 0)'; else if (st.age && +st.age > 100) err = '나이를 다시 확인해 주세요. (0~100)';
    if (fm) { fm.textContent = err; fm.classList.toggle('on', !!err); }
    st.pubAgree = !!el.querySelector('#t3dPubAgree')?.checked; st.agree = !!el.querySelector('#t3dAgree')?.checked;
    const pubOk = st.scope !== 'public' || st.pubAgree;
    return !!nm.value.trim() && !err && pubOk;
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(fieldsOk() && el.querySelector('#t3dAgree')?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  // 사진: 액자 비율(3:4)로 가운데를 잘라 최대 600px PNG 로 줄임 (결제 서버가 PNG 만 받음)
  el.addEventListener('change', (e) => {
    if (e.target?.id !== 't3dPhoto') return; const f = e.target.files?.[0]; if (!f) return;
    const fm = el.querySelector('#t3dFieldMsg');
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { if (fm) { fm.textContent = 'JPG · PNG · WEBP 사진만 올릴 수 있어요.'; fm.classList.add('on'); } return; }
    if (f.size > 15 * 1024 * 1024) { if (fm) { fm.textContent = '사진이 너무 커요. 15MB 이하로 골라 주세요.'; fm.classList.add('on'); } return; }
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const W = 450, H = 600, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); URL.revokeObjectURL(url); st.photo = c.toDataURL('image/jpeg', 0.86); /* 흰 배경 위 JPEG · 용량 ↓ (세션 저장 한도) */ fieldsOk(); draw(); };
    im.onerror = () => { URL.revokeObjectURL(url); if (fm) { fm.textContent = '사진을 읽지 못했어요. 다른 사진을 골라 주세요.'; fm.classList.add('on'); } };
    im.src = url;
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'legacy') { close(); openLegacyGuide?.(); return; }
    { const hv = (vv) => { st.view = vv; if (st.area === 'hall') hallView(palace, st, 'T3', vv, { onPick, inset }); else floorView(); }; if (a === 'view') { hv(v); return draw(); } if (hallClick(st, a, v, hv, draw)) return; } // 별빛 추모관 고르기
    if (a === 'fview') { st.seat = null; floorView(); return draw(); }
    if (a === 'xarea') { st.area = XAREA[v] ? v : 'old'; st.seat = null; if (XAREA[v]) xView(); else floorView(); return draw(); }
    if (a === 'xview') { st.seat = null; xView(); return draw(); }
    if (a === 'xkey') { st.xkey = v; st.seat = null; st.xseg = 1; xView(true); return draw(); }
    if (a === 'xseg') { st.xseg = Number(v); st.seat = null; xView(true); return draw(); }
    if (a === 'floor') { st.floor = Number(v); st.seat = null; st.wall = wallsOf(st.floor)[0] || 'N1'; floorView(); return draw(); }
    if (a === 'wall') { st.wall = v; st.seat = null; floorView(); return draw(); }
    if (a === 'seat') { st.seat = v; seatView(); return draw(); }
    if (a === 'look' && st.seat) { seatView(); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (palace.goSeat(id)) notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'); return; }
    if (a === 'reg' && st.seat && !taken.has(st.seat)) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'photo-x') { st.photo = null; return draw(); }
    // (2026-12-12 대표 제안 3-2) 공유 링크로 온 가족 · 친구는 이 아이 자리 바로 앞에서 시작
    if (a === 'share' && st.seat) {
      const u = new URL(location.href); for (const k of [...u.searchParams.keys()]) u.searchParams.delete(k); u.hash = ''; u.searchParams.set('t3seat', st.seat);
      const link = u.toString();
      try { if (navigator.share) { await navigator.share({ title: '별빛 궁궐 추모 자리', text: '별빛 궁궐에 있는 아이 자리로 바로 가는 링크예요.', url: link }); return; } } catch (err) { if (err?.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(link); notify('🔗 자리 링크를 복사했어요. 가족 · 친구에게 보내 주세요.'); } catch { prompt('이 링크를 복사해서 보내 주세요', link); }
      return;
    }
    if (a === 'login' && st.seat) {
      try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ id: st.seat, at: Date.now() })); } catch {}
      const api = window.petstarwaySeats;
      if (api?.login) { api.login(); watchLogin(); } else notify('🔐 오른쪽 위 마이페이지에서 로그인한 뒤 다시 눌러 주세요.');
      return;
    }
    if (a === 'pay' && st.seat && !st.busy && !taken.has(st.seat)) {
      const msg = el.querySelector('#t3dMsg'), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector('#t3dPet').value.trim(), s = seats().find((q) => q.id === st.seat);
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '결제창 여는 중…'; msg.classList.remove('on');
      try {
        // 사진 · 나이 · 공개 범위도 함께 넘김 (본섭 = 서버 주문에 같이 저장, 미리보기 = 이 기기에만 보관)
        if (st.live) await window.petstarwaySeats.pay({ id: s.id, name: pet, age: st.age || '', photo: st.photo || null, scope: st.scope === 'public' ? 'public' : 'private', description: (T3X_RE.test(s.id) ? '' : '3층 ') + seatLabel(s) });
        else { try { localStorage.setItem('petstarway.t3.seatInfo.' + s.id, JSON.stringify({ name: pet, age: st.age || '', scope: st.scope || 'private', photo: st.photo || null, at: Date.now() })); } catch {} await payTest(s.id, pet); }
        st.photo = null; st.age = ''; st.name = undefined; st.agree = false; st.pubAgree = false;
        refreshMine(); st.step = 'pick'; draw();
        notify(`💳 ${s.id} 자리 등록이 끝났어요.${st.live ? '' : ' (테스트 결제 · 실제 청구 없음)'}`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = 'USD 2.90 결제하기'; syncPay(); }
    }
  });
  const onEsc = (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); };
  window.addEventListener('keydown', onEsc);
  // 로그인 창이 같은 화면에서 끝나면(시트) 바로, 다른 화면으로 갔다 오면(소셜 로그인) 다시 열릴 때 고른 자리로 돌아옴
  let loginWatch = 0;
  function watchLogin() { clearInterval(loginWatch); const t0 = Date.now(); loginWatch = setInterval(() => { if (Date.now() - t0 > 10 * 60 * 1000) return clearInterval(loginWatch); if (signedIn()) { clearInterval(loginWatch); resumePending(); } }, 1000); }
  function resumePending() {
    let p = null; try { p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); } catch {}
    if (!p?.id || Date.now() - (p.at || 0) > 60 * 60 * 1000 || !signedIn()) return false;
    try { sessionStorage.removeItem(PENDING_KEY); } catch {}
    openSeat(p.id); notify('🔐 로그인했어요. 고르신 자리의 등록 · 결제를 이어서 할 수 있어요.'); return true;
  }
  function open(area) { // area: 'vault' · 'shrine' 이면 그 구역으로 바로 (칸 방 안 '자리 고르기', 2026-12-23)
    refreshMine(); st.step = 'pick'; st.seat = null; if (area) st.area = XAREA[area] ? area : 'old';
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); foldDock(); draw(); if (XAREA[st.area]) xView(); else floorView();
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    if (XAREA[s.area]) { st.area = s.area; st.xkey = s.key; st.xseg = s.seg; } else if (!hallOpenSeat(st, id)) { st.area = 'old'; st.floor = s.floor; st.wall = s.wall; } st.seat = id; st.step = mine.has(id) || taken.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); foldDock(); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); palace?.deskView(null); }
  // (2026-12-15) 테마를 바꿀 때 데스크를 치움: 전역 키 · 로그인 감시 타이머 · 패널 DOM 해제 (같은 테마로 돌아오면 새로 만듦)
  let destroyed = false;
  function destroy() {
    if (destroyed) return; destroyed = true;
    try { if (isOpen()) palace.deskView?.(null); } catch (e) {}
    window.removeEventListener('keydown', onEsc); clearInterval(loginWatch);
    el.remove(); palace = null; openLegacyGuide = null;
  }
  return { open, openSeat, close, resumePending, destroy, get isOpen() { return isOpen(); }, get destroyed() { return destroyed; } };
}
