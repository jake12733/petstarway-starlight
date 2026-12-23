// 테마2 1만 칸 넓히기 B안 (2026-12-23 대표 결정 'B로 가자'): 섬 둘레 바다에 작은 등대섬 9곳, 섬마다 지금 등대와 같은 10층 서가 1,000칸 (본섬 1,000 + 9,000).
// 섬 등대 문으로 들어가면 본섬 등대 서가 장면을 그 섬 자리 번호로 바꿔 보여 줌(서가 모양이 같아서 장면을 새로 만들지 않음).
// 다리 자리: 해안 밧줄 기둥(약 3.7도 간격) 사이 · 해안 쪽이 걸을 수 있는 곳(충돌 지도로 고름). 보이는 섬 번호는 2~11 에서 4 를 뺌.
// 자리 번호 LH-I02-01-001 (섬 · 서가 층 · 칸). 시험: node src/lhx.js --selftest
export const LHX = { ring: 66, isle: 11, tower: 3.6, half: 1.1, edge: 40.2 };
const DEG = [0, 49, 98, 154, 184, 210, 247, 273, 303], NUMS = [2, 3, 5, 6, 7, 8, 9, 10, 11];
export const ISLES = DEG.map((d, i) => { const a = (d * Math.PI) / 180, ux = Math.sin(a), uz = Math.cos(a); return { num: NUMS[i], a, ux, uz, x: ux * LHX.ring, z: uz * LHX.ring }; });
const two = (n) => String(n).padStart(2, '0');
export const isleName = (num, en = false) => (en ? 'Lighthouse Isle ' : '등대섬 ') + num;
export const isleSeatId = (num, level, n) => `LH-I${two(num)}-${two(level + 1)}-${String(n + 1).padStart(3, '0')}`;
export const SEAT_RE = /^LH-(?:I\d{2}-)?\d{2}-\d{3}$/;
export const seatIsle = (id) => { const m = /^LH-I(\d{2})-/.exec(id || ''); return m ? Number(m[1]) : 0; };
const local = (I, x, z) => [x * I.ux + z * I.uz, x * I.uz - z * I.ux]; // [본섬 가운데에서 바깥쪽 거리, 옆 거리]
export function isleAt(x, z) { for (const I of ISLES) if (Math.hypot(x - I.x, z - I.z) < LHX.isle - 0.6) return I; return null; }
export function onBridge(x, z) { for (const I of ISLES) { const [a, s] = local(I, x, z); if (Math.abs(s) < LHX.half && a > 38 && a < LHX.ring - LHX.isle + 1) return I; } return null; }
// 걸을 수 있는 곳: 다리 · 섬 땅 (섬 등대 몸통은 막음)
export function isleWalk(x, z) { if (onBridge(x, z)) return true; const I = isleAt(x, z); return !!I && Math.hypot(x - I.x, z - I.z) > LHX.tower + 0.25; }
const doorAt = (I, d) => [I.x - I.ux * (LHX.tower + d), I.z - I.uz * (LHX.tower + d)];
export const isleDoor = (I) => doorAt(I, 0.6);
export const isleFront = (I) => doorAt(I, 2.4); // 문 앞(나올 때 서는 곳, 본섬 쪽)
export function nearDoor(x, z) { for (const I of ISLES) { const [dx, dz] = isleDoor(I); if (Math.hypot(x - dx, z - dz) < 1.1) return I; } return null; }

// 다리 · 섬과 겹치는 바닷가 바위는 그리지 않음 (Blender 모델 Rk* · SeaRk*)
export function hideRock(o, T) {
  if (!/^(Rk|SeaRk)/.test(o.name || '') || o.isInstancedMesh) return false;
  const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), rad = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
  for (const I of ISLES) {
    if (Math.hypot(c.x - I.x, c.z - I.z) < LHX.isle + 2 + rad) return true;
    const [a, s] = local(I, c.x, c.z);
    if (a > 39 && a < LHX.ring && Math.abs(s) < LHX.half + 1.5 + rad) return true;
  }
  return false;
}
// 해안 밧줄(Rope_M 한 덩어리)에서 다리 입구 칸만 잘라 냄 (기둥은 그대로 두어 다리 입구 기둥이 됨)
export function cutRope(o, T) {
  const g = o.geometry, p = g.attributes.position, v = new T.Vector3(), idx = g.index ? g.index.array : null, n = idx ? idx.length : p.count, keep = [];
  const gap = (i) => { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); for (const I of ISLES) { const [a, s] = local(I, v.x, v.z); if (a > 38 && a < 44 && Math.abs(s) < 1.2) return true; } return false; };
  for (let t = 0; t < n; t += 3) { const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2; if (!gap(a) && !gap(b) && !gap(c)) keep.push(a, b, c); }
  g.setIndex(keep);
}

