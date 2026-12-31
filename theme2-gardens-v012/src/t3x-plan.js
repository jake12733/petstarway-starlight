// 테마3 1만 칸 넓히기 J안 (2026-12-23 대표 결정 'j'): 별빛전 365칸 + 지하 별빛궁 5,000칸 + 별빛 신실 5,000칸.
// 숫자만 담은 배치표: 방(안내데스크 · 공방 실내와 같은 방식, 지하 y = ROOM_Y) 안 좌표, 칸 번호, 이름. 장면은 starlight-theme3-palace.js 가 이 표대로 만듦.
// 자리 번호: 지하 T3-B1-03A-25-2 (줄 01~10 · 면 A 북쪽/B 남쪽 · 칸 01~50 · 단 1~5), 신실 T3-S1-02-063-2 (면 01~08 · 칸 001~125 · 단 1~5).
// 칸 번호는 그 면을 바라보는 사람의 왼쪽부터. 구간 = 칸 25개씩 (데스크에서 나눠 보여 줌). 시험: node src/t3x-plan.js --selftest
export const CELL = { w: 0.7, h: 0.56, y0: 0.45, rows: 5, dep: 0.36, seg: 25 };
// (2026-12-31 대표 '한국테마도 지하뿐만 아니라 기존 추모관도 내부크기를 키워줘') 칸 · 번호 그대로, 줄 사이 길 4.2→5.7m · 가운데 길 3→4.4m · 옆 길 2→3.3m, 방 42×56 → 46×70
export const VAULT = { cx: 0, cz: -38, /* 별빛전(정전 zC -38, 2026-12-31 1.2배로 넓히며 -36.5 → -38) 바로 밑 (대표 요청) */ W: 46, D: 70, H: 4.8, lines: 10, z0: -31, dz: 6.5, gap: 2.2 };
// (2026-12-31) 신실도: 장 사이 길 2.8→4.2m · 구간 사이 2.2→3m · 남쪽 벽 문 앞 3→4m, 방 102×15 → 108×20
export const SHRINE = { cx: 0, cz: -63.5, W: 108, D: 20, H: 5.4, lineZ: [-5, 0, 5], segGap: 3, door: 2 };
export const T3X_RE = /^T3-(?:B1-(?:0[1-9]|10)[AB]-(?:0[1-9]|[1-4]\d|50)-[1-5]|S1-0[1-8]-(?:0\d\d|1[01]\d|12[0-5])-[1-5])$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const LINE_KO = ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차'];
export const LINE_EN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
export const AREA_NAME = {
  vault: ['지하 별빛궁', 'Underground Starlight Palace', '地下星明かり宮', '地下星光宫', '地下星光宮', 'Palacio Estelar Subterráneo', 'Palais étoilé souterrain', 'Unterirdischer Sternenpalast', 'Cung Ánh sao dưới lòng đất'],
  shrine: ['별빛 신실', 'Starlight Shrine', '星明かりの神室', '星光神室', '星光神室', 'Santuario Estelar', 'Sanctuaire étoilé', 'Sternenschrein', 'Điện thờ Ánh sao'],
};
const FACE_V = [['북쪽 면', 'north side', '北面', '北面', '北面', 'cara norte', 'face nord', 'Nordseite', 'mặt bắc'], ['남쪽 면', 'south side', '南面', '南面', '南面', 'cara sur', 'face sud', 'Südseite', 'mặt nam']];
const ORD = [['첫째', 'First', '第一', '第一', '第一', 'Primer', 'Premier', 'Erster', 'Thứ nhất'], ['둘째', 'Second', '第二', '第二', '第二', 'Segundo', 'Deuxième', 'Zweiter', 'Thứ hai'], ['셋째', 'Third', '第三', '第三', '第三', 'Tercer', 'Troisième', 'Dritter', 'Thứ ba']];
const CAB = ['장', 'cabinet', '棚', '柜', '櫃', 'armario', 'armoire', 'Schrank', 'tủ'];
const WALL_N = ['북쪽 벽', 'North wall', '北の壁', '北墙', '北牆', 'Muro norte', 'Mur nord', 'Nordwand', 'Tường bắc'], WALL_S = ['남쪽 벽', 'South wall', '南の壁', '南墙', '南牆', 'Muro sur', 'Mur sud', 'Südwand', 'Tường nam'];
const two = (n) => String(n).padStart(2, '0'), three = (n) => String(n).padStart(3, '0');
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };

