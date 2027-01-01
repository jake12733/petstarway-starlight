// 테마 3 · 궁궐 마당 (한옥 추모 궁궐) — 맵 구조 1차 (2026-12-08)
// 시안: 09 궁궐 마당. 남쪽 대문 → 박석 마당(가운데 소나무 화단) → 북쪽 2단 월대 위 중층 정전.
// 마당 양옆 행각 회랑 벽에 추모 자리(칸)가 줄지어 있음. 지금은 코드로 만든 블록아웃 모형(3D 파일 없음).
// 좌표: 남(+z)=대문, 북(-z)=정전, 단위 m. 캐릭터 이동·카메라는 테마2(등대)와 같은 방식.
import { deskCut } from './desk-cut.js?v=20261225dk1';
import { makeVisitor, measuredCharacter } from './actors.js?v=20270102qa1';
import { HALL_RE } from './memorial-halls.js?v=20261222mf1'; import { createMemorialField } from './memorial-field.js?v=20261222nomf'; // (2026-12-22) 기억의 정원 · 별빛 등불: 포탈문 없이 테마 곳곳 등불 묶음(구역 7곳 · 자리 번호 그대로)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { createThemeMinimap } from './theme-minimap.js?v=20261225pf1'; // (2026-12-22) 오른쪽 아래 미니맵: 추모관 7곳 · 명소
import { createPalaceExperiences, PALACE_EXP_MAP, palaceExpBoxes } from './palace-exp.js?v=20261226xc1'; // (2026-12-22) 추모관 사이사이 체험: 연꽃등 띄우기 · 까치밥 · 33번 종
// (2026-12-26) 마당 체험 아홉 가지: 투호 · 윷 · 앙부일구 · 가야금 · 잉어 밥 · 단오 그네 · 먹 이름 · 팽이 · 두루미
import { createCourtExperiences, COURT_EXP_MAP, courtExpBoxes } from './court-exp.js?v=20261226cx1';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { Water } from '../vendor/jsm/objects/Water.js';
import { placeProps } from './real-props.js?v=20261227bf1'; // (2026-12-22) 실사 소품(벤치 · 가로등 등, Poly Haven CC0)
import { CELL, VAULT, SHRINE, T3X_RE, RUNS, seats as t3xSeats, seatLabel as t3xLabel, lineName as t3xLine, groupName as t3xGroup } from './t3x-plan.js?v=20261231h1'; // (2026-12-23 1만 칸 J안) 지하 별빛궁 · 별빛 신실 칸 배치표

// Tripo AI로 만든 3D 모델 (assets/theme3/models/<이름>-v1.glb). fit = 자리에 맞출 크기(m), rot = 모델 앞면 보정(라디안)
export const PALACE_MODELS = {
  ver: 'v1',
  hall: { v: 'v4', fit: { x: 27.88 }, rot: 0 },   // 3층 정전 + 안쪽이 트인 봉안당 (Blender, 2026-12-08) — 실제 크기 그대로(배율 1)   // Blender 절차 생성 (2026-12-08)
  gate: { v: 'v3', fit: { x: 13 }, rot: 0 },
  annex: { v: 'v3', fit: { x: 10.5 }, rot: 0 },
  corridor: { v: 'v3', fit: { x: 12.7, z: 5.6 }, free: true, rot: 0 },
  lantern: { fit: { y: 1.9 }, rot: 0, glow: 0.12 },
  pine: { v: 'v4', fit: { y: 8 }, rot: 0 },   // Poly Haven 스캔 소나무 → Blender 경량화
  pineFar: { file: 'pine-far', v: 'v4', fit: { y: 7 }, rot: 0, shadow: false },
  // (2026-12-15 성능 H3) 소나무 거리별 LOD: 가까운 소나무만 스캔 모델(그루당 3.2만 삼각형), 먼 소나무는 같은 자리·같은 키(8m)의 pine-far(그루당 2.6천)로 바꿔 그림
  pineLow: { file: 'pine-far', v: 'v4', fit: { y: 8 }, rot: 0 },
  cherry: { v: 'v4', fit: { y: 5.6 }, rot: 0 },   // 스캔 줄기 + 벚꽃 송이 카드
  island: { fit: { x: 10.4, z: 6.4 }, free: true, rot: 0 },
  bed: { fit: { x: 6.2, z: 2.8 }, free: true, rot: 0 },
  planter: { fit: { x: 1.5 }, rot: 0 },
  // ── 한옥마을 (2026-12-08) ──
  hanok1: { v: 'v3', fit: { x: 13 }, rot: 0 },
  hanok2: { v: 'v3', fit: { x: 14.5 }, rot: 0 },
  choga: { v: 'v3', fit: { x: 9 }, rot: 0 },
  pavilion: { v: 'v3', fit: { x: 7.4 }, rot: 0 },
  bridge: { v: 'v2', fit: { x: 4.6, y: 2.4, z: 12.5 }, free: true, rot: 0 },
  jangdok: { fit: { x: 4.6, y: 1.6, z: 3.2 }, free: true, rot: 0, tint: [[0.3, '#8f8a80'], [1, '#4a2f22']] },
  wall: { fit: { x: 1.1, y: 1.9, z: 6.2 }, free: true, rot: 0, tint: [[0.8, '#9b9182'], [1, '#4a4c52']] },
  villgate: { v: 'v3', fit: { x: 10.5 }, rot: 0 },
  jangseung: { fit: { y: 3.2 }, rot: 0 },
  zelkova: { v: 'v4', fit: { y: 12 }, rot: 0 },   // 스캔 노거수
  willow: { v: 'v3', fit: { y: 8.5 }, rot: 0 },
  bamboo: { v: 'v3', fit: { y: 9 }, rot: 0 },
  well: { fit: { x: 5 }, rot: 0 },
  lotus: { fit: { x: 3 }, rot: 0, shadow: false, tint: [[0.3, '#4f8a3c'], [1, '#e7a3b8']] },
  rocks: { fit: { x: 3.4 }, rot: 0, tint: [[0.25, '#7d7a70'], [1, '#9a978d']] },
  persimmon: { v: 'v4', fit: { y: 5.5 }, rot: 0 },
  // ── 궁궐 좌우 마당 건물 (Blender 절차 생성 v3, 석탑은 Tripo 유지) ──
  manor: { v: 'v3', fit: { x: 21 }, rot: 0 },
  nugak: { v: 'v3', fit: { x: 12 }, rot: 0 },
  pagoda: { fit: { y: 10 }, rot: 0, tint: [[1, '#a7a399']] },
  shrine: { v: 'v3', fit: { x: 13 }, rot: 0 },
  storehouse: { v: 'v3', fit: { x: 8 }, rot: 0 },
  bellPav: { v: 'v3', fit: { x: 11 }, rot: 0 },
  // ── 둘레 산 (Tripo로 깎은 산 4종, 자리는 Blender가 정함) ──
  mtnGranite: { v: 'v2', fit: { x: 120 }, rot: 0, shadow: false, sink: 10 },
  mtnRidge: { v: 'v2', fit: { x: 150 }, rot: Math.PI / 2, shadow: false, sink: 22 },
  mtnCliff: { v: 'v2', fit: { x: 85 }, rot: 0, shadow: false, sink: 14 },
  mtnHill: { fit: { x: 110 }, rot: 0, shadow: false, sink: 9, tint: [[1, '#46773a']] },
};

// ---------- 배치표 (나중에 3D 모델을 만들 때도 이 숫자를 기준으로) ----------
export const PALACE = {
  wall: { x: 30, zS: 38, zN: -50, h: 2.6 },               // 바깥 담장
  gate: { z: 38, w: 10, d: 4, open: 4.4 },                 // 대문 (가운데 4.4m 열림)
  court: { x: 21, zS: 34, zN: -20 },                       // 박석 마당
  corridor: { xIn: 21, xWall: 24, xOut: 27, zS: 32, zN: -18, floorY: 0.45, bays: 12 }, // 행각 회랑
  niche: { cols: 5, rows: 4, w: 0.7, h: 0.56, y0: 0.95 }, // 칸 하나 크기, 한 칸(기둥 사이)마다 5×4
  island: { x: 0, z: 6, w: 10, d: 6, h: 0.5 },             // 가운데 소나무 화단
  terrace1: { x: 17, zS: -23, zN: -46.7, y: 1.2 },           // 하월대 (2026-12-31 별빛전 1.2배: 북쪽 -44.8 → -46.7, 뒤 화계 -47.0 앞까지)
  terrace2: { x: 15, zS: -29, zN: -46.3, y: 2.4 },         // 상월대 (2026-12-31 별빛전 1.2배: 폭 13.5 → 15, 북쪽 -44 → -46.3)
  stairs: { w: 3, s1: [-20, -23], s2: [-26, -29] },        // 가운데 계단 (각 6단)
  hall: { k: 1.2, w: 22, d: 11, zC: -38, h1: 6.0, hp: 0.45, plinth: 1.1, xs: [-11, -7, -2.6, 2.6, 7, 11], ys: [-5.5, -2.7, 2.7, 5.5], zc1: 6.45, zc2: 12.42, floors: [0.456, 4.85, 9.45] }, // 정전 (3층, 안은 봉안당). ys = 모델 안 앞(-)·뒤(+) 기둥 줄 → 화면 z = zC - y                 // 정전
  annex: [{ x: -22, z: -34, w: 8, d: 7 }, { x: 22, z: -34, w: 8, d: 7 }], // 부속 전각
  spawn: { x: 0, z: 31, yaw: 0 },                          // 대문 안쪽 (대문은 닫힘, 2026-12-08)
  // ── 원형 한옥마을 (테마2 섬처럼 둥근 맵, 바다 대신 산): 가운데 궁궐(납골당 행각), 둘레길, 바깥 마을 띠, 그 밖은 Blender 산 ──
  ring: { walkR: 106, footR: 110, road0: 67, road1: 73 },  // 걸을 수 있는 반지름 · 산자락 · 둘레길
  world: { x0: -36, x1: 36, z0: -56, z1: 44 },              // 미리보기 지도 범위 (담장 안)
  plaza: { x: 16, z0: 39, z1: 58 },
  street: { w: 4, z0: 58, z1: 104 },
  pond: { x: 0, z: 6, r: 10.5 },                             // 마당 가운데 연꽃 연못 (2026-12-08: 담장 안으로 옮김)
  isle: { x: 0, z: 6, r: 5, y: 0.3 },                       // 정자 섬 (2026-12-08: 정자와 함께 키움)
  pavilion: { s: 0.95, ry: Math.PI / 6, floor: 1.0, gap: 1.05 }, // 가운데 정자: 크기 · 평평한 면이 남·북(다리 쪽) · 바닥 높이 · 난간 터는 반폭
  bridge: { x: 0, z0: 17.6, z1: 10.7, w: 0.9, top: 0.9 },    // 남쪽 기슭(대문 쪽) z0 → 섬 z1 (z 방향 돌다리, 반폭 w)
  boards: [{ id: 'left', x: -10, z: 28, ry: 1.107 }, { id: 'right', x: 10, z: 28, ry: -1.107 }], // 대문 안 양옆 게시판 (앞면이 대문 쪽 길을 봄)
  entrance: { z: 103 },                                     // 남쪽 고개 마을 입구
  map: 'map-v3.glb',                                        // Blender 지형 v3: 낮은 숲 산자락 + 큰 산 자리표 (큰 산 모양은 Tripo 모델) (tmp/scripts/t3_map.py base)
};

// (2026-12-31 별빛전 넓힘) 별빛전은 모델 · 실내를 가로 · 세로(x · z)만 k배 (높이 y 그대로). 모델 안 좌표(x, ly) → 화면 좌표
const hallL = (x, ly) => [x * PALACE.hall.k, PALACE.hall.zC - ly * PALACE.hall.k];
const hallXZ = (x, ly) => { const [hx, hz] = hallL(x, ly); return { x: hx, z: hz }; };
// 별빛 기능 '🌀 텔레포트' 목적지 (원래 설계 좌표 · look = 바라볼 곳). goSpot()이 축소 지도(cmap)로 옮겨서 이동 (2026-12-08)
export const PALACE_SPOTS = [
  { id: 'gate', label: '🏯 대문 안 (처음 자리)', x: 0, z: 31, look: [0, 0] },
  { id: 'pond', label: '🪷 연꽃 연못 정자', x: 0, z: 21, look: [0, 6] },
  { id: 'board-left', label: '📌 보호자 게시판', x: -6.9, z: 29.6, look: [-10, 28] },
  { id: 'board-right', label: '📅 이달의 기일 게시판', x: 6.9, z: 29.6, look: [10, 28] },
  { id: 'desk', label: '💁 안내데스크', x: -22, z: -25.5, look: [-22, -34] },
  { id: 'shop', label: '🧸 추억 공방', x: 22, z: -25.5, look: [22, -34] },
  { id: 'west', label: '🖼️ 서쪽 행각 · 한국 명화', x: -17, z: 5, look: [-25, 5] },
  { id: 'east', label: '🖼️ 동쪽 행각 · 한국 명화', x: 17, z: 5, look: [25, 5] },
  { id: 'hall', label: '🏛️ 정전 앞', x: 0, z: -15, look: [0, -35] },
  // (2026-12-31) 별빛전 안 자리는 모델 안 좌표(x, ly)로 적고 배율 k · 가운데 zC 로 옮김
  { id: 'ossuary', label: '🕯️ 별빛전 1층 · 추모홀', ...hallXZ(0, -3.3), look: hallL(0, 5.5) },
  { id: 'ossuary2', label: '🗄️ 별빛전 2층 · 봉안실', ...hallXZ(-3, 2), look: hallL(-3, 8.5), floor: 2 }, // (2027-01-02 점검) ly 0 은 뒤 난간에 딱 붙어 카메라가 머리 위로 밀려 내 캐릭터가 안 보였음 → 2m 앞
  { id: 'ossuary3', label: '✨ 별빛전 3층 · 별빛 가족실', ...hallXZ(0, -1.6), look: hallL(8, 0), floor: 3 },
  // (2026-12-23 QA) 1만 칸 J안 두 구역. room = 입구 앞에 선 뒤 그 칸 방으로 바로 들어감
  { id: 'vault', label: '🌌 지하 별빛궁', x: -11.5, z: -23.6, look: [-11.5, -27], room: 'vault' },
  { id: 'shrine', label: '🏯 별빛 신실', x: -11, z: -47.6, look: [-11, -50], room: 'shrine' },
];

const smooth01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// ── 테마3 = 궁궐 담장 안만 쓰는 공간 (2026-12-08 태현님 요청) ──
//    담장 밖 마을·길·연못·별당은 없애고, Blender 지형(산·숲)을 담장 바로 뒤까지 당겨서 사방이 산으로 둘러싸이게 함.
//    궁궐 가운데(0, -6)에서 바깥으로 나가는 방향마다: 담장+3m까지는 그대로, 원래 평지(~112m)는 담장+10m 안으로 접고, 산은 그만큼 평행이동.
// 실사 산 v2 쉐이더 조각 (나무 수관 · 화강암 결)
const RIDGE_FRAG = `
varying vec3 vReal; uniform float uCell, uBump, uGap;
vec2 h22(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); float a=h22(i).x,b=h22(i+vec2(1,0)).x,c=h22(i+vec2(0,1)).x,d=h22(i+vec2(1,1)).x; return mix(mix(a,b,u.x),mix(c,d,u.x),u.y); }
vec2 crown(vec2 p){ vec2 i=floor(p), f=fract(p); float best=0., id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y); vec2 r=h22(i+o); float rad=0.45+0.5*fract(r.x*7.31); vec2 d=o+r-f; float q=dot(d,d)/(rad*rad); float hh=sqrt(max(0.,1.-q))*(0.75+0.25*r.y); if(hh>best){best=hh; id=fract(r.x*13.7+r.y*3.1);} } return vec2(best,id); }
float rockN(vec2 p){ float s=0., a=0.5; for(int k=0;k<4;k++){ s+=a*(1.-abs(vn(p)*2.-1.)); p*=2.07; a*=0.5; } return s; }
vec3 pnA(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd){ vec3 vSigmaX=normalize(dFdx(surf_pos)), vSigmaY=normalize(dFdy(surf_pos)), vN=surf_norm; vec3 R1=cross(vSigmaY,vN), R2=cross(vN,vSigmaX); float fDet=dot(vSigmaX,R1)*fd; vec3 vGrad=sign(fDet)*(dHdxy.x*R1+dHdxy.y*R2); return normalize(abs(fDet)*surf_norm-vGrad); }
float gH;`;
const RIDGE_MAP = `
{ vec3 c = diffuseColor.rgb; float L0 = dot(c, vec3(0.3,0.59,0.11));
  c = mix(vec3(L0), c, 0.95);              // 민트빛 줄이고 올리브 쪽으로
  float forest = smoothstep(0.0, 0.025, c.g - max(c.r, c.b)) * (1.0 - smoothstep(0.32, 0.48, L0));
  vec2 p = vReal.xy / uCell; float fw = length(fwidth(p)); float fade = 1.0 - smoothstep(0.3, 0.85, fw);
  vec2 A = crown(p), B = crown(p * 1.73 + 17.0); vec2 C = A.x > B.x * 0.92 ? A : B;
  float h = C.x, tid = C.y;
  vec3 tint = mix(vec3(0.82, 0.92, 0.80), vec3(1.12, 1.06, 0.82), smoothstep(0.55, 1.0, tid)); tint = mix(tint, vec3(0.70, 0.78, 0.72), step(tid, 0.18));
  float shade = mix(uGap, 1.08, smoothstep(0.0, 0.85, h));
  vec3 fcol = c * mix(vec3(0.86), tint * shade, fade);
  float rn = rockN(vReal.xy / 18.0); float rf = 1.0 - smoothstep(0.5, 1.2, length(fwidth(vReal.xy / 18.0)));
  vec3 rcol = c * mix(1.0, 0.72 + 0.5 * rn, rf);
  diffuseColor.rgb = mix(rcol, fcol, forest);
  gH = h * forest * fade + rn * (1. - forest) * rf * 0.5; }`;
const CMP = { cz: -6, hx: 30, hz: 44, m0: 3, m1: 10, flat: 112 };
function cmap(x, z) {
  const dz = z - CMP.cz, r = Math.hypot(x, dz); if (r < 1e-6) return { x, z, s: 1, band: false };
  const sx = Math.abs(x) / r, sz = Math.abs(dz) / r;
  const R = Math.min(sx > 1e-6 ? CMP.hx / sx : 1e9, sz > 1e-6 ? CMP.hz / sz : 1e9); // 이 방향의 담장까지 거리
  const A = R + CMP.m0; if (r <= A) return { x, z, s: 1, band: false };
  const Bn = R + CMP.m1, Bo = Math.max(CMP.flat, Bn + 1);
  const r2 = r <= Bo ? A + (r - A) * (Bn - A) / (Bo - A) : r - (Bo - Bn), k = r2 / r;
  return { x: x * k, z: CMP.cz + dz * k, s: 1, band: r <= Bo }; // band: 접힌 옛 평지(마을 자리)
}

export function createPalaceCourtyard({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '궁궐 마당', nickname = null, samplePhotos = false, useModels = true, getBoardFaces = () => null, onBoard = () => {}, onFacility = () => {}, onSeat = () => false }) {
  const P = PALACE;
  let built = false, active = false, scene, camera, visitor = null, sun = null, prevShadow = null, saved = null;
  const player = { x: P.spawn.x, y: 0, z: P.spawn.z };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const boxes = [];      // 막힌 곳 {x0,x1,z0,z1,top}  top: 이 높이보다 위면 올라설 수 있음(없으면 벽)
  const nicheMeshes = []; const NICHES = [];
  // 불러오기 진행 추적 (2026-12-09: 모든 건물·그림이 다 올라온 뒤에 로딩창을 닫으려고)
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0, modelsStarted = false, bakePending = false, holdRender = false;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; }
  let hallWalk = null, hallLightTick = null, guideSign = null, hallCeil = null; // 정전 안 층(1·2·3층) 바닥 · 계단, 층 따라 움직이는 조명
  const glowMats = [];
  const mountainMeshes = [];
  // 코드 모형(블록아웃)을 종류별 그룹에 담아 두고, Tripo 3D 모델이 도착하면 그 그룹만 숨김
  let target = null;
  const P_ = () => target || scene;
  const procG = {}, placements = {};
  const cat = (k) => procG[k] || (procG[k] = (() => { const g = new T.Group(); g.name = 'proc-' + k; scene.add(g); return g; })());
  const inCat = (k, fn) => { const prev = target; target = cat(k); try { return fn(); } finally { target = prev; } };
  const place = (k, p) => { if (p.raw) { (placements[k] || (placements[k] = [])).push(p); return; } const m = cmap(p.x, p.z); if (m.band) return; /* 옛 평지(마을 자리)에 있던 나무·소품은 없앰 — 담장 밖 숲띠(forestRing)로 대신 */ (placements[k] || (placements[k] = [])).push(m.s === 1 && m.x === p.x && m.z === p.z ? p : { ...p, x: m.x, z: m.z, s: (p.s ?? 1) * m.s }); }; // 배치 좌표는 축소 지도(cmap)로
  let selMarker = null, selected = -1, playerTag = null;
  let inside = null; // 지금 들어가 있는 실내 (desk · shop)
  // ---- 추억 공방 전시 (2026-12-10 태현님 요청: 예시 장난감은 없애고 사람들이 실제로 만든 것만) ----
  // 테마2 · 테마4와 같은 방식: 로그인한 사람의 장난감(/api/shop/mine)을 공방에 들어오면 불러와 유리 진열장 → 사방탁자 선반 순서로 놓음 (최대 40칸)
  let shopG = null, showRoot = null, showKey = null, showBusy = false, showLast = 0, showNear = false, showHinted = false; const showSlots = [];
  const SHOW_HINT = ['🧸 공방에서 장난감을 만들면 이 유리 진열장과 선반에 전시돼요.', '🧸 Toys you make in the workshop are displayed in these glass cases and shelves.', '🧸 工房で作ったおもちゃはこのガラスケースと棚に展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜和架子上。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃和架子上。', '🧸 Los juguetes que hagas en el taller se exhiben en estas vitrinas y estantes.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines et étagères.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Vitrinen und Regalen ausgestellt.', '🧸 Đồ chơi làm ở xưởng sẽ được trưng bày trong các tủ kính và kệ này.'];
  const showLang = () => { try { const i = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'].indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
  function showClear() { if (showRoot) { showRoot.parent?.remove(showRoot); showRoot = null; } }
  function placeShowToy(model, s) {
    model.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(model), size = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
    const big = Math.max(size.x, size.y, size.z);
    if (!(big > 0) || !Number.isFinite(big)) return null;
    model.position.sub(new T.Vector3(c.x, b.min.y, c.z));
    const inner = new T.Group(); inner.add(model); inner.scale.setScalar(s.max / big);
    const g = new T.Group(); g.add(inner); g.position.set(s.x, s.y + 0.002, s.z); g.rotation.y = s.ry;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    return g;
  }
  async function refreshShowcase(force) {
    if (showBusy || !shopG || !showSlots.length) return null;
    const now = performance.now();
    if (!force && now - showLast < 15000) return null;
    showLast = now; showBusy = true;
    try {
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme3] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key; showClear();
      const root = showRoot = new T.Group(); root.name = 't3-showcase-toys'; shopG.add(root);
      const api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme3] toy load failed', list[i]?.id, e?.message || e); }
      }
      renderer.shadowMap.needsUpdate = true;
      return list.length;
    } catch (e) { console.warn('[theme3] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  const onAcctReady = () => { showKey = null; showLast = 0; }, onAcctClear = () => { showKey = null; showClear(); };
  window.addEventListener('petstarway-account-ready', onAcctReady);
  window.addEventListener('petstarway-account-clear', onAcctClear);
  function showTick() {
    if (inside === 'shop') {
      if (!showNear) { showNear = true; refreshShowcase(true).then((n) => { if (n === 0 && !showHinted) { showHinted = true; notify(SHOW_HINT[showLang()] || SHOW_HINT[0]); } }); }
      else refreshShowcase(false);
    } else showNear = false;
  }
  // 안내데스크 지도 보기 (2026-12-10): 별빛전 층을 위에서 잘라 보기 · 자리 앞 보기
  let ov = null, ovT = 1, ovPick = null, ovInset = null, ovLbl = null, ovLv = null, hallCut = null, ovCutSave = null, ovRoom = null;
  const ovFrom = { p: new T.Vector3(), l: new T.Vector3() }, ovLook = new T.Vector3(), ovDir = new T.Vector3();
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();

  // ---------- 높이 · 충돌 ----------
  const stepY = (z, zLow, zHigh, y0, y1) => {               // 6단 계단: zLow(아래) → zHigh(위)
    const u = (zLow - z) / (zLow - zHigh); if (u <= 0) return y0; if (u >= 1) return y1;
    return y0 + (y1 - y0) * Math.min(1, Math.ceil(u * 6) / 6);
  };
  function hallLevel(wx, z, y) { // 정전 안: 내 발 높이(y)에서 0.5m 안쪽으로 올라설 수 있는 가장 높은 바닥 (층 · 계단)
    if (!hallWalk) return null; const H = P.hall, x = wx / H.k, ly = (H.zC - z) / H.k; /* 화면 좌표 → 모델 안 좌표 (k배 되돌림) */ if (Math.abs(x) > H.xs[5] - 0.05 || Math.abs(ly) > H.ys[3] - 0.05) return null;
    const c = []; for (const f of hallWalk.floors) if (f.rects.some((r) => x >= r[0] && x <= r[1] && ly >= r[2] && ly <= r[3])) c.push(f.y);
    for (const s of hallWalk.stairs) if (ly >= s.ly0 && ly <= s.ly1 && x >= s.x0 && x <= s.x0 + s.n * s.run) c.push(s.yb + (Math.min(s.n - 1, Math.floor((x - s.x0) / s.run)) + 1) * s.rise);
    let best = -Infinity; for (const v of c) if (v <= y + 0.5 && v > best) best = v; return best > -Infinity ? best : Math.min(...c);
  }
  let MH = null, MINI = null, PX = null, pxT0 = null, CX = null; // 별빛 추모관 7곳 (memorial-halls.js) · 미니맵 · 체험 묶음 (palace-exp.js)
  function surfaceAt(x, z, y = player.y) { if (MH?.inHall) return MH.floorY; if (inside) return RY(ROOMS[inside]); const hl = hallLevel(x, z, y); if (hl !== null) return hl; const w = walkAt(x, z); const s = baseSurface(x, z); return Number.isNaN(w) ? s : Math.max(s, w); }
  function baseSurface(x, z) {
    const B = P.bridge, I = P.isle; // 연못 돌다리(남쪽 기슭 z0 → 섬 z1) — 충돌 굽기 전 임시값
    if (!baked && Math.abs(x - B.x) <= B.w + 0.2 && z <= B.z0 + 1.2 && z >= B.z1 - 0.2) { const u = Math.min(1, Math.max(0, (B.z0 + 1.2 - z) / (B.z0 + 1.2 - B.z1 + 0.2))); return Math.max(u > 0.5 ? I.y : 0, B.top * Math.min(1, u / 0.18, (1 - u) / 0.18)); }
    if (Math.hypot(x - I.x, z - I.z) <= I.r) return I.y;
    const ax = Math.abs(x), S = P.stairs;
    { const Hh = P.hall, ex = (Hh.xs[5] + Hh.plinth) * Hh.k, ez = (Hh.ys[3] + Hh.plinth) * Hh.k, sd = 0.9 * Hh.k; // 정전 기단(안쪽 마루 포함) · 앞 가운데 3단 계단 (k배)
      if (ax <= ex && z <= Hh.zC + ez && z >= Hh.zC - ez) return P.terrace2.y + Hh.hp + 0.006;
      if (ax <= 2.6 * Hh.k && z > Hh.zC + ez && z <= Hh.zC + ez + sd) return P.terrace2.y + Hh.hp * Math.min(1, Math.ceil((Hh.zC + ez + sd - z) / (sd / 3)) / 3); }
    if (ax <= P.terrace2.x && z <= P.terrace2.zS && z >= P.terrace2.zN) return P.terrace2.y;
    if (ax < S.w && z <= S.s2[0] && z > S.s2[1]) return stepY(z, S.s2[0], S.s2[1], P.terrace1.y, P.terrace2.y);
    if (ax <= P.terrace1.x && z <= P.terrace1.zS && z >= P.terrace1.zN) return P.terrace1.y;
    if (ax < S.w && z <= S.s1[0] && z > S.s1[1]) return stepY(z, S.s1[0], S.s1[1], 0, P.terrace1.y);
    const C = P.corridor;
    if (ax >= C.xIn - 0.35 && ax <= C.xWall && z <= C.zS && z >= C.zN) return C.floorY;
    return 0;
  }
  const addBox = (x0, x1, z0, z1, top = Infinity, bot = -Infinity) => { const m = cmap((x0 + x1) / 2, (z0 + z1) / 2), hx = Math.abs(x1 - x0) / 2 * m.s, hz = Math.abs(z1 - z0) / 2 * m.s; boxes.push({ x0: m.x - hx, x1: m.x + hx, z0: m.z - hz, z1: m.z + hz, top, bot }); }; // 충돌 상자도 축소 지도로
  const R = 0.28; // 캐릭터 몸 반지름
  // ---------- 모델 충돌 굽기 (테마2처럼 물건마다 부딪히면 못 지나감, 2026-12-08) ----------
  //   담장 안 0.25m 칸마다: walk = 다리·정자 바닥 높이(위에서 아래로 쏴서 구함), solid = 몸 높이(발밑+0.4~1.9m)에 서 있는 모델 면이 있는 칸
  const GC = 0.25, GX0 = -P.wall.x, GZ0 = P.wall.zN, GNX = Math.ceil(2 * P.wall.x / GC), GNZ = Math.ceil((P.wall.zS - P.wall.zN) / GC);
  const walkH = new Float32Array(GNX * GNZ).fill(NaN), solid = new Uint8Array(GNX * GNZ);
  let baked = false, bakeTimer = 0; const walkExtra = [], solidExtra = []; // 코드로 만든 디딤판 · 코드로 만든 물건(게시판 등)도 충돌 굽기에 넣음
  const gIdx = (x, z) => { const i = Math.floor((x - GX0) / GC), j = Math.floor((z - GZ0) / GC); return i < 0 || j < 0 || i >= GNX || j >= GNZ ? -1 : j * GNX + i; };
  const WALK_KEYS = ['bridge', 'pavilion', 'gate', 'annex'], SOLID_KEYS = ['bridge', 'pavilion', 'rocks', 'lantern', 'planter', 'bed', 'willow', 'cherry', 'pine'];
  const TREE_KEYS = new Set(['willow', 'cherry', 'pine']); // 나무는 줄기만 (늘어진 가지·잎은 지나감)
  function scheduleBake() { clearTimeout(bakeTimer); bakePending = true; bakeTimer = setTimeout(() => { try { bakeCollision(); } catch (e) { console.warn('[theme3] collision bake', e); } bakePending = false; }, 350); }
  function bakeCollision() {
    const Wl = P.wall, inCourt = (b) => b.max.x > -Wl.x && b.min.x < Wl.x && b.max.z > Wl.zN && b.min.z < Wl.zS;
    const ims = (keys) => { const o = []; scene.traverse((m) => { if (m.isInstancedMesh && keys.includes(m.name.slice(6))) o.push(m); }); return o; };
    walkH.fill(NaN); solid.fill(0);
    // (1) 걸을 수 있는 면: 다리 상판 · 정자 바닥 · 대문/건물 기단과 계단
    //   (2026-12-09) 칸마다 광선을 쏘던 방식은 대문·건물까지 넣자 8초 넘게 멈춰서, 위를 보는 삼각형을 바닥 칸에 직접 찍는 방식으로 바꿈 (같은 결과, 수십 배 빠름)
    {
      const wjobs = [], mI = new T.Matrix4();
      for (const m of ims(WALK_KEYS)) { const LM4 = m.userData.lodMats, n = LM4 ? LM4.length : m.count; for (let ii = 0; ii < n; ii++) { if (LM4) mI.copy(LM4[ii]); else m.getMatrixAt(ii, mI); wjobs.push([m.geometry, new T.Matrix4().multiplyMatrices(m.matrixWorld, mI), /gate|annex/.test(m.name) ? 0.7 : 1.5]); } } // (2026-12-15) 화면 밖으로 걸러진 채도 포함 (lodMats = 모든 채)
      for (const root of walkExtra) { root.updateMatrixWorld(true); root.traverse((o) => { if (o.isMesh && o.geometry?.getAttribute('position')) wjobs.push([o.geometry, o.matrixWorld.clone(), 1.5]); }); }
      const A = new T.Vector3(), B2 = new T.Vector3(), C2 = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), nn = new T.Vector3();
      const put = (cx, cz, y, lim) => { const k = gIdx(cx, cz); if (k < 0) return; const base = baseSurface(cx, cz); if (y <= base + 0.02 || y > base + lim) return; if (Number.isNaN(walkH[k]) || y > walkH[k]) walkH[k] = y; };
      for (const [g, MW, lim] of wjobs) {
        const pos = g.getAttribute('position'), idx = g.index, triN = idx ? idx.count / 3 : pos.count / 3;
        const wb = (g.boundingBox || (g.computeBoundingBox(), g.boundingBox)).clone().applyMatrix4(MW); if (!inCourt(wb)) continue;
        for (let t = 0; t < triN; t++) {
          const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          A.fromBufferAttribute(pos, i0).applyMatrix4(MW); B2.fromBufferAttribute(pos, i1).applyMatrix4(MW); C2.fromBufferAttribute(pos, i2).applyMatrix4(MW);
          u.subVectors(B2, A); v.subVectors(C2, A); nn.crossVectors(u, v); const L = nn.length(); if (L < 1e-9 || Math.abs(nn.y / L) < 0.6) continue; // 누운 면만
          const det = u.x * v.z - u.z * v.x; if (Math.abs(det) < 1e-9) continue;
          put((A.x + B2.x + C2.x) / 3, (A.z + B2.z + C2.z) / 3, (A.y + B2.y + C2.y) / 3, lim); // 칸보다 작은 삼각형도 한 점은 찍음
          const x0 = Math.min(A.x, B2.x, C2.x), x1 = Math.max(A.x, B2.x, C2.x), z0 = Math.min(A.z, B2.z, C2.z), z1 = Math.max(A.z, B2.z, C2.z);
          const i0g = Math.ceil((x0 - GX0) / GC - 0.5), i1g = Math.floor((x1 - GX0) / GC - 0.5), j0g = Math.ceil((z0 - GZ0) / GC - 0.5), j1g = Math.floor((z1 - GZ0) / GC - 0.5);
          for (let j = j0g; j <= j1g; j++) for (let i = i0g; i <= i1g; i++) {
            const cx = GX0 + (i + 0.5) * GC, cz = GZ0 + (j + 0.5) * GC, px = cx - A.x, pz = cz - A.z;
            const s = (px * v.z - pz * v.x) / det, r = (u.x * pz - u.z * px) / det; if (s < -1e-6 || r < -1e-6 || s + r > 1 + 1e-6) continue;
            put(cx, cz, A.y + s * u.y + r * v.y, lim);
          }
        }
      }
    }
    // 연못 다리 난간 윗면은 걷는 면이 아님: 연못 안에서 바로 옆(앞뒤좌우) 칸보다 0.2m 넘게 높은 칸은 지움 → 난간 위로 못 올라감 (계단 한 단은 0.15m 이하라 그대로)
    { const Pd = P.pond, kill = [];
      for (let j = 1; j < GNZ - 1; j++) for (let i = 1; i < GNX - 1; i++) {
        const k = j * GNX + i, v = walkH[k]; if (Number.isNaN(v)) continue;
        const cx = GX0 + (i + 0.5) * GC, cz = GZ0 + (j + 0.5) * GC; if (Math.hypot(cx - Pd.x, cz - Pd.z) > Pd.r + 0.7) continue;
        let lo = Infinity; for (const q of [k - 1, k + 1, k - GNX, k + GNX]) if (!Number.isNaN(walkH[q])) lo = Math.min(lo, walkH[q]);
        if (v - lo > 0.2) kill.push(k);
      }
      for (const k of kill) walkH[k] = NaN; }
    // 다리 상판 이음매 구멍(아래 아치에 맞은 칸) 메우기: 앞뒤·좌우 이웃보다 0.15m 넘게 낮으면 이웃 평균으로
    for (let pass = 0; pass < 2; pass++) for (let j = 1; j < GNZ - 1; j++) for (let i = 1; i < GNX - 1; i++) {
      const k = j * GNX + i, v = walkH[k];
      const nb = [k - 1, k + 1, k - GNX, k + GNX, k - GNX - 1, k - GNX + 1, k + GNX - 1, k + GNX + 1].map((q) => walkH[q]).filter((x) => !Number.isNaN(x)).sort((p, q) => p - q);
      if (Number.isNaN(v)) { if (nb.length >= 6) walkH[k] = nb[nb.length >> 1]; } // 빛이 돌 틈으로 빠져 높이를 못 잡은 칸
      else if (nb.length >= 5) { const med = nb[nb.length >> 1]; if (med - v > 0.2) walkH[k] = med; } // 이웃 대부분보다 확 낮은 칸 = 돌 틈 구멍 → 이웃 중간값
    }
    // (2) 몸 높이에 걸리는 모델 면 → 막힌 칸
    const mI = new T.Matrix4(), mW = new T.Matrix4(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), nn = new T.Vector3(), p = new T.Vector3();
    const jobs = []; // [geometry, 월드행렬, 나무?]
    for (const m of ims(SOLID_KEYS)) { const LM4 = m.userData.lodMats; const n = LM4 ? LM4.length : m.count; for (let ii = 0; ii < n; ii++) { if (LM4) mI.copy(LM4[ii]); else m.getMatrixAt(ii, mI); jobs.push([m.geometry, new T.Matrix4().multiplyMatrices(m.matrixWorld, mI), TREE_KEYS.has(m.name.slice(6)), m.name === 'model-pavilion' ? 1.0 : 1.45]); } } // (2026-12-15) 소나무는 화면에 안 보이는 그루도 충돌에 넣음 (lodMats = 모든 그루)
    for (const root of solidExtra) { root.updateMatrixWorld(true); root.traverse((o) => { if (o.isMesh && !o.isSprite && o.geometry?.getAttribute('position')) jobs.push([o.geometry, o.matrixWorld.clone(), false, 1.45]); }); }
    for (const [g, MW, tree, top] of jobs) { // top: 발밑에서 이 높이까지만 막음 (정자는 지붕 처마 끝이 낮게 내려와서 1m)
      const pos = g.getAttribute('position'), idx = g.index, triN = idx ? idx.count / 3 : pos.count / 3;
      const lb = g.boundingBox || (g.computeBoundingBox(), g.boundingBox);
      {
        mW.copy(MW);
        const wb = lb.clone().applyMatrix4(mW); if (!inCourt(wb)) continue;
        const ctr = wb.getCenter(new T.Vector3());
        for (let t = 0; t < triN; t++) {
          const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(mW); b.fromBufferAttribute(pos, i1).applyMatrix4(mW); c.fromBufferAttribute(pos, i2).applyMatrix4(mW);
          if (tree && (Math.hypot((a.x + b.x + c.x) / 3 - ctr.x, (a.z + b.z + c.z) / 3 - ctr.z) > 0.7 || Math.min(a.y, b.y, c.y) > 1.5)) continue; // 나무는 밑동만
          e1.subVectors(b, a); e2.subVectors(c, a); nn.crossVectors(e1, e2); const L = nn.length(); if (L < 1e-9) continue;
          if (Math.abs(nn.y / L) > 0.6) continue; // 바닥·지붕처럼 누운 면은 막지 않음
          const maxE = Math.max(e1.length(), e2.length(), b.distanceTo(c)), n = Math.min(40, Math.max(1, Math.ceil(maxE / (GC * 0.6))));
          for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) {
            p.copy(a).addScaledVector(e1, u / n).addScaledVector(e2, v / n);
            const k = gIdx(p.x, p.z); if (k < 0 || solid[k]) continue;
            const s = Number.isNaN(walkH[k]) ? baseSurface(p.x, p.z) : walkH[k];
            if (p.y > s + 0.5 && p.y < s + top) solid[k] = 1; // 0.5m 아래(계단 한 단·다리 끝 턱)는 올라설 수 있음
          }
        }
      }
    }
    // 다리·정자 바닥 칸은 막지 않음(난간 칸만 막힘) — 바닥 칸 위에 잡힌 건 그대로 둠
    baked = true;
  }
  const walkAt = (x, z) => { if (!baked) return NaN; const k = gIdx(x, z); return k < 0 ? NaN : walkH[k]; };
  const solidAt = (x, z) => { if (!baked) return false; const k = gIdx(x, z); return k >= 0 && solid[k] === 1; };
  function blocked(x, z, y, forCam = false) {
    if (MH?.inHall) return MH.blocked(x, z, y, forCam);
    if (inside) return roomBlocked(x, z, forCam);
    if (MH?.outBlocked(x, z, forCam ? 0.1 : R)) return true; // 바깥 금빛 대문 기둥
    const rr = forCam ? 0 : R;
    const Wl = P.wall; if (Math.abs(x) > Wl.x - 0.6 - rr || z > Wl.zS - 0.6 - rr || z < Wl.zN + 0.6 + rr) return true; // 담장 안만 다님 (대문 닫힘)
    if (!forCam) { // 연못 물·테두리 돌: 다리와 섬만 걸을 수 있음
      const Pd = P.pond, B = P.bridge, I = P.isle;
      if (Math.hypot(x - Pd.x, z - Pd.z) < Pd.r + 0.7) {
        const onBridge = baked ? [[0, 0], [rr, 0], [-rr, 0], [0, rr], [0, -rr]].every(([dx, dz]) => !Number.isNaN(walkAt(x + dx, z + dz))) : Math.abs(x - B.x) <= B.w && z <= B.z0 + 1.3 && z >= B.z1 - 0.6;
        const onIsle = !baked && Math.hypot(x - I.x, z - I.z) <= I.r - 0.3; // 굽기 뒤에는 섬 잔디로 내려가지 못함 (2026-12-09)
        if (!onBridge && !onIsle) return true;
      }
      if (!baked && Math.abs(x - B.x) > B.w - 0.1 && Math.abs(x - B.x) < B.w + 0.5 && z < B.z0 - 0.4 && z > B.z1 + 0.4) return true; // 다리 난간 (굽기 전)
      if (baked) for (const [dx, dz] of [[0, 0], [rr, 0], [-rr, 0], [0, rr], [0, -rr], [rr * 0.7, rr * 0.7], [-rr * 0.7, rr * 0.7], [rr * 0.7, -rr * 0.7], [-rr * 0.7, -rr * 0.7]]) if (solidAt(x + dx, z + dz)) return true; // 모델 충돌
    }
    for (const b of boxes) {
      if (y >= b.top - 0.05 || y < b.bot) continue; // bot: 위층 물건은 아래층에서 안 막음
      const r = forCam ? 0.08 : R;
      if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return true;
    }
    return false;
  }
  function tryMove(nx, nz) {
    const gy = surfaceAt(nx, nz);
    if (gy - player.y > 0.48) return false;                 // 월대 옆면처럼 높은 턱은 못 올라감 (계단 한 단 0.2, 회랑 0.45는 가능)
    if (blocked(nx, nz, player.y)) return false;
    player.x = nx; player.z = nz; return true;
  }

  // ---------- 재질 · 그림 ----------
  // 언어를 바꾸면 캔버스 글자(전광판 · 명패 · 간판 · 이름표)를 새 언어로 다시 그림 (2026-12-09 번역 점검)
  // 글자를 그린 캔버스만 기억해 두고, petstarway-lang-change 때 같은 그리기 함수를 다시 실행함
  const LANG_REDRAW = [];
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g0 = c.getContext('2d');
    let hasTxt = false; g0.fillText = function (...a) { hasTxt = true; return CanvasRenderingContext2D.prototype.fillText.apply(this, a); };
    draw(g0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    if (hasTxt) LANG_REDRAW.push(() => { g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.shadowBlur = 0; g0.globalCompositeOperation = 'source-over'; g0.clearRect(0, 0, w, h); draw(g0, w, h); t.needsUpdate = true; });
    return t;
  };
  let langTimer = 0; const onLangChange = () => { clearTimeout(langTimer); langTimer = setTimeout(() => { for (const f of LANG_REDRAW) { try { f(); } catch (e) {} } }, 30); };
  if (typeof window !== 'undefined') window.addEventListener('petstarway-lang-change', onLangChange);
  const rnd = (() => { let s = 20261208; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  function pavingTex() { // 박석: 크기 다른 회색 돌판
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#8f8a82'; g.fillRect(0, 0, w, h);
      let y = 0; while (y < h) { const rh = 40 + rnd() * 30; let x = -rnd() * 60; while (x < w) { const rw = 50 + rnd() * 70; const v = 168 + rnd() * 34 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x + 2, y + 2, rw - 4, rh - 4); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 2, y + 2, rw - 4, 3); x += rw; } y += rh; }
    });
  }
  function tileTex() { // 기와 골
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#4b535d'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { const x = i * 32; const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#363c44'); gr.addColorStop(.5, '#6a737d'); gr.addColorStop(1, '#363c44'); g.fillStyle = gr; g.fillRect(x, 0, 32, h); }
      for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, j * 32, w, 3); }
    });
  }
  function dancheongTex() { // 처마 밑 단청 띠
    return canvasTex(256, 64, (g, w, h) => {
      g.fillStyle = '#2f7a62'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#c23b2e'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
      for (let i = 0; i < 8; i++) { const cx = i * 32 + 16; g.fillStyle = '#e9d27a'; g.beginPath(); g.arc(cx, 32, 10, 0, 7); g.fill(); g.fillStyle = '#3a5fa8'; g.beginPath(); g.arc(cx, 32, 6, 0, 7); g.fill(); g.fillStyle = '#f4efe0'; g.beginPath(); g.arc(cx, 32, 2.5, 0, 7); g.fill(); }
    }, 4, 1);
  }
  function latticeTex() { // 창살문 (안쪽 불빛)
    return canvasTex(128, 192, (g, w, h) => {
      g.fillStyle = '#f6e3b4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#7a3a22'; g.lineWidth = 3;
      for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    });
  }
  function grassTex() {
    return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6f8f4e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(60,92,40,.5)' : 'rgba(150,170,90,.35)'; g.fillRect(rnd() * w, rnd() * h, 2, 3); } }, 24, 24);
  }
  function stoneTex() {
    return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,84,74,.45)'; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, 2, 1);
  }
  // ---------- 초 · 등불 실사화 (2026-12-14) ----------
  // 별빛전 제단 초: 녹아 파인 윗면 · 고인 촛농(반짝임) · 흘러내린 촛농 · 그을린 심지 · 윗부분이 불빛에 비치는 왁스, 불꽃은 셰이더(물방울꼴 · 푸른 밑동 · 흰 심 · 흔들림)
  // 석등: 큰 원형 빛 판 대신 창호지 네 면에 비치는 불빛 + 바닥 빛 웅덩이. 회랑 처마 등: 흰 상자 대신 나무틀 한지 등. 실내 청사초롱: 비단 결 + 안쪽 불빛 그라데이션
  // 깜빡임은 모두 셰이더 시간값 하나(CDX.uTime)로. 기존 PointLight만 같은 깜빡임으로 밝기 조금 떨림(새 라이트 없음).
  const CDX = { low: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, uTime: { value: 0 }, lights: [], lan: [], hang: [], paper: null, box: null, silkTx: null };
  const CD_GLSL = 'float cdFl(float t, float ph) { return 0.86 + 0.07 * sin(t * 9.1 + ph) + 0.05 * sin(t * 15.7 + ph * 1.7) + 0.03 * sin(t * 23.3 + ph * 0.6); }\n';
  const cdFlJS = (t, ph) => 0.86 + 0.07 * Math.sin(t * 9.1 + ph) + 0.05 * Math.sin(t * 15.7 + ph * 1.7) + 0.03 * Math.sin(t * 23.3 + ph * 0.6);
  function cdTick() { const t = performance.now() / 1000; CDX.uTime.value = t; for (const L of CDX.lights) L.l.intensity = L.b * (0.93 + 0.08 * cdFlJS(t, L.ph)); }
  const cdRng = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function cdMerge(geos) {
    const P = [], N = [], U = [], C = [];
    for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (c) C.push(c.getX(i), c.getY(i), c.getZ(i)); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (C.length === P.length) geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return geo;
  }
  /* 초 몸통: 위가 녹아 파인 왁스 + 테두리 고르지 않게 + 흘러내린 촛농 2~3줄 (맺힌 방울 포함) */
  function cdCandle(R, H, melt, seed, ph) {
    const r = cdRng(seed), dip = 0.014 + 0.01 * melt;
    const lg = new T.LatheGeometry([[0, 0], [R * 0.98, 0], [R, 0.003], [R, H - 0.006], [R * 0.985, H - 0.0015], [R * 0.93, H], [R * 0.84, H - 0.004 - 0.004 * melt], [R * 0.6, H - dip + 0.004], [R * 0.3, H - dip + 0.001], [0, H - dip]].map(([a, b]) => new T.Vector2(a, b)), 36);
    const p = lg.attributes.position, s1 = r() * 6, s2 = r() * 6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z); if (y > H - 0.007 && rr > R * 0.88) { const a = Math.atan2(z, x), dy = (Math.sin(a * 3 + s1) * 0.5 + Math.sin(a * 7 + s2) * 0.3 + 0.25) * 0.006 * melt; if (dy > 0) p.setY(i, y - dy); } }
    lg.computeVertexNormals();
    const parts = [lg], nd = melt > 0.7 ? 3 : 2;
    for (let k = 0; k < nd; k++) {
      const a = r() * Math.PI * 2, L = 0.018 + r() * 0.04 * melt, cx = Math.cos(a) * (R + 0.0012), cz = Math.sin(a) * (R + 0.0012), rot = Math.PI / 2 - a;
      const d = new T.SphereGeometry(1, 10, 8); d.scale(0.0042, L / 2, 0.0022); d.rotateY(rot); d.translate(cx, H - 0.005 - L / 2, cz); parts.push(d);
      const b = new T.SphereGeometry(1, 8, 6); b.scale(0.0048, 0.0042, 0.0026); b.rotateY(rot); b.translate(Math.cos(a) * (R + 0.0016), H - 0.006 - L, Math.sin(a) * (R + 0.0016)); parts.push(b);
    }
    const body = new T.Mesh(cdMerge(parts), cdWax(H, R, ph)); body.castShadow = true; body.receiveShadow = true;
    /* 심지: 아래는 무명 빛, 위는 검게 그을림, 끝에 붉은 불씨 (꼭짓점 색 한 메시) */
    const wl = 0.011, wk = new T.CylinderGeometry(0.0011, 0.0014, wl, 6, 4), wc = [], wp = wk.attributes.position;
    for (let i = 0; i < wp.count; i++) { const t = (wp.getY(i) + wl / 2) / wl, k = t < 0.25 ? 0.8 : 0.07; wc.push(k, k * 0.95, k * 0.85); }
    wk.setAttribute('color', new T.Float32BufferAttribute(wc, 3)); wk.translate(0, wl / 2, 0);
    const em = new T.SphereGeometry(0.0017, 6, 5); em.translate(0, wl, 0); em.setAttribute('color', new T.Float32BufferAttribute(new Array(em.attributes.position.count).fill(0).flatMap(() => [2.2, 0.75, 0.25]), 3));
    const wg = cdMerge([wk, em]); wg.rotateZ(0.22 * (r() - 0.5)); wg.rotateX(0.18 * (r() - 0.5)); wg.translate(0, H - dip, 0);
    const wick = new T.Mesh(wg, new T.MeshBasicMaterial({ vertexColors: true }));
    return { body, wick, tipY: H - dip + wl * 0.97 };
  }
  function cdWax(H, R, ph) {
    const m = new T.MeshStandardMaterial({ color: 0xefe4cc, roughness: 0.5, emissive: 0xffa868, emissiveIntensity: 1 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = CDX.uTime; sh.uniforms.uH = { value: H }; sh.uniforms.uR = { value: R }; sh.uniforms.uPh = { value: ph };
      sh.vertexShader = 'varying vec3 vCdL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCdL = position;');
      sh.fragmentShader = 'uniform float uTime;\nuniform float uH;\nuniform float uR;\nuniform float uPh;\nvarying vec3 vCdL;\n' + CD_GLSL + sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat cdPool = (1.0 - step(uH - 0.0035, vCdL.y)) * smoothstep(uH - 0.03, uH - 0.012, vCdL.y) * (1.0 - step(uR * 0.86, length(vCdL.xz)));\nroughnessFactor = mix(roughnessFactor, 0.08, cdPool);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float cdT = smoothstep(uH - 0.11, uH, vCdL.y); totalEmissiveRadiance *= (0.05 + 0.7 * cdT * cdT + 0.6 * cdPool) * cdFl(uTime, uPh); }');
    };
    m.customProgramCacheKey = () => 'cdWax1'; return m;
  }
  /* 불꽃: 위아래 축 고정 빌보드 한 장 안에 불꽃 + 아주 작은 둥근 번짐(가장자리 안 보임). list = [[x, y(심지 끝), z, 위상]] */
  function cdFlames(list) {
    const mat = new T.ShaderMaterial({ uniforms: { uTime: CDX.uTime }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
      vertexShader: 'attribute vec4 iF;\nuniform float uTime;\nvarying vec2 vP;\nvarying vec4 vF;\nvarying float vK;\n' + CD_GLSL +
        'void main() {\n vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n float ph = iF.x, k = cdFl(uTime, ph), st = 1.0 + 0.28 * pow(max(0.0, sin(uTime * 0.73 + ph * 2.3)), 14.0);\n' +
        ' float H = iF.y * (0.9 + 0.14 * k) * st, W = iF.z * (0.95 + 0.06 * k) / sqrt(st), R = iF.w;\n vec3 v = cameraPosition - c; vec3 rt = normalize(vec3(v.z, 0.0, -v.x) + vec3(1e-5, 0.0, 0.0));\n' +
        ' float lx = position.x * 2.0 * R, ly = 0.4 * H + position.y * 2.0 * R;\n vP = vec2(lx, ly); vF = vec4(ph, H, W, R); vK = k;\n gl_Position = projectionMatrix * viewMatrix * vec4(c + rt * lx + vec3(0.0, ly, 0.0), 1.0);\n}',
      fragmentShader: 'uniform float uTime;\nvarying vec2 vP;\nvarying vec4 vF;\nvarying float vK;\n' +
        'void main() {\n float ph = vF.x, H = vF.y, W = vF.z, R = vF.w;\n float y = vP.y / H;\n float sw = (sin(uTime * 4.3 + ph) * 0.22 + sin(uTime * 7.9 + ph * 1.3) * 0.08) * W * y * y;\n float x = (vP.x - sw) / W;\n' +
        ' float yc = clamp(y, 0.0, 1.0);\n float r = pow(sin(3.14159 * pow(yc, 0.6)), 0.85) * (1.0 - 0.3 * yc) + 1e-3;\n float d = abs(x) / r;\n float ins = step(0.0, y) * step(y, 1.0);\n' +
        ' float body = ins * smoothstep(1.0, 0.55, d) * smoothstep(1.0, 0.72, y) * smoothstep(-0.02, 0.06, y);\n float core = smoothstep(0.65, 0.1, d) * smoothstep(0.06, 0.2, y) * smoothstep(0.78, 0.3, y);\n' +
        ' vec3 col = mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.7, 0.28), smoothstep(0.95, 0.35, d) * (1.0 - 0.5 * yc));\n col = mix(col, vec3(1.0, 0.96, 0.84), core);\n' +
        ' float blue = smoothstep(0.25, 0.02, y) * smoothstep(0.15, 0.75, d);\n col = mix(col, vec3(0.22, 0.38, 1.0), blue * 0.85);\n float a = body * (1.0 - 0.55 * blue);\n' +
        ' vec2 hp = vec2(vP.x, vP.y - 0.45 * H); float hr = length(hp) / R;\n float halo = exp(-hr * hr * 6.0) * smoothstep(1.0, 0.8, hr) * 0.12 * vK;\n' +
        ' gl_FragColor = vec4(col * a * (1.35 + 0.5 * vK) + vec3(1.0, 0.6, 0.26) * halo, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}' });
    const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, list.length), f = new Float32Array(list.length * 4), m4 = new T.Matrix4();
    list.forEach(([x, y, z, ph], i) => { im.setMatrixAt(i, m4.makeTranslation(x, y, z)); f.set([ph, 0.036, 0.0085, 0.075], i * 4); });
    im.geometry.setAttribute('iF', new T.InstancedBufferAttribute(f, 4)); im.frustumCulled = false; im.renderOrder = 6; im.name = 'cd-flames'; return im;
  }
  /* 빛 웅덩이 · 창호지에 비친 불빛: 가산 방사형 그라데이션 판 (한 메시). list = [{ x, y, z, ph, w, h, k, ry, flat }] */
  function cdGlows(list) {
    const mat = new T.ShaderMaterial({ uniforms: { uTime: CDX.uTime }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
      vertexShader: 'attribute vec2 iG;\nuniform float uTime;\nvarying vec2 vUv;\nvarying float vI;\n' + CD_GLSL + 'void main() { vUv = uv; vI = iG.y * cdFl(uTime, iG.x); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv;\nvarying float vI;\nvoid main() { vec2 p = vUv * 2.0 - 1.0; float a = pow(max(0.0, 1.0 - dot(p, p)), 2.2) * vI; gl_FragColor = vec4(vec3(1.0, 0.64, 0.3) * a, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}' });
    const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, list.length), g = new Float32Array(list.length * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((o, i) => { q.setFromEuler(e.set(o.flat ? -Math.PI / 2 : 0, o.flat ? 0 : o.ry || 0, 0, 'YXZ')); im.setMatrixAt(i, m4.compose(v.set(o.x, o.y, o.z), q, s.set(o.w, o.h, 1))); g.set([o.ph, o.k], i * 2); });
    im.geometry.setAttribute('iG', new T.InstancedBufferAttribute(g, 2)); im.renderOrder = 5; im.name = 'cd-glow'; im.computeBoundingSphere(); return im;
  }
  /* 한지(닥 섬유 · 얼룩) + 나무 등살 그림. 빛도 이 그림을 따라 비침(등살은 어둡게) */
  function cdHanjiTex() {
    const r = cdRng(4242);
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = 'rgb(242,231,208)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, R = 20 + r() * 50, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${r() < 0.5 ? '210,190,150' : '255,250,236'},0.25)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, a = r() * 6.28, L = 6 + r() * 26; g.strokeStyle = r() < 0.6 ? 'rgba(170,140,100,0.16)' : 'rgba(255,255,248,0.3)'; g.lineWidth = 0.6 + r() * 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * L * 0.5, y + Math.sin(a + 0.6) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      g.fillStyle = 'rgb(66,42,28)'; const b = 14, t = 7; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b); g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h); g.fillRect(w / 2 - t / 2, 0, t, h); g.fillRect(0, h / 2 - t / 2, w, t);
      g.fillStyle = 'rgba(255,220,170,0.12)'; g.fillRect(b, b, w - 2 * b, 2); g.fillRect(b, h / 2 + t / 2, w - 2 * b, 2);
    });
  }
  /* 한지 등 재질: 가운데(안쪽 촛불 높이)가 밝고 가장자리로 어두워짐 + 깜빡임. 인스턴스 · 일반 메시 둘 다 */
  function cdPaper() {
    if (CDX.paper) return CDX.paper;
    const tx = cdHanjiTex(), m = new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffbf72, emissiveIntensity: 1.25, roughness: 0.92 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = CDX.uTime;
      sh.vertexShader = 'varying vec3 vCdL;\nvarying float vCdPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCdL = position;\n#ifdef USE_INSTANCING\nvec4 cdO = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);\n#else\nvec4 cdO = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);\n#endif\nvCdPh = cdO.x * 1.7 + cdO.z * 2.3;');
      sh.fragmentShader = 'uniform float uTime;\nvarying vec3 vCdL;\nvarying float vCdPh;\n' + CD_GLSL + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 q = vCdL - vec3(0.0, -0.08, 0.0); vec3 aq = abs(q); if (aq.x >= aq.y && aq.x >= aq.z) q.x = 0.0; else if (aq.z >= aq.y) q.z = 0.0; else q.y *= 1.6; totalEmissiveRadiance *= (0.35 + 1.2 * exp(-dot(q, q) * 7.0)) * cdFl(uTime, vCdPh); }');
    };
    m.customProgramCacheKey = () => 'cdPaper1';
    return (CDX.paper = m);
  }
  const cdUnitBox = () => CDX.box || (CDX.box = new T.BoxGeometry(1, 1, 1));
  /* 청사초롱 비단: 세로 살 · 비단 결 · 위아래 단. 안쪽 불(가운데 이음매 높이)에서 멀어질수록 어두워짐 */
  function cdSilk(color, em, ei, isTop, ph) {
    const tx = CDX.silkTx || (CDX.silkTx = (() => { const r = cdRng(717); return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
      for (let k = 0; k < 16; k++) { const x = (k + 0.5) * w / 16, gr = g.createLinearGradient(x - 6, 0, x + 6, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(40,20,10,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 6, 0, 12, h); }
      g.fillStyle = 'rgba(30,15,8,0.35)'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); }); })());
    const m = new T.MeshStandardMaterial({ color, map: tx, emissive: em, emissiveIntensity: ei, emissiveMap: tx, roughness: 0.6 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = CDX.uTime; sh.uniforms.uTop = { value: isTop }; sh.uniforms.uPh = { value: ph };
      sh.fragmentShader = 'uniform float uTime;\nuniform float uTop;\nuniform float uPh;\n' + CD_GLSL + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float cdV = uTop > 0.5 ? vMapUv.y : 1.0 - vMapUv.y; totalEmissiveRadiance *= (0.3 + 1.5 * exp(-cdV * 2.6)) * cdFl(uTime, uPh); }');
    };
    m.customProgramCacheKey = () => 'cdSilk1';
    return m;
  }
  /* 놋: 반사 높이고 얼룩·때(작은 그림) */
  function cdBrass(m) {
    const r = cdRng(99);
    const col = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h, R = 6 + r() * 22, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${r() < 0.7 ? '90,70,30' : '60,90,70'},0.16)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
    const rough = canvasTex(128, 128, (g, w, h) => { g.fillStyle = 'rgb(80,80,80)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 50 + r() * 90; g.fillStyle = `rgba(${v},${v},${v},0.5)`; g.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(40,40,40,0.25)'; g.lineWidth = 1; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 6); g.stroke(); } });
    rough.colorSpace = T.NoColorSpace;
    m.map = col; m.roughnessMap = rough; m.roughness = 1; m.metalness = 0.92; m.emissiveIntensity = 0.2; m.needsUpdate = true;
  }
  /* 모은 석등 · 회랑 등을 한 번에: 빛(가산 판) 1 · 한지 등 1 · 나무틀 1 */
  function cdFinish() {
    const G = [];
    for (const [x, y, z, s] of CDX.lan) {
      const ph = x * 1.7 + z * 2.3;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; G.push({ x: x + Math.sin(a) * 0.228 * s, y: y + 1.22 * s, z: z + Math.cos(a) * 0.228 * s, ph, w: 0.42 * s, h: 0.44 * s, k: 0.55, ry: a }); }
      G.push({ x, y: y + 0.03, z, ph, w: 3 * s, h: 3 * s, k: 0.2, flat: true });
    }
    for (const [x, y, z, fy] of CDX.hang) if (!CDX.low) G.push({ x, y: fy + 0.012, z, ph: x * 1.7 + z * 2.3, w: 2.2, h: 2.2, k: 0.2, flat: true });
    if (G.length) scene.add(cdGlows(G));
    if (CDX.hang.length) {
      const n = CDX.hang.length, paper = new T.InstancedMesh(cdUnitBox(), cdPaper(), n), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(0.3, 0.42, 0.3);
      const fp = []; const fb = (w, h, d, x, y, z) => { const b = new T.BoxGeometry(w, h, d); b.translate(x, y, z); fp.push(b); };
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) fb(0.022, 0.44, 0.022, sx * 0.16, 0, sz * 0.16);
      fb(0.38, 0.035, 0.38, 0, 0.225, 0); fb(0.3, 0.02, 0.3, 0, 0.252, 0); fb(0.35, 0.025, 0.35, 0, -0.22, 0); fb(0.01, 0.2, 0.01, 0, 0.36, 0);
      const frame = new T.InstancedMesh(cdMerge(fp), new T.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.7 }), n);
      CDX.hang.forEach(([x, y, z], i) => { paper.setMatrixAt(i, m4.compose(v.set(x, y, z), q, s)); frame.setMatrixAt(i, m4.makeTranslation(x, y, z)); });
      for (const o of [paper, frame]) { o.castShadow = false; o.receiveShadow = false; o.computeBoundingSphere(); scene.add(o); }
      paper.name = 'cd-hang-paper'; frame.name = 'cd-hang-frame';
    }
  }

  function glowTex() {
    return canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,226,160,1)'); gr.addColorStop(.35, 'rgba(255,190,110,.45)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  }

  let M = null;
  function mats() {
    const std = (o) => new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
    const glow = new T.SpriteMaterial({ map: glowTex(), color: 0xffd08a, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending });
    M = {
      paving: std({ map: pavingTex() }), grass: std({ map: grassTex() }), stone: std({ map: stoneTex(), color: 0xf2ece2 }), stonePlain: std({ map: stoneTex(), color: 0xe6dfd2 }),
      tile: std({ map: tileTex(), roughness: 0.7, side: T.FrontSide }), under: std({ color: 0x3f8a70, emissive: 0x1d3a30, emissiveIntensity: 0.6, side: T.BackSide }), ridge: std({ color: 0x3b4149, roughness: 0.6 }),
      dancheong: std({ map: dancheongTex(), roughness: 0.6 }), column: std({ color: 0x9a2f23, roughness: 0.6 }), wood: std({ color: 0x6b3b22 }), woodDark: std({ color: 0x4a2817 }),
      lattice: std({ map: latticeTex(), emissive: 0xffc77a, emissiveIntensity: 0.25, emissiveMap: null }), wallPlaster: std({ color: 0xe9dfcc }), wallBase: std({ color: 0x8d8478 }),
      soil: std({ color: 0x6a5240 }), trunk: std({ color: 0x5b3a26 }), pine: std({ color: 0x2f5a35, roughness: 0.95 }), cherry: std({ color: 0xf3b7c8, roughness: 0.9 }), rock: std({ color: 0x8e8a83 }),
      lamp: new T.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffbe6a, emissiveIntensity: 1.3, roughness: 0.6 }),
      nicheBack: std({ color: 0x7a4a2c, emissive: 0x3a1c08, emissiveIntensity: 0.35 }), nicheEmpty: std({ color: 0xc9a982, emissive: 0x4a3018, emissiveIntensity: 0.25 }),
      frame: std({ color: 0xf3e6c8 }), glow,
    };
    glowMats.push(glow);
    return M;
  }

  // ---------- 조각 만들기 ----------
  // (2026-12-13 마감 점검) 돌 기단 · 축대 · 화단 상자: 상자 크기와 상관없이 돌 줄눈 크기가 같게 (긴 축대에서 돌이 늘어나 뭉개져 보이던 문제)
  const stoneUV = (geo, w, h, d) => { const uv = geo.attributes.uv; if (!uv) return geo; const F = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) { const [fw, fh] = F[f]; for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fw / 5.12, uv.getY(i) * fh / 1.28); } } uv.needsUpdate = true; return geo; };
  const box = (w, h, d, mat, x, y, z, parent = P_(), shadow = true) => { const geo = new T.BoxGeometry(w, h, d); if (M && (mat === M.stone || mat === M.stonePlain || mat?.userData?.stoneUV)) stoneUV(geo, w, h, d); const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  // 한옥 지붕: 처마 곡선(가운데 처지고 네 귀가 들림) + 기와 + 처마 밑 단청색
  function hipRoof(w, d, h, over, lift, x, y, z, parent = P_()) {
    const W2 = w / 2 + over, D2 = d / 2 + over, nx = 28, nz = 18;
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const px = -W2 + (2 * W2 * i) / nx, pz = -D2 + (2 * D2 * j) / nz;
      const ex = W2 - Math.abs(px), ez = D2 - Math.abs(pz);
      const t = Math.min(1, Math.min(ex, ez) / D2);             // 0 = 처마 끝, 1 = 용마루
      const ax = Math.abs(px) / W2, az = Math.abs(pz) / D2;
      const py = h * Math.pow(t, 1.45) + lift * Math.pow(ax * az, 2.2) * (1 - t) + lift * 0.25 * Math.pow(Math.max(ax, az), 6) * (1 - t);
      pos.push(px, py, pz); uv.push(ex < ez ? pz / 1.1 : px / 1.1, t * 3);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const grp = new T.Group(); grp.position.set(x, y, z);
    const top = new T.Mesh(g, M.tile); top.castShadow = true; top.receiveShadow = true; grp.add(top);
    const bot = new T.Mesh(g, M.under); bot.position.y = -0.16; grp.add(bot);
    const rl = Math.max(0.4, w - d); box(rl + 0.6, 0.38, 0.42, M.ridge, 0, h + 0.12, 0, grp);   // 용마루
    parent.add(grp); return grp;
  }
  function columnsRow(xs, z, y, h, r = 0.22) { for (const x of xs) { const c = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, h, 12), M.column); c.position.set(x, y + h / 2, z); c.castShadow = true; P_().add(c); } }
  function lantern(x, z, y = 0, s = 1) { // 석등
    place('lantern', { x, y, z, s, ry: 0 });
    inCat('lantern', () => {
    box(0.55 * s, 0.9 * s, 0.55 * s, M.stonePlain, x, y + 0.45 * s, z);
    box(0.72 * s, 0.12 * s, 0.72 * s, M.stonePlain, x, y + 0.96 * s, z);
    box(0.5 * s, 0.5 * s, 0.5 * s, M.lamp, x, y + 1.27 * s, z, P_(), false);
    const cap = new T.Mesh(new T.ConeGeometry(0.62 * s, 0.38 * s, 4), M.woodDark); cap.rotation.y = Math.PI / 4; cap.position.set(x, y + 1.71 * s, z); cap.castShadow = true; P_().add(cap);
    });
    /* (2026-12-14 초 실사화) 큰 원형 빛 판(지름 2.2m) 대신: 창호지 네 면에 비친 불빛 + 바닥 빛 웅덩이 (cdFinish에서 한 메시로) */
    { const m = cmap(x, z); CDX.lan.push([m.x, y, m.z, s]); }
    addBox(x - 0.36 * s, x + 0.36 * s, z - 0.36 * s, z + 0.36 * s);
  }
  function pine(x, z, s = 1, y = 0, far = false) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rnd() * 6;
    place(far ? 'pineFar' : 'pine', { x, y, z, s, ry: g.rotation.y });
    const tr = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.28 * s, 3.2 * s, 7), M.trunk); tr.position.set(0.3 * s, 1.6 * s, 0); tr.rotation.z = -0.18; tr.castShadow = true; g.add(tr);
    for (const [px, py, pz, r] of [[0.7, 3.3, 0, 1.5], [-0.9, 2.6, 0.4, 1.2], [1.6, 2.4, -0.5, 1.0], [0.2, 3.9, -0.6, 1.0], [-0.2, 2.9, -1.0, 0.9]]) {
      const c = new T.Mesh(new T.SphereGeometry(r * s, 10, 6), M.pine); c.scale.y = 0.42; c.position.set(px * s, py * s, pz * s); c.castShadow = true; g.add(c);
    }
    cat(far ? 'pineFar' : 'pine').add(g); return g;
  }
  function cherry(x, z, s = 1) {
    const g = new T.Group(); g.position.set(x, 0, z);
    place('cherry', { x, y: 0, z, s, ry: rnd() * 6 });
    const tr = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.26 * s, 2.6 * s, 7), M.trunk); tr.position.y = 1.3 * s; tr.castShadow = true; g.add(tr);
    for (let i = 0; i < 9; i++) { const a = i * 0.7, r = (0.9 + rnd() * 0.6) * s; const c = new T.Mesh(new T.IcosahedronGeometry(r, 1), M.cherry); c.position.set(Math.cos(a) * 1.1 * s, (2.8 + rnd() * 1.1) * s, Math.sin(a) * 1.1 * s); c.castShadow = true; g.add(c); }
    cat('cherry').add(g); return g;
  }
  function flowers(x, z, w, d, y, n) { // 꽃 (작은 점들)
    const geo = new T.IcosahedronGeometry(0.11, 0); const mat = new T.MeshStandardMaterial({ roughness: 0.8 });
    const im = new T.InstancedMesh(geo, mat, n); const m4 = new T.Matrix4(), col = new T.Color();
    const pal = [0xf28db2, 0xffffff, 0xc58fe0, 0xf6c35b, 0xf5a3c0, 0x8fc56a];
    for (let i = 0; i < n; i++) { const s = 0.7 + rnd() * 0.8; m4.makeScale(s, s, s).setPosition(x + (rnd() - 0.5) * w, y + 0.12 + rnd() * 0.25, z + (rnd() - 0.5) * d); im.setMatrixAt(i, m4); im.setColorAt(i, col.setHex(pal[(rnd() * pal.length) | 0])); }
    P_().add(im);
  }
  // ---------- 화단 실사화 (2026-12-14) ----------
  // 공 모양 꽃 · 둔덕 화단 대신: 장대석 테두리(2단 + 줄눈) · 바크 멀칭 흙 · 모란/작약(꽃잎 3겹 입체) · 철쭉(다듬은 둥근 관목) · 원추리(아치형 잎 + 꽃대) · 덮개식물
  // 그림은 모두 캔버스로 직접 그림(꽃·잎 아틀라스 1장, 흙 1장, 장대석 1장). 식물은 종류별 InstancedMesh 4개로 묶어 draw call 최소, 그림자는 받기만.
  // 멀리(26m, 휴대폰 16m 넘게) 있는 잔잎·봉오리·덮개식물은 정점 셰이더에서 접어 숨김. 휴대폰은 꽃 수 절반, 아틀라스 512.
  const FBX = { skip: false, low: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, uTime: { value: 0 }, gran: null, soil: null, I: { bloom: [], lily: [], strap: [], card: [], azf: [] }, stats: null };
  const fbRng = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const fbMB = () => ({ p: [], n: [], u: [], c: [], ix: [] });
  /* 상자 한 개 (면마다 실제 크기 기준 UV, 아랫단 어둡게 = 가짜 AO). skipBottom: 땅에 닿는 밑면 생략 */
  function fbBox(m, x0, x1, y0, y1, z0, z1, tint, S, uo, skipBottom) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const F = [
      [[x1, y0, z1], [0, 0, -dz], [0, dy, 0], [1, 0, 0], 1],
      [[x0, y0, z0], [0, 0, dz], [0, dy, 0], [-1, 0, 0], 1],
      [[x0, y0, z1], [dx, 0, 0], [0, dy, 0], [0, 0, 1], 1],
      [[x1, y0, z0], [-dx, 0, 0], [0, dy, 0], [0, 0, -1], 1],
      [[x0, y1, z1], [dx, 0, 0], [0, 0, -dz], [0, 1, 0], 2],
      [[x0, y0, z0], [dx, 0, 0], [0, 0, dz], [0, -1, 0], 0]];
    for (const [o, U, V, N, kind] of F) {
      if (kind === 0 && skipBottom) continue;
      const lu = Math.hypot(...U), lv = Math.hypot(...V), b = m.p.length / 3;
      for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        m.p.push(o[0] + U[0] * a + V[0] * c, o[1] + U[1] * a + V[1] * c, o[2] + U[2] * a + V[2] * c); m.n.push(...N);
        m.u.push((uo[0] + a * lu) / S, (uo[1] + c * lv) / S);
        const sh = kind === 1 ? (c ? 1 : 0.78) : kind === 2 ? 1.04 : 0.6; m.c.push(tint[0] * sh, tint[1] * sh, tint[2] * sh);
      }
      m.ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  }
  /* 장대석 줄 쌓기: 축(ax)을 따라 a0~a1, 두께 방향 b0~b1, 높이 y0~y1. 단마다 돌 길이 무작위 · 엇갈림, 줄눈 6mm 뒤로 어두운 속채움 */
  function fbWall(m, r, ax, a0, a1, b0, b1, y0, y1, outSign) {
    const nC = Math.max(1, Math.round((y1 - y0) / 0.22)), ch = (y1 - y0) / nC, J = 0.006, P = 0.015;
    const put = (A0, A1, B0, B1, Y0, Y1, tint, uo, sb) => (ax === 'x' ? fbBox(m, A0, A1, Y0, Y1, B0, B1, tint, 0.85, uo, sb) : fbBox(m, B0, B1, Y0, Y1, A0, A1, tint, 0.85, uo, sb));
    put(a0 + 0.01, a1 - 0.01, b0 + 0.02, b1 - 0.02, y0, y1 - 0.012, [0.2, 0.19, 0.18], [0, 0], y0 <= 0.001);
    for (let k = 0; k < nC; k++) {
      const top = k === nC - 1, Y0 = y0 + k * ch + (k ? J : 0), Y1 = y0 + (k + 1) * ch;
      const pb0 = top && outSign < 0 ? b0 - P : top && outSign === 0 ? b0 - P : b0, pb1 = top && outSign > 0 ? b1 + P : top && outSign === 0 ? b1 + P : b1;
      const E = top && ax === 'x' ? P : 0, A1 = a1 + E; let a = a0 - E, first = true;
      while (a < A1 - 0.02) {
        let L = (first ? 0.45 + r() * 0.7 : 0.95 + r() * 0.65); if (A1 - (a + L) < 0.4) L = A1 - a; first = false;
        const g = 0.9 + r() * 0.14, warm = r() * 0.04; const tint = [g + warm, g + warm * 0.5, g - warm * 0.3];
        put(a, Math.min(A1, a + L) - (a + L < A1 - 0.001 ? J : 0), pb0, pb1, Y0, Y1, tint, [r() * 3, r() * 3], y0 <= 0.001 && k === 0);
        a += L;
      }
    }
  }
  /* 흙(바크 멀칭) 면: 가운데로 살짝 볼록 + 잔물결, 가장자리 그늘 */
  function fbSoil(x0, x1, z0, z1, y, r) {
    const m = FBX.soil || (FBX.soil = fbMB()), nx = Math.max(2, Math.ceil((x1 - x0) / 0.3)), nz = Math.max(2, Math.ceil((z1 - z0) / 0.3)), b = m.p.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, e = Math.min(x - x0, x1 - x, z - z0, z1 - z), inner = Math.min(1, e / 0.35);
      const yy = y + (i && j && i < nx && j < nz ? 0.03 * inner + (r() - 0.5) * 0.014 : 0);
      m.p.push(x, yy, z); m.n.push(0, 1, 0); m.u.push(x / 1.3, z / 1.3); const sh = 0.62 + 0.38 * inner + (r() - 0.5) * 0.1; m.c.push(sh, sh, sh);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i, c = a + nx + 1; m.ix.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  /* 인스턴스 하나 쌓기. cfg = [아틀라스 칸(-1: 모델 UV 그대로), 윗면 카드 크기, 멀면 숨김(1), 노을 투과 밝기] */
  const fbQ = new T.Quaternion(), fbE = new T.Euler(), fbV = new T.Vector3(), fbS = new T.Vector3(), fbUp = new T.Vector3(0, 1, 0), fbQ2 = new T.Quaternion();
  function fbAdd(type, x, y, z, ry, rx, rz, sx, sy, sz, col, cfg, nrm) {
    if (nrm) { fbQ.setFromUnitVectors(fbUp, nrm); fbQ2.setFromAxisAngle(fbUp, ry); fbQ.multiply(fbQ2); } else fbQ.setFromEuler(fbE.set(rx, ry, rz, 'YXZ'));
    const m4 = new T.Matrix4().compose(fbV.set(x, y, z), fbQ, fbS.set(sx, sy, sz));
    if (FBX.low && type === 'card' && cfg[2] > 0.5 && (FBX.skip = !FBX.skip)) return;
    FBX.I[type].push({ m: m4, c: col, f: cfg });
  }
  const fbJit = (c, r, a = 0.08) => { const k = 1 + (r() - 0.5) * a; return [Math.min(1.2, c[0] * k), Math.min(1.2, c[1] * k), Math.min(1.2, c[2] * k)]; };
  const fbMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const FBC = {
    moPink: [[0.9, 0.3, 0.52], [0.96, 0.45, 0.64], [0.82, 0.22, 0.46]], moRed: [[0.72, 0.08, 0.2], [0.82, 0.14, 0.3], [0.62, 0.06, 0.18]], moWhite: [[1, 0.97, 0.95], [1, 0.9, 0.92], [0.98, 0.95, 0.9]],
    jakPink: [[1, 0.62, 0.72], [0.98, 0.7, 0.78], [0.95, 0.55, 0.68]], jakCoral: [[1, 0.56, 0.5], [1, 0.66, 0.6], [1, 0.97, 0.94]], jakDeep: [[0.86, 0.22, 0.4], [0.94, 0.38, 0.55]],
    lilyOrange: [[0.96, 0.36, 0.07], [1, 0.3, 0.05], [0.94, 0.42, 0.1]], lilyYellow: [[1, 0.84, 0.28], [1, 0.9, 0.4], [1, 0.78, 0.2]],
    azMagenta: [[0.92, 0.22, 0.6], [0.86, 0.18, 0.55]], azPink: [[1, 0.58, 0.72], [1, 0.66, 0.78]], azWhite: [[1, 0.98, 0.97], [0.99, 0.94, 0.96]],
  };
  const fbLeaf = (r, dark) => { const g = (0.82 + r() * 0.3) * (dark ? 0.72 : 1); const h = (r() - 0.5) * 0.12; return [g * (1 + h), g, g * (1 - h * 0.5)]; };
  /* 모란(mo) · 작약(jak): 잎 카드 덩어리 + 꽃(꽃잎 3겹) + 봉오리, 가끔 진 꽃 */
  function fbPeony(x, y, z, kind, pal, r, sc = 1) {
    const H = (kind === 'mo' ? 0.72 : 0.6) * sc * (0.88 + r() * 0.24), nl = kind === 'mo' ? 11 : 9;
    for (let i = 0; i < nl; i++) {
      const a = r() * Math.PI * 2, d = (0.06 + r() * 0.22) * sc, yy = y + (i < 4 ? 0.02 : H * (0.2 + r() * 0.42)), s = (0.34 + r() * 0.14) * sc;
      fbAdd('card', x + Math.cos(a) * d, yy, z + Math.sin(a) * d, r() * 6.3, Math.sin(a) * 0.3 + (r() - 0.5) * 0.3, -Math.cos(a) * 0.3 + (r() - 0.5) * 0.3, s, s * (0.62 + r() * 0.28), s, fbLeaf(r, i < 3), [4, 0.8, i > 5 ? 1 : 0, 0.03]);
    }
    let nb = kind === 'mo' ? 3 + ((r() * 3) | 0) : 2 + ((r() * 3) | 0);
    for (let i = 0; i < nb; i++) {
      if (FBX.low && i % 2 === 1) continue;
      const a = r() * Math.PI * 2, d = (0.04 + r() * 0.17) * sc, wilt = r() < 0.1, col = wilt ? fbMix(pal[0], [0.6, 0.44, 0.33], 0.6) : fbJit(pal[(r() * pal.length) | 0], r);
      const s = (kind === 'mo' ? 1.15 + r() * 0.3 : 0.95 + r() * 0.2) * sc * (wilt ? 0.8 : 1), t = 0.1 + d * 1.2 + (wilt ? 0.6 : 0);
      fbAdd('bloom', x + Math.cos(a) * d, y + H * (0.66 + r() * 0.2), z + Math.sin(a) * d, r() * 6.3, Math.sin(a) * t, -Math.cos(a) * t, s, s * (kind === 'mo' ? 0.85 : 1.15), s, col, [-1, 0, 0, 0.12]);
    }
    const nbud = 1 + ((r() * 2) | 0);
    for (let i = 0; i < nbud; i++) {
      const a = r() * Math.PI * 2, d = 0.1 + r() * 0.15, hh = y + H * (0.8 + r() * 0.25);
      fbAdd('card', x + Math.cos(a) * d, y + 0.05, z + Math.sin(a) * d, r() * 6.3, 0, 0, 0.012, hh - y - 0.05, 0.012, [0.78, 0.86, 0.6], [9, 0, 1, 0]);
      fbAdd('card', x + Math.cos(a) * d, hh - 0.01, z + Math.sin(a) * d, r() * 6.3, 0, 0, 0.045, 0.06, 0.045, fbMix(pal[0], [1, 1, 1], 0.35), [7, 0, 1, 0.08]);
    }
  }
  /* 철쭉: 둥글게 다듬은 관목. 잎 카드를 반타원 겉면에 붙이고 그 위에 꽃 카드 */
  function fbAzalea(x, y, z, rad, ht, pal, r) {
    for (let i = 0; i < 3; i++) fbAdd('card', x + (r() - 0.5) * rad * 0.4, y, z + (r() - 0.5) * rad * 0.4, r() * 6.3, 0, 0, rad * 1.5, ht * 0.95, rad * 1.5, fbLeaf(r, true), [5, 0.9, 0, 0.02]);
    const nL = Math.round((16 + 26 * rad * rad / 0.09) * (FBX.low ? 0.7 : 1));
    const surf = (vMax) => { const u = r() * Math.PI * 2, v = Math.acos(1 - r() * (1 - Math.cos(vMax))); const n = new T.Vector3(Math.sin(v) * Math.cos(u) / rad, Math.cos(v) / ht, Math.sin(v) * Math.sin(u) / rad).normalize(); return [x + rad * Math.sin(v) * Math.cos(u), y + ht * Math.cos(v), z + rad * Math.sin(v) * Math.sin(u), n, v]; };
    for (let i = 0; i < nL; i++) { const [px, py, pz, n, v] = surf(1.45); const s = 0.17 + r() * 0.08; fbAdd('card', px - n.x * 0.05, py - n.y * 0.05, pz - n.z * 0.05, r() * 6.3, 0, 0, s, s * 0.8, s, fbLeaf(r, v > 1.1), [5, 0.9, i % 3 === 2 ? 1 : 0, 0.03], n); }
    const nT = Math.round(nL * (FBX.low ? 0.55 : 0.9));
    for (let i = 0; i < nT; i++) { const [px, py, pz, n] = surf(1.25); const s = 1.9 + r() * 0.5; fbAdd('azf', px + n.x * 0.03, py + n.y * 0.03, pz + n.z * 0.03, r() * 6.3, 0, 0, s, s, s, fbJit(pal[(r() * pal.length) | 0], r, 0.14), [-1, 0, i % 4 === 3 ? 1 : 0, 0.1], n); }
  }
  /* 원추리: 아치형 잎 다발 + 꽃대 2~4개(꽃 1~2송이 + 봉오리) */
  function fbLily(x, y, z, pal, r, sc = 1) {
    const s = (0.85 + r() * 0.3) * sc; fbAdd('strap', x, y, z, r() * 6.3, 0, 0, s, s * (0.9 + r() * 0.2), s, fbLeaf(r, false), [-1, 0, 0, 0.03]);
    const ns = 1 + ((r() * 3) | 0);
    for (let i = 0; i < ns; i++) {
      const a = r() * Math.PI * 2, d = 0.04 + r() * 0.08, hx = x + Math.cos(a) * d, hz = z + Math.sin(a) * d, hh = (0.58 + r() * 0.2) * sc;
      fbAdd('card', hx, y, hz, r() * 6.3, 0, 0, 0.012, hh, 0.012, [0.72, 0.82, 0.55], [9, 0, 0, 0]);
      const nf = FBX.low ? 1 : 1 + ((r() * 2) | 0);
      for (let k = 0; k < nf; k++) { const b = a + (k ? 2.4 : 0) + (r() - 0.5) * 0.8, t = 0.7 + r() * 0.35; fbAdd('lily', hx + Math.cos(b) * 0.03, y + hh - k * 0.05, hz + Math.sin(b) * 0.03, r() * 6.3, Math.sin(b) * t, -Math.cos(b) * t, 1.3 + r() * 0.2, 1.3 + r() * 0.2, 1.3 + r() * 0.2, fbJit(pal[(r() * pal.length) | 0], r), [-1, 0, 0, 0.12]); }
      const b2 = a + 1.3; fbAdd('card', hx + Math.cos(b2) * 0.03, y + hh - 0.02, hz + Math.sin(b2) * 0.03, r() * 6.3, Math.sin(b2) * 0.5, -Math.cos(b2) * 0.5, 0.03, 0.09, 0.03, fbMix(pal[0], [0.55, 0.75, 0.35], 0.45), [7, 0, 1, 0.05]);
    }
  }
  /* 덮개식물(잔잎) 한 포기. over = 바깥으로 기울여 테두리 돌 위로 살짝 늘어지게 */
  function fbCover(x, y, z, s, r, det, ox = 0, oz = 0) {
    fbAdd('card', x, y - 0.01, z, r() * 6.3, oz * 0.35, -ox * 0.35, s, s * (0.35 + r() * 0.2), s, fbLeaf(r, false), [8, 1, det, 0.03]);
  }
  /* 화단 테두리 둘레에 덮개식물: 안쪽 끝에서 테두리 돌 윗면으로 조금 넘어오게 */
  function fbEdge(x0, x1, z0, z1, y, r, step = 0.42) {
    const run = (ax, a0, a1, fixed, out) => { for (let a = a0 + 0.2 + r() * 0.2; a < a1 - 0.15; a += step * (0.8 + r() * 0.5)) { if (r() < 0.25) continue; const s = 0.26 + r() * 0.14; const px = ax === 'x' ? a : fixed + out * (0.04 + r() * 0.05), pz = ax === 'x' ? fixed + out * (0.04 + r() * 0.05) : a; fbCover(px, y, pz, s, r, 1, ax === 'z' ? out : 0, ax === 'x' ? out : 0); } };
    run('x', x0, x1, z1, -1); run('x', x0, x1, z0, 1); run('z', z0, z1, x0, 1); run('z', z0, z1, x1, -1);
  }
  /* 한 줄(드리프트)에 같은 종 무리 심기 */
  function fbRow(sp, x0, x1, z, y, pal, r, gap, jz = 0.08, skip) {
    for (let x = x0 + gap * (0.35 + r() * 0.3); x < x1 - gap * 0.3; x += gap * (0.85 + r() * 0.3)) {
      if (skip && skip(x)) continue; const zz = z + (r() - 0.5) * jz * 2;
      if (sp === 'mo' || sp === 'jak') fbPeony(x, y, zz, sp, pal, r);
      else if (sp === 'lily') fbLily(x, y, zz, pal, r);
      else if (sp === 'az') fbAzalea(x, y, zz, 0.28 + r() * 0.06, 0.28 + r() * 0.08, pal, r);
      else fbCover(x, y, zz, 0.36 + r() * 0.12, r, 0);
    }
  }
  /* 장대석 화단(마당 추모 화단). plan = [뒷줄 종, 색], [가운데 종, 색], [앞줄 종, 색] */
  function fbBed(x, z, w, d, h, plan, seed, frames) {
    const r = fbRng(seed), m = FBX.gran || (FBX.gran = fbMB()), t = 0.3, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
    fbWall(m, r, 'x', x0, x1, z1 - t, z1, 0, h, 1); fbWall(m, r, 'x', x0, x1, z0, z0 + t, 0, h, -1);
    fbWall(m, r, 'z', z0 + t + 0.006, z1 - t - 0.006, x0, x0 + t, 0, h, -1); fbWall(m, r, 'z', z0 + t + 0.006, z1 - t - 0.006, x1 - t, x1, 0, h, 1);
    const ys = h - 0.065, ix0 = x0 + t, ix1 = x1 - t, iz0 = z0 + t, iz1 = z1 - t;
    fbSoil(ix0 - 0.01, ix1 + 0.01, iz0 - 0.01, iz1 + 0.01, ys, r);
    const fx = (frames || []).map((f) => x + f), nearF = (px) => fx.some((f) => Math.abs(px - f) < 0.5);
    const [B, Mi, Fr] = plan;
    fbRow(B[0], ix0, ix1, iz0 + 0.3, ys, B[1], r, B[0] === 'lily' ? 0.48 : 0.56, 0.06);
    fbRow(Mi[0], ix0, ix1, (iz0 + iz1) / 2 - 0.05, ys, Mi[1], r, 0.62, 0.06, frames ? nearF : null);
    if (frames) for (const f of fx) for (let k = -1; k <= 1; k++) fbCover(f + k * 0.26, ys, (iz0 + iz1) / 2 + 0.1 + r() * 0.12, 0.3 + r() * 0.1, r, 0);
    fbRow(Fr[0], ix0, ix1, iz1 - 0.27, ys, Fr[1], r, Fr[0] === 'az' ? 0.68 : 0.5, 0.04);
    for (let i = 0; i < 26; i++) fbCover(ix0 + 0.15 + r() * (ix1 - ix0 - 0.3), ys, iz0 + 0.15 + r() * (iz1 - iz0 - 0.3), 0.24 + r() * 0.14, r, 1);
    fbEdge(ix0, ix1, iz0, iz1, ys + 0.05, r);
  }
  /* 월대 위 돌 화분: 받침 · 몸통(돋을새김 테) · 테두리 돌 4장 + 모란 */
  function fbPlanter(x, y, z, pal, seed, sx0 = -1) {
    const r = fbRng(seed), m = FBX.gran || (FBX.gran = fbMB()), tn = [0.97, 0.95, 0.91], uo = () => [r() * 3, r() * 3];
    fbBox(m, x - 0.68, x + 0.68, y, y + 0.1, z - 0.68, z + 0.68, [0.9, 0.88, 0.85], 0.85, uo(), true);
    fbBox(m, x - 0.62, x + 0.62, y + 0.1, y + 0.5, z - 0.62, z + 0.62, tn, 0.85, uo(), false);
    fbBox(m, x - 0.67, x + 0.67, y + 0.5, y + 0.6, z + 0.57, z + 0.67, tn, 0.85, uo(), false); fbBox(m, x - 0.67, x + 0.67, y + 0.5, y + 0.6, z - 0.67, z - 0.57, tn, 0.85, uo(), false);
    fbBox(m, x - 0.67, x - 0.57, y + 0.5, y + 0.6, z - 0.567, z + 0.567, tn, 0.85, uo(), false); fbBox(m, x + 0.57, x + 0.67, y + 0.5, y + 0.6, z - 0.567, z + 0.567, tn, 0.85, uo(), false);
    /* 네 면 돋을새김 테 (1.2cm 돋움) */
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const o = 0.62, e = 0.012, A = 0.5, B = 0.465, y0 = y + 0.15, y1 = y + 0.45;
      const strip = (a0, a1, b0, b1) => { if (nz) fbBox(m, x + a0, x + a1, b0, b1, nz > 0 ? z + o : z - o - e, nz > 0 ? z + o + e : z - o, [1, 0.98, 0.95], 0.85, uo(), false); else fbBox(m, nx > 0 ? x + o : x - o - e, nx > 0 ? x + o + e : x - o, b0, b1, z + a0, z + a1, [1, 0.98, 0.95], 0.85, uo(), false); };
      strip(-A, A, y1 - 0.035, y1); strip(-A, A, y0, y0 + 0.035); strip(-A, -B, y0 + 0.038, y1 - 0.038); strip(B, A, y0 + 0.038, y1 - 0.038);
    }
    const ys = y + 0.545; fbSoil(x - 0.58, x + 0.58, z - 0.58, z + 0.58, ys, r);
    fbPeony(x - 0.12, ys, z - 0.14, 'mo', pal, r, 0.9); fbPeony(x + 0.2, ys, z - 0.05, 'mo', pal, r, 0.8);
    for (const [dx, dz] of [[-0.3, 0.3], [0.05, 0.36], [0.36, 0.3], [-0.36, -0.3]]) fbAzalea(x + dx, ys, z + dz, 0.2, 0.2, sx0 < 0 ? FBC.azMagenta : FBC.azWhite, r);
    for (let i = 0; i < 4; i++) fbCover(x + (r() - 0.5) * 0.8, ys, z + (r() - 0.5) * 0.8, 0.3, r, 1);
    fbEdge(x - 0.57, x + 0.57, z - 0.57, z + 0.57, ys + 0.05, r, 0.34);
  }
  /* 화계(계단식 화단): 정전 뒤 북쪽 담장 앞, 장대석 3단. 단마다 같은 종 무리 2~3개씩 */
  function fbHwagye() {
    const r = fbRng(77031), m = FBX.gran || (FBX.gran = fbMB()), X = 6, zB = -49.6, t = 0.28;
    const zF = [-47.0, -47.85, -48.7], H = [0.42, 0.84, 1.26];
    const plan = [[['az', FBC.azMagenta], ['cover'], ['az', FBC.azWhite], ['az', FBC.azPink], ['cover'], ['az', FBC.azMagenta]],
      [['jak', FBC.jakPink], ['lily', FBC.lilyYellow], ['jak', FBC.jakCoral], ['lily', FBC.lilyOrange], ['jak', FBC.jakDeep]],
      [['mo', FBC.moRed], ['lily', FBC.lilyOrange], ['mo', FBC.moWhite], ['lily', FBC.lilyOrange], ['mo', FBC.moPink]]];
    for (let i = 0; i < 3; i++) {
      fbWall(m, r, 'x', -X, X, zF[i] - t, zF[i], 0, H[i], 1);
      const zBack = i < 2 ? zF[i + 1] + 0.006 : zB;
      fbWall(m, r, 'z', zBack, zF[i] - t - 0.006, -X, -X + t, 0, H[i], -1); fbWall(m, r, 'z', zBack, zF[i] - t - 0.006, X - t, X, 0, H[i], 1);
      const ys = H[i] - 0.065, s0 = i < 2 ? zF[i + 1] - 0.01 : zB, s1 = zF[i] - t + 0.01;
      fbSoil(-X + t - 0.01, X - t + 0.01, s0, s1, ys, r);
      const zc = (s0 + s1) / 2, P2 = plan[i], seg = (2 * (X - t)) / P2.length;
      P2.forEach(([sp, pal], k) => { const a0 = -X + t + k * seg, a1 = a0 + seg; if (sp === 'cover') fbRow('cover', a0, a1, zc, ys, null, r, 0.32, 0.12); else fbRow(sp, a0, a1, zc, ys, pal, r, sp === 'az' ? 0.62 : sp === 'lily' ? 0.5 : 0.66, 0.05); });
      for (let k = 0; k < 14; k++) fbCover(-X + t + 0.2 + r() * (2 * (X - t) - 0.4), ys, s0 + 0.12 + r() * (s1 - s0 - 0.24), 0.24 + r() * 0.12, r, 1);
      fbEdge(-X + t, X - t, s0, s1, ys + 0.05, r);
    }
    addBox(-X - 0.03, X + 0.03, zB, zF[0] + 0.03);
  }
  /* 꽃·잎 아틀라스 (4×4 칸): 0 꽃잎 · 1 꽃술 · 2 철쭉꽃 · 3 원추리 꽃잎 · 4 작약잎 · 5 철쭉잎 · 6 원추리 잎 · 7 봉오리 · 8 덮개식물 · 9 줄기 */
  function fbAtlas(sz) {
    const cv = document.createElement('canvas'); cv.width = cv.height = sz; const g = cv.getContext('2d'), C = sz / 4, r = fbRng(9127);
    const cell = (k, fn) => { g.save(); g.translate((k % 4) * C, Math.floor(k / 4) * C); g.scale(C / 256, C / 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); fn(); g.restore(); };
    const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
    cell(0, () => {
      g.beginPath(); g.moveTo(128, 252); g.bezierCurveTo(72, 222, 14, 128, 26, 60);
      for (let i = 0; i < 7; i++) { const x0 = 26 + i * 29.4, x1 = x0 + 29.4; g.quadraticCurveTo((x0 + x1) / 2, 20 + (i % 2) * 8 + r() * 6, x1, 36 + r() * 8 - (i === 6 ? -20 : 0)); }
      g.bezierCurveTo(242, 128, 184, 222, 128, 252); g.closePath();
      const lg = g.createLinearGradient(0, 252, 0, 10); lg.addColorStop(0, 'rgb(214,200,192)'); lg.addColorStop(0.35, 'rgb(244,238,234)'); lg.addColorStop(1, 'rgb(255,253,252)'); g.fillStyle = lg; g.fill();
      g.save(); g.clip(); g.lineWidth = 1.4;
      for (let k = -8; k <= 8; k++) { g.strokeStyle = `rgba(150,110,115,${0.1 + r() * 0.08})`; g.beginPath(); g.moveTo(128, 250); g.quadraticCurveTo(128 + k * 9, 150, 128 + k * 15 + (r() - 0.5) * 8, 10); g.stroke(); }
      for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '120,90,95'},0.06)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
      const rg = g.createRadialGradient(128, 30, 10, 128, 60, 140); rg.addColorStop(0, 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
      g.restore(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2; g.stroke();
    });
    cell(1, () => {
      for (let i = 0; i < 150; i++) { const a = r() * Math.PI * 2, r0 = 22 + r() * 6, r1 = 50 + r() * 50, x1 = 128 + Math.cos(a) * r1, y1 = 128 + Math.sin(a) * r1; g.strokeStyle = hsl(44 + r() * 10, 70, 58 + r() * 12); g.lineWidth = 2.2; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = hsl(46 + r() * 8, 88, 55 + r() * 15); g.beginPath(); g.ellipse(x1, y1, 4.5, 3, a, 0, 7); g.fill(); }
      for (let i = 0; i < 5; i++) { const a = i * 1.257; g.fillStyle = hsl(85, 35, 62); g.beginPath(); g.ellipse(128 + Math.cos(a) * 11, 128 + Math.sin(a) * 11, 11, 8, a, 0, 7); g.fill(); g.fillStyle = hsl(345, 55, 60); g.beginPath(); g.arc(128 + Math.cos(a) * 14, 128 + Math.sin(a) * 14, 3, 0, 7); g.fill(); }
    });
    cell(2, () => {
      const one = (cx, cy, R, rot) => {
        for (let j = 0; j < 5; j++) { const a = rot + j * 1.2566 - Math.PI / 2; g.save(); g.translate(cx + Math.cos(a) * R * 0.48, cy + Math.sin(a) * R * 0.48); g.rotate(a + Math.PI / 2); const lg = g.createRadialGradient(0, R * 0.25, 2, 0, 0, R * 0.62); lg.addColorStop(0, 'rgb(205,188,196)'); lg.addColorStop(0.6, 'rgb(246,240,243)'); lg.addColorStop(1, 'rgb(255,255,255)'); g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, R * 0.42, R * 0.56, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,105,120,0.55)'; g.lineWidth = 1.6; g.stroke();
          g.strokeStyle = 'rgba(170,140,150,0.25)'; g.beginPath(); g.moveTo(0, R * 0.45); g.lineTo(0, -R * 0.45); g.stroke();
          if (j === 0) for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(110,30,55,0.55)'; g.beginPath(); g.arc((r() - 0.5) * R * 0.4, R * 0.1 + r() * R * 0.3, 1.6 + r() * 1.6, 0, 7); g.fill(); }
          g.restore(); }
        const cg = g.createRadialGradient(cx, cy, 1, cx, cy, R * 0.3); cg.addColorStop(0, 'rgba(160,120,130,0.8)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, R * 0.3, 0, 7); g.fill();
        for (let k = 0; k < 7; k++) { const a = rot - Math.PI / 2 + (k - 3) * 0.18, L = R * (0.75 + r() * 0.25); g.strokeStyle = 'rgba(235,225,228,0.95)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.6, cy + Math.sin(a) * L * 0.6 + 6, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.stroke(); g.fillStyle = 'rgb(105,60,55)'; g.beginPath(); g.arc(cx + Math.cos(a) * L, cy + Math.sin(a) * L, 2.2, 0, 7); g.fill(); }
      };
      one(84, 160, 64, 0.2); one(172, 168, 58, -0.4); one(128, 92, 66, 0.05);
    });
    cell(3, () => {
      g.beginPath(); g.moveTo(128, 254); g.bezierCurveTo(94, 200, 62, 110, 96, 36); g.quadraticCurveTo(128, -6, 160, 36); g.bezierCurveTo(194, 110, 162, 200, 128, 254); g.closePath();
      const lg = g.createLinearGradient(0, 254, 0, 0); lg.addColorStop(0, 'rgb(214,222,120)'); lg.addColorStop(0.28, 'rgb(250,238,170)'); lg.addColorStop(0.5, 'rgb(255,240,205)'); lg.addColorStop(1, 'rgb(250,226,190)'); g.fillStyle = lg; g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,235,0.75)'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 250); g.lineTo(128, 18); g.stroke();
      for (let k = -5; k <= 5; k++) { if (!k) continue; g.strokeStyle = 'rgba(170,110,70,0.13)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(128 + k * 2, 250); g.quadraticCurveTo(128 + k * 9, 120, 128 + k * 6, 20); g.stroke(); }
      const eg = g.createRadialGradient(128, 160, 20, 128, 140, 120); eg.addColorStop(0.6, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(120,60,30,0.28)'); g.fillStyle = eg; g.fillRect(0, 0, 256, 256); g.restore();
    });
    cell(4, () => {
      const leaf = (x, y, a, L, W, h, l) => { g.save(); g.translate(x, y); g.rotate(a); const lg = g.createLinearGradient(0, 0, 0, -L); lg.addColorStop(0, hsl(h, 38, l - 6)); lg.addColorStop(1, hsl(h + 6, 42, l + 6)); g.fillStyle = lg; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-W, -L * 0.25, -W * 0.9, -L * 0.75, 0, -L); g.bezierCurveTo(W * 0.9, -L * 0.75, W, -L * 0.25, 0, 0); g.fill(); g.strokeStyle = hsl(h + 10, 35, l + 16, 0.7); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -L * 0.92); g.stroke(); for (let k = 1; k < 5; k++) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -L * k / 5.5); g.lineTo(-W * 0.6, -L * k / 5.5 - 10); g.moveTo(0, -L * k / 5.5); g.lineTo(W * 0.6, -L * k / 5.5 - 10); g.stroke(); } g.restore(); };
      for (const [bx, by, ba] of [[128, 256, 0], [128, 256, -0.75], [128, 256, 0.75], [128, 256, -1.3], [128, 256, 1.3]]) {
        const ex = bx + Math.sin(ba) * 70, ey = by - Math.cos(ba) * 70; g.strokeStyle = 'rgb(96,70,48)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke();
        for (const da of [-0.55, 0, 0.55]) leaf(ex, ey, ba + da + (r() - 0.5) * 0.2, 60 + r() * 34, 17 + r() * 8, 100 + r() * 22, 24 + r() * 10);
      }
    });
    cell(5, () => {
      for (let n = 0; n < 7; n++) { const cx = 30 + r() * 196, cy = 40 + r() * 190; for (let j = 0; j < 8; j++) { const a = j * 0.785 + r() * 0.3, L = 34 + r() * 16; g.save(); g.translate(cx, cy); g.rotate(a); const l = 18 + r() * 14; g.fillStyle = hsl(95 + r() * 25, 42, l); g.beginPath(); g.ellipse(0, -L / 2, L * 0.24, L / 2, 0, 0, 7); g.fill(); g.strokeStyle = hsl(90, 30, l + 18, 0.45); g.lineWidth = 1; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -L + 3); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(-L * 0.08, -L * 0.55, L * 0.08, L * 0.3, 0, 0, 7); g.fill(); g.restore(); } }
    });
    cell(6, () => {
      const lg = g.createLinearGradient(0, 256, 0, 0); lg.addColorStop(0, 'rgb(48,74,32)'); lg.addColorStop(0.5, 'rgb(84,128,56)'); lg.addColorStop(0.9, 'rgb(104,146,64)'); lg.addColorStop(1, 'rgb(150,150,78)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 256);
      const sg2 = g.createLinearGradient(0, 0, 256, 0); sg2.addColorStop(0, 'rgba(0,0,0,0.35)'); sg2.addColorStop(0.46, 'rgba(255,255,255,0.08)'); sg2.addColorStop(0.5, 'rgba(0,0,0,0.3)'); sg2.addColorStop(0.54, 'rgba(255,255,255,0.1)'); sg2.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = sg2; g.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 14; k++) { g.strokeStyle = 'rgba(30,50,20,0.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(18 + k * 16, 0); g.lineTo(18 + k * 16, 256); g.stroke(); }
    });
    cell(7, () => {
      g.beginPath(); g.moveTo(128, 250); g.bezierCurveTo(56, 200, 66, 76, 128, 16); g.bezierCurveTo(190, 76, 200, 200, 128, 250); g.closePath(); const lg = g.createRadialGradient(110, 90, 10, 128, 130, 130); lg.addColorStop(0, 'rgb(255,250,250)'); lg.addColorStop(1, 'rgb(215,200,200)'); g.fillStyle = lg; g.fill();
      for (const [dx, h] of [[-40, 130], [0, 150], [40, 125]]) { g.fillStyle = 'rgb(78,112,50)'; g.beginPath(); g.moveTo(128 + dx * 0.4 - 30, 252); g.quadraticCurveTo(128 + dx - 10, 252 - h * 0.6, 128 + dx * 0.6, 252 - h); g.quadraticCurveTo(128 + dx + 22, 252 - h * 0.5, 128 + dx * 0.4 + 30, 252); g.fill(); }
    });
    cell(8, () => {
      for (let i = 0; i < 230; i++) { const y = 256 - Math.pow(r(), 0.7) * 200, x = 128 + (r() - 0.5) * 236 * (0.45 + 0.55 * (y / 256)), R = 7 + r() * 9, l = 22 + r() * 18; g.fillStyle = hsl(92 + r() * 30, 40 + r() * 15, l); g.beginPath(); g.ellipse(x, y, R, R * 0.7, r() * 3, 0, 7); g.fill(); g.strokeStyle = hsl(95, 30, l + 15, 0.4); g.lineWidth = 0.8; g.stroke(); }
      for (let i = 0; i < 14; i++) { const x = 30 + r() * 196, y = 80 + r() * 150; g.fillStyle = 'rgba(250,248,240,0.95)'; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(x + Math.cos(j * 1.57) * 3, y + Math.sin(j * 1.57) * 3, 2.6, 0, 7); g.fill(); } g.fillStyle = 'rgb(230,200,90)'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    });
    cell(10, () => {
      g.beginPath(); g.moveTo(128, 252); g.bezierCurveTo(100, 230, 34, 150, 40, 84); g.bezierCurveTo(44, 24, 110, 10, 128, 30); g.bezierCurveTo(146, 10, 212, 24, 216, 84); g.bezierCurveTo(222, 150, 156, 230, 128, 252); g.closePath();
      const lg = g.createLinearGradient(0, 252, 0, 0); lg.addColorStop(0, 'rgb(196,170,182)'); lg.addColorStop(0.35, 'rgb(240,230,235)'); lg.addColorStop(1, 'rgb(255,253,254)'); g.fillStyle = lg; g.fill();
      g.save(); g.clip(); for (let k = -4; k <= 4; k++) { g.strokeStyle = 'rgba(150,105,125,0.16)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(128, 250); g.quadraticCurveTo(128 + k * 12, 140, 128 + k * 20, 20); g.stroke(); }
      for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(120,30,60,${0.35 + r() * 0.3})`; g.beginPath(); g.arc(128 + (r() - 0.5) * 70, 150 + r() * 70, 2 + r() * 2.5, 0, 7); g.fill(); } g.restore();
      g.strokeStyle = 'rgba(150,110,125,0.5)'; g.lineWidth = 1.5; g.stroke();
    });
    cell(9, () => { const lg = g.createLinearGradient(0, 0, 256, 0); lg.addColorStop(0, 'rgb(46,70,30)'); lg.addColorStop(0.5, 'rgb(104,136,64)'); lg.addColorStop(1, 'rgb(46,70,30)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 256); });
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.generateMipmaps = true; return tx;
  }
  /* 장대석(화강암) 256 · 바크 멀칭 흙 512: 이음매 없이 반복 */
  function fbTileTex(sz, paint) { const cv = document.createElement('canvas'); cv.width = cv.height = sz; const g = cv.getContext('2d'); const wrap = (x, y, R, fn) => { for (const ox of [-sz, 0, sz]) for (const oy of [-sz, 0, sz]) if (x + ox > -R && x + ox < sz + R && y + oy > -R && y + oy < sz + R) fn(x + ox, y + oy); }; paint(g, wrap, fbRng(sz * 31 + 7)); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; return tx; }
  const fbGranite = () => fbTileTex(256, (g, wrap, r) => {
    g.fillStyle = 'rgb(204,199,190)'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 10; i++) { const x = r() * 256, y = r() * 256, R = 40 + r() * 60; wrap(x, y, R, (X, Y) => { const rg = g.createRadialGradient(X, Y, 0, X, Y, R); rg.addColorStop(0, `rgba(${r() < 0.5 ? '120,112,96' : '230,226,218'},0.2)`); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(X - R, Y - R, R * 2, R * 2); }); }
    for (let i = 0; i < 5200; i++) { const x = r() * 256, y = r() * 256, v = r(); g.fillStyle = v < 0.22 ? `rgba(70,66,62,${0.18 + r() * 0.22})` : v < 0.32 ? `rgba(196,170,155,${0.25 + r() * 0.2})` : `rgba(${225 + r() * 25},${222 + r() * 25},${216 + r() * 25},${0.15 + r() * 0.25})`; const s = 0.7 + r() * 1.3; g.fillRect(x, y, s, s); }
    for (let i = 0; i < 70; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = 'rgba(70,64,56,0.06)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y + 6); g.stroke(); }
  });
  const fbSoilTex = () => fbTileTex(512, (g, wrap, r) => {
    g.fillStyle = 'rgb(58,42,30)'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24000; i++) { const l = 14 + r() * 26; g.fillStyle = `hsla(${22 + r() * 14},${25 + r() * 20}%,${l}%,0.7)`; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
    for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512, R = 40 + r() * 70; wrap(x, y, R, (X, Y) => { const rg = g.createRadialGradient(X, Y, 0, X, Y, R); rg.addColorStop(0, 'rgba(18,12,8,0.32)'); rg.addColorStop(1, 'rgba(18,12,8,0)'); g.fillStyle = rg; g.fillRect(X - R, Y - R, R * 2, R * 2); }); }
    for (let i = 0; i < 620; i++) { const x = r() * 512, y = r() * 512, R = 5 + r() * 13, a = r() * 3.14, k = 4 + ((r() * 3) | 0), l = 18 + r() * 22, pts = []; for (let j = 0; j < k; j++) { const b = a + j * 6.283 / k + (r() - 0.5) * 0.6, rr = R * (j % 2 ? 0.45 + r() * 0.25 : 0.8 + r() * 0.4); pts.push([Math.cos(b) * rr, Math.sin(b) * rr * 0.6]); }
      wrap(x, y, R, (X, Y) => { g.fillStyle = `hsl(${20 + r() * 12},${30 + r() * 18}%,${l}%)`; g.beginPath(); pts.forEach(([px, py], j) => (j ? g.lineTo(X + px, Y + py) : g.moveTo(X + px, Y + py))); g.closePath(); g.fill(); g.strokeStyle = `hsla(28,30%,${l + 12}%,0.5)`; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(10,6,4,0.4)'; g.beginPath(); g.moveTo(X + pts[0][0], Y + pts[0][1] + 1.5); g.lineTo(X + pts[1][0], Y + pts[1][1] + 1.5); g.stroke(); }); }
    for (let i = 0; i < 60; i++) { const x = r() * 512, y = r() * 512, R = 2 + r() * 4; wrap(x, y, R, (X, Y) => { g.fillStyle = `hsl(30,8%,${38 + r() * 20}%)`; g.beginPath(); g.ellipse(X, Y, R, R * 0.75, r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(X - R * 0.3, Y - R * 0.3, R * 0.35, 0, 7); g.fill(); }); }
  });
  /* 식물 모델: 꽃잎 격자 하나 (s 가로 0~1, t 길이 0~1) */
  const fbCU = (cell, s, t) => [((cell % 4) + 0.03 + 0.94 * s) / 4, (3 - Math.floor(cell / 4) + 0.03 + 0.94 * t) / 4];
  function fbGeo(build, upBias) {
    const G = { p: [], u: [], c: [], tp: [], w: [], k: [], ix: [] };
    const grid = (ns, nt, f) => { const b = G.p.length / 3; for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) { const v = f(i / ns, j / nt); G.p.push(v[0], v[1], v[2]); G.u.push(v[3], v[4]); G.c.push(v[5], v[5], v[5]); G.tp.push(v[6] || 0); G.w.push(v[7] || 0); G.k.push(v[8] || 0); } for (let j = 0; j < nt; j++) for (let i = 0; i < ns; i++) { const a = b + j * (ns + 1) + i, c = a + ns + 1; G.ix.push(a, a + 1, c, a + 1, c + 1, c); } };
    build(grid);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(G.p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(G.u, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(G.c, 3));
    geo.setAttribute('aTop', new T.Float32BufferAttribute(G.tp, 1)); geo.setAttribute('aW', new T.Float32BufferAttribute(G.w, 1)); geo.setAttribute('aKeep', new T.Float32BufferAttribute(G.k, 1)); geo.setIndex(G.ix); geo.computeVertexNormals();
    const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) { let x = n.getX(i), y = n.getY(i), z = n.getZ(i); if (y < 0) { x = -x; y = -y; z = -z; } x *= 1 - upBias; z *= 1 - upBias; y = y * (1 - upBias) + upBias; const l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); }
    return geo;
  }
  /* 모란·작약 꽃: 꽃잎 3겹(6 · 8 · 10장, 안쪽은 오므리고 바깥은 벌어지며 끝이 살짝 뒤로 말림) + 꽃술 + 줄기 */
  const fbBloomGeo = () => fbGeo((grid) => {
    const rr = fbRng(5511), rings = [[5, 0.032, 0.035, 0.1, 0.01, 0.03, 0.003, 0.7], [6, 0.046, 0.046, 0.22, 0.014, 0.016, 0.006, 0.8], [8, 0.064, 0.058, 0.45, 0.016, 0.006, 0.012, 0.88], [10, 0.085, 0.072, 0.8, 0.014, 0, 0.02, 0.94]];
    rings.forEach(([n, len0, wid, tilt, cup, y0, r0, sh], ri) => { for (let p = 0; p < n; p++) {
      const a = (p + ri * 0.5) * 6.283 / n + (rr() - 0.5) * 0.25, len = len0 * (0.88 + rr() * 0.24), dx = Math.cos(a), dz = Math.sin(a), tl = tilt + (rr() - 0.5) * 0.2;
      grid(2, 2, (s, t) => { const ph = tl + 0.35 * t * t, rad = r0 + len * t * Math.sin(ph), up = y0 + len * t * Math.cos(ph), wp = (0.5 + 0.5 * Math.sin(Math.min(1, t * 1.2) * 1.5708)) * wid, off = (s - 0.5) * wp, c2 = cup * (2 * s - 1) * (2 * s - 1) * (0.3 + t);
        const x = dx * rad - dz * off - dx * Math.cos(ph) * c2, y = up + Math.sin(ph) * c2, z = dz * rad + dx * off - dz * Math.cos(ph) * c2; const uv = fbCU(0, s, t); return [x, y, z, uv[0], uv[1], sh * (0.8 + 0.2 * t), 0, 1, 0]; });
    } });
    grid(1, 1, (s, t) => { const uv = fbCU(1, s, t); return [(s - 0.5) * 0.06, 0.024, (0.5 - t) * 0.06, uv[0], uv[1], 1, 0, 1, 1]; });
    for (const a of [0, 1.5708]) grid(1, 2, (s, t) => { const uv = fbCU(9, s, t); return [Math.cos(a) * (s - 0.5) * 0.012, -0.5 + 0.5 * t, Math.sin(a) * (s - 0.5) * 0.012, uv[0], uv[1], 0.7 + 0.3 * t, 0, t, 0]; });
  }, 0.45);
  /* 원추리 꽃: 꽃잎 6장 나팔꼴, 끝이 뒤로 젖혀짐 */
  const fbLilyGeo = () => fbGeo((grid) => {
    for (let p = 0; p < 6; p++) { const a = p * 1.0472, inner = p % 2, len = inner ? 0.078 : 0.084, wid = inner ? 0.05 : 0.04, dx = Math.cos(a), dz = Math.sin(a);
      grid(2, 3, (s, t) => { const ph = 0.32 + 1.05 * t * t, rad = 0.004 + len * t * Math.sin(ph) * 0.9 + len * 0.1 * t, up = len * t * Math.cos(ph) * 0.95, wp = wid * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.4) * 1.5708)) * (1 - 0.6 * t * t * t), off = (s - 0.5) * wp, c2 = 0.008 * (2 * s - 1) * (2 * s - 1);
        const x = dx * rad - dz * off - dx * c2, y = up + c2 * 0.6, z = dz * rad + dx * off - dz * c2; const uv = fbCU(3, s, t); return [x, y, z, uv[0], uv[1], 0.8 + 0.2 * t, 0, 1, 0]; }); }
  }, 0.4);
  /* 원추리 잎 다발: 띠 잎 9장, 가운데 골이 접힌 채 바깥으로 아치 */
  const fbStrapGeo = () => fbGeo((grid) => {
    const rr = fbRng(8801);
    for (let k = 0; k < 12; k++) { const a = k * 0.524 + (rr() - 0.5) * 0.4, L = 0.45 + rr() * 0.3, th0 = 0.15 + rr() * 0.25, bend = 1.0 + rr() * 0.6, W = 0.034, dx = Math.cos(a), dz = Math.sin(a);
      const pts = [[0.015, 0]]; for (let i = 1; i <= 5; i++) { const t = i / 5, th = th0 + bend * Math.pow(t, 1.6), prev = pts[i - 1]; pts.push([prev[0] + Math.sin(th) * L / 5, prev[1] + Math.cos(th) * L / 5]); }
      grid(2, 5, (s, t) => { const i = Math.round(t * 5), [rad, up] = pts[i], w = W * (t < 0.8 ? 1 - 0.25 * t : (1 - t) * 4 * 0.8), off = (s - 0.5) * w, keel = (1 - Math.abs(2 * s - 1)) * 0.006; const uv = fbCU(6, 0.1 + 0.8 * s, t); return [dx * rad - dz * off, up - keel, dz * rad + dx * off, uv[0], uv[1], 0.55 + 0.45 * Math.min(1, t * 2.5), 0, t * t, 0]; }); }
  }, 0.55);
  /* 철쭉 꽃 한 송이 묶음: 깔때기꼴 꽃 3송이(꽃잎 5장씩) */
  const fbAzfGeo = () => fbGeo((grid) => {
    const rr = fbRng(4421);
    for (let f = 0; f < 3; f++) { const fa = f * 2.094 + 0.3, tl = 0.55, ax = [Math.sin(tl) * Math.cos(fa), Math.cos(tl), Math.sin(tl) * Math.sin(fa)], o = [ax[0] * 0.018, ax[1] * 0.012, ax[2] * 0.018];
      let e1 = [ax[2], 0, -ax[0]]; const l1 = Math.hypot(...e1); e1 = e1.map((q) => q / l1); const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
      for (let k = 0; k < 5; k++) { const pa = k * 1.2566 + rr() * 0.2, c = Math.cos(pa), s0 = Math.sin(pa), dO = [e1[0] * c + e2[0] * s0, e1[1] * c + e2[1] * s0, e1[2] * c + e2[2] * s0], sd = [-e1[0] * s0 + e2[0] * c, -e1[1] * s0 + e2[1] * c, -e1[2] * s0 + e2[2] * c], L = 0.03, W = 0.028, ph = 0.85 + rr() * 0.15;
        grid(1, 1, (s, t) => { const rad = 0.003 + L * t * Math.sin(ph), up = L * t * Math.cos(ph), w = W * (0.3 + 0.7 * t), off = (s - 0.5) * w, uv = fbCU(10, s, t); return [o[0] + dO[0] * rad + ax[0] * up + sd[0] * off, o[1] + dO[1] * rad + ax[1] * up + sd[1] * off, o[2] + dO[2] * rad + ax[2] * up + sd[2] * off, uv[0], uv[1], 0.8 + 0.2 * t, 0, 1, 0]; }); } }
  }, 0.5);
  /* 잎·꽃 카드: 세로판 3장(60°씩) + 윗면 판 1장 — 칸은 인스턴스마다 고름 */
  const fbCardGeo = () => fbGeo((grid) => {
    for (let k = 0; k < 3; k++) { const a = k * 1.0472, dx = Math.cos(a), dz = Math.sin(a); grid(1, 1, (s, t) => [dx * (s - 0.5), t, dz * (s - 0.5), s, t, 0.6 + 0.4 * t, 0, t * t, 0]); }
    grid(1, 1, (s, t) => [s - 0.5, 0.55, 0.5 - t, s, t, 0.96, 1, 0.3, 0]);
  }, 0.7);
  function fbMat(map) {
    const m = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78, metalness: 0, alphaTest: 0.45, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = FBX.uTime; sh.uniforms.uFar = { value: FBX.low ? 16 : 26 };
      sh.vertexShader = 'attribute vec4 iCfg;\nattribute float aTop;\nattribute float aW;\nattribute float aKeep;\nuniform float uTime;\nuniform float uFar;\nvarying float vGlow;\n' + sh.vertexShader
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nif (iCfg.x >= 0.0) { vMapUv = (vMapUv * 0.94 + 0.03 + vec2(mod(iCfg.x, 4.0), 3.0 - floor(iCfg.x / 4.0))) * 0.25; }\n#endif')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix(vColor.rgb, color.rgb, aKeep);\nvGlow = iCfg.w;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (iCfg.y > 1.5) { if (aTop < 0.5) transformed *= 0.0; else transformed.xz *= iCfg.y - 1.0; } else if (aTop > 0.5) transformed.xz *= iCfg.y;\n{ vec3 ip = (modelMatrix * instanceMatrix[3]).xyz; float ph = uTime * 1.7 + ip.x * 0.9 + ip.z * 0.7; transformed.x += sin(ph) * 0.03 * aW; transformed.z += cos(ph * 0.83) * 0.022 * aW; if (iCfg.z > 0.5 && distance(ip, cameraPosition) > uFar) transformed *= 0.0; }');
      sh.fragmentShader = 'varying float vGlow;\n' + sh.fragmentShader
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow;');
    };
    m.customProgramCacheKey = () => 'fbPlant1';
    return m;
  }
  /* 모은 화단을 한 번에 메시로: 장대석 1 · 흙 1 · 식물 4 (모두 합쳐 draw call 6) */
  function fbFinish() {
    const grp = new T.Group(); grp.name = 'flowerbeds-real'; scene.add(grp);
    const mk = (mb, mat, cast) => { if (!mb || !mb.p.length) return null; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(mb.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(mb.n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(mb.u, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(mb.c, 3)); geo.setIndex(mb.ix); const me = new T.Mesh(geo, mat); me.castShadow = cast; me.receiveShadow = true; grp.add(me); return me; };
    mk(FBX.gran, new T.MeshStandardMaterial({ map: fbGranite(), vertexColors: true, roughness: 0.9, metalness: 0 }), true).name = 'fb-granite';
    mk(FBX.soil, new T.MeshStandardMaterial({ map: fbSoilTex(), vertexColors: true, roughness: 1, metalness: 0 }), false).name = 'fb-soil';
    const mat = fbMat(fbAtlas(FBX.low ? 512 : 1024)), geos = { bloom: fbBloomGeo(), lily: fbLilyGeo(), strap: fbStrapGeo(), card: fbCardGeo(), azf: fbAzfGeo() }, col = new T.Color();
    let tris = 0;
    for (const k of ['strap', 'card', 'bloom', 'lily', 'azf']) {
      const L = FBX.I[k]; if (!L.length) continue; const im = new T.InstancedMesh(geos[k], mat, L.length), cfg = new Float32Array(L.length * 4);
      L.forEach((e, i) => { im.setMatrixAt(i, e.m); im.setColorAt(i, col.setRGB(e.c[0], e.c[1], e.c[2])); cfg.set(e.f, i * 4); });
      geos[k].setAttribute('iCfg', new T.InstancedBufferAttribute(cfg, 4)); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere();
      im.castShadow = false; im.receiveShadow = true; im.name = 'fb-' + k; grp.add(im); tris += L.length * geos[k].index.count / 3;
    }
    grp.children[0].onBeforeRender = () => { FBX.uTime.value = performance.now() / 1000; };
    FBX.stats = { inst: Object.fromEntries(Object.entries(FBX.I).map(([k, v]) => [k, v.length])), plantTris: tris, granTris: FBX.gran ? FBX.gran.ix.length / 3 : 0, soilTris: FBX.soil ? FBX.soil.ix.length / 3 : 0 };
  }
  function bed(x, z, w, d, h = 0.4, nFlowers = 160, kind = 'bed', plan = null, seed = 1, frames = null) {
    /* (2026-12-14 화단 실사화) GLB 화단 모델(각진 꽃 덩어리 + 뭉툭한 돌) 대신 장대석 화단 · 실사 식물로 직접 만듦. kind는 예전 호출 호환용. 다른 소품 배치가 그대로이도록 예전 꽃이 쓰던 난수 개수만큼 rnd() 소모 */
    for (let i = 0; i < nFlowers * 5; i++) rnd();
    fbBed(x, z, w, d, h, plan || [['jak', FBC.jakPink], ['lily', FBC.lilyOrange], ['az', FBC.azPink]], seed, frames);
    addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  }

  // ---------- 하늘 · 산 ----------
  function sky() {
    const g = new T.SphereGeometry(900, 32, 16);
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: {}, vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 top=vec3(.30,.55,.90),mid=vec3(.62,.78,.95),hor=vec3(.98,.86,.74);vec3 c=mix(hor,mid,smoothstep(0.,.18,h));c=mix(c,top,smoothstep(.18,.7,h));gl_FragColor=vec4(c,1.);}' });
    const s = new T.Mesh(g, m); s.renderOrder = -10; P_().add(s);
    // 흰 구름 몇 장
    const cl = canvasTex(256, 128, (gx) => { for (let i = 0; i < 14; i++) { const gr = gx.createRadialGradient(40 + rnd() * 176, 60 + rnd() * 20, 2, 40 + rnd() * 176, 64, 30 + rnd() * 26); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 256, 128); } });
    const cm = new T.SpriteMaterial({ map: cl, transparent: true, depthWrite: false, fog: false, opacity: 0.9 });
    for (const [x, y, z, s2] of [[-160, 120, -420, 140], [120, 150, -460, 180], [300, 110, -300, 120], [-330, 140, -200, 150]]) { const c = new T.Sprite(cm); c.renderOrder = -10; c.position.set(x, y, z); c.scale.set(s2, s2 * 0.45, 1); P_().add(c); }
  }
  function mountains() { // 북한산 느낌: 초록 산자락 + 분홍빛 화강암 봉우리
    const peaks = [[-150, 46], [-90, 62], [-40, 52], [20, 76], [70, 68], [130, 56], [190, 48], [-210, 40], [250, 38]];
    for (const [ring, zOff, sc] of [[0, -230, 1], [1, -300, 1.25]]) {
      const nx = 160, nyy = 14, W = 760; const pos = [], col = [], idx = [];
      const hAt = (x) => { let h = 18; for (const [px, ph] of peaks) { const d = (x - px - ring * 37) / (ph * 0.55); h = Math.max(h, ph * sc * Math.exp(-d * d) * (0.9 + 0.1 * Math.sin(x * 0.21))); } return h + 6 * Math.sin(x * 0.07 + ring) + 3 * Math.sin(x * 0.31); };
      for (let j = 0; j <= nyy; j++) for (let i = 0; i <= nx; i++) {
        const x = -W / 2 + (W * i) / nx, top = hAt(x), v = j / nyy, y = top * v, z = zOff + (1 - v) * 40 - v * 10;
        pos.push(x, y - 4, z);
        const rock = v > 0.66 && top > 36 ? Math.min(1, (v - 0.66) * 4) : 0, haze = ring * 0.18;
        const g = [0.17 + haze, 0.36 + haze, 0.19 + haze], r = [0.80, 0.60, 0.52];
        col.push(g[0] + (r[0] - g[0]) * rock, g[1] + (r[1] - g[1]) * rock, g[2] + (r[2] - g[2]) * rock);
      }
      for (let j = 0; j < nyy; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; idx.push(a, b, c, b, e, c); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, fog: false })); m.renderOrder = -5; mountainMeshes.push(m); P_().add(m);
    }
  }

  // ---------- 건물 ----------
  function gate() { place('gate', { x: 0, y: 0, z: P.gate.z, s: 1, ry: 0 }); inCat('gate', gateBody); closedDoors(); }
  function closedDoors() { // 대문은 닫아 둠 (테마3 = 담장 안 공간, 2026-12-08) — 3D 모델이 와도 보이게 장면에 바로 붙임
    const G = P.gate;
    for (const sx of [-1, 1]) {
      const leaf = new T.Group(); leaf.position.set(sx * G.open / 4, 0.35, G.z); scene.add(leaf);
      const lb = box(G.open / 2 - 0.03, 3.3, 0.16, M.wood, 0, 1.65, 0, leaf); lb.castShadow = true;
      box(G.open / 2 - 0.25, 0.12, 0.2, M.woodDark, 0, 0.55, 0, leaf, false); box(G.open / 2 - 0.25, 0.12, 0.2, M.woodDark, 0, 2.75, 0, leaf, false);
      for (let i = 0; i < 15; i++) for (const fz of [-0.1, 0.1]) box(0.09, 0.09, 0.04, M.woodDark, ((i % 3) - 1) * 0.55, 0.95 + Math.floor(i / 3) * 0.42, fz, leaf, false); // 문못
      for (const fz of [-0.11, 0.11]) { const ring = new T.Mesh(new T.TorusGeometry(0.12, 0.025, 6, 16), M.lamp); ring.position.set(-sx * (G.open / 4 - 0.25), 1.55, fz); leaf.add(ring); }
    }
    addBox(-G.open / 2 - 0.1, G.open / 2 + 0.1, G.z - 0.5, G.z + 0.5);
  }
  function gateBody() {
    const G = P.gate, z = G.z;
    box(G.w + 0.6, 0.35, G.d + 0.6, M.stone, 0, 0.17, z);                       // 기단
    columnsRow([-G.w / 2 + 0.3, -G.open / 2 - 0.2, G.open / 2 + 0.2, G.w / 2 - 0.3], z - G.d / 2 + 0.3, 0.35, 3.6);
    columnsRow([-G.w / 2 + 0.3, -G.open / 2 - 0.2, G.open / 2 + 0.2, G.w / 2 - 0.3], z + G.d / 2 - 0.3, 0.35, 3.6);
    for (const sx of [-1, 1]) {                                                  // 양옆 벽
      box(G.w / 2 - G.open / 2 - 0.4, 3.2, 0.3, M.wallPlaster, sx * (G.open / 2 + (G.w / 2 - G.open / 2) / 2), 1.95, z, P_());
      addBox(sx * (G.open / 2 + 0.05), sx * (G.w / 2 + 0.3), z - G.d / 2, z + G.d / 2);
    }
    box(G.w, 0.5, G.d, M.dancheong, 0, 4.2, z, P_());
    hipRoof(G.w, G.d, 1.8, 1.4, 0.7, 0, 4.45, z);
    const sign = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#1f2f4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c56a'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#f5e2a8'; g.font = 'bold 48px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('별빛문', w / 2, h / 2 + 2); });
    for (const sz of [1, -1]) { const s = new T.Mesh(new T.PlaneGeometry(2.0, 0.75), new T.MeshStandardMaterial({ map: sign, roughness: 0.6 })); s.position.set(0, 3.6, z + sz * (G.d / 2 + 0.05)); if (sz < 0) s.rotation.y = Math.PI; P_().add(s); }
  }
  function walls() {
    const W = P.wall, h = W.h;
    // (2026-12-13 마감 점검) 담장: 돌 줄눈이 보이는 아랫단 + 회벽 + 기와 지붕(양쪽 경사 기와 · 용마루 · 처마 끝 막새줄)
    //   예전엔 삼각 기둥 하나를 얹어 지붕이 뭉툭한 남색 관처럼 보이고, 모서리에서 지붕이 끊겨 보였음 → 모서리는 서로 겹쳐 이어지게
    const baseMat = new T.MeshStandardMaterial({ map: M.stone.map, color: 0xa39a8c, roughness: 0.9 }); baseMat.userData.stoneUV = true;
    const capMat = M.tile.clone(); capMat.side = T.DoubleSide; capMat.color.setHex(0xb4b9c0);
    const RY = h + 0.46, EY = h + 0.1, EX = 0.66; // 용마루 높이 · 처마 끝 높이 · 처마 끝 가로 위치(벽 두께 0.55 + 내민 처마)
    const capGeo = (len) => { const pos = [], uv = [], idx = [], sl = Math.hypot(EX, RY - EY), z0 = -len / 2, z1 = len / 2;
      for (const s of [-1, 1]) { const b = pos.length / 3; pos.push(0, RY, z0, s * EX, EY, z0, s * EX, EY, z1, 0, RY, z1); uv.push(z0, 0, z0, sl / 0.5, z1, sl / 0.5, z1, 0); if (s > 0) idx.push(b, b + 2, b + 1, b, b + 3, b + 2); else idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const seg = (x0, z0, x1, z1, e0 = 0.4, e1 = 0.4) => {
      const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rot = Math.atan2(x1 - x0, z1 - z0);
      const g = new T.Group(); g.position.set(cx, 0, cz); g.rotation.y = rot;
      const L = len + e0 + e1, off = (e1 - e0) / 2; // 모서리 쪽은 조금 더 길게 → 이웃 담장과 겹쳐서 이음새가 안 보임
      box(0.7, 0.9, len + Math.min(e0, 0.35) + Math.min(e1, 0.35), baseMat, 0, 0.45, (Math.min(e1, 0.35) - Math.min(e0, 0.35)) / 2, g);
      box(0.55, h - 0.9 + 0.12, len + Math.min(e0, 0.275) + Math.min(e1, 0.275), M.wallPlaster, 0, 0.9 + (h - 0.9 + 0.12) / 2, (Math.min(e1, 0.275) - Math.min(e0, 0.275)) / 2, g);
      box(0.62, 0.1, L + 0.03, M.ridge, 0, h + 0.05, off, g, false); // (2026-12-14) 대문 옆 끝면이 회벽 끝면과 같은 면 → 1.5cm 내밂                                // 기와 받침(검은 띠 대신 얇은 와구)
      const cap = new T.Mesh(capGeo(L), capMat); cap.position.z = off; cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
      const rg = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, L + 0.1, 8, 1), M.ridge); rg.rotation.x = Math.PI / 2; rg.position.set(0, RY + 0.04, off); rg.castShadow = true; g.add(rg); // 용마루
      for (const s of [-1, 1]) { const ed = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, L, 6, 1), M.ridge); ed.rotation.x = Math.PI / 2; ed.position.set(s * EX, EY - 0.02, off); g.add(ed); } // 처마 끝 막새 줄
      P_().add(g);
    };
    seg(-W.x, W.zS, -P.gate.w / 2 - 0.3, W.zS, 0.4, 0); seg(P.gate.w / 2 + 0.3, W.zS, W.x, W.zS, 0, 0.4);
    seg(-W.x, W.zS, -W.x, W.zN); seg(W.x, W.zS, W.x, W.zN); seg(-W.x, W.zN, W.x, W.zN);
    addBox(-W.x, -P.gate.w / 2, W.zS - 0.4, W.zS + 0.4); addBox(P.gate.w / 2, W.x, W.zS - 0.4, W.zS + 0.4);
  }
  function corridor(sx) { // 행각: 안쪽 기둥 줄 + 추모 칸 벽 + 지붕
    const C = P.corridor, len = C.zS - C.zN;
    for (let i = 0; i < 4; i++) place('corridor', { x: sx * (C.xIn - 0.3 + 2.5), y: (i % 2) * 0.012, z: C.zS - (i + 0.5) * len / 4, s: 1, ry: sx < 0 ? Math.PI / 2 : -Math.PI / 2 }); // (2026-12-13 깜빡임 점검) 회랑 모델 4칸이 이음매에서 0.2m 겹침 → 한 칸 건너 1.2cm 올려 겹친 바닥·지붕이 번갈아 깜빡이지 않게
    inCat('corridor', () => corridorShell(sx));
    corridorNiches(sx);
  }
  function corridorShell(sx) {
    const C = P.corridor, len = C.zS - C.zN, zc = (C.zS + C.zN) / 2, bay = len / C.bays;
    box(C.xOut - C.xIn + 0.6, C.floorY, len + 0.6, M.stone, sx * (C.xIn + C.xOut) / 2 - sx * 0.3, C.floorY / 2, zc);   // 기단
    const colXs = []; for (let i = 0; i <= C.bays; i++) colXs.push(C.zS - i * bay);
    for (const z of colXs) { const c = new T.Mesh(new T.CylinderGeometry(0.17, 0.19, 3.1, 10), M.column); c.position.set(sx * (C.xIn + 0.25), C.floorY + 1.55, z); c.castShadow = true; P_().add(c); addBox(sx * (C.xIn + 0.05), sx * (C.xIn + 0.45), z - 0.2, z + 0.2); }
    box(0.35, 0.35, len, M.dancheong, sx * (C.xIn + 0.25), C.floorY + 3.2, zc);                     // 도리
    box(C.xOut - C.xWall + 0.3, 3.6, len, M.wallPlaster, sx * (C.xWall + C.xOut) / 2, C.floorY + 1.8, zc); // 뒷벽
    addBox(sx * (C.xWall - 0.15), sx * (C.xOut + 0.6), C.zN - 0.3, C.zS + 0.3);
    // 끝막이 벽
    for (const ez of [C.zS + 0.3, C.zN - 0.3]) box(C.xOut - C.xIn, 3.6, 0.3, M.wallPlaster, sx * (C.xIn + C.xOut) / 2 + sx * 0.4, C.floorY + 1.8, ez);
    addBox(sx * (C.xIn + 0.4), sx * C.xOut, C.zS + 0.15, C.zS + 0.5); addBox(sx * (C.xIn + 0.4), sx * C.xOut, C.zN - 0.5, C.zN - 0.15);
    hipRoof(len, C.xOut - C.xIn + 0.4, 1.6, 1.2, 0.55, sx * (C.xIn + C.xOut) / 2, C.floorY + 3.35, zc).rotation.y = Math.PI / 2;
  }
  // 행각 한국 명화 (2026-12-09 태현님 요청: 벽감 칸들을 칸 하나로 크게 합쳐 한국 대표 그림으로 장식). 그림: Wikimedia Commons 퍼블릭 도메인 옛 그림
  const ART = {
    W: [[11, '일월오봉도', '조선 궁중 회화', '임금 자리 뒤에 두던 해 · 달 · 다섯 봉우리 병풍'], [1, '인왕제색도', '정선 · 1751', '비 갠 뒤의 인왕산을 그린 진경산수화 (국보)'], [2, '금강전도', '정선 · 1734', '금강산 일만이천봉을 한 화면에 담은 그림 (국보)'], [19, '박연폭포', '정선', '개성 박연폭포의 힘찬 물줄기'],
      [24, '몽유도원도', '안견 · 1447', '안평대군이 꿈에서 본 복숭아꽃 마을'], [12, '세한도', '김정희 · 1844', '추운 겨울에도 푸른 소나무와 잣나무 (국보)'], [21, '고사관수도', '강희안 · 15세기', '바위에 기대 물을 바라보는 선비'], [16, '송하맹호도', '김홍도', '소나무 아래 걸어 나오는 호랑이'],
      [13, '까치호랑이', '조선 민화', '나쁜 기운은 막고 기쁜 소식을 부르는 그림'], [14, '십장생도', '조선 궁중 회화', '해 · 산 · 물 · 소나무 · 학 · 사슴 등 오래 사는 열 가지'], [15, '책가도', '조선 민화', '책과 문방구를 쌓아 올린 책거리 그림'], [18, '초충도', '신사임당 (전) · 16세기', '풀과 벌레를 섬세하게 그린 그림']],
    E: [[3, '씨름', '김홍도 · 단원풍속도첩', '구경꾼에 둘러싸인 씨름판 (보물)'], [4, '서당', '김홍도 · 단원풍속도첩', '훈장님 앞에서 훌쩍이는 아이와 웃는 친구들'], [5, '무동', '김홍도 · 단원풍속도첩', '삼현육각 장단에 맞춰 춤추는 아이'], [6, '빨래터', '김홍도 · 단원풍속도첩', '냇가에서 빨래하는 사람들'],
      [22, '대장간', '김홍도 · 단원풍속도첩', '쇠를 두드려 연장을 만드는 대장장이들'], [20, '군선도', '김홍도 · 1776', '바다를 건너는 신선들 (국보)'], [17, '파적도', '김득신', '병아리를 물고 달아나는 고양이와 놀란 부부'], [7, '단오풍정', '신윤복 · 혜원전신첩', '단옷날 그네 뛰고 냇가에서 쉬는 여인들'],
      [8, '월하정인', '신윤복 · 혜원전신첩', '달빛 아래에서 만난 두 사람'], [9, '미인도', '신윤복', '조선 여인의 단아한 모습'], [10, '연소답청', '신윤복 · 혜원전신첩', '봄날 들놀이 나선 젊은이들'], [23, '주사거배', '신윤복 · 혜원전신첩', '조선 술집의 한때']],
  };
  const artHits = [];
  function artPlaque(title, by) {
    const t = canvasTex(640, 128, (g) => {
    g.fillStyle = '#3a2416'; g.fillRect(0, 0, 640, 128); g.strokeStyle = '#c9a45a'; g.lineWidth = 6; g.strokeRect(8, 8, 624, 112);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    // 다른 언어로 바뀌면 제목이 길어짐 → 번역된 글로 재서 줄이거나 두 줄로 (2026-12-09)
    const tr = (typeof window !== 'undefined' && window.__pswTx) || ((s) => s);
    const tt = tr(title), tb = tr(by), FONT = '"Noto Serif KR", "Nanum Myeongjo", serif', W = 596;
    const fit = (s, size, min, bold) => { let z = size; for (; z > min; z -= 2) { g.font = (bold ? 'bold ' : '') + z + 'px ' + FONT; if (g.measureText(s).width <= W) break; } return z; };
    g.fillStyle = '#f3dfa8';
    if (fit(tt, 50, 34, true) > 34 || g.measureText(tt).width <= W) g.fillText(tt, 320, 64);
    else { // 두 줄: 괄호 앞에서 나누거나 가운데 띄어쓰기에서
      let k = tt.indexOf(' ('); if (k < 0) { const mid = tt.length / 2; let best = -1; for (let j = 0; j < tt.length; j++) if (tt[j] === ' ' && (best < 0 || Math.abs(j - mid) < Math.abs(best - mid))) best = j; k = best; }
      const l1 = k > 0 ? tt.slice(0, k) : tt, l2 = k > 0 ? tt.slice(k + 1) : '';
      const z = Math.min(fit(l1, 36, 18, true), l2 ? fit(l2, 36, 18, true) : 99); g.font = 'bold ' + z + 'px ' + FONT;
      g.fillText(l1, 320, 46); if (l2) g.fillText(l2, 320, 46 + z);
    }
    g.fillStyle = '#e2cfa3'; fit(tb, 28, 16, false); g.fillText(tb, 320, 112);
    });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 4; return t;
  }
  function corridorNiches(sx) { // (이름 유지) 기둥 사이마다 큰 액자 하나 + 한국 명화
    const C = P.corridor, len = C.zS - C.zN, bay = len / C.bays, list = ART[sx < 0 ? 'W' : 'E'];
    const wallX = sx * (C.xWall - 0.15), face = -sx, ry = face * Math.PI / 2;
    const FW = 3.6, FH = 2.3, yc = C.floorY + 1.5, MW = 3.2, MH = 1.66, py = yc + 0.13;
    const matM = new T.MeshStandardMaterial({ color: 0xf1e6cc, roughness: 0.95, emissive: 0x3b3020, emissiveIntensity: 0.45 });
    const silkM = new T.MeshStandardMaterial({ color: 0xa9baa3, roughness: 0.8, emissive: 0x1d241c, emissiveIntensity: 0.4 });
    const unit = new T.PlaneGeometry(1, 1);
    for (let b = 0; b < C.bays; b++) {
      const bz = C.zS - (b + 0.5) * bay, a = list[b % list.length], info = { title: a[1], by: a[2], desc: a[3], side: sx < 0 ? '서' : '동', bay: b + 1 };
      box(0.12, FH, FW, M.woodDark, wallX + face * 0.06, yc, bz, P_(), false);                                  // 액자 틀
      box(0.42, 0.32, FW - 0.4, M.woodDark, wallX + face * 0.21, C.floorY + 0.16, bz);                              // 아래 받침장
      const mat = new T.Mesh(new T.PlaneGeometry(FW - 0.2, FH - 0.2), matM); mat.position.set(wallX + face * 0.135, yc, bz); /* (2026-12-14 깜빡임 2차) 틀 · 바탕 · 비단 · 그림 · 이름패 사이 5mm → 1.5cm */ mat.rotation.y = ry; mat.receiveShadow = true; P_().add(mat);
      const silk = new T.Mesh(unit, silkM), pm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0 }), pic = new T.Mesh(unit, pm);
      silk.position.set(wallX + face * 0.15, py, bz); pic.position.set(wallX + face * 0.165, py, bz); silk.rotation.y = pic.rotation.y = ry; silk.visible = pic.visible = false; P_().add(silk, pic);
      const pl = new T.Mesh(new T.PlaneGeometry(1.4, 0.26), new T.MeshStandardMaterial({ map: artPlaque(a[1], a[2]), roughness: 0.7, emissive: 0xffffff, emissiveIntensity: 0.12 }));
      pl.material.emissiveMap = pl.material.map; pl.position.set(wallX + face * 0.15, yc - FH / 2 + 0.23, bz); pl.rotation.y = ry; P_().add(pl);
      for (const o of [mat, pic, pl]) { o.userData.art = info; artHits.push(o); }
      const nm = 'art-k' + String(a[0]).padStart(2, '0') + '.jpg';
      new T.TextureLoader(LM).load((globalThis.__glbMap || {})[nm] || assetBase + 'theme3/tex/' + nm + '?v=1', (tx) => {
        tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const asp = tx.image.width / tx.image.height; capTex(tx, CDX.low ? 512 : 768); // (2026-12-15) 회랑 명화는 가로 세로 1m 안팎 → 긴 변 768 · 폰 512 (2026-12-22 폰 GPU 메모리)
        let w = MW, h = w / asp; if (h > MH) { h = MH; w = h * asp; }
        pic.scale.set(w, h, 1); silk.scale.set(w + 0.16, h + 0.16, 1);
        pm.map = tx; pm.emissive.set(0xffffff); pm.emissiveMap = tx; pm.emissiveIntensity = 0.2; pm.needsUpdate = true; pic.visible = silk.visible = true;
        if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
      });
    }
    // 안쪽 등 (처마 밑 초롱) — 칸마다 하나
    /* (2026-12-14 초 실사화) 흰 상자 + 큰 빛 판 대신 나무틀 한지 등(안쪽 촛불 높이가 밝고 깜빡임) + 바닥 빛 웅덩이, 모두 cdFinish에서 인스턴스로 */
    for (let b = 0; b < C.bays; b++) { const z = C.zS - (b + 0.5) * bay; CDX.hang.push([sx * (C.xIn + 0.9), C.floorY + 2.75, z, C.floorY]); }
  }
  function terraces() {
    const T1 = P.terrace1, T2 = P.terrace2, S = P.stairs;
    const slab = (hx, zS, zN, y) => { const d = zS - zN; box(hx * 2, y, d, M.stone, 0, y / 2, (zS + zN) / 2); };
    slab(T1.x, T1.zS, T1.zN, T1.y); slab(T2.x, T2.zS, T2.zN, T2.y);
    const steps = (zLow, zHigh, y0, y1) => { for (let i = 0; i < 6; i++) { const zz = zLow - (zLow - zHigh) * (i + 0.5) / 6, yy = y0 + (y1 - y0) * (i + 1) / 6; box(S.w * 2, yy, (zLow - zHigh) / 6 + 0.01, M.stonePlain, 0, yy / 2, zz, P_(), false); } };
    steps(S.s1[0], S.s1[1], 0, T1.y); steps(S.s2[0], S.s2[1], T1.y, T2.y);
    /* (2026-12-15 마감 정리) 월대 돌난간 · 소맷돌 · 갑석 · 지대석
       예전: 난간이 축대 바깥으로 9~19cm 튀어나와 떠 있고, 앞 난간과 옆 난간 모서리가 1cm 벌어짐, 끝은 잘린 면 그대로,
       계단 옆 소맷돌이 계단 발치까지 1.9m 높이 그대로 서 있어 벽처럼 보이고, 계단 위 둥근 돌기둥이 소맷돌에 반쯤 박혀 있었음,
       축대 윗단은 돌 줄이 반 토막으로 잘린 채 끝나고, 아랫단은 박석에 칼로 자른 듯 닿음
       → 난간은 축대 안쪽으로 들여 앉히고 덮개돌 · 모서리 · 끝 · 계단 기둥(네모 엄지기둥 + 머릿돌)과 사이 기둥으로 마감,
         소맷돌은 계단 따라 비스듬히 내려오게, 축대 윗단엔 5cm 내민 갑석, 아랫단엔 지대석. 돌 줄눈은 세상 좌표로 맞춰 이음마다 이어짐.
       충돌 상자는 예전 그대로(길 폭 · 계단 폭 같음). 모두 재질 둘로 묶어 그리기 2번(예전 상자 16개 → 2개) */
    const rail = (x0, x1, z0, z1, y) => { addBox(x0 - 0.12, x1 + 0.12, z0 - 0.12, z1 + 0.12, y + 0.75); };
    const TQ = { cap: [], base: [] };
    const wUV = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
      for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.subVectors(c, b).cross(a.clone().sub(b)); const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
        for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; } uv[(i + k) * 2] = u / 5.12; uv[(i + k) * 2 + 1] = v / 1.28; } }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g; };
    /* 모서리를 살짝 깎은 돌 상자 (b = 깎은 폭) */
    const tb = (key, x0, x1, y0, y1, z0, z1, b = 0.012) => { const w = Math.abs(x1 - x0), h = y1 - y0, d = Math.abs(z1 - z0); let g;
      if (b > 0) { const sh = new T.Shape(); sh.moveTo(-w / 2 + b, -h / 2 + b); sh.lineTo(w / 2 - b, -h / 2 + b); sh.lineTo(w / 2 - b, h / 2 - b); sh.lineTo(-w / 2 + b, h / 2 - b); sh.closePath();
        g = new T.ExtrudeGeometry(sh, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1 }); g.translate(0, 0, -(d - 2 * b) / 2); }
      else g = new T.BoxGeometry(w, h, d);
      g = g.index ? g.toNonIndexed() : g; g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); TQ[key].push(wUV(g)); };
    /* 소맷돌: 계단 따라 비스듬히 (z, y 윤곽을 x 방향 두께 0.3으로) */
    const cheek = (x0, zA, zB, y0, y1) => { const sh = new T.Shape(), b = 0.015, W = 0.3 - 2 * b; const pts = [[zA, y0], [zA, y0 + 0.62], [zB + 0.4, y1 + 0.74], [zB, y1 + 0.74], [zB, y0]];
      sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
      let g = new T.ExtrudeGeometry(sh, { depth: W, bevelEnabled: true, bevelThickness: b, bevelSize: 0.004, bevelSegments: 1 }); g.rotateY(-Math.PI / 2); if (g.index) g = g.toNonIndexed(); g.translate(x0 + 0.3 - b, 0, 0); TQ.cap.push(wUV(g)); };
    const post = (x, z, y) => { tb('cap', x - 0.14, x + 0.14, y + 0.02, y + 0.92, z - 0.14, z + 0.14, 0.01); tb('cap', x - 0.17, x + 0.17, y + 0.92, y + 0.98, z - 0.17, z + 0.17, 0.015); tb('cap', x - 0.1, x + 0.1, y + 0.98, y + 1.05, z - 0.1, z + 0.1, 0.03); };
    const along = (a0, a1, step) => { const n = Math.max(1, Math.round(Math.abs(a1 - a0) / step)), o = []; for (let i = 1; i < n; i++) o.push(a0 + (a1 - a0) * i / n); return o; };
    for (const [Tt, st, base0] of [[T1, S.s1, 0], [T2, S.s2, T1.y]]) {
      const y = Tt.y, xs = S.w + 0.15, zF = Tt.zS - 0.13, zE = Tt.zN + 0.15;
      /* 갑석 (축대 윗단, 바깥으로 5cm) */
      for (const sx of [-1, 1]) { const X = (a, b2) => sx < 0 ? [-b2, -a] : [a, b2];
        tb('cap', ...X(S.w + 0.28, Tt.x + 0.05), y - 0.07, y + 0.025, Tt.zS - 0.3, Tt.zS + 0.05);
        tb('cap', ...X(Tt.x - 0.3, Tt.x + 0.05), y - 0.07, y + 0.025, Tt.zN + 0.3, Tt.zS - 0.3);
        /* 지대석 (축대 아랫단, 4cm 내밂) */
        tb('base', ...X(S.w + 0.28, Tt.x + 0.04), base0, base0 + 0.15, Tt.zS - 0.1, Tt.zS + 0.04, 0.008);
        tb('base', ...X(Tt.x - 0.1, Tt.x + 0.04), base0, base0 + 0.15, Tt.zN + 0.1, Tt.zS - 0.1, 0.008);
        /* 난간: 몸돌 + 덮개돌, 앞(계단 기둥 → 모서리 기둥) · 옆(모서리 → 뒤 끝 기둥) */
        const xc = sx * (Tt.x - 0.13);
        tb('cap', ...X(xs, Tt.x - 0.13), y + 0.02, y + 0.74, zF - 0.09, zF + 0.09, 0);
        tb('cap', ...X(xs, Tt.x - 0.13), y + 0.74, y + 0.81, zF - 0.13, zF + 0.13, 0.015);
        tb('cap', xc - 0.09, xc + 0.09, y + 0.02, y + 0.74, zE, zF, 0);
        tb('cap', xc - 0.13, xc + 0.13, y + 0.74, y + 0.81, zE, zF, 0.015);
        post(sx * xs, zF, y); post(xc, zF, y); post(xc, zE, y);
        for (const x of along(xs, Tt.x - 0.13, 2.4)) post(sx * x, zF, y);
        for (const z of along(zF, zE, 2.4)) post(xc, z, y);
        /* 소맷돌 (충돌은 예전 상자 그대로) */
        cheek(sx < 0 ? -(S.w + 0.3) : S.w, st[0], st[1], base0, y); addBox(sx * (S.w + 0.15) - 0.15, sx * (S.w + 0.15) + 0.15, st[0], st[1]);
      }
      tb('cap', -(Tt.x + 0.05), Tt.x + 0.05, y - 0.07, y + 0.025, Tt.zN - 0.05, Tt.zN + 0.3);
      tb('base', -(Tt.x + 0.04), Tt.x + 0.04, base0, base0 + 0.15, Tt.zN - 0.04, Tt.zN + 0.1, 0.008);
    }
    for (const sx of [-1, 1]) { rail(sx * S.w, sx * T1.x, T1.zS + 0.1, T1.zS + 0.1, T1.y); rail(sx * T1.x, sx * T1.x, T1.zS, T1.zN, T1.y); rail(sx * S.w, sx * T2.x, T2.zS + 0.1, T2.zS + 0.1, T2.y); rail(sx * T2.x, sx * T2.x, T2.zS, T2.zN, T2.y); }
    const baseM = new T.MeshStandardMaterial({ map: M.stone.map, color: 0xb6aea0, roughness: 0.9 });
    for (const [key, mat, nm] of [['cap', M.stonePlain, 't3-terrace-rail'], ['base', baseM, 't3-terrace-base']]) { const gs = TQ[key]; let n = 0; for (const g of gs) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const g of gs) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
      const m = new T.Mesh(geo, mat); m.name = nm; m.castShadow = key === 'cap'; m.receiveShadow = true; P_().add(m); }
    // 월대 위 큰 꽃 화분 (시안의 분홍 화분)
    for (const sx of [-1, 1]) { const x = sx * 6.5, z = -25.8; /* (2026-12-14 화단 실사화) GLB 화분 대신 돌 화분(돋을새김 테) + 모란. 예전 꽃 난수 개수만큼 rnd() 소모 */ for (let i = 0; i < 600; i++) rnd(); fbPlanter(x, T1.y, z, sx < 0 ? FBC.moPink : [FBC.moPink[0], FBC.moWhite[0], FBC.jakPink[0]], 5200 + sx, sx); addBox(x - 0.7, x + 0.7, z - 0.7, z + 0.7, T1.y + 0.9); } // 정전이 커져 상월대 앞이 기단에 덮임 → 하월대로
  }
  function hall() { const H = P.hall; place('hall', { x: 0, y: P.terrace2.y, z: H.zC, s: 1, ry: 0, kx: H.k, kz: H.k }); inCat('hall', hallBody); { const g = cat('hall'); g.scale.set(H.k, 1, H.k); g.position.z = H.zC * (1 - H.k); } hallOssuary(); } // (2026-12-31) 모델 · 코드 모형 모두 가운데(zC) 기준 x · z k배
  // ── 별빛전 봉안당 (정전 안, 2026-12-08 태현님 요청) ──
  //   모델(hall-v4): 1층 둘레 통로(천장 4.75m 위 = 2층 회랑 난간) + 가운데 3층까지 트인 우물 공간(천장 10.7m). 앞 가운데 칸이 열린 출입구.
  //   여기서는 벽마다 봉안함(번호 자리 NICHES) · 북쪽 가운데 추모단 · 연등 · 실내 조명 · 충돌을 코드로 넣음.
  function hallOssuary() {
    const H = P.hall, y0 = P.terrace2.y, zC = H.zC, xs = H.xs, ys = H.ys;
    const F1 = y0 + H.floors[0], F2 = y0 + H.floors[1], F3 = y0 + H.floors[2], C1 = y0 + 4.6, C2 = y0 + 8.2, C2c = y0 + 9.2, C3 = y0 + 12.38;
    // (2026-12-31 별빛전 넓힘) 실내는 모델 안 좌표 그대로 만들고, 담는 묶음(P0)을 zC 기준 x · z k배. 충돌(hbox) · 자리(NICHES)만 화면 좌표로 바꿈
    const K = H.k, WZ = (z) => zC + (z - zC) * K, hbox = (x0, x1, z0, z1, top, bot) => addBox(x0 * K, x1 * K, WZ(z0), WZ(z1), top, bot);
    const Z = (ly) => zC - ly, P0 = new T.Group(); P0.name = 'hall-inside'; P0.scale.set(K, 1, K); P0.position.z = zC * (1 - K); P_().add(P0);
    hallCut = { F: [F1, F2, F3], C: [C1 - 0.06, C2 - 0.06, F3 + 2.5], zC }; hallCeil = [C1, C2, C3]; // 안내데스크 위에서 보기: 층마다 이 높이 위(천장 · 윗층)를 잘라 냄
    // ---------- 재질: 모던 + 우드 (한옥 박물관 느낌) ----------
    const oakTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9a47a'; g.fillRect(0, 0, w, h); let sd = 3; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      for (let r = 0; r < 8; r++) { const y = r * 32, off = rn() * w; g.fillStyle = 'hsl(' + (28 + rn() * 6) + ',' + (38 + rn() * 10) + '%,' + (58 + rn() * 8) + '%)'; g.fillRect(0, y, w, 32); for (let k = 0; k < 14; k++) { g.strokeStyle = 'rgba(110,70,40,' + (0.06 + rn() * 0.1) + ')'; g.lineWidth = 1; g.beginPath(); const yy = y + 3 + rn() * 26; g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + rn() * 4 - 2, w * 0.6, yy + rn() * 4 - 2, w, yy); g.stroke(); }
        g.fillStyle = 'rgba(70,45,25,.55)'; g.fillRect(0, y, w, 1.5); g.fillRect(off, y, 1.5, 32); } });
    const slatTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#3a2618'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c49a6c' : '#cda677'; g.fillRect(i * 16 + 2, 0, 12, h); } });
    const tm = (tex, rx, ry, o = {}) => { const t = tex.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: 0.72, metalness: 0, ...o }); };
    const oak = new T.MeshStandardMaterial({ color: 0xcfab82, roughness: 0.65, metalness: 0 }), walnut = new T.MeshStandardMaterial({ color: 0x5b3b26, roughness: 0.6, metalness: 0 });
    const white = new T.MeshStandardMaterial({ color: 0xf1ede6, roughness: 0.92, metalness: 0 }), led = new T.MeshBasicMaterial({ color: 0xfff0d2 });
    const glass = new T.MeshStandardMaterial({ color: 0xd6ecf2, transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0, depthWrite: false });
    const brass = new T.MeshStandardMaterial({ color: 0xc9a04a, metalness: 0.7, roughness: 0.35, emissive: 0x2a1c06, emissiveIntensity: 0.3 });
    const B = (x0, x1, ly0, ly1, ya, yb, mat, sh = false) => box(Math.abs(x1 - x0), yb - ya, Math.abs(ly1 - ly0), mat, (x0 + x1) / 2, (ya + yb) / 2, Z((ly0 + ly1) / 2), P0, sh);
    const CB = (x0, x1, ly0, ly1, bot = -Infinity, top = Infinity) => hbox(x0, x1, Z(ly1), Z(ly0), top, bot);
    const hP = (x0, x1, ly0, ly1, y, mat, down = false) => { const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, ly1 - ly0), mat); m.rotation.x = down ? Math.PI / 2 : -Math.PI / 2; m.position.set((x0 + x1) / 2, y, Z((ly0 + ly1) / 2)); m.receiveShadow = true; P0.add(m); return m; };
    const minus = (o, h) => [[o[0], o[1], h[3], o[3]], [o[0], o[1], o[2], h[2]], [o[0], h[0], h[2], h[3]], [h[1], o[1], h[2], h[3]]].filter((r) => r[1] - r[0] > 0.01 && r[3] - r[2] > 0.01); // [x0,x1,ly0,ly1]
    const vPlane = (tex, w, h, x, y, ly, face) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 })); m.position.set(x, y, Z(ly)); m.rotation.y = face; P0.add(m); return m; }; // face: 0 = 남쪽(+z)을 봄, π = 북쪽, ±π/2 = 동·서
    const panelTex = (title, lines) => canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b3b26'; g.fillRect(0, 0, w, 70); g.fillStyle = '#f5e2b8'; g.font = 'bold 36px sans-serif'; g.textBaseline = 'middle'; g.fillText(title, 28, 36); g.fillStyle = '#3b2a1e'; g.font = '25px sans-serif'; lines.forEach((t, i) => g.fillText(t, 28, 118 + i * 44)); g.fillStyle = '#c9a04a'; g.fillRect(28, h - 34, 140, 5); });
    const wallPanel = (title, lines, x, y, ly, face, w = 1.6) => { box(w + 0.1, w * 0.75 + 0.1, 0.05, walnut, x - Math.sin(face) * 0.03, y, Z(ly) - Math.cos(face) * 0.03, P0, false).rotation.y = face; vPlane(panelTex(title, lines), w, w * 0.75, x, y, ly, face); };
    // ---------- 층 바닥 · 천장 ----------
    const IN = [xs[0] + 0.05, xs[5] - 0.05, ys[0] + 0.05, ys[3] - 0.05];
    const holeA = [3.0, 3.0 + 22 * 0.27, ys[0] + 0.05, -3.8], holeB = [-6.5, -6.5 + 23 * 0.27, -2.4, -0.95] /* 구멍 끝 = 계단 끝 (틈 없이) */, CZ = [-6.95, 6.95, -2.65, 2.65];
    const fl1 = [IN], fl2 = minus(IN, holeA), fl3 = minus(CZ, holeB);
    for (const r of fl1) hP(r[0], r[1], r[2], r[3], F1 + 0.003, tm(oakTex, (r[1] - r[0]) / 2.4, (r[3] - r[2]) / 2.4));
    for (const r of fl2) { hP(r[0], r[1], r[2], r[3], F2, tm(oakTex, (r[1] - r[0]) / 2.4, (r[3] - r[2]) / 2.4)); B(r[0], r[1], r[2], r[3], C1, F2 - 0.004, white); hP(r[0], r[1], r[2], r[3], C1 - 0.006, tm(slatTex, (r[1] - r[0]) / 1.2, 1), true); } // (2026-12-14 깜빡임 2차) 천장 루버를 흰 판 밑면에서 2mm → 6mm
    for (const r of fl3) { hP(r[0], r[1], r[2], r[3], F3, tm(oakTex, (r[1] - r[0]) / 2.4, (r[3] - r[2]) / 2.4)); B(r[0], r[1], r[2], r[3], C2c, F3 - 0.004, white); } // (2026-12-14 깜빡임 2차) 2층 가운데 천장 루버가 아래 줄과 두 겹(1mm 차)으로 겹쳐 깜빡임 → 한 겹만 남김
    // 2층: 둘레 마감벽(흰 벽 + 아래 오크 판) · 둘레 천장 · 가운데 높은 천장 턱
    const W2 = [-10.7, 10.7, -5.2, 5.2];
    for (const [x0, x1, l0, l1] of [[W2[0] - 0.1, W2[0], W2[2], W2[3]], [W2[1], W2[1] + 0.1, W2[2], W2[3]], [W2[0] - 0.1, W2[1] + 0.1, W2[2] - 0.1, W2[2]], [W2[0] - 0.1, W2[1] + 0.1, W2[3], W2[3] + 0.1]]) { B(x0, x1, l0, l1, C1, C2 + 0.05, white); }
    for (const [x0, x1, l0, l1, nx, nl] of [[W2[0], W2[0] + 0.03, W2[2], W2[3]], [W2[1] - 0.03, W2[1], W2[2], W2[3]], [W2[0], W2[1], W2[2], W2[2] + 0.03], [W2[0], W2[1], W2[3] - 0.03, W2[3]]]) B(x0, x1, l0, l1, F2, F2 + 0.95, oak);
    for (const r of minus(W2, [-7, 7, -2.7, 2.7])) hP(r[0], r[1], r[2], r[3], C2, tm(slatTex, (r[1] - r[0]) / 1.2, 1), true);
    for (const [x0, x1, l0, l1] of [[-7.05, 7.05, -2.75, -2.65], [-7.05, 7.05, 2.65, 2.75], [-7.05, -6.95, -2.7, 2.7], [6.95, 7.05, -2.7, 2.7]]) B(x0, x1, l0, l1, C2 - 0.01, C2c, white);
    for (const r of minus([-7, 7, -2.7, 2.7], holeB)) hP(r[0], r[1], r[2], r[3], C2c - 0.008, tm(slatTex, (r[1] - r[0]) / 1.2, 1), true); // 2→3층 계단 위(holeB)는 천장 비움 = 뚫린 계단실 (2026-12-09 태현님 요청)
    // 3층: 별빛 천장
    const starTex = canvasTex(1024, 400, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0d1533'); gr.addColorStop(1, '#23275a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); let sd = 11; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 520; i++) { const r = rn() < 0.06 ? 2.6 : rn() * 1.4 + 0.5; g.fillStyle = 'rgba(255,' + (226 + rn() * 29 | 0) + ',' + (180 + rn() * 70 | 0) + ',' + (0.55 + rn() * 0.45) + ')'; g.beginPath(); g.arc(rn() * w, rn() * h, r, 0, 7); g.fill(); } });
    const ceilM = new T.MeshBasicMaterial({ map: starTex, color: 0xffffff }); hP(CZ[0], CZ[1], CZ[2], CZ[3], C3, ceilM, true); // 3층: 천상열차분야지도 천장 (조선 천문도 목판본, 퍼블릭 도메인 · 로드 전엔 별빛)
    { const cu = (globalThis.__glbMap || {})['ceiling-cheonsang.jpg'] || assetBase + 'theme3/tex/ceiling-cheonsang.jpg'; const goC = (n) => new T.TextureLoader(LM).load(cu, (tx) => { capTex(tx, 2048); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; ceilM.map = tx; ceilM.color.set(0xffffff); ceilM.needsUpdate = true; }, undefined, () => { if (n < 3) setTimeout(() => goC(n + 1), 1500 * (n + 1)); }); goC(0); }
    for (const [x0, x1, l0, l1] of [[-6.84, 6.84, -2.54, -2.5], [-6.84, 6.84, 2.5, 2.54], [-6.84, -6.8, -2.54, 2.54], [6.8, 6.84, -2.54, 2.54]]) B(x0, x1, l0, l1, y0 + 11.9, C3, walnut); // 3층 벽 위 호두나무 띠 (들보 안쪽 가림)
    // 천장 LED 줄조명
    for (const [y, l] of [[C1 - 0.02, -1.6], [C1 - 0.02, 1.6]]) B(-9.5, 9.5, l - 0.04, l + 0.04, y - 0.03, y, led);
    for (const l of [-4.0, 4.0]) B(-9.8, 9.8, l - 0.04, l + 0.04, C2 - 0.03, C2, led);
    for (const x of [-8.9, 8.9]) B(x - 0.04, x + 0.04, -4.0, 4.0, C2 - 0.03, C2, led);
    for (const l of [-2.45, 2.45]) B(-6.6, 6.6, l - 0.03, l + 0.03, C3 - 0.03, C3, led);
    // ---------- 계단 (오크 디딤판 + 호두나무 옆판 + 유리 난간) ----------
    const STA = { x0: 3.0, ly0: -5.3, ly1: -3.85, n: 22, rise: (F2 - F1) / 22, run: 0.27, yb: F1 }, STB = { x0: -6.5, ly0: -2.35, ly1: -1.0, n: 23, rise: (F3 - F2) / 23, run: 0.27, yb: F2 };
    // 계단 · 난간 조각은 재질별로 한 덩어리로 합쳐 그림 (휴대폰 그리기 호출 줄이기)
    const SBQ = new Map();
    const BB = (x0, x1, ly0, ly1, ya, yb, mat) => { const g = new T.BoxGeometry(Math.abs(x1 - x0), yb - ya, Math.abs(ly1 - ly0)); g.translate((x0 + x1) / 2, (ya + yb) / 2, Z((ly0 + ly1) / 2)); (SBQ.get(mat) || SBQ.set(mat, []).get(mat)).push(g); };
    const SBflush = () => { for (const [mat, gs] of SBQ) { let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; } const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni); let ov = 0, oi = 0; for (const g of gs) { pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); uv.set(g.attributes.uv.array, ov * 2); const ix = g.index.array; for (let k = 0; k < ix.length; k++) idx[oi + k] = ix[k] + ov; ov += g.attributes.position.count; oi += ix.length; g.dispose(); } const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(pos, 3)); mg.setAttribute('normal', new T.BufferAttribute(nor, 3)); mg.setAttribute('uv', new T.BufferAttribute(uv, 2)); mg.setIndex(new T.BufferAttribute(idx, 1)); mg.computeBoundingSphere(); const m = new T.Mesh(mg, mat); m.receiveShadow = true; m.name = 't3-stair-batch'; P0.add(m); } SBQ.clear(); };
    // (2026-12-12 대표 제안 4-3) 나무 계단 다시 만들기: 디딤판(오크, 앞 코) + 진한 챌판(호두나무) + 아래 경사 마감판 + 옆판
    // 유리 난간 → 한옥 난간 (호두나무 기둥 · 손잡이 · 아래 띠 · 사이 살대). 유리는 아예 쓰지 않음
    const dark = new T.MeshStandardMaterial({ color: 0x3e2718, roughness: 0.6 });
    const slopeBox = (s, l, w, h, dy, mat) => { const L = Math.hypot(s.n * s.run, s.n * s.rise), ang = Math.atan2(s.rise, s.run), m = new T.Mesh(new T.BoxGeometry(L, h, w), mat); m.rotation.z = ang; m.position.set(s.x0 + s.n * s.run / 2, s.yb + s.n * s.rise / 2 + dy, Z(l)); P0.add(m); return m; };
    const stairMesh = (s, railSides) => {
      const w = s.ly1 - s.ly0, lc = (s.ly0 + s.ly1) / 2;
      for (let i = 0; i < s.n; i++) {
        const x = s.x0 + i * s.run, top = s.yb + (i + 1) * s.rise;
        BB(x - 0.025, x + s.run + 0.005, s.ly0 + 0.02, s.ly1 - 0.02, top - 0.045, top, oak);                  // 디딤판 (앞으로 2.5cm 튀어나온 코)
        BB(x, x + 0.025, s.ly0 + 0.03, s.ly1 - 0.03, top - s.rise, top - 0.045, dark);                          // 챌판 (진한 색 → 단이 또렷하게)
      }
      // 아래 경사 마감판 (밑에서 보면 매끈한 한 장) + 양옆 호두나무 옆판
      slopeBox(s, lc, w - 0.04, 0.05, -0.26, white);
      for (const l of [s.ly0 - 0.03, s.ly1 + 0.03]) slopeBox(s, l, 0.06, 0.4, -0.12, walnut);
      // 한옥 난간: 두 단마다 기둥 · 기울어진 손잡이 · 아래 띠 · 사이 살대
      for (const l of railSides) {
        slopeBox(s, l, 0.07, 0.07, 0.92, walnut).material = walnut;
        slopeBox(s, l, 0.05, 0.05, 0.16, walnut);
        for (let i = 0; i <= s.n; i += 1) {
          const x = s.x0 + Math.min(i, s.n - 0.5) * s.run + s.run * 0.5, fy = s.yb + (Math.min(i, s.n - 1) + 1) * s.rise;
          const post = i % 4 === 0 || i === s.n; const pw = post ? 0.07 : 0.025;
          BB(x - pw / 2, x + pw / 2, l - pw / 2, l + pw / 2, fy, fy + (post ? 1.0 : 0.88), post ? walnut : oak);
        }
      }
    };
    stairMesh(STA, [STA.ly1 + 0.06]); stairMesh(STB, [STB.ly0 - 0.06, STB.ly1 + 0.06]);
    // 계단 구멍 둘레 난간도 같은 한옥 난간 (유리 대신)
    const rail = (x0, x1, l0, l1, y) => {
      const alongX = Math.abs(x1 - x0) > Math.abs(l1 - l0), len = alongX ? x1 - x0 : l1 - l0, lm = (l0 + l1) / 2, xm = (x0 + x1) / 2;
      BB(x0 - 0.02, x1 + 0.02, l0 - 0.025, l1 + 0.025, y + 0.94, y + 1.0, walnut);                                // 손잡이
      BB(x0, x1, l0 - 0.01, l1 + 0.01, y + 0.12, y + 0.17, walnut);                                               // 아래 띠
      const n = Math.max(2, Math.round(len / 0.14));
      for (let i = 0; i <= n; i++) { const k = i / n, post = i % 6 === 0 || i === n, pw = post ? 0.07 : 0.025; if (alongX) { const x = x0 + (x1 - x0) * k; BB(x - pw / 2, x + pw / 2, lm - pw / 2, lm + pw / 2, y, y + (post ? 1.0 : 0.94), post ? walnut : oak); } else { const l = l0 + (l1 - l0) * k; BB(xm - pw / 2, xm + pw / 2, l - pw / 2, l + pw / 2, y, y + (post ? 1.0 : 0.94), post ? walnut : oak); } }
    };
    rail(holeA[0], holeA[1], -3.79, -3.77, F2); rail(holeA[0] - 0.02, holeA[0], holeA[2], -3.77, F2);
    rail(holeB[0], holeB[1], -0.94, -0.92, F3); rail(holeB[0] - 0.02, holeB[0], -2.4, -0.92, F3);
    SBflush();
    // (2026-12-12 대표 제안 4-4) 2·3층을 지나는 높은 기둥 8개: 그림자가 없어 바닥 위에 떠 보였음 → 바닥에 닿는 곳마다 주춧돌 · 놋쇠 띠를 둠
    { const sB = new T.MeshStandardMaterial({ color: 0x8c8378, roughness: 0.85 }), ring = brass;
      for (const [fy, r, fl] of [[F2, 0.303, fl2], [F3, 0.276, fl3]]) for (const x of [-7.0, -2.6, 2.6, 7.0]) for (const ly of [-2.7, 2.7]) {
        if (!fl.some((q) => x >= q[0] - 0.01 && x <= q[1] + 0.01 && ly >= q[2] - 0.01 && ly <= q[3] + 0.01)) continue;
        const b = new T.Mesh(new T.CylinderGeometry(r + 0.07, r + 0.11, 0.16, 20), sB); b.position.set(x, fy + 0.08, Z(ly)); P0.add(b);
        const t = new T.Mesh(new T.CylinderGeometry(r + 0.025, r + 0.025, 0.05, 20), ring); t.position.set(x, fy + 0.185, Z(ly)); P0.add(t);
        const sh = new T.Mesh(new T.CircleGeometry(r + 0.32, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, fy + 0.006, Z(ly)); P0.add(sh);
      } }
    hallWalk = { floors: [{ y: F1, rects: fl1 }, { y: F2, rects: fl2 }, { y: F3, rects: fl3 }], stairs: [STA, STB] };
    // 계단 충돌
    // 계단 밑: 머리가 닿는 낮은 쪽만 막고, 높은 쪽(밑 공간 1.8m 넘음)은 바닥에서 지나다닐 수 있게 (옆 벽은 계단 위에 있을 때만)
    const headX = (s) => s.x0 + Math.ceil((1.3 + 0.35) / s.rise) * s.run; // 이 x 부터 계단 밑을 걸어 다닐 수 있음 (밑 공간 1.3m 이상 = 아바타 키)
    const xhA = headX(STA), xhB = headX(STB);
    CB(3.0, xhA, -3.86, -3.72); CB(xhA, 8.95, -3.86, -3.72, F1 + 0.3); CB(xhA - 0.05, xhA + 0.05, STA.ly0, STA.ly1, -Infinity, F1 + 0.3); CB(2.9, 3.0, ys[0], -3.72, F2 - 0.3);
    CB(-6.5, xhB, -0.99, -0.87, F2 - 0.3); CB(xhB, -0.25, -0.99, -0.87, F2 + 0.3); CB(-6.5, xhB, -2.48, -2.36, F2 - 0.3); CB(xhB, -0.25, -2.48, -2.36, F2 + 0.3);
    CB(xhB - 0.05, xhB + 0.05, STB.ly0, STB.ly1, F2 - 0.3, F2 + 0.3); CB(-6.95, -6.5, -2.4, -0.92, F3 - 0.3);
    // ---------- 봉안함 ----------
    // 봉안 칸 = 안으로 파인 벽감 (테마2 등대 칸처럼: 크림색 테 · 안쪽 벽 · 선반 · 따뜻한 불빛 뒷판 · 놋쇠 이름패)
    // 2026-12-22 그래픽 고급화: 앞 테 = 옷칠 광 + 금박 두 줄(테 조각마다), 뒷판 = 가운데가 밝은 둥근 불빛(한 색으로 하얗게 뜨던 것)
    const nicheTex = (fill, line) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = line; g.lineWidth = 7; g.strokeRect(6, 6, 116, 116); g.strokeStyle = 'rgba(70,40,15,.45)'; g.lineWidth = 3; g.strokeRect(17, 17, 94, 94); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const nicheGlowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 58, 6, 64, 64, 92); gr.addColorStop(0, '#fff6e6'); gr.addColorStop(0.55, '#f6cf98'); gr.addColorStop(1, '#a8703c'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const nicheMat = (prem) => [
      new T.MeshStandardMaterial({ map: nicheTex(prem ? '#4a2e1e' : '#7b3a26', '#d9b25a'), roughness: 0.32, metalness: 0.1 }), // 0 앞 테
      new T.MeshStandardMaterial({ color: prem ? 0x8a6448 : 0xb08a62, roughness: 0.9, metalness: 0, emissive: 0x6a3e1c, emissiveIntensity: 0.35 }), // 1 안쪽 벽
      new T.MeshStandardMaterial({ map: nicheGlowTex, emissiveMap: nicheGlowTex, color: 0xffffff, emissive: 0xffc890, emissiveIntensity: 0.8, roughness: 0.7, metalness: 0 }), // 2 불빛 뒷판
      brass, // 3 이름패
      new T.MeshStandardMaterial({ color: prem ? 0x8a6040 : 0xd2b48c, roughness: 0.7, metalness: 0 }),                         // 4 선반
    ];
    const NM = [nicheMat(false), nicheMat(true)];
    function cellGeo(cw, ch, d) { // 앞면 z=0, 안쪽은 -z 로 d 만큼 파임. 가운데 (0,0)
      const pos = [], nor = [], uv = [], groups = [];
      let cur = -1, start = 0, cnt = 0;
      const quad = (a, b, c, e, n, g) => { { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; if ((u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] < 0) { const t = b; b = e; e = t; } } if (g !== cur) { if (cur >= 0) groups.push([start, cnt - start, cur]); cur = g; start = cnt; } for (const p of [a, b, c, a, c, e]) { pos.push(...p); nor.push(...n); } uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); cnt += 6; };
      const bs = 0.07, bt = 0.07, bb = 0.11, W = cw / 2, H = ch / 2, ox = W - bs, oyT = H - bt, oyB = -H + bb, sh = 0.03;
      // 앞 테 (네 조각)
      quad([-W, oyT, 0], [W, oyT, 0], [W, H, 0], [-W, H, 0], [0, 0, 1], 0);
      quad([-W, -H, 0], [W, -H, 0], [W, oyB, 0], [-W, oyB, 0], [0, 0, 1], 0);
      quad([-W, oyB, 0], [-ox, oyB, 0], [-ox, oyT, 0], [-W, oyT, 0], [0, 0, 1], 0);
      quad([ox, oyB, 0], [W, oyB, 0], [W, oyT, 0], [ox, oyT, 0], [0, 0, 1], 0);
      // 안쪽 벽: 왼 · 오 · 천장
      quad([-ox, oyB, -d], [-ox, oyB, 0], [-ox, oyT, 0], [-ox, oyT, -d], [1, 0, 0], 1);
      quad([ox, oyB, 0], [ox, oyB, -d], [ox, oyT, -d], [ox, oyT, 0], [-1, 0, 0], 1);
      quad([-ox, oyT, 0], [ox, oyT, 0], [ox, oyT, -d], [-ox, oyT, -d], [0, -1, 0], 1);
      // 뒷판 (불빛)
      quad([ox, oyB, -d], [-ox, oyB, -d], [-ox, oyT, -d], [ox, oyT, -d], [0, 0, 1], 2);
      // 놋쇠 이름패 (아래 테 위)
      const pw = Math.min(0.32, cw * 0.25), py = (-H + oyB) / 2;
      quad([-pw / 2, py - 0.025, 0.004], [pw / 2, py - 0.025, 0.004], [pw / 2, py + 0.025, 0.004], [-pw / 2, py + 0.025, 0.004], [0, 0, 1], 3);
      // 선반 (바닥 + 앞 턱)
      quad([-ox, oyB, 0], [ox, oyB, 0], [ox, oyB, -d], [-ox, oyB, -d], [0, 1, 0], 4);
      quad([-ox, oyB, 0.0], [ox, oyB, 0.0], [ox, oyB + sh, 0.0], [-ox, oyB + sh, 0.0], [0, 0, 1], 4);
      groups.push([start, cnt - start, cur]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      for (const [s, c, m] of groups) g.addGroup(s, c, m);
      return g;
    }
    const m4 = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), pv = new T.Vector3();
    function cabinet(o) { // o: cx, cly, len, nx, nly(벽에서 나오는 방향, 평면 y), rows, cw, ch, fy, y0, dep, floorNo, floorName, wall, tag, bay, bot, top, prem
      const cz = Z(o.cly), nz = -o.nly, nx = o.nx, tx = -nz, tz = nx, alongX = Math.abs(nz) > 0, dep = o.dep, d = Math.min(0.3, dep - 0.08);
      const shelfH = o.rows * o.ch + 0.16, yb = o.fy + o.y0 - 0.08, body = walnut; // 2026-12-22 고급화: 몸체도 호두나무(옻칠 칸과 어울리게)
      const bx = (w, h, dd, mat, off, y, t = 0) => box(alongX ? w : dd, h, alongX ? dd : w, mat, o.cx + nx * off + tx * t, y, cz + nz * off + tz * t, P0, false);
      bx(o.len, shelfH, dep - d - 0.02, body, (dep - d - 0.02) / 2, yb + shelfH / 2);                          // 몸체 (칸 뒤)
      bx(o.len, 0.08, d, body, dep - d / 2, yb + 0.04); bx(o.len, 0.08, d, body, dep - d / 2, yb + shelfH - 0.04); // 위 · 아래 테
      for (const s of [-1, 1]) bx(0.05, shelfH, d, body, dep - d / 2, yb + shelfH / 2, s * (o.len / 2 - 0.025)); // 양 끝 테
      bx(o.len - 0.04, o.y0 - 0.08, dep - 0.08, walnut, (dep - 0.08) / 2, o.fy + (o.y0 - 0.08) / 2);   // 받침 (안으로 들임)
      bx(o.len, 0.03, 0.03, led, dep + 0.01, yb + shelfH + 0.02);                                       // 위 LED 줄
      bx(o.len + 0.02, 0.03, dep + 0.01, brass, (dep + 0.01) / 2 + 0.01, yb + shelfH - 0.009); // (2027-01-02 점검) 윗면이 몸체 · 위 테 윗면과 같은 높이, 뒷면이 몸체 뒷면과 같은 면이라 깜빡였음 → 6mm 위로 · 뒤 1cm 띄움
      const cols = Math.max(1, Math.round((o.len - 0.1) / o.cw)), cw = (o.len - 0.1) / cols;
      const im = new T.InstancedMesh(cellGeo(cw, o.ch, d), NM[o.prem ? 1 : 0], cols * o.rows);
      q.setFromAxisAngle(UP, Math.atan2(nx, nz)); let k = 0;
      for (let r = 0; r < o.rows; r++) for (let c = 0; c < cols; c++) {
        const t = (c - (cols - 1) / 2) * cw, y = o.fy + o.y0 + r * o.ch + o.ch / 2, x = o.cx + tx * t + nx * dep, z = cz + tz * t + nz * dep;
        m4.compose(pv.set(x, y, z), q, one); im.setMatrixAt(k, m4);
        NICHES.push({ id: 'T3-H' + o.floorNo + o.tag + o.bay + '-' + (r + 1) + '-' + (c + 1), side: o.wall, bay: o.bay, row: r + 1, col: c + 1, x: x * K, y, z: WZ(z), nx, nz, w: cw * K, h: o.ch, back: d * K, floor: o.floorNo, inst: k, mesh: im, label: '별빛전 ' + o.floorName + ' ' + o.wall + ' ' + o.bay + '칸 · ' + (r + 1) + '단 ' + (c + 1) + '번 자리' });
        k++;
      }
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = false; P0.add(im); nicheMeshes.push(im);
      const dd = dep + 0.08;
      if (alongX) hbox(o.cx - o.len / 2, o.cx + o.len / 2, Math.min(cz, cz + nz * dd), Math.max(cz, cz + nz * dd), o.top ?? Infinity, o.bot ?? -Infinity);
      else hbox(Math.min(o.cx, o.cx + nx * dd), Math.max(o.cx, o.cx + nx * dd), cz - o.len / 2, cz + o.len / 2, o.top ?? Infinity, o.bot ?? -Infinity);
      return cols * o.rows;
    }
    const S1 = { rows: 6, cw: 1.3, ch: 0.59, y0: 0.3, dep: 0.36, floorNo: 1, floorName: '1층 추모홀', fy: F1, top: F2 - 0.3 };
    const S2 = { rows: 5, cw: 1.3, ch: 0.59, y0: 0.28, dep: 0.36, floorNo: 2, floorName: '2층 봉안실', fy: F2, bot: F2 - 0.3, top: F3 - 0.3 };
    const S3 = { rows: 3, cw: 1.5, ch: 0.7, y0: 0.4, dep: 0.42, floorNo: 3, floorName: '3층 별빛 가족실', fy: F3, bot: F3 - 0.3, prem: true };
    const cnt = [0, 0, 0];
    // 1층: 북쪽 벽 양옆(가운데 = 추모단) · 동서 벽 — 기둥 앞을 덮는 긴 장
    for (const sx of [-1, 1]) cnt[0] += cabinet({ ...S1, dep: 0.64, cx: sx * 6.68, cly: ys[3] - 0.06, len: 7.45, nx: 0, nly: -1, wall: '북쪽 벽', tag: 'N', bay: sx < 0 ? 1 : 2 });
    for (const sx of [-1, 1]) cnt[0] += cabinet({ ...S1, dep: 0.64, cx: sx * (xs[5] - 0.06), cly: 0, len: 10.1, nx: -sx, nly: 0, wall: sx < 0 ? '서쪽 벽' : '동쪽 벽', tag: sx < 0 ? 'W' : 'E', bay: 1 });
    // 2층: 북쪽 벽 (두 장) · 동서 벽 · 가운데 양면 봉안장
    for (const sx of [-1, 1]) cnt[1] += cabinet({ ...S2, dep: 0.45, cx: sx * 5.12, cly: W2[3], len: 10.1, nx: 0, nly: -1, wall: '북쪽 벽', tag: 'N', bay: sx < 0 ? 1 : 2 });
    for (const sx of [-1, 1]) cnt[1] += cabinet({ ...S2, dep: 0.45, cx: sx * W2[1], cly: -0.2, len: 9.8, nx: -sx, nly: 0, wall: sx < 0 ? '서쪽 벽' : '동쪽 벽', tag: sx < 0 ? 'W' : 'E', bay: 1 });
    B(0.78, 6.22, 1.22, 1.28, F2, F2 + 0.28 + 4 * 0.59 + 0.1, walnut); // (2026-12-14 깜빡임 2차) 양면장 끝면이 가운데 판 끝면과 같은 면 → 판을 2cm 내밀어 마구리로                              // 양면장 가운데 판
    cnt[1] += cabinet({ ...S2, rows: 4, cx: 3.5, cly: 1.25, len: 5.4, nx: 0, nly: 1, dep: 0.3, wall: '가운데 봉안장 북면', tag: 'IN', bay: 1 });
    cnt[1] += cabinet({ ...S2, rows: 4, cx: 3.5, cly: 1.25, len: 5.4, nx: 0, nly: -1, dep: 0.3, wall: '가운데 봉안장 남면', tag: 'IS', bay: 1 });
    // 3층: 동쪽 벽 · 서쪽 벽(계단 구멍 옆은 비움) — 큰 프리미엄 칸
    cnt[2] += cabinet({ ...S3, cx: 6.84, cly: 0, len: 4.6, nx: -1, nly: 0, wall: '동쪽 벽', tag: 'E', bay: 1 });
    cnt[2] += cabinet({ ...S3, cx: -6.84, cly: 0.8, len: 3.2, nx: 1, nly: 0, wall: '서쪽 벽', tag: 'W', bay: 1 });
    const loader0 = new T.TextureLoader(LM);
    // ---------- 1층 추모홀: 추모단 ----------
    const lB = ys[3] - 0.07;
    B(-2.95, 2.95, lB - 0.12, lB, F1, C1, tm(slatTex, 5.9 / 1.2, 1));                                  // 오크 루버 벽
    // 현판: 짙은 호두나무 바탕 + 금박 글씨 (천장에 안 잘리게 C1 아래로)
    { const pt = canvasTex(1024, 240, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a2e1c'); gr.addColorStop(0.5, '#3a2314'); gr.addColorStop(1, '#2c190e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = '#d8b25a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 2.5; g.strokeRect(30, 30, w - 60, h - 60);
        g.fillStyle = '#d8b25a'; for (const [x, y] of [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
        g.textAlign = 'center'; g.textBaseline = 'middle';
        const sgT = ((typeof window !== 'undefined' && window.__pswTx) || ((s) => s))('별빛 봉안당'); // 번역되면 길어짐 → 글자 크기를 줄여 맞춤
        for (let z = 118; z >= 40; z -= 4) { g.font = 'bold ' + z + 'px "Noto Serif KR", "Nanum Myeongjo", serif'; if (g.measureText(sgT).width <= w - 100) break; }
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(sgT, w / 2 + 3, h / 2 + 7);
        const tg = g.createLinearGradient(0, h * 0.25, 0, h * 0.8); tg.addColorStop(0, '#fff0b8'); tg.addColorStop(0.5, '#e0b85a'); tg.addColorStop(1, '#b8892e'); g.fillStyle = tg; g.fillText(sgT, w / 2, h / 2 + 4); });
      const pY = F1 + 3.77;
      B(-1.03, 1.03, lB - 0.19, lB - 0.12, pY - 0.25, pY + 0.25, walnut);
      const pm = new T.Mesh(new T.PlaneGeometry(1.95, 0.44), new T.MeshStandardMaterial({ map: pt, roughness: 0.5, metalness: 0.1, emissive: 0xffffff, emissiveMap: pt, emissiveIntensity: 0.18 }));
      pm.position.set(0, pY, Z(lB - 0.195)); P0.add(pm); }
    // 한복 입고 반려동물을 안은 초상 액자 8점 (1층 추모단 양옆 2 · 2층 남쪽 벽 3 · 3층 3)
    { const gD = new T.MeshStandardMaterial({ color: 0x8a6424, metalness: 0.45, roughness: 0.38, emissive: 0x2a1a06, emissiveIntensity: 0.4 });
      const gB = new T.MeshStandardMaterial({ color: 0xe0b45a, metalness: 0.4, roughness: 0.28, emissive: 0x5a3a10, emissiveIntensity: 0.45 });
      const matC = new T.MeshStandardMaterial({ color: 0xf3e8d2, roughness: 0.9 });
      const lampM = new T.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffd9a0, emissiveIntensity: 1.2 });
      const portrait = (k, cx, fY, wl, face, PW, op = {}) => {
        const PHh = PW * (op.ar || 1152 / 928), MAT = op.mat ?? PW * 0.08, MOLD = op.mold ?? PW * 0.15, OW = PW + 2 * (MAT + MOLD), OH = PHh + 2 * (MAT + MOLD), s = face === 0 ? -1 : 1;
        const L = (d0, d1) => [Math.min(wl + s * d0, wl + s * d1), Math.max(wl + s * d0, wl + s * d1)];
        const ring = (w, h, th, d0, d1, m) => { const [a, b] = L(d0, d1);
          B(cx - w / 2, cx + w / 2, a, b, fY + h / 2 - th, fY + h / 2, m); B(cx - w / 2, cx + w / 2, a, b, fY - h / 2, fY - h / 2 + th, m);
          B(cx - w / 2, cx - w / 2 + th, a, b, fY - h / 2 + th, fY + h / 2 - th, m); B(cx + w / 2 - th, cx + w / 2, a, b, fY - h / 2 + th, fY + h / 2 - th, m); };
        { const [a, b] = L(0.0, 0.03); B(cx - OW / 2, cx + OW / 2, a, b, fY - OH / 2, fY + OH / 2, walnut); }
        ring(OW, OH, MOLD * 0.3, 0.03, 0.15, gD);
        ring(OW - MOLD * 0.5, OH - MOLD * 0.5, MOLD * 0.62, 0.03, 0.12, gB);
        ring(PW + 2 * MAT + 0.04, PHh + 2 * MAT + 0.04, 0.025, 0.03, 0.13, gD);
        { const [a, b] = L(0.03, 0.05); B(cx - PW / 2 - MAT, cx + PW / 2 + MAT, a, b, fY - PHh / 2 - MAT, fY + PHh / 2 + MAT, matC); } // (2026-12-13 깜빡임 점검) 바탕 · 그림 사이를 2cm로 벌림 (멀리서 겹쳐 깜빡이던 것)
        const fn = typeof k === 'number' ? 'hanbok-pet-' + k + '.jpg' : k, url0 = (globalThis.__glbMap || {})[fn] || assetBase + 'theme3/tex/' + fn;
        const pmat = new T.MeshStandardMaterial({ color: 0xe9dcc2, roughness: 0.65 });
        const ld = (u, n) => loader0.load(u, (tx) => { capTex(tx, 512); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; pmat.map = tx; pmat.emissive.set(0xffffff); pmat.emissiveMap = tx; pmat.emissiveIntensity = 0.14; pmat.color.set(0xffffff); pmat.needsUpdate = true; }, undefined, () => { if (n < 4) setTimeout(() => ld(url0 + (url0.includes('?') ? '&' : '?') + 'r=' + Date.now(), n + 1), 1200 * (n + 1)); });
        ld(url0, 0);
        const m = new T.Mesh(new T.PlaneGeometry(PW, PHh), pmat);
        m.position.set(cx, fY, Z(wl + s * 0.07)); m.rotation.y = face; P0.add(m);
        // 액자등 (놋쇠 막대 + 따뜻한 빛)
        if (op.lamp !== false) { const [a, b] = L(0.03, 0.2); B(cx - 0.015, cx + 0.015, a, b, fY + OH / 2 + 0.08, fY + OH / 2 + 0.11, brass); }
        if (op.lamp !== false) { const [a, b] = L(0.17, 0.25); B(cx - OW * 0.3, cx + OW * 0.3, a, b, fY + OH / 2 + 0.06, fY + OH / 2 + 0.12, brass); B(cx - OW * 0.28, cx + OW * 0.28, a, b, fY + OH / 2 + 0.05, fY + OH / 2 + 0.06, lampM); }
      };
      { const ar = 672 / 1584, PW = 3.6, OH = PW * ar + 2 * (0.07 + 0.12); portrait('hanbok-walk.jpg', 0, F1 + 1.52 + OH / 2, lB - 0.12, 0, PW, { ar, mat: 0.07, mold: 0.12, lamp: false }); }
      for (const [k, x] of [[3, 0.85], [9, 4.8], [5, 8.75]]) portrait(k, x, F2 + 1.7, W2[2] + 0.02, Math.PI, 1.3);
      portrait(6, 4.8, F3 + 1.45, -2.63, Math.PI, 0.85); portrait(2, 1.15, F3 + 1.45, -2.63, Math.PI, 0.85); portrait(7, 0, F3 + 1.45, 2.63, 0, 0.85); portrait(8, -4.8, F3 + 1.45, 2.63, 0, 0.85); portrait(1, 4.8, F3 + 1.45, 2.63, 0, 0.85); portrait(4, -4.8, F3 + 1.45, -2.63, Math.PI, 0.85); }
    B(-1.5, 1.5, lB - 1.3, lB - 0.5, F1, F1 + 0.12, walnut); B(-1.3, 1.3, lB - 1.2, lB - 0.6, F1 + 0.12, F1 + 0.95, oak); B(-1.32, 1.32, lB - 1.22, lB - 0.58, F1 + 0.95, F1 + 0.99, brass);
    const top = F1 + 0.99, za = lB - 0.9;
    { // ---- 추모단 소품: 비단 러너 · 놋쇠 촛대 · 백자 화병과 흰 국화 · 연꽃 받침 별 · 향로 ----
      const brassM = new T.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.7, roughness: 0.3, emissive: 0x3a2808, emissiveIntensity: 0.55 });
      const porc = new T.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.2, metalness: 0.02, emissive: 0x2c2822, emissiveIntensity: 0.3 });
      const lathe = (pts, mat, seg = 32, sy = 1) => new T.Mesh(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y * sy)), seg), mat);
      const at = (m, x, y, l) => { m.position.set(x, y, Z(l)); P0.add(m); return m; };
      // 비단 러너
      { const rt = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#7a1f2b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b25a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
          g.fillStyle = 'rgba(217,178,90,.6)'; for (let y = 56; y < h - 40; y += 56) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; g.lineTo(w / 2 + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } });
        const rm = new T.MeshStandardMaterial({ map: rt, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); // (2026-12-13 깜빡임 점검) 추모단 면에 바짝 붙은 러너 → 앞으로 당겨 그림 + 1.2cm 띄움
        B(-0.34, 0.34, lB - 1.232, lB - 0.6, top, top + 0.012, rm); B(-0.34, 0.34, lB - 1.252, lB - 1.234, F1 + 0.42, top + 0.012, rm); }
      // 놋쇠 촛대 + 초 (2026-12-14 초 실사화: 녹아 파인 윗면 · 고인 촛농 · 흘러내린 촛농 · 그을린 심지 · 셰이더 불꽃 · 제단 위 빛 웅덩이, 촛대는 놋 얼룩·때)
      cdBrass(brassM);
      { const cdF = [], cdP = [];
        for (const sx of [-1, 1]) {
          const x = sx * 1.02, l = za + 0.08, Hc = sx < 0 ? 0.2 : 0.182, melt = sx < 0 ? 0.55 : 0.95, ph = sx * 2.1 + 1;
          at(lathe([[0, 0], [0.095, 0], [0.1, 0.012], [0.068, 0.028], [0.03, 0.045], [0.02, 0.13], [0.034, 0.15], [0.03, 0.16], [0.062, 0.172], [0.066, 0.186], [0.038, 0.19], [0, 0.19]], brassM, 32), x, top, l);
          const cd = cdCandle(0.032, Hc, melt, 31 + sx, ph); at(cd.body, x, top + 0.19, l); at(cd.wick, x, top + 0.19, l);
          cdF.push([x, top + 0.19 + cd.tipY, Z(l), ph]); cdP.push({ x, y: top + 0.004, z: Z(l), ph, w: 0.62, h: 0.62, k: 0.45, flat: true });
        }
        P0.add(cdFlames(cdF)); P0.add(cdGlows(cdP)); }
      // 백자 화병 + 흰 국화
      const stemM = new T.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.7 }), leafM = new T.MeshStandardMaterial({ color: 0x3f6b35, roughness: 0.7 });
      const petalM = new T.MeshStandardMaterial({ color: 0xfbfaf4, roughness: 0.55, emissive: 0x3a3a34, emissiveIntensity: 0.35 }), centerM = new T.MeshStandardMaterial({ color: 0xe6c64a, roughness: 0.6, emissive: 0x3a2e08, emissiveIntensity: 0.4 });
      const blob = new T.SphereGeometry(1, 10, 8), flowers = [];
      for (const sx of [-1, 1]) {
        const x = sx * 0.6, l = za + 0.1;
        at(lathe([[0, 0], [0.05, 0], [0.056, 0.01], [0.068, 0.05], [0.09, 0.13], [0.094, 0.18], [0.08, 0.225], [0.047, 0.26], [0.032, 0.28], [0.038, 0.292], [0.043, 0.3], [0.03, 0.3], [0.027, 0.28], [0, 0.28]], porc, 40, 0.85), x, top, l);
        const band = at(new T.Mesh(new T.TorusGeometry(0.093, 0.0035, 6, 40), new T.MeshStandardMaterial({ color: 0x2f4f8a, roughness: 0.4 })), x, top + 0.155, l); band.rotation.x = Math.PI / 2;
        const mouth = new T.Vector3(x, top + 0.25, Z(l));
        for (const [dx, dy, dz, r] of [[0, 0.42, 0.02, 0.07], [-0.085, 0.38, 0.03, 0.06], [0.085, 0.385, -0.01, 0.06], [-0.05, 0.345, -0.07, 0.055], [0.055, 0.34, 0.075, 0.055], [0.0, 0.33, 0.09, 0.05], [-0.1, 0.32, -0.03, 0.048]]) {
          const p1 = new T.Vector3(x + dx, top + dy, Z(l + dz)), p0 = mouth.clone().add(new T.Vector3(dx * 0.15, 0, -dz * 0.15));
          const st = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0045, 1, 5), stemM); st.position.copy(p0).add(p1).multiplyScalar(0.5); st.scale.y = p0.distanceTo(p1); st.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); P0.add(st);
          flowers.push([p1, r]);
        }
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + sx; const lf = new T.Mesh(blob, leafM); lf.scale.set(0.05, 0.007, 0.022); lf.position.set(x + Math.cos(a) * 0.055, top + 0.27 + (i % 3) * 0.025, Z(l) + Math.sin(a) * 0.055); lf.rotation.set(0, -a, 0.45); P0.add(lf); }
      }
      { const RINGS = 3, PER = 16, im = new T.InstancedMesh(blob, petalM, flowers.length * RINGS * PER), cm = new T.InstancedMesh(blob, centerM, flowers.length);
        const m4 = new T.Matrix4(), q = new T.Quaternion(), qf = new T.Quaternion().setFromEuler(new T.Euler(0.55, 0, 0)), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(); let k = 0;
        flowers.forEach(([c, r], fi) => {
          for (let ring = 0; ring < RINGS; ring++) for (let i = 0; i < PER; i++) {
            const a = (i / PER) * Math.PI * 2 + ring * 0.2, rr = r * (0.52 - ring * 0.15), el = 0.15 + ring * 0.5;
            v.set(Math.cos(a) * rr, r * (0.05 + ring * 0.12), Math.sin(a) * rr).applyQuaternion(qf).add(c);
            e.set(0, -a, el, 'YZX'); q.setFromEuler(e).premultiply(qf);
            m4.compose(v, q, sc.set(r * (0.5 - ring * 0.1), r * 0.06, r * 0.12)); im.setMatrixAt(k++, m4);
          }
          m4.compose(v.set(0, r * 0.12, 0).applyQuaternion(qf).add(c), qf, sc.set(r * 0.2, r * 0.1, r * 0.2)); cm.setMatrixAt(fi, m4);
        });
        im.instanceMatrix.needsUpdate = cm.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); cm.computeBoundingSphere(); P0.add(im); P0.add(cm); }
      // 연꽃 받침 위에 천천히 도는 별
      at(lathe([[0, 0], [0.12, 0], [0.125, 0.018], [0.09, 0.035], [0.04, 0.05], [0.03, 0.09], [0.05, 0.1], [0.1, 0.12], [0, 0.12]], brassM, 32), 0, top, za + 0.12);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, p = new T.Mesh(blob, brassM); p.scale.set(0.035, 0.012, 0.022); p.position.set(Math.cos(a) * 0.085, top + 0.118, Z(za + 0.12) + Math.sin(a) * 0.085); p.rotation.set(0, -a, 0.6); P0.add(p); }
      { const shp = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.062 : 0.15; i ? shp.lineTo(Math.cos(a) * r, Math.sin(a) * r) : shp.moveTo(Math.cos(a) * r, Math.sin(a) * r); } shp.closePath();
        const sg = new T.ExtrudeGeometry(shp, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3 }); sg.center();
        const star = at(new T.Mesh(sg, new T.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xffcc66, emissiveIntensity: 1.15, roughness: 0.18, metalness: 0.35 })), 0, top + 0.12 + 0.19, za + 0.12);
        star.onBeforeRender = () => { star.rotation.y = performance.now() / 1000 * 0.6; };
        const sp = new T.Sprite(M.glow); sp.position.copy(star.position); sp.scale.setScalar(0.85); P0.add(sp); }
      // 향로 (세 발 놋쇠 그릇 + 향 세 개)
      { const hl = za - 0.22; at(lathe([[0, 0.03], [0.07, 0.03], [0.085, 0.05], [0.09, 0.08], [0.082, 0.1], [0.088, 0.105], [0.07, 0.105], [0, 0.09]], brassM, 28), 0, top, hl);
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; at(new T.Mesh(new T.CylinderGeometry(0.008, 0.006, 0.035, 6), brassM), Math.cos(a) * 0.055, top + 0.017, hl + Math.sin(a) * 0.055); }
        for (const [dx, tilt] of [[-0.02, -0.12], [0, 0], [0.02, 0.12]]) { const st = at(new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.17, 5), new T.MeshStandardMaterial({ color: 0x6a2a1a, roughness: 0.8 })), dx, top + 0.18, hl); st.rotation.z = tilt;
          const tip = at(new T.Mesh(new T.SphereGeometry(0.005, 6, 4), new T.MeshBasicMaterial({ color: 0xff5a2a })), dx - Math.sin(tilt) * 0.085, top + 0.18 + Math.cos(tilt) * 0.085, hl); } }
    }
    CB(-1.55, 1.55, lB - 1.35, lB, -Infinity, F2 - 0.3); // 추모단: 1층만 막음 (2층 같은 자리는 다닐 수 있게)
    // 돌 길 (출입구 → 추모단) · 벤치 · 매달린 등
    // (2026-12-12 대표 제안 4-5) 흰 얼룩 = 밝은 회색 길에 생기던 반사광 → 반사 없는(거친) 붉은 추모 카펫 + 금색 테로 바꿈
    { const runT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#7d2b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a04a'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); g.fillStyle = 'rgba(201,160,74,.35)'; for (let y = 32; y < h; y += 64) { g.beginPath(); g.arc(w / 2, y, 10, 0, Math.PI * 2); g.fill(); } }); runT.wrapT = T.RepeatWrapping; runT.repeat.set(1, Math.max(1, Math.round((lB - 1.35 - ys[0]) / 1.6)));
      hP(-0.8, 0.8, ys[0] + 0.05, lB - 1.35, F1 + 0.006, new T.MeshStandardMaterial({ map: runT, roughness: 1, metalness: 0 })); }
    { const RB = []; for (const l of [1.2, -0.8]) for (const sx of [-1, 1]) { const x0 = sx < 0 ? -3.6 : 1.0, x1 = sx < 0 ? -1.0 : 3.6; RB.push([(x0 + x1) / 2, F1, Z(l), 0, [2.05, 0.62, 0.36]]); CB(x0, x1, l - 0.24, l + 0.24, -Infinity, F1 + 0.6); } placeProps(T, P0, 'tea-table-cn', RB, { name: 'pal-hall-bench' }); } // 상자 벤치 → 실사 나무 긴 의자
    const shade = new T.MeshStandardMaterial({ color: 0xfff0d0, emissive: 0xffd9a0, emissiveIntensity: 1.1, roughness: 0.6 });
    const pendant = (x, ly, yTop, len) => { const c = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, len), walnut); c.position.set(x, yTop - len / 2, Z(ly)); P0.add(c); const s = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 0.32, 16, 1, true), shade); s.material.side = T.DoubleSide; s.position.set(x, yTop - len, Z(ly)); P0.add(s); const sp = new T.Sprite(M.glow); sp.position.set(x, yTop - len - 0.1, Z(ly)); sp.scale.setScalar(0.9); P0.add(sp); };
    for (const x of [-2.3, 2.3]) for (const l of [1.2, -0.8]) pendant(x, l, C1, 1.3);
    // 층별 안내 · 전시 (입구 서쪽)
    // (2026-12-12 대표 제안 4-1) 층별 안내: 기둥에서 떼어 입구 통로 옆(카펫 왼쪽)으로 옮김 · 들어오는 쪽을 보고,
    // 가까이 오면 보는 사람 쪽으로 천천히 돌아섬 · 글씨 크게 + 진한 색 · 자리 수는 실제 칸 수(cnt)에서 자동으로 셈
    { const tx = canvasTex(1024, 760, (g, w, h) => {
        g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2216'; g.fillRect(0, 0, w, 136);
        g.fillStyle = '#ffe9b8'; g.font = 'bold 70px "Pretendard", "Noto Sans KR", sans-serif'; g.textBaseline = 'middle'; g.fillText('별빛전 층별 안내', 48, 70);
        const rows = [['3F', '별빛 가족실', cnt[2]], ['2F', '봉안실', cnt[1]], ['1F', '추모홀', cnt[0]]];
        rows.forEach(([f, n, c], i) => { const y = 214 + i * 128; g.fillStyle = '#8a2a1e'; g.fillRect(48, y - 44, 112, 88); g.fillStyle = '#fff3d6'; g.font = 'bold 56px "Pretendard", sans-serif'; g.textAlign = 'center'; g.fillText(f, 104, y + 2); g.textAlign = 'left'; g.fillStyle = '#1e140e'; g.font = 'bold 60px "Pretendard", "Noto Sans KR", sans-serif'; g.fillText(n, 192, y); g.fillStyle = '#5b3b26'; g.font = '600 50px "Pretendard", sans-serif'; g.textAlign = 'right'; g.fillText(c + '자리', w - 48, y); g.textAlign = 'left'; g.fillStyle = 'rgba(91,59,38,.25)'; g.fillRect(48, y + 58, w - 96, 3); });
        g.fillStyle = '#2a1a10'; g.font = '600 46px "Pretendard", "Noto Sans KR", sans-serif'; g.fillText('↗ 계단은 입구 오른쪽(동쪽)에 있어요', 48, h - 74);
      });
      const sg = new T.Group(); sg.position.set(-1.75, F1, Z(-4.35)); P0.add(sg);
      const post = new T.Mesh(new T.BoxGeometry(0.1, 0.95, 0.1), walnut); post.position.y = 0.475; sg.add(post);
      const foot = new T.Mesh(new T.BoxGeometry(0.5, 0.05, 0.36), walnut); foot.position.y = 0.025; sg.add(foot);
      const frame = new T.Mesh(new T.BoxGeometry(1.48, 1.12, 0.06), walnut); frame.position.y = 1.45; sg.add(frame);
      const face = new T.Mesh(new T.PlaneGeometry(1.38, 1.02), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); face.position.set(0, 1.45, 0.042); sg.add(face); // (2026-12-14 깜빡임 2차) 판과 2mm → 1.2cm
      const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.042; sg.add(back);
      sg.rotation.y = 0.35; guideSign = sg; CB(-2.15, -1.35, -4.55, -4.15, -Infinity, F1 + 2); }
    wallPanel('별빛전 이야기', ['궁궐 정전을 본뜬 3층 집이에요.', '1층 추모홀에서 인사하고,', '2층 봉안실 · 3층 가족실에서', '아이를 만나요.'], -8.12, F1 + 1.9, ys[0] + 0.07, Math.PI, 1.58);
    wallPanel('봉안 안내', ['칸을 누르면 자리 번호가 보여요.', '번호로 자리를 찾아오세요.', '꽃 · 편지는 추모단 앞에.'], -9.88, F1 + 1.9, ys[0] + 0.07, Math.PI, 1.58);
    { B(-7.4, -6.2, -4.3, -3.5, F1, F1 + 0.95, oak); B(-7.35, -6.25, -4.25, -3.55, F1 + 0.95, F1 + 1.6, glass); const fig = hanbokFigure(); fig.scale.setScalar(0.5); fig.position.set(-6.8, F1 + 0.955, Z(-3.9)); fig.rotation.y = Math.PI; fig.name = 'hanbok-figure'; P0.add(fig);
      { // Tripo 피규어 (한복 소녀 + 말티즈) · 로드되면 임시 피규어를 대신함
        const fu = (globalThis.__glbMap || {})['hanbok-figure-v1.glb'] || assetBase + 'theme3/models/hanbok-figure-v1.glb';
        const goF = (n) => new GLTFLoader(LM).load(fu, (g) => {
          const root = g.scene, bb = new T.Box3().setFromObject(root), sz = bb.getSize(new T.Vector3()), s = 0.52 / sz.y;
          root.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; for (const mt of [].concat(m.material)) { if ('metalness' in mt) { mt.metalness = 0; mt.roughness = 0.5; } if (mt.map) mt.map.anisotropy = 4; mt.needsUpdate = true; } });
          const ctr = bb.getCenter(new T.Vector3()); root.position.set(-ctr.x, -bb.min.y, -ctr.z);
          const hold = new T.Group(); hold.add(root); hold.scale.setScalar(s); hold.rotation.y = FIG_RY; hold.position.set(-6.8, F1 + 0.955 + 0.032, Z(-3.9)); hold.name = 'hanbok-figure-glb'; P0.add(hold);
          const base = new T.Group(); base.position.set(-6.8, F1 + 0.955, Z(-3.9)); P0.add(base);
          const bw = new T.Mesh(new T.CylinderGeometry(0.2, 0.21, 0.032, 48), new T.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.45 })); bw.position.y = 0.016; bw.castShadow = true; base.add(bw);
          const br = new T.Mesh(new T.TorusGeometry(0.202, 0.004, 8, 64), brass); br.rotation.x = Math.PI / 2; br.position.y = 0.032; base.add(br);
          fig.visible = false; renderer.shadowMap.needsUpdate = true;
        }, undefined, () => { if (n < 3) setTimeout(() => goF(n + 1), 2000 * (n + 1)); });
        goF(0);
      } CB(-7.45, -6.15, -4.35, -3.45, -Infinity, F1 + 2); }
    // ---------- 2층 봉안실: 전시 벽 · 벤치 ----------
    wallPanel('한옥의 짜임', ['기둥 · 보 · 공포가 서로 물려', '못 없이 지붕을 받쳐요.', '이 집의 높은 기둥 8개가', '2층과 3층을 지나요.'], -8.2, F2 + 1.75, W2[2] + 0.04, Math.PI, 1.6);
    wallPanel('단청의 빛', ['처마 밑 단청은 나무를 지키고', '집을 밝혀 주는 색이에요.', '초록 · 주홍 · 노랑 · 남색'], -4.9, F2 + 1.75, W2[2] + 0.04, Math.PI, 1.6);
    wallPanel('별빛전 3층', ['맨 위층은 별빛 가족실.', '가족이 함께 조용히', '아이를 만나는 곳이에요.'], -1.6, F2 + 1.75, W2[2] + 0.04, Math.PI, 1.6);
    B(-7.0, -3.0, -3.65, -3.25, F2 + 0.38, F2 + 0.46, oak); for (const x of [-6.8, -3.3]) B(x, x + 0.1, -3.6, -3.3, F2, F2 + 0.38, walnut); CB(-7.0, -3.0, -3.7, -3.2, F2 - 0.3, F2 + 0.6);
    for (const x of [-4.5, 0, 4.5]) pendant(x, 3.8, C2, 1.0);
    // ---------- 3층 별빛 가족실: 긴 탁자 · 의자 · 창가 벤치 · 방명록 ----------
    // (2026-12-12 대표 제안 4-2) 3층은 좁아서 가운데 긴 탁자 · 의자 · 벽쪽 긴 벤치를 뺌 → 통로 확보
    // 바닥 가운데 얇은 전통 문양 깔개만 둠 (걸을 때 걸리지 않음)
    { const rugT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7a2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b25a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 2; g.strokeRect(28, 28, w - 56, h - 56); g.strokeStyle = 'rgba(216,178,90,.55)'; for (let x = 60; x < w - 40; x += 48) { g.beginPath(); g.arc(x, h / 2, 16, 0, Math.PI * 2); g.stroke(); } });
      hP(-2.6, 4.6, -1.1, 1.1, F3 + 0.004, new T.MeshStandardMaterial({ map: rugT, roughness: 0.9 })); }
    { B(6.2, 6.6, -2.1, -1.7, F3, F3 + 1.0, walnut); const bk = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.36), M.frame); bk.position.set(6.4, F3 + 1.04, Z(-1.9)); bk.rotation.x = -0.25; P0.add(bk); CB(6.15, 6.65, -2.15, -1.65, F3 - 0.3, F3 + 1.3); }
    // 3층 등: 천장에 붙은 낮은 등 (카메라 · 머리를 가리지 않게 짧게)
    pendant(-1.2, 0, C3, 0.3); pendant(2.8, 0, C3, 0.3);
    // ---------- 바깥 2층 현판 ----------
    { const sg = plaque('별빛전', 320, 128, 64); // (2026-12-22) 부속 전각 현판 · 이름표와 같은 궁궐 현판 모양 (단청 띠 · 금 테 · 옻칠 바탕 · 금 글자)
      const s = new T.Mesh(new T.PlaneGeometry(2.7, 1.1), new T.MeshStandardMaterial({ map: sg, roughness: 0.6, emissive: 0xffffff, emissiveMap: sg, emissiveIntensity: 0.15 })); s.position.set(0, y0 + H.zc2 + 0.5, zC + 2.92 + 0.07); s.material.polygonOffset = true; s.material.polygonOffsetFactor = -1; s.material.polygonOffsetUnits = -2; P0.add(s); } // (2026-12-14 깜빡임 2차) 별빛전 현판이 공포(hk_bracket)와 3cm → 7cm
    // ---------- 조명: 내가 있는 층으로 따라감 (그림자 없음) ----------
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const LP = [[[-5, F1 + 3.2, 0.5, 15], [5, F1 + 3.2, 0.5, 15], [0, F1 + 2.8, 3.6, 12]], [[-6, F2 + 2.6, 0, 15], [6, F2 + 2.6, 0, 15], [0, F2 + 3.2, 0, 12]], [[-3.5, F3 + 2.2, 0, 10], [3.5, F3 + 2.2, 0, 10], [0, F3 + 2.2, -1, 8]]];
    const lights = (mob ? [0, 1] : [0, 1, 2]).map(() => { const L = new T.PointLight(0xffdcae, 12, 14, 1.4); P0.add(L); return L; });
    let lastLv = -1;
    hallLightTick = () => {
      // 층별 안내판: 6m 안으로 오면 보는 쪽으로 천천히 돌아섬 (±70°)
      if (guideSign && camera) { const gp = guideSign.getWorldPosition(new T.Vector3()), dx = camera.position.x - gp.x, dz = camera.position.z - gp.z, d = Math.hypot(dx, dz); const want = d < 6 && Math.abs(camera.position.y - gp.y - 1.2) < 3 ? Math.max(-1.2, Math.min(1.2, Math.atan2(dx, dz))) : 0.35; guideSign.rotation.y += (want - guideSign.rotation.y) * 0.08; }
      const ly = (zC - player.z) / K, inside = Math.abs(player.x) / K < xs[5] + 3 && Math.abs(ly) < ys[3] + 3; const lv = ovLv != null ? ovLv : !inside ? 0 : player.y > F3 - 0.6 ? 2 : player.y > F2 - 0.6 ? 1 : 0; if (lv === lastLv) return; lastLv = lv;
      lights.forEach((L, i) => { const p = LP[lv][i]; L.position.set(p[0], p[1], Z(p[2])); L.intensity = p[3] * (mob && i === 0 ? 1.6 : 1); }); };
    hallLightTick();
    // ---------- 충돌: 바깥 벽 · 출입구(2·3층은 막음) · 높은 기둥 · 3층 벽 ----------
    const zF = Z(ys[0]), zB = Z(ys[3]);
    hbox(xs[0] - 0.3, -2.3, zF - 0.25, zF + 0.25); hbox(2.3, xs[5] + 0.3, zF - 0.25, zF + 0.25); hbox(-2.3, 2.3, zF - 0.25, zF + 0.25, Infinity, F1 + 1.0);
    hbox(xs[0] - 0.3, xs[5] + 0.3, zB - 0.25, zB + 0.25);
    for (const sx of [-1, 1]) hbox(sx * xs[5] - 0.25, sx * xs[5] + 0.25, zB - 0.3, zF + 0.3);
    for (const x of xs.slice(1, -1)) for (const y of [ys[1], ys[2]]) hbox(x - 0.34, x + 0.34, Z(y) - 0.34, Z(y) + 0.34);
    CB(-7.3, 7.3, -2.95, -2.65, F3 - 0.3); CB(-7.3, 7.3, 2.65, 2.95, F3 - 0.3); CB(-7.3, -6.95, -2.95, 2.95, F3 - 0.3); CB(6.95, 7.3, -2.95, 2.95, F3 - 0.3);
    console.log('[theme3] 별빛전 봉안당 칸', cnt, cnt[0] + cnt[1] + cnt[2]);
  }
  function hallBody() { // 중층 정전
    const H = P.hall, y0 = P.terrace2.y, z = H.zC;
    box(H.w + 1.2, 0.4, H.d + 1.2, M.stonePlain, 0, y0 + 0.2, z);
    const yb = y0 + 0.4, bays = 5, sp = H.w / bays;
    const xs = []; for (let i = 0; i <= bays; i++) xs.push(-H.w / 2 + i * sp);
    columnsRow(xs, z + H.d / 2, yb, H.h1, 0.28); columnsRow(xs, z - H.d / 2, yb, H.h1, 0.28);
    columnsRow([-H.w / 2, H.w / 2], z, yb, H.h1, 0.28);
    for (let i = 0; i < bays; i++) { const x = -H.w / 2 + (i + 0.5) * sp; const p = box(sp - 0.6, H.h1 - 0.7, 0.12, M.lattice, x, yb + (H.h1 - 0.7) / 2 + 0.15, z + H.d / 2 - 0.25, P_(), false); p.material = M.lattice; }
    box(H.w - 0.2, H.h1 - 0.2, H.d - 0.6, M.wood, 0, yb + H.h1 / 2, z - 0.1);                 // 몸체
    box(H.w + 0.4, 0.55, H.d + 0.4, M.dancheong, 0, yb + H.h1 + 0.25, z);
    hipRoof(H.w, H.d, 1.3, 2.1, 0.75, 0, yb + H.h1 + 0.5, z);                                  // 아래 지붕
    const uw = H.w * 0.72, ud = H.d * 0.62, uy = yb + H.h1 + 1.3;
    box(uw, 2.4, ud, M.wood, 0, uy + 1.2, z);
    for (let i = 0; i < 4; i++) { const x = -uw / 2 + (i + 0.5) * uw / 4; box(uw / 4 - 0.5, 1.5, 0.08, M.lattice, x, uy + 1.15, z + ud / 2 + 0.03, P_(), false); }
    columnsRow([-uw / 2, -uw / 6, uw / 6, uw / 2], z + ud / 2 + 0.05, uy, 2.4, 0.2);
    box(uw + 0.4, 0.5, ud + 0.4, M.dancheong, 0, uy + 2.6, z);
    hipRoof(uw, ud, 3.0, 2.6, 0.95, 0, uy + 2.85, z);                                          // 위 지붕
    const sign = canvasTex(256, 112, (g, w, h) => { g.fillStyle = '#1f2f4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c56a'; g.lineWidth = 7; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#f5e2a8'; g.font = 'bold 52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('별빛전', w / 2, h / 2 + 2); });
    const s = new T.Mesh(new T.PlaneGeometry(2.6, 1.1), new T.MeshStandardMaterial({ map: sign, roughness: 0.6 })); s.position.set(0, uy + 1.95, z + ud / 2 + 0.12); P_().add(s);
  }
  function annex(a) { place('annex', { x: a.x, y: 0, z: a.z, s: 1, ry: 0 }); inCat('annex', () => annexBody(a)); }
  function annexBody(a) { // 부속 전각
    box(a.w + 0.6, 0.5, a.d + 0.6, M.stone, a.x, 0.25, a.z);
    const xs = [a.x - a.w / 2, a.x - a.w / 6, a.x + a.w / 6, a.x + a.w / 2];
    columnsRow(xs, a.z + a.d / 2, 0.5, 3.0, 0.2); columnsRow([a.x - a.w / 2, a.x + a.w / 2], a.z - a.d / 2, 0.5, 3.0, 0.2);
    box(a.w - 0.3, 2.8, a.d - 0.5, M.wood, a.x, 1.9, a.z - 0.1);
    for (let i = 0; i < 3; i++) box(a.w / 3 - 0.5, 2.0, 0.08, M.lattice, a.x - a.w / 3 + i * a.w / 3, 1.6, a.z + a.d / 2 - 0.2, P_(), false);
    box(a.w + 0.3, 0.4, a.d + 0.3, M.dancheong, a.x, 3.7, a.z);
    hipRoof(a.w, a.d, 1.9, 1.5, 0.6, a.x, 3.9, a.z);
    addBox(a.x - a.w / 2 - 0.4, a.x + a.w / 2 + 0.4, a.z - a.d / 2 - 0.4, a.z + a.d / 2 + 0.4);
  }
  // 추모 화단 액자: 빈 크림색 판 대신 놋 테 + 매트 + 잔잔한 풍경 그림(글씨·숫자 없음). 앞면만 그림, 옆·뒤는 테 색
  const BEDF = [];
  function bedFrameMat(k) {
    if (BEDF[k]) return BEDF[k];
    const low = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, W = low ? 128 : 256, H = low ? 160 : 320, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.scale(W / 256, H / 320);
    const fr = g.createLinearGradient(0, 0, 256, 320); fr.addColorStop(0, '#8a6326'); fr.addColorStop(0.5, '#d9b25a'); fr.addColorStop(1, '#7a5520'); g.fillStyle = fr; g.fillRect(0, 0, 256, 320);
    g.strokeStyle = '#f2d98c'; g.lineWidth = 3; g.strokeRect(9, 9, 238, 302); g.strokeStyle = '#5a3e14'; g.lineWidth = 2; g.strokeRect(20, 20, 216, 280);
    g.fillStyle = '#f1e7d0'; g.fillRect(24, 24, 208, 272);
    const P = [['#ffd9b8', '#f7b0a8', '#c9a6d8'], ['#bfe3f5', '#e6f1f7', '#f9e0c2'], ['#2a2f5e', '#55507e', '#c98aa0']][k % 3], X0 = 40, Y0 = 40, PW = 176, PH = 240;
    const sk = g.createLinearGradient(0, Y0, 0, Y0 + PH); sk.addColorStop(0, P[2]); sk.addColorStop(0.55, P[1]); sk.addColorStop(1, P[0]); g.fillStyle = sk; g.fillRect(X0, Y0, PW, PH);
    g.save(); g.beginPath(); g.rect(X0, Y0, PW, PH); g.clip();
    g.fillStyle = k % 3 === 2 ? '#fff6d8' : '#fffaf0'; for (let i = 0; i < 18; i++) { const sx = X0 + ((i * 53) % PW), sy = Y0 + ((i * 37) % 110); g.globalAlpha = k % 3 === 2 ? 0.9 : 0.35; g.beginPath(); g.arc(sx, sy, k % 3 === 2 ? 1.4 : 5 + (i % 3) * 3, 0, 6.283); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = k % 3 === 2 ? '#fff3c4' : '#fff2d6'; g.beginPath(); g.arc(X0 + PW * 0.7, Y0 + 72, 18, 0, 6.283); g.fill();
    for (const [yy, col] of [[170, k % 3 === 2 ? '#3a3e6a' : '#9cc49a'], [200, k % 3 === 2 ? '#2e3458' : '#7fae7f'], [232, k % 3 === 2 ? '#262b4c' : '#6a9a6e']]) { g.fillStyle = col; g.beginPath(); g.moveTo(X0, Y0 + PH); g.lineTo(X0, yy); for (let xx = 0; xx <= PW; xx += 8) g.lineTo(X0 + xx, yy - 14 * Math.sin(xx / PW * 3.1 + yy) - 6); g.lineTo(X0 + PW, Y0 + PH); g.fill(); }
    for (let i = 0; i < 26; i++) { const px = X0 + ((i * 71) % PW), py = Y0 + 190 + ((i * 29) % 46); g.fillStyle = ['#f6c3d0', '#ffe39a', '#ffffff', '#d9b8f0'][i % 4]; g.beginPath(); g.arc(px, py, 2.4, 0, 6.283); g.fill(); }
    g.restore(); g.strokeStyle = 'rgba(90,62,20,.55)'; g.lineWidth = 2; g.strokeRect(X0, Y0, PW, PH);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return (BEDF[k] = new T.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0 }));
  }
  function bedFrameUV(geo) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) if (i < 16 || i >= 20) uv.setXY(i, 0.02, 0.5); uv.needsUpdate = true; } // 상자 면 순서 +x -x +y -y +z(앞) -z: 앞면(16~19)만 그림
  function memorialBeds() { // 마당 양쪽 추모 화단 (사진 액자 세우는 자리)
    for (const sx of [-1, 1]) for (const z of [16, -6]) {
      /* (2026-12-14 화단 실사화) 화단마다 다른 조합: 뒷줄 키 큰 꽃 · 가운데(액자 사이) · 앞줄 철쭉 */
      const FBP = { '-1,16': [['mo', FBC.moPink], ['jak', FBC.jakPink], ['az', FBC.azMagenta]], '1,16': [['lily', FBC.lilyOrange], ['jak', FBC.jakCoral], ['az', FBC.azWhite]], '-1,-6': [['jak', FBC.jakDeep], ['lily', FBC.lilyYellow], ['az', FBC.azPink]], '1,-6': [['mo', FBC.moWhite], ['lily', FBC.lilyOrange], ['az', FBC.azMagenta]] };
      const x = sx * 13.5; bed(x, z, 6, 2.6, 0.42, 220, 'bed', FBP[sx + ',' + z], 4100 + sx * 10 + z, [-1.6, 0, 1.6]);
      [-1.6, 0, 1.6].forEach((dx, k) => { const f = box(0.7, 0.85, 0.06, bedFrameMat(k), x + dx, 0.42 + 0.5, z + 0.2, P_(), true); bedFrameUV(f.geometry); f.rotation.x = -0.12; f.userData.frameSlot = true; });
      lantern(x + 3.6, z, 0, 0.9); lantern(x - 3.6, z, 0, 0.9);
    }
  }
  function island() {
    const I = P.island;
    bed(I.x, I.z, I.w, I.d, I.h, 360, 'island');
    inCat('island', () => { const rk = new T.Mesh(new T.DodecahedronGeometry(1.25, 1), M.rock); rk.scale.set(1.5, 0.75, 1.1); rk.position.set(I.x + 1.2, I.h + 0.6, I.z + 0.6); rk.castShadow = true; P_().add(rk); });
    pine(I.x - 1.6, I.z - 0.8, 1.25, I.h * 0.6);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lantern(I.x + dx * (I.w / 2 + 0.7), I.z + dz * (I.d / 2 + 0.2), 0, 1);
  }

  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(0xe9dccb, 120, 520);
    camera = new T.PerspectiveCamera(61, 1, 0.25, 1600); // (2026-12-13 깜빡임 점검) near 0.1 → 0.25: 먼 건물 깊이 정밀도 2.5배
    mats();
    sky(); loadMap(); try { skyBoards3(); } catch (e) { console.warn('[theme3] sky boards', e); }
    try { const es = new T.Scene(); const sk = scene.children.find((o) => o.renderOrder === -10); if (sk) es.add(sk.clone()); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.35; pm.dispose(); } catch (e) { console.warn('[theme3] env', e); }
    hemi = new T.HemisphereLight(0xe6e8f0, 0x9a7a5c, 0.95); /* 하늘빛을 덜 차갑게, 땅 반사는 흙빛 (2026-12-09 따뜻한 감성) */ P_().add(hemi);
    realism();
    sun = new T.DirectionalLight(0xffdcb0, 2.7); sun.position.set(-40, 60, 34); sun.target.position.set(0, 0, -6);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 10; sc.far = 220; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    P_().add(sun, sun.target);
    // 바닥: 담장 밖 잔디 · 담장 안 박석
    const outer = new T.Mesh(new T.PlaneGeometry(700, 700), M.grass); outerPlane = outer; realT.grassPlane.push(outer); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; outer.receiveShadow = true; P_().add(outer);
    const pav = new T.Mesh(new T.PlaneGeometry(P.wall.x * 2, P.wall.zS - P.wall.zN + 6), M.paving); pav.rotation.x = -Math.PI / 2; pav.position.set(0, 0.012, (P.wall.zS + P.wall.zN) / 2 + 3); /* (2026-12-14 깜빡임 2차) 0.001 → 0.012: 땅과 1cm 이상 떨어뜨림 (휴대폰 16비트 깊이에서도 안 겹침) */ pav.receiveShadow = true; realT.court.push(pav);
    M.paving.map.repeat.set(P.wall.x * 2 / 6, (P.wall.zS - P.wall.zN + 6) / 6); P_().add(pav);
    M.paving.polygonOffset = true; M.paving.polygonOffsetFactor = -1; M.paving.polygonOffsetUnits = -4; // (2026-12-14 깜빡임 2차) 박석 판이 Blender 땅(t3_ground) 위 1~3mm에 떠 있어 휴대폰(16비트 깊이)에서 마당 전체가 깜빡임 → 박석이 항상 앞에
    { // (2026-12-13 도로 마감) 대문 밖 박석 띠(담장 남쪽 6m)가 잔디와 경계석 없이 칼로 자른 듯 끝나던 것 → 얇은 화강암 경계석(폭 22cm · 높이 6cm)을 바깥 세 변에 두름. 한 덩어리 = 그리기 1번
      const Wl = P.wall, zE = Wl.zS + 6, parts = [[Wl.x * 2 + 0.22, 0, zE], [0.22, -Wl.x, (Wl.zS + 0.35 + zE) / 2, zE - Wl.zS - 0.35], [0.22, Wl.x, (Wl.zS + 0.35 + zE) / 2, zE - Wl.zS - 0.35]];
      const pos = [], nor = [], uv = [];
      for (const [w, x, z, d = 0.22] of parts) { const g = new T.BoxGeometry(w, 0.075, d).toNonIndexed(); g.translate(x, 0.03, z); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); const u = g.attributes.uv.array; for (let i = 0; i < u.length; i += 2) uv.push(u[i] * w / 1.2, u[i + 1]); g.dispose(); }
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const curb = new T.Mesh(cg, new T.MeshStandardMaterial({ map: M.stone.map, color: 0xb9b4aa, roughness: 0.85 })); curb.name = 't3-court-curb'; curb.receiveShadow = true; curb.castShadow = false; P_().add(curb); }
    walls(); gate(); corridor(-1); corridor(1); terraces(); hall(); for (const a of P.annex) annex(a);
    // 테마3은 담장 안만 씀: 마을(village) · 담장 밖 별당·사당(sideCourts) · 소나무 화단(island)은 빼고, 연못 · 게시판 · 안내데스크 · 추억 공방을 마당 안에 (2026-12-08)
    { const Wl = P.wall; addBox(-Wl.x - 0.45, -Wl.x + 0.45, Wl.zN, Wl.zS); addBox(Wl.x - 0.45, Wl.x + 0.45, Wl.zN, Wl.zS); addBox(-Wl.x, Wl.x, Wl.zN - 0.45, Wl.zN + 0.45); } // 담장 옆·뒤
    for (const b of palaceExpBoxes()) addBox(...b); for (const b of courtExpBoxes()) addBox(...b); // (2026-12-22) 체험 충돌: 연꽃등 받침 · 등줄 기둥 · 감나무 돌 화단 · 종각 기단
    /* (2026-12-14 화단 실사화) 정전 뒤 화계 + 모은 화단 메시 만들기 */
    memorialBeds(); fbHwagye(); fbFinish(); courtPond(); courtBoards(); jangdokdae().catch((e) => console.warn('[theme3] jangdokdae', e)); facilitySigns(); try { annexFronts(); } catch (e) { console.warn('[theme3] annex fronts', e); } try { t3xOutside(); } catch (e) { console.warn('[theme3] t3x outside', e); } forestRing(); farRidges();
    for (const z of [28, 20, -12]) { lantern(-4.6, z); lantern(4.6, z); }
    /* (2026-12-14 초 실사화) 석등 · 회랑 등 빛을 한 번에 */
    cdFinish();
    for (const [x, z] of [[-26, -44], [26, -44], [-16, -47.5], [16, -47.5]]) { cherry(x, z, 1.1); addBox(x - 0.4, x + 0.4, z - 0.4, z + 0.4); }
    for (const [x, z, s] of [[-27, 35], [27, 35], [-7.6, -48.6], [7.6, -48.6] /* (2026-12-31) -46 → -48.6: 넓힌 월대 뒤 · 화계 옆 */, [-36, -42], [38, -30], [-36, 46], [36, 44], [0, -58], [-24, -57], [24, -57]]) { pine(x, z, s ?? 1.3); addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    // 고른 자리 표시
    selMarker = new T.Mesh(new T.BoxGeometry(0.08, P.niche.h - 0.02, P.niche.w - 0.02), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.55, depthWrite: false })); selMarker.visible = false; P_().add(selMarker);
    // (2026-12-21) 추모 칸 1만 개: 명소 건물 7곳 입구에 금빛 대문 → 고급 실내 홀
    try { MH = createMemorialField({ T, scene, prefix: 'T3', halls: MEMORIAL_HALLS.T3, palette: 'palace', notify, langIdx: typeof langIdx === 'function' ? langIdx : () => 0 }); } catch (e) { console.warn('[theme3] halls', e); MH = null; }
    try { MINI = createThemeMinimap({ bounds: null, title: '별빛 궁궐', halls: MEMORIAL_HALLS.T3, spots: PALACE_SPOTS.filter((q) => q.x != null && !q.fort), extras: [...PALACE_EXP_MAP, ...COURT_EXP_MAP].map((e) => ({ icon: e.icon, label: e.label[showLang()] || e.label[1], x: e.x, z: e.z, ry: e.ry })), onGo: miniGo, aerial: { T, renderer, scene: () => scene }, isOn: () => active && !disposed && !MH?.inHall && !ov && !inside, getMe: () => ({ x: player.x, z: player.z, yaw: input.yaw }) }); } catch (e) { console.warn('[minimap]', e); MINI = null; }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    if (nickname) { playerTag = nameSprite(nickname); visitor.g.add(playerTag); } // (2026-12-15) 함수를 넘겨 언어를 바꾸면 이름표도 다시 그림
  }
  // 내 이름표 (테마2와 같은 모양)
  function nameSprite(text) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    sp.scale.set(1.45, 0.36, 1); sp.position.set(0, 2.02, 0); sp.renderOrder = 15;
    sp.userData.setText = (t) => {
      if (typeof t === 'function') { sp.userData.textFn = t; t = t(); } else sp.userData.textFn = null;
      sp.userData.text = t;
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(18, 25, 48, 0.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 10, 228, 44, 22) : ctx.rect(14, 10, 228, 44); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 194, 0.65)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff6e6'; ctx.font = '600 21px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33);
      tx.needsUpdate = true;
    };
    sp.userData.setText(text);
    LANG_REDRAW.push(() => sp.userData.setText(sp.userData.textFn || sp.userData.text));
    return sp;
  }

  // ---------- Tripo 3D 모델 입히기 ----------
  const modelState = {};
  // ---- (2026-12-15 성능 H3) 텍스처 줄이기 ----
  //  ① 한옥 모델 5개(정자·대문·부속·회랑·정전)와 소나무 2개가 같은 그림(화강암·널판·기와·회벽…)을 파일마다 따로 갖고 있어 GPU에 5번씩 올라감
  //     → 내용이 같은 그림은 한 장만 올리고 같이 씁 (결과 화면 똑같음)
  //  ② 작게 보이는 물건(장독·액자 그림) 텍스처는 화면에 맞는 크기로 줄여서 올림
  const TEXH = new Map(); let texHC = null;
  function texSig(im) {
    if (!texHC) { texHC = document.createElement('canvas'); texHC.width = texHC.height = 64; }
    const g = texHC.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 64, 64); g.drawImage(im, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data; let h1 = 2166136261, h2 = 0;
    for (let i = 0; i < d.length; i++) { h1 = Math.imul(h1 ^ d[i], 16777619) >>> 0; h2 = (h2 * 31 + d[i]) >>> 0; }
    return im.width + 'x' + im.height + ':' + h1.toString(36) + ':' + h2.toString(36);
  }
  function dedupeTex(t) {
    if (!t || !t.isTexture || t.userData.t3dd) return; t.userData.t3dd = 1;
    const im = t.image; if (!im || !(im.width > 0) || typeof im.close !== 'function') return; // GLB 안 그림(ImageBitmap)만
    try { const k = texSig(im), s = TEXH.get(k); if (s && s !== t.source) t.source = s; else TEXH.set(k, t.source); } catch (e) {}
  }
  function capTex(tx, max) { // 긴 변이 max보다 크면 줄여서 올림 (비율 유지)
    try {
      const im = tx?.image, w = im?.width || 0, h = im?.height || 0; if (!w || !h || Math.max(w, h) <= max) return tx;
      const s = max / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); tx.image = c; tx.needsUpdate = true;
    } catch (e) {}
    return tx;
  }
  // ---- (2026-12-15 성능 H3) 여러 그루·여러 채 모델: 그루마다 화면 밖 걸러내기 + 소나무 거리별 LOD ----
  //  예전: 한 종류(소나무 105그루, 먼 소나무 340그루, 벚나무 · 석등 · 바위 · 회랑 …)를 한 덩어리로 그려서 화면 방향과 상관없이 매번 다 그림
  //        (소나무만 한 화면 335만 삼각형 + 그림자 · 연못 반사에서 또)
  //  지금: ① 소나무는 카메라에서 TREE.D 안쪽만 스캔 모델, 그 밖은 같은 자리 · 같은 키(8m)의 pine-far(그루당 약 2.6천)
  //        ② 그루(채)마다 화면 안(+그림자 몫 10m)에 드는 것만 그림 — 연못 반사 카메라도 따로 걸러냄. 보이는 그루가 바뀔 때만 배치를 다시 올림
  const TREE = { D: (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) ? 16 : 22, groups: {}, fr: new T.Frustum(), pm: new T.Matrix4() };
  function instRegister(k, cfg, list, mats4, rootSphere) { // mountModel 에서: 그루별 경계 구
    const key = k === 'pineLow' ? 'pine' : k, g = TREE.groups[key] || (TREE.groups[key] = { hi: [], lo: [], rhi: [], pts: null, lod: false, st: null, rst: null, marg: cfg.shadow === false ? 0 : 10 });
    if (k !== 'pineLow' || !g.pts) g.pts = mats4.map((M4) => { const c = rootSphere.center.clone().applyMatrix4(M4); return [c.x, c.y, c.z, rootSphere.radius * M4.getMaxScaleOnAxis()]; });
    return g;
  }
  function lodInit() { for (const key in TREE.groups) { const g = TREE.groups[key]; g.lod = g.hi.length > 0 && g.lo.length > 0; g.st = new Uint8Array(g.pts.length).fill(255); g.rst = new Uint8Array(g.pts.length).fill(255); } if (camera) treeTick(camera, true); }
  function treeTick(cam, all = false, mirror = false) {
    const G = TREE.groups; if (!cam) return;
    cam.updateMatrixWorld(); TREE.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); TREE.fr.setFromProjectionMatrix(TREE.pm);
    const pl = TREE.fr.planes, cx = cam.position.x, cz = cam.position.z, D2 = TREE.D * TREE.D;
    for (const key in G) {
      const g = G[key], n = g.pts.length, st = mirror ? g.rst : g.st, MARG = mirror ? 0 : g.marg; if (!st || (mirror && !g.rhi.length)) continue; let changed = false;
      for (let i = 0; i < n; i++) {
        const p = g.pts[i]; let v = 1;
        if (!all) for (let k = 0; k < 6; k++) { const P = pl[k]; if (P.normal.x * p[0] + P.normal.y * p[1] + P.normal.z * p[2] + P.constant < -(p[3] + MARG)) { v = 0; break; } }
        if (mirror && v && Math.hypot(p[0] - P.pond.x, p[2] - P.pond.z) - p[3] > 46) v = 0; // 연못 반사: 연못에서 46m 넘는 그루(정전 뒤 벚나무 등)는 정전·행각에 가려 안 비침
        let s = 0; if (v) { if (!g.lod) s = 1; else { const dx = p[0] - cx, dz = p[2] - cz; s = dx * dx + dz * dz < D2 ? 1 : 2; } }
        if (st[i] !== s) { st[i] = s; changed = true; }
      }
      if (!changed) continue;
      const put = (im, want) => { const M = im.userData.lodMats; let j = 0; for (let i = 0; i < n; i++) if (st[i] === want) im.setMatrixAt(j++, M[i]); im.count = j; im.instanceMatrix.needsUpdate = true; };
      if (mirror) { for (const im of g.rhi) put(im, 1); continue; }
      for (const im of g.hi) put(im, 1); for (const im of g.lo) put(im, 2);
    }
  }
  const reflOff = []; // 반사 그릴 때만 원래 메시 대신 짝(반사 카메라용 배치)을 보임 — 원래 보이던 것만 바꾸고 그대로 되돌림 (다리처럼 모양을 깎은 모델은 짝도 같은 모양)
  function reflSwap(on) { if (on) { reflOff.length = 0; for (const key in TREE.groups) { const g = TREE.groups[key]; for (const tw of g.rhi) { const im = tw.userData.src; if (!im.visible) continue; tw.geometry = im.geometry; im.visible = false; tw.visible = true; reflOff.push(tw); } } } else { for (const tw of reflOff) { tw.visible = false; tw.userData.src.visible = true; } reflOff.length = 0; } }
  function loadModels() {
    modelsStarted = true;
    if (!useModels) return;
    if (placements.pine?.length) placements.pineLow = placements.pine; // 먼 소나무용 가벼운 모델은 소나무와 같은 자리표
    const loader = new GLTFLoader(LM);
    for (const [k, cfg] of Object.entries(PALACE_MODELS)) {
      if (k === 'ver' || !placements[k]?.length) continue;
      modelState[k] = 'loading';
      loader.load(glbUrl(`${cfg.file || k}-${cfg.v || PALACE_MODELS.ver}.glb`),
        (g) => { try { mountModel(k, cfg, placements[k], g.scene); modelState[k] = 'ok'; lodInit(); if (k === 'pavilion') cutPavilionRails(); if (k === 'bridge') cutBridgeCurls(); if (SOLID_KEYS.includes(k)) scheduleBake(); } catch (e) { modelState[k] = 'error'; console.warn('[theme3] model', k, e); } },
        undefined, (e) => { modelState[k] = 'missing'; console.warn('[theme3] model load', k, e?.message || e); });
    }
  }
  function cutBridgeCurls() { // 다리 양 끝에서 안쪽으로 말려 들어온 난간 끝을 지워 드나드는 폭을 넓힘 (두 다리는 같은 모델을 180° 돌린 것이라 남쪽 다리 기준으로 한 번만)
    const I = P.isle, Pd = P.pond, B = P.bridge, zP = I.z + 2.4, zQ = I.z + Pd.r + 2.0, mI = new T.Matrix4(), mW = new T.Matrix4(), v = new T.Vector3(), c = new T.Vector3();
    scene.traverse((m) => {
      if (!m.isInstancedMesh || m.name !== 'model-bridge') return;
      m.getMatrixAt(0, mI); mW.multiplyMatrices(m.matrixWorld, mI);
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), pos = g.getAttribute('position'); let cut = 0;
      for (let t = 0; t < pos.count; t += 3) {
        c.set(0, 0, 0); for (let q = 0; q < 3; q++) { v.fromBufferAttribute(pos, t + q).applyMatrix4(mW); c.add(v); } c.multiplyScalar(1 / 3);
        const ax = Math.abs(c.x - B.x);
        if ((c.z > zQ - 1.6 && ax < 0.95 && c.y > 0.42 + Math.max(0, zQ - c.z) * 0.25 + 0.2)) { for (let q = 0; q < 3; q++) pos.setXYZ(t + q, 0, 0, 0); cut++; }
      }
      // 기슭 쪽 끝이 바닥에서 4~5cm 떠 보이던 것 → 끝부분을 살짝 눌러 바닥에 묻음 (두 다리가 같은 지오메트리라 한쪽만 계산하면 둘 다 적용)
      const inv = new T.Matrix4().copy(mW).invert(), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i); if (v.x === 0 && v.y === 0 && v.z === 0) continue; v.applyMatrix4(mW);
        const k = sm(zQ - 1.3, zQ - 0.05, v.z); if (k <= 0) continue;
        v.y -= 0.39 * k; // 다리 끝이 바닥으로 자연스럽게 내려앉음 (끝 윗면 0.42 → 약 0.03, 밑부분은 박석 아래로 묻힘) — 따로 계단·디딤돌 없이 다리 돌 그대로
        v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); cut++;
      }
      if (cut) { pos.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); m.geometry = g; }
    });
  }
  function cutPavilionRails() { // 정자 남·북 면 난간을 터서 드나들 수 있게 (해당 면 가운데 폭 2×gap, 바닥~1.1m 높이의 바깥쪽 면만 지움)
    const PV = P.pavilion, I = P.isle, mI = new T.Matrix4(), mW = new T.Matrix4(), v = new T.Vector3(), c = new T.Vector3();
    scene.traverse((m) => {
      if (!m.isInstancedMesh || m.name !== 'model-pavilion') return;
      m.getMatrixAt(0, mI); mW.multiplyMatrices(m.matrixWorld, mI);
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), pos = g.getAttribute('position'); let cut = 0;
      for (let t = 0; t < pos.count; t += 3) {
        c.set(0, 0, 0); let ymin = Infinity, ymax = -Infinity;
        for (let q = 0; q < 3; q++) { v.fromBufferAttribute(pos, t + q).applyMatrix4(mW); c.add(v); ymin = Math.min(ymin, v.y); ymax = Math.max(ymax, v.y); }
        c.multiplyScalar(1 / 3);
        const dx = c.x - I.x, dz = c.z - I.z, r = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), seg = Math.PI / 3, dA = Math.abs((((ang % seg) + seg) % seg) - seg / 2) - seg / 2; // 가까운 면 법선과의 각
        const plinthR = 2.66 / Math.cos(dA) * (PV.s / 0.95);
        const rail = Math.abs(dx) < PV.gap && Math.abs(dz) > 1.9 && ymin > PV.floor + 0.02 && ymax < PV.floor + 1.15;   // 남·북 면 난간
        const angD = ((ang - PV.ry) * 180 / Math.PI % 360 + 360) % 360;                                                  // 정자 모델 기준 각도
        const stair = (ymax < PV.floor - 0.03 && r > plinthR + 0.05) || ((angD > 335 || angD < 25) && ymax < 0.8 && r > 2.1) || ((angD > 300 || angD < 60) && ymax < 0.55 && r > 2.35); // 모서리 계단(모델 앞쪽 한 군데)
        if (rail || stair) { for (let q = 0; q < 3; q++) pos.setXYZ(t + q, 0, 0, 0); cut++; }
      }
      if (cut) { pos.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox(); m.geometry = g; }
    });
  }
  function mountModel(k, cfg, list, root) {
    root.rotation.y = cfg.rot || 0; root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(root), size = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3());
    const base = new T.Matrix4().makeTranslation(-ctr.x, -bb.min.y, -ctr.z);
    const meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const UP = new T.Vector3(0, 1, 0);
    const mats4 = list.map((p) => {
      let sx, sy, sz;
      if (cfg.free) { sx = (p.w ? p.w + 0.2 : cfg.fit.x) / size.x; sz = (p.d ? p.d + 0.2 : cfg.fit.z) / size.z; sy = cfg.fit.y ? cfg.fit.y / size.y : Math.min(sx, sz); }
      else { const f = cfg.fit.y ? cfg.fit.y / size.y : cfg.fit.x ? cfg.fit.x / size.x : cfg.fit.z / size.z; sx = sy = sz = f; }
      const s = p.s || 1;
      return new T.Matrix4().compose(new T.Vector3(p.x, p.y || 0, p.z), new T.Quaternion().setFromAxisAngle(UP, p.ry || 0), new T.Vector3(sx * s * (p.kx || 1), sy * s, sz * s * (p.kz || 1))).multiply(base); // kx · kz = 가로 · 세로만 키움 (별빛전)
    });
    const cull = list.length > 1 ? instRegister(k, cfg, list, mats4, bb.getBoundingSphere(new T.Sphere())) : null; // 2그루(채) 넘는 모델만
    for (const mesh of meshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if ('metalness' in m) { m.metalness = 0; m.roughness = Math.max(0.55, m.roughness ?? 1); }
        if (m.map && (m.alphaTest > 0 || m.transparent)) { m.alphaTest = 0.35; m.alphaToCoverage = true; m.transparent = false; m.depthWrite = true; m.side = T.DoubleSide; } // 잎·꽃 카드
        if (cfg.glow && m.map) { m.emissive = new T.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = cfg.glow; }
        if (!m.map && cfg.tint) tintByHeight(mesh.geometry, cfg.tint, m); // 텍스처 없이 온 모델: 높이별 색
        if (m.name === 'hk_dan') { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; }
        for (const s of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) dedupeTex(m[s]); // (2026-12-15) 모델끼리 같은 그림은 한 장만
        if (m.name === 'hk_plaster') { m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 2; } // 회벽은 바탕면 → 같은 면에 붙은 붉은 인방·기둥(hk_woodred)이 앞에 오게 (회랑 모델 안 겹친 면) // (2026-12-13 깜빡임 점검) 정전 단청 띠가 같은 면의 널판(hk_plank)과 겹쳐 깜빡임 → 단청이 앞에 오게
        m.needsUpdate = true;
      }
      const im = new T.InstancedMesh(mesh.geometry, mesh.material, list.length);
      if (k === 'hall') { const lm = mats.find((x) => x.name === 'hk_latP'); if (lm) latticeHunmin(mesh, lm, im); }
      mats4.forEach((M4, i) => im.setMatrixAt(i, M4.clone().multiply(mesh.matrixWorld)));
      if (cull) { im.userData.lodMats = mats4.map((M4) => M4.clone().multiply(mesh.matrixWorld)); im.frustumCulled = false; (k === 'pineLow' ? cull.lo : cull.hi).push(im); if (k === 'pineLow') im.count = 0; // (2026-12-15) 그루별 걸러내기 · LOD (treeTick)
        if (!/^pine/.test(k)) { const tw = new T.InstancedMesh(mesh.geometry, mesh.material, list.length); tw.userData.lodMats = im.userData.lodMats; tw.frustumCulled = false; tw.visible = false; tw.castShadow = false; tw.receiveShadow = true; tw.name = 'model-' + k + ':refl'; tw.userData.src = im; cull.rhi.push(tw); scene.add(tw); } } // 연못 반사용 짝 (반사 카메라에 보이는 채만 · 원래 배치는 그대로 둠)
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
      im.castShadow = cfg.shadow !== false; im.receiveShadow = true; im.name = 'model-' + k;
      scene.add(im);
    }
    if (procG[k]) procG[k].visible = false;
    renderer.shadowMap.needsUpdate = true;
  }

  // 창살 벽지 → 훈민정음 글자 아틀라스 (패널 종횡비별로 4구역 중 하나에 맞춰 UV 재배치 · 글자 늘어짐/뒤집힘 방지)
  function latticeHunmin(mesh, mat, im) {
    const R = [[0, 0, 512, 2048], [512, 0, 640, 2048], [1152, 0, 896, 896], [1152, 896, 896, 512]];
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(), pos = g.getAttribute('position'), uv = g.getAttribute('uv');
    if (!uv) return; mesh.updateMatrixWorld(true);
    const p = [new T.Vector3(), new T.Vector3(), new T.Vector3()], e1 = new T.Vector3(), e2 = new T.Vector3(), N = new T.Vector3(), Tg = new T.Vector3(), Bg = new T.Vector3(), Rt = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    for (let t = 0; t < pos.count; t += 3) {
      for (let q = 0; q < 3; q++) p[q].fromBufferAttribute(pos, t + q).applyMatrix4(mesh.matrixWorld);
      const ys = p.map((v) => v.y), h = Math.max(...ys) - Math.min(...ys);
      const hz = Math.hypot(Math.max(...p.map((v) => v.x)) - Math.min(...p.map((v) => v.x)), Math.max(...p.map((v) => v.z)) - Math.min(...p.map((v) => v.z)));
      const a = h / Math.max(1e-4, hz), r = R[a >= 3.6 ? 0 : a >= 1.8 ? 1 : a >= 0.68 ? 2 : 3];
      e1.subVectors(p[1], p[0]); e2.subVectors(p[2], p[0]);
      const du1 = uv.getX(t + 1) - uv.getX(t), dv1 = uv.getY(t + 1) - uv.getY(t), du2 = uv.getX(t + 2) - uv.getX(t), dv2 = uv.getY(t + 2) - uv.getY(t), det = du1 * dv2 - du2 * dv1 || 1e-6;
      Tg.copy(e1).multiplyScalar(dv2).addScaledVector(e2, -dv1).multiplyScalar(1 / det);
      Bg.copy(e2).multiplyScalar(du1).addScaledVector(e1, -du2).multiplyScalar(1 / det);
      N.crossVectors(e1, e2).normalize(); Rt.copy(N).negate().cross(Y);
      const fu = Tg.dot(Rt) < 0, fv = Bg.y > 0; // flipY=false → v=0 이 그림 위쪽
      for (let q = 0; q < 3; q++) { let u = uv.getX(t + q), v = uv.getY(t + q); if (fu) u = 1 - u; if (fv) v = 1 - v; u = Math.min(1, Math.max(0, u)); v = Math.min(1, Math.max(0, v)); uv.setXY(t + q, (r[0] + u * r[2]) / 2048, (r[1] + v * r[3]) / 2048); }
    }
    uv.needsUpdate = true;
    const url = (globalThis.__glbMap || {})['lattice-hunmin.jpg'] || assetBase + 'theme3/tex/lattice-hunmin.jpg';
    const go = (n) => new T.TextureLoader(LM).load(url, (tx) => { tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; im.geometry = g; im.computeBoundingSphere(); muralSplit(im, g); mat.map = tx; if (mat.emissive) { mat.emissive.set(0xfff2dc); mat.emissiveMap = tx; mat.emissiveIntensity = 0.13; } mat.needsUpdate = true; renderer.shadowMap.needsUpdate = true; }, undefined, () => { if (n < 3) setTimeout(() => go(n + 1), 1500 * (n + 1)); });
    go(0);
  }

  // 진열장 피규어: 한복(노랑 저고리 · 다홍 치마) 입은 아이가 하얀 강아지를 꼭 안은 모습 (높이 1 기준으로 만들고 배치 때 축소)
  const FIG_RY = Math.PI; // Tripo 피규어 바라보는 방향 (보는 사람 쪽 = -z)
  function hanbokFigure() {
    const G = new T.Group();
    const M = (c, r = 0.5, ex = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...ex });
    const skin = M(0xf8dcc8, 0.55), hair = M(0x1c1310, 0.32), jeo = M(0xf7e3a0, 0.5), chima = M(0xc8325a, 0.42), gold = M(0xdcb55e, 0.28, { metalness: 0.65 }), navy = M(0x3b2b6e, 0.5), white = M(0xfbf8f0, 0.5), red = M(0xb5212f, 0.42), dogM = M(0xfbf5ea, 0.75), dogEar = M(0xead3b2, 0.75), black = M(0x141012, 0.25), pink = M(0xf4a2ab, 0.6, { transparent: true, opacity: 0.75 }), tongue = M(0xe8707e, 0.5), wood = M(0x3a2315, 0.45), green = M(0x2f7a5c, 0.45);
    const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; G.add(m); return m; };
    const sph = (r, a = 28, b = 20) => new T.SphereGeometry(r, a, b);
    const limb = (a, b, r0, r1, mat) => { const A = new T.Vector3(...a), Bv = new T.Vector3(...b), d = Bv.clone().sub(A), m = new T.Mesh(new T.CylinderGeometry(r1, r0, d.length(), 18), mat); m.position.copy(A).add(Bv).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; G.add(m); return m; };
    // 받침
    add(new T.CylinderGeometry(0.33, 0.35, 0.06, 48), wood, 0, 0.03, 0);
    add(new T.TorusGeometry(0.336, 0.008, 8, 64), gold, 0, 0.06, 0, 1, 1, 1, Math.PI / 2);
    // 치마 (종 모양 · 아래쪽 금박 스란단)
    const rAt = (t) => 0.125 + 0.19 * Math.pow(1 - t, 1.7) + 0.018 * Math.sin(t * Math.PI);
    const prof = [new T.Vector2(0, 0.06)]; for (let i = 0; i <= 18; i++) { const t = i / 18; prof.push(new T.Vector2(rAt(t), 0.06 + t * 0.53)); } prof.push(new T.Vector2(0, 0.59));
    add(new T.LatheGeometry(prof, 56), chima, 0, 0, 0);
    for (const [t0, t1] of [[0.07, 0.15], [0.19, 0.215]]) { const y0 = 0.06 + t0 * 0.53, y1 = 0.06 + t1 * 0.53; add(new T.CylinderGeometry(rAt(t1) + 0.004, rAt(t0) + 0.004, y1 - y0, 56, 1, true), gold, 0, (y0 + y1) / 2, 0); }
    // 저고리
    add(sph(1), jeo, 0, 0.665, 0, 0.145, 0.115, 0.125);
    add(new T.BoxGeometry(0.024, 0.13, 0.012), navy, 0.032, 0.69, 0.112, 1, 1, 1, -0.25, 0, -0.62); // 깃
    add(new T.BoxGeometry(0.024, 0.13, 0.012), navy, -0.032, 0.69, 0.112, 1, 1, 1, -0.25, 0, 0.62);
    add(new T.BoxGeometry(0.009, 0.12, 0.013), white, 0.045, 0.705, 0.11, 1, 1, 1, -0.25, 0, -0.62); // 동정
    add(new T.BoxGeometry(0.009, 0.12, 0.013), white, -0.045, 0.705, 0.11, 1, 1, 1, -0.25, 0, 0.62);
    add(new T.BoxGeometry(0.035, 0.16, 0.008), red, -0.12, 0.57, 0.07, 1, 1, 1, 0.2, 0.5, 0.12); // 옷고름 (옆으로 늘어뜨림)
    add(new T.BoxGeometry(0.03, 0.12, 0.008), red, -0.1, 0.59, 0.085, 1, 1, 1, 0.2, 0.5, -0.1);
    // 목 · 머리
    limb([0, 0.74, 0], [0, 0.8, 0], 0.042, 0.04, skin);
    const HY = 0.93, HR = 0.17;
    add(sph(HR, 36, 28), skin, 0, HY, 0, 1, 0.97, 0.96);
    add(new T.SphereGeometry(HR * 1.06, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, 0, HY + 0.004, -0.008, 1, 1, 1, -0.42, 0, 0);
    add(sph(1), hair, 0, HY + 0.1, 0.07, 0.15, 0.06, 0.09, 0.5); // 앞머리 (가르마 볼륨)
    add(sph(0.075), hair, 0, HY - 0.07, -0.17); // 쪽머리
    limb([-0.13, HY - 0.07, -0.2], [0.13, HY - 0.07, -0.2], 0.009, 0.009, gold); // 비녀
    add(sph(0.016), gold, 0.135, HY - 0.07, -0.2); add(sph(0.016), green, -0.135, HY - 0.07, -0.2);
    add(new T.BoxGeometry(0.045, 0.16, 0.006), red, 0, HY - 0.19, -0.2, 1, 1, 1, 0.15); // 댕기
    // 얼굴: 웃으며 감은 눈 · 볼터치 · 입
    for (const sx of [-1, 1]) { add(new T.TorusGeometry(0.024, 0.0055, 6, 18, Math.PI), black, sx * 0.058, HY - 0.005, 0.158, 1, 1, 1, -0.05, sx * 0.36, 0); add(sph(1, 16, 12), pink, sx * 0.095, HY - 0.045, 0.13, 0.03, 0.017, 0.012, 0, sx * 0.6, 0); }
    add(new T.TorusGeometry(0.014, 0.0045, 6, 14, Math.PI), red, 0, HY - 0.07, 0.159, 1, 1, 1, -0.2, 0, Math.PI);
    // 강아지 (말티즈풍 하얀 강아지)
    add(sph(1), dogM, 0.005, 0.61, 0.16, 0.13, 0.1, 0.11);
    const DX = 0.075, DY = 0.745, DZ = 0.2;
    add(sph(0.088), dogM, DX, DY, DZ);
    add(sph(1), dogM, DX + 0.01, DY - 0.02, DZ + 0.07, 0.045, 0.035, 0.04); // 주둥이
    add(sph(0.014), black, DX + 0.012, DY - 0.008, DZ + 0.11);
    add(sph(1, 12, 8), tongue, DX + 0.012, DY - 0.05, DZ + 0.095, 0.012, 0.014, 0.006);
    for (const sx of [-1, 1]) { add(sph(0.012), black, DX + sx * 0.035, DY + 0.02, DZ + 0.075); add(sph(1), dogEar, DX + sx * 0.078, DY - 0.01, DZ - 0.01, 0.028, 0.065, 0.032, 0, 0, sx * 0.25); }
    add(new T.TorusGeometry(0.06, 0.008, 8, 24), red, DX, DY - 0.07, DZ - 0.01, 1, 1, 1, Math.PI / 2 + 0.25); // 빨간 목줄
    add(sph(0.012), gold, DX, DY - 0.085, DZ + 0.05);
    add(sph(1), dogM, -0.11, 0.6, 0.12, 0.03, 0.045, 0.03, 0, 0, 0.6); // 꼬리
    for (const px of [0.0, 0.07]) add(sph(1), dogM, px, 0.665, 0.275, 0.028, 0.022, 0.03); // 앞발 (팔 위로)
    // 팔: 한 팔은 강아지 엉덩이를 받치고, 한 팔은 등을 감쌈 · 소매 끝 빨간 끝동
    const arm = (sh, el, hd) => { limb(sh, el, 0.05, 0.045, jeo); limb(el, hd, 0.045, 0.042, jeo); const d = new T.Vector3(...hd).sub(new T.Vector3(...el)).normalize(), c0 = new T.Vector3(...hd).addScaledVector(d, -0.03); limb(c0.toArray(), hd, 0.046, 0.046, red); add(sph(0.032), skin, ...new T.Vector3(...hd).addScaledVector(d, 0.022).toArray()); };
    arm([-0.135, 0.71, 0], [-0.17, 0.6, 0.12], [0.06, 0.545, 0.25]);
    arm([0.135, 0.71, 0], [0.16, 0.64, 0.14], [-0.06, 0.645, 0.27]);
    // 버선코 (치마 밑으로 살짝)
    for (const sx of [-1, 1]) add(sph(1, 14, 10), white, sx * 0.07, 0.07, 0.29, 0.035, 0.022, 0.05, 0, sx * -0.2, 0);
    return G;
  }

  // 1층 앞벽(남쪽) 창살 안쪽 면 → 천상열차분야지도 벽지 (서쪽 · 동쪽 반쪽 벽 하나씩, 판넬을 가로질러 한 장으로 펼침)
  function muralSplit(im, g) {
    const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), M = new T.Matrix4(); im.getMatrixAt(0, M); M.premultiply(im.matrixWorld);
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), e = new T.Vector3();
    const HK = PALACE.hall.k, zW = PALACE.hall.zC - PALACE.hall.ys[0] * HK, halves = { w: { x0: -10.7 * HK, x1: -2.9 * HK, p: [], n: [], u: [] }, e: { x0: 2.9 * HK, x1: 10.7 * HK, p: [], n: [], u: [] } }; // (2026-12-31) 별빛전 k배
    for (let t = 0; t < pos.count; t += 3) {
      a.fromBufferAttribute(pos, t).applyMatrix4(M); b.fromBufferAttribute(pos, t + 1).applyMatrix4(M); c.fromBufferAttribute(pos, t + 2).applyMatrix4(M);
      n.subVectors(b, a).cross(e.subVectors(c, a)).normalize();
      const cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3, cz = (a.z + b.z + c.z) / 3;
      if (n.z > -0.9 || Math.abs(cz - zW) > 0.25 || cy > 7.5 || cy < 3.0 || Math.abs(cx) < 2.6 * HK) continue;
      const H = cx < 0 ? halves.w : halves.e;
      for (const [q, v] of [[0, a], [1, b], [2, c]]) { H.p.push(pos.getX(t + q), pos.getY(t + q), pos.getZ(t + q)); if (nor) H.n.push(nor.getX(t + q), nor.getY(t + q), nor.getZ(t + q)); H.u.push(cx < 0 ? (-2.9 - v.x) / 7.8 : (10.7 - v.x) / 7.8, (7.15 - v.y) / 3.75); pos.setXYZ(t + q, 0, 0, 0); }
    }
    pos.needsUpdate = true;
    for (const [k, H] of Object.entries(halves)) {
      if (!H.p.length) continue;
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(H.p, 3)); if (H.n.length) gg.setAttribute('normal', new T.Float32BufferAttribute(H.n, 3)); else gg.computeVertexNormals(); gg.setAttribute('uv', new T.Float32BufferAttribute(H.u, 2));
      const mm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.1 });
      const m = new T.Mesh(gg, mm); m.matrixAutoUpdate = false; m.matrix.copy(M); m.receiveShadow = true; m.name = 'mural-' + k; scene.add(m);
      const url = (globalThis.__glbMap || {})['mural-cheonsang-' + k + '.jpg'] || assetBase + 'theme3/tex/mural-cheonsang-' + k + '.jpg?v=3';
      const go = (nn) => new T.TextureLoader(LM).load(url, (tx) => { capTex(tx, 2048); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; mm.map = tx; mm.emissiveMap = tx; mm.needsUpdate = true; }, undefined, () => { if (nn < 3) setTimeout(() => go(nn + 1), 1500 * (nn + 1)); });
      go(0);
    }
  }

  // 텍스처가 안 만들어진 모델용: 모델 높이(0~1) 구간별 색 + 약간의 얼룩 (tint: [[까지높이, 색], ...])
  function tintByHeight(g, bands, m) {
    if (g.getAttribute('color')) { m.vertexColors = true; return; }
    g.computeBoundingBox(); const bb = g.boundingBox, pos = g.getAttribute('position'), n = pos.count, col = new Float32Array(n * 3), c = new T.Color();
    for (let i = 0; i < n; i++) {
      const h = (pos.getY(i) - bb.min.y) / Math.max(1e-6, bb.max.y - bb.min.y);
      const b = bands.find((x) => h <= x[0]) || bands[bands.length - 1];
      c.set(b[1]); const j = 0.86 + ((Math.sin(pos.getX(i) * 91.7 + pos.getZ(i) * 47.3 + pos.getY(i) * 13.1) + 1) * 0.5) * 0.24;
      col[i * 3] = c.r * j; col[i * 3 + 1] = c.g * j; col[i * 3 + 2] = c.b * j;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); m.vertexColors = true; if (m.color) m.color.set(0xffffff);
  }

  // ---------- 한옥마을 (궁궐 밖) ----------
  const obj = (k, x, z, ry = 0, s = 1, coll = null, y = 0) => { place(k, { x, y, z, s, ry }); if (coll) { const [w, d] = Math.abs(Math.sin(ry)) > 0.7 ? [coll[1], coll[0]] : coll; addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2); } };
  let pondWaters = [];
  // 실사풍 연못 물: 평면 반사(하늘·정자·나무가 실제로 비침) + 두 겹 물결 노멀 + 햇빛 반짝임 + 프레넬
  function pondWater(geo) {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, res = mob ? 320 : 640;
    const nu = (globalThis.__glbMap || {})['waternormals.jpg'] || assetBase + 'theme3/tex/waternormals.jpg';
    const wn = new T.TextureLoader(LM).load(nu, (t) => { t.needsUpdate = true; }); wn.wrapS = wn.wrapT = T.RepeatWrapping;
    const sd = sun ? sun.position.clone().sub(sun.target.position).normalize() : new T.Vector3(-0.5, 0.7, 0.4);
    const w = new Water(geo, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: sd, sunColor: 0xfff1d6, waterColor: 0x0d4a48, distortionScale: 0.22, fog: !!scene.fog, alpha: 1.0 });
    w.material.uniforms.size.value = 2.2; w.rotation.x = -Math.PI / 2; w.name = 'pond-water';
    // 고요한 궁궐 연못: 정면에선 깊은 청록, 비스듬히 볼수록 거울처럼 (반사 회색끼 줄이고 살짝 물빛 틴트)
    w.material.fragmentShader = w.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.14;').replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( vec3( 0.015 ) + reflectionSample * vec3( 0.84, 0.94, 0.92 ) + reflectionSample * specularLight )').replace('( sunColor * diffuseLight * 0.3 + scatter )', '( sunColor * diffuseLight * 0.12 + scatter )');
    { // (2026-12-15 성능 H3) 반사는 연못에 비칠 부분만: 연못 테두리가 반사 카메라 화면에서 차지하는 네모만 그리게 시야를 좁힘
      //   예전에는 반사 카메라가 화면 전체를 다시 그려 연못이 보이면 삼각형이 두 배가 됐음. 같은 640px 반사 그림을 연못 네모에만 쓰므로 오히려 더 또렷함
      const reflSkip = { n: -1, list: [] };
      const ob0 = w.onBeforeRender, mc = new T.PerspectiveCamera(), Sm = new T.Matrix4(), keep = new T.Matrix4(), v = new T.Vector3(), nrm = new T.Vector3(), mp = new T.Vector3(), cp = new T.Vector3(), la = new T.Vector3(), tg = new T.Vector3(), rm = new T.Matrix4();
      if (!geo.boundingBox) geo.computeBoundingBox();
      const bb = geo.boundingBox, cor = [[bb.min.x, bb.min.y], [bb.max.x, bb.min.y], [bb.min.x, bb.max.y], [bb.max.x, bb.max.y]];
      w.onBeforeRender = function (rnd, scn, cam, ...rest) {
        let rect = null;
        try {
          mp.setFromMatrixPosition(w.matrixWorld); cp.setFromMatrixPosition(cam.matrixWorld); rm.extractRotation(w.matrixWorld); nrm.set(0, 0, 1).applyMatrix4(rm);
          const view = v.subVectors(mp, cp); if (view.dot(nrm) <= 0) {
            view.reflect(nrm).negate().add(mp); rm.extractRotation(cam.matrixWorld); la.set(0, 0, -1).applyMatrix4(rm).add(cp); tg.subVectors(mp, la).reflect(nrm).negate().add(mp);
            mc.position.copy(view); mc.up.set(0, 1, 0).applyMatrix4(rm).reflect(nrm); mc.lookAt(tg); mc.updateMatrixWorld(); mc.projectionMatrix.copy(cam.projectionMatrix); mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
            let x0 = 1, x1 = -1, y0 = 1, y1 = -1, ok = true;
            for (const [cx, cy] of cor) { const p = new T.Vector3(cx, cy, 0).applyMatrix4(w.matrixWorld); const pc = p.clone().applyMatrix4(mc.matrixWorldInverse); if (pc.z > -(cam.near || 0.1)) { ok = false; break; } p.project(mc); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
            if (ok) { const m = 0.06; x0 = Math.max(-1, x0 - m); x1 = Math.min(1, x1 + m); y0 = Math.max(-1, y0 - m); y1 = Math.min(1, y1 + m); if (x1 > x0 && y1 > y0 && (x1 - x0) * (y1 - y0) < 3.6) rect = [x0, x1, y0, y1]; }
          }
        } catch (e) { rect = null; }
        // 담장 밖 소나무 숲·장독대 · 먼 산은 담장·행각·정전에 가려 연못에 비치지 않음(전·후 같은 각도 비교로 확인) → 반사 그릴 때만 잠깐 끔
        if (reflSkip.n !== scene.children.length) { reflSkip.n = scene.children.length; reflSkip.list = scene.children.filter((o) => /^model-pine(Far|Low)?$/.test(o.name) || /^(jangdokdae|t3_ridge|t3_mountains|t3_crest_trees)$/.test(o.name)); } // 먼 산 · 산마루 나무도 행각 · 정전 지붕에 가려 연못에 안 비침
        const hid = []; for (const o of reflSkip.list) if (o.visible) { o.visible = false; hid.push(o); }
        let culled = false;
        try {
          if (!rect) return ob0.call(this, rnd, scn, cam, ...rest);
          const [x0, x1, y0, y1] = rect, sx = 2 / (x1 - x0), sy = 2 / (y1 - y0);
          Sm.set(sx, 0, 0, -(x1 + x0) / (x1 - x0), 0, sy, 0, -(y1 + y0) / (y1 - y0), 0, 0, 1, 0, 0, 0, 0, 1);
          keep.copy(cam.projectionMatrix); cam.projectionMatrix.premultiply(Sm);
          try { mc.projectionMatrix.copy(cam.projectionMatrix); mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert(); treeTick(mc, false, true); reflSwap(true); culled = true; } catch (e) {} // 반사 카메라에 보이는 채만 (짝 메시)
          try { return ob0.call(this, rnd, scn, cam, ...rest); } finally { cam.projectionMatrix.copy(keep); }
        } finally { for (const o of hid) o.visible = true; if (culled) reflSwap(false); } // 원래 메시의 배치는 건드리지 않음 (한 프레임 안에서 배치를 바꾸면 이미 올린 GPU 배치가 섞임)
      };
    }
    if (mob) { const ob = w.onBeforeRender; let f = 0; w.onBeforeRender = function (...a) { if ((f++ & 1) === 0) ob.apply(this, a); }; } // 폰: 반사 2프레임에 1번
    pondWaters.push(w); return w;
  }
  let waterMat = null, waterNormal = null;
  function rippleTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const a = (x / 256) * Math.PI * 2, b = (y / 256) * Math.PI * 2;
      const dx = Math.cos(a * 3 + b * 2) * 0.5 + Math.cos(a * 7 - b * 5) * 0.25 + Math.cos(a * 13 + b * 11) * 0.12;
      const dy = Math.cos(b * 4 - a * 1) * 0.5 + Math.cos(b * 9 + a * 6) * 0.25 + Math.cos(b * 15 - a * 7) * 0.12;
      const i = (y * 256 + x) * 4; img.data[i] = 128 + dx * 60; img.data[i + 1] = 128 + dy * 60; img.data[i + 2] = 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  function dirtTex() {
    return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9a988'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(120,100,70,.35)' : 'rgba(235,225,200,.45)'; const r = 1 + rnd() * 3; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill(); } });
  }
  function strip(mat, x, z, w, d, ry = 0, y = 0.004) { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; }
  // 궁궐 담장 바깥 좌우 마당: 동쪽(별당·누각·석탑·곳간), 서쪽(사당·종각·큰 우물·곳간). 건물 앞면이 궁궐을 봄
  function sideCourts() {
    const E = -Math.PI / 2, W = Math.PI / 2;
    // 동쪽: 별당(큰 한옥) · 2층 누각 · 석탑 · 곳간 · 장독대
    obj('manor', 47, 10, E, 1, [14, 18]);
    obj('nugak', 46, -16, E, 1, [10, 10]);
    obj('pagoda', 50, -34, E, 1, [4, 4]);
    obj('storehouse', 52, 31, E, 1, [8, 6]);
    obj('jangdok', 40, 30, E, 1.2, [4, 6]);
    // 서쪽: 사당 · 종각 · 큰 우물 · 곳간 · 장독대
    obj('shrine', -47, -28, W, 1, [12, 9]);
    obj('bellPav', -45, -6, W, 1, [8, 8]);
    obj('well', -43, 14, 0.4, 1, [4.6, 4.6]);
    obj('storehouse', -52, 31, W, 1, [8, 6]);
    obj('jangdok', -40, 31, W, 1.2, [4, 6]);
    for (const [x, z] of [[-39, 6], [-39, 22], [39, -2], [39, 22], [-39, -18], [39, -30]]) lantern(x, z);
    for (const [x, z, s] of [[57, -4, 1.2], [-56, 4, 1.0], [-56, -16, 1.2], [58, -24, 1.0], [-52, 20, 1.0], [56, 20, 1.1]]) { cherry(x, z, s); addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    for (const [x, z, s] of [[-54, -42, 1.4], [55, -44, 1.4], [-38, -34, 1.2]]) { pine(x, z, s); addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    for (const [x, z, r] of [[-37, 10, 0.3], [-49, 18, 1.2], [37, -8, 2.1]]) obj('rocks', x, z, r, 0.8);
  }
  // ---------- 담장 안 시설 (2026-12-08 태현님 요청: 게시판 · 안내데스크 · 추억 공방 · 연못을 궁궐 마당 안으로) ----------
  const boardFaces = [], facilityHits = [];
  // 뒤쪽 양옆 부속 전각을 안내데스크(서) · 추억 공방(동)으로 씀
  const FACILITIES = [{ id: 'desk', name: '안내데스크', label: '💁 안내데스크 · 눌러서 들어가기', ...PALACE.annex[0] }, { id: 'shop', name: '추억 공방', label: '🧸 추억 공방 · 눌러서 들어가기', ...PALACE.annex[1] }];
  // (2026-12-23 1만 칸 J안) 별빛전 아래 지하 별빛궁 내려가는 돌계단 2곳(하월대 위 가운데 계단 양옆, 대표 요청) · 북쪽 담장 안쪽 별빛 신실 일각문 2곳. walk: 앞에서 밀고 들어가면 바로 입장. out: 나올 때 앞으로 몇 m (하월대 밖으로 떨어지지 않게)
  const XFAC = { vaultW: { x: -11.5, z: -26.2, w: 2.6, d: 3.0, out: 1.0 }, vaultE: { x: 11.5, z: -26.2, w: 2.6, d: 3.0, out: 1.0 }, shrineW: { x: -11, z: -49.35, w: 3.0, d: 0.5 }, shrineE: { x: 11, z: -49.35, w: 3.0, d: 0.5 } };
  FACILITIES.push({ id: 'vault', name: '지하 별빛궁', label: '🌌 지하 별빛궁 · 눌러서 내려가기', walk: true, noPlaque: true, ...XFAC.vaultW }, { id: 'vault', name: '지하 별빛궁', label: '🌌 지하 별빛궁 · 눌러서 내려가기', walk: true, noPlaque: true, ...XFAC.vaultE },
    { id: 'shrine', name: '별빛 신실', label: '🏯 별빛 신실 · 눌러서 들어가기', walk: true, noPlaque: true, ...XFAC.shrineW }, { id: 'shrine', name: '별빛 신실', label: '🏯 별빛 신실 · 눌러서 들어가기', walk: true, noPlaque: true, ...XFAC.shrineE });
  // (2026-12-22 태현님 요청 '테마마다 표지판을 그 테마만의 분위기로 고급스럽게') 이름표 · 현판 = 궁궐 현판처럼: 단청 띠(초록 · 파랑 · 빨강 칸, 흰 줄) · 금 테 · 검은 옻칠 바탕 · 금 글자
  //  떠 있는 이름표는 앞 그림 글자(이모지)를 떼고 그림 (번역은 그릴 때 그대로 됨)
  function signSprite(text, w = 3.4) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 96; const g = c.getContext('2d'), DANC = ['#2e7d64', '#2b4f8f', '#b0342a', '#2b4f8f'];
    const rr = (x, y, w2, h2, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w2, h2, r); else g.rect(x, y, w2, h2); };
    const draw = () => {
      g.clearRect(0, 0, 640, 96);
      const t = String(typeof text === 'function' ? text() : text).replace(/^[^\p{L}\p{N}]+/u, '');
      rr(6, 6, 628, 84, 12); g.fillStyle = '#d6a64c'; g.fill();
      g.save(); rr(10, 10, 620, 76, 9); g.clip(); for (let i = 0; i < 45; i++) { g.fillStyle = DANC[i % 4]; g.fillRect(10 + i * 14, 10, 14, 76); g.fillStyle = 'rgba(255,248,230,.8)'; g.fillRect(10 + i * 14, 10, 1.6, 76); } g.restore();
      const bg = g.createLinearGradient(0, 19, 0, 77); bg.addColorStop(0, '#2a1a12'); bg.addColorStop(1, '#120a06'); rr(20, 19, 600, 58, 6); g.fillStyle = bg; g.fill();
      g.strokeStyle = '#e9c46a'; g.lineWidth = 2; rr(25, 24, 590, 48, 5); g.stroke();
      const fam = '"Nanum Myeongjo", "Noto Serif KR", "Noto Serif JP", serif'; let fs = 32; g.font = `700 ${fs}px ${fam}`;
      while (g.measureText(t).width > 556 && fs > 14) { fs -= 1; g.font = `700 ${fs}px ${fam}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, 321.5, 51, 556);
      const tg = g.createLinearGradient(0, 32, 0, 66); tg.addColorStop(0, '#fff0c0'); tg.addColorStop(1, '#d9a441'); g.fillStyle = tg; g.fillText(t, 320, 49, 556);
    };
    draw();
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    LANG_REDRAW.push(() => { draw(); tx.needsUpdate = true; });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(w, w * 0.15, 1); sp.renderOrder = 14; return sp;
  }
  function plaque(text, wPx = 320, hPx = 112, fs0 = 48) {
    return canvasTex(wPx, hPx, (g, w, h) => {
      const DANC = ['#2e7d64', '#2b4f8f', '#b0342a', '#2b4f8f'];
      for (let i = 0; i * 16 < w; i++) { g.fillStyle = DANC[i % 4]; g.fillRect(i * 16, 0, 16, h); g.fillStyle = 'rgba(255,248,230,.85)'; g.fillRect(i * 16, 0, 2, h); }
      g.fillStyle = '#d6a64c'; g.fillRect(12, 12, w - 24, h - 24);
      const bg = g.createLinearGradient(0, 16, 0, h - 16); bg.addColorStop(0, '#24170f'); bg.addColorStop(1, '#0f0905'); g.fillStyle = bg; g.fillRect(16, 16, w - 32, h - 32);
      g.strokeStyle = 'rgba(233,196,106,.7)'; g.lineWidth = 1.5; g.strokeRect(21, 21, w - 42, h - 42);
      const fam = '"Nanum Myeongjo", "Noto Serif KR", "Noto Serif JP", serif'; let fs = fs0; g.font = `800 ${fs}px ${fam}`;
      while (g.measureText(text).width > w - 58 && fs > 16) { fs -= 2; g.font = `800 ${fs}px ${fam}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(text, w / 2 + 2, h / 2 + 4, w - 58);
      const tg = g.createLinearGradient(0, h / 2 - fs / 2, 0, h / 2 + fs / 2); tg.addColorStop(0, '#fff0c0'); tg.addColorStop(1, '#d4a043'); g.fillStyle = tg; g.fillText(text, w / 2, h / 2 + 2, w - 58);
    });
  }
  // (2026-12-12 대표 제안 4-8) 안내데스크 · 추억 공방이 간판만 다르고 같은 건물로 보였음 → 앞모습을 다르게
  //  · 안내데스크: 가운데 문을 열어 불 켠 안쪽이 보이고, 그 앞에 '안내 창구' 카운터 + 안내 직원
  //  · 추억 공방: 앞마당에 흰 차일(천막)을 치고 장난감 진열대 · 작업대를 내놓은 열린 공방
  //  나무 · 천 조각은 재질별로 한 덩어리, 장난감 공은 InstancedMesh 하나로 그려 휴대폰 부담을 줄임
  function annexFronts() {
    const FZ = -30.64, PL = 0.5;
    const MQ = new Map();
    const bx = (w, h, d, x, y, z, mat) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); (MQ.get(mat) || MQ.set(mat, []).get(mat)).push(g); };
    const flush = (grp) => { for (const [mat, gs] of MQ) { let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; } const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni); let ov = 0, oi = 0; for (const g of gs) { pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); uv.set(g.attributes.uv.array, ov * 2); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[oi + i] = ix[i] + ov; ov += g.attributes.position.count; oi += ix.length; g.dispose(); } const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(pos, 3)); m.setAttribute('normal', new T.BufferAttribute(nor, 3)); m.setAttribute('uv', new T.BufferAttribute(uv, 2)); m.setIndex(new T.BufferAttribute(idx, 1)); const me = new T.Mesh(m, mat); me.castShadow = true; me.receiveShadow = true; grp.add(me); } MQ.clear(); };
    const wood = new T.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.8 }), woodL = new T.MeshStandardMaterial({ color: 0xc89a66, roughness: 0.75 }), red = new T.MeshStandardMaterial({ color: 0x9e2a22, roughness: 0.7 }), cloth = new T.MeshStandardMaterial({ color: 0xf4ecdc, roughness: 0.95, side: T.DoubleSide });
    // 문 안쪽: 불 켠 실내 (열린 문)
    const roomTex = (shelves) => canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b3e22'); gr.addColorStop(0.5, '#c98a4c'); gr.addColorStop(1, '#7a4a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const rg = g.createRadialGradient(w / 2, h * 0.32, 8, w / 2, h * 0.32, w * 0.6); rg.addColorStop(0, 'rgba(255,236,190,.95)'); rg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); g.fillStyle = '#4a2a16'; if (shelves) { for (const y of [0.42, 0.62, 0.82]) g.fillRect(w * 0.08, h * y, w * 0.84, 6); const cs = ['#f2b8c6', '#a8d4f0', '#f6d77a', '#b9e2a6', '#e7b48a']; for (let i = 0; i < 15; i++) { g.fillStyle = cs[i % 5]; const x = w * (0.14 + (i % 5) * 0.17), y = h * (0.42 + Math.floor(i / 5) * 0.2) - 16; g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2); g.fill(); } } else { g.fillRect(w * 0.1, h * 0.72, w * 0.8, h * 0.06); g.fillStyle = '#2f5d4c'; g.fillRect(w * 0.12, h * 0.2, w * 0.76, h * 0.26); g.fillStyle = '#f5e2a8'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('어서 오세요', w / 2, h * 0.35); } });
    const doorGlow = (x, shelves, ww = 2.2) => { const m = new T.Mesh(new T.PlaneGeometry(ww, 2.05), new T.MeshBasicMaterial({ map: roomTex(shelves), toneMapped: false })); m.position.set(x, PL + 1.03, FZ + 0.035); P_().add(m); return m; };
    const D = FACILITIES[0], S = FACILITIES[1];
    // ---------- 안내데스크: 안내 창구 ----------
    // (2026-12-13 태현님 요청) 안내 창구 · 직원은 건물 안 안내데스크 방에 있으므로, 바깥벽에 붙어 삐져나오던 불 켠 문 그림 · 카운터 · 직원은 뺌. 문을 누르면 들어가는 판정만 남김
    { const g = new T.Group(); g.name = 't3-desk-window'; scene.add(g); const x = D.x;
      const hb = new T.Mesh(new T.BoxGeometry(2.6, 2.4, 1.2), new T.MeshBasicMaterial({ visible: false })); hb.position.set(x, 1.2, -30.1); hb.userData.facility = 'desk'; g.add(hb); facilityHits.push(hb); }
    // ---------- 추억 공방 ----------
    // (2026-12-13 태현님 요청) 공방은 건물 안 추억 공방 방에 있으므로, 바깥에 내놓았던 차일 · 진열대 · 작업대 · 장난감 · 문 그림 · 현판은 뺌. 문을 누르면 들어가는 판정만 남김
    { const g = new T.Group(); g.name = 't3-shop-open'; scene.add(g); const x = S.x;
      const hb = new T.Mesh(new T.BoxGeometry(2.6, 2.4, 1.2), new T.MeshBasicMaterial({ visible: false })); hb.position.set(x, 1.2, -30.1); hb.userData.facility = 'shop'; g.add(hb); facilityHits.push(hb); }
  }
  // (2026-12-23 1만 칸 J안) 마당에서 보이는 입구: 별빛전 하월대 위 지하 별빛궁 돌계단 2곳 · 북쪽 담장 안쪽 신실 일각문 2곳 · 담장 너머 별빛 신실 전각(지붕이 담장 위로 보임)
  //  안으로 들어가면 안내데스크 · 공방처럼 따로 만든 방(ROOMS.vault · ROOMS.shrine)으로 순간이동
  function t3xOutside() {
    const G = new T.Group(); G.name = 't3x-outside'; P_().add(G);
    // 별빛전 아래로 내려가는 돌계단 (하월대 위, 지붕 없이 낮은 돌난간 · 뒤쪽 현판 돌 · 점점 어두워지는 계단 · 밑에서 올라오는 푸른 별빛)
    const stepM = [0x9a958c, 0x77736c, 0x56534e, 0x393735, 0x23222a].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const vPlq = new T.MeshStandardMaterial({ map: plaque('지하 별빛궁', 380, 112, 44), roughness: 0.6 });
    for (const V of [XFAC.vaultW, XFAC.vaultE]) {
      const y = P.terrace1.y, cx = V.x, cz = V.z, fz = cz + V.d / 2, bz = cz - V.d / 2, iw = V.w - 0.44;
      const well = new T.Mesh(new T.PlaneGeometry(iw, V.d - 0.22), new T.MeshBasicMaterial({ color: 0x0a0c1c })); well.rotation.x = -Math.PI / 2; well.position.set(cx, y + 0.006, cz + 0.11); G.add(well);
      for (let k = 0; k < 5; k++) box(iw, 0.02, 0.34, stepM[k], cx, y + 0.012, fz - 0.17 - k * 0.5, G, false); // 내려가는 단 (깊을수록 어둡게)
      box(0.22, 0.6, V.d, M.stone, cx - V.w / 2 + 0.11, y + 0.3, cz, G); box(0.22, 0.6, V.d, M.stone, cx + V.w / 2 - 0.11, y + 0.3, cz, G); box(V.w, 0.6, 0.22, M.stone, cx, y + 0.3, bz + 0.11, G);
      for (const sx of [-1, 1]) box(0.32, 0.78, 0.32, M.stone, cx + sx * (V.w / 2 - 0.16), y + 0.39, fz - 0.16, G); // 소맷돌
      box(2.1, 1.05, 0.22, M.stone, cx, y + 0.6 + 0.52, bz + 0.11, G); // 현판 돌
      const pl = new T.Mesh(new T.PlaneGeometry(1.8, 0.62), vPlq); pl.position.set(cx, y + 1.12, bz + 0.23); G.add(pl);
      const glow = new T.Sprite(new T.SpriteMaterial({ map: M.glow?.map || null, color: 0x8fb2ff, transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.set(2.2, 1.0, 1); glow.position.set(cx, y + 0.45, cz - 0.3); G.add(glow);
      addBox(cx - V.w / 2, cx + V.w / 2, bz, fz);
    }
    // 북쪽 담장 안쪽 일각문 (닫힌 붉은 두짝문 + 작은 지붕 + 현판)
    const doorM = new T.MeshStandardMaterial({ color: 0x8a2a1e, roughness: 0.55 }), brass = new T.MeshStandardMaterial({ color: 0xc9a24e, metalness: 0.85, roughness: 0.32 });
    for (const f of [XFAC.shrineW, XFAC.shrineE]) {
      const x = f.x, zf = P.wall.zN + 0.45; // 담장 안쪽 면
      for (const sx of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(0.14, 0.15, 2.55, 12), M.column); c.position.set(x + sx * 1.3, 1.275, zf + 0.2); c.castShadow = true; G.add(c); box(0.36, 0.14, 0.36, M.stone, x + sx * 1.3, 0.07, zf + 0.2, G); }
      box(2.46, 2.25, 0.08, doorM, x, 1.125, zf + 0.06, G); box(0.03, 2.25, 0.09, M.woodDark, x, 1.125, zf + 0.07, G);
      for (const yy of [0.45, 1.125, 1.8]) box(2.46, 0.07, 0.1, M.woodDark, x, yy, zf + 0.075, G, false);
      for (const sx of [-1, 1]) { const k = new T.Mesh(new T.TorusGeometry(0.07, 0.014, 6, 16), brass); k.position.set(x + sx * 0.16, 1.1, zf + 0.13); G.add(k); }
      box(2.96, 0.26, 0.3, M.dancheong, x, 2.52, zf + 0.2, G);
      hipRoof(2.9, 0.9, 0.5, 0.45, 0.16, x, 2.72, zf + 0.1, G);
      const pl = new T.Mesh(new T.PlaneGeometry(1.05, 0.36), new T.MeshStandardMaterial({ map: plaque('별빛 신실', 320, 112, 46), roughness: 0.6 })); pl.position.set(x, 2.52, zf + 0.36); G.add(pl);
    }
    // 담장 너머 별빛 신실 전각 (기단 · 회벽 · 기둥 · 단청 · 긴 우진각 지붕). 산자락 앞 평지(담장 뒤 10m) 안에 둔
    { const zc = -55.0, W = 40, D = 5.4;
      box(W + 1.2, 0.5, D + 1, M.stone, 0, 0.25, zc, G, false);
      box(W, 3.0, D, M.wallPlaster, 0, 2.0, zc, G);
      for (let i = 0; i <= 12; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.21, 3.0, 12), M.column); c.position.set(-W / 2 + i * W / 12, 2.0, zc + D / 2 + 0.05); G.add(c); }
      box(W + 0.3, 0.42, D + 0.3, M.dancheong, 0, 3.3, zc, G, false);
      hipRoof(W, D, 2.4, 1.3, 0.7, 0, 3.5, zc, G);
    }
  }
  function facilitySigns() {
    { const tag = signSprite('🏯 별빛전 · 눌러서 들어가기', 5.2); tag.position.set(0, 23.6, P.hall.zC + P.hall.d / 2 * P.hall.k - 2); tag.userData.facility = 'hall'; scene.add(tag); facilityHits.push(tag); }
    for (const f of FACILITIES) {
      if (!f.noPlaque) { const s = new T.Mesh(new T.PlaneGeometry(2.7, 0.95), new T.MeshStandardMaterial({ map: plaque(f.name, f.name.length > 4 ? 380 : 320), roughness: 0.6 }));
      s.position.set(f.x, 3.3, f.z + f.d / 2 + 0.55); scene.add(s); }
      const tag = signSprite(f.label); tag.position.set(f.x, 6.3, f.z + f.d / 2); tag.userData.facility = f.id; scene.add(tag); facilityHits.push(tag); // 이름표 버튼을 눌러도 들어감
      const hb = new T.Mesh(new T.BoxGeometry(f.w + 0.8, 5.2, f.d + 0.8), new T.MeshBasicMaterial({ visible: false })); hb.position.set(f.x, 2.6, f.z); hb.userData.facility = f.id; scene.add(hb); facilityHits.push(hb);
    }
  }
  // 장독대: 마당 양쪽 화단 앞 (실사풍 옹기 항아리 · 돌 받침대). 항아리는 회전체 + 유약 텍스처(손가락 수화문 · 물레 자국 · 흘러내린 유약 · 맨흙 굽), 받침대는 실사 돌담·판석 텍스처(Poly Haven CC0)
  async function jangdokdae() {
  let sd = 5; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const load = (n, srgb, rep = [1, 1], clampT) => new Promise((res) => new T.TextureLoader(LM).load((globalThis.__glbMap || {})[n + '.jpg'] || assetBase + 'theme3/tex/' + n + '.jpg?v=1', (t) => { capTex(t, 512); /* (2026-12-15) 항아리·받침돌은 화면에서 작아 1024 → 512 */ t.wrapS = T.RepeatWrapping; t.wrapT = clampT ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; res(t); }, undefined, () => res(null)));
  const [cm, rm, nm, wc, wn, wr, tc, tn, tr] = await Promise.all([load('onggi-color', true, [2, 1], 1), load('onggi-rough', false, [2, 1], 1), load('onggi-normal', false, [2, 1], 1), load('jd-wall-color', true), load('jd-wall-normal'), load('jd-wall-rough'), load('jd-top-color', true), load('jd-top-normal'), load('jd-top-rough')]);
  const glaze = (tint) => new T.MeshPhysicalMaterial({ map: cm, roughnessMap: rm, normalMap: nm, normalScale: new T.Vector2(0.55, 0.55), roughness: 1, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.2, color: tint, envMapIntensity: 0.7, vertexColors: true });
  const mats = [glaze(0xffe2c2), glaze(0xf4d4b4), glaze(0xffeacc)];
  const wallM = new T.MeshStandardMaterial({ map: wc, normalMap: wn, roughnessMap: wr, roughness: 1, color: 0xfff6ea, normalScale: new T.Vector2(1.3, 1.3) });
  const topM = new T.MeshStandardMaterial({ map: tc, normalMap: tn, roughnessMap: tr, roughness: 1, color: 0xcfc8bb });
  const cs = document.createElement('canvas'); cs.width = cs.height = 128; { const g = cs.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.8)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const csT = new T.CanvasTexture(cs);
  const blob = (G, x, y, z, sx, sz, o = 1) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: csT, transparent: true, depthWrite: false, opacity: o, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.004, z); m.scale.set(sx, sz, 1); m.renderOrder = 2; G.add(m); };
  const plane = (G, w, h, mat, texM, pos, rot) => { const g = new T.PlaneGeometry(w, h); const uv = g.attributes.uv; const ou = R(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / texM + ou, uv.getY(i) * h / texM); const m = new T.Mesh(g, mat); m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; m.castShadow = true; G.add(m); return m; };
  const jarGeo = (Hh, Rm, sS, Rn, Rb) => { const pts = [], vs = []; const add = (r, y, v) => { pts.push(new T.Vector2(Math.max(0.0005, r), y)); vs.push(v); };
    add(0.0005, 0.012, 0.0); add(Rb * 0.6, 0.012, 0.012); add(Rb - 0.012, 0.006, 0.026); add(Rb, 0.0, 0.035);
    const Hb = Hh * 0.92, NB = 30; // (2026-12-15 성능) 54 → 30단 · 둘레 72 → 44칸 (항아리 1개 약 1만 → 3.5천 삼각형, 모양 그대로)
    for (let k = 1; k <= NB; k++) { const s = k / NB; let r; if (s < sS) r = Rb + (Rm - Rb) * Math.pow(Math.sin(Math.PI / 2 * s / sS), 0.75); else r = Rn + (Rm - Rn) * Math.pow(Math.cos(Math.PI / 2 * (s - sS) / (1 - sS)), 1.15); add(r, s * Hb, 0.035 + s * 0.82); }
    const lipR = Hh * 0.028, cy = Hb + lipR * 0.6;
    for (let k = 0; k <= 9; k++) { const a = -Math.PI * 0.5 + k / 9 * Math.PI * 1.35; add(Rn + lipR * 0.9 + Math.cos(a) * lipR * 0.9, cy + Math.sin(a) * lipR, 0.86 + k / 9 * 0.07); }
    const rin = Rn - lipR * 0.2; add(rin, cy - lipR * 0.4, 0.94); add(rin * 0.99, Hb - Hh * 0.12, 0.97); add(rin * 0.95, Hb - Hh * 0.25, 1.0);
    const g = new T.LatheGeometry(pts, 44), uv = g.attributes.uv, pos = g.attributes.position, Pn = pts.length, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < uv.count; i++) { const j = i % Pn; uv.setY(i, vs[j]); const y = pos.getY(i); let ao = Math.pow(0.5 + 0.5 * Math.min(1, Math.max(0, y / (Hh * 0.22))), 0.8); if (vs[j] >= 0.94) ao = 0.45; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = ao; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); return { g, top: cy + lipR, Rn, Rm }; };
  const lidGeo = (Rn, Hh) => { const pts = [], vs = []; const R = Rn + Hh * 0.05, add = (r, y, v) => { pts.push(new T.Vector2(Math.max(0.0005, r), y)); vs.push(v); };
    add(R * 0.86, -0.012, 0.13); add(R, 0.0, 0.14); add(R * 1.01, 0.012, 0.145);
    for (let k = 1; k <= 14; k++) { const s = k / 14; add(R * Math.cos(s * Math.PI / 2 * 0.92), 0.012 + Math.sin(s * Math.PI / 2) * R * 0.3, 0.15 + s * 0.08); }
    const kr = R * 0.15, ky = 0.012 + R * 0.3; add(kr, ky + 0.005, 0.24); add(kr * 1.15, ky + kr * 0.6, 0.25); add(kr * 0.9, ky + kr * 0.95, 0.26); add(0.0005, ky + kr, 0.27);
    const g = new T.LatheGeometry(pts, 40), uv = g.attributes.uv, Pn = pts.length, col = new Float32Array(uv.count * 3).fill(1); for (let i = 0; i < uv.count; i++) { uv.setY(i, vs[i % Pn]); if (i % Pn < 1) col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.5; } g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; };
  const types = { big: [1.0, 0.43, 0.6, 0.25, 0.25], mid: [0.72, 0.33, 0.58, 0.2, 0.2], sm: [0.46, 0.22, 0.55, 0.13, 0.14], tall: [0.86, 0.3, 0.68, 0.19, 0.19] }, cache = {};
  const build = (cx, cz, flip) => {
    const G = new T.Group(); G.name = 'jangdokdae'; G.position.set(cx, 0, cz);
    const PW = 5.2, PD = 3.0, PH = 0.45, TM = 1.4;
    plane(G, PW, PH, wallM, TM, [0, PH / 2, PD / 2], [0, 0, 0]); plane(G, PW, PH, wallM, TM, [0, PH / 2, -PD / 2], [0, Math.PI, 0]);
    plane(G, PD, PH, wallM, TM, [PW / 2, PH / 2, 0], [0, Math.PI / 2, 0]); plane(G, PD, PH, wallM, TM, [-PW / 2, PH / 2, 0], [0, -Math.PI / 2, 0]);
    plane(G, PW, PD, topM, 1.6, [0, PH, 0], [-Math.PI / 2, 0, 0]);
    blob(G, 0, 0, 0, PW + 0.8, PD + 0.8, 0.5);
    const jar = (t, x, z, rr, lid, mi) => { const c = cache[t] || (cache[t] = jarGeo(...types[t])); const m = new T.Mesh(c.g, mats[mi % 3]); m.position.set(x, PH, z); m.rotation.y = rr; m.castShadow = m.receiveShadow = true; G.add(m); blob(G, x, PH, z, c.Rm * 2.6, c.Rm * 2.6);
      if (lid) { const l = new T.Mesh(lidGeo(c.Rn, types[t][0]), mats[(mi + 1) % 3]); l.position.set(x, PH + c.top - 0.004, z); l.rotation.set((R() - 0.5) * 0.03, rr * 2, (R() - 0.5) * 0.03); l.castShadow = l.receiveShadow = true; G.add(l); } };
    const lay = [['big', -1.75, -0.8], ['big', -0.6, -0.88], ['tall', 0.55, -0.82], ['big', 1.72, -0.76], ['mid', -1.2, 0.18], ['mid', -0.05, 0.1], ['mid', 1.12, 0.22], ['sm', -1.85, 0.98], ['sm', -0.75, 1.0], ['sm', 0.45, 1.02], ['sm', 1.6, 0.96]];
    lay.forEach(([t, x, z], i) => jar(t, (flip ? -x : x) + (R() - 0.5) * 0.08, z + (R() - 0.5) * 0.06, R() * 6.28, i % 5 !== 2, i));
    addBox(cx - PW / 2, cx + PW / 2, cz - PD / 2, cz + PD / 2); scene.add(G); return G; };
  build(-13.5, -10.7, false); build(13.5, -10.7, true);
  try { renderer.shadowMap.needsUpdate = true; } catch (e) {}
  }
  function courtBoards() { // 대문 안 양옆 게시판: 1층·2층 게시판과 같은 글 · 이달의 기일
    let faces = null; try { faces = getBoardFaces?.() || null; } catch (e) { console.warn('[theme3] board faces', e); }
    for (const b of P.boards) {
      const g = new T.Group(); g.position.set(b.x, 0, b.z); g.rotation.y = b.ry; scene.add(g); solidExtra.push(g);
      box(4.2, 0.36, 1.0, M.stone, 0, 0.18, 0, g);                                   // 받침돌
      for (const sx of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(0.15, 0.17, 3.5, 12), M.column); c.position.set(sx * 1.9, 0.36 + 1.75, 0); c.castShadow = true; g.add(c); }
      box(3.5, 2.3, 0.14, M.woodDark, 0, 1.95, -0.03, g);                            // 판 뒤판
      box(3.7, 0.16, 0.22, M.wood, 0, 3.17, 0, g); box(3.7, 0.16, 0.22, M.wood, 0, 0.74, 0, g);
      box(4.4, 0.26, 0.5, M.dancheong, 0, 3.72, 0, g);                               // 단청 도리
      const roof = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 4.9, 3, 1), M.tile); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 0.42); roof.position.y = 4.08; roof.castShadow = true; g.add(roof);
      if (faces) {
        const tex = b.id === 'left' ? faces.left : faces.right;
        const m = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(0xffffff), emissiveIntensity: 0.42, roughness: 0.75, metalness: 0.02 });
        const plane = new T.Mesh(new T.PlaneGeometry(3.12, 1.88), m); plane.position.set(0, 1.95, 0.06); plane.userData.boardId = b.id; g.add(plane); boardFaces.push(plane);
      } else { // (2026-12-15) 게시판 글을 못 받았을 때(미리보기 등) 빈 갈색 판 대신 안내 면
        const left = b.id === 'left';
        const tex = canvasTex(512, 308, (q, w, h) => {
          q.fillStyle = '#f3e6cc'; q.fillRect(0, 0, w, h); q.strokeStyle = '#8a5a34'; q.lineWidth = 10; q.strokeRect(5, 5, w - 10, h - 10);
          q.fillStyle = '#3a2314'; q.textAlign = 'center'; q.textBaseline = 'middle';
          q.font = '700 40px "Pretendard", system-ui, sans-serif'; q.fillText(left ? '📌 보호자 게시판' : '📅 이달의 기일', w / 2, 88);
          q.font = '500 26px "Pretendard", system-ui, sans-serif'; q.fillStyle = '#6b4a30';
          q.fillText(left ? '아직 올라온 글이 없어요' : '이번 달 기일이 아직 없어요', w / 2, 168);
          q.fillText('게시판을 누르면 자세히 볼 수 있어요', w / 2, 214);
        });
        const m = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(0xffffff), emissiveIntensity: 0.42, roughness: 0.75, metalness: 0.02 });
        const plane = new T.Mesh(new T.PlaneGeometry(3.12, 1.88), m); plane.position.set(0, 1.95, 0.06); plane.userData.boardId = b.id; g.add(plane); boardFaces.push(plane);
      }
      const tag = signSprite(b.id === 'left' ? '📌 보호자 게시판' : '📅 이달의 기일', 2.9); tag.position.set(b.x, 4.95, b.z); tag.userData.boardId = b.id; scene.add(tag); boardFaces.push(tag);
      const c = Math.abs(Math.cos(b.ry)), sn = Math.abs(Math.sin(b.ry)), hw = (4.2 * c + 1.0 * sn) / 2, hd = (4.2 * sn + 1.0 * c) / 2;
      // 충돌은 굽기(solidExtra)에서 비스듬한 모양 그대로 잡음
    }
  }
  function courtPond() { // 마당 가운데 연꽃 연못 + 정자 섬 + 돌다리 (대문 쪽 남쪽 기슭에서 섬으로 건너감)
    const Pd = P.pond, I = P.isle, B = P.bridge;
    waterNormal = rippleTex(); waterNormal.repeat.set(Pd.r / 4, Pd.r / 4);
    waterMat = new T.MeshStandardMaterial({ color: 0x4f8c86, roughness: 0.12, metalness: 0.35, normalMap: waterNormal, normalScale: new T.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 });
    const water = pondWater(new T.CircleGeometry(Pd.r, 96)); water.position.set(Pd.x, 0.06, Pd.z); scene.add(water);
    const rimO = new T.Mesh(new T.CylinderGeometry(Pd.r + 0.55, Pd.r + 0.6, 0.42, 72, 1, true), M.stone); rimO.position.set(Pd.x, 0.21, Pd.z); rimO.receiveShadow = rimO.castShadow = true; scene.add(rimO);
    const rimI = new T.Mesh(new T.CylinderGeometry(Pd.r, Pd.r, 0.42, 72, 1, true), M.stone.clone()); rimI.material.side = T.BackSide; rimI.position.set(Pd.x, 0.21, Pd.z); scene.add(rimI);
    const rimT = new T.Mesh(new T.RingGeometry(Pd.r, Pd.r + 0.55, 72), M.stonePlain); rimT.rotation.x = -Math.PI / 2; rimT.position.set(Pd.x, 0.42, Pd.z); rimT.receiveShadow = true; scene.add(rimT);
    const isle = new T.Mesh(new T.CylinderGeometry(I.r, I.r + 0.3, I.y + 1, 40), M.stone); isle.position.set(I.x, (I.y - 1) / 2, I.z); isle.receiveShadow = true; scene.add(isle);
    const isleTop = new T.Mesh(new T.CircleGeometry(I.r - 0.3, 40), M.grass); isleTop.rotation.x = -Math.PI / 2; isleTop.position.set(I.x, I.y + 0.01, I.z); isleTop.receiveShadow = true; scene.add(isleTop); realT.isle.push(isleTop);
    // 가운데 정자: 크게(0.95배), 평평한 면이 다리 쪽(남·북)을 보게 30° 돌림, 바닥이 다리 높은 끝(약 1m)과 같은 높이가 되게 받침을 섬에 묻음.
    //   남·북 면 난간은 터서(cutPavilionRails) 다리 → 정자 → 다음 다리로 그대로 건너감 (2026-12-08 태현님 요청)
    const PV = P.pavilion; place('pavilion', { x: I.x, y: PV.floor - 0.63 / 0.6 * PV.s, z: I.z, s: PV.s, ry: PV.ry });
    // 다리: 마당 쪽이 낮은 끝(0.42m) · 정자 쪽이 높은 끝(약 1m = 정자 바닥) → 같은 돌다리가 정자 받침 위까지 그대로 올라가 난간 터진 곳으로 이어짐
    //   (따로 디딤판·계단 없이 다리 하나로 연결해 색·재질이 이어지게, 정자 모델의 모서리 계단은 지움 — 2026-12-08 태현님 요청)
    const pvEdge = 2.4, zPlaza = Pd.r + 2.0, brLen = zPlaza - pvEdge, brD = brLen / 0.6 - 0.2;
    place('bridge', { x: B.x, y: 0, z: I.z + (pvEdge + zPlaza) / 2, s: 0.6, ry: 0, d: brD });         // 남쪽 기슭(대문 쪽) → 정자
    place('bridge', { x: B.x, y: 0, z: I.z - (pvEdge + zPlaza) / 2, s: 0.6, ry: Math.PI, d: brD });   // 정자 → 북쪽 기슭(정전 쪽)
    scheduleBake();
    for (const deg of [40, 75, 115, 150, -150, -115, -75, -40]) { const t = deg * Math.PI / 180, rr = Pd.r + 1.2; obj('rocks', Pd.x + Math.sin(t) * rr, Pd.z + Math.cos(t) * rr, rnd() * 6, 0.45 + rnd() * 0.25, [1.1, 1.1]); }
    for (let i = 0, m = 0; i < 60 && m < 9; i++) { const t = rnd() * Math.PI * 2, rr = I.r + 1.2 + rnd() * (Pd.r - I.r - 2); const x = Pd.x + Math.sin(t) * rr, z = Pd.z + Math.cos(t) * rr; if (Math.abs(x - B.x) < 2.2) continue; /* 남·북 다리 자리는 비움 */ obj('lotus', x, z, rnd() * 6, 0.55 + rnd() * 0.35, null, 0.07); m++; }
    for (const sx of [-1, 1]) { const x = Pd.x + sx * 10.2, z = Pd.z - 9.2; cherry(x, z, 1.1); addBox(x - 0.4, x + 0.4, z - 0.4, z + 0.4); } // 버드나무 2그루 빼고 정전 계단 옆 벚꽃 2그루를 이 자리로 옮김 (2026-12-08 태현님 요청)
  }
  // 먼 산: 크게 늘린 3D 바위 산 대신, 멀수록 푸르고 흐려지는 산 능선 3겹 (게임 배경 방식) — 2026-12-08 태현님 "퀄리티 좋은 방향으로" 요청
  //   가까운 겹은 짙은 청록, 먼 겹은 하늘색에 가깝게. 정전 뒤(북쪽)는 봉우리를 높여 인왕산·북악산처럼 받쳐 줌.
  const USE_MTN_MODELS = false, NEAR_HILL = 0.5; // 가까운 언덕 높이 배율 (실제 산이 가리지 않게)
  // 실제 산: 경복궁(37.5788N 126.9770E) 둘레 실제 지형(AWS Terrain Tiles z13)을 극좌표로 뽑아 둔 real-ridge-v1.bin(Int16 높이, 481×97 극좌표)으로 만듦.
  //   북쪽(정전 뒤) 북악산 · 서쪽 인왕산 · 그 뒤 북한산 · 남쪽(대문 뒤) 남산 — 마당에서 본 산줄기 각도가 실제 경복궁에서 본 모습과 같게(높이만 2배)
  //   예전처럼 안개에 묻혀 투명해 보이지 않게, 거리 흐림은 조금만 (2026-12-08 태현님 요청)
  // 실사 산 v2 (2026-12-09 태현님 "실사 산 · 저작권 문제없게 · 고퀄리티"): 같은 경복궁 둘레 실제 지형을 3배 촘촘하게(1440×192, AWS Terrain Tiles z14)
  //   + 실제 위성사진(Sentinel-2 cloudless 2016 by EOX, CC BY 4.0 — 화면 출처 표기)을 극좌표 텍스처로 입힘. 시내(회색) 부분은 북한산 숲 사진으로 채움.
  //   가까이서 흐려 보이지 않게 쉐이더로 나무 한 그루씩(실제 미터 단위 수관)과 화강암 결을 얹고, 하늘과 맞닿는 능선에는 나무 실루엣을 줄지어 세움.
  // ---------- 하늘 양옆 전광판 (테마1 별빛 숲 전광판 화면을 그대로 공유, 2026-12-09 태현님 요청) ----------
  const skyBoards = [], skyBoardHits = []; let skyBoardTex = null, skyBoardOwn = false;
  function skyBoards3() {
    let src = window.__pswBillboard?.canvas;
    if (!src) { // 전광판 모듈이 없는 화면(미리보기 등)에서는 임시 화면 → 나중에 생기면 바꿔 끼움
      src = document.createElement('canvas'); src.width = 1024; src.height = 512; const x = src.getContext('2d');
      const gr = x.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, 'rgba(20,28,60,0.78)'); gr.addColorStop(1, 'rgba(70,34,52,0.78)');
      x.fillStyle = gr; x.beginPath(); x.roundRect(20, 20, 984, 472, 28); x.fill(); x.strokeStyle = 'rgba(255,228,178,0.8)'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#fff6e0'; x.font = '700 46px system-ui, sans-serif'; x.fillText('PETSTARWAY', 64, 130); x.font = '600 30px system-ui, sans-serif'; x.fillText('모든 반려동물의 별빛 궁궐', 64, 190);
      skyBoardOwn = true;
    }
    skyBoardTex = new T.CanvasTexture(src); skyBoardTex.colorSpace = T.SRGBColorSpace; skyBoardTex.minFilter = T.LinearFilter; skyBoardTex.generateMipmaps = false;
    // (2026-12-12 대표 제안 4-7) 반투명이라 글씨가 안 읽혔음 → 불투명 화면 + 조금 크게 · 낮게 (누르면 전광판 크게 보기 창이 열림)
    skyBoardTex.anisotropy = 8;
    const W = 15.6, H = 7.8;
    const scrMat = new T.MeshBasicMaterial({ map: skyBoardTex, transparent: false, fog: false, toneMapped: false, side: T.FrontSide });
    const gc = document.createElement('canvas'); gc.width = 256; gc.height = 128; const gx = gc.getContext('2d');
    const gg = gx.createRadialGradient(128, 64, 18, 128, 64, 124); gg.addColorStop(0, 'rgba(255,236,200,0.55)'); gg.addColorStop(0.55, 'rgba(255,190,150,0.18)'); gg.addColorStop(1, 'rgba(255,170,150,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 256, 128);
    const glowT = new T.CanvasTexture(gc); glowT.colorSpace = T.SRGBColorSpace;
    const auraMat = new T.MeshBasicMaterial({ map: glowT, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide });
    const frameMat = new T.MeshBasicMaterial({ color: 0xffe2b8, fog: false });
    const scrGeo = new T.PlaneGeometry(W, H), auraGeo = new T.PlaneGeometry(W * 1.16, H * 1.22);
    for (const sx of [-1, 1]) { // 정전 양옆 하늘 (마당·연못에서 정전을 볼 때 양쪽에 보이게)
      const g = new T.Group(); g.position.set(sx * 18.5, 12.6, -17); g.lookAt(sx * 3.5, 6, 34);
      const aura = new T.Mesh(auraGeo, auraMat); aura.position.z = -0.2; aura.renderOrder = 2; g.add(aura);
      for (const [fw, fh, fx, fy] of [[W + 0.24, 0.08, 0, H / 2 + 0.08], [W + 0.24, 0.08, 0, -H / 2 - 0.08], [0.08, H + 0.24, W / 2 + 0.08, 0], [0.08, H + 0.24, -W / 2 - 0.08, 0]]) { const f = new T.Mesh(new T.PlaneGeometry(fw, fh), frameMat); f.position.set(fx, fy, 0.01); f.renderOrder = 3; g.add(f); }
      const front = new T.Mesh(scrGeo, scrMat); front.renderOrder = 3; g.add(front);
      const back = new T.Mesh(scrGeo, scrMat); back.rotation.y = Math.PI; back.position.z = -0.04; back.renderOrder = 3; g.add(back);
      g.name = 't3-skyboard'; scene.add(g); skyBoards.push({ g, baseY: 12.6, ph: sx > 0 ? 1.4 : 0 }); skyBoardHits.push(front, back);
    }
  }
  function skyBoardsTick(dt, now) {
    if (!skyBoards.length) return;
    for (const b of skyBoards) b.g.visible = !inside;
    if (inside) return;
    const src = window.__pswBillboard;
    if (skyBoardOwn && src?.canvas) { skyBoardTex.image = src.canvas; skyBoardTex.needsUpdate = true; skyBoardOwn = false; }
    try { if (src?.tick(dt, now)) skyBoardTex.needsUpdate = true; } catch {}
    const t = now * 0.001; for (const b of skyBoards) b.g.position.y = b.baseY + Math.sin(t * 0.75 + b.ph) * 0.28;
  }
  const RIDGE2 = { NA: 1440, NR: 192, rmin: 900, rmax: 11500, pow: 1.6, EX: 2.4, BASE: 40 };
  let ridgeCreditEl = null;
  function farRidges() {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const u2 = (globalThis.__glbMap || {})['real-ridge-v2.bin'] || `${assetBase}theme3/real-ridge-v2.bin`;
    fetch(u2).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((buf) => new Promise((ok, no) => new T.TextureLoader(LM).load(texUrl(mob ? 'ridge-sat-v2-m.jpg' : 'ridge-sat-v2.jpg'), (tx) => { try { realRidges2({ ...RIDGE2, h: new Int16Array(buf) }, tx, mob); ok(); } catch (e) { no(e); } }, undefined, no)))
      .catch((e) => { console.warn('[theme3] real ridge v2', e); farRidgesV1(); });
  }
  function realRidges2(D, tex, mob) {
    const sA = mob ? 2 : 1, sR = mob ? 2 : 1, NA = D.NA / sA, NR = D.NR / sR, NR0 = D.NR, Hh = D.h, cz = CMP.cz, EX = D.EX, BASE = D.BASE;
    const rReal = (r) => D.rmin + (D.rmax - D.rmin) * Math.pow(r / NR, D.pow), rScene = (rr) => 240 + 560 * (1 - Math.exp(-(rr - 900) / 3000));
    const hAt = (a, r) => Hh[Math.min(D.NA, a * sA) * (NR0 + 1) + Math.min(NR0, r * sR)];
    const Y = (a, r) => { const rr = rReal(r), rs = rScene(rr); return Math.max(0, hAt(a, r) - BASE) * (rs / rr) * EX - 6; };
    const N = (NA + 1) * (NR + 1), pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), rl = new Float32Array(N * 3), idx = new Uint32Array(NA * NR * 6); let q = 0;
    for (let a = 0; a <= NA; a++) { const t = a / NA * Math.PI * 2, st = Math.sin(t), ct = Math.cos(t);
      for (let r = 0; r <= NR; r++) { const rr = rReal(r), rs = rScene(rr), k = a * (NR + 1) + r;
        pos[k * 3] = st * rs; pos[k * 3 + 1] = Y(a, r); pos[k * 3 + 2] = cz - ct * rs; uv[k * 2] = a / NA; uv[k * 2 + 1] = r / NR; rl[k * 3] = st * rr; rl[k * 3 + 1] = ct * rr; rl[k * 3 + 2] = hAt(a, r);
        if (a < NA && r < NR) { const i1 = k + NR + 1; idx[q++] = k; idx[q++] = k + 1; idx[q++] = i1; idx[q++] = k + 1; idx[q++] = i1 + 1; idx[q++] = i1; } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('aReal', new T.BufferAttribute(rl, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
    tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapS = T.RepeatWrapping; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1); tex.needsUpdate = true;
    const mat = new T.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.35, fog: false });
    const U = { uCell: { value: 5.0 }, uBump: { value: 1.6 }, uGap: { value: 0.55 } };
    mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aReal; varying vec3 vReal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvReal = aReal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + RIDGE_FRAG).replace('#include <map_fragment>', '#include <map_fragment>\n' + RIDGE_MAP).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = pnA(-vViewPosition, normal, vec2(dFdx(gH), dFdy(gH)) * uBump, faceDirection);'); };
    mat.customProgramCacheKey = () => 't3ridge2';
    ridgeChunks(g, mat, NA, NR);
    try { crestTrees(Y, rReal, rScene, NA, NR, tex.image, mob); } catch (e) { console.warn('[theme3] crest trees', e); }
    ridgeCredit();
  }
  // 하늘과 맞닿는 능선(마당 가운데서 보이는 마루)에 나무 실루엣을 줄지어 세움 — 그 자리 위성사진 색으로 물들임
  function crestTrees(Y, rReal, rScene, NA, NR, img, mob) {
    const cz = CMP.cz, EYE = 2.5, maxR = mob ? 560 : 700, rows = mob ? 1 : 2, space = mob ? 1.8 : 1.3;
    const c0 = document.createElement('canvas'); c0.width = img.width; c0.height = img.height; const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(img, 0, 0); const TDp = x0.getImageData(0, 0, c0.width, c0.height).data;
    const texAt = (u, v) => { const x = Math.min(c0.width - 1, Math.floor(u * c0.width)), y = Math.min(c0.height - 1, Math.floor(v * c0.height)), i = (y * c0.width + x) * 4; return [TDp[i], TDp[i + 1], TDp[i + 2]]; };
    let sd = 12345; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const inst = [];
    for (let a = 0; a < NA; a++) { let maxAng = -1;
      for (let r = 1; r < NR; r++) { const rs = rScene(rReal(r)), y = Y(a, r), ang = (y - EYE) / rs;
        if (ang <= maxAng) continue;
        const angN = (Y(a, r + 1) - EYE) / rScene(rReal(r + 1));
        if (angN < ang && rs < maxR && y > 4) { const k = rs / rReal(r), col = texAt((a + 0.5) / NA, r / NR);
          if (col[1] - Math.max(col[0], col[2]) > -4) { const per = Math.max(1, Math.round((rs * 2 * Math.PI / NA) / space));
            for (let j = 0; j < per * rows; j++) { const t = (a + R()) / NA * Math.PI * 2, back = j >= per ? R() * 0.9 : R() * 0.25, rI = Math.max(1, r - back), rs2 = rScene(rReal(rI)), w = (8 + R() * 7) * k;
              inst.push([Math.sin(t) * rs2, Math.max(Y(a, Math.round(rI)), y - back * 2) - w * 0.25, cz - Math.cos(t) * rs2, w, w * (1.2 + R() * 0.6) * 1.25, col, R()]); } } }
        maxAng = ang; } }
    if (!inst.length) return;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const gx = cv.getContext('2d');
    for (let v = 0; v < 4; v++) { const ox = v * 128; let s2 = 99 + v * 31; const Rv = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; const blobs = [];
      if (v < 2) for (let i = 0; i < 46; i++) { const ty = 12 + Rv() * 108, wd = (ty - 6) / 116 * 46 + 6; blobs.push([64 + (Rv() * 2 - 1) * wd, ty, 7 + Rv() * 9]); }
      else for (let i = 0; i < 60; i++) { const an = Rv() * Math.PI * 2, rad = Math.sqrt(Rv()) * 46; blobs.push([64 + Math.cos(an) * rad, 70 + Math.sin(an) * rad * 0.85, 8 + Rv() * 10]); }
      blobs.sort((p, q2) => p[1] - q2[1]);
      for (const [bx, by, br] of blobs) { const gr = gx.createRadialGradient(ox + bx - br * 0.35, by - br * 0.4, br * 0.1, ox + bx, by, br); gr.addColorStop(0, 'rgb(235,235,225)'); gr.addColorStop(0.6, 'rgb(150,150,140)'); gr.addColorStop(1, 'rgb(70,70,66)'); gx.fillStyle = gr; gx.beginPath(); gx.arc(ox + bx, by, br, 0, Math.PI * 2); gx.fill(); }
      gx.fillStyle = 'rgb(60,50,40)'; gx.fillRect(ox + 61, 112, 6, 16); }
    const at = new T.CanvasTexture(cv); at.colorSpace = T.SRGBColorSpace;
    const geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const vari = new Float32Array(inst.length); inst.forEach((p, i) => { vari[i] = Math.floor(p[6] * 4); }); geo.setAttribute('aVar', new T.InstancedBufferAttribute(vari, 1));
    const mat = new T.MeshStandardMaterial({ map: at, alphaTest: 0.45, roughness: 1, metalness: 0, envMapIntensity: 0.3, fog: false, side: T.DoubleSide });
    mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aVar;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = vec2((uv.x + aVar) / 4.0, uv.y);\n#endif')
      .replace('#include <project_vertex>', 'vec4 mvC = modelViewMatrix * instanceMatrix * vec4(0.,0.,0.,1.); float sxI = length(instanceMatrix[0].xyz), syI = length(instanceMatrix[1].xyz); vec3 upV = normalize((viewMatrix * vec4(0.,1.,0.,0.)).xyz); vec4 mvPosition = mvC + vec4(position.x * sxI, 0., 0., 0.) + vec4(upV * position.y * syI, 0.); gl_Position = projectionMatrix * mvPosition;')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = vec3(0.,0.25,1.);'); };
    mat.customProgramCacheKey = () => 't3crest';
    const im = new T.InstancedMesh(geo, mat, inst.length), M4 = new T.Matrix4(), c = new T.Color();
    inst.forEach((p, i) => { M4.makeScale(p[3], p[4], 1); M4.setPosition(p[0], p[1], p[2]); im.setMatrixAt(i, M4); const sh = (0.85 + p[6] * 0.35) * 1.2; c.setRGB(p[5][0] / 255 * sh, p[5][1] / 255 * sh, p[5][2] / 255 * sh, T.SRGBColorSpace); im.setColorAt(i, c); });
    im.frustumCulled = false; im.name = 't3_crest_trees'; P_().add(im);
  }
  function ridgeCredit() { // CC BY 4.0 출처 표기 (화면 가까이, 링크 포함)
    if (ridgeCreditEl) return;
    // (2026-12-12 대표 제안 5-1) 아래 버튼과 겹치거나 잘리지 않게: 오른쪽 위 작은 'ⓘ 지도 출처' 단추 → 누르면 출처 전문이 펼쳐짐
    const el = document.createElement('div'); el.id = 't3MapCredit'; el.hidden = !active;
    // (bh20261215-0232) 휴대폰(759px 이하)에서는 '사업자 정보 · 정책' 단추(위 56~86px) 아래로 내려 겹치지 않게
    if (!document.getElementById('t3MapCreditCss')) { const cs = document.createElement('style'); cs.id = 't3MapCreditCss'; cs.textContent = '@media (max-width:759px){#t3MapCredit{top:calc(var(--sl-cheer-top,98px) + 46px)!important}}'; document.head.append(cs); }
    el.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(var(--sl-cheer-top,98px) + 46px);z-index:40;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:600 11px/1.35 "Pretendard",system-ui,sans-serif;pointer-events:auto';
    el.innerHTML = '<button type="button" aria-expanded="false" style="border:1px solid rgba(255,236,200,.35);background:rgba(18,22,40,.72);color:#fbe9c6;border-radius:999px;padding:5px 11px;font:inherit;cursor:pointer;backdrop-filter:blur(6px)">ⓘ 지도 출처</button><div hidden style="max-width:min(78vw,340px);padding:10px 12px;border-radius:12px;background:rgba(18,22,40,.9);color:#f3e6cf;font-weight:500;text-align:left;box-shadow:0 6px 18px rgba(0,0,0,.35)">산 지형 · 위성사진: <a href="https://s2maps.eu" target="_blank" rel="noopener" style="color:#ffd88a">Sentinel-2 cloudless - s2maps.eu</a> by <a href="https://eox.at" target="_blank" rel="noopener" style="color:#ffd88a">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016 &amp; 2017), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:#ffd88a">CC BY 4.0</a><br>높이 자료: Terrain Tiles (AWS Open Data)</div>';
    { const b = el.firstChild, p = el.lastChild; b.onclick = (e) => { e.stopPropagation(); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); }; }
    el.setAttribute('translate', 'no'); document.body.append(el); ridgeCreditEl = el;
  }
  function farRidgesV1() {
    const url = (globalThis.__glbMap || {})['real-ridge-v1.bin'] || `${assetBase}theme3/real-ridge-v1.bin`;
    fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((buf) => realRidges({ NA: 480, NR: 96, rmin: 900, rmax: 11500, pow: 1.6, h: new Int16Array(buf) })).catch((e) => { console.warn('[theme3] real ridge', e); farRidgesProc(); });
  }
  function realRidges(D) {
    const Hh = D.h, NA = D.NA, NR = D.NR, cz = CMP.cz, EX = 2.7, BASE = 40;
    const rReal = (r) => D.rmin + (D.rmax - D.rmin) * Math.pow(r / NR, D.pow), rScene = (rr) => 240 + 560 * (1 - Math.exp(-(rr - 900) / 3000));
    const forest = new T.Color(0x2f4a2c), forest2 = new T.Color(0x45613a), rock = new T.Color(0x878377), haze = new T.Color(0xbac8d5), c = new T.Color();
    const pos = new Float32Array((NA + 1) * (NR + 1) * 3), col = new Float32Array(pos.length), idx = [];
    const hAt = (a, r) => Hh[Math.min(NA, Math.max(0, a)) * (NR + 1) + Math.min(NR, Math.max(0, r))];
    for (let a = 0; a <= NA; a++) {
      const t = (a / NA) * Math.PI * 2;
      for (let r = 0; r <= NR; r++) {
        const rr = rReal(r), rs = rScene(rr), h0 = hAt(a, r), k = (a * (NR + 1) + r) * 3;
        const y = Math.max(0, h0 - BASE) * (rs / rr) * EX - 6;
        pos[k] = Math.sin(t) * rs; pos[k + 1] = y; pos[k + 2] = cz - Math.cos(t) * rs;
        // 경사(실제 지형 기준): 가파른 곳·높은 곳은 화강암, 나머지는 숲
        const dr = rReal(Math.min(NR, r + 1)) - rReal(Math.max(0, r - 1)) || 1, da = (2 * Math.PI * rr / NA) * 2;
        const g = Math.hypot((hAt(a, r + 1) - hAt(a, r - 1)) / dr, (hAt(a + 1, r) - hAt(a - 1, r)) / da);
        const rk = Math.min(1, Math.max(0, (g - 0.38) / 0.4)) * 0.7 + Math.min(1, Math.max(0, (h0 - 300) / 400)) * 0.15;
        const nz = Math.sin(a * 12.9898 + r * 78.233) * 43758.5453; c.copy(forest).lerp(forest2, (nz - Math.floor(nz)) * 0.7).lerp(rock, Math.min(0.65, rk));
        c.lerp(haze, Math.min(0.42, Math.max(0, (rs - 300) / 520) * 0.42));
        col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
        if (a < NA && r < NR) { const i0 = a * (NR + 1) + r, i1 = i0 + NR + 1; idx.push(i0, i0 + 1, i1, i0 + 1, i1 + 1, i1); }
      }
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    ridgeChunks(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.3, fog: false }), NA, NR);
  }
  function farRidgesProc() { // (실제 지형 파일을 못 받았을 때만) 바깥 지형(±260m) 너머 고리 모양 산맥: 실제 빛·그림자를 받고, 멀수록 안개에 묻혀 푸르게 흐려짐
    const cx = 0, cz = CMP.cz, R0 = 235, R1 = 760, NR = 64, NA = 360;
    const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    const ridged = (x, y) => { let s = 0, amp = 0.55, f = 1, w = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(vnoise(x * f, y * f) * 2 - 1); n *= n; s += n * amp * w; w = Math.min(1, n * 1.6); amp *= 0.5; f *= 2.03; } return s; };
    const pos = [], col = [], idx = [], forest = new T.Color(0x34502f), forest2 = new T.Color(0x4b6a3c), rock = new T.Color(0x8b877c), c = new T.Color();
    for (let a = 0; a <= NA; a++) {
      const t = (a / NA) * Math.PI * 2, north = Math.pow(Math.max(0, Math.cos(t)), 2);
      for (let r = 0; r <= NR; r++) {
        const rr = R0 + (R1 - R0) * Math.pow(r / NR, 1.35), x = cx + Math.sin(t) * rr, z = cz - Math.cos(t) * rr;
        const rise = Math.min(1, Math.max(0, (rr - R0) / 240)), fall = 1 - Math.max(0, (rr - 640) / 120) * 0.35;
        const n = ridged(x / 170, z / 170);
        const h = (rise * rise * (3 - 2 * rise)) * fall * (40 + 115 * Math.pow(n, 1.15) * (0.85 + 0.45 * north)) - 12;
        pos.push(x, h, z);
        const rk = Math.min(1, Math.max(0, (h - 70) / 90)); c.copy(forest).lerp(forest2, hash(a, r) * 0.6).lerp(rock, rk * 0.85); col.push(c.r, c.g, c.b);
        if (a < NA && r < NR) { const i0 = a * (NR + 1) + r, i1 = i0 + NR + 1; idx.push(i0, i0 + 1, i1, i0 + 1, i1 + 1, i1); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    ridgeChunks(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.35 }), NA, NR);
  }
  // (2026-12-15 성능 H3) 둘레 산(한 바퀴 도는 고리)을 한 덩어리로 두고 화면 밖 검사를 끄면(frustumCulled=false) 뒤쪽 산까지 항상 다 그림(55만 삼각형)
  //   → 각도 24조각으로 나눠 조각마다 자기 경계를 갖게 하고 화면 밖 조각은 건너뜀. 꼭짓점·재질은 한 벌을 같이 써서 GPU 메모리는 그대로
  function ridgeChunks(g, mat, NA, NR, parts = 24) {
    const idx = g.index.array, per = NR * 6, step = Math.ceil(NA / parts), pos = g.getAttribute('position'), v = new T.Vector3();
    for (let a0 = 0; a0 < NA; a0 += step) {
      const a1 = Math.min(NA, a0 + step), sub = new T.BufferGeometry();
      for (const k in g.attributes) sub.setAttribute(k, g.attributes[k]);
      sub.setIndex(new T.BufferAttribute(idx.slice(a0 * per, a1 * per), 1));
      const box = new T.Box3(); for (let a = a0; a <= a1; a++) for (let r = 0; r <= NR; r++) { v.fromBufferAttribute(pos, a * (NR + 1) + r); box.expandByPoint(v); }
      sub.boundingBox = box; sub.boundingSphere = box.getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(sub, mat); m.name = 't3_ridge'; m.receiveShadow = false; P_().add(m);
    }
  }
  function forestRing() { // 담장 바로 밖 숲띠 (그 뒤로 바로 산자락) — 최종 좌표로 배치(raw)
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, n = mob ? 90 : 210; // 산 모델 빼면서 담장 뒤 숲을 촘촘하게
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.04, dx = Math.sin(a), dz = Math.cos(a);
      const R = Math.min(Math.abs(dx) > 1e-6 ? CMP.hx / Math.abs(dx) : 1e9, Math.abs(dz) > 1e-6 ? CMP.hz / Math.abs(dz) : 1e9);
      const r = R + 3.4 + rnd() * 9, x = dx * r, z = CMP.cz + dz * r, north = z < P.wall.zN - 1 && Math.abs(x) < 24; // 정전 뒤는 낮게 → 산이 보이게
      // (2026-12-13 도로 마감) 대문 밖 박석 띠(담장 ~ +6m) 위에 서 있던 나무는 경계석 바깥 잔디로 밀어냄 (난수 순서는 그대로)
      let tx = x, tz = z; if (dz > 0.2 && tz < P.wall.zS + 7 && Math.abs(tx) < P.wall.x + 0.8) { const k = (P.wall.zS + 7.2 + (i % 4) * 0.8 - CMP.cz) / (dz * r); tx *= k; tz = CMP.cz + dz * r * k; }
      if (Math.abs(tx) < 23 && tz < P.wall.zN && tz > -60.4) tz = -60.6 - (i % 3) * 0.9; // (2026-12-23 1만 칸) 담장 뒤 별빛 신실 전각 자리는 비움 → 전각 뒤로 (난수 순서는 그대로)
      place(rnd() < 0.5 ? 'pine' : 'pineFar', { x: tx, y: 0, z: tz, s: north ? 0.55 + rnd() * 0.25 : 0.9 + rnd() * 0.5, ry: rnd() * 6, raw: true });
    }
  }
  function village() {
    const Rg = P.ring, Pd = P.pond, I = P.isle, B = P.bridge, ez = P.entrance.z;
    const lowEnd = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    // 궁궐 담장(옆·뒤)도 막힘으로 (이제 마을에서 담장 바깥을 걸을 수 있음)
    const Wl = P.wall; addBox(-Wl.x - 0.45, -Wl.x + 0.45, Wl.zN, Wl.zS); addBox(Wl.x - 0.45, Wl.x + 0.45, Wl.zN, Wl.zS); addBox(-Wl.x, Wl.x, Wl.zN - 0.45, Wl.zN + 0.45);
    // 아무 방향으로 돌린 건물의 충돌 상자 (회전한 사각형을 감싸는 상자 × 0.85)
    const objR = (k, x, z, ry, fp, s = 1, y = 0) => {
      place(k, { x, y, z, s, ry });
      if (!fp) return;
      const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry));
      const w = (fp[0] * c + fp[1] * sn) * 0.85 * s, d = (fp[0] * sn + fp[1] * c) * 0.85 * s;
      addBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    };
    const FP = { hanok1: [13, 10.8], hanok2: [14, 7.4], choga: [9, 7.6] };
    const polar = (deg, r) => { const t = deg * Math.PI / 180; return [Math.sin(t) * r, Math.cos(t) * r]; };
    const faceCenter = (x, z) => Math.atan2(-x, -z);           // 모델 앞면(+z)이 궁궐(가운데)을 보게
    // 대문 앞 광장: 마을 느티나무 · 우물
    obj('zelkova', -11, 50, 0.6, 1, [2.4, 2.4]);
    // 남쪽 고개의 마을 입구: 솟을대문 + 장승
    obj('villgate', 0, ez, 0, 1); addBox(-5.2, -1.9, ez - 2, ez + 2); addBox(1.9, 5.2, ez - 2, ez + 2);
    obj('jangseung', -7, ez - 3.5, Math.PI, 1, [2.2, 1]); obj('jangseung', 7, ez - 3.5, Math.PI, 1, [2.2, 1]);
    // 큰길(대문 → 마을 입구) 양옆 한옥 + 돌담
    for (const [z, kl, kr, dzs] of [[82, 'hanok1', 'hanok2', [-6.6, 0, 6.6]], [96, 'choga', 'choga', [-3.3, 3.3]]]) {
      for (const sx of [-1, 1]) {
        const k = sx < 0 ? kl : kr; obj(k, sx * 15, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 1, FP[k]);
        for (const dz of dzs) obj('wall', sx * 7.5, z + dz, 0, 1, [1.1, 6.2]);
      }
    }
    for (let z = 62; z <= 100; z += 12) { if (z > 64 && z < 76) continue; lantern(-5.6, z); lantern(5.6, z); }
    for (const z of [76, 100]) { lantern(-5.6, z); lantern(5.6, z); }
    // 둘레 마을: 반지름 84 · 98 두 줄, 모두 궁궐을 바라봄 (큰길·연못·동쪽 찻집/대숲 자리는 비움)
    const paths = [78, 140, -140, 35, -35];
    const free = (deg, half) => !(Math.abs(deg) < 16 || (deg > -116 && deg < -72) || (deg > 58 && deg < 134) || paths.some((p) => Math.abs(deg - p) < half));
    const kinds = ['hanok1', 'choga', 'hanok2', 'choga', 'hanok1', 'hanok2', 'choga'];
    let n = 0;
    for (const [r, step, off, half] of [[84, 13, 0, 9], [98, 11, 5.5, 8]]) {
      for (let deg = -180 + off; deg < 180; deg += step) {
        const dd = ((deg + 540) % 360) - 180; if (!free(dd, half)) continue;
        const [x, z] = polar(dd, r), k = kinds[n++ % kinds.length];
        objR(k, x, z, faceCenter(x, z), FP[k]);
      }
    }
    // 집 사이 감나무 · 소나무
    for (let deg = -180; deg < 180; deg += 13) {
      const dd = deg + 6.5; if (!free(dd, 4)) continue;
      const [x, z] = polar(dd, 91); if (rnd() < 0.6) obj('persimmon', x, z, rnd() * 6, 0.85 + rnd() * 0.3, [1, 1]); else { pine(x, z, 1.2 + rnd() * 0.4); addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    }
    for (const deg of [24, -24, 50, -50, 150, -150, 170, -170, 120, -120]) { const [x, z] = polar(deg, 77); if (Math.abs(deg) < 60 || !free(deg, 3)) { if (Math.abs(deg) < 60) { obj('persimmon', x, z, rnd() * 6, 1, [1, 1]); } continue; } cherry(x, z, 1.1); addBox(x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    // 서쪽 연꽃 연못 + 섬 정자 + 무지개다리 (연못 테두리 돌은 Blender 지형에 포함)
    waterNormal = rippleTex(); waterNormal.repeat.set(Pd.r / 4, Pd.r / 4);
    waterMat = new T.MeshStandardMaterial({ color: 0x4f8c86, roughness: 0.12, metalness: 0.35, normalMap: waterNormal, normalScale: new T.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 });
    const water = pondWater(new T.CircleGeometry(Pd.r - 0.2, 96)); { const m = cmap(Pd.x, Pd.z); water.position.set(m.x, 0.05, m.z); water.scale.set(m.s, m.s, 1); } water.receiveShadow = true; scene.add(water);
    const isle = new T.Mesh(new T.CylinderGeometry(I.r, I.r + 0.4, I.y + 1, 40), M.stone); { const m = cmap(I.x, I.z); isle.position.set(m.x, (I.y - 1) / 2, m.z); isle.scale.set(m.s, 1, m.s); } isle.receiveShadow = true; scene.add(isle);
    const isleTop = new T.Mesh(new T.CircleGeometry(I.r - 0.35, 40), M.grass); isleTop.rotation.x = -Math.PI / 2; { const m = cmap(I.x, I.z); isleTop.position.set(m.x, I.y + 0.01, m.z); isleTop.scale.set(m.s, m.s, 1); } isleTop.receiveShadow = true; scene.add(isleTop); realT.isle.push(isleTop);
    obj('pavilion', I.x, I.z, Math.PI / 2, 1, [5.4, 5.4], I.y);
    obj('bridge', (B.x0 + B.x1) / 2, B.z, Math.PI / 2, 1);
    for (const deg of [20, 50, 140, 175, -150, -110, -60, -20]) { const t = deg * Math.PI / 180, rr = Pd.r + 1.8; obj('rocks', Pd.x + Math.sin(t) * rr, Pd.z + Math.cos(t) * rr, rnd() * 6, 0.7 + rnd() * 0.4, [1.8, 1.8]); }
    for (let i = 0, m = 0; i < 60 && m < 10; i++) { const t = rnd() * Math.PI * 2, rr = 7.5 + rnd() * 5.5; const x = Pd.x + Math.sin(t) * rr, z = Pd.z + Math.cos(t) * rr; if (x > I.x && Math.abs(z - B.z) < 3.5) continue; obj('lotus', x, z, rnd() * 6, 0.8 + rnd() * 0.5, null, 0.07); m++; }
    for (const deg of [35, 150, -155, -35, -95]) { const t = deg * Math.PI / 180, rr = Pd.r + 4.5; obj('willow', Pd.x + Math.sin(t) * rr, Pd.z + Math.cos(t) * rr, rnd() * 6, 1, [1.2, 1.2]); }
    // 동쪽: 한옥 찻집 · 장독대 마당 · 대숲
    { const [x, z] = polar(68, 86); objR('hanok2', x, z, faceCenter(x, z), FP.hanok2); }
    { const [x, z] = polar(86, 92); obj('jangdok', x, z, faceCenter(x, z), 1, [4.6, 4.6]); }
    { const [x, z] = polar(92, 99); obj('jangdok', x, z, faceCenter(x, z), 1, [4.6, 4.6]); }
    { const [x, z] = polar(84, 100); obj('persimmon', x, z, 1, 1, [1, 1]); }
    for (let i = 0, m = 0; i < 200 && m < (lowEnd ? 22 : 44); i++) {
      const deg = 98 + rnd() * 38, r = 86 + rnd() * 22, [x, z] = polar(deg, r), y = 0;
      obj('bamboo', x, z, rnd() * 6, 0.85 + rnd() * 0.35, r < P.ring.walkR ? [1.4, 1.4] : null, y); m++;
    }
  }

  // ---------- 실사 느낌: 사진 하늘(조명 겸용) · 사진 스캔 바닥 재질 (ambientCG · Poly Haven, CC0) ----------
  let hemi = null, RM = null;
  const realT = { grassPlane: [], court: [], isle: [], t3_ground: [], t3_mountains: [], t3_road: [], t3_plaza: [], t3_pondrim: [] };
  const texUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  function realism() {
    const L = new T.TextureLoader(LM), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
    L.load(texUrl('sky-pano.jpg'), (tx) => {
      tx.mapping = T.EquirectangularReflectionMapping; tx.colorSpace = T.SRGBColorSpace;
      scene.background = tx; scene.backgroundIntensity = 1.0;
      try { const pm = new T.PMREMGenerator(renderer), old = scene.environment; scene.environment = pm.fromEquirectangular(tx).texture; old?.renderTarget?.dispose(); /* (2026-12-22 oNR2) 먼저 만든 하늘 환경맵(1692줄)을 렌더 타깃째 지움: 바꿔 끼운 뒤 아무도 안 쓰는데 테마 안에서도 6MB 남아 있었음 */ scene.environmentIntensity = 0.9; pm.dispose(); } catch (e) { console.warn('[theme3] env', e); }
      scene.children.filter((o) => o.renderOrder === -10).forEach((o) => { o.visible = false; });   // 그림 하늘 숨김
      scene.fog.color.set(0xd6d3cc); scene.fog.near = 60; scene.fog.far = 1150; // 멀수록 옅어지게 (공기 원근)
      if (hemi) hemi.intensity = 0.35;
      if (sun) { sun.intensity = 3.1; sun.color.set(0xfff1dc); }
    });
    const set = (name) => { const o = {}; let n = 0; for (const [k, cs] of [['color', true], ['normal', false], ['rough', false]]) L.load(texUrl(`${name}-${k}.jpg`), (tx) => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = aniso; if (cs) tx.colorSpace = T.SRGBColorSpace; o[k] = tx; if (++n === 3) { RM = RM || {}; RM[name] = o; applyReal(); } }); };
    set('grass'); set('paving'); set('dirt');
  }
  const photoMat = (s, rx, ry, extra = {}) => {
    const c = (tx) => { const t = tx.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };
    return new T.MeshStandardMaterial({ map: c(s.color), normalMap: c(s.normal), roughnessMap: c(s.rough), roughness: 1, metalness: 0, normalScale: new T.Vector2(1, 1), ...extra });
  };
  function applyReal() {
    if (!RM) return;
    const put = (list, m) => { for (const o of list) { if (o.userData.real === m.uuid) continue; o.material = m; o.userData.real = m.uuid; } };
    if (RM.grass) {
      RM.grassM ||= { plane: photoMat(RM.grass, 280, 280), ground: photoMat(RM.grass, 1.6, 1.6, { vertexColors: true, envMapIntensity: 0.2, normalMap: null, roughnessMap: null, roughness: 1 }) /* 산자락이 젖은 플라스틱처럼 번들거리던 것 → 무광 */, isle: photoMat(RM.grass, 4, 4) };
      put(realT.grassPlane, RM.grassM.plane); put(realT.t3_ground, RM.grassM.ground); put(realT.t3_mountains, RM.grassM.ground); put(realT.isle, RM.grassM.isle);
    }
    if (RM.paving) {
      const W = P.wall.x * 2, D = P.wall.zS - P.wall.zN + 6;
      RM.pavM ||= { court: photoMat(RM.paving, W / 2.6, D / 2.6), plaza: photoMat(RM.paving, 1.2, 1.2, { polygonOffset: true, polygonOffsetFactor: -1 }) };
      put(realT.court, RM.pavM.court); put(realT.t3_plaza, RM.pavM.plaza);
    }
    if (RM.dirt) { RM.dirtM ||= photoMat(RM.dirt, 1.7, 1.7, { polygonOffset: true, polygonOffsetFactor: -1 }); put(realT.t3_road, RM.dirtM); }
    renderer.shadowMap.needsUpdate = true;
  }

  // Blender 지형(땅·산·길·광장·연못 테두리)을 불러와 재질을 입힘
  let outerPlane = null;
  const glbUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/models/${f}`;
  function loadMap() {
    new GLTFLoader(LM).load(glbUrl(P.map), (g) => {
      const dirt = new T.MeshStandardMaterial({ map: dirtTex(), roughness: 0.95 });
      const pav = M.paving.clone(); pav.map = M.paving.map.clone(); pav.map.repeat.set(1, 1); pav.map.needsUpdate = true;
      const grass = M.grass.clone(); grass.map = M.grass.map.clone(); grass.map.repeat.set(1, 1); grass.map.needsUpdate = true; grass.vertexColors = true;
      const rock = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
      const rim = new T.MeshStandardMaterial({ map: M.stone.map, vertexColors: true, roughness: 0.9 });
      const pick = { t3_ground: grass, t3_mountains: rock, t3_road: dirt, t3_plaza: pav, t3_pondrim: rim };
      g.scene.traverse((o) => {
        if (!o.isMesh) return; const key = Object.keys(pick).find((k) => (o.name + ' ' + (o.material?.name || '')).includes(k));
        if (key) o.material = pick[key];
        if (key) realT[key].push(o);
        const g2 = o.geometry; if (g2.attributes.color_1) { g2.setAttribute('color', g2.attributes.color_1); g2.deleteAttribute('color_1'); } // Blender 정점 색은 두 번째 색 채널에 들어옴
        o.receiveShadow = key !== 't3_mountains'; o.castShadow = key === 't3_pondrim';
        if (key === 't3_road' || key === 't3_plaza') { o.material.polygonOffset = true; o.material.polygonOffsetFactor = -1; }
        if (key === 't3_road' || key === 't3_plaza' || key === 't3_pondrim') o.visible = false; // 담장 밖 길·광장·옛 연못 테두리는 없앰 (2026-12-08)
      });
      { // 지형(땅·길·연못 테두리·산)도 같은 축소 지도로 정점 이동
        g.scene.updateMatrixWorld(true); const v = new T.Vector3(), inv = new T.Matrix4(), done = new Set();
        g.scene.traverse((o) => { if (!o.isMesh || done.has(o.geometry)) return; done.add(o.geometry); const pos = o.geometry.attributes.position; inv.copy(o.matrixWorld).invert(); let moved = false;
          for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); const m = cmap(v.x, v.z); if (m.x === v.x && m.z === v.z) continue; v.x = m.x; v.z = m.z; v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); moved = true; }
          if (moved) { pos.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } });
      }
      { const done2 = new Set(); g.scene.traverse((o) => { if (!o.isMesh || !realT.t3_mountains.includes(o) || done2.has(o.geometry)) return; done2.add(o.geometry); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * NEAR_HILL); p.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); }); }
      scene.add(g.scene);
      if (outerPlane) outerPlane.visible = false;
      // Blender가 고른 산 위 소나무·바위 자리 (완만한 숲 띠 · 가파른 바위 면)
      try {
        const pts = JSON.parse(g.scene.userData?.t3_points || '{}'), mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
        (pts.trees || []).forEach(([x, y, z, s], i) => { if (!mob || i % 2 === 0) pine(x, z, s, y * NEAR_HILL, true); });
        (pts.rocks || []).forEach(([x, y, z, s]) => place('rocks', { x, y: y * NEAR_HILL - 0.9 * s, z, s, ry: rnd() * 6 }));
        (USE_MTN_MODELS ? (pts.mtns || []) : []).forEach(([k, x, y, z, ry, s]) => { if (!PALACE_MODELS[k]) return; // 산은 담장 쪽으로 당기되, 산 밑자락(모델 반폭)이 담장·정전을 덮지 않게 바깥으로 밀어 둠 (2026-12-08)
          const m = cmap(x, z), dx = m.x, dz = m.z - CMP.cz, r = Math.hypot(dx, dz) || 1, ux = Math.abs(dx) / r, uz = Math.abs(dz) / r;
          const R = Math.min(ux > 1e-6 ? CMP.hx / ux : 1e9, uz > 1e-6 ? CMP.hz / uz : 1e9), need = R + 0.4 * (PALACE_MODELS[k].fit?.x ?? 100) * s + 6, k2 = Math.max(1, need / r);
          place(k, { x: dx * k2, y: y - (PALACE_MODELS[k].sink ?? 10) * s, z: CMP.cz + dz * k2, s, ry, raw: true }); }); // 산 모델 밑동(평평한 바닥)이 안 보이게 묻음
      } catch (e) { console.warn('[theme3] map points', e); }
      loadModels();
      applyReal(); renderer.shadowMap.needsUpdate = true;
    }, undefined, (e) => { console.warn('[theme3] map', e); mountains(); loadModels(); });
  }

  // ---------- 위치 이름 ----------
  function whereName() {
    if (MH?.inHall) { const h = MH.halls.find((q) => q.k === MH.inHall); return `${typeof wherePrefix === 'string' ? wherePrefix : '궁궐 마당'} · 기억의 정원 · ${h.ko}`; }
    // 안내데스크에서 층을 골라 보는 동안에는 보고 있는 층 이름을 표시 (대표 제안 4-6)
    if (ov && ov.floor) return `${wherePrefix} · 별빛전 ${['1층 추모홀', '2층 봉안실', '3층 별빛 가족실'][ov.floor - 1]}${ov.mode === 'floor' ? ' (위에서 보기)' : ''}`;
    if (inside) return `${wherePrefix} · ${ROOMS[inside].name} (실내)`;
    const x = player.x, z = player.z, ax = Math.abs(x), C = P.corridor, W = wherePrefix, Pd = P.pond, B = P.bridge;
    if (z > P.gate.z - P.gate.d / 2 - 2.5) return `${W} · 별빛문`;
    if (ax >= C.xIn - 0.3 && z <= C.zS && z >= C.zN) { const bay = Math.min(C.bays, Math.max(1, Math.ceil((C.zS - z) / ((C.zS - C.zN) / C.bays)))); const ar = ART[x < 0 ? 'W' : 'E'][bay - 1]; return `${W} · ${x < 0 ? '서' : '동'}행각 ${bay}칸${ar ? ' · ' + ar[1] : ''}`; }
    if (Math.abs(x) < P.hall.xs[5] * P.hall.k && Math.abs(z - P.hall.zC) < P.hall.ys[3] * P.hall.k) { const fy = P.terrace2.y + 0; return player.y > fy + P.hall.floors[2] - 0.6 ? `${W} · 별빛전 3층 별빛 가족실` : player.y > fy + P.hall.floors[1] - 0.6 ? `${W} · 별빛전 2층 봉안실` : `${W} · 별빛전 1층 추모홀`; }
    if (player.y > P.terrace2.y - 0.1) return `${W} · 별빛전 상월대`;
    if (player.y > P.terrace1.y - 0.1) return `${W} · 하월대`;
    if (Math.hypot(x - P.isle.x, z - P.isle.z) < P.isle.r + 0.5 || (Math.abs(x - B.x) < 1.6 && z < B.z0 + 1 && z > B.z1 - 0.5)) return `${W} · 연못 정자`;
    if (Math.hypot(x - Pd.x, z - Pd.z) < Pd.r + 3) return `${W} · 연꽃 연못`;
    for (const f of FACILITIES) if (Math.abs(x - f.x) < f.w / 2 + 3 && z > f.z - f.d / 2 - 1 && z < f.z + f.d / 2 + 6) return `${W} · ${f.name}`;
    for (const b of P.boards) if (Math.hypot(x - b.x, z - b.z) < 4.5) return `${W} · 게시판`;
    return `${W} · 박석 마당`;
  }

  // ---------- 안내데스크 · 추억 공방 실내 (2026-12-09 태현님 요청: 테마2 실내 구조 + 한옥 디자인, 카운터 직원) ----------
  // 마당 아래 y = -60 에 방을 두고, 들어가면 그 방으로 순간이동 (테마2와 같은 방식). 실내에 있는 동안 마당 쪽 물건은 숨겨서 가볍게 그림.
  const ROOM_Y = -60;
  const ROOMS = {
    desk: { cx: -14, cz: 0, W: 14, D: 10, H: 4.4, name: '안내데스크', rects: [], main: '💁 안내 받기', hello: '🏛️ 안내데스크에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.' },
    shop: { cx: 14, cz: 0, W: 16, D: 12, H: 4.6, name: '추억 공방', rects: [], main: '🧸 장난감 만들기', hello: '🧸 추억 공방에 들어왔어요. 작업대나 진열장을 누르면 장난감을 만들 수 있어요.' },
    // (2026-12-23 1만 칸 J안) 칸 5,000개씩 든 큰 방 2개. 다른 방과 겹치지 않게 높이(y)를 따로 둠. x: 칸 방(장에 카메라도 막힘)
    vault: { cx: VAULT.cx, cz: VAULT.cz, y: -90, W: VAULT.W, D: VAULT.D, H: VAULT.H, spawn: VAULT.D / 2 - 3.1, x: true, name: '지하 별빛궁', rects: [], main: '🗺️ 자리 고르기', hello: '🌌 지하 별빛궁에 내려왔어요. 칸을 누르면 아이 자리를 등록할 수 있어요.' },
    shrine: { cx: SHRINE.cx, cz: SHRINE.cz, y: -120, W: SHRINE.W, D: SHRINE.D, H: SHRINE.H, spawn: SHRINE.D / 2 - 1.9, yaw: Math.PI / 2, x: true, name: '별빛 신실', rects: [], main: '🗺️ 자리 고르기', hello: '🏯 별빛 신실에 들어왔어요. 칸을 누르면 아이 자리를 등록할 수 있어요.' },
  };
  const RY = (r) => r?.y ?? ROOM_Y; // 방 바닥 높이
  const XP = {}, XL = {}, xList = (a) => XL[a] || (XL[a] = t3xSeats(a)); let xMarker = null, xFrom = null; // 칸 방: 누르는 칸 메시 · 고른 칸 테두리 · 들어온 문(나갈 때 그 문 앞으로)
  let roomRoot = null, roomsBuilt = false, roomBar = null; const roomHits = [], roomHidden = [], roomStaff = {};
  function roomBlocked(x, z, forCam) {
    const r = ROOMS[inside], lx = x - r.cx, lz = z - r.cz, rr = forCam ? 0.12 : R;
    if (Math.abs(lx) > r.W / 2 - rr || lz < -r.D / 2 + rr) return true;
    if (lz > r.D / 2 - rr && (forCam || Math.abs(lx) > 0.7)) return true; // 앞벽 (가운데 문으로만 나감)
    if (lz > r.D / 2 + 0.6) return true;
    if (!forCam || r.x) for (const q of r.rects) if (lx > q[0] - rr && lx < q[1] + rr && lz > q[2] - rr && lz < q[3] + rr) return true;
    return false;
  }
  function buildRooms() {
    roomsBuilt = true;
    roomRoot = new T.Group(); roomRoot.name = 'palace-rooms'; roomRoot.visible = false; scene.add(roomRoot);
    const hm = {}; scene.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && /^hk_/.test(m.name) && !hm[m.name]) hm[m.name] = m; });
    const std = (o) => new T.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
    const tint = (m, c, o = {}) => { const n = m.clone(); n.color = new T.Color(c); Object.assign(n, o); return n; };
    const plankM = hm.hk_plank || std({ color: 0xb98a5a });
    const K = { // [재질, 1m당 UV] — 별빛전 실내와 같은 재질
      floor: [plankM, 0.625], plaster: [hm.hk_plaster || M.wallPlaster, 0.5], red: [hm.hk_woodred || M.column, 0.715], dan: [hm.hk_dan || M.dancheong, 0.227],
      wood: [tint(plankM, 0x9a6a44, { roughness: 0.6 }), 0.9], dark: [tint(plankM, 0x5a3622, { roughness: 0.5 }), 0.9], light: [tint(plankM, 0xe2bf90, { roughness: 0.45 }), 0.9],
      brass: [std({ color: 0xc9a24e, metalness: 0.85, roughness: 0.32 }), 1], clay: [std({ color: 0xb07a52, roughness: 0.9 }), 1], cream: [std({ color: 0xf1e6cf, roughness: 0.9 }), 1],
    };
    const DN = [std({ map: dancheongTex(), roughness: 0.65, color: 0xd8d0c4 }), 0.8]; // 단청 보 (잘 보이는 띠 무늬)
    const ub = (w, h, d, [mat, k], x, y, z, parent, shadow = true) => {
      const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] * k, uv.getY(i) * dims[f][1] * k); }
      const m = new T.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
    };
    const post = (x, z, h, G, r = 0.17) => { const g = new T.CylinderGeometry(r, r * 1.04, h, 20), uv = g.attributes.uv, k = K.red[1]; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r * k, uv.getY(i) * h * k); const m = new T.Mesh(g, K.red[0]); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; G.add(m); ub(r * 2.6, 0.16, r * 2.6, [hm.hk_granite || M.stone, 0.6], x, 0.08, z, G); return m; };
    // 띠살 창호 (한지 너머 낮빛)
    const latT = canvasTex(256, 384, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fbf1dc'); gr.addColorStop(1, '#f0e0bf'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(190,160,110,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 1 + Math.random() * 6); } // 한지 섬유
      g.fillStyle = '#6b3d22'; for (let x = 10; x < w - 6; x += 15) g.fillRect(x, 0, 3, h);
      for (const yc of [0.12, 0.5, 0.88]) for (let k = -1; k <= 1; k++) g.fillRect(0, yc * h + k * 9 - 1.5, w, 3);
      g.lineWidth = 14; g.strokeStyle = '#5a3220'; g.strokeRect(7, 7, w - 14, h - 14);
    });
    const latM = std({ map: latT, emissive: 0xfff3dc, emissiveMap: latT, emissiveIntensity: 0.6, roughness: 0.95 });
    const win = (w, h, x, y, z, ry, G) => { const n = Math.max(1, Math.round(w / 1.05)), pw = w / n; for (let i = 0; i < n; i++) { const p = new T.Mesh(new T.PlaneGeometry(pw - 0.05, h), latM); p.position.set(x + Math.cos(ry) * (-w / 2 + (i + 0.5) * pw), y, z - Math.sin(ry) * (-w / 2 + (i + 0.5) * pw)); p.rotation.y = ry; G.add(p); } };
    // 우물반자 칸 그림 (연꽃)
    const coffT = canvasTex(256, 256, (g, w) => {
      g.fillStyle = '#2a5a4c'; g.fillRect(0, 0, w, w); g.strokeStyle = '#963a2c'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, w - 16); g.strokeStyle = '#e6cf78'; g.lineWidth = 4; g.strokeRect(22, 22, w - 44, w - 44);
      g.translate(w / 2, w / 2); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = '#f3e9d6'; g.beginPath(); g.ellipse(0, -46, 17, 38, 0, 0, 7); g.fill(); g.fillStyle = '#d0584e'; g.beginPath(); g.ellipse(0, -44, 8, 22, 0, 0, 7); g.fill(); }
      g.fillStyle = '#e9c45a'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill();
    });
    const rugT = canvasTex(512, 384, (g, w, h) => { // 화문석
      g.fillStyle = '#c9b58c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,90,50,.18)'; g.lineWidth = 1; for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = '#7e3a2c'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); g.strokeStyle = '#34496a'; g.lineWidth = 6; g.strokeRect(34, 34, w - 68, h - 68);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const cx = 96 + i * 80, cy = 112 + j * 80; g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.fillStyle = (i + j) % 2 ? '#7e3a2c' : '#34496a'; g.fillRect(-14, -14, 28, 28); g.fillStyle = '#e8d7a8'; g.fillRect(-6, -6, 12, 12); g.restore(); }
    });
    const textBoard = (title, lines, w, h) => canvasTex(512, Math.round(512 * h / w), (g, W2, H2) => { g.fillStyle = '#f2e6c9'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#7a4a2a'; g.lineWidth = 12; g.strokeRect(8, 8, W2 - 16, H2 - 16); g.textAlign = 'center'; g.fillStyle = '#5a2a16'; g.font = 'bold 46px serif'; g.fillText(title, W2 / 2, 78); g.fillStyle = '#3a2a20'; g.font = '32px "Pretendard", system-ui, sans-serif'; lines.forEach((t, i) => g.fillText(t, W2 / 2, 146 + i * 50)); });
    const lantern = (x, y, z, G, H) => { // 청사초롱
      const L = new T.Group(); L.position.set(x, y, z); G.add(L);
      const cord = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, H - y), K.dark[0]); cord.position.y = (H - y) / 2 + 0.25; L.add(cord);
      /* (2026-12-14 초 실사화) 비단 결 · 세로 살 + 안쪽 불빛 그라데이션 · 깜빡임 */ const lph = x * 1.7 + z * 2.3, red = cdSilk(0xa8302a, 0xe8582e, 0.75, 1, lph), blue = cdSilk(0x24407a, 0x3a5cb0, 0.55, 0, lph);
      const a = new T.Mesh(new T.CylinderGeometry(0.17, 0.19, 0.24, 16), red); a.position.y = 0.11; L.add(a); const b = new T.Mesh(new T.CylinderGeometry(0.19, 0.16, 0.2, 16), blue); b.position.y = -0.11; L.add(b);
      for (const yy of [0.25, -0.23]) { const c = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.03, 12), K.dark[0]); c.position.y = yy; L.add(c); }
      const tas = new T.Mesh(new T.CylinderGeometry(0.02, 0.05, 0.22, 8), std({ color: 0xa8302a, roughness: 0.8 })); tas.position.y = -0.38; L.add(tas);
      /* (2026-12-14 초 실사화) 빛 판 1.1m → 0.5m, 기존 라이트만 불빛처럼 살짝 떨림 */ const sp = new T.Sprite(M.glow); sp.scale.setScalar(0.5); L.add(sp);
      const pl = new T.PointLight(0xffb070, 5, 5.5, 2); L.add(pl); CDX.lights.push({ l: pl, b: 5, ph: lph });
    };
    const planter = (x, z, G) => { // 옹기 화분 + 소나무
      const pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(new T.Vector2(0.2 + 0.12 * Math.sin(Math.PI * s * 0.9), s * 0.5)); } pts.push(new T.Vector2(0.21, 0.52), new T.Vector2(0.19, 0.5));
      const pot = new T.Mesh(new T.LatheGeometry(pts, 24), new T.MeshPhysicalMaterial({ color: 0x4b2a1a, roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.3 })); pot.position.set(x, 0, z); pot.castShadow = pot.receiveShadow = true; G.add(pot);
      const tr = new T.Mesh(new T.CylinderGeometry(0.04, 0.07, 0.9, 8), M.trunk); tr.position.set(x, 0.9, z); tr.rotation.z = 0.12; G.add(tr);
      for (const [dx, dy, dz, s] of [[0.1, 1.35, 0, 0.36], [-0.18, 1.12, 0.08, 0.3], [0.05, 1.55, -0.06, 0.26], [0.22, 1.05, -0.1, 0.24]]) { const f = new T.Mesh(new T.SphereGeometry(s, 10, 8), M.pine); f.scale.set(1.3, 0.55, 1.1); f.position.set(x + dx, dy, z + dz); f.castShadow = true; G.add(f); }
    };
    const bench = (x, z, len, alongZ, G, r) => { // 툇마루 같은 나무 벤치 + 방석
      const w = alongZ ? 0.62 : len, d = alongZ ? len : 0.62; ub(w, 0.09, d, K.light, x, 0.46, z, G);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) ub(0.09, 0.42, 0.09, K.dark, x + sx * (w / 2 - 0.1), 0.21, z + sz * (d / 2 - 0.1), G);
      const n = Math.max(1, Math.floor(len / 0.8)), cols = [0x8a2f3a, 0x2f4f7a, 0xc89a3a];
      for (let i = 0; i < n; i++) { const t = -len / 2 + (i + 0.5) * len / n, c = new T.Mesh(new T.BoxGeometry(0.5, 0.07, 0.5), std({ color: cols[i % 3], roughness: 0.95 })); c.position.set(x + (alongZ ? 0 : t), 0.54, z + (alongZ ? t : 0)); c.castShadow = true; G.add(c); }
      r.rects.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2].map((v, i) => v - (i < 2 ? r.cx : r.cz) + (i < 2 ? r.cx : r.cz)));
    };
    const standLamp = (x, z, G) => { ub(0.34, 0.06, 0.34, K.dark, x, 0.03, z, G); ub(0.04, 0.9, 0.04, K.dark, x, 0.5, z, G); /* (2026-12-14 초 실사화) 한지 좌등 */ const s = new T.Mesh(cdUnitBox(), cdPaper()); s.scale.set(0.42, 0.58, 0.42); s.position.set(x, 1.2, z); G.add(s); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ub(0.035, 0.62, 0.035, K.dark, x + sx * 0.21, 1.2, z + sz * 0.21, G); const pl = new T.PointLight(0xffc88a, 6, 6, 2); pl.position.set(x, 1.25, z); G.add(pl); CDX.lights.push({ l: pl, b: 6, ph: x * 1.7 + z * 2.3 }); };
    const hit = (w, h, d, x, y, z, action, r) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(r.cx + x, RY(r) + y, r.cz + z); m.userData.rm = r; m.userData.action = action; roomRoot.add(m); roomHits.push(m); };
    const staff = (id, color, x, z, ry, label, fy = 0) => {
      const r = ROOMS[id], st = measuredCharacter(1.65 * 0.9, color); roomRoot.add(st.g); st.g.rotation.y = ry; st.place(r.cx + x, RY(r) + fy, r.cz + z); st.update(0, 0, 0, 0); st.anchorFeet?.(RY(r) + fy);
      st.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      try { const tg = nameSprite(label); tg.userData.setText(label); st.g.add(tg); } catch (e) {}
      roomStaff[id] = st;
    };
    // 방 껍데기: 마루 · 회벽 · 기둥 · 머름 · 인방 · 단청 보 · 우물반자 · 창호 · 문
    // o (2026-12-23 1만 칸 방): wall · floor = [재질, 1m당 UV], ceil = 천장 그림(방마다 따로), ceilM = 천장 칸 크기, noSpot = 그림자 등 없음, hemi = [하늘빛, 바닥빛, 세기]
    const shell = (id, postXs, postZs, o = {}) => {
      const r = ROOMS[id], { W, D, H } = r, G = new T.Group(); G.position.set(r.cx, RY(r), r.cz); roomRoot.add(G); r.G = G;
      const WL = o.wall || K.plaster;
      ub(W + 0.6, 0.2, D + 0.6, o.floor || K.floor, 0, -0.1, 0, G, false);
      const wt = 0.3, dw = 1.8, dh = 2.7;
      ub(W, H, wt, WL, 0, H / 2, -D / 2 - wt / 2, G); ub(wt, H, D, WL, -W / 2 - wt / 2, H / 2, 0, G); ub(wt, H, D, WL, W / 2 + wt / 2, H / 2, 0, G);
      ub((W - dw) / 2, H, wt, WL, -(W + dw) / 4, H / 2, D / 2 + wt / 2, G); ub((W - dw) / 2, H, wt, WL, (W + dw) / 4, H / 2, D / 2 + wt / 2, G); ub(dw, H - dh, wt, WL, 0, dh + (H - dh) / 2, D / 2 + wt / 2, G);
      // (2026-12-15) 문 자리 흰 평면 → 빛이 비치는 한지 띠살 두짝문 (문 밖 낮빛은 한지로 은은하게)
      const doorT = shell.doorT || (shell.doorT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d');
        const gr = g.createRadialGradient(128, 170, 20, 128, 190, 260); gr.addColorStop(0, '#fff8e6'); gr.addColorStop(1, '#efdcb6'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
        g.fillStyle = '#6b4126'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 372, 256, 12); g.fillRect(0, 0, 12, 384); g.fillRect(244, 0, 12, 384); g.fillRect(122, 0, 12, 384);
        g.fillRect(0, 300, 256, 10); g.fillStyle = '#7a4c2c'; g.fillRect(12, 310, 110, 62); g.fillRect(134, 310, 110, 62);
        g.fillStyle = '#7d5032'; for (const x0 of [12, 134]) { for (let i = 1; i < 8; i++) g.fillRect(x0 + i * 110 / 8 - 1.5, 12, 3, 288); for (const y of [70, 150, 230]) g.fillRect(x0, y - 2, 110, 4); }
        g.fillStyle = '#c8a24a'; g.beginPath(); g.arc(114, 200, 4, 0, 7); g.arc(142, 200, 4, 0, 7); g.fill();
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
      const out = new T.Mesh(new T.PlaneGeometry(dw, dh), new T.MeshBasicMaterial({ map: doorT, color: 0xf4ead8 })); out.position.set(0, dh / 2, D / 2 + 0.06); out.rotation.y = Math.PI; G.add(out); // 문 (안쪽에서 보는 면)
      for (const sx of [-1, 1]) ub(0.16, dh, 0.36, K.red, sx * (dw / 2 + 0.08), dh / 2, D / 2, G); ub(dw + 0.32, 0.18, 0.36, K.red, 0, dh + 0.09, D / 2, G); ub(dw, 0.05, 0.36, K.dark, 0, 0.025, D / 2, G);
      // 머름(아래 나무판) · 인방 · 단청 보
      ub(W, 0.72, 0.05, K.wood, 0, 0.36, -D / 2 + 0.025, G); ub(0.05, 0.72, D, K.wood, -W / 2 + 0.025, 0.36, 0, G); ub(0.05, 0.72, D, K.wood, W / 2 - 0.025, 0.36, 0, G);
      for (const sx of [-1, 1]) ub((W - dw) / 2 - 0.2, 0.72, 0.05, K.wood, sx * ((W + dw) / 4 + 0.1), 0.36, D / 2 - 0.025, G);
      ub(W, 0.16, 0.12, K.red, 0, 2.86, -D / 2 + 0.06, G); ub(0.12, 0.16, D, K.red, -W / 2 + 0.06, 2.86, 0, G); ub(0.12, 0.16, D, K.red, W / 2 - 0.06, 2.86, 0, G); ub(W, 0.16, 0.12, K.red, 0, 2.86, D / 2 - 0.06, G);
      ub(W, 0.36, 0.22, DN, 0, H - 0.18, -D / 2 + 0.11, G); ub(W, 0.36, 0.22, DN, 0, H - 0.18, D / 2 - 0.11, G); ub(0.22, 0.36, D, DN, -W / 2 + 0.11, H - 0.18, 0, G); ub(0.22, 0.36, D, DN, W / 2 - 0.11, H - 0.18, 0, G);
      for (const px of postXs) { post(px, -D / 2 + 0.12, H, G); post(px, D / 2 - 0.12, H, G); }
      for (const pz of postZs) { post(-W / 2 + 0.12, pz, H, G); post(W / 2 - 0.12, pz, H, G); }
      // 우물반자 천장 + 대들보
      const cT = o.ceil || coffT, cm = o.ceilM || 1.1, ceil = new T.Mesh(new T.PlaneGeometry(W, D), std({ map: cT, roughness: 0.85, color: o.ceil ? 0xffffff : 0xa69c8c, ...(o.ceilGlow ? { emissive: 0xffffff, emissiveMap: cT, emissiveIntensity: o.ceilGlow } : {}) })); cT.repeat.set(W / cm, D / cm); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; G.add(ceil);
      for (let x = -W / 2; x <= W / 2 + 1e-3; x += 1.1) ub(0.07, 0.09, D, K.dark, x, H - 0.045, 0, G, false);
      for (let z = -D / 2; z <= D / 2 + 1e-3; z += 1.1) ub(W, 0.09, 0.07, K.dark, 0, H - 0.05, z, G, false);
      for (const sx of [-1, 1]) ub(0.34, 0.42, D, DN, sx * W / 4, H - 0.3, 0, G);
      // 실내 빛: 하늘빛 · 바닥 반사 + 가운데 그림자 내는 등
      const hemiR = new T.HemisphereLight(...(o.hemi || [0xfff2de, 0x6a4a30, 1.05])); G.add(hemiR);
      if (!o.noSpot) { const spot = new T.SpotLight(0xffe4bc, 70, 22, Math.PI / 2.4, 0.7, 1.6); spot.position.set(0, H - 0.35, 0.6); spot.target.position.set(0, 0, 0.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0008; spot.shadow.normalBias = 0.03; G.add(spot, spot.target); }
      const rug = new T.Mesh(new T.PlaneGeometry(1, 1), std({ map: rugT, roughness: 0.95, color: 0xd8ccb8 })); rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true; G.add(rug);
      hit(dw + 0.4, dh, 0.4, 0, dh / 2, D / 2 - 0.1, 'exit', r);
      const ex = signSprite('🚪 나가기', 1.5); ex.position.set(0, dh + 0.55, D / 2 - 0.2); G.add(ex);
      return { G, rug };
    };

    // ===== 안내데스크: 반닫이 카운터 · 직원 · 천문도 벽 · 벤치 · 화분 · 청사초롱 =====
    { const r = ROOMS.desk, { W, D, H } = r, { G, rug } = shell('desk', [-W / 2 + 0.12, -2.75, 2.75, W / 2 - 0.12], [-1.7, 1.7]);
      for (const sx of [-1, 1]) { win(2.6, 1.75, sx * (W / 2 - 0.03), 1.78, -3.35, -sx * Math.PI / 2, G); win(2.6, 1.75, sx * (W / 2 - 0.03), 1.78, 0, -sx * Math.PI / 2, G); win(2.6, 1.75, sx * (W / 2 - 0.03), 1.78, 3.35, -sx * Math.PI / 2, G); win(3.2, 1.75, sx * 4.4, 1.78, D / 2 - 0.03, Math.PI, G); }
      rug.scale.set(3.8, 2.5, 1); rug.position.set(0, 0.006, 1.5);
      // 반닫이 카운터 (어두운 느티나무 몸체 · 밝은 상판 · 놋쇠 장석)
      ub(5.0, 1.0, 0.78, K.dark, 0, 0.5, -2.0, G); ub(5.3, 0.08, 0.98, K.light, 0, 1.04, -2.05, G);
      for (let i = 0; i < 4; i++) { const x = -1.875 + i * 1.25; ub(1.08, 0.66, 0.03, K.wood, x, 0.52, -1.6, G); for (const [ox, oy] of [[-0.48, 0.27], [0.48, 0.27], [-0.48, -0.27], [0.48, -0.27]]) if (!(Math.abs(x + ox) < 0.8 && oy > 0)) ub(0.12, 0.12, 0.02, K.brass, x + ox, 0.52 + oy, -1.58, G, false); const ring = new T.Mesh(new T.TorusGeometry(0.045, 0.01, 6, 16), K.brass[0]); ring.position.set(x, 0.55, -1.57); G.add(ring); }
      for (const sx of [-1, 1]) { ub(0.7, 1.0, 2.6, K.dark, sx * 2.95, 0.5, -3.55, G); ub(0.8, 0.08, 2.7, K.light, sx * 2.95, 1.04, -3.55, G); }
      { const pl = new T.Mesh(new T.PlaneGeometry(1.5, 0.45), std({ map: plaque('안내데스크', 380), roughness: 0.5 })); pl.position.set(0, 0.86, -1.575); G.add(pl); }
      // 카운터 위: 방명록 · 놋 종 · 꽃병 · 작은 안내판
      ub(0.5, 0.025, 0.34, K.cream, -1.4, 1.095, -2.0, G); ub(0.02, 0.03, 0.34, K.dark, -1.4, 1.1, -2.0, G);
      { const bell = new T.Mesh(new T.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), K.brass[0]); bell.position.set(1.5, 1.08, -1.95); G.add(bell); }
      { const pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(new T.Vector2(0.05 + 0.06 * Math.sin(Math.PI * s), s * 0.3)); } const v = new T.Mesh(new T.LatheGeometry(pts, 20), new T.MeshPhysicalMaterial({ color: 0xdfe8e4, roughness: 0.2, clearcoat: 0.8 })); v.position.set(2.1, 1.08, -2.15); v.castShadow = true; G.add(v); for (let i = 0; i < 5; i++) { const f = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), std({ color: [0xe85a7a, 0xf3d24a, 0xffffff][i % 3] })); f.position.set(2.1 + Math.cos(i * 1.3) * 0.08, 1.48 + (i % 2) * 0.06, -2.15 + Math.sin(i * 1.3) * 0.08); G.add(f); } }
      // 뒷벽: 천문도 · 조선 과학 기구 한지 그림 (1층 앞벽과 같은 그림)
      { const fr = ub(4.9, 2.8, 0.08, K.dark, 0, 2.62, -D / 2 + 0.06, G); fr.castShadow = false;
        const mu = new T.Mesh(new T.PlaneGeometry(4.6, 2.5), std({ color: 0xffffff, roughness: 0.9 })); mu.position.set(0, 2.62, -D / 2 + 0.135); /* (2026-12-14 깜빡임 2차) 벽화가 틀(5mm)·가로 인방(같은 면)과 겹쳐 깜빡임 → 인방보다 1.5cm 앞으로 */ G.add(mu);
        new T.TextureLoader(LM).load((globalThis.__glbMap || {})['mural-cheonsang-w.jpg'] || assetBase + 'theme3/tex/mural-cheonsang-w.jpg?v=3', (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; mu.material.map = tx; mu.material.needsUpdate = true; }); }
      for (const sx of [-1, 1]) { ub(1.3, 0.95, 0.55, K.dark, sx * 5.4, 0.475, -D / 2 + 0.33, G); ub(1.36, 0.05, 0.6, K.light, sx * 5.4, 0.97, -D / 2 + 0.33, G); for (const ox of [-0.32, 0.32]) ub(0.16, 0.2, 0.02, K.brass, sx * 5.4 + ox, 0.6, -D / 2 + 0.6, G, false); r.rects.push([sx * 5.4 - 0.7, sx * 5.4 + 0.7, -D / 2, -D / 2 + 0.62]); }
      for (const sx of [-1, 1]) { bench(sx * (W / 2 - 0.55), 0.6, 3.2, true, G, { rects: r.rects, cx: 0, cz: 0 }); planter(sx * (W / 2 - 0.6), D / 2 - 0.7, G); r.rects.push([sx * (W / 2 - 0.6) - 0.35, sx * (W / 2 - 0.6) + 0.35, D / 2 - 1.05, D / 2 - 0.35]); standLamp(sx * 6.25, -3.4, G); r.rects.push([sx * 6.25 - 0.3, sx * 6.25 + 0.3, -3.7, -3.1]); }
      { const t = textBoard('별빛전 안내', ['3층 · 별빛 가족실', '2층 · 봉안실', '1층 · 추모홀', '행각 · 한국 명화'], 1.2, 1.5); const bg = new T.Group(); bg.position.set(4.6, 0, D / 2 - 1.5); bg.rotation.y = -Math.PI / 2 + 0.5; G.add(bg); ub(1.3, 1.6, 0.06, K.dark, 0, 1.35, 0, bg); const p = new T.Mesh(new T.PlaneGeometry(1.18, 1.48), std({ map: t, roughness: 0.9 })); p.position.set(0, 1.35, 0.035); bg.add(p); ub(0.08, 0.6, 0.08, K.dark, 0, 0.3, 0, bg); ub(0.5, 0.05, 0.5, K.dark, 0, 0.025, 0, bg); r.rects.push([4.1, 5.1, D / 2 - 2.0, D / 2 - 1.0]); }
      for (const [x, z] of [[-2.6, 1.2], [2.6, 1.2], [0, -2.0]]) lantern(x, H - 1.05, z, G, H);
      r.rects.push([-3.35, 3.35, -D / 2, -1.55]); // 카운터 + 직원 자리
      ub(5.4, 0.3, 2.9, K.wood, 0, 0.15, -D / 2 + 1.45, G); // 직원 자리 마루 (카운터 뒤 한 단 높게)
      staff('desk', '#3f6b58', 0, -3.0, 0, '안내 직원', 0.3);
      hit(5.4, 2.4, 1.2, 0, 1.2, -2.2, 'desk', r); hit(1.0, 2.0, 1.0, 0, 1.0, -3.0, 'desk', r); hit(4.9, 2.8, 0.3, 0, 2.6, -D / 2 + 0.2, 'desk', r);
    }

    // ===== 추억 공방: 작업대 · 사방탁자 선반 · 유리 진열장 · 주문 카운터 · 직원 =====
    { const r = ROOMS.shop, { W, D, H } = r, { G, rug } = shell('shop', [-W / 2 + 0.12, -4.55, 4.55, W / 2 - 0.12], [-2.2, 2.2]);
      for (const sx of [-1, 1]) { for (const z of [-4.1, 0, 4.1]) win(2.9, 1.75, sx * (W / 2 - 0.03), 1.78, z, -sx * Math.PI / 2, G); win(2.6, 1.75, sx * 6.25, 1.78, D / 2 - 0.03, Math.PI, G); win(2.4, 1.75, sx * 2.75, 1.78, D / 2 - 0.03, Math.PI, G); }
      rug.scale.set(5.2, 3.4, 1); rug.position.set(0, 0.006, 0.4);
      shopG = G;
      // 가운데 작업대
      ub(3.6, 0.1, 1.6, K.light, 0, 0.9, 0.4, G); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ub(0.12, 0.85, 0.12, K.dark, sx * 1.65, 0.425, 0.4 + sz * 0.68, G); ub(3.3, 0.05, 1.3, K.wood, 0, 0.25, 0.4, G);
      for (const [x, z, w, d, c] of [[-1.2, 0.15, 0.3, 0.22, K.clay], [-0.85, 0.35, 0.2, 0.2, K.clay], [1.25, 0.6, 0.42, 0.3, K.cream], [0.9, 0.05, 0.26, 0.16, K.wood]]) ub(w, 0.1, d, c, x, 1.0, z, G);
      for (let i = 0; i < 4; i++) { const t = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.26, 6), K.dark[0]); t.rotation.z = Math.PI / 2; t.rotation.y = 0.3 * i; t.position.set(-0.4 + i * 0.12, 0.965, 0.8); G.add(t); }
      { const tt = new T.Mesh(new T.CylinderGeometry(0.24, 0.26, 0.05, 32), K.dark[0]); tt.position.set(0.2, 0.975, 0.35); tt.castShadow = true; G.add(tt); }
      r.rects.push([-1.85, 1.85, -0.45, 1.25]);
      // 뒷벽 사방탁자 3개: 예시 소품(옹기 · 책 · 나무 장난감)은 뺐음 (2026-12-10) → 손님이 만든 장난감 전시 칸 (진열장 다음 순서)
      const shelfSlots = [];
      const jarM = new T.MeshPhysicalMaterial({ color: 0x4a2a1a, roughness: 0.35, clearcoat: 0.45, clearcoatRoughness: 0.25 });
      const jarG = (() => { const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new T.Vector2(0.05 + 0.07 * Math.sin(Math.PI * Math.min(1, s * 1.1)), s * 0.24)); } pts.push(new T.Vector2(0.06, 0.25), new T.Vector2(0.055, 0.24)); return new T.LatheGeometry(pts, 20); })();
      const C5 = [0xc0392b, 0x2c5aa0, 0xe0b232, 0xf2ece0, 0x2f6a4a];
      const prop = (kind, x, y, z, i) => {
        if (kind === 0) { const j = new T.Mesh(jarG, jarM); j.position.set(x, y, z); j.castShadow = true; G.add(j); }
        else if (kind === 1) { for (let k = 0; k < 4; k++) ub(0.24, 0.035, 0.17, [std({ color: [0x2f3e66, 0x7a4a2a, 0xe8dcc0, 0x6a2a2a][(i + k) % 4], roughness: 0.9 }), 1], x, y + 0.02 + k * 0.037, z, G); }
        else if (kind === 2) { const a = new T.Mesh(new T.ConeGeometry(0.07, 0.11, 16), std({ color: C5[i % 5], roughness: 0.5 })); a.rotation.x = Math.PI; a.position.set(x, y + 0.06, z); G.add(a); const b = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.03, 16), std({ color: C5[(i + 2) % 5], roughness: 0.5 })); b.position.set(x, y + 0.125, z); G.add(b); }
        else if (kind === 3) { const body = new T.Mesh(new T.SphereGeometry(0.08, 14, 10), K.wood[0]); body.scale.set(1.3, 0.8, 0.9); body.position.set(x, y + 0.07, z); G.add(body); const hd = new T.Mesh(new T.SphereGeometry(0.045, 12, 8), K.wood[0]); hd.position.set(x + 0.08, y + 0.15, z); G.add(hd); const bk = new T.Mesh(new T.ConeGeometry(0.018, 0.05, 8), std({ color: 0xe0a030 })); bk.rotation.z = -Math.PI / 2; bk.position.set(x + 0.135, y + 0.15, z); G.add(bk); }
        else if (kind === 4) { for (let k = 0; k < 3; k++) ub(0.1, 0.1, 0.1, [std({ color: C5[(i + k) % 5], roughness: 0.6 }), 1], x + (k - 1) * 0.11, y + 0.05, z, G); ub(0.1, 0.1, 0.1, [std({ color: C5[(i + 3) % 5], roughness: 0.6 }), 1], x - 0.05, y + 0.15, z, G); }
        else { const j = new T.Mesh(jarG, jarM); j.scale.setScalar(0.8); j.position.set(x, y, z); j.castShadow = true; G.add(j); } // 피규어는 진열장 · 돌림판에만 (선반은 가볍게)
      };
      for (const ux of [-2.85, 0, 2.85]) {
        const z0 = -D / 2 + 0.28, w = 2.6, h = 2.7;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) ub(0.09, h, 0.09, K.wood, ux + sx * (w / 2 - 0.045), h / 2, z0 + sz * 0.19, G);
        ub(w, 0.06, 0.48, K.wood, ux, h - 0.03, z0, G); ub(w - 0.1, h - 0.1, 0.02, K.dark, ux, h / 2, z0 - 0.21, G);
        for (let s = 0; s < 4; s++) { const y = 0.12 + s * 0.66; ub(w - 0.1, 0.045, 0.44, K.light, ux, y, z0, G); for (let k = 0; k < 4; k++) shelfSlots.push({ x: ux - 0.9 + k * 0.6, y: y + 0.023, z: z0, max: s === 3 ? 0.36 : 0.4, k: 'shelf', ry: 0 }); }
      }
      { const pl = new T.Mesh(new T.PlaneGeometry(2.2, 0.66), std({ map: plaque('추억 공방', 380), roughness: 0.5 })); pl.position.set(0, 3.45, -D / 2 + 0.02); G.add(pl); }
      r.rects.push([-4.3, 4.3, -D / 2, -D / 2 + 0.6]);
      // 유리 진열장 (왼쪽 3개 · 오른쪽 앞 1개): 진열장마다 3칸 (가운데 받침 위 1 + 양옆 2), 방 가운데를 보게 놓음
      const glass = new T.MeshPhysicalMaterial({ color: 0xeef6f8, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide });
      for (const [vx, vz] of [[-5.6, -2.6], [-5.6, 0.4], [-5.6, 3.4], [4.6, 3.9]]) {
        ub(1.75, 0.8, 0.95, K.dark, vx, 0.4, vz, G); ub(1.8, 0.04, 1.0, K.light, vx, 0.82, vz, G);
        const gl = new T.Mesh(new T.BoxGeometry(1.7, 0.78, 0.9), glass); gl.position.set(vx, 1.237, vz); /* (2026-12-14 깜빡임 2차) 유리 밑면이 진열대 윗면과 같은 높이 → 7mm 띄움 */ gl.renderOrder = 3; G.add(gl);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) ub(0.035, 0.8, 0.035, K.brass, vx + sx * 0.85, 1.23, vz + sz * 0.45, G, false);
        ub(1.76, 0.035, 0.96, K.dark, vx, 1.63, vz, G);
        ub(0.34, 0.08, 0.34, K.cream, vx, 0.88, vz, G);
        { const ry = Math.atan2(0 - vx, 0.4 - vz); showSlots.push({ x: vx, y: 0.92, z: vz, max: 0.42, k: 'vitrine', ry }, { x: vx - 0.56, y: 0.84, z: vz, max: 0.34, k: 'vitrine', ry }, { x: vx + 0.56, y: 0.84, z: vz, max: 0.34, k: 'vitrine', ry }); }
        r.rects.push([vx - 0.9, vx + 0.9, vz - 0.5, vz + 0.5]);
        hit(1.8, 1.7, 1.0, vx, 0.85, vz, 'shop', r);
      }
      // 주문 카운터 + 주판 + 보자기 선물 + 직원
      ub(0.8, 1.0, 3.6, K.dark, 5.4, 0.5, -1.6, G); ub(1.0, 0.08, 3.8, K.light, 5.45, 1.04, -1.6, G);
      for (let i = 0; i < 3; i++) { const z = -2.8 + i * 1.2; ub(0.03, 0.62, 1.0, K.wood, 4.99, 0.52, z, G); for (const [oy, oz] of [[0.25, -0.42], [0.25, 0.42], [-0.25, -0.42], [-0.25, 0.42]]) ub(0.02, 0.1, 0.1, K.brass, 4.975, 0.52 + oy, z + oz, G, false); }
      { const ab = new T.Group(); ab.position.set(5.45, 1.09, -2.4); G.add(ab); ub(0.36, 0.02, 0.2, K.dark, 0, 0, 0, ab); for (let i = 0; i < 7; i++) { const z = -0.15 + i * 0.05; for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.SphereGeometry(0.016, 8, 6), K.wood[0]); b.scale.set(1, 0.7, 1); b.position.set(-0.14 + k * 0.06 + (k > 0 ? 0.03 : 0), 0.02, z + 0.025 - 0.1); ab.add(b); } } }
      for (const [z, c] of [[-1.2, 0xb23a5a], [-0.7, 0x2f6a8a]]) { ub(0.28, 0.22, 0.28, [std({ color: c, roughness: 0.85 }), 1], 5.45, 1.19, z, G); const knot = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), std({ color: c, roughness: 0.85 })); knot.scale.set(1.4, 0.6, 1); knot.position.set(5.45, 1.32, z); G.add(knot); }
      r.rects.push([4.95, W / 2, -3.5, 0.3]);
      ub(W / 2 - 4.95, 0.3, 3.8, K.wood, (W / 2 + 4.95) / 2, 0.15, -1.6, G);
      staff('shop', '#8a4b3a', 6.55, -1.6, -Math.PI / 2, '공방 직원', 0.3);
      hit(1.1, 1.4, 3.8, 5.45, 0.7, -1.6, 'shop', r); hit(1.2, 2.2, 1.2, 6.55, 1.1, -1.6, 'shop', r);
      hit(3.8, 2.0, 1.8, 0, 1.0, 0.4, 'shop', r); hit(8.6, 2.8, 0.7, 0, 1.4, -D / 2 + 0.3, 'shop', r);
      // 벽 그림 · 벤치 · 화분 · 청사초롱 · 작업대 위 등
      { const fr = ub(3.0, 2.1, 0.08, K.dark, -W / 2 + 0.06, 2.0, 0.4, G); fr.rotation.y = Math.PI / 2; fr.position.x = -W / 2 + 0.2; }
      { const pic = new T.Mesh(new T.PlaneGeometry(2.8, 1.9), std({ color: 0xffffff, roughness: 0.85 })); pic.rotation.y = Math.PI / 2; pic.position.set(-W / 2 + 0.25, 2.0, 0.4); G.add(pic);
        new T.TextureLoader(LM).load(texUrl('hanbok-walk.jpg'), (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; pic.material.map = tx; pic.material.needsUpdate = true; }); }
      bench(4.4, D / 2 - 1.0, 2.0, false, G, { rects: r.rects, cx: 0, cz: 0 }); bench(-4.4, D / 2 - 1.0, 2.0, false, G, { rects: r.rects, cx: 0, cz: 0 });
      for (const sx of [-1, 1]) { planter(sx * (W / 2 - 0.6), -D / 2 + 0.7, G); r.rects.push([sx * (W / 2 - 0.6) - 0.35, sx * (W / 2 - 0.6) + 0.35, -D / 2 + 0.35, -D / 2 + 1.05]); }
      for (const [x, z] of [[-3.2, 2.2], [3.2, 2.2], [-3.2, -2.6], [2.4, -2.6]]) lantern(x, H - 1.1, z, G, H);
      { const pd = new T.Mesh(new T.CylinderGeometry(0.34, 0.5, 0.36, 24, 1, true), std({ color: 0xeedcb8, emissive: 0xffcf90, emissiveIntensity: 0.45, side: T.DoubleSide, roughness: 0.8 })); pd.position.set(0, H - 1.25, 0.4); G.add(pd); const cd = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1.05), K.dark[0]); cd.position.set(0, H - 0.55, 0.4); G.add(cd); const pl = new T.PointLight(0xffd6a0, 14, 7, 2); pl.position.set(0, H - 1.45, 0.4); G.add(pl); }
      // 예시 피규어(한복 소녀 + 말티즈)는 뺐음 (2026-12-10) — 진열장 · 선반에는 손님이 만든 장난감만
      showSlots.push(...shelfSlots);
    }

    // ===== (2026-12-23 1만 칸 J안) 지하 별빛궁 · 별빛 신실: 칸 5,000개씩, 배치는 t3x-plan.js 표 그대로 =====
    // 그리기 수를 줄이려고 방마다 칸막이 · 받침/갓/뒷판 · 칸 뒷면(은은한 빛, 누르는 곳) · 놓쇠 이름패 = InstancedMesh 4개. 점광원 없이 하늘빛 + 빛나는 면
    const numT = {}; const numTex = (t) => numT[t] || (numT[t] = canvasTex(256, 48, (g, w, h) => { g.fillStyle = '#1c120b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#f3d68a'; g.font = '700 30px "Nanum Myeongjo", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 1); }));
    const xCab = (id, woodC, trimC) => {
      const r = ROOMS[id], G = r.G, L = xList(id), CW = CELL.w, CH = CELL.h, Y0 = CELL.y0, NR = CELL.rows, DEP = CELL.dep, top = Y0 + NR * CH;
      const box1 = new T.BoxGeometry(1, 1, 1), m4 = new T.Matrix4(), q0 = new T.Quaternion(), qB = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1);
      const parts = [], trims = [];
      for (const run of RUNS[id]) {
        const n = run.n, x0 = run.xs, x1 = run.xs + run.dir * n * CW, xc = (x0 + x1) / 2, w = n * CW, zb = run.z - run.nz * DEP, zm = (run.z + zb) / 2;
        for (let k = 0; k <= n; k++) parts.push([x0 + run.dir * k * CW, Y0 + NR * CH / 2, zm, k % n ? 0.035 : 0.07, NR * CH + 0.04, DEP]);
        for (let k = 0; k <= NR; k++) parts.push([xc, Y0 + k * CH, zm, w + 0.07, k % NR ? 0.03 : 0.06, DEP]);
        trims.push([xc, Y0 / 2, zm + run.nz * 0.03, w + 0.12, Y0, DEP + 0.06], [xc, top + 0.11, zm + run.nz * 0.04, w + 0.2, 0.18, DEP + 0.1], [xc, top / 2 + 0.05, zb - run.nz * 0.02, w + 0.07, top + 0.2, 0.04]);
        r.rects.push([Math.min(x0, x1) - 0.1, Math.max(x0, x1) + 0.1, Math.min(zb, run.z) - 0.06, Math.max(zb, run.z) + 0.06]);
        const lab = `${run.c0}~${run.c0 + n - 1}`, np = new T.Mesh(new T.PlaneGeometry(0.95, 0.17), std({ map: numTex(lab), roughness: 0.6 }));
        np.position.set(xc, top + 0.11, run.z + run.nz * 0.096); if (run.nz < 0) np.rotation.y = Math.PI; G.add(np);
      }
      const mk = (list, mat) => { const im = new T.InstancedMesh(box1, mat, list.length); list.forEach((p, i) => { m4.compose(v.set(p[0], p[1], p[2]), q0, sc.set(p[3], p[4], p[5])); im.setMatrixAt(i, m4); }); im.computeBoundingSphere(); im.receiveShadow = true; G.add(im); return im; };
      mk(parts, std({ color: woodC, roughness: 0.5 })); mk(trims, std({ color: trimC, roughness: 0.6 }));
      const pan = new T.InstancedMesh(new T.PlaneGeometry(CW - 0.05, CH - 0.04), std({ color: 0xf4e7c9, emissive: 0xffd49a, emissiveIntensity: 0.3, roughness: 0.85 }), L.length);
      const pl = new T.InstancedMesh(new T.BoxGeometry(0.26, 0.055, 0.012), K.brass[0], L.length);
      L.forEach((s, i) => { m4.compose(v.set(s.x, s.y, s.z - s.nz * (DEP - 0.006)), s.nz > 0 ? q0 : qB, sc.set(1, 1, 1)); pan.setMatrixAt(i, m4); m4.compose(v.set(s.x, s.y - CH / 2 + 0.075, s.z - s.nz * 0.03), q0, sc); pl.setMatrixAt(i, m4); });
      pan.computeBoundingSphere(); pl.computeBoundingSphere(); G.add(pan, pl);
      XP[id] = { mesh: pan, list: L };
      return top;
    };
    const dirL = (G, H) => { const d = new T.DirectionalLight(0xffe8cc, 0.85); d.position.set(9, H + 8, 14); d.target.position.set(0, 0, 0); G.add(d, d.target); };
    // 지하 별빛궁: 돌벽 · 검은 돌 바닥 · 별이 박힌 우물반자 · 호두나무 장 + 놓쇠 이름패 · 가운데 붉은 길
    { const r = ROOMS.vault, { W, D, H } = r;
      const starT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#0d1430'; g.fillRect(0, 0, w, w); let sd = 23; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 16; i++) { const a = rn(); g.fillStyle = `rgba(255,${230 + (a * 25) | 0},${190 + (a * 60) | 0},${0.35 + a * 0.6})`; g.beginPath(); g.arc(20 + rn() * 216, 20 + rn() * 216, 0.6 + a * 1.6, 0, 7); g.fill(); } g.strokeStyle = '#8a6a2a'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, w - 12); g.strokeStyle = '#e2c46e'; g.lineWidth = 3; g.strokeRect(17, 17, w - 34, w - 34); });
      const stoneW = std({ map: M.stone.map, color: 0x8f877c, roughness: 0.92 }), floorT = canvasTex(256, 256, (g, w) => { g.fillStyle = '#2b2a2e'; g.fillRect(0, 0, w, w); let sd = 7; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; g.fillRect(rn() * w, rn() * w, 2, 2); } g.fillStyle = '#18171a'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, w); g.fillRect(0, w / 2, w, 2); g.fillRect(w / 2, 0, 2, w); });
      const { G, rug } = shell('vault', [-W / 2 + 0.12, -W / 4, -2.4, 2.4, W / 4, W / 2 - 0.12], [-D / 3, 0, D / 3], { wall: [stoneW, 0.35], floor: [std({ map: floorT, roughness: 0.35, metalness: 0.1 }), 0.25], ceil: starT, ceilM: 1.1, ceilGlow: 0.55, noSpot: true, hemi: [0xe8ecff, 0x40364a, 1.3] });
      rug.visible = false; dirL(G, H);
      const top = xCab('vault', 0x4a2a1a, 0x2a1810);
      { const c = new T.Mesh(new T.PlaneGeometry(2 * VAULT.gap - 0.6, D - 1.2), std({ color: 0x6a1f1f, roughness: 0.95 })); /* 가운데 길 폭을 따라감 (2026-12-31) */ c.rotation.x = -Math.PI / 2; c.position.set(0, 0.008, 0); c.receiveShadow = true; G.add(c); } // 가운데 길 카펫
      for (let i = 0; i < VAULT.lines; i++) { const zc = VAULT.z0 + i * VAULT.dz, sp = signSprite(t3xLine('vault', i, 0), 1.7); sp.position.set(0, top + 0.75, zc); G.add(sp); }
      const lampM = std({ color: 0xffe2b0, emissive: 0xffc070, emissiveIntensity: 1.2, roughness: 0.8 });
      for (let i = 0; i < VAULT.lines; i++) { const z = VAULT.z0 + i * VAULT.dz + VAULT.dz / 2; const lp = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.42, 12), lampM); lp.position.set(0, H - 1.0, z); G.add(lp); ub(0.012, 0.75, 0.012, K.dark, 0, H - 0.42, z, G, false); }
      { const pl = new T.Mesh(new T.PlaneGeometry(3.8, 1.04), std({ map: plaque('지하 별빛궁', 440, 120, 56), roughness: 0.5 })); pl.position.set(0, 3.25, -D / 2 + 0.17); G.add(pl); }
    }
    // 별빛 신실: 한옥 방(회벽 · 마루 · 연꽃 우물반자) 안에 주칠 장 3줄 + 북쪽 · 남쪽 벽 장
    { const r = ROOMS.shrine, { W, D, H } = r, ct = coffT.clone(); ct.needsUpdate = true;
      const { G, rug } = shell('shrine', [-W / 2 + 0.12, -W / 2 + 4.4, W / 2 - 4.4, W / 2 - 0.12], [-D / 6, D / 6], { ceil: ct, noSpot: true, hemi: [0xfff2de, 0x6a4a30, 1.2] });
      rug.visible = false; dirL(G, H);
      const top = xCab('shrine', 0x7a2318, 0x2a1a12);
      SHRINE.lineZ.forEach((zc, i) => { for (const x of [-31.5, 0, 31.5]) { const sp = signSprite(t3xLine('shrine', i, 0), 1.7); sp.position.set(x, top + 0.8, zc); G.add(sp); } });
      for (const [k, z] of [['01', -D / 2 + 1.0], ['08', D / 2 - 1.0]]) for (const x of [-24, 24]) { const sp = signSprite(t3xGroup('shrine', k, 0), 1.7); sp.position.set(x, top + 0.8, z); G.add(sp); }
      { const pl = new T.Mesh(new T.PlaneGeometry(3.2, 0.88), std({ map: plaque('별빛 신실', 380, 104, 52), roughness: 0.5 })); pl.position.set(0, top + 0.82, -D / 2 + 0.22); G.add(pl); }
      for (const x of [-W / 2 + 0.8, W / 2 - 0.8]) for (const z of [-D / 2 + 1.3, D / 2 - 1.3]) { planter(x, z, G); r.rects.push([x - 0.35, x + 0.35, z - 0.35, z + 0.35]); }
    }
  }
  function roomBarEl() {
    if (roomBar) return roomBar;
    const st = document.createElement('style');
    st.textContent = '#t3RoomBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:none;gap:8px}#t3RoomBar.is-on{display:flex}#t3RoomBar button{padding:9px 16px;border-radius:999px;border:1px solid rgba(255,232,194,.65);background:rgba(18,25,48,.88);color:#fff6e6;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(10,12,30,.35)}#t3RoomBar button.lh-main{background:#f3d9a4;color:#2a2d48;border-color:#f3d9a4}@media (max-width:700px){#t3RoomBar{top:auto;bottom:150px}}';
    document.head.append(st);
    roomBar = document.createElement('div'); roomBar.id = 't3RoomBar';
    roomBar.innerHTML = '<button type="button" class="lh-main" data-act="main"></button><button type="button" data-act="exit">🚪 밖으로 나가기</button>';
    roomBar.addEventListener('click', (e) => { e.stopPropagation(); const a = e.target.closest('button')?.dataset.act; if (a === 'exit') exitRoom(); else if (a === 'main' && inside) { roomStaff[inside]?.nod?.(); onFacility(inside); } });
    document.body.append(roomBar); return roomBar;
  }
  function enterRoom(id) {
    if (!built || !ROOMS[id]) return false;
    if (!roomsBuilt) buildRooms();
    if (ROOMS[id].x) { let bd = 1e9; xFrom = null; for (const f of FACILITIES) if (f.id === id) { const d = Math.hypot(player.x - f.x, player.z - f.z); if (d < bd) { bd = d; xFrom = f; } } } // 들어온 문 (신실은 문이 2곳)
    if (!inside) hideOut();
    const r = ROOMS[id]; inside = id; roomShow(id);
    player.x = r.cx; player.z = r.cz + (r.spawn ?? r.D / 2 - 3.1); player.y = RY(r); /* (2026-12-15) 문 바로 앞이면 카메라가 뒤로 못 빠져 아바타 머리가 화면을 가림 → 조금 더 안쪽에 섬 */ camInit = false; setLook(r.yaw || 0, 0);
    visitor?.restoreState?.({ heading: (r.yaw || 0) + Math.PI, phase: 0 }, player); // 신실은 긴 통로를 바라보며 시작
    const bar = roomBarEl(); bar.querySelector('[data-act="main"]').textContent = r.main; bar.classList.add('is-on');
    selMarker && (selMarker.visible = false);
    renderer.shadowMap.needsUpdate = true;
    notify(r.hello);
    return true;
  }
  function exitRoom(silent) {
    if (!inside) return;
    const f = (ROOMS[inside]?.x && xFrom?.id === inside ? xFrom : null) || FACILITIES.find((q) => q.id === inside); inside = null;
    if (roomRoot) roomRoot.visible = false; showOut(); roomBar?.classList.remove('is-on');
    if (!silent && f) { player.x = f.x; player.z = f.z + f.d / 2 + (f.out ?? 2.6); player.y = 0; player.y = surfaceAt(player.x, player.z, 0); camInit = false; setLook(Math.PI, 0); visitor?.restoreState?.({ heading: 0, phase: 0 }, player); }
    renderer.shadowMap.needsUpdate = true;
  }
  // 바깥(마당) 물건 숨기기 · 되돌리기, 방 하나만 보이기 (실내 · 안내데스크 칸 방 보기가 같이 씀)
  let outHidden = false;
  function hideOut() { if (outHidden) return; roomHidden.length = 0; for (const o of scene.children) if (o !== roomRoot && o !== visitor?.g && o !== ovLbl && o.visible) { o.visible = false; roomHidden.push(o); } outHidden = true; }
  function showOut() { for (const o of roomHidden) o.visible = true; roomHidden.length = 0; outHidden = false; }
  function roomShow(id) {
    if (!roomsBuilt) buildRooms();
    roomRoot.visible = true; for (const k in ROOMS) { ROOMS[k].G.visible = k === id; if (roomStaff[k]) roomStaff[k].g.visible = k === id; }
    if (xMarker && xMarker.userData.area !== id) xMarker.visible = false;
  }
  // 고른 칸 표시 (칸 방): 금빛 테두리 + 뒷면 노랑
  function xMark(area, s) {
    if (!roomRoot) return;
    if (!xMarker) {
      xMarker = new T.Group(); const fm = new T.MeshBasicMaterial({ color: 0xffb21e, toneMapped: false }), w = CELL.w - 0.03, h = CELL.h - 0.03;
      for (const sy of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(w + 0.05, 0.035, 0.03), fm); b.position.y = sy * h / 2; xMarker.add(b); }
      for (const sx of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.035, h + 0.05, 0.03), fm); b.position.x = sx * w / 2; xMarker.add(b); }
      const fill = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })); fill.position.z = -CELL.dep + 0.012; xMarker.add(fill); roomRoot.add(xMarker);
    }
    const r = ROOMS[area]; xMarker.position.set(r.cx + s.x, RY(r) + s.y, r.cz + s.z); xMarker.rotation.y = s.nz > 0 ? 0 : Math.PI; xMarker.userData.area = area; xMarker.visible = true;
  }
  const xFind = (id) => { const p = T3X_RE.test(id || '') ? (id[3] === 'B' ? 'vault' : 'shrine') : null; if (!p) return null; const s = xList(p).find((q) => q.id === id); return s ? { area: p, s } : null; };
  function enterHall() { if (inside) exitRoom(true); goSpot('ossuary'); notify('🕯️ 별빛전 1층 추모홀에 들어왔어요. 계단으로 2층 봉안실 · 3층 별빛 가족실에 갈 수 있어요.'); }
  function facilityTap(id) { if (id === 'hall') return enterHall(); if (ROOMS[id]) return enterRoom(id); onFacility(id); }

  // ---------- 고르기 ----------
  function pick(clientX, clientY) {
    if (!active || !camera) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children.filter((c) => c.visible), false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    if (inside) { const xp = XP[inside], h = raycaster.intersectObjects(roomHits.filter((o) => o.userData.rm === ROOMS[inside]).concat(xp ? [xp.mesh] : []), false)[0]; if (!h || h.distance > 25) return false;
      if (xp && h.object === xp.mesh) { const s = xp.list[h.instanceId]; if (!s) return false; xMark(inside, s); if (onSeat(s.id)) return true; notify(`🏮 ${t3xLabel(s.id, 0)} (${s.id}) · 빈 자리`); return true; } // (2026-12-23 1만 칸) 칸 → 등록 · 결제
      const a = h.object.userData.action; if (a === 'exit') exitRoom(); else { roomStaff[a]?.nod?.(); onFacility(a); } return true; }
    if (skyBoardHits.length && raycaster.intersectObjects(skyBoardHits, false)[0]) { window.__pswBillboard?.open?.(); return true; }
    { // (2026-12-21) 별빛 추모관: 칸 → 등록 · 결제, 제단 → 촛불, 바깥 금빛 대문 → 들어가기
      const fh = MH?.pick(raycaster);
      if (fh && (MH.inHall || fh.d < 30)) {
        if (fh.portal) { hallJump(MH.enter(fh.portal)); return true; }
        if (fh.altar) return true;
        selMarker && (selMarker.visible = false); MH.mark(fh.seat);
        if (onSeat(fh.seat.id)) return true;
        notify(`🏮 ${MH.label(fh.seat.id)} (${fh.seat.id}) · 빈 자리`); return true;
      }
    }
    if (CX?.pickables.length && !MH?.inHall) { const ch = raycaster.intersectObjects(CX.pickables.map((p) => p.mesh), true)[0]; if (ch && ch.distance < 14 && !pxWall(ch.point)) { const p = CX.pickables.find((q) => { for (let n = ch.object; n; n = n.parent) if (n === q.mesh) return true; return false; }); if (p) { p.onPick(ch); return true; } } }
    if (PX && !MH?.inHall) { const ph = raycaster.intersectObjects(PX.pickables.map((p) => p.mesh), true)[0]; if (ph && ph.distance < 14 && !pxWall(ph.point)) { const p = PX.pickables.find((q) => { for (let n = ph.object; n; n = n.parent) if (n === q.mesh) return true; return false; }); if (p) { p.onPick(ph); return true; } } } // (2026-12-22) 체험 3곳: 14m 안, 사이에 벽이 없을 때만
    const hit = raycaster.intersectObjects(nicheMeshes, false)[0];
    const fx = (boardFaces.length || facilityHits.length) ? raycaster.intersectObjects([...boardFaces, ...facilityHits], false)[0] : null; // 게시판 · 안내데스크 · 추억 공방
    if (fx && fx.distance < (fx.object.isSprite ? 160 : 45) && (!hit || fx.distance < hit.distance)) { if (fx.object.userData.boardId) onBoard(fx.object.userData.boardId); else facilityTap(fx.object.userData.facility); return true; }
    const ah = artHits.length ? raycaster.intersectObjects(artHits, false)[0] : null;
    if (ah && ah.distance < 22 && (!hit || ah.distance < hit.distance)) { const a = ah.object.userData.art; selMarker && (selMarker.visible = false); notify(`🖼️ ${a.title} · ${a.by}: ${a.desc} (${a.side}행각 ${a.bay}칸)`); return true; }
    if (!hit || hit.distance > 18) return false;
    const n = NICHES.find((v) => v.mesh === hit.object && v.inst === hit.instanceId);
    if (!n) return false;
    selected = NICHES.indexOf(n);
    { const o = n.back ? -n.back + 0.02 : 0.05; selMarker.position.set(n.x + n.nx * o, n.y, n.z + (n.nz || 0) * o); } selMarker.rotation.y = Math.atan2(n.nx, n.nz || 0) - Math.PI / 2; selMarker.scale.set(1, (n.h || P.niche.h) / P.niche.h, (n.w || P.niche.w) / P.niche.w); selMarker.visible = true;
    // 칸을 누르면 바로 자리 등록 · 결제 패널 (안내데스크와 같은 결제 길)
    if (onSeat(n.id)) return true;
    notify(`🏮 ${n.label || `${n.side} 행각 ${n.bay}칸 · ${n.row}단 ${n.col}번 자리`} (${n.id}) · 빈 자리`);
    return true;
  }

  function setActive(on) {
    if (disposed) return;
    if (on && !built) build();
    if (inside) exitRoom(true);
    if (on && !active) {
      saved = getLook(); Object.assign(player, { x: P.spawn.x, y: 0, z: P.spawn.z }); camInit = false; setLook(P.spawn.yaw, 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname);
      prevShadow = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; // 실사 느낌: 영화식 톤매핑
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (ridgeCreditEl) ridgeCreditEl.hidden = true;
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevShadow) { renderer.shadowMap.enabled = prevShadow.enabled; renderer.shadowMap.type = prevShadow.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevShadow.tm; renderer.toneMappingExposure = prevShadow.exp; }
      selMarker && (selMarker.visible = false);
    }
    active = !!on;
    document.body.classList.toggle('lh-theme3-on', active);
  }
  function drive(f, s, speed, yaw, pitch) { input.f = f; input.s = s; input.speed = speed; input.yaw = yaw; input.pitch = pitch; }

  let shadowTick = 0;
  // ---------- 따뜻한 감성 화면 쉐이더 (2026-12-09 태현님 요청) ----------
  //   장면을 HDR(반정밀도) 화면 밖 버퍼에 그린 뒤 한 번에 색 보정: 노을빛 화이트밸런스 · 어두운 곳은 호박색/밝은 곳은 금빛(스플릿 톤)
  //   · 등불·햇빛 둘레 은은한 번짐(가벼운 블룸) · 살짝 높인 채도 · 따뜻한 비네트 · 필름 입자. 끝에 ACES 톤매핑 + sRGB.
  //   ?warm=0 이면 끔. 오류가 나면 예전처럼 바로 그림.
  const WARM = { on: !/[?&]warm=0/.test(globalThis.location?.search || ''), str: 1 };
  let post = null, postFail = false; const postSize = new T.Vector2();
  function warmPost() {
    if (post) return post;
    const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: Math.min(CDX.low || renderer.getPixelRatio() > 1.5 ? 2 : 4, renderer.capabilities.maxSamples || 0), depthBuffer: true });
    const mat = new T.ShaderMaterial({
      uniforms: { tDiffuse: { value: rt.texture }, uRes: { value: new T.Vector2(4, 4) }, uTime: { value: 0 }, uStr: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime; uniform float uStr; varying vec2 vUv;
        float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 c = texture2D(tDiffuse, vUv).rgb;
          // 은은한 번짐: 밝은 곳(등불·햇빛 반사)만 둘레 두 겹으로 모아 금빛으로 더함
          vec2 px = 1.0 / uRes; vec3 g = vec3(0.0);
          for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236; vec2 d = vec2(cos(a), sin(a));
            vec3 s1 = texture2D(tDiffuse, vUv + d * px * 7.0).rgb, s2 = texture2D(tDiffuse, vUv + d * px * 18.0).rgb;
            g += max(s1 - 0.85, 0.0) * 0.6 + max(s2 - 0.85, 0.0) * 0.4; }
          c += g / 12.0 * vec3(1.0, 0.78, 0.52) * 0.55 * uStr;
          // 따뜻한 화이트밸런스 (노을빛)
          c *= mix(vec3(1.0), vec3(1.1, 1.0, 0.83), uStr);
          // 하늘·먼 곳처럼 밝고 푸른 곳은 노을빛 쪽으로 (파란 기를 덜어 냄)
          float blu = clamp((c.b - max(c.r, c.g)) * 2.0, 0.0, 1.0); c = mix(c, c * vec3(1.06, 1.0, 0.86), blu * 0.6 * uStr);
          // 스플릿 톤: 그늘은 호박색, 밝은 곳은 금빛
          float l = lum(c);
          float sh = 1.0 - smoothstep(0.0, 0.3, l), hi = smoothstep(0.45, 1.6, l);
          c += uStr * sh * vec3(0.028, 0.014, 0.002);
          c = mix(c, c * vec3(1.04, 1.0, 0.9), hi * 0.45 * uStr);
          // 채도 살짝
          c = max(mix(vec3(lum(c)), c, 1.0 + 0.08 * uStr), 0.0);
          // 따뜻한 비네트 (가장자리를 갈색으로 살짝 눌러 시선을 가운데로)
          vec2 q = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 0.9;
          float v = smoothstep(1.05, 0.35, length(q));
          c *= mix(vec3(1.0), mix(vec3(0.74, 0.66, 0.6), vec3(1.0), v), uStr);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb += (hash(vUv * uRes + fract(uTime) * 61.0) - 0.5) * 0.014 * uStr; // 필름 입자
        }`,
      depthTest: false, depthWrite: false,
    });
    mat.toneMapped = true;
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
    const qs = new T.Scene(); qs.add(quad);
    post = { rt, mat, qs, qc: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) }; return post;
  }
  function drawFrame(t = performance.now() * 0.001) {
    if (!WARM.on || postFail) { renderer.render(scene, camera); return; }
    try {
      const p = warmPost(); renderer.getDrawingBufferSize(postSize);
      if (p.rt.width !== postSize.x || p.rt.height !== postSize.y) { p.rt.setSize(postSize.x, postSize.y); p.mat.uniforms.uRes.value.copy(postSize); }
      p.mat.uniforms.uTime.value = t; p.mat.uniforms.uStr.value = WARM.str;
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(p.rt); renderer.clear(); renderer.render(scene, camera);
      renderer.setRenderTarget(prev); renderer.render(p.qs, p.qc);
    } catch (e) { console.warn('[theme3] warm post', e); postFail = true; renderer.setRenderTarget(null); renderer.render(scene, camera); }
  }
  // ---------- 로딩 준비 상태 ----------
  function loadProgress() {
    const ks = Object.keys(modelState), mDone = ks.filter((k) => modelState[k] !== 'loading').length;
    const iDone = Math.min(lmDone, lmPend), started = modelsStarted || !useModels;
    const f = Math.min(1, 0.06 + 0.6 * (started && ks.length ? mDone / ks.length : 0) + 0.24 * (lmPend ? iDone / lmPend : 0) + (baked && !bakePending ? 0.1 : 0));
    return { f, ready: built && started && mDone === ks.length && iDone >= lmPend && baked && !bakePending, models: [mDone, ks.length], items: [iDone, lmPend] };
  }
  // 모든 건물(모델)·그림·충돌 준비 → 쉐이더 미리 컴파일 → 실제 화면 2장 그린 뒤 끝남. onProgress(0~1, 상태)
  async function whenReady(onProgress = () => {}, maxMs = 45000) {
    if (!built) build();
    const t0 = performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    holdRender = true;
    try {
      let stable = 0;
      for (;;) {
        const p = loadProgress(); onProgress(Math.min(0.9, p.f), p);
        if (p.ready) { if (++stable >= 2) break; } else stable = 0;
        if (performance.now() - t0 > maxMs) { console.warn('[theme3] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme3] compile', e); }
      if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
      holdRender = false;
      for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); // 그림자·후처리 버퍼까지 실제로 한 번 그림
      onProgress(1, { stage: 'done' });
    } finally { holdRender = false; }
  }
  function warm(on = true, str = 1) { WARM.on = !!on; WARM.str = Math.max(0, Math.min(1.5, str)); }

  function render(dt, now) {
    if (!built || holdRender || disposed) return; // 로딩창 뒤에서는 그리지 않음 (불러오기·쉐이더 준비에 힘을 몰아줌)
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    skyBoardsTick(dt, now); if (ridgeCreditEl) ridgeCreditEl.hidden = !active || !!inside;
    { // 이동
      let f = ov ? 0 : input.f, s = ov ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { tryMove(player.x + dx, player.z) || tryMove(player.x, player.z + dz); }
        if (!inside && !MH?.inHall && !ov) for (const fc of FACILITIES) if (fc.walk && Math.abs(player.x - fc.x) < 1.1 && player.z > fc.z + fc.d / 2 - 0.1 && player.z < fc.z + fc.d / 2 + 0.55 && dz < 0) { enterRoom(fc.id); break; } // (2026-12-23) 지하 입구 · 신실 문으로 걸어 들어감
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { const tp = MH?.update(player.x, player.z, dt, t); if (tp) hallJump(tp); } // 추모관 문 통과 → 안/밖 순간이동
    pxTick(t, dt); // (2026-12-22) 체험 3곳
    if (inside) { const r = ROOMS[inside]; if (player.z - r.cz > r.D / 2 - 0.3 && Math.abs(player.x - r.cx) < 0.9) exitRoom(); else for (const k in roomStaff) if (k === inside) roomStaff[k].update(dt, 0, 0, t); }
    { // 카메라 (테마2와 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      // (2026-12-12 대표 제안 4-6) 실내(별빛전 · 한옥 방)는 카메라를 따로: 조금 낮고 가깝게, 머리 높이도 벽 검사, 천장 아래로 제한
      const PH = P.hall, inHall = !!hallCeil && Math.abs(player.x) < PH.xs[5] * PH.k && Math.abs(PH.zC - player.z) < PH.ys[3] * PH.k && player.y > hallCut.F[0] - 0.5;
      const indoor = inHall || !!inside;
      const h0 = indoor ? 1.5 + T.MathUtils.clamp(-pitch * 0.6, -0.15, 0.25) : 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = indoor ? 2.9 : 3.725, side = indoor ? 0.45 : 0.65;
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + 0.6, true) || (indoor && blocked(x, z, player.y + 1.45, true))) break; ok = d; } ok = Math.max(0.6, ok - (indoor ? 0.3 : 0.15)); side *= ok / full; back = ok; }
      if (playerTag) playerTag.visible = back > (indoor ? 1.2 : 1.5);
      if (visitor?.g) visitor.g.visible = !(indoor && back < 1.1); // (2026-12-15) 실내에서 카메라가 벽에 밀려 아주 가까워지면 아바타 머리가 화면을 가리던 것: 잠깐 숨김
      const lift = indoor ? Math.max(0, (1.6 - back) * 0.22) : Math.max(0, (2.2 - back) * 0.35);
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side, player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side);
      if (inHall) { const lv = player.y > hallCut.F[2] - 0.6 ? 2 : player.y > hallCut.F[1] - 0.6 ? 1 : 0; want.y = Math.min(want.y, hallCeil[lv] - 0.45); }
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + (indoor ? 0.8 : 0.59) + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    // 단오 그네에 앉았을 때만 카메라를 잠시 빌림
    if (CX && !ov && !inside && !MH?.inHall && CX.camera(camera)) { if (visitor?.g) visitor.g.visible = false; if (playerTag) playerTag.visible = false; }
    if (ov) { // 안내데스크 지도 보기: 화면 카메라만 목표 위치로 부드럽게 이동
      ovT = Math.min(1, ovT + dt * 1.25); const k = 1 - Math.pow(1 - ovT, 3);
      const pk = ov.mode === 'floor' && camera.aspect < 1.2 ? Math.min(2.0, 1.2 / camera.aspect) : 1; ovDir.copy(ov.p).sub(ov.l).multiplyScalar(pk).add(ov.l);
      camera.position.lerpVectors(ovFrom.p, ovDir, k); ovLook.lerpVectors(ovFrom.l, ov.l, k); camera.up.set(0, 1, 0); camera.lookAt(ovLook);
      const fov = pk > 1 ? ov.fov : 2 * Math.atan(Math.tan(ov.fov * Math.PI / 360) * Math.max(1, 0.75 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
      ovCut(ov.cut); if (ovLbl) for (const c of ovLbl.children) c.visible = ov.mode === 'floor' && c.userData.floor === ov.floor; if (ovLbl) ovLbl.visible = ov.mode === 'floor';
      const ins = ovInset ? ovInset() : null;
      if (ins && (ins.r || ins.b)) camera.setViewOffset(w, h, (ins.r || 0) / 2, (ins.b || 0) / 2, w, h); else { if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    }
    treeTick(camera); // (2026-12-15 성능) 화면에 드는 소나무만 · 가까운 것만 스캔 모델
    setWhere(whereName()); hallLightTick && hallLightTick(); showTick();
    const fl = 0.78 + Math.sin(t * 2.3) * 0.06; for (const g of glowMats) g.opacity = fl; cdTick();
    { // 해 그림자는 내 캐릭터 둘레 80m만 (넓어진 마을 어디서나 그림자가 보이게)
      const sx = Math.round(player.x / 4) * 4, sz = Math.round(player.z / 4) * 4;
      if (sun.target.position.x !== sx || sun.target.position.z !== sz) { sun.target.position.set(sx, 0, sz); sun.position.set(sx - 40, 60, sz + 34); sun.target.updateMatrixWorld(); }
    }
    if (waterNormal) { waterNormal.offset.x = t * 0.012; waterNormal.offset.y = t * 0.007; } for (const w of pondWaters) { w.material.uniforms.time.value = t * 0.32; if (sun) w.material.uniforms.sunDirection.value.copy(sun.position).sub(sun.target.position).normalize(); }
    if ((shadowTick++ % 3) === 0) renderer.shadowMap.needsUpdate = true;   // 캐릭터 그림자만 움직이므로 3프레임에 한 번
    drawFrame(t);
  }

  // 텔레포트: PALACE_SPOTS 의 한 곳으로 순간이동 (테마3이 켜져 있을 때 부름)
  function goSpot(id) {
    const s = PALACE_SPOTS.find((q) => q.id === id); if (!s) return false;
    if (!built) build();
    if (MH?.inHall) MH.leave();
    if (inside) exitRoom(true);
    const m = cmap(s.x, s.z), t = cmap(s.look[0], s.look[1]);
    player.x = m.x; player.z = m.z; player.y = s.floor ? P.terrace2.y + P.hall.floors[s.floor - 1] : 0; player.y = surfaceAt(m.x, m.z); camInit = false;
    setLook(Math.atan2(-(t.x - m.x), -(t.z - m.z)), 0);
    if (s.room) enterRoom(s.room);
    return true;
  }

  // ---------- 안내데스크: 별빛전 봉안당 지도 보기 · 자리 고르기 (2026-12-10) ----------
  // 테마1 · 테마4 안내데스크처럼 카메라가 별빛전 층을 위에서(윗층 · 천장은 잘라서) 보여 주고, 고른 칸 앞으로 날아감.
  // 걷는 카메라(camPos) · 캐릭터는 그대로 두고 화면 카메라만 덮어씀. 안내데스크 방(실내) 안에서 열면 잠깐 바깥을 보이게 했다가 닫으면 되돌림
  const OV_LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
  const ovLang = () => { try { const i = OV_LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
  const OV_WALL = {
    N1: ['북쪽 벽 · 왼쪽', 'North wall · left', '北の壁・左', '北墙 · 左', '北牆 · 左', 'Muro norte · izq.', 'Mur nord · gauche', 'Nordwand · links', 'Tường bắc · trái'],
    N2: ['북쪽 벽 · 오른쪽', 'North wall · right', '北の壁・右', '北墙 · 右', '北牆 · 右', 'Muro norte · der.', 'Mur nord · droite', 'Nordwand · rechts', 'Tường bắc · phải'],
    W1: ['서쪽 벽', 'West wall', '西の壁', '西墙', '西牆', 'Muro oeste', 'Mur ouest', 'Westwand', 'Tường tây'],
    E1: ['동쪽 벽', 'East wall', '東の壁', '东墙', '東牆', 'Muro este', 'Mur est', 'Ostwand', 'Tường đông'],
    IN1: ['가운데 봉안장 · 북면', 'Center cabinet · north', '中央の棚・北面', '中央灵位柜 · 北面', '中央靈位櫃 · 北面', 'Armario central · norte', 'Armoire centrale · nord', 'Mittelschrank · Nord', 'Tủ giữa · mặt bắc'],
    IS1: ['가운데 봉안장 · 남면', 'Center cabinet · south', '中央の棚・南面', '中央灵位柜 · 南面', '中央靈位櫃 · 南面', 'Armario central · sur', 'Armoire centrale · sud', 'Mittelschrank · Süd', 'Tủ giữa · mặt nam'],
  };
  const ovGroupOf = (n) => { const m = /^T3-H(\d)([A-Z]+)(\d)-/.exec(n.id); return m ? { floor: +m[1], tag: m[2], bay: +m[3], key: m[2] + m[3] } : null; };
  function ovLabel(key, textFn, x, y, z, s, floor) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 128; const g = c.getContext('2d');
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 999; sp.position.set(x, y, z); sp.scale.set(s, s * 128 / 640, 1); sp.userData = { key, floor, on: false };
    const draw = () => {
      const t = textFn(), on = sp.userData.on; g.clearRect(0, 0, 640, 128);
      let fs = 46; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(t).width > 560 && fs > 24) { fs -= 2; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; }
      const w = Math.min(630, g.measureText(t).width + 64), x0 = (640 - w) / 2;
      g.fillStyle = on ? 'rgba(248,210,124,.97)' : 'rgba(40,24,14,.88)'; g.strokeStyle = on ? '#fff6dc' : 'rgba(232,197,106,.9)'; g.lineWidth = 5;
      g.beginPath(); g.roundRect(x0, 16, w, 96, 48); g.fill(); g.stroke();
      g.fillStyle = on ? '#3a2314' : '#fff0d4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 320, 66); tx.needsUpdate = true;
    };
    sp.userData.draw = draw; draw(); return sp;
  }
  function ovLabels() {
    if (ovLbl) return ovLbl;
    ovLbl = new T.Group(); ovLbl.visible = false; scene.add(ovLbl);
    const groups = {};
    for (const n of NICHES) { const gr = ovGroupOf(n); if (!gr) continue; const k = gr.floor + ':' + gr.key; const o = groups[k] || (groups[k] = { ...gr, x: 0, z: 0, nx: n.nx, nz: n.nz || 0, c: 0 }); o.x += n.x; o.z += n.z; o.c++; }
    for (const k in groups) {
      const o = groups[k], off = o.tag === 'IN' ? 0.35 : o.tag === 'IS' ? 1.1 : 1.6, x = o.x / o.c + o.nx * off - (o.tag === 'IN' ? 1.4 : 0), z = o.z / o.c + o.nz * off, y = hallCut ? hallCut.C[o.floor - 1] - 0.5 : 4;
      ovLbl.add(ovLabel('g:' + o.key, () => (OV_WALL[o.key] || OV_WALL.W1)[ovLang()], x, y, z, 5.2, o.floor));
    }
    // (2026-12-15) 언어를 바꾸면 선택한 벽만 바뀌던 것: 바로 다시 그리면 아직 이전 언어가 읽힌 → 다른 글자 간판처럼 잠깐 뒤(LANG_REDRAW) 모두 다시 그림
    LANG_REDRAW.push(() => { if (ovLbl) for (const c of ovLbl.children) c.userData.draw(); });
    return ovLbl;
  }
  const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 100)];
  // (2026-12-25 대표 "전 테마 안내데스크 렉") 지붕 자르기를 renderer.clippingPlanes 대신 카메라 가까운 면을 기울여서(desk-cut.js): 예전엔 처음 열 때 모든 재질 셰이더를 새로 만들어 몇 초 멈췄음
  function ovCut(y) {
    if (y != null) { if (!ovCutSave) ovCutSave = { clip: renderer.clippingPlanes }; OV_CLIP[0].constant = y; deskCut(scene, camera, OV_CLIP[0]); }
    else if (ovCutSave) { deskCut(scene, camera, null); ovCutSave = null; }
  }
  // (2026-12-15) 고른 칸이 크림색 칸 안쪽 뒷면에만 칠해져 잘 안 보이던 것: 진하게 + 칸 앞면에 금빛 테두리
  let selFrame = null;
  function ovFrame() {
    if (selFrame || !selMarker) return selFrame;
    const Hh = P.niche.h - 0.02, Ww = P.niche.w - 0.02, fm = new T.MeshBasicMaterial({ color: 0xffb21e, toneMapped: false });
    selFrame = new T.Group();
    for (const sy of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.04, 0.06, Ww + 0.06), fm); b.position.y = sy * Hh / 2; selFrame.add(b); }
    for (const sz of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.04, Hh + 0.06, 0.06), fm); b.position.z = sz * Ww / 2; selFrame.add(b); }
    selMarker.add(selFrame); selMarker.material.color.setHex(0xffd45c); selMarker.material.opacity = 0.8; selMarker.material.toneMapped = false;
    return selFrame;
  }
  function ovMark(n) { if (!selMarker || !n) return; ovFrame(); const o = n.back ? -n.back + 0.02 : 0.05; if (selFrame) selFrame.position.x = (n.back || 0) + 0.01; selMarker.position.set(n.x + n.nx * o, n.y, n.z + (n.nz || 0) * o); selMarker.rotation.y = Math.atan2(n.nx, n.nz || 0) - Math.PI / 2; selMarker.scale.set(1, (n.h || P.niche.h) / P.niche.h, (n.w || P.niche.w) / P.niche.w); selMarker.visible = true; }
  // 안내데스크 방 안에서 열었으면: 방을 잠깐 숨기고 바깥(궁궐 · 별빛전)을 보이게 / 닫으면 되돌림
  //  (2026-12-23 1만 칸) area = 'vault' · 'shrine' 이면 그 칸 방만 보이게 (바깥에서 열었어도)
  function ovRoomView(open, area) {
    const want = open ? (area || 'out') : null; if (want === ovRoom) return; ovRoom = want;
    const tgt = want || inside || 'out';
    if (tgt === 'out') { if (roomRoot) roomRoot.visible = false; showOut(); } else { hideOut(); roomShow(tgt); }
  }
  // 칸 방 보기: 방 전체(입구 위에서) · 면 한 구간(통로에 서서 장을 따라) · 칸 하나(정면)
  function xViewFor(v) {
    let area = v.area, s = null;
    if (v.mode === 'seat') { const f = xFind(v.id); if (!f) return null; area = f.area; s = f.s; }
    const r = ROOMS[area]; if (!r?.x) return null; if (!roomsBuilt) buildRooms();
    const y0 = RY(r), ox = r.cx, oz = r.cz, aisle = area === 'vault' ? (VAULT.dz - 0.8) / 2 - 0.2 : (SHRINE.lineZ[1] - SHRINE.lineZ[0] - 0.8) / 2 - 0.05; // 통로 폭을 따라감 (2026-12-31 넓힘: 1.9 → 2.65, 1.35 → 2.05)
    if (s) { xMark(area, s); return { p: [ox + s.x, y0 + Math.min(Math.max(s.y + 0.35, 1.2), 2.5), oz + s.z + s.nz * (aisle + 0.5)], l: [ox + s.x, y0 + s.y, oz + s.z], fov: 56, x: area }; }
    if (xMarker) xMarker.visible = false;
    if (v.mode === 'xgroup') {
      const L = xList(area).filter((q) => q.key === v.key && q.row === 1 && (!v.seg || q.seg === v.seg)); if (!L.length) return null;
      const a = L.reduce((m, q) => (q.col < m.col ? q : m)), b = L.reduce((m, q) => (q.col > m.col ? q : m)), dx = Math.sign(b.x - a.x) || 1, len = Math.abs(b.x - a.x);
      return { p: [ox + a.x - dx * 0.6, y0 + 2.3, oz + a.z + a.nz * aisle * 1.6], l: [ox + a.x + dx * Math.min(len * 0.32, 5.5), y0 + 1.45, oz + a.z], fov: 64, x: area };
    }
    return area === 'vault' ? { p: [ox, y0 + 3.0, oz + r.D / 2 - 1.2], l: [ox, y0 + 0.8, oz - r.D / 4], fov: 62, x: area } : { p: [ox - r.W / 2 + 1.4, y0 + r.H - 0.6, oz + r.D / 2 - 1.6], l: [ox + r.W / 6, y0 + 1.0, oz - 1], fov: 62, x: area };
  }
  // v: null(닫기) | {mode:'floor', floor, wall} | {mode:'seat', id}. opt: {onPick(key), inset() => {r, b}}
  function deskView(v, opt = {}) {
    if (!built) return false;
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    MH?.setFocus(0);
    if (!v) {
      if (ov) { ov = null; ovLv = null; ovRoomView(false); ovCut(null); if (camera.view) camera.clearViewOffset(); if (ovLbl) ovLbl.visible = false; if (selMarker) selMarker.visible = false; camInit = false; renderer.shadowMap.needsUpdate = true; }
      return true;
    }
    let to = null; const zC = hallCut?.zC;
    if (v.mode === 'xarea' || v.mode === 'xgroup' || (v.mode === 'seat' && T3X_RE.test(v.id || ''))) { to = xViewFor(v); if (to && selMarker) selMarker.visible = false; } // (2026-12-23) 지하 별빛궁 · 별빛 신실
    else if (v.mode === 'mhall') to = MH?.hallView(v.k) || null; // 별빛 추모관 하나를 위에서 (천장 걷고)
    else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH?.viewFor(v.id) || null;
    else if (!hallCut) return false;
    else if (v.mode === 'floor') { const f = Math.min(3, Math.max(1, v.floor | 0)), F = hallCut.F[f - 1]; const k = P.hall.k; to = { p: f === 3 ? [0, F + 12.5 * k, zC + 7.5 * k] : [0, F + 25 * k, zC + 14.5 * k], l: [0, F, zC - 0.6 * k], fov: 50, cut: hallCut.C[f - 1], lv: f - 1, floor: f }; if (selMarker) selMarker.visible = false; }
    else if (v.mode === 'seat') { const n = NICHES.find((q) => q.id === v.id); if (!n) return false; const nz = n.nz || 0; to = { p: [n.x + n.nx * 3.4, Math.min(n.y + 0.75, (hallCeil?.[n.floor - 1] ?? 1e3) - 0.55), n.z + nz * 3.4], l: [n.x, n.y, n.z], fov: 56, cut: null, lv: n.floor - 1, floor: n.floor }; ovMark(n);
      // (2026-12-15) 칸과 카메라 사이에 기둥 · 난간이 끼면(3층 등) 그 앞까지 당겨 칸이 가리지 않게
      try { const o = new T.Vector3(n.x + n.nx * 0.12, n.y, n.z + nz * 0.12), dir = new T.Vector3(...to.p).sub(o), full = dir.length(); dir.normalize();
        const rc = new T.Raycaster(o, dir, 0.05, full); rc.camera = camera; /* (2026-12-31) 이름표(Sprite)에 닿으면 콘솔 오류 나던 것 */ const hit = rc.intersectObjects(scene.children.filter((c) => c.visible && c !== ovLbl && c !== selMarker && c !== visitor?.g), true).find((h) => h.object.visible && !h.object.isSprite && h.object !== selMarker && !(h.object.material?.transparent && h.object.material.opacity < 0.5));
        if (hit && hit.distance < full) { const d = Math.max(1.3, hit.distance - 0.3); to.p = [o.x + dir.x * d, o.y + dir.y * d, o.z + dir.z * d]; } } catch (e) {} }
    if (!to) return false;
    const jump = (ovRoom || 'out') !== (to.x || 'out') || (!ov && inside !== (to.x || null)); // 다른 곳(방 ↔ 바깥)으로 넘어갈 때는 날아가지 않고 가까이에서 시작
    ovRoomView(true, to.x);
    if (ov && !jump) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else if (to.x) { ovFrom.p.set(to.p[0], to.p[1] + 0.8, to.p[2]); ovFrom.l.set(...to.l); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); if (inside || ov) { ovFrom.p.set(to.p[0], to.p[1] + 30, to.p[2] + 25); ovFrom.l.set(...to.l); } }
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, cut: to.cut, mode: v.mode, floor: to.floor };
    ovT = 0; ovLv = to.lv; renderer.shadowMap.needsUpdate = true;
    const lb = ovLabels(); for (const sp of lb.children) { const on = sp.userData.floor === to.floor && sp.userData.key === 'g:' + (v.wall || ''); if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  let XSL = null; // (2026-12-23) 지하 별빛궁 · 별빛 신실 10,000칸 (그림 없이 표에서 바로)
  function seatList() { XSL ||= ['vault', 'shrine'].flatMap((a) => xList(a).map((q) => ({ id: q.id, area: a, key: q.key, seg: q.seg, row: q.row, col: q.col })));
    return NICHES.map((n) => { const gr = ovGroupOf(n) || { floor: n.floor, tag: 'W', bay: 1, key: 'W1' }; return { id: n.id, floor: gr.floor, wall: gr.key, row: n.row, col: n.col, label: n.label }; }).concat(MH ? MH.seatList() : [], XSL); }
  // 미니맵에서 고른 곳 앞으로: 명소 = goSpot · 추모관 = 금빛 문 4.5m 앞에서 문을 봄
  function miniGo(it) {
    if (disposed || !it) return;
    if (it.type === 'extra') { pxGo(it); return; } // (2026-12-22) 체험 지점 앞으로
    if (it.type !== 'hall') { if (it.id) goSpot(it.id); return; }
    const [bx, bz, ry] = it.door; let x = bx + Math.sin(ry) * 4.5, z = bz + Math.cos(ry) * 4.5;
    for (const d of [4.5, 6, 3.5]) { const tx = bx + Math.sin(ry) * d, tz = bz + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (inside) exitRoom(true); if (MH?.inHall) MH.leave();
    hallJump({ x, z, yaw: ry }); notify(`🏮 ${it.ko} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요.`);
  }
  function hallJump(tp) { if (!tp) return; player.x = tp.x; player.z = tp.z; player.y = tp.y ?? surfaceAt(tp.x, tp.z); camInit = false; setLook(tp.yaw, tp.pitch || 0); }
  // (2026-12-22 oNR2) 늦게 만드는 체험 물체: 셰이더(화면용 · 물 반사 · 미니맵용)를 병렬로 컴파일하는 동안(최대 20초) 숨겼다가 보임. 로딩 뒤 첫 그림 때 하나씩 동기 컴파일하던 멈춤을 없앰
  function warmLate(b0) {
    const fresh = scene.children.filter((c) => !b0.has(c) && c.visible); if (!fresh.length || !renderer.compileAsync?.perfSafe) return; // perf-assets 감싸기 있을 때만 (미리보기 · ?pa=0 은 예전처럼 바로 보임)
    for (const c of fresh) c.visible = false;
    const show = () => { if (disposed) return; for (const c of fresh) c.visible = true; renderer.shadowMap.needsUpdate = true; };
    Promise.race([Promise.all(fresh.map((c) => renderer.compileAsync(c, camera, scene))), new Promise((r) => setTimeout(r, 20000))]).then(show, show);
  }
  function pxTick(t, dt) { // (2026-12-22) 체험 3곳(palace-exp.js): 입장 4초 뒤 만듦(첫 화면을 늦추지 않게), 추모관 안에서는 멈춤
    if (MH?.inHall) return; if (pxT0 === null) pxT0 = t;
    if (!PX && t - pxT0 > 4) { const b0 = new Set(scene.children); try { PX = createPalaceExperiences({ T, parent: scene, blocked: (x, z) => blocked(x, z, surfaceAt(x, z)), surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx: showLang, assetBase: assetBase + 'theme3/models/', player: () => player, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: pxDone }); } catch (e) { console.warn('[theme3] exp', e); PX = { update() {}, pickables: [], dispose() {} }; } warmLate(b0); }
    PX?.update(t, dt);
    if (!CX && t - pxT0 > 6) { const b0 = new Set(scene.children); try { CX = createCourtExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx: showLang, player: () => player, onDone: pxDone }); } catch (e) { console.warn('[theme3] court', e); CX = { update() {}, pickables: [], camera() { return false; }, dispose() {} }; } warmLate(b0); }
    CX?.update(t, dt);
  }
  function pxDone() { // 체험 하나를 마치면 가장 가까운 추모관 문 안내 (번호는 보이지 않음)
    let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.T3) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
    if (best && bd < 140) setTimeout(() => { if (!disposed) notify(showLang() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `🏮 가까운 곳에 ${best.ko} 기억의 정원이 있어요. 아이 자리를 마련해 보세요.`); }, 2600);
  }
  function pxGo(it) { // 미니맵 체험 아이콘: 체험 앞(ry 쪽 3~9m 중 안 막힌 곳)에서 체험을 봄
    const ry = it.ry ?? 0; let x = it.x + Math.sin(ry) * 3, z = it.z + Math.cos(ry) * 3;
    for (const d of [3, 5, 7, 9]) { const tx = it.x + Math.sin(ry) * d, tz = it.z + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (inside) exitRoom(true); if (MH?.inHall) MH.leave();
    hallJump({ x, z, yaw: ry }); notify(showLang() ? `✨ ${it.label}: tap it to take part.` : `✨ ${it.label} 앞이에요. 눌러서 함께해 보세요.`);
  }
  function pxWall(p) { // 사람과 체험 사이에 벽(눈높이 충돌 상자)이 있으면 true. 체험 자기 상자(맞은 곳 3m 안)는 뺌
    const dx = p.x - player.x, dz = p.z - player.z, L = Math.hypot(dx, dz);
    for (let s = 0.6; s < L - 3; s += 0.5) { const x = player.x + (dx * s) / L, z = player.z + (dz * s) / L; if (blocked(x, z, surfaceAt(x, z) + 1.6, true)) return true; }
    return false;
  }
  // 고른 자리 앞으로 순간이동 (칸을 바라보게)
  function goSeat(id) {
    if (HALL_RE.test(id)) { const s = MH?.stand(id); if (!s) return false; deskView(null); if (inside) exitRoom(true); selMarker && (selMarker.visible = false); hallJump(s); return true; } // 별빛 추모관 칸 앞으로
    if (MH?.inHall) MH.leave();
    { const xf = xFind(id); if (xf) { // (2026-12-23) 지하 별빛궁 · 별빛 신실 칸 앞으로: 그 방에 들어가서 칸을 보고 섬
      deskView(null); if (inside !== xf.area) { if (inside) exitRoom(true); enterRoom(xf.area); }
      const r = ROOMS[xf.area], s = xf.s; player.x = r.cx + s.x; player.z = r.cz + s.z + s.nz * 1.5; player.y = RY(r); camInit = false;
      setLook(s.nz > 0 ? 0 : Math.PI, 0.05); visitor?.restoreState?.({ heading: s.nz > 0 ? Math.PI : 0, phase: 0 }, player); xMark(xf.area, s); renderer.shadowMap.needsUpdate = true; return true; } }
    const n = NICHES.find((q) => q.id === id); if (!n || !hallCut) return false;
    deskView(null); if (inside) exitRoom(true);
    const nz = n.nz || 0; let px = n.x + n.nx * 2.3, pz = n.z + nz * 2.3; player.y = hallCut.F[n.floor - 1];
    // (2026-12-24) 구석 칸은 2.3m 앞이 옆벽 속이라 갇힘 → 막혀 있으면 옆 · 앞뒤로 조금씩 옮겨 빈 곳에 섬
    for (const [d, s] of [[2.3, 0], [2.3, 0.5], [2.3, -0.5], [2.3, 1], [2.3, -1], [1.8, 0.5], [1.8, -0.5], [2.8, 0], [1.8, 1], [1.8, -1], [2.3, 1.5], [2.3, -1.5]]) { const x = n.x + n.nx * d - nz * s, z = n.z + nz * d + n.nx * s; if (!blocked(x, z, player.y)) { px = x; pz = z; break; } }
    player.x = px; player.z = pz; player.y = surfaceAt(px, pz); camInit = false;
    setLook(Math.atan2(px - n.x, pz - n.z), 0.05); ovMark(n); renderer.shadowMap.needsUpdate = true; return true;
  }

  // 위에서 내려다보기 (배치 확인용)
  // (2026-12-23 1만 칸) 개발 확인용: ?lhdev=1 일 때만 window.__t3Dev (위치 · 순간이동 · 다른 시점 그림)
  if (/[?&]lhdev=1\b/.test(location.search)) window.__t3Dev = { pos: () => ({ x: +player.x.toFixed(2), y: +player.y.toFixed(3), z: +player.z.toFixed(2), inside }), tp: (x, z, y) => { player.x = x; player.z = z; player.y = y ?? surfaceAt(x, z); camInit = false; }, surf: (x, z, y) => surfaceAt(x, z, y), blocked: (x, z, y) => blocked(x, z, y ?? player.y), enter: (id) => enterRoom(id), pick: (x, y) => pick(x, y), inside: () => inside, exit: () => exitRoom(), shot: (pos, look, fov = 55) => { const c = new T.PerspectiveCamera(fov, renderer.domElement.width / renderer.domElement.height, 0.1, 4000); c.position.set(...pos); c.lookAt(...look); c.updateMatrixWorld(); treeTick(c, true); renderer.render(scene, c); const u = renderer.domElement.toDataURL('image/jpeg', 0.8); treeTick(camera, true); return u; } /* 찍는 카메라 기준으로 나무 · 여러 채 건물 걸러내기 (화면 카메라 기준이면 등 뒤 전각이 빠져 보임) */, get P() { return P; }, get NICHES() { return NICHES; } };
  function topView(on) { if (!built) return; if (on) { camera.position.set(0, 120, -6); camera.up.set(0, 0, -1); camera.lookAt(0, 0, -6); treeTick(camera, true); } else camera.up.set(0, 1, 0); }


  // (2026-12-15) 테마를 바꿀 때 엔진을 완전히 치움: 전역 이벤트 · DOM · 씬의 geometry/material/texture 를 해제
  let disposed = false;
  function dispose() {
    if (disposed) return; disposed = true; try { MH?.dispose(); } catch (e) { void e; } MH = null; try { MINI?.dispose(); } catch (e) { void e; } MINI = null;
    try { PX?.dispose(); } catch (e) { void e; } PX = null; try { CX?.dispose(); } catch (e) { void e; } CX = null; // (2026-12-22) 체험
    try { setActive(false); } catch (e) {}
    window.removeEventListener('petstarway-account-ready', onAcctReady);
    window.removeEventListener('petstarway-account-clear', onAcctClear);
    window.removeEventListener('petstarway-lang-change', onLangChange); clearTimeout(langTimer);
    LANG_REDRAW.length = 0;
    try { roomBar?.remove(); document.getElementById('t3RoomBar') && document.getElementById('t3RoomBar').remove(); } catch (e) {}
    try { ridgeCreditEl?.remove(); } catch (e) {}
    const geos = new Set(), mats = new Set(), texs = new Set();
    const addMat = (m) => { if (!m || mats.has(m)) return; mats.add(m); for (const k in m) { const v = m[k]; if (v && v.isTexture) texs.add(v); } if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k]?.value; if (v && v.isTexture) texs.add(v); } };
    if (scene) {
      scene.traverse((o) => { if (o.isLight && o.shadow?.dispose) try { o.shadow.dispose(); } catch (e) {} if (o.geometry) geos.add(o.geometry); if (o.material) [].concat(o.material).forEach(addMat); if (o.isInstancedMesh) try { o.dispose(); } catch (e) {} });
      for (const k of ['background', 'environment']) { const v = scene[k]; if (v && v.isTexture) { texs.add(v); v.renderTarget?.dispose(); } scene[k] = null; } // (2026-12-22 oNR2) 환경맵(PMREM)은 렌더 타깃째 지움: 텍스처만 지우면 틀·깊이 버퍼가 남아 테마를 나갈 때마다 약 6MB 쌓였음
      for (const c of [...scene.children]) scene.remove(c);
    }
    for (const g of geos) try { g.dispose(); } catch (e) {}
    for (const m of mats) try { m.dispose(); } catch (e) {}
    for (const t of texs) try { if (t.renderTarget?.dispose) t.renderTarget.dispose(); else t.dispose(); } catch (e) {}
    try { if (post) { post.rt?.dispose(); post.mat?.dispose(); post.qs?.traverse?.((o) => o.geometry?.dispose?.()); post = null; } } catch (e) {}
    roomHits.length = 0; roomHidden.length = 0;
    try { renderer.renderLists?.dispose?.(); } catch (e) {}
    return { geometries: geos.size, materials: mats.size, textures: texs.size };
  }

  return { get active() { return active; }, setActive, dispose, get disposed() { return disposed; }, spots: PALACE_SPOTS, get showSlots() { return showSlots; }, refreshShowcase: () => refreshShowcase(true), get shopRoom() { return shopG; }, goSpot, render, drive, pickAt: pick, NICHES, layout: PALACE, boxes, surfaceAt, blocked, placements, get collision() { return { baked, GC, GX0, GZ0, GNX, GNZ, walkH, solid }; }, rebake: () => bakeCollision(), enterRoom, exitRoom, get inside() { return inside; }, ROOMS, get player() { return player; }, get camera() { return camera; }, get scene() { return scene; }, topView, deskView, seatList, paintSeats: (t, m) => MH?.paint(t, m), memorialHalls: () => MH?.halls || [], goSeat, get deskMode() { return ov ? ov.mode : null; }, renderOnly: () => drawFrame(), warm, whenReady, loadProgress, get models() { return { ...modelState }; } };
}
