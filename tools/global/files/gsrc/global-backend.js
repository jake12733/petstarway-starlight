// 글로벌 심사판(해외 PG 심사용) 브라우저 모의 서버.
// 실제 서버·계정·결제에 연결하지 않고 이 브라우저 저장 공간(global-boot.js 가 'pswg:' 로 국내판과 나눔)에만 씁니다.
// 응답 모양은 본섭 서버(theme2 · seat-payments · shop)와 같게 맞추고 금액만 USD 2.90 입니다.
// 결제는 global-pay-window.js 의 '결제 직전' 창에서 멈추므로 주문은 CREATED → CANCELED 만 생깁니다.
// shortcut: 심사 흐름을 막지 않으려고 '한 계정 한 자리' 제한을 두지 않음. 실제 글로벌 서버를 붙일 때 서버 규칙을 따름.
import './global-pay-window.js?v=20261222gl1';

export const API='https://global-review.invalid/theme2';
const ROOT=new URL('../',import.meta.url),SAMPLE=new URL('global-sample/',ROOT);
const DB_KEY='psw-global-db-v1',DAY=86400000,PRICE=2.9,CURRENCY='USD',CLIENT_KEY='test_ck_GlobalReviewBuildNoCharge01';
const SEAT_TERMS={version:'single-seat-month-toy-364-v1',amount:PRICE,currency:CURRENCY,recurring:false,months:1};
const TOY_TERMS={version:'single-seat-month-toy-364-v1',amount:PRICE,currency:CURRENCY,recurring:false,useDays:364};
const ORDER_NAME={REGISTER:'Memorial space pass (1 month)',RENEW:'Memorial space pass · 1-month extension',TOY:'Custom 3D toy (1 item)'};
const nativeFetch=window.fetch.bind(window);
// 국내 미리보기용 실시간 연결(/__localdb/social/events)은 심사판에 없음: 본섭에 묻지 않고 닫힌 연결로 돌려줌(403 없게)
const NativeES=window.EventSource;
if(NativeES){window.EventSource=function(u,o){let x=null;try{x=new URL(u,location.href);}catch{}if(x&&x.origin===location.origin&&x.pathname.startsWith('/__localdb/')){const f=new EventTarget();Object.assign(f,{url:x.href,readyState:2,withCredentials:false,onopen:null,onmessage:null,onerror:null,close(){}});return f;}return new NativeES(u,o);};Object.assign(window.EventSource,{CONNECTING:0,OPEN:1,CLOSED:2});}
const uuid=()=>crypto.randomUUID(),iso=t=>new Date(t).toISOString();
// 서버 shop/product-entitlements.mjs monthAfter 와 같은 계산(한국시간 다음 달 같은 일시, 없으면 그 달 말일)
export function monthAfter(at){const d=new Date(at+9*3600000),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.getTime()-9*3600000;}
const defaultDecor=()=>({vase:{on:true,x:-.225,z:.05,scale:1,rotation:0},flowers:{on:false,color:'white',x:-.225,z:.05,scale:1,rotation:0},candle:{on:true,x:.225,z:.04,scale:1,rotation:0},toy:{on:false,x:.22,z:-.04,scale:1,rotation:0},ball:{on:false,x:-.22,z:-.04,scale:1,rotation:0}});

function blank(){return{v:1,sessions:{},profiles:{},memorials:[],orders:[],toys:[],jobs:[],drafts:{},photos:{},notes:{},requests:{}};}
function load(){try{const d=JSON.parse(localStorage.getItem(DB_KEY));if(d?.v===1)return d;}catch{}return blank();}
function save(d){localStorage.setItem(DB_KEY,JSON.stringify(d));}

