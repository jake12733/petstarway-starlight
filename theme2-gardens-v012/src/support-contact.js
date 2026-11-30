import{businessInfo}from'./business-info.js';
export function renderSupportContact(parent){
 const doc=parent.ownerDocument||document,description=doc.createElement('p'),link=doc.createElement('a'),manager=doc.createElement('p');
 description.textContent='고객지원 이메일로 문의해 주세요.';
 link.textContent=businessInfo.email;link.href='mailto:'+businessInfo.email;
 manager.textContent=businessInfo.representative+' 대표가 직접 문의를 확인하고 응대합니다.';
 parent.append(description,link,manager);
}
