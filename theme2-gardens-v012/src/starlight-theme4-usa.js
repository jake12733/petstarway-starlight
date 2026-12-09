// 테마 4 · 미국 · 백악관 별빛 기념관 (2026-12-09)
// 시안: 타임스퀘어 같은 전광판 빌딩 숲 가운데 백악관, 내부는 봉안당(추모 칸). 오른쪽 바다에 자유의 여신상 섬과 금문교.
// 맵(땅·백악관·빌딩·다리)은 Blender(tmp/scripts/t4_map.py) → assets/theme4/models/map-v1.glb. 재질 이름(M_*)으로 여기서 질감을 입힘.
// 여신상·분수·샹들리에·택시는 Tripo 3D 모델(assets/theme4/models/<이름>-v1.glb). 없으면 그냥 빼고 보여 줌.
// 좌표: x 동쪽, y 위, z 남쪽(입구). 캐릭터 이동·카메라는 테마2·3과 같은 방식.
import { makeVisitor } from './actors.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { Water } from '../vendor/jsm/objects/Water.js';

// 백악관 크기 (2026-12-09 1.4배로 키움). Blender 맵과 같은 값이어야 함: 기준점 = 정면 벽 가운데(z=-18) 바닥
const WS = 1.4, WZ = -18;
const wx = (x) => +(x * WS).toFixed(3), wz = (z) => +(WZ + (z - WZ) * WS).toFixed(3), wy = (y) => +(y * WS).toFixed(3);
export const USA = {
  ver: 'v6', ws: WS,
  // 펜타곤 (2026-12-09): 산책로 남동쪽 바다의 섬 위. Blender map-v5.json의 pentagon · island 값과 같아야 함
  pentagon: { x: 150, z: 105, R: 70, rot: -2.551532, h: 13 },
  island: { x: 170, z: 110, r: 106 }, parking: [207, 234, 142, 162],
  spawn: { x: 0, z: 26, yaw: 0 },
  facade: { x0: wx(-17), x1: wx(17), zF: -18, zB: wz(-40), t: wy(0.7) },
  hall: { x0: wx(-16.3), x1: wx(16.3), z0: wz(-39.3), z1: wz(-18.7), y: wy(0.9), top: wy(10.9) },
  openings: [[-14.2, -8.6], [-4.6, -1.6], [-1.3, 1.3], [1.6, 4.6], [8.6, 14.2]].map(([a, b]) => [wx(a), wx(b)]),
  porticoCols: [[5.6017, -16.4989], [4.1012, -13.8988], [1.5012, -12.3976], [-1.5012, -12.3976], [-4.1012, -13.8988], [-5.6017, -16.4989]].map(([x, z]) => [wx(x), wz(z)]),
  bounds: { x0: -47.2, x1: 41.5, z0: -48.8, z1: 39.2 },
  neCluster: { x0: 23.4, x1: 44.6, z0: -62.6, z1: -35.4 },
  beds: [[-12.6, -5.5, 6.6, 9.6], [5.5, 12.6, 6.6, 9.6], [-12.6, -9.6, -5.6, -2.5], [9.6, 12.6, -5.6, -2.5], [-21, -11, -11.4, -9.6], [11, 21, -11.4, -9.6], [-30, -22, 2, 6], [22, 30, 2, 6]],
  fountain: { x: 0, z: 2, r: 3.3 },
  lawn: [-13, 13, -6, 10],
  stairs: [wx(-3.45), wx(3.45), wz(-39.3), wz(-33.2)], desk: [wx(-8.5), wx(-4.9), wz(-22.7), wz(-21.5)], altar: [wx(4.9), wx(8.5), wz(-22.7), wz(-21.5)],
  lamps: [[-16, 16], [16, 16], [-16, -8], [16, -8], [-30, 24], [30, 24], [-40, -20], [40.6, -20], [40.6, 6], [40.6, 30], [-40, 10], [-28, -40], [28, -40]],
  benches: [[-20, 12, 0], [-24, 12, 0], [20, 12, 0], [24, 12, 0], [-34, -6, 1], [-34, 0, 1], [34, -6, 1], [34, 0, 1], [38, 18, 1], [38, 26, 1]],
  liberty: { x: 120, z: -18, y: 3.4, h: 44, face: [15, 5] }, // face: 여신상이 바라보는 곳 (광장·산책로 쪽)
  trees: [[-26, 4, 8.5], [26, 4, 8.5], [-29, -13.5, 9], [29, -13.5, 9], [-43, 30, 9], [-43, -34, 9], [-30, -44, 8], [30, -30, 8], [-43, 0, 8.5]],
  chandeliers: [[-9.5, -27.5], [0, -27.5], [9.5, -27.5], [0, -21.2]].map(([x, z]) => [wx(x), wz(z)]),
  taxis: [[-58.5, 18, 0], [-51.5, -12, Math.PI], [-58.5, -30, 0], [-8, 44.2, Math.PI / 2], [14, 49.8, -Math.PI / 2], [30, 44.2, Math.PI / 2], [-30, -53.6, Math.PI / 2], [8, -60.2, -Math.PI / 2]],
};

