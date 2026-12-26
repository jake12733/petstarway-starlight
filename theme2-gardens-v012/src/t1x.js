// 테마1 1만 칸 넓히기 그림 (2026-12-22 태현님 결정: 벚꽃 정원 마을 한 겹 + 달빛 회랑 테두리). 숫자는 t1x-plan.js.
// 새 정원 10곳 = 지금 정원 공장 그대로(벽 5면 × 12칸 × 6줄), 달빛 회랑 = 벽 한 묶음(10칸 × 6줄)을 한 번 구워 90번 찍음 + 기와지붕 · 쉼터 정자 5곳 · 대문.
// 새 칸은 서버 자리 목록에 아직 없어서 누르면 '곧 열려요'만 보여 줌(등록 · 결제 흐름에 안 들어감). 그림자 안 드리움, 화면 밖 · 아주 먼 묶음은 안 그림.
import * as T from '../vendor/three.module.js';
import {createGardenFactory,instanceGardens} from './garden.js?v=20261222fl1';
import {gardenMatrix} from './world-scale.js';
import {bakedMaterial,lanternField} from './lantern-bake.js';
import {neutralInterior} from './bouquet.js';
import {Batch,roundedBox} from './materials.js';
import {t as tr,registerI18n,drawFittedCanvasText} from './starlight-i18n.js?v=20261215bh1506';
import {EXTRA_KO_MAP} from './starlight-extra-i18n.js?v=20261225mp1';
import {planT1x,T1X} from './t1x-plan.js?v=20261222sb1';
import {stonePavers} from './pavers.js';
import {addCloisterTrim} from './t1x-cloister-trim.js?v=20261222ct1';
import {addPavilions} from './t1x-pavilion.js?v=20261222pu1';

// 한국어 '로/으로': 끝 글자 받침(ㄹ은 '로'), 숫자는 읽는 소리(0·3·6 은 '으로')
const ro = (w) => { const ch = String(w).trim().slice(-1), c = ch.charCodeAt(0) - 0xac00; if (/\d/.test(ch)) return '036'.includes(ch) ? '으로' : '로'; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };
registerI18n({
  ko: { signCloister: '달빛 회랑', t1xSoon: (l) => `${l} 자리는 곧 열려요. 지금은 정원 01~10 자리를 등록할 수 있어요.`, t1xTeleport: (l) => `${l}${ro(l)} 순간이동했어요!` },
  en: { signCloister: 'Moonlight Cloister', t1xSoon: (l) => `Seat ${l} opens soon. For now, you can register seats in Gardens 01–10.`, t1xTeleport: (l) => `Teleported to ${l}!` },
  ja: { signCloister: '月明かりの回廊', t1xSoon: (l) => `${l} の席はまもなく公開されます。現在は庭園 01〜10 の席を登録できます。`, t1xTeleport: (l) => `${l}へ瞬間移動しました!` },
  'zh-CN': { signCloister: '月光回廊', t1xSoon: (l) => `${l} 即将开放。目前仅可登记花园 01~10 的席位。`, t1xTeleport: (l) => `已瞬间移动到${l}!` },
  'zh-TW': { signCloister: '月光迴廊', t1xSoon: (l) => `${l} 即將開放。目前僅可登記花園 01~10 的席位。`, t1xTeleport: (l) => `已瞬間移動到${l}!` },
  es: { signCloister: 'Claustro de la Luna', t1xSoon: (l) => `${l} abrirá pronto. Por ahora puedes registrar lugares en los Jardines 01–10.`, t1xTeleport: (l) => `¡Te teletransportaste a ${l}!` },
  fr: { signCloister: 'Cloître du clair de lune', t1xSoon: (l) => `${l} ouvrira bientôt. Pour l'instant, vous pouvez réserver une place dans les Jardins 01 à 10.`, t1xTeleport: (l) => `Téléportation vers ${l} !` },
  de: { signCloister: 'Mondlicht-Kreuzgang', t1xSoon: (l) => `${l} öffnet bald. Derzeit können Sie Plätze in den Gärten 01–10 registrieren.`, t1xTeleport: (l) => `Zu ${l} teleportiert!` },
  vi: { signCloister: 'Hành lang Ánh Trăng', t1xSoon: (l) => `${l} sắp mở. Hiện bạn có thể đăng ký chỗ ở Vườn 01–10.`, t1xTeleport: (l) => `Đã dịch chuyển đến ${l}!` },
});
// 장소 이동 목록의 '🌙 달빛 회랑'(starlight-lighthouse-library.js)도 다른 언어로 보이게 사이트 번역표에 이름을 더함(순서 en · ja · zh-CN · zh-TW · es · fr · de · vi)
EXTRA_KO_MAP['달빛 회랑'] ??= ['Moonlight Cloister', '月明かりの回廊', '月光回廊', '月光迴廊', 'Claustro de la Luna', 'Cloître du clair de lune', 'Mondlicht-Kreuzgang', 'Hành lang Ánh Trăng'];

const FAR2 = 115 * 115, NEAR2 = 34 * 34; // 안개가 거의 덮는 거리 너머는 안 그림, 34m(정원은 약 38m) 넘으면 칸 틀 · 이름판 · 띠 없는 가벼운 판

// 미터 단위 무늬 좌표 상자(돌 무늬가 늘어나지 않게)
function meterBox(w, h, d) {
  const g = new T.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ax > 0.5) uv.setXY(i, p.getZ(i), p.getY(i)); else if (ay > 0.5) uv.setXY(i, p.getX(i), p.getZ(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  return g;
}
// 기와 무늬(골이 비탈 따라 내려감)
function tileTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = '#4a5160'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) { const gr = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0); gr.addColorStop(0, '#2c313c'); gr.addColorStop(0.35, '#5d6576'); gr.addColorStop(0.65, '#525a6a'); gr.addColorStop(1, '#2a2f39'); x.fillStyle = gr; x.fillRect(i * 32, 0, 32, 128); }
  x.fillStyle = 'rgba(20,22,28,.55)'; for (let j = 0; j < 4; j++) x.fillRect(0, j * 32 + 29, 128, 3);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
