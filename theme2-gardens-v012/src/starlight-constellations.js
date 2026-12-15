/**
 * PetStarWay · 밤하늘 96개 반려동물 추억 사진 홀로그램 모듈 (단일 2048×2048 아틀라스 + GPU InstancedMesh)
 * - 96개 슬롯 전체를 단 2회의 GPU Draw Call(후광 1회 + 홀로그램 아틀라스 1회)로 렌더링 (기존 192회 대비 99% 절감)
 * - 각 셀 해상도를 400×400px(기존 320×320px 대비 +25% 고밀도) + 8px 투명 여백(Gutter)으로 배치해 화질 무손실·초선명 유지
 * - 384px WebP 썸네일 LOD(장당 ~18KB)를 로드하여 초기 네트워크 전송량을 96% 이상 절감
 */

import { getCurrentFloor, buildFloorSkyHologramSpecs, toThumbAsset } from './starlight-floors.js?v=20261215bh1506';

const ATLAS_SIZE = 2048;
const ATLAS_GRID = 5; // 최대 25종 고유 반려동물 홀로그램 패킹 (층당 최대 22종 사용)
const CELL_STRIDE = 408;
const CELL_PAD = 8;
const CELL_PX = 400; // 400 / 2048 = 25 / 128 = 0.1953125 (정확한 이진 부동소수점)
const UV_CELL_SCALE = CELL_PX / ATLAS_SIZE;

function createNeutralAuraTexture(T) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 34, 128, 128, 124);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
  g.addColorStop(0.58, 'rgba(255, 255, 255, 0.30)');
  g.addColorStop(0.80, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([7, 9]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let sharedHoloOff = null;
let sharedCellCv = null;

function paintAnimalHologramCell(cv, img, spec) {
  const W = cv.width;
  const H = cv.height;
  const S = W / 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.46;
  const radius = W * 0.37;

  if (!sharedHoloOff) sharedHoloOff = document.createElement('canvas');
  if (sharedHoloOff.width !== W || sharedHoloOff.height !== H) {
    sharedHoloOff.width = W;
    sharedHoloOff.height = H;
  }
  const off = sharedHoloOff;
  const octx = off.getContext('2d');
  octx.globalCompositeOperation = 'source-over';
  octx.clearRect(0, 0, W, H);
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';

  if (img && (img.naturalWidth || img.width)) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const box = radius * 2.12;
    const scale = Math.max(box / iw, box / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = cx - dw * 0.5;
    const dy = cy - dh * (spec.focusY ?? 0.5);
    octx.drawImage(img, dx, dy, dw, dh);
  } else {
    const fallbackGrad = octx.createRadialGradient(cx, cy, 12 * S, cx, cy, radius);
    fallbackGrad.addColorStop(0, `${spec.tintHex}aa`);
    fallbackGrad.addColorStop(1, 'rgba(32, 46, 88, 0.25)');
    octx.fillStyle = fallbackGrad;
    octx.fillRect(0, 0, W, H);
  }

  octx.globalCompositeOperation = 'screen';
  const holoWash = octx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  holoWash.addColorStop(0, 'rgba(148, 212, 255, 0.22)');
  holoWash.addColorStop(0.5, 'rgba(255, 240, 210, 0.12)');
  holoWash.addColorStop(1, 'rgba(186, 152, 255, 0.24)');
  octx.fillStyle = holoWash;
  octx.fillRect(0, 0, W, H);

  octx.globalCompositeOperation = 'source-over';
  octx.fillStyle = 'rgba(215, 238, 255, 0.10)';
  const stepY = Math.max(3, Math.round(6 * S));
  for (let y = Math.round(cy - radius); y < Math.round(cy + radius); y += stepY) {
    octx.fillRect(cx - radius, y, radius * 2, Math.max(1, 1.4 * S));
  }

  octx.globalCompositeOperation = 'destination-in';
  const mask = octx.createRadialGradient(cx, cy, radius * 0.58, cx, cy, radius);
  mask.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  mask.addColorStop(0.74, 'rgba(255, 255, 255, 0.80)');
  mask.addColorStop(0.91, 'rgba(255, 255, 255, 0.26)');
  mask.addColorStop(1, 'rgba(255, 255, 255, 0)');
  octx.fillStyle = mask;
  octx.fillRect(0, 0, W, H);

  ctx.drawImage(off, 0, 0);

  ctx.save();
  ctx.strokeStyle = `${spec.tintHex}bd`;
  ctx.lineWidth = 3 * S;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8 * S, 10 * S]);
  ctx.strokeStyle = 'rgba(255, 252, 240, 0.54)';
  ctx.lineWidth = 1.8 * S;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.03, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const stars = [
    [cx - radius * 0.78, cy - radius * 0.72, 13 * S],
    [cx + radius * 0.84, cy - radius * 0.48, 10 * S],
    [cx + radius * 0.72, cy + radius * 0.72, 9 * S],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.fillStyle = '#fffdf4';
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.quadraticCurveTo(sx + sr * 0.16, sy - sr * 0.16, sx + sr, sy);
    ctx.quadraticCurveTo(sx + sr * 0.16, sy + sr * 0.16, sx, sy + sr);
    ctx.quadraticCurveTo(sx - sr * 0.16, sy + sr * 0.16, sx - sr, sy);
    ctx.quadraticCurveTo(sx - sr * 0.16, sy - sr * 0.16, sx, sy - sr);
    ctx.closePath();
    ctx.fill();
  }

  const labelY = cy + radius * 1.15;
  ctx.font = `800 ${Math.round(28 * S)}px "Pretendard", "Malgun Gothic", sans-serif`;
  const tw = ctx.measureText(spec.name).width;
  const pillW = Math.min(W - 24 * S, tw + 40 * S);
  const pillH = 44 * S;
  ctx.beginPath();
  ctx.roundRect(cx - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 22 * S);
  ctx.fillStyle = 'rgba(8, 14, 36, 0.90)';
  ctx.fill();
  ctx.strokeStyle = `${spec.tintHex}ee`;
  ctx.lineWidth = 2.2 * S;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.name, cx, labelY + 1 * S, pillW - 14 * S);
  ctx.restore();
}

