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
  }).catch((e) => { delete cache[kind]; throw e; }));
}

// 강변 난간(2026-12-22): 네모 상자 기둥 + 각진 난간대 → 돌려 깎은 둥근 기둥(받침 · 띠 · 꼭지) + 둥근 난간대 2줄. 텍스처 0, 그리기 2~3
// style 'iron' = 검은 주철(공 꼭지), 'wood' = 나무 기둥 + 청동 기보시(양파 모양 꼭지)
export function railing(T, parent, { x0, x1, z, step, h = 1.05, style = 'iron', name = 'real-railing' }) {
  const V = (r, y) => new T.Vector2(r, y), out = [];
  const iron = new T.MeshStandardMaterial({ color: 0x1c1d21, metalness: 0.6, roughness: 0.42 });
  const wood = new T.MeshStandardMaterial({ color: 0x5e3f2a, metalness: 0, roughness: 0.82 });
  const bronze = new T.MeshStandardMaterial({ color: 0x8a6d3a, metalness: 0.7, roughness: 0.38 });
  const body = style === 'wood' ? wood : iron;
  const post = style === 'wood'
    ? new T.LatheGeometry([V(0, 0), V(0.085, 0), V(0.085, 0.05), V(0.068, 0.07), V(0.065, h - 0.06), V(0.072, h - 0.05), V(0.072, h - 0.02), V(0, h - 0.02)], 10)
    : new T.LatheGeometry([V(0, 0), V(0.06, 0), V(0.06, 0.05), V(0.03, 0.08), V(0.022, 0.12), V(0.022, h * 0.45), V(0.034, h * 0.47), V(0.034, h * 0.5), V(0.022, h * 0.52), V(0.022, h - 0.04), V(0.032, h - 0.02), V(0.032, h)], 10);
  const cap = style === 'wood'
    ? new T.LatheGeometry([V(0, h - 0.02), V(0.05, h - 0.02), V(0.07, h + 0.03), V(0.06, h + 0.08), V(0.03, h + 0.12), V(0.008, h + 0.17), V(0, h + 0.18)], 10)
    : new T.LatheGeometry(Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i / 6) * Math.PI; return V(Math.max(0, Math.cos(a) * 0.042), h + 0.04 + Math.sin(a) * 0.042); }), 10);
  const xs = []; for (let x = x0; x <= x1 + 1e-6; x += step) xs.push(x);
  const m4 = new T.Matrix4();
  for (const [g, mat] of style === 'wood' ? [[post, wood], [cap, bronze]] : [[post, iron], [cap, iron]]) {
    const im = new T.InstancedMesh(g, mat, xs.length);
    xs.forEach((x, i) => im.setMatrixAt(i, m4.makeTranslation(x, 0, z)));
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = name; parent.add(im); out.push(im);
  }
  // 난간대 2줄(위 · 가운데), 하나의 메시
  const L = x1 - x0, rails = [[style === 'wood' ? 0.05 : 0.026, h - (style === 'wood' ? 0.07 : 0.03)], [style === 'wood' ? 0.035 : 0.016, h * 0.5]];
  const parts = rails.map(([r, y]) => { const c = new T.CylinderGeometry(r, r, L, 12, 1, true); c.rotateZ(Math.PI / 2); c.translate((x0 + x1) / 2, y, z); return c; });
  const pos = [], nor = []; for (const c of parts) { const n = c.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); rg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  const rm = new T.Mesh(rg, body); rm.castShadow = true; rm.receiveShadow = true; rm.name = name; parent.add(rm); out.push(rm);
  return out;
}

// list: [[x, y, z, ry, s]] (s 생략 = 1, 또는 [sx, sy, sz]). 돌려줌: 장면에 넣은 InstancedMesh 배열(실패 시 null)
export async function placeProps(T, parent, kind, list, { name = 'real-' + kind, shadow = true, onReady } = {}) {
  if (!list.length) return [];
  let parts;
  try { parts = await loadProp(T, kind); } catch (e) { console.warn('[real-props]', kind, e); return null; }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(0, 1, 0), out = [];
  for (const part of parts) {
    const im = new T.InstancedMesh(part.geometry, part.material.clone(), list.length); // (2026-12-25 메모리) 재질은 놓을 때마다 복사: 테마가 장면 재질에 셰이더 고침(onBeforeCompile)을 달면 보관함의 원본이 그 테마 전체를 붙잡아 떠난 뒤에도 안 풀리던 것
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
