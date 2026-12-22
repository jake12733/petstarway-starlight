export const generationLabels={
 angles:'같은 장난감의 실제 사진 1~3장을 올려주세요. 여러 장은 정면을 포함해 서로 다른 각도를 선택해주세요. 없는 각도 사진은 만들지 않습니다.',
 photo:'사진',angle:'각도',front:'정면',left:'왼쪽',back:'뒤쪽',right:'오른쪽',
 representative:'여러 장 중 대표 사진 한 장만 사용',representativeChoice:'사용할 대표 사진',
 generate:'사진으로 제작 요청 · 검수 전용',approval:'고객 결제 없이 진행하는 검수입니다. 제작 가능 여부와 남은 횟수는 서버에서 확인해요.',
 inventory:'내 장난감 보기',
 acceptanceUnknown:'접수 여부 확인이 필요해요. 새 제작을 요청하지 말고 운영자 확인을 기다려주세요.',
 pending:'이전 제작 요청을 제작 내역에서 먼저 확인해주세요. 자동으로 새 유료 요청을 만들지 않습니다.',
 retained:' 사진과 입력은 유지합니다.',retry:'기존 작업 조회·저장 재시도',failed:'제작 내역 조회 실패: ',
 size:'JPEG·PNG 사진을 3MB 이하로 선택해 주세요. 더 큰 사진은 크기를 줄인 뒤 다시 올릴 수 있어요.',
 empty:'아직 제작 내역이 없어요.',uploadNote:'JPEG·PNG 원본 3MB까지 · 방향 보정·저장용 PNG 2MB 이하 변환 · 원본과 변환본 기본 비공개 · HEIC 미지원',
 states:{REFUNDED:'환불 완료 · 사용 종료',UPLOADED:'사진 저장 완료 · 접수 대기',SUBMITTING:'접수 확인 중',PROCESSING:'제작 중',SAVING_RESULT:'제작 완료 · 결과 저장 중',COMPLETED:'새 모델 완성 · 보관함 저장됨',FAILED:'제작 실패',RESULT_SAVE_FAILED:'결과 저장 실패',RESULT_UNSUPPORTED:'모델 표시 검수 필요',SUBMISSION_UNKNOWN:'접수 여부 확인 필요',UPLOAD_FAILED:'Tripo 사진 전달 실패'}
};
export function generationNotice(capabilities){
 if(capabilities?.paidOnly)return capabilities.checkoutReady?'사진 검사 결과를 확인한 뒤 USD 2.90 단건 결제로 제작을 시작할 수 있어요.':'지금은 구매를 진행할 수 없어요. 사진과 입력은 보존됩니다. 잠시 후 다시 확인해 주세요.';
 const generation=capabilities?.generation;
 if(!generation?.enabled)return '현재 제작 접수를 준비하고 있어요. 사진과 입력은 저장할 수 있어요.';
 if(generation.remaining===0)return '검수 제작 요청 가능 횟수를 모두 사용했어요. 제작 내역에서 진행 상태와 결과를 확인해주세요.';
 if(!Number.isInteger(generation.remaining)||generation.remaining<0)return '제작 가능 횟수를 확인 중이에요. 잠시 후 다시 확인해주세요.';
 return `검수 계정 전용 · 사진 검사 통과 후 제작 ${generation.remaining}건을 요청할 수 있어요. 고객 결제는 실행하지 않습니다.`;
}
