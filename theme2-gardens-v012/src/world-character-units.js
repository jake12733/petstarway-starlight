// One world-sized body system for the normal visitor and the workshop employee.
export const WORLD_CHARACTER_SCALE=.7;
export const characterHeight=c=>c.avatar.height*WORLD_CHARACTER_SCALE;
export const characterDiameter=c=>2*(c.sourceGeometry?.avatar?.radius??c.avatar.radius)*WORLD_CHARACTER_SCALE;
export const counterHeight=c=>characterHeight(c)*.34;
export const displayHeight=c=>characterHeight(c)*.40;
