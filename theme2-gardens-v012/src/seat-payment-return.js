// Strip the payment callback before loading configuration or making requests.
const query=new URLSearchParams(location.search),callback={result:query.get('result'),orderId:query.get('pswOrder'),returnedOrderId:query.get('orderId'),amount:Number(query.get('amount')),paymentKey:query.get('paymentKey'),canceled:query.get('code')==='PAY_PROCESS_CANCELED'};
// Preserve this order's transient return data before an import/network failure or
// reload. This is not an API secret; it is never rendered or logged.
try{const p=JSON.parse(sessionStorage.getItem('petstarway.seat-test-payment'));if(p?.orderId===callback.orderId&&(!callback.returnedOrderId||callback.returnedOrderId===p.orderId)&&callback.result==='success'&&callback.paymentKey){p.returnPayment={amount:callback.amount,paymentKey:callback.paymentKey};sessionStorage.setItem('petstarway.seat-test-payment',JSON.stringify(p));}}catch{}
history.replaceState(null,'',location.pathname);
// 2026-12-22 PG 심사 대비: 결제 결과 화면도 고객 언어로 (번역 파일은 결제 확인과 따로, 기다리지 않고 읽음)
import('./legal-i18n.js?v=20261222int12').then(m=>m.startI18n(document)).catch(()=>{});
const message=document.getElementById('paymentMessage'),retry=document.getElementById('paymentRetry'),back=document.getElementById('paymentBack');
message.style.whiteSpace='pre-line';
const {deployment,readSession}=await import('./account-auth.js'),{ENTRY}=await import('./deployment.js'),{pendingSeatPayment,saveSeatPayment,clearSeatPayment,seatPaymentReceipt,saveSeatPaymentReceipt}=await import('./seat-payment.js');
const {saveRegistrationIntent,markRegistrationIntent,clearRegistrationIntent}=await import('./registration-auth.js');
let pending=pendingSeatPayment()||seatPaymentReceipt();
if(!callback.result&&!callback.orderId&&pending?.orderId){callback.orderId=pending.orderId;callback.result=pending.returnPayment?'success':'restore';}
back.onclick=()=>{if(pending?.seatId){saveRegistrationIntent(sessionStorage,{slotId:pending.seatId,action:'register',returnTo:ENTRY+'?slot='+encodeURIComponent(pending.seatId)});if(readSession(sessionStorage))markRegistrationIntent(sessionStorage,'authenticated');}location.assign(ENTRY+(pending?.seatId?'?slot='+encodeURIComponent(pending.seatId):''));};
if(!pending?.orderId||pending.orderId!==callback.orderId||callback.returnedOrderId&&callback.returnedOrderId!==pending.orderId){message.textContent='이 브라우저에서 시작한 자리 주문을 확인할 수 없습니다.';retry.hidden=true;}
else{
 if(callback.result==='success'&&callback.paymentKey){pending.returnPayment={amount:callback.amount,paymentKey:callback.paymentKey};saveSeatPayment(pending);}
 async function run(){
  retry.disabled=true;message.textContent='서버에서 자리 결제 결과와 자리 저장을 확인하고 있어요. 재결제하지 마세요.';
  try{
   const session=readSession(sessionStorage);if(!session||session.profile.sub!==pending.owner)throw Error('로그인이 필요합니다. 정원으로 돌아가 같은 계정으로 로그인한 뒤 자리 등록을 다시 눌러주세요. 기존 주문으로 복구합니다.');
   const success=callback.result==='success',restore=callback.result==='restore';const path='/api/seat-payments/orders/'+pending.orderId+(restore?'':success?'/confirm':'/cancel');
   const body=success?(pending.returnPayment||{amount:2900}):{reason:callback.canceled?'CANCELED':'FAILED'};
   const response=await fetch(deployment.apiBase+path,{method:restore?'GET':'POST',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+session.accessToken,...restore?{}:{'Content-Type':'application/json'}},...restore?{}:{body:JSON.stringify(body)}});
   if(!response.ok){let failure;try{failure=await response.json();}catch{}const code=/^[A-Za-z][A-Za-z0-9_]{1,79}$/.test(failure?.code||'')?failure.code:'PAYMENT_RESPONSE_FAILED';const stage=restore?'ORDER_LOOKUP':success?'CONFIRM':'CANCEL';callback.result='restore';throw Error((response.status===401?'\uB85C\uADF8\uC778 \uD655\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.':'\uAE30\uC874 \uC8FC\uBB38\uC758 \uACB0\uC81C\u00B7\uC800\uC7A5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.')+'\n['+stage+' / HTTP '+response.status+' / '+code+']');}
   const r=await response.json();if(r.recovery?.action==='EXPIRED_NO_APPROVAL'){message.textContent='\uAE30\uC874 \uACB0\uC81C \uC778\uC99D\uC774 \uB9CC\uB8CC\uB418\uC5B4 \uC2B9\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC790\uB9AC\uB294 \uB4F1\uB85D\uB418\uC9C0 \uC54A\uC558\uC73C\uBA70 \uC0AC\uC9C4\u00B7\uC785\uB825\u00B7\uAE30\uC874 \uC8FC\uBB38\uC740 \uC720\uC9C0\uB429\uB2C8\uB2E4. \uC0C8 \uACB0\uC81C\uB294 \uC2DC\uC791\uD558\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.';retry.hidden=true;return;}if(['REGISTERED','PAID_REGISTRATION_PENDING','CANCELED','FAILED'].includes(r.order?.state))delete pending.returnPayment;saveSeatPayment(pending);if(r.recovery?.action==='CONTACT_SUPPORT'){message.textContent='\uACB0\uC81C \uC2B9\uC778\uC740 \uD655\uC778\uB410\uC9C0\uB9CC \uC790\uB9AC \uD655\uC815\uC5D0 \uD655\uC778\uC774 \uD544\uC694\uD574\uC694. \uCD94\uAC00 \uACB0\uC81C\uD558\uC9C0 \uB9D0\uACE0 kimmc@risewithmore.com\uC73C\uB85C \uAE30\uC874 \uC8FC\uBB38 \uCC98\uB9AC\uB97C \uC694\uCCAD\uD574\uC8FC\uC138\uC694.';retry.hidden=true;return;}
   if(r.order.state==='REGISTERED'&&r.memorial?.seatId===pending.seatId){saveSeatPaymentReceipt(pending);clearSeatPayment();if(pending.action!=='RENEW')clearRegistrationIntent(sessionStorage);const draft=JSON.parse(sessionStorage.getItem('petstarway.v012.registrationDraft')||'null');if(pending.action!=='RENEW'&&draft?.owner===pending.owner&&draft.slotId===pending.seatId)sessionStorage.removeItem('petstarway.v012.registrationDraft');message.textContent=[...(r.order.mode==='TEST'?['[TEST]']:[]),'단건 결제 승인과 자리 이용권 등록이 완료됐습니다.','자동결제는 없습니다.',...(r.order.accessEndsAt?['이용 종료: '+new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(r.order.accessEndsAt))+' (KST)']:[]),'주문번호: '+(r.order.id||pending.orderId)].join('\n');retry.hidden=true;back.textContent='내 자리 보기';back.onclick=()=>location.replace(ENTRY+'?slot='+encodeURIComponent(pending.seatId));return;}
   if(['CANCELED','FAILED'].includes(r.order.state)){saveSeatPaymentReceipt(pending);clearSeatPayment();message.textContent=r.order.state==='CANCELED'?'자리 결제를 취소했습니다. 자리는 등록되지 않았고 입력·사진은 유지됩니다.':'자리 결제에 실패했습니다. 자리는 등록되지 않았고 입력·사진은 유지됩니다.';retry.hidden=true;return;}
   if(r.order.state==='CREATED'){message.textContent='결제 승인은 아직 시작되지 않았습니다. 선택한 자리 등록으로 돌아가 기존 주문의 결제창을 다시 열어주세요.';retry.hidden=true;return;}
   callback.result='restore';
   message.textContent=r.order.state==='PAID_REGISTRATION_PENDING'?'자리 결제 승인은 확인됐지만 자리 저장이 대기 중입니다. 재결제 없이 결과 확인을 눌러주세요.':'결제 승인 결과를 확인 중입니다. 새 결제를 시작하지 말고 결과 확인을 눌러주세요.';
  }catch(e){message.textContent=e.message;}finally{retry.disabled=false;}
 }
 retry.onclick=run;await run();
}
