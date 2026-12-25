// 안내데스크 지도 보기의 '지붕 자르기' (2026-12-25, 대표 "전 테마 안내데스크 렉")
// 예전: renderer.clippingPlanes 를 켬 → three 는 자르기 판 수가 바뀌면 모든 재질의 셰이더를 새로 만들어 안내데스크를 처음 열 때 한꺼번에 동기 컴파일함
//   (싱가포르 PC 셰이더 101개 5.6초 멈춤, 폰은 더 김. 미리 만들어 둬도 그 순간 3초 넘게 멈춰서 버림)
// 이제: 화면 카메라의 가까운 면(near plane)을 '높이 y 수평면'으로 기울여(Lengyel oblique frustum, three Water.js 물 반사와 같은 식) y 위를 잘라 냄.
//   셰이더가 그대로라 컴파일이 없고, y 위에만 있는 물체(지붕 · 높은 건물)는 화면 밖으로 빠져 그리는 양도 줆. 그림자 · 물 반사 · 큐브 카메라는 손대지 않음.
//   그리는 동안만 투영 행렬을 바꾸고 다 그리면 되돌림(클릭 판정 등 다른 계산은 원래 행렬 그대로).
//   카메라가 y 보다 낮을 때(아래에서 날아오르는 중)는 이 방법이 안 돼서 그 프레임은 자르지 않음.
const ST = new WeakMap();
export function deskCut(scene, camera, y) { // y = 자르는 높이(숫자) 또는 법선 (0,-1,0) 인 THREE.Plane(그 constant 를 그릴 때마다 읽음) · null 이면 끔
  let s = ST.get(scene);
  if (y == null || y === false) { if (s) s.y = null; return; }
  if (!s) {
    s = { y: null, cam: camera, keep: new Array(16), saved: false };
    const b0 = scene.onBeforeRender, a0 = scene.onAfterRender;
    scene.onBeforeRender = function (r, sc, cam, rt) { b0.call(this, r, sc, cam, rt); if (s.y != null && cam === s.cam && !s.saved) tilt(cam, s); };
    scene.onAfterRender = function (r, sc, cam, rt) { if (s.saved && cam === s.cam) { const P = cam.projectionMatrix.elements; for (let i = 0; i < 16; i++) P[i] = s.keep[i]; s.saved = false; } a0.call(this, r, sc, cam, rt); };
    ST.set(scene, s);
  }
  s.y = y; s.cam = camera;
}
function tilt(cam, s) {
  if (!cam.isPerspectiveCamera || cam.matrixWorld.elements[13] < (typeof s.y === 'number' ? s.y : s.y.constant) + 0.3) return;
  const P = cam.projectionMatrix.elements, M = cam.matrixWorldInverse.elements, y = typeof s.y === 'number' ? s.y : s.y.constant;
  for (let i = 0; i < 16; i++) s.keep[i] = P[i];
  // 세계 평면: 법선 (0,-1,0) · (0,y,0) 지남 → y 아래를 남김. 카메라 공간으로 옮김(카메라 행렬은 회전 + 이동만)
  const nx = -M[4], ny = -M[5], nz = -M[6], px = M[4] * y + M[12], py = M[5] * y + M[13], pz = M[6] * y + M[14], w = -(nx * px + ny * py + nz * pz);
  const qx = (Math.sign(nx) + P[8]) / P[0], qy = (Math.sign(ny) + P[9]) / P[5], qw = (1 + P[10]) / P[14], k = 2 / (nx * qx + ny * qy - nz + w * qw);
  if (!Number.isFinite(k)) return;
  P[2] = nx * k; P[6] = ny * k; P[10] = nz * k + 1; P[14] = w * k; s.saved = true;
}
