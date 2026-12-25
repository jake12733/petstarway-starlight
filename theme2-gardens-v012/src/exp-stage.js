// 체험 무대 뼈대 exp-stage.js (2026-12-26, 테마4~8 체험 묶음이 같이 씀)
// court-exp.js(테마3)에서 쓰던 틀을 따로 묶어 둔 것: 자리 → 세계 좌표, 누르기 상자, 가까이 오면 실사 모델 받기,
// 앉거나 타서 보는 시점(버튼으로 내리기 · 걸으면 내림), 짧은 가락(사이트 음소거를 따름).
// three.js 는 인자 T 로 받음(import 없음). 점광원 없음. 움직이는 것은 그림자를 드리우지 않음(사이트 그림자 맵은 멈춰 있음).
// ry: 앞면(사람이 다가오는 쪽)이 보는 방향, 0 = +z.
import { pickLang, fill, radialTex, disposeTree, siteMuted } from './exp-kit.js?v=20261222s1';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';

export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const noPick = (m) => { m.raycast = () => {}; return m; };
// 자리 s 의 앞(ry) 기준 로컬 (lx, lz) 에 반폭 hx · hz 인 상자 → 세계 [x0, x1, z0, z1]
export function spotBox(s, lx, lz, hx, hz) {
  const c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0), x = s.x + lx * c + lz * n, z = s.z - lx * n + lz * c;
  if (Math.abs(n) > 0.5) [hx, hz] = [hz, hx];
  return [x - hx, x + hx, z - hz, z + hz];
}
// 매시 m0 분부터 len 분 동안 켜지는 하늘 · 물 구경거리: 켜져 있으면 시작부터 흐른 초, 아니면 -1
export function hourly(m0, len, d = new Date()) {
  const m = d.getMinutes(); if (m < m0 || m >= m0 + len) return -1;
  return (m - m0) * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
}

// 짧은 가락: notes = [[MIDI 음(0 이하면 쉼), 길이 초], ...]. 음소거면 0, 아니면 가락 길이(초)
let AC = null;
const VOICES = {
  pluck: [['triangle', 1, 0.5], ['sine', 2, 0.18]],
  bell: [['sine', 1, 0.42], ['sine', 2.76, 0.14], ['sine', 5.4, 0.05]],
  box: [['sine', 1, 0.36], ['sine', 4, 0.07]],
  organ: [['square', 1, 0.08], ['sine', 2, 0.2], ['sine', 1, 0.2]],
  wood: [['triangle', 1, 0.42], ['sine', 3.1, 0.12]],
  reed: [['sawtooth', 1, 0.07], ['sine', 1, 0.22]],
};
export function playNotes(notes, voice = 'pluck', vol = 0.22, decay = 2.2) {
  if (siteMuted()) return 0;
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return 0; }
  const ac = AC; if (ac.state === 'suspended') ac.resume?.();
  const out = ac.createGain(); out.gain.value = vol; out.connect(ac.destination);
  const t0 = ac.currentTime + 0.05; let t = t0;
  for (const [m, d] of notes) {
    if (m > 0) {
      const f = 440 * Math.pow(2, (m - 69) / 12), len = Math.max(0.35, d * decay);
      for (const [type, mul, v] of VOICES[voice] || VOICES.pluck) {
        const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
        o.type = type; o.frequency.setValueAtTime(f * mul, t);
        lp.type = 'lowpass'; lp.frequency.value = 3200;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05);
      }
    }
    t += d;
  }
  setTimeout(() => out.disconnect(), (t - ac.currentTime + 3) * 1000);
  return t - t0;
}

