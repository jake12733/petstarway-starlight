#!/usr/bin/env node
// 글로벌 심사판을 내 컴퓨터에서 열어 보는 작은 서버 (시험용, 본섭과 무관).
// 빌드 결과(../global-pg-dist)를 먼저 찾고, 없으면 저장소의 같은 경로(공용 그림·모델·글꼴)를 줍니다.
// 쓰는 법: node tools/global/serve-global.mjs [--port=8811] [--dist=폴더] [--upstream=https://petstarway.com]
//   --upstream: 올릴 목록(upload-manifest.json)에 없는 파일은 저장소 대신 본섭에서 읽어 옴(읽기만). 올린 뒤 모습을 미리 보는 용도
//   → http://127.0.0.1:8811/theme2-gardens-v012/global.html
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const REPO=path.resolve(import.meta.dirname,'../..');
const args=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return[k,v.join('=')];}));
const PORT=Number(args.port||8811),UP=args.upstream||'',DIST=path.resolve(args.dist||path.join(REPO,'..','global-pg-dist'));
let upload=new Set();try{upload=new Set(JSON.parse(fs.readFileSync(path.join(DIST,'upload-manifest.json'),'utf8')).files.map(f=>'/'+f.key));}catch{}
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.glb':'model/gltf-binary','.bin':'application/octet-stream','.wasm':'application/wasm','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.ktx2':'image/ktx2','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};

http.createServer((req,res)=>{
 let rel;try{rel=decodeURIComponent(new URL(req.url,'http://x').pathname);}catch{res.writeHead(400).end();return;}
 if(rel.endsWith('/'))rel+='index.html';
 // 본섭 미리보기 모드에서는 '올릴 파일'만 내 컴퓨터에서, 나머지는 본섭에서
 const roots=UP?(upload.has(rel)?[DIST,REPO]:[]):[DIST,REPO];
 for(const root of roots){
  const file=path.join(root,rel);
  if(!file.startsWith(root+path.sep))break;
  if(fs.existsSync(file)&&fs.statSync(file).isFile()){
   res.writeHead(200,{'content-type':TYPES[path.extname(file).toLowerCase()]||'application/octet-stream','cache-control':'no-store'});
   fs.createReadStream(file).pipe(res);return;
  }
 }
 if(UP){fetch(UP+rel).then(async r=>{res.writeHead(r.status,{'content-type':r.headers.get('content-type')||'application/octet-stream','cache-control':'no-store'});res.end(Buffer.from(await r.arrayBuffer()));}).catch(()=>{res.writeHead(502).end();});return;}
 res.writeHead(404,{'content-type':'text/plain; charset=utf-8'}).end('not found');
}).listen(PORT,'127.0.0.1',()=>console.log(`글로벌 심사판 시험 서버: http://127.0.0.1:${PORT}/theme2-gardens-v012/global.html`+(UP?` (올릴 파일 ${upload.size}개 + 나머지는 ${UP} 에서 읽기)`:'')));
