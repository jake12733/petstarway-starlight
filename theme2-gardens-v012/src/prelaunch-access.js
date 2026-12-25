import {appendBusinessInfo} from './business-info.js';
export async function requirePrelaunchLogin(options={}){
 const{deployment,readSession,createLogin}=options.auth||await import('./account-auth.js');const document=options.document||globalThis.document,request=options.request||globalThis.fetch,storage=options.storage||globalThis.sessionStorage;
 if(deployment.prelaunchPrivate!==true)return true;
 const session=readSession(storage);let allowed=false,unavailable=false,unapproved=false;
 try{const r=await request(deployment.apiBase+'/api/site-access',{cache:'no-store',headers:session?.accessToken?{Authorization:'Bearer '+session.accessToken}:{},signal:AbortSignal.timeout(15000)});if(r.ok){const data=await r.json();allowed=data.privateMode===true&&data.authenticated===true&&data.approved===true;}else{unapproved=r.status===403;unavailable=r.status!==401&&!unapproved;}}
 catch{unavailable=true;}if(allowed)return true;
 // 2026-12-22 PG 심사 대비: 새 문구 번역(legal-i18n)은 화면 번역기보다 먼저 읽혀야 함. 번역기가 이미 켜져 있으면 지금 더해 둠
 const legal=()=>import('./legal-i18n.js?v=20261225mp1');if(globalThis.__pswTx)try{await legal();}catch{}
 const add=(tag,text,css)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(css)n.style.cssText=css;return n;};
 const main=add('main',null,'max-width:560px;margin:8vh auto;padding:24px;color:#24303d;background:white;line-height:1.8;font:16px system-ui');
 const title=add('h1','PetStarway · 사전 운영');const text=add('p',unavailable?'접근 상태를 확인하지 못했습니다. 잠시 후 다시 확인해주세요.':unapproved?'이 계정은 아직 이용 승인이 되지 않았습니다. 승인 요청은 아래 이메일로 보내주세요.':'지금은 사전 운영 중이라 승인된 계정으로 로그인해야 이용할 수 있습니다. 이용 문의는 아래 이메일로 보내주세요.');
 main.append(title,add('p','PetStarway는 떠나보낸 반려동물을 3D 추모 정원에서 기억하는 웹 서비스입니다.'),text);
 for(const [id,label]of [['kakao','카카오 로그인'],['google','Google 로그인'],['apple','Apple 로그인'],['email','기존 이메일 로그인']]){if(deployment.loginProviders?.[id]===false)continue;const b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;min-height:44px;width:100%;margin:10px 0';b.onclick=async()=>{b.disabled=true;try{const url=await createLogin(storage,'/theme2-gardens-v012/index.html',Date.now(),id);location.assign(url);}catch{text.textContent='로그인을 시작하지 못했습니다. 잠시 후 다시 시도해주세요.';b.disabled=false;}};main.append(b);}
 // (2026-12-12 대표 제안 5-5) '접근 상태 다시 확인' 단추와 정책 링크가 한 줄에 붙지 않게: 단추는 한 줄 전체, 링크는 아래 줄에 따로
 const retry=document.createElement('button');retry.textContent='접근 상태 다시 확인';retry.style.cssText='display:block;min-height:44px;width:100%;margin:10px 0';retry.onclick=()=>location.reload();main.append(retry);
 // 2026-12-22 PG 심사 대비: 로그인 전에도 판매 상품·가격·결제 방식·환불 기준·로그인 동의·사업자 정보를 보여줌 (전자상거래법 제10조·제13조 표시 사항)
 const product=add('section',null,'margin:18px 0 8px;padding:12px 16px;border:1px solid #e3e7ec;border-radius:12px');product.setAttribute('aria-label','이용 안내');
 product.append(add('h2','이용 안내','margin:0;font-size:14px;color:#5b6573'),add('p','추모 자리 등록','margin:0;font-weight:700'),add('p','로그인하면 아이의 추모 자리를 바로 등록할 수 있어요.','margin:6px 0 0;font-size:14px;line-height:1.6;color:#5b6573'));
 main.append(product,add('p','로그인하면 이용약관에 동의하게 되며, 개인정보는 개인정보처리방침에 따라 처리됩니다. 가입은 만 14세 이상만 할 수 있습니다.','margin:8px 0 0;font-size:13px;line-height:1.6;color:#5b6573'));
 const links=document.createElement('nav');links.setAttribute('aria-label','정책');links.style.cssText='position:static;display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:18px;padding-top:12px;border-top:1px solid #e3e7ec;font-size:14px';
 // 2026-12-13 PG 심사 대비: 본섭 CloudFront는 /terms 같은 짧은 주소를 403으로 막으므로 실제 파일 주소로 연결 (외국어 화면이면 영어판)
 for(const [doc,label]of [['terms','이용약관'],['privacy','개인정보처리방침']]){const a=document.createElement('a');const ko=new URL('../'+doc+'/index.html',import.meta.url).href,en=new URL('../'+doc+'/en/index.html',import.meta.url).href;const pick=()=>{a.href=String(document.documentElement.lang||'ko').startsWith('ko')?ko:en;};pick();a.addEventListener('pointerdown',pick);a.addEventListener('focus',pick);a.addEventListener('click',pick);a.textContent=label;links.append(a);}
 main.append(links);
 appendBusinessInfo(main);main.append(add('style','.mp-business{margin-top:16px;font-size:13px;line-height:1.6;color:#5b6573}.mp-business h3{margin:0 0 4px;font-size:14px;color:#24303d}.mp-business dl{display:grid;grid-template-columns:auto 1fr;gap:0 12px;margin:0}.mp-business dd{margin:0;overflow-wrap:anywhere}'));
 // (2026-12-26) 휴대폰에서 관문 아래(정책 링크 · 사업자 정보)까지 내려 볼 수 있게: 3D 화면용 html · body 스크롤 잠금(style.css · home-legal-footer.css 의 height:100% · overflow:hidden)을 관문일 때만 풂
 for(const el of [document.documentElement,document.body]){el.classList.remove('has-home-legal');el.style.height='auto';el.style.minHeight='100%';el.style.overflowY='auto';}
 document.body.replaceChildren(main);try{await (await legal()).startI18n(document);}catch{}return false;
}
