// 2026-12-31 대표: 자리 등록이 끝나는 즉시 등록 사진을 도미니온 오브젝트(우리 RunPod 3D 서버)에 보내 아이 3D 모습을 만들고, 노을 언덕에 들어가면 그 모습으로 나오게
// 연결 정보는 장난감 만들기와 같은 것(이 기기의 dobj.cfg)만 씀. 만든 모델은 이 브라우저 IndexedDB 에만 둠
// 2027-01-01 대표 '모든 손님': 이 기기에 연결 정보가 없으면 본섭 아이 3D 서버(petstarway-pet3d Lambda)가 대신 만들고 S3 · DB 에 둠. 손님은 로그인만 하면 됨(본섭 화면에서만)
import {dobjCfg,makeDobjToy} from './dobj-toy.js?v=20270101dobj9';
const PET3D='https://i734aiuc5wdnjp7pvxm3bvyx4q0aucke.lambda-url.ap-northeast-2.on.aws',viaServer=()=>!dobjCfg()&&location.origin==='https://petstarway.com';
const EV='petstarway-pet3d',jobs=new Map(),waits=new Map();
// 2027-01-01 대표 'RunPod 비용 1~4번 적용': 3) 자리 등록 직후 미리 만드는 아이는 10분 칸(정각·10분·20분…)에 모아 보냄 → 그 칸에 온 아이들을 그래픽카드 한 번 켜서 줄줄이 만듦(켜는 값 나눠 냄). 지금 기다리는 사람(노을 언덕 입장)은 바로
// shortcut: 칸을 기다리는 동안 창을 닫으면 그 요청은 빠짐(노을 언덕에 들어올 때 바로 만듦), 모든 손님에게 주려면 본섭 서버에 같은 칸 모으기를 붙여야 함
const SLOT=10*60e3,slotWait=(id)=>new Promise((ok)=>{const go=()=>{clearTimeout(tm);waits.delete(id);ok();},tm=setTimeout(go,SLOT-Date.now()%SLOT+Math.random()*3e3);waits.set(id,go);});
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('petstarway-dobj-pets',1);r.onupgradeneeded=()=>r.result.createObjectStore('pets',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
async function db(op,arg){const d=await open();return new Promise((ok,no)=>{const st=d.transaction('pets',op==='put'?'readwrite':'readonly').objectStore('pets'),q=op==='put'?st.put(arg):st.getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
const tell=(rec,stage='')=>window.dispatchEvent(new CustomEvent(EV,{detail:{id:rec.id,name:rec.name,state:rec.state,stage}}));
let client=null;
// 잘린 사진(가슴·다리에서 잘림)으로 만든 3D 는 바닥이 칼로 자른 듯 평평함: 아래 4% 안의 아래 보는 면 넓이 / 바닥 넓이 (TRELLIS 로 잰 값: 가슴에서 잘린 사진 0.94, 채운 전신 0.06)
async function cutBottom(glb){
 const {GLTFLoader}=await import('./gltf-loader.js?v=20261211pf2'),g=await new Promise(async(ok,no)=>new GLTFLoader().parse(await glb.arrayBuffer(),'',ok,no));
 g.scene.updateMatrixWorld(true);const tris=[];let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
 g.scene.traverse((o)=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index,e=o.matrixWorld.elements,n=ix?ix.count:p.count,v=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];v.push(w);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],w[k]);hi[k]=Math.max(hi[k],w[k]);}}
  for(let i=0;i<n;i+=3)tris.push([v[ix?ix.getX(i):i],v[ix?ix.getX(i+1):i+1],v[ix?ix.getX(i+2):i+2]]);});
 const y0=lo[1]+(hi[1]-lo[1])*0.04;let down=0;
 for(const [a,b,c] of tris){if(a[1]>y0||b[1]>y0||c[1]>y0)continue;const ny=(c[0]-a[0])*(b[2]-a[2])-(c[2]-a[2])*(b[0]-a[0]);if(ny<0)down-=ny/2;}   // (b-a)x(c-a) 의 y
 return down/Math.max(1e-6,(hi[0]-lo[0])*(hi[2]-lo[2]));
}
// 서버가 만들 때: 5초마다 물어 다 되면 받음. 같은 사진 한 번만 · 실패 한 번 다시 · 하루 상한은 서버가 지킴. 잘렸으면 이어 그리기를 한 번 더 맡김
async function serverPet(memorialId,stage){
 const auth=async()=>({Authorization:'Bearer '+await client.token()});
 const until=async(body)=>{for(let k=0;k<120;k++){const r=await fetch(PET3D+'/pet3d',{method:'POST',headers:{...await auth(),'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
  if(r.ok&&j.state!=='making')return j;if(r.status===401||r.status===429)throw Object.assign(Error(j.error||'나중에 다시'),{later:true});if(!r.ok&&!j.retryable)throw Error(j.error||'아이 3D 서버 '+r.status);stage(j.progress!=null?'만드는 중 '+j.progress+'%':'만드는 중');await new Promise((ok)=>setTimeout(ok,5000));}throw Error('아이 3D 가 너무 오래 걸려요.');};
 const get=async()=>{const r=await fetch(PET3D+'/pet3d/glb?memorialId='+memorialId,{headers:await auth()});if(!r.ok)throw Error('아이 3D 를 받지 못했어요.');return r.blob();};
 let s=await until({memorialId});if(s.state==='failed')throw Error('아이 3D 를 만들지 못했어요.');let glb=await get(),cut=0;
 if(!s.fillTried){try{cut=await cutBottom(glb);if(cut>=0.15){stage('잘린 사진 이어 그리는 중');s=await until({memorialId,fill:true});if(s.filled)glb=await get();}}catch(e){console.warn('[pet3d] fill',e);}}
 return{glb,cut:Math.round(cut*1000)/1000,filled:!!s.filled};
}
// 등록 사진 → 도미니온 오브젝트 → GLB. 같은 아이를 두 번 동시에 만들지 않음
export function requestPetModel(card,{now=false}={}){
 if(!client||!card?.memorialId||!card.photoKey||!(dobjCfg()||viaServer())||jobs.has(card.memorialId))return jobs.get(card?.memorialId)||null;
 const base={id:card.memorialId,seatId:card.id,name:card.name||'',photoRevision:card.photoRevision||card.photoKey||'',at:Date.now()};
 const job=(async()=>{
  try{
   const old=(await db('all').catch(()=>[])).find((r)=>r.id===base.id&&r.photoRevision===base.photoRevision&&(r.state==='done'&&r.glb||r.state==='failed'));   // 4) 같은 사진은 한 번만(헛돈 방지)
   if(old){tell(old);return old;}
   await db('put',{...base,state:'making'});tell({...base,state:'making'});
   if(!now)await slotWait(base.id);
   if(viaServer()){const rec={...base,...await serverPet(card.memorialId,(s)=>tell({...base,state:'making'},s)),state:'done',yaw:0,doneAt:Date.now()};await db('put',rec);tell(rec);return rec;}
   const item=await client.photo(card.id,{high:true});if(!item?.photo)throw Error('등록 사진을 받지 못했어요.');
   const photo=await(await fetch(item.photo)).blob(),stage=(s)=>tell({...base,state:'making'},s);const T3={faces:100000,tune:{engine:'trellis'},pet:true};let glb,cut=0,filled=false;
   try{glb=await makeDobjToy([photo],stage,T3);}catch(e){console.warn('[pet3d] retry',e);stage('한 번 더 만드는 중');glb=await makeDobjToy([photo],stage,T3);}   // 4) 실패하면 딱 한 번만 다시
   // 2026-12-31 대표 '사진이 잘려 있으면 자연스럽게 만들어서 넣어': 잘렸으면 서버가 아래쪽(몸·다리)을 원 사진에 이어 그린 뒤 다시 만듦. 원 사진 부분은 그대로. 실패하면 처음 것을 씀.
   // 3D 는 TRELLIS 로: 사진 1장용 Pixal3D 는 앞 사진만으로 깊이를 짐작해 몸이 짧고 굽었음(대표 '기형아 같음'). TRELLIS 는 몸 비율이 자연스럽고 앞이 +Z 라 yaw 0
   try{cut=await cutBottom(glb);if(cut>=0.15){stage('잘린 사진 이어 그리는 중');glb=await makeDobjToy([photo],stage,{...T3,fill:{bottom:0.8},fill_pet:'pet'});filled=true;}}catch(e){console.warn('[pet3d] fill',e);}
   const rec={...base,state:'done',glb,yaw:0,cut:Math.round(cut*1000)/1000,filled,doneAt:Date.now()};await db('put',rec);tell(rec);return rec;
  }catch(e){const rec={...base,state:'failed',err:String(e?.message||e)};if(!e?.later)await db('put',rec).catch(()=>{});tell(rec);console.warn('[pet3d]',e);return rec;}   // 로그인 만료 · 하루 상한은 실패로 남기지 않음(다음에 다시)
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
 if(done&&!(making&&nm&&making.name===nm&&done.name!==nm))return{state:'done',id:done.id,name:done.name,url:URL.createObjectURL(done.glb),yaw:done.yaw??Math.PI/2};
 if(making){waits.get(making.id)?.();return{state:'making',id:making.id,name:making.name};}   // 노을 언덕에서 기다리는 중이면 칸을 기다리지 않고 바로
 const failedNow=new Set((await db('all').catch(()=>[])).filter((r)=>r.state==='failed').map((r)=>r.id+'|'+r.photoRevision));   // 두 번 실패한 사진은 다시 맡기지 않음(사진을 바꾸면 다시)
 const mine=client?[...client.records.values()].filter((c)=>c.owner&&c.photoKey&&!failedNow.has(c.memorialId+'|'+(c.photoRevision||c.photoKey||''))):[],card=mine.find((c)=>nm&&c.name===nm)||mine[0];
 if(card&&requestPetModel(card,{now:true}))return{state:'making',id:card.memorialId,name:card.name};
 return null;
}
export const PET3D_EVENT=EV;
