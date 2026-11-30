// Screen-space allocation. Retained labels win ties; selected person wins first.
export function intersects(a,b,gap=3){return a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;}
export function allocateLabels(candidates,reserved,previous,selected,width,height){
 const ordered=[...candidates].sort((a,b)=>(b.id===selected)-(a.id===selected)||(previous.has(b.id)-previous.has(a.id))||a.distance-b.distance||a.id-b.id),accepted=new Set(),boxes=[...reserved];
 for(const a of ordered){const r=a.rect;if(r.x<4||r.y<56||r.x+r.w>width-4||r.y+r.h>height-70||boxes.some(b=>intersects(r,b)))continue;accepted.add(a.id);boxes.push(r);}
 return accepted;
}
