# petstarway-pet3d (아이 3D 서버, 2027-01-01)

자리 등록 사진 → 도미니언 오브젝트(RunPod, 아이는 A40 엔드포인트 2k3b6hqss8kba8) → 아이 3D GLB 를 S3 `pet3d-production/v1/<기록>/` 에 두고 DynamoDB `petstarway-main` 의 `PET3D#PRODUCTION` 줄에 기록.
결제 · 로그인 Lambda(petstarway-api)와 따로 돎. 그쪽 기록(`THEME2#PRODUCTION#MEMORIALS`) · 사진(`theme2-production/v1/`)은 읽기만.

- 함수: `petstarway-pet3d` (ap-northeast-2, nodejs24.x, 512MB, 60초), 역할 `petstarway-pet3d-exec` (인라인 정책 `pet3d-min` = policy.json)
- 주소: 함수 URL (CORS: https://petstarway.com 만). `POST /pet3d {memorialId, fill?}` 상태 · 만들기 · 이어 그리기, `GET /pet3d/glb?memorialId=` 결과 받기. Cognito access token 필요, 본인 기록만.
- 비용 막기: 같은 사진은 한 번만, 실패하면 딱 한 번만 다시, 잘린 사진 이어 그리기 한 번, 하루 상한 `DAILY_CAP`(60).
- 매일 04:00 KST EventBridge `petstarway-pet3d-sweep` → 지워진 기록 · 바뀐 사진의 3D, 남은 조각 지움.
- 키: Secrets Manager `petstarway/company/dominion-object` 의 `petApiKey` · `petEndpoint` (장난감은 `apiKey` · `endpoint` = H100 엔드포인트 mzt6m91w5c1j5x).
- 올리기: `Compress-Archive index.mjs,package.json fn.zip; aws lambda update-function-code --function-name petstarway-pet3d --zip-file fileb://fn.zip` (package.json 은 `{"type":"module"}`)
- 운영 확인(직접 호출만): `{"pet3dCheck":"<기록 id>"}`, 정리: `{"pet3dSweep":true}`
- 되돌리기: 브라우저는 pet-dobj.js 의 viaServer 를 false 로, 서버는 함수 URL 삭제.
