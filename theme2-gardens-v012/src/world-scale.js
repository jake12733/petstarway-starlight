import {workshopAccess} from './workshop-plan.js?v=mx378twb';
import * as T from '../vendor/three.module.js';import {toLocal,toWorld} from './layout.js?v=mx378twb';
export const nicheScale=c=>c.nicheScale||1;
export function sourceSlot(s,c){const k=nicheScale(c),base=c.sourceGeometry||c;return {...s,x:s.local.x/k,z:s.local.z/k,y:base.baseHeight+(s.row-.5)*base.rowPitch,yaw:s.angle,local:{x:s.local.x/k,z:s.local.z/k}};}
export function gardenMatrix(g,c){const k=nicheScale(c);return new T.Matrix4().makeRotationY(g.angle).scale(new T.Vector3(k,k,k)).setPosition(g.x,c.baseHeight*(1-k),g.z);}
export function mapGardenPlacements(plan,source,target){
 const k=nicheScale(target.config);for(const key of ['items','ground'])for(const p of plan[key]||[]){if(!p.garden)continue;const old=source.gardens[p.garden-1],g=target.gardens[p.garden-1],local=toLocal(old,p.x,p.z),world=toWorld(g,local.x*k,local.z*k);p.x=world.x;p.z=world.z;if(Number.isFinite(p.y)&&!p.kind?.startsWith('bed')&&!p.kind?.startsWith('creep'))p.y=target.config.baseHeight+(p.y-source.config.baseHeight)*k;if(p.scale)p.scale*=k;if(p.size)p.size*=k;}
 const removed=new Set(),kept=[],key=p=>p.garden+':'+p.x.toFixed(4)+':'+p.z.toFixed(4);
 for(const p of plan.ground||[]){const radius=(p.size||.5)*.9,facility=workshopAccess(target.config,p.x,p.z,radius+.2)||[target.config.shop,target.config.desk].some(b=>Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.width/2),Math.max(0,Math.abs(p.z-b.z)-b.depth/2))<radius+.18),neighbor=kept.some(q=>p.garden&&q.garden&&p.garden!==q.garden&&Math.hypot(p.x-q.x,p.z-q.z)<radius+(q.size||.5)*.9+.10);if(facility||neighbor)removed.add(key(p));else kept.push(p);}
 if(plan.ground)plan.ground=kept;if(plan.items)plan.items=plan.items.filter(p=>!((p.kind.startsWith('bed')||p.kind.startsWith('creep'))&&removed.has(key(p))));plan.removedOverlaps=removed.size;return plan;
}
export function signLocal(c){return {x:2.2,z:c.nicheScale?-4.8:-4.3};}
export function decorForExpandedView(input,c){if(!c.nicheScale||input.__renderVersion==='expanded-v1')return input;const d=structuredClone(input),clamp=n=>Math.max(-1,Math.min(1,n/.26));
 if(d.vase){d.vase.x=-.215+clamp(d.vase.x)*.01;d.vase.z=.04+clamp(d.vase.z)*.015;d.vase.scale=Math.min(.7,d.vase.scale);}
 if(d.candle){d.candle.x=-.11+clamp(d.candle.x)*.015;d.candle.z=.02;d.candle.scale=Math.min(.5,d.candle.scale);}
 if(d.toy){d.toy.x=.02+clamp(d.toy.x)*.015;d.toy.z=-.04;}
 if(d.ball){d.ball.x=-.07+clamp(d.ball.x)*.012;d.ball.z=-.07;}
 d.__renderVersion='expanded-v1';return d;
}
export function restoreWorldPose(pose,c){const out=structuredClone(pose);out.thirdPerson=true;if(pose.worldVersion==='expanded-v1'||!c.sourceGeometry)return out;const old=c.sourceGeometry,k=nicheScale(c);for(let i=0;i<c.gardenCount;i++){const a=(old.gardenFirstAngle+(old.gardenLastAngle-old.gardenFirstAngle)*i/(old.gardenCount-1))*Math.PI/180,oldGarden={x:old.gardenDistance*Math.sin(a),z:old.gardenDistance*Math.cos(a),angle:a};if(Math.hypot(pose.p.x-oldGarden.x,pose.p.z-oldGarden.z)<old.gardenEnvelopeRadius){const p=toLocal(oldGarden,pose.p.x,pose.p.z),world=toWorld({...oldGarden,x:c.gardenDistance*Math.sin(a),z:c.gardenDistance*Math.cos(a)},p.x*k,p.z*k);out.p.x=world.x;out.p.z=world.z;break;}}out.worldVersion='expanded-v1';return out;}
export function expandedGround(layout,x,z){if(workshopAccess(layout.config,x,z))return true;const c=layout.config,r=Math.hypot(x,z);if(r>c.ringRadius-c.ringWidth/2&&r<c.ringRadius+c.ringWidth/2)return true;if(Math.abs(x)<c.mainPathWidth/2&&z>7&&z<44)return true;if(Math.abs(z-27.1)<1.15&&Math.abs(x)<6)return true;for(const g of layout.gardens){if(Math.hypot(x-g.x,z-g.z)<c.floorRadius-.05)return true;const p=toLocal(g,x,z),start=c.ringRadius-c.gardenDistance-.25;if(Math.abs(p.x)<c.mainPathWidth/2&&p.z>=start&&p.z<c.gardenEntryLocalZ+.6)return true;}return false;}
