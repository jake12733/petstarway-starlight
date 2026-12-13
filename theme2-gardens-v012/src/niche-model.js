/**
 * PetStarWay · 고퀄리티 3D 원목 유리문 추모함 모델 (niche-model.js)
 * - 고급 월넛 원목 캐비닛 + 양쪽 활짝 열린 반투명 유리문(알루미늄 프레임·황동 경첩·빛 반사 글로우)
 * - 중앙 다크 월넛 3D 액자(사진 Cover-Crop 및 실시간 동영상 텍스처 지원)
 * - 좌·우 4단 원목 선반 & 3D 미니어처 선물 소품(테니스공·간식·당근·버거·간식통 등)
 * - 빛나는 크림 대리석 제단 바닥 + 꽃병·부케 + 기울어진 브러시드 골드 명패 + 일렁이는 3D 필러 촛불 + 하단 자리 명패
 */

import { nicheLayout, defaultNicheDecor } from './niche-layout.js';
import { candleKit } from './candle-kit.js'; // 2026-12-14 초 실사화 공통 키트
import { fitTripo } from './tripo-fit.js';
import { previewLines } from './niche-controls.js';
import { softDisc } from './bouquet.js';
import * as T from '../vendor/three.module.js';
import { softBox, roundedRing } from './theme1-room-geometry.js';
import { decorForExpandedView } from './world-scale.js';
import { makeBouquet } from './bouquet.js';
import { fitToy } from './toy-fit.js';

export const NICHE = Object.freeze({
  width: 0.78,
  height: 0.62,
  depth: 0.36,
  wall: 0.036,
  k: 1.25,
  sourceFloor: 0.0475,
  sourceCenterZ: 0.106,
});

export const letterText = (data) =>
  data?.canReadLetters === true && typeof data.first?.body === 'string' ? data.first.body : '';

export function nativeGeometry(raw) {
  const g = new T.BufferGeometry();
  const v = new T.InterleavedBuffer(raw.vertices, 8);
  for (const [n, size, offset] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6]]) {
    g.setAttribute(n, new T.InterleavedBufferAttribute(v, size, offset));
  }
  g.setIndex(new T.BufferAttribute(raw.indices, 1));
  return g;
}

function merged(parts) {
  const pos = [];
  const norm = [];
  const uv = [];
  const p = new T.Vector3();
  const n = new T.Vector3();
  const nm = new T.Matrix3();
  for (const [g, m] of parts) {
    const q = g.index ? g.toNonIndexed() : g;
    nm.getNormalMatrix(m);
    for (let i = 0; i < q.attributes.position.count; i++) {
      p.fromBufferAttribute(q.attributes.position, i).applyMatrix4(m);
      n.fromBufferAttribute(q.attributes.normal, i).applyNormalMatrix(nm);
      pos.push(p.x, p.y, p.z);
      norm.push(n.x, n.y, n.z);
      uv.push(q.attributes.uv?.getX(i) || 0, q.attributes.uv?.getY(i) || 0);
    }
    if (q !== g) q.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  return g;
}

function material(color, extra = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.72, side: T.DoubleSide, ...extra });
}

function createWalnutTexture({ vertical = true } = {}) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, vertical ? 512 : 0, vertical ? 0 : 512);
  g.addColorStop(0, '#5a3820');
  g.addColorStop(0.28, '#6f4629');
  g.addColorStop(0.55, '#4b2d18');
  g.addColorStop(0.82, '#694226');
  g.addColorStop(1, '#442815');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // 고급 월넛 나뭇결 결선
  for (let i = 0; i < 95; i++) {
    const pos = (i / 95) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(28, 14, 6, 0.28)' : 'rgba(225, 178, 128, 0.08)';
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1.1;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(pos, 0);
      for (let y = 0; y <= 512; y += 32) {
        ctx.lineTo(pos + Math.sin(y * 0.02 + i * 0.7) * 3.8, y);
      }
    } else {
      ctx.moveTo(0, pos);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, pos + Math.sin(x * 0.02 + i * 0.7) * 3.8);
      }
    }
    ctx.stroke();
  }

  // 은은한 목재 이음선
  ctx.fillStyle = 'rgba(22, 10, 4, 0.34)';
  for (const s of [128, 256, 384]) {
    if (vertical) ctx.fillRect(s, 0, 2, 512);
    else ctx.fillRect(0, s, 512, 2);
  }

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createGlowSpriteTexture(innerRgba = 'rgba(255, 246, 212, 0.96)', midRgba = 'rgba(255, 206, 126, 0.42)') {
  const cv = document.createElement('canvas');
  cv.width = 160;
  cv.height = 160;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(80, 80, 4, 80, 80, 78);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.32, midRgba);
  g.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 160, 160);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGoldPlaqueTexture(title, subtitle = '') {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 384;
  const ctx = cv.getContext('2d');

  // 브러시드 샴페인 골드 그라데이션
  const g = ctx.createLinearGradient(0, 0, 1024, 384);
  g.addColorStop(0, '#f7e1a4');
  g.addColorStop(0.28, '#e6c479');
  g.addColorStop(0.54, '#fbf0c4');
  g.addColorStop(0.78, '#d9b162');
  g.addColorStop(1, '#efd28d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 384);

  // 미세 브러시드 메탈 가로결
  for (let y = 0; y < 384; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(92,58,18,0.035)';
    ctx.fillRect(0, y, 1024, 1);
  }

  // 이중 각인 테두리
  ctx.strokeStyle = 'rgba(104, 66, 20, 0.68)';
  ctx.lineWidth = 9;
  ctx.strokeRect(20, 20, 984, 344);
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.78)';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(32, 32, 960, 320);

  // 초선명 고대비 이름 각인 텍스트
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = subtitle ? 122 : 138;
  ctx.font = `800 ${size}px "Gowun Batang", "Pretendard", serif`;
  const mainText = String(title || '아이 이름').trim() || '아이 이름';
  while (ctx.measureText(mainText).width > 880 && size > 64) {
    size -= 4;
    ctx.font = `800 ${size}px "Gowun Batang", "Pretendard", serif`;
  }
  const mainY = subtitle ? 148 : 194;
  ctx.fillStyle = 'rgba(255, 252, 240, 0.72)';
  ctx.fillText(mainText, 512, mainY + 4, 900);
  ctx.fillStyle = '#1f1106';
  ctx.fillText(mainText, 512, mainY, 900);

  if (subtitle) {
    ctx.fillStyle = 'rgba(255, 252, 240, 0.65)';
    ctx.font = '800 64px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText(subtitle, 512, 276, 880);
    ctx.fillStyle = '#2c190a';
    ctx.fillText(subtitle, 512, 273, 880);
  }

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 16;
  return tex;
}

