// 해외 결제창(엑심베이). 2026-12-23 대표 지시: 국내 토스는 그대로 두고 해외는 엑심베이, 자리 등록 · 장난감 제작 각각 USD 2.90.
// 미리보기(GitHub · 내 컴퓨터)는 엑심베이 시험 서버 + 공개 시험 키(실제 청구 없음). 본섭(petstarway.com)은 운영 서버 경로가 열리기 전까지 막아 둠.
// 쓰는 법(그대로): const r = await openIntlCheckout({ orderId, orderName, product? }) → { status:'DONE', orderId, amount:{currency:'USD',value:2.9}, method, paymentKey } / 취소면 code 'USER_CANCEL' 오류
// 흐름: 국가 고르기 → 그 나라 간편결제 먼저, 카드 맨 끝 → 엑심베이 창(팝업) → 돌아온 결과(eximbay/sw.js 가 받음)를 엑심베이 위변조 검증 API 로 확인.
import { PRICES, TEST_ACCOUNT, COUNTRIES, checkConfig, envForHost, methodsFor, guessCountry, readyBody, returnCheck, eximbayApi } from './eximbay-core.js?v=20261223exb1';
export const INTL_PRICE = { currency: 'USD', value: 2.9 };
const LEDGER = 'petstarway.eximbay.orders.v1', RESULTS = 'petstarway.eximbay.results.v1', WIN = 'pswEximbayPay';
const got = {}; // 팝업이 postMessage 로 준 결과
const resultOf = (orderId) => { if (got[orderId]) return got[orderId]; try { return JSON.parse(localStorage.getItem(RESULTS) || '{}')[orderId]?.data || null; } catch { return null; } };
// 결과를 받는 서비스 워커(eximbay/ 폴더 범위만)
const swReady = () => navigator.serviceWorker?.register(new URL('../eximbay/sw.js', import.meta.url), { scope: new URL('../eximbay/', import.meta.url).pathname }).catch(() => null);
const money = (p) => `${p.currency} ${p.amount}`;
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const productOf = (orderId = '', orderName = '') => /toy/i.test(orderId + ' ' + orderName) ? 'toy' : 'seat';
// 엑심베이는 https 돌아오는 주소만 받음 → 내 컴퓨터(http)에서 시험할 땐 GitHub 미리보기의 돌아오는 페이지를 씀
const RETURN_URL = () => location.protocol === 'https:' ? new URL('../eximbay/return.html', import.meta.url).href : 'https://jake12733.github.io/petstarway-starlight/theme2-gardens-v012/eximbay/return.html';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function testApi() {
  if (envForHost(location.hostname) !== 'test') throw Object.assign(Error('해외 결제는 아직 준비 중이에요.'), { code: 'INTL_NOT_LIVE' }); // 본섭에서 시험 키를 쓰지 않음
  return eximbayApi(checkConfig({ env: 'test', ...TEST_ACCOUNT }));
}
// 이 브라우저에서 만든 주문 장부: 결제는 됐는데 화면이 놓친 주문을 다음에 다시 청구하지 않고 이어 쓰기 위함
const ledger = { all() { try { return JSON.parse(localStorage.getItem(LEDGER)) || []; } catch { return []; } }, save(a) { try { localStorage.setItem(LEDGER, JSON.stringify(a.slice(-30))); } catch {} } };
const ledgerSet = (orderId, patch) => ledger.save(ledger.all().map((o) => o.orderId === orderId ? { ...o, ...patch } : o));

// 부분환불 · 전체환불(시험 환경). amount 를 비우면 남은 금액 전부.
export async function refundIntlPayment({ orderId, amount, reason, refundId }) {
  const o = ledger.all().find((x) => x.orderId === orderId && x.tx);
  if (!o) throw Error('이 브라우저에서 결제한 주문이 아니에요.');
  const p = PRICES[o.product];
  const r = await testApi().refund({ orderId, product: o.product, amount, reason, refundId, payment: { transaction_id: o.tx, currency: p.currency, amount: p.amount, balance: o.balance ?? p.amount } });
  ledgerSet(orderId, { balance: r.balance });
  return r;
}

