// Clean PG query before importing application modules; never log payment data.
const query=new URLSearchParams(location.search),orderId=query.get('pswOrder');let success=query.get('result')==='success';
let pending;try{pending=JSON.parse(sessionStorage.getItem('petstarway.toy.checkout'));}catch{}
if(!query.has('result')&&pending?.returnResult==='success')success=true;
if(success&&pending?.orderId===orderId&&query.get('orderId')===orderId){pending.returnResult='success';pending.paymentKey=query.get('paymentKey');pending.amount=Number(query.get('amount'));sessionStorage.setItem('petstarway.toy.checkout',JSON.stringify(pending));}
history.replaceState(null,'',location.pathname);const message=document.getElementById('toyPaymentMessage'),retry=document.getElementById('toyPaymentRetry');
const {client}=await import('./local-demo.js?v=mx378twb');const {ENTRY}=await import('./deployment.js?v=mx378twb');const back=document.getElementById('toyPaymentBack');back.href=ENTRY;
async function review(){retry.disabled=true;try{await client.session();if(!pending||pending.owner!==client.sub)throw Error('결제한 계정으로 로그인해 기존 주문을 확인해주세요.');const path='/api/shop/payments/orders/'+pending.orderId;let result;
 if(success&&pending.paymentKey){result=await(await client.api(path+'/confirm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({paymentKey:pending.paymentKey,amount:pending.amount})})).json();}else if(!success){result=await(await client.api(path+'/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json();}else result=await(await client.api(path)).json();
 const state=result.order.state;message.textContent=result.order.generationHeld&&state==='PAID'?'테스트 결제 승인을 확인했습니다. Tripo 제작은 별도 승인 전까지 보류됩니다.':['PAID','GENERATION_QUEUED','GENERATION_STARTED','COMPLETED'].includes(state)?'결제 승인을 서버에서 확인했습니다. 제작 내역과 보관함에서 진행 상태를 확인해주세요.':state==='CANCELED'?'결제가 취소되었습니다. 사진과 입력은 유지됩니다.':'결제 결과를 확인 중입니다. 다시 결제하지 말고 기존 주문을 조회해주세요.';
 if(['PAID','GENERATION_QUEUED','GENERATION_STARTED','COMPLETED','CANCELED','REFUNDED'].includes(state)){delete pending.paymentKey;delete pending.amount;sessionStorage.setItem('petstarway.toy.checkout',JSON.stringify(pending));}back.onclick=()=>{sessionStorage.setItem('petstarway.toy.returnInventory',client.sub);};
 }catch{message.textContent='기존 주문 확인이 필요합니다. 결제한 계정으로 로그인한 뒤 다시 확인해주세요. 새 결제는 진행하지 마세요.';}finally{retry.disabled=false;}}
retry.onclick=review;await review();
