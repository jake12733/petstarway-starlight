// 테마8 인도 명소 정원 안내데스크 (2026-12-13, 봉안당 = 대리석 영묘 1층) · 테마7 안내데스크를 복사해 바꿈
// 테마3·4 안내데스크와 같은 방식: 관문 광장 안내데스크(직원)를 누르면 카메라가 꼭대기 별빛 망루 봉안당을 위에서(지붕 · 천장은 잘라서) 보여 주고,
// 오른쪽(모바일은 아래) 패널에서 벽 → 구역 → 칸 순서로 자리를 고름. 칸을 누르면 카메라가 그 칸 앞으로 날아감.
// 결제는 테마3·4와 같은 길 (본섭 = 서버 주문 + 토스 상점 키 결제창 / 프리뷰 = 토스 테스트 결제창, 실제 청구 없음)
// 자리 번호: IN-벽-열-단 (예: IN-N-07-3). 키 = W 서쪽 정원 · N 북쪽 정원 · E 동쪽 정원 · S 입구 꽃잎길 · I 모퉁이 정원 4곳 (2026-12-14 배치 바꿈, 번호 체계는 그대로)
import { SEAT_RE, readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261225ip1';
import { hallAreaRow, hallPickHtml, hallClick, hallView, hallOpenSeat, HALL_RE, hallSeatLabel } from './memorial-hall-desk.js?v=20261225fr1'; // (2026-12-22) 기억의 정원 · 별빛 등불(지도 곳곳 등불 묶음 · 구역 → 묶음 → 등불)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { LP_RE, PAL_NAME, FACE as LP_FACE, lpText, seatLabel as lpLabel, hallName as lpHall, flowerName, bayLetter, langIdx as lpLi } from './t8x-plan.js?v=20261225ip1'; // (2026-12-25 I안) 별빛 호수 궁전 9,500석: 궁전 → 회랑 → 면 · 구역 → 칸

// 테마8 자리 (IN-벽-열-단). theme4-desk.js 의 SEAT_RE 에 IN- 가 없어서(수정 금지) 공용 목록에서 빠지므로, 테마8 전용 키에도 따로 적어 둠
export const IN_SEAT_RE = /^IN-(?:[WNESI]-\d{2}-[1-5]|(?:[1-9]|[12]\d|3[0-8])-(?:0[1-9]|[1-4]\d|50)-[1-5]|M0[1-7]-(?:0[1-9]|1[0-2])[AB]-(?:0[1-9]|10)-[1-6])$/; // 2026-12-21: 별빛 추모관 IN-M홀-벽면-칸-단
const IN_KEY = 'petstarway_t8_seats_v1', PEND_KEY = 'petstarway.t4.testpay', AMOUNT = 2900;
const okSeat = (id) => SEAT_RE.test(id) || IN_SEAT_RE.test(id);
export function readIndiaSeats() { try { const a = JSON.parse(localStorage.getItem(IN_KEY) || '[]'); return Array.isArray(a) ? a.filter((r) => IN_SEAT_RE.test(r?.seat || '')) : []; } catch { return []; } }
function addIndiaSeat(r) { const a = readIndiaSeats().filter((x) => x.seat !== r.seat); a.push(r); try { localStorage.setItem(IN_KEY, JSON.stringify(a.slice(-200))); } catch {} }
// 휴대폰 결제창에서 돌아왔을 때 (?t4pay=…): 맡아 둔 자리가 IN- 이면 여기서 끝냄 (아니면 undefined → 원래 finishUsaPay 로)
export function finishIndiaPay(notify = () => {}) {
  const q = new URLSearchParams(location.search), r = q.get('t4pay'); if (!r) return undefined;
  let p = null; try { p = JSON.parse(sessionStorage.getItem(PEND_KEY)); } catch {}
  if (!IN_SEAT_RE.test(p?.seat || '')) return undefined;
  const ok = r === 'success' && Number(q.get('amount')) === AMOUNT && (!q.get('orderId') || q.get('orderId') === p.orderId);
  if (ok) addIndiaSeat({ seat: p.seat, name: p.name || '', at: Date.now(), orderId: p.orderId, test: true });
  try { sessionStorage.removeItem(PEND_KEY); } catch {}
  const msg = /^[A-Z0-9_]{2,40}$/.test(q.get('code') || '') ? q.get('code') : '', u = new URL(location.href); // 주소의 message 글은 보이지 않음(가짜 안내 막기, 가디언 권고)
  for (const k of ['t4pay', 'paymentKey', 'orderId', 'amount', 'paymentType', 'code', 'message']) u.searchParams.delete(k);
  history.replaceState(null, '', u.toString());
  setTimeout(() => notify(ok ? `✨ ${p.seat} 자리 등록이 끝났어요.` : r === 'success' ? '💳 결제 정보를 확인하지 못해 자리를 등록하지 않았어요.' : '💳 결제가 완료되지 않았어요' + (msg ? ' · ' + msg : '') + '.'), 2500);
  return ok ? p.seat : null;
}

// 2026-12-14 연꽃 만다라 배치: 연못에서 퍼지는 꽃잎 벽 8장 사이 정원 · 서/북/동 정원 끝 육각 별빛 등탑 (자리 번호는 예전 그대로)
const WALLS = [
  { k: 'W', name: '서쪽 꽃잎 정원', bays: 3 },
  { k: 'N', name: '북쪽 꽃잎 정원', bays: 3 },
  { k: 'E', name: '동쪽 꽃잎 정원', bays: 3 },
  { k: 'S', name: '입구 꽃잎길', bays: 2 },
  { k: 'I', name: '모퉁이 꽃잎 정원', bays: 8 },
];
const CORNER = ['북서', '남서', '북동', '남동'];
const wallName = (k) => (WALLS.find((w) => w.k === k) || WALLS[0]).name;
const bayName = (w, b) => (w === 'I' ? `${CORNER[Math.ceil(b / 2) - 1]} 정원 · ${b % 2 ? '왼쪽' : '오른쪽'} 꽃잎벽` : b === 3 ? '별빛 등탑' : `${b === 1 ? '왼쪽' : '오른쪽'} 꽃잎벽`);
const seatLabel = (s) => (LP_RE.test(s.id) ? lpLabel(s.id) : HALL_RE.test(s.id) ? hallSeatLabel(MEMORIAL_HALLS.IN, s.id) : `타지마할 별빛 봉안당 · ${wallName(s.wall)} · ${bayName(s.wall, s.bay)} · ${s.c}번 ${s.row}단`);

export function createIndiaDesk({ garden: china, notify = () => {}, openLegacyGuide = null }) {
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = 't8Desk'; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '인도 명소 정원 안내데스크');
  document.body.append(el);
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { wall: 'N', bay: 1, seat: null, view: 'all', step: 'pick', busy: false, live: false, area: 'old', mk: 1, hw: 1, hf: 'A', pal: 0, sh: 1, face: 'L', zb: 1 };
  let mine = new Set(), taken = new Set(); // taken: 다른 분이 이미 산 자리 (서버 /api/occupancy, 2026-12-15 p3)
  const seats = () => china.seatList?.() || [];
  const isOpen = () => el.classList.contains('on');
  const inset = () => { if (!isOpen()) return null; const r = el.getBoundingClientRect(); return innerWidth <= 760 ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  const onPick = (key) => { if (WALLS.some((w) => w.k === key)) { st.wall = key; st.bay = 1; st.seat = null; view('wall'); draw(); } else if (key === 'star') notify('🌸 별빛 프랜지파니: 별이 된 아이들을 기억하며 일 년 내내 하얀 꽃을 피우는 나무예요. 아래 연꽃 연못은 아이들이 건너간 고요한 바다를 뜻하고, 위의 둥근 유리 천창으로 진짜 밤하늘이 보여요.'); };
  const view = (v) => { st.view = v; if (v === 'seat' && st.seat) china.deskView({ mode: 'seat', id: st.seat }, { onPick, inset }); else if (st.area === 'lp') china.deskView(v === 'wall' ? { mode: 'lpseg', h: st.sh, face: st.face } : { mode: 'lpall' }, { onPick, inset }); else if (st.area === 'hall') hallView(china, st, 'IN', v, { onPick, inset }); else if (v === 'wall') china.deskView({ mode: 'wall', wall: st.wall, bay: st.bay }, { onPick, inset }); else china.deskView({ mode: 'all', wall: st.wall }, { onPick, inset }); };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function refreshMine() {
    mine = new Set([...readUsaSeats(), ...readIndiaSeats()].map((r) => r.seat));
    window.petstarwaySeats?.taken?.().then((s) => { taken = s; if (isOpen()) draw(); }).catch(() => {});
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (okSeat(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }
  const card = (cur) => (cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) || taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>');
  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    china.paintSeats?.(taken, mine); // 추모관 칸: 내 자리 푸른빛 · 판매됨 금빛
    const head = `<div class="t4d-head"><div><p class="t4d-k">인도 명소 정원 · 안내데스크</p><h2>💁 인도 명소 정원 안내데스크</h2><p class="t4d-sub">${lpText('head')} ${all.length.toLocaleString()}${lpLi() ? ' ' : ''}${lpText('seats')}</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur && !st.busy && taken.has(cur.id) && !mine.has(cur.id)) { st.step = 'pick'; notify('이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요.'); } // 결제 화면을 연 뒤 판매됨으로 확인되면 되돌림 (bh20261215-0232)
    if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><code>${cur.id}</code></p>
        <label class="t4d-l" for="t8dPet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="t8dPet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(pet)}">
        <input type="checkbox" id="t8dAgree" checked hidden>
        <button type="button" class="t4d-go" data-a="pay" disabled>자리 등록하기</button>
        <div class="t4d-msg" id="t8dMsg"></div>
        <p class="t4d-note">등록하기를 누르면 바로 자리가 등록돼요.</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (st.area === 'lp') {
      body = areaRow(all) + lpPick() + card(cur);
    } else if (st.area === 'hall') {
      body = hallAreaRow(st, '타지마할 실내 봉안당', all.filter((s) => s.wall !== 'M' && s.wall !== 'Z').length, MEMORIAL_HALLS.IN, 'IN') + hallPickHtml(st, 'IN', MEMORIAL_HALLS.IN, mine, taken) + card(cur);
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
      body = areaRow(all) + hallAreaRow(st, '타지마할 실내 봉안당', all.filter((s) => s.wall !== 'M' && s.wall !== 'Z').length, MEMORIAL_HALLS.IN, 'IN') + `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">🗺️ 봉안당 전체 보기</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">🧱 고른 구역 앞에서 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">① 정원 <span>연꽃 연못에서 정원 쪽을 볼 때 왼쪽 · 오른쪽 · 지도 이름표를 눌러도 돼요</span></p><div class="t4d-row">${WALLS.map(wallBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 구역 <span>한 구역 = 6칸 × 5단</span></p><div class="t4d-row">${Array.from({ length: W.bays }, (_, i) => i + 1).map((b) => `<button type="button" class="t4d-b${st.bay === b ? ' on' : ''}" data-a="bay" data-v="${b}" style="flex:1 1 ${W.bays > 4 ? '22%' : '30%'}">${bayName(st.wall, b)}</button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 왼쪽부터 번호</span></p><div class="t4d-grid" style="grid-template-columns:repeat(6,1fr)">${grid.join('') || '<p class="t4d-note">봉안당을 준비하고 있어요…</p>'}</div></div>
        ${card(cur)}`;
    }
    const foot = openLegacyGuide ? '<div class="t4d-foot"><button type="button" class="t4d-b" data-a="legacy">📋 내 자리 보기 · 로그인 · 기존 안내</button></div>' : '';
    el.innerHTML = head + `<div class="t4d-body">${body}</div>` + foot;
    syncPay();
  }
  // 타지마할 실내(570석) ↔ 별빛 호수 궁전(9,500석) 고르기 줄
  function areaRow(all) {
    const li = lpLi(), nLp = all.filter((s) => s.wall === 'Z').length, nOld = all.filter((s) => s.wall !== 'M' && s.wall !== 'Z').length;
    const b = (k, icon, name, n) => `<button type="button" class="t4d-b${(st.area === 'lp') === (k === 'lp') ? ' on' : ''}" data-a="larea" data-v="${k}" style="flex:1 1 45%">${icon} ${name}<small>${n.toLocaleString()}${li ? ' ' : ''}${lpText('seats', li)}</small></button>`;
    return `<div class="t4d-sec"><div class="t4d-row">${b('old', '🕯️', lpText('old', li), nOld)}${b('lp', '🪷', lpText('area', li), nLp)}</div></div>`;
  }
  const lpId = (h, c, r) => `IN-${h}-${String(c).padStart(2, '0')}-${r}`;
  function lpFree(h, face, bay) { let n = 0; for (let c = 1; c <= 50; c++) { if (face && (c > 25 ? 'R' : 'L') !== face) continue; if (bay && Math.floor(((c - 1) % 25) / 5) + 1 !== bay) continue; for (let r = 1; r <= 5; r++) { const id = lpId(h, c, r); if (!mine.has(id) && !taken.has(id)) n++; } } return n; }
  // 궁전 → 회랑(꽃 이름 19곳) → 면 · 구역(5칸 × 5단) → 칸
  function lpPick() {
    const li = lpLi(), h0 = st.pal * 19 + 1; if (st.sh < h0 || st.sh >= h0 + 19) st.sh = h0;
    const pb = [0, 1].map((p) => { let f = 0; for (let h = p * 19 + 1; h <= p * 19 + 19; h++) f += lpFree(h); return `<button type="button" class="t4d-b${st.pal === p ? ' on' : ''}" data-a="lpal" data-v="${p}" style="flex:1 1 45%">${esc(PAL_NAME[p][li] ?? PAL_NAME[p][1])}<small>${lpText('free', li)} ${f.toLocaleString()}</small></button>`; }).join('');
    const sb = Array.from({ length: 19 }, (_, k) => h0 + k).map((h) => `<button type="button" class="t4d-b${st.sh === h ? ' on' : ''}" data-a="lseg" data-v="${h}" style="flex:1 1 22%;min-width:64px" title="${esc(lpHall(h, li))}">${esc(flowerName(h, li))}<small>${lpFree(h)}</small></button>`).join('');
    const fb = ['L', 'R'].map((f) => `<button type="button" class="t4d-b${st.face === f ? ' on' : ''}" data-a="lface" data-v="${f}" style="flex:1 1 45%">${esc(LP_FACE[f][li] ?? LP_FACE[f][1])}<small>${lpText('free', li)} ${lpFree(st.sh, f)}</small></button>`).join('');
    const bb = [1, 2, 3, 4, 5].map((b) => `<button type="button" class="t4d-b${st.zb === b ? ' on' : ''}" data-a="lbay" data-v="${b}" style="flex:1 1 18%">${li ? lpText('section', li) + ' ' + bayLetter(b, li) : bayLetter(b, 0) + ' 구역'}<small>${lpFree(st.sh, st.face, b)}</small></button>`).join('');
    const grid = [];
    for (let r = 5; r >= 1; r--) for (let c = 1; c <= 5; c++) {
      const col = (st.face === 'R' ? 25 : 0) + (st.zb - 1) * 5 + c, id = lpId(st.sh, col, r), m = mine.has(id), tk = !m && taken.has(id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === id ? 'sel' : ''].join(' ').trim();
      grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${id}" title="${id}"><b>${m ? '★' : tk ? '●' : '○'}</b>${r}단 ${col}</button>`);
    }
    return `<div class="t4d-sec"><p class="t4d-note">${lpText('sub', li)}</p><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">${lpText('viewAll', li)}</button><button type="button" class="t4d-b${st.view === 'wall' ? ' on' : ''}" data-a="view" data-v="wall">${lpText('viewSeg', li)}</button></div></div>
      <div class="t4d-sec"><p class="t4d-l">${lpText('step1', li)}</p><div class="t4d-row">${pb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${lpText('step2', li)} <span>${esc(lpHall(st.sh, li))} · ${lpText('hint2', li)}</span></p><div class="t4d-row">${sb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${lpText('step3', li)} <span>${lpText('hint3', li)}</span></p><div class="t4d-row">${fb}</div><div class="t4d-row" style="margin-top:6px">${bb}</div></div>
      <div class="t4d-sec"><p class="t4d-l">${lpText('step4', li)} <span>${lpText('hint4', li)}</span></p><div class="t4d-grid" style="grid-template-columns:repeat(5,1fr)">${grid.join('')}</div></div>`;
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(el.querySelector('#t8dPet')?.value.trim() && el.querySelector('#t8dAgree')?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'legacy') { close(); openLegacyGuide?.(); return; }
    if (a === 'view') { view(v); return draw(); }
    if (a === 'larea') { st.area = v === 'lp' ? 'lp' : 'old'; st.seat = null; view('all'); return draw(); }
    if (a === 'lpal') { st.pal = v === '1' ? 1 : 0; st.sh = st.pal * 19 + 1; st.seat = null; view(st.view === 'wall' ? 'wall' : 'all'); return draw(); }
    if (a === 'lseg') { st.sh = Number(v); st.seat = null; view('wall'); return draw(); }
    if (a === 'lface') { st.face = v === 'R' ? 'R' : 'L'; st.seat = null; view('wall'); return draw(); }
    if (a === 'lbay') { st.zb = Number(v); st.seat = null; view('wall'); return draw(); }
    if (hallClick(st, a, v, view, draw)) return;
    if (a === 'wall') { st.wall = v; st.bay = 1; st.seat = null; view(st.view === 'all' ? 'all' : 'wall'); return draw(); }
    if (a === 'bay') { st.bay = Number(v); st.seat = null; view('wall'); return draw(); }
    if (a === 'seat') { st.seat = v; view('seat'); return draw(); }
    if (a === 'look' && st.seat) { view('seat'); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (china.goSeat(id)) notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'); return; }
    if (a === 'reg' && st.seat && !taken.has(st.seat)) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'pay' && st.seat && !st.busy && !taken.has(st.seat)) {
      const msg = el.querySelector('#t8dMsg'), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector('#t8dPet').value.trim(), s = seats().find((q) => q.id === st.seat);
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '등록 중…'; msg.classList.remove('on');
      try {
        if (st.live) await window.petstarwaySeats.pay({ id: s.id, name: pet, scope: 'private', description: '테마8 ' + seatLabel(s) });
        else { await payTest(s.id, pet); addIndiaSeat({ seat: s.id, name: pet, at: Date.now(), test: true }); }
        refreshMine(); st.step = 'pick'; draw();
        notify(`✨ ${s.id} 자리 등록이 끝났어요.`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '자리를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = '자리 등록하기'; syncPay(); }
    }
  });
  const onKey = (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); }; // (2026-12-15) destroy() 에서 해제하려고 이름 붙임
  window.addEventListener('keydown', onKey);
  function open() {
    refreshMine(); st.step = 'pick'; st.seat = null;
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); draw(); view('all');
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    if (LP_RE.test(id)) { const [, h, c] = id.split('-'); st.area = 'lp'; st.sh = +h; st.pal = +h > 19 ? 1 : 0; st.face = +c > 25 ? 'R' : 'L'; st.zb = Math.floor(((+c - 1) % 25) / 5) + 1; }
    else if (!hallOpenSeat(st, id)) { st.area = 'old'; st.wall = s.wall; st.bay = s.bay; } st.seat = id; st.view = 'seat'; st.step = mine.has(id) || taken.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); china?.deskView(null); }
  // (2026-12-15 H4) 데스크 해제: 패널 닫기 → keydown 리스너 해제 → 패널 DOM 제거(패널에 붙은 click · input · change · keydown · keyup 도 같이 사라짐) → 엔진 참조 끊기.
  // 공용 데스크 CSS(ensureDeskCss)는 다른 테마도 쓰므로 그대로 둠. 해제 뒤 open/openSeat/close 는 아무것도 안 함.
  let destroyed = false;
  function destroy() { if (destroyed) return; try { close(); } catch (e) { void e; } destroyed = true; window.removeEventListener('keydown', onKey); el.remove(); china = null; }
  return { open: (...a) => (destroyed ? undefined : open(...a)), openSeat: (...a) => (destroyed ? false : openSeat(...a)), close: () => (destroyed ? undefined : close()), destroy, get destroyed() { return destroyed; }, get isOpen() { return !destroyed && isOpen(); } };
}
