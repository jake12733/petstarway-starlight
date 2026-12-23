// 엑심베이(해외 결제) 공용 규칙: 브라우저 미리보기(intl-checkout.js)와 서버(tools/eximbay/eximbay-server.mjs)가 같이 씀.
// 국내 결제는 그대로 토스(seat-payment.js · toy-payment.js). 이 파일은 해외 결제만.
// 문서: https://developer.eximbay.com/eximbay/payment_linkage/preparing-payment.html
export const PRICES = {
  seat: { currency: 'USD', amount: '2.90', name: 'Memorial spot · 1-month pass' },
  toy: { currency: 'USD', amount: '2.90', name: 'Custom 3D toy · 1 item' },
};
export const ENVS = { test: 'https://api-test.eximbay.com', production: 'https://api.eximbay.com' };
// 엑심베이 개발자센터에 공개된 시험 계정(실제 청구 없음). 운영 키는 서버 환경변수에만 두고 프런트에 넣지 않음.
export const TEST_ACCOUNT = { apiKey: 'test_1849705C642C217E0B2D', mid: '1849705C64' };

// 시험 키는 시험 서버에만, 운영 키는 운영 서버에만 붙게 막음
export function checkConfig({ env, apiKey, mid }) {
  if (!ENVS[env]) throw Error('EXIMBAY_ENV 는 test 또는 production 이어야 해요.');
  if (!apiKey || !mid) throw Error('엑심베이 키(apiKey)와 가맹점 번호(mid)가 필요해요.');
  if ((env === 'test') !== apiKey.startsWith('test_')) throw Error(`${env} 환경에 맞지 않는 엑심베이 키예요.`);
  return { env, apiKey, mid, api: ENVS[env] };
}
// petstarway.com(본섭)은 운영, 그 밖(GitHub 미리보기 · 내 컴퓨터)은 시험
export const envForHost = (host) => /(^|\.)petstarway\.com$/.test(host) ? 'production' : 'test';

// 국가별로 먼저 보여 줄 간편결제(엑심베이 시험 가맹점 결제창에 실제로 뜨는 것만). 카드는 항상 맨 끝에 붙음.
const M = {
  paypay: ['P354', 'PayPay'], apple: ['P198', 'Apple Pay'], alipay: ['P003', 'Alipay+'], wechat: ['P141', 'WeChat Pay'],
  unionpay: ['P002', 'UnionPay'], grabsg: ['P351', 'GrabPay'], grabmy: ['P350', 'GrabPay'], shopee: ['P352', 'ShopeePay'], paypal: ['P001', 'PayPal'],
};
const EU = 'GB DE FR ES IT NL BE AT IE PT SE DK FI NO CH PL';
const BY_COUNTRY = {
  JP: 'paypay apple', CN: 'alipay wechat unionpay', HK: 'alipay wechat apple', TW: 'apple alipay', MO: 'alipay wechat',
  SG: 'grabsg apple alipay', MY: 'grabmy alipay', TH: 'shopee alipay', ID: 'alipay', PH: 'alipay', VN: 'alipay',
  US: 'apple paypal', CA: 'apple paypal', AU: 'apple paypal', NZ: 'apple paypal', IN: '', KR: '',
  ...Object.fromEntries(EU.split(' ').map((c) => [c, 'paypal apple'])),
};
export const COUNTRIES = [['US', 'United States'], ['JP', 'Japan'], ['CN', 'China'], ['HK', 'Hong Kong'], ['TW', 'Taiwan'], ['SG', 'Singapore'], ['MY', 'Malaysia'], ['TH', 'Thailand'], ['ID', 'Indonesia'], ['PH', 'Philippines'], ['VN', 'Vietnam'], ['IN', 'India'], ['AU', 'Australia'], ['NZ', 'New Zealand'], ['CA', 'Canada'], ['GB', 'United Kingdom'], ['DE', 'Germany'], ['FR', 'France'], ['ES', 'Spain'], ['IT', 'Italy'], ['NL', 'Netherlands'], ['KR', 'Republic of Korea'], ['XX', 'Other']];
export function methodsFor(country, { mobile = false, applePay = false } = {}) {
  const keys = (BY_COUNTRY[country] ?? 'paypal apple alipay').split(' ').filter((k) => k && (k !== 'apple' || applePay));
  return [...keys.map((k) => ({ code: k === 'wechat' && mobile ? 'P142' : M[k][0], label: M[k][1] })), { code: 'P000', label: 'Credit / Debit card' }];
}
const LANG = { JP: 'JP', CN: 'CN', TW: 'TW', HK: 'TW', MO: 'TW', TH: 'TH', VN: 'VN', KR: 'KR', FR: 'FR', ES: 'ES', IT: 'IT', PT: 'PT' };
export const langFor = (country) => LANG[country] || 'EN';
export function guessCountry(languages = [], timeZone = '') {
  for (const l of languages) { const r = /-([A-Z]{2})\b/i.exec(l)?.[1]?.toUpperCase(); if (r) return r; }
  const base = (languages[0] || '').slice(0, 2).toLowerCase();
  return { ja: 'JP', zh: /Taipei/.test(timeZone) ? 'TW' : /Hong_Kong/.test(timeZone) ? 'HK' : 'CN', ko: 'KR', th: 'TH', vi: 'VN', id: 'ID', ms: 'MY', de: 'DE', fr: 'FR', es: 'ES', it: 'IT', nl: 'NL' }[base] || 'US';
}

