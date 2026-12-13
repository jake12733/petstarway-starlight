/**
 * PetStarway 공통 초·불꽃 키트 (2026-12-14 "초 퀄리티 전체적으로" 작업)
 * - 불꽃: 위아래 축이 고정된 원통 빌보드 + 절차 셰이더(눈물 모양, 아래 푸른 띠 → 흰노랑 심 → 주황 바깥 → 위로 투명)
 *   깜빡임·휘청임·가끔 길게 늘어남은 모두 셰이더 시간 하나(uT)로 처리 (개체마다 위상은 위치 해시)
 * - 글로우: 불꽃 둘레의 아주 작은 부드러운 빛 (가장자리가 보이지 않는 가우시안), 불꽃과 같이 떨림
 * - 빛 웅덩이: 받침/선반 위에 살짝 띄운 가산 방사형 데칼 (polygonOffset), 불꽃과 같이 떨림
 * - 초 몸체: 녹아 파인 윗면 + 고인 촛농 + 흘러내린 촛농 줄 + 그을린 심지 (한 지오메트리, 정점색)
 *   왁스 재질은 윗부분이 불빛에 비치는 emissive 그라데이션 (기존 MeshStandardMaterial에 덧붙임)
 * 텍스처 없음(전부 절차 셰이더), 실제 라이트는 만들지 않음.
 */

const U = { uT: { value: 0 } };
const tickTime = () => { U.uT.value = performance.now() / 1000; };
const kits = new WeakMap();

// 위치(x,z) 해시 → 개체마다 다른 위상 (같은 초의 불꽃·글로우·웅덩이·왁스는 x,z가 같으므로 같이 떨림)
const PHASE = `
float ckPhase(vec3 c){ return fract(sin(dot(floor(c.xz * 400.0) + 0.5, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831; }
float ckFlick(float t, float ph){
  float f = 0.93 + 0.045 * sin(t * 9.3 + ph) + 0.03 * sin(t * 23.1 + ph * 1.7) + 0.02 * sin(t * 41.0 + ph * 2.9);
  f += 0.09 * smoothstep(0.82, 1.0, sin(t * 0.61 + ph * 3.1)) * (0.6 + 0.4 * sin(t * 5.0 + ph)); // 가끔 길게 늘어남
  return f;
}
`;
const INST = `
#ifdef USE_INSTANCING
  mat4 ckM = modelMatrix * instanceMatrix;
#else
  mat4 ckM = modelMatrix;
#endif
`;

