/**
 * PetStarWay · 테마2 (2층 · 등대 별빛 서고) v2 — 참고 이미지 디테일 반영
 * - 노을빛 해안 언덕 위, 앞면이 열린 크림색 등대 안 원형 서가(아치형 추모 벽감)
 * - 10개 층 서가 × 층당 100칸 = 총 1,000칸 (서가 01~10 = 정원 01~10과 같은 단위)
 * - 1층 정원 씬과 분리된 별도 씬 (1층 충돌·카메라·자리 로직을 건드리지 않음)
 * - 처음 2층에 들어갈 때만 씬·텍스처를 만듦 (1층 이용자 성능 영향 없음)
 * - 디테일은 대부분 캔버스로 그린 텍스처 + 인스턴싱으로 처리 (모바일 부담 최소화)
 */

import { josa } from './ko-josa.js?v=20261212k3';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { makeBedKit } from './flowerbed-kit.js'; // 2026-12-14 화단 실사화 공통 키트
import { measuredCharacter, makeVisitor } from './actors.js?v=20270102qa1';
import { STEP_PHASE_PER_METER, headingYaw } from './ongi/gait.js';
import { installExtraI18n, tx as trX, onLangRedraw } from './starlight-extra-i18n.js?v=20261225mp1';
// 테마3~8 코드는 그 층에 처음 갈 때 받음: 첫 화면에서 JS 약 2MB(35개 파일)를 덜 받게 (2026-12-26 경량화)
const THEME_LOAD = {
  palace: () => import('./starlight-theme3-palace.js?v=20270102qa2'),
  usa: () => import('./starlight-theme4-usa.js?v=20270102qa1'),
  china: () => import('./starlight-theme5-china.js?v=20270102ph1'),
  japan: () => import('./starlight-theme6-japan.js?v=20270102qa1'),
  sg: () => import('./starlight-theme7-singapore.js?v=20270102qa1'),
  in: () => import('./starlight-theme8-india.js?v=20270102ph1'),
};
const themeMods = {};
const loadTheme = (k) => (themeMods[k] ? Promise.resolve(themeMods[k]) : THEME_LOAD[k]().then((m) => (themeMods[k] = m)));
import { LHX, ISLES, TOWER_RE, isleName, isleNameIn, isleSeatId, SEAT_RE, seatIsle, onBridge, isleAt, isleWalk, isleLocal, isleWorld, isleMatrix, isleFront, hideRock, cutRope, buildIsles } from './lhx.js?v=20261223qa1'; // 1만 칸 B안: 등대섬 9곳, 섬마다 본섬과 같은 등대 (2026-12-23)
// (2027-01-02 길 마감 점검) 등대섬 다리 9개가 본섬 잔디 끝(다리 시작 r 40.2)에서 끝나 고리길(경계석 r 30.2)까지 길이 없었음 → 다리마다 잇는 길(보도블록 · 양옆 경계석). LANE_HW: 길 반폭(다리 2.2m 보다 조금 넓게)
const LANE_HW = 1.2;
const laneOf = (x, z, pad = 0) => { for (const I of ISLES) { const r = x * I.ux + z * I.uz, s = x * I.uz - z * I.ux; if (r > 29.9 && r < LHX.edge + 0.4 && Math.abs(s) < LANE_HW + pad) return { I, r, s }; } return null; };
import { mountGardenHalls } from './garden-halls.js?v=20270101t4y';
import { createPawSky } from './lh-paw-sky.js?v=20261223paw2'; // (2026-12-23 F안) 본섬 등대 위 하늘에 발바닥 빛 + PetStarway (레이저 없음)
import { ensureDeskCss, liveMode } from './theme4-desk.js?v=20270101t4x';
import { openIntlCheckout } from './intl-checkout.js?v=20261225fr1';
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { createThemeMinimap } from './theme-minimap.js?v=20261225pf1'; // 2026-12-21 등대 섬 사이사이 별빛 추모관 7곳 (LH-M, 1곳 1,440칸 · 모두 10,080칸)
import { createIslePet, islePetUrl, fitIslePet } from './isle-pets.js?v=20261225ip3'; // (2026-12-25) 등대섬 9곳 안뜰: 꽃나무 대신 섬마다 다른 반려동물 모형
import { createLighthouseExperiences, LH_EXP_MAP, lhExpBlocked } from './lighthouse-exp.js?v=20261226ck1'; // (2026-12-22) 등대 섬 체험: 바람 전화 · 모래에 이름 쓰기 (U8A1, 등대 점등은 12-25 없앰)
import { createShoreExperiences, SHORE_EXP_MAP, shoreExpBlocked } from './shore-exp.js?v=20261226xc1'; // (2026-12-26) 바닷가 체험 아홉 가지: 조개 줍기 · 풍경 · 소라 · 물웅덩이 · 망원경 · 물수제비 · 연 · 그네 · 노을 고래

// 자리 등록 · 공방 화면이 열려 있는 동안에는 평소 화면 요소(별빛 기능 · 방향키 · 아래 탭 · 확대 · 마이페이지 등)를 숨기고
// 자리 등록 항목만 보이게 (2026-12-13 태현님 요청, 1층 ~ 테마7 공통). 화면이 닫히면 그대로 돌아옴.
(() => {
  if (typeof document === 'undefined' || document.getElementById('pswFocusUiCss')) return;
  const open = 'body:has(.psw-desk.on, #lhPicker.is-on, #t3MinePick, #guideDialog[open], #menuDialog[open], #mineDialog[open], #mapDialog[open], #pickerDialog[open], #registration[open], #registrationLogin[open], #accountDialog[open], dialog.workshop-dialog[open], dialog.atelier-panel[open], dialog.my-page[open])';
  const hide = ["header","#pad","footer",".home-legal-jump",".home-legal-strip","#myPageOpen","#slCheerOpen","#slZoomControl","#t5Zoom","#slStatusBar","#slLiveToast",".sl-live-toast","#slAudioPopover","#occupancyStatus","#where","#slTodayBanner","#slNichePillWrap","#slBillboardPillWrap","#lhRoomBar","#t3RoomBar","#t4FacBar","#t5FacBar","#t6FacBar",".lh-enter-pill","#connectionStatus","#t3MapCredit","#t5RoomBar","#t6RoomBar","#t7RoomBar","#t8RoomBar","#t8FacBar"];
  const st = document.createElement('style'); st.id = 'pswFocusUiCss';
  st.textContent = hide.map((h) => open + ' ' + (h === 'header' || h === 'footer' ? '> ' + h : h)).join(',\n') + '{visibility:hidden!important;pointer-events:none!important;opacity:0!important;transition:none!important}';
  // 2층 자리 카드(이 자리 등록하기)는 자리 선택 창(#lhPicker)이 열려 있을 때도 보여야 함 → 다른 창이 열렸을 때만 숨김 (2026-12-15 점검)
  st.textContent += '\n' + open.replace(' #lhPicker.is-on,', '') + ' #lhSeatCard{visibility:hidden!important;pointer-events:none!important;opacity:0!important;transition:none!important}'
    + '\nbody:has(#lhPicker.is-on) #lhSeatCard{z-index:61}@media (max-width:720px){body:has(#lhPicker.is-on) #lhSeatCard{top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto}}';
  (document.head || document.documentElement).appendChild(st);
})();

// 로딩 단계 문구 번역 (2026-12-12 번역 점검: 테마5·6 로딩창에 한국어가 남던 문제)
const LD_TX = [['산과 성벽을 세우고 있어요…', 'Raising mountains and castle walls…', '山と城壁を築いています…', '正在筑起山峦与城墙…', '正在築起山巒與城牆…', 'Levantando montañas y murallas…', 'Élévation des montagnes et des remparts…', 'Berge und Burgmauern entstehen…', 'Đang dựng núi và tường thành…'], ['빛과 그림자를 다듬고 있어요…', 'Polishing light and shadow…', '光と影を整えています…', '正在调整光影…', '正在調整光影…', 'Puliendo luces y sombras…', 'Ajustement de la lumière et des ombres…', 'Licht und Schatten werden verfeinert…', 'Đang tinh chỉnh ánh sáng và bóng đổ…'], ['섬 정원과 크루즈선을 세우고 있어요…', 'Raising the island garden and cruise ship…', '島の庭園とクルーズ船を築いています…', '正在搭建岛屿花园与邮轮…', '正在搭建島嶼花園與郵輪…', 'Levantando el jardín de la isla y el crucero…', 'Construction du jardin de l’île et du paquebot…', 'Inselgarten und Kreuzfahrtschiff entstehen…', 'Đang dựng khu vườn đảo và tàu du lịch…'], ['타지마할과 인도 명소들을 세우고 있어요…', 'Raising the Taj Mahal and India’s landmarks…', 'タージ・マハルとインドの名所を築いています…', '正在建造泰姬陵与印度名胜…', '正在建造泰姬瑪哈陵與印度名勝…', 'Levantando el Taj Mahal y los lugares de la India…', 'Construction du Taj Mahal et des sites de l’Inde…', 'Taj Mahal und Indiens Wahrzeichen entstehen…', 'Đang dựng Taj Mahal và các danh thắng Ấn Độ…']]; // [2] 테마7 싱가포르 (2026-12-13) · [3] 테마8 인도 (2026-12-13)
// (2026-12-15 점검) 로딩창 단계 문구('거의 다 됐어요…', '준비 완료! …으로 들어갑니다')도 언어 따라가게 (테마7 영어 로딩창에 한국어가 남던 문제)
const LD_READY = ['준비 완료! 들어갑니다', 'Ready! Entering…', '準備完了！入ります…', '准备完毕！正在进入…', '準備完畢！正在進入…', '¡Listo! Entrando…', 'Prêt ! Entrée…', 'Fertig! Es geht los…', 'Sẵn sàng! Đang vào…'];
const LD_LOADING = ['불러오는 중입니다…', 'Loading…', '読み込み中です…', '正在加载…', '正在載入…', 'Cargando…', 'Chargement…', 'Wird geladen…', 'Đang tải…'];
const ldMsg = (m) => {
  if (!m) return m;
  let lang = 'ko'; try { lang = localStorage.getItem('petstarway_lang_v1') || 'ko'; } catch (e) {}
  if (lang === 'ko') return m;
  let r = m; try { r = trX(m); } catch (e) {}
  if (!/[가-힣]/.test(r)) return r;
  if (/불러오는 중입니다…$/.test(m)) { const i = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(lang); return LD_LOADING[i] || LD_LOADING[1]; }
  if (/^준비 완료!/.test(m)) { const i = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(lang); return LD_READY[i] || LD_READY[1]; }
  return r;
};
const ldTx = (k) => { let i = 0; try { i = Math.max(0, ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { i = 0; } return LD_TX[k][i] || LD_TX[k][1]; };


// 테마6(일본)은 본섭(petstarway.com)에서는 아직 숨김 (2026-12-11 · 미리보기에서는 보임 · 본섭 점검은 주소에 ?t6=1)
const T6_ON = true; // (2026-12-14) 사용자 요청: 본섭에도 공개
// 테마7(싱가포르 명소 정원): 본섭에서는 승인 전까지 ?t7=1 / ?review=1 일 때만 보임 (2026-12-13)
const T7_ON = true; // (2026-12-14) 사용자 요청: 본섭에도 공개
// 테마8(인도 명소 정원): 본섭에서는 승인 전까지 ?t8=1 / ?review=1 일 때만 보임 (2026-12-13)
const T8_ON = true; // (2026-12-14) 사용자 요청: 본섭에도 공개 (인도 테마까지)
// (2026-12-12 대표 제안 6-3) 실제 정부 건물 · 해외 명소 테마(테마4 백악관 · 테마5 중국 명소)는 공개 전 검토가 끝날 때까지 본섭에서 숨김.
// 미리보기에서는 그대로 보임 · 본섭 점검은 주소에 ?review=1 · 검토가 끝나면 아래 값을 true 로 바꾸면 바로 공개됨
const SENSITIVE_THEMES_APPROVED = true; // (2026-12-14) 사용자 요청으로 본섭 공개
const LIVE_HOST = /(^|\.)petstarway\.com$/.test(location.hostname); // 본섭 주소: 미리보기용 테스트 결제 돌아오기(?lhpay · ?t4pay)는 본섭에서 쓰지 않음 (126단계 점검 C절)
const T45_ON = SENSITIVE_THEMES_APPROVED || !/(^|\.)petstarway\.com$/.test(location.hostname) || /[?&]review=1\b/.test(location.search);
const MODEL_URL = 'assets/theme2/lighthouse-v36.glb'; // v35: 핵심 공간만 모은 작은 섬 (정자 제거 · 꽃밭/잔디 띠 압축 · 섬 반경 55→41.3m); // v23: 발코니 2.2m · 계단 2.8m + 난간 이음 기둥
const INTERIOR_URL = 'assets/theme2/interiors-v4.glb';
const SHOP_DISPLAY_URL = 'assets/theme2/workshop-display-v1.json'; // 추억 공방 유리 진열장·선반 자리 (Blender s33_workshop.py)
// 건물 실내 (Blender에서 만든 방을 섬 아래 y = -60에 배치 → 들어가면 그 방으로 순간이동)
const ROOM_Y = -60;
const ROOMS = {
  // 안내데스크: 로비 가운데 금색 원판 위에서 카운터를 바라보며 시작
  desk: { cx: -25, cz: 0, spawn: { x: -25, z: 0.0, yaw: 0 }, label: '2층 · 안내데스크 (실내)' },
  // 추억 공방: 진열장과 작업대 사이에서 주문 카운터·창문 쪽을 바라보며 시작
  shop: { cx: 25, cz: 0, spawn: { x: 25.4, z: -2.2, yaw: -Math.PI / 2 }, label: '2층 · 추억 공방 (실내)' },
};
// 석고 안내데스크(desk)·추억공방(shop) 건물 (Blender 모델 위치와 동일, rotY = 정면 방향)
const BUILDINGS = [
  { id: 'desk', x: -17.33, z: 32.3, rotY: 2.64911, w: 9.4, d: 7.4 },
  { id: 'shop', x: 17.31, z: 32.26, rotY: -2.64911, w: 12.4, d: 9.2 },
];
// 석재 게시판 2개 (Blender 모델의 받침대 위치와 동일, rotY = 앞면이 바라보는 방향)
const STONE_BOARDS = [
  { id: 'left', cx: -6.81, cz: 21.07, rotY: 0.62653, w: 3.12, h: 1.88, y: 1.92 },
  { id: 'right', cx: 6.81, cz: 21.07, rotY: -0.62653, w: 3.12, h: 1.88, y: 1.92 },
];
const SKY_URL = 'assets/theme2/sunset-sky-v2.jpg';
const SEATS_URL = 'assets/theme2/lighthouse-seats-v3.json';
// GitHub 프리뷰: 2층 테스트 결제가 끝난 자리 (결제 서버가 없어서 이 브라우저에만 저장)
const LH_PAID_KEY = 'petstarway.lh.paidSeats.v1';
const readPaidSeats = () => { if (LIVE_HOST) return []; try { const a = JSON.parse(localStorage.getItem(LH_PAID_KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => x && SEAT_RE.test(x.seat)) : []; } catch { return []; } };
const addPaidSeat = (rec) => { try { const a = readPaidSeats().filter((x) => x.seat !== rec.seat); a.push(rec); localStorage.setItem(LH_PAID_KEY, JSON.stringify(a)); } catch {} };
const COLLISION_URL = 'assets/theme2/collision-v21.json';
const HEIGHTMAP_URL = 'assets/theme2/heightmap-v2.json'; // 바깥 정원의 올라설 수 있는 면 높이 (정자 바닥·계단·받침 등, Blender s35b_heightmap.py) // Blender에서 만든 오브젝트 충돌 지도 (나무·조명·벤치·화단·정자·난간 등)
const LEVELS = 10;
const ROWS = 4;
const COLS = 25;
const PER_LEVEL = ROWS * COLS; // 100
const TOTAL = LEVELS * PER_LEVEL; // 1000
const LEVEL_H = 2.9;
const BASE_Y = 0.75;
const TOWER_H = BASE_Y + LEVELS * LEVEL_H + 0.5;
const R_BOTTOM = 11.6;
const R_TOP = 8.0;
const OPEN = (140 * Math.PI) / 180; // 앞쪽 단면(컷어웨이) 각도 = Blender 모델과 동일
const THETA0 = OPEN / 2;
const THETA_SPAN = Math.PI * 2 - OPEN;

const PHOTO_KEYS = ['somang-1', 'somang-2', 'somang-3', 'somang-4', 'dog', 'cat', 'rabbit', 'turtle', 'bird', 'reptile', 'pom', 'shiba', 'hamster', 'ragdoll', 'sample-dog', 'sample-cat'];
const DEMO_NAMES = ['해피', '코코', '몽실이', '하늘이', '나비', '별이', '두부', '느림이', '구름이', '루나', '토리', '밀크', '보리', '마루', '초코'];

const radiusAt = (y) => R_BOTTOM + (R_TOP - R_BOTTOM) * Math.max(0, Math.min(1, y / TOWER_H));
const floorY = (level) => BASE_Y + level * LEVEL_H;
// 팔각 홀 서가 (Blender s20_octagon.py와 같은 식): 뒤쪽 5면 벽 × (5열 × 4단) = 층당 100칸
const OCT_H = Math.PI / 8, OCT_TAN = Math.tan(OCT_H), OCT_COS = Math.cos(OCT_H);
const OCT_D = 2.2, OCT_SW = 2.8, OCT_PIL = 0.32, OCT_BULGE = 0.35, OCT_SHIFT = 0.6, OCT_LD = 0.8, OCT_XS = 1.0; // OCT_TS: 계단을 위쪽으로 0.5 밀어 아래 계단참 입구를 넓힘 (Blender bg_entry.py TS)
const OCT_C = [0, 1, 2, 3, 4].map((k) => Math.PI / 2 + k * Math.PI / 4);
const WALL_A0 = Math.PI / 2 - OCT_H, WALL_A1 = Math.PI / 2 + Math.PI + OCT_H;
const octA = (l) => radiusAt(floorY(l) + LEVEL_H) * OCT_COS - 0.05;
const octWall = (a) => { const t = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); return Math.max(0, Math.min(4, Math.round((t - Math.PI / 2) / (Math.PI / 4)))); };
const octProj = (x, z, k) => { const c = OCT_C[k]; return [x * Math.sin(c) + z * Math.cos(c), x * Math.cos(c) - z * Math.sin(c)]; };
const flightWall = () => 0; // 계단은 모두 오른쪽(0번 벽)에 층층이 쌓인 곡선 계단
const octHalf = (l) => (octA(l) - OCT_D) * OCT_TAN;
// 계단 시작을 뒤로 당겨 입구(아래 계단참)를 넓힘 — Blender bg_pullback.py와 같은 식 (2026-12-06)
const flightPB = (l) => Math.min(0.7, Math.max(0, 2 * (octHalf(l + 1) - OCT_LD) - 3.78));
const flightTm = (l) => octHalf(l + 1) - OCT_LD - flightPB(l) / 2;
const flightTS = (l) => 0.8 + flightPB(l) / 2;
const landT0 = (l) => -octHalf(l); // 계단 앞 바닥 다시 넓게 (발코니 앞 끝까지, Blender bg_rewiden.py) // 계단 앞 바닥은 1.2m만 (튀어나온 부분 잘라냄, Blender bg_trimland.py LT0)
const flightDc = (l, t) => { const tm = flightTm(l), tc = Math.max(-tm, Math.min(tm, t - flightTS(l))); return octA(l) - OCT_D - OCT_SW / 2 - OCT_SHIFT - OCT_BULGE * (1 - (tc / tm) ** 2); };
function flightY(l, x, z) {
  const A = octA(l), tm = flightTm(l);
  const [d, t0] = octProj(x, z, 0), t = t0 - flightTS(l);
  if (t < -tm - 0.05 || t > tm + 0.05) return null;
  const tc = Math.max(-tm, Math.min(tm, t));
  const dc = flightDc(l, tc + flightTS(l));
  if (Math.abs(d - dc) > OCT_SW / 2 + 0.02) return null;
  return floorY(l) + ((tc + tm) / (2 * tm)) * LEVEL_H + 0.06;
}
// 계단참: 계단 위·아래와 발코니를 잇는 판 (Blender s22_landings.py와 같은 식)
function landingY(x, z, curY) {
  const [d, t] = octProj(x, z, 0);
  let best = -1e9;
  for (let l = 0; l < LEVELS - 1; l++) {
    const tm = flightTm(l);
    // 위 계단참: 계단 끝 ~ 1번 벽 발코니 모서리까지 넓게 채운 판 (d ≥ 안쪽, t ≥ tm, 1번 벽 안쪽선 이내)
    { const dIn = flightDc(l, tm + flightTS(l)) - OCT_SW / 2 - 0.14, ri1 = octA(l + 1) - OCT_D, y = floorY(l + 1);
      if (d >= dIn && d <= ri1 + 0.03 && t >= tm + flightTS(l) - 0.05 && (d + t) * Math.SQRT1_2 <= ri1 + 0.03 && y <= curY + 0.8 && y > best) best = y; }
    const ys = [];
    if (l >= 1) ys.push([floorY(l), flightDc(l, -tm + flightTS(l)) - OCT_SW / 2 - 0.14, octA(l) - OCT_D + 0.03, landT0(l), -tm + flightTS(l) + 0.05]);
    for (const [y, d0, d1, t0, t1] of ys) if (d >= d0 && d <= d1 && t >= t0 && t <= t1 && y <= curY + 0.8 && y > best) best = y;
    // 계단 옆 틈을 계단 따라 끝까지 메운 바닥 (Blender bg_merge.py Stage 39): tj 전은 계단 바로 옆까지, 뒤는 아래층 계단 바깥까지
    if (l >= 1) { const tb = -tm + flightTS(l), tmp = flightTm(l - 1), ttp = tmp + flightTS(l - 1), tj = Math.min(ttp - 0.3, Math.max(tb + 0.3, -tmp + flightTS(l - 1) + 2 * tmp * (1 - 1.32 / LEVEL_H))), y = floorY(l);
      if (t >= tb - 0.05 && t <= ttp + 0.05 && d <= octA(l) - OCT_D + 0.03 && y <= curY + 0.8 && y > best) { const e = t < tj ? flightDc(l, t) + OCT_SW / 2 + 0.12 : flightDc(l - 1, t) + OCT_SW / 2 + 0.13; if (d >= e) best = y; } }
  }
  return best;
}
const seatId = (level, n) => `LH-${String(level + 1).padStart(2, '0')}-${String(n + 1).padStart(3, '0')}`;
function hash(i) {
  let x = (i + 1) * 2654435761;
  x ^= x >>> 13;
  x = Math.imul(x, 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
const polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

// ---------- 캔버스 텍스처 ----------
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}
function noise(ctx, w, h, n, a, light = true) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = light ? `rgba(255,255,255,${Math.random() * a})` : `rgba(90,60,40,${Math.random() * a})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}
// 아치형 추모 벽감 한 칸 (빈자리 / 사진 자리)
function drawNiche(img) {
  const [c, ctx] = canvas(256, 128);
  // 벽 (크림 석회)
  const wall = ctx.createLinearGradient(0, 0, 0, 128);
  wall.addColorStop(0, '#ead2ad');
  wall.addColorStop(1, '#ddc199');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 256, 128);
  noise(ctx, 256, 128, 260, 0.25, false);
  // 기둥 몰딩 (좌우)
  for (const x of [0, 246]) {
    ctx.fillStyle = '#f7ecd9';
    ctx.fillRect(x, 0, 10, 128);
    ctx.fillStyle = 'rgba(120,85,55,.18)';
    ctx.fillRect(x + (x ? 0 : 9), 0, 1, 128);
  }
  // 아치 벽감 (안쪽 따뜻한 불빛)
  const ax = 52, ay = 6, aw = 152, ah = 112;
  ctx.save();
  archPath(ctx, ax - 6, ay - 4, aw + 12, ah + 8);
  ctx.fillStyle = '#f9efdf';
  ctx.fill();
  ctx.restore();
  archPath(ctx, ax, ay, aw, ah);
  const g = ctx.createRadialGradient(ax + aw / 2, ay + ah * 0.55, 6, ax + aw / 2, ay + ah * 0.55, aw * 0.75);
  g.addColorStop(0, '#ffefc4');
  g.addColorStop(0.5, '#f9b866');
  g.addColorStop(1, '#cf7f43');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // 안쪽 그림자 (윗면)
  const sh = ctx.createLinearGradient(0, ay, 0, ay + 40);
  sh.addColorStop(0, 'rgba(120,70,30,.35)');
  sh.addColorStop(1, 'rgba(120,70,30,0)');
  ctx.fillStyle = sh;
  ctx.fillRect(ax, ay, aw, 40);
  // 선반
  ctx.fillStyle = '#f3dcb5';
  ctx.fillRect(ax, ay + ah - 16, aw, 16);
  ctx.fillStyle = 'rgba(110,70,40,.25)';
  ctx.fillRect(ax, ay + ah - 16, aw, 2);
  if (img) {
    // 나무 액자 + 사진
    const fx = ax + aw / 2 - 26, fy = ay + 34, fw = 52, fh = 56;
    ctx.fillStyle = '#7a4f2e';
    ctx.fillRect(fx - 4, fy - 4, fw + 8, fh + 8);
    ctx.fillStyle = '#fff6e6';
    ctx.fillRect(fx - 1, fy - 1, fw + 2, fh + 2);
    const s = Math.min(img.width, img.height);
    ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, fx, fy, fw, fh);
    // 작은 꽃병 + 꽃
    ctx.fillStyle = '#fbf6ee';
    ctx.fillRect(ax + 12, ay + ah - 34, 12, 18);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 3 ? '#ffffff' : '#ffe27a';
      ctx.beginPath();
      ctx.arc(ax + 12 + Math.random() * 14, ay + ah - 42 - Math.random() * 12, 3.2, 0, 7);
      ctx.fill();
    }
    // 작은 장난감 (당근)
    ctx.fillStyle = '#f08a3c';
    ctx.beginPath();
    ctx.moveTo(ax + aw - 30, ay + ah - 18);
    ctx.lineTo(ax + aw - 10, ay + ah - 22);
    ctx.lineTo(ax + aw - 30, ay + ah - 25);
    ctx.fill();
    ctx.fillStyle = '#5f9a46';
    ctx.fillRect(ax + aw - 34, ay + ah - 25, 4, 6);
  } else {
    // 빈자리: 작은 촛불 + 꽃 한 송이
    ctx.fillStyle = '#fff8ea';
    ctx.fillRect(ax + aw / 2 - 5, ay + ah - 34, 10, 18);
    const fl = ctx.createRadialGradient(ax + aw / 2, ay + ah - 40, 1, ax + aw / 2, ay + ah - 40, 16);
    fl.addColorStop(0, 'rgba(255,250,220,1)');
    fl.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = fl;
    ctx.fillRect(ax + aw / 2 - 16, ay + ah - 56, 32, 32);
  }
  ctx.restore();
  // 아치 테두리 하이라이트
  archPath(ctx, ax, ay, aw, ah);
  ctx.strokeStyle = 'rgba(255,250,240,.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
  return c;
}
function pavers(seed = 1, tone = ['#e9d3b3', '#e2c7a4', '#efdcc0', '#dcc09c']) {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#c9ad8a';
  ctx.fillRect(0, 0, 512, 512);
  let k = seed;
  for (let y = 0; y < 512; y += 46) {
    const off = (y / 46) % 2 ? 23 : 0;
    for (let x = -46; x < 512; x += 52) {
      k++;
      const w = 44 + hash(k) * 12, h = 38 + hash(k + 99) * 6;
      ctx.fillStyle = tone[Math.floor(hash(k + 7) * tone.length)];
      const px = x + off + hash(k + 3) * 4, py = y + hash(k + 5) * 4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(px, py, w, h, 8) : ctx.rect(px, py, w, h);
      ctx.fill();
    }
  }
  noise(ctx, 512, 512, 2600, 0.22, false);
  noise(ctx, 512, 512, 1600, 0.25, true);
  return c;
}
function plaster() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = '#f3e6d1';
  ctx.fillRect(0, 0, 256, 256);
  noise(ctx, 256, 256, 2200, 0.12, false);
  noise(ctx, 256, 256, 1500, 0.35, true);
  return c;
}
function skyTex() {
  const [c, ctx] = canvas(1024, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#2e2e72');
  g.addColorStop(0.2, '#5a4a9e');
  g.addColorStop(0.32, '#9a64b4');
  g.addColorStop(0.4, '#e076a4');
  g.addColorStop(0.46, '#ff9a86');
  g.addColorStop(0.495, '#ffc27e');
  g.addColorStop(0.5, '#ffb070');
  g.addColorStop(1, '#ffb070');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 140; i++) {
    const y = 70 + Math.pow(Math.random(), 0.7) * 175;
    const x = Math.random() * 1024;
    const w = 80 + Math.random() * 260, h = 3 + Math.random() * 9;
    const warm = y > 190;
    ctx.fillStyle = warm ? `rgba(255,${190 + Math.random() * 40},${140 + Math.random() * 40},${0.3 + Math.random() * 0.3})` : `rgba(${240 + Math.random() * 15},${150 + Math.random() * 40},${200 + Math.random() * 40},${0.25 + Math.random() * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, 7);
    ctx.fill();
  }
  return c;
}
function seaTex() {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#8e7fb6';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * 512, x = Math.random() * 512;
    ctx.fillStyle = Math.random() < 0.5 ? `rgba(255,214,190,${0.12 + Math.random() * 0.25})` : `rgba(80,70,140,${0.1 + Math.random() * 0.2})`;
    ctx.fillRect(x, y, 10 + Math.random() * 40, 1 + Math.random() * 1.5);
  }
  return c;
}
// 바다 물결 노멀맵 (타일링되는 파도 합성 → 법선)
function seaNormalTex() {
  const N = 256;
  const H = new Float32Array(N * N);
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves = [];
  for (let i = 0; i < 30; i++) {
    const ang = 0.5 + (rnd() - 0.5) * 2.4;
    const mag = 2 + Math.floor(rnd() * rnd() * 26);
    let kx = Math.round(Math.cos(ang) * mag), ky = Math.round(Math.sin(ang) * mag);
    if (!kx && !ky) kx = 1;
    waves.push([kx * Math.PI * 2 / N, ky * Math.PI * 2 / N, 1 / Math.pow(Math.hypot(kx, ky), 1.2), rnd() * 6.283]);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let h = 0;
    for (const w of waves) h += w[2] * Math.sin(w[0] * x + w[1] * y + w[3]);
    H[y * N + x] = h;
  }
  const [c, ctx] = canvas(N, N);
  const img = ctx.createImageData(N, N);
  const s = 9.0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (H[y * N + ((x + 1) % N)] - H[y * N + ((x + N - 1) % N)]) * s;
    const dy = (H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]) * s;
    const l = Math.hypot(dx, dy, 1), o = (y * N + x) * 4;
    img.data[o] = (-dx / l * 0.5 + 0.5) * 255;
    img.data[o + 1] = (dy / l * 0.5 + 0.5) * 255;
    img.data[o + 2] = (1 / l * 0.5 + 0.5) * 255;
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
function glowTex() {
  const [c, ctx] = canvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,200,1)');
  g.addColorStop(0.25, 'rgba(255,215,150,.55)');
  g.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}
function windowTex() {
  const [c, ctx] = canvas(128, 192);
  ctx.fillStyle = '#efe0c8';
  ctx.fillRect(0, 0, 128, 192);
  archPath(ctx, 14, 10, 100, 176);
  ctx.fillStyle = '#fff6e8';
  ctx.fill();
  archPath(ctx, 22, 18, 84, 162);
  const g = ctx.createLinearGradient(0, 18, 0, 180);
  g.addColorStop(0, '#ffe1a8');
  g.addColorStop(1, '#f4b56f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#8a5b36';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 30); ctx.lineTo(64, 180);
  for (const y of [70, 110, 150]) { ctx.moveTo(22, y); ctx.lineTo(106, y); }
  ctx.stroke();
  return c;
}
function stairTex() {
  const [c, ctx] = canvas(64, 256);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#f2e3cb' : '#f8eedc';
    ctx.fillRect(0, i * 16, 64, 14);
    ctx.fillStyle = 'rgba(120,85,55,.28)';
    ctx.fillRect(0, i * 16 + 14, 64, 2);
  }
  return c;
}
function radialFloor() {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#e8d4b6';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(150,115,80,.45)';
  ctx.lineWidth = 2;
  for (let r = 40; r < 256; r += 34) { ctx.beginPath(); ctx.arc(256, 256, r, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 40, 256 + Math.sin(a) * 40);
    ctx.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256);
    ctx.stroke();
  }
  noise(ctx, 512, 512, 2000, 0.2, true);
  return c;
}

// 나선 리본(경사로) / 나선 벽 지오메트리
function helixStrip(T, { rIn, rOut, y0, y1, a0, a1, segs, vertical = false, h = 0 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, a = a0 + (a1 - a0) * t, y = y0 + (y1 - y0) * t;
    const ri = typeof rIn === 'function' ? rIn(y) : rIn;
    const ro = typeof rOut === 'function' ? rOut(y) : rOut;
    if (vertical) {
      pos.push(...polar(a, ri, y), ...polar(a, ri, y + h));
    } else {
      pos.push(...polar(a, ri, y), ...polar(a, ro, y));
    }
    uv.push(0, t * segs * 0.25, 1, t * segs * 0.25);
    if (i < segs) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function createLighthouseLibrary({ T, renderer, canvas: cv, notify = () => {}, getPlazaBoards = () => null, openGuide = () => {}, openWorkshop = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155 }) {
  installExtraI18n(); // 언어를 바꾸면 2층·엘리베이터·결제 등 나중에 추가된 화면 글자도 함께 번역
  let built = false;
  let active = false;
  let towerLights = [], isleTowers = [], islePets = [], pawSky = null; // 등대섬: 본섬 등대 안 불빛(지금 보는 섬으로 옮김) · 섬 등대 9개
  let scene, camera, frames, selectMesh, beamPivot, lanternMat, sunHalo, seaMap, seaU = null, bedKitT2 = null, seaMat = null, modelReady = false, modelFailed = false, sunShadow = null;
  let prevShadow = null, shadowFrame = 0;
  let ferris = null; // 대관람차 (천천히 회전, 곤돌라는 늘 똑바로)
  let modelRoot = null, sunParts = []; // 클릭 가림 검사용 모델 / Blender로 만든 노을 해
  // 앉기 · 관람차 탑승 (Blender s32_sit_ride.py: 앉을 자리 좌표 + 탑승 객실 + 탑승 카메라 모션)
  let seatPts = [], ridePath = null, sitting = null, ride = null, ferrisAng = 0, rideCabin = null;
  fetch('assets/theme2/sit-points-v2.json').then((r) => r.json()).then((j) => { seatPts = j.seats || []; }).catch(() => {});
  fetch('assets/theme2/ferris-ride-v1.json').then((r) => r.json()).then((j) => { ridePath = j; }).catch(() => {});
  const FERRIS_C = { x: 28.31, z: -23.57 }, RIDE_TIME = 48;
  // 등대 안에서 카메라와 내 캐릭터 사이를 가리는 계단·발코니는 캐릭터 둘레만 비쳐 보이게 (가림 구멍)
  const holeU = { uHoleOn: { value: 0 }, uHolePC: { value: new T.Vector2(0.5, 0.5) }, uHolePD: { value: 4 }, uHoleR: { value: 0.27 }, uHoleY: { value: 99 }, uHoleRes: { value: new T.Vector2(1, 1) }, uCab: { value: new T.Vector4(0, -1e9, 0, 0) } };
  const patchHole = (m) => {
    if (!m || m.userData.lhHole || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) return;
    m.userData.lhHole = true;
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null; // 앞서 붙인 셰이더(나무 · 바위 결 등)는 프로그램 키를 따로 (2026-12-22)
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r);
      Object.assign(sh.uniforms, holeU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLhW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 lw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n lw = instanceMatrix * lw;\n#endif\n lw = modelMatrix * lw; vLhW = lw.xyz; }');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uHoleOn, uHolePD, uHoleR, uHoleY;\nuniform vec2 uHolePC, uHoleRes;\nuniform vec4 uCab;\nvarying vec3 vLhW;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if (uCab.w > 0.5 && length(vLhW.xz - uCab.xz) < 1.22 && vLhW.y > uCab.y - 2.6 && vLhW.y < uCab.y + 0.05) discard;   // 관람차 탑승 객실 안으로 들어온 바퀴 테두리·살은 그리지 않음
if (uHoleOn > 0.5) {
  float vd = vViewPosition.z;
  vec2 sp = gl_FragCoord.xy / uHoleRes;
  vec2 dd = (sp - uHolePC) * vec2(uHoleRes.x / uHoleRes.y, 1.0);
  float inC = 1.0 - smoothstep(uHoleR * 0.7, uHoleR, length(dd));
  float cut = inC * step(vd, uHolePD - 1.1);
  cut = max(cut, 1.05 * step(uHoleY, vLhW.y) * step(vd, uHolePD - 0.3));   // 카메라와 캐릭터 사이 머리 위 계단·발코니
  if (vd < 0.75) cut = 2.0;
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  if (ign < cut * 0.86) discard;
}`);
    };
    m.customProgramCacheKey = () => 'lhHole3' + (prevKey ? '|' + prevKey() : '');
    m.needsUpdate = true;
  };
  const holeTmp = new T.Vector3(), holeRes = new T.Vector2();
  // 해 방향 (해가 지는 쪽, 고도 약 12°) → 길게 늘어진 노을 그림자
  const SUN_SHADOW_DIR = new T.Vector3(-0.44, 0.36, -0.9).normalize();
  const SHADOW_HALF = window.innerWidth < 900 ? 34 : 46;
  const seatMap = [];
  const view = { yaw: 0, pitch: 0.26, radius: 80, ty: 16 };
  const goal = { ...view };
  let focusLevel = -1;
  let selected = -1;
  // 걷기 모드 (1층처럼 내 캐릭터 뒤에서 따라가는 시점)
  let mode = 'walk';
  const SPAWN = { x: 0, y: 0, z: 34.13 };
  const player = { ...SPAWN };
  if (/[?&]lhdev=1\b/.test(location.search)) window.__lhDev = { pos: () => ({ x: +player.x.toFixed(2), y: +player.y.toFixed(3), z: +player.z.toFixed(2) }), tp: (x, z) => { player.x = x; player.z = z; }, h: (x, z) => hmAt(x, z), blocked: (x, z, y) => blocked(x, z, y), surf: (x, z, y) => surfaceAt(x, z, y), floorY: (l) => floorY(l), coll: (x, z, y) => collHit(x, z, y), shot: (pos, look, fov = 50) => { const c = new T.PerspectiveCamera(fov, renderer.domElement.width / renderer.domElement.height, 0.1, 3000); c.position.set(...pos); c.lookAt(...look); pawSky?.face(c); renderer.render(scene, c); return renderer.domElement.toDataURL('image/jpeg', 0.85); } }; // 테스트 전용 (주소에 ?lhdev=1일 때만)
  const walk = { yaw: 0, pitch: 0, dist: 3.7 };
  let camInit = false;
  const camPos = new T.Vector3();
  const walkGoal = { ...walk };
  const keysDown = new Set();
  let shift = false, visitor = null, playerTag = null;
  let palace = null, palaceOn = false; let usa = null, usaOn = false; let china = null, chinaOn = false; // 테마5 만리장성 (엘리베이터 5F, 2026-12-10)
  let sg = null, sgOn = false; // 테마7 싱가포르 명소 정원 (엘리베이터 테마7, 2026-12-13)
  let ind = null, inOn = false; // 테마8 인도 명소 정원 (엘리베이터 테마8, 2026-12-13)
  let japan = null, japanOn = false; // 테마6 일본 명소 성곽 (엘리베이터 6F, 2026-12-11)
  let GH = null; // 등대 섬 별빛 추모관 7곳 (build 때 만듦)
  let LX = null, lxT0 = null, SHX = null; // 등대 섬 체험 3곳 (lighthouse-exp.js, 입장 4초 뒤 만듦)
  const lhLang = () => { try { return Math.max(0, ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
  function lxDone() { // 체험 하나를 마치면 가장 가까운 추모관 문 안내 (번호는 보여 주지 않음)
    let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.LH) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
    if (best && bd < 140) setTimeout(() => notify(lhLang() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `🏮 가까운 곳에 ${best.ko} 기억의 정원이 있어요. 아이 자리를 마련해 보세요.`), 2600);
  }
  // 선착순 채널 (2026-12-21): 지금 테마의 자리 접두로 서버 채널에 들어감 (1,000명 단위). 서버 경로가 없으면 offline → 표시 안 함. 자리 번호·판매는 채널과 상관없음.
  {
    const PFX = { 1: 'T2', 2: 'LH', 3: 'T3', 4: 'PT', 5: 'CN', 6: 'JP', 7: 'SG', 8: 'IN' }, chans = {};
    const badge = document.createElement('div'); badge.id = 'pswChannel'; badge.setAttribute('aria-live', 'polite');
    badge.style.cssText = 'position:fixed;top:18px;right:232px;z-index:41;display:none;padding:6px 12px;border-radius:999px;background:rgba(20,24,48,.72);color:#ffe9b0;font:700 12px system-ui;border:1px solid rgba(232,200,120,.5);pointer-events:none';
    if (innerWidth < 760) Object.assign(badge.style, { top: '58px', right: '12px' }); // 폰: 사업자 정보 · 마이페이지 버튼 아래
    document.body.append(badge);
    let curP = null;
    const show = (s) => { if (s.prefix !== curP) return; badge.style.display = s.offline ? 'none' : 'block'; badge.textContent = `${['채널', 'Channel', 'チャンネル', '频道', '頻道', 'Canal', 'Canal', 'Kanal', 'Kênh'][lhLang()]} ${s.channel}` + (s.size != null ? ` · ${Number(s.size).toLocaleString()}/${Number(s.capacity).toLocaleString()}명` : ''); };
    setInterval(() => {
      const th = inOn ? 8 : sgOn ? 7 : japanOn ? 6 : chinaOn ? 5 : usaOn ? 4 : palaceOn ? 3 : active ? 2 : 1, p = PFX[th];
      if (p === curP) return;
      if (curP) chans[curP]?.stop();
      curP = p; badge.style.display = 'none';
      import('./theme-channel.js?v=20261223sw1').then(({ createThemeChannel }) => { if (curP !== p) return; (chans[p] ??= createThemeChannel({ prefix: p, onChange: show })).start(); }).catch((e) => console.warn('[channel]', e));
    }, 1000);
  }
   // 테마4 백악관 광장 (엘리베이터 4F, 2026-12-09) // 테마3 궁궐 마당 (엘리베이터 3F)
  const boardFaces = [];
  const buildingHits = [];
  const interiorHits = [];
  let inside = null, interiorLoaded = false, interiorLoading = false, makeNameTag = null;
  let lobbyStaff = null, deskStaff = null, shopStaff = null, staffWelcomed2 = false;
  const STAFF_HEIGHT = 1.65 * 0.9; // 1층 안내 직원과 같은 키
  function guide() { lobbyStaff?.nod?.(); deskStaff?.nod?.(); openGuide(); }
  // Blender 글자 메시(안내데스크·추억 공방·나가기)는 언어가 안 바뀌므로, 같은 자리에 언어별로 다시 그리는 판을 놓음
  const SIGN_FONT = '"Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans SC","Noto Sans TC","Microsoft YaHei",system-ui,sans-serif';
  function makeTextSign(o, ko, color = '#f3d495') {
    o.geometry.computeBoundingBox();
    const bb = o.geometry.boundingBox, size = bb.getSize(new T.Vector3()), c = bb.getCenter(new T.Vector3());
    const w = Math.max(size.x, 0.3) * 1.25, h = Math.max(size.z, 0.12) * 1.45;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(96, Math.min(512, Math.round(1024 * h / w)));
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const geo = new T.PlaneGeometry(w, h); geo.rotateX(-Math.PI / 2);
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(o.matrixWorld).multiply(new T.Matrix4().makeTranslation(c.x, bb.max.y + 0.008, c.z));
    mesh.renderOrder = 4; mesh.name = 'TextSign:' + ko;
    const draw = () => {
      // (2026-12-22 태현님 요청 '테마마다 표지판을 그 테마만의 분위기로 고급스럽게') 등대 서고 = 신고전 건물: 마호가니 판 + 금 테 2줄 + 네 귀 금 마름모 + 금박 세리프 글자(새김 그림자)
      const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#3d2619'); bg.addColorStop(0.5, '#26160e'); bg.addColorStop(1, '#170d08'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const gold = g.createLinearGradient(0, 0, 0, H); gold.addColorStop(0, '#f8e3a0'); gold.addColorStop(0.5, '#c9973e'); gold.addColorStop(1, '#f0cf78');
      const b = Math.max(6, H * 0.05), i2 = b * 2.6; g.strokeStyle = gold; g.lineWidth = b; g.strokeRect(b / 2 + 2, b / 2 + 2, W - b - 4, H - b - 4); g.lineWidth = Math.max(2, b * 0.3); g.strokeRect(i2, i2, W - i2 * 2, H - i2 * 2);
      g.fillStyle = gold; for (const [x, y] of [[i2, i2], [W - i2, i2], [i2, H - i2], [W - i2, H - i2]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-b * 0.9, -b * 0.9, b * 1.8, b * 1.8); g.restore(); }
      const text = trX(ko), fam = 'Georgia,"Noto Serif KR","Nanum Myeongjo","Noto Serif JP","Noto Serif SC",' + SIGN_FONT; let fs = Math.round(H * 0.6);
      do { g.font = '700 ' + fs + 'px ' + fam; fs -= 4; } while (g.measureText(text).width > W * 0.8 && fs > 18);
      fs += 4; g.textAlign = 'center'; g.textBaseline = 'middle'; const ty = H / 2 + fs * 0.04;
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(text, W / 2 + 3, ty + 4);
      const gr = g.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2); gr.addColorStop(0, '#fff1c8'); gr.addColorStop(0.55, color); gr.addColorStop(1, '#b8873f');
      g.fillStyle = gr; g.fillText(text, W / 2, ty);
      tex.needsUpdate = true;
    };
    onLangRedraw(draw);
    return mesh;
  }
  const readNickname = () => { try { return localStorage.getItem('petstarway_player_nickname_v1') || trX('별빛 보호자'); } catch { return trX('별빛 보호자'); } };
  const npcs = [];

  // ---------- 별빛 엘리베이터 (2027-01-01 대표 지시: 등대 안 계단 대신, 시안 1 '황동 유리 원통', 똑바로 선 일자 원통) ----------
  // 나만 보이는 개인 엘리베이터: 화면마다 내 칸 1대만 그림(다른 손님의 칸 · 아바타는 그리지 않음) → 50명이 함께 타도 각자 자기만 보임.
  // 자리: 앞쪽 트인 곳 오른쪽 끝(0번 벽 앞 모서리 옆). 1층 벤치 사이 빈 곳이고, 맨 위 발코니에도 닿지 않음. 층마다 다리로 0번 벽 발코니와 이음.
  // 좌표는 등대 기준, 등대섬 9곳은 isleMatrix 로 옮김.
  const capMats = {};
  const CAP_SR = 0.85, CAP_X = Math.sin(70 * Math.PI / 180) * 4.5, CAP_Z = Math.cos(70 * Math.PI / 180) * 4.5; // 유리 원통 반지름 · 가운데 (2027-01-01 대표 '그래픽 겹치지 않게, 바깥 크기는 기존처럼' → 처음 크기. 1층 벤치 · 위층 발코니 어디에도 닿지 않음)
  const CAP_T = -CAP_Z, CAP_D1 = CAP_X + CAP_SR - 0.05, CAP_BW = 0.6;   // 0번 벽 좌표(t, 다리 시작 d, 다리 반폭)
  const capFloor = (l) => (l ? floorY(l) : BASE_Y + 0.05);
  const cap = { y: BASE_Y + 0.05, want: 0, ride: null, I: null, g: null, ui: null, near: false, tw: [], fp: false, bob: 0, shake: 0 };
  function capBridgeY(x, z, curY) { // 층마다 엘리베이터 ~ 발코니 다리 위 높이 (없으면 -1e9)
    const [d, t] = octProj(x, z, 0);
    if (Math.abs(t - CAP_T) > CAP_BW || d < CAP_D1 - 0.05) return -1e9;
    let best = -1e9;
    for (let l = 1; l < LEVELS; l++) { const y = floorY(l); if (d <= octA(l) - OCT_D + 0.05 && y <= curY + 0.8 && y > best) best = y; }
    return best;
  }
  function capCut10(o) { // 10층(맨 위) 0번 벽 안쪽 난간은 엘리베이터 다리 자리라 지우고, 아래층처럼 다리 자리를 비운 난간으로 다시 놓음
    const g = o.geometry; if (!g.index || g.userData.capCut) return; g.userData.capCut = true;
    const p = g.attributes.position, ix = g.index.array, keep = [], v = new T.Vector3(), c = new T.Vector3(), y0 = floorY(LEVELS - 1), e = octA(LEVELS - 1) - OCT_D, h = octHalf(LEVELS - 1);
    for (let i = 0; i < ix.length; i += 3) {
      c.set(0, 0, 0); for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(p, ix[i + k]).applyMatrix4(o.matrixWorld)); c.multiplyScalar(1 / 3);
      const [d, t] = octProj(c.x, c.z, 0);
      if (!(c.y > y0 && c.y < y0 + 1.3 && octWall(angN(c.x, c.z)) === 0 && d < e + 0.25 && Math.abs(t) < h - 0.06)) keep.push(ix[i], ix[i + 1], ix[i + 2]);
    }
    g.setIndex(keep);
  }
  function capBuild() { // 주변 크림 벽 · 나무 난간 · 금빛 장식과 어울리게
    const M = {
      wood: capMats.Wood || new T.MeshStandardMaterial({ color: 0x9a6440, roughness: 0.6 }),
      dark: capMats.WoodDark || new T.MeshStandardMaterial({ color: 0x5a3a26, roughness: 0.6 }),
      trim: capMats.Trim || new T.MeshStandardMaterial({ color: 0xf3e6e4, roughness: 0.7 }),
      gold: new T.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.8, roughness: 0.32, emissive: 0x3a2a08, emissiveIntensity: 0.35 }),
      glass: new T.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }),
    };
    const L = { wood: [], dark: [], trim: [], gold: [], post: [] }, R = [], up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), one = new T.Vector3();
    const box = (k, x, y, z, sx, sy, sz, ry = 0) => L[k].push(new T.Matrix4().compose(new T.Vector3(x, y, z), q.setFromAxisAngle(up, ry), one.set(sx, sy, sz)));
    const y0 = BASE_Y, y1 = floorY(LEVELS - 1) + 2.85, SR = CAP_SR, H = y1 - y0;
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; box('post', CAP_X + Math.cos(a) * SR, y0 + H / 2, CAP_Z + Math.sin(a) * SR, 0.045, H, 0.045); } // 황동 기둥 8개 (칸 안 1인칭일 때는 숨김: 앞이 잘 보이게)
    for (let l = 0; l < LEVELS; l++) R.push([capFloor(l) + 0.02, SR + 0.02, 0.05]);                 // 층마다 황동 테
    R.push([y0 + 0.2, SR + 0.14, 0.06], [y1 - 0.05, SR + 0.1, 0.08]);                               // 1층 받침 · 맨 위 천장 테
    const W = (d, t) => [d, -t];                                                                      // 0번 벽 좌표 → x, z
    const rail = (fy, [x0, z0], [x1, z1]) => { // 기존 발코니와 같은 나무 난간 (윗손잡이 · 아랫살 · 난간살 · 끝기둥)
      const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.15) return;
      const ry = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      box('wood', mx, fy + 0.99, mz, len + 0.06, 0.06, 0.08, ry); box('wood', mx, fy + 0.22, mz, len, 0.04, 0.05, ry);
      const n = Math.max(1, Math.round(len / 0.19));
      for (let i = 1; i < n; i++) box('dark', x0 + (x1 - x0) * i / n, fy + 0.6, z0 + (z1 - z0) * i / n, 0.035, 0.76, 0.035);
      for (const [x, z] of [[x0, z0], [x1, z1]]) box('wood', x, fy + 0.52, z, 0.09, 1.04, 0.09);
    };
    const pt1 = (d, t) => { const c = OCT_C[1]; return [d * Math.sin(c) + t * Math.cos(c), d * Math.cos(c) - t * Math.sin(c)]; };
    for (let l = 1; l < LEVELS; l++) {
      const fy = floorY(l), e = octA(l) - OCT_D, h = octHalf(l), ed = e + 0.04, g0 = CAP_T - CAP_BW, g1 = CAP_T + CAP_BW;
      rail(fy, W(ed, -h), W(ed, g0)); rail(fy, W(ed, g1), W(ed, h));                                 // 0번 벽: 다리 자리만 비움
      if (l < LEVELS - 1) rail(fy, pt1(ed, -h), pt1(ed, 1.27 + (l - 1) * 0.1325));                   // 1번 벽: 옛 계단참 자리 (기존 난간이 시작하는 곳까지)
      const bl = e - CAP_D1 + 0.06, bx = (e + CAP_D1) / 2;                                           // 다리: 크림 돌판 + 양옆 나무 난간
      if (bl < 0.1) continue;                                                                          // 맨 위층: 원통이 발코니에 바로 붙어 다리 없음
      box('trim', bx, fy - 0.08, CAP_Z, bl, 0.16, CAP_BW * 2);
      for (const s of [-1, 1]) rail(fy, W(CAP_D1 + 0.12, CAP_T + s * (CAP_BW - 0.04)), W(e, CAP_T + s * (CAP_BW - 0.04)));
    }
    const towers = [new T.Matrix4(), ...ISLES.map((I) => isleMatrix(T, I))], tmp = new T.Matrix4();
    const inst = (geo, mat, list, name) => { const im = new T.InstancedMesh(geo, mat, list.length * towers.length); let n = 0; for (const Wm of towers) for (const m of list) im.setMatrixAt(n++, tmp.multiplyMatrices(Wm, m)); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; im.name = name; scene.add(im); return im; };
    for (const k of Object.keys(L)) { const im = inst(new T.BoxGeometry(1, 1, 1), M[k === 'post' ? 'gold' : k], L[k], 'lh-elev-' + k); if (k === 'post') cap.posts = im; }
    for (const t of [...new Set(R.map((r) => r[2]))]) { // 테: 굵기별로 한 묶음
      const g2 = new T.TorusGeometry(1, t / (SR + 0.05), 8, 48); g2.rotateX(Math.PI / 2);
      inst(g2, M.gold, R.filter((r) => r[2] === t).map(([y, r]) => new T.Matrix4().compose(new T.Vector3(CAP_X, y, CAP_Z), new T.Quaternion(), new T.Vector3(r, r, r))), 'lh-elev-ring');
    }
    inst(new T.CylinderGeometry(SR + 0.22, SR + 0.3, 0.2, 48), M.trim, [new T.Matrix4().makeTranslation(CAP_X, y0 + 0.1, CAP_Z), new T.Matrix4().makeTranslation(CAP_X, y1 + 0.1, CAP_Z)], 'lh-elev-base'); // 둥근 크림 돌 받침 · 천장 테
    const gm = inst(new T.CylinderGeometry(SR, SR, H, 48, 1, true), M.glass, [new T.Matrix4().makeTranslation(CAP_X, y0 + H / 2, CAP_Z)], 'lh-elev-glass'); gm.receiveShadow = false; gm.renderOrder = 2; // 유리 원통
    // 움직이는 칸 (나만 보임): 황동 바닥 · 천장 + 나무 손잡이 + 뒤쪽 기둥 3개 + 따뜻한 등
    const g = new T.Group(); g.name = 'lh-elevator-car'; g.matrixAutoUpdate = false;
    const add = (geo, mat, y) => { const o = new T.Mesh(geo, mat); o.position.y = y; g.add(o); return o; };
    const CR = SR - 0.07;
    add(new T.CylinderGeometry(CR, CR, 0.12, 40), M.gold, 0.08); add(new T.CylinderGeometry(CR - 0.05, CR - 0.25, 0.18, 40), M.trim, -0.07);
    add(new T.CylinderGeometry(CR, CR, 0.1, 40), M.gold, 2.45); add(new T.SphereGeometry(0.13, 14, 8), new T.MeshBasicMaterial({ color: 0xffe2a6 }), 2.33);
    const hr = add(new T.TorusGeometry(CR - 0.08, 0.03, 8, 40, Math.PI * 1.55), M.wood, 0.95); hr.rotation.set(Math.PI / 2, 0, Math.PI * 0.225);
    cap.carPosts = []; for (const a of [2.1, Math.PI, 4.18]) { const o = add(new T.CylinderGeometry(0.03, 0.03, 2.35, 8), M.gold, 1.26); o.position.x = Math.cos(a) * (CR - 0.05); o.position.z = Math.sin(a) * (CR - 0.05); cap.carPosts.push(o); }
    // 칸 문 (문 쪽 +x, 유리 두 짝 + 황동 테): 열림 k 0~1 → 양옆으로 돌아 열림
    const doorG = (s) => { const d = new T.Group(); const a0 = s < 0 ? Math.PI / 2 - 0.7 : Math.PI / 2;
      const gl = new T.Mesh(new T.CylinderGeometry(CR - 0.02, CR - 0.02, 2.26, 16, 1, true, a0, 0.7), M.glass); gl.position.y = 1.27; d.add(gl);
      for (const y of [0.16, 2.38]) { const tr = new T.Mesh(new T.TorusGeometry(CR - 0.02, 0.018, 6, 12, 0.7), M.gold); tr.rotation.set(-Math.PI / 2, 0, a0 - Math.PI / 2); tr.position.y = y; d.add(tr); }
      g.add(d); return d; };
    const doors = [doorG(-1), doorG(1)];
    // 1인칭 전용 문틀 2개: 칸 안에서는 바깥 기둥을 숨기고 이것만 남겨 앞이 트이게
    cap.fpPosts = []; for (const a of [Math.PI / 2 - 0.7, Math.PI / 2 + 0.7]) { const o = add(new T.CylinderGeometry(0.022, 0.022, 2.3, 8), M.gold, 1.27); o.position.x = Math.sin(a) * (CR - 0.03); o.position.z = Math.cos(a) * (CR - 0.03); o.visible = false; cap.fpPosts.push(o); }
    cap.door = (k) => { doors[0].rotation.y = -0.78 * k; doors[1].rotation.y = 0.78 * k; };
    cap.door(1);
    // 층 표시 (문 위 안쪽): 층 이름 + 화살표
    const ic = document.createElement('canvas'); ic.width = 512; ic.height = 128; const itx = new T.CanvasTexture(ic); itx.colorSpace = T.SRGBColorSpace;
    cap.ind = (l, dir) => {
      const x = ic.getContext('2d'), w = 512, h = 128; x.fillStyle = '#1b120c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b36a'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#ffe2a6'; x.shadowColor = 'rgba(255,190,90,.9)'; x.shadowBlur = 14;
      if (dir) { x.beginPath(); const ax = 64, ay = h / 2; if (dir > 0) { x.moveTo(ax, ay - 26); x.lineTo(ax + 22, ay + 10); x.lineTo(ax - 22, ay + 10); } else { x.moveTo(ax, ay + 26); x.lineTo(ax + 22, ay - 10); x.lineTo(ax - 22, ay - 10); } x.fill(); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 60px ${SIGN_FONT}`; x.fillText(capName(l), w / 2 + 24, h / 2 + 3); x.shadowBlur = 0; itx.needsUpdate = true;
    };
    { const p = new T.Mesh(new T.PlaneGeometry(0.46, 0.115), new T.MeshBasicMaterial({ map: itx, toneMapped: false })); p.position.set(CR - 0.1, 2.24, 0); p.rotation.y = -Math.PI / 2; g.add(p); }
    scene.add(g); cap.g = g;
    // 화면: 엘리베이터 앞 = 타기 · 안 = 층 버튼 + 내리기 (중국 테마 승강기와 같은 흐름)
    const ui = document.createElement('div'); ui.id = 'lhCap'; document.body.appendChild(ui); cap.ui = ui;
    const fd = document.createElement('div'); fd.id = 'lhCapFade'; document.body.appendChild(fd); cap.fade = fd;
    const cs = document.createElement('style');
    cs.textContent = '#lhCap{position:fixed;right:14px;top:44%;transform:translateY(-50%);z-index:30;display:none;flex-direction:column;gap:6px;width:172px;padding:10px;border-radius:16px;background:rgba(58,36,52,.84);border:1px solid rgba(216,179,106,.7);color:#fff3e4;backdrop-filter:blur(8px);font-family:inherit}#lhCap.is-on{display:flex}#lhCap b{font-size:14px;text-align:center}#lhCap small{font-size:11px;opacity:.8;text-align:center;line-height:1.35}#lhCap .g{display:grid;grid-template-columns:1fr 1fr;gap:6px}#lhCap button{border:1px solid rgba(216,179,106,.6);background:rgba(35,22,30,.6);color:#fff3e4;border-radius:10px;padding:8px 2px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}#lhCap button.on{background:#d8b36a;color:#3a2434;cursor:default}#lhCap button.go{background:#d8b36a;color:#3a2434;padding:10px 4px;font-size:13px}#lhCap button:disabled{opacity:.55;cursor:default}#lhCap button.on:disabled{opacity:1}#lhCapFade{position:fixed;inset:0;background:#0a0604;opacity:0;pointer-events:none;z-index:2147482900;transition:opacity .35s ease}@media (max-width:700px){#lhCap{width:150px;right:8px;top:40%;z-index:40}#lhCap button{padding:7px 2px}#lhCap.in-car{top:auto;bottom:calc(86px + env(safe-area-inset-bottom));left:8px;right:8px;width:auto;transform:none}#lhCap.in-car .g{grid-template-columns:repeat(5,1fr)}}';
    document.head.appendChild(cs);
    const draw = () => {
      const r = cap.ride, inCar = r && r.phase === 'wait', moving = r && r.phase === 'move';
      ui.classList.toggle('in-car', !!r); // 폰: 칸 안에서는 층 버튼을 아래로 (층 표시를 가리지 않게)
      if (!r) ui.innerHTML = `<b>${trX('별빛 엘리베이터')}</b><small>${trX('나만 보이는 개인 엘리베이터예요')}</small><button type="button" class="go" data-go="1">🛗 ${trX('타기')}</button>`;
      else ui.innerHTML = `<b>${moving ? capName(r.to) + ' · ' + trX('가는 중…') : inCar ? '🛗 ' + trX('가실 층을 눌러 주세요') : trX('별빛 엘리베이터')}</b><div class="g">${Array.from({ length: LEVELS }, (_, l) => `<button type="button" data-l="${l}" class="${l === (moving ? r.to : cap.want) ? 'on' : ''}" ${inCar && l !== cap.want ? '' : 'disabled'}>${capName(l)}</button>`).join('')}</div><button type="button" data-l="${cap.want}" ${inCar ? '' : 'disabled'}>🚪 ${trX('내리기')}</button>`;
    };
    ui.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.go) capBoard(); else if (b.dataset.l != null) cap.pick?.(Number(b.dataset.l)); });
    cap.draw = draw; draw(); onLangRedraw(() => { draw(); cap.ind(cap.want, 0); }); cap.ind(0, 0);
  }
  const capName = (l) => (l ? trX('서가') + ' ' + String(l + 1).padStart(2, '0') : trX('1층 입구'));
  const capPut = (lx, lz) => (cap.I ? isleWorld(cap.I, lx, lz) : [lx, lz]);
  const capEase = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
  const capTween = (d, fn) => new Promise((res) => cap.tw.push({ t: 0, d: Math.max(0.001, d), fn, res }));
  const capSleep = (d) => capTween(d, () => {});
  const capFade = (on, d = 0.32) => { cap.fade.style.transition = `opacity ${d}s ease`; cap.fade.style.opacity = on ? '1' : '0'; return capSleep(d + 0.02); };
  function capHud(on) { // 1인칭 동안 다른 화면 글자를 잠시 숨김 (중국 테마 승강기와 같음)
    if (on) { cap.hid = []; for (const el of document.body.children) { if (el === cap.ui || el === cap.fade || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.contains(renderer.domElement)) continue; if (getComputedStyle(el).visibility === 'hidden') continue; cap.hid.push([el, el.style.visibility]); el.style.visibility = 'hidden'; } }
    else if (cap.hid) { for (const [el, v] of cap.hid) el.style.visibility = v; cap.hid = null; }
  }
  function capAudio() { if (globalThis.__petstarwayMuted) return null; try { if (!cap.au) { const A = window.AudioContext || window.webkitAudioContext; cap.au = A ? new A() : null; } if (cap.au?.state === 'suspended') cap.au.resume(); } catch { cap.au = null; } return cap.au; }
  function capDing() { const a = capAudio(); if (!a) return; const t = a.currentTime; for (const [f, dt] of [[1318.5, 0], [1046.5, 0.42]]) { const o = a.createOscillator(), gn = a.createGain(); o.type = 'sine'; o.frequency.value = f; gn.gain.setValueAtTime(0, t + dt); gn.gain.linearRampToValueAtTime(0.08, t + dt + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + dt + 1.2); o.connect(gn).connect(a.destination); o.start(t + dt); o.stop(t + dt + 1.3); } }
  function capHum(on) { const a = capAudio(); if (!a && on) return; const t = a?.currentTime || 0;
    if (on && !cap.hum) { const o = a.createOscillator(), f = a.createBiquadFilter(), gn = a.createGain(); o.type = 'sawtooth'; o.frequency.value = 52; f.type = 'lowpass'; f.frequency.value = 220; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.035, t + 0.6); o.connect(f).connect(gn).connect(a.destination); o.start(t); cap.hum = { o, gn }; }
    else if (!on && cap.hum) { const h = cap.hum; cap.hum = null; try { const tt = h.o.context.currentTime; h.gn.gain.cancelScheduledValues(tt); h.gn.gain.setValueAtTime(h.gn.gain.value, tt); h.gn.gain.linearRampToValueAtTime(0, tt + 0.5); h.o.stop(tt + 0.6); } catch {} } }
  function capView(fp) { cap.fp = fp; if (cap.posts) cap.posts.visible = !fp; for (const o of cap.carPosts || []) o.visible = !fp; for (const o of cap.fpPosts || []) o.visible = fp; capHud(fp); } // 1인칭 켜고 끄기
  function capEnd() { // 끝 · 중단: 1인칭 · 화면 · 소리 원래대로
    cap.tw.forEach((w) => w.res()); cap.tw = []; capView(false); capHum(false); cap.bob = cap.shake = 0; cap.pick = null; cap.ride = null;
    cap.fade.style.transition = 'opacity .35s ease'; cap.fade.style.opacity = '0'; cap.draw();
  }
  async function capBoard() { // 1) 걸어 들어감 → 2) 어두워졌다가 칸 안 1인칭 · 문 닫힘 → 3) 층 고르기 → 4) 흔들림 · 층 표시 · 도착 종 → 5) 문 열림 · 걸어 나옴
    if (cap.ride || !cap.near) return;
    if (sitting) standUp();
    const here = isleLocal(player.x, player.z), sx = here ? here.lx : player.x, sz = here ? here.lz : player.z, y0 = cap.y;
    const r = cap.ride = { phase: 'in', to: cap.want, px: null, pz: null, yaw0: input.yaw, p0: input.pitch };
    const at = (x, z, y) => { [player.x, player.z] = capPut(x, z); player.y = y; r.px = player.x; r.pz = player.z; };
    cap.draw(); cap.door(1);
    const bx = CAP_X - 0.28, tA = 0.35 + Math.hypot(bx - sx, CAP_Z - sz) / 1.5;
    await capTween(tA, (k) => at(sx + (bx - sx) * k, sz + (CAP_Z - sz) * k, y0 + 0.19 * k)); if (cap.ride !== r) return;
    await capTween(0.35, (k) => at(bx + (CAP_X - bx) * k, CAP_Z, y0 + 0.19)); if (cap.ride !== r) return; // 한 걸음 앞으로: 문 쪽으로 돌아섬
    await capFade(true); if (cap.ride !== r) return;
    capView(true); r.yaw0 = input.yaw; r.p0 = input.pitch; cap.ind(cap.want, 0);
    await capFade(false, 0.45); if (cap.ride !== r) return;
    await capTween(1.0, (k) => cap.door(1 - k)); if (cap.ride !== r) return;
    let to = cap.want;
    for (;;) {
      r.phase = 'wait'; cap.draw();
      to = await new Promise((res) => { cap.pick = res; }); cap.pick = null; if (cap.ride !== r) return;
      if (to === cap.want) break;                                                                    // 내리기
      r.phase = 'move'; r.to = to; cap.draw(); await capSleep(0.35); if (cap.ride !== r) return;
      const from = cap.want, dir = Math.sign(to - from), n = Math.abs(to - from), per = 0.7, total = 0.8 + n * per, ya = cap.y, yb = capFloor(to); let last = from;
      capHum(true); cap.ind(from, dir);
      await capTween(total, (k, lin) => {
        cap.y = ya + (yb - ya) * k; at(CAP_X, CAP_Z, cap.y + 0.19);
        const fl = Math.max(0, Math.min(LEVELS - 1, Math.round((cap.y - BASE_Y) / LEVEL_H))); if (fl !== last) { last = fl; cap.ind(fl, dir); }
        const a = lin < 0.15 ? Math.sin((lin / 0.15) * Math.PI) : lin > 0.85 ? -Math.sin(((lin - 0.85) / 0.15) * Math.PI) : 0;
        cap.bob = -a * 0.035 * dir; cap.shake = lin > 0.05 && lin < 0.95 ? 0.0025 : 0;
      });
      capHum(false); cap.bob = cap.shake = 0; if (cap.ride !== r) return;
      cap.want = to; cap.y = yb; cap.ind(to, 0); capDing(); await capSleep(0.5); break;
    }
    if (cap.ride !== r) return;
    r.phase = 'out'; cap.draw();
    await capTween(1.0, (k) => cap.door(k)); await capSleep(0.15); if (cap.ride !== r) return;
    await capFade(true); if (cap.ride !== r) return;
    capView(false);
    const yaw = (cap.I ? cap.I.rot : 0) - Math.PI / 2; setLook(yaw + Math.PI, 0); camInit = false;          // 걸어 나가는 등 뒤에서 보는 카메라
    capFade(false, 0.45);
    const ex = to ? octA(to) - OCT_D + 0.5 : CAP_X + CAP_SR + 0.9, fy = capFloor(to);
    await capTween(0.3 + (ex - CAP_X) / 1.8, (k) => at(CAP_X + (ex - CAP_X) * k, CAP_Z, fy + 0.19 * Math.max(0, 1 - k * 3))); if (cap.ride !== r) return;
    at(ex, CAP_Z, fy); capEnd();
  }
  function capTick(dt) {
    if (!cap.g) return;
    { const r = cap.ride; if (r && r.px != null && Math.hypot(player.x - r.px, player.z - r.pz) > 0.5) capEnd(); } // 타는 중 다른 곳으로 순간이동하면 그만둠
    if (cap.tw.length) for (const w of cap.tw.slice()) { w.t = Math.min(w.d, w.t + dt); w.fn(capEase(w.t / w.d), w.t / w.d); if (w.t >= w.d) { cap.tw.splice(cap.tw.indexOf(w), 1); w.res(); } }
    const here = isleLocal(player.x, player.z), lx = here ? here.lx : player.x, lz = here ? here.lz : player.z;
    if (!cap.ride) {
      cap.I = here ? here.I : null;
      if (!inside && !GH?.inHall && player.y > -30 && Math.hypot(lx, lz) < radiusAt(player.y)) { // 내 엘리베이터는 내가 있는 층으로 와서 기다림
        const l = Math.max(0, Math.min(LEVELS - 1, Math.round((player.y - BASE_Y) / LEVEL_H)));
        if (Math.abs(player.y - capFloor(l)) < 0.4 && l !== cap.want) { cap.want = l; cap.ind(l, 0); }
      }
      const wy = capFloor(cap.want); cap.y += Math.max(-4 * dt, Math.min(4 * dt, wy - cap.y));
    }
    const m = new T.Matrix4().makeTranslation(CAP_X, cap.y, CAP_Z);
    if (cap.I) m.premultiply(isleMatrix(T, cap.I));
    cap.g.matrix.copy(m); cap.g.matrixWorldNeedsUpdate = true;
    const [bd, bt] = octProj(lx, lz, 0), onBr = Math.abs(bt - CAP_T) < CAP_BW + 0.3 && bd < octA(cap.want) - OCT_D + 1.2;
    const near = !!cap.ride || (!inside && !pick2.open && !GH?.inHall && player.y > -30 && Math.abs(cap.y - capFloor(cap.want)) < 0.05 && Math.abs(player.y - capFloor(cap.want)) < 0.4 && (Math.hypot(lx - CAP_X, lz - CAP_Z) < CAP_SR + 1.6 || (cap.want > 0 && onBr)));
    if (near !== cap.near) { cap.near = near; cap.ui.classList.toggle('is-on', near); }
  }
  function capCamera() { // 칸 안 1인칭: 문 쪽을 보고 서며, 끌면 둘러봄 (유리 너머로 등대 안이 지나감)
    const r = cap.ride, t = performance.now() * 0.001, sh = cap.shake;
    // 중국 테마처럼 칸 뒤쪽 한옆에 서서 문 · 층 표시를 비스듬히 봄
    const [exw, ezw] = capPut(CAP_X - 0.42, CAP_Z + 0.2), yaw = (cap.I ? cap.I.rot : 0) + Math.atan2(-1.12, 0.25) + (input.yaw - r.yaw0), p = T.MathUtils.clamp((camera.aspect < 1 ? -0.04 : 0.08) + input.pitch - r.p0, -0.7, 0.8);
    const ey = cap.y + 0.19 + 1.42 + cap.bob + Math.sin(t * 53) * sh;
    camera.position.set(exw + Math.sin(t * 37) * sh, ey, ezw);
    camera.lookAt(exw - Math.sin(yaw) * Math.cos(p) * 4, ey + Math.sin(p) * 4, ezw - Math.cos(yaw) * Math.cos(p) * 4);
    const a = camera.aspect, fov = a < 0.8 ? 86 : a < 1.2 ? 74 : 66; if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (playerTag) playerTag.visible = false;
  }

  // ---------- 걸을 수 있는 면 · 벽 충돌 ----------
  const angN = (x, z) => ((Math.atan2(x, z) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  function surfaceAt(x, z, curY) {
    if (GH?.inHall) return GH.MH.floorY;
    if (curY < -30) return ROOM_Y;
    const IL = isleLocal(x, z); if (IL) { x = IL.lx; z = IL.lz; } // 등대섬: 본섬 등대와 같은 받침 · 발코니 · 계단 식을 섬 좌표로
    const r = Math.hypot(x, z);
    let best = r < R_BOTTOM + 1.9 ? (r < radiusAt(BASE_Y) - 0.1 ? BASE_Y + 0.05 : 0.7) : 0.03;
    if (r >= R_BOTTOM + 1.9 && r < R_BOTTOM + 1.9 + 0.42 * 3) best = 0.7 - 0.175 * (1 + Math.floor((r - R_BOTTOM - 1.9) / 0.42)); // 받침 둘레 계단 3단 (Blender PlinthSteps)
    const tn = angN(x, z);
    if (tn >= WALL_A0 && tn <= WALL_A1) {
      const k = octWall(tn);
      const d = octProj(x, z, k)[0];
      for (let l = 1; l < LEVELS; l++) {
        const y = floorY(l), A = octA(l);
        if (d >= A - OCT_D && d <= A + 0.05 && y <= curY + 0.8 && y > best) best = y;   // 팔각 발코니
      }
    }
    best = Math.max(best, capBridgeY(x, z, curY));                                     // 엘리베이터 다리
    if (r > 13.2 && (!IL || r < 19.3)) { const h = hmAt(x, z); if (h > best && h <= curY + 0.5) best = h; } // 정자 바닥·계단 위 (등대섬: 받침 계단 · 광장 · 경계석 높이도 본섬 높이 지도 그대로)
    return best;
  }
  // 유리 진열장 8개 중심 (방 중심 기준 x, z) — Blender s33_workshop.py VITS와 같음
  const SHOP_VITRINES = [[-8.4, -3.4], [-5.0, -3.4], [-8.4, -0.2], [-5.0, -0.2], [-8.4, 3.0], [-5.0, 3.0], [4.6, 4.6], [8.4, 4.6]];
  function roomBlocked(x, z) {
    if (inside === 'desk') {
      const dx = x - ROOMS.desk.cx, dz = z - ROOMS.desk.cz, rr = Math.hypot(dx, dz);
      if (rr > 7.45 && !(Math.abs(dx) < 1.1 && dz > 0)) return true;
      if (rr > 8.3) return true;
      if (Math.abs(dx) < 2.5 && dz < -1.8) return true;                           // 곡선 안내 카운터
      if (dz < -3.2) return true;                                                  // 벽까지 이어진 카운터 (직원 공간)
      for (const sx of [-1, 1]) {
        if (Math.abs(dx - sx * 5.2) < 0.75 && Math.abs(dz - 1.2) < 1.5) return true; // 벨벳 벤치
        for (const pz of [2.7, -2.6]) if (Math.hypot(dx - sx * 5.6, dz - pz) < 0.75) return true; // 화분
      }
      return false;
    }
    if (inside === 'shop') {
      const dx = x - ROOMS.shop.cx, dz = z - ROOMS.shop.cz;
      if (Math.abs(dx) > 10.55) return true;
      if (dz < -6.45) return true;                                                // 뒷벽 진열장
      if (dz > 7.1 && !(Math.abs(dx) < 1.0)) return true;
      if (dz > 8.0) return true;
      for (const v of SHOP_VITRINES) if (Math.abs(dx - v[0]) < 1.25 && Math.abs(dz - v[1]) < 0.8) return true; // 유리 진열장
      if (Math.abs(dx) < 1.95 && Math.abs(dz - 0.6) < 1.05) return true;          // 작업대
      if (dx > 4.85 && dx < 6.4 && dz > -3.7 && dz < 0.5) return true;            // 주문 카운터
      if (Math.hypot(dx - 6.85, dz + 1.6) < 0.8) return true;                     // 공방 직원 받침
      return false;
    }
    return false;
  }
  // ---------- 올라설 수 있는 면 높이 지도: 정자 위로 올라서고, 계단은 한 단씩 오르는 느낌 ----------
  let hmap = null;
  fetch(HEIGHTMAP_URL).then((r) => r.json()).then((j) => {
    const n = j.n, a = new Uint8Array(n * n);
    for (const [row, runs] of Object.entries(j.rows)) { const jj = Number(row); for (const [i0, arr] of runs) for (let k = 0; k < arr.length; k++) a[jj * n + i0 + k] = Math.min(255, arr[k]); }
    hmap = { a, n, o: j.o, c: j.cell };
  }).catch(() => {});
  const hmAt = (x, z) => {
    if (!hmap) return 0;
    const i = Math.floor((x - hmap.o) / hmap.c), j = Math.floor((z - hmap.o) / hmap.c);
    if (i < 0 || j < 0 || i >= hmap.n || j >= hmap.n) return 0;
    return hmap.a[j * hmap.n + i] / 100;
  };
  // ---------- 오브젝트 충돌 지도 (Blender s25_collision.py) ----------
  let coll = null;
  fetch(COLLISION_URL).then((r) => r.json()).then((j) => {
    const dec = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
    coll = { cell: j.cell, l0: { o: j.l0.o, n: j.l0.n, b: dec(j.l0.b) }, up: { o: j.up.o, n: j.up.n, b: j.up.b.map(dec) } };
  }).catch((e) => console.warn('[theme2] collision map load failed', e));
  function collHit(x, z, y) {
    if (!coll) return false;
    const bx = x, by = -z; // three (x, z) → Blender (x, y)
    const lv = Math.max(0, Math.min(LEVELS - 1, Math.floor((y - BASE_Y + 0.6) / LEVEL_H)));
    const g = lv === 0 ? coll.l0 : coll.up, bits = lv === 0 ? coll.l0.b : coll.up.b[lv];
    const i = Math.floor((bx - g.o) / coll.cell), j = Math.floor((by - g.o) / coll.cell);
    if (i < 0 || j < 0 || i >= g.n || j >= g.n) return false;
    const k = j * g.n + i;
    return (bits[k >> 3] >> (k & 7)) & 1;
  }
  function npcHit(x, z, y) {
    for (const n of npcs) { if (n.px == null) continue; if (Math.abs(n.z.y() - y) < 1.2 && Math.hypot(x - n.px, z - n.pz) < 0.45) return true; }
    return false;
  }
  const oldFlight0 = (x, z) => { const [d, t] = octProj(x, z, 0); return Math.abs(t - flightTS(0)) < flightTm(0) + 0.4 && Math.abs(d - flightDc(0, t)) < OCT_SW / 2 + 0.4; };
  function blocked(x, z, y, forCam = false) {
    if (GH?.inHall) return GH.MH.blocked(x, z, y, forCam);
    if (!forCam && y > -30 && GH?.MH.outBlocked(x, z)) return true; // 기억의 정원 등불 묶음 · 표지 등
    if (y < -30) return roomBlocked(x, z);
    const bw = isleWalk(x, z); // 등대섬 다리 · 섬 땅 (lhx.js): 해안 밧줄 충돌 칸도 다리 폭만큼 열림
    if (!forCam && npcHit(x, z, y)) return true;
    const IL = isleLocal(x, z); // 등대섬 위: 섬 가장자리 · 입구 문 기둥만 따로 막고, 나머지는 본섬 등대와 같은 식(충돌 지도 포함)을 섬 좌표로
    if (IL) { if (!forCam && !bw) return true; x = IL.lx; z = IL.lz; }
    if (!forCam && (IL ? Math.hypot(x, z) < R_BOTTOM + 3.3 : !bw) && collHit(x, z, y) && !(y < BASE_Y + 1.6 && oldFlight0(x, z)) && !(capBridgeY(x, z, y) > 0)) return true; // 옛 계단 자리의 충돌 칸은 무시 (1층 바닥 · 엘리베이터 다리)
    if (!forCam && Math.hypot(x - CAP_X, z - CAP_Z) < CAP_SR + (y < BASE_Y + 1.6 ? 0.4 : 0.05)) return true; // 엘리베이터 유리 원통 (1층은 둘레 받침까지, 위층은 다리 · 맨 위 발코니 쪽)
    const r = Math.hypot(x, z);
    if (r > 40.73 && !bw && !(forCam && Math.hypot(player.x, player.z) > 40)) return true; // 섬 압축(v35) 후 가장자리 (다리 · 등대섬 위에서는 카메라가 바다 위로 나갈 수 있음)
    const tn = angN(x, z);
    const rw = radiusAt(y);
    if (tn >= WALL_A0 - 0.03 && tn <= WALL_A1 + 0.03 && r < rw + 1.25) {                 // 팔각 벽
      const lv = Math.max(0, Math.min(LEVELS - 1, Math.floor((y - BASE_Y + 0.3) / LEVEL_H)));
      if (octProj(x, z, octWall(tn))[0] > octA(lv) - 0.35) return true;
    }
    if (y < BASE_Y + 0.6 && r < 2.6) return true;
    if (IL) return false; // 건물 · 석판 · 체험 기둥은 본섬에만
    for (const b of BUILDINGS) {
      const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rotY), s = Math.sin(b.rotY);
      if (Math.abs(dx * c - dz * s) < b.w / 2 + 0.2 && Math.abs(dx * s + dz * c) < b.d / 2 + 0.2) return true;
    }
    for (const b of STONE_BOARDS) {
      const dx = x - b.cx, dz = z - b.cz, c = Math.cos(b.rotY), s = Math.sin(b.rotY);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < 2.35 && Math.abs(lz) < 0.75) return true;
    }
    if (!forCam && lhExpBlocked(x, z)) return true; // 체험: 바람 전화 부스
    if (!forCam && shoreExpBlocked(x, z)) return true; // 바닷가 체험: 풍경대 · 돌더미 · 그네 나무 · 망원경 · 연 말뚝
    return false;
  }
  function tryMove(nx, nz) {
    if (blocked(nx, nz, player.y + 0.2)) return false;
    { const L = isleLocal(nx, nz), hx = L ? L.lx : nx, hz = L ? L.lz : nz, hr = Math.hypot(hx, hz); if (player.y > -30 && hr > 13.2 && (!L || hr < 19.3) && hmAt(hx, hz) > player.y + 0.45) return false; } // 너무 높은 턱(화단·받침)은 벽처럼 — 계단으로 올라가야 함 (등대섬은 섬 좌표로)
    const sy = surfaceAt(nx, nz, player.y);
    if (sy < player.y - 0.5) return false; // 난간·계단 밖으로 떨어지지 않게 (계단 한 단 0.16m, 0.5m 넘게 낮은 곳으로는 못 내려감)
    player.x = nx; player.z = nz;
    return true;
  }

  // ---------- 오버레이 UI ----------
  const style = document.createElement('style');
  style.textContent = `
  #lhOverlay{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:30;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:none;font-family:inherit}
  #lhOverlay.is-on{display:flex}
  #lhOverlay .lh-title{pointer-events:auto;background:rgba(58,36,52,.72);color:#fff3e4;border:1px solid rgba(255,214,170,.55);border-radius:999px;padding:7px 16px;font-size:14px;font-weight:700;letter-spacing:-.01em;backdrop-filter:blur(8px)}
  #lhOverlay .lh-sub{font-size:12px;font-weight:500;opacity:.85;margin-left:8px}
  #lhLevels{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:30;display:none;flex-direction:column;gap:6px}
  #lhLevels.is-on{display:flex}
  #lhLevels button{min-width:92px;border:1px solid rgba(255,214,170,.6);background:rgba(58,36,52,.72);color:#fff3e4;border-radius:12px;padding:8px 10px;font-size:13px;font-weight:700;cursor:pointer;backdrop-filter:blur(8px)}
  #lhLevels .lh-level{font-size:12px;text-align:center;color:#ffe2bd;background:rgba(58,36,52,.6);border-radius:10px;padding:6px 8px;line-height:1.35}
  #lhSeatCard{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:31;display:none;min-width:260px;max-width:min(360px,92vw);background:rgba(34,38,62,.88);color:#f7f1e8;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:14px 16px;box-shadow:0 10px 30px rgba(10,12,30,.35);font-size:14px;backdrop-filter:blur(10px)}
  #lhSeatCard.is-on{display:block}
  #lhSeatCard .lh-row{display:flex;gap:12px;align-items:center}
  #lhSeatCard img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:#3a3f63}
  #lhSeatCard strong{display:block;font-size:15px}
  #lhSeatCard small{color:rgba(247,241,232,.7)}
  #lhSeatCard .lh-actions{display:flex;gap:8px;margin-top:12px}
  #lhSeatCard .lh-actions button{flex:1;border:0;border-radius:999px;padding:9px 10px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.12);color:#f7f1e8}
  #lhSeatCard .lh-actions button.lh-primary{background:#f3d9a4;color:#2a2d48}
  @media (max-width:700px){#lhSeatCard{bottom:150px}}
  `;
  document.head.append(style);
  // ---------- 1층 UI 테마를 2층 화면(카드·자리 선택·버튼)에도 그대로 ----------
  const themeStyle = document.createElement('style');
  themeStyle.textContent = `
  #lhSeatCard,#lhPicker,#slMySeats,#lhRideBar,.lh-enter-pill,#lhRoomBar button:not(.lh-main){background:var(--lh-ui-bg,rgba(34,38,62,.9))!important;color:var(--lh-ui-text,#f7f1e8)!important;border-color:var(--lh-ui-border,rgba(255,255,255,.14))!important;box-shadow:var(--lh-ui-shadow,0 10px 30px rgba(10,12,30,.35))!important}
  #lhPicker h2,#slMySeats h2,#lhSeatCard strong{color:var(--lh-ui-text,#fff)!important}
  #lhPicker .pk-sub,#lhPicker .pk-lbl,#lhPicker .pk-legend,#slMySeats .ms-sub,#slMySeats .ms-empty,#slMySeats .ms-seat small,#lhSeatCard small{color:var(--lh-ui-sub,rgba(247,241,232,.72))!important}
  #lhPicker .pk-box,#lhPicker .pk-legend,#slMySeats .ms-empty{background:var(--lh-ui-chip,rgba(255,255,255,.06))!important;border-color:var(--lh-ui-border,rgba(255,255,255,.1))!important}
  #lhPicker .pk-views button:not(.on),#lhPicker .pk-lv button:not(.on),#lhPicker .pk-wall button:not(.on),#lhPicker .pk-close,#lhSeatCard .lh-actions button:not(.lh-primary),#slMySeats .ms-seat,#slMySeats .ms-close{background:var(--lh-ui-chip,rgba(255,255,255,.1))!important;color:var(--lh-ui-text,#f6ecff)!important}
  #lhPicker .pk-grid button:not(.sel):not(.taken){color:var(--lh-ui-text,#dff7ec)!important}
  #lhPicker .pk-grid button.taken{color:var(--lh-ui-sub,#bfb2d6)!important}
  #lhPicker .pk-views button.on,#lhPicker .pk-lv button.on,#lhPicker .pk-wall button.on,#lhPicker .pk-grid button.sel,#lhSeatCard .lh-actions button.lh-primary,#slMySeats .ms-go,#slMySeats .ms-act,#lhRideBar button{background:var(--lh-ui-accent,linear-gradient(180deg,#f2bf72,#d99a4e))!important;color:var(--lh-ui-accent-text,#2b1a10)!important}`;
  document.head.append(themeStyle);
  function syncUiTheme() {
    const src = document.querySelector('body > footer');
    if (!src) return;
    const cs = getComputedStyle(src), btn = src.querySelector('button'), bcs = btn ? getComputedStyle(btn) : cs;
    const r = document.documentElement.style;
    const bg = (cs.backgroundImage && cs.backgroundImage !== 'none') ? cs.backgroundImage + ', ' + cs.backgroundColor : cs.backgroundColor;
    const text = bcs.color || cs.color;
    r.setProperty('--lh-ui-bg', bg);
    r.setProperty('--lh-ui-text', text);
    r.setProperty('--lh-ui-sub', 'color-mix(in srgb, ' + text + ' 72%, transparent)');
    r.setProperty('--lh-ui-chip', 'color-mix(in srgb, ' + text + ' 10%, transparent)');
    r.setProperty('--lh-ui-border', cs.borderTopColor && cs.borderTopWidth !== '0px' ? cs.borderTopColor : 'color-mix(in srgb, ' + text + ' 16%, transparent)');
    if (cs.boxShadow && cs.boxShadow !== 'none') r.setProperty('--lh-ui-shadow', cs.boxShadow);
    // 포인트 색: 커스텀 테마는 강조색, 프리셋은 기본 금빛
    const acc = getComputedStyle(document.documentElement).getPropertyValue('--sl-c-accent').trim();
    const accText = getComputedStyle(document.documentElement).getPropertyValue('--sl-c-accent-text').trim();
    if (document.body.dataset.uiTheme === 'custom' && acc) { r.setProperty('--lh-ui-accent', acc); r.setProperty('--lh-ui-accent-text', accText || '#fff'); }
    else { r.removeProperty('--lh-ui-accent'); r.removeProperty('--lh-ui-accent-text'); }
  }
  let themeSyncT = 0;
  const queueThemeSync = () => { clearTimeout(themeSyncT); themeSyncT = setTimeout(syncUiTheme, 60); };
  new MutationObserver(queueThemeSync).observe(document.body, { attributes: true, attributeFilter: ['data-ui-theme'] });
  new MutationObserver(queueThemeSync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ui-theme'] });
  window.addEventListener('petstarway-appearance', (e) => { queueThemeSync(); try { visitor?.applyAppearance?.(e.detail); } catch {} });
  setTimeout(syncUiTheme, 400); setTimeout(syncUiTheme, 2500);
  const card = document.createElement('div');
  card.id = 'lhSeatCard';
  document.body.append(card);
  const input = { f: 0, s: 0, speed: 1.65, yaw: 0, pitch: 0 };
  let saved1F = null;
  function drive(f, s, speed, yaw, pitch) { input.f = f; input.s = s; input.speed = speed; input.yaw = yaw; input.pitch = pitch; }

  // ---------- 씬 구성 ----------
  // ---------- 테마1의 하늘 전광판을 테마2 등대 양옆에도 (같은 화면을 공유, 2026-12-06) ----------
  const skyBoards = [], skyBoardHits = []; let skyBoardTex = null;
  function buildSkyBoards() {
    const src = window.__pswBillboard; if (!src?.canvas) return;
    skyBoardTex = new T.CanvasTexture(src.canvas); skyBoardTex.colorSpace = T.SRGBColorSpace; skyBoardTex.minFilter = T.LinearFilter; skyBoardTex.generateMipmaps = false;
    const W = 12.4, H = 6.2;
    const scrMat = new T.MeshBasicMaterial({ map: skyBoardTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false, side: T.FrontSide });
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 128; const gx = gc.getContext('2d');
    const gg = gx.createRadialGradient(128, 64, 18, 128, 64, 124); gg.addColorStop(0, 'rgba(255,236,200,0.55)'); gg.addColorStop(0.55, 'rgba(255,190,150,0.18)'); gg.addColorStop(1, 'rgba(255,170,150,0)');
    gx.fillStyle = gg; gx.fillRect(0, 0, 256, 128);
    const glowT = new T.CanvasTexture(gc); glowT.colorSpace = T.SRGBColorSpace;
    const auraMat = new T.MeshBasicMaterial({ map: glowT, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
    const frameMat = new T.MeshBasicMaterial({ color: 0xffe2b8, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
    const scrGeo = new T.PlaneGeometry(W, H), auraGeo = new T.PlaneGeometry(W * 1.16, H * 1.22);
    for (const sx of [-1, 1]) {
      const g = new T.Group(); g.position.set(sx * 16.8, 18.2, 5); g.lookAt(sx * 3, 13, 46);
      const aura = new T.Mesh(auraGeo, auraMat); aura.position.z = -0.2; aura.renderOrder = 2; g.add(aura);
      for (const [fw, fh, fx, fy] of [[W + 0.24, 0.08, 0, H / 2 + 0.08], [W + 0.24, 0.08, 0, -H / 2 - 0.08], [0.08, H + 0.24, W / 2 + 0.08, 0], [0.08, H + 0.24, -W / 2 - 0.08, 0]]) { const f = new T.Mesh(new T.PlaneGeometry(fw, fh), frameMat); f.position.set(fx, fy, 0.01); f.renderOrder = 3; g.add(f); }
      const front = new T.Mesh(scrGeo, scrMat); front.renderOrder = 3; g.add(front);
      const back = new T.Mesh(scrGeo, scrMat); back.rotation.y = Math.PI; back.position.z = -0.04; back.renderOrder = 3; g.add(back);
      scene.add(g); skyBoards.push({ g, baseY: 18.2, ph: sx > 0 ? 1.4 : 0, aura: auraMat }); skyBoardHits.push(front, back);
    }
  }

  function build() {
    built = true;
    scene = new T.Scene();
    scene.background = new T.Color(0xf2a98e);
    scene.fog = new T.Fog(0xf0ae9c, 140, 560);
    try {
      if (!document.getElementById('lhHallCss')) { const cs = document.createElement('style'); cs.id = 'lhHallCss'; cs.textContent = 'body.lh-theme2-on #guideQuickHalls{display:none!important}body:not(.lh-t2-here) #guideQuickHallsLH{display:none!important}'; document.head.append(cs); }
      GH = mountGardenHalls({ T, scene, canvas: cv, notify, prefix: 'LH', palette: 'lighthouse', place: '등대 별빛 서고', sub: '등대 둘레 언덕 · 바닷가 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요.', extra: ' · 등대 서가 1,000칸은 기존 \'자리 등록\'에서 골라요.', deskId: 'lhHallDesk', quickId: 'guideQuickHallsLH', exitPush: 2.4, jump: (tp) => {
        if (!tp) return; if (sitting) standUp();
        player.x = tp.x; player.z = tp.z; player.y = tp.y ?? surfaceAt(tp.x, tp.z, 1); camInit = false;
        setLook(tp.yaw || 0, tp.pitch || 0); visitor?.restoreState?.({ heading: (tp.yaw || 0) + Math.PI, phase: 0 }, player);
      } });
    } catch (e) { console.warn('[theme2] halls', e); GH = null; }
    // 오른쪽 아래 미니맵 (다른 테마와 같은 theme-minimap.js): 추모관 7곳 · 등대 · 안내데스크 · 공방 · 대관람차, 누르면 그 앞으로 순간이동
    try {
      const go = (x, z, yaw) => { if (sitting) standUp(); player.x = x; player.z = z; player.y = surfaceAt(x, z, 1); camInit = false; setLook(yaw, 0); visitor?.restoreState?.({ heading: yaw + Math.PI, phase: 0 }, player); };
      const free = (x, z) => !blocked(x, z, surfaceAt(x, z, 1) + 0.2) && Math.hypot(x, z) < 39;
      const B = (id) => BUILDINGS.find((b) => b.id === id);
      const spots = [
        { id: 'tower', label: '등대 별빛 서고', x: 0, z: 0 }, { id: 'gate', label: '입구', x: SPAWN.x, z: SPAWN.z },
        { id: 'desk', label: '안내데스크', x: B('desk').x, z: B('desk').z }, { id: 'shop', label: '추억 공방', x: B('shop').x, z: B('shop').z },
        { id: 'ferris', label: '대관람차', x: FERRIS_C.x, z: FERRIS_C.z },
        ...ISLES.map((I) => ({ id: 'isle' + I.num, label: isleName(I.num), x: I.x, z: I.z })), // 등대섬 9곳 (lhx.js)
      ];
      createThemeMinimap({ bounds: { x0: -LHX.ring - LHX.isle - 6, x1: LHX.ring + LHX.isle + 6, z0: -LHX.ring - LHX.isle - 6, z1: LHX.ring + LHX.isle + 6 }, title: '등대 별빛 서고', halls: MEMORIAL_HALLS.LH, spots, extras: [...LH_EXP_MAP, ...SHORE_EXP_MAP].map((e) => ({ icon: e.icon, label: e.label[lhLang()] || e.label[1], x: e.x, z: e.z, ry: e.ry })), aerial: { T, renderer, scene: () => scene, hide: () => [beamPivot, pawSky?.root].filter(Boolean) }, isOn: () => active && !inside && !ride && !GH?.inHall && !GH?.deskOpen && !pick2.open, getMe: () => ({ x: player.x, z: player.z, yaw: input.yaw }), onGo: (it) => {
        if (it.type === 'hall') { const [bx, bz, ry] = it.door; for (const d of [4.5, 6, 3.5]) { const x = bx + Math.sin(ry) * d, z = bz + Math.cos(ry) * d; if (free(x, z) || d === 3.5) { go(x, z, ry); break; } } notify(`🏮 ${it.ko} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요.`); return; }
        if (it.id === 'gate') { go(SPAWN.x, SPAWN.z, 0); return; }
        { const I = ISLES.find((i) => 'isle' + i.num === it.id); if (I) { const [fx, fz] = isleFront(I); go(fx, fz, I.a + Math.PI); return; } }
        if (it.type === 'extra') { const ry = it.ry ?? 0; for (const d of [3, 5, 7, 9, 1.5]) { const x = it.x + Math.sin(ry) * d, z = it.z + Math.cos(ry) * d; if (free(x, z) || d === 1.5) { go(x, z, ry); break; } } notify(lhLang() ? `✨ ${it.label}: tap it to take part.` : `✨ ${it.label} 앞이에요. 눌러서 함께해 보세요.`); return; }
        const b = B(it.id); if (b) { const o = b.d / 2 + 3; go(b.x + Math.sin(b.rotY) * o, b.z + Math.cos(b.rotY) * o, b.rotY); return; }
        const r = Math.hypot(it.x, it.z) || 1, ux = -it.x / r, uz = -it.z / r; // 섬 가운데 쪽에서 그 명소를 바라봄
        for (const d of it.id === 'tower' ? [-20, -22, -18] : [10, 12, 8, 14]) { const x = it.id === 'tower' ? 0 : it.x + ux * d, z = it.id === 'tower' ? -d : it.z + uz * d; if (free(x, z)) { go(x, z, Math.atan2(-(it.x - x), -(it.z - z))); return; } }
      } });
    } catch (e) { console.warn('[theme2] minimap', e); }
    camera = new T.PerspectiveCamera(61, 1, 0.2, 1400); // 2026-12-14 near 0.1→0.2: 중원거리 겹친 면 깜빡임 줄임 (0.75 안쪽은 가림 구멍이 어차피 지움)
    try { buildSkyBoards(); } catch (e) { console.warn('[theme2] sky boards', e); }
    const tex = (c, rx = 1, ry = 1) => {
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return t;
    };
    const glowTexture = tex(glowTex());

    // 하늘: Blender로 만든 '저물어가는 노을' 360° 파노라마 (해가 수평선에 반쯤 걸린 순간)
    const SUN_DIR = new T.Vector3(-230, 0, -470).normalize();
    const SKY_SUN_U = 0.4266; // 하늘 그림 속 해(지움) 자리 = 새 해 자리 // Blender 파노라마에서 해가 있는 가로 위치
    const skyRotY = (SKY_SUN_U - 0.5) * Math.PI * 2 - Math.atan2(SUN_DIR.z, SUN_DIR.x) + Math.PI; // 하늘의 해 = 햇빛·그림자 방향과 일치
    scene.backgroundRotation = new T.Euler(0, skyRotY, 0);
    scene.environmentRotation = new T.Euler(0, skyRotY, 0);
    new T.TextureLoader().load(SKY_URL, (skyTexture) => {
      skyTexture.mapping = T.EquirectangularReflectionMapping;
      skyTexture.colorSpace = T.SRGBColorSpace;
      scene.background = skyTexture;
      try {
        const pm = new T.PMREMGenerator(renderer);
        scene.environment = pm.fromEquirectangular(skyTexture).texture;
        scene.environmentIntensity = 0.42;
        if (seaMat) { seaMat.envMap = scene.environment; seaMat.envMapRotation.copy(scene.environmentRotation); seaMat.envMapIntensity = 1.45; seaMat.needsUpdate = true; }
        pm.dispose();
      } catch (e) { console.warn('env map skipped', e); }
    });
    sunHalo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture, color: 0xffa36a, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
    sunHalo.position.copy(SUN_DIR).multiplyScalar(520).setY(4);
    sunHalo.scale.set(150, 110, 1);
    scene.add(sunHalo);

    // 바다: 실시간 물결(노멀맵 3겹 흐름) + 하늘 반사(프레넬) + 해 반짝임 + 얕은 물빛 + 섬·바위 둘레 흰 포말
    const SEA_Y = -2.7;
    const SEA_ROCKS = [[-49.75,-13.75,0.94],[39.82,-28.33,1.07],[-23.91,-56.11,1.07],[-34.67,-45.21,1.16],[57.03,-26.08,1.21],[-1.88,-69.37,1.34],[2.52,-49.05,1.34],[-59.84,-20.22,1.45],[-45.09,-59.04,1.48],[22.95,-68.59,1.49],[-49.24,-21.68,1.61],[-57.49,-26.66,1.6],[62.37,-42.13,1.7],[65.59,-18.17,1.71],[50.61,-47.9,1.81],[39.66,-44.71,1.82],[47.38,-20.29,1.89],[16.5,-59.5,1.89],[-46.84,-54.66,2.07],[-56.7,-46.69,2.25],[-52.45,-31.88,2.31],[-64.34,-37.91,2.37],[-23.12,-60.35,2.38],[-41.66,-26.69,2.39],[-28.03,-46.7,2.4],[-53.84,-39.66,2.39],[-50.59,-48.23,2.45],[-24.36,-48.85,2.46],[-53.82,-46.32,2.45],[-57.56,-41.52,2.45],[-39,-61.12,2.46],[34.26,-37.17,2.49],[43.59,-30.38,2.53],[17.51,-57.92,2.6],[-54.95,-14.15,2.62],[-56.75,-45.48,2.64],[-22.59,-50.98,2.66],[40.7,-54.96,2.66],[64.64,-32.78,2.7],[-69.03,-27.55,2.71]];
    seaMap = new T.CanvasTexture(seaNormalTex());
    seaMap.wrapS = seaMap.wrapT = T.RepeatWrapping;
    seaMap.anisotropy = 8;
    seaU = {
      uSeaT: { value: 0 },
      uDeep: { value: new T.Color(0x1c3350) }, // 2026-12-14 실사화: 보랏빛 → 노을 아래 깊은 바다 남청색
      uShallow: { value: new T.Color(0x2c767c) },
      uSand: { value: new T.Color(0x8f8068) }, // 얕은 물 아래 모래 비침
      uHaze: { value: new T.Color(0xf2b2a0) },
      uRocks: { value: SEA_ROCKS.map(([x, z, r]) => new T.Vector3(x, z, r)) },
      uIsles: { value: ISLES.map((I) => new T.Vector3(I.x, I.z, LHX.isle + 1.8)) }, /* 절벽 물가(QA 2026-12-23 줄임)에 맞춤 */ // 등대섬 9곳 물가 (거품 · 얕은 물빛)
    };
    seaMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0.0, normalMap: seaMap, normalScale: new T.Vector2(0.26, 0.26), fog: false });
    seaMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, seaU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSeaW;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSeaW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
varying vec3 vSeaW;
uniform float uSeaT;
uniform vec3 uDeep, uShallow, uHaze, uSand;
uniform vec3 uRocks[${SEA_ROCKS.length}];
uniform vec3 uIsles[${ISLES.length}];
float seaFoam = 0.0;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 sw = vec2(vSeaW.x, -vSeaW.z);
  float dI = length(vSeaW.xz);
  float th = atan(-vSeaW.z, vSeaW.x);
  float shoreR = 45.6 + 1.1 * sin(3.0 * th + 0.4) + 0.7 * sin(5.0 * th + 2.1) + 0.45 * sin(9.0 * th + 4.0) + 0.25 * sin(14.0 * th + 1.3);
  float dS = dI - shoreR;
  float shallow = 1.0 - smoothstep(0.0, 20.0, dS);
  diffuseColor.rgb = mix(uDeep, uShallow, shallow * 0.85);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSand, (1.0 - smoothstep(0.0, 4.5, dS)) * 0.38); // 물가 바닥 비침
  float dIs = 1e4; for (int i = 0; i < ${ISLES.length}; i++) dIs = min(dIs, length(vSeaW.xz - uIsles[i].xy) - uIsles[i].z);
  diffuseColor.rgb = mix(diffuseColor.rgb, uShallow, (1.0 - smoothstep(0.0, 9.0, dIs)) * 0.7); // 등대섬 둘레도 본섬처럼 얕은 물빛
  diffuseColor.rgb = mix(diffuseColor.rgb, uSand, (1.0 - smoothstep(0.0, 2.5, dIs)) * 0.3);
  if (dI < 110.0) {
    float fn = texture2D(normalMap, sw / 4.0 + uSeaT * vec2(0.021, 0.013)).r;
    float fn2 = texture2D(normalMap, sw / 11.0 - uSeaT * vec2(0.008, 0.017)).g;
    float br = fn * 0.6 + fn2 * 0.4;
    float pulse = 0.5 + 0.5 * sin(uSeaT * 0.9 + th * 3.0);
    // 물가 흰 거품선: 얇은 띠 + 레이스처럼 끊김 (넓은 흰 얼룩 제거)
    float foamI = 1.0 - smoothstep(0.0, 0.45 + pulse * 0.75, dS + (br - 0.5) * 0.9);
    float wl = sin(dS * 1.1 + uSeaT * 1.15 + sin(th * 7.0) * 0.6);
    foamI = max(foamI, smoothstep(0.965, 1.0, wl) * (1.0 - smoothstep(0.8, 3.5, dS)) * smoothstep(0.5, 0.78, br) * 0.6);
    float foamR = 0.0;
    for (int i = 0; i < ${SEA_ROCKS.length}; i++) {
      vec3 r = uRocks[i];
      float p2 = 0.5 + 0.5 * sin(length(vSeaW.xz - r.xy) * 2.2 - uSeaT * 1.6 + float(i));
      float d = length(vSeaW.xz - r.xy) - r.z;
      foamR = max(foamR, 1.0 - smoothstep(0.0, 0.35 + p2 * 0.55, d + (br - 0.5) * 0.8));
    }
    foamR = max(foamR, 1.0 - smoothstep(0.0, 0.45 + pulse * 0.7, dIs + (br - 0.5) * 0.9)); // 등대섬 물가 흰 거품선
    float f = max(foamI, foamR * 0.9);
    seaFoam = clamp(f * smoothstep(0.32, 0.62, br + f * 0.3), 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.92, 0.9), seaFoam * 0.85);
  }
}`)
        .replace('#include <envmap_physical_pars_fragment>', T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\n\t\treflectVec.y = max( reflectVec.y, 0.015 ); reflectVec = normalize( reflectVec );'))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, seaFoam);')
        .replace('#include <normal_fragment_maps>', `{
  vec2 sw = vec2(vSeaW.x, -vSeaW.z);
  vec3 n1 = texture2D(normalMap, sw / 19.0 + uSeaT * vec2(0.012, 0.007)).xyz * 2.0 - 1.0;
  vec3 n2 = texture2D(normalMap, sw / 53.0 + uSeaT * vec2(-0.005, 0.009)).xyz * 2.0 - 1.0;
  vec3 n3 = texture2D(normalMap, sw / 6.5 + uSeaT * vec2(0.031, -0.022)).xyz * 2.0 - 1.0;
  float camD = length(vSeaW - cameraPosition);
  float nearW = 1.0 - smoothstep(18.0, 140.0, camD);
  // 큰 물결은 약하게, 잔물결은 가까이에서만: 하늘 반사가 큰 흰 얼룩으로 뭉치지 않게
  vec3 mapN = vec3(n1.xy * 0.7 + n2.xy * 0.45 + n3.xy * 0.5 * nearW, n1.z * n2.z * mix(1.0, n3.z, nearW));
  mapN.xy *= normalScale * mix(1.0, 0.07, smoothstep(14.0, 260.0, camD)) * (1.0 - seaFoam * 0.6);
  normal = normalize(tbn * mapN);
}`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, smoothstep(280.0, 1250.0, length(vSeaW - cameraPosition)) * 0.5);`);
    };
    const sea = new T.Mesh(new T.CircleGeometry(1300, 96), seaMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = SEA_Y;
    scene.add(sea);
    try { buildIsles(T, scene); } catch (e) { console.warn('[theme2] isles', e); }

    // 조명 + 하늘빛 반사(환경맵)
    scene.add(new T.HemisphereLight(0xf0b8cc, 0x5e4058, 0.95));
    const sunLight = new T.DirectionalLight(0xffa36c, 3.6);
    sunLight.position.set(-115, 22, -235);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(window.innerWidth < 900 ? 1024 : 2048, window.innerWidth < 900 ? 1024 : 2048);
    Object.assign(sunLight.shadow.camera, { left: -SHADOW_HALF, right: SHADOW_HALF, top: SHADOW_HALF, bottom: -SHADOW_HALF, near: 1, far: 320 });
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.05;
    sunLight.shadow.radius = 3;
    scene.add(sunLight);
    scene.add(sunLight.target);
    sunShadow = sunLight;
    const fill = new T.DirectionalLight(0xffe6d4, 0.9);
    fill.position.set(30, 50, 90);
    scene.add(fill);
    for (let i = 0; i < 4; i++) {
      const pl = new T.PointLight(0xffb870, 40, 24, 2);
      pl.position.set(0, floorY(i * 3) + 2.2, -2);
      scene.add(pl); towerLights.push(pl);
    }


    // 등불실 회전 불빛 (모델 위에 겹침)
    lanternMat = new T.MeshBasicMaterial({ color: 0xffdf9e, transparent: true, opacity: 0 });
    const beam = new T.Mesh(new T.ConeGeometry(3.4, 70, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide, fog: false }));
    beam.geometry.translate(0, -35, 0);
    beam.rotation.z = Math.PI / 2;
    beamPivot = new T.Group();
    beamPivot.position.y = TOWER_H + 4.45;
    beamPivot.add(beam);
    scene.add(beamPivot);
    // (2026-12-23 대표) 회전 불빛은 가운데 본섬 등대 하나만. 섬 등대 9개에는 없음
try { pawSky = createPawSky(T, scene); } catch (e) { console.warn('[theme2] paw sky', e); }

    // 칸 선택용 투명 상자 1,000개 (Blender 모델의 벽감 위치와 동일)
    {
      const d = new T.Object3D();
      frames = new T.InstancedMesh(new T.BoxGeometry(1, 1, 0.5), new T.MeshBasicMaterial({ visible: false }), TOTAL);
      const cellH = (LEVEL_H - 0.55) / ROWS;
      for (let l = 0; l < LEVELS; l++) {
        const A = octA(l), W = 2 * A * OCT_TAN - 2 * OCT_PIL, cw = W / 5;
        for (let row = 0; row < ROWS; row++) {
          const y = floorY(l) + 0.32 + cellH * (row + 0.5);
          for (let k = 0; k < 5; k++) {
            const c = OCT_C[k];
            for (let j = 0; j < 5; j++) {
              const col = k * 5 + j, n = row * COLS + col, idx = l * PER_LEVEL + n;
              const t = -W / 2 + cw * (j + 0.5);
              d.position.set(Math.sin(c) * (A + 0.1) + Math.cos(c) * t, y, Math.cos(c) * (A + 0.1) - Math.sin(c) * t);
              d.rotation.set(0, c, 0);
              d.scale.set(cw, cellH * 0.96, 1);
              d.updateMatrix();
              frames.setMatrixAt(idx, d.matrix);
              seatMap[idx] = { level: l, n, id: seatId(l, n), occupied: false, name: '', photo: '' };
            }
          }
        }
      }
      scene.add(frames);
      selectMesh = new T.Mesh(new T.BoxGeometry(1.02, 1.04, 0.62), new T.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.55, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false }));
      selectMesh.renderOrder = 20;
      selectMesh.visible = false;
      selectMesh.matrixAutoUpdate = false;
      scene.add(selectMesh);
      fetch(SEATS_URL).then((r) => r.json()).then((j) => { demoPhotos = j.photos || []; applySeats(); }).catch(() => {});
    }

    // Blender로 만든 등대·정원 모델 불러오기 (같은 모양은 InstancedMesh로 묶어 가볍게)
    notify('🗼 2층 등대 모델을 불러오고 있어요…');
    new GLTFLoader().load(MODEL_URL, (gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const paverTex = tex(pavers(1), 2, 2);
      const floorTex = tex(radialFloor(), 1, 1);
      floorTex.wrapS = floorTex.wrapT = T.ClampToEdgeWrapping;
      // 2026-12-22 그래픽 고급화: 다면체 나무 · 바위가 한 색이라 밋밋하던 것 → 월드 좌표 잡음으로 잎 덩어리 · 바위 결 색 + 요철(법선). UV 없는 메시도 되고 텍스처 0장
      const natureShade = (m, rock) => {
        if (m.userData.nat) return; m.userData.nat = true; m.flatShading = false; m.roughness = rock ? 0.92 : 0.82;
        m.customProgramCacheKey = () => 'lh-nat-' + (rock ? 1 : 0);
        m.onBeforeCompile = (s) => {
          s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNatP;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 np = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nnp = instanceMatrix * np;\n#endif\nvNatP = (modelMatrix * np).xyz; }');
          s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNatP;\nfloat nH(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }\nfloat nN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(nH(i), nH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(nH(i + vec3(0.0, 1.0, 0.0)), nH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y), mix(mix(nH(i + vec3(0.0, 0.0, 1.0)), nH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(nH(i + vec3(0.0, 1.0, 1.0)), nH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }\nfloat nF(vec3 p){ return 0.5 * nN(p) + 0.25 * nN(p * 2.03) + 0.125 * nN(p * 4.11) + 0.0625 * nN(p * 8.17); }')
            .replace('#include <color_fragment>', '#include <color_fragment>\nfloat natH = nF(vNatP * ' + (rock ? '1.7' : '2.6') + ');\n' + (rock ? 'diffuseColor.rgb *= mix(0.7, 1.15, natH) * mix(vec3(1.0), vec3(1.07, 1.0, 0.9), nN(vNatP * 0.35));' : 'diffuseColor.rgb *= mix(0.8, 1.12, natH) * mix(vec3(0.92, 1.0, 0.86), vec3(1.06, 1.03, 0.9), nN(vNatP * 0.4));'));
          if (rock) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(natH), hy = dFdy(natH); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2) * 1.2); }');
        };
        m.needsUpdate = true;
      };
      const fixMat = (m) => {
        if (!m) return m;
        if (m.name === 'TreeGreen' || m.name === 'Rock') natureShade(m, m.name === 'Rock');
        if (m.name === 'Pavers') { m.map = paverTex; m.color.set(0xffffff); m.roughness = 0.9; m.needsUpdate = true; }
        if (m.name === 'AtriumFloor') { m.map = floorTex; m.color.set(0xffffff); m.needsUpdate = true; }
        if (m.name === 'NicheGlow') { m.color.set(0xffd2a0); m.emissive.set(0xffa860); m.emissiveIntensity = 0.62; m.needsUpdate = true; }
        if (m.name === 'NicheWall') { m.color.set(0xf1dcc0); m.needsUpdate = true; }
        return m;
      };
      const groups = new Map(), towerGroups = new Map(); // towerGroups: 본섬 등대 노드만 (등대섬 9곳에 같은 크기로 옮겨 그림)
      const singles = [];
      const wheelParts = [], gondParts = []; let rideCabinParts = null;
      const fwTag = (o) => { for (let p = o; p; p = p.parent) { if (/^FWWheel/.test(p.name)) return { t: 'wheel' }; const m = /^FWGondola(\d+)$/.exec(p.name); if (m) return { t: 'gond', i: Number(m[1]), node: p }; } return null; };
      const signQueue = [];
      root.traverse((o) => {
        if (!o.isMesh) return;
        { let sg = null; for (let p = o; p; p = p.parent) { const mm = /^Bld_(desk|shop)_sign/.exec(p.name || ''); if (mm) { sg = mm[1]; break; } } if (sg) { signQueue.push({ o, ko: sg === 'desk' ? '안내데스크' : '추억 공방' }); return; } }
        fixMat(o.material);
        { let cabNode = null; for (let p = o; p; p = p.parent) if (/^FWRideCabin/.test(p.name) && !p.isMesh) { cabNode = p; break; } if (!cabNode && /^FWRideCabin/.test(o.name)) cabNode = o;
          if (cabNode) { (rideCabinParts ||= []).push({ o, node: cabNode }); return; } }
        { const tg = fwTag(o); if (tg) { (tg.t === 'wheel' ? wheelParts : gondParts).push({ o, tg }); return; } }
        { let sn = null; for (let p = o; p; p = p.parent) { const mm = /^SunArt([A-Za-z]+\d?)/.exec(p.name); if (mm) { sn = mm[1]; break; } }
          if (sn) {
            const OP = { Core: 1, Mid: 0.85, Rim: 0.7, Corona1: 0.34, Corona2: 0.17, Corona3: 0.075, Rays: 0.14, Streak: 0.2 };
            const src = o.material; const col = (src.emissive && (src.emissive.r + src.emissive.g + src.emissive.b) > 0.05) ? src.emissive.clone() : src.color.clone();
            const mat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: OP[sn] ?? 0.3, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide, toneMapped: false });
            const sm = new T.Mesh(o.geometry, mat); sm.matrixAutoUpdate = false; sm.matrix.copy(o.matrixWorld); sm.renderOrder = -1; sm.userData.sunArt = sn; sm.userData.baseOp = mat.opacity;
            return; // (예전 원판 해는 쓰지 않음 — 아래 Blender 텍스처 해로 교체)
          } }
        if (hideRock(o, T)) return; if (o.name === 'Rope_M') cutRope(o, T);
        for (let p = o; p; p = p.parent) if (/^Oct(Stair|Land|Newel)/.test(p.name || '')) return; // (2027-01-01 대표 지시) 등대 안 계단 · 계단참을 없애고 별빛 엘리베이터로 오르내림
        if (/^(Wood|WoodDark|Trim)$/.test(o.material?.name || '')) capMats[o.material.name] ||= o.material;
        for (let p = o; p; p = p.parent) if (/^Oct(Rails|Balusters)$/.test(p.name || '')) { capCut10(o); break; }
// v35 에서 정자 3곳을 지울 때 남은 나무 기둥 12개(4개씩, 지붕 없음): 바다 위 · 바람 전화 부스를 뚫고 서 있어 그리지 않음 (2026-12-23 마감 점검)
// (2026-12-25 대표 지시) 서쪽 추모관 옆에 잎 없이 줄기만 선 나무 기둥 1개는 그리지 않음 (가로수 줄기 묶음에 넣기 전에 뺌)
if (!o.isInstancedMesh && o.material?.name === 'WoodDark' && Math.hypot(o.matrixWorld.elements[12] + 22.6, o.matrixWorld.elements[14] - 25.9) < 1.5) return;
if (o.isInstancedMesh && o.material?.name === 'Wood' && o.count === 12) { const m4 = new T.Matrix4(); let old = 0; for (let i = 0; i < 12; i++) { o.getMatrixAt(i, m4); const x = m4.elements[12], z = m4.elements[14]; if ([[18, -42], [-31.8, -23.3], [40, -5]].some(([gx, gz]) => Math.hypot(x - gx, z - gz) < 3.5)) old++; } if (old === 12) return; } // 등대섬 다리 입구: 겹치는 바위 빼고 밧줄 한 칸 자름
        const key = o.geometry.uuid + '|' + o.material.uuid;
        if (!groups.has(key)) groups.set(key, []);
        let tl = null; for (let p = o; p && !tl; p = p.parent) if (TOWER_RE.test(p.name || '')) tl = /^(TreeTrunk|Blos|Branch)/.test(p.name) ? [] : towerGroups.get(key) || towerGroups.set(key, []).get(key); // 안뜰 꽃나무는 본섬에만 (섬은 동물 모형)
        if (o.isInstancedMesh) {
          // Blender가 GPU 인스턴싱으로 묶어 보낸 것(정자 기둥 등)은 하나하나 풀어서 넣음 — 예전엔 첫 번째 하나만 그려져 기둥이 1개만 보였음
          const lm = new T.Matrix4();
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, lm); const e = { geometry: o.geometry, material: o.material, matrixWorld: new T.Matrix4().multiplyMatrices(o.matrixWorld, lm) }; groups.get(key).push(e); tl?.push(e); }
        } else { groups.get(key).push(o); tl?.push(o); }
      });
      // 2026-12-22 그래픽 고급화: 가로수 잎 = 다면체 공(80면) → 잎 무늬 판 56장 + 잎 무늬 속 공. 판 법선은 공 바깥 방향이라 둥글게 빛을 받고,
      // 그림자도 잎 모양(알파 테스트). 나무 덩어리 1개 삼각형 80 → 292, 텍스처 512x256 한 장 공유(밉맵 포함 약 0.7MB)
      const leafTex = (() => {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
        let sd = 5531; const rf = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
        const cols = ['#4b6e30', '#567b35', '#64893b', '#729842', '#82a74b', '#93b656', '#a6c463'];
        const leaf = (px, py, ang, L, w, col) => {
          x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = col;
          x.beginPath(); x.moveTo(-L / 2, 0); x.quadraticCurveTo(0, -w, L / 2, 0); x.quadraticCurveTo(0, w, -L / 2, 0); x.fill();
          x.strokeStyle = 'rgba(30,46,20,0.42)'; x.lineWidth = 1; x.stroke();
          x.strokeStyle = 'rgba(228,242,190,0.3)'; x.beginPath(); x.moveTo(-L / 2 + 2, 0); x.lineTo(L / 2 - 2, 0); x.stroke(); x.restore();
        };
        // 왼쪽 절반(u 0~0.47): 잎 판 한 장 = 둥근 잎 뭉치, 바깥은 투명
        const cx0 = 120, cy0 = 128, RR = 104;
        for (let i = 0; i < 190; i++) {
          const r = RR * Math.sqrt(rf()) * 0.95, a = rf() * Math.PI * 2;
          leaf(cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r, a + (rf() - 0.5) * 1.3, 15 + rf() * 13, 5.5 + rf() * 4, cols[Math.min(cols.length - 1, ((r / RR) * 2.6 + rf() * 4) | 0)]);
        }
        // 오른쪽 절반(u 0.53~1): 속 공 = 빈틈 없는 잎 무늬(조금 어둡게)
        x.fillStyle = '#3f5f2d'; x.fillRect(256, 0, 256, 256);
        for (let i = 0; i < 420; i++) leaf(262 + rf() * 244, 6 + rf() * 244, rf() * Math.PI * 2, 14 + rf() * 12, 5 + rf() * 4, cols[(rf() * 5) | 0]);
        const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
      })();
      const leafCanopy = (src) => {
        src.computeBoundingBox(); const bb = src.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2, R = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) / 2;
        let sd = 9127; const rf = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
        const P = [], N = [], U = [], I = [], core = new T.IcosahedronGeometry(R * 0.66, 2), cp = core.attributes.position;
        for (let i = 0; i < cp.count; i += 3) { // 속 공: 둥근 법선 + 삼각형마다 평면 UV(잎 크기 고르게, 늘어짐 없음)
          const q = [0, 1, 2].map((j) => [cp.getX(i + j), cp.getY(i + j), cp.getZ(i + j)]), fn = [0, 1, 2].map((d) => Math.abs(q[0][d] + q[1][d] + q[2][d]));
          const ax0 = fn[0] >= fn[1] && fn[0] >= fn[2] ? [2, 1] : fn[1] >= fn[2] ? [0, 2] : [0, 1], su = Math.min(...q.map((p) => p[ax0[0]])), sv = Math.min(...q.map((p) => p[ax0[1]])), o = rf() * 0.12;
          for (const p of q) { const l = Math.hypot(p[0], p[1], p[2]) || 1; P.push(cx + p[0], cy + p[1], cz + p[2]); N.push(p[0] / l, p[1] / l, p[2] / l); U.push(0.54 + o + (p[ax0[0]] - su) / R * 0.6, 0.02 + o + (p[ax0[1]] - sv) / R * 1.2); I.push(I.length); }
        }
        core.dispose();
        const v = new T.Vector3(), nr = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), ax = new T.Vector3(), bx = new T.Vector3(), n = 56;
        for (let k = 0; k < n; k++) {
          const yy = 1 - 2 * (k + 0.5) / n, rr = Math.sqrt(1 - yy * yy), ph = k * 2.39996 + rf() * 0.5; // 고르게 퍼진 방향(황금각)
          v.set(Math.cos(ph) * rr, yy, Math.sin(ph) * rr);
          const c = v.clone().multiplyScalar(R * (0.66 + rf() * 0.1)), h = R * (0.36 + rf() * 0.1);
          nr.set(rf() - 0.5, rf() - 0.5, rf() - 0.5).multiplyScalar(0.9).add(v).normalize(); // 바깥을 보되 제멋대로 기울인 판
          a.set(0, 1, 0); if (Math.abs(nr.y) > 0.95) a.set(1, 0, 0); a.cross(nr).normalize(); b.copy(nr).cross(a).normalize();
          const rot = rf() * Math.PI * 2, ca = Math.cos(rot), sa = Math.sin(rot); ax.copy(a).multiplyScalar(ca).addScaledVector(b, sa); bx.copy(b).multiplyScalar(ca).addScaledVector(a, -sa);
          const base = P.length / 3;
          for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const px = c.x + (ax.x * du + bx.x * dv) * h, py = c.y + (ax.y * du + bx.y * dv) * h, pz = c.z + (ax.z * du + bx.z * dv) * h, l = Math.hypot(px, py, pz) || 1;
            P.push(cx + px, cy + py, cz + pz); N.push(px / l, py / l, pz / l); U.push((du + 1) * 0.235, (dv + 1) * 0.5);
          }
          I.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
      };
      let leafMatC = null;
      const leafMat = () => {
        if (leafMatC) return leafMatC;
        const m = leafMatC = new T.MeshStandardMaterial({ name: 'TreeLeafCards', map: leafTex, emissive: 0x24331a, emissiveMap: leafTex, emissiveIntensity: 0.5, roughness: 0.86, metalness: 0, alphaTest: 0.42, side: T.DoubleSide });
        m.onBeforeCompile = (sh) => { // 나무마다 살짝 다른 잎 색 + 판 뒷면도 바깥 법선(어두워지지 않게)
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLeafT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvLeafT = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);\n#else\nvLeafT = 0.5;\n#endif');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLeafT;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(vec3(0.88, 0.96, 0.82), vec3(1.1, 1.05, 0.86), vLeafT);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif');
        };
        m.customProgramCacheKey = () => 'lh-leaf';
        return m;
      };
      const out = new T.Group();
      out.name = 'Theme2LighthouseModel';
      let inst = 0, draws = 0;
      for (const list of groups.values()) {
        const first = list[0];
        if (list.length === 1) {
          const m = new T.Mesh(first.geometry, first.material);
          m.matrixAutoUpdate = false;
          m.matrix.copy(first.matrixWorld);
          m.castShadow = m.receiveShadow = true;
          out.add(m);
        } else {
          const leafy = first.material?.name === 'TreeGreen' && list.length > 20; // 가로수 잎 덩어리 (2026-12-22)
          const im = new T.InstancedMesh(leafy ? leafCanopy(first.geometry) : first.geometry, leafy ? leafMat() : first.material, list.length);
          list.forEach((o, i) => im.setMatrixAt(i, o.matrixWorld));
          im.instanceMatrix.needsUpdate = true;
          im.computeBoundingSphere();
          im.castShadow = im.receiveShadow = true;
          out.add(im);
          inst += list.length;
        }
        draws++;
      }
      scene.add(out);
      try { // 등대섬 9곳: 본섬 등대 노드를 같은 크기 · 같은 모양 그대로 섬 자리로 옮김 (형상 · 재질 공유, 섬마다 한 묶음이라 화면 밖 섬은 그리지 않음)
        const tm = new T.Matrix4();
        for (const [ii, I] of ISLES.entries()) {
          const g = new T.Group(), IM = isleMatrix(T, I); g.name = 'lh-isle-tower-' + I.num;
          try { const pet = createIslePet(T, ii); pet.matrixAutoUpdate = false; pet.matrix.multiplyMatrices(IM, new T.Matrix4().makeTranslation(0, 1.3, 0)); g.add(pet); islePets.push({ g, pet, I, ii }); } catch (e) { console.warn('[theme2] isle pet', e); } // 화분 흙 위 (가까이 가면 Tripo 실사 모델로 바꿈: islePetTick)
          for (const list of towerGroups.values()) {
            const f = list[0]; let m;
            if (list.length === 1) { m = new T.Mesh(f.geometry, f.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(IM, f.matrixWorld); }
            else { m = new T.InstancedMesh(f.geometry, f.material, list.length); list.forEach((o, i) => m.setMatrixAt(i, tm.multiplyMatrices(IM, o.matrixWorld))); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
            m.castShadow = m.receiveShadow = true; g.add(m);
          }
          scene.add(g); isleTowers.push(g);
        }
      } catch (e) { console.warn('[theme2] isle towers', e); }
      try { capBuild(); } catch (e) { console.warn('[theme2] capsule', e); }
      for (const s of signQueue) { try { scene.add(makeTextSign(s.o, s.ko)); } catch (e) { console.warn('[theme2] sign', e); } }
      // 대관람차: 바퀴는 허브 축(로컬 X)으로 회전, 곤돌라 12개는 테를 따라 돌되 늘 아래로 매달림
      const hub = root.getObjectByName('FWHub');
      if (hub && wheelParts.length) {
        const hubPos = new T.Vector3(), hubQ = new T.Quaternion(), hs = new T.Vector3();
        hub.matrixWorld.decompose(hubPos, hubQ, hs);
        const hubInv = hub.matrixWorld.clone().invert();
        const pivot = new T.Group(); pivot.position.copy(hubPos); pivot.quaternion.copy(hubQ);
        const spin = new T.Group(); pivot.add(spin);
        for (const { o } of wheelParts) { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(hubInv, o.matrixWorld); m.castShadow = m.receiveShadow = true; spin.add(m); }
        scene.add(pivot);
        const nodes = new Map();
        for (const g of gondParts) nodes.set(g.tg.i, g.tg.node);
        const ids = [...nodes.keys()].sort((a, b) => a - b);
        const base = ids.map((i) => { const n = nodes.get(i); const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); n.matrixWorld.decompose(p, q, s); return { local: p.clone().sub(hubPos).applyQuaternion(hubQ.clone().invert()), q }; });
        const first = nodes.get(ids[0]); const firstInv = first.matrixWorld.clone().invert();
        const parts = gondParts.filter((g) => g.tg.i === ids[0]).map(({ o }) => {
          const im = new T.InstancedMesh(o.geometry, o.material, ids.length);
          im.frustumCulled = false; im.castShadow = im.receiveShadow = true;
          scene.add(im);
          return { im, rel: new T.Matrix4().multiplyMatrices(firstInv, o.matrixWorld) };
        });
        const ax = new T.Vector3(1, 0, 0), tmpV = new T.Vector3(), tmpM = new T.Matrix4(), one = new T.Vector3(1, 1, 1);
        const hideM = new T.Matrix4().makeScale(0, 0, 0);
        ferris = {
          hide: -1,
          // a = 바퀴 회전각 (평소 약 140초에 한 바퀴, 탑승 중에는 RIDE_TIME초에 한 바퀴)
          update(a) {
            spin.rotation.x = a;
            base.forEach((b, k) => {
              tmpV.copy(b.local).applyAxisAngle(ax, a).applyQuaternion(hubQ).add(hubPos);
              tmpM.compose(tmpV, b.q, one);
              for (const p of parts) p.im.setMatrixAt(k, k === this.hide ? hideM : new T.Matrix4().multiplyMatrices(tmpM, p.rel));
            });
            for (const p of parts) p.im.instanceMatrix.needsUpdate = true;
          },
          hangAt(k, a, out) { return out.copy(base[k].local).applyAxisAngle(ax, a).applyQuaternion(hubQ).add(hubPos); },
          lowest(a) { let bk = 0, by = 1e9; base.forEach((b, k) => { const y = this.hangAt(k, a, tmpV).y; if (y < by) { by = y; bk = k; } }); return bk; },
          count: base.length,
        };
        ferris.update(0);
        if (rideCabinParts?.length) {
          const cn = rideCabinParts[0].node; const cnInv = cn.matrixWorld.clone().invert();
          const cq = new T.Quaternion(); cn.matrixWorld.decompose(new T.Vector3(), cq, new T.Vector3());
          const grp = new T.Group(); grp.quaternion.copy(cq); grp.visible = false;
          for (const { o } of rideCabinParts) { if (/^(Wood|FWCushion)/.test(o.material?.name || '')) continue; // 탑승 객실의 의자는 시야를 가려서 뺌
            const cm = o.material.clone(); cm.userData = { ...cm.userData, lhHole: true }; cm.side = T.FrontSide; // 복제 재질: 객실 자체는 비침·잘림 없음
            const m = new T.Mesh(o.geometry, cm); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(cnInv, o.matrixWorld); grp.add(m); }
          scene.add(grp); rideCabin = grp;
          spin.traverse((o) => { if (o.material) patchHole(o.material); });
        }
      }
      out.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(patchHole); });
      modelRoot = out;
      // 2026-12-14 화단 실사화: 잔디 위 초록 둔덕(BedGreen) + 납작한 꽃 조각 → 멀칭 흙 + 낮은 사암 테두리 + 꽃잎 보이는 꽃·잎 덩어리
      // (위치·크기·충돌은 Blender 화단 그대로, GLB 파일은 그대로 두고 화면에서만 바꿔 그림)
      try {
        let bedMesh = null, grassMesh = null; const flowerMeshes = [];
        out.traverse((o) => { const n = o.material && [].concat(o.material)[0]?.name; if (o.isInstancedMesh && n === 'BedGreen') bedMesh = o; else if (o.isMesh && !o.isInstancedMesh && n === 'Grass') grassMesh = o; else if (o.isInstancedMesh && /^Flower(White|Yellow|Pink)$/.test(n || '')) flowerMeshes.push(o); });
        if (bedMesh) {
          out.updateMatrixWorld(true);
          const m4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), rc = new T.Raycaster(), beds = [];
          for (let i = 0; i < bedMesh.count; i++) { bedMesh.getMatrixAt(i, m4); m4.premultiply(bedMesh.matrixWorld); m4.decompose(p, q, s); rc.set(new T.Vector3(p.x, 6, p.z), new T.Vector3(0, -1, 0)); const h = grassMesh ? rc.intersectObject(grassMesh, false)[0] : null; beds.push({ x: p.x, y: h ? h.point.y : 0, z: p.z, rx: s.x * 0.92, rz: s.z * 0.92, yaw: new T.Euler().setFromQuaternion(q, 'YXZ').y, seed: i + 1 }); }
          bedMesh.visible = false;
          for (const f of flowerMeshes) { let ch = false; for (let i = 0; i < f.count; i++) { f.getMatrixAt(i, m4); p.setFromMatrixPosition(m4).applyMatrix4(f.matrixWorld); if (p.y > 1.2) continue; for (const b of beds) { const dx = p.x - b.x, dz = p.z - b.z, c = Math.cos(b.yaw), sn = Math.sin(b.yaw), lx = dx * c - dz * sn, lz = dx * sn + dz * c; if ((lx / (b.rx * 1.15)) ** 2 + (lz / (b.rz * 1.15)) ** 2 < 1) { m4.makeScale(0, 0, 0); f.setMatrixAt(i, m4); ch = true; break; } } } if (ch) f.instanceMatrix.needsUpdate = true; }
          bedKitT2 = makeBedKit(T, { mobile: window.innerWidth < 900 });
          scene.add(bedKitT2.build(beds.filter((b) => !laneOf(b.x, b.z, Math.max(b.rx, b.rz) + 0.25)) /* 다리 잇는 길 자리의 화단은 뺌(꽃은 위에서 이미 숨김) */, { species: ['lavender', 'daisy', 'cosmos', 'rose', 'hydrangea'], curbColor: 0xe3cfc2, density: 15 }));
        }
      } catch (e) { console.warn('[theme2] flower beds', e); }
      // 2026-12-14 마감 정리: 남쪽 진입로(곧은 판석 길)와 양옆 건물 앞 짧은 길은 링 길과 달리 경계석이 없어
      // 판석 끝이 잔디 위에서 그대로 끊겨 보였음 → 링 경계석과 같은 단면(육각 모따기, 윗면 0.216m)으로 이어 붙임.
      // 끝은 링 경계석 속/건물 단 속에 묻히고 길 끝 모서리는 연귀로 돌림. 보이기만 하는 장식(충돌·동선 그대로), 한 메시로 합침.
      try {
        let trimMat = null, trimRef = null, slabMain = null; const slabs = [], marbles = [];
        out.traverse((o) => { if (!o.isMesh || o.isInstancedMesh) return; const n = [].concat(o.material)[0]?.name; const tri = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
          if (n === 'Trim' && tri === 2400 && !trimRef) { trimMat = o.material; trimRef = o; }
          if ((n === 'Pavers' || n === 'Marble') && tri === 12) { const p = o.geometry.attributes.position, v = new T.Vector3(), pts = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (!pts.some((q) => Math.abs(q[0] - v.x) < 0.01 && Math.abs(q[1] - v.z) < 0.01)) pts.push([v.x, v.z]); }
            const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length, cz = pts.reduce((s, q) => s + q[1], 0) / pts.length; pts.sort((a, b) => Math.atan2(a[1] - cz, a[0] - cx) - Math.atan2(b[1] - cz, b[0] - cx));
            (n === 'Marble' ? marbles : slabs).push({ pts, cx, cz, o }); } });
        if (trimMat) {
          const R0 = 19.0, R1 = 24.8, R2 = 30.235; // 링 경계석 중심 반지름
          const PROF = [[-0.07, -0.096], [0.07, -0.096], [0.14, 0.06], [0.07, 0.216], [-0.07, 0.216], [-0.14, 0.06]];
          const P = [], I = []; let built = 0, mainEnd = 0;
          const inPoly = (x, z, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
          // 2D 폴리라인(밖으로 offset된 중심선)을 따라 단면을 밀어 만듦, 꺾이는 곳은 연귀(mitre)
          const extrude = (line) => { const n = line.length; const dirs = []; for (let i = 0; i < n - 1; i++) { const dx = line[i + 1][0] - line[i][0], dz = line[i + 1][1] - line[i][1], l = Math.hypot(dx, dz); dirs.push([dx / l, dz / l]); }
            const base = P.length / 3;
            for (let i = 0; i < n; i++) { const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)]; let tx = a[0] + b[0], tz = a[1] + b[1]; const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl; const nx = -tz, nz = tx, k = 1 / Math.max(0.35, nx * -b[1] + nz * b[0]);
              for (const [u, y] of PROF) P.push(line[i][0] + nx * u * k, y, line[i][1] + nz * u * k); }
            const m = PROF.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = base + i * m + j, b2 = base + i * m + (j + 1) % m, c = a + m, d = b2 + m; I.push(a, c, b2, b2, c, d); }
            for (const e of [0, n - 1]) { const s = base + e * m; for (let j = 1; j < m - 1; j++) e ? I.push(s, s + j, s + j + 1) : I.push(s, s + j + 1, s + j); }
            built++; };
          // 판석 한 변(a→b)에서 반지름 rA~rB 구간(또는 대리석 단에 닿을 때까지)만 잘라 밖으로 0.07 띄운 중심선
          const sideLine = (a, b, out2, rA, rB, stop) => { const pts = []; const N = 60; let started = false; for (let i = 0; i <= N; i++) { const t = i / N, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, r = Math.hypot(x, z); const inside = r >= Math.min(rA, rB) && r <= Math.max(rA, rB) && !(stop && stop(x, z)); if (inside) { pts.push([x + out2[0] * 0.07, z + out2[1] * 0.07]); started = true; } else if (started) break; } return pts; };
          const outward = (a, b, cx, cz) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); let nx = dz / l, nz = -dx / l; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; } return [nx, nz]; };
          for (const s of slabs) { const { pts, cx, cz } = s; const rs = pts.map((q) => Math.hypot(q[0], q[1]));
            // 긴 변 두 개 (짧은 변은 링/건물 쪽)
            const edges = pts.map((a, i) => [a, pts[(i + 1) % pts.length]]).map(([a, b]) => ({ a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), out: outward(a, b, cx, cz) })).sort((x, y) => y.len - x.len).slice(0, 2);
            const isMain = Math.abs(cx) < 1 && cz > 20; // 남쪽 진입로
            const stop = (x, z) => marbles.some((m) => inPoly(x, z, m.pts));
            if (isMain) {
              const zEnd = Math.max(...pts.map((q) => q[1])); const endPts = pts.filter((q) => q[1] > zEnd - 0.01).sort((p1, p2) => p2[0] - p1[0]); // [오른쪽 끝, 왼쪽 끝]
              const right = edges.find((e) => e.out[0] > 0), left = edges.find((e) => e.out[0] < 0);
              for (const e of [right, left]) { const l1 = sideLine(e.a, e.b, e.out, R0, R1); if (l1.length > 1) extrude(l1); }
              // 링 바깥(R2)부터 길 끝까지 → 끝을 가로질러 → 반대쪽 R2까지, 모서리 연귀로 이어진 한 줄
              const segR = sideLine(right.a, right.b, right.out, R2, 99).sort((p1, p2) => p1[1] - p2[1]);
              const segL = sideLine(left.a, left.b, left.out, R2, 99).sort((p1, p2) => p2[1] - p1[1]);
              const eR = endPts[0], eL = endPts[endPts.length - 1];
              const cornR = [eR[0] + right.out[0] * 0.07, eR[1] + 0.07], cornL = [eL[0] + left.out[0] * 0.07, eL[1] + 0.07];
              const CW = LANE_HW + 0.07, BE = LHX.edge + 0.05; // (2027-01-02 길 마감) 끝을 가로막던 경계석을 가운데만 비우고 섬2 다리까지 꺾어 이음
              const lineR = [...segR.filter((q) => q[1] < cornR[1] - 0.3), cornR, [CW, cornR[1]], [CW, BE]], lineL = [[-CW, BE], [-CW, cornL[1]], cornL, ...segL.filter((q) => q[1] < cornL[1] - 0.3)];
              if (lineR.length > 3) extrude(lineR); if (lineL.length > 3) extrude(lineL); mainEnd = zEnd;
            } else if (rs.some((r) => r > 31) && rs.some((r) => r < R2)) { // 건물 앞 짧은 길: 링 바깥 ~ 건물 단까지
              for (const e of edges) { const l1 = sideLine(e.a, e.b, e.out, R2, 99, stop); if (l1.length > 1) { const last = l1[l1.length - 1], prev = l1[l1.length - 2], dx = last[0] - prev[0], dz = last[1] - prev[1], ll = Math.hypot(dx, dz); l1.push([last[0] + dx / ll * 0.12, last[1] + dz / ll * 0.12]); extrude(l1); } }
            } }
          for (const IS of ISLES) { if (IS.a === 0 && mainEnd) continue; const tx = IS.uz, tz = -IS.ux; for (const sd of [-1, 1]) { const o = sd * (LANE_HW + 0.07); extrude([[IS.ux * (R2 - 0.15) + tx * o, IS.uz * (R2 - 0.15) + tz * o], [IS.ux * (LHX.edge + 0.05) + tx * o, IS.uz * (LHX.edge + 0.05) + tz * o]]); } }
          if (I.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const g2 = g.toNonIndexed(); g.dispose(); g2.computeVertexNormals();
            const curbs = new T.Mesh(g2, trimMat); curbs.name = 'Theme2 path edging (finish)'; curbs.castShadow = !!trimRef.castShadow; curbs.receiveShadow = true; curbs.userData.visualOnly = true; out.add(curbs); curbs.userData.stats = { runs: built, tris: g2.attributes.position.count / 3 }; }
        }
      } catch (e) { console.warn('[theme2] path edging', e); }
      // (2027-01-02 길 마감) 다리 잇는 길 바닥: 고리길과 같은 보도블록(같은 재질 · 같은 무늬 크기). 길 자리의 나무 · 등 · 벤치는 옆으로 비키고 작은 풀 · 꽃은 숨김
      try {
        let pav = null; out.traverse((o) => { const m = o.isMesh && [].concat(o.material)[0]; if (!pav && m?.name === 'Pavers' && m.map) pav = m; });
        if (pav) {
          const P = [], U = [], N = [];
          for (const IS of ISLES) { const r0 = IS.a === 0 ? 35.7 : 29.95, r1 = LHX.edge + 0.02, tx = IS.uz, tz = -IS.ux, c = [[-LANE_HW, r0], [LANE_HW, r0], [LANE_HW, r1], [-LANE_HW, r1]].map(([s, r]) => [IS.ux * r + tx * s, 0.04, IS.uz * r + tz * s, s * 0.24, r * 0.24]);
            for (const k of [0, 2, 1, 0, 3, 2]) { P.push(c[k][0], c[k][1], c[k][2]); U.push(c[k][3], c[k][4]); N.push(0, 1, 0); } }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
          const lane = new T.Mesh(g, pav); lane.name = 'Theme2 bridge lanes (finish)'; lane.receiveShadow = true; lane.userData.visualOnly = true; out.add(lane);
        }
        // 고리길 경계석(링)이 길 입구를 가로막아 턱처럼 보였음 → 길 자리만 잘라 냄(잘린 끝은 길 양옆 경계석 속에 묻힘)
        out.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.visualOnly || [].concat(o.material)[0]?.name !== 'Trim') return; const g = o.geometry, p = g.attributes.position, idx = g.index ? g.index.array : null, n = idx ? idx.length : p.count, keep = [], a = new T.Vector3(); let cut = 0;
          for (let k = 0; k < n; k += 3) { a.set(0, 0, 0); for (let j = 0; j < 3; j++) a.add(new T.Vector3().fromBufferAttribute(p, idx ? idx[k + j] : k + j)); a.multiplyScalar(1 / 3).applyMatrix4(o.matrixWorld); const L = a.y < 0.4 && laneOf(a.x, a.z, -0.02); if (L && L.r < 30.7) cut++; else for (let j = 0; j < 3; j++) keep.push(idx ? idx[k + j] : k + j); }
          if (cut) g.setIndex(keep); });
        const m4 = new T.Matrix4(), v = new T.Vector3(), seen = new Set(), inst = [], plain = [];
        const walk = (o) => { if (seen.has(o) || o.name === 'lh-isles' || o.userData?.visualOnly) return; seen.add(o); if (o.isInstancedMesh) inst.push(o); else if (o.isMesh) plain.push(o); for (const ch of o.children) walk(ch); };
        walk(out); walk(scene);
        const mn = (o) => [].concat(o.material)[0]?.name || '';
        const anchors = []; // 나무 줄기 · 등 받침 · 벤치: 길 밖으로 옮길 거리(dx, dz)와 같이 움직일 반경
        const addA = (x, z, pad, to, rad) => { const L = laneOf(x, z, pad); if (!L || L.r < 30.2) return; const want = (L.s >= 0 ? 1 : -1) * to, d = want - L.s; anchors.push({ x, z, dx: L.I.uz * d, dz: -L.I.ux * d, rad }); };
        for (const o of inst) { const n = mn(o); if (!/^(WoodDark|LampStone)$/.test(n)) continue; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); if (v.y > 3) continue; n === 'WoodDark' ? addA(v.x, v.z, 1.3, LANE_HW + 1.6, 2.6) : addA(v.x, v.z, 0.5, LANE_HW + 0.7, 0.45); } }
        for (const o of plain) { if (mn(o) !== 'BenchIron') continue; const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()); addA(c.x, c.z, 0.9, LANE_HW + 1.1, 1.3); }
        const near = (x, z) => anchors.find((a) => Math.hypot(x - a.x, z - a.z) < a.rad);
        for (const o of inst) { let ch = false; const inv = new T.Matrix4().copy(o.matrixWorld).invert(), w = new T.Matrix4();
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); if (v.y > 10) continue; const a = near(v.x, v.z);
            if (a) { w.multiplyMatrices(o.matrixWorld, m4); w.elements[12] += a.dx; w.elements[14] += a.dz; m4.multiplyMatrices(inv, w); o.setMatrixAt(i, m4); ch = true; }
            else if (v.y < 2.6 && laneOf(v.x, v.z, 0.15) && laneOf(v.x, v.z, 0.15).r > 30.4) { m4.makeScale(0, 0, 0); o.setMatrixAt(i, m4); ch = true; } }
          if (ch) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere?.(); } }
        for (const o of plain) { if (!/^(BenchIron|Wood)$/.test(mn(o))) continue; const b = new T.Box3().setFromObject(o); if (b.getSize(v).x > 3 || b.max.y > 2) continue; const c = b.getCenter(new T.Vector3()), a = near(c.x, c.z); if (!a) continue; o.position.x += a.dx; o.position.z += a.dz; o.updateMatrix(); o.updateMatrixWorld(true); }
        if (typeof renderer !== 'undefined' && renderer?.shadowMap) renderer.shadowMap.needsUpdate = true;
      } catch (e) { console.warn('[theme2] bridge lanes', e); }
      if (sunHalo) sunHalo.visible = false;
      // Blender에서 만든 사실적인 노을 해 (주연 감광 원판 + 3겹 빛무리 + 가로 빛줄기), 늘 카메라를 향함, 아래쪽은 바다 뒤로 잠김
      new T.TextureLoader().load('assets/theme2/sun-v2.png', (st) => {
        st.colorSpace = T.SRGBColorSpace;
        const sun = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
        sun.position.copy(new T.Vector3(-230, 0, -470).normalize().multiplyScalar(470)).setY(12.5); // 원래 하늘 그림의 해가 있던 높이 (수평선 바로 위)
        sun.scale.set(210, 210, 1);
        sun.renderOrder = -1;
        scene.add(sun); sunParts.push(sun);
      });
      modelReady = true;
      loaderFinish();
      console.info('[theme2] lighthouse model', { draws, instanced: inst });
      if (active) notify('🗼 2층 · 등대 별빛 서고(1,000칸)에 오신 걸 환영해요.');
    }, (xhr) => { if (xhr && xhr.total) loaderSet(0.05 + 0.8 * (xhr.loaded / xhr.total), `등대와 바다를 불러오고 있어요… ${Math.round(100 * xhr.loaded / xhr.total)}%`); }, (err) => {
      console.warn('[theme2] model load failed', err);
      notify('2층 모델을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.');
      modelFailed = true; loaderSet(1, '불러오지 못했어요. 새로고침 후 다시 시도해 주세요.'); setTimeout(loaderHide, 3500);
    });

    // 1층과 같은 3D 이름표 (내 닉네임 · 이웃 보호자)
    const nameSprite = (text) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64;
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
      sp.scale.set(1.45, 0.36, 1); sp.position.set(0, 2.02, 0); sp.renderOrder = 15;
      sp.userData.setText = (t) => {
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 64);
        ctx.fillStyle = 'rgba(18, 25, 48, 0.82)';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 10, 228, 44, 22) : ctx.rect(14, 10, 228, 44); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 232, 194, 0.65)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff6e6'; ctx.font = '600 21px "Pretendard", system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33);
        tx.needsUpdate = true;
      };
      sp.userData.setText(text);
      return sp;
    };
    playerTag = nameSprite(readNickname());
    onLangRedraw(() => playerTag?.userData.setText(readNickname()));
    makeNameTag = nameSprite;

    // 석재 게시판 앞면: 1층 나무 게시판과 같은 글·기일 데이터를 석판 디자인으로 표시
    try {
      const faces = getPlazaBoards?.()?.enableStoneFaces?.();
      if (faces) {
        const labelSprite = (text) => {
          const c = document.createElement('canvas'); c.width = 512; c.height = 80;
          const ctx = c.getContext('2d');
          ctx.fillStyle = 'rgba(18, 25, 48, 0.84)';
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(8, 8, 496, 64, 32) : ctx.rect(8, 8, 496, 64); ctx.fill();
          ctx.strokeStyle = 'rgba(255, 232, 194, 0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
          ctx.fillStyle = '#fff6e6'; ctx.font = '600 28px "Pretendard", system-ui, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 256, 42);
          const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
          const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false }));
          sp.scale.set(2.9, 0.45, 1); sp.renderOrder = 14;
          return sp;
        };
        const month = new Date().getMonth() + 1;
        for (const b of STONE_BOARDS) {
          const tex = b.id === 'left' ? faces.left : faces.right;
          const m = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(0xffffff), emissiveIntensity: 0.42, roughness: 0.75, metalness: 0.02 });
          const plane = new T.Mesh(new T.PlaneGeometry(b.w, b.h), m);
          plane.position.set(b.cx + Math.sin(b.rotY) * 0.085, b.y, b.cz + Math.cos(b.rotY) * 0.085); // 2026-12-14 깜빡임: 돌 게시판 앞면과 1.4cm → 3.4cm
          m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2;
          plane.rotation.y = b.rotY;
          plane.userData.boardId = b.id;
          scene.add(plane);
          boardFaces.push(plane);
        }
      }
    } catch (e) { console.warn('[theme2] stone boards skipped', e); }
    // 내 캐릭터 (1층과 같은 캐릭터)
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.add(playerTag);
    // 1층 'UI 테마 · 방향키 · 캐릭터 설정'에서 꾸민 캐릭터를 2층에도 그대로
    try { if (window.__petstarwayAppearance) visitor.applyAppearance?.(window.__petstarwayAppearance); } catch {}

    // 안내데스크·추억공방: 건물을 누르면 1층과 같은 안내 / 추억 공방 화면이 열림
    for (const b of BUILDINGS) {
      const hb = new T.Mesh(new T.BoxGeometry(b.w, 6.5, b.d), new T.MeshBasicMaterial({ visible: false }));
      hb.position.set(b.x, 3.2, b.z);
      hb.rotation.y = b.rotY;
      hb.userData.buildingId = b.id;
      scene.add(hb);
      buildingHits.push(hb);
    }
    // 2026-12-22 건물 고급화: 두 건물 뒷벽(바다 쪽 산책로에서 보임)이 창 없는 민벽이었음 → 덟문 달린 아치창 판 (데스크 2 · 공방 3, 한 메시). 벽 자리는 가운데서 잰 거리(Blender 모델)
    {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 290; const g = cv.getContext('2d');
      g.setTransform(256 / 2.4, 0, 0, -290 / 2.72, 0, 290 * 2.6 / 2.72); // 미터 단위 · y 위로 · 창턱 아래 끝 = -0.12
      const R = (x0, y0, x1, y1, c) => { g.fillStyle = c; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
      for (const x0 of [0, 1.9]) { R(x0, 0, x0 + 0.5, 2.2, '#8fa89a'); for (let y = 0.12; y < 2.1; y += 0.1) R(x0 + 0.05, y, x0 + 0.45, y + 0.035, 'rgba(40,60,50,.35)'); R(x0, 0, x0 + 0.5, 0.04, '#6f877a'); R(x0, 2.16, x0 + 0.5, 2.2, '#6f877a'); } // 덟문 (루버)
      const arch = (x0, x1, y1, r) => { g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1, y1); g.arc((x0 + x1) / 2, y1, r, 0, Math.PI); g.closePath(); };
      g.fillStyle = '#f4ece0'; arch(0.55, 1.85, 1.95, 0.65); g.fill(); // 창틀
      const gr = g.createLinearGradient(0, 2.5, 0, 0.1); gr.addColorStop(0, '#f2c2b4'); gr.addColorStop(0.45, '#a98aa8'); gr.addColorStop(1, '#5b4a6a'); g.fillStyle = gr; arch(0.63, 1.77, 1.95, 0.57); g.fill(); // 노을이 비친 유리
      g.fillStyle = 'rgba(255,214,160,.28)'; g.fillRect(0.63, 0.1, 1.14, 0.9);
      g.fillStyle = '#f4ece0'; R(1.18, 0.1, 1.22, 2.5, '#f4ece0'); R(0.63, 0.72, 1.77, 0.76, '#f4ece0'); R(0.63, 1.38, 1.77, 1.42, '#f4ece0'); R(0.63, 1.93, 1.77, 1.97, '#f4ece0'); // 창살
      R(0.45, -0.12, 1.95, 0.02, '#efe6d8'); R(0.45, -0.12, 1.95, -0.09, 'rgba(0,0,0,.18)'); // 창턱
      g.beginPath(); g.moveTo(1.1, 2.52); g.lineTo(1.3, 2.52); g.lineTo(1.34, 2.68); g.lineTo(1.06, 2.68); g.closePath(); g.fill(); // 키스톤
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      const P = [], N = [], U = [];
      for (const [id, half, xs] of [['desk', 2.98, [-1.9, 1.9]], ['shop', 4.01, [-3.4, 0, 3.4]]]) {
        const b = BUILDINGS.find((q) => q.id === id), c = Math.cos(b.rotY), s = Math.sin(b.rotY), dz = -(half + 0.03);
        const W = (lx, lz) => [b.x + lx * c + lz * s, b.z - lx * s + lz * c], nx = -s, nz = -c; // 뒷벽 바깥 방향
        for (const lx of xs) {
          const [ax, az] = W(lx + 1.2, dz), [bx, bz] = W(lx - 1.2, dz), y0 = 0.93, y1 = 3.65; // 밖에서 볼 때 왼쪽 = 지역 +x
          P.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az); U.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); for (let k = 0; k < 6; k++) N.push(nx, 0, nz);
        }
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      const wm = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 }));
      wm.name = 'lh-back-windows'; wm.receiveShadow = true; scene.add(wm);
    }
    // 바깥 안내데스크 건물에는 카운터·직원 없음 (안내는 실내 로비에서)

    // 방문객 NPC: 산책로 · 광장 · 아트리움 · 서가 발코니를 천천히 걸음
    const palette = ['#8ea8d8', '#b89ad9', '#8bc9b5', '#e8a8b8', '#d8be8a', '#7fa9c9', '#a8b896', '#f0b48a'];
    const zones = [
      ...Array.from({ length: 5 }, () => ({ kind: 'ring', rMin: 30.2, rMax: 34.3, y: () => 0.03 })),
      ...Array.from({ length: 4 }, () => ({ kind: 'plaza', rMin: 14.6, rMax: 18.4, y: () => 0.1 })),
      ...Array.from({ length: 3 }, () => ({ kind: 'atrium', rMin: 4.0, rMax: 6.2, y: () => BASE_Y + 0.05 })),
      ...[2, 4, 6, 8].map((l) => ({ kind: 'deck', level: l, rMin: octA(l) - 1.4, rMax: octA(l) - 0.6, y: () => floorY(l) })),
    ];
    zones.length = 0; // 방문객 NPC 없음 (2026-12-06 태현님 요청)
    zones.forEach((z, i) => {
      const a = measuredCharacter(avatarHeight * (0.92 + hash(i + 40) * 0.12), palette[i % palette.length]);
      scene.add(a.g);
      if (i < 3) a.g.add(nameSprite(['달빛산책', '봄날의기억', '별하늘가족'][i]));
      const span = z.kind === 'deck' ? [THETA0 + 0.15, THETA0 + THETA_SPAN - 0.15] : null;
      const ang = span ? span[0] + hash(i + 3) * (span[1] - span[0]) : hash(i + 3) * Math.PI * 2;
      const r = z.rMin + hash(i + 4) * (z.rMax - z.rMin);
      npcs.push({ a, z, span, ang, r, tAng: ang, tR: r, wait: hash(i) * 3, speed: 0.9 + hash(i + 9) * 0.5, phase: 0, heading: 0, px: null, pz: null });
    });
  }

  function updateNpcs(dt, time) {
    for (const n of npcs) {
      let moving = false;
      if (n.wait > 0) n.wait -= dt;
      else {
        const dA = n.tAng - n.ang, dR = n.tR - n.r;
        const distLeft = Math.hypot(dA * n.r, dR);
        if (distLeft < 0.05) {
          n.wait = 1 + Math.random() * 4;
          const step = (0.6 + Math.random() * 1.6) / Math.max(3, n.r) * 3 * (Math.random() < 0.5 ? -1 : 1);
          n.tAng = n.ang + step;
          if (n.span) n.tAng = Math.max(n.span[0], Math.min(n.span[1], n.tAng));
          n.tR = n.z.rMin + Math.random() * (n.z.rMax - n.z.rMin);
        } else {
          const s = Math.min(1, (n.speed * dt) / distLeft);
          n.ang += dA * s; n.r += dR * s;
          moving = true;
        }
      }
      const rr = n.z.kind === 'deck' ? n.r / Math.cos(n.ang - OCT_C[octWall(n.ang)]) : n.r;
      const x = Math.sin(n.ang) * rr, z = Math.cos(n.ang) * rr, y = n.z.y();
      const d = n.px == null ? 0 : Math.hypot(x - n.px, z - n.pz);
      if (moving && d > 1e-4) {
        const target = headingYaw(x - n.px, z - n.pz);
        const delta = T.MathUtils.euclideanModulo(target - n.heading + Math.PI, Math.PI * 2) - Math.PI;
        n.heading += delta * (1 - Math.exp(-dt * 8));
      }
      n.phase += Math.min(d, 0.3) * STEP_PHASE_PER_METER / n.a.dimensions.scale;
      n.a.g.rotation.y = n.heading;
      n.a.place(x, y, z);
      n.a.update(dt, moving ? n.speed / n.a.dimensions.scale : 0, n.phase, time);
      n.a.anchorFeet?.(y);
      n.px = x; n.pz = z;
    }
  }

  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  function openStoneBoard(id, where = 't2') {
    const pbs = getPlazaBoards?.();
    if (!pbs) return;
    if (id === 'left') {
      pbs.openBulletin?.();
      const dlg = document.getElementById('slBoardDialog');
      const h2 = dlg?.querySelector('.sl-dialog-head h2');
      const sub = dlg?.querySelector('.sl-dialog-head .sl-sub');
      if (h2) {
        const orig = h2.textContent, origSub = sub?.textContent;
        h2.textContent = where === 't3' ? '🏯 궁궐 마당 게시판' : '🏛️ 별빛 서고 석재 게시판';
        if (sub) sub.textContent = where === 't3' ? '별빛 궁궐 마당을 찾은 보호자님들이 따뜻한 안부와 추억을 나누는 게시판입니다.' : '등대 별빛 서고를 찾은 보호자님들이 따뜻한 안부와 추억을 나누는 석재 게시판입니다.';
        dlg.addEventListener('close', () => { h2.textContent = orig; if (sub && origSub != null) sub.textContent = origSub; }, { once: true });
      }
    } else {
      pbs.openMonthAnniversary?.();
    }
  }
  function pick(cx, cy) {
    if (GH && !inside) { const rh = cv.getBoundingClientRect(); ndc.set(((cx - rh.left) / rh.width) * 2 - 1, -((cy - rh.top) / rh.height) * 2 + 1); raycaster.setFromCamera(ndc, camera); if (GH.pick(raycaster)) return; }
    if (inside) {
      const rr = cv.getBoundingClientRect();
      ndc.set(((cx - rr.left) / rr.width) * 2 - 1, -((cy - rr.top) / rr.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const ih = raycaster.intersectObjects(interiorHits, false)[0];
      if (ih) {
        const act = ih.object.userData.action;
        if (act === 'exit') return exitBuilding();
        if (act === 'guide') return guide();
        if (act === 'workshop') { shopStaff?.nod?.(); return openWorkshop(); }
      }
      return;
    }
    if (LX?.pickables.length) { // 등대 섬 체험 3곳
      const rx = cv.getBoundingClientRect();
      ndc.set(((cx - rx.left) / rx.width) * 2 - 1, -((cy - rx.top) / rx.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const xh = raycaster.intersectObjects(LX.pickables.map((p) => p.mesh), false)[0];
      if (xh && xh.distance < 14) {
        const d = (o) => (o ? o.distance : Infinity), oc = modelRoot ? raycaster.intersectObject(modelRoot, true)[0] : null;
        if (xh.distance < Math.min(d(oc) + 0.35, d(raycaster.intersectObjects(buildingHits, false)[0]), d(raycaster.intersectObjects(boardFaces, false)[0]), d(raycaster.intersectObject(frames, false)[0]))) { clearSelection(); LX.pickables.find((p) => p.mesh === xh.object)?.onPick(xh); return; }
      }
    }
    if (SHX?.pickables.length) { // 바닷가 체험 아홉 가지 (shore-exp.js), 가림 검사는 위 섬 체험과 같음
      const rx = cv.getBoundingClientRect();
      ndc.set(((cx - rx.left) / rx.width) * 2 - 1, -((cy - rx.top) / rx.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const xh = raycaster.intersectObjects(SHX.pickables.map((p) => p.mesh), false)[0];
      if (xh && xh.distance < 14) {
        const d = (o) => (o ? o.distance : Infinity), oc = modelRoot ? raycaster.intersectObject(modelRoot, true)[0] : null;
        if (xh.distance < Math.min(d(oc) + 0.35, d(raycaster.intersectObjects(buildingHits, false)[0]), d(raycaster.intersectObjects(boardFaces, false)[0]), d(raycaster.intersectObject(frames, false)[0]))) { clearSelection(); SHX.pickables.find((p) => p.mesh === xh.object)?.onPick(xh); return; }
      }
    }
    if (skyBoardHits.length) {
      const rs = cv.getBoundingClientRect();
      ndc.set(((cx - rs.left) / rs.width) * 2 - 1, -((cy - rs.top) / rs.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.intersectObjects(skyBoardHits, false)[0]) { clearSelection(); return window.__pswBillboard?.open?.(); }
    }
    if (boardFaces.length) {
      const rect0 = cv.getBoundingClientRect();
      ndc.set(((cx - rect0.left) / rect0.width) * 2 - 1, -((cy - rect0.top) / rect0.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const bh = raycaster.intersectObjects(boardFaces, false)[0];
      const fh = raycaster.intersectObject(frames, false)[0];
      if (bh && (!fh || bh.distance < fh.distance)) { clearSelection(); return openStoneBoard(bh.object.userData.boardId); }
    }
    if (buildingHits.length) {
      const rect1 = cv.getBoundingClientRect();
      ndc.set(((cx - rect1.left) / rect1.width) * 2 - 1, -((cy - rect1.top) / rect1.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hh = raycaster.intersectObjects(buildingHits, false)[0];
      const fh2 = raycaster.intersectObject(frames, false)[0];
      if (hh && (!fh2 || hh.distance < fh2.distance)) {
        clearSelection();
        return enterBuilding(hh.object.userData.buildingId);
      }
    }
    const rect = cv.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(frames, false)[0];
    if (!hit || hit.instanceId == null) return clearSelection();
    if (modelRoot) {                                                  // 벽·계단 뒤에 가려진 칸은 클릭되지 않게
      const oc = raycaster.intersectObject((isle && isleTowers[ISLES.findIndex((i) => i.num === isle)]) || modelRoot, true)[0];
      if (oc && oc.distance < hit.distance - 0.35) return clearSelection();
    }
    select(hit.instanceId);
  }
  // 등대섬(lhx.js): 섬마다 본섬과 같은 등대가 있고, 서 있는 섬의 서가에 그 섬 자리 번호(LH-I02-01-001)를 붙여 보여 줌. isle = 지금 번호가 붙은 섬(0 = 본섬)
  let isle = 0, demoPhotos = [];
  function seatLabel(s) { return `${isle ? isleName(isle) + ' · ' : ''}서가 ${String(s.level + 1).padStart(2, '0')} · ${s.n + 1}번 칸`; }
  const isleHere = () => onBridge(player.x, player.z) || isleAt(player.x, player.z);
  const towerR = () => { const L = isleLocal(player.x, player.z); return L ? Math.hypot(L.lx, L.lz) : Math.hypot(player.x, player.z); }; // 서 있는 섬 등대 가운데에서 잰 거리
  function applySeats() {
    for (const s of seatMap) if (s) { s.id = isle ? isleSeatId(isle, s.level, s.n) : seatId(s.level, s.n); s.occupied = s.mine = false; s.name = s.photo = ''; }
    if (!isle) for (const [idx, key] of demoPhotos) {
      const s = seatMap[idx];
      if (!s) continue;
      const k = PHOTO_KEYS.indexOf(key);
      s.occupied = true;
      s.name = DEMO_NAMES[(k >= 0 ? k : idx) % DEMO_NAMES.length];
      s.photo = `assets/thumbs/${key}.webp`;
    }
    for (const p of readPaidSeats()) { const s = seatMap.find((x) => x && x.id === p.seat); if (s) { s.occupied = true; s.mine = true; s.name = p.name || '우리 아이'; } } // 테스트 결제한 내 자리
    const empty = seatMap.filter((s) => !s.occupied).length;
    const cnt = document.getElementById('lhCount');
    if (cnt) cnt.textContent = `${isle ? isleName(isle) + ' · ' : ''}서가 10층 · 1,000칸 · 빈자리 ${empty.toLocaleString()}칸`;
  }
  function setIsle(k) {
    if (k === isle) return; isle = k;
    const I = ISLES.find((i) => i.num === k); // 칸 상자 · 등대 안 불빛을 그 섬 등대로 옮김
    if (frames) { frames.matrixAutoUpdate = false; frames.matrix.copy(I ? isleMatrix(T, I) : new T.Matrix4()); frames.updateMatrixWorld(true); }
    for (const pl of towerLights) { const [x, z] = I ? isleWorld(I, 0, -2) : [0, -2]; pl.position.set(x, pl.position.y, z); }
    clearSelection(); applySeats(); if (pick2.open) renderPicker2();
  }
  function islePetTick() { // 섬 중심 75m 안에 들어오면 그 섬 동물의 Tripo 실사 모델을 받아 코드 모형과 바꿈 (2026-12-25)
    for (const p of islePets) {
      if (p.load || Math.hypot(player.x - p.I.x, player.z - p.I.z) > 75) continue;
      p.load = true;
      new GLTFLoader().load(islePetUrl(p.ii), (gltf) => {
        const real = fitIslePet(T, gltf.scene, p.ii); real.matrixAutoUpdate = false; real.matrix.copy(p.pet.matrix);
        p.g.remove(p.pet); p.pet.geometry.dispose(); p.pet.material.dispose(); p.g.add(real); p.pet = real;
      }, undefined, (e) => console.warn('[theme2] isle pet glb', e));
    }
  }
  function isleTick() { // 섬 땅에 올라서면 그 섬 서가로, 본섬으로 돌아오면 본섬 서가로 (다리 위에서는 그대로)
    if (inside || ride || GH?.inHall || player.y < -30 || pick2.open) return;
    const I = isleAt(player.x, player.z);
    if (I) { if (isle !== I.num) { setIsle(I.num); { const n = isleNameIn(I.num, lhLang()); notify([`🏝️ ${n}에 왔어요. 본섬과 똑같은 10층 등대 서고에 이 섬 자리 1,000칸이 있어요.`, `🏝️ ${n}: the same 10-floor lighthouse library as the main island, with 1,000 spots of its own.`, `🏝️ ${n}に着きました。本島と同じ10階建ての灯台書庫に、この島の1,000区画があります。`, `🏝️ 来到${n}。这里有与本岛相同的10层灯塔书库，岛上有1,000个位置。`, `🏝️ 來到${n}。這裡有與本島相同的10層燈塔書庫，島上有1,000個位置。`, `🏝️ ${n}: la misma biblioteca del faro de 10 plantas que la isla principal, con 1.000 lugares propios.`, `🏝️ ${n} : la même bibliothèque du phare sur 10 étages que l'île principale, avec 1 000 places.`, `🏝️ ${n}: dieselbe 10-stöckige Leuchtturmbibliothek wie auf der Hauptinsel, mit eigenen 1.000 Plätzen.`, `🏝️ ${n}: thư viện hải đăng 10 tầng giống đảo chính, với 1.000 chỗ riêng.`][lhLang()]); } } return; }
    if (isle && !onBridge(player.x, player.z)) setIsle(0);
  }
  function clearSelection() {
    selected = -1;
    if (selectMesh) selectMesh.visible = false;
    card.classList.remove('is-on');
  }
  function select(idx) {
    selected = idx;
    const s = seatMap[idx];
    if (pick2.open) { pick2.level = s.level; const col = s.n % COLS; pick2.wall = Math.floor(col / 5); renderPicker2(); }
    frames.getMatrixAt(idx, selectMesh.matrix); selectMesh.matrix.premultiply(frames.matrix);
    selectMesh.matrixWorldNeedsUpdate = true;
    selectMesh.visible = true;
    const label = seatLabel(s);
    const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); // 이름·번호·사진 주소를 HTML 로 넣기 전에 거름
    card.innerHTML = s.occupied
      ? `<div class="lh-row">${s.photo ? `<img src="${esc(s.photo)}" alt="">` : ''}<div><strong>${s.mine ? '🐾 ' : ''}${esc(s.name)}</strong><small>${label} · ${esc(s.id)}</small><br><small>${s.mine ? '내 아이 자리예요' : '예시로 등록된 자리예요'}</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button></div>`
      : `<div class="lh-row"><div><strong>빈자리 · ${label}</strong><small>등대 별빛 서고 · ${s.id}</small><br><small>노을 바다가 보이는 서가 자리예요</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button><button type="button" class="lh-primary" data-act="reg">이 자리 등록하기</button></div>`;
    card.classList.add('is-on');
  }
  card.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'close') clearSelection();
    if (act === 'reg' && selected >= 0) openCheckout(selected);
  });

  // ---------- 자리 등록 · 결제 (2026-12-23 대표 지시: 결제창이 열리는 길을 모든 테마에서 테마1과 같게) ----------
  // '이 자리 등록하기' → 테마3~8 · 기억의 정원과 같은 안내데스크 패널(아이 이름 · 동의) → 결제하기
  // 본섭 = 테마1과 같은 서버 주문(seat-payment.js: 주문 내용 확인 → 토스 결제창), 미리보기 = 테마1과 같은 시험 결제창(intl-checkout.js, 페이지 이동 없이 화면 위에)
  ensureDeskCss();
  const ck = document.createElement('aside');
  ck.id = 'lhCheckout'; ck.className = 'psw-desk'; ck.setAttribute('role', 'dialog'); ck.setAttribute('aria-label', '자리 등록 · 결제');
  document.body.appendChild(ck);
  for (const ev of ['keydown', 'keyup']) ck.addEventListener(ev, (e) => { if (e.key !== 'Escape') e.stopPropagation(); }); // 이름을 쳐도 캐릭터가 움직이지 않게
  let ckSeat = -1, ckBusy = false;
  function openCheckout(idx) {
    const s = seatMap[idx]; if (!s || s.occupied) return;
    ckSeat = idx;
    let pet = ''; try { pet = localStorage.getItem('petstarway_lh_petname') || ''; } catch {}
    if (pick2.open) closePicker2(); card.classList.remove('is-on');
    ck.innerHTML = `<div class="t4d-head"><div><p class="t4d-k">등대 별빛 서고 · 안내데스크</p><h2>🗼 자리 등록 · 결제</h2></div><button type="button" class="t4d-x" data-ck="close" aria-label="닫기">✕</button></div>
      <div class="t4d-body"><div class="t4d-sec"><p class="t4d-l">자리 등록</p><div class="t4d-card"><p>${seatLabel(s)}<br><code>${s.id}</code></p>
        <label class="t4d-l" for="ckPet" style="display:block;margin-top:10px">자리에 새길 아이 이름</label>
        <input id="ckPet" class="t4d-in" maxlength="20" placeholder="예: 코코" value="${pet.replace(/[&<>"]/g, '')}">
        <input type="checkbox" id="ckAgree" checked hidden>
        <button type="button" class="t4d-go" data-ck="pay" disabled>자리 등록하기</button>
        <div class="t4d-msg" id="ckMsg"></div>
        <p class="t4d-note">등록하기를 누르면 바로 자리가 등록돼요.</p></div></div>
        <div class="t4d-row"><button type="button" class="t4d-b" data-ck="close">← 자리 다시 고르기</button></div></div>`;
    ck.classList.add('on');
    syncGo();
  }
  function closeCheckout() { ck.classList.remove('on'); ckSeat = -1; }
  const syncGo = () => { const go = ck.querySelector('[data-ck="pay"]'); if (go) go.disabled = ckBusy || !(ck.querySelector('#ckPet')?.value.trim() && ck.querySelector('#ckAgree')?.checked); };
  ck.addEventListener('input', syncGo); ck.addEventListener('change', syncGo);
  ck.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ck === 'close') return closeCheckout();
    if (b.dataset.ck === 'pay' && ckSeat >= 0 && !ckBusy) {
      const msg = ck.querySelector('#ckMsg'); const say = (t) => { msg.textContent = t; msg.classList.add('on'); };
      const s = seatMap[ckSeat]; const pet = ck.querySelector('#ckPet').value.trim();
      try { localStorage.setItem('petstarway_lh_petname', pet); } catch {}
      ckBusy = true; syncGo(); b.textContent = '등록 중…'; msg.classList.remove('on');
      try {
        if (await liveMode()) await window.petstarwaySeats.pay({ id: s.id, name: pet, description: `2층 등대 별빛 서고 · ${seatLabel(s)}` });
        else {
          const r = await openIntlCheckout({ orderId: 'psw_lh_' + Date.now().toString(36) });
          if (r?.status !== 'DONE') throw Error('결제를 완료하지 못했어요.');
          addPaidSeat({ seat: s.id, name: pet, at: Date.now() }); closeCheckout(); applySeats();
          notify(`✨ ${s.id} 자리 등록이 끝났어요. 별빛 기능 › 등록 자리 확인에서 볼 수 있어요.`);
        }
      } catch (err) {
        const code = err?.code || '';
        say(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.' : (err?.message || '자리를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.'));
      } finally { ckBusy = false; b.textContent = '자리 등록하기'; syncGo(); }
    }
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ck.classList.contains('on')) closeCheckout(); });
  // 토스 결제창에서 돌아왔을 때 결과 안내 (?lhpay=success|fail)
  {
    const q = new URLSearchParams(location.search), r = q.get('lhpay');
    if (r) {
      let info = null; try { info = JSON.parse(sessionStorage.getItem('petstarway.lh.testpay')); } catch {}
      const seat = info?.seat || '';
      const okPay = !LIVE_HOST && r === 'success' && q.get('amount') === '2900' && SEAT_RE.test(seat) && (!info?.orderId || info.orderId === q.get('orderId'));
      if (okPay) { addPaidSeat({ seat, name: info?.name || '', at: Date.now() }); try { sessionStorage.removeItem('petstarway.lh.testpay'); } catch {} }
      if (!LIVE_HOST) setTimeout(() => notify(okPay
        ? `✨ ${seat} 자리 등록이 완료됐어요. 별빛 기능 › 등록 자리 확인에서 볼 수 있어요.`
        : r === 'success' ? '💳 결제 정보를 확인하지 못해 자리를 등록하지 않았어요. 다시 시도해 주세요.'
        : `💳 결제가 완료되지 않았어요${q.get('message') ? ' · ' + q.get('message') : ''}. 다시 시도해 주세요.`), 2500);
      ['lhpay', 'paymentKey', 'orderId', 'amount', 'paymentType', 'code', 'message'].forEach((k) => q.delete(k));
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
  }

  // ---------- 1층 ↔ 2층 전환 버튼 (별빛 기능 독) ----------
  const switchBtn = document.createElement('button');
  switchBtn.type = 'button';
  switchBtn.id = 'slTheme2LighthouseBtn';
  switchBtn.className = 'sl-dock-btn';
  const syncBtn = () => { switchBtn.innerHTML = '<span>🛗 테마 엘리베이터</span>'; };
  syncBtn();
  switchBtn.addEventListener('click', () => openElevator()); // 테마 엘리베이터: 테마1·테마2 선택 창
  const mountBtn = () => {
    const grid = document.querySelector('.sl-dock-grid');
    if (grid && !switchBtn.isConnected) grid.append(switchBtn);
    return !!grid;
  };
  if (!mountBtn()) {
    const iv = setInterval(() => { if (mountBtn()) clearInterval(iv); }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }


  // ---------- 테마 엘리베이터 (테마1 ↔ 테마2 선택 창 + 엘리베이터 문 전환) ----------
  const evStyle = document.createElement('style');
  evStyle.textContent = `
  #lhElevator{position:fixed;inset:0;z-index:2300;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(9,11,28,.58);backdrop-filter:blur(4px);font-family:"Pretendard",system-ui,sans-serif}
  #lhElevator.is-on{display:flex;animation:evFade .22s ease}
  @keyframes evFade{from{opacity:0}to{opacity:1}}
  #lhElevator .ev-box{width:min(1120px,100%);max-height:calc(100vh - 36px);overflow:auto;border-radius:24px;padding:22px 22px 20px;background:linear-gradient(180deg,rgba(28,32,58,.98),rgba(18,21,40,.98));border:1px solid rgba(232,196,140,.45);box-shadow:0 30px 80px rgba(5,6,20,.55),inset 0 1px 0 rgba(255,255,255,.06);color:#f7efe3}
  #lhElevator .ev-head{display:flex;align-items:center;gap:14px;margin-bottom:16px}
  #lhElevator .ev-floor{flex:none;min-width:58px;height:58px;padding:0 8px;box-sizing:border-box;border-radius:14px;display:grid;place-items:center;background:#0b0d18;border:2px solid #c9a46a;box-shadow:inset 0 0 12px rgba(255,170,80,.25);font:800 17px/1.1 "Pretendard",monospace;text-align:center;color:#ffb35c;text-shadow:0 0 10px rgba(255,160,70,.8);letter-spacing:1px}
  #lhElevator .ev-k{margin:0;font-size:11px;letter-spacing:.24em;font-weight:700;color:#e2bd84}
  #lhElevator h2{margin:3px 0 2px;font-size:22px;font-weight:800;color:#fff6ea}
  #lhElevator .ev-sub{margin:0;font-size:13px;color:#c9c3d6}
  #lhElevator .ev-x{margin-left:auto;align-self:flex-start;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:15px;cursor:pointer}
  #lhElevator .ev-list{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
  @media (max-width:1100px) and (min-width:721px){#lhElevator .ev-list{grid-template-columns:1fr 1fr}}
  #lhElevator .ev-card[data-ev="t3p"] .ev-no{color:#ffe2a0;border-color:#d9a85a}
  #lhElevator .ev-card[data-ev="t4u"] .ev-no{color:#bfe3ff;border-color:#7fb2e6}
  #lhElevator .ev-card[data-ev="t5c"] .ev-no{color:#ffd0a8;border-color:#e0703a}
  #lhElevator .ev-card[data-ev="t6j"] .ev-no{color:#ffc8d8;border-color:#e07090}
  #lhElevator .ev-card[data-ev="t7sg"] .ev-no{color:#bff3df;border-color:#3fbf98}
  #lhElevator .ev-card[data-ev="t8in"] .ev-no{color:#ffd9a6;border-color:#e0913f}
  #lhElevator .ev-list{grid-template-columns:repeat(3,1fr)}
  .sl-dock-grid > #slTheme2LighthouseBtn:nth-child(odd):last-child{grid-column:1/-1}
  #lhElevator .ev-tag{position:absolute;left:12px;top:10px;z-index:1;padding:4px 9px;border-radius:999px;background:rgba(255,140,90,.92);color:#2a1206;font-size:11px;font-weight:800;letter-spacing:.02em}
  #lhElevator .ev-card[data-ev="t3"] .ev-no{color:#ffc58f;border-color:#ff9a6a}
  @media (max-width:720px){#lhElevator .ev-list{grid-template-columns:1fr}#lhElevator .ev-box{padding:18px 16px 16px}#lhElevator h2{font-size:19px}}
  #lhElevator .ev-card{all:unset;box-sizing:border-box;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;cursor:pointer;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
  #lhElevator .ev-card:hover,#lhElevator .ev-card:focus-visible{transform:translateY(-3px);border-color:#e2bd84;box-shadow:0 14px 34px rgba(0,0,0,.35)}
  #lhElevator .ev-img{position:relative;aspect-ratio:16/9;background-size:cover;background-position:center}
  #lhElevator .ev-img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(10,12,26,.55))}
  #lhElevator .ev-no{position:absolute;left:12px;bottom:10px;z-index:1;padding:4px 10px;border-radius:8px;background:rgba(11,13,24,.82);border:1px solid #c9a46a;color:#ffb35c;font:800 13px/1.2 "Pretendard",monospace}
  #lhElevator .ev-badge{position:absolute;right:10px;top:10px;z-index:1;display:none;padding:5px 10px;border-radius:999px;background:#f2c47f;color:#2a1d0c;font-size:12px;font-weight:800}
  #lhElevator .ev-card.is-here .ev-badge{display:block}
  #lhElevator .ev-body{padding:13px 15px 15px;display:flex;flex-direction:column;gap:6px;flex:1}
  #lhElevator .ev-t{margin:0;font-size:16px;font-weight:800;color:#fff4e4}
  #lhElevator .ev-d{margin:0;font-size:13px;line-height:1.55;color:#cfc8da}
  #lhElevator .ev-go{margin-top:auto;padding-top:6px;font-size:13px;font-weight:800;color:#f2c47f}
  #lhElevator .ev-card.is-here .ev-go{color:#9b95ab}
  #lhEvDoors{position:fixed;inset:0;z-index:2600;pointer-events:none;display:flex}
  #lhEvDoors .d{flex:1;background:linear-gradient(90deg,#8d8a92,#d9d6dc 45%,#a6a3ab 55%,#7e7b84);transform:translateX(-101%);transition:transform .42s cubic-bezier(.6,0,.3,1)}
  #lhEvDoors .d.r{transform:translateX(101%);background:linear-gradient(90deg,#7e7b84,#a6a3ab 45%,#d9d6dc 55%,#8d8a92)}
  #lhEvDoors.shut .d{transform:none}
  #lhEvDoors .ind{position:absolute;left:50%;top:14%;transform:translateX(-50%);padding:8px 16px;border-radius:10px;background:#0b0d18;border:2px solid #c9a46a;color:#ffb35c;font:800 26px/1 "Pretendard",monospace;text-shadow:0 0 10px rgba(255,160,70,.8);opacity:0;transition:opacity .2s}
  #lhEvDoors.shut .ind{opacity:1}
  `;
  document.head.append(evStyle);
  const elev = document.createElement('div');
  elev.id = 'lhElevator';
  elev.innerHTML = `<div class="ev-box" role="dialog" aria-modal="true" aria-label="테마 엘리베이터">
    <div class="ev-head"><div class="ev-floor" data-ev="ind">테마1</div><div><p class="ev-k">별빛 숲 엘리베이터</p><h2>테마 엘리베이터</h2><p class="ev-sub">가고 싶은 테마를 누르면 엘리베이터로 바로 이동해요.</p></div><button type="button" class="ev-x" data-ev="close" aria-label="닫기">✕</button></div>
    <div class="ev-list">
      <button type="button" class="ev-card" data-ev="t1"><div class="ev-img" style="background-image:url('assets/theme2/elevator-theme1.jpg')"><span class="ev-badge">지금 여기</span><span class="ev-no">테마1</span></div>
        <div class="ev-body"><p class="ev-t">🌸 테마1 · 별빛 벚꽃 정원</p><p class="ev-d">밤하늘 아래 커다란 벚꽃나무와 원형 산책로를 따라 정원 10곳에 추모 자리가 있어요. 안내데스크·추억 공방·노을 언덕도 함께 둘러볼 수 있어요.</p><span class="ev-go">테마1로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t2"><div class="ev-img" style="background-image:url('assets/theme2/elevator-theme2.jpg')"><span class="ev-badge">지금 여기</span><span class="ev-no">테마2</span></div>
        <div class="ev-body"><p class="ev-t">🗼 테마2 · 등대 별빛 서고</p><p class="ev-d">노을빛 바다 언덕 위 하얀 등대 10층 서가 1,000칸과, 다리로 이어진 등대섬 9곳(섬마다 같은 등대 · 1,000칸)에 추모 자리가 있어요. 해변 산책로와 정원, 대관람차도 함께 즐길 수 있어요.</p><span class="ev-go">테마2로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t3p"><div class="ev-img" style="background-image:url('assets/theme3/elevator-palace.jpg?v=20261210t5w')"><span class="ev-badge">지금 여기</span><span class="ev-no">테마3</span></div>
        <div class="ev-body"><p class="ev-t">🏯 테마3 · 별빛 궁궐 마당</p><p class="ev-d">산자락 아래 한옥 궁궐, 별빛전 봉안당과 그 아래 지하 별빛궁, 북쪽 별빛 신실에 추모 자리 10,365칸이 있어요. 석등 길을 따라 월대와 별빛전까지 걸어 보세요.</p><span class="ev-go">테마3으로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t4u"><div class="ev-img" style="background-image:url('assets/theme4/elevator-usa.jpg?v=20261210t5w')"><span class="ev-tag">NEW</span><span class="ev-badge">지금 여기</span><span class="ev-no">테마4</span></div>
        <div class="ev-body"><p class="ev-t">🗽 테마4 · 백악관 별빛 기념관</p><p class="ev-d">전광판이 빛나는 빌딩 숲 한가운데 백악관, 그 안 기념관 벽에 추모 자리가 있어요. 바닷가 산책로에서 자유의 여신상과 금문교도 볼 수 있어요.</p><span class="ev-go">테마4로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t5c"><div class="ev-img" style="background-image:url('assets/theme5/elevator-china.jpg?v=20261210t5w')"><span class="ev-tag">NEW</span><span class="ev-badge">지금 여기</span><span class="ev-no">테마5</span></div>
        <div class="ev-body"><p class="ev-t">🏯 테마5 · 중국 명소 성곽</p><p class="ev-d">만리장성이 둘러싼 성곽 안에 천안문 · 자금성 · 천단 · 병마용 · 이화원 · 계림 · 와이탄을 모았어요. 자금성 정전 안 별빛 봉안당에 추모 자리가 있어요.</p><span class="ev-go">테마5로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t6j"><div class="ev-img" style="background-image:url('assets/theme6/elevator-japan.jpg?v=20261211jp1')"><span class="ev-tag">NEW</span><span class="ev-badge">지금 여기</span><span class="ev-no">테마6</span></div>
        <div class="ev-body"><p class="ev-t">🏯 테마6 · 일본 명소 성곽</p><p class="ev-d">돌 성벽과 해자로 둘러싼 성 안에 가미나리몬 · 오층탑 · 금각사 · 천 개의 도리이 · 대불과 사슴 · 대나무숲 온천 · 바다 위 도리이를 모았어요. 천수각 1층 별빛 봉안당과 혼마루 어전 별빛 회랑에 추모 자리가 있어요.</p><span class="ev-go">테마6로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t7sg"><div class="ev-img" style="background-image:url('assets/theme7/elevator-singapore.jpg?v=20261213ld9')"><span class="ev-tag">NEW</span><span class="ev-badge">지금 여기</span><span class="ev-no">테마7</span></div>
        <div class="ev-body"><p class="ev-t">🌴 테마7 · 싱가포르 명소 정원</p><p class="ev-d">밤바다 위 둥근 섬 정원이에요. 선착장에서 반달 샵하우스 광장을 지나 라군을 한 바퀴 돌며 슈퍼트리 숲 · 연꽃 미술관 · 대관람차 · 이중나선 다리 · 두리안 극장 · 구름 숲 돔을 만나요. 마리나 베이 봉안당에 추모 자리가 있어요.</p><span class="ev-go">테마7로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t8in"><div class="ev-img" style="background-image:url('assets/theme8/elevator-india.jpg?v=20261213i5')"><span class="ev-tag">NEW</span><span class="ev-badge">지금 여기</span><span class="ev-no">테마8</span></div>
        <div class="ev-body"><p class="ev-t">🪔 테마8 · 인도 명소 정원</p><p class="ev-d">해 질 녘 노을 아래 타지마할이 가운데 선 인도 명소 정원이에요. 붉은 요새 라호르 문과 차타 초크 바자르를 지나 차르바그 정원의 긴 수로를 따라 타지마할(별빛 봉안당)에 이르러요. 둘레에 인디아 게이트 · 쿠트브 미나르 · 하와 마할 · 암베르 성 · 황금 사원 · 마이소르 궁전 등 명소 12곳이 있어요.</p><span class="ev-go">테마8로 이동 →</span></div></button>
      <button type="button" class="ev-card" data-ev="t3"><div class="ev-img" style="background-image:url('assets/theme2/elevator-theme3.jpg?v=20261208ev3')"><span class="ev-tag">개인 맞춤</span><span class="ev-badge">지금 여기</span><span class="ev-no">노을 언덕</span></div>
        <div class="ev-body"><p class="ev-t">🌅 노을 언덕 · 나만의 배웅 공간</p><p class="ev-d">우리 아이 이름과 사진으로 꾸미는 나만의 배웅 공간이에요. 노을 지는 언덕과 무지개다리를 아이와 함께 걸으며 마지막 인사를 나눠요.</p><span class="ev-go">노을 언덕으로 이동 →</span></div></button>
    </div></div>`;
  document.body.append(elev); if (!T6_ON) elev.querySelector('[data-ev="t6j"]').style.display = 'none'; if (!T7_ON) elev.querySelector('[data-ev="t7sg"]').style.display = 'none'; if (!T8_ON) elev.querySelector('[data-ev="t8in"]').style.display = 'none'; if (!T45_ON) for (const k of ['t4u', 't5c']) { const c = elev.querySelector(`[data-ev="${k}"]`); if (c) c.style.display = 'none'; }
  const evDoors = document.createElement('div');
  evDoors.id = 'lhEvDoors';
  evDoors.innerHTML = '<div class="d l"></div><div class="d r"></div><div class="ind">1F</div>';
  document.body.append(evDoors);
  // 1층 '등록 자리 확인' 창에서 2층 자리도 보이게
  window.petstarwayLhSeats = { mine: () => readPaidSeats(), goTheme2: () => rideElevator(true), goSeat: (id) => backToSeatTheme(id) }; // goSeat: 테마3~8 자리로 바로 가기 (2026-12-15 · 테마8 2026-12-13)
  // 노을 언덕(3F)은 테마1 지도 안의 개인 공간 → starlight-addons.js 가 window.__slSunsetHill 로 열기/상태/나가기를 알려줌 (2026-12-08 김민찬 대표님 제안)
  const inSunsetHill = () => { try { return !!window.__slSunsetHill?.isActive?.(); } catch (e) { return false; } };
  // 테마3(궁궐 마당, 3F): 별도 장면. 이동·카메라·조이스틱은 테마2와 같은 통로(app.js → lighthouse2)로 들어옴 (2026-12-08)
  const getPalace = () => palace || (palace = themeMods.palace.createPalaceCourtyard({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '별빛 궁궐', nickname: readNickname,
    // 궁궐 마당 안 게시판 · 안내데스크 · 추억 공방 (2026-12-08): 1층·2층과 같은 글/안내/공방 화면을 엶
    getBoardFaces: () => getPlazaBoards?.()?.enableStoneFaces?.(), onBoard: (id) => openStoneBoard(id, 't3'), onFacility: (id) => (id === 'desk' ? openPalaceDesk() : id === 'vault' || id === 'shrine' ? openPalaceDesk(null, id) : openWorkshop()), onSeat: (id) => seatTap(palace, id, openPalaceDesk) })); // (2026-12-23) 지하 별빛궁 · 별빛 신실 '자리 고르기' = 그 구역 데스크
  // 봉안당 칸을 직접 누르면 그 테마 안내데스크의 자리 등록 · 결제 화면을 바로 엶 (테마3 · 4 · 5, 2026-12-11)
  function seatTap(ctrl, id, openDesk) {
    try { if (!ctrl?.seatList?.().some((s) => s.id === id)) return false; } catch (e) { return false; }
    openDesk(id); return true;
  }
  // 테마3 안내데스크: 테마1처럼 별빛전 봉안당 지도 + 자리 선택 + 결제창 (theme3-desk.js). 못 불러오면 기존 안내 화면
  let palaceDesk = null;
  function openPalaceDesk(seat, area) {
    const go = () => (seat && palaceDesk.openSeat ? palaceDesk.openSeat(seat) : palaceDesk.open(area));
    if (palaceDesk) return go();
    import('./theme3-desk.js?v=20270101t4y').then((m) => { if (!palaceDesk && !palaceOn) return; palaceDesk = palaceDesk || m.createPalaceDesk({ palace: getPalace(), notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme3] desk', e); guide(); });
  }
  if (/[?&]debug=1/.test(location.search)) window.__lhPalace =() => ({ palace, desk: openPalaceDesk, shop: () => openWorkshop() });
  // ---------- (2026-12-12 대표 제안 3-2) 테마3 '아이 보러 가기' · 공유 링크 · 로그인 후 이어서 결제 ----------
  // 내 별빛 궁궐 자리 목록: 서버(로그인) + 이 기기 테스트 결제 기록
  async function myPalaceSeats() {
    const out = new Map(), api = window.petstarwaySeats;
    try { const m = await import('./theme4-desk.js?v=20270101t4x'); for (const r of m.readUsaSeats()) if (/^T3-(?:H|B1-|S1-)/.test(r.seat)) out.set(r.seat, r.name || r.pet || ''); } catch (e) {}
    if (api?.signedIn?.() && api.mine) { try { for (const r of (await api.mine()) || []) { const id = r?.seatId || r?.id || ''; if (/^T3-(?:H|B1-|S1-)/.test(id)) out.set(id, r?.name || r?.petName || out.get(id) || ''); } } catch (e) {} }
    return [...out].map(([id, name]) => ({ id, name }));
  }
  // 아이 자리 바로 앞으로 이동 (카메라는 칸을 정면으로)
  function visitPalaceSeat(id, name) {
    const run = () => { if (getPalace().goSeat(id)) notify('🕯️ ' + (name ? josa(name, '이/가') + ' 있는 ' : '') + '자리 앞으로 왔어요. 노란 칸이 아이 자리예요.'); };
    if (!palaceOn || inSunsetHill()) { ridePalace(); tpWait(() => palaceOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
  }
  let t3MinePanel = null;
  async function openPalaceMine() {
    const api = window.petstarwaySeats;
    const list = await myPalaceSeats();
    if (!list.length) {
      if (api && !api.signedIn?.()) { notify('🔐 로그인하면 등록한 아이 자리로 바로 갈 수 있어요.'); api.login?.(); return; }
      notify('🏯 별빛 궁궐에 등록된 아이가 아직 없어요. 안내데스크에서 자리를 골라 주세요.'); openPalaceDesk(); return;
    }
    if (list.length === 1) return visitPalaceSeat(list[0].id, list[0].name);
    if (!t3MinePanel) {
      t3MinePanel = document.createElement('div'); t3MinePanel.id = 't3MinePick'; t3MinePanel.setAttribute('role', 'dialog'); t3MinePanel.setAttribute('aria-label', '아이 보러 가기');
      t3MinePanel.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:85;width:min(380px,92vw);max-height:72vh;overflow:auto;padding:16px;border-radius:18px;background:linear-gradient(180deg,rgba(38,32,64,.97),rgba(26,24,48,.97));color:#f6ecff;border:1px solid rgba(255,214,170,.22);box-shadow:0 18px 50px rgba(20,10,40,.5);font:inherit';
      t3MinePanel.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; t3MinePanel.remove(); if (b.dataset.id) visitPalaceSeat(b.dataset.id, b.dataset.name || ''); });
    }
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    t3MinePanel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h2 style="margin:0;font-size:18px">🕯️ 아이 보러 가기</h2><button type="button" style="border:0;border-radius:10px;padding:6px 12px;background:rgba(255,255,255,.12);color:#fff;font:inherit;cursor:pointer">닫기</button></div><p style="margin:0 0 10px;font-size:12.5px;color:#d9c9ee">누구를 보러 갈까요? 누르면 그 자리 바로 앞으로 이동해요.</p>'
      + list.map((s) => '<button type="button" data-id="' + esc(s.id) + '" data-name="' + esc(s.name) + '" style="display:block;width:100%;text-align:left;margin:6px 0;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#f6ecff;font:inherit;cursor:pointer">' + (s.name ? '🐾 ' + esc(s.name) : '🐾 내 아이 자리') + '<br><small style="opacity:.6">자리 번호 ' + esc(s.id) + '</small></button>').join('');
    document.body.append(t3MinePanel);
  }
  window.__t3Mine = openPalaceMine;
  // (2026-12-12 대표 제안 5-4) 테마3에서 흰색이던 '둘러보기 · 안내' · '아이 보러 가기' · 계정 창도 안내데스크와 같은 어두운 유리 스타일로
  if (!document.getElementById('t3DlgCss')) { const cs = document.createElement('style'); cs.id = 't3DlgCss'; cs.textContent = 'body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog){background:linear-gradient(180deg,rgba(24,29,56,.97),rgba(15,18,38,.97));color:#f7efe3;border:1px solid rgba(232,196,140,.5);border-radius:20px;box-shadow:0 24px 70px rgba(4,6,20,.55)}body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog) :is(h2,h3,p,label,small,span){color:inherit}body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog) button{background:rgba(255,255,255,.08);color:#f7efe3;border:1px solid rgba(255,255,255,.14)}body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog) button:hover{background:rgba(242,191,114,.2);border-color:rgba(242,191,114,.55)}body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog) a{color:#ffd88a}body.lh-theme3-on :is(#menuDialog,#mineDialog,#accountDialog)::backdrop{background:rgba(6,8,20,.45)}'; document.head.append(cs); }
  // 테마3에서는 아래 '아이 보러 가기' · '자리 등록' 단추가 테마1 정원 화면 대신 별빛 궁궐 자리로 이어지게
  document.addEventListener('click', (e) => {
    if (!palaceOn || inSunsetHill()) return;
    const b = e.target.closest?.('#myChild,#prepare'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    if (b.id === 'myChild') openPalaceMine(); else openPalaceDesk();
  }, true);
  // 별빛 궁궐에 도착했을 때: 로그인하러 갔다 온 경우 고른 자리 결제를 이어서, 자리가 있는 보호자에게는 한 번만 '바로 가기' 안내
  let t3Greeted = false;
  function afterPalaceReady() {
    try {
      if (sessionStorage.getItem('petstarway.t3.pendingSeat') && window.petstarwaySeats?.signedIn?.()) { openPalaceDesk(); setTimeout(() => palaceDesk?.resumePending?.(), 400); return; }
    } catch (e) {}
    if (t3Greeted) return; t3Greeted = true;
    void myPalaceSeats().then((list) => { if (!list.length || !palaceOn) return; const n = list[0].name; notify('🕯️ ' + (n ? josa(n, '에게') : '아이에게') + " 바로 가려면 아래 '아이 보러 가기'를 눌러 주세요."); }).catch(() => {});
  }
  // 공유 링크(?t3seat=자리번호)로 온 가족 · 친구: 별빛 궁궐로 옮긴 뒤 그 아이 자리 바로 앞에서 시작
  { let shared = ''; try { shared = new URLSearchParams(location.search).get('t3seat') || ''; } catch (e) {}
    if (/^T3-(?:H|B1-|S1-)[A-Z0-9-]+$/.test(shared)) { t3Greeted = true; const start = () => visitPalaceSeat(shared, ''); if (document.readyState === 'complete') setTimeout(start, 1500); else addEventListener('load', () => setTimeout(start, 1500), { once: true }); } }
  function leavePalace() {
    if (!palaceOn) return;
    try { palaceDesk?.close(); palace.setActive(false); } catch (e) { console.warn('[theme3] leave', e); }
    palaceOn = false;
    // (2026-12-15 H4) 나갈 때 테마3 장면 · 안내데스크 해제 → 다시 들어오면 getPalace()/openPalaceDesk()가 새로 만듦
    try { palaceDesk?.destroy?.(); } catch (e) { console.warn('[theme3] desk destroy', e); }
    try { palace?.dispose?.(); } catch (e) { console.warn('[theme3] dispose', e); }
    palaceDesk = null; palace = null;
    document.body.classList.remove('lh-theme3-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  // 테마4(백악관 광장, 4F): 테마3처럼 별도 장면. 안내데스크는 같은 안내 화면을 엶
  const getUsa = () => usa || (usa = themeMods.usa.createUsaPlaza({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '4층', nickname: readNickname, onFacility: (id) => (id === 'desk' ? openUsaDesk() : openWorkshop()), onSeat: (id) => seatTap(usa, id, openUsaDesk) }));
  // 테마4 안내데스크: 테마1처럼 맵 전체 보기 + 펜타곤 봉안당 자리 선택 + 결제창 (theme4-desk.js). 못 불러오면 기존 안내 화면
  let usaDesk = null;
  // (2026-12-15 H4) theme4-desk.js(수정 금지)는 destroy가 없어 Esc 리스너가 남음 → 엔진 대신 이 대리 객체만 쥐게 해서, 테마4를 나가면 엔진이 메모리에서 풀리게
  const usaProxy = { seatList: (...a) => getUsa().seatList(...a), deskView: (...a) => (usa ? usa.deskView(...a) : undefined), goSeat: (...a) => getUsa().goSeat(...a) };
  function openUsaDesk(seat) {
    const go = () => (seat && usaDesk.openSeat ? usaDesk.openSeat(seat) : usaDesk.open());
    if (!seat) { lobbyStaff?.nod?.(); deskStaff?.nod?.(); }
    if (usaDesk) return go();
    import('./theme4-desk.js?v=20270101t4x').then((m) => { usaDesk = usaDesk || m.createUsaDesk({ usa: usaProxy, notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme4] desk', e); guide(); });
  }
  if (LIVE_HOST && /[?&]t4pay=/.test(location.search)) { const u = new URL(location.href); for (const k of ['t4pay', 'paymentKey', 'orderId', 'amount', 'paymentType', 'code', 'message']) u.searchParams.delete(k); history.replaceState(null, '', u.toString()); }
  else if (/[?&]t4pay=/.test(location.search)) {
    // 2026-12-15: 휴대폰 결제창에서 취소하고 돌아와도 테마1 입구가 아니라 그 자리 앞 + 안내데스크(그 자리 선택)로 돌려보냄
    let pendSeat = ''; try { pendSeat = JSON.parse(sessionStorage.getItem('petstarway.t4.testpay') || 'null')?.seat || ''; } catch {}
    import('./theme8-desk.js?v=20270101t4y').then((m8) => m8.finishIndiaPay(notify), () => undefined).then((s8) => {
      if (s8 !== undefined) { if (s8) backToSeatTheme(s8); else if (/^IN-[A-Z0-9-]+$/.test(pendSeat)) backToSeatTheme(pendSeat, true); return; } // 테마8 자리 (2026-12-13)
      return import('./theme4-desk.js?v=20270101t4x').then((m) => { const seat = m.finishUsaPay(notify); if (seat) backToSeatTheme(seat); else if (/^(T3|PT|CN|JP|SG|IN)-[A-Z0-9-]+$/.test(pendSeat)) backToSeatTheme(pendSeat, true); });
    }).catch(() => {});
  }
  // 휴대폰 결제창에서 돌아오면 페이지가 새로 열려 테마1 입구에서 시작함 → 결제한 자리의 테마로 다시 데려가서 그 자리 앞에 세움
  function backToSeatTheme(seat, retry = false) {
    const t = seat.startsWith('IN-') ? [rideIn, () => inOn, () => getIn(), openInDesk] : seat.startsWith('SG-') ? [rideSg, () => sgOn, () => getSg(), openSgDesk] : seat.startsWith('JP-') ? [rideJapan, () => japanOn, () => getJapan(), openJapanDesk] : seat.startsWith('CN-') ? [rideChina, () => chinaOn, () => getChina(), openChinaDesk] : seat.startsWith('PT-') ? [rideUsa, () => usaOn, () => getUsa(), openUsaDesk] : seat.startsWith('T3-') ? [ridePalace, () => palaceOn, () => getPalace(), openPalaceDesk] : seat.startsWith('LH-M') ? [() => rideElevator(true), () => active && !(palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn) && !!GH, () => ({ goSeat: (id) => GH?.goSeat(id) }), (id) => GH?.openSeat(id)] : null; // LH-M: 등대 섬 별빛 추모관 (2026-12-21)
    if (!t) return;
    tpWait(() => document.body.classList.contains('scene-ready') && !evBusy, () => {
      if (!t[1]() || inSunsetHill()) t[0](); // 이미 그 테마면 엘리베이터 없이 자리로만
      tpWait(() => t[1]() && !evBusy, () => setTimeout(() => { try { if (retry) { setTimeout(() => { try { t[3](seat); } catch (e) {} notify('결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.'); }, 600); return; } if (t[2]()?.goSeat?.(seat)) setTimeout(() => notify('✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요.'), 900); } catch (e) { console.warn('[pay] seat', e); } }, 400), 90000); // 도착 안내가 '선착장으로 이동' 뒤에 오도록 (2026-12-15)
    }, 60000);
  }
  // 미리보기 점검용 (테마4 안내데스크 · 추억 공방 열기)
  if (/[?&]debug=1/.test(location.search)) window.__lhUsa =() => ({ usa, desk: openUsaDesk, shop: () => openWorkshop() });
  function leaveUsa() {
    if (!usaOn) return;
    try { usaDesk?.close(); usa.setActive(false); } catch (e) { console.warn('[theme4] leave', e); }
    usaOn = false;
    // (2026-12-15 H4) theme4-desk.js에는 destroy가 없음 → 패널만 지우고 desk는 usaProxy(아래)만 붙잡게 해서 엔진이 풀리게
    try { usa?.dispose?.(); } catch (e) { console.warn('[theme4] dispose', e); }
    document.getElementById('t4Desk')?.remove();
    usaDesk = null; usa = null;
    document.body.classList.remove('lh-theme4-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  // 테마5(만리장성, 5F): 테마3·4처럼 별도 장면. 안내데스크 = 봉안당 지도 + 자리 선택 + 결제창 (theme5-desk.js)
  const getChina = () => china || (china = themeMods.china.createChinaWall({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '5층', nickname: readNickname, onFacility: (id) => (id === 'desk' ? openChinaDesk() : openWorkshop()), onSeat: (id) => seatTap(china, id, openChinaDesk) }));
  let chinaDesk = null;
  function openChinaDesk(seat) {
    const go = () => (seat && chinaDesk.openSeat ? chinaDesk.openSeat(seat) : chinaDesk.open());
    if (!seat) { lobbyStaff?.nod?.(); deskStaff?.nod?.(); }
    if (chinaDesk) return go();
    import('./theme5-desk.js?v=20270101t4y').then((m) => { if (!chinaDesk && !chinaOn) return; chinaDesk = chinaDesk || m.createChinaDesk({ china: getChina(), notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme5] desk', e); guide(); });
  }
  // 미리보기 점검용 (테마5 안내데스크 · 추억 공방 열기)
  if (/[?&]debug=1/.test(location.search)) window.__lhChina =() => ({ china, desk: openChinaDesk, shop: () => openWorkshop() });
  function leaveChina() {
    if (!chinaOn) return;
    try { chinaDesk?.close(); china.setActive(false); } catch (e) { console.warn('[theme5] leave', e); }
    chinaOn = false;
    try { chinaDesk?.destroy?.(); } catch (e) { console.warn('[theme5] desk destroy', e); } chinaDesk = null; // (2026-12-15 H4)
    try { china?.dispose?.(); } catch (e) { console.warn('[theme5] dispose', e); } china = null;
    document.body.classList.remove('lh-theme5-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  // 테마6(일본 명소 성곽, 6F): 테마5와 같은 방식. 안내데스크 = 천수각 봉안당 지도 + 자리 선택 + 결제창 (theme6-desk.js)
  const getJapan = () => japan || (japan = themeMods.japan.createJapanCastle({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '6층', nickname: readNickname, onFacility: (id) => (id === 'desk' ? openJapanDesk() : openWorkshop()), onSeat: (id) => seatTap(japan, id, openJapanDesk) }));
  let japanDesk = null;
  function openJapanDesk(seat) {
    const go = () => (seat && japanDesk.openSeat ? japanDesk.openSeat(seat) : japanDesk.open());
    if (!seat) { lobbyStaff?.nod?.(); deskStaff?.nod?.(); }
    if (japanDesk) return go();
    import('./theme6-desk.js?v=20270101t4y').then((m) => { if (!japanDesk && !japanOn) return; japanDesk = japanDesk || m.createJapanDesk({ japan: getJapan(), notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme6] desk', e); guide(); });
  }
  // 미리보기 점검용 (테마6 안내데스크 · 추억 공방 열기)
  if (/[?&]debug=1/.test(location.search)) window.__lhJapan =() => ({ japan, desk: openJapanDesk, shop: () => openWorkshop() });
  function leaveJapan() {
    if (!japanOn) return;
    try { japanDesk?.close(); japan.setActive(false); } catch (e) { console.warn('[theme6] leave', e); }
    japanOn = false;
    try { japanDesk?.destroy?.(); } catch (e) { console.warn('[theme6] desk destroy', e); } japanDesk = null; // (2026-12-15 H4)
    try { japan?.dispose?.(); } catch (e) { console.warn('[theme6] dispose', e); } japan = null;
    document.body.classList.remove('lh-theme6-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  // 테마7(싱가포르 명소 정원, 2026-12-13): 테마6과 같은 방식. 안내데스크 = 마리나 베이 봉안당 지도 + 자리 선택 + 결제창 (theme7-desk.js)
  const getSg = () => sg || (sg = themeMods.sg.createSingaporeGarden({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '7층', nickname: readNickname, onFacility: (id) => (id === 'desk' ? openSgDesk() : openWorkshop()), onSeat: (id) => seatTap(sg, id, openSgDesk) }));
  let sgDesk = null;
  function openSgDesk(seat) {
    const go = () => (seat && sgDesk.openSeat ? sgDesk.openSeat(seat) : sgDesk.open());
    if (!seat) { lobbyStaff?.nod?.(); deskStaff?.nod?.(); }
    if (sgDesk) return go();
    import('./theme7-desk.js?v=20270101t4y').then((m) => { if (!sgDesk && !sgOn) return; sgDesk = sgDesk || m.createSingaporeDesk({ garden: getSg(), notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme7] desk', e); guide(); });
  }
  // 미리보기 점검용 (테마7 안내데스크 · 추억 공방 열기) · 본섭 배포 전 제거
  if (/[?&]debug=1/.test(location.search)) window.__lhSingapore =() => ({ sg, desk: openSgDesk, shop: () => openWorkshop() });
  function leaveSg() {
    if (!sgOn) return;
    try { sgDesk?.close(); sg.setActive(false); } catch (e) { console.warn('[theme7] leave', e); }
    sgOn = false;
    try { sgDesk?.destroy?.(); } catch (e) { console.warn('[theme7] desk destroy', e); } sgDesk = null; // (2026-12-15 H4)
    try { sg?.dispose?.(); } catch (e) { console.warn('[theme7] dispose', e); } sg = null;
    document.body.classList.remove('lh-theme7-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  // 테마8(인도 명소 정원, 2026-12-13): 테마7과 같은 방식. 안내데스크 = 대리석 영묘 봉안당 지도 + 자리 선택 + 결제창 (theme8-desk.js)
  const getIn = () => ind || (ind = themeMods.in.createIndiaGarden({ T, renderer, canvas: cv, notify, getZoom, getLook, setLook, setWhere, avatarHeight, wherePrefix: '8층', nickname: readNickname, onFacility: (id) => (id === 'desk' ? openInDesk() : openWorkshop()), onSeat: (id) => seatTap(ind, id, openInDesk) }));
  let inDesk = null;
  function openInDesk(seat) {
    const go = () => (seat && inDesk.openSeat ? inDesk.openSeat(seat) : inDesk.open());
    if (!seat) { lobbyStaff?.nod?.(); deskStaff?.nod?.(); }
    if (inDesk) return go();
    import('./theme8-desk.js?v=20270101t4y').then((m) => { if (!inDesk && !inOn) return; inDesk = inDesk || m.createIndiaDesk({ garden: getIn(), notify, openLegacyGuide: () => openGuide() }); go(); }).catch((e) => { console.warn('[theme8] desk', e); guide(); });
  }
  // 미리보기 점검용 (테마8 안내데스크 · 추억 공방 열기) · 본섭 배포 전 제거
  if (/[?&]debug=1/.test(location.search)) window.__lhIndia =() => ({ ind, desk: openInDesk, shop: () => openWorkshop() });
  function leaveIn() {
    if (!inOn) return;
    try { inDesk?.close(); ind.setActive(false); inDesk?.destroy?.(); ind?.dispose?.(); } catch (e) { console.warn('[theme8] leave', e); }
    inDesk = null; ind = null; // (2026-12-15 H4)
    inOn = false;
    document.body.classList.remove('lh-theme8-on');
    document.body.classList.toggle('lh-theme2-on', active);
  }
  const leaveSpecial = () => { leavePalace(); leaveUsa(); leaveChina(); leaveJapan(); leaveSg(); leaveIn(); };
  // (2026-12-15 점검 H1) 테마4~8에서 아래 '자리 등록'을 누르면 테마1 안내 창 대신 그 테마 안내데스크(봉안당 지도 + 자리 선택)를 여음 (테마2·3은 위에서 따로 처리)
  document.addEventListener('click', (e) => {
    if (inSunsetHill()) return;
    const open = inOn ? openInDesk : sgOn ? openSgDesk : japanOn ? openJapanDesk : chinaOn ? openChinaDesk : usaOn ? openUsaDesk : null;
    if (!open) return;
    const b = e.target.closest?.('#prepare,#guideRegister'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    open();
  }, true);
  let syncThemeTitle = () => {}; // (2026-12-15 점검) 아래 새로고침 복원 블록에서 채움: 상단 제목 · 엘리베이터 제목을 지금 테마 이름으로
  let t3Pre = null;
  function openElevator() {
    if (!t3Pre) { t3Pre = new Image(); /* 테마3 로딩창 그림은 첫 화면이 아니라 엘리베이터를 처음 열 때 미리 받음 (검은 화면 방지, 2026-12-26 경량화) */ t3Pre.decoding = 'async'; t3Pre.src = matchMedia('(max-aspect-ratio:1/1)').matches ? 'assets/theme3/loading-hall-tall.jpg?v=1' : 'assets/theme3/loading-hall-wide.jpg?v=1'; }
    const hill = inSunsetHill(), pal = palaceOn && !hill, us = usaOn && !hill, cn = chinaOn && !hill, jp = japanOn && !hill, sgp = sgOn && !hill, inp = inOn && !hill;
    const here1 = !active && !hill && !pal && !us && !cn && !jp && !sgp && !inp, here2 = active && !hill && !pal && !us && !cn && !jp && !sgp && !inp;
    elev.querySelector('[data-ev="t8in"]').classList.toggle('is-here', inp);
    elev.querySelector('[data-ev="t8in"] .ev-go').textContent = inp ? '지금 이 테마에 있어요' : '테마8로 이동 →';
    { const tn = hill ? 0 : inp ? 8 : sgp ? 7 : jp ? 6 : cn ? 5 : us ? 4 : pal ? 3 : active ? 2 : 1; let lg = 'ko'; try { lg = localStorage.getItem('petstarway_lang_v1') || 'ko'; } catch (e) {} const TW = { ko: '테마', en: 'Theme ', ja: 'テーマ', 'zh-CN': '主题', 'zh-TW': '主題', es: 'Tema ', fr: 'Thème ', de: 'Thema ', vi: 'Chủ đề ' }; elev.querySelector('[data-ev="ind"]').textContent = tn ? (TW[lg] || TW.en) + tn : (lg === 'ko' ? '노을 언덕' : trX('노을 언덕')); } // (2026-12-15 점검) 다른 언어에서도 '테마N'이 한국어로 남지 않게 // (2026-12-12 대표 제안 3-1) 층(F) 대신 테마 번호로 표시 → 별빛전 안 실제 층과 헷갈리지 않게
    elev.querySelector('[data-ev="t7sg"]').classList.toggle('is-here', sgp);
    elev.querySelector('[data-ev="t7sg"] .ev-go').textContent = sgp ? '지금 이 테마에 있어요' : '테마7로 이동 →';
    elev.querySelector('[data-ev="t6j"]').classList.toggle('is-here', jp);
    elev.querySelector('[data-ev="t6j"] .ev-go').textContent = jp ? '지금 이 테마에 있어요' : '테마6로 이동 →';
    elev.querySelector('[data-ev="t5c"]').classList.toggle('is-here', cn);
    elev.querySelector('[data-ev="t5c"] .ev-go').textContent = cn ? '지금 이 테마에 있어요' : '테마5로 이동 →';
    elev.querySelector('[data-ev="t4u"]').classList.toggle('is-here', us);
    elev.querySelector('[data-ev="t4u"] .ev-go').textContent = us ? '지금 이 테마에 있어요' : '테마4로 이동 →';
    elev.querySelector('[data-ev="t1"]').classList.toggle('is-here', here1);
    elev.querySelector('[data-ev="t2"]').classList.toggle('is-here', here2);
    elev.querySelector('[data-ev="t3p"]').classList.toggle('is-here', pal);
    elev.querySelector('[data-ev="t3p"] .ev-go').textContent = pal ? '지금 이 테마에 있어요' : '테마3으로 이동 →';
    elev.querySelector('[data-ev="t3"]').classList.toggle('is-here', hill);
    elev.querySelector('[data-ev="t1"] .ev-go').textContent = here1 ? '지금 이 테마에 있어요' : '테마1로 이동 →';
    elev.querySelector('[data-ev="t2"] .ev-go').textContent = here2 ? '지금 이 테마에 있어요' : '테마2로 이동 →';
    elev.querySelector('[data-ev="t3"] .ev-go').textContent = hill ? '지금 이 테마에 있어요' : '노을 언덕으로 이동 →';
    try { syncThemeTitle(); } catch (e) {}
    elev.classList.add('is-on');
  }
  const closeElevator = () => elev.classList.remove('is-on');
  let evBusy = false;
  function rideElevator(toTheme2) {
    closeElevator();
    if (inSunsetHill()) {
      // 노을 언덕에서 테마1로: 언덕에서 나와 별빛 숲으로 / 테마2로: 언덕에서 나온 뒤 등대로 이동
      try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme2] sunset exit', e); }
      if (!toTheme2) return;
    }
    if (palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn) {
      // 테마3·4·5·6·7·8에서 테마1/테마2로
      if (evBusy) return;
      evBusy = true;
      if (toTheme2) {
        loaderShow();
        setTimeout(() => {
          leaveSpecial();
          try { setActive(true); } catch (e) { console.warn('[theme2] elevator', e); }
          if (modelReady) { loaderSet(0.5, '등대 별빛 서고로 이동하고 있어요…'); setTimeout(() => loaderFinish(), 650); }
          evBusy = false;
        }, 140);
      } else {
        t1LoaderShow();
        setTimeout(() => {
          leaveSpecial();
          notify('🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.');
          setTimeout(() => { t1LoaderHide(); evBusy = false; }, 1150);
        }, 140);
      }
      return;
    }
    if (toTheme2 === active) { notify(active ? '🗼 지금 테마2 · 등대 별빛 서고에 있어요.' : '🌸 지금 테마1 · 별빛 벚꽃 정원에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    // 엘리베이터 문 효과 없이 각 테마 로딩창으로 바로 전환 (2026-12-06 태현님 요청)
    if (toTheme2) {
      loaderShow();
      setTimeout(() => {
        try { setActive(true); } catch (e) { console.warn('[theme2] elevator', e); }
        if (modelReady) { loaderSet(0.5, '등대 별빛 서고로 이동하고 있어요…'); setTimeout(() => loaderFinish(), 650); }
        evBusy = false;
      }, 140);
    } else {
      t1LoaderShow();
      setTimeout(() => {
        try { setActive(false); } catch (e) { console.warn('[theme2] elevator', e); }
        setTimeout(() => { t1LoaderHide(); evBusy = false; }, 1150);
      }, 140);
    }
  }
  function rideSunsetHill() {
    closeElevator();
    if (inSunsetHill()) { notify('🌅 지금 노을 언덕에 있어요.'); return; }
    if (typeof window.__slSunsetHill?.open === 'function') window.__slSunsetHill.open();
  }
  const themeReady = (k, hide) => loadTheme(k).then(() => true, (e) => { console.warn('[theme] load', k, e); hide(); evBusy = false; notify('장소 이동을 준비하고 있어요. 잠시 후 다시 눌러 주세요.'); return false; });
  function ridePalace() {
    closeElevator();
    if (palaceOn && !inSunsetHill()) { notify('🏯 지금 테마3 · 별빛 궁궐 마당에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme3] sunset exit', e); } }
    t3LoaderShow();
    // 로딩창이 먼저 화면에 뜬 뒤(240ms) 짓기 시작 → 별빛전·행각·대문 등 모든 건물과 그림이 다 올라오고 쉐이더까지 준비되면 닫음 (2026-12-09 태현님 요청)
    setTimeout(async () => {
      if (!(await themeReady('palace', t3LoaderHide))) return;
      let pal = null;
      try {
        if (usaOn) leaveUsa();                               // 테마4에서 오면 먼저 나오기
        if (chinaOn) leaveChina();
        if (japanOn) leaveJapan();
        if (sgOn) leaveSg();
        if (inOn) leaveIn();
        if (active) setActive(false, true);                 // 테마2에서 오면 조용히 나오기
        pal = getPalace(); pal.setActive(true);
        palaceOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme3-on'); // 1층 전용 화면(전광판 말풍선 등)은 테마2처럼 숨김
      } catch (e) { console.warn('[theme3] elevator', e); }
      try { if (pal?.whenReady) await pal.whenReady((f, p) => t3LoaderSet(f, p)); } catch (e) { console.warn('[theme3] ready', e); }
      t3LoaderSet(1, null, '준비 완료! 궁궐 마당으로 들어갑니다');
      setTimeout(() => { t3LoaderHide(); evBusy = false; notify('🏯 별빛 궁궐 마당으로 이동했어요.'); afterPalaceReady(); }, 380);
    }, 240);
  }
  function rideUsa() {
    if (!T45_ON) return;
    closeElevator();
    if (usaOn && !inSunsetHill()) { notify('🗽 지금 테마4 · 백악관 광장에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme4] sunset exit', e); } }
    t4LoaderShow();
    setTimeout(async () => {
      if (!(await themeReady('usa', t4LoaderHide))) return;
      let u = null;
      try {
        if (palaceOn) leavePalace();
        if (chinaOn) leaveChina();
        if (japanOn) leaveJapan();
        if (sgOn) leaveSg();
        if (inOn) leaveIn();
        if (active) setActive(false, true);
        u = getUsa(); u.setActive(true);
        usaOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme4-on');
      } catch (e) { console.warn('[theme4] elevator', e); }
      try { if (u?.whenReady) await u.whenReady((f, p) => t4LoaderSet(f, p)); } catch (e) { console.warn('[theme4] ready', e); }
      t4LoaderSet(1, null, '준비 완료! 백악관 광장으로 들어갑니다');
      setTimeout(() => { t4LoaderHide(); evBusy = false; notify('🗽 4층 · 백악관 광장으로 이동했어요.'); }, 380);
    }, 240);
  }
  window.__lhRideUsa = rideUsa;
  if (/[?&]lhdev=1(?:&|$)/.test(location.search)) window.__t4Dev = () => usa; // (2026-12-23) 시험용: ?lhdev=1 에서만 테마4 엔진
  if (/[?&]lhdev=1(?:&|$)/.test(location.search)) window.__t5Dev = () => china; // (2026-12-23) 시험용: ?lhdev=1 에서만 테마5 엔진
  function rideChina() {
    if (!T45_ON) return;
    closeElevator();
    if (chinaOn && !inSunsetHill()) { notify('🏯 지금 테마5 · 중국 명소 성곽에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme5] sunset exit', e); } }
    t5LoaderShow();
    setTimeout(async () => {
      if (!(await themeReady('china', t5LoaderHide))) return;
      let c = null;
      try {
        if (palaceOn) leavePalace();
        if (usaOn) leaveUsa();
        if (japanOn) leaveJapan();
        if (sgOn) leaveSg();
        if (inOn) leaveIn();
        if (active) setActive(false, true);
        c = getChina(); c.setActive(true);
        chinaOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme5-on');
      } catch (e) { console.warn('[theme5] elevator', e); }
      try { if (c?.whenReady) await c.whenReady((f, p) => t5LoaderSet(f, p)); c?.setActive(false); c?.setActive(true); } catch (e) { console.warn('[theme5] ready', e); }
      t5LoaderSet(1, null, '준비 완료! 중국 명소 성곽으로 들어갑니다');
      setTimeout(() => { t5LoaderHide(); evBusy = false; notify('🏯 5층 · 천안문 광장으로 이동했어요.'); }, 380);
    }, 240);
  }
  window.__lhRideChina = rideChina;
  function rideJapan() {
    if (!T6_ON) return;
    closeElevator();
    if (japanOn && !inSunsetHill()) { notify('🏯 지금 테마6 · 일본 명소 성곽에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme6] sunset exit', e); } }
    t6LoaderShow();
    setTimeout(async () => {
      if (!(await themeReady('japan', t6LoaderHide))) return;
      let c = null;
      try {
        if (palaceOn) leavePalace();
        if (usaOn) leaveUsa();
        if (chinaOn) leaveChina();
        if (sgOn) leaveSg();
        if (inOn) leaveIn();
        if (active) setActive(false, true);
        c = getJapan(); c.setActive(true);
        japanOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme6-on');
      } catch (e) { console.warn('[theme6] elevator', e); }
      try { if (c?.whenReady) await c.whenReady((f, p) => t6LoaderSet(f, p)); c?.setActive(false); c?.setActive(true); } catch (e) { console.warn('[theme6] ready', e); }
      t6LoaderSet(1, null, '준비 완료! 일본 명소 성곽으로 들어갑니다');
      setTimeout(() => { t6LoaderHide(); evBusy = false; notify('🏯 6층 · 나카미세 거리로 이동했어요.'); }, 380);
    }, 240);
  }
  window.__lhRideJapan = rideJapan;
  function rideSg() {
    if (!T7_ON) return;
    closeElevator();
    if (sgOn && !inSunsetHill()) { notify('🌴 지금 테마7 · 싱가포르 명소 정원에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme7] sunset exit', e); } }
    t7LoaderShow();
    setTimeout(async () => {
      if (!(await themeReady('sg', t7LoaderHide))) return;
      let c = null;
      try {
        if (palaceOn) leavePalace();
        if (usaOn) leaveUsa();
        if (chinaOn) leaveChina();
        if (japanOn) leaveJapan();
        if (inOn) leaveIn();
        if (active) setActive(false, true);
        c = getSg(); c.setActive(true);
        sgOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme7-on');
      } catch (e) { console.warn('[theme7] elevator', e); }
      try { if (c?.whenReady) await c.whenReady((f, p) => t7LoaderSet(f, p)); c?.setActive(false); c?.setActive(true); } catch (e) { console.warn('[theme7] ready', e); }
      t7LoaderSet(1, null, '준비 완료! 싱가포르 명소 정원으로 들어갑니다');
      setTimeout(() => { t7LoaderHide(); evBusy = false; notify('🌴 7층 · 물빛 선착장으로 이동했어요.'); }, 380);
    }, 240);
  }
  window.__lhRideSingapore = rideSg; // 미리보기 점검용 · 본섭 배포 전 제거
  function rideIn() {
    if (!T8_ON) return;
    closeElevator();
    if (inOn && !inSunsetHill()) { notify('🪔 지금 테마8 · 인도 명소 정원에 있어요.'); return; }
    if (evBusy) return;
    evBusy = true;
    if (inSunsetHill()) { try { window.__slSunsetHill.exit(); } catch (e) { console.warn('[theme8] sunset exit', e); } }
    t8LoaderShow();
    setTimeout(async () => {
      if (!(await themeReady('in', t8LoaderHide))) return;
      let c = null;
      try {
        if (palaceOn) leavePalace();
        if (usaOn) leaveUsa();
        if (chinaOn) leaveChina();
        if (japanOn) leaveJapan();
        if (sgOn) leaveSg();
        if (active) setActive(false, true);
        c = getIn(); c.setActive(true);
        inOn = true;
        document.body.classList.add('lh-theme2-on', 'lh-theme8-on');
      } catch (e) { console.warn('[theme8] elevator', e); }
      try { if (c?.whenReady) await c.whenReady((f, p) => t8LoaderSet(f, p)); c?.setActive(false); c?.setActive(true); } catch (e) { console.warn('[theme8] ready', e); }
      t8LoaderSet(1, null, '준비 완료! 인도 명소 정원으로 들어갑니다');
      setTimeout(() => { t8LoaderHide(); evBusy = false; notify('🪔 8층 · 차타 초크 바자르로 이동했어요.'); }, 380);
    }, 240);
  }
  window.__lhRideIndia = rideIn; // 미리보기 점검용 · 본섭 배포 전 제거
  window.__lhRideElevator = rideElevator; // 다른 기능(노을 언덕 등)에서 테마 전환을 부를 수 있게
  window.__lhRidePalace = ridePalace;

  // ---------- 별빛 기능 '🌀 텔레포트': 테마별 주요 장소로 바로 이동 (2026-12-08 태현님 요청) ----------
  // 다른 테마에 있으면 먼저 그 테마로 옮긴 뒤(로딩창이 끝나면) 목적지로 순간이동
  const TP_T1 = [
    { id: 't1-entry', label: '🚪 별빛 숲 입구', fn: 'entry' },
    { id: 't1-desk', label: '💁 안내데스크', fn: 'desk' },
    { id: 't1-shop', label: '🧸 추억 공방', fn: 'shop' },
    ...Array.from({ length: 10 }, (_, i) => ({ id: 't1-g' + (i + 1), label: '🌸 정원 ' + String(i + 1).padStart(2, '0'), fn: 'garden', i, chip: true })),
    // 2026-12-22 1만 칸 넓히기(t1x.js): 새 정원 10곳(정원 11~21, 14 없음 · i 10~19) · 달빛 회랑
    ...[11, 12, 13, 15, 16, 17, 18, 19, 20, 21].map((n, j) => ({ id: 't1-g' + n, label: '🌸 정원 ' + n, fn: 'garden', i: 10 + j, chip: true })),
    { id: 't1-cloister', label: '🌙 달빛 회랑', fn: 'cloister' },
  ];
  const TP_T2 = [
    { id: 't2-entry', label: '🚪 등대 섬 입구 · 전광판', x: 0, z: SPAWN.z, look: [0, 0] },
    ...STONE_BOARDS.map((b) => ({ id: 't2-board-' + b.id, label: b.id === 'left' ? '📌 왼쪽 게시판' : '📌 오른쪽 게시판', x: +(b.cx + Math.sin(b.rotY) * 4.2).toFixed(2), z: +(b.cz + Math.cos(b.rotY) * 4.2).toFixed(2), look: [b.cx, b.cz] })),
    { id: 't2-library', label: '🗼 등대 서가 (1층)', x: 0, z: 5.4, y: BASE_Y + 0.05, look: [0, -6] },
    { id: 't2-desk', label: '💁 안내데스크 (실내)', room: 'desk' },
    { id: 't2-shop', label: '🧸 추억 공방 (실내)', room: 'shop' },
    { id: 't2-ferris', label: '🎡 대관람차', x: +(FERRIS_C.x * 0.78).toFixed(2), z: +(FERRIS_C.z * 0.78).toFixed(2), look: [FERRIS_C.x, FERRIS_C.z] },
    ...ISLES.map((I) => { const [fx, fz] = isleFront(I); return { id: 't2-isle' + I.num, label: '🏝️ ' + isleName(I.num), x: +fx.toFixed(2), z: +fz.toFixed(2), look: [I.x, I.z] }; }), // 등대섬 9곳 광장 앞 (등대를 바라봄)
  ];
  const tpWait = (cond, fn, ms = 25000) => { const t0 = performance.now(); const tick = () => { if (cond()) return fn(); if (performance.now() - t0 < ms) setTimeout(tick, 200); }; tick(); };
  // (2026-12-15 점검) 새로고침해도 보던 테마로: 지금 테마 번호를 sessionStorage에 두고, 새로 열리면 그 테마로 엘리베이터 이동
  // (테마6~8 공개 조건(T6_ON·T7_ON·T8_ON)은 각 ride 함수가 그대로 확인 · 결제 복귀/공유 링크/로그인 복귀 주소는 그쪽 흐름이 우선)
  {
    const TKEY = 'petstarway.theme.v1';
    const nowTheme = () => (inSunsetHill() ? 1 : inOn ? 8 : sgOn ? 7 : japanOn ? 6 : chinaOn ? 5 : usaOn ? 4 : palaceOn ? 3 : active ? 2 : 1);
    let saved = 0; try { saved = Number(sessionStorage.getItem(TKEY)) || 0; } catch (e) {}
    const rides = { 2: () => rideElevator(true), 3: ridePalace, 4: rideUsa, 5: rideChina, 6: rideJapan, 7: rideSg, 8: rideIn };
    const skip = /[?&](t4pay|t3seat|mine|previewPay|lhpay)=/.test(location.search);
    let restoring = saved >= 2 && saved <= 8 && !skip;
    if (restoring) tpWait(() => document.body.classList.contains('scene-ready') && !evBusy, () => { try { if (nowTheme() === 1) rides[saved](); } catch (e) { console.warn('[theme] restore', e); } setTimeout(() => { restoring = false; }, 1500); }, 60000);
    // 테마 이름 (9개 언어: ko en ja zh-CN zh-TW es fr de vi)
    const TNAME = {
      1: ['별빛 숲', 'Starlight Forest', '星明かりの森', '星光森林', '星光森林', 'Bosque Estelar', 'Forêt Étoilée', 'Sternenwald', 'Rừng Ánh Sao'],
      2: ['등대 별빛 서고', 'Starlight Lighthouse Library', '灯台の星明かり書庫', '灯塔星光书库', '燈塔星光書庫', 'Biblioteca del Faro Estelar', 'Bibliothèque du Phare étoilé', 'Sternenlicht-Leuchtturmbibliothek', 'Thư viện Hải đăng Ánh sao'], // 장소 목록 · 미니맵과 같은 이름 (QA 2026-12-23)
      3: ['별빛 궁궐', 'Starlight Palace', '星明かりの宮殿', '星光宫阙', '星光宮闕', 'Palacio Estelar', 'Palais étoilé', 'Sternenpalast', 'Cung điện Ánh Sao'],
      4: ['백악관 광장', 'White House Plaza', 'ホワイトハウス広場', '白宫广场', '白宮廣場', 'Plaza de la Casa Blanca', 'Place de la Maison-Blanche', 'Platz am Weißen Haus', 'Quảng trường Nhà Trắng'],
      5: ['중국 명소 성곽', 'China Landmarks Fortress', '中国名所の城郭', '中国名胜城郭', '中國名勝城郭', 'Fortaleza de los lugares de China', 'Forteresse des sites de Chine', 'Festung der Wahrzeichen Chinas', 'Thành quách danh thắng Trung Hoa'],
      6: ['일본 명소 성곽', 'Japan Landmarks Castle', '日本名所の城郭', '日本名胜城郭', '日本名勝城郭', 'Castillo de los lugares de Japón', 'Château des sites du Japon', 'Burg der Wahrzeichen Japans', 'Thành quách danh thắng Nhật Bản'],
      7: ['싱가포르 명소 정원', 'Singapore Landmarks Garden', 'シンガポール名所の庭園', '新加坡名胜花园', '新加坡名勝花園', 'Jardín de los lugares de Singapur', 'Jardin des sites de Singapour', 'Garten der Wahrzeichen Singapurs', 'Khu vườn danh thắng Singapore'],
      8: ['인도 명소 정원', 'India Landmarks Garden', 'インド名所の庭園', '印度名胜花园', '印度名勝花園', 'Jardín de los lugares de la India', "Jardin des sites de l'Inde", 'Garten der Wahrzeichen Indiens', 'Khu vườn danh thắng Ấn Độ'],
    };
    const EVK = ['엘리베이터', 'Elevator', 'エレベーター', '电梯', '電梯', 'Ascensor', 'Ascenseur', 'Aufzug', 'Thang máy'];
    let titleShown = 1;
    syncThemeTitle = () => {
      let li = 0; try { li = Math.max(0, ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) {}
      const n = nowTheme(), name = TNAME[n][li] || TNAME[n][1];
      const ev = elev.querySelector('.ev-k'), evText = name + ' · ' + (EVK[li] || EVK[1]);
      if (ev && ev.textContent !== evText) ev.textContent = evText;
      // 테마1은 원래 번역 문구(siteTitle)를 그대로 두고, 다른 테마에 있을 때만 바꿈 (테마1로 돌아오면 한 번 되돌림)
      const a = document.querySelector('body > header > a'), want = 'PetStarway · ' + name;
      if (n === 1 && titleShown === 1) return;
      if (a && a.textContent !== want) a.textContent = want;
      if (document.title !== want) document.title = want;
      titleShown = n;
    };
    if (restoring) setTimeout(() => { restoring = false; }, 65000);
    setInterval(() => { try { syncThemeTitle(); } catch (e) {} if (restoring || evBusy) return; try { sessionStorage.setItem(TKEY, String(nowTheme())); } catch (e) {} }, 1000);
    // 응원하기(후원) 복귀 (2026-12-27 대표 요청, cheer-support.js 가 부름): 결제 위젯을 열기 전 테마 · 위치 · 시선을 읽어 두고,
    // 휴대폰이 페이지를 새로 불러오면 위의 '보던 테마로' 복원이 끝난 뒤 같은 자리 · 같은 방향으로. 방 · 층(성 안 · 전시관)은 들어가는 함수가 있을 때만
    const poseMod = (n) => ({ 3: palace, 4: usa, 5: china, 6: japan, 7: sg, 8: ind })[n] || null;
    window.__slPose = {
      get() {
        const n = nowTheme(), L = getLook(), o = { theme: n, yaw: L.yaw, pitch: L.pitch };
        if (inSunsetHill()) return o;
        if (n === 1) { o.t1 = window.petstarwayT1Tp?.pose?.() || null; return o; }
        const m = poseMod(n), p = n === 2 ? player : m?.player;
        if (p) o.p = { x: p.x, y: p.y, z: p.z };
        if (n === 2) o.room = inside || null;
        else if (m) { o.room = m.inside ?? m.room ?? null; o.keep = m.keepFloor ?? null; o.gal = m.galFloor ?? null; }
        return o;
      },
      restore(o) {
        return new Promise((done) => {
          if (!o || !(o.theme >= 1 && o.theme <= 8)) { done(false); return; }
          const n = o.theme, fin = (r = true) => done(r);
          const ready = () => document.body.classList.contains('scene-ready') && !evBusy && !inSunsetHill() && nowTheme() === n && (n === 1 || (n === 2 ? modelReady : !!poseMod(n)?.active && poseMod(n).ready !== false));
          const look = () => { if (Number.isFinite(o.yaw)) setLook(o.yaw, Number.isFinite(o.pitch) ? o.pitch : 0); };
          const put = (pl) => { if (pl && o.p && [o.p.x, o.p.y, o.p.z].every(Number.isFinite)) { pl.x = o.p.x; pl.y = o.p.y; pl.z = o.p.z; } look(); };
          setTimeout(() => done(false), 95000);
          tpWait(ready, () => setTimeout(() => {
            try {
              if (n === 1) { fin(o.t1 ? !!window.petstarwayT1Tp?.setPose?.(o.t1) : false); return; }
              if (n === 2) {
                const at = () => { put(player); camInit = false; visitor?.restoreState?.({ heading: (o.yaw || 0) + Math.PI, phase: 0 }, player); fin(); };
                if (o.room && inside !== o.room) { if (inside) exitBuilding(); enterBuilding(o.room); tpWait(() => inside === o.room, () => setTimeout(at, 300), 8000); setTimeout(() => { if (inside !== o.room) { look(); fin(false); } }, 8600); return; }
                if (!o.room && inside) exitBuilding();
                at(); return;
              }
              // 방 · 층은 먼저 들어가고, 정말 들어간 것을 확인한 뒤 자리를 놓음 (못 들어가면 자리는 테마 입구 그대로, 방향만)
              const m = poseMod(n), roomNow = () => m.inside ?? m.room ?? null;
              const step = (want, go, has) => { if (!want || has()) return false; go(); tpWait(has, () => setTimeout(() => { put(m.player); fin(); }, 400), 8000); setTimeout(() => { if (!has()) { look(); fin(false); } }, 8600); return true; };
              if (step(o.room && m.enterRoom, () => m.enterRoom(o.room), () => roomNow() === o.room)) return;
              if (step(o.keep != null && m.keepSet, () => m.keepSet(o.keep), () => m.keepFloor === o.keep)) return;
              if (step(o.gal && m.galGo, () => m.galGo(o.gal), () => m.galFloor === o.gal)) return;
              put(m.player); fin();
            } catch (e) { console.warn('[cheer] restore', e); fin(false); }
          }, 700), 90000);
        });
      },
    };
  }
  const tpName = (label) => label.replace(/^\S+\s/, '');
  const TP_MOD = { t3: 'palace', u4: 'usa', c5: 'china', j6: 'japan', s7: 'sg', i8: 'in' };
  async function tpGo(id) {
    closeElevator();
    if (id === 't4-hill') { rideSunsetHill(); return; }
    const tk = TP_MOD[id.split('-')[0]];
    if (tk) { try { await loadTheme(tk); } catch (e) { console.warn('[teleport] load', e); notify('장소 이동을 준비하고 있어요. 잠시 후 다시 눌러 주세요.'); return; } }
    const s1 = TP_T1.find((s) => s.id === id), s2 = TP_T2.find((s) => s.id === id), s3 = themeMods.palace?.PALACE_SPOTS.find((s) => 't3-' + s.id === id), s4 = themeMods.usa?.USA_SPOTS.find((s) => 'u4-' + s.id === id), s5 = themeMods.china?.CHINA_SPOTS.find((s) => 'c5-' + s.id === id), s6 = themeMods.japan?.JAPAN_SPOTS.find((s) => 'j6-' + s.id === id), s7 = themeMods.sg?.SINGAPORE_SPOTS.find((s) => 's7-' + s.id === id), s8 = themeMods.in?.INDIA_SPOTS.find((s) => 'i8-' + s.id === id);
    if (s1) {
      const run = () => { const api = window.petstarwayT1Tp; if (!api) return; if (s1.fn === 'garden') api.garden(s1.i); else api[s1.fn]?.(); };
      if (active || palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn || inSunsetHill()) { rideElevator(false); tpWait(() => !active && !palaceOn && !usaOn && !chinaOn && !japanOn && !sgOn && !inOn && !evBusy && !inSunsetHill(), () => setTimeout(run, 250)); } else run();
      return;
    }
    if (s2) {
      const run = () => {
        if (ride) { notify('🎡 관람차에서 내린 뒤 순간이동할 수 있어요.'); return; }
        if (sitting) standUp();
        if (s2.room && inside === s2.room) { notify('✨ 지금 ' + tpName(s2.label) + '에 있어요.'); return; }
        if (inside) exitBuilding();
        if (s2.room) { enterBuilding(s2.room); return; }
        player.x = s2.x; player.z = s2.z; player.y = s2.y ?? 0.03; camInit = false;
        const yaw = Math.atan2(-(s2.look[0] - s2.x), -(s2.look[1] - s2.z));
        setLook(yaw, 0); visitor?.restoreState?.({ heading: yaw + Math.PI, phase: 0 }, player);
        notify('✨ ' + josa('2층 · ' + tpName(s2.label), '로') + ' 순간이동했어요.');
      };
      if (!active || palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn || inSunsetHill()) { rideElevator(true); tpWait(() => active && !palaceOn && !usaOn && !chinaOn && !japanOn && !sgOn && !inOn && !evBusy && modelReady, () => setTimeout(run, 300)); } else run();
      return;
    }
    if (s3) {
      const run = () => { if (getPalace().goSpot(s3.id)) notify('✨ ' + josa('별빛 궁궐 · ' + tpName(s3.label), '로') + ' 순간이동했어요.'); };
      if (!palaceOn || inSunsetHill()) { ridePalace(); tpWait(() => palaceOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
    if (s4) {
      const run = () => { if (getUsa().goSpot(s4.id)) notify('✨ ' + josa('4층 · ' + tpName(s4.label), '로') + ' 순간이동했어요.'); };
      if (!usaOn || inSunsetHill()) { rideUsa(); tpWait(() => usaOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
    if (s5) {
      const run = () => { if (getChina().goSpot(s5.id)) notify('✨ ' + josa('5층 · ' + tpName(s5.label), '로') + ' 순간이동했어요.'); };
      if (!chinaOn || inSunsetHill()) { rideChina(); tpWait(() => chinaOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
    if (s6) {
      const run = () => { if (getJapan().goSpot(s6.id)) notify('✨ ' + josa('6층 · ' + tpName(s6.label), '로') + ' 순간이동했어요.'); };
      if (!japanOn || inSunsetHill()) { rideJapan(); tpWait(() => japanOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
    if (s7) {
      const run = () => { if (getSg().goSpot(s7.id)) notify('✨ ' + josa('7층 · ' + tpName(s7.label), '로') + ' 순간이동했어요.'); };
      if (!sgOn || inSunsetHill()) { rideSg(); tpWait(() => sgOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
    if (s8) {
      const run = () => { if (getIn().goSpot(s8.id)) notify('✨ ' + josa('8층 · ' + tpName(s8.label), '로') + ' 순간이동했어요.'); };
      if (!inOn || inSunsetHill()) { rideIn(); tpWait(() => inOn && !evBusy, () => setTimeout(run, 200), 70000); } else run();
    }
  }
  // 장소 이동 목록: 테마마다 있는 건물 · 장소를 모두 넘김 (2026-12-22 태현님 요청, 예전 '테마당 4곳만'(12-09) 대신). 창은 지금 테마만 펼쳐 보여 줌(starlight-addons.js)
  // 이름에 숫자 4가 든 곳(정원 04 · 펜타곤 봉안당 4관)은 목록에서만 뺌: 보이는 글에 4 금기(12-22 대표 승인), 옆 장소에서 걸어서 감
  // (2026-12-25 대표 지시) 추모관(봉안 자리가 있는 곳)은 이름 뒤에 '(추모관)'을 붙이고 테마마다 '추모관' 묶음으로 맨 앞에 보여 줌(starlight-addons.js)
  const TP_MEMO = /^(t1-(g\d+|cloister)|t2-(library|isle\d+)|t3-(ossuary\d?|vault|shrine)|u4-(phall|pcol\d|arc\d)|c5-(ossuary|garden)|j6-(ossuary|goten)|s7-(ossuary|glasshouse)|i8-(ossuary|lakepalace))$/; // 12-31: 별빛 호수 궁전도 추모관
  window.__slTeleport = {
    groups: () => {
      const hill = inSunsetHill(), pal = palaceOn && !hill, us = usaOn && !hill, cn = chinaOn && !hill, jp = japanOn && !hill, sgp = sgOn && !hill, inp = inOn && !hill;
      return [
        { key: 't1', title: '🌸 테마1 · 별빛 벚꽃 정원', here: !active && !hill && !pal && !us && !cn && !jp && !sgp && !inp, spots: TP_T1 },
        { key: 't2', title: '🗼 테마2 · 등대 별빛 서고', here: active && !hill && !pal && !us && !cn && !jp && !sgp && !inp, spots: TP_T2 },
        { key: 't3', title: '🏯 테마3 · 별빛 궁궐 마당', here: pal, spots: themeMods.palace?.PALACE_SPOTS.map((s) => ({ id: 't3-' + s.id, label: s.label })) },
        ...(T45_ON ? [{ key: 'u4', title: '🗽 테마4 · 백악관 광장', here: us, spots: themeMods.usa?.USA_SPOTS.map((s) => ({ id: 'u4-' + s.id, label: s.label })) },
        { key: 'c5', title: '🏯 테마5 · 중국 명소 성곽', here: cn, spots: themeMods.china?.CHINA_SPOTS.map((s) => ({ id: 'c5-' + s.id, label: s.label })) }] : []),
        ...(T6_ON ? [{ key: 'j6', title: '🏯 테마6 · 일본 명소 성곽', here: jp, spots: themeMods.japan?.JAPAN_SPOTS.map((s) => ({ id: 'j6-' + s.id, label: s.label })) }] : []),
        ...(T7_ON ? [{ key: 's7', title: '🌴 테마7 · 싱가포르 명소 정원', here: sgp, spots: themeMods.sg?.SINGAPORE_SPOTS.map((s) => ({ id: 's7-' + s.id, label: s.label })) }] : []),
        ...(T8_ON ? [{ key: 'i8', title: '🪔 테마8 · 인도 명소 정원', here: inp, spots: themeMods.in?.INDIA_SPOTS.map((s) => ({ id: 'i8-' + s.id, label: s.label })) }] : []),
        { key: 't4', title: '🌅 노을 언덕', here: hill, spots: [{ id: 't4-hill', label: '🌅 노을 언덕 열기' }] },
      ].map((g) => ({ ...g, loading: !g.spots, spots: (g.spots || []).filter((s) => !/4/.test(s.label)).map(({ id, label, chip }) => ({ id, label, chip: !!chip, memo: TP_MEMO.test(id) })) }));
    },
    go: tpGo,
    load: (key) => loadTheme(TP_MOD[key]),
  };
  elev.addEventListener('click', (e) => {
    if (e.target === elev) return closeElevator();
    const b = e.target.closest('[data-ev]');
    if (!b) return;
    if (b.dataset.ev === 'close') closeElevator();
    else if (b.dataset.ev === 't1') rideElevator(false);
    else if (b.dataset.ev === 't2') rideElevator(true);
    else if (b.dataset.ev === 't3p') ridePalace();
    else if (b.dataset.ev === 't4u') rideUsa();
    else if (b.dataset.ev === 't5c') rideChina();
    else if (b.dataset.ev === 't6j') rideJapan();
    else if (b.dataset.ev === 't7sg') rideSg();
    else if (b.dataset.ev === 't8in') rideIn();
    else if (b.dataset.ev === 't3') rideSunsetHill();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && elev.classList.contains('is-on')) closeElevator(); });

  // ---------- 테마1로 돌아갈 때 로딩창 (처음 들어올 때와 같은 별빛 벚꽃 정원 그림) ----------
  const t1Style = document.createElement('style');
  t1Style.textContent = `#lhT1Loader{position:fixed;inset:0;z-index:2700;display:none;place-items:end center;padding:0 18px max(7vh,env(safe-area-inset-bottom));background:#05060f;overflow:hidden;opacity:0;transition:opacity .45s ease}
#lhT1Loader.is-on{display:grid}#lhT1Loader.is-vis{opacity:1}
#lhT1Loader::before{content:"";position:absolute;inset:-4%;background:url(assets/loading/loading-theme1-wide.webp?v=1) center 42%/cover no-repeat;animation:slLoadKen 16s cubic-bezier(.2,.6,.3,1) forwards}
#lhT1Loader::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 120% 80% at 50% 32%,transparent 42%,rgba(4,5,16,.6) 100%),linear-gradient(180deg,rgba(5,6,18,.12) 0%,rgba(5,6,18,0) 45%,rgba(5,6,18,.55) 78%,rgba(4,5,14,.9) 100%);pointer-events:none}
@media (max-aspect-ratio:1/1){#lhT1Loader::before{background-image:url(assets/loading/loading-theme1-tall.webp?v=1);background-position:center 40%}}
#lhT1Loader .sl-load-card{position:relative;z-index:2;width:min(90vw,420px);background:linear-gradient(180deg,rgba(18,16,40,.5),rgba(10,10,28,.66));border:1px solid rgba(255,214,170,.34);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.1);backdrop-filter:blur(14px) saturate(1.2)}
#lhT1Loader .sl-load-title{text-shadow:0 2px 18px rgba(255,170,210,.35)}#lhT1Loader .sl-load-brand{letter-spacing:.32em;color:#f3cf9a}
#lhT1Loader .sl-load-fill{transition:width 1s cubic-bezier(.22,1,.36,1)}`;
  document.head.append(t1Style);
  const t1Loader = document.createElement('div');
  t1Loader.id = 'lhT1Loader'; t1Loader.setAttribute('role', 'status'); t1Loader.setAttribute('aria-live', 'polite');
  t1Loader.innerHTML = '<div class="sl-load-card"><div class="sl-load-emblem" aria-hidden="true"><span class="sl-load-ring"></span><svg viewBox="0 0 48 48"><path d="M24 4l4.8 13.8L43 22l-14.2 4.2L24 40l-4.8-13.8L5 22l14.2-4.2z"/></svg></div><p class="sl-load-brand">PetStarway</p><h2 class="sl-load-title">별빛 숲 추모 정원</h2><p class="sl-load-stage">별빛 숲을 불러오는 중입니다…</p><div class="sl-load-track" aria-hidden="true"><div class="sl-load-fill"></div></div><p class="sl-load-caption">소중한 기억이 머무는 밤하늘을 열고 있습니다</p></div>';
  document.body.append(t1Loader);
  // 테마3(궁궐 마당) 로딩창: 테마1 로딩창과 같은 모양, 그림만 궁궐 시안 (2026-12-08)
  const t3Style = document.createElement('style');
  t3Style.textContent = t1Style.textContent.replaceAll('#lhT1Loader', '#lhT3Loader').replace('assets/loading/loading-theme1-wide.webp?v=1', 'assets/theme3/loading-hall-wide.jpg?v=1').replace('assets/loading/loading-theme1-tall.webp?v=1', 'assets/theme3/loading-hall-tall.jpg?v=1').replace('center 42%/cover', 'center 30%/cover').replace('background-position:center 40%', 'background-position:center 34%')
    // 렉 줄이기: 움직이는 그림 위 유리 흐림(backdrop-filter)은 매 프레임 다시 흐려야 해서 무거움 → 끄고 진한 반투명 카드로. 진행 막대는 width 대신 transform(합성 단계에서만 움직임)
    + `\n#lhT3Loader{contain:strict}#lhT3Loader::before{will-change:transform;background-color:#1a1418}\n#lhT3Loader .sl-load-card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:linear-gradient(180deg,rgba(34,22,24,.8),rgba(20,13,16,.88))!important;border-color:rgba(255,206,150,.4)!important}\n#lhT3Loader .sl-load-title{text-shadow:0 2px 18px rgba(255,180,120,.35)}\n#lhT3Loader .sl-load-fill{width:100%!important;transform-origin:0 50%;transform:scaleX(.04);transition:transform .6s cubic-bezier(.22,1,.36,1)!important;will-change:transform}`;
  document.head.append(t3Style);
  const t3Loader = t1Loader.cloneNode(true);
  t3Loader.id = 'lhT3Loader';
  t3Loader.querySelector('.sl-load-title').textContent = '별빛전 · 별빛 궁궐 마당';
  t3Loader.querySelector('.sl-load-stage').textContent = ldMsg('궁궐 마당을 불러오는 중입니다…');
  t3Loader.querySelector('.sl-load-caption').textContent = '행각마다 소중한 기억의 등불을 밝히고 있습니다';
  document.body.append(t3Loader);
  // 테마4(백악관 광장) 로딩창: 테마3 로딩창과 같은 모양, 그림만 바꿈 (2026-12-09)
  const t4Style = document.createElement('style');
  t4Style.textContent = t3Style.textContent.replaceAll('#lhT3Loader', '#lhT4Loader').replaceAll('assets/theme3/loading-hall-wide.jpg?v=1', 'assets/theme4/loading-usa-wide.jpg?v=2').replaceAll('assets/theme3/loading-hall-tall.jpg?v=1', 'assets/theme4/loading-usa-tall.jpg?v=2');
  document.head.append(t4Style);
  const t4Loader = t3Loader.cloneNode(true);
  t4Loader.id = 'lhT4Loader';
  t4Loader.querySelector('.sl-load-title').textContent = '백악관 · 펜타곤 별빛 기념관';
  t4Loader.querySelector('.sl-load-stage').textContent = ldMsg('백악관과 펜타곤을 불러오는 중입니다…');
  t4Loader.querySelector('.sl-load-caption').textContent = '백악관과 펜타곤에 별이 된 아이들의 빛을 밝히고 있습니다';
  document.body.append(t4Loader);
  // 테마5(만리장성) 로딩창: 테마4 로딩창과 같은 모양, 그림만 시안 03 (2026-12-10)
  const t5Style = document.createElement('style');
  t5Style.textContent = t3Style.textContent.replaceAll('#lhT3Loader', '#lhT5Loader').replaceAll('assets/theme3/loading-hall-wide.jpg?v=1', 'assets/theme5/loading-china-wide.jpg?v=20261211ld2').replaceAll('assets/theme3/loading-hall-tall.jpg?v=1', 'assets/theme5/loading-china-tall.jpg?v=20261211ld2');
  document.head.append(t5Style);
  const t5Loader = t3Loader.cloneNode(true);
  t5Loader.id = 'lhT5Loader';
  t5Loader.querySelector('.sl-load-title').textContent = '중국 명소 성곽 · 자금성 별빛 봉안당';
  t5Loader.querySelector('.sl-load-stage').textContent = ldMsg('중국 명소 성곽을 불러오는 중입니다…');
  t5Loader.querySelector('.sl-load-caption').textContent = '성곽 안 명소에 등불을 밝히고 있습니다';
  document.body.append(t5Loader);
  // 테마6(일본 명소 성곽) 로딩창: 테마5 로딩창과 같은 모양, 그림만 바꿈 (2026-12-11)
  const t6Style = document.createElement('style');
  t6Style.textContent = t3Style.textContent.replaceAll('#lhT3Loader', '#lhT6Loader').replaceAll('assets/theme3/loading-hall-wide.jpg?v=1', 'assets/theme6/loading-japan-wide.jpg?v=20261211jp1').replaceAll('assets/theme3/loading-hall-tall.jpg?v=1', 'assets/theme6/loading-japan-tall.jpg?v=20261211jp1');
  document.head.append(t6Style);
  const t6Loader = t3Loader.cloneNode(true);
  t6Loader.id = 'lhT6Loader';
  t6Loader.querySelector('.sl-load-title').textContent = '일본 명소 성곽 · 천수각 별빛 봉안당';
  t6Loader.querySelector('.sl-load-stage').textContent = ldMsg('일본 명소 성곽을 불러오는 중입니다…');
  t6Loader.querySelector('.sl-load-caption').textContent = '벚꽃 사이로 등불을 밝히고 있습니다';
  document.body.append(t6Loader);
  let t6Timer = 0, t6Prog = 0;
  function t6LoaderShow() {
    clearTimeout(t6Timer); t6Prog = 0;
    const fill = t6Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t6Loader.querySelector('.sl-load-stage').textContent = ldMsg('일본 명소 성곽을 불러오는 중입니다…');
    t6Loader.classList.add('is-on');
    requestAnimationFrame(() => { t6Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  function t6LoaderSet(f, p, msg) {
    t6Prog = Math.max(t6Prog, Math.min(1, f || 0));
    t6Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t6Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? ldTx(1) : p.stage === 'done' ? '거의 다 됐어요…' : ldTx(0);
    const st = t6Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t6LoaderHide() { t6Loader.classList.remove('is-vis'); t6Timer = setTimeout(() => t6Loader.classList.remove('is-on'), 480); }
  // 테마7(싱가포르 명소 정원) 로딩창: 테마6 로딩창과 같은 모양, 그림만 바꿈 (2026-12-13)
  const t7Style = document.createElement('style');
  t7Style.textContent = t3Style.textContent.replaceAll('#lhT3Loader', '#lhT7Loader').replaceAll('assets/theme3/loading-hall-wide.jpg?v=1', 'assets/theme7/loading-singapore-wide.jpg?v=20261213ld9').replaceAll('assets/theme3/loading-hall-tall.jpg?v=1', 'assets/theme7/loading-singapore-tall.jpg?v=20261213ld10');
  document.head.append(t7Style);
  const t7Loader = t3Loader.cloneNode(true);
  t7Loader.id = 'lhT7Loader';
  t7Loader.querySelector('.sl-load-title').textContent = '싱가포르 명소 정원 · 마리나 베이 별빛 봉안당';
  t7Loader.querySelector('.sl-load-stage').textContent = ldMsg('싱가포르 명소 정원을 불러오는 중입니다…');
  t7Loader.querySelector('.sl-load-caption').textContent = '수상 택시가 섬 정원으로 가고 있습니다';
  document.body.append(t7Loader);
  let t7Timer = 0, t7Prog = 0;
  function t7LoaderShow() {
    clearTimeout(t7Timer); t7Prog = 0;
    const fill = t7Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t7Loader.querySelector('.sl-load-stage').textContent = ldMsg('싱가포르 명소 정원을 불러오는 중입니다…');
    t7Loader.classList.add('is-on');
    requestAnimationFrame(() => { t7Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  function t7LoaderSet(f, p, msg) {
    t7Prog = Math.max(t7Prog, Math.min(1, f || 0));
    t7Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t7Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? ldTx(1) : p.stage === 'done' ? '거의 다 됐어요…' : ldTx(2);
    const st = t7Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t7LoaderHide() { t7Loader.classList.remove('is-vis'); t7Timer = setTimeout(() => t7Loader.classList.remove('is-on'), 480); }
  // 테마8(인도 명소 정원) 로딩창: 테마7 로딩창과 같은 모양, 그림만 바꿈 (2026-12-13)
  const t8Style = document.createElement('style');
  t8Style.textContent = t3Style.textContent.replaceAll('#lhT3Loader', '#lhT8Loader').replaceAll('assets/theme3/loading-hall-wide.jpg?v=1', 'assets/theme8/loading-india-wide.jpg?v=20261213i5').replaceAll('assets/theme3/loading-hall-tall.jpg?v=1', 'assets/theme8/loading-india-tall.jpg?v=20261213i5');
  document.head.append(t8Style);
  const t8Loader = t3Loader.cloneNode(true);
  t8Loader.id = 'lhT8Loader';
  t8Loader.querySelector('.sl-load-title').textContent = '인도 명소 정원 · 타지마할 별빛 봉안당';
  t8Loader.querySelector('.sl-load-stage').textContent = ldMsg('인도 명소 정원을 불러오는 중입니다…');
  t8Loader.querySelector('.sl-load-caption').textContent = '노을빛 정원의 등불이 켜지고 있습니다';
  document.body.append(t8Loader);
  let t8Timer = 0, t8Prog = 0;
  function t8LoaderShow() {
    clearTimeout(t8Timer); t8Prog = 0;
    const fill = t8Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t8Loader.querySelector('.sl-load-stage').textContent = ldMsg('인도 명소 정원을 불러오는 중입니다…');
    t8Loader.classList.add('is-on');
    requestAnimationFrame(() => { t8Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  function t8LoaderSet(f, p, msg) {
    t8Prog = Math.max(t8Prog, Math.min(1, f || 0));
    t8Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t8Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? ldTx(1) : p.stage === 'done' ? '거의 다 됐어요…' : ldTx(3);
    const st = t8Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t8LoaderHide() { t8Loader.classList.remove('is-vis'); t8Timer = setTimeout(() => t8Loader.classList.remove('is-on'), 480); }
  let t5Timer = 0, t5Prog = 0;
  function t5LoaderShow() {
    clearTimeout(t5Timer); t5Prog = 0;
    const fill = t5Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t5Loader.querySelector('.sl-load-stage').textContent = ldMsg('중국 명소 성곽을 불러오는 중입니다…');
    t5Loader.classList.add('is-on');
    requestAnimationFrame(() => { t5Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  function t5LoaderSet(f, p, msg) {
    t5Prog = Math.max(t5Prog, Math.min(1, f || 0));
    t5Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t5Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? ldTx(1) : p.stage === 'done' ? '거의 다 됐어요…' : ldTx(0);
    const st = t5Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t5LoaderHide() { t5Loader.classList.remove('is-vis'); t5Timer = setTimeout(() => t5Loader.classList.remove('is-on'), 480); }
  let t4Timer = 0, t4Prog = 0;
  function t4LoaderShow() {
    clearTimeout(t4Timer); t4Prog = 0;
    const fill = t4Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t4Loader.querySelector('.sl-load-stage').textContent = ldMsg('백악관과 펜타곤을 불러오는 중입니다…');
    t4Loader.classList.add('is-on');
    requestAnimationFrame(() => { t4Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  function t4LoaderSet(f, p, msg) {
    t4Prog = Math.max(t4Prog, Math.min(1, f || 0));
    t4Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t4Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? '빛과 그림자를 다듬고 있어요…' : p.stage === 'done' ? '거의 다 됐어요…' : (p.models && p.models[1]) ? '백악관과 펜타곤을 세우고 있어요… (' + p.models[0] + '/' + p.models[1] + ')' : '백악관과 펜타곤을 불러오는 중입니다…';
    const st = t4Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t4LoaderHide() { t4Loader.classList.remove('is-vis'); t4Timer = setTimeout(() => t4Loader.classList.remove('is-on'), 480); }
  let t3Timer = 0;
  let t3Prog = 0;
  function t3LoaderShow() {
    clearTimeout(t3Timer); t3Prog = 0;
    const fill = t3Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0.04)';
    t3Loader.querySelector('.sl-load-stage').textContent = ldMsg('궁궐 마당을 불러오는 중입니다…');
    t3Loader.classList.add('is-on');
    requestAnimationFrame(() => { t3Loader.classList.add('is-vis'); fill.style.transition = ''; });
  }
  // 실제 진행률(0~1)로 막대 채우기 · 단계 문구
  function t3LoaderSet(f, p, msg) {
    t3Prog = Math.max(t3Prog, Math.min(1, f || 0));
    t3Loader.querySelector('.sl-load-fill').style.transform = 'scaleX(' + Math.max(0.04, t3Prog).toFixed(3) + ')';
    let m = msg;
    if (!m && p) m = p.stage === 'compile' ? '빛과 그림자를 다듬고 있어요…' : p.stage === 'done' ? '거의 다 됐어요…' : (p.models && p.models[1]) ? '별빛전과 건물을 세우고 있어요… (' + p.models[0] + '/' + p.models[1] + ')' : '궁궐 마당을 불러오는 중입니다…';
    const st = t3Loader.querySelector('.sl-load-stage'); m = ldMsg(m); if (m && st.textContent !== m) st.textContent = m;
  }
  function t3LoaderHide() { t3Loader.classList.remove('is-vis'); t3Timer = setTimeout(() => t3Loader.classList.remove('is-on'), 480); }
  let t1Timer = 0;
  function t1LoaderShow() {
    clearTimeout(t1Timer);
    const fill = t1Loader.querySelector('.sl-load-fill'); fill.style.transition = 'none'; fill.style.width = '8%';
    t1Loader.classList.add('is-on');
    requestAnimationFrame(() => { t1Loader.classList.add('is-vis'); fill.style.transition = ''; setTimeout(() => { fill.style.width = '100%'; }, 60); });
    setTimeout(() => { if (t1Loader.classList.contains('is-vis')) t1Loader.classList.add('is-vis'); }, 0);
  }
  function t1LoaderHide() {
    t1Loader.classList.remove('is-vis');
    t1Timer = setTimeout(() => t1Loader.classList.remove('is-on'), 480);
  }

  // ---------- 테마2 첫 입장 로딩 화면 (모델·그래픽 준비가 끝날 때까지 깨진 화면 대신 표시) ----------
  const llStyle = document.createElement('style');
  llStyle.textContent = `
  #lhLoader{position:fixed;inset:0;z-index:2700;display:none;align-items:center;justify-content:center;overflow:hidden;font-family:"Pretendard",system-ui,sans-serif;background:linear-gradient(180deg,#242452 0%,#4a3a78 22%,#9a5a8e 42%,#e48a8c 56%,#f7b07c 63%,#f6c48e 65.5%,#36477f 65.6%,#253463 82%,#1a2348 100%);transition:opacity .6s ease}
  #lhLoader.is-on{display:flex}
  #lhLoader.is-out{opacity:0}
  #lhLoader .ll-stars{position:absolute;inset:0 0 50% 0;background-image:radial-gradient(1.4px 1.4px at 12% 18%,#fff8,transparent),radial-gradient(1.2px 1.2px at 32% 9%,#fff7,transparent),radial-gradient(1.6px 1.6px at 58% 15%,#fff9,transparent),radial-gradient(1.2px 1.2px at 76% 7%,#fff6,transparent),radial-gradient(1.4px 1.4px at 88% 24%,#fff7,transparent),radial-gradient(1.1px 1.1px at 44% 27%,#fff5,transparent);animation:llTw 3.2s ease-in-out infinite alternate}
  @keyframes llTw{from{opacity:.45}to{opacity:1}}
  #lhLoader .ll-sun{position:absolute;left:24%;top:calc(65.5% - 68px);width:136px;height:136px;border-radius:50%;background:radial-gradient(circle,#fff3cf 0%,#ffd28f 38%,rgba(255,170,110,.55) 58%,rgba(255,150,120,0) 72%);filter:blur(.3px)}
  #lhLoader .ll-glow{position:absolute;left:0;right:0;top:calc(65.5% - 2px);height:4px;background:linear-gradient(90deg,transparent,rgba(255,220,170,.9) 24%,rgba(255,220,170,.5) 50%,transparent)}
  #lhLoader .ll-sea{position:absolute;left:0;right:0;top:65.6%;bottom:0;background:repeating-linear-gradient(180deg,rgba(255,206,160,.0) 0 9px,rgba(255,206,160,.16) 9px 10px);mask-image:linear-gradient(180deg,#000,transparent 85%);animation:llSea 4s linear infinite}
  @keyframes llSea{from{background-position:0 0}to{background-position:0 40px}}
  #lhLoader .ll-path{position:absolute;left:calc(24% + 30px);top:65.6%;width:76px;height:34%;background:linear-gradient(180deg,rgba(255,214,160,.55),transparent);clip-path:polygon(35% 0,65% 0,100% 100%,0 100%);filter:blur(2px)}
  #lhLoader .ll-hill{position:absolute;right:-6%;bottom:22%;width:46%;height:20%;background:#2c2648;border-radius:60% 40% 0 0/100% 100% 0 0;opacity:.92}
  #lhLoader .ll-lh{position:absolute;right:16%;bottom:calc(22% + 17%);width:56px;height:150px}
  #lhLoader .ll-tower{position:absolute;left:8px;right:8px;bottom:0;height:116px;background:linear-gradient(90deg,#efe2d0,#fff8ee 45%,#d8c6b2);clip-path:polygon(16% 0,84% 0,100% 100%,0 100%)}
  #lhLoader .ll-tower::after{content:"";position:absolute;left:0;right:0;top:38%;height:10px;background:#c9a2a8}
  #lhLoader .ll-room{position:absolute;left:14px;right:14px;bottom:116px;height:20px;background:#ffe7a8;box-shadow:0 0 18px 6px rgba(255,214,140,.75);border-radius:3px}
  #lhLoader .ll-roof{position:absolute;left:12px;right:12px;bottom:136px;height:14px;background:#5a3c4c;clip-path:polygon(50% 0,100% 100%,0 100%)}
  #lhLoader .ll-beam{position:absolute;left:50%;bottom:126px;width:520px;height:90px;margin-left:-260px;margin-bottom:-45px;background:conic-gradient(from 90deg at 50% 50%,rgba(255,236,190,.0) 0deg,rgba(255,236,190,.38) 8deg,rgba(255,236,190,0) 20deg,rgba(255,236,190,0) 180deg,rgba(255,236,190,.38) 188deg,rgba(255,236,190,0) 200deg);border-radius:50%;animation:llBeam 3.6s linear infinite;transform-origin:50% 50%}
  @keyframes llBeam{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  #lhLoader .ll-card{position:relative;width:min(88vw,380px);padding:26px 26px 22px;border-radius:24px;text-align:center;color:#fff4e6;background:linear-gradient(180deg,rgba(43,34,72,.62),rgba(30,28,60,.72));border:1px solid rgba(255,214,170,.42);box-shadow:0 24px 60px rgba(20,12,40,.45),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(10px)}
  #lhLoader .ll-icon{position:relative;width:62px;height:62px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,214,170,.35)}
  #lhLoader .ll-icon::before{content:"";position:absolute;inset:-1px;border-radius:50%;border:2px solid transparent;border-top-color:#ffc58a;border-right-color:rgba(255,160,150,.7);animation:llSpin 1.1s linear infinite}
  @keyframes llSpin{to{transform:rotate(360deg)}}
  #lhLoader .ll-k{margin:0;font-size:11px;letter-spacing:.28em;font-weight:800;color:#ffc98e}
  #lhLoader h2{margin:8px 0 8px;font-size:22px;font-weight:800;color:#fff6ea;letter-spacing:-.01em}
  #lhLoader .ll-msg{margin:0 0 14px;font-size:13.5px;color:#f1dfd6;min-height:20px}
  #lhLoader .ll-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
  #lhLoader .ll-bar i{display:block;height:100%;width:4%;border-radius:99px;background:linear-gradient(90deg,#ffb36e,#ff8f9e 55%,#c7a1ff);box-shadow:0 0 12px rgba(255,170,140,.7);transition:width .35s ease}
  #lhLoader .ll-sub{margin:12px 0 0;font-size:12px;color:#d6c3c8}
  @media (max-width:640px){#lhLoader .ll-lh{right:8%;transform:scale(.8);transform-origin:bottom center}#lhLoader .ll-sun{left:12%;width:100px;height:100px;top:calc(65.5% - 50px)}}
  `;
  document.head.append(llStyle);
  const lhLoader = document.createElement('div');
  lhLoader.id = 'lhLoader';
  lhLoader.innerHTML = `<div class="ll-stars"></div><div class="ll-sun"></div><div class="ll-glow"></div><div class="ll-sea"></div><div class="ll-path"></div><div class="ll-hill"></div>
    <div class="ll-lh"><div class="ll-beam"></div><div class="ll-roof"></div><div class="ll-room"></div><div class="ll-tower"></div></div>
    <div class="ll-card" role="status" aria-live="polite"><div class="ll-icon"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M13 6h6l1.6 22H11.4z" fill="#fff4e6"/><rect x="12.2" y="13" width="7.6" height="2.2" fill="#e8a0a8"/><rect x="12" y="3" width="8" height="3.4" rx="1" fill="#ffd27f"/><path d="M11 3l5-2.4L21 3z" fill="#ffc58a"/><path d="M20 4.6l9-2.6v5.2zM12 4.6L3 2v5.2z" fill="#ffe2a8" opacity=".55"/></svg></div>
      <p class="ll-k">PETSTARWAY</p><h2>등대 별빛 서고</h2><p class="ll-msg" data-ll="msg">노을빛 등대를 준비하고 있어요…</p><div class="ll-bar"><i data-ll="bar"></i></div><p class="ll-sub">노을 바다 위 등대에 소중한 기억의 불을 밝히고 있어요</p></div>`;
  document.body.append(lhLoader);
  // 테마2 로딩창: Blender로 렌더한 노을 등대 그림 (2026-12-06 · assets/loading/loading-theme2-*.webp)
  const llPhoto = document.createElement('style');
  llPhoto.textContent = `#lhLoader{background:#120c22!important}
#lhLoader>.ll-stars,#lhLoader>.ll-sun,#lhLoader>.ll-glow,#lhLoader>.ll-sea,#lhLoader>.ll-path,#lhLoader>.ll-hill,#lhLoader>.ll-lh{display:none!important}
#lhLoader::before{content:"";position:absolute;inset:-4%;background:url(assets/loading/loading-theme2-wide.webp?v=1) center 38%/cover no-repeat;transform:scale(1.06);animation:llKen 16s cubic-bezier(.2,.6,.3,1) forwards}
#lhLoader::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 120% 80% at 50% 30%,transparent 40%,rgba(14,8,28,.55) 100%),linear-gradient(180deg,rgba(18,10,36,.10) 0%,rgba(18,10,36,0) 45%,rgba(18,10,36,.55) 78%,rgba(14,8,28,.88) 100%);pointer-events:none}
@media (max-aspect-ratio:1/1){#lhLoader::before{background-image:url(assets/loading/loading-theme2-tall.webp?v=1);background-position:center 30%}}
@keyframes llKen{from{transform:scale(1.12) translateY(1.2%)}to{transform:scale(1.02) translateY(0)}}
#lhLoader{align-items:flex-end!important;padding:0 18px max(7vh,env(safe-area-inset-bottom))!important}
#lhLoader .ll-card{z-index:2;width:min(90vw,420px)!important;background:linear-gradient(180deg,rgba(34,22,52,.52),rgba(22,14,38,.66))!important;border:1px solid rgba(255,214,160,.38)!important;box-shadow:0 30px 80px rgba(10,6,24,.55),inset 0 1px 0 rgba(255,240,220,.16)!important;backdrop-filter:blur(14px) saturate(1.2)}
#lhLoader .ll-card h2{letter-spacing:.04em;text-shadow:0 2px 18px rgba(255,190,140,.35)}
#lhLoader .ll-k{letter-spacing:.32em!important;color:#f6d39b!important}`;
  document.head.append(llPhoto);
  const llState = { on: false, p: 0, timer: 0, hold: false }; // hold: 로딩 화면 동안 예열이 끝날 때까지 등대 장면을 그리지 않음 (2026-12-25 렉)
  const loaderSet = (p, msg) => {
    llState.p = Math.max(llState.p, Math.min(1, p));
    lhLoader.querySelector('[data-ll="bar"]').style.width = Math.round(4 + llState.p * 96) + '%';
    if (msg) lhLoader.querySelector('[data-ll="msg"]').textContent = msg;
  };
  function loaderShow() {
    if (llState.on) return;
    llState.on = true; llState.p = 0; llState.hold = true;
    lhLoader.classList.remove('is-out'); lhLoader.classList.add('is-on');
    loaderSet(0.02, '노을빛 등대를 준비하고 있어요…');
    clearTimeout(llState.timer);
    llState.timer = setTimeout(() => loaderHide(), 90000); // 안전장치: 오래 걸리면 그냥 닫기
  }
  function loaderHide() {
    if (!llState.on) return;
    llState.on = false; clearTimeout(llState.timer);
    lhLoader.classList.add('is-out');
    setTimeout(() => { if (!llState.on) lhLoader.classList.remove('is-on', 'is-out'); }, 650);
  }
  // 모델이 다 들어온 뒤: 셰이더 미리 컴파일 → 몇 프레임 그려서 안정되면 닫기
  function loaderFinish() {
    if (!llState.on) return;
    loaderSet(0.9, '그래픽을 다듬고 있어요…');
    setTimeout(async () => {
      // (2026-12-25 렉) 동기 compile 은 화면용만 만들고 첫 그림에서 링크를 기다리며 4~9초 멈췄음 → 비동기 예열(화면용 + 물 반사 · 미니맵용, 병렬 컴파일)
      try { if (scene && camera) { if (renderer.compileAsync?.perfSafe) await Promise.race([renderer.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 20000))]); else renderer.compile(scene, camera); } } catch {}
      llState.hold = false;
      if (!llState.on) return;
      loaderSet(0.96, '거의 다 됐어요…');
      let n = 0;
      const tick = () => { if (++n < 12) requestAnimationFrame(tick); else { loaderSet(1, '준비 완료! 등대로 들어갑니다'); setTimeout(loaderHide, 450); } };
      requestAnimationFrame(tick);
    }, 60);
  }

  function setActive(on, quiet = false) {
    if (palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn) {           // 테마3·4·5·6·7·8에 있을 때 밖에서 부르면(1층 내 자리로 순간이동 등) 먼저 그 테마에서 나옴
      leaveSpecial();
      if (!on && !active) { notify('🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.'); return; }
    }
    if (!on) { closePicker2(); closeCheckout(); if (ride) endRide(); if (sitting) standUp(); loaderHide(); try { actPill.classList.remove('is-on'); } catch (e) { /* 아직 안 만들어짐 */ } } // 테마를 떠나면 '관람차 타기' 같은 말풍선도 숨김
    if (on && !built) build();
    if (on && !active && !modelReady && !modelFailed) loaderShow(); // 첫 입장: 그래픽 준비될 때까지 로딩 화면
    if (on && !active) {
      saved1F = getLook(); pawSky?.replay();
      Object.assign(player, SPAWN);
      camInit = false;
      setLook(0, 0);
      playerTag?.userData.setText(readNickname());
    } else if (!on && active && saved1F) {
      setLook(saved1F.yaw, saved1F.pitch);
    }
    if (!on && inside) { inside = null; roomBar.classList.remove('is-on'); }
    if (GH && on !== active) { GH.close(); if (GH.inHall) GH.MH.leave(); } // 들어오고 나갈 때 추모관 · 데스크 정리
    if (on && !active) {
      prevShadow = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type };
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    } else if (!on && active && prevShadow) {
      renderer.shadowMap.enabled = prevShadow.enabled;
      renderer.shadowMap.type = prevShadow.type;
      renderer.shadowMap.autoUpdate = true;
    }
    active = !!on;
    document.body.classList.toggle('lh-theme2-on', active);
    document.body.classList.toggle('lh-t2-here', active); // 테마2(등대)에 실제로 있을 때만 (lh-theme2-on은 테마3~8에서도 켜짐)
    if (!active) updateEnterPills();
    if (!active) clearSelection();
    syncBtn();
    if (!quiet) notify(active ? '🗼 2층 · 등대 별빛 서고(1,000칸)로 이동했어요.' : '🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.');
  }

  cv.addEventListener('pointermove', (e) => {
    if (!active || !(boardFaces.length || buildingHits.length || skyBoardHits.length) || !camera || e.buttons) return;
    const rect = cv.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const over = raycaster.intersectObjects([...boardFaces, ...buildingHits, ...skyBoardHits], false).length > 0;
    if (over) cv.style.cursor = 'pointer';
    else if (cv.style.cursor === 'pointer') cv.style.cursor = '';
  });

  // ---------- 건물 들어가기 · 실내 ----------
  const enterStyle = document.createElement('style');
  enterStyle.textContent = `
  .lh-enter-pill{position:fixed;z-index:29;transform:translate(-50%,-100%);display:none;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,232,194,.65);background:rgba(18,25,48,.86);color:#fff6e6;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(10,12,30,.35);backdrop-filter:blur(6px);white-space:nowrap}
  .lh-enter-pill:hover{background:rgba(40,46,84,.95)}
  .lh-enter-pill.is-on{display:inline-flex}
  #lhRoomBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:none;gap:8px}
  #lhRoomBar.is-on{display:flex}
  #lhRoomBar button{padding:9px 16px;border-radius:999px;border:1px solid rgba(255,232,194,.65);background:rgba(18,25,48,.88);color:#fff6e6;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(10,12,30,.35)}
  #lhRoomBar button.lh-main{background:#f3d9a4;color:#2a2d48;border-color:#f3d9a4}
  @media (max-width:700px){#lhRoomBar{top:auto;bottom:150px}.lh-enter-pill{font-size:12px;padding:7px 12px}}
  `;
  document.head.append(enterStyle);
  const enterPills = {};
  for (const b of BUILDINGS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lh-enter-pill';
    btn.textContent = b.id === 'desk' ? '🏛️ 안내데스크 들어가기' : '🧸 추억 공방 들어가기';
    btn.addEventListener('click', (e) => { e.stopPropagation(); enterBuilding(b.id); });
    document.body.append(btn);
    enterPills[b.id] = btn;
  }
  const roomBar = document.createElement('div');
  roomBar.id = 'lhRoomBar';
  roomBar.innerHTML = '<button type="button" class="lh-main" data-act="main"></button><button type="button" data-act="exit">🚪 밖으로 나가기</button>';
  roomBar.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'exit') exitBuilding();
    if (act === 'main') { if (inside === 'desk') guide(); else { shopStaff?.nod?.(); openWorkshop(); } }
  });
  document.body.append(roomBar);
  const projV = new T.Vector3();
  const askPill = document.createElement('button');
  askPill.type = 'button';
  askPill.className = 'lh-enter-pill';
  askPill.textContent = '💁 안내 직원에게 물어보기';
  askPill.addEventListener('click', (e) => { e.stopPropagation(); guide(); });
  document.body.append(askPill);
  function updateAskPill() {
    const near = active && inside === 'desk' && lobbyStaff && camera && !document.querySelector('dialog[open]') && Math.hypot(player.x - (-25), player.z - (-1.6)) < 4.5;
    if (!near) { askPill.classList.remove('is-on'); return; }
    projV.set(-25, ROOM_Y + 3.0, -4.05).project(camera);
    const on = projV.z < 1 && Math.abs(projV.x) < 1.05 && Math.abs(projV.y) < 1.05;
    askPill.classList.toggle('is-on', on);
    if (on) { askPill.style.left = ((projV.x * 0.5 + 0.5) * window.innerWidth).toFixed(1) + 'px'; askPill.style.top = ((-projV.y * 0.5 + 0.5) * window.innerHeight).toFixed(1) + 'px'; }
  }
  // ---------- 앉기 · 관람차 탑승 ----------
  const actPill = document.createElement('button');
  actPill.type = 'button'; actPill.className = 'lh-enter-pill'; actPill.style.zIndex = '40';
  document.body.append(actPill);
  const rideBar = document.createElement('div');
  rideBar.id = 'lhRideBar';
  rideBar.innerHTML = '<span class="rb-t">🎡 관람차 탑승 중</span><button type="button" class="rb-x">내리기</button>';
  const rbStyle = document.createElement('style');
  rbStyle.textContent = '#lhRideBar{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:45;display:none;align-items:center;gap:12px;padding:9px 10px 9px 16px;border-radius:999px;background:rgba(30,24,52,.82);color:#fff;font-size:14px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25)}#lhRideBar.is-on{display:flex}#lhRideBar button{border:0;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;background:linear-gradient(180deg,#f2bf72,#d99a4e);color:#2b1a10;cursor:pointer}';
  document.head.appendChild(rbStyle); document.body.append(rideBar);
  rideBar.querySelector('.rb-x').addEventListener('click', (e) => { e.stopPropagation(); endRide(); });
  let pillAct = null;
  actPill.addEventListener('click', (e) => { e.stopPropagation(); if (pillAct?.t === 'sit') sitDown(pillAct.i); else if (pillAct?.t === 'ride') startRide(); else if (pillAct?.t === 'stand') standUp(); });
  function nearSeat() {
    let bi = -1, bd = 1.6;
    for (let i = 0; i < seatPts.length; i++) { const s = seatPts[i]; if (Math.abs(s.p[1] - player.y) > 1.2) continue; const d = Math.hypot(player.x - s.p[0], player.z - s.p[2]); if (d < bd) { bd = d; bi = i; } }
    return bi;
  }
  function sitDown(i) {
    const pt = seatPts[i]; if (!pt) return;
    sitting = { i, pt, yaw: Math.atan2(pt.f[0], pt.f[2]), back: { x: player.x, z: player.z } };
    player.x = pt.p[0]; player.z = pt.p[2];
    clearSelection();
    notify(pt.k === 'gazebo' ? '🪑 정자에 앉았어요. 이동 키를 누르면 일어나요.' : pt.k === 'hall' ? '🌸 꽃나무 아래 벤치에 앉았어요. 이동 키를 누르면 일어나요.' : '🪑 벤치에 앉았어요. 이동 키를 누르면 일어나요.');
  }
  function standUp() {
    if (!sitting) return;
    const pt = sitting.pt, yaw = sitting.yaw;
    let ok = false;
    for (const d of [0.75, 1.0, 1.3]) { const x = pt.p[0] + pt.f[0] * d, z = pt.p[2] + pt.f[2] * d; if (!blocked(x, z, player.y + 0.2)) { player.x = x; player.z = z; ok = true; break; } }
    if (!ok) { player.x = sitting.back.x; player.z = sitting.back.z; }
    sitting = null;
    visitor?.setSitting?.(false);
    visitor?.restoreState?.({ heading: yaw, phase: 0 }, player);
    camInit = false;
  }
  function startRide() {
    if (!ferris || !ridePath || ride) return;
    if (sitting) standUp();
    const k = ferris.lowest(ferrisAng);
    ride = { k, t0: performance.now(), yaw0: input.yaw, pitch0: input.pitch, back: { x: player.x, z: player.z, y: player.y } };
    clearSelection();
    rideBar.classList.add('is-on');
    notify('🎡 관람차에 탔어요. 마우스로 둘러볼 수 있고, 내리기를 누를 때까지 계속 돌아요.');
  }
  function endRide() {
    if (!ride) return;
    const b = ride.back; ride = null;
    rideBar.classList.remove('is-on');
    if (rideCabin) rideCabin.visible = false;
    holeU.uCab.value.w = 0;
    player.x = b.x; player.z = b.z; player.y = b.y;
    camInit = false;
    notify('🎡 관람차에서 내렸어요.');
  }
  function updateActPill() {
    const free = active && !inside && !pick2.open && !ride && camera && !document.querySelector('dialog[open]') && !document.getElementById('lhCheckout')?.classList.contains('is-on');
    let act = null, wp = null;
    if (free) {
      if (sitting) { act = { t: 'stand' }; wp = [sitting.pt.p[0], sitting.pt.p[1] + 1.55, sitting.pt.p[2]]; }
      else if (ferris && ridePath && Math.hypot(player.x - FERRIS_C.x, player.z - FERRIS_C.z) < 12) { act = { t: 'ride' }; wp = [player.x, player.y + 2.3, player.z]; }
      else { const i = nearSeat(); if (i >= 0) { act = { t: 'sit', i }; const s = seatPts[i]; wp = [s.p[0], s.p[1] + 1.1, s.p[2]]; } }
    }
    pillAct = act;
    if (!act) { actPill.classList.remove('is-on'); return; }
    actPill.textContent = act.t === 'ride' ? '🎡 관람차 타기' : act.t === 'stand' ? '🚶 일어나기' : (seatPts[act.i].k === 'gazebo' ? '🪑 정자에 앉기' : '🪑 앉기');
    projV.set(wp[0], wp[1], wp[2]).project(camera);
    const on = projV.z < 1 && Math.abs(projV.x) < 1.05 && Math.abs(projV.y) < 1.05;
    actPill.classList.toggle('is-on', on);
    if (on) { actPill.style.left = ((projV.x * 0.5 + 0.5) * window.innerWidth).toFixed(1) + 'px'; actPill.style.top = ((-projV.y * 0.5 + 0.5) * window.innerHeight).toFixed(1) + 'px'; }
  }
  function updateEnterPills() {
    const show = active && !inside && camera && !document.querySelector('dialog[open]');
    const w = window.innerWidth, h = window.innerHeight;
    for (const b of BUILDINGS) {
      const el = enterPills[b.id];
      if (!show) { if (el.classList.contains('is-on')) el.classList.remove('is-on'); continue; }
      projV.set(b.x, b.id === 'desk' ? 8.6 : 7.6, b.z).project(camera);
      const on = projV.z < 1 && Math.abs(projV.x) < 1.05 && projV.y < 1.1 && projV.y > -1.0;
      el.classList.toggle('is-on', on);
      if (on) { const lx = ((projV.x * 0.5 + 0.5) * w).toFixed(0) + 'px', ty = ((-projV.y * 0.5 + 0.5) * h).toFixed(0) + 'px'; if (el.__l !== lx) { el.__l = lx; el.style.left = lx; } if (el.__t !== ty) { el.__t = ty; el.style.top = ty; } }
    }
  }
  function buildInteriorExtras() {
    const hit = (w, h, d, x, y, z, action) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false }));
      m.position.set(x, y, z); m.userData.action = action; scene.add(m); interiorHits.push(m);
    };
    hit(5.0, 2.4, 2.6, -25, ROOM_Y + 1.2, -3.2, 'guide');           // 안내 카운터 + 직원
    hit(5.0, 3.6, 0.6, -25, ROOM_Y + 2.6, -6.8, 'guide');
    hit(2.4, 3.2, 0.6, -25, ROOM_Y + 1.6, 8.0, 'exit');
    hit(3.8, 2.2, 2.0, 25, ROOM_Y + 1.1, 0.6, 'workshop');          // 작업대
    hit(19.0, 4.0, 0.8, 25, ROOM_Y + 2.0, -7.1, 'workshop');        // 뒷벽 장난감 진열장
    for (const v of SHOP_VITRINES) hit(1.95, 1.7, 1.05, 25 + v[0], ROOM_Y + 0.8, v[1], 'workshop'); // 유리 진열장
    hit(1.4, 1.4, 4.0, 30.6, ROOM_Y + 0.7, -1.6, 'workshop');       // 주문 카운터
    hit(1.2, 2.2, 1.2, 31.85, ROOM_Y + 1.6, -1.6, 'workshop');      // 공방 직원
    hit(2.4, 3.2, 0.6, 25, ROOM_Y + 1.6, 7.6, 'exit');
    const st = measuredCharacter(STAFF_HEIGHT, '#b4a181');
    scene.add(st.g); st.g.rotation.y = 0; st.place(-25, ROOM_Y + 0.53, -4.05); st.update(0, 0, 0, 0); st.anchorFeet?.(ROOM_Y + 0.53);
    if (makeNameTag) { const tg = makeNameTag(trX('안내 직원')); tg.position.y = 1.86 / st.dimensions.scale * 0 + 2.02; st.g.add(tg); onLangRedraw(() => tg.userData.setText?.(trX('안내 직원'))); }
    lobbyStaff = st;
    // 추억 공방 주문 카운터 뒤 직원 (원형 받침 위, 방 안쪽을 바라봄)
    const ws = measuredCharacter(STAFF_HEIGHT, '#9fb3c8');
    scene.add(ws.g); ws.g.rotation.y = -Math.PI / 2; ws.place(31.85, ROOM_Y + 0.53, -1.6); ws.update(0, 0, 0, 0); ws.anchorFeet?.(ROOM_Y + 0.53);
    if (makeNameTag) { const tw = makeNameTag(trX('공방 직원')); ws.g.add(tw); onLangRedraw(() => tw.userData.setText?.(trX('공방 직원'))); }
    shopStaff = ws;
    const lamp = (x, y, z, i, d) => { const l = new T.PointLight(0xffc888, i, d, 2); l.position.set(x, y, z); scene.add(l); };
    lamp(-25, ROOM_Y + 4.3, 0, 60, 16); lamp(-25, ROOM_Y + 2.4, -5, 18, 8);
    lamp(25, ROOM_Y + 4.0, 0, 60, 19); lamp(18.2, ROOM_Y + 3.4, -0.2, 34, 10); lamp(31.5, ROOM_Y + 3.4, 3.4, 22, 9); lamp(25, ROOM_Y + 3.6, -5.6, 22, 10);
  }
  function loadInteriors(done) {
    if (interiorLoaded) return done();
    if (interiorLoading) return;
    interiorLoading = true;
    notify('🏛️ 실내를 준비하고 있어요…');
    new GLTFLoader().load(INTERIOR_URL, (gltf) => {
      gltf.scene.updateMatrixWorld(true);
      const inSigns = [];
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        { const mm = /^Int_(Lobby|Shop)_(sign|exit)/.exec(o.name || '') || /^Int_(Lobby|Shop)_(sign|exit)/.exec(o.parent?.name || ''); if (mm) { o.visible = false; inSigns.push({ o, ko: mm[2] === 'exit' ? '나가기' : (mm[1] === 'Lobby' ? '안내데스크' : '추억 공방') }); return; } }
        o.castShadow = true; o.receiveShadow = true;
        if (/VitrineGlass/.test(o.material?.name || '')) { // 유리 진열장 유리: 투명
          o.material = new T.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide });
          o.castShadow = false; o.receiveShadow = false; o.renderOrder = 3;
        }
      });
      scene.add(gltf.scene);
      for (const s of inSigns) { try { scene.add(makeTextSign(s.o, s.ko)); } catch (e) { console.warn('[theme2] sign', e); } }
      buildInteriorExtras();
      const fin = () => { interiorLoaded = true; interiorLoading = false; done(); };
      try { if (renderer.compileAsync?.perfSafe) { renderer.compileAsync(scene, camera).catch(() => {}).then(fin); return; } renderer.compile(scene, camera); } catch {} // (2026-12-25 렉) 실내도 비동기 예열
      fin();
    }, undefined, (err) => { interiorLoading = false; console.warn('[theme2] interior load failed', err); notify('실내를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'); });
  }
  // ---------- 추억 공방: 고객이 직접 만든 장난감만 유리 진열장 → 뒷벽 선반 순서로 전시 (예시 장난감 없음) ----------
  let shopDisplay = null, shopToyRoot = null, shopToyKey = null, shopToyBusy = false, shopToyLast = 0;
  function placeShopToy(model, slot) {
    model.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(model), size = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
    const big = Math.max(size.x, size.y, size.z);
    if (!(big > 0) || !Number.isFinite(big)) return null;
    model.position.sub(new T.Vector3(c.x, b.min.y, c.z));
    const inner = new T.Group(); inner.add(model); inner.scale.setScalar(slot.max / big);
    const g = new T.Group(); g.add(inner); g.position.set(slot.x, slot.y + 0.002, slot.z);
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  async function refreshShopToys(force) {
    if (shopToyBusy || !scene) return null;
    const now = performance.now();
    if (!force && now - shopToyLast < 15000) return null;
    shopToyLast = now; shopToyBusy = true;
    try {
      if (!shopDisplay) shopDisplay = await (await fetch(SHOP_DISPLAY_URL)).json();
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch {} }
      const list = toys.slice(0, Math.min(40, shopDisplay.slots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === shopToyKey) return list.length;
      shopToyKey = key;
      if (shopToyRoot) scene.remove(shopToyRoot);
      shopToyRoot = new T.Group(); shopToyRoot.name = 'ShopCustomerToys'; scene.add(shopToyRoot);
      const root = shopToyRoot, api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== shopToyRoot) break; const g = placeShopToy(m, shopDisplay.slots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme2] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme2] shop toys', e?.message || e); return null; }
    finally { shopToyBusy = false; }
  }
  setInterval(() => { if (active && inside === 'shop' && !document.hidden) refreshShopToys(false); }, 15000);
  window.addEventListener('petstarway-account-ready', () => { shopToyKey = null; if (active && inside === 'shop') refreshShopToys(true); });
  window.addEventListener('petstarway-account-clear', () => { shopToyKey = null; if (shopToyRoot) { scene?.remove(shopToyRoot); shopToyRoot = null; } });

  function enterBuilding(id) {
    if (!active || inside || ride) return;
    if (sitting) standUp();
    loadInteriors(() => {
      if (!active || inside || ride) return;
      const r = ROOMS[id];
      inside = id;
      player.x = r.spawn.x; player.z = r.spawn.z; player.y = ROOM_Y;
      camInit = false;
      setLook(r.spawn.yaw || 0, 0);
      visitor?.restoreState?.({ heading: (r.spawn.yaw || 0) + Math.PI, phase: 0 }, player);
      roomBar.querySelector('[data-act="main"]').textContent = id === 'desk' ? '💁 안내 받기' : '🧸 장난감 만들기';
      roomBar.classList.add('is-on');
      notify(id === 'desk' ? '🏛️ 안내데스크에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.' : '🧸 추억 공방에 들어왔어요. 작업대나 진열장을 누르면 장난감을 만들 수 있어요.');
      if (id === 'shop') refreshShopToys(true).then((n) => { if (n === 0 && inside === 'shop') notify('🧸 공방에서 장난감을 만들면 유리 진열장에 전시돼요.'); });
    });
  }
  function exitBuilding() {
    if (!inside) return;
    const b = BUILDINGS.find((x) => x.id === inside);
    inside = null;
    roomBar.classList.remove('is-on');
    const out = b.d / 2 + 3.0;
    player.x = b.x + Math.sin(b.rotY) * out; player.z = b.z + Math.cos(b.rotY) * out; player.y = 0.03;
    camInit = false;
    setLook(b.rotY + Math.PI, 0);
    visitor?.restoreState?.({ heading: b.rotY + Math.PI * 2, phase: 0 }, player);
  }

  // 1층 하단 버튼을 2층에서 누르면 2층에 맞게 안내 (1층 화면이 열리지 않게)
  // 자리 등록(하단 버튼 · 안내 창의 자리 등록/자리 찾기)은 2층 전용 자리 선택 화면으로 (테마1 정원 화면이 열리지 않게)
  document.addEventListener('click', (e) => {
    if (!active) return;
    const b = e.target.closest?.('#prepare,#myChild,#guideRegister,#guideQuickPicker,#guideMine,#guideQuickShop,#guideQuickMap,#wsRegister'); // wsRegister: 공방 '자리 등록하기'도 테마2에선 등대 자리 고르기로
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (b.id === 'myChild' || b.id === 'guideMine') { for (const d of document.querySelectorAll('dialog[open]')) d.close(); void openMine2(); return; } // (2026-12-15 점검) 실제 등록 기록 확인 후 안내
    if (b.id === 'guideQuickShop') { for (const d of document.querySelectorAll('dialog[open]')) d.close(); shopStaff?.nod?.(); openWorkshop(); return; } // 테마1 공방으로 순간이동하지 않게
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    openPicker2(b.id === 'guideQuickPicker' || b.id === 'guideQuickMap' ? 'visit' : 'register');
  }, true);

  // (2026-12-15 점검 H2) 테마2 안내데스크 '안내 받기' 창에서는 테마1 전용 단추(정원 안내 지도 · 정원 층 지정)를 숨김
  { const g2 = document.createElement('style'); g2.id = 'lhT2GuideCss'; g2.textContent = 'body.lh-t2-here #guideDialog :is(#guideQuickMap,.sl-guide-floor-box){display:none!important}'; document.head.appendChild(g2); }
  // 2층 내 자리: 이 기기 테스트 결제 기록 + (로그인 시) 서버 자리 목록에서 LH- 자리만
  async function myLhSeats() {
    const out = new Map(), api = window.petstarwaySeats;
    for (const p of readPaidSeats()) out.set(p.seat, p.name || '');
    if (api?.signedIn?.() && api.mine) { try { for (const r of (await api.mine()) || []) { const id = r?.seatId || r?.id || ''; if (SEAT_RE.test(id)) out.set(id, r?.name || r?.petName || out.get(id) || ''); } } catch (e) {} }
    return [...out].map(([id, name]) => ({ id, name }));
  }
  async function openMine2() {
    const api = window.petstarwaySeats;
    const list = await myLhSeats();
    if (list.length) setIsle(seatIsle(list[0].id)); // 등대섬 자리면 그 섬 번호로 서가를 보여 줌
    const idx = list.length ? seatMap.findIndex((s) => s && s.id === list[0].id) : -1;
    if (idx < 0) {
      if (api && !api.signedIn?.()) { notify('🔐 로그인하면 등록한 아이 자리로 바로 갈 수 있어요.'); api.login?.(); return; }
      notify('🗼 등대 별빛 서고에 등록된 아이가 아직 없어요. 자리를 골라 주세요.'); openPicker2('register'); return;
    }
    { const s = seatMap[idx]; if (!s.mine) { s.occupied = true; s.mine = true; s.name = list[0].name || '우리 아이'; } }
    openPicker2('visit'); select(idx); pick2.view = 'zoom'; renderPicker2();
    const n = list[0].name;
    notify('🕯️ ' + (n ? n + ' 자리예요.' : '내 아이 자리예요.') + ' 노란 칸이 아이 자리예요.' + (list.length > 1 ? ' (등록 자리 ' + list.length + '곳 · 별빛 기능 › 등록 자리 확인)' : ''));
  }
  // ---------- 2층 자리 선택 화면 (서가 01~10 · 벽 1~5 · 4단 × 5열) ----------
  const pick2 = { open: false, level: 0, wall: 2, view: 'all', camPos: new T.Vector3(), camLook: new T.Vector3(), init: false };
  const pk = document.createElement('div');
  pk.id = 'lhPicker';
  const pkStyle = document.createElement('style');
  pkStyle.textContent = `
  #lhPicker{position:fixed;right:18px;top:50%;transform:translateY(-50%);width:min(392px,94vw);max-height:88vh;overflow:auto;z-index:60;display:none;
    background:linear-gradient(180deg,rgba(38,32,64,.95),rgba(26,24,48,.95));color:#f6ecff;border:1px solid rgba(255,214,170,.22);border-radius:20px;padding:18px 18px 14px;
    box-shadow:0 18px 50px rgba(20,10,40,.45);font-family:inherit;backdrop-filter:blur(8px)}
  #lhPicker.is-on{display:block}
  #lhPicker h2{margin:0;font-size:19px;letter-spacing:-.02em}
  #lhPicker .pk-sub{margin:6px 0 12px;font-size:12.5px;color:#d9c9ee}
  #lhPicker .pk-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
  #lhPicker button{font:inherit;cursor:pointer;border:0;border-radius:12px}
  #lhPicker .pk-close{background:rgba(255,255,255,.12);color:#fff;padding:6px 12px;font-size:12.5px}
  #lhPicker .pk-views{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
  #lhPicker .pk-views button{padding:9px 6px;background:rgba(255,255,255,.08);color:#f6ecff;font-size:12.5px;font-weight:700}
  #lhPicker .pk-views button.on,#lhPicker .pk-lv button.on,#lhPicker .pk-wall button.on{background:linear-gradient(180deg,#f2bf72,#d99a4e);color:#2b1a10}
  #lhPicker .pk-box{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:10px;margin-bottom:10px}
  #lhPicker .pk-lv{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
  #lhPicker .pk-lv button,#lhPicker .pk-wall button{padding:8px 0;background:rgba(255,255,255,.08);color:#f6ecff;font-size:12px;font-weight:700}
  #lhPicker .pk-wall{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}
  #lhPicker .pk-lbl{font-size:11.5px;color:#cbb8e6;margin:0 0 6px}
  #lhPicker .pk-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
  #lhPicker .pk-grid button{padding:9px 0;font-size:11.5px;font-weight:700;background:rgba(120,200,170,.14);color:#dff7ec;border:1px solid rgba(140,220,190,.25)}
  #lhPicker .pk-grid button.taken{background:rgba(255,255,255,.07);color:#bfb2d6;border-color:rgba(255,255,255,.1)}
  #lhPicker .pk-grid button.sel{background:linear-gradient(180deg,#f2bf72,#d99a4e);color:#2b1a10;border-color:transparent}
  #lhPicker .pk-legend{font-size:11.5px;color:#cbb8e6;text-align:center;background:rgba(255,255,255,.05);border-radius:999px;padding:7px 10px}
  @media (max-width:720px){#lhPicker{top:auto;bottom:76px;transform:none;right:3vw;left:3vw;width:auto;max-height:50vh;padding:14px}}
  `;
  document.head.appendChild(pkStyle);
  document.body.appendChild(pk);
  const two = (n) => String(n).padStart(2, '0');
  function pickIdx(level, wall, row, colVis) { const j = 4 - colVis; return level * PER_LEVEL + row * COLS + wall * 5 + j; }   // 화면 왼쪽 1열 = 벽을 바라볼 때 왼쪽 칸
  function renderPicker2() {
    const L = pick2.level, W = pick2.wall;
    let empty = 0;
    for (let i = L * PER_LEVEL; i < (L + 1) * PER_LEVEL; i++) if (!seatMap[i]?.occupied) empty++;
    let grid = '';
    for (let row = ROWS - 1; row >= 0; row--) for (let c = 0; c < 5; c++) {
      const idx = pickIdx(L, W, row, c), s = seatMap[idx];
      const cls = (idx === selected ? 'sel' : '') + (s?.occupied ? ' taken' : '');
      grid += `<button type="button" class="${cls}" data-seat="${idx}">${idx === selected ? '★' : s?.occupied ? '●' : '○'} ${row + 1}단 ${c + 1}열</button>`;
    }
    pk.innerHTML = `<div class="pk-head"><h2>${pick2.purpose === 'visit' ? '자리 찾기' : '자리 선택 · 등록 여부 확인'}</h2><button type="button" class="pk-close" data-pk="close">닫기</button></div>
      <p class="pk-sub">등대 별빛 서고 · ${isle ? isleName(isle) + ' · ' : ''}서가 ${two(L + 1)} · 빈자리 ${empty}칸 · 원하는 칸을 고르세요.</p>
      <div class="pk-views"><button type="button" data-view="all" class="${pick2.view === 'all' ? 'on' : ''}">🗼 등대 전체 보기</button><button type="button" data-view="zoom" class="${pick2.view === 'zoom' ? 'on' : ''}">🔍 선택 서가 확대</button></div>
      <div class="pk-box"><p class="pk-lbl">서가 (층)</p><div class="pk-lv">${Array.from({ length: LEVELS }, (_, i) => `<button type="button" data-lv="${i}" class="${i === L ? 'on' : ''}">서가 ${two(i + 1)}</button>`).join('')}</div>
        <div class="pk-wall">${[0, 1, 2, 3, 4].map((k) => `<button type="button" data-wall="${k}" class="${k === W ? 'on' : ''}">벽 ${k + 1}</button>`).join('')}</div></div>
      <div class="pk-box"><div class="pk-grid">${grid}</div></div>
      <div class="pk-legend">★ 선택한 자리 / ● 등록 자리 / ○ 빈자리</div>`;
  }
  pk.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.pk === 'close') return closePicker2();
    if (t.dataset.view) { pick2.view = t.dataset.view; }
    if (t.dataset.lv) { pick2.level = Number(t.dataset.lv); pick2.view = 'zoom'; }
    if (t.dataset.wall) { pick2.wall = Number(t.dataset.wall); pick2.view = 'zoom'; }
    if (t.dataset.seat) { select(Number(t.dataset.seat)); pick2.view = 'zoom'; }
    renderPicker2();
  });
  function openPicker2(purpose = 'register') {
    if (!built) return;
    pick2.purpose = purpose; pick2.open = true; pick2.init = false; pick2.view = 'all';
    if (!inside && player.y > BASE_Y + 1) pick2.level = Math.max(0, Math.min(LEVELS - 1, Math.round((player.y - BASE_Y) / LEVEL_H)));
    renderPicker2();
    pk.classList.add('is-on');
  }
  function closePicker2() {
    if (!pick2.open) return;
    pick2.open = false; pk.classList.remove('is-on'); camInit = false;
  }
  function pickerCamera(dt) {
    const L = pick2.level, A = octA(L), c = OCT_C[pick2.wall];
    const dir = new T.Vector3(Math.sin(c), 0, Math.cos(c));
    const cy = floorY(L) + 0.32 + ((LEVEL_H - 0.55) / ROWS) * 2;
    let pos, look;
    const wide = window.innerWidth > 720;                                   // 넓은 화면: 오른쪽 패널을 피해 서가가 왼쪽에 보이게
    if (pick2.view === 'zoom') {
      const right = new T.Vector3(-dir.z, 0, dir.x).multiplyScalar(wide ? 1.7 : 0);
      look = dir.clone().multiplyScalar(A).setY(cy).add(right);
      pos = dir.clone().multiplyScalar(A - 7.2).setY(cy + 0.7).add(right);
    } else {
      look = new T.Vector3(wide ? 7 : 0, Math.max(6, floorY(L) + 1.5), 0);
      pos = new T.Vector3(wide ? 7 : 0, look.y + 5, 33);
    }
    if (isle) { const IM = isleMatrix(T, ISLES.find((i) => i.num === isle)); pos.applyMatrix4(IM); look.applyMatrix4(IM); } // 등대섬 서가는 그 섬 등대 앞에서 봄
    if (!pick2.init) { pick2.camPos.copy(camera.position); pick2.camLook.copy(look); pick2.init = true; }
    const kk = 1 - Math.exp(-Math.min(0.1, dt) * 5);
    pick2.camPos.lerp(pos, kk); pick2.camLook.lerp(look, kk);
    camera.position.copy(pick2.camPos); camera.lookAt(pick2.camLook);
    const fov = 2 * Math.atan(Math.tan(56 * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }

  function render(dt, now) {
    if (!built || (llState.on && llState.hold)) return; // 로딩 화면 뒤: 모델이 들어온 프레임에 셰이더를 멈춘 채 컴파일하던 것 → 예열(loaderFinish) 뒤에 그림
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const k = 1 - Math.exp(-dt * 4.5);
    const t = now * 0.001;
    if (skyBoards.length && !inside) {
      try { if (window.__pswBillboard?.tick(dt, now)) skyBoardTex.needsUpdate = true; } catch {}
      for (const b of skyBoards) b.g.position.y = b.baseY + Math.sin(t * 0.75 + b.ph) * 0.28;
    }
    // 내 캐릭터 이동: 1층과 같은 입력값(WASD·방향키·발바닥 조이스틱·Shift/W 두 번 달리기)과 같은 속도
    {
      const yaw = input.yaw;
      let f = input.f, s = input.s;
      const len = Math.hypot(f, s);
      if (len > 1) { f /= len; s /= len; }
      if (sitting && len > 0.3) standUp();
      if (len > 0.01 && !pick2.open && !sitting && !ride && !cap.ride) {
        const sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { tryMove(player.x + dx, player.z) || tryMove(player.x, player.z + dz); }
      }
      if (!cap.ride) { // 엘리베이터를 타는 동안은 capTick 이 높이를 정함
        const gy = surfaceAt(player.x, player.z, player.y);
        // 오를 때는 한 칸씩 살짝 밀어 올리듯 (계단 느낌), 내려갈 때는 기존처럼
        player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
      }
    }
    isleTick(); islePetTick(); capTick(dt);
    if (inside) {
      const r = ROOMS[inside];
      const dz = player.z - r.cz, dx = player.x - r.cx;
      if ((inside === 'desk' && dz > 7.7 && Math.abs(dx) < 1.2) || (inside === 'shop' && dz > 7.35 && Math.abs(dx) < 1.1)) exitBuilding();
    }
    if (visitor) {
      if (ride) { visitor.updatePose(player, input.yaw, dt, t, player.y, true); }
      else if (sitting) {
        const sp = sitting.pt, sc = visitor.dimensions.scale;
        visitor.setSitting?.(true);
        visitor.g.visible = true;
        visitor.g.rotation.y = sitting.yaw;
        // 엉덩이는 좌판 앞쪽 끝에, 허벅지 두께만큼 위로 → 다리가 좌판을 뚫지 않게 (좌판 앞끝까지 거리: 공원 벤치 0.28 · 정자 0.30 · 홀 0.20)
        const frontEdge = sp.k === 'hall' ? 0.2 : sp.k === 'gazebo' ? 0.3 : 0.28;
        const fwd = Math.max(0, frontEdge - 0.06 * sc);
        visitor.place(sp.p[0] + sp.f[0] * fwd, sp.p[1] + 0.14 * sc + visitor.dimensions.minY - 0.68 * sc, sp.p[2] + sp.f[2] * fwd);
        visitor.update(dt, 0, 0, t);
      } else visitor.updatePose(player, input.yaw, dt, t, player.y, cap.fp); // 칸 안 1인칭일 때는 내 캐릭터를 숨김
    }
    updateNpcs(dt, t);
    {
      // 1층 follow 카메라와 같은 공식(stable-follow.js) + 1층 실측 배치값
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725, side = 0.65;
      // 캐릭터 쪽에서 바깥으로 훑어서 처음 막히는 곳 바로 앞에 카메라를 둠 (벽 너머로 빠져나가 화면이 깨지던 문제)
      {
        const full = back; let ok = 0.6;
        for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + 0.6, true)) break; ok = d; }
        ok = Math.max(0.6, ok - 0.15); side *= ok / full; back = ok;
      }
      if (playerTag) playerTag.visible = back > 1.5;                       // 벽에 붙어 카메라가 가까우면 내 이름표가 화면을 가리지 않게
      const lift = Math.max(0, (2.2 - back) * 0.35);                               // 가까워질수록 조금 위에서 내려다봄
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side, player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side);
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      {
        // 위로 올려다볼 때는 하늘 끝(거의 머리 위)까지 보이게: pitch 0.96(최대) → 올려다보는 각 약 80°
        const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + 0.59 + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
        const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
        if (up > 0) {
          const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
          const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12;
          camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up);
        } else camera.lookAt(lx, ly, lz);
      }
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    if (GH && !inside && !ride) { const tp = GH.update(player.x, player.z, dt, t); void tp; } // 문을 지나면 들어가고 나옴 (jump 로 순간이동)
    GH?.camera(camera, dt);
    if (pick2.open) pickerCamera(dt);
    if (cap.fp && !pick2.open) capCamera(); // 엘리베이터 칸 안: 1인칭 (중국 테마 승강기처럼)
    if (SHX && !ride && !pick2.open && !GH?.inHall && !inside) SHX.camera(camera); // 망원경 · 그네에 앉았을 때만 카메라를 잠시 빌림
    if (ride && ferris && ridePath) {
      const u = (((performance.now() - ride.t0) / 1000 / RIDE_TIME) % 1 + 1) % 1; // 계속 돌며 탑승 유지
      const fi = u * ridePath.n, i0 = Math.floor(fi), i1 = Math.min(ridePath.n, i0 + 1), w = fi - i0;
      const lerp3 = (A) => [0, 1, 2].map((c) => A[i0][c] * (1 - w) + A[i1][c] * w);
      const off = lerp3(ridePath.off), dir = lerp3(ridePath.dir);
      const hang = ferris.hangAt(ride.k, ferrisAng, new T.Vector3());
      if (rideCabin) { rideCabin.position.copy(hang); rideCabin.visible = true; }
      holeU.uCab.value.set(hang.x, hang.y, hang.z, 1);
      // 마우스로 둘러보기: 탑승 중 드래그한 만큼 시선을 더 돌림
      const yawOff = input.yaw - ride.yaw0, pitchOff = T.MathUtils.clamp(input.pitch - ride.pitch0, -0.5, 0.6);
      const d = new T.Vector3(dir[0], dir[1], dir[2]).applyAxisAngle(new T.Vector3(0, 1, 0), yawOff);
      d.y += pitchOff; d.normalize();
      camera.position.set(hang.x + off[0], hang.y + off[1], hang.z + off[2]);
      camera.lookAt(camera.position.x + d.x * 40, camera.position.y + d.y * 40, camera.position.z + d.z * 40);
      if (Math.abs(camera.fov - 70) > 0.01) { camera.fov = 70; camera.updateProjectionMatrix(); }
      rideBar.querySelector('.rb-t').textContent = u < 0.42 ? '🎡 천천히 올라가는 중…' : u < 0.58 ? '🌅 꼭대기 · 노을 바다가 한눈에' : '🎡 내려가는 중…';
    }
    {
      holeU.uHoleOn.value = ride ? 1 : 0; // (2027-01-01) 등대 안 비쳐 보이기 없앰: 계단이 없어져 위를 가리는 것이 없음. 관람차 탑승 중에만 코앞 면을 비춤
      if (ride) { holeU.uHolePD.value = -10; holeU.uHoleY.value = 1e9; }
    }
    // 상단 위치 표시 (1층과 같은 형식: "2층 · 위치")
    {
      const r = towerR();
      const lvl = Math.max(0, Math.min(LEVELS - 1, Math.round((player.y - BASE_Y) / LEVEL_H)));
      if (GH?.inHall) { setWhere('2층 · ' + GH.where()); } else if (inside) { setWhere(ROOMS[inside].label); } else if (ride) { setWhere('2층 · 대관람차'); } else { // (2026-12-15 점검) 관람차 안에서 '2층 · 입구'로 뜨던 것
      const nearB = BUILDINGS.find((b) => Math.hypot(player.x - b.x, player.z - b.z) < 9);
      if (nearB) { setWhere(nearB.id === 'desk' ? '2층 · 안내데스크' : '2층 · 추억 공방'); } else setWhere(r < radiusAt(player.y) ? (player.y > BASE_Y + 1 ? `2층 · ${isle ? isleName(isle) + ' · ' : ''}서가 ${String(lvl + 1).padStart(2, '0')}` : isle ? `2층 · ${isleName(isle)} 등대` : '2층 · 등대 1층') : isleHere() ? '2층 · ' + isleName(isleHere().num) : r < 20 ? '2층 · 등대 광장' : '2층 · 입구');
      }
    }
    updateEnterPills();
    updateAskPill();
    updateActPill();
    lobbyStaff?.update(dt, 0, 0, t);
    deskStaff?.update(dt, 0, 0, t);
    shopStaff?.update(dt, 0, 0, t);
    if (inside === 'desk' && !staffWelcomed2 && Math.hypot(player.x - (-25), player.z - (-1.6)) < 0.9 && !document.querySelector('dialog[open]')) { staffWelcomed2 = true; guide(); }
    if (sunShadow) {
      // 2026-12-14 걸을 때 그림자 떨림 방지: 해 방향 기준 그림자 텍셀 단위로 맞춤 (기존: 월드 0.5m 단위라 0.5m마다 그림자 가장자리가 출렁임)
      const fx = pick2.open ? 0 : player.x, fy = pick2.open ? floorY(pick2.level) : player.y, fz = pick2.open ? 0 : player.z;
      const SZ = SUN_SHADOW_DIR, sxL = Math.hypot(SZ.z, SZ.x) || 1, ax = SZ.z / sxL, az = -SZ.x / sxL; // x축 = up × z
      const bx = SZ.y * az, by = SZ.z * ax - SZ.x * az, bz = -SZ.y * ax; // y축 = z × x
      const tex = (2 * SHADOW_HALF) / (sunShadow.shadow.mapSize.x || 2048);
      const pa = Math.round((fx * ax + fz * az) / tex) * tex, pb = Math.round((fx * bx + fy * by + fz * bz) / tex) * tex, pc = fx * SZ.x + fy * SZ.y + fz * SZ.z;
      const tx = ax * pa + bx * pb + SZ.x * pc, ty = by * pb + SZ.y * pc, tz = az * pa + bz * pb + SZ.z * pc;
      sunShadow.target.position.set(tx, ty, tz);
      sunShadow.position.set(tx + SUN_SHADOW_DIR.x * 140, ty + SUN_SHADOW_DIR.y * 140, tz + SUN_SHADOW_DIR.z * 140);
      sunShadow.target.updateMatrixWorld();
      if ((shadowFrame++ & 1) === 0) renderer.shadowMap.needsUpdate = true;
    }
    beamPivot.rotation.y = t * 0.45;
pawSky?.update(t, camera, active && modelReady && !GH?.inHall);
    if (!LX && !GH?.inHall && t - (lxT0 ??= t) > 4) { try { LX = createLighthouseExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z, 1), notify, langIdx: lhLang, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: lxDone }); } catch (e) { console.warn('[theme2] exp', e); LX = { lit: 0, update() {}, pickables: [], dispose() {} }; } }
    if (!SHX && LX && !GH?.inHall && t - lxT0 > 5) { try { const rcB = new T.Raycaster(), dnB = new T.Vector3(0, -1, 0); SHX = createShoreExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z, 1), beachAt: (x, z) => { rcB.set(new T.Vector3(x, 20, z), dnB); const h = modelRoot ? rcB.intersectObject(modelRoot, true)[0] : null; return h ? Math.max(-2.7, h.point.y) : -2.7; }, notify, langIdx: lhLang, player: () => player, cam: () => camera, seaY: -2.7, onDone: lxDone }); } catch (e) { console.warn('[theme2] shore', e); SHX = { pickables: [], update() {}, camera() { return false; } }; } }
    if (SHX && !GH?.inHall && !inside) SHX.update(t, dt);
    if (LX && !GH?.inHall && !inside) { LX.update(t, dt); beamPivot.children[0].material.opacity = 0.08 * (1 - LX.lit); } // 점등 중에는 기존 흰 회전 불빛을 줄여 금빛 불빛과 안 겹치게
    lanternMat.opacity = 0.88 + Math.sin(t * 2.1) * 0.06;
    sunHalo.material.opacity = 0.5 + Math.sin(t * 0.7) * 0.06;
    if (seaU) seaU.uSeaT.value = t;
    bedKitT2?.tick(t);
    if (ferris) {
      ferrisAng += dt * (ride ? (Math.PI * 2) / RIDE_TIME : 0.045);
      ferris.hide = ride ? ride.k : -1;
      ferris.update(ferrisAng);
    }
    for (const sm of sunParts) sm.material.opacity = 0.96 + 0.04 * Math.sin(t * 0.6);
    renderer.render(scene, camera);
  }

  return {
    get active() { return active || palaceOn || usaOn || chinaOn || japanOn || sgOn || inOn; },
    get theme() { return inOn ? 8 : sgOn ? 7 : japanOn ? 6 : chinaOn ? 5 : usaOn ? 4 : palaceOn ? 3 : active ? 2 : 1; },
    setActive,
    render: (dt, now) => (inOn ? ind.render(dt, now) : sgOn ? sg.render(dt, now) : japanOn ? japan.render(dt, now) : chinaOn ? china.render(dt, now) : usaOn ? usa.render(dt, now) : palaceOn ? palace.render(dt, now) : render(dt, now)),
    drive: (f, s, speed, yaw, pitch) => (inOn ? ind.drive(f, s, speed, yaw, pitch) : sgOn ? sg.drive(f, s, speed, yaw, pitch) : japanOn ? japan.drive(f, s, speed, yaw, pitch) : chinaOn ? china.drive(f, s, speed, yaw, pitch) : usaOn ? usa.drive(f, s, speed, yaw, pitch) : palaceOn ? palace.drive(f, s, speed, yaw, pitch) : drive(f, s, speed, yaw, pitch)),
    pickAt: (x, y) => (inOn ? ind.pickAt(x, y) : sgOn ? sg.pickAt(x, y) : japanOn ? japan.pickAt(x, y) : chinaOn ? china.pickAt(x, y) : usaOn ? usa.pickAt(x, y) : palaceOn ? palace.pickAt(x, y) : pick(x, y)),
    ridePalace,
    rideUsa,
    rideChina,
    rideJapan,
    rideSg,
    rideIn,
    TOTAL,
  };
}
