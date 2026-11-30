import * as T from '../vendor/three.module.js';
import {WORKSHOP,workshopLocal,workshopDoor} from './workshop-plan.js?v=mx378twb';
import {solidRayIndex} from './solid-ray-index.js?v=mx378twb';
export const WORLD_LOOK=Object.freeze({rotationPerCSSPixel:.004,minPitch:-.22,maxPitch:.96,dragThreshold:6});
export const clampWorldPitch=p=>T.MathUtils.clamp(Number.isFinite(p)?p:0,WORLD_LOOK.minPitch,WORLD_LOOK.maxPitch);
// Geometry is queried in 3D. Walkable-area limits, plants and 2D navigation solids
// must never decide camera height/distance or change the requested orbit heading.
export function cameraGeometryClearance(meshes){
 const objects=[...new Set(meshes)].filter(m=>m.isMesh&&(!m.isInstancedMesh||!m.userData.cameraCutaway)&&!Array.isArray(m.material)&&!(m.material.transparent&&m.material.opacity<=.001)),ray=new T.Raycaster(),direction=new T.Vector3(),start=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),hits=[],normal=new T.Vector3(),point=new T.Vector3();let probes=0;
 const normalMatrix=new T.Matrix3();const index=solidRayIndex(objects),ids=new WeakMap(objects.map((o,i)=>[o,i+1]));
 const cachedAnchor=new T.Vector3(Infinity,Infinity,Infinity),cachedWanted=new T.Vector3(Infinity,Infinity,Infinity),cachedNormal=new T.Vector3(),cachedPoint=new T.Vector3();let cachedAvailable=0,cachedHit=false;
 const clear=(anchor,wanted)=>{if(!clear.traceEnabled&&anchor.distanceToSquared(cachedAnchor)<.00025&&wanted.distanceToSquared(cachedWanted)<.00025){clear.hit=cachedHit;clear.detail=null;if(cachedHit){normal.copy(cachedNormal);point.copy(cachedPoint);}return cachedAvailable;}
  direction.subVectors(wanted,anchor);const length=direction.length();if(!length)return length;direction.divideScalar(length);right.set(direction.z,0,-direction.x).normalize();let available=length;
  up.crossVectors(direction,right).normalize();clear.hit=false;clear.detail=null;
  // Centre and four cardinal near-plane perimeter samples: actual triangles, including the animated door.
  for(const [side,vertical] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){start.copy(anchor).addScaledVector(right,side*.23).addScaledVector(up,vertical*.23);ray.set(start,direction);ray.near=.025;ray.far=length+.25;hits.length=0;index.cast(ray,hits);probes++;if(hits.length){const free=Math.max(0,hits[0].distance-.27);if(free<available){available=free;clear.hit=true;point.copy(hits[0].point);if(clear.traceEnabled){const source=hits[0].sourceObject||hits[0].object;let parent=source;const groups=[];while(parent&&groups.length<4){if(parent.name)groups.push(parent.name);parent=parent.parent;}clear.detail={solidId:ids.get(source)||null,groups,material:source.material?.name||source.material?.type||null,sample:[side,vertical],hitDistance:hits[0].distance,free,point:point.toArray()};}normal.copy(hits[0].face.normal).applyNormalMatrix(normalMatrix.getNormalMatrix(hits[0].object.matrixWorld));if(normal.dot(direction)>0)normal.negate();}}}
  if(!clear.traceEnabled){cachedAnchor.copy(anchor);cachedWanted.copy(wanted);cachedAvailable=available;cachedHit=clear.hit;if(clear.hit){cachedNormal.copy(normal);cachedPoint.copy(point);}}
  return available;
 };clear.normal=normal;clear.point=point;clear.stats=()=>({rays:probes,objects:objects.length});return clear;
}
export function createWorldCamera(){
 const position=new T.Vector3(),target=new T.Vector3(),anchor=new T.Vector3(),wanted=new T.Vector3(),previousPlayer=new T.Vector3(Infinity,0,Infinity),frames=Array.from({length:8},()=>new T.Vector3()),candidate=new T.Vector3(),delta=new T.Vector3(),wallNormal=new T.Vector3();
 const result={position,target,framePoints:frames,distance:3.7,hide:false,fallback:false,probeCalls:0};let ready=false,distance=3.7,lastProbe=-Infinity,lastYaw=Infinity,lastPitch=Infinity,allowed=3.7,groundY=0;
 let interior=null;const portal={state:'outside',crossings:0};result.portal=portal;
 function update(player,yaw,pitch,c,clearance,ground=0,focus=null,dt=1/60,time=performance.now()){
  clearance.traceEnabled=!!focus?.trace;const previousPosition=focus?.trace?position.toArray():null;pitch=clampWorldPitch(pitch);const elapsed=Math.min(.1,Math.max(0,dt)),desired=c.avatar.thirdPersonDistance,shoulder=c.avatar.shoulderOffset||.65,base=Math.atan2(c.avatar.thirdPersonHeight-.72,desired),elevation=T.MathUtils.clamp(base-Math.min(pitch,.22),.04,.54),rise=Math.tan(elevation);
  if(!ready){groundY=ground;distance=desired;}else groundY+=(ground-groundY)*(1-Math.exp(-elapsed*12));
  anchor.set(player.x,groundY+.72,player.z);wanted.set(player.x+Math.sin(yaw)*desired+Math.cos(yaw)*shoulder,Math.max(groundY+.52,anchor.y+rise*desired),player.z+Math.cos(yaw)*desired-Math.sin(yaw)*shoulder);
  if(c.shop?.workshopExpanded){const local=workshopLocal(c,player.x,player.z),door=workshopDoor(c);const next=Math.abs(local.x)<WORKSHOP.half&&Math.abs(local.z)<WORKSHOP.half;if(interior===null)interior=next;else if(interior&&local.z>WORKSHOP.wall+.22){interior=false;portal.crossings++;}else if(!interior&&next&&local.z<WORKSHOP.wall-.22){interior=true;portal.crossings++;}portal.state=Math.abs(player.z-door.z)<.6?'threshold':interior?'inside':'outside';}
  // One final geometric solve. Never force a minimum arm through an obstruction.
  // When the normal arm cannot retain a third-person distance, slide its end along
  // the actual hit plane rather than hiding the wall or changing user yaw/FOV.
  let full=anchor.distanceTo(wanted),free=clearance(anchor,wanted);result.probeCalls++;const requestedHit=clearance.detail?structuredClone(clearance.detail):null,requestedFree=free,previousDistance=distance;let resolution='requested-orbit';
  if(free<1.25&&clearance.hit&&clearance.normal){wallNormal.copy(clearance.normal);delta.subVectors(wanted,anchor);delta.addScaledVector(wallNormal,-delta.dot(wallNormal));if(delta.lengthSq()<.1)delta.set(wallNormal.z,.25,-wallNormal.x);delta.normalize().multiplyScalar(Math.min(full,1.65));candidate.copy(anchor).add(delta).addScaledVector(wallNormal,.12);const lateral=clearance(anchor,candidate);result.probeCalls++;if(lateral>free){wanted.copy(candidate);full=anchor.distanceTo(wanted);free=lateral;resolution='wall-tangent';}}
  // Corner constraints can leave no valid short arm along the requested ray.
  // Reflect the obstructed segment off its actual triangle normal; no yaw state
  // or FOV is written. A second plane resolves a wall/furniture corner.
  for(let pass=0;free<1.25&&clearance.hit&&clearance.normal&&pass<3;pass++){wallNormal.copy(clearance.normal);delta.subVectors(wanted,anchor);delta.addScaledVector(wallNormal,-2*Math.min(0,delta.dot(wallNormal))).normalize().multiplyScalar(1.65);candidate.copy(anchor).add(delta);const reflected=clearance(anchor,candidate);result.probeCalls++;if(reflected<=free+.02)break;wanted.copy(candidate);full=anchor.distanceTo(wanted);free=reflected;resolution='improving-reflection';}
  if(free<1.25&&interior&&c.shop){candidate.set(c.shop.x,anchor.y+1.0,c.shop.z).sub(anchor).normalize().multiplyScalar(1.65).add(anchor);const inward=clearance(anchor,candidate);result.probeCalls++;if(inward>free){wanted.copy(candidate);full=anchor.distanceTo(wanted);free=inward;resolution='interior-candidate';}}
  const resolvedHit=clearance.detail?structuredClone(clearance.detail):null;const limit=Math.min(full,Math.max(0,free));allowed=limit;result.fallback=limit<1.15;
  if(!ready||allowed<distance)distance=allowed;else distance=Math.min(allowed,distance+elapsed*1.3);
  candidate.copy(wanted).sub(anchor).normalize().multiplyScalar(distance).add(anchor);
  if(ready&&position.distanceToSquared(candidate)<36){delta.copy(position).lerp(candidate,1-Math.exp(-elapsed*14));const swept=clearance(anchor,delta);result.probeCalls++;if(anchor.distanceTo(delta)>=1.15&&swept>=anchor.distanceTo(delta)-.001)candidate.copy(delta);}
  position.copy(candidate);
  if(position.y<groundY+.45)position.y=groundY+.45;
  const skyLift=Math.max(0,pitch-.08);
  const horizDist=Math.hypot(anchor.x-position.x,anchor.z-position.z)||1;
  target.set(anchor.x,anchor.y+Math.tan(skyLift)*horizDist,anchor.z);
  for(let i=0;i<8;i++)frames[i].set(player.x+(i%2?-.34:.34),groundY+(i%4<2?.02:1.2),player.z);
  const horizontal=Math.hypot(position.x-anchor.x,position.z-anchor.z);result.diagnostics={time,dt:elapsed,requestedHit,resolvedHit,requestedFree,previousDistance,allowedDistance:allowed,resolution,previousPosition,cameraStep:previousPosition?position.distanceTo(new T.Vector3().fromArray(previousPosition)):null,stage:focus?.stage||'world',player:player.toArray(),avatarFeet:[player.x,ground,player.z],coordinateSpace:'world metres; player.y is movement eye anchor',angleUnits:'radians for yaw/pitch; degrees for downAngle',camera:position.toArray(),target:target.toArray(),yaw,pitch,desiredDistance:desired,collisionArm:distance,actualDistance:position.distanceTo(target),horizontal,height:position.y-anchor.y,downAngle:Math.atan2(position.y-anchor.y,horizontal)*180/Math.PI,interior,controller:'world-follow > triangle-collision',portal:{state:portal.state,correctionEnabled:false}};ready=true;result.distance=distance;result.hide=false;return result;
 }
 return{update,result,reset(){ready=false;interior=null;lastProbe=-Infinity;},snapshot(){return{version:'normal-framing-v5',ready,distance,allowed,groundY,lastYaw,lastPitch,interior,position:position.toArray()};},restore(s){if(!s)return;if(s.version!=='normal-framing-v5'){ready=false;lastProbe=-Infinity;return;}({ready,distance,allowed,groundY,lastYaw,lastPitch}=s);interior=s.interior??null;if(s.position)position.fromArray(s.position);else ready=false;lastProbe=-Infinity;}};
}
