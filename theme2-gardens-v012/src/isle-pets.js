// 테마2 등대섬 9곳 · 안뜰 반려동물 모형 isle-pets.js (2026-12-25 대표 지시)
// "다른 쪽(등대섬)에는 펫스타웨이 각자 다른 동물 모형을 넣어 줘, 가장 가운데 등대는 빼고": 섬 등대 안뜰의 꽃나무 자리(화분 위)에 섬마다 다른 동물.
// 코드 모양(구 · 원뿔 · 캡슐)을 정점 색으로 한 덩어리로 합침 → 섬마다 그리기 1번. 앞 = +z(섬 입구 · 본섬 쪽), 발 = y 0.
import { part, merge } from './exp-kit.js?v=20261222s1';

export const ISLE_PET_NAMES = ['강아지', '고양이', '토끼', '햄스터', '앵무새', '거북이', '고슴도치', '금붕어', '기니피그'];

const DARK = 0x1d1a1a, WHITE = 0xffffff, PINK = 0xf4a3b4, BLUSH = 0xf7b2c0;

function build(T, kind) {
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  const P = [];
  const sph = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => P.push(part(T, new T.SphereGeometry(r, 20, 14), c, M(x, y, z, rx, ry, rz, sx, sy, sz)));
  const cone = (r, h, c, x, y, z, rx = 0, ry = 0, rz = 0, seg = 14) => P.push(part(T, new T.ConeGeometry(r, h, seg), c, M(x, y, z, rx, ry, rz)));
  const cyl = (rt, rb, h, c, x, y, z, rx = 0, ry = 0, rz = 0) => P.push(part(T, new T.CylinderGeometry(rt, rb, h, 18), c, M(x, y, z, rx, ry, rz)));
  const cap = (r, l, c, x, y, z, rx = 0, ry = 0, rz = 0) => P.push(part(T, new T.CapsuleGeometry(r, l, 6, 14), c, M(x, y, z, rx, ry, rz)));
  const tor = (R, r, c, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) => P.push(part(T, new T.TorusGeometry(R, r, 10, 28, arc), c, M(x, y, z, rx, ry, rz)));
  const box = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0) => P.push(part(T, new T.BoxGeometry(w, h, d), c, M(x, y, z, rx, ry, rz)));
  // 눈(반짝임 포함) + 볼 홍조: 눈 사이 반 너비 sep, 눈 크기 r
  const face = (sep, y, z, r, blush = true) => {
    for (const s of [-1, 1]) {
      sph(r, DARK, s * sep, y, z);
      sph(r * 0.34, WHITE, s * sep + r * 0.3, y + r * 0.38, z + r * 0.72);
      if (blush) sph(r * 0.9, BLUSH, s * sep * 1.55, y - r * 1.5, z - r * 0.5, 1, 0.55, 0.4);
    }
  };

  if (kind === 0) { // 강아지 (시바)
    const TAN = 0xd9995a, CR = 0xf7e8d0;
    sph(0.62, TAN, 0, 0.75, -0.1, 1, 1.15, 1.05); sph(0.45, CR, 0, 0.85, 0.3, 0.9, 1.1, 0.7);
    for (const s of [-1, 1]) { cap(0.13, 0.5, TAN, s * 0.25, 0.38, 0.32); sph(0.16, CR, s * 0.25, 0.08, 0.42, 1, 0.6, 1.2); sph(0.33, TAN, s * 0.42, 0.36, -0.15, 0.8, 0.9, 1.15); }
    sph(0.56, TAN, 0, 1.75, 0.1); sph(0.31, CR, 0, 1.58, 0.5, 1.1, 0.8, 0.9); sph(0.08, DARK, 0, 1.68, 0.8);
    for (const s of [-1, 1]) { sph(0.27, CR, s * 0.26, 1.58, 0.38); cone(0.21, 0.42, TAN, s * 0.33, 2.24, 0.05, 0, 0, -s * 0.35); cone(0.12, 0.27, CR, s * 0.33, 2.2, 0.12, 0, 0, -s * 0.35); }
    tor(0.22, 0.09, TAN, 0, 1.05, -0.72, 0, Math.PI / 2, 0); sph(0.1, CR, 0, 1.27, -0.72);
    face(0.21, 1.86, 0.6, 0.075);
  } else if (kind === 1) { // 고양이 (치즈 고양이)
    const OR = 0xf2b37a, OR2 = 0xd98a4c, W = 0xfff4e8;
    sph(0.5, OR, 0, 0.7, -0.05, 1, 1.3, 1); sph(0.36, W, 0, 0.85, 0.26, 0.9, 1.2, 0.6);
    for (const s of [-1, 1]) { cap(0.11, 0.55, OR, s * 0.18, 0.38, 0.26); sph(0.13, W, s * 0.18, 0.07, 0.33, 1, 0.6, 1.2); sph(0.3, OR, s * 0.3, 0.32, -0.1, 0.8, 0.9, 1.2); }
    sph(0.5, OR, 0, 1.6, 0.05, 1.1, 0.95, 1);
    for (const s of [-1, 1]) {
      sph(0.19, W, s * 0.1, 1.47, 0.45, 1, 0.8, 0.8);
      cone(0.17, 0.36, OR, s * 0.3, 2.03, 0, 0, 0, -s * 0.3); cone(0.1, 0.24, PINK, s * 0.3, 2.0, 0.07, 0, 0, -s * 0.3);
      for (const k of [-1, 1]) box(0.34, 0.012, 0.012, 0x6b5a4a, s * 0.36, 1.47 + k * 0.04, 0.48, 0, 0, s * k * 0.15);
    }
    sph(0.05, PINK, 0, 1.55, 0.54);
    for (const k of [-1, 0, 1]) sph(0.12, OR2, k * 0.16, 2.01, 0.12, 0.6, 0.25, 1.4);
    tor(0.55, 0.08, OR, 0, 0.1, 0, Math.PI / 2, 0, 0, Math.PI * 1.2);
    face(0.2, 1.68, 0.5, 0.075);
  } else if (kind === 2) { // 토끼
    const W = 0xfbf7f2;
    sph(0.55, W, 0, 0.6, -0.1, 1, 1.05, 1.15); sph(0.45, W, 0, 1.35, 0.2);
    for (const s of [-1, 1]) {
      sph(0.14, W, s * 0.17, 2.08, 0.12, 1, 4.2, 0.6, -0.08, 0, -s * 0.12); sph(0.09, PINK, s * 0.17, 2.08, 0.19, 1, 3.8, 0.3, -0.08, 0, -s * 0.12);
      sph(0.13, W, s * 0.16, 0.2, 0.42, 1, 0.8, 1.3); sph(0.17, W, s * 0.35, 0.1, 0.18, 0.9, 0.6, 1.8);
    }
    sph(0.18, W, 0, 0.45, -0.72); sph(0.05, PINK, 0, 1.3, 0.64);
    face(0.18, 1.42, 0.57, 0.07);
  } else if (kind === 3) { // 햄스터 (해바라기씨를 든)
    const G = 0xe8a65a, C = 0xfbecd2;
    sph(0.85, G, 0, 0.85, 0, 1, 0.95, 1); sph(0.62, C, 0, 0.62, 0.42, 1, 0.9, 0.62); sph(0.45, C, 0, 1.15, 0.55, 1.1, 0.9, 0.7);
    for (const s of [-1, 1]) { sph(0.3, C, s * 0.42, 1.0, 0.55); sph(0.17, G, s * 0.45, 1.6, 0.15, 1, 1, 0.5); sph(0.1, PINK, s * 0.45, 1.6, 0.2, 1, 1, 0.3); sph(0.1, PINK, s * 0.12, 0.85, 0.92); sph(0.12, PINK, s * 0.3, 0.05, 0.55, 1, 0.5, 1.4); }
    sph(0.09, 0x8a7560, 0, 0.88, 1.0, 0.7, 1.2, 0.5); sph(0.03, 0xf2eadc, 0, 0.88, 1.05, 0.5, 2.6, 0.5); sph(0.045, PINK, 0, 1.2, 0.86);
    face(0.24, 1.32, 0.78, 0.08);
  } else if (kind === 4) { // 앵무새 (그루터기 위)
    const GR = 0x3fbf5f, GR2 = 0x2f9a4a, Y = 0xffd84a, R = 0xe84a3a, B = 0x3a7bd5;
    cyl(0.35, 0.42, 0.6, 0x8a6040, 0, 0.3, 0); cyl(0.33, 0.33, 0.02, 0xc9a57a, 0, 0.605, 0);
    sph(0.42, GR, 0, 1.15, 0, 1, 1.45, 0.95); sph(0.3, Y, 0, 1.05, 0.22, 0.9, 1.3, 0.6); sph(0.36, GR, 0, 1.95, 0.08);
    for (const s of [-1, 1]) { sph(0.2, 0xf8f8f0, s * 0.17, 1.95, 0.3, 0.6, 0.9, 0.5); sph(0.28, GR2, s * 0.38, 1.2, -0.05, 0.35, 1.3, 0.9); sph(0.16, B, s * 0.36, 0.85, -0.18, 0.35, 1.2, 0.8); sph(0.06, 0x7a7a7a, s * 0.12, 0.63, 0.12, 1, 0.6, 1.6); }
    cone(0.12, 0.3, 0x3b3b3b, 0, 1.84, 0.45, Math.PI / 2 + 0.5); cone(0.07, 0.25, R, 0, 2.33, 0.0, -0.3);
    sph(0.14, B, 0, 0.6, -0.45, 0.9, 2.6, 0.4, 0.5); sph(0.08, R, 0, 0.58, -0.5, 0.9, 2.4, 0.4, 0.5);
    face(0.22, 2.02, 0.33, 0.06, false);
  } else if (kind === 5) { // 거북이
    const SH = 0x5d8f4a, PL = 0x86b061, SK = 0xb8c98a;
    sph(0.85, 0xd9cf9a, 0, 0.4, 0, 1.2, 0.35, 1.35); sph(0.9, SH, 0, 0.55, 0, 1.15, 0.75, 1.3);
    sph(0.28, PL, 0, 1.22, 0, 1, 0.25, 1);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.sin(a) * 0.62, z = Math.cos(a) * 0.72; sph(0.24, PL, x, 1.02, z, 1, 0.3, 1, -z * 0.75, 0, x * 0.75); }
    cap(0.2, 0.3, SK, 0, 0.62, 1.0, 0.9); sph(0.38, SK, 0, 0.92, 1.25);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) sph(0.25, SK, sx * 0.78, 0.2, sz * 0.72, 1.4, 0.6, 1, 0, sx * sz * 0.5, 0);
    cone(0.1, 0.25, SK, 0, 0.3, -1.15, -Math.PI / 2);
    face(0.18, 1.02, 1.55, 0.075);
  } else if (kind === 6) { // 고슴도치
    const SP = 0x6e5a46, TIP = 0xd9c7ad, CR = 0xf1dcc0;
    sph(0.8, SP, 0, 0.75, -0.1, 1, 0.9, 1.15);
    const n = 150, gold = Math.PI * (3 - Math.sqrt(5)), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3();
    for (let i = 0; i < n; i++) {
      const yy = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - yy * yy), a = i * gold;
      v.set(Math.cos(a) * rr, yy, Math.sin(a) * rr);
      if (v.z > 0.45 || v.y < -0.25) continue; // 얼굴 · 배 쪽은 가시 없음
      const px = v.x * 0.8, py = 0.75 + v.y * 0.72, pz = -0.1 + v.z * 0.92;
      q.setFromUnitVectors(up, v.clone().normalize());
      const e = new T.Euler().setFromQuaternion(q);
      P.push(part(T, new T.ConeGeometry(0.075, 0.34, 6), i % 3 ? SP : TIP, M(px + v.x * 0.12, py + v.y * 0.12, pz + v.z * 0.12, e.x, e.y, e.z)));
    }
    sph(0.42, CR, 0, 0.65, 0.68, 1, 0.9, 1.1); sph(0.2, CR, 0, 0.58, 1.03); sph(0.07, DARK, 0, 0.6, 1.22);
    for (const s of [-1, 1]) { sph(0.12, CR, s * 0.33, 1.1, 0.5, 1, 1, 0.4); sph(0.1, 0xe0b8a0, s * 0.3, 0.06, 0.55, 1, 0.5, 1.4); sph(0.1, 0xe0b8a0, s * 0.4, 0.06, -0.5, 1, 0.5, 1.4); }
    face(0.2, 0.78, 0.98, 0.065);
  } else if (kind === 7) { // 금붕어 (물보라 위)
    const O = 0xff8a2a, O2 = 0xffb060, W = 0xfff0e0, WA = 0x7fcbe8;
    cyl(0.6, 0.72, 0.35, WA, 0, 0.18, 0); tor(0.62, 0.07, 0xe6f6fb, 0, 0.36, 0, Math.PI / 2); cyl(0.14, 0.3, 0.85, 0xa8def0, 0, 0.75, 0);
    sph(0.6, O, 0, 1.6, 0, 0.85, 0.95, 1.3); sph(0.42, W, 0, 1.42, 0.15, 0.75, 0.6, 1.1);
    sph(0.5, O2, 0, 1.88, -0.95, 0.15, 0.9, 0.8, -0.5); sph(0.5, O2, 0, 1.32, -0.95, 0.15, 0.9, 0.8, 0.5); sph(0.35, O2, 0, 2.25, -0.1, 0.12, 0.6, 0.9);
    for (const s of [-1, 1]) { sph(0.22, O2, s * 0.5, 1.45, 0.3, 0.15, 0.5, 0.8, 0, s * 0.5); sph(0.17, WHITE, s * 0.36, 1.75, 0.55); }
    tor(0.07, 0.025, 0xe0607a, 0, 1.5, 0.78);
    face(0.38, 1.76, 0.62, 0.11, false);
  } else { // 기니피그 (삼색)
    const W = 0xfaf5ee, BR = 0xc27a3e, BK = 0x2b2622, EAR = 0xd99a7a;
    sph(0.75, BR, 0, 0.65, 0, 0.95, 0.8, 1.35); sph(0.5, W, 0, 0.68, 0.15, 1.02, 0.84, 0.9); sph(0.36, BK, 0, 0.78, -0.62, 1.05, 0.9, 1.0);
    sph(0.5, BR, 0, 0.85, 0.85, 1, 0.9, 0.9); sph(0.2, W, 0, 0.8, 1.24, 0.65, 1.05, 0.5); sph(0.2, W, 0, 1.24, 0.95, 0.5, 0.6, 1.3);
    for (const s of [-1, 1]) { sph(0.15, EAR, s * 0.35, 1.25, 0.7, 1, 0.7, 0.35, 0, 0, s * 0.5); sph(0.1, PINK, s * 0.25, 0.05, 0.75, 1, 0.5, 1.4); sph(0.1, PINK, s * 0.4, 0.05, -0.6, 1, 0.5, 1.4); }
    sph(0.05, PINK, 0, 0.82, 1.28);
    face(0.24, 0.98, 1.18, 0.07);
  }
  return merge(T, P);
}

