export async function requirePrelaunchLogin(options={}){
 const{deployment,readSession,createLogin}=options.auth||await import('./account-auth.js');const document=options.document||globalThis.document,request=options.request||globalThis.fetch,storage=options.storage||globalThis.sessionStorage;
 if(deployment.prelaunchPrivate!==true)return true;
 const session=readSession(storage);let allowed=false,unavailable=false,unapproved=false;
 try{const r=await request(deployment.apiBase+'/api/site-access',{cache:'no-store',headers:session?.accessToken?{Authorization:'Bearer '+session.accessToken}:{},signal:AbortSignal.timeout(15000)});if(r.ok){const data=await r.json();allowed=data.privateMode===true&&data.authenticated===true&&data.approved===true;}else{unapproved=r.status===403;unavailable=r.status!==401&&!unapproved;}}
 catch{unavailable=true;}if(allowed)return true;
 const main=document.createElement('main');main.style.cssText='max-width:560px;margin:12vh auto;padding:24px;color:#24303d;background:white;line-height:1.8;font:16px system-ui';
 const title=document.createElement('h1');title.textContent='PetStarway · 사전 운영';const text=document.createElement('p');text.textContent=unavailable?'접근 상태를 확인하지 못했습니다. 잠시 후 다시 확인해주세요.':unapproved?'로그인된 계정은 접근 승인이 필요합니다. 승인된 운영자·팀원·PG 심사자만 이용할 수 있습니다.':'현재 일반 공개 전입니다. 승인된 운영자·팀원·PG 심사자 계정으로 로그인해주세요.';main.append(title,text);
 for(const [id,label]of [['kakao','카카오 로그인'],['google','Google 로그인'],['apple','Apple 로그인'],['email','기존 이메일 로그인']]){if(deployment.loginProviders?.[id]===false)continue;const b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;min-height:44px;width:100%;margin:10px 0';b.onclick=async()=>{b.disabled=true;try{const url=await createLogin(storage,'/theme2-gardens-v012/index.html',Date.now(),id);location.assign(url);}catch{text.textContent='로그인을 시작하지 못했습니다. 잠시 후 다시 시도해주세요.';b.disabled=false;}};main.append(b);}
 // (2026-12-12 대표 제안 5-5) '접근 상태 다시 확인' 단추와 정책 링크가 한 줄에 붙지 않게: 단추는 한 줄 전체, 링크는 아래 줄에 따로
 const retry=document.createElement('button');retry.textContent='접근 상태 다시 확인';retry.style.cssText='display:block;min-height:44px;width:100%;margin:10px 0';retry.onclick=()=>location.reload();main.append(retry);
 const links=document.createElement('nav');links.setAttribute('aria-label','정책');links.style.cssText='display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:18px;padding-top:12px;border-top:1px solid #e3e7ec;font-size:14px';
 // 2026-12-13 PG 심사 대비: 본섭 CloudFront는 /terms 같은 짧은 주소를 403으로 막으므로 실제 파일 주소로 연결 (외국어 화면이면 영어판)
 for(const [doc,label]of [['terms','이용약관'],['privacy','개인정보처리방침'],['refund','환불정책']]){const a=document.createElement('a');const ko=new URL('../'+doc+'/index.html',import.meta.url).href,en=new URL('../'+doc+'/en/index.html',import.meta.url).href;const pick=()=>{a.href=String(document.documentElement.lang||'ko').startsWith('ko')?ko:en;};pick();a.addEventListener('pointerdown',pick);a.addEventListener('focus',pick);a.addEventListener('click',pick);a.textContent=label;links.append(a);}
 main.append(links);
 document.body.replaceChildren(main);try{(await import('./starlight-extra-i18n.js?v=20261215bh1506')).installExtraI18n();}catch{}return false;
}

