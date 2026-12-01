/**
 * PetStarWay · 중앙 벚꽃나무 앞 천국의 문 3D 포탈 (starlight-heaven-portal.js)
 * - 위치: 중앙 벚꽃나무 정면 돌길 끝자락 (x = 0, z = 6.35, +Z 방향 응시)
 * - 디자인: 순백 백옥 대리석 2단 제단 + 플루티드 황금·진주 기둥 2주 + 입체 천사 날개 한 쌍 +
 *          천상의 황금 후광 아치 & 태양빛 광선 + 일렁이는 천국 빛 차원문 베일 + 초선명 3D 현판
 * - 상호작용:
 *   1) 포탈 근처(5.2m 이내) 접근 시 하단 중앙 인터랙션 버튼 자동 표시 + [E] 단축키 작동
 *   2) 포탈 3D 모델 직접 클릭 또는 상단 층 배지 클릭으로도 즉시 열기 가능
 *   3) 1층 ~ 5층 카드 중 원하는 층 클릭 시 확인 단계 없이 즉시 해당 층으로 순간이동!
 */

import { t, drawFittedCanvasText } from './starlight-i18n.js?v=20261130bd';
import {
  HEAVEN_FLOORS,
  TOTAL_FLOORS,
  getCurrentFloor,
  getFloorSpec,
  setCurrentFloor,
  getCustomPetsForFloor,
  toThumbAsset,
} from './starlight-floors.js';

export const PORTAL_POS = Object.freeze({ x: 0, z: 6.35 });
const INTERACT_RADIUS = 6.4;

function createMarbleTexture(T) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#fdfbf7');
  g.addColorStop(0.5, '#f4efe6');
  g.addColorStop(1, '#fcf9f2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // 은은한 천국 백옥 금빛 대리석 결
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(218, 184, 118, 0.22)' : 'rgba(188, 182, 174, 0.18)';
    ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
    ctx.beginPath();
    let y = (i / 18) * 256;
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.035 + i) * 10);
    }
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  return tex;
}

function paintPortalSignCanvas(cv, floorSpec) {
  const W = cv.width;
  const H = cv.height;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // 진주·아이보리 & 황금 테두리 천상 현판
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, 'rgba(255, 252, 244, 0.97)');
  bg.addColorStop(0.5, 'rgba(249, 241, 224, 0.97)');
  bg.addColorStop(1, 'rgba(255, 250, 238, 0.97)');

  ctx.beginPath();
  ctx.roundRect(14, 14, W - 28, H - 28, 42);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(28, 28, W - 56, H - 56, 30);
  ctx.strokeStyle = 'rgba(186, 142, 62, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  drawFittedCanvasText(ctx, t('portalSignTop'), W * 0.5, 76, W - 96, { baseSize: 34, minSize: 18, color: '#8b5e1a' });
  drawFittedCanvasText(ctx, t('portalSignCur', floorSpec.floor), W * 0.5, 152, W - 96, { baseSize: 58, minSize: 28, color: '#1f150c' });
  drawFittedCanvasText(ctx, t('portalSignSub'), W * 0.5, 218, W - 96, { baseSize: 30, minSize: 16, color: '#6a4918' });
}