function createLipLabelTexture(text) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 176;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fbf8f3';
  ctx.fillRect(0, 0, 1024, 176);
  ctx.strokeStyle = 'rgba(156, 138, 116, 0.68)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 1014, 166);

  ctx.fillStyle = '#1b1512';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 68;
  ctx.font = `800 ${size}px "Pretendard", "Malgun Gothic", sans-serif`;
  while (ctx.measureText(text).width > 940 && size > 38) {
    size -= 2;
    ctx.font = `800 ${size}px "Pretendard", "Malgun Gothic", sans-serif`;
  }
  ctx.fillText(text, 512, 90, 960);

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 16;
  return tex;
}

function createPlaceholderTexture(text = '사진 · 동영상을 올려주세요') {
  const cv = document.createElement('canvas');
  cv.width = 640;
  cv.height = 780;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 780);
  g.addColorStop(0, '#3a2a22');
  g.addColorStop(1, '#261a14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 780);

  ctx.strokeStyle = 'rgba(232, 198, 142, 0.35)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(48, 48, 544, 684);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255, 232, 192, 0.9)';
  ctx.font = '700 44px "Gowun Batang", "Pretendard", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🕯️', 320, 315);

  ctx.font = '700 34px "Pretendard", sans-serif';
  ctx.fillStyle = '#f6e7ce';
  ctx.fillText(text, 320, 395, 500);

  ctx.font = '500 24px "Pretendard", sans-serif';
  ctx.fillStyle = 'rgba(226, 206, 178, 0.78)';
  ctx.fillText('사진 또는 동영상이 3D 액자에서 재생돼요', 320, 452, 500);

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  tex.magFilter = T.LinearFilter;
  return tex;
}

