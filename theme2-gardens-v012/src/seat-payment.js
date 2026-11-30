import {retainSeatFailure,seatErrorCode,recordSeatPhase,seatRequestShape} from './seat-checkout-errors.js?v=mx378twb';
const key='petstarway.seat-test-payment';
let busy=false,sdkPromise;
export function validateSeatCheckout(checkout){const mode=checkout?.order?.mode,prefix=mode==='TEST'?'test':mode==='LIVE'?'live':null;if(!prefix||!new RegExp('^'+prefix+'_ck_[A-Za-z0-9]+$').test(checkout.clientKey||'')||checkout.order.amount!==2900||checkout.order.state!=='CREATED')throw Error('자리 결제 주문과 연결 상태를 다시 확인해주세요.');return checkout;}
export function pendingSeatPayment(storage=sessionStorage){try{return JSON.parse(storage.getItem(key));}catch{return null;}}
export function saveSeatPayment(value,storage=sessionStorage){storage.setItem(key,JSON.stringify(value));}
export function clearSeatPayment(storage=sessionStorage){storage.removeItem(key);}
export function seatPaymentReceipt(storage=sessionStorage){try{return JSON.parse(storage.getItem('petstarway.seat-test-receipt'));}catch{return null;}}
export function saveSeatPaymentReceipt(value,storage=sessionStorage){storage.setItem('petstarway.seat-test-receipt',JSON.stringify({owner:value.owner,orderId:value.orderId,seatId:value.seatId}));}
function sdk(){
 if(typeof window.TossPayments==='function')return Promise.resolve(window.TossPayments);
 if(!sdkPromise)sdkPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://js.tosspayments.com/v2/standard';let settled=false;const finish=code=>{if(settled)return;settled=true;clearTimeout(timer);if(code){sdkPromise=null;script.remove();reject(Object.assign(Error(code),{code}));}else resolve(window.TossPayments);};const timer=setTimeout(()=>finish('SDK_LOAD_TIMEOUT'),20000);script.onload=()=>finish(typeof window.TossPayments==='function'?null:'SDK_NOT_AVAILABLE');script.onerror=()=>finish('SDK_LOAD_FAILED');document.head.append(script);});return sdkPromise;
}
export async function startSeatPayment(client,item){
 if(busy)throw Error('같은 자리 주문을 처리 중입니다.');busy=true;
 let stage='INPUT';try{
  const input={seatId:item.id,themeId:'theme2',name:item.name,age:item.age??'',description:item.description||'',visibility:item.scope},fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify({...input,photo:item.photo||null}))))).map(n=>n.toString(16).padStart(2,'0')).join(''),who=client.sub;
  let pending=pendingSeatPayment();if(pending&&pending.owner!==who)throw Error('다른 계정의 진행 중인 자리 주문이 있습니다. 해당 계정으로 결과를 확인해주세요.');
  const api=async(path,body)=>{const r=await client.api('/api/seat-payments'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});if(client.sub!==who)throw Error('계정이 변경되었습니다.');return r.json();};
  function complete(result){const c=client.card(result.memorial);client.records.set(c.id,c);client.occupied.add(c.id);client.onCommit(c);clearSeatPayment();return c;}
  if(pending&&!pending.orderId){stage='EXISTING_REQUEST_LOOKUP';const found=await api('/requests/'+pending.requestId);if(found.order){pending.orderId=found.order.id;saveSeatPayment(pending);}else if(found.state==='NONE'&&pending.fingerprint!==fingerprint){clearSeatPayment();pending=null;}}
  if(pending?.orderId){
   stage='EXISTING_ORDER_LOOKUP';recordSeatPhase(stage);let r=await api('/orders/'+pending.orderId);recordSeatPhase('EXISTING_ORDER_RESPONSE',{state:r.order?.state,pgStatus:r.pgStatus||null,recovery:r.recovery?.action||null});if(r.recovery?.action==='EXPIRED_NO_APPROVAL'){stage='EXPIRED_ORDER_CLOSE';recordSeatPhase(stage);r=await api('/orders/'+pending.orderId+'/expire',{});}else if(pending.returnPayment&&r.order.state==='CREATED'){stage='EXISTING_ORDER_CONFIRM';r=await api('/orders/'+pending.orderId+'/confirm',pending.returnPayment);}
   if(r.order.state==='REGISTERED'){if(pending.fingerprint!==fingerprint){clearSeatPayment();throw Error('이전 자리 주문은 등록됐습니다. 내 자리에서 확인한 뒤 새 요청을 시작해주세요.');}return complete(r);}
   if(['CONFIRMING','UNKNOWN','PAID_REGISTRATION_PENDING'].includes(r.order.state))throw Error('기존 자리 결제 결과를 확인 중입니다. 재결제하지 말고 같은 등록 버튼으로 다시 확인해주세요.');
   if(['CANCELED','FAILED'].includes(r.order.state)){clearSeatPayment();pending=null;}
   else if(pending.fingerprint!==fingerprint){const closed=await api('/orders/'+pending.orderId+'/cancel',{reason:'CANCELED'});if(['CANCELED','FAILED'].includes(closed.order.state)){clearSeatPayment();pending=null;}else throw Error('이전 주문의 결과 확인이 필요합니다. 새 결제는 시작하지 않았습니다.');}
  }
  stage='DRAFT_VERIFY';let draft;try{draft=JSON.parse(sessionStorage.getItem('petstarway.v012.registrationDraft'));}catch{}
  if(draft?.owner!==who||draft.slotId!==item.id||(draft.photo||null)!==(item.photo||null))throw Error('입력과 사진을 이 브라우저에 보관하지 못했습니다. 사진 크기와 브라우저 저장 공간을 확인해주세요. 결제는 시작하지 않았습니다.');
  stage='CAPABILITIES';const caps=await api('/capabilities');if(!caps.enabled)throw Error('자리 등록 자리 결제 설정을 준비 중입니다. 입력과 사진은 유지됩니다.');
  pending??={owner:who,requestId:crypto.randomUUID(),fingerprint,seatId:item.id};saveSeatPayment(pending);
  if(caps.product==='SEAT_MONTH_SINGLE'){if(!window.confirm('\uCD94\uBAA8 \uC790\uB9AC 1\uAC1C\uC6D4 \uC774\uC6A9\uAD8C 2,900\uC6D0\uC785\uB2C8\uB2E4. \uC790\uB3D9\uACB0\uC81C\uB294 \uC5C6\uC2B5\uB2C8\uB2E4. \uC2E0\uADDC \uC790\uB9AC\uC758 \uC0AC\uC9C4\u00B7\uC774\uB984\u00B7\uB098\uC774\uB294 \uACF5\uAC1C\uB418\uBA70 \uAE30\uC874 \uBE44\uACF5\uAC1C \uAE30\uB85D\uC740 \uBCF4\uC874\uD569\uB2C8\uB2E4. \uACB0\uC81C\uCC3D\uC73C\uB85C \uACC4\uC18D\uD560\uAE4C\uC694?'))throw Error('\uC785\uB825\uC740 \uC720\uC9C0\uB418\uBA70 \uACB0\uC81C\uB97C \uC2DC\uC791\uD558\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.');}
  const form=new FormData();if(caps.product==='SEAT_MONTH_SINGLE')form.set('publicPhotoAcknowledged','true');form.set('requestId',pending.requestId);for(const[k,v]of Object.entries(input))form.set(k,v);
  if(item.photo){if(!item.photo.startsWith('data:image/png;base64,'))throw Error('PNG 미리보기를 준비해주세요.');const photo=new Blob([Uint8Array.from(atob(item.photo.slice(22)),c=>c.charCodeAt(0))],{type:'image/png'});if(photo.size>2*1024*1024)throw Error('PNG 미리보기는 2MB 이하로 준비해주세요.');form.set('photo',photo,'photo.png');}
  stage='ORDER_CREATE';recordSeatPhase(stage);const checkout=await(await client.api('/api/seat-payments/orders',{method:'POST',body:form})).json();if(client.sub!==who)throw Error('계정이 변경되었습니다.');
  stage='ORDER_VALIDATE';recordSeatPhase(stage,{serverOrderState:checkout.order?.state,mode:checkout.order?.mode,amount:checkout.order?.amount});if(!validateSeatCheckout(checkout))throw Error('자리 결제 주문 상태를 다시 확인해주세요.');
  pending.orderId=checkout.order.id;saveSeatPayment(pending);
  stage='SDK_LOAD';try{sessionStorage.removeItem('petstarway.seat-csp-diagnostic');}catch{}const Toss=await sdk();
  try{stage='SDK_INIT';recordSeatPhase(stage,seatRequestShape(checkout));const payment=Toss(checkout.clientKey).payment({customerKey:checkout.order.customerKey});stage='SDK_REQUEST';recordSeatPhase(stage);await payment.requestPayment({method:'CARD',windowTarget:'self',amount:{currency:'KRW',value:checkout.order.amount},orderId:checkout.order.id,orderName:checkout.orderName,successUrl:checkout.successUrl,failUrl:checkout.failUrl});}
  catch(e){if(seatErrorCode(e)==='PAY_PROCESS_CANCELED'){try{const r=await api('/orders/'+pending.orderId+'/cancel',{reason:'CANCELED'});if(['CANCELED','FAILED'].includes(r.order.state))clearSeatPayment();}catch{}}throw e;}
  // Redirect flow must never resolve as a registered memorial before approval.
  return await new Promise(()=>{});
 }catch(e){recordSeatPhase('FAILED',{failedStage:stage,code:seatErrorCode(e)});throw retainSeatFailure(e,stage);}finally{busy=false;}
}

