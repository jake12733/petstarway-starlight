import {sweepPrivateBrowser,allowPrivateDraftWrites} from './privacy-browser.js';
void sweepPrivateBrowser();
import {OccupancyState,OccupancyPoller} from './occupancy-state.js';
import {AccountClient} from './account-client.js?v=20261204op1';
import {deployment,readSession,clearSession,createLogin} from './account-auth.js';
import {startSeatPayment} from './seat-payment.js';
import {authenticationProvider} from './login-sheet.js';
import {ENTRY,connectionLabel} from './deployment.js';
import {readLaunchAccess} from './launch-access.js';
export const CONNECTION_MESSAGE='서버 저장이 확인된 뒤에 자리 등록이 완료됩니다.';
export const publicRecords=new Map(),occupancy=new OccupancyState();
export const connection=deployment;
export const development=deployment.development===true&&new URLSearchParams(location.search).get('dev')==='1';
let poller,authRefresh,loginRedirecting=false;
const occupancyEvent=()=>window.dispatchEvent(new Event('petstarway-occupancy'));
export const client=new AccountClient({base:deployment.apiBase||'/__unconnected',writeBase:deployment.writeApiBase||'',onCommit:card=>{occupancy.confirm(card.id,true);occupancyEvent();},onDelete:id=>{occupancy.confirm(id,false);occupancyEvent();},token:()=>deployment.mode==='cognito'?readSession(sessionStorage)?.accessToken:null,onClear:()=>window.dispatchEvent(new Event('petstarway-account-clear'))});
export const localRecords=client.records,occupiedIds=occupancy.confirmedOccupied;
export async function openDemo(){
 document.getElementById('connectionStatus').textContent=connectionLabel(deployment);
 document.body.classList.toggle('development',development);
 for(const e of document.querySelectorAll('[data-development]'))e.hidden=!development;
 if(!occupancy.ids.length)occupancy.initialize(await(await fetch('occupancy-ids.json',{signal:AbortSignal.timeout(10000)})).json());
 if(deployment.mode==='disconnected'){occupancy.failure='계정·저장 서버 연결 준비 중입니다. 등록 여부는 아직 확인되지 않았어요.';occupancyEvent();return localRecords;}
 poller=new OccupancyPoller(occupancy,{url:client.base+'/api/occupancy?themeId=theme2',onChange:occupancyEvent});await poller.refresh();
 /* 자리 현황 갱신: 10~15초 간격(사람마다 조금씩 어긋나게), 서버 쪽은 1.5초 캐시 (2026-12-14 성능 2단계) */let timer=0;const tick=()=>{timer=setTimeout(()=>{if(!document.hidden)poller.refresh();tick();},10000+Math.floor(Math.random()*5000));};tick();window.addEventListener('pagehide',()=>clearTimeout(timer));window.addEventListener('pageshow',e=>{if(!e.persisted)return;clearTimeout(timer);poller.refresh();tick();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){poller.refresh();revalidateAccount();}});window.addEventListener('focus',()=>revalidateAccount());
 const savedSess=deployment.mode==="cognito"?readSession(sessionStorage):null;if(deployment.mode==="cognito"&&!savedSess)return localRecords;if(savedSess?.profile?.sub){client.identity(savedSess.profile.sub);client.verified=true;}
 try{await client.session();}catch(e){window.__openDemoSessionErr=String(e?.message||e);return localRecords;}try{await client.refresh();}catch(e){console.warn("openDemo refresh:",e);}if(deployment.mode==='local-db'&&new URLSearchParams(location.search).has('previewPay'))import('./preview-seat-pay.js').then((m)=>m.finishPreviewPay(client)).catch(()=>{});return localRecords;
}
export async function hydratePhoto(id){return client.photo(id);}
export async function saveDemo(item){if(!client.records.get(item.id)?.owner){const p=await readLaunchAccess(client);if(p.seatCheckout===true){if(!p.canRegister)throw Error('SEAT_CHECKOUT_DISABLED');return startSeatPayment(client,item);}if(p.canRegister!==true||p.automaticBilling!==false)throw Error('출시 일정을 확인해주세요. 사진과 입력은 유지됩니다.');if(deployment.mode==='local-db'){const {previewSeatPay}=await import('./preview-seat-pay.js');return previewSeatPay(client,item);}}return client.save(item);}
export async function login(account,{provider=null,returnTo=ENTRY+'?mine=1',shouldContinue=()=>true}={}){
 if(deployment.mode==='local-fixture'){
  if(!development)throw Error('검수 계정은 개발 모드에서만 사용할 수 있습니다.');
  allowPrivateDraftWrites();client.identity(null);const r=await fetch(client.base+'/__test/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({account})});if(!r.ok)throw Error('로컬 검수 로그인 실패');
  await client.session();await client.refresh();window.dispatchEvent(new Event('petstarway-account-ready'));
 }else if(deployment.mode==='cognito'){loginRedirecting=true;try{clearSession(sessionStorage);const url=await createLogin(sessionStorage,returnTo,Date.now(),authenticationProvider(provider));if(shouldContinue()){location.assign(url);return true;}else{loginRedirecting=false;clearSession(sessionStorage);return false;}}catch(e){loginRedirecting=false;throw e;}}
 else throw Error('실제 계정 연결 준비 중입니다. 연결되면 이 화면에서 로그인할 수 있습니다.');
}
export async function completeLocalDbLogin(){
 if(deployment.mode!=='local-db')throw Error('로컬 DB 모드가 아닙니다.');
 allowPrivateDraftWrites();client.identity(null);
 await client.session();await client.refresh();window.dispatchEvent(new Event('petstarway-account-ready'));
}
export async function logout({switchAccount=false}={}){
 await sweepPrivateBrowser({logout:true});client.identity(null);clearSession(sessionStorage);sessionStorage.removeItem('petstarway.v012.registrationDraft');sessionStorage.removeItem('petstarway.v012.pending');
 try{localStorage.setItem('petstarway.logoutNotice',String(Date.now())+'-'+Math.random());}catch{}
 if(deployment.mode==='local-fixture')await fetch(client.base+'/__test/logout',{method:'POST'});
 else if(deployment.mode==='local-db')await fetch(client.base+'/auth/logout',{method:'POST',credentials:'same-origin'});
 else if(deployment.mode==='cognito'){if(!switchAccount)sessionStorage.removeItem('petstarway.accountSwitch');const url=new URL('/logout',deployment.cognito.domain);url.search=new URLSearchParams({client_id:deployment.cognito.clientId,logout_uri:deployment.cognito.logoutUri});location.assign(url.href);}
 window.dispatchEvent(new Event('petstarway-account-ready'));
}
window.addEventListener('storage',e=>{if(e.key==='petstarway.logoutNotice'&&e.newValue){clearSession(sessionStorage);client.identity(null);sessionStorage.removeItem('petstarway.v012.registrationDraft');sessionStorage.removeItem('petstarway.v012.pending');window.dispatchEvent(new Event('petstarway-account-ready'));}});
export async function refreshOccupancy(){if(poller)await poller.refresh();}
export async function testOccupancyFailure(){throw Error('서버 연결 끊김 검수는 별도 자동 시험에서 수행합니다.');}
// (2026-12-15 점검) 창 포커스마다 다시 확인할 때, 계정·자리 기록이 실제로 바뀌었는지 비교 → 바뀐 때만 '새로 불러왔습니다' 알림
function accountSignature(){try{return (client.sub||'')+'|'+[...client.records].map(([k,v])=>k+':'+(v?.owner?1:0)+':'+(v?.updatedAt||v?.version||v?.photo||'')).sort().join(',');}catch{return String(Math.random());}}
export function revalidateAccount(){
 if(loginRedirecting)return;
 if(deployment.mode==='disconnected'||!poller||deployment.mode==='cognito'&&!readSession(sessionStorage)){if(client.sub)client.identity(null);return;}
 if(authRefresh)return authRefresh;client.verified=false;window.dispatchEvent(new Event('petstarway-account-pending'));
 const before=accountSignature();
 authRefresh=(async()=>{try{await client.session();client.verified=false;await client.refresh();client.verified=true;}catch{client.verified=false;}finally{authRefresh=null;window.dispatchEvent(new CustomEvent('petstarway-account-ready',{detail:{changed:accountSignature()!==before,revalidate:true}}));}})();return authRefresh;
}
