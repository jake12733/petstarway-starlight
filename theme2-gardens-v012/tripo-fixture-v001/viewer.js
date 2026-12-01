import * as T from '../vendor/three.module.js';
import {buildToyModel} from '../src/toy-model.js';
const status=document.querySelector('#state'), c=document.querySelector('#model');
const read=async(name)=>{const r=await fetch('./'+name);if(!r.ok)throw Error('파일 연결 실패');return r};
try{
 const [info,data]=await Promise.all([read('entrance.json').then(r=>r.json()),read('entrance.bin').then(r=>r.arrayBuffer())]);
 const loader=new T.TextureLoader(), textures=new Map();
 for(const n of new Set(info.parts.flatMap(p=>[p.texture,p.normalTexture,p.metallicRoughnessTexture]).filter(Boolean))){if(!/^texture-[a-f0-9]+\.(jpg|png|webp)$/.test(n))throw Error('허용되지 않은 파일');textures.set(n,await loader.loadAsync('./'+n));}
 const model=buildToyModel(info,data,textures), scene=new T.Scene();scene.background=new T.Color(0x1e2940);
 scene.add(model);const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());model.position.sub(center);
 const radius=Math.max(size.x,size.y,size.z)||1, renderer=new T.WebGLRenderer({canvas:c,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(c.clientWidth,c.clientHeight,false);
 const camera=new T.PerspectiveCamera(40,c.clientWidth/c.clientHeight,.01,1000);camera.position.set(radius*1.7,radius*1.1,radius*2.5);camera.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xffffff,0x556677,2.5));const light=new T.DirectionalLight(0xffffff,3);light.position.set(2,3,4);scene.add(light);
 status.textContent='정상 로딩 · 합성 3D 장난감 · '+textures.size+'개 텍스처 · AI 호출 0회';
 function frame(){model.rotation.y+=.006;renderer.render(scene,camera);requestAnimationFrame(frame)}frame();
}catch(e){status.textContent='모델 로딩 실패: '+e.message}