export function candleKit(T) {
  if (kits.has(T)) return kits.get(T);

  // ---------- 불꽃 ----------
  const flameGeo = new T.PlaneGeometry(1, 1, 1, 5).translate(0, 0.5, 0); // 밑변 y=0(심지 끝), 폭·높이 1 → 인스턴스 스케일 (폭, 높이)
  const flameMat = new T.ShaderMaterial({
    uniforms: { uT: U.uT, uGain: { value: 1.0 } },
    vertexShader: `uniform float uT; varying vec2 vUv; varying float vFl;
${PHASE}
void main(){
  vUv = uv;
${INST}
  vec3 c = (ckM * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float sx = length(ckM[0].xyz), sy = length(ckM[1].xyz);
  vec3 up = normalize(ckM[1].xyz);
  float ph = ckPhase(c), t = uT, fl = ckFlick(t, ph);
  vFl = fl;
  vec3 toCam = cameraPosition - c; toCam -= up * dot(toCam, up);
  vec3 right = normalize(cross(up, normalize(toCam + vec3(1e-5, 0.0, 1e-5))));
  vec3 fwd = cross(right, up);
  float h = position.y;
  float lean = (0.10 * sin(t * 2.3 + ph) + 0.05 * sin(t * 6.1 + ph * 1.3)) * h * h;   // 좌우 휘청
  float lean2 = 0.06 * sin(t * 1.7 + ph * 2.1) * h * h;                              // 앞뒤 휘청
  float wob = 1.0 + 0.07 * sin(t * 13.0 + ph * 0.7) - 0.05 * (fl - 0.93);
  vec3 wp = c + right * (position.x * sx * wob + lean * sx * 1.6) + fwd * lean2 * sx + up * (h * sy * fl);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,
    fragmentShader: `uniform float uGain; varying vec2 vUv; varying float vFl;
void main(){
  float y = vUv.y, x = abs(vUv.x - 0.5);
  // 눈물 모양: 아래는 둥근 반원, 위로 갈수록 가늘어져 끝이 뾰족
  float b = 0.24;
  float w = y < b ? 0.40 * sqrt(max(0.0, 1.0 - pow((b - y) / b, 2.0))) : 0.40 * pow(max(0.0, 1.0 - (y - b) / (1.0 - b)), 1.35);
  float n = x / max(w, 1e-3);
  if (n > 1.0 || y < 0.003) discard;
  float edge = 1.0 - smoothstep(0.45, 1.0, n);                 // 부드러운 알파 가장자리
  float top = 1.0 - smoothstep(0.55, 1.0, y);                   // 위로 갈수록 투명
  float core = (1.0 - smoothstep(0.10, 0.62, n)) * smoothstep(0.06, 0.22, y) * (1.0 - smoothstep(0.30, 0.70, y));
  float blue = (1.0 - smoothstep(0.02, 0.14, y)) * smoothstep(0.15, 0.85, n);
  vec3 outer = vec3(1.0, 0.46, 0.10), mid = vec3(1.0, 0.78, 0.36), hot = vec3(1.0, 0.97, 0.86);
  vec3 col = mix(outer, mid, 1.0 - smoothstep(0.25, 0.95, n));
  col = mix(col, hot, core);
  col = mix(col, vec3(0.30, 0.45, 1.0), blue * 0.85);
  float a = edge * mix(top, 1.0, core * 0.6) * (0.55 + 0.45 * (1.0 - blue)) * (0.85 + 0.15 * vFl);
  gl_FragColor = vec4(col * uGain * (0.8 + 0.35 * vFl), a);
}`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
  });
  flameMat.name = 'Candle flame (procedural)';
  flameMat.onBeforeRender = tickTime;

  // ---------- 작은 글로우 (불꽃 둘레, 가장자리 안 보이게) ----------
  const glowGeo = new T.PlaneGeometry(1, 1);
  const glowMat = new T.ShaderMaterial({
    uniforms: { uT: U.uT, uGain: { value: 0.32 } },
    vertexShader: `uniform float uT; varying vec2 vUv; varying float vFl;
${PHASE}
void main(){
  vUv = uv;
${INST}
  vec3 c = (ckM * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float s = length(ckM[0].xyz);
  vFl = ckFlick(uT, ckPhase(c));
  vec4 mv = viewMatrix * vec4(c, 1.0);
  mv.xy += position.xy * s * (0.94 + 0.10 * vFl);
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform float uGain; varying vec2 vUv; varying float vFl;
void main(){
  float r = length(vUv - 0.5) * 2.0;
  if (r > 1.0) discard;
  float g = exp(-r * r * 5.5) - 0.0041;      // r=1에서 0 → 원판 가장자리가 보이지 않음
  float hot = exp(-r * r * 40.0);
  vec3 col = mix(vec3(1.0, 0.58, 0.22), vec3(1.0, 0.86, 0.6), hot);
  gl_FragColor = vec4(col, max(g, 0.0) * uGain * (0.75 + 0.3 * vFl));
}`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  glowMat.name = 'Candle soft glow';
  glowMat.onBeforeRender = tickTime;

  // ---------- 빛 웅덩이 데칼 (원판/평면 지오메트리의 uv 사용, 평면은 XY → 놓을 때 -90° X 회전) ----------
  const poolGeo = new T.CircleGeometry(0.5, 24);
  const poolMat = new T.ShaderMaterial({
    uniforms: { uT: U.uT, uGain: { value: 0.22 }, uColor: { value: new T.Color(1.0, 0.62, 0.30) } },
    vertexShader: `uniform float uT; varying vec2 vUv; varying float vFl;
${PHASE}
void main(){
  vUv = uv;
${INST}
  vec3 c = (ckM * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vFl = ckFlick(uT, ckPhase(c));
  gl_Position = projectionMatrix * viewMatrix * ckM * vec4(position, 1.0);
}`,
    fragmentShader: `uniform float uGain; uniform vec3 uColor; varying vec2 vUv; varying float vFl;
void main(){
  float r = length(vUv - 0.5) * 2.0;
  float g = pow(max(0.0, 1.0 - r), 2.2);
  gl_FragColor = vec4(uColor, g * uGain * (0.7 + 0.45 * vFl));
}`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
  poolMat.name = 'Candle light pool decal';
  poolMat.onBeforeRender = tickTime;

  // ---------- 초 몸체 지오메트리 ----------
  function rnd(seed) { let s = (seed * 9301 + 49297) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  const pushGeo = (acc, g, m, color, hFn, rN = 1) => {
    const q = g.index ? g.toNonIndexed() : g; const nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < q.attributes.position.count; i++) {
      v.fromBufferAttribute(q.attributes.position, i).applyMatrix4(m); n.fromBufferAttribute(q.attributes.normal, i).applyMatrix3(nm).normalize();
      acc.p.push(v.x, v.y, v.z); acc.n.push(n.x, n.y, n.z); acc.uv.push(q.attributes.uv ? q.attributes.uv.getX(i) : 0, q.attributes.uv ? q.attributes.uv.getY(i) : 0);
      acc.c.push(color.r, color.g, color.b); acc.h.push(hFn(v)); acc.rr.push(Math.min(1.2, Math.hypot(v.x, v.z) / rN));
    }
    if (q !== g) q.dispose(); g.dispose();
  };
  /**
   * r·h: 반지름·높이(m), 바닥 y=0. melt: 윗면이 파인 깊이(h 비율). drips: 흘러내린 촛농 줄 수. low: 낮은 폴리(멀리/작은 초).
   * wick: 심지 높이(m). 속성 aH = 높이/h (심지는 >1) → 왁스 emissive 그라데이션용.
   */
  function candleGeometry({ r = 0.025, h = 0.08, seed = 1, melt = 0.07, drips = 2, low = false, wick = null, tea = false } = {}) {
    const R = rnd(seed), seg = low ? 10 : 22, acc = { p: [], n: [], uv: [], c: [], h: [], rr: [] };
    const wax = new T.Color(1, 1, 1), soot = new T.Color(0.035, 0.028, 0.024), ember = new T.Color(0.32, 0.09, 0.03);
    const dip = h * melt, lip = r * (tea ? 0.92 : 0.86);
    // 옆면 + 녹아 둥글어진 어깨 + 안쪽으로 파인 윗면 + 고인 촛농(가운데 살짝 평평)
    const prof = tea
      ? [[0, 0], [r, 0], [r, h * 0.98], [r * 0.96, h], [lip, h - dip * 0.4], [r * 0.45, h - dip * 0.9], [0, h - dip]]
      : (low
        ? [[0, 0], [r, 0], [r, h * 0.93], [r * 0.95, h], [lip, h - dip * 0.5], [0, h - dip]]
        : [[0, 0], [r * 1.01, 0], [r, h * 0.35], [r * 0.995, h * 0.8], [r, h * 0.94], [r * 0.975, h * 0.985], [r * 0.93, h], [lip, h - dip * 0.35], [r * 0.6, h - dip * 0.85], [r * 0.25, h - dip], [0, h - dip * 0.98]]);
    const lathe = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), seg);
    // 윗 가장자리를 개체마다 조금씩 울퉁불퉁하게 (녹은 정도 다르게)
    const pa = lathe.attributes.position, ph1 = R() * 6.28, ph2 = R() * 6.28, amp = h * (tea ? 0.01 : 0.05);
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); if (y > h * 0.9) { const a = Math.atan2(z, x), k = (y - h * 0.9) / (h * 0.1); pa.setY(i, y - amp * k * (0.5 + 0.5 * Math.sin(a * 2 + ph1)) * (0.6 + 0.4 * Math.sin(a * 5 + ph2))); } }
    lathe.computeVertexNormals();
    pushGeo(acc, lathe, new T.Matrix4(), wax, (v) => v.y / h, r);
    // 흘러내린 촛농 줄 (어깨에서 아래로, 끝이 둥글게 맺힘)
    if (!tea) for (let d = 0; d < drips; d++) {
      const a = R() * 6.28, len = h * (0.18 + R() * 0.35), wd = r * (0.13 + R() * 0.08);
      const g = new T.CapsuleGeometry(1, 1, low ? 2 : 3, low ? 5 : 7);
      const m = new T.Matrix4().compose(new T.Vector3(Math.cos(a) * r * 0.97, h - len * 0.5 - h * 0.03, Math.sin(a) * r * 0.97), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -a), new T.Vector3(wd * 0.55, len * 0.33, wd));
      pushGeo(acc, g, m, wax, (v) => v.y / h, r);
      const blob = new T.SphereGeometry(1, low ? 5 : 7, low ? 4 : 5);
      pushGeo(acc, blob, new T.Matrix4().compose(new T.Vector3(Math.cos(a) * r * 0.99, h - len - h * 0.02, Math.sin(a) * r * 0.99), new T.Quaternion(), new T.Vector3(wd * 0.8, wd * 0.9, wd * 0.9)), wax, (v) => v.y / h, r);
    }
    // 그을린 심지 (살짝 휘고, 끝은 붉게 탄 색)
    const wh = wick ?? h * 0.16, wr = Math.max(0.0009, r * 0.055), wb = h - dip;
    const wg = new T.CylinderGeometry(wr * 0.75, wr, wh, low ? 4 : 6, 2, true).translate(0, wh / 2, 0);
    const wpa = wg.attributes.position; for (let i = 0; i < wpa.count; i++) { const y = wpa.getY(i); wpa.setX(i, wpa.getX(i) + Math.pow(y / wh, 2) * wr * 2.2); }
    wg.computeVertexNormals();
    const wm = new T.Matrix4().makeTranslation(0, wb - wh * 0.15, 0);
    const before = acc.p.length / 3;
    pushGeo(acc, wg, wm, soot, () => 1.2, r);
    for (let i = before; i < acc.p.length / 3; i++) if (acc.p[i * 3 + 1] > wb + wh * 0.72) { acc.c[i * 3] = ember.r; acc.c[i * 3 + 1] = ember.g; acc.c[i * 3 + 2] = ember.b; }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(acc.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(acc.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(acc.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(acc.c, 3));
    g.setAttribute('aH', new T.Float32BufferAttribute(acc.h, 1)); g.setAttribute('aR', new T.Float32BufferAttribute(acc.rr, 1));
    g.userData.wickTop = wb - wh * 0.15 + wh; // 불꽃 밑변 높이
    g.computeBoundingSphere();
    return g;
  }

  /** 기존 왁스 재질에 덧붙임: 정점색(심지 검게) + 윗부분이 불빛에 비치는 emissive 그라데이션(불꽃과 같이 떨림) + 고인 촛농 반짝임 */
  function patchWax(m, { glow = 0.55, tint = 0xffa860 } = {}) {
    m.vertexColors = true;
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
    const tc = new T.Color(tint);
    m.onBeforeCompile = (s, r) => {
      prev?.call(m, s, r);
      s.uniforms.uT = U.uT; s.uniforms.uWaxGlow = { value: glow }; s.uniforms.uWaxTint = { value: tc };
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aH; attribute float aR; varying float vH; varying float vR; varying float vFlW; uniform float uT;\n${PHASE}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvH = aH; vR = aR;\n{\n${INST.replace('mat4 ckM = modelMatrix * instanceMatrix;', 'mat4 ckM = modelMatrix * instanceMatrix;').replace(/ckM/g, 'ckW')}\n vFlW = ckFlick(uT, ckPhase((ckW * vec4(0.0,0.0,0.0,1.0)).xyz)); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; varying float vR; varying float vFlW; uniform float uWaxGlow; uniform vec3 uWaxTint;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float isWax = step(vH, 1.05);
  // 윗부분 겉껍질이 불빛에 비치는 느낌(반투명) + 심지 둘레 고인 촛농이 주황으로 밝음, 심지 쪽으로 갈수록 강함
  float shell = smoothstep(0.55, 1.0, vH) * smoothstep(0.75, 1.0, vR);
  float pool = smoothstep(0.86, 0.99, vH) * (1.0 - smoothstep(0.05, 0.85, vR));
  diffuseColor.rgb *= mix(1.0, 0.8, pool * isWax);
  totalEmissiveRadiance += uWaxTint * uWaxGlow * isWax * (shell * shell * 0.6 + pool * 0.95) * (0.78 + 0.3 * vFlW); }`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ // 바로 위 촛불 라이트가 너무 가까워 윗면·심지가 하얗게 타는 것 방지 (윗면은 불꽃 밑그림자 속이라 실제로도 어둡게 보임)
  float topK = smoothstep(0.8, 1.0, vH); vec3 capD = diffuseColor.rgb * mix(0.16, 0.06, step(1.05, vH));
  reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, min(reflectedLight.directDiffuse, capD), topK);
  reflectedLight.indirectDiffuse *= mix(1.0, 0.72, topK);
  reflectedLight.directSpecular = mix(reflectedLight.directSpecular, min(reflectedLight.directSpecular, vec3(mix(0.06, 0.008, step(1.05, vH)))), topK); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.18, smoothstep(0.93, 1.0, vH) * step(vH, 1.05));');
    };
    m.customProgramCacheKey = () => prevKey() + '|ck-wax-6';
    m.onBeforeRender = tickTime;
    m.needsUpdate = true;
    return m;
  }

  /** 단일 초(봉안 자리 상세 등): Group(body, flame, glow, pool). pool은 받침 윗면(y=0)에 깔림 */
  function makeCandle({ r = 0.025, h = 0.078, seed = 3, color = 0xfff6e6, waxMaterial = null, flameH = 0.03, flameW = 0.016, glowSize = 0.07, poolR = 0.11, poolGain = 0.2, drips = 2, melt = 0.08, tea = false, cup = null } = {}) {
    const g = new T.Group(); g.name = 'Realistic candle';
    const geo = candleGeometry({ r, h, seed, drips, melt, tea });
    const mat = waxMaterial || patchWax(new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0 }));
    const body = new T.Mesh(geo, mat); body.castShadow = true; body.receiveShadow = true; body.name = 'Candle wax body'; g.add(body);
    const top = geo.userData.wickTop;
    // 단일 초는 복제본 사용 (봉안 자리 상세 등이 닫힐 때 dispose해도 공유 키트는 안전)
    const own = (m) => { const c = m.clone(); c.uniforms.uT = U.uT; c.onBeforeRender = tickTime; return c; };
    const flame = new T.Mesh(flameGeo.clone(), own(flameMat)); flame.scale.set(flameW, flameH, flameW); flame.position.y = top - flameH * 0.04; flame.renderOrder = 3; flame.name = 'Candle flame'; flame.frustumCulled = false; g.add(flame);
    const glow = new T.Mesh(glowGeo.clone(), own(glowMat)); glow.scale.setScalar(glowSize); glow.position.y = top + flameH * 0.32; glow.renderOrder = 2; glow.name = 'Candle glow'; glow.frustumCulled = false; g.add(glow);
    let pool = null;
    if (poolR > 0) { pool = new T.Mesh(poolGeo.clone(), own(poolMat)); pool.material.uniforms.uGain.value = poolGain; pool.rotation.x = -Math.PI / 2; pool.scale.setScalar(poolR * 2); pool.position.y = 0.0015; pool.renderOrder = 1; pool.name = 'Candle light pool'; g.add(pool); }
    g.userData.candle = { body, flame, glow, pool, top };
    return g;
  }

  const kit = { U, flameGeo, flameMat, glowGeo, glowMat, poolGeo, poolMat, candleGeometry, patchWax, makeCandle, tick: tickTime };
  kits.set(T, kit);
  return kit;
}