// 통로를 덮는 기와지붕 한 구간(가운데 용마루, 양쪽 비탈). 처마 밑도 보이게 양면
function gableRing(r0, r1, yEave, yRidge, a0, a1) {
  const rm = (r0 + r1) / 2, steps = Math.max(8, Math.ceil((a1 - a0) * rm / 1.6)), P = [], UV = [], IX = [], slope = Math.hypot(rm - r0, yRidge - yEave);
  const v = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  for (const [ra, ya, rb, yb] of [[r0, yEave, rm, yRidge], [rm, yRidge, r1, yEave]]) {
    const base = P.length / 3;
    for (let i = 0; i <= steps; i++) { const a = a0 + (a1 - a0) * i / steps, u = a * rm / 0.42; P.push(...v(ra, a, ya), ...v(rb, a, yb)); UV.push(u, 0, u, slope / 0.42); }
    for (let i = 0; i < steps; i++) { const q = base + i * 2; IX.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX); g.computeVertexNormals(); return g;
}
// 지붕 양 끝 박공(오각형: 처마 밑 높이 → 처마 → 용마루 → 처마 → 처마 밑), 앞뒤 두 면 따로(빛 계산 깨지지 않게)
function gableEnds(r0, r1, yLow, yEave, yRidge, a0, a1) {
  const rm = (r0 + r1) / 2, P = [], UV = [], IX = [];
  for (const a of [a0, a1]) for (const flip of [false, true]) {
    const b = P.length / 3; for (const [r, y] of [[r0, yLow], [r0, yEave], [rm, yRidge], [r1, yEave], [r1, yLow]]) { P.push(Math.sin(a) * r, y, Math.cos(a) * r); UV.push(r / 0.42, y / 0.42); }
    for (const [i, j, l] of [[0, 1, 2], [0, 2, 4], [2, 3, 4]]) IX.push(b + i, b + (flip ? l : j), b + (flip ? j : l));
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX); g.computeVertexNormals(); return g;
}
// 돌판 무늬 그림: pavers.js 8×8칸(지금 길과 같은 모양)의 윗면을 그대로 그림. 돌마다 무늬를 제자리에 고정해 반복 경계에 이음매가 없고,
// 밝기·색을 조금씩 다르게, 가장자리는 깎인 어깨처럼 밝게. 줄눈은 어두운 모래색.
function paverTexture(materials, pv) {
  const N = 8, PER = N * pv.spacing, W = 1024, k = W / PER, cv = document.createElement('canvas'); cv.width = cv.height = W; const x = cv.getContext('2d');
  x.fillStyle = '#857b6e'; x.fillRect(0, 0, W, W);
  const img = materials.stoneTex?.image, pat = img ? x.createPattern(img, 'repeat') : null;
  for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) {
    const s = pv.site(col, row), pos = pv.meshes[pv.index(col, row)].attributes.position, top = []; let ymax = -Infinity;
    for (let i = 0; i < pos.count; i++) ymax = Math.max(ymax, pos.getY(i));
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > ymax - 1e-4 && !top.some((q) => Math.abs(q[0] - pos.getX(i)) + Math.abs(q[1] - pos.getZ(i)) < 1e-5)) top.push([pos.getX(i) / 0.985, pos.getZ(i) / 0.985]); // 어깨까지(지금 길도 어깨가 돌 윗면처럼 보임)
    top.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    const shade = 0.95 + Math.sin(s.x * 13 + s.z * 17) * 0.035, hue = Math.sin(s.x * 7.1 + s.z * 3.3);
    for (const ox of [-PER, 0, PER]) for (const oz of [-PER, 0, PER]) {
      const cx = (s.x + ox) * k, cz = (s.z + oz) * k;
      x.beginPath(); top.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * k, cz + b * k)); x.closePath();
      if (pat) pat.setTransform(new DOMMatrix().translate(cx, cz).scale(k / img.width));
      x.fillStyle = pat || '#d9cfc0'; x.fill();
      x.fillStyle = hue > 0 ? `rgba(150,110,70,${(0.06 * hue).toFixed(3)})` : `rgba(70,80,110,${(-0.05 * hue).toFixed(3)})`; x.fill();
      x.fillStyle = `rgba(0,0,0,${(1 - shade).toFixed(3)})`; x.fill();
      x.save(); x.clip(); x.strokeStyle = 'rgba(255,250,240,.22)'; x.lineWidth = 3; x.stroke(); x.restore();
    }
  }
  pv.meshes.forEach((g) => g.dispose());
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.anisotropy = 8; return t;
}
// 바닥 판: P.floorSdf(돌길 모양) 를 0.7m 격자에서 잘라 만든 판(등고선 자르기). 윗면 .005, 가장자리 옆면은 모래(-.165)까지.
// 무늬 좌표는 세계 좌표라 길 · 정원 · 회랑이 한 판으로 이어짐. 격자 꼭짓점은 이웃 칸과 함께 씀.
function floorGeometry(P, y0 = 0.005, y1 = -0.165, PER = 8 * 0.68, S = 0.7) {
  const pos = [], nor = [], uv = [], ix = [];
  const vert = (x, y, z, nx, nz, u, v) => { pos.push(x, y, z); nor.push(nx, nx || nz ? 0 : 1, nz); uv.push(u, v); return pos.length / 3 - 1; };
  const B = Math.ceil(P.boundary) + 1, N = Math.ceil(2 * B / S), W = N + 1, at = (i) => -B + i * S, val = new Float32Array(W * W), shared = new Int32Array(W * W).fill(-1);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = at(i), z = at(j), r = Math.hypot(x, z); val[j * W + i] = r < 35 || r > P.boundary + 1 ? 1 : P.floorSdf(x, z); }
  const corner = (k) => shared[k] >= 0 ? shared[k] : (shared[k] = vert(at(k % W), y0, at(Math.floor(k / W)), 0, 0, at(k % W) / PER, at(Math.floor(k / W)) / PER));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const ks = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i], vs = ks.map((k) => val[k]);
    if (vs.every((v) => v >= 0)) continue;
    const poly = []; // [x, z, 정점, 자른 점인지]
    for (let n = 0; n < 4; n++) {
      const k = ks[n], k2 = ks[(n + 1) % 4], v = vs[n], v2 = vs[(n + 1) % 4], x = at(k % W), z = at(Math.floor(k / W));
      if (v < 0) poly.push([x, z, corner(k), false]);
      if ((v < 0) !== (v2 < 0)) { const t = v / (v - v2), px = x + (at(k2 % W) - x) * t, pz = z + (at(Math.floor(k2 / W)) - z) * t; poly.push([px, pz, vert(px, y0, pz, 0, 0, px / PER, pz / PER), true]); }
    }
    // 윗면: 칸 안 볼록 다각형을 부채꼴로(위에서 보아 시계 반대 방향이 되게 감는 방향 맞춤)
    const cx = poly.reduce((t, p) => t + p[0], 0) / poly.length, cz = poly.reduce((t, p) => t + p[1], 0) / poly.length;
    for (let n = 1; n + 1 < poly.length; n++) { const a = poly[0], b = poly[n], c = poly[n + 1], up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (up < 0) ix.push(a[2], b[2], c[2]); else ix.push(a[2], c[2], b[2]); }
    // 옆면: 연속한 두 자른 점 사이(길 가장자리)
    for (let n = 0; n < poly.length; n++) {
      const a = poly[n], b = poly[(n + 1) % poly.length]; if (!a[3] || !b[3]) continue;
      let ox = b[1] - a[1], oz = a[0] - b[0]; const L = Math.hypot(ox, oz) || 1; ox /= L; oz /= L; if (ox * ((a[0] + b[0]) / 2 - cx) + oz * ((a[1] + b[1]) / 2 - cz) < 0) { ox = -ox; oz = -oz; }
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) / PER, H = (y0 - y1) / PER, i0 = vert(a[0], y0, a[1], ox, oz, 0, 0), i1 = vert(b[0], y0, b[1], ox, oz, len, 0), i2 = vert(b[0], y1, b[1], ox, oz, len, H), i3 = vert(a[0], y1, a[1], ox, oz, 0, H);
      const cr = (b[0] - a[0]) * oz - (b[1] - a[1]) * ox; // 바깥 보는 면이 앞면이 되게(cr<0 이면 i0→i1→i2 가 바깥)
      if (cr < 0) ix.push(i0, i1, i2, i0, i2, i3); else ix.push(i0, i2, i1, i0, i3, i2);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeBoundingSphere(); return g;
}
// 곧은 맞배지붕(용마루가 x축, 바닥 y=0). 처마 밑 · 박공도 보이게 안팎 면을 따로 둠
function gableBar(L, D, H) {
  const P = [], UV = [], IX = [], s = Math.hypot(D / 2, H) / 0.42, x0 = -L / 2, x1 = L / 2;
  const face = (pts, uvs, flip) => { const b = P.length / 3; pts.forEach((p) => P.push(...p)); UV.push(...uvs); const t = pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; for (let i = 0; i < t.length; i += 3) IX.push(b + t[i], b + t[flip ? i + 2 : i + 1], b + t[flip ? i + 1 : i + 2]); };
  for (const z of [-D / 2, D / 2]) { const q = [[x0, 0, z], [x1, 0, z], [x1, H, 0], [x0, H, 0]], uv = [x0 / 0.42, 0, x1 / 0.42, 0, x1 / 0.42, s, x0 / 0.42, s]; face(q, uv, z < 0); face(q.map((p) => [p[0], p[1] - 0.02, p[2]]), uv, z > 0); }
  for (const x of [x0, x1]) { const t = [[x, 0, -D / 2], [x, 0, D / 2], [x, H, 0]], uv = [0, 0, D / 0.42, 0, D / 0.84, H / 0.42]; face(t, uv, x > 0); face(t, uv, x < 0); }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX); const out = g.toNonIndexed(); g.dispose(); out.computeVertexNormals(); return out;
}
// 천장 나무판 무늬(비탈 방향 서까래)
function plankTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
  x.fillStyle = '#b08a66'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#6e4f37'; x.fillRect(0, 0, 12, 64); x.fillStyle = 'rgba(60,40,26,.35)'; for (let i = 0; i < 64; i += 8) x.fillRect(0, i, 64, 1);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
