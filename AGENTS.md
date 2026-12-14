# AI 작업 규칙 (PetStarway · petstarway-starlight)

이 저장소에서 버그를 찾거나 고치는 모든 AI(Claude, Codex, Gemini, OPCT 직원 등)가 지키는 규칙입니다.
사람(대표)의 승인 없이 본섭(petstarway.com)에 반영하지 않습니다.

## 구조
- 실제 사이트 코드: `theme2-gardens-v012/` (진입 `index.html`, 코드 `src/`, 3D·이미지 `assets/`, 외부 라이브러리 `vendor/`는 수정 금지)
- 테마 미리보기: `theme3-palace-preview.html` ~ `theme8-india-preview.html`
- 결제: `lh-pay.html`, `payment/return.html`, `toy-payment/return.html`, `src/theme*-desk.js`, `account-config.json`
- 로그인: `auth/callback/index.html`, `src/deployment.js`
- 미리보기 = GitHub Pages(main). 본섭 = AWS S3 + CloudFront(`E11XI3WSQH1BGZ`), 대표 승인 후 복사.

## 고칠 때 반드시
1. **작게 고친다.** 버그 하나에 필요한 줄만 바꾼다. 관련 없는 정리·포맷 변경·이름 바꾸기 금지.
2. **캐시 태그(`?v=`)를 올린다.** 내용이 바뀐 JS·CSS·이미지·3D 파일은 그 파일을 부르는 모든 곳의 `?v=` 값을 새 값으로 바꾼다. 본섭 CloudFront가 `?v=` 붙은 파일을 1년 동안 캐시하므로, 안 바꾸면 손님에게 옛 파일이 계속 간다. 원본 jpg·glb를 바꾸면 `.webp`·`.dr.glb`·`.mo.glb`도 다시 만든다.
3. **압축본 규칙.** 테마 코드에서 에셋 경로를 직접 바꾸지 않는다. `src/perf-assets.js`(DR_GLB, WEBP 목록)와 `src/gltf-loader.js`가 압축본으로 바꿔 준다. `perf-assets.js`는 본섭에만 일부러 다른 버전이 있을 수 있으니 본섭 반영 때 덮어쓰기 전에 비교한다.
4. **결제·로그인 파일은 따로 표시한다.** 위 결제·로그인 파일을 건드린 수정은 보고서 맨 위에 "결제/로그인 파일 변경"이라고 적는다. 실제 결제 시험은 하지 않는다(돈이 나감).
5. **비밀값 금지.** 프런트 파일에 Toss 시크릿, Tripo, AWS, OpenAI 키를 넣지 않는다.
6. **번역.** 화면 글자를 바꾸면 9개 언어 사전(`starlight-more-i18n.js` 등)도 같이 고친다.
7. **공개 범위 깃발을 건드리지 않는다.** `SENSITIVE_THEMES_APPROVED`, `T6_ON`, `account-config.json`의 `mode`는 대표 결정 사항이다.
8. **가림 투명화**는 계단·다리를 오를 때, 또는 입구가 가려져 지나가기 어려울 때만. 평지·건물 앞·책상과 실내에서는 금지.
9. **성능 예산(추정):** 폰 텍스처 메모리 약 300MB, PC 약 700MB, 텍스처 한 변 4096px 이하.
10. **본섭에 없는 옛 파일을 지우지 않는다.** 본섭 반영은 바뀐 파일만 복사하고, 덮어쓰는 파일은 백업한다.

## 고친 뒤 확인 (통과해야 "본섭에 적용할까요?"를 물을 수 있음)
- `node --experimental-vm-modules tools/ci/check-site.mjs --base origin/main`
  (문법, 없는 파일 참조, `?v=` 그대로인 변경, 비밀키)
- `node tools/ci/smoke.mjs` (실제 크롬으로 주요 화면 PC·폰 열기, JS 오류·404)
- GitHub Actions의 "사이트 검사"와 "CodeQL"이 초록색인지
- 화면이 바뀌는 수정이면 수정 전·후 캡처를 같이 남긴다

## 버그 보고 형식
- 어디: 파일:줄, 화면(테마·기기)
- 무엇: 손님이 겪는 증상 한 줄
- 근거: 재현 방법 또는 오류 메시지 (추측이면 "추정")
- 심각도: 긴급(결제·로그인·접속 불가) / 주의 / 정보
- 확신도: 높음 / 보통 / 낮음. "낮음"은 다른 AI가 한 번 더 확인한 뒤에만 보고한다.
