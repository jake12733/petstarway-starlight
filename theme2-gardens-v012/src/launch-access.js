import {registrationMessages} from './registration-messages.js';
export async function readLaunchAccess(client){
 let policy;
 try{
  const response=await client.api('/api/launch-access');
  policy=await response.json();
 }catch(e){
  if(e?.status===404){
   let seatCheckout=false;
   try{
    const cap=await(await client.api('/api/seat-payments/capabilities')).json();
    seatCheckout=cap?.enabled===true;
   }catch{}
   return seatCheckout
    ?{status:'PAID_SINGLE',canRegister:true,seatCheckout:true,automaticBilling:false,environment:'fallback'}
    :{status:'OPEN',canRegister:true,seatCheckout:false,automaticBilling:false,startsAt:'2026-01-01T00:00:00+09:00',endsAt:'2027-12-31T23:59:59+09:00',environment:'fallback'};
  }
  throw e;
 }
 if(policy.automaticBilling!==false||!['UNSCHEDULED','SCHEDULED','OPEN','ENDED','PAID_SINGLE','CHECKOUT_DISABLED'].includes(policy.status))throw Error('자리 이용권 연결 상태를 확인해주세요.');
 return policy;
}
export function launchPeriodText(policy){if(policy?.seatCheckout)return policy.canRegister?'1\uac1c\uc6d4 2,900\uc6d0 \ub2e8\uac74 \uc774\uc6a9\uad8c \u00b7 \uc790\ub3d9\uacb0\uc81c \uc5c6\uc74c':'\uc790\ub9ac \uacb0\uc81c \uc5f0\uacb0 \ud655\uc778 \uc911';if(policy?.limitedReview)return registrationMessages.review;if(policy?.environment==='fallback'&&policy?.canRegister)return'무료 자리 등록 가능 · 자동결제 없음 · 사진과 입력이 바로 저장됩니다.';if(!policy?.startsAt)return'자리 이용권 1개월 2,900원 · 자동결제 없음 · 연결 상태 확인 중';const format=s=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(new Date(s));return(policy.environment==='test'?'[검수용 기간] ':'')+'공통 무료 이용: '+format(policy.startsAt)+' ~ '+format(policy.endsAt)+' (한국시간) · 자동결제 없음';}
