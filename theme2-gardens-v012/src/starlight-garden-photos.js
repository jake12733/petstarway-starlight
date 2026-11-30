/**
 * PetStarWay · 납골당(추모 정원) 상공 등록 동물 사진 반복 상승 3D 모션
 * - 각 정원(정원 01~10) 곡면 납골당 석재 벽면 위로, 해당 정원에 등록된 반려동물의 사진이
 *   별빛 원형 액자 + 이름표 형태로 부드럽게 반복 상승(Fade-in → 유영 → Fade-out → 순환)
 * - 실제 등록 자리(profile(slot.id))의 업로드 사진을 최우선으로 표시하고,
 *   등록/저장 이벤트 발생 시 자동으로 갱신
 */

import { toWorld } from './layout.js';
import { sourceSlot, gardenMatrix } from './world-scale.js';
import { SOMANG_SEAT_ID, drawCoverPhotoWithMotion } from './starlight-pet-albums.js';
import { getCurrentFloor, buildFloorGardenRisingRoster, getFloorHeroWallShowcase } from './starlight-floors.js';
import { t, trMap } from './starlight-i18n.js?v=20261130bd';
import { CORE_KO_MAP } from './starlight-core-i18n.js?v=20261130bd';

const FALLBACK_GARDEN_ROSTER = [
  [
    { name: '소망이', sub: '정원 01 · 벽 1 · 2단 2열 (말티즈)', src: 'assets/thumbs/somang-1.webp' },
    { name: '소망이', sub: '정원 01 · 가을 산책길 (말티즈)', src: 'assets/thumbs/somang-3.webp' },
    { name: '해피', sub: '정원 01 · 골든 리트리버', src: 'assets/thumbs/dog.webp' },
    { name: '나비', sub: '정원 01 · 코리안 숏헤어', src: 'assets/thumbs/sample-cat.webp' },
    { name: '몽실', sub: '정원 01 · 롭이어 토끼', src: 'assets/thumbs/rabbit.webp' },
  ],
  [
    { name: '보리', sub: '정원 02 · 말티즈', src: 'assets/thumbs/sample-dog.webp' },
    { name: '루나', sub: '정원 02 · 러시안 블루', src: 'assets/thumbs/cat.webp' },
    { name: '하늘', sub: '정원 02 · 앵무새', src: 'assets/thumbs/bird.webp' },
    { name: '콩이', sub: '정원 02 · 골든 리트리버', src: 'assets/thumbs/dog.webp' },
    { name: '모찌', sub: '정원 02 · 토끼', src: 'assets/thumbs/rabbit.webp' },
  ],
  [
    { name: '루비', sub: '정원 03 · 포메라니안', src: 'assets/thumbs/dog.webp' },
    { name: '치즈', sub: '정원 03 · 치즈 태비', src: 'assets/thumbs/sample-cat.webp' },
    { name: '레오', sub: '정원 03 · 레오파드 게코', src: 'assets/thumbs/reptile.webp' },
    { name: '구름', sub: '정원 03 · 비숑 프리제', src: 'assets/thumbs/sample-dog.webp' },
    { name: '토토', sub: '정원 03 · 토끼', src: 'assets/thumbs/rabbit.webp' },
  ],
  [
    { name: '코코', sub: '정원 04 · 코리안 숏헤어', src: 'assets/thumbs/cat.webp' },
    { name: '봄이', sub: '정원 04 · 앵무새', src: 'assets/thumbs/bird.webp' },
    { name: '사랑', sub: '정원 04 · 말티즈', src: 'assets/thumbs/sample-dog.webp' },
    { name: '단비', sub: '정원 04 · 거북이', src: 'assets/thumbs/turtle.webp' },
    { name: '솜이', sub: '정원 04 · 토끼', src: 'assets/thumbs/rabbit.webp' },
  ],
  [
    { name: '초코', sub: '정원 05 · 푸들', src: 'assets/thumbs/dog.webp' },
    { name: '미미', sub: '정원 05 · 고양이', src: 'assets/thumbs/sample-cat.webp' },
    { name: '두리', sub: '정원 05 · 거북이', src: 'assets/thumbs/turtle.webp' },
    { name: '피치', sub: '정원 05 · 앵무새', src: 'assets/thumbs/bird.webp' },
    { name: '유자', sub: '정원 05 · 게코', src: 'assets/thumbs/reptile.webp' },
  ],
  [
    { name: '마루', sub: '정원 06 · 시바견', src: 'assets/thumbs/sample-dog.webp' },
    { name: '달이', sub: '정원 06 · 고양이', src: 'assets/thumbs/cat.webp' },
    { name: '하양', sub: '정원 06 · 토끼', src: 'assets/thumbs/rabbit.webp' },
    { name: '꼬북', sub: '정원 06 · 거북이', src: 'assets/thumbs/turtle.webp' },
    { name: '초롱', sub: '정원 06 · 앵무새', src: 'assets/thumbs/bird.webp' },
  ],
  [
    { name: '별이', sub: '정원 07 · 요크셔테리어', src: 'assets/thumbs/dog.webp' },
    { name: '호두', sub: '정원 07 · 토끼', src: 'assets/thumbs/rabbit.webp' },
    { name: '깜이', sub: '정원 07 · 고양이', src: 'assets/thumbs/sample-cat.webp' },
    { name: '푸른', sub: '정원 07 · 앵무새', src: 'assets/thumbs/bird.webp' },
    { name: '아롱', sub: '정원 07 · 파충류', src: 'assets/thumbs/reptile.webp' },
  ],
  [
    { name: '두부', sub: '정원 08 · 비숑 프리제', src: 'assets/thumbs/sample-dog.webp' },
    { name: '뭉치', sub: '정원 08 · 토끼', src: 'assets/thumbs/rabbit.webp' },
    { name: '라떼', sub: '정원 08 · 고양이', src: 'assets/thumbs/cat.webp' },
    { name: '바다', sub: '정원 08 · 거북이', src: 'assets/thumbs/turtle.webp' },
    { name: '노을', sub: '정원 08 · 리트리버', src: 'assets/thumbs/dog.webp' },
  ],
  [
    { name: '몽이', sub: '정원 09 · 웰시코기', src: 'assets/thumbs/dog.webp' },
    { name: '설이', sub: '정원 09 · 토끼', src: 'assets/thumbs/rabbit.webp' },
    { name: '모모', sub: '정원 09 · 앵무새', src: 'assets/thumbs/bird.webp' },
    { name: '야옹', sub: '정원 09 · 고양이', src: 'assets/thumbs/sample-cat.webp' },
    { name: '별빛', sub: '정원 09 · 게코', src: 'assets/thumbs/reptile.webp' },
  ],
  [
    { name: '나비', sub: '정원 10 · 러시안 블루', src: 'assets/thumbs/cat.webp' },
    { name: '행복', sub: '정원 10 · 말티즈', src: 'assets/thumbs/sample-dog.webp' },
    { name: '솔이', sub: '정원 10 · 거북이', src: 'assets/thumbs/turtle.webp' },
    { name: '하트', sub: '정원 10 · 토끼', src: 'assets/thumbs/rabbit.webp' },
    { name: '토리', sub: '정원 10 · 앵무새', src: 'assets/thumbs/bird.webp' },
  ],
];

