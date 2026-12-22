// 테마1 달빛 회랑 쉼터 정자 5곳 실사판 (2026-12-22 대표 지시 '실사급 고퀄리티로').
// 한옥 모임지붕 정자: 화강석 초석 · 배흘림 기둥 · 단청 창방 · 장여 · 굴도리(모서리에서 엇갈려 내민 머리) · 우물반자 천장 ·
// 서까래(귀는 부챗살) · 추녀 · 처마 곡선(가운데 처지고 네 귀가 들리고 바깥으로 휨) 기와지붕 · 수막새 · 추녀마루 · 절병통 · 널판 의자.
// 기둥 자리(걸음 막힘 CL.posts)와 의자 자리는 예전 그대로. 매단 등은 t1x.js 에 그대로(등 모양은 그쪽 몫).
// 재질 7가지라 정자 5곳 전부 그리기 7번(Batch 가 같은 모양 · 재질을 한 번에 그림). 그림은 캔버스로 한 번만 만듦.
import * as T from '../vendor/three.module.js';

const P = 1.75;                 // 기둥 중심(정자 가운데에서 앞뒤 · 좌우)
const W = 2.45;                 // 처마 반폭
const YE = 4.5, HR = 1.55;      // 처마 높이 · 처마에서 꼭대기까지
const LIFT = 0.42, FLARE = 0.16; // 네 귀가 들리는 높이 · 바깥으로 휘는 거리
const TH = 0.2;                 // 기와 윗면 ~ 처마 밑 두께
const N = 24;                   // 지붕 격자

// 지붕 윗면 한 점: (px, pz) 는 -W..W 네모. t = 0 처마 끝, 1 꼭대기
function roofPt(px, pz) {
  const ax = Math.min(1, Math.abs(px) / W), az = Math.min(1, Math.abs(pz) / W), t = Math.min(1, Math.min(W - Math.abs(px), W - Math.abs(pz)) / W), k = (1 - t) ** 2;
  const y = YE + HR * Math.max(0, t) ** 1.45 + LIFT * (ax * az) ** 2.2 * (1 - t);
  return [px + Math.sign(px) * FLARE * az ** 3 * ax ** 2 * k, y, pz + Math.sign(pz) * FLARE * ax ** 3 * az ** 2 * k];
}

function canvasTex(w, h, draw, color = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new T.CanvasTexture(cv); if (color) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
const rng = (s) => () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);

