import {characterHeight,WORLD_CHARACTER_SCALE,counterHeight} from './world-character-units.js?v=mx378twb';
import {WORKSHOP as P} from './workshop-plan.js?v=mx378twb';
import * as T from '../vendor/three.module.js';import {measuredCharacter} from './actors.js?v=mx378twb';import {roundedBox} from './materials.js?v=mx378twb';
export function makeWorkshopStaff(scene,c){
 const navy=new T.MeshStandardMaterial({color:0x263858,roughness:.9}),gold=new T.MeshStandardMaterial({color:0xeac275,metalness:.2,roughness:.5}),hair=new T.MeshStandardMaterial({color:0x493c33,roughness:.9});
 const actor=measuredCharacter(characterHeight(c),'#f1eadf',base=>{
 const add=(geometry,material,x,y,z)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;base.g.add(mesh);return mesh;};
 add(roundedBox(.38,.37,.035,.025),navy,0,.82,.179);add(roundedBox(.23,.20,.025,.025),navy,0,1.01,.127);
 for(const x of [-.12,.12]){const strap=add(roundedBox(.026,.23,.022,.009),navy,x,1.01,.13);strap.rotation.z=-Math.sign(x)*.16;}
 const star=new T.Shape();for(let i=0;i<10;i++){const angle=i*Math.PI/5-Math.PI/2,r=i%2?.012:.027;const x=Math.cos(angle)*r,y=-Math.sin(angle)*r;if(i)star.lineTo(x,y);else star.moveTo(x,y);}star.closePath();
 add(new T.ExtrudeGeometry(star,{depth:.006,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,steps:1}),gold,.09,.94,.205);
 add(new T.SphereGeometry(.10,20,14),hair,-.13,1.49,-.045);
 });actor.g.userData.units='world-metres';actor.g.userData.characterRatio=WORLD_CHARACTER_SCALE;
 actor.place(c.shop.x+P.staff.x*c.shop.scale*c.shop.widthScale,.29*c.shop.scale,c.shop.z+P.staff.z*c.shop.scale);actor.g.rotation.y=0;actor.anchorFeet(.29*c.shop.scale);scene.add(actor.g);
 const counterCenter=new T.Vector3(c.shop.x+P.desk.x*c.shop.scale*c.shop.widthScale,P.floor*c.shop.scale+counterHeight(c)/2,c.shop.z+P.desk.z*c.shop.scale);
 const hit=new T.Mesh(new T.BoxGeometry(2.84*c.shop.scale*c.shop.widthScale,.89*c.shop.scale,1.0*c.shop.scale),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.copy(counterCenter);scene.add(hit);
 return {actor,hit,counterCenter};
}
