// Customer product terms; no payment or entitlement flags are changed by this copy.
export const toyProductCopy=Object.freeze({
 title:'맞춤 3D 장난감',
 price:'개당 USD 2.90 · 부가가치세 포함 · 단건 결제',
 delivery:'사진으로 제작하는 디지털 상품입니다. 실물 배송과 3D 파일 다운로드는 제공하지 않습니다.',
 production:'결제 완료 후 최대 1시간 이내 제작하며 무료 수정은 총 2회입니다.',
 deadline:'최초 제작기한을 넘기면 전액 환불을 선택할 수 있습니다. 제작 내역에서 환불을 요청할 수 있으며, 추가 대기를 환불 조건으로 요구하지 않습니다.',
 use:'장난감은 제작 완료일부터 최대 364일 이용할 수 있습니다. 장난감 자체 이용기한과 자리 이용권이 모두 유효할 때만 배치·열람할 수 있습니다. 자리 재등록이나 결제대행사 변경으로 장난감 이용기한이 초기화되지 않습니다. 자리는 USD 2.90에 1개월 단건 이용권이며 자동결제 없이 직접 재결제합니다.',
 retention:'자리 이용이 끝나면 공개 배치를 즉시 정리하고 자리를 반환합니다. 종료 다음 날 00:00(한국시간)부터 30일 동안 사진·편지·방명록·꾸밈·완성 장난감·배치값과 편지 공개 설정을 보관합니다. 기간 내 같은 계정으로 다시 등록하면 새 자리에 복원하며 기존 위치는 보장하지 않습니다.',
 expiry:'보관기간이 지나면 복원용 데이터와 완성 장난감 파일을 삭제하고 기존 장난감의 재배치 권한도 종료합니다. 이후 사용하려면 새로 제작·구매해야 합니다. 계정과 법정 보존 주문·결제 기록은 제외합니다.'
});
export function renderToyProductCopy(parent){const section=document.createElement('section');section.className='ws-photo-guidance';section.setAttribute('aria-label','구매 전 상품 안내');for(const key of ['title','price','delivery','production','deadline','use','retention','expiry']){const p=document.createElement(key==='title'?'h3':'p');p.textContent=toyProductCopy[key];section.append(p);}parent.append(section);return section;}
export function toyCheckoutStatus(cap){return cap?.enabled===true?(cap.mode==='TEST'?'테스트 결제 환경입니다. 실제 청구는 하지 않습니다.':'장난감 결제를 시작할 수 있어요.'): '현재 장난감 결제를 이용할 수 없어요.';}
