// Public SPA configuration. No client secret belongs in browser code.
import {validateDeployment,ENTRY} from './deployment.js';
const configURL=new URL('../account-config.json',import.meta.url);if(new URLSearchParams(location.search).get('dev')==='1')configURL.search='dev=1';
export const deployment=validateDeployment(await fetch(configURL,{cache:'no-store',signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('계정 연결 설정을 읽지 못했습니다.');return r.json();}),location.origin);
export const config=Object.freeze(deployment.cognito||{});
const transactionKey = 'petstarway.v012.oauth.transaction';
const sessionKey = 'petstarway.v012.oauth.session';
const maxAge = 10 * 60 * 1000;
const diagnosticKey='petstarway.v012.oauth.diagnostic';
const oauthTypes=new Set(['upstream_invalid_client','upstream_invalid_grant','client_authentication_required','upstream_token_exchange_failed','upstream_jwks_failed','upstream_timeout','redirect_uri_mismatch','invalid_scope','userinfo_failed','required_attributes_missing','attribute_mapping','provider_configuration','provider_unavailable','provider_http_error','unclassified']);
// Only fixed categories/contextual HTTP numbers leave this function. The raw
// description may contain credentials or personal information: never retain it.
export function extractOAuthFailure(search){
 const p=new URLSearchParams(search);if(!p.has('error'))return{};
 const text=(p.get('error_description')||'').slice(0,8192).toLowerCase();
 const rules=[['upstream_invalid_client',/\binvalid[_ -]client\b|\bclient authentication failed\b/],['redirect_uri_mismatch',/redirect[_ -]uri[_ -]mismatch|\bredirect\b.{0,40}\b(?:mismatch|not allowed|not registered|invalid)\b/],['upstream_invalid_grant',/\binvalid[_ -]grant\b/],['invalid_scope',/\binvalid[_ -]scope\b/],['required_attributes_missing',/attributes?\s+(?:are\s+)?required|required\s+attributes?.{0,30}(?:missing|not found)/],['attribute_mapping',/attribute.{0,25}(?:mapping|write permission|not writable)/],['userinfo_failed',/(?:user[_ -]?info|user information).{0,40}(?:failed|error)|(?:failed|error).{0,40}user[_ -]?info/],['provider_configuration',/provider.{0,35}(?:not configured|not enabled|not found)|\bunauthorized_client\b/],['provider_unavailable',/temporarily_unavailable|service unavailable/]];
 const statuses=new Set([...text.matchAll(/\b(?:http(?:\/[12](?:\.\d)?)?(?:\s+status(?:\s+code)?)?|status[\s_-]*code|status)\s*["':=\[(]*\s*([1-5]\d{2})\b/g)].map(m=>Number(m[1])));
 // AWS documents a provider-name / Error - HTTP-status envelope as one possible
 // response. Descriptions are not stable API contracts; unknown text stays unknown.
 for(const match of text.matchAll(/\b(?:google|kakao|signinwithapple|loginwithamazon)\s+error\s*-\s*([1-5]\d{2})\b/g))statuses.add(Number(match[1]));
 const errorType=rules.find(([,pattern])=>pattern.test(text))?.[0]||(/(?:missing|required).{0,70}\bclient_secret\b/.test(text)?'client_authentication_required':/time(?:d\s*out|out)/.test(text)?'upstream_timeout':/error getting token/.test(text)?'upstream_token_exchange_failed':/jwks.{0,50}(?:failed|error)|(?:failed|error).{0,50}jwks/.test(text)?'upstream_jwks_failed':statuses.size?'provider_http_error':'unclassified');
 return{errorType,...statuses.size===1?{upstreamHttpStatus:[...statuses][0]}:{}};
}
const stages=new Set(['authorize','callback','state','oauth','response','token','profile','session','return_redirect','registration_refresh','registration_ready','seat_selection_ready','registration_restore']);
const diagnosticCodes=new Set(['request_started','callback_path','state_missing','state_mismatch','state_expired','verifier_missing','oauth_error','code_missing','network','http_error','invalid_payload','subject_mismatch','contract_mismatch','request_failed','seat_not_available','ok','access_denied','invalid_request','invalid_client','invalid_grant','unauthorized_client','invalid_scope','server_error','temporarily_unavailable']);
export function recordLoginDiagnostic(storage,input){
 const safe={at:Date.now(),stage:stages.has(input?.stage)?input.stage:'callback',status:['started','failed','success'].includes(input?.status)?input.status:'failed',provider:['google','kakao','apple','email'].includes(input?.provider)?input.provider:null,code:diagnosticCodes.has(input?.code)?input.code:'request_failed',oauthErrorReturned:input?.oauthErrorReturned===true,codeReturned:input?.codeReturned===true};
 if(Number.isInteger(input?.httpStatus)&&input.httpStatus>=100&&input.httpStatus<=599)safe.httpStatus=input.httpStatus;
 if(oauthTypes.has(input?.errorType))safe.errorType=input.errorType;
 if(Number.isInteger(input?.upstreamHttpStatus)&&input.upstreamHttpStatus>=100&&input.upstreamHttpStatus<=599)safe.upstreamHttpStatus=input.upstreamHttpStatus;
 try{storage.setItem(diagnosticKey,JSON.stringify(safe));}catch{}return safe;
}
export function readLoginDiagnostic(storage){try{const d=JSON.parse(storage.getItem(diagnosticKey));if(!d||!stages.has(d.stage)||!diagnosticCodes.has(d.code))return null;return{stage:d.stage,code:d.code,provider:['google','kakao','apple','email'].includes(d.provider)?d.provider:null,status:['started','failed','success'].includes(d.status)?d.status:'failed',oauthErrorReturned:d.oauthErrorReturned===true,codeReturned:d.codeReturned===true,...oauthTypes.has(d.errorType)?{errorType:d.errorType}:{},...Number.isInteger(d.upstreamHttpStatus)&&d.upstreamHttpStatus>=100&&d.upstreamHttpStatus<=599?{upstreamHttpStatus:d.upstreamHttpStatus}:{},...Number.isInteger(d.httpStatus)&&d.httpStatus>=100&&d.httpStatus<=599?{httpStatus:d.httpStatus}:{}};}catch{return null;}}
export function loginFailureMessage(storage){const d=readLoginDiagnostic(storage);if(!d)return '로그인을 완료하지 못했어요. 다시 시도하거나 둘러보기를 계속할 수 있어요.';const labels={authorize:'로그인 시작',callback:'콜백 주소',state:'로그인 요청 확인',oauth:'소셜 인증 응답',response:'인증 응답 확인',token:'인증 코드 교환',profile:'회원 정보 확인',session:'저장 서버의 계정 확인',return_redirect:'작업 복귀',registration_refresh:'자리 상태 확인',registration_restore:'자리 등록 복귀'};return (labels[d.stage]||'로그인')+' 단계에서 완료되지 않았어요. 다시 시도해주세요. [확인 코드: '+d.stage+'/'+d.code+(d.errorType?' / '+d.errorType:'')+(d.upstreamHttpStatus?' / upstream HTTP '+d.upstreamHttpStatus:'')+(d.httpStatus?' · HTTP '+d.httpStatus:'')+']';}
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));

export function safeReturnPath(value){try{if(typeof value!=='string'||/[\\\x00-\x20]/.test(value))return '/';const u=new URL(value,deployment.allowedOrigin);return u.origin===deployment.allowedOrigin&&(u.pathname==='/'||u.pathname===ENTRY)?(u.pathname===ENTRY?'/':u.pathname)+u.search+u.hash:'/';}catch{return '/';}}
export async function createLogin(storage, returnTo = '/', now = Date.now(), provider = null) {
  if(deployment.mode!=='cognito')throw Error('실제 계정 연결 준비 중입니다.');
  let providerName;
  if(provider!==null){
    if(deployment.loginProviders?.[provider]===false)throw Error('검수 기간에는 이 로그인 방식을 사용할 수 없습니다. 다른 로그인 방식을 선택해주세요.');
    if(!['google','kakao','apple','email'].includes(provider))throw Error('지원하지 않는 로그인 방식입니다.');
    let response;try{response=await fetch(new URL('../auth-providers.json',import.meta.url),{cache:'no-store',signal:AbortSignal.timeout(10000)});}catch(e){throw Error('로그인 공급자 설정 요청이 중단되었습니다. [authorize/'+(e?.name||'network')+']');}
    if(!response.ok)throw Error('로그인 공급자 설정을 확인하지 못했습니다.');
    providerName=(await response.json())[provider];
    if(typeof providerName!=='string'||!providerName||!/^[A-Za-z0-9_.-]{1,32}$/.test(providerName))throw Error('이 검증 환경에 해당 로그인이 연결되지 않았습니다.');
    if(!((provider==='google'&&providerName==='Google')||(provider==='kakao'&&['kakao','Kakao'].includes(providerName))||(provider==='apple'&&providerName==='SignInWithApple')||(provider==='email'&&providerName==='COGNITO')))throw Error('이 검증 환경의 로그인 공급자 설정을 확인해주세요.');
  }
  const verifier = random();
  const state = random();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const switching=storage.getItem('petstarway.accountSwitch')==='1';
  storage.setItem(transactionKey, JSON.stringify({ verifier, state, provider, createdAt: now, returnTo: safeReturnPath(returnTo) }));
  recordLoginDiagnostic(storage,{stage:'authorize',status:'started',provider,code:'request_started'});
  if(!config.domain||!config.clientId||!config.redirectUri)throw Error('분리 검수 Cognito 설정이 필요합니다.');
  const url = new URL('/oauth2/authorize', config.domain);
  url.search = new URLSearchParams({ client_id: config.clientId, redirect_uri: config.redirectUri,
    response_type: 'code', scope: 'openid email', state, code_challenge: encode(new Uint8Array(digest)), code_challenge_method: 'S256' });
  if(providerName)url.searchParams.set('identity_provider',providerName);
  if(provider==='google'||(switching&&provider==='kakao'))url.searchParams.set('prompt','select_account'); // Google은 항상 계정 선택창 (본섭 Cognito 로그인 세션이 남아 있어도 구글 창이 뜨게, 2026-12-09)
  storage.removeItem('petstarway.accountSwitch');
  return url.href;
}

export async function completeLogin(search, storage, request = fetch, now = Date.now(),oauthFailure=extractOAuthFailure(search)) {
  const raw = storage.getItem(transactionKey);
  storage.removeItem(transactionKey); // One attempt per transaction, including errors.
  storage.removeItem(sessionKey);
  let transaction;
  try { transaction = JSON.parse(raw); } catch { /* Fail closed below. */ }
  const params = new URLSearchParams(search);
  const provider=transaction?.provider;
  const failed=(stage,code,httpStatus)=>{recordLoginDiagnostic(storage,{stage,status:'failed',provider,code,httpStatus,oauthErrorReturned:params.has('error'),codeReturned:params.has('code'),...oauthFailure});return Object.assign(Error(loginFailureMessage(storage)),{authStage:stage});};
  if(!transaction||!transaction.state)throw failed('state','state_missing');
  if(params.getAll('state').length!==1||params.get('state')!==transaction.state)throw failed('state','state_mismatch');
  if(!Number.isFinite(transaction.createdAt)||now<transaction.createdAt||now-transaction.createdAt>maxAge)throw failed('state','state_expired');
  if(params.has('error')){const code=params.get('error');throw failed('oauth',['access_denied','invalid_request','invalid_client','invalid_grant','unauthorized_client','invalid_scope','server_error','temporarily_unavailable'].includes(code)?code:'oauth_error');}
  if(params.getAll('code').length!==1||!params.get('code'))throw failed('response','code_missing');
  if(typeof transaction.verifier!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(transaction.verifier))throw failed('state','verifier_missing');
  const call=async(stage,url,options)=>{recordLoginDiagnostic(storage,{stage,status:'started',provider,code:'request_started'});try{return await request(url,{...options,signal:AbortSignal.timeout(15000)});}catch{throw failed(stage,'network');}};
  const json=async(stage,r)=>{try{return await r.json();}catch{throw failed(stage,'invalid_payload',r.status);}};
  const response = await call('token',new URL('/oauth2/token', config.domain), {
    method: 'POST', cache: 'no-store', credentials: 'omit',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'authorization_code', client_id: config.clientId,
      redirect_uri: config.redirectUri, code: params.get('code'), code_verifier: transaction.verifier }),
  });
  if(!response.ok){let code='http_error';try{const body=await response.json();if(['invalid_request','invalid_client','invalid_grant','unauthorized_client','invalid_scope','server_error','temporarily_unavailable'].includes(body.error))code=body.error;}catch{}throw failed('token',code,response.status);}
  const token = await json('token',response);
  if (!token||token.token_type?.toLowerCase() !== 'bearer' || typeof token.access_token !== 'string' || !token.access_token ||
      !Number.isFinite(token.expires_in) || token.expires_in <= 0) throw failed('token','invalid_payload');
  // Ask Cognito for the authenticated profile. Never trust a decoded, unverified JWT.
  const profileResponse = await call('profile',new URL('/oauth2/userInfo', config.domain), {
    cache: 'no-store', credentials: 'omit', headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if(!profileResponse.ok)throw failed('profile','http_error',profileResponse.status);
  const profile = await json('profile',profileResponse);
  if(!profile||typeof profile.sub!=='string'||!profile.sub)throw failed('profile','invalid_payload');
  const verified=await call('session',deployment.apiBase+'/api/session',{cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+token.access_token}});
  if(!verified.ok)throw failed('session','http_error',verified.status);
  const server=await json('session',verified);if(!server||server.sub!==profile.sub)throw failed('session','subject_mismatch');if(server.contract!=='v006'||!server.capabilities?.includes('theme2-private-spaces'))throw failed('session','contract_mismatch');
  const sessionPayload = JSON.stringify({ accessToken: token.access_token, expiresAt: now + token.expires_in * 1000, refreshToken: typeof token.refresh_token==='string'&&token.refresh_token?token.refresh_token:undefined,
    profile: { sub: profile.sub, email: profile.email,
      provider:verifiedProvider(profile) } });
  storage.setItem(sessionKey, sessionPayload);
  try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.setItem(sessionKey,forShared(sessionPayload));}catch{}
  recordLoginDiagnostic(storage,{stage:'session',status:'success',provider,code:'ok'});
  return safeReturnPath(transaction.returnTo);
}

