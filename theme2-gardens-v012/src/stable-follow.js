import * as T from '../vendor/three.module.js';import {cameraDetailFront} from './motion-runtime.js?v=mx378twb';
const ANGLES=[0,.35,-.35,.65,-.65];
export function createFollowController(){
 const position=new T.Vector3(),target=new T.Vector3(),lastPlayer=new T.Vector3(Infinity,0,Infinity),offset=new T.Vector3(),wanted=new T.Vector3(),frames=Array.from({length:8},()=>new T.Vector3()),result={position,target,distance:3.7,hide:false,fallback:false,framePoints:frames,probeCalls:0};let lastTime=-Infinity,lastYaw=Infinity,lastFocus=false,angle=0,distance=3.7,ready=false;
 function update(player,yaw,pitch,c,blocked,ground=0,focus=null,dt=1/60,time=performance.now(),normal=null){
  const desired=focus?1.8:c.avatar.thirdPersonDistance,shoulder=focus?.70:c.avatar.shoulderOffset||.65,changed=!!focus!==lastFocus,travel=Math.hypot(player.x-lastPlayer.x,player.z-lastPlayer.z);
  if(changed||time-lastTime>=100||travel>.16||Math.abs(yaw-lastYaw)>.09){let bestAngle=angle,bestDistance=0;
   for(const a of ANGLES){const heading=yaw+a;let free=desired;for(let d=.25;d<=desired;d+=.12){const ratio=d/desired,x=player.x+Math.sin(heading)*d+Math.cos(heading)*shoulder*ratio,z=player.z+Math.cos(heading)*d-Math.sin(heading)*shoulder*ratio;result.probeCalls++;if(blocked(x,z)||(focus&&normal&&(x-focus.x)*normal.x+(z-focus.z)*normal.z<.45)){free=Math.max(0,d-.18);break;}}
    if(free>=1.1&&(free>bestDistance+.3||a===angle&&free>bestDistance-.15)){bestAngle=a;bestDistance=free;}if(a===0&&free>=desired-.1){bestAngle=0;bestDistance=free;break;}}
   angle=bestDistance>=1.1?bestAngle:0;distance=bestDistance>=1.1?bestDistance:1.1;result.fallback=bestDistance<1.1;lastTime=time;lastYaw=yaw;lastPlayer.copy(player);lastFocus=!!focus;
  }
  const heading=yaw+angle,ratio=distance/desired;
  wanted.set(Math.sin(heading)*distance+Math.cos(heading)*shoulder*ratio,(result.fallback?2.65:focus?2.05:ground>.05?1.9:c.avatar.thirdPersonHeight)+T.MathUtils.clamp(-pitch*.8,-.2,.35),Math.cos(heading)*distance-Math.sin(heading)*shoulder*ratio);
  if(!ready){offset.copy(wanted);ready=true;}else offset.lerp(wanted,1-Math.exp(-Math.min(.1,dt)*24));
  position.set(player.x+offset.x,ground+offset.y,player.z+offset.z);
  result.probeCalls++;if(blocked(position.x,position.z)){const length=Math.hypot(offset.x,offset.z),nx=offset.x/Math.max(length,.001),nz=offset.z/Math.max(length,.001);let found=false;for(let d=length-.12;d>=1.1;d-=.12){const x=player.x+nx*d,z=player.z+nz*d;result.probeCalls++;if(!blocked(x,z)&&(!focus||!normal||(x-focus.x)*normal.x+(z-focus.z)*normal.z>=.45)){position.x=x;position.z=z;offset.x=nx*d;offset.z=nz*d;found=true;break;}}if(!found)result.fallback=true;}
  if(!cameraDetailFront(position,focus,normal)){position.set(player.x+normal.x*1.1,ground+2.05,player.z+normal.z*1.1);offset.set(position.x-player.x,position.y-ground,position.z-player.z);}
  if(focus)target.set((player.x+focus.x)/2,(ground+.65+focus.y)/2,(player.z+focus.z)/2);else{const opening=T.MathUtils.clamp((distance-1.1)/Math.max(.1,desired-1.1),0,1);target.set(player.x-Math.sin(yaw)*2.4*opening,ground+.65+(1.25+Math.sin(pitch)*5-.65)*opening,player.z-Math.cos(yaw)*2.4*opening);}
  let n=0;for(const dx of [-.34,.34])for(const dy of [.03,1.2])frames[n++].set(player.x+Math.cos(yaw)*dx,ground+dy,player.z-Math.sin(yaw)*dx);if(focus){for(const dx of [-.42,.42])for(const dy of [-.38,.38])frames[n++].set(focus.x+Math.cos(yaw)*dx,focus.y+dy,focus.z-Math.sin(yaw)*dx);}else for(;n<8;n++)frames[n].copy(frames[n%4]);
  result.distance=distance;result.hide=false;return result;
 }
 return {update,reset(){ready=false;lastTime=-Infinity;},result};
}
