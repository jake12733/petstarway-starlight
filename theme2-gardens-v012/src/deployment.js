import {LAN_REVIEW_ORIGIN} from './lan-review-origin.js?v=mx378twb';
export const ENTRY=location.pathname.endsWith('/index.html')?location.pathname:'/petstarway-starlight/theme2-gardens-v012/index.html';
export const CALLBACK='/theme2-gardens-v012/auth/callback/index.html';
export function viewParameters(search,development){const params=new URLSearchParams(search);if(!development)for(const k of [...params.keys()])if(!['slot','mine'].includes(k))params.delete(k);return params;}
const productionClient='154j8ef77ij99lcm9ikn6p54bp';
const productionPool='ap-northeast-2_J5pQQWA3w';
export function validateDeployment(c,origin){
 const ghOrigin=/^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin)||/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin);if(!c||(c.allowedOrigin!==origin&&!ghOrigin))throw Error('화면과 서버의 연결 주소가 일치하지 않습니다.');if(ghOrigin)c.allowedOrigin=origin;
 if(c.mode==='disconnected')return c;
 if(c.mode==='local-fixture'){
  const approvedLocal=/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)||(c.lanReview===true&&origin===LAN_REVIEW_ORIGIN);
  if(c.development!==true||!approvedLocal||c.apiBase!=='/__fixture')throw Error('로컬 검수 연결이 올바르지 않습니다.');
  return c;
 }
 if(c.mode==='local-db'){
  if((!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin)&&!/^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin))||c.environment!=='local'||c.apiBase!=='/__localdb'||c.cognito!==null)throw Error('로컬 DB 연결 설정이 올바르지 않습니다.');
  return c;
 }
 if(c.mode!=='cognito'||c.environment!=='isolated-test')throw Error('분리 계정 연결 설정이 필요합니다.');
 const a=c.cognito||{},domain=new URL(a.domain),issuer=new URL(a.issuer),api=new URL(c.apiBase),callback=new URL(a.redirectUri),logout=new URL(a.logoutUri);
 if([domain,issuer,api].some(u=>u.protocol!=='https:'||u.username||u.password||u.search||u.hash)||domain.pathname!=='/'||api.pathname!=='/')throw Error('계정·API는 승인된 HTTPS origin이 필요합니다.');
 if(origin==='https://petstarway.com'||origin==='https://www.petstarway.com'||a.clientId===productionClient||issuer.pathname.endsWith('/'+productionPool)||api.hostname==='wxlclmi4ebedyaly5lh6ccmu3i0zirjq.lambda-url.ap-northeast-2.on.aws')throw Error('운영 설정은 검증 환경에 연결할 수 없습니다.');
 if(!/^[a-z0-9]+$/.test(a.clientId||'')||!/^https:\/\/cognito-idp\.[a-z0-9-]+\.amazonaws\.com\/[a-z0-9-]+_[A-Za-z0-9]+$/.test(a.issuer)||a.clientSecret||a.client_secret)throw Error('분리 public client 설정이 필요합니다.');
 if(callback.origin!==origin||callback.pathname!==CALLBACK||callback.search||callback.hash||logout.origin!==origin||logout.pathname!==ENTRY||logout.search||logout.hash)throw Error('v012 callback·로그아웃 주소를 확인해주세요.');
 return c;
}
export function connectionLabel(c){return c.mode==='cognito'?'분리 검증 환경 · 실제 계정 연결':c.mode==='local-db'?(/^https:\/\/[a-z0-9-]+\.github\.io$/i.test(location.origin)?'GitHub Pages · 브라우저 저장 모드':'로컬 DB 연결 · 4종 로그인'):c.mode==='local-fixture'?'개발 모드 · 로컬 A/B 검수 · 실제 계정 아님':'계정·저장 서버 연결 준비 중';}
