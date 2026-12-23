// 테마2 1만 칸 넓히기 B안 (2026-12-23 대표 결정 'B로 가자'): 섬 둘레 바다에 등대섬 9곳, 섬마다 10층 서가 1,000칸 (본섬 1,000 + 9,000).
// 2026-12-23 대표 지시 '본섬 등대와 똑같은 구조와 크기로, 오차 없이': 섬마다 본섬 등대 모델(같은 GLB 노드 · 같은 크기)을 그대로 옮겨 놓고,
// 걷기 · 충돌 · 서가 칸도 본섬 등대 식을 섬 좌표로 바꿔 그대로 씀. 섬 앞(+z 지역)은 다리 · 본섬 쪽 = 본섬 등대 앞면과 같은 방향.
// 다리 방향: 대관람차 · 안내데스크 · 공방을 피하고 해안이 걸을 수 있는 곳 중 간격이 가장 넓게(최소 33.5도) 고름. 보이는 섬 번호는 2~11 에서 4 를 뺌.
// 자리 번호 LH-I02-01-001 (섬 · 서가 층 · 칸). 시험: node src/lhx.js --selftest
export const LHX = { ring: 80, isle: 20.5, plaza: 19.25, half: 1.1, edge: 40.2, front: 17.2, gate: 1.65 };
const DEG = [0, 46, 79.5, 149, 182.5, 216, 249.5, 283.5, 317], NUMS = [2, 3, 5, 6, 7, 8, 9, 10, 11];
export const ISLES = DEG.map((d, i) => { const a = (d * Math.PI) / 180, ux = Math.sin(a), uz = Math.cos(a), rot = a + Math.PI; return { num: NUMS[i], a, ux, uz, x: ux * LHX.ring, z: uz * LHX.ring, rot, c: Math.cos(rot), s: Math.sin(rot) }; });
// 본섬 등대를 이루는 모델 노드 (lighthouse-v36.glb): 받침 · 광장 · 몸통 · 팔각 서가 · 계단 · 지붕 · 등불실 · 아트리움 나무 · 책 · 화분 · 벽감
export const TOWER_RE = /^(AtriumFloor|Dome|DomeRim|Finial|FinialStem|Lantern|LanBal|Mull|Planter|PlanterSoil|Plinth|PlinthSteps|Plaza$|Curb19|Roof|RoofRail|RoofBal|TreeTrunk|Blos|Branch|Oct|Cornice|Wall|HallBench|EdgePillar|N\d\d_|B\d|C\d|V\d)/;
const two = (n) => String(n).padStart(2, '0');
export const isleName = (num, en = false) => (en ? 'Lighthouse Isle ' : '등대섬 ') + num;
export const isleSeatId = (num, level, n) => `LH-I${two(num)}-${two(level + 1)}-${String(n + 1).padStart(3, '0')}`;
export const SEAT_RE = /^LH-(?:I\d{2}-)?\d{2}-\d{3}$/;
export const seatIsle = (id) => { const m = /^LH-I(\d{2})-/.exec(id || ''); return m ? Number(m[1]) : 0; };
// 섬 좌표 ↔ 세계 좌표 (three.js makeRotationY(rot) 와 같은 식)
export const isleWorld = (I, lx, lz) => [I.x + lx * I.c + lz * I.s, I.z - lx * I.s + lz * I.c];
export function isleLocal(x, z) { for (const I of ISLES) { const dx = x - I.x, dz = z - I.z; if (dx * dx + dz * dz < (LHX.isle + 0.5) ** 2) return { I, lx: dx * I.c - dz * I.s, lz: dx * I.s + dz * I.c }; } return null; }
export const isleMatrix = (T, I) => new T.Matrix4().makeRotationY(I.rot).setPosition(I.x, 0, I.z);
const radial = (I, x, z) => [x * I.ux + z * I.uz, x * I.uz - z * I.ux]; // [본섬 가운데에서 바깥쪽 거리, 옆 거리]
export function isleAt(x, z) { for (const I of ISLES) if (Math.hypot(x - I.x, z - I.z) < LHX.isle - 0.6) return I; return null; }
export function onBridge(x, z) { for (const I of ISLES) { const [a, s] = radial(I, x, z); if (Math.abs(s) < LHX.half && a > 38 && a < LHX.ring - LHX.isle + 1) return I; } return null; }
const GATE_Z = LHX.isle - 0.7;
// 걸을 수 있는 곳: 다리 · 섬 땅 (섬 입구 문 기둥 두 개만 막음). 섬 등대 자체의 벽 · 계단 · 서가 충돌은 본섬 등대 식으로 따로 막음
export function isleWalk(x, z) {
  if (onBridge(x, z)) return true;
  const L = isleLocal(x, z); if (!L || Math.hypot(L.lx, L.lz) > LHX.isle - 0.6) return false;
  return Math.abs(Math.abs(L.lx) - LHX.gate) > 0.35 || Math.abs(L.lz - GATE_Z) > 0.35;
}
export const isleFront = (I) => isleWorld(I, 0, LHX.front); // 광장 앞(등대를 바라보는 곳)

