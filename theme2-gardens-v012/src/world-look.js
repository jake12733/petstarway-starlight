import {WORLD_LOOK,clampWorldPitch} from './world-camera.js?v=mx378twb';
export function createWorldLook(canvas,{blocked,getLook,setLook,onManual,onPick}){
 let pointer=null;const cancel=()=>{const id=pointer?.id;pointer=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);};
 canvas.addEventListener('pointerdown',e=>{if(e.target!==canvas||e.button!==0||pointer||blocked())return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,dragging:false};});
 canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;if(blocked()){cancel();return;}e.preventDefault();const p=pointer;if(!p.dragging&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<WORLD_LOOK.dragThreshold)return;
  if(!p.dragging){p.dragging=true;onManual();}const look=getLook();setLook(look.yaw-(e.clientX-p.x)*WORLD_LOOK.rotationPerCSSPixel,clampWorldPitch(look.pitch-(e.clientY-p.y)*WORLD_LOOK.rotationPerCSSPixel));p.x=e.clientX;p.y=e.clientY;
 });
 canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;e.preventDefault();const click=!pointer.dragging&&!blocked();cancel();if(click)onPick(e);});
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pointer?.id===e.pointerId)cancel();});
 return{cancel,get active(){return pointer!==null;}};
}
