// 테마2 별빛 숲(정원) · 등대 '기억의 정원' 7곳 (2026-12-21 추모관 → 2026-12-22 포탈문 없이 등불 묶음). 다른 테마와 같은 memorial-field.js 를 정원 화면(app.js) · 등대에 붙이는 다리.
// 정원 곳곳 등불 묶음(memorial-field-data.js). 자리 번호는 예전 그대로 T2-M구역-ww면-칸-단 (예: T2-M01-05A-04-3).
// app.js 는 이 파일이 주는 hooks 만 부름: ground · blocked · update · pick · camera · where · openDesk.
import { HALL_RE, hallSeatLabel } from './memorial-halls.js?v=20261222mf1';
import { createMemorialField } from './memorial-field.js?v=20261222nomf';
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { readUsaSeats, payTest, liveMode, ensureDeskCss } from './theme4-desk.js?v=20261222usd1';
import { hallPickHtml, hallClick, hallView, hallOpenSeat, hallCard } from './memorial-hall-desk.js?v=20261222usd1';

// 등대(테마2 섬)도 같은 다리를 씀: prefix 'LH' · palette 'lighthouse' · deskId · quickId · 문구만 바꿔 부름 (2026-12-21)
export function mountGardenHalls({ T, scene, canvas, notify = () => {}, jump, langIdx = () => 0, prefix = 'T2', palette = 'garden', place = '별빛 숲', sub = '정원 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요.', extra = " · 정원 벽 칸은 기존 '자리 등록'에서 골라요.", deskId = 't2HallDesk', quickId = 'guideQuickHalls', exitPush = 0 }) {
  const KEY = `petstarway_${prefix.toLowerCase()}_hall_seats_v1`;
  const readMine = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((r) => HALL_RE.test(r?.seat || '')) : []; } catch { return []; } };
  const addMine = (r) => { const a = readMine().filter((x) => x.seat !== r.seat); a.push(r); try { localStorage.setItem(KEY, JSON.stringify(a.slice(-200))); } catch {} };
  let MH = null;
  if (!MEMORIAL_HALLS[prefix]?.length) return null; // (2026-12-22 밤) 기억의 정원을 지움: 데스크 · 바로 가기 단추도 안 만듦
  try { MH = createMemorialField({ T, scene, prefix, halls: MEMORIAL_HALLS[prefix], palette, notify, langIdx }); } catch (e) { console.warn(`[${prefix}] halls`, e); return null; }
  const halls = MEMORIAL_HALLS[prefix];
  const P = deskId; // 패널 안 입력칸 id 앞머리 (두 데스크가 함께 있어도 겹치지 않게)
  // ---- 안내데스크 카메라 (추모관 위에서 · 고른 벽 앞) ----
  let ov = null, ovT = 1, inset = null, ovPick = null, fogSave = null, offOn = false;
  const from = { p: new T.Vector3(), l: new T.Vector3() }, cur = { p: new T.Vector3(), l: new T.Vector3() };
  function fog(on) { // 정원 안개(FogExp2)가 짙어서 실내 · 위에서 볼 때만 옅게
    const f = scene.fog; if (!f || !('density' in f)) return;
    if (on && fogSave === null) { fogSave = f.density; f.density = Math.min(f.density, 0.004); }
    else if (!on && fogSave !== null) { f.density = fogSave; fogSave = null; }
  }
  function deskView(v, opt = {}) {
    if (opt.inset) inset = opt.inset; if (opt.onPick) ovPick = opt.onPick;
    if (!v) { MH.setFocus(0); ov = null; return true; }
    let to = null;
    if (v.mode === 'mhall') to = MH.hallView(v.k); else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH.viewFor(v.id);
    if (!to) return false;
    if (ov) { from.p.copy(cur.p); from.l.copy(cur.l); } else { from.p.set(to.p[0], to.p[1] + 30, to.p[2]); from.l.set(...to.l); }
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov }; ovT = 0;
    return true;
  }
  function camera(rc, dt) {
    fog(!!ov || !!MH.inHall);
    if (!ov) { if (offOn) { rc.clearViewOffset(); rc.updateProjectionMatrix(); offOn = false; } return false; }
    ovT = Math.min(1, ovT + dt * 1.5); const k = 1 - (1 - ovT) ** 3;
    cur.p.lerpVectors(from.p, ov.p, k); cur.l.lerpVectors(from.l, ov.l, k);
    rc.position.copy(cur.p); rc.lookAt(cur.l); rc.fov = ov.fov;
    const r = inset?.(), w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (r?.r) rc.setViewOffset(w + r.r, h, r.r, 0, w, h); else if (r?.b) rc.setViewOffset(w, h + r.b, 0, r.b, w, h); else if (offOn) rc.clearViewOffset();
    offOn = !!(r?.r || r?.b);
    rc.updateProjectionMatrix(); rc.updateMatrixWorld();
    return true;
  }
  const seatList = () => MH.seatList();
  function goSeat(id) { const s = MH.stand(id); if (!s) return false; deskView(null); jump(s); return true; }
  const api = { deskView, seatList, goSeat, paintSeats: (t, m) => MH.paint(t, m) };
  // ---- 안내데스크 패널 (테마3~8 데스크와 같은 모양 · 같은 결제 길) ----
  ensureDeskCss();
  const el = document.createElement('aside'); el.id = deskId; el.className = 'psw-desk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '기억의 정원 안내데스크');
  document.body.append(el);
  for (const ev of ['keydown', 'keyup']) el.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  const st = { seat: null, view: 'all', step: 'pick', busy: false, live: false, area: 'hall', mk: 1, hw: 1, hf: 'A' };
  let mine = new Set(), taken = new Set();
  const isOpen = () => el.classList.contains('on');
  const insetFn = () => { if (!isOpen()) return null; const r = el.getBoundingClientRect(); return innerWidth <= 760 ? { b: Math.round(r.height) } : { r: Math.round(r.width + 12) }; };
  const view = (v) => { st.view = v; if (v === 'seat' && st.seat) deskView({ mode: 'seat', id: st.seat }, { inset: insetFn }); else hallView(api, st, prefix, v, { inset: insetFn }); };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const label = (id) => hallSeatLabel(halls, id);
  function refreshMine() {
    mine = new Set([...readUsaSeats(), ...readMine()].map((r) => r.seat));
    window.petstarwaySeats?.taken?.().then((s) => { taken = s; if (isOpen()) draw(); }).catch(() => {});
    const a = window.petstarwaySeats;
    if (a?.signedIn?.() && a.mine) a.mine().then((rows) => { for (const m of rows || []) { const id = m?.seatId || m?.id || ''; if (HALL_RE.test(id)) mine.add(id); } if (isOpen()) draw(); }).catch(() => {});
  }
  function draw() {
    const cur = st.seat ? { id: st.seat } : null;
    MH.paint(taken, mine);
    const head = `<div class="t4d-head"><div><p class="t4d-k">${place} · 안내데스크</p><h2>🏮 기억의 정원 7곳</h2><p class="t4d-sub">${sub} 모두 ${seatList().length.toLocaleString()}칸${extra}</p></div><button type="button" class="t4d-x" data-a="close" aria-label="닫기">✕</button></div>`;
    let body = '';
    if (st.step === 'pay' && cur && !st.busy && taken.has(cur.id) && !mine.has(cur.id)) { st.step = 'pick'; notify('이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요.'); }
    if (st.step === 'pay' && cur) {
      const pet = (() => { try { return localStorage.getItem('petstarway_t4_petname') || ''; } catch { return ''; } })();
      body = `<div class="t4d-sec"><p class="t4d-l">자리 등록 · 결제</p><div class="t4d-card"><p>${esc(label(cur.id))}<br><code>${cur.id}</code></p>
        <div class="t4d-sum"><span>추모 자리 1개월 이용권</span><b>USD 2.90</b></div>
        <label class="t4d-l" for="${P}Pet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="${P}Pet" class="t4d-in" maxlength="20" placeholder="예: 콩이" value="${esc(pet)}">
        <label class="t4d-chk"><input type="checkbox" id="${P}Agree"> USD 2.90 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요.</label>
        <button type="button" class="t4d-go" data-a="pay" disabled>USD 2.90 결제하기</button>
        <div class="t4d-msg" id="${P}Msg"></div>
        <p class="t4d-note">결제하기를 누르면 토스페이먼츠 결제창이 열려요.${st.live ? '' : ' 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'}</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-a="back">← 자리 다시 고르기</button></div>`;
    } else body = hallPickHtml(st, prefix, halls, mine, taken) + hallCard(cur, cur ? label(cur.id) : '', mine, taken);
    el.innerHTML = head + `<div class="t4d-body">${body}</div>`;
    syncPay();
  }
  function syncPay() { const go = el.querySelector('[data-a="pay"]'); if (go) go.disabled = st.busy || !(el.querySelector(`#${P}Pet`)?.value.trim() && el.querySelector(`#${P}Agree`)?.checked); }
  el.addEventListener('input', syncPay); el.addEventListener('change', syncPay);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === 'close') return close();
    if (a === 'view') { view(v); return draw(); }
    if (hallClick(st, a, v, view, draw)) return;
    if (a === 'seat') { st.seat = v; view('seat'); return draw(); }
    if (a === 'look' && st.seat) { view('seat'); return; }
    if (a === 'go' && st.seat) { const id = st.seat; close(); if (goSeat(id)) notify('🏮 고른 등불 앞으로 순간이동했어요. 금빛 고리가 그 자리예요.'); return; }
    if (a === 'reg' && st.seat && !taken.has(st.seat)) { st.step = 'pay'; return draw(); }
    if (a === 'back') { st.step = 'pick'; return draw(); }
    if (a === 'pay' && st.seat && !st.busy && !taken.has(st.seat)) {
      const msg = el.querySelector(`#${P}Msg`), say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const pet = el.querySelector(`#${P}Pet`).value.trim(), id = st.seat;
      try { localStorage.setItem('petstarway_t4_petname', pet); } catch {}
      st.busy = true; syncPay(); b.textContent = '결제창 여는 중…'; msg.classList.remove('on');
      try {
        if (st.live) await window.petstarwaySeats.pay({ id, name: pet, scope: 'private', description: place + ' ' + label(id) });
        else { await payTest(id, pet); addMine({ seat: id, name: pet, at: Date.now(), test: true }); }
        refreshMine(); st.step = 'pick'; draw();
        notify(`💳 ${id} 자리 등록이 끝났어요.${st.live ? '' : ' (테스트 결제 · 실제 청구 없음)'}`);
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { st.busy = false; const go = el.querySelector('[data-a="pay"]'); if (go) go.textContent = 'USD 2.90 결제하기'; syncPay(); }
    }
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen() && !st.busy) close(); });
  function openDesk(k) {
    refreshMine(); st.step = 'pick'; st.seat = null; if (k) st.mk = k;
    void liveMode().then((v) => { st.live = v; });
    el.classList.add('on'); draw(); view('all');
  }
  function openSeat(id) {
    if (!MH.has(id)) return false; if (st.busy) return true;
    refreshMine(); void liveMode().then((v) => { st.live = v; });
    hallOpenSeat(st, id); st.seat = id; st.view = 'seat'; st.step = mine.has(id) || taken.has(id) ? 'pick' : 'pay';
    el.classList.add('on'); draw(); return true;
  }
  function close() { if (!isOpen()) return; el.classList.remove('on'); deskView(null); }
  // 안내데스크 대화창(정원 안내)에 '기억의 정원 7곳' 버튼 추가
  const quick = document.querySelector('#guideDialog .sl-guide-quick, .sl-guide-quick');
  if (quick && !document.getElementById(quickId)) {
    const b = document.createElement('button'); b.type = 'button'; b.id = quickId; b.textContent = `🏮 기억의 정원 7곳 (${seatList().length.toLocaleString()}칸)`;
    b.addEventListener('click', () => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); openDesk(); });
    quick.append(b);
  }
  return {
    MH, openDesk, openSeat, close, goSeat, seatList,
    get inHall() { return MH.inHall; }, get deskOpen() { return isOpen(); },
    ground() { return MH.inHall ? MH.floorY : null; },
    blocked(x, z, r) { if (MH.inHall) return MH.blocked(x, z); return MH.outBlocked(x, z, r); },
    // 정원 카메라는 아바타 3.7m 뒤라 입구 빛막에 걸림 → 들어갈 때는 2.6m 더 안쪽에 세움\r
    update(px, pz, dt, t) { const tp = MH.update(px, pz, dt, t); if (tp) { if (isOpen()) close(); jump(MH.inHall ? { ...tp, z: tp.z - 2.6 } : exitPush ? { ...tp, x: tp.x - Math.sin(tp.yaw) * exitPush, z: tp.z - Math.cos(tp.yaw) * exitPush } : tp); } }, // exitPush: 나올 때 문 앞 더 멀리 (카메라가 빛막 안에 걸리지 않게)
    // 화면 클릭: 바깥 금빛 대문 → 들어가기 · 칸 → 등록 화면 · 제단 → 촛불 (처리했으면 true)
    pick(raycaster) {
      const fh = MH.pick(raycaster); if (!fh || !(MH.inHall || fh.d < 30)) return false;
      if (fh.portal) { const tp = MH.enter(fh.portal); jump(tp && { ...tp, z: tp.z - 2.6 }); return true; }
      if (fh.altar) return true;
      MH.mark(fh.seat); if (openSeat(fh.seat.id)) return true;
      notify(`🏮 ${MH.label(fh.seat.id)} (${fh.seat.id}) · 빈 자리`); return true;
    },
    camera,
    where() { const h = halls.find((q) => q.k === MH.inHall); return h ? `${h.ko} 기억의 정원` : ''; },
  };
}
