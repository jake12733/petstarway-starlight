import {createLayout,toWorld,ringPoint,slotCamera} from './layout.js?v=mx378twb';
export const EXPANSION=Object.freeze({scale:1.25,gardenDistance:27.5,walkBoundary:37,forestRadius:40,scope:'one-wall-pilot; full rollout gated on actual visual review'});
export function expansionPlan(c){c=c.sourceGeometry||c;
 const old=createLayout(c),k=EXPANSION.scale,config=structuredClone(c);
 // Wall assemblies and garden floor expand; ring, cherry, shops, actors and speeds do not.
 for(const field of ['gardenRadius','columnPitch','rowPitch','wallThickness','nicheDepth','dividerWidth','gardenEnvelopeRadius','floorRadius','gardenEntryLocalZ'])config[field]*=k;
 config.gardenDistance=EXPANSION.gardenDistance;config.wallHeight=(c.wallHeight-c.baseHeight)*k+c.baseHeight;config.forestRadius=EXPANSION.forestRadius;
 for(const field of Object.keys(config.niche))config.niche[field]*=k;
 const proposed=createLayout(config),byId=new Map(old.slots.map(s=>[s.id,s]));
 if(proposed.slots.length!==old.slots.length||proposed.slots.some(s=>!byId.has(s.id)))throw Error('Seat identity/count changed');
 const ids=old.slots.map(s=>s.id);const metrics={seats:ids.length,wallSeats:c.columns*c.tiers,gardens:c.gardenCount,walls:c.gardenCount*c.wallsPerGarden,ids,
  before:{opening:[c.niche.openingWidth,c.niche.openingHeight,c.nicheDepth],wallArc:c.columns*c.columnPitch,wallHeight:c.wallHeight,columnPitch:c.columnPitch,rowPitch:c.rowPitch,gardenRadius:c.gardenRadius,gardenCenterDistance:c.gardenDistance,envelope:c.gardenEnvelopeRadius,mapEnvelopeDiameter:2*(c.gardenDistance+c.gardenEnvelopeRadius)},
  after:{opening:[config.niche.openingWidth,config.niche.openingHeight,config.nicheDepth],wallArc:config.columns*config.columnPitch,wallHeight:config.wallHeight,columnPitch:config.columnPitch,rowPitch:config.rowPitch,gardenRadius:config.gardenRadius,gardenCenterDistance:config.gardenDistance,envelope:config.gardenEnvelopeRadius,mapEnvelopeDiameter:2*(config.gardenDistance+config.gardenEnvelopeRadius)},
  unchanged:{ringRadius:c.ringRadius,ringWidth:c.ringWidth,treeScale:c.treeScale,walkSpeed:c.walkSpeed,guideSpeed:c.guideSpeed,shop:structuredClone(c.shop),desk:structuredClone(c.desk)},
  notes:['opening width/height/depth scale 1.25','baseHeight held fixed; no new step at floor','all-garden geometry is a calculation candidate, not applied to main garden','stored positions remain normalized old-local coordinates; view adapters scale offsets, never rewrite DB']};
 return {original:old,proposed,config,metrics};
}
export function expandedSlotCamera(originalConfig,slot,scale=1.25){const p=slotCamera({...originalConfig},slot);return {...p,x:slot.x-Math.sin(slot.yaw)*1.10*scale,z:slot.z-Math.cos(slot.yaw)*1.10*scale,y:slot.y+.12*scale,target:{x:slot.x,y:slot.y-.01*scale,z:slot.z}};}
export function candidateGround(layout,x,z){const c=layout.config;if(Math.abs(Math.hypot(x,z)-c.ringRadius)<=c.ringWidth/2)return true;for(const g of layout.gardens){if(Math.hypot(x-g.x,z-g.z)<=c.floorRadius)return true;const a=ringPoint(c,g.angle),b=toWorld(g,0,c.gardenEntryLocalZ),dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a.x-t*dx,z-a.z-t*dz)<=c.mainPathWidth/2)return true;}return false;}
export function candidateBlocked(layout,x,z){const c=layout.config;if(Math.hypot(x,z)>EXPANSION.walkBoundary||!candidateGround(layout,x,z))return true;for(const g of layout.gardens){const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d>c.gardenRadius+c.wallThickness+.5)continue;const a=Math.atan2(Math.cos(g.angle)*dx-Math.sin(g.angle)*dz,Math.sin(g.angle)*dx+Math.cos(g.angle)*dz);if(d>c.gardenRadius-.45&&d<c.gardenRadius+c.wallThickness+.25&&Math.abs(a)<layout.totalArc/2+.04)return true;const p={x:Math.cos(g.angle)*dx-Math.sin(g.angle)*dz,z:Math.sin(g.angle)*dx+Math.cos(g.angle)*dz};if(Math.abs(p.x+2.45*1.25)<1.20&&Math.abs(p.z+2.5*1.25)<.52)return true;}
 return false;}
