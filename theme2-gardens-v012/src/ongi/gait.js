// Avatar faces local +Z. A planted foot must move toward local -Z as the body advances.
export const WALK_SPEED_MULTIPLIER=1.3;
export const STRIDE_LENGTH=.8;
export const STEP_PHASE_PER_METER=2*Math.PI/STRIDE_LENGTH;
export function footPose(phase,strength=1){const p=((phase%(2*Math.PI))+2*Math.PI)%(2*Math.PI),swing=p<Math.PI,half=STRIDE_LENGTH/4;return{z:(swing?-Math.cos(p)*half:half-(p-Math.PI)/Math.PI*half*2)*strength,lift:(swing?Math.sin(p)*.10:0)*strength,swing}}

export function headingYaw(x,z){return Math.atan2(x,z)}
