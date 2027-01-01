# AI 작업 규칙 (PetStarway · petstarway-starlight)

이 저장소에서 버그를 찾거나 고치는 모든 AI(Claude, Codex, Gemini, OPCT 직원 등)가 지키는 규칙입니다.
이 파일은 **목차**입니다. 아래 "절대 규칙"은 항상 지키고, 자세한 것은 작업에 맞는 문서를 열어 읽습니다.

## 절대 규칙 (항상)
1. 대표 승인 없이 본섭(petstarway.com)에 반영하지 않는다. main 직접 커밋도 하지 않고 브랜치에서 작업한다.
2. 작게 고친다. 버그 하나에 필요한 줄만. 관련 없는 정리·포맷·이름 바꾸기 금지.
3. 내용이 바뀐 파일을 부르는 모든 곳의 `?v=` 캐시 태그를 같은 새 값으로 올린다.
4. 비밀값(Toss 시크릿, Tripo, AWS, OpenAI 키)을 프런트 파일에 넣지 않는다.
5. 결제·로그인 파일을 건드리면 보고서 맨 위에 "결제/로그인 파일 변경". 실제 결제 시험은 하지 않는다.
6. 대표 결정 깃발(`SENSITIVE_THEMES_APPROVED`, `T6_ON`, `account-config.json`의 `mode`)은 바꾸지 않는다.
7. 실제로 돌린 확인만 [통과]/[실패]로 쓴다. 못 돌렸으면 [미실행] + 이유. 완료 기준을 다 통과했을 때만 "완료".

## 이럴 때 이 문서 (목차)
| 할 일 | 먼저 읽을 문서 |
|---|---|
| 파일이 어디 있는지, 결제·로그인 파일 목록, API 응답 모양 | [docs/ai/structure.md](docs/ai/structure.md) |
| 코드 고치기 (캐시 태그, 압축본, 번역, 가림 투명화, 성능 예산) | [docs/ai/fixing.md](docs/ai/fixing.md) |
| 고치기 전·후 점검 (중복 정의, 하드코딩, 실패 처리 등 AI 흔한 실수) | [docs/ai/common-mistakes.md](docs/ai/common-mistakes.md) |
| 고친 뒤 확인 (check-site, smoke, CI, 결과 표기) | [docs/ai/checks.md](docs/ai/checks.md) |
| 본섭 반영 전 핵심 시험 (실패 기준 16개), 결제·로그인 숨은 상태 표 | [docs/받아들임기준.md](docs/받아들임기준.md), [docs/숨은상태-점검.md](docs/숨은상태-점검.md) |
| 버그·수정 보고서 쓰기 | [docs/ai/report.md](docs/ai/report.md) |

코드를 고치는 작업이면 `fixing.md`, `common-mistakes.md`, `checks.md` 세 개는 꼭 읽습니다.

## 작업 순서
계획(바꿀 것, 바꾸지 않을 것, 완료 기준) → 브랜치에서 수정 → 확인(checks.md) → 보고(report.md) → 다른 AI 검수 → 대표 승인 → 본섭 반영

## 이 규칙 문서 관리
- 규칙은 한 곳에만 적는다. 같은 규칙을 여러 문서에 복사하지 않는다(목차의 절대 규칙은 요약만).
- 새 규칙은 덧붙이기보다 기존 문장과 합친다. 지킨 적 없는 규칙보다 검사 도구(tools/ci)로 잡는 쪽을 먼저 생각한다.