function createBadgeSpriteTexture(label) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(14, 16, 228, 96, 48);
  ctx.fillStyle = 'rgba(255, 252, 246, 0.96)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 114, 76, 0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#2d1e12';
  ctx.font = '800 56px "Pretendard", "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 66);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function textTexture(lines) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1152;
  const x = c.getContext('2d');
  x.fillStyle = '#fffdf8';
  x.fillRect(0, 0, 768, 1152);
  x.strokeStyle = 'rgba(182, 142, 90, 0.62)';
  x.lineWidth = 14;
  x.strokeRect(28, 36, 712, 1080);
  x.strokeStyle = 'rgba(222, 192, 146, 0.45)';
  x.lineWidth = 4;
  x.strokeRect(46, 54, 676, 1044);

  x.fillStyle = '#a07234';
  x.font = '700 46px "Gowun Batang", "Pretendard", serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('✦ 기억의 편지 ✦', 384, 134);

  x.strokeStyle = 'rgba(182, 142, 90, 0.38)';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(140, 188);
  x.lineTo(628, 188);
  x.stroke();

  x.fillStyle = '#19110c';
  const raw = (lines || []).filter(Boolean);
  const wrapped = [];
  for (const ln of raw) {
    const clean = ln.trim();
    if (!clean) continue;
    const words = clean.split(/\s+/);
    if (words.length > 1 && clean.length >= 6) {
      let cur = '';
      for (const w of words) {
        if ((cur ? cur + ' ' + w : w).length <= 6) cur = cur ? cur + ' ' + w : w;
        else {
          if (cur) wrapped.push(cur);
          cur = w;
        }
      }
      if (cur) wrapped.push(cur);
    } else if (clean.length > 6) {
      for (let i = 0; i < clean.length; i += 6) wrapped.push(clean.slice(i, i + 6));
    } else {
      wrapped.push(clean);
    }
  }
  const shown = (wrapped.length ? wrapped : ['사랑해', '영원히 기억할게']).slice(0, 4);
  const count = Math.max(1, shown.length);
  const baseSize = count <= 2 ? 128 : count === 3 ? 112 : 98;
  const gap = count <= 2 ? 196 : count === 3 ? 174 : 154;
  const startY = 636 - ((count - 1) * gap) / 2;
  shown.forEach((line, i) => {
    let size = baseSize;
    x.font = '800 ' + size + 'px "Pretendard", "Gowun Batang", "Malgun Gothic", sans-serif';
    while (x.measureText(line).width > 640 && size > 64) {
      size -= 4;
      x.font = '800 ' + size + 'px "Pretendard", "Gowun Batang", "Malgun Gothic", sans-serif';
    }
    x.fillText(line, 384, startY + i * gap, 650);
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.anisotropy = 16;
  return t;
}

export function createOpenLetter(data) {
  const root = new T.Group();
  root.userData.nicheOwnedRoot = true;
  root.userData.action = 'letter';
  root.name = 'Front-facing spiral guestbook';
  const n = nicheLayout.notebook;
  const wood = material(0x9b7b60);
  const stand = new T.Mesh(nativeGeometry(softBox(3, 0.06)), wood);
  stand.scale.set(0.17, 0.023, 0.075);
  stand.position.set(0, 0.0115, 0);
  root.add(stand);
  const cover = new T.Mesh(new T.BoxGeometry(n.width, n.height, 0.012), wood);
  cover.position.set(0, 0.023 + n.height / 2, 0.008);
  root.add(cover);
  const sheet = new T.Mesh(new T.BoxGeometry(n.width - 0.014, n.height - 0.017, 0.006), material(0xf7f0e0));
  sheet.position.set(0, cover.position.y, 0.0005);
  root.add(sheet);
  const lines = previewLines(letterText(data));
  const face = new T.Mesh(
    new T.PlaneGeometry(n.width - 0.022, n.height - 0.026),
    new T.MeshBasicMaterial({ map: textTexture(lines), toneMapped: false })
  );
  face.rotation.y = Math.PI;
  face.position.set(0, cover.position.y, -0.003);
  root.add(face);
  const metal = material(0x9d9589);
  for (let i = 0; i < 6; i++) {
    const coil = new T.Mesh(new T.TorusGeometry(0.007, 0.0014, 5, 12), metal);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(-0.057 + i * 0.0228, 0.023 + n.height - 0.001, 0.003);
    root.add(coil);
  }
  root.position.set(n.x, 0, n.z);
  return root;
}

export function disposeNiche(root) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((o) => {
    if (o.geometry) geometries.add(o.geometry);
    for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
      materials.add(m);
      for (const key of ['map', 'emissiveMap', 'normalMap', 'roughnessMap']) {
        if (m[key] && !m[key].userData?.sharedExternal) textures.add(m[key]);
      }
    }
  });
  for (const t of textures) t.dispose();
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  root.removeFromParent();
}

