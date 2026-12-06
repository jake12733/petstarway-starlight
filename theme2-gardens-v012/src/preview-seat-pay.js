// GitHub 프리뷰 전용: 테마1 자리 등록 전 토스페이먼츠 결제창(테스트)을 띄우고, 결제가 끝나면 자리를 저장합니다.
// 본섭(cognito 모드)에서는 쓰이지 않습니다. 실제 돈은 나가지 않는 토스 공식 문서 테스트 키입니다.
const TEST_CLIENT_KEY = 'test_ck_D5GePWvyJnrK0W0k6q8gLzN97Eoq';
const AMOUNT = 2900, ORDER_NAME = '추모 자리 1개월 이용권';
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

export async function previewSeatPay(client, item) {
  if (!client.sub) throw Error('로그인 후 등록해주세요.');
  const orderId = 'psw_preview_' + Date.now().toString(36) + '_' + rand(10);
  await draftPut(orderId, { owner: client.sub, item: { id: item.id, name: item.name, age: item.age, description: item.description || '', scope: item.scope, photo: item.photo || null }, at: Date.now() });
  const Toss = await sdk();
  const back = location.origin + location.pathname;
  const customerKey = ('psw-' + String(client.sub).replace(/[^A-Za-z0-9\-_=.@]/g, '')).slice(0, 50);
  window.__pswPreviewPay = { orderId, at: Date.now() };
  try {
    await Toss(TEST_CLIENT_KEY).payment({ customerKey }).requestPayment({
      method: 'CARD',
      amount: { currency: 'KRW', value: AMOUNT },
      orderId, orderName: ORDER_NAME,
      successUrl: back + '?previewPay=success',
      failUrl: back + '?previewPay=fail',
      card: { useEscrow: false, flowMode: 'DEFAULT', useCardPoint: false, useAppCardOnly: false },
    });
  } catch (e) {
    try { await draftTake(orderId); } catch {}
    const code = e?.code || '';
    if (code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED') throw Error('결제를 취소했어요. 사진과 입력은 유지됩니다. 다시 결제하려면 버튼을 눌러 주세요.');
    throw Error((e?.message || '결제창을 열지 못했어요.') + ' 사진과 입력은 유지됩니다.');
  }
  return new Promise(() => {}); // 결제 완료 페이지로 이동 중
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
