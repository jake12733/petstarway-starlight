let accentStrength=1;
export function configureLanternBake(value){accentStrength=value;}
export function lanternBakeStrength(){return accentStrength;}
// Static diffuse irradiance sampled from the actual lantern positions, not emissive flowers.
// No per-niche realtime lights; baked values follow instance packing and shared prototypes.
export function lanternField(x,y,z,lights,nx=0,ny=1,nz=0){let value=0;for(const l of lights){const dx=l.x-x,dy=(l.y??.22)+.25-y,dz=l.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>8)continue;const len=Math.sqrt(d2),cos=Math.max(0,(nx*dx+ny*dy+nz*dz)/Math.max(.01,len));value+=(.20+.80*cos)*Math.exp(-d2/1.65)*1.65;}return Math.min(1.4,value);}
const prepared=new WeakSet();
export function bakedMaterial(material,attribute='bakedWarm'){
 if(prepared.has(material))return material;prepared.add(material);
 const previous=material.onBeforeCompile,cacheKey=material.customProgramCacheKey();material.onBeforeCompile=function(s){previous?.call(this,s);s.uniforms.uLanternBake={value:new URLSearchParams(location.search).get('lanternBake')==='off'?0:accentStrength};s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute float ${attribute}; varying float vLanternBake;`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvLanternBake=${attribute};`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLanternBake;uniform float uLanternBake;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(2.8,1.22,.30)*vLanternBake*uLanternBake;');};material.customProgramCacheKey=()=>`lantern-bake-v003-${attribute}-${cacheKey}`;return material;
}
