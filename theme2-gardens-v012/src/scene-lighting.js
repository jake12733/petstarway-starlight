import * as T from '../vendor/three.module.js';
// Broad twilight irradiance is the base illumination; amber lamps are secondary accents.
export function eveningLights(scene,c,{previous=false,blockout=false}={}){
 const p=previous?{background:0x283452,fog:0x283d50,density:.010,sky:0xc3c7f4,ground:0x655544,ambient:1.5,moon:0xbdc6de,moonPower:1.8,fill:0xe8d3de,fillPower:1.1,lantern:1,gold:1}:{...c.lighting};
 scene.background=new T.Color(p.background);scene.fog=new T.FogExp2(p.fog,p.density);
 const hemisphere=new T.HemisphereLight(p.sky,p.ground,p.ambient);scene.add(hemisphere);
 const moon=new T.DirectionalLight(p.moon,p.moonPower);moon.position.set(-13,27,-15);moon.castShadow=false;scene.add(moon);
 const fill=new T.DirectionalLight(p.fill,p.fillPower);fill.position.set(7,13,29);scene.add(fill);
 return{hemisphere,moon,fill,lanternStrength:p.lantern,goldStrength:p.gold};
}
