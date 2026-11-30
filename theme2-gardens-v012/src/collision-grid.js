import {insideWorkshop,workshopAccess} from './workshop-plan.js?v=mx378twb';
// Same collision predicates as the previous expanded map; static props are spatially indexed.
export function indexedCollision(layout,plants=[],forest=[],lanterns=[]){const c=layout.config,cell=2,grid=new Map(),gardens=layout.gardens.map(g=>({...g,cos:Math.cos(g.angle),sin:Math.sin(g.angle)}));
 const add=(p,r)=>{for(let x=Math.floor((p.x-r)/cell);x<=Math.floor((p.x+r)/cell);x++)for(let z=Math.floor((p.z-r)/cell);z<=Math.floor((p.z+r)/cell);z++){const key=x+','+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push({x:p.x,z:p.z,r2:r*r});}};
 for(const p of plants)add(p,(p.size||1)*.75+(c.avatar?.radius??.22)-.04);for(const p of lanterns)add(p,.17+(c.avatar?.radius??.22));for(const p of forest)add(p,.7);
 return(x,z)=>{if(Math.hypot(x,z+240)<25.5)return false;const r=Math.hypot(x,z);if((r>(c.worldBoundary||34)&&!insideWorkshop(c,x,z,.2)&&!workshopAccess(c,x,z,.1)&&!(z>0&&z<44&&Math.abs(x)<7))||r<c.treeRootClearance)return true;
  for(const g of gardens){const dx=x-g.x,dz=z-g.z;if(dx*dx+dz*dz>(c.gardenEnvelopeRadius+.5)**2)continue;const lx=g.cos*dx-g.sin*dz,lz=g.sin*dx+g.cos*dz,d=Math.hypot(lx,lz),a=Math.atan2(lx,lz);if(d>c.gardenRadius-.155*(c.nicheScale||1)-(c.avatar?.radius??.22)&&d<c.gardenRadius+c.wallThickness+.23&&Math.abs(a)<layout.totalArc/2+.04)return true;if(Math.abs(lx+2.45*(c.nicheScale||1))<1.0*(c.nicheScale||1)&&Math.abs(lz+2.5*(c.nicheScale||1))<.45*(c.nicheScale||1))return true;}
  for(const p of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[])if((x-p.x)**2+(z-p.z)**2<p.r2)return true;return false;};
}
