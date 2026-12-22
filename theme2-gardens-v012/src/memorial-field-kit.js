// 별빛 등불 모델 (테마별 동네 모습). 정점 색만 · 텍스처 없음 · 원점 = 등불 밑 가운데, +y 위, 앞 = +z.
// lanternKit(T, theme) → { body, light, glowY, glowR, bed, curb, near }: body 삼각형 80개 이하, light 12개 이하, 폭 0.36m · 높이 0.6m 이하.
// near = { dist: 12, max: 48, load() } : 가까이 보는 실사 모델(1개 3천 삼각형 이하, 몸 부품 2개 이하 + 빛), load() 는 처음 한 번만 받음(테마당 26~98KB).
// 종교 상징(연꽃 대좌 · 신사 문양 · 십자가 등)과 글씨는 넣지 않음.

function builder() {
  const P = [], C = [];
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const col = (h) => [lin(((h >> 16) & 255) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)]; // 정점 색은 선형
  const tri = (a, b, c, k) => { P.push(...a, ...b, ...c); C.push(...k, ...k, ...k); };
  // 세로 고리(각기둥 · 원뿔대): seg 각, 아래 반지름 r0 → 위 r1, cap: 1 윗면 · 2 밑면 · 3 둘 다
  const ring = (seg, r0, r1, y0, y1, hex, cap = 0, rot = 0, x = 0, z = 0) => {
    const k = col(hex), v = (r, y, i) => { const a = rot + (i / seg) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
    for (let i = 0; i < seg; i++) {
      const b0 = v(r0, y0, i), b1 = v(r0, y0, i + 1), t0 = v(r1, y1, i), t1 = v(r1, y1, i + 1);
      if (r0 > 0) tri(b0, t0, b1, k);
      if (r1 > 0) tri(b1, t0, t1, k);
    }
    if (cap & 1 && r1 > 0) for (let i = 1; i < seg - 1; i++) tri(v(r1, y1, 0), v(r1, y1, i + 1), v(r1, y1, i), k);
    if (cap & 2 && r0 > 0) for (let i = 1; i < seg - 1; i++) tri(v(r0, y0, 0), v(r0, y0, i), v(r0, y0, i + 1), k);
  };
  // 상자: 가운데 (x, z), 바닥 y0, bottom=false 면 밑면 뺌(땅에 닿는 면)
  const box = (w, h, d, x, y0, z, hex, bottom = false) => {
    const k = col(hex), X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, Y1 = y0 + h;
    const q = (a, b, c, d2) => { tri(a, b, c, k); tri(a, c, d2, k); };
    q([X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0]); // 위
    q([X0, y0, Z1], [X1, y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1]); // 앞 +z
    q([X1, y0, Z0], [X0, y0, Z0], [X0, Y1, Z0], [X1, Y1, Z0]); // 뒤
    q([X1, y0, Z1], [X1, y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1]); // +x
    q([X0, y0, Z0], [X0, y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0]); // -x
    if (bottom) q([X0, y0, Z0], [X1, y0, Z0], [X1, y0, Z1], [X0, y0, Z1]);
  };
  // 양면 삼각형(잎 · 꽃잎처럼 얇은 것)
  const leaf = (a, b, c, hex) => { const k = col(hex); tri(a, b, c, k); tri(a, c, b, k); };
  // 팔면체(작은 구슬): 삼각형 8개
  const gem = (r, x, y, z, hex, sy = 1) => { const k = col(hex), U = [x, y + r * sy, z], D = [x, y - r * sy, z], E = [[x + r, y, z], [x, y, z - r], [x - r, y, z], [x, y, z + r]]; for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4]; tri(U, b, a, k); tri(D, a, b, k); } };
  return { ring, box, leaf, gem, P, C };
}

function geo(T, b) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(b.P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(b.C, 3));
  g.computeVertexNormals(); // 정점 공유가 없어 면마다 평평한 법선
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

const WHITE = 0xffffff, WARM = 0xfff4e2;

