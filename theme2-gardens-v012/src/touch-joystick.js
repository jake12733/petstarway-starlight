export function joystickVector(dx,dy,radius,deadzone=.12){
 const distance=Math.hypot(dx,dy),length=Math.min(1,distance/radius);
 const speed=Math.max(0,(length-deadzone)/(1-deadzone));
 return {x:distance?dx/distance*speed:0,y:distance?dy/distance*speed:0,
  knobX:distance?dx/distance*Math.min(distance,radius):0,knobY:distance?dy/distance*Math.min(distance,radius):0};
}
export function createJoystick(base,{blocked,onStart}){
 const knob=base.querySelector('.paw-knob')||base.querySelector('span');
 const dirs={up:base.querySelector('.joy-dir.up'),down:base.querySelector('.joy-dir.down'),left:base.querySelector('.joy-dir.left'),right:base.querySelector('.joy-dir.right')};
 let pointerId=null,value={x:0,y:0},cachedRadius=26,lastExtX=0,lastExtY=0,lastLit='';
 const measure=()=>{const w=base.clientWidth||96,kw=knob?.offsetWidth||44;cachedRadius=Math.max(1,(w-kw)/2);};
 measure();window.addEventListener('resize',measure,{passive:true});
 const suppress=e=>{e.preventDefault();e.stopPropagation();};
 const setDirGlow=(x,y)=>{const up=y<-.2,down=y>.2,left=x<-.2,right=x>.2,sig=`${+up}${+down}${+left}${+right}`;if(sig===lastLit)return;lastLit=sig;dirs.up?.classList.toggle('lit',up);dirs.down?.classList.toggle('lit',down);dirs.left?.classList.toggle('lit',left);dirs.right?.classList.toggle('lit',right);};
 const reset=()=>{const wasIdle=pointerId===null&&value.x===0&&value.y===0&&lastExtX===0&&lastExtY===0;if(wasIdle)return;const id=pointerId;pointerId=null;value.x=0;value.y=0;lastExtX=0;lastExtY=0;knob.style.transform='translate3d(0px,0px,0)';setDirGlow(0,0);base.classList.remove('active');if(id!==null&&base.hasPointerCapture(id))base.releasePointerCapture(id);};
 const update=e=>{const rect=base.getBoundingClientRect(),radius=Math.max(1,(rect.width-(knob?.offsetWidth||44))/2),v=joystickVector(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,radius);cachedRadius=radius;value.x=v.x;value.y=v.y;knob.style.transform=`translate3d(${v.knobX}px,${v.knobY}px,0)`;setDirGlow(v.x,v.y);};
 const syncExternal=(x,y)=>{if(pointerId!==null)return;const len=Math.hypot(x,y),nx=len>1?x/len:x,ny=len>1?y/len:y;const rx=Math.round(nx*100)/100,ry=Math.round(ny*100)/100;if(rx===lastExtX&&ry===lastExtY)return;lastExtX=rx;lastExtY=ry;const radius=cachedRadius*.78;knob.style.transform=`translate3d(${(rx*radius).toFixed(1)}px,${(ry*radius).toFixed(1)}px,0)`;setDirGlow(rx,ry);base.classList.toggle('active',len>.05);};
 base.addEventListener('pointerdown',e=>{suppress(e);if(document.activeElement&&document.activeElement.id!=='scene'){document.activeElement.blur?.();document.getElementById('scene')?.focus?.({preventScroll:true});}if(pointerId!==null||e.button!==0||blocked())return;pointerId=e.pointerId;base.setPointerCapture(pointerId);base.classList.add('active');onStart();update(e);},{passive:false});
 base.addEventListener('pointermove',e=>{suppress(e);if(e.pointerId!==pointerId)return;if(blocked()){reset();return;}update(e);},{passive:false});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])base.addEventListener(type,e=>{suppress(e);if(e.pointerId===pointerId)reset();},{passive:false});
 base.addEventListener('contextmenu',suppress);
 return {reset,syncExternal,get value(){return value;}};
}