function drawMedallionCanvas(canvas, item, img) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = 148;
  const radius = 104;

  // 1. 부드러운 별빛 후광 (외곽 방사형 글로우)
  const aura = ctx.createRadialGradient(cx, cy, radius * 0.65, cx, cy, radius * 1.42);
  aura.addColorStop(0, 'rgba(255, 224, 178, 0.42)');
  aura.addColorStop(0.55, 'rgba(208, 174, 255, 0.22)');
  aura.addColorStop(1, 'rgba(208, 174, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.42, 0, Math.PI * 2);
  ctx.fill();

  // 2. 원형 반려동물 사진 (Cover Crop)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const side = Math.min(iw, ih);
    const sx = (iw - side) * 0.5;
    const sy = (ih - side) * 0.42;
    ctx.drawImage(img, sx, sy, side, side, cx - radius, cy - radius, radius * 2, radius * 2);
    // 은은한 따뜻한 비네팅
    const vig = ctx.createRadialGradient(cx, cy, radius * 0.62, cx, cy, radius);
    vig.addColorStop(0, 'rgba(255, 250, 240, 0)');
    vig.addColorStop(1, 'rgba(26, 20, 44, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    const bg = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    bg.addColorStop(0, '#3e3366');
    bg.addColorStop(1, '#785a9c');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = 'rgba(255, 244, 224, 0.9)';
    ctx.font = '700 54px "Pretendard", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐾', cx, cy);
  }
  ctx.restore();

  // 3. 이중 별빛 골드·진주 프레임 링
  const ringGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ringGrad.addColorStop(0, '#fff7df');
  ringGrad.addColorStop(0.45, '#f5c784');
  ringGrad.addColorStop(1, '#e8b6f2');
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 11, 0, Math.PI * 2);
  ctx.stroke();

  // 4. 반짝이는 십자별 포인트 2개
  const drawStar = (x, y, r) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
    ctx.restore();
  };
  drawStar(cx - radius * 0.86, cy - radius * 0.72, 14);
  drawStar(cx + radius * 0.9, cy - radius * 0.54, 10);

  // 5. 하단 유리 이름표 알약 (선명 고대비 타이포그래피)
  const pillW = 264;
  const pillH = 66;
  const pillX = (W - pillW) * 0.5;
  const pillY = 276;
  const r = 33;
  ctx.fillStyle = 'rgba(10, 14, 34, 0.92)';
  ctx.strokeStyle = 'rgba(255, 224, 162, 0.90)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pillX + r, pillY);
  ctx.lineTo(pillX + pillW - r, pillY);
  ctx.quadraticCurveTo(pillX + pillW, pillY, pillX + pillW, pillY + r);
  ctx.quadraticCurveTo(pillX + pillW, pillY + pillH, pillX + pillW - r, pillY + pillH);
  ctx.lineTo(pillX + r, pillY + pillH);
  ctx.quadraticCurveTo(pillX, pillY + pillH, pillX, pillY + r);
  ctx.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "Pretendard", "Malgun Gothic", sans-serif';
  ctx.fillText(`✦ ${item.name}`, cx, pillY + 23, pillW - 22);

  ctx.fillStyle = '#f2eaff';
  ctx.font = '700 14.5px "Pretendard", "Malgun Gothic", sans-serif';
  ctx.fillText(item.sub || trMap(CORE_KO_MAP, '별빛 추모 자리'), cx, pillY + 48, pillW - 26);
}

