// Metres, facing the niche from negative Z: positive X is the viewer's left.
// Default visual layout only; persisted decor is never rewritten by this adapter.
export const nicheLayout = Object.freeze({
  frame: {x:.045,y:.375,z:.2425,width:.425,height:.465},
  notebook: {x:-.237,y:0,z:.075,width:.15,height:.32},
  vase: {x:-.244,z:.065,scale:.88},
  carrot: {x:-.15,z:-.12,rotation:0,width:.69375*.35}
});
export function defaultNicheDecor(data, rendered) {
  if(data?.decorCustomized!==false)return rendered;
  const out=structuredClone(rendered);
  if(out.vase)Object.assign(out.vase,nicheLayout.vase);
  if(out.flowers)Object.assign(out.flowers,nicheLayout.vase);
  return out;
}