function signCanvas(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const redraw = () => { draw(cv.getContext('2d'), w, h); tex.needsUpdate = true; }; redraw(); return { tex, redraw }; }

export function mountT1x({ scene, c, materials, plants, blockout = false, notify = () => {} }) {
  const P = planT1x(c), k = c.nicheScale || 1, s0 = c.sourceGeometry || c, src = P.sourceConfig, CL = P.cloister;
  const root = new T.Group(); root.name = 'T1X 1만 칸 넓히기 (새 정원 10곳 + 달빛 회랑)'; scene.add(root);
  const redraws = [], disposeLater = [];

  // ---------- 1) 새 정원 10곳: 지금 정원 공장 그대로(원본 크기 → 1.25배), 등불 빛은 벽 앞 등불 자리로 굽기
  const factory = createGardenFactory(src, materials, plants);
  const all = P.gardens.map((_, i) => i), gm = instanceGardens(factory, P.layout, root, { blockout, replaced: all, lights: P.lampLocal });
  const gmFar = instanceGardens(factory, P.layout, root, { blockout: true, replaced: all, lights: P.lampLocal }); // 먼 정원: 칸 틀 · 이름판 · 띠 빼고(삼각형 약 1/5)
  for (const m of [...gm.meshes, ...gmFar.meshes]) m.castShadow = false;
  const gMat = P.gardens.map((g) => gardenMatrix(g, P.config));

  // ---------- 2) 달빛 회랑: 벽 한 묶음(10칸 × 6줄)을 원본 크기로 만들고 재질별로 구워 묶음 수만큼 찍음
  const cols = T1X.cloister.cols, tiers = T1X.tiers, pitch = s0.columnPitch, rp = s0.rowPitch, bh = s0.baseHeight, wh = src.wallHeight, W = cols * pitch;
  const cache = factory.cache, aperture = cache.get('roundedAperture'), nicheBack = cache.get('nicheBack'), strip = cache.get('hiddenStrip'), rib = cache.get('rib');
  const plaque = new T.BoxGeometry(0.192, 0.028, 0.010), plaqueMat = neutralInterior(new T.MeshStandardMaterial({ color: 0xb7b3a9, roughness: 0.75, emissive: 0x766e61, emissiveIntensity: 0.24 }));
  const slab = meterBox(W + 0.02, tiers * rp + 0.10, 0.25), shelf = meterBox(W, 0.095, 0.56), plinthGeo = meterBox(W + 0.02, bh + 0.17, 0.90), capGeo = meterBox(W + 0.04, 0.23, 0.88);
  disposeLater.push(plaque, slab, shelf, plinthGeo, capGeo);
  const proto = new T.Group(), batch = new Batch(proto), at = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  batch.add(slab, materials.backStone, at(0, bh + tiers * rp / 2, 0.395 + 0.125));
  for (let l = 0; l <= tiers; l++) batch.add(shelf, materials.stone, at(0, bh + l * rp, -0.12 + 0.28));
  batch.add(plinthGeo, materials.stone, at(0, (bh - 0.19) / 2, -0.20 + 0.45));
  batch.add(capGeo, materials.stone, at(0, wh - 0.115, -0.18 + 0.44));
  for (let col = 0; col <= cols; col++) batch.add(rib, materials.stone, at(W / 2 - col * pitch, bh + tiers * rp / 2, 0.165));
  const protoFar = new T.Group(), batchFar = new Batch(protoFar);
  for (const { geo, mat, items } of batch.groups.values()) for (const it of items) batchFar.add(geo, mat, it.matrix); // 먼 판: 벽 틀(뒤판 · 선반 · 받침 · 갓돌 · 기둥)은 같게
  for (let r = 1; r <= tiers; r++) for (let col = 1; col <= cols; col++) {
    const x = W / 2 - (col - 0.5) * pitch, y = bh + (r - 0.5) * rp, by = bh + (r - 1) * rp, id = `R${r}-C${String(col).padStart(2, '0')}`;
    if (!blockout) batch.add(aperture, materials.stone, at(x, y, -0.095));
    batch.add(nicheBack, materials.inside, at(x, y, 0.365), null, id); batchFar.add(nicheBack, materials.inside, at(x, y, 0.365), null, id);
    if (!blockout) { batch.add(plaque, plaqueMat, at(x, by + 0.0259, -0.126), null, id); batch.add(strip, materials.led, at(x, by + 0.585, 0.12)); }
  }
  batch.finish(); batchFar.finish();
  const bakeLights = [{ x: -1.65, y: 0.9, z: -1.35 }, { x: 1.65, y: 0.9, z: -1.35 }]; // 회랑 등불이 벽을 데우는 느낌(원본 좌표)
  const m4 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3(), nv = new T.Vector3();
  const bays = CL.bays, bayMatrix = bays.map((b) => new T.Matrix4().makeRotationY(b.yaw).scale(new T.Vector3(k, k, k)).setPosition(b.x, b.y, b.z));
  const bake = (protoRoot, tag) => { const groups = new Map(), meshes = [], picks = [];
  for (const mesh of protoRoot.children) {
    if (!mesh.isInstancedMesh) continue;
    const material = mesh.material; if (!groups.has(material.uuid)) groups.set(material.uuid, { material, p: [], n: [], uv: [], warm: [], refs: [] });
    const g = groups.get(material.uuid), geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m4); nm.getNormalMatrix(m4); const ref = mesh.userData.slotIds?.[i] || null;
      for (let j = 0; j < pos.count; j++) { v.fromBufferAttribute(pos, j).applyMatrix4(m4); nv.fromBufferAttribute(nor, j).applyNormalMatrix(nm); g.p.push(v.x, v.y, v.z); g.n.push(nv.x, nv.y, nv.z); g.uv.push(uv ? uv.getX(j) : 0, uv ? uv.getY(j) : 0); g.warm.push(lanternField(v.x, v.y, v.z, bakeLights, nv.x, nv.y, nv.z)); if (j % 3 === 0) g.refs.push(ref); }
    }
    if (geo !== mesh.geometry) geo.dispose(); mesh.dispose();
  }
  for (const g of groups.values()) {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(g.uv, 2)); geo.setAttribute('bakedWarm', new T.Float32BufferAttribute(g.warm, 1));
    g.p = g.n = g.uv = g.warm = null; // 다 구웠으니 큰 배열은 놓아 줌(resolveSlot 이 g 를 붙잡고 있어 JS 힙이 커졌음)
    bakedMaterial(g.material);
    const mesh = new T.InstancedMesh(geo, g.material, bays.length); mesh.name = 'T1X 달빛 회랑 벽 묶음 ' + tag; bays.forEach((b, i) => mesh.setMatrixAt(i, bayMatrix[i]));
    mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.bayIndices = bays.map((b) => b.index); mesh.userData.slotRefs = g.refs;
    mesh.userData.resolveSlot = (hit) => { const ref = g.refs[hit.faceIndex], b = bays[mesh.userData.bayIndices[hit.instanceId]]; return ref && b ? `T2-${b.code}-${ref}` : null; };
    root.add(mesh); meshes.push(mesh); if (g.refs.some(Boolean)) picks.push(mesh);
  }
  return { meshes, picks }; };
  const near = bake(proto, '가까이'), far = bake(protoFar, '멀리'), bayMeshes = near.meshes, bayPicks = [...near.picks, ...far.picks];
  for (const g of disposeLater) g.dispose();

  // ---------- 3) 기와지붕(구간마다) · 처마 등 · 쉼터 정자 · 대문
  const tileMat = new T.MeshStandardMaterial({ color: 0x9aa3b5, map: tileTexture(), roughness: 0.72 }), ceilMat = new T.MeshStandardMaterial({ color: 0x8a6a50, map: plankTexture(), roughness: 0.85, emissive: 0x3a2618, emissiveIntensity: 0.35, side: T.DoubleSide });
  const roofTop = bays[0].y + k * wh, eave = roofTop + 0.01, ridge = roofTop + 1.55; // 2026-12-22 태현님 '떠 있는 느낌 없게': 처마 끝을 처마 밑판(천장)에 붙임(용마루 높이는 그대로)
  const statics = new T.Group(); statics.name = 'T1X 지붕 · 정자 · 대문 · 등불 · 꽃'; root.add(statics);
  const deco = new Batch(statics), ob = new T.Object3D(), place = (x, y, z, yaw = 0, s = [1, 1, 1]) => { ob.position.set(x, y, z); ob.rotation.set(0, yaw, 0); ob.scale.set(...s); ob.updateMatrix(); return ob.matrix.clone(); };
  const r0 = CL.Rin - CL.back - 0.6, r1 = CL.Rout + CL.back + 0.6, roofSegs = [], ceilSegs = [], ceilY = eave; // 천장은 벽 갓돌 위에 바로 앉음
  for (let s = 0; s < CL.spans.A.length; s++) {
    const a0 = Math.min(CL.spans.A[s][0], CL.spans.B[s][0]) - 0.35 / CL.center, a1 = Math.max(CL.spans.A[s][1], CL.spans.B[s][1]) + 0.35 / CL.center;
    roofSegs.push(gableRing(r0, r1, eave, ridge, a0, a1)); ceilSegs.push(gableRing(r0, r1, ceilY, ceilY, a0, a1), gableEnds(r0, r1, ceilY, eave, ridge, a0, a1)); // 통로 위 평천장(서까래 무늬)을 처마 끝까지 늘려 처마 밑을 막고, 지붕 양 끝은 박공으로 막음(2026-12-22 태현님 '마감 깔끔하게')
  }
  const roofGeo = roofSegs.length ? mergeSimple(roofSegs) : null; roofSegs.forEach((g) => g.dispose());
  if (roofGeo) { const roof = new T.Mesh(roofGeo, tileMat); roof.name = 'T1X 회랑 기와지붕'; roof.receiveShadow = true; statics.add(roof); }
  const ceilGeo = ceilSegs.length ? mergeSimple(ceilSegs) : null; ceilSegs.forEach((g) => g.dispose());
  if (ceilGeo) { const ceil = new T.Mesh(ceilGeo, ceilMat); ceil.name = 'T1X 회랑 천장'; statics.add(ceil); }
  // 벽 묶음 사이 틈(0.1m, 빛이 새는 실금) · 줄 끝을 돌기둥으로 막음: 바닥부터 갓돌 위까지, 벽 두께 전체(정원 벽 끝 돌기둥과 같은 모양)
  const joint = roundedBox(T1X.cloister.gap + 0.1, roofTop + 0.21, 0.94 * k, 0.02), halfW = W * k / 2;
  for (let i = 0; i < bays.length; i++) {
    const b = bays[i], prev = bays[i - 1], next = bays[i + 1], same = (o) => o && o.side === b.side && o.seg === b.seg, rr = b.R + (b.side === 'A' ? -1 : 1) * 0.25 * k;
    const edges = [same(next) ? b.theta + (halfW + T1X.cloister.gap / 2) / b.R : b.theta + (halfW + 0.05) / b.R]; if (!same(prev)) edges.push(b.theta - (halfW + 0.05) / b.R);
    for (const a of edges) deco.add(joint, materials.stone, place(Math.sin(a) * rr, (roofTop + 0.02 - 0.19) / 2, Math.cos(a) * rr, a));
  }
  addCloisterTrim(deco, { bays, k, bayW: W * k, gap: T1X.cloister.gap, roofTop, ceilY, eave, CL, r0, r1 }); // 회랑 안쪽 · 처마 나무 마감(도리 · 보 · 서까래 · 처마 끝 띠)
  // 처마 등: 바깥 벽 묶음마다 통로 가운데에 하나
  const glassBox = roundedBox(0.235, 0.32, 0.235, 0.008), capCone = new T.ConeGeometry(0.23, 0.15, 4), rod = new T.BoxGeometry(0.03, 1, 0.03), ironBox = new T.BoxGeometry(1, 1, 1), lampFoot = roundedBox(0.42, 0.20, 0.42, 0.025);
  // 등불 한 개: 기존 길 등불(landscape.js)과 같은 모양(유리 · 쇠기둥 넷 · 쇠 받침 · 네모 지붕). y = 쇠 받침 밑, ground 면 모래 높이(-0.16)부터 돌 받침
  const lantern = (x, y, z, ground = false) => { if (ground) deco.add(lampFoot, materials.stone, place(x, (y - 0.16) / 2, z, 0, [1, (y + 0.16) / 0.2, 1])); deco.add(glassBox, materials.glass, place(x, y + 0.25, z)); deco.add(capCone, materials.iron, place(x, y + 0.49, z, Math.PI / 4)); for (const dx of [-0.14, 0.14]) for (const dz of [-0.14, 0.14]) deco.add(ironBox, materials.iron, place(x + dx, y + 0.25, z + dz, 0, [0.022, 0.38, 0.022])); deco.add(ironBox, materials.iron, place(x, y + 0.065, z, 0, [0.34, 0.07, 0.34])); };
  for (const b of bays) if (b.side === 'B') { const x = Math.sin(b.theta) * CL.center, z = Math.cos(b.theta) * CL.center, y = roofTop - 1.1; lantern(x, y - 0.25, z); deco.add(rod, materials.iron, place(x, (y + 0.3 + ceilY) / 2, z, 0, [1, ceilY - y - 0.3, 1])); }
  // 쉼터 정자: 실사 한옥 정자(t1x-pavilion.js: 초석 · 배흘림 기둥 · 단청 들보 · 곡선 기와지붕 · 의자, 기둥 · 의자 자리 그대로) + 매단 등
  addPavilions(deco, place, CL.pavilions, { ...materials, tile: tileMat, ceil: ceilMat });
  const postH = 4.4;
  for (const pv of CL.pavilions) {
    lantern(pv.x, postH - 1.45, pv.z);
  }
  // 대문: 돌기둥 둘 + 들보 + '달빛 회랑' 현판(안뜰 쪽을 봄)
  const gatePosts = CL.posts.slice(-2), pillarH = roofTop + 0.76, pillar = meterBox(0.9, pillarH, 0.9), beamLen = Math.abs(gatePosts[1].x - gatePosts[0].x) + 1.6, beam = meterBox(beamLen, 0.55, 0.75);
  for (const gp of gatePosts) deco.add(pillar, materials.stone, place(gp.x, pillarH / 2 - 0.16, gp.z));
  const gz = (gatePosts[0].z + gatePosts[1].z) / 2; deco.add(beam, materials.stone, place(0, roofTop + 0.35, gz));
  // 대문 꾸밈: 두 단 받침돌 · 기둥 머리 띠 · 기둥 사이 나무 들보 · 현판 뒤판 · 기와 맞배지붕(밋밋한 네모 기둥 두 개로만 보이던 것)
  const gBase = meterBox(1.4, 0.5, 1.4), gStep = meterBox(1.16, 0.22, 1.16), gBand = meterBox(1.06, 0.1, 1.06), gCap = meterBox(1.22, 0.2, 1.22), gapX = Math.abs(gatePosts[1].x - gatePosts[0].x);
  for (const gp of gatePosts) { deco.add(gBase, materials.stone, place(gp.x, 0.09, gp.z)); deco.add(gStep, materials.stone, place(gp.x, 0.45, gp.z)); deco.add(gBand, materials.stone, place(gp.x, roofTop - 0.55, gp.z)); deco.add(gCap, materials.stone, place(gp.x, roofTop - 0.18, gp.z)); }
  deco.add(meterBox(gapX - 0.9, 0.3, 0.44), materials.wood, place(0, roofTop - 0.95, gz));
  deco.add(meterBox(beamLen + 0.3, 0.12, 0.95), materials.stone, place(0, roofTop + 0.68, gz));
  deco.add(meterBox(4.6, 1.3, 0.78), materials.wood, place(0, roofTop + 1.25, gz));
  const gRoof = gableBar(beamLen + 1.2, 2.5, 0.95); deco.add(gRoof, tileMat, place(0, roofTop + 1.9, gz));
  deco.add(meterBox(beamLen + 1.3, 0.16, 0.2), materials.iron, place(0, roofTop + 2.85, gz));
  // 마감(12-22 태현님 '마감 퀄리티 좋게'): 지붕이 현판 하나에 떠 보이던 것 → 기둥 위 동자기둥 + 처마 밑 도리 · 처마 끝 나무 띠 · 용마루 끝 장식,
  // 돌 들보와 나무 들보 사이 빈 하늘 → 받침돌 5개, 기둥과 들보 이음 → 두 단 까치발
  const gTop = roofTop + 0.74, gEave = roofTop + 1.9, gIn = gapX - 0.9, knob = new T.SphereGeometry(0.16, 10, 8); // knob: 예전 정자 블록(#79 로 빠짐)에 있던 것과 같은 구슬
  for (const gp of gatePosts) {
    const inX = -Math.sign(gp.x);
    deco.add(meterBox(0.5, gEave - gTop, 0.6), materials.wood, place(gp.x, (gTop + gEave) / 2, gz));
    deco.add(meterBox(0.46, 0.3, 0.7), materials.stone, place(gp.x + inX * 0.68, roofTop - 0.075, gz));
    deco.add(meterBox(0.24, 0.26, 0.56), materials.stone, place(gp.x + inX * 0.57, roofTop - 0.355, gz));
  }
  for (let i = -2; i <= 2; i++) deco.add(meterBox(0.26, 0.875, 0.32), materials.stone, place(i * gIn / 6, roofTop - 0.3625, gz));
  deco.add(meterBox(beamLen + 0.6, 0.16, 0.7), materials.wood, place(0, gEave - 0.08, gz));
  for (const s of [-1, 1]) deco.add(meterBox(beamLen + 1.2, 0.14, 0.08), materials.wood, place(0, gEave - 0.03, gz + s * 1.29));
  for (const s of [-1, 1]) deco.add(knob, materials.brass, place(s * (beamLen + 1.3) / 2, roofTop + 2.98, gz, 0, [1.3, 1.3, 1.3]));
  // 돌 들보 위 ~ 지붕 밑 하늘이 뚫려 지붕이 떠 보이던 것(태현님 12-22 '붕 떠있는 느낌 없게'): 전체 길이 판벽으로 막고, 밑보 · 샛기둥 · 처마 밑 받침(공포)으로 면을 나눔
  const wallH = gEave - 0.16 - gTop, wallY = gTop + wallH / 2;
  deco.add(meterBox(beamLen - 0.3, wallH, 0.5), materials.stone, place(0, wallY, gz));
  deco.add(meterBox(beamLen - 0.2, 0.14, 0.62), materials.wood, place(0, gTop + 0.07, gz));
  for (let i = -2; i <= 2; i++) if (i) deco.add(meterBox(0.2, wallH, 0.58), materials.wood, place(i * gIn / 6, wallY, gz));
  const nBr = Math.round((beamLen - 0.8) / 0.9); for (let i = 0; i <= nBr; i++) deco.add(meterBox(0.22, 0.2, 0.68), materials.wood, place(-(beamLen - 0.8) / 2 + i * (beamLen - 0.8) / nBr, gEave - 0.26, gz));
  const gateSign = signCanvas(1024, 256, (x, w, h) => { x.fillStyle = '#1f2438'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b36a'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); drawFittedCanvasText(x, tr('signCloister'), w / 2, h / 2, w - 120, { baseSize: 132, minSize: 54, weight: '800', color: '#ffd88f', align: 'center' }); });
  redraws.push(gateSign.redraw);
  const board = new T.Mesh(new T.PlaneGeometry(4.2, 1.05), new T.MeshBasicMaterial({ map: gateSign.tex, toneMapped: false })); board.position.set(0, roofTop + 1.25, gz - 0.42); board.rotation.y = Math.PI; statics.add(board);
  const board2 = new T.Mesh(board.geometry, board.material); board2.position.set(0, roofTop + 1.25, gz + 0.42); statics.add(board2); // clone() 뒤 rotation.y 를 바꿔도 앞쪽을 보고 판자 안에 묻혀, 회랑 쪽에서 글씨가 안 보이던 것
  for (const gp of gatePosts) { const lx = gp.x * 0.86, lz = gp.z - 1.4; lantern(lx, 0.20, lz, true); }

  // ---------- 4) 새 정원: 바닥 돌판 · 벽 앞 등불 · 표지석 · 꽃(정원마다 다른 색)
  // 바닥: 지금 길과 같은 돌판 무늬(8칸 = 5.44 m 반복)를 그림 한 장으로 구워 평평한 판에 입힘. 진짜 돌판으로 6천 m²를 깔면
  // 꼭짓점 약 110만 개 · 53 MB(지금 길 전체가 33만 개 · 15.7 MB)라 폰에 무거움. 높이는 지금 길 윗면과 같은 .005, 옆면은 모래까지.
  const floorMap = paverTexture(materials, stonePavers(0.68, c.paver?.jointWidth ?? 0.028, c.paver?.depth ?? 0.17));
  const floorMat = new T.MeshStandardMaterial({ color: 0xc5b9a8, map: floorMap, bumpMap: floorMap, bumpScale: 0.008, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); // 지금 입구 길 돌판과 겹치는 곳은 지금 길이 보이게
  const floor = new T.Mesh(floorGeometry(P), floorMat); floor.name = 'T1X 돌판 바닥(정원 · 회랑 · 길)'; floor.receiveShadow = true; statics.add(floor);
  for (const l of P.lamps) lantern(l.x, 0.20, l.z, true);
  const signPost = roundedBox(0.74, 0.74, 0.22), labelSprites = []; // 하늘 이름표는 app 의 labels 묶음에 넣음(위에서 보기 · 자리 찾기 때만 보임)
  for (const s of P.signs) {
    const sc = signCanvas(512, 256, (x, w, h) => { x.fillStyle = '#ede5d4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8926a'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16); drawFittedCanvasText(x, tr('signGarden', String(s.num)), w / 2, h / 2, w - 64, { baseSize: 106, minSize: 46, weight: '800', color: '#1f1912', align: 'center' }); });
    redraws.push(sc.redraw);
    deco.add(signPost, materials.stone, place(s.x, 0.20, s.z, s.angle));
    const text = new T.Mesh(new T.PlaneGeometry(0.65, 0.28), new T.MeshBasicMaterial({ map: sc.tex, toneMapped: false })); text.position.set(s.x - Math.sin(s.angle) * 0.12, 0.38, s.z - Math.cos(s.angle) * 0.12); text.rotation.y = s.angle + Math.PI; statics.add(text);
    const g = P.gardens.find((q) => q.num === s.num), sp = new T.Sprite(new T.SpriteMaterial({ map: sc.tex, depthTest: false })); sp.position.set(g.x, 6.6, g.z); sp.scale.set(3.6, 1.8, 1); labelSprites.push(sp);
  }
  // 꽃 무더기는 따로 안 그림: 새 정원 화단(P.flowers 자리)도 기존 수국 화단(hydrangea.js)으로 app.js 가 그림(2026-12-22 화단 통일)
  deco.finish();
  for (const o of statics.children) if (o.isInstancedMesh) { o.castShadow = false; o.userData.slotIds = undefined; }
  window.addEventListener('petstarway-lang-change', () => { for (const fn of redraws) fn(); });

  // ---------- 5) 누른 칸 표시(금빛 테두리, 5초) + '곧 열려요'
  const hl = new T.Group(); hl.visible = false; hl.name = 'T1X 고른 칸'; root.add(hl);
  { const gold = new T.MeshBasicMaterial({ color: 0xffcf7a, toneMapped: false }), bar = new T.PlaneGeometry(1, 1), Wf = 0.6, Hf = 0.54, b = 0.018, fz = -0.432;
    for (const [w, h, x, y] of [[Wf + b, b, 0, Hf / 2], [Wf + b, b, 0, -Hf / 2], [b, Hf, -Wf / 2, 0], [b, Hf, Wf / 2, 0]]) { const m = new T.Mesh(bar, gold); m.scale.set(w, h, 1); m.rotation.y = Math.PI; m.position.set(x, y, fz); hl.add(m); }
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 20, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(0.62, 'rgba(255,206,120,.32)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const halo = new T.Mesh(new T.PlaneGeometry(0.92, 0.84), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.rotation.y = Math.PI; halo.position.set(0, 0, fz - 0.004); hl.add(halo); }
  let hlTimer = 0;
  const slotById = new Map();
  for (const s of P.layout.slots) { s.t1x = true; slotById.set(s.id, s); }
  for (const s of CL.slots) { s.t1x = true; slotById.set(s.id, s); }
  const label = (s) => s.cloister ? `${tr('signCloister')} · ${s.seg}${s.side}-${bays[s.bay].n}-${s.row}-${s.col}` : `${tr('signGarden', String(s.num))} · ${s.wall}-${s.row}-${s.col}`;
  // 2026-12-23 대표 결정: 본섭(계정 연결 cognito)에서는 서버 자리 목록에 새 9,000칸을 넣고 account-config.json features.t1xSeatSales 를 true 로 켤 때까지 '곧 열려요'. 미리보기 · 로컬은 그대로 등록 · 결제
  let salesP = null;
  const sales = () => (salesP ??= import('./account-auth.js').then((m) => m.deployment?.mode !== 'cognito' || m.deployment?.features?.t1xSeatSales === true).catch(() => false));
  function open(slot) {
    hl.position.set(slot.x, slot.y, slot.z); hl.rotation.set(0, slot.yaw, 0); hl.scale.setScalar(k); hl.visible = true; clearTimeout(hlTimer); hlTimer = setTimeout(() => { hl.visible = false; }, 5000);
   
    sales().then((ok) => { if (!ok) notify(tr('t1xSoon', label(slot))); });
    window.dispatchEvent(new CustomEvent('petstarway-t1x-seat', { detail: { id: slot.id } }));
  }

  // ---------- 6) 화면 밖 · 아주 먼 회랑 묶음 빼기(지금 정원과 같은 방식: 보이는 것만 앞에 모아 count 줄임)
  const sphere = new T.Sphere(new T.Vector3(), 5.8), gSphere = new T.Sphere(new T.Vector3(), P.config.gardenEnvelopeRadius + 1); let lastKey = '';
  const setList = (meshes, list, mats, key) => { for (const mesh of meshes) { list.forEach((i, n) => mesh.setMatrixAt(n, mats[i])); mesh.userData[key] = list; mesh.count = list.length; mesh.instanceMatrix.needsUpdate = true; mesh.boundingSphere = null; } }; // 경계구는 광선 검사 때 다시 계산(옛 경계구면 옮겨 간 칸이 안 눌림)
  function update(frustum, force = false, cam = null) {
    const bn = [], bf = [], gn = [], gf = [], d2 = (x, z) => cam ? (x - cam.x) ** 2 + (z - cam.z) ** 2 : 0;
    for (const b of bays) { const d = d2(b.x, b.z); if (!force) { if (d > FAR2) continue; sphere.center.set(b.x, 2.4, b.z); if (!frustum.intersectsSphere(sphere)) continue; } (d < NEAR2 ? bn : bf).push(b.index); }
    P.gardens.forEach((g, i) => { const d = d2(g.x, g.z); if (!force) { if (d > FAR2) return; gSphere.center.set(g.x, 2, g.z); if (!frustum.intersectsSphere(gSphere)) return; } (d < NEAR2 + 300 ? gn : gf).push(i); });
    const key = bn + '|' + bf + '|' + gn + '|' + gf;
    if (key !== lastKey) { setList(near.meshes, bn, bayMatrix, 'bayIndices'); setList(far.meshes, bf, bayMatrix, 'bayIndices'); setList(gm.meshes, gn, gMat, 'gardenIndices'); setList(gmFar.meshes, gf, gMat, 'gardenIndices'); lastKey = key; }
    return gn.length + gf.length + bn.length + bf.length;
  }

  const isSolid = (o) => [materials.stone, materials.backStone].includes(o.material);
  const fullCopy = (mesh) => { const out = new T.InstancedMesh(mesh.geometry, mesh.material, mesh.count), mm = new T.Matrix4(); for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, mm); out.setMatrixAt(i, mm); } out.name = mesh.name + ' (카메라 충돌용)'; return out; };
  const solids = [...gm.meshes.filter((o) => isSolid(o) || o.material === materials.wood), ...bayMeshes.filter(isSolid)].map(fullCopy); // 만든 직후 = 전부 든 상태
  // 회랑 칸 고르기: 광선이 처음 닿은 벽 묶음 조각(틀 · 선반 · 칸 속 무엇이든)의 묶음 안 위치로 칸을 정함.
  // 통로(5 m)에서는 벽을 늘 비스듬히 보게 되어, 칸 안쪽 면만 보던 원래 방식은 옆 기둥에 가려 거의 안 눌림.
  const bayAll = [...near.meshes, ...far.meshes], inv = new T.Matrix4(), lp = new T.Vector3();
  const pickAt = (raycaster, blockers = []) => {
    const hit = raycaster.intersectObjects(bayAll, false)[0]; if (!hit) return null;
    if (blockers.some((o) => o && !bayAll.includes(o.object) && o.distance < hit.distance - 0.05)) return null; // 다른 것이 앞에 있음
    const b = bays[hit.object.userData.bayIndices?.[hit.instanceId]]; if (!b) return null;
    lp.copy(hit.point).applyMatrix4(inv.copy(bayMatrix[b.index]).invert());
    if (lp.z > 0.5 || lp.y < bh - 0.05 || lp.y > bh + tiers * rp + 0.05) return null; // 벽 뒤쪽 · 받침 · 갓돌
    const col = Math.min(cols, Math.max(1, Math.floor((W / 2 - lp.x) / pitch) + 1)), row = Math.min(tiers, Math.max(1, Math.floor((lp.y - bh) / rp) + 1));
    return CL.slotById.get(`T2-${b.code}-R${row}-C${String(col).padStart(2, '0')}`) || null;
  };
  const where = (x, z) => { const w = P.where(x, z); return !w ? null : w.kind === 'garden' ? tr('signGarden', String(w.num)) : tr('signCloister'); };
  const spot = (j) => { const g = P.gardens[j] || P.gardens[0], to = (lx, lz) => P.toW(g, lx, lz), p = to(0, -6.0), t = to(0, 6.0); return { x: p.x, z: p.z, look: { x: t.x, y: 2.2, z: t.z }, message: `✨ ${tr('t1xTeleport', tr('signGarden', String(g.num)))}` }; }; // 화면 언어로(한국어는 받침 따라 로/으로)
  const cloisterSpot = (a0) => { const a = a0 ?? (T1X.cloister.gate + 2.5) / CL.center, /* a0: 회랑 구간 가운데 각도 (2026-12-25 안내 지도) */ b = a + 10 / CL.center; return { x: Math.sin(a) * CL.center, z: Math.cos(a) * CL.center, look: { x: Math.sin(b) * CL.center, y: 1.6, z: Math.cos(b) * CL.center }, message: `✨ ${tr('t1xTeleport', tr('signCloister'))}` }; };
  if (/[?&]debug=1/.test(location.search)) window.__t1x = { P, counts: P.counts, bays: () => bayMeshes[0]?.count ?? 0, force: () => update(null, true) };
  return {
    root, labelSprites, plan: P, counts: P.counts, gardens: P.gardens, slotById, open, sales, label, update, where, spot, cloisterSpot, pickAt,
    picks: [...gm.picks, ...gmFar.picks, ...bayPicks],
    occluders: [...gm.meshes, ...gmFar.meshes, ...near.meshes, ...far.meshes].filter(isSolid),
    solids, // 카메라가 벽을 뚫지 않게: 화면 밖 빼기와 상관없이 늘 전부 든 복사본(장면에 안 넣음)
    blocked: P.blocked, groundAt: P.groundAt,
  };
}

// 여러 BufferGeometry(같은 속성: position · normal · uv, index 있음)를 하나로
function mergeSimple(list) {
  const P = [], N = [], U = [], I = []; let base = 0;
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u.getX(i), u.getY(i)); } for (const ix of g.index.array) I.push(ix + base); base += p.count; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); out.setIndex(I); return out;
}
