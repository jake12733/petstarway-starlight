// 테마4 백악관 안내데스크 (2026-12-10)
// 테마1 안내데스크처럼: 데스크를 누르면 카메라가 맵 전체를 보여 주고, 오른쪽(모바일은 아래) 패널에서
// 펜타곤 봉안당 관 → 벽 → 구역 → 칸 순서로 자리를 고름. 자리를 누르면 카메라가 그 칸 앞으로 날아감.
// 결제 (자리 등록 = 2,900원 1개월 단건 이용권, 자동결제 없음)
//  - 본섭(cognito): window.petstarwaySeats.pay → 서버 주문 + 서버가 내려주는 토스 상점 키로 결제창.
//    (서버 /api/seat-payments 가 PT- 자리 번호를 받아 주면 그대로 결제창이 뜸)
//  - GitHub 프리뷰: preview-pay-config.json 의 토스 테스트 클라이언트 키(test_ck_)로 카드 결제창. 실제 청구 없음.
const AMOUNT = 2900, ORDER_NAME = '추모 자리 1개월 이용권';
const REG_KEY = 'petstarway_t4_seats_v1', PEND_KEY = 'petstarway.t4.testpay';
// 테마4 펜타곤 봉안당(PT-관-열-단) · 테마3 별빛전(T3-H층벽구역-단-번) · 테마5 별빛 망루 봉안당(CN-벽-열-단) · 테마6 천수각 별빛 봉안당(JP-벽-열-단) · 테마7 유리 온실 별빛 봉안당(SG-벽-열-단, 2026-12-13) · 테마8 타지마할 별빛 봉안당(IN-벽-열-단, 2026-12-14 대표 승인)
export const SEAT_RE = /^(PT-[1-4]-\d{2}-[1-5]|T3-H[1-3](?:N|W|E|IN|IS)[12]-\d-\d{1,2}|CN-[WNESI]-\d{2}-[1-5]|JP-[WNESI]-\d{2}-[1-5]|SG-[WNESI]-\d{2}-[1-5]|IN-[WNESI]-\d{2}-[1-5]|(?:T2|LH|T3|PT|CN|JP|SG|IN)-M0[1-7]-(?:0[1-9]|1[0-2])[AB]-(?:0[1-9]|10)-[1-6])$/; // 2026-12-21 별빛 추모관
import { hallAreaRow, hallPickHtml, hallClick, hallView, hallOpenSeat, hallCard, HALL_RE, hallSeatLabel } from './memorial-hall-desk.js?v=20261222mf2'; // (2026-12-22) 기억의 정원 · 별빛 등불(지도 곳곳 등불 묶음 · 구역 → 묶음 → 등불)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222mf2';

export function readUsaSeats() {
  try { const a = JSON.parse(localStorage.getItem(REG_KEY) || '[]'); return Array.isArray(a) ? a.filter((r) => SEAT_RE.test(r?.seat || '')) : []; } catch { return []; }
}
function addSeat(r) {
  const a = readUsaSeats().filter((x) => x.seat !== r.seat); a.push(r);
  try { localStorage.setItem(REG_KEY, JSON.stringify(a.slice(-200))); } catch {}
}
const seatLabel = (s) => (HALL_RE.test(s.id) ? hallSeatLabel(MEMORIAL_HALLS.PT, s.id) : `펜타곤 봉안당 ${s.hall}관 · ${s.wall === 'L' ? '왼쪽' : '오른쪽'} 벽 · ${s.col}열 ${s.row}단`);
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
function customerKey() {
  const k = 'petstarway.t4.customerKey'; let v = '';
  try { v = localStorage.getItem(k) || ''; } catch {}
  if (!/^[A-Za-z0-9\-_=.@]{22,}$/.test(v)) { v = 'psw-' + crypto.randomUUID(); try { localStorage.setItem(k, v); } catch {} }
  return v;
}
let sdkP = null;
function sdk() {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  return sdkP ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard';
    s.onload = () => (window.TossPayments ? ok(window.TossPayments) : no(Error('결제 모듈을 불러오지 못했어요.')));
    s.onerror = () => { sdkP = null; no(Error('결제 모듈을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')); };
    document.head.append(s);
  });
}
export async function liveMode() {
  if (!window.petstarwaySeats) return false;
  try { return (await import('./account-auth.js')).deployment?.mode === 'cognito'; } catch { return false; }
}
const cleanUrl = () => { const u = new URL(location.href); for (const k of ['t4pay', 'paymentKey', 'orderId', 'amount', 'paymentType', 'code', 'message']) u.searchParams.delete(k); return u; };

