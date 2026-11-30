export function exhibitTransform(value={}){return{x:value.x??0,z:value.z??0,rotation:value.rotation??0,scale:value.scale??1};}
export function applyExhibitPose(model,value,position){const t=exhibitTransform(value);model.position.set(position.x,position.y,position.z);model.rotation.set(0,t.rotation*Math.PI/180,0);model.scale.setScalar(1.25*t.scale);return model;}