const KITS = {
  // 인도: 3단 놋쇠 등잔대(가까이 실사 모델과 같은 윤곽) · 맨 윗단에 불꽃
  india(B, L) {
    B.ring(6, 0.075, 0.06, 0, 0.03, 0xb07a2a, 1);
    B.ring(4, 0.016, 0.013, 0.03, 0.5, 0xc08a34, 0, Math.PI / 4);
    for (const [y, r] of [[0.27, 0.07], [0.36, 0.066], [0.455, 0.075]]) B.ring(6, 0.02, r, y, y + 0.015, 0xc8962e, 1);
    B.ring(4, 0.016, 0, 0.5, 0.56, 0xd4a640, 0, Math.PI / 4);
    L.ring(5, 0.062, 0.045, 0.47, 0.5, WARM, 0);
    return { glowY: 0.48, glowR: 0.34, bed: 0xb5714d, curb: 0xe2cfb0 };
  },
  // 중국: 검은 나무 기둥 + 팔 + 붉은 비단 등(위아래 붉은 뚜껑 · 술)
  china(B, L) {
    B.box(0.2, 0.05, 0.2, -0.08, 0, 0, 0x2a2420);
    B.box(0.045, 0.52, 0.045, -0.13, 0.05, 0, 0x1c1714);
    B.box(0.17, 0.03, 0.035, -0.055, 0.5, 0, 0x1c1714, true);
    B.ring(3, 0.006, 0.006, 0.41, 0.5, 0xc9a24a);
    B.ring(6, 0.1, 0.055, 0.37, 0.41, 0xa8221c, 1);
    B.ring(6, 0.055, 0.1, 0.21, 0.25, 0xa8221c, 2);
    B.ring(3, 0, 0.025, 0.13, 0.21, 0xd9a83a, 0);
    L.ring(6, 0.1, 0.1, 0.25, 0.37, 0xffe0d4, 0);
    return { glowY: 0.31, glowR: 0.4, bed: 0x6b5a4a, curb: 0x9a8f84 };
  },
  // 일본: 가스가형 석등(네모 받침 · 기둥 · 불집 · 육각 지붕 · 꼭지), 가까이 실사 석등과 같은 윤곽
  japan(B, L) {
    B.ring(4, 0.085, 0.08, 0, 0.05, 0x8d8a82, 1, Math.PI / 4);
    B.ring(6, 0.034, 0.032, 0.05, 0.24, 0x9a978e);
    B.ring(6, 0.075, 0.07, 0.24, 0.27, 0x8a877e, 3);
    B.ring(6, 0.095, 0.035, 0.35, 0.41, 0x7f7c74, 2);
    B.ring(4, 0.026, 0, 0.41, 0.47, 0x8a877e, 0, Math.PI / 4);
    L.ring(4, 0.05, 0.05, 0.27, 0.35, WARM, 0, Math.PI / 4);
    return { glowY: 0.31, glowR: 0.36, bed: 0x6f6a60, curb: 0xb9b4a8 };
  },
  // 미국: 화강암 받침 + 검은 주철 공원 가로등(가까이 실사 모델 = 미국 공원 가로등과 같은 모양)
  usa(B, L) {
    B.box(0.2, 0.06, 0.2, 0, 0, 0, 0x8b8f95);
    B.ring(6, 0.03, 0.022, 0.06, 0.1, 0x1c1d21, 1);
    B.ring(4, 0.011, 0.009, 0.1, 0.48, 0x1c1d21, 0, Math.PI / 4);
    B.box(0.08, 0.008, 0.008, 0, 0.42, 0, 0x1c1d21, true);
    B.ring(4, 0.045, 0.006, 0.53, 0.58, 0x1c1d21, 2, Math.PI / 4);
    L.ring(4, 0.026, 0.036, 0.48, 0.53, WARM, 0, Math.PI / 4);
    return { glowY: 0.505, glowR: 0.36, bed: 0x3f4a3c, curb: 0xb7b9bc };
  },
  // 싱가포르: 하얀 기둥 + 놋쇠 육각 등(유리창 · 둥근 지붕)
  singapore(B, L) {
    B.ring(6, 0.125, 0.105, 0, 0.06, 0xf2efe6, 1);
    B.ring(6, 0.062, 0.058, 0.06, 0.3, 0xf2efe6);
    B.ring(6, 0.064, 0.1, 0.3, 0.37, 0xf2efe6, 1);
    B.ring(6, 0.1, 0.1, 0.37, 0.39, 0xb8913c, 0);
    B.ring(6, 0.1, 0.02, 0.53, 0.57, 0xb8913c, 2);
    L.ring(6, 0.092, 0.092, 0.39, 0.53, WARM, 0);
    return { glowY: 0.46, glowR: 0.4, bed: 0x2f5a46, curb: 0xe8e4da };
  },
  // 궁궐: 팔각 석등(받침 · 기둥 · 받침돌 · 불집 · 팔각 지붕), 띠 색은 청사초롱 느낌(청 · 홍)
  palace(B, L) {
    B.ring(8, 0.15, 0.15, 0, 0.06, 0x9c9a94, 1, Math.PI / 8);
    B.ring(4, 0.045, 0.045, 0.06, 0.24, 0xa8a59e, 0, Math.PI / 4);
    B.ring(8, 0.05, 0.11, 0.24, 0.28, 0x2f4f8a, 1, Math.PI / 8);
    B.ring(8, 0.125, 0.04, 0.4, 0.46, 0x8f8c86, 2, Math.PI / 8);
    B.ring(4, 0.03, 0, 0.46, 0.53, 0xb03a2e, 0);
    L.ring(6, 0.075, 0.075, 0.28, 0.4, WARM, 0);
    return { glowY: 0.34, glowR: 0.36, bed: 0x6d6658, curb: 0xc2bcae };
  },
  // 정원: 나무 상자 등(아래 · 위 나무 틀 + 낮은 지붕 + 손잡이), 네 면 유리창이 빛남
  garden(B, L) {
    B.box(0.22, 0.03, 0.22, 0, 0, 0, 0x6b4a2c);
    B.box(0.22, 0.03, 0.22, 0, 0.32, 0, 0x6b4a2c, true);
    B.ring(4, 0.135, 0.07, 0.35, 0.39, 0x5a3c22, 1, Math.PI / 4);
    B.box(0.12, 0.012, 0.012, 0, 0.48, 0, 0x2a2a2a, true);
    for (const s of [-1, 1]) B.box(0.012, 0.09, 0.012, s * 0.055, 0.39, 0, 0x2a2a2a);
    L.box(0.19, 0.29, 0.19, 0, 0.03, 0, WARM);
    return { glowY: 0.18, glowR: 0.36, bed: 0x3d6b3a, curb: 0xe9dccb };
  },
  // 등대: 놋쇠 선박 등(둥근 받침 · 볼록 유리 · 굴뚝 지붕 · 양옆 손잡이 관 · 위 고리)
  lighthouse(B, L) {
    B.ring(6, 0.1, 0.095, 0, 0.09, 0x3a2a1c, 1);
    B.ring(6, 0.06, 0.06, 0.09, 0.11, 0x5c4026, 0);
    for (const s of [-1, 1]) B.ring(3, 0.01, 0.01, 0.06, 0.5, 0x3a2a1c, 0, 0, s * 0.105, 0);
    B.ring(6, 0.075, 0.03, 0.25, 0.33, 0x5c4026, 1);
    B.ring(4, 0.02, 0.012, 0.33, 0.4, 0x3a2a1c, 0);
    B.box(0.22, 0.012, 0.012, 0, 0.49, 0, 0x2a2a2a, true);
    L.ring(6, 0.072, 0.072, 0.11, 0.25, WARM, 0);
    return { glowY: 0.18, glowR: 0.38, bed: 0x2b3f5c, curb: 0xe6e1d6 };
  },
};

