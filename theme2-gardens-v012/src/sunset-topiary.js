// 노을 언덕 산책로 동물 토피어리 (2027-01-01 대표 '나무 디자인을 좀 현실적으로 하되 동물들의 특성을 잘 살려서')
// 정원사가 다듬은 진짜 토피어리처럼: 동물 머리 모양 틀 위에 잎 수천 장이 빽빽이 붙고, 털색은 실제 색잎 나무로 냄
// (흰 털 = 흰 꽃나무, 금빛 = 황금 쥐똥나무, 주황 = 구릿빛 잎, 갈색 = 자작 너도밤나무, 회색 = 은빛 잎), 눈 · 코는 윤나는 검은 돌.
// 동물마다 생김새를 살림: 골든(처진 귀 · 긴 주둥이), 말티즈(흘러내린 털 · 리본), 푸들(방울 머리 · 귀 방울), 코기(큰 선 귀 · 흰 줄),
// 시바(세모 귀 · 흰 볼), 여우(뾰족 귀 끝 검정 · 긴 주둥이), 고양이(세모 귀 · 볼록 입), 페르시안(납작 얼굴 · 갈기), 토끼(긴 귀),
// 햄스터(볼주머니), 비글(긴 귀 · 안장 무늬), 곰(둥근 귀). 새 라이브러리 없음, 모델 파일 없이 코드로 만듦.