// 프리뷰: 토스 테스트 키로 카드 결제창 (PC = 결제창 결과를 바로 받음, 모바일 = 결제 후 이 페이지로 돌아옴)
export async function payTest(seat, pet) {
  const cfg = await fetch('preview-pay-config.json?r=' + Date.now()).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const ck = /^test_ck_[A-Za-z0-9]+$/.test(cfg?.clientKey || '') ? cfg.clientKey : null;
  if (!ck) throw Error('결제 키가 아직 설정되지 않았어요. (preview-pay-config.json 의 토스 클라이언트 키)');
  const Toss = await sdk();
  const orderId = 'psw_t4_' + Date.now().toString(36) + '_' + rand(8), mobile = isMobile();
  try { sessionStorage.setItem(PEND_KEY, JSON.stringify({ orderId, seat, name: pet, at: Date.now() })); } catch {}
  // 패널 · 다른 화면 요소보다 토스 결제창이 위에 오도록
  if (!document.getElementById('t4TossTop')) { const st = document.createElement('style'); st.id = 't4TossTop'; st.textContent = 'body > [id^="__tosspayments"]{z-index:2147483000!important;visibility:visible!important}'; document.head.append(st); }
  let res;
  try {
    const req = { method: 'CARD', amount: { currency: 'KRW', value: AMOUNT }, orderId, orderName: ORDER_NAME };
    if (mobile) { const ok = cleanUrl(), no = cleanUrl(); ok.searchParams.set('t4pay', 'success'); no.searchParams.set('t4pay', 'fail'); Object.assign(req, { windowTarget: 'self', successUrl: ok.href, failUrl: no.href }); }
    res = await Toss(ck).payment({ customerKey: customerKey() }).requestPayment(req);
  } catch (e) {
    try { sessionStorage.removeItem(PEND_KEY); } catch {}
    const code = e?.code || '';
    throw Object.assign(Error(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요.' : (e?.message || '결제를 완료하지 못했어요.')), { code });
  }
  if (mobile) return new Promise(() => {});
  try { sessionStorage.removeItem(PEND_KEY); } catch {}
  if (Number(res?.amount?.value ?? res?.amount) !== AMOUNT) throw Error('결제 금액이 맞지 않아 등록하지 않았어요.');
  addSeat({ seat, name: pet, at: Date.now(), orderId, test: true });
  return true;
}

// 모바일 결제창에서 돌아왔을 때 (?t4pay=success|fail)
export function finishUsaPay(notify = () => {}) {
  const q = new URLSearchParams(location.search), r = q.get('t4pay'); if (!r) return;
  let p = null; try { p = JSON.parse(sessionStorage.getItem(PEND_KEY)); } catch {}
  const ok = r === 'success' && Number(q.get('amount')) === AMOUNT && SEAT_RE.test(p?.seat || '') && (!q.get('orderId') || q.get('orderId') === p.orderId);
  if (ok) addSeat({ seat: p.seat, name: p.name || '', at: Date.now(), orderId: p.orderId, test: true });
  try { sessionStorage.removeItem(PEND_KEY); } catch {}
  const msg = /^[A-Z0-9_]{2,40}$/.test(q.get('code') || '') ? q.get('code') : ''; // 주소의 message 글은 보이지 않음(가짜 안내 막기, 가디언 권고)
  history.replaceState(null, '', cleanUrl().toString());
  setTimeout(() => notify(ok ? `💳 ${p.seat} 자리 등록이 끝났어요. (테스트 결제 · 실제 청구 없음)` : r === 'success' ? '💳 결제 정보를 확인하지 못해 자리를 등록하지 않았어요.' : '💳 결제가 완료되지 않았어요' + (msg ? ' · ' + msg : '') + '.'), 2500);
  return ok ? p.seat : null;
}

const CSS = `
.psw-desk{position:fixed;top:12px;right:12px;bottom:12px;width:min(392px,calc(100vw - 24px));z-index:2400;display:none;flex-direction:column;border-radius:20px;background:linear-gradient(180deg,rgba(24,29,56,.97),rgba(15,18,38,.97));border:1px solid rgba(232,196,140,.5);box-shadow:0 24px 70px rgba(4,6,20,.55);color:#f7efe3;font-family:"Pretendard",system-ui,sans-serif;overflow:hidden}
.psw-desk.on{display:flex;animation:t4dIn .25s ease}
@keyframes t4dIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:none}}
.psw-desk .t4d-head{display:flex;gap:10px;align-items:flex-start;padding:16px 16px 10px;border-bottom:1px solid rgba(255,255,255,.08)}
.psw-desk .t4d-k{margin:0;font-size:10.5px;letter-spacing:.22em;font-weight:700;color:#e2bd84}
.psw-desk h2{margin:3px 0 2px;font-size:19px;font-weight:800;color:#fff6ea}
.psw-desk .t4d-sub{margin:0;font-size:12.5px;color:#c9c3d6;line-height:1.45}
.psw-desk .t4d-x{margin-left:auto;flex:none;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-size:14px;cursor:pointer}
.psw-desk .t4d-body{flex:1;overflow:auto;padding:12px 16px 16px}
.psw-desk .t4d-sec{margin:0 0 14px}
.psw-desk .t4d-l{margin:0 0 7px;font-size:12.5px;font-weight:700;color:#f3d9a4}
.psw-desk .t4d-l span{font-weight:500;color:#aaa4bd;font-size:11.5px}
.psw-desk .t4d-row{display:flex;gap:6px;flex-wrap:wrap}
.psw-desk button.t4d-b{flex:1;min-width:0;padding:8px 6px;border-radius:10px;border:1px solid rgba(232,196,140,.35);background:rgba(255,255,255,.05);color:#f7efe3;font:600 12.5px/1.3 inherit;cursor:pointer}
.psw-desk button.t4d-b small{display:block;font-weight:500;font-size:10.5px;color:#b7b0c8;margin-top:2px}
.psw-desk button.t4d-b.on{background:#f3d9a4;color:#22264a;border-color:#fff3cf}
.psw-desk button.t4d-b.on small{color:#4a4560}
.psw-desk .t4d-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.psw-desk .t4d-grid button{padding:7px 2px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#efe8db;font:600 11px/1.25 inherit;cursor:pointer}
.psw-desk .t4d-grid button b{display:block;font-size:13px}
.psw-desk .t4d-grid button.mine{background:rgba(120,200,160,.25);border-color:#8fe0b4}
.psw-desk .t4d-grid button.taken{opacity:.45;cursor:not-allowed}
.psw-desk .t4d-grid button.sel{background:#ffd98a;color:#22264a;border-color:#fff}
.psw-desk .t4d-card{border-radius:14px;padding:12px;background:rgba(243,217,164,.1);border:1px solid rgba(243,217,164,.4)}
.psw-desk .t4d-card p{margin:0 0 8px;font-size:13px;line-height:1.45}
.psw-desk .t4d-card code{font-size:11.5px;color:#e2bd84}
.psw-desk .t4d-go{width:100%;margin-top:8px;padding:12px;border-radius:12px;border:0;background:#3182f6;color:#fff;font:700 14.5px/1.2 inherit;cursor:pointer}
.psw-desk .t4d-go:disabled{background:#5a6585;cursor:not-allowed}
.psw-desk .t4d-in{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(232,196,140,.45);background:rgba(255,255,255,.08);color:#fff;font:600 14px inherit}
.psw-desk .t4d-chk{display:flex;gap:8px;align-items:flex-start;margin:10px 0 2px;font-size:12px;color:#d9d3e4;line-height:1.45}
.psw-desk .t4d-sum{display:flex;justify-content:space-between;font-size:13px;margin:0 0 6px;color:#d9d3e4}
.psw-desk .t4d-sum b{color:#fff;font-size:16px}
.psw-desk .t4d-msg{display:none;margin-top:8px;padding:9px 11px;border-radius:10px;background:rgba(255,160,90,.15);color:#ffd2b0;font-size:12.5px;line-height:1.45}
.psw-desk .t4d-msg.on{display:block}
.psw-desk .t4d-note{margin:10px 0 0;font-size:11.5px;color:#9f99b3;line-height:1.5}
.psw-desk .t4d-foot{padding:10px 16px 14px;border-top:1px solid rgba(255,255,255,.08);display:flex;gap:6px}
@media (max-width:760px){.psw-desk{top:auto;left:0;right:0;bottom:0;width:auto;max-height:58vh;border-radius:18px 18px 0 0}.psw-desk.on{animation:none}.psw-desk .t4d-head{padding:12px 14px 8px}.psw-desk h2{font-size:17px}.psw-desk .t4d-sub{display:none}}
`;

export function ensureDeskCss() { if (!document.getElementById('t4DeskCss')) { const st = document.createElement('style'); st.id = 't4DeskCss'; st.textContent = CSS; document.head.append(st); } }
export function createUsaDesk({ usa, notify = () => {}, openLegacyGuide = null }) {
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = 't4Desk'; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '백악관 안내데스크');
  document.body.append(el);
  // 패널 안에서 글자를 쳐도 캐릭터가 움직이지 않게
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { hall: '1', wall: 'L', bay: 1, seat: null, view: 'all', step: 'pick', busy: false, live: false, area: 'old', mk: 1, hw: 1, hf: 'A' };
  let mine = new Set(), taken = new Set(); // taken: 다른 분이 이미 산 자리 (서버 /api/occupancy, 2026-12-15 p3)
  const seats = () => usa.seatList?.() || [];
  const inset = () => { if (!el.classList.contains('on')) return null; const r = el.getBoundingClientRect(); return innerWidth <= 760 ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  const onPick = (key) => { if (/^hall[1-4]$/.test(key)) { st.hall = key.slice(4); st.seat = null; view('all'); draw(); } else if (key === 'shop') notify('🧸 추억 공방은 백악관 실내 동쪽에 있어요. 장난감 만들기는 공방 직원을 눌러 주세요.'); };
  const view = (v) => { st.view = v; if (v === 'seat' && st.seat) usa.deskView({ mode: 'seat', id: st.seat }, { onPick, inset }); else if (st.area === 'hall') hallView(usa, st, 'PT', v, { onPick, inset }); else usa.deskView({ mode: v === 'seat' ? 'hall' : v, hall: st.hall }, { onPick, inset }); };
  function refreshMine() {
    mine = new Set(readUsaSeats().map((r) => r.seat));
    window.petstarwaySeats?.taken?.().then((s) => { taken = s; if (isOpen()) draw(); }).catch(() => {});
    const api = window.petstarwaySeats;
    if (api?.signedIn?.() && api.mine) api.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (SEAT_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }
  const isOpen = () => el.classList.contains('on');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function draw() {
    const all = seats(), cur = all.find((s) => s.id === st.seat);
    const head = `<div class="t4d-head"><div><p class="t4d-k">백악관 별빛 기념관 · 안내데스크</p><h2>💁 백악관 안내데스크</h2><p class="t4d-sub">펜타곤 봉안당 또는 지도 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요. 모두 ${seats().length.toLocaleString()}칸</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur && !st.busy && taken.has(cur.id) && !mine.has(cur.id)) { st.step = 'pick'; notify('이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요.'); } // 결제 화면을 연 뒤 판매됨으로 확인되면 되돌림 (bh20261215-0232)
    if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(seatLabel(cur))}<br><code>${cur.id}</code></p>
        <div class="t4d-sum"><span>추모 자리 1개월 이용권</span><b>2,900원</b></div>
        <label class="t4d-l" for="t4dPet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="t4dPet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(pet)}">
        <label class="t4d-chk"><input type="checkbox" id="t4dAgree"> 2,900원 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요.</label>
        <button type="button" class="t4d-go" data-a="pay" disabled>2,900원 결제하기</button>
        <div class="t4d-msg" id="t4dMsg"></div>
        <p class="t4d-note">결제하기를 누르면 토스페이먼츠 결제창이 열려요.${st.live ? '' : ' 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'}</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else if (st.area === 'hall') {
      usa.paintSeats?.(taken, mine);
      body = hallAreaRow(st, '펜타곤 봉안당', all.filter((s) => s.wall !== 'M').length, MEMORIAL_HALLS.PT, 'PT') + hallPickHtml(st, 'PT', MEMORIAL_HALLS.PT, mine, taken) + hallCard(cur, cur ? seatLabel(cur) : '', mine, taken);
    } else {
      const hallBtn = (n) => { const free = all.filter((s) => s.hall === n && !mine.has(s.id) && !taken.has(s.id)).length; return `<button type="button" class="t4d-b${st.hall === n ? ' on' : ''}" data-a="hall" data-v="${n}">${n}관<small>빈자리 ${free}</small></button>`; };
      const grid = [];
      for (let r = 5; r >= 1; r--) for (let c = 1; c <= 5; c++) {
        const s = all.find((q) => q.hall === st.hall && q.wall === st.wall && q.bay === st.bay && q.row === r && q.c === c); if (!s) continue;
        const m = mine.has(s.id), tk = !m && taken.has(s.id), cls = [m ? 'mine' : tk ? 'taken' : '', st.seat === s.id ? 'sel' : ''].join(' ').trim();
        grid.push(`<button type="button" class="${cls}" data-a="seat" data-v="${s.id}" title="${s.id}${m ? ' · 내 자리' : tk ? ' · 판매됨' : ' · 빈자리'}"><b>${m ? '★' : tk ? '●' : '○'}</b>${s.col}열 ${r}단</button>`);
      }
      body = hallAreaRow(st, '펜타곤 봉안당', all.filter((s) => s.wall !== 'M').length, MEMORIAL_HALLS.PT, 'PT') + `<div class="t4d-sec"><div class="t4d-row"><button type="button" class="t4d-b${st.view === 'all' ? ' on' : ''}" data-a="view" data-v="all">🗺️ 봉안당 전체 보기</button><button type="button" class="t4d-b${st.view === 'hall' ? ' on' : ''}" data-a="view" data-v="hall">🏛️ ${st.hall}관 안 보기</button></div></div>
        <div class="t4d-sec"><p class="t4d-l">① 봉안당 관 <span>관마다 250석 · 지도 이름표를 눌러도 돼요</span></p><div class="t4d-row">${['1', '2', '3', '4'].map(hallBtn).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">② 벽 · 구역 <span>관 입구에서 안쪽을 볼 때 기준</span></p><div class="t4d-row" style="margin-bottom:6px"><button type="button" class="t4d-b${st.wall === 'L' ? ' on' : ''}" data-a="wall" data-v="L">왼쪽 벽<small>1~25열</small></button><button type="button" class="t4d-b${st.wall === 'R' ? ' on' : ''}" data-a="wall" data-v="R">오른쪽 벽<small>26~50열</small></button></div>
        <div class="t4d-row">${[1, 2, 3, 4, 5].map((b) => `<button type="button" class="t4d-b${st.bay === b ? ' on' : ''}" data-a="bay" data-v="${b}">구역 ${b}</button>`).join('')}</div></div>
        <div class="t4d-sec"><p class="t4d-l">③ 칸 선택 <span>○ 빈자리 · ★ 내 자리 · 위가 5단</span></p><div class="t4d-grid">${grid.join('') || '<p class="t4d-note">봉안당을 준비하고 있어요…</p>'}</div></div>
        ${cur ? `<div class="t4d-card"><p>선택한 자리<br><b>${esc(seatLabel(cur))}</b><br><code>${cur.id}</code>${mine.has(cur.id) ? ' · ★ 내가 등록한 자리' : taken.has(cur.id) ? ' · 다른 분이 등록한 자리' : ' · 빈자리'}</p>
          <div class="t4d-row"><button type="button" class="t4d-b" data-a="look">👀 자리 보기</button><button type="button" class="t4d-b" data-a="go">🚶 자리로 가기</button></div>
          ${mine.has(cur.id) || taken.has(cur.id) ? '' : '<button type="button" class="t4d-go" data-a="reg">📝 이 자리 등록하기 · 2,900원</button>'}</div>` : '<p class="t4d-note">칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요.</p>'}`;
    }
    const foot = openLegacyGuide ? '<div class="t4d-foot"><button type="button" class="t4d-b" data-a="legacy">📋 내 자리 보기 · 로그인 · 기존 안내</button></div>' : '';
    el.innerHTML = head + `<div class="t4d-body">${body}</div>` + foot;
    syncPay();
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(el.querySelector('#t4dPet')?.value.trim() && el.querySelector('#t4dAgree')?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'legacy') { close(); openLegacyGuide?.(); return; }
    if (a === 'view') { view(v); return draw(); }
    if (hallClick(st, a, v, view, draw)) return; // 별빛 추모관 고르기
    if (a === 'hall') { st.hall = v; st.seat = null; view(st.view === 'all' ? 'all' : 'hall'); return draw(); }
    if (a === 'wall') { st.wall = v; st.seat = null; return draw(); }
    if (a === 'bay') { st.bay = Number(v); st.seat = null; return draw(); }
    if (a === 'seat') { st.seat = v; view('seat'); return draw(); }
    if (a === 'look' && st.seat) { view('seat'); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (usa.goSeat(id)) notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'); return; }
    if (a === 'reg' && st.seat && !taken.has(st.seat)) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'pay' && st.seat && !st.busy && !taken.has(st.seat)) {
      const msg = el.querySelector('#t4dMsg'), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector('#t4dPet').value.trim(), s = seats().find((q) => q.id === st.seat);
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '결제창 여는 중…'; msg.classList.remove('on');
      try {
        if (st.live) await window.petstarwaySeats.pay({ id: s.id, name: pet, scope: 'private', description: '4층 ' + seatLabel(s) });
        else await payTest(s.id, pet);
        refreshMine(); st.step = 'pick'; draw();
        notify(`💳 ${s.id} 자리 등록이 끝났어요.${st.live ? '' : ' (테스트 결제 · 실제 청구 없음)'}`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = '2,900원 결제하기'; syncPay(); }
    }
  });
  const onKey = (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); };
  window.addEventListener('keydown', onKey);
  function open() {
    refreshMine(); st.step = 'pick';
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); draw(); view('all');
  }
  // 봉안당 칸을 직접 눌렀을 때: 카메라는 그대로 두고 그 칸의 등록 · 결제 화면(내 자리면 자리 카드)을 바로 엶
  function openSeat(id) {
    const s = seats().find((q) => q.id === id); if (!s) return false;
    if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    if (!hallOpenSeat(st, id)) { st.area = 'old'; st.hall = s.hall; st.wall = s.wall; st.bay = s.bay; } st.seat = id; st.view = 'seat'; st.step = mine.has(id) || taken.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); usa.deskView(null); }
  return { open, openSeat, close, get isOpen() { return isOpen(); } };
}