function paintVeilCanvas(cv, tSec, floorSpec) {
  const W = cv.width;
  const H = cv.height;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // 아치형 클립 마스크
  const archR = W * 0.46;
  const cx = W * 0.5;
  const archCy = archR + 12;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, archCy, archR, Math.PI, 0, false);
  ctx.lineTo(cx + archR, H - 8);
  ctx.lineTo(cx - archR, H - 8);
  ctx.closePath();
  ctx.clip();

  // 천상 오로라 빛결 그라데이션
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, floorSpec.veilTop || '#8cc8ff');
  g.addColorStop(0.48, floorSpec.veilMid || '#fff4d8');
  g.addColorStop(1, floorSpec.veilBot || '#ffd8eb');
  ctx.globalAlpha = 0.74;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 중앙 천국 광원 코어
  ctx.globalAlpha = 0.88;
  const coreY = H * 0.44 + Math.sin(tSec * 1.4) * 14;
  const rad = ctx.createRadialGradient(cx, coreY, 12, cx, coreY, W * 0.48);
  rad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  rad.addColorStop(0.38, 'rgba(255, 246, 212, 0.72)');
  rad.addColorStop(0.75, 'rgba(198, 226, 255, 0.24)');
  rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // 일렁이는 천상 파동 링 3겹
  ctx.strokeStyle = 'rgba(255, 252, 236, 0.58)';
  for (let i = 0; i < 3; i++) {
    const p = ((tSec * 0.28 + i / 3) % 1);
    ctx.globalAlpha = (1 - p) * 0.65;
    ctx.lineWidth = 3.5 - p * 2;
    ctx.beginPath();
    ctx.ellipse(cx, coreY, 34 + p * 120, 52 + p * 175, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 하늘로 피어오르는 순백·황금 별빛 입자
  for (let i = 0; i < 22; i++) {
    const u = ((tSec * (0.16 + (i % 4) * 0.04) + i * 0.17) % 1);
    const py = H - 20 - u * (H - 40);
    const px = cx + Math.sin(i * 2.3 + tSec * 1.1) * (archR * 0.76);
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.92;
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fff0b8';
    ctx.beginPath();
    ctx.arc(px, py, 2.5 + (i % 3) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function createHeavenPortal({
  T,
  scene,
  renderCamera,
  canvas,
  groundAt,
  getPosition,
  teleportTo,
  notify,
  onFloorChanged,
  onOpenSunsetHill,
}) {
  const root = new T.Group();
  root.name = 'HeavenSanctuaryPortalGate';
  const baseY = typeof groundAt === 'function' ? groundAt(PORTAL_POS.x, PORTAL_POS.z) : 0.005;
  root.position.set(PORTAL_POS.x, baseY, PORTAL_POS.z);
  scene.add(root);

  const pickMeshes = [];
  const marbleTex = createMarbleTexture(T);
  const marbleMat = new T.MeshStandardMaterial({
    map: marbleTex,
    color: 0xffffff,
    emissive: 0xfff3dc,
    emissiveIntensity: 0.18,
    roughness: 0.32,
    metalness: 0.06,
  });
  const pearlWingMat = new T.MeshStandardMaterial({
    color: 0xfffdf9,
    emissive: 0xffe9c4,
    emissiveIntensity: 0.34,
    roughness: 0.24,
    metalness: 0.1,
  });
  const covertWingMat = new T.MeshStandardMaterial({
    color: 0xfff4df,
    emissive: 0xffd9a0,
    emissiveIntensity: 0.28,
    roughness: 0.3,
    metalness: 0.12,
  });
  const goldMat = new T.MeshStandardMaterial({
    color: 0xf0c96e,
    emissive: 0xd99b2e,
    emissiveIntensity: 0.34,
    roughness: 0.26,
    metalness: 0.68,
  });

  // 1. 순백 백옥 대리석 2단 성소 제단 & 황금 링
  const step1 = new T.Mesh(new T.CylinderGeometry(1.95, 2.08, 0.09, 28), marbleMat);
  step1.position.y = 0.045;
  root.add(step1);

  const step1Gold = new T.Mesh(new T.TorusGeometry(2.02, 0.022, 8, 36), goldMat);
  step1Gold.rotation.x = Math.PI / 2;
  step1Gold.position.y = 0.09;
  root.add(step1Gold);

  const step2 = new T.Mesh(new T.CylinderGeometry(1.62, 1.72, 0.09, 28), marbleMat);
  step2.position.y = 0.135;
  root.add(step2);

  // 2. 좌·우 천국 대리석 플루티드 기둥 + 황금 주초/주두 + 세라핌/대천사 다층 깃털 날개
  const wingPairs = [];
  function makeAngelFeatherTexture() {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 256, 512);

    // 깃털 실루엣 소프트 그라데이션 바탕
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(128, 14);
    ctx.bezierCurveTo(62, 110, 34, 290, 74, 468);
    ctx.quadraticCurveTo(128, 504, 182, 468);
    ctx.bezierCurveTo(222, 290, 194, 110, 128, 14);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, 14, 0, 500);
    bg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    bg.addColorStop(0.55, 'rgba(252, 250, 255, 0.96)');
    bg.addColorStop(0.88, 'rgba(244, 240, 252, 0.88)');
    bg.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.clip();

    // 미세한 깃털 우지(barb) 결 140가닥
    for (let i = 0; i < 140; i++) {
      const y = 26 + (i / 140) * 462;
      const spread = 24 + Math.sin((i / 140) * Math.PI) * 84;
      const alpha = (0.14 + (i % 5) * 0.05) * (1 - Math.max(0, (y - 420) / 80));
      ctx.strokeStyle = i % 3 === 0 ? `rgba(218, 224, 242, ${alpha.toFixed(2)})` : `rgba(255, 255, 255, ${(alpha + 0.12).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(128 - spread * 0.55, y + 16, 128 - spread, y + 34);
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(128 + spread * 0.55, y + 16, 128 + spread, y + 34);
      ctx.stroke();
    }

    // 중앙 깃대(rachis) 은은한 하이라이트
    const shaftGrad = ctx.createLinearGradient(0, 18, 0, 470);
    shaftGrad.addColorStop(0, 'rgba(255, 250, 235, 0.95)');
    shaftGrad.addColorStop(1, 'rgba(255, 255, 255, 0.15)');
    ctx.strokeStyle = shaftGrad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(128, 18);
    ctx.lineTo(128, 468);
    ctx.stroke();
    ctx.restore();

    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  const angelFeatherTex = makeAngelFeatherTexture();
  const primaryFeatherMat = new T.MeshStandardMaterial({
    map: angelFeatherTex,
    color: 0xffffff,
    emissive: 0xf4f6ff,
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.04,
    transparent: true,
    alphaTest: 0.06,
    side: T.DoubleSide,
    depthWrite: true,
  });
  const covertFeatherMat = new T.MeshStandardMaterial({
    map: angelFeatherTex,
    color: 0xfffaf2,
    emissive: 0xffe8cc,
    emissiveIntensity: 0.32,
    roughness: 0.4,
    metalness: 0.04,
    transparent: true,
    alphaTest: 0.06,
    side: T.DoubleSide,
    depthWrite: true,
  });

  function makeCurvedFeatherPlane(w, h, bend) {
    const geo = new T.PlaneGeometry(w, h, 3, 8);
    // 피벗을 상단 어깨(y=0)에 두고 아래(y=-h)로 드리우도록 이동
    geo.translate(0, -h * 0.5, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      const t = Math.abs(py) / h; // 0(어깨) -> 1(깃끝)
      const px = pos.getX(i);
      pos.setX(i, px + bend * t * t);
      pos.setZ(i, Math.sin(t * Math.PI) * 0.045 - (px * px) * 0.45);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const pillarX = 1.18;
  const pillarH = 2.65;
  for (const sx of [-1, 1]) {
    const x = sx * pillarX;
    const basePed = new T.Mesh(new T.BoxGeometry(0.46, 0.24, 0.46), marbleMat);
    basePed.position.set(x, 0.30, 0);
    root.add(basePed);

    const baseTrim = new T.Mesh(new T.CylinderGeometry(0.24, 0.27, 0.10, 16), goldMat);
    baseTrim.position.set(x, 0.46, 0);
    root.add(baseTrim);

    const shaft = new T.Mesh(new T.CylinderGeometry(0.17, 0.20, pillarH, 16), marbleMat);
    shaft.position.set(x, 0.51 + pillarH * 0.5, 0);
    root.add(shaft);
    pickMeshes.push(shaft);

    // 기둥을 감싸는 황금 띠 2줄
    for (const ry of [1.25, 2.45]) {
      const band = new T.Mesh(new T.TorusGeometry(0.195, 0.018, 8, 20), goldMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(x, ry, 0);
      root.add(band);
    }

    const capGold = new T.Mesh(new T.CylinderGeometry(0.27, 0.20, 0.14, 16), goldMat);
    capGold.position.set(x, 0.51 + pillarH + 0.07, 0);
    root.add(capGold);

    const capTop = new T.Mesh(new T.BoxGeometry(0.48, 0.11, 0.48), marbleMat);
    capTop.position.set(x, 0.51 + pillarH + 0.18, 0);
    root.add(capTop);

    // 3. 대천사 스타일 다층 깃털 날개 (어깨 위 풍성한 능선 + 기둥 옆으로 길게 드리우는 4단 겹침 깃털)
    const wingGroup = new T.Group();
    wingGroup.position.set(x + sx * 0.16, 3.38, -0.02);
    wingGroup.rotation.y = sx * -0.18;

    // 기둥 연결부 황금 장식 브로치
    const shoulderGem = new T.Mesh(new T.SphereGeometry(0.075, 14, 12), goldMat);
    shoulderGem.scale.set(1.1, 0.9, 0.7);
    shoulderGem.position.set(0, -0.08, 0.05);
    wingGroup.add(shoulderGem);

    // 1단: 외곽 길게 드리우는 주 날개 깃털 13매 (위로 솟아올라 아래로 길게 흐르는 아치형 실루엣)
    const primaryCount = 13;
    for (let f = 0; f < primaryCount; f++) {
      const r = f / (primaryCount - 1); // 0(상단 외곽) -> 1(하단 최장 깃털)
      const anchorX = sx * (0.28 + Math.sin(r * Math.PI * 0.85) * 0.78);
      const anchorY = 0.58 - Math.pow(r, 1.15) * 0.95;
      const len = 1.05 + r * 1.12;
      const w = 0.34 - r * 0.04;
      const fGeo = makeCurvedFeatherPlane(w, len, sx * (0.22 - r * 0.14));
      const feather = new T.Mesh(fGeo, primaryFeatherMat);
      feather.position.set(anchorX, anchorY, -0.04 - r * 0.03);
      feather.rotation.z = sx * (0.52 - r * 0.48); // 위쪽은 대각선 바깥쪽, 아래쪽은 수직으로 길게!
      wingGroup.add(feather);
    }

    // 2단: 중단 깃털 11매 (1단 위를 촘촘히 덮는 볼륨 레이어)
    const secCount = 11;
    for (let f = 0; f < secCount; f++) {
      const r = f / (secCount - 1);
      const anchorX = sx * (0.22 + Math.sin(r * Math.PI * 0.82) * 0.62);
      const anchorY = 0.52 - Math.pow(r, 1.1) * 0.74;
      const len = 0.76 + r * 0.74;
      const w = 0.31;
      const fGeo = makeCurvedFeatherPlane(w, len, sx * (0.16 - r * 0.1));
      const feather = new T.Mesh(fGeo, covertFeatherMat);
      feather.position.set(anchorX, anchorY, 0.01 - r * 0.015);
      feather.rotation.z = sx * (0.48 - r * 0.42);
      wingGroup.add(feather);
    }

    // 3단: 상단 덮깃 9매 (부드러운 겹침 음영)
    const covCount = 9;
    for (let f = 0; f < covCount; f++) {
      const r = f / (covCount - 1);
      const anchorX = sx * (0.14 + Math.sin(r * Math.PI * 0.8) * 0.48);
      const anchorY = 0.48 - r * 0.52;
      const len = 0.52 + r * 0.44;
      const fGeo = makeCurvedFeatherPlane(0.28, len, sx * 0.1);
      const feather = new T.Mesh(fGeo, primaryFeatherMat);
      feather.position.set(anchorX, anchorY, 0.045 - r * 0.01);
      feather.rotation.z = sx * (0.44 - r * 0.38);
      wingGroup.add(feather);
    }

    // 4단: 어깨 상단 솜깃털 9매 (사진처럼 둥글고 풍성하게 부풀어 오른 윗능선)
    for (let f = 0; f < 9; f++) {
      const r = f / 8;
      const anchorX = sx * (0.08 + r * 0.74);
      const anchorY = 0.36 + Math.sin(r * Math.PI) * 0.34;
      const fGeo = makeCurvedFeatherPlane(0.26, 0.42, sx * 0.06);
      const plume = new T.Mesh(fGeo, primaryFeatherMat);
      plume.position.set(anchorX, anchorY, 0.07);
      plume.rotation.z = sx * (0.78 - r * 0.45);
      wingGroup.add(plume);
    }

    root.add(wingGroup);
    wingPairs.push({ grp: wingGroup, sx });
  }

  // 4. 상단 천상의 대리석·황금 아치 & 태양 후광 크라운
  const archY = 3.34;
  const marbleArch = new T.Mesh(new T.TorusGeometry(pillarX, 0.16, 12, 32, Math.PI), marbleMat);
  marbleArch.position.set(0, archY, 0);
  root.add(marbleArch);
  pickMeshes.push(marbleArch);

  const goldInnerArch = new T.Mesh(new T.TorusGeometry(pillarX - 0.15, 0.036, 10, 32, Math.PI), goldMat);
  goldInnerArch.position.set(0, archY, 0.04);
  root.add(goldInnerArch);

  const goldOuterArch = new T.Mesh(new T.TorusGeometry(pillarX + 0.16, 0.032, 10, 32, Math.PI), goldMat);
  goldOuterArch.position.set(0, archY, 0.03);
  root.add(goldOuterArch);

  // 아치 정점 천사의 후광(Halo) & 황금 별빛 왕관
  const crownGroup = new T.Group();
  crownGroup.position.set(0, archY + pillarX + 0.42, 0.05);
  const haloRing = new T.Mesh(new T.TorusGeometry(0.36, 0.026, 10, 28), goldMat);
  crownGroup.add(haloRing);

  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.42 + (i / 6) * Math.PI * 0.84;
    const ray = new T.Mesh(new T.ConeGeometry(0.026, i === 3 ? 0.34 : 0.22, 6), goldMat);
    ray.position.set(Math.sin(a) * 0.48, Math.cos(a) * 0.48, 0);
    ray.rotation.z = -a;
    crownGroup.add(ray);
  }
  const starCore = new T.Mesh(new T.OctahedronGeometry(0.14, 0), goldMat);
  crownGroup.add(starCore);
  root.add(crownGroup);

  // 5. 아치 내부 일렁이는 천국의 빛 차원문 베일
  const veilCanvas = document.createElement('canvas');
  veilCanvas.width = 256;
  veilCanvas.height = 384;
  const veilTex = new T.CanvasTexture(veilCanvas);
  veilTex.colorSpace = T.SRGBColorSpace;
  paintVeilCanvas(veilCanvas, 0, getFloorSpec());
  veilTex.needsUpdate = true;

  const veilMat = new T.MeshBasicMaterial({
    map: veilTex,
    transparent: true,
    opacity: 0.88,
    side: T.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
  const veilW = (pillarX - 0.14) * 2.15;
  const veilH = 4.22;
  const veilMesh = new T.Mesh(new T.PlaneGeometry(veilW, veilH), veilMat);
  veilMesh.position.set(0, 0.18 + veilH * 0.5, 0);
  veilMesh.name = 'HeavenPortalLightVeil';
  root.add(veilMesh);
  pickMeshes.push(veilMesh);

  // 6. 초선명 고해상도 3D 현판 (현재 층 실시간 표시)
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 1024;
  signCanvas.height = 264;
  const signTex = new T.CanvasTexture(signCanvas);
  signTex.colorSpace = T.SRGBColorSpace;
  signTex.generateMipmaps = true;
  signTex.minFilter = T.LinearMipmapLinearFilter;
  signTex.magFilter = T.LinearFilter;
  signTex.anisotropy = 8;
  paintPortalSignCanvas(signCanvas, getFloorSpec());
  signTex.needsUpdate = true;

  const signBoard = new T.Mesh(new T.BoxGeometry(2.34, 0.60, 0.06), goldMat);
  signBoard.position.set(0, 3.32, 0.19);
  root.add(signBoard);
  pickMeshes.push(signBoard);

  const signFace = new T.Mesh(
    new T.PlaneGeometry(2.26, 0.56),
    new T.MeshBasicMaterial({ map: signTex, toneMapped: false })
  );
  signFace.position.set(0, 3.32, 0.225);
  root.add(signFace);
  pickMeshes.push(signFace);

  // ===== UI: 상단 현재 층 배지 + 근접 상호작용 버튼 + 1~5층 즉시이동 모달 + 천상의 빛 플래시 (스타일은 starlight-addons.css에 선언되어 Strict CSP 완벽 준수) =====
  // 상단 헤더 층 배지 부착
  const whereEl = document.getElementById('where');
  const headerBadge = document.createElement('button');
  headerBadge.type = 'button';
  headerBadge.id = 'slFloorHeaderBadge';
  headerBadge.title = '천국의 문 층 선택 열기 (1층 ~ 5층)';
  if (whereEl?.parentElement) {
    whereEl.after(headerBadge);
  } else {
    document.body.append(headerBadge);
  }

  // 근접 상호작용 프롬프트 버튼
  const interactBtn = document.createElement('button');
  interactBtn.type = 'button';
  interactBtn.id = 'slPortalInteractBtn';
  interactBtn.hidden = true;
  document.body.append(interactBtn);

  // 천상의 빛 전환 플래시
  const flashEl = document.createElement('div');
  flashEl.id = 'slHeavenFlash';
  document.body.append(flashEl);

  // 층 선택 모달 (#slHeavenPortalDialog)
  const dialog = document.createElement('dialog');
  dialog.id = 'slHeavenPortalDialog';
  dialog.innerHTML = `
    <button type="button" class="sl-hp-close" id="slHeavenPortalClose">닫기</button>
    <div class="sl-hp-head">
      <span class="sl-hp-eyebrow">✦ HEAVEN SANCTUARY PORTAL · 1F – 5F ✦</span>
      <h2>천국의 문 · 이동할 층을 선택하세요</h2>
      <p>1층~5층 모두 동일한 별빛 정원 구조이며, 각 층에 등록된 반려동물의 사진과 홀로그램이 펼쳐집니다.<br>원하는 층을 클릭하면 기다림 없이 <strong>즉시 이동</strong>합니다.</p>
    </div>
    <div class="sl-hp-list" id="slHeavenFloorList" role="listbox" aria-label="이동할 천국 정원 층 선택"></div>
    <div class="sl-hp-sunset-wrap">
      <button type="button" class="sl-hp-sunset-btn" id="slPortalSunsetHillBtn">
        <span>🌅 <strong>노을 언덕 · 내 아이 만나러 가기</strong><small>천국의 문을 통해 나만의 노을 언덕(카페·전시관·무지개다리)으로 이동해요</small></span>
        <em>입장하기 →</em>
      </button>
    </div>
  `;
  document.body.append(dialog);

  const listEl = dialog.querySelector('#slHeavenFloorList');
  dialog.querySelector('#slPortalSunsetHillBtn')?.addEventListener('click', () => {
    dialog.close();
    if (typeof onOpenSunsetHill === 'function') onOpenSunsetHill();
  });
  dialog.querySelector('#slHeavenPortalClose').addEventListener('click', () => {
    dialog.close();
    canvas?.focus?.({ preventScroll: true });
  });

  function syncLabels() {
    const spec = getFloorSpec();
    headerBadge.textContent = `✨ ${t('starlightElevator')} ▾`;
    headerBadge.title = `${t('starlightElevator')} (${t('floorBtn', spec.floor)})`;
    interactBtn.textContent = t('portalInteract', spec.floor, TOTAL_FLOORS);
    const dlgH2 = dialog.querySelector('h2');
    if (dlgH2) dlgH2.textContent = t('portalModalTitle');
    const dlgP = dialog.querySelector('p');
    if (dlgP) dlgP.textContent = t('portalModalSub');
    const dlgClose = dialog.querySelector('.sl-close');
    if (dlgClose) dlgClose.textContent = t('closeBtn');
    paintPortalSignCanvas(signCanvas, spec);
    signTex.needsUpdate = true;
    if (dialog.open) renderFloorCards();
  }
  window.addEventListener('petstarway-lang-change', syncLabels);

  function renderFloorCards() {
    const cur = getCurrentFloor();
    listEl.replaceChildren();
    for (const f of HEAVEN_FLOORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sl-hp-card' + (f.floor === cur ? ' is-current' : '');
      btn.dataset.floor = String(f.floor);

      const customs = getCustomPetsForFloor(f.floor);
      const previewPets = [
        ...customs.map((c) => ({ name: `${c.name}(내 아이)`, photo: c.photo || 'assets/sample-dog.jpg' })),
        ...f.residents.slice(0, 4).map((r) => ({ name: `${r.name}(${r.species})`, photo: r.photo })),
      ].slice(0, 4);

      const chipsHtml = previewPets
        .map(
          (p) =>
            `<span class="sl-hp-pet-chip"><img src="${toThumbAsset(p.photo)}" loading="lazy" decoding="async" alt="">${p.name}</span>`
        )
        .join('');

      btn.innerHTML = `
        <div class="sl-hp-floor-num">${t('floorBtn', f.floor)}</div>
        <div class="sl-hp-info">
          <strong>${t('portalFloorTitle', f.floor)}</strong>
          <small>${f.subtitle}</small>
          <div class="sl-hp-pets">${chipsHtml}</div>
        </div>
        <span class="sl-hp-go">${f.floor === cur ? t('portalCurBtn') : t('portalGoBtn', f.floor)}</span>
      `;
      btn.addEventListener('click', () => moveToFloorImmediately(f.floor));
      listEl.append(btn);
    }
  }

  function openPortalDialog() {
    renderFloorCards();
    if (!dialog.open) dialog.showModal();
  }

  function moveToFloorImmediately(targetFloor) {
    if (dialog.open) dialog.close();
    flashEl.classList.add('is-active');
    setTimeout(() => flashEl.classList.remove('is-active'), 360);

    const spec = setCurrentFloor(targetFloor);
    // 중앙 벚꽃나무 아래 흩날리는 벚꽃잎 파티클 (InstancedMesh, 380송이)
  const LOBBY_PETAL_COUNT = 380;
  const lPetalShape = new T.Shape();
  lPetalShape.moveTo(0, 0);
  lPetalShape.bezierCurveTo(0.048, 0.036, 0.052, 0.105, 0.012, 0.138);
  lPetalShape.lineTo(0, 0.112);
  lPetalShape.lineTo(-0.012, 0.138);
  lPetalShape.bezierCurveTo(-0.052, 0.105, -0.048, 0.036, 0, 0);
  const lPetalGeo = new T.ShapeGeometry(lPetalShape, 5);
  const lPetalMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new T.Color(0xe6a8ff),
    emissiveIntensity: 0.62,
    roughness: 0.55,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });
  const lPetalInst = new T.InstancedMesh(lPetalGeo, lPetalMat, LOBBY_PETAL_COUNT);
  lPetalInst.frustumCulled = false;
  const lPetalColors = [0xffd6f4, 0xf2b8ff, 0xffe4f8, 0xdcaeff].map(h => new T.Color(h));
  const lPetalState = [];
  const lPetalDummy = new T.Object3D();
  for (let i = 0; i < LOBBY_PETAL_COUNT; i++) {
    const st = {
      x: (Math.random() - 0.5) * 18.0,
      y: 0.15 + Math.random() * 7.0,
      z: -11.0 + Math.random() * 19.5,
      vy: 0.36 + Math.random() * 0.42,
      vx: 0.18 + (Math.random() - 0.3) * 0.36,
      vz: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      freq: 1.3 + Math.random() * 1.6,
      swayAmp: 0.34 + Math.random() * 0.38,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 2.6,
      vry: (Math.random() - 0.5) * 3.0,
      vrz: (Math.random() - 0.5) * 2.4,
      scale: 0.95 + Math.random() * 0.72,
    };
    lPetalState.push(st);
    lPetalDummy.position.set(st.x, st.y, st.z);
    lPetalDummy.rotation.set(st.rx, st.ry, st.rz);
    lPetalDummy.scale.setScalar(st.scale);
    lPetalDummy.updateMatrix();
    lPetalInst.setMatrixAt(i, lPetalDummy.matrix);
    lPetalInst.setColorAt(i, lPetalColors[i % lPetalColors.length]);
  }
  lPetalInst.instanceMatrix.needsUpdate = true;
  if (lPetalInst.instanceColor) lPetalInst.instanceColor.needsUpdate = true;
  root.add(lPetalInst);

  syncLabels();
    paintVeilCanvas(veilCanvas, performance.now() * 0.001, spec);
    veilTex.needsUpdate = true;

    // 포탈 정면 돌길(나무와 천국 포탈문 전신이 한눈에 보이는 위치)로 즉시 순간이동!
    if (typeof teleportTo === 'function') {
      teleportTo({
        x: 0,
        z: 11.4,
        look: { x: 0, y: 2.55, z: 0 },
        message: `✨ 천국의 문을 통해 [${spec.name}]으로 즉시 이동했어요!`,
      });
    } else if (typeof notify === 'function') {
      notify(`✨ 천국의 문을 통해 [${spec.name}]으로 즉시 이동했어요!`);
    }

    onFloorChanged?.(spec.floor, spec);
    canvas?.focus?.({ preventScroll: true });
  }

  headerBadge.addEventListener('click', (e) => {
    e.stopPropagation();
    openPortalDialog();
  });
  interactBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openPortalDialog();
  });

  // 포탈 근처에서 E 키 상호작용 지원
  let isNearPortal = false;
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target?.matches?.('input,textarea,select,[contenteditable="true"]')) return;
    if (e.code === 'KeyE' && isNearPortal && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      openPortalDialog();
    }
  });

  // 3D 포탈문 직접 클릭(레이캐스트) 감지
  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();
  let downPos = null;
  canvas?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    downPos = { x: e.clientX, y: e.clientY };
  });
  canvas?.addEventListener('pointerup', (e) => {
    if (!downPos || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (moved > 7) return;
    if (document.querySelector('dialog[open]') || document.body.classList.contains('niche-detail')) return;
    if (!renderCamera) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, renderCamera);
    const hit = raycaster.intersectObjects(pickMeshes, false)[0];
    if (hit && hit.distance < 34) {
      e.stopPropagation();
      openPortalDialog();
    }
  });

  // 중앙 벚꽃나무 아래 흩날리는 벚꽃잎 파티클 (InstancedMesh, 380송이)
  const LOBBY_PETAL_COUNT = 380;
  const lPetalShape = new T.Shape();
  lPetalShape.moveTo(0, 0);
  lPetalShape.bezierCurveTo(0.048, 0.036, 0.052, 0.105, 0.012, 0.138);
  lPetalShape.lineTo(0, 0.112);
  lPetalShape.lineTo(-0.012, 0.138);
  lPetalShape.bezierCurveTo(-0.052, 0.105, -0.048, 0.036, 0, 0);
  const lPetalGeo = new T.ShapeGeometry(lPetalShape, 5);
  const lPetalMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new T.Color(0xe6a8ff),
    emissiveIntensity: 0.62,
    roughness: 0.55,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });
  const lPetalInst = new T.InstancedMesh(lPetalGeo, lPetalMat, LOBBY_PETAL_COUNT);
  lPetalInst.frustumCulled = false;
  const lPetalColors = [0xffd6f4, 0xf2b8ff, 0xffe4f8, 0xdcaeff].map(h => new T.Color(h));
  const lPetalState = [];
  const lPetalDummy = new T.Object3D();
  for (let i = 0; i < LOBBY_PETAL_COUNT; i++) {
    const st = {
      x: (Math.random() - 0.5) * 18.0,
      y: 0.15 + Math.random() * 7.0,
      z: -11.0 + Math.random() * 19.5,
      vy: 0.36 + Math.random() * 0.42,
      vx: 0.18 + (Math.random() - 0.3) * 0.36,
      vz: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      freq: 1.3 + Math.random() * 1.6,
      swayAmp: 0.34 + Math.random() * 0.38,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 2.6,
      vry: (Math.random() - 0.5) * 3.0,
      vrz: (Math.random() - 0.5) * 2.4,
      scale: 0.95 + Math.random() * 0.72,
    };
    lPetalState.push(st);
    lPetalDummy.position.set(st.x, st.y, st.z);
    lPetalDummy.rotation.set(st.rx, st.ry, st.rz);
    lPetalDummy.scale.setScalar(st.scale);
    lPetalDummy.updateMatrix();
    lPetalInst.setMatrixAt(i, lPetalDummy.matrix);
    lPetalInst.setColorAt(i, lPetalColors[i % lPetalColors.length]);
  }
  lPetalInst.instanceMatrix.needsUpdate = true;
  if (lPetalInst.instanceColor) lPetalInst.instanceColor.needsUpdate = true;
  root.add(lPetalInst);

  syncLabels();

  let lastVeilPaint = -999;
  function update(dt, now) {
    const t = now * 0.001;
    // 천사 왕관 코어 회전 & 후광/날개 숨쉬기
    starCore.rotation.y = t * 1.1;
    crownGroup.position.y = archY + pillarX + 0.42 + Math.sin(t * 1.6) * 0.04;
    for (const wp of wingPairs) {
      wp.grp.rotation.z = wp.sx * Math.sin(t * 1.15) * 0.025;
      wp.grp.rotation.y = wp.sx * (-0.16 + Math.sin(t * 1.15) * 0.03);
    }

    // 로비 중앙 벚꽃나무 아래 흩날리는 벚꽃잎 애니메이션
    const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    for (let i = 0; i < LOBBY_PETAL_COUNT; i++) {
      const st = lPetalState[i];
      st.y -= st.vy * safeDt;
      st.x += (st.vx + Math.sin(t * st.freq + st.phase) * st.swayAmp) * safeDt;
      st.z += (st.vz + Math.cos(t * (st.freq * 0.8) + st.phase) * (st.swayAmp * 0.6)) * safeDt;
      st.rx += st.vrx * safeDt;
      st.ry += st.vry * safeDt;
      st.rz += st.vrz * safeDt;
      if (st.y <= 0.06 || st.x < -10.5 || st.x > 10.5 || st.z < -12.5 || st.z > 10.0) {
        st.x = (Math.random() - 0.5) * 18.0;
        st.y = 5.4 + Math.random() * 2.2;
        st.z = -11.0 + Math.random() * 19.5;
      }
      lPetalDummy.position.set(st.x, st.y, st.z);
      lPetalDummy.rotation.set(st.rx, st.ry, st.rz);
      lPetalDummy.scale.setScalar(st.scale);
      lPetalDummy.updateMatrix();
      lPetalInst.setMatrixAt(i, lPetalDummy.matrix);
    }
    lPetalInst.instanceMatrix.needsUpdate = true;

    // 플레이어 근접 감지 → 상호작용 버튼 자동 노출
    const pos = typeof getPosition === 'function' ? getPosition() : null;
    if (pos) {
      const dist = Math.hypot(pos.x - PORTAL_POS.x, pos.z - PORTAL_POS.z);
      const hasDialog = Boolean(document.querySelector('dialog[open]')) || document.body.classList.contains('niche-detail');
      isNearPortal = dist <= INTERACT_RADIUS;
      interactBtn.hidden = !isNearPortal || hasDialog;

      // 카메라가 포탈 근처(38m 이내)일 때만 차원문 베일 캔버스 부드럽게 갱신 (60fps 최적화 유지)
      if (dist < 38 && now - lastVeilPaint >= 110) {
        lastVeilPaint = now;
        paintVeilCanvas(veilCanvas, t, getFloorSpec());
        veilTex.needsUpdate = true;
      }
    }
  }

  return {
    root,
    pickMeshes,
    openPortalDialog,
    moveToFloorImmediately,
    syncLabels,
    update,
  };
}
