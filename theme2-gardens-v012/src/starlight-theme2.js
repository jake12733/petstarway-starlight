/**
 * PetStarWay · 테마2 (2층 · 홀로그램 추모 정원) 중앙 대형 홀로그램 모형
 * - 빛나는 원형 프로젝터 좌대 + 오로라 빛 기둥 + 풀 컬러 반투명 포옹 홀로그램 + 회전 오로라 링 + 부유 별빛 입자 + 원형 한지 등불
 */

export function createTheme2HologramMonument(T, scene) {
  const group = new T.Group();
  group.name = 'Theme2HologramMonument';
  group.position.set(0, -0.14, -8);
  group.visible = false;
  scene.add(group);

  // 1. 3단 원형 석재 & 빛나는 유리 프로젝터 좌대
  const stoneMat = new T.MeshStandardMaterial({ color: 0xc9c2b8, roughness: 0.78, metalness: 0.06 });
  const darkRimMat = new T.MeshStandardMaterial({ color: 0x3b3545, roughness: 0.5, metalness: 0.35 });

  const tier1 = new T.Mesh(new T.CylinderGeometry(3.4, 3.65, 0.16, 48), stoneMat);
  tier1.position.y = 0.08;
  group.add(tier1);

  const tier2 = new T.Mesh(new T.CylinderGeometry(2.65, 2.85, 0.16, 48), stoneMat);
  tier2.position.y = 0.24;
  group.add(tier2);

  const rim = new T.Mesh(new T.CylinderGeometry(2.05, 2.15, 0.12, 48), darkRimMat);
  rim.position.y = 0.38;
  group.add(rim);

  const lensMat = new T.MeshBasicMaterial({
    color: 0xfff0d6,
    transparent: true,
    opacity: 0.92,
  });
  const lens = new T.Mesh(new T.CircleGeometry(1.85, 48), lensMat);
  lens.rotation.x = -Math.PI / 2;
  lens.position.y = 0.445;
  group.add(lens);

  // 2. 위로 뻗어 오르는 오로라/무지개 홀로그램 빛 기둥
  const beamCv = document.createElement('canvas');
  beamCv.width = 256;
  beamCv.height = 256;
  const bCtx = beamCv.getContext('2d');
  const bGrad = bCtx.createLinearGradient(0, 256, 0, 0);
  bGrad.addColorStop(0.0, 'rgba(255, 236, 200, 0.48)');
  bGrad.addColorStop(0.32, 'rgba(170, 224, 255, 0.26)');
  bGrad.addColorStop(0.68, 'rgba(232, 178, 255, 0.14)');
  bGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 256, 256);
  const beamTex = new T.CanvasTexture(beamCv);
  beamTex.colorSpace = T.SRGBColorSpace;

  const beamMat = new T.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.72,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const beamCone = new T.Mesh(new T.CylinderGeometry(4.2, 1.82, 7.8, 48, 1, true), beamMat);
  beamCone.position.y = 4.35;
  group.add(beamCone);

  // 3. 풀 컬러 반투명 포옹 홀로그램 메인 프로젝션
  const texLoader = new T.TextureLoader();
  const holoTex = texLoader.load('assets/theme2-hologram.png?v=20261202theme2');
  holoTex.colorSpace = T.SRGBColorSpace;

  const holoMat = new T.MeshBasicMaterial({
    map: holoTex,
    transparent: true,
    opacity: 0.90,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const holoPlane = new T.Mesh(new T.PlaneGeometry(7.2, 6.5), holoMat);
  holoPlane.position.set(0, 3.85, 0);
  holoPlane.renderOrder = 4;
  group.add(holoPlane);

  // 은은한 후광 아우라
  const auraCv = document.createElement('canvas');
  auraCv.width = 256;
  auraCv.height = 256;
  const aCtx = auraCv.getContext('2d');
  const aGrad = aCtx.createRadialGradient(128, 128, 16, 128, 128, 126);
  aGrad.addColorStop(0.0, 'rgba(255, 224, 240, 0.42)');
  aGrad.addColorStop(0.5, 'rgba(154, 210, 255, 0.22)');
  aGrad.addColorStop(1.0, 'rgba(160, 140, 255, 0.0)');
  aCtx.fillStyle = aGrad;
  aCtx.fillRect(0, 0, 256, 256);
  const auraTex = new T.CanvasTexture(auraCv);
  auraTex.colorSpace = T.SRGBColorSpace;
  const auraMat = new T.MeshBasicMaterial({
    map: auraTex,
    transparent: true,
    opacity: 0.65,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const auraPlane = new T.Mesh(new T.PlaneGeometry(9.6, 8.8), auraMat);
  auraPlane.position.set(0, 3.85, -0.05);
  group.add(auraPlane);

  // 4. 회전하는 오로라 빛 고리 2개
  const ringMat1 = new T.MeshBasicMaterial({
    color: 0xa6e3ff,
    transparent: true,
    opacity: 0.34,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const ringMat2 = new T.MeshBasicMaterial({
    color: 0xf4b6ff,
    transparent: true,
    opacity: 0.28,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const ring1 = new T.Mesh(new T.TorusGeometry(3.85, 0.032, 12, 72), ringMat1);
  ring1.position.y = 3.5;
  ring1.rotation.set(Math.PI * 0.42, 0.2, 0);
  group.add(ring1);

  const ring2 = new T.Mesh(new T.TorusGeometry(4.35, 0.028, 12, 72), ringMat2);
  ring2.position.y = 4.1;
  ring2.rotation.set(-Math.PI * 0.38, -0.25, 0.18);
  group.add(ring2);

  // 5. 주변 원형 한지 구형 등불 8개 (시안 #1 배치)
  const lanternMat = new T.MeshBasicMaterial({ color: 0xffe5b8, transparent: true, opacity: 0.9 });
  const lanterns = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const rad = 5.4 + (i % 2) * 0.9;
    const sp = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), lanternMat);
    const baseY = 1.05 + (i % 3) * 0.55;
    sp.position.set(Math.cos(a) * rad, baseY, Math.sin(a) * rad);
    group.add(sp);
    lanterns.push({ mesh: sp, baseY, phase: i * 0.9 });
  }

  // 6. 위로 떠오르는 별빛 입자 56개
  const MOTE_COUNT = 56;
  const moteGeo = new T.SphereGeometry(0.055, 8, 6);
  const moteMat = new T.MeshBasicMaterial({
    color: 0xfff2d2,
    transparent: true,
    opacity: 0.78,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const moteInst = new T.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
  const motes = [];
  const dummy = new T.Object3D();
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const rad = 1.2 + (i % 7) * 0.52;
    motes.push({
      x: Math.cos(a) * rad,
      y: 0.5 + ((i * 0.37) % 6.8),
      z: Math.sin(a) * rad,
      vy: 0.28 + (i % 5) * 0.08,
      phase: i * 0.7,
    });
  }
  group.add(moteInst);

  // 은은한 중앙 조명
  const centerLight = new T.PointLight(0xd9e8ff, 3.2, 18, 1.5);
  centerLight.position.set(0, 3.2, 1.5);
  group.add(centerLight);

  function update(dt, now, camera) {
    if (!group.visible) return;
    const t = now * 0.001;
    holoPlane.position.y = 3.85 + Math.sin(t * 1.15) * 0.14;
    auraPlane.position.y = holoPlane.position.y;
    holoMat.opacity = 0.87 + Math.sin(t * 2.1) * 0.05;

    if (camera) {
      const dx = camera.position.x - group.position.x;
      const dz = camera.position.z - group.position.z;
      const yaw = Math.atan2(dx, dz);
      holoPlane.rotation.y = yaw;
      auraPlane.rotation.y = yaw;
    }

    ring1.rotation.z += dt * 0.22;
    ring2.rotation.z -= dt * 0.18;

    for (const l of lanterns) {
      l.mesh.position.y = l.baseY + Math.sin(t * 0.9 + l.phase) * 0.16;
    }

    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      if (m.y > 7.6) m.y = 0.55;
      dummy.position.set(m.x + Math.sin(t + m.phase) * 0.14, m.y, m.z + Math.cos(t + m.phase) * 0.14);
      dummy.scale.setScalar(0.75 + 0.45 * Math.sin(t * 2.4 + m.phase));
      dummy.updateMatrix();
      moteInst.setMatrixAt(i, dummy.matrix);
    }
    moteInst.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
