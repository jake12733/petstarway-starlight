// 테마1 1만 칸 넓히기 배치 숫자 (2026-12-22 태현님 결정: 벚꽃 정원 마을 한 겹 + 달빛 회랑 테두리)
// 그림 없이 숫자만 만든다: 새 정원 10곳(정원 11~21, 14 없음, 360칸씩) · 달빛 회랑 칸(양쪽 벽 6줄) · 쉼터 정자 5곳 · 걸음 막힘 · 바닥 높이.
// 지금 정원 10곳 · 자리 번호(T2-G01~G10)는 그대로. 새 자리 번호: 정원 T2-G11-W01-R1-C01, 회랑 T2-L1A-W01-R1-C01(구간 1~6, A 안쪽 벽 · B 바깥 벽).
// 시험: node src/t1x-plan.js --selftest
import {createLayout} from './layout.js';

const rad = (d) => d * Math.PI / 180, TAU = Math.PI * 2;
const wrap = (a) => { a %= TAU; return a < 0 ? a + TAU : a; };
export const T1X = Object.freeze({
  ids: [11, 12, 13, 15, 16, 17, 18, 19, 20, 21], // 보이는 이름에 4 안 쓰기(정원 14 없음)
  ring: 52, first: 40, last: 320, columns: 12, tiers: 6, radius: 8.32, // 정원: 원본 크기(그릴 때 1.25배 = 반지름 10.4m)
  cloister: { center: 70, width: 5, gate: 6, pavilion: 3, cols: 10, gap: 0.1 }, // 회랑: 가운데 줄 반지름 · 통로 폭 · 입구/정자 반폭(m)
  pavilionPairs: [0, 2, 4, 6, 8], // 쉼터 정자: 이 정원과 다음 정원 사이(들어가는 길이 정원 틈과 이어짐)
});

