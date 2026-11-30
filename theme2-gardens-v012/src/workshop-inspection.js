import {confirmPhotoTransfer} from './privacy-notice.js?v=mx378twb';
// Uses authenticated private photo IDs only; cannot submit a client verdict.
export function workshopInspection({form,api,client,state,capabilities}){
 const panel=document.createElement('section');panel.className='ws-photo-guidance';panel.setAttribute('aria-label','장난감 사진 검사');
 form.querySelector('.ws-photos').after(panel);
 let revision=0;
 const labels={NOT_CHECKED:'검사 전',CHECKING:'검사 중',PASS:'검사 통과',RETAKE:'사진 교체·재촬영 필요',REVIEW_REQUIRED:'선명한 사진으로 교체 필요',ERROR:'검사 연결 확인 필요',UNKNOWN:'이전 검사 응답 확인 필요',UNAVAILABLE:'사진 검사 AI 연결 준비 중'};
 async function render(){
  const mark=++revision,owner=client.sub,ids=[...(state()?.photoSlots||[])];panel.replaceChildren();
  const title=document.createElement('h3');title.textContent='제작 전 사진 검사';panel.append(title);
  if(!ids.some(Boolean)){const p=document.createElement('p');p.textContent='사진을 저장하면 장난감 전체가 보이는지 검사할 수 있어요.';panel.append(p);return;}
  if(!capabilities()?.inspection?.enabled){const p=document.createElement('p');p.textContent=capabilities()?.testReadiness?.message||'사진은 저장돼 있어요. 사진 검사 AI 연결을 준비 중이며, 검사 통과나 제작 완료로 처리하지 않습니다.';panel.append(p);return;}
  for(let i=0;i<ids.length;i++){
   const id=ids[i];if(!id)continue;const row=document.createElement('p'),button=document.createElement('button');row.textContent='사진 '+(i+1)+' · 확인 중';button.type='button';button.textContent='사진 검사';button.className='ws-secondary';panel.append(row,button);
   let lastInspection=null;
   try{const {inspection}=await api('/photos/'+id+'/inspection');if(mark!==revision||owner!==client.sub)return;lastInspection=inspection;
    row.textContent='사진 '+(i+1)+' · '+(labels[inspection.status]||'검사 확인 중')+' — '+(inspection.message||'');
    button.hidden=['PASS','CHECKING','UNKNOWN'].includes(inspection.status)||inspection.status==='ERROR'&&!inspection.canRetry;
    if(inspection.canRetry)button.textContent='사진 검사 다시 시도 · 1회';
   }catch{row.textContent='사진 '+(i+1)+' · 검사 상태 조회 실패. 사진은 보존돼 있어요.';}
   let retryRequest=null;
   button.onclick=async()=>{button.disabled=true;try{await confirmPhotoTransfer(client,'inspection');const input=lastInspection?.canRetry?(retryRequest??={retry:true,expectedAttempt:lastInspection.attempts,requestId:crypto.randomUUID()}):{};await api('/photos/'+id+'/inspection','POST',input);if(mark===revision&&owner===client.sub)await render();}catch(e){if(owner===client.sub)row.textContent=e.message+' 사진은 보존됩니다.';}finally{button.disabled=false;}};
  }
 }
 window.addEventListener('petstarway-account-clear',()=>{revision++;panel.replaceChildren();});
 return{render};
}