// 섬 · 다리 · 작은 등대: 같은 모양 9개라 부분마다 InstancedMesh 하나 (그리기 호출 약 20개). 섬 틀: +z = 바깥쪽, 원점 = 본섬 가운데
export function buildIsles(T, scene) {
  const root = new T.Group(); root.name = 'lh-isles';
  const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const { ring: R, isle: RI, tower: TW, edge: E } = LHX, L = R - RI + 0.6 - E, rot = new T.Matrix4(), mm = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
  const put = (geo, mat, spots, shadow = false) => {
    const im = new T.InstancedMesh(geo, mat, spots.length * ISLES.length); let k = 0;
    for (const I of ISLES) { rot.makeRotationY(I.a); for (const [x, y, z, ry = 0] of spots) { q.setFromAxisAngle(up, ry); mm.compose(new T.Vector3(x, y, z), q, one); im.setMatrixAt(k++, new T.Matrix4().multiplyMatrices(rot, mm)); } }
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = shadow; root.add(im); return im;
  };
  const flat = (g) => (g.rotateX(-Math.PI / 2), g);
  const wood = M(0xb9875e), dark = M(0x6e4a3a);
  // 섬: 바위 둘레 · 모래 띠 · 잔디 · 문까지 돌길
  put(new T.CylinderGeometry(RI + 1, RI + 3.2, 3, 40), M(0xa08f86, { flatShading: true }), [[0, -1.5, R]]);
  put(flat(new T.RingGeometry(RI - 0.3, RI + 1, 40)), M(0xe8d0a8), [[0, 0.02, R]]);
  put(flat(new T.CircleGeometry(RI - 0.3, 40)), M(0x86a35c), [[0, 0.025, R]]);
  put(flat(new T.PlaneGeometry(2.2, RI - TW)), M(0xe6cfae), [[0, 0.035, R - (RI + TW) / 2]]);
  // 다리: 바닥 · 옆 보 · 난간 기둥 · 손잡이 · 물속 기둥
  put(new T.BoxGeometry(2.2, 0.16, L), wood, [[0, -0.05, E + L / 2]]);
  put(new T.BoxGeometry(0.14, 0.3, L), dark, [[-1.12, -0.12, E + L / 2], [1.12, -0.12, E + L / 2]]);
  const posts = [], piles = [];
  for (let z = E + 0.6; z < E + L; z += 2.5) posts.push([-1.15, 0.5, z], [1.15, 0.5, z]);
  for (let z = E + 2; z < E + L; z += 5) piles.push([-0.95, -1.6, z], [0.95, -1.6, z]);
  put(new T.BoxGeometry(0.12, 1, 0.12), dark, posts);
  put(new T.BoxGeometry(0.08, 0.08, L), wood, [[-1.15, 0.98, E + L / 2], [1.15, 0.98, E + L / 2]]);
  put(new T.CylinderGeometry(0.15, 0.15, 3, 8), dark, piles);
  // 작은 등대: 흰 몸통 · 노을빛 띠 2줄 · 전망대 · 불빛 방 · 지붕 · 문 · 문 위 등
  const prof = [[TW, 0], [TW - 0.1, 2], [TW - 0.4, 8], [TW - 0.8, 14], [TW - 0.9, 15]].map(([r, y]) => new T.Vector2(r, y));
  put(new T.LatheGeometry(prof, 32), M(0xf6efe6, { roughness: 0.7 }), [[0, 0, R]], true);
  const bandR = (y) => TW - 0.1 - (0.3 * (y - 2)) / 6 + 0.03;
  const coral = M(0xd9826e, { roughness: 0.7 });
  put(new T.CylinderGeometry(bandR(5.5), bandR(4.5), 1, 32, 1, true), coral, [[0, 5, R]]);
  put(new T.CylinderGeometry(bandR(10.5) - 0.07, bandR(9.5) - 0.07, 1, 32, 1, true), coral, [[0, 10, R]]);
  put(new T.CylinderGeometry(3.4, 3.4, 0.25, 32), M(0x6b4f5e), [[0, 15.1, R]]);
  put(new T.TorusGeometry(3.3, 0.05, 6, 40).rotateX(Math.PI / 2), M(0x3f3038), [[0, 15.9, R]]);
  put(new T.CylinderGeometry(1.8, 1.8, 2.2, 24), M(0xfff1c8, { emissive: 0xffc96a, emissiveIntensity: 1.1, roughness: 0.3 }), [[0, 16.4, R]]);
  put(new T.ConeGeometry(2.3, 1.8, 24), M(0x7a4a52), [[0, 18.4, R]]);
  put(new T.SphereGeometry(0.3, 12, 8), M(0xd9b26a, { metalness: 0.6, roughness: 0.35 }), [[0, 19.5, R]]);
  put(new T.PlaneGeometry(1.4, 2.4), M(0x5b3a2b, { emissive: 0x3a2210, emissiveIntensity: 0.6 }), [[0, 1.2, R - TW - 0.03, Math.PI]]);
  put(new T.SphereGeometry(0.18, 10, 8), M(0xfff0c0, { emissive: 0xffc070, emissiveIntensity: 1.6 }), [[0, 2.75, R - TW - 0.2]]);
  // 문 위 이름판 (섬마다 글자가 달라서 9장)
  for (const I of ISLES) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 150; const c = cv.getContext('2d');
    c.fillStyle = 'rgba(58,36,52,.9)'; c.beginPath(); c.roundRect(6, 6, 500, 138, 30); c.fill(); c.strokeStyle = '#f3d495'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#ffe9b8'; c.textAlign = 'center'; c.font = '700 58px sans-serif'; c.fillText(isleName(I.num), 256, 78); c.font = '500 28px sans-serif'; c.fillStyle = '#f0d3b0'; c.fillText(isleName(I.num, true) + ' · 1,000', 256, 122);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const sign = new T.Mesh(new T.PlaneGeometry(2.4, 0.7), new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
    const [dx, dz] = doorAt(I, 0.08); sign.position.set(dx, 3.3, dz); sign.rotation.y = I.a + Math.PI; root.add(sign);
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
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) ok(Math.hypot(ISLES[i].x - ISLES[j].x, ISLES[i].z - ISLES[j].z) > 2 * LHX.isle + 6, `isles ${i}/${j} too close`);
  const keep = [[28.31, -23.57, 12, 'ferris'], [-17.33, 32.3, 9, 'desk'], [17.31, 32.26, 9, 'shop']];
  for (const I of ISLES) {
    for (const [x, z, r, nm] of keep) for (let a = 38; a < LHX.ring; a += 0.5) ok(Math.hypot(I.ux * a - x, I.uz * a - z) > r, `isle ${I.num} bridge hits ${nm}`);
    for (let a = 38.5; a < LHX.ring - LHX.tower - 2.4; a += 0.25) ok(isleWalk(I.ux * a, I.uz * a) || a < 40.7, `isle ${I.num} gap at ${a}`);
    const [fx, fz] = isleFront(I), [dx, dz] = isleDoor(I);
    ok(isleWalk(fx, fz) && isleWalk(dx, dz) && !isleWalk(I.x, I.z), `isle ${I.num} door walk`);
    ok(nearDoor(dx, dz) === I && !nearDoor(fx, fz), `isle ${I.num} door trigger`);
    ok(!isleWalk(I.ux * 50 + I.uz * 5, I.uz * 50 - I.ux * 5), `isle ${I.num} sea beside bridge`);
  }
  console.log(bad ? `lhx selftest: ${bad} failed` : 'lhx selftest ok: 9 isles, 9,000 seats');
  if (bad) process.exitCode = 1;
}
