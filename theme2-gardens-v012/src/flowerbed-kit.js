// 화단 실사화 공통 키트 (2026-12-14, 테마1·2) — 공 모양 꽃 대신 꽃잎이 보이는 교차 카드 + 잎 덩어리 + 바크 멀칭 흙 + 낮은 테두리돌
// draw call: 흙 1 + 테두리 1 + 식물 1 = 3 (테마 전체). 텍스처: 식물 아틀라스 1장(1024x512, 휴대폰 512x256) + 멀칭 1장(512, 휴대폰 256).
// 사용: const kit = makeBedKit(T, { mobile }); const g = kit.build(beds, opts); scene.add(g); 매 프레임 kit.tick(t)

const CELL = { lavender: 0, daisy: 1, cosmos: 2, rose: 3, leafA: 4, leafB: 5, hydrangea: 6, buds: 7 };

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }

function drawAtlas(cv, W, H) {
  const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  const cw = W / 4, ch = H / 2, k = cw / 256, R = rng(4242);
  const cell = (i, fn) => { g.save(); g.translate((i % 4) * cw, Math.floor(i / 4) * ch); g.scale(k, k); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); fn(); g.restore(); };
  const stem = (x0, y0, x1, y1, w = 2.2, c = '#3f5a2e') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (R() - 0.5) * 18, (y0 + y1) / 2, x1, y1); g.stroke(); };
  const leaf = (x, y, len, wid, ang, c1, c2) => { g.save(); g.translate(x, y); g.rotate(ang); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, c2); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.45, -wid, len, 0); g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.fill(); g.strokeStyle = 'rgba(20,40,15,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.92, 0); g.stroke(); g.restore(); };
  const petalFlower = (x, y, r, n, col, dark, center, cr, open = 1) => {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + R() * 0.2; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.55 + 0.45 * open); const gr = g.createLinearGradient(0, 0, r, 0); gr.addColorStop(0, dark); gr.addColorStop(0.35, col); gr.addColorStop(1, col); g.fillStyle = gr; g.beginPath(); g.ellipse(r * 0.5, 0, r * 0.52, r * (0.17 + 0.6 / n), 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    if (center) { const gr = g.createRadialGradient(x - cr * 0.3, y - cr * 0.3, 0, x, y, cr); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, center); g.fillStyle = gr; g.beginPath(); g.arc(x, y, cr, 0, Math.PI * 2); g.fill(); }
  };
  // 0 라벤더: 가는 줄기 끝에 보랏빛 꽃이삭
  cell(0, () => { for (let i = 0; i < 15; i++) { const x0 = 128 + (R() - 0.5) * 60, x1 = 128 + (R() - 0.5) * 210, top = 22 + R() * 70; stem(x0, 256, x1, top + 40, 1.8, '#5d7048'); for (let j = 0; j < 14; j++) { const t = j / 14, yy = top + t * 62, xx = x1 + (x0 - x1) * t * 0.12, rr = 5.2 - t * 1.8; g.fillStyle = `hsl(${262 + R() * 14},${42 + R() * 18}%,${46 + R() * 16 - t * 10}%)`; g.beginPath(); g.ellipse(xx + (R() - 0.5) * 5, yy, rr, rr * 1.35, 0, 0, Math.PI * 2); g.fill(); } } for (let i = 0; i < 10; i++) leaf(128 + (R() - 0.5) * 80, 250, 50 + R() * 30, 3.5, -Math.PI / 2 + (R() - 0.5) * 1.3, '#8a9c78', '#4a5c3c'); });
  // 1 데이지: 흰 꽃잎 + 노란 중심, 줄기와 잎
  cell(1, () => { for (let i = 0; i < 8; i++) leaf(128 + (R() - 0.5) * 90, 252, 60 + R() * 40, 9, -Math.PI / 2 + (R() - 0.5) * 1.6, '#6f9a4c', '#35562a'); for (let i = 0; i < 6; i++) { const x = 40 + R() * 176, y = 40 + R() * 120; stem(128 + (R() - 0.5) * 40, 256, x, y, 2.2); petalFlower(x, y, 24 + R() * 10, 18, '#fbfbf4', '#d9d7cc', '#e0a81c', 8, 0.55 + R() * 0.45); } });
  // 2 코스모스: 분홍·자주 8장 꽃잎, 가는 깃털 잎
  cell(2, () => { for (let i = 0; i < 14; i++) { const x = 128 + (R() - 0.5) * 200, y = 70 + R() * 180; stem(128, 256, x, y, 1.2, '#4f7a38'); } for (let i = 0; i < 5; i++) { const x = 34 + R() * 188, y = 26 + R() * 110; stem(128 + (R() - 0.5) * 50, 256, x, y, 1.8); const hue = [330, 318, 345, 300][i % 4]; petalFlower(x, y, 30 + R() * 10, 8, `hsl(${hue},${60 + R() * 20}%,${66 + R() * 12}%)`, `hsl(${hue},70%,40%)`, '#c88a12', 6.5, 0.6 + R() * 0.4); } g.fillStyle = '#6b8f3a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(40 + R() * 176, 60 + R() * 120, 5, 8, 0, 0, Math.PI * 2); g.fill(); } });
  // 3 장미 관목: 짙은 잎 덩어리 + 겹꽃 장미
  cell(3, () => { for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, rr = R() * 105; leaf(128 + Math.cos(a) * rr * 0.9, 150 + Math.sin(a) * rr * 0.75, 22 + R() * 14, 10, R() * 6.28, R() < 0.5 ? '#4c7a37' : '#2f5427', '#1d3818'); } for (let i = 0; i < 7; i++) { const x = 50 + R() * 156, y = 70 + R() * 120, r = 15 + R() * 9, hue = [352, 345, 2, 335][i % 4]; for (let j = 4; j >= 0; j--) { const rr = r * (0.35 + j * 0.17); g.fillStyle = `hsl(${hue},${62 + j * 3}%,${30 + j * 7}%)`; g.beginPath(); g.ellipse(x + (R() - 0.5) * 2, y + (R() - 0.5) * 2, rr, rr * 0.85, R(), 0, Math.PI * 2); g.fill(); g.strokeStyle = `hsla(${hue},60%,18%,0.45)`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, rr * 0.8, R() * 3, R() * 3 + 2.2); g.stroke(); } } });
  // 4 잎 덩어리 A: 밝은 피침형 잎
  cell(4, () => { for (let i = 0; i < 46; i++) { const base = 128 + (R() - 0.5) * 70; leaf(base, 254, 70 + R() * 90, 8 + R() * 6, -Math.PI / 2 + (R() - 0.5) * 2.0, R() < 0.5 ? '#78a352' : '#5d8a3f', '#2c4a22'); } });
  // 5 잎 덩어리 B: 넓고 짙은 잎 (호스타 느낌)
  cell(5, () => { for (let i = 0; i < 22; i++) { const base = 128 + (R() - 0.5) * 90; leaf(base, 254, 60 + R() * 70, 20 + R() * 10, -Math.PI / 2 + (R() - 0.5) * 2.3, R() < 0.5 ? '#3f6e3a' : '#2e5a33', '#16301a'); } });
  // 6 수국: 작은 네 꽃잎이 모인 둥근 꽃송이 + 큰 잎
  cell(6, () => { for (let i = 0; i < 14; i++) leaf(128 + (R() - 0.5) * 100, 245, 55 + R() * 35, 18, -Math.PI / 2 + (R() - 0.5) * 2.6, '#4f7f3f', '#243f1c'); for (let h = 0; h < 3; h++) { const cx = 70 + h * 58 + (R() - 0.5) * 20, cy = 80 + R() * 50, cr = 42 + R() * 10, hue = 220 + R() * 60; for (let i = 0; i < 90; i++) { const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * cr, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.85, sh = 1 - rr / cr * 0.35 - (y - cy + cr) / (cr * 2) * 0.25; g.fillStyle = `hsl(${hue + (R() - 0.5) * 20},${45 + R() * 15}%,${(52 + R() * 12) * sh}%)`; for (let p = 0; p < 4; p++) { const pa = p * Math.PI / 2 + R(); g.beginPath(); g.ellipse(x + Math.cos(pa) * 3.6, y + Math.sin(pa) * 3.6, 3.6, 2.4, pa, 0, Math.PI * 2); g.fill(); } } } });
  // 7 봉오리·시든 꽃·풀잎 섞음
  cell(7, () => { for (let i = 0; i < 26; i++) leaf(128 + (R() - 0.5) * 60, 254, 90 + R() * 90, 3.2, -Math.PI / 2 + (R() - 0.5) * 1.2, '#7b9a57', '#3d5a2b'); for (let i = 0; i < 7; i++) { const x = 40 + R() * 176, y = 40 + R() * 110; stem(128 + (R() - 0.5) * 30, 256, x, y, 1.6); if (i % 3 === 2) petalFlower(x, y, 16, 7, '#a98863', '#6b5236', '#5a4426', 4, 0.35); else { g.fillStyle = i % 2 ? '#d6668f' : '#f2efe4'; g.beginPath(); g.ellipse(x, y, 5, 9, (R() - 0.5) * 0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4f7a38'; g.beginPath(); g.ellipse(x, y + 7, 5, 4, 0, 0, Math.PI); g.fill(); } } });
}

function drawMulch(cv, S) {
  const g = cv.getContext('2d'), R = rng(777);
  g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < S * 1.4; i++) { const x = R() * S, y = R() * S, w = (3 + R() * 9) * S / 512, h = (1.5 + R() * 3) * S / 512, l = 14 + R() * 22; g.fillStyle = `hsl(${20 + R() * 14},${30 + R() * 25}%,${l}%)`; g.save(); g.translate(x, y); g.rotate(R() * Math.PI); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
  for (let i = 0; i < 18; i++) { const x = R() * S, y = R() * S, r = (20 + R() * 50) * S / 512, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(15,10,6,0.35)'); gr.addColorStop(1, 'rgba(15,10,6,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < S / 2; i++) { g.fillStyle = `rgba(${150 + R() * 60},${130 + R() * 40},${100 + R() * 30},0.35)`; g.fillRect(R() * S, R() * S, 1.2, 1.2); }
}

// 같은 화면(휴대폰/PC)에서는 아틀라스·멀칭 텍스처와 재질을 한 번만 만들고 같이 씀 (텍스처 메모리 중복 방지)
const _bedKits = new Map();
export function makeBedKit(T, { mobile = false } = {}) { const k = mobile ? 'm' : 'd'; if (!_bedKits.has(k)) _bedKits.set(k, _makeBedKit(T, { mobile })); return _bedKits.get(k); }
function _makeBedKit(T, { mobile = false } = {}) {
  const AW = mobile ? 512 : 1024, AH = AW / 2, MS = mobile ? 256 : 512;
  const ac = document.createElement('canvas'); ac.width = AW; ac.height = AH; drawAtlas(ac, AW, AH);
  const atlas = new T.CanvasTexture(ac); atlas.colorSpace = T.SRGBColorSpace; atlas.anisotropy = 4; atlas.generateMipmaps = true;
  const mc = document.createElement('canvas'); mc.width = mc.height = MS; drawMulch(mc, MS);
  const mulch = new T.CanvasTexture(mc); mulch.colorSpace = T.SRGBColorSpace; mulch.wrapS = mulch.wrapT = T.RepeatWrapping; mulch.anisotropy = 4;
  const U = { uT: { value: 0 } };
  // 식물 카드: 세 장을 60°씩 엇갈려 세움(밑변 y=0, 높이 1, 폭 1)
  const cardGeo = (() => { const p = [], uv = [], ix = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, b = p.length / 3; p.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(new Array(p.length / 3).fill(0).flatMap(() => [0, 1, 0]), 3)); g.setIndex(ix); return g; })();
  const plantMat = new T.MeshStandardMaterial({ map: atlas, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.82, metalness: 0 });
  plantMat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = U.uT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCell;\nuniform float uT;\nvarying float vH;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = (uv * vec2(0.98, 0.98) + vec2(0.01) + vec2(mod(aCell, 4.0), 1.0 - floor(aCell / 4.0))) / vec2(4.0, 2.0);\n#endif\nvH = uv.y;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 ip = vec3(instanceMatrix[3]); float sw = sin(uT * 1.7 + ip.x * 0.9 + ip.z * 0.7) * 0.6 + sin(uT * 2.9 + ip.x * 1.7) * 0.4; transformed.x += sw * 0.07 * uv.y * uv.y; transformed.z += sw * 0.04 * uv.y * uv.y; }');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.55, vH)); // 아랫잎 어둡게(가짜 AO)')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.06 * smoothstep(0.35, 1.0, vH); // 꽃잎 반투명 느낌(약하게)');
  };
  plantMat.customProgramCacheKey = () => 'bedkit-plant-2';
  const soilGeo = (() => { const g = new T.CircleGeometry(1, 32); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, 0.035 * (1 - r * r)); } g.computeVertexNormals(); return g; })();
  const soilMat = new T.MeshStandardMaterial({ map: mulch, roughness: 0.97, metalness: 0, color: 0xffffff });
  return {
    atlas, mulch, uniforms: U, CELL,
    tick(t) { U.uT.value = t; },
    // beds: [{ x, y, z, rx, rz, yaw, seed }] y = 땅 높이. opts: { species:[...], curbColor, curbH, curbW, density, spill }
    build(beds, opts = {}) {
      const root = new T.Group(); root.name = 'Realistic flower beds (kit)';
      const species = opts.species || ['lavender', 'daisy', 'cosmos', 'rose', 'hydrangea'];
      const curbH = opts.curbH ?? 0.1, curbW = opts.curbW ?? 0.11, dens = (opts.density ?? 13) * (mobile ? 0.5 : 1);
      // 1) 흙(멀칭)
      const soil = new T.InstancedMesh(soilGeo, soilMat, beds.length); soil.name = 'Bed mulch soil'; soil.receiveShadow = true;
      const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      beds.forEach((b, i) => { m4.compose(new T.Vector3(b.x, b.y + curbH * 0.45, b.z), q.setFromAxisAngle(up, b.yaw || 0), new T.Vector3(b.rx, 1, b.rz)); soil.setMatrixAt(i, m4); });
      root.add(soil);
      // 2) 테두리돌: 타원 둘레를 따라 낮은 돌 띠, 돌 단위로 색·높이 조금씩 다르게 (한 지오메트리로 합침)
      const P = [], C = [], I = []; const base = new T.Color(opts.curbColor ?? 0xd9c7b8);
      for (const b of beds) {
        const R = rng((b.seed || 1) * 977 + 13), cs = Math.cos(b.yaw || 0), sn = Math.sin(b.yaw || 0);
        const perim = Math.PI * (3 * (b.rx + b.rz) - Math.sqrt((3 * b.rx + b.rz) * (b.rx + 3 * b.rz)));
        const nSt = Math.max(10, Math.round(perim / 0.32));
        for (let s = 0; s < nSt; s++) {
          const t0 = (s + 0.04) / nSt * Math.PI * 2, t1 = (s + 0.96) / nSt * Math.PI * 2, h = curbH * (0.85 + R() * 0.3), shade = 0.86 + R() * 0.2, col = base.clone().multiplyScalar(shade);
          const ring = []; for (const t of (mobile ? [t0, t1] : [t0, (t0 + t1) / 2, t1])) { const ex = Math.cos(t) * b.rx, ez = Math.sin(t) * b.rz; let nx = Math.cos(t) / b.rx, nz = Math.sin(t) / b.rz; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl; const pts = [[0, -0.04], [0, h - 0.015], [0.015, h], [curbW - 0.015, h], [curbW, h - 0.015], [curbW, -0.04]].map(([o, y]) => { const lx = ex + nx * o, lz = ez + nz * o; return [b.x + lx * cs + lz * sn, b.y + y, b.z - lx * sn + lz * cs]; }); ring.push(pts); }
          // 측면 3구간 + 양 끝 마구리
          for (let r = 0; r < ring.length - 1; r++) for (let j = 0; j < 5; j++) { const v = P.length / 3; for (const pt of [ring[r][j], ring[r + 1][j], ring[r + 1][j + 1], ring[r][j + 1]]) { P.push(...pt); C.push(col.r, col.g, col.b); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); }
          for (const r of [0, ring.length - 1]) { const v = P.length / 3; for (const pt of ring[r]) { P.push(...pt); C.push(col.r * 0.9, col.g * 0.9, col.b * 0.9); } I.push(v, v + 1, v + 2, v, v + 2, v + 3, v, v + 3, v + 4, v, v + 4, v + 5); }
        }
      }
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); cg.setIndex(I); cg.computeVertexNormals();
      const curb = new T.Mesh(cg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: T.DoubleSide })); curb.name = 'Bed edging stones'; curb.receiveShadow = true; curb.castShadow = false; root.add(curb);
      // 3) 식물: 같은 종끼리 무리, 키 큰 것은 가운데, 낮은 것·잎은 가장자리
      const items = [];
      const TALL = { lavender: [0.55, 0.8, 0.55], cosmos: [0.65, 0.95, 0.6], rose: [0.5, 0.72, 0.7], hydrangea: [0.5, 0.7, 0.7], daisy: [0.3, 0.42, 0.45], buds: [0.35, 0.5, 0.45] };
      for (const b of beds) {
        const R = rng((b.seed || 1) * 7919 + 3), k = 2 + Math.floor(R() * 3), pick = species.slice().sort(() => R() - 0.5).slice(0, Math.min(k, species.length));
        pick.sort((a, c) => TALL[c][1] - TALL[a][1]); // 첫 종이 제일 키 큼 → 가운데
        const r0 = opts.minR || 0, area = Math.PI * b.rx * b.rz * (1 - r0 * r0), n = Math.round(area * dens), cs = Math.cos(b.yaw || 0), sn = Math.sin(b.yaw || 0), a0 = R() * 6.28;
        for (let i = 0; i < n; i++) {
          const rr = Math.sqrt(r0 * r0 + (1 - r0 * r0) * (i + 0.5) / n) * 0.97, th = i * 2.39996 + a0 + (R() - 0.5) * 0.5, r = Math.min(0.99, rr + (R() - 0.5) * 0.08);
          const leafy = R() < 0.48 || r > 0.9; // 잎이 꽃보다 많게, 가장자리는 잎
          let sp; if (leafy) sp = R() < 0.6 ? 'leafA' : 'leafB'; else { const zone = r < 0.5 ? 0 : (pick.length > 1 ? 1 + Math.floor(((th % 6.283) + 6.283) % 6.283 / 6.283 * (pick.length - 1)) : 0); sp = pick[Math.min(zone, pick.length - 1)]; if (R() < 0.1) sp = 'buds'; }
          const lx = Math.cos(th) * r * b.rx, lz = Math.sin(th) * r * b.rz, x = b.x + lx * cs + lz * sn, z = b.z - lx * sn + lz * cs;
          const T3 = TALL[sp] || [0.24, 0.4, 0.5], edgeLow = 1 - 0.35 * r;
          const h = (T3[0] + R() * (T3[1] - T3[0])) * (leafy ? 0.75 + (1 - r) * 0.5 : edgeLow), w = T3[2] * (0.8 + R() * 0.45) * (leafy ? 1.1 : 1);
          items.push({ x, y: b.y + curbH * 0.4, z, h, w, yaw: R() * 6.28, tilt: (R() - 0.5) * 0.22, cell: CELL[sp], tint: 0.86 + R() * 0.24 });
        }
      }
      const plants = new T.InstancedMesh(cardGeo, plantMat, items.length); plants.name = 'Bed plants (petal cards)'; plants.receiveShadow = true; plants.castShadow = false;
      const cellA = new Float32Array(items.length), col = new T.Color();
      items.forEach((it, i) => { m4.compose(new T.Vector3(it.x, it.y, it.z), new T.Quaternion().setFromEuler(new T.Euler(it.tilt, it.yaw, it.tilt * 0.6)), new T.Vector3(it.w, it.h, it.w)); plants.setMatrixAt(i, m4); cellA[i] = it.cell; plants.setColorAt(i, col.setScalar(it.tint)); });
      plants.geometry = cardGeo.clone(); plants.geometry.setAttribute('aCell', new T.InstancedBufferAttribute(cellA, 1));
      plants.computeBoundingSphere(); soil.computeBoundingSphere(); root.add(plants);
      plants.onBeforeRender = () => { U.uT.value = performance.now() / 1000; }; // 바람: 따로 tick을 안 불러도 흔들림
      root.userData.stats = { beds: beds.length, plants: items.length, curbTris: I.length / 3, plantTris: items.length * 6, soilTris: beds.length * 32 };
      return root;
    },
  };
}