const C = {
  white: 0xf6f2ea, cream: 0xe6cf9e, golden: 0xd3a03e, apricot: 0xe0b07a, orange: 0xc8682c, fox: 0xc25626,
  brown: 0x7a4a2e, dark: 0x3a2a22, tan: 0xb98a55, silver: 0xaab2a8, pink: 0xeb8fae, leafGreen: 0x5f7d3e,
};
// s: 크기(x,y,z) p: 위치 r: 회전, k: 'b' 공 · 'c' 뿔(귀)
const SPECIES = {
  golden: { face: 0.95, parts: [
    { c: 'golden', s: [1.12, 1.04, 1.08] }, { c: 'cream', s: [0.5, 0.4, 0.62], p: [0, -0.34, 0.86] },
    { c: 'golden', s: [0.32, 0.72, 0.22], p: [-1.0, -0.25, 0.1], r: [0, 0, -0.28] }, { c: 'golden', s: [0.32, 0.72, 0.22], p: [1.0, -0.25, 0.1], r: [0, 0, 0.28] }] },
  maltese: { face: 0.9, parts: [
    { c: 'white', s: [1.08, 1.02, 1.02] }, { c: 'white', s: [0.42, 0.34, 0.4], p: [0, -0.36, 0.86] },
    { c: 'white', s: [0.42, 1.05, 0.52], p: [-0.92, -0.6, 0.02], r: [0, 0, -0.12] }, { c: 'white', s: [0.42, 1.05, 0.52], p: [0.92, -0.6, 0.02], r: [0, 0, 0.12] },
    { c: 'pink', s: [0.2, 0.16, 0.14], p: [-0.16, 1.02, 0.15] }, { c: 'pink', s: [0.2, 0.16, 0.14], p: [0.16, 1.02, 0.15] }] },
  poodle: { face: 0.88, parts: [
    { c: 'apricot', s: [0.95, 0.95, 0.95] }, { c: 'apricot', s: [0.62, 0.58, 0.62], p: [0, 1.02, -0.05] },
    { c: 'apricot', s: [0.46, 0.5, 0.46], p: [-0.95, -0.35, 0] }, { c: 'apricot', s: [0.46, 0.5, 0.46], p: [0.95, -0.35, 0] },
    { c: 'apricot', s: [0.34, 0.32, 0.66], p: [0, -0.3, 0.88] }] },
  corgi: { face: 0.95, parts: [
    { c: 'orange', s: [1.05, 1.0, 1.02] }, { c: 'white', s: [0.5, 0.4, 0.6], p: [0, -0.36, 0.84] },
    { c: 'white', s: [0.2, 0.52, 0.16], p: [0, 0.22, 0.96] },
    { k: 'c', c: 'orange', s: [0.42, 1.0, 0.3], p: [-0.6, 1.0, 0], r: [0, 0, 0.36] }, { k: 'c', c: 'orange', s: [0.42, 1.0, 0.3], p: [0.6, 1.0, 0], r: [0, 0, -0.36] }] },
  shiba: { face: 0.95, parts: [
    { c: 'orange', s: [1.05, 1.0, 1.0] }, { c: 'white', s: [0.44, 0.36, 0.5], p: [0, -0.32, 0.88] },
    { c: 'white', s: [0.48, 0.36, 0.42], p: [-0.44, -0.42, 0.66] }, { c: 'white', s: [0.48, 0.36, 0.42], p: [0.44, -0.42, 0.66] },
    { c: 'white', s: [0.1, 0.07, 0.06], p: [-0.34, 0.42, 0.93] }, { c: 'white', s: [0.1, 0.07, 0.06], p: [0.34, 0.42, 0.93] },
    { k: 'c', c: 'orange', s: [0.36, 0.62, 0.26], p: [-0.56, 0.98, 0.06], r: [0.2, 0, 0.22] }, { k: 'c', c: 'orange', s: [0.36, 0.62, 0.26], p: [0.56, 0.98, 0.06], r: [0.2, 0, -0.22] }] },
  fox: { face: 0.92, parts: [
    { c: 'fox', s: [1.0, 0.96, 0.98] }, { k: 'c', c: 'fox', s: [0.42, 1.0, 0.36], p: [0, -0.28, 1.0], r: [1.57, 0, 0] },
    { c: 'white', s: [0.55, 0.42, 0.5], p: [-0.38, -0.46, 0.6] }, { c: 'white', s: [0.55, 0.42, 0.5], p: [0.38, -0.46, 0.6] },
    { k: 'c', c: 'fox', s: [0.38, 1.02, 0.26], p: [-0.58, 1.02, 0], r: [0, 0, 0.26] }, { k: 'c', c: 'fox', s: [0.38, 1.02, 0.26], p: [0.58, 1.02, 0], r: [0, 0, -0.26] },
    { k: 'c', c: 'dark', s: [0.16, 0.3, 0.12], p: [-0.7, 1.42, 0], r: [0, 0, 0.26] }, { k: 'c', c: 'dark', s: [0.16, 0.3, 0.12], p: [0.7, 1.42, 0], r: [0, 0, -0.26] }], noseAt: [0, -0.28, 1.5] },
  cat: { face: 0.92, parts: [
    { c: 'silver', s: [1.14, 0.98, 1.0] }, { c: 'white', s: [0.3, 0.24, 0.26], p: [-0.17, -0.36, 0.9] }, { c: 'white', s: [0.3, 0.24, 0.26], p: [0.17, -0.36, 0.9] },
    { k: 'c', c: 'silver', s: [0.4, 0.62, 0.3], p: [-0.62, 0.86, 0], r: [0, 0, 0.3] }, { k: 'c', c: 'silver', s: [0.4, 0.62, 0.3], p: [0.62, 0.86, 0], r: [0, 0, -0.3] },
    { k: 'c', c: 'pink', s: [0.22, 0.4, 0.06], p: [-0.6, 0.86, 0.2], r: [0, 0, 0.3] }, { k: 'c', c: 'pink', s: [0.22, 0.4, 0.06], p: [0.6, 0.86, 0.2], r: [0, 0, -0.3] }], noseAt: [0, -0.22, 1.12] },
  persian: { face: 0.98, parts: [
    { c: 'white', s: [1.24, 1.02, 1.0] }, { c: 'white', s: [1.4, 0.5, 1.2], p: [0, -0.92, 0] },
    { c: 'white', s: [0.6, 0.58, 0.5], p: [-0.72, -0.42, 0.34] }, { c: 'white', s: [0.6, 0.58, 0.5], p: [0.72, -0.42, 0.34] },
    { c: 'cream', s: [0.3, 0.22, 0.2], p: [0, -0.3, 0.96] },
    { k: 'c', c: 'white', s: [0.26, 0.32, 0.2], p: [-0.6, 0.86, 0], r: [0, 0, 0.35] }, { k: 'c', c: 'white', s: [0.26, 0.32, 0.2], p: [0.6, 0.86, 0], r: [0, 0, -0.35] }] },
  rabbit: { face: 0.9, parts: [
    { c: 'white', s: [1.0, 0.95, 0.95] }, { c: 'white', s: [0.38, 0.3, 0.32], p: [-0.26, -0.4, 0.78] }, { c: 'white', s: [0.38, 0.3, 0.32], p: [0.26, -0.4, 0.78] },
    { c: 'white', s: [0.26, 1.0, 0.15], p: [-0.38, 1.55, -0.05], r: [0, 0, 0.14] }, { c: 'white', s: [0.26, 1.0, 0.15], p: [0.38, 1.55, -0.05], r: [0, 0, -0.14] },
    { c: 'pink', s: [0.13, 0.78, 0.05], p: [-0.37, 1.55, 0.08], r: [0, 0, 0.14] }, { c: 'pink', s: [0.13, 0.78, 0.05], p: [0.37, 1.55, 0.08], r: [0, 0, -0.14] }], noseAt: [0, -0.3, 1.08] },
  hamster: { face: 0.95, parts: [
    { c: 'golden', s: [1.22, 0.98, 1.04] }, { c: 'white', s: [1.12, 0.62, 0.98], p: [0, -0.4, 0.14] },
    { c: 'cream', s: [0.6, 0.56, 0.56], p: [-0.76, -0.34, 0.34] }, { c: 'cream', s: [0.6, 0.56, 0.56], p: [0.76, -0.34, 0.34] },
    { c: 'golden', s: [0.3, 0.32, 0.16], p: [-0.64, 0.84, 0] }, { c: 'golden', s: [0.3, 0.32, 0.16], p: [0.64, 0.84, 0] },
    { c: 'pink', s: [0.18, 0.2, 0.05], p: [-0.63, 0.84, 0.13] }, { c: 'pink', s: [0.18, 0.2, 0.05], p: [0.63, 0.84, 0.13] }], noseAt: [0, -0.12, 1.02] },
  beagle: { face: 0.95, parts: [
    { c: 'tan', s: [1.0, 1.04, 1.04] }, { c: 'dark', s: [0.92, 0.5, 0.9], p: [0, 0.55, -0.32] },
    { c: 'white', s: [0.46, 0.4, 0.7], p: [0, -0.34, 0.86] }, { c: 'white', s: [0.2, 0.68, 0.15], p: [0, 0.2, 0.97] },
    { c: 'brown', s: [0.36, 0.82, 0.2], p: [-1.0, -0.3, 0.05], r: [0, 0, -0.16] }, { c: 'brown', s: [0.36, 0.82, 0.2], p: [1.0, -0.3, 0.05], r: [0, 0, 0.16] }] },
  bear: { face: 0.95, parts: [
    { c: 'brown', s: [1.1, 1.04, 1.04] }, { c: 'tan', s: [0.5, 0.4, 0.46], p: [0, -0.3, 0.88] },
    { c: 'brown', s: [0.4, 0.4, 0.22], p: [-0.78, 0.86, 0] }, { c: 'brown', s: [0.4, 0.4, 0.22], p: [0.78, 0.86, 0] },
    { c: 'tan', s: [0.22, 0.22, 0.06], p: [-0.78, 0.86, 0.17] }, { c: 'tan', s: [0.22, 0.22, 0.06], p: [0.78, 0.86, 0.17] }] },
};
const ORDER = ['golden', 'maltese', 'corgi', 'cat', 'shiba', 'rabbit', 'poodle', 'persian', 'beagle', 'hamster', 'fox', 'bear'];
export const TOPIARY_SPECIES = ORDER;

