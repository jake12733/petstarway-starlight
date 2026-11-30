const fovScratch=new T.Vector3();
import * as T from '../vendor/three.module.js';
export function thirdPersonPose(player,yaw,pitch,c,blocked,ground=0,focus=null){
 const desired=focus?1.8:c.avatar.thirdPersonDistance,shoulder=focus?.70:c.avatar.shoulderOffset||.65;let best=null;
 for(const angle of [0,.35,-.35,.7,-.7,1.1,-1.1,Math.PI]){const heading=yaw+angle;let distance=desired;
  for(let d=.25;d<=desired;d+=.08){const x=player.x+Math.sin(heading)*d+Math.cos(heading)*shoulder*d/desired,z=player.z+Math.cos(heading)*d-Math.sin(heading)*shoulder*d/desired;if(blocked(x,z)){distance=Math.max(0,d-.18);break;}}
  if(distance>=1.1&&(!best||distance>best.distance+.15))best={heading,distance};if(best&&angle===0&&best.distance>=desired-.1)break;
 }
 const fallback=!best;if(!best)best={heading:yaw,distance:1.1};
 const position=new T.Vector3(player.x+Math.sin(best.heading)*best.distance+Math.cos(best.heading)*shoulder,ground+(fallback?2.65:focus?2.05:ground>.05?1.9:c.avatar.thirdPersonHeight)+T.MathUtils.clamp(-pitch*.25,-.1,.2),player.z+Math.cos(best.heading)*best.distance-Math.sin(best.heading)*shoulder);
 const target=focus?new T.Vector3((player.x+focus.x)/2,(ground+.65+focus.y)/2,(player.z+focus.z)/2):new T.Vector3(player.x-Math.sin(yaw)*2.4,ground+1.05+Math.sin(pitch)*2,player.z-Math.cos(yaw)*2.4);
 const framePoints=[];for(const dx of [-.34,.34])for(const dy of [.03,1.2])framePoints.push(new T.Vector3(player.x+Math.cos(yaw)*dx,ground+dy,player.z-Math.sin(yaw)*dx));if(focus){for(const dx of [-.42,.42])for(const dy of [-.38,.38])framePoints.push(new T.Vector3(focus.x+Math.cos(yaw)*dx,focus.y+dy,focus.z-Math.sin(yaw)*dx));}
 return{position,target,distance:best.distance,hide:false,fallback,framePoints};
}
export function framedFov(camera,points,min=55){camera.updateMatrixWorld(true);let slope=Math.tan(min*Math.PI/360);for(const point of points){const p=fovScratch.copy(point).applyMatrix4(camera.matrixWorldInverse);if(p.z>=-.03)continue;slope=Math.max(slope,Math.abs(p.y)/-p.z*1.13,Math.abs(p.x)/(-p.z*camera.aspect)*1.13);}return Math.min(112,2*Math.atan(slope)*180/Math.PI);}
