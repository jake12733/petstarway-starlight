import {fitTripo} from './tripo-fit.js?v=mx378twb';
import {toyLoadScope,expectedToyCancellation} from './toy-load-scope.js?v=mx378twb';
import {loadToyModel,placementPose,chooseVisibleToys} from './toy-model.js?v=mx378twb';
// Local development placement viewer only. Original v012 is not modified.
import * as T from '../vendor/three.module.js';import {client,development,revalidateAccount} from './local-demo.js?v=mx378twb';
import {fitToy,TOY_BAY} from './toy-fit.js?v=mx378twb';
export function mountShopToys(scene,layout){
 const root=new T.Group();root.name='Owner-only custom toy placements - isolated developer work';scene.add(root);
 let epoch=0,busy=false,again=false,focus=null,camera=null,lastUpdate=0,viewRevision=0;const report=window.__shopToyReport={loaded:[],errors:[],cancelled:0};const loaded=new Map();
 function clear(){epoch++;viewRevision++;report.loaded=[];for(const g of [...root.children])root.remove(g);for(const item of loaded.values()){item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const key of ['map','normalMap','roughnessMap'])o.material[key]?.dispose();o.material.dispose();}});}loaded.clear();}
 async function refresh(){
  if(!client.sub){clear();return;}if(busy){again=true;return;}busy=true;const generation=epoch,current=toyLoadScope(()=>[epoch,viewRevision,client.sub,client.generation]);
  try{const {toys}=await(await client.api('/api/shop/mine')).json();if(!current())return;const rows=chooseVisibleToys(toys,layout,focus,camera),wanted=new Set(rows.map(a=>a.id));for(const[id,item]of loaded)if(!wanted.has(id)){root.remove(item.group);item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const key of ['map','normalMap','roughnessMap'])o.material[key]?.dispose();o.material.dispose();}});loaded.delete(id);}
   for(const asset of rows){const s=layout.slotById.get(asset.placement.seatId);if(!s)continue;let item=loaded.get(asset.id);if(!item){let group=await loadToyModel(client,asset,{isCurrent:current});if(asset.kind?.startsWith('tripo-'))group=fitTripo(group);else if(['pepero','carrot'].includes(asset.kind))group=fitToy(group);if(!current()){group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const key of ['map','normalMap','roughnessMap'])o.material[key]?.dispose();o.material.dispose();}});continue;}item={group};loaded.set(asset.id,item);}root.add(item.group);item.group.visible=true;const pose=placementPose(layout,asset);item.group.position.copy(pose.position);item.group.rotation.y=pose.rotation;item.group.scale.setScalar(pose.scale);item.group.updateMatrixWorld(true);report.loaded=rows.map(a=>({assetId:a.id,seatId:a.placement.seatId}));}
  }catch(error){if(expectedToyCancellation(error,current))report.cancelled++;else{report.errors.push(error.message);report.errors=report.errors.slice(-20);console.warn('Toy model loading failed:',error.message);}}finally{busy=false;if(again){again=false;refresh();}}
 }
 const channel=new BroadcastChannel('memoryshop-work');channel.onmessage=async()=>{const current=toyLoadScope(()=>[epoch,client.sub,client.generation]);try{await revalidateAccount();refresh();}catch(error){if(expectedToyCancellation(error,current))report.cancelled++;else{report.errors.push(error.message);console.warn('Toy account refresh failed:',error.message);}}};
 window.addEventListener('petstarway-account-clear',clear);window.addEventListener('petstarway-account-ready',refresh);window.addEventListener('petstarway-toys-change',()=>{viewRevision++;refresh();});document.addEventListener('visibilitychange',()=>{viewRevision++;if(!document.hidden)refresh();});refresh();
 return {refresh,focus(id){if(focus!==id)viewRevision++;focus=id;refresh();},update(position,time){if(time-lastUpdate<2000)return;lastUpdate=time;const moved=!camera||Math.hypot(position.x-camera.x,position.z-camera.z)>1.5;camera=position.clone();if(moved)refresh();}};
}