export function buildTopiaryAvenue(T, rows, { center, mobile = false, place = null } = {}) {
  const HEAD_Y = 3.15, DENS = mobile ? 52 : 115, LEAF = mobile ? [0.19, 0.25] : [0.14, 0.19];
  let seed = 20270101; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ball = new T.SphereGeometry(1, mobile ? 18 : 24, mobile ? 12 : 16);
  const cone = new T.ConeGeometry(1, 1, mobile ? 10 : 14, 3);
  // 잎: 끝이 뾰족한 작은 잎에 잎맥 (흰색으로 그려 나무마다 색을 입힘)
  const leafTex = (() => {
    // (2027-01-02 '디테일 올려') 잎이 종이를 오린 듯 하얀 테두리로 보였음 → 잎맥을 따라 접힌 듯 한쪽은 그늘, 끝은 밝고 밑동 · 가장자리는 어둡게
    const S = mobile ? 64 : 128, k = S / 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.scale(k, k);
    const leaf = () => { x.beginPath(); x.moveTo(32, 3); x.bezierCurveTo(56, 18, 54, 46, 32, 61); x.bezierCurveTo(10, 46, 8, 18, 32, 3); };
    const lg = x.createLinearGradient(0, 61, 0, 3); lg.addColorStop(0, '#d2d2d2'); lg.addColorStop(0.55, '#f2f2f2'); lg.addColorStop(1, '#ffffff');
    leaf(); x.fillStyle = lg; x.fill();
    x.save(); leaf(); x.clip(); x.fillStyle = 'rgba(0,0,0,0.11)'; x.fillRect(0, 0, 32, 64); // 잎맥 왼쪽은 접혀 그늘
    x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,0.16)'; leaf(); x.stroke(); x.restore(); // 가장자리 살짝 어둡게(잎끼리 겹친 경계가 보임)
    x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(32, 8); x.lineTo(32, 58); x.stroke();
    x.strokeStyle = 'rgba(120,120,120,0.45)'; x.lineWidth = 1; for (let i = 0; i < 4; i++) { const y = 18 + i * 10; x.beginPath(); x.moveTo(32, y + 4); x.quadraticCurveTo(26, y + 1, 19, y - 3); x.moveTo(32, y + 4); x.quadraticCurveTo(38, y + 1, 45, y - 3); x.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const barkTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#7a5442'; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 90; i++) { const px = rnd() * 64, w = 1 + rnd() * 3; x.fillStyle = `rgba(${40 + rnd() * 30},${25 + rnd() * 15},${18 + rnd() * 10},${0.25 + rnd() * 0.4})`; x.fillRect(px, rnd() * 256, w, 30 + rnd() * 120); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(190,150,120,${0.15 + rnd() * 0.2})`; x.fillRect(rnd() * 64, rnd() * 256, 1, 20 + rnd() * 60); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1); return t;
  })();
  const barkMat = new T.MeshStandardMaterial({ map: barkTex, roughness: 0.95 });
  const stoneMat = new T.MeshPhysicalMaterial({ color: 0x1a1214, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 });
  const innerMats = new Map(); // 잎 사이로 보이는 속 (잎색을 어둡게)
  const inner = (hex) => { if (!innerMats.has(hex)) innerMats.set(hex, new T.MeshStandardMaterial({ color: new T.Color(hex).multiplyScalar(0.66), roughness: 1 })); return innerMats.get(hex); };
  const leafMat = new T.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.72 });
  // 흰 꽃나무 · 크림 잎 사이사이 작은 꽃(다섯 잎, 노란 꽃술): 흰 털 토피어리가 '꽃나무'로 읽히게
  const flowerMat = new T.MeshStandardMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32);
    for (let i = 0; i < 5; i++) { x.rotate(Math.PI * 0.4); const g = x.createRadialGradient(0, -14, 2, 0, -14, 15); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f3e3ea'); x.fillStyle = g; x.beginPath(); x.ellipse(0, -14, 9, 14, 0, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(0, 0, 6, 0, Math.PI * 2); x.fill(); x.fillStyle = '#c98a1e'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(Math.cos(i) * 3.5, Math.sin(i) * 3.5, 1.2, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 });
  // 눈 · 코 반짝이: 검은 돌만 있으면 구멍처럼 보였음 → 위쪽에 작은 빛점 두 개
  const glintMat = new T.MeshBasicMaterial({ color: 0xffffff, fog: true });
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(60,30,30,0.5)'); g.addColorStop(0.5, 'rgba(60,30,30,0.22)'); g.addColorStop(1, 'rgba(60,30,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), shadowGeo = new T.PlaneGeometry(3.4, 3.4);

  const Y = new T.Vector3(0, 1, 0), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v3 = new T.Vector3(), up = new T.Vector3(0, 0, 1);
  const out = []; let treeNo = 0;
  for (const [parent, zs] of rows) {
    const holder = new T.Group(); holder.position.set(center.x, 0, center.z); parent.add(holder);
    const leaves = [], flowers = []; // [matrix, color]
    for (const z of zs) for (const side of [-1, 1]) {
      const sp = SPECIES[ORDER[treeNo++ % ORDER.length]];
      const spot = place ? place(treeNo - 1, side, z) : { x: side * 3.85, z, yaw: -side * 0.32 };
      const tree = new T.Group(); tree.position.set(spot.x, 0, spot.z); tree.rotation.y = spot.yaw; holder.add(tree);
      // 줄기: 살짝 기운 한 줄기 + 뿌리 퍼짐 + 머리로 드는 가지 셋
      const lean = (rnd() - 0.5) * 0.06;
      const trunk = new T.Mesh(new T.CylinderGeometry(0.1, 0.17, 2.3, mobile ? 10 : 16, 4), barkMat); trunk.position.y = 1.15; trunk.rotation.z = lean; tree.add(trunk);
      const flare = new T.Mesh(new T.CylinderGeometry(0.15, 0.27, 0.22, mobile ? 10 : 16), barkMat); flare.position.y = 0.11; tree.add(flare);
      for (let b = 0; b < 3; b++) { const br = new T.Mesh(new T.CylinderGeometry(0.03, 0.055, 0.8, 6), barkMat); const a = b * 2.1 + rnd(); br.position.set(Math.cos(a) * 0.16, 2.2, Math.sin(a) * 0.16); br.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); tree.add(br); }
      const sh = new T.Mesh(shadowGeo, shadowMat); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.035; sh.renderOrder = -1; tree.add(sh);
      // 머리 틀
      const head = new T.Group(); head.position.y = HEAD_Y; tree.add(head);
      const blobs = sp.parts.map((pt) => {
        const mesh = new T.Mesh(pt.k === 'c' ? cone : ball, inner(C[pt.c]));
        mesh.scale.set(...pt.s); if (pt.p) mesh.position.set(...pt.p); if (pt.r) mesh.rotation.set(...pt.r);
        head.add(mesh); mesh.updateMatrix(); return { mesh, pt, inv: mesh.matrix.clone().invert() };
      });
      const inside = (p, skip) => blobs.some((b) => {
        if (b === skip || b.pt.c === 'pink') return false;
        v3.copy(p).applyMatrix4(b.inv);
        if (b.pt.k === 'c') return Math.abs(v3.y) < 0.5 && Math.hypot(v3.x, v3.z) < (0.5 - v3.y) * 0.97;
        return v3.length() < 0.96;
      });
      // 잎 뿌리기: 각 틀 겉면을 넓이만큼 고르게
      for (const b of blobs) {
        const g = b.mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, idx = g.index.array;
        const tris = [], A = new T.Vector3(), B = new T.Vector3(), Cc = new T.Vector3();
        let total = 0;
        for (let i = 0; i < idx.length; i += 3) {
          A.fromBufferAttribute(pos, idx[i]).applyMatrix4(b.mesh.matrix); B.fromBufferAttribute(pos, idx[i + 1]).applyMatrix4(b.mesh.matrix); Cc.fromBufferAttribute(pos, idx[i + 2]).applyMatrix4(b.mesh.matrix);
          const area = B.clone().sub(A).cross(Cc.clone().sub(A)).length() / 2; if (area < 1e-6) continue;
          total += area; tris.push([i, total]);
        }
        const dens = b.pt.c === 'pink' ? DENS * 1.4 : DENS, n = Math.round(total * dens);
        const nm = new T.Matrix3().getNormalMatrix(b.mesh.matrix), P = new T.Vector3(), N = new T.Vector3(), na = new T.Vector3(), nb = new T.Vector3(), nc = new T.Vector3();
        const base = new T.Color(C[b.pt.c]);
        for (let k = 0; k < n; k++) {
          const r = rnd() * total; let lo = 0, hi = tris.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid][1] < r) lo = mid + 1; else hi = mid; }
          const i = tris[lo][0]; let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
          A.fromBufferAttribute(pos, idx[i]); B.fromBufferAttribute(pos, idx[i + 1]); Cc.fromBufferAttribute(pos, idx[i + 2]);
          P.copy(A).multiplyScalar(1 - u - w).addScaledVector(B, u).addScaledVector(Cc, w).applyMatrix4(b.mesh.matrix);
          na.fromBufferAttribute(nor, idx[i]); nb.fromBufferAttribute(nor, idx[i + 1]); nc.fromBufferAttribute(nor, idx[i + 2]);
          N.copy(na).multiplyScalar(1 - u - w).addScaledVector(nb, u).addScaledVector(nc, w).applyMatrix3(nm).normalize();
          if (inside(P, b)) continue;
          P.addScaledVector(N, 0.01 + rnd() * 0.035);
          // 잎은 겉면을 보되 제멋대로 기울고 돌아감 (다듬은 생울타리 결)
          q.setFromUnitVectors(up, N.clone().add(v3.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.1)).normalize());
          q.multiply(new T.Quaternion().setFromEuler(e.set(0, 0, rnd() * 6.283)));
          const s = LEAF[0] + rnd() * (LEAF[1] - LEAF[0]);
          const wp = P.clone(); wp.y += HEAD_Y; wp.applyAxisAngle(Y, tree.rotation.y).add(tree.position);
          const wq = new T.Quaternion().setFromAxisAngle(Y, tree.rotation.y).multiply(q);
          m4.compose(wp, wq, v3.set(s, s * 1.15, s));
          const top = Math.max(0, N.y) * 0.07; // 위쪽 잎은 햇빛을 받아 연두빛으로 밝게
          const col = base.clone().offsetHSL((rnd() - 0.5) * 0.025, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.09 + top);
          leaves.push([m4.clone(), col]);
          if ((b.pt.c === 'white' || b.pt.c === 'cream') && rnd() < (mobile ? 0.05 : 0.08)) { const fs = s * 0.62; wp.addScaledVector(v3.copy(N).applyAxisAngle(Y, tree.rotation.y), 0.02); m4.compose(wp, wq, v3.set(fs, fs, fs)); flowers.push(m4.clone()); }
        }
      }
      // 눈 · 코: 윤나는 검은 돌
      const hd = sp.parts[0].s, face = sp.face;
      for (const sx of [-1, 1]) {
        const ex = sx * 0.36 * hd[0], ey = 0.16, ez = hd[2] * Math.sqrt(Math.max(0, 1 - (ex / hd[0]) ** 2 - (ey / hd[1]) ** 2)) * face + 0.06;
        const eye = new T.Mesh(ball, stoneMat); eye.scale.setScalar(0.13); eye.position.set(ex, ey, ez); head.add(eye);
        const g1 = new T.Mesh(ball, glintMat); g1.scale.setScalar(0.034); g1.position.set(ex - 0.035, ey + 0.05, ez + 0.105); head.add(g1);
        const g2 = new T.Mesh(ball, glintMat); g2.scale.setScalar(0.016); g2.position.set(ex + 0.04, ey - 0.035, ez + 0.115); head.add(g2);
      }
      const np = sp.noseAt || (() => { const mz = sp.parts.find((pt, i) => i > 0 && pt.p && pt.p[2] > 0.7 && Math.abs(pt.p[0]) < 0.05) || sp.parts[0]; const p = mz.p || [0, -0.1, 0]; return [0, p[1] + mz.s[1] * 0.35, p[2] + mz.s[2] * 0.9]; })();
      const nose = new T.Mesh(ball, stoneMat); nose.scale.set(0.15, 0.1, 0.1); nose.position.set(...np); head.add(nose);
      const ng = new T.Mesh(ball, glintMat); ng.scale.set(0.04, 0.022, 0.02); ng.position.set(np[0] - 0.03, np[1] + 0.05, np[2] + 0.075); head.add(ng);
    }
    // 잎 한 묶음으로 그림 (그루마다 따로 그리지 않아 가벼움)
    const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), leafMat, leaves.length);
    leaves.forEach(([mm, col], i) => { im.setMatrixAt(i, mm); im.setColorAt(i, col); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    holder.add(im);
    if (flowers.length) { const fm = new T.InstancedMesh(new T.PlaneGeometry(1, 1), flowerMat, flowers.length); flowers.forEach((mm, i) => fm.setMatrixAt(i, mm)); fm.instanceMatrix.needsUpdate = true; holder.add(fm); }
    out.push({ holder, leaves: leaves.length });
  }
  return { trees: treeNo, leaves: out.reduce((s, o) => s + o.leaves, 0) };
}
