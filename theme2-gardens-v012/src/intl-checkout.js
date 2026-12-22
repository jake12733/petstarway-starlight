// GitHub 미리보기 전용 시험 결제창: 국내(토스) 결제창 대신 해외 PG 풍 카드 결제창 (2026-12-22 대표 지시)
// 영어 · USD 2.90 · 카드번호/만료/CVC/이름/국가. 카드 정보는 어디에도 보내거나 저장하지 않고, 형식만 보고 '시험 결제 완료'를 돌려줌.
// 본섭 실제 결제(seat-payment.js · toy-payment.js)는 이 파일을 쓰지 않음.
// 쓰는 법: const r = await openIntlCheckout({ orderId, orderName }) → { status:'DONE', orderId, amount:{currency:'USD',value:2.9}, card:{brand,last4} } / 취소면 code 'USER_CANCEL' 오류
export const INTL_PRICE = { currency: 'USD', value: 2.9 };
const money = (a) => `${a.currency} ${a.value.toFixed(2)}`;
const COUNTRIES = ['United States', 'Japan', 'Singapore', 'India', 'China', 'Hong Kong', 'Taiwan', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Spain', 'Vietnam', 'Republic of Korea', 'Other'];
const brandOf = (n) => /^4/.test(n) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'AMEX' : /^35/.test(n) ? 'JCB' : /^62/.test(n) ? 'UnionPay' : '';
const luhn = (n) => { let s = 0; for (let i = 0; i < n.length; i++) { let d = +n[n.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; } return n.length >= 13 && s % 10 === 0; };
const CSS = `.psw-ic{box-sizing:border-box;width:min(860px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;margin:auto;padding:0;border:0;border-radius:14px;background:#fff;color:#1a1f36;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;box-shadow:0 30px 80px rgba(10,20,40,.45);visibility:visible!important;z-index:2147483000}
.psw-ic::backdrop{background:rgba(15,23,42,.62)}.psw-ic *{box-sizing:border-box}.psw-ic .g{display:grid;grid-template-columns:1fr 1.15fr;min-height:480px}
.psw-ic .l{padding:34px 34px 26px;background:#f6f8fb;border-right:1px solid #e6ebf1;border-radius:14px 0 0 14px;display:flex;flex-direction:column;gap:14px}
.psw-ic .shop{display:flex;align-items:center;gap:10px;font-weight:600;color:#3c4257}.psw-ic .logo{width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#3b2d63,#b98a3e);color:#fff;display:grid;place-items:center;font-size:16px}
.psw-ic .test{margin-left:auto;padding:2px 8px;border-radius:5px;background:#ffde92;color:#7a4b00;font-size:11px;font-weight:700;letter-spacing:.04em}
.psw-ic .what{color:#697386;margin-top:18px}.psw-ic .price{font-size:36px;font-weight:700;letter-spacing:-.02em;color:#1a1f36}.psw-ic .line{display:flex;justify-content:space-between;border-top:1px solid #e6ebf1;padding-top:12px;color:#3c4257}.psw-ic .line.t{font-weight:700}
.psw-ic .fine{margin-top:auto;color:#8792a2;font-size:12px}
.psw-ic .r{padding:30px 34px 24px;display:flex;flex-direction:column;gap:12px}.psw-ic h2{margin:0 0 2px;font-size:18px;font-weight:600;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif!important;color:#1a1f36}.psw-ic label{display:block;font-size:13px;color:#3c4257;font-weight:500;margin-bottom:5px}
.psw-ic input,.psw-ic select{width:100%;height:42px;padding:0 12px;border:1px solid #d5dbe3;border-radius:8px;font:inherit;font-size:15px;color:#1a1f36!important;background:#fff!important;outline:0;box-shadow:none}.psw-ic input:focus,.psw-ic select:focus{border-color:#635bff;box-shadow:0 0 0 3px rgba(99,91,255,.2)}
.psw-ic .card{border:1px solid #d5dbe3;border-radius:8px;overflow:hidden}.psw-ic .card input{border:0;border-radius:0;box-shadow:none!important}.psw-ic .card .num{position:relative;border-bottom:1px solid #d5dbe3}.psw-ic .card .num input{padding-right:158px}.psw-ic .card .row{display:grid;grid-template-columns:1fr 1fr}.psw-ic .card .row input+input{border-left:1px solid #d5dbe3}
.psw-ic .brands{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;gap:4px;pointer-events:none}.psw-ic .b{height:20px;min-width:32px;padding:0 4px;border-radius:3px;font:700 9.5px/20px Arial,sans-serif;text-align:center;color:#fff}
.psw-ic .b.VISA{background:#1a1f71;font-style:italic;font-size:11px}.psw-ic .b.Mastercard{background:#fff;border:1px solid #e3e8ee;position:relative;width:32px}.psw-ic .b.Mastercard:before,.psw-ic .b.Mastercard:after{content:"";position:absolute;top:4px;width:12px;height:12px;border-radius:50%}.psw-ic .b.Mastercard:before{left:6px;background:#eb001b}.psw-ic .b.Mastercard:after{left:13px;background:#f79e1b;opacity:.85}
.psw-ic .b.AMEX{background:#2e77bc}.psw-ic .b.JCB{background:linear-gradient(90deg,#0b4ea2 33%,#e21836 33% 66%,#00a650 66%)}.psw-ic .b.dim{opacity:.25}
.psw-ic .err{min-height:18px;color:#df1b41;font-size:13px}.psw-ic .hint{font-size:12px;color:#697386}.psw-ic .hint button{border:0;background:none;color:#635bff;font:inherit;font-weight:600;cursor:pointer;padding:0}
.psw-ic .pay{height:46px;border:0;border-radius:8px;background:#635bff;color:#fff;font-family:inherit;font-weight:600;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.psw-ic .pay:disabled{opacity:.75;cursor:default}
.psw-ic .spin{width:18px;height:18px;border:2.5px solid rgba(255,255,255,.45);border-top-color:#fff;border-radius:50%;animation:pswIcSpin .8s linear infinite}@keyframes pswIcSpin{to{transform:rotate(360deg)}}
.psw-ic .cancel{border:0;background:none;color:#697386;font:inherit;cursor:pointer;align-self:center}.psw-ic .sec{text-align:center;font-size:12px;color:#8792a2}
.psw-ic .ok{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:60px 30px;text-align:center}.psw-ic .ok i{width:64px;height:64px;border-radius:50%;background:#24b47e;color:#fff;font:700 34px/64px Arial;font-style:normal}
@media (max-width:700px){.psw-ic .g{grid-template-columns:1fr}.psw-ic .l{border-right:0;border-bottom:1px solid #e6ebf1;border-radius:14px 14px 0 0;padding:22px 22px 16px}.psw-ic .what{margin-top:4px}.psw-ic .price{font-size:30px}.psw-ic .fine{display:none}.psw-ic .r{padding:20px 22px}}`;

export function openIntlCheckout({ orderId = 'psw_' + Date.now().toString(36), orderName = 'Memorial spot · 1-month pass', amount = INTL_PRICE } = {}) {
  return new Promise((resolve, reject) => {
    if (!document.getElementById('pswIntlCheckoutCss')) { const st = document.createElement('style'); st.id = 'pswIntlCheckoutCss'; st.textContent = CSS; document.head.append(st); }
    const d = document.createElement('dialog'); d.className = 'psw-ic'; d.setAttribute('aria-label', 'Checkout'); d.translate = false; d.lang = 'en';
    d.innerHTML = `<div class="g"><aside class="l"><div class="shop"><span class="logo">✦</span>PetStarway<span class="test">TEST MODE</span></div>
<div class="what">${orderName}</div><div class="price">${money(amount)}</div><div class="hint">One-time payment · No auto-renewal</div>
<div class="line"><span>${orderName}</span><span>${money(amount)}</span></div><div class="line"><span>Tax</span><span>Included</span></div><div class="line t"><span>Total due</span><span>${money(amount)}</span></div>
<div class="fine">Merchant: Rise With More Co., Ltd. (PetStarway), Seoul, Republic of Korea · Order ${orderId}</div></aside>
<form class="r" novalidate><h2>Pay with card</h2>
<div><label for="pswIcEmail">Email</label><input id="pswIcEmail" type="email" autocomplete="off" placeholder="you@example.com"></div>
<div><label for="pswIcNum">Card information</label><div class="card"><div class="num"><input id="pswIcNum" inputmode="numeric" autocomplete="off" placeholder="1234 1234 1234 1234" maxlength="23"><span class="brands">${['VISA', 'Mastercard', 'AMEX', 'JCB'].map((b) => `<span class="b ${b}">${b === 'Mastercard' ? '' : b}</span>`).join('')}</span></div>
<div class="row"><input id="pswIcExp" inputmode="numeric" autocomplete="off" placeholder="MM / YY" maxlength="7" aria-label="Expiration date"><input id="pswIcCvc" inputmode="numeric" autocomplete="off" placeholder="CVC" maxlength="4" aria-label="Security code"></div></div></div>
<div><label for="pswIcName">Cardholder name</label><input id="pswIcName" autocomplete="off" placeholder="Full name on card"></div>
<div><label for="pswIcCountry">Country or region</label><select id="pswIcCountry">${COUNTRIES.map((c) => `<option>${c}</option>`).join('')}</select></div>
<div class="err" role="alert"></div>
<button class="pay" type="submit">Pay ${money(amount)}</button>
<div class="hint">Test mode: no real charge. Do not enter a real card. <button type="button" data-fill>Use test card 4242 4242 4242 4242</button></div>
<button class="cancel" type="button">Cancel and return</button>
<div class="sec">🔒 Secure international card checkout · Card details are not stored</div></form></div>`;
    const $ = (s) => d.querySelector(s), num = $('#pswIcNum'), exp = $('#pswIcExp'), cvc = $('#pswIcCvc'), name = $('#pswIcName'), err = $('.err'), pay = $('.pay');
    const digits = (v) => v.replace(/\D/g, '');
    const showBrand = () => { const b = brandOf(digits(num.value)); d.querySelectorAll('.brands .b').forEach((x) => x.classList.toggle('dim', !!b && !x.classList.contains(b))); };
    num.oninput = () => { const v = digits(num.value).slice(0, 19); num.value = v.replace(/(.{4})/g, '$1 ').trim(); showBrand(); };
    exp.oninput = () => { const v = digits(exp.value).slice(0, 4); exp.value = v.length > 2 ? v.slice(0, 2) + ' / ' + v.slice(2) : v; };
    cvc.oninput = () => { cvc.value = digits(cvc.value).slice(0, 4); };
    $('[data-fill]').onclick = () => { num.value = '4242 4242 4242 4242'; exp.value = '12 / 34'; cvc.value = '123'; if (!name.value) name.value = 'Test Customer'; showBrand(); err.textContent = ''; };
    for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove']) d.addEventListener(ev, (e) => e.stopPropagation());
    let settled = false; const close = () => { try { d.close(); } catch {} d.remove(); };
    const cancel = () => { if (settled) return; settled = true; close(); reject(Object.assign(Error('결제를 취소했어요.'), { code: 'USER_CANCEL' })); };
    $('.cancel').onclick = cancel; d.addEventListener('cancel', (e) => { e.preventDefault(); if (!pay.disabled) cancel(); });
    $('form').onsubmit = (e) => {
      e.preventDefault(); if (pay.disabled) return;
      const n = digits(num.value), [mm, yy] = digits(exp.value).match(/^(\d{2})(\d{2})$/)?.slice(1).map(Number) || [], now = new Date(), y = now.getFullYear() % 100, m = now.getMonth() + 1;
      const bad = !luhn(n) || !brandOf(n) ? 'Your card number is invalid.' : !(mm >= 1 && mm <= 12) || yy < y || (yy === y && mm < m) ? "Your card's expiration date is invalid." : !/^\d{3,4}$/.test(cvc.value) ? "Your card's security code is invalid." : !name.value.trim() ? 'Please enter the name on the card.' : '';
      if (bad) { err.textContent = bad; return; }
      err.textContent = ''; pay.disabled = true; pay.innerHTML = '<span class="spin"></span>Processing…';
      const result = { status: 'DONE', orderId, amount, method: 'CARD', card: { brand: brandOf(n), last4: n.slice(-4) }, paymentKey: 'test_' + crypto.randomUUID() };
      num.value = exp.value = cvc.value = ''; // 카드 번호는 바로 지움 (저장 · 전송 없음)
      setTimeout(() => {
        $('.g').innerHTML = `<div class="ok"><i>✓</i><h2>Payment successful</h2><div>${money(amount)} · ${result.card.brand} •••• ${result.card.last4}</div><div class="hint">Test mode · no real charge</div></div>`;
        setTimeout(() => { if (settled) return; settled = true; close(); resolve(result); }, 1100);
      }, 1300);
    };
    document.body.append(d); d.showModal ? d.showModal() : d.setAttribute('open', ''); $('#pswIcEmail').focus();
  });
}
