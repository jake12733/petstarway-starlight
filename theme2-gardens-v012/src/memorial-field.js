// 기억의 정원 · 별빛 등불 (2026-12-22 김민찬 대표 · 윤태현 지시: 포탈문 없이 넓은 테마 곳곳에 추모 공간을 주변 분위기에 맞게 자연스럽게 · 고르게, 고급스럽게).
// 예전 '별빛 추모관'(금빛 대문 + 실내 홀 7곳)을 대신함. 테마마다 등불 60개 묶음 168개(= 10,080개)를 길가 · 담 밑 · 잔디 정원에 흩어 둠(자리: memorial-field-data.js).
// 묶음마다 꾸밈: 테마 재질 등불(memorial-field-kit.js) · 두 겹 바닥 · 깎은 테두리 · 모서리 기둥 머리 장식 · 양 끝 꽃 무더기, 구역마다 큰 표지 등 1개.
// 자리 번호는 예전 그대로(접두-M구역-묶음-칸-단) → 서버 자리 목록 · 결제 파일은 그대로. 묶음 i → ww = (i+1)/2, 홀수 A · 짝수 B. 묶음 안 순서 = (단-1)×10 + 칸.
// createMemorialHalls 와 같은 기능 목록이라 테마 파일은 만드는 줄만 바꿈. 실내가 없어 inHall 은 늘 0, update · enter · leave 는 순간이동 없음.
// 성능(oNR2 기준: 폰 그리기 2000 · 삼각형 800만 · 텍스처 300MB): 텍스처 0, 재질 3개(몸통 · 빛 · 번짐), 구역마다 몸통 · 빛 · 번짐 3번 + 꾸밈 7번 ≈ 그리기 28번,
//   가까이(kit.near: 12m 안 가장 가까운 48개)는 실사 등불(1개 3천 삼각형 이하 · 텍스처 0)로 바꿔 그림(+그리기 3~4번 · +삼각형 13만 이하).
//   삼각형 ≈ 등불 (몸통 ≤56 + 빛 ≤24) × 10,080 + 꾸밈 약 5만. 번짐 판은 등록된 등불만, 카메라를 보게 하는 건 버텍스 셰이더(화면 크기 상한 46px).
import { lanternKit } from './memorial-field-kit.js?v=20261222mf2'; // 등불 모양(benkAh0, 테마별 동네 모습)
import { decoKit } from './memorial-field-deco.js?v=20261222mf1'; // 묶음 꾸밈(모서리 기둥 · 꽃 · 안쪽 단 색 · 빈자리 빛 색)
import { FIELD } from './memorial-field-data.js?v=20261222mf2';
import { HALL, hallSeatLabel } from './memorial-halls.js?v=20261222mf1';

const p2 = (n) => String(n).padStart(2, '0');
const yawTo = (x, z, lx, lz) => Math.atan2(-(lx - x), -(lz - z));
const local = (x, z, ry, u, w) => [x + u * Math.cos(ry) + w * Math.sin(ry), z - u * Math.sin(ry) + w * Math.cos(ry)];
const COL = { on: [1, 0.72, 0.42], mine: [1, 0.86, 0.32] };
const TXT = { zone: (h) => `🏮 ${h.ko} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요.` }; // 한국어로 넘기면 화면 번역기(starlight-halls-i18n.js)가 9개 언어로 바꿈
// 묶음 안 등불 위치 (묶음 앞 가운데 기준, u 오른쪽 · w 앞쪽 +): s = 0~59
export function slotLocal(cols, s, p, b) { const col = s % cols, row = Math.floor(s / cols); return [-(cols * p) / 2 + (col + 0.5) * p, -b - (row + 0.5) * p]; }

