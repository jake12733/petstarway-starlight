// 2026-12-31 대표: 자리 등록이 끝나는 즉시 등록 사진을 도미니온 오브젝트(우리 RunPod 3D 서버)에 보내 아이 3D 모습을 만들고, 노을 언덕에 들어가면 그 모습으로 나오게
// 연결 정보는 장난감 만들기와 같은 것(이 기기의 dobj.cfg)만 씀. 만든 모델은 이 브라우저 IndexedDB 에만 둠
// shortcut: 서버(본섭 Lambda)가 대신 만드는 길은 아직 없음. 본섭 손님 모두에게 주려면 서버에 같은 요청을 붙이고 S3 에 저장해야 함
import {dobjCfg,makeDobjToy} from './dobj-toy.js?v=20261231dobj7';
const EV='petstarway-pet3d',jobs=new Map();
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('petstarway-dobj-pets',1);r.onupgradeneeded=()=>r.result.createObjectStore('pets',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function db(op,arg){const d=await open();return new Promise((ok,no)=>{const st=d.transaction('pets',op==='put'?'readwrite':'readonly').objectStore('pets'),q=op==='put'?st.put(arg):st.getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
const tell=(rec,stage='')=>window.dispatchEvent(new CustomEvent(EV,{detail:{id:rec.id,name:rec.name,state:rec.state,stage}}));
let client=null;
// 등록 사진 → 도미니온 오브젝트 → GLB. 같은 아이를 두 번 동시에 만들지 않음
export function requestPetModel(card){
 if(!client||!card?.memorialId||!card.photoKey||!dobjCfg()||jobs.has(card.memorialId))return jobs.get(card?.memorialId)||null;
 const base={id:card.memorialId,seatId:card.id,name:card.name||'',photoRevision:card.photoRevision||'',at:Date.now()};
 const job=(async()=>{
  try{
   await db('put',{...base,state:'making'});tell({...base,state:'making'});
   const item=await client.photo(card.id,{high:true});if(!item?.photo)throw Error('등록 사진을 받지 못했어요.');
   const glb=await makeDobjToy([await(await fetch(item.photo)).blob()],(s)=>tell({...base,state:'making'},s));
   const rec={...base,state:'done',glb,doneAt:Date.now()};await db('put',rec);tell(rec);return rec;
  }catch(e){const rec={...base,state:'failed',err:String(e?.message||e)};await db('put',rec).catch(()=>{});tell(rec);console.warn('[pet3d]',e);return rec;}
  finally{jobs.delete(card.memorialId);}
 })();
 jobs.set(card.memorialId,job);return job;
}
// 자리 등록(바로 등록 · 결제 뒤 등록 · 미리보기 결제 모두 client.onCommit 을 지남)에 한 번 끼움
export async function installPetModelHook(){
 if(client)return;const m=await import('./local-demo.js');client=m.client;
 const prev=client.onCommit;client.onCommit=(card)=>{prev(card);if(card?.owner)requestPetModel(card);};
}
// 노을 언덕 입장: 이름이 같은 내 아이 → 가장 최근에 만든 아이. 없고 연결돼 있으면 지금 만들기 시작
export async function myPetModel(name=''){
 const nm=String(name).trim(),all=(await db('all').catch(()=>[])).filter((r)=>r.state!=='failed'||jobs.has(r.id));
 const pick=(rs)=>rs.find((r)=>nm&&r.name===nm)||rs.sort((a,b)=>(b.doneAt||b.at)-(a.doneAt||a.at))[0];
 const done=pick(all.filter((r)=>r.state==='done'&&r.glb)),making=pick(all.filter((r)=>r.state==='making'&&jobs.has(r.id)));
 if(done&&!(making&&nm&&making.name===nm&&done.name!==nm))return{state:'done',id:done.id,name:done.name,url:URL.createObjectURL(done.glb)};
 if(making)return{state:'making',id:making.id,name:making.name};
 const failedNow=new Set((await db('all').catch(()=>[])).filter((r)=>r.state==='failed'&&Date.now()-r.at<10*60e3).map((r)=>r.id));   // 막 실패한 아이는 10분 동안 다시 맡기지 않음(헛돈 방지)
 const mine=client?[...client.records.values()].filter((c)=>c.owner&&c.photoKey&&!failedNow.has(c.memorialId)):[],card=mine.find((c)=>nm&&c.name===nm)||mine[0];
 if(card&&requestPetModel(card))return{state:'making',id:card.memorialId,name:card.name};
 return null;
}
export const PET3D_EVENT=EV;
