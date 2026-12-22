// 테마 공용 체험 키트 · exp-kit.js (2026-12-21)
// 김민찬 대표 지시(12-21): 테마마다 추모 공간 사이사이에 '다시 찾아오고 싶게 만드는' 특별한 체험을 둔다.
// 이 파일은 모든 테마가 같이 쓰는 뼈대이고, 테마 파일(japan-exp.js 등)은 나라별 모양 · 글 · 모델 · 자리만 넣는다.
// 사이트 저장소 밖에서 만든 독립 파일이다(저장소에 넣고 잇는 일은 펫스타웨이 작업창 담당).
//   createHerd           동물 무리: 걷기 · 풀 뜯기. 누르면 사람 쪽으로 와서 고개 숙여 인사하고 먹이를 먹음. 하루 먹이 수가 정해져 있어 내일 또 오게 됨
//   createFloatLanterns  물 위 등불: 받침대를 누르면 이름을 적은 내 등불이 물길을 따라 흐름. 내 등불은 하루 동안 다시 와도 떠 있음
//   createWishRack       소원 걸이: 누르면 짧은 글을 적어 걸음(하루 1장). 내 것은 최근 12장까지 계속 걸려 있음
//   createBell           큰 종: 누르면 당목을 당겼다 놓아 종을 침(소리 · 퍼지는 빛 고리). 하루 처음 칠 때 예절 안내
// 공통 규칙
//   · three.js 는 인자 T 로 받음(import 없음). 점광원 없음(셰이더 다시 만들기 없음). 반복되는 것은 InstancedMesh.
//   · 움직이는 것(동물 · 등불 · 당목 · 종)은 그림자를 드리우지 않음: 사이트 그림자 맵은 멈춰 있어서(autoUpdate=false) 옛 자리에 그림자가 남는다.
//     동물은 바닥에 둥근 그림자를 따로 그림. 멈춰 있는 것(걸이 · 종루 · 받침대)은 그림자를 드리우고, 다 만들거나 모델을 받으면 refreshShadow() 를 부름.
//   · 반환: { group, update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], dispose() }. pickables 의 mesh 는 group 이라 recursive 로 맞추면 됨.
//     onPick 은 처리했으면 true. 거리 제한(예: 30m)은 테마의 pick() 에서 하던 대로.
//   · 글: 사이트 언어 순서 [ko, en, ja, zh-CN, zh-TW, es, fr, de, vi] 배열. 빈 칸은 영어 → 한국어로 대신 보여 줌.
//   · 기록은 이 기기(localStorage)에만 남김. 서버 저장 · 다른 사람과 나눠 보기는 아직 없음(나눠 보려면 글 검수 · 신고가 먼저 필요).

// ---------- 작은 도우미 ----------
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function load(k, def) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? def : v; } catch { return def; } }
export function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 못 해도 체험은 됨 */ } }
export const pickLang = (arr, li) => (arr ? arr[li] || arr[1] || arr[0] || '' : '');
export const fill = (s, o = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ''));
export const langFn = (langIdx) => () => (typeof langIdx === 'function' ? langIdx() : langIdx) || 0;
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const ang = (a) => a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2)); // -π..π
export const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
// 오늘 몇 번 했는지 (날짜가 바뀌면 0)
export function daily(key) {
  return {
    get n() { const o = load(key, {}); return o.d === today() ? o.n || 0 : 0; },
    add() { const n = this.n + 1; save(key, { d: today(), n }); return n; },
  };
}
export function canvasTex(T, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function radialTex(T, rgb, a0 = 1, a1 = 0.45) {
  return canvasTex(T, 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, `rgba(${rgb},${a0})`); r.addColorStop(0.35, `rgba(${rgb},${a1})`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, w, h); });
}
export function disposeTree(o) {
  o.traverse((n) => {
    if (n.geometry) n.geometry.dispose();
    for (const m of n.material ? [].concat(n.material) : []) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }
    if (n.isInstancedMesh) n.dispose();
  });
}
export const noPick = (m) => { m.raycast = () => {}; return m; }; // 장식(그림자 · 빛 번짐)은 누르기 판정에서 뺌
export const sayer = (notify) => (s) => { if (s) notify(s); };
// 색인 있는 도형 여러 개를 이어 붙이고 재질 칸(group)을 차례로 매김 (position · normal · uv)
function joinGroups(T, geos) {
  const pos = [], nor = [], uv = [], idx = [], out = new T.BufferGeometry(); let base = 0, start = 0;
  geos.forEach((g, k) => {
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array);
    const ix = g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i);
    idx.push(...ix.map((i) => i + base)); out.addGroup(start, ix.length, k); start += ix.length; base += g.attributes.position.count; g.dispose();
  });
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); out.setIndex(idx);
  out.computeBoundingSphere(); return out;
}
// 짧은 글 받기: 테마가 준 ask(질문, 기본값) → Promise<string|null>. 없으면 브라우저 prompt. null = 취소
export async function askText(ask, q, def, max) {
  let s;
  try { s = ask ? await ask(q, def || '') : typeof prompt === 'function' ? prompt(q, def || '') : def || ''; } catch { s = null; }
  if (s == null) return null;
  s = String(s).replace(/[\u0000-\u001f\u007f<>&"'`]/g, ' ').replace(/\s+/g, ' ').trim(); // 알림창이 innerHTML 이어도 안전하게
  return Array.from(s).slice(0, max).join('');
}
// 캔버스 글 줄 나누기 (한글은 글자 단위)
export function wrapLines(g, text, maxW, maxLines) {
  const out = []; let cur = '';
  for (const ch of Array.from(text)) { const t = cur + ch; if (g.measureText(t).width > maxW && cur) { out.push(cur.trim()); cur = ch; } else cur = t; }
  if (cur.trim()) out.push(cur.trim());
  if (out.length > maxLines) { out.length = maxLines; out[maxLines - 1] = out[maxLines - 1].replace(/.$/u, '…'); }
  return out;
}
export function woodGrain(g, w, h, base = '#c99a62', seed = 3) {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(90,55,25,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 8, w * 0.7, y + (r() - 0.5) * 8, w, y + (r() - 0.5) * 6); g.stroke(); }
}
export function pawPrint(g, cx, cy, s, color) {
  g.fillStyle = color; g.beginPath(); g.ellipse(cx, cy + s * 0.25, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); g.fill();
  for (const [dx, dy] of [[-0.42, -0.2], [-0.15, -0.45], [0.15, -0.45], [0.42, -0.2]]) { g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); }
}

// ---------- 소리 (WebAudio로 만듦, 파일 없음). 사이트 전체 음소거(petstarway_global_mute_v1)를 따름 ----------
let AC = null;
const audioCtx = () => { try { if (!AC) { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; } catch { return null; } };
export const siteMuted = () => { try { return localStorage.getItem('petstarway_global_mute_v1') === '1'; } catch { return false; } };
function noise(ac, out, t0, dur, freq, q, vol) {
  const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * dur)), ac.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const gn = ac.createGain(); gn.gain.value = vol;
  n.buffer = b; n.connect(f); f.connect(gn); gn.connect(out); n.start(t0);
}
// kind: 'bell'(큰 종 · 맥놀이 있는 긴 울림) · 'plop'(물에 놓기) · 'clack'(나무판) · 'crunch'(먹기)
export function sfx(kind, { muted = siteMuted, f0 = 110, vol = 0.3, long = 8 } = {}) {
  if (muted()) return; const ac = audioCtx(); if (!ac) return;
  const t0 = ac.currentTime + 0.01, out = ac.createGain(); out.gain.value = vol; out.connect(ac.destination);
  if (kind === 'bell') {
    for (const [r, a, d] of [[0.5, 0.55, 1.1], [1, 1, 1], [1.006, 0.6, 0.9], [2.0, 0.4, 0.6], [2.74, 0.28, 0.42], [3.9, 0.16, 0.28], [5.4, 0.09, 0.16]]) {
      const os = ac.createOscillator(), gn = ac.createGain(); os.frequency.value = f0 * r;
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(a, t0 + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + long * d);
      os.connect(gn); gn.connect(out); os.start(t0); os.stop(t0 + long * d + 0.1);
    }
    noise(ac, out, t0, 0.09, 500, 1.1, 0.6);
  } else if (kind === 'plop') {
    noise(ac, out, t0, 0.25, 380, 3, 0.7);
    const os = ac.createOscillator(), gn = ac.createGain(); os.frequency.setValueAtTime(520, t0); os.frequency.exponentialRampToValueAtTime(180, t0 + 0.18);
    gn.gain.setValueAtTime(0.25, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22); os.connect(gn); gn.connect(out); os.start(t0); os.stop(t0 + 0.25);
  } else if (kind === 'clack') { noise(ac, out, t0, 0.05, 1800, 2, 0.8); noise(ac, out, t0 + 0.09, 0.04, 2200, 2, 0.4); }
  else if (kind === 'crunch') { for (let k = 0; k < 3; k++) noise(ac, out, t0 + k * 0.16, 0.06, 2600, 0.8, 0.35); }
  setTimeout(() => out.disconnect(), (kind === 'bell' ? long * 1.2 + 0.5 : 1) * 1000);
}

