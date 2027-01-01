// 노을 언덕 동물 토피어리 나무 그래픽 업그레이드 (2027-01-01 대표 '노을언덕 나무도 비주얼 업데이트')
// 모델(sunset-animal-trees-v3.glb)은 그대로 두고 그리는 방식만 바꿈:
//  - 머리(잎): 납작한 풍선 느낌 → 벨벳처럼 보드라운 천(sheen) + 아래쪽 그늘 + 노을빛 테두리, 바람에 살랑
//  - 줄기: 탁한 보라 → 따뜻한 장밋빛 나무색, 뿌리 쪽 그늘
//  - 눈 · 코: 반짝이는 유리알 (clearcoat)
//  - 나무마다 발밑 그림자, 머리 속 반딧불 같은 빛 (해가 지면 또렷해짐), 살살 떨어지는 꽃잎
// 새 라이브러리 없음. 나무 자리는 줄기 모양에서 직접 찾음 (모델이 바뀌어도 따라감).

const CANOPY = /AT_(Cream|Pink|Lilac|Peach|Blush|Tongue)/;
const GLOSSY = /AT_(Eye|Nose)/;

export function upgradeSunsetTrees(T, groups, { mobile = false } = {}) {
  const uTime = { value: 0 }, uDusk = { value: 0 };
  const cache = new Map();

  const patch = (mat, kind) => {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime; sh.uniforms.uDusk = uDusk;
      sh.uniforms.uRim = { value: new T.Color(kind === 'bark' ? 0xffb38a : 0xffc9a8) };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vNw;\nvarying float vH;\nvarying vec3 vWp;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNw = normalize(mat3(modelMatrix) * objectNormal);')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
vH = transformed.y;
{ vec4 wp0 = modelMatrix * vec4(transformed, 1.0); vWp = wp0.xyz;
  float h = clamp((transformed.y - 1.5) / 3.2, 0.0, 1.0); h *= h;
  float ph = uTime * 1.05 + wp0.z * 0.22 + sign(wp0.x) * 1.7;
  transformed.x += sin(ph) * 0.07 * h;
  transformed.z += cos(ph * 0.83 + 0.6) * 0.05 * h;
  transformed.y += sin(ph * 1.3) * 0.015 * h; }`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float uDusk;
uniform vec3 uRim;
varying vec3 vNw;
varying float vH;
varying vec3 vWp;
float stHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float stNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(stHash(i), stHash(i + vec3(1,0,0)), f.x), mix(stHash(i + vec3(0,1,0)), stHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(stHash(i + vec3(0,0,1)), stHash(i + vec3(1,0,1)), f.x), mix(stHash(i + vec3(0,1,1)), stHash(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
        .replace('#include <color_fragment>', kind === 'bark'
          ? '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 2.0, vH)) * (0.88 + 0.2 * stNoise(vec3(vWp.x * 9.0, vWp.y * 1.6, vWp.z * 9.0)));'
          // 머리: 아래쪽은 분홍빛 그늘(솜사탕처럼 색이 깊어짐), 천 같은 잔결, 큰 덩어리 얼룩
          : '#include <color_fragment>\n{ float up = smoothstep(-0.75, 0.55, vNw.y); float low = smoothstep(1.85, 3.3, vH);\n  diffuseColor.rgb *= mix(vec3(0.62, 0.5, 0.62), vec3(1.0), up * 0.75 + low * 0.25);\n  diffuseColor.rgb *= 0.9 + 0.1 * stNoise(vWp * 2.2) + 0.05 * (stNoise(vWp * 26.0) - 0.5); }')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
  totalEmissiveRadiance += uRim * rimF * (${kind === 'bark' ? '0.14' : '0.5'} + 0.45 * uDusk); }`);
    };
    mat.customProgramCacheKey = () => 'sunsetTree_' + kind;
    mat.needsUpdate = true;
    return mat;
  };

  const upgrade = (m) => {
    if (cache.has(m)) return cache.get(m);
    const n = (m.name || '').replace(/\.\d+$/, '');
    let out = m;
    if (CANOPY.test(n) || /Acc$/.test(n)) {
      const c = m.color.clone();
      out = patch(new T.MeshPhysicalMaterial({
        name: n, color: c, roughness: 0.82, metalness: 0,
        sheen: 1, sheenRoughness: 0.38, sheenColor: c.clone().lerp(new T.Color(0xffb9cf), 0.6),
        emissive: c.clone(), emissiveIntensity: 0.06,
      }), 'leaf');
    } else if (/AT_Bark/.test(n)) {
      out = patch(new T.MeshStandardMaterial({ name: n, color: 0xa46e5a, roughness: 0.86, metalness: 0 }), 'bark');
    } else if (GLOSSY.test(n)) {
      out = patch(new T.MeshPhysicalMaterial({ name: n, color: m.color.clone(), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }), 'leaf');
    } else if (m.isMeshStandardMaterial) {
      out = patch(m, 'leaf'); // 볼 반짝이 등도 머리와 같이 살랑
    }
    out.fog = true;
    cache.set(m, out);
    return out;
  };

  // 발밑 그림자 · 빛 알갱이 · 꽃잎 그림
  const radial = (stops, size = 128) => {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [o, col] of stops) g.addColorStop(o, col);
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
  };
  const shadowTex = radial([[0, 'rgba(70,30,50,0.42)'], [0.55, 'rgba(70,30,50,0.2)'], [1, 'rgba(70,30,50,0)']]);
  const glowTex = radial([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,236,196,0.9)'], [0.5, 'rgba(255,190,140,0.25)'], [1, 'rgba(255,170,120,0)']], 64);
  const petalTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.translate(32, 32); x.rotate(0.5); x.fillStyle = '#ffd3e2';
    x.beginPath(); x.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,240,246,0.9)'; x.beginPath(); x.ellipse(-3, -5, 5, 10, 0, 0, Math.PI * 2); x.fill();
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
  })();
  const shadowGeo = new T.PlaneGeometry(3.6, 3.6), shadowMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  const LIGHTS = mobile ? 7 : 13, PETALS = mobile ? 3 : 5;
  const layers = [];
  for (const grp of groups) {
    if (!grp) continue;
    const barks = [];
    grp.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      o.material = Array.isArray(o.material) ? o.material.map(upgrade) : upgrade(o.material);
      if (/AT_Bark/.test(o.material.name || '')) barks.push(o);
    });
    // 나무 자리: 줄기 밑동 점들을 1.2m 안쪽끼리 묶음
    const trees = [], v = new T.Vector3();
    for (const b of barks) {
      b.updateMatrix();
      const p = b.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(b.matrix);
        if (v.y > 0.3) continue;
        let c = trees.find((q) => Math.hypot(q.x - v.x, q.z - v.z) < 1.2);
        if (!c) { c = { x: v.x, z: v.z, n: 0, sx: 0, sz: 0 }; trees.push(c); }
        c.n++; c.sx += v.x; c.sz += v.z; c.x = c.sx / c.n; c.z = c.sz / c.n;
      }
    }
    if (!trees.length) continue;
    for (const t of trees) {
      const s = new T.Mesh(shadowGeo, shadowMat); s.rotation.x = -Math.PI / 2; s.position.set(t.x, 0.04, t.z); s.renderOrder = -1; grp.add(s);
    }
    const rnd = (() => { let s = 7 + trees.length; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    // 머리 속 빛 알갱이
    const nL = trees.length * LIGHTS, lp = new Float32Array(nL * 3), lc = new Float32Array(nL * 3), lph = new Float32Array(nL);
    trees.forEach((t, ti) => {
      for (let k = 0; k < LIGHTS; k++) {
        const i = ti * LIGHTS + k, a = rnd() * Math.PI * 2, e = (rnd() - 0.35) * 1.2, r = 1.25 + rnd() * 0.45;
        lp.set([t.x + Math.cos(a) * Math.cos(e) * r, 3.15 + Math.sin(e) * r * 0.85, t.z + Math.sin(a) * Math.cos(e) * r], i * 3);
        lph[i] = rnd() * Math.PI * 2;
      }
    });
    const lGeo = new T.BufferGeometry(); lGeo.setAttribute('position', new T.BufferAttribute(lp, 3)); lGeo.setAttribute('color', new T.BufferAttribute(lc, 3));
    const lights = new T.Points(lGeo, new T.PointsMaterial({ map: glowTex, size: 0.32, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    lights.frustumCulled = false; grp.add(lights);
    // 떨어지는 꽃잎
    const nP = trees.length * PETALS, pp = new Float32Array(nP * 3), pv = [];
    const seed = (i, t, top) => { pp[i * 3] = t.x + (rnd() - 0.5) * 2.2; pp[i * 3 + 1] = top ? 2.2 + rnd() * 1.6 : 0.2 + rnd() * 3.6; pp[i * 3 + 2] = t.z + (rnd() - 0.5) * 2.2; };
    trees.forEach((t, ti) => { for (let k = 0; k < PETALS; k++) { const i = ti * PETALS + k; seed(i, t, false); pv.push({ t, sp: 0.28 + rnd() * 0.22, ph: rnd() * 6.28 }); } });
    const pGeo = new T.BufferGeometry(); pGeo.setAttribute('position', new T.BufferAttribute(pp, 3));
    const petals = new T.Points(pGeo, new T.PointsMaterial({ map: petalTex, size: 0.15, transparent: true, depthWrite: false, alphaTest: 0.05 }));
    petals.frustumCulled = false; grp.add(petals);
    layers.push({ n: trees.length, grp, lc, lph, lGeo, pp, pv, pGeo, seed, lights });
  }

  const warm = new T.Color(0xffd9a6), pink = new T.Color(0xffb0c8), tmp = new T.Color();
  return {
    count: layers.reduce((s, l) => s + l.n, 0),
    update(dt, t) {
      uTime.value = t;
      const d = uDusk.value, base = 0.45 + 0.55 * d;
      for (const L of layers) {
        if (!L.grp.visible || !L.grp.parent?.visible) continue;
        for (let i = 0; i < L.lph.length; i++) {
          const tw = 0.55 + 0.45 * Math.sin(t * (1.6 + (i % 5) * 0.35) + L.lph[i]);
          tmp.copy(i % 3 ? warm : pink).multiplyScalar(base * tw);
          L.lc[i * 3] = tmp.r; L.lc[i * 3 + 1] = tmp.g; L.lc[i * 3 + 2] = tmp.b;
        }
        L.lGeo.attributes.color.needsUpdate = true;
        L.lights.material.size = 0.3 + 0.16 * d;
        const p = L.pp;
        for (let i = 0; i < L.pv.length; i++) {
          const q = L.pv[i];
          p[i * 3 + 1] -= q.sp * dt;
          p[i * 3] += Math.sin(t * 1.4 + q.ph) * 0.22 * dt;
          p[i * 3 + 2] += Math.cos(t * 1.1 + q.ph) * 0.14 * dt;
          if (p[i * 3 + 1] < 0.06) L.seed(i, q.t, true);
        }
        L.pGeo.attributes.position.needsUpdate = true;
      }
    },
    dusk(k) { uDusk.value = k; },
  };
}
