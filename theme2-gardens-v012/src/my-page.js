import{renderSupportContact}from'./support-contact.js';
import{applyKoMapToTree}from'./starlight-i18n.js?v=20261130bd';
import{CORE_KO_MAP}from'./starlight-core-i18n.js?v=20261130bd';
import {readLaunchAccess,launchPeriodText} from './launch-access.js';
import{client,connection,development,logout}from'./local-demo.js';
import{readSession}from'./account-auth.js';
import{spaces}from'./space-client.js';
import{requestId}from'./request-id.js';
import{appendBusinessInfo}from'./business-info.js';
import{renderToyProductCopy,toyCheckoutStatus}from'./toy-product-copy.js';
import {startSeatRenewal} from './seat-payment.js';
export function mountMyPage({login,register,visit,editPhoto,readLetters,toys,pause}){
 const iconPaths={'person':'<circle cx="12" cy="7" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3"/>','▧':'<rect x="3" y="4" width="18" height="16" rx="1"/><circle cx="8" cy="9" r="1.5"/><path d="m4 18 5-5 4 3 3-5 4 7"/>','◇':'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 10v10M3 7l9 5 9-5"/>','▣':'<rect x="2" y="5" width="20" height="15" rx="2"/><path d="M2 10h20M6 16h4"/>','bell':'<path d="M5 16h14l-2-4V9a5 5 0 0 0-10 0v3zm5 4h4M12 2v2"/>','ⓘ':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>','chat':'<path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 8 0 0 1 18 0Z"/>','⚙':'<path d="m10 2 4 0 1 3 3 1 3 3-2 3 1 4-3 2-3-1-2 4-4-1-1-3-4-1-1-4 3-2 0-4 4-1Z"/><circle cx="12" cy="12" r="3"/>'};
 const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||'')+'</svg>';
 const opener=document.createElement('button');opener.id='myPageOpen';opener.innerHTML=icon('person')+'<span>마이페이지</span>';document.body.append(opener);
 const panel=document.createElement('dialog');panel.className='my-page';panel.setAttribute('aria-label','마이페이지');panel.innerHTML='<header><h2>마이페이지</h2><button class="mp-close" aria-label="닫기">×</button></header><div class="mp-body"></div>';document.body.append(panel);
 const body=panel.querySelector('.mp-body'),title=panel.querySelector('h2'),photoRemovals=new Map();let epoch=0,view='home',content=null,profile=null;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const close=()=>{epoch++;panel.close();};panel.querySelector('.mp-close').onclick=close;
 const syncMyPageI18n=()=>{applyKoMapToTree(opener,CORE_KO_MAP);applyKoMapToTree(panel,CORE_KO_MAP);};
 window.addEventListener('petstarway-lang-change',syncMyPageI18n);syncMyPageI18n();panel.addEventListener('cancel',()=>epoch++);panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}});
 for(const type of ['pointerdown','pointermove','pointerup','wheel','touchstart'])panel.addEventListener(type,e=>e.stopPropagation(),{passive:true});
 const action=(parent,text,fn,cls='mp-action')=>{const b=node('button',text,cls);b.type='button';b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn();}catch(e){const old=body.querySelector('.mp-inline-error');old?.remove();const error=node('p',e.message+' 입력은 유지됩니다.','mp-inline-error mp-error');error.setAttribute('role','alert');body.append(error);}finally{b.disabled=false;}};parent.append(b);return b;};
 function message(text,error=false,retry){body.replaceChildren();if(view!=='home')action(body,'‹ 마이페이지',()=>open('home'),'mp-link');body.append(node('p',text,error?'mp-empty mp-error':'mp-empty'));if(retry)action(body,'다시 시도',retry);}
 function heading(name){title.textContent=name;if(name!=='마이페이지')action(body,'‹ 마이페이지',()=>open('home'),'mp-link');}
 async function requireAccount(){if(!client.sub){message('로그인하면 내 아이와 기록을 확인할 수 있어요.');action(body,'로그인',()=>{close();login();});return false;}await client.session();return !!client.sub&&client.verified;}
 async function api(path,method='GET',data){const who=client.sub,gen=client.generation,result=await(await client.api(path,{method,timeoutMs:15000,...data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}})).json();if(who!==client.sub||gen!==client.generation)throw Error('계정이 변경됐어요. 다시 확인해주세요.');return result;}
 async function getContent(){if(!content){const r=await fetch('site-content.json',{cache:'no-store'});if(!r.ok)throw Error('안내를 불러오지 못했어요.');content=await r.json();}return content;}
 function row(parent,symbol,text,fn){const b=action(parent,'',fn,'mp-row'),i=node('span',undefined,'mp-icon');if(symbol)i.innerHTML=icon(symbol);b.append(i,node('span',text));}
 async function children(target,mode='visit'){
  const mark=epoch,who=client.sub,rows=await client.mine();if(mark!==epoch||who!==client.sub)return;if(!rows.length){target.append(node('p','아직 등록한 아이가 없어요','mp-empty'));action(target,'자리 등록',()=>{close();register();});return;}
  if(mode==='visit'&&rows.length===1){close();visit(rows[0].id);return;}
  for(const item of rows){if(mark!==epoch||who!==client.sub)return;const box=node('div',undefined,'mp-item');box.append(node('strong',item.name),node('small',item.id));target.append(box);
   if(mode==='manage'){
    const fresh=await client.photo(item.id);if(mark!==epoch||who!==client.sub)return;if(fresh?.photo){const img=node('img',undefined,'mp-photo');img.src=fresh.photo;img.alt=item.name+' 사진';box.append(img);}
    action(box,'사진 추가·교체',()=>{close();editPhoto(item.id);});action(box,'편지 읽기·쓰기·관리',async()=>{close();await readLetters(item.id);});
    if(item.photoKey&&item.id!=='T2-G01-W01-R1-C01')action(box,'사진 표시 제거',async()=>{if(!confirm(item.name+' · '+item.id+'의 사진 표시를 제거할까요? 자리와 편지는 유지됩니다.'))return;const intent=photoRemovals.get(item.memorialId)||requestId();photoRemovals.set(item.memorialId,intent);const result=await api('/api/account/photos/'+item.memorialId,'DELETE',{requestId:intent,expectedVersion:item.updatedAt});if(result.removed!==true)throw Error('제거 결과를 확인하지 못했어요.');photoRemovals.delete(item.memorialId);await client.refresh();await open('manage');});
   }else action(box,'내 자리로 이동',()=>{close();visit(item.id);});
  }
 }
 async function open(next='home'){
  view=next;const mark=++epoch;pause();if(!panel.open)panel.showModal();body.replaceChildren();heading(({home:'마이페이지',children:'내 아이와 자리',manage:'사진·편지 관리',toys:'내 장난감',payments:'이용권·결제 내역',settings:'계정 설정',admin:'운영자 대시보드',notices:'공지사항',guide:'이용 안내',contact:'문의하기',terms:'이용약관',privacy:'개인정보처리방침'})[next]||'마이페이지');
  const wait=node('p','불러오는 중…','mp-empty');body.append(wait);
  try{
   const protectedView=['children','manage','toys','payments','settings','admin'].includes(next);if(protectedView&&!await requireAccount())return;if(mark!==epoch)return;
   wait.remove();
   if(next==='home'){
    if(client.sub&&connection.mode!=='disconnected'){await client.session();try{profile=await api('/api/account/profile');}catch(e){if(e.status!==404)throw e;profile=null;}}if(mark!==epoch)return;
    const verified=client.sub&&client.verified,session=verified?readSession(sessionStorage):null,identity=node('div',undefined,'mp-identity'),name=profile?.displayName||session?.profile?.name||session?.profile?.email||(verified?'로그인한 보호자':'로그인해주세요');
    const provider=profile?.provider||session?.profile?.provider;const emailSuffix=profile?.email?' · '+profile.email:'';const isAdmin=verified&&profile?.role==='admin';
    const label=node('div');const titleLine=node('div',undefined,'mp-name-row');titleLine.append(node('strong',name));if(isAdmin)titleLine.append(node('span','운영자','mp-admin-badge'));label.append(titleLine,node('small',verified?(development?'개발 검수 계정 · 실제 계정 아님':provider?provider+'로 로그인'+emailSuffix:'인증된 계정 · 공급자 정보 미확인'):'소중한 기억을 함께 간직해요'));    const avatar=node('span',undefined,'mp-avatar');avatar.innerHTML=icon('person');identity.append(avatar,label);body.append(identity);
    if(!verified){
     const LOCAL_ACC_KEY='petstarway_local_accounts_v1',LOCAL_SESSION_KEY='petstarway_local_auth_user_v1';
     let localUser=null;try{localUser=JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY)||'null');}catch{}
     if(localUser?.id){
      const isLocalAdmin=String(localUser.id).trim().toLowerCase()==='yunt59894@gmail.com';
      label.querySelector('strong').textContent=localUser.name||localUser.id;
      if(isLocalAdmin&&!titleLine.querySelector('.mp-admin-badge'))titleLine.append(node('span','운영자','mp-admin-badge'));
      label.querySelector('small').textContent=(localUser.provider?`${localUser.provider} 원클릭 연동 · `:'이메일 회원 로그인 · ')+localUser.id+(isLocalAdmin?' · 운영자 계정':'');
      const outBtn=node('button','로그아웃','mp-link');outBtn.type='button';outBtn.style.marginLeft='auto';
      outBtn.onclick=()=>{try{localStorage.removeItem(LOCAL_SESSION_KEY);localStorage.removeItem('petstarway.v012.demoSocialAuth');}catch{}client.identity(null);open('home');};
      identity.append(outBtn);
     }else{
      const idActions=node('div',undefined,'mp-id-actions');
      const openLoginBtn=node('button','로그인','mp-id-btn is-primary');openLoginBtn.id='mpQuickLoginBtn';openLoginBtn.type='button';
      const openSignupBtn=node('button','회원가입','mp-id-btn is-secondary');openSignupBtn.id='mpQuickSignupBtn';openSignupBtn.type='button';
      idActions.append(openLoginBtn,openSignupBtn);
      label.append(idActions);
      const authBox=node('form',undefined,'mp-auth-box');authBox.noValidate=true;authBox.hidden=true;
      const idInput=node('input',undefined,'mp-auth-input');idInput.id='mpAuthId';idInput.type='text';idInput.placeholder='이메일 또는 아이디';idInput.autocomplete='username';
      const pwInput=node('input',undefined,'mp-auth-input');pwInput.id='mpAuthPw';pwInput.type='password';pwInput.placeholder='비밀번호';pwInput.autocomplete='current-password';
      const btnRow=node('div',undefined,'mp-auth-actions');
      const loginBtn=node('button','이메일 로그인','mp-auth-btn is-primary');loginBtn.id='mpAuthLoginBtn';loginBtn.type='submit';
      const signupBtn=node('button','가입 완료','mp-auth-btn is-secondary');signupBtn.id='mpAuthSignupBtn';signupBtn.type='button';
      const statusEl=node('small','','mp-auth-msg');statusEl.id='mpAuthStatus';
      btnRow.append(loginBtn,signupBtn);authBox.append(idInput,pwInput,btnRow,statusEl);body.append(authBox);
      openLoginBtn.onclick=()=>{close();login();};
      openSignupBtn.onclick=()=>{authBox.hidden=!authBox.hidden;if(!authBox.hidden)idInput.focus();};
      const readAccounts=()=>{try{return JSON.parse(localStorage.getItem(LOCAL_ACC_KEY)||'{}');}catch{return{};}};
      const saveAccounts=m=>{try{localStorage.setItem(LOCAL_ACC_KEY,JSON.stringify(m));}catch{}};
      const finishLocalAuth=(id,name)=>{try{localStorage.setItem(LOCAL_SESSION_KEY,JSON.stringify({id,name}));}catch{}open('home');};
      authBox.onsubmit=async e=>{
       e.preventDefault();const id=idInput.value.trim(),pw=pwInput.value;
       if(!id&&!pw){close();login();return;}
       if(!id||!pw){statusEl.textContent='아이디와 비밀번호를 모두 입력해주세요.';statusEl.classList.add('is-err');return;}
       const accs=readAccounts();
       if(accs[id]&&accs[id].pw!==pw){statusEl.textContent='비밀번호가 일치하지 않습니다.';statusEl.classList.add('is-err');return;}
       if(!accs[id]){statusEl.textContent='등록된 계정이 없습니다. 먼저 회원가입을 눌러주세요.';statusEl.classList.add('is-err');return;}
       finishLocalAuth(id,accs[id].name||id.split('@')[0]);
      };
      signupBtn.onclick=()=>{
       const id=idInput.value.trim(),pw=pwInput.value;
       if(!id){statusEl.textContent='가입할 이메일 또는 아이디를 입력해주세요.';statusEl.classList.add('is-err');idInput.focus();return;}
       if(pw.length<4){statusEl.textContent='비밀번호는 4자 이상 입력해주세요.';statusEl.classList.add('is-err');pwInput.focus();return;}
       const accs=readAccounts();
       if(accs[id]){statusEl.textContent='이미 가입된 아이디예요. 로그인을 눌러주세요.';statusEl.classList.add('is-err');return;}
       const displayName=id.includes('@')?id.split('@')[0]:id;
       accs[id]={pw,name:displayName,createdAt:Date.now()};saveAccounts(accs);
       finishLocalAuth(id,displayName);
      };
     }
    }
    if(isAdmin){const adminGroup=node('div',undefined,'mp-group');adminGroup.append(node('p','운영자 전용','mp-label'));row(adminGroup,'⚙','운영자 대시보드 (회원·DB 관리)',()=>open('admin'));body.append(adminGroup);}
    const kids=node('div',undefined,'mp-group');kids.append(node('p','내 아이','mp-label'));row(kids,'','등록한 아이와 자리',()=>open('children'));action(kids,'내 자리로 이동 →',()=>open('children'),'mp-link');body.append(kids);
    const group=node('div',undefined,'mp-group');row(group,'▧','사진·편지 관리',()=>open('manage'));row(group,'◇','내 장난감',()=>open('toys'));row(group,'▣','이용권·결제 내역',()=>open('payments'));body.append(group);
    const info=node('div',undefined,'mp-group');row(info,'⚙','🎨 UI 테마 · 방향키 설정',()=>{close();window.dispatchEvent(new CustomEvent('petstarway-open-theme-picker'));});for(const [key,symbol,name]of [['notices','bell','공지사항'],['guide','ⓘ','이용 안내'],['contact','chat','문의하기'],['settings','⚙','계정 설정']])row(info,symbol,name,()=>open(key));body.append(info);
    if(verified)action(body,'⇥ 로그아웃',async()=>{close();await logout();},'mp-row');
    const legal=node('div',undefined,'mp-bottom');const terms=node('a','이용약관','mp-action');terms.href='https://petstarway.com/terms';terms.target='_blank';terms.rel='noopener noreferrer';legal.append(terms);const privacy=node('a','\uAC1C\uC778\uC815\uBCF4\uCC98\uB9AC\uBC29\uCE68','mp-action');privacy.href='/privacy';privacy.target='_blank';privacy.rel='noopener noreferrer';legal.append(privacy);const refund=node('a','환불정책','mp-action');refund.href='https://petstarway.com/refund';refund.target='_blank';refund.rel='noopener noreferrer';legal.append(refund);body.append(legal);appendBusinessInfo(body);
   }else if(next==='children'||next==='manage'){await children(body,next==='manage'?'manage':'visit');}
   else if(next==='toys'){
    let data;try{data=await api('/api/shop/mine');}catch(e){if([404,405,503].includes(e.status)){message('장난감 보관함 연결을 준비하고 있어요. 기존 제작물은 해당 검수 환경에 보존돼 있어요.');return;}throw e;}
    if(mark!==epoch)return;if(!data.toys?.length)body.append(node('p','아직 보관한 장난감이 없어요','mp-empty'));
    for(const toy of data.toys||[]){const box=node('div',undefined,'mp-item');box.append(node('strong',toy.name),node('small',toy.placement?.status==='PLACED'?'배치됨 · '+toy.placement.seatId:'보관 중'));body.append(box);}
    action(body,'보관·배치·제작 내역 관리',()=>{close();toys();});
   }else if(next==='payments'){
    body.append(node('p','추모 자리는 2,900원에 1개월 단건 이용권이며 자동결제 없이 직접 재결제합니다.'));
    const seats=await client.mine();let seatCap=null;try{seatCap=await api('/api/seat-payments/capabilities');}catch{}if(mark!==epoch)return;
    for(const item of seats){if(item.serviceTerms?.version!=='single-seat-month-toy-364-v1')continue;const box=node('div',undefined,'mp-item');box.append(node('strong',item.name),node('p','이용 종료: '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(new Date(item.accessEndsAt))+' (한국시간)'));const renew=action(box,'1개월 직접 재결제 · 2,900원',()=>startSeatRenewal(client,item));renew.disabled=seatCap?.enabled!==true;body.append(box);}
    renderToyProductCopy(body);
    try{const cap=await api('/api/shop/payments/capabilities');if(mark!==epoch)return;body.append(node('p',toyCheckoutStatus(cap)));}catch{if(mark!==epoch)return;body.append(node('p','장난감 결제 연결 상태를 확인하지 못했어요. 잠시 후 다시 확인해주세요.','mp-error'));}
    body.append(node('p','결제 내역 목록 조회는 연결 준비 중입니다. 기존 주문 기록이 삭제된 것은 아닙니다.','mp-empty'));
    const policy=node('a','환불·해지 및 제작 정책');policy.href='https://petstarway.com/refund';policy.target='_blank';policy.rel='noopener noreferrer';body.append(policy);
    try{const period=await readLaunchAccess(client);if(mark===epoch)body.append(node('p',launchPeriodText(period)));}catch{if(mark===epoch)body.append(node('p','출시 일정 확인 중'));}
   }
   else if(next==='settings'){
    let p;try{p=await api('/api/account/profile');}catch(e){if(mark!==epoch)return;if(e.status===404){message('계정 설정 연결을 준비하고 있어요.');return;}throw e;}if(mark!==epoch)return;
    body.append(node('p','서비스에서 사용하는 표시 이름'),node('small','이메일과 소셜 계정 정보는 로그인 공급자에서 관리합니다.'));
    const input=node('input');input.value=p.displayName||'';input.maxLength=40;input.setAttribute('aria-label','표시 이름');body.append(input);const status=node('p');body.append(status);
    action(body,'이름 저장',async()=>{try{const saved=await api('/api/account/profile','PATCH',{displayName:input.value});if(saved.sub!==client.sub)throw Error('계정을 다시 확인해주세요.');profile=saved;status.textContent='저장했어요.';}catch(e){status.textContent=e.message+' 입력은 유지했어요.';throw e;}});
    body.append(node('p','서비스 로그아웃은 PetStarway 세션을 정리합니다. 카카오·Google·Apple 자체 계정의 로그인 상태는 유지될 수 있어요.'));
    action(body,'다른 계정으로 로그인',async()=>{sessionStorage.setItem('petstarway.accountSwitch','1');close();await logout({switchAccount:true});});body.append(node('small','다음 로그인에서 Google·카카오 계정 선택을 요청합니다. Apple 계정 전환은 Apple 인증 화면에서 확인해주세요.'));
   }else if(next==='admin'){
    const overview=await api('/auth/admin/overview');if(mark!==epoch)return;
    const stats=node('div',undefined,'mp-admin-stats');
    for(const [k,v] of [['총 회원',overview.totalUsers+'명'],['운영자',overview.adminCount+'명'],['활성 세션',overview.activeSessions+'건'],['등록 자리',overview.memorialCount+'석']]){const box=node('div',undefined,'mp-admin-stat');box.append(node('small',k),node('strong',v));stats.append(box);}
    body.append(stats,node('p','가입 회원 및 권한 관리','mp-label'));
    for(const u of overview.users||[]){
     const card=node('div',undefined,'mp-admin-card');
     const head=node('div',undefined,'mp-name-row');head.append(node('strong',u.displayName),node('span',u.role==='admin'?'운영자':'일반',u.role==='admin'?'mp-admin-badge':'mp-user-badge'));
     card.append(head,node('small',(u.providerLabel||u.primaryProvider)+' · '+(u.email||'이메일 없음')));
     if(u.id!==overview.me){
      const act=node('div',undefined,'mp-admin-actions');
      action(act,u.role==='admin'?'운영자 해제':'운영자 지정',async()=>{await api('/auth/admin/users/'+u.id+'/role','PATCH',{role:u.role==='admin'?'user':'admin'});await open('admin');},'mp-mini-btn');
      action(act,'계정 삭제',async()=>{if(!confirm(u.displayName+' ('+u.email+') 계정을 DB에서 삭제할까요?'))return;await api('/auth/admin/users/'+u.id,'DELETE');await open('admin');},'mp-mini-btn mp-danger-btn');
      card.append(act);
     }else{card.append(node('small','현재 로그인한 내 운영자 계정'));}
     body.append(card);
    }
   }else if(next==='contact'){renderSupportContact(body);}else{
    const c=await getContent();if(mark!==epoch)return;
    if(next==='notices'){if(!c.notices.length)body.append(node('p','등록된 공지사항이 없어요','mp-empty'));for(const notice of c.notices)body.append(node('h3',notice.title),node('p',notice.body));}
    else if(next==='guide'){for(const text of c.guide)body.append(node('p',text));action(body,'정원·시설 둘러보기',()=>{close();document.getElementById('menuDialog').showModal();});}

    else body.append(node('p',c[next]||'검증 환경 · 확정 문서가 아직 등록되지 않았어요. 정식 공개 전에 안내할 예정입니다.','mp-empty'));
   }
  }catch(e){if(mark===epoch)message(e.message,true,()=>open(next));}
 }
 opener.onclick=()=>open();document.getElementById('accountOpen').onclick=()=>open();document.getElementById('myChild').onclick=()=>open('children');document.getElementById('moreOpen').textContent='이용 안내';document.getElementById('moreOpen').onclick=()=>open('guide');
 if(!client.sub&&sessionStorage.getItem('petstarway.accountSwitch')==='1')setTimeout(()=>login(),0);
 for(const name of ['petstarway-account-clear','petstarway-account-ready'])window.addEventListener(name,()=>{epoch++;if(name==='petstarway-account-clear'){photoRemovals.clear();profile=null;}if(panel.open)open('home');});
 const meter=document.createElement('small');meter.id='siteVisitStatus';meter.textContent='집계 확인 중';document.querySelector('body>header').append(meter);
 let browserId;try{browserId=localStorage.getItem('petstarway.visitBrowser');if(!browserId){browserId=requestId();localStorage.setItem('petstarway.visitBrowser',browserId);}}catch{}
 let pending=false;async function heartbeat(){if(connection.features?.siteStats===false){meter.textContent='?? ?? ? ?? ?? ???';return;}if(pending||document.hidden||!browserId)return;pending=true;try{const base=connection.mode==='disconnected'?'':client.base;const r=await fetch(base+'/api/site/stats',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({browserId}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();const s=await r.json();if(!Number.isInteger(s.active)||!Number.isInteger(s.visits))throw Error();meter.textContent='현재 '+s.active+'명 · 방문 횟수 '+s.visits.toLocaleString()+'회';meter.title='최근90초 활동 · 동일 브라우저 여러 탭 통합 · 30분 비활동 후 새 방문';}catch{meter.textContent='집계 확인 중';}finally{pending=false;}}
 heartbeat();const timer=setInterval(heartbeat,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)heartbeat();});window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
 return{open,close};
}
