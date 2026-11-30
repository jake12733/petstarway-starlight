const key='petstarway.toy.checkout';let busy=false,sdkPromise;
export function toyPending(){try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
export function saveToyPending(p){sessionStorage.setItem(key,JSON.stringify(p));}
export function clearToyPending(){sessionStorage.removeItem(key);}
const codeOf=e=>/^[A-Z][A-Z0-9_]{0,79}$/.test(e?.code||'')?e.code:null;
async function sdk(){
 if(window.TossPayments)return window.TossPayments;
 if(!sdkPromise)sdkPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://js.tosspayments.com/v2/standard';let done=false;
  const finish=error=>{if(done)return;done=true;clearTimeout(timer);if(error){sdkPromise=null;script.remove();reject(error);}else resolve(window.TossPayments);};
  const timer=setTimeout(()=>finish(Object.assign(Error('결제 SDK 응답 시간이 지났어요. 같은 주문으로 다시 시도해 주세요.'),{code:'SDK_LOAD_TIMEOUT'})),20000);
  script.onload=()=>finish(typeof window.TossPayments==='function'?null:Object.assign(Error('결제 SDK를 확인하지 못했어요.'),{code:'SDK_NOT_AVAILABLE'}));
  script.onerror=()=>finish(Object.assign(Error('결제 SDK 연결을 확인해 주세요. 같은 주문으로 다시 시도할 수 있어요.'),{code:'SDK_LOAD_FAILED'}));document.head.append(script);
 });return sdkPromise;
}
export async function startToyPayment(client,payload,{onStage=()=>{}}={}){
 if(busy)throw Object.assign(Error('같은 주문을 확인 중입니다.'),{code:'CHECKOUT_BUSY'});busy=true;let stage='INPUT';
 const update=(next,message)=>{stage=next;onStage({stage:next,message});};
 try{
  const owner=client.sub;if(!owner)throw Object.assign(Error('로그인 후 다시 시도해 주세요.'),{code:'LOGIN_REQUIRED'});
  const fingerprint=JSON.stringify(payload);let pending=toyPending(),checkout=null;
  const api=async(path,body)=>{const r=await client.api('/api/shop/payments'+path,{timeoutMs:20000,...body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}});if(client.sub!==owner)throw Object.assign(Error('계정이 변경되었습니다.'),{code:'ACCOUNT_CHANGED'});return r.json();};
  if(pending&&pending.owner!==owner){sessionStorage.setItem(key+'.previous.'+pending.owner,JSON.stringify(pending));clearToyPending();pending=null;}
  if(pending?.paymentKey&&pending.returnResult==='success')throw Object.assign(Error('기존 결제 결과 확인이 필요해요. 새 결제를 시작하지 말고 기존 결제 결과 화면을 확인해 주세요.'),{code:'EXISTING_PAYMENT_RESULT_REQUIRED'});
  if(pending?.orderId){
   update('ORDER_LOOKUP','기존 주문을 확인하고 있어요…');const old=await api('/orders/'+encodeURIComponent(pending.orderId)+'/checkout');
   if(old.order.state==='COMPLETED'&&pending.fingerprint===fingerprint)throw Object.assign(Error('이미 완성된 주문입니다. 내 장난감에서 결과를 확인해 주세요.'),{code:'EXISTING_ORDER_COMPLETED'});
   if(['CANCELED','FAILED','REFUNDED','COMPLETED'].includes(old.order.state)){clearToyPending();pending=null;}
   else if(old.order.state!=='CREATED')throw Object.assign(Error('기존 결제·제작 결과를 확인해야 해요. 다시 결제하지 말고 제작 내역을 확인해 주세요.'),{code:'EXISTING_ORDER_PENDING'});
   else checkout=old;
  }
  if(pending&&pending.fingerprint!==fingerprint)throw Object.assign(Error('아직 진행 중인 주문이 있어요. 기존 주문의 결과를 먼저 확인해 주세요. 사진과 입력은 보존됩니다.'),{code:'EXISTING_ORDER_INPUT_CHANGED'});
  if(!pending){pending={owner,fingerprint,requestId:crypto.randomUUID()};saveToyPending(pending);}
  if(!checkout){update('ORDER_CREATE','사진과 입력을 검증하고 서버 주문을 확인하고 있어요…');checkout=await api('/orders',{...payload,requestId:pending.requestId});}
  if(checkout.order?.state&&checkout.order.state!=='CREATED')throw Object.assign(Error('이미 처리 중인 주문입니다. 제작 내역에서 같은 주문을 확인해 주세요.'),{code:'EXISTING_ORDER_PENDING'});
  if(checkout.order.amount!==2900||checkout.order.product!=='CUSTOM_3D_TOY'||!new RegExp('^'+(checkout.order.mode==='LIVE'?'live':'test')+'_ck_').test(checkout.clientKey))throw Object.assign(Error('서버 결제 조건 확인이 필요해요.'),{code:'CHECKOUT_RESPONSE_MISMATCH'});
  if(pending.orderId&&pending.orderId!==checkout.order.id)throw Object.assign(Error('기존 주문 연결을 확인해야 해요. 새로 결제하지 마세요.'),{code:'ORDER_ID_CHANGED'});
  pending.orderId=checkout.order.id;saveToyPending(pending);
  update('SDK_LOAD','토스 결제창을 불러오고 있어요…');const Toss=await sdk();
  update('SDK_REQUEST','토스 결제창을 열고 있어요. 최종 결제는 결제창에서 직접 진행해 주세요.');
  await Toss(checkout.clientKey).payment({customerKey:checkout.order.customerKey}).requestPayment({method:'CARD',windowTarget:'self',amount:{currency:'KRW',value:2900},orderId:checkout.order.id,orderName:checkout.orderName,successUrl:checkout.successUrl,failUrl:checkout.failUrl});
 }catch(e){const code=codeOf(e),message=stage==='SDK_REQUEST'?(code==='USER_CANCEL'?'결제창을 닫았어요. 사진과 입력은 보존됩니다.':('결제창을 열지 못했어요.'+(code?' ['+code+']':'')+' 같은 주문으로 다시 시도할 수 있어요.')):e.message||'결제 연결을 확인해 주세요.';throw Object.assign(Error(message),{stage,code:code||'CHECKOUT_FAILED',status:e.status||null});}
 finally{busy=false;}
}
export function bindToyCheckout({button,client,prepare,readPayload,notify,setBusy=()=>{}}){
 let active=false;button.type='button';button.onclick=async event=>{
  event?.preventDefault?.();event?.stopPropagation?.();if(active)return;active=true;let stage='PREPARE';
  const progress=value=>{stage=value.stage;notify({...value,error:false});};
  try{setBusy(true);progress({stage:'PREPARE',message:'사진과 입력 저장 상태를 확인하고 있어요…'});await prepare();progress({stage:'INPUT',message:'장난감 이름과 배치 대상을 확인하고 있어요…'});const payload=readPayload();await startToyPayment(client,payload,{onStage:progress});}
  catch(e){notify({stage:e.stage||stage,code:codeOf(e)||'CHECKOUT_FAILED',httpStatus:e.status||null,error:true,message:e.message+' 사진과 입력은 유지됩니다. 동일한 결제 버튼으로 다시 확인할 수 있어요.'});}
  finally{active=false;setBusy(false);}
 };return()=>{button.onclick=null;};
}
