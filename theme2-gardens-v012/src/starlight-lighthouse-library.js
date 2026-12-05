/**
 * PetStarWay · 테마2 (2층 · 등대 별빛 서고) v2 — 참고 이미지 디테일 반영
 * - 노을빛 해안 언덕 위, 앞면이 열린 크림색 등대 안 원형 서가(아치형 추모 벽감)
 * - 10개 층 서가 × 층당 100칸 = 총 1,000칸 (서가 01~10 = 정원 01~10과 같은 단위)
 * - 1층 정원 씬과 분리된 별도 씬 (1층 충돌·카메라·자리 로직을 건드리지 않음)
 * - 처음 2층에 들어갈 때만 씬·텍스처를 만듦 (1층 이용자 성능 영향 없음)
 * - 디테일은 대부분 캔버스로 그린 텍스처 + 인스턴싱으로 처리 (모바일 부담 최소화)
 */

import { measuredCharacter, makeVisitor } from './actors.js';
import { STEP_PHASE_PER_METER, headingYaw } from './ongi/gait.js';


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
const OPEN = 2.5; // 앞쪽 단면(컷어웨이) 각도
const THETA0 = OPEN / 2 + 0.05;
const THETA_SPAN = Math.PI * 2 - OPEN - 0.1;

const PHOTO_KEYS = ['somang-1', 'somang-2', 'somang-3', 'somang-4', 'dog', 'cat', 'rabbit', 'turtle', 'bird', 'reptile', 'pom', 'shiba', 'hamster', 'ragdoll', 'sample-dog', 'sample-cat'];
const DEMO_NAMES = ['소망이', '해피', '코코', '몽실이', '하늘이', '나비', '별이', '두부', '느림이', '구름이', '루나', '토리', '밀크', '보리', '마루', '초코'];

