// 2026-12-29 대표: 장난감 만들기를 도미니온 오브젝트(우리 RunPod 3D 서버)로 바로 (미리보기 전용, 본섭은 서버가 만듦)
// 연결 정보는 이 기기의 도미니온 오브젝트 앱이 저장한 것만 읽음(localStorage dobj.cfg, 같은 jake12733.github.io). 키는 파일에 넣지 않음
// 만든 장난감은 이 브라우저 IndexedDB 에만 둠
const API='https://api.runpod.ai/v2/',쉬기=ms=>new Promise(r=>setTimeout(r,ms));
export const dobjCfg=()=>{try{const c=JSON.parse(localStorage.getItem('dobj.cfg')||'{}');return c.endpoint&&c.key?c:null;}catch{return null;}};
// 사진(Blob) → 긴 변 2048px JPEG base64 (오브젝트 앱과 같게). 2026-12-30: 1024 → 2048, 장난감이 사진의 절반만 차지해도 글씨·결이 살아남음(시간은 같음)
async function dobjImage(blob){const bm=await createImageBitmap(blob),k=Math.min(1,2048/Math.max(bm.width,bm.height)),c=Object.assign(document.createElement('canvas'),{width:Math.round(bm.width*k),height:Math.round(bm.height*k)}),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(bm,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92).split(',')[1];}
// 사진 파일에 적힌 렌즈(EXIF 35mm 환산 초점거리 mm). 없거나 디지털 줌이면 0: 서버가 사진만 보고 화각을 어림함 (오브젝트 앱과 같은 함수)
export async function lens35(blob){try{const v=new DataView(await blob.slice(0,131072).arrayBuffer());for(let i=2;v.getUint8(i)===255;i+=2+v.getUint16(i+2))if(v.getUint16(i)===0xFFE1&&v.getUint32(i+4)===0x45786966){
 const t=i+10,le=v.getUint16(t)===0x4949,u16=o=>v.getUint16(o,le),u32=o=>v.getUint32(o,le),at=(d,id)=>{for(let k=0;k<u16(d);k++)if(u16(d+2+k*12)===id)return d+10+k*12;return 0;};
 const e=at(t+u32(t+4),0x8769),d=e&&t+u32(e),f=d&&at(d,0xA405),z=d&&at(d,0xA404),r=z&&t+u32(z);return f&&!(r&&u32(r)>u32(r+4)*1.05)?u16(f):0;}}catch{}return 0;}
// blobs[0] 앞 사진, 나머지는 같은 장난감의 옆·뒤. 돌려줌: GLB Blob
export async function makeDobjToy(blobs,onStage=()=>{}){
 const c=dobjCfg();if(!c)throw Error('이 기기에 도미니온 오브젝트 연결이 없어요.');
 const rp=async(p,body)=>{const r=await fetch(API+c.endpoint+p,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+c.key,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error('3D 서버 응답 '+r.status+(r.status===401?' (도미니온 오브젝트 키 확인)':''));return r.json();};
 const images=[];for(const b of blobs)images.push(await dobjImage(b));
 const {id}=await rp('/run',{input:{mode:'model',image:images[0],views:images.slice(1),f35:await lens35(blobs[0]),quality:'fast',faces:50000,pack:'meshopt'}}),t0=Date.now(),parts=[];let info=null,n=1;   // n: 한 번에 몇 개씩 묻나. 결과가 나오면(info) 조각(1MB)을 한꺼번에 받음: 차례로 받으면 하나에 2초씩
 const ask=async()=>{for(let k=0;;k++)try{return await rp('/stream/'+id);}catch(e){if(k>=5)throw e;await 쉬기(1500*(k+1));}};   // 망이 잠깐 끊겨도 몇 번 다시 물음
 for(;;){
  if(Date.now()-t0>15*60e3){rp('/cancel/'+id,{}).catch(()=>{});throw Error('3D 제작이 15분을 넘겨 멈췄어요.');}
  const rs=await Promise.all(Array.from({length:n},ask)),got=rs.flatMap(s=>s.stream||[]),end=rs.map(s=>s.status).find(s=>['COMPLETED','FAILED','CANCELLED','TIMED_OUT'].includes(s));
  if(rs[0].status==='IN_QUEUE')onStage(Date.now()-t0>8000?'3D 서버 깨우는 중 (처음 30초~1분)':'차례 기다리는 중');
  for(const it of got){const o=it.output;if(o?.type==='error')throw Error(o.message);if(o?.type==='stage')onStage(o.name+(o.p!=null?' '+Math.round(o.p*100)+'%':''));if(o?.type==='info'){info=o;n=Math.min(8,o.parts||8);onStage('장난감 가져오는 중');}if(o?.type==='glb')parts[o.i]=o.data;}
  if(info&&parts.filter(Boolean).length===info.parts)break;   // 조각이 다 모이면 끝 표시를 기다리지 않음
  if(end&&end!=='COMPLETED')throw Error('3D 제작이 멈췄어요: '+end);
  if(!got.length){if(end)break;await 쉬기(n>1?300:1200);}
 }
 if(!info||parts.filter(Boolean).length!==info.parts)throw Error('3D 모델을 다 받지 못했어요. 다시 시도해 주세요.');
 return new Blob([Uint8Array.from(atob(parts.join('')),ch=>ch.charCodeAt(0))],{type:'model/gltf-binary'});
}
// 사진을 고르는 순간 3D 서버를 미리 깨움(처음 켜지는 30초~1분을 사진 고르는 동안 보냄). 2분에 한 번만
let warmAt=0;export function dobjWarm(){const c=dobjCfg();if(!c||Date.now()-warmAt<120e3)return;warmAt=Date.now();fetch(API+c.endpoint+'/run',{method:'POST',headers:{Authorization:'Bearer '+c.key,'Content-Type':'application/json'},body:JSON.stringify({input:{mode:'warm'}})}).catch(()=>{});}
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('petstarway-dobj-toys',1);r.onupgradeneeded=()=>r.result.createObjectStore('toys',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
// op: 'all' | 'get'(id) | 'put'(기록)
export async function dobjToys(op='all',arg){const d=await open();return new Promise((ok,no)=>{const st=d.transaction('toys',op==='put'?'readwrite':'readonly').objectStore('toys'),q=op==='put'?st.put(arg):op==='get'?st.get(arg):st.getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}