export function readSession(storage, now = Date.now()) {
  try {
    let raw = storage.getItem(sessionKey);
    if (!raw && typeof localStorage !== 'undefined' && storage === globalThis.sessionStorage) {
      raw = localStorage.getItem(sessionKey);
      if (raw) storage.setItem(sessionKey, raw);
    }
    const session = JSON.parse(raw);
    if (session?.accessToken && Number.isFinite(session.expiresAt) && session.expiresAt > now) {const p=session.profile||{};session.profile={sub:p.sub,email:p.email,provider:p.provider};const clean=JSON.stringify(session);storage.setItem(sessionKey,clean);try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.setItem(sessionKey,forShared(clean));}catch{}return session;}
    if (session?.refreshToken) return null; // 만료돼도 갱신 토큰은 남겨 refreshSession이 새 출입증을 받게 한다
  } catch { /* Invalid session is discarded. */ }
  storage.removeItem(sessionKey);
  try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.removeItem(sessionKey);}catch{}
  return null;
}

// 자동 로그인 유지 (2026-12-21): 출입증(1시간)이 끝나기 2분 전, 또는 페이지를 열 때 이미 끝났으면 Cognito 갱신 토큰(5일)으로 새 출입증을 받는다.
let refreshTimer=null;
// 갱신 토큰은 이 탭(sessionStorage, 탭을 닫으면 사라짐)에만 둔다. 탭끼리 공유하는 localStorage 사본에는 넣지 않는다 (CodeQL js/clear-text-storage).
function forShared(raw){try{const s=JSON.parse(raw);delete s.refreshToken;return JSON.stringify(s);}catch{return raw;}}
const scheduleRefresh=(storage,ms)=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>refreshSession(storage).catch(()=>{}),Math.max(0,ms-2*60*1000));};
export async function refreshSession(storage, request = fetch, now = Date.now()) {
 let session;try{session=JSON.parse(storage.getItem(sessionKey)||(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage?localStorage.getItem(sessionKey):null));}catch{}
 if(!session?.refreshToken||!Number.isFinite(session.expiresAt))return readSession(storage,now);
 if(session.expiresAt-now>3*60*1000){scheduleRefresh(storage,session.expiresAt-now);return readSession(storage,now);}
 let r;try{r=await request(new URL('/oauth2/token',config.domain),{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',client_id:config.clientId,refresh_token:session.refreshToken}),signal:AbortSignal.timeout(10000)});}catch{scheduleRefresh(storage,150000);return readSession(storage,now);} // 네트워크 끊김: 지우지 않고 30초 뒤 다시
 if(!r.ok){if(r.status===400||r.status===401){storage.removeItem(sessionKey);try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.removeItem(sessionKey);}catch{}return null;}scheduleRefresh(storage,150000);return readSession(storage,now);} // 400·401 = 갱신 토큰 만료·취소 → 다시 로그인 (진행 중인 로그인 거래는 남김), 5xx는 30초 뒤 다시
 let t;try{t=await r.json();}catch{return readSession(storage,now);}
 if(typeof t?.access_token!=='string'||!t.access_token||!Number.isFinite(t.expires_in)||t.expires_in<=0)return readSession(storage,now);
 const next=JSON.stringify({...session,accessToken:t.access_token,expiresAt:now+t.expires_in*1000,refreshToken:typeof t.refresh_token==='string'&&t.refresh_token?t.refresh_token:session.refreshToken});
 storage.setItem(sessionKey,next);try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.setItem(sessionKey,forShared(next));}catch{}
 scheduleRefresh(storage,t.expires_in*1000);return readSession(storage,now);
}

export function clearSession(storage) {
  storage.removeItem(sessionKey);
  storage.removeItem(transactionKey);
  try{if(typeof localStorage!=='undefined'&&storage===globalThis.sessionStorage)localStorage.removeItem(sessionKey);}catch{}
}
if(deployment.mode==='cognito'&&typeof sessionStorage!=='undefined')await refreshSession(sessionStorage).catch(()=>null);
// Cognito userInfo is fetched using the access token and tied to the API-verified sub.
// Never infer identity/provider from an email address or a decoded unsigned JWT.
export function verifiedProvider(profile){
 const username=profile.username||profile['cognito:username']||'';
 const names={google:'Google',kakao:'카카오',signinwithapple:'Apple'};
 return names[String(username).split('_')[0].toLowerCase()]||null;
}