const memo = new WeakMap();
// 걸을 수 있는 경계 · 숲 고리를 회랑 바깥까지 넓힘. 설정 파일(layout-config.json, 태그 없이 불러옴)은 그대로 두어 캐시에 옛 파일이 남아도 어긋나지 않게 함
export function widenT1x(c) { const b = planT1x(c).boundary; c.worldBoundary = Math.max(c.worldBoundary || 34, b); c.forestRadius = Math.max(c.forestRadius || 40, Math.ceil(b + 6)); return c; }
export function planT1x(c) {
  if (memo.has(c)) return memo.get(c);
  const k = c.nicheScale || 1, s0 = c.sourceGeometry || c, ar = c.avatar?.radius ?? 0.22;
  const cap = s0.wallHeight - s0.baseHeight - s0.tiers * s0.rowPitch, lip = s0.gardenEnvelopeRadius - s0.gardenRadius;
  // 새 정원: 지금 정원과 같은 말굽 돌벽(벽 5면), 벽마다 12칸 × 6줄
  const src = { ...s0, gardenCount: 10, wallsPerGarden: 5, columns: T1X.columns, tiers: T1X.tiers, gardenRadius: T1X.radius, floorRadius: T1X.radius, wallHeight: s0.baseHeight + T1X.tiers * s0.rowPitch + cap, gardenEnvelopeRadius: T1X.radius + lip, gardenDistance: T1X.ring / k, gardenFirstAngle: T1X.first, gardenLastAngle: T1X.last };
  const cfg = { ...c, gardenCount: 10, wallsPerGarden: 5, columns: T1X.columns, tiers: T1X.tiers, gardenRadius: T1X.radius * k, floorRadius: T1X.radius * k, wallHeight: (src.wallHeight - s0.baseHeight) * k + s0.baseHeight, gardenEnvelopeRadius: src.gardenEnvelopeRadius * k, gardenDistance: T1X.ring, gardenFirstAngle: T1X.first, gardenLastAngle: T1X.last, sourceGeometry: src };
  const gl = createLayout(cfg);
  gl.gardens.forEach((g, i) => { g.num = T1X.ids[i]; g.id = 'G' + g.num; });
  for (const s of gl.slots) { const g = gl.gardens[s.garden - 1]; s.num = g.num; s.id = `T2-${g.id}-${s.id.split('-').slice(2).join('-')}`; }
  gl.slotById = new Map(gl.slots.map((s) => [s.id, s]));

  // 달빛 회랑: 지붕 있는 통로 한 바퀴, 안쪽 벽(A, 칸이 바깥을 봄) · 바깥 벽(B, 칸이 안쪽을 봄). 벽 한 칸 묶음 = 10칸 × 6줄 평평한 벽
  const C = T1X.cloister, pitch = s0.columnPitch * k, row = s0.rowPitch * k, bayW = C.cols * pitch;
  const plinth = 0.20 * k, back = 0.645 * k, drop = 0; // 벽 기준면에서 받침 앞 · 벽 뒤 거리(바닥은 정원과 같은 돌판 .005)
  const Rin = C.center - C.width / 2 - plinth, Rout = C.center + C.width / 2 + plinth;
  const ga = gl.gardens.map((g) => g.angle);
  const gaps = [{ a: 0, half: C.gate, kind: 'gate' }, ...T1X.pavilionPairs.map((i) => ({ a: (ga[i] + ga[i + 1]) / 2, half: C.pavilion, kind: 'pavilion' }))].sort((p, q) => p.a - q.a);
  const bays = [], slots = [], spans = { A: [], B: [] };
  for (const side of ['A', 'B']) {
    const R = side === 'A' ? Rin : Rout;
    for (let s = 0; s < gaps.length; s++) {
      const g0 = gaps[s], g1 = gaps[(s + 1) % gaps.length], start = g0.a + g0.half / R, end = (s + 1 < gaps.length ? g1.a : g1.a + TAU) - g1.half / R;
      const len = (end - start) * R, n = Math.floor((len + C.gap) / (bayW + C.gap)), used = n * bayW + (n - 1) * C.gap, off = (len - used) / 2;
      for (let i = 0; i < n; i++) {
        const theta = start + (off + bayW / 2 + i * (bayW + C.gap)) / R, yaw = side === 'A' ? theta + Math.PI : theta;
        const bay = { code: `L${s + 1}${side}-W${String(i + 1).padStart(2, '0')}`, seg: s + 1, side, n: i + 1, theta, R, yaw, x: Math.sin(theta) * R, z: Math.cos(theta) * R, y: s0.baseHeight * (1 - k) - drop };
        bay.index = bays.length; bays.push(bay);
        for (let r = 1; r <= T1X.tiers; r++) for (let col = 1; col <= C.cols; col++) {
          const lx = bayW / 2 - (col - 0.5) * pitch, x = bay.x + Math.cos(yaw) * lx, z = bay.z - Math.sin(yaw) * lx;
          slots.push({ id: `T2-${bay.code}-R${r}-C${String(col).padStart(2, '0')}`, cloister: true, bay: bay.index, seg: bay.seg, side, wall: bay.code.slice(1), row: r, col, x, y: bay.y + k * (s0.baseHeight + (r - 0.5) * s0.rowPitch), z, yaw, local: { x: lx, z: 0 } });
        }
      }
      if (n) spans[side].push([start + off / R, start + (off + used) / R]);
    }
  }
  const cloister = { Rin, Rout, center: C.center, width: C.width, bayW, pitch, row, plinth, back, drop, gaps, bays, slots, spans, slotById: new Map(slots.map((s) => [s.id, s])) };
  cloister.pavilions = gaps.filter((g) => g.kind === 'pavilion').map((g) => ({ a: g.a, x: Math.sin(g.a) * C.center, z: Math.cos(g.a) * C.center }));
  cloister.posts = cloister.pavilions.flatMap((p) => [-1, 1].flatMap((u) => [-1, 1].map((v) => { const r = C.center + u * 1.75, a = p.a + v * 1.75 / C.center; return { x: Math.sin(a) * r, z: Math.cos(a) * r, r: 0.16 }; })));
  for (const s of [-1, 1]) { const a = s * C.gate / Rin; cloister.posts.push({ x: Math.sin(a) * (Rin - 0.3), z: Math.cos(a) * (Rin - 0.3), r: 0.3 }); }
  const boundary = Rout + back + 0.3;

  // 정원마다 수국 화단: 벽 이음 4곳만(2026-12-22 태현님: 모래 위 벽 뒤 꽃은 빼고, 화단 수를 줄여 정원마다 같은 자리에 고르게. 입구 양옆은 뺌)
  const flowers = [];
  for (const g of gl.gardens) {
    const add = (lx, lz, size) => flowers.push({ garden: g.num, x: g.x + Math.cos(g.angle) * lx + Math.sin(g.angle) * lz, z: g.z - Math.sin(g.angle) * lx + Math.cos(g.angle) * lz, size });
    const R = cfg.gardenRadius;
    for (let w = 0; w < 4; w++) { const a = (g.walls[w].end + g.walls[w + 1].start) / 2; add(Math.sin(a) * (R - 1.25), Math.cos(a) * (R - 1.25), 0.55); }
  }

  // 새 정원 등불(벽 한가운데 앞, 원본 좌표 = 빛 굽기용) · 표지석(입구 왼쪽)
  const lampLocal = gl.gardens[0].walls.map((w) => ({ x: Math.sin(w.angle) * (src.gardenRadius - 1.3), z: Math.cos(w.angle) * (src.gardenRadius - 1.3), y: 0.22 }));
  const toW = (g, lx, lz) => ({ x: g.x + Math.cos(g.angle) * lx + Math.sin(g.angle) * lz, z: g.z - Math.sin(g.angle) * lx + Math.cos(g.angle) * lz });
  const lamps = gl.gardens.flatMap((g) => lampLocal.map((l) => ({ ...toW(g, l.x * k, l.z * k), garden: g.num })));
  const signs = gl.gardens.map((g) => ({ ...toW(g, 3.4, -9.3), num: g.num, angle: g.angle }));
  const gardenHit = (x, z) => {
    for (const g of gl.gardens) {
      const dx = x - g.x, dz = z - g.z; if (dx * dx + dz * dz > (cfg.gardenEnvelopeRadius + 0.5) ** 2) continue;
      const cs = Math.cos(g.angle), sn = Math.sin(g.angle), lx = cs * dx - sn * dz, lz = sn * dx + cs * dz, d = Math.hypot(lx, lz), a = Math.atan2(lx, lz);
      if (d > cfg.gardenRadius - 0.155 * k - ar && d < cfg.gardenRadius + cfg.wallThickness + 0.23 && Math.abs(a) < gl.totalArc / 2 + 0.04) return true;
      if (Math.abs(lx + 2.45 * k) < 1.0 * k && Math.abs(lz + 2.5 * k) < 0.45 * k) return true; // 벤치
    }
    return false;
  };
  const inSpan = (list, th, r) => list.some(([a, b]) => { const m = (ar + 0.05) / r, t = wrap(th - a + m); return t <= (b - a) + 2 * m; });
  function blocked(x, z) {
    const r = Math.hypot(x, z);
    if (r < 39) return false; // 지금 정원 쪽은 원래 막힘 그대로
    if (r < 65 && gardenHit(x, z)) return true;
    if (r > Rin - back - ar - 0.2) {
      const th = wrap(Math.atan2(x, z));
      if (r < Rin + plinth + ar + 0.15 && inSpan(spans.A, th, r)) return true;
      if (r > Rout - plinth - ar - 0.15 && inSpan(spans.B, th, r)) return true;
      for (const p of cloister.posts) if ((x - p.x) ** 2 + (z - p.z) ** 2 < (p.r + ar) ** 2) return true;
    }
    for (const f of flowers) if ((x - f.x) ** 2 + (z - f.z) ** 2 < (f.size * 0.75 + ar - 0.04) ** 2) return true;
    for (const l of lamps) if ((x - l.x) ** 2 + (z - l.z) ** 2 < (0.17 + ar) ** 2) return true;
    for (const p of signs) if ((x - p.x) ** 2 + (z - p.z) ** 2 < (0.52 + ar) ** 2) return true;
    return false;
  }
  // 돌길(돌판 바닥) 모양 = 부드럽게 합친 거리장(안쪽이 음수). 지금 정원 뒤와 새 정원 앞 사이에 둘레 길(반지름 38.9, 폭 3m)을 두르고
  // 입구 쪽(±20°)은 추억 공방과 입구 나무(landscape.js 의 (±13, 41))를 피해 바깥(45.8)으로 휘게 함. 둘레 길에서 새 정원 앞 길 · 정자 길 · 대문 길이 갈라지고, 지금 입구 길(z 36~44)과도 이어짐.
  // 길끼리 만나는 곳은 smin 으로 둥글게(모래를 안 밟고 이어짐: 자체 시험에서 0.5m 격자로 확인).
  const ringR = (th) => { const a = Math.abs(wrap(th + Math.PI) - Math.PI), t = Math.min(1, Math.max(0, (a - rad(20)) / rad(10))); return 38.9 + 6.9 * (1 - t * t * (3 - 2 * t)); };
  const segD = (x, z, s) => { const vx = s[2] - s[0], vz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * vx + (z - s[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - s[0] - vx * t, z - s[1] - vz * t) - s[4]; };
  const smin = (a, b, k = 2.4) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const polar = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  const spokes = [[0, 36, 0, 44, (c.mainPathWidth || 3.6) / 2], [0, ringR(0), 0, Rin + 0.4, 1.8]]; // 지금 입구 길(이어지는 모양만) · 대문 길
  for (const p of cloister.pavilions) spokes.push([...polar(p.a, ringR(p.a)), ...polar(p.a, Rin + 0.4), 1.3]); // 정자 길
  for (const g of gl.gardens) { const a = Math.atan2(g.x, g.z); spokes.push([...polar(a, ringR(a)), ...polar(a, Math.hypot(g.x, g.z) - cfg.gardenRadius + 2), 1.9]); } // 새 정원 앞 길
  function floorSdf(x, z) {
    const r = Math.hypot(x, z);
    let d = smin(Math.abs(r - ringR(Math.atan2(x, z))) - 1.5, Math.abs(r - (Rin + Rout) / 2) - ((Rout - Rin) / 2 - 0.1)); // 둘레 길 · 회랑 통로
    for (const sp of spokes) d = smin(d, segD(x, z, sp));
    for (const g of gl.gardens) d = smin(d, Math.hypot(x - g.x, z - g.z) - (cfg.gardenRadius - 0.15));
    return d;
  }
  const floorAt = (x, z) => Math.hypot(x, z) > 35 && floorSdf(x, z) < 0;
  function groundAt(x, z) { return floorAt(x, z) ? 0.005 : null; }
  // 지금 있는 곳: 새 정원 번호 또는 회랑
  function where(x, z) {
    for (const g of gl.gardens) if (Math.hypot(x - g.x, z - g.z) < cfg.gardenRadius) return { kind: 'garden', num: g.num };
    const r = Math.hypot(x, z); if (r > Rin - 0.5 && r < Rout + 1) return { kind: 'cloister' };
    return null;
  }
  // 모래 빈터 수국 화단(2026-12-22 태현님 '이런 부분도 허전해서 화단을 적당히'): 둘레 길 · 대문 길 · 정자 길 · 정원 앞 길 옆 1.3~2.6 m 모래에 7.5 m 간격.
  // 정원 벽 뒤 모래(12-22 '벽 뒤 꽃은 빼고') · 입구 나무 둘레 · 정원 화단 4 m 안은 뺌. 1 m 격자, 한 번만 계산(memo).
  { const gR = cfg.gardenRadius + 1.8, trees = [[-14.8, 45.8], [13, 41], [-17, 35], [13, 35]], gA = gl.gardens.map((g) => Math.atan2(g.x, g.z)), bed = [];
    const adiff = (p, q) => Math.abs(wrap(p - q + Math.PI) - Math.PI);
    for (let x = -Math.ceil(Rin); x <= Rin; x++) for (let z = -Math.ceil(Rin); z <= Rin; z++) {
      const r = Math.hypot(x, z), th = Math.atan2(x, z); if (r < 40 || r > Rin - back - 1.4) continue;
      const d = floorSdf(x, z), island = d > 5.5 && r < Rin - back - 4; if (!island && (d < 1.3 || d > 2.6)) continue; // 길 옆 · 넓은 모래 가운데(섬)
      if (gl.gardens.some((g) => Math.hypot(x - g.x, z - g.z) < gR) || (r > 57 && gA.some((ga) => adiff(th, ga) < 0.24))) continue;
      if (trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 3) || blocked(x, z)) continue;
      bed.push([x, z, th, r, island]);
    }
    bed.sort((p, q) => (p[2] - q[2]) || (p[3] - q[3]));
    const picked = []; for (const p of [...bed.filter((b) => !b[4]), ...bed.filter((b) => b[4])]) if (picked.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > (p[4] && q[4] ? 10 : p[4] ? 6.5 : 7.5)) && flowers.every((f) => Math.hypot(p[0] - f.x, p[1] - f.z) > 4)) picked.push(p);
    picked.forEach(([x, z, , , island], i) => flowers.push({ garden: 0, sand: true, x, z, size: island ? 0.95 : i % 3 === 1 ? 0.8 : 0.65, yaw: i * 2.4 }));
  }
  const out = { config: cfg, sourceConfig: src, layout: gl, gardens: gl.gardens, cloister, flowers, lampLocal, lamps, signs, toW, boundary, blocked, groundAt, floorAt, floorSdf, ringR, where, counts: { gardens: gl.slots.length, cloister: slots.length, total: gl.slots.length + slots.length } }; memo.set(c, out); return out;
}

