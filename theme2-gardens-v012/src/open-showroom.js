import * as T from '../vendor/three.module.js';
import {loadToyModel} from './toy-model.js';
import {batchStatic} from './batch.js';

// Static developer-authored example only. No account/inventory/placement writes.
export function addOpenShowroom({root,box,mesh,block,wood,dark,trim,H,C,floor,worldScale=1}){
 const amber=new T.MeshStandardMaterial({color:0xffddb0,emissive:0xffbc70,emissiveIntensity:.65,roughness:.9});
 const shelfBack=wood.clone();shelfBack.color.setHex(0x9b714c);shelfBack.roughness=.95;
 const fixtures=new T.Group();fixtures.name='Open showroom fixed shelves and lights';fixtures.userData.preserveBatch=true;root.add(fixtures);
 for(const sign of [-1,1]){
  const x=sign*3.04,z=H-.32;
  box(x,1.36,H-.75,2.02,1.94,.12,shelfBack,fixtures);
  for(const y of [.43,1.12,1.81]){
   box(x,y,z-.10,2.13,.10,.65,trim,fixtures);
   box(x,y-.065,z+.18,1.92,.022,.025,amber,fixtures);
  }
  for(const dx of [-1,1])box(x+dx*1.02,1.12,z-.10,.10,1.95,.65,wood,fixtures);
  block(x,z-.10,2.16,.76);
  // Small front-mounted warm sconces; no additional shadow maps.
  box(sign*(H-.32),1.80,H+.11,.21,.48,.17,dark,fixtures);
  box(sign*(H-.32),1.80,H+.21,.14,.32,.07,amber,fixtures);
  // Emissive strips do not illuminate nearby meshes in this renderer.
  // Two bounded, non-shadow spotlights light the samples from the upper shelf.
  const light=new T.SpotLight(0xffd39c,5,2.8,Math.PI/3,.65,2);
  light.name='Front display sample light';light.castShadow=false;
  light.position.set(x,2.62,H+.08);light.target.position.set(x,1.40,H-.32);
  fixtures.add(light,light.target);
  // 2026-12-10: 예시 액자 · 화분은 뺐음 (진열 선반에는 손님이 만든 장난감만)
 }
 // Left wall shelving balances the existing right-hand owned-toy shelf.
 for(const y of [.43,1.08,1.73]){
  box(-H+.45,y,-.10,.60,.09,4.1,trim,fixtures);
  box(-H+.72,y-.065,-.10,.025,.022,3.9,amber,fixtures);
 }
 for(const z of [-2.2,2.0])box(-H+.45,1.11,z,.60,1.95,.10,wood,fixtures);
 block(-H+.45,-.10,.73,4.3);
 for(const y of [.42,1.05,1.68])box(H-.94,y-.065,1,.025,.022,3.2,amber,fixtures);
 // Exactly three pendants above the rear counter, with a fixed small light budget.
 for(const x of [-1.8,0,1.8]){
  box(x,C-.39,-2.7,.025,.65,.025,dark,fixtures);
  const shade=mesh(new T.ConeGeometry(.27,.20,16,1,true),new T.MeshStandardMaterial({color:0x72502e,side:T.DoubleSide,roughness:.85}),x,C-.80,-2.7,fixtures);
  shade.name='Amber counter pendant';
  mesh(new T.SphereGeometry(.095,10,8),amber,x,C-.83,-2.7,fixtures);
  const light=new T.PointLight(0xffca83,2.5,6);light.position.set(x,C-.91,-2.7);light.castShadow=false;fixtures.add(light);
 }
 // A solid shallow ramp joins the unchanged floor top to the garden approach.
 const w=3,near=H,far=H+.90,h=floor,low=.005/worldScale;
 const positions=[-w/2,low,near,w/2,low,near,w/2,low,far,-w/2,low,far,-w/2,h,near,w/2,h,near];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setIndex([4,3,2,4,2,5,0,1,5,0,5,4,0,4,3,1,2,5]);geo.computeVertexNormals();
 const entranceStone=new T.MeshStandardMaterial({color:0xc5b9a8,roughness:.95});
 const ramp=mesh(geo,entranceStone,0,0,0,fixtures);ramp.name='Continuous stone-to-wood entrance ramp';ramp.userData.surfaceProbe='ramp';if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('surfaceProbe')==='1')ramp.userData.preserveBatch=true;
 batchStatic(fixtures);
 // 2026-12-10: 개발자 당근 예시 장난감은 뺐음 (사람들이 실제로 만든 것만 전시)
 root.userData.showroomExampleReady=Promise.resolve();
 return fixtures;
}
