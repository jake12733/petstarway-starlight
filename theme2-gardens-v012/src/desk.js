import * as T from '../vendor/three.module.js';
import {t as trText,drawFittedCanvasText} from './starlight-i18n.js?v=20261215bh1506';
import {tx as trX} from './starlight-extra-i18n.js?v=20261215bh1506';
export function makeDesk(scene,kit,config=null){
 const root=new T.Group();root.name='Theme2 information pavilion';scene.add(root);
 const wood=kit.wood,stone=kit.stone,trim=wood.clone();trim.color.set(0xb78754);const dark=wood.clone();dark.color.set(0x68442f);
 const box=(x,y,z,w,h,d,m=wood,p=root,b=true)=>kit.box(x,y,z,w,h,d,m,p,b);
 const ball=(x,y,z,a,b,c,m,p=root)=>kit.ball(x,y,z,a,b,c,m,p);
 const beam=(a,b,w=.16,m=trim)=>kit.beam(a,b,w,m,root);
 function tex(draw,w=1024,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
 function drawLabel(c,w,h){c.fillStyle='#cba36f';c.fillRect(0,0,w,h);c.strokeStyle='#7c522f';c.lineWidth=12;c.strokeRect(14,14,w-28,h-28);drawFittedCanvasText(c,trText('signDesk'),w/2,h/2+10,w-110,{baseSize:170,minSize:64,weight:'700',color:'#39251c',align:'center'});}
 const labelCanvas=document.createElement('canvas');labelCanvas.width=1024;labelCanvas.height=300;const labelCtx=labelCanvas.getContext('2d');drawLabel(labelCtx,1024,300);const label=new T.CanvasTexture(labelCanvas);label.colorSpace=T.SRGBColorSpace;
 globalThis.addEventListener?.('petstarway-lang-change',()=>{drawLabel(labelCtx,1024,300);label.needsUpdate=true;});
 box(0,.07,0,5.65,.18,4.8,stone);const floor=new T.MeshStandardMaterial({map:new T.TextureLoader().load('assets/hd/stone.webp'),color:0xb7a78b,roughness:.93,bumpMap:kit.rough,bumpScale:.025});floor.map.colorSpace=T.SRGBColorSpace;
 for(let z=0;z<6;z++)for(let x=0;x<7;x++){const b=box((x-3)*.79,.18,(z-2.5)*.77,.775,.10,.755,floor,root);b.rotation.y=Math.sin(x*17+z)*.018;}
 // Four freestanding posts, solid back, open front and open sides.
 for(const x of [-2.48,2.48])for(const z of [-2.05,2.05]){box(x,.35,z,.58,.58,.58,stone);box(x,1.83,z,.25,2.94,.25,trim);box(x,.69,z,.31,.12,.31,dark);box(x,3.25,z,.36,.18,.36,dark);}
 for(let x=-2.45;x<2.5;x+=.175)box(x,1.65,-2.12,.165,2.87,.12,wood,root,false);
 for(const z of [-2.12,2.12]){box(0,3.18,z,5.35,.24,.26,trim);for(const s of [-1,1])beam([s*2.47,2.44,z],[s*1.64,3.18,z],.19);beam([0,3.2,z],[0,4.43,z],.19);}
 for(const x of [-2.48,2.48]){box(x,3.17,0,.23,.24,4.6,trim);for(const z of [-2.05,2.05])beam([x,2.5,z],[x,3.17,z-Math.sign(z)*.75],.17);}
 // Bevelled, staggered real roof tiles with raised overlapping edges.
 const roofmat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,bumpMap:kit.rough,bumpScale:.02});const slope=Math.atan2(1.42,3.0),slant=Math.hypot(1.42,3.0);
 for(const s of [-1,1]){const skin=box(s*1.5,3.84,0,slant,.12,5.65,dark);skin.rotation.z=-s*slope;
 const tiles=new T.InstancedMesh(new T.BoxGeometry(slant/11+.10,.105,.40),roofmat,11*15);const o=new T.Object3D();let n=0;for(let i=0;i<11;i++)for(let j=0;j<15;j++){const u=(i+.5)*3/11;o.position.set(s*u,4.57-u*Math.tan(slope)+.09,-2.80+(j+.5)*.375+(i%2?.06:0));o.rotation.z=-s*slope;o.updateMatrix();tiles.setMatrixAt(n,o.matrix);tiles.setColorAt(n++,new T.Color().setHSL(.70,.12,.285+((i*13+j*7)%11)*.006));}tiles.castShadow=tiles.receiveShadow=true;root.add(tiles);
 for(const z of [-2.77,2.77])beam([0,4.63,z],[s*3.07,3.16,z],.20);box(s*3.04,3.16,0,.18,.20,5.72,trim);
 for(let j=0;j<8;j++)beam([0,4.50,-2.45+j*.7],[s*3.0,3.08,-2.45+j*.7],.105,dark);
 }
 box(0,4.64,0,.23,.20,5.84,dark);for(const z of [-2.84,2.84])ball(0,4.65,z,.15,.17,.16,dark);
 for(const s of [-1,1])beam([s*2.45,3.19,2.15],[s*.66,4.27,2.15],.14,trim);
 box(0,3.14,2.38,2.40,.50,.16,dark);box(0,3.14,2.48,2.29,.42,.02,new T.MeshStandardMaterial({map:label,roughness:.8}),root,false);
 for(let i=0;i<27;i++){const x=(i-13)*.18,h=1.34-Math.abs(x)*Math.tan(slope);if(h>0)box(x,3.22+h/2,-2.13,.17,h,.12,wood,root,false);}
 // Counter with an actual worktop, recessed panels and cross braces.
 box(0,.68,.94,3.77,.88,.76,dark);box(0,1.15,.94,4.04,.13,1.03,trim);box(0,.31,1.36,3.92,.13,.14,trim);
 for(let x=-1.8;x<1.85;x+=.17)box(x,.69,1.335,.16,.72,.055,wood,root,false);
 for(const x of [-1.3,1.3]){box(x,.70,1.39,1.01,.70,.06,dark);beam([x-.44,.39,1.43],[x+.44,1.00,1.43],.07,trim);beam([x+.44,.39,1.43],[x-.44,1.00,1.43],.07,trim);}
 // Rear drawers leave a staff aisle behind the front counter.
 box(0,.73,-1.75,3.66,1.01,.58,dark);box(0,1.27,-1.73,3.86,.10,.77,trim);
 const brass=new T.MeshStandardMaterial({color:0xc59950,metalness:.65,roughness:.4});for(let j=0;j<2;j++)for(let i=0;i<4;i++){box((i-1.5)*.89,.49+j*.39,-1.435,.85,.35,.045,wood);box((i-1.5)*.89,.49+j*.39,-1.395,.13,.028,.07,brass);}
 const banner=tex((c,w,h)=>{c.fillStyle='#bc915a';c.fillRect(0,0,w,h);c.strokeStyle='#ebc98a';c.lineWidth=12;c.strokeRect(18,18,w-36,h-36);c.fillStyle='#765336';c.beginPath();c.ellipse(w*.50,h*.63,w*.18,h*.14,0,0,7);c.fill();for(const [x,y]of [[.25,.43],[.41,.32],[.61,.33],[.77,.44]]){c.beginPath();c.ellipse(w*x,h*y,w*.074,h*.09,0,0,7);c.fill();}},512,640);
 box(.93,2.24,-2.02,1.03,1.22,.035,new T.MeshStandardMaterial({map:banner,roughness:1}),root,false);beam([.25,2.92,-1.97],[1.61,2.92,-1.97],.045,dark);
 const mapDraw=(ctx,w,h)=>{ctx.fillStyle='#e0cfaa';ctx.fillRect(0,0,w,h);const cx=w*.5,cy=h*.45,r=h*.25;ctx.strokeStyle='#9b865d';ctx.lineWidth=16;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#bb89a9';ctx.beginPath();ctx.arc(cx,cy,28,0,Math.PI*2);ctx.fill();ctx.fillStyle='#493e30';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 25px "Pretendard",sans-serif';ctx.fillText(trX('벚나무'),cx,cy);const count=config?.gardenCount||10;for(let i=0;i<count;i++){const a=((config?.gardenFirstAngle||35)+((config?.gardenLastAngle||325)-(config?.gardenFirstAngle||35))*i/(count-1))*Math.PI/180,x=cx+Math.sin(a)*r*1.5,y=cy+Math.cos(a)*r*1.5;ctx.fillStyle='#80936d';ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.fill();ctx.fillStyle='#faf0d9';ctx.font='700 28px "Pretendard",sans-serif';ctx.fillText(String(i+1).padStart(2,'0'),x,y);}ctx.fillStyle='#66513a';ctx.font='700 24px "Pretendard",sans-serif';ctx.fillText(trX('추억 공방'),cx-175,h*.82);ctx.fillText(trX('안내데스크'),cx+120,h*.84);ctx.fillStyle='#9e4e6e';ctx.font='700 22px "Pretendard",sans-serif';ctx.fillText(trX('🌅 노을 언덕 ↑'),cx,h*.11);ctx.fillStyle='#66513a';ctx.font='700 28px "Pretendard",sans-serif';ctx.fillText(trX('↑ 입구'),cx,h*.95);};const map=tex(mapDraw);globalThis.addEventListener?.('petstarway-lang-change',()=>{const cv=map.image;mapDraw(cv.getContext('2d'),cv.width,cv.height);map.needsUpdate=true;}); // 언어를 바꾸면 안내 지도 글자도 다시 그림
 const mapMesh=new T.Mesh(new T.PlaneGeometry(1.28,.65),new T.MeshBasicMaterial({map}));mapMesh.rotation.x=-Math.PI/2;mapMesh.name='counter guide map';mapMesh.position.set(-.25,1.245,1.01);root.add(mapMesh);
 const paper=new T.MeshStandardMaterial({color:0xe8d3a6,roughness:.95});for(let i=0;i<3;i++){box(1.28+i*.10,1.45,.92,.065,.45,.065,paper);}
 const lantern=(x,y,z,s)=>{const g=kit.lantern(x,y,z,s);root.attach(g);g.position.set(x,y,z);return g;};lantern(0,3.70,2.34,.66);lantern(-1.45,1.39,1.03,.48);lantern(-1.37,1.53,-1.68,.43);
 const hit=new T.Mesh(new T.BoxGeometry(3.9,1.8,2.4),new T.MeshBasicMaterial({visible:false}));hit.position.set(0,1.15,.35);root.add(hit);
 const colliders=[{x:0,z:-2.12,w:5.3,d:.20},{x:0,z:.94,w:3.95,d:1.10},{x:0,z:-1.73,w:3.9,d:.8},...[-2.48,2.48].flatMap(x=>[-2.05,2.05].map(z=>({x,z,w:.67,d:.67})))];
 return{root,hit,colliders};
}
