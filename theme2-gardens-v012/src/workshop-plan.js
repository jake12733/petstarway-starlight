export const WORKSHOP=Object.freeze({factor:Math.sqrt(3),oldHalf:2.64,half:2.64*Math.sqrt(3),wall:2.64*Math.sqrt(3)+.06,ceiling:3.85,center:{x:-7.8,z:34.5},floor:.29,counterHeight:.3927,doorX:0,entryHalf:1.5,desk:{x:0,z:-3.0},staff:{x:0,z:-3.98},display:{x:-2.7,z:2.1},shelf:{x:3.95,z:1.0},studio:{x:3.2,z:-3.15}});
export function workshopMetrics(c){const s=c.shop.scale,w=c.shop.widthScale||1,old=[5.28*s*w,5.28*s],after=old.map(n=>n*Math.sqrt(3));return{before:{width:old[0],depth:old[1],area:old[0]*old[1]},after:{width:after[0],depth:after[1],area:after[0]*after[1]},ratio:3,clearCeiling:(WORKSHOP.ceiling-WORKSHOP.floor)*s};}
export function workshopWorld(c,x,z,y=WORKSHOP.floor){return{x:c.shop.x+x*c.shop.scale*c.shop.widthScale,z:c.shop.z+z*c.shop.scale,y:y*c.shop.scale};}
export function workshopLocal(c,x,z){return{x:(x-c.shop.x)/(c.shop.scale*c.shop.widthScale),z:(z-c.shop.z)/c.shop.scale};}
export function workshopDoor(c){const p=workshopWorld(c,WORKSHOP.doorX,WORKSHOP.wall+.09);return{...p,approachZ:p.z+1.30};}
export function insideWorkshop(c,x,z,padding=0){if(!c.shop.workshopExpanded)return false;const p=workshopLocal(c,x,z);return Math.abs(p.x)<WORKSHOP.half+padding&&Math.abs(p.z)<WORKSHOP.half+padding;}
export function workshopAccess(c,x,z,padding=0){
 if(!c.shop.workshopExpanded)return false;
 const entry=workshopDoor(c),inner=workshopWorld(c,WORKSHOP.doorX,WORKSHOP.half-.55);
 const halfWidth=WORKSHOP.entryHalf*c.shop.scale*c.shop.widthScale;
 // Join the interior, ramp and existing lateral garden path with overlap.
 // The former approach-only strip left a world-boundary rejection gap.
 const threshold=Math.abs(x-entry.x)<=halfWidth+padding&&z>=inner.z-padding&&z<=entry.approachZ+1.12+padding;
 const approach=x>=Math.min(0,entry.x)-1.1-padding&&x<=1.1+padding&&Math.abs(z-entry.approachZ)<=1.12+padding;
 // Keep the cleared former front-pot footprints connected to the entrance.
 // This is a narrow facade apron, not an expansion of the whole map boundary.
 const p=workshopLocal(c,x,z);
 const apron=Math.abs(p.x)<=3.5+padding/(c.shop.scale*c.shop.widthScale)&&p.z>=WORKSHOP.wall+.5-padding/c.shop.scale&&p.z<=WORKSHOP.wall+1.65+padding/c.shop.scale;
 const dx=Math.abs(x-c.shop.x),dz=Math.abs(z-c.shop.z);
 const hx=WORKSHOP.wall*c.shop.scale*c.shop.widthScale,hz=WORKSHOP.wall*c.shop.scale;
 const perimeter=dx<=hx+2+padding&&dz<=hz+2+padding&&(dx>=hx-.05-padding||dz>=hz-.05-padding);
 return threshold||approach||apron||perimeter;
}
export function workshopExitPoints(c,from){if(!insideWorkshop(c,from.x,from.z)&&!workshopAccess(c,from.x,from.z))return[];const door=workshopDoor(c),points=[];if(insideWorkshop(c,from.x,from.z))points.push(workshopWorld(c,WORKSHOP.doorX,.5));points.push({x:door.x,z:door.approachZ},{x:0,z:door.approachZ});return points;}