// 2026-12-25 대표 "Tripo로 실사급 퀄리티로 만들어서 다시 올려": Tripo 실사 모델(assets/theme2/pets, 면 2만여 · 색 1024 · 요철 512 WebP, meshopt).
// 섬에 가까이 가면 받아서 아래 코드 모형과 바꿈. 못 받으면 코드 모형 그대로. 앞 = +z (금붕어만 옆을 보고 있어 돌림)
const REAL = ['dog', 'cat', 'rabbit', 'hamster', 'parrot', 'tortoise', 'hedgehog', 'goldfish', 'guineapig'];
export const islePetUrl = (i) => new URL(`../assets/theme2/pets/isle-pet-${REAL[i % REAL.length]}-v1.glb`, import.meta.url).href;
export function fitIslePet(T, root, i, { maxH = 3.2, maxR = 1.9 } = {}) {
  const k = i % REAL.length, fish = k === 7, b = new T.Box3().setFromObject(root), c = b.getCenter(new T.Vector3());
  root.position.set(-c.x, -b.min.y, -c.z);
  const s = Math.min((fish ? 2.4 : maxH) / (b.max.y - b.min.y), maxR / (Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2));
  const g = new T.Group(), inner = new T.Group(); inner.add(root); inner.scale.setScalar(s); g.add(inner); g.name = 'lh-isle-pet-real-' + i;
  inner.rotation.y = [0, 0, 0, 0, 0, 0.55, 0, -0.45, 0][k]; // 거북이 · 금붕어는 옆모습이 보이게
  if (fish) { inner.position.y = 0.95; const wa = new T.MeshStandardMaterial({ color: 0x8fd3ea, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.85 }); const pool = new T.Mesh(new T.CylinderGeometry(0.9, 1.0, 0.3, 32), wa); pool.position.y = 0.15; const jet = new T.Mesh(new T.CylinderGeometry(0.08, 0.22, 0.85, 16), wa); jet.position.y = 0.7; g.add(pool, jet); } // 물보라 받침 위에 뜬 금붕어
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

// 섬 순서 i(0..8)의 동물. 키 maxH · 반지름 maxR 안에 들게 크기를 맞추고 바닥을 y 0 에 둠
export function createIslePet(T, i, { maxH = 3.2, maxR = 1.9 } = {}) {
  const geo = build(T, i % ISLE_PET_NAMES.length); geo.computeBoundingBox();
  const b = geo.boundingBox, h = b.max.y - b.min.y, r = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z), s = Math.min(maxH / h, maxR / r);
  geo.translate(0, -b.min.y, 0); geo.scale(s, s, s); geo.computeBoundingSphere();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 }));
  m.name = 'lh-isle-pet-' + i; m.castShadow = m.receiveShadow = true;
  return m;
}
