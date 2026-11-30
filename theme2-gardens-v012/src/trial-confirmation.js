export function trialDates(start){const end=new Date(new Date(start).getTime()+7*86400000);return{start:new Date(start).toISOString(),end:end.toISOString()};}
const format=v=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(new Date(v));
export function makeTrialConfirmation({client}){
 const dialog=document.createElement('dialog');dialog.id='trialConfirmation';dialog.className='trial-confirmation';dialog.setAttribute('aria-labelledby','trialTitle');
 dialog.innerHTML='<button type="button" data-close class="close" aria-label="체험 확인 닫기">×</button><h2 id="trialTitle">7일 무료체험 시작 전 확인</h2><p class="trial-zero">오늘 청구금액 <strong>0원</strong></p><dl><dt>예상 무료체험 기간</dt><dd data-period>등록 완료 시점부터 7일</dd><dt>예상 첫 결제일</dt><dd data-first>등록 완료 시각으로부터 7일 후</dd><dt>체험 종료 후</dt><dd>월 2,900원 자동결제 · 부가세 포함</dd></dl><p>최종 자리 등록 성공 시점부터 7일을 계산합니다. 아래 날짜는 확인 시점 기준 예상이며, 최종 기간은 등록 완료 시 안내합니다.</p><p>무료체험 종료 전에 해지하면 자리 이용료를 청구하지 않습니다.</p><p>해지 접수: <a href="mailto:contact@risewithmore.com?subject=펫스타웨이%20자리%20해지%20신청">contact@risewithmore.com</a><br>계정 정보와 자리 번호를 적어 무료체험 종료 전에 신청해주세요.</p><p><a href="https://petstarway.com/refund" target="_blank" rel="noopener noreferrer">환불·해지 및 제작 정책</a></p><label class="trial-consent"><input type="checkbox" data-consent>7일 무료체험 후 월 2,900원 자동결제에 동의합니다.</label><p data-status role="status">간편결제 정기결제 등록을 준비 중입니다. 현재 무료체험이나 청구는 시작되지 않습니다.</p><button type="button" data-continue disabled>간편결제 정기결제 등록으로 계속</button><button type="button" data-retry>연결 다시 확인</button><button type="button" data-back>입력 화면으로 돌아가기</button>';
 document.body.append(dialog);const el=q=>dialog.querySelector(q);let pending=null,quoteRequest=null,busy=false,epoch=0;
 function close(){epoch++;dialog.close();pending?.(false);pending=null;}
 el('[data-close]').onclick=close;el('[data-back]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 for(const type of ['pointerdown','pointermove','pointerup','wheel','touchstart'])dialog.addEventListener(type,e=>e.stopPropagation(),{passive:true});
 // No wallet SDK method is guessed here. Remains disabled until an approved
 // server adapter and documented agreement redirect contract are implemented.
 el('[data-consent]').onchange=()=>{el('[data-continue]').disabled=true;};
 async function inspect(){if(busy||!quoteRequest)return;busy=true;const mark=++epoch;el('[data-retry]').disabled=true;el('[data-status]').textContent='무료체험 조건과 연결 상태를 확인합니다…';try{
   const response=await client.api('/api/subscriptions/quotes',{method:'POST',timeoutMs:10000,headers:{'Content-Type':'application/json'},body:JSON.stringify(quoteRequest)}),quote=await response.json();if(mark!==epoch)return;
   if(quote.amount!==2900||quote.currency!=='KRW'||quote.trialDays!==7||quote.canStart!==false)throw Error('구독 조건 확인이 필요합니다. 체험은 시작되지 않았습니다.');
   el('[data-period]').textContent=format(quote.expectedStart)+' ~ '+format(quote.expectedFirstChargeAt);el('[data-first]').textContent=format(quote.expectedFirstChargeAt);
   el('[data-status]').textContent='토스페이·네이버페이 정기결제 등록을 준비 중입니다. 사진과 입력은 유지되며 무료체험·청구는 시작되지 않습니다.';
  }catch(e){if(mark===epoch)el('[data-status]').textContent='정기결제 연결 확인이 필요합니다. 사진과 입력은 유지되며 무료체험·청구는 시작되지 않습니다.';}
  finally{busy=false;el('[data-retry]').disabled=false;if(mark!==epoch&&dialog.open&&quoteRequest)void Promise.resolve().then(inspect);}}
 el('[data-retry]').onclick=inspect;
 window.addEventListener('petstarway-account-clear',()=>{if(dialog.open)close();quoteRequest=null;});
 return{async open({seatId,requestId}){if(dialog.open)return false;quoteRequest={seatId,requestId};const dates=trialDates(Date.now());el('[data-period]').textContent=format(dates.start)+' ~ '+format(dates.end)+' (예상)';el('[data-first]').textContent=format(dates.end)+' (예상)';el('[data-consent]').checked=false;el('[data-continue]').disabled=true;dialog.showModal();void inspect();return new Promise(resolve=>{pending=resolve;});},close};
}