// 가까이(12m 안) 보는 실사 등불: assets/lantern-kit/near-<테마>-v1.glb (실사 모델의 텍스처 색을 정점 색으로 구움, 텍스처 0)
// 원점 · 방향 · 크기는 body 와 같음. parts = 몸(부품 1~2개, MeshStandardMaterial + 정점 색), light = 흰 정점 색(중국만 붉은 비단 색)
// 출처: 인도 india-lamp(Tripo) · 일본 torou(Tripo) · 궁궐 lantern-v1(Tripo) · 미국 lamp-park-v1(Poly Haven street_lamp_01, CC0)
//       싱가포르 brass_diya_lantern · 정원 wooden_lantern_01 · 등대 Lantern_01 (Poly Haven, CC0) · 중국 = 코드로 만든 비단 등
const NEAR = {
  india: '../assets/lantern-kit/near-india-v1.glb', china: '../assets/lantern-kit/near-china-v1.glb', japan: '../assets/lantern-kit/near-japan-v1.glb', usa: '../assets/lantern-kit/near-usa-v1.glb',
  singapore: '../assets/lantern-kit/near-singapore-v1.glb', palace: '../assets/lantern-kit/near-palace-v1.glb', garden: '../assets/lantern-kit/near-garden-v1.glb', lighthouse: '../assets/lantern-kit/near-lighthouse-v1.glb',
};
const nearCache = {};
function nearLoad(T, theme) {
  return nearCache[theme] || (nearCache[theme] = (async () => {
    const { GLTFLoader } = await import('./gltf-loader.js?v=20261211pf2');
    const g = await new GLTFLoader().loadAsync(new URL(NEAR[theme], import.meta.url).href);
    g.scene.updateMatrixWorld(true);
    const parts = []; let light = null;
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld), m = o.material;
      if (o.name === 'light') { light = geometry; return; }
      // 환경광이 없는 테마에서도 금속이 까맣게 죽지 않게 금속 0.75 · 거칠기 0.3 까지만
      parts.push({ geometry, material: new T.MeshStandardMaterial({ vertexColors: true, metalness: Math.min(0.75, m.metalness ?? 0), roughness: Math.max(0.3, m.roughness ?? 1) }) });
    });
    if (!parts.length || !light) throw new Error('near model empty: ' + theme);
    return { parts, light, glowY: g.scene.userData.glowY ?? 0.4 };
  })());
}