// 오래된 소나무 결(세로로 흐름, 1장 = 약 1m)
function woodTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(7121); g.fillStyle = '#80583a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x0 = r() * w, amp = 2 + r() * 6, ph = r() * 6, l = r(); g.strokeStyle = l < 0.55 ? `rgba(40,24,14,${0.18 + r() * 0.3})` : `rgba(160,118,80,${0.08 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); for (let y = 0; y <= h; y += 8) { const x = x0 + Math.sin(y / 60 + ph) * amp + Math.sin(y / 17 + ph * 2) * amp * 0.25; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = r() * w, y = r() * h, rr = 5 + r() * 8; const gr = g.createRadialGradient(x, y, 1, x, y, rr * 2.2); gr.addColorStop(0, 'rgba(30,16,8,.8)'); gr.addColorStop(0.5, 'rgba(60,34,18,.4)'); gr.addColorStop(1, 'rgba(60,34,18,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr * 1.4, rr * 2.4, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,12,6' : '190,160,120'},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 4 + r() * 18); }
  });
}
// 기와: 수키와(볼록) 8줄 × 겹친 단 8개, 1장 = 가로 2.24m(한 줄 0.28m) · 세로 2.4m. 밝은 곳이 볼록(같은 그림을 돌출 지도로도 씀)
function tileTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(3301), cw = w / 8, ch = h / 8; g.fillStyle = '#23262c'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      const x = col * cw, y = row * ch, v = 0.86 + r() * 0.22;
      const gr = g.createLinearGradient(x, 0, x + cw, 0); const c = (k) => `rgb(${Math.round(k * 92 * v)},${Math.round(k * 98 * v)},${Math.round(k * 108 * v)})`;
      gr.addColorStop(0, c(0.38)); gr.addColorStop(0.18, c(0.8)); gr.addColorStop(0.45, c(1.12)); gr.addColorStop(0.62, c(1)); gr.addColorStop(0.86, c(0.62)); gr.addColorStop(1, c(0.3));
      g.fillStyle = gr; g.fillRect(x + 3, y, cw - 6, ch);
      const sh = g.createLinearGradient(0, y + ch - 14, 0, y + ch); sh.addColorStop(0, 'rgba(10,10,14,0)'); sh.addColorStop(1, 'rgba(10,10,14,.75)'); g.fillStyle = sh; g.fillRect(x, y + ch - 14, cw, 14); // 위 단이 덮는 그늘
      g.fillStyle = 'rgba(200,205,215,.16)'; g.fillRect(x + 3, y, cw - 6, 2); // 단 끝 모서리
      if (r() < 0.2) { g.fillStyle = `rgba(70,84,52,${0.15 + r() * 0.2})`; g.beginPath(); g.ellipse(x + 3 + r() * 6, y + ch * (0.4 + r() * 0.5), 3 + r() * 4, 6 + r() * 10, 0, 0, 7); g.fill(); } // 골에 낀 이끼
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  });
}
// 단청(긋기 + 머리초): 뇌록 바탕, 위아래 먹 · 분 · 주홍 선, 둥근 꽃 문양. 1장 = 가로 1.2m, 세로 = 들보 높이
function dancheongTex() {
  return canvasTex(512, 128, (g, w, h) => {
    const r = rng(551); g.fillStyle = '#2d6656'; g.fillRect(0, 0, w, h);
    for (const [y, hh, c] of [[0, 5, '#18191b'], [5, 4, '#e9e1cc'], [9, 9, '#a8352a'], [h - 18, 9, '#a8352a'], [h - 9, 4, '#e9e1cc'], [h - 5, 5, '#18191b']]) { g.fillStyle = c; g.fillRect(0, y, w, hh); }
    for (let m = 0; m < 2; m++) {
      const cx = m * 256 + 128, cy = h / 2;
      for (const [s, c] of [[-1, '#3a5f9a'], [1, '#3a5f9a']]) for (let k = 0; k < 4; k++) { g.fillStyle = ['#e9e1cc', '#7fb3a0', '#3d8a72', c][k]; g.fillRect(cx + s * (62 + k * 9) - 4, 20, 8, h - 40); } // 휘(띠 무늬)
      for (const [rr, c] of [[44, '#c9a24a'], [37, '#a8352a'], [30, '#efe6d2']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); }
      g.fillStyle = '#d0503f'; for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19, 9, 5, a, 0, 7); g.fill(); }
      for (const [rr, c] of [[12, '#2f4f8f'], [5, '#f4efe0']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); }
    }
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.07})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); } // 바랜 칠
  });
}
// 우물반자: 녹색 틀 + 붉은 안선, 남색 반자 판에 흰 연꽃(1장 = 판 2×2)
function ceilingTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2d6656'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = i * 128 + 12, y = j * 128 + 12, s = 104, cx = x + s / 2, cy = y + s / 2;
      g.fillStyle = '#a8352a'; g.fillRect(x - 3, y - 3, s + 6, s + 6); g.fillStyle = '#22335a'; g.fillRect(x, y, s, s);
      g.fillStyle = '#ddd2b8'; for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 16, 8, a, 0, 7); g.fill(); }
      g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill(); g.fillStyle = '#a8352a'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
    }
  });
}

// 미터 단위 무늬 상자: 긴 쪽으로 u, (su, sv) 로 나눔. sv 가 0 이면 높이 전체가 v 0~1
function mbox(w, h, d, su = 1, sv = 1) {
  const g = new T.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, along = w >= d ? 'x' : 'z';
  for (let i = 0; i < p.count; i++) {
    const ay = Math.abs(n.getY(i)) > 0.5, a = along === 'x' ? p.getX(i) : p.getZ(i);
    uv.setXY(i, a / su, ay ? (along === 'x' ? p.getZ(i) : p.getX(i)) / (sv || 1) : (sv ? p.getY(i) / sv : p.getY(i) / h + 0.5));
  }
  return g;
}
// 두 점을 잇는 원기둥(서까래 · 줄)
const UP = new T.Vector3(0, 1, 0);
function rod(a, b) { const d = new T.Vector3().subVectors(b, a), m = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), new T.Vector3(1, d.length(), 1)); return m; }
// [모양, 행렬] 여럿을 한 모양으로(position · normal · uv)
function merge(parts) {
  const Pp = [], Nn = [], U = [], I = []; let base = 0; const v = new T.Vector3(), nm = new T.Matrix3();
  for (const [geo, m] of parts) {
    const g = geo, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); Pp.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); Nn.push(v.x, v.y, v.z); U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
    if (g.index) for (const ix of g.index.array) I.push(ix + base); else for (let i = 0; i < p.count; i++) I.push(i + base);
    base += p.count;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(Pp, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); out.setIndex(I);
  for (const [geo] of parts) geo.dispose();
  return out;
}
const M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
const rotY = (k) => new T.Matrix4().makeRotationY(k * Math.PI / 2);