const radiusAt = (y) => R_BOTTOM + (R_TOP - R_BOTTOM) * Math.max(0, Math.min(1, y / TOWER_H));
const floorY = (level) => BASE_Y + level * LEVEL_H;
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
  g.addColorStop(0, '#6f6bb0');
  g.addColorStop(0.25, '#a98ccc');
  g.addColorStop(0.4, '#e59ab8');
  g.addColorStop(0.47, '#f8b495');
  g.addColorStop(0.5, '#ffd8a2');
  g.addColorStop(1, '#ffd8a2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  // 분홍·금빛 구름 띠
  for (let i = 0; i < 120; i++) {
    const y = 60 + Math.pow(Math.random(), 0.8) * 180;
    const x = Math.random() * 1024;
    const w = 60 + Math.random() * 220, h = 4 + Math.random() * 10;
    const warm = y > 170;
    ctx.fillStyle = warm ? `rgba(255,${180 + Math.random() * 40},${150 + Math.random() * 40},${0.25 + Math.random() * 0.3})` : `rgba(${235 + Math.random() * 20},${150 + Math.random() * 40},${190 + Math.random() * 40},${0.2 + Math.random() * 0.25})`;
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

export function createLighthouseLibrary({ T, renderer, canvas: cv, notify = () => {}, getJoystick = () => null, getZoom = () => 1, avatarHeight = 1.155 }) {
  let built = false;
  let active = false;
  let scene, camera, frames, selectMesh, beamPivot, lanternMat, sunHalo, seaMap, glowPts;
  const seatMap = [];
  const view = { yaw: 0, pitch: 0.26, radius: 80, ty: 16 };
  const goal = { ...view };
  let focusLevel = -1;
  let selected = -1;
  // 걷기 모드 (1층처럼 내 캐릭터 뒤에서 따라가는 시점)
  let mode = 'walk';
  const SPAWN = { x: 0, y: 0, z: 42 };
  const player = { ...SPAWN };
  const walk = { yaw: 0, pitch: 0, dist: 3.7 };
  let camInit = false;
  const camPos = new T.Vector3();
  const walkGoal = { ...walk };
  const keysDown = new Set();
  let shift = false, visitor = null;
  const npcs = [];

  // ---------- 걸을 수 있는 면 · 벽 충돌 ----------
  const RAMP_A0 = THETA0 + 0.3, RAMP_TURNS = (LEVELS - 1) / 3, RAMP_A1 = RAMP_A0 + RAMP_TURNS * Math.PI * 2;
  const RAMP_Y0 = floorY(0) + 0.02, RAMP_Y1 = floorY(LEVELS - 1);
  const angN = (x, z) => ((Math.atan2(x, z) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  function surfaceAt(x, z, curY) {
    const r = Math.hypot(x, z);
    let best = r < R_BOTTOM + 1.9 ? (r < radiusAt(BASE_Y) - 0.2 ? BASE_Y : 0.7) : 0;
    const th = Math.atan2(x, z);
    for (let k = 0; k <= RAMP_TURNS + 1; k++) {
      const t = (th + k * Math.PI * 2 - RAMP_A0) / (RAMP_A1 - RAMP_A0);
      if (t < 0 || t > 1) continue;
      const y = RAMP_Y0 + t * (RAMP_Y1 - RAMP_Y0);
      if (r >= radiusAt(y) - 4.6 && r <= radiusAt(y) - 2.55 && y <= curY + 0.8 && y > best) best = y;
    }
    const tn = angN(x, z);
    if (tn >= THETA0 && tn <= THETA0 + THETA_SPAN) {
      for (let l = 1; l < LEVELS; l++) {
        const y = floorY(l), ro = radiusAt(y) - 0.35, ri = ro - 2.2;
        if (r >= ri && r <= ro && y <= curY + 0.8 && y > best) best = y;
      }
    }
    return best;
  }
  function blocked(x, z, y) {
    const r = Math.hypot(x, z);
    if (r > 49) return true;
    const tn = angN(x, z);
    const rw = radiusAt(y);
    if (tn >= THETA0 - 0.06 && tn <= THETA0 + THETA_SPAN + 0.06 && r > rw - 0.5 && r < rw + 0.8) return true;
    if (y < BASE_Y + 0.5 && r < 2.5) return true;
    return false;
  }
  function tryMove(nx, nz) {
    if (blocked(nx, nz, player.y + 0.2)) return false;
    const sy = surfaceAt(nx, nz, player.y);
    if (sy < player.y - 1.0) return false; // 난간·계단 밖으로 떨어지지 않게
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
  #lhSeatCard{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:31;display:none;min-width:260px;max-width:min(360px,92vw);background:rgba(255,248,238,.97);color:#3d2a33;border-radius:18px;padding:14px 16px;box-shadow:0 10px 30px rgba(60,30,40,.28);font-size:14px}
  #lhSeatCard.is-on{display:block}
  #lhSeatCard .lh-row{display:flex;gap:12px;align-items:center}
  #lhSeatCard img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:#f1e2d2}
  #lhSeatCard strong{display:block;font-size:15px}
  #lhSeatCard small{color:#8a6f78}
  #lhSeatCard .lh-actions{display:flex;gap:8px;margin-top:12px}
  #lhSeatCard .lh-actions button{flex:1;border:0;border-radius:12px;padding:9px 10px;font-weight:700;cursor:pointer;background:#f0dfcf;color:#4b3340}
  #lhSeatCard .lh-actions button.lh-primary{background:#e98a72;color:#fff}
  @media (max-width:700px){#lhOverlay{top:auto;bottom:150px}#lhOverlay .lh-title{font-size:12px;padding:6px 12px;text-align:center}#lhOverlay .lh-sub{display:block;margin:2px 0 0}#lhLevels{right:10px}#lhLevels button{min-width:76px;font-size:12px;padding:7px 8px}#lhSeatCard{bottom:150px}}
  `;
  document.head.append(style);
  const overlay = document.createElement('div');
  overlay.id = 'lhOverlay';
  overlay.innerHTML = `<div class="lh-title">🗼 2층 · 등대 별빛 서고<span class="lh-sub" id="lhCount">서가 10층 · 1,000칸</span></div>`;
  const levelsEl = document.createElement('div');
  levelsEl.id = 'lhLevels';
  levelsEl.innerHTML = `<button type="button" data-act="walk">🚶 걷기</button><button type="button" data-act="up">▲ 위 서가</button><div class="lh-level" id="lhLevelText">전체 보기</div><button type="button" data-act="down">▼ 아래 서가</button><button type="button" data-act="all">🗼 전체 보기</button>`;
  const card = document.createElement('div');
  card.id = 'lhSeatCard';
  document.body.append(overlay, levelsEl, card);
  levelsEl.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'walk') setWalk();
    if (act === 'all') showAll();
    if (act === 'up') focus(focusLevel < 0 ? 0 : Math.min(LEVELS - 1, focusLevel + 1));
    if (act === 'down') focus(focusLevel < 0 ? 0 : Math.max(0, focusLevel - 1));
  });
  function syncLevelText() {
    const el = document.getElementById('lhLevelText');
    if (!el) return;
    el.innerHTML = mode === 'walk' ? '걷기 모드' : focusLevel < 0 ? '전체 보기' : `서가 ${String(focusLevel + 1).padStart(2, '0')}<br>${focusLevel * PER_LEVEL + 1}~${(focusLevel + 1) * PER_LEVEL}번`;
  }
  function toOrbit() {
    if (mode === 'orbit' || !camera) { mode = 'orbit'; return; }
    mode = 'orbit';
    const p = camera.position, hd = Math.hypot(p.x, p.z);
    view.ty = player.y + 1.3;
    view.yaw = Math.atan2(p.x, p.z);
    view.pitch = Math.atan2(p.y - view.ty, hd);
    view.radius = Math.hypot(hd, p.y - view.ty);
  }
  function setWalk() {
    mode = 'walk';
    focusLevel = -1;
    syncLevelText();
  }
  function showAll() {
    toOrbit();
    focusLevel = -1;
    Object.assign(goal, { radius: 80, pitch: 0.26, ty: 16 });
    syncLevelText();
  }
  function focus(level) {
    toOrbit();
    focusLevel = level;
    Object.assign(goal, { radius: 22, pitch: 0.12, ty: floorY(level) + 1.5 });
    goal.yaw = Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2;
    syncLevelText();
  }

  // ---------- 씬 구성 ----------
  function build() {
    built = true;
    scene = new T.Scene();
    scene.background = new T.Color(0xf6c3a4);
    scene.fog = new T.Fog(0xf3c0b0, 110, 420);
    camera = new T.PerspectiveCamera(46, 1, 0.3, 1200);
    const tex = (c, rx = 1, ry = 1) => {
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return t;
    };
    const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.02, ...o });
    const plasterMap = tex(plaster(), 6, 4);
    const cream = M(0xffffff, { map: plasterMap });
    const creamTrim = M(0xf6ead6);
    const creamDark = M(0xe4cfb0);
    const wood = M(0x9a6a44), woodDark = M(0x6b4529);
    const brass = M(0xb88c55, { roughness: 0.38, metalness: 0.6 });
    const green = M(0x6f8f52, { roughness: 0.95 }), greenDark = M(0x56703f, { roughness: 0.95 });
    const rock = M(0x8f8a92, { roughness: 0.95 });
    const glowTexture = tex(glowTex());
    const glowSpots = [];

    // 하늘 + 해 + 원경 곶
    {
      const sky = new T.Mesh(new T.SphereGeometry(800, 40, 20), new T.MeshBasicMaterial({ map: tex(skyTex()), side: T.BackSide, fog: false }));
      sky.rotation.y = 0.9;
      scene.add(sky);
      const sun = new T.Mesh(new T.CircleGeometry(11, 40), new T.MeshBasicMaterial({ color: 0xfff3cf, fog: false }));
      sun.position.set(-210, 8, -520);
      sun.lookAt(0, 8, 0);
      scene.add(sun);
      sunHalo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture, color: 0xffc58a, transparent: true, opacity: 0.85, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
      sunHalo.position.set(-209, 8, -518);
      sunHalo.scale.set(120, 120, 1);
      scene.add(sunHalo);
      const head = new T.Mesh(new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0xa894b4, fog: false }));
      head.scale.set(100, 9, 26);
      head.position.set(260, -3.5, -520);
      scene.add(head);
    }

    // 바다 (윤슬 텍스처 흐름) + 해 반사
    {
      seaMap = tex(seaTex(), 30, 30);
      const sea = new T.Mesh(new T.CircleGeometry(800, 64), new T.MeshStandardMaterial({ color: 0xffffff, map: seaMap, roughness: 0.3, metalness: 0.2 }));
      sea.rotation.x = -Math.PI / 2;
      sea.position.y = -3.4;
      scene.add(sea);
      const [gc, gx] = canvas(64, 512);
      const gg = gx.createLinearGradient(0, 0, 0, 512);
      gg.addColorStop(0, 'rgba(255,240,200,1)');
      gg.addColorStop(1, 'rgba(255,200,150,0)');
      gx.fillStyle = gg;
      for (let i = 0; i < 160; i++) { const y = Math.random() * 512, w = 4 + Math.random() * 46 * (1 - y / 512); gx.fillRect(32 - w / 2, y, w, 1 + Math.random() * 2); }
      const glint = new T.Mesh(new T.PlaneGeometry(90, 520), new T.MeshBasicMaterial({ map: new T.CanvasTexture(gc), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
      glint.rotation.x = -Math.PI / 2;
      glint.rotation.z = Math.atan2(210, 520);
      glint.position.set(-105, -3.3, -290);
      scene.add(glint);
    }

    // 해안 언덕(섬) · 바위 · 잔디 · 포장 산책로
    {
      const island = new T.Mesh(new T.CylinderGeometry(58, 66, 7, 64), rock);
      island.position.y = -3.7;
      scene.add(island);
      const top = new T.Mesh(new T.CylinderGeometry(58, 58, 0.4, 64), green);
      top.position.y = -0.2;
      scene.add(top);
      const paverMap = tex(pavers(1), 10, 10);
      const paveMat = M(0xffffff, { map: paverMap, roughness: 0.9 });
      const plaza = new T.Mesh(new T.CircleGeometry(19, 72), paveMat);
      plaza.rotation.x = -Math.PI / 2;
      plaza.position.y = 0.02;
      scene.add(plaza);
      const curb = new T.Mesh(new T.TorusGeometry(19, 0.22, 6, 96), creamTrim);
      curb.rotation.x = Math.PI / 2;
      curb.position.y = 0.06;
      scene.add(curb);
      const loopMap = tex(pavers(7), 24, 3);
      const loop = new T.Mesh(new T.RingGeometry(30, 34.5, 96), M(0xffffff, { map: loopMap, roughness: 0.9 }));
      loop.rotation.x = -Math.PI / 2;
      loop.position.y = 0.03;
      scene.add(loop);
      for (const r of [30, 34.5]) {
        const c = new T.Mesh(new T.TorusGeometry(r, 0.16, 6, 120), creamTrim);
        c.rotation.x = Math.PI / 2;
        c.position.y = 0.07;
        scene.add(c);
      }
      const path = new T.Mesh(new T.PlaneGeometry(5.5, 40), M(0xffffff, { map: tex(pavers(3), 1.4, 9), roughness: 0.9 }));
      path.rotation.x = -Math.PI / 2;
      path.position.set(0, 0.04, 38);
      scene.add(path);
      // 바다 쪽 바위 해안
      const d = new T.Object3D();
      const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 1), rock, 90);
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2 + hash(i) * 0.06;
        const r = 56 + hash(i + 50) * 8;
        d.position.set(Math.sin(a) * r, -1.4 - hash(i + 7) * 1.4, Math.cos(a) * r);
        d.scale.set(2.2 + hash(i + 1) * 3.4, 1.6 + hash(i + 2) * 2.6, 2.2 + hash(i + 3) * 3.2);
        d.rotation.set(hash(i + 4) * 3, hash(i + 5) * 3, 0);
        d.updateMatrix();
        rocks.setMatrixAt(i, d.matrix);
      }
      scene.add(rocks);
      // 로프 울타리 (해안 쪽 반원)
      const posts = new T.InstancedMesh(new T.CylinderGeometry(0.14, 0.17, 1.3, 8), wood, 44);
      const ropePts = [];
      for (let i = 0; i < 44; i++) {
        const a = Math.PI * 0.55 + (i / 43) * Math.PI * 1.0;
        const r = 50.5;
        d.position.set(Math.sin(a) * r, 0.65, Math.cos(a) * r);
        d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix();
        posts.setMatrixAt(i, d.matrix);
        ropePts.push(new T.Vector3(Math.sin(a) * r, 1.15, Math.cos(a) * r));
        if (i < 43) { const am = a + (Math.PI / 43) * 0.5; ropePts.push(new T.Vector3(Math.sin(am) * r, 0.88, Math.cos(am) * r)); }
      }
      scene.add(posts);
      scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ropePts), 400, 0.045, 5, false), M(0xcaa77c)));
    }

    // 꽃밭 · 덤불 · 데이지 · 억새 · 나무 · 볼라드 조명
    {
      const d = new T.Object3D();
      const bush = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x789a57, { roughness: 0.95 }), 220);
      const daisy = new T.InstancedMesh(new T.IcosahedronGeometry(0.16, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 3600);
      const white = new T.Color(0xfffcf5), yellow = new T.Color(0xffe27a), pink = new T.Color(0xffd8e4);
      let di = 0;
      const beds = [];
      for (let i = 0; i < 220; i++) {
        const a = hash(i + 10) * Math.PI * 2;
        const band = hash(i + 20);
        let r = band < 0.5 ? 20.5 + hash(i + 30) * 8.5 : 35.5 + hash(i + 40) * 13;
        let [x, , z] = polar(a, r, 0);
        if (Math.abs(x) < 4.2 && z > 18) x += 5 * Math.sign(x || 1);
        beds.push([x, z]);
        d.position.set(x, 0, z);
        const s = 0.9 + hash(i + 50) * 1.3;
        d.scale.set(s * 1.4, s * 0.7, s);
        d.rotation.set(0, hash(i) * 3, 0);
        d.updateMatrix();
        bush.setMatrixAt(i, d.matrix);
        const n = 16;
        for (let k = 0; k < n && di < 3600; k++, di++) {
          const aa = hash(di + 900) * Math.PI * 2, rr = Math.sqrt(hash(di + 1900)) * s * 1.3;
          d.position.set(x + Math.cos(aa) * rr, s * 0.62 * (1 - (rr / (s * 1.4)) ** 2) + 0.12, z + Math.sin(aa) * rr * 0.8);
          d.scale.setScalar(0.8 + hash(di) * 0.7);
          d.rotation.set(0, 0, 0);
          d.updateMatrix();
          daisy.setMatrixAt(di, d.matrix);
          const hv = hash(di + 333);
          daisy.setColorAt(di, hv < 0.18 ? yellow : hv < 0.26 ? pink : white);
        }
      }
      daisy.count = di;
      scene.add(bush, daisy);
      // 억새 (깃털처럼 기울어진 이삭)
      const plumes = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0xf2e3c6, roughness: 0.95 }), 260);
      const stems = new T.InstancedMesh(new T.CylinderGeometry(0.02, 0.03, 1.6, 4), M(0xb8a37a), 260);
      for (let i = 0; i < 260; i++) {
        const c = Math.floor(i / 6);
        const ca = hash(c + 600) * Math.PI * 2, cr = 22 + hash(c + 700) * 26;
        const [cx, , cz] = polar(ca, cr, 0);
        const lean = (hash(i + 3) - 0.5) * 0.7;
        const x = cx + (hash(i + 1) - 0.5) * 1.4, z = cz + (hash(i + 2) - 0.5) * 1.4;
        d.position.set(x, 0.8, z);
        d.rotation.set(lean * 0.4, 0, lean);
        d.scale.setScalar(1); d.updateMatrix();
        stems.setMatrixAt(i, d.matrix);
        d.position.set(x - Math.sin(lean) * 1.4, 1.95, z);
        d.scale.set(0.2, 0.75, 0.2);
        d.updateMatrix();
        plumes.setMatrixAt(i, d.matrix);
      }
      scene.add(stems, plumes);
      // 둥근 나무 (해안 언덕)
      const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), M(0x7e9b58, { roughness: 0.9 }), 60);
      const trunks = new T.InstancedMesh(new T.CylinderGeometry(0.22, 0.32, 3, 6), woodDark, 15);
      for (let t = 0; t < 15; t++) {
        const a = -0.6 + (t / 14) * 2.6 + hash(t) * 0.15;
        const [x, , z] = polar(a + Math.PI * 0.9, 44 + hash(t + 9) * 9, 0);
        d.position.set(x, 1.5, z); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix();
        trunks.setMatrixAt(t, d.matrix);
        for (let k = 0; k < 4; k++) {
          d.position.set(x + (hash(t * 4 + k) - 0.5) * 2.4, 3.6 + hash(t * 4 + k + 50) * 1.4, z + (hash(t * 4 + k + 99) - 0.5) * 2.4);
          d.scale.setScalar(1.4 + hash(t * 4 + k + 7) * 0.8); d.updateMatrix();
          crowns.setMatrixAt(t * 4 + k, d.matrix);
        }
      }
      scene.add(trunks, crowns);
      // 볼라드 조명
      const bollards = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.2, 1.0, 10), M(0x5e4535), 56);
      const caps = new T.InstancedMesh(new T.CylinderGeometry(0.19, 0.19, 0.28, 10), new T.MeshBasicMaterial({ color: 0xffe2a8 }), 56);
      for (let i = 0; i < 56; i++) {
        const a = (i / 56) * Math.PI * 2;
        const r = i % 2 ? 29.4 : 35.1;
        d.position.set(...polar(a, r, 0.5)); d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix();
        bollards.setMatrixAt(i, d.matrix);
        d.position.y = 1.1; d.updateMatrix();
        caps.setMatrixAt(i, d.matrix);
        glowSpots.push([...polar(a, r, 1.15), 1.6]);
      }
      for (let i = 0; i < 8; i++) {
        const z = 20 + i * 4.4, x = i % 2 ? 3.4 : -3.4;
        const b = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 1.0, 10), M(0x5e4535));
        b.position.set(x, 0.5, z);
        const cp = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.28, 10), caps.material);
        cp.position.set(x, 1.1, z);
        scene.add(b, cp);
        glowSpots.push([x, 1.15, z, 1.6]);
      }
      scene.add(bollards, caps);
    }

    // 등대 외벽 (앞면 컷어웨이 · 석회 질감 · 아치 창 · 띠 몰딩)
    {
      const shellGeo = new T.CylinderGeometry(R_TOP + 0.55, R_BOTTOM + 0.55, TOWER_H, 72, 1, true, THETA0 - 0.05, THETA_SPAN + 0.1);
      const shell = new T.Mesh(shellGeo, new T.MeshStandardMaterial({ color: 0xffffff, map: plasterMap, roughness: 0.85, side: T.DoubleSide }));
      shell.position.y = TOWER_H / 2;
      scene.add(shell);
      // 단면 두께 (양쪽 기둥)
      for (const a of [THETA0 - 0.05, THETA0 + THETA_SPAN + 0.05]) {
        const pts = [];
        for (let i = 0; i <= 12; i++) { const y = (i / 12) * TOWER_H; pts.push(new T.Vector3(...polar(a, radiusAt(y) + 0.2, y))); }
        const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.55, 8, false);
        scene.add(new T.Mesh(geo, creamTrim));
      }
      // 층 띠 몰딩 (바깥)
      for (let l = 0; l <= LEVELS; l++) {
        const y = floorY(l) - 0.1;
        const band = new T.Mesh(new T.CylinderGeometry(radiusAt(y) + 0.72, radiusAt(y) + 0.72, 0.3, 72, 1, true, THETA0 - 0.05, THETA_SPAN + 0.1), creamTrim);
        band.position.y = y;
        scene.add(band);
      }
      // 아치 창문 (불 켜진 유리)
      const winMat = new T.MeshBasicMaterial({ map: tex(windowTex()), transparent: false });
      const wins = new T.InstancedMesh(new T.PlaneGeometry(1.6, 2.3), winMat, LEVELS * 5);
      const d = new T.Object3D();
      let wi = 0;
      for (let l = 0; l < LEVELS; l++) {
        for (let k = 0; k < 5; k++) {
          const a = THETA0 + 0.5 + (k / 4) * (THETA_SPAN - 1.0) + (l % 2) * 0.22;
          const y = floorY(l) + 1.4;
          d.position.set(...polar(a, radiusAt(y) + 0.58, y));
          d.rotation.set(0, a, 0); d.updateMatrix();
          wins.setMatrixAt(wi++, d.matrix);
        }
      }
      scene.add(wins);
      // 기단 + 지붕 테라스 + 꼭대기 난간
      const plinth = new T.Mesh(new T.CylinderGeometry(R_BOTTOM + 1.5, R_BOTTOM + 1.9, 0.8, 72), creamDark);
      plinth.position.y = 0.3;
      scene.add(plinth);
      const roof = new T.Mesh(new T.CylinderGeometry(R_TOP + 1.5, R_TOP + 0.7, 0.7, 72), creamTrim);
      roof.position.y = TOWER_H + 0.35;
      scene.add(roof);
      const railPosts = new T.InstancedMesh(new T.BoxGeometry(0.08, 1.0, 0.08), woodDark, 64);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        d.position.set(...polar(a, R_TOP + 1.35, TOWER_H + 1.2)); d.rotation.set(0, 0, 0); d.updateMatrix();
        railPosts.setMatrixAt(i, d.matrix);
      }
      scene.add(railPosts);
      const topRail = new T.Mesh(new T.TorusGeometry(R_TOP + 1.35, 0.07, 6, 96), woodDark);
      topRail.rotation.x = Math.PI / 2;
      topRail.position.y = TOWER_H + 1.72;
      scene.add(topRail);
      // 등불실 (유리 + 창살 + 돔 + 피니얼)
      const neck = new T.Mesh(new T.CylinderGeometry(4.6, 5.6, 1.6, 40), creamTrim);
      neck.position.y = TOWER_H + 1.5;
      scene.add(neck);
      const balc = new T.Mesh(new T.CylinderGeometry(5.4, 5.4, 0.25, 40), creamTrim);
      balc.position.y = TOWER_H + 2.35;
      scene.add(balc);
      lanternMat = new T.MeshBasicMaterial({ color: 0xffdf9e, transparent: true, opacity: 0.94 });
      const lantern = new T.Mesh(new T.CylinderGeometry(3.6, 3.6, 4.0, 32), lanternMat);
      lantern.position.y = TOWER_H + 4.5;
      scene.add(lantern);
      const mull = new T.InstancedMesh(new T.BoxGeometry(0.14, 4.0, 0.14), M(0x5a4038), 16);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        d.position.set(...polar(a, 3.66, TOWER_H + 4.5)); d.rotation.set(0, a, 0); d.updateMatrix();
        mull.setMatrixAt(i, d.matrix);
      }
      scene.add(mull);
      for (const y of [TOWER_H + 3.2, TOWER_H + 5.6]) {
        const ring = new T.Mesh(new T.TorusGeometry(3.66, 0.06, 4, 48), M(0x5a4038));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        scene.add(ring);
      }
      const dome = new T.Mesh(new T.SphereGeometry(4.1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), M(0x6a5150, { roughness: 0.45, metalness: 0.35 }));
      dome.position.y = TOWER_H + 6.5;
      scene.add(dome);
      const ribs = new T.InstancedMesh(new T.TorusGeometry(4.12, 0.05, 4, 24, Math.PI / 2), brass, 12);
      for (let i = 0; i < 12; i++) {
        d.position.set(0, TOWER_H + 6.5, 0); d.rotation.set(0, (i / 12) * Math.PI * 2, Math.PI / 2); d.updateMatrix();
        ribs.setMatrixAt(i, d.matrix);
      }
      scene.add(ribs);
      const finial = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), brass);
      finial.position.y = TOWER_H + 11;
      scene.add(finial);
      glowSpots.push([0, TOWER_H + 4.5, 0, 16]);
      const beam = new T.Mesh(new T.ConeGeometry(3.4, 70, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide, fog: false }));
      beam.geometry.translate(0, -35, 0);
      beam.rotation.z = Math.PI / 2;
      beamPivot = new T.Group();
      beamPivot.position.y = TOWER_H + 4.5;
      beamPivot.add(beam);
      scene.add(beamPivot);
    }

    // 내부 서가: 아치형 벽감 1,000칸 (텍스처로 그린 아치·사진·꽃) + 기둥
    {
      const d = new T.Object3D();
      const frameGeo = new T.BoxGeometry(1, 1, 0.3);
      frames = new T.InstancedMesh(frameGeo, creamDark, TOTAL);
      const emptyMat = new T.MeshBasicMaterial({ map: tex(drawNiche(null)), color: 0xf2d2aa });
      const faceMats = { empty: emptyMat };
      const buckets = { empty: [] };
      for (let l = 0; l < LEVELS; l++) {
        for (let row = 0; row < ROWS; row++) {
          const cellH = (LEVEL_H - 0.55) / ROWS;
          const y = floorY(l) + 0.32 + cellH * (row + 0.5);
          const r = radiusAt(y) - 0.15;
          const step = (THETA_SPAN - 0.12) / COLS;
          const cellW = step * r * 0.985;
          for (let col = 0; col < COLS; col++) {
            const n = row * COLS + col, idx = l * PER_LEVEL + n;
            const a = THETA0 + 0.06 + (col + 0.5) * step;
            d.position.set(...polar(a, r, y));
            d.rotation.set(0, a + Math.PI, 0);
            d.scale.set(cellW, cellH * 0.97, 1);
            d.updateMatrix();
            frames.setMatrixAt(idx, d.matrix);
            const occupied = hash(idx * 7 + 3) < 0.085;
            const pk = Math.floor(hash(idx + 77) * PHOTO_KEYS.length);
            seatMap[idx] = { level: l, n, id: seatId(l, n), occupied, name: occupied ? DEMO_NAMES[pk] : '', photo: occupied ? `assets/thumbs/${PHOTO_KEYS[pk]}.webp` : '' };
            d.position.set(...polar(a, r - 0.16, y));
            d.scale.set(cellW, cellH * 0.97, 1);
            d.updateMatrix();
            const key = occupied ? PHOTO_KEYS[pk] : 'empty';
            (buckets[key] ||= []).push(d.matrix.clone());
          }
        }
      }
      scene.add(frames);
      const faceGeo = new T.PlaneGeometry(1, 1);
      const addFaces = (key, mat) => {
        const list = buckets[key];
        if (!list?.length) return;
        const m = new T.InstancedMesh(faceGeo, mat, list.length);
        list.forEach((mx, j) => m.setMatrixAt(j, mx));
        scene.add(m);
      };
      addFaces('empty', emptyMat);
      PHOTO_KEYS.forEach((k) => {
        if (!buckets[k]?.length) return;
        const mat = new T.MeshBasicMaterial({ map: tex(drawNiche(null)), color: 0xf6dcbc });
        const img = new Image();
        img.onload = () => { mat.map = tex(drawNiche(img)); mat.needsUpdate = true; };
        img.src = `assets/thumbs/${k}.webp`;
        faceMats[k] = mat;
        addFaces(k, mat);
      });
      // 5칸마다 기둥 (서가 구획)
      const pil = new T.InstancedMesh(new T.BoxGeometry(0.34, LEVEL_H - 0.35, 0.42), creamTrim, LEVELS * 6);
      let pi = 0;
      for (let l = 0; l < LEVELS; l++) {
        for (let b = 0; b <= 5; b++) {
          const a = THETA0 + 0.06 + b * 5 * ((THETA_SPAN - 0.12) / COLS);
          const y = floorY(l) + (LEVEL_H - 0.35) / 2 + 0.05;
          d.position.set(...polar(a, radiusAt(y) - 0.3, y)); d.rotation.set(0, a, 0); d.scale.setScalar(1); d.updateMatrix();
          pil.setMatrixAt(pi++, d.matrix);
        }
      }
      scene.add(pil);
      const empty = seatMap.filter((s) => !s.occupied).length;
      const cnt = document.getElementById('lhCount');
      if (cnt) cnt.textContent = `서가 10층 · 1,000칸 · 빈자리 ${empty.toLocaleString()}칸`;
      selectMesh = new T.Mesh(new T.BoxGeometry(1.08, 1.08, 0.5), new T.MeshBasicMaterial({ color: 0xff9e7a, transparent: true, opacity: 0.4, depthWrite: false }));
      selectMesh.visible = false;
      selectMesh.matrixAutoUpdate = false;
      scene.add(selectMesh);
    }

    // 층 발코니 (크림 난간벽 + 나무 손잡이 + 화분) · 나선 계단 · 아트리움
    {
      const d = new T.Object3D();
      const deckMat = new T.MeshStandardMaterial({ color: 0xffffff, map: tex(pavers(11, ['#efe1ca', '#e9d8bd', '#f3e7d3']), 8, 1), roughness: 0.85, side: T.DoubleSide });
      const potCount = (LEVELS - 1) * 14;
      const pots = new T.InstancedMesh(new T.CylinderGeometry(0.2, 0.15, 0.28, 8), M(0xc98e6a), potCount);
      const potGreens = new T.InstancedMesh(new T.IcosahedronGeometry(0.28, 0), green, potCount);
      const potFlowers = new T.InstancedMesh(new T.IcosahedronGeometry(0.09, 0), new T.MeshStandardMaterial({ color: 0xffffff }), potCount * 4);
      let pc = 0, pf = 0;
      for (let l = 1; l < LEVELS; l++) {
        const y = floorY(l);
        const rOut = radiusAt(y) - 0.35, rIn = rOut - 2.2;
        const deck = new T.Mesh(new T.RingGeometry(rIn, rOut, 72, 1, THETA0 - Math.PI / 2, THETA_SPAN), deckMat);
        deck.rotation.x = -Math.PI / 2;
        deck.position.y = y;
        scene.add(deck);
        const under = new T.Mesh(new T.CylinderGeometry(rIn, rIn, 0.32, 72, 1, true, THETA0, THETA_SPAN), creamTrim);
        under.position.y = y - 0.16;
        scene.add(under);
        const wall = new T.Mesh(new T.CylinderGeometry(rIn + 0.06, rIn + 0.06, 0.62, 72, 1, true, THETA0, THETA_SPAN), new T.MeshStandardMaterial({ color: 0xf5e8d4, roughness: 0.8, side: T.DoubleSide }));
        wall.position.y = y + 0.31;
        scene.add(wall);
        const pts = [];
        for (let i = 0; i <= 48; i++) { const a = THETA0 + (i / 48) * THETA_SPAN; pts.push(new T.Vector3(...polar(a, rIn + 0.06, y + 0.98))); }
        scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 72, 0.06, 5, false), wood));
        const bal = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.36, 0.05), woodDark, 40);
        for (let i = 0; i < 40; i++) {
          const a = THETA0 + (i / 39) * THETA_SPAN;
          d.position.set(...polar(a, rIn + 0.06, y + 0.8)); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix();
          bal.setMatrixAt(i, d.matrix);
        }
        scene.add(bal);
        for (let i = 0; i < 14; i++) {
          const a = THETA0 + 0.15 + (i / 13) * (THETA_SPAN - 0.3);
          d.position.set(...polar(a, rIn + 0.06, y + 1.12)); d.updateMatrix();
          pots.setMatrixAt(pc, d.matrix);
          d.position.y = y + 1.38; d.updateMatrix();
          potGreens.setMatrixAt(pc, d.matrix);
          for (let k = 0; k < 4; k++) {
            const [px, , pz] = polar(a + (hash(pf) - 0.5) * 0.04, rIn + 0.06 + (hash(pf + 1) - 0.5) * 0.3, 0);
            d.position.set(px, y + 1.5 + hash(pf + 2) * 0.12, pz); d.updateMatrix();
            potFlowers.setMatrixAt(pf++, d.matrix);
          }
          pc++;
        }
      }
      scene.add(pots, potGreens, potFlowers);
      // 나선 계단: 넓은 크림색 경사로 + 계단 무늬 + 바깥 난간벽 + 나무 손잡이
      const turns = (LEVELS - 1) / 3;
      const a0 = THETA0 + 0.3, a1 = a0 + turns * Math.PI * 2;
      const y0 = floorY(0) + 0.02, y1 = floorY(LEVELS - 1);
      const rIn = (y) => radiusAt(y) - 0.35 - 2.2 - 2.0;
      const rOut = (y) => radiusAt(y) - 0.35 - 2.2 - 0.05;
      const stairMat = new T.MeshStandardMaterial({ color: 0xffffff, map: tex(stairTex(), 1, 1), roughness: 0.8, side: T.DoubleSide });
      scene.add(new T.Mesh(helixStrip(T, { rIn, rOut, y0, y1, a0, a1, segs: 420 }), stairMat));
      const sideMat = new T.MeshStandardMaterial({ color: 0xf6eadb, roughness: 0.8, side: T.DoubleSide });
      scene.add(new T.Mesh(helixStrip(T, { rIn, y0, y1, a0, a1, segs: 420, vertical: true, h: 0.7 }), sideMat));
      scene.add(new T.Mesh(helixStrip(T, { rIn, y0: y0 - 0.35, y1: y1 - 0.35, a0, a1, segs: 420, vertical: true, h: 0.35 }), sideMat));
      const hr = [];
      for (let i = 0; i <= 160; i++) { const t = i / 160, a = a0 + (a1 - a0) * t, y = y0 + (y1 - y0) * t; hr.push(new T.Vector3(...polar(a, rIn(y), y + 0.78))); }
      scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hr), 480, 0.06, 5, false), wood));
      // 아트리움 바닥 (방사형 석재) + 원형 화단 + 꽃나무 + 원형 나무 벤치
      const floor = new T.Mesh(new T.CircleGeometry(radiusAt(BASE_Y) - 0.2, 72), M(0xffffff, { map: tex(radialFloor()) }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = BASE_Y;
      scene.add(floor);
      const bed = new T.Mesh(new T.CylinderGeometry(2.2, 2.3, 0.4, 32), creamTrim);
      bed.position.y = BASE_Y + 0.2;
      scene.add(bed);
      const soil = new T.Mesh(new T.CircleGeometry(2.0, 32), green);
      soil.rotation.x = -Math.PI / 2;
      soil.position.y = BASE_Y + 0.41;
      scene.add(soil);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.2, 0.34, 2.8, 8), wood);
      trunk.position.y = BASE_Y + 1.8;
      scene.add(trunk);
      const blossom = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: 0xfff6f4, roughness: 0.75 }), 64);
      const bc = [new T.Color(0xffffff), new T.Color(0xfde8ec), new T.Color(0xfffaf2)];
      for (let i = 0; i < 64; i++) {
        const a = hash(i + 5) * Math.PI * 2, r = Math.sqrt(hash(i + 6)) * 2.1;
        d.position.set(Math.cos(a) * r, BASE_Y + 3.2 + hash(i + 7) * 1.4 - r * 0.25, Math.sin(a) * r);
        d.scale.setScalar(0.32 + hash(i + 8) * 0.3); d.rotation.set(0, 0, 0); d.updateMatrix();
        blossom.setMatrixAt(i, d.matrix);
        blossom.setColorAt(i, bc[i % 3]);
      }
      scene.add(blossom);
      for (let k = 0; k < 4; k++) {
        const bench = new T.Mesh(new T.TorusGeometry(3.4, 0.24, 6, 20, Math.PI / 2.6), wood);
        bench.rotation.x = Math.PI / 2;
        bench.rotation.z = (k / 4) * Math.PI * 2 + 0.2;
        bench.position.y = BASE_Y + 0.45;
        bench.scale.set(1, 1, 0.5);
        scene.add(bench);
      }
      // 서가 층별 벽등 불빛
      for (let l = 0; l < LEVELS; l++) {
        for (let k = 0; k < 4; k++) {
          const a = THETA0 + 0.06 + (k + 1) * 5 * ((THETA_SPAN - 0.12) / COLS);
          glowSpots.push([...polar(a, radiusAt(floorY(l) + 2.3) - 0.6, floorY(l) + 2.35), 1.4]);
        }
      }
    }

    // 바깥 정원 소품: 공방 오두막 · 정자 · 정문 아치 추모비(사진·당근·공) · 벤치
    {
      const hut = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(8, 3.6, 5.4), M(0xe7d2b2));
      body.position.y = 1.8;
      const roofM = new T.Mesh(new T.ConeGeometry(6.4, 2.4, 4), M(0x6f6070, { roughness: 0.7 }));
      roofM.rotation.y = Math.PI / 4;
      roofM.scale.set(1.05, 1, 0.82);
      roofM.position.y = 4.8;
      const [wc, wctx] = canvas(256, 96);
      wctx.fillStyle = '#ffe2ae'; wctx.fillRect(0, 0, 256, 96);
      wctx.fillStyle = '#8a5b36';
      for (let i = 0; i < 4; i++) wctx.fillRect(0, 22 + i * 22, 256, 3);
      for (let i = 0; i < 30; i++) { wctx.fillStyle = ['#e98a72', '#7fb3d5', '#f4d35e', '#a3c585'][i % 4]; wctx.fillRect(8 + (i % 10) * 24, 8 + Math.floor(i / 10) * 22, 12, 12); }
      const glowWin = new T.Mesh(new T.PlaneGeometry(5.4, 2.0), new T.MeshBasicMaterial({ map: tex(wc) }));
      glowWin.position.set(0, 2.0, 2.71);
      hut.add(body, roofM, glowWin);
      hut.position.set(31, 0, -18);
      hut.rotation.y = -0.95;
      scene.add(hut);
      glowSpots.push([31 + 2.2, 2, -18 + 1.6, 5]);
      for (const [x, z, ry] of [[-30, 6, 0.6], [27, 17, -0.5], [-22, -26, 2.2]]) {
        const pg = new T.Group();
        for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
          const p = new T.Mesh(new T.BoxGeometry(0.28, 3, 0.28), wood);
          p.position.set(px, 1.5, pz);
          pg.add(p);
        }
        const top = new T.Mesh(new T.ConeGeometry(3.8, 1.3, 4), M(0x8a5d3d));
        top.rotation.y = Math.PI / 4;
        top.position.y = 3.55;
        const seat = new T.Mesh(new T.BoxGeometry(3, 0.18, 0.8), wood);
        seat.position.y = 0.55;
        pg.add(top, seat);
        pg.position.set(x, 0, z);
        pg.rotation.y = ry;
        scene.add(pg);
      }
      // 정문 아치 추모비 2기 (참고 이미지 앞쪽)
      const memo = (x, z, ry, key) => {
        const g = new T.Group();
        const base = new T.Mesh(new T.BoxGeometry(3.2, 1.0, 1.4), creamTrim);
        base.position.y = 0.5;
        const back = new T.Mesh(new T.BoxGeometry(3.0, 2.2, 0.5), creamTrim);
        back.position.set(0, 1.6, -0.45);
        const arch = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 0.5, 24, 1, false, -Math.PI / 2, Math.PI), creamTrim);
        arch.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        arch.position.set(0, 2.7, -0.45);
        const photoMat = new T.MeshBasicMaterial({ color: 0xffe9c8 });
        const im = new Image();
        im.onload = () => {
          const [pc, px] = canvas(128, 140);
          px.fillStyle = '#7a4f2e'; px.fillRect(0, 0, 128, 140);
          px.fillStyle = '#fff6e6'; px.fillRect(6, 6, 116, 128);
          const s = Math.min(im.width, im.height);
          px.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 12, 12, 104, 116);
          photoMat.map = tex(pc); photoMat.color.set(0xffffff); photoMat.needsUpdate = true;
        };
        im.src = `assets/thumbs/${key}.webp`;
        const photo = new T.Mesh(new T.PlaneGeometry(1.1, 1.2), photoMat);
        photo.position.set(0, 1.75, -0.19);
        photo.rotation.x = -0.1;
        const carrot = new T.Mesh(new T.ConeGeometry(0.12, 0.6, 8), M(0xf08a3c));
        carrot.rotation.z = Math.PI / 2;
        carrot.position.set(0.9, 1.1, 0.2);
        const ball = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), M(0xc58ad8));
        ball.position.set(-0.9, 1.2, 0.2);
        const vase = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.4, 10), M(0xfbf6ee));
        vase.position.set(-1.1, 1.2, -0.3);
        g.add(base, back, arch, photo, carrot, ball, vase);
        g.position.set(x, 0, z);
        g.rotation.y = ry;
        scene.add(g);
      };
      memo(-9.5, 31, 0.35, 'dog');
      memo(10, 33, -0.4, 'cat');
      const benchGeo = new T.BoxGeometry(2.6, 0.16, 0.66);
      const backGeo = new T.BoxGeometry(2.6, 0.5, 0.1);
      for (const [x, z, ry] of [[-14, 24, 0.55], [14, 25, -0.55], [-36, -8, 1.7], [38, 2, -1.6], [-6, -40, 3.0]]) {
        const g = new T.Group();
        const s = new T.Mesh(benchGeo, wood); s.position.y = 0.55;
        const b = new T.Mesh(backGeo, wood); b.position.set(0, 0.95, -0.3);
        g.add(s, b);
        g.position.set(x, 0, z);
        g.rotation.y = ry;
        scene.add(g);
      }
    }

    // 불빛 글로우 (볼라드·벽등·등불실 — 가벼운 가짜 블룸)
    {
      const pos = [], size = [];
      for (const [x, y, z, s] of glowSpots) { pos.push(x, y, z); size.push(s); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      glowPts = new T.Points(g, new T.PointsMaterial({ map: glowTexture, size: 2.2, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffd08a }));
      scene.add(glowPts);
      const big = glowSpots.filter((s) => s[3] > 4);
      for (const [x, y, z, s] of big) {
        const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTexture, color: 0xffd79a, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending }));
        sp.position.set(x, y, z);
        sp.scale.set(s, s, 1);
        scene.add(sp);
      }
    }

    // 조명: 노을 햇빛 + 하늘빛 + 내부 따뜻한 불빛
    scene.add(new T.HemisphereLight(0xffdcc8, 0x9a7a86, 1.45));
    const sunLight = new T.DirectionalLight(0xffb27e, 2.3);
    sunLight.position.set(-80, 36, -160);
    scene.add(sunLight);
    const front = new T.DirectionalLight(0xffe8d6, 0.85);
    front.position.set(30, 40, 90);
    scene.add(front);
    for (let i = 0; i < 4; i++) {
      const pl = new T.PointLight(0xffc27a, 34, 22, 2);
      pl.position.set(0, floorY(i * 3) + 2.2, -3);
      scene.add(pl);
    }

    // 내 캐릭터 (1층과 같은 캐릭터)
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });

    // 방문객 NPC: 산책로 · 광장 · 아트리움 · 서가 발코니를 천천히 걸음
    const palette = ['#8ea8d8', '#b89ad9', '#8bc9b5', '#e8a8b8', '#d8be8a', '#7fa9c9', '#a8b896', '#f0b48a'];
    const zones = [
      ...Array.from({ length: 5 }, () => ({ kind: 'ring', rMin: 31, rMax: 33.6, y: () => 0 })),
      ...Array.from({ length: 4 }, () => ({ kind: 'plaza', rMin: 14.6, rMax: 18.2, y: () => 0 })),
      ...Array.from({ length: 3 }, () => ({ kind: 'atrium', rMin: 3.2, rMax: 6.6, y: () => BASE_Y })),
      ...[2, 4, 6, 8].map((l) => ({ kind: 'deck', level: l, rMin: radiusAt(floorY(l)) - 2.25, rMax: radiusAt(floorY(l)) - 1.0, y: () => floorY(l) })),
    ];
    zones.forEach((z, i) => {
      const a = measuredCharacter(avatarHeight * (0.92 + hash(i + 40) * 0.12), palette[i % palette.length]);
      scene.add(a.g);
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
      const x = Math.sin(n.ang) * n.r, z = Math.cos(n.ang) * n.r, y = n.z.y();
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

  // ---------- 입력 (2층일 때만 가로채서 1층 조작과 분리) ----------
  const pointers = new Map();
  let downAt = null, lastPinch = 0;
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const onCanvas = (e) => active && e.target === cv;
  window.addEventListener('pointerdown', (e) => {
    if (!onCanvas(e)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    cv.setPointerCapture?.(e.pointerId);
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!active || !pointers.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    const p = pointers.get(e.pointerId);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 1) {
      if (mode === 'walk') {
        walkGoal.yaw -= dx * 0.006;
        walkGoal.pitch = Math.max(-0.12, Math.min(0.18, walkGoal.pitch - dy * 0.004));
      } else {
        goal.yaw -= dx * 0.006;
        goal.pitch = Math.max(-0.05, Math.min(1.25, goal.pitch + dy * 0.004));
      }
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch) {
        if (mode === 'walk') walkGoal.dist = Math.max(2.5, Math.min(18, walkGoal.dist * (lastPinch / dist)));
        else goal.radius = Math.max(9, Math.min(100, goal.radius * (lastPinch / dist)));
      }
      lastPinch = dist;
    }
  }, true);
  const up = (e) => {
    if (!active || !pointers.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = 0;
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6 && performance.now() - downAt.t < 500) pick(e.clientX, e.clientY);
    downAt = null;
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  for (const type of ['click', 'dblclick', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) {
    window.addEventListener(type, (e) => { if (onCanvas(e)) e.stopImmediatePropagation(); }, true);
  }
  window.addEventListener('wheel', (e) => {
    if (!onCanvas(e)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (mode === 'walk') walkGoal.dist = Math.max(2.5, Math.min(18, walkGoal.dist * Math.exp(e.deltaY * 0.0012)));
    else goal.radius = Math.max(9, Math.min(100, goal.radius * Math.exp(e.deltaY * 0.0012)));
  }, { capture: true, passive: false });
  window.addEventListener('keydown', (e) => {
    if (!active) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
    const key = e.key.toLowerCase();
    if (key === 'shift') shift = true;
    if (mode === 'walk' && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      keysDown.add(key);
      e.stopImmediatePropagation(); e.preventDefault();
      return;
    }
    const upL = () => focus(focusLevel < 0 ? 0 : Math.min(LEVELS - 1, focusLevel + 1));
    const dnL = () => focus(focusLevel < 0 ? 0 : Math.max(0, focusLevel - 1));
    const map = { arrowleft: () => (goal.yaw += 0.12), a: () => (goal.yaw += 0.12), arrowright: () => (goal.yaw -= 0.12), d: () => (goal.yaw -= 0.12), arrowup: upL, w: upL, arrowdown: dnL, s: dnL, escape: () => (selected >= 0 ? clearSelection() : showAll()) };
    const fn = map[e.key.toLowerCase()];
    if (fn) { e.stopImmediatePropagation(); e.preventDefault(); fn(); }
  }, true);
  window.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (key === 'shift') shift = false;
    keysDown.delete(key);
    if (active && /^(arrow|[wasd]$)/i.test(e.key)) e.stopImmediatePropagation();
  }, true);
  window.addEventListener('blur', () => { keysDown.clear(); shift = false; });

  function pick(cx, cy) {
    const rect = cv.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(frames, false)[0];
    if (!hit || hit.instanceId == null) return clearSelection();
    select(hit.instanceId);
  }
  function clearSelection() {
    selected = -1;
    if (selectMesh) selectMesh.visible = false;
    card.classList.remove('is-on');
  }
  function select(idx) {
    selected = idx;
    const s = seatMap[idx];
    frames.getMatrixAt(idx, selectMesh.matrix);
    selectMesh.visible = true;
    const label = `서가 ${String(s.level + 1).padStart(2, '0')} · ${s.n + 1}번 칸`;
    card.innerHTML = s.occupied
      ? `<div class="lh-row"><img src="${s.photo}" alt=""><div><strong>${s.name}</strong><small>${label} · ${s.id}</small><br><small>예시로 등록된 자리예요</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button></div>`
      : `<div class="lh-row"><div><strong>빈자리 · ${label}</strong><small>등대 별빛 서고 · ${s.id}</small><br><small>노을 바다가 보이는 서가 자리예요</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button><button type="button" class="lh-primary" data-act="reg">이 자리 등록하기</button></div>`;
    card.classList.add('is-on');
    if (mode === 'orbit' && focusLevel !== s.level) focus(s.level);
  }
  card.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'close') clearSelection();
    if (act === 'reg') notify('🗼 2층 등대 별빛 서고 자리 등록은 결제 연동과 함께 곧 열려요.');
  });

  // ---------- 1층 ↔ 2층 전환 버튼 (별빛 기능 독) ----------
  const switchBtn = document.createElement('button');
  switchBtn.type = 'button';
  switchBtn.id = 'slTheme2LighthouseBtn';
  switchBtn.className = 'sl-dock-btn';
  const syncBtn = () => { switchBtn.innerHTML = active ? '<span>🌸 1층 벚꽃 정원</span>' : '<span>🗼 2층 등대 별빛 서고</span>'; };
  syncBtn();
  switchBtn.addEventListener('click', () => setActive(!active));
  const mountBtn = () => {
    const grid = document.querySelector('.sl-dock-grid');
    if (grid && !switchBtn.isConnected) grid.append(switchBtn);
    return !!grid;
  };
  if (!mountBtn()) {
    const iv = setInterval(() => { if (mountBtn()) clearInterval(iv); }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }

  function setActive(on) {
    if (on && !built) build();
    active = !!on;
    overlay.classList.toggle('is-on', active);
    levelsEl.classList.toggle('is-on', active);
    document.body.classList.toggle('lh-theme2-on', active);
    if (!active) clearSelection();
    else {
      Object.assign(player, SPAWN);
      Object.assign(walk, { yaw: 0, pitch: 0, dist: 3.7 });
      camInit = false;
      Object.assign(walkGoal, walk);
      keysDown.clear();
      setWalk();
    }
    syncBtn();
    notify(active ? '🗼 2층 · 등대 별빛 서고(1,000칸)로 이동했어요.' : '🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.');
  }

  function render(dt, now) {
    if (!built) return;
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const k = 1 - Math.exp(-dt * 4.5);
    const t = now * 0.001;
    // 내 캐릭터 이동 (걷기 모드: 키보드 WASD·방향키 / 발바닥 조이스틱)
    if (mode === 'walk') {
      const jv = getJoystick?.() || { x: 0, y: 0 };
      let f = (keysDown.has('w') || keysDown.has('arrowup') ? 1 : 0) - (keysDown.has('s') || keysDown.has('arrowdown') ? 1 : 0) - (jv.y || 0);
      let s = (keysDown.has('d') || keysDown.has('arrowright') ? 1 : 0) - (keysDown.has('a') || keysDown.has('arrowleft') ? 1 : 0) + (jv.x || 0);
      const len = Math.hypot(f, s);
      if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const sp = (shift ? 3.0 : 1.65) * dt;
        const fx = -Math.sin(walk.yaw), fz = -Math.cos(walk.yaw), rx = Math.cos(walk.yaw), rz = -Math.sin(walk.yaw);
        const dx = (fx * f + rx * s) * sp, dz = (fz * f + rz * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { tryMove(player.x + dx, player.z) || tryMove(player.x, player.z + dz); }
      }
      const gy = surfaceAt(player.x, player.z, player.y);
      player.y = gy > player.y ? gy : Math.max(gy, player.y - 9 * dt);
    }
    if (visitor) visitor.updatePose(player, walk.yaw, dt, t, player.y, false);
    updateNpcs(dt, t);
    if (mode !== 'walk' && Math.abs(camera.fov - 46) > 0.05) { camera.fov += (46 - camera.fov) * k; camera.updateProjectionMatrix(); }
    if (mode === 'walk') {
      // 1층(테마1)과 같은 3인칭 카메라: always-third-person.js 공식 + 같은 아바타 설정값
      for (const key of ['yaw', 'pitch']) walk[key] += (walkGoal[key] - walk[key]) * (1 - Math.exp(-dt * 12));
      // 1층 실측값(cameraTrace): 발 기준 뒤 3.725m·오른쪽 0.65m·높이 1.944m, 캐릭터 몸통(0.725m)을 바라봄, fov 61
      const h0 = 1.944 + T.MathUtils.clamp(-walk.pitch * 0.8, -0.2, 0.35);
      let back = 3.725, side = 0.65;
      for (let d = back; d >= 1.1; d -= 0.12) { const q = d / back; const x = player.x + Math.sin(walk.yaw) * d + Math.cos(walk.yaw) * side * q, z = player.z + Math.cos(walk.yaw) * d - Math.sin(walk.yaw) * side * q; if (!blocked(x, z, player.y + 0.6)) { side *= q; back = d; break; } if (d - 0.12 < 1.1) { back = 1.1; side *= 1.1 / 3.725; } }
      const want = new T.Vector3(player.x + Math.sin(walk.yaw) * back + Math.cos(walk.yaw) * side, player.y + h0, player.z + Math.cos(walk.yaw) * back - Math.sin(walk.yaw) * side);
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      camera.lookAt(player.x, player.y + 0.725 + Math.sin(walk.pitch) * 2, player.z);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    } else {
      for (const key of ['yaw', 'pitch', 'radius', 'ty']) view[key] += (goal[key] - view[key]) * k;
      const cp = Math.cos(view.pitch);
      const fit = camera.aspect < 1 ? Math.min(2.1, 1.05 / camera.aspect) : 1;
      const rad = view.radius * fit;
      camera.position.set(Math.sin(view.yaw) * cp * rad, view.ty + Math.sin(view.pitch) * rad, Math.cos(view.yaw) * cp * rad);
      camera.lookAt(0, view.ty, 0);
    }
    beamPivot.rotation.y = t * 0.45;
    lanternMat.opacity = 0.88 + Math.sin(t * 2.1) * 0.06;
    sunHalo.material.opacity = 0.75 + Math.sin(t * 0.7) * 0.08;
    seaMap.offset.set(t * 0.004, t * 0.01);
    renderer.render(scene, camera);
  }

  return { get active() { return active; }, setActive, render, TOTAL };
}