// 텔레포트 장소 (테마4가 켜져 있을 때 goSpot)
export const USA_SPOTS = [
  { id: 'entry', label: '🚪 백악관 광장 입구', x: 0, z: 26, look: [0, -20] },
  { id: 'lawn', label: '⛲ 분수 잔디밭', x: 0, z: 12.5, look: [0, 2] },
  { id: 'hall', label: '🏛️ 백악관 별빛 기념관 (실내)', x: 0, z: -21, look: [0, -40] },
  { id: 'west', label: '🕯️ 기념관 서쪽 추모 벽', x: -18.5, z: -33, look: [-23, -33] },
  { id: 'east', label: '🕯️ 기념관 동쪽 추모 벽', x: 18.5, z: -33, look: [23, -33] },
  { id: 'bay', label: '🗽 바닷가 산책로 · 자유의 여신상', x: 39.6, z: 10, look: [120, -18] },
  { id: 'pentagon', label: '🛡️ 펜타곤 광장', x: 82, z: 64, look: [150, 105] },
  { id: 'bridge', label: '🌉 금문교 전망', x: 39.6, z: 8, look: [245, -210] },
];

export function createUsaPlaza({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '4층', nickname = null, onFacility = () => {} }) {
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
  const NICHES = []; let nicheMesh = null, selMarker = null, selected = -1;
  const ledScreens = [], ledCanvases = []; let ledTick = 0;
  const lightsInside = []; let sea = null;
  const pickables = []; // {mesh, kind}
  const rnd = (() => { let s = 20261209; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();

  // ---------- 높이 · 충돌 ----------
  const F = U.facade, H = U.hall;
  const inRect = (x, z, r, x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  const inHall = (x, z, r = 0) => x > H.x0 + r && x < H.x1 - r && z > H.z0 + r && z < H.z1 - r;
  function surfaceAt(x, z) {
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
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + 0.05, rr = I.r - 9 - (k % 3) * 4; const x = I.x + Math.cos(a) * rr, z = I.z + Math.sin(a) * rr; if (inPentagon(x, z, 7)) continue; if (x > P[0] - 5 && x < P[1] + 5 && z > P[2] - 5 && z < P[3] + 5) continue; U.trees.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10, 8]); }
  }
  function blocked(x, z, y, forCam = false) {
    const r = forCam ? 0.06 : R, B = U.bounds;
    const I = U.island, inEast = Math.hypot(x - I.x, z - I.z) < I.r - 1 - r;
    if (!inEast && (x < B.x0 + (forCam ? -1 : 0) || x > B.x1 + (forCam ? 1 : 0) || z < B.z0 || z > B.z1)) return !forCam || x < B.x0 - 1.5 || z > B.z1 + 1.5;
    if (inPentagon(x, z, forCam ? 0 : r + 0.2)) return !forCam || y < U.pentagon.h + 0.8;
    const N = U.neCluster; if (inRect(x, z, r, N.x0, N.x1, N.z0, N.z1)) return true;
    // 백악관: 바깥벽 안쪽은 홀 · 문 통로만
    if (inRect(x, z, r, F.x0, F.x1, F.zB, F.zF)) {
      if (inHall(x, z, r)) {
        for (const b of [U.stairs, U.desk, U.altar]) if (inRect(x, z, r, b[0], b[1], b[2], b[3])) return true;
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
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
  };
  const loadTex = (f, rep, srgb = true) => { const t = new T.TextureLoader(LM).load(texUrl(f)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  function facadeTex(base, glass, lit) { // 6m × 7m 한 칸: 창 3열 × 2층
    const draw = (g, w, h, emis) => {
      g.fillStyle = emis ? '#000' : base; g.fillRect(0, 0, w, h);
      for (let fl = 0; fl < 2; fl++) for (let c = 0; c < 3; c++) {
        const x = 10 + c * 82, y = 14 + fl * 120, ww = 66, hh = 92;
        const on = rnd() < lit;
        if (emis) { if (on) { g.fillStyle = `rgba(255,${190 + rnd() * 40 | 0},${110 + rnd() * 50 | 0},1)`; g.fillRect(x, y, ww, hh); } continue; }
        const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, glass[0]); gr.addColorStop(1, glass[1]); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
        if (on) { g.fillStyle = 'rgba(255,214,150,.55)'; g.fillRect(x, y, ww, hh); }
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, y, ww, 6);
      }
    };
    const map = canvasTex(256, 256, (g, w, h) => draw(g, w, h, false), 1 / 6, 1 / 7);
    const em = canvasTex(256, 256, (g, w, h) => draw(g, w, h, true), 1 / 6, 1 / 7);
    return { map, em };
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
    const fa = facadeTex('#4b5260', ['#2c3a4e', '#7d93ad'], 0.28), fb = facadeTex('#6a4a3a', ['#2a2f38', '#5d6b7d'], 0.36), fc = facadeTex('#8a8a8e', ['#33404f', '#8fa3b8'], 0.22);
    Object.assign(M, {
      M_paving: std({ map: stoneTex(), roughness: 0.85 }),
      M_grass: std({ map: gr, normalMap: grN, color: 0xb8d48a, roughness: 1 }),
      M_asphalt: std({ map: noiseTex('#2a2a2d', '#6a6a70'), roughness: 0.95 }),
      M_curb: std({ color: 0xcfc8bd, roughness: 0.85 }),
      M_soil: std({ map: noiseTex('#4a3524', '#2a1c10', 1800, 1 / 2), roughness: 1 }),
      M_wh_white: std({ color: 0xffffff, roughness: 0.8, emissive: 0xfff6e8, emissiveIntensity: 0.3 }),
      M_wh_trim: std({ color: 0xffffff, roughness: 0.65, emissive: 0xfff6e8, emissiveIntensity: 0.36 }),
      M_win: std({ color: 0x2f3746, roughness: 0.18, metalness: 0.4, emissive: 0xffc890, emissiveIntensity: 0.9 }),
      M_int_wall: std({ color: 0xfaf5ea, roughness: 0.85, emissive: 0xfff4e2, emissiveIntensity: 0.12 }),
      M_int_floor: std({ map: marbleTex(), roughness: 0.25, metalness: 0.05 }),
      M_carpet: std({ color: 0x9a1018, roughness: 1 }),
      M_gold: std({ color: 0xd4ab52, roughness: 0.32, metalness: 0.85 }),
      M_ceiling: std({ map: coffer(), roughness: 0.9, side: T.DoubleSide }),
      M_tower_a: std({ map: fa.map, emissiveMap: fa.em, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.45, metalness: 0.25 }),
      M_tower_b: std({ map: fb.map, emissiveMap: fb.em, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.7 }),
      M_tower_c: std({ map: fc.map, emissiveMap: fc.em, emissive: 0xffffff, emissiveIntensity: 1.15, roughness: 0.5, metalness: 0.2 }),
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
      M_pent: std({ map: pentTex.map, emissiveMap: pentTex.em, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.75, color: 0xffffff }),
      M_pent_roof: std({ color: 0x5c6068, roughness: 0.85 }),
      M_pent_trim: std({ color: 0xe9e5dc, roughness: 0.7 }),
    });
  }

  // ---------- 하늘 · 바다 ----------
  function sky() {
    const g = new T.SphereGeometry(1400, 32, 16);
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: {}, vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y,0.,1.);vec3 top=vec3(.012,.018,.055),mid=vec3(.04,.06,.15),hor=vec3(.20,.13,.30);vec3 c=mix(hor,mid,smoothstep(0.,.14,h));c=mix(c,top,smoothstep(.14,.7,h));vec3 q=floor(d*300.);float r=fract(sin(dot(q,vec3(12.9898,78.233,45.164)))*43758.5453);c+=vec3(.9,.92,1.)*step(.9982,r)*smoothstep(.04,.3,h)*(.45+.55*fract(r*97.));float md=dot(d,normalize(vec3(.30,.46,-.84)));c+=vec3(1.,.98,.9)*smoothstep(.99935,.99955,md)*1.4+vec3(.55,.62,.85)*(pow(max(md,0.),300.)*.5+pow(max(md,0.),14.)*.07);gl_FragColor=vec4(c,1.);}' });
    const s = new T.Mesh(g, m); s.renderOrder = -10; scene.add(s);
    const cl = canvasTex(256, 128, (gx) => { for (let i = 0; i < 14; i++) { const x = 40 + rnd() * 176; const gr = gx.createRadialGradient(x, 60 + rnd() * 20, 2, x, 64, 30 + rnd() * 26); gr.addColorStop(0, 'rgba(255,226,214,.8)'); gr.addColorStop(1, 'rgba(255,220,210,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 256, 128); } });
    const cm = new T.SpriteMaterial({ map: cl, transparent: true, depthWrite: false, fog: false, opacity: 0.22, color: 0x7080b0 });
    for (const [x, y, z, s2] of [[300, 170, -700, 260], [-200, 220, -800, 300], [700, 140, -300, 240], [600, 200, 300, 260]]) { const c = new T.Sprite(cm); c.renderOrder = -10; c.position.set(x, y, z); c.scale.set(s2, s2 * 0.42, 1); scene.add(c); }
  }
  function bay() {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, res = mob ? 256 : 512;
    const wn = new T.TextureLoader(LM).load(texUrl('waternormals.jpg')); wn.wrapS = wn.wrapT = T.RepeatWrapping;
    const geo = new T.PlaneGeometry(2400, 2400);
    const w = new Water(geo, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: new T.Vector3(0.30, 0.46, -0.84).normalize(), sunColor: 0xb8c8ff, waterColor: 0x061424, distortionScale: 1.6, fog: !!scene.fog, alpha: 1.0 });
    w.material.uniforms.size.value = 0.9; w.rotation.x = -Math.PI / 2; w.position.set(800, -0.9, -200); w.name = 't4-sea';
    if (mob) { const ob = w.onBeforeRender; let f = 0; w.onBeforeRender = function (...a) { if ((f++ & 1) === 0) ob.apply(this, a); }; }
    scene.add(w); sea = w;
  }

  // ---------- 전광판 (타임스퀘어 느낌, 그림만 · 상표 없음) ----------
  const NEON = ['#ff5fa8', '#5fd6ff', '#ffd45f', '#b98bff', '#6dffb5', '#ff8a5f'];
  function paw(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); g.fill(); for (const [dx, dy] of [[-0.42, -0.2], [-0.15, -0.45], [0.15, -0.45], [0.42, -0.2]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); } }
  function heart(g, x, y, s, col, stroke) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.35, y - s * 0.85, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.35, y - s * 0.85, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); if (stroke) { g.strokeStyle = col; g.stroke(); } else { g.fillStyle = col; g.fill(); } }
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
const SIGNS = {
  pentagon: ['🛡️ 펜타곤', '🛡️ The Pentagon', '🛡️ ペンタゴン', '🛡️ 五角大楼', '🛡️ 五角大廈', '🛡️ El Pentágono', '🛡️ Le Pentagone', '🛡️ Das Pentagon', '🛡️ Lầu Năm Góc'],
  hall: ['🏛️ 백악관 별빛 기념관', '🏛️ White House Starlight Memorial', '🏛️ ホワイトハウス星明かり記念館', '🏛️ 白宫星光纪念馆', '🏛️ 白宮星光紀念館', '🏛️ Memorial Estelar', '🏛️ Mémorial étoilé', '🏛️ Sternenlicht-Gedenkstätte', '🏛️ Nhà tưởng niệm Ánh sao'],
  desk: ['💁 안내데스크', '💁 Guide Desk', '💁 案内デスク', '💁 服务台', '💁 服務台', '💁 Recepción', '💁 Accueil', '💁 Infoschalter', '💁 Quầy hướng dẫn'],
  altar: ['📖 방명록 · 추모 제단', '📖 Guestbook · Altar', '📖 芳名録・祭壇', '📖 留言簿 · 祭坛', '📖 留言簿 · 祭壇', '📖 Libro · Altar', '📖 Livre d’or · Autel', '📖 Gästebuch · Altar', '📖 Sổ lưu niệm · Bàn thờ'],
  liberty: ['🗽 자유의 여신상', '🗽 Statue of Liberty', '🗽 自由の女神像', '🗽 自由女神像', '🗽 自由女神像', '🗽 Estatua de la Libertad', '🗽 Statue de la Liberté', '🗽 Freiheitsstatue', '🗽 Tượng Nữ thần Tự do'],
};
  const SCENES = [
    (g, w, h, t, k) => { g.fillStyle = '#120a24'; g.fillRect(0, 0, w, h); g.shadowBlur = 18; g.lineWidth = Math.max(3, h * 0.025); const c = NEON[(k + (t * 0.5 | 0)) % NEON.length]; g.shadowColor = c; const s = Math.min(w, h) * 0.38; [cat, (a, b, c2, d, e) => heart(a, b, c2, d, e, true)][k % 2](g, w / 2, h / 2, s, c, true); g.shadowBlur = 0; for (let i = 0; i < 8; i++) star(g, (i * 97 + t * 30) % w, (i * 53) % h, 3 + (i % 3), 'rgba(255,255,255,.6)'); },
    (g, w, h, t, k) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffb3cf'); gr.addColorStop(1, '#ffd9a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const s = Math.min(w, h) * 0.22; for (let i = -1; i < 6; i++) paw(g, ((i * s * 1.6 + t * 26) % (w + s * 2)) - s, h * (0.3 + 0.4 * (i % 2)), s, 'rgba(255,255,255,.85)'); },
    (g, w, h, t) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#d9b8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R0 = Math.min(w * 0.42, h * 0.8); ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = R0 * 0.08; g.beginPath(); g.arc(w / 2, h * 0.92, R0 - i * R0 * 0.08, Math.PI, 0); g.stroke(); }); for (const sx of [-1, 1]) { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2 + sx * (R0 * 0.85 + i * R0 * 0.12), h * 0.88 - (i === 1 ? R0 * 0.08 : 0), R0 * 0.12, 0, Math.PI * 2); g.fill(); } } star(g, w * 0.2, h * 0.25 + Math.sin(t * 2) * 6, Math.min(w, h) * 0.06, '#fff'); },
    (g, w, h, t) => { g.fillStyle = '#ff7ac8'; g.fillRect(0, 0, w, h); const s = Math.min(w, h) * 0.12; for (let i = 0; i < 9; i++) { const tw = 0.6 + 0.4 * Math.sin(t * 3 + i); star(g, (i * 0.37 % 1) * w * 0.9 + w * 0.05, (i * 0.61 % 1) * h * 0.85 + h * 0.08, s * tw, 'rgba(255,255,255,.95)'); } },
    (g, w, h, t, k) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, Math.max(w, h) * 0.7); gr.addColorStop(0, '#ffe3ef'); gr.addColorStop(1, '#ff8fb8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const p = 1 + Math.sin(t * 3.2) * 0.07; heart(g, w / 2, h * 0.55, Math.min(w, h) * 0.38 * p, '#ff3d7f'); paw(g, w / 2, h * 0.5, Math.min(w, h) * 0.16, 'rgba(255,255,255,.9)'); },
    (g, w, h, t, k) => { g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); const c = NEON[k % NEON.length]; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 14; const fs = Math.round(h * 0.26); g.font = `800 ${fs}px "Pretendard", system-ui, sans-serif`; g.textBaseline = 'middle'; const m = MSGS[(k + (t / 6 | 0)) % MSGS.length][langIdx()]; const tw = g.measureText(m).width; const x = w - ((t * w * 0.18) % (tw + w)); g.fillText(m, x, h * 0.5); g.shadowBlur = 0; dog(g, w * 0.12, h * 0.8, h * 0.18, 'rgba(255,255,255,.5)'); },
    (g, w, h, t) => { g.fillStyle = '#7ce6d0'; g.fillRect(0, 0, w, h); dog(g, w / 2 - Math.min(w, h) * 0.05, h * 0.55, Math.min(w, h) * 0.55, 'rgba(255,255,255,.92)'); heart(g, w * 0.78, h * 0.28 + Math.sin(t * 2) * 5, Math.min(w, h) * 0.12, '#ff5c93'); },
  ];
  function leds(root) {
    const CL = { wide: [384, 192], sq: [256, 256], tall: [192, 384] };
    const pool = { wide: [], sq: [], tall: [] };
    const getC = (cls, k) => {
      const arr = pool[cls];
      if (arr.length < 6) { const [w, h] = CL[cls]; const c = document.createElement('canvas'); c.width = w; c.height = h; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.flipY = false; const o = { c, g: c.getContext('2d'), tex, k: (k * 7 + arr.length * 3) % SCENES.length, seed: ledCanvases.length, mat: new T.MeshBasicMaterial({ map: tex, toneMapped: false, fog: true }) }; arr.push(o); ledCanvases.push(o); drawLed(o, 0); return o; }
      return arr[k % arr.length];
    };
    let k = 0;
    root.traverse((o) => {
      if (!o.isMesh || !/^LED_/.test(o.name)) return;
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, sz = bb.getSize(new T.Vector3());
      const w = Math.max(sz.x, sz.z), h = sz.y, a = w / Math.max(0.01, h);
      const cls = a > 1.4 ? 'wide' : a < 0.72 ? 'tall' : 'sq';
      const L = getC(cls, k++); o.material = L.mat; o.castShadow = false; o.receiveShadow = false; ledScreens.push(o); pickables.push({ mesh: o, kind: 'led' });
    });
  }
  function drawLed(o, t) { const g = o.g, w = o.c.width, h = o.c.height; g.save(); try { SCENES[o.k](g, w, h, t + o.seed * 1.7, o.seed); } catch (e) {} g.restore(); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); o.tex.needsUpdate = true; }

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
    const geo = new T.BoxGeometry(nw, nw, 0.1);
    const mat = new T.MeshStandardMaterial({ map: nicheTex(), roughness: 0.6, emissive: 0xfff1dc, emissiveIntensity: 0.22 });
    const im = new T.InstancedMesh(geo, mat, list.length); im.name = 't4-niches';
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col3 = new T.Color();
    const WN = { N: '북쪽', W: '서쪽', E: '동쪽' };
    list.forEach((n, i) => {
      n.y = base + (n.row - 1) * pitch; e.set(0, Math.atan2(n.nx, n.nz), 0); q.setFromEuler(e);
      m4.compose(new T.Vector3(n.x + n.nx * 0.05, n.y, n.z + n.nz * 0.05), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, m4);
      col3.setHSL(0.09 + rnd() * 0.03, 0.2, 0.93 + rnd() * 0.07); im.setColorAt(i, col3);
      n.id = `T4-${n.wall}${String(n.col).padStart(2, '0')}-${n.row}`; n.label = `백악관 기념관 ${WN[n.wall]} 벽 ${n.col}열 · ${n.row}단`; n.inst = i;
      NICHES.push(n);
    });
    im.receiveShadow = true; scene.add(im); nicheMesh = im; pickables.push({ mesh: im, kind: 'niche' });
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

  // ---------- 꽃 · 관목 ----------
  function flowers() {
    const pts = [];
    for (const [x0, x1, z0, z1] of U.beds) { const n = Math.round((x1 - x0) * (z1 - z0) * 9); for (let i = 0; i < n; i++) pts.push([x0 + rnd() * (x1 - x0), 0.36 + rnd() * 0.2, z0 + rnd() * (z1 - z0)]); }
    for (let i = 0; i < 420; i++) { const a = rnd() * Math.PI * 2; pts.push([U.fountain.x + Math.cos(a) * (3.6 + rnd() * 0.9), 0.2 + rnd() * 0.18, U.fountain.z + Math.sin(a) * (3.6 + rnd() * 0.9)]); }
    const geo = new T.IcosahedronGeometry(0.11, 0), mat = new T.MeshStandardMaterial({ roughness: 0.8 });
    const im = new T.InstancedMesh(geo, mat, pts.length); const m4 = new T.Matrix4(), c = new T.Color();
    const cols = [0xff6f91, 0xff9671, 0xffc75f, 0xf9f871, 0xffffff, 0xc77dff, 0xff4d6d];
    pts.forEach((p, i) => { const s = 0.7 + rnd() * 0.8; m4.makeScale(s, s, s).setPosition(p[0], p[1], p[2]); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cols[(rnd() * cols.length) | 0])); });
    scene.add(im);
    // 잎 (꽃 밑 초록 덩어리)
    const lg = new T.IcosahedronGeometry(0.32, 0), lm = new T.MeshStandardMaterial({ color: 0x3f6b2a, roughness: 1 });
    const leaves = []; for (const [x0, x1, z0, z1] of U.beds) { const n = Math.round((x1 - x0) * (z1 - z0) * 1.6); for (let i = 0; i < n; i++) leaves.push([x0 + rnd() * (x1 - x0), 0.32, z0 + rnd() * (z1 - z0)]); }
    const li = new T.InstancedMesh(lg, lm, leaves.length); leaves.forEach((p, i) => { const s = 0.7 + rnd() * 0.7; m4.makeScale(s, s * 0.7, s).setPosition(...p); li.setMatrixAt(i, m4); }); li.receiveShadow = true; scene.add(li);
  }
  function lampHeads() {
    const g = new T.SphereGeometry(0.26, 12, 8), m = new T.MeshBasicMaterial({ color: 0xfff0c8 });
    const gm = new T.SpriteMaterial({ map: glowTex(), color: 0xffd28a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    const pg = new T.PlaneGeometry(9, 9); pg.rotateX(-Math.PI / 2);
    const pm = new T.MeshBasicMaterial({ map: glowTex(), color: 0xffb860, transparent: true, opacity: 0.42, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    for (const [x, z] of U.lamps) { const s = new T.Mesh(g, m); s.position.set(x, 4.35, z); scene.add(s); const sp = new T.Sprite(gm); sp.position.set(x, 4.35, z); sp.scale.set(2.6, 2.6, 1); scene.add(sp); const p = new T.Mesh(pg, pm); p.position.set(x, 0.06, z); p.renderOrder = 2; scene.add(p); }
  }

  let glowT = null;
  function glowTex() {
    if (glowT) return glowT;
    glowT = canvasTex(128, 128, (gx) => { const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128); });
    return glowT;
  }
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
  function loadModel(name, file, place) {
    modelState[name] = 'loading';
    new GLTFLoader(LM).load(glbUrl(file), (g) => {
      try { g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); place(g.scene); modelState[name] = 'ok'; } catch (e) { console.warn('[theme4] place', name, e); modelState[name] = 'fail'; }
    }, undefined, () => { modelState[name] = 'fail'; });
  }
  function loadMap() {
    modelState.map = 'loading';
    new GLTFLoader(LM).load(glbUrl(`map-${U.ver}.glb`), (g) => {
      const root = g.scene; root.name = 't4-map';
      root.traverse((o) => {
        if (!o.isMesh) return;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        const rep = ms.map((m) => (m && M[m.name]) || m);
        o.material = Array.isArray(o.material) ? rep : rep[0];
        o.castShadow = !/T4_bay|T4_ground/.test(o.name); o.receiveShadow = true;
        if (/T4_towers/.test(o.name)) o.castShadow = false;
        if (/T4_whitehouse/.test(o.name)) pickables.push({ mesh: o, kind: 'wh' });
        if (/T4_pentagon/.test(o.name)) pickables.push({ mesh: o, kind: 'pentagon' });
      });
      leds(root);
      scene.add(root); modelState.map = 'ok'; mapReady = true;
    }, undefined, (e) => { console.warn('[theme4] map', e); modelState.map = 'fail'; });
    // Tripo 모델
    loadModel('liberty', 'liberty-v1.glb', (s) => { const L = U.liberty; const g = fitModel(s, L.h); g.position.set(L.x, L.y, L.z); g.rotation.y = Math.atan2(L.face[0] - L.x, L.face[1] - L.z); g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); scene.add(g); pickables.push({ mesh: g, kind: 'liberty' }); });
    loadModel('fountain', 'fountain-v1.glb', (s) => { const wm = new T.MeshStandardMaterial({ map: marbleTex(), color: 0xffffff, roughness: 0.35 }); s.traverse((o) => { if (o.isMesh) o.material = wm; }); const g = fitModel(s, 3.0); g.position.set(U.fountain.x, 0.4, U.fountain.z); scene.add(g); });
    loadModel('chandelier', 'chandelier-v1.glb', (s) => { const base = fitModel(s, 2.2 * WS); for (const [x, z] of U.chandeliers) { const c = base.clone(); c.position.set(x, H.top - 2.6, z); c.traverse((o) => { if (o.isMesh) o.castShadow = false; }); scene.add(c); } });
    loadModel('taxi', 'taxi-v1.glb', (s) => { const base = fitModel(s, 4.8, 'len'); const bb = new T.Box3().setFromObject(base).getSize(new T.Vector3()); const along = bb.x >= bb.z ? 0 : Math.PI / 2; for (const [x, z, r] of U.taxis) { const c = base.clone(); c.position.set(x, 0, z); c.rotation.y = r + along + Math.PI / 2; scene.add(c); } });
    trees();  }

  // 둥글게 다듬은 가로수 (시안처럼 초록 공 모양 나무)
  function trees() {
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
  // 지붕 위 성조기 (실제 백악관처럼). 캔버스로 그린 깃발을 바람에 흔들리게
  let flagGeo = null, flagBase = null;
  function flag() {
    const roofY = wy(12.05), fz = wz(-24.5), px = 0, PH = 12;
    const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, PH, 8), new T.MeshStandardMaterial({ color: 0xdedede, metalness: 0.7, roughness: 0.35 }));
    pole.position.set(px, roofY + PH / 2, fz); pole.castShadow = true; scene.add(pole);
    const knob = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), M.M_gold); knob.position.set(px, roofY + PH + 0.05, fz); scene.add(knob);
    const tex = canvasTex(512, 270, (g, w, h) => {
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); }
      const cw = w * 0.4, ch = h * 7 / 13; g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, cw, ch);
      g.fillStyle = '#ffffff';
      for (let r = 0; r < 9; r++) { const n = r % 2 ? 5 : 6; for (let k = 0; k < n; k++) { const x = cw * ((k + (r % 2 ? 1 : 0.5)) / 6), y = ch * (r + 1) / 10; star(g, x, y, 5.5, '#ffffff'); } }
    });
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; tex.repeat.set(1, 1);
    flagGeo = new T.PlaneGeometry(5.6, 2.95, 24, 10); flagGeo.translate(2.8, 0, 0);
    flagBase = flagGeo.attributes.position.array.slice();
    const fm = new T.Mesh(flagGeo, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: 0.8 }));
    fm.position.set(px + 0.08, roofY + PH - 1.6, fz); fm.rotation.y = -0.5; fm.castShadow = true; scene.add(fm);
  }
  function waveFlag(t) {
    if (!flagGeo) return; const p = flagGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = flagBase[i], y = flagBase[i + 1], k = x / 5.6; p[i + 2] = Math.sin(x * 1.5 - t * 3.2 + y * 0.4) * 0.28 * k; p[i + 1] = y - k * k * 0.15; }
    flagGeo.attributes.position.needsUpdate = true; flagGeo.computeVertexNormals();
  }
  // ---------- 안내 표지 ----------
  function signSprite(text, w = 3.4) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 96; const g = c.getContext('2d');
    g.fillStyle = 'rgba(18, 25, 48, 0.84)'; g.beginPath(); g.roundRect ? g.roundRect(8, 8, 624, 80, 40) : g.rect(8, 8, 624, 80); g.fill();
    g.strokeStyle = 'rgba(255, 232, 194, 0.7)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#fff6e6'; g.font = '600 34px "Pretendard", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 320, 50);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(w, w * 0.15, 1); sp.renderOrder = 14; return sp;
  }
  function signs() {
    const add = (t, x, y, z, w, kind) => { const s = signSprite(t, w); s.position.set(x, y, z); scene.add(s); if (kind) pickables.push({ mesh: s, kind }); return s; };
    const li = langIdx(); add(SIGNS.hall[li], 0, wy(13.8), wz(-12), 7.5);
    add(SIGNS.desk[li], wx(-6.7), H.y + 2.6, wz(-22.1), 2.8, 'desk');
    add(SIGNS.altar[li], wx(6.7), H.y + 2.6, wz(-22.1), 3.0, 'altar');
    add(SIGNS.pentagon[li], U.pentagon.x, U.pentagon.h + 9, U.pentagon.z, 12);
    add(SIGNS.liberty[li], U.liberty.x, 52, U.liberty.z, 9);
  }
  function nameSprite(text) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    sp.scale.set(1.45, 0.36, 1); sp.position.set(0, 2.02, 0); sp.renderOrder = 15;
    sp.userData.setText = (t) => {
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(18, 25, 48, 0.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 10, 228, 44, 22) : ctx.rect(14, 10, 228, 44); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 194, 0.65)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff6e6'; ctx.font = '600 21px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33);
      tx.needsUpdate = true;
    };
    sp.userData.setText(text); return sp;
  }

  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(0x161b38, 170, 1050);
    camera = new T.PerspectiveCamera(61, 1, 0.1, 2400);
    materials(); sky();
    hemi = new T.HemisphereLight(0x6a7bc0, 0x2a2430, 0.62); scene.add(hemi);
    sun = new T.DirectionalLight(0xa8bcff, 0.85); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 10; sc.far = 260; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); const sk = scene.children.find((o) => o.renderOrder === -10); if (sk) es.add(sk.clone()); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.9; pm.dispose(); } catch (e) { console.warn('[theme4] env', e); }
    bay(); loadMap(); niches(); flowers(); lampHeads(); signs(); flag(); nightLights();
    { const amb = new T.PointLight(0xfff0dc, 0, 0); scene.add(amb); } for (const [x, z] of [[-11, -25], [11, -25], [-11, -34], [11, -34], [0, -21.5], [0, -30]].map(([x, z]) => [wx(x), wz(z)])) { const l = new T.PointLight(0xffe6c4, 40, 30, 1.4); l.position.set(x, H.top - 3.2, z); scene.add(l); lightsInside.push(l); }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    if (nickname) { playerTag = nameSprite(nickname()); visitor.g.add(playerTag); }
  }
  function placeSun(px, pz) { const sx = Math.round(px / 4) * 4, sz = Math.round(pz / 4) * 4; sun.target.position.set(sx, 0, sz); sun.position.set(sx + 34, 62, sz + 40); sun.target.updateMatrixWorld(); }

  function whereName() {
    if (inHall(player.x, player.z)) return `${wherePrefix} · 백악관 별빛 기념관`;
    if (player.x > 42 && player.z > 8) return `${wherePrefix} · 펜타곤 광장`;
    if (player.x > 34) return `${wherePrefix} · 바닷가 산책로`;
    return `${wherePrefix} · 백악관 광장`;
  }

  function pick(clientX, clientY) {
    if (!active || !camera) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh), true);
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      if (p.kind === 'wh') return false;                         // 벽에 가려진 것
      if (p.kind === 'niche') {
        if (h.distance > 18) return false;
        const n = NICHES.find((v) => v.inst === h.instanceId); if (!n) return false;
        selected = NICHES.indexOf(n);
        selMarker.position.set(n.x + n.nx * 0.09, n.y, n.z + n.nz * 0.09); selMarker.rotation.y = Math.atan2(n.nx, n.nz); selMarker.visible = true;
        notify(`🏮 ${n.label} (${n.id}) · 빈 자리`); return true;
      }
      if (p.kind === 'desk') { onFacility('desk'); return true; }
      if (p.kind === 'altar') { notify('📖 방명록 · 추모 제단: 소중한 아이에게 마음을 남겨 주세요.'); return true; }
      if (p.kind === 'pentagon') { if (h.distance < 200) { notify(MSG_PENT[langIdx()]); return true; } return false; }
      if (p.kind === 'liberty') { notify('🗽 자유의 여신상: 바닷가 산책로에서 가장 잘 보여요.'); return true; }
      if (p.kind === 'led') { if (h.distance < 160) { notify('✨ PetStarway 전광판: 별이 된 아이들을 함께 기억해요.'); return true; } return false; }
    }
    return false;
  }

  function setActive(on) {
    if (on && !built) build();
    if (on && !active) {
      saved = getLook(); Object.assign(player, { x: U.spawn.x, y: 0, z: U.spawn.z }); camInit = false; setLook(U.spawn.yaw, 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname());
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false);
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

  let shadowTick = 0;
  function render(dt, now) {
    if (!built || holdRender) return;
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = input.f, s = input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { tryMove(player.x + dx, player.z) || tryMove(player.x, player.z + dz); }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { // 카메라 (테마2·3과 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725; const side = 0.65;
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; } back = ok; }
      if (playerTag) playerTag.visible = back > 1.5;
      const lift = Math.max(0, (2.2 - back) * 0.35);
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side * (back / 3.725), player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side * (back / 3.725));
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + 0.59 + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    setWhere(whereName());
    // 전광판: 한 프레임에 2장씩 돌아가며 다시 그림
    if (ledCanvases.length) { for (let i = 0; i < 2; i++) { const o = ledCanvases[(ledTick++) % ledCanvases.length]; drawLed(o, t); } }
    const fl = 0.85 + Math.sin(t * 2.1) * 0.08; for (const l of lightsInside) l.intensity = 40 * fl;
    if (sun.target.position.x !== Math.round(player.x / 4) * 4 || sun.target.position.z !== Math.round(player.z / 4) * 4) placeSun(player.x, player.z);
    if (sea) sea.material.uniforms.time.value = t * 0.5;
    waveFlag(t);
    { const b = (Math.sin(t * 3) > 0.2) ? 1 : 0.15; for (const r of beacons) r.material.opacity = b; }
    if ((shadowTick++ % 3) === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function goSpot(id) {
    const s = USA_SPOTS.find((q) => q.id === id); if (!s) return false;
    if (!built) build();
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
  }
  function topView(on) { if (!built) return; if (on) { camera.position.set(0, 160, 0); camera.up.set(0, 0, -1); camera.lookAt(0, 0, 0); } else camera.up.set(0, 1, 0); }

  return { get active() { return active; }, setActive, whenReady, spots: USA_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, layout: USA, surfaceAt, blocked, topView, renderOnly: () => built && renderer.render(scene, camera), modelState, get scene() { return scene; }, get camera() { return camera; }, player };
}