// 격자 면(지붕 윗면 · 처마 밑). down 이면 아래를 봄
function roofSurface(dy, down, uvFn) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const px = -W + 2 * W * i / N, pz = -W + 2 * W * j / N, [x, y, z] = roofPt(px, pz); pos.push(x, y + dy, z);
    const onX = W - Math.abs(px) < W - Math.abs(pz); uv.push(...uvFn(onX ? pz : px, onX ? W - Math.abs(px) : W - Math.abs(pz)));
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, e = c + 1; if (down) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function buildParts() {
  const stone = [], post = [], paint = [], wood = [], tile = [], ridge = [], ceil = [];
  const S = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  // 높이 쌓기: 서까래 뿌리(처마 밑 0.1 아래) → 굴도리 → 장여 → 창방 → 기둥 머리
  const yRaft = roofPt(0, P)[1] - TH - 0.1, yDori = yRaft - 0.17, yJang = yDori - 0.18, yChang = yJang - 0.21, postTop = yChang + 0.15;
  // 초석 · 기둥(배흘림)
  const lathe = new T.LatheGeometry([[0.145, 0], [0.158, 0.2], [0.162, 0.36], [0.155, 0.62], [0.142, 0.86], [0.132, 1]].map(([r, y]) => new T.Vector2(r, 0.16 + y * (postTop - 0.16))), 16);
  for (const [sx, sz] of S) { stone.push([mbox(0.5, 0.2, 0.5), M(sx * P, 0.06, sz * P)]); post.push([lathe.clone(), M(sx * P, 0, sz * P)]); }
  lathe.dispose();
  // 네 면 들보: 창방(단청) · 장여(단청) · 굴도리(나무) · 모서리에서 엇갈려 내민 머리
  for (let k = 0; k < 4; k++) {
    const R = rotY(k), at = (y, z) => new T.Matrix4().multiplyMatrices(R, M(0, y, z));
    paint.push([mbox(2 * P + 0.5, 0.3, 0.2, 1.2, 0), at(yChang, P)]);
    paint.push([mbox(2 * P + 0.62, 0.14, 0.16, 1.2, 0), at(yJang, P)]);
    const dori = new T.CylinderGeometry(0.12, 0.12, 2 * P + 0.8, 14); dori.rotateZ(Math.PI / 2); wood.push([dori, at(yDori, P)]);
  }
  // 우물반자 천장(아래를 봄)
  const ceilGeo = new T.PlaneGeometry(2 * P + 0.24, 2 * P + 0.24); ceilGeo.rotateX(Math.PI / 2); const cuv = ceilGeo.attributes.uv; for (let i = 0; i < cuv.count; i++) cuv.setXY(i, cuv.getX(i) * 2, cuv.getY(i) * 2);
  ceil.push([ceilGeo, M(0, yDori + 0.11, 0)]);
  // 지붕: 기와 윗면 · 처마 밑 널(나무) · 처마 끝 평고대
  tile.push([roofSurface(0, false, (u, v) => [u / 2.24, v / 2.4]), new T.Matrix4()]);
  wood.push([roofSurface(-TH, true, (u, v) => [u / 1.1, v / 1.1]), new T.Matrix4()]);
  { const pos = [], ix = [], uv = []; let n = 0;
    const ring = []; for (let i = 0; i < N; i++) ring.push(-W + 2 * W * i / N);
    const edge = [...ring.map((s) => [s, -W]), ...ring.map((s) => [W, s]), ...ring.map((s) => [-s, W]), ...ring.map((s) => [-W, -s])];
    edge.forEach(([x, z], i) => { const [ax, ay, az] = roofPt(x, z); pos.push(ax, ay + 0.02, az, ax, ay - TH - 0.02, az); uv.push(i * 0.1, 0, i * 0.1, 0.25); });
    for (let i = 0; i < edge.length; i++) { const a = i * 2, b = ((i + 1) % edge.length) * 2; ix.push(a, a + 1, b, b, a + 1, b + 1, a, b, a + 1, b, b + 1, a + 1); n++; } // 양면
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); wood.push([g, new T.Matrix4()]); }
  // 한 면 몫(네 번 돌려 씀): 서까래 · 수막새 · 추녀 · 추녀마루
  const raft = new T.CylinderGeometry(0.058, 0.058, 1, 8), cap = new T.CylinderGeometry(0.075, 0.075, 0.06, 12); cap.rotateX(Math.PI / 2);
  for (let k = 0; k < 4; k++) {
    const R = rotY(k);
    for (let s = -W + 0.16; s <= W - 0.15; s += 0.3) { // 서까래: 도리에서 처마로. 기둥 밖(귀)은 모서리 기둥에서 부챗살로
      const sx = Math.sign(s) * Math.min(Math.abs(s), P), a = new T.Vector3(sx, roofPt(sx, P)[1] - TH - 0.1, P - 0.05);
      const e = roofPt(s, W), b = new T.Vector3(e[0], e[1] - TH - 0.07, e[2] + 0.06); wood.push([raft.clone(), new T.Matrix4().multiplyMatrices(R, rod(a, b))]);
    }
    for (let s = -W + 0.07; s <= W; s += 0.28) { const [x, y, z] = roofPt(Math.min(s, W), W); ridge.push([cap.clone(), new T.Matrix4().multiplyMatrices(R, M(x, y - 0.07, z + 0.03, 0, -0.12))]); } // 수막새
    { const a = new T.Vector3(P, yDori, P), e = roofPt(W, W), b = new T.Vector3(e[0] + 0.12, e[1] - TH + 0.02, e[2] + 0.12), sq = new T.BoxGeometry(0.2, 1, 0.2); wood.push([sq, new T.Matrix4().multiplyMatrices(R, rod(a, b))]); } // 추녀
    { const pts = []; for (let i = 0; i <= 16; i++) { const s = W * (1 - i / 16), [x, y, z] = roofPt(s, s); pts.push([x, y, z]); } const e = pts[0]; pts.unshift([e[0] + 0.12, e[1] + 0.16, e[2] + 0.12]); // 추녀마루(끝은 살짝 들어 올림)
      const pos = [], ix = [], side = [-Math.SQRT1_2, 0, Math.SQRT1_2], hw = 0.1;
      for (const [x, y, z] of pts) pos.push(x + side[0] * hw, y - 0.05, z + side[2] * hw, x + side[0] * hw, y + 0.17, z + side[2] * hw, x - side[0] * hw, y + 0.17, z - side[2] * hw, x - side[0] * hw, y - 0.05, z - side[2] * hw);
      for (let i = 0; i < pts.length - 1; i++) for (let f = 0; f < 3; f++) { const a = i * 4 + f, b = a + 1, c = a + 4, d = a + 5; ix.push(a, c, b, b, c, d, a, b, c, b, d, c); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(ix); g.computeVertexNormals(); ridge.push([g, R.clone()]); }
  }
  raft.dispose(); cap.dispose();
  // 절병통(꼭대기 장식)
  const top = roofPt(0, 0)[1];
  ridge.push([new T.LatheGeometry([[0.001, 0], [0.26, 0], [0.27, 0.08], [0.17, 0.2], [0.23, 0.34], [0.13, 0.48], [0.17, 0.58], [0.07, 0.72], [0.03, 0.82], [0.001, 0.86]].map(([r, y]) => new T.Vector2(r, y)), 14), M(0, top - 0.06, 0)]);
  // 널판 의자(돌 다리 둘): 예전 자리(바깥쪽 1.15m)
  for (const dz of [-0.15, 0, 0.15]) wood.push([mbox(2.2, 0.045, 0.13), M(0, 0.335, 1.15 + dz)]);
  for (const dx of [-0.8, 0.8]) stone.push([mbox(0.18, 0.31, 0.44), M(dx, 0.155, 1.15)]);
  return { stone, post, paint, wood, tile, ridge, ceil, lanternTop: yDori + 0.11 };
}

