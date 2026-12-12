// 테마3 궁궐 안내데스크 (2026-12-10)
// 테마1 · 테마4 안내데스크처럼: 데스크(안내 직원)를 누르면 카메라가 별빛전 봉안당 층을 위에서(윗층 · 천장은 잘라서) 보여 주고,
// 오른쪽(모바일은 아래) 패널에서 층 → 벽 → 칸 순서로 자리를 고름. 칸을 누르면 카메라가 그 칸 앞으로 날아감.
// 결제는 테마4 안내데스크와 같은 길 (본섭 = 서버 주문 + 토스 상점 키 결제창 / 프리뷰 = 토스 테스트 결제창, 실제 청구 없음)
import { SEAT_RE, readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261211jp2';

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
  const signedIn = () => { try { return !!window.petstarwaySeats?.signedIn?.(); } catch { return false; } };
  if (!document.getElementById('t3dCodeCss')) { const cs = document.createElement('style'); cs.id = 't3dCodeCss'; cs.textContent = '.t4d-code{font-size:11px;opacity:.6;letter-spacing:.02em}'; document.head.append(cs); }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refreshMine() {
    mine = new Set(readUsaSeats().map((r) => r.seat));
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (SEAT_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }

  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    const head = `<div class="t4d-head"><div><p class="t4d-k">별빛 궁궐 · 안내데스크</p><h2>💁 궁궐 안내데스크</h2><p class="t4d-sub">별빛전 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요. 3개 층 · ${all.length.toLocaleString()}석</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    // (2026-12-12 대표 제안 2-2) 로그인 전에는 결제 화면 대신 로그인 안내 → 로그인 후 고른 자리로 돌아와 결제를 이어감
    if (st.step === 'pay' && cur && !signedIn()) {
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 로그인 필요</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><small class="t4d-code">자리 번호 ${cur.id}</small></p>
        <p class="t4d-note" style="margin:10px 0 12px">자리 등록은 로그인한 보호자만 할 수 있어요. 로그인하면 지금 고른 자리로 바로 돌아와 등록 · 결제를 이어서 할 수 있어요.</p>
        <button type="button" class="t4d-go" data-a="login">🔐 로그인하고 계속하기</button></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><small class="t4d-code">자리 번호 ${cur.id}</small></p>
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
        ${cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><small class="t4d-code">자리 번호 ${cur.id}</small>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) ? '<button type="button" class="t4d-b" data-a="share" style="width:100%;margin-top:8px">🔗 가족 · 친구에게 자리 링크 보내기</button>' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · 2,900원</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>'}`;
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
  // 로그인 창이 같은 화면에서 끝나면(시트) 바로, 다른 화면으로 갔다 오면(소셜 로그인) 다시 열릴 때 고른 자리로 돌아옴
  let loginWatch = 0;
  function watchLogin() { clearInterval(loginWatch); const t0 = Date.now(); loginWatch = setInterval(() => { if (Date.now() - t0 > 10 * 60 * 1000) return clearInterval(loginWatch); if (signedIn()) { clearInterval(loginWatch); resumePending(); } }, 1000); }
  function resumePending() {
    let p = null; try { p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null'); } catch {}
    if (!p?.id || Date.now() - (p.at || 0) > 60 * 60 * 1000 || !signedIn()) return false;
    try { sessionStorage.removeItem(PENDING_KEY); } catch {}
    openSeat(p.id); notify('🔐 로그인했어요. 고르신 자리의 등록 · 결제를 이어서 할 수 있어요.'); return true;
  }
  function open() {
    refreshMine(); st.step = 'pick'; st.seat = null;
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); foldDock(); draw(); floorView();
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    st.floor = s.floor; st.wall = s.wall; st.seat = id; st.step = mine.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); foldDock(); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); palace.deskView(null); }
  return { open, openSeat, close, resumePending, get isOpen() { return isOpen(); } };
}
