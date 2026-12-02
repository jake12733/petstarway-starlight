/**
 * PetStarWay · 테마2 (2층 · 홀로그램 추모 정원)
 * - 중앙 매립형 빛나는 원형 프로젝터 좌대 + 오로라 빛 기둥 + 풀 컬러 포옹 홀로그램
 * - 주변 원형 석재 플라자 + 파스텔 수국/장미/라벤더 꽃밭 + 정원 볼라드 조명 + 목재 벽 & 구형 한지 등불 + 황혼 하늘 그라데이션
 */

export function createTheme2HologramMonument(T, scene) {
  const group = new T.Group();
  group.name = 'Theme2HologramMonument';
  group.position.set(0, -0.08, 0);
  group.visible = false;
  scene.add(group);

  // 1. 바닥 원형 석재 플라자 + 중앙 매립형 빛나는 프로젝터 디스크
  const plazaStoneMat = new T.MeshStandardMaterial({ color: 0xb5aea6, roughness: 0.85, metalness: 0.04 });
  const plazaRingMat = new T.MeshStandardMaterial({ color: 0x9c958d, roughness: 0.88, metalness: 0.05 });
  const darkRimMat = new T.MeshStandardMaterial({ color: 0x35323e, roughness: 0.45, metalness: 0.4 });

  const plazaBase = new T.Mesh(new T.CylinderGeometry(5.3, 5.4, 0.08, 64), plazaStoneMat);
  plazaBase.position.y = 0.04;
  group.add(plazaBase);

  const innerRing = new T.Mesh(new T.RingGeometry(2.65, 2.75, 64), plazaRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.085;
  group.add(innerRing);

  const rim = new T.Mesh(new T.CylinderGeometry(1.78, 1.85, 0.1, 48), darkRimMat);
  rim.position.y = 0.06;
  group.add(rim);

  const lensMat = new T.MeshBasicMaterial({ color: 0xfff3dd, transparent: true, opacity: 0.95 });
  const lens = new T.Mesh(new T.CircleGeometry(1.75, 48), lensMat);
  lens.rotation.x = -Math.PI / 2;
  lens.position.y = 0.115;
  group.add(lens);

  const lensGlowRing = new T.Mesh(
    new T.RingGeometry(1.45, 1.92, 48),
    new T.MeshBasicMaterial({
      color: 0xa6e8ff,
      transparent: true,
      opacity: 0.55,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    })
  );
  lensGlowRing.rotation.x = -Math.PI / 2;
  lensGlowRing.position.y = 0.125;
  group.add(lensGlowRing);

  // 2. 위로 뻗어 오르는 이중 볼륨 무지개·오로라 홀로그램 빛 기둥
  const beamCv = document.createElement('canvas');
  beamCv.width = 256;
  beamCv.height = 256;
  const bCtx = beamCv.getContext('2d');
  const bGrad = bCtx.createLinearGradient(0, 256, 0, 0);
  bGrad.addColorStop(0.0, 'rgba(255, 240, 210, 0.58)');
  bGrad.addColorStop(0.25, 'rgba(162, 224, 255, 0.32)');
  bGrad.addColorStop(0.55, 'rgba(244, 180, 245, 0.18)');
  bGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 256, 256);
  const beamTex = new T.CanvasTexture(beamCv);
  beamTex.colorSpace = T.SRGBColorSpace;

  const beamMat = new T.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.78,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const beamCone = new T.Mesh(new T.CylinderGeometry(8.8, 2.2, 17.6, 48, 1, true), beamMat);
  beamCone.position.y = 8.85;
  group.add(beamCone);

  const innerBeamMat = new T.MeshBasicMaterial({
    map: beamTex,
    color: 0xbef0ff,
    transparent: true,
    opacity: 0.36,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const innerBeamCone = new T.Mesh(new T.CylinderGeometry(5.2, 1.5, 16.0, 36, 1, true), innerBeamMat);
  innerBeamCone.position.y = 8.05;
  group.add(innerBeamCone);

  // 2-1. 3D 입체감을 더하는 부유 홀로그램 에너지 링 3단
  const holoRings = [];
  const ringConfigs = [
    { radius: 2.35, tube: 0.042, y: 0.85, color: 0xfff0c8, opacity: 0.52, speed: 0.8 },
    { radius: 3.35, tube: 0.036, y: 3.0, color: 0x9de6ff, opacity: 0.38, speed: -0.6 },
    { radius: 4.45, tube: 0.032, y: 5.8, color: 0xf4b6ff, opacity: 0.28, speed: 0.5 },
  ];
  for (const rc of ringConfigs) {
    const rMesh = new T.Mesh(
      new T.TorusGeometry(rc.radius, rc.tube, 12, 64),
      new T.MeshBasicMaterial({
        color: rc.color,
        transparent: true,
        opacity: rc.opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      })
    );
    rMesh.rotation.x = Math.PI / 2;
    rMesh.position.y = rc.y;
    group.add(rMesh);
    holoRings.push({ mesh: rMesh, baseY: rc.y, baseOpacity: rc.opacity, speed: rc.speed });
  }

  // 3. 풀 컬러 반투명 포옹 홀로그램 다층 패럴랙스 입체 프로젝션
  const texLoader = new T.TextureLoader();
  const holoTex = texLoader.load('assets/theme2-hologram.png?v=20261202holotall');
  holoTex.colorSpace = T.SRGBColorSpace;

  const holoGroup = new T.Group();
  holoGroup.position.set(0, 8.35, 0);
  group.add(holoGroup);

  const holoGeo = new T.PlaneGeometry(19.6, 16.8);
  const holoMat = new T.MeshBasicMaterial({
    map: holoTex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const holoPlane = new T.Mesh(holoGeo, holoMat);
  holoPlane.position.z = 0.38;
  holoPlane.renderOrder = 5;
  holoGroup.add(holoPlane);

  const holoMidMat = new T.MeshBasicMaterial({
    map: holoTex,
    color: 0xaeeaff,
    transparent: true,
    opacity: 0.34,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const holoMidPlane = new T.Mesh(holoGeo, holoMidMat);
  holoMidPlane.position.z = 0.0;
  holoMidPlane.scale.setScalar(1.018);
  holoMidPlane.renderOrder = 4;
  holoGroup.add(holoMidPlane);

  const holoBackMat = new T.MeshBasicMaterial({
    map: holoTex,
    color: 0xf4b6ff,
    transparent: true,
    opacity: 0.24,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const holoBackPlane = new T.Mesh(holoGeo, holoBackMat);
  holoBackPlane.position.z = -0.44;
  holoBackPlane.scale.setScalar(1.036);
  holoBackPlane.renderOrder = 3;
  holoGroup.add(holoBackPlane);

  // 4. 주변 파스텔 꽃밭 링 (라벤더 + 파스텔 핑크/블루 수국·장미, 정면 통로 제외, 낮고 정돈된 화단)
  const flowerBushGeo = new T.IcosahedronGeometry(0.36, 1);
  const flowerColors = [0x9f88d6, 0xb89ee8, 0xf2bfd0, 0xa8c8ee, 0xf7dce6];
  const bushCount = 60;
  const bushMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const bushInst = new T.InstancedMesh(flowerBushGeo, bushMat, bushCount);
  const leafGeo = new T.CylinderGeometry(0.42, 0.56, 0.18, 8);
  const leafMat = new T.MeshStandardMaterial({ color: 0x3b4d3f, roughness: 0.92 });
  const leafInst = new T.InstancedMesh(leafGeo, leafMat, bushCount);
  const dummy = new T.Object3D();
  const cTmp = new T.Color();
  let bIdx = 0;
  for (let i = 0; i < 72 && bIdx < bushCount; i++) {
    const a = (i / 72) * Math.PI * 2;
    // 정면 입구(a ≈ PI/2 방향, 즉 z > 0)는 산책로로 비워둠
    if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.62) continue;
    const rad = 5.45 + (i % 3) * 0.42;
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad;
    const sc = 0.55 + (i % 4) * 0.12;
    dummy.position.set(bx, 0.12 * sc, bz);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(sc * 1.2, sc * 0.68, sc * 1.1);
    dummy.updateMatrix();
    leafInst.setMatrixAt(bIdx, dummy.matrix);

    dummy.position.set(bx, 0.24 * sc, bz);
    dummy.scale.set(sc * 1.05, sc * 0.78, sc * 1.05);
    dummy.updateMatrix();
    bushInst.setMatrixAt(bIdx, dummy.matrix);
    bushInst.setColorAt(bIdx, cTmp.setHex(flowerColors[i % flowerColors.length]));
    bIdx++;
  }
  bushInst.count = bIdx;
  leafInst.count = bIdx;
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;
  group.add(leafInst, bushInst);

  // 5. 낮은 정원 볼라드 조명 10개 (사진 #1 플라자 테두리)
  const postMat = new T.MeshStandardMaterial({ color: 0x3a322d, roughness: 0.6, metalness: 0.35 });
  const glowMat = new T.MeshBasicMaterial({ color: 0xffdf9e });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.22;
    if (Math.sin(a) > 0.82 && Math.abs(Math.cos(a)) < 0.55) continue;
    const rad = 5.35;
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad;
    const post = new T.Mesh(new T.BoxGeometry(0.14, 0.62, 0.14), postMat);
    post.position.set(bx, 0.31, bz);
    group.add(post);
    const bulb = new T.Mesh(new T.BoxGeometry(0.11, 0.14, 0.11), glowMat);
    bulb.position.set(bx, 0.52, bz);
    group.add(bulb);
  }

  // 6. 배경 목재 패널 + 따뜻한 간접 조명 기둥 (사진 #1 좌·우·후면 목재 벽 감성)
  const woodPanelMat = new T.MeshStandardMaterial({ color: 0x6b4730, roughness: 0.85 });
  const pillarStoneMat = new T.MeshStandardMaterial({ color: 0x9b948c, roughness: 0.82 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    if (Math.sin(a) > 0.55) continue; // 정면·전방 시야 개방
    const rad = 8.9;
    const wx = Math.cos(a) * rad;
    const wz = Math.sin(a) * rad;
    const panelGrp = new T.Group();
    panelGrp.position.set(wx, 0, wz);
    panelGrp.lookAt(0, 0, 0);

    const wood = new T.Mesh(new T.BoxGeometry(2.8, 2.2, 0.16), woodPanelMat);
    wood.position.y = 1.1;
    panelGrp.add(wood);

    const cap = new T.Mesh(new T.BoxGeometry(3.1, 0.18, 0.34), pillarStoneMat);
    cap.position.y = 2.26;
    panelGrp.add(cap);

    const uplight = new T.Mesh(new T.PlaneGeometry(2.4, 0.12), glowMat);
    uplight.position.set(0, 2.12, 0.1);
    panelGrp.add(uplight);
    group.add(panelGrp);
  }

  // 7. 원형 한지 구형 등불 10개 (사진 #1 공중 등불)
  const lanternMat = new T.MeshBasicMaterial({ color: 0xffe8bf, transparent: true, opacity: 0.92 });
  const lanterns = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.18;
    const rad = 6.2 + (i % 3) * 0.85;
    const sp = new T.Mesh(new T.SphereGeometry(0.28, 18, 14), lanternMat);
    const baseY = 1.25 + (i % 3) * 0.65;
    sp.position.set(Math.cos(a) * rad, baseY, Math.sin(a) * rad);
    group.add(sp);
    lanterns.push({ mesh: sp, baseY, phase: i * 0.85 });
  }

  // 8. 위로 떠오르는 별빛 입자 64개
  const MOTE_COUNT = 64;
  const moteGeo = new T.SphereGeometry(0.055, 8, 6);
  const moteMat = new T.MeshBasicMaterial({
    color: 0xfff2d2,
    transparent: true,
    opacity: 0.82,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const moteInst = new T.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const rad = 1.6 + (i % 8) * 0.95;
    motes.push({
      x: Math.cos(a) * rad,
      y: 0.35 + ((i * 0.72) % 16.5),
      z: Math.sin(a) * rad,
      vy: 0.42 + (i % 5) * 0.11,
      phase: i * 0.7,
    });
  }
  group.add(moteInst);

  // 9. 황혼 보라-핑크 노을 지평선 돔 (사진 #1 저녁 하늘 색감)
  const skyCv = document.createElement('canvas');
  skyCv.width = 64;
  skyCv.height = 256;
  const sCtx = skyCv.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0.0, 'rgba(30, 38, 72, 0.0)');
  sGrad.addColorStop(0.45, 'rgba(66, 62, 108, 0.42)');
  sGrad.addColorStop(0.75, 'rgba(136, 94, 132, 0.56)');
  sGrad.addColorStop(1.0, 'rgba(54, 42, 68, 0.35)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 64, 256);
  const skyTex = new T.CanvasTexture(skyCv);
  skyTex.colorSpace = T.SRGBColorSpace;
  const horizonDome = new T.Mesh(
    new T.CylinderGeometry(115, 115, 58, 48, 1, true),
    new T.MeshBasicMaterial({ map: skyTex, transparent: true, side: T.BackSide, depthWrite: false, fog: false })
  );
  horizonDome.position.y = 22;
  group.add(horizonDome);

  // 은은한 중앙 조명
  const centerLight = new T.PointLight(0xffe6c8, 4.5, 32, 1.3);
  centerLight.position.set(0, 5.5, 1.8);
  group.add(centerLight);

  function update(dt, now, camera) {
    if (!group.visible) return;
    const t = now * 0.001;
    holoGroup.position.y = 8.35 + Math.sin(t * 1.15) * 0.22;
    holoMat.opacity = 0.92 + Math.sin(t * 2.0) * 0.04;
    holoMidMat.opacity = 0.30 + Math.sin(t * 1.7 + 0.8) * 0.06;
    holoBackMat.opacity = 0.20 + Math.cos(t * 1.5) * 0.05;
    lensGlowRing.scale.setScalar(1.0 + Math.sin(t * 2.1) * 0.04);

    if (camera) {
      const dx = camera.position.x - group.position.x;
      const dz = camera.position.z - group.position.z;
      holoGroup.rotation.y = Math.atan2(dx, dz);
    }

    for (const r of holoRings) {
      r.mesh.position.y = r.baseY + Math.sin(t * 1.1 + r.baseY) * 0.14;
      r.mesh.rotation.z = t * r.speed;
      r.mesh.material.opacity = r.baseOpacity + Math.sin(t * 1.8 + r.baseY) * 0.08;
    }

    for (const l of lanterns) {
      l.mesh.position.y = l.baseY + Math.sin(t * 0.9 + l.phase) * 0.16;
    }

    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      if (m.y > 17.2) m.y = 0.35;
      dummy.position.set(m.x + Math.sin(t + m.phase) * 0.14, m.y, m.z + Math.cos(t + m.phase) * 0.14);
      dummy.scale.setScalar(0.75 + 0.45 * Math.sin(t * 2.4 + m.phase));
      dummy.updateMatrix();
      moteInst.setMatrixAt(i, dummy.matrix);
    }
    moteInst.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
