// GitHub 프리뷰 전용: 테마1 자리 등록 전 토스페이먼츠 결제창(테스트)을 띄우고, 결제가 끝나면 자리를 저장합니다.
// 본섭(cognito 모드)에서는 쓰이지 않습니다. 실제 돈은 나가지 않는 토스 공식 문서 테스트 키입니다.
// PC: 결제창 팝업 → 결과를 바로 받아 이어서 저장 / 모바일: 결제 후 이 페이지로 돌아와서 저장
const TEST_CLIENT_KEY = 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm'; // 토스 공식 문서용 테스트 키 (결제창형)
const AMOUNT = 2900, ORDER_NAME = '추모 자리 1개월 이용권';
// 펫스타웨이 토스 테스트 클라이언트 키(test_ck_…)가 preview-pay-config.json에 있으면 본섭과 같은 카드 결제창(결제창 구버전)을 씀
let cfgP = null;
const loadCfg = () => cfgP ||= fetch('preview-pay-config.json?r=' + Date.now()).then((r) => r.ok ? r.json() : {}).catch(() => ({}));
const ownTestKey = async () => { const c = await loadCfg(); return /^test_ck_[A-Za-z0-9]+$/.test(c?.clientKey || '') ? c.clientKey : null; };
const DB_NAME = 'petstarway-preview-pay', STORE = 'drafts';

function idb() {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
async function draftPut(key, val) { const d = await idb(); await new Promise((ok, no) => { const t = d.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(val, key); t.oncomplete = ok; t.onerror = () => no(t.error); }); d.close(); }
async function draftTake(key) { const d = await idb(); const v = await new Promise((ok, no) => { const t = d.transaction(STORE, 'readwrite'); const s = t.objectStore(STORE); const g = s.get(key); g.onsuccess = () => { s.delete(key); ok(g.result); }; g.onerror = () => no(g.error); }); d.close(); return v; }

let sdkP = null;
function sdk() {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  return sdkP ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard';
    s.onload = () => window.TossPayments ? ok(window.TossPayments) : no(Error('결제 모듈을 불러오지 못했어요.'));
    s.onerror = () => { sdkP = null; no(Error('결제 모듈을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')); };
    document.head.append(s);
  });
}
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');

const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
function customerKeyFor(sub) {
  const k = 'petstarway.previewCustomerKey.' + sub;
  let v = ''; try { v = localStorage.getItem(k) || ''; } catch {}
  if (!/^[A-Za-z0-9\-_=.@]{22,}$/.test(v)) { v = 'psw-' + crypto.randomUUID(); try { localStorage.setItem(k, v); } catch {} }
  return v;
}
let openWin = null;

