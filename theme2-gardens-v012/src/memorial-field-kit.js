// 별빛 등불 모델 (테마별 동네 모습). 정점 색만 · 텍스처 없음 · 원점 = 등불 밑 가운데, +y 위, 앞 = +z.
// lanternKit(T, theme) → { body, light, glowY, glowR, bed, curb }: body 삼각형 80개 이하, light 12개 이하, 폭 0.36m · 높이 0.6m 이하.
// 종교 상징(연꽃 대좌 · 신사 문양 · 십자가 등)과 글씨는 넣지 않음.

function builder() {
  const P = [], C = [];
  const col = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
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
  // 인도: 사암 받침 + 기둥 + 놋쇠 디야(작은 기름 등잔)
  india(B, L) {
    B.ring(4, 0.16, 0.16, 0, 0.07, 0xc9805a, 1, Math.PI / 4);
    B.ring(6, 0.075, 0.065, 0.07, 0.32, 0xd89870);
    B.ring(4, 0.13, 0.13, 0.32, 0.36, 0xc9805a, 3, Math.PI / 4);
    B.ring(6, 0.045, 0.12, 0.36, 0.42, 0xc8962e, 0);
    B.ring(6, 0.12, 0.11, 0.42, 0.435, 0xe0b04a, 0);
    L.ring(4, 0, 0.03, 0.42, 0.47, WARM); L.ring(4, 0.03, 0, 0.47, 0.56, WARM); // 불꽃: 거꾸로 원뿔 + 원뿔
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
  // 일본: 작은 유키미형 석등(다리 3개 · 넓은 육각 지붕 · 꼭지)
  japan(B, L) {
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + Math.PI / 2; B.ring(3, 0.022, 0.018, 0, 0.17, 0x8d8a82, 0, 0, Math.cos(a) * 0.11, Math.sin(a) * 0.11); }
    B.ring(6, 0.13, 0.13, 0.17, 0.2, 0x9a978e, 3);
    B.ring(6, 0.17, 0.17, 0.3, 0.32, 0x8a877e, 2);
    B.ring(6, 0.17, 0.05, 0.32, 0.4, 0x7f7c74, 1);
    B.ring(4, 0.035, 0, 0.4, 0.47, 0x8a877e, 0);
    L.ring(6, 0.075, 0.075, 0.2, 0.3, WARM, 0);
    return { glowY: 0.25, glowR: 0.36, bed: 0x6f6a60, curb: 0xb9b4a8 };
  },
  // 미국: 화강암 표석 + 청동 등
  usa(B, L) {
    B.box(0.3, 0.16, 0.18, 0, 0, 0, 0x8b8f95);
    B.box(0.2, 0.08, 0.012, 0, 0.05, 0.09, 0x6e5a32);
    B.ring(6, 0.05, 0.05, 0.16, 0.18, 0x5c4a2a, 1);
    B.ring(6, 0.025, 0.022, 0.18, 0.44, 0x5c4a2a);
    B.ring(6, 0.04, 0.065, 0.44, 0.47, 0x6e5a32, 0);
    B.ring(6, 0.075, 0.02, 0.53, 0.58, 0x5c4a2a, 2);
    L.ring(6, 0.06, 0.06, 0.47, 0.53, WARM, 0);
    return { glowY: 0.5, glowR: 0.36, bed: 0x3f4a3c, curb: 0xb7b9bc };
  },
  // 싱가포르: 하얀 기둥 + 금 띠 + 유리 구슬 등
  singapore(B, L) {
    B.ring(6, 0.13, 0.12, 0, 0.06, 0xf2f0ea, 1);
    B.ring(6, 0.05, 0.045, 0.06, 0.4, 0xf7f5ef);
    B.ring(6, 0.05, 0.085, 0.4, 0.44, 0xf2f0ea, 1);
    B.ring(6, 0.055, 0.055, 0.44, 0.46, 0xc9a24a);
    L.gem(0.075, 0, 0.515, 0, WHITE, 1.05);
    return { glowY: 0.515, glowR: 0.4, bed: 0x2f5a46, curb: 0xe8e4da };
  },
  // 궁궐: 팔각 석등(받침 · 기둥 · 받침돌 · 불집 · 팔각 지붕), 띠 색은 청사초롱 느낌(청 · 홍)
  palace(B, L) {
    B.ring(8, 0.15, 0.15, 0, 0.06, 0x9c9a94, 1, Math.PI / 8);
    B.ring(4, 0.045, 0.045, 0.06, 0.24, 0xa8a59e, 0, Math.PI / 4);
    B.ring(8, 0.05, 0.11, 0.24, 0.28, 0x2f4f8a, 1, Math.PI / 8);
    B.ring(8, 0.17, 0.04, 0.4, 0.46, 0x8f8c86, 2, Math.PI / 8);
    B.ring(4, 0.03, 0, 0.46, 0.53, 0xb03a2e, 0);
    L.ring(6, 0.075, 0.075, 0.28, 0.4, WARM, 0);
    return { glowY: 0.34, glowR: 0.36, bed: 0x6d6658, curb: 0xc2bcae };
  },
  // 정원: 꽃 모양 등(잎 받침 · 줄기 · 꽃받침 · 분홍 꽃잎 컵 · 안쪽 빛 봉오리)
  garden(B, L) {
    B.ring(6, 0.14, 0.06, 0, 0.07, 0x4f7a3e, 1);
    B.ring(4, 0.018, 0.016, 0.07, 0.32, 0x5e8a46);
    B.leaf([0, 0.16, 0], [0.13, 0.24, 0.03], [0.05, 0.28, -0.01], 0x6fa052);
    B.leaf([0, 0.2, 0], [-0.12, 0.27, -0.03], [-0.04, 0.31, 0.01], 0x6fa052);
    B.ring(5, 0.02, 0.07, 0.32, 0.36, 0x6fa052, 0);
    B.ring(5, 0.07, 0.13, 0.36, 0.47, 0xf4b6c8, 0);
    B.ring(5, 0.13, 0.07, 0.47, 0.36, 0xf9d3de, 0);
    L.gem(0.055, 0, 0.45, 0, WHITE, 1.2);
    return { glowY: 0.45, glowR: 0.36, bed: 0x3d6b3a, curb: 0xe9dccb };
  },
  // 등대: 남색 받침 + 놋쇠 기둥 · 바다 등(받침판 · 기둥 2개 · 지붕 · 꼭지)
  lighthouse(B, L) {
    B.ring(6, 0.12, 0.1, 0, 0.08, 0x1f3556, 1);
    B.ring(6, 0.035, 0.03, 0.08, 0.32, 0xb8913c);
    B.ring(6, 0.085, 0.085, 0.32, 0.34, 0xc9a24a, 3);
    for (const s of [-1, 1]) B.ring(3, 0.008, 0.008, 0.34, 0.48, 0xc9a24a, 0, 0, s * 0.075, 0);
    B.ring(6, 0.095, 0.02, 0.48, 0.53, 0xb8913c, 2);
    B.ring(3, 0.018, 0, 0.53, 0.57, 0xc9a24a, 0);
    L.ring(6, 0.065, 0.065, 0.34, 0.48, WARM, 0);
    return { glowY: 0.41, glowR: 0.38, bed: 0x2b3f5c, curb: 0xe6e1d6 };
  },
};

export function lanternKit(T, theme) {
  const make = KITS[theme] || KITS.garden, B = builder(), L = builder(), o = make(B, L);
  return { body: geo(T, B), light: geo(T, L), ...o };
}
export const LANTERN_THEMES = Object.keys(KITS);
