// 테마3 궁궐 안내데스크 (2026-12-10)
// 테마1 · 테마4 안내데스크처럼: 데스크(안내 직원)를 누르면 카메라가 별빛전 봉안당 층을 위에서(윗층 · 천장은 잘라서) 보여 주고,
// 오른쪽(모바일은 아래) 패널에서 층 → 벽 → 칸 순서로 자리를 고름. 칸을 누르면 카메라가 그 칸 앞으로 날아감.
// 결제는 테마4 안내데스크와 같은 길 (본섭 = 서버 주문 + 토스 상점 키 결제창 / 프리뷰 = 토스 테스트 결제창, 실제 청구 없음)
import { SEAT_RE, readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261210t5v';

const FLOORS = [
  { n: 1, name: '1층 추모홀' },
  { n: 2, name: '2층 봉안실' },
  { n: 3, name: '3층 별빛 가족실' },
];
const WALLS = { N1: '북쪽 벽 · 왼쪽', N2: '북쪽 벽 · 오른쪽', W1: '서쪽 벽', E1: '동쪽 벽', IN1: '가운데 봉안장 · 북면', IS1: '가운데 봉안장 · 남면' };
const WALL_ORDER = ['N1', 'N2', 'W1', 'E1', 'IN1', 'IS1'];
const floorName = (n) => (FLOORS.find((f) => f.n === n) || FLOORS[0]).name;
const seatLabel = (s) => `별빛전 ${floorName(s.floor)} · ${WALLS[s.wall] || s.wall} · ${s.row}단 ${s.col}번`;

export function createPalaceDesk({ palace, notify = () => {}, openLegacyGuide = null }) {
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = 't3Desk'; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '궁궐 안내데스크');
  document.body.append(el);
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { floor: 1, wall: 'N1', seat: null, step: 'pick', busy: false, live: false };
  let mine = new Set();
  const seats = () => palace.seatList?.() || [];
  const isOpen = () => el.classList.contains('on');
  const inset = () => { if (!isOpen()) return null; const r = el.getBoundingClientRect(); return innerWidth <= 760 ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  const wallsOf = (f) => WALL_ORDER.filter((w) => seats().some((s) => s.floor === f && s.wall === w));
  const onPick = (key) => { if (key.startsWith('g:')) { st.wall = key.slice(2); st.seat = null; floorView(); draw(); } };
  const floorView = () => palace.deskView({ mode: 'floor', floor: st.floor, wall: st.wall }, { onPick, inset });
  const seatView = () => palace.deskView({ mode: 'seat', id: st.seat }, { onPick, inset });
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refreshMine() {
    mine = new Set(readUsaSeats().map((r) => r.seat));
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (SEAT_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }

  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    const head = `<div class="t4d-head"><div><p class="t4d-k">STARLIGHT PALACE · INFO DESK</p><h2>💁 궁궐 안내데스크</h2><p class="t4d-sub">별빛전 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요. 3개 층 · ${all.length.toLocaleString()}석</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><code>${cur.id}</code></p>
        <div class="t4d-sum"><span>추모 자리 1개월 이용권</span><b>2,900원</b></div>
        <label class="t4d-l" for="t3dPet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="t3dPet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(pet)}">
        <label class="t4d-chk"><input type="checkbox" id="t3dAgree"> 2,900원 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요.</label>
        <button type="button" class="t4d-go" data-a="pay" disabled>2,900원 결제하기</button>
        <div class="t4d-msg" id="t3dMsg"></div>
        <p class="t4d-note">결제하기를 누르면 토스페이먼츠 결제창이 열려요.${st.live ? '' : ' 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'}</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else {
      const floorBtn = (f) => { const free = all.filter((s) => s.floor === f.n && !mine.has(s.id)).length; return `<button type="button" class="t4d-b${st.floor === f.n ? ' on' : ''}" data-a="floor" data-v="${f.n}">${f.name.replace(' ', '<br>')}<small>빈자리 ${free}</small></button>`; };
      const ws = wallsOf(st.floor); if (!ws.includes(st.wall)) st.wall = ws[0] || 'N1';
      const list = all.filter((s) => s.floor === st.floor && s.wall === st.wall);
      const rows = Math.max(0, ...list.map((s) => s.row)), cols = Math.max(0, ...list.map((s) => s.col));
      const grid = [];
      for (let r = rows; r >= 1; r--) for (let c = 1; c <= cols; c++) {
        const s = list.find((q) => q.row === r && q.col === c);
        if (!s) { grid.push('<span></span>'); continue; }
        const m = mine.has(s.id), cls = [m ? 'mine' : '', st.seat === s.id ? 'sel' : ''].join(' ').trim();
        grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${s.id}" title="${s.id}${m ? ' · 내 자리' : ' · 빈자리'}"><b>${m ? '★' : '○'}</b>${r}단 ${c}</button>`);
      }
      body = `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${!st.seat ? ' on' : ''}" data-a="fview">🗺️ ${floorName(st.floor)} 전체 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">① 층 <span>별빛전 봉안당 · 3층은 큰 가족 칸</span></p><div class="t4d-row">${FLOORS.map(floorBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 벽 <span>지도 이름표를 눌러도 돼요</span></p><div class="t4d-row">${ws.map((w) => `<button type="button" class="t4d-b${st.wall === w ? ' on' : ''}" data-a="wall" data-v="${w}" style="flex:1 1 30%">${WALLS[w]}<small>${all.filter((s) => s.floor === st.floor && s.wall === w).length}석</small></button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 ${rows}단 · 숫자 = 왼쪽부터 번호</span></p><div class="t4d-grid" style="grid-template-columns:repeat(${Math.max(1, cols)},1fr)">${grid.join('') || '<p class="t4d-note">봉안당을 준비하고 있어요…</p>'}</div></div>
        ${cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · 2,900원</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>'}`;
    }
    const foot = openLegacyGuide ? '<div class="t4d-foot"><button type="button" class="t4d-b" data-a="legacy">📋 내 자리 보기 · 로그인 · 기존 안내</button></div>' : '';
    el.innerHTML = head + `<div class="t4d-body">${body}</div>` + foot;
    syncPay();
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(el.querySelector('#t3dPet')?.value.trim() && el.querySelector('#t3dAgree')?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'legacy') { close(); openLegacyGuide?.(); return; }
    if (a === 'fview') { st.seat = null; floorView(); return draw(); }
    if (a === 'floor') { st.floor = Number(v); st.seat = null; st.wall = wallsOf(st.floor)[0] || 'N1'; floorView(); return draw(); }
    if (a === 'wall') { st.wall = v; st.seat = null; floorView(); return draw(); }
    if (a === 'seat') { st.seat = v; seatView(); return draw(); }
    if (a === 'look' && st.seat) { seatView(); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (palace.goSeat(id)) notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'); return; }
    if (a === 'reg' && st.seat) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'pay' && st.seat && !st.busy) {
      const msg = el.querySelector('#t3dMsg'), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector('#t3dPet').value.trim(), s = seats().find((q) => q.id === st.seat);
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '결제창 여는 중…'; msg.classList.remove('on');
      try {
        if (st.live) await window.petstarwaySeats.pay({ id: s.id, name: pet, description: '3층 ' + seatLabel(s) });
        else await payTest(s.id, pet);
        refreshMine(); st.step = 'pick'; draw();
        notify(`💳 ${s.id} 자리 등록이 끝났어요.${st.live ? '' : ' (테스트 결제 · 실제 청구 없음)'}`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = '2,900원 결제하기'; syncPay(); }
    }
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); });
  function open() {
    refreshMine(); st.step = 'pick'; st.seat = null;
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); draw(); floorView();
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    st.floor = s.floor; st.wall = s.wall; st.seat = id; st.step = mine.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); palace.deskView(null); }
  return { open, openSeat, close, get isOpen() { return isOpen(); } };
}
