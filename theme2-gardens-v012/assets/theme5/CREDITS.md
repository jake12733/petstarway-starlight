# Theme 5 (China landmarks fortress) image credits

## Night sky (night-sky-4k.jpg, night-sky-2k.jpg, night-sky-pole.jpg)

Converted for PetStarway on 2026-12-10 from the NASA Deep Star Maps 2020 (starmap_2020_4k.exr, celestial coordinates).
The EXR was tone-mapped to 8-bit sRGB JPEG; night-sky-pole.jpg is a north polar cap (azimuthal, 32 degrees) resampled from the same data so the sky has no stretching near the celestial pole.

- Source: https://svs.gsfc.nasa.gov/4851
- Credit: NASA/Goddard Space Flight Center Scientific Visualization Studio. Gaia DR2: ESA/Gaia/DPAC.
- Star data: Hipparcos-2, Tycho-2, Gaia DR2 (with Yale Bright Star Catalog, UCAC3, XHIP).
- NASA imagery is not copyrighted in the United States (NASA media usage guidelines); credit is given as requested by the source page.

## Moon (moon-lroc-1k.jpg)

Unmodified copy of lroc_color_poles_1k.jpg from the NASA CGI Moon Kit.

- Source: https://svs.gsfc.nasa.gov/4720
- Credit: NASA's Scientific Visualization Studio; Lunar Reconnaissance Orbiter Camera (LROC) color map.

## Elevator and loading images (elevator-china.jpg, loading-china-tall.jpg, loading-china-wide.jpg)

Rendered by PetStarway from its own theme 5 3D scene (no text, no brand or logo).

## terracotta-real.glb (병마용 실사 3D 스캔) — t5p에서만 사용, t5q부터 미사용

- 원작자: John Fino (tauricity), Sketchfab
- 라이선스: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
- 원본:
  - Terracotta Warrior 1: https://sketchfab.com/3d-models/627df26d1e8c4594aa3a7f5b26970bab
  - Terracotta Warrior 2: https://sketchfab.com/3d-models/16e93a9edb5f40e1b4e9db8fbbf2a667
  - Terracotta Warrior 3: https://sketchfab.com/3d-models/239b405e97384b92936f4ef57dc6a0a7
  - Terracotta Warrior 5 (kneeling archer): https://sketchfab.com/3d-models/f75627d057694d40b0189c069e36cdd2
  - Terracotta Horse: https://sketchfab.com/3d-models/d19f348e381f4ffebac97b1296aa9a23
- 변경 사항: 면 수 줄임(근거리 약 2천 면, 원거리 약 6백 면 두 단계), 텍스처를 한 장으로 합치고 회갈색 점토 색으로 다시 칠함, 크기·방향 정규화, 5개 모델을 파일 하나로 묶음.

## terracotta-tripo.glb (병마용 5종: 보병 · 선 궁수 · 군관 · 무릎 꿇은 궁수 · 말)

- 자체 제작: 컨셉 이미지(Tripo Studio 이미지 생성) → Tripo Studio H3.5 이미지→3D 생성(지오메트리+텍스처), 팀 계정으로 생성 (2026-12-10)
- 가공: 면 수 줄임(근거리 약 5천 면 / 원거리 약 1.2천 면, 말 6천 / 1.5천), 텍스처 1024 JPEG, 높이 1로 정규화, 말 방향 회전, 5종을 파일 하나로 묶음
- 실제 브랜드·로고 없음
## veg-v1.glb · veg-cards-v1.webp (나무 · 바위)

- 소나무 · 버드나무: 테마3에서 만든 Tripo 모델(자체 제작)을 다시 씀
- 측백 · 회화나무 · 장가계 돌기둥 · 계림 봉우리 · 태호석 · 바위 덩어리: 자체 제작 (Tripo Studio 이미지 생성 → H3.5 이미지→3D, 2026-12-11)
- 가공: 면 수 줄임(나무 2천~4.7천 면, 바위 1.6천~5.5천 면), 텍스처 1024 JPEG, 높이 1로 정규화, 버드나무 색 낮춤
- veg-cards-v1.webp: 위 나무 모델을 직접 찍은 먼 거리용 그림 카드
## veg-v2.glb · veg-cards-v2.webp (나무 · 바위, 2판)