function buildMiniGiftProps(glowTex) {
  const shelfProps = new T.Group();
  const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: 0.48, ...extra });

  // === 뷰어 좌측(+X) 상단 선반 (y ≈ 0.448): 테니스공 + 뼈다귀 간식 + 별빛 참 ===
  const ball = new T.Mesh(new T.SphereGeometry(0.025, 18, 14), mat(0xcce23c, { roughness: 0.72 }));
  ball.position.set(0.305, 0.468, 0.075);
  shelfProps.add(ball);

  const boneGroup = new T.Group();
  const boneMat = mat(0xf0c992, { roughness: 0.56 });
  const boneMid = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.036, 10), boneMat);
  boneMid.rotation.z = Math.PI / 2;
  boneGroup.add(boneMid);
  for (const sx of [-0.019, 0.019]) {
    for (const sy of [-0.005, 0.005]) {
      const knob = new T.Mesh(new T.SphereGeometry(0.0075, 10, 8), boneMat);
      knob.position.set(sx, sy, 0);
      boneGroup.add(knob);
    }
  }
  boneGroup.position.set(0.242, 0.454, 0.068);
  boneGroup.rotation.y = 0.25;
  shelfProps.add(boneGroup);

  // === 뷰어 좌측(+X) 하단 선반 (y ≈ 0.308): 리본 소품 + 간식 롤 ===
  const roll = new T.Mesh(new T.CapsuleGeometry(0.012, 0.032, 6, 12), mat(0xe6be8a, { roughness: 0.6 }));
  roll.rotation.z = Math.PI / 2;
  roll.rotation.y = 0.18;
  roll.position.set(0.242, 0.320, 0.072);
  shelfProps.add(roll);

  const ribbonMat = mat(0x524542, { roughness: 0.5 });
  const wingL = new T.Mesh(new T.BoxGeometry(0.022, 0.004, 0.008), ribbonMat);
  wingL.position.set(0.308, 0.318, 0.072);
  wingL.rotation.z = 0.34;
  shelfProps.add(wingL);
  const wingR = new T.Mesh(new T.BoxGeometry(0.022, 0.004, 0.008), ribbonMat);
  wingR.position.set(0.292, 0.318, 0.072);
  wingR.rotation.z = -0.34;
  shelfProps.add(wingR);

  // === 뷰어 우측(-X) 상단 선반 (y ≈ 0.448): 빛나는 3D 당근 + 크림 컵케이크 ===
  const carrotGroup = new T.Group();
  const carrotBody = new T.Mesh(
    new T.ConeGeometry(0.020, 0.062, 16),
    mat(0xf27935, { emissive: 0xd95818, emissiveIntensity: 0.28, roughness: 0.42 })
  );
  carrotBody.rotation.x = Math.PI;
  carrotBody.position.y = 0.031;
  carrotGroup.add(carrotBody);
  const leafMat = mat(0x5aa648, { roughness: 0.55 });
  for (let i = 0; i < 4; i++) {
    const f = new T.Mesh(new T.ConeGeometry(0.006, 0.022, 8), leafMat);
    f.position.set(Math.cos(i * 1.57) * 0.006, 0.068, Math.sin(i * 1.57) * 0.006);
    f.rotation.z = Math.cos(i * 1.57) * 0.32;
    carrotGroup.add(f);
  }
  const carrotGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.48,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  );
  carrotGlow.position.set(0, 0.056, 0);
  carrotGlow.scale.set(0.11, 0.11, 1);
  carrotGroup.add(carrotGlow);
  carrotGroup.position.set(-0.246, 0.448, 0.072);
  shelfProps.add(carrotGroup);

  const cupcake = new T.Group();
  const cupBase = new T.Mesh(new T.CylinderGeometry(0.018, 0.014, 0.022, 14), mat(0xe8a868));
  cupBase.position.y = 0.011;
  cupcake.add(cupBase);
  const cupTop = new T.Mesh(new T.SphereGeometry(0.019, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(0xf6c98e));
  cupTop.position.y = 0.020;
  cupcake.add(cupTop);
  cupcake.position.set(-0.308, 0.448, 0.074);
  shelfProps.add(cupcake);

  // === 뷰어 우측(-X) 하단 선반 (y ≈ 0.308): 미니어처 버거 + 라벤더 간식 캔 ===
  const burger = new T.Group();
  const bunMat = mat(0xe7ae66);
  const bBot = new T.Mesh(new T.CylinderGeometry(0.023, 0.021, 0.012, 16), bunMat);
  bBot.position.y = 0.006;
  burger.add(bBot);
  const patty = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.009, 16), mat(0x6e3a20));
  patty.position.y = 0.016;
  burger.add(patty);
  const cheese = new T.Mesh(new T.BoxGeometry(0.036, 0.003, 0.036), mat(0xffcf4a));
  cheese.position.y = 0.022;
  cheese.rotation.y = 0.4;
  burger.add(cheese);
  const bTop = new T.Mesh(new T.SphereGeometry(0.023, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), bunMat);
  bTop.position.y = 0.024;
  burger.add(bTop);
  burger.position.set(-0.244, 0.308, 0.072);
  shelfProps.add(burger);

  const tin = new T.Group();
  const tinBody = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.036, 18), mat(0x9b82cc, { roughness: 0.35, metalness: 0.15 }));
  tinBody.position.y = 0.018;
  tin.add(tinBody);
  const tinLid = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.007, 18), mat(0xf6f3fa, { roughness: 0.25 }));
  tinLid.position.y = 0.038;
  tin.add(tinLid);
  tin.position.set(-0.308, 0.308, 0.072);
  shelfProps.add(tin);

  // 우측 하단 작은 '+15' 선물 카운트 배지
  const badgeSprite = new T.Sprite(
    new T.SpriteMaterial({
      map: createBadgeSpriteTexture('+15'),
      transparent: true,
      depthWrite: false,
    })
  );
  badgeSprite.position.set(-0.232, 0.252, 0.045);
  badgeSprite.scale.set(0.058, 0.029, 1);
  shelfProps.add(badgeSprite);

  return shelfProps;
}

