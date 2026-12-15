import {addOpenShowroom} from './open-showroom.js';
import {counterHeight,displayHeight,characterDiameter} from './world-character-units.js';

import {t as trText,drawFittedCanvasText} from './starlight-i18n.js?v=20261215bh1506';
import * as T from '../vendor/three.module.js';import {makeShop} from './model.js';import {roundedBox} from './materials.js';import {batchStatic} from './batch.js';import {WORKSHOP as P,insideWorkshop,workshopWorld} from './workshop-plan.js';
export function makeExpandedWorkshop(scene,c){
 const kit=makeShop(scene,c.shop.widthScale);scene.remove(kit.root);
 const outer=new T.Group(),root=new T.Group();root.scale.x=c.shop.widthScale;outer.add(root);scene.add(outer);outer.name='Expanded memory workshop';
 const wood=kit.wood.clone(),dark=wood.clone(),trim=wood.clone(),roofMat=new T.MeshStandardMaterial({color:0x45372f,roughness:.92});wood.color.setHex(0x805d3e);dark.color.setHex(0x463426);trim.color.setHex(0xb88a5a);const cream=new T.MeshStandardMaterial({color:0xb79165,roughness:1}),purple=new T.MeshStandardMaterial({color:0x655d70,roughness:1}),colliders=[],cutaways=[],hits=[];
 const mesh=(geo,mat,x,y,z,parent=root)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 const box=(x,y,z,w,h,d,mat=wood,parent=root)=>mesh(roundedBox(w,h,d,.015),mat,x,y,z,parent);
 const section=(name)=>{const g=new T.Group();g.name=name;g.userData.preserveBatch=true;root.add(g);cutaways.push(g);return g;};
 const block=(x,z,w,d)=>colliders.push({x,z,w,d});const H=P.wall,C=P.ceiling;const probing=typeof location!=='undefined'&&new URLSearchParams(location.search).get('surfaceProbe')==='1';const tag=(o,key)=>{o.userData.surfaceProbe=key;if(probing)o.userData.preserveBatch=true;return o;};
 tag(box(0,.0775,0,2*H+.25,.235,2*H+.25,kit.stone),'foundation');
 for(let i=0,n=Math.ceil(2*H/.27);i<n;i++)box(-H+(i+.5)*2*H/n,.24,0,2*H/n-.012,.10,2*H,wood);
 // Open central threshold: ramp is constructed with the showroom furniture.
 const window=(g,x,z,w,side=false)=>{const group=new T.Group();group.position.set(x,1.75,z);if(side)group.rotation.y=Math.PI/2;g.add(group);const glass=new T.MeshPhysicalMaterial({color:0xd5d8e7,transparent:true,opacity:.055,depthWrite:false,roughness:.4,side:T.DoubleSide});const pane=box(0,0,0,w,1.8,.015,glass,group);pane.castShadow=false;for(const xx of[-w/2,w/2])box(xx,0,0,.10,2.0,.16,trim,group);for(const yy of[-.94,.94])box(0,yy,0,w+.16,.10,.16,trim,group);for(const xx of[-w/6,w/6])box(xx,0,0,.035,1.8,.08,dark,group);};
 const walls={front:section('Front wall cutaway'),back:section('Back wall cutaway'),left:section('Left wall cutaway'),right:section('Right wall cutaway')};
 for(const [name,g]of Object.entries(walls)){const side=name==='left'||name==='right',v=(name==='left'||name==='back')?-H:H;
  for(let i=0,n=Math.ceil(2*H/.18);i<n;i++){const u=-H+(i+.5)*2*H/n,door=name==='front'&&Math.abs(u)<P.entryHalf+.06,win=name==='front'?Math.abs(u-3.04)<1.13||Math.abs(u+3.04)<1.13:[-2.7,0,2.7].some(mid=>Math.abs(u-mid)<1.05);const add=(bottom,top)=>box(side?v:u,(bottom+top)/2,side?u:v,side?.12:2*H/n-.012,top-bottom,side?2*H/n-.012:.12,wood,g);if(door)add(2.85,C);else if(win){add(.30,.80);add(2.70,C);}else add(.30,C);}
  if(name!=='front')for(const u of[-2.7,0,2.7])window(g,side?v:u,side?u:v,2.1,side);
  if(!side){box(0,C-.05,v,2*H+.16,.18,.20,trim,g);}else box(v,C-.05,0,.20,.18,2*H+.16,trim,g);
 }
 const posts=section('Corner posts local occlusion');for(const x of[-H,H])for(const z of[-H,H])box(x,(C+.3)/2,z,.21,C-.3,.21,trim,posts);
 block(0,-H,2*H,.20);block(-H,0,.20,2*H);block(H,0,.20,2*H);block((-H-P.entryHalf)/2,H,H-P.entryHalf,.20);block((H+P.entryHalf)/2,H,H-P.entryHalf,.20);
 const roof=section('Roof and eaves cutaway'),slope=Math.atan2(1.75,H+.42),slant=Math.hypot(H+.42,1.75),depth=2*H+1.05;
 for(const sign of[-1,1]){const skin=box(sign*(H+.42)/2,C+.875,0,slant,.14,depth,dark,roof);skin.rotation.z=-sign*slope;tag(skin,'roof-sheet');const rows=Math.ceil(slant/.32),cols=Math.ceil(depth/.42),tiles=new T.InstancedMesh(roundedBox(slant/rows-.012,.06,depth/cols-.012,.012),roofMat,rows*cols),o=new T.Object3D();let k=0;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const u=(i+.5)/rows*(H+.42);o.position.set(sign*u,C+1.80-u*Math.tan(slope),-depth/2+(j+.5)*depth/cols);o.rotation.z=-sign*slope;o.updateMatrix();tiles.setMatrixAt(k++,o.matrix);}tiles.userData.surfaceProbe='roof-tiles';tiles.castShadow=tiles.receiveShadow=true;roof.add(tiles);}
 tag(box(0,C+1.79,0,.20,.18,depth+.12,dark,roof),'ridge');
 // Continuous structural ceiling and gable infill. Never toggle the whole roof off.
 const ceiling=new T.Group();ceiling.name='Continuous timber ceiling';ceiling.userData.surfaceProbe='ceiling';ceiling.userData.preserveBatch=true;root.add(ceiling);const ceilingWood=wood.clone();ceilingWood.side=T.DoubleSide;
 for(let i=0,n=Math.ceil(2*H/.28);i<n;i++)box(-H+(i+.5)*2*H/n,C-.035,0,2*H/n-.008,.10,2*H+.20,ceilingWood,ceiling);
 for(const x of[-H,H])box(x,C+.08,0,.22,.22,2*H+.22,trim,ceiling);
 for(const [name,z]of[['front',H],['back',-H]])for(let i=0,n=Math.ceil(2*H/.18);i<n;i++){const x=-H+(i+.5)*2*H/n,top=C+1.75-Math.abs(x)*Math.tan(slope)-.045,bottom=C-.08;box(x,(top+bottom)/2,z,2*H/n-.008,top-bottom,.12,wood,walls[name]);}
 batchStatic(ceiling);ceiling.userData.closedTimberCeiling=true;
 // No door mesh, hinge, animation, or door collider in the active showroom.
 const desk=section('Rear central maker counter'),d=P.desk;
 const counterTop=P.floor+counterHeight(c)/c.shop.scale,counterBody=counterTop-.12-P.floor;
 box(d.x,P.floor+counterBody/2,d.z,2.60,counterBody,.72,wood,desk);box(d.x,counterTop-.06,d.z,2.74,.12,.88,cream,desk);block(d.x,d.z,2.84,1.0);
 block(P.staff.x,P.staff.z,characterDiameter(c)/(c.shop.scale*c.shop.widthScale),characterDiameter(c)/c.shop.scale);
 const tableTop=P.floor+displayHeight(c)/c.shop.scale,tableBody=tableTop-.10-P.floor;const table=section('Selected toy preview table');box(P.display.x,P.floor+tableBody/2,P.display.z,1.6,tableBody,1.0,wood,table);box(P.display.x,tableTop-.05,P.display.z,1.68,.10,1.06,cream,table);block(P.display.x,P.display.z,1.8,1.18);
 const shelf=section('Own toy shelf');for(const z of[-.65,2.65])box(P.shelf.x,1.20,z,.43,1.82,.10,dark,shelf);for(const y of[.42,1.05,1.68])box(P.shelf.x,y,P.shelf.z,.58,.09,3.4,trim,shelf);box(P.shelf.x+.25,1.08,P.shelf.z,.06,1.78,3.4,wood,shelf);block(P.shelf.x,P.shelf.z,.72,3.55);
 const backdropZ=-P.half+.035,stageFront=P.studio.z+1,stageDepth=stageFront-backdropZ;
 const studio=new T.Group();studio.name='Purple physical photo backdrop';studio.userData.preserveBatch=true;root.add(studio);cutaways.push(studio);
 box(P.studio.x,P.floor+.001,(backdropZ+stageFront)/2,2.1,.002,stageDepth,purple,studio);
 box(P.studio.x,P.floor+1.15,backdropZ,2.1,2.30,.04,purple,studio);
 for(const x of[-1.10,1.10])box(P.studio.x+x,P.floor+1.17,backdropZ,.04,2.34,.04,cream,studio);
 block(P.studio.x,backdropZ,2.25,.16);
 addOpenShowroom({root,box,mesh,block,wood,dark,trim,H,C,floor:P.floor,worldScale:c.shop.scale});
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;const ctx=signCanvas.getContext('2d');const drawSign=()=>{ctx.fillStyle='#c79d6c';ctx.fillRect(0,0,1024,256);drawFittedCanvasText(ctx,trText('signWorkshop'),512,134,920,{baseSize:130,minSize:54,weight:'700',color:'#493423',align:'center'});};drawSign();const tex=new T.CanvasTexture(signCanvas);tex.colorSpace=T.SRGBColorSpace;box(0,3.02,H+.10,2.1,.49,.04,dark,walls.front);const signFace=mesh(new T.PlaneGeometry(2.0,.43),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,3.02,H+.123,walls.front);signFace.name='Readable exterior workshop sign';signFace.castShadow=false;
 const plaqueRedraws=[()=>{drawSign();tex.needsUpdate=true;}];
 const plaque=(key,x,y,z,width,parent,angle=0)=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=192;const tx=cv.getContext('2d');const drawPlaque=()=>{tx.fillStyle='#e4d5bd';tx.fillRect(0,0,1024,192);drawFittedCanvasText(tx,trText(key),512,102,940,{baseSize:105,minSize:46,weight:'700',color:'#303447',align:'center'});};drawPlaque();const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;plaqueRedraws.push(()=>{drawPlaque();texture.needsUpdate=true;});const mount=new T.Group();mount.position.set(x,y,z);mount.rotation.y=angle;parent.add(mount);box(0,0,-.012,width+.035,.18,.025,dark,mount);const plane=mesh(new T.PlaneGeometry(width,.15),new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.FrontSide}),0,0,.003,mount);plane.name='Mounted single-sided '+key;plane.castShadow=false;};
 plaque('signWsMake',-H+.075,1.55,P.desk.z,.95,walls.left,Math.PI/2);
 plaque('signWsMine',H-.075,1.55,P.shelf.z,.85,walls.right,-Math.PI/2);
 plaque('signWsDisplay',P.display.x,tableTop-.20,P.display.z+.535,.75,table);
 plaque('signWsPhoto',P.studio.x,1.85,backdropZ+.03,.85,studio);
 globalThis.addEventListener?.('petstarway-lang-change',()=>{for(const fn of plaqueRedraws)fn();});
 for(const group of cutaways){batchStatic(group);group.traverse(o=>{if(o.isMesh)o.userData.cameraCutaway=true;});}

 const addHit=(kind,x,y,z,w,h,d)=>{const o=mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),x,y,z);o.userData.workshopAction=kind;o.userData.cameraCutaway=true;o.castShadow=false;o.receiveShadow=false;hits.push(o);return o;};
 addHit('make',P.desk.x,counterTop,P.desk.z,2.84,1.1,1.0);addHit('display',P.display.x,tableTop,P.display.z,1.85,.9,1.3);addHit('inventory',P.shelf.x,1.1,P.shelf.z,.85,1.9,3.6);addHit('photo',P.studio.x,1.0,P.studio.z,2.1,1.8,1.9);

 return{...kit,root:outer,inner:root,hinge:null,colliders,doorMeshes:[],hits,cutaways,closedCeiling:ceiling,tableTop,displayWorld:workshopWorld(c,P.display.x,P.display.z,tableTop),shelfWorld:workshopWorld(c,P.shelf.x-.12,P.shelf.z,.48),studioWorld:workshopWorld(c,P.studio.x,P.studio.z,.32),ceiling:C,counterTopWorld:counterTop*c.shop.scale};
}