const CSS = `.psw-ex{box-sizing:border-box;width:min(760px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;margin:auto;padding:0;border:0;border-radius:14px;background:#fff;color:#1a1f36;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 30px 80px rgba(10,20,40,.45);visibility:visible!important;z-index:2147483000}
.psw-ex::backdrop{background:rgba(15,23,42,.62)}.psw-ex *{box-sizing:border-box}.psw-ex .g{display:grid;grid-template-columns:1fr 1.2fr;min-height:420px}
.psw-ex .l{padding:30px;background:#f6f8fb;border-right:1px solid #e6ebf1;display:flex;flex-direction:column;gap:12px}.psw-ex .shop{display:flex;align-items:center;gap:10px;font-weight:600;color:#3c4257}
.psw-ex .test{margin-left:auto;padding:2px 8px;border-radius:5px;background:#ffde92;color:#7a4b00;font-size:11px;font-weight:700}.psw-ex .price{font-size:34px;font-weight:700;color:#1a1f36}.psw-ex .fine{margin-top:auto;color:#8792a2;font-size:12px}
.psw-ex .r{padding:26px 30px;display:flex;flex-direction:column;gap:10px}.psw-ex h2{margin:0;font-size:18px;font-weight:600;color:#1a1f36}.psw-ex label{font-size:13px;color:#3c4257;font-weight:500}
.psw-ex select{width:100%;height:40px;padding:0 10px;border:1px solid #d5dbe3;border-radius:8px;font:inherit;color:#1a1f36!important;background:#fff!important}
.psw-ex .m{display:flex;flex-direction:column;gap:8px}.psw-ex .m button{height:44px;border:1px solid #d5dbe3;border-radius:8px;background:#fff;color:#1a1f36;font:inherit;font-weight:600;cursor:pointer;text-align:left;padding:0 14px;display:flex;justify-content:space-between;align-items:center}
.psw-ex .m button:hover{border-color:#635bff}.psw-ex .m button.card{background:#635bff;border-color:#635bff;color:#fff}.psw-ex .m button small{font-weight:400;opacity:.7}.psw-ex .m button:disabled{opacity:.5;cursor:default}
.psw-ex .st{min-height:20px;font-size:13px;color:#3c4257}.psw-ex .st.bad{color:#df1b41}.psw-ex .hint{font-size:12px;color:#697386}.psw-ex .cancel{border:0;background:none;color:#697386;font:inherit;cursor:pointer;align-self:center}
.psw-ex .ok{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:60px 30px;text-align:center}.psw-ex .ok i{width:64px;height:64px;border-radius:50%;background:#24b47e;color:#fff;font:700 34px/64px Arial;font-style:normal}
@media (max-width:700px){.psw-ex .g{grid-template-columns:1fr}.psw-ex .l{border-right:0;border-bottom:1px solid #e6ebf1;padding:20px}.psw-ex .price{font-size:28px}.psw-ex .fine{display:none}.psw-ex .r{padding:18px 20px}}`;

