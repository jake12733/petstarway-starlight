import * as T from'../vendor/three.module.js';
export function fitTripo(model){
 model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),length=Math.max(size.x,size.y,size.z);if(!Number.isFinite(length)||length<=0)throw Error('Invalid imported GLB size');
 const root=new T.Group(),normalized=new T.Group();model.position.sub(new T.Vector3(center.x,box.min.y,center.z));normalized.add(model);normalized.scale.setScalar(1/length);normalized.position.y=0;root.add(normalized);
root.userData.tripoModel=normalized;root.userData.sourceLength=length;return root;
}
