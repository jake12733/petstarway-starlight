/**
 * PetStarWay · 테마2 (2층 · 노을빛 등대 해안 정원)
 * - 중앙 대형 진한 컬러 입체 포옹 동상(정면 고정 · 3D 릴리프 레이어)은 그대로 유지
 * - 주변 인테리어를 황금빛 해안 노을 · 반짝이는 바다 · 언덕 위 하얀 등대 & 관리인 오두막 ·
 *   따뜻한 사암 산책로 · 로프 나무 울타리 · 해안 벤치 · 흰/노랑 데이지 & 억새 · 볼라드 조명으로 전면 재구성
 */

export function createTheme2HologramMonument(T, scene) {
  const group = new T.Group();
  group.name = 'Theme2HologramMonument';
  group.position.set(0, -0.08, 0);
  group.visible = false;
  scene.add(group);

  // =========================================================================
  // 1. 따뜻한 해안 사암(트래버틴) 원형 플라자 + 3단 기념비 기단 (동상 좌대)
  // =========================================================================
  const sandstoneLightMat = new T.MeshStandardMaterial({ color: 0xe6d4b8, roughness: 0.84, metalness: 0.03 });
  const sandstoneMidMat = new T.MeshStandardMaterial({ color: 0xd1b997, roughness: 0.86, metalness: 0.04 });
  const sandstoneTrimMat = new T.MeshStandardMaterial({ color: 0xf1e4ce, roughness: 0.68, metalness: 0.05 });
  const warmTimberMat = new T.MeshStandardMaterial({ color: 0x9c6e46, roughness: 0.82, metalness: 0.04 });
  const darkTimberMat = new T.MeshStandardMaterial({ color: 0x6f4a2d, roughness: 0.86, metalness: 0.04 });
  const brassTrimMat = new T.MeshStandardMaterial({ color: 0xdcb570, roughness: 0.34, metalness: 0.65 });
  const warmGlowMat = new T.MeshBasicMaterial({ color: 0xffdf99 });

  // 넓은 사암 원형 테라스 바닥
  const plazaBase = new T.Mesh(new T.CylinderGeometry(5.6, 5.75, 0.08, 64), sandstoneLightMat);
  plazaBase.position.y = 0.04;
  plazaBase.receiveShadow = true;
  group.add(plazaBase);

  const outerCurb = new T.Mesh(new T.RingGeometry(5.32, 5.6, 64), sandstoneMidMat);
  outerCurb.rotation.x = -Math.PI / 2;
  outerCurb.position.y = 0.084;
  group.add(outerCurb);

  const innerRing = new T.Mesh(new T.RingGeometry(4.1, 4.28, 64), sandstoneMidMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.085;
  group.add(innerRing);

  // 3단 사암 기단 (동상 하단)
  const step1 = new T.Mesh(new T.CylinderGeometry(3.55, 3.85, 0.42, 48), sandstoneTrimMat);
  step1.position.y = 0.29;
  step1.castShadow = step1.receiveShadow = true;
  group.add(step1);

  const step2 = new T.Mesh(new T.CylinderGeometry(2.95, 3.15, 0.48, 48), sandstoneMidMat);
  step2.position.y = 0.74;
  step2.castShadow = step2.receiveShadow = true;
  group.add(step2);

  const step3 = new T.Mesh(new T.CylinderGeometry(2.55, 2.7, 0.62, 48), sandstoneTrimMat);
  step3.position.y = 1.29;
  step3.castShadow = step3.receiveShadow = true;
  group.add(step3);

  const brassBand = new T.Mesh(new T.CylinderGeometry(2.62, 2.62, 0.07, 48), brassTrimMat);
  brassBand.position.y = 1.61;
  group.add(brassBand);

  // 기단 주변 4방향 브론즈 업라이트 스포트라이트
  const spotFixtureMat = new T.MeshStandardMaterial({ color: 0x4b3a2e, roughness: 0.48, metalness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fx = Math.cos(a) * 3.95;
    const fz = Math.sin(a) * 3.95;
    const fix = new T.Group();
    fix.position.set(fx, 0.14, fz);
    fix.lookAt(0, 5.5, 0);
    const body = new T.Mesh(new T.CylinderGeometry(0.13, 0.16, 0.25, 16), spotFixtureMat);
    body.rotation.x = Math.PI / 2;
    fix.add(body);
    const capLens = new T.Mesh(new T.CircleGeometry(0.11, 16), warmGlowMat);
    capLens.position.z = 0.13;
    fix.add(capLens);
    group.add(fix);
  }

  // =========================================================================
  // 2. 중앙 대형 진한 컬러 입체 동상 (기존 동상 그대로 유지 · 정면 고정)
  // =========================================================================
  const texLoader = new T.TextureLoader();
  const statueTex = texLoader.load('assets/theme2-statue.png?v=20261202statue');
  statueTex.colorSpace = T.SRGBColorSpace;

  const sculpture = new T.Group();
  sculpture.position.set(0, 1.64, 0);
  sculpture.rotation.y = 0;
  group.add(sculpture);

  const statueW = 15.3;
  const statueH = 14.0;
  const statueGeo = new T.PlaneGeometry(statueW, statueH);

  const reliefLayers = [
    { z: -0.32, tint: 0x4f4959, scale: 1.006 },
    { z: -0.22, tint: 0x6a6375, scale: 1.005 },
    { z: -0.12, tint: 0x8a8296, scale: 1.004 },
    { z: -0.02, tint: 0xb2aab8, scale: 1.002 },
    { z: 0.08, tint: 0xd9d2df, scale: 1.001 },
    { z: 0.18, tint: 0xffffff, scale: 1.0 },
  ];

  reliefLayers.forEach((layer, idx) => {
    const isFront = idx === reliefLayers.length - 1;
    const mat = new T.MeshBasicMaterial({
      map: statueTex,
      color: layer.tint,
      alphaTest: 0.2,
      transparent: false,
      depthWrite: true,
      toneMapped: false,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(statueGeo, mat);
    mesh.position.set(0, statueH * 0.5 - 0.15, layer.z);
    mesh.scale.setScalar(layer.scale);
    mesh.renderOrder = isFront ? 5 : 2;
    sculpture.add(mesh);
  });

  // =========================================================================
  // 3. 해안 데이지 꽃밭 (흰 꽃잎 + 노란 꽃술) & 부드러운 억새(Pampas Grass)
  // =========================================================================
  const dummy = new T.Object3D();
  const cTmp = new T.Color();

  const leafGeo = new T.CylinderGeometry(0.45, 0.62, 0.2, 8);
  const leafMat = new T.MeshStandardMaterial({ color: 0x567346, roughness: 0.9 });
  const daisyClusterGeo = new T.IcosahedronGeometry(0.32, 1);
  const daisyMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 });
  const daisyCenterGeo = new T.SphereGeometry(0.09, 8, 6);
  const daisyCenterMat = new T.MeshStandardMaterial({ color: 0xf4c444, roughness: 0.7 });

  const FLOWER_COUNT = 64;
  const leafInst = new T.InstancedMesh(leafGeo, leafMat, FLOWER_COUNT);
  const daisyInst = new T.InstancedMesh(daisyClusterGeo, daisyMat, FLOWER_COUNT);
  const centerInst = new T.InstancedMesh(daisyCenterGeo, daisyCenterMat, FLOWER_COUNT);
  const daisyPalette = [0xfffcf2, 0xfff5db, 0xffe9be, 0xffffff];

  let fIdx = 0;
  for (let i = 0; i < 78 && fIdx < FLOWER_COUNT; i++) {
    const a = (i / 78) * Math.PI * 2;
    if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.62) continue; // 정면 산책로 개방
    const rad = 5.75 + (i % 3) * 0.48;
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad;
    const sc = 0.62 + (i % 4) * 0.12;

    dummy.position.set(bx, 0.1 * sc, bz);
    dummy.rotation.set(0, i * 1.3, 0);
    dummy.scale.set(sc * 1.25, sc * 0.68, sc * 1.15);
    dummy.updateMatrix();
    leafInst.setMatrixAt(fIdx, dummy.matrix);

    dummy.position.set(bx, 0.24 * sc, bz);
    dummy.scale.set(sc * 0.92, sc * 0.68, sc * 0.92);
    dummy.updateMatrix();
    daisyInst.setMatrixAt(fIdx, dummy.matrix);
    daisyInst.setColorAt(fIdx, cTmp.setHex(daisyPalette[i % daisyPalette.length]));

    dummy.position.set(bx, 0.36 * sc, bz);
    dummy.scale.setScalar(sc * 0.9);
    dummy.updateMatrix();
    centerInst.setMatrixAt(fIdx, dummy.matrix);
    fIdx++;
  }
  leafInst.count = daisyInst.count = centerInst.count = fIdx;
  leafInst.instanceMatrix.needsUpdate = true;
  daisyInst.instanceMatrix.needsUpdate = true;
  if (daisyInst.instanceColor) daisyInst.instanceColor.needsUpdate = true;
  centerInst.instanceMatrix.needsUpdate = true;
  group.add(leafInst, daisyInst, centerInst);

  // 해안가 바람에 흔들리는 억새/갈대 다발
  const pampasStemMat = new T.MeshStandardMaterial({ color: 0x7b8855, roughness: 0.9 });
  const pampasPlumeMat = new T.MeshStandardMaterial({ color: 0xf4dec0, roughness: 0.75 });
  const pampasPlumes = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.14;
    if (Math.sin(a) > 0.72 && Math.abs(Math.cos(a)) < 0.68) continue;
    const rad = 7.1 + (i % 2) * 0.65;
    const px = Math.cos(a) * rad;
    const pz = Math.sin(a) * rad;
    const tuft = new T.Group();
    tuft.position.set(px, 0, pz);
    for (let s = 0; s < 3; s++) {
      const stalk = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 1.05 + s * 0.15, 6), pampasStemMat);
      stalk.position.set((s - 1) * 0.12, 0.52, (s % 2) * 0.08);
      stalk.rotation.z = (s - 1) * 0.12;
      tuft.add(stalk);

      const plume = new T.Mesh(new T.ConeGeometry(0.11, 0.46, 7), pampasPlumeMat);
      plume.position.set((s - 1) * 0.18, 1.06 + s * 0.12, (s % 2) * 0.08);
      plume.rotation.z = (s - 1) * 0.18;
      tuft.add(plume);
    }
    group.add(tuft);
    pampasPlumes.push({ tuft, phase: i * 0.7 });
  }

  // =========================================================================
  // 4. 낮은 원통형 해안 산책로 볼라드 조명 (따뜻한 호박색 불빛)
  // =========================================================================
  const bollardBodyMat = new T.MeshStandardMaterial({ color: 0x70533c, roughness: 0.58, metalness: 0.28 });
  const bollardCapMat = new T.MeshStandardMaterial({ color: 0x4e392a, roughness: 0.45, metalness: 0.4 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.22;
    if (Math.sin(a) > 0.82 && Math.abs(Math.cos(a)) < 0.55) continue;
    const rad = 5.42;
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad;

    const post = new T.Mesh(new T.CylinderGeometry(0.085, 0.095, 0.58, 14), bollardBodyMat);
    post.position.set(bx, 0.29, bz);
    group.add(post);

    const lens = new T.Mesh(new T.CylinderGeometry(0.078, 0.078, 0.14, 14), warmGlowMat);
    lens.position.set(bx, 0.52, bz);
    group.add(lens);

    const cap = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.05, 14), bollardCapMat);
    cap.position.set(bx, 0.61, bz);
    group.add(cap);
  }

  // =========================================================================
  // 5. 바닷가 나무 벤치 3개 (노을과 바다를 바라보는 방향)
  // =========================================================================
  function createCoastalBench() {
    const bench = new T.Group();
    const seat = new T.Mesh(new T.BoxGeometry(1.75, 0.08, 0.54), warmTimberMat);
    seat.position.set(0, 0.46, 0);
    seat.castShadow = seat.receiveShadow = true;
    bench.add(seat);

    const back = new T.Mesh(new T.BoxGeometry(1.75, 0.42, 0.07), warmTimberMat);
    back.position.set(0, 0.78, -0.24);
    back.rotation.x = -0.16;
    back.castShadow = true;
    bench.add(back);

    for (const lx of [-0.72, 0.72]) {
      const legF = new T.Mesh(new T.BoxGeometry(0.08, 0.46, 0.08), darkTimberMat);
      legF.position.set(lx, 0.23, 0.2);
      bench.add(legF);

      const legB = new T.Mesh(new T.BoxGeometry(0.08, 0.88, 0.08), darkTimberMat);
      legB.position.set(lx, 0.44, -0.22);
      bench.add(legB);

      const arm = new T.Mesh(new T.BoxGeometry(0.09, 0.06, 0.54), warmTimberMat);
      arm.position.set(lx, 0.62, 0);
      bench.add(arm);
    }
    return bench;
  }

  const benchSpecs = [
    { x: -6.8, z: 2.2, ry: Math.PI * 0.62 },
    { x: 6.8, z: 2.2, ry: -Math.PI * 0.62 },
    { x: -5.8, z: -4.2, ry: Math.PI * 0.28 },
  ];
  for (const b of benchSpecs) {
    const bench = createCoastalBench();
    bench.position.set(b.x, 0, b.z);
    bench.rotation.y = b.ry;
    group.add(bench);
  }

  // =========================================================================
  // 6. 로프가 연결된 해안 목재 울타리 (좌·우·후면 해안가 테두리)
  // =========================================================================
  const ropeMat = new T.MeshStandardMaterial({ color: 0xc9a875, roughness: 0.92 });
  const fencePosts = [];
  const FENCE_SEGMENTS = 14;
  const FENCE_RADIUS = 8.4;
  for (let i = 0; i <= FENCE_SEGMENTS; i++) {
    // 뒤쪽 반원(노을 바다 방향)을 감싸는 호 (theta: -0.15*PI ~ -0.85*PI? 즉 z < 3.5 영역)
    const a = Math.PI * 0.14 + (i / FENCE_SEGMENTS) * (Math.PI * 1.72);
    // 정면 입구(a ≈ PI/2 부근, z > 5.5) 제외
    if (Math.sin(a) > 0.62) continue;
    const fx = Math.cos(a) * FENCE_RADIUS;
    const fz = Math.sin(a) * FENCE_RADIUS;
    const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.96, 10), darkTimberMat);
    post.position.set(fx, 0.48, fz);
    group.add(post);
    fencePosts.push({ x: fx, z: fz, a });
  }
  fencePosts.sort((p, q) => Math.atan2(p.z, p.x) - Math.atan2(q.z, q.x));
  for (let i = 0; i < fencePosts.length - 1; i++) {
    const p1 = fencePosts[i];
    const p2 = fencePosts[i + 1];
    const dist = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    if (dist > 4.2) continue;
    const midX = (p1.x + p2.x) * 0.5;
    const midZ = (p1.z + p2.z) * 0.5;
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(p1.x, 0.78, p1.z),
      new T.Vector3(midX, 0.62, midZ),
      new T.Vector3(p2.x, 0.78, p2.z),
    ]);
    const ropeMesh = new T.Mesh(new T.TubeGeometry(curve, 10, 0.032, 6, false), ropeMat);
    group.add(ropeMesh);
  }

  // =========================================================================
  // 7. 우측·좌측 원형 화분 & 따뜻한 목재 공방/안내소 감성 아치 파고라
  // =========================================================================
  const creamWallMat = new T.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.85 });
  const shingleRoofMat = new T.MeshStandardMaterial({ color: 0x8e6b4f, roughness: 0.88 });
  const warmWindowMat = new T.MeshBasicMaterial({ color: 0xffe2a3 });

  function createMiniCoastalPavilion() {
    const pav = new T.Group();
    const deck = new T.Mesh(new T.BoxGeometry(3.2, 0.16, 2.2), sandstoneMidMat);
    deck.position.y = 0.08;
    pav.add(deck);

    for (const px of [-1.35, 1.35]) {
      for (const pz of [-0.85, 0.85]) {
        const col = new T.Mesh(new T.BoxGeometry(0.16, 2.35, 0.16), warmTimberMat);
        col.position.set(px, 1.25, pz);
        pav.add(col);
      }
    }

    const backWall = new T.Mesh(new T.BoxGeometry(2.7, 2.1, 0.12), creamWallMat);
    backWall.position.set(0, 1.2, -0.82);
    pav.add(backWall);

    const win = new T.Mesh(new T.PlaneGeometry(1.4, 0.85), warmWindowMat);
    win.position.set(0, 1.35, -0.74);
    pav.add(win);

    // 박공 지붕
    const roofL = new T.Mesh(new T.BoxGeometry(3.5, 0.12, 1.45), shingleRoofMat);
    roofL.position.set(0, 2.68, -0.58);
    roofL.rotation.x = 0.36;
    pav.add(roofL);

    const roofR = new T.Mesh(new T.BoxGeometry(3.5, 0.12, 1.45), shingleRoofMat);
    roofR.position.set(0, 2.68, 0.58);
    roofR.rotation.x = -0.36;
    pav.add(roofR);

    // 따뜻한 처마 팬던트 등
    const lamp = new T.Mesh(new T.SphereGeometry(0.12, 12, 10), warmGlowMat);
    lamp.position.set(0, 2.15, 0.25);
    pav.add(lamp);

    return pav;
  }

  const pavRight = createMiniCoastalPavilion();
  pavRight.position.set(9.2, 0, -4.6);
  pavRight.rotation.y = -Math.PI * 0.28;
  group.add(pavRight);

  const pavLeft = createMiniCoastalPavilion();
  pavLeft.position.set(-9.2, 0, -4.6);
  pavLeft.rotation.y = Math.PI * 0.28;
  group.add(pavLeft);

  // =========================================================================
  // 8. 언덕 위 하얀 등대 + 등대지기 오두막 + 해안 바위 절벽 (배경 좌후방)
  // =========================================================================
  const hillGroup = new T.Group();
  hillGroup.position.set(-22, 0, -44);
  group.add(hillGroup);

  const grassHillMat = new T.MeshStandardMaterial({ color: 0x6a8a52, roughness: 0.94 });
  const rockMat = new T.MeshStandardMaterial({ color: 0x7b756d, roughness: 0.92 });
  const lighthouseWhiteMat = new T.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.65 });
  const lighthouseAccentMat = new T.MeshStandardMaterial({ color: 0x9b5a3c, roughness: 0.6 });

  const hillMound = new T.Mesh(new T.SphereGeometry(11.5, 24, 16), grassHillMat);
  hillMound.scale.set(1.25, 0.34, 1.05);
  hillMound.position.y = 0.6;
  hillGroup.add(hillMound);

  // 해안 절벽 바위 덩어리
  for (let r = 0; r < 7; r++) {
    const rock = new T.Mesh(new T.DodecahedronGeometry(1.6 + (r % 3) * 0.7, 0), rockMat);
    rock.position.set(-8 + r * 2.6, 0.7 + (r % 2) * 0.6, 5.2 + (r % 3) * 1.1);
    rock.scale.set(1.2, 0.75, 1.0);
    rock.rotation.set(r * 0.5, r * 0.9, 0);
    hillGroup.add(rock);
  }

  // 하얀 등대 본체
  const lhTower = new T.Mesh(new T.CylinderGeometry(1.35, 2.05, 10.5, 24), lighthouseWhiteMat);
  lhTower.position.set(0, 8.6, 0);
  hillGroup.add(lhTower);

  const lhGallery = new T.Mesh(new T.CylinderGeometry(1.75, 1.65, 0.35, 24), lighthouseAccentMat);
  lhGallery.position.set(0, 13.9, 0);
  hillGroup.add(lhGallery);

  const lhLantern = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 1.85, 20), warmGlowMat);
  lhLantern.position.set(0, 15.0, 0);
  hillGroup.add(lhLantern);

  const lhRoof = new T.Mesh(new T.ConeGeometry(1.5, 1.55, 20), lighthouseAccentMat);
  lhRoof.position.set(0, 16.65, 0);
  hillGroup.add(lhRoof);

  // 회전하는 등대 불빛 빔
  const beaconBeamGroup = new T.Group();
  beaconBeamGroup.position.set(0, 15.0, 0);
  const beamMat = new T.MeshBasicMaterial({
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.16,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const beamCone = new T.Mesh(new T.ConeGeometry(3.2, 18, 16, 1, true), beamMat);
  beamCone.rotation.z = Math.PI / 2;
  beamCone.position.x = 9.5;
  beaconBeamGroup.add(beamCone);
  hillGroup.add(beaconBeamGroup);

  // 등대 옆 작은 관리인 오두막
  const cottageBody = new T.Mesh(new T.BoxGeometry(3.8, 2.6, 3.0), lighthouseWhiteMat);
  cottageBody.position.set(3.4, 4.9, 0.6);
  hillGroup.add(cottageBody);
  const cottageRoof = new T.Mesh(new T.ConeGeometry(3.1, 1.6, 4), lighthouseAccentMat);
  cottageRoof.rotation.y = Math.PI / 4;
  cottageRoof.position.set(3.4, 6.95, 0.6);
  hillGroup.add(cottageRoof);
  const cottageWin = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), warmWindowMat);
  cottageWin.position.set(3.4, 5.1, 2.12);
  hillGroup.add(cottageWin);

  // =========================================================================
  // 9. 반짝이는 노을 바다 (외곽 48m ~ 125m) & 황금빛 노을 하늘 돔 + 수평선 태양
  // =========================================================================
  const seaCv = document.createElement('canvas');
  seaCv.width = 256;
  seaCv.height = 256;
  const seaCtx = seaCv.getContext('2d');
  const seaGrad = seaCtx.createRadialGradient(128, 128, 36, 128, 128, 128);
  seaGrad.addColorStop(0.0, '#3a6285');
  seaGrad.addColorStop(0.55, '#527896');
  seaGrad.addColorStop(0.85, '#9d7c86');
  seaGrad.addColorStop(1.0, '#d89b78');
  seaCtx.fillStyle = seaGrad;
  seaCtx.fillRect(0, 0, 256, 256);
  const seaTex = new T.CanvasTexture(seaCv);
  seaTex.colorSpace = T.SRGBColorSpace;

  const oceanRing = new T.Mesh(
    new T.RingGeometry(46, 126, 72),
    new T.MeshBasicMaterial({ map: seaTex, side: T.DoubleSide })
  );
  oceanRing.rotation.x = -Math.PI / 2;
  oceanRing.position.y = -0.32;
  group.add(oceanRing);

  // 수평선 황금빛 태양 + 노을 반사광
  const sunDisc = new T.Mesh(
    new T.CircleGeometry(6.8, 32),
    new T.MeshBasicMaterial({ color: 0xfff0c2, fog: false })
  );
  sunDisc.position.set(-46, 12.5, -92);
  sunDisc.lookAt(0, 8, 0);
  group.add(sunDisc);

  const sunHalo = new T.Mesh(
    new T.CircleGeometry(15.5, 32),
    new T.MeshBasicMaterial({
      color: 0xffa86a,
      transparent: true,
      opacity: 0.34,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  sunHalo.position.set(-46.5, 12.5, -93);
  sunHalo.lookAt(0, 8, 0);
  group.add(sunHalo);

  // 따뜻한 코랄-핑크-골든 아워 풀 반구 노을 하늘 돔 + 부드러운 노을 구름
  const skyCv = document.createElement('canvas');
  skyCv.width = 512;
  skyCv.height = 256;
  const sCtx = skyCv.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0.0, '#726696');
  sGrad.addColorStop(0.28, '#b8768c');
  sGrad.addColorStop(0.55, '#eb967a');
  sGrad.addColorStop(0.80, '#ffc88a');
  sGrad.addColorStop(1.0, '#ffe1ae');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 512, 256);

  // 부드러운 핑크-골드 노을 구름 띠
  for (let c = 0; c < 26; c++) {
    const cx = ((c * 97) % 512);
    const cy = 96 + ((c * 37) % 108);
    const rx = 44 + (c % 5) * 18;
    const ry = 8 + (c % 3) * 4;
    const cg = sCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0, c % 2 === 0 ? 'rgba(255, 224, 178, 0.45)' : 'rgba(255, 176, 168, 0.36)');
    cg.addColorStop(1, 'rgba(255, 176, 168, 0.0)');
    sCtx.fillStyle = cg;
    sCtx.beginPath();
    sCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    sCtx.fill();
  }

  const skyTex = new T.CanvasTexture(skyCv);
  skyTex.colorSpace = T.SRGBColorSpace;
  const horizonDome = new T.Mesh(
    new T.SphereGeometry(138, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, depthWrite: false, fog: false })
  );
  horizonDome.position.y = -2;
  group.add(horizonDome);

  // =========================================================================
  // 10. 황금빛 해풍 햇살 입자 (64개) & 노을빛 조명
  // =========================================================================
  const MOTE_COUNT = 64;
  const moteGeo = new T.SphereGeometry(0.055, 8, 6);
  const moteMat = new T.MeshBasicMaterial({
    color: 0xffe8b0,
    transparent: true,
    opacity: 0.78,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const moteInst = new T.InstancedMesh(moteGeo, moteMat, MOTE_COUNT);
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    const a = (i * 2.39996) % (Math.PI * 2);
    const rad = 2.2 + (i % 8) * 1.45;
    motes.push({
      x: Math.cos(a) * rad,
      y: 0.35 + ((i * 1.15) % 24.0),
      z: Math.sin(a) * rad,
      vy: 0.45 + (i % 5) * 0.12,
      phase: i * 0.7,
    });
  }
  group.add(moteInst);

  const centerWarmLight = new T.PointLight(0xffdfb4, 6.8, 46, 1.05);
  centerWarmLight.position.set(0, 7.0, 5.5);
  group.add(centerWarmLight);

  const sunsetRimLight = new T.PointLight(0xffa46e, 5.2, 48, 1.05);
  sunsetRimLight.position.set(-7.5, 10.5, -6.5);
  group.add(sunsetRimLight);

  const warmSideLight = new T.PointLight(0xffe7ba, 4.2, 38, 1.1);
  warmSideLight.position.set(6.5, 5.5, 3.8);
  group.add(warmSideLight);

  function update(dt, now) {
    if (!group.visible) return;
    const t = now * 0.001;

    beaconBeamGroup.rotation.y = t * 0.45;
    sunHalo.scale.setScalar(1.0 + Math.sin(t * 1.2) * 0.04);

    for (const p of pampasPlumes) {
      p.tuft.rotation.z = Math.sin(t * 1.4 + p.phase) * 0.055;
    }

    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      if (m.y > 26.0) m.y = 0.35;
      dummy.position.set(m.x + Math.sin(t * 0.9 + m.phase) * 0.18, m.y, m.z + Math.cos(t * 0.8 + m.phase) * 0.14);
      dummy.scale.setScalar(0.75 + 0.45 * Math.sin(t * 2.2 + m.phase));
      dummy.updateMatrix();
      moteInst.setMatrixAt(i, dummy.matrix);
    }
    moteInst.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