// 실사 모델(near) 몸의 높이별 평균 정점 색(선형 0~255, 12칸) = [실사 높이, 칸 색]. 몸이 한 재질처럼 보이는 테마만
const NEAR_TINT = {
  india: [0.56, [[120, 64, 22], [130, 70, 24], [132, 71, 24], [140, 76, 26], [137, 75, 26], [123, 66, 23], [136, 74, 26], [118, 63, 21], [133, 72, 24], [120, 65, 23], [139, 74, 24], [157, 86, 29]]],
  japan: [0.468, [[44, 48, 39], [42, 48, 39], [52, 57, 49], [65, 70, 67], [64, 69, 66], [52, 58, 51], [47, 51, 43], [41, 46, 37], [32, 37, 26], [55, 60, 56], [48, 54, 48], [56, 62, 57]]],
  palace: [0.53, [[128, 98, 91], [106, 79, 70], [129, 100, 92], [116, 88, 81], [118, 88, 81], [112, 84, 76], [105, 73, 66], [75, 23, 9], [50, 21, 9], [31, 22, 11], [16, 11, 11], [22, 14, 14]]],
  garden: [0.5, [[45, 24, 11], [36, 22, 12], [55, 36, 20], [52, 33, 19], [44, 26, 14], [37, 21, 10], [30, 18, 11], [39, 21, 10], [47, 29, 17], [44, 35, 27], [35, 26, 21], [36, 27, 21]]],
  lighthouse: [0.556, [[31, 20, 10], [28, 18, 10], [32, 21, 10], [30, 19, 11], [41, 27, 13], [30, 19, 10], [30, 20, 11], [28, 19, 10], [34, 23, 12], [35, 21, 10], [32, 19, 9], [33, 19, 9]]],
};
function tintBody(g, [H, bands]) {
  const p = g.attributes.position, c = g.attributes.color, n = bands.length;
  for (let i = 0; i < p.count; i++) { const b = bands[Math.min(n - 1, Math.max(0, Math.floor((p.getY(i) / H) * n)))]; c.setXYZ(i, b[0] / 255, b[1] / 255, b[2] / 255); }
  c.needsUpdate = true; return g;
}

export function lanternKit(T, theme) {
  const key = KITS[theme] ? theme : 'garden', make = KITS[key], B = builder(), L = builder(), o = make(B, L);
  const near = NEAR[key] ? { dist: 12, max: 48, load: () => nearLoad(T, key) } : undefined;
  const body = geo(T, B); if (NEAR_TINT[key]) tintBody(body, NEAR_TINT[key]);
  return { body, light: geo(T, L), ...o, near };
}
export const LANTERN_THEMES = Object.keys(KITS);
