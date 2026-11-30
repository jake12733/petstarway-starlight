import * as T from '../vendor/three.module.js';
import {WORKSHOP} from './workshop-plan.js?v=mx378twb';
export const MASATO=Object.freeze({height:-.16,radius:240,segments:96,textureSize:256,tileMetres:1.28,color:0xbda58a});
// Deterministic low-contrast millimetre grain: generated once, mipmapped, no particles.
export function masatoPixels(){const bytes=new Uint8Array(MASATO.textureSize**2*4);let seed=41837;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let y=0;y<MASATO.textureSize;y++)for(let x=0;x<MASATO.textureSize;x++){const i=(y*MASATO.textureSize+x)*4,n=rnd(),grain=n<.08?174+rnd()*32:220+rnd()*35;bytes[i]=grain;bytes[i+1]=grain-1;bytes[i+2]=grain-3;bytes[i+3]=255;}return bytes;}
export function makeMasatoGround(root,c){const texture=new T.DataTexture(masatoPixels(),MASATO.textureSize,MASATO.textureSize,T.RGBAFormat);texture.name='Shared subtle masato grain';texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.setScalar(MASATO.radius*2/MASATO.tileMetres);texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.anisotropy=2;texture.needsUpdate=true;
 const material=new T.MeshStandardMaterial({color:MASATO.color,map:texture,roughness:1,metalness:0});material.name='Warm low-saturation beige masato';
 material.bumpMap=texture;material.bumpScale=.0018;
 // This material alone uses neutral, bounded diffuse response. Keep the actual
 // light/shadow luminance variation but stop blue irradiance/ACES washing soil white.
 material.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 masatoWorldXZ;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nmasatoWorldXZ=(modelMatrix*vec4(transformed,1.)).xz;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 masatoWorldXZ;
 float masatoHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float masatoNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(masatoHash(i),masatoHash(i+vec2(1,0)),f.x),mix(masatoHash(i+vec2(0,1)),masatoHash(i+vec2(1,1)),f.x),f.y);}
 `).replace('#include <opaque_fragment>',`float masatoLight=dot(outgoingLight/max(diffuseColor.rgb,vec3(.02)),vec3(.2126,.7152,.0722));
 float masatoSoft=.60+.40*max(masatoLight,0.)/(1.+max(masatoLight,0.));
 float masatoPatch=.96+.08*masatoNoise(masatoWorldXZ*.43);
 outgoingLight=diffuseColor.rgb*masatoSoft*masatoPatch;
 #include <opaque_fragment>`);};material.customProgramCacheKey=()=> 'masato-neutral-diffuse-v2';
 const mesh=new T.Mesh(new T.CircleGeometry(MASATO.radius,MASATO.segments),material);mesh.name='Continuous visual-only masato terrain';mesh.rotation.x=-Math.PI/2;mesh.position.y=MASATO.height;mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.visualGroundOnly=true;root.add(mesh);
 // Fill only existing air below foundations. No changes to their mesh or walk height.
 const supports=[];for(const [name,b,width,depth,bottom]of [['workshop',c.shop,2*WORKSHOP.wall+.25,2*WORKSHOP.wall+.25,-.05],['information',c.desk,5.65,4.8,-.0375]]){const top=bottom*b.scale+.004,height=top-MASATO.height,geo=new T.BoxGeometry(width*b.scale*(b.widthScale||1)-.04,height,depth*b.scale-.04),support=new T.Mesh(geo,material);support.name='Visual soil foundation contact: '+name;support.position.set(b.x,MASATO.height+height/2,b.z);support.castShadow=false;support.receiveShadow=true;support.userData.visualGroundOnly=true;root.add(support);supports.push(support);}
 return{mesh,supports,material,texture};
}
