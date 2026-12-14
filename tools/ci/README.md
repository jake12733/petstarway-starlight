# 자동 검사 도구 (tools/ci)

GitHub Actions "사이트 검사"가 실행하는 스크립트입니다. 규칙은 저장소 맨 위 AGENTS.md를 보세요.

- `check-site.mjs`: JS 문법, 없는 파일 참조, 내용이 바뀌었는데 `?v=` 태그가 그대로인 파일, 프런트 비밀키, 디버그 훅(경고)
  - `node --experimental-vm-modules tools/ci/check-site.mjs --base origin/main`
- `smoke.mjs`: 실제 크롬으로 첫 화면·테마3~8·결제·정책 페이지를 PC와 폰 크기로 열어 JS 오류와 404를 모음, 화면 캡처 저장
  - `npm i --no-save playwright@1 && npx playwright install chromium && node tools/ci/smoke.mjs`

결과는 Actions 실행 화면의 요약과 `check-site`, `smoke` 아티팩트(ci-report/)에 남습니다.