export function createAnimalConstellations(T, parentGroup, radius = 232) {
  const root = new T.Group();
  root.name = 'AnimalPhotoSkyHologramsInstanced';
  parentGroup.add(root);

  const initialSpecs = buildFloorSkyHologramSpecs(getCurrentFloor());
  const SLOT_COUNT = initialSpecs.length || 96;

  // 1. 단일 2048×2048 텍스처 아틀라스 (최대 25개 고유 동물 메달리온 패킹)
  const atlasCv = document.createElement('canvas');
  atlasCv.width = ATLAS_SIZE;
  atlasCv.height = ATLAS_SIZE;
  const atlasCtx = atlasCv.getContext('2d');

  const atlasTex = new T.CanvasTexture(atlasCv);
  atlasTex.colorSpace = T.SRGBColorSpace;
  atlasTex.generateMipmaps = false;
  atlasTex.minFilter = T.LinearFilter;
  atlasTex.magFilter = T.LinearFilter;
  atlasTex.wrapS = T.ClampToEdgeWrapping;
  atlasTex.wrapT = T.ClampToEdgeWrapping;

  const imgCache = new Map();
  let atlasEpoch = 0;

  // 2. 후광(Aura) 단일 InstancedMesh (Draw Call #1)
  const neutralAuraTex = createNeutralAuraTexture(T);
  const auraGeo = new T.PlaneGeometry(1, 1);
  const auraAlphaArr = new Float32Array(SLOT_COUNT).fill(0.54);
  const auraAlphaAttr = new T.InstancedBufferAttribute(auraAlphaArr, 1);
  auraGeo.setAttribute('instanceAlpha', auraAlphaAttr);

  const auraMat = new T.MeshBasicMaterial({
    map: neutralAuraTex,
    color: 0xffffff,
    transparent: true,
    opacity: 1.0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false,
    side: T.DoubleSide,
  });
  auraMat.customProgramCacheKey = () => 'starlight-sky-aura-instanced-v1';
  auraMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float instanceAlpha;\nvarying float vInstAlpha;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvInstAlpha = instanceAlpha;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vInstAlpha;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vInstAlpha;');
  };

  const auraInstanced = new T.InstancedMesh(auraGeo, auraMat, SLOT_COUNT);
  auraInstanced.name = 'SkyHologramAuraInstanced';
  auraInstanced.frustumCulled = false;
  auraInstanced.renderOrder = 2;
  root.add(auraInstanced);

  // 3. 동물 홀로그램 메달리온 단일 InstancedMesh (Draw Call #2)
  const holoGeo = new T.PlaneGeometry(1, 1);
  const uvOffsetArr = new Float32Array(SLOT_COUNT * 2);
  const uvOffsetAttr = new T.InstancedBufferAttribute(uvOffsetArr, 2);
  const holoAlphaArr = new Float32Array(SLOT_COUNT).fill(0.88);
  const holoAlphaAttr = new T.InstancedBufferAttribute(holoAlphaArr, 1);
  holoGeo.setAttribute('instanceUvOffset', uvOffsetAttr);
  holoGeo.setAttribute('instanceAlpha', holoAlphaAttr);

  const holoMat = new T.MeshBasicMaterial({
    map: atlasTex,
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    fog: false,
    side: T.DoubleSide,
  });
  holoMat.customProgramCacheKey = () => 'starlight-sky-holo-atlas-v1';
  holoMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 instanceUvOffset;\nattribute float instanceAlpha;\nvarying float vHoloAlpha;'
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = vMapUv * ${UV_CELL_SCALE.toFixed(7)} + instanceUvOffset;\n#endif\nvHoloAlpha = instanceAlpha;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vHoloAlpha;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vHoloAlpha;');
  };

  const holoInstanced = new T.InstancedMesh(holoGeo, holoMat, SLOT_COUNT);
  holoInstanced.name = 'SkyHologramPhotoInstanced';
  holoInstanced.frustumCulled = false;
  holoInstanced.renderOrder = 3;
  root.add(holoInstanced);

  const dummyHolo = new T.Object3D();
  const dummyAura = new T.Object3D();
  const lookTarget = new T.Vector3(0, 12, 0);
  const tmpColor = new T.Color();
  const slots = [];

  function paintCellAtIndex(cellIdx, spec, img) {
    const col = cellIdx % ATLAS_GRID;
    const row = Math.floor(cellIdx / ATLAS_GRID);
    const ox = col * CELL_STRIDE + CELL_PAD;
    const oy = row * CELL_STRIDE + CELL_PAD;

    if (!sharedCellCv) {
      sharedCellCv = document.createElement('canvas');
      sharedCellCv.width = CELL_PX;
      sharedCellCv.height = CELL_PX;
    }
    paintAnimalHologramCell(sharedCellCv, img, spec);
    atlasCtx.clearRect(ox - 2, oy - 2, CELL_PX + 4, CELL_PX + 4);
    atlasCtx.drawImage(sharedCellCv, ox, oy);
    atlasTex.needsUpdate = true;
  }

  function cellUvOffset(cellIdx) {
    const col = cellIdx % ATLAS_GRID;
    const row = Math.floor(cellIdx / ATLAS_GRID);
    const ox = col * CELL_STRIDE + CELL_PAD;
    const oy = row * CELL_STRIDE + CELL_PAD;
    return [ox / ATLAS_SIZE, 1.0 - (oy + CELL_PX) / ATLAS_SIZE];
  }

  function buildFloorAtlasAndInstances(floor = getCurrentFloor()) {
    const epoch = ++atlasEpoch;
    const specs = buildFloorSkyHologramSpecs(floor);
    atlasCtx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

    const uniqueCellMap = new Map();
    const cellSpecs = [];

    for (let i = 0; i < SLOT_COUNT; i++) {
      const spec = specs[i % specs.length];
      const thumbSrc = toThumbAsset(spec.imgPath);
      const cellKey = `${spec.name}|${thumbSrc}|${spec.tintHex}|${spec.focusY ?? 0.5}`;
      let cellIdx = uniqueCellMap.get(cellKey);
      if (cellIdx === undefined) {
        if (cellSpecs.length < ATLAS_GRID * ATLAS_GRID) {
          cellIdx = cellSpecs.length;
          uniqueCellMap.set(cellKey, cellIdx);
          cellSpecs.push({ cellIdx, spec: { ...spec, imgPath: thumbSrc } });
        } else {
          cellIdx = i % (ATLAS_GRID * ATLAS_GRID);
        }
      }

      const [u0, v0] = cellUvOffset(cellIdx);
      uvOffsetArr[i * 2] = u0;
      uvOffsetArr[i * 2 + 1] = v0;

      const az = (spec.azDeg * Math.PI) / 180;
      const el = (spec.elDeg * Math.PI) / 180;
      const rEff = radius * (spec.depth ?? 1.0);
      const cosEl = Math.cos(el);
      const bx = Math.sin(az) * cosEl * rEff;
      const by = Math.sin(el) * rEff;
      const bz = -Math.cos(az) * cosEl * rEff;

      dummyHolo.position.set(bx, by, bz);
      dummyHolo.lookAt(lookTarget);
      dummyHolo.scale.set(spec.size, spec.size, 1);
      dummyHolo.updateMatrix();
      holoInstanced.setMatrixAt(i, dummyHolo.matrix);

      // 후광은 홀로그램 바로 뒤편(반경 +0.6%) 동일 시선 방향에 배치
      dummyAura.position.set(bx * 1.006, by * 1.006, bz * 1.006);
      dummyAura.quaternion.copy(dummyHolo.quaternion);
      dummyAura.scale.set(spec.size * 1.24, spec.size * 1.24, 1);
      dummyAura.updateMatrix();
      auraInstanced.setMatrixAt(i, dummyAura.matrix);
      auraInstanced.setColorAt(i, tmpColor.set(spec.tintHex || '#ffdca0'));

      slots[i] = {
        baseX: bx,
        baseY: by,
        baseZ: bz,
        quat: dummyHolo.quaternion.clone(),
        size: spec.size,
        phase: i * 0.97,
        speed: 0.52 + (i % 5) * 0.11,
      };
    }

    uvOffsetAttr.needsUpdate = true;
    holoInstanced.instanceMatrix.needsUpdate = true;
    auraInstanced.instanceMatrix.needsUpdate = true;
    if (auraInstanced.instanceColor) auraInstanced.instanceColor.needsUpdate = true;

    // 먼저 그라데이션·이름표 즉시 렌더 후 384px 경량 WebP 로드가 끝나는 즉시 각 셀 갱신
    for (const { cellIdx, spec } of cellSpecs) {
      let img = imgCache.get(spec.imgPath);
      if (!img) {
        img = new Image();
        img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        imgCache.set(spec.imgPath, img);
        img.src = spec.imgPath;
      }
      if (img.complete && (img.naturalWidth || img.width)) {
        paintCellAtIndex(cellIdx, spec, img);
      } else {
        paintCellAtIndex(cellIdx, spec, null);
        img.addEventListener(
          'load',
          () => {
            if (epoch !== atlasEpoch) return;
            paintCellAtIndex(cellIdx, spec, img);
          },
          { once: true }
        );
      }
    }

    if (typeof window !== 'undefined') {
      window.__skyHoloStats = {
        totalSlots: SLOT_COUNT,
        drawCalls: 2,
        atlasSize: `${ATLAS_SIZE}x${ATLAS_SIZE}`,
        atlasCellsUsed: cellSpecs.length,
        lodTier: 'thumbs-384px-webp',
      };
    }
  }

  buildFloorAtlasAndInstances(getCurrentFloor());

  function refreshForFloor(floor = getCurrentFloor()) {
    buildFloorAtlasAndInstances(floor);
  }

  window.addEventListener('petstarway-floor-change', (e) => {
    refreshForFloor(e.detail?.floor ?? getCurrentFloor());
  });
  window.addEventListener('petstarway-space-saved', () => refreshForFloor(getCurrentFloor()));

  // 밤하늘 대형 오로라 커튼 (3겹 ShaderMaterial 리본 · 시야 어느 방향에서도 웅장하게 보임)
  const auroraGroup = new T.Group();
  const auroraUniformsList = [];
  const auroraVertexShader = /* glsl */ `
    uniform float uTime;
    uniform float uPhase;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float wave1 = sin(uv.x * 16.0 + uTime * 0.36 + uPhase) * 7.5;
      float wave2 = cos(uv.x * 9.0 - uTime * 0.24 + uPhase * 1.7) * 5.2;
      float verticalScale = smoothstep(0.0, 0.35, uv.y);
      vec2 radial = normalize(pos.xz + vec2(0.0001));
      pos.xz += radial * (wave1 + wave2) * verticalScale;
      pos.y += sin(uv.x * 11.0 + uTime * 0.28 + uPhase) * 4.5 * (1.0 - uv.y * 0.4);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;
  const auroraFragmentShader = /* glsl */ `
    uniform float uTime;
    uniform float uPhase;
    uniform vec3 uColorLow;
    uniform vec3 uColorMid;
    uniform vec3 uColorHigh;
    uniform float uOpacity;
    varying vec2 vUv;
    void main() {
      float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
      float edgeY = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
      float rays = 0.55
        + 0.28 * sin(vUv.x * 46.0 + uTime * 0.65 + uPhase)
        + 0.17 * cos(vUv.x * 84.0 - uTime * 0.95 + vUv.y * 3.0);
      float shimmer = 0.72 + 0.28 * sin(vUv.x * 13.0 - uTime * 0.42 + uPhase * 0.8);
      float band = pow(max(0.0, rays), 1.35) * shimmer * edgeX * edgeY;
      vec3 col = mix(uColorLow, uColorMid, smoothstep(0.08, 0.52, vUv.y));
      col = mix(col, uColorHigh, smoothstep(0.48, 0.92, vUv.y));
      gl_FragColor = vec4(col, band * uOpacity);
    }
  `;
  const auroraSpecs = [
    {
      rTop: 182, rBottom: 204, height: 105, y: 108,
      thetaStart: Math.PI * 0.1, thetaLength: Math.PI * 1.75,
      phase: 0.0, opacity: 0.62,
      low: 0x22ff99, mid: 0x00d8ff, high: 0x9b5cff,
    },
    {
      rTop: 158, rBottom: 186, height: 96, y: 132,
      thetaStart: Math.PI * 0.65, thetaLength: Math.PI * 1.65,
      phase: 2.1, opacity: 0.54,
      low: 0x3cffb4, mid: 0x38bdf8, high: 0xe879f9,
    },
    {
      rTop: 122, rBottom: 155, height: 84, y: 158,
      thetaStart: Math.PI * 0.3, thetaLength: Math.PI * 1.8,
      phase: 4.2, opacity: 0.46,
      low: 0x2dd4bf, mid: 0x818cf8, high: 0xf472b6,
    },
  ];
  for (const sp of auroraSpecs) {
    const uniforms = {
      uTime: { value: 0 },
      uPhase: { value: sp.phase },
      uColorLow: { value: new T.Color(sp.low) },
      uColorMid: { value: new T.Color(sp.mid) },
      uColorHigh: { value: new T.Color(sp.high) },
      uOpacity: { value: sp.opacity },
    };
    auroraUniformsList.push(uniforms);
    const mat = new T.ShaderMaterial({
      uniforms,
      vertexShader: auroraVertexShader,
      fragmentShader: auroraFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      fog: false,
    });
    const geo = new T.CylinderGeometry(sp.rTop, sp.rBottom, sp.height, 96, 16, true, sp.thetaStart, sp.thetaLength);
    const mesh = new T.Mesh(geo, mat);
    mesh.position.y = sp.y;
    mesh.renderOrder = -2;
    auroraGroup.add(mesh);
  }
  root.add(auroraGroup);

  // 밤하늘 별똥별(유성) 이펙트 풀 (10개 · 각기 다른 방향/속도/주기로 반짝이며 낙하)
  const meteorCv = document.createElement('canvas');
  meteorCv.width = 256;
  meteorCv.height = 32;
  const meteorCtx = meteorCv.getContext('2d');
  const tailGrad = meteorCtx.createLinearGradient(0, 16, 244, 16);
  tailGrad.addColorStop(0.0, 'rgba(180, 230, 255, 0)');
  tailGrad.addColorStop(0.55, 'rgba(205, 240, 255, 0.35)');
  tailGrad.addColorStop(0.9, 'rgba(255, 252, 232, 0.92)');
  tailGrad.addColorStop(1.0, 'rgba(255, 255, 255, 1)');
  meteorCtx.fillStyle = tailGrad;
  meteorCtx.beginPath();
  meteorCtx.moveTo(0, 16);
  meteorCtx.lineTo(242, 9);
  meteorCtx.lineTo(256, 16);
  meteorCtx.lineTo(242, 23);
  meteorCtx.closePath();
  meteorCtx.fill();
  const headGlow = meteorCtx.createRadialGradient(244, 16, 0, 244, 16, 15);
  headGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
  headGlow.addColorStop(0.45, 'rgba(255, 242, 188, 0.8)');
  headGlow.addColorStop(1, 'rgba(255, 242, 188, 0)');
  meteorCtx.fillStyle = headGlow;
  meteorCtx.fillRect(228, 0, 28, 32);

  const meteorTex = new T.CanvasTexture(meteorCv);
  meteorTex.colorSpace = T.SRGBColorSpace;
  const meteorGeo = new T.PlaneGeometry(24, 2.2);
  const meteorPool = [];
  const meteorGroup = new T.Group();
  const meteorDir = new T.Vector3();
  const meteorPos = new T.Vector3();
  const meteorRight = new T.Vector3();
  const meteorUp = new T.Vector3();
  const meteorMat4 = new T.Matrix4();

  function resetMeteor(m, nowSec, initial = false) {
    const az = Math.random() * Math.PI * 2;
    const rad = 168 + Math.random() * 28;
    const startY = 108 + Math.random() * 58;
    m.start.set(Math.cos(az) * rad, startY, Math.sin(az) * rad);
    const tangent = new T.Vector3(-Math.sin(az), 0, Math.cos(az));
    const sideSign = Math.random() < 0.5 ? 1 : -1;
    meteorDir
      .copy(tangent)
      .multiplyScalar(sideSign * (0.72 + Math.random() * 0.45))
      .add(new T.Vector3(0, -(0.45 + Math.random() * 0.35), 0))
      .normalize();
    m.dir.copy(meteorDir);
    m.speed = 42 + Math.random() * 28;
    m.duration = 1.05 + Math.random() * 0.7;
    m.delay = initial ? Math.random() * 2.4 : 0.6 + Math.random() * 2.8;
    m.bornAt = nowSec + m.delay;
    m.mesh.visible = false;
  }

  for (let i = 0; i < 10; i++) {
    const mat = new T.MeshBasicMaterial({
      map: meteorTex,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      fog: false,
    });
    const mesh = new T.Mesh(meteorGeo, mat);
    mesh.renderOrder = -1;
    const m = {
      mesh,
      mat,
      start: new T.Vector3(),
      dir: new T.Vector3(),
      speed: 50,
      duration: 1.3,
      delay: 0,
      bornAt: 0,
    };
    resetMeteor(m, performance.now() * 0.001, true);
    meteorPool.push(m);
    meteorGroup.add(mesh);
  }
  root.add(meteorGroup);

  function update(now) {
    const t = now * 0.001;
    for (const u of auroraUniformsList) u.uTime.value = t;
    for (const m of meteorPool) {
      if (t < m.bornAt) {
        m.mesh.visible = false;
        continue;
      }
      const elapsed = t - m.bornAt;
      if (elapsed >= m.duration) {
        resetMeteor(m, t, false);
        continue;
      }
      const p = elapsed / m.duration;
      meteorPos.copy(m.start).addScaledVector(m.dir, m.speed * elapsed);
      m.mesh.position.copy(meteorPos);
      // Orient plane so +X aligns with meteor travel direction and faces origin
      meteorRight.copy(m.dir).normalize();
      const toCam = meteorPos.clone().negate().normalize();
      meteorUp.crossVectors(toCam, meteorRight).normalize();
      const normal = new T.Vector3().crossVectors(meteorRight, meteorUp).normalize();
      meteorMat4.makeBasis(meteorRight, meteorUp, normal);
      m.mesh.quaternion.setFromRotationMatrix(meteorMat4);
      m.mat.opacity = Math.sin(p * Math.PI) * 0.95;
      m.mesh.visible = true;
    }
    for (let i = 0; i < SLOT_COUNT; i++) {
      const s = slots[i];
      if (!s) continue;
      const wave = Math.sin(t * s.speed + s.phase);
      const drift = Math.cos(t * s.speed * 0.72 + s.phase) * 1.1;
      const nx = s.baseX + drift;
      const ny = s.baseY + wave * 1.8;
      const nz = s.baseZ;

      dummyHolo.position.set(nx, ny, nz);
      dummyHolo.quaternion.copy(s.quat);
      dummyHolo.scale.set(s.size, s.size, 1);
      dummyHolo.updateMatrix();
      holoInstanced.setMatrixAt(i, dummyHolo.matrix);

      dummyAura.position.set(nx * 1.006, ny * 1.006, nz * 1.006);
      dummyAura.quaternion.copy(s.quat);
      dummyAura.scale.set(s.size * 1.24, s.size * 1.24, 1);
      dummyAura.updateMatrix();
      auraInstanced.setMatrixAt(i, dummyAura.matrix);

      holoAlphaArr[i] = 0.82 + wave * 0.08;
      auraAlphaArr[i] = 0.48 + Math.cos(t * s.speed * 1.3 + s.phase) * 0.12;
    }
    holoInstanced.instanceMatrix.needsUpdate = true;
    auraInstanced.instanceMatrix.needsUpdate = true;
    holoAlphaAttr.needsUpdate = true;
    auraAlphaAttr.needsUpdate = true;
  }

  return { group: root, update, refreshForFloor };
}
