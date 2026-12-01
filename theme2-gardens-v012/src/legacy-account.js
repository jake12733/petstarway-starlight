// Production-only compatibility viewer. Existing seat codes/UUIDs are not migrated.
import {client,connection} from './local-demo.js';
import * as T from '../vendor/three.module.js';
import {buildNicheScene} from './legacy-niche.js';
import {loadToyModel} from './toy-model.js';
import {fitTripo} from './tripo-fit.js';
export async function legacyTargets(){
 if(connection.features?.legacyRecords===false)return[];
 const who=client.sub;let cursor=null,rows=[];
 do{const data=await(await client.api('/api/legacy/mine'+(cursor?'?cursor='+encodeURIComponent(cursor):''))).json();if(who!==client.sub)throw Error('계정이 변경됐어요.');rows.push(...data.memorials);cursor=data.nextCursor;}while(cursor);
 return rows.map(r=>({...r,id:r.seatId,memorialId:r.id,legacy:true}));
}
export async function productionOwnedTargets(){const [current,legacy]=await Promise.all([client.mine(),legacyTargets()]);return [...current,...legacy];}
export async function visitProductionSeat(seatId,visit){
 if(seatId.startsWith('T2-'))return visit(seatId);
 const found=(await legacyTargets()).find(r=>r.seatId===seatId);if(!found)throw Error('기존 자리 소유권을 확인하지 못했어요.');return openLegacy({...found,id:found.memorialId});
}
export async function appendLegacyRows(target,{action,node,isCurrent}){
 if(connection.features?.legacyRecords===false)return 0;
 let cursor=null,rows=[];
 do{const data=await(await client.api('/api/legacy/mine'+(cursor?'?cursor='+encodeURIComponent(cursor):''))).json();if(!isCurrent())return 0;rows.push(...data.memorials);cursor=data.nextCursor;}while(cursor);
 for(const row of rows){const box=node('div',undefined,'mp-item');box.append(node('strong',row.name),node('small','기존 자리 · '+row.seatId));target.append(box);action(box,'기존 추모공간 열기',()=>openLegacy(row));}
 return rows.length;
}
async function openLegacy(row){
 const who=client.sub,dialog=document.createElement('dialog');dialog.className='my-page';dialog.style.cssText='width:min(760px,96vw);max-height:90dvh;';
 const close=document.createElement('button');close.textContent='정원으로 돌아가기';
 const title=document.createElement('h2');title.textContent=row.name+' · '+row.seatId;
 const status=document.createElement('p');status.textContent='기존 자료를 불러오고 있어요.';
 const viewport=document.createElement('div');viewport.style.cssText='height:min(55dvh,460px);width:100%;touch-action:none;';
 const letters=document.createElement('div');letters.style.whiteSpace='pre-wrap';
 dialog.append(close,title,status,viewport,letters);document.body.append(dialog);
 let renderer,texture,blobURL,frame=0,scene,observer;const points=new Map();let angle=0,pitch=0,distance=1,lastSpan=null;
 function cleanup(){cancelAnimationFrame(frame);observer?.disconnect();renderer?.dispose();texture?.dispose();if(blobURL)URL.revokeObjectURL(blobURL);scene?.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){if(m.map!==texture)m.map?.dispose();m.dispose();}});dialog.remove();}
 close.onclick=()=>dialog.close();dialog.addEventListener('close',cleanup,{once:true});dialog.showModal();
 for(const type of ['pointerdown','pointermove','pointerup','wheel','touchstart'])dialog.addEventListener(type,e=>e.stopPropagation(),{passive:true});
 const request=async suffix=>{const r=await client.api('/api/legacy/'+row.id+suffix);if(who!==client.sub||!dialog.open)throw Error('계정 또는 화면이 변경됐어요.');return r;};
 try{
  const [{memorial},{memory}]=await Promise.all([request('').then(r=>r.json()),request('/memory').then(r=>r.json())]);
  if(memorial.id!==row.id||memorial.seatId!==row.seatId||!memorial.mine)throw Error('자리 소유권을 확인하지 못했어요.');
  const canvasTexture=(paint,w=512,h=512)=>{const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
  const niche=buildNicheScene(canvasTexture);scene=niche.scene;
  if(memorial.photoUrl){const bytes=await(await request('/photo')).blob();blobURL=URL.createObjectURL(bytes);texture=await new T.TextureLoader().loadAsync(blobURL);texture.colorSpace=T.SRGBColorSpace;}
  if(who!==client.sub||!dialog.open){texture?.dispose();return;}
  const notes=memory?.letters||[];niche.update({texture,text:notes[0]?.text||'',decor:memory?.decor||{}});
  for(const note of notes){const p=document.createElement('p');p.textContent=(note.date?note.date+'\n':'')+(note.text||'');letters.append(p);}
  renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));viewport.append(renderer.domElement);
  const target=new T.Vector3(0,1.8,0);let base,offset,radius;
  const resize=()=>{const w=viewport.clientWidth,h=viewport.clientHeight;if(w&&h){renderer.setSize(w,h);niche.resize(w,h);base=niche.camera.position.clone();offset=base.clone().sub(target);radius=offset.length();}};observer=new ResizeObserver(resize);observer.observe(viewport);resize();
  const span=()=>{const [a,b]=[...points.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):null;};
  viewport.onpointerdown=e=>{viewport.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});lastSpan=span();};
  viewport.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size>1){const next=span();if(lastSpan&&next)distance=Math.max(.85,Math.min(1.4,distance*lastSpan/next));lastSpan=next;return;}angle=Math.max(-.55,Math.min(.55,angle+(e.clientX-p.x)*.005));pitch=Math.max(-.2,Math.min(.3,pitch+(e.clientY-p.y)*.003));};
  viewport.onpointerup=viewport.onpointercancel=e=>{points.delete(e.pointerId);lastSpan=span();};
  viewport.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(.85,Math.min(1.4,distance+e.deltaY*.001));},{passive:false});
  const render=()=>{if(!dialog.open||who!==client.sub){if(dialog.open)dialog.close();return;}niche.camera.position.set(Math.sin(angle)*radius*distance,base.y+pitch*radius,Math.cos(angle)*offset.z*distance);niche.camera.lookAt(target);renderer.render(scene,niche.camera);frame=requestAnimationFrame(render);};render();
  status.textContent=texture?'기존 자리의 사진과 기록입니다.':'등록된 사진이 없습니다.';
  // Optional shop failure must not hide the existing photo/letters/space.
  void (async()=>{try{
   const owned=await(await client.api('/api/shop/mine')).json();
   if(!dialog.open||who!==client.sub)return;
   const asset=owned.toys.find(a=>a.placement?.status==='PLACED'&&a.placement.memorialId===row.id);
   if(!asset)return;
   const model=await loadToyModel(client,asset,{isCurrent:()=>dialog.open&&who===client.sub}),toy=fitTripo(model),size=new T.Box3().setFromObject(toy).getSize(new T.Vector3()),p=asset.placement;
   toy.scale.setScalar(Math.min((p.sizeFraction||.16)*4.1,.52/Math.max(.001,size.y)));toy.position.set((p.x||0)*4.1,.315,(p.z||0)*1.4);toy.rotation.y=p.rotation||0;scene.add(toy);
  }catch{if(dialog.open&&who===client.sub)status.textContent+=' 장난감 연결은 다시 확인해주세요.';}})();
 }catch{status.textContent='기존 자료를 불러오지 못했어요. 닫은 뒤 다시 시도해주세요.';}
}