let active = false; // 같은 화면에서 결제창 두 번 열기 막기
// 2026-12-25 대표 '전 테마 자리 등록, 장난감 만들기 금액 없애 줘': 미리보기 시험 결제창을 열지 않고 바로 완료 (본섭 서버 결제는 서버 쪽에서 따로 꺼야 함)
export const FREE = true;
export function openIntlCheckout({ orderId = 'psw_' + Date.now().toString(36), orderName, product } = {}) {
  if (FREE) return Promise.resolve({ status: 'DONE', orderId, amount: { currency: 'USD', value: 0 }, method: 'FREE', paymentKey: 'free_' + orderId });
  product ||= productOf(orderId, orderName);
  const price = PRICES[product];
  if (active) return Promise.reject(Object.assign(Error('결제창이 이미 열려 있어요.'), { code: 'DUPLICATE_PAYMENT' }));
  let ex; try { ex = testApi(); } catch (e) { return Promise.reject(e); }
  active = true; const swP = swReady();
  return new Promise((resolve, reject) => {
    if (!document.getElementById('pswEximbayCss')) { const st = document.createElement('style'); st.id = 'pswEximbayCss'; st.textContent = CSS; document.head.append(st); }
    const d = document.createElement('dialog'); d.className = 'psw-ex'; d.setAttribute('aria-label', 'Checkout'); d.translate = false; d.lang = 'en';
    const country0 = guessCountry(navigator.languages || [navigator.language], Intl.DateTimeFormat().resolvedOptions().timeZone);
    d.innerHTML = `<div class="g"><aside class="l"><div class="shop">PetStarway<span class="test">TEST MODE</span></div>
<div>${orderName || price.name}</div><div class="price">${money(price)}</div><div class="hint">One-time payment · No auto-renewal</div>
<div class="fine">Payments by Eximbay · Merchant: Rise With More Co., Ltd. (PetStarway), Seoul, Republic of Korea · Order ${orderId}</div></aside>
<div class="r"><h2>Choose how to pay</h2><label for="pswExCountry">Country or region</label>
<select id="pswExCountry">${COUNTRIES.map(([c, n]) => `<option value="${c}"${c === country0 ? ' selected' : ''}>${n}</option>`).join('')}</select>
<div class="m"></div><div class="st" role="status"></div>
<div class="hint">Test mode: no real charge. Test card 4111 1111 1111 1111, any future date, any CVC.</div>
<button class="cancel" type="button">Cancel and return</button></div></div>`;
    const $ = (s) => d.querySelector(s), sel = $('#pswExCountry'), box = $('.m'), st = $('.st');
    const say = (t, bad) => { st.textContent = t; st.classList.toggle('bad', !!bad); };
    const lock = (on) => box.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    const draw = () => {
      const list = methodsFor(sel.value, { mobile: isMobile(), applePay: !!window.ApplePaySession });
      box.innerHTML = list.map((m) => `<button type="button" data-code="${m.code}" class="${m.code === 'P000' ? 'card' : ''}">${m.label}<small>${m.code === 'P000' ? 'Visa · Mastercard · AMEX · JCB · UnionPay' : 'Pay ' + money(price)}</small></button>`).join('')
        + (sel.value === 'KR' ? '<div class="hint">국내 카드 · 간편결제는 펫스타웨이 본 사이트에서 토스로 결제돼요.</div>' : '');
    };
    sel.onchange = draw; draw();
    for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove']) d.addEventListener(ev, (e) => e.stopPropagation());
    let settled = false, win = null, attempt = 0, returned = false;
    const onMsg = (e) => { if (e.origin !== location.origin || e.data?.type !== 'psw-eximbay-return') return; returned = true; if (e.data.orderId && e.data.data) got[e.data.orderId] = e.data.data; };
    window.addEventListener('message', onMsg);
    const finish = () => { settled = true; active = false; window.removeEventListener('message', onMsg); try { d.close(); } catch {} d.remove(); };
    const done = (orderNo, chk) => {
      ledgerSet(orderNo, { state: 'used', tx: chk.transactionId, balance: price.amount });
      $('.g').innerHTML = `<div class="ok"><i>✓</i><h2>Payment successful</h2><div>${money(price)} · Eximbay</div><div class="hint">Test mode · no real charge</div></div>`;
      setTimeout(() => { if (settled) return; finish(); resolve({ status: 'DONE', orderId: orderNo, amount: INTL_PRICE, method: chk.method, paymentKey: chk.transactionId }); }, 1100);
    };
    const cancel = () => { if (settled) return; try { win && !win.closed && win.close(); } catch {} finish(); reject(Object.assign(Error('결제를 취소했어요.'), { code: 'USER_CANCEL' })); };
    $('.cancel').onclick = cancel; d.addEventListener('cancel', (e) => { e.preventDefault(); cancel(); });

    // 결제 확인: 결제창이 돌려준 결과를 엑심베이 위변조 검증 API 로 확인(조회 API 는 브라우저에서 막혀 있음)
    const check = async (orderNo) => {
      const data = resultOf(orderNo); if (!data) return { ok: false, reason: 'NO_RESULT' };
      const chk = returnCheck(data, product, orderNo); if (!chk.ok && chk.reason !== 'AMOUNT_MISMATCH') return chk;
      const v = await ex.verify(data); return v.rescode === '0000' ? chk : { ok: false, reason: 'VERIFY_' + v.rescode };
    };
    // 예전에 결제는 됐는데 화면이 놓친 주문이 있으면 새로 청구하지 않고 그걸 씀(중복 결제 방지)
    (async () => {
      const open = ledger.all().filter((o) => o.product === product && o.state === 'open' && Date.now() - o.at < 864e5);
      for (const o of open) {
        const chk = await check(o.orderId).catch(() => null);
        if (chk?.ok) { say('Found an earlier payment that was not applied yet. Using it, no new charge.'); return done(o.orderId, chk); }
        if (chk && (chk.reason !== 'NO_RESULT' || Date.now() - o.at > 18e5)) ledgerSet(o.orderId, { state: 'void' });
      }
    })();

    box.onclick = async (e) => {
      const b = e.target.closest('button[data-code]'); if (!b || b.disabled || settled) return;
      // 팝업은 누른 순간에 먼저 열어야 브라우저가 막지 않음
      win = window.open('', WIN, `width=520,height=720,left=${Math.max(0, screenX + (outerWidth - 520) / 2)},top=${Math.max(0, screenY + 40)},resizable=yes,scrollbars=yes`);
      if (!win) { say('Please allow pop-ups for this site, then try again.', true); return; }
      try { win.document.title = 'Eximbay'; win.document.body.innerHTML = '<p style="font:16px system-ui;padding:24px">Opening secure payment…</p>'; } catch {}
      lock(true); say('Opening the Eximbay payment window…'); returned = false;
      const orderNo = `${orderId}_${++attempt}`; // 실패한 주문번호는 다시 못 씀
      try {
        const body = readyBody({ mid: TEST_ACCOUNT.mid, orderId: orderNo, product, method: b.dataset.code, country: sel.value, mobile: isMobile(), returnUrl: RETURN_URL() });
        const r = await ex.ready(body); if (r.rescode !== '0000') throw Error(r.resmsg || r.rescode);
        const f = await ex.paymentForm(body, r.fgkey); if (!f.url) throw Error(f.resmsg || 'no payment url');
        ledger.save([...ledger.all(), { orderId: orderNo, product, at: Date.now(), state: 'open' }]); await swP;
        const form = Object.assign(document.createElement('form'), { method: 'post', action: f.url, target: WIN });
        for (const [k, v] of Object.entries({ ...f, param3: 'OPENAPI' })) if (k !== 'url' && k !== 'display_type') form.append(Object.assign(document.createElement('input'), { type: 'hidden', name: k, value: v ?? '' }));
        document.body.append(form); form.submit(); form.remove();
        say('Complete the payment in the Eximbay window.');
        while (!settled && !win.closed && !returned && !resultOf(orderNo)) await sleep(700);
        if (settled) return;
        say('Checking the payment…');
        if (!resultOf(orderNo)) await sleep(1500); // 창이 닫히는 순간 결과가 저장되는 경우
        const chk = await check(orderNo);
        if (chk.ok) return done(orderNo, chk);
        if (chk.reason === 'AMOUNT_MISMATCH') { await ex.refund({ orderId: orderNo, product, reason: 'amount mismatch', payment: { transaction_id: chk.transactionId, currency: price.currency, amount: chk.paid, balance: chk.paid } }).catch(() => {}); throw Error('Payment amount did not match, it was refunded.'); }
        if (chk.reason === 'NO_RESULT') say('Payment was not completed. If you did pay, it will be applied next time without a new charge.', true); // 장부는 open 으로 둠
        else { ledgerSet(orderNo, { state: 'void' }); say(`Payment failed: ${chk.message || chk.reason}. No charge was made. Try again or pick another method.`, true); }
      } catch (err) {
        try { win && !win.closed && win.close(); } catch {}
        say('Could not complete the payment: ' + (err?.message || err), true);
      }
      lock(false);
    };
    document.body.append(d); d.showModal ? d.showModal() : d.setAttribute('open', ''); sel.focus();
  });
}
