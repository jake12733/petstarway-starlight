// 안 움직이는 물체 합치기 (2026-12-24 렉 줄이기 4번)
// 같은 부모 · 같은 재질 · 40m 칸 안의 이름 없는(또는 이름이 같은) 메시를 한 덩어리로 묶어 그리기 횟수를 줄임.
// 움직이는 것은 빼려고 watch() 로 처음 모습을 적어 두고, 몇 초 뒤 merge() 때 위치 · 보임이 그대로인 것만 합침.
// shortcut: 합친 뒤에 코드가 그 물체 하나만 옮기거나 숨기면 안 됨. 그런 물체는 이름을 붙이거나 userData 를 달거나 skip 에 넣을 것.
import { Mesh, NormalBlending } from '../vendor/three.module.js';
import { mergeGeometries } from '../vendor/jsm/utils/BufferGeometryUtils.js';

const sig = (g) => Object.keys(g.attributes).sort().map((k) => k + g.attributes[k].itemSize + (g.attributes[k].isInterleavedBufferAttribute ? 'i' : '')).join(',') + (g.index ? '|x' : '|n') + Object.keys(g.morphAttributes).length;

function ok(o, skip) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.morphTargetInfluences || o.children.length || !o.visible) return false;
  const m = o.material;
  if (!m || Array.isArray(m) || m.isShaderMaterial || m.transparent || m.blending !== NormalBlending || !m.depthWrite || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return false;
  if (Object.keys(o.userData).length || o.onBeforeRender !== Mesh.prototype.onBeforeRender || o.onAfterRender !== Mesh.prototype.onAfterRender) return false;
  if (o.matrixWorld.determinant() < 0) return false; // (재질이 하나면 groups 는 그릴 때 안 씀) // 뒤집힌 물체는 면 방향이 바뀌어 뺌
  return !skip(o);
}

const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const ver = (g) => Object.values(g.attributes).reduce((s, a) => s + (a.version || 0), 0) + (g.index?.version || 0);

// 지금 모습(위치 · 모양 바뀜 횟수)을 적어 둠
export function watch(root, skip = () => false) {
  root.updateMatrixWorld(true);
  const snap = new Map();
  root.traverse((o) => { if (ok(o, skip) && shown(o)) snap.set(o, { e: o.matrixWorld.elements.slice(), v: ver(o.geometry) }); });
  return snap;
}

// 적어 둔 뒤로 움직이지도 모양이 바뀌지도 않은 것만 합침.
// into 를 주면 부모가 달라도 into 아래 한 덩어리로 합침(부모까지 안 움직인 것만 남으므로 안전). 돌려주는 값: 없어진 메시 수
export function merge(snap, cell = 40, into = null) {
  const B = new Map();
  if (into) into.updateWorldMatrix(true, false);
  const inv = into ? into.matrixWorld.clone().invert() : null;
  for (const [o, s] of snap) {
    if (o.parent) o.updateWorldMatrix(true, false);
    if (!o.parent || !shown(o) || ver(o.geometry) !== s.v || !o.matrixWorld.elements.every((v, i) => Math.abs(v - s.e[i]) < 1e-6)) continue;
    const p = o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere), w = p.center.clone().applyMatrix4(o.matrixWorld);
    const k = [into ? 'in' : o.parent.uuid, o.material.uuid, sig(o.geometry), o.castShadow, o.receiveShadow, o.renderOrder, o.frustumCulled, o.layers.mask, Math.floor(w.x / cell), Math.floor(w.z / cell)].join('|');
    (B.get(k) || B.set(k, []).get(k)).push(o);
  }
  let gone = 0;
  for (const list of B.values()) {
    if (list.length < 2) continue;
    let g = null;
    try { g = mergeGeometries(list.map((o) => { o.updateMatrix(); const c = o.geometry.clone().applyMatrix4(inv ? inv.clone().multiply(o.matrixWorld) : o.matrix); c.clearGroups(); return c; })); } catch (e) { g = null; }
    if (!g) continue;
    const f = list[0], m = new Mesh(g, f.material);
    m.name = list.every((o) => o.name === f.name) ? f.name : '';
    m.castShadow = f.castShadow; m.receiveShadow = f.receiveShadow; m.renderOrder = f.renderOrder; m.frustumCulled = f.frustumCulled; m.layers.mask = f.layers.mask;
    m.userData.merged = list.length;
    (into || f.parent).add(m);
    for (const o of list) { o.parent.remove(o); }
    gone += list.length - 1;
  }
  return { gone };
}

export const mergeStatic = { watch, merge };

if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const T = await import('../vendor/three.module.js');
  const S = new T.Scene(), G = new T.Group(), mat = new T.MeshStandardMaterial(), box = new T.BoxGeometry(1, 1, 1);
  S.add(G);
  for (let i = 0; i < 5; i++) { const b = new T.Mesh(box, mat); b.position.set(i * 2, 0, 0); G.add(b); }
  const mover = new T.Mesh(box, mat); mover.position.set(1, 1, 1); G.add(mover);
  const named = new T.Mesh(box, mat); named.userData.action = 'exit'; G.add(named);
  const flip = new T.Mesh(box, mat); flip.scale.x = -1; G.add(flip);
  const far = new T.Mesh(box, mat); far.position.set(500, 0, 0); G.add(far);
  const snap = watch(S);
  mover.position.x = 3; // 움직인 것은 빠져야 함
  const { gone } = merge(snap);
  const n = G.children.length, mm = G.children.find((o) => o.userData.merged);
  console.assert(gone === 4, 'gone ' + gone);
  console.assert(n === 5, 'children ' + n); // 합친 1 + 움직인 1 + userData 1 + 뒤집힌 1 + 먼 칸 1
  console.assert(mm && mm.userData.merged === 5 && mm.geometry.attributes.position.count === 24 * 5, 'merged');
  mm.geometry.computeBoundingBox(); console.assert(Math.abs(mm.geometry.boundingBox.max.x - 8.5) < 1e-6, 'world place');
  // 부모를 넘어 합치기 + 모양이 바뀐 것(깃발처럼) 빼기 + 숨은 부모 빼기
  const S2 = new T.Scene(), parts = [];
  for (let i = 0; i < 3; i++) { const g = new T.Group(); g.position.set(i * 3, 0, 5); g.rotation.y = i; S2.add(g); const b = new T.Mesh(box, mat); b.position.y = 1; g.add(b); parts.push(b); }
  const flag = new T.Mesh(new T.BoxGeometry(1, 1, 1), mat); S2.add(flag);
  const hid = new T.Group(); hid.visible = false; hid.add(new T.Mesh(box, mat)); S2.add(hid);
  const sn2 = watch(S2); console.assert(sn2.size === 4, 'hidden parent skipped ' + sn2.size);
  flag.geometry.attributes.position.needsUpdate = true; // 모양이 바뀜
  const want = new T.Box3(); parts.forEach((b) => want.expandByObject(b));
  const r2 = merge(sn2, 40, S2), mm2 = S2.children.find((o) => o.userData.merged);
  console.assert(r2.gone === 2 && mm2?.userData.merged === 3 && flag.parent === S2, 'cross ' + r2.gone);
  mm2.geometry.computeBoundingBox();
  console.assert(mm2.geometry.boundingBox.min.distanceTo(want.min) < 1e-5 && mm2.geometry.boundingBox.max.distanceTo(want.max) < 1e-5, 'cross place');
  console.log('selftest ok', gone, n, r2.gone);
}