// 줄 · 면 이름 (데스크 버튼 · 칸 이름). key: 지하 '03A', 신실 '02'
export function groupName(area, key, li = 0) {
  if (area === 'vault') { const n = +key.slice(0, 2), f = key[2] === 'A' ? 0 : 1; return li ? `Row ${LINE_EN[n - 1]} · ${FACE_V[f][li] ?? FACE_V[f][1]}` : `${LINE_KO[n - 1]} 줄 ${FACE_V[f][0]}`; }
  const f = +key; if (f === 1) return WALL_N[li] ?? WALL_N[1]; if (f === 8) return WALL_S[li] ?? WALL_S[1];
  const o = ORD[Math.floor((f - 2) / 2)], side = FACE_V[(f - 2) % 2];
  return li ? `${o[li] ?? o[1]} ${CAB[li] ?? CAB[1]} · ${side[li] ?? side[1]}` : `${o[0]} 장 ${side[0]}`;
}
// 줄 이름 (방 안 이름표): 지하 '가 줄', 신실 '첫째 장'
export function lineName(area, i, li = 0) { if (area === 'vault') return li ? `Row ${LINE_EN[i]}` : `${LINE_KO[i]} 줄`; const o = ORD[i]; return li ? `${o[li] ?? o[1]} ${CAB[li] ?? CAB[1]}` : `${o[0]} 장`; }
export function groups(area) { return area === 'vault' ? Array.from({ length: 20 }, (_, i) => two((i >> 1) + 1) + (i & 1 ? 'B' : 'A')) : Array.from({ length: 8 }, (_, i) => two(i + 1)); }

// 칸이 붙은 장(run): 한 줄로 이어진 칸 묶음. x0 = 왼쪽(보는 사람) 첫 칸 쪽 끝, dir = 칸 번호가 늘어나는 x 방향, z = 칸 앞면, nz = 칸이 보는 방향
function vaultRuns() {
  const V = VAULT, out = [], half = 25 * CELL.w;
  for (let i = 0; i < V.lines; i++) {
    const zc = V.z0 + i * V.dz;
    for (const face of ['A', 'B']) {
      const nz = face === 'A' ? -1 : 1, z = zc + nz * (CELL.dep + 0.04), dir = face === 'A' ? -1 : 1; // A(북쪽 면)를 보는 사람은 남쪽을 봄 → 왼쪽 = 동쪽
      const L = V.gap + half; // 바깥 끝 x
      // 보는 사람 왼쪽 반부터: 칸 1~25, 26~50
      out.push({ area: 'vault', key: two(i + 1) + face, z, zc, nz, dir, c0: 1, n: 25, xs: dir > 0 ? -L : L });
      out.push({ area: 'vault', key: two(i + 1) + face, z, zc, nz, dir, c0: 26, n: 25, xs: dir > 0 ? V.gap : -V.gap });
    }
  }
  return out;
}
function shrineRuns() {
  const S = SHRINE, out = [], seg = 25 * CELL.w, wallL = 125 * CELL.w / 2;
  const zN = -S.D / 2 + 0.42, zS = S.D / 2 - 0.42; // 벽 앞에 장 (칸 뒤판이 벽 면보다 6cm 앞)
  out.push({ area: 'shrine', key: '01', zc: zN - CELL.dep, z: zN, nz: 1, dir: 1, c0: 1, n: 125, xs: -wallL, wall: true });
  S.lineZ.forEach((zc, li) => {
    for (const [k, nz] of [[2 + li * 2, -1], [3 + li * 2, 1]]) {
      const dir = nz < 0 ? -1 : 1, z = zc + nz * (CELL.dep + 0.04);
      for (let s = 0; s < 5; s++) { const xc = (s - 2) * (seg + S.segGap) * dir; out.push({ area: 'shrine', key: two(k), z, zc, nz, dir, c0: 1 + s * 25, n: 25, xs: xc - dir * seg / 2 }); }
    }
  });
  // 남쪽 벽: 가운데 문(±door) 비우고 동쪽 62칸(보는 사람 왼쪽) + 서쪽 63칸
  out.push({ area: 'shrine', key: '08', zc: zS + CELL.dep, z: zS, nz: -1, dir: -1, c0: 1, n: 62, xs: S.door + 62 * CELL.w, wall: true });
  out.push({ area: 'shrine', key: '08', zc: zS + CELL.dep, z: zS, nz: -1, dir: -1, c0: 63, n: 63, xs: -S.door, wall: true });
  return out;
}
export const RUNS = { vault: vaultRuns(), shrine: shrineRuns() };
export const seatId = (area, key, col, row) => (area === 'vault' ? `T3-B1-${key}-${two(col)}-${row}` : `T3-S1-${key}-${three(col)}-${row}`);
// 칸 하나: 방 안 좌표(x, y, z) · 보는 방향(nz) · 구간(seg = 칸 25개씩 1~)
export function seats(area) {
  const out = [];
  for (const r of RUNS[area]) for (let k = 0; k < r.n; k++) for (let row = 1; row <= CELL.rows; row++) {
    const col = r.c0 + k; out.push({ id: seatId(area, r.key, col, row), area, key: r.key, col, row, seg: Math.ceil(col / CELL.seg), x: r.xs + r.dir * (k + 0.5) * CELL.w, y: CELL.y0 + (row - 0.5) * CELL.h, z: r.z, nz: r.nz });
  }
  return out;
}
export function parseId(id) {
  if (!T3X_RE.test(id || '')) return null; const p = id.split('-');
  return p[1] === 'B1' ? { area: 'vault', key: p[2], col: +p[3], row: +p[4] } : { area: 'shrine', key: p[2], col: +p[3], row: +p[4] };
}
export function seatLabel(id, li = langIdx()) {
  const s = parseId(id); if (!s) return id; const a = AREA_NAME[s.area][li] ?? AREA_NAME[s.area][1], g = groupName(s.area, s.key, li);
  return li ? `${a} · ${g} · No. ${s.col} · Tier ${s.row}` : `${a} · ${g} · ${s.col}번 · ${s.row}단`;
}

