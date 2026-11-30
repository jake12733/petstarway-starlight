export const registrationMessages={
 validating:'입력을 확인하고 있습니다…',busy:'저장 상태 확인 중…',
 saving:'사진과 아이 정보를 서버에 저장하고 있습니다…',querying:'저장한 자리를 다시 불러오고 있습니다…',
 saved:'자리 등록이 완료되었습니다.',retryQuery:'저장 결과 다시 확인',
 checkAccess:'등록 허용 상태를 확인해주세요. 사진과 입력은 유지됩니다.',
 queryFailed:'저장 결과 재조회가 필요합니다. 같은 버튼으로 재조회할 수 있습니다.',
 retained:'사진과 입력은 유지됩니다. 아래 버튼으로 다시 시도해주세요.',
 validation:'입력 내용을 확인해주세요. ',
 review:'본인 계정 운영 자리 등록 확인 · 출시 무료기간 시작 전 · 자동결제 없음',
};
export function registrationAccessMessage(policy){return({
 REVIEW_ACCOUNT_NOT_CONFIGURED:'검증 계정 지정이 아직 완료되지 않았습니다.',
 REVIEW_ACCOUNT_REQUIRED:'지정된 카카오 검증 계정으로 로그인해주세요.',
 TEST_REGISTRATION_PERIOD_CLOSED:'후보 전용 자리 등록 기간 설정이 필요합니다.',
 LIVE_REGISTRATION_REVIEW_ACCOUNT_REQUIRED:'이번 운영 자리 등록 확인은 지정한 본인 계정에서만 진행할 수 있습니다.',
 LIVE_SINGLE_REGISTRATION_ALREADY_USED:'이미 운영 자리를 등록했습니다. 아이 보러 가기에서 확인해주세요.',
})[policy?.reason]||null;}