export function createColumbariumRisingPhotos({ T, scene, layout, groundAt, profile }) {
  const root = new T.Group();
  root.name = 'ColumbariumRisingPetPhotos';
  scene.add(root);

  const textureCache = new Map();
  const imageCache = new Map();

  function getOrCreateMedallionTexture(item) {
    const key = `${item.name}|${item.sub}|${item.src}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 320;
    cv.height = 368;
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.anisotropy = 4;
    drawMedallionCanvas(cv, item, null);
    tex.needsUpdate = true;
    textureCache.set(key, tex);

    if (item.src) {
      let img = imageCache.get(item.src);
      if (!img) {
        img = new Image();
        img.crossOrigin = 'anonymous';
        imageCache.set(item.src, img);
        img.src = item.src;
      }
      const repaint = () => {
        drawMedallionCanvas(cv, item, img);
        tex.needsUpdate = true;
      };
      if (img.complete && img.naturalWidth > 0) {
        repaint();
      } else {
        img.addEventListener('load', repaint, { once: true });
      }
    }
    return tex;
  }

  function buildRosterForGarden(garden) {
    const floor = getCurrentFloor();
    const realItems = [];
    if (typeof profile === 'function' && Array.isArray(layout?.slots)) {
      for (const slot of layout.slots) {
        if (slot.garden !== garden.index) continue;
        const rec = profile(slot.id);
        if (rec?.occupied && rec?.name && !rec?.redacted) {
          realItems.push({
            name: rec.name,
            sub: `${t('floorBtn', floor)} · ${t('signGarden', String(garden.index).padStart(2, '0'))} · ${slot.row}-${slot.col}`,
            src: rec.photo || (slot.col % 2 === 0 ? 'assets/sample-cat.jpg' : 'assets/sample-dog.jpg'),
          });
        }
      }
    }
    const floorRoster = buildFloorGardenRisingRoster(floor, garden.index, realItems);
    if (floorRoster.length >= 5) return floorRoster;
    const fallback = FALLBACK_GARDEN_ROSTER[(garden.index - 1) % FALLBACK_GARDEN_ROSTER.length] || FALLBACK_GARDEN_ROSTER[0];
    const merged = [...floorRoster];
    for (const f of fallback) {
      if (merged.length >= 5) break;
      if (!merged.some((m) => m.name === f.name)) merged.push(f);
    }
    return merged;
  }

  const c = layout?.config || { gardenRadius: 5.5, baseHeight: 0.45, tiers: 5, rowPitch: 0.56 };
  const wallTopHeight = (c.baseHeight || 0.45) + (c.tiers || 5) * (c.rowPitch || 0.56) - 0.18;
  const arcRadius = Math.max(3.6, (c.gardenRadius || 5.5) * 0.88);
  const RISE_HEIGHT = 4.4;
  const CYCLE_SECONDS = 11.5;

  const gardenClusters = [];
  for (const garden of layout?.gardens || []) {
    const roster = buildRosterForGarden(garden);
    const group = new T.Group();
    group.name = `RisingPhotos-${garden.id}`;
    root.add(group);

    const walls = garden.walls || [];
    const risers = [];
    const count = Math.min(5, Math.max(1, walls.length || 5));

    for (let i = 0; i < count; i++) {
      const wallAngle = walls[i]?.angle ?? ((i - 2) * 0.42);
      const localX = Math.sin(wallAngle) * arcRadius;
      const localZ = Math.cos(wallAngle) * arcRadius;
      const worldPt = toWorld(garden, localX, localZ);
      const baseGroundY = typeof groundAt === 'function' ? groundAt(worldPt.x, worldPt.z) : 0;

      // 곡면 벽면 접선 방향(부드러운 좌우 유영 벡터)
      const tanAngle = garden.angle + wallAngle + Math.PI * 0.5;
      const tanX = Math.sin(tanAngle);
      const tanZ = Math.cos(tanAngle);

      const item = roster[i % roster.length];
      const mat = new T.SpriteMaterial({
        map: getOrCreateMedallionTexture(item),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
      });
      const sprite = new T.Sprite(mat);
      sprite.scale.set(1.36, 1.56, 1);
      sprite.position.set(worldPt.x, baseGroundY + wallTopHeight, worldPt.z);
      group.add(sprite);

      risers.push({
        sprite,
        mat,
        baseX: worldPt.x,
        baseZ: worldPt.z,
        baseY: baseGroundY + wallTopHeight,
        tanX,
        tanZ,
        phase: (i / count + (garden.index * 0.13)) % 1,
        rosterIndex: i % roster.length,
        lastCycle: -1,
      });
    }

    gardenClusters.push({ garden, group, roster, risers });
  }

  // ===== 2. 납골당 벽면 실제 3D 추모칸 전시 ('소망이 · 말티즈' — 정원 01 · 벽 1 · 2단 2열) =====
  // 빈 회색 칸 대신 따뜻한 조명 배경 + 3D 액자(4장 자동 순환) + 기울어진 금빛 명패 + 꽃다발 + 촛불이 직접 표시됨
  let somangWallExhibit = null;
  function makeWarmGlowTex() {
    const cv = document.createElement('canvas');
    cv.width = 96;
    cv.height = 96;
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(48, 48, 2, 48, 48, 46);
    gr.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    gr.addColorStop(0.35, 'rgba(255, 204, 118, 0.55)');
    gr.addColorStop(1, 'rgba(255, 180, 90, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 96, 96);
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    return tx;
  }

  function paintGoldPlaqueCanvas(cv, title, sub) {
    const g = cv.getContext('2d');
    const bg = g.createLinearGradient(0, 0, cv.width, cv.height);
    bg.addColorStop(0, '#f9e6bf');
    bg.addColorStop(0.5, '#efd097');
    bg.addColorStop(1, '#e1b976');
    g.fillStyle = bg;
    g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(116, 74, 30, 0.72)';
    g.lineWidth = 8;
    g.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#1f1106';
    g.font = '800 68px "Gowun Batang", "Pretendard", serif';
    g.fillText(title, cv.width * 0.5, 74, cv.width - 56);
    g.fillStyle = '#3d220e';
    g.font = '800 35px "Pretendard", "Malgun Gothic", sans-serif';
    g.fillText(sub, cv.width * 0.5, 140, cv.width - 56);
  }

  function makeGoldPlaqueTex(title, sub) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 192;
    paintGoldPlaqueCanvas(cv, title, sub);
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    tx.generateMipmaps = true;
    tx.minFilter = T.LinearMipmapLinearFilter;
    tx.magFilter = T.LinearFilter;
    tx.anisotropy = 8;
    return { cv, tx };
  }

  function buildSomangWallShowcase() {
    const targetSlot = layout?.slotById?.get(SOMANG_SEAT_ID);
    const targetGarden = targetSlot ? layout.gardens?.[targetSlot.garden - 1] : null;
    if (!targetSlot || !targetGarden) return;

    const baseCfg = layout.config?.sourceGeometry || layout.config;
    const s = sourceSlot(targetSlot, layout.config);

    const gardenHolder = new T.Group();
    gardenHolder.name = 'SomangWallShowcaseGarden';
    gardenHolder.matrixAutoUpdate = false;
    gardenHolder.matrix.copy(gardenMatrix(targetGarden, layout.config));
    root.add(gardenHolder);

    const slotGroup = new T.Group();
    slotGroup.matrixAutoUpdate = false;
    const pose = new T.Matrix4().makeRotationY(s.angle);
    pose.setPosition(s.local.x, baseCfg.baseHeight + (s.row - 1) * baseCfg.rowPitch, s.local.z);
    slotGroup.matrix.copy(pose);
    gardenHolder.add(slotGroup);

    // 1) 따뜻한 아이보리 내부 조명 배경판 (어두운 회색 구멍 대신 포근한 추모칸 분위기)
    const backWall = new T.Mesh(
      new T.PlaneGeometry(0.51, 0.46),
      new T.MeshBasicMaterial({ color: 0xf4ede3, toneMapped: false })
    );
    backWall.rotation.y = Math.PI;
    backWall.position.set(0, 0.295, 0.312);
    slotGroup.add(backWall);

    // 2) 에스프레소 원목 3D 액자 + 소망이 4장 자동 순환 풀프레임 사진
    const frameW = 0.295;
    const frameH = 0.335;
    const frameMesh = new T.Mesh(
      new T.BoxGeometry(frameW, frameH, 0.024),
      new T.MeshStandardMaterial({ color: 0x3b2c25, roughness: 0.58 })
    );
    frameMesh.position.set(0.0, 0.315, 0.282);
    slotGroup.add(frameMesh);

    const photoCanvas = document.createElement('canvas');
    photoCanvas.width = 320;
    photoCanvas.height = 368;
    const photoCtx = photoCanvas.getContext('2d');
    photoCtx.fillStyle = '#efe7dc';
    photoCtx.fillRect(0, 0, 320, 368);
    const photoTex = new T.CanvasTexture(photoCanvas);
    photoTex.colorSpace = T.SRGBColorSpace;
    photoTex.anisotropy = 4;

    const heroInit = getFloorHeroWallShowcase(getCurrentFloor());
    const loadHeroImgs = (srcs) =>
      srcs.map((src) => {
        let im = imageCache.get(src);
        if (!im) {
          im = new Image();
          im.crossOrigin = 'anonymous';
          im.src = src;
          imageCache.set(src, im);
        }
        return im;
      });
    const photoImgs = loadHeroImgs(heroInit.photos);

    const photoPlane = new T.Mesh(
      new T.PlaneGeometry(frameW - 0.036, frameH - 0.038),
      new T.MeshBasicMaterial({ map: photoTex, toneMapped: false })
    );
    photoPlane.rotation.y = Math.PI;
    photoPlane.position.set(0.0, 0.315, 0.266);
    slotGroup.add(photoPlane);

    // 3) 선반 앞쪽 기울어진 샴페인 골드 명패 — 층별 대표 반려동물로 실시간 전환
    const { cv: plaqueCanvas, tx: tiltedPlaqueTex } = makeGoldPlaqueTex(heroInit.name, heroInit.sub);
    const plaqueGroup = new T.Group();
    const plaqueBody = new T.Mesh(
      new T.BoxGeometry(0.24, 0.082, 0.014),
      new T.MeshStandardMaterial({ color: 0xd9b070, roughness: 0.42 })
    );
    const plaqueFace = new T.Mesh(
      new T.PlaneGeometry(0.232, 0.076),
      new T.MeshBasicMaterial({ map: tiltedPlaqueTex, toneMapped: false })
    );
    plaqueFace.rotation.y = Math.PI;
    plaqueFace.position.z = -0.008;
    plaqueGroup.add(plaqueBody, plaqueFace);
    plaqueGroup.position.set(0.0, 0.088, 0.05);
    plaqueGroup.rotation.x = 0.56;
    slotGroup.add(plaqueGroup);

    // 앞쪽 석재 턱 명패도 선명하게 표시
    const lipPlaque = new T.Mesh(
      new T.PlaneGeometry(0.184, 0.025),
      new T.MeshBasicMaterial({ map: tiltedPlaqueTex, toneMapped: false })
    );
    lipPlaque.rotation.y = Math.PI;
    lipPlaque.position.set(0, 0.026, -0.415);
    slotGroup.add(lipPlaque);

    // 4) 좌측(+X) 미니 꽃다발 & 도자기 화병
    const vaseGrp = new T.Group();
    const vaseMesh = new T.Mesh(
      new T.CylinderGeometry(0.026, 0.018, 0.068, 12),
      new T.MeshStandardMaterial({ color: 0xebd9be, roughness: 0.55 })
    );
    vaseMesh.position.y = 0.034;
    vaseGrp.add(vaseMesh);
    const stemMat = new T.MeshStandardMaterial({ color: 0x4b7746, roughness: 0.8 });
    const petalColors = [0xffb7d1, 0xfff4e6, 0xe0b8ff, 0xffd0df, 0xfff8f0];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const st = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.055, 6), stemMat);
      st.position.set(Math.cos(a) * 0.012, 0.078, Math.sin(a) * 0.012);
      st.rotation.z = -Math.cos(a) * 0.28;
      st.rotation.x = Math.sin(a) * 0.28;
      vaseGrp.add(st);
      const fl = new T.Mesh(
        new T.SphereGeometry(0.016, 10, 8),
        new T.MeshStandardMaterial({ color: petalColors[i], roughness: 0.65, emissive: petalColors[i], emissiveIntensity: 0.14 })
      );
      fl.position.set(Math.cos(a) * 0.022, 0.106 + (i % 2) * 0.012, Math.sin(a) * 0.022);
      vaseGrp.add(fl);
    }
    vaseGrp.position.set(0.182, 0.048, 0.07);
    slotGroup.add(vaseGrp);

    // 5) 우측(-X) 반짝이는 3D 티라이트 촛불 + 따뜻한 후광
    const candleGrp = new T.Group();
    const cup = new T.Mesh(
      new T.CylinderGeometry(0.026, 0.024, 0.028, 14),
      new T.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.45 })
    );
    cup.position.y = 0.014;
    candleGrp.add(cup);
    const flame = new T.Mesh(
      new T.ConeGeometry(0.01, 0.032, 10),
      new T.MeshBasicMaterial({ color: 0xffe48c, toneMapped: false })
    );
    flame.position.y = 0.042;
    candleGrp.add(flame);
    const glowSp = new T.Sprite(
      new T.SpriteMaterial({
        map: makeWarmGlowTex(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    glowSp.scale.set(0.16, 0.16, 1);
    glowSp.position.y = 0.048;
    candleGrp.add(glowSp);
    candleGrp.position.set(-0.178, 0.048, 0.02);
    slotGroup.add(candleGrp);

    somangWallExhibit = {
      garden: targetGarden,
      photoCanvas,
      photoCtx,
      photoTex,
      photoImgs,
      loadHeroImgs,
      plaqueCanvas,
      plaqueTex: tiltedPlaqueTex,
      flame,
      glowSp,
      lastPaintAt: -999,
    };
  }

  buildSomangWallShowcase();

  function refreshRosters() {
    for (const cluster of gardenClusters) {
      cluster.roster = buildRosterForGarden(cluster.garden);
      cluster.risers.forEach((r, idx) => {
        const item = cluster.roster[idx % cluster.roster.length];
        r.rosterIndex = idx % cluster.roster.length;
        r.mat.map = getOrCreateMedallionTexture(item);
        r.mat.needsUpdate = true;
      });
    }
    if (somangWallExhibit) {
      const hero = getFloorHeroWallShowcase(getCurrentFloor());
      somangWallExhibit.photoImgs = somangWallExhibit.loadHeroImgs(hero.photos);
      paintGoldPlaqueCanvas(somangWallExhibit.plaqueCanvas, hero.name, hero.sub);
      somangWallExhibit.plaqueTex.needsUpdate = true;
      somangWallExhibit.lastPaintAt = -999;
    }
  }

  window.addEventListener('petstarway-occupancy', refreshRosters);
  window.addEventListener('petstarway-space-saved', refreshRosters);
  window.addEventListener('petstarway-account-ready', refreshRosters);
  window.addEventListener('petstarway-floor-change', refreshRosters);

  function update(dt, now, cameraPos) {
    const t = (now || performance.now()) * 0.001;
    const cx = cameraPos?.x ?? 0;
    const cz = cameraPos?.z ?? 0;

    for (const cluster of gardenClusters) {
      const dist = Math.hypot(cluster.garden.x - cx, cluster.garden.z - cz);
      const active = dist < 38;
      cluster.group.visible = active;
      if (!active) continue;

      const roster = cluster.roster;
      for (const r of cluster.risers) {
        const rawProgress = t / CYCLE_SECONDS + r.phase;
        const cycleNum = Math.floor(rawProgress);
        const u = rawProgress - cycleNum;

        if (r.lastCycle !== -1 && cycleNum !== r.lastCycle && roster.length > 1) {
          r.rosterIndex = (r.rosterIndex + cluster.risers.length) % roster.length;
          const nextItem = roster[r.rosterIndex];
          r.mat.map = getOrCreateMedallionTexture(nextItem);
          r.mat.needsUpdate = true;
        }
        r.lastCycle = cycleNum;

        // 부드러운 상승 곡선 + 은은한 좌우 유영
        const eased = 1 - Math.pow(1 - u, 1.32);
        const sway = Math.sin(t * 1.15 + r.phase * Math.PI * 2) * 0.28;
        r.sprite.position.set(
          r.baseX + r.tanX * sway,
          r.baseY + eased * RISE_HEIGHT,
          r.baseZ + r.tanZ * sway
        );

        // Fade-in (0~0.16) → 발광 유지 → Fade-out (0.74~1.0)
        const fadeIn = Math.min(1, u / 0.16);
        const fadeOut = u > 0.74 ? Math.max(0, (1 - u) / 0.26) : 1;
        r.mat.opacity = 0.94 * fadeIn * fadeOut;

        // 부드러운 크기 숨쉬기
        const pulse = 0.92 + Math.sin(u * Math.PI) * 0.14;
        r.sprite.scale.set(1.36 * pulse, 1.56 * pulse, 1);
      }
    }

    // 소망이 벽면 3D 추모칸 촛불 일렁임 & 4장 사진 크로스페이드 갱신
    if (somangWallExhibit) {
      const dist = Math.hypot(somangWallExhibit.garden.x - cx, somangWallExhibit.garden.z - cz);
      if (dist < 18) {
        const flick = 0.9 + Math.sin(t * 10.5) * 0.14;
        somangWallExhibit.flame.scale.set(1, flick, 1);
        somangWallExhibit.glowSp.scale.setScalar(0.155 + Math.sin(t * 8.2) * 0.018);

        const perSlide = 4.0;
        const fadeDur = 0.8;
        const loop = (t / perSlide) % somangWallExhibit.photoImgs.length;
        const idx = Math.floor(loop);
        const local = (loop - idx) * perSlide;
        const interval = local > perSlide - fadeDur ? 120 : 480;

        if ((now || performance.now()) - somangWallExhibit.lastPaintAt > interval) {
          somangWallExhibit.lastPaintAt = now || performance.now();
          const { photoCanvas, photoCtx, photoTex, photoImgs } = somangWallExhibit;
          const W = photoCanvas.width;
          const H = photoCanvas.height;
          const nextIdx = (idx + 1) % photoImgs.length;
          const curImg = photoImgs[idx];
          const nextImg = photoImgs[nextIdx];
          if (curImg && curImg.complete && curImg.naturalWidth > 0) {
            drawCoverPhotoWithMotion(photoCtx, curImg, W, H, { zoom: 1.0 + (local / perSlide) * 0.06, alpha: 1 });
            if (local > perSlide - fadeDur && nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
              const f = Math.max(0, Math.min(1, (local - (perSlide - fadeDur)) / fadeDur));
              drawCoverPhotoWithMotion(photoCtx, nextImg, W, H, { zoom: 1.0, alpha: f * f * (3 - 2 * f) });
            }
            photoTex.needsUpdate = true;
          }
        }
      }
    }
  }

  return { update, refreshRosters, root };
}
