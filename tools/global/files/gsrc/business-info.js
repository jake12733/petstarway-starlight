// 글로벌 심사판 전용 사업자 정보 (국내판 src/business-info.js 를 대신함, 내보내는 이름은 같음).
// 값은 국내판 business-info.js 와 영문 정책(terms/en, privacy/en)에 있는 것만 씁니다. 화면에는 영어로 보입니다.
export const businessInfo=Object.freeze({
 name:'라이즈위드모어 주식회사',representative:'김민찬',registration:'833-87-03859',
 mailOrderNo:'2026-서울영등포-2818',
 address:'서울특별시 영등포구 선유동2로 74, 11층 L29호(당산동5가, 디모어타워)',
 phone:'010-5840-1229',email:'kimmc@risewithmore.com',
 hosting:'Amazon Web Services, Inc.'
});
export const businessInfoEn=Object.freeze({
 name:'Rise With More Co., Ltd. (라이즈위드모어 주식회사)',service:'PetStarway',representative:'Minchan Kim',registration:'833-87-03859',
 mailOrderNo:'2026-서울영등포-2818 (Seoul Yeongdeungpo-gu)',
 address:'Unit L29, 11th Floor, 74 Seonyudong 2-ro, Yeongdeungpo-gu, Seoul (Dangsan-dong 5-ga, Dmore Tower), Republic of Korea',
 phone:'+82 10-5840-1229',email:'kimmc@risewithmore.com',hosting:'Amazon Web Services, Inc.'
});
export function appendBusinessInfo(parent){
 const b=businessInfoEn,section=document.createElement('section');section.className='mp-business';section.setAttribute('aria-label','Business information');
 const h=document.createElement('h3');h.textContent='Business information';section.append(h);
 const rows=[['Company',b.name],['Service',b.service],['CEO',b.representative],['Business registration number',b.registration],['Mail-order business report number',b.mailOrderNo],['Business address',b.address],['Phone',b.phone],['Email',b.email],['Hosting provider',b.hosting]];
 const dl=document.createElement('dl');
 for(const[label,value]of rows){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;
  if(label==='Email'){const a=document.createElement('a');a.href='mailto:'+value;a.textContent=value;dd.append(a);}
  else if(label==='Mail-order business report number'){const a=document.createElement('a');a.href='https://www.ftc.go.kr/bizCommPop.do?wrkr_no='+b.registration.replace(/\D/g,'');a.target='_blank';a.rel='noopener noreferrer';a.textContent='Verify (Korea Fair Trade Commission)';dd.append(value,' ',a);}
  else dd.textContent=value;
  dl.append(dt,dd);}
 section.append(dl);parent.append(section);
}
