// 테마 4 · 미국 · 백악관 별빛 기념관 (2026-12-09)
// 시안: 타임스퀘어 같은 전광판 빌딩 숲 가운데 백악관, 내부는 봉안당(추모 칸). 오른쪽 바다에 자유의 여신상 섬과 금문교.
// 맵(땅·백악관·빌딩·다리)은 Blender(tmp/scripts/t4_map.py) → assets/theme4/models/map-v1.glb. 재질 이름(M_*)으로 여기서 질감을 입힘.
// 여신상·분수·샹들리에·택시는 Tripo 3D 모델(assets/theme4/models/<이름>-v1.glb). 없으면 그냥 빼고 보여 줌.
// 좌표: x 동쪽, y 위, z 남쪽(입구). 캐릭터 이동·카메라는 테마2·3과 같은 방식.
import { deskCut } from './desk-cut.js?v=20261225dk1';
import { makeVisitor, measuredCharacter } from './actors.js?v=20261211ap1';
import { HALL_RE } from './memorial-halls.js?v=20261222mf1'; import { createMemorialField } from './memorial-field.js?v=20261222nomf'; // (2026-12-22) 기억의 정원 · 별빛 등불: 포탈문 없이 테마 곳곳 등불 묶음(구역 7곳 · 자리 번호 그대로)
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222nomf';
import { createThemeMinimap } from './theme-minimap.js?v=20261225pf1'; // (2026-12-22) 오른쪽 아래 미니맵: 추모관 7곳 · 명소
import { createUsaExperiences, USA_EXP_MAP, usaExpBlocked } from './usa-exp.js?v=20261223t4q1'; // (2026-12-22) 추모관 사이사이 체험: 세 촛불 밤샘 · 사진·리본 나무 · 컨페티 소원 벽
import { createPlazaExperiences, PLAZA_EXP_MAP, plazaExpBlocked } from './plaza-exp.js?v=20261226px1'; // (2026-12-26) 광장 체험 아홉 가지: 원반 · 농구 골대 · 주크박스 · 레모네이드 · 흔들의자 · 스노볼 · 분필 · 회전목마 · 기러기
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { USG, usgAt, usgFloor, usgExit, usgBlocked, USG_IN, USG_LIGHTS, USG_NAME, USG_HELLO, createUsaGallery, createUsaGalleryDoor } from './usa-gallery.js?v=20261227bf1'; // (2026-12-25) 백악관 홀 계단 위 → 미국 유물 · 미술 전시관
import { ARC, ARC_CELL, ARC_LEN, ARC_RE, ARC_NAME, seats as arcSeats, hallInfo as arcHall, seatLabel as arcLabel, arcWalk, floorName as arcFloorName, hallName as arcHallName } from './t4x-plan.js?v=20261231w4'; // (2026-12-23 1만 칸 D안) 펜타곤 지하 별빛 기록관 5~40관
import { Water } from '../vendor/jsm/objects/Water.js';
import { mergeGeometries } from '../vendor/jsm/utils/BufferGeometryUtils.js';

// 백악관 크기 (2026-12-09 1.4배로 키움). Blender 맵과 같은 값이어야 함: 기준점 = 정면 벽 가운데(z=-18) 바닥
const WS = 1.4, WZ = -18;
const wx = (x) => +(x * WS).toFixed(3), wz = (z) => +(WZ + (z - WZ) * WS).toFixed(3), wy = (y) => +(y * WS).toFixed(3);
export const USA = {
  ver: 'v11', ws: WS, // v11: 산책로 난간에 다리 틈
  // 펜타곤 (2026-12-09): 산책로 남동쪽 바다의 섬 위. Blender map-v10.json의 pentagon · island 값과 같아야 함
  pentagon: { x: 150, z: 105, R: 70, rot: -2.551532, h: 12 },
  island: { x: 170, z: 110, r: 106 }, parking: [207, 234, 142, 162],
  phall: { x: -800, z: 800 }, // 펜타곤 내부(명예의 전당)를 지어 둔 곳: 지도 밖, 텔레포트·입구 문으로만 감
  spawn: { x: 0, z: 26, yaw: 0 },
  facade: { x0: wx(-17), x1: wx(17), zF: -18, zB: wz(-40), t: wy(0.7) },
  hall: { x0: wx(-16.3), x1: wx(16.3), z0: wz(-39.3), z1: wz(-18.7), y: wy(0.9), top: wy(10.9) },
  openings: [[-14.2, -8.6], [-4.6, -1.6], [-1.3, 1.3], [1.6, 4.6], [8.6, 14.2]].map(([a, b]) => [wx(a), wx(b)]),
  porticoCols: [[5.6017, -16.4989], [4.1012, -13.8988], [1.5012, -12.3976], [-1.5012, -12.3976], [-4.1012, -13.8988], [-5.6017, -16.4989]].map(([x, z]) => [wx(x), wz(z)]),
  bounds: { x0: -47.2, x1: 41.5, z0: -48.8, z1: 39.2 },
  neCluster: { x0: 23.4, x1: 44.6, z0: -62.6, z1: -35.4 },
  beds: [[-12.6, -5.5, 6.6, 9.6], [5.5, 12.6, 6.6, 9.6], [-12.6, -9.6, -5.6, -2.5], [9.6, 12.6, -5.6, -2.5], [-21, -11, -11.4, -9.6], [11, 21, -11.4, -9.6], [-30, -22, 2, 6], [22, 30, 2, 6]],
  fountain: { x: 0, z: 2, r: 3.55 },
  lawn: [-13, 13, -6, 10],
  stairs: [wx(-3.45), wx(3.45), wz(-39.3), wz(-33.2)], desk: [wx(-8.5), wx(-4.9), wz(-22.7), wz(-21.5)], altar: [wx(4.9), wx(8.5), wz(-22.7), wz(-21.5)],
  lamps: [[-16, 16], [16, 16], [-22, -8], [22, -8], [-30, 24], [30, 24], [-40, -20], [40.6, -20], [40.6, 6], [40.6, 30], [-40, 10], [-28, -40], [28, -40]],
  benches: [[-20, 12, 0], [-24, 12, 0], [20, 12, 0], [24, 12, 0], [-34, -6, 1], [-34, 0, 1], [34, -6, 1], [34, 0, 1], [38, 18, 1], [38, 26, 1]],
  liberty: { x: 120, z: -18, y: 3.4, h: 44, face: [15, 5] }, // face: 여신상이 바라보는 곳 (광장·산책로 쪽)
  trees: [[-26, 4, 8.5], [26, 4, 8.5], [-29, -13.5, 9], [29, -13.5, 9], [-43, 30, 9], [-43, -34, 9], [-30, -44, 8], [30, -30, 8], [-43, 0, 8.5]],
  chandeliers: [[-9.5, -27.5], [0, -27.5], [9.5, -27.5], [0, -21.2]].map(([x, z]) => [wx(x), wz(z)]),
  taxis: [[-58.5, 18, 0], [-51.5, -12, Math.PI], [-58.5, -30, 0], [-8, 44.2, Math.PI / 2], [14, 49.8, -Math.PI / 2], [30, 44.2, Math.PI / 2], [-30, -53.6, Math.PI / 2], [8, -60.2, -Math.PI / 2]],
};

// 산책로 → 펜타곤 섬 다리 (2026-12-09): 산책로 난간 틈(z 18.6~25.4, Blender map-v11 rail_gap)에서 출발해
// 섬 위 원형 광장(P)을 지나 펜타곤 북서쪽 면의 정문(E)으로 감. s = 다리 따라, u = 가로
export const PBR = (() => {
  const p = USA.pentagon, I = USA.island, fa = p.rot + Math.PI / 5, nx = Math.cos(fa), nz = Math.sin(fa);
  const V = (k) => [p.x + p.R * Math.cos(p.rot + 2 * Math.PI * k / 5), p.z + p.R * Math.sin(p.rot + 2 * Math.PI * k / 5)];
  const V0 = V(0), V1 = V(1), f = 0.22, E = [V0[0] + (V1[0] - V0[0]) * f, V0[1] + (V1[1] - V0[1]) * f];
  const P = [E[0] + nx * 13, E[1] + nz * 13], S = [42.5, 22];
  const dx = P[0] - S[0], dz = P[1] - S[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  let L1 = L; for (let s = 0; s < L; s += 0.25) if (Math.hypot(S[0] + ux * s - I.x, S[1] + uz * s - I.z) < I.r - 2) { L1 = s; break; }
  return { S, P, E, nx, nz, ux, uz, L, L1, W: 5.4, H: 2.4, plazaR: 7 };
})();
const brUV = (x, z) => { const rx = x - PBR.S[0], rz = z - PBR.S[1]; return [rx * PBR.ux + rz * PBR.uz, -rx * PBR.uz + rz * PBR.ux]; };
const brDeck = (s) => (s <= 0 || s >= PBR.L1 ? 0 : PBR.H * Math.sin(Math.PI * s / PBR.L1));
const BR_OFF = 1.9; // 정문(금테 빛 문)을 계산한 면에서 띄운 거리 (모형 벽이 계산한 면보다 약 1m 바깥)
const BR_LAMPS = []; // 섬 광장 가로등 없앰 (2026-12-09)
// 다리 끝(섬 도착) → 정문까지 곧은 길
const BR_WALK = (() => { const B = PBR, a = [B.S[0] + B.ux * B.L1, B.S[1] + B.uz * B.L1], b = [B.E[0] + B.nx * BR_OFF, B.E[1] + B.nz * BR_OFF], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L }; })();
const nearWalk = (x, z, pad) => { const W = BR_WALK, t = Math.max(0, Math.min(W.L, (x - W.a[0]) * W.dx + (z - W.a[1]) * W.dz)); return Math.hypot(x - (W.a[0] + W.dx * t), z - (W.a[1] + W.dz * t)) < pad; };
const BR_POSTS = [...[-1, 1].map((s2) => { const s = PBR.L1 + 0.3, u = s2 * (PBR.W / 2 + 0.1); return [PBR.S[0] + PBR.ux * s - PBR.uz * u, PBR.S[1] + PBR.uz * s + PBR.ux * u]; }), ...BR_LAMPS];

// 펜타곤 봉안당 날개 안 위치 (wk = 원형홀 벽 번호, v = 벽에서 들어간 거리)
const phSpot = (wk, v) => { const a = -Math.PI / 2 + Math.PI / 5 + 2 * Math.PI * wk / 5, d = 15 * Math.cos(Math.PI / 5) + v; return [USA.phall.x + Math.cos(a) * d, USA.phall.z - 20 + Math.sin(a) * d]; };
// 텔레포트 장소 (테마4가 켜져 있을 때 goSpot)
export const USA_SPOTS = [
  { id: 'entry', label: '🚪 백악관 광장 입구', x: 0, z: 26, look: [0, -20] },
  { id: 'lawn', label: '⛲ 분수 잔디밭', x: 0, z: 12.5, look: [0, 2] },
  { id: 'hall', label: '🏛️ 백악관 별빛 기념관 (실내)', x: 0, z: -21, look: [0, -40] },
  { id: 'gallery', label: '🖼️ 미국 유물 · 미술 전시관 (실내)', x: USG_IN.x, z: USG_IN.z, look: [USG.x, USG.z - 40] }, // (2026-12-25) 백악관 홀 계단 위 (지도 밖 실내)
  { id: 'west', label: '💁 백악관 안내데스크', x: -15.6, z: -33.82, look: [-23, -33.82] },
  { id: 'east', label: '🧸 백악관 추억 공방', x: 15.6, z: -33.82, look: [23, -33.82] },
  { id: 'bay', label: '🗽 바닷가 산책로 · 자유의 여신상', x: 39.6, z: 10, look: [120, -18] },
  { id: 'pbridge', label: '🌉 펜타곤 별빛 다리', x: 38.6, z: 22, look: [PBR.P[0], PBR.P[1]] },
  { id: 'pentagon', label: '🛡️ 펜타곤 광장', x: BR_WALK.b[0] - BR_WALK.dx * 11, z: BR_WALK.b[1] - BR_WALK.dz * 11, look: [BR_WALK.b[0], BR_WALK.b[1]] },
  { id: 'phall', label: '🛡️ 펜타곤 별빛 명예의 전당 (실내)', x: USA.phall.x, z: USA.phall.z + 22, look: [USA.phall.x, USA.phall.z - 20] },
  ...[[1, 3], [2, 4], [3, 0], [4, 1]].map(([n, wk]) => ({ id: 'pcol' + n, label: `🕯️ 펜타곤 봉안당 ${n}관 (실내)`, x: phSpot(wk, 1.4)[0], z: phSpot(wk, 1.4)[1], look: phSpot(wk, 24) })),
  ...ARC.floors.map((f) => ({ id: 'arc' + f.n, label: `🕯️ 펜타곤 지하 별빛 기록관 지하 ${f.n}층 (실내)`, x: f.x, z: f.z + ARC.D / 2 - ARC.stairL - 6.4, look: [f.x, f.z - 40] })) /* 카메라가 계단 옆벽에 걸리지 않게 계단에서 6.4m 앞 */, // (2026-12-23 1만 칸 D안) 지하 기록관 (미니맵은 먼 실내라 알아서 뺌)
  { id: 'bridge', label: '🌉 금문교 전망', x: 39.6, z: 8, look: [245, -210] },
];

export function createUsaPlaza({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '4층', nickname = null, onFacility = () => {}, onSeat = () => false }) {
  const U = USA;
  let built = false, active = false, scene, camera, visitor = null, sun = null, hemi = null, prevR = null, saved = null, playerTag = null;
  const player = { x: U.spawn.x, y: 0, z: U.spawn.z };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const R = 0.32;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0, holdRender = false, mapReady = false;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; LM.itemError = (u) => { lmDone++; console.warn('[theme4] load fail', u); }; }
  const modelState = {};
  const glbUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme4/models/${f}`;
  const texUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  const artUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme4/art/${f}`;
  const galUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme4/gallery/${f}`;
  const artTex = (f, srgb = true, rep = 1) => { const t = new T.TextureLoader(LM).load(artUrl(f)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const NICHES = []; let nicheMesh = null, selMarker = null, selected = -1;
  const hallRects = []; // 백악관 실내 가구(안내데스크 · 추억 공방 · 방명록대) 충돌 사각형 [x0, x1, z0, z1]
  let hallG = null, hallMergeInfo = null; const hallStaff = [], hallFlames = [], hallCandles = [];
  const ledScreens = [], ledCanvases = []; let ledTick = 0;
  const lightsInside = [], pentMeshes = []; let sea = null;
  const pickables = []; // {mesh, kind}
  let GAL = null, galOn = false; // (2026-12-25) 미국 유물 · 미술 전시관 (처음 들어갈 때 지음) · 지금 안에 있는지
  let MH = null, MINI = null, UX = null, uxT0 = null, AX = null; // 별빛 추모관 7곳 (memorial-halls.js) · 미니맵 · 체험 묶음 (usa-exp.js)
  const rnd = (() => { let s = 20261209; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();

  // ---------- 높이 · 충돌 ----------
  const F = U.facade, H = U.hall;
  // 펜타곤 내부 치수 (방 기준점 = U.phall). 회랑 x ±5, z ZS~26 / 원형홀 오각형 중심 z -20, 꼭짓점 반지름 15
  const PHL = U.phall, PH_DIM = { ch: 7.5, rh: 9, cz: -20, R: 15, a: 15 * Math.cos(Math.PI / 5), zEnd: 26 };
  const PH_N = [0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + Math.PI / 5 + 2 * Math.PI * k / 5; return [Math.cos(a), Math.sin(a)]; });
  const PH_COLS = [...[0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + 2 * Math.PI * k / 5; return [Math.cos(a) * 13, PH_DIM.cz + Math.sin(a) * 13]; }), [-5.5, PH_DIM.cz + PH_DIM.a - 0.45], [5.5, PH_DIM.cz + PH_DIM.a - 0.45]];
  const PH_POLES = [[-3.6, -11.2], [3.6, -11.2]];
  const PH_BENCH = [[-4.25, 4, 0.35, 1.1], [4.25, 4, 0.35, 1.1], [-4.25, 16, 0.35, 1.1], [4.25, 16, 0.35, 1.1]];
  // 봉안당 두 날개: 원형홀 북동(동관) · 북서(서관) 벽 가운데에서 바깥으로 뻗음. u = 벽을 따라, v = 바깥 방향
  // 봉안당 4개 관: 원형홀 서남서(1관) · 북서(2관) · 북동(3관) · 동남동(4관) 벽에서 뻗은 같은 모양의 긴 홀
  // 칸 = 테마3과 같은 크기 1.3 × 0.59m. 관 하나 = 벽 2 × 5칸(기둥 사이) × 5열 × 5단 = 250석 → 4관 1000석
  const PH_WING = { L: 45.4, W: 11.5, spring: 5.2, ow: 4.2, oh: 5.2, benches: [13, 28] };
  const PH_NB = { bays: 5, bay: 7.4, cols: [5, 5, 5, 5, 5], rows: 5, pitch: 1.36, rp: 0.65, y0: 0.85, v0: 2, cw: 1.3, ch: 0.59 };
  const PH_WINGS = [[3, '1'], [4, '2'], [0, '3'], [1, '4']].map(([wk, side], k) => { const [nx, nz] = PH_N[wk]; return { k, wk, side, nx, nz, tx: -nz, tz: nx, mx: nx * PH_DIM.a, mz: PH_DIM.cz + nz * PH_DIM.a }; });
  const phW2L = (w, u, v) => [w.mx + w.tx * u + w.nx * v, w.mz + w.tz * u + w.nz * v];
  const phWL = (w, lx, lz) => { const dx = lx - w.mx, dz = lz - w.mz; return [dx * w.tx + dz * w.tz, dx * w.nx + dz * w.nz]; };
  const PH_CHAND = [[0, 4.3, 18, 1], [0, 4.3, 6, 1], [0, 4.3, -4, 1], [0, 10.4, -20, 1.6], ...PH_WINGS.flatMap((w) => [14, 31].map((v) => { const [x, z] = phW2L(w, 0, v); return [x, 6.1, z, 1.1]; }))];
  const PH_LIGHTS = [[0, 6.2, 10], [0, 8.5, -20], ...PH_WINGS.map((w) => { const [x, z] = phW2L(w, 0, 22); return [x, 4.8, z]; })];
  // (2026-12-23 1만 칸 D안) 회랑 양쪽 벽 가운데(원형홀에서 8m) 지하 기록관 계단 문 · 기록관 층 판정 · 실내등 6개 자리 · 샹들리에 줄
  const PH_ARC_DOOR = { z: PH_DIM.cz + PH_DIM.a + 8, w: 2.6, h: 3.4 };
  const arcAt = (x, z) => { for (const f of ARC.floors) if (Math.abs(x - f.x) < ARC.W / 2 + 6 && Math.abs(z - f.z) < ARC.D / 2 + 6) return f.n; return 0; };
  const ARC_LIGHTS = [[-21.5, 5.9, 15.4], [21.5, 5.9, 15.4], [-21.5, 5.9, -10.2], [21.5, 5.9, -10.2], [0, 5.9, 24.3], [0, 5.9, -17.9]], ARC_CHAND = [21.8, 7.7, -6.4, -20.5]; // (2026-12-31) 기록관을 키워 자리도 같은 비율로 (D 50→64)
  const ARC_HELLO = [(n) => `🕯️ 펜타곤 지하 별빛 기록관 ${arcFloorName(n, 0)}이에요. 장 하나가 한 관(250석)이에요. 칸을 누르면 자리를 볼 수 있어요.`, (n) => `🕯️ Pentagon Underground Starlight Archive · ${arcFloorName(n, 1)}. Each case is one hall of 250 places. Tap a niche to see it.`, (n) => `🕯️ ペンタゴン地下 星明かり記録館 ${arcFloorName(n, 2)}です。棚ひとつが一館(250席)です。`, (n) => `🕯️ 五角大楼地下星光档案馆 ${arcFloorName(n, 3)}。每个柜子是一馆（250个位置）。`, (n) => `🕯️ 五角大廈地下星光檔案館 ${arcFloorName(n, 4)}。每個櫃子是一館（250個位置）。`, (n) => `🕯️ Archivo Estelar Subterráneo · ${arcFloorName(n, 5)}. Cada vitrina es una sala de 250 lugares.`, (n) => `🕯️ Archives étoilées souterraines · ${arcFloorName(n, 6)}. Chaque vitrine est une salle de 250 places.`, (n) => `🕯️ Unterirdisches Sternenarchiv · ${arcFloorName(n, 7)}. Jeder Schrank ist eine Halle mit 250 Plätzen.`, (n) => `🕯️ Kho lưu trữ Ánh sao · ${arcFloorName(n, 8)}. Mỗi tủ là một nhà 250 chỗ.`];
  // 펜타곤 정문: 다리 → 광장 → 북서쪽 면 포르티코. 빛 커튼 앞(PD)에 닿으면 명예의 전당으로
  const PD = (() => { const B = PBR, x = B.E[0] + B.nx * (BR_OFF + 0.7), z = B.E[1] + B.nz * (BR_OFF + 0.7); return { x, z, nx: B.nx, nz: B.nz }; })(); // 펜타곤 정문 빛 문 바로 앞
  // ---- 정문 ↔ 명예의 전당 입구를 하나로 잇는 '포털' (2026-12-09)
  // 바깥 문 평면(b = 0) = 실내 회랑 끝벽(lz = zEnd). 문 안은 실내를 그려서 보여 주고, 카메라가 문을 넘으면 그대로 실내로 이어 붙임
  const PG_HW = 1.8, PG_H = 5.0, PG_TH = Math.atan2(PBR.nx, PBR.nz);
  const PG_O = [PBR.E[0] + PBR.nx * BR_OFF, PBR.E[1] + PBR.nz * BR_OFF], PG_I = [PHL.x, PHL.z + PH_DIM.zEnd];
  const pgAB = (x, z) => { const dx = x - PG_O[0], dz = z - PG_O[1]; return [dx * PBR.nz - dz * PBR.nx, -(dx * PBR.nx + dz * PBR.nz)]; }; // a = 문 가로, b = 문 안쪽 깊이
  const pgIn = (x, z) => { const [a, b] = pgAB(x, z); return [PG_I[0] + a, PG_I[1] - b]; };
  const pgOut = (x, z) => { const a = x - PG_I[0], b = PG_I[1] - z; return [PG_O[0] + a * PBR.nz - b * PBR.nx, PG_O[1] - a * PBR.nx - b * PBR.nz]; };
  const pgM = new T.Matrix4().makeTranslation(PG_I[0], 0, PG_I[1]).multiply(new T.Matrix4().makeRotationY(-PG_TH)).multiply(new T.Matrix4().makeTranslation(-PG_O[0], 0, -PG_O[1]));
  const pgMi = pgM.clone().invert(), pgQIn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -PG_TH), pgQOut = pgQIn.clone().invert();
  const pgRT = new T.WebGLRenderTarget(4, 4, { samples: typeof WebGL2RenderingContext !== 'undefined' && renderer.getContext() instanceof WebGL2RenderingContext ? 4 : 0 }), PG_U = { tMap: { value: pgRT.texture }, res: { value: new T.Vector2(1, 1) }, uGlow: { value: 1 } };
  const pgMat = () => new T.ShaderMaterial({ side: T.BackSide, uniforms: PG_U, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D tMap;uniform vec2 res;uniform float uGlow;void main(){vec4 c=texture2D(tMap,gl_FragCoord.xy/res);gl_FragColor=vec4(mix(c.rgb,vec3(1.,.82,.55),uGlow),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  let pgOutBox = null, pgInBox = null, pgJumpT = -1e9, pgNoteT = -1e9;
  const pgCam = new T.PerspectiveCamera(), pgV = new T.Vector2(), pgFr = new T.Frustum(), pgPM = new T.Matrix4(), pgMW = new T.Matrix4(), pgVP = new T.Vector3(), pgVQ = new T.Quaternion(), pgVR = new T.Euler();
  const inPH = (x, z) => Math.abs(x - PHL.x) < 62 && z - PHL.z > -74 && z - PHL.z < 36;
  function phWing(lx, lz, r) {
    for (const w of PH_WINGS) { const [u, v] = phWL(w, lx, lz); if (v < -(r + 0.6) || v > PH_WING.L - 0.35 - r) continue; if (Math.abs(u) < (v > 0.35 + r ? PH_WING.W / 2 - 0.45 : PH_WING.ow / 2 - 0.1) - r) return w; }
    return null;
  }
  function phRoom(lx, lz, r) {
    if (phWing(lx, lz, r)) return true;
    if (Math.abs(lx) < PG_HW - r && lz > PH_DIM.zEnd - 1.2 && lz <= PH_DIM.zEnd + 0.05) return true; // 끝벽 입구
    if (Math.abs(lz - PH_ARC_DOOR.z) < PH_ARC_DOOR.w / 2 - r && Math.abs(lx) < 6.4) return true; // 지하 기록관 계단 문 (5.3m 넘게 들어가면 지하 1층으로)
    if (Math.abs(lx) < 5 - r && lz > PH_DIM.cz + PH_DIM.a - 2 && lz < PH_DIM.zEnd - 0.3 - r) return true;
    for (const [nx, nz] of PH_N) if (lx * nx + (lz - PH_DIM.cz) * nz > PH_DIM.a - r - 0.25) return false;
    return true;
  }
  function phWalk(lx, lz, r) {
    if (!phRoom(lx, lz, r)) return false;
    if (Math.hypot(lx, lz - PH_DIM.cz) < 3.6 + r) return false;            // 받침대 · 촛대
    for (const [bx, bz] of PH_COLS) if (Math.hypot(lx - bx, lz - bz) < 0.6 + r) return false;
    for (const [bx, bz] of PH_POLES) if (Math.hypot(lx - bx, lz - bz) < 0.3 + r) return false;
    for (const [bx, bz, w, d] of PH_BENCH) if (Math.abs(lx - bx) < w + r && Math.abs(lz - bz) < d + r) return false;
    for (const w2 of PH_WINGS) for (const s of [-1, 1]) { const [cx, cz] = phW2L(w2, s * (PH_WING.ow / 2 + 0.3), -0.3); if (Math.hypot(lx - cx, lz - cz) < 0.45 + r) return false; }
    const w = phWing(lx, lz, r);
    if (w) { // 봉안당 날개: 제단 · 무릎 받침 · 벤치
      const [u, v] = phWL(w, lx, lz), L = PH_WING.L;
      if (Math.abs(u) < 1.75 + r && v > L - 3.1 - r) return false;
      if (Math.abs(u) < 1.3 + r && Math.abs(v - (L - 4.5)) < 0.3 + r) return false;
      for (const bv of PH_WING.benches) if (Math.abs(u) < 1.2 + r && Math.abs(v - bv) < 0.35 + r) return false;
    }
    return true;
  }
  const inRect = (x, z, r, x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  const inHall = (x, z, r = 0) => x > H.x0 + r && x < H.x1 - r && z > H.z0 + r && z < H.z1 - r;
  const whStairY = (z) => H.y + Math.min(10, Math.max(0, Math.floor((U.stairs[3] - z) / 0.553) + 1)) * 0.28; // 홀 뒤 계단: 디딤판 10개 (높이 0.28m · 폭 0.553m, 맵에서 잰 값), 꼭대기 참 4.06m
  function surfaceAt(x, z) {
    if (MH?.inHall) return MH.floorY;
    if (usgAt(x, z)) return usgFloor(x - USG.x, z - USG.z);
    if (inRect(x, z, 0, U.stairs[0], U.stairs[1], U.stairs[2], U.stairs[3])) return whStairY(z);
    { const [s, u] = brUV(x, z); if (s > 0 && s < PBR.L1 && Math.abs(u) < PBR.W / 2 + 0.6) return brDeck(s) + 0.03; } // 다리 위
    if (inRect(x, z, 0.3, F.x0, F.x1, F.zB, F.zF)) return H.y;
    const px = wx(6.6), tx = wx(17.6);
    if (Math.abs(x) <= px && z >= F.zF && z <= wz(-12)) return H.y;          // 포르티코
    if (Math.abs(x) <= px && z > wz(-12) && z <= wz(-11.5)) return wy(0.6);
    if (Math.abs(x) <= px && z > wz(-11.5) && z <= wz(-11)) return wy(0.3);
    if (Math.abs(x) <= tx && z >= F.zF && z <= wz(-15.7)) return H.y;        // 앞 테라스
    if (Math.abs(x) <= tx && z > wz(-15.7) && z <= wz(-15.2)) return wy(0.6);
    if (Math.abs(x) <= tx && z > wz(-15.2) && z <= wz(-14.7)) return wy(0.3);
    const L = U.lawn; if (x >= L[0] && x <= L[1] && z >= L[2] && z <= L[3]) return 0.14;
    return 0;
  }
  const PV = (() => { const p = U.pentagon; return Array.from({ length: 5 }, (_, k) => [p.x + p.R * Math.cos(p.rot + 2 * Math.PI * k / 5), p.z + p.R * Math.sin(p.rot + 2 * Math.PI * k / 5)]); })();
  function inPentagon(x, z, pad = 0) { // 볼록 오각형 안쪽 판정 (pad만큼 바깥까지)
    const p = U.pentagon; if (Math.hypot(x - p.x, z - p.z) > p.R + pad + 1) return false;
    for (let k = 0; k < 5; k++) { const [ax, az] = PV[k], [bx, bz] = PV[(k + 1) % 5]; const ex = bx - ax, ez = bz - az, L = Math.hypot(ex, ez); const nx = ez / L, nz = -ex / L; const cx = p.x - ax, cz = p.z - az; const sgn = Math.sign(nx * cx + nz * cz); if (sgn * (nx * (x - ax) + nz * (z - az)) < -pad) return false; }
    return true;
  }
  { // 섬 둘레 나무 (펜타곤 · 주차장 피해서)
    const I = U.island, P = U.parking;
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + 0.05, rr = I.r - 9 - (k % 3) * 4; const x = I.x + Math.cos(a) * rr, z = I.z + Math.sin(a) * rr; if (inPentagon(x, z, 7)) continue; { const [bs, bu] = brUV(x, z); if (bs > -2 && bs < PBR.L + 3 && Math.abs(bu) < 8) continue; if (nearWalk(x, z, 7)) continue; } if (x > P[0] - 5 && x < P[1] + 5 && z > P[2] - 5 && z < P[3] + 5) continue; U.trees.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, 8]); }
  }
  function blocked(x, z, y, forCam = false) {
    if (MH?.inHall) return MH.blocked(x, z, y, forCam);
    if (usgAt(x, z)) return usgBlocked(x - USG.x, z - USG.z, y, forCam, R);
    { const af = arcAt(x, z); if (af) { const f = ARC.floors[af - 1], lx = x - f.x, lz = z - f.z; // 지하 기록관: 카메라는 장 위(3.95m)로는 넘어감
      return forCam ? y > ARC.H - 0.3 || (!arcWalk(af, lx, lz, 0.2) && !(y > 3.95 && Math.abs(lx) < ARC.W / 2 - 0.3 && Math.abs(lz) < ARC.D / 2 - 0.3)) : !arcWalk(af, lx, lz, R); } } // R: 아래 const r 보다 먼저라 r 을 쓰면 오류(지하에서 못 움직이던 원인)
    if (MH?.outBlocked(x, z, forCam ? 0.1 : R)) return true; // 바깥 금빛 대문 기둥
    if (!forCam && AX && plazaExpBlocked(x, z, R)) return true; // (2026-12-26) 광장 체험: 바구니 · 골대 · 주크박스 · 가판대 · 흔들의자 · 스노볼 · 회전목마
    if (!forCam && UX && usaExpBlocked(x, z, R)) return true; // (2026-12-22) 체험: 촛불 받침 · 리본 나무 울타리 · 소원 벽
    const r = forCam ? 0.2 : R, B = U.bounds; // 카메라 반지름 0.06 → 0.2: 근평면(0.2m)이 벽을 뚫고 벽 속이 보이던 것 줄임 (2026-12-15)
    if (inPH(x, z) && z - PHL.z > PH_DIM.zEnd) { // 실내 입구 밖 = 바깥 정문 앞
      if (Math.abs(x - PHL.x) > PG_HW - r || (forCam && y > PG_H - 0.2)) return true;
      const [ox, oz] = pgOut(x, z); return blocked(ox, oz, y, forCam);
    }
    if (!inPH(x, z)) { const [a, b] = pgAB(x, z); if (b > -0.25 - r && b < 14 && Math.abs(a) < 7) { // 정문: 문 틀 옆은 막고, 문 안쪽은 실내 회랑으로
      if (b > 0) { const [ix, iz] = pgIn(x, z); return blocked(ix, iz, y, forCam); } // 문 안쪽 = 실내 회랑 벽 기준 (비스듬히 들어가도 걸리지 않음)
      if (Math.abs(a) > PG_HW - r || (forCam && y > PG_H - 0.2)) return true;
    } }
    if (inPH(x, z)) return forCam ? !phRoom(x - PHL.x, z - PHL.z, 0.2) || y > PH_DIM.ch - 0.3 && Math.abs(x - PHL.x) < 5 && z - PHL.z > PH_DIM.cz + PH_DIM.a : !phWalk(x - PHL.x, z - PHL.z, r);
    { // 다리: 가운데는 걸을 수 있고, 난간 · 기둥은 막힘. 카메라는 다리 옆 바다 위도 허용
      const [s, u] = brUV(x, z), au = Math.abs(u);
      if (s > -2.2 && s < PBR.L1 + 0.6) {
        if (au < PBR.W / 2 - 0.55 - r) return false;
        if (forCam) { if (s > -0.5 && au < PBR.W / 2 + 5) return y < brDeck(s) - 0.3; }
        else if (s > -0.6 && au < PBR.W / 2 + 0.45 + r) return true;
      }
      if (!forCam) for (const [px, pz] of BR_POSTS) if (Math.hypot(x - px, z - pz) < 0.5 + r) return true;
    }
    const I = U.island, inEast = Math.hypot(x - I.x, z - I.z) < I.r - 1 - r;
    if (!inEast && (x < B.x0 + (forCam ? -1 : 0) || x > B.x1 + (forCam ? 1 : 0) || z < B.z0 || z > B.z1)) return !forCam || x < B.x0 - 1.5 || z > B.z1 + 1.5;
    if (inPentagon(x, z, forCam ? 0 : r + 0.2)) return !forCam || y < U.pentagon.h + 0.8;
    const N = U.neCluster; if (inRect(x, z, r, N.x0, N.x1, N.z0, N.z1)) return true;
    // 백악관: 바깥벽 안쪽은 홀 · 문 통로만
    if (inRect(x, z, r, F.x0, F.x1, F.zB, F.zF)) {
      if (inHall(x, z, r) && (!forCam || Math.abs(x) < H.x1 - 0.45)) { // 카메라: 동·서쪽 벽은 창틀 · 벽기둥이 0.4~0.6m 튀어나와 있어 0.45m 띄움 (2026-12-15)
        if (inRect(x, z, r, U.stairs[0], U.stairs[1], U.stairs[2], U.stairs[3])) { // (2026-12-25) 계단 가운데로 올라가 꼭대기 문 → 전시관. 양옆 난간 벽은 막음
          if (forCam) { if (Math.abs(x) > 4.3 || (z < U.stairs[3] && y < whStairY(z) + 0.2)) return true; }
          else if (Math.abs(x) > 4.0 - r) return true;
        }
        if (!forCam) for (const b of hallRects) if (inRect(x, z, r, b[0], b[1], b[2], b[3])) return true;
        return false;
      }
      for (const [a, b] of U.openings) if (x > a + r && x < b - r && z > F.zF - F.t - r - 0.15 && z < F.zF + r + 0.2) return false;
      return true;
    }
    if (forCam && y > wy(11.4) && Math.abs(x) < wx(6.8) && z > -18.8 && z < wz(-11.4)) return true; // 포르티코 지붕
    for (const [cx, cz] of U.porticoCols) if (Math.hypot(x - cx, z - cz) < 0.5 * WS + r) return true;
    if (forCam) return false;
    for (const b of U.beds) if (inRect(x, z, r, b[0] - 0.25, b[1] + 0.25, b[2] - 0.25, b[3] + 0.25)) return true;
    if (Math.hypot(x - U.fountain.x, z - U.fountain.z) < U.fountain.r + r) return true;
    for (const [lx, lz] of U.lamps) if (Math.hypot(x - lx, z - lz) < 0.25 + r) return true;
    for (const [bx, bz, rot] of U.benches) { const w = rot ? 0.3 : 1.0, d = rot ? 1.0 : 0.3; if (inRect(x, z, r, bx - w, bx + w, bz - d, bz + d)) return true; }
    for (const [tx, tz] of U.trees) if (Math.hypot(x - tx, z - tz) < 0.55 + r) return true;
    return false;
  }
  function tryMove(nx, nz) {
    const gy = surfaceAt(nx, nz);
    if (gy - player.y > 0.48) return false;
    if (blocked(nx, nz, player.y)) return false;
    player.x = nx; player.z = nz; return true;
  }

  // ---------- 질감 ----------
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
  const loadTex = (f, rep, srgb = true) => { const t = new T.TextureLoader(LM).load(texUrl(f)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  // 2026-12-22 빌딩 고급화 (태현님 요청 '퀄리티 낮은 건물'): 6m × 7m 한 칸을 되풀이해 같은 창이 줄줄이 켜지고 기둥 · 창틀이 없어 상자로 보였음
  // → 24m × 28m 한 장(창 12열 × 8층): 기둥 · 층 띠 · 창턱 · 창틀 · 창살 · 블라인드 · 커튼, 층마다 켜짐 정도가 다름. 요철은 facadeNormal (6m × 7m, 세 재질 공용)
  const rndF = (() => { let s = 20261222; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(); // 빌딩 무늬 전용 (공용 rnd 순서는 예전 그대로)
  function facadeTex(st) {
    for (let i = 0; i < 6; i++) rnd(); for (let i = 0; i < 6; i++) if (rnd() < st.lit) { rnd(); rnd(); } // 옛 무늬가 쓰던 만큼 공용 rnd를 넘겨 뒤에 오는 배치가 안 바뀌게
    const S = mob4() ? 512 : 1024, k = S / 1024, cw = S / 12, fh = S / 8, pw = cw * 0.18, sb = fh * 0.17, sl = fh * 0.05;
    const cells = [];
    for (let f = 0; f < 8; f++) { const pf = rndF() < 0.5 ? st.lit * 1.7 : st.lit * 0.45; for (let c = 0; c < 12; c++) cells.push({ f, c, on: rndF() < pf, tone: rndF(), blind: rndF() < 0.45 ? 0.12 + rndF() * 0.55 : 0, curt: rndF() < 0.22, refl: rndF() }); }
    const litCol = (t, a) => (t < 0.55 ? `rgba(255,${196 + (t * 40 | 0)},${120 + (t * 60 | 0)},${a})` : t < 0.85 ? `rgba(255,236,${196 + (t * 20 | 0)},${a})` : `rgba(206,226,255,${a})`);
    const draw = (g, w, h, emis) => {
      g.fillStyle = emis ? '#000' : st.wall; g.fillRect(0, 0, w, h);
      if (!emis) {
        for (let i = 0; i < 9000 * k; i++) { g.fillStyle = rndF() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; g.fillRect(rndF() * w, rndF() * h, (2 + rndF() * 7) * k, (1 + rndF() * 2) * k); } // 돌 · 벽돌 결
        for (let f = 0; f < 8; f++) { const y = f * fh; g.fillStyle = st.band; g.fillRect(0, y, w, sb); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, y, w, 2 * k); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + sb - 3 * k, w, 3 * k); g.fillStyle = st.pier; g.fillRect(0, y + fh - sl, w, sl); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y + fh - sl, w, 2 * k); }
        for (let c = 0; c < 12; c++) { const x = c * cw; g.fillStyle = st.pier; g.fillRect(x, 0, pw, h); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, 0, 2 * k, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + pw - 2 * k, 0, 2 * k, h); }
      }
      for (const q of cells) {
        const x = q.c * cw + pw, y = q.f * fh + sb, ww = cw - pw, hh = fh - sb - sl;
        g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip();
        if (!emis) { const gr = g.createLinearGradient(x, y, x + ww * 0.6, y + hh); gr.addColorStop(0, st.glass[0]); gr.addColorStop(1, st.glass[1]); g.fillStyle = gr; g.fillRect(x, y, ww, hh); g.fillStyle = `rgba(255,255,255,${0.05 + q.refl * 0.08})`; g.beginPath(); g.moveTo(x + ww * q.refl, y); g.lineTo(x + ww * (q.refl + 0.25), y); g.lineTo(x + ww * (q.refl - 0.15), y + hh); g.lineTo(x + ww * (q.refl - 0.4), y + hh); g.fill(); }
        if (q.on) { const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, litCol(q.tone, emis ? 1 : 0.85)); gr.addColorStop(1, litCol(q.tone, emis ? 0.45 : 0.5)); g.fillStyle = gr; g.fillRect(x, y, ww, hh); }
        if (q.blind) { const bh = hh * q.blind; g.fillStyle = q.on ? (emis ? 'rgb(150,120,80)' : 'rgba(235,220,190,.95)') : (emis ? '#000' : 'rgba(150,150,140,.85)'); g.fillRect(x, y, ww, bh); g.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = y + 3 * k; yy < y + bh; yy += 4 * k) g.fillRect(x, yy, ww, k); }
        if (q.curt) { g.fillStyle = emis ? (q.on ? 'rgb(90,50,30)' : '#000') : 'rgba(110,60,50,.75)'; g.fillRect(x, y, ww * 0.2, hh); g.fillRect(x + ww * 0.8, y, ww * 0.2, hh); }
        g.restore();
        g.fillStyle = emis ? '#000' : st.frame; // 창틀 · 가운데 창살 · 가로 창살
        g.fillRect(x, y, ww, 3 * k); g.fillRect(x, y + hh - 3 * k, ww, 3 * k); g.fillRect(x, y, 3 * k, hh); g.fillRect(x + ww - 3 * k, y, 3 * k, hh); g.fillRect(x + ww / 2 - 1.5 * k, y, 3 * k, hh); g.fillRect(x, y + hh * 0.28, ww, 2.5 * k);
      }
    };
    const map = canvasTex(S, S, (g, w, h) => draw(g, w, h, false), 1 / 24, 1 / 28);
    const em = canvasTex(S, S, (g, w, h) => draw(g, w, h, true), 1 / 24, 1 / 28);
    return { map, em };
  }
  function facadeNormal() { // 6m × 7m (창 3열 × 2층, facadeTex 칸과 같은 비율): 창은 안으로 들어가고 기둥은 밖으로
    const S = 256, cw = S / 3, fh = S / 2, pw = cw * 0.18, sb = fh * 0.17, sl = fh * 0.05, r = 5;
    const t = canvasTex(S, S, (g) => {
      g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, S, S);
      const b = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      for (let f = 0; f < 2; f++) for (let c = 0; c < 3; c++) {
        const x = c * cw + pw, y = f * fh + sb, ww = cw - pw, hh = fh - sb - sl;
        b(x, y, r, hh, 'rgb(210,128,200)'); b(x + ww - r, y, r, hh, 'rgb(46,128,200)'); b(x, y, ww, r, 'rgb(128,46,200)'); b(x, y + hh - r, ww, r, 'rgb(128,210,200)');
        b(c * cw, f * fh, 2, fh, 'rgb(46,128,200)'); b(c * cw + pw - 2, f * fh, 2, fh, 'rgb(210,128,200)');
      }
    }, 1 / 6, 1 / 7);
    t.colorSpace = T.NoColorSpace; return t;
  }
  // 1층 가게 16m × 3.7m (가게 4칸): 간판 띠는 색만 (글자 · 상표 없음), 문 · 선반 · 닫힌 가게 셔터
  function shopTex() {
    const W = mob4() ? 512 : 1024, H = W / 4, k = W / 1024, sw = W / 4;
    const shops = [0, 1, 2, 3].map(() => ({ open: rndF() < 0.82, sign: ['#1f4d3a', '#6b1f2a', '#1d2b55', '#141414', '#5a3a1a', '#2f4f5f'][rndF() * 6 | 0], door: rndF() < 0.5 ? 0.1 : 0.68, warm: rndF() < 0.6, items: [0.35, 0.62].map(() => Array.from({ length: 9 }, () => [8 + rndF() * 12, rndF() * 360 | 0])) }));
    const draw = (g, w, h, emis) => {
      g.fillStyle = emis ? '#000' : '#26221e'; g.fillRect(0, 0, w, h);
      shops.forEach((s, i) => {
        const x0 = i * sw, gx = x0 + 10 * k, gy = 52 * k, gw = sw - 20 * k, gh = h - gy - 22 * k;
        if (!emis) { g.fillStyle = s.sign; g.fillRect(x0 + 6 * k, 8 * k, sw - 12 * k, 34 * k); g.fillStyle = '#c9a45a'; g.fillRect(x0 + 6 * k, 8 * k, sw - 12 * k, 2 * k); g.fillRect(x0 + 6 * k, 40 * k, sw - 12 * k, 2 * k); g.fillStyle = '#4a4642'; g.fillRect(x0, h - 22 * k, sw, 22 * k); }
        else { const gr = g.createLinearGradient(0, 8 * k, 0, 42 * k); gr.addColorStop(0, 'rgba(255,220,160,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x0 + 6 * k, 8 * k, sw - 12 * k, 34 * k); }
        if (s.open) {
          const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, s.warm ? '#ffe2b0' : '#f4f1ea'); gr.addColorStop(1, s.warm ? '#c98a4a' : '#a9a49a'); g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
          s.items.forEach((row, ri) => { const fy = gy + gh * [0.35, 0.62][ri]; g.fillStyle = emis ? 'rgba(0,0,0,.55)' : 'rgba(60,40,25,.7)'; g.fillRect(gx + 8 * k, fy, gw - 16 * k, 3 * k); row.forEach(([ih, hue], j) => { g.fillStyle = `hsla(${hue},45%,${emis ? 30 : 55}%,.9)`; g.fillRect(gx + 12 * k + j * (gw - 24 * k) / 9, fy - ih * k, (gw - 40 * k) / 12, ih * k); }); });
        } else if (!emis) { g.fillStyle = '#6e6c68'; g.fillRect(gx, gy, gw, gh); g.fillStyle = 'rgba(0,0,0,.3)'; for (let y = gy + 4 * k; y < gy + gh; y += 6 * k) g.fillRect(gx, y, gw, 1.5 * k); }
        const dx = gx + gw * s.door; // 문 (어두운 유리 + 손잡이)
        g.fillStyle = emis ? 'rgba(0,0,0,.6)' : 'rgba(30,28,26,.75)'; g.fillRect(dx, gy + 6 * k, gw * 0.2, gh - 6 * k); if (!emis) { g.fillStyle = '#c9a45a'; g.fillRect(dx + gw * 0.16, gy + gh * 0.45, 2 * k, gh * 0.2); }
        g.fillStyle = emis ? '#000' : '#1b1815'; for (const f of [0, 1 / 3, 2 / 3, 1]) g.fillRect(gx + gw * f - 2 * k, gy, 4 * k, gh); g.fillRect(gx, gy, gw, 4 * k);
      });
    };
    return { map: canvasTex(W, H, (g, w, h) => draw(g, w, h, false)), em: canvasTex(W, H, (g, w, h) => draw(g, w, h, true)) };
  }
  // 2026-12-22: 빌딩 맨 아래가 어두운 4.2m 띠뿐이라 걸을 때 상자로 보였음 → 땅에 닿은 벽마다 0.16m 앞에 가게 판 (한 메시 · 그리기 1)
  function storefronts(root) {
    const P = [], N = [], UV = [];
    root.traverse((o) => {
      if (!(o.isMesh && /T4_towers_[134]/.test(o.name))) return;
      const p = o.geometry.attributes.position, nr = o.geometry.attributes.normal, ix = o.geometry.index.array;
      for (let t = 0; t + 5 < ix.length; t += 6) { // 벽 한 면 = 삼각형 2개 (Blender 내보내기 순서)
        const a = [...new Set(ix.slice(t, t + 6))]; if (a.length !== 4) continue;
        const nx = nr.getX(a[0]), nz = nr.getZ(a[0]); if (Math.abs(nr.getY(a[0])) > 0.1 || Math.min(...a.map((i) => p.getY(i))) > 0.05) continue;
        const ex = [nz, -nx], s = a.map((i) => p.getX(i) * ex[0] + p.getZ(i) * ex[1]), s0 = Math.min(...s) + 0.3, s1 = Math.max(...s) - 0.3; if (s1 - s0 < 3) continue;
        const d = p.getX(a[0]) * nx + p.getZ(a[0]) * nz + 0.16, u0 = (rndF() * 4 | 0) / 4, u1 = u0 + (s1 - s0) / 16;
        const v = (q, y) => P.push(ex[0] * q + nx * d, y, ex[1] * q + nz * d);
        v(s0, 0.25); v(s1, 0.25); v(s1, 3.95); v(s0, 0.25); v(s1, 3.95); v(s0, 3.95);
        for (let i = 0; i < 6; i++) N.push(nx, 0, nz);
        UV.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1);
      }
    });
    if (!P.length) return;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
    const st = shopTex(), m = new T.Mesh(g, new T.MeshStandardMaterial({ map: st.map, emissiveMap: st.em, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.35, metalness: 0.2 }));
    m.name = 't4-storefronts'; m.receiveShadow = true; root.add(m);
  }
  function marbleTex() {
    return canvasTex(512, 512, (g, w, h) => {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4dc' : '#f7f4ee'; g.fillRect(i * 256, j * 256, 256, 256); }
      g.strokeStyle = 'rgba(150,140,130,.18)'; g.lineWidth = 1.2;
      for (let k = 0; k < 26; k++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd() - 0.5) * 90; y += rnd() * 60; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(190,160,100,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256);
    }, 1 / 2.4, 1 / 2.4);
  }
  function coffer() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e7dcc4'; g.fillRect(28, 28, 200, 200); g.fillStyle = '#f9f5ec'; g.fillRect(48, 48, 160, 160);
      g.strokeStyle = '#c9a14a'; g.lineWidth = 4; g.strokeRect(48, 48, 160, 160);
      g.fillStyle = '#d8b25c'; g.beginPath(); g.arc(128, 128, 18, 0, Math.PI * 2); g.fill();
    }, 1 / 3, 1 / 3);
  }
  function noiseTex(c1, c2, n = 2600, rep = 1 / 6) {
    return canvasTex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = c2; g.globalAlpha = rnd() * 0.25; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); } g.globalAlpha = 1; }, rep, rep);
  }
  function stoneTex() { // 밝은 화강암 판석 (4m 한 장 = 1m 돌 4×4, 엇갈려 깔기)
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#b9b3aa'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
        const x = c * 128 + (r % 2 ? 64 : 0), y = r * 64; const l = 82 + rnd() * 9, hue = 30 + rnd() * 12, sat = 8 + rnd() * 6;
        for (const dx of [0, -512]) { g.fillStyle = `hsl(${hue},${sat}%,${l}%)`; g.fillRect(x + dx + 2, y + 2, 124, 60); }
      }
      for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(90,85,80,.10)' : 'rgba(255,255,255,.12)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    }, 1 / 8, 1 / 8);
  }
  const M = {};
  function materials() {
    const std = (o) => new T.MeshStandardMaterial(o);
    const gr = loadTex('grass-color.jpg', 1 / 3), grN = loadTex('grass-normal.jpg', 1 / 3, false);
    const pentTex = (() => { // 석회암 벽 + 층마다 창 2개 (가로 4m × 한 층 2.6m)
      const draw = (g, w, h, emis) => { g.fillStyle = emis ? '#3a3732' : '#e6e1d5'; g.fillRect(0, 0, w, h); for (const x of [36, 156]) { if (emis) { if (rnd() < 0.18) { g.fillStyle = '#ffd9a0'; g.fillRect(x, 50, 64, 120); } continue; } const gr = g.createLinearGradient(0, 50, 0, 170); gr.addColorStop(0, '#5d6a7a'); gr.addColorStop(1, '#9aaabd'); g.fillStyle = gr; g.fillRect(x, 50, 64, 120); g.fillStyle = '#efeae0'; g.fillRect(x - 4, 172, 72, 8); } g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, w, 6); };
      return { map: canvasTex(256, 256, (g, w, h) => draw(g, w, h, false), 1 / 4, 1 / 2.6), em: canvasTex(1024, 768, (g) => { g.fillStyle = '#1e1c19'; g.fillRect(0, 0, 1024, 768); const cols = ['#ffd9a0', '#ffe8c0', '#fff2dc', '#ffc880']; for (let cy = 0; cy < 3; cy++) for (let cx = 0; cx < 4; cx++) for (const x of [36, 156]) { if (rnd() < 0.55) { g.fillStyle = cols[(rnd() * 4) | 0]; g.globalAlpha = 0.55 + rnd() * 0.45; g.fillRect(cx * 256 + x, cy * 256 + 50, 64, 120); g.globalAlpha = 1; } } }, 1 / 16, 1 / 7.8) };
    })();
    // 펜타곤 지붕: 6m 한 장에 금속 판 8줄(이음매 빛 · 그늘) + 빗물 얼룩. 전용 난수라 다른 무늬 · 배치는 그대로 (2026-12-22)
    const pentRoofTex = () => { let s = 7741; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); return canvasTex(256, 256, (g, w, h) => {
      for (let x = 0; x < w; x += 32) { const v = 84 + ((r() * 24) | 0); g.fillStyle = `rgb(${v},${v + 5},${v + 13})`; g.fillRect(x, 0, 32, h); g.fillStyle = 'rgba(255,255,255,.24)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(x + 29, 0, 3, h); }
      for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 2 + r() * 8); }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, w, 3); }, 1 / 6, 1 / 6); };
    const fa = facadeTex({ wall: '#4b5260', pier: '#79818d', band: '#59606c', frame: '#a9b0b8', glass: ['#1e2c40', '#6d86a5'], lit: 0.28 }), // 유리 · 금속 (현대)
      fb = facadeTex({ wall: '#6a4a3a', pier: '#74503e', band: '#b8ab92', frame: '#d9d0bd', glass: ['#232a33', '#56657a'], lit: 0.36 }), // 벽돌 + 석회암 띠 (전쟁 전)
      fc = facadeTex({ wall: '#8a8a8e', pier: '#a3a19c', band: '#7c7b7d', frame: '#3a3d42', glass: ['#2b3846', '#8aa0b6'], lit: 0.22 }), // 석회암
      fN = facadeNormal(), fNs = new T.Vector2(0.9, 0.9);
    Object.assign(M, {
      M_paving: std({ map: stoneTex(), roughness: 0.85 }),
      M_grass: std({ map: gr, normalMap: grN, color: 0xb8d48a, roughness: 1, emissive: 0xffffff, emissiveMap: gr, emissiveIntensity: 0.2 }),
      M_asphalt: std({ map: noiseTex('#2a2a2d', '#6a6a70'), roughness: 0.95 }),
      M_curb: std({ color: 0xcfc8bd, roughness: 0.85, emissive: 0x6a6458, emissiveIntensity: 0.35 }),
      M_soil: std({ map: noiseTex('#4a3524', '#2a1c10', 1800, 1 / 2), roughness: 1 }),
      M_wh_white: std({ color: 0xffffff, roughness: 0.8, emissive: 0xfff6e8, emissiveIntensity: 0.3 }),
      M_wh_trim: std({ color: 0xffffff, roughness: 0.65, emissive: 0xfff6e8, emissiveIntensity: 0.36 }),
      M_win: std({ color: 0x2f3746, roughness: 0.18, metalness: 0.4, emissive: 0xffc890, emissiveIntensity: 0.9 }),
      // 2026-12-09 실내 고급화: 실크 다마스크 벽지 · 흑백 체크 대리석 바닥(Poly Haven CC0 floor_tiles_06) · 다마스크 레드 카펫(velour_velvet 결)
      M_int_wall: (() => { const t = artTex('wh-silk-d.jpg', true, 0.8), n = artTex('wh-silk-n.jpg', false, 2.2); return std({ map: t, normalMap: n, normalScale: new T.Vector2(0.35, 0.35), color: 0xfff8f0, roughness: 0.55, emissive: 0xfff2dc, emissiveMap: t, emissiveIntensity: 0.1 }); })(),
      M_int_floor: (() => { const t = artTex('wh-floor-d.jpg', true, 0.27), n = artTex('wh-floor-n.jpg', false, 0.27), r = artTex('wh-floor-r.jpg', false, 0.27); return std({ map: t, normalMap: n, roughnessMap: r, roughness: 0.42, metalness: 0.0, envMapIntensity: 1.3 }); })(),
      M_carpet: (() => { const t = artTex('wh-carpet-d.jpg', true, 0.45), n = artTex('wh-velvet-n.jpg', false, 3); return std({ map: t, normalMap: n, normalScale: new T.Vector2(0.6, 0.6), color: 0xffffff, roughness: 0.95, emissive: 0x3a0610, emissiveMap: t, emissiveIntensity: 0.25 }); })(),
      M_gold: std({ color: 0xd4ab52, roughness: 0.32, metalness: 0.85 }),
      M_ceiling: std({ map: coffer(), roughness: 0.9, side: T.DoubleSide }),
      M_tower_a: std({ map: fa.map, emissiveMap: fa.em, normalMap: fN, normalScale: fNs, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.45, metalness: 0.25 }),
      M_tower_b: std({ map: fb.map, emissiveMap: fb.em, normalMap: fN, normalScale: fNs, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.7 }),
      M_tower_c: std({ map: fc.map, emissiveMap: fc.em, normalMap: fN, normalScale: fNs, emissive: 0xffffff, emissiveIntensity: 1.15, roughness: 0.5, metalness: 0.2 }),
      M_tower_roof: std({ color: 0x2b2c31, roughness: 0.8 }),
      M_bridge: std({ color: 0xc4462b, roughness: 0.6, metalness: 0.2, emissive: 0xc4462b, emissiveIntensity: 0.28 }),
      M_conc: std({ color: 0x9c968c, roughness: 0.9 }),
      M_rail: std({ color: 0x18191c, roughness: 0.5, metalness: 0.6 }),
      M_island: std({ color: 0x9a948a, roughness: 0.9 }),
      M_hill: std({ map: noiseTex('#5b6a38', '#2f3a1a', 3000, 1 / 20), roughness: 1 }),
      M_paint: std({ color: 0xf2f2ea, roughness: 0.8 }),
      M_lamp: std({ color: 0x1b1c20, roughness: 0.5, metalness: 0.6 }),
      M_shelf: std({ color: 0xfbf8f1, roughness: 0.7 }),
      M_wood: std({ color: 0x5a3a20, roughness: 0.6 }),
      M_marble: std({ map: marbleTex(), color: 0xffffff, roughness: 0.3 }),
      M_bench: std({ color: 0x7a5232, roughness: 0.8 }),
      // 2026-12-22 그래픽 고급화: 안뜰 쪽 벽도 바깥벽과 같은 석회암 + 창 무늬(같은 그림 공유, UV 는 1m 단위), 지붕은 금속 이음매 슬레이트 판
      M_pent_k: std({ map: pentTex.map, emissiveMap: pentTex.em, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.8, color: 0xf2ede2 }),
      M_pentw1: std({ color: 0x2a2218, roughness: 0.4, emissive: 0xffd49a, emissiveIntensity: 1.15 }),
      M_pentw0: std({ color: 0x1b2130, roughness: 0.2, metalness: 0.4, emissive: 0x3a4a66, emissiveIntensity: 0.2 }),
      M_pent: std({ map: pentTex.map, emissiveMap: pentTex.em, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.75, color: 0xffffff }),
      M_pent_roof: std({ map: pentRoofTex(), roughness: 0.55, metalness: 0.35, emissive: 0x14161a, emissiveIntensity: 0.6 }),
      M_pent_trim: std({ color: 0xe9e5dc, roughness: 0.7 }),
    });
  }

  // ---------- 하늘 · 바다 ----------
  // 밤하늘 (2026-12-11 · 실사): Poly Haven 'Qwantani Night (Pure Sky)' CC0 실제 은하수 사진 (중국 테마는 NASA 별 지도 + 보름달 → 여기는 사진 하늘 + 초승달)
  // 위쪽 반구만 잘라 4k 띠(-3°~90°) + 천정 원판. 지평선은 도시 불빛에 물든 빛, 달은 NASA LRO 지도에 햇빛 방향을 줘서 초승달 + 지구조
  const USA_MOON = new T.Vector3(0.30, 0.46, -0.84).normalize();
  const skyU = { gain: null, rot: null };
  function sky() {
    const lowRes = mob4() || Math.min(screen.width || 9999, screen.height || 9999) < 700;
    const ld = (f) => { const tx = new T.TextureLoader(LM).load((globalThis.__glbMap || {})[f] || `${assetBase}theme4/sky/${f}?v=1`); tx.colorSpace = T.SRGBColorSpace; return tx; };
    const st = ld(lowRes ? 'usa-sky-2k.jpg' : 'usa-sky-4k.jpg'); st.generateMipmaps = true; st.minFilter = T.LinearMipmapLinearFilter; st.magFilter = T.LinearFilter; st.wrapS = T.RepeatWrapping; st.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
    const pc = ld('usa-sky-pole.jpg'); pc.anisotropy = st.anisotropy;
    const mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { stars: { value: st }, pole: { value: pc }, moonDir: { value: USA_MOON }, gain: { value: lowRes ? 0.62 : 0.55 }, rot: { value: 2.35 }, capR: { value: 32 * Math.PI / 180 }, fogC: { value: new T.Color(0x161b38) }, hzF: { value: 1.9 }, warmA: { value: 0.22 }, fogA: { value: 0.55 }, tint: { value: new T.Vector3(0.80, 0.91, 1.16) } },
      vertexShader: 'varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform sampler2D stars,pole;uniform vec3 moonDir,fogC;uniform float gain,rot,capR,hzF,warmA,fogA;uniform vec3 tint;varying vec3 vDir;
        void main(){vec3 d=normalize(vDir);float h=d.y;
          float cr=cos(rot),sr=sin(rot);vec3 c=vec3(d.x*cr-d.z*sr,d.y,d.x*sr+d.z*cr);
          float el=asin(clamp(c.y,-1.,1.));
          vec2 uv=vec2(atan(c.z,c.x)*.1591549+.5,clamp((el+.05236)/1.62316,0.,1.));
          vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
          vec3 s=textureGrad(stars,uv,gx,gy).rgb;
          float pw=smoothstep(cos(capR*.94),cos(capR*.8),c.y);
          if(pw>0.){float cl0=acos(clamp(c.y,-1.,1.));float az=atan(c.z,c.x);vec2 pu=.5+cl0/capR*.5*vec2(cos(az),sin(az));s=mix(s,texture2D(pole,pu).rgb,pw);}
          // 사진 하늘 → 밤 노출: 하늘빛 바닥을 눌러 어둡게, 별 · 은하수는 살림
          float hz=smoothstep(.0,.35,h);
          vec3 bg=vec3(.115,.105,.11)*mix(hzF,.92,hz);
          vec3 col=max(s-bg,0.)*gain*mix(.55,1.,hz)+s*s*.035;
          // 지평선 쪽 사진의 붉은 대기광은 채도를 빼서 회청색 도시 불빛으로
          col=mix(vec3(dot(col,vec3(.3,.55,.15))),col,mix(.25,1.,smoothstep(.0,.3,h)));col*=tint;
          // 지평선 · 도시 불빛 (워싱턴의 밝은 밤 · 안개색과 이어짐)
          vec3 fl=vec3(fogC);
          col+=vec3(.15,.10,.085)*exp(-max(h,0.)*20.)*warmA+fl*exp(-max(h,0.)*6.)*fogA;
          // 달무리
          float md=max(dot(d,moonDir),0.);
          col+=vec3(.42,.5,.7)*(pow(md,300.)*.16+pow(md,30.)*.03+pow(md,8.)*.02);
          if(h<0.)col=mix(col,fl*.9,clamp(-h*8.,0.,1.));
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    skyU.gain = mat.uniforms.gain; skyU.rot = mat.uniforms.rot; skyU.mat = mat;
    const s = new T.Mesh(new T.SphereGeometry(1400, 48, 24), mat); s.renderOrder = -10; s.frustumCulled = false; s.name = 't4-sky';
    s.onBeforeRender = (r, sc, cam) => { s.position.copy(cam.position); s.updateMatrixWorld(); };
    scene.add(s);
    // 초승달: NASA LRO LROC 색 지도(테마5 파일 재사용), 해는 달 뒤쪽 옆에서 → 오른쪽 아래가 밝은 가는 초승달, 어두운 쪽은 지구조로 아주 희미하게
    const side = new T.Vector3().crossVectors(USA_MOON, new T.Vector3(0, 1, 0)).normalize().multiplyScalar(-1).addScaledVector(new T.Vector3(0, -1, 0), 0.9);
    side.addScaledVector(USA_MOON, -side.dot(USA_MOON)).normalize();
    // 해는 지평선 아래 → 아래쪽이 밝은 초승달 (약 25% 밝음)
    const sunL = new T.Vector3().copy(USA_MOON).multiplyScalar(0.5).addScaledVector(side, 0.866).normalize();
    const mtx = new T.TextureLoader(LM).load((globalThis.__glbMap || {})['moon-lroc-1k.jpg'] || `${assetBase}theme5/moon-lroc-1k.jpg?v=1`); mtx.colorSpace = T.SRGBColorSpace;
    const mm = new T.Mesh(new T.SphereGeometry(26, 40, 20), new T.ShaderMaterial({ fog: false, depthWrite: false,
      uniforms: { map: { value: mtx }, sunL: { value: sunL } },
      vertexShader: 'varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}',
      fragmentShader: 'uniform sampler2D map;uniform vec3 sunL;varying vec2 vUv;varying vec3 vN;void main(){vec3 a=texture2D(map,vUv).rgb;float l=dot(normalize(vN),sunL);float lit=smoothstep(-.02,.12,l)*(.55+.45*max(l,0.));vec3 c=a*(lit*2.3+.07)*vec3(1.,.98,.93);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    mm.name = 't4-moon'; mm.renderOrder = -9; mm.frustumCulled = false;
    mm.onBeforeRender = (r, sc, cam) => { mm.position.copy(cam.position).addScaledVector(USA_MOON, 1200); mm.lookAt(cam.position); mm.rotateY(-Math.PI / 2); mm.updateMatrixWorld(); };
    scene.add(mm); skyU.moon = mm;
    if (typeof window !== 'undefined' && /[?&](lhdev|debug)=1\b/.test(location.search)) window.__t4sky = skyU; // (2026-12-25 메모리) 점검 주소에서만: 늘 두면 달 물체가 테마4 전체를 붙잡아 떠난 뒤에도 안 풀림
  }
  function mob4() { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; }
  function bay() {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, res = mob ? 256 : 512;
    const wn = new T.TextureLoader(LM).load(texUrl('waternormals.jpg')); wn.wrapS = wn.wrapT = T.RepeatWrapping;
    const geo = new T.PlaneGeometry(2400, 2400);
    const w = new Water(geo, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: new T.Vector3(0.30, 0.46, -0.84).normalize(), sunColor: 0xb8c8ff, waterColor: 0x0b2026, distortionScale: 1.8, fog: !!scene.fog, alpha: 1.0 });
    { // (2026-12-23 대표 의견: 물이 회색이라 부자연스러움) 원본 Water는 반사에 회색 0.1을 더하고 반사율 바닥이 0.3이라 밤하늘 회갈색을 그대로 비춤 → 실제 물처럼 반사율 바닥 0.04(비스듬히 볼수록 반사), 반사는 바닷물빛으로 살짝 거르고, 정면은 깊은 청록
      const u = w.material.uniforms; u.rf0 = { value: 0.04 }; u.reflTint = { value: new T.Color(0xd8e6ec) }; u.deepColor = { value: new T.Color(0x0a2830) };
      w.material.fragmentShader = 'uniform float rf0;\nuniform vec3 reflTint;\nuniform vec3 deepColor;\n' + w.material.fragmentShader.replace('float rf0 = 0.3;', '').replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( reflectionSample * reflTint + reflectionSample * specularLight )').replace('* waterColor;', '* waterColor + deepColor;');
      if (typeof window !== 'undefined' && window.__t4sky) window.__t4sky.sea = w;
    }    w.material.uniforms.size.value = 0.9; w.rotation.x = -Math.PI / 2; w.position.set(800, -0.9, -200); w.name = 't4-sea';
    { // 바다 반사엔 큰 것(건물 · 다리 · 여신상 · 전광판)만 비춤. 작은 소품 · 글자 · 빛 스프라이트까지 반사 화면에 다시 그려서 바깥 렉의 절반 이상이 바다였음 (다리 위: 973 → 155 호출 중 818이 반사)
      const ob0 = w.onBeforeRender, sph = new T.Sphere(); let detail = [], key = -1;
      const scan = () => { detail = []; scene.traverse((o) => { if (o === w || o.isLight) return; if (o.userData.noReflect) { detail.push(o); return; } if (o.isInstancedMesh) return; if (o.isSprite) { if (o.scale.x < 30) detail.push(o); return; } if (!o.isMesh) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (sph.radius < 3) detail.push(o); }); };
      w.onBeforeRender = function (...a) { if (scene.children.length !== key) { key = scene.children.length; scan(); } const hid = []; for (const o of detail) if (o.visible) { o.visible = false; hid.push(o); } try { ob0.apply(this, a); } finally { for (const o of hid) o.visible = true; } };
    }
    if (mob) { const ob = w.onBeforeRender; let f = 0; w.onBeforeRender = function (...a) { if ((f++ & 1) === 0) ob.apply(this, a); }; }
    scene.add(w); sea = w;
  }

  // ---------- 전광판 (타임스퀘어 느낌, 그림만 · 상표 없음) ----------
  const NEON = ['#ff5fa8', '#5fd6ff', '#ffd45f', '#b98bff', '#6dffb5', '#ff8a5f'];
  function paw(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); g.fill(); for (const [dx, dy] of [[-0.42, -0.2], [-0.15, -0.45], [0.15, -0.45], [0.42, -0.2]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); } }
  function heart(g, x, y, s, col, stroke) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.35, y - s * 0.85, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.35, y - s * 0.85, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); if (stroke) { g.strokeStyle = col; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
  // 2026-12-15 태현님 요청: 다시 미국 국기(성조기)로. 13줄 + 왼쪽 위 파란 칸 + 흰 별 50개(6·5줄 번갈아 9줄)
  function plainFlag(g, w, h) { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } const cw = w * 0.4, ch = h * 7 / 13; g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, cw, ch); for (let r = 0; r < 9; r++) { const n = r % 2 ? 5 : 6; for (let k = 0; k < n; k++) star(g, cw * ((k + (r % 2 ? 1 : 0.5)) / 6), ch * (r + 1) / 10, h * 0.0205, '#ffffff'); } }
  function star(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
  function cat(g, x, y, s, col, stroke) { g.beginPath(); g.moveTo(x - s * 0.3, y + s * 0.5); g.quadraticCurveTo(x - s * 0.45, y - s * 0.05, x - s * 0.22, y - s * 0.25); g.lineTo(x - s * 0.3, y - s * 0.55); g.lineTo(x - s * 0.08, y - s * 0.36); g.lineTo(x + s * 0.08, y - s * 0.36); g.lineTo(x + s * 0.3, y - s * 0.55); g.lineTo(x + s * 0.22, y - s * 0.25); g.quadraticCurveTo(x + s * 0.45, y - s * 0.05, x + s * 0.3, y + s * 0.5); g.closePath(); g.moveTo(x + s * 0.3, y + s * 0.45); g.quadraticCurveTo(x + s * 0.75, y + s * 0.4, x + s * 0.6, y); if (stroke) { g.strokeStyle = col; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
  function dog(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.1, s * 0.5, s * 0.24, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + s * 0.48, y - s * 0.18, s * 0.2, s * 0.17, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + s * 0.38, y - s * 0.24, s * 0.08, s * 0.16, -0.5, 0, Math.PI * 2); g.fill(); for (const dx of [-0.35, -0.15, 0.2, 0.38]) g.fillRect(x + dx * s - s * 0.05, y + s * 0.2, s * 0.1, s * 0.34); g.beginPath(); g.moveTo(x - s * 0.48, y); g.quadraticCurveTo(x - s * 0.75, y - s * 0.2, x - s * 0.7, y - s * 0.4); g.lineWidth = s * 0.07; g.strokeStyle = col; g.stroke(); }
  // 캔버스에 그리는 글자(전광판·표지)는 화면 번역이 못 바꾸므로 여기서 언어별로 고름. 순서: [ko, en, ja, zh-CN, zh-TW, es, fr, de, vi]
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const langIdx = () => { try { const i = LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
const MSGS = [
  ['별이 된 우리 아이를 기억해요', 'Remembering our pets who became stars', '星になったうちの子を想って', '怀念化作星星的毛孩子', '懷念化作星星的毛孩子', 'Recordamos a quienes se volvieron estrellas', 'En souvenir de nos compagnons devenus étoiles', 'Wir erinnern uns an unsere Sterne', 'Nhớ về những bé đã hóa thành sao'],
  ['언제나 사랑해', 'Always loved', 'ずっと大好きだよ', '永远爱你', '永遠愛你', 'Siempre te querremos', 'Toujours aimé', 'Für immer geliebt', 'Mãi yêu thương'],
  ['무지개다리 너머에서 만나요', 'See you over the rainbow bridge', '虹の橋の向こうで会おうね', '彩虹桥那边再见', '彩虹橋那邊再見', 'Nos vemos al otro lado del arcoíris', 'À bientôt de l’autre côté de l’arc-en-ciel', 'Wir sehen uns an der Regenbogenbrücke', 'Hẹn gặp bên kia cầu vồng'],
  ['고마웠어, 내 친구', 'Thank you, my friend', 'ありがとう、ぼくの友だち', '谢谢你，我的朋友', '謝謝你，我的朋友', 'Gracias, amigo mío', 'Merci, mon ami', 'Danke, mein Freund', 'Cảm ơn bạn, người bạn của tôi'],
  ['PetStarway', 'PetStarway', 'PetStarway', 'PetStarway', 'PetStarway', 'PetStarway', 'PetStarway', 'PetStarway', 'PetStarway'],
];
const MSG_PENT = ['🛡️ 펜타곤: 다섯 겹 고리로 된 오각형 건물이에요. 가운데 안뜰에는 작은 정자가 있어요.', '🛡️ The Pentagon: a five-sided building with five rings. A small pavilion sits in the central courtyard.', '🛡️ ペンタゴン:5重の輪でできた五角形の建物です。中庭には小さなあずまやがあります。', '🛡️ 五角大楼：由五圈环形组成的五边形建筑，中央庭院里有一座小亭子。', '🛡️ 五角大廈：由五圈環形組成的五邊形建築，中央庭院裡有一座小亭子。', '🛡️ El Pentágono: un edificio de cinco lados con cinco anillos. En el patio central hay un pequeño pabellón.', '🛡️ Le Pentagone : un bâtiment à cinq côtés et cinq anneaux. Un petit pavillon se trouve dans la cour centrale.', '🛡️ Das Pentagon: ein fünfeckiges Gebäude aus fünf Ringen. Im Innenhof steht ein kleiner Pavillon.', '🛡️ Lầu Năm Góc: tòa nhà năm cạnh gồm năm vòng. Giữa sân trong có một chòi nhỏ.'];
const PH_SIGNS = {
  title: ['🛡️ 펜타곤 별빛 명예의 전당', '🛡️ Pentagon Starlight Hall of Honor', '🛡️ ペンタゴン 星明かりの栄誉の殿堂', '🛡️ 五角大楼星光荣誉殿堂', '🛡️ 五角大廈星光榮譽殿堂', '🛡️ Salón de Honor Luz de Estrellas', '🛡️ Salle d’honneur Lumière d’étoiles', '🛡️ Sternenlicht-Ehrenhalle', '🛡️ Đại sảnh Danh dự Ánh sao'],
  enter: ['🚪 펜타곤 명예의 전당 들어가기', '🚪 Enter the Hall of Honor', '🚪 栄誉の殿堂に入る', '🚪 进入荣誉殿堂', '🚪 進入榮譽殿堂', '🚪 Entrar al Salón de Honor', '🚪 Entrer dans la salle d’honneur', '🚪 Zur Ehrenhalle', '🚪 Vào Đại sảnh Danh dự'],
  col: [(n) => `🕯️ 별빛 봉안당 ${n}관`, (n) => `🕯️ Starlight Columbarium · Hall ${n}`, (n) => `🕯️ 星明かりの納骨堂 第${n}館`, (n) => `🕯️ 星光灵骨堂 第${n}馆`, (n) => `🕯️ 星光靈骨堂 第${n}館`, (n) => `🕯️ Columbario Estelar · Sala ${n}`, (n) => `🕯️ Columbarium étoilé · Salle ${n}`, (n) => `🕯️ Sternenlicht-Kolumbarium · Halle ${n}`, (n) => `🕯️ Nhà lưu tro Ánh sao · Sảnh ${n}`],
  colE: ['🕯️ 동관 별빛 봉안당', '🕯️ East Starlight Columbarium', '🕯️ 東館 星明かりの納骨堂', '🕯️ 东馆星光灵骨堂', '🕯️ 東館星光靈骨堂', '🕯️ Columbario Estelar Este', '🕯️ Columbarium étoilé Est', '🕯️ Sternenlicht-Kolumbarium Ost', '🕯️ Nhà lưu tro Ánh sao Đông'],
  colW: ['🕯️ 서관 별빛 봉안당', '🕯️ West Starlight Columbarium', '🕯️ 西館 星明かりの納骨堂', '🕯️ 西馆星光灵骨堂', '🕯️ 西館星光靈骨堂', '🕯️ Columbario Estelar Oeste', '🕯️ Columbarium étoilé Ouest', '🕯️ Sternenlicht-Kolumbarium West', '🕯️ Nhà lưu tro Ánh sao Tây'],
  exit: ['🚪 펜타곤 광장으로 나가기', '🚪 Back to Pentagon Plaza', '🚪 ペンタゴン広場へ出る', '🚪 返回五角大楼广场', '🚪 返回五角大廈廣場', '🚪 Volver a la Plaza del Pentágono', '🚪 Retour à l’esplanade du Pentagone', '🚪 Zurück zum Pentagon-Platz', '🚪 Ra Quảng trường Lầu Năm Góc'],
};
const MSG_PNICHE = [
  (n) => `🏮 펜타곤 봉안당 ${n.hall}관 ${n.col}열 · ${n.row}단 (${n.id}) · 빈 자리`,
  (n) => `🏮 Pentagon Columbarium · Hall ${n.hall} · Column ${n.col}, Row ${n.row} (${n.id}) · Available`,
  (n) => `🏮 ペンタゴン納骨堂 第${n.hall}館 ${n.col}列・${n.row}段 (${n.id}) · 空いている席`,
  (n) => `🏮 五角大楼灵骨堂 第${n.hall}馆 第${n.col}列 · 第${n.row}层 (${n.id}) · 空位`,
  (n) => `🏮 五角大廈靈骨堂 第${n.hall}館 第${n.col}列 · 第${n.row}層 (${n.id}) · 空位`,
  (n) => `🏮 Columbario del Pentágono · Sala ${n.hall} · columna ${n.col}, fila ${n.row} (${n.id}) · Libre`,
  (n) => `🏮 Columbarium du Pentagone · Salle ${n.hall} · colonne ${n.col}, rang ${n.row} (${n.id}) · Libre`,
  (n) => `🏮 Pentagon-Kolumbarium · Halle ${n.hall} · Spalte ${n.col}, Reihe ${n.row} (${n.id}) · Frei`,
  (n) => `🏮 Nhà lưu tro Lầu Năm Góc · Sảnh ${n.hall} · cột ${n.col}, hàng ${n.row} (${n.id}) · Còn trống`,
];
const MSG_PH_STAR = ['⭐ 영원의 별: 별이 된 아이들의 이름을 밝히는 빛이에요.', '⭐ The Eternal Star: a light that keeps the names of our star pets shining.', '⭐ 永遠の星:星になった子たちの名前を照らす光です。', '⭐ 永恒之星:照亮化作星星的毛孩子们名字的光。', '⭐ 永恆之星:照亮化作星星的毛孩子們名字的光。', '⭐ La Estrella Eterna: una luz que mantiene brillando los nombres de nuestras mascotas.', '⭐ L’Étoile éternelle : une lumière qui fait briller le nom de nos compagnons devenus étoiles.', '⭐ Der Ewige Stern: ein Licht, das die Namen unserer Sternen-Lieblinge leuchten lässt.', '⭐ Ngôi sao vĩnh cửu: ánh sáng giữ cho tên các bé đã thành sao luôn tỏa sáng.'];
const MSG_PH_FRAME = ['🖼️ 명예의 액자: 별이 된 아이들을 기리는 초상 자리예요.', '🖼️ Hall of Honor portrait: a place to honor pets who became stars.', '🖼️ 栄誉の額:星になった子たちをたたえる肖像の場所です。', '🖼️ 荣誉画框:纪念化作星星的毛孩子们的肖像位置。', '🖼️ 榮譽畫框:紀念化作星星的毛孩子們的肖像位置。', '🖼️ Retrato de honor: un lugar para recordar a las mascotas que se volvieron estrellas.', '🖼️ Portrait d’honneur : une place pour honorer les compagnons devenus étoiles.', '🖼️ Ehrenporträt: ein Platz für Lieblinge, die zu Sternen wurden.', '🖼️ Khung danh dự: nơi tôn vinh các bé đã thành sao.'];
const SIGNS = {
  pbridge: ['🌉 펜타곤 별빛 다리', '🌉 Pentagon Starlight Bridge', '🌉 ペンタゴン星明かりの橋', '🌉 五角大楼星光桥', '🌉 五角大廈星光橋', '🌉 Puente Estelar del Pentágono', '🌉 Pont étoilé du Pentagone', '🌉 Pentagon-Sternenlichtbrücke', '🌉 Cầu Ánh sao Lầu Năm Góc'],
  pentagon: ['🛡️ 펜타곤', '🛡️ The Pentagon', '🛡️ ペンタゴン', '🛡️ 五角大楼', '🛡️ 五角大廈', '🛡️ El Pentágono', '🛡️ Le Pentagone', '🛡️ Das Pentagon', '🛡️ Lầu Năm Góc'],
  hall: ['🏛️ 백악관 별빛 기념관', '🏛️ White House Starlight Memorial', '🏛️ ホワイトハウス星明かり記念館', '🏛️ 白宫星光纪念馆', '🏛️ 白宮星光紀念館', '🏛️ Memorial Estelar', '🏛️ Mémorial étoilé', '🏛️ Sternenlicht-Gedenkstätte', '🏛️ Nhà tưởng niệm Ánh sao'],
  desk: ['💁 안내데스크', '💁 Guide Desk', '💁 案内デスク', '💁 服务台', '💁 服務台', '💁 Recepción', '💁 Accueil', '💁 Infoschalter', '💁 Quầy hướng dẫn'],
  altar: ['📖 방명록 · 추모 제단', '📖 Guestbook · Altar', '📖 芳名録・祭壇', '📖 留言簿 · 祭坛', '📖 留言簿 · 祭壇', '📖 Libro · Altar', '📖 Livre d’or · Autel', '📖 Gästebuch · Altar', '📖 Sổ lưu niệm · Bàn thờ'],
  shop: ['🧸 추억 공방', '🧸 Memory Workshop', '🧸 思い出工房', '🧸 回忆工坊', '🧸 回憶工坊', '🧸 Taller de recuerdos', '🧸 Atelier des souvenirs', '🧸 Erinnerungswerkstatt', '🧸 Xưởng kỷ niệm'],
  staffDesk: ['안내 직원', 'Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Accueil', 'Empfang', 'Hướng dẫn'],
  staffShop: ['공방 직원', 'Workshop staff', '工房スタッフ', '工坊店员', '工坊店員', 'Taller', 'Atelier', 'Werkstatt', 'Nhân viên xưởng'],
  liberty: ['🗽 자유의 여신상', '🗽 Statue of Liberty', '🗽 自由の女神像', '🗽 自由女神像', '🗽 自由女神像', '🗽 Estatua de la Libertad', '🗽 Statue de la Liberté', '🗽 Freiheitsstatue', '🗽 Tượng Nữ thần Tự do'],
};
  // ---------- 전광판 = PetStarway 홍보 (2026-12-09 태현님 요청) ----------
  // 72칸 모두 다른 그림 광고 또는 홍보영상(장면 3~5개 + 자막 + 마지막 로고 화면, 캔버스로 재생). 이질감 없게 게임과 같은 토이풍 그림.
  // 그림: assets/theme4/promo (CREDITS.md). 자막은 9개 언어 [ko, en, ja, zh-CN, zh-TW, es, fr, de, vi]
  const PROMO_TXT = {
    brand: ['별이 된 아이를 위한 온라인 추모 공간', 'An online memorial space for pets who became stars', '星になった子のためのオンライン追悼空間', '为化作星星的毛孩子打造的线上纪念空间', '為化作星星的毛孩子打造的線上紀念空間', 'Un espacio de homenaje en línea para mascotas que se volvieron estrellas', 'Un espace de mémoire en ligne pour nos compagnons devenus étoiles', 'Ein Online-Gedenkort für Lieblinge, die zu Sternen wurden', 'Không gian tưởng niệm trực tuyến cho các bé đã hóa thành sao'],
    themes: ['5개 층 별빛 추모 공간', '5 floors of starlit memorial spaces', '5つのフロアの星明かり追悼空間', '五层星光纪念空间', '五層星光紀念空間', '5 plantas de espacios de homenaje', '5 étages d’espaces de mémoire étoilés', '5 Etagen voller Sternenlicht-Gedenkorte', '5 tầng không gian tưởng niệm ánh sao'],
    remember: MSGS[0], love: MSGS[1], rainbow: MSGS[2], thanks: MSGS[3],
    always: ['언제나 곁에 있을게', 'Always by your side', 'いつもそばにいるよ', '我会一直在你身边', '我會一直在你身邊', 'Siempre a tu lado', 'Toujours à tes côtés', 'Immer an deiner Seite', 'Luôn ở bên cạnh bạn'],
    candle: ['촛불 하나로 마음을 전해요', 'Send your love with a single candle', 'ろうそく一本で想いを届けて', '点一支蜡烛，传递思念', '點一支蠟燭，傳遞思念', 'Envía tu cariño con una vela', 'Une bougie pour transmettre votre amour', 'Eine Kerze voller Liebe', 'Gửi yêu thương qua một ngọn nến'],
    seat: ['아이만의 추모 자리를 마련하세요', 'Reserve a memorial spot for your pet', 'うちの子だけの追悼の場所を', '为毛孩子预留专属纪念位置', '為毛孩子預留專屬紀念位置', 'Reserva un lugar de homenaje para tu mascota', 'Réservez une place de mémoire pour votre compagnon', 'Reserviere einen Gedenkplatz für deinen Liebling', 'Đặt một chỗ tưởng niệm riêng cho bé'],
    guest: ['방명록에 그리운 마음을 남겨요', 'Leave a message in the guestbook', '芳名録に想いを残して', '在留言簿写下思念', '在留言簿寫下思念', 'Deja un mensaje en el libro de visitas', 'Laissez un mot dans le livre d’or', 'Hinterlasse eine Nachricht im Gästebuch', 'Để lại lời nhắn trong sổ lưu niệm'],
    memory: ['함께한 모든 날이 선물이었어', 'Every day together was a gift', '一緒の毎日が宝物だった', '在一起的每一天都是礼物', '在一起的每一天都是禮物', 'Cada día juntos fue un regalo', 'Chaque jour ensemble était un cadeau', 'Jeder gemeinsame Tag war ein Geschenk', 'Mỗi ngày bên nhau đều là món quà'],
    visit: ['언제든 찾아와 만날 수 있어요', 'Visit anytime, from anywhere', 'いつでもどこからでも会いに来られます', '随时随地都能来看看', '隨時隨地都能來看看', 'Visítalo cuando quieras, desde donde estés', 'Rendez-lui visite quand vous voulez, où que vous soyez', 'Jederzeit und von überall besuchen', 'Ghé thăm bất cứ lúc nào, ở bất cứ đâu'],
    g1: ['1층 · 별빛 벚꽃 정원', 'Floor 1 · Starlight Cherry Blossom Garden', '1階・星明かりの桜庭園', '1层 · 星光樱花庭园', '1層 · 星光櫻花庭園', 'Planta 1 · Jardín de cerezos', 'Étage 1 · Jardin des cerisiers', 'Etage 1 · Kirschblütengarten', 'Tầng 1 · Vườn hoa anh đào'],
    g2: ['2층 · 등대 별빛 서고', 'Floor 2 · Starlight Lighthouse Library', '2階・灯台の星明かり書庫', '2层 · 灯塔星光书库', '2層 · 燈塔星光書庫', 'Planta 2 · Biblioteca del faro', 'Étage 2 · Bibliothèque du phare', 'Etage 2 · Leuchtturm-Bibliothek', 'Tầng 2 · Thư viện hải đăng'],
    g3: ['3층 · 별빛 궁궐 마당', 'Floor 3 · Starlight Palace Courtyard', '3階・星明かりの宮殿の庭', '3层 · 星光宫殿庭院', '3層 · 星光宮殿庭院', 'Planta 3 · Patio del palacio', 'Étage 3 · Cour du palais', 'Etage 3 · Palasthof', 'Tầng 3 · Sân cung điện'],
    g4: ['4층 · 백악관 광장', 'Floor 4 · White House Plaza', '4階・ホワイトハウス広場', '4层 · 白宫广场', '4層 · 白宮廣場', 'Planta 4 · Plaza de la Casa Blanca', 'Étage 4 · Place de la Maison Blanche', 'Etage 4 · Platz am Weißen Haus', 'Tầng 4 · Quảng trường Nhà Trắng'],
    starlight: ['오늘 밤, 가장 빛나는 별이 너야', 'Tonight, the brightest star is you', '今夜いちばん輝く星はきみ', '今晚最亮的星星就是你', '今晚最亮的星星就是你', 'Esta noche, la estrella más brillante eres tú', 'Ce soir, l’étoile la plus brillante, c’est toi', 'Heute Nacht bist du der hellste Stern', 'Đêm nay, ngôi sao sáng nhất là em'],
    miss: ['보고 싶어, 많이', 'I miss you so much', 'とても会いたいよ', '好想你', '好想你', 'Te extraño mucho', 'Tu me manques tellement', 'Ich vermisse dich so sehr', 'Nhớ em nhiều lắm'],
    again: ['우리 다시 만날 거야', 'We will meet again', 'またきっと会えるよ', '我们一定会再见', '我們一定會再見', 'Nos volveremos a ver', 'Nous nous retrouverons', 'Wir sehen uns wieder', 'Chúng ta sẽ gặp lại nhau'],
    light: ['추억이 별빛이 되는 곳', 'Where memories become starlight', '思い出が星明かりになる場所', '让回忆化作星光的地方', '讓回憶化作星光的地方', 'Donde los recuerdos se vuelven luz de estrellas', 'Là où les souvenirs deviennent lumière d’étoiles', 'Wo Erinnerungen zu Sternenlicht werden', 'Nơi kỷ niệm hóa thành ánh sao'],
    family: ['가족 모두가 함께 추억해요', 'Remember together as a family', '家族みんなで思い出そう', '全家人一起怀念', '全家人一起懷念', 'Recordemos juntos en familia', 'Souvenons-nous ensemble, en famille', 'Gemeinsam als Familie erinnern', 'Cả gia đình cùng tưởng nhớ'],
    photo: ['사진과 이야기로 남기는 추억', 'Keep memories with photos and stories', '写真と物語で残す思い出', '用照片和故事留住回忆', '用照片和故事留住回憶', 'Guarda recuerdos con fotos e historias', 'Gardez vos souvenirs en photos et en récits', 'Erinnerungen mit Fotos und Geschichten', 'Lưu giữ kỷ niệm bằng ảnh và câu chuyện'],
    dday: ['함께한 날과 기념일을 기억해요', 'Remember your days together and anniversaries', '一緒の日々と記念日を覚えておこう', '记住在一起的日子和纪念日', '記住在一起的日子和紀念日', 'Recuerda los días juntos y los aniversarios', 'Souvenez-vous de vos jours ensemble et des anniversaires', 'Gemeinsame Tage und Jahrestage bewahren', 'Ghi nhớ những ngày bên nhau và ngày kỷ niệm'],
    hug: ['따뜻한 포옹을 보내요', 'Sending a warm hug', 'あたたかいハグを送るね', '送上温暖的拥抱', '送上溫暖的擁抱', 'Te envío un abrazo cálido', 'Je t’envoie un câlin bien chaud', 'Eine warme Umarmung für dich', 'Gửi một cái ôm thật ấm áp'],
    forever: ['너는 영원히 우리 가족이야', 'You are family forever', 'きみはずっと家族だよ', '你永远是我们的家人', '你永遠是我們的家人', 'Siempre serás de la familia', 'Tu fais partie de la famille pour toujours', 'Du bist für immer Familie', 'Em mãi là người nhà của chúng ta'],
    smile: ['네 미소를 잊지 않을게', 'I will never forget your smile', 'きみの笑顔を忘れないよ', '我不会忘记你的笑容', '我不會忘記你的笑容', 'Nunca olvidaré tu sonrisa', 'Je n’oublierai jamais ton sourire', 'Ich vergesse dein Lächeln nie', 'Mình sẽ không quên nụ cười của em'],
    peace: ['그곳에서는 아프지 말고 행복하길', 'Be happy and free of pain over there', 'そっちでは痛みなく幸せにね', '在那里不要疼痛，要幸福', '在那裡不要疼痛，要幸福', 'Sé feliz y sin dolor allá', 'Sois heureux et sans douleur là-bas', 'Sei dort glücklich und ohne Schmerzen', 'Ở nơi ấy hãy hạnh phúc và không đau đớn'],
    g5: PH_SIGNS.title.map((s) => s.replace(/^\S+\s+/, '')),
  };
  const pTxt = (k) => { const a = PROMO_TXT[k]; return a ? a[langIdx()] || a[1] : ''; };
  // 그림 = 게임과 같은 귀여운 3D 토이풍 (Tripo 이미지 생성): a01~a55 가로, b01~b40 정사각, c01~c05 세로 + g1~g5 게임 화면
  const PA = Array.from({ length: 55 }, (_, i) => 'a' + String(i + 1).padStart(2, '0'));
  const PB = Array.from({ length: 40 }, (_, i) => 'b' + String(i + 1).padStart(2, '0'));
  const PC = Array.from({ length: 5 }, (_, i) => 'c' + String(i + 1).padStart(2, '0'));
  const CAPS = ['remember', 'starlight', 'love', 'light', 'always', 'candle', 'miss', 'memory', 'seat', 'rainbow', 'family', 'smile', 'guest', 'again', 'photo', 'thanks', 'hug', 'visit', 'forever', 'dday', 'peace'];
  // 칸 바탕색 (밤 거리와 어울리는 짙은 색 · 금빛 포인트)
  const PAL = [['#141a4a', '#2c1b5e', '#ffd36e'], ['#3a1240', '#6b2152', '#ffc2d8'], ['#0d2b3c', '#17505f', '#9ff0e0'], ['#2a1a12', '#5a3519', '#ffd9a0'], ['#1d1238', '#3b1f6b', '#d8c2ff']];
  const promoImg = {}, ledStatic = [], ledVideo = [];
  let promoStarted = false;
  function promoLoad() {
    if (promoStarted) return; promoStarted = true;
    for (const id of [...PA, ...PB, ...PC, 'g1', 'g2', 'g3', 'g4', 'g5']) {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { promoImg[id] = im; for (const o of ledStatic) if (o.prog.img === id) o.dirty = true; };
      im.src = (globalThis.__glbMap || {})['promo-' + id] || `${assetBase}theme4/promo/${id}.jpg`;
    }
  }
  const TOUR = { end: 'themes', shots: [['g1', 'g1'], ['g2', 'g2'], ['g3', 'g3'], ['g4', 'g4'], ['g5', 'g5']] };
  function pCoverR(g, im, x, y, w, h, z = 1, px = 0, py = 0) { const s = Math.max(w / im.width, h / im.height) * z, dw = im.width * s, dh = im.height * s; g.drawImage(im, x + (w - dw) / 2 + px * (dw - w) / 2, y + (h - dh) / 2 + py * (dh - h) / 2, dw, dh); }
  function pFallback(g, x, y, w, h) { const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, '#1a2160'); gr.addColorStop(1, '#4a2466'); g.fillStyle = gr; g.fillRect(x, y, w, h); star(g, x + w / 2, y + h / 2, Math.min(w, h) * 0.14, 'rgba(255,220,140,.8)'); }
  function pShot(g, w, h, id, lt, dur, n) {
    const im = promoImg[id], p = Math.min(1.25, Math.max(0, lt / dur));
    if (!im) { pFallback(g, 0, 0, w, h); return; }
    const d = [[-1, 0.3], [1, -0.3], [0.4, 1], [-0.4, -1]][((n % 4) + 4) % 4];
    pCoverR(g, im, 0, 0, w, h, 1.04 + 0.1 * p, d[0] * (p - 0.5) * 0.9, d[1] * (p - 0.5) * 0.9);
  }
  function pWrap(g, text, maxW) {
    const lines = []; let cur = '';
    const push = (tok, sep) => { const t2 = cur ? cur + sep + tok : tok; if (g.measureText(t2).width <= maxW) { cur = t2; return; } if (cur) lines.push(cur); cur = ''; if (g.measureText(tok).width <= maxW) { cur = tok; return; } for (const ch of tok) { if (g.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ''; } cur += ch; } };
    for (const tok of text.split(' ')) push(tok, ' ');
    if (cur) lines.push(cur); return lines;
  }
  const pFont = (wt, px) => `${wt} ${px}px "Pretendard", system-ui, sans-serif`;
  function pRound(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function pCaption(g, w, h, text, a, dy) {
    if (!text || a <= 0) return;
    const fs = Math.round(Math.min(w, h) * (w > h * 1.3 ? 0.115 : 0.1)); g.font = pFont(800, fs);
    const lines = pWrap(g, text, w * 0.86).slice(0, 3), lh = fs * 1.22, bh = lines.length * lh + fs * 1.1;
    g.globalAlpha = a;
    const gr = g.createLinearGradient(0, h - bh - fs, 0, h); gr.addColorStop(0, 'rgba(8,8,24,0)'); gr.addColorStop(1, 'rgba(8,8,24,.8)'); g.fillStyle = gr; g.fillRect(0, h - bh - fs, w, bh + fs);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
    lines.forEach((ln, i) => g.fillText(ln, w / 2, h - bh + fs * 0.55 + lh * (i + 0.5) + dy));
    g.shadowBlur = 0; g.globalAlpha = 1; g.textAlign = 'left';
  }
  function pBadge(g, w, h, video, corner = 0) {
    const fs = Math.max(11, Math.round(Math.min(w, h) * 0.072)); g.font = pFont(800, fs);
    const label = 'PetStarway', tw = g.measureText(label).width, bw = tw + fs * (video ? 2.9 : 2.0), bh = fs * 1.6;
    const x = corner ? w - bw - fs * 0.6 : fs * 0.6, y = fs * 0.6;
    g.fillStyle = 'rgba(10,12,40,.6)'; pRound(g, x, y, bw, bh, bh / 2); g.fill();
    star(g, x + fs * 0.85, y + bh / 2, fs * 0.5, '#ffd36e');
    g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(label, x + fs * 1.5, y + bh / 2 + 1);
    if (video) { g.fillStyle = '#ff4d6d'; g.beginPath(); g.arc(x + bw - fs * 0.75, y + bh / 2, fs * 0.28, 0, Math.PI * 2); g.fill(); }
  }
  function pEnd(g, w, h, t, lt, key, pal = PAL[0], fa = 1) {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // 별가루: 빠르게 번쩍이지 않게 천천히 은은하게 (2026-12-11)
    for (let i = 0; i < 26; i++) { const a = (0.55 + 0.25 * Math.sin(t * 0.5 + i * 1.3)) * fa; g.fillStyle = `rgba(255,240,210,${a})`; g.fillRect((i * 0.381 % 1) * w, (i * 0.617 % 1) * h, 2, 2); }
    // 별 · 로고 · 문구 · 주소를 위아래로 쌓아서 가운데 정렬 (칸 모양마다 겹치지 않게)
    const m = Math.min(w, h), k = Math.min(1, lt / 1.0) * fa, wide = w > h * 1.3;
    const tf = Math.round(Math.min(m * (wide ? 0.2 : 0.17), w * 0.16)), fs = Math.round(Math.min(m * (wide ? 0.08 : 0.072), w * 0.075)), uf = Math.round(fs * 0.8), sr = m * (wide ? 0.11 : 0.1);
    g.font = pFont(700, fs); const lines = pWrap(g, pTxt(key), w * 0.86).slice(0, 3);
    const gap = fs * 0.5, total = sr * 2 + gap + tf + gap + lines.length * fs * 1.25 + gap + uf; let y = Math.max(fs * 0.4, (h - total) / 2);
    g.save(); g.translate(w / 2, y + sr); g.rotate(Math.sin(t * 0.4) * 0.05); g.shadowColor = pal[2]; g.shadowBlur = 18; star(g, 0, 0, sr * (0.8 + 0.2 * Math.min(1, lt / 1.0)), '#ffd36e'); g.restore();
    y += sr * 2 + gap;
    g.globalAlpha = k; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = `900 ${tf}px Georgia, "Pretendard", serif`; g.fillText('PetStarway', w / 2, y + tf / 2, w * 0.92); y += tf + gap;
    g.font = pFont(700, fs); g.fillStyle = pal[2];
    lines.forEach((ln) => { g.fillText(ln, w / 2, y + fs * 0.62); y += fs * 1.25; }); y += gap;
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = pFont(600, uf); g.fillText('petstarway.com', w / 2, y + uf / 2);
    g.globalAlpha = 1; g.textAlign = 'left';
  }
  // 영상 광고 (2026-12-11 깜빡임 수정): 장면 5.2초 + 끝 화면 4초, 모든 장면 전환(마지막 장면 → 끝 화면 포함)을 1.3초 부드러운 크로스페이드로.
  // 문구는 자기 사진과 함께 사라지고 나타나서 뚝 끊기지 않음. 진행바는 처음으로 돌아갈 때 튀어서 제거.
  function drawClip(g, w, h, t, clip) {
    const SH = 5.2, END = 4.0, XF = 1.3, n = clip.shots.length, total = n * SH + END, ct = ((t % total) + total) % total;
    const segs = n + 1, si = ct < n * SH ? Math.floor(ct / SH) : n, st = si < n ? si * SH : n * SH, lt = ct - st;
    const seg = (k, lt2, a) => {
      if (a <= 0.002) return;
      g.globalAlpha = a;
      if (k >= n) pEnd(g, w, h, t, lt2, clip.end, clip.pal, a);
      else { pShot(g, w, h, clip.shots[k][0], lt2, SH, k); g.globalAlpha = 1; pCaption(g, w, h, pTxt(clip.shots[k][1]), a, 0); }
      g.globalAlpha = 1;
    };
    const prev = (si + segs - 1) % segs, prevDur = prev < n ? SH : END;
    if (lt < XF) {
      const x = lt / XF, a = x * x * (3 - 2 * x);
      seg(prev, prevDur + lt, 1);
      seg(si, lt, a);
    } else seg(si, lt, 1);
    pBadge(g, w, h, true);
  }
  // 사진 광고 4가지 모양: 0 = 사진 + 아래 문구, 1 = 사진 + 아래 로고 띠, 2 = (가로) 사진 왼쪽 + 글 패널 오른쪽, 3 = 바탕색 + 위 문구 + 금테 사진 액자
  function drawStatic(g, w, h, p) {
    const im = promoImg[p.img], pal = PAL[p.pal], cap = pTxt(p.cap), m = Math.min(w, h);
    if (p.lay === 2) {
      const pw = Math.round(w * 0.6), gr = g.createLinearGradient(pw, 0, w, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (im) pCoverR(g, im, 0, 0, pw, h, 1.02, -0.2, 0); else pFallback(g, 0, 0, pw, h);
      const eg = g.createLinearGradient(pw - m * 0.18, 0, pw + 2, 0); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, pal[0]); g.fillStyle = eg; g.fillRect(pw - m * 0.18, 0, m * 0.18 + 2, h);
      const px = pw + (w - pw) / 2, fs = Math.round(Math.min(h * 0.11, (w - pw) * 0.13)); g.font = pFont(800, fs);
      const lines = pWrap(g, cap, (w - pw) * 0.84).slice(0, 4), tot = lines.length * fs * 1.25;
      star(g, px, h * 0.5 - tot / 2 - fs * 1.1, fs * 0.6, pal[2]);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      lines.forEach((ln, i) => g.fillText(ln, px, h * 0.5 - tot / 2 + fs * 0.62 + i * fs * 1.25));
      g.font = `700 ${Math.round(fs * 0.62)}px Georgia, "Pretendard", serif`; g.fillStyle = pal[2]; g.fillText('PetStarway', px, h - fs * 0.9);
      g.textAlign = 'left';
    } else if (p.lay === 3) {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(255,240,210,${0.25 + (i % 4) * 0.15})`; g.fillRect((i * 0.381 % 1) * w, (i * 0.617 % 1) * h * 0.3, 2, 2); }
      const fs = Math.round(m * 0.085); g.font = pFont(800, fs); const lines = pWrap(g, cap, w * 0.86).slice(0, 2), bandH = lines.length * fs * 1.25 + fs * 0.9;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      lines.forEach((ln, i) => g.fillText(ln, w / 2, fs * 0.55 + fs * 0.62 + i * fs * 1.25));
      const pad = m * 0.06, fx = pad, fy = bandH, fw = w - pad * 2, fh = h - bandH - pad * 1.6, r = m * 0.04;
      g.save(); pRound(g, fx, fy, fw, fh, r); g.clip(); if (im) pCoverR(g, im, fx, fy, fw, fh); else pFallback(g, fx, fy, fw, fh); g.restore();
      g.strokeStyle = pal[2]; g.lineWidth = Math.max(2, m * 0.012); pRound(g, fx, fy, fw, fh, r); g.stroke();
      g.font = `700 ${Math.round(fs * 0.6)}px Georgia, "Pretendard", serif`; g.fillStyle = pal[2]; g.fillText('★ PetStarway', w / 2, h - pad * 0.8);
      g.textAlign = 'left';
    } else {
      if (im) pCoverR(g, im, 0, 0, w, h, 1.0); else pFallback(g, 0, 0, w, h);
      if (p.lay === 0) { pCaption(g, w, h, cap, 1, 0); pBadge(g, w, h, false, p.corner); }
      else {
        const bh = Math.round(m * 0.13), gr = g.createLinearGradient(0, h - bh, w, h); gr.addColorStop(0, pal[0] + 'e6'); gr.addColorStop(1, pal[1] + 'e6'); g.fillStyle = gr; g.fillRect(0, h - bh, w, bh);
        star(g, bh * 0.6, h - bh / 2, bh * 0.28, pal[2]);
        g.font = `800 ${Math.round(bh * 0.46)}px Georgia, "Pretendard", serif`; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('PetStarway', bh * 1.05, h - bh / 2 + 1);
        g.font = pFont(600, Math.round(bh * 0.34)); g.fillStyle = pal[2]; g.textAlign = 'right'; g.fillText('petstarway.com', w - bh * 0.5, h - bh / 2 + 1); g.textAlign = 'left';
      }
    }
  }
  // 칸마다 자기 캔버스(칸 비율 그대로라 그림이 늘어나지 않음). 5칸 중 1칸은 홍보영상, 나머지는 서로 다른 그림 광고
  function leds(root) {
    promoLoad();
    const used = new Set();
    const take = (pools) => { for (const P of pools) { const id = P.find((x) => !used.has(x)); if (id) { used.add(id); return id; } } return PA[used.size % PA.length]; };
    let k = 0, nv = 0, ns = 0, ci = 0;
    // 문구는 칸 순서대로 하나씩 이어서 써서 이웃한 칸끼리 같은 문구가 안 나오게
    const nextCap = () => CAPS[(ci++ * 8) % CAPS.length];
    root.traverse((o) => {
      if (!o.isMesh || !/^LED_/.test(o.name)) return;
      o.geometry.computeBoundingBox(); const sz = o.geometry.boundingBox.getSize(new T.Vector3());
      const a = Math.min(2.6, Math.max(0.42, Math.max(sz.x, sz.z) / Math.max(0.01, sz.y)));
      const S = mob4() ? 256 : 512, W = a >= 1 ? S : Math.round(S * a), H = a >= 1 ? Math.round(S / a) : S; // 폰은 LED 캔버스 256 (2026-12-22 폰 GPU 메모리 · 영상 칸 올리기 1/4)
      const c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
      const wideP = a > 1.25 ? [PA, PB] : a < 0.75 ? [PC, PB, PA] : [PB, PA];
      let prog, video = k % 5 === 2;
      if (video) {
        prog = nv === 2 ? { clip: { ...TOUR, pal: PAL[0] } } : { clip: { end: ['brand', 'light', 'brand', 'themes'][nv % 4], pal: PAL[nv % PAL.length], shots: [0, 1, 2].map(() => [take(wideP), nextCap()]) } };
        nv++;
      } else {
        const lay = a > 1.3 ? [0, 2, 1, 3, 0, 2][ns % 6] : [0, 3, 1, 0, 3][ns % 5];
        prog = { img: take(wideP), lay, pal: (ns * 2 + 1) % PAL.length, cap: lay === 1 ? '' : nextCap(), corner: ns % 2 };
        ns++;
      }
      const L = { c, g: c.getContext('2d'), tex, prog, seed: k, dirty: false, mat: new T.MeshBasicMaterial({ map: tex, color: 0xf2f2f2, toneMapped: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }) };
      ledCanvases.push(L); (video ? ledVideo : ledStatic).push(L); drawLed(L, 0); if (prog.img && promoImg[prog.img]) L.dirty = true;
      o.material = L.mat; L.mesh = o; o.castShadow = false; o.receiveShadow = false; ledScreens.push(o); pickables.push({ mesh: o, kind: 'led' });
      k++;
    });
  }
  function drawLed(o, t) {
    const g = o.g, w = o.c.width, h = o.c.height; g.save();
    try { if (o.prog.clip) drawClip(g, w, h, t + o.seed * 2.3, o.prog.clip); else drawStatic(g, w, h, o.prog); } catch (e) {}
    g.restore(); g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); o.tex.needsUpdate = true;
  }
  // 한 프레임에: 그림 광고는 새로 불러온 것만 4장까지.
  // 영상 (2026-12-11 깜빡임 수정): 예전엔 14개를 2개씩 돌려 칸마다 초당 몇 번만 바뀌어 전환이 뚝뚝 끊겨 깜빡여 보였음.
  // 이제 화면에 보이는 영상 칸만 골라 프레임당 4개까지, 칸마다 1/20초에 한 번 갱신. 안 보이는 칸은 2초에 한 번만.
  const ledFr = new T.Frustum(), ledPM = new T.Matrix4(), ledSph = new T.Sphere();
  function ledUpdate(t) {
    let n = 0; for (const o of ledStatic) { if (o.dirty) { o.dirty = false; drawLed(o, t); if (++n >= 4) break; } }
    if (!ledVideo.length) return;
    ledPM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); ledFr.setFromProjectionMatrix(ledPM);
    let done = 0;
    for (let i = 0; i < ledVideo.length && done < 4; i++) {
      const o = ledVideo[(ledTick + i) % ledVideo.length], m = o.mesh;
      let vis = true;
      if (m) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); ledSph.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); vis = m.visible !== false && ledFr.intersectsSphere(ledSph); }
      const gap = vis ? 0.05 : 2.0;
      if (o.last != null && t - o.last < gap && t >= o.last) continue;
      o.last = t; drawLed(o, t); done++;
    }
    ledTick = (ledTick + Math.max(1, done)) % ledVideo.length;
  }

  // 언어 바꾸면: 그림 광고 전광판은 전부 다시 그리기 표시 + 명패 · 간판 · 이름표 즉시 다시 그림 (2026-12-09)
  const relang = () => { for (const o of ledStatic) o.dirty = true; for (const f of LANG_REDRAW) { try { f(); } catch (e) {} } };
  const onLang = () => setTimeout(relang, 30); // dispose()에서 떼려고 이름 붙인 처리 함수 (2026-12-15)
  if (typeof window !== 'undefined') window.addEventListener('petstarway-lang-change', onLang);

  // ---------- 추모 칸 (기념관 안 벽) ----------
  function nicheTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 12, 0, 116); gr.addColorStop(0, '#f4ecdc'); gr.addColorStop(1, '#e2d4ba'); g.fillStyle = gr; g.fillRect(12, 12, 104, 104);
      g.strokeStyle = '#d4ab52'; g.lineWidth = 4; g.strokeRect(12, 12, 104, 104);
      const lg = g.createRadialGradient(64, 96, 2, 64, 96, 50); lg.addColorStop(0, 'rgba(255,214,140,.75)'); lg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = lg; g.fillRect(12, 12, 104, 104);
      g.fillStyle = '#ffffff'; g.fillRect(40, 30, 48, 56); g.fillStyle = '#d9cdb8'; g.fillRect(44, 34, 40, 48); g.strokeStyle = '#d4ab52'; g.lineWidth = 3; g.strokeRect(40, 30, 48, 56);
      g.fillStyle = 'rgba(255,255,255,.75)'; paw(g, 64, 58, 22, 'rgba(255,255,255,.8)');
      g.fillStyle = '#fff3d6'; g.fillRect(26, 92, 6, 14); g.fillStyle = '#ffcf70'; g.beginPath(); g.ellipse(29, 88, 3, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff9fb8'; g.beginPath(); g.arc(98, 98, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7fbf7f'; g.fillRect(97, 102, 2, 10);
    });
  }

  // ---- 움푹 들어간 봉안함 칸 (2026-12-09): 납작한 상자에 그림 붙인 것 → 앞 금테 + 안쪽 벽 + 뒤판(사진 · 꽃 · 촛불) + 3D 유골함
  // 칸 하나 = 삼각형 26개(금테 · 안쪽 벽 · 뒤판 3그룹), 유골함은 따로 인스턴스로. 뒤(z 0) = 벽에 붙는 면, 앞(z D) = 금테
  function cubbyGeo(w, h, D, t, back = 0.02) {
    const pos = [[], [], []], nor = [[], [], []], uv = [[], [], []];
    const quad = (gi, a, b, c, d, n) => {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      let v = [a, b, c, d], tu = [[0, 0], [1, 0], [1, 1], [0, 1]];
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) { v = [a, d, c, b]; tu = [tu[0], tu[3], tu[2], tu[1]]; }
      for (const k of [0, 1, 2, 0, 2, 3]) { pos[gi].push(...v[k]); nor[gi].push(...n); uv[gi].push(...tu[k]); }
    };
    const W = w / 2, H2 = h / 2, iw = W - t, ih = H2 - t;
    quad(0, [-W, ih, D], [W, ih, D], [W, H2, D], [-W, H2, D], [0, 0, 1]);
    quad(0, [-W, -H2, D], [W, -H2, D], [W, -ih, D], [-W, -ih, D], [0, 0, 1]);
    quad(0, [-W, -ih, D], [-iw, -ih, D], [-iw, ih, D], [-W, ih, D], [0, 0, 1]);
    quad(0, [iw, -ih, D], [W, -ih, D], [W, ih, D], [iw, ih, D], [0, 0, 1]);
    quad(0, [-W, H2, 0], [W, H2, 0], [W, H2, D], [-W, H2, D], [0, 1, 0]);
    quad(0, [-W, -H2, 0], [W, -H2, 0], [W, -H2, D], [-W, -H2, D], [0, -1, 0]);
    quad(0, [-W, -H2, 0], [-W, H2, 0], [-W, H2, D], [-W, -H2, D], [-1, 0, 0]);
    quad(0, [W, -H2, 0], [W, H2, 0], [W, H2, D], [W, -H2, D], [1, 0, 0]);
    // 안쪽 벽: uv v = 0 뒤 → 1 앞 (안쪽일수록 어둡게)
    quad(1, [-iw, ih, back], [iw, ih, back], [iw, ih, D], [-iw, ih, D], [0, -1, 0]);
    quad(1, [-iw, -ih, back], [iw, -ih, back], [iw, -ih, D], [-iw, -ih, D], [0, 1, 0]);
    quad(1, [-iw, -ih, back], [-iw, ih, back], [-iw, ih, D], [-iw, -ih, D], [1, 0, 0]);
    quad(1, [iw, -ih, back], [iw, ih, back], [iw, ih, D], [iw, -ih, D], [-1, 0, 0]);
    quad(2, [-iw, -ih, back], [iw, -ih, back], [iw, ih, back], [-iw, ih, back], [0, 0, 1]);
    const g = new T.BufferGeometry(), P = [], N = [], UV = []; let start = 0;
    for (let i = 0; i < 3; i++) { P.push(...pos[i]); N.push(...nor[i]); UV.push(...uv[i]); const cnt = pos[i].length / 3; g.addGroup(start, cnt, i); start += cnt; }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
    g.computeBoundingSphere(); g.userData.inner = [iw, ih]; return g;
  }
  // 유골함 (높이 1 기준 모양) + 금빛 뚜껑 손잡이
  const URN_PROFILE = [[0, 0], [0.3, 0], [0.33, 0.05], [0.25, 0.12], [0.37, 0.33], [0.41, 0.55], [0.33, 0.75], [0.19, 0.84], [0.22, 0.9], [0, 0.93]].map(([x, y]) => new T.Vector2(x, y));
  const urnGeo = () => new T.LatheGeometry(URN_PROFILE, 10);
  const urnKnobGeo = () => { const k = new T.SphereGeometry(0.085, 8, 5); k.translate(0, 0.98, 0); return k; };
  let cubbyMats = null;
  function cubbyMaterials() {
    if (cubbyMats) return cubbyMats;
    const inner = canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b4a2c'); gr.addColorStop(1, '#1c120a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    inner.wrapS = inner.wrapT = T.ClampToEdgeWrapping;
    const back = (W, H) => { const t = canvasTex(W, H, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#24170d'); gr.addColorStop(1, '#3a2614'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const lg = g.createRadialGradient(w / 2, h * 0.7, 4, w / 2, h * 0.6, h * 0.75); lg.addColorStop(0, 'rgba(255,214,150,.75)'); lg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
      const wide = w > h * 1.5, fw = wide ? h * 0.42 : w * 0.24, fh = fw * 1.25, fx = wide ? w * 0.1 : w * 0.08, fy = wide ? h * 0.18 : h * 0.08;
      g.fillStyle = '#d4ab52'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#1b2a6e'; g.fillRect(fx + fw * 0.1, fy + fw * 0.1, fw * 0.8, fh - fw * 0.2); paw(g, fx + fw / 2, fy + fh / 2, fw * 0.32, 'rgba(255,255,255,.9)');
      const cx = wide ? w * 0.74 : w * 0.16, cy = h * 0.92, cs = wide ? h * 0.1 : w * 0.05;
      g.fillStyle = '#fff3d6'; g.fillRect(cx - cs / 2, cy - cs * 3, cs, cs * 3); g.fillStyle = '#ffcf70'; g.beginPath(); g.ellipse(cx, cy - cs * 3.6, cs * 0.45, cs * 0.8, 0, 0, Math.PI * 2); g.fill();
      const vx = wide ? w * 0.86 : w * 0.82, vs = wide ? h * 0.13 : w * 0.07;
      g.fillStyle = '#7fbf7f'; for (const dx of [-1, 0, 1]) g.fillRect(vx + dx * vs * 0.5 - 1, cy - vs * 3.6, 2, vs * 2.4);
      for (const [dx, dy, c] of [[-0.6, -3.9, '#ff9fb8'], [0.6, -3.8, '#ffd0dc'], [0, -4.4, '#ff7fa0'], [-0.2, -3.4, '#ffe0a0'], [0.5, -4.3, '#ffb0c8']]) { g.fillStyle = c; g.beginPath(); g.arc(vx + dx * vs, cy + dy * vs, vs * 0.45, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f4efe6'; g.fillRect(vx - vs * 0.55, cy - vs * 1.3, vs * 1.1, vs * 1.3);
    }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
    const gold = new T.MeshStandardMaterial({ color: 0xd9b25a, metalness: 0.85, roughness: 0.3, emissive: 0x4a3008, emissiveIntensity: 0.35 });
    const wall = new T.MeshStandardMaterial({ map: inner, emissiveMap: inner, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.85 });
    const mk = (tex) => new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 });
    cubbyMats = {
      wide: [gold, wall, mk(back(512, 212))], square: [gold, wall, mk(back(256, 256))],
      urn: new T.MeshStandardMaterial({ color: 0xf6f1e8, roughness: 0.32, metalness: 0.05, emissive: 0x3a3026, emissiveIntensity: 0.35 }),
      knob: gold,
    };
    return cubbyMats;
  }
  // 칸 목록 → 유골함 인스턴스 (list: { p: Vector3 원점(벽 쪽), q: 회전 }) — 칸 크기에 맞춰 크기 · 위치
  function urnsFor(list, ih, D, hgt) {
    const M = cubbyMaterials(), um = new T.InstancedMesh(urnGeo(), M.urn, list.length), km = new T.InstancedMesh(urnKnobGeo(), M.knob, list.length);
    const m4 = new T.Matrix4(), off = new T.Vector3(), sc = new T.Vector3(hgt, hgt, hgt);
    list.forEach(({ p, q }, i) => { off.set(0, -ih + 0.005, D * 0.52).applyQuaternion(q).add(p); m4.compose(off, q, sc); um.setMatrixAt(i, m4); km.setMatrixAt(i, m4); });
    for (const m of [um, km]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
    return [um, km];
  }
  function niches() {
    const list = [], Y0 = H.y, rows = 11, pitch = 0.8, nw = 0.72, base = Y0 + 0.6;
    const gaps = [-14, -10, -6, -2, 2, 6, 10, 14].map(wx);
    const segsX = (lo, hi, skip) => { const out = []; let a = lo; for (const p of [...gaps.filter((g) => g > lo && g < hi), hi]) { const b = p === hi ? hi : p - 0.45; if (b - a > nw) out.push([a, b]); a = p + 0.45; } return out.filter(([a, b]) => !skip || b <= skip[0] || a >= skip[1]); };
    const zG = [-21.3, -25.3, -29.3, -33.3, -37.3].map(wz);
    const segsZ = (lo, hi) => { const out = []; let a = lo; for (const p of [...zG, hi]) { const b = p === hi ? hi : p - 0.45; if (b - a > nw) out.push([a, b]); a = p + 0.45; } return out; };
    // 북쪽(뒤) 벽: 계단 자리는 뺌
    let col = 0;
    for (const [a, b] of segsX(H.x0 + 0.1, H.x1 - 0.1, [wx(-3.8), wx(3.8)])) { const n = Math.floor((b - a) / pitch); const o = a + ((b - a) - n * pitch) / 2 + pitch / 2; for (let i = 0; i < n; i++) { col++; for (let r = 0; r < rows; r++) list.push({ wall: 'N', x: o + i * pitch, z: H.z0 + 0.06, nx: 0, nz: 1, col, row: r + 1 }); } }
    for (const [wall, x, nx] of [['W', H.x0 + 0.06, 1], ['E', H.x1 - 0.06, -1]]) {
      col = 0;
      for (const [a, b] of segsZ(H.z0 + 0.1, H.z1 - 0.1)) { const n = Math.floor((b - a) / pitch); const o = a + ((b - a) - n * pitch) / 2 + pitch / 2; for (let i = 0; i < n; i++) { col++; for (let r = 0; r < rows; r++) list.push({ wall, x, z: o + i * pitch, nx, nz: 0, col, row: r + 1 }); } }
    }
    const WD = 0.2, geo = cubbyGeo(nw, nw, WD, 0.04); // 움푹 들어간 칸 (깊이 20cm, 선반 앞면과 맞춤)
    const im = new T.InstancedMesh(geo, cubbyMaterials().square, list.length); im.name = 't4-niches';
    const urnList = [];
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col3 = new T.Color();
    const WN = { N: '북쪽', W: '서쪽', E: '동쪽' };
    list.forEach((n, i) => {
      n.y = base + (n.row - 1) * pitch; e.set(0, Math.atan2(n.nx, n.nz), 0); q.setFromEuler(e);
      const o = new T.Vector3(n.x - n.nx * 0.05, n.y, n.z - n.nz * 0.05); m4.compose(o, q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); urnList.push({ p: o, q: q.clone() });
      n.id = `T4-${n.wall}${String(n.col).padStart(2, '0')}-${n.row}`; n.label = `백악관 기념관 ${WN[n.wall]} 벽 ${n.col}열 · ${n.row}단`; n.inst = i;
      NICHES.push(n);
    });
    im.receiveShadow = true; scene.add(im); nicheMesh = im; pickables.push({ mesh: im, kind: 'niche' });
    { const [um, km] = urnsFor(urnList, geo.userData.inner[1], WD, 0.3); scene.add(um, km); }
    // 칸 사이 흰 선반 (가로줄)
    const shelfM = new T.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.6 });
    const shelves = new T.Group();
    for (let r = 0; r <= rows; r++) {
      const y = base - pitch / 2 + r * pitch;
      for (const [a, b] of [[H.x0, wx(-3.8)], [wx(3.8), H.x1]]) { const m = new T.Mesh(new T.BoxGeometry(b - a, 0.06, 0.2), shelfM); m.position.set((a + b) / 2, y, H.z0 + 0.1); shelves.add(m); }
      for (const x of [H.x0 + 0.1, H.x1 - 0.1]) { const m = new T.Mesh(new T.BoxGeometry(0.2, 0.06, H.z1 - H.z0), shelfM); m.position.set(x, y, (H.z0 + H.z1) / 2); shelves.add(m); }
    }
    scene.add(shelves);
    selMarker = new T.Mesh(new T.BoxGeometry(nw + 0.06, nw + 0.06, 0.14), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false })); selMarker.visible = false; scene.add(selMarker);
  }

  // ---------- 백악관 실내 (2026-12-09 태현님 요청: 납골당 칸을 없애고 안내데스크 · 추억 공방) ----------
  // 서쪽 벽 = 안내데스크 (네이비 + 금테 반원 카운터, 별 문장 벽, 안내 직원)
  // ---- 손님이 만든 장난감 전시 (백악관 추억 공방 유리 진열장 · 선반, 2026-12-10) ----
  // 테마2 refreshShopToys와 같은 방식: 로그인한 사람의 장난감(/api/shop/mine)을 공방 앞에 오면 불러와 칸에 놓음
  const showSlots = []; let toyMaker = null, showRoot = null, showKey = null, showBusy = false, showLast = 0, showNear = false, showHinted = false;
  const SHOW_HINT = ['🧸 공방에서 장난감을 만들면 이 유리 진열장에 전시돼요.', '🧸 Toys you make in the workshop are displayed in these glass cases.', '🧸 工房で作ったおもちゃはこのガラスケースに展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜里。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃裡。', '🧸 Los juguetes que hagas en el taller se exhiben en estas vitrinas.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Vitrinen ausgestellt.', '🧸 Đồ chơi làm ở xưởng sẽ được trưng bày trong các tủ kính này.'];
  function showClear() { if (showRoot) { showRoot.parent?.remove(showRoot); showRoot = null; } }
  function showGroup(name) { showClear(); showRoot = new T.Group(); showRoot.name = name; (hallG || scene).add(showRoot); return showRoot; }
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
    if (showBusy || !hallG || !showSlots.length || showKey === 'demo') return null;
    const now = performance.now();
    if (!force && now - showLast < 15000) return null;
    showLast = now; showBusy = true;
    try {
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme4] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key;
      const root = showGroup('t4-showcase-toys'), api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme4] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme4] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  // 미리보기 점검용: 칸마다 예시 장난감(절차 모형)을 놓아 배치 확인. 0이면 지움
  function showcaseDemo(n = 40) {
    if (!n) { showKey = null; showClear(); return 0; }
    if (!hallG || !toyMaker) return 0;
    showKey = 'demo'; const root = showGroup('t4-showcase-demo'), k = Math.min(n, showSlots.length);
    for (let i = 0; i < k; i++) { const s = showSlots[i], P = new T.Group(); P.position.set(s.x, s.y, s.z); P.rotation.y = s.ry; P.scale.setScalar(s.max / 0.46); toyMaker(P, i % 6, 0, 0, 0, i); root.add(P); }
    return k;
  }
  const onAcctReady = () => { if (showKey !== 'demo') { showKey = null; showLast = 0; } };
  const onAcctClear = () => { if (showKey !== 'demo') { showKey = null; showClear(); } };
  window.addEventListener('petstarway-account-ready', onAcctReady);
  window.addEventListener('petstarway-account-clear', onAcctClear);
  function showTick() {
    if (facKey.startsWith('shop')) {
      if (!showNear) { showNear = true; refreshShowcase(true).then((n) => { if (n === 0 && !showHinted) { showHinted = true; notify(SHOW_HINT[langIdx()] || SHOW_HINT[0]); } }); }
      else refreshShowcase(false);
    } else showNear = false;
  }
  // 동쪽 벽 = 추억 공방 (호두나무 진열장 + 장난감, 작업대, 유리 진열장, 공방 직원)
  // 나머지 벽 = 흰 벽기둥 + 금테 몰딩 판 + 벽등, 앞쪽 오른편 = 방명록대. 다 만든 뒤 같은 재질끼리 합쳐 그리기 횟수를 줄임.
  function hallInterior() {
    hallG = new T.Group(); hallG.name = 't4-hall-interior'; scene.add(hallG);
    const Y = H.y, ZC = wz(-29.3), li = langIdx();
    const nm = (a) => () => (a[langIdx()] || a[0]).replace(/^\S+\s+/, '');
    const std = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o });
    const K = {
      navy: std({ color: 0x1b2a4e, roughness: 0.5, emissive: 0x0b1430, emissiveIntensity: 0.35 }),
      velvet: std({ color: 0x2a3d74, roughness: 0.95 }),
      gold: M.M_gold, marble: M.M_marble,
      cream: std({ color: 0xf6f0e3, roughness: 0.7, emissive: 0xfff4e2, emissiveIntensity: 0.14 }),
      trim: std({ color: 0xeee5d0, roughness: 0.6, emissive: 0xfff4e2, emissiveIntensity: 0.1 }),
      walnut: std({ color: 0x6a4126, roughness: 0.45 }),
      walnutD: std({ color: 0x3e2515, roughness: 0.5 }),
      leaf: std({ color: 0x3d6a36, roughness: 0.9 }),
      led: new T.MeshBasicMaterial({ color: 0xffe2a8 }),
      page: std({ color: 0xfbf6ea, roughness: 0.9 }),
      shade: std({ color: 0xfff1d6, roughness: 0.8, emissive: 0xffd9a0, emissiveIntensity: 0.9 }),
    };
    const TOY = [0xe8574f, 0xf2b84b, 0x4f8fd8, 0x62b07a, 0xf3a6c0, 0xfaf3e6, 0xa8703f, 0x8a6bd1].map((c) => std({ color: c, roughness: 0.55 }));
    const glass = new T.MeshPhysicalMaterial({ color: 0xf2f8fa, roughness: 0.04, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide });
    const warm = new T.SpriteMaterial({ map: glowTex(), color: 0xffd9a0, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending });
    const box = (P, w, h, d, m, x, y, z, ry = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; P.add(b); return b; };
    const cyl = (P, r0, r1, h, m, x, y, z, seg = 20) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); P.add(c); return c; };
    const sph = (P, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); P.add(o); return o; };
    const cone = (P, r, h, m, x, y, z) => { const o = new T.Mesh(new T.ConeGeometry(r, h, 10), m); o.position.set(x, y, z); P.add(o); return o; };
    const glow = (P, x, y, z, s) => { const sp = new T.Sprite(warm); sp.position.set(x, y, z); sp.scale.set(s, s, 1); P.add(sp); return sp; };
    const mesh = (P, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); P.add(o); return o; };
    // 벽 기준 묶음: lx = 벽을 따라, lz = 벽에서 실내 쪽으로 (side -1 = 서쪽 벽, +1 = 동쪽 벽)
    const station = (side) => { const G = new T.Group(); G.position.set(side < 0 ? H.x0 : H.x1, Y, ZC); G.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; hallG.add(G); G.updateMatrixWorld(true); return G; };
    const solid = (G, x0, x1, z0, z1) => { G.updateMatrixWorld(true); const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z]) => new T.Vector3(x, 0, z).applyMatrix4(G.matrixWorld)); hallRects.push([Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)), Math.min(...pts.map((p) => p.z)), Math.max(...pts.map((p) => p.z))]); };
    const hitM = new T.MeshBasicMaterial({ visible: false });
    const hit = (G, w, h, d, x, y, z, kind) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), hitM); m.position.set(x, y, z); G.add(m); pickables.push({ mesh: m, kind }); return m; };
    const staffAt = (G, color, x, z, label, fy = 0) => {
      try {
        const st = measuredCharacter(1.65 * 0.9, color); G.add(st.g); st.place(x, fy, z); st.update?.(0, 0, 0, 0); G.updateMatrixWorld(true); st.anchorFeet?.(Y + fy);
        st.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
        const tg = nameSprite(label); tg.material.depthTest = true; st.g.add(tg); hallStaff.push(st.g);
      } catch (e) { console.warn('[theme4] staff', e); }
    };
    // ---- 그림: 금빛 명패 · 별 문장 · 러그 ----
    const plaqueTex = (title0, sub) => canvasTex(1024, 220, (g, w, h) => {
      const title = typeof title0 === 'function' ? title0() : title0;
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#24365f'); gr.addColorStop(1, '#131d3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d9b45a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(26, 26, w - 52, h - 52);
      star(g, 78, h / 2, 26, '#d9b45a'); star(g, w - 78, h / 2, 26, '#d9b45a');
      g.textAlign = 'center'; g.textBaseline = 'middle'; // (2026-12-22) 금박 세리프 글자 + 새김 그림자 (표지판 고급화)
      let fs = 86; do { g.font = `700 ${fs}px Georgia, "Noto Serif KR", "Nanum Myeongjo", serif`; fs -= 4; } while (g.measureText(title).width > w - 230 && fs > 30);
      { const ty = sub ? 90 : h / 2 + 4, tg = g.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2); tg.addColorStop(0, '#fff1c4'); tg.addColorStop(1, '#d4a045'); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(title, w / 2 + 2, ty + 3); g.fillStyle = tg; g.fillText(title, w / 2, ty); }
      if (sub) { g.font = '600 32px Georgia, "Times New Roman", serif'; g.fillStyle = '#d6bd84'; g.fillText(sub.split('').join('\u200a'), w / 2, 164); }
    });
    const sealTex = canvasTex(512, 512, (g, w) => {
      const c = w / 2; g.fillStyle = '#c9a24c'; g.fillRect(0, 0, w, w);
      g.fillStyle = '#172650'; g.beginPath(); g.arc(c, c, 246, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e0bd63'; g.lineWidth = 9; g.beginPath(); g.arc(c, c, 232, 0, Math.PI * 2); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(c, c, 172, 0, Math.PI * 2); g.stroke();
      const txt = 'PETSTARWAY \u2605 STARLIGHT MEMORIAL \u2605 '; g.fillStyle = '#f2d58e'; g.font = '700 32px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < txt.length; i++) { const a = -Math.PI / 2 + (i / txt.length) * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * 202, c + Math.sin(a) * 202); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, 0); g.restore(); }
      star(g, c, c - 6, 118, '#e3bf62'); paw(g, c, c + 4, 46, '#172650');
      for (let i = 0; i < 9; i++) { const a = Math.PI * 0.22 + (i / 8) * Math.PI * 0.56; star(g, c + Math.cos(a) * 146, c + Math.sin(a) * 146, 10, '#e3bf62'); }
    });
    const rugTex = (base, edge) => canvasTex(512, 320, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      g.strokeStyle = edge; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
      g.globalAlpha = 0.35; for (let x = 70; x < w - 50; x += 46) for (let y = 66; y < h - 46; y += 46) star(g, x, y, 6, edge); g.globalAlpha = 1;
      g.strokeStyle = edge; g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h / 2, 90, 60, 0, 0, Math.PI * 2); g.stroke(); star(g, w / 2, h / 2, 34, edge);
    });
    const rug = (G, w, d, z, tex) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), std({ map: tex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.052, z); G.add(m); return m; };
    const lit = (tex, k = 0.28) => std({ map: tex, roughness: 0.45, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k });
    // 반원(부채꼴) 판: 바닥에서 위로 h만큼 (lz 쪽으로 볼록)
    const arcGeo = (ro, ri, a, h) => { const s = new T.Shape(), N = 30; for (let i = 0; i <= N; i++) { const t = -a + 2 * a * i / N; const x = Math.sin(t) * ro, y = -Math.cos(t) * ro; i ? s.lineTo(x, y) : s.moveTo(x, y); } for (let i = N; i >= 0; i--) { const t = -a + 2 * a * i / N; s.lineTo(Math.sin(t) * ri, -Math.cos(t) * ri); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; };
    const urnPlant = (P, x, z, k = 1) => {
      const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new T.Vector2((0.17 + 0.15 * Math.sin(Math.PI * Math.min(1, s * 1.05))) * k, s * 0.72 * k)); }
      mesh(P, new T.LatheGeometry(pts, 22), K.cream, x, 0, z);
      const rim = mesh(P, new T.TorusGeometry(0.2 * k, 0.025 * k, 8, 24), K.gold, x, 0.72 * k, z); rim.rotation.x = Math.PI / 2;
      cyl(P, 0.025, 0.03, 0.7 * k, K.walnutD, x, 1.0 * k, z, 8);
      sph(P, 0.4 * k, K.leaf, x, 1.32 * k, z); sph(P, 0.26 * k, K.leaf, x, 1.86 * k, z);
    };
    const sconce = (P, x, y, z) => { box(P, 0.2, 0.36, 0.05, K.gold, x, y, z + 0.03); const arm = cyl(P, 0.025, 0.025, 0.3, K.gold, x, y - 0.06, z + 0.18, 8); arm.rotation.x = Math.PI / 2; cyl(P, 0.07, 0.12, 0.24, K.shade, x, y + 0.12, z + 0.32, 18); glow(P, x, y + 0.16, z + 0.34, 1.7); };
    const frame = (P, x0, x1, y0, y1, m, t, z) => { box(P, x1 - x0, t, t, m, (x0 + x1) / 2, y0, z); box(P, x1 - x0, t, t, m, (x0 + x1) / 2, y1, z); box(P, t, y1 - y0 - t, t, m, x0, (y0 + y1) / 2, z); box(P, t, y1 - y0 - t, t, m, x1, (y0 + y1) / 2, z); };
    const column = (P, x, z, h) => { box(P, 0.78, 0.24, 0.78, K.cream, x, 0.12, z); box(P, 0.6, h - 0.6, 0.6, K.cream, x, h / 2, z); for (const ox of [-0.2, 0, 0.2]) box(P, 0.06, h - 1.0, 0.02, K.trim, x + ox, h / 2, z + 0.31); box(P, 0.74, 0.1, 0.74, K.gold, x, h - 0.32, z); box(P, 0.86, 0.26, 0.86, K.cream, x, h - 0.13, z); };

    // ---- 장난감 (선반 · 진열장 · 작업대) ----
    const toy = (P, kind, x, y, z, i) => {
      const c = (k) => TOY[(i + k) % TOY.length];
      if (kind === 0) { const m = i % 2 ? TOY[6] : TOY[4]; sph(P, 0.13, m, x, y + 0.14, z, 1, 1.1, 0.9); sph(P, 0.1, m, x, y + 0.35, z); for (const s of [-1, 1]) { sph(P, 0.04, m, x + s * 0.075, y + 0.43, z); sph(P, 0.045, m, x + s * 0.12, y + 0.08, z + 0.05); } sph(P, 0.04, TOY[5], x, y + 0.33, z + 0.085); }
      else if (kind === 1) { for (let k = 0; k < 3; k++) box(P, 0.13, 0.13, 0.13, c(k), x + (k - 1) * 0.145, y + 0.065, z, 0.1 * k); box(P, 0.13, 0.13, 0.13, c(3), x - 0.07, y + 0.195, z, 0.4); box(P, 0.13, 0.13, 0.13, c(4), x + 0.07, y + 0.195, z, -0.2); }
      else if (kind === 2) { sph(P, 0.12, TOY[1], x, y + 0.1, z, 1.3, 0.8, 0.9); sph(P, 0.075, TOY[1], x + 0.1, y + 0.23, z); const b = cone(P, 0.03, 0.08, TOY[0], x + 0.19, y + 0.22, z); b.rotation.z = -Math.PI / 2; }
      else if (kind === 3) { const m = i % 2 ? TOY[5] : TOY[6]; sph(P, 0.12, m, x, y + 0.15, z, 1.5, 0.85, 0.85); sph(P, 0.095, m, x + 0.17, y + 0.27, z); for (const s of [-1, 1]) { sph(P, 0.035, TOY[6], x + 0.15, y + 0.3, z + s * 0.08, 0.6, 1.4, 1); cyl(P, 0.025, 0.025, 0.12, m, x + (s < 0 ? -0.1 : 0.1), y + 0.05, z, 6); } sph(P, 0.025, TOY[0], x + 0.25, y + 0.25, z); }
      else if (kind === 4) { const m = i % 2 ? TOY[7] : TOY[1]; sph(P, 0.12, m, x, y + 0.14, z, 0.95, 1.2, 0.9); sph(P, 0.085, m, x, y + 0.34, z + 0.01); for (const s of [-1, 1]) cone(P, 0.03, 0.07, m, x + s * 0.05, y + 0.43, z); const tl = mesh(P, new T.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), m, x + 0.1, y + 0.08, z - 0.02); tl.rotation.y = Math.PI / 2; }
      else if (kind === 5) { sph(P, 0.11, c(0), x - 0.06, y + 0.11, z); sph(P, 0.07, c(2), x + 0.13, y + 0.07, z + 0.03); }
      else { const fr = box(P, 0.3, 0.24, 0.03, K.gold, x, y + 0.13, z - 0.04); fr.rotation.x = -0.12; const pic = box(P, 0.24, 0.18, 0.012, c(1), x, y + 0.13, z - 0.02); pic.rotation.x = -0.12; }
    };

    // ===== 서쪽: 안내데스크 =====
    { const G = station(-1);
      // 네이비 벽판 앞면이 맵 벽(벽지)과 같은 면(0.42)에 있어서 문장 아래가 줄무늬로 깜빡였음(z-fighting) → 벽판 · 장식을 8cm 앞으로
      box(G, 10.4, 6.0, 0.32, K.navy, 0, 3.0, 0.34);
      frame(G, -4.95, 4.95, 0.5, 5.85, K.gold, 0.07, 0.53);
      for (const sx of [-1, 1]) column(G, sx * 5.5, 0.38, 6.4);
      box(G, 11.9, 0.34, 0.86, K.cream, 0, 6.57, 0.43); box(G, 11.6, 0.07, 0.8, K.gold, 0, 6.37, 0.43); box(G, 10.4, 0.24, 0.42, K.cream, 0, 0.12, 0.45);
      { mesh(G, new T.CircleGeometry(1.25, 56), lit(sealTex, 0.22), 0, 3.4, 0.515); mesh(G, new T.TorusGeometry(1.29, 0.07, 10, 64), K.gold, 0, 3.4, 0.525); }
      { const tx = plaqueTex(nm(SIGNS.desk), 'INFORMATION'); box(G, 4.78, 1.15, 0.05, K.gold, 0, 5.12, 0.525); mesh(G, new T.PlaneGeometry(4.6, 0.99), lit(tx, 0.3), 0, 5.12, 0.57); } // 명패 글자판: 금판에서 1cm → 2cm
      for (const sx of [-1, 1]) sconce(G, sx * 3.25, 3.3, 0.5);
      // 반원 카운터: 호두나무 굽 · 네이비 몸통 · 금띠 · 대리석 상판 · 세로 금줄 · 별 문장
      const CZ = 0.7, A = 1.1, arc = (ro, ri, a, h, m, y) => mesh(G, arcGeo(ro, ri, a, h), m, 0, y, CZ);
      arc(2.6, 2.15, A, 0.12, K.walnutD, 0); arc(2.65, 2.1, A, 0.84, K.navy, 0.12);
      arc(2.675, 2.62, A, 0.05, K.gold, 0.84); arc(2.675, 2.62, A, 0.03, K.gold, 0.17); arc(2.8, 2.0, A + 0.03, 0.07, K.marble, 0.96);
      for (let i = -5; i <= 5; i++) { if (!i) continue; const t = (i / 5.6) * A; box(G, 0.035, 0.56, 0.02, K.gold, Math.sin(t) * 2.665, 0.5, CZ + Math.cos(t) * 2.665, t); }
      mesh(G, new T.CircleGeometry(0.27, 40), lit(sealTex, 0.22), 0, 0.52, CZ + 2.665);
      const top = (t, r) => [Math.sin(t) * r, CZ + Math.cos(t) * r], TY = 1.03;
      { const [x, z] = top(-0.62, 2.38); cyl(G, 0.1, 0.1, 0.015, K.walnutD, x, TY + 0.008, z); mesh(G, new T.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), K.gold, x, TY + 0.015, z); sph(G, 0.016, K.gold, x, TY + 0.1, z); }
      { const [x, z] = top(-0.28, 2.36); for (const s of [-1, 1]) { const p = box(G, 0.2, 0.012, 0.28, K.page, x + s * 0.1, TY + 0.012, z, -0.28); p.rotation.z = s * 0.08; } box(G, 0.03, 0.02, 0.29, K.navy, x, TY + 0.008, z, -0.28); }
      { const [x, z] = top(0.18, 2.36); for (let k = 0; k < 3; k++) { const b = box(G, 0.16, 0.22, 0.012, [K.navy, TOY[2], K.page][k], x + (k - 1) * 0.18, TY + 0.11, z, 0.18); b.rotation.x = -0.25; } }
      { const [x, z] = top(0.6, 2.32); const pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(new T.Vector2(0.05 + 0.055 * Math.sin(Math.PI * s), s * 0.28)); } mesh(G, new T.LatheGeometry(pts, 18), K.cream, x, TY, z);
        for (let i = 0; i < 7; i++) sph(G, 0.045, [TOY[0], TOY[5], TOY[4], TOY[1]][i % 4], x + Math.cos(i * 0.9) * 0.09, TY + 0.4 + (i % 3) * 0.05, z + Math.sin(i * 0.9) * 0.09);
        for (let i = 0; i < 4; i++) sph(G, 0.05, K.leaf, x + Math.cos(i * 1.6 + 0.4) * 0.11, TY + 0.33, z + Math.sin(i * 1.6 + 0.4) * 0.11, 1, 0.5, 1); }
      { const [x, z] = top(-0.92, 2.3); cyl(G, 0.08, 0.09, 0.03, K.gold, x, TY + 0.015, z); cyl(G, 0.012, 0.012, 0.36, K.gold, x, TY + 0.2, z, 8); cyl(G, 0.06, 0.11, 0.14, K.shade, x, TY + 0.4, z, 18); glow(G, x, TY + 0.42, z, 0.9); }
      // 줄 서는 금 기둥 + 벨벳 줄 · 화분 · 러그
      const post = (x, z) => { cyl(G, 0.16, 0.18, 0.04, K.gold, x, 0.02, z); cyl(G, 0.032, 0.032, 0.9, K.gold, x, 0.47, z, 10); sph(G, 0.055, K.gold, x, 0.95, z); };
      for (const sx of [-1, 1]) { post(sx * 3.3, 2.0); post(sx * 3.3, 3.9); const c3 = new T.QuadraticBezierCurve3(new T.Vector3(sx * 3.3, 0.88, 2.0), new T.Vector3(sx * 3.3, 0.6, 2.95), new T.Vector3(sx * 3.3, 0.88, 3.9)); G.add(new T.Mesh(new T.TubeGeometry(c3, 16, 0.026, 6), K.velvet)); solid(G, sx * 3.3 - 0.22, sx * 3.3 + 0.22, 1.8, 4.1); }
      for (const sx of [-1, 1]) { urnPlant(G, sx * 4.5, 1.25); solid(G, sx * 4.5 - 0.42, sx * 4.5 + 0.42, 0.85, 1.65); }
      rug(G, 8.0, 4.6, 3.35, rugTex('#1c2b52', '#d4ab52'));
      mesh(G, arcGeo(2.08, 0.01, A, 0.28), K.walnut, 0, 0, CZ); box(G, 4.0, 0.28, 0.5, K.walnut, 0, 0.14, 0.7);
      staffAt(G, '#2b3d6b', 0, 1.4, () => (SIGNS.staffDesk[langIdx()] || SIGNS.staffDesk[0]), 0.28);
      solid(G, -5.9, 5.9, 0, 0.82); solid(G, -2.9, 2.9, 0.82, 3.5);
      hit(G, 5.8, 1.3, 2.9, 0, 0.65, 2.1, 'desk'); hit(G, 1.0, 1.9, 1.0, 0, 0.95, 1.35, 'desk'); hit(G, 10.4, 6.4, 0.3, 0, 3.2, 0.45, 'desk');
    }

    // ===== 동쪽: 추억 공방 =====
    { const G = station(1), W2 = 10.4, Dp = 0.55, Z0 = 0.06;
      box(G, W2, 5.6, 0.06, K.cream, 0, 2.8, Z0 + 0.03);
      for (const x of [-W2 / 2, -W2 / 6, W2 / 6, W2 / 2]) box(G, 0.12, 5.6, Dp, K.walnut, x, 2.8, Z0 + Dp / 2);
      box(G, W2 + 0.3, 0.16, Dp + 0.14, K.walnut, 0, 5.66, Z0 + Dp / 2 + 0.04);
      box(G, W2, 0.95, Dp + 0.06, K.walnutD, 0, 0.475, Z0 + Dp / 2 + 0.03);
      for (let i = 0; i < 6; i++) { const x = -W2 / 2 + W2 / 12 + i * W2 / 6; box(G, W2 / 6 - 0.14, 0.72, 0.02, K.walnut, x, 0.5, Z0 + Dp + 0.07); sph(G, 0.032, K.gold, x + (i % 2 ? -0.62 : 0.62), 0.56, Z0 + Dp + 0.09); }
      box(G, W2 + 0.06, 0.04, Dp + 0.1, K.marble, 0, 0.97, Z0 + Dp / 2 + 0.05);
      for (const y of [2.1, 3.25, 4.4]) { box(G, W2 - 0.1, 0.05, Dp - 0.04, K.walnut, 0, y, Z0 + Dp / 2); box(G, W2 - 0.2, 0.015, 0.03, K.led, 0, y - 0.034, Z0 + Dp - 0.1); }
      box(G, W2 - 0.2, 0.015, 0.03, K.led, 0, 5.546, Z0 + Dp - 0.1);
      // 선반 예시 장난감은 뺌 (2026-12-09 태현님 요청) — 실제 상품이 올라갈 자리
      for (const sx of [-1, 1]) column(G, sx * 5.55, 0.38, 6.9);
      box(G, 11.9, 0.34, 0.86, K.cream, 0, 7.07, 0.43); box(G, 11.6, 0.07, 0.8, K.gold, 0, 6.87, 0.43);
      { box(G, 5.0, 1.24, 0.1, K.navy, 0, 6.3, 0.36); const tx = plaqueTex(nm(SIGNS.shop), 'MEMORY WORKSHOP'); box(G, 4.78, 1.15, 0.05, K.gold, 0, 6.3, 0.42); mesh(G, new T.PlaneGeometry(4.6, 0.99), lit(tx, 0.3), 0, 6.3, 0.465); } // 명패 글자판: 금판에서 7mm → 2cm
      // 가운데 작업대 (주문도 여기서) + 빈 돌림판 + 작업등 + 의자 2개 (예시 피규어 없음)
      const BZ = 3.35, BY = 0.92;
      box(G, 3.5, 0.09, 1.35, K.walnut, 0, BY, BZ); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(G, 0.1, BY - 0.05, 0.1, K.cream, sx * 1.62, (BY - 0.05) / 2, BZ + sz * 0.56); box(G, 3.3, 0.04, 1.15, K.walnutD, 0, 0.26, BZ);
      box(G, 3.52, 0.025, 0.02, K.gold, 0, BY - 0.03, BZ + 0.68);
      cyl(G, 0.24, 0.26, 0.05, K.gold, -0.85, BY + 0.07, BZ + 0.1);
      for (const [x, z, k] of [[-1.5, BZ - 0.3, 0], [-1.3, BZ + 0.3, 2], [-1.55, BZ + 0.05, 3]]) cyl(G, 0.06, 0.06, 0.09, TOY[k], x, BY + 0.09, z, 14);
      for (let i = 0; i < 4; i++) { const t = cyl(G, 0.01, 0.01, 0.24, K.walnutD, 0.2 + i * 0.1, BY + 0.055, BZ + 0.42, 6); t.rotation.z = Math.PI / 2; t.rotation.y = 0.25 * i; }
      { cyl(G, 0.1, 0.12, 0.03, K.gold, 1.45, BY + 0.06, BZ + 0.35); const a1 = cyl(G, 0.014, 0.014, 0.5, K.gold, 1.45, BY + 0.3, BZ + 0.35, 8); a1.rotation.z = 0.25; cyl(G, 0.05, 0.11, 0.14, K.shade, 1.36, BY + 0.58, BZ + 0.35, 18); glow(G, 1.36, BY + 0.55, BZ + 0.35, 1.0); }
      for (const sx of [-1, 1]) { const x = sx * 0.85, z = BZ + 1.15; cyl(G, 0.22, 0.22, 0.08, K.velvet, x, 0.66, z, 20); mesh(G, new T.TorusGeometry(0.22, 0.02, 6, 24), K.gold, x, 0.62, z).rotation.x = Math.PI / 2; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6, l = cyl(G, 0.018, 0.018, 0.62, K.gold, x + Math.cos(a) * 0.15, 0.31, z + Math.sin(a) * 0.15, 6); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); } solid(G, x - 0.28, x + 0.28, z - 0.28, z + 0.28); }
      // 유리 진열장 8개 (2026-12-10 태현님 요청: 테마2처럼 손님이 만든 장난감을 전시, 테마2도 8개)
      // 남쪽(+lx)은 가운데 통로에서 공방으로 들어오는 빨간 카펫이라 비워 두고 2개만 나란히, 북쪽(-lx) 빈 바닥에 2열 × 3줄
      // 진열장마다 3칸(가운데 받침 위 1 + 양옆 2) → 24칸, 그 다음 뒷벽 호두나무 선반 2단(24칸) → 최대 40칸만 씀. showSlots = 월드 좌표
      const slotAt = (lx, y, lz, max, k) => { G.updateMatrixWorld(true); const p = new T.Vector3(lx, y, lz).applyMatrix4(G.matrixWorld); showSlots.push({ x: p.x, y: p.y, z: p.z, max, k, ry: -Math.PI / 2 }); };
      for (const [vx, vz] of [[-4.25, 3.15], [4.25, 3.15], [-6.45, 3.15], [6.45, 3.15], [-4.25, 5.25], [-6.45, 5.25], [-4.25, 7.35], [-6.45, 7.35]]) { const sx = Math.sign(vx);
        box(G, 1.5, 0.82, 0.92, K.walnutD, vx, 0.41, vz); box(G, 1.56, 0.04, 0.98, K.marble, vx, 0.84, vz);
        box(G, 1.52, 0.03, 0.94, K.gold, vx, 0.13, vz);
        box(G, 0.46, 0.14, 0.02, K.gold, vx, 0.6, vz + 0.466);
        const gl = box(G, 1.42, 0.78, 0.84, glass, vx, 1.25, vz); gl.renderOrder = 3;
        for (const ox of [-0.71, 0.71]) for (const oz of [-0.42, 0.42]) box(G, 0.03, 0.8, 0.03, K.gold, vx + ox, 1.25, vz + oz);
        box(G, 1.5, 0.05, 0.92, K.walnutD, vx, 1.665, vz);
        box(G, 1.3, 0.012, 0.03, K.led, vx, 1.634, vz);
        box(G, 0.4, 0.1, 0.4, K.cream, vx, 0.91, vz);
        glow(G, vx, 1.6, vz, 0.55);
        solid(G, vx - 0.8, vx + 0.8, vz - 0.5, vz + 0.5); hit(G, 1.6, 1.7, 1.0, vx, 0.85, vz, 'shop');
        slotAt(vx, 0.962, vz, 0.42, 'vitrine'); slotAt(vx - 0.47, 0.862, vz, 0.34, 'vitrine'); slotAt(vx + 0.47, 0.862, vz, 0.34, 'vitrine'); }
      for (const y of [2.127, 3.277]) for (let i = 0; i < 6; i++) for (const o of [-0.4, 0.4]) slotAt(-W2 / 2 + W2 / 12 + i * W2 / 6 + o, y, Z0 + Dp / 2 + 0.03, 0.4, 'shelf');
      toyMaker = toy;
      rug(G, 8.4, 4.4, 3.3, rugTex('#5b1a24', '#d4ab52'));
      staffAt(G, '#7a4a32', 0.15, 2.2, () => (SIGNS.staffShop[langIdx()] || SIGNS.staffShop[0]));
      solid(G, -5.95, 5.95, 0, 0.8); solid(G, -1.95, 1.95, 1.5, 4.08);
      hit(G, 3.7, 1.4, 1.5, 0, 0.7, BZ, 'shop'); hit(G, 1.0, 1.9, 1.0, 0, 0.95, 2.2, 'shop'); hit(G, 10.4, 5.8, 0.7, 0, 2.9, 0.4, 'shop');
    }

    // ===== 나머지 벽: 흰 벽기둥 · 금테 몰딩 판 · 벽등 · 벤치 · 화분 =====
    // 2026-12-14 깜빡임: 벽지(맵 _8)가 기준면보다 2.8cm 앞에 있어 몰딩 · 금테 앞면이 벽지와 1~4cm밖에 안 떨어짐 → 휴대폰(16비트 깊이)에서 몰딩 테두리가 깜빡임. 벽 장식 전체를 DZ만큼 앞으로
    const DZ = 0.04;
    const deco = (G, bays, pil, lamps) => {
      for (const p of pil) { box(G, 0.72, 0.5, 0.26, K.cream, p, 0.25, 0.13 + DZ); box(G, 0.62, 11.4, 0.16, K.trim, p, 6.0, 0.08 + DZ); box(G, 0.76, 0.1, 0.22, K.gold, p, 11.65, 0.11 + DZ); box(G, 0.84, 0.34, 0.26, K.cream, p, 11.87, 0.13 + DZ); if (lamps) sconce(G, p, 4.4, 0.175 + DZ); }
      for (const [a, b] of bays) {
        const x0 = a + 0.45, x1 = b - 0.45; if (x1 - x0 < 0.8) continue;
        box(G, b - a, 0.1, 0.07, K.trim, (a + b) / 2, 1.35, 0.035 + DZ); box(G, b - a, 0.14, 0.08, K.trim, (a + b) / 2, 0.07, 0.04 + DZ); box(G, b - a, 0.08, 0.06, K.gold, (a + b) / 2, 9.4, 0.03 + DZ);
        frame(G, x0, x1, 0.35, 1.1, K.trim, 0.06, 0.04 + DZ); frame(G, x0, x1, 1.75, 8.6, K.trim, 0.08, 0.045 + DZ); frame(G, x0 + 0.18, x1 - 0.18, 1.93, 8.42, K.gold, 0.025, 0.04 + DZ);
        frame(G, x0, x1, 9.8, 11.2, K.trim, 0.06, 0.04 + DZ);
      }
    };
    { const G = new T.Group(); G.position.set(0, Y, H.z0); hallG.add(G);
      deco(G, [[H.x0, -19.6], [-19.6, -14], [-14, -8.4], [-8.4, -5.3], [5.3, 8.4], [8.4, 14], [14, 19.6], [19.6, H.x1]], [-19.6, -14, -8.4, 8.4, 14, 19.6], true); }
    { const G = station(-1); deco(G, [[ZC - H.z1, -11.2], [-11.2, -5.95], [5.95, 11.2], [11.2, ZC - H.z0]], [-11.2, 11.2], true); box(G, 11.9, 0.08, 0.06, K.gold, 0, 9.4, 0.03 + DZ); frame(G, -5.5, 5.5, 9.8, 11.2, K.trim, 0.06, 0.04 + DZ);
      const bz = -8.57; box(G, 2.4, 0.08, 0.62, K.walnut, bz, 0.46, 0.55); box(G, 2.3, 0.1, 0.56, K.velvet, bz, 0.55, 0.55); for (const sx of [-1, 1]) box(G, 0.08, 0.42, 0.56, K.walnutD, bz + sx * 1.1, 0.21, 0.55); solid(G, bz - 1.25, bz + 1.25, 0, 0.9);
      }
    // 2026-12-14 마감: 앞벽(정면 안쪽 z -18.98) 벽기둥만 걸레받이가 없어 흰 벽이 바닥에 그대로 닿아 보였음 → 다른 벽과 같은 걸레받이(높이 14cm)를 창 · 문 사이 벽마다
    { const ops = [...U.openings].sort((a, b) => a[0] - b[0]); let x = H.x0; for (const [a, b] of [...ops, [H.x1, H.x1]]) { if (a - x > 0.05) box(hallG, a - x, 0.14, 0.08, K.trim, (x + a) / 2, Y + 0.07, H.z1 - 0.045); x = b; } }
    { const G = station(1); deco(G, [[H.z0 - ZC, -11.2], [-11.2, -5.95], [5.95, 11.2], [11.2, H.z1 - ZC]], [-11.2, 11.2], true); box(G, 11.9, 0.08, 0.06, K.gold, 0, 9.4, 0.03 + DZ); frame(G, -5.5, 5.5, 9.8, 11.2, K.trim, 0.06, 0.04 + DZ);
      const bz = 8.57; box(G, 2.4, 0.08, 0.62, K.walnut, bz, 0.46, 0.55); box(G, 2.3, 0.1, 0.56, K.velvet, bz, 0.55, 0.55); for (const sx of [-1, 1]) box(G, 0.08, 0.42, 0.56, K.walnutD, bz + sx * 1.1, 0.21, 0.55); solid(G, bz - 1.25, bz + 1.25, 0, 0.9);
      }

    // ===== 앞쪽 오른편: 방명록대 (옛 제단 자리) =====
    { const G = new T.Group(); G.position.set((U.altar[0] + U.altar[1]) / 2, Y, (U.altar[2] + U.altar[3]) / 2); G.rotation.y = -Math.PI / 2; hallG.add(G);
      box(G, 0.7, 0.06, 0.52, K.walnutD, 0, 0.03, 0); cyl(G, 0.09, 0.12, 0.08, K.gold, 0, 0.1, 0, 16); cyl(G, 0.055, 0.055, 0.86, K.gold, 0, 0.55, 0, 12);
      const tp = box(G, 0.72, 0.06, 0.52, K.walnut, 0, 1.04, 0); tp.rotation.x = 0.32; const ed = box(G, 0.74, 0.03, 0.03, K.gold, 0, 0.96, 0.27); ed.rotation.x = 0.32;
      for (const s of [-1, 1]) { const p = box(G, 0.27, 0.014, 0.36, K.page, s * 0.14, 1.085, -0.01); p.rotation.set(0.32, 0, s * 0.06); }
      { const tx = plaqueTex(nm(SIGNS.altar), ''); const p = mesh(G, new T.PlaneGeometry(0.62, 0.133), lit(tx, 0.3), 0, 0.82, 0.07); p.rotation.x = -0.1; }
      box(G, 0.66, 0.16, 0.02, K.gold, 0, 0.82, 0.055).rotation.x = -0.1;
      G.updateMatrixWorld(true); solid(G, -0.45, 0.45, -0.35, 0.35); hit(G, 0.8, 1.3, 0.7, 0, 0.65, 0, 'altar'); }

    // ===== 백악관 실내 장식 (2026-12-09 태현님 요청: 썰렁하지 않게) =====
    // 뒤쪽 벽난로 2개(대리석 + 금테 거울 + 촛대 · 시계) 앞 소파 자리, 계단 양옆 깃발, 앞쪽 왼편 그랜드 피아노,
    // 가운데 샹들리에 아래 꽃 장식 원탁, 벽마다 콘솔 테이블 + 거울, 구석마다 야자 화분
    const lacq = new T.MeshPhysicalMaterial({ color: 0x0c0c10, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 });
    const mirrorM = std({ color: 0xc9d3dc, metalness: 0.95, roughness: 0.12 });
    const soot = std({ color: 0x17120e, roughness: 0.95 });
    const flameT = canvasTex(64, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.72, 2, w / 2, h * 0.6, h * 0.55); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.35, 'rgba(255,190,80,0.9)'); gr.addColorStop(0.7, 'rgba(240,90,20,0.45)'); gr.addColorStop(1, 'rgba(200,40,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 4); g.quadraticCurveTo(w * 0.95, h * 0.62, w / 2, h - 4); g.quadraticCurveTo(w * 0.05, h * 0.62, w / 2, 4); g.fill(); });
    const flameM = new T.SpriteMaterial({ map: flameT, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const flower = (P, x, y, z, R, n, cols) => { for (let i = 0; i < n; i++) { const u = rnd() * Math.PI * 2, v = Math.acos(1 - rnd() * 0.95), r = R * (0.75 + rnd() * 0.25); sph(P, R * 0.17, cols[i % cols.length], x + Math.sin(v) * Math.cos(u) * r, y + Math.cos(v) * r * 0.9, z + Math.sin(v) * Math.sin(u) * r); } for (let i = 0; i < Math.round(n / 3); i++) { const u = rnd() * Math.PI * 2; sph(P, R * 0.2, K.leaf, x + Math.cos(u) * R * 0.95, y + R * 0.15, z + Math.sin(u) * R * 0.95, 1, 0.45, 1); } };
    const FL = [K.page, TOY[4], std({ color: 0xc8243a, roughness: 0.6 }), TOY[5], std({ color: 0xf6c8d4, roughness: 0.6 })];
    const vase = (P, x, y, z, k = 1) => { const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new T.Vector2((0.07 + 0.09 * Math.sin(Math.PI * Math.min(1, s * 1.1)) + (s > 0.85 ? (s - 0.85) * 0.5 : 0)) * k, s * 0.36 * k)); } mesh(P, new T.LatheGeometry(pts, 20), K.cream, x, y, z); mesh(P, new T.TorusGeometry(0.1 * k, 0.012 * k, 6, 20), K.gold, x, y + 0.36 * k, z).rotation.x = Math.PI / 2; };
    // 2026-12-14 깜빡임: 그림 면이 크림 매트 앞면과 3mm, 매트가 금 액자와 2.5cm, 액자 아래 단이 몰딩 앞면과 5mm라 휴대폰에서 그림 전체가 깜빡임 → 벽 장식(DZ)만큼 띄우고 층마다 1.5cm 이상 간격
    const painting = (P, x, y, z0, w, h, id) => { const z = z0 + DZ;
      box(P, w + 0.3, h + 0.3, 0.12, K.gold, x, y, z + 0.06); box(P, w + 0.08, h + 0.08, 0.03, K.cream, x, y, z + 0.13);
      const m = std({ color: 0xffffff, roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0.12, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), pl = mesh(P, new T.PlaneGeometry(w, h), m, x, y, z + 0.16);
      new T.TextureLoader(LM).load((globalThis.__glbMap || {})['promo-' + id] || `${assetBase}theme4/promo/${id}.jpg`, (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; m.map = tx; m.emissiveMap = tx; m.needsUpdate = true; });
      box(P, w * 0.45, 0.04, 0.12, K.gold, x, y + h / 2 + 0.24, z + 0.18); glow(P, x, y + h / 2 + 0.1, z + 0.32, Math.max(1.2, w * 0.9));
      box(P, w * 0.28, 0.14, 0.06, K.gold, x, y + h / 2 + 0.2, z + 0.05); sph(P, 0.07, K.gold, x, y + h / 2 + 0.34, z + 0.05);
      void pl;
    };
    const mirror = (P, x, y, z, w, h) => { box(P, w, h, 0.08, K.gold, x, y, z + 0.04); box(P, w - 0.16, h - 0.16, 0.02, mirrorM, x, y, z + 0.085); box(P, w * 0.3, 0.16, 0.06, K.gold, x, y + h / 2 + 0.06, z + 0.05); sph(P, 0.07, K.gold, x, y + h / 2 + 0.2, z + 0.05); };
    // 촛대 = 손때 묻은 놋(살짝 거친 금속), 초 · 불꽃 · 선반 빛은 candleKit (mergeHall 뒤, 2026-12-14). rnd() 한 번 = 예전과 같은 횟수
    const cdBrass = std({ color: 0xb58e50, metalness: 0.88, roughness: 0.36, envMapIntensity: 1.2, emissive: 0x3a2508, emissiveIntensity: 0.25 });
    const candle = (P, x, y, z) => { const q = rnd(); cyl(P, 0.06, 0.08, 0.03, cdBrass, x, y + 0.015, z, 16); cyl(P, 0.014, 0.02, 0.24, cdBrass, x, y + 0.15, z, 10); cyl(P, 0.034, 0.026, 0.02, cdBrass, x, y + 0.28, z, 16); hallCandles.push({ P, p: [x, y + 0.29, z], r: 0.017 + q * 0.003, h: 0.125 + (q * 7 % 1) * 0.035, col: 0xeee2c8, fk: 1.0, pool: [y + 0.003, 0.24, 0.32] }); };
    const console2 = (P, x, z, id) => { const dy = 0.09;
      hallSlot(P, 'console', x, 0, z + 0.3, 0, 1.0, () => { box(P, 1.7, 0.05, 0.46, K.marble, x, 0.95, z + 0.25); box(P, 1.56, 0.13, 0.4, K.gold, x, 0.86, z + 0.24); for (const s of [-1, 1]) { const l = cyl(P, 0.03, 0.05, 0.81, K.gold, x + s * 0.7, 0.4, z + 0.3, 10); l.rotation.z = s * 0.08; } });
      painting(P, x, 2.6, z, 1.45, 1.45, id); vase(P, x, 0.885 + dy, z + 0.28, 0.8); flower(P, x, 1.3 + dy, z + 0.28, 0.22, 16, FL);
      for (const s of [-1, 1]) { cyl(P, 0.07, 0.08, 0.03, K.gold, x + s * 0.6, 0.9 + dy, z + 0.28, 12); cyl(P, 0.012, 0.012, 0.3, K.gold, x + s * 0.6, 1.05 + dy, z + 0.28, 6); cyl(P, 0.06, 0.1, 0.14, K.shade, x + s * 0.6, 1.25 + dy, z + 0.28, 16); glow(P, x + s * 0.6, 1.26 + dy, z + 0.28, 0.8); } };
    const palm = (P, x, z) => { urnPlant0(P, x, z); const n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * 0.3, t = 0.55 + rnd() * 0.35; const lf = sph(P, 0.5, K.leaf, x + Math.cos(a) * 0.42, 2.05 - t * 0.25, z + Math.sin(a) * 0.42, 0.22, 0.05, 1.0); lf.rotation.set(0, -a + Math.PI / 2, 0); lf.rotateX(t); } cyl(P, 0.05, 0.07, 1.3, K.walnut, x, 1.3, z, 8); };
    const urnPlant0 = (P, x, z) => { const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new T.Vector2(0.2 + 0.16 * Math.sin(Math.PI * Math.min(1, s * 1.05)), s * 0.75)); } mesh(P, new T.LatheGeometry(pts, 22), K.cream, x, 0, z); mesh(P, new T.TorusGeometry(0.23, 0.028, 8, 24), K.gold, x, 0.75, z).rotation.x = Math.PI / 2; cyl(P, 0.21, 0.21, 0.03, K.walnutD, x, 0.72, z, 16); };
    const settee = (P, x, z, ry) => hallSlot(P, 'sofa', x, 0, z, ry, 1.1, () => settee0(P, x, z, ry));
    const settee0 = (P, x, z, ry) => { const S2 = new T.Group(); S2.position.set(x, 0, z); S2.rotation.y = ry; P.add(S2);
      box(S2, 1.75, 0.14, 0.74, K.walnutD, 0, 0.33, 0); box(S2, 1.6, 0.15, 0.62, K.velvet, 0, 0.47, 0.03); box(S2, 1.66, 0.6, 0.14, K.velvet, 0, 0.78, -0.31); box(S2, 1.7, 0.05, 0.16, K.gold, 0, 1.1, -0.31);
      for (const s of [-1, 1]) { box(S2, 0.13, 0.3, 0.7, K.velvet, s * 0.82, 0.58, 0); box(S2, 0.15, 0.04, 0.72, K.gold, s * 0.82, 0.74, 0); for (const zz of [-0.3, 0.3]) cone(S2, 0.035, 0.26, K.gold, s * 0.78, 0.13, zz).rotation.x = Math.PI; } };
    const floralTable = (P, x, z, r) => { const pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(new T.Vector2(0.1 + 0.18 * Math.pow(1 - s, 2.2) + (s > 0.9 ? 0.06 : 0), s * 0.74)); } mesh(P, new T.LatheGeometry(pts, 24), K.gold, x, 0, z); cyl(P, r, r, 0.06, K.marble, x, 0.77, z, 40); mesh(P, new T.TorusGeometry(r, 0.025, 6, 40), K.gold, x, 0.77, z).rotation.x = Math.PI / 2;
      vase(P, x, 0.8, z, 1.25 * Math.max(0.8, r / 0.82)); flower(new T.Group(), x, 1.25 + r * 0.42, z, r * 0.68, Math.round(80 * r), FL); }; // (2026-12-25 대표 지시) 원탁 위 분홍 꽃 덩어리는 뺌. 뒤 무작위 값이 바뀌지 않게 rnd 는 그대로 씀(화면에 안 붙임)
    // -- 뒤쪽 벽난로 + 소파 자리 --
    { const G = new T.Group(); G.position.set(0, Y, H.z0); hallG.add(G);
      for (const c of [-11.2, 11.2]) {
        box(G, 3.3, 0.06, 0.95, K.marble, c, 0.03, 0.48);
        for (const s of [-1, 1]) { box(G, 0.42, 1.55, 0.36, K.marble, c + s * 1.28, 0.78, 0.19); box(G, 0.46, 0.08, 0.4, K.gold, c + s * 1.28, 1.52, 0.2); }
        box(G, 3.0, 0.42, 0.38, K.marble, c, 1.75, 0.2); box(G, 2.2, 0.05, 0.02, K.gold, c, 1.75, 0.395); box(G, 3.45, 0.08, 0.56, K.marble, c, 2.0, 0.28);
        box(G, 2.14, 1.34, 0.12, soot, c, 0.67, 0.09); /* 2026-12-14: 벽 몰딩(DZ로 앞에 나옴)과 2cm → 4cm */ box(G, 2.6, 0.04, 0.04, K.gold, c, 0.1, 0.9);
        for (const [dx, a] of [[-0.25, 0.3], [0.2, -0.25], [0, 0]]) { const lg = cyl(G, 0.07, 0.07, 0.75, K.walnutD, c + dx, 0.14 + (a === 0 ? 0.11 : 0), 0.35, 10); lg.rotation.z = Math.PI / 2; lg.rotation.y = a; }
        for (const [dx, k] of [[-0.25, 0.85], [0.05, 1.1], [0.32, 0.8]]) { const f = new T.Sprite(flameM); f.position.set(c + dx, 0.42 * k, 0.38); f.scale.set(0.34 * k, 0.6 * k, 1); G.add(f); hallFlames.push({ s: f, w: 0.34 * k, h: 0.6 * k, ph: rnd() * 9 }); }
        glow(G, c, 0.45, 0.6, 2.4);
        painting(G, c, 3.7, 0, 2.2, 2.2, c < 0 ? 'b01' : 'b02');
        candle(G, c - 1.4, 2.04, 0.28); candle(G, c + 1.4, 2.04, 0.28);
        box(G, 0.34, 0.42, 0.18, K.walnutD, c, 2.25, 0.28); mesh(G, new T.CircleGeometry(0.12, 24), K.page, c, 2.29, 0.372); box(G, 0.38, 0.04, 0.2, K.gold, c, 2.47, 0.28);
        for (const dx of [-0.8, 0.8]) hallSlot(G, 'vase', c + dx, 2.04, 0.3, 0, 0.75, () => vase(G, c + dx, 2.04, 0.3, 0.55));
        solid(G, c - 1.75, c + 1.75, 0, 1.0);
        // 소파 자리: 크림 러그 · 마주 보는 소파 2개 · 대리석 탁자
        { const rg = new T.Mesh(new T.PlaneGeometry(4.8, 3.9), std({ map: rugTex('#efe3c8', '#bf9440'), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rg.rotation.x = -Math.PI / 2; rg.position.set(c, 0.024, 3.3); G.add(rg); } // 실내 바닥 판(0.012)과 같은 높이였음 → 1.2cm 위
        settee(G, c - 1.6, 3.3, Math.PI / 2); settee(G, c + 1.6, 3.3, -Math.PI / 2);
        hallSlot(G, 'armchair', c, 0, 5.05, Math.PI, 1.05);
        box(G, 1.2, 0.05, 0.7, K.marble, c, 0.46, 3.3); box(G, 1.1, 0.06, 0.6, K.gold, c, 0.41, 3.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(G, 0.025, 0.025, 0.4, K.gold, c + sx * 0.5, 0.2, 3.3 + sz * 0.26, 6);
        vase(G, c, 0.485, 3.3, 0.5); flower(G, c, 0.78, 3.3, 0.14, 12, FL);
        solid(G, c - 2.1, c + 2.1, 2.8, 3.8); solid(G, c - 0.5, c + 0.5, 4.6, 5.5);
      }
      // 바깥쪽 벽 칸: 콘솔 테이블 + 거울, 구석 야자 화분
      for (const x of [-16.8, 16.8]) { console2(G, x, 0, x < 0 ? 'b09' : 'b13'); solid(G, x - 0.9, x + 0.9, 0, 0.55); }
      for (const x of [-21.3, 21.3]) { palm(G, x, 0.75); solid(G, x - 0.4, x + 0.4, 0.35, 1.15); }
    }
    // -- 계단 양옆 깃발 (성조기 · PetStarway 깃발). 2026-12-15 태현님 요청으로 성조기 복원 --
    { const usT = canvasTex(380, 200, plainFlag);
      const psT = canvasTex(380, 200, (g, w, h) => { g.fillStyle = '#172650'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b45a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); star(g, w / 2, h / 2 - 8, 58, '#e3bf62'); paw(g, w / 2, h / 2 - 4, 24, '#172650'); g.fillStyle = '#f2d58e'; g.font = '700 22px Georgia, serif'; g.textAlign = 'center'; g.fillText('PETSTARWAY', w / 2, h - 26); });
      const flagGeo = () => { const g = new T.PlaneGeometry(1.35, 0.85, 18, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 0.675, y = p.getY(i); p.setZ(i, Math.sin(x * 5.2) * 0.07 * (x / 1.35)); p.setY(i, y - x * x * 0.28); } g.translate(0.675, 0, 0); g.computeVertexNormals(); return g; };
      for (const [sx, tx] of [[-1, usT], [1, psT]]) { const x = sx * 6.3, z = -40.3;
        cyl(hallG, 0.28, 0.32, 0.08, K.gold, x, Y + 0.04, z, 20); cyl(hallG, 0.12, 0.2, 0.25, K.gold, x, Y + 0.2, z, 16); cyl(hallG, 0.025, 0.025, 3.1, K.gold, x, Y + 1.85, z, 8); sph(hallG, 0.06, K.gold, x, Y + 3.45, z); cone(hallG, 0.05, 0.16, K.gold, x, Y + 3.58, z);
        const f = new T.Mesh(flagGeo(), std({ map: tx, side: T.DoubleSide, roughness: 0.85 })); f.position.set(x, Y + 2.9, z); f.rotation.y = sx < 0 ? Math.PI + 0.35 : -0.35; hallG.add(f);
        hallRects.push([x - 0.35, x + 0.35, z - 0.35, z + 0.35]); } }
    // -- 가운데 샹들리에 아래 꽃 원탁 · 앞쪽 오른편 작은 꽃 탁자 --
    { const P = new T.Group(); P.position.set(0, Y, 0); hallG.add(P); floralTable(P, 0, -31.44, 0.82); hallRects.push([-0.95, 0.95, -32.39, -30.49]); }
    // -- 앞쪽 왼편 그랜드 피아노 --
    { const P = new T.Group(); P.position.set(-12.6, Y, -24.0); P.rotation.y = Math.PI * 0.78; hallG.add(P);
      const outline = (() => { const s = new T.Shape(); s.moveTo(-0.76, 0); s.lineTo(-0.76, 1.95); s.bezierCurveTo(-0.76, 2.15, -0.25, 2.2, -0.12, 1.95); s.bezierCurveTo(0.05, 1.55, 0.2, 1.05, 0.76, 0.85); s.lineTo(0.76, 0); s.closePath(); return s; })();
      const ex = (d) => { const g = new T.ExtrudeGeometry(outline, { depth: d, bevelEnabled: false, curveSegments: 18 }); g.rotateX(-Math.PI / 2); return g; };
      mesh(P, ex(0.32), lacq, 0, 0.62, 0); mesh(P, ex(0.02), K.gold, 0, 0.935, 0).scale.set(0.985, 1, 0.985);
      { const lid = new T.Mesh(ex(0.03), lacq); lid.geometry.translate(0.76, 0, 0); lid.position.set(-0.76, 0.96, 0); lid.rotation.z = 0.62; P.add(lid); }
      cyl(P, 0.012, 0.012, 0.62, K.gold, 0.25, 1.27, -1.1, 6);
      const keysT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a948a'; g.lineWidth = 1; const n = 52; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.stroke(); } g.fillStyle = '#111'; for (let i = 0; i < n - 1; i++) { if ([2, 6].includes(i % 7)) continue; g.fillRect((i + 0.68) * w / n, 0, w / n * 0.64, h * 0.6); } }, 1, 1);
      box(P, 1.44, 0.05, 0.26, std({ map: keysT, roughness: 0.4 }), 0, 0.8, 0.12); for (const s of [-1, 1]) box(P, 0.08, 0.16, 0.3, lacq, s * 0.76, 0.8, 0.12); box(P, 1.6, 0.06, 0.32, lacq, 0, 0.74, 0.12);
      { const md = box(P, 1.0, 0.3, 0.02, lacq, 0, 1.12, -0.12); md.rotation.x = -0.25; box(P, 0.5, 0.36, 0.005, K.page, 0, 1.13, -0.105).rotation.x = -0.25; }
      for (const [x, z] of [[-0.62, -0.05], [0.62, -0.05], [-0.5, -1.75]]) { cyl(P, 0.06, 0.045, 0.62, lacq, x, 0.31, -z * -1, 12); sph(P, 0.04, K.gold, x, 0.03, -z * -1); }
      box(P, 0.22, 0.4, 0.06, lacq, 0, 0.22, 0.5 * -1 + 0.2); for (const dx of [-0.05, 0, 0.05]) box(P, 0.025, 0.012, 0.09, K.gold, dx, 0.06, -0.15);
      // 의자
      box(P, 0.9, 0.08, 0.36, lacq, 0, 0.5, 0.72); box(P, 0.84, 0.05, 0.3, K.velvet, 0, 0.56, 0.72); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(P, 0.025, 0.02, 0.46, lacq, sx * 0.38, 0.23, 0.72 + sz * 0.13, 6);
      solid(P, -0.85, 0.85, -2.1, 0.95); }
    // -- 서 · 동쪽 벽 남는 칸: 콘솔 테이블 + 거울, 앞 구석 야자 --
    { const G = station(-1); console2(G, 8.57, 0, 'b18'); painting(G, -8.57, 2.75, 0, 1.9, 1.9, 'b11'); solid(G, 7.7, 9.45, 0, 0.55); palm(G, -13.9, 0.8); solid(G, -14.3, -13.5, 0.4, 1.2); }
    { const G = station(1); console2(G, -8.57, 0, 'b19'); painting(G, 8.57, 2.75, 0, 1.9, 1.9, 'b36'); solid(G, -9.45, -7.7, 0, 0.55); palm(G, 13.9, 0.8); solid(G, 13.5, 14.3, 0.4, 1.2); }
    { const G = new T.Group(); G.position.set(0, Y, 0); hallG.add(G); floralTable(G, 15.6, -23.4, 0.55); hallRects.push([15.0, 16.2, -24.0, -22.8]); }

    // -- 바닥: 맵 실내 바닥 면이 아래를 보고 있어 바깥 흰 바닥이 보였음 → 체크 대리석 바닥 판을 새로 깖 (UV = 미터) --
    { const ge = new T.PlaneGeometry(H.x1 - H.x0, H.z1 - H.z0); ge.rotateX(-Math.PI / 2); const p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i));
      const fl = new T.Mesh(ge, M.M_int_floor); fl.position.set((H.x0 + H.x1) / 2, Y + 0.012, (H.z0 + H.z1) / 2); fl.receiveShadow = true; hallG.add(fl); }
    // -- 대리석 받침대 + 흉상 (입구 쪽 2 · 계단 앞 2) --
    { const G = new T.Group(); G.position.set(0, Y, 0); hallG.add(G);
      const prof = [[0.32, 0], [0.32, 0.1], [0.27, 0.14], [0.27, 0.18], [0.2, 0.24], [0.17, 0.32], [0.16, 0.9], [0.19, 0.96], [0.25, 1.0], [0.27, 1.06], [0.27, 1.12], [0, 1.12]].map(([r, y]) => new T.Vector2(r, y));
      const pg = new T.LatheGeometry(prof, 24);
      for (const [x, z] of [[-3.4, -23.6], [3.4, -23.6], [-3.6, -37.6], [3.6, -37.6]]) {
        mesh(G, pg, K.marble, x, 0, z); const r1 = mesh(G, new T.TorusGeometry(0.17, 0.018, 6, 24), K.gold, x, 0.92, z); r1.rotation.x = Math.PI / 2; const r2 = mesh(G, new T.TorusGeometry(0.28, 0.016, 6, 24), K.gold, x, 0.13, z); r2.rotation.x = Math.PI / 2;
        hallSlot(G, 'bust', x, 1.12, z, x < 0 ? 0.5 : -0.5, 1.55); hallRects.push([x - 0.36, x + 0.36, z - 0.36, z + 0.36]);
      } }
    // -- 계단 양옆 뒷벽 괘종시계 --
    { const G = new T.Group(); G.position.set(0, Y, H.z0); hallG.add(G); for (const x of [-7.1, 7.1]) { hallSlot(G, 'clock', x, 0, 0.32, 0, 1.15); hallRects.push([x - 0.45, x + 0.45, H.z0, H.z0 + 0.7]); } }
    // -- 정면 큰 아치 2곳: 진홍 벨벳 커튼(금 술 끈으로 묶음) + 금 커튼봉 + 늘어진 휘장 --
    { const velT = artTex('wh-velvet-d.jpg', true, 1), velN = artTex('wh-velvet-n.jpg', false, 1);
      const VEL = std({ map: velT, normalMap: velN, color: 0x9c1424, roughness: 0.9, side: T.DoubleSide, emissive: 0x2a0408, emissiveIntensity: 0.4 });
      const zw = H.z1 - 0.06, top = 11.75, Yt = top;
      // 한 폭: outer = 벽 쪽 가장자리 x, dir = 열린 쪽 방향(+1/-1). 묶은 높이에서 폭이 줄고 아래로 다시 퍼짐 + 주름
      const panel = (outer, dir, w, h) => {
        const NU = 28, NV = 40, pos = [], uv = [], idx = [], ty = 3.0;
        for (let j = 0; j <= NV; j++) { const y = h * j / NV;
          const f = y > ty ? 0.32 + 0.68 * Math.pow((y - ty) / (h - ty), 0.85) : 0.32 + 0.4 * Math.pow(1 - y / ty, 1.6);
          for (let i = 0; i <= NU; i++) { const u = i / NU, x = outer + dir * u * w * f; const fold = (0.05 + 0.1 * (1 - f)) * (0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 7 + y * 0.05)); pos.push(x, Y + y, zw - 0.08 - fold); uv.push(u * w * 1.2, y * 0.8); } }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
        hallG.add(new T.Mesh(ge, VEL));
        // 금 술 끈 + 술
        const tx = outer + dir * w * 0.32 * 0.5; const tb = new T.Mesh(new T.TorusGeometry(0.2, 0.035, 6, 16), K.gold); tb.position.set(tx, Y + ty, zw - 0.2); tb.scale.set(1.6, 0.5, 1); hallG.add(tb);
        cyl(hallG, 0.05, 0.09, 0.32, K.gold, tx + dir * 0.28, Y + ty - 0.3, zw - 0.28, 10);
      };
      // 휘장: 아치 위를 가로지르며 가운데가 늘어진 천
      const swag = (a, b) => { const NU = 40, NV = 6, pos = [], uv = [], idx = [], W = b - a;
        for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, sag = 0.45 * Math.abs(Math.sin(Math.PI * 2 * u)) + 0.25 * Math.sin(Math.PI * u); const y = Yt - 0.1 - (1 - v) * (0.55 + sag); pos.push(a + u * W, y, zw - 0.14 - 0.12 * Math.sin(Math.PI * u) * (1 - v) - 0.04 * Math.sin(u * 60)); uv.push(u * W, v); }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const p0 = j * (NU + 1) + i, p1 = p0 + NU + 1; idx.push(p0, p0 + 1, p1, p0 + 1, p1 + 1, p1); }
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals(); hallG.add(new T.Mesh(ge, VEL)); };
      for (const [a, b] of [[-19.88, -12.04], [12.04, 19.88]]) {
        const rod = cyl(hallG, 0.045, 0.045, b - a + 2.0, K.gold, (a + b) / 2, Y + Yt, zw - 0.12, 10); rod.rotation.z = Math.PI / 2;
        for (const e of [a - 1.0, b + 1.0]) { sph(hallG, 0.11, K.gold, e, Y + Yt, zw - 0.12); cone(hallG, 0.07, 0.2, K.gold, e + Math.sign(e - (a + b) / 2) * 0.16, Y + Yt, zw - 0.12).rotation.z = -Math.sign(e - (a + b) / 2) * Math.PI / 2; }
        panel(a - 0.85, 1, 1.75, Yt - 0.05); panel(b + 0.85, -1, 1.75, Yt - 0.05); swag(a - 0.9, b + 0.9);
      } }

    mergeHall();
    { const by = new Map(); for (const c of hallCandles) { if (!by.has(c.P)) by.set(c.P, []); by.get(c.P).push(c); } for (const [P, l] of by) candleKit(P, l, 't4-hall-candle'); }
    hallProps();
  }
  // 실내 실사 가구 (2026-12-09, Poly Haven CC0: Sofa_01 · ArmChair_01 · ClassicConsole_01 · vintage_grandfather_clock_01 · marble_bust_01 · antique_ceramic_vase_01)
  // hallSlot = 자리만 적어 두고, mergeHall 뒤에 종류별 InstancedMesh 하나로 그림. 모델을 못 받으면 fb(옛 상자 가구)를 만듦
  const hallSlots = [];
  function hallSlot(P, kind, x, y, z, ry = 0, k = 1, fb = null) { hallSlots.push({ P, kind, x, y, z, ry, k, fb }); }
  const HALL_GLB = { sofa: 'wh-sofa-v1.glb', armchair: 'wh-armchair-v1.glb', console: 'wh-console-v1.glb', clock: 'wh-clock-v1.glb', bust: 'wh-bust-v1.glb', vase: 'wh-vase-v1.glb' };
  function hallProps() {
    hallG.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(hallG.matrixWorld).invert(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    const kinds = [...new Set(hallSlots.map((s) => s.kind))];
    modelState.hallProps = 'loading'; let left = kinds.length, bad = 0;
    for (const kind of kinds) {
      const list = hallSlots.filter((s) => s.kind === kind);
      ldGlb(HALL_GLB[kind]).then((g) => {
        const parts = glbParts(g);
        for (const p of parts) { const m = p.mat; if (m.map) { m.emissive = new T.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = kind === 'bust' ? 0.12 : 0.08; } m.envMapIntensity = 1.2; if (kind === 'sofa' || kind === 'armchair') { if (/wood|frame/i.test(p.name) === false) m.color = new T.Color(0xfff0d8); } if (/glass/i.test(p.name)) { m.transparent = true; m.opacity = 0.25; m.depthWrite = false; } }
        const mats = list.map((s) => { s.P.updateMatrixWorld(true); return new T.Matrix4().multiplyMatrices(inv, s.P.matrixWorld).multiply(new T.Matrix4().compose(v.set(s.x, s.y, s.z), q.setFromEuler(e.set(0, s.ry, 0)), sc.set(s.k, s.k, s.k))); });
        instAll(parts, mats, { parent: hallG, shadow: false });
      }).catch((err) => { console.warn('[theme4] hall prop', kind, err); bad++; for (const s of list) s.fb?.(); }).finally(() => { if (--left === 0) modelState.hallProps = bad ? 'partial' : 'ok'; });
    }
  }
  // 백악관 실내 가구를 재질별로 합침 (조각 수백 개 → 수십 개). 직원 · 유리 · 클릭 상자는 그대로 둠
  // ---------- 초 (2026-12-14 실사화) ----------
  // 초 몸통 · 불꽃 · 빛 웅덩이를 장소(백악관 홀 / 명예의 전당)마다 InstancedMesh 3개로 그림. 깜빡임은 셰이더 시간 하나(candleT)로만 → 매 프레임 JS로 개체마다 안 건드림
  //  · 몸통: 녹아 파인 윗면 + 고인 촛농 + 흘러내린 촛농 줄 + 그을린 심지, 윗부분이 불빛에 비치는 왁스(자체 밝기 그라데이션)
  //  · 불꽃: 위아래 축 고정 빌보드, 눈물 모양(아래 푸른 띠 → 흰노랑 심 → 주황 → 위로 투명) + 작은 부드러운 빛무리, 개체마다 다른 위상으로 흔들림
  //  · 빛 웅덩이: 초 아래 면(벽난로 선반 · 제단 · 바닥)에 따뜻한 방사형 빛, 불꽃과 같이 떨림
  const candleT = { value: 0 };
  const CANDLE_FL = 'float cdPh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)*30.0;}\nfloat cdFl(float t,float ph){return 0.86+0.07*sin(t*9.1+ph)+0.05*sin(t*23.7+ph*2.3)+0.03*sin(t*41.0+ph*5.1);}\nfloat cdSt(float t,float ph){return 1.0+0.35*pow(max(0.0,sin(t*0.8+ph*3.1)),14.0);}\n';
  let candleBodyGeo = null;
  const candleBody = () => { if (candleBodyGeo) return candleBodyGeo; // 반지름 1 · 높이 1 단위 초 (인스턴스 크기로 늘임)
    const P = [], C = [], A = [], I = []; let n = 0; const RS = 18;
    const drips = [[0.6, 0.45], [2.5, 0.25], [4.4, 0.62]]; // [각도, 흘러내린 길이(높이 비율)]
    const bulge = (a, y) => { let b = 0; for (const [da, L] of drips) { let d = Math.abs(a - da); d = Math.min(d, Math.PI * 2 - d); const tip = 1 - L; if (y < tip - 0.03) continue; const w = Math.exp(-((d / 0.16) ** 2)) * (y < tip ? (y - tip + 0.03) / 0.03 : 1); b = Math.max(b, w * 0.1); } return b; };
    const rimH = (a) => 1 + 0.014 * Math.sin(a * 2 + 0.7) + 0.007 * Math.sin(a * 5 + 2.1);
    const ring = (y, rf, col, part, rimMode) => { for (let i = 0; i <= RS; i++) { const a = i / RS * Math.PI * 2, yy = rimMode === 1 ? rimH(a) : rimMode === 2 ? rimH(a) - 0.035 : y, r = rf + (rimMode ? 0 : bulge(a, yy)); P.push(Math.cos(a) * r, yy, Math.sin(a) * r); C.push(...col); A.push(part); n++; } return n - RS - 1; };
    const link = (a, b) => { for (let i = 0; i < RS; i++) I.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); };
    const W = [1, 1, 1], WS = [0.93, 0.92, 0.9]; // 옆면 · 녹은 면 (인스턴스 색을 곱함)
    let prev = ring(0, 1, W, 0, 0);
    for (const y of [0.3, 0.55, 0.72, 0.84, 0.92]) { const c = ring(y, 1, W, 0, 0); link(prev, c); prev = c; }
    { const c = ring(0, 1, W, 0, 1); link(prev, c); prev = c; } // 울퉁불퉁한 가장자리
    { const c = ring(0, 0.86, W, 2, 2); link(prev, c); prev = c; } // 안쪽 턱
    { const c = ring(0.94, 0.55, WS, 2, 0); link(prev, c); prev = c; } // 고인 촛농
    { const c = ring(0.93, 0.0, WS, 2, 0); link(prev, c); }
    // 심지 (사각 기둥, 아래 검정 → 끝 불씨)
    const wk = 0.09, y0 = 0.93, y1 = 1.0, sq = [[-wk, -wk], [wk, -wk], [wk, wk], [-wk, wk]];
    const b0 = n; for (const [x, z] of sq) { P.push(x, y0, z); C.push(0.03, 0.025, 0.02); A.push(3); n++; } for (const [x, z] of sq) { P.push(x * 0.7 + 0.03, y1, z * 0.7); C.push(0.9, 0.35, 0.08); A.push(4); n++; }
    for (let i = 0; i < 4; i++) { const a = b0 + i, b = b0 + ((i + 1) % 4); I.push(a, b, a + 4, b, b + 4, a + 4); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aPart', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeVertexNormals(); candleBodyGeo = g; return g; };
  // list: [{ p: [x, y, z] 초 밑면(부모 좌표), r, h, col, fk 불꽃 크기, pool: [y, 반지름] | null }]
  function candleKit(parent, list, name) {
    if (!list.length) return;
    const N = list.length, m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), cc = new T.Color();
    // 몸통
    const bodyM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0 });
    bodyM.onBeforeCompile = (sh) => { sh.uniforms.uCT = candleT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart;\nuniform float uCT;\nvarying float vCdY;\nvarying float vCdP;\nvarying float vCdF;\n' + CANDLE_FL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCdY = position.y; vCdP = aPart; vCdF = cdFl(uCT, cdPh(instanceMatrix[3].xz));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCdY;\nvarying float vCdP;\nvarying float vCdF;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * (0.1 + smoothstep(0.45, 1.0, vCdY) * 0.5 + step(1.5, vCdP) * step(vCdP, 2.5) * 0.45) * vCdF + vec3(1.0, 0.45, 0.12) * step(3.5, vCdP) * 2.2 * vCdF;'); };
    bodyM.customProgramCacheKey = () => 'cd4-body';
    const body = new T.InstancedMesh(candleBody(), bodyM, N);
    // 불꽃 + 작은 빛무리 (한 장의 빌보드)
    const flG = new T.PlaneGeometry(0.18, 0.2); flG.translate(0, 0.07, 0);
    const flM = new T.ShaderMaterial({ uniforms: { uT: candleT }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, // 미리 곱한 알파: 불꽃 몸은 밝은 벽 위에서도 모양이 보이고, 빛무리는 더하기
      vertexShader: 'uniform float uT;\nvarying vec2 vQ;\nvarying float vFl;\nvarying float vSt;\nvarying float vPh;\n' + CANDLE_FL + 'void main(){ vec3 ip = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz; float k = length(instanceMatrix[0].xyz); float ph = cdPh(instanceMatrix[3].xz); vFl = cdFl(uT, ph); vSt = cdSt(uT, ph); vPh = ph; vQ = position.xy;\n vec3 cd = cameraPosition - ip; cd.y = 0.0; vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), cd + vec3(1e-4, 0.0, 0.0)));\n gl_Position = projectionMatrix * viewMatrix * vec4(ip + R * position.x * k + vec3(0.0, position.y * k, 0.0), 1.0); }',
      fragmentShader: 'uniform float uT;\nvarying vec2 vQ;\nvarying float vFl;\nvarying float vSt;\nvarying float vPh;\nvoid main(){ float fh = 0.033 * vSt * (0.92 + (vFl - 0.86) * 0.9), fw = 0.0165 * (2.0 - vSt) * (1.06 - (vFl - 0.86) * 0.5);\n float fy = vQ.y / fh, sw = sin(uT * 6.3 + vPh) * 0.0022 * fy * fy + sin(uT * 13.0 + vPh * 1.7) * 0.0008 * fy, fx = (vQ.x - sw) / fw;\n float yy = clamp(fy, 0.0, 1.0), hw = 0.5 * pow(sin(3.14159 * pow(yy, 0.62)), 0.85) + 0.001;\n float a = smoothstep(hw + 0.04, hw * 0.35, abs(fx)) * smoothstep(-0.04, 0.07, fy) * smoothstep(1.03, 0.72, fy);\n float core = smoothstep(hw * 0.8, 0.0, abs(fx)) * smoothstep(0.03, 0.22, fy) * smoothstep(0.78, 0.3, fy);\n vec3 col = mix(vec3(1.0, 0.4, 0.07), vec3(1.0, 0.94, 0.72), core);\n float blue = smoothstep(0.24, 0.02, fy) * smoothstep(0.15, 0.85, abs(fx) / hw); col = mix(col, vec3(0.22, 0.36, 1.0), blue * 0.65); a *= mix(1.0, 0.5, blue);\n a *= 1.0 - 0.6 * smoothstep(0.45, 1.0, fy);\n float d = length(vec2(vQ.x, vQ.y - fh * 0.42)), g = exp(-d * d / 0.0006) * 0.11 * vFl + exp(-d * d / 0.00006) * 0.16 * vFl;\n gl_FragColor = vec4(col * a * (1.3 + core * 1.2) * (0.9 + (vFl - 0.86)) + vec3(1.0, 0.58, 0.24) * g, a * 0.92);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' });
    const flame = new T.InstancedMesh(flG, flM, N); flame.renderOrder = 6; flame.frustumCulled = false;
    // 빛 웅덩이 (바닥 · 선반 위, 3mm 띄우고 polygonOffset)
    const pools = list.filter((c) => c.pool);
    const plG = new T.PlaneGeometry(1, 1); plG.rotateX(-Math.PI / 2);
    const plM = new T.ShaderMaterial({ uniforms: { uT: candleT, uHole: { value: pools.length ? pools[0].pool[2] || 0 : 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, // uHole = 촛대 밑받침 반지름(비율) 안은 안 그림 → 받침과 만나는 선 깜빡임 없음
      vertexShader: 'uniform float uT;\nvarying vec2 vU;\nvarying float vFl;\n' + CANDLE_FL + 'void main(){ vU = uv; vFl = cdFl(uT, cdPh(instanceMatrix[3].xz)); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uHole;\nvarying vec2 vU;\nvarying float vFl;\nvoid main(){ float d = length(vU - 0.5) * 2.0; if (d < uHole) discard; float a = exp(-d * d * 4.0) * (1.0 - smoothstep(0.75, 1.0, d)); gl_FragColor = vec4(vec3(1.0, 0.6, 0.26) * a * 0.3 * (0.75 + (vFl - 0.86) * 2.5), 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' });
    const pool = pools.length ? new T.InstancedMesh(plG, plM, pools.length) : null;
    list.forEach((c, i) => {
      m4.compose(v.set(c.p[0], c.p[1], c.p[2]), q, s.set(c.r, c.h, c.r)); body.setMatrixAt(i, m4); body.setColorAt(i, cc.setHex(c.col));
      const k = c.fk || 1; m4.compose(v.set(c.p[0], c.p[1] + c.h * 0.97 + 0.005, c.p[2]), q, s.set(k, k, k)); flame.setMatrixAt(i, m4); // 불꽃 밑동 = 심지 위
    });
    pools.forEach((c, i) => { m4.compose(v.set(c.p[0], c.pool[0], c.p[2]), q, s.set(c.pool[1] * 2, 1, c.pool[1] * 2)); pool.setMatrixAt(i, m4); });
    body.castShadow = false; body.receiveShadow = true; body.name = name + '-body'; body.computeBoundingSphere(); parent.add(body);
    flame.name = name + '-flame'; parent.add(flame);
    if (pool) { pool.renderOrder = 5; pool.name = name + '-pool'; pool.computeBoundingSphere(); parent.add(pool); }
  }

  function mergeHall() {
    hallG.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(hallG.matrixWorld).invert(), m = new T.Matrix4(), base = T.Object3D.prototype.onBeforeRender;
    const skip = new Set(pickables.map((p) => p.mesh)); for (const g of hallStaff) skip.add(g);
    const buckets = new Map(), victims = [];
    hallG.traverse((o) => {
      if (!o.isMesh || skip.has(o) || Array.isArray(o.material) || o.material.transparent || !o.material.visible || o.onBeforeRender !== base) return;
      for (let p = o.parent; p && p !== hallG; p = p.parent) if (skip.has(p)) return;
      const g = o.geometry, at = g.attributes; if (!at.position || !at.normal || !at.uv) return;
      if (o.matrixWorld.determinant() < 0) return;
      const k = o.material.uuid; if (!buckets.has(k)) buckets.set(k, { mat: o.material, list: [] });
      let ng = g.index ? g.toNonIndexed() : g.clone(); for (const n of Object.keys(ng.attributes)) if (!['position', 'normal', 'uv'].includes(n)) ng.deleteAttribute(n); ng.clearGroups();
      ng.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); buckets.get(k).list.push(ng); victims.push(o);
    });
    let made = 0;
    for (const b of buckets.values()) { if (b.list.length < 2) { b.list.forEach((x) => x.dispose()); b.list = null; continue; } const mg = mergeGeometries(b.list, false); b.list.forEach((x) => x.dispose()); if (!mg) { b.list = null; continue; } const mm = new T.Mesh(mg, b.mat); mm.receiveShadow = true; hallG.add(mm); made++; b.done = true; }
    for (const o of victims) { if (buckets.get(o.material.uuid).done) { o.parent.remove(o); o.geometry.dispose(); } }
    hallMergeInfo = { pieces: victims.length, meshes: made };
  }

  // ---------- 분수대 (2026-12-09 리모델링) ----------
  // 맵의 둥근 받침과 Tripo 분수를 빼고, 선반(Lathe)으로 깎은 3단 대리석 · 금장 분수를 직접 만듦 (삼각형 약 1.3만)
  // 물: 수면 = 물결 노멀 2겹 + 물 떨어지는 자리 파문 · 거품 + 하늘 · 백악관 · 가로등 반사(가짜 평면 반사, 추가 렌더 없음) + 프레넬
  //     바닥 = 청록 모자이크 + 물빛 무늬(코스틱) + 수중 조명 / 물줄기 = GPU 입자(포물선) + 그릇 가장자리 물 커튼(줄무늬가 흘러내림)
  let fountainFx = null;
  function fountain() {
    const F = U.fountain, G = new T.Group(); G.name = 't4-fountain'; G.position.set(F.x, 0.14, F.z); scene.add(G);
    const WL = 0.52, R_IN = 3.0, LOW = { r: 1.42, y: 2.0 }, UP = { r: 0.8, y: 3.06 };
    const veinTex = canvasTex(1024, 512, (g, w, h) => {
      g.fillStyle = '#f3efe7'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(${150 + rnd() * 40 | 0},${140 + rnd() * 30 | 0},${130 + rnd() * 30 | 0},${0.08 + rnd() * 0.16})`; g.lineWidth = 0.6 + rnd() * 2.2; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let s = 0; s < 10; s++) { x += 20 + rnd() * 80; y += (rnd() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(120,110,100,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    });
    veinTex.wrapS = T.RepeatWrapping; veinTex.wrapT = T.RepeatWrapping; veinTex.repeat.set(3, 1);
    const marble = new T.MeshStandardMaterial({ map: veinTex, color: 0xfffaf2, roughness: 0.22, metalness: 0, envMapIntensity: 0.9, emissive: 0xfff4e4, emissiveMap: veinTex, emissiveIntensity: 0.34, side: T.DoubleSide });
    // 2026-12-13 실사화: 물에 잠긴 대리석(가운데 기둥 밑동 · 안쪽 턱)이 물 밖처럼 하얗게 빛나 하늘색 띠로 보였음 → 큰 수반 수면 아래만 물빛으로 어둡게
    marble.onBeforeCompile = (sh) => { sh.uniforms.uWy = { value: 0.14 + WL }; sh.uniforms.uWc = { value: new T.Vector2(F.x, F.z) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSgW;').replace('#include <project_vertex>', '#include <project_vertex>\nvSgW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSgW;uniform float uWy;uniform vec2 uWc;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vSgW.y < uWy && length(vSgW.xz - uWc) < 2.99) { float k = 0.55 + 0.45 * smoothstep(uWy, uWy - 0.3, vSgW.y); diffuseColor.rgb *= mix(vec3(1.), vec3(.32, .5, .54), k); totalEmissiveRadiance *= mix(vec3(1.), vec3(.18, .3, .33), k); }'); };
    marble.customProgramCacheKey = () => 't4-marble-sub1';
    const gold = new T.MeshStandardMaterial({ color: 0xe8c068, roughness: 0.26, metalness: 0.9, envMapIntensity: 1.6, emissive: 0x8a6220, emissiveIntensity: 0.6 });
    const sm = (a, b, x) => { const t2 = Math.min(1, Math.max(0, (x - a) / (b - a))); return t2 * t2 * (3 - 2 * t2); };
    // 프로필 [반지름, 높이]를 Y축으로 돌려 깎음. flute(y) = 세로 홈(16줄) 깊이
    const lathe = (pts, mat, seg = 64, flute = null, n = 16) => {
      const g = new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg);
      if (flute) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = flute(P.getY(i)); if (!k) continue; const x = P.getX(i), z = P.getZ(i), s = 1 + k * Math.cos(Math.atan2(z, x) * n); P.setX(i, x * s); P.setZ(i, z * s); } }
      g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; G.add(m); return m;
    };
    const ring = (r, y, tube, mat = gold) => { const m = new T.Mesh(new T.TorusGeometry(r, tube, 8, 96), mat); m.rotation.x = Math.PI / 2; m.position.y = y; G.add(m); return m; };
    // ---- 큰 수반: 받침 계단 → 바깥 벽(홈 장식) → 둥근 난간 → 안쪽 벽 윗부분
    lathe([[3.62, 0], [3.62, 0.07], [3.54, 0.1], [3.5, 0.16], [3.42, 0.2], [3.36, 0.24], [3.33, 0.3], [3.33, 0.5], [3.36, 0.56], [3.42, 0.6], [3.44, 0.66], [3.42, 0.72], [3.36, 0.76], [3.2, 0.78], [3.08, 0.76], [3.03, 0.72], [3.01, 0.66], [3.0, 0.6]], marble, 96, (y) => (y > 0.3 && y < 0.5 ? 0.006 * sm(0.3, 0.34, y) * (1 - sm(0.46, 0.5, y)) : 0), 48);
    ring(3.22, 0.785, 0.014); ring(3.335, 0.31, 0.012); ring(3.335, 0.49, 0.012);
    // ---- 가운데 기둥 (꽃병 모양 · 세로 홈)
    lathe([[0.7, 0.1], [0.7, 0.2], [0.6, 0.26], [0.56, 0.32], [0.44, 0.38], [0.36, 0.48], [0.31, 0.62], [0.29, 0.8], [0.31, 0.94], [0.38, 1.04], [0.36, 1.12], [0.24, 1.2], [0.2, 1.34], [0.24, 1.44], [0.34, 1.52], [0.36, 1.58], [0, 1.6]], marble, 64, (y) => (y > 0.45 && y < 0.98 ? 0.07 * sm(0.45, 0.55, y) * (1 - sm(0.9, 0.98, y)) : 0));
    ring(0.37, 1.04, 0.022); ring(0.21, 1.27, 0.016);
    // ---- 아래 그릇 (바깥 아랫면 = 꽃잎 홈)
    lathe([[0.3, 1.52], [0.62, 1.58], [0.98, 1.68], [1.24, 1.8], [1.4, 1.92], [1.5, 2.02], [1.54, 2.08], [1.52, 2.12], [1.46, 2.12], [1.42, 2.06], [1.2, 1.98], [0.7, 1.9], [0.25, 1.88], [0, 1.88]], marble, 96, (y) => (y < 1.97 ? 0.05 * sm(1.54, 1.62, y) * (1 - sm(1.88, 1.97, y)) : 0));
    ring(1.53, 2.07, 0.018);
    // ---- 가운데 줄기 + 위 그릇
    lathe([[0.26, 1.88], [0.24, 2.0], [0.16, 2.14], [0.13, 2.32], [0.19, 2.44], [0.13, 2.56], [0.11, 2.7], [0.17, 2.78], [0, 2.8]], marble, 48, (y) => (y > 2.15 && y < 2.4 ? 0.06 : 0), 12);
    ring(0.19, 2.44, 0.02);
    lathe([[0.14, 2.74], [0.42, 2.8], [0.68, 2.9], [0.82, 3.0], [0.88, 3.08], [0.86, 3.12], [0.8, 3.12], [0.76, 3.07], [0.5, 2.99], [0.15, 2.96], [0, 2.96]], marble, 72, (y) => (y < 3.0 ? 0.05 * sm(2.76, 2.82, y) * (1 - sm(2.93, 3.0, y)) : 0));
    ring(0.875, 3.1, 0.013);
    // ---- 금빛 꼭대기 장식 (물이 솟는 곳)
    lathe([[0.13, 2.96], [0.11, 3.12], [0.075, 3.26], [0.12, 3.33], [0.14, 3.42], [0.1, 3.5], [0.055, 3.55], [0.03, 3.6], [0, 3.6]], gold, 32);
    // ---- 난간 위 금빛 노즐 8개 (안쪽으로 물을 쏨)
    const NJ = 8, nozG = new T.CylinderGeometry(0.035, 0.06, 0.16, 12); nozG.rotateX(Math.PI / 2 - 0.62);
    for (let i = 0; i < NJ; i++) { const a = (i + 0.5) / NJ * Math.PI * 2, m = new T.Mesh(nozG, gold); m.position.set(Math.cos(a) * 3.18, 0.83, Math.sin(a) * 3.18); m.rotation.y = -a - Math.PI / 2; G.add(m); const b = new T.Mesh(new T.SphereGeometry(0.075, 12, 8), gold); b.position.set(Math.cos(a) * 3.2, 0.79, Math.sin(a) * 3.2); G.add(b); }

    // ---- 수반 바닥 · 안쪽 벽: 모자이크 + 물빛 무늬 + 수중 조명
    const tile = canvasTex(1024, 1024, (g, w) => {
      const c = w / 2, n = 64, s = w / n;
      g.fillStyle = '#1a2224'; g.fillRect(0, 0, w, w); // 2026-12-13 실사화: 형광 청록 타일 → 물속 돌 모자이크(채도 낮은 청회색 · 줄눈)
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = rnd(); g.fillStyle = v < 0.45 ? '#3b5a60' : v < 0.75 ? '#456a6e' : v < 0.92 ? '#324d54' : '#5a7c7a'; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); }
      g.strokeStyle = '#a88a4a'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, w * 0.47, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(c, c, w * 0.44, 0, 7); g.stroke();
      g.fillStyle = 'rgba(217,180,90,.9)'; star(g, c, c, w * 0.12, '#d9b45a'); g.strokeStyle = '#d9b45a'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, w * 0.17, 0, 7); g.stroke();
    });
    tile.wrapS = tile.wrapT = T.ClampToEdgeWrapping;
    const wallTex = canvasTex(1024, 128, (g, w, h) => { const s = 16; g.fillStyle = '#1a2224'; g.fillRect(0, 0, w, h); for (let i = 0; i < w / s; i++) for (let j = 0; j < h / s; j++) { const v = rnd(); g.fillStyle = v < 0.55 ? '#3b5a60' : v < 0.85 ? '#456a6e' : '#324d54'; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); } g.fillStyle = '#a88a4a'; g.fillRect(0, 0, w, 10); });
    const CAUSTIC = 'float caus(vec2 uv,float time){vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.;float inten=.005;for(int n=0;n<4;n++){float t=time*(1.-(3.5/float(n+1)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/inten),p.y/(cos(i.y+t)/inten)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}';
    const floorMat = (tex, wall) => new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uMap: { value: tex } }, side: wall ? T.BackSide : T.FrontSide,
      vertexShader: 'varying vec2 vUv;varying vec3 vL;void main(){vUv=uv;vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uT;uniform sampler2D uMap;varying vec2 vUv;varying vec3 vL;${CAUSTIC}
        void main(){vec3 base=texture2D(uMap,vUv).rgb;base=pow(base,vec3(2.2));
          vec2 xz=${wall ? 'vec2(atan(vL.z,vL.x)*3.,vL.y*1.5)' : 'vL.xz'};
          float c=caus(xz*0.42,uT*0.55)+0.6*caus(xz*0.7+3.1,uT*0.7);
          float r=length(vL.xz),ang=atan(vL.z,vL.x);
          float spots=pow(max(0.,cos((ang*${NJ}.0)-3.14159)),40.)*smoothstep(2.3,2.95,r);
          float glow=0.55+0.45*smoothstep(0.5,2.9,r);
          vec3 absorb=vec3(.42,.66,.70);vec3 lit=base*absorb*(0.13+0.5*c*glow+spots*0.85)+vec3(.55,.75,.8)*c*0.05*glow; // 물속이라 붉은빛이 먼저 빠지고 어둡게 (자체 발광 줄임)
          ${wall ? 'lit*=0.75+0.5*smoothstep(0.1,0.5,vL.y);' : ''}
          gl_FragColor=vec4(lit,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const flr = new T.Mesh(new T.CircleGeometry(R_IN, 72).rotateX(-Math.PI / 2), floorMat(tile, false)); flr.position.y = 0.12; G.add(flr);
    const wal = new T.Mesh(new T.CylinderGeometry(R_IN, R_IN, 0.5, 96, 1, true), floorMat(wallTex, true)); wal.position.y = 0.37; G.add(wal);

    // ---- 수면 셰이더 (큰 수반 · 아래 그릇 · 위 그릇 공용)
    const wn = new T.TextureLoader(LM).load(texUrl('waternormals.jpg')); wn.wrapS = wn.wrapT = T.RepeatWrapping;
    const WATER_FS = `uniform float uT,uRing,uJetR,uJets,uRim,uTop,uCalm,uDeep;uniform sampler2D uN;uniform vec3 uOrg;varying vec3 vW;varying vec3 vL;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      vec3 sky(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(vec3(.20,.13,.30),vec3(.04,.06,.15),smoothstep(0.,.14,h));c=mix(c,vec3(.012,.018,.055),smoothstep(.14,.7,h));
        float md=dot(d,normalize(vec3(.30,.46,-.84)));c+=vec3(1.,.97,.88)*(smoothstep(.9990,.9996,md)*2.5+pow(max(md,0.),300.)*0.6);return c;}
      vec3 env(vec3 p,vec3 d){vec3 c=sky(d);
        if(d.z<-0.02){float t=(-14.5-p.z)/d.z;vec3 q=p+d*t;
          if(abs(q.x)<24.&&q.y<14.&&q.y>0.){float col=smoothstep(.25,.0,abs(fract(q.x/3.)-.5)-.18);vec3 wh=vec3(.62,.62,.68)*(0.75+0.25*col);
            float arch=step(abs(fract(q.x/6.)-.5),.18)*step(q.y,5.5);wh=mix(wh,vec3(.9,.72,.45),arch*0.8);
            float win=step(abs(fract(q.x/3.)-.5),.12)*step(abs(fract(q.y/2.4)-.5),.22)*step(7.,q.y);wh=mix(wh,vec3(1.,.85,.55),win*.7);c=mix(c,wh,smoothstep(14.,12.5,q.y));}
          else if(q.y>0.&&q.y<60.){vec2 cell=floor(vec2(atan(d.x,-d.z)*60.,q.y*0.8));float on=step(.72,hh(cell))*step(q.y,40.+hh(vec2(cell.x,1.))*25.);c+=vec3(1.,.82,.5)*on*.35+vec3(.06,.07,.14)*step(q.y,45.);}}
        if(d.z>0.2){float t=(26.-p.z)/d.z;vec3 q=p+d*t;if(q.y>0.&&q.y<50.){vec2 cell=floor(vec2(atan(d.x,d.z)*55.,q.y*0.8));c+=vec3(1.,.8,.5)*step(.75,hh(cell))*.3+vec3(.05,.06,.12)*step(q.y,40.);}}
        return c;}
      void main(){vec3 V=normalize(cameraPosition-vW);vec2 xz=vL.xz;
        vec2 uv0=vW.xz*0.62+vec2(uT*0.031,uT*0.019),uv1=vW.xz*0.91*mat2(.8,-.6,.6,.8)-vec2(uT*0.027,-uT*0.041);
        vec3 nz=texture2D(uN,uv0).rgb+texture2D(uN,uv1).rgb-1.;vec2 sl=nz.rg*0.16*uCalm;
        float r=length(xz);vec2 rd=xz/max(r,1e-3);
        float foam=0.;
        if(uRing>0.){float d=abs(r-uRing);float w=sin(d*34.-uT*9.)*exp(-d*2.6);sl+=rd*sign(r-uRing)*w*0.22;foam+=exp(-d*d*320.)*smoothstep(0.3,0.85,vn(vec2(atan(xz.y,xz.x)*70.,r*30.-uT*4.)))*0.9+exp(-d*d*60.)*0.08;}
        if(uTop>0.){float w=sin(r*40.-uT*10.)*exp(-r*1.2)*0.12;sl+=rd*w;foam+=smoothstep(uTop,0.,r)*0.3*smoothstep(0.45,0.9,vn(xz*34.+uT*2.));}
        for(int i=0;i<8;i++){if(float(i)>=uJets)break;float a=(float(i)+.5)/uJets*6.28318;vec2 c=vec2(cos(a),sin(a))*uJetR;vec2 dv=xz-c;float d=length(dv);
          float w=sin(d*42.-uT*12.+float(i))*exp(-d*2.2);sl+=dv/max(d,1e-3)*w*0.25;foam+=exp(-d*d*110.)*smoothstep(0.2,0.8,vn(dv*26.+uT*4.))*0.9;}
        vec3 N=normalize(vec3(-sl.x,1.,-sl.y));
        float cosT=max(dot(N,V),0.);float Fr=0.02+0.98*pow(1.-cosT,5.);
        vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 refl=env(vW,R);
        vec3 spec=vec3(0.);
        for(int k=0;k<4;k++){vec3 lp=vec3(k<2?-16.:16.,4.6,mod(float(k),2.)<.5?16.:-8.);vec3 L=normalize(lp-vW);spec+=vec3(1.,.9,.7)*pow(max(dot(R,L),0.),900.)*3.;}
        spec+=vec3(.8,.85,1.)*pow(max(dot(R,normalize(vec3(.30,.46,-.84))),0.),1200.)*4.;
        float edge=smoothstep(uRim-0.08,uRim,r);
        vec3 scat=vec3(.012,.05,.062)*(0.6+0.4*nz.b);
        foam=clamp(foam,0.,1.);
        vec3 col=refl*Fr+scat*(1.-Fr)+spec+vec3(.85,.9,.95)*foam*0.55;
        float a=clamp(Fr+(1.-Fr)*uDeep+foam*0.5+edge*0.3,0.,1.);
        gl_FragColor=vec4(col,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
    const waterMats = [];
    const waterDisc = (rad, y, o) => {
      const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uN: { value: wn }, uRing: { value: o.ring || 0 }, uJetR: { value: o.jetR || 0 }, uJets: { value: o.jets || 0 }, uRim: { value: rad }, uTop: { value: o.top || 0 }, uCalm: { value: o.calm ?? 1 }, uDeep: { value: o.deep ?? 0.56 }, uOrg: { value: new T.Vector3() } },
        vertexShader: 'varying vec3 vW;varying vec3 vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: WATER_FS, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
      const g = new T.CircleGeometry(rad, 96).rotateX(-Math.PI / 2), w = new T.Mesh(g, m); w.position.y = y; w.renderOrder = 2; G.add(w); waterMats.push(m); return w;
    };
    waterDisc(R_IN, WL, { ring: 1.78, jetR: 2.05, jets: NJ });
    waterDisc(LOW.r, LOW.y + 0.05, { ring: 1.0, calm: 0.8, deep: 0.7 }); // 얕은 그릇: 흰 대리석 속이 하늘색으로 환하게 비치던 것 → 물빛을 더 덮음
    waterDisc(UP.r - 0.02, UP.y, { top: 0.75, calm: 0.7, deep: 0.7 });

    // ---- 물 커튼 (그릇 가장자리에서 흘러내림)
    const curtainMat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `uniform float uT;varying vec2 vUv;varying vec3 vN;varying vec3 vV;
        float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hh(vec2(mod(i.x,P),i.y)),b=hh(vec2(mod(i.x+1.,P),i.y)),c=hh(vec2(mod(i.x,P),i.y+1.)),d=hh(vec2(mod(i.x+1.,P),i.y+1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
        void main(){float u=vUv.x,v=vUv.y;
          float s=vn(vec2(u*150.,v*2.2-uT*3.2),150.)*0.6+vn(vec2(u*330.,v*5.-uT*4.6),330.)*0.4;
          float a=smoothstep(0.28,0.85,s);
          a*=smoothstep(1.,0.78,v+0.14*vn(vec2(u*70.,uT*2.5),70.));
          a*=smoothstep(0.,0.06,v)*0.85+0.15;
          float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
          vec3 col=mix(vec3(.55,.68,.78),vec3(1.,1.,1.),s*0.8+fr*0.3)*1.15;
          gl_FragColor=vec4(col,a*(0.5+0.4*fr));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const curtain = (r0, y0, y1, vh) => { const pts = [], tEnd = Math.sqrt(2 * (y0 - y1) / 9.8); for (let i = 0; i <= 14; i++) { const t2 = tEnd * i / 14; pts.push(new T.Vector2(r0 + vh * t2, y0 - 4.9 * t2 * t2)); } const m = new T.Mesh(new T.LatheGeometry(pts, 128), curtainMat); m.renderOrder = 3; G.add(m); };
    curtain(0.885, 3.115, LOW.y + 0.05, 0.42);
    curtain(1.545, 2.1, WL, 0.38);

    // ---- 물방울 입자 (GPU에서 포물선으로 움직임)
    const pos = [], vel = [], dat = [], col = [];
    const add = (o, v, life, size, phase, c = 1) => { pos.push(o[0], o[1], o[2]); vel.push(v[0], v[1], v[2]); dat.push(phase, life, size); col.push(c); };
    // 가장자리 금빛 노즐 → 가운데로 휘어 떨어지는 물줄기 8개
    for (let i = 0; i < NJ; i++) {
      const a = (i + 0.5) / NJ * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), o = [ca * 3.12, 0.9, sa * 3.12];
      const Dh = 3.12 - 2.05, vy = 4.0, tUp = vy / 9.8, tDn = Math.sqrt(2 * (0.9 + vy * vy / 19.6 - WL) / 9.8), life = tUp + tDn, vh = Dh / life;
      for (let k = 0; k < 230; k++) { const j = 1 + (rnd() - 0.5) * 0.05, sp = (rnd() - 0.5) * 0.06; add(o, [-ca * vh * j - sa * sp, vy * j, -sa * vh * j + ca * sp], life * j, 0.05 + rnd() * 0.03, rnd()); }
    }
    // 꼭대기 분수: 솟았다가 우산처럼 퍼져 위 그릇으로
    for (let k = 0; k < 900; k++) { const a = rnd() * Math.PI * 2, vy = 3.9 + rnd() * 0.5, hs = 0.15 + rnd() * 0.55, top = 3.62, tUp = vy / 9.8, tDn = Math.sqrt(2 * (top + vy * vy / 19.6 - UP.y) / 9.8); add([0, top, 0], [Math.cos(a) * hs, vy, Math.sin(a) * hs], tUp + tDn, 0.04 + rnd() * 0.04, rnd()); }
    // 떨어진 자리에서 튀는 물방울
    const splash = (cx, cz, y, n, spread) => { for (let k = 0; k < n; k++) { const a = rnd() * Math.PI * 2, hs = 0.2 + rnd() * 0.6, vy = 0.6 + rnd() * 1.1; add([cx + (rnd() - 0.5) * spread, y, cz + (rnd() - 0.5) * spread], [Math.cos(a) * hs, vy, Math.sin(a) * hs], 2 * vy / 9.8, 0.025 + rnd() * 0.025, rnd(), 0.8); } };
    for (let i = 0; i < NJ; i++) { const a = (i + 0.5) / NJ * Math.PI * 2; splash(Math.cos(a) * 2.05, Math.sin(a) * 2.05, WL, 60, 0.12); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; splash(Math.cos(a) * 1.78, Math.sin(a) * 1.78, WL, 12, 0.1); splash(Math.cos(a) * 1.0, Math.sin(a) * 1.0, LOW.y + 0.05, 6, 0.08); }
    for (let k = 0; k < 120; k++) { const a = rnd() * Math.PI * 2, r2 = 0.2 + rnd() * 0.5; splash(Math.cos(a) * r2, Math.sin(a) * r2, UP.y, 1, 0.05); }
    const pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); pg.setAttribute('aV', new T.Float32BufferAttribute(vel, 3)); pg.setAttribute('aD', new T.Float32BufferAttribute(dat, 3)); pg.setAttribute('aC', new T.Float32BufferAttribute(col, 1));
    pg.boundingSphere = new T.Sphere(new T.Vector3(0, 2.2, 0), 4.5);
    const pm = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uScale: { value: 600 } }, transparent: true, depthWrite: false,
      vertexShader: 'uniform float uT,uScale;attribute vec3 aV;attribute vec3 aD;attribute float aC;varying float vA;varying float vC;void main(){float life=aD.y;float tt=mod(uT+aD.x*life,life);vec3 p=position+aV*tt+vec3(0.,-4.9,0.)*tt*tt;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=max(1.5,aD.z*uScale/-mv.z);vA=smoothstep(0.,0.05,tt)*(1.-smoothstep(life*0.9,life,tt));vC=aC;}',
      fragmentShader: 'varying float vA;varying float vC;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);float a=smoothstep(.5,.1,d)*vA*0.8;vec3 col=mix(vec3(.62,.74,.82),vec3(1.,1.,1.),smoothstep(.35,0.,length(c-vec2(-.12,-.12))))*vC;gl_FragColor=vec4(col,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const pts = new T.Points(pg, pm); pts.renderOrder = 4; pts.frustumCulled = true; G.add(pts);
    // 물줄기 심 (투명한 관 + 아래로 흐르는 줄무늬) → 입자만 있을 때 구슬처럼 끊겨 보이던 것을 이어진 물줄기로
    const ropeMat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform float uT;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float hh(float p){return fract(sin(p*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hh(i),hh(i+1.),f);}void main(){float s=n1(vUv.x*70.-uT*16.)*0.55+n1(vUv.x*25.-uT*9.)*0.45;float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.4);float a=(0.3+0.55*s)*(0.35+0.65*fr)*smoothstep(1.,0.8,vUv.x)*smoothstep(0.,0.03,vUv.x);gl_FragColor=vec4(mix(vec3(.72,.84,.92),vec3(1.),s)*1.1,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const rope = (o, v, life, rad) => { const P = []; for (let i = 0; i <= 24; i++) { const t2 = life * i / 24; P.push(new T.Vector3(o[0] + v[0] * t2, o[1] + v[1] * t2 - 4.9 * t2 * t2, o[2] + v[2] * t2)); } const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, rad, 6, false), ropeMat); m.renderOrder = 4; G.add(m); };
    for (let i = 0; i < NJ; i++) { const a = (i + 0.5) / NJ * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), vy = 4.0, tUp = vy / 9.8, tDn = Math.sqrt(2 * (0.9 + vy * vy / 19.6 - WL) / 9.8), life = tUp + tDn, vh = (3.12 - 2.05) / life; rope([ca * 3.12, 0.9, sa * 3.12], [-ca * vh, vy, -sa * vh], life, 0.022); }
    rope([0, 3.6, 0], [0, 3.9, 0], 3.9 / 9.8 * 0.97, 0.03);
    // 물안개 (부드러운 큰 점 몇 개)
    const mist = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(230,240,255,.55)'); gr.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    const mistM = new T.SpriteMaterial({ map: mist, transparent: true, depthWrite: false, opacity: 0.16, fog: true });
    const mists = [];
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, s = new T.Sprite(mistM); s.position.set(Math.cos(a) * 1.95, WL + 0.25, Math.sin(a) * 1.95); s.scale.setScalar(0.9 + rnd() * 0.5); s.renderOrder = 5; G.add(s); mists.push([s, rnd() * 6]); }
    // 맵 받침 · 흐르는 물이 겹치지 않게 물 구역은 걸어서 못 들어감 (U.fountain.r)
    const bs = new T.Vector2();
    fountainFx = (t) => {
      for (const m of waterMats) m.uniforms.uT.value = t;
      flr.material.uniforms.uT.value = t; wal.material.uniforms.uT.value = t; curtainMat.uniforms.uT.value = t; pm.uniforms.uT.value = t; ropeMat.uniforms.uT.value = t;
      renderer.getDrawingBufferSize(bs); pm.uniforms.uScale.value = bs.y * camera.projectionMatrix.elements[5] * 0.5;
      for (const [s, ph] of mists) { const k = 0.5 + 0.5 * Math.sin(t * 0.7 + ph); s.material.opacity = 0.16; s.scale.setScalar(1.0 + k * 0.5); }
    };
    modelState.fountain = 'ok';
  }

  // ---------- 꽃 · 화단 (2026-12-09, 2026-12-14 실사화) ----------
  // 미국 정형 화단: 석회암 테두리돌 + 회양목 낮은 산울타리 + 튤립 무리(종류별로 뭉쳐 심음) + 장미 관목 + 스위트 앨리섬 잎 + 바크 멀칭
  // 그림은 모두 캔버스로 그림: 꽃·잎 아틀라스 1장(1024, 휴대폰 512) + 멀칭 1장(512, 휴대폰 256). 화단 종류별 InstancedMesh 하나씩 → 그리기 6회
  // (옛 flower-carpet.jpg · flower-cards.png 꽃 카드는 안 씀)
  const BED_Y = 0.3;
  function flowers() {
    // 옛 꽃 카드 배치가 쓰던 rnd() 호출 수를 그대로 소비 → 뒤에서 만드는 분수 물방울 · 다른 소품 배치가 그대로
    { let n0 = 0; U.beds.forEach(([x0, x1, z0, z1]) => { const n = Math.round((x1 - x0) * (z1 - z0) * 3.4); for (let i = 0; i < n; i++) { rnd(); rnd(); if (!(rnd() < 0.65)) rnd(); n0++; } }); for (let i = 0; i < 150; i++) { rnd(); rnd(); rnd(); n0++; } for (let i = 0; i < n0; i++) { rnd(); rnd(); rnd(); } }
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, DEN = mob ? 0.45 : 1;
    const fr = (() => { let s = 20261214; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
    const F = U.fountain, R0 = F.r + 0.3, R1 = F.r + 1.15;

    // ---- 아틀라스 2x2: 0 장미 잎 덤불 · 1 장미꽃(흰색, 인스턴스 색으로 물들임) · 2 앨리섬(낮은 잎 + 흰 잔꽃) · 3 회양목 잎(이음매 없이 반복)
    const AS = mob ? 512 : 1024, S2 = AS / 2;
    const atlas = canvasTex(AS, AS, (g) => {
      const k = S2 / 512;
      const leaf = (x, y, len, wid, ang, col, rib = true) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, -len * 0.25, wid * 0.8, -len * 0.75, 0, -len); g.bezierCurveTo(-wid * 0.8, -len * 0.75, -wid, -len * 0.25, 0, 0); g.fill(); if (rib) { g.strokeStyle = 'rgba(20,35,15,.35)'; g.lineWidth = Math.max(1, wid * 0.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len * 0.92); g.stroke(); } g.restore(); };
      const greens = ['#2f4f24', '#3d6330', '#4b7638', '#36572a', '#5a8442'];
      const shadeBottom = (ox, oy, a1) => { const gr = g.createLinearGradient(0, oy, 0, oy + S2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.06)'); gr.addColorStop(1, `rgba(0,0,0,${a1})`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(ox, oy, S2, S2); g.globalCompositeOperation = 'source-over'; };
      // 0: 장미 잎 덤불 (줄기 + 다섯 잎 겹잎, 아래쪽 어둡게 = 가짜 그늘)
      { g.save(); g.beginPath(); g.rect(6 * k, 6 * k, S2 - 12 * k, S2 - 12 * k); g.clip();
        for (let i = 0; i < 28; i++) { const x = (50 + fr() * 412) * k, y = (90 + fr() * 340) * k; g.strokeStyle = '#3a4a22'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(256 * k + (fr() - 0.5) * 140 * k, 506 * k); g.quadraticCurveTo(x + (fr() - 0.5) * 60 * k, (y + 506 * k) / 2, x, y); g.stroke();
          for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.55 + (fr() - 0.5) * 0.3; leaf(x + Math.cos(a) * 8 * k, y + Math.sin(a) * 8 * k, (34 + fr() * 22) * k, (14 + fr() * 6) * k, a + Math.PI / 2, greens[(fr() * 5) | 0]); } }
        shadeBottom(0, 0, 0.6); g.restore(); }
      // 1: 장미꽃 (겹겹 꽃잎, 가운데 깊게)
      { const cx = S2 + 256 * k, cy = 256 * k; g.save(); g.beginPath(); g.rect(S2 + 6 * k, 6 * k, S2 - 12 * k, S2 - 12 * k); g.clip();
        const pet = (r, n, w, l, sh, rot) => { for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2); const gr = g.createRadialGradient(0, l * 0.3, 2, 0, 0, l); gr.addColorStop(0, `rgb(${sh - 40},${sh - 46},${sh - 46})`); gr.addColorStop(1, `rgb(${sh + 30},${sh + 28},${sh + 28})`); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, w, l, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(80,50,50,.32)'; g.lineWidth = 2 * k; g.stroke(); g.restore(); } };
        pet(128 * k, 7, 88 * k, 100 * k, 215, 0.2); pet(88 * k, 6, 70 * k, 78 * k, 198, 0.7); pet(52 * k, 5, 50 * k, 56 * k, 178, 1.3); pet(24 * k, 4, 32 * k, 36 * k, 150, 2.0);
        g.strokeStyle = 'rgba(60,30,30,.55)'; g.lineWidth = 4 * k; g.beginPath(); for (let t = 0; t < 14; t += 0.1) { const r = 4 * k + t * 2.4 * k; g.lineTo(cx + Math.cos(t * 1.4) * r, cy + Math.sin(t * 1.4) * r); } g.stroke(); g.restore(); }
      // 2: 스위트 앨리섬 (낮게 퍼진 잔잎 + 흰·연보라 잔꽃 무리)
      { const ox = 0, oy = S2; g.save(); g.beginPath(); g.rect(ox + 6 * k, oy + 6 * k, S2 - 12 * k, S2 - 12 * k); g.clip();
        for (let i = 0; i < 190; i++) { const a = -Math.PI * (0.06 + fr() * 0.88), r = (40 + fr() * 380) * k, x = ox + 256 * k + Math.cos(a) * r * 0.62, y = oy + 504 * k + Math.sin(a) * r * 0.8; if (y < oy + 150 * k) continue; leaf(x, y, (20 + fr() * 16) * k, (7 + fr() * 5) * k, a + Math.PI / 2 + (fr() - 0.5) * 0.9, greens[(fr() * 5) | 0], false); }
        for (let i = 0; i < 80; i++) { const a = -Math.PI * (0.1 + fr() * 0.8), r = (90 + fr() * 300) * k, x = ox + 256 * k + Math.cos(a) * r * 0.6, y = oy + 504 * k + Math.sin(a) * r * 0.78; if (y < oy + 160 * k) continue; for (let j = 0; j < 8; j++) { g.fillStyle = fr() < 0.82 ? '#f4f1e8' : '#ddd2ec'; g.beginPath(); g.arc(x + (fr() - 0.5) * 18 * k, y + (fr() - 0.5) * 13 * k, (2.4 + fr() * 2) * k, 0, 7); g.fill(); } }
        shadeBottom(ox, oy, 0.55); g.restore(); }
      // 3: 회양목 잎 (작은 둥근 잎 빽빽이, 가장자리 넘어가는 잎은 반대편에도 그려 이음매 없음)
      { const ox = S2, oy = S2; g.save(); g.beginPath(); g.rect(ox, oy, S2, S2); g.clip(); g.fillStyle = '#1f3219'; g.fillRect(ox, oy, S2, S2);
        const bw = ['#3f6b2e', '#4f7d36', '#365c28', '#5d8c3e', '#2a4a20', '#46732f'];
        for (let i = 0; i < 1700; i++) { const x = fr() * S2, y = fr() * S2, a = fr() * Math.PI * 2, l = (11 + fr() * 7) * k, w = (5.5 + fr() * 3) * k, c = bw[(fr() * 6) | 0]; for (const dx of [-S2, 0, S2]) for (const dy of [-S2, 0, S2]) { const px = x + dx, py = y + dy; if (px < -24 * k || px > S2 + 24 * k || py < -24 * k || py > S2 + 24 * k) continue; leaf(ox + px, oy + py, l, w, a, c, false); } }
        g.restore(); }
    });
    atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping; atlas.anisotropy = 4;
    // ---- 바크 멀칭 (나무껍질 조각 · 젖은 얼룩 · 잔돌)
    const MS = mob ? 256 : 512;
    const mulch = canvasTex(MS, MS, (g, w) => { const k = w / 512; g.fillStyle = '#3a281b'; g.fillRect(0, 0, w, w);
      const cs = ['#4e3422', '#2a1c12', '#5f412a', '#33241a', '#6b4b31', '#241810'];
      for (let i = 0; i < 2600; i++) { const x = fr() * w, y = fr() * w, a = fr() * Math.PI, l = (6 + fr() * 16) * k, t = (2 + fr() * 4) * k; g.fillStyle = cs[(fr() * 6) | 0]; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { if (x + dx < -30 * k || x + dx > w + 30 * k || y + dy < -30 * k || y + dy > w + 30 * k) continue; g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillRect(-l / 2, -t / 2, l, t); g.restore(); } }
      for (let i = 0; i < 14; i++) { const x = fr() * w, y = fr() * w, r = (25 + fr() * 50) * k; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, 'rgba(10,6,3,.45)'); gr.addColorStop(1, 'rgba(10,6,3,0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
      for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${140 + fr() * 40 | 0},${120 + fr() * 30 | 0},${100 + fr() * 30 | 0},.7)`; g.beginPath(); g.arc(fr() * w, fr() * w, (1 + fr() * 2) * k, 0, 7); g.fill(); } });
    mulch.anisotropy = 4;

    // ---- 흙(멀칭) 판: 화단 8곳 + 분수 고리를 한 덩어리로 (그리기 1회). 흙면은 새 테두리돌 윗면보다 8cm 낮음
    const merge = (list) => { const P = [], N = [], UV = [], C = [], I = []; let off = 0; for (const ge of list) { const p = ge.attributes.position, n = ge.attributes.normal, u = ge.attributes.uv, c = ge.attributes.color; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); UV.push(u.getX(i), u.getY(i)); if (c) C.push(c.getX(i), c.getY(i), c.getZ(i)); } const ix = ge.index.array; for (let i = 0; i < ix.length; i++) I.push(ix[i] + off); off += p.count; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); if (C.length) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
    const worldUV = (ge) => { const p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.3, -p.getZ(i) / 1.3); return ge; };
    const soil = [];
    for (const [x0, x1, z0, z1] of U.beds) { const ge = new T.PlaneGeometry(x1 - x0 - 0.1, z1 - z0 - 0.1); ge.rotateX(-Math.PI / 2); ge.translate((x0 + x1) / 2, BED_Y + 0.01, (z0 + z1) / 2); soil.push(worldUV(ge)); }
    { const ge = new T.RingGeometry(R0, R1, 72, 1); ge.rotateX(-Math.PI / 2); ge.translate(F.x, 0.165, F.z); soil.push(worldUV(ge)); }
    const fbEmis = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;'); }; };
    const soilM = new T.MeshStandardMaterial({ map: mulch, roughness: 0.95, emissive: 0xffffff, emissiveIntensity: 0.22, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); fbEmis(soilM); soilM.customProgramCacheKey = () => 'fb4-soil';
    { const me = new T.Mesh(merge(soil), soilM); me.receiveShadow = true; me.userData.noReflect = true; me.name = 't4-bed-soil'; scene.add(me); }
    // 분수 고리 바깥 낮은 돌 테두리 (원래 것)
    { const pr = [[R1, 0.12], [R1 + 0.16, 0.12], [R1 + 0.2, 0.2], [R1 + 0.16, 0.26], [R1, 0.26], [R1 - 0.02, 0.12]].map(([r, y]) => new T.Vector2(r, y));
      const curb = new T.Mesh(new T.LatheGeometry(pr, 72), new T.MeshStandardMaterial({ color: 0xd8d0c2, roughness: 0.7, emissive: 0x5a5448, emissiveIntensity: 0.3 })); curb.position.set(F.x, 0, F.z); curb.receiveShadow = true; scene.add(curb); }

    // ---- 석회암 테두리돌 (화단 가장자리 위 9cm, 바깥으로 2cm 내밀어 화단 옆면과 같은 면이 안 생기게). 돌 결 · 1.2m마다 이음매는 셰이더로
    const cop = [];
    for (const [x0, x1, z0, z1] of U.beds) { const y = BED_Y + 0.045, h = 0.09, t = 0.16, o = 0.02; cop.push([(x0 + x1) / 2, y, z0 - o + t / 2, x1 - x0 + 2 * o, h, t], [(x0 + x1) / 2, y, z1 + o - t / 2, x1 - x0 + 2 * o, h, t], [x0 - o + t / 2, y, (z0 + z1) / 2, t, h, z1 - z0 + 2 * o - 2 * t], [x1 + o - t / 2, y, (z0 + z1) / 2, t, h, z1 - z0 + 2 * o - 2 * t]); }
    // 2026-12-14 마감: 지도 화단 상자(T4_ground_6) 옆면이 거의 검게 나와 테두리돌 아래가 '빈 틈'처럼 보였음 → 같은 석회암 판을 네 옆면에 붙임(상자 면보다 1.2cm 바깥, 테두리돌이 0.8cm 더 내밂). 같은 인스턴스라 그리기 횟수 그대로
    for (const [x0, x1, z0, z1] of U.beds) { const vt = 0.025, vo = 0.012, yb = -0.02, yt = BED_Y - 0.002, vy = (yb + yt) / 2, vh = yt - yb; cop.push([(x0 + x1) / 2, vy, z0 - vo + vt / 2, x1 - x0 + 2 * vo, vh, vt], [(x0 + x1) / 2, vy, z1 + vo - vt / 2, x1 - x0 + 2 * vo, vh, vt], [x0 - vo + vt / 2, vy, (z0 + z1) / 2, vt, vh, z1 - z0 + 2 * vo - 2 * vt], [x1 + vo - vt / 2, vy, (z0 + z1) / 2, vt, vh, z1 - z0 + 2 * vo - 2 * vt]); }
    const copM = new T.MeshStandardMaterial({ color: 0xd6cdb9, roughness: 0.82, emissive: 0x4a4436, emissiveIntensity: 0.35 });
    const NOISE3 = 'float fbH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat fbN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fbH(i),fbH(i+vec3(1,0,0)),f.x),mix(fbH(i+vec3(0,1,0)),fbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fbH(i+vec3(0,0,1)),fbH(i+vec3(1,0,1)),f.x),mix(fbH(i+vec3(0,1,1)),fbH(i+vec3(1,1,1)),f.x),f.y),f.z);}';
    copM.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFbW;').replace('#include <project_vertex>', '#include <project_vertex>\nvFbW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFbW;\n' + NOISE3).replace('#include <color_fragment>', '#include <color_fragment>\n{ float n = fbN(vFbW * 9.) * .5 + fbN(vFbW * 31.) * .3 + fbN(vFbW * 2.3) * .2; diffuseColor.rgb *= .8 + .32 * n; float j = 1. - smoothstep(.0, .012, abs(fract((vFbW.x + vFbW.z) / 1.2) - .5) - .488); diffuseColor.rgb *= 1. - j * .4; }');
    };
    copM.customProgramCacheKey = () => 'fb4-cope';
    { const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), copM, cop.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
      cop.forEach(([x, y, z, w, h, d], i) => { m4.compose(v.set(x, y, z), q, s.set(w, h, d)); im.setMatrixAt(i, m4); }); im.receiveShadow = true; im.userData.noReflect = true; im.name = 't4-bed-coping'; im.computeBoundingSphere(); scene.add(im); }

    // ---- 회양목 산울타리: 테두리돌 안쪽을 한 바퀴 도는 둥근 단면 띠 (화단마다 닫힌 고리, 분수는 바깥 돌 테두리 안쪽 원). 표면은 잡음으로 울퉁불퉁, 아래쪽은 어둡게
    const vh = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
    const vn = (x, y, z) => { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz); const L = (a, b, t) => a + (b - a) * t; return L(L(L(vh(ix, iy, iz), vh(ix + 1, iy, iz), sx), L(vh(ix, iy + 1, iz), vh(ix + 1, iy + 1, iz), sx), sy), L(L(vh(ix, iy, iz + 1), vh(ix + 1, iy, iz + 1), sx), L(vh(ix, iy + 1, iz + 1), vh(ix + 1, iy + 1, iz + 1), sx), sy), sz); };
    const hedge = (pts, w, h, y0) => { // pts = 닫힌 고리 [[x, z], ...] (약 0.15m 간격)
      const NP = mob ? 7 : 10, N = pts.length, P = [], C = [], UV = [], NR = [], I = []; let arc = 0;
      for (let i = 0; i <= N; i++) { const [px, pz] = pts[i % N], [ax, az] = pts[(i - 1 + N) % N], [bx, bz] = pts[(i + 1) % N]; let tx = bx - ax, tz = bz - az; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl; const nx = tz, nz = -tx; if (i) arc += Math.hypot(px - pts[i - 1][0], pz - pts[i - 1][1]);
        for (let j = 0; j <= NP; j++) { const a = Math.PI * j / NP, ca = Math.cos(a), sa = Math.sin(a), rx = -ca * w / 2, ry = Math.pow(sa, 0.42) * h; const d = (vn(px * 3.1, ry * 3.1, pz * 3.1) - 0.5) * 0.07 + (vn(px * 9, ry * 9, pz * 9) - 0.5) * 0.025; const gx = -ca, gy = sa * 1.2, gl = Math.hypot(gx, gy);
          P.push(px + nx * rx + nx * (gx / gl) * d, y0 + ry + (gy / gl) * d * (j && j < NP ? 1 : 0), pz + nz * rx + nz * (gx / gl) * d); NR.push(0, 1, 0); const f = ry / h; const c = 0.42 + 0.58 * Math.min(1, f * 1.4); C.push(c, c, c); UV.push(arc / 0.45, (j / NP) * (w + 2 * h) / 0.45); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < NP; j++) { const a = i * (NP + 1) + j, b = a + NP + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const rrect = (x0, x1, z0, z1, r, st = mob ? 0.22 : 0.15) => { const out = [], seg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / st)); for (let i = 0; i < n; i++) out.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); }, arcp = (cx, cz, a0) => { for (let i = 0; i < 4; i++) { const a = a0 + i / 4 * Math.PI / 2; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
      seg(x0 + r, z0, x1 - r, z0); arcp(x1 - r, z0 + r, -Math.PI / 2); seg(x1, z0 + r, x1, z1 - r); arcp(x1 - r, z1 - r, 0); seg(x1 - r, z1, x0 + r, z1); arcp(x0 + r, z1 - r, Math.PI / 2); seg(x0, z1 - r, x0, z0 + r); arcp(x0 + r, z0 + r, Math.PI); return out; };
    const HC = 0.31, HW = 0.34, HH = 0.3; // 산울타리 가운데선 = 화단 가장자리에서 31cm 안쪽, 폭 34cm, 높이 30cm
    const hg = U.beds.map(([x0, x1, z0, z1]) => hedge(rrect(x0 + HC, x1 - HC, z0 + HC, z1 - HC, 0.22), HW, HH, BED_Y + 0.01));
    { const rr = R1 - 0.2, n = Math.round(Math.PI * 2 * rr / (mob ? 0.22 : 0.15)), pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([F.x + Math.cos(a) * rr, F.z + Math.sin(a) * rr]); } hg.push(hedge(pts, 0.3, 0.3, 0.165)); }
    const hedgeM = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.9, emissive: 0xffffff, emissiveIntensity: 0.2 });
    hedgeM.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= textureGrad(map, vec2(0.5, 0.0) + 0.008 + fract(vMapUv) * 0.484, dFdx(vMapUv) * 0.484, dFdy(vMapUv) * 0.484);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;'); };
    hedgeM.customProgramCacheKey = () => 'fb4-hedge';
    { const me = new T.Mesh(merge(hg), hedgeM); me.receiveShadow = true; me.userData.noReflect = true; me.name = 't4-bed-hedge'; scene.add(me); }

    // ---- 꽃 · 잎 공통 셰이더: 인스턴스 색은 꽃(aPart=1)에만, 바람에 살짝 흔들림(treeWind 시간), 꽃잎은 조금 비쳐 보이게(약한 자체 밝기)
    const fbMod = (m, key, open, windK) => { m.onBeforeCompile = (sh) => { sh.uniforms.uWT = treeWind;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aPart;\n${open ? 'attribute float aPh;\nattribute float aOpen;\n' : ''}uniform float uWT;\nvarying float vPart;`)
        .replace('#include <color_vertex>', 'vColor = color * mix(vec3(1.0), instanceColor.xyz, aPart); vPart = aPart;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${open ? 'if (aPart > 0.5) { vec3 c0 = vec3(0.0, 0.34, 0.0); vec3 d0 = transformed - c0; d0.xz *= 1.0 + aOpen * aPh * 1.6; d0.y *= 1.0 - aOpen * aPh * 0.3; transformed = c0 + d0; }\n' : ''}{ float hh = max(transformed.y, 0.0); vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float ww = sin(uWT * 1.6 + ip.x * 0.8 + ip.y * 0.6) * 0.6 + sin(uWT * 2.7 + ip.x * 1.9 - ip.y * 1.3) * 0.4; transformed.x += ww * hh * hh * ${windK.toFixed(3)}; transformed.z += ww * 0.5 * hh * hh * ${windK.toFixed(3)}; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPart;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb * (0.5 + 1.1 * vPart);'); };
      m.customProgramCacheKey = () => 'fb4-' + key; };

    // ---- 튤립 (줄기 · 넓은 잎 2장 · 꽃잎 6장 컵). 인스턴스마다 색 · 키 · 핀 정도(봉오리 → 활짝) · 기울기, 몇 송이는 시든 것
    const tulipGeo = (() => { const P = [], C = [], A = [], H = [], I = []; let n = 0;
      const strip = (rows, part) => { const b = n; for (const [l, r, c, ph] of rows) { P.push(...l, ...r); C.push(...c, ...c); A.push(part, part); H.push(ph, ph); n += 2; } for (let j = 0; j < rows.length - 1; j++) { const a = b + j * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } };
      const SH = 0.34;
      for (const a of [0, Math.PI / 2]) { const dx = Math.cos(a) * 0.006, dz = Math.sin(a) * 0.006; strip([[[-dx, 0, -dz], [dx, 0, dz], [0.2, 0.32, 0.15], 0], [[-dx, SH, -dz], [dx, SH, dz], [0.3, 0.46, 0.22], 0]], 0); }
      for (const [a, L] of [[0.3, 0.27], [0.3 + Math.PI * 0.7, 0.24], [0.3 + Math.PI * 1.35, 0.2]]) { const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca; const rows = []; for (const [f, wd, out] of [[0, 0.034, 0.012], [0.45, 0.046, 0.045], [0.8, 0.028, 0.1], [1, 0.0, 0.16]]) { const y = f * L, ox = ca * out, oz = sa * out, c = [0.1 + f * 0.09, 0.24 + f * 0.16, 0.07 + f * 0.05]; rows.push([[ox - tx * wd, y, oz - tz * wd], [ox + tx * wd, y, oz + tz * wd], c, 0]); } strip(rows, 0); }
      for (let k = 0; k < 6; k++) { const inner = k >= 3, a = (k % 3) / 3 * Math.PI * 2 + (inner ? Math.PI / 3 : 0), ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca, rs = inner ? 0.88 : 1;
        strip([[0, 0.007, 0.005, [0.5, 0.48, 0.3]], [0.5, 0.035, 0.036, [0.88, 0.88, 0.88]], [1, 0.024, 0.031, [1, 1, 1]]].map(([f, wd, r, c]) => { const y = SH + f * 0.085 * rs, ox = ca * r * rs, oz = sa * r * rs; return [[ox - tx * wd * rs, y, oz - tz * wd * rs], [ox + tx * wd * rs, y, oz + tz * wd * rs], c, f]; }), 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aPart', new T.Float32BufferAttribute(A, 1)); g.setAttribute('aPh', new T.Float32BufferAttribute(H, 1)); g.setIndex(I); g.computeVertexNormals(); return g; })();
    // ---- 카드 덤불 (장미 · 앨리섬): 아틀라스 칸 q의 카드 여러 장을 돔 모양으로
    const QUV = (q) => [(q % 2) * 0.5, 1 - (Math.floor(q / 2) + 1) * 0.5];
    const cardsGeo = (cards) => { const P = [], NR = [], UV = [], C = [], A = [], I = []; let n = 0;
      for (const { x, y, z, w, h, yaw, tilt, q, part, c } of cards) { const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), ux = fx * Math.sin(tilt), uy = Math.cos(tilt), uz = fz * Math.sin(tilt); const [u0, v0] = QUV(q); const nl = Math.hypot(x, y * 0.5 + 0.3, z), nn = [x / nl, (y * 0.5 + 0.3) / nl, z / nl];
        for (const [sx, sy, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { P.push(x + rx * sx * w / 2 + ux * sy * h / 2, y + uy * sy * h / 2, z + rz * sx * w / 2 + uz * sy * h / 2); NR.push(...nn); UV.push(u0 + 0.006 + uu * 0.488, v0 + 0.006 + vv * 0.488); C.push(c, c, c); A.push(part); }
        I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aPart', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); return g; };
    const roseGeo = (() => { const cs = [];
      for (let i = 0; i < 24; i++) { const a = fr() * Math.PI * 2, rr = 0.06 + fr() * 0.26, y = 0.14 + fr() * 0.46 * (1 - rr * 1.2), s = 0.3 + fr() * 0.14; cs.push({ x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, w: s, h: s, yaw: a + (fr() - 0.5) * 1.2, tilt: (fr() - 0.5) * 0.7, q: 0, part: 0, c: 0.62 + 0.38 * Math.min(1, y / 0.55) }); }
      for (let i = 0; i < 18; i++) { const bud = i >= 14, a = fr() * Math.PI * 2, rr = fr() * 0.27, y = 0.46 + fr() * 0.2 - rr * 0.3, s = bud ? 0.065 : 0.13 + fr() * 0.06; const ya = fr() * Math.PI * 2; cs.push({ x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, w: s, h: s, yaw: ya, tilt: -1.25 + (fr() - 0.5) * 0.5, q: 1, part: 1, c: 1 }, { x: Math.cos(a) * rr, y, z: Math.sin(a) * rr, w: s, h: s * 0.8, yaw: a, tilt: -0.3, q: 1, part: 1, c: 0.9 }); }
      return cardsGeo(cs); })();
    const coverGeo = cardsGeo([0, 1, 2].map((k) => ({ x: 0, y: 0.09, z: 0, w: 0.5, h: 0.25, yaw: k * Math.PI / 3, tilt: 0, q: 2, part: 0, c: 1 })));

    // ---- 심는 자리 (종류별로 뭉침): 튤립 덩어리 · 장미 · 앨리섬
    const TU = [], RO = [], CO = [];
    const col = (hex, j = 0.1) => { const c = new T.Color(hex); const f = 1 - j / 2 + fr() * j; return [c.r * f, c.g * (1 - j / 2 + fr() * j), c.b * f]; };
    const tulip = (x, y, z, hex) => { if (fr() > DEN) return; const r = fr(); let open = fr() * 0.22, tilt = (fr() - 0.5) * 0.16, s = 0.85 + fr() * 0.3, c = col(hex);
      if (r < 0.15) { open = 0; s *= 0.88; } else if (r < 0.2) { open = 0.7 + fr() * 0.25; tilt = 0.35 + fr() * 0.35; c = c.map((v, i) => v * 0.45 + [0.12, 0.07, 0.03][i]); } else if (r < 0.3) open = 0.4 + fr() * 0.25;
      TU.push([x + (fr() - 0.5) * 0.05, y, z + (fr() - 0.5) * 0.05, fr() * Math.PI * 2, tilt, s * 1.1, s * (0.85 + fr() * 0.32), c, open]); };
    const block = (xa, xb, za, zb, y, hexes, sp = 0.155, skip = null) => { for (let x = xa + sp / 2; x < xb; x += sp) for (let z = za + sp / 2; z < zb; z += sp) { const px = x + (fr() - 0.5) * sp * 0.5, pz = z + (fr() - 0.5) * sp * 0.5; if (skip && skip(px, pz)) continue; tulip(px, y, pz, hexes[(fr() * hexes.length) | 0]); } };
    const rose = (x, y, z, hex, s = 1) => RO.push([x, y, z, fr() * Math.PI * 2, 0, s * (0.9 + fr() * 0.2), s * (0.9 + fr() * 0.25), col(hex, 0.12), 0]);
    const cover = (x, y, z, s = 1) => { if (fr() > DEN) return; CO.push([x, y, z, fr() * Math.PI * 2, 0, s * (0.8 + fr() * 0.4), s * (0.75 + fr() * 0.5), [1, 1, 1], 0]); };
    const edgeCover = (x0, x1, z0, z1, y) => { for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 0.34)); for (let i = 0; i < n; i++) cover(ax + (bx - ax) * (i + 0.5) / n, y, az + (bz - az) * (i + 0.5) / n); } };
    const RED = 0xc8102e, SCAR = 0xe0301e, WHITE = 0xf2efe6, PINK = 0xf08bb0, YEL = 0xf2c12e, PURP = 0x5b2a6e, ORNG = 0xf07a22, CREAM = 0xf3e2b0;
    const ROSES = { red: 0xc8182c, pink: 0xf09ab4, white: 0xf6f2ea, coral: 0xf58a6a };
    const Y = BED_Y + 0.01, IN = HC + HW / 2 + 0.06; // 산울타리 안쪽 끝 + 6cm
    U.beds.forEach(([bx0, bx1, bz0, bz1], bi) => {
      const x0 = bx0 + IN, x1 = bx1 - IN, z0 = bz0 + IN, z1 = bz1 - IN, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0, side = bi % 2;
      edgeCover(x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12, Y);
      const ex0 = x0 + 0.3, ex1 = x1 - 0.3, ez0 = z0 + 0.3, ez1 = z1 - 0.3;
      if (bi < 2) { // 분수 양옆 큰 화단: 가운데 장미 한 줄 + 앞뒤 튤립 띠 (왼쪽 빨강, 오른쪽 흰색·분홍)
        const n = 5; for (let i = 0; i < n; i++) rose(ex0 + (ex1 - ex0) * (i + 0.5) / n, Y, cz, side ? ROSES.pink : ROSES.red, 1.05);
        block(ex0, ex1, ez0, cz - 0.38, Y, side ? [WHITE, WHITE, PINK] : [RED, RED, SCAR]); block(ex0, ex1, cz + 0.38, ez1, Y, side ? [PINK, PINK, WHITE] : [RED, SCAR, SCAR]);
      } else if (bi < 4) { // 정사각 작은 화단: 가운데 큰 장미 + 둘레 튤립 (노랑 / 보라·크림)
        rose(cx, Y, cz, side ? ROSES.white : ROSES.coral, 1.35);
        block(ex0, ex1, ez0, ez1, Y, side ? [PURP, PURP, CREAM] : [YEL, YEL, CREAM], 0.15, (px, pz) => Math.hypot(px - cx, pz - cz) < 0.5);
      } else if (bi < 6) { // 계단 옆 긴 띠 화단: 1.4m마다 분홍 · 흰색 튤립을 번갈아 (좁아서 한 줄 반)
        const n = Math.max(1, Math.round((ex1 - ex0) / 1.4)); for (let i = 0; i < n; i++) { const a = ex0 + (ex1 - ex0) * i / n, b = ex0 + (ex1 - ex0) * (i + 1) / n; block(a, b, ez0 - 0.12, ez1 + 0.12, Y, (i + side) % 2 ? [WHITE] : [PINK, PINK, 0xe86a9a], 0.14); }
      } else { // 나무 아래 큰 화단: 줄기 둘레는 그늘 잎, 양끝 장미 두 그루씩, 그 사이 튤립 무리
        const TX = bi === 6 ? -26 : 26, TZ = 4;
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cover(TX + Math.cos(a) * 0.7, Y, TZ + Math.sin(a) * 0.7, 1.15); }
        for (const ex of [ex0 + 0.35, ex1 - 0.35]) for (const ez of [cz - 0.55, cz + 0.55]) rose(ex, Y, ez, side ? ROSES.white : ROSES.red, 1.1);
        block(ex0 + 0.85, ex1 - 0.85, ez0, ez1, Y, side ? [WHITE, PURP] : [ORNG, SCAR, RED], 0.155, (px, pz) => Math.hypot(px - TX, pz - TZ) < 1.0);
      }
      for (let i = 0; i < W * D * 2.2; i++) cover(ex0 + fr() * (ex1 - ex0), Y, ez0 + fr() * (ez1 - ez0), 1.0); // 튤립 사이로 보이는 낮은 잎
    });
    { const rIn = R0 + 0.12, rOut = R1 - 0.2 - 0.15 - 0.04, n = 28; // 분수 고리: 빨강 · 흰 튤립 무리를 번갈아, 사이에 앨리섬
      for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, red = i % 2 === 0;
        if (i % 4 === 3) { for (let k = 0; k < 3; k++) { const a = a0 + (a1 - a0) * (k + 0.5) / 3, r = (rIn + rOut) / 2; cover(F.x + Math.cos(a) * r, 0.165, F.z + Math.sin(a) * r, 0.9); } continue; }
        for (let a = a0 + 0.02; a < a1; a += 0.14 / ((rIn + rOut) / 2)) for (let r = rIn; r <= rOut; r += 0.12) tulip(F.x + Math.cos(a) * r, 0.165, F.z + Math.sin(a) * r, red ? (fr() < 0.7 ? RED : SCAR) : WHITE); } }
    const inst = (geo, mat, list, name, open) => { const im = new T.InstancedMesh(geo, mat, Math.max(1, list.length)), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), s = new T.Vector3(), cc = new T.Color(), op = new Float32Array(Math.max(1, list.length));
      list.forEach(([x, y, z, yaw, tilt, sc, sy, c, o], i) => { m4.compose(v.set(x, y, z), q.setFromEuler(e.set(tilt, yaw, 0, 'YXZ')), s.set(sc, sy, sc)); im.setMatrixAt(i, m4); im.setColorAt(i, cc.setRGB(c[0], c[1], c[2])); op[i] = o; });
      if (!list.length) { im.count = 0; im.setColorAt(0, cc.setRGB(1, 1, 1)); }
      if (open) geo.setAttribute('aOpen', new T.InstancedBufferAttribute(op, 1));
      im.castShadow = false; im.receiveShadow = true; im.userData.noReflect = true; im.name = name; im.computeBoundingSphere(); scene.add(im); return im; };
    const tulipM = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55, emissive: 0xffffff, emissiveIntensity: 0.22 }); fbMod(tulipM, 'tulip', true, 0.12);
    const roseM = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.2 }); fbMod(roseM, 'rose', false, 0.1);
    const coverM = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.2 }); fbMod(coverM, 'cover', false, 0.15);
    inst(tulipGeo, tulipM, TU, 't4-bed-tulips', true); inst(roseGeo, roseM, RO, 't4-bed-roses', false); inst(coverGeo, coverM, CO, 't4-bed-cover', false);
  }
  function lampHeads() {
    const g = new T.SphereGeometry(0.26, 12, 8), m = new T.MeshBasicMaterial({ color: 0xfff0c8 });
    const gm = new T.SpriteMaterial({ map: glowTex(), color: 0xffd28a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    const pg = new T.PlaneGeometry(9, 9); pg.rotateX(-Math.PI / 2);
    const pm = new T.MeshBasicMaterial({ map: glowTex(), color: 0xffb860, transparent: true, opacity: 0.42, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    for (const [x, z] of U.lamps) { const s = new T.Mesh(g, m); s.position.set(x, 4.35, z); scene.add(s); park.bulbs.push(s); if (park.lamp) s.visible = false; const sp = new T.Sprite(gm); sp.position.set(x, 4.35, z); sp.scale.set(2.6, 2.6, 1); scene.add(sp); const p = new T.Mesh(pg, pm); p.position.set(x, 0.06, z); p.renderOrder = 2; scene.add(p); }
  }

  let glowT = null;
  // ---------- 밤 조명 (다리 · 여신상 · 백악관 투광) ----------
  const beacons = [];
  function nightLights() {
    const BZ = -210, DY = 22, TW = [150, 340], TH = 100;
    const cy = (x) => { const [a, b] = TW; if (x < a) { const t = (x - 40) / (a - 40); return DY + 1 + (TH - DY - 1) * t * t; } if (x > b) { const t = (470 - x) / (470 - b); return DY + 1 + (TH - DY - 1) * t * t; } const t = (x - (a + b) / 2) / ((b - a) / 2); return DY + 4 + (TH - DY - 4) * t * t; };
    const warm = new T.SpriteMaterial({ map: glowTex(), color: 0xffcf7a, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const cool = new T.SpriteMaterial({ map: glowTex(), color: 0xfff4dc, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    for (const s of [-1, 1]) {
      for (let x = 44; x <= 466; x += 9) { const p = new T.Sprite(warm); p.position.set(x, DY + 1.6, BZ + s * 7.4); p.scale.set(4, 4, 1); scene.add(p); }
      for (let x = 45; x <= 465; x += 10) { const p = new T.Sprite(cool); p.position.set(x, cy(x) + 0.6, BZ + s * 7.6); p.scale.set(3.2, 3.2, 1); scene.add(p); }
      for (const tx of TW) { const r = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xff2a1a, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); r.position.set(tx, TH + 4.2, BZ + s * 7.6); r.scale.set(9, 9, 1); scene.add(r); beacons.push(r); }
    }
    // 다리 탑 아래에서 위로 비추는 빛
    for (const tx of TW) { const sl = new T.SpotLight(0xff9a6a, 2.2, 0, 0.32, 0.7, 0); sl.position.set(tx, 2, BZ + 26); sl.target.position.set(tx, 70, BZ); scene.add(sl, sl.target); }
    // 자유의 여신상 투광
    const L = U.liberty; const fx = L.face[0] - L.x, fz = L.face[1] - L.z, fd = Math.hypot(fx, fz) || 1;
    const ls = new T.SpotLight(0xd8f0ff, 3.2, 0, 0.42, 0.6, 0); ls.position.set(L.x + fx / fd * 16, L.y + 1, L.z + fz / fd * 16); ls.target.position.set(L.x, L.y + L.h * 0.55, L.z); scene.add(ls, ls.target);
    const lb = new T.SpotLight(0xcfe4ff, 1.6, 0, 0.75, 0.7, 0); lb.position.set(L.x + fx / fd * 22, L.y + 2, L.z + fz / fd * 22); lb.target.position.set(L.x, L.y + 6, L.z); scene.add(lb, lb.target);
    const lg = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x9fe8d8, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending })); lg.position.set(L.x, L.y + L.h * 0.97, L.z); lg.scale.set(7, 7, 1); scene.add(lg);
    // 백악관 정면 투광 (잔디밭 양쪽)
    for (const s of [-1, 1]) { const w = new T.SpotLight(0xfff1dc, 2.4, 0, 0.62, 0.8, 0); w.position.set(s * 16, 0.6, 4); w.target.position.set(s * 7, 9, -18); scene.add(w, w.target); }
  }

  // ---------- 3D 모델 (맵 · Tripo) ----------
  function fitModel(root, h, by = 'y') {
    const bb = new T.Box3().setFromObject(root), sz = bb.getSize(new T.Vector3());
    const cur = by === 'len' ? Math.max(sz.x, sz.z) : sz.y; const k = h / Math.max(0.001, cur);
    root.scale.setScalar(k); const bb2 = new T.Box3().setFromObject(root); const c = bb2.getCenter(new T.Vector3());
    root.position.x -= c.x; root.position.z -= c.z; root.position.y -= bb2.min.y; const g = new T.Group(); g.add(root); return g;
  }
  // (2026-12-23 대표 의견: 샹들리에 퀄리티) Tripo 모델(수정이 회색 덩어리, 팔이 납작한 갈색) → 코드로 깎은 크리스털 샹들리에
  // 키 1 기준(바닥 0 · 천장 받침 1), 폭 약 0.86. 그리기 = 황동 · 초 · 전구 · 수정 방울 · 구슬 · 빛 번짐 6번, 점광원 없음
  function makeChandelier() {
    const G = new T.Group(); G.name = 't4-chandelier';
    const brass = [], candle = [], bulb = [], drops = [], beads = [], glows = [];
    const lathe = (pts, seg = 16) => new T.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map(([r, y]) => new T.Vector2(r, y)), seg); // 아래에서 위 순서여야 겉면이 바깥을 봄
    const at = (g, x, y, z) => g.translate(x, y, z);
    const tube = (pts, r, n = 14, rs = 5) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, rs, false);
    const swag = (A, B, sag, n, size) => { for (let k = 1; k < n; k++) { const u = k / n; beads.push([A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u - Math.sin(Math.PI * u) * sag, A.z + (B.z - A.z) * u, size]); } };
    // 천장 받침 · 줄 · 가운데 기둥 (항아리 · 공 · 마디 · 팔 받침 접시)
    brass.push(lathe([[0, 0.985], [0.075, 0.985], [0.08, 0.975], [0.05, 0.955], [0.012, 0.94], [0, 0.94]]));
    brass.push(at(new T.CylinderGeometry(0.007, 0.007, 0.17, 6), 0, 0.86, 0));
    brass.push(lathe([[0, 0.78], [0.02, 0.78], [0.03, 0.765], [0.02, 0.745], [0.05, 0.70], [0.06, 0.665], [0.035, 0.625], [0.02, 0.605], [0.032, 0.585], [0.075, 0.545], [0.09, 0.505], [0.07, 0.465], [0.028, 0.435], [0.022, 0.405], [0.05, 0.375], [0.12, 0.352], [0.125, 0.338], [0.05, 0.322], [0.03, 0.285], [0.045, 0.245], [0.04, 0.205], [0.018, 0.175], [0.012, 0.135], [0, 0.125]], 20));
    const tier = (n, hubY, R, cupY, a0, lower) => {
      const cups = [];
      for (let i = 0; i < n; i++) {
        const a = a0 + (i * Math.PI * 2) / n, c = Math.cos(a), s = Math.sin(a), P = (r, y) => new T.Vector3(c * r, y, s * r);
        brass.push(tube([P(0.05, hubY), P(R * 0.3, hubY - 0.075), P(R * 0.62, hubY - 0.085), P(R * 0.9, cupY - 0.07), P(R, cupY - 0.012)], 0.0105)); // S자 팔
        const sc = []; for (let k = 0; k <= 10; k++) { const th = (k / 10) * Math.PI * 1.7; sc.push(P(R * 0.42 + Math.sin(th) * 0.032, hubY - 0.085 - (1 - Math.cos(th)) * 0.032)); }
        brass.push(tube(sc, 0.0055, 12, 4)); // 팔 밑 소용돌이 장식
        const x = c * R, z = s * R;
        brass.push(at(lathe([[0, 0], [0.012, 0], [0.02, 0.01], [0.046, 0.018], [0.05, 0.025], [0.016, 0.021], [0.014, 0.03], [0, 0.03]], 14), x, cupY - 0.012, z)); // 촛대 접시
        candle.push(at(new T.CylinderGeometry(0.0135, 0.0155, 0.075, 10), x, cupY + 0.055, z)); // 초 슬리브
        bulb.push(at(lathe([[0, 0], [0.008, 0.004], [0.013, 0.016], [0.011, 0.03], [0.005, 0.042], [0, 0.048]], 10), x, cupY + 0.092, z)); // 불꽃 모양 전구
        glows.push(x, cupY + 0.115, z);
        for (let k = 0; k < (lower ? 3 : 2); k++) { const b = a + (k - (lower ? 1 : 0.5)) * 0.9; drops.push([x + Math.cos(b) * 0.044, cupY + 0.008, z + Math.sin(b) * 0.044, lower ? 0.085 : 0.065]); } // 접시 가장자리 수정 방울
        cups.push(new T.Vector3(x, cupY + 0.012, z));
      }
      return cups;
    };
    const lo = tier(8, 0.345, 0.38, 0.40, Math.PI / 8, true), up = tier(6, 0.585, 0.22, 0.64, 0, false);
    // 구슬 줄: 아래 팔끼리 늘어진 줄 + 줄 가운데 방울, 기둥 위에서 위쪽 팔로 내려오는 줄
    lo.forEach((A, i) => { const B = lo[(i + 1) % lo.length]; swag(A, B, 0.075, 10, 0.014); const m = A.clone().add(B).multiplyScalar(0.5); drops.push([m.x * 0.98, m.y - 0.078, m.z * 0.98, 0.08]); });
    up.forEach((B) => { const A = new T.Vector3(B.x * 0.12, 0.765, B.z * 0.12); swag(A, B, 0.05, 11, 0.012); });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; drops.push([Math.cos(a) * 0.105, 0.33, Math.sin(a) * 0.105, 0.075]); } // 팔 받침 접시 둘레 고리
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3; drops.push([Math.cos(a) * 0.04, 0.2, Math.sin(a) * 0.04, 0.06]); }
    drops.push([0, 0.125, 0, 0.11]); // 맨 아래 큰 방울
    const mesh = (list, m) => { const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)), false); list.forEach((x) => x.dispose()); const o = new T.Mesh(g, m); o.castShadow = false; G.add(o); return o; };
    mesh(brass, new T.MeshStandardMaterial({ color: 0xd6b064, metalness: 0.9, roughness: 0.24, envMapIntensity: 1.5, emissive: 0x4e3814, emissiveIntensity: 0.5 }));
    mesh(candle, new T.MeshStandardMaterial({ color: 0xf6f0e4, roughness: 0.55, emissive: 0xfff0d8, emissiveIntensity: 0.3 }));
    mesh(bulb, new T.MeshBasicMaterial({ color: 0xfff0c8 }));
    // 수정: 깎은 면이 보이게 각진 그림자 + 인스턴스마다 살짝 다른 빛깔(무지개 반사 흉내)
    // 금속 반사로 하면 바깥 밤하늘을 비춰 회색 구슬이 됨 → 깎은 면마다 밝기가 다르고, 비스듬한 면은 무지갯빛, 보는 각도에 따라 반짝이는 전용 셰이더
    const crys = new T.ShaderMaterial({
      vertexShader: 'varying vec3 vW;varying vec3 vC;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 w=modelMatrix*p;vW=w.xyz;vC=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#endif\ngl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'varying vec3 vW;varying vec3 vC;void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));vec3 v=normalize(cameraPosition-vW);if(dot(n,v)<0.)n=-n;float h=fract(sin(dot(floor(n*7.),vec3(12.9898,78.233,37.719)))*43758.5453);float f=1.-max(dot(n,v),0.);vec3 b=mix(vec3(.5,.56,.68),vec3(1.08,1.04,.98),h*h);vec3 rb=.5+.5*cos(6.2832*(h*1.7+f+vec3(0.,.33,.67)));float g=pow(max(dot(reflect(-v,n),normalize(vec3(.3,1.,.2))),0.),24.);vec3 c=b*(.62+.5*f)+rb*.28*f+vec3(1.,.95,.85)*g*1.6;gl_FragColor=vec4(c*vC,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
    });
    const tint = [[1, 1, 1], [1, 0.97, 0.92], [0.94, 0.97, 1], [1, 0.95, 0.98], [0.97, 1, 0.97]].map((c) => new T.Color(...c));
    const inst = (geo, list, sx) => { const im = new T.InstancedMesh(geo, crys, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), e = new T.Euler(); list.forEach(([x, y, z, s], i) => { im.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(e.set(0, i * 0.7, 0)), sc.set(s * sx, s, s * sx))); im.setColorAt(i, tint[i % tint.length]); }); im.castShadow = false; im.userData.noReflect = true; G.add(im); return im; };
    inst(lathe([[0, 0], [0.16, -0.12], [0.3, -0.42], [0.26, -0.72], [0, -1]], 6), drops, 1); // 물방울 모양 방울 (위가 매달린 점)
    inst(new T.OctahedronGeometry(1, 0), beads, 1); // 팔각 구슬
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(glows, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ map: glowTex(), color: 0xffd9a0, size: 0.55, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.userData.noReflect = true; G.add(pts);
    return G;
  }  function loadModel(name, file, place) {
    modelState[name] = 'loading';
    new GLTFLoader(LM).load(glbUrl(file), (g) => {
      try { g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); place(g.scene); modelState[name] = 'ok'; } catch (e) { console.warn('[theme4] place', name, e); modelState[name] = 'fail'; }
    }, undefined, () => { modelState[name] = 'fail'; });
  }
  // 맵에 박혀 있던 옛 안내데스크 · 제단 상자를 지움 (2026-12-09: 새 안내데스크 · 추억 공방 · 방명록대로 바꿈)
  // 세 꼭짓점이 모두 옛 가구 자리 안에 있고 바닥보다 높은 삼각형만 뺌 (바닥 · 카펫 큰 삼각형은 그대로)
  function cutOldFurniture(o) {
    const RS = [U.desk, U.altar].map((b) => [b[0] - 0.45, b[1] + 0.45, b[2] - 0.45, b[3] + 0.45]);
    o.updateWorldMatrix(true, false);
    const g0 = o.geometry, g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, v = new T.Vector3(), keep = [];
    const inside = (i) => { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); return RS.some((b) => v.x > b[0] && v.x < b[1] && v.z > b[2] && v.z < b[3]) ? v.y : null; };
    let cut = 0;
    for (let i = 0; i < P.count; i += 3) { const a = inside(i), b = inside(i + 1), c = inside(i + 2); if (a !== null && b !== null && c !== null && Math.max(a, b, c) > H.y + 0.05) { cut++; continue; } keep.push(i); }
    if (!cut) { if (g !== g0) g.dispose(); return; }
    const ng = new T.BufferGeometry();
    for (const [name, at] of Object.entries(g.attributes)) { const n = at.itemSize, arr = new at.array.constructor(keep.length * 3 * n); keep.forEach((i, k) => { for (let j = 0; j < 3 * n; j++) arr[k * 3 * n + j] = at.array[i * n + j]; }); ng.setAttribute(name, new T.BufferAttribute(arr, n, at.normalized)); }
    ng.computeBoundingBox(); ng.computeBoundingSphere(); o.geometry = ng; g0.dispose(); if (g !== g0) g.dispose();
  }

  function loadMap() {
    modelState.map = 'loading';
    new GLTFLoader(LM).load(glbUrl(`map-${U.ver}.glb`), (g) => {
      const root = g.scene; root.name = 't4-map';
      root.traverse((o) => {
        if (!o.isMesh) return;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        const nm0 = ms[0] && ms[0].name;
        const rep = ms.map((m) => (m && M[m.name]) || m);
        o.material = Array.isArray(o.material) ? rep : rep[0];
        // 2026-12-09: 상자 벤치 · 막대 가로등 → Poly Haven 실사 모델로 바꿈 (모델이 못 오면 옛 것 그대로)
        if (nm0 === 'M_bench') { park.mapBench = o; if (park.bench) o.visible = false; }
        if (nm0 === 'M_lamp') { park.mapLamp = o; if (park.lamp) o.visible = false; }
        if (nm0 === 'M_bridge') o.material = ggMaterial();
        o.castShadow = !/T4_bay|T4_ground/.test(o.name); o.receiveShadow = true;
      // 2026-12-11 깜빡임: 전광판(LED_)은 건물 벽에서 2cm만 떠 있어서 멀리서 보면 벽과 번갈아 보이며 줄무늬로 깜빡였음 → leds()에서 polygonOffset으로 항상 앞에 그림.
      // 바닥 T4_ground_1 · _2 는 연석 옆면이 같은 평면에 겹쳐 있어 위쪽 포장(_2)이 항상 이기게 함.
      if (o.name === 'T4_ground_2' && o.material) { o.material = o.material.clone(); o.material.polygonOffset = true; o.material.polygonOffsetFactor = -1; o.material.polygonOffsetUnits = -2; }
      // 2026-12-13 깜빡임 점검: 바닷가 연석 띠(_8) 윗면이 바닥(_1)과 같은 높이(y 0)라 산책로 가장자리가 줄무늬로 깜빡였음 → 연석이 이기게. 백악관 실내 벽지(_8)도 바깥 껍데기 안쪽 면과 3.5cm라 먼 끝벽이 깜빡여 실내 벽이 이기게 (둘 다 바깥쪽 면만 그리는 재질이라 밖에서는 영향 없음)
      if ((o.name === 'T4_ground_8' || o.name === 'T4_whitehouse_8') && o.material && !Array.isArray(o.material)) { const w8 = o.name === 'T4_whitehouse_8'; o.material = o.material.clone(); o.material.polygonOffset = true; o.material.polygonOffsetFactor = w8 ? -0.5 : -1; o.material.polygonOffsetUnits = w8 ? 1 : -2; } // 벽지는 기울기 몫만 살짝(-0.5): 더 세게 당기면 벽 앞 소품 · 액자와 다시 다툼. 2026-12-14: 대신 깊이 한 칸(+1)은 뒤로 → 휴대폰(16비트)에서도 몰딩 · 액자가 벽지 앞에 (껍데기 +2보다는 여전히 앞)
      // 껍데기(_1)는 반대로 살짝 뒤로 밀어 둠: 안쪽 면은 벽지 뒤로, 바깥 면에 붙은 코니스 · 기둥 장식(_2)이 늘 앞에 보이게
      if (o.name === 'T4_whitehouse_1' && o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.material.polygonOffset = true; o.material.polygonOffsetFactor = 2; o.material.polygonOffsetUnits = 3; } // 2026-12-14: 벽지를 한 칸 뒤로 보낸 만큼 껍데기도 한 칸 더 뒤로 (1/2 → 2/3)
        if (/T4_towers/.test(o.name)) o.castShadow = false;
        // 분수 자리의 둥근 받침은 새 분수가 대신함 (2026-12-09)
        if (/T4_ground/.test(o.name)) { o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; if (bb.max.x - bb.min.x < 8 && bb.max.z - bb.min.z < 8 && Math.abs(cx - U.fountain.x) < 1 && Math.abs(cz - U.fountain.z) < 1) o.visible = false; }
        if (/T4_whitehouse/.test(o.name)) { cutOldFurniture(o); pickables.push({ mesh: o, kind: 'wh' }); }
        if (/T4_pentagon/.test(o.name)) { pickables.push({ mesh: o, kind: 'pentagon' }); pentMeshes.push(o); }
      });
      leds(root); storefronts(root);
      scene.add(root); modelState.map = 'ok'; mapReady = true;
    }, undefined, (e) => { console.warn('[theme4] map', e); modelState.map = 'fail'; });
    // Tripo 모델
    loadModel('liberty', 'liberty-v1.glb', (s) => { const L = U.liberty; const g = fitModel(s, L.h); g.position.set(L.x, L.y, L.z); g.rotation.y = Math.atan2(L.face[0] - L.x, L.face[1] - L.z); g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); scene.add(g); pickables.push({ mesh: g, kind: 'liberty' }); });
    // 분수: Tripo 모델(fountain-v1.glb) 대신 fountain()에서 직접 깎은 대리석 분수 (2026-12-09)
    // 샹들리에: 코드로 깎은 크리스털 샹들리에 (2026-12-23, 전엔 Tripo chandelier-v2.glb). 펜타곤 명예의 전당(phGroup)은 build() 안에서 이 뒤에 생겨서 한 박자 늦게 붙임
    modelState.chandelier = 'loading';
    queueMicrotask(() => { try { const base = makeChandelier(); base.scale.setScalar(2.2 * WS); for (const [x, z] of U.chandeliers) { const c = base.clone(); c.position.set(x, H.top - 2.6, z); scene.add(c); } for (const [x, y, z, k] of PH_CHAND) { const c = base.clone(); c.scale.multiplyScalar(k); c.position.set(x, y, z); phGroup && phGroup.add(c); } for (const G of arcRoot ? arcRoot.children : []) for (const z of ARC_CHAND) { const c = base.clone(); c.scale.multiplyScalar(0.8); c.position.set(0, ARC.H - 1.9, z); G.add(c); } modelState.chandelier = 'ok'; } catch (e) { console.warn('[theme4] chandelier', e); modelState.chandelier = 'fail'; } });
    loadModel('taxi', 'taxi-v1.glb', (s) => { const base = fitModel(s, 4.8, 'len'); const bb = new T.Box3().setFromObject(base).getSize(new T.Vector3()); const along = bb.x >= bb.z ? 0 : Math.PI / 2; for (const [x, z, r] of U.taxis) { const c = base.clone(); c.position.set(x, 0, z); c.rotation.y = r + along + Math.PI / 2; scene.add(c); } });
    trees(); parkProps();  }

  // ---------- 실사 나무 (2026-12-09) ----------
  // Poly Haven CC0 jacaranda_tree 스캔(386만 삼각형)을 Blender로 줄기 감량 + 진짜 잎을 렌더한 잎 뭉치 카드 650장으로 만듦
  // 광장 가까운 나무 = tree-park-v1 (8.3k), 섬 둘레 먼 나무 = 줄기 저해상도 tree-park-lo-v1 (1.7k) + 잎 카드 60%
  const treeWind = { value: 0 };
  const ldGlb = (f) => new Promise((res, rej) => new GLTFLoader(LM).load(glbUrl(f), res, undefined, rej));
  const glbParts = (g) => { const a = []; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) a.push({ geo: o.geometry.clone().applyMatrix4(o.matrixWorld), mat: o.material, name: (o.material && o.material.name) || '' }); }); return a; };
  const instAll = (parts, list, opt = {}) => parts.map(({ geo, mat }) => {
    const im = new T.InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m));
    im.castShadow = opt.shadow !== false; im.receiveShadow = true; im.userData.noReflect = true; im.computeBoundingSphere(); (opt.parent || scene).add(im); return im;
  });
  function trees() {
    modelState.trees = 'loading';
    Promise.all([ldGlb('tree-park-v1.glb'), ldGlb('tree-park-lo-v1.glb')]).then(([hi, lo]) => {
      const hiP = glbParts(hi), loP = glbParts(lo), leaf = hiP.find((p) => /leaf/i.test(p.name));
      if (!leaf) throw new Error('leaf');
      const lm = leaf.mat; lm.transparent = false; lm.alphaTest = 0.42; lm.side = T.DoubleSide; lm.depthWrite = true; lm.metalness = 0; lm.roughness = 0.85;
      lm.emissive = new T.Color(0xa8c090); lm.emissiveMap = lm.map; lm.emissiveIntensity = 0.3;
      lm.onBeforeCompile = (sh) => {
        sh.uniforms.uWind = treeWind;
        sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        { vec3 ip = instanceMatrix[3].xyz; float hh = max(0.0, position.y - 4.0) * 0.012;
          transformed.x += sin(uWind * 1.3 + ip.x * 0.21 + position.y * 0.15) * hh;
          transformed.z += cos(uWind * 1.1 + ip.z * 0.19 + position.x * 0.11) * hh * 0.8; }
        #endif`);
      };
      for (const p of [...hiP, ...loP]) if (p !== leaf) { p.mat.metalness = 0; p.mat.roughness = 0.9; p.mat.emissive = new T.Color(0x6a5040); p.mat.emissiveMap = p.mat.map; p.mat.emissiveIntensity = 0.12; }
      const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      const near = [], far = [];
      for (const [x, z, h] of U.trees) {
        const k = h / 20.6 * (0.9 + rnd() * 0.2), sq = 0.8;
        q.setFromEuler(e.set(0, rnd() * Math.PI * 2, 0));
        (Math.hypot(x, z) < 70 ? near : far).push(new T.Matrix4().compose(v.set(x, -0.05, z), q, sc.set(k * sq, k, k * sq)));
      }
      if (near.length) instAll(hiP, near);
      if (far.length) {
        const lg = leaf.geo.clone(); if (lg.index) lg.setDrawRange(0, Math.floor(lg.index.count * 0.6 / 6) * 6);
        instAll([...loP.filter((p) => !/leaf/i.test(p.name)), { geo: lg, mat: lm }], far);
      }
      modelState.trees = 'ok';
    }).catch((err) => { console.warn('[theme4] trees', err); modelState.trees = 'fail'; treesOld(); });
  }
  // 둥글게 다듬은 가로수 (옛 버전 · 모델 실패 때 대신)
  function treesOld() {
    const trunkG = new T.CylinderGeometry(0.16, 0.24, 1, 7), trunkM = new T.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
    const leafG = new T.IcosahedronGeometry(1, 1), leafM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
    const parts = U.trees.map(([x, z, h]) => ({ x, z, k: h / 8.5 }));
    const blobs = [[0, 4.6, 0, 2.3], [1.3, 4.0, 0.4, 1.6], [-1.2, 4.1, -0.3, 1.7], [0.3, 4.2, -1.3, 1.6], [-0.2, 5.8, 0.2, 1.5]];
    const ti = new T.InstancedMesh(trunkG, trunkM, parts.length), li = new T.InstancedMesh(leafG, leafM, parts.length * blobs.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let n = 0;
    parts.forEach((p, i) => {
      m4.compose(new T.Vector3(p.x, 1.6 * p.k, p.z), q, new T.Vector3(p.k, 3.2 * p.k, p.k)); ti.setMatrixAt(i, m4);
      for (const [dx, dy, dz, r] of blobs) { m4.compose(new T.Vector3(p.x + dx * p.k, dy * p.k, p.z + dz * p.k), q, new T.Vector3(r * p.k, r * p.k * 0.9, r * p.k)); li.setMatrixAt(n, m4); li.setColorAt(n++, c.setHSL(0.27 + rnd() * 0.04, 0.5, 0.34 + rnd() * 0.08)); }
    });
    for (const o of [ti, li]) { o.castShadow = true; o.receiveShadow = true; scene.add(o); }
  }
  // ---------- 벤치 · 가로등 (2026-12-09, Poly Haven CC0 modular_street_seating · street_lamp_01 을 Blender로 감량) ----------
  const park = { bench: false, lamp: false, mapBench: null, mapLamp: null, bulbs: [] };
  let lampP = null;
  // 가로등 원형: 등 유리 가운데 높이(gy)를 재서 놓을 때 맞춤
  function getLamp() {
    if (lampP) return lampP;
    lampP = ldGlb('lamp-park-v1.glb').then((g) => {
      const parts = glbParts(g); let gy = 3.4;
      for (const p of parts) {
        p.mat.roughness = Math.max(0.35, p.mat.roughness ?? 0.5);
        if (/glass|bulb/i.test(p.name)) { p.geo.computeBoundingBox(); const bb = p.geo.boundingBox; if (/glass/i.test(p.name)) gy = (bb.min.y + bb.max.y) / 2; p.mat.emissive = new T.Color(0xffd49a); p.mat.emissiveIntensity = /bulb/i.test(p.name) ? 3 : 1.6; p.mat.color = new T.Color(0xfff2d8); p.mat.transparent = false; p.mat.metalness = 0; }
        else { p.mat.emissive = new T.Color(0x23252b); p.mat.emissiveIntensity = 0.5; }
      }
      return { parts, gy };
    });
    return lampP;
  }
  function parkProps() {
    // 벤치: 맵 벤치 자리 그대로. 광장 벤치는 백악관 쪽 · 가운데를 보게, 바닷가 산책로 벤치는 바다를 보게
    modelState.bench = 'loading';
    ldGlb('bench-park-v1.glb').then((g) => {
      const parts = glbParts(g), q = new T.Quaternion(), e = new T.Euler();
      for (const p of parts) { p.mat.emissive = new T.Color(/timber/i.test(p.name) ? 0x3a2416 : 0x1a1b20); p.mat.emissiveMap = p.mat.map; p.mat.emissiveIntensity = 0.35; }
      const list = U.benches.map(([x, z, rot]) => { const ry = rot ? (Math.abs(x) >= 36 || x < 0 ? Math.PI / 2 : -Math.PI / 2) : Math.PI; return new T.Matrix4().compose(new T.Vector3(x, 0, z), q.setFromEuler(e.set(0, ry, 0)).clone(), new T.Vector3(0.88, 0.88, 0.88)); });
      instAll(parts, list); park.bench = true; if (park.mapBench) park.mapBench.visible = false; modelState.bench = 'ok';
    }).catch((err) => { console.warn('[theme4] bench', err); modelState.bench = 'fail'; });
    modelState.lamp = 'loading';
    getLamp().then(({ parts, gy }) => {
      const k = 4.35 / gy, q = new T.Quaternion(), e = new T.Euler();
      const list = U.lamps.map(([x, z], i) => new T.Matrix4().compose(new T.Vector3(x, 0, z), q.setFromEuler(e.set(0, (i % 2) * Math.PI / 2, 0)).clone(), new T.Vector3(k, k, k)));
      instAll(parts, list); park.lamp = true; if (park.mapLamp) park.mapLamp.visible = false; for (const b of park.bulbs) b.visible = false; modelState.lamp = 'ok';
    }).catch((err) => { console.warn('[theme4] lamp', err); modelState.lamp = 'fail'; });
  }
  // 금문교: 평평한 주황 → 도장 강철 느낌 (판마다 살짝 다른 색 + 물 가까울수록 어둡게)
  function ggMaterial() {
    const m = new T.MeshStandardMaterial({ color: 0xb83d27, roughness: 0.42, metalness: 0.35, emissive: 0xb83d27, emissiveIntensity: 0.2 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGgW;').replace('#include <project_vertex>', '#include <project_vertex>\nvGgW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGgW;\nfloat ggH(vec3 p) { return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ float n = ggH(vGgW * 0.8) * 0.55 + ggH(vGgW * 0.21) * 0.45; float ao = smoothstep(-2.0, 34.0, vGgW.y); diffuseColor.rgb *= (0.84 + 0.24 * n) * (0.62 + 0.38 * ao); }');
    };
    return m;
  }
  // 금문교 탑: 맵의 네모 기둥 위에 실제 탑처럼 층마다 들어가는 아르데코 탑을 덧씌움
  // (다리마다 4단 셋백 · 세로 홈 · 벽기둥 · 문형 가로보 · 꼭대기 왕관). 탑 하나 = 한 번 그리기
  function ggTowers() {
    const BZ = -210, LZ = [-217.6, -202.4];
    const tex = canvasTex(256, 256, (g) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 5; k++) { const x = (k + 0.5) * 256 / 5; g.fillStyle = '#6e6e6e'; g.fillRect(x - 8, 0, 16, 256); g.fillStyle = '#4a4a4a'; g.fillRect(x - 8, 0, 4, 256); g.fillStyle = '#e8e8e8'; g.fillRect(x + 8, 0, 3, 256); }
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, 256, 3);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${(rnd() * 0.07).toFixed(3)})`; g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 7, 1 + rnd() * 5); }
    });
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    const m = ggMaterial(); m.map = tex; m.emissiveMap = tex; m.emissiveIntensity = 0.32;
    for (const tx of [150, 340]) {
      const geos = [];
      const box = (w, h, d, x, y, z) => { const ge = new T.BoxGeometry(w, h, d); const uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * Math.max(1, h / 10)); ge.translate(x, y, z); geos.push(ge); };
      const tiers = [[-4, 40, 5.4], [40, 62, 5.1], [62, 82, 4.8], [82, 100, 4.5]];
      for (const lz of LZ) {
        for (const [y0, y1, w] of tiers) {
          const h = y1 - y0, ym = (y0 + y1) / 2;
          box(w, h, w, tx, ym, lz);
          box(w + 0.35, 0.55, w + 0.35, tx, y1 - 0.2, lz);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.38, h - 0.6, w * 0.26, tx + sx * (w / 2 + 0.15), ym - 0.3, lz + sz * w * 0.27);
          for (const sz of [-1, 1]) box(w * 0.26, h - 0.6, 0.38, tx, ym - 0.3, lz + sz * (w / 2 + 0.15));
        }
        box(3.7, 2.4, 3.7, tx, 101.2, lz); box(2.9, 1.8, 2.9, tx, 103.2, lz);
      }
      // 문형 가로보 (다리 위 4개 + 꼭대기), 아르데코 계단식 머리
      const span = LZ[1] - LZ[0] - 4.4;
      for (const [y, w] of [[30, 5.0], [50, 4.8], [71, 4.5], [90, 4.2], [98.5, 4.2]]) {
        box(w * 0.85, 3.4, span, tx, y, BZ); box(w * 0.65, 1.1, span - 1.6, tx, y + 2.2, BZ); box(w * 0.45, 0.8, span - 3.2, tx, y + 3.1, BZ);
        box(w * 0.92, 1.6, span * 0.7, tx, y - 0.3, BZ);
      }
      const mesh = new T.Mesh(mergeGeometries(geos, false), m); geos.forEach((g2) => g2.dispose());
      mesh.castShadow = false; mesh.receiveShadow = false; scene.add(mesh);
    }
  }
  // 지붕 위 성조기 (2026-12-15 태현님 요청으로 복원). 캔버스로 그린 깃발을 바람에 흔들리게
  // 2026-12-11 태현님 요청: 성조기를 전광판 크기(가로 약 22m · 세로 11.6m, 전광판 15~20m급)로 키움. 깃대도 30m로
  let flagGeo = null, flagBase = null;
  const FW = 22, FH = 11.6;
  function flag() {
    const roofY = wy(12.05), fz = wz(-24.5), px = 0, PH = 30;
    const pole = new T.Mesh(new T.CylinderGeometry(0.22, 0.38, PH, 12), new T.MeshStandardMaterial({ color: 0xdedede, metalness: 0.7, roughness: 0.35 }));
    pole.position.set(px, roofY + PH / 2, fz); pole.castShadow = true; scene.add(pole);
    const knob = new T.Mesh(new T.SphereGeometry(0.55, 14, 10), M.M_gold); knob.position.set(px, roofY + PH + 0.2, fz); scene.add(knob);
    const tex = canvasTex(1024, 540, plainFlag); // 성조기 (plainFlag)
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.repeat.set(1, 1); tex.anisotropy = 4;
    flagGeo = new T.PlaneGeometry(FW, FH, 40, 16); flagGeo.translate(FW / 2, 0, 0);
    flagBase = flagGeo.attributes.position.array.slice();
    const fm = new T.Mesh(flagGeo, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.8 }));
    fm.position.set(px + 0.3, roofY + PH - 0.6 - FH / 2, fz); fm.rotation.y = -0.18; fm.castShadow = true; scene.add(fm);
  }
  function waveFlag(t) {
    if (!flagGeo) return; const p = flagGeo.attributes.position.array;
    const sc = FW / 5.6; for (let i = 0; i < p.length; i += 3) { const x = flagBase[i], y = flagBase[i + 1], k = x / FW, xs = x / sc, ys = y / sc; p[i + 2] = Math.sin(xs * 1.5 - t * 2.4 + ys * 0.4) * 0.28 * sc * k; p[i + 1] = y - k * k * 0.15 * sc; }
    flagGeo.attributes.position.needsUpdate = true; flagGeo.computeVertexNormals();
  }
  // ---------- 안내 표지 ----------
  // (2026-12-22 태현님 요청 '테마마다 표지판을 그 테마만의 분위기로 고급스럽게') 미국 기념관 명패처럼: 금 테 · 남색 법랑 바탕 · 가는 금 안쪽 줄 · 양끝 금 별 · 금박 세리프 글자 (앞 그림 글자는 뗌)
  function signSprite(text, w = 3.4) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 96; const g = c.getContext('2d');
    const rr = (x, y, w2, h2, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w2, h2, r); else g.rect(x, y, w2, h2); };
    const draw = () => {
      g.clearRect(0, 0, 640, 96);
      const t = String(typeof text === 'function' ? text() : text).replace(/^[^\p{L}\p{N}]+/u, '');
      const gold = g.createLinearGradient(0, 6, 0, 90); gold.addColorStop(0, '#f8e3a0'); gold.addColorStop(0.5, '#c9973e'); gold.addColorStop(1, '#f0cf78');
      rr(6, 6, 628, 84, 10); g.fillStyle = gold; g.fill();
      const bg = g.createLinearGradient(0, 12, 0, 84); bg.addColorStop(0, '#27396b'); bg.addColorStop(1, '#0f1838'); rr(12, 12, 616, 72, 7); g.fillStyle = bg; g.fill();
      g.strokeStyle = 'rgba(240,207,120,.85)'; g.lineWidth = 1.6; rr(19, 19, 602, 58, 5); g.stroke();
      star(g, 46, 48, 14, gold); star(g, 594, 48, 14, gold);
      const fam = 'Georgia, "Noto Serif KR", "Nanum Myeongjo", serif'; let fs = 33; g.font = `700 ${fs}px ${fam}`;
      while (g.measureText(t).width > 490 && fs > 14) { fs -= 1; g.font = `700 ${fs}px ${fam}`; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(t, 321.5, 51, 490);
      const tg = g.createLinearGradient(0, 32, 0, 66); tg.addColorStop(0, '#fff1c4'); tg.addColorStop(1, '#d8a648'); g.fillStyle = tg; g.fillText(t, 320, 49, 490);
    };
    draw();
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    LANG_REDRAW.push(() => { draw(); tx.needsUpdate = true; });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(w, w * 0.15, 1); sp.renderOrder = 14; return sp;
  }
  // 벽에 단 금테 명패 (봉안당 관 입구 간판과 같은 모양). tf(li) = 그 언어 글, 아래 작은 줄은 영어 대문자. 앞면 = +z
  function wallPlaque(tf, w, gold) {
    const g = new T.Group(), h = w * 0.215;
    const st = canvasTex(1024, 220, (c2, cw, chh) => {
      const li = langIdx(), txt = tf(li), sub = li === 1 ? '' : tf(1).toUpperCase();
      const gr = c2.createLinearGradient(0, 0, 0, chh); gr.addColorStop(0, '#1d2a66'); gr.addColorStop(1, '#0e1640'); c2.fillStyle = gr; c2.fillRect(0, 0, cw, chh);
      c2.strokeStyle = '#e2bd62'; c2.lineWidth = 10; c2.strokeRect(10, 10, cw - 20, chh - 20); c2.lineWidth = 3; c2.strokeRect(28, 28, cw - 56, chh - 56);
      star(c2, 90, chh / 2, 26, '#f3d27a'); star(c2, cw - 90, chh / 2, 26, '#f3d27a');
      c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = '#f6dc8e';
      c2.font = `700 ${sub ? 70 : 80}px Georgia, 'Noto Serif KR', 'Malgun Gothic', serif`; c2.fillText(txt, cw / 2, sub ? 92 : chh / 2 + 4, cw - 300); // 긴 이름이 양쪽 별에 붙지 않게
      if (sub) { c2.font = "600 30px Georgia, 'Times New Roman', serif"; c2.fillStyle = '#d9c38a'; c2.fillText(sub, cw / 2, 164, cw - 260); }
    }); st.wrapS = st.wrapT = T.ClampToEdgeWrapping;
    const b = new T.Mesh(new T.BoxGeometry(w + 0.2, h + 0.18, 0.08), gold); g.add(b);
    const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.5 })); p.position.z = 0.065; g.add(p); // 금판에서 2.5cm (휴대폰 깜빡임)
    return g;
  }
  function signs() {
    const add = (t, x, y, z, w, kind) => { const s = signSprite(t, w); s.position.set(x, y, z); scene.add(s); if (kind) pickables.push({ mesh: s, kind }); return s; };
    const li = langIdx();
    // 백악관 별빛 기념관 · 펜타곤 · 자유의 여신상 떠 있는 이름표는 뺌 (2026-12-09 태현님 요청)
    // 안내데스크 · 추억 공방 · 방명록대는 가구에 금빛 명패가 붙어 있어 떠 있는 이름표는 뺌 (2026-12-09)
    void add; void li;
  }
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

  // ---------- 펜타곤 내부 · 별빛 명예의 전당 (2026-12-09) ----------
  // 섬의 금빛 입구 문으로 걸어 들어가거나 텔레포트로 들어옴. 실제 방은 지도 밖(U.phall)에 따로 지어 둠.
  // 구성: 입구 → 대리석 회랑(액자 · 깃발 배너 · 샹들리에) → 오각형 원형홀(별 돔 · 영원의 별 · 명패 벽)
  let phGroup = null, phInside = false, phStar = null, phNiches = [], phSel = null, phMergeInfo = null; const phFlames = [];
  let arcRoot = null, arcSel = null, arcList = null, arcF = 0, arcDoorSide = 1, phMM = null; // 지하 기록관: 묶음 · 고른 칸 표시 · 칸 9,000개 · 지금 층(0 = 기록관 밖) · 들어온 문 쪽
  // 실내에 있는 동안 바깥 세상(맵 · 건물 · 바다 · 전광판 …)을 통째로 숨김. 명예의 전당은 지도 밖 구석에 따로 지어서
  // 도시 쪽을 보면 벽 뒤로 도시 전체 + 바다 반사(장면 한 번 더)까지 그려 렉이 심했음 (봉안당 문 쪽 시야: 2026 → 514 호출)
  let outHidden = [];
  function setOutdoor(show) {
    if (show) { for (const o of outHidden) o.visible = true; outHidden = []; return; }
    if (outHidden.length) return;
    for (const o of scene.children) if (o.visible && o !== phGroup && o !== arcRoot && o !== GAL?.root && !o.isLight && o !== visitor?.g && o !== sun?.target) { o.visible = false; outHidden.push(o); }
  }
  function phSet(on) {
    phInside = on; if (phGroup) phGroup.visible = on; if (!on && phSel) phSel.visible = false; setOutdoor(!on);
    pgDoorLit = !on && pgNearDoor(); lightMode(on, pgDoorLit);
  }
  function galSet(on) { // (2026-12-25) 전시관 들어감/나옴: 바깥 감추기 · 실내등 6개를 전시관 천장으로 (빛 개수 그대로)
    galOn = on;
    if (on && !GAL) { try { GAL = createUsaGallery({ T, scene, canvasTex, langIdx, url: galUrl, LM, pickables, merge: phMergeStatic }); } catch (e) { console.warn('[theme4] gallery', e); } }
    if (GAL) GAL.root.visible = on;
    setOutdoor(!on); lightMode(on);
  }
  // 정문 근처(바깥)에 있으면 백악관 실내등 하나를 문 앞으로 빌려 와서 카펫 · 캐릭터를 비춤 (빛 개수 그대로)
  let pgDoorLit = false;
  const pgNearDoor = () => Math.hypot(player.x - PG_O[0], player.z - PG_O[1]) < 45;
  function lightMode(on, door = false) { // 실내(명예의 전당) / 바깥 조명. 빛 개수는 그대로라 셰이더 다시 안 만듦
    if (galOn) on = true; // 전시관 안에서는 항상 실내 조명
    lightsInside.forEach((l, i) => { if (!l.userData.home) l.userData.home = l.position.clone(); const af = on ? arcF : 0, p = galOn ? USG_LIGHTS[i] : af ? ARC_LIGHTS[i] : PH_LIGHTS[i], o = galOn ? USG : af ? ARC.floors[af - 1] : PHL; if (on && p) l.position.set(o.x + p[0], p[1], o.z + p[2]); else l.position.copy(l.userData.home); });
    if (!on && door && lightsInside.length) lightsInside[lightsInside.length - 1].position.set(PG_O[0] + PBR.nx * 3.2, 3.6, PG_O[1] + PBR.nz * 3.2);
    if (hemi) { hemi.color.set(on ? 0xffe0bc : 0x6a7bc0); hemi.groundColor.set(on ? 0x3a2416 : 0x2a2430); hemi.intensity = on ? 0.6 : 0.62; }
    if (sun) sun.intensity = on ? 0 : 0.85;
    if (scene) scene.environmentIntensity = on ? 0.35 : 0.9;
  }
  // 문 너머 그리기: 반대편 공간을 같은 시선(문 기준으로 옮긴 카메라)으로 렌더 → 문 상자에 화면 좌표로 붙임
  // 문 평면 앞쪽(카메라 쪽)은 비스듬한 근평면으로 잘라 냄 → 문틀 · 벽이 끼어들지 않고, 캐릭터도 문을 넘은 만큼만 반대편에 보임
  const pgPl = new T.Plane(), pgV4 = new T.Vector4(), pgQ4 = new T.Vector4(), pgN = new T.Vector3(), pgP = new T.Vector3();
  function portalPass() {
    const inside = phInside, box2 = inside ? pgInBox : pgOutBox, other = inside ? pgOutBox : pgInBox; if (!box2) return;
    const c = inside ? PG_I : PG_O;
    camera.updateMatrixWorld();
    const past = inside ? camera.position.z - PG_I[1] : pgAB(camera.position.x, camera.position.z)[1]; // 카메라가 문 평면을 넘어간 깊이 (보통 음수)
    const front = past < 0.75;
    pgFr.setFromProjectionMatrix(pgPM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (!front || !pgFr.intersectsObject(box2)) return;
    // 실내에서 문까지 멀면(42m 넘게) 바깥 도시를 매 프레임 다시 그리지 않고 따뜻한 빛으로만 보여 줌 (32~42m는 서서히 바뀜). 바깥에서 볼 때는 110m까지 문 안을 그림
    const pgDist = Math.hypot(camera.position.x - c[0], camera.position.z - c[1]), pgLim = inside ? 42 : 110;
    if (pgDist > pgLim) { PG_U.uGlow.value = 1; return; }
    PG_U.uGlow.value = inside ? T.MathUtils.smoothstep(pgDist, pgLim - 10, pgLim) : 0;
    const Mx = inside ? pgMi : pgM, q = inside ? pgQOut : pgQIn;
    pgMW.multiplyMatrices(Mx, camera.matrixWorld); pgMW.decompose(pgCam.position, pgCam.quaternion, pgCam.scale); pgCam.updateMatrixWorld();
    pgCam.fov = camera.fov; pgCam.aspect = camera.aspect; pgCam.near = 0.05; pgCam.far = inside ? 420 : 62; pgCam.updateProjectionMatrix();
    if (past < -0.02) { // 비스듬한 근평면 (three.js Reflector와 같은 방식) — 카메라가 문 앞에 있을 때만
      if (inside) { pgN.set(PBR.nx, 0, PBR.nz); pgP.set(PG_O[0], 0, PG_O[1]); } else { pgN.set(0, 0, -1); pgP.set(PG_I[0], 0, PG_I[1]); }
      pgPl.setFromNormalAndCoplanarPoint(pgN, pgP).applyMatrix4(pgCam.matrixWorldInverse);
      pgV4.set(pgPl.normal.x, pgPl.normal.y, pgPl.normal.z, pgPl.constant);
      const e = pgCam.projectionMatrix.elements;
      pgQ4.set((Math.sign(pgV4.x) + e[8]) / e[0], (Math.sign(pgV4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      pgV4.multiplyScalar(2 / pgV4.dot(pgQ4));
      e[2] = pgV4.x; e[6] = pgV4.y; e[10] = pgV4.z + 1; e[14] = pgV4.w;
      pgCam.projectionMatrixInverse.copy(pgCam.projectionMatrix).invert();
    }
    // 문 너머 화면: 화면과 같은 해상도 + 안티에일리어싱(예전 0.6배라 늘어나서 흐릿했음). 대신 문이 차지하는 화면 영역만 그림
    renderer.getDrawingBufferSize(pgV); const rw = Math.max(4, Math.floor(pgV.x)), rh = Math.max(4, Math.floor(pgV.y));
    if (pgRT.width !== rw || pgRT.height !== rh) pgRT.setSize(rw, rh); PG_U.res.value.copy(pgV);
    { if (!box2.geometry.boundingBox) box2.geometry.computeBoundingBox(); const bb = box2.geometry.boundingBox; box2.updateMatrixWorld(); let x0 = 1, y0 = 1, x1 = -1, y1 = -1, full = false;
      for (let k = 0; k < 8; k++) { pgP.set(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z).applyMatrix4(box2.matrixWorld).applyMatrix4(camera.matrixWorldInverse); if (pgP.z > -0.05) { full = true; break; } pgP.applyMatrix4(camera.projectionMatrix); x0 = Math.min(x0, pgP.x); x1 = Math.max(x1, pgP.x); y0 = Math.min(y0, pgP.y); y1 = Math.max(y1, pgP.y); }
      if (full) { pgRT.scissor.set(0, 0, rw, rh); } else { const px0 = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * rw) - 4), py0 = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * rh) - 4), px1 = Math.min(rw, Math.ceil((x1 * 0.5 + 0.5) * rw) + 4), py1 = Math.min(rh, Math.ceil((y1 * 0.5 + 0.5) * rh) + 4); pgRT.scissor.set(px0, py0, Math.max(1, px1 - px0), Math.max(1, py1 - py0)); }
      pgRT.scissorTest = true; }
    // 캐릭터: 반대편으로 옮겨서 같이 그림 (근평면이 문 앞쪽 부분을 잘라 줌)
    // 회전은 쿼터니언이 아니라 Euler(y)로 저장 · 복원 (쿼터니언을 되돌리면 x · z가 180°로 바뀌어 캐릭터가 옆으로/거꾸로 돌아감)
    const g = visitor?.g; if (g) { pgVP.copy(g.position); pgVR.copy(g.rotation); g.position.applyMatrix4(Mx); g.rotation.y += inside ? PG_TH : -PG_TH; }
    lightMode(!inside, inside); if (phGroup) phGroup.visible = !inside; setOutdoor(inside); box2.visible = false; if (other) other.visible = false; // 바깥에서 문 안을 그릴 땐 실내만 (바깥 · 바다 반사 다시 안 그림)
    const sb = sea && inside ? sea.onBeforeRender : null; if (sb) sea.onBeforeRender = () => {}; // 문 너머 바다는 지난 반사 화면 재사용 (렌더 한 번 아낌)
    const su = renderer.shadowMap.needsUpdate, prevRT = renderer.getRenderTarget(); renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(pgRT); renderer.clear(); renderer.render(scene, pgCam); renderer.setRenderTarget(prevRT);
    renderer.shadowMap.needsUpdate = su; if (sb) sea.onBeforeRender = sb;
    box2.visible = true; if (other) other.visible = true; setOutdoor(!inside); lightMode(inside, pgDoorLit); if (phGroup) phGroup.visible = inside;
    if (g) { g.position.copy(pgVP); g.rotation.copy(pgVR); }
  }
  function portalJump(Mx, q, dYaw) {
    const p = new T.Vector3(player.x, player.y, player.z).applyMatrix4(Mx); player.x = p.x; player.z = p.z;
    camPos.applyMatrix4(Mx); camera.position.copy(camPos); camera.quaternion.premultiply(q); camera.updateMatrixWorld();
    input.yaw += dYaw; setLook(input.yaw, input.pitch);
    // 캐릭터가 바라보는 방향도 같이 돌림 (안 돌리면 문을 지난 뒤 옆으로 걷는 것처럼 보임)
    if (visitor?.getState && visitor?.restoreState) { const st = visitor.getState(); visitor.restoreState({ heading: st.heading + dYaw, phase: st.phase }, player); }
  }
  function enterHall() {
    player.x = PHL.x; player.z = PHL.z + PH_DIM.zEnd - 4.5; player.y = 0; camInit = false; setLook(0, 0);
    phSet(true); notify(PH_SIGNS.title[langIdx()]);
  }
  function exitHall() {
    player.x = PD.x + PD.nx * 4.2; player.z = PD.z + PD.nz * 4.2; player.y = 0; camInit = false; setLook(Math.atan2(-PD.nx, -PD.nz), 0);
    phSet(false);
  }
  function phSilhouette(g, kind, cx, cy) {
    g.beginPath();
    if (kind === 'cat') {
      g.ellipse(cx, cy + 30, 46, 52, 0, 0, Math.PI * 2); g.moveTo(cx + 34, cy - 30); g.arc(cx, cy - 30, 34, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx - 30, cy - 46); g.lineTo(cx - 22, cy - 84); g.lineTo(cx - 6, cy - 60); g.moveTo(cx + 30, cy - 46); g.lineTo(cx + 22, cy - 84); g.lineTo(cx + 6, cy - 60); g.fill();
      g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(cx + 40, cy + 66); g.quadraticCurveTo(cx + 96, cy + 50, cx + 76, cy - 6); g.stroke();
    } else if (kind === 'dog') {
      g.ellipse(cx, cy + 34, 50, 50, 0, 0, Math.PI * 2); g.moveTo(cx + 36, cy - 28); g.arc(cx, cy - 28, 36, 0, Math.PI * 2); g.moveTo(cx + 22, cy - 2); g.ellipse(cx, cy - 2, 22, 16, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx - 38, cy - 22, 12, 30, 0.35, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx + 38, cy - 22, 12, 30, -0.35, 0, Math.PI * 2); g.fill();
    } else if (kind === 'paw') {
      g.ellipse(cx, cy + 26, 40, 34, 0, 0, Math.PI * 2); g.fill();
      for (const [dx, dy] of [[-44, -18], [-16, -50], [16, -50], [44, -18]]) { g.beginPath(); g.ellipse(cx + dx, cy + dy, 15, 19, 0, 0, Math.PI * 2); g.fill(); }
    } else {
      g.moveTo(cx, cy + 60); g.bezierCurveTo(cx - 90, cy, cx - 50, cy - 70, cx, cy - 26); g.bezierCurveTo(cx + 50, cy - 70, cx + 90, cy, cx, cy + 60); g.fill();
    }
  }
  function phTextures() {
    const floor = canvasTex(512, 512, (g) => {
      const tile = (x, y, dark) => {
        g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip();
        g.fillStyle = dark ? '#1d2a26' : '#f1ece3'; g.fillRect(x, y, 256, 256);
        g.strokeStyle = dark ? 'rgba(190,215,205,.2)' : 'rgba(120,110,100,.24)'; g.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) { g.beginPath(); let px = x + rnd() * 256, py = y - 10; g.moveTo(px, py); for (let s = 0; s < 9; s++) { px += (rnd() - 0.5) * 70; py += 32; g.lineTo(px, py); } g.stroke(); }
        g.restore();
      };
      tile(0, 0, false); tile(256, 0, true); tile(0, 256, true); tile(256, 256, false);
      g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(0, 0, 512, 512);
      g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
    });
    const wood = canvasTex(512, 256, (g) => {
      g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${30 + rnd() * 40},${16 + rnd() * 20},8,${0.25 + rnd() * 0.3})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * 256; g.moveTo(0, y); g.bezierCurveTo(170, y + (rnd() - 0.5) * 20, 340, y + (rnd() - 0.5) * 20, 512, y + (rnd() - 0.5) * 10); g.stroke(); }
      for (const x0 of [16, 272]) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 6; g.strokeRect(x0, 40, 224, 176); g.strokeStyle = 'rgba(255,214,150,.28)'; g.lineWidth = 2; g.strokeRect(x0 + 8, 48, 208, 160); }
      g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 248, 512, 8);
    });
    const plaster = canvasTex(256, 256, (g) => {
      g.fillStyle = '#efe4cf'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(190,160,110,.16)';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { const cx = x * 64 + (y % 2 ? 32 : 0), cy = y * 64 + 32; g.beginPath(); g.ellipse(cx, cy, 9, 18, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx, cy, 18, 6, 0, 0, Math.PI * 2); g.fill(); }
    });
    const coffer = canvasTex(256, 256, (g) => {
      g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, 256, 256);
      const gr = g.createLinearGradient(0, 24, 0, 232); gr.addColorStop(0, '#b9a37c'); gr.addColorStop(1, '#f3e9d4'); g.fillStyle = gr; g.fillRect(24, 24, 208, 208);
      g.fillStyle = '#dccdaa'; g.fillRect(48, 48, 160, 160); g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.strokeRect(48, 48, 160, 160);
      g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(128, 128, 24, 0, Math.PI * 2); g.fill(); star(g, 128, 128, 16, '#f6dc8e');
    });
    const dome = canvasTex(1024, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1140'); gr.addColorStop(1, '#22306f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 320; i++) { const r = rnd() < 0.08 ? 2.6 : 1.1; g.fillStyle = `rgba(255,${220 + rnd() * 35},${150 + rnd() * 80},${0.5 + rnd() * 0.5})`; g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.9, r, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 10; i++) { g.fillStyle = '#c9a24a'; g.fillRect(i * w / 10 - 3, 0, 6, h); }
      g.fillStyle = '#c9a24a'; g.fillRect(0, h - 16, w, 16);
      for (let i = 0; i < 12; i++) star(g, rnd() * w, 50 + rnd() * h * 0.7, 9, '#ffe7a6');
    });
    const plaque = canvasTex(128, 80, (g) => {
      const gr = g.createLinearGradient(0, 0, 128, 80); gr.addColorStop(0, '#f3d27a'); gr.addColorStop(0.5, '#b8862f'); gr.addColorStop(1, '#f0cd75'); g.fillStyle = gr; g.fillRect(0, 0, 128, 80);
      g.strokeStyle = 'rgba(80,50,10,.6)'; g.lineWidth = 3; g.strokeRect(5, 5, 118, 70);
      g.fillStyle = 'rgba(80,50,10,.55)'; g.fillRect(42, 30, 66, 6); g.fillRect(42, 44, 54, 4); g.fillRect(42, 54, 40, 4); star(g, 23, 40, 12, 'rgba(80,50,10,.7)');
    });
    const medal = canvasTex(512, 512, (g) => {
      g.translate(256, 256);
      for (const [r, c] of [[252, '#c9a24a'], [238, '#0f1a44'], [204, '#c9a24a'], [194, '#efe9dd']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#e8c56a'; for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; g.beginPath(); g.arc(Math.cos(a) * 221, Math.sin(a) * 221, 4, 0, Math.PI * 2); g.fill(); }
      star(g, 0, 0, 184, '#c9a24a'); star(g, 0, 0, 158, '#0f1a44'); star(g, 0, 0, 120, '#e8c56a');
    });
    const banner = (bg) => canvasTex(128, 320, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h - 34); g.beginPath(); g.moveTo(0, h - 34); g.lineTo(w / 2, h); g.lineTo(w, h - 34); g.fill();
      g.strokeStyle = '#d9b25a'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 56);
      star(g, w / 2, 112, 36, '#e8c56a'); g.fillStyle = '#e8c56a'; g.font = '700 17px Georgia, serif'; g.textAlign = 'center'; g.fillText('PetStarway', w / 2, 196);
      g.fillStyle = 'rgba(232,197,106,.7)'; phSilhouette(g, 'paw', w / 2, 240); 
    });
    const usFlag = canvasTex(380, 200, plainFlag); // 성조기 (plainFlag)
    const psFlag = canvasTex(380, 200, (g, w, h) => {
      g.fillStyle = '#13205a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b25a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
      star(g, 90, h / 2, 58, '#e8c56a'); g.fillStyle = '#f3e3b5'; g.font = '700 38px Georgia, serif'; g.textBaseline = 'middle'; g.fillText('PetStarway', 160, h / 2);
    });
    const art = ['cat', 'dog', 'paw', 'heart'].map((kind) => canvasTex(256, 320, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h / 2, h * 0.62); gr.addColorStop(0, '#3e52a2'); gr.addColorStop(1, '#0d1334'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,240,200,${0.3 + rnd() * 0.6})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
      g.fillStyle = 'rgba(255,247,230,.95)'; phSilhouette(g, kind, w / 2, h * 0.56); star(g, w * 0.8, h * 0.16, 13, '#ffe7a6');
    }));
    const curtain = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(0.35, 'rgba(255,222,160,.55)'); gr.addColorStop(1, 'rgba(255,236,200,.95)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    for (const t of [usFlag, psFlag, curtain, medal, ...art]) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }
    return { floor, wood, plaster, coffer, dome, plaque, medal, banner, usFlag, psFlag, art, curtain };
  }
  function pentHall() {
    const sm = (o) => new T.MeshStandardMaterial(o);
    const tx = phTextures(), DS = T.DoubleSide;
    const MM = {
      floor: sm({ map: tx.floor, roughness: 0.16, metalness: 0.05 }),
      wood: sm({ map: tx.wood, roughness: 0.45, side: DS }),
      plaster: sm({ map: tx.plaster, roughness: 0.85, emissive: 0x3a2a18, emissiveIntensity: 0.3, side: DS }),
      coffer: sm({ map: tx.coffer, roughness: 0.7, emissiveMap: tx.coffer, emissive: 0xfff0d0, emissiveIntensity: 0.22, side: DS }),
      dome: sm({ map: tx.dome, emissiveMap: tx.dome, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.8, side: T.BackSide }),
      marble: sm({ map: marbleTex(), color: 0xffffff, roughness: 0.22 }),
      gold: sm({ color: 0xd9b25a, metalness: 0.9, roughness: 0.28, emissive: 0x5a3c10, emissiveIntensity: 0.3 }),
      carpet: sm({ color: 0x8e1220, roughness: 0.95 }),
      plaque: sm({ map: tx.plaque, metalness: 0.55, roughness: 0.35, emissive: 0x6a4a18, emissiveIntensity: 0.4 }),
      walnut: sm({ color: 0x4a2c1a, roughness: 0.5 }),
      medal: sm({ map: tx.medal, roughness: 0.2, metalness: 0.2, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
      brass: sm({ color: 0xd2a862, metalness: 0.6, roughness: 0.34, emissive: 0x6a4818, emissiveIntensity: 0.45 }), // 촛대 놋 (2026-12-14)
    };
    phMM = MM; // 지하 기록관이 같은 재질을 씀
    const phCandles = []; // 제단 · 원형홀 초 → phMergeStatic 뒤 candleKit 하나로
    const glow = (col, s, x, y, z, op = 1) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); phGroup.add(sp); return sp; };
    phGroup = new T.Group(); phGroup.position.set(PHL.x, 0, PHL.z); scene.add(phGroup);
    const add = (o) => { phGroup.add(o); return o; };
    const box = (w, h, d, m, x, y, z, ry = 0) => { const b = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); b.rotation.y = ry; return b; };
    const cyl = (r0, r1, h, m, x, y, z, seg = 16) => { const c = add(new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m)); c.position.set(x, y, z); return c; };
    const plane = (w, h, m, su = 1, sv = 1) => { const g = new T.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return new T.Mesh(g, m); };
    // 벽 한 조각 (a→b, 높이 y0~y1). 질감 단위 uw × uh 미터
    const wall = (ax, az, bx, bz, y0, y1, m, uw, uh) => { const L = Math.hypot(bx - ax, bz - az), p = add(plane(L, y1 - y0, m, L / uw, (y1 - y0) / uh)); p.position.set((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2); p.rotation.y = Math.atan2(-(bz - az), bx - ax); return p; };
    // 금 몰딩: 뒷면이 벽면과 딱 겹치면(0.05) 벽 반대편(봉안당 관 문 옆)에서 금띠가 깜빡거림 → 벽에서 6mm 띄움 (2026-12-11)
    const rail = (ax, az, bx, bz, y, nx, nz, hgt = 0.14) => { const L = Math.hypot(bx - ax, bz - az); box(L, hgt, 0.1, MM.gold, (ax + bx) / 2 + nx * 0.056, y, (az + bz) / 2 + nz * 0.056, Math.atan2(-(bz - az), bx - ax)); };
    const CH = PH_DIM.ch, RH = PH_DIM.rh, cz = PH_DIM.cz, RR = PH_DIM.R, A = PH_DIM.a, ZS = cz + A, ZE = PH_DIM.zEnd;
    const V = [0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + 2 * Math.PI * k / 5; return [Math.cos(a) * RR, cz + Math.sin(a) * RR]; });
    const pentShape = (r, hole = 0) => { const s = new T.Shape(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + 2 * Math.PI * k / 5, x = Math.cos(a) * r, y = -Math.sin(a) * r; k ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); if (hole) { const hp = new T.Path(); hp.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(hp); } return s; };
    // ---- 바닥: 체크무늬 대리석 + 원형홀 금빛 별 메달리온 + 붉은 카펫
    { const f = add(plane(10, ZE - ZS, MM.floor, 10 / 2.4, (ZE - ZS) / 2.4)); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, (ZS + ZE) / 2); }
    { const g = new T.ShapeGeometry(pentShape(RR)); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 2.4, ps.getY(i) / 2.4); const f = add(new T.Mesh(g, MM.floor)); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, cz); }
    { const md = add(plane(10.4, 10.4, MM.medal)); md.rotation.x = -Math.PI / 2; md.position.set(0, 0.012, cz); }
    { const L = ZE - 0.4 - (cz + 5.4); box(2.6, 0.03, L, MM.carpet, 0, 0.016, (ZE - 0.4 + cz + 5.4) / 2); for (const s of [-1, 1]) box(0.12, 0.035, L, MM.gold, s * 1.36, 0.018, (ZE - 0.4 + cz + 5.4) / 2); }
    // ---- 회랑 벽 · 천장 · 끝벽(출구 문)
    { const DZ = PH_ARC_DOOR.z, DW = PH_ARC_DOOR.w / 2, DH = PH_ARC_DOOR.h, d0 = DZ - DW, d1 = DZ + DW;
      for (const s of [-1, 1]) { // 벽 가운데 지하 기록관 계단 문 (2026-12-23 1만 칸 D안): 문 양옆 벽 · 문 위 벽 · 금 문틀 · 내려가는 계단 · 문 위 이름표
        for (const [a, b] of [[ZS, d0], [d1, ZE]]) { wall(s * 5, a, s * 5, b, 0, 2.6, MM.wood, 2.4, 2.6); wall(s * 5, a, s * 5, b, 2.6, CH, MM.plaster, 1.6, 1.6); rail(s * 5, a, s * 5, b, 2.62, -s, 0); }
        wall(s * 5, d0, s * 5, d1, DH, CH, MM.plaster, 1.6, 1.6); rail(s * 5, ZS, s * 5, ZE, CH - 0.18, -s, 0, 0.3);
        for (const k of [-1, 1]) box(0.5, DH + 0.2, 0.3, MM.gold, s * 5, (DH + 0.2) / 2, DZ + k * (DW + 0.12)); box(0.5, 0.4, PH_ARC_DOOR.w + 0.6, MM.gold, s * 5, DH + 0.17, DZ); // 문틀을 3cm 안쪽 · 아래로: 계단 벽 · 천장과 같은 면에 겹쳐 깜빡이던 것
        for (let i = 0; i < 8; i++) box(0.6, 0.3, PH_ARC_DOOR.w - 0.03, MM.marble, s * (5 + (i + 0.5) * 0.6), -(i + 1) * 0.3 - 0.15 + 0.3, DZ);
        for (const k of [-1, 1]) wall(s * 5, DZ + k * DW, s * 10, DZ + k * DW, -2.8, DH, MM.plaster, 1.6, 1.6);
        wall(s * 10, d0, s * 10, d1, -2.8, DH, MM.plaster, 1.6, 1.6); { const c = add(plane(5, PH_ARC_DOOR.w, MM.coffer)); c.rotation.x = Math.PI / 2; c.position.set(s * 7.5, DH, DZ); }
        { const lit = add(new T.Mesh(new T.PlaneGeometry(PH_ARC_DOOR.w - 0.5, 2.3), new T.MeshBasicMaterial({ color: 0xffdca6, side: DS }))); lit.position.set(s * 9.97, -2.4 + 1.15, DZ); lit.rotation.y = Math.PI / 2; glow(0xffd08a, 3.2, s * 9.2, -1.1, DZ, 0.7); }
        { const pq = wallPlaque((li) => ARC_NAME[li] || ARC_NAME[1], 2.9, MM.gold); pq.position.set(s * 4.95, DH + 0.85, DZ); pq.rotation.y = -s * Math.PI / 2; add(pq); } // 떠 있는 이름표 대신 문 위 벽 명패 (대표 요청 12-23)
      }
    }
    { const c = add(plane(10, ZE - ZS, MM.coffer, 10 / 2.5, (ZE - ZS) / 2.5)); c.rotation.x = Math.PI / 2; c.position.set(0, CH, (ZS + ZE) / 2); }
    { // 끝벽: 바깥 정문과 같은 크기로 뚫린 입구 (문 너머로 펜타곤 광장이 그대로 보임)
      for (const s2 of [-1, 1]) { wall(s2 * 5, ZE, s2 * PG_HW, ZE, 0, 2.6, MM.wood, 2.4, 2.6); wall(s2 * 5, ZE, s2 * PG_HW, ZE, 2.6, CH, MM.plaster, 1.6, 1.6); }
      wall(-PG_HW, ZE, PG_HW, ZE, PG_H, CH, MM.plaster, 1.6, 1.6); rail(-5, ZE, 5, ZE, CH - 0.18, 0, -1, 0.3);
      box(4.4, 0.42, 0.24, MM.gold, 0, PG_H + 0.2, ZE - 0.1); for (const s2 of [-1, 1]) box(0.38, PG_H + 0.4, 0.24, MM.gold, s2 * (PG_HW + 0.19), (PG_H + 0.4) / 2, ZE - 0.1);
      pgInBox = add(new T.Mesh(new T.BoxGeometry(PG_HW * 2 - 0.03, PG_H - 0.04, 0.8), pgMat())); pgInBox.position.set(0, PG_H / 2, ZE + 0.4); // 벽 · 문틀과 겹치지 않게 살짝 작게
      // 출구 위 '펜타곤 광장으로 나가기' 이름표는 뺌 (2026-12-11 요청)
    }

    // ---- 귀족 초상화 액자 (2026-12-09): 귀족 옷을 입고 사람처럼 포즈 잡은 동물 초상 18점 (모두 다른 그림, Tripo 이미지 생성, assets/theme4/art/CREDITS.md)
    // 회랑 14점 + 봉안당 4관 제단 4점. 그림은 한 장의 아틀라스(5×4)로 합쳐 한 번에 그림 → 액자는 InstancedMesh(조각 금테 + 벨벳 안쪽 테 + 조개 장식 + 모서리 장미)
    const PORTRAITS = [
      ['p01', 'SIR BALDWIN · GOLDEN RETRIEVER · 1514'], ['p02', 'KING LOUIS THE FLUFFY · PERSIAN · 1701'],
      ['p03', 'LORD CORGINGTON · CORGI · 1536'], ['p04', 'LADY SIAM · SIAMESE · 1592'],
      ['p05', 'GENERAL WIENER · DACHSHUND · 1812'], ['p06', 'MADAME GRISETTE · BRITISH SHORTHAIR · 1756'],
      ['p07', 'MASTER BENJAMIN · BEAGLE · 1770'], ['p08', 'INFANTA BLANCA · MALTESE · 1656'],
      ['p09', 'SIR SHIBA · SHIBA INU · 1635'], ['p10', 'MEESTER TABBY · TABBY CAT · 1642'],
      ['p11', 'QUEEN PRUDENCE · POODLE · 1887'], ['p12', 'DONNA LEPRE · LOP RABBIT · 1503'],
      ['p13', 'COLONEL PUGSLEY · PUG · 1815'], ['p14', 'EMPRESS NEIGE · RAGDOLL · 1865'],
      ['p15', 'TSAR SNEZHOK · SAMOYED · 1880'], ['p16', 'DOGE NERO · BLACK CAT · 1550'],
      ['p17', 'MONSIEUR COLLIN · BORDER COLLIE · 1868'], ['p18', 'MADEMOISELLE CALI · CALICO · 1782'],
    ];
    const PF = (() => {
      const carve = canvasTex(128, 128, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9ad55'); gr.addColorStop(0.5, '#a97a2a'); gr.addColorStop(1, '#d4a64c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (const y of [14, 114]) for (let x = 0; x < w; x += 16) { g.fillStyle = '#6e4c14'; g.beginPath(); g.ellipse(x + 9, y + 1.5, 6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.ellipse(x + 8, y, 5, 4, 0, 0, 7); g.fill(); }
        g.lineCap = 'round';
        for (const [c, o, lw] of [['#5e3f0e', 2, 7], ['#f6d389', 0, 4]]) {
          g.strokeStyle = c; g.lineWidth = lw;
          for (let x = -32; x < w + 32; x += 64) { g.beginPath(); g.moveTo(x + o, 64 + o); g.bezierCurveTo(x + 14 + o, 30 + o, x + 40 + o, 30 + o, x + 34 + o, 54 + o); g.bezierCurveTo(x + 30 + o, 66 + o, x + 20 + o, 62 + o, x + 22 + o, 54 + o); g.stroke();
            g.beginPath(); g.moveTo(x + 32 + o, 64 + o); g.bezierCurveTo(x + 46 + o, 98 + o, x + 72 + o, 98 + o, x + 66 + o, 74 + o); g.bezierCurveTo(x + 62 + o, 62 + o, x + 52 + o, 66 + o, x + 54 + o, 74 + o); g.stroke(); }
        }
      }, 9, 9);
      const gilt = sm({ color: 0xf0c56a, map: carve, bumpMap: carve, bumpScale: 3, metalness: 0.85, roughness: 0.3, emissive: 0x5a3a0c, emissiveIntensity: 0.4 });
      const velvet = sm({ color: 0x6a1020, roughness: 0.92, emissive: 0x200408, emissiveIntensity: 0.5 });
      // 그림 아틀라스 (5열 × 4행, 셀 409.6×512, 가장자리 6px 여백) — 그림이 늦게 와도 자리 먼저 보이게 어두운 갈색으로 채워 둠
      const AC = document.createElement('canvas'); AC.width = AC.height = 2048; const ag = AC.getContext('2d'); ag.fillStyle = '#2a1c10'; ag.fillRect(0, 0, 2048, 2048);
      const atlas = new T.CanvasTexture(AC); atlas.colorSpace = T.SRGBColorSpace; atlas.anisotropy = 8;
      PORTRAITS.forEach(([k], i) => new T.ImageLoader(LM).load((globalThis.__glbMap || {})['art-' + k] || `${assetBase}theme4/art/${k}.jpg`, (im) => { ag.drawImage(im, (i % 5) * 409.6, ((i / 5) | 0) * 512, 409.6, 512); atlas.needsUpdate = true; }));
      const paint = sm({ map: atlas, emissiveMap: atlas, emissive: 0xffffff, emissiveIntensity: 0.34, roughness: 0.5 });
      // 황동 명패 아틀라스 (2열 × 9행, 셀 512×64)
      const plateTex = canvasTex(1024, 576, (g) => {
        PORTRAITS.forEach(([, name], i) => {
          const x = (i % 2) * 512, y = ((i / 2) | 0) * 64, gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, '#f3d78e'); gr.addColorStop(0.5, '#b88a34'); gr.addColorStop(1, '#e6c070');
          g.fillStyle = gr; g.fillRect(x, y, 512, 64); g.strokeStyle = '#6b4a14'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, 500, 52);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 21px Georgia, "Times New Roman", serif';
          g.fillStyle = 'rgba(255,240,200,.7)'; g.fillText(name, x + 257, y + 34, 470); g.fillStyle = '#3b2606'; g.fillText(name, x + 256, y + 33, 470);
        });
      });
      plateTex.wrapS = plateTex.wrapT = T.ClampToEdgeWrapping;
      const plate = sm({ map: plateTex, metalness: 0.55, roughness: 0.35, emissiveMap: plateTex, emissive: 0xffffff, emissiveIntensity: 0.25 });
      const cellUV = (g, i, cols, rows, pu, pv) => { const uv = g.attributes.uv, c = i % cols, r = (i / cols) | 0; for (let n = 0; n < uv.count; n++) uv.setXY(n, (c + pu + uv.getX(n) * (1 - 2 * pu)) / cols, 1 - (r + 1 - pv - uv.getY(n) * (1 - 2 * pv)) / rows); return g; };
      const rect = (w, h) => { const p = new T.Shape(); p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2); p.lineTo(w / 2, h / 2); p.lineTo(-w / 2, h / 2); p.closePath(); return p; };
      const ring = (ow, oh, iw, ih) => { const p = rect(ow, oh); const hole = new T.Path(); hole.moveTo(-iw / 2, -ih / 2); hole.lineTo(-iw / 2, ih / 2); hole.lineTo(iw / 2, ih / 2); hole.lineTo(iw / 2, -ih / 2); hole.closePath(); p.holes.push(hole); return p; };
      const ex = (shape, depth, bt, bs, z) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, z); return g; };
      const cache = {};
      // 액자 모양 (앞 = +z, 벽에 닿는 뒤 = z 0). w·h = 그림 크기, k = 굵기 배율
      function dims(w, h) { const k = w / 1.15, fw = 0.16 * k, iw = w + 0.3 * k, ih = h + 0.3 * k; return { k, fw, iw, ih, ow: iw + 2 * fw, oh: ih + 2 * fw }; }
      function frameGeo(w, h) {
        const key = w + 'x' + h; if (cache[key]) return cache[key];
        const { k, fw, iw, ih, ow, oh } = dims(w, h), gold = [];
        gold.push(ex(ring(ow, oh, iw, ih), 0.03 * k, 0.04 * k, 0.03 * k, 0.04 * k));
        gold.push(ex(ring(iw + 0.09 * k, ih + 0.09 * k, iw, ih), 0.03 * k, 0.016 * k, 0.012 * k, 0.1 * k));
        gold.push(ex(ring(w + 0.08 * k, h + 0.08 * k, w - 0.02 * k, h - 0.02 * k), 0.015 * k, 0.012 * k, 0.012 * k, 0.06 * k));
        { // 위쪽 조개 장식 (가리비 테 + 받침 띠 + 가운데 구슬)
          const p = new T.Shape(); p.moveTo(-0.3, 0);
          for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 - i / 18), r = i % 2 ? 0.17 : 0.21; p.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r); }
          p.lineTo(0.3, 0); p.lineTo(0.3, -0.05); p.lineTo(-0.3, -0.05); p.closePath();
          const c = new T.ExtrudeGeometry(p, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 4 }); c.scale(k, k, k); c.translate(0, oh / 2 + 0.03 * k, 0.05 * k); gold.push(c);
          const b = new T.SphereGeometry(0.055 * k, 12, 8); b.scale(1, 1, 0.6); b.translate(0, oh / 2 + 0.1 * k, 0.12 * k); gold.push(b.toNonIndexed());
        }
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // 모서리 장미 장식
          const r = new T.SphereGeometry(0.05 * k, 12, 8); r.scale(1, 1, 0.55); r.translate(sx * (iw / 2 + fw / 2), sy * (ih / 2 + fw / 2), 0.115 * k); gold.push(r.toNonIndexed());
          const t = new T.TorusGeometry(0.06 * k, 0.012 * k, 6, 16); t.translate(sx * (iw / 2 + fw / 2), sy * (ih / 2 + fw / 2), 0.11 * k); gold.push(t.toNonIndexed());
        }
        const vel = new T.PlaneGeometry(iw + 0.02 * k, ih + 0.02 * k).toNonIndexed(); vel.translate(0, 0, 0.05 * k);
        const gm = mergeGeometries(gold.map((g) => (g.index ? g.toNonIndexed() : g)), false), geo = mergeGeometries([gm, vel], true);
        return (cache[key] = geo);
      }
      const M = new T.Matrix4();
      // 여러 액자를 한꺼번에: list = [{ x, y, z, ry, art }] (같은 크기). 그림 · 명패는 합친 메시 1개씩
      function hang(parent, list, w, h, { plates = true, pick = true } = {}) {
        const { k, fw, ih } = dims(w, h), fr = new T.InstancedMesh(frameGeo(w, h), [gilt, velvet], list.length), pg = [], pl = [];
        list.forEach((f, i) => {
          M.makeRotationY(f.ry).setPosition(f.x, f.y, f.z); fr.setMatrixAt(i, M);
          pg.push(cellUV(new T.PlaneGeometry(w, h), f.art, 5, 4, 6 / 410, 6 / 512).translate(0, 0, 0.06 * k).applyMatrix4(M));
          if (plates) pl.push(cellUV(new T.PlaneGeometry(0.5 * k, 0.0625 * k), f.art, 2, 9, 0, 0).translate(0, -(ih / 2 + fw / 2), 0.118 * k).applyMatrix4(M));
        });
        fr.instanceMatrix.needsUpdate = true; fr.computeBoundingSphere(); parent.add(fr);
        const pm = new T.Mesh(mergeGeometries(pg), paint); parent.add(pm); if (pick) pickables.push({ mesh: pm, kind: 'phframe' });
        if (pl.length) parent.add(new T.Mesh(mergeGeometries(pl), plate));
        return fr;
      }
      return { hang, dims };
    })();
    // ---- 회랑 기둥(대리석 붙임기둥 + 금 머리) · 액자 · 배너 · 벽등 · 벤치
    const banners = [tx.banner('#13205a'), tx.banner('#6e1020')].map((t) => sm({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.8, side: DS }));
    const arts = tx.art.map((t) => sm({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 }));
    const hallArt = [];
    for (const s of [-1, 1]) {
      for (let z = ZS + 2; z <= ZE - 2; z += 4) {
        box(0.32, CH - 0.5, 0.62, MM.marble, s * 4.84, (CH - 0.5) / 2, z); box(0.45, 0.32, 0.8, MM.gold, s * 4.8, CH - 0.5, z); box(0.42, 0.22, 0.76, MM.gold, s * 4.8, 0.11, z);
        box(0.12, 0.3, 0.12, MM.gold, s * 4.62, 3.95, z); glow(0xffcf8a, 1.3, s * 4.55, 4.15, z, 0.9);
      }
      let n = 0;
      for (let z = ZS + 4; z <= ZE - 2; z += 4, n++) {
        if (Math.abs(z - PH_ARC_DOOR.z) < 1) continue; // 지하 기록관 계단 문 자리
        const ry = s < 0 ? Math.PI / 2 : -Math.PI / 2;
        hallArt.push({ x: s * 4.99, y: 3.85, z, ry, art: (s < 0 ? n : 7 + n) % PORTRAITS.length });
        const b = add(plane(0.9, 1.8, banners[n % 2])); b.position.set(s * 4.94, 6.3, z); b.rotation.y = ry;
      }
    }
    PF.hang(phGroup, hallArt, 1.15, 1.46);
    for (const [bx, bz, w, d] of PH_BENCH) { box(w * 2 - 0.1, 0.12, d * 2 - 0.1, MM.walnut, bx, 0.45, bz); box(w * 2 - 0.2, 0.1, d * 2 - 0.2, MM.carpet, bx, 0.56, bz); box(0.12, 0.5, d * 2 - 0.1, MM.walnut, bx + Math.sign(bx) * (w - 0.06), 0.8, bz); for (const k of [-1, 1]) box(w * 2 - 0.2, 0.4, 0.08, MM.walnut, bx, 0.2, bz + k * (d - 0.1)); }
    // ---- 원형홀 벽 (남쪽 벽은 회랑 입구만큼 비움)
    for (let k = 0; k < 5; k++) {
      const [ax, az] = V[k], [bx, bz] = V[(k + 1) % 5], th = -Math.PI / 2 + Math.PI / 5 + 2 * Math.PI * k / 5, nx = -Math.cos(th), nz = -Math.sin(th);
      const wgo = k !== 2, wL = Math.hypot(bx - ax, bz - az), wtx = (bx - ax) / wL, wtz = (bz - az) / wL, wmx = (ax + bx) / 2, wmz = (az + bz) / 2, OW2 = PH_WING.ow / 2;
      const segs = k === 2 ? [[ax, az, 5, ZS], [-5, ZS, bx, bz]] : wgo ? [[ax, az, wmx - wtx * OW2, wmz - wtz * OW2], [wmx + wtx * OW2, wmz + wtz * OW2, bx, bz]] : [[ax, az, bx, bz]];
      for (const [x0, z0, x1, z1] of segs) { wall(x0, z0, x1, z1, 0, 2.6, MM.wood, 2.4, 2.6); wall(x0, z0, x1, z1, 2.6, RH, MM.plaster, 1.6, 1.6); rail(x0, z0, x1, z1, 2.62, nx, nz); }
      if (wgo) wall(wmx - wtx * OW2, wmz - wtz * OW2, wmx + wtx * OW2, wmz + wtz * OW2, PH_WING.oh, RH, MM.plaster, 1.6, 1.6); // 봉안당 날개로 가는 문
      rail(ax, az, bx, bz, RH - 0.2, nx, nz, 0.4);
      if (k === 2) { wall(-5, ZS, 5, ZS, CH, RH, MM.plaster, 1.6, 1.6); box(10.4, 0.36, 0.5, MM.gold, 0, CH + 0.1, ZS); for (const sx of [-1, 1]) { cyl(0.42, 0.42, CH - 0.4, MM.marble, sx * 5.5, (CH - 0.4) / 2, ZS - 0.45, 20); cyl(0.6, 0.6, 0.4, MM.gold, sx * 5.5, 0.2, ZS - 0.45); box(1.0, 0.4, 1.0, MM.gold, sx * 5.5, CH - 0.2, ZS - 0.45); } continue; }
      // 가운데 큰 액자 + 양옆 금빛 명패 (별이 된 아이들의 이름 자리)
      const mx = (ax + bx) / 2 + nx * 0.07, mz = (az + bz) / 2 + nz * 0.07, ry = Math.atan2(nx, nz), tx2 = -nz, tz2 = nx;
      if (!wgo) { box(2.5, 3.1, 0.1, MM.gold, mx, 4.9, mz, ry);
      const a = add(plane(2.1, 2.7, arts[k % arts.length])); a.position.set(mx + nx * 0.07, 4.9, mz + nz * 0.07); a.rotation.y = ry; pickables.push({ mesh: a, kind: 'phframe' }); }
      glow(0xffe0a8, 2.4, mx + nx * 0.6, 7.0, mz + nz * 0.6, 0.6);
    }
    { // 명패: 4개 벽 × 양옆 4열 × 8단
      const pts = [];
      for (let k = 0; k < 5; k++) {
        if (k === 2) continue;
        const [ax, az] = V[k], [bx, bz] = V[(k + 1) % 5], th = -Math.PI / 2 + Math.PI / 5 + 2 * Math.PI * k / 5, nx = -Math.cos(th), nz = -Math.sin(th);
        const mx = (ax + bx) / 2 + nx * 0.06, mz = (az + bz) / 2 + nz * 0.06, tx2 = (bx - ax) / Math.hypot(bx - ax, bz - az), tz2 = (bz - az) / Math.hypot(bx - ax, bz - az);
        for (const s of [-1, 1]) for (let c = 0; c < 4; c++) for (let r = 0; r < 8; r++) { const o = s * ((k !== 2 ? 2.85 : 1.85) + c * 0.8 + 0.4); pts.push([mx + tx2 * o, 3.05 + r * 0.62, mz + tz2 * o, Math.atan2(nx, nz)]); }
      }
      const im = new T.InstancedMesh(new T.PlaneGeometry(0.64, 0.4), MM.plaque, pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
      pts.forEach(([x, y, z, ry], i) => { q.setFromEuler(e.set(0, ry, 0)); m4.compose(new T.Vector3(x, y, z), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); });
      add(im);
    }
    // ---- 봉안당 두 날개 (동관 · 서관): 유리 봉안함 벽 · 대리석 붙임기둥 · 금빛 아치 천장 · 장미창 아래 추모 제단
    {
      const ntex = canvasTex(288, 132, (g, w, h) => { // 넓은 유리 봉안함 (테마3 칸 비율): 가운데 유골함 · 왼쪽 사진 · 오른쪽 꽃 · 아래 금 이름패
        g.fillStyle = '#c9a24a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5a22'; g.fillRect(5, 5, w - 10, h - 10);
        const gr = g.createRadialGradient(w / 2, 62, 6, w / 2, 62, 150); gr.addColorStop(0, '#5a3d22'); gr.addColorStop(1, '#1c120b'); g.fillStyle = gr; g.fillRect(9, 9, w - 18, h - 34);
        const lg = g.createRadialGradient(w / 2, 22, 2, w / 2, 34, 90); lg.addColorStop(0, 'rgba(255,222,160,.9)'); lg.addColorStop(1, 'rgba(255,222,160,0)'); g.fillStyle = lg; g.fillRect(9, 9, w - 18, h - 34);
        const cx = w / 2; g.fillStyle = '#f4efe6'; g.beginPath(); g.moveTo(cx - 12, 92); g.quadraticCurveTo(cx - 24, 64, cx - 10, 46); g.lineTo(cx + 10, 46); g.quadraticCurveTo(cx + 24, 64, cx + 12, 92); g.closePath(); g.fill();
        g.fillStyle = '#d9b25a'; g.fillRect(cx - 13, 40, 26, 7); g.fillRect(cx - 6, 34, 12, 6); g.fillRect(cx - 16, 90, 32, 5); g.fillRect(cx - 15, 64, 30, 3);
        g.fillStyle = '#d9b25a'; g.fillRect(40, 32, 44, 58); g.fillStyle = '#2a3a6a'; g.fillRect(45, 37, 34, 48); paw(g, 62, 61, 16, 'rgba(255,240,210,.9)');
        g.fillStyle = '#f5f0e6'; g.fillRect(w - 76, 64, 22, 28); g.fillStyle = '#d9b25a'; g.fillRect(w - 77, 62, 24, 4);
        for (const [dx, dy, c] of [[-6, -4, '#ff9fb8'], [6, -6, '#ffffff'], [0, -12, '#ffe08a'], [-10, -14, '#f48fb1'], [9, -16, '#ffb3c6']]) { g.fillStyle = c; g.beginPath(); g.arc(w - 65 + dx, 58 + dy, 6, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#fff3d6'; g.fillRect(w - 40, 70, 6, 20); g.fillStyle = '#ffcf70'; g.beginPath(); g.ellipse(w - 37, 65, 3, 6, 0, 0, Math.PI * 2); g.fill();
        const pg = g.createLinearGradient(0, h - 24, 0, h - 8); pg.addColorStop(0, '#f3d27a'); pg.addColorStop(1, '#b8862f'); g.fillStyle = pg; g.fillRect(cx - 58, h - 24, 116, 15); g.fillStyle = 'rgba(80,50,10,.6)'; g.fillRect(cx - 36, h - 18, 72, 3);
        g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(9, 9); g.lineTo(110, 9); g.lineTo(9, 70); g.fill();
      });
      const dfloor = canvasTex(256, 256, (g) => {
        g.fillStyle = '#17211e'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(200,220,210,.17)'; g.lineWidth = 1.4;
        for (let i = 0; i < 9; i++) { g.beginPath(); let px = rnd() * 256, py = -6; g.moveTo(px, py); for (let s = 0; s < 8; s++) { px += (rnd() - 0.5) * 60; py += 34; g.lineTo(px, py); } g.stroke(); }
        g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256);
      });
      const rose = canvasTex(512, 512, (g) => {
        g.translate(256, 256); const cols = ['#2c4aa8', '#8e1a3a', '#e0b040', '#2f8a6a', '#6a3aa8'];
        for (let i = 0; i < 20; i++) { g.fillStyle = cols[i % 5]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 250, i * Math.PI / 10, (i + 1) * Math.PI / 10); g.closePath(); g.fill(); }
        g.strokeStyle = '#2a1e10'; g.lineWidth = 10; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * Math.PI / 10) * 250, Math.sin(i * Math.PI / 10) * 250); g.stroke(); }
        for (const r of [248, 172, 104]) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
        g.fillStyle = '#fbe9b0'; g.beginPath(); g.arc(0, 0, 96, 0, Math.PI * 2); g.fill(); star(g, 0, 0, 82, '#e0a830'); paw(g, 0, 8, 44, '#fff6dc');
      });
      for (const t of [rose]) t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
      const NM = sm({ map: ntex, emissiveMap: ntex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.2 });
      const DF = sm({ map: dfloor, roughness: 0.12, metalness: 0.1 }), NAVY = sm({ color: 0x14204f, roughness: 0.95 });
      const ROSE = sm({ map: rose, emissiveMap: rose, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.4 });
      const VASE = sm({ color: 0xfbf7ef, roughness: 0.3 }), WAX = sm({ color: 0xfff8ec, roughness: 0.6, emissive: 0xffe8c0, emissiveIntensity: 0.25 });
      const FLW = [0xffb3c6, 0xffffff, 0xffe08a, 0xf48fb1, 0xd1c4e9].map((c) => sm({ color: c, roughness: 0.7 }));
      const WL = PH_WING.L, WW = PH_WING.W, SP = PH_WING.spring, NB = PH_NB;
      const nlist = [];
      for (const w of PH_WINGS) {
        const g = new T.Group(); g.position.set(w.mx, 0, w.mz); g.rotation.y = Math.atan2(-w.nx, -w.nz); phGroup.add(g);
        const gb = (bw, bh, bd, m, u, y, v) => { const b = new T.Mesh(new T.BoxGeometry(bw, bh, bd), m); b.position.set(u, y, -v); g.add(b); return b; };
        const gc = (r0, r1, h, m, u, y, v, seg = 14) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); c.position.set(u, y, -v); g.add(c); return c; };
        const gw = (u, v0, v1, y0, y1, m, uw, uh) => { const L = v1 - v0, p = plane(L, y1 - y0, m, L / uw, (y1 - y0) / uh); p.position.set(u, (y0 + y1) / 2, -(v0 + v1) / 2); p.rotation.y = u < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(p); return p; };
        const gl = (col, s, u, y, v, op = 1) => { const [x, z] = phW2L(w, u, v); return glow(col, s, x, y, z, op); };
        // 바닥 · 카펫
        { const f = plane(WW, WL, DF, WW / 1.5, WL / 1.5); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.004, -WL / 2); g.add(f); }
        { const L = WL - 5.2; gb(2.2, 0.03, L, NAVY, 0, 0.018, 0.3 + L / 2); for (const s of [-1, 1]) gb(0.1, 0.035, L, MM.gold, s * 1.15, 0.02, 0.3 + L / 2); }
        // 벽 (대리석) · 받침 · 금 몰딩
        for (const s of [-1, 1]) {
          gw(s * WW / 2, 0, WL, 0, SP, MM.marble, 2.4, 2.4);
          gb(0.16, 0.48, WL - 0.03, MM.walnut, s * (WW / 2 - 0.08), 0.24, WL / 2 + 0.015); gb(0.12, 0.22, WL - 0.03, MM.gold, s * (WW / 2 - 0.06), SP - 0.11, WL / 2 + 0.015); // 2026-12-14: 걸레받이 · 금띠 끝면이 원형홀 벽(나무판)과 같은 면이라 원형홀 쪽에서 깜빡임 → 3cm 짧게
          for (let b = 0; b <= NB.bays; b++) { const v = NB.v0 + b * NB.bay; gb(0.32, SP - 0.5, 0.55, MM.marble, s * (WW / 2 - 0.16), 0.25 + (SP - 0.5) / 2, v); gb(0.42, 0.26, 0.7, MM.gold, s * (WW / 2 - 0.2), SP - 0.36, v); gl(0xffcf8a, 1.2, s * (WW / 2 - 0.45), SP - 0.75, v, 0.85); }
          for (let r = 0; r <= NB.rows; r++) gb(0.07, 0.035, NB.bays * NB.bay, MM.gold, s * (WW / 2 - 0.1), NB.y0 - NB.rp / 2 + r * NB.rp, NB.v0 + NB.bays * NB.bay / 2);
        }
        { const p = plane(WW, SP, MM.marble, WW / 2.4, SP / 2.4); p.position.set(0, SP / 2, -WL + 0.01); g.add(p); }
        // 아치 천장 (격자 + 금빛 갈비) · 양끝 반원 벽
        { const vg = new T.CylinderGeometry(WW / 2, WW / 2, WL, 40, 1, true, Math.PI / 2, Math.PI); vg.rotateX(Math.PI / 2); const uv = vg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * WL / 2.2); const vm = new T.Mesh(vg, MM.coffer); vm.position.set(0, SP, -WL / 2); g.add(vm); }
        for (let b = 0; b <= NB.bays + 1; b++) { const v = b <= NB.bays ? NB.v0 + b * NB.bay : WL - 0.3; const rb = new T.Mesh(new T.TorusGeometry(WW / 2 - 0.06, 0.09, 6, 28, Math.PI), MM.gold); rb.position.set(0, SP, -v); g.add(rb); }
        for (const v of [0.05, WL - 0.02]) { const cp = new T.Mesh(new T.CircleGeometry(WW / 2, 32, 0, Math.PI), MM.plaster); cp.position.set(0, SP, -v); g.add(cp); }
        // 끝: 장미창 · 제단 · 촛대 · 꽃 · 무릎 받침
        { const ry2 = SP + 1.9; const ro = new T.Mesh(new T.CircleGeometry(1.75, 48), ROSE); ro.position.set(0, ry2, -WL + 0.06); g.add(ro); const rr = new T.Mesh(new T.TorusGeometry(1.8, 0.1, 8, 48), MM.gold); rr.position.set(0, ry2, -WL + 0.08); g.add(rr); gl(0xffe2b0, 4.6, 0, ry2, WL - 0.5, 0.45); }
        // 제단 뒤 남색 휘장 판 + 금 테두리 + 별
        { // 제단 뒤 스테인드글라스 (2026-12-09, 관마다 다른 동물: 1관 강아지 · 2관 고양이 · 3관 토끼 · 4관 앵무새, Tripo 이미지 생성)
          const GW = 2.6, GH = 3.9, Y0 = 1.25, FW = 0.16;
          const arch = (p, w, h, cw, oy = 0) => { const r = w / 2, top = oy + h - r; p.moveTo(-r, oy); if (cw) { p.lineTo(-r, top); p.absarc(0, top, r, Math.PI, 0, true); p.lineTo(r, oy); } else { p.lineTo(r, oy); p.lineTo(r, top); p.absarc(0, top, r, 0, Math.PI, false); } p.lineTo(-r, oy); return p; };
          const sgT = new T.TextureLoader(LM).load((globalThis.__glbMap || {})['sg' + (w.k + 1)] || `${assetBase}theme4/art/sg${w.k + 1}.jpg`); sgT.colorSpace = T.SRGBColorSpace; sgT.anisotropy = 8;
          const gg = new T.ShapeGeometry(arch(new T.Shape(), GW, GH), 32), uv = gg.attributes.uv, ps = gg.attributes.position;
          for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) + GW / 2) / GW, ps.getY(i) / GH);
          const glass = new T.Mesh(gg, new T.MeshBasicMaterial({ map: sgT, color: 0xf2ecff })); glass.position.set(0, Y0, -(WL - 0.08)); g.add(glass);
          const fr = arch(new T.Shape(), GW + FW * 2, GH + FW * 2, false); fr.holes.push(arch(new T.Path(), GW - 0.02, GH - 0.01, true, FW + 0.005));
          const fg = new T.ExtrudeGeometry(fr, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2, curveSegments: 32 });
          const fm = new T.Mesh(fg, MM.gold); fm.position.set(0, Y0 - FW, -(WL - 0.04)); g.add(fm);
          gb(GW + FW * 2 + 0.1, 0.12, 0.24, MM.gold, 0, Y0 - FW - 0.05, WL - 0.12); // 창턱
          gl([0x7fa8ff, 0xc89bff, 0xff9fc8, 0xffc870][w.k % 4], 3.2, 0, Y0 + GH * 0.55, WL - 0.4, 0.28); // 유리 색이 은은하게 번지는 빛
        }
        gb(3.2, 0.95, 1.2, MM.marble, 0, 0.475, WL - 2.4); gb(3.3, 0.06, 1.28, MM.gold, 0, 0.98, WL - 2.4); gb(3.34, 0.03, 0.5, NAVY, 0, 1.02, WL - 2.4);
        for (const s of [-1, 1]) {
          gc(0.05, 0.12, 0.7, MM.brass, s * 1.25, 1.35, WL - 2.45, 16); gc(0.075, 0.05, 0.025, MM.brass, s * 1.25, 1.6875, WL - 2.45, 18); // 촛대 + 촛농 받이
          { const [cx, cz2] = phW2L(w, s * 1.25, WL - 2.45), q = ((w.k * 2 + (s > 0 ? 1 : 0)) * 0.618) % 1; phCandles.push({ p: [cx, 1.70, cz2], r: 0.043 + q * 0.006, h: 0.24 + q * 0.07, col: 0xf2e6cc, fk: 1.15, pool: null }); }
          gc(0.12, 0.09, 0.36, VASE, s * 0.6, 1.2, WL - 2.3, 14);
          for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = i ? 0.13 : 0; const b2 = new T.Mesh(new T.SphereGeometry(0.075, 8, 6), FLW[(i + (s > 0 ? 2 : 0)) % FLW.length]); b2.position.set(s * 0.6 + Math.cos(a) * rr, 1.48 + (i ? 0 : 0.06) + rnd() * 0.04, -(WL - 2.3) + Math.sin(a) * rr); g.add(b2); }
        }
        PF.hang(g, [{ x: 0, y: 1.52, z: -(WL - 2.66), ry: 0, art: 14 + (w.k % 4) }], 0.5, 0.635, { plates: false });
        gb(2.4, 0.38, 0.5, MM.walnut, 0, 0.19, WL - 4.5); gb(2.3, 0.08, 0.44, NAVY, 0, 0.42, WL - 4.5);
        for (const bv of PH_WING.benches) { gb(2.3, 0.1, 0.6, MM.walnut, 0, 0.45, bv); gb(2.2, 0.08, 0.54, NAVY, 0, 0.54, bv); for (const s of [-1, 1]) gb(0.1, 0.4, 0.5, MM.walnut, s * 1.0, 0.2, bv); }
        // 이름 표지 (안쪽 끝 · 원형홀 쪽 입구 위)
        { // 관 이름 = 문 위 벽에 단 간판 (떠 있는 이름표 대신, 2026-12-09)
          const st = canvasTex(1024, 220, (c2, cw, chh) => {
            const txt = PH_SIGNS.col[langIdx()](w.side).replace(/^\S+\s+/, ''), sub = langIdx() === 1 ? '' : PH_SIGNS.col[1](w.side).replace(/^\S+\s+/, '').toUpperCase();
            const gr = c2.createLinearGradient(0, 0, 0, chh); gr.addColorStop(0, '#1d2a66'); gr.addColorStop(1, '#0e1640'); c2.fillStyle = gr; c2.fillRect(0, 0, cw, chh);
            c2.strokeStyle = '#e2bd62'; c2.lineWidth = 10; c2.strokeRect(10, 10, cw - 20, chh - 20); c2.lineWidth = 3; c2.strokeRect(28, 28, cw - 56, chh - 56);
            star(c2, 90, chh / 2, 26, '#f3d27a'); star(c2, cw - 90, chh / 2, 26, '#f3d27a');
            c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = '#f6dc8e';
            c2.font = `700 ${sub ? 78 : 86}px Georgia, 'Noto Serif KR', 'Malgun Gothic', serif`; c2.fillText(txt, cw / 2, sub ? 92 : chh / 2 + 4, cw - 240);
            if (sub) { c2.font = "600 34px Georgia, 'Times New Roman', serif"; c2.fillStyle = '#d9c38a'; c2.fillText(sub, cw / 2, 164, cw - 260); }
          }); st.wrapS = st.wrapT = T.ClampToEdgeWrapping;
          gb(3.9, 0.98, 0.08, MM.gold, 0, 6.45, -0.6);
          const sb = new T.Mesh(new T.PlaneGeometry(3.7, 0.8), sm({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.5 })); sb.position.set(0, 6.45, 0.665); g.add(sb); // 금판에서 1cm → 2.5cm (휴대폰 깜빡임)
        }
        // 문틀: 대리석 기둥 + 금 상인방
        { const OW = PH_WING.ow, OH = PH_WING.oh; for (const s of [-1, 1]) { gc(0.3, 0.3, OH, MM.marble, s * (OW / 2 + 0.3), OH / 2, -0.3, 18); gc(0.42, 0.42, 0.3, MM.gold, s * (OW / 2 + 0.3), 0.15, -0.3); gb(0.7, 0.3, 0.5, MM.gold, s * (OW / 2 + 0.3), OH - 0.05, -0.33); } gb(OW + 1.4, 0.42, 0.5, MM.gold, 0, OH + 0.2, -0.33); gb(OW + 1.0, 0.12, 0.44, MM.marble, 0, OH + 0.47, -0.33); } // 깊이를 줄여 날개 안쪽 벽 · 아치 끝판과 겹치지 않게 (겹치면 줄무늬로 깜빡임)
        // 봉안함 자리 목록 (왼쪽 벽 1~25열, 오른쪽 벽 26~50열)
        for (const s of [-1, 1]) {
          let col = s < 0 ? 0 : NB.cols.reduce((a, b) => a + b, 0);
          for (let b = 0; b < NB.bays; b++) {
            const vc = NB.v0 + b * NB.bay + NB.bay / 2;
            for (let c = 0; c < NB.cols[b]; c++) {
              col++; const v = vc + (c - (NB.cols[b] - 1) / 2) * NB.pitch;
              for (let r = 0; r < NB.rows; r++) { const [x, z] = phW2L(w, s * (WW / 2 - 0.08), v); nlist.push({ hall: w.side, col, row: r + 1, lx: x, y: NB.y0 + r * NB.rp, lz: z, fx: -s * w.tx, fz: -s * w.tz }); }
            }
          }
        }
      }
      const PD2 = 0.3, cgeo = cubbyGeo(PH_NB.cw, PH_NB.ch, PD2, 0.045); // 움푹 들어간 칸 (깊이 30cm, 벽 기둥 앞면과 맞춤)
      const nim = new T.InstancedMesh(cgeo, cubbyMaterials().wide, nlist.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), cc = new T.Color(); const urnBy = {};
      nlist.forEach((n, i) => {
        n.ry = Math.atan2(n.fx, n.fz); q.setFromEuler(e.set(0, n.ry, 0)); const o = new T.Vector3(n.lx - n.fx * 0.075, n.y, n.lz - n.fz * 0.075); m4.compose(o, q, new T.Vector3(1, 1, 1)); nim.setMatrixAt(i, m4);
        (urnBy[n.hall] = urnBy[n.hall] || []).push({ p: o, q: q.clone() });
        n.id = `PT-${n.hall}-${String(n.col).padStart(2, '0')}-${n.row}`; n.inst = i;
      });
      add(nim); phNiches = nlist; pickables.push({ mesh: nim, kind: 'pniche' });
      for (const k in urnBy) for (const m of urnsFor(urnBy[k], cgeo.userData.inner[1], PD2, 0.36)) add(m); // 관마다 따로 → 안 보이는 관은 안 그림
      phSel = new T.Mesh(new T.BoxGeometry(PH_NB.cw + 0.06, PH_NB.ch + 0.06, 0.14), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false })); phSel.visible = false; add(phSel);
    }
    // ---- 꼭짓점 대리석 기둥 · 천장 · 별 돔 · 천창
    for (const [x, z] of PH_COLS.slice(0, 5)) { cyl(0.45, 0.45, RH - 0.8, MM.marble, x, (RH - 0.8) / 2 + 0.4, z, 20); cyl(0.62, 0.62, 0.4, MM.gold, x, 0.2, z); box(1.1, 0.4, 1.1, MM.gold, x, RH - 0.2, z); }
    { const g = new T.ShapeGeometry(pentShape(RR, 12.0)); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 2.5, ps.getY(i) / 2.5); const c = add(new T.Mesh(g, MM.coffer)); c.rotation.x = -Math.PI / 2; c.position.set(0, RH, cz); }
    { const d = add(new T.Mesh(new T.SphereGeometry(12.05, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), MM.dome)); d.scale.set(1, 0.62, 1); d.position.set(0, RH, cz); }
    { const r = add(new T.Mesh(new T.TorusGeometry(12.0, 0.18, 8, 64), MM.gold)); r.rotation.x = Math.PI / 2; r.position.set(0, RH + 0.05, cz); }
    { const o = add(new T.Mesh(new T.CircleGeometry(1.5, 32), sm({ color: 0xfff4dc, emissive: 0xfff0d0, emissiveIntensity: 1.6 }))); o.rotation.x = Math.PI / 2; o.position.set(0, RH + 12.05 * 0.62 - 0.05, cz); glow(0xfff2d8, 6, 0, RH + 6.8, cz, 0.5); }
    // ---- 가운데: 오각 받침대 + 영원의 별(빛나는 크리스털 별) + 촛대
    cyl(2.5, 2.75, 1.1, MM.marble, 0, 0.55, cz, 5).rotation.y = Math.PI / 10;
    cyl(2.58, 2.58, 0.12, MM.gold, 0, 1.12, cz, 5).rotation.y = Math.PI / 10;
    cyl(0.5, 0.75, 0.6, MM.gold, 0, 1.45, cz, 20);
    {
      const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.44 : 1.05; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 2 }); g.center();
      phStar = add(new T.Mesh(g, sm({ color: 0xfff1c8, emissive: 0xffcf6a, emissiveIntensity: 1.7, metalness: 0.3, roughness: 0.15 }))); phStar.position.set(0, 2.9, cz);
      pickables.push({ mesh: phStar, kind: 'phstar' }); glow(0xffd07a, 5.5, 0, 2.9, cz, 0.75);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + Math.PI / 10, x = Math.cos(a) * 3.3, z = cz + Math.sin(a) * 3.3;
      cyl(0.05, 0.16, 1.0, MM.brass, x, 0.5, z, 16); cyl(0.14, 0.1, 0.06, MM.brass, x, 1.02, z, 18);
      { const q = (i * 0.618 + 0.13) % 1; phCandles.push({ p: [x, 1.05, z], r: 0.056 + q * 0.008, h: 0.25 + q * 0.09, col: i % 2 ? 0xf1e4c8 : 0xe9d8b8, fk: 1.2, pool: [0.018, 0.75, 0.22] }); }
    }
    // ---- 깃발 두 개 (성조기 · PetStarway 별 깃발)
    PH_POLES.forEach(([x, z], i) => {
      cyl(0.045, 0.06, 4.4, MM.gold, x, 2.2, z, 10); add(new T.Mesh(new T.SphereGeometry(0.11, 10, 8), MM.gold)).position.set(x, 4.46, z); cyl(0.22, 0.3, 0.12, MM.gold, x, 0.06, z, 14);
      const g = new T.PlaneGeometry(1.9, 1.0, 16, 6); g.translate(0.95, 0, 0); const p = g.attributes.position;
      for (let j = 0; j < p.count; j++) { const px = p.getX(j), py = p.getY(j), k = px / 1.9; p.setZ(j, Math.sin(px * 3.2 + i) * 0.1 * k); p.setY(j, py - k * k * 0.35); }
      g.computeVertexNormals();
      const fm = add(new T.Mesh(g, sm({ map: i ? tx.psFlag : tx.usFlag, side: i ? T.FrontSide : DS, roughness: 0.8 }))); fm.position.set(x + (i ? 0.03 : -0.03), 3.85, z); fm.rotation.y = i ? Math.PI : 0;
      if (i) { const g2 = g.clone(), ix = g2.index.array; for (let j = 0; j < ix.length; j += 3) { const t0 = ix[j + 1]; ix[j + 1] = ix[j + 2]; ix[j + 2] = t0; } const uv2 = g2.attributes.uv; for (let j = 0; j < uv2.count; j++) uv2.setX(j, 1 - uv2.getX(j)); g2.computeVertexNormals(); const bm = add(new T.Mesh(g2, fm.material)); bm.position.copy(fm.position); bm.rotation.y = fm.rotation.y; }
    });
    // ---- 이름표 · 샹들리에 빛
    for (const [x, y, z, k] of PH_CHAND) glow(0xffe2a8, 3.2 * k, x, y + 1.5 * k, z, 0.55);
    phMergeStatic();
    candleKit(phGroup, phCandles, 't4-ph-candle');
  }
  // 명예의 전당의 움직이지 않는 조각(상자 · 기둥 · 판 · 몰딩 수백 개)을 재질별로 한 덩어리로 합침 → 그리기 호출 수백 번이 수십 번으로
  // 클릭되는 것 · 움직이는 것(별) · 투명한 것 · 셰이더 문 · 인스턴스 · 나중에 불러오는 모델은 그대로 둠
  function phMergeStatic(root = phGroup) { // root: 명예의 전당(phGroup) 또는 지하 기록관 한 층
    root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(root.matrixWorld).invert(), m = new T.Matrix4(), base = T.Object3D.prototype.onBeforeRender;
    const skip = new Set(pickables.map((p) => p.mesh)); for (const o of [phStar, phSel, pgInBox]) if (o) skip.add(o);
    const buckets = new Map(), victims = [];
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || skip.has(o) || Array.isArray(o.material) || o.material.isShaderMaterial || o.material.transparent || o.onBeforeRender !== base) return;
      const g = o.geometry, at = g.attributes; if (!at.position || !at.normal || !at.uv || Object.keys(at).length !== 3 || (g.morphAttributes.position || []).length) return;
      for (let p = o; p && p !== root; p = p.parent) if (!p.visible || (p !== o && skip.has(p))) return;
      if (o.matrixWorld.determinant() < 0) return;
      const k = o.material.uuid; if (!buckets.has(k)) buckets.set(k, { mat: o.material, list: [] });
      const ng = g.index ? g.toNonIndexed() : g.clone(); ng.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); buckets.get(k).list.push(ng); victims.push(o);
    });
    let made = 0;
    for (const { mat, list } of buckets.values()) { if (list.length < 2) continue; const mg = mergeGeometries(list, false); if (!mg) continue; root.add(new T.Mesh(mg, mat)); made++; list.done = true; }
    for (const o of victims) { const b = buckets.get(o.material.uuid); if (b.list.done) o.parent.remove(o); }
    for (const b of buckets.values()) b.list.forEach((x) => x.dispose());
    if (root === phGroup) phMergeInfo = { pieces: victims.length, meshes: made };
  }

  // ---------- 펜타곤 지하 별빛 기록관 (2026-12-23 1만 칸 D안, 배치는 t4x-plan.js 표 그대로) ----------
  // 명예의 전당 회랑 양쪽 문 → 지하 1층(5~22관) → 북쪽 내려가는 계단 → 지하 2층(23~40관). 층마다 지도 밖에 따로 지어 두고 계단을 밟으면 옮겨 감
  // 크림 대리석 · 금 · 별 우물반자 · 체크무늬 바닥 · 붉은 가운데 길 · 양면 호두나무 장. 그리기: 층마다 칸 1개(재질 3) + 장 몸통 · 금테 2개 + 관 번호판 1장 + 벽 · 바닥(합침)
  function pentArchive() {
    const MM = phMM; if (!MM) return;
    arcRoot = new T.Group(); arcRoot.name = 't4-archive'; arcRoot.visible = false; scene.add(arcRoot);
    arcList = arcSeats();
    const A = ARC, C = ARC_CELL, W2 = A.W / 2, D2 = A.D / 2, H = A.H, HF = A.half, top = C.y0 - C.h / 2 + C.rows * C.h, base = C.y0 - C.h / 2;
    const cgeo = cubbyGeo(C.w, C.h, C.dep, 0.06), box1 = new T.BoxGeometry(1, 1, 1), m4 = new T.Matrix4(), q0 = new T.Quaternion(), qB = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), v = new T.Vector3(), sc = new T.Vector3();
    const lampM = new T.SpriteMaterial({ map: glowTex(), color: 0xffcf8a, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending });
    for (const f of A.floors) {
      const G = new T.Group(); G.position.set(f.x, 0, f.z); G.userData.n = f.n; G.visible = false; arcRoot.add(G);
      const add = (o) => { G.add(o); return o; };
      const box = (w, h, d, m, x, y, z) => { const b = add(new T.Mesh(new T.BoxGeometry(w, h, d), m)); b.position.set(x, y, z); return b; };
      const flr = (x0, x1, z0, z1) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); return add(new T.Mesh(g, MM.floor)); };
      const wl = (ax, az, bx, bz, y0, y1, m, uw, uh) => { const L = Math.hypot(bx - ax, bz - az), g = new T.PlaneGeometry(L, y1 - y0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / uw, uv.getY(i) * (y1 - y0) / uh); const p = add(new T.Mesh(g, m)); p.position.set((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2); p.rotation.y = Math.atan2(-(bz - az), bx - ax); return p; };
      const run = (ax, az, bx, bz) => { wl(ax, az, bx, bz, 0, 2.6, MM.wood, 2.4, 2.6); wl(ax, az, bx, bz, 2.6, H, MM.plaster, 1.6, 1.6); };
      const hw = A.holeW / 2, hz = -D2 + A.holeL, aw = A.stairW / 2 + 0.3, ah = 4.4, zS = D2 - A.stairL;
      // 바닥 (지하 1층은 북쪽 가운데에 내려가는 계단 구멍) · 천장 · 벽 · 금 몰딩
      if (f.n === 1) { flr(-W2, -hw, -D2, D2); flr(hw, W2, -D2, D2); flr(-hw, hw, hz, D2); } else flr(-W2, W2, -D2, D2);
      { const g = new T.PlaneGeometry(A.W, A.D), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * A.W / 2.5, uv.getY(i) * A.D / 2.5); const c = add(new T.Mesh(g, MM.coffer)); c.rotation.x = Math.PI / 2; c.position.y = H; }
      run(-W2, -D2, W2, -D2); run(-W2, -D2, -W2, D2); run(W2, -D2, W2, D2); run(-W2, D2, -aw, D2); run(aw, D2, W2, D2); wl(-aw, D2, aw, D2, ah, H, MM.plaster, 1.6, 1.6);
      for (const [y, hgt] of [[2.62, 0.14], [H - 0.18, 0.3]]) { box(A.W, hgt, 0.1, MM.gold, 0, y, -D2 + 0.056); box(0.1, hgt, A.D, MM.gold, -W2 + 0.056, y, 0); box(0.1, hgt, A.D, MM.gold, W2 - 0.056, y, 0); const L = W2 - aw; for (const s of [-1, 1]) box(L, hgt, 0.1, MM.gold, s * (aw + L / 2), y, D2 - 0.056); }
      // 옆벽 대리석 붙임기둥 + 벽등
      for (let z = -D2 + 4; z <= D2 - 4; z += 6) for (const s of [-1, 1]) { box(0.32, H - 0.5, 0.62, MM.marble, s * (W2 - 0.16), (H - 0.5) / 2, z); box(0.42, 0.3, 0.8, MM.gold, s * (W2 - 0.2), H - 0.5, z); const g = add(new T.Sprite(lampM)); g.position.set(s * (W2 - 0.45), 3.9, z); g.scale.set(1.3, 1.3, 1); }
      // 가운데 붉은 길 + 금 테
      { const z1 = zS, z0 = f.n === 1 ? hz + 0.4 : -D2 + 1.2, L = z1 - z0, zc = (z0 + z1) / 2; const cw = A.gap + 0.2; box(cw, 0.03, L, MM.carpet, 0, 0.016, zc); for (const s of [-1, 1]) box(0.12, 0.035, L, MM.gold, s * (cw / 2 + 0.06), 0.018, zc); } // 가운데 길이 넓어진 만큼 붉은 길도 (2.6→3.6m)
      // 남쪽: 올라가는 대리석 계단 (밟으면 지하 1층은 회랑, 지하 2층은 지하 1층으로) · 금 아치 · 계단 위 빛나는 문
      for (let i = 0; i < 8; i++) box(A.stairW, (i + 1) * 0.3, 0.6, MM.marble, 0, (i + 1) * 0.15, zS + (i + 0.5) * 0.6);
      for (const s of [-1, 1]) { const st = add(new T.Mesh(box1, MM.marble)); st.scale.set(0.24, 0.5, Math.hypot(A.stairL, 2.4)); st.rotation.x = -Math.atan2(2.4, A.stairL); st.position.set(s * (A.stairW / 2 + 0.12), 1.2 + 0.25, zS + A.stairL / 2); const hr = add(new T.Mesh(box1, MM.gold)); hr.scale.set(0.09, 0.09, Math.hypot(A.stairL, 2.4)); hr.rotation.x = st.rotation.x; hr.position.set(s * (A.stairW / 2 + 0.12), 1.2 + 1.05, zS + A.stairL / 2); box(0.3, 1.2, 0.3, MM.marble, s * (A.stairW / 2 + 0.12), 0.6, zS + 0.15); }
      for (const s of [-1, 1]) { box(0.36, ah, 0.4, MM.gold, s * (aw + 0.18), ah / 2, D2 - 0.1); wl(s * aw, D2, s * aw, D2 + 3, 0, ah, MM.plaster, 1.6, 1.6); }
      box(2 * aw + 0.72, 0.42, 0.4, MM.gold, 0, ah + 0.21, D2 - 0.1); box(2 * aw, 0.2, 3, MM.marble, 0, 2.3, D2 + 1.5);
      { const c = add(new T.Mesh(new T.PlaneGeometry(2 * aw, 3), MM.coffer)); c.rotation.x = Math.PI / 2; c.position.set(0, ah, D2 + 1.5); }
      { const lit = add(new T.Mesh(new T.PlaneGeometry(2 * aw - 0.4, ah - 2.5), new T.MeshBasicMaterial({ color: 0xffdca6 }))); lit.position.set(0, 2.4 + (ah - 2.5) / 2, D2 + 2.98); lit.rotation.y = Math.PI; const g = add(new T.Sprite(lampM)); g.position.set(0, 3.4, D2 + 2.2); g.scale.set(3.4, 3.4, 1); }
      { const pq = wallPlaque((li) => f.n === 1 ? (li ? (PH_SIGNS.title[li] || PH_SIGNS.title[1]) : '명예의 전당으로 올라가기') : `${arcFloorName(1, li)} ↑`, 3.2, MM.gold); pq.position.set(0, ah + 0.95, D2 - 0.05); pq.rotation.y = Math.PI; add(pq); }
      // 지하 1층 북쪽: 지하 2층으로 내려가는 계단 (구멍 · 계단 · 옆벽 · 난간 · 아래 빛)
      if (f.n === 1) {
        const n = 10, sd = A.holeL / n, rise = 0.325;
        for (let i = 0; i < n; i++) box(A.holeW, 0.3, sd, MM.marble, 0, -(i + 1) * rise - 0.15 + 0.3 - 0.3, hz - (i + 0.5) * sd);
        for (const s of [-1, 1]) wl(s * hw, hz, s * hw, -D2, -3.8, 0, MM.plaster, 1.6, 1.6);
        wl(-hw, -D2, hw, -D2, -3.8, 0, MM.plaster, 1.6, 1.6); wl(-hw, hz, hw, hz, -3.8, 0, MM.plaster, 1.6, 1.6);
        { const lit = add(new T.Mesh(new T.PlaneGeometry(A.holeW - 0.3, 2.2), new T.MeshBasicMaterial({ color: 0xffdca6 }))); lit.position.set(0, -n * rise + 1.1, -D2 + 0.03); const g = add(new T.Sprite(lampM)); g.position.set(0, -2.2, -D2 + 1.0); g.scale.set(3, 3, 1); }
        for (const s of [-1, 1]) { box(0.24, 0.1, A.holeL, MM.marble, s * (hw + 0.17), 1.0, (hz - D2) / 2); box(0.09, 0.05, A.holeL, MM.gold, s * (hw + 0.17), 1.07, (hz - D2) / 2); for (let z = hz - 0.12; z > -D2; z -= 0.9) box(0.16, 0.95, 0.16, MM.marble, s * (hw + 0.17), 0.475, z); }
        { const pq = wallPlaque((li) => `${arcFloorName(2, li)} ↓`, 2.6, MM.gold); pq.position.set(0, 3.1, -D2 + 0.05); add(pq); } // 구멍 너머 북쪽 벽
      }
      { const pq = wallPlaque((li) => `${ARC_NAME[li] || ARC_NAME[1]} · ${arcFloorName(f.n, li)}`, 5.6, MM.gold); pq.position.set(f.n === 1 ? -14 : 0, 5.0, -D2 + 0.05); add(pq); }
      // 양면 봉안장: 몸통 · 금테 (InstancedMesh 2개) + 칸 (InstancedMesh 1개, 칸 순서 = arcList 순서)
      const halls = []; for (let k = 0; k < A.lines * 2; k++) halls.push(arcHall(f.h0 + k));
      const wood = [], gold = [], dd = 2 * HF;
      for (const I of halls) {
        const xc = I.x0 + ARC_LEN / 2, zc = I.zc;
        wood.push([xc, (base + top) / 2, zc, ARC_LEN, top - base, 0.12], [xc, base / 2, zc, ARC_LEN + 0.3, base, dd + 0.08], [xc, top + 0.11, zc, ARC_LEN + 0.4, 0.22, dd + 0.14]);
        for (const ex of [I.x0 - 0.15, I.x0 + ARC_LEN + 0.15]) { wood.push([ex, (top + 0.2) / 2, zc, 0.3, top + 0.2, dd + 0.06]); gold.push([ex, top + 0.3, zc, 0.36, 0.08, dd + 0.1]); }
        gold.push([xc, top + 0.245, zc, ARC_LEN + 0.44, 0.05, dd + 0.18], [xc, base + 0.02, zc, ARC_LEN + 0.32, 0.04, dd + 0.1]);
      }
      const inst = (list, mat) => { const im = new T.InstancedMesh(box1, mat, list.length); list.forEach((p, i) => { m4.compose(v.set(p[0], p[1], p[2]), q0, sc.set(p[3], p[4], p[5])); im.setMatrixAt(i, m4); }); im.computeBoundingSphere(); return add(im); };
      inst(wood, MM.walnut); inst(gold, MM.gold);
      const L = arcList.filter((s) => s.floor === f.n), cim = new T.InstancedMesh(cgeo, cubbyMaterials().wide, L.length); sc.set(1, 1, 1);
      L.forEach((s, i) => { m4.compose(v.set(s.x, s.y, s.z + s.nz * (HF - C.dep)), s.nz > 0 ? q0 : qB, sc); cim.setMatrixAt(i, m4); });
      cim.computeBoundingSphere(); add(cim); pickables.push({ mesh: cim, kind: 'aniche', floor: f.n, list: L });
      // 관 번호판: 한 장짜리 글자판(관 18개)을 장 꼭대기 앞 · 뒤에 붙임 (그리기 1번). 언어 바뀌면 다시 그림
      { const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 64 * halls.length; const g2 = cv2.getContext('2d'), tex = new T.CanvasTexture(cv2); tex.colorSpace = T.SRGBColorSpace;
        const draw = () => { halls.forEach((I, k) => { const y = k * 64; g2.fillStyle = '#16204a'; g2.fillRect(0, y, 256, 64); g2.strokeStyle = '#d9b25a'; g2.lineWidth = 4; g2.strokeRect(4, y + 4, 248, 56); g2.fillStyle = '#f6dc98'; g2.font = '700 34px Georgia, "Noto Serif KR", serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(arcHallName(f.h0 + k, langIdx()), 128, y + 33, 236); }); tex.needsUpdate = true; };
        draw(); LANG_REDRAW.push(draw);
        const geos = []; halls.forEach((I, k) => { for (const nz of [1, -1]) { const g = new T.PlaneGeometry(1.5, 0.36), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / halls.length); if (nz < 0) g.rotateY(Math.PI); g.translate(I.x0 + ARC_LEN / 2, top + 0.11, I.zc + nz * (HF + 0.076)); geos.push(g); }
          for (const xo of [-ARC_LEN / 4, ARC_LEN / 4]) { const g = new T.PlaneGeometry(2.4, 0.58), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / halls.length); g.rotateX(-Math.PI / 2); g.translate(I.x0 + ARC_LEN / 2 + xo, top + 0.28, I.zc); geos.push(g); } }); // 꼭대기 위에도 (위에서 볼 때)
        add(new T.Mesh(mergeGeometries(geos), new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.5 }))); geos.forEach((g) => g.dispose()); }
      phMergeStatic(G);
    }
    arcSel = new T.Mesh(new T.BoxGeometry(C.w + 0.06, C.h + 0.06, 0.14), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false })); arcSel.visible = false;
  }
  function arcShow() { if (!arcRoot) return; arcRoot.visible = arcF > 0; for (const G of arcRoot.children) G.visible = G.userData.n === arcF; }
  function arcMark(s) { const G = arcRoot?.children.find((g) => g.userData.n === s.floor); if (!G || !arcSel) return; G.add(arcSel); arcSel.position.set(s.x, s.y, s.z + s.nz * (ARC.half + 0.03)); arcSel.rotation.y = s.nz > 0 ? 0 : Math.PI; arcSel.visible = true; if (phSel) phSel.visible = false; }
  // 계단 · 문을 밟으면 옮겨 감: 회랑 문 → 지하 1층 남쪽 / 지하 1층 남쪽 계단 → 회랑 / 지하 1층 북쪽 구멍 → 지하 2층 남쪽 / 지하 2층 남쪽 계단 → 지하 1층 북쪽
  function arcGo(n, at) { const f = ARC.floors[n - 1]; hallJump(at === 'S' ? { x: f.x, z: f.z + ARC.D / 2 - ARC.stairL - 6.4, yaw: 0 } : { x: f.x, z: f.z - ARC.D / 2 + ARC.holeL + 1.6, yaw: Math.PI }); notify(ARC_HELLO[langIdx()](n)); }
  function arcTrig() {
    if (!arcRoot) return;
    if (!arcF) { if (!phInside) return; const lx = player.x - PHL.x, lz = player.z - PHL.z; if (Math.abs(lx) > 5.3 && Math.abs(lx) < 7.5 && Math.abs(lz - PH_ARC_DOOR.z) < PH_ARC_DOOR.w / 2) { arcDoorSide = Math.sign(lx); arcGo(1, 'S'); } return; }
    const f = ARC.floors[arcF - 1], lx = player.x - f.x, lz = player.z - f.z;
    if (Math.abs(lx) < ARC.stairW / 2 && lz > ARC.D / 2 - ARC.stairL + 0.4) { if (arcF === 1) hallJump({ x: PHL.x + arcDoorSide * 3.4, z: PHL.z + PH_ARC_DOOR.z, yaw: arcDoorSide * Math.PI / 2 }); else arcGo(1, 'N'); }
    else if (arcF === 1 && Math.abs(lx) < ARC.holeW / 2 && lz < -ARC.D / 2 + ARC.holeL - 0.3) arcGo(2, 'S');
  }

  // ---------- 산책로 → 펜타곤 섬 다리 · 펜타곤 정문 (2026-12-09) ----------
  // 산책로 난간 틈(z 18.6~25.4, map v11)에서 출발하는 돌 아치 다리 → 섬 위 포장길 → 원형 광장 → 북서쪽 면의 정문(포르티코). 정문 빛 커튼 = 명예의 전당 입구
  // ---------- 펜타곤 위 홀로그램 (2026-12-09 태현님 요청, v3: 크게 + Blender 모형) ----------
  // Blender로 만든 펜타곤 축소 모형(tmp/scripts/pent_holo.py → assets/theme4/models/pentagon-holo-v1.glb):
  // 5겹 고리 · 빛우물 · 방사 복도 10개 · 정문 현관 5개 · 옥상 설비 · 안뜰 정자와 나무. 높이는 3배로 키워 아래에서도 벽과 창이 보이게 함.
  // 재질: 가장자리 빛(프레넬) + 층마다 창문 불빛 격자 + 흐르는 스캔선 + 아래→위로 지나가는 밝은 띠 + 가끔 글리치 + 건물 윤곽선
  let holo = null;
  const holoU = { uT: { value: 0 }, uMinY: { value: 0 }, uMaxY: { value: 1 } };
  function holoSurfMat() {
    return new T.ShaderMaterial({
      uniforms: { ...holoU },
      vertexShader: `uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vO; varying vec3 vNo;
        void main(){
          vO = position; vNo = normal;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz);
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `uniform float uT; uniform float uMinY; uniform float uMaxY; varying vec3 vN; varying vec3 vV; varying vec3 vW; varying vec3 vO; varying vec3 vNo;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          float h = clamp((vW.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0);
          float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
          // 창문: 벽(옆면)에만, 층 높이 0.0236 · 창 간격 0.0115 (모형 단위)
          float wall = 1.0 - smoothstep(0.3, 0.7, abs(vNo.y));
          float fl = vO.y / 0.0236, along = (abs(vNo.x) > abs(vNo.z) ? vO.z : vO.x) / 0.0115;
          vec2 cell = vec2(floor(along), floor(fl)); vec2 f = fract(vec2(along, fl));
          float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.3, f.y) * step(f.y, 0.75);
          float lit = step(0.35, hash(cell)) * (0.6 + 0.4 * sin(uT * 0.7 + hash(cell + 3.1) * 30.0));
          float floorLine = (1.0 - smoothstep(0.0, 0.07, f.y)) * 0.6;
          float windows = wall * (win * lit * 0.55 + floorLine * 0.35) * step(0.004, vO.y);
          float scan = smoothstep(0.85, 1.0, sin(vW.y * 6.0 - uT * 3.0)) * 0.35;
          float sweepY = fract(uT * 0.16) * 1.4 - 0.2; float sweep = exp(-pow((h - sweepY) * 12.0, 2.0));
          float flick = 0.93 + 0.07 * sin(uT * 31.0) * sin(uT * 7.3);
          float gl = step(0.97, fract(sin(floor(uT * 5.0) * 91.7) * 4375.5)) * step(0.6, fract(sin(floor(vW.y * 0.8) * 12.9 + floor(uT * 5.0)) * 437.5));
          float under = mix(0.18, 1.0, step(-0.5, vNo.y));
          float roof = step(0.5, vNo.y) * 0.16;
          float a = (0.06 + roof + fr * 0.6 + windows * 1.1 + scan * 0.7 + sweep * 0.45 + gl * 0.25) * flick * under;
          vec3 col = mix(vec3(0.16, 0.5, 1.0), vec3(0.72, 0.96, 1.0), clamp(fr + windows * 0.8 + sweep, 0.0, 1.0)) * (1.0 + sweep * 0.7);
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, toneMapped: false,
    });
  }
  function holoLineMat(op) {
    return new T.ShaderMaterial({
      uniforms: { ...holoU }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uT; uniform float uMinY; uniform float uMaxY; varying vec3 vW;
        void main(){ float h = clamp((vW.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0); float sweepY = fract(uT * 0.16) * 1.4 - 0.2; float sweep = exp(-pow((h - sweepY) * 12.0, 2.0));
          float a = ${op.toFixed(2)} * (0.8 + 0.2 * sin(uT * 2.0 + vW.y * 0.5)) + sweep * 0.7; gl_FragColor = vec4(vec3(0.6, 0.92, 1.0) * a, a); }`,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    });
  }
  function glowTex() { // 둥근 빛 (가운데 밝고 바깥으로 사라짐)
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(190,240,255,1)'); gr.addColorStop(0.25, 'rgba(90,180,255,.5)'); gr.addColorStop(0.6, 'rgba(40,110,255,.14)'); gr.addColorStop(1, 'rgba(20,60,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function pentHolo() {
    const p = U.pentagon, R = 52, Y = p.h + 20, VS = 2;
    const g = new T.Group(); g.position.set(p.x, Y, p.z); scene.add(g);
    // 아래에서 올려다보면 바닥면만 보여서, 모형을 보는 사람 쪽으로 26° 기울이고 천천히 따라 돌게 함 (윗면 5겹 고리가 보임)
    const tilt = new T.Group(); tilt.rotation.order = 'YXZ'; tilt.position.y = 6; g.add(tilt);
    const spin = new T.Group(); tilt.add(spin);
    holo = { g, tilt, spin, rings: [], pts: null, p, Y, yaw: null };
    const pent = (r) => Array.from({ length: 5 }, (_, k) => { const a = -(p.rot + 2 * Math.PI * k / 5); return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
    // 투사대: 빛 원반 + 천천히 도는 가는 오각 고리 2개
    { const m = new T.Mesh(new T.CircleGeometry(R * 1.2, 64), new T.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = -1.0; m.renderOrder = 4; g.add(m); }
    for (const [f, w, sp] of [[1.14, 0.45, 0.04], [1.22, 0.2, -0.06]]) {
      const s = new T.Shape(pent(R * f)); s.holes.push(new T.Path(pent(R * f - w).reverse()));
      const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: 0x8fe6ff, transparent: true, opacity: 0.65, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
      m.rotation.x = -Math.PI / 2; const pv = new T.Group(); pv.position.y = -0.8; pv.add(m); g.add(pv); holo.rings.push([pv, sp]);
    }
    // 지붕에서 올라오는 부드러운 빛기둥 (가장자리로 갈수록 사라짐)
    { const hgt = Y - p.h - 1.0, geo = new T.CylinderGeometry(R * 1.05, R * 0.55, hgt, 48, 1, true);
      const mat = new T.ShaderMaterial({ uniforms: { ...holoU }, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform float uT; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 3.0) * 0.13 * smoothstep(0.0, 0.35, vU.y) * smoothstep(1.0, 0.75, vU.y) * (0.8 + 0.2 * sin(vU.y * 30.0 - uT * 4.0)); gl_FragColor = vec4(vec3(0.35, 0.72, 1.0) * a, a); }',
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false });
      const m = new T.Mesh(geo, mat); m.position.y = -hgt / 2 - 1.0; m.renderOrder = 3; g.add(m); }
    // 떠오르는 빛 알갱이
    { const N = 160, pos = new Float32Array(N * 3), sp = []; for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R * 0.95; pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 22 - 1; pos[i * 3 + 2] = Math.sin(a) * r; sp.push(0.5 + Math.random() * 1.2); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ color: 0xbff4ff, size: 0.45, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); pts.renderOrder = 8; g.add(pts); holo.pts = { pts, sp }; }
    // 펜타곤 모형 → 홀로그램 재질 + 윤곽선. 꼭짓점 방향을 아래 건물과 맞춤
    loadModel('holo', 'pentagon-holo-v1.glb', (s) => {
      const base = fitModel(s, R * 2.12, 'len'); base.scale.y = VS; base.rotation.y = -Math.PI / 2 - p.rot;
      const surf = holoSurfMat(), line = holoLineMat(0.5);
      const meshes = []; base.traverse((o) => { if (o.isMesh) meshes.push(o); });
      // 먼저 깊이만 그려서(색 없음) 앞쪽 면만 빛나게 함 — 겹친 벽이 전부 더해져 하얗게 타는 것 방지
      const depthM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
      for (const o of meshes) { const dm = new T.Mesh(o.geometry, depthM); dm.renderOrder = 5; o.add(dm); }
      for (const o of meshes) { o.material = surf; o.castShadow = o.receiveShadow = false; o.renderOrder = 6; const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 30), line); e.renderOrder = 7; o.add(e); pickables.push({ mesh: o, kind: 'pentagon' }); }
      spin.add(base);
      const bb = new T.Box3().setFromObject(base); holoU.uMinY.value = Y + bb.min.y; holoU.uMaxY.value = Y + bb.max.y;
    });
  }
  function holoTick(t, dt) {
    if (!holo) return;
    holoU.uT.value = t;
    holo.g.position.y = holo.Y + Math.sin(t * 0.6) * 0.5;
    { const want = Math.atan2(camera.position.x - holo.g.position.x, camera.position.z - holo.g.position.z);
      if (holo.yaw == null) holo.yaw = want; let d = want - holo.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); holo.yaw += d * Math.min(1, dt * 0.8);
      holo.tilt.rotation.y = holo.yaw; holo.tilt.rotation.x = 0.45; holo.spin.rotation.y = -holo.yaw + Math.sin(t * 0.05) * 0.3; }
    for (const [r, sp] of holo.rings) r.rotation.y = t * sp;
    const P = holo.pts; if (P) { const a = P.pts.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + P.sp[i] * Math.min(dt, 0.1) * 1.6; if (y > 21) y -= 22; a.setY(i, y); } a.needsUpdate = true; }
  }


  // ---------- 백악관 창문 마감 (2026-12-13 태현님 요청: 마감 안 된 그래픽 정리) ----------
  // 지도 모델의 창은 벽에 붙은 평평한 빛 판뿐이라 '구멍 난 벽'처럼 보였음 → 흰 대리석 창틀 · 창살 · 창턱 · 머릿돌(1층은 삼각 박공)을 붙임. 인스턴스 2개로 그려 가벼움
  function whWindowTrim() {
    const W = [];
    const up = [11.76, 14.56], lo = [3.5, 9.1];
    for (const x of [-21.84, -9.8, 9.8, 21.84]) W.push({ a: 'z', n: -17.93, s: 1, c: x, w: 1.96, y: up });
    for (const x of [-8.4, 8.4]) W.push({ a: 'z', n: -17.93, s: 1, c: x, w: 1.68, y: [2.1, 7.7], ped: true });
    for (const sx of [-1, 1]) for (const z of [-23.6, -29.2, -34.8, -40.4, -45.3]) { W.push({ a: 'x', n: sx * 23.869, s: sx, c: z, w: 1.96, y: up }); W.push({ a: 'x', n: sx * 23.869, s: sx, c: z, w: 1.96, y: lo, ped: true }); }
    for (const x of [-19.6, -14, -8.4, -2.8, 2.8, 8.4, 14, 19.6]) { W.push({ a: 'z', n: -48.871, s: -1, c: x, w: 1.96, y: up }); W.push({ a: 'z', n: -48.871, s: -1, c: x, w: 1.96, y: lo, ped: true }); }
    const trim = [], bars = [];
    // u = 벽을 따라, v = 위, d = 벽 밖으로 (창 유리 면 기준)
    const put = (arr, wn, u, v, d, su, sv, sd, rz = 0) => arr.push({ wn, u, v, d, su, sv, sd, rz });
    for (const wn of W) {
      const w = wn.w, y0 = wn.y[0], y1 = wn.y[1], h = y1 - y0, fw = 0.16;
      put(trim, wn, -w / 2 - fw / 2, (y0 + y1) / 2, 0, fw, h + fw * 2, 0.16); put(trim, wn, w / 2 + fw / 2, (y0 + y1) / 2, 0, fw, h + fw * 2, 0.16);
      put(trim, wn, 0, y1 + fw / 2, 0, w + fw * 2, fw, 0.16); put(trim, wn, 0, y0 - fw / 2, 0, w + fw * 2, fw, 0.16);
      put(trim, wn, 0, y0 - fw - 0.07, 0.07, w + 0.56, 0.14, 0.3);                       // 창턱
      put(trim, wn, 0, y1 + fw + 0.08, 0.07, w + 0.6, 0.16, 0.3);                          // 머릿돌
      if (wn.ped) { const pw = (w + 0.7) / 2, ang = 0.32, len = pw / Math.cos(ang); for (const k of [-1, 1]) put(trim, wn, k * pw / 2, y1 + fw + 0.16 + Math.tan(ang) * pw / 2, 0.06, len + 0.06, 0.13, 0.26, -k * ang); }
      else put(trim, wn, 0, y1 + fw + 0.22, 0.05, w + 0.36, 0.1, 0.22);
      put(bars, wn, 0, (y0 + y1) / 2, 0.015, 0.06, h, 0.03);                             // 세로 창살
      const nh = Math.max(1, Math.round(h / 0.95) - 1); for (let i = 1; i <= nh; i++) put(bars, wn, 0, y0 + h * i / (nh + 1), 0.015, w, 0.06, 0.03);
    }
    const unit = new T.BoxGeometry(1, 1, 1);
    const mk = (list, mat) => {
      const im = new T.InstancedMesh(unit, mat, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3();
      list.forEach((b, i) => {
        const wn = b.wn, d = wn.n + wn.s * b.d;
        if (wn.a === 'z') { p.set(wn.c + wn.s * b.u, b.v, d); e.set(0, wn.s > 0 ? 0 : Math.PI, b.rz); }
        else { p.set(d, b.v, wn.c - wn.s * b.u); e.set(0, wn.s * Math.PI / 2, b.rz); }
        q.setFromEuler(e); m4.compose(p, q, sc.set(b.su, b.sv, b.sd)); im.setMatrixAt(i, m4);
      });
      im.castShadow = false; im.receiveShadow = true; im.name = 't4-wh-wintrim'; scene.add(im); return im;
    };
    mk(trim, M.M_wh_trim);
    mk(bars, new T.MeshStandardMaterial({ color: 0xf2ede2, roughness: 0.55, emissive: 0xe8e0d0, emissiveIntensity: 0.42 }));
  }
  function pentBridge() {
    const B = PBR, L1 = B.L1, W = B.W, sm = (o) => new T.MeshStandardMaterial(o), li = langIdx();
    // 2026-12-09: Poly Haven CC0 sandstone_blocks_08 (돌다리 몸체) · cobblestone_floor_08 (바닥) 실사 텍스처, 난간은 백악관과 같은 흰 대리석
    const stoneT = artTex('pb-stone-d.jpg', true, 0.4), stoneN = artTex('pb-stone-n.jpg', false, 0.4);
    // (2026-12-23 대표 의견: 주황 받침 · 노란 기둥 · 파란 자갈이 부자연스러움) 돌은 주황빛 자체 발광을 줄여 회백색 사암으로, 금은 번쩍이는 노랑 → 오래된 황동, 자갈은 달빛에 파랗게 뜨지 않게 따뜻한 회갈색
    const STONE = sm({ map: stoneT, normalMap: stoneN, normalScale: new T.Vector2(1.3, 1.3), emissiveMap: stoneT, color: 0xe6e0d6, roughness: 0.88, emissive: 0x7a7266, emissiveIntensity: 0.45 });
    const mT = marbleTex(), MARB = sm({ map: mT, emissiveMap: mT, color: 0xffffff, roughness: 0.25, emissive: 0x8a7d66, emissiveIntensity: 0.4 });
    const GOLD = sm({ color: 0xd2ad6a, metalness: 0.7, roughness: 0.34, emissive: 0x6e5224, emissiveIntensity: 0.5 });
    const IRON = sm({ color: 0x1d1d22, metalness: 0.6, roughness: 0.4 });
    const paveT = artTex('pb-pave-d.jpg'), paveN = artTex('pb-pave-n.jpg', false);
    const PAVE = sm({ map: paveT, normalMap: paveN, emissiveMap: paveT, color: 0xf2e6d4, emissive: 0x5e554a, emissiveIntensity: 0.34, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const NAVY = sm({ color: 0x1a2660, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const GLINE = sm({ color: 0xcaa465, metalness: 0.7, roughness: 0.34, emissive: 0x5c4420, emissiveIntensity: 0.42, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const warm = new T.SpriteMaterial({ map: glowTex(), color: 0xffcf7a, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const glowAt = (par, x, y, z, s, m = warm) => { const sp = new T.Sprite(m); sp.position.set(x, y, z); sp.scale.set(s, s, 1); par.add(sp); return sp; };
    // 다리 자체 좌표: x = 다리 따라(s), z = 가로(u)
    const g = new T.Group(); g.position.set(B.S[0], 0, B.S[1]); g.rotation.y = Math.atan2(-B.uz, B.ux); scene.add(g);
    const box = (par, w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; };
    const cyl = (par, r0, r1, h, m, x, y, z, seg = 14) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); par.add(c); return c; };
    // ---- 몸체: 아치 다섯 개 돌다리 (옆모습 Shape → 두께만큼 밀어냄)
    {
      const sh = new T.Shape(), N = 48, NA = 5, pw = 2.4;
      sh.moveTo(-0.6, -1.6); sh.lineTo(-0.6, -0.02);
      for (let i = 0; i <= N; i++) { const s = L1 * i / N; sh.lineTo(s, brDeck(s) - 0.02); }
      sh.lineTo(L1 + 0.6, -0.02); sh.lineTo(L1 + 0.6, -1.6);
      const piers = Array.from({ length: NA + 1 }, (_, i) => L1 * i / NA);
      for (let i = NA - 1; i >= 0; i--) {
        const a = piers[i] + (i === 0 ? 1.8 : pw / 2), b = piers[i + 1] - (i === NA - 1 ? 1.8 : pw / 2), m = (a + b) / 2, hw = (b - a) / 2, top = Math.max(-0.9, brDeck(m) - 0.95);
        sh.lineTo(b, -1.6); for (let k = 1; k < 18; k++) { const th = Math.PI * k / 18; sh.lineTo(m + hw * Math.cos(th), -1.6 + (top + 1.6) * Math.sin(th)); } sh.lineTo(a, -1.6);
      }
      sh.closePath();
      const geo = new T.ExtrudeGeometry(sh, { depth: W - 0.3, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -(W - 0.3) / 2);
      const body = new T.Mesh(geo, STONE); body.receiveShadow = true; g.add(body);
      // 교각 머리 금 띠 + 물가 받침
      for (let i = 1; i < NA; i++) for (const s2 of [-1, 1]) { box(g, pw + 0.3, 0.9, 0.35, STONE, piers[i], -0.9, s2 * (W / 2 - 0.05)); }
    }
    // ---- 다리 바닥 띠 (곡선을 따라가는 띠)
    const ribbon = (u0, u1, yo, m, s0, s1, N = 64) => {
      const pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const s = s0 + (s1 - s0) * i / N, y = brDeck(s) + yo; pos.push(s, y, u0, s, y, u1); uv.push(s / 2.4, u0 / 2.4, s / 2.4, u1 / 2.4); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
      const me = new T.Mesh(ge, m); me.receiveShadow = true; g.add(me); return me;
    };
    ribbon(-W / 2, W / 2, 0.0, PAVE, -1.6, L1 + 0.6);                 // 다리 위 포장
    ribbon(-0.9, 0.9, 0.01, NAVY, 0.2, L1 - 0.2);                   // 남색 카펫 (다리 위만)
    for (const s2 of [-1, 1]) ribbon(s2 > 0 ? 0.9 : -1.02, s2 > 0 ? 1.02 : -0.9, 0.012, GLINE, 0.2, L1 - 0.2); // 금 줄
    // ---- 난간: 받침 · 난간동자(기둥) · 손잡이 (InstancedMesh)
    {
      const NS = 44, unit = new T.BoxGeometry(1, 1, 1), plinth = new T.InstancedMesh(unit, STONE, NS * 2), rail = new T.InstancedMesh(unit, MARB, NS * 2);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      let k = 0;
      for (const s2 of [-1, 1]) for (let i = 0; i < NS; i++) {
        const sa = -0.4 + (L1 + 0.8) * i / NS, sb = -0.4 + (L1 + 0.8) * (i + 1) / NS, ya = brDeck(sa), yb = brDeck(sb), len = Math.hypot(sb - sa, yb - ya) + 0.02, pit = Math.atan2(yb - ya, sb - sa), sm2 = (sa + sb) / 2, ym = (ya + yb) / 2;
        q.setFromEuler(e.set(0, 0, pit));
        m4.compose(v.set(sm2, ym + 0.14, s2 * (W / 2 - 0.22)), q, sc.set(len, 0.3, 0.44)); plinth.setMatrixAt(k, m4);
        m4.compose(v.set(sm2, ym + 1.0, s2 * (W / 2 - 0.22)), q, sc.set(len, 0.14, 0.36)); rail.setMatrixAt(k, m4); k++;
      }
      g.add(plinth, rail);
      const pts = []; for (const s2 of [-1, 1]) for (let s = 0.3; s < L1 - 0.2; s += 0.42) pts.push([s, brDeck(s) + 0.61, s2 * (W / 2 - 0.22)]);
      // 화병 모양 난간동자 (Lathe)
      const bp = [[0, 0], [0.09, 0], [0.09, 0.06], [0.06, 0.09], [0.055, 0.13], [0.085, 0.24], [0.095, 0.3], [0.07, 0.4], [0.045, 0.47], [0.05, 0.52], [0.075, 0.55], [0.075, 0.6], [0.09, 0.61], [0.09, 0.64], [0, 0.64]].map(([r, y]) => new T.Vector2(r, y - 0.32));
      const bal = new T.InstancedMesh(new T.LatheGeometry(bp, 10), MARB, pts.length);
      pts.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); bal.setMatrixAt(i, m4); }); g.add(bal);
    }
    // ---- 가로등 (교각 위) · 양 끝 대리석 기둥 + 금 별
    for (let i = 1; i < 5; i++) for (const s2 of [-1, 1]) {
      const s = L1 * i / 5, y0 = brDeck(s);
      box(g, 0.6, 0.5, 0.6, STONE, s, y0 + 0.25, s2 * (W / 2 - 0.22)); glowAt(g, s, y0 + 4.1, s2 * (W / 2 - 0.22), 2.4);
    }
    // 교각 위 가로등 = 광장과 같은 빅토리아식 가로등 모델 (옛 쇠막대 + 금 상자 대신)
    getLamp().then(({ parts, gy }) => {
      const k = 3.6 / gy, list = [];
      for (let i = 1; i < 5; i++) for (const s2 of [-1, 1]) { const s = L1 * i / 5; list.push(new T.Matrix4().compose(new T.Vector3(s, brDeck(s) + 0.5, s2 * (W / 2 - 0.22)), new T.Quaternion(), new T.Vector3(k, k, k))); }
      instAll(parts, list, { parent: g });
    }).catch(() => { for (let i = 1; i < 5; i++) for (const s2 of [-1, 1]) { const s = L1 * i / 5, y0 = brDeck(s); cyl(g, 0.06, 0.1, 3.4, IRON, s, y0 + 2.2, s2 * (W / 2 - 0.22), 10); box(g, 0.34, 0.5, 0.34, GOLD, s, y0 + 4.1, s2 * (W / 2 - 0.22)); } });
    for (const s of [-0.3, L1 + 0.3]) for (const s2 of [-1, 1]) {
      box(g, 1.0, 3.0, 1.0, MARB, s, 1.5, s2 * (W / 2 + 0.1)); box(g, 1.2, 0.25, 1.2, GOLD, s, 3.1, s2 * (W / 2 + 0.1)); box(g, 1.2, 0.25, 1.2, STONE, s, 0.12, s2 * (W / 2 + 0.1)); // 받침은 돌
      const st = new T.Mesh(new T.OctahedronGeometry(0.34, 0), GOLD); st.position.set(s, 3.6, s2 * (W / 2 + 0.1)); g.add(st); glowAt(g, s, 3.6, s2 * (W / 2 + 0.1), 2.0);
    }
    { const sg = signSprite(() => SIGNS.pbridge[langIdx()], 5.2); sg.position.set(-0.3, 4.4, 0); g.add(sg); }
    // ---- 다리 끝 → 정문까지 곧은 돌길 (원형 광장 · 가로등 없앰, 2026-12-09)
    {
      const Wk = BR_WALK, ws = W, st = -0.6, len = Wk.L - st, ge = new T.PlaneGeometry(ws, len); ge.rotateX(-Math.PI / 2);
      const uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ws / 2.4, uv.getY(i) * len / 2.4);
      // 2026-12-13 길 마감: 돌길을 펜타곤 앞마당 판석(y 0.03)보다 살짝 위(0.035)로 → 앞마당 위에서 두 판이 번갈아 보이던 겹침 정리
      const pl = new T.Mesh(ge, PAVE), m = st + len / 2; pl.position.set(Wk.a[0] + Wk.dx * m, 0.035, Wk.a[1] + Wk.dz * m); pl.rotation.y = Math.atan2(Wk.dx, Wk.dz); pl.receiveShadow = true; scene.add(pl);
      // (옛 반원 메움판은 길보다 0.3m씩 옆으로 불룩 튀어나와 다리 끝 기둥 둘레가 뭉툭해 보였음 → 없앰. 길 판이 이미 다리 바닥 밑 0.6m까지 들어가 있음)
      // ---- 경계석 (2026-12-13 태현님 요청 '도로 마감'): 돌길 양옆 · 펜타곤 앞마당 판석 둘레에 얇은 화강암 연석 (높이 약 5cm). 걷기는 막지 않음(충돌 없음). 인스턴스 1개 = 그리기 1번
      {
        const CW = 0.22, CB = -0.02, CT = 0.085, list = [];
        const seg = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); if (l > 0.05) list.push([(x0 + x1) / 2, (z0 + z1) / 2, l, Math.atan2(x1 - x0, z1 - z0)]); };
        const pp = U.pentagon, AR = 80, AV = (k) => [pp.x + AR * Math.cos(pp.rot + 2 * Math.PI * k / 5), pp.z + AR * Math.sin(pp.rot + 2 * Math.PI * k / 5)];
        const nX = -Wk.dz, nZ = Wk.dx, hw = ws / 2 + CW / 2;
        // 돌길 양옆: 다리 끝 기둥 바로 뒤(0.85m)부터 정문 문틀 앞까지
        for (const s2 of [-1, 1]) { const ox = Wk.a[0] + nX * hw * s2, oz = Wk.a[1] + nZ * hw * s2, s0 = 0.85, s1 = Wk.L - 1.1; seg(ox + Wk.dx * s0, oz + Wk.dz * s0, ox + Wk.dx * s1, oz + Wk.dz * s1); }
        // 앞마당 오각형 둘레 (돌길이 지나가는 자리만 비움)
        for (let k = 0; k < 5; k++) {
          const A = AV(k), B = AV(k + 1), ex = B[0] - A[0], ez = B[1] - A[1], el = Math.hypot(ex, ez), tx = ex / el, tz = ez / el;
          const den = Wk.dx * tz - Wk.dz * tx; let cuts = [];
          if (Math.abs(den) > 1e-6) { const t = ((A[0] - Wk.a[0]) * tz - (A[1] - Wk.a[1]) * tx) / den, u = ((A[0] - Wk.a[0]) * Wk.dz - (A[1] - Wk.a[1]) * Wk.dx) / den; if (t > 0 && t < Wk.L && u > 0 && u < el) { const g = (ws / 2 + CW) / Math.abs(den); cuts = [u - g, u + g]; } }
          const e0 = -CW / 2, e1 = el + CW / 2, P0 = (u) => [A[0] + tx * u, A[1] + tz * u];
          if (cuts.length) { seg(...P0(e0), ...P0(cuts[0])); seg(...P0(cuts[1]), ...P0(e1)); } else seg(...P0(e0), ...P0(e1));
        }
        // 섬 주차장(아스팔트)도 잔디와 맞닿는 네 변에 같은 연석
        if (U.parking) { const [x0, x1, z0, z1] = U.parking, h = CW / 2; seg(x0 - h, z0, x1 + h, z0); seg(x0 - h, z1, x1 + h, z1); seg(x0, z0 + h, x0, z1 - h); seg(x1, z0 + h, x1, z1 - h); }
        // 2026-12-14 마감 점검 (태현님 '요런 데도 마감 깔끔하게'): [x, z, 길이, 방향, 폭, 바닥, 윗면] — 폭 · 높이를 따로 주는 연석
        { const seg2 = (x0, z0, x1, z1, w, yb, yt) => { const l = Math.hypot(x1 - x0, z1 - z0); list.push([(x0 + x1) / 2, (z0 + z1) / 2, l, Math.atan2(x1 - x0, z1 - z0), w, yb, yt]); };
          // 앞마당 오각형 모서리: 두 변 연석이 바깥쪽에서 안 만나 생기던 작은 홈 → 모서리 블록 (대각선이 바깥을 향하게)
          for (let k = 0; k < 5; k++) { const A = AV(k), a = Math.atan2(A[0] - pp.x, A[1] - pp.z) + Math.PI / 4; list.push([A[0], A[1], CW * 1.02, a, CW * 1.02, CB, CT]); }
          // 광장 북쪽 연석이 x 23에서 끊겨 판석이 도로와 맞붙던 곳 → 같은 높이 · 폭(0.45 × 0.18)으로 동쪽 끝(x 45.55)까지 이음
          seg2(22.95, -49.775, 45.55, -49.775, 0.45, 0, 0.18);
          // 북동쪽 도시 판 끝(x 46, z -33 아래)이 물 쪽으로 잘린 면 그대로 → 같은 연석 테두리 (모서리는 서로 겹쳐 맞물림)
          seg2(45.775, -33.0, 45.775, -330, 0.45, 0, 0.18); seg2(42.5, -33.225, 46.0, -33.225, 0.45, 0, 0.18);
          // 광장 쪽 다리 입구: 돌다리 포장(s -1.6)이 광장 판석 위에서 잘린 채 끝나던 가장자리 → 낮은 화강암 띠(윗면 3cm, 걸려 넘어질 높이 아님)로 끝 · 양옆을 마감
          { const B = PBR, P2 = (s, u) => [B.S[0] + B.ux * s - B.uz * u, B.S[1] + B.uz * s + B.ux * u], hw2 = B.W / 2 + 0.11;
            seg2(...P2(-1.6 - 0.113, -(hw2 + 0.003)), ...P2(-1.6 - 0.113, hw2 + 0.003), 0.22, -0.02, 0.03); // 포장 끝 바로 바깥에 붙임(포장 판과 겹치지 않게 → 깜빡임 없음)
            for (const s2 of [-1, 1]) seg2(...P2(-1.823, s2 * (hw2 + 0.003)), ...P2(-0.8, s2 * (hw2 + 0.003)), 0.22, -0.02, 0.03); } }
        const cm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), M.M_curb || STONE, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
        list.forEach(([x, z, l, ry, w = CW, yb = CB, yt = CT], i) => { q.setFromEuler(e.set(0, ry, 0)); m4.compose(v.set(x, (yb + yt) / 2, z), q, sc.set(w, yt - yb, l)); cm.setMatrixAt(i, m4); });
        cm.name = 't4-curbs'; cm.receiveShadow = true; cm.castShadow = false; scene.add(cm);
      }
    }
    // ---- 정문: 펜타곤 벽에 금테 문 하나. 문 안으로 명예의 전당 회랑이 그대로 보이고, 걸어 들어가면 이어짐 (포털)
    {
      const pg = new T.Group(); pg.position.set(PG_O[0], 0, PG_O[1]); pg.rotation.y = PG_TH; scene.add(pg);
      const JD = 2.0; // 문틀 깊이 (펜타곤 벽 속까지)
      for (const s2 of [-1, 1]) box(pg, 0.42, PG_H + 0.42, JD, MARB, s2 * (PG_HW + 0.21), (PG_H + 0.42) / 2, -JD / 2);
      box(pg, PG_HW * 2 + 0.84, 0.42, JD, MARB, 0, PG_H + 0.21, -JD / 2);
      box(pg, 4.4, 0.42, 0.24, GOLD, 0, PG_H + 0.2, 0.08); for (const s2 of [-1, 1]) box(pg, 0.38, PG_H + 0.4, 0.24, GOLD, s2 * (PG_HW + 0.19), (PG_H + 0.4) / 2, 0.08);
      // 2026-12-13 마감: 문 위로 지도 모델의 창 조각(흰 띠 · 검은 칸)이 문틀에 반쯤 잘려 떠 보이던 것 → 대리석 머릿단(엔타블러처) + 금 띠 + 금 별 명판으로 덮음. 양옆 붙임기둥으로 문틀과 이어 줌
      { const CW = PG_HW * 2 + 2.6, y0 = PG_H + 0.42, CH = 2.9;
        box(pg, CW, CH, 0.6, MARB, 0, y0 + CH / 2, -0.05);
        box(pg, CW + 0.5, 0.26, 0.9, MARB, 0, y0 + CH + 0.13, 0.0); box(pg, CW + 0.7, 0.12, 1.0, GOLD, 0, y0 + CH + 0.32, 0.0);
        box(pg, CW + 0.2, 0.1, 0.66, GOLD, 0, y0 + 0.62, -0.03); box(pg, CW + 0.3, 0.2, 0.7, MARB, 0, y0 + 0.1, -0.03);
        box(pg, 3.2, 1.3, 0.1, NAVY, 0, y0 + 1.62, 0.3); box(pg, 3.4, 1.5, 0.06, GOLD, 0, y0 + 1.62, 0.27);
        { const st = new T.Mesh(new T.OctahedronGeometry(0.42, 0), GOLD); st.scale.set(1, 1, 0.35); st.position.set(0, y0 + 1.62, 0.42); pg.add(st); }
        for (const s2 of [-1, 1]) { box(pg, 0.7, PG_H + 0.42 + CH, 0.5, MARB, s2 * (CW / 2 - 0.35), (PG_H + 0.42 + CH) / 2, -0.1); box(pg, 0.9, 0.36, 0.7, MARB, s2 * (CW / 2 - 0.35), 0.18, -0.05); } }
      pgOutBox = new T.Mesh(new T.BoxGeometry(PG_HW * 2 - 0.03, PG_H - 0.04, 0.8), pgMat()); pgOutBox.position.set(0, PG_H / 2, -0.4); pg.add(pgOutBox); // 문틀 안쪽 면과 겹쳐 깜빡이지 않게 살짝 작게
      pickables.push({ mesh: pgOutBox, kind: 'phenter' });
    }
  }

  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(0x161b38, 170, 1050);
    camera = new T.PerspectiveCamera(61, 1, 0.2, 2400); // near 0.1 → 0.2 (2026-12-13 깜빡임 점검: 먼 겹친 면 깊이 정밀도 2배)
    materials(); sky();
    hemi = new T.HemisphereLight(0x6a7bc0, 0x2a2430, 0.62); scene.add(hemi);
    sun = new T.DirectionalLight(0xa8bcff, 0.85); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 10; sc.far = 260; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); const sk = scene.children.find((o) => o.renderOrder === -10); if (sk) es.add(sk.clone()); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.9; pm.dispose(); } catch (e) { console.warn('[theme4] env', e); }
    bay(); loadMap(); hallInterior(); flowers(); fountain(); lampHeads(); signs(); flag(); nightLights(); ggTowers(); pentHall(); pentArchive(); pentBridge(); pentHolo(); whWindowTrim();
    { const amb = new T.PointLight(0xfff0dc, 0, 0); scene.add(amb); } for (const [x, z] of [[-11, -25], [11, -25], [-11, -34], [11, -34], [0, -21.5], [0, -30]].map(([x, z]) => [wx(x), wz(z)])) { const l = new T.PointLight(0xffe6c4, 40, 30, 1.4); l.position.set(x, H.top - 3.2, z); scene.add(l); lightsInside.push(l); }
    // (2026-12-21) 추모 칸 1만 개: 명소 건물 7곳 입구에 금빛 대문 → 고급 실내 홀
    { const d = createUsaGalleryDoor({ T, canvasTex, langIdx }); d.position.set(0, whStairY(U.stairs[2]), H.z0 + 0.03); scene.add(d); } // (2026-12-25) 계단 꼭대기 벽의 빛나는 전시관 문
    try { MH = createMemorialField({ T, scene, prefix: 'PT', halls: MEMORIAL_HALLS.PT, palette: 'usa', notify, langIdx: typeof langIdx === 'function' ? langIdx : () => 0 }); } catch (e) { console.warn('[theme4] halls', e); MH = null; }
    // (2026-12-23 대표 의견: 미니맵이 엉망) 펜타곤 명예의 전당은 지도 밖(-800, 800) 실내라 안에서는 숨김: 전엔 빈 곳을 비추고, 그때 찍힌 위 사진도 비어서 큰 지도가 남색만 나왔음. 금문교 전망은 바닷가 산책로와 2m 차이라 지도에선 하나로
    try { MINI = createThemeMinimap({ bounds: null, title: '백악관 별빛 기념관', halls: MEMORIAL_HALLS.PT, spots: USA_SPOTS.filter((q) => q.x != null && !q.fort && q.id !== 'bridge'), extras: [...USA_EXP_MAP, ...PLAZA_EXP_MAP].map((e) => ({ icon: e.icon, label: e.label[langIdx()] || e.label[1], x: e.x, z: e.z, ry: e.ry })), onGo: miniGo, aerial: { T, renderer, scene: () => scene }, isOn: () => active && !disposed && !MH?.inHall && !ov && !phInside, getMe: () => ({ x: player.x, z: player.z, yaw: input.yaw }) }); } catch (e) { console.warn('[minimap]', e); MINI = null; }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    if (nickname) { playerTag = nameSprite(() => nickname()); visitor.g.add(playerTag); }
  }
  // 그림자 중심을 그림자 지도 한 칸(텍셀) 단위로 맞춤 → 4m마다 중심이 옮겨질 때 그림자 가장자리가 반 칸씩 밀려 '떨리던' 것 줄임 (2026-12-13)
  const sunQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(34, 62, 40), new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0))), sunQi = sunQ.clone().invert(), sunV = new T.Vector3();
  function placeSun(px, pz) { const sx = Math.round(px / 4) * 4, sz = Math.round(pz / 4) * 4, sc = sun.shadow.camera, tx = (sc.right - sc.left) / sun.shadow.mapSize.x; sunV.set(sx, 0, sz).applyQuaternion(sunQi); sunV.x = Math.round(sunV.x / tx) * tx; sunV.y = Math.round(sunV.y / tx) * tx; sunV.applyQuaternion(sunQ); sun.target.position.copy(sunV); sun.position.set(sunV.x + 34, sunV.y + 62, sunV.z + 40); sun.target.updateMatrixWorld(); }

  function whereName() {
    if (MH?.inHall) { const h = MH.halls.find((q) => q.k === MH.inHall); return `${wherePrefix} · 기억의 정원 · ${h.ko}`; }
    if (galOn) return `${wherePrefix} · ${USG_NAME[0]}`; // 한국어로 만들고 번역 표가 바꿈
    if (arcF) return `${wherePrefix} · 펜타곤 지하 별빛 기록관 ${arcFloorName(arcF, 0)}`; // 한국어로 만들고 번역 표가 바꿈
    if (inPH(player.x, player.z)) { const w = phWing(player.x - PHL.x, player.z - PHL.z, 0); return w ? `${wherePrefix} · 펜타곤 봉안당 ${w.side}관` : `${wherePrefix} · 펜타곤 명예의 전당`; }
    if (inHall(player.x, player.z)) return `${wherePrefix} · 백악관 별빛 기념관`;
    { const [s, u] = brUV(player.x, player.z); if (s > 0 && s < PBR.L1 && Math.abs(u) < PBR.W) return `${wherePrefix} · 펜타곤 별빛 다리`; }
    if (player.x > 42 && player.z > 8) return `${wherePrefix} · 펜타곤 광장`;
    if (player.x > 34) return `${wherePrefix} · 바닷가 산책로`;
    return `${wherePrefix} · 백악관 광장`;
  }

  function pick(clientX, clientY) {
    if (!active || !camera) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    // 안내데스크 지도 보기 중: 이름표(관 · 장소)만 누를 수 있음
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children, false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh), true);
    { // (2026-12-21) 별빛 추모관: 칸 → 등록 · 결제, 제단 → 촛불, 바깥 금빛 대문 → 들어가기
      const fh = MH?.pick(raycaster);
      if (fh && (MH.inHall || fh.d < 30)) {
        if (fh.portal) { hallJump(MH.enter(fh.portal)); return true; }
        if (fh.altar) return true;
        selMarker && (selMarker.visible = false); if (phSel) phSel.visible = false; MH.mark(fh.seat);
        if (onSeat(fh.seat.id)) return true;
        notify(`🏮 ${MH.label(fh.seat.id)} (${fh.seat.id}) · 빈 자리`); return true;
      }
    }
    if (AX?.pickables.length && !MH?.inHall && !phInside && !galOn) { // (2026-12-26) 광장 체험: 14m 안, 백악관 벽(wh)이 더 가까우면 안 눌림
      const ch = raycaster.intersectObjects(AX.pickables.map((p) => p.mesh), true)[0];
      if (ch && ch.distance < 14) {
        const p = AX.pickables.find((q) => { for (let n = ch.object; n; n = n.parent) if (n === q.mesh) return true; return false; });
        const wall = hits.find((h) => { let o = h.object, q = null; while (o && !(q = pickables.find((r) => r.mesh === o))) o = o.parent; return q?.kind === 'wh'; });
        if (p && !(wall && wall.distance < ch.distance)) { p.onPick(ch); return true; }
      }
    }
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      if (p.kind === 'wh') return false;                         // 벽에 가려진 것
      if (p.kind === 'usg') { if (!galOn || h.distance > 20) return false; GAL?.zoom(p.item); return true; } // (2026-12-25) 전시관 그림 · 유물 → 확대 카드
      if (p.kind === 'usx') { if (h.distance > 14 || MH?.inHall || phInside) return false; Promise.resolve(p.onPick(h)).catch((e) => console.warn('[theme4] exp pick', e)); return true; } // (2026-12-22) 체험 3곳: 14m 안만. 가까운 순이라 백악관 벽(wh) 뒤 체험은 눌리지 않음
      if (p.kind === 'niche') {
        if (h.distance > 18) return false;
        const n = NICHES.find((v) => v.inst === h.instanceId); if (!n) return false;
        selected = NICHES.indexOf(n);
        selMarker.position.set(n.x + n.nx * 0.12, n.y, n.z + n.nz * 0.12); selMarker.rotation.y = Math.atan2(n.nx, n.nz); selMarker.visible = true;
        if (onSeat(n.id)) return true;
        notify(`🏮 ${n.label} (${n.id}) · 빈 자리`); return true;
      }
      if (p.kind === 'pniche') {
        if (h.distance > 18) return false;
        const n = phNiches.find((v) => v.inst === h.instanceId); if (!n || !phSel) return false;
        phSel.position.set(n.lx + n.fx * 0.18, n.y, n.lz + n.fz * 0.18); phSel.rotation.y = n.ry; phSel.visible = true; selMarker && (selMarker.visible = false);
        // 칸을 누르면 바로 자리 등록 · 결제 패널 (안내데스크와 같은 결제 길)
        if (onSeat(n.id)) return true;
        notify(MSG_PNICHE[langIdx()](n)); return true;
      }
      if (p.kind === 'aniche') { // 지하 기록관 칸 → 등록 · 결제
        if (h.distance > 18 || p.floor !== arcF) return false;
        const s = p.list[h.instanceId]; if (!s) return false;
        arcMark(s); selMarker && (selMarker.visible = false);
        if (onSeat(s.id)) return true;
        notify(`🏮 ${arcLabel(s.id)} (${s.id}) · ${['빈 자리', 'Available', '空き', '空位', '空位', 'Libre', 'Libre', 'Frei', 'Còn trống'][langIdx()] || 'Available'}`); return true;
      }
      if (p.kind === 'desk') { if (h.distance > 22) return false; onFacility('desk'); return true; }
      if (p.kind === 'shop') { if (h.distance > 22) return false; onFacility('shop'); return true; }
      if (p.kind === 'altar') { notify('📖 방명록 · 추모 제단: 소중한 아이에게 마음을 남겨 주세요.'); return true; }
      if (p.kind === 'pentagon') { if (h.distance < 200) { notify(MSG_PENT[langIdx()]); return true; } return false; }
      if (p.kind === 'phenter') { if (h.distance < 60) { enterHall(); return true; } return false; }
      if (p.kind === 'phexit') { exitHall(); return true; }
      if (p.kind === 'phstar') { notify(MSG_PH_STAR[langIdx()]); return true; }
      if (p.kind === 'phframe') { if (h.distance < 14) { notify(MSG_PH_FRAME[langIdx()]); return true; } return false; }
      if (p.kind === 'liberty') { notify('🗽 자유의 여신상: 바닷가 산책로에서 가장 잘 보여요.'); return true; }
      if (p.kind === 'led') { if (h.distance < 160) { notify('✨ PetStarway 전광판: 별이 된 아이들을 함께 기억해요.'); return true; } return false; }
    }
    return false;
  }

  function setActive(on) {
    if (disposed) return;
    if (on && !built) build();
    if (on && !active) {
      saved = getLook(); Object.assign(player, { x: U.spawn.x, y: 0, z: U.spawn.z }); camInit = false; setLook(U.spawn.yaw, 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname); // 함수를 넘겨야 언어를 바꿀 때 이름표를 다시 그림 (2026-12-15)
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false);
      facBarSet('');
    }
    active = !!on;
    document.body.classList.toggle('lh-theme4-on', active);
  }
  function drive(f, s, speed, yaw, pitch) { input.f = f; input.s = s; input.speed = speed; input.yaw = yaw; input.pitch = pitch; }

  function loadProgress() {
    const ks = Object.keys(modelState), mDone = ks.filter((k) => modelState[k] !== 'loading').length;
    const iDone = Math.min(lmDone, lmPend);
    const f = Math.min(1, 0.06 + 0.7 * (ks.length ? mDone / ks.length : 0) + 0.24 * (lmPend ? iDone / lmPend : 0));
    return { f, ready: built && mapReady && mDone === ks.length && iDone >= lmPend, models: [mDone, ks.length], items: [iDone, lmPend] };
  }
  async function whenReady(onProgress = () => {}, maxMs = 45000) {
    if (disposed) return;
    if (!built) build();
    const t0 = performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    holdRender = true;
    try {
      let stable = 0;
      for (;;) {
        const p = loadProgress(); onProgress(Math.min(0.9, p.f), p);
        if (p.ready) { if (++stable >= 2) break; } else stable = 0;
        if (performance.now() - t0 > maxMs) { console.warn('[theme4] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme4] compile', e); }
      renderer.shadowMap.needsUpdate = true;
      holdRender = false;
      for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      onProgress(1, { stage: 'done' });
    } finally { holdRender = false; }
  }

  let shadowTick = 0, shX = 0, shZ = 0, shY = 0, camBack = 3.725, sunKey = '';
  const SLIDE_A = [0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.31, -1.31];
  function render(dt, now) {
    if (!built || holdRender) return;
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = ov ? 0 : input.f, s = ov ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        // 벽에 비스듬히 닿으면 이동 방향을 15°씩 틀어 가며 벽을 따라 미끄러지게 함
        // (예전엔 x축 · z축만 시도해서 오각형 원형홀 벽 · 대각선 다리 난간에서 캐릭터가 걸리고 덜덜 떨렸음)
        if (!tryMove(player.x + dx, player.z + dz)) {
          for (const a of SLIDE_A) { const c = Math.cos(a), sn = Math.sin(a); if (tryMove(player.x + (dx * c - dz * sn) * c, player.z + (dx * sn + dz * c) * c)) break; }
        }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { const tp = MH?.update(player.x, player.z, dt, t); if (tp) hallJump(tp); } // 추모관 문 통과 → 안/밖 순간이동
    uxTick(t, dt); // (2026-12-22) 체험 3곳
    { // (2026-12-25) 미국 유물 · 미술 전시관: 계단 꼭대기 문 → 전시관, 전시관 남쪽 계단 구멍 → 계단 꼭대기
      const g = !ov && usgAt(player.x, player.z); if (g !== galOn) galSet(g);
      if (g) { if (usgExit(player.x - USG.x, player.z - USG.z)) hallJump({ x: 0, z: U.stairs[2] + 2.4, y: whStairY(U.stairs[2]), yaw: Math.PI }); }
      else if (!ov && Math.abs(player.x) < 1.7 && player.z < U.stairs[2] + 0.9 && player.y > whStairY(U.stairs[2]) - 0.3 && inHall(player.x, player.z)) { hallJump({ ...USG_IN }); notify(USG_HELLO(langIdx())); }
    }
    { // 카메라 (테마2·3과 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725; const side = 0.65;
      // 예전엔 0.6m를 무조건 허용해서 벽에 등을 대면 카메라가 벽 · 봉안 칸 속에 들어가 화면을 가렸음(홀 동·서쪽 벽, 봉안당 1관). 0.25m부터 검사, 바로 뒤도 막히면 머리 위로 (2026-12-15)
      { const full = back; let ok = 0; for (let d = 0.25; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; }
        // 가까워질 땐 바로, 멀어질 땐 천천히 → 기둥 · 문틀 옆을 지날 때 카메라가 앞뒤로 튀지 않음
        if (!ok) ok = 0;
        camBack = !camInit || ok < camBack ? ok : camBack + (ok - camBack) * (1 - Math.exp(-dt * 3.5)); back = camBack; }
      if (playerTag) playerTag.visible = back > 1.5;
      if (visitor) visitor.g.visible = back > 0.5; // 카메라가 머리에 붙을 만큼 당겨지면 캐릭터가 화면을 덮지 않게 숨김
      // 많이 당겨지면(1.5m 아래) 내려다보던 각도를 눈높이 쪽으로 풀어 줌 → 바닥만 보이던 화면 대신 앞이 보임 (2026-12-15)
      const nearK = T.MathUtils.smoothstep(1.5 - back, 0, 1);
      const lift = Math.max(0, (2.2 - back) * 0.35) * (1 - nearK) - nearK * Math.max(0, h0 - (avatarHeight + 0.45));
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side * (back / 3.725), player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side * (back / 3.725));
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + 0.59 + nearK * (avatarHeight - 0.1 - 0.59) + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      // 명예의 전당(지도 밖 구석에 지은 실내) 안에서는 200m까지만 그림. 예전엔 2400m라 도시 쪽을 보면 벽 뒤 도시 전체(약 2000개 · 150만 삼각형)를 같이 그려서 렉이 심했음
      const far = phInside ? 200 : 2400; if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); }
    }
    if (AX && !ov && !MH?.inHall && !phInside && !galOn && AX.camera(camera)) { if (visitor?.g) visitor.g.visible = false; if (playerTag) playerTag.visible = false; } // (2026-12-26) 흔들의자 · 회전목마에 앉았을 때 시점
    if (holo && holo.g.visible === !!(ov && !ov.inside)) holo.g.visible = !(ov && !ov.inside); // 위에서 볼 땐 펜타곤 홀로그램이 건물을 가려서 잠깐 숨김
    if (ov) { // 안내데스크 지도 보기: 화면 카메라만 목표 위치로 부드럽게 이동
      ovT = Math.min(1, ovT + dt * 1.25); const k = 1 - Math.pow(1 - ovT, 3);
      // 세로 화면(모바일)에선 맵 전체가 들어오게 더 높이서 봄
      const pk = ov.mode === 'all' && camera.aspect < 1.2 ? Math.min(2.2, 1.2 / camera.aspect) : 1; ovDir.copy(ov.p).sub(ov.l).multiplyScalar(pk).add(ov.l);
      camera.position.lerpVectors(ovFrom.p, ovDir, k); ovLook.lerpVectors(ovFrom.l, ov.l, k); camera.up.set(0, 1, 0); camera.lookAt(ovLook);
      const fov = pk > 1 ? ov.fov : 2 * Math.atan(Math.tan(ov.fov * Math.PI / 360) * Math.max(1, 0.75 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
      camera.far = ov.cut ? 420 : ov.inside ? 200 : 2400; ovCut(ov.cut); if (ovLbl) ovLbl.visible = ov.mode === 'all' && !ov.arc; // 실내 전환(setOutdoor)이 바깥 물체로 보고 숨겨서 매 프레임 다시 켬
      const ins = ovInset ? ovInset() : null;
      if (ins && (ins.r || ins.b)) camera.setViewOffset(w, h, (ins.r || 0) / 2, (ins.b || 0) / 2, w, h); else { if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    }
    candleT.value = t; // 초 불꽃 · 빛 웅덩이 깜빡임 (셰이더 시간 하나)
    if (!phInside && !galOn) { holoTick(t, dt); fountainFx?.(t); treeWind.value = t; }
    if (phGroup) { // 펜타곤 내부: 들어가고 나오는 문 · 실내 조명 전환 · 별 · 촛불
      // 카메라가 문 평면을 넘으면 캐릭터 · 카메라를 반대편으로 그대로 옮김 (보이는 화면은 같음)
      // 방금 넘어온 직후(0.7초)에는 되돌아가려면 0.6m 더 넘어가야 함 → 문턱에서 안팎을 매 프레임 왔다 갔다 하며 캐릭터가 도는 현상 방지
      const need = ov ? 1e9 : t - pgJumpT < 0.7 ? 0.6 : 0.04;
      if (!inPH(player.x, player.z)) { const [ca, cb] = pgAB(camPos.x, camPos.z); if (cb > need && cb < 8 && Math.abs(ca) < PG_HW + 1.5) { portalJump(pgM, pgQIn, -PG_TH); pgJumpT = t; if (t - pgNoteT > 30) { pgNoteT = t; notify(PH_SIGNS.title[langIdx()]); } } }
      else { const dz = camPos.z - PHL.z - PH_DIM.zEnd; if (dz > need && dz < 8 && Math.abs(camPos.x - PHL.x) < PG_HW + 1.5) { portalJump(pgMi, pgQOut, PG_TH); pgJumpT = t; } }
      { const af = ov ? (ov.arc || 0) : arcAt(player.x, player.z); if (af !== arcF) { arcF = af; arcShow(); if (phInside) lightMode(true); } }
      const inside = ov ? ov.inside : inPH(player.x, player.z) || arcF > 0; if (inside !== phInside) phSet(inside);
      if (!ov) arcTrig();
      if (!phInside && pgNearDoor() !== pgDoorLit) { pgDoorLit = !pgDoorLit; lightMode(false, pgDoorLit); }
      phGroup.visible = phInside && !arcF;
      if (phInside) {
        if (phStar) { phStar.rotation.y = t * 0.6; phStar.position.y = 2.9 + Math.sin(t * 1.3) * 0.12; }
        for (const fl2 of phFlames) { const k = 0.85 + Math.sin(t * 9 + fl2.userData.ph) * 0.1 + Math.sin(t * 23 + fl2.userData.ph * 2) * 0.05; fl2.scale.set(0.3 * k, 0.48 * k, 1); }
      }
    }
    if (!phInside && hallFlames.length && Math.abs(player.x) < 40 && player.z < 0) for (const f of hallFlames) { const k = 0.88 + Math.sin(t * 9 + f.ph) * 0.08 + Math.sin(t * 23 + f.ph * 2) * 0.05; f.s.scale.set(f.w * (1.9 - k), f.h * k, 1); }
    setWhere(whereName());
    facBarSet(facNear());
    showTick();
    // 전광판: 홍보 그림 · 영상 갱신 (ledUpdate)
    if (ledCanvases.length && !phInside) ledUpdate(t);
    const fl = 0.85 + Math.sin(t * 2.1) * 0.08; for (const l of lightsInside) l.intensity = 40 * fl; if (pgDoorLit && !phInside && lightsInside.length) lightsInside[lightsInside.length - 1].intensity = 5 * fl; // 문 앞 빌린 등은 은은하게
    { const kx = Math.round(player.x / 4) * 4, kz = Math.round(player.z / 4) * 4; if (sunKey !== kx + ',' + kz) { sunKey = kx + ',' + kz; placeSun(player.x, player.z); } }
    if (sea) sea.material.uniforms.time.value = t * 0.5;
    waveFlag(t);
    { const b = (Math.sin(t * 3) > 0.2) ? 1 : 0.15; for (const r of beacons) r.material.opacity = b; }
    { // 그림자: 실내(해 꺼짐)에선 안 그림. 바깥은 움직일 때만 2프레임마다, 서 있으면 30프레임마다 (3프레임마다 한 번씩 무거워지던 끊김 줄임)
      shadowTick++; const mv = Math.abs(player.x - shX) + Math.abs(player.z - shZ) + Math.abs(player.y - shY) > 0.005;
      if (!phInside && (mv ? shadowTick % 2 === 0 : shadowTick % 30 === 0)) { renderer.shadowMap.needsUpdate = true; shX = player.x; shZ = player.z; shY = player.y; }
    }
    try { portalPass(); } catch (e) { console.warn('[theme4] portal', e); }
    renderer.render(scene, camera);
  }

  function goSpot(id) {
    const s = USA_SPOTS.find((q) => q.id === id); if (!s || disposed) return false;
    if (!built) build();
    if (MH?.inHall) MH.leave();
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
  }
  // ---------- 안내데스크 지도 보기 (2026-12-10) ----------
  // 테마1 안내데스크처럼: 데스크를 누르면 카메라가 맵 전체 → 봉안당 관 안 → 고른 자리 순으로 날아가 보여 줌.
  // 걷는 카메라(camPos)와 캐릭터는 그대로 두고 화면 카메라만 덮어씀 → 닫으면 원래 자리로 돌아옴
  // 백악관 안내데스크 · 추억 공방 앞에 서면 위쪽 가운데 버튼 (테마2·3 실내 버튼과 같은 모양, 2026-12-10)
  const FAC_BTN = {
    shop: ['🧸 장난감 만들기', '🧸 Make a Toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear juguete', '🧸 Créer un jouet', '🧸 Spielzeug bauen', '🧸 Làm đồ chơi'],
    desk: ['💁 안내 받기', '💁 Get Help', '💁 案内を受ける', '💁 咨询服务', '💁 諮詢服務', '💁 Pedir ayuda', '💁 Demander de l’aide', '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
  };
  let facBar = null, facKey = '', facStyle = null;
  function facBarSet(id) {
    const k = id ? id + langIdx() : '';
    if (k === facKey) return;
    facKey = k;
    if (!facBar && id) {
      const st = document.createElement('style');
      // 휴대폰(760px 이하)에선 위쪽 헤더 · '별빛 숲에서 아이를 기억해요' 배지 · 장소 이름표를 가려서 아래쪽(조이스틱 · 확대 버튼 사이)으로 내림 (2026-12-15)
      st.textContent = '#t4FacBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:flex;gap:8px}#t4FacBar[hidden]{display:none}@media (max-width:760px){#t4FacBar{top:auto;bottom:calc(96px + env(safe-area-inset-bottom,0px))}}#t4FacBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3d9a4;background:#f3d9a4;color:#2a2d48;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(10,12,30,.35)}';
      document.head.append(st); facStyle = st;
      facBar = document.createElement('div'); facBar.id = 't4FacBar'; facBar.hidden = true; facBar.innerHTML = '<button type="button"></button>';
      facBar.addEventListener('click', (e) => { e.stopPropagation(); const f = facBar.dataset.id; if (f) onFacility(f); });
      document.body.append(facBar);
    }
    if (!facBar) return;
    facBar.hidden = !id; facBar.dataset.id = id || '';
    if (id) facBar.firstChild.textContent = FAC_BTN[id][langIdx()] || FAC_BTN[id][0];
  }
  const facNear = () => (!ov && !phInside && inHall(player.x, player.z) && Math.abs(player.z + 33.82) < 6 && Math.abs(player.x) > 11 && !document.querySelector('dialog[open], .psw-desk.on') ? (player.x > 0 ? 'shop' : 'desk') : '');
  let ov = null, ovT = 1, ovPick = null, ovInset = null, ovLbl = null, ovFog = null;
  const ovFrom = { p: new T.Vector3(), l: new T.Vector3() }, ovLook = new T.Vector3(), ovDir = new T.Vector3();
  const OV_TXT = {
    desk: ['💁 안내데스크 · 지금 여기', '💁 Info Desk · You are here', '💁 案内デスク・現在地', '💁 服务台 · 当前位置', '💁 服務台 · 目前位置', '💁 Información · Estás aquí', '💁 Accueil · Vous êtes ici', '💁 Info-Schalter · Sie sind hier', '💁 Quầy thông tin · Bạn ở đây'],
    shop: ['🧸 추억 공방', '🧸 Memory Workshop', '🧸 思い出工房', '🧸 回忆工坊', '🧸 回憶工坊', '🧸 Taller de recuerdos', '🧸 Atelier souvenirs', '🧸 Erinnerungswerkstatt', '🧸 Xưởng kỷ niệm'],
    wh: ['🏛️ 백악관 별빛 기념관', '🏛️ White House Starlight Memorial', '🏛️ ホワイトハウス星明かり記念館', '🏛️ 白宫星光纪念馆', '🏛️ 白宮星光紀念館', '🏛️ Memorial Casa Blanca', '🏛️ Mémorial Maison-Blanche', '🏛️ Gedenkhalle Weißes Haus', '🏛️ Nhà tưởng niệm Nhà Trắng'],
    hall: [(n) => `🕯️ 펜타곤 봉안당 ${n}관`, (n) => `🕯️ Pentagon Columbarium ${n}`, (n) => `🕯️ ペンタゴン納骨堂 第${n}館`, (n) => `🕯️ 五角大楼灵骨堂 第${n}馆`, (n) => `🕯️ 五角大廈靈骨堂 第${n}館`, (n) => `🕯️ Columbario Pentágono ${n}`, (n) => `🕯️ Columbarium Pentagone ${n}`, (n) => `🕯️ Pentagon-Kolumbarium ${n}`, (n) => `🕯️ Nhà lưu tro Ngũ Giác ${n}`],
    bay: ['🗽 바닷가 산책로', '🗽 Seaside Promenade', '🗽 海辺の遊歩道', '🗽 海滨步道', '🗽 海濱步道', '🗽 Paseo marítimo', '🗽 Promenade en bord de mer', '🗽 Strandpromenade', '🗽 Đường dạo bờ biển'],
    rot: ['🛡️ 명예의 전당', '🛡️ Hall of Honor', '🛡️ 名誉の殿堂', '🛡️ 荣誉殿堂', '🛡️ 榮譽殿堂', '🛡️ Salón de Honor', '🛡️ Panthéon d’honneur', '🛡️ Ehrenhalle', '🛡️ Điện Vinh Danh'],
    gate: ['🚪 입구 · 별빛 다리 쪽', '🚪 Entrance · to the bridge', '🚪 入口・橋側', '🚪 入口 · 通往星光桥', '🚪 入口 · 通往星光橋', '🚪 Entrada · hacia el puente', '🚪 Entrée · côté pont', '🚪 Eingang · zur Brücke', '🚪 Lối vào · phía cầu'],
    br: ['🌉 펜타곤 별빛 다리', '🌉 Pentagon Starlight Bridge', '🌉 ペンタゴン星明かり橋', '🌉 五角大楼星光桥', '🌉 五角大廈星光橋', '🌉 Puente de la Luz Estelar', '🌉 Pont de lumière stellaire', '🌉 Sternenlicht-Brücke', '🌉 Cầu Ánh Sao'],
  };
  function ovLabel(key, textFn, x, y, z, s) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 144; const g = c.getContext('2d');
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 999; sp.position.set(x, y, z); sp.scale.set(s, s * 144 / 768, 1); sp.userData = { key, on: false };
    const draw = () => {
      const t = textFn(), on = sp.userData.on; g.clearRect(0, 0, 768, 144);
      let fs = 54; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(t).width > 660 && fs > 26) { fs -= 2; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; }
      const w = Math.min(750, g.measureText(t).width + 76), x0 = (768 - w) / 2;
      g.fillStyle = on ? 'rgba(248,210,124,.97)' : 'rgba(16,22,46,.88)'; g.strokeStyle = on ? '#fff6dc' : 'rgba(243,217,164,.9)'; g.lineWidth = 6;
      g.beginPath(); g.roundRect(x0, 18, w, 108, 54); g.fill(); g.stroke();
      g.fillStyle = on ? '#22264a' : '#fff3dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 384, 74); tx.needsUpdate = true;
    };
    sp.userData.draw = draw; draw(); LANG_REDRAW.push(draw); return sp;
  }
  function ovLabels() {
    if (ovLbl) return ovLbl;
    ovLbl = new T.Group(); ovLbl.visible = false;
    // 펜타곤 실내 묶음(phGroup) 안에 넣어야 실내 전환 · 문 그리기(setOutdoor)가 숨기거나 바깥에서 다시 켜지 않음. 좌표는 그대로 월드 기준
    if (phGroup) { ovLbl.position.set(-PHL.x, 0, -PHL.z); phGroup.add(ovLbl); } else scene.add(ovLbl);
    const L = (k, fn, x, y, z, s = 34) => ovLbl.add(ovLabel(k, fn, x, y, z, s));
    // 펜타곤 내부를 위에서 (지붕 · 천장은 잘라서 안 그림). 이름표도 자르는 높이(4.9m)보다 아래에 둠
    L('rot', () => OV_TXT.rot[langIdx()], PHL.x, 4.3, PHL.z + PH_DIM.cz + 1, 24);
    L('gate', () => OV_TXT.gate[langIdx()], PHL.x, 4.3, PHL.z + PH_DIM.zEnd - 5, 24);
    for (const w of PH_WINGS) { const m = phW2L(w, 0, 27); L('hall' + w.side, () => OV_TXT.hall[langIdx()](w.side), PHL.x + m[0], 4.3, PHL.z + m[1], 28); }
    return ovLbl;
  }
  // 위에서 볼 때: y 4.9m 위(천장 · 지붕)를 잘라 내고, 배경 · 밝기를 잠깐 바꿈. 닫으면 원래대로
  const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 4.9)]; let ovCutSave = null;
  // (2026-12-25 대표 "전 테마 안내데스크 렉") 지붕 자르기를 renderer.clippingPlanes 대신 카메라 가까운 면을 기울여서(desk-cut.js): 예전엔 처음 열 때 모든 재질 셰이더를 새로 만들어 몇 초 멈췄음
  function ovCut(on) {
    if (on && !ovCutSave) { ovCutSave = { clip: renderer.clippingPlanes, exp: renderer.toneMappingExposure, bg: scene.background }; deskCut(scene, camera, OV_CLIP[0]); renderer.toneMappingExposure = 1.35; scene.background = new T.Color(0x0c1026); }
    else if (!on && ovCutSave) { deskCut(scene, camera, null); renderer.toneMappingExposure = ovCutSave.exp; scene.background = ovCutSave.bg; ovCutSave = null; }
  }
  function markSeat(n) { if (phSel && n) { phSel.position.set(n.lx + n.fx * 0.18, n.y, n.lz + n.fz * 0.18); phSel.rotation.y = n.ry; phSel.visible = true; } }
  // v: null(닫기) | {mode:'all', hall} | {mode:'hall', hall} | {mode:'seat', id}. opt: {onPick(key), inset() => {r, b}} (패널에 가린 만큼 화면 가운데를 옮김)
  function deskView(v, opt = {}) {
    if (!built) return false;
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    MH?.setFocus(0);
    if (!v) {
      if (ov) { ov = null; ovCut(false); camInit = false; if (camera.view) camera.clearViewOffset(); if (ovFog && scene.fog) { scene.fog.near = ovFog[0]; scene.fog.far = ovFog[1]; } ovFog = null; if (ovLbl) ovLbl.visible = false; }
      return true;
    }
    let to = null; const P = PHL;
    if (v.mode === 'mhall') to = MH?.hallView(v.k) || null; // 별빛 추모관 하나를 위에서 (천장 걷고) · 'hall' 은 펜타곤 관
    else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH?.viewFor(v.id) || null;
    else if (v.mode === 'seat' && ARC_RE.test(v.id)) { const s = arcList?.find((q) => q.id === v.id); if (!s) return false; const f = ARC.floors[s.floor - 1]; to = { p: [f.x + s.x, s.y + 0.5, f.z + s.z + s.nz * 3.4], l: [f.x + s.x, s.y - 0.05, f.z + s.z], fov: 54, inside: true, arc: s.floor }; arcMark(s); }
    else if ((v.mode === 'all' || v.mode === 'hall') && +v.hall >= 5) { // 지하 기록관: 층 전체를 위에서 (천장 걷고) / 관(장) 끝에서 장을 따라 봄
      const I = arcHall(v.hall); if (!I) return false; const f = I.f, sx = Math.sign(I.xc);
      to = v.mode === 'all' ? { p: [f.x, 110, f.z + 42], l: [f.x, 0, f.z - 1], fov: 50, inside: true, cut: true, arc: I.floor } : { p: [f.x + I.xc + sx * (ARC_LEN / 2 + 2.2), 2.4, f.z + I.zc - ARC.dz / 2], l: [f.x + I.xc - sx * 6, 1.6, f.z + I.zc - ARC.dz * 0.08], fov: 64, inside: true, arc: I.floor };
    }
    else if (v.mode === 'all') to = { p: [P.x, 128, P.z + 26], l: [P.x, 0, P.z - 29], fov: 50, inside: true, cut: true };
    else if (v.mode === 'hall') { const w = PH_WINGS.find((q) => q.side === String(v.hall)) || PH_WINGS[0], a = phW2L(w, 0, 0.4), b = phW2L(w, 0, 26); to = { p: [P.x + a[0], 4.6, P.z + a[1]], l: [P.x + b[0], 1.4, P.z + b[1]], fov: 64, inside: true }; }
    else if (v.mode === 'seat') { const n = phNiches.find((q) => q.id === v.id); if (!n) return false; to = { p: [P.x + n.lx + n.fx * 3.4, n.y + 0.5, P.z + n.lz + n.fz * 3.4], l: [P.x + n.lx, n.y - 0.05, P.z + n.lz], fov: 54, inside: true }; markSeat(n); }
    if (!to) return false;
    const prevIn = ov ? ov.inside : phInside, prevArc = ov ? (ov.arc || 0) : arcF;
    if (ov) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); }
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, inside: to.inside, cut: !!to.cut, mode: v.mode, arc: to.arc || 0 };
    // 바깥 ↔ 봉안당(지도 밖에 지은 실내) 사이는 멀어서 그냥 날면 이상함 → 도착 지점 근처에서 짧게 내려앉기
    if (prevIn !== to.inside || prevArc !== (to.arc || 0)) { ovFrom.p.copy(ov.p).add(new T.Vector3(0, to.inside ? (to.cut ? 45 : 2.5) : 70, to.inside ? 0 : 60)); ovFrom.l.copy(ov.l); }
    ovT = 0;
    if (!ovFog && scene.fog) { ovFog = [scene.fog.near, scene.fog.far]; scene.fog.near = 900; scene.fog.far = 2200; }
    const lb = ovLabels(); lb.visible = v.mode === 'all' && !to.arc;
    for (const sp of lb.children) { const on = sp.userData.key === 'hall' + v.hall || sp.userData.key === 'desk'; if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  function seatList() { return phNiches.map((n) => { const k = (n.col - 1) % 25; return { id: n.id, hall: n.hall, col: n.col, row: n.row, wall: n.col <= 25 ? 'L' : 'R', bay: Math.floor(k / 5) + 1, c: (k % 5) + 1 }; }).concat(arcList || [], MH ? MH.seatList() : []); }
  // 미니맵에서 고른 곳 앞으로: 명소 = goSpot · 추모관 = 금빛 문 4.5m 앞에서 문을 봄
  function miniGo(it) {
    if (disposed || !it) return;
    if (it.type === 'extra') { uxGo(it); return; } // (2026-12-22) 체험 지점 앞으로
    if (it.type !== 'hall') { if (it.id) goSpot(it.id); return; }
    const [bx, bz, ry] = it.door; let x = bx + Math.sin(ry) * 4.5, z = bz + Math.cos(ry) * 4.5;
    for (const d of [4.5, 6, 3.5]) { const tx = bx + Math.sin(ry) * d, tz = bz + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (MH?.inHall) MH.leave();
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
  function uxTick(t, dt) { // (2026-12-22) 체험 3곳(usa-exp.js): 입장 4초 뒤 만듦(첫 화면을 늦추지 않게), 추모관 · 펜타곤 실내에서는 멈춤
    if (MH?.inHall || phInside) return; if (uxT0 === null) uxT0 = t;
    if (!UX && t - uxT0 > 4) { const b0 = new Set(scene.children); try { UX = createUsaExperiences({ T, parent: scene, blocked: (x, z) => blocked(x, z, surfaceAt(x, z)), surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, assetBase: assetBase + 'theme4/models/', player: () => player, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: uxDone }); for (const p of UX.pickables) pickables.push({ mesh: p.mesh, kind: 'usx', onPick: p.onPick }); } catch (e) { console.warn('[theme4] exp', e); UX = { update() {}, pickables: [], dispose() {} }; } warmLate(b0); }
    if (!AX && t - uxT0 > 6) { const b0 = new Set(scene.children); try { AX = createPlazaExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, player: () => player, yaw: () => input.yaw, onDone: uxDone }); } catch (e) { console.warn('[theme4] plaza', e); AX = { update() {}, pickables: [], camera() { return false; }, dispose() {} }; } warmLate(b0); } // (2026-12-26) 광장 체험 아홉 가지
    UX?.update(t, dt); AX?.update(t, dt);
  }
  function uxDone(e) { // 체험 하나를 마치면 그때 서 있는 곳에서 가장 가까운 추모관 문 안내 (번호 · 거리 숫자는 보이지 않음). 촛불은 20초 묵념이 끝난 뒤
    setTimeout(() => { if (disposed || MH?.inHall || phInside) return; let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.PT) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
      if (best && bd < 140) notify(langIdx() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `🏮 가까운 곳에 ${best.ko} 기억의 정원이 있어요. 아이 자리를 마련해 보세요.`); }, e?.kind === 'vigil' ? 26000 : 7000);
  }
  function uxGo(it) { // 미니맵 체험 아이콘: 체험 앞(ry 쪽 3~9m 중 안 막힌 곳)에서 체험을 봄
    const ry = it.ry ?? 0; let x = it.x + Math.sin(ry) * 3, z = it.z + Math.cos(ry) * 3;
    for (const d of [3, 4.5, 6, 7.5, 9]) { const tx = it.x + Math.sin(ry) * d, tz = it.z + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (MH?.inHall) MH.leave();
    hallJump({ x, z, yaw: ry }); notify(langIdx() ? `✨ ${it.label}: tap it to take part.` : `✨ ${it.label} 앞이에요. 눌러서 함께해 보세요.`);
  }
  // 고른 자리 앞으로 순간이동 (칸을 바라보게)
  function goSeat(id) {
    if (HALL_RE.test(id)) { const s = MH?.stand(id); if (!s) return false; deskView(null); if (phInside) phSet(false); selMarker && (selMarker.visible = false); if (phSel) phSel.visible = false; hallJump(s); return true; } // 별빛 추모관 칸 앞으로
    if (MH?.inHall) MH.leave();
    if (ARC_RE.test(id)) { const s = arcList?.find((q) => q.id === id); if (!s || disposed) return false; deskView(null); const f = ARC.floors[s.floor - 1]; hallJump({ x: f.x + s.x, z: f.z + s.z + s.nz * 2.6, yaw: s.nz > 0 ? 0 : Math.PI, pitch: 0.08 }); arcMark(s); return true; } // 지하 기록관 칸 앞으로
    const n = phNiches.find((q) => q.id === id); if (!n || disposed) return false;
    deskView(null);
    player.x = PHL.x + n.lx + n.fx * 2.6; player.z = PHL.z + n.lz + n.fz * 2.6; player.y = 0; camInit = false;
    setLook(Math.atan2(n.fx, n.fz), 0.08); phSet(true); markSeat(n); return true;
  }

  // 위에서 보기(미리보기 T). 명예의 전당 · 봉안당 안에서는 바깥 세상이 숨겨져 있어 광장 위를 비추면 검은 화면이었음 →
  // 실내(지도 밖 PHL)를 위에서 보고, 안내데스크 지도처럼 천장(4.9m 위)을 잘라 냄. 끄면 원래대로 (2026-12-15)
  let tvSave = null;
  function topView(on) {
    if (!built) return;
    if (on) {
      if (phInside && !ov) {
        const af = arcF ? ARC.floors[arcF - 1] : null, cx = af ? af.x : PHL.x, cz = af ? af.z : PHL.z - 19; camera.position.set(cx, 120, cz); camera.up.set(0, 0, -1); camera.lookAt(cx, 0, cz);
        tvSave = { far: camera.far, fog: scene.fog ? [scene.fog.near, scene.fog.far] : null }; camera.far = 400; camera.updateProjectionMatrix();
        if (scene.fog) { scene.fog.near = 900; scene.fog.far = 2200; } ovCut(true);
      } else { camera.position.set(0, 160, 0); camera.up.set(0, 0, -1); camera.lookAt(0, 0, 0); }
    } else {
      camera.up.set(0, 1, 0);
      if (tvSave) { ovCut(false); camera.far = tvSave.far; camera.updateProjectionMatrix(); if (tvSave.fog && scene.fog) { scene.fog.near = tvSave.fog[0]; scene.fog.far = tvSave.fog[1]; } tvSave = null; }
    }
  }

  // ---------- 테마 전환 때 메모리 해제 (2026-12-15 점검 H4) ----------
  // 공통 흐름(leaveUsa)에서 부름: usa.dispose(); usa = null; → 다시 4층에 오면 createUsaPlaza를 새로 만듦.
  // 씬(맵 · 건물 · 명예의 전당 …)의 geometry · material · texture · 문 렌더 타깃을 풀고, 붙인 DOM(시설 버튼 · 스타일)과 window 리스너를 뗄.
  // 캐릭터(actors.js, 다른 테마와 같이 쓸 수 있음)는 건드리지 않음. 엔진은 자체 requestAnimationFrame · setInterval이 없음(그리기는 바깥 루프가 render() 호출)
  let disposed = false;
  function dispose() {
    if (disposed) return; 
    try { if (active) setActive(false); } catch (e) { console.warn('[theme4] dispose leave', e); }
    try { if (built) deskView(null); topView(false); } catch (e) {}
    disposed = true;
    try { GAL?.dispose(); } catch (e) { void e; } GAL = null; galOn = false;
    try { MH?.dispose(); } catch (e) { void e; } MH = null; try { MINI?.dispose(); } catch (e) { void e; } MINI = null;
    try { UX?.dispose(); } catch (e) { void e; } UX = null; try { AX?.dispose(); } catch (e) { void e; } AX = null; // (2026-12-22) 체험
    if (typeof window !== 'undefined') { window.removeEventListener('petstarway-lang-change', onLang); window.removeEventListener('petstarway-account-ready', onAcctReady); window.removeEventListener('petstarway-account-clear', onAcctClear); }
    facBar?.remove(); facBar = null; facStyle?.remove(); facStyle = null; facKey = '';
    document.body.classList.remove('lh-theme4-on');
    const geos = new Set(), mats = new Set(), texs = new Set(), skip = new Set();
    const tex = (v) => { if (v && v.isTexture) texs.add(v); else if (Array.isArray(v)) v.forEach((q) => q && q.isTexture && texs.add(q)); };
    if (scene) {
      visitor?.g?.traverse((o) => skip.add(o));
      scene.traverse((o) => {
        if (skip.has(o)) return;
        if (o.geometry) geos.add(o.geometry);
        for (const m of (o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [])) { mats.add(m); for (const k in m) tex(m[k]); if (m.uniforms) for (const k in m.uniforms) tex(m.uniforms[k]?.value); }
        if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null; }
      });
      tex(scene.background); tex(scene.environment);
      if (visitor?.g) visitor.g.removeFromParent();
      scene.environment?.renderTarget?.dispose(); scene.clear(); scene.background = null; scene.environment = null; // (2026-12-22 oNR2) 환경맵(PMREM) 렌더 타깃째 지움(테마 나갈 때마다 약 6MB 쌓였음)
    }
    try { pgRT.dispose(); } catch (e) {}
    for (const g of geos) { try { g.dispose(); } catch (e) {} }
    for (const m of mats) { try { m.dispose(); } catch (e) {} }
    for (const t of texs) { try { t.dispose(); } catch (e) {} }
    LANG_REDRAW.length = 0; pickables.length = 0; ledScreens.length = 0; ledCanvases.length = 0; lightsInside.length = 0; outHidden = [];
    built = false; mapReady = false; phGroup = null; arcRoot = null; arcSel = null; arcList = null; arcF = 0; nicheMesh = null; selMarker = null; playerTag = null; sea = null; flagGeo = null;
    return { geometries: geos.size, materials: mats.size, textures: texs.size };
  }

  return { get active() { return active; }, setActive, whenReady, dispose, get disposed() { return disposed; }, get phInside() { return phInside; }, get arcFloor() { return arcF; }, phLayout: { x: PHL.x, z: PHL.z, dim: PH_DIM, wing: PH_WING, wings: PH_WINGS }, spots: USA_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, get hallMergeInfo() { return hallMergeInfo; }, hallRects, layout: USA, surfaceAt, blocked, topView, deskView, seatList, paintSeats: (t, m) => MH?.paint(t, m), memorialHalls: () => MH?.halls || [], goSeat, showcaseDemo, refreshShowcase: () => refreshShowcase(true), get showSlots() { return showSlots; }, get deskMode() { return ov ? ov.mode : null; }, renderOnly: () => built && renderer.render(scene, camera), modelState, get scene() { return scene; }, get phMergeInfo() { return phMergeInfo; }, get camera() { return camera; }, player };
}