- 소나무 · 버드나무: 새로 자체 제작 (Tripo Studio 이미지 생성 → H3.5 이미지→3D, 2026-12-11). 테마3 모델은 면을 줄이면 잎이 찢어져서 교체
- 측백 · 회화나무 · 돌기둥 · 봉우리 · 태호석 · 바위: veg-v1과 같은 자체 제작 모델
- 가공: 경계 고정(LockBorder) 방식으로 면 수 줄임(나무 2.6천~4.7천 면, 바위 1.6천~5.5천 면), 텍스처 1024 JPEG, 높이 1로 정규화
- veg-cards-v2.webp: 위 나무 모델을 직접 찍은 먼 거리용 그림 카드
- veg-v1.glb · veg-cards-v1.webp는 더 이상 쓰지 않음(저장소에만 남아 있음)

## deco-v1.glb (천안문 앞 청동 사자 수컷·암컷, 광장 원형 화단)

- 자체 제작: 컨셉 이미지(Tripo Studio 이미지 생성) → Tripo Studio H3.5 이미지→3D, 팀 계정으로 생성 (2026-12-11)
- 가공: 면 수 줄임(사자 약 1.4만 면, 화단 약 1.2만 면), 텍스처 2048, 크기·방향 정규화, 3개를 파일 하나로 묶음
- 실제 브랜드·로고 없음

## 물 · 산 · 만리장성 질감 (2026-12-11, t5u)

- 새 파일 없음. 코드(셰이더)로 처리
- 물결 노멀: theme3/tex/waternormals.jpg 다시 씀 (three.js 예제 텍스처, MIT)
- 산 풀밭 · 흙: theme3/tex/grass-color.jpg · dirt-color.jpg 다시 씀 (Poly Haven, CC0), 바위: theme5/tex/gw-rock-color.jpg (Poly Haven, CC0)
- 이화원 호수 반사: three.js Water (vendor/jsm/objects/Water.js, MIT)


## 2026-12-11 누각 용 (Tripo AI 생성, 계정 소유 · 상업 사용 가능 플랜)
- dragonpillar.glb — 반룡주(붉은 기둥을 감아 오르는 금룡), Tripo task c9b47b53-9a2d-4ee8-822e-8e1f287adfe6, 11,940 faces
- dragonhead.glb — 금룡 머리, Tripo task 510e8000-86cc-45f6-821a-c84e4848fe9e, 7,796 faces
- 용 몸통 · 비늘 텍스처 · 여의주는 코드로 생성 (외부 자산 아님)

## 2026-12-12 갤러리 유물 17종 (art/*.glb) — generated with Tripo for PetStarway
- 자체 제작: 컨셉 이미지(Tripo Studio 이미지 생성, Nano Banana 2) → Tripo Studio H3.5 이미지→3D (지오메트리+텍스처, PBR), 팀 계정으로 생성
- 설정: Ultra 끔, PBR 켬, 면 상한 8k(일반) / 12k([C] 복잡한 모델), 텍스처 1k로 내보내기. cloisonne.glb만 1.5MB를 넘어 텍스처 JPEG 재압축(품질 0.82)
- 실제 글자·브랜드·로고 없음

| file | 내용 | Tripo task id | faces | size (bytes) | date |
|---|---|---|---|---|---|
| art/bwvase.glb | 명 청화백자 매병 | 2a20668a-2c69-4531-8ca6-77fe7c3b1ac9 | 7662 | 1050384 | 2026-12-12 |
| art/celadon.glb | 송 청자 화병 | f37f5553-cbb3-45a3-8092-75939cbb6938 | 7626 | 618924 | 2026-12-12 |
| art/sancaihorse.glb | 당삼채 말 | b8b91f65-d279-40c3-a0ed-eb1f8db13eac | 7866 | 1012020 | 2026-12-12 |
| art/cloisonne.glb | 경태람(칠보) 향로 | 53140b25-07c8-4465-9ac3-a16e6e123097 | 7728 | 848312 | 2026-12-12 |
| art/jadecab.glb | 취옥백채(비취 배추) | a755d5e0-05ff-42c0-925b-1a756b6ce3bf | 7798 | 779676 | 2026-12-12 |
| art/ding.glb | 상 청동 정 | 584a96d2-75f9-4dcf-86ad-d36173b0d4b3 | 7854 | 1138848 | 2026-12-12 |
| art/bells.glb | 편종 [C] | 5615082d-03b7-4bc8-8497-c5fc9f81dfb7 | 11576 | 1231672 | 2026-12-12 |
| art/mask.glb | 삼성퇴 청동 가면 | ac37ca58-d598-493f-9ebf-958dcfcb0cf1 | 7984 | 1391140 | 2026-12-12 |
| art/lamp.glb | 한 장신궁등 | cbf70531-bb51-4ad6-919e-b203cb46d586 | 7942 | 1343540 | 2026-12-12 |
| art/flyhorse.glb | 마답비연(청동 분마) | 519f300e-3f82-4a74-b74e-62ed172b27c5 | 7952 | 1429944 | 2026-12-12 |
| art/chariot.glb | 진 청동 마차 [C] | 770f2625-91b7-48da-acc3-997d6a71bddf | 11558 | 1078004 | 2026-12-12 |
| art/sinan.glb | 한 사남(지남철 국자) | 46e1cb8a-036a-4765-909d-6a9a09557640 | 7554 | 956204 | 2026-12-12 |
| art/seismo.glb | 장형 후풍지동의 [C] | d477c1e5-0c3c-4d8d-aa29-fb3173a8d23d | 11936 | 1382456 | 2026-12-12 |
| art/armillary.glb | 명 혼천의 [C] | 171a2749-c752-46db-ad71-d330d3b54a95 | 11618 | 1255776 | 2026-12-12 |
| art/seal.glb | 백옥 옥새(바닥 무각) | 6c0fbb6b-bb55-4a1e-bc71-8b1a061e0e65 | 7800 | 803456 | 2026-12-12 |
| art/crown.glb | 명 봉관 | cd26b817-2709-41b9-8460-26986988ae52 | 7998 | 1379540 | 2026-12-12 |
| art/throne.glb | 청 용상 [C] | 26677ba2-7e6b-4803-bc17-ab1043e94495 | 11158 | 1332292 | 2026-12-12 |

