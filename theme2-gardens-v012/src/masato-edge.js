import * as T from '../vendor/three.module.js';
import {MASATO} from './masato-ground.js?v=mx378twb';
import {workshopDoor,WORKSHOP} from './workshop-plan.js?v=mx378twb';
import {toLocal} from './layout.js?v=mx378twb';
// Merge shallow earth shoulders into the one existing terrain. Stone, walking
// heights and navigation stay untouched; no overlay plane or extra draw call.
export function integrateMasatoEdges(mesh,items,paving,layout){
 const c=layout.config,key=(x,z)=>x.toFixed(5)+','+z.toFixed(5),numKey=(x,z)=>(Math.round(x*1000)+131072)*262144+(Math.round(z*1000)+131072),occupied=new Set(items.map(p=>numKey(p.x,p.z))),polygons=new Map(),door=workshopDoor(c),width=.24,top=-.028;
 const pavingAt=(x,z)=>{let bestX=0,bestZ=0,d=Infinity;const col=Math.round(x/paving.spacing),row=Math.round(z/paving.spacing);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const p=paving.site(col+i,row+j),dd=(p.x-x)**2+(p.z-z)**2;if(dd<d){d=dd;bestX=p.x;bestZ=p.z;}}return occupied.has(numKey(bestX,bestZ));};
 const protect=(x,z)=>{for(const b of[c.shop,c.desk])if(Math.abs(x-b.x)<b.width/2+.08&&Math.abs(z-b.z)<b.depth/2+.08)return true;if(Math.abs(x-door.x)<1.15&&z>door.z-.10&&z<door.z+1.0)return true;for(const g of layout.gardens){const p=toLocal(g,x,z),r=Math.hypot(p.x,p.z);if(r<c.gardenRadius-.55||r>c.gardenRadius+1)continue;const a=Math.atan2(p.x,p.z);if(g.walls.some(w=>a>w.start-.025&&a<w.end+.025))return true;}return false;};
 const old=mesh.geometry,positions=Array.from(old.attributes.position.array),uvs=Array.from(old.attributes.uv.array),indices=Array.from(old.index.array);let edges=0;
 const add=(x,y,z)=>{const index=positions.length/3;positions.push(x,-z,y-MASATO.height);uvs.push(.5+x/(2*MASATO.radius),.5-z/(2*MASATO.radius));return index;};
 for(const item of items){let poly=polygons.get(item.geometry);if(!poly){const p=item.geometry.attributes.position,unique=new Map();for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i))<1e-6)unique.set(key(p.getX(i),p.getZ(i)),[p.getX(i),p.getZ(i)]);poly=[...unique.values()].sort((a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]));polygons.set(item.geometry,poly);}const n=poly.length;if(n<3)continue;
  const outward=poly.map((a,i)=>{const b=poly[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);return[dz/length,-dx/length];});
  const outer=poly.map((v,i)=>{const a=outward[(i+n-1)%n],b=outward[i],x=a[0]+b[0],z=a[1]+b[1],length=Math.hypot(x,z),nx=x/length,nz=z/length,reach=Math.min(.32,width/Math.max(.5,nx*b[0]+nz*b[1]));return[v[0]+nx*reach,v[1]+nz*reach];});
  for(let i=0;i<n;i++){const j=(i+1)%n,a=poly[i],b=poly[j],normal=outward[i],mx=item.x+(a[0]+b[0])/2,mz=item.z+(a[1]+b[1])/2;if(pavingAt(mx+normal[0]*.045,mz+normal[1]*.045)||protect(mx,mz)||protect(mx+normal[0]*width,mz+normal[1]*width))continue;
   if([a,b,outer[i],outer[j]].some(v=>protect(item.x+v[0],item.z+v[1])))continue;const ai=add(item.x+a[0]+normal[0]*.002,top,item.z+a[1]+normal[1]*.002),bi=add(item.x+b[0]+normal[0]*.002,top,item.z+b[1]+normal[1]*.002),ao=add(item.x+outer[i][0],MASATO.height-.001,item.z+outer[i][1]),bo=add(item.x+outer[j][0],MASATO.height-.001,item.z+outer[j][1]);indices.push(ai,bi,ao,bi,bo,ao);edges++;
  }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();mesh.geometry=geometry;old.dispose();mesh.userData.earthShoulder={edges,width,upperY:top,extraTriangles:edges*2,affectsMovement:false};return mesh.userData.earthShoulder;
}
