import {requireToyScope} from './toy-load-scope.js';
import * as T from '../vendor/three.module.js';
export function buildToyModel(info,data,textures){
 const group=new T.Group();group.userData.texturedParts=0;
 for(const p of info.parts){
  if([p.texture,p.normalTexture,p.metallicRoughnessTexture].filter(Boolean).some(name=>!textures.has(name)))throw Error('장난감 텍스처가 준비되지 않았습니다.');
  const geo=new T.BufferGeometry(),v=new T.InterleavedBuffer(new Float32Array(data,p.vertexOffset,p.vertexCount*8),8);for(const[n,size,offset]of [['position',3,0],['normal',3,3],['uv',2,6]])geo.setAttribute(n,new T.InterleavedBufferAttribute(v,size,offset));geo.setIndex(new T.BufferAttribute(new Uint32Array(data,p.indexOffset,p.indexCount),1));if(p.tangentOffset!==undefined)geo.setAttribute('tangent',new T.BufferAttribute(new Float32Array(data,p.tangentOffset,p.vertexCount*4),4));
  const map=textures.get(p.texture)||null,mat=new T.MeshStandardMaterial({color:new T.Color(...p.color.slice(0,3)),map,normalMap:textures.get(p.normalTexture)||null,roughnessMap:textures.get(p.metallicRoughnessTexture)||null,metalnessMap:textures.get(p.metallicRoughnessTexture)||null,metalness:p.metallic??0,roughness:p.roughness??.65,side:T.DoubleSide});
  if(map){if(!info.tripoImported){mat.emissive.setHex(0xffffff);mat.emissiveMap=map;mat.emissiveIntensity=.08;}group.userData.texturedParts++;}
  const mesh=new T.InstancedMesh(geo,mat,p.instances.length);mesh.name=p.name;p.instances.forEach((m,i)=>mesh.setMatrixAt(i,new T.Matrix4().fromArray(m)));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);
 }
 group.updateMatrixWorld(true);return group;
}
export async function loadToyModel(client,asset,{isCurrent=()=>true}={}){
 requireToyScope(isCurrent);
 if(asset.glb){const r=await client.api('/api/shop/assets/'+asset.id+'/glb',{timeoutMs:15000});if(!r.ok)throw Error('장난감 모델을 불러오지 못했어요.');const data=await r.arrayBuffer();requireToyScope(isCurrent);const {GLTFLoader}=await import('./gltf-loader.js?v=20261211pf2');const g=await new GLTFLoader().parseAsync(data,'');requireToyScope(isCurrent);const w=new T.Group();g.scene.rotation.y=Math.PI/2;w.add(g.scene);return w;}   // 2026-12-29 도미니온 오브젝트 GLB (미리보기). 앞면이 -X 라 장난감 기준(+Z)으로 돌림
 const base='/api/shop/assets/'+asset.id+'/web/';
 const [info,data]=await Promise.all([client.api(base+'entrance.json',{timeoutMs:15000}).then(r=>r.json()),client.api(base+'entrance.bin',{timeoutMs:15000}).then(r=>r.arrayBuffer())]);requireToyScope(isCurrent);const textures=new Map();
 try{for(const name of new Set(info.parts.flatMap(p=>[p.texture,p.normalTexture,p.metallicRoughnessTexture]).filter(Boolean))){const response=await client.api(base+name,{timeoutMs:15000}),blob=await response.blob(),url=URL.createObjectURL(blob);try{requireToyScope(isCurrent);const t=await new T.TextureLoader().loadAsync(url);textures.set(name,t);requireToyScope(isCurrent);t.flipY=false;t.colorSpace=info.parts.some(p=>p.texture===name)?T.SRGBColorSpace:T.NoColorSpace;const sampler=info.textureSamplers?.[name],wrap={10497:T.RepeatWrapping,33071:T.ClampToEdgeWrapping,33648:T.MirroredRepeatWrapping},filter={9728:T.NearestFilter,9729:T.LinearFilter,9984:T.NearestMipmapNearestFilter,9985:T.LinearMipmapNearestFilter,9986:T.NearestMipmapLinearFilter,9987:T.LinearMipmapLinearFilter};t.wrapS=sampler?wrap[sampler.wrapS]:T.ClampToEdgeWrapping;t.wrapT=sampler?wrap[sampler.wrapT]:T.ClampToEdgeWrapping;if(sampler?.magFilter)t.magFilter=filter[sampler.magFilter];if(sampler?.minFilter)t.minFilter=filter[sampler.minFilter];textures.set(name,t);}finally{URL.revokeObjectURL(url);}}
  requireToyScope(isCurrent);const group=buildToyModel(info,data,textures);if(['pepero','carrot'].includes(asset.kind)&&!group.userData.texturedParts)throw Error('빼빼로 사진 텍스처가 누락되었습니다.');return group;
 }catch(e){for(const t of textures.values())t.dispose();throw e;}
}
export function placementPose(layout,asset){
 const k=layout.config.nicheScale||1,s=layout.slotById.get(asset.placement.seatId);if(!s)return null;const g=layout.gardens[s.garden-1],a=g.angle+s.angle,p=asset.placement,isPack=['pepero','carrot'].includes(asset.kind);
 if(asset.kind?.startsWith('tripo-'))return{slot:s,position:new T.Vector3(p.x,layout.config.baseHeight+(s.row-1)*layout.config.rowPitch+.0475*k,layout.config.gardenRadius+.106*k+p.z).applyMatrix4(new T.Matrix4().makeRotationY(a).setPosition(g.x,0,g.z)),rotation:a+Math.PI+p.rotation*Math.PI/180,scale:p.scale};
 return {slot:s,position:new T.Vector3(-(p.x+(isPack?.215:0))*k,layout.config.baseHeight+(s.row-1)*layout.config.rowPitch+.049*k,layout.config.gardenRadius+(p.z+(isPack?.05:0))*k).applyMatrix4(new T.Matrix4().makeRotationY(a).setPosition(g.x,0,g.z)),rotation:a+Math.PI+p.rotation*Math.PI/180,scale:(isPack?p.scale/.75:p.scale)*k};
}
export function chooseVisibleToys(toys,layout,focus,camera){return toys.filter(a=>a.placement?.status==='PLACED'&&layout.slotById.has(a.placement.seatId)).sort((a,b)=>{
 const priority=x=>x.placement.seatId===focus?-1:0,distance=x=>{const s=layout.slotById.get(x.placement.seatId);return camera?Math.hypot(s.x-camera.x,s.z-camera.z):0;};return priority(a)-priority(b)||distance(a)-distance(b);
}).slice(0,2);}
export function inspectionFov(aspect){return Math.max(35,2*Math.atan(.68/(2*.95*aspect))*180/Math.PI);}