## 2026-12-12 갤러리 유물 추가 8종 (art/*.glb, 5층 병마용 대체) — generated with Tripo for PetStarway
- 자체 제작: 컨셉 이미지(Tripo Studio 이미지 생성, Nano Banana 2, 무료 할당량) → Tripo Studio 이미지→3D (지오메트리+텍스처, PBR), 팀 계정으로 생성
- 설정: Ultra 끔, PBR 켬, 텍스처 켬, 면 상한 8k(일반) / 12k([C]), 텍스처 1k로 내보내기
- jadesuit.glb: 생성 결과가 약 44° 기울어져 있어 X축 회전으로 눕힌 뒤 재정규화(최대 변 1.0, y=0, 중앙), 텍스처 JPEG 재압축(품질 0.82)
- 실제 글자·브랜드·로고·깃발 없음

| file | 내용 | Tripo task id | faces | size (bytes) | date |
|---|---|---|---|---|---|
| art/zun.glb | 상 사양방준(네 양머리 청동 술그릇) [C] | 72d63efd-cbf5-445b-90ff-7547b6625b9c | 11764 | 1383344 | 2026-12-12 |
| art/bronzetree.glb | 삼성퇴 청동 신수(새가 앉은 신목) [C] | 81a3646c-8777-464b-b2f4-103b4e8d07aa | 11566 | 1376728 | 2026-12-12 |
| art/goldmask.glb | 삼성퇴 금면 청동 인두상 | 8a0a8480-c82f-495b-98c5-fb03f61adf5e | 7968 | 1147368 | 2026-12-12 |
| art/jadesuit.glb | 한 금루옥의(옥 수의, 누운 자세) [C] | 7002319c-7254-4bc2-9116-8f0791f11021 | 11336 | 832060 | 2026-12-12 |
| art/sword.glb | 춘추시대 청동검(마름모 무늬, 터키석 상감, 명문 없음) | 874f86c8-ab25-45e5-86bf-bc7ded41e53e | 6972 | 1078108 | 2026-12-12 |
| art/jadedragon.glb | 홍산문화 C자형 옥룡(저룡) | 9df9b05b-5834-432e-a50b-62be00268fd6 | 7978 | 741492 | 2026-12-12 |
| art/guqin.glb | 고금(7현 칠기 금, 자개 휘) | 7aa645b7-3440-4721-82fa-bc9ef0a44fc1 | 6284 | 1234572 | 2026-12-12 |
| art/ivoryball.glb | 상아 투각 동심구(작은 일체형 받침 포함) | 7b7cec66-0063-48cf-b54d-bc9899041fec | 7700 | 1304876 | 2026-12-12 |


## 글꼴 (2026-12-12)
- Noto Serif KR / SC / TC / JP (Google Fonts, SIL Open Font License 1.1) - https://fonts.google.com/noto. 웹 글꼴 링크로 불러오며 파일은 저장소에 포함하지 않음.

## Also used by theme 1 (별빛 숲, 2026-12-22)

- night-sky-4k.jpg / night-sky-2k.jpg / night-sky-pole.jpg: theme 1 outdoor night sky, tilted to Seoul's latitude (37.5° N) in src/starlight-addons.js.
- moon-lroc-1k.jpg: theme 1 moon (lit as a waxing gibbous moon). Same credits as above.
