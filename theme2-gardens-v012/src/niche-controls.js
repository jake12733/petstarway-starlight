export function detailOrbit(value,mode='niche',boundsRadius=.15){const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));return{yaw:clamp(value.yaw,mode==='niche'?-.48:-Math.PI,mode==='niche'?.48:Math.PI),pitch:clamp(value.pitch,mode==='niche'?-.14:-.45,mode==='niche'?.32:.75),radius:clamp(value.radius,mode==='niche'?.82:boundsRadius*1.7,mode==='niche'?2.3:boundsRadius*8)};}
// Exact perspective fit of all eight outer masonry corners, after UI subtraction.
export function nicheFit(aspect,yaw=0,pitch=.09){
 const w=1.12,h=.62,d=.82,t=.04,center=h/2,n=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],right=[Math.cos(yaw),0,Math.sin(yaw)],up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch)],v=Math.tan(42*Math.PI/360),u=v*Math.max(.1,aspect),dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);let distance=0;
 for(const x of [-w/2,w/2])for(const y of [-t,h+t])for(const z of [-d/2,d/2]){const p=[x,y-center,z];distance=Math.max(distance,dot(p,n)+Math.max(Math.abs(dot(p,right))/u,Math.abs(dot(p,up))/v)/.86);}
 return{distance,center,fov:42};
}
export function previewLines(text,max=12){const chars=Array.from(String(text).replace(/\r\n?/g,'\n')),lines=[];let line='';for(const c of chars){if(c==='\n'||Array.from(line).length>=max){lines.push(line);line='';if(lines.length===2){if(c!=='\n'||chars.length>lines.join('').length+1)lines[1]=Array.from(lines[1]).slice(0,max-1).join('')+'…';return lines;}}if(c!=='\n')line+=c;}if(line)lines.push(line);return lines;}
