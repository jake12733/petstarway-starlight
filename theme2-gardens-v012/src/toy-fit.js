import * as T from '../vendor/three.module.js';
export const TEST_NICHES={current:{width:.555,height:.515,depth:.42},expanded:{width:.69375,height:.64375,depth:.525},ratio:1.25};
export const TOY_BAY={x:.215,z:-.09,width:.08,height:.16,depth:.065,pedestalHeight:.012};
export function fitToy(model){
 model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 if(![size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid toy bounds');
 // A circular footprint accounts for arbitrary rotation, including long thin packages.
 const diameter=Math.hypot(size.x,size.z),factor=Math.min(TOY_BAY.width/diameter,TOY_BAY.depth/diameter,TOY_BAY.height/size.y);
 const content=new T.Group();model.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));content.add(model);content.scale.setScalar(factor);
 const root=new T.Group();content.position.y=TOY_BAY.pedestalHeight;root.add(content);
 const pedestal=new T.Mesh(new T.CylinderGeometry(.041,.044,TOY_BAY.pedestalHeight,24),new T.MeshStandardMaterial({color:0xe5dfd3,roughness:.7}));pedestal.position.y=TOY_BAY.pedestalHeight/2;root.add(pedestal);
 root.userData.fit={original:[size.x,size.y,size.z],factor,height:size.y*factor,diameter:diameter*factor};return root;
}
