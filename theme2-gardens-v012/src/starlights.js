import * as T from '../vendor/three.module.js';
// Three instanced, shared meshes for all 1,000 slots. No PointLight, bloom pass or per-slot shadow map.
export function makeStarlights(scene,layout,state){
 const uniforms={warm:{value:new T.Color(0xffd29b).multiplyScalar(1.28)}};
 const commonVertex=`attribute float starLevel;attribute float receiverFace;varying float vFace;varying float vStar;varying vec2 vUv;
 void main(){vFace=receiverFace;vStar=starLevel;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}`;
 function material(effect){return new T.ShaderMaterial({uniforms,vertexShader:commonVertex,
 fragmentShader:`uniform vec3 warm;varying float vFace;varying float vStar;varying vec2 vUv;
 void main(){if(vStar<0.001)discard;${effect}
 gl_FragColor=vec4(warm,alpha*vStar);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,side:T.FrontSide,blending:T.NormalBlending,toneMapped:true});}
 // The large cavity receiver sits behind the photo and its frame, so no colored overlay covers the image.
 // The cornice is broad and feathered; the stone spill is top/bottom weighted rather than a luminous outline.
 // Five open-box receiver faces plus a blank insert receiver share one geometry/material/draw. No front face crosses the photo or nameplate.
 function cavityGeometry(){const w=layout.config.niche.openingWidth/(layout.config.nicheScale||1)*.985/2,h=layout.config.niche.openingHeight/(layout.config.nicheScale||1)*.985/2,d=.405,p=[],uv=[],faces=[],ix=[];
 function quad(v,f){const k=p.length/3;p.push(...v.flat());uv.push(0,0,1,0,1,1,0,1);faces.push(f,f,f,f);ix.push(k,k+1,k+2,k,k+2,k+3);}
 quad([[-w,-h,0],[w,-h,0],[w,h,0],[-w,h,0]],0);
 quad([[-w,-h,d],[-w,-h,0],[-w,h,0],[-w,h,d]],1);
 quad([[w,-h,0],[w,-h,d],[w,h,d],[w,h,0]],1);
 quad([[-w,-h,0],[-w,-h,d],[w,-h,d],[w,-h,0]],2);
 quad([[-w,h,d],[-w,h,0],[w,h,0],[w,h,d]],3);
 // This lies behind the authorized photograph at radius+.261, in front of the blank insert at +.270.
 quad([[-.149,-.212,.062],[.149,-.212,.062],[.149,.126,.062],[-.149,.126,.062]],4);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('receiverFace',new T.Float32BufferAttribute(faces,1));g.setIndex(ix);g.computeVertexNormals();return g;}
 const specs=[
 {name:'star upper strip',geometry:new T.PlaneGeometry(.46,.085),y:.536,z:layout.config.gardenRadius+.102,
 mat:material(`float across=smoothstep(0.0,0.13,vUv.x)*smoothstep(0.0,0.13,1.0-vUv.x);
 float source=exp(-pow((vUv.y-0.66)/0.23,2.0));float alpha=0.90*source*across;`)},
 {name:'star cavity wash',geometry:cavityGeometry(),y:null,z:layout.config.gardenRadius+.327,
 mat:material(`float horizontal=smoothstep(0.0,0.055,vUv.x)*smoothstep(0.0,0.055,1.0-vUv.x);
 float vertical=smoothstep(0.0,0.055,vUv.y)*smoothstep(0.0,0.045,1.0-vUv.y);
 float ceiling=pow(vUv.y,1.6);float bounce=exp(-pow((vUv.y-0.18)/0.24,2.0));
 float alpha=(0.49+0.43*ceiling+0.075*bounce)*horizontal*vertical;
 if(vFace>3.5){alpha=0.61*horizontal*vertical;}else if(vFace>0.5){float along=smoothstep(0.0,0.055,vUv.x)*smoothstep(0.0,0.045,1.0-vUv.x);
 alpha=vFace<1.5?(0.45+0.40*pow(vUv.y,1.3))*along:vFace<2.5?0.53*along:0.82*along;}`)},
 {name:'star soft stone edge',geometry:new T.PlaneGeometry(layout.config.columnPitch/(layout.config.nicheScale||1)*.99,layout.config.rowPitch/(layout.config.nicheScale||1)*.99),y:null,z:layout.config.gardenRadius-.145,
 mat:material(`vec2 p=abs(vUv-0.5);
 float mask=smoothstep(0.335,0.43,p.x)+smoothstep(0.355,0.44,p.y);
 float top=exp(-pow((vUv.y-0.91)/0.105,2.0))*exp(-pow((vUv.x-0.5)/0.43,4.0));
 float bottom=exp(-pow((vUv.y-0.10)/0.125,2.0))*exp(-pow((vUv.x-0.5)/0.39,4.0));
 float sides=exp(-pow((p.x-0.425)/0.095,2.0))*smoothstep(0.22,0.93,vUv.y);
 float falloff=smoothstep(0.0,0.045,vUv.x)*smoothstep(0.0,0.045,1.0-vUv.x)*smoothstep(0.0,0.035,vUv.y)*smoothstep(0.0,0.035,1.0-vUv.y);
 float alpha=min(0.55,0.52*top+0.31*bottom+0.14*sides)*min(1.0,mask)*falloff;`)}
 ];
 const trianglesPerSlot=specs.reduce((n,s)=>n+(s.geometry.index?.count??s.geometry.attributes.position.count)/3,0);
 const n=layout.slots.length,matrices=[],obj=new T.Object3D(),root=new T.Group();root.name='Server-confirmed memorial starlights';scene.add(root);for(const slot of layout.slots){const g=layout.gardens[slot.garden-1],base=new T.Matrix4().makeRotationY(g.angle);base.setPosition(g.x,0,g.z);matrices.push(base.multiply(new T.Matrix4().makeRotationY(slot.angle)));}
 const meshes=specs.map(s=>{const level=new T.InstancedBufferAttribute(new Float32Array(n),1);s.geometry.setAttribute('starLevel',level);if(!s.geometry.attributes.receiverFace)s.geometry.setAttribute('receiverFace',new T.Float32BufferAttribute(new Float32Array(s.geometry.attributes.position.count),1));const mesh=new T.InstancedMesh(s.geometry,s.mat,n);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.name=s.name;mesh.count=0;mesh.renderOrder=2;root.add(mesh);return{mesh,level,s};});let last=-1,animating=true;const stats={lit:0,draws:0,triangles:0,instanceBytes:n*3*(64+4),dynamicLights:0,allSlots:n};
 function update(time=performance.now()){if(last===state.version&&!animating)return stats;last=state.version;animating=false;let count=0;for(let i=0;i<n;i++){const slot=layout.slots[i],value=state.level(slot.id,time);if(value<=.001){const r=state.rows.get(slot.id);if(r?.target===1)animating=true;continue;}if(value<.9999)animating=true;for(const {mesh,level,s}of meshes){obj.position.set(0,s.y===null?slot.y:layout.config.baseHeight+(slot.row-1)*layout.config.rowPitch+s.y*(layout.config.nicheScale||1),layout.config.gardenRadius+(s.z-layout.config.gardenRadius)*(layout.config.nicheScale||1));obj.rotation.set(0,Math.PI,0);obj.scale.setScalar(layout.config.nicheScale||1);obj.updateMatrix();mesh.setMatrixAt(count,matrices[i].clone().multiply(obj.matrix));level.array[count]=value;}count++;}for(const {mesh,level}of meshes){mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;level.needsUpdate=true;}stats.lit=count;stats.draws=count?3:0;stats.triangles=count*trianglesPerSlot;return stats;}
 return{root,meshes:meshes.map(x=>x.mesh),stats,update};
}
