// 테마2 하늘 연출 F안 (2026-12-23 대표 선택, 같은 날 수정: 레이저 빛줄기는 빼고 가운데 본섬 등대 위 하늘에 발바닥 빛 + PetStarway 빛 글씨만).
// 테마2에 들어올 때마다 조금 뒤 서서히 켜지고 은은하게 숨쉬듯 밝아졌다 어두워짐.
// 그리는 것: 발바닥 · 글씨 캔버스 판 1장(아래 끝을 축으로 늘 화면을 마주봄: 바로 밑에서 올려봐도 읽힘). 그림자 · 안개 없음.
export function createPawSky(T, scene, { meet = [0, 72, 0], size = 62 } = {}) {
  const root = new T.Group(); root.name = 'lh-paw-sky'; scene.add(root);
  const top = new T.Vector3(...meet);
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
  paw.position.y = ((835 - 512) / 1024) * size; // 캔버스에서 발바닥 아래 끝(y 835) = pivot
  paw.frustumCulled = false; pivot.add(paw);
  let t0 = null;
  return {
    root,
    update(t, cam, show = true) {
      root.visible = show; if (!show) return;
      t0 ??= t; const e = t - t0 - 1.5; // 로딩 화면이 걷힌 뒤 보이게 조금 기다렸다 시작
      paw.material.opacity = Math.min(1, Math.max(0, (e - 0.3) / 1.8)) * (0.9 + 0.1 * Math.sin(t * 1.3));
      pivot.quaternion.copy(cam.quaternion);
    },
    replay() { t0 = null; }, // 테마2에 들어올 때마다 다시 서서히 켜짐
    face(cam) { pivot.quaternion.copy(cam.quaternion); pivot.updateMatrixWorld(true); }, // 시험 화면(__lhDev.shot)용
  };
}
