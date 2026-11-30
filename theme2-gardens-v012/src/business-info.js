// User-approved public details, from the supplied refund policy (2026-11-12).
export const businessInfo=Object.freeze({
 name:'라이즈위드모어',representative:'김민찬',registration:'722-06-03434',
 address:'서울특별시 영등포구 선유동2로 74, 11층 L29호(당산동5가, 디모어타워)',
 phone:'010-5840-1229',email:'contact@risewithmore.com'
});
export function appendBusinessInfo(parent){
 const section=document.createElement('section');section.className='mp-business';section.setAttribute('aria-label','사업자 정보');
 const h=document.createElement('h3');h.textContent='사업자 정보';section.append(h);
 const dl=document.createElement('dl');for(const [label,value]of [['상호명',businessInfo.name],['대표자명',businessInfo.representative],['사업자등록번호',businessInfo.registration],['사업장주소',businessInfo.address],['대표전화번호',businessInfo.phone]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}section.append(dl);parent.append(section);
}
