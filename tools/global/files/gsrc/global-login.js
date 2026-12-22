// 글로벌 심사판 로그인: 심사용 계정(이메일·비밀번호)만. 비밀번호는 global-config.json 의 해시(PBKDF2-SHA256)와만 비교합니다.
// 성공하면 본 화면(account-auth.js)이 읽는 세션 모양으로 저장하고 돌아갑니다. 저장 키는 global-boot.js 가 'pswg:' 로 나눔.
import {signIn} from './global-backend.js?v=20261222gl1';
const SESSION='petstarway.v012.oauth.session',$=id=>document.getElementById(id);
function target(){try{const u=new URL(new URLSearchParams(location.search).get('returnTo')||'global.html?mine=1',location.href);if(u.origin===location.origin&&u.pathname.endsWith('/global.html'))return u.href;}catch{}return new URL('global.html?mine=1',location.href).href;}
$('back').href=target().replace(/[?&]mine=1/,'');
$('form').addEventListener('submit',async e=>{
 e.preventDefault();const go=$('go');go.disabled=true;$('msg').textContent='Checking…';
 try{const s=JSON.stringify(await signIn($('email').value,$('password').value));sessionStorage.setItem(SESSION,s);localStorage.setItem(SESSION,s);$('msg').textContent='Signed in. Returning to the garden…';location.replace(target());}
 catch(err){$('msg').textContent=err?.code==='BAD_LOGIN'?'The email or password is incorrect.':'Sign-in did not finish. Please try again.';go.disabled=false;$('password').focus();}
});
