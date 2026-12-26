// 인도 테마 · 정원의 소 떼 (2026-12-21 김민찬 대표 제안: "소를 정원에 풀어놓는다던지")
// 실사 모델: Tripo(그림 → 3D · 면 6천 개로 다시 짜기 · 네발 뼈대 · 걷기 동작) → Blender(길이 2.1m · 발 0 · 머리 +x) → gltf-transform(1024 webp · Draco)
//   india-cow.dr.glb (391KB, 삼각형 6,000, 뼈 26개, 동작 'preset:quadruped:walk' 2.58초)
// 혹 달린 흰 인도 소(제부) · 금잔화 목걸이 · 목 방울 · 이마 붉은 점(틸라크) · 칠한 뿔(타밀 마투 퐁갈 풍습).
// 걷기 / 멈춰서 풀 뜯기(목뼈를 숙임)를 번갈아 하고, 누르면 풀을 줌(가우 세바). 오늘 준 횟수는 이 기기에 저장.
// (12-22) 멈춰 서기 · 풀 뜯기는 잔디(t8-ground) 위에서만. 돌길 · 대리석 · 수로 가장자리 · 꽃밭은 지나가기만 함.
//   grassAt(x, z) 를 넘기면 그것을 쓰고(예: (x, z) => !isPaved(x, z)), 없으면 만들 때 장면의 바닥 높이 포장 · 대리석 · 물 · 꽃밭 면을 0.5m 칸에 한 번 찍어 둠.
// 모델을 못 받으면(또는 loadGLTF 없이 부르면) 코드로 만든 소가 그대로 걷는다. three.js 는 인자 T 로 받음 (import 없음).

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
// 뼈대 있는 모델 복제 (three 예제 SkeletonUtils.clone 과 같은 일 · 사이트 vendor 에 그 파일이 없어서 여기 둠)
function cloneSkinned(src) {
  const dst = src.clone(true), map = new Map();
  (function walk(a, b) { map.set(a, b); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(src, dst);
  dst.traverse((n) => { if (!n.isSkinnedMesh) return; const s = [...map].find(([a, b]) => b === n)[0]; n.bind(new s.skeleton.constructor(s.skeleton.bones.map((b) => map.get(b)), s.skeleton.boneInverses), s.bindMatrix); });
  return dst;
}

const TXT = {
  first: ['🌾 소에게 풀을 줬어요. 인도에서는 소에게 먹이를 주는 일(가우 세바)을 복을 짓는 착한 일로 여겨요.', '🌾 You fed the cow. In India, feeding cows (gau seva) is seen as a kind and blessed deed.'],
  more: ['🐄 소가 방울을 딸랑이며 고개를 끄덕여요. 오늘 {n}번째 먹이예요.', '🐄 The cow nods and its bell jingles. Treat #{n} today.'],
};

export function createCowHerd({ T, parent, blocked = () => false, surfaceAt = () => 0, notify = () => {}, langIdx = 0, center = { x: 0, z: -20 }, radius = 30, count = 7, seed = 8, loadGLTF = null, assetBase = 'assets/theme8/models/', grassAt = null, margin = 1 }) {
  const lang = () => ((typeof langIdx === 'function' ? langIdx() : langIdx) ? 1 : 0);
  let s = seed >>> 0 || 1; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));

  // ---- 코드 소 (앞 = +x, 발바닥 = y 0) ----
  const CREAM = 0xf2ece2, GREY = 0xb9b2a8, DARK = 0x3b322c, MARI = 0xff9c1a, MARI2 = 0xffd23c, GOLD = 0xd4a531, RED = 0xc0182b, HORN = 0xd2452e;
  const bodyGeo = merge(T, [
    part(T, new T.CapsuleGeometry(0.4, 0.78, 4, 12), CREAM, M(-0.04, 1.02, 0, 0, 0, Math.PI / 2, 1.12, 1, 0.78)), // 몸통
    part(T, new T.SphereGeometry(0.27, 10, 7), CREAM, M(0.42, 1.36, 0, 0, 0, -0.3, 1.1, 1, 0.8)), // 혹
    part(T, new T.BoxGeometry(0.46, 0.34, 0.07), GREY, M(0.72, 0.74, 0, 0, 0, 0.5)), // 늘어진 목살
    part(T, new T.CylinderGeometry(0.15, 0.21, 0.5, 8), CREAM, M(0.92, 1.12, 0, 0, 0, -1.0)), // 목
    part(T, new T.CylinderGeometry(0.1, 0.13, 0.46, 8), CREAM, M(1.17, 1.0, 0, 0, 0, 0.85, 1, 1, 0.95)), // 머리
    part(T, new T.SphereGeometry(0.1, 8, 6), DARK, M(1.34, 0.86, 0, 0, 0, 0, 1, 0.8, 1.05)), // 주둥이
    part(T, new T.SphereGeometry(0.025, 6, 4), RED, M(1.2, 1.15, 0)), // 이마 붉은 점
    part(T, new T.BoxGeometry(0.2, 0.04, 0.11), GREY, M(1.07, 1.08, 0.16, 0.9, 0, 0)), part(T, new T.BoxGeometry(0.2, 0.04, 0.11), GREY, M(1.07, 1.08, -0.16, -0.9, 0, 0)), // 귀
    part(T, new T.ConeGeometry(0.045, 0.3, 6), HORN, M(1.05, 1.3, 0.1, 0.45, 0, -0.25)), part(T, new T.ConeGeometry(0.045, 0.3, 6), HORN, M(1.05, 1.3, -0.1, -0.45, 0, -0.25)), // 칠한 뿔
    part(T, new T.TorusGeometry(0.25, 0.055, 5, 14), MARI, M(0.84, 1.02, 0, 0, Math.PI / 2, -0.55)), part(T, new T.TorusGeometry(0.3, 0.045, 5, 14), MARI2, M(0.8, 0.95, 0, 0, Math.PI / 2, -0.45)), // 금잔화
    part(T, new T.SphereGeometry(0.07, 8, 6), GOLD, M(0.86, 0.66, 0)), // 목 방울
    part(T, new T.CylinderGeometry(0.025, 0.02, 0.75, 5), CREAM, M(-0.86, 0.72, 0, 0, 0, -0.12)), part(T, new T.SphereGeometry(0.06, 6, 4), DARK, M(-0.82, 0.34, 0, 0, 0, 0, 1, 1.6, 1)), // 꼬리
  ]);
  const legGeo = merge(T, [part(T, new T.CylinderGeometry(0.075, 0.06, 0.72, 6), CREAM, M(0, -0.36, 0)), part(T, new T.CylinderGeometry(0.065, 0.07, 0.07, 6), DARK, M(0, -0.745, 0))]);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const LEGS = [[0.52, 0.2], [0.52, -0.2], [-0.5, 0.2], [-0.5, -0.2]], LEG_Y = 0.8;

  // ---- 소 자리 (막힌 곳 피함) ----
  const free = (x, z) => Math.hypot(x - center.x, z - center.z) <= radius && !blocked(x, z) && !blocked(x + 1.2, z) && !blocked(x - 1.2, z) && !blocked(x, z + 1.2) && !blocked(x, z - 1.2);
  // 머물 자리 = 잔디 위 + 몸 둘레(margin m)도 잔디 + 높은 바닥(기단 · 계단) 아님
  const grass = grassAt || floorMask();
  const restOk = (x, z) => surfaceAt(x, z) < 0.08 && grass(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => grass(x + Math.cos(k * 0.785) * margin, z + Math.sin(k * 0.785) * margin));
  function floorMask() { // 무리 범위의 바닥 높이(1m 아래) · 위를 보는 면 중 잔디가 아닌 것(포장 · 경계석 · 대리석 · 사암 · 물 · 꽃밭)을 칸에 찍음
    const CELL = 0.5, R = radius + margin + 2, x0 = center.x - R, z0 = center.z - R, N = Math.ceil((2 * R) / CELL), hard = new Uint8Array(N * N);
    let root = parent; while (root.parent) root = root.parent; root.updateMatrixWorld(true);
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), nr = new T.Vector3();
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !/^t8-(pave|curb|marble|sand|water|flowerbed)/.test(o.name)) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count, mw = o.matrixWorld;
      for (let i = 0; i + 2 < n; i += 3) {
        a.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mw); b.fromBufferAttribute(pos, idx ? idx.getX(i + 1) : i + 1).applyMatrix4(mw); c.fromBufferAttribute(pos, idx ? idx.getX(i + 2) : i + 2).applyMatrix4(mw);
        if (Math.max(a.y, b.y, c.y) > 1) continue;
        const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - x0) / CELL)), i1 = Math.min(N - 1, Math.floor((Math.max(a.x, b.x, c.x) - x0) / CELL));
        const j0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - z0) / CELL)), j1 = Math.min(N - 1, Math.floor((Math.max(a.z, b.z, c.z) - z0) / CELL));
        if (i0 > i1 || j0 > j1 || Math.abs(nr.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize().y) < 0.5) continue;
        const d = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (Math.abs(d) < 1e-9) continue;
        for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
          const px = x0 + (k + 0.5) * CELL - a.x, pz = z0 + (j + 0.5) * CELL - a.z, u = (px * (c.z - a.z) - (c.x - a.x) * pz) / d, v = ((b.x - a.x) * pz - px * (b.z - a.z)) / d;
          if (u >= 0 && v >= 0 && u + v <= 1) hard[j * N + k] = 1;
        }
      }
    });
    return (x, z) => { const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL); return i >= 0 && j >= 0 && i < N && j < N && !hard[j * N + i]; };
  }
  // 가는 길에 막힌 곳이 없는지(1m 간격): 수로 건너편을 고르면 물가에 막혀 서 있게 됨
  const clear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); for (let k = 1; k < n; k++) if (blocked(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n)) return false; return true; };
  const spot = (from) => { for (let k = 0; k < 80; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * radius, x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r; if (free(x, z) && restOk(x, z) && (!from || clear(from.x, from.z, x, z))) return [x, z]; } return null; };
  const cows = [];
  for (let i = 0; i < count; i++) { const p = spot(); if (!p) continue; cows.push({ x: p[0], z: p[1], yaw: rnd() * 6.283, st: 'graze', t: 1 + rnd() * 4, tx: p[0], tz: p[1], ph: rnd() * 6.283, sp: 0, walkW: 0, low: 1, happy: 0, m: null }); }

  const group = new T.Group(); group.name = 't8-cows'; parent.add(group);
  const body = new T.InstancedMesh(bodyGeo, mat, Math.max(1, cows.length)); body.count = cows.length; body.name = 't8-cow-body';
  const legs = new T.InstancedMesh(legGeo, mat, Math.max(4, cows.length * 4)); legs.count = cows.length * 4; legs.name = 't8-cow-legs';
  for (const m of [body, legs]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
  // (12-21 고침) 움직이는 소는 그림자를 드리우지 않음: 테마 그림자 맵이 멈춰 있어(autoUpdate=false) 소가 떠난 자리에 그림자가 남음 → 바닥에 둥근 그림자
  const shTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(0.35, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const shGeo = new T.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
  const shadow = new T.InstancedMesh(shGeo, new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), Math.max(1, cows.length));
  shadow.count = cows.length; shadow.name = 't8-cow-shadow'; shadow.frustumCulled = false; shadow.renderOrder = 1; shadow.raycast = () => {}; group.add(shadow);
  const TINT = [0xffffff, 0xf3efe9, 0xe2dcd2, 0xfff4e4, 0xd8d2ca];
  cows.forEach((c, i) => body.setColorAt(i, new T.Color(TINT[i % TINT.length])));
  if (body.instanceColor) body.instanceColor.needsUpdate = true;

  // ---- 실사 소 불러오기: 한 번 받아서 마리 수만큼 복제 ----
  let modelSrc = null, disposed = false;
  if (loadGLTF && cows.length) {
    loadGLTF(assetBase + 'india-cow.dr.glb').then((g) => {
      if (disposed) return;
      const clip = g.animations.find((a) => /walk/i.test(a.name)) || g.animations[0];
      modelSrc = g.scene;
      cows.forEach((c, i) => {
        const root = cloneSkinned(g.scene); root.userData.cowIdx = i; root.position.set(c.x, surfaceAt(c.x, c.z), c.z); root.rotation.set(0, c.yaw, 0); // 받자마자 제자리(다음 update 전 한 장면도 원점에 안 보이게)
        root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; o.frustumCulled = false; } });
        const mixer = new T.AnimationMixer(root), walk = clip ? mixer.clipAction(clip) : null;
        if (walk) { walk.play(); walk.time = rnd() * clip.duration; walk.setEffectiveWeight(0); }
        let neck = null, head = null; root.traverse((o) => { if (o.isBone && /Spine_?6/.test(o.name)) neck = o; if (o.isBone && /Head/.test(o.name)) head = o; });
        c.m = { root, mixer, walk, neck, head, q0: [neck ? neck.quaternion.clone() : null, head ? head.quaternion.clone() : null] };
        group.add(root);
      });
      group.remove(body, legs); // (12-21 고침) 숨기기만 하면 광선이 안 보이는 코드 소(옛 자리)를 먼저 맞힘
    }).catch((err) => { console.warn('[t8-cows] 실사 모델 못 받음 → 코드 소 유지', err); });
  }

  const mB = new T.Matrix4(), mL = new T.Matrix4(), q = new T.Quaternion(), qa = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), ax = new T.Vector3(), one = new T.Vector3(1, 1, 1), inv = new T.Matrix4(), sc = new T.Vector3();
  function nextState(c) {
    const here = restOk(c.x, c.z); // 잔디가 아니면 멈추지 않고 곧장 잔디로 걸어감
    if (!here || rnd() < 0.55) { const p = spot(c); if (p) { c.st = 'walk'; c.tx = p[0]; c.tz = p[1]; c.t = 25; return; } }
    c.st = here ? 'graze' : 'stand'; c.t = here ? 5 + rnd() * 8 : 0.5; // stand = 고개를 숙이지 않고 잠깐 뒤 다시 길을 찾음(잔디 자리를 못 찾은 드문 경우)
  }
  // 뼈를 세계 기준 축으로 숙임 (부모 회전을 고려)
  function bend(bone, worldAxis, ang) {
    if (!bone || !ang) return;
    inv.copy(bone.parent.matrixWorld).invert(); ax.copy(worldAxis).transformDirection(inv);
    bone.quaternion.premultiply(qa.setFromAxisAngle(ax, ang));
  }
  function update(t, dt) {
    dt = Math.min(dt || 0, 0.1);
    for (let i = 0; i < cows.length; i++) {
      const c = cows[i]; c.t -= dt; c.happy = Math.max(0, c.happy - dt);
      let walking = false;
      if (c.st === 'walk' && !c.happy) {
        const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
        const want = Math.atan2(-dz, dx), dy = ((want - c.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        c.yaw += Math.max(-1.0 * dt, Math.min(1.0 * dt, dy));
        c.sp += ((Math.abs(dy) > 0.6 ? 0.18 : 0.62) - c.sp) * Math.min(1, dt * 2);
        const nx = c.x + Math.cos(c.yaw) * c.sp * dt, nz = c.z - Math.sin(c.yaw) * c.sp * dt;
        const crowd = cows.some((o) => o !== c && Math.hypot(o.x - nx, o.z - nz) < 2.6 && Math.hypot(o.x - nx, o.z - nz) < Math.hypot(o.x - c.x, o.z - c.z));
        const stuck = blocked(nx + Math.cos(c.yaw) * 1.2, nz - Math.sin(c.yaw) * 1.2) || blocked(nx, nz);
        if (d < 0.6 || c.t < 0 || crowd || (stuck && Math.abs(dy) < 0.6)) nextState(c);
        else if (!stuck) { c.x = nx; c.z = nz; walking = true; } // 막혔지만 아직 목표 쪽으로 도는 중이면 제자리에서 돎(목표를 자꾸 바꾸며 서 있지 않게)
      } else if (c.t < 0 && !c.happy) nextState(c);
      if (!walking) c.sp = 0;
      const lowT = c.st === 'graze' && !c.happy ? 1 : 0; c.low += (lowT - c.low) * Math.min(1, dt * 1.2);
      const y = surfaceAt(c.x, c.z);
      mB.compose(v.set(c.x, y + 0.03, c.z), q.setFromEuler(e.set(0, c.yaw, 0)), sc.set(2.3, 1, 0.95)); shadow.setMatrixAt(i, mB);
      if (c.m) { // 실사 소
        const { root, mixer, walk, neck, head, q0 } = c.m;
        c.walkW += ((walking ? 1 : 0) - c.walkW) * Math.min(1, dt * 3);
        if (walk) { walk.setEffectiveWeight(c.walkW); walk.timeScale = walking ? c.sp / 0.62 : 0.4; }
        root.position.set(c.x, y, c.z); root.rotation.set(0, c.yaw, 0);
        // (12-21 고침) 지난 장면에 숙인 만큼 되돌린 뒤 동작을 입힘. 미서는 값이 같으면 뼈를 다시 안 써서, 안 되돌리면 서 있는 소의 숙임이 쌓여 목이 돎
        if (neck) neck.quaternion.copy(q0[0]); if (head) head.quaternion.copy(q0[1]);
        mixer.update(dt);
        if (neck) q0[0].copy(neck.quaternion); if (head) q0[1].copy(head.quaternion);
        root.updateMatrixWorld(true);
        // 고개 숙이기: 앞 방향(cos, 0, -sin)에 수직인 수평축 (-sin, 0, -cos) 으로 돌림 (+ 각도 = 머리 아래. 12-21 부호 고침: 전에는 머리가 올라감)
        ax.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
        const nod = c.happy ? Math.sin(t * 7) * 0.12 : 0, chew = c.low > 0.5 ? Math.sin(t * 3 + i) * 0.04 : 0;
        bend(neck, ax, c.low * 0.55 + nod); neck && neck.updateMatrixWorld(true);
        bend(head, ax, c.low * 0.35 + chew + nod);
        continue;
      }
      // 코드 소
      if (walking) c.ph += dt * 4.2;
      const sw = walking ? Math.sin(c.ph) * 0.38 : 0;
      const pitch = c.happy ? Math.sin(t * 7) * 0.08 : -0.13 * c.low - Math.sin(t * 1.3 + i) * 0.03 * c.low;
      e.set(0, c.yaw, pitch); q.setFromEuler(e); mB.compose(v.set(c.x, y + (walking ? Math.abs(Math.sin(c.ph)) * 0.03 : 0), c.z), q, one); body.setMatrixAt(i, mB);
      for (let k = 0; k < 4; k++) {
        const [lx, lz] = LEGS[k], a = (k === 0 || k === 3 ? sw : -sw);
        mL.compose(v.set(lx, LEG_Y, lz), q.setFromEuler(e.set(0, 0, a)), one);
        legs.setMatrixAt(i * 4 + k, mL.premultiply(mB));
      }
    }
    body.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true; shadow.instanceMatrix.needsUpdate = true;
  }
  update(0, 0);

  function onPick(hit) {
    let i = -1;
    if (hit && hit.object === body) i = hit.instanceId;
    else if (hit && hit.object === legs) i = Math.floor(hit.instanceId / 4);
    else for (let o = hit && hit.object; o; o = o.parent) if (o.userData.cowIdx != null) { i = o.userData.cowIdx; break; }
    const c = cows[i]; if (!c) return;
    const ok = restOk(c.x, c.z); c.st = ok ? 'graze' : 'stand'; c.t = ok ? 4 : 2.5; c.happy = 2.5; // 길 위에서 받으면 인사만 하고 잔디로 감
    const day = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); let n = 1; // 이 기기 시각 기준 날짜(UTC 로 세면 한국은 오전 9시에 바뀜)
    try { const o = JSON.parse(localStorage.getItem('psw-t8-cowfeed') || '{}'); n = o.d === day ? (o.n || 0) + 1 : 1; localStorage.setItem('psw-t8-cowfeed', JSON.stringify({ d: day, n })); } catch { /* 저장 못 해도 체험은 됨 */ }
    const L = lang(); notify(n === 1 ? TXT.first[L] : TXT.more[L].replace('{n}', n));
  }

  return {
    update,
    pickables: [{ mesh: group, kind: 'cow', onPick }], // group 아래(코드 소 · 실사 소 모두)를 recursive 로 맞추면 됨
    count: cows.length,
    positions: () => cows.map((c) => [c.x, c.z]), // 길 막기 · 미니맵 점 찍기용
    states: () => cows.map((c) => c.st), // 시험용 (walk · graze · stand)
    dispose() {
      disposed = true; parent.remove(group); bodyGeo.dispose(); legGeo.dispose(); mat.dispose(); body.dispose(); legs.dispose(); shGeo.dispose(); shTex.dispose(); shadow.material.dispose(); shadow.dispose();
      for (const c of cows) if (c.m) c.m.mixer.stopAllAction();
      if (modelSrc) modelSrc.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].dispose(); o.material.dispose(); } });
    },
  };
}
