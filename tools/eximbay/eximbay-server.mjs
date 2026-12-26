// 엑심베이 해외 결제 서버 쪽 처리(본섭 Lambda 에 붙일 모듈). 아직 본섭에 올리지 않음: 올리는 건 대표 승인 뒤.
// 환경 분리: EXIMBAY_ENV=test|production, EXIMBAY_API_KEY, EXIMBAY_MID 를 서버 환경변수로만 받음. 시험 키↔운영 서버 섞이면 시작부터 거절.
// 하는 일: 주문 준비(fgkey) · 결제 확인(status_url 위변조 검증 + 엑심베이 조회 + 금액 확인) · 중복 결제 자동 환불 · 부분/전체 환불.
// 시험: node tools/eximbay/eximbay-server.mjs --selftest   (가짜 엑심베이로)   /   --live   (엑심베이 시험 서버로 주문 준비 · 조회만)
import { PRICES, TEST_ACCOUNT, checkConfig, readyBody, paidCheck, eximbayApi } from '../../theme2-gardens-v012/src/eximbay-core.js?v=20261223exb1';

// store: { get(key), put(key, value) } 비동기. 운영은 DynamoDB 등.
// shortcut: get→put 사이 동시 호출 경합은 막지 않음, 운영 저장소에 붙일 때 조건부 쓰기(ConditionExpression)로 바꿀 것.
export function createEximbayServer({ env, apiKey, mid, store, returnUrl, statusUrl, fetchFn = fetch, now = Date.now }) {
  const cfg = checkConfig({ env, apiKey, mid }), ex = eximbayApi(cfg, fetchFn);
  const paidKey = (o) => `paid:${o.userId}:${o.product}:${o.itemKey}`;

  // 주문번호로 결제 확정. status_url · 브라우저 결과 조회 둘 다 여기로 와서, 여러 번 불려도 한 번만 처리됨.
  async function settle(orderId) {
    const o = await store.get('order:' + orderId);
    if (!o) return { ok: false, reason: 'UNKNOWN_ORDER' };
    if (o.state === 'PAID') return { ok: true, orderId, repeat: true };
    if (o.state === 'DUPLICATE_REFUNDED') return { ok: false, reason: 'DUPLICATE_REFUNDED', keep: o.keep };
    const chk = paidCheck(await ex.retrieve(orderId, o.product), o.product);
    if (chk.reason === 'AMOUNT_MISMATCH') { await ex.refund({ orderId, product: o.product, reason: 'amount mismatch' }); await store.put('order:' + orderId, { ...o, state: 'REFUNDED' }); return { ok: false, reason: 'AMOUNT_MISMATCH' }; }
    if (!chk.ok) return { ok: false, reason: chk.reason };
    const prev = await store.get(paidKey(o));
    if (prev && prev.orderId !== orderId && !prev.used) { // 같은 사람 · 같은 자리(장난감)를 아직 안 쓴 결제가 이미 있음 → 이번 것은 전부 돌려줌
      await ex.refund({ orderId, product: o.product, reason: 'duplicate payment' });
      await store.put('order:' + orderId, { ...o, state: 'DUPLICATE_REFUNDED', keep: prev.orderId });
      return { ok: false, reason: 'DUPLICATE_REFUNDED', keep: prev.orderId };
    }
    await store.put(paidKey(o), { orderId, used: false });
    await store.put('order:' + orderId, { ...o, state: 'PAID', tx: chk.transactionId, method: chk.method });
    return { ok: true, orderId };
  }

  return {
    env: cfg.env,
    // 결제창 열기 전. 이미 결제됐는데 아직 안 쓴 주문이 있으면 새로 청구하지 않고 그 주문을 돌려줌.
    async ready({ userId, product, itemKey, method, country, mobile, buyer }) {
      if (!userId || !PRICES[product] || !itemKey) throw Error('userId · product(seat|toy) · itemKey 가 필요해요.');
      const prev = await store.get(paidKey({ userId, product, itemKey }));
      if (prev && !prev.used) return { reuse: prev.orderId };
      const orderId = `psw_${product}_${now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      const body = readyBody({ mid: cfg.mid, orderId, product, method, country, mobile, returnUrl, statusUrl, buyer });
      const r = await ex.ready(body);
      if (r.rescode !== '0000') throw Object.assign(Error('결제 준비 실패: ' + r.resmsg), { code: r.rescode });
      await store.put('order:' + orderId, { userId, product, itemKey, state: 'READY', at: now() });
      return { orderId, request: { fgkey: r.fgkey, ...body } };
    },
    // status_url 로 온 폼 본문(문자열 그대로). 위변조 검증 뒤 확정.
    async status(rawBody) {
      const q = new URLSearchParams(rawBody), orderId = q.get('order_id');
      if (q.get('rescode') !== '0000') return { ok: false, reason: q.get('rescode') || 'NO_RESCODE', orderId };
      const v = await ex.verify(rawBody);
      if (v.rescode !== '0000') return { ok: false, reason: 'VERIFY_' + v.rescode, orderId };
      return settle(orderId);
    },
    // 브라우저가 결제창 닫힌 뒤 묻는 곳(본인 주문만)
    async result(orderId, userId) {
      const o = await store.get('order:' + orderId);
      if (!o || o.userId !== userId) return { ok: false, reason: 'UNKNOWN_ORDER' };
      return settle(orderId);
    },
    // 자리 저장(장난감 주문)이 끝나면 호출: 이 결제는 썼음
    async use(orderId, userId) {
      const o = await store.get('order:' + orderId);
      if (!o || o.userId !== userId || o.state !== 'PAID') return { ok: false };
      await store.put(paidKey(o), { orderId, used: true });
      return { ok: true };
    },
    // 관리자 환불. amount 를 비우면 남은 금액 전부.
    async refund(orderId, amount, reason) {
      const o = await store.get('order:' + orderId);
      if (!o) throw Error('없는 주문이에요.');
      const r = await ex.refund({ orderId, product: o.product, amount, reason });
      await store.put('order:' + orderId, { ...o, balance: r.balance, state: Number(r.balance) === 0 ? 'REFUNDED' : o.state });
      return r;
    },
  };
}

const memStore = () => { const m = new Map(); return { get: async (k) => m.get(k), put: async (k, v) => { m.set(k, v); }, m }; };

// 가짜 엑심베이: 준비 · 결제창 · 검증 · 조회 · 환불 규칙(부분환불 뒤 F 거절, 잔액 초과 거절)을 흉내
function fakeEximbay() {
  const pays = new Map(); const calls = [];
  const fetchFn = async (url, init) => {
    const path = new URL(url).pathname, b = JSON.parse(init.body); calls.push(path);
    const json = (o) => ({ ok: true, status: 200, json: async () => o });
    if (path === '/v1/payments/ready') return json({ rescode: '0000', fgkey: 'FG' + b.payment.order_id });
    if (path === '/v1/payments/verify') return json({ rescode: /fgkey=FGOK/.test(b.data) ? '0000' : 'VE00' });
    if (path === '/v1/payments/retrieve') { const p = pays.get(b.payment.order_id); return json(p ? { rescode: '0000', payment: { ...p } } : { rescode: 'Q004', payment: { status: 'NONE' } }); }
    const m = /^\/v1\/payments\/(.+)\/cancel$/.exec(path);
    if (m) {
      const p = [...pays.values()].find((x) => x.transaction_id === m[1]), a = Math.round(b.refund.refund_amount * 100), bal = Math.round(p.balance * 100);
      if (a > bal) return json({ rescode: 'RC08', resmsg: 'over' });
      if (b.refund.refund_type === 'F' && bal !== Math.round(p.amount * 100)) return json({ rescode: 'RC07', resmsg: 'F after P' });
      p.balance = ((bal - a) / 100).toFixed(2);
      return json({ rescode: '0000', payment: { balance: p.balance }, refund: { refund_transaction_id: 'RT' + calls.length } });
    }
    return json({ rescode: 'XX' });
  };
  const pay = (orderId, amount = '2.90') => pays.set(orderId, { status: 'SALE', currency: 'USD', amount, balance: amount, order_id: orderId, transaction_id: 'TX' + orderId, payment_method: 'P101' });
  return { fetchFn, pay, pays, calls };
}

async function selftest() {
  const assert = (c, m) => { if (!c) throw Error('실패: ' + m); console.log('통과 ' + m); };
  const throws = async (f, m) => { try { await f(); } catch { return assert(true, m); } assert(false, m); };
  await throws(() => createEximbayServer({ env: 'production', apiKey: 'test_x', mid: 'M', store: memStore() }), '운영 환경에 시험 키를 넣으면 거절');
  await throws(() => createEximbayServer({ env: 'test', apiKey: 'live_x', mid: 'M', store: memStore() }), '시험 환경에 운영 키를 넣으면 거절');
  await throws(() => createEximbayServer({ env: 'staging', apiKey: 'test_x', mid: 'M', store: memStore() }), '모르는 환경 이름 거절');
  assert(createEximbayServer({ env: 'production', apiKey: 'live_x', mid: 'M', store: memStore() }).env === 'production', '운영 키는 운영 환경에서만 시작');

  const fx = fakeEximbay(), store = memStore();
  const s = createEximbayServer({ env: 'test', ...TEST_ACCOUNT, store, fetchFn: fx.fetchFn, returnUrl: 'https://x/r', statusUrl: 'https://x/s' });
  const a = await s.ready({ userId: 'u1', product: 'seat', itemKey: 'T1-A01', method: 'P354', country: 'JP' });
  assert(a.request.payment.amount === '2.90' && a.request.payment.currency === 'USD' && a.request.payment.payment_method === 'P354' && a.request.payment.lang === 'JP', '자리 등록 USD 2.90 · 일본은 PayPay · 일본어 창');
  const t = await s.ready({ userId: 'u1', product: 'toy', itemKey: 'toy-1' });
  assert(t.request.payment.amount === '2.90' && t.request.product[0].name.includes('toy'), '장난감 제작도 USD 2.90');
  assert((await s.result(a.orderId, 'u1')).reason === 'Q004', '결제 안 한 주문은 확정 안 됨(취소 · 창 닫음)');
  assert((await s.status(`order_id=${a.orderId}&rescode=ER01&fgkey=FGOK`)).ok === false, '실패 결과(rescode) 는 확정 안 됨');
  fx.pay(a.orderId);
  assert((await s.status(`order_id=${a.orderId}&rescode=0000&fgkey=BAD`)).reason === 'VERIFY_VE00', '위변조된 status 거절');
  assert((await s.status(`order_id=${a.orderId}&rescode=0000&fgkey=FGOK`)).ok, '정상 결제 확정');
  assert((await s.status(`order_id=${a.orderId}&rescode=0000&fgkey=FGOK`)).repeat, 'status 가 또 와도 한 번만 처리');
  assert((await s.result(a.orderId, 'u2')).reason === 'UNKNOWN_ORDER', '남의 주문은 조회 못 함');
  const again = await s.ready({ userId: 'u1', product: 'seat', itemKey: 'T1-A01' });
  assert(again.reuse === a.orderId, '아직 안 쓴 결제가 있으면 새로 청구 안 함');

  const b = await s.ready({ userId: 'u3', product: 'seat', itemKey: 'T1-B02' }), c = await s.ready({ userId: 'u3', product: 'seat', itemKey: 'T1-B02' });
  fx.pay(b.orderId); fx.pay(c.orderId); // 창 두 개로 두 번 결제한 경우
  assert((await s.result(b.orderId, 'u3')).ok, '첫 결제 확정');
  const dup = await s.result(c.orderId, 'u3');
  assert(dup.reason === 'DUPLICATE_REFUNDED' && fx.pays.get(c.orderId).balance === '0.00', '두 번째 결제는 자동 전액 환불');

  const m = await s.ready({ userId: 'u4', product: 'toy', itemKey: 'toy-9' }); fx.pay(m.orderId, '0.50');
  assert((await s.result(m.orderId, 'u4')).reason === 'AMOUNT_MISMATCH' && fx.pays.get(m.orderId).balance === '0.00', '금액이 다르면 확정 안 하고 환불');

  assert((await s.use(a.orderId, 'u1')).ok, '자리 저장 뒤 사용 처리');
  const next = await s.ready({ userId: 'u1', product: 'seat', itemKey: 'T1-A01' });
  assert(next.orderId && !next.reuse, '쓴 뒤에는 새 결제(연장) 가능');
  let r = await s.refund(a.orderId, '1.00', 'partial');
  assert(r.type === 'P' && r.balance === '1.90', '부분환불 1.00 → 남은 1.90');
  await throws(() => s.refund(a.orderId, '5.00'), '남은 금액보다 큰 환불 거절');
  r = await s.refund(a.orderId);
  assert(r.type === 'P' && r.balance === '0.00', '부분환불 뒤 남은 금액 전부는 P 로 환불(F 는 거절되므로)');
  const f = await s.ready({ userId: 'u5', product: 'seat', itemKey: 'T1-C03' }); fx.pay(f.orderId); await s.result(f.orderId, 'u5');
  assert((await s.refund(f.orderId)).type === 'F', '한 번도 환불 안 한 결제 전액은 F');
  console.log('selftest 전부 통과');
}

async function live() { // 엑심베이 시험 서버: 주문 준비 → 결제창 주소 → 없는 주문 조회 (청구 없음)
  const s = createEximbayServer({ env: 'test', ...TEST_ACCOUNT, store: memStore(), returnUrl: 'https://jake12733.github.io/petstarway-starlight/theme2-gardens-v012/eximbay-return.html', statusUrl: 'https://example.com/psw-status' });
  const a = await s.ready({ userId: 'live', product: 'toy', itemKey: 'toy-live', method: 'P000', country: 'US' });
  console.log('ready', a.orderId, a.request.fgkey ? 'fgkey OK' : 'no fgkey');
  const f = await eximbayApi(checkConfig({ env: 'test', ...TEST_ACCOUNT })).paymentForm(a.request, a.request.fgkey);
  console.log('결제창 주소', f.url);
  console.log('결제 전 확인', JSON.stringify(await s.result(a.orderId, 'live')));
}

if (process.argv.includes('--selftest')) await selftest();
if (process.argv.includes('--live')) await live();
