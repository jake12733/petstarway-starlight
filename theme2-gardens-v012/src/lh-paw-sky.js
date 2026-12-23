// 테마2 하늘 연출 F안 (2026-12-23 대표 선택): 등대 10개의 불빛이 하늘 한곳으로 모여 아이 발바닥 빛이 되고, 그 위에 PetStarway 빛 글씨.
// 처음 테마2에 들어오면 빛줄기가 등대에서 차례로 뻗어 올라가 모이고(약 5초) 발바닥이 켜짐. 그 뒤로는 빛이 위로 흐르듯 은은하게 반짝임.
// 그리는 것: 빛줄기 10개(가는 심 + 넓은 번짐, 같은 셰이더) + 발바닥 · 글씨 캔버스 판 1장(빛이 모이는 점을 축으로 늘 화면을 마주봄: 바로 밑에서 올려봐도 읽힘). 그림자 · 안개 없음.
export function createPawSky(T, scene, lamps, { meet = [0, 72, 0], size = 62 } = {}) {
  const root = new T.Group(); root.name = 'lh-paw-sky'; scene.add(root);
  const top = new T.Vector3(...meet);
  const beamMat = (w, a) => new T.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uA: { value: a } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // vUv.y 0 = 등대, 1 = 발바닥. uK 만큼만 보임(뻗어 오르는 연출), 위로 흐르는 빛 띠 + 끝으로 갈수록 조금 옅게
    fragmentShader: `uniform float uT, uK, uA; varying vec2 vUv; void main(){ if (vUv.y > uK) discard; float flow = 0.55 + 0.45 * pow(0.5 + 0.5 * sin((vUv.y - uT * 0.35) * 18.0), 6.0); gl_FragColor = vec4(vec3(1.0, 0.84, 0.66) * uA * flow * mix(1.0, 0.6, vUv.y), 1.0); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false,
  });
  const core = beamMat(0, 0.9), halo = beamMat(0, 0.16);
  const beams = lamps.map(([x, y, z], i) => {
    const a = new T.Vector3(x, y, z), len = a.distanceTo(top), g = new T.Group();
    g.position.copy(a); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), top.clone().sub(a).normalize());
    for (const [r, m] of [[0.22, core], [0.9, halo]]) { const geo = new T.CylinderGeometry(r, r, len, 8, 1, true).translate(0, len / 2, 0); const mesh = new T.Mesh(geo, m.clone()); mesh.frustumCulled = false; g.add(mesh); }
    g.userData.delay = i ? 0.35 + i * 0.22 : 0; root.add(g); return g;
  });
  // 발바닥 + 글씨: 검은 바탕에 빛만 그려 더하기 섞기 (검은색은 안 보임)
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 1024);
  const glow = (draw, col) => { for (const [b, a] of [[90, 0.45], [40, 0.6], [14, 0.85]]) { c.shadowColor = col; c.shadowBlur = b; c.globalAlpha = a; c.fillStyle = col; draw(); } c.shadowBlur = 0; c.globalAlpha = 1; c.fillStyle = '#ffeedd'; draw(); };
  const blob = (x, y, rx, ry) => () => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  for (const [x, y, rx, ry] of [[512, 700, 182, 135], [283, 497, 68, 88], [429, 409, 70, 94], [595, 409, 70, 94], [741, 497, 68, 88]]) glow(blob(x, y, rx, ry), '#ffc9a6');
  c.font = '700 150px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  glow(() => c.fillText('PetStarway', 512, 170), '#ffd9b0');
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const paw = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }));
  const pivot = new T.Group(); pivot.position.copy(top); root.add(pivot);
  paw.position.y = ((835 - 512) / 1024) * size; // 캔버스에서 발바닥 아래 끝(y 835)이 빛이 모이는 곳 = pivot
  paw.frustumCulled = false; pivot.add(paw);
  let t0 = null;
  return {
    root,
    update(t, cam, show = true) {
      root.visible = show; if (!show) return;
      t0 ??= t; const e = t - t0 - 1.5; // 로딩 화면이 걷힌 뒤 보이게 조금 기다렸다 시작
      for (const g of beams) { const k = Math.min(1, Math.max(0, (e - g.userData.delay) / 2.2)); for (const m of g.children) { m.material.uniforms.uT.value = t; m.material.uniforms.uK.value = k * k * (3 - 2 * k); } }
      paw.material.opacity = Math.min(1, Math.max(0, (e - 2.8) / 1.6)) * (0.9 + 0.1 * Math.sin(t * 1.3));
      pivot.quaternion.copy(cam.quaternion);
    },
    replay() { t0 = null; }, // 테마2에 들어올 때마다 빛이 다시 뻗어 올라 모임
    face(cam) { pivot.quaternion.copy(cam.quaternion); pivot.updateMatrixWorld(true); }, // 시험 화면(__lhDev.shot)용
  };
}