// 시험: 칸 수 · 번호 겹침 · 번호 규칙 · 방 안에 있는지 · 장끼리 · 걷는 길 폭
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
  for (const [area, R] of [['vault', VAULT], ['shrine', SHRINE]]) {
    const L = seats(area), ids = new Set(L.map((s) => s.id));
    ok(L.length === 5000, area + ' 5000칸: ' + L.length); ok(ids.size === L.length, area + ' 번호 겹침');
    ok(L.every((s) => T3X_RE.test(s.id) && seatLabel(s.id, 0).includes(AREA_NAME[area][0])), area + ' 번호 규칙');
    ok(L.every((s) => Math.abs(s.x) < R.W / 2 - 0.5 && Math.abs(s.z) < R.D / 2 && s.y + CELL.h / 2 < R.H - 0.8), area + ' 방 밖 칸');
    for (const g of groups(area)) { const n = L.filter((s) => s.key === g).length; ok(n === (area === 'vault' ? 250 : 625), area + ' ' + g + ' 칸 수 ' + n); }
    // 같은 면 칸끼리 x 간격 = 칸 폭 이상 (겹치지 않음)
    for (const g of groups(area)) { const xs = L.filter((s) => s.key === g && s.row === 1).map((s) => s.x).sort((a, b) => a - b); ok(xs.every((x, i) => !i || x - xs[i - 1] > CELL.w - 1e-6), area + ' ' + g + ' 칸 겹침'); }
  }
  // 지하: 줄 사이 길 ≥ 5.5m, 맨 앞 줄과 앞벽 사이(들어오는 곳) ≥ 5m, 가운데 길 4.4m (2026-12-31 넓힘)
  const vz = Array.from({ length: VAULT.lines }, (_, i) => VAULT.z0 + i * VAULT.dz);
  ok(VAULT.dz - 2 * (CELL.dep + 0.08) >= 5.5, '지하 줄 사이 길'); ok(2 * VAULT.gap >= 4.4, '지하 가운데 길'); ok(VAULT.D / 2 - (vz.at(-1) + 0.5) >= 5, '지하 들어오는 곳'); ok(vz[0] - 0.5 + VAULT.D / 2 >= 3, '지하 뒤 길');
  ok(VAULT.W / 2 - (VAULT.gap + 25 * CELL.w) >= 3, '지하 옆 길');
  // 신실: 장 사이 길 ≥ 4m, 옆 길 ≥ 3m, 들어오는 곳(남쪽 벽 장 앞 ~ 셋째 장 남면) ≥ 3.5m (2026-12-31 넓힘)
  const zw = SHRINE.D / 2 - 0.42 - CELL.dep - 0.04;
  ok(SHRINE.lineZ[1] - SHRINE.lineZ[0] - 2 * (CELL.dep + 0.08) >= 4, '신실 장 사이 길'); ok(zw - (SHRINE.lineZ[2] + 0.44) >= 3.5, '신실 들어오는 곳'); ok(-zw - (SHRINE.lineZ[0] - 0.44) <= -3.5, '신실 북쪽 벽 앞 길');
  ok(SHRINE.W / 2 - (2 * (25 * CELL.w + SHRINE.segGap) + 12.5 * CELL.w) >= 3, '신실 옆 길');
  ok(parseId('T3-B1-03A-25-2')?.col === 25 && !parseId('T3-B1-11A-01-1') && !parseId('T3-S1-02-126-1') && parseId('T3-S1-08-125-5'), 'parseId');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', seats('vault').length + seats('shrine').length);
}