// 다리 · 섬과 겹치는 바닷가 바위는 그리지 않음 (Blender 모델 Rk* · SeaRk*)
export function hideRock(o, T) {
  if (!/^(Rk|SeaRk)/.test(o.name || '') || o.isInstancedMesh) return false;
  const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), rad = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
  for (const I of ISLES) {
    if (Math.hypot(c.x - I.x, c.z - I.z) < LHX.isle + 4 + rad) return true;
    const [a, s] = radial(I, c.x, c.z);
    if (a > 39 && a < LHX.ring && Math.abs(s) < LHX.half + 1.5 + rad) return true;
  }
  return false;
}
// 해안 밧줄(Rope_M 한 덩어리)에서 다리 입구 칸만 잘라 냄 (기둥은 그대로 두어 다리 입구 기둥이 됨)
export function cutRope(o, T) {
  const g = o.geometry, p = g.attributes.position, v = new T.Vector3(), idx = g.index ? g.index.array : null, n = idx ? idx.length : p.count, keep = [];
  const gap = (i) => { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); for (const I of ISLES) { const [a, s] = radial(I, v.x, v.z); if (a > 38 && a < 44 && Math.abs(s) < 1.2) return true; } return false; };
  for (let t = 0; t < n; t += 3) { const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2; if (!gap(a) && !gap(b) && !gap(c)) keep.push(a, b, c); }
  g.setIndex(keep);
}