// o: 테마가 넘기는 인자 { T, parent, surfaceAt, notify, langIdx, player, onDone, spots }
// cfg: { name, TXT, SPOTS, dir, prefix } → 모델 주소 assets/<dir>/<prefix><k>-v1.glb
export function createStage(o, cfg) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, player = null, onDone = null, spots = {} } = o;
  const SP = { ...cfg.SPOTS, ...spots }, L = () => (typeof langIdx === 'function' ? langIdx() : langIdx) || 0;
  const group = new T.Group(); group.name = cfg.name; parent.add(group);
  const HIT = new T.MeshBasicMaterial({ visible: false });
  const V = (x, y, z) => new T.Vector3(x, y, z), E = (rx, ry, rz) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), E(rx, ry, rz), V(sx, sy, sz));
  const gy = (s) => (s.y ?? surfaceAt(s.x, s.z));
  const base = (s) => M4(s.x, gy(s), s.z, 0, s.ry || 0);
  const local = (s, x, y, z) => V(x, y, z).applyMatrix4(base(s));
  const timers = new Set(), busy = {}, pend = [];
  const blobMat = new T.MeshBasicMaterial({ map: radialTex(T, '0,0,0', 0.42, 0.2), transparent: true, depthWrite: false, opacity: 0.55 });
  const loader = new GLTFLoader();
  const S = {
    T, group, SP, L, HIT, V, E, M4, base, local, gy, surfaceAt, day: todayKey(), clock: 0, disposed: false, pickables: [],
    say: (s) => { if (s) notify(s); },
    tx: (k, s, v) => fill(pickLang(cfg.TXT[k][s], L()), v || {}),
    me: () => (player ? player() : null),
    done: (kind) => onDone?.({ kind }),
    add(m, pickable = true) { if (!pickable) noPick(m); if (m.isInstancedMesh || m.isPoints) m.frustumCulled = false; group.add(m); return m; },
    pick(mesh, kind, onPick) { S.pickables.push({ mesh, kind, onPick }); return mesh; },
    hitBox(s, w, h, d, x = 0, y = h / 2, z = 0) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), HIT); m.applyMatrix4(base(s).multiply(M4(x, y, z))); group.add(m); return m; },
    std: (color, rough = 0.85, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra }),
    mesh(geo, mat, m) { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.receiveShadow = true; return noPick(x); },
    body(...meshes) { const g = new T.Group(); for (const m of meshes) g.add(m); group.add(g); return g; },
    later(ms, f) { const id = setTimeout(() => { timers.delete(id); if (!S.disposed) f(); }, ms); timers.add(id); },
    quiet(k, ms) { if (busy[k] > S.clock) return true; busy[k] = S.clock + ms / 1000; return false; },
    blob(s, r, lx = 0, lz = 0) { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), blobMat); m.position.copy(local(s, lx, 0.012, lz)); m.renderOrder = 1; return S.add(m, false); },
    glow(rgb, a = 1, soft = 0.3) { return new T.SpriteMaterial({ map: radialTex(T, rgb, a, soft), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }); },
    // 실사 모델: 첫 메시 하나를 Float32 로 옮겨 담고(양자화 압축본 대비) fit 에 맞춰 크기 · 바닥 0 · 가운데로
    //   fit: { h | w | l | x (맞출 길이), rx · ry · rz (먼저 돌리기), mid (세로 가운데), rough, metal, side }
    model(k, fit, done) {
      loader.load(new URL(`../assets/${cfg.dir}/${cfg.prefix}${k}-v1.glb`, import.meta.url).href, (g) => {
        if (S.disposed) return;
        let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse((m) => { if (m.isMesh && !src) src = m; });
        if (!src) return;
        const geo = new T.BufferGeometry(), GET = ['getX', 'getY', 'getZ', 'getW'];
        for (const [name, a] of Object.entries(src.geometry.attributes)) { const n = a.itemSize, arr = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) arr[i * n + j] = a[GET[j]](i); geo.setAttribute(name, new T.BufferAttribute(arr, n)); }
        if (src.geometry.index) geo.setIndex(src.geometry.index.clone());
        geo.applyMatrix4(src.matrixWorld);
        if (fit.ry) geo.rotateY(fit.ry); if (fit.rx) geo.rotateX(fit.rx); if (fit.rz) geo.rotateZ(fit.rz);
        geo.computeBoundingBox();
        const bb = geo.boundingBox, sz = bb.getSize(V(0, 0, 0)), sc = fit.h ? fit.h / sz.y : fit.l ? fit.l / sz.z : fit.x ? fit.x / sz.x : fit.w / Math.max(sz.x, sz.z);
        geo.translate(-(bb.min.x + bb.max.x) / 2, fit.mid ? -(bb.min.y + bb.max.y) / 2 : -bb.min.y, -(bb.min.z + bb.max.z) / 2).scale(sc, sc, sc);
        if (!geo.attributes.normal) geo.computeVertexNormals();
        geo.computeBoundingBox(); geo.computeBoundingSphere();
        const mat = src.material; mat.metalness = fit.metal ?? 0; mat.roughness = fit.rough ?? 0.85; if (fit.side) mat.side = T.DoubleSide;
        done(geo, mat);
      }, undefined, () => {});
    },
    want(s, go, d = 60) { pend.push({ s, go, d }); },
    real(geo, mat, m, hide, parentObj = group) { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.receiveShadow = true; noPick(x); parentObj.add(x); if (hide) hide.visible = false; return x; },
  };

  // ---------- 앉거나 타서 보는 시점 ----------
  // v: { kind, dur, at: () => Vector3, look: () => Vector3, fov, off: [ko, en], onEnd }
  let view = null, ov = null, ovBtn = null;
  S.view = {
    start(v) {
      if (view) { S.view.end(); return false; }
      const p = S.me(); view = { ...v, t0: S.clock, px: p ? p.x : 0, pz: p ? p.z : 0 };
      if (!ov) {
        ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
        ovBtn = document.createElement('button'); ovBtn.type = 'button';
        ovBtn.style.cssText = 'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);pointer-events:auto;padding:9px 20px;border-radius:999px;border:1px solid rgba(255,230,180,.6);background:rgba(20,22,40,.78);color:#ffe9c0;font:700 14px system-ui;cursor:pointer';
        ovBtn.addEventListener('click', (e) => { e.stopPropagation(); S.view.end(); });
        ov.append(ovBtn); document.body.append(ov);
      }
      ovBtn.textContent = pickLang(v.off, L()); ov.style.display = 'block';
      return true;
    },
    end(silent = false) { if (!view) return; const v = view; view = null; if (ov) ov.style.display = 'none'; v.onEnd?.(); if (!silent) S.done(v.kind); },
    get on() { return !!view; },
    get kind() { return view ? view.kind : null; },
  };
  const wide = (cam, f) => (2 * Math.atan(Math.tan((f * Math.PI) / 360) * Math.max(1, 0.65 / cam.aspect)) * 180) / Math.PI;
  S.camera = (cam) => {
    if (!view) return false;
    const p = S.me();
    if ((p && Math.hypot(p.x - view.px, p.z - view.pz) > 1.0) || S.clock - view.t0 > view.dur) { S.view.end(); return false; }
    cam.position.copy(view.at()); cam.lookAt(view.look());
    const f = wide(cam, view.fov || 62); if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); }
    return true;
  };
  S.tick = (t) => {
    S.clock = t; const p = S.me();
    if (p && pend.length) for (let i = pend.length - 1; i >= 0; i--) { const q = pend[i]; if (Math.hypot(p.x - q.s.x, p.z - q.s.z) < q.d) { pend.splice(i, 1); q.go(); } }
  };
  S.dispose = () => {
    S.disposed = true; for (const id of timers) clearTimeout(id); timers.clear();
    S.view.end(true); ov?.remove(); parent.remove(group); disposeTree(group); HIT.dispose(); blobMat.map?.dispose(); blobMat.dispose();
  };
  return S;
}