// 사진·장난감 사진처럼 큰 자료는 IndexedDB 에(브라우저 저장 공간 5MB 를 넘지 않게)
function idb(){return new Promise((ok,no)=>{const r=indexedDB.open('psw-global-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function files(mode,fn){const d=await idb();try{return await new Promise((ok,no)=>{const t=d.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r?.result);t.onerror=()=>no(t.error);});}finally{d.close();}}
const putFile=(k,blob)=>files('readwrite',s=>s.put(blob,k)),getFile=k=>files('readonly',s=>s.get(k)),dropFile=k=>files('readwrite',s=>s.delete(k));
const b64Blob=(b64,type)=>new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type});

// ---------- 로그인 (global-login.html 이 부름) ----------
const enc=new TextEncoder(),b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
async function pbkdf2(password,salt,iterations){const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),iterations},key,256));}
function same(a,b){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
export async function signIn(email,password){
 const cfg=await(await nativeFetch(new URL('global-config.json',ROOT),{cache:'no-store'})).json(),acct=cfg.reviewAccount;
 const ok=acct&&String(email||'').trim().toLowerCase()===acct.email&&same(await pbkdf2(String(password||''),acct.salt,acct.iterations),acct.hash);
 if(!ok)throw Object.assign(Error('The email or password is incorrect.'),{code:'BAD_LOGIN'});
 const sub='global-review-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(acct.email))),b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
 const db=load();await seed(db,sub,acct.email);
 const token='gr.'+Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join(''),expiresAt=Date.now()+7*DAY;
 db.sessions={[token]:{sub,exp:expiresAt}};save(db);
 return{accessToken:token,expiresAt,profile:{sub,email:acct.email,provider:'email'}};
}

// ---------- 심사용 '구매 완료' 예시: 정원 자리 1칸 + 그 자리에 놓인 맞춤 장난감 1개 ----------
const SAMPLE_SEAT='T2-G01-W01-R2-C03';
async function seed(db,sub,email){
 db.profiles[sub]??={displayName:'PG Reviewer',email};
 if(db.memorials.some(m=>m.owner===sub&&m.sample))return;
 const meta=await(await nativeFetch(new URL('toy/meta.json',SAMPLE),{cache:'no-store'})).json();
 const paidAt=Date.now()-3*DAY,memorialId=uuid(),seatOrder='psw_seat_'+uuid(),toyOrder='psw_toy_'+uuid(),toyId=uuid(),jobId=uuid();
 db.memorials.push({id:memorialId,owner:sub,sample:true,seatId:SAMPLE_SEAT,name:'Coco',age:12,visibility:'public',description:'Coco, thank you for twelve happy years of walks and naps in the sun. We miss you every day.',photo:'sample',photoRevision:'a1b2c3d4e5f6a1b2c3d4e5f6',accessStartsAt:paidAt,accessEndsAt:monthAfter(paidAt),serviceTerms:SEAT_TERMS,createdAt:iso(paidAt),updatedAt:uuid(),rev:uuid(),decor:{...defaultDecor(),flowers:{on:true,color:'white',x:-.225,z:.05,scale:1,rotation:0}},lettersPublic:true,visitorsAllowed:true,flowerCount:3});
 db.orders.push({id:seatOrder,kind:'SEAT',owner:sub,requestId:uuid(),state:'REGISTERED',action:'REGISTER',seatId:SAMPLE_SEAT,memorialId,amount:PRICE,currency:CURRENCY,orderName:ORDER_NAME.REGISTER,customerKey:uuid(),createdAt:paidAt,paidAt,sample:true});
 const max=Math.max(...meta.bounds),scale=Math.min(.24/(meta.bounds[0]/max),.15/(meta.bounds[1]/max),.22/(meta.bounds[2]/max))/max;
 db.toys.push({id:toyId,owner:sub,sample:true,name:'Carrot plush',kind:'tripo-generated',method:'Photo-based custom 3D toy (sample)',displayConsent:false,displayEvidence:null,displayModeration:'PENDING',originMemorialId:memorialId,bounds:{x:meta.bounds[0],y:meta.bounds[1],z:meta.bounds[2]},triangles:meta.triangles,placement:{status:'PLACED',layout:'forest-niche-v1',x:-.15,z:-.12,rotation:0,scale,memorialId,seatId:SAMPLE_SEAT,version:1},productTerms:TOY_TERMS,useStartedAt:paidAt+DAY,useExpiresAt:paidAt+DAY+364*DAY});
 db.orders.push({id:toyOrder,kind:'TOY',owner:sub,requestId:uuid(),state:'PAID',jobId,memorialId,amount:PRICE,currency:CURRENCY,orderName:ORDER_NAME.TOY,customerKey:uuid(),createdAt:paidAt+3600000,paidAt:paidAt+3600000,sample:true});
 db.jobs.push({id:jobId,owner:sub,name:'Carrot plush',status:'COMPLETED',assetId:toyId,progress:null,error:null,mode:'TRIPO',memorialId,updatedAt:paidAt+DAY,budgetScope:'TOY_PAID#'+toyOrder,creditsConsumed:30,balanceBefore:null,balanceAfter:null,paymentOrderId:toyOrder,refundAvailable:false,refundRequested:false,placementStatus:'PLACED'});
}

// ---------- 응답 모양 (서버와 같은 이름) ----------
const json=(status,body,headers={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json',...headers}});
const fail=(status,error,code)=>json(status,code?{error,code,retryable:false}:{error,retryable:false});
const active=m=>m.accessEndsAt>Date.now();
function present(m,sub,detail){return{id:m.id,seatId:m.seatId,themeId:'theme2',name:m.name,age:m.age??'',description:detail||m.owner===sub?m.description||'':'',visibility:m.visibility,legacyVisibility:false,publicReadable:m.visibility==='public',mine:m.owner===sub,firstAvailable:!!m.description,photoRevision:m.photo?m.photoRevision:null,photoUrl:m.photo?'/theme2/api/photos/'+m.id+'?variant=photo':null,thumbnailUrl:m.photo?'/theme2/api/photos/'+m.id+'?variant=thumbnail':null,accessStartsAt:m.accessStartsAt,accessEndsAt:m.accessEndsAt,serviceTerms:m.serviceTerms,createdAt:m.createdAt,updatedAt:m.updatedAt};}
const readable=(m,sub)=>m.owner===sub||m.visibility==='public';
function space(m,sub,list=false){const letters=m.owner===sub||m.lettersPublic!==false;return{memorial:{...present(m,sub,true),publicReadable:m.visibility==='public',photoUrl:m.photo?'/api/spaces/'+m.id+'/photo':null},revision:m.rev,lettersPublic:m.lettersPublic!==false,visitorsAllowed:m.visitorsAllowed===true,decor:m.decor||defaultDecor(),first:!list&&letters&&m.description?{id:'first',visibility:m.lettersPublic!==false?'public':'private',body:m.description,createdAt:m.createdAt,updatedAt:m.createdAt}:null,firstAvailable:letters&&!!m.description,flowerCount:m.flowerCount||0,canReadLetters:letters};}
function publicOrder(o){return{id:o.id,state:o.state,amount:o.amount,currency:o.currency,mode:'TEST',customerKey:o.customerKey,registrationId:o.memorialId||null,seatId:o.seatId||null,action:o.action||null,...o.kind==='TOY'?{product:'CUSTOM_3D_TOY',jobId:o.jobId,generationHeld:false,refundAvailable:false,deadlineRefundPolicy:'HISTORICAL',refundRequested:false,placementStatus:null,productTerms:TOY_TERMS}:{}};}
function checkout(o){const back=new URL('global.html',ROOT);back.searchParams.set('globalPay',o.kind==='TOY'?'toy':'seat');back.searchParams.set('order',o.id);return{order:publicOrder(o),clientKey:CLIENT_KEY,orderName:o.orderName,successUrl:back.href,failUrl:back.href};}
let seatIds=null;
async function allSeatIds(){return seatIds||=await(await nativeFetch(new URL('occupancy-ids.json',ROOT),{cache:'no-store'})).json();}
async function photoBlob(m){if(!m?.photo)return null;if(m.photo==='sample')return(await nativeFetch(new URL('pet-photo.png',SAMPLE))).blob();return getFile('memorial-photo:'+m.id);}
const blobResponse=b=>b?new Response(b,{status:200,headers:{'Content-Type':b.type||'application/octet-stream'}}):fail(404,'File not found.');

// ---------- 길 ----------
async function body(init){if(init.body instanceof FormData)return init.body;if(typeof init.body==='string'&&init.body)try{return JSON.parse(init.body);}catch{throw fail(400,'Invalid request body.');}return{};}
function bearer(init){const m=/^Bearer (\S+)$/.exec(new Headers(init?.headers||{}).get('Authorization')||'');return m?m[1]:null;}
async function route(method,url,init){
 const db=load(),token=bearer(init),s=token&&db.sessions[token],sub=s&&s.exp>Date.now()?s.sub:null,q=url.searchParams;
 const p=url.pathname.replace(/^\/theme2(?=\/)/,''),seg=p.split('/').filter(Boolean),done=(r)=>{save(db);return r;};
 if(token&&!sub)return fail(401,'Sign-in has expired. Please sign in again.');
 const need=()=>{if(!sub)throw fail(401,'Please sign in.');};
 const mine=id=>db.memorials.find(m=>m.id===id&&m.owner===sub);
 // 누구나 보는 것 (로그인 없이 상품·자리 둘러보기)
 if(p==='/api/occupancy'&&method==='GET'){
  if(q.get('include')==='themes')return json(200,{otherOccupied:db.memorials.filter(m=>active(m)&&/^(PT-|T3-H|CN-|JP-|SG-|IN-)/.test(m.seatId)).map(m=>m.seatId)},{'Cache-Control':'no-store'});
  const taken=new Set(db.memorials.filter(active).map(m=>m.seatId));return json(200,{seats:(await allSeatIds()).map(seatId=>({seatId,occupied:taken.has(seatId)}))});
 }
 if(p==='/api/launch-access')return json(200,{canRegister:true,seatCheckout:true,automaticBilling:false,status:'PAID_SINGLE'});
 if(p==='/api/site-access')return json(200,{privateMode:false,authenticated:!!sub,approved:true});
 if(p==='/api/visit'||p==='/api/site/stats')return json(200,{ok:true});
 if(p==='/api/spaces'&&method==='GET'){const g=q.get('garden')||'';if(!/^G(?:0[1-9]|10)$/.test(g))return fail(422,'Check the garden number.');return json(200,{spaces:db.memorials.filter(m=>active(m)&&m.seatId.startsWith('T2-'+g+'-')&&readable(m,sub)).map(m=>space(m,sub,true))});}
 if(seg[1]==='spaces'&&seg[2]){
  const m=db.memorials.find(x=>x.id===seg[2]&&active(x));if(!m)return fail(404,'Memorial space not found.');if(!readable(m,sub))return fail(403,'This memorial space is private.');
  const rest=seg.slice(3).join('/');
  if(method==='GET'){if(!rest)return json(200,space(m,sub));if(rest==='photo')return blobResponse(await photoBlob(m));if(seg[3]==='notes')return seg[5]?fail(404,'Letter not found.'):json(200,{notes:(db.notes[m.id]?.[seg[4]]||[]).filter(n=>m.owner===sub||n.author===sub||m.lettersPublic!==false),nextCursor:null});if(seg[3]==='requests')return json(200,{state:'NONE',result:null});return fail(404,'Not found.');}
  const input=await body(init);
  if(rest==='flower'){if(m.owner===sub)return fail(403,'Owners arrange their own flowers.');m.flowerCount=(m.flowerCount||0)+1;return done(json(200,{ok:true,flowerCount:m.flowerCount}));}
  need();
  if(['settings','decor','first'].includes(rest)){if(m.owner!==sub)return fail(403,'Only the owner can change this.');if(rest==='settings'){m.lettersPublic=!!input.lettersPublic;m.visitorsAllowed=!!input.visitorsAllowed;}if(rest==='decor')m.decor={...defaultDecor(),...input.decor};if(rest==='first'){m.description=String(input.body||'').slice(0,500);m.updatedAt=uuid();}m.rev=uuid();return done(json(200,{ok:true}));}
  const [kind,verb,nid]=rest.replace(/^notes\//,'').split('/');if(!['owner','visitor'].includes(kind))return fail(404,'Unsupported record.');
  const list=((db.notes[m.id]??={})[kind]??=[]);
  if(verb==='create'){const at=Date.now(),n={id:at+'_'+uuid(),kind,author:sub,canDelete:true,visibility:input.visibility||'public',createdAt:iso(at),updatedAt:iso(at),body:String(input.body||'').slice(0,2000)};n.preview=n.body.slice(0,45);list.unshift(n);return done(json(200,{ok:true,note:n}));}
  if(verb==='delete'){const i=list.findIndex(n=>n.id===nid&&(n.author===sub||m.owner===sub));if(i>=0)list.splice(i,1);return done(json(200,{ok:true}));}
  return fail(404,'Unsupported record.');
 }
 if(p==='/api/channel'||p.startsWith('/api/starlight/'))return fail(404,'Not available in the review build.');
 // 로그인한 계정
 need();
 if(p==='/api/session')return json(200,{sub,isOperator:false,contract:'v006',capabilities:['theme2-private-spaces','anonymous-occupancy','idempotent-registration']});
 if(p==='/api/account/profile'){const pr=db.profiles[sub]||{};if(method==='PATCH'){const b=await body(init);if(typeof b.displayName==='string'&&b.displayName.trim())pr.displayName=b.displayName.trim().slice(0,30);db.profiles[sub]=pr;save(db);}return json(200,{sub,displayName:pr.displayName||'PG Reviewer',email:pr.email,role:'guardian',isAdmin:false,provider:'email',linkedProviders:['email']});}
 if(seg[1]==='account'&&seg[2]==='photos'&&method==='DELETE'){const m=mine(seg[3]);if(!m)return fail(404,'Memorial not found.');m.photo=null;m.photoRevision=null;m.updatedAt=uuid();await dropFile('memorial-photo:'+m.id).catch(()=>{});return done(json(200,{removed:true}));}
 if(seg[1]==='photos'&&seg[2]&&method==='GET'){const m=db.memorials.find(x=>x.id===seg[2]&&readable(x,sub));return blobResponse(await photoBlob(m));}
 if(p==='/api/memorials/mine')return json(200,{memorials:db.memorials.filter(m=>m.owner===sub&&active(m)).map(m=>present(m,sub,false)),nextCursor:null});
 if(p==='/api/memorials'&&method==='GET')return json(200,{memorials:db.memorials.filter(m=>active(m)&&readable(m,sub)).map(m=>present(m,sub,false)),nextCursor:null});
 if(p==='/api/memorials'&&method==='POST')return fail(409,'A new memorial space starts with checkout.','SEAT_CHECKOUT_REQUIRED');
 if(seg[1]==='memorials'&&seg[2]){
  const m=db.memorials.find(x=>x.id===seg[2]&&active(x));if(!m||!readable(m,sub))return fail(404,'Memorial not found.');
  if(method==='GET')return json(200,{memorial:present(m,sub,true)});
  if(m.owner!==sub)return fail(403,'Only the owner can change this.');
  if(method==='DELETE'){db.memorials.splice(db.memorials.indexOf(m),1);return done(json(200,{deleted:true}));}
  const f=await body(init),get=k=>f instanceof FormData?f.get(k):f[k];
  if(get('expectedVersion')&&get('expectedVersion')!==m.updatedAt)return fail(409,'Another change was saved first. Your input is kept.');
  const name=String(get('name')||'').trim();if(!name||name.length>40)return fail(422,'Enter a name (1-40 characters).');
  m.name=name;m.visibility=get('visibility')==='private'?'private':'public';m.description=String(get('description')??m.description??'').slice(0,500);const age=get('age');m.age=age===''||age==null?'':Number(age);
  const photo=get('photo');if(photo instanceof Blob&&photo.size){await putFile('memorial-photo:'+m.id,photo);m.photo='file';m.photoRevision=uuid().replace(/-/g,'').slice(0,24);}
  m.updatedAt=uuid();m.rev=uuid();const rid=get('requestId');if(rid)db.requests[rid]=m.id;
  return done(json(200,{memorial:present(m,sub,true)}));
 }
 if(seg[1]==='requests'&&seg[2]){const m=db.memorials.find(x=>x.id===db.requests[seg[2]]&&x.owner===sub);return json(200,m?{state:'COMMITTED',memorial:present(m,sub,true)}:{state:'NONE'});}
 if(p==='/api/legacy/mine')return json(200,{memorials:[],nextCursor:null});
 if(seg[1]==='operator')return fail(403,'Operator access is not available.');
 if(p==='/api/global/orders')return json(200,{orders:db.orders.filter(o=>o.owner===sub&&['REGISTERED','PAID'].includes(o.state)).map(o=>({id:o.id,orderName:o.orderName,amount:o.amount,currency:o.currency,status:'Paid (sample)',paidAt:o.paidAt,createdAt:o.createdAt}))});

 // 자리 이용권 결제 (본섭 seat-payments 와 같은 모양, 금액만 USD 2.90)
 if(seg[1]==='seat-payments'){
  const r=seg.slice(2).join('/');
  if(r==='capabilities')return json(200,{enabled:true,mode:'TEST',amount:PRICE,currency:CURRENCY,months:1,recurring:false,product:'SEAT_MONTH_SINGLE'});
  if(r==='holds')return json(200,{seatIds:[]});
  if(r==='pending'){const o=db.orders.filter(x=>x.owner===sub&&x.kind==='SEAT'&&x.state==='CREATED').pop();return json(200,o?checkout(o):{order:null});}
  if(r==='orders'&&method==='POST'){
   const f=await body(init),get=k=>f instanceof FormData?f.get(k):f[k],rid=String(get('requestId')||'');
   if(!/^[0-9a-f-]{36}$/i.test(rid))return fail(400,'Check the request number.');
   const again=db.orders.find(o=>o.owner===sub&&o.requestId===rid);if(again)return json(200,again.state==='CREATED'?checkout(again):{order:publicOrder(again)});
   const renew=get('action')==='RENEW';let o;
   if(renew){const m=mine(String(get('memorialId')||''));if(!m)return fail(404,'You can extend only your own memorial space.','OWNED_SEAT_REQUIRED');if(!active(m))return fail(409,'This pass has ended. Please register again.','SEAT_EXPIRED_REGISTER_AGAIN');o={action:'RENEW',seatId:m.seatId,memorialId:m.id,accessStartsAt:m.accessStartsAt,accessEndsAt:monthAfter(Math.max(Date.now(),m.accessEndsAt))};}
   else{const seatId=String(get('seatId')||'');if(!/^(T2-G\d{2}-W\d{2}-R\d-C\d{2}|T2-M[\w-]+|LH-M[\w-]+|LH-\d{2}-\d{3}|PT-[\w-]+|T3-[HM][\w-]+|CN-[\w-]+|JP-[\w-]+|SG-[\w-]+|IN-[\w-]+)$/.test(seatId))return fail(422,'This spot cannot be purchased.');if(db.memorials.some(m=>m.seatId===seatId&&active(m)))return fail(409,'This spot is already taken. Please choose another spot.','SEAT_OCCUPIED');if(!String(get('name')||'').trim())return fail(422,'Enter your pet\u2019s name and photo.','PHOTO_NAME_AGE_REQUIRED');o={action:'REGISTER',seatId,memorialId:null};}
   for(const x of db.orders)if(x.owner===sub&&x.kind==='SEAT'&&x.state==='CREATED'){x.state='CANCELED';x.canceledAt=Date.now();}
   o={...o,id:'psw_seat_'+uuid(),kind:'SEAT',owner:sub,requestId:rid,state:'CREATED',amount:PRICE,currency:CURRENCY,orderName:ORDER_NAME[o.action],customerKey:uuid(),createdAt:Date.now()};db.orders.push(o);
   return done(json(200,checkout(o)));
  }
  if(seg[2]==='orders'&&seg[3]){const o=db.orders.find(x=>x.id===seg[3]&&x.owner===sub);if(!o)return fail(404,'Order not found.');
   if(seg[4]==='cancel'){if(o.state==='CREATED'){o.state='CANCELED';o.canceledAt=Date.now();}return done(json(200,{order:publicOrder(o)}));}
   if(seg[4]==='confirm')return fail(409,'This review build is not connected to a payment gateway. No payment was made.','PAYMENT_GATEWAY_NOT_CONNECTED');
   return json(200,{order:publicOrder(o)});}
  if(seg[2]==='requests'&&seg[3]){const o=db.orders.find(x=>x.requestId===seg[3]&&x.owner===sub);return json(200,o?{state:o.state,order:publicOrder(o)}:{state:'NONE'});}
  return fail(404,'Not found.');
 }

 // 맞춤 장난감 (본섭 shop 과 같은 모양, 금액만 USD 2.90)
 if(seg[1]==='shop'){
  const r=seg.slice(2).join('/');
  if(r==='capabilities')return json(200,{inspection:{enabled:true,provider:'Review build (simulated check)',model:'review',policy:'toy-photo-20261111-v1',maxCalls:3,budgetWindow:'lifetime'},generation:{enabled:false,provider:'Tripo',model:'v3.1-20260211',creditsPerJob:30,maxJobs:1,budgetScope:'review',remaining:0,mode:'TRIPO'},product:{amount:PRICE,currency:CURRENCY},checkoutReady:true,paidOnly:true,reason:null,originalMaxBytes:3145728});
  if(r==='payments/capabilities')return json(200,{enabled:true,amount:PRICE,currency:CURRENCY,product:'CUSTOM_3D_TOY',recurring:false,mode:'TEST'});
  if(r==='privacy/notice')return json(200,{active:false,required:false});
  if(r==='privacy/ack')return json(200,{ok:true});
  if(r==='workshop')return json(200,{exhibit:null});
  if(r==='notifications')return json(200,{notifications:[]});
  if(seg[2]==='notifications')return json(200,{ok:true});
  if(r==='draft'){if(method==='PUT'){const b=await body(init);db.drafts[sub]={name:String(b.name||'').slice(0,60),memorialId:b.memorialId||null,displayConsent:!!b.displayConsent,photoSlots:Array.isArray(b.photoSlots)?b.photoSlots.slice(0,3):[null,null,null],photoIds:Array.isArray(b.photoIds)?b.photoIds.slice(0,3):[],...b.photoViews?{photoViews:b.photoViews}:{},...b.representativeOnly!=null?{representativeOnly:!!b.representativeOnly,representativeIndex:b.representativeIndex??0}:{}};return done(json(200,{draft:db.drafts[sub]}));}return json(200,{draft:db.drafts[sub]||null});}
  if((r==='photos/original'||r==='photos')&&method==='POST'){const b=await body(init),id=String(b.requestId||'');if(!/^[0-9a-f-]{36}$/i.test(id))return fail(400,'Check the request number.');if(!['image/jpeg','image/png'].includes(b.mime)||typeof b.dataBase64!=='string')return fail(422,'Use a JPEG or PNG photo.');const blob=b64Blob(b.dataBase64,b.mime);if(blob.size>3*1024*1024)return fail(413,'Use a photo of 3 MB or less.');await putFile('shop-photo:'+id,blob);if(r==='photos')db.photos[id]={owner:sub,mime:b.mime,originalId:b.originalId||null,inspection:null};return done(json(200,{photo:{id}}));}
  if(seg[2]==='photos'&&seg[3]){const ph=db.photos[seg[3]];if(!ph||ph.owner!==sub)return fail(404,'Photo not found.');
   if(seg[4]==='inspection'){if(method==='POST'){ph.inspection={status:'PASS',reasons:[],message:'The whole toy is visible. (Review build: the photo check is simulated.)',policy:'toy-photo-20261111-v1',model:'review',attempts:1,canRetry:false};save(db);}return json(200,{inspection:ph.inspection||{status:'NOT_CHECKED',reasons:[],message:'',policy:'toy-photo-20261111-v1',model:null,attempts:0,canRetry:false}});}
   if(method==='DELETE'){delete db.photos[seg[3]];await dropFile('shop-photo:'+seg[3]).catch(()=>{});return done(json(200,{deleted:true}));}
   return blobResponse(await getFile('shop-photo:'+seg[3]));}
  if(r==='payments/orders'&&method==='POST'){
   const b=await body(init),rid=String(b.requestId||'');if(!/^[0-9a-f-]{36}$/i.test(rid))return fail(400,'Check the request number.');
   const again=db.orders.find(o=>o.owner===sub&&o.requestId===rid);if(again)return json(200,again.state==='CREATED'?checkout(again):{order:publicOrder(again)});
   const name=String(b.name||'').trim();if(!name||name.length>60)return fail(422,'Enter a toy name (1-60 characters).');
   if(!mine(String(b.memorialId||'')))return fail(422,'Choose one of your memorial spaces for the toy.');
   const views=Array.isArray(b.views)?b.views:[];if(!views.length||views.length>3)return fail(422,'Add 1 to 3 photos.');
   if(views.some(v=>db.photos[v?.photoId]?.owner!==sub||db.photos[v.photoId].inspection?.status!=='PASS'))return fail(422,'Run the photo check on every photo first.');
   for(const x of db.orders)if(x.owner===sub&&x.kind==='TOY'&&x.state==='CREATED'){x.state='CANCELED';x.canceledAt=Date.now();}
   const o={id:'psw_toy_'+uuid(),kind:'TOY',owner:sub,requestId:rid,state:'CREATED',jobId:uuid(),memorialId:b.memorialId,amount:PRICE,currency:CURRENCY,orderName:ORDER_NAME.TOY,customerKey:uuid(),createdAt:Date.now()};db.orders.push(o);
   return done(json(200,checkout(o)));
  }
  if(seg[2]==='payments'&&seg[3]==='orders'&&seg[4]){const o=db.orders.find(x=>x.id===seg[4]&&x.owner===sub);if(!o)return fail(404,'Order not found.');if(seg[5]==='cancel'){if(o.state==='CREATED'){o.state='CANCELED';o.canceledAt=Date.now();}return done(json(200,{order:publicOrder(o)}));}return json(200,seg[5]==='checkout'&&o.state==='CREATED'?checkout(o):{order:publicOrder(o)});}
  if(r==='generation')return json(200,{jobs:db.jobs.filter(j=>j.owner===sub).map(({owner,...j})=>j)});
  if(seg[2]==='generation')return fail(409,'3D generation is not available in the review build.');
  if(r==='mine')return json(200,{toys:db.toys.filter(t=>t.owner===sub).map(({owner,sample,triangles,...t})=>({...t,canUse:true}))});
  if(seg[2]==='assets'&&seg[3]){const t=db.toys.find(x=>x.id===seg[3]&&x.owner===sub);if(!t)return fail(404,'Toy not found.');
   if(seg[4]==='web'&&seg[5]&&/^(entrance\.(json|bin)|texture-[a-f0-9]+\.(png|jpg))$/.test(seg[5])){const r2=await nativeFetch(new URL('toy/'+seg[5],SAMPLE));return r2.ok?new Response(await r2.blob(),{status:200,headers:{'Content-Type':r2.headers.get('Content-Type')||'application/octet-stream'}}):fail(404,'File not found.');}
   if(seg[4]==='model')return fail(404,'Model download is not available in the review build.');
   if(seg[4]==='placement'){if(method==='GET')return json(200,{placement:t.placement,committed:true});const b=await body(init),pl=t.placement,step=.03;
    if(Number.isInteger(b.expectedVersion)&&b.expectedVersion!==pl.version)return fail(409,'The toy was moved elsewhere. Please check again.');
    const a=b.action;if(a==='store')t.placement={status:'STORED',version:pl.version+1};else{if(a==='place'){const m=mine(String(b.memorialId||t.originMemorialId));if(!m)return fail(404,'Memorial not found.');Object.assign(pl,{status:'PLACED',layout:'forest-niche-v1',memorialId:m.id,seatId:m.seatId});pl.x??=-.15;pl.z??=-.12;pl.rotation??=0;pl.scale??=.2;}
     else if(pl.status!=='PLACED')return fail(409,'Place the toy first.');
     else if(a==='larger')pl.scale=Math.min(pl.scale*1.1,2);else if(a==='smaller')pl.scale=Math.max(pl.scale/1.1,.02);else if(a==='left')pl.x-=step;else if(a==='right')pl.x+=step;else if(a==='forward')pl.z+=step;else if(a==='backward')pl.z-=step;else if(a==='rotate')pl.rotation=(pl.rotation+15)%360;else if(a==='reset'){pl.x=-.15;pl.z=-.12;pl.rotation=0;}else return fail(422,'Unsupported action.');
     pl.version++;}
    return done(json(200,{placement:t.placement}));}
   return fail(404,'Not found.');}
  return fail(404,'Shop route not found.');
 }
 return fail(404,'Not found.');
}

// fetch 가로채기: API 주소(global-review.invalid)로 가는 요청만 여기서 답하고 나머지는 그대로 보냄
window.fetch=async function globalReviewFetch(input,init={}){
 let url;try{url=new URL(typeof input==='string'?input:input?.url||String(input),location.href);}catch{return nativeFetch(input,init);}
 if(url.origin===location.origin&&url.pathname.startsWith('/__localdb/'))return new Response(JSON.stringify({error:'Not available in the review build.'}),{status:404,headers:{'content-type':'application/json'}}); // 국내 미리보기용 주소는 본섭에 묻지 않고 바로 답함
 if(url.origin!=='https://global-review.invalid')return nativeFetch(input,init);
 if(init?.signal?.aborted)throw init.signal.reason||new DOMException('Aborted','AbortError');
 const method=String(init?.method||input?.method||'GET').toUpperCase();
 await new Promise(r=>setTimeout(r,60));
 try{return await route(method,url,init||{});}catch(e){if(e instanceof Response)return e;console.warn('[global review api]',method,url.pathname,e);return fail(500,'Review build error. Please try again.');}
};
window.__pswGlobalReview=true;
