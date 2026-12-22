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
    // 2026-12-13 PG 심사 대비: 서버 정책이 없을 때 무료 등록을 열지 않고 '결제 준비 중'으로 닫음 (무료 기간은 서버 설정으로만 시작)
    :{status:'CHECKOUT_DISABLED',canRegister:false,seatCheckout:false,automaticBilling:false,environment:'fallback'};
  }
  throw e;
 }
 if(policy.automaticBilling!==false||!['UNSCHEDULED','SCHEDULED','OPEN','ENDED','PAID_SINGLE','CHECKOUT_DISABLED'].includes(policy.status))throw Error('자리 이용권 연결 상태를 확인해주세요.');
 return policy;
}
export function launchPeriodText(policy){if(policy?.seatCheckout)return policy.canRegister?'1\uac1c\uc6d4 USD 2.90 \ub2e8\uac74 \uc774\uc6a9\uad8c \u00b7 \uc790\ub3d9\uacb0\uc81c \uc5c6\uc74c':'\uc790\ub9ac \uacb0\uc81c \uc5f0\uacb0 \ud655\uc778 \uc911';if(policy?.limitedReview)return registrationMessages.review;if(policy?.environment==='local')return'미리보기 체험판 · 실제 결제 없음 · 정식 이용권은 1개월 USD 2.90 단건 · 자동결제 없음';if(policy?.status==='CHECKOUT_DISABLED'||(policy?.environment==='fallback'&&!policy?.canRegister))return'자리 이용권 1개월 USD 2.90 · 자동결제 없음 · 결제 연결 준비 중';if(!policy?.startsAt)return'자리 이용권 1개월 USD 2.90 · 자동결제 없음 · 연결 상태 확인 중';const format=s=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(new Date(s));return(policy.environment==='test'?'[검수용 기간] ':'')+'공통 무료 이용: '+format(policy.startsAt)+' ~ '+format(policy.endsAt)+' (한국시간) · 자동결제 없음';}