// ---------- node 시험: 칸 수 · 번호 겹침 · 자리 겹침 · 입구 길
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const fs = await import('node:fs'), url = await import('node:url'), path = await import('node:path');
  const here = path.dirname(url.fileURLToPath(import.meta.url)), c = JSON.parse(fs.readFileSync(path.join(here, '..', 'layout-config.json'), 'utf8'));
  const old = createLayout(c), p = planT1x(widenT1x(c)), fail = [], ok = (v, m) => { if (!v) fail.push(m); };
  const all = [...old.slots.map((s) => s.id), ...p.layout.slots.map((s) => s.id), ...p.cloister.slots.map((s) => s.id)];
  ok(new Set(all).size === all.length, '자리 번호 겹침');
  ok(all.length >= 10000, '전체 칸 1만 미만: ' + all.length);
  ok(!p.gardens.some((g) => /4/.test(String(g.num))), '정원 번호에 4');
  ok(p.layout.slots.every((s) => /^T2-G\d{2}-W\d{2}-R\d-C\d{2}$/.test(s.id)), '정원 자리 번호 모양');
  ok(p.cloister.slots.every((s) => /^T2-L[1-6][AB]-W\d{2}-R[1-6]-C(0[1-9]|10)$/.test(s.id) && !/^T2-G|^T2-M/.test(s.id)), '회랑 자리 번호 모양');
  const env = p.config.gardenEnvelopeRadius;
  for (let i = 0; i < p.gardens.length; i++) for (let j = i + 1; j < p.gardens.length; j++) { const a = p.gardens[i], b = p.gardens[j]; ok(Math.hypot(a.x - b.x, a.z - b.z) > 2 * env + 2, `정원 ${a.num}·${b.num} 너무 가까움`); }
  ok(c.gardenDistance + c.gardenEnvelopeRadius + 3 < p.config.gardenDistance - env, '지금 정원과 새 정원 사이 3m 안 됨');
  ok(p.config.gardenDistance + env + 2 < p.cloister.Rin - p.cloister.back, '새 정원 뒤와 회랑 안쪽 벽 사이 2m 안 됨');
  for (const pv of p.cloister.pavilions) ok(p.gardens.every((g) => Math.hypot(g.x - Math.sin(pv.a) * 52, g.z - Math.cos(pv.a) * 52) > env + 1), '정자 길이 정원에 막힘');
  for (const b of [c.shop, c.desk]) ok(p.gardens.every((g) => Math.hypot(Math.max(0, Math.abs(g.x - b.x) - b.width / 2), Math.max(0, Math.abs(g.z - b.z) - b.depth / 2)) > env + 2), '공방 · 안내데스크와 겹침');
  { // 돌길 이어짐: (0, 40)에서 0.5m 격자로 돌길만 밟아 새 정원 · 정자 · 대문 · 회랑 곳곳에 닿는지
    const S = 0.5, B = Math.ceil(p.boundary) + 1, N = Math.round(2 * B / S) + 1, cell = (x, z) => Math.round((z + B) / S) * N + Math.round((x + B) / S), seen = new Uint8Array(N * N), q = [cell(0, 40)];
    const walk = (i) => { const x = (i % N) * S - B, z = Math.floor(i / N) * S - B; return p.floorAt(x, z); };
    seen[q[0]] = 1; while (q.length) { const i = q.pop(); for (const j of [i - 1, i + 1, i - N, i + N]) if (j >= 0 && j < N * N && !seen[j] && walk(j)) { seen[j] = 1; q.push(j); } }
    const goals = [...p.gardens.map((g) => [g.x, g.z, '정원 ' + g.num]), ...p.cloister.pavilions.map((v) => [v.x, v.z, '정자']), [0, (p.cloister.Rin + p.cloister.Rout) / 2, '대문'], ...Array.from({ length: 12 }, (_, i) => [Math.sin(i * Math.PI / 6) * 70, Math.cos(i * Math.PI / 6) * 70, '회랑 ' + i * 30 + '°'])];
    for (const [x, z, n] of goals) ok(seen[cell(x, z)], '돌길로 못 감: ' + n);
    ok(!p.floorAt(-8, 36) && !p.floorAt(-12, 38) && !p.floorAt(-4, 39), '둘레 길이 추억 공방에 걸침');
    for (const [x, z] of [[-14.8, 45.8], [13, 41], [-17, 35], [13, 35]]) ok(p.floorSdf(x, z) > 0.8, `둘레 길이 입구 나무(${x}, ${z})에 걸침`); // landscape.js makeForest 입구 나무
  }
  ok(c.worldBoundary >= p.boundary - 0.1 && c.forestRadius > p.boundary + 3, '설정 경계/숲 반지름이 회랑과 안 맞음: ' + c.worldBoundary + ' / ' + c.forestRadius);
  let entry = true; for (let z = 37; z < p.cloister.Rin + 2; z += 0.25) if (p.blocked(0, z)) entry = false; ok(entry, '입구에서 회랑 대문까지 길 막힘');
  let corridor = 0; for (let a = 0; a < 360; a += 0.5) { const t = rad(a); if (!p.blocked(Math.sin(t) * p.cloister.center, Math.cos(t) * p.cloister.center)) corridor++; } ok(corridor > 700, '회랑 통로가 끊김: ' + corridor);
  for (const pv of p.cloister.pavilions) { let pass = true; for (let r = 53; r < p.cloister.center; r += 0.25) if (p.blocked(Math.sin(pv.a) * r, Math.cos(pv.a) * r)) pass = false; ok(pass, '정자로 들어가는 길 막힘 ' + (pv.a * 180 / Math.PI).toFixed(1)); }
  const bySide = { A: 0, B: 0 }; for (const b of p.cloister.bays) bySide[b.side]++;
  ok(p.flowers.filter((f) => f.sand).every((f) => !p.floorAt(f.x, f.z)), '모래 화단이 돌길 위');
  console.log('모래 화단', p.flowers.filter((f) => f.sand).length);
  console.log(JSON.stringify({ old: old.slots.length, gardens: p.counts.gardens, cloister: p.counts.cloister, total: all.length, bays: bySide, Rin: +p.cloister.Rin.toFixed(2), Rout: +p.cloister.Rout.toFixed(2), boundary: +p.boundary.toFixed(2), pavilions: p.cloister.pavilions.map((v) => +(v.a * 180 / Math.PI).toFixed(1)), wallHeight: +p.config.wallHeight.toFixed(2), gardenRadius: p.config.gardenRadius }));
  if (fail.length) { console.log('실패:', fail.join(' / ')); process.exitCode = 1; } else console.log('시험 통과');
}