export function createMemorialField({ T, scene, prefix, halls, palette = 'india', notify = () => {}, langIdx = () => 0, obs = null }) {
  // (2026-12-22 밤) 기억의 정원을 지움: 구역이 없으면 아무것도 그리지 않고 같은 기능 목록만 돌려줌
  if (!halls?.length) return { halls: [], count: 0, floorY: 0, inHall: 0, field: true, units: 0, has: () => false, get: () => undefined, enter: () => null, leave: () => null, update: () => null, blocked: () => false, outBlocked: () => false, pick: () => null, mark: () => {}, paint: () => {}, stand: () => null, viewFor: () => null, hallView: () => null, seatList: () => [], setFocus: () => {}, label: (id, l = 0) => hallSeatLabel([], id, l), dispose: () => {} };
  const D = FIELD[prefix]; if (!D) throw new Error(`no memorial field ${prefix}`);
  const P = D.p, B = D.b, sc = P / 0.5, ps = Math.max(0.55, sc);
  const kit = { ...decoKit(T, palette), ...lanternKit(T, palette) }, OFF = kit.off;
  const BED = 0.05, BED_IN = 0.062, CT = Math.min(0.1, B * 0.7), CH = 0.13; // 바닥 · 안쪽 단 윗면, 테두리 두께 · 높이
  const root = new T.Group(); root.name = 'mf-field'; scene.add(root);
  const owned = [kit.body, kit.light, kit.post, kit.flower];
  const mSolid = new T.MeshLambertMaterial({ vertexColors: true }), mLight = new T.MeshBasicMaterial({ vertexColors: true });
  const glowM = new T.ShaderMaterial({
    uniforms: { uR: { value: kit.glowR * Math.max(0.6, sc) }, uH: { value: 800 }, uMax: { value: 46 }, uT: { value: 0 } },
    vertexShader: 'attribute vec3 iPos; attribute vec3 iCol; uniform float uR; uniform float uH; uniform float uMax; uniform float uT; varying vec2 vUv; varying vec3 vC; varying float vA;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(iPos, 1.0); float d = max(-mv.z, 0.1); float r = uR; float px = r * projectionMatrix[1][1] / d * uH * 0.5; if (px > uMax) r *= uMax / px; mv.xy += position.xy * r; vA = smoothstep(1.2, 4.0, d) * (1.0 - smoothstep(70.0, 120.0, d)) * (0.86 + 0.14 * sin(uT * 2.3 + iPos.x * 1.7 + iPos.z * 2.1)); vUv = uv; vC = iCol; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec2 vUv; varying vec3 vC; varying float vA;\nvoid main(){ float q = length(vUv - 0.5) * 2.0; float a = 1.0 - smoothstep(0.0, 1.0, q); a = a * a * vA; gl_FragColor = vec4(vC * a, a); }',
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  owned.push(mSolid, mLight, glowM);
  const box = new T.BoxGeometry(1, 1, 1); box.deleteAttribute('uv'); box.setAttribute('color', new T.BufferAttribute(new Float32Array(box.attributes.position.count * 3).fill(1), 3)); owned.push(box);
  const quad = new T.PlaneGeometry(2, 2); owned.push(quad);
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), s4 = new T.Vector3(), up = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), col = new T.Color(), white = new T.Color(1, 1, 1);
  const inst = (geo, mat, n, name) => { const im = new T.InstancedMesh(geo, mat, n); im.name = name; im.setColorAt(0, white); return im; };
  const done = (im) => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); root.add(im); return im; };
  // ---- 묶음 · 등불 자리 ----
  const byId = new Map(), Z = new Map(), units = [];
  for (const [k, i, x, z, ry, y, cols, rows] of D.u) {
    const w = Math.ceil(i / 2), face = i % 2 ? 'A' : 'B', L = cols * P + 2 * B, Dp = rows * P + 2 * B;
    const un = { k, i, x, z, ry, y, cols, rows, L, D: Dp, nx: Math.sin(ry), nz: Math.cos(ry) }; units.push(un);
    if (!Z.has(k)) Z.set(k, { k, list: [], units: [] }); Z.get(k).units.push(un);
    for (let r = 1; r <= HALL.rows; r++) for (let c = 1; c <= HALL.cols; c++) {
      const s = (r - 1) * HALL.cols + (c - 1), [lu, lw] = slotLocal(cols, s, P, B), [sx, sz] = local(x, z, ry, lu, lw);
      const st = { id: `${prefix}-M${p2(k)}-${p2(w)}${face}-${p2(c)}-${r}`, k, w, face, c, row: r, no: s + 1, unit: i, x: sx, y: y + BED_IN, z: sz, ry, un, lu, lw };
      byId.set(st.id, st); Z.get(k).list.push(st);
    }
  }
  const zones = halls.map((h) => ({ ...h }));
  // ---- 구역마다 등불 몸통 · 빛 · 번짐 ----
  for (const zn of Z.values()) {
    const n = zn.list.length;
    zn.body = inst(kit.body, mSolid, n, `mf-body-${zn.k}`); zn.light = inst(kit.light, mLight, n, `mf-light-${zn.k}`);
    zn.list.forEach((st, j) => { q4.setFromAxisAngle(up, st.ry); m4.compose(v3.set(st.x, st.y, st.z), q4, s4.set(sc, sc, sc)); zn.body.setMatrixAt(j, m4); zn.light.setMatrixAt(j, m4); zn.body.setColorAt(j, white); zn.light.setColorAt(j, col.setRGB(...OFF)); });
    done(zn.body); done(zn.light);
    const g = new T.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.getAttribute('position')); g.setAttribute('uv', quad.getAttribute('uv'));
    g.setAttribute('iPos', new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('iCol', new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); g.instanceCount = 0;
    g.boundingSphere = zn.body.boundingSphere.clone(); g.boundingSphere.radius += 1.5;
    zn.glow = new T.Mesh(g, glowM); zn.glow.name = `mf-glow-${zn.k}`; zn.glow.renderOrder = 5; zn.glow.visible = false;
    zn.glow.onBeforeRender = (r) => { glowM.uniforms.uH.value = r.domElement.height || 800; };
    root.add(zn.glow); owned.push(g);
  }
  // ---- 꾸밈 (모든 묶음 한 번에): 바닥 · 안쪽 단 · 테두리 · 모서리 기둥 · 꽃 ----
  const nU = units.length;
  const bed = inst(box, mSolid, nU, 'mf-bed'), bedIn = inst(box, mSolid, nU, 'mf-bed-in'), curb = inst(box, mSolid, nU * 4, 'mf-curb');
  const post = inst(kit.post, mSolid, nU * 4, 'mf-post'), flower = inst(kit.flower, mSolid, nU * 2, 'mf-flower');
  const cBed = new T.Color(kit.bed), cIn = new T.Color(kit.bedIn), cCurb = new T.Color(kit.curb);
  units.forEach((u, j) => {
    q4.setFromAxisAngle(up, u.ry);
    const put = (im, idx, lu, lw, y, sx, sy, sz, c) => { const [px, pz] = local(u.x, u.z, u.ry, lu, lw); m4.compose(v3.set(px, u.y + y, pz), q4, s4.set(sx, sy, sz)); im.setMatrixAt(idx, m4); im.setColorAt(idx, c); };
    const ins = Math.min(B * 0.6, 0.09);
    put(bed, j, 0, -u.D / 2, BED / 2 - 0.02, u.L, BED + 0.04, u.D, cBed);
    put(bedIn, j, 0, -u.D / 2, BED_IN - 0.01, u.L - 2 * ins, 0.02, u.D - 2 * ins, cIn);
    put(curb, j * 4, 0, -CT / 2, CH / 2 - 0.02, u.L, CH + 0.04, CT, cCurb); put(curb, j * 4 + 1, 0, -u.D + CT / 2, CH / 2 - 0.02, u.L, CH + 0.04, CT, cCurb);
    put(curb, j * 4 + 2, -u.L / 2 + CT / 2, -u.D / 2, CH / 2 - 0.02, CT, CH + 0.04, u.D - 2 * CT, cCurb); put(curb, j * 4 + 3, u.L / 2 - CT / 2, -u.D / 2, CH / 2 - 0.02, CT, CH + 0.04, u.D - 2 * CT, cCurb);
    let q = 0; for (const a of [-1, 1]) for (const w of [-CT / 2, -u.D + CT / 2]) put(post, j * 4 + q++, a * (u.L / 2 - CT / 2), w, CH, ps, ps, ps, white);
    for (const a of [-1, 1]) put(flower, j * 2 + (a > 0 ? 1 : 0), a * (u.L / 2 + 0.13 * ps), -u.D / 2, 0, ps, ps, ps, white);
  });
  for (const im of [bed, bedIn, curb, post, flower]) done(im);
  // ---- 구역 표지 등 (구역마다 1개: 표지 묶음의 앞 왼쪽 모서리, 등불 2.6배) ----
  const mk = inst(kit.body, mSolid, zones.length, 'mf-mark'), mkL = inst(kit.light, mLight, zones.length, 'mf-mark-light'), marks = [];
  zones.forEach((h, j) => {
    const [dx, dz, dry] = h.door, u = units.find((q) => Math.abs(q.x - dx) < 0.02 && Math.abs(q.z - dz) < 0.02) || Z.get(h.k)?.units[0]; if (!u) return;
    const [x, z] = local(u.x, u.z, u.ry, -u.L / 2 + 0.3, 0.45), S = 2.6 * Math.max(0.7, sc); marks.push([x, z, 0.36 * S / 2]);
    q4.setFromAxisAngle(up, u.ry); m4.compose(v3.set(x, u.y, z), q4, s4.set(S, S, S)); mk.setMatrixAt(j, m4); mkL.setMatrixAt(j, m4); mk.setColorAt(j, white); mkL.setColorAt(j, col.setRGB(...COL.on));
    h.door = [x + Math.sin(u.ry) * 0.6, z + Math.cos(u.ry) * 0.6, u.ry];
  });
  mk.count = mkL.count = marks.length; done(mk); done(mkL);
  // ---- 고른 자리 표시 (금빛 고리) ----
  const marker = new T.Mesh(new T.RingGeometry(0.2 * ps, 0.27 * ps, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.95, depthWrite: false }));
  marker.visible = false; marker.renderOrder = 6; root.add(marker); owned.push(marker.geometry, marker.material);
  // ---- 충돌: 묶음 사각형 + 표지 등 (8m 칸 표) ----
  const cell = new Map(), CK = (i, j) => i * 100000 + j;
  for (const u of units) { const r = Math.hypot(u.L / 2, u.D) + 0.6; for (let i = Math.floor((u.x - r) / 8); i <= Math.floor((u.x + r) / 8); i++) for (let j = Math.floor((u.z - r) / 8); j <= Math.floor((u.z + r) / 8); j++) { const key = CK(i, j); if (!cell.has(key)) cell.set(key, []); cell.get(key).push(u); } }
  function outBlocked(x, z, r = 0.32) {
    for (const u of cell.get(CK(Math.floor(x / 8), Math.floor(z / 8))) || []) { const dx = x - u.x, dz = z - u.z, c = Math.cos(u.ry), s = Math.sin(u.ry), lu = dx * c - dz * s, lw = dx * s + dz * c; if (Math.abs(lu) <= u.L / 2 + r && lw <= r && lw >= -u.D - r) return true; }
    for (const [mx, mz, mr] of marks) if (Math.hypot(x - mx, z - mz) < mr + r) return true;
    return false;
  }
  if (obs) { // 테마 충돌 상자(축 정렬)에 넣음: 기울어진 묶음은 짧은 변 크기 조각으로 나눠 넣음
    for (const u of units) {
      const n = Math.abs(Math.sin(2 * u.ry)) < 0.02 ? 1 : Math.ceil(u.L / u.D);
      for (let a = 0; a < n; a++) { const u0 = -u.L / 2 + (u.L * a) / n, u1 = -u.L / 2 + (u.L * (a + 1)) / n, cs = [[u0, 0], [u1, 0], [u0, -u.D], [u1, -u.D]].map(([lu, lw]) => local(u.x, u.z, u.ry, lu, lw)); obs(Math.min(...cs.map((p) => p[0])), Math.max(...cs.map((p) => p[0])), Math.min(...cs.map((p) => p[1])), Math.max(...cs.map((p) => p[1])), u.y + 0.7, u.y - 2); }
    }
    for (const [mx, mz, mr] of marks) obs(mx - mr, mx + mr, mz - mr, mz + mr, 3, -2);
  }
  // 물 거울(three Water 반사 그림)에는 등불 · 꾸밈을 안 그림: 물 있는 테마에서 등불 삼각형이 두 배로 들던 것 막음(oNR2 폰 측정 2026-12-22)
  const mirrorRT = new WeakMap(); // 그림판 → 물 거울 그림판인지 (그림판마다 처음 한 번만 장면을 훑음)
  const inMirror = (r, s) => { const rt = r.getRenderTarget(); if (!rt) return false; let v = mirrorRT.get(rt); if (v === undefined) { v = false; s.traverse((o) => { if (o.material?.uniforms?.mirrorSampler?.value === rt.texture) v = true; }); mirrorRT.set(rt, v); } return v; };
  const noMirror = (o) => { const ob = o.onBeforeRender; o.onBeforeRender = function (r, s, c, g, m, gr) { if (inMirror(r, s)) { g.__mfN = g.drawRange.count; g.drawRange.count = -1; } else ob.call(this, r, s, c, g, m, gr); }; o.onAfterRender = (r, s, c, g) => { if (g.__mfN !== undefined) { g.drawRange.count = g.__mfN; g.__mfN = undefined; } }; }; // drawRange.count -1 이면 three 가 그리기를 건너뜀
  root.traverse((o) => { if (o.isMesh) noMirror(o); });
  // ---- 가까이 실사 등불 (benkAh0 near 키트): 서 있는 곳에서 near.dist 안 가장 가까운 near.max 개만 실사 모델, 그 칸의 먼 모양은 숨김 ----
  const NR = kit.near, nearSt = [], zero = new T.Matrix4().makeScale(0, 0, 0); let nearM = null, nearL = null, nearT = -1, nearBusy = false, nearFail = false, disposed = false;
  const mtx = (st) => { q4.setFromAxisAngle(up, st.ry); return m4.compose(v3.set(st.x, st.y, st.z), q4, s4.set(sc, sc, sc)); };
  function nearPick(px, pz) {
    const d2max = NR.dist * NR.dist, cand = [];
    for (const zn of Z.values()) { const b = zn.body.boundingSphere; if (Math.hypot(b.center.x - px, b.center.z - pz) > b.radius + NR.dist) continue; zn.list.forEach((st, j) => { const d2 = (st.x - px) ** 2 + (st.z - pz) ** 2; if (d2 < d2max) cand.push([d2, st, zn, j]); }); }
    return cand.sort((a, b) => a[0] - b[0]).slice(0, NR.max);
  }
  function nearSync(px, pz) {
    const want = nearPick(px, pz), keep = new Set(want.map((w) => w[1])), dirty = new Set();
    for (const [st, zn, j] of nearSt) if (!keep.has(st)) { mtx(st); zn.body.setMatrixAt(j, m4); zn.light.setMatrixAt(j, m4); dirty.add(zn); } // 멀어진 칸은 먼 모양으로 되돌림
    nearSt.length = 0;
    want.forEach(([, st, zn, j], q) => { mtx(st); for (const im of nearM) im.setMatrixAt(q, m4); nearL.setMatrixAt(q, m4); nearL.setColorAt(q, col.setRGB(...(st.lc || OFF))); zn.body.setMatrixAt(j, zero); zn.light.setMatrixAt(j, zero); dirty.add(zn); nearSt.push([st, zn, j]); });
    for (const zn of dirty) { zn.body.instanceMatrix.needsUpdate = true; zn.light.instanceMatrix.needsUpdate = true; }
    for (const im of [...nearM, nearL]) { im.count = want.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; if (want.length) im.computeBoundingSphere(); }
  }
  function nearStep(px, pz, t) {
    if (!NR || nearFail || t - nearT < 0.25) return; nearT = t;
    if (nearM) { nearSync(px, pz); return; }
    if (nearBusy || !nearPick(px, pz).length) return; nearBusy = true; // 처음 가까이 갈 때 한 번만 받음
    NR.load().then((r) => {
      if (disposed) return;
      nearM = r.parts.map((p, i) => { const im = new T.InstancedMesh(p.geometry, p.material, NR.max); im.name = 'mf-near-' + i; im.count = 0; root.add(im); noMirror(im); return im; });
      nearL = new T.InstancedMesh(r.light, mLight, NR.max); nearL.name = 'mf-near-light'; nearL.setColorAt(0, white); nearL.count = 0; root.add(nearL); noMirror(nearL);
    }).catch((e) => { nearFail = true; console.warn('[memorial-field] 가까이 실사 등불을 못 받아 먼 모양으로 둠', e); });
  }
  // ---- 기능 ----
  const hitR2 = (0.17 * Math.max(0.6, sc) + 0.08) ** 2, gy = kit.glowY * sc;
  function pick(raycaster, maxD = 22) {
    const o = raycaster.ray.origin, d = raycaster.ray.direction; let best = null, bt = maxD;
    for (const st of byId.values()) { const px = st.x - o.x, py = st.y + gy - o.y, pz = st.z - o.z, t = px * d.x + py * d.y + pz * d.z; if (t < 0 || t > bt) continue; const ex = px - d.x * t, ey = py - d.y * t, ez = pz - d.z * t; if (ex * ex + ey * ey + ez * ez < hitR2) { bt = t; best = st; } }
    return best ? { d: bt, seat: best } : null;
  }
  function mark(st) { if (!st) { marker.visible = false; return; } marker.position.set(st.x, st.y + 0.012, st.z); marker.visible = true; }
  function paint(taken = new Set(), mine = new Set()) {
    for (const zn of Z.values()) {
      const Pa = zn.glow.geometry.getAttribute('iPos'), Ca = zn.glow.geometry.getAttribute('iCol'); let g = 0;
      zn.list.forEach((st, j) => {
        const on = mine.has(st.id) ? COL.mine : taken.has(st.id) ? COL.on : null; st.lc = on || OFF; zn.light.setColorAt(j, col.setRGB(...st.lc));
        if (on) { Pa.setXYZ(g, st.x, st.y + gy, st.z); Ca.setXYZ(g, on[0] * 0.55, on[1] * 0.55, on[2] * 0.55); g++; }
      });
      zn.light.instanceColor.needsUpdate = true; Pa.needsUpdate = true; Ca.needsUpdate = true; zn.glow.geometry.instanceCount = g; zn.glow.visible = g > 0;
    }
    if (nearL) { nearSt.forEach(([st], q) => nearL.setColorAt(q, col.setRGB(...(st.lc || OFF)))); nearL.instanceColor.needsUpdate = true; }
  }
  const front = (st, m) => local(st.un.x, st.un.z, st.un.ry, st.lu, m); // 등불과 같은 가로 자리, 묶음 앞 m 미터
  const near = 1.3 + 1.2 * ps;
  function stand(id) { const st = byId.get(id); if (!st) return null; mark(st); const [x, z] = front(st, near); return { x, z, y: null, yaw: yawTo(x, z, st.x, st.z), pitch: 0.3, seat: st }; }
  function viewFor(id) { const st = byId.get(id); if (!st) return null; mark(st); const [x, z] = front(st, near + 0.8); return { p: [x, st.y + 0.9 + 0.5 * ps, z], l: [st.x, st.y + gy, st.z], fov: 50 }; }
  function hallView(k) { const zn = Z.get(k); if (!zn) return null; const s = zn.body.boundingSphere, c = s.center, R = Math.max(12, Math.min(70, s.radius)); return { p: [c.x, c.y + R * 1.2, c.z + R * 0.8], l: [c.x, c.y, c.z], fov: 52 }; }
  function enter(k) { const h = zones.find((q) => q.k === k); if (!h) return null; const [x0, z0, ry] = h.door, x = x0 + Math.sin(ry) * 1.6, z = z0 + Math.cos(ry) * 1.6; notify(TXT.zone(h)); return { x, z, y: null, yaw: yawTo(x, z, x0, z0), pitch: 0.2 }; }
  function update(px, pz, dt = 1 / 60, t = performance.now() / 1000) { glowM.uniforms.uT.value = t; if (px != null) nearStep(px, pz, t); return null; }
  function seatList() { const out = []; for (const st of byId.values()) out.push({ id: st.id, wall: 'M', hall: st.k, fw: p2(st.w) + st.face, w: st.w, face: st.face, c: st.c, n: HALL.cols, row: st.row, bay: 0 }); return out; }
  function dispose() { disposed = true; scene.remove(root); for (const x of owned) x.dispose?.(); root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); byId.clear(); }
  paint();
  return {
    halls: zones, count: byId.size, floorY: 0, inHall: 0, field: true, units: nU,
    has: (id) => byId.has(id), get: (id) => byId.get(id), enter, leave: () => null, update, blocked: () => false, outBlocked, pick, mark, paint, stand, viewFor, hallView, seatList,
    setFocus: () => {}, label: (id, l = 0) => hallSeatLabel(zones, id, l), dispose,
  };
}
