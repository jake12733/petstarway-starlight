// 테마1 달빛 회랑 안쪽 · 처마 마감 (2026-12-22 대표 지시 '이런 곳들도 전체적으로 마감 깔끔하게, 지붕 있는 곳들도').
// 벽 갓돌 위에 평천장이 바로 얹혀 맨 돌 · 맨 판자로 끝나 보이던 것 → 양쪽 벽 위 나무 도리, 바깥 벽 묶음 이음매마다 통로를 가로지르는 보와
// 두 끝 받침, 천장 서까래, 지붕 처마 끝 나무 띠(평고대). 상자 하나(1×1×1)를 늘려 찍어 전부 그리기 1번. 벽 틈 돌기둥 · 박공 · 처마 밑 판(#94)은 그대로.
import * as T from '../vendor/three.module.js';

export function addCloisterTrim(deco, { bays, k, bayW, gap, roofTop, ceilY, eave, CL, r0, r1 }) {
  const mat = new T.MeshStandardMaterial({ color: 0x8a6a50, roughness: 0.8, emissive: 0x3a2618, emissiveIntensity: 0.35 }); // 회랑 천장 · 정자 나무와 같은 갈색
  const box = new T.BoxGeometry(1, 1, 1), ob = new T.Object3D();
  const put = (x, y, z, yaw, sx, sy, sz) => { ob.position.set(x, y, z); ob.rotation.set(0, yaw, 0); ob.scale.set(sx, sy, sz); ob.updateMatrix(); deco.add(box, mat, ob.matrix.clone()); };
  const capFront = 0.22 * k, plateD = 0.22, plateH = ceilY - (roofTop - 0.23); // 갓돌 · 틈 돌기둥 앞면, 도리 깊이 · 높이(천장 밑 ~ 갓돌 밑)
  // 1) 도리: 벽 묶음마다 갓돌 앞에 붙여 천장까지(이웃 묶음 도리와 이어지게 틈만큼 길게)
  for (const b of bays) {
    const dz = capFront + plateD / 2, x = b.x - Math.sin(b.yaw) * dz, z = b.z - Math.cos(b.yaw) * dz;
    put(x, ceilY - plateH / 2, z, b.yaw, bayW + gap + 0.04, plateH, plateD);
  }
  const rA = CL.Rin + capFront, rB = CL.Rout - capFront, span = rB - rA, rc = (rA + rB) / 2, radial = (a) => a - Math.PI / 2;
  // 2) 보: 바깥 벽 묶음 이음매마다 통로를 가로질러 두 도리에 걸침 + 두 끝 밑 받침(까치발)
  bays.forEach((b, i) => {
    const nx = bays[i + 1]; if (b.side !== 'B' || !nx || nx.side !== 'B' || nx.seg !== b.seg) return;
    const a = b.theta + (bayW / 2 + gap / 2) / b.R, s = Math.sin(a), c = Math.cos(a);
    put(s * rc, ceilY - 0.19, c * rc, radial(a), span, 0.38, 0.24);
    for (const [r, d] of [[CL.Rin + 0.1 * k, 1], [CL.Rout - 0.1 * k, -1]]) { const depth = capFront + plateD - 0.1 * k, rr = r + d * depth / 2; put(s * rr, roofTop - 0.23 - 0.18, c * rr, radial(a), depth, 0.36, 0.18); }
  });
  // 3) 서까래: 지붕 구간마다 0.9 m 간격으로 통로를 가로지름(천장 판자 밑)
  // 4) 처마 끝 나무 띠: 지붕 안 · 바깥 끝을 따라 2 m 남짓 곧은 조각으로
  for (let s = 0; s < CL.spans.A.length; s++) {
    const a0 = Math.min(CL.spans.A[s][0], CL.spans.B[s][0]) - 0.35 / CL.center, a1 = Math.max(CL.spans.A[s][1], CL.spans.B[s][1]) + 0.35 / CL.center;
    const n = Math.max(1, Math.round((a1 - a0) * CL.center / 0.9));
    for (let j = 0; j < n; j++) { const a = a0 + (j + 0.5) * (a1 - a0) / n; put(Math.sin(a) * rc, ceilY - 0.05, Math.cos(a) * rc, radial(a), span, 0.1, 0.12); }
    for (const r of [r0 - 0.04, r1 + 0.04]) {
      const m = Math.max(1, Math.ceil((a1 - a0) * r / 2.2)), da = (a1 - a0) / m, len = 2 * r * Math.sin(da / 2) + 0.03;
      for (let j = 0; j < m; j++) { const a = a0 + (j + 0.5) * da, rr = r * Math.cos(da / 2); put(Math.sin(a) * rr, (ceilY + eave) / 2, Math.cos(a) * rr, a, len, eave - ceilY + 0.2, 0.08); }
    }
  }
}