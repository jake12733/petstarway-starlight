// v4 fixed high doorway point is intentionally disconnected.
// Restore the normal world rig; replacement entrance routing is not verified.
export function workshopPortalCamera(){const state={weight:0,side:0,active:false,offset:0,reason:'disabled: v4 overhead framing regression'};return{state,apply(player,wanted){return wanted;},accept(){return true;}};}
