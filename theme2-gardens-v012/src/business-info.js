// User-approved public details, from the supplied refund policy (2026-11-12).
// 2026-12-13 PG 심사 대비: 전자상거래법 제10조 표시 항목(이메일·통신판매업 신고번호·호스팅 제공자) 추가.
// 법인 설립·통신판매업 신고가 끝나면 이 파일의 값만 바꾸면 사이트 전체(정원 하단·마이페이지·고객지원)에 반영됩니다.
// 2026-12-16 법인 사업자등록번호 833-87-03859로 교체 (이전 개인사업자 722-06-03434). 통신판매업 신고번호는 아직 없음.
// 2026-12-22 통신판매업 신고번호 2026-서울영등포-2818 넣음(2026-12-21 서울특별시 영등포구 신고, 공정위 통신판매사업자 정보공개에서 확인).
// mailOrderNo 가 비어 있으면 해당 줄은 표시하지 않습니다.
export const businessInfo=Object.freeze({
 name:'라이즈위드모어 주식회사',representative:'김민찬',registration:'833-87-03859',
 mailOrderNo:'2026-서울영등포-2818',
 address:'서울특별시 영등포구 선유동2로 74, 11층 L29호(당산동5가, 디모어타워)',
 phone:'010-5840-1229',email:'kimmc@risewithmore.com',
 hosting:'Amazon Web Services, Inc.'
});
export function appendBusinessInfo(parent){
 const section=document.createElement('section');section.className='mp-business';section.setAttribute('aria-label','사업자 정보');
 const h=document.createElement('h3');h.textContent='사업자 정보';section.append(h);
 const rows=[['상호명',businessInfo.name],['대표자명',businessInfo.representative],['사업자등록번호',businessInfo.registration],['통신판매업 신고번호',businessInfo.mailOrderNo],['사업장주소',businessInfo.address],['대표전화번호',businessInfo.phone],['이메일',businessInfo.email],['호스팅 서비스 제공자',businessInfo.hosting]].filter(([,value])=>value);
 const dl=document.createElement('dl');for(const [label,value]of rows){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;if(label==='이메일'){const a=document.createElement('a');a.href='mailto:'+value;a.textContent=value;dd.append(a);}
  // 2026-12-22 PG 심사 대비: 신고번호가 들어가면 공정위 통신판매 사업자정보 조회 링크를 함께 표시
  else if(label==='통신판매업 신고번호'){const a=document.createElement('a');a.href='https://www.ftc.go.kr/bizCommPop.do?wrkr_no='+businessInfo.registration.replace(/\D/g,'');a.target='_blank';a.rel='noopener noreferrer';a.textContent='사업자정보 확인';dd.append(value,' ',a);}
  else dd.textContent=value;dl.append(dt,dd);}section.append(dl);parent.append(section);
}