// ---------- 도형 도우미 (색을 꼭짓점에 칠해 한 덩어리로 합침) ----------
export function part(T, geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo; if (geo !== g) geo.dispose();
  if (m) g.applyMatrix4(m);
  const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new T.Color(color);
  for (let i = 0; i < n; i++) c.set([k.r, k.g, k.b], i * 3);
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.deleteAttribute('uv');
  return g;
}
export function merge(T, parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  const r = new T.BufferGeometry();
  r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('normal', new T.BufferAttribute(N, 3)); r.setAttribute('color', new T.BufferAttribute(C, 3));
  r.computeBoundingSphere(); return r;
}
const Mx = (T, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
// 뼈대 있는 모델 복제 (three 예제 SkeletonUtils.clone 과 같은 일. 사이트 vendor 에 그 파일이 없어서 여기 둠)
export function cloneSkinned(src) {
  const dst = src.clone(true), map = new Map();
  (function walk(a, b) { map.set(a, b); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(src, dst);
  dst.traverse((n) => { if (!n.isSkinnedMesh) return; const s = [...map].find(([, b]) => b === n)[0]; n.bind(new s.skeleton.constructor(s.skeleton.bones.map((b) => map.get(b)), s.skeleton.boneInverses), s.bindMatrix); });
  return dst;
}
function blobShadows(T, n, name) {
  const geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const mat = new T.MeshBasicMaterial({ map: radialTex(T, '0,0,0', 0.5, 0.3), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new T.InstancedMesh(geo, mat, Math.max(1, n)); m.count = n; m.name = name; m.frustumCulled = false; m.renderOrder = 1; return noPick(m);
}
// 코드로 만든 네발 동물 (모델을 못 받았을 때만 보임). 앞 = +x, 발바닥 = y 0
export function quadrupedGeo(T, { len = 1.4, h = 1.05, color = 0x9a6a3c, belly = 0xeadfcc, dark = 0x2a2320, headLen = 0.3, ear = 0.12, spots = 0, rump = 0 } = {}) {
  const M = (...a) => Mx(T, ...a);
  const legH = h * 0.56, r = h * 0.19, bl = len * 0.5, by = legH + r * 0.9, nx = bl * 0.62, hx = nx + h * 0.2, hy = by + h * 0.36;
  const P = [
    part(T, new T.CapsuleGeometry(r, bl, 4, 12), color, M(0, by, 0, 0, 0, Math.PI / 2, 1, 1, 0.85)),
    part(T, new T.SphereGeometry(r * 0.8, 10, 6), belly, M(0, by - r * 0.38, 0, 0, 0, 0, (bl / r) * 0.62, 0.55, 0.8)),
    part(T, new T.CylinderGeometry(r * 0.38, r * 0.58, h * 0.44, 8), color, M(nx, by + h * 0.17, 0, 0, 0, -0.55)),
    part(T, new T.CapsuleGeometry(r * 0.4, headLen * 0.6, 4, 8), color, M(hx, hy, 0, 0, 0, Math.PI / 2 + 0.35)),
    part(T, new T.SphereGeometry(r * 0.2, 6, 4), dark, M(hx + headLen * 0.48, hy - headLen * 0.2, 0)),
    part(T, new T.BoxGeometry(ear * 0.5, ear, 0.02), color, M(hx - 0.06, hy + 0.1, 0.08, 0.6, 0, 0)),
    part(T, new T.BoxGeometry(ear * 0.5, ear, 0.02), color, M(hx - 0.06, hy + 0.1, -0.08, -0.6, 0, 0)),
    part(T, new T.BoxGeometry(0.05, 0.14, 0.06), dark, M(-bl * 0.62 - r * 0.6, by + r * 0.3, 0, 0, 0, 0.5)),
  ];
  if (rump) P.push(part(T, new T.SphereGeometry(r * 0.55, 8, 6), rump, M(-bl * 0.6 - r * 0.45, by + r * 0.05, 0, 0, 0, 0, 0.5, 1, 1)));
  const rs = rng(5);
  for (let k = 0; k < spots; k++) P.push(part(T, new T.SphereGeometry(r * 0.09, 5, 3), 0xf6efe2, M((rs() - 0.5) * bl * 1.3, by + r * 0.84, (rs() - 0.5) * r * 0.9, 0, 0, 0, 1, 0.35, 1)));
  const legs = merge(T, [part(T, new T.CylinderGeometry(r * 0.2, r * 0.13, legH, 6), color, M(0, -legH / 2, 0)), part(T, new T.CylinderGeometry(r * 0.15, r * 0.16, legH * 0.08, 6), dark, M(0, -legH * 0.98, 0))]);
  return { body: merge(T, P), legs, LEGS: [[bl * 0.55, r * 0.45], [bl * 0.55, -r * 0.45], [-bl * 0.55, r * 0.45], [-bl * 0.55, -r * 0.45]], LEG_Y: legH };
}

// =====================================================================
// 1) 동물 무리
// =====================================================================
// model: 뼈대 + 걷기 동작이 든 glb (앞 = +x, 발 = y 0, 실제 크기). 목 · 머리 뼈 이름은 neckRe · headRe 로 찾음(Tripo 네발 뼈대: Spine_6 · Head).
// player: () => ({x, z}) 를 주면 누른 동물이 사람 앞 near(m)까지 다가와서 인사함. perDay: 하루 먹이 수(0 = 제한 없음).
// txt: { first, more, empty } — {n}=오늘 몇 번째, {left}=남은 수, {max}=하루 수
export function createHerd(o) {
  const {
    T, parent, blocked = () => false, surfaceAt = () => 0, notify = () => {}, langIdx = 0, loadGLTF = null, assetBase = '',
    name = 'herd', kind = 'animal', model = null, scale = 1, center = { x: 0, z: 0 }, radius = 10, count = 5, seed = 7,
    len = 1.4, wid = 0.5, speed = 0.6, turn = 1.4, near = 1.8,
    neckRe = /Spine_?6/, headRe = /Head/, graze = [0.5, 0.3], bowAng = [0.45, 0.4],
    fallback = null, player = null, key = null, perDay = 0, txt = {}, onDone = null, muted = siteMuted,
  } = o;
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), food = key ? daily(key) : null, probe = len * 0.7;
  const inArea = (x, z) => Math.hypot(x - center.x, z - center.z) <= radius;
  const free = (x, z) => inArea(x, z) && !blocked(x, z) && !blocked(x + probe, z) && !blocked(x - probe, z) && !blocked(x, z + probe) && !blocked(x, z - probe);
  const spot = (away) => {
    for (let k = 0; k < 30; k++) {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * radius, x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r;
      if (away && Math.hypot(x - away.x, z - away.z) < 4) continue;
      if (free(x, z)) return [x, z];
    }
    return null;
  };
  const A = [];
  for (let i = 0; i < count; i++) { const p = spot(); if (p) A.push({ i: A.length, x: p[0], z: p[1], yaw: rnd() * 6.283 - Math.PI, st: 'graze', t: 1 + rnd() * 4, tx: p[0], tz: p[1], ph: rnd() * 6.283, sp: 0, walkW: 0, low: 1, bow: 0, gt: 0, m: null }); }
  const group = new T.Group(); group.name = name; parent.add(group);
  const shadow = blobShadows(T, A.length, name + '-shadow'); group.add(shadow);
  let body = null, legs = null, fb = null;
  if (fallback && A.length) {
    fb = fallback(T); const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    body = new T.InstancedMesh(fb.body, mat, A.length); legs = new T.InstancedMesh(fb.legs, mat, A.length * 4);
    body.name = name + '-body'; legs.name = name + '-legs';
    for (const m of [body, legs]) { m.receiveShadow = true; m.frustumCulled = false; group.add(m); }
  }
  let src = null, disposed = false;
  if (loadGLTF && model && A.length) {
    loadGLTF(assetBase + model).then((g) => {
      if (disposed) return;
      const clip = g.animations.find((a) => /walk/i.test(a.name)) || g.animations[0];
      src = g.scene;
      for (const c of A) {
        const root = cloneSkinned(g.scene); root.userData.herdIdx = c.i; root.position.set(c.x, surfaceAt(c.x, c.z), c.z); root.rotation.set(0, c.yaw, 0); // 받자마자 제자리
        root.scale.setScalar(scale * (0.93 + rnd() * 0.14));
        root.traverse((n) => { if (n.isMesh) { n.castShadow = false; n.receiveShadow = true; n.frustumCulled = false; } });
        const mixer = new T.AnimationMixer(root), walk = clip ? mixer.clipAction(clip) : null;
        if (walk) { walk.play(); walk.time = rnd() * clip.duration; walk.setEffectiveWeight(0); }
        let neck = null, head = null;
        root.traverse((n) => { if (!n.isBone) return; if (!neck && neckRe.test(n.name)) neck = n; if (!head && headRe.test(n.name)) head = n; });
        c.m = { root, mixer, walk, neck, head, q0: [neck ? neck.quaternion.clone() : null, head ? head.quaternion.clone() : null] };
        group.add(root);
      }
      if (body) { group.remove(body, legs); body.dispose(); legs.dispose(); fb.body.dispose(); fb.legs.dispose(); body.material.dispose(); body = legs = null; } // 숨기기만 하면 광선이 안 보이는 코드 동물을 먼저 맞힘
    }).catch((e) => console.warn(`[${name}] 모델 못 받음 → 코드 동물 유지`, e));
  }

  const mB = new T.Matrix4(), mL = new T.Matrix4(), q = new T.Quaternion(), qa = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), ax = new T.Vector3(), one = new T.Vector3(1, 1, 1), sc = new T.Vector3(), inv = new T.Matrix4();
  function nextState(c, away) {
    if (away || rnd() < 0.55) { const p = spot(away); if (p) { c.st = 'walk'; c.tx = p[0]; c.tz = p[1]; c.t = 25; return; } }
    c.st = 'graze'; c.t = 5 + rnd() * 8;
  }
  // 뼈를 세계 기준 수평축으로 숙임: + 각도 = 머리 아래. 축은 앞(cos, -sin)에 수직인 (-sin, 0, -cos)
  function bendDown(bone, yaw, a) {
    if (!bone || !a) return;
    ax.set(-Math.sin(yaw), 0, -Math.cos(yaw)); inv.copy(bone.parent.matrixWorld).invert(); ax.transformDirection(inv);
    bone.quaternion.premultiply(qa.setFromAxisAngle(ax, a));
  }
  function update(t, dt) {
    dt = Math.min(dt || 0, 0.1);
    const P = player ? player() : null;
    for (const c of A) {
      c.t -= dt;
      let walking = false;
      if (c.st === 'come') {
        if (P) { const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz) || 1; c.tx = P.x + (dx / d) * near; c.tz = P.z + (dz / d) * near; if (d < near + 0.3) { c.st = 'greet'; c.gt = 0; } }
        else { c.st = 'greet'; c.gt = 0; }
      }
      if (c.st === 'walk' || c.st === 'come') {
        const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz), sp = c.st === 'come' ? speed * 1.5 : speed;
        const dy = ang(Math.atan2(-dz, dx) - c.yaw);
        c.yaw = ang(c.yaw + Math.max(-turn * dt, Math.min(turn * dt, dy)));
        c.sp += ((Math.abs(dy) > 0.6 ? sp * 0.3 : sp) - c.sp) * Math.min(1, dt * 2);
        const fx = Math.cos(c.yaw), fz = -Math.sin(c.yaw), nx = c.x + fx * c.sp * dt, nz = c.z + fz * c.sp * dt;
        const crowd = c.st !== 'come' && A.some((b) => b !== c && Math.hypot(b.x - nx, b.z - nz) < len * 1.2 && Math.hypot(b.x - nx, b.z - nz) < Math.hypot(b.x - c.x, b.z - c.z)); // 부른 동물은 무리 사이를 지나서라도 옴(멀리서 인사하지 않게)
        const wall = blocked(nx + fx * probe, nz + fz * probe) || blocked(nx, nz) || (c.st === 'walk' && !inArea(nx, nz));
        if (c.st === 'come' && (wall || crowd || c.t < 0)) { c.st = 'greet'; c.gt = 0; }
        else if (c.st === 'walk' && (d < 0.5 || c.t < 0 || crowd || wall)) nextState(c);
        else if (!wall && !crowd) { c.x = nx; c.z = nz; walking = true; }
      } else if (c.st === 'greet') {
        c.gt += dt;
        if (P) { const dy = ang(Math.atan2(-(P.z - c.z), P.x - c.x) - c.yaw); c.yaw = ang(c.yaw + Math.max(-turn * 1.6 * dt, Math.min(turn * 1.6 * dt, dy))); }
        if (c.gt > 2.0) { c.st = 'eat'; c.gt = 0; sfx('crunch', { muted }); }
      } else if (c.st === 'eat') { c.gt += dt; if (c.gt > 1.8) { c.st = 'graze'; c.t = 3 + rnd() * 4; } }
      else if (c.t < 0) nextState(c);
      if (!walking) c.sp = 0;
      // 인사 = 두 번 고개 숙이기 (0.95초씩)
      const bowT = c.st === 'greet' ? Math.abs(Math.sin((Math.min(c.gt, 1.9) / 0.95) * Math.PI)) : 0;
      c.bow += (bowT - c.bow) * Math.min(1, dt * 12);
      const lowT = c.st === 'graze' ? 1 : c.st === 'eat' ? 0.55 : 0; c.low += (lowT - c.low) * Math.min(1, dt * 1.5);
      const y = surfaceAt(c.x, c.z);
      if (c.m) { // 실사 모델
        const { root, mixer, walk, neck, head, q0 } = c.m;
        c.walkW += ((walking ? 1 : 0) - c.walkW) * Math.min(1, dt * 4);
        if (walk) { walk.setEffectiveWeight(c.walkW); walk.timeScale = walking ? Math.max(0.6, c.sp / speed) : 0.3; }
        root.position.set(c.x, y, c.z); root.rotation.set(0, c.yaw, 0);
        // 지난 프레임에 숙인 만큼 되돌린 뒤 동작을 입힘 (믹서는 값이 그대로면 뼈를 다시 쓰지 않아서, 안 되돌리면 숙임이 쌓여 목이 돎)
        if (neck) neck.quaternion.copy(q0[0]); if (head) head.quaternion.copy(q0[1]);
        mixer.update(dt);
        if (neck) q0[0].copy(neck.quaternion); if (head) q0[1].copy(head.quaternion);
        root.updateMatrixWorld(true);
        const chew = c.st === 'eat' ? Math.sin(t * 10) * 0.07 : c.low > 0.5 ? Math.sin(t * 2.6 + c.i) * 0.05 * c.low : 0;
        bendDown(neck, c.yaw, c.low * graze[0] + c.bow * bowAng[0]); if (neck) neck.updateMatrixWorld(true);
        bendDown(head, c.yaw, c.low * graze[1] + c.bow * bowAng[1] + chew);
      } else if (body) { // 코드 동물
        if (walking) c.ph += dt * 4.6 * (c.sp / speed);
        const sw = walking ? Math.sin(c.ph) * 0.4 : 0;
        const pitch = -(0.14 * c.low + 0.22 * c.bow) - (c.st === 'eat' ? Math.abs(Math.sin(t * 10)) * 0.03 : 0);
        q.setFromEuler(e.set(0, c.yaw, pitch));
        mB.compose(v.set(c.x, y + (walking ? Math.abs(Math.sin(c.ph)) * 0.025 : 0), c.z), q, one); body.setMatrixAt(c.i, mB);
        for (let k = 0; k < 4; k++) { const [lx, lz] = fb.LEGS[k], a = k === 0 || k === 3 ? sw : -sw; mL.compose(v.set(lx, fb.LEG_Y, lz), q.setFromEuler(e.set(0, 0, a)), one); legs.setMatrixAt(c.i * 4 + k, mL.premultiply(mB)); }
      }
      mB.compose(v.set(c.x, y + 0.03, c.z), q.setFromEuler(e.set(0, c.yaw, 0)), sc.set(len * 1.15, 1, wid * 2)); shadow.setMatrixAt(c.i, mB);
    }
    shadow.instanceMatrix.needsUpdate = true;
    if (body) { body.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true; }
  }
  update(0, 0);

  function idxOf(hit) {
    if (!hit) return -1;
    if (body && hit.object === body) return hit.instanceId;
    if (legs && hit.object === legs) return Math.floor(hit.instanceId / 4);
    for (let n = hit.object; n; n = n.parent) if (n.userData && n.userData.herdIdx != null) return n.userData.herdIdx;
    return -1;
  }
  function onPick(hit) {
    const c = A[idxOf(hit)]; if (!c) return false;
    if (c.st === 'come' || c.st === 'greet' || c.st === 'eat') return true; // 먹는 중에는 또 주지 않음
    const li = L();
    if (food && perDay && food.n >= perDay) { // 다 줬으면 빈손을 보여 주고, 동물은 다른 데로 감
      nextState(c, (player && player()) || { x: c.x, z: c.z });
      say(fill(pickLang(txt.empty, li), { max: perDay })); return true;
    }
    const n = food ? food.add() : 1;
    c.st = player ? 'come' : 'greet'; c.t = 5; c.gt = 0;
    say(fill(pickLang(n === 1 ? txt.first : perDay && n >= perDay && txt.last ? txt.last : txt.more, li), { n, left: perDay ? Math.max(0, perDay - n) : '', max: perDay }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, count: A.length,
    pickables: [{ mesh: group, kind, onPick }],
    positions: () => A.map((c) => [c.x, c.z]), // 미니맵 점 · 길 막기용
    states: () => A.map((c) => c.st), // 시험용
    dispose() { disposed = true; parent.remove(group); for (const c of A) if (c.m) c.m.mixer.stopAllAction(); disposeTree(group); if (src) disposeTree(src); },
  };
}

// =====================================================================
// 2) 물 위 등불 (일본 도로 나가시 · 중국 연꽃 하등 · 싱가포르 소원 구슬 · 궁궐 연등 띄우기)
// =====================================================================
// stand: 받침대 자리 {x, z, ry}(물가 땅 위). route: 물 위 길 [[x, z], ...] (loop=true 면 한 바퀴 돎). waterY: 수면 높이.
// look.style: 'toro'(네모 종이 등) · 'lotus'(연꽃 등) · 'sphere'(빛나는 구슬). look.ink: 이름 글자색(빨간 글씨를 피하는 나라는 먹색). 내 등불은 life 초 동안 남음(다시 와도 떠 있음).
// txt: { ask, first, more, limit, noname } — {name}, {n}, {left}, {max}
export function createFloatLanterns(o) {
  const {
    T, parent, notify = () => {}, langIdx = 0, surfaceAt = () => 0, refreshShadow = () => {}, name = 'lanterns', kind = 'lantern',
    stand = { x: 0, z: 0, ry: 0 }, route = [[0, 0], [4, 0], [4, 4], [0, 4]], loop = true, waterY = 0, speed = 0.12, spread = 0.8,
    ambient = 8, life = 86400, perDay = 3, key = 'psw-lantern', ask = null, petName = null, txt = {}, onDone = null, seed = 11, muted = siteMuted, look = {},
  } = o;
  const LK = { style: 'toro', size: 0.32, band: '#b3262c', paper: '#f7f0e1', petal: '#f3b6c6', glow: 0xffa64d, rgb: '255,170,90', base: 0x3b2618, ...look };
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), MAXOWN = Math.min(8, perDay * 2 + 2), S = LK.size;
  // 길
  const pts = route.map(([x, z]) => new T.Vector2(x, z)); if (loop) pts.push(pts[0].clone());
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const LEN = cum[cum.length - 1] || 1;
  const at = (s, out) => {
    s = loop ? ((s % LEN) + LEN) % LEN : Math.max(0, Math.min(LEN, s));
    let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], k = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), tl = a.distanceTo(b) || 1;
    out.x = a.x + (b.x - a.x) * k; out.z = a.y + (b.y - a.y) * k; out.tx = (b.x - a.x) / tl; out.tz = (b.y - a.y) / tl; return out;
  };
  let s0 = 0, best = 1e9; // 받침대에서 가장 가까운 길 위 자리 = 내 등불이 길에 들어가는 곳
  for (let s = 0; s < LEN; s += 0.25) { const p = at(s, {}); const d = Math.hypot(p.x - stand.x, p.z - stand.z); if (d < best) { best = d; s0 = s; } }
  const p0 = at(s0, {}), shore = { x: stand.x + (p0.x - stand.x) * 0.35, z: stand.z + (p0.z - stand.z) * 0.35 };

  const group = new T.Group(); group.name = name; parent.add(group);
  // 종이 무늬 (내 것은 이름을 적음)
  const paperTex = (label) => canvasTex(T, 256, 256, (g, w, h) => {
    if (LK.style === 'lotus') {
      g.fillStyle = '#fff4f6'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? LK.petal : '#f8d3dd'; g.beginPath(); const cx = (k + 0.5) * (w / 9); g.moveTo(cx - w / 18, h); g.quadraticCurveTo(cx - w / 14, h * 0.35, cx, h * 0.05); g.quadraticCurveTo(cx + w / 14, h * 0.35, cx + w / 18, h); g.fill(); }
    } else {
      g.fillStyle = LK.paper; g.fillRect(0, 0, w, h);
      const r = rng(label ? label.length + 3 : 7); for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(150,130,100,${0.05 + r() * 0.08})`; g.lineWidth = 0.6; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 18, y + (r() - 0.5) * 18); g.stroke(); }
      if (LK.style === 'toro') { g.fillStyle = LK.band; g.fillRect(0, 0, w, h * 0.14); g.fillRect(0, h * 0.93, w, h * 0.07); }
      else { g.fillStyle = 'rgba(255,214,150,.55)'; g.fillRect(0, h * 0.46, w, h * 0.08); }
    }
    if (label) {
      g.fillStyle = LK.ink || (LK.style === 'lotus' ? '#5a2a36' : '#2a2018'); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 46px "Noto Serif KR","Noto Sans KR","Noto Serif JP",serif';
      if (LK.style === 'sphere') { // 구슬은 무늬가 한 바퀴 감겨 가로로 2배 늘어남: 앞뒤 두 군데에 가로를 반으로 줄여 씀
        for (const cx of [0.25, 0.75]) { g.save(); g.translate(w * cx, h * 0.5); g.scale(0.5, 1); const lines = wrapLines(g, label, w * 0.8, 2); lines.forEach((ln, i) => g.fillText(ln, 0, (i - (lines.length - 1) / 2) * 50)); g.restore(); }
      } else { const lines = wrapLines(g, label, w * 0.84, 2); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.52 + (i - (lines.length - 1) / 2) * 52)); }
    } else pawPrint(g, w / 2, h * 0.55, 46, LK.style === 'lotus' ? 'rgba(150,60,80,.35)' : 'rgba(60,45,35,.28)');
  });
  const paperGeo = (() => {
    if (LK.style === 'lotus') { const pr = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pr.push(new T.Vector2(S * (0.18 + 0.32 * Math.sin(k * 2.2)), S * 0.02 + k * S * 0.7)); } const g = new T.LatheGeometry(pr, 18); return g; }
    if (LK.style === 'sphere') { const g = new T.SphereGeometry(S * 0.5, 24, 16); g.translate(0, S * 0.42, 0); return g; }
    const g = new T.BoxGeometry(S, S * 1.1, S); g.translate(0, S * 0.05 + S * 0.55, 0); return g;
  })();
  const baseGeo = LK.style === 'lotus' ? (() => { const g = new T.CircleGeometry(S * 0.8, 20); g.rotateX(-Math.PI / 2); g.translate(0, 0.01, 0); return g; })() : LK.style === 'sphere' ? (() => { const g = new T.TorusGeometry(Math.sqrt(Math.max(0, (S * 0.5) ** 2 - (S * 0.42 - 0.02) ** 2)) + 0.006, 0.012, 6, 32); g.rotateX(Math.PI / 2); g.translate(0, 0.02, 0); return g; })() /* 구슬 고리는 물선에(가운데 둠레에 두면 이름을 가림) */ : (() => { const g = new T.BoxGeometry(S * 1.35, S * 0.12, S * 1.35); g.translate(0, S * 0.06 - 0.01, 0); return g; })();
  const mkPaperMat = (map) => new T.MeshStandardMaterial({ map, emissive: LK.glow, emissiveMap: map, emissiveIntensity: 1.25, roughness: 0.9, side: LK.style === 'sphere' ? T.FrontSide : T.DoubleSide, transparent: LK.style === 'sphere', /* 구슬은 안쪽면을 안 그림: 뒤쪽 이름이 비쳐 뒤집힌 채 보임 */ opacity: LK.style === 'sphere' ? 0.92 : 1 });
  const baseMat = new T.MeshStandardMaterial({ color: LK.style === 'lotus' ? 0x3f7a3a : LK.style === 'sphere' ? 0xd9b46a : LK.base, roughness: 0.8, metalness: LK.style === 'sphere' ? 0.5 : 0 });
  const amb = [];
  for (let i = 0; i < ambient; i++) amb.push({ s: (LEN * (i + rnd() * 0.6)) / Math.max(1, ambient), off: (rnd() - 0.5) * 2 * spread, spd: speed * (0.75 + rnd() * 0.5), ph: rnd() * 6.283 });
  const N = ambient + MAXOWN;
  const ambPaper = new T.InstancedMesh(paperGeo, mkPaperMat(paperTex('')), Math.max(1, ambient)); ambPaper.count = ambient; ambPaper.name = name + '-paper';
  const bases = new T.InstancedMesh(baseGeo, baseMat, N); bases.count = 0; bases.name = name + '-base';
  const glowGeo = new T.PlaneGeometry(1, 1); glowGeo.rotateX(-Math.PI / 2);
  const glows = noPick(new T.InstancedMesh(glowGeo, new T.MeshBasicMaterial({ map: radialTex(T, LK.rgb, 0.9, 0.35), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.6 }), N)); glows.count = 0; glows.name = name + '-glow'; glows.renderOrder = 2;
  for (const m of [ambPaper, bases, glows]) { m.frustumCulled = false; group.add(m); }
  // 내 등불 (이름 무늬가 저마다 달라서 따로 만듦)
  const own = [];
  function addOwn(rec) {
    if (own.length >= MAXOWN) { const old = own.shift(); group.remove(old.mesh); old.mesh.material.map.dispose(); old.mesh.material.dispose(); }
    const mesh = new T.Mesh(paperGeo, mkPaperMat(paperTex(rec.name || ''))); mesh.name = name + '-mine';
    mesh.frustumCulled = false; // 테마의 거리별 숨김(작은 물체는 28~40m 밖에서 숨김)에서 빼서, 내 등불이 멀리 돌아도 빛만 남고 사라지지 않게
    group.add(mesh); own.push({ ...rec, mesh, off: ((own.length % 3) - 1) * spread * 0.6 + (rnd() - 0.5) * 0.1, spd: speed * (0.9 + rnd() * 0.2), ph: rnd() * 6.283 }); // 연달아 띄워도 좌·가운데·우로 나띈서 안 겹침
  }
  const keepList = () => load(key + '-list', []).filter((r) => r && Date.now() - r.t < life * 1000);
  for (const r of keepList().slice(-MAXOWN)) addOwn(r);
  // 받침대 (코드): 낮은 나무 탁자 + 등 3개
  const standG = new T.Group(); standG.name = name + '-stand';
  standG.position.set(stand.x, surfaceAt(stand.x, stand.z), stand.z); standG.rotation.y = stand.ry || 0; group.add(standG);
  const wood = new T.MeshStandardMaterial({ color: 0x4a3020, roughness: 0.8 });
  const top = new T.Mesh(new T.BoxGeometry(1.1, 0.06, 0.55), wood); top.position.y = 0.62; standG.add(top);
  for (const [lx, lz] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) { const lg = new T.Mesh(new T.BoxGeometry(0.06, 0.6, 0.06), wood); lg.position.set(lx, 0.3, lz); standG.add(lg); }
  const deco = new T.InstancedMesh(paperGeo, ambPaper.material, 3); const dm = new T.Matrix4();
  [[-0.32, 0.12], [0, -0.05], [0.32, 0.1]].forEach(([lx, ry], k) => deco.setMatrixAt(k, dm.compose(new T.Vector3(lx, 0.65, 0), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(0.8, 0.8, 0.8))));
  standG.add(deco);
  standG.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  refreshShadow();

  const tmp = {}, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
  function pose(s, off, ph, t, lift) {
    at(s, tmp); const nx = -tmp.tz, nz = tmp.tx, o2 = off + Math.sin(t * 0.13 + ph) * 0.25;
    let x = tmp.x + nx * o2, z = tmp.z + nz * o2, k = 1;
    if (!loop) k = Math.min(1, ((s % LEN) + LEN) % LEN / 2, (LEN - (((s % LEN) + LEN) % LEN)) / 3); // 열린 물길은 끝에서 사그라듦
    if (lift !== undefined && lift < 1) { x = shore.x + (x - shore.x) * lift; z = shore.z + (z - shore.z) * lift; } // 물가에서 길로 미끄러져 들어감
    v.set(x, waterY + 0.012 + Math.sin(t * 1.4 + ph) * 0.012, z);
    q.setFromEuler(e.set(Math.sin(t * 1.1 + ph) * 0.035, ph + t * 0.04, Math.cos(t * 0.9 + ph) * 0.035));
    return Math.max(0.001, k);
  }
  function update(t) {
    let b = 0;
    amb.forEach((l, i) => {
      const k = pose(l.s + l.spd * t, l.off, l.ph, t, 1); // 남들 등불은 처음부터 길 위(1). 0 을 주면 모두 물가 한 점에 겹침
      m4.compose(v, q, sc.set(k, k, k)); ambPaper.setMatrixAt(i, m4); bases.setMatrixAt(b, m4);
      m4.compose(v.setY(waterY + 0.015), q.identity(), sc.set(1.5 * k, 1, 1.5 * k)); glows.setMatrixAt(b++, m4);
    });
    const now = Date.now();
    for (const l of own) {
      const age = (now - l.t) / 1000, ent = smooth(age / 6), s = s0 + l.spd * Math.max(0, age - 3);
      const gone = !loop && s > LEN; l.mesh.visible = !gone; if (gone) continue;
      const k = pose(s, l.off * ent, l.ph, t, ent);
      l.mesh.position.copy(v); l.mesh.quaternion.copy(q); l.mesh.scale.setScalar(k);
      m4.compose(v, q, sc.set(k, k, k)); bases.setMatrixAt(b, m4);
      m4.compose(v.setY(waterY + 0.015), q.identity(), sc.set(1.7 * k, 1, 1.7 * k)); glows.setMatrixAt(b++, m4);
    }
    bases.count = glows.count = b;
    ambPaper.instanceMatrix.needsUpdate = bases.instanceMatrix.needsUpdate = glows.instanceMatrix.needsUpdate = true;
  }
  update(0);
  let busy = false;
  async function onPick() {
    if (busy) return true; const li = L();
    if (perDay && day.n >= perDay) { say(fill(pickLang(txt.limit, li), { max: perDay, n: own.length })); return true; }
    busy = true;
    const label = await askText(ask, pickLang(txt.ask, li), petName ? petName() || '' : '', 12);
    busy = false; if (label == null) return true;
    const n = day.add(), rec = { t: Date.now(), name: label };
    save(key + '-list', [...keepList(), rec].slice(-12)); addOwn(rec); sfx('plop', { muted });
    say(fill(pickLang(n === 1 ? txt.first : perDay && n >= perDay && txt.last ? txt.last : txt.more, li), { name: label || pickLang(txt.noname, li), n, left: Math.max(0, perDay - n), max: perDay }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, routeLength: LEN, ownCount: () => own.length,
    pickables: [{ mesh: standG, kind, onPick }],
    dispose() { parent.remove(group); for (const l of own) { l.mesh.material.map.dispose(); l.mesh.material.dispose(); } disposeTree(group); },
  };
}

// =====================================================================
// 3) 소원 걸이 (일본 에마 · 중국 노란 리본 카드 · 궁궐 소원지 · 미국 리본 태그)
// =====================================================================
// 앞면(+z 쪽)이 사람을 봄. look.shape: 'ema'(오각 나무판) · 'card'(네모 카드). look.art(g, w, h, variant) = 남들 판 앞면 그림(2가지),
// look.mine(g, w, h, {text, date}) = 내 판 그림. slots 를 주면 그 자리(걸이 기준 [x, y, z, 앞1/뒤1, 돌림])에 걸고, 없으면 걸이 가로대에 줄지어 검.
// look.ribbon: 가는 끈 대신 리본(매듭 + 꼬리 둘, 너비 ribbon m). life(초): 내 판이 그만큼 걸려 있다 빠짐(0 = 계속), 낡을수록 리본 색이 바래.
// look.geo(T, LK): 판 대신 다른 모양(재질 묶음 0 그림 · 1 뒷면 · 2 끈). look.glow(색) · glowI: 그림이 스스로 빛남(종이 등). look.px: 그림 가로 픽셀(기본 256).
// txt: { ask, first, more, limit } — {n}, {max}
export function createWishRack(o) {
  const {
    T, parent, notify = () => {}, langIdx = 0, surfaceAt = () => 0, refreshShadow = () => {}, name = 'wishes', kind = 'wish',
    x = 0, z = 0, ry = 0, cols = 12, rows = 3, width = 2.6, h0 = 1.05, dh = 0.42, fillRatio = 0.7, keep = 12, life = 0, slots = null, frame = true,
    key = 'psw-wish', perDay = 1, ask = null, txt = {}, onDone = null, seed = 21, muted = siteMuted, look = {},
  } = o;
  const LK = { shape: 'ema', w: 0.15, h: 0.105, cord: 0.07, cordColor: 0xc23b2e, ribbon: 0, wood: 0x5a3a22, roof: 0x3c4640, art: null, mine: null, maxChars: 40, ...look };
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), W = LK.w, H = LK.h;
  const group = new T.Group(); group.name = name; group.position.set(x, surfaceAt(x, z), z); group.rotation.y = ry; parent.add(group);
  // 걸 자리: [x, y, z, 앞(1)/뒤(-1), 돌림(라디안, 둥근 난간 등)]
  const S = slots ? slots.map((s) => [s[0], s[1], s[2], s[3] || 1, s[4] || 0]) : [];
  if (!slots) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const f of [1, -1]) S.push([-width / 2 + ((c + 0.5) * width) / cols, h0 + r * dh, f * 0.03, f, 0]);
  // 틀 (코드): 기둥 2 · 가로대 · 작은 맞배지붕
  if (frame && !slots) {
    const wm = new T.MeshStandardMaterial({ color: LK.wood, roughness: 0.8 }), rm = new T.MeshStandardMaterial({ color: LK.roof, roughness: 0.7 }), topY = h0 + (rows - 1) * dh;
    const add = (geo, mat, px, py, pz, rx = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; group.add(m); return m; };
    for (const s of [-1, 1]) add(new T.BoxGeometry(0.1, topY + 0.55, 0.1), wm, s * (width / 2 + 0.07), (topY + 0.55) / 2, 0);
    for (let r = 0; r < rows; r++) add(new T.BoxGeometry(width + 0.2, 0.05, 0.05), wm, 0, h0 + r * dh + 0.02, 0);
    for (const s of [-1, 1]) add(new T.BoxGeometry(width + 0.6, 0.04, 0.42), rm, 0, topY + 0.64, s * 0.17, s * 0.42);
    add(new T.BoxGeometry(width + 0.62, 0.06, 0.06), wm, 0, topY + 0.72, 0);
  }
  // 판 모양: 앞면 그림(재질 0) + 뒷면 나무(재질 1, 얇아서 옆면 없음) + 끈(재질 2). 걸리는 곳 = y 0, 판 꼭대기 = -cord
  const plaque = LK.geo ? LK.geo(T, LK) : (() => { // look.geo(T, LK): 다른 모양(예: 둥근 종이 등). 재질 묶음 0 그림 · 1 뒷면(나무) · 2 끈, 걸리는 곳 = y 0
    const sh = new T.Shape();
    if (LK.shape === 'ema') { sh.moveTo(-W / 2, -H); sh.lineTo(W / 2, -H); sh.lineTo(W / 2, -H * 0.28); sh.lineTo(0, 0); sh.lineTo(-W / 2, -H * 0.28); sh.closePath(); }
    else { sh.moveTo(-W / 2, -H); sh.lineTo(W / 2, -H); sh.lineTo(W / 2, 0); sh.lineTo(-W / 2, 0); sh.closePath(); }
    const f = new T.ShapeGeometry(sh), b = new T.ShapeGeometry(sh);
    for (const g of [f, b]) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + H) / H); g.translate(0, -LK.cord, 0); }
    f.translate(0, 0, 0.004); b.rotateY(Math.PI); b.translate(0, 0, -0.004);
    const cl = LK.cord + H * 0.12, rw = LK.ribbon;
    const c = !rw ? (() => { const g = new T.BoxGeometry(0.006, cl, 0.006); g.translate(0, -cl / 2, 0); return g; })() : (() => {
      // 리본: 가로대에 매듭 → 카드까지 띠 하나 + 카드 양옆으로 늘어진 꼬리 둘(카드보다 조금 뒤)
      const knot = new T.BoxGeometry(rw * 1.5, rw * 0.9, 0.016), strap = new T.BoxGeometry(rw * 0.8, cl, 0.003); strap.translate(0, -cl / 2, 0);
      const tails = [-1, 1].map((s) => { const tl = (LK.cord + H + 0.12) * (s > 0 ? 0.84 : 1), g = new T.BoxGeometry(rw, tl, 0.003); g.translate(0, -tl / 2, 0); g.rotateZ(s * 0.07); g.translate(s * rw * 0.45, 0, -0.008); return g; });
      return joinGroups(T, [knot, strap, ...tails]);
    })();
    return joinGroups(T, [f, b, c]);
  })();
  const cordMat = LK.ribbon ? new T.MeshStandardMaterial({ color: LK.cordColor, roughness: 0.6, emissive: LK.cordColor, emissiveIntensity: 0.05, side: T.DoubleSide }) : new T.MeshBasicMaterial({ color: LK.cordColor });
  const fadeTo = new T.Color(0xe6dfcc);
  const PW = LK.px || 256, PH = Math.round((PW * H) / W);
  const glowOf = (map) => (LK.glow ? { emissive: LK.glow, emissiveMap: map, emissiveIntensity: LK.glowI ?? 1 } : {}); // look.glow: 종이 등처럼 스스로 빛나는 그림
  const defArt = (g, w, h, k) => { woodGrain(g, w, h, '#cfa36b', 3 + k); pawPrint(g, w / 2, h * 0.6, h * 0.32, k ? 'rgba(160,40,40,.75)' : 'rgba(70,45,30,.7)'); };
  const backTex = canvasTex(T, 128, Math.round((128 * H) / W), (g, w, h) => woodGrain(g, w, h, '#c79a60', 9));
  const backMat = new T.MeshStandardMaterial({ map: backTex, roughness: 0.85, side: T.FrontSide });
  const artMats = [0, 1].map((k) => { const map = canvasTex(T, PW, PH, (g, w, h) => { (LK.art || defArt)(g, w, h, k); if (LK.shape === 'ema') { g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(w / 2, h * 0.16, 5, 0, 6.283); g.fill(); } }); return new T.MeshStandardMaterial({ map, roughness: 0.85, ...glowOf(map) }); });
  // 남들 판 (미리 걸린 것) + 내 판
  const alive = (r) => !life || Date.now() - r.t < life * 1000;
  const mineList = () => load(key + '-list', []).filter((r) => r && r.text != null && alive(r)).slice(-keep);
  const order = S.map((s, i) => i).filter((i) => S[i][3] > 0).sort((a, b) => { const sa = S[a], sb = S[b], mid = h0 + Math.floor(rows / 2) * dh; return Math.abs(sa[1] - mid) - Math.abs(sb[1] - mid) || Math.abs(sa[0]) - Math.abs(sb[0]); });
  const mineSlots = order.slice(0, keep), taken = new Set(mineSlots);
  const fillIdx = S.map((s, i) => i).filter((i) => !taken.has(i) && rnd() < fillRatio);
  const inst = [0, 1].map((k) => { const ids = fillIdx.filter((_, j) => j % 2 === k), m = new T.InstancedMesh(plaque, [artMats[k], backMat, cordMat], Math.max(1, ids.length)); m.count = ids.length; m.name = name + '-plaques' + k; m.userData.ids = ids; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; group.add(m); return m; });
  const ph = S.map(() => rnd() * 6.283), tilt = S.map(() => (rnd() - 0.5) * 0.35);
  const own = [];
  const mineTex = (r) => canvasTex(T, PW, PH, (g, w, h) => {
    if (LK.mine) { LK.mine(g, w, h, { text: r.text, date: new Date(r.t) }); return; }
    woodGrain(g, w, h, '#d8b07a', 5); g.fillStyle = '#2b1d14'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 26px "Noto Sans KR","Noto Sans JP",sans-serif'; const lines = wrapLines(g, r.text || '♡', w * 0.82, 3);
    lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.55 + (i - (lines.length - 1) / 2) * 30));
    const d = new Date(r.t); g.font = '18px sans-serif'; g.fillStyle = 'rgba(43,29,20,.7)'; g.fillText(`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, w / 2, h * 0.9);
    if (LK.shape === 'ema') { g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(w / 2, h * 0.16, 5, 0, 6.283); g.fill(); }
  });
  function addMine(r, k) {
    const i = mineSlots[k]; if (i == null) return;
    const age = life ? Math.min(1, (Date.now() - r.t) / (life * 1000)) : 0, cm = age > 0.05 ? cordMat.clone() : cordMat; // 낡은 리본은 바램
    if (cm !== cordMat) { cm.color.lerp(fadeTo, age * 0.7); if (cm.emissive) cm.emissive.copy(cm.color); }
    const map = mineTex(r), mesh = new T.Mesh(plaque, [new T.MeshStandardMaterial({ map, roughness: 0.85, emissive: 0x2a1a08, emissiveIntensity: 0.25, ...glowOf(map) }), backMat, cm]);
    mesh.name = name + '-mine'; mesh.castShadow = true; group.add(mesh); own.push({ mesh, i });
  }
  mineList().forEach((r, k) => addMine(r, k));
  refreshShadow();

  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  const swing = (i, t) => q.setFromEuler(e.set(Math.sin(t * 1.7 + ph[i]) * 0.06, (S[i][3] > 0 ? 0 : Math.PI) + S[i][4] + tilt[i] * 0.3, tilt[i] * 0.2 + Math.sin(t * 1.3 + ph[i]) * 0.03));
  function update(t) {
    for (const m of inst) { m.userData.ids.forEach((i, j) => { const s = S[i]; m.setMatrixAt(j, m4.compose(v.set(s[0], s[1], s[2]), swing(i, t), one)); }); m.instanceMatrix.needsUpdate = true; }
    for (const p of own) { const s = S[p.i]; p.mesh.position.set(s[0], s[1], s[2]); p.mesh.quaternion.copy(swing(p.i, t)); }
  }
  update(0);
  let busy = false;
  async function onPick() {
    if (busy) return true; const li = L();
    if (perDay && day.n >= perDay) { say(fill(pickLang(txt.limit, li), { max: perDay })); return true; }
    busy = true; const text = await askText(ask, pickLang(txt.ask, li), '', LK.maxChars); busy = false;
    if (!text) return true; // 취소 · 빈 글
    const n = day.add(), list = [...mineList(), { t: Date.now(), text }].slice(-keep);
    save(key + '-list', list);
    for (const p of own) { group.remove(p.mesh); freeMine(p); } own.length = 0;
    list.forEach((r, k) => addMine(r, k)); update(performance.now() / 1000); refreshShadow(); sfx('clack', { muted });
    say(fill(pickLang(n === 1 ? txt.first : txt.more, li), { n, max: perDay }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, mineCount: () => own.length,
    pickables: [{ mesh: group, kind, onPick }],
    dispose() { parent.remove(group); for (const p of own) { group.remove(p.mesh); freeMine(p); } disposeTree(group); },
  };
  function freeMine(p) { p.mesh.material[0].map.dispose(); p.mesh.material[0].dispose(); if (p.mesh.material[2] !== cordMat) p.mesh.material[2].dispose(); }
}

// =====================================================================
// 4) 큰 종 (일본 범종 · 한국 동종 · 그 밖의 종)
// =====================================================================
// 종루 기준(이 group): 종은 (0, hangY) 에 매달리고 몸통이 아래로 bellH. 당목은 +x 쪽(사람이 서는 쪽)에서 종 옆구리를 침.
// towerModel / bellModel: glb (Blender로 맞춘 실제 크기. 종루 = 바닥 가운데가 원점, 종 = 꼭대기 고리가 원점). 없으면 코드로 만든 종루 · 종.
// txt: { first, more } — {n}
export function createBell(o) {
  const {
    T, parent, notify = () => {}, langIdx = 0, surfaceAt = () => 0, loadGLTF = null, assetBase = '', refreshShadow = () => {},
    name = 'bell', kind = 'bell', x = 0, z = 0, ry = 0, towerModel = null, bellModel = null,
    bellH = 1.5, bellR = 0.5, hangY = 3.6, towerW = 3.6, key = 'psw-bell', txt = {}, onDone = null, muted = siteMuted, f0 = 110, long = 9, look = {},
  } = o;
  const LK = { wood: 0x5c2a1e, stone: 0x9a968c, roof: 0x3d4144, bronze: 0x4b4636, rope: 0xd8c9a8, log: 0xc9a77a, ring: 0xffd27a, ...look };
  const L = langFn(langIdx), say = sayer(notify), day = daily(key);
  const group = new T.Group(); group.name = name; group.position.set(x, surfaceAt(x, z), z); group.rotation.y = ry; parent.add(group);
  const std = (c, r = 0.8, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  // 코드 종루 (hangY = 땅에서 종 꼭대기까지. 코드 종루도 모델 종루도 같은 뜻)
  const towerCode = new T.Group(); towerCode.name = name + '-tower-code'; group.add(towerCode);
  {
    const wm = std(LK.wood), sm = std(LK.stone, 0.9), rm = std(LK.roof, 0.7), Wd = towerW, B = 0.45, top = hangY + 0.5;
    const add = (geo, mat, px, py, pz, rx = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; towerCode.add(m); };
    add(new T.BoxGeometry(Wd + 1.0, B, Wd + 1.0), sm, 0, B / 2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new T.CylinderGeometry(0.13, 0.15, top - B, 10), wm, (sx * Wd) / 2, (top + B) / 2, (sz * Wd) / 2);
    for (const s of [-1, 1]) { add(new T.BoxGeometry(Wd + 0.4, 0.22, 0.2), wm, 0, top - 0.1, (s * Wd) / 2); add(new T.BoxGeometry(0.2, 0.22, Wd + 0.4), wm, (s * Wd) / 2, top - 0.1, 0); }
    add(new T.BoxGeometry(Wd + 0.4, 0.24, 0.24), wm, 0, hangY + 0.12, 0);
    for (const s of [-1, 1]) add(new T.BoxGeometry(Wd + 2.0, 0.12, Wd * 0.62 + 0.6), rm, 0, top + 0.62, s * (Wd * 0.3 + 0.1), s * 0.55);
    add(new T.BoxGeometry(Wd + 2.1, 0.18, 0.22), rm, 0, top + 1.02, 0);
  }
  // 종 (꼭대기 = 피벗)
  const pivot = new T.Group(); pivot.position.set(0, hangY, 0); group.add(pivot);
  const bellCode = (() => {
    const pr = [[0.0, 0], [0.58, 0], [0.78, -0.03], [0.9, -0.1], [0.93, -0.3], [0.95, -0.6], [0.99, -0.9], [1.03, -1.0], [0.9, -1.0], [0.88, -0.9], [0.86, -0.3], [0.0, -0.06]].map(([r, y]) => new T.Vector2(r * bellR, y * bellH));
    const P = [part(T, new T.LatheGeometry(pr, 40), LK.bronze)];
    for (let k = 0; k < 4; k++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const th = ((k + 0.5) / 4) * Math.PI * 2 + (a - 1) * 0.13, yy = -bellH * (0.12 + b * 0.07), rr = bellR * 0.94; P.push(part(T, new T.SphereGeometry(bellR * 0.035, 6, 4), LK.bronze, Mx(T, Math.cos(th) * rr, yy, Math.sin(th) * rr))); }
    for (const yy of [-0.36, -0.64]) P.push(part(T, new T.TorusGeometry(bellR * 0.955, bellR * 0.02, 4, 40), LK.bronze, Mx(T, 0, yy * bellH, 0, Math.PI / 2)));
    P.push(part(T, new T.TorusGeometry(bellR * 0.18, bellR * 0.06, 6, 14), LK.bronze, Mx(T, 0, bellR * 0.18, 0)));
    const m = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.85 })); m.name = name + '-bell-code'; return m;
  })();
  pivot.add(bellCode);
  // 당목 (사람 쪽 +x) + 줄 2개
  const logLen = 1.5, logR = 0.09, logY = -bellH * 0.68, tipX = bellR + 0.1;
  const logG = new T.CylinderGeometry(logR, logR, logLen, 12); logG.rotateZ(Math.PI / 2);
  const log = new T.Mesh(logG, std(LK.log, 0.7)); log.name = name + '-log'; group.add(log);
  const ropeG = new T.CylinderGeometry(0.015, 0.015, 1, 5); ropeG.translate(0, -0.5, 0);
  const ropes = [0, 1].map(() => { const r = new T.Mesh(ropeG, std(LK.rope, 0.9)); r.name = name + '-rope'; group.add(r); return r; });
  // 퍼지는 빛 고리 2개
  const ringMat = new T.MeshBasicMaterial({ color: LK.ring, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const rings = [0, 1].map(() => { const g = new T.RingGeometry(0.96, 1, 64); g.rotateX(-Math.PI / 2); const m = noPick(new T.Mesh(g, ringMat.clone())); m.visible = false; m.position.y = hangY + logY * 0.7; group.add(m); return m; });
  // 모델 받기
  let disposed = false;
  if (loadGLTF && towerModel) loadGLTF(assetBase + towerModel).then((g) => { if (disposed) return; g.scene.traverse((n) => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); group.add(g.scene); group.remove(towerCode); disposeTree(towerCode); refreshShadow(); }).catch((e) => console.warn(`[${name}] 종루 모델 못 받음 → 코드 종루`, e));
  if (loadGLTF && bellModel) loadGLTF(assetBase + bellModel).then((g) => { if (disposed) return; g.scene.traverse((n) => { if (n.isMesh) { n.castShadow = false; n.receiveShadow = true; } }); pivot.add(g.scene); pivot.remove(bellCode); disposeTree(bellCode); }).catch((e) => console.warn(`[${name}] 종 모델 못 받음 → 코드 종`, e));
  const up = new T.Vector3(0, 1, 0), dir = new T.Vector3();
  function placeLog(d) { // d: 당목이 쉬는 자리에서 사람 쪽으로 물러난 거리 (- 면 종에 닿음)
    const cy = pivot.position.y + logY, cx = tipX + logLen / 2 + d, beamY = pivot.position.y + 0.2;
    log.position.set(cx, cy, 0);
    ropes.forEach((r, k) => { const ex = cx + (k ? 0.45 : -0.45), bx = tipX + logLen / 2 + (k ? 0.45 : -0.45); r.position.set(bx, beamY, 0); dir.set(ex - bx, cy - beamY, 0); r.scale.set(1, dir.length(), 1); r.quaternion.setFromUnitVectors(up, dir.normalize().negate()); });
  }
  placeLog(0); refreshShadow();
  let anim = null; const PULL = 0.9, SWING = 0.24;
  function update(t) {
    if (!anim) return;
    if (anim.t0 == null) anim.t0 = t;
    const tau = t - anim.t0;
    let d = 0;
    if (tau < PULL) { const k = tau / PULL; d = 0.7 * (1 - (1 - k) ** 3); }
    else if (tau < PULL + SWING) { const k = (tau - PULL) / SWING; d = 0.7 - 0.76 * k * k; }
    else {
      const u = tau - PULL - SWING;
      if (!anim.hit) { anim.hit = true; sfx('bell', { muted, f0, long }); rings.forEach((r) => (r.visible = true)); }
      d = Math.max(-0.02, 0.32 * Math.exp(-2.4 * u) * Math.sin((Math.PI * u) / 0.7));
      pivot.rotation.z = -0.03 * Math.exp(-u / 2) * Math.sin((2 * Math.PI * u) / 1.8);
      rings.forEach((r, k) => { const uu = Math.max(0, u - k * 0.35), kk = Math.min(1, uu / 2.6), s = bellR + kk * 6; r.scale.set(s, 1, s); r.material.opacity = 0.55 * (1 - kk) ** 2 * (uu > 0 ? 1 : 0); });
      if (u > 3.2) { anim = null; pivot.rotation.z = 0; rings.forEach((r) => (r.visible = false)); d = 0; }
    }
    placeLog(d);
  }
  function onPick() {
    if (anim) return true; // 울리는 중
    anim = { t0: null, hit: false };
    const n = day.add(), li = L();
    say(fill(pickLang(n === 1 ? txt.first : txt.more, li), { n }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, ringing: () => !!anim,
    pickables: [{ mesh: group, kind, onPick }],
    dispose() { disposed = true; parent.remove(group); disposeTree(group); },
  };
}
