// 테마5 중국 명소 성곽 안내데스크 (2026-12-10, v2: 봉안당 = 자금성 정전)
// 테마3·4 안내데스크와 같은 방식: 관문 광장 안내데스크(직원)를 누르면 카메라가 꼭대기 별빛 망루 봉안당을 위에서(지붕 · 천장은 잘라서) 보여 주고,
// 오른쪽(모바일은 아래) 패널에서 벽 → 구역 → 칸 순서로 자리를 고름. 칸을 누르면 카메라가 그 칸 앞으로 날아감.
// 결제는 테마3·4와 같은 길 (본섭 = 서버 주문 + 토스 상점 키 결제창 / 프리뷰 = 토스 테스트 결제창, 실제 청구 없음)
// 자리 번호: CN-벽-열-단 (예: CN-N-07-3). 벽 = W 서 · N 북 · E 동 · S 남(문 양옆) · I 가운데 봉안장
import { SEAT_RE, readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261224gh1';
import { hallAreaRow, hallPickHtml, hallClick, hallView, hallOpenSeat, HALL_RE, hallSeatLabel } from './memorial-hall-desk.js?v=20261223qa1'; // (2026-12-22) 기억의 정원 · 별빛 등불(지도 곳곳 등불 묶음 · 구역 → 묶음 → 등불)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { SZ, SZ_RE, FACE as SZ_FACE, RING_NAME, szText, seatLabel as szLabel, hallName as szHall, segLetter, bayLetter, langIdx as szLi } from './t5x-plan.js?v=20261223sz2'; // (2026-12-23 F안) 소주 원림 별빛 회랑: 회랑 → 구간 → 면 · 구역 → 칸 (글자는 지금 언어로 바로)

const WALLS = [
  { k: 'W', name: '서쪽 벽', bays: 3 },
  { k: 'N', name: '북쪽 벽', bays: 3 },
  { k: 'E', name: '동쪽 벽', bays: 3 },
  { k: 'S', name: '남쪽 벽', bays: 2 },
  { k: 'I', name: '가운데 봉안장', bays: 8 },
];
const wallName = (k) => (WALLS.find((w) => w.k === k) || WALLS[0]).name;
const bayName = (w, b) => (w === 'I' ? `봉안장 ${Math.ceil(b / 2)} · ${b % 2 ? '바깥면' : '안쪽면'}` : w === 'S' ? (b === 1 ? '문 오른쪽' : '문 왼쪽') : `${b}구역`);
const seatLabel = (s) => (SZ_RE.test(s.id) ? szLabel(s.id, szLi()) : HALL_RE.test(s.id) ? hallSeatLabel(MEMORIAL_HALLS.CN, s.id) : `자금성 별빛 봉안당 · ${wallName(s.wall)} · ${bayName(s.wall, s.bay)} · ${s.c}번 ${s.row}단`);

export function createChinaDesk({ china, notify = () => {}, openLegacyGuide = null }) {
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = 't5Desk'; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '중국 명소 성곽 안내데스크');
  document.body.append(el);
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { wall: 'N', bay: 1, seat: null, view: 'all', step: 'pick', busy: false, live: false, area: 'old', mk: 1, hw: 1, hf: 'A', ring: 0, sh: 1, face: 'L', zb: 1 };
  let mine = new Set(), taken = new Set(); // taken: 다른 분이 이미 산 자리 (서버 /api/occupancy, 2026-12-15 p3)
  const seats = () => china?.seatList?.() || [];
  const isOpen = () => el.classList.contains('on');
  const inset = () => { if (!isOpen()) return null; const r = el.getBoundingClientRect(); return innerWidth <= 760 ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  const onPick = (key) => { if (WALLS.some((w) => w.k === key)) { st.wall = key; st.bay = 1; st.seat = null; view('wall'); draw(); } else if (key === 'star') notify('⭐ 별빛 등: 별이 된 아이들의 이름을 밝히는 빛이에요.'); };
  const view = (v) => { st.view = v; if (v === 'seat' && st.seat) china.deskView({ mode: 'seat', id: st.seat }, { onPick, inset }); else if (st.area === 'sz') china.deskView(v === 'wall' ? { mode: 'szseg', h: st.sh, face: st.face } : { mode: 'szall' }, { onPick, inset }); else if (st.area === 'hall') hallView(china, st, 'CN', v, { onPick, inset }); else if (v === 'wall') china.deskView({ mode: 'wall', wall: st.wall, bay: st.bay }, { onPick, inset }); else china.deskView({ mode: 'all', wall: st.wall }, { onPick, inset }); };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refreshMine() {
    mine = new Set(readUsaSeats().map((r) => r.seat));
    window.petstarwaySeats?.taken?.().then((s) => { taken = s; if (isOpen()) draw(); }).catch(() => {});
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (SEAT_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }
  const card = (cur) => (cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) || taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · USD 2.90</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>');
  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    china?.paintSeats?.(taken, mine); // 추모관 칸: 내 자리 푸른빛 · 판매됨 금빛
    const head = `<div class="t4d-head"><div><p class="t4d-k">중국 명소 성곽 · 안내데스크</p><h2>💁 중국 명소 성곽 안내데스크</h2><p class="t4d-sub">${szText('head')} ${all.length.toLocaleString()}${szLi() ? ' ' + szText('seats') : '칸'}</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur && !st.busy && taken.has(cur.id) && !mine.has(cur.id)) { st.step = 'pick'; notify('이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요.'); } // 결제 화면을 연 뒤 판매됨으로 확인되면 되돌림 (bh20261215-0232)
    if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><code>${cur.id}</code></p>
        <div class="t4d-sum"><span>추모 자리 1개월 이용권</span><b>USD 2.90</b></div>
        <label class="t4d-l" for="t5dPet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="t5dPet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(pet)}">
        <label class="t4d-chk"><input type="checkbox" id="t5dAgree"> USD 2.90 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요.</label>
        <button type="button" class="t4d-go" data-a="pay" disabled>USD 2.90 결제하기</button>
        <div class="t4d-msg" id="t5dMsg"></div>
        <p class="t4d-note">결제하기를 누르면 토스페이먼츠 결제창이 열려요.${st.live ? '' : ' 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'}</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (st.area === 'sz') {
      body = areaRow(all) + szPick() + card(cur);
    } else if (st.area === 'hall') {
      body = hallAreaRow(st, '자금성 실내 봉안당', all.filter((s) => s.wall !== 'M').length, MEMORIAL_HALLS.CN, 'CN') + hallPickHtml(st, 'CN', MEMORIAL_HALLS.CN, mine, taken) + card(cur);
    } else {
      const W = WALLS.find((w) => w.k === st.wall) || WALLS[1]; if (st.bay > W.bays) st.bay = 1;
      const wallBtn = (w) => { const free = all.filter((s) => s.wall === w.k && !mine.has(s.id) && !taken.has(s.id)).length; return `<button type="button" class="t4d-b${st.wall === w.k ? ' on' : ''}" data-a="wall" data-v="${w.k}" style="flex:1 1 30%">${w.name}<small>빈자리 ${free}</small></button>`; };
      const list = all.filter((s) => s.wall === st.wall && s.bay === st.bay);
      const grid = [];
      for (let r = 5; r >= 1; r--) for (let c = 1; c <= 6; c++) {
        const s = list.find((q) => q.row === r && q.c === c); if (!s) { grid.push('<span></span>'); continue; }
        const m = mine.has(s.id), tk = !m && taken.has(s.id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === s.id ? 'sel' : ''].join(' ').trim();
        grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${s.id}" title="${s.id}${m ? ' · 내 자리' : tk ? ' · 판매됨' : ' · 빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${r}단 ${c}</button>`);
      }
      body = areaRow(all) + hallAreaRow(st, '자금성 실내 봉안당', all.filter((s) => s.wall !== 'M').length, MEMORIAL_HALLS.CN, 'CN') + `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">🗺️ 봉안당 전체 보기</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">🧱 고른 구역 앞에서 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">① 벽 <span>문(남쪽)에서 들어가 볼 때 기준 · 지도 이름표를 눌러도 돼요</span></p><div class="t4d-row">${WALLS.map(wallBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 구역 <span>한 구역 = 6칸 × 5단</span></p><div class="t4d-row">${Array.from({ length: W.bays }, (_, i) => i + 1).map((b) => `<button type="button" class="t4d-b${st.bay === b ? ' on' : ''}" data-a="bay" data-v="${b}" style="flex:1 1 ${W.bays > 4 ? '22%' : '30%'}">${bayName(st.wall, b)}</button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 왼쪽부터 번호</span></p><div class="t4d-grid" style="grid-template-columns:repeat(6,1fr)">${grid.join('') || '<p class="t4d-note">봉안당을 준비하고 있어요…</p>'}</div></div>
        ${card(cur)}`;
    }
    const foot = openLegacyGuide ? '<div class="t4d-foot"><button type="button" class="t4d-b" data-a="legacy">📋 내 자리 보기 · 로그인 · 기존 안내</button></div>' : '';
    el.innerHTML = head + `<div class="t4d-body">${body}</div>` + foot;
    syncPay();
  }
  // 자금성 실내(570석) ↔ 소주 원림 회랑(9,500석) 고르기 줄
  function areaRow(all) {
    const li = szLi(), nSz = all.filter((s) => s.wall === 'Z').length, nOld = all.filter((s) => s.wall !== 'M' && s.wall !== 'Z').length;
    const b = (k, icon, name, n) => `<button type="button" class="t4d-b${(st.area === 'sz') === (k === 'sz') ? ' on' : ''}" data-a="sarea" data-v="${k}" style="flex:1 1 45%">${icon} ${name}<small>${n.toLocaleString()}${li ? ' ' : ''}${szText('seats', li)}</small></button>`;
    return `<div class="t4d-sec"><div class="t4d-row">${b('old', '🏯', szText('old', li), nOld)}${b('sz', '🌕', szText('area', li), nSz)}</div></div>`;
  }
  const szId = (h, c, r) => `CN-${h}-${String(c).padStart(2, '0')}-${r}`;
  function szFree(h, face, bay) { let n = 0; for (let c = 1; c <= 50; c++) { if (face && (c > 25 ? 'R' : 'L') !== face) continue; if (bay && Math.floor(((c - 1) % 25) / 5) + 1 !== bay) continue; for (let r = 1; r <= 5; r++) { const id = szId(h, c, r); if (!mine.has(id) && !taken.has(id)) n++; } } return n; }
  // 회랑 → 구간 → 면 · 구역(5칸 × 5단) → 칸
  function szPick() {
    const li = szLi(), R = SZ.rings, ring = R[st.ring] || R[0]; if (st.sh < ring.h0 || st.sh >= ring.h0 + ring.n) st.sh = ring.h0;
    const rb = R.map((r, i) => { let f = 0; for (let h = r.h0; h < r.h0 + r.n; h++) f += szFree(h); return `<button type="button" class="t4d-b${st.ring === i ? ' on' : ''}" data-a="sring" data-v="${i}" style="flex:1 1 30%">${RING_NAME[i][li] ?? RING_NAME[i][1]}<small>${szText('free', li)} ${f.toLocaleString()}</small></button>`; }).join('');
    const sb = Array.from({ length: ring.n }, (_, k) => ring.h0 + k).map((h) => `<button type="button" class="t4d-b${st.sh === h ? ' on' : ''}" data-a="sseg" data-v="${h}" style="flex:1 1 14%;min-width:46px" title="${esc(szHall(h, li))}">${segLetter(h, li)}<small>${szFree(h)}</small></button>`).join('');
    const fb = ['L', 'R'].map((f) => `<button type="button" class="t4d-b${st.face === f ? ' on' : ''}" data-a="sface" data-v="${f}" style="flex:1 1 45%">${SZ_FACE[f][li] ?? SZ_FACE[f][1]}<small>${szText('free', li)} ${szFree(st.sh, f)}</small></button>`).join('');
    const bb = [1, 2, 3, 4, 5].map((b) => `<button type="button" class="t4d-b${st.zb === b ? ' on' : ''}" data-a="sbay" data-v="${b}" style="flex:1 1 18%">${li ? szText('section', li) + ' ' + bayLetter(b, li) : bayLetter(b, 0) + ' 구역'}<small>${szFree(st.sh, st.face, b)}</small></button>`).join('');
    const grid = [];
    for (let r = 5; r >= 1; r--) for (let c = 1; c <= 5; c++) {
      const col = (st.face === 'R' ? 25 : 0) + (st.zb - 1) * 5 + c, id = szId(st.sh, col, r), m = mine.has(id), tk = !m && taken.has(id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === id ? 'sel' : ''].join(' ').trim();
      grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${id}" title="${id}"><b>${m ? '★' : tk ? '●' : '○'}</b>${r}단 ${col}</button>`);
    }
    return `<div class="t4d-sec"><p class="t4d-note">${szText('sub', li)}</p><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">${szText('viewAll', li)}</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">${szText('viewSeg', li)}</button></div></div>
      <div class="t4d-sec"><p class="t4d-l">${szText('step1', li)}</p><div class="t4d-row">${rb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${szText('step2', li)} <span>${esc(szHall(st.sh, li))} · ${szText('hint2', li)}</span></p><div class="t4d-row">${sb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${szText('step3', li)} <span>${szText('hint3', li)}</span></p><div class="t4d-row">${fb}</div><div class="t4d-row" style="margin-top:6px">${bb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${szText('step4', li)} <span>${szText('hint4', li)}</span></p><div class="t4d-grid" style="grid-template-columns:repeat(5,1fr)">${grid.join('')}</div></div>`;
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(el.querySelector('#t5dPet')?.value.trim() && el.querySelector('#t5dAgree')?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'legacy') { close(); openLegacyGuide?.(); return; }
    if (a === 'view') { view(v); return draw(); }
    if (a === 'sarea') { st.area = v === 'sz' ? 'sz' : 'old'; st.seat = null; view('all'); return draw(); }
    if (a === 'sring') { st.ring = Number(v); st.sh = SZ.rings[st.ring].h0; st.seat = null; view(st.view === 'wall' ? 'wall' : 'all'); return draw(); }
    if (a === 'sseg') { st.sh = Number(v); st.seat = null; view('wall'); return draw(); }
    if (a === 'sface') { st.face = v === 'R' ? 'R' : 'L'; st.seat = null; view('wall'); return draw(); }
    if (a === 'sbay') { st.zb = Number(v); st.seat = null; view('wall'); return draw(); }
    if (hallClick(st, a, v, view, draw)) return;
    if (a === 'wall') { st.wall = v; st.bay = 1; st.seat = null; view(st.view === 'all' ? 'all' : 'wall'); return draw(); }
    if (a === 'bay') { st.bay = Number(v); st.seat = null; view('wall'); return draw(); }
    if (a === 'seat') { st.seat = v; view('seat'); return draw(); }
    if (a === 'look' && st.seat) { view('seat'); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (china.goSeat(id)) notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'); return; }
    if (a === 'reg' && st.seat && !taken.has(st.seat)) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'pay' && st.seat && !st.busy && !taken.has(st.seat)) {
      const msg = el.querySelector('#t5dMsg'), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector('#t5dPet').value.trim(), s = seats().find((q) => q.id === st.seat);
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '결제창 여는 중…'; msg.classList.remove('on');
      try {
        if (st.live) await window.petstarwaySeats.pay({ id: s.id, name: pet, scope: 'private', description: '5층 ' + seatLabel(s) });
        else await payTest(s.id, pet);
        refreshMine(); st.step = 'pick'; draw();
        notify(`💳 ${s.id} 자리 등록이 끝났어요.${st.live ? '' : ' (테스트 결제 · 실제 청구 없음)'}`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = 'USD 2.90 결제하기'; syncPay(); }
    }
  });
  const onKey = (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); };
  window.addEventListener('keydown', onKey);
  // 넓은 화면(오른쪽 패널)에서 알림(#notice · 미리보기 #toast)이 패널 밑에 깔리지 않게 남은 화면 가운데로 (2026-12-15)
  if (!document.getElementById('t5DeskNoteCss')) { const cs = document.createElement('style'); cs.id = 't5DeskNoteCss'; cs.textContent = '@media (min-width:761px){body.t5d-on #notice,body.t5d-on #toast{left:calc((100vw - var(--t5dw,0px)) / 2)!important;max-width:calc(100vw - var(--t5dw,0px) - 32px)!important}}'; document.head.append(cs); }
  const fitNote = () => { if (!isOpen()) { document.body.classList.remove('t5d-on'); return; } const w = innerWidth > 760 ? Math.round(innerWidth - el.getBoundingClientRect().left) : 0; document.body.style.setProperty('--t5dw', (w > 0 && w < innerWidth ? w : 0) + 'px'); document.body.classList.add('t5d-on'); };
  window.addEventListener('resize', fitNote);
  function open() {
    if (!china) return;
    refreshMine(); st.step = 'pick'; st.seat = null;
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); draw(); view('all'); fitNote(); requestAnimationFrame(fitNote);
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    if (!china) return false;
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    if (SZ_RE.test(id)) { const [, h, c] = id.split('-'); st.area = 'sz'; st.sh = +h; st.ring = Math.max(0, SZ.rings.findIndex((r) => +h >= r.h0 && +h < r.h0 + r.n)); st.face = +c > 25 ? 'R' : 'L'; st.zb = Math.floor(((+c - 1) % 25) / 5) + 1; }
    else if (!hallOpenSeat(st, id)) { st.area = 'old'; st.wall = s.wall; st.bay = s.bay; } st.seat = id; st.view = 'seat'; st.step = mine.has(id) || taken.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); draw(); fitNote(); requestAnimationFrame(fitNote); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); fitNote(); china?.deskView(null); }
  // 해제 (2026-12-15, 테마 전환 메모리 정리): 패널 닫고 이벤트 해제 · 패널 제거 · 엔진 참조 끊기. 해제 뒤에는 createChinaDesk로 새로 만들 것
  function destroy() {
    try { close(); } catch (e) { void e; }
    window.removeEventListener('keydown', onKey); window.removeEventListener('resize', fitNote);
    document.body.classList.remove('t5d-on'); document.body.style.removeProperty('--t5dw');
    el.remove(); china = null; mine = new Set();
  }
  return { open, openSeat, close, destroy, get isOpen() { return isOpen(); } };
}
