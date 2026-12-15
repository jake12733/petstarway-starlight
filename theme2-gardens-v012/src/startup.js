import './gh-pages-backend.js?v=20261215bh1506';
// Runs before the application module graph, including import/config failures.
const box=document.getElementById('loading'),stageText=document.getElementById('loadingStageText'),barFill=document.getElementById('loadingBarFill');let stage='MODULES',finished=false;
const labels={MODULES:'화면 코드를 불러옵니다…',ACCOUNT:'계정 연결을 확인합니다…',LAYOUT:'정원 배치를 준비합니다…',CHERRY:'중앙 벚꽃 모델을 준비합니다…',FOREST:'숲 모델을 준비합니다…',BUILD:'정원 화면을 구성합니다…'};
const progress={MODULES:18,ACCOUNT:34,LAYOUT:52,CHERRY:70,FOREST:86,BUILD:96};
window.addEventListener('petstarway-startup-stage',e=>{if(finished)return;stage=e.detail;if(stageText)stageText.textContent=labels[stage]||labels.BUILD;else if(box)box.textContent=labels[stage]||labels.BUILD;if(barFill)barFill.style.width=(progress[stage]||92)+'%';});
function fail(e){
 if(finished)return;
 if(document.body.classList.contains('scene-ready')||window.__renderFrameCount>0){finished=true;clearTimeout(timer);box?.remove();return;}
 finished=true;clearTimeout(timer);
 try{
  const rk='petstarway_startup_autoretry_v1';
  if(!sessionStorage.getItem(rk)){sessionStorage.setItem(rk,'1');location.reload();return;}
 }catch{}
 if(!box?.isConnected)return;
 box.hidden=false;box.replaceChildren();box.setAttribute('role','status');
 const card=document.createElement('div');card.className='sl-load-card';
 const title=document.createElement('p');title.className='sl-load-title';title.textContent='별빛 숲으로 연결하고 있어요';
 const detail=document.createElement('p');detail.className='sl-load-caption';detail.textContent='네트워크 상태를 확인한 뒤 아래 버튼을 눌러 다시 입장해 주세요.';
 const retry=document.createElement('button');retry.type='button';retry.className='sl-dock-btn';retry.style.marginTop='14px';retry.textContent='✨ 다시 입장하기';retry.onclick=()=>{try{sessionStorage.removeItem('petstarway_startup_autoretry_v1');}catch{}location.reload();};
 card.append(title,detail,retry);box.append(card);
 console.warn('Garden startup interrupted',{stage,asset:e?.asset||null,httpStatus:e?.status||null});
}
const timer=setTimeout(()=>fail({}),90000);
try{const{requirePrelaunchLogin}=await import('./prelaunch-access.js?v=20261215bh1506');if(await requirePrelaunchLogin())await import('./app.js?v=20261215bh1506');try{sessionStorage.removeItem('petstarway_startup_autoretry_v1');}catch{}if(!finished){finished=true;clearTimeout(timer);}}catch(e){fail(e);}