export async function startSeatRenewal(client,item){
 if(busy)throw Error('같은 자리 결제 결과를 확인 중입니다.');busy=true;
 try{
  const owner=client.sub;if(!owner)throw Error('로그인 후 이용해주세요.');
  const fingerprint='RENEW#'+item.memorialId;
  let p=pendingSeatPayment();if(p&&(p.owner!==owner||p.fingerprint!==fingerprint))throw Error('진행 중인 자리 주문을 먼저 확인해주세요. 새 결제는 시작하지 않았습니다.');
  const api=async(path,body)=>{const r=await client.api('/api/seat-payments'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});if(client.sub!==owner)throw Error('계정이 변경됐습니다.');return r.json();};
  p??={owner,requestId:crypto.randomUUID(),fingerprint,seatId:item.id,action:'RENEW'};saveSeatPayment(p);
  if(p.orderId){const state=await api('/orders/'+p.orderId);if(state.order.state==='REGISTERED'){clearSeatPayment();await client.refresh();return;}if(state.order.state!=='CREATED')throw Error('기존 자리 결제 결과를 다시 확인해주세요. 재결제하지 마세요.');}
  const form=new FormData();form.set('requestId',p.requestId);form.set('action','RENEW');form.set('memorialId',item.memorialId);
  const checkout=await(await client.api('/api/seat-payments/orders',{method:'POST',body:form})).json();
  if(checkout.order?.state==='REGISTERED'){clearSeatPayment();await client.refresh();return;}
  validateSeatCheckout(checkout);p.orderId=checkout.order.id;saveSeatPayment(p);
  const Toss=await sdk();await Toss(checkout.clientKey).payment({customerKey:checkout.order.customerKey}).requestPayment({method:'CARD',windowTarget:'self',amount:{currency:'KRW',value:2900},orderId:checkout.order.id,orderName:checkout.orderName,successUrl:checkout.successUrl,failUrl:checkout.failUrl});
 }catch(e){throw Error(e?.code==='PAY_PROCESS_CANCELED'?'결제를 취소했습니다. 기존 이용기간은 유지됩니다. 같은 주문으로 다시 확인할 수 있어요.':e.message||'자리 연장 결제를 열지 못했어요. 같은 주문으로 다시 확인해주세요.');}finally{busy=false;}
}