let shared = null;
// deco: t1x.js 의 Batch, place(x, y, z, yaw): 행렬, pavilions: [{ x, z, a }], materials: 정원 재질(stone · iron)
export function addPavilions(deco, place, pavilions, materials, lanternTopY = 3.5) {
  if (!shared) {
    const parts = buildParts(), wt = woodTex(), tt = tileTex();
    // 2026-12-22 태현님 '디자인 마감 깔끔하게 통일': 기둥 · 단청 · 나무를 회랑 천장과 같은 갈색 나무 하나로, 기와 · 천장은 회랑 것(materials.tile · ceil)을 받아 씀
    const brown = new T.MeshStandardMaterial({ color: 0x8a6a50, map: wt, bumpMap: wt, bumpScale: 1.2, roughness: 0.82, emissive: 0x3a2618, emissiveIntensity: 0.35 });
    const mats = {
      stone: materials.stone,
      post: brown,
      paint: brown,
      wood: brown,
      tile: materials.tile ?? new T.MeshStandardMaterial({ color: 0xffffff, map: tt, bumpMap: tt, bumpScale: 3, roughness: 0.56 }),
      ridge: new T.MeshStandardMaterial({ color: 0x3b4049, roughness: 0.6 }),
      ceil: materials.ceil ?? new T.MeshStandardMaterial({ color: 0xc4c4c4, map: ceilingTex(), roughness: 0.85 }),
    };
    const cord = rod(new T.Vector3(0, lanternTopY, 0), new T.Vector3(0, parts.lanternTop, 0)), cordGeo = new T.CylinderGeometry(0.012, 0.012, 1, 6);
    shared = Object.keys(mats).map((k) => [merge(parts[k]), mats[k]]);
    shared.push([merge([[cordGeo, cord]]), materials.iron]); // 등 줄(천장에서 등 머리까지)
  }
  for (const pv of pavilions) { const m = place(pv.x, 0, pv.z, pv.a); for (const [geo, mat] of shared) deco.add(geo, mat, m); }
}
