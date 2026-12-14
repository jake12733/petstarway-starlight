# 저장소 구조 (어디에 무엇이 있나)

[← AGENTS.md 목차로](../../AGENTS.md)

## 사이트 코드
- 실제 사이트: `theme2-gardens-v012/`
  - 진입 `index.html`, 코드 `src/`, 3D·이미지 `assets/`
  - 외부 라이브러리 `vendor/`는 수정 금지
- 테마 미리보기: `theme3-palace-preview.html` ~ `theme8-india-preview.html`
- 번역 사전(9개 언어): `starlight-more-i18n.js` 등
- 압축본 연결: `src/perf-assets.js`(DR_GLB, WEBP 목록), `src/gltf-loader.js`

## 결제·로그인 파일 (건드리면 보고서 맨 위에 "결제/로그인 파일 변경")
- 결제: `lh-pay.html`, `payment/return.html`, `toy-payment/return.html`, `src/theme*-desk.js`, `account-config.json`
- 로그인: `auth/callback/index.html`, `src/deployment.js`

## 대표 결정 깃발 (바꾸지 않음)
- `SENSITIVE_THEMES_APPROVED`, `T6_ON`, `account-config.json`의 `mode`

## 서버 API 응답 모양 (바꾸거나 새로 가정하지 않음)
- 자리 현황 `GET /api/occupancy?themeId=...` 기본 응답: `{ seats: [...] }`
- `?include=themes`를 붙이면: `{ otherOccupied: ... }`
- 응답을 쓰는 코드는 모양이 다를 때(빈 값, 오류, 옛 모양)도 화면이 멈추지 않게 처리한다.

## 어디에 올라가나
- 미리보기 = GitHub Pages(`main` 브랜치). main 에 합치면 몇 분 뒤 미리보기에 반영된다.
- 본섭(petstarway.com) = AWS S3 + CloudFront(`E11XI3WSQH1BGZ`). 대표 승인 뒤 바뀐 파일만 복사한다.

## 검사 도구
- `tools/ci/check-site.mjs`: 문법, 없는 파일 참조, `?v=` 그대로인 변경, 비밀키
- `tools/ci/smoke.mjs`: 실제 크롬으로 주요 화면을 PC·폰으로 열어 JS 오류·404 확인
- GitHub Actions: "사이트 검사", "CodeQL"
