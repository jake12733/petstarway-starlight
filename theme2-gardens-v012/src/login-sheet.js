// Provider symbols use the original four-color Google G and Kakao speech bubble.
// Branding references: developers.google.com/identity/branding-guidelines
// developers.kakao.com/docs/ko/kakaologin/design-guide
import {getLang} from './legal-i18n.js?v=20261222int12';
export const loginSheetMarkup=`
 <span class="login-sheet-handle" aria-hidden="true"></span>
 <button type="button" class="login-sheet-close" data-auth-cancel aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
 <p class="login-sheet-brand">petstarway</p>
 <h2 id="registrationLoginTitle" tabindex="-1">소중한 기억을<br>함께 간직해요</h2>
 <p class="login-sheet-description">자리 등록을 위해 로그인해 주세요.</p>
 <div class="login-sheet-actions">
  <button type="button" class="login-sheet-provider login-sheet-kakao" data-provider="kakao"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M12 3C5.925 3 1 6.824 1 11.542c0 3.07 2.079 5.76 5.2 7.266-.23.844-.834 3.058-.955 3.532-.149.589.215.581.452.423.186-.124 2.967-2.014 4.168-2.83.694.1 1.408.151 2.135.151 6.075 0 11-3.824 11-8.542S18.075 3 12 3Z"/></svg><span>카카오 로그인</span></button>
  <button type="button" class="login-sheet-provider login-sheet-google" data-provider="google"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.17 7.09-10.35 7.09-17.65Z"/><path fill="#FBBC05" d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.78-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.87.94 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg><span>Google로 계속하기</span></button>
  <button type="button" class="login-sheet-provider login-sheet-apple" data-provider="apple"><img src="assets/apple-login-logo.png" width="30" height="30" alt="" aria-hidden="true"><span>Apple로 계속하기</span></button>
 </div>
 <button type="button" class="login-sheet-later" data-provider="email">기존 이메일 계정으로 로그인</button>
 <p class="login-sheet-consent" style="margin:14px 4px 0;color:#8a8c93;font-size:12px;line-height:18px;text-align:center">로그인하면 이용약관에 동의하게 되며, 개인정보는 개인정보처리방침에 따라 처리됩니다. 가입은 만 14세 이상, 결제는 만 19세 이상만 할 수 있습니다.</p>
 <p class="login-sheet-policies" style="margin:4px 0 0;color:#8a8c93;font-size:12px;line-height:18px;text-align:center"><a data-policy="terms" target="_blank" rel="noopener noreferrer" style="color:#596274;text-decoration:underline">이용약관</a> · <a data-policy="privacy" target="_blank" rel="noopener noreferrer" style="color:#596274;text-decoration:underline">개인정보처리방침</a></p>
 <p class="login-sheet-status" role="status" data-auth-status hidden></p>
 <button type="button" class="login-sheet-later" data-auth-cancel>나중에 할게요</button>`;

export function setProviderButtonState(button,busy=false,availability={}){
 const unavailable=availability[button.dataset.provider]===false||button.dataset.authUnavailable==='1';
 button.disabled=busy||unavailable;button.classList.toggle('login-provider-unavailable',unavailable);button.style.display=unavailable?'none':'';button.setAttribute('aria-disabled',String(button.disabled));
 if(unavailable)button.title='검수 기간에는 이 로그인 방식을 사용할 수 없습니다.';else button.removeAttribute('title');
}
export const authenticationProvider=provider=>provider==='email'?null:provider;
// 2026-12-15: 로그인 창 안내 문구를 상황별로 (번역은 starlight-extra-i18n.js EXTRA_KO_MAP)
export const loginSheetDescriptions={register:'자리 등록을 위해 로그인해 주세요.',detail:'이 자리를 이용하려면 로그인해 주세요.',shop:'장난감 만들기를 위해 로그인해 주세요.',mine:'우리 아이 자리를 보려면 로그인해 주세요.',account:'내 계정을 보려면 로그인해 주세요.'};
export const loginSheetDescription=action=>loginSheetDescriptions[action]||loginSheetDescriptions.register;
export function makeLoginSheet(dialog,{onCancel=()=>{},beforeOpen=()=>{}}={}){
 let closing=false,timer=null,generation=0;
 const finish=()=>{if(!closing)return;closing=false;clearTimeout(timer);dialog.close();dialog.classList.remove('is-closing');};
 function close(){if(!dialog.open||closing)return;generation++;closing=true;onCancel();dialog.classList.remove('is-open');dialog.classList.add('is-closing');timer=setTimeout(finish,300);}
 dialog.addEventListener('transitionend',e=>{if(e.target===dialog&&e.propertyName==='transform')finish();});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 for(const button of dialog.querySelectorAll('[data-auth-cancel]'))button.onclick=close;
 // 2026-12-22 PG 심사 대비: 로그인 동의 문구 아래 정책 링크 (외국어 화면이면 영어판)
 for(const a of dialog.querySelectorAll('a[data-policy]')){const pick=()=>{a.href=new URL('../'+a.dataset.policy+'/'+(getLang()==='ko'?'':'en/')+'index.html',import.meta.url).href;};pick();a.addEventListener('pointerdown',pick);a.addEventListener('focus',pick);}
 dialog.addEventListener('click',e=>e.stopPropagation());
 return {open({description}={}){if(typeof description==='string'&&description){const d=dialog.querySelector('.login-sheet-description');if(d&&d.textContent!==description)d.textContent=description;}if(dialog.open)return;closing=false;clearTimeout(timer);beforeOpen();dialog.classList.remove('is-closing','is-open');dialog.showModal();const current=++generation;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(current===generation&&dialog.open&&!closing)dialog.classList.add('is-open');}));},close,get closing(){return closing;}};
}