// 섬 땅 · 다리 · 입구 문: 같은 모양 9개라 부분마다 InstancedMesh 하나. 섬 틀: +z = 바깥쪽, 원점 = 본섬 가운데. 등대 자체는 본섬 모델을 옮겨 그림(라이브러리)
export function buildIsles(T, scene) {
  const root = new T.Group(); root.name = 'lh-isles';
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const { ring: R, isle: RI, plaza: PZ, edge: E, gate: GX } = LHX, L = R - RI + 0.6 - E, rot = new T.Matrix4(), mm = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), one = new T.Vector3(1, 1, 1);
  const put = (geo, mat, spots, shadow = false) => {
    const im = new T.InstancedMesh(geo, mat, spots.length * ISLES.length); let k = 0;
    for (const I of ISLES) { rot.makeRotationY(I.a); for (const [x, y, z, ry = 0, rz = 0] of spots) { q.setFromEuler(eu.set(0, ry, rz)); mm.compose(new T.Vector3(x, y, z), q, one); im.setMatrixAt(k++, new T.Matrix4().multiplyMatrices(rot, mm)); } }
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = shadow; root.add(im); return im;
  };
  const flat = (g) => (g.rotateX(-Math.PI / 2), g);
  // 섬: 바위 둘레 · 모래 띠 · 광장 둘레 잔디 (광장 · 등대는 본섬 모델 그대로)
  put(new T.CylinderGeometry(RI + 1, RI + 3.2, 3, 64), M(0xa08f86, { flatShading: true }), [[0, -1.5, R]]);
  put(flat(new T.RingGeometry(RI - 0.3, RI + 1, 64)), M(0xe8d0a8), [[0, 0.02, R]]);
  put(flat(new T.RingGeometry(PZ - 0.2, RI - 0.3, 64)), M(0x86a35c), [[0, -0.02, R]]);
  put(flat(new T.PlaneGeometry(2.2, RI - PZ + 0.4)), M(0xe6cfae), [[0, 0.035, R - (RI + PZ) / 2]]);
  // 다리 (2026-12-23 대표 지시 '테마 분위기에 맞춰 퀄리티 좋게'): 노을 바다 산책 부두. 널판 한 장씩 · 받침보 · 하얀 기둥과 갓 · 손잡이 · 늘어진 밧줄 · 등불 기둥 · 물속 기둥과 X 버팀
  // 걷는 면(윗면 y 0.03 · 폭 2.2)과 난간 자리(±1.15)는 그대로라 걷기 · 충돌 식은 바뀌지 않음
  const teak = M(0xffffff, { roughness: 0.78 }), cream = M(0xf3e8d6, { roughness: 0.6 }), rail = M(0x9c5b3b, { roughness: 0.55 }), pileM = M(0x5a4034, { roughness: 0.95 });
  const brass = M(0x4a3a2c, { roughness: 0.4, metalness: 0.6 }), glow = new T.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xff9f3d, emissiveIntensity: 1.8, roughness: 0.3 });
  const PW = 0.22, planks = []; for (let z = E + PW / 2; z < E + L; z += PW + 0.03) planks.push([0, -0.005, z]);
  const deck = put(new T.BoxGeometry(2.2, 0.07, PW), teak, planks), tone = new T.Color(); let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < deck.count; i++) deck.setColorAt(i, tone.setHSL(0.07 + rnd() * 0.02, 0.42 + rnd() * 0.12, 0.36 + rnd() * 0.1)); // 널판마다 나뭇결 색을 조금씩 다르게
  deck.instanceColor.needsUpdate = true;
  put(new T.BoxGeometry(0.12, 0.16, L), pileM, [[-0.8, -0.12, E + L / 2], [0, -0.12, E + L / 2], [0.8, -0.12, E + L / 2]]);
  put(new T.BoxGeometry(0.1, 0.24, L), cream, [[-1.13, -0.08, E + L / 2], [1.13, -0.08, E + L / 2]]);
  const posts = [], caps = [], lamps = [], spans = [], piles = [], beams = [], braces = [];
  let k = 0; for (let z = E + 0.6; z < E + L - 0.3; z += 2.5, k++) for (const x of [-1.15, 1.15]) { (k % 2 ? posts : lamps).push([x, k % 2 ? 0.55 : 0.8, z]); if (k % 2) caps.push([x, 1.14, z, Math.PI / 4]); if (z + 2.5 < E + L - 0.3) spans.push([x, 0, z]); }
  put(new T.BoxGeometry(0.16, 1.1, 0.16), cream, posts, true);
  put(new T.BoxGeometry(0.17, 1.6, 0.17), cream, lamps, true);
  put(new T.ConeGeometry(0.15, 0.12, 4), rail, caps);
  const lampAt = lamps.map(([x, , z]) => [x, 1.78, z]);
  put(new T.BoxGeometry(0.2, 0.26, 0.2), glow, lampAt);
  put(new T.BoxGeometry(0.26, 0.04, 0.26), brass, lampAt.map(([x, y, z]) => [x, y + 0.15, z]));
  put(new T.ConeGeometry(0.2, 0.14, 4), brass, lampAt.map(([x, y, z]) => [x, y + 0.24, z, Math.PI / 4]));
  put(new T.BoxGeometry(0.24, 0.04, 0.24), brass, lampAt.map(([x, y, z]) => [x, y - 0.15, z]));
  const hand = new T.CylinderGeometry(0.045, 0.045, L - 0.6, 10).rotateX(Math.PI / 2);
  put(hand, rail, [[-1.15, 1.0, E + L / 2], [1.15, 1.0, E + L / 2]]);
  const sag = new T.CatmullRomCurve3([0, 0.6, 1.25, 1.9, 2.5].map((t) => new T.Vector3(0, 0.62 - 0.13 * Math.sin((t / 2.5) * Math.PI), t)));
  put(new T.TubeGeometry(sag, 16, 0.025, 6), M(0xd8c093, { roughness: 0.95 }), spans);
  for (let z = E + 2; z < E + L - 1; z += 5) {
    piles.push([-1.0, -1.7, z], [1.0, -1.7, z]); beams.push([0, -0.27, z]);
    braces.push([0, -1.05, z, 0, Math.atan2(1.4, 2)], [0, -1.05, z, 0, -Math.atan2(1.4, 2)]);
  }
  put(new T.CylinderGeometry(0.15, 0.18, 3.2, 10), pileM, piles);
  put(new T.BoxGeometry(2.5, 0.16, 0.2), pileM, beams);
  put(new T.BoxGeometry(Math.hypot(2, 1.4), 0.09, 0.09), pileM, braces);
  // 섬 입구 문 (기둥 둘 · 가로대 · 이름판은 섬마다 글자가 달라서 9장)
  const gz = R - GATE_Z;
  put(new T.BoxGeometry(0.3, 3.6, 0.3), cream, [[-GX, 1.8, gz], [GX, 1.8, gz]], true);
  put(new T.BoxGeometry(0.42, 0.3, 0.42), rail, [[-GX, 0.15, gz], [GX, 0.15, gz]]);
  put(new T.ConeGeometry(0.28, 0.24, 4), rail, [[-GX, 3.82, gz, Math.PI / 4], [GX, 3.82, gz, Math.PI / 4]]);
  put(new T.BoxGeometry(2 * GX + 0.6, 0.22, 0.34), rail, [[0, 3.55, gz]], true);
  for (const I of ISLES) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 150; const c = cv.getContext('2d');
    c.fillStyle = 'rgba(58,36,52,.9)'; c.beginPath(); c.roundRect(6, 6, 500, 138, 30); c.fill(); c.strokeStyle = '#f3d495'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#ffe9b8'; c.textAlign = 'center'; c.font = '700 58px sans-serif'; c.fillText(isleName(I.num), 256, 78); c.font = '500 28px sans-serif'; c.fillStyle = '#f0d3b0'; c.fillText(isleName(I.num, true) + ' · 1,000', 256, 122);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false, side: T.DoubleSide });
    const sign = new T.Mesh(new T.PlaneGeometry(2.6, 0.76), mat);
    const [sx, sz] = isleWorld(I, 0, GATE_Z); sign.position.set(sx, 3.05, sz); sign.rotation.y = I.a + Math.PI; root.add(sign);
  }
  scene.add(root);
  return root;
}

