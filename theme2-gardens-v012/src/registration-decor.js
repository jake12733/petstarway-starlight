// Unsaved preview using the existing niche renderer's decor schema.
export function initialRegistrationDecor(preset='none'){
 const flowers=['white','lavender'].includes(preset);
 return{vase:{on:flowers,x:-.225,z:.05,scale:1,rotation:0},flowers:{on:flowers,color:preset==='lavender'?'lavender':'white',x:-.225,z:.05,scale:1,rotation:0},candle:{on:false,x:.225,z:.04,scale:1,rotation:0},toy:{on:false,x:.22,z:-.04,scale:1,rotation:0},ball:{on:false,x:-.22,z:-.04,scale:1,rotation:0}};
}
