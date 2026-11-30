// Geometry only; no draft/photo/account data in diagnostics.
export function nicheViewport(canvas,header,footer,registration){
 const width=Number(canvas.width),height=Number(canvas.height);if(!(width>0&&height>0))return null;
 const top=Math.min(height-1,Math.max(0,Number(header.bottom)-Number(canvas.top)||0));
 let w=width,end=Number(footer.top)-Number(canvas.top);
 if(registration){if(width>700){w=Math.max(1,Math.min(width,Number(registration.left)-Number(canvas.left)));end=height;}else end=Math.min(height,Number(registration.top)-Number(canvas.top));}
 if(!Number.isFinite(end)||end<=top)end=height;
 return{w,h:height,fullWidth:width,top,bottom:Math.max(0,height-end),vh:Math.max(1,end-top)};
}
