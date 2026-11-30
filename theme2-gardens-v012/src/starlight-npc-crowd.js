/**
 * GPU Instanced 300-NPC Crowd Renderer
 * - 300개의 움직이는 방문객 NPC를 단 3개의 InstancedMesh(몸통·머리·그림자)로 렌더링
 * - 거리 기반 시야/거리 컬링(55m) + 클라이언트 보간 + 서버 10Hz AOI 델타 동기화 지원
 */
export function createOptimizedNpcCrowd(T, scene, { groundAt, maxCount = 300, initialCount = 300, apiBase = '' } = {}) {
  const root = new T.Group();
  root.name = 'OptimizedNpcCrowd300';
  scene.add(root);

  const MAX = Math.max(1, Math.min(500, maxCount));
  const bodyGeo = new T.CapsuleGeometry(0.22, 0.44, 4, 8);
  const bodyMat = new T.MeshStandardMaterial({ roughness: 0.78, metalness: 0.04 });
  const headGeo = new T.SphereGeometry(0.2, 10, 8);
  const headMat = new T.MeshStandardMaterial({ color: 0xffe4cf, roughness: 0.72 });
  const shadowGeo = new T.CircleGeometry(0.26, 10);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new T.MeshBasicMaterial({ color: 0x111827, transparent: true, opacity: 0.24, depthWrite: false });

  const bodyMesh = new T.InstancedMesh(bodyGeo, bodyMat, MAX);
  const headMesh = new T.InstancedMesh(headGeo, headMat, MAX);
  const shadowMesh = new T.InstancedMesh(shadowGeo, shadowMat, MAX);
  for (const m of [bodyMesh, headMesh, shadowMesh]) {
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = false;
    m.count = 0;
    root.add(m);
  }

  const palette = [0x8ea8d8, 0xb89ad9, 0x8bc9b5, 0xe8a8b8, 0xd8be8a, 0x7fa9c9, 0xa8b896];
  const colorObj = new T.Color();
  const agents = [];
  const RING_MIN_R = 24;
  const RING_MAX_R = 64;

  function randomRingPoint() {
    const angle = Math.random() * Math.PI * 2;
    const r = RING_MIN_R + Math.random() * (RING_MAX_R - RING_MIN_R);
    return { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
  }

  function setCount(nextCount) {
    const target = Math.max(0, Math.min(MAX, Math.trunc(Number(nextCount) || 0)));
    while (agents.length < target) {
      const idx = agents.length;
      const p = randomRingPoint();
      const t = randomRingPoint();
      colorObj.setHex(palette[idx % palette.length]);
      bodyMesh.setColorAt(idx, colorObj);
      agents.push({
        id: idx + 1,
        x: p.x,
        z: p.z,
        tx: t.x,
        tz: t.z,
        srvX: null,
        srvZ: null,
        speed: 1.05 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        walking: true,
        stateUntil: performance.now() + 3000 + Math.random() * 5000,
      });
    }
    if (agents.length > target) agents.length = target;
    if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
    return agents.length;
  }

  setCount(initialCount);

  // 서버 10Hz AOI 델타 동기화 (로컬 DB 서버 연결 시 활성화, 정적 모드 시 자동 로컬 시뮬레이션)
  let serverSyncEnabled = Boolean(apiBase && !apiBase.includes('__unconnected'));
  let lastSyncAt = 0;
  let lastPacketBytes = 0;
  let lastSyncCount = 0;
  let syncInFlight = false;
  let didInitialFull = false;

  async function pollServer(now, px, pz) {
    if (!serverSyncEnabled || syncInFlight || now - lastSyncAt < 100) return;
    lastSyncAt = now;
    syncInFlight = true;
    try {
      const url = `${apiBase}/api/crowd/sim/state?x=${px.toFixed(1)}&z=${pz.toFixed(1)}&radius=34&mode=optimized&full=${didInitialFull ? 0 : 1}`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) {
        if (r.status === 404) serverSyncEnabled = false;
        return;
      }
      const text = await r.text();
      lastPacketBytes = text.length;
      const data = JSON.parse(text);
      didInitialFull = true;
      const updates = data.u || [];
      lastSyncCount = updates.length;
      for (const tup of updates) {
        const a = agents[tup[0] - 1];
        if (!a) continue;
        a.srvX = tup[1] * 0.01;
        a.srvZ = tup[2] * 0.01;
        a.walking = tup[4] === 1;
      }
    } catch {
      serverSyncEnabled = false;
    } finally {
      syncInFlight = false;
    }
  }

  const dummy = new T.Object3D();
  let lastDrawCpuMs = 0;
  let visibleCount = 0;
  const MAX_RENDER_DIST_SQ = 58 * 58;

  function update(dt, now, playerPos = { x: 0, z: 35 }) {
    const t0 = performance.now();
    const clampedDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    if (serverSyncEnabled) void pollServer(now, playerPos.x || 0, playerPos.z || 0);

    let vis = 0;
    const px = playerPos.x || 0;
    const pz = playerPos.z || 0;

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.srvX !== null && a.srvZ !== null) {
        a.x += (a.srvX - a.x) * Math.min(1, clampedDt * 8);
        a.z += (a.srvZ - a.z) * Math.min(1, clampedDt * 8);
      } else {
        if (now >= a.stateUntil) {
          a.walking = Math.random() < 0.85;
          a.stateUntil = now + (a.walking ? 3500 + Math.random() * 6000 : 1200 + Math.random() * 2000);
          if (a.walking) {
            const nt = randomRingPoint();
            a.tx = nt.x;
            a.tz = nt.z;
          }
        }
        if (a.walking) {
          const dx = a.tx - a.x;
          const dz = a.tz - a.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.6) {
            const nt = randomRingPoint();
            a.tx = nt.x;
            a.tz = nt.z;
          } else {
            const step = Math.min(d, a.speed * clampedDt);
            a.x += (dx / d) * step;
            a.z += (dz / d) * step;
          }
        }
      }

      const dpx = a.x - px;
      const dpz = a.z - pz;
      if (dpx * dpx + dpz * dpz > MAX_RENDER_DIST_SQ) continue;

      const y = groundAt ? groundAt(a.x, a.z) : 0;
      const bob = a.walking ? Math.abs(Math.sin(now * 0.006 + a.phase)) * 0.05 : 0;

      dummy.position.set(a.x, y + 0.44 + bob, a.z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bodyMesh.setMatrixAt(vis, dummy.matrix);

      dummy.position.set(a.x, y + 0.96 + bob, a.z);
      dummy.updateMatrix();
      headMesh.setMatrixAt(vis, dummy.matrix);

      dummy.position.set(a.x, y + 0.015, a.z);
      dummy.updateMatrix();
      shadowMesh.setMatrixAt(vis, dummy.matrix);

      vis++;
    }

    bodyMesh.count = vis;
    headMesh.count = vis;
    shadowMesh.count = vis;
    if (vis > 0) {
      bodyMesh.instanceMatrix.needsUpdate = true;
      headMesh.instanceMatrix.needsUpdate = true;
      shadowMesh.instanceMatrix.needsUpdate = true;
    }
    visibleCount = vis;
    lastDrawCpuMs = performance.now() - t0;
  }

  const api = {
    root,
    setCount,
    update,
    stats() {
      return {
        totalNpc: agents.length,
        visibleNpc: visibleCount,
        drawCalls: visibleCount > 0 ? 3 : 0,
        clientCpuMs: Number(lastDrawCpuMs.toFixed(3)),
        serverSyncEnabled,
        lastPacketBytes,
        lastSyncCount,
      };
    },
  };
  if (typeof window !== 'undefined') window.__npcCrowd300 = api;
  return api;
}
