// Local rendering diagnostics only: no account/API/storage changes.
export function surfaceIsolation(renderer,subjects){
 const shadow=renderer.shadowMap.enabled;let hidden=[];
 function restore(){for(const [mesh,material,clone,cast]of hidden){mesh.material=material;mesh.castShadow=cast;clone.dispose();}hidden=[];renderer.shadowMap.enabled=shadow;}
 function select(key){
  restore();if(key==='shadows'){renderer.shadowMap.enabled=false;return;}
  for(const object of subjects[key]||[]){object.traverse(mesh=>{
   if(!mesh.isMesh||Array.isArray(mesh.material))return;
   const original=mesh.material,clone=original.clone();clone.visible=false;
   hidden.push([mesh,original,clone,mesh.castShadow]);mesh.material=clone;mesh.castShadow=false;
  });}
 }
 return{select,restore};
}
export function mountSurfaceProbe({renderer,shop,canvas,menu,capture,restore,pause}){
 const subjects={};shop.root.traverse(o=>{const key=o.userData.surfaceProbe;if(key)(subjects[key]??=[]).push(o);});
 const isolation=surfaceIsolation(renderer,subjects),section=document.createElement('section');
 section.innerHTML='<h3>번쩍임 원인 비교 · 진단 전용</h3><p>비교 기준 위치를 저장한 뒤 한 항목만 선택하세요. 숨긴 메시의 이동·카메라 충돌은 유지됩니다.</p><p>자동 벽 가림 처리는 현재 월드 코드에서 사용하지 않습니다.</p>';
 const select=document.createElement('select');select.setAttribute('aria-label','비교할 렌더링 항목');
 const labels={baseline:'원래 화면',shadows:'그림자만 끄기','roof-tiles':'기와만 숨기기','roof-sheet':'지붕판만 숨기기',ridge:'용마루만 숨기기',ceiling:'천장만 숨기기',foundation:'기단만 숨기기',ramp:'입구 경사면만 숨기기'};
 for(const [key,label]of Object.entries(labels))if(key==='baseline'||key==='shadows'||subjects[key]?.length)select.add(new Option(label,key));section.append(select);
 const status=document.createElement('p');status.setAttribute('role','status');let pose=null,recorder=null,stream=null,chunks=[],timer=null;
 const button=(label,action)=>{const b=document.createElement('button');b.textContent=label;b.type='button';b.onclick=()=>{try{action();}catch(e){status.textContent=e.message;}};section.append(b);return b;};
 button('비교 위치·시점 저장',()=>{pause();pose=structuredClone(capture());status.textContent='현재 위치와 카메라 상태를 저장했어요.';});
 const reset=()=>{if(!pose)throw Error('먼저 비교 위치·시점을 저장해주세요.');pause();restore(structuredClone(pose));};
 button('저장한 구도로 복원',()=>{reset();menu.close();});
 select.onchange=()=>{if(recorder?.state==='recording'){select.value=recorder.probe;status.textContent='녹화를 먼저 종료해주세요.';return;}isolation.select(select.value);if(pose)reset();status.textContent=labels[select.value]+' · 다른 항목은 원래 상태입니다.';};
 const start=button('선택 항목 비교 녹화 시작',()=>{
  if(recorder?.state==='recording')return;reset();
  if(!canvas.captureStream||!globalThis.MediaRecorder)throw Error('이 브라우저는 화면 녹화를 지원하지 않습니다.');
  const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime)throw Error('지원하는 녹화 형식이 없습니다.');
  stream=canvas.captureStream(30);chunks=[];recorder=new MediaRecorder(stream,{mimeType:mime});recorder.probe=select.value;
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onstop=()=>{clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(new Blob(chunks,{type:mime})),a=document.createElement('a');a.href=url;a.download='petstarway-surface-'+recorder.probe+'-'+Date.now()+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);status.textContent='비교 영상 저장을 요청했어요. 다운로드 파일을 확인해주세요.';start.disabled=false;};
  recorder.start(1000);timer=setTimeout(()=>{if(recorder?.state==='recording')recorder.stop();},60000);start.disabled=true;menu.close();
 });
 button('녹화 종료·저장',()=>{if(recorder?.state==='recording')recorder.stop();});
 button('모든 비교 설정 원복',()=>{if(recorder?.state==='recording')recorder.stop();isolation.restore();select.value='baseline';status.textContent='원래 표시 설정으로 복원했어요.';});
 section.append(status);menu.append(section);
 window.addEventListener('pagehide',()=>{if(recorder?.state==='recording')recorder.stop();isolation.restore();});
 return{isolation,section};
}