if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('FAIL', m); } };
  ok(ISLES.length === 9 && NUMS.every((n) => !String(n).includes('4')) && new Set(NUMS).size === 9, 'isle numbers');
  const ids = new Set();
  for (const I of ISLES) for (let l = 0; l < 10; l++) for (let n = 0; n < 100; n++) { const id = isleSeatId(I.num, l, n); ids.add(id); if (!SEAT_RE.test(id) || seatIsle(id) !== I.num) ok(false, 'seat id ' + id); }
  ok(ids.size === 9000, 'seat count ' + ids.size);
  ok(SEAT_RE.test('LH-01-001') && seatIsle('LH-01-001') === 0, 'main tower ids still match');
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) ok(Math.hypot(ISLES[i].x - ISLES[j].x, ISLES[i].z - ISLES[j].z) > 2 * (LHX.isle + 1) + 2, `isles ${i}/${j} too close`);
  ok(LHX.ring - LHX.isle - 1 > 41.5, 'isles clear of main island');
  ok(LHX.plaza < LHX.isle - 0.8 && 14.8 < LHX.front - 1, 'plaza and plinth steps fit on the isle');
  for (const T of ['N00_0_00', 'B2_0', 'C13', 'V7', 'OctStairs', 'Plaza', 'Curb19.0', 'Wall3', 'LanternGlass', 'Dome']) ok(TOWER_RE.test(T), 'tower node ' + T);
  for (const T of ['Curb29.5', 'IslandGrass', 'Shore', 'Rope_M', 'Bench1', 'Bld_desk', 'RingPath', 'PlazaLamp']) ok(!TOWER_RE.test(T), 'not tower ' + T);
  const keep = [[28.31, -23.57, 12, 'ferris'], [-17.33, 32.3, 9, 'desk'], [17.31, 32.26, 9, 'shop']];
  for (const I of ISLES) {
    for (const [x, z, r, nm] of keep) for (let a = 38; a < LHX.ring; a += 0.5) ok(Math.hypot(I.ux * a - x, I.uz * a - z) > r, `isle ${I.num} bridge hits ${nm}`);
    for (let a = 38.5; a < LHX.ring - LHX.front; a += 0.25) ok(isleWalk(I.ux * a, I.uz * a) || a < 40.7, `isle ${I.num} gap at ${a}`);
    for (const [lx, lz] of [[3, 7], [-9, -4], [0, 15]]) { const [x, z] = isleWorld(I, lx, lz), L = isleLocal(x, z); ok(L && L.I === I && Math.abs(L.lx - lx) < 1e-9 && Math.abs(L.lz - lz) < 1e-9, `isle ${I.num} local round trip`); }
    { const [x, z] = isleWorld(I, 0, 10), [ox, oz] = isleWorld(I, 0, 0); ok(Math.hypot(x, z) < Math.hypot(ox, oz), `isle ${I.num} front faces main island`); }
    const [fx, fz] = isleFront(I); ok(isleWalk(fx, fz) && isleAt(fx, fz) === I, `isle ${I.num} front spot`);
    { const [px, pz] = isleWorld(I, LHX.gate, GATE_Z); ok(!isleWalk(px, pz), `isle ${I.num} gate post blocks`); }
    ok(!isleWalk(I.ux * 50 + I.uz * 5, I.uz * 50 - I.ux * 5), `isle ${I.num} sea beside bridge`);
    ok(!isleWalk(...isleWorld(I, LHX.isle - 0.3, 0)), `isle ${I.num} edge blocks`);
  }
  console.log(bad ? `lhx selftest: ${bad} failed` : 'lhx selftest ok: 9 isles, 9,000 seats, full-size towers');
  if (bad) process.exitCode = 1;
}