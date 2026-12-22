// 실사 소품 (2026-12-22 태현님 요청: 가로등 · 벤치 같은 부실한 소품을 실사급으로)
// Poly Haven(CC0) 실사 모델을 3천 삼각형 이하로 줄이고 색 텍스처 하나만 256px WebP 로 남긴 glb(assets/props/*.glb, 종류당 GPU 약 0.35MB)를
// 종류마다 한 번만 받아 InstancedMesh 로 한꺼번에 놓음. 모델이 오기 전 · 못 받으면 원래 코드 모양이 그대로 보임.
// 원점 = 밑 가운데, +y 위, 앞(앉는 쪽) = +z.
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';

export const PROP_URL = {
  // 공원 벤치(미국 bench-park-v1 = Poly Haven modular_street_seating) 2.0m · 중국 찻상(chinese_tea_table) 높이 0.75m
  'bench-park': new URL('../assets/props/bench-park-v1.glb', import.meta.url).href,
  'tea-table-cn': new URL('../assets/props/tea-table-cn-v1.glb', import.meta.url).href,
  // 토분(planter_pot_clay) 높이 0.6m · 공원 가로등(미국 lamp-park-v1 = street_lamp_01) 높이 4.6m · 나무 상자 등(wooden_lantern_01) 높이 0.5m
  'pot-clay': new URL('../assets/props/pot-clay-v1.glb', import.meta.url).href,
  'lamp-park': new URL('../assets/props/lamp-park-v1.glb', import.meta.url).href,
  'lantern-wood': new URL('../assets/props/lantern-wood-v1.glb', import.meta.url).href,
};

const cache = {};
// 부품: [{ geometry, material }] (재질마다 1개, 3개 이하). 'light' 재질(유리 · 전구)은 따뜻하게 빛남
export function loadProp(T, kind) {
  const url = PROP_URL[kind];
  if (!url) return Promise.reject(new Error('unknown prop ' + kind));
  return cache[kind] || (cache[kind] = new GLTFLoader().loadAsync(url).then((g) => {
    g.scene.updateMatrixWorld(true);
    const parts = [];
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.name === 'light') { m.emissive = new T.Color(0xffd49a); m.emissiveIntensity = 1.6; m.color = new T.Color(0xfff2d8); }
      if (m.metalness > 0.75) m.metalness = 0.75;
      parts.push({ geometry: o.geometry.clone().applyMatrix4(o.matrixWorld), material: m });
    });
    if (!parts.length) throw new Error('empty prop ' + kind);
    return parts;
  }));
}

// list: [[x, y, z, ry, s]] (s 생략 = 1, 또는 [sx, sy, sz]). 돌려줌: 장면에 넣은 InstancedMesh 배열(실패 시 null)
export async function placeProps(T, parent, kind, list, { name = 'real-' + kind, shadow = true, onReady } = {}) {
  if (!list.length) return [];
  let parts;
  try { parts = await loadProp(T, kind); } catch (e) { console.warn('[real-props]', kind, e); return null; }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(0, 1, 0), out = [];
  for (const part of parts) {
    const im = new T.InstancedMesh(part.geometry, part.material, list.length);
    list.forEach(([x, y, z, ry = 0, sc = 1], i) => {
      p.set(x, y, z); q.setFromAxisAngle(up, ry);
      if (Array.isArray(sc)) s.set(sc[0], sc[1], sc[2]); else s.set(sc, sc, sc);
      im.setMatrixAt(i, m4.compose(p, q, s));
    });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
    im.castShadow = shadow; im.receiveShadow = true; im.name = name;
    parent.add(im); out.push(im);
  }
  if (onReady) onReady(out);
  return out;
}
