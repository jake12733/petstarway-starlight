// 인도 테마 · 기도 공간 (만다파) (2026-12-21 김민찬 대표 제안: "예배 공간도 제공하면")
// 실사 모델: Tripo(그림 → 3D) → Blender(받침판 잘라내기 · 9.2m · 바닥 0) → gltf-transform(줄이기 · webp · Draco)
//   india-mandapa.dr.glb (돌 정자, 85k 삼각형, 890KB) · india-lamp.dr.glb (놋 등잔대 1.7m, 10k, 245KB) · india-bell.dr.glb (놋 종 0.55m, 8k, 182KB)
// 모델을 못 받으면(또는 loadGLTF 없이 부르면) 코드로 만든 정자가 그대로 보임.
// 체험: 종 울리기(들어가며 종을 치는 풍습) · 우리 아이를 위한 디야 밝히기(108개 자리, 이 기기에 저장)
//       · 매시 정각 5분 = 아르티(등불 쟁반이 등잔대 앞을 둥글게 돎, 불꽃이 커짐).
// 신상(우상)은 일부러 두지 않음: 특정 신을 잘못 그리면 불쾌할 수 있어 빛 · 종 · 꽃 · 무늬로만 꾸밈.
// three.js 는 인자 T 로 받음 (import 없음).

function part(T, geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo; geo !== g && geo.dispose();
  if (m) g.applyMatrix4(m);
  const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new T.Color(color);
  for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
}
function merge(T, parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const r = new T.BufferGeometry();
  r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('normal', new T.BufferAttribute(N, 3)); r.setAttribute('color', new T.BufferAttribute(C, 3));
  r.computeBoundingSphere(); return r;
}

const TXT = {
  bell: ['🔔 종을 울렸어요. 인도 사원에서는 들어가며 종을 쳐서 마음을 깨우고 왔다는 것을 알려요.', '🔔 You rang the bell. At Indian temples, people ring the bell on entering to awaken the mind and announce their arrival.'],
  diya: ['🪔 우리 아이를 위해 디야를 밝혔어요 ({n}/108). 작은 불빛이 길을 비춰 준다고 믿어요.', '🪔 You lit a diya for your companion ({n}/108). The small flame is believed to light the way.'],
  full: ['🪔 108개 자리가 모두 밝혀져 있어요. 오늘도 불빛을 지켜 줘서 고마워요.', '🪔 All 108 places are lit. Thank you for keeping the light today.'],
  aarti: ['🪔 지금은 아르티 시간이에요 (매시 정각부터 5분). 등불 쟁반이 둥글게 돌며 빛을 올려요.', '🪔 It is aarti time now (5 minutes from every full hour). The lamp plate circles to offer light.'],
};
const DIYA_MAX = 108, BASE_LIT = 12; // 108 = 힌두 · 불교에서 좋은 수 (염주 알 수) · BASE_LIT = 사원이 늘 켜 두는 등불
const SAND = 0xd9b98c, SAND_D = 0xb8946a, MARBLE = 0xf1ebe0, BRASS = 0xc9a23a, MARI = 0xff9c1a, MARI2 = 0xffd23c, LEAF = 0x3f8f3a;
// 두 가지 모양 (코드 정자 / 실사 정자). 실사 값은 모델을 광선으로 재서 얻음 (바닥 0.96m · 앞 기둥 x ±0.95 ±2.85, z 2.85 · 앞 들보 아래 4.17m · 등잔 접시 0.83/1.11/1.39m)
const LOOK = {
  code: { FL: 0.6, frontZ: 3.35, spans: [[-3.2, -0.15], [0.15, 3.2]], beamY: 3.8, r0: 3.8, r1: 4.6, tiers: [[0.78, 0.36, 9], [1.18, 0.27, 7], [1.55, 0.18, 5]] },
  model: { FL: 0.96, frontZ: 2.85, spans: [[-2.85, -0.95], [-0.95, 0.95], [0.95, 2.85]], beamY: 4.17, r0: 3.0, r1: 4.3, tiers: [[0.83, 0.2, 8], [1.11, 0.155, 8], [1.39, 0.14, 8]] },
};