export async function previewSeatPay(client, item) {
  if (!client.sub) throw Error('로그인 후 등록해주세요.');
  if (openWin) { try { await openWin.destroy(); } catch {} openWin = null; }
  const orderId = 'psw_preview_' + Date.now().toString(36) + '_' + rand(10);
  const mobile = isMobile();
  if (mobile) await draftPut(orderId, { owner: client.sub, item: { id: item.id, name: item.name, age: item.age, description: item.description || '', scope: item.scope, photo: item.photo || null }, at: Date.now() });
  // 자리 등록 화면이 열려 있으면 다른 화면 요소를 숨기는 규칙이 있어, 토스 결제창만 예외로 보이게 함
  if (!document.getElementById('pswTossVisible')) { const st = document.createElement('style'); st.id = 'pswTossVisible'; st.textContent = 'body > [id^="__tosspayments"]:not(#_psw_a):not(#_psw_b):not(#_psw_c){visibility:visible!important}'; document.head.append(st); }
  const Toss = await sdk();
  const ck = await ownTestKey();
  if (ck) { // 본섭과 같은 카드 결제창
    const payment = Toss(ck).payment({ customerKey: customerKeyFor(client.sub) });
    const back = location.origin + location.pathname;
    let res;
    try {
      const req = { method: 'CARD', amount: { currency: 'KRW', value: AMOUNT }, orderId, orderName: ORDER_NAME };
      if (mobile) Object.assign(req, { windowTarget: 'self', successUrl: back + '?previewPay=success', failUrl: back + '?previewPay=fail' });
      res = await payment.requestPayment(req);
    } catch (e) {
      if (mobile) { try { await draftTake(orderId); } catch {} }
      const code = e?.code || '';
      throw Object.assign(Error(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요.' : (e?.message || '결제를 완료하지 못했어요.')), { code });
    }
    if (mobile) return new Promise(() => {});
    if (Number(res?.amount?.value ?? res?.amount) !== AMOUNT) throw Error('결제 금액이 맞지 않아 등록하지 않았어요.');
    const card0 = await client.save(item);
    toast('결제가 완료되어 자리 등록이 끝났어요. (테스트 결제 · 실제 청구 없음)');
    return card0;
  }
  const widgets = Toss(TEST_CLIENT_KEY).widgets({ customerKey: customerKeyFor(client.sub) });
  await widgets.setAmount({ currency: 'KRW', value: AMOUNT });
  const win = await widgets.renderPaymentWindow({ orderName: ORDER_NAME, variantKey: { paymentMethod: 'DEFAULT', agreement: 'AGREEMENT' } });
  openWin = win;
  const back = location.origin + location.pathname;
  const result = await new Promise((resolve, reject) => {
    win.on('cancel', () => reject(Object.assign(Error('결제를 취소했어요.'), { code: 'USER_CANCEL' })));
    win.on('paymentRequest', async () => {
      try {
        const req = { orderId, orderName: ORDER_NAME };
        if (mobile) Object.assign(req, { successUrl: back + '?previewPay=success', failUrl: back + '?previewPay=fail' });
        resolve(await widgets.requestPayment(req));
      } catch (e) {
        const code = e?.code || '';
        reject(Object.assign(Error(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요.' : (e?.message || '결제를 완료하지 못했어요.')), { code }));
      }
    });
  }).finally(async () => { try { await win.destroy(); } catch {} if (openWin === win) openWin = null; }).catch(async (e) => { if (mobile) { try { await draftTake(orderId); } catch {} } throw e; });
  if (mobile) return new Promise(() => {}); // 모바일: 결제 페이지로 이동 중
  if (Number(result?.amount?.value ?? result?.amount) !== AMOUNT) throw Error('결제 금액이 맞지 않아 등록하지 않았어요.');
  const card = await client.save(item); // PC: 테스트 결제 완료 → 바로 자리 저장
  toast('결제가 완료되어 자리 등록이 끝났어요. (테스트 결제 · 실제 청구 없음)');
  return card;
}

function toast(msg, ok = true) {
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);padding:12px 18px;border-radius:14px;font:600 14px/1.5 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25);color:#fff;background:' + (ok ? 'rgba(38,84,62,.95)' : 'rgba(120,40,40,.95)');
  document.body.append(t); setTimeout(() => t.remove(), 8000);
}

// 결제창에서 돌아왔을 때: 성공이면 맡겨둔 입력으로 자리 저장
export async function finishPreviewPay(client) {
  const q = new URLSearchParams(location.search);
  const state = q.get('previewPay'); if (!state) return;
  const orderId = q.get('orderId') || '', amount = Number(q.get('amount')), code = q.get('code') || '', message = q.get('message') || '';
  history.replaceState(null, '', location.pathname + location.hash);
  if (state !== 'success') {
    if (orderId) { try { await draftTake(orderId); } catch {} }
    toast(code === 'PAY_PROCESS_CANCELED' || code === 'USER_CANCEL' ? '결제를 취소했어요.' : '결제가 완료되지 않았어요. ' + message, false);
    return;
  }
  if (amount !== AMOUNT) { toast('결제 금액이 맞지 않아 등록하지 않았어요.', false); return; }
  let d = null; try { d = await draftTake(orderId); } catch {}
  if (!d?.item) { toast('결제는 확인했지만 등록할 입력을 찾지 못했어요. 다시 등록해 주세요.', false); return; }
  if (d.owner !== client.sub) { toast('결제한 계정과 지금 로그인한 계정이 달라요.', false); return; }
  try {
    await client.save(d.item);
    toast('결제가 완료되어 자리 등록이 끝났어요. (테스트 결제 · 실제 청구 없음)');
    window.dispatchEvent(new Event('petstarway-occupancy'));
  } catch (e) {
    toast('결제는 됐지만 자리 저장에 실패했어요: ' + (e?.message || e), false);
  }
}
