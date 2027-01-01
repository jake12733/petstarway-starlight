// 사진으로 만든 아이 3D(뼈대 없는 GLB)에 네발 뼈대를 스스로 붙이고 걷기 동작을 만든다 (2027-01-01 대표 '도미니언 오브젝트에 뼈대·걷기')
// 몸통 · 다리 4개(위 · 아래) · 머리 · 꼬리. 네발로 선 모양이 아니면(앉은 사진, 다리가 안 보임) null 을 돌려 예전처럼 통통 튀게 둔다
export function autoRigQuadruped(T, model) {
  const meshes = [];
  model.traverse((o) => { if (o.isMesh) meshes.push(o); });
  if (meshes.length !== 1 || meshes[0].isSkinnedMesh) return null;
  const mesh = meshes[0], geo = mesh.geometry, pos = geo.attributes.position, N = pos.count;
  if (!mesh.parent || N < 500) return null;
  model.updateMatrixWorld(true);
  const M = new T.Matrix4().copy(model.matrixWorld).invert().multiply(mesh.matrixWorld), Minv = M.clone().invert();
  const P = new Float32Array(N * 3), v = new T.Vector3(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < N; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(M); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
    for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i * 3 + k]); hi[k] = Math.max(hi[k], P[i * 3 + k]); }
  }
  const A = hi[2] - lo[2] >= hi[0] - lo[0] ? 2 : 0, B = 2 - A; // A: 몸 길이 방향, B: 좌우
  const H = hi[1] - lo[1], L = hi[A] - lo[A];
  if (H <= 0 || L <= 0) return null;
  // 다리 끝 높이: 아래에서부터 올라가며 몸 길이 방향으로 반 넘게 차는 높이(다리 사이는 비어 있음)
  const BINS = 48, LV = 40, occ = Array.from({ length: LV }, () => new Uint8Array(BINS));
  for (let i = 0; i < N; i++) {
    const l = Math.floor((P[i * 3 + 1] - lo[1]) / H * LV); if (l < 0 || l >= LV) continue;
    occ[l][Math.min(BINS - 1, Math.floor((P[i * 3 + A] - lo[A]) / L * BINS))] = 1;
  }
  let legTop = -1;
  for (let l = 2; l < LV * 0.8; l++) { let c = 0; for (const x of occ[l]) c += x; if (c / BINS > 0.5) { legTop = lo[1] + (l / LV) * H; break; } }
  if (legTop < lo[1] + 0.15 * H || legTop > lo[1] + 0.75 * H) return null;
  // 발 쪽 점을 앞뒤 두 무리로(1차원 2-평균), 좌우는 가운데로 나눔
  const footY = lo[1] + 0.5 * (legTop - lo[1]);
  let c1 = lo[A], c2 = hi[A], sumB = 0, nf = 0;
  for (let it = 0; it < 10; it++) {
    let s1 = 0, n1 = 0, s2 = 0, n2 = 0;
    for (let i = 0; i < N; i++) { if (P[i * 3 + 1] > footY) continue; const a = P[i * 3 + A]; if (Math.abs(a - c1) < Math.abs(a - c2)) { s1 += a; n1++; } else { s2 += a; n2++; } }
    if (!n1 || !n2) return null; c1 = s1 / n1; c2 = s2 / n2;
  }
  if (Math.abs(c2 - c1) < 0.25 * L) return null;
  const sA = (c1 + c2) / 2;
  for (let i = 0; i < N; i++) if (P[i * 3 + 1] <= footY) { sumB += P[i * 3 + B]; nf++; }
  const sB = sumB / nf;
  // 어느 쪽이 머리인가: 다리 위 양 끝 18% 중 점이 많은 쪽(머리는 크고 꼬리는 가늘다)
  let nPlus = 0, nMinus = 0;
  for (let i = 0; i < N; i++) { if (P[i * 3 + 1] < legTop) continue; const a = P[i * 3 + A]; if (a > hi[A] - 0.18 * L) nPlus++; else if (a < lo[A] + 0.18 * L) nMinus++; }
  const dir = nPlus >= nMinus ? 1 : -1;
  const frontIsC2 = (c2 > c1) === (dir > 0);
  // 다리 4개: 앞/뒤 × 좌/우, 다리 높이 점들로 자리와 굵기
  const legs = [0, 1, 2, 3].map(() => ({ sa: 0, sb: 0, saa: 0, n: 0 }));
  const legOf = (i) => { const front = (P[i * 3 + A] > sA) === frontIsC2; return (front ? 0 : 2) + (P[i * 3 + B] > sB ? 1 : 0); };
  for (let i = 0; i < N; i++) { if (P[i * 3 + 1] >= legTop) continue; const g = legs[legOf(i)], a = P[i * 3 + A]; g.sa += a; g.sb += P[i * 3 + B]; g.saa += a * a; g.n++; }
  if (legs.some((g) => g.n < 30)) return null;
  for (const g of legs) { g.a = g.sa / g.n; g.b = g.sb / g.n; g.ra = Math.max(2 * Math.sqrt(Math.max(0, g.saa / g.n - g.a * g.a)), 0.05 * L); }
  const fOf = (a) => (a - (lo[A] + hi[A]) / 2) * dir; // 앞쪽이 + 인 몸 길이 좌표
  const fFront = Math.max(fOf(legs[0].a), fOf(legs[1].a)), fBack = Math.min(fOf(legs[2].a), fOf(legs[3].a));
  const hipY = legTop + 0.08 * H, kneeY = lo[1] + 0.5 * (legTop - lo[1]), band = 0.12 * H, kBand = 0.08 * H;
  const pt = (a, y, b) => { const p = new T.Vector3(); p.setComponent(A, a); p.setComponent(B, b); p.y = y; return p.applyMatrix4(Minv); };
  const aOfF = (f) => f * dir + (lo[A] + hi[A]) / 2;
  // 뼈: 0 몸통, 1~4 다리 위, 5~8 다리 아래, 9 머리, 10 꼬리
  const bones = [], wp = [];
  const mk = (p, parent) => { const b = new T.Bone(); wp.push(p); bones.push(b); if (parent != null) { bones[parent].add(b); b.position.copy(p).sub(wp[parent]); } else b.position.copy(p); return bones.length - 1; };
  const midB = (legs[0].b + legs[1].b + legs[2].b + legs[3].b) / 4;
  mk(pt(aOfF((fFront + fBack) / 2), hipY, midB), null);
  const up = legs.map((g) => mk(pt(g.a, hipY, g.b), 0));
  const low = legs.map((g, k) => mk(pt(g.a, kneeY, g.b), up[k]));
  const fHead = fFront + 0.05 * L, fTail = fBack - 0.05 * L;
  const head = mk(pt(aOfF(fFront), hipY + 0.15 * H, midB), 0);
  const tail = mk(pt(aOfF(fBack), hipY + 0.12 * H, midB), 0);
  const ss = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const si = new Uint16Array(N * 4), sw = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const y = P[i * 3 + 1], a = P[i * 3 + A], f = fOf(a), k = legOf(i), g = legs[k];
    let lw = (1 - ss(legTop, legTop + band, y)) * (1 - ss(g.ra, 2 * g.ra, Math.abs(a - g.a)));
    const lowW = lw * (1 - ss(kneeY - kBand, kneeY + kBand, y)), upW = lw - lowW, rest = 1 - lw;
    const hw = rest * ss(fHead, fHead + 0.12 * L, f), tw = rest * ss(-fTail, -fTail + 0.1 * L, -f), bw = rest - hw - tw;
    si[i * 4] = up[k]; sw[i * 4] = upW; si[i * 4 + 1] = low[k]; sw[i * 4 + 1] = lowW;
    si[i * 4 + 2] = 0; sw[i * 4 + 2] = bw; si[i * 4 + 3] = hw >= tw ? head : tail; sw[i * 4 + 3] = Math.max(hw, tw);
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  const sk = new T.SkinnedMesh(geo, mesh.material);
  sk.name = mesh.name; sk.position.copy(mesh.position); sk.quaternion.copy(mesh.quaternion); sk.scale.copy(mesh.scale);
  sk.castShadow = mesh.castShadow; sk.frustumCulled = false;
  const parent = mesh.parent; parent.add(sk); parent.remove(mesh);
  sk.add(bones[0]); sk.updateMatrixWorld(true); sk.bind(new T.Skeleton(bones));
  // 움직임 축(뼈가 사는 메시 좌표): 다리 흔들기는 좌우축, 꼬리 흔들기는 위축
  const q = new T.Quaternion(); M.decompose(new T.Vector3(), q, new T.Vector3()); q.invert();
  const fwd = new T.Vector3(); fwd.setComponent(A, dir);
  const side = new T.Vector3(0, 1, 0).cross(fwd).applyQuaternion(q).normalize(), upL = new T.Vector3(0, 1, 0).applyQuaternion(q).normalize();
  const bodyBase = bones[0].position.clone(), bobUnit = upL.clone().multiplyScalar(0.012 * H / M.getMaxScaleOnAxis());
  const PH = [0, Math.PI, Math.PI, 0]; // 앞왼·뒤오른 같이, 앞오른·뒤왼 같이(종종걸음)
  let ph = 0, idle = 0;
  const update = (dt, speed = 1) => {
    const amp = ss(0.2, 0.7, speed);
    ph += dt * 9 * Math.min(2.2, Math.max(0.5, speed)); idle += dt;
    for (let k = 0; k < 4; k++) {
      const p = ph + PH[k];
      bones[up[k]].quaternion.setFromAxisAngle(side, -Math.sin(p) * 0.42 * amp);
      bones[low[k]].quaternion.setFromAxisAngle(side, Math.max(0, Math.cos(p)) * 0.55 * amp);
    }
    bones[0].position.copy(bodyBase).addScaledVector(bobUnit, Math.abs(Math.cos(ph)) * amp);
    bones[head].quaternion.setFromAxisAngle(side, Math.sin(ph * 2) * 0.05 * amp + Math.sin(idle * 1.3) * 0.04 * (1 - amp));
    bones[tail].quaternion.setFromAxisAngle(upL, Math.sin(idle * (6 + 6 * amp)) * (0.28 + 0.12 * amp));
  };
  return { update, skinned: sk, bones };
}
