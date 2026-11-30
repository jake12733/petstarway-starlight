import {indexedCollision} from './collision-grid.js?v=mx378twb';
export const rad=d=>d*Math.PI/180;
export function createLayout(c){
 const wallArc=c.columns*c.columnPitch/c.gardenRadius,total=c.wallsPerGarden*wallArc+(c.wallsPerGarden-1)*rad(c.wallGapDegrees),gardens=[],slots=[];
 for(let g=0;g<c.gardenCount;g++){const angle=rad(c.gardenFirstAngle+(c.gardenLastAngle-c.gardenFirstAngle)*g/(c.gardenCount-1)),garden={index:g+1,id:`G${String(g+1).padStart(2,'0')}`,angle,x:c.gardenDistance*Math.sin(angle),z:c.gardenDistance*Math.cos(angle),walls:[]};
  for(let w=0;w<c.wallsPerGarden;w++){const start=total/2-(w+1)*wallArc-w*rad(c.wallGapDegrees),wall={index:w+1,start,end:start+wallArc,angle:start+wallArc/2};garden.walls.push(wall);
   for(let row=1;row<=c.tiers;row++)for(let col=1;col<=c.columns;col++){const a=wall.end-(col-.5)*wallArc/c.columns,local={x:Math.sin(a)*c.gardenRadius,z:Math.cos(a)*c.gardenRadius},world=toWorld(garden,local.x,local.z);slots.push({id:`T2-${garden.id}-W${String(w+1).padStart(2,'0')}-R${row}-C${String(col).padStart(2,'0')}`,garden:g+1,wall:w+1,row,col,angle:a,y:c.baseHeight+(row-.5)*c.rowPitch,...world,yaw:angle+a,local});}
  }gardens.push(garden);
 }return{config:c,gardens,slots,wallArc,totalArc:total,slotById:new Map(slots.map(s=>[s.id,s]))};
}
export function toWorld(g,x,z){return{x:g.x+Math.cos(g.angle)*x+Math.sin(g.angle)*z,z:g.z-Math.sin(g.angle)*x+Math.cos(g.angle)*z};}
export function toLocal(g,x,z){const dx=x-g.x,dz=z-g.z;return{x:Math.cos(g.angle)*dx-Math.sin(g.angle)*dz,z:Math.sin(g.angle)*dx+Math.cos(g.angle)*dz};}
export function ringPoint(c,a,r=c.ringRadius){return{x:Math.sin(a)*r,z:Math.cos(a)*r};}
export function slotCamera(c,slot){return{x:slot.x-Math.sin(slot.yaw)*1.10*(c.nicheScale||1),y:slot.y+.12,z:slot.z-Math.cos(slot.yaw)*1.10*(c.nicheScale||1),target:{x:slot.x,y:slot.y-.01,z:slot.z}};}
export function circleRoute(c,from,garden){let a=Math.atan2(from.x,from.z);const r=Math.hypot(from.x,from.z),points=[];if(from.z>c.ringRadius&&Math.abs(from.x)<3.0){a=0;points.push(ringPoint(c,0));}else points.push(ringPoint(c,a));let delta=garden.angle-a;while(delta>Math.PI)delta-=2*Math.PI;while(delta< -Math.PI)delta+=2*Math.PI;const steps=Math.ceil(Math.abs(delta)/.12);for(let i=1;i<=steps;i++)points.push(ringPoint(c,a+delta*i/steps));points.push(toWorld(garden,0,c.gardenEntryLocalZ));points.push(toWorld(garden,0,-2.0));return points;}
export const makeCollision=indexedCollision;