export function readyBody({ mid, orderId, product, method, country, mobile, returnUrl, statusUrl, buyer }) {
  const p = PRICES[product]; if (!p) throw Error('알 수 없는 상품: ' + product);
  return {
    payment: { transaction_type: 'PAYMENT', order_id: orderId, currency: p.currency, amount: p.amount, lang: langFor(country), ...(method ? { payment_method: method } : {}) },
    merchant: { mid }, buyer: buyer || { name: 'PetStarway Guest', email: 'guest@petstarway.com' },
    url: { return_url: returnUrl, status_url: statusUrl || returnUrl },
    settings: { display_type: 'P', ostype: mobile ? 'M' : 'P', autoclose: 'Y' },
    product: [{ name: p.name, quantity: '1', unit_price: p.amount, link: 'https://petstarway.com' }],
    other_param: { param1: product },
  };
}

const cents = (v) => Math.round(Number(v) * 100);
// 조회(retrieve) 결과가 '이 상품 값을 다 받은 결제'인지
export function paidCheck(res, product) {
  const p = res?.payment, want = PRICES[product];
  if (res?.rescode !== '0000' || p?.status !== 'SALE') return { ok: false, reason: p?.status && p.status !== 'NONE' ? p.status : res?.rescode || 'NO_RESPONSE' };
  if (p.currency !== want.currency || cents(p.amount) !== cents(want.amount)) return { ok: false, reason: 'AMOUNT_MISMATCH', transactionId: p.transaction_id };
  return { ok: true, transactionId: p.transaction_id, method: p.payment_method, balance: p.balance };
}
// 결제창이 돌려준 결과(폼 본문)가 이 주문 · 이 금액의 성공인지. 진짜인지(위변조)는 verify API 로 따로 확인해야 함.
export function returnCheck(data, product, orderId) {
  const q = new URLSearchParams(data), want = PRICES[product];
  if (orderId && q.get('order_id') !== orderId) return { ok: false, reason: 'ORDER_MISMATCH' };
  if (q.get('rescode') !== '0000') return { ok: false, reason: q.get('rescode') || 'NO_RESCODE', message: q.get('resmsg') || '' };
  const r = { transactionId: q.get('transaction_id'), method: q.get('payment_method') };
  if (q.get('currency') !== want.currency || cents(q.get('amount')) !== cents(want.amount)) return { ok: false, reason: 'AMOUNT_MISMATCH', ...r, paid: q.get('amount') };
  return { ok: true, ...r };
}
// 환불 종류: 한 번도 환불 안 한 결제를 통째로 돌려줄 때만 F(전체), 나머지는 P(부분). 부분환불 뒤 F 는 엑심베이가 거절함(RC07).
export function refundPlan({ amount, balance }, want) {
  const a = cents(want ?? balance), b = cents(balance), t = cents(amount);
  if (!(a > 0) || a > b) throw Object.assign(Error('환불 금액이 0이거나 남은 금액보다 커요.'), { code: 'BAD_REFUND_AMOUNT' });
  return { refund_type: a === t && b === t ? 'F' : 'P', refund_amount: (a / 100).toFixed(2) };
}

export function eximbayApi(cfg, fetchFn = fetch) {
  const call = async (path, body, auth = true) => {
    const r = await fetchFn(cfg.api + path, { method: 'POST', headers: { ...(auth ? { Authorization: 'Basic ' + btoa(cfg.apiKey + ':') } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw Error('엑심베이 응답 오류 HTTP ' + r.status);
    return r.json();
  };
  const retrieve = (orderId, product) => call('/v1/payments/retrieve', { mid: cfg.mid, key_field: 'order_id', payment: { order_id: orderId, currency: PRICES[product].currency, amount: PRICES[product].amount, lang: 'EN' } });
  return {
    ready: (body) => call('/v1/payments/ready', body),
    // 결제창 주소와 폼 값(엑심베이 SDK 가 하는 일을 그대로: 키 없이 호출)
    paymentForm: (body, fgkey) => call('/v1/payments', { fgkey, ...body }, false),
    verify: (data) => call('/v1/payments/verify', { data }),
    retrieve,
    // payment({transaction_id,currency,amount,balance})를 주면 조회 없이 환불(브라우저에선 조회 API 가 막혀 있음)
    async refund({ orderId, product, amount, reason = 'customer request', refundId, payment }) {
      const r = payment ? { rescode: '0000', payment: { status: 'SALE', ...payment } } : await retrieve(orderId, product), p = r?.payment;
      if (r?.rescode !== '0000' || p?.status !== 'SALE') throw Object.assign(Error('환불할 결제를 찾지 못했어요.'), { code: r?.rescode || 'NO_PAYMENT' });
      const plan = refundPlan(p, amount);
      const res = await call(`/v1/payments/${p.transaction_id}/cancel`, { mid: cfg.mid, refund: { ...plan, refund_id: refundId || 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), reason }, payment: { order_id: orderId, currency: p.currency, amount: p.amount, balance: p.balance, lang: 'EN' } });
      if (res.rescode !== '0000') throw Object.assign(Error('환불 거절: ' + res.resmsg), { code: res.rescode });
      return { refunded: plan.refund_amount, type: plan.refund_type, balance: res.payment?.balance, refundTransactionId: res.refund?.refund_transaction_id };
    },
  };
}
