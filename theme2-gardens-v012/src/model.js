// Isolated work: empty initial display; no synthetic customer works.
import * as T from '../vendor/three.module.js';
export function makeShop(scene,widthScale=1){
 let seed=440;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const outer=new T.Group(),root=new T.Group();outer.add(root);root.scale.x=widthScale;scene.add(outer);const colliders=[],doorMeshes=[];
 const loader=new T.TextureLoader(),oak=loader.load('assets/hd/oak.webp');oak.colorSpace=T.SRGBColorSpace;oak.wrapS=oak.wrapT=T.RepeatWrapping;oak.repeat.set(1,2);oak.anisotropy=4;
 function noiseTexture(){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),d=ctx.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=145+random()*65;d.data.set([v,v,v,255],i);}ctx.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return t;}
 const rough=noiseTexture(),wood=new T.MeshStandardMaterial({color:0xb3834e,map:oak,roughness:.78,bumpMap:oak,bumpScale:.018}),dark=wood.clone();dark.color.set(0x765038);
 const trim=wood.clone();trim.color.set(0xc89a60);const roofmat=new T.MeshStandardMaterial({color:0xffffff,roughness:.87,bumpMap:rough,bumpScale:.025});
 const stone=new T.MeshStandardMaterial({color:0x847d7d,roughness:.93,bumpMap:rough,bumpScale:.04}),brass=new T.MeshStandardMaterial({color:0xb68b45,metalness:.65,roughness:.45}),iron=new T.MeshStandardMaterial({color:0x302e32,metalness:.6,roughness:.55});
 const plaster=new T.MeshStandardMaterial({color:0xc9ad7c,roughness:.9});const leafmat=new T.MeshStandardMaterial({color:0x385b32,roughness:.85,side:T.DoubleSide});
 const sharedBox=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8),cylinder=new T.CylinderGeometry(1,1,1,12);
 const roundCache=new Map();function rounded(w,h,d,b=.035){const key=[w,h,d,b].join();if(roundCache.has(key))return roundCache.get(key);b=Math.min(b,w*.2,h*.2,d*.2);const shape=new T.Shape();const x=-w/2,y=-h/2;shape.moveTo(x+b,y);shape.lineTo(x+w-b,y);shape.quadraticCurveTo(x+w,y,x+w,y+b);shape.lineTo(x+w,y+h-b);shape.quadraticCurveTo(x+w,y+h,x+w-b,y+h);shape.lineTo(x+b,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-b);shape.lineTo(x,y+b);shape.quadraticCurveTo(x,y,x+b,y);const geo=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,d-b*2),bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:b*.5,bevelThickness:b,curveSegments:3});geo.translate(0,0,-d/2+b);roundCache.set(key,geo);return geo;}
 function mesh(g,m,x,y,z,parent=root){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(x,y,z,w,h,d,m=wood,parent=root,bevel=true){const o=mesh(bevel?rounded(w,h,d):sharedBox,m,x,y,z,parent);if(!bevel)o.scale.set(w,h,d);return o;}
 function ball(x,y,z,sx,sy,sz,m,parent=root){const o=mesh(sphere,m,x,y,z,parent);o.scale.set(sx,sy,sz);return o;}
 function beam(a,b,w=.16,m=trim,parent=root){const va=new T.Vector3(...a),vb=new T.Vector3(...b),o=box(0,0,0,w,va.distanceTo(vb),w,m,parent);o.position.copy(va.add(vb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...b).sub(new T.Vector3(...a)).normalize());return o;}
 function blocker(x,z,w,d){colliders.push({x,z,w,d});}
 // Stone plinth and real individual floorboards share one continuous interior.
 box(0,.08,0,5.7,.23,5.7,stone);for(let j=0;j<20;j++)box(-2.57+j*.27,.24,0,.258,.10,5.35,wood,root,false);
 for(let side=0;side<4;side++)for(let j=0;j<9;j++){const a=(j-4)*.62,x=side===0||side===2?a:(side===1?2.79:-2.79),z=side===1||side===3?a:(side===0?2.79:-2.79);box(x,.13,z,side%2?.14:.59,.26,side%2?.59:.14,stone);}
 box(1.35,.10,3.04,1.65,.20,.58,stone);box(1.35,.02,3.4,1.93,.12,.42,stone);
 // Wall boards are split at the front window, left window and door, never overlaid on a sealed box.
 function board(x,z,bottom,top,side){if(top-bottom<.03)return;box(x,(top+bottom)/2,z,side?.12:.175,top-bottom,side?.175:.12,wood,root,false);}
 for(let i=0;i<30;i++){const a=-2.61+i*.18;
  if(a<.57||a>2.14){if(a>-2.26&&a<.18){board(a,2.7,.3,.73,false);board(a,2.7,2.46,2.99,false);}else board(a,2.7,.3,2.99,false);}else board(a,2.7,2.62,2.99,false);
  board(a,-2.7,.3,2.99,false);
  if(a>-.98&&a<.98){board(-2.7,a,.3,.85,true);board(-2.7,a,2.44,2.99,true);}else board(-2.7,a,.3,2.99,true);
  board(2.7,a,.3,2.99,true);
 }
 blocker(0,-2.7,5.6,.22);blocker(-2.7,0,.22,5.6);blocker(2.7,0,.22,5.6);blocker(-1.08,2.7,3.26,.22);blocker(2.45,2.7,.58,.22);
 for(const sx of [-1,1])for(const sz of [-1,1]){box(sx*2.67,1.62,sz*2.67,.23,2.88,.23,trim);box(sx*2.67,.28,sz*2.67,.35,.35,.35,stone);}
 for(const z of [-2.72,2.72]){box(0,.46,z,5.5,.16,.18,dark);box(0,2.91,z,5.65,.22,.22,trim);}
 for(const x of [-2.72,2.72]){box(x,.46,0,.18,.16,5.45,dark);box(x,2.91,0,.22,.22,5.65,trim);}
 // Deep gable eaves, two pitched roof skins, overlapping three-dimensional tile rows.
 const slope=Math.atan2(1.72,3.22),slant=Math.hypot(1.72,3.22);
 for(const side of [-1,1]){
  const skin=box(side*1.61,3.87,0,slant,.14,6.6,dark);skin.rotation.z=-side*slope;
  const tiles=new T.InstancedMesh(rounded(slant/12+.08,.095,.44,.025),roofmat,12*16);tiles.castShadow=true;tiles.receiveShadow=true;const dummy=new T.Object3D();let index=0;
  for(let row=0;row<12;row++)for(let j=0;j<16;j++){const u=(row+.5)/12*3.22;dummy.position.set(side*u,4.73-u*Math.tan(slope)+.14, -3.30+(j+.5)*.4125+(row%2?.07:0));dummy.rotation.set(0,0,-side*slope);dummy.updateMatrix();tiles.setMatrixAt(index,dummy.matrix);tiles.setColorAt(index++,new T.Color().setHSL(.69,.13,.31+random()*.09));}root.add(tiles);
  for(const z of [-3.23,3.23])beam([0,4.77,z],[side*3.28,3.01,z],.23,trim);
  box(side*3.23,3.01,0,.19,.23,6.65,trim);
  for(let j=0;j<12;j++){const z=-2.9+j*.53;beam([0,4.63,z],[side*3.20,2.92,z],.11,dark);}
 }
 box(0,4.83,0,.23,.20,6.85,dark);for(const z of [-3.36,3.36])ball(0,4.86,z,.17,.20,.17,dark);
 // Gable vertical infill. Real rafters remain visible from inside.
 for(const z of [-2.70,2.70])for(let i=0;i<27;i++){const x=(i-13)*.19,h=1.57-Math.abs(x)*Math.tan(slope);if(h>0)box(x,3.07+h/2,z,.18,h,.12,wood,root,false);}
 for(const z of [-2.75,2.75]){box(0,3.05,z,5.55,.17,.21,trim);beam([0,3.05,z],[0,4.65,z],.18,trim);for(const sx of [-1,1])beam([sx*2.51,3.1,z],[sx*.85,3.97,z],.14,trim);}
 for(const x of [-2.65,2.65])for(const z of [-2.64,0,2.64])beam([x,2.3,z],[x+(x<0?-.48:.48),2.96,z],.14,trim);
 // Transparent glazing: the viewer sees the same shelf meshes through both windows.
 const glass=new T.MeshPhysicalMaterial({color:0xb8d5df,transparent:true,opacity:.10,roughness:.12,metalness:.08,depthWrite:false,side:T.DoubleSide});
 function windowAt(x,y,z,w,h,side=false){const group=new T.Group();group.position.set(x,y,z);if(side)group.rotation.y=-Math.PI/2;root.add(group);box(0,0,0,w,h,.028,glass,group,false);for(const sx of [-1,1])box(sx*w/2,0,0,.13,h+.22,.22,trim,group);for(const yy of [-h/2,h/2])box(0,yy,0,w+.22,.13,.26,trim,group);for(let j=1;j<4;j++)box(-w/2+w*j/4,0,.04,.045,h,.10,dark,group);for(const yy of [-h/6,h/6])box(0,yy,.04,w,.045,.10,dark,group);box(0,-h/2-.07,.10,w+.34,.10,.38,dark,group);}
 windowAt(-1.02,1.61,2.74,2.32,1.69);windowAt(-2.74,1.65,0,1.96,1.58,true);
 // Hinged right-hand door, subdivided lower panel and transparent upper panes.
 const hinge=new T.Group();hinge.position.set(2.13,.29,2.79);root.add(hinge);const doorW=1.43;
 box(-doorW/2,1.17,0,doorW,2.34,.12,wood,hinge);const doorGlass=new T.MeshPhysicalMaterial({color:0xe6d5b6,transparent:true,opacity:.07,roughness:.12,depthWrite:false});
 // Cutout is actual absence of the upper wooden core, rebuilt as rails + glass.
 const core=hinge.children.pop();hinge.remove(core); // children.pop removes parent reference from array, mesh is deliberately discarded.
 box(-doorW/2,.51,0,doorW,1.02,.11,wood,hinge);box(-doorW/2,1.68,0,doorW-.17,1.15,.024,doorGlass,hinge,false);
 for(const xx of [-doorW+.07,-.07])box(xx,1.18,0,.13,2.35,.15,trim,hinge);for(const yy of [.10,1.07,2.29])box(-doorW/2,yy,0,doorW,.12,.15,trim,hinge);for(const xx of [-doorW*2/3,-doorW/3])box(xx,1.68,.035,.045,1.14,.1,dark,hinge);box(-doorW/2,1.68,.035,doorW,.045,.1,dark,hinge);
 for(const xx of [-1.12,-.38])box(xx,.52,.075,.57,.69,.035,dark,hinge);box(-1.29,1.05,.12,.045,.25,.045,iron,hinge);ball(-1.29,1.05,.17,.05,.06,.04,brass,hinge);doorMeshes.push(...hinge.children);
 for(const x of [.65,2.2])box(x,1.50,2.72,.15,2.55,.28,trim);box(1.42,2.74,2.72,1.72,.17,.28,trim);
 function textTexture(text,bg='#cda367',fg='#49301f',size=64){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');const draw=()=>{ctx.clearRect(0,0,1024,256);ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#83562e';ctx.lineWidth=12;ctx.strokeRect(12,12,1000,232);ctx.fillStyle=fg;ctx.font=`700 ${size}px "Gowun Batang","Pretendard",serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,137);};draw();const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;globalThis.addEventListener?.('petstarway-lang-change',()=>{draw();tex.needsUpdate=true;});return tex;}
 box(0,3.28,2.98,2.20,.60,.14,dark);const signMat=new T.MeshStandardMaterial({map:textTexture('추억 공방','#d5ae76','#49301f',150),roughness:.8});box(0,3.28,3.06,2.10,.50,.025,signMat,root,false);
 function lantern(x,y,z,scale=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);root.add(g);box(0,0,0,.38,.51,.32,iron,g);const amber=new T.MeshStandardMaterial({color:0xffd68a,emissive:0xffb44c,emissiveIntensity:1.6,roughness:.6});box(0,0,.17,.29,.36,.012,amber,g,false);box(.20,0,0,.012,.36,.23,amber,g,false);box(-.20,0,0,.012,.36,.23,amber,g,false);for(const sx of [-1,1])for(const sz of [-1,1])box(sx*.18,0,sz*.15,.035,.54,.035,iron,g,false);const cap=mesh(new T.ConeGeometry(.34,.20,4),iron,0,.36,0,g);cap.rotation.y=Math.PI/4;box(0,-.32,0,.46,.08,.4,iron,g);beam([0,.40,0],[0,.60,0],.035,iron,g);return g;}
 lantern(2.82,2.54,2.92,.85);beam([2.68,2.95,2.78],[3.04,2.95,2.92],.065,iron);lantern(0,3.54,-.1,.85);lantern(-3.45,.55,4.1,.85);
 // Real shelf cubbies on the left/back, plus low window display; center remains open.
 function shelf(x,z,w,side=false){const g=new T.Group();g.position.set(x,0,z);if(side)g.rotation.y=x<0?Math.PI/2:-Math.PI/2;root.add(g);for(const xx of [-w/2,w/2])box(xx,1.48,0,.10,2.42,.43,dark,g);for(let k=0;k<4;k++)box(0,.48+k*.65,0,w,.095,.54,trim,g);box(0,1.49,-.22,w,2.36,.06,wood,g,false);for(let row=0;row<3;row++)for(let col=0;col<4;col++){const xx=(col-1.5)*w/4,yy=.64+row*.65;box(xx,yy+.13,.03,.045,.49,.42,dark,g,false);}}
 const cream=new T.MeshStandardMaterial({color:0xe9d8b7,roughness:.8}),violet=new T.MeshStandardMaterial({color:0xa698c1,roughness:.7}),pink=new T.MeshStandardMaterial({color:0xd9b4bc,roughness:.8});
 function frame(parent,x,y,z,s=.25){box(x,y+s*.6,z,s,.76*s,.06,brass,parent);box(x,y+s*.6,z+.035,s*.83,s*.59,.012,plaster,parent,false);const portrait=new T.Group();portrait.position.set(x,y+s*.6,z+.047);parent.add(portrait);ball(0,-s*.06,0,s*.18,s*.15,.018,wood,portrait);ball(-s*.15,s*.08,0,s*.065,s*.09,.018,dark,portrait);ball(s*.15,s*.08,0,s*.065,s*.09,.018,dark,portrait);}
 function toy(parent,x,y,z,s=.22){ball(x,y+s*.55,z,s*.42,s*.47,s*.32,cream,parent);ball(x,y+s*1.15,z,s*.42,s*.38,s*.33,cream,parent);for(const side of [-1,1]){ball(x+side*s*.31,y+s*1.5,z,s*.18,s*.22,s*.12,wood,parent);ball(x+side*s*.15,y+s*1.2,z+s*.31,s*.025,s*.025,s*.025,iron,parent);ball(x+side*s*.35,y+s*.05,z+.06,s*.22,s*.10,s*.22,cream,parent);}ball(x,y+s*1.04,z+s*.35,s*.09,s*.06,s*.04,iron,parent);}
 function vase(parent,x,y,z,s=.25){const v=mesh(new T.CylinderGeometry(s*.22,s*.31,s*.85,12),cream,x,y+s*.43,z,parent);for(let k=0;k<5;k++){const dx=(k-2)*s*.18;beam([x,y+s*.8,z],[x+dx,y+s*(1.8+random()*.5),z+(random()-.5)*s*.3],.009,leafmat,parent);ball(x+dx,y+s*(1.9+random()*.4),z,.04,.045,.035,k%2?pink:violet,parent);}}
 function placeProduct(g,x,y,z,type,s){if(type===0)toy(g,x,y,z,.20*s);else if(type===1)frame(g,x,y,z,.35*s);else if(type===2)vase(g,x,y,z,.30*s);else {for(let j=0;j<3;j++)box(x,y+.04+j*.065,z,.28*s,.055,.22*s,j%2?cream:wood,g);}}
 shelf(-2.37,0,3.90,true);shelf(2.37,0,3.90,true);blocker(-2.37,0,.66,4.0);blocker(2.37,0,.66,4.0);
 // Window display also faces outward; toys are actual geometry in the same room.
 
 blocker(-1.05,2.35,2.40,.61);
 // Center rear intake desk, empty display shelves and clear central aisle.
 const lightStone=new T.MeshStandardMaterial({color:0xebe7e5,roughness:.42,bumpMap:rough,bumpScale:.003});
 box(0,.67,-1.45,2.08,.76,.72,wood);box(0,1.10,-1.45,2.22,.12,.88,lightStone);
 for(let j=0;j<16;j++)box(-.98+j*.13,.67,-1.07,.06,.72,.022,dark,root,false);
 blocker(0,-1.45,2.25,.95);
 blocker(0,-2.10,.8,.75);
 // Sculpted low hydrangeas: each floret is a curved four-petal mesh; foliage fills the stems.
 const petalGeometry=(()=>{const vs=[],ix=[];for(let k=0;k<4;k++){const a=k*Math.PI/2,base=vs.length/3;vs.push(0,0,.006);for(let j=0;j<=8;j++){const t=j/8*Math.PI*2,rr=.045*(1+.12*Math.sin(t*3));const u=.045+Math.cos(t)*rr,v=Math.sin(t)*rr*.70;vs.push(Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,.012+.018*(Math.cos(t)+1)/2);}for(let j=0;j<8;j++)ix.push(base,base+j+1,base+j+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();return g;})();
 const leafGeo=(()=>{const vs=[],ix=[];for(let j=0;j<=8;j++){const t=j/8;for(let k=0;k<3;k++){const x=(k-1)*Math.sin(t*Math.PI)*.115*(1+.10*(j%2));vs.push(x,t*.42,.035*Math.sin(t*Math.PI)-(k===1?0:.023));}}for(let j=0;j<8;j++)for(let k=0;k<2;k++){const b=j*3+k;ix.push(b,b+1,b+3,b+1,b+4,b+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();return g;})();
 function hydrangea(x,z,s=1){const group=new T.Group();group.position.set(x,.27,z);group.scale.setScalar(s);root.add(group);const potMat=new T.MeshStandardMaterial({color:0x806040,map:oak,roughness:.92});const pot=mesh(new T.CylinderGeometry(.46,.33,.52,18),potMat,0,.26,0,group);for(const y of [.08,.45]){const hoop=mesh(new T.TorusGeometry(y===.45?.43:.35,.022,5,20),iron,0,y,0,group);hoop.rotation.x=Math.PI/2;}
 const heads=[[0,.99,0,.22],[-.34,.81,.08,.21],[.30,.91,.08,.23],[-.13,1.10,-.20,.20],[.24,.72,.32,.19],[-.28,.67,.32,.18],[.28,1.03,-.23,.20]];
 const colors=[0x9e8ed0,0xabb9e0,0xb393d6,0xc5a8df];
 const stems=new T.Group();group.add(stems);for(const [hx,hy,hz,r]of heads)beam([0,.45,0],[hx,hy,hz],.018,leafmat,stems);
 for(let c=0;c<4;c++){const mat=new T.MeshStandardMaterial({color:colors[c],roughness:.9,side:T.DoubleSide});const list=[];for(let h=0;h<heads.length;h++){if(h%4!==c)continue;const [hx,hy,hz,r]=heads[h];for(let i=0;i<155;i++){const yy=1-2*(i+.5)/155,ang=i*2.399963,rr=Math.sqrt(1-yy*yy),n=new T.Vector3(rr*Math.cos(ang),yy,rr*Math.sin(ang));const o=new T.Object3D();o.position.set(hx+n.x*r,hy+n.y*r*.87,hz+n.z*r);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);o.rotateZ(random()*6.28);o.scale.setScalar(.55+random()*.20);o.updateMatrix();list.push(o.matrix.clone());}}const im=new T.InstancedMesh(petalGeometry,mat,list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=true;im.receiveShadow=true;group.add(im);}
 const leaves=new T.InstancedMesh(leafGeo,leafmat,62),obj=new T.Object3D();for(let j=0;j<62;j++){const a=j*2.39996,rad=.16+random()*.24;obj.position.set(Math.cos(a)*rad,.46+random()*.26,Math.sin(a)*rad);obj.rotation.set(.75+random()*.6,a,Math.sin(a)*.45);obj.scale.setScalar(.9+random()*.65);obj.updateMatrix();leaves.setMatrixAt(j,obj.matrix);}leaves.castShadow=true;leaves.receiveShadow=true;group.add(leaves);blocker(x,z,.95*s,.95*s);return group;}
 hydrangea(-2.29,3.26,1.2);hydrangea(2.93,3.10,.98);
 // Climbing white flowers run up the left post and along the left roof slope.
 const vineMat=new T.MeshStandardMaterial({color:0x35502b,roughness:.95}),white=new T.MeshStandardMaterial({color:0xf5e8cc,roughness:.9,side:T.DoubleSide});const vinePoints=[];for(let j=0;j<40;j++){const t=j/39,x=t<.5?-2.68+Math.sin(t*34)*.10:-2.68+(t-.5)*4.4,y=t<.5?.8+t*4.7:3.12+(t-.5)*2.25;vinePoints.push([x,y,3.0]);if(j)beam(vinePoints[j-1],vinePoints[j],.026,vineMat);if(j%2===0){const bloom=mesh(petalGeometry,white,x,y,3.08);bloom.rotation.z=random()*6.28;bloom.scale.setScalar(1.4);for(let k=0;k<3;k++){const lf=mesh(leafGeo,leafmat,x+(random()-.5)*.22,y-.10,3.03);lf.rotation.set(.8,0,random()*6.28);lf.scale.setScalar(.55);}}}
 // Paw A-board beside the threshold, readable from the approach.
 const pawBoard=new T.Group();pawBoard.position.set(-.65,.64,3.58);pawBoard.rotation.x=-.13;root.add(pawBoard);box(0,0,0,.63,.85,.09,dark,pawBoard);const pawCanvas=document.createElement('canvas');pawCanvas.width=256;pawCanvas.height=320;const ctx=pawCanvas.getContext('2d');ctx.fillStyle='#685043';ctx.fillRect(0,0,256,320);ctx.fillStyle='#ead0ac';ctx.beginPath();ctx.ellipse(128,185,55,47,0,0,7);ctx.fill();for(const [x,y]of [[65,110],[112,85],[162,92],[201,125]]){ctx.beginPath();ctx.ellipse(x,y,22,30,(x-128)*.004,0,7);ctx.fill();}const pawTex=new T.CanvasTexture(pawCanvas);pawTex.colorSpace=T.SRGBColorSpace;box(0,0,.055,.54,.73,.012,new T.MeshStandardMaterial({map:pawTex,roughness:.9}),pawBoard,false);for(const sx of [-1,1])beam([sx*.28,-.52,-.13],[sx*.28,.40,.0],.055,trim,pawBoard);blocker(-.65,3.58,.72,.5);
 return {root:outer,hinge,colliders,doorMeshes,wood,stone,lantern,box,ball,beam,mesh,rough};
}