export function createPrayerSpace({ T, parent, blocked = () => false, surfaceAt = () => 0, notify = () => {}, langIdx = 0, x = 0, z = 0, ry = 0, now = () => new Date(), loadGLTF = null, assetBase = 'assets/theme8/models/' }) {
  const lang = () => ((typeof langIdx === 'function' ? langIdx() : langIdx) ? 1 : 0);
  const M = (px, py, pz, rx = 0, ryy = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(px, py, pz), new T.Quaternion().setFromEuler(new T.Euler(rx, ryy, rz)), new T.Vector3(sx, sy, sz));
  const group = new T.Group(); group.name = 't8-puja'; group.position.set(x, surfaceAt(x, z) || 0, z); group.rotation.y = ry; parent.add(group);
  const solidMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  let L = LOOK.code, disposed = false;
  const owned = []; // 지울 것 (기하 · 재질)

  // ---- 코드 정자 (모델 오기 전 / 못 받았을 때) ----
  const H = [];
  [[9.2, 0.1], [8.4, 0.3], [7.6, 0.5]].forEach(([w, y], i) => H.push(part(T, new T.BoxGeometry(w, 0.2, w), i === 2 ? MARBLE : SAND, M(0, y, 0))));
  for (const [px, pz] of [[-3.2, -3.2], [0, -3.2], [3.2, -3.2], [-3.2, 0], [3.2, 0], [-3.2, 3.2], [3.2, 3.2]]) {
    H.push(part(T, new T.BoxGeometry(0.62, 0.3, 0.62), SAND_D, M(px, 0.75, pz)));
    H.push(part(T, new T.CylinderGeometry(0.2, 0.25, 2.9, 10), SAND, M(px, 2.35, pz)));
    H.push(part(T, new T.BoxGeometry(0.7, 0.25, 0.7), SAND_D, M(px, 3.9, pz)));
  }
  H.push(part(T, new T.BoxGeometry(7.8, 0.32, 7.8), SAND, M(0, 4.18, 0)), part(T, new T.BoxGeometry(8.2, 0.08, 8.2), SAND_D, M(0, 4.0, 0)));
  H.push(part(T, new T.CylinderGeometry(2.55, 2.7, 0.35, 20), MARBLE, M(0, 4.5, 0)));
  H.push(part(T, new T.SphereGeometry(2.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), MARBLE, M(0, 4.65, 0, 0, 0, 0, 1, 0.95, 1)));
  H.push(part(T, new T.SphereGeometry(0.32, 10, 8), BRASS, M(0, 7.15, 0)), part(T, new T.ConeGeometry(0.1, 0.6, 8), BRASS, M(0, 7.7, 0)));
  H.push(part(T, new T.CylinderGeometry(0.42, 0.5, 0.12, 16), BRASS, M(0, 0.66, 0)), part(T, new T.CylinderGeometry(0.05, 0.07, 1.55, 8), BRASS, M(0, 1.45, 0))); // 코드 등잔대
  for (const [ty, tr] of LOOK.code.tiers) H.push(part(T, new T.CylinderGeometry(tr, tr * 0.7, 0.05, 14), BRASS, M(0, 0.6 + ty, 0)));
  const hallGeo = merge(T, H); owned.push(hallGeo);
  const hall = new T.Mesh(hallGeo, solidMat); hall.name = 't8-puja-hall-code'; hall.castShadow = hall.receiveShadow = true; group.add(hall);

  // ---- 꾸밈 (두 모양 공통, 바닥 높이 · 기둥 자리에 맞춰 다시 만듦): 랑골리 · 금잔화 줄 · 디야 받침 ----
  // 랑골리: 코드로 그린 색 가루 무늬 (파일 없음) · 꽃잎 두 격 + 점 테두리 + 가운데 연꽃
  const rCv = document.createElement('canvas'); rCv.width = rCv.height = 1024;
  { const g = rCv.getContext('2d'), C = 512, ring = (r, w, col) => { g.beginPath(); g.arc(C, C, r, 0, 7); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const petals = (n, r0, r1, wd, col, rot = 0) => { for (let k = 0; k < n; k++) { const a = rot + (k / n) * Math.PI * 2; g.save(); g.translate(C, C); g.rotate(a); g.beginPath(); g.moveTo(r0, 0); g.quadraticCurveTo((r0 + r1) / 2, wd, r1, 0); g.quadraticCurveTo((r0 + r1) / 2, -wd, r0, 0); g.fillStyle = col; g.fill(); g.restore(); } };
    const dots = (n, r, s, col) => { g.fillStyle = col; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; g.beginPath(); g.arc(C + Math.cos(a) * r, C + Math.sin(a) * r, s, 0, 7); g.fill(); } };
    g.beginPath(); g.arc(C, C, 508, 0, 7); g.fillStyle = '#d23a6e'; g.fill(); // 바탕 자홍
    petals(24, 300, 505, 46, '#ffb21c'); petals(24, 300, 470, 26, '#ff7a1a', Math.PI / 24); dots(48, 490, 9, '#fff4dc');
    g.beginPath(); g.arc(C, C, 300, 0, 7); g.fillStyle = '#1f9e6b'; g.fill(); petals(16, 140, 298, 40, '#2f6fe0'); petals(16, 150, 270, 20, '#7fc2ff', Math.PI / 16); dots(32, 285, 7, '#fff4dc');
    g.beginPath(); g.arc(C, C, 140, 0, 7); g.fillStyle = '#fff4dc'; g.fill(); petals(8, 30, 138, 34, '#e8407a'); petals(8, 40, 120, 18, '#ffd23c', Math.PI / 8);
    ring(300, 6, '#fff4dc'); ring(140, 6, '#c0182b'); ring(506, 5, '#fff4dc');
    // 가루 느낌: 작은 티끌
    const im = g.getImageData(0, 0, 1024, 1024), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0); }
  const rTex = new T.CanvasTexture(rCv); rTex.colorSpace = T.SRGBColorSpace; rTex.anisotropy = 4;
  const rGeo = new T.CircleGeometry(1.95, 64); rGeo.rotateX(-Math.PI / 2);
  const rMat = new T.MeshStandardMaterial({ map: rTex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }); owned.push(rTex, rGeo, rMat);
  const rangoli = new T.Mesh(rGeo, rMat); rangoli.name = 't8-puja-rangoli'; rangoli.receiveShadow = true; group.add(rangoli);

  let decor = null;
  const TRAY = new T.Vector3();
  function buildDecor() {
    if (decor) { group.remove(decor); decor.geometry.dispose(); }
    const D = [], FL = L.FL;
    rangoli.position.y = FL + 0.006;
    for (const [a0, a1] of L.spans) for (let k = 0; k <= 12; k++) { // 금잔화 줄: 기둥 사이로 늘어짐 + 망고 잎
      const t = k / 12, px = a0 + (a1 - a0) * t, py = L.beamY - 0.12 - Math.sin(t * Math.PI) * 0.45;
      D.push(part(T, new T.SphereGeometry(0.07, 6, 4), k % 2 ? MARI : MARI2, M(px, py, L.frontZ - 0.05)));
      if (k % 3 === 1) D.push(part(T, new T.ConeGeometry(0.05, 0.22, 4), LEAF, M(px, py - 0.16, L.frontZ - 0.05, Math.PI, 0, 0)));
    }
    TRAY.set(1.9, FL + 0.4, L.frontZ - 0.6);
    D.push(part(T, new T.BoxGeometry(1.1, 0.4, 0.6), SAND_D, M(TRAY.x, FL + 0.2, TRAY.z)));
    D.push(part(T, new T.CylinderGeometry(0.42, 0.38, 0.04, 16), BRASS, M(TRAY.x, FL + 0.42, TRAY.z)));
    for (let k = 0; k < 5; k++) D.push(part(T, new T.CylinderGeometry(0.07, 0.045, 0.05, 8), 0xb5562e, M(TRAY.x - 0.24 + k * 0.12, FL + 0.465, TRAY.z + (k % 2 ? 0.1 : -0.08))));
    decor = new T.Mesh(merge(T, D), solidMat); decor.name = 't8-puja-decor'; decor.receiveShadow = true; group.add(decor);
  }
  buildDecor();

  // ---- 종 3개 (앞 들보 안쪽에 사슬로 매달림 · 축 = 사슬 위 끝, 종 모델은 꼭대기가 0) ----
  const bellPts = [[0.0, 0], [0.05, -0.02], [0.09, -0.12], [0.12, -0.26], [0.17, -0.36], [0.19, -0.4], [0.0, -0.4]].map(([a, b]) => new T.Vector2(a, b));
  const codeBellGeo = merge(T, [part(T, new T.LatheGeometry(bellPts, 14), BRASS), part(T, new T.SphereGeometry(0.04, 6, 4), 0x8a6a20, M(0, -0.38, 0))]); owned.push(codeBellGeo);
  const BELLS = [-0.55, 0, 0.55].map((bx) => ({ x: bx, amp: 0, ph: 0 }));
  const CHAIN = 1.5; // 사슬 길이: 종 아래 끝이 손 닿는 2m 쯤
  const chainGeo = new T.CylinderGeometry(0.012, 0.012, 1, 5); chainGeo.translate(0, -0.5, 0); owned.push(chainGeo);
  const chainMat = new T.MeshStandardMaterial({ color: 0x9a7a30, metalness: 0.8, roughness: 0.4 }); owned.push(chainMat);
  const chains = new T.InstancedMesh(chainGeo, chainMat, 3); chains.name = 't8-puja-chains'; group.add(chains);
  let bells = new T.InstancedMesh(codeBellGeo, solidMat, 3); bells.name = 't8-puja-bells'; group.add(bells);

  // ---- 디야 108개 (등잔대 둘레 두 줄, 기둥 안쪽) + 불꽃 ----
  const SLOTS = [];
  for (const [r, n] of [[2.22, 50], [2.5, 58]]) for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + (r > 2.3 ? Math.PI / n : 0); SLOTS.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const cupGeo = new T.CylinderGeometry(0.07, 0.045, 0.05, 8), cupMat = new T.MeshStandardMaterial({ color: 0xb5562e, roughness: 0.9 }); owned.push(cupGeo, cupMat);
  const cups = new T.InstancedMesh(cupGeo, cupMat, DIYA_MAX); cups.name = 't8-puja-diyas'; group.add(cups);
  const flameGeo = new T.SphereGeometry(0.03, 5, 4); flameGeo.scale(1, 2.4, 1); flameGeo.translate(0, 0.07, 0);
  const flameMat = new T.MeshBasicMaterial({ color: 0xffb347, toneMapped: false }); owned.push(flameGeo, flameMat);
  const PLATE_N = 5, LAMP_MAX = 24;
  const flames = new T.InstancedMesh(flameGeo, flameMat, LAMP_MAX + DIYA_MAX + PLATE_N); flames.name = 't8-puja-flames'; flames.frustumCulled = false; group.add(flames);
  const plateGeo = merge(T, [part(T, new T.CylinderGeometry(0.24, 0.2, 0.03, 16), BRASS), part(T, new T.CylinderGeometry(0.02, 0.02, 0.35, 6), BRASS, M(0, -0.19, 0))]); owned.push(plateGeo);
  const plateMat = new T.MeshStandardMaterial({ color: 0xd4a531, metalness: 0.9, roughness: 0.3 }); owned.push(plateMat); // 놋쇠 쟁반
  const plate = new T.Mesh(plateGeo, plateMat); plate.name = 't8-puja-aarti'; plate.visible = false; group.add(plate);
  const lampSpots = () => { const out = []; for (const [ty, tr, n] of L.tiers) for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; out.push([Math.cos(a) * tr * 0.95, L.FL + ty + 0.02, Math.sin(a) * tr * 0.95]); } return out; };
  let LAMP = lampSpots();

  let lit = 0; // 이 기기에서 켠 수 (shortcut: 기기마다 따로 셈, 모든 방문자가 같이 보려면 서버 저장으로 바꿈)
  try { lit = Math.min(DIYA_MAX, JSON.parse(localStorage.getItem('psw-t8-diya') || '{}').lit || 0); } catch { /* 저장 못 함 → 0 */ }
  const shown = () => Math.min(DIYA_MAX, BASE_LIT + lit);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), off = new T.Vector3(), zero = new T.Vector3(0, 0, 0), one = new T.Vector3(1, 1, 1);
  function placeCups() {
    for (let i = 0; i < DIYA_MAX; i++) { const [sx, sz] = SLOTS[i]; m4.compose(v.set(sx, L.FL + 0.025, sz), q.identity(), i < shown() ? one : zero); cups.setMatrixAt(i, m4); }
    cups.instanceMatrix.needsUpdate = true;
  }
  placeCups();

  function ring(hit) {
    const b = BELLS[hit && hit.instanceId != null ? hit.instanceId : 1] || BELLS[1]; b.amp = 0.45; b.ph = 0;
    notify(aartiOn() ? TXT.aarti[lang()] : TXT.bell[lang()]);
  }
  function light(hit) {
    if (hit && hit.point && group.worldToLocal(hit.point.clone()).distanceTo(TRAY) > 1.3) return; // 받침 말고 다른 곳을 누르면 아무 일 없음
    let msg;
    if (BASE_LIT + lit < DIYA_MAX) { lit++; msg = TXT.diya[lang()].replace('{n}', shown()); } else msg = TXT.full[lang()];
    try { localStorage.setItem('psw-t8-diya', JSON.stringify({ lit })); } catch { /* 저장 못 해도 이번 방문엔 보임 */ }
    placeCups(); notify(aartiOn() ? msg + ' ' + TXT.aarti[lang()] : msg);
  }
  const pick = [{ mesh: bells, kind: 'bell', onPick: ring }, { mesh: group, kind: 'diya', onPick: light }];

  // ---- 실사 모델 불러오기 (정자 · 등잔대 · 종) ----
  let models = [];
  if (loadGLTF) {
    Promise.all(['india-mandapa', 'india-lamp', 'india-bell'].map((n) => loadGLTF(assetBase + n + '.dr.glb'))).then(([gm, gl, gb]) => {
      if (disposed) return;
      for (const g of [gm, gl]) g.scene.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      L = LOOK.model; hall.visible = false;
      gl.scene.position.set(0, L.FL, 0);
      group.add(gm.scene, gl.scene); models = [gm.scene, gl.scene, gb.scene];
      let bm = null; gb.scene.traverse((o) => { if (o.isMesh && !bm) bm = o; });
      if (bm) { group.remove(bells); bells.dispose(); bells = new T.InstancedMesh(bm.geometry, bm.material, 3); bells.name = 't8-puja-bells'; bells.castShadow = false; /* (12-21) 흔들리는 종: 멈춘 그림자 맵에 옛 그림자가 남지 않게 */ group.add(bells); pick[0].mesh = bells; }
      LAMP = lampSpots(); buildDecor(); placeCups(); update(0, 0);
    }).catch((err) => { console.warn('[t8-puja] 실사 모델 못 받음 → 코드 정자 유지', err); });
  }

  const aartiOn = () => now().getMinutes() < 5;
  function update(t, dt) {
    dt = Math.min(dt || 0, 0.1);
    const aarti = aartiOn(), big = aarti ? 1.5 : 1;
    BELLS.forEach((b, i) => {
      b.ph += dt * 4.2; b.amp *= Math.exp(-dt * 0.8);
      q.setFromEuler(e.set(Math.sin(b.ph) * b.amp, 0, 0));
      m4.compose(v.set(b.x, L.beamY, L.frontZ - 0.3), q, sc.set(1, CHAIN, 1)); chains.setMatrixAt(i, m4);
      off.set(0, -CHAIN, 0).applyQuaternion(q); // 종은 사슬 끝에 (같이 흔들림)
      m4.compose(v.set(b.x + off.x, L.beamY + off.y, L.frontZ - 0.3 + off.z), q, one); bells.setMatrixAt(i, m4);
    });
    chains.instanceMatrix.needsUpdate = true; bells.instanceMatrix.needsUpdate = true;
    let k = 0;
    const fl = (px, py, pz, s) => { m4.compose(v.set(px, py, pz), q.identity(), sc.set(s, s * (0.85 + 0.3 * Math.sin(t * 13 + k * 1.7) * Math.sin(t * 7.3 + k)), s)); flames.setMatrixAt(k++, m4); };
    const ls = L === LOOK.model ? 0.55 : 1; // 실사 등장대는 접시가 작아 불꽃도 작게
    for (let i = 0; i < LAMP_MAX; i++) { const p = LAMP[i]; if (p) fl(p[0], p[1], p[2], big * ls); else fl(0, 0, 0, 0); }
    for (let i = 0; i < DIYA_MAX; i++) { const [sx, sz] = SLOTS[i]; fl(sx, L.FL + 0.05, sz, i < shown() ? 1 : 0); }
    plate.visible = aarti;
    const a = t * 1.3, px = Math.sin(a) * 0.5, py = L.FL + 1.15 + Math.cos(a) * 0.5, pz = 0.85; // 아르티: 쟁반이 등잔대 앞에서 세로로 둥글게 돎
    plate.position.set(px, py, pz);
    for (let j = 0; j < PLATE_N; j++) { const b = (j / PLATE_N) * Math.PI * 2; fl(px + Math.cos(b) * 0.14, py + 0.015, pz + Math.sin(b) * 0.14, aarti ? 1.2 : 0); }
    flames.instanceMatrix.needsUpdate = true;
  }
  update(0, 0);

  return {
    update,
    pickables: pick, // 종 메시는 모델이 오면 바뀜 → 누를 때마다 pickables[0].mesh 를 다시 읽어 주세요
    get aarti() { return aartiOn(); },
    // 기단 위를 걷게 하려면 바닥 높이로 이 값을 씀 (wx, wz = 세계 좌표). 가운데 평평, 가장자리는 계단처럼 내려감
    floorAt(wx, wz) {
      const c = Math.cos(ry), s = Math.sin(ry), dx = wx - x, dz = wz - z, lx = dx * c - dz * s, lz = dx * s + dz * c, r = Math.max(Math.abs(lx), Math.abs(lz));
      return r <= L.r0 ? L.FL : r >= L.r1 ? 0 : L.FL * (L.r1 - r) / (L.r1 - L.r0);
    },
    footprint: { x, z, half: 4.6, ry }, // 지붕 끝 기준 9.2m 정사각 · 입구 = 회전 전 +z 쪽
    dispose() {
      disposed = true; parent.remove(group);
      for (const g of models) g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      for (const o of owned) o.dispose(); solidMat.dispose(); if (decor) decor.geometry.dispose();
      for (const im of [bells, chains, cups, flames]) im.dispose();
    },
  };
}
