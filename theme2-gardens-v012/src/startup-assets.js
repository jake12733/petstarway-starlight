export async function startupAsset(file,kind='json',{request=fetch,timeout=30000}={}){
 const name=file.split('/').pop().split('?')[0];
 try{const r=await request(file,{signal:AbortSignal.timeout(timeout)});if(!r.ok)throw Object.assign(Error('ASSET_HTTP'),{status:r.status});
 if(r.headers?.get('content-type')?.includes('text/html'))throw Error('ASSET_HTML_FALLBACK');
 const value=kind==='json'?await r.json():await r.arrayBuffer();if(kind!=='json'&&!value.byteLength)throw Error('ASSET_EMPTY');return value;
 }catch(e){throw Object.assign(Error('STARTUP_ASSET_FAILED'),{asset:name,status:Number.isInteger(e.status)?e.status:null,code:e.name==='TimeoutError'||e.name==='AbortError'?'TIMEOUT':e.message==='ASSET_HTTP'?'HTTP':'INVALID_OR_NETWORK'});}
}