function buildPastelBouquetVase(flowerColorMode = 'pastel') {
  const g = new T.Group();

  // 유광 화이트 도자기 꽃병
  const vasePts = [
    [0.0, 0.0],
    [0.022, 0.0],
    [0.032, 0.026],
    [0.034, 0.058],
    [0.024, 0.092],
    [0.017, 0.112],
    [0.020, 0.122],
    [0.015, 0.122],
  ].map((a) => new T.Vector2(...a));
  const vaseMat = new T.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.24, metalness: 0.04 });
  const vase = new T.Mesh(new T.LatheGeometry(vasePts, 24), vaseMat);
  vase.castShadow = vase.receiveShadow = true;
  g.add(vase);

  // 풍성한 파스텔 꽃다발 (줄기 + 잎 + 다채로운 꽃송이)
  const stemMat = new T.MeshStandardMaterial({ color: 0x456e3f, roughness: 0.72 });
  const palettes =
    flowerColorMode === 'lavender'
      ? [0xc5a8f0, 0xe8d9ff, 0x9f7ee0, 0xfff4f8, 0xd8baf8]
      : flowerColorMode === 'white'
      ? [0xfffbf2, 0xf7efe0, 0xffeef4, 0xffffff, 0xf3e8d8]
      : [0xf7a2bd, 0xffd2de, 0xfff5e8, 0xe586a5, 0xf6c9d7, 0xdcbdf5];

  const blooms = [
    { x: 0.0, y: 0.182, z: 0.0, r: 0.020, c: 0 },
    { x: -0.028, y: 0.168, z: 0.010, r: 0.018, c: 1 },
    { x: 0.028, y: 0.172, z: -0.008, r: 0.019, c: 2 },
    { x: -0.014, y: 0.205, z: -0.012, r: 0.017, c: 3 },
    { x: 0.016, y: 0.200, z: 0.014, r: 0.017, c: 4 },
    { x: -0.036, y: 0.146, z: -0.014, r: 0.016, c: 5 },
    { x: 0.035, y: 0.148, z: 0.016, r: 0.016, c: 1 },
    { x: 0.004, y: 0.156, z: -0.024, r: 0.017, c: 0 },
  ];

  blooms.forEach((b, idx) => {
    const stemLen = Math.hypot(b.x, b.y - 0.10, b.z);
    const stem = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0026, stemLen, 6), stemMat);
    stem.position.set(b.x * 0.5, 0.10 + (b.y - 0.10) * 0.5, b.z * 0.5);
    stem.rotation.z = -Math.atan2(b.x, b.y - 0.10);
    stem.rotation.x = Math.atan2(b.z, b.y - 0.10);
    g.add(stem);

    const petalMat = new T.MeshStandardMaterial({
      color: palettes[b.c % palettes.length],
      emissive: palettes[b.c % palettes.length],
      emissiveIntensity: 0.08,
      roughness: 0.55,
    });
    const flower = new T.Group();
    const core = new T.Mesh(new T.SphereGeometry(b.r * 0.45, 10, 8), new T.MeshStandardMaterial({ color: 0xffdf7a, roughness: 0.5 }));
    flower.add(core);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + idx * 0.4;
      const pet = new T.Mesh(new T.SphereGeometry(b.r * 0.58, 10, 8), petalMat);
      pet.scale.set(1, 0.72, 1);
      pet.position.set(Math.cos(a) * b.r * 0.48, 0.002, Math.sin(a) * b.r * 0.48);
      flower.add(pet);
    }
    flower.position.set(b.x, b.y, b.z);
    g.add(flower);
  });

  // 잎사귀 장식
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new T.Mesh(new T.ConeGeometry(0.010, 0.044, 6), stemMat);
    leaf.position.set(Math.cos(a) * 0.024, 0.132, Math.sin(a) * 0.024);
    leaf.rotation.z = -Math.cos(a) * 0.72;
    leaf.rotation.x = Math.sin(a) * 0.72;
    g.add(leaf);
  }

  return g;
}

