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

  // 1. 바닥 원형 석재 플라자 + 3단 기념비 기단 (실물 조형물 좌대)
  const plazaStoneMat = new T.MeshStandardMaterial({ color: 0xb5aea6, roughness: 0.85, metalness: 0.04 });
  const plazaRingMat = new T.MeshStandardMaterial({ color: 0x9c958d, roughness: 0.88, metalness: 0.05 });
  const pedestalLightMat = new T.MeshStandardMaterial({ color: 0xd8d0c5, roughness: 0.62, metalness: 0.08 });
  const pedestalDarkMat = new T.MeshStandardMaterial({ color: 0x4b464f, roughness: 0.55, metalness: 0.18 });
  const brassTrimMat = new T.MeshStandardMaterial({ color: 0xd4b075, roughness: 0.35, metalness: 0.65 });

  const plazaBase = new T.Mesh(new T.CylinderGeometry(5.3, 5.4, 0.08, 64), plazaStoneMat);
  plazaBase.position.y = 0.04;
  plazaBase.receiveShadow = true;
  group.add(plazaBase);

  const innerRing = new T.Mesh(new T.RingGeometry(4.15, 4.3, 64), plazaRingMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.085;
  group.add(innerRing);

  // 3단 석재 기단
  const step1 = new T.Mesh(new T.CylinderGeometry(3.55, 3.85, 0.42, 48), pedestalLightMat);
  step1.position.y = 0.29;
  step1.castShadow = step1.receiveShadow = true;
  group.add(step1);

  const step2 = new T.Mesh(new T.CylinderGeometry(2.95, 3.15, 0.48, 48), pedestalDarkMat);
  step2.position.y = 0.74;
  step2.castShadow = step2.receiveShadow = true;
  group.add(step2);

  const step3 = new T.Mesh(new T.CylinderGeometry(2.55, 2.7, 0.62, 48), pedestalLightMat);
  step3.position.y = 1.29;
  step3.castShadow = step3.receiveShadow = true;
  group.add(step3);

  const brassBand = new T.Mesh(new T.CylinderGeometry(2.62, 2.62, 0.07, 48), brassTrimMat);
  brassBand.position.y = 1.61;
  group.add(brassBand);

  // 기단 주변 4방향 업라이트 스포트라이트 기구
  const spotFixtureMat = new T.MeshStandardMaterial({ color: 0x2c2a30, roughness: 0.45, metalness: 0.55 });
  const spotLensMat = new T.MeshBasicMaterial({ color: 0xffe6ba });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fx = Math.cos(a) * 3.95;
    const fz = Math.sin(a) * 3.95;
    const fix = new T.Group();
    fix.position.set(fx, 0.14, fz);
    fix.lookAt(0, 5.5, 0);
    const body = new T.Mesh(new T.CylinderGeometry(0.14, 0.17, 0.26, 16), spotFixtureMat);
    body.rotation.x = Math.PI / 2;
    fix.add(body);
    const capLens = new T.Mesh(new T.CircleGeometry(0.12, 16), spotLensMat);
    capLens.position.z = 0.135;
    fix.add(capLens);
    group.add(fix);
  }

  // 2. 중앙 대형 3D 실물 추모 조형물 (무릎 꿇고 골든 리트리버를 따뜻하게 껴안은 반려인)
  const sculpture = new T.Group();
  sculpture.position.set(0, 1.64, 0);
  sculpture.scale.setScalar(3.65); // 총 높이 약 17m+ 대형 3D 모형
  group.add(sculpture);

  const addPart = (geo, mat, pos, rot = [0, 0, 0], scale = [1, 1, 1], parent = sculpture) => {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addLimb = (pts, radius, mat, parent = sculpture) => {
    const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
    const geo = new T.TubeGeometry(curve, 20, radius, 14, false);
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    // 끝단 둥근 마감
    addPart(new T.SphereGeometry(radius, 12, 10), mat, pts[0], [0, 0, 0], [1, 1, 1], parent);
    addPart(new T.SphereGeometry(radius * 0.94, 12, 10), mat, pts[pts.length - 1], [0, 0, 0], [1, 1, 1], parent);
    return mesh;
  };

  // 현실적인 실물 모형 재질 (부드러운 새틴-매트 컬러 조각 마감)
  const skinMat = new T.MeshStandardMaterial({ color: 0xe6baa0, roughness: 0.56, metalness: 0.04 });
  const hairMat = new T.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.72, metalness: 0.05 });
  const sweaterMat = new T.MeshStandardMaterial({ color: 0xd2d6dc, roughness: 0.78, metalness: 0.03 });
  const pantsMat = new T.MeshStandardMaterial({ color: 0x3d4756, roughness: 0.76, metalness: 0.05 });
  const shoeMat = new T.MeshStandardMaterial({ color: 0xf0eee9, roughness: 0.52, metalness: 0.05 });

  const furGoldMat = new T.MeshStandardMaterial({ color: 0xdca85e, roughness: 0.72, metalness: 0.04 });
  const furCreamMat = new T.MeshStandardMaterial({ color: 0xf1d49c, roughness: 0.74, metalness: 0.03 });
  const furDarkGoldMat = new T.MeshStandardMaterial({ color: 0xc2893f, roughness: 0.74, metalness: 0.04 });
  const noseMat = new T.MeshStandardMaterial({ color: 0x241d1a, roughness: 0.35, metalness: 0.12 });
  const tongueMat = new T.MeshStandardMaterial({ color: 0xd97d85, roughness: 0.45, metalness: 0.04 });

  // --- [A] 반려인 (왼쪽에서 무릎을 굽혀 앉아 강아지를 감싸 안은 포즈) ---
  const person = new T.Group();
  person.position.set(-0.42, 0, -0.05);
  sculpture.add(person);

  // 골반 & 엉덩이
  addPart(new T.SphereGeometry(0.28, 20, 16), pantsMat, [0, 0.54, -0.08], [0, 0, 0], [1.05, 0.85, 0.95], person);

  // 왼다리 (무릎을 세워 쪼그려 앉은 다리)
  addLimb(
    [[-0.18, 0.52, -0.06], [-0.28, 0.72, 0.32], [-0.26, 0.38, 0.38], [-0.24, 0.10, 0.36]],
    0.135,
    pantsMat,
    person
  );
  // 왼발 운동화
  addPart(new T.CapsuleGeometry(0.09, 0.18, 8, 12), shoeMat, [-0.24, 0.07, 0.45], [Math.PI / 2, 0, -0.1], [1, 1, 0.85], person);

  // 오른다리 (바닥에 무릎 꿇은 다리)
  addLimb(
    [[0.12, 0.50, -0.08], [0.16, 0.14, 0.18], [0.14, 0.12, -0.22], [0.12, 0.14, -0.44]],
    0.13,
    pantsMat,
    person
  );
  // 오른발 운동화
  addPart(new T.CapsuleGeometry(0.085, 0.17, 8, 12), shoeMat, [0.12, 0.09, -0.48], [Math.PI / 2.3, 0, 0], [1, 1, 0.85], person);

  // 상체 (강아지 쪽으로 다정하게 기울어진 니트 스웨터 상체)
  const torso = new T.Group();
  torso.position.set(0.04, 0.66, -0.04);
  torso.rotation.set(0.24, 0.28, -0.22);
  person.add(torso);

  addPart(new T.CylinderGeometry(0.26, 0.24, 0.72, 22), sweaterMat, [0, 0.34, 0], [0, 0, 0], [1.18, 1, 0.82], torso);
  addPart(new T.SphereGeometry(0.26, 20, 16), sweaterMat, [0, 0.68, 0], [0, 0, 0], [1.22, 0.72, 0.86], torso);
  addPart(new T.TorusGeometry(0.14, 0.045, 10, 24), sweaterMat, [0, 0.84, 0.01], [Math.PI / 2, 0, 0], [1, 1, 1], torso);

  // 목 & 머리 (강아지 머리에 다정하게 기대는 각도)
  addPart(new T.CylinderGeometry(0.095, 0.11, 0.18, 16), skinMat, [0, 0.92, 0.02], [0.08, 0, 0], [1, 1, 1], torso);
  const pHead = new T.Group();
  pHead.position.set(0.03, 1.12, 0.06);
  pHead.rotation.set(0.16, 0.32, -0.18);
  torso.add(pHead);

  addPart(new T.SphereGeometry(0.21, 24, 20), skinMat, [0, 0, 0], [0, 0, 0], [0.92, 1.06, 0.96], pHead);
  // 머리카락 볼륨
  addPart(new T.SphereGeometry(0.222, 22, 18), hairMat, [-0.01, 0.05, -0.04], [-0.15, 0, 0], [0.96, 0.98, 1.02], pHead);
  addPart(new T.SphereGeometry(0.15, 16, 14), hairMat, [0.0, 0.14, 0.04], [0.2, 0, 0], [1.15, 0.65, 1.05], pHead);
  // 코 & 귀
  addPart(new T.SphereGeometry(0.028, 10, 8), skinMat, [0, -0.02, 0.195], [0, 0, 0], [0.9, 1.1, 1.2], pHead);
  addPart(new T.SphereGeometry(0.04, 10, 8), skinMat, [-0.19, -0.01, 0], [0, 0, 0], [0.5, 1.2, 0.8], pHead);
  addPart(new T.SphereGeometry(0.04, 10, 8), skinMat, [0.19, -0.01, 0], [0, 0, 0], [0.5, 1.2, 0.8], pHead);

  // 왼팔 (강아지 목과 가슴 앞을 감싸 안는 팔)
  addLimb(
    [[-0.28, 1.32, 0.02], [-0.14, 1.26, 0.36], [0.22, 1.34, 0.44], [0.46, 1.44, 0.30]],
    0.095,
    sweaterMat,
    person
  );
  addPart(new T.SphereGeometry(0.082, 12, 10), skinMat, [0.50, 1.45, 0.26], [0, 0, 0], [1.1, 0.9, 0.8], person);

  // 오른팔 (강아지 등·어깨를 감싸 안는 팔)
  addLimb(
    [[0.26, 1.32, 0.08], [0.52, 1.36, -0.04], [0.80, 1.34, 0.08], [0.88, 1.26, 0.24]],
    0.095,
    sweaterMat,
    person
  );
  addPart(new T.SphereGeometry(0.082, 12, 10), skinMat, [0.90, 1.24, 0.28], [0, 0, 0], [1.1, 0.9, 0.8], person);

  // --- [B] 골든 리트리버 (오른쪽에 늠름하고 편안하게 앉아 포옹받는 모습) ---
  const dog = new T.Group();
  dog.position.set(0.38, 0, 0.14);
  dog.rotation.y = -0.22;
  sculpture.add(dog);

  // 몸통 & 엉덩이 (앉은 자세)
  addPart(new T.SphereGeometry(0.34, 22, 18), furGoldMat, [0.06, 0.38, -0.18], [0.2, 0, 0], [0.95, 1.05, 1.15], dog);
  addPart(new T.CapsuleGeometry(0.28, 0.48, 12, 20), furGoldMat, [0.02, 0.78, 0.04], [0.48, 0, 0], [0.95, 1, 1.08], dog);
  // 풍성한 크림색 가슴 털 (러프)
  addPart(new T.SphereGeometry(0.31, 20, 16), furCreamMat, [0.0, 0.94, 0.24], [0.25, 0, 0], [0.92, 1.15, 0.95], dog);
  addPart(new T.SphereGeometry(0.26, 18, 14), furCreamMat, [0.0, 1.16, 0.22], [0.1, 0, 0], [0.95, 0.95, 0.92], dog);

  // 앞다리 2개 (바닥을 짚고 앉은 자세)
  for (const sx of [-0.17, 0.17]) {
    addLimb([[sx, 0.86, 0.24], [sx * 1.05, 0.46, 0.34], [sx * 1.05, 0.10, 0.36]], 0.088, furGoldMat, dog);
    addPart(new T.SphereGeometry(0.095, 12, 10), furCreamMat, [sx * 1.05, 0.07, 0.42], [0, 0, 0], [0.95, 0.65, 1.25], dog);
  }

  // 뒷다리 접힌 허벅지 & 발
  for (const sx of [-0.28, 0.30]) {
    addPart(new T.SphereGeometry(0.18, 16, 14), furDarkGoldMat, [sx, 0.28, -0.08], [0.2, 0, 0], [0.75, 1.05, 1.35], dog);
    addPart(new T.SphereGeometry(0.09, 12, 10), furCreamMat, [sx * 0.92, 0.07, 0.16], [0, 0, 0], [0.9, 0.65, 1.3], dog);
  }

  // 풍성한 꼬리 (뒤쪽으로 부드럽게 뻗은 꼬리)
  addLimb([[0.08, 0.28, -0.42], [0.28, 0.22, -0.66], [0.46, 0.32, -0.78]], 0.075, furCreamMat, dog);

  // 골든 리트리버 머리 (살짝 왼쪽을 바라보며 미소 짓는 표정)
  const dHead = new T.Group();
  dHead.position.set(-0.02, 1.44, 0.26);
  dHead.rotation.set(-0.06, -0.26, 0.04);
  dog.add(dHead);

  // 두개골 & 볼
  addPart(new T.SphereGeometry(0.26, 22, 18), furGoldMat, [0, 0.02, 0], [0, 0, 0], [1.02, 0.96, 1.04], dHead);
  addPart(new T.SphereGeometry(0.16, 14, 12), furCreamMat, [-0.14, -0.05, 0.08], [0, 0, 0], [0.85, 0.85, 0.95], dHead);
  addPart(new T.SphereGeometry(0.16, 14, 12), furCreamMat, [0.14, -0.05, 0.08], [0, 0, 0], [0.85, 0.85, 0.95], dHead);

  // 주둥이 (부드럽게 뻗은 리트리버 머즐)
  addPart(new T.CapsuleGeometry(0.115, 0.18, 10, 16), furCreamMat, [0, -0.05, 0.25], [Math.PI / 2, 0, 0], [1.05, 1, 0.85], dHead);
  // 코
  addPart(new T.SphereGeometry(0.055, 12, 10), noseMat, [0, -0.01, 0.38], [0, 0, 0], [1.15, 0.85, 0.9], dHead);
  // 살짝 벌린 입 & 혀
  addPart(new T.SphereGeometry(0.048, 10, 8), tongueMat, [0, -0.11, 0.29], [0.4, 0, 0], [0.8, 0.45, 1.3], dHead);
  // 눈 2개
  addPart(new T.SphereGeometry(0.032, 10, 8), noseMat, [-0.11, 0.06, 0.21], [0, 0, 0], [1, 1, 0.8], dHead);
  addPart(new T.SphereGeometry(0.032, 10, 8), noseMat, [0.11, 0.06, 0.21], [0, 0, 0], [1, 1, 0.8], dHead);
  // 늘어진 리트리버 귀 2개
  addPart(new T.SphereGeometry(0.13, 14, 12), furDarkGoldMat, [-0.24, -0.06, -0.02], [0.15, 0, 0.28], [0.42, 1.35, 0.88], dHead);
  addPart(new T.SphereGeometry(0.13, 14, 12), furDarkGoldMat, [0.24, -0.06, -0.02], [0.15, 0, -0.28], [0.42, 1.35, 0.88], dHead);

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
    const rad = 2.0 + (i % 8) * 1.45;
    motes.push({
      x: Math.cos(a) * rad,
      y: 0.35 + ((i * 1.15) % 28.0),
      z: Math.sin(a) * rad,
      vy: 0.55 + (i % 5) * 0.14,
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

  // 은은한 중앙 조명 + 3D 입체감을 살리는 상향/림 라이트
  const centerLight = new T.PointLight(0xffe6c8, 6.2, 42, 1.1);
  centerLight.position.set(0, 6.5, 5.2);
  group.add(centerLight);

  const rimLight = new T.PointLight(0xaad8ff, 4.2, 40, 1.1);
  rimLight.position.set(-4.5, 11.5, -5.0);
  group.add(rimLight);

  const warmSideLight = new T.PointLight(0xffcf9a, 3.8, 36, 1.1);
  warmSideLight.position.set(5.0, 5.5, 3.5);
  group.add(warmSideLight);

  function update(dt, now) {
    if (!group.visible) return;
    const t = now * 0.001;

    for (const l of lanterns) {
      l.mesh.position.y = l.baseY + Math.sin(t * 0.9 + l.phase) * 0.16;
    }

    for (let i = 0; i < MOTE_COUNT; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      if (m.y > 29.5) m.y = 0.35;
      dummy.position.set(m.x + Math.sin(t + m.phase) * 0.14, m.y, m.z + Math.cos(t + m.phase) * 0.14);
      dummy.scale.setScalar(0.75 + 0.45 * Math.sin(t * 2.4 + m.phase));
      dummy.updateMatrix();
      moteInst.setMatrixAt(i, dummy.matrix);
    }
    moteInst.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
