export async function startupAsset(file,kind='json',{request=fetch,timeout=30000}={}){
 const name=file.split('/').pop().split('?')[0];
 try{const r=await request(file,{signal:AbortSignal.timeout(timeout)});if(!r.ok)throw Object.assign(Error('ASSET_HTTP'),{status:r.status});
 if(r.headers?.get('content-type')?.includes('text/html'))throw Error('ASSET_HTML_FALLBACK');
 const value=kind==='json'?await r.json():await r.arrayBuffer();if(kind!=='json'&&!value.byteLength)throw Error('ASSET_EMPTY');return value;
 }catch(e){throw Object.assign(Error('STARTUP_ASSET_FAILED'),{asset:name,status:Number.isInteger(e.status)?e.status:null,code:e.name==='TimeoutError'||e.name==='AbortError'?'TIMEOUT':e.message==='ASSET_HTTP'?'HTTP':'INVALID_OR_NETWORK'});}
}
// 미리 gzip 으로 줄여 둔 큰 바이너리(.gz) 받기 (2026-12-25 렉): 본섭 CloudFront 는 .bin 을 압축 없이 보내 첫 방문에 벚나무만 15MB(휴대폰 10MB)였음 → 5MB(2MB).
// 중간에서 이미 풀어 줬으면(gzip 머리 1f 8b 없음) 그대로 쓰고, 풀기 기능이 없거나 풀다 실패하면 원본(.gz 뺀 주소)을 받음. 원본 .bin 을 바꾸면 .gz 도 다시 만들 것.
export async function startupBinaryGz(file,opts){
 const plain=()=>startupAsset(file.replace(/\.gz$/,''),'binary',opts);
 if(typeof DecompressionStream!=='function')return plain();
 const buf=await startupAsset(file,'binary',opts),u8=new Uint8Array(buf,0,2);
 if(u8[0]!==0x1f||u8[1]!==0x8b)return buf;
 try{return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}catch(e){return plain();}
}