export function makeNiche({ data, photo = null, assets = [], models = new Map(), stoneMap = null, slotId = '' }) {
  const root = new T.Group();
  const picks = [];
  const toyRoots = [];
  const w = NICHE.width;
  const h = NICHE.height;
  const d = NICHE.depth;
  const t = NICHE.wall;
  const k = NICHE.k;

  root.name = 'Luxury 3D Walnut Memorial Cabinet';

  // ===== 1. 고급 월넛 원목 캐비닛 본체 =====
  const walnutVTex = createWalnutTexture({ vertical: true });
  const walnutHTex = createWalnutTexture({ vertical: false });
  const walnutVMat = new T.MeshStandardMaterial({ map: walnutVTex, roughness: 0.56, metalness: 0.06 });
  const walnutHMat = new T.MeshStandardMaterial({ map: walnutHTex, roughness: 0.52, metalness: 0.07 });
  const trimWoodMat = new T.MeshStandardMaterial({ color: 0x3f2616, roughness: 0.48, metalness: 0.08 });
  const glowTex = createGlowSpriteTexture();

  const addBox = (bw, bh, bd, x, y, z, mat) => {
    const mesh = new T.Mesh(new T.BoxGeometry(bw, bh, bd), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  // 상판 · 하판 · 좌/우 측판 · 뒷판
  addBox(w + t * 2, t, d + t * 1.4, 0, h + t * 0.5, 0.01, walnutHMat);
  addBox(w + t * 2, t * 1.15, d + t * 1.4, 0, -t * 0.55, 0.01, walnutHMat);
  addBox(t, h, d + t * 1.1, w * 0.5 + t * 0.5, h * 0.5, 0.006, walnutVMat);
  addBox(t, h, d + t * 1.1, -w * 0.5 - t * 0.5, h * 0.5, 0.006, walnutVMat);
  addBox(w + t * 0.4, h + t * 0.4, t * 0.85, 0, h * 0.5, d * 0.5 + t * 0.35, walnutVMat);

  // 빛나는 크림 대리석 제단 바닥 플랫폼
  const altarFloorMat = new T.MeshStandardMaterial({
    color: 0xfaf3e8,
    emissive: 0xffe4bc,
    emissiveIntensity: 0.24,
    roughness: 0.34,
    metalness: 0.02,
  });
  addBox(w - 0.004, 0.036, d + 0.032, 0, 0.018, -0.014, altarFloorMat);

  // 천장 따뜻한 간접 조명 바 + 내부 골드 포인트 라이트 2개
  const coveMat = new T.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffd286,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  addBox(w - 0.06, 0.010, 0.024, 0, h - 0.006, 0.04, coveMat);

  const innerLightTop = new T.PointLight(0xffd699, 1.35, 1.8, 1.6);
  innerLightTop.position.set(0, h - 0.06, -0.02);
  root.add(innerLightTop);

  // ===== 2. 양쪽 활짝 열린 반투명 유리문 (알루미늄 프레임 + 경첩 + 빛 글로우) =====
  const doorW = w * 0.495;
  const doorH = h + t * 1.35;
  const frameRail = 0.016;
  const doorFrameMat = new T.MeshStandardMaterial({
    color: 0xc8c3be,
    roughness: 0.32,
    metalness: 0.62,
  });
  const glassMat = new T.MeshStandardMaterial({
    color: 0xeae4dc,
    emissive: 0xffdfb8,
    emissiveIntensity: 0.08,
    roughness: 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
  });
  const hingeMat = new T.MeshStandardMaterial({ color: 0xbda06a, roughness: 0.35, metalness: 0.72 });

  function buildGlassDoor(sideSign) {
    // sideSign: +1 = viewer's LEFT (+X), -1 = viewer's RIGHT (-X)
    const pivot = new T.Group();
    pivot.position.set(sideSign * (w * 0.5 + t * 0.35), h * 0.5, -d * 0.5 - 0.012);

    const doorGroup = new T.Group();
    // 경첩에서 문 안쪽 방향(-sideSign)으로 뻗도록 배치
    const cx = -sideSign * (doorW * 0.5);

    // 반투명 유리판
    const pane = new T.Mesh(new T.BoxGeometry(doorW - frameRail * 1.6, doorH - frameRail * 1.6, 0.008), glassMat);
    pane.position.set(cx, 0, 0);
    doorGroup.add(pane);

    // 사방 슬림 알루미늄 프레임
    const topBar = new T.Mesh(new T.BoxGeometry(doorW, frameRail, 0.016), doorFrameMat);
    topBar.position.set(cx, doorH * 0.5 - frameRail * 0.5, 0);
    doorGroup.add(topBar);
    const botBar = new T.Mesh(new T.BoxGeometry(doorW, frameRail, 0.016), doorFrameMat);
    botBar.position.set(cx, -doorH * 0.5 + frameRail * 0.5, 0);
    doorGroup.add(botBar);
    const outerBar = new T.Mesh(new T.BoxGeometry(frameRail, doorH, 0.016), doorFrameMat);
    outerBar.position.set(cx + sideSign * (doorW * 0.5 - frameRail * 0.5), 0, 0);
    doorGroup.add(outerBar);
    const innerBar = new T.Mesh(new T.BoxGeometry(frameRail, doorH, 0.016), doorFrameMat);
    innerBar.position.set(cx - sideSign * (doorW * 0.5 - frameRail * 0.5), 0, 0);
    doorGroup.add(innerBar);

    // 황동 경첩 2개
    for (const hy of [h * 0.32, -h * 0.32]) {
      const hinge = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.044, 10), hingeMat);
      hinge.position.set(0, hy, 0);
      doorGroup.add(hinge);
    }

    // 유리문 빛 반사 글로우 포인트 (2번째 사진의 감성 빛 번짐 연출)
    const flare = new T.Sprite(
      new T.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: sideSign > 0 ? 0.52 : 0.44,
        blending: T.AdditiveBlending,
        depthWrite: false,
      })
    );
    if (sideSign > 0) {
      flare.position.set(cx + 0.08, doorH * 0.46, -0.012);
      flare.scale.set(0.24, 0.24, 1);
    } else {
      flare.position.set(cx - 0.04, -0.04, -0.012);
      flare.scale.set(0.20, 0.20, 1);
    }
    doorGroup.add(flare);

    pivot.add(doorGroup);
    // 활짝 열린 각도 (앞쪽으로 ~116도 열어 3D 개방감 극대화)
    pivot.rotation.y = -sideSign * 2.02;
    root.add(pivot);
    return pivot;
  }

  buildGlassDoor(+1);
  buildGlassDoor(-1);

  // ===== 3. 좌·우 4단 원목 선반 & 3D 미니어처 선물 소품 =====
  const shelfMat = new T.MeshStandardMaterial({
    color: 0xe6d3b8,
    emissive: 0xffd79e,
    emissiveIntensity: 0.14,
    roughness: 0.45,
  });
  for (const sx of [0.275, -0.275]) {
    for (const sy of [0.442, 0.302]) {
      addBox(0.165, 0.012, 0.125, sx, sy, 0.085, shelfMat);
    }
  }
  // 2026-12-15 R1: 예시 장난감(공·뼈·당근·컵케이크·버거·과자통)과 '+15' 배지는 넣지 않음.
  // 선반은 비워 두고, 실제로 만든 장난감만 아래 배치(placements)에서 올라감.
  void buildMiniGiftProps;

  // ===== 4. 중앙 다크 월넛 3D 액자 (사진 또는 실시간 동영상 텍스처) =====
  const frameW = 0.272;
  const frameH = 0.344;
  const frameY = 0.345;
  const frameZ = d * 0.5 - 0.022;
  const borderT = 0.022;
  const darkFrameMat = new T.MeshStandardMaterial({ color: 0x261d19, roughness: 0.42, metalness: 0.14 });

  // 액자 프레임 4변 + 뒷판
  addBox(frameW + borderT * 2, borderT, 0.032, 0, frameY + frameH * 0.5 + borderT * 0.5, frameZ, darkFrameMat);
  addBox(frameW + borderT * 2, borderT, 0.032, 0, frameY - frameH * 0.5 - borderT * 0.5, frameZ, darkFrameMat);
  addBox(borderT, frameH, 0.032, frameW * 0.5 + borderT * 0.5, frameY, frameZ, darkFrameMat);
  addBox(borderT, frameH, 0.032, -frameW * 0.5 - borderT * 0.5, frameY, frameZ, darkFrameMat);
  addBox(frameW + 0.008, frameH + 0.008, 0.012, 0, frameY, frameZ + 0.010, trimWoodMat);

  const photoMap = photo || createPlaceholderTexture('사진 · 동영상 미등록');
  const photoMesh = new T.Mesh(
    new T.PlaneGeometry(frameW, frameH),
    new T.MeshBasicMaterial({ map: photoMap, toneMapped: false, side: T.DoubleSide })
  );
  photoMesh.rotation.y = Math.PI;
  photoMesh.position.set(0, frameY, frameZ - 0.008);
  photoMesh.userData.action = 'photo';
  photoMesh.name = 'Cabinet center portrait or video';
  picks.push(photoMesh);
  root.add(photoMesh);

  // ===== 5. 중앙 기울어진 브러시드 골드 명패 & 하단 화이트 자리 명패 =====
  const m = data?.memorial || { name: '아이 이름', age: '' };
  const petName = String(m.name || '아이 이름').trim() || '아이 이름';
  const ageStr = m.age !== null && m.age !== undefined && m.age !== '' ? `${m.age}살` : '';

  const plaqueGroup = new T.Group();
  const goldMat = new T.MeshStandardMaterial({ color: 0xdfb868, roughness: 0.34, metalness: 0.58 });
  const plaqueBase = new T.Mesh(new T.BoxGeometry(0.336, 0.114, 0.014), goldMat);
  plaqueGroup.add(plaqueBase);

  const plaqueFace = new T.Mesh(
    new T.PlaneGeometry(0.324, 0.104),
    new T.MeshBasicMaterial({ map: createGoldPlaqueTexture(petName, ageStr), toneMapped: false })
  );
  plaqueFace.rotation.y = Math.PI;
  plaqueFace.position.z = -0.0076;
  plaqueGroup.add(plaqueFace);

  plaqueGroup.position.set(0, 0.086, -0.084);
  plaqueGroup.rotation.x = 0.24; // 위를 살짝 바라보며 카메라 정면 응시
  plaqueGroup.name = 'Tilted gold nameplate';
  root.add(plaqueGroup);

  // 바닥 앞면 화이트 자리 명패 (예: G01-W01-R2-C02 · 소망이의 자리) — 제단 앞턱 정면에 가림 없이 밀착 배치
  const shortSlot = slotId ? slotId.replace(/^T2-/, '') : '별빛 자리';
  const lipPlate = new T.Mesh(
    new T.BoxGeometry(0.44, 0.054, 0.012),
    new T.MeshStandardMaterial({ color: 0xfbf8f3, roughness: 0.32 })
  );
  lipPlate.position.set(0, -0.012, -d * 0.5 - 0.036);
  lipPlate.rotation.x = 0.06;
  root.add(lipPlate);

  const lipText = new T.Mesh(
    new T.PlaneGeometry(0.428, 0.048),
    new T.MeshBasicMaterial({ map: createLipLabelTexture(`${shortSlot} · ${petName}의 자리`), toneMapped: false })
  );
  lipText.rotation.y = Math.PI;
  lipText.rotation.x = -0.06;
  lipText.position.set(0, -0.012, -d * 0.5 - 0.043);
  root.add(lipText);

  // ===== 6. 좌측(+X) 화이트 도자기 꽃병 & 파스텔 부케 =====
  const decor = defaultNicheDecor(
    data || { memorial: m },
    decorForExpandedView(data?.decor || { vase: { on: true }, flowers: { on: true }, candle: { on: true } }, {
      nicheScale: k,
    })
  );
  const flowerMode =
    decor.flowers?.color === 'lavender'
      ? 'lavender'
      : decor.flowers?.color === 'white'
      ? 'white'
      : 'pastel';
  const vaseGroup = buildPastelBouquetVase(flowerMode);
  vaseGroup.position.set(0.242, 0.036, -0.072);
  root.add(vaseGroup);

  // ===== 7. 우측(-X) 따뜻한 3D 필러 촛불 + 일렁이는 불꽃 + 황금빛 후광 =====
  const candleGroup = new T.Group();
  candleGroup.position.set(-0.242, 0.036, -0.078);

  // 2026-12-14 초 실사화: 녹아 파인 윗면·흘러내린 촛농·그을린 심지의 왁스 초 + 눈물 모양 절차 불꽃(셰이더 깜빡임)
  //   + 불꽃 둘레 작은 글로우 + 받침 둘레 바닥 빛 웅덩이 (예전 큰 원형 후광 스프라이트는 없앰)
  const ck = candleKit(T);
  const saucer = new T.Mesh(
    new T.CylinderGeometry(0.038, 0.032, 0.008, 28),
    new T.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.22, metalness: 0.0 })
  );
  saucer.position.y = 0.004;
  candleGroup.add(saucer);
  const saucerRim = new T.Mesh(new T.TorusGeometry(0.036, 0.0022, 6, 28), saucer.material);
  saucerRim.rotation.x = Math.PI / 2;
  saucerRim.position.y = 0.0082;
  candleGroup.add(saucerRim);

  const waxMat = ck.patchWax(new T.MeshStandardMaterial({ color: 0xf6ead8, emissive: 0x3a2818, emissiveIntensity: 0.22, roughness: 0.5 }), { glow: 0.75, tint: 0xff9a48 });
  const candle = ck.makeCandle({ r: 0.025, h: 0.078, seed: 7, waxMaterial: waxMat, flameH: 0.03, flameW: 0.017, glowSize: 0.075, poolR: 0.12, poolGain: 0.2, drips: 3, melt: 0.09 });
  candle.position.y = 0.0082;
  candle.userData.candle.body.castShadow = true;
  candleGroup.add(candle);
  const { flame, pool: candlePool } = candle.userData.candle;
  if (candlePool) { candlePool.removeFromParent(); candlePool.position.set(0, 0.0012, 0); candleGroup.add(candlePool); }

  const candleLight = new T.PointLight(0xffcb78, 1.35, 0.95, 1.8);
  candleLight.position.set(0, 0.12, -0.02);
  candleGroup.add(candleLight);
  root.add(candleGroup);

  // ===== 8. 저장된 편지 노트(있을 경우 우측 뒤쪽에 단정하게 클릭 가능 배치) 및 사용자 3D 장난감 =====
  let letter = null;
  if (data?.canReadLetters && letterText(data)) {
    letter = createOpenLetter(data);
    letter.scale.setScalar(0.72);
    letter.position.set(0.152, 0.036, 0.032);
    root.add(letter);
    letter.traverse((o) => {
      if (o.isMesh) {
        o.userData.action = 'letter';
        picks.push(o);
      }
    });
  }

  for (const asset of assets) {
    const raw = models.get(asset.id);
    if (!raw) continue;
    const toy = asset.kind?.startsWith('tripo-')
      ? fitTripo(raw)
      : ['pepero', 'carrot'].includes(asset.kind)
      ? fitToy(raw)
      : raw;
    const p = asset.placement || { x: 0, z: 0, rotation: 0, scale: 0.8 };
    toy.position.set(
      Math.max(-0.22, Math.min(0.22, -(p.x || 0) * 0.65)),
      0.038,
      Math.max(-0.04, Math.min(0.10, (p.z || 0) * 0.55))
    );
    toy.rotation.y = Math.PI + ((p.rotation || 0) * Math.PI) / 180;
    toy.scale.setScalar(Math.min(0.75, p.scale || 0.65));
    toy.userData.action = 'toy';
    toy.userData.assetId = asset.id;
    toy.userData.toyName = asset.name || asset.toyName || '장난감';
    root.add(toy);
    toyRoots.push(toy);
    toy.traverse((o) => {
      if (o.isMesh) {
        o.userData.action = 'toy';
        picks.push(o);
      }
    });
  }

  function update(now = performance.now()) {
    const sec = now * 0.001;
    // 불꽃 모양·밝기 떨림은 셰이더(시간 하나)가 처리. 기존 촛불 라이트만 비슷한 리듬으로 살짝 떨림
    const flick = 0.93 + 0.045 * Math.sin(sec * 9.3) + 0.03 * Math.sin(sec * 23.1) + 0.02 * Math.sin(sec * 41.0);
    candleLight.intensity = 1.32 * flick;
    void flame;
  }

  return {
    root,
    picks,
    toyRoots,
    letter,
    photoMesh,
    dimensions: NICHE,
    update,
  };
}
