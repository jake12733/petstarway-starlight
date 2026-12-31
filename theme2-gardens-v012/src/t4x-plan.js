// 테마4 1만 칸 D안 (2026-12-23 대표 결정 'd안으로 가는데 백악관 지하가 아니라 펜타곤 지하로'): 펜타곤 지하 별빛 기록관 2개 층.
// 층마다 양면 봉안장 18개 (남→북 9줄 × 서쪽 · 동쪽). 장 하나 = 관 하나 = 앞면 25열 + 뒷면 25열 × 5단 = 250석.
// 지하 1층 5~22관, 지하 2층 23~40관 → 기존 펜타곤 봉안당 1~4관(1,000석)과 합쳐 40관 10,000석. 자리 번호는 기존과 같은 PT-관-열-단 (예: PT-12-07-3).
// 숫자만 담은 배치표. 장면은 starlight-theme4-usa.js pentArchive() 가 이 표대로 만듦. 시험: node src/t4x-plan.js --selftest
// 좌표: 층 가운데 기준 (x 동쪽+, z 남쪽+). 올라가는 계단 = 남쪽 벽 가운데, 지하 2층으로 내려가는 계단 = 지하 1층 북쪽 가운데.
// 앞면 = 남쪽(계단 쪽)을 보는 면 1~25열, 뒷면 = 북쪽을 보는 면 26~50열. 열 번호는 그 면을 보는 사람의 왼쪽부터.
export const ARC_CELL = { w: 1.36, h: 0.65, y0: 0.85, rows: 5, cols: 25, dep: 0.3 };
export const ARC = {
  // (2026-12-31 대표 '테마 4 지하 추모관들의 내부크기를 늘려줘') 칸 수 그대로 방만 키움: W 80→86 · D 50→64 · H 6.2→7, 장 사이 길 3.1→4.5m(dz 3.8→5.2), 가운데 길 4.8→6.8m(gap 2.4→3.4), 옆 길 3.3→5.3m
  W: 86, D: 64, H: 7, lines: 9, z0: 21.6, dz: -5.2, gap: 3.4, half: 0.36, stairW: 2.6, stairL: 4.8, holeW: 2.6, holeL: 6.5,
  floors: [{ n: 1, x: -650, z: 780, h0: 5 }, { n: 2, x: -540, z: 780, h0: 23 }],
};
export const ARC_LEN = ARC_CELL.cols * ARC_CELL.w; // 장 길이 34m
export const ARC_RE = /^PT-(?:[5-9]|[1-3]\d|40)-(?:0[1-9]|[1-4]\d|50)-[1-5]$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
export const ARC_NAME = ['펜타곤 지하 별빛 기록관', 'Pentagon Underground Starlight Archive', 'ペンタゴン地下 星明かり記録館', '五角大楼地下星光档案馆', '五角大廈地下星光檔案館', 'Archivo Estelar Subterráneo del Pentágono', 'Archives étoilées souterraines du Pentagone', 'Unterirdisches Sternenarchiv des Pentagon', 'Kho lưu trữ Ánh sao dưới Lầu Năm Góc'];
export const floorName = (n, li = 0) => [`지하 ${n}층`, `Basement ${n}`, `地下${n}階`, `地下${n}层`, `地下${n}層`, `Sótano ${n}`, `Sous-sol ${n}`, `Untergeschoss ${n}`, `Tầng hầm ${n}`][li] ?? `B${n}`;
// 장(관) 이름: 숫자 대신 줄(가~자 / A~I) + 서쪽 · 동쪽. 보이는 글에 숫자 4를 쓰지 않음(12-22 대표 승인 금기). 관 번호(5~40)는 자리 번호에만
const LINE_KO = ['가', '나', '다', '라', '마', '바', '사', '아', '자'], LINE_EN = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const SIDE = [['서쪽', 'West', '西', '西', '西', 'Oeste', 'Ouest', 'West', 'Tây'], ['동쪽', 'East', '東', '东', '東', 'Este', 'Est', 'Ost', 'Đông']];
export function hallName(h, li = 0) {
  const I = hallInfo(h); if (!I) return String(h); const L = LINE_EN[I.line], s = SIDE[I.side][li] ?? SIDE[I.side][1];
  return [`${LINE_KO[I.line]} 줄 ${s} 장`, `Aisle ${L} ${s}`, `${L}通路 ${s}`, `${L}通道 ${s}`, `${L}通道 ${s}`, `Pasillo ${L} ${s}`, `Allée ${L} ${s}`, `Gang ${L} ${s}`, `Lối ${L} ${s}`][li] ?? `Aisle ${L} ${s}`;
}
// 안내데스크 문구 (지하 기록관 쪽만, 지금 언어로 바로 씀)
export const ARC_DESK = {
  honor: ['명예의 전당', 'Hall of Honor', '栄誉の殿堂', '荣誉殿堂', '榮譽殿堂', 'Salón de Honor', 'Salle d’honneur', 'Ehrenhalle', 'Đại sảnh Danh dự'],
  honorSub: ['봉안당', 'Columbarium', '納骨堂', '灵骨堂', '靈骨堂', 'Columbario', 'Columbarium', 'Kolumbarium', 'Nhà lưu tro'],
  cases: ['장 18개', '18 cases', '棚 18', '18 个柜', '18 個櫃', '18 vitrinas', '18 vitrines', '18 Schränke', '18 tủ'],
  step1: ['① 층 · 관', '① Floor · Hall', '① 階・館', '① 楼层 · 馆', '① 樓層 · 館', '① Planta · Sala', '① Étage · Salle', '① Etage · Halle', '① Tầng · Nhà'],
  hint1: ['관마다 250석 · 지하는 장 하나가 한 관', '250 places per hall · underground, each case is one hall', '各館250席・地下は棚ひとつが一館', '每馆250个位 · 地下每个柜子为一馆', '每館250個位 · 地下每個櫃子為一館', '250 lugares por sala · bajo tierra, cada vitrina es una sala', '250 places par salle · au sous-sol, chaque vitrine est une salle', '250 Plätze pro Halle · unten ist jeder Schrank eine Halle', 'Mỗi nhà 250 chỗ · dưới hầm mỗi tủ là một nhà'],
  step2: ['② 면 · 구역', '② Side · Section', '② 面・区域', '② 面 · 区域', '② 面 · 區域', '② Cara · Sección', '② Face · Section', '② Seite · Abschnitt', '② Mặt · Khu'],
  hint2: ['앞면 = 들어오는 계단 쪽을 보는 면', 'Front = the side facing the entrance stairs', '表面 = 入口の階段側を向く面', '正面 = 朝向入口楼梯的一面', '正面 = 朝向入口樓梯的一面', 'Frontal = la cara que mira a la escalera de entrada', 'Avant = la face tournée vers l’escalier d’entrée', 'Vorderseite = Seite zur Eingangstreppe', 'Mặt trước = mặt nhìn về cầu thang vào'],
  viewAll: ['전체 보기', 'View all', '全体を見る', '查看全貌', '查看全貌', 'Ver todo', 'Voir tout', 'Ganz ansehen', 'Xem toàn bộ'],
  inside: ['안 보기', 'Look inside', '中を見る', '查看内部', '查看內部', 'Ver dentro', 'Voir l’intérieur', 'Von innen', 'Xem bên trong'],
};
export const deskText = (k, li = langIdx()) => ARC_DESK[k][li] ?? ARC_DESK[k][1];
export const FACE = { L: ['앞면', 'front side', '表面', '正面', '正面', 'cara frontal', 'face avant', 'Vorderseite', 'mặt trước'], R: ['뒷면', 'back side', '裏面', '背面', '背面', 'cara trasera', 'face arrière', 'Rückseite', 'mặt sau'] };

// 관 번호 → 층 · 줄 · 쪽 (0 서쪽 / 1 동쪽). 장 가운데 좌표(층 안)
export function hallInfo(h) {
  h = +h; const f = ARC.floors.find((q) => h >= q.h0 && h < q.h0 + ARC.lines * 2); if (!f) return null;
  const k = h - f.h0, line = k >> 1, side = k & 1, sx = side ? 1 : -1;
  return { floor: f.n, f, line, side, zc: ARC.z0 + line * ARC.dz, xc: sx * (ARC.gap + ARC_LEN / 2), x0: sx > 0 ? ARC.gap : -ARC.gap - ARC_LEN };
}
export const seatId = (h, col, row) => `PT-${h}-${String(col).padStart(2, '0')}-${row}`;
// 칸 하나: 층 안 좌표 (x, y = 칸 가운데, z = 장 가운데 줄, nz = 칸이 보는 방향 +1 남쪽 / -1 북쪽)
export function seats() {
  const out = [];
  for (const f of ARC.floors) for (let k = 0; k < ARC.lines * 2; k++) {
    const h = f.h0 + k, I = hallInfo(h);
    for (let col = 1; col <= ARC_CELL.cols * 2; col++) for (let row = 1; row <= ARC_CELL.rows; row++) {
      const back = col > ARC_CELL.cols, j = (col - 1) % ARC_CELL.cols; // 앞면: 서쪽 끝부터 / 뒷면: 동쪽 끝부터
      const x = back ? I.x0 + ARC_LEN - (j + 0.5) * ARC_CELL.w : I.x0 + (j + 0.5) * ARC_CELL.w;
      out.push({ id: seatId(h, col, row), hall: String(h), floor: f.n, col, row, wall: back ? 'R' : 'L', bay: Math.floor(j / 5) + 1, c: (j % 5) + 1, x, y: ARC_CELL.y0 + (row - 1) * ARC_CELL.h, z: I.zc, nz: back ? -1 : 1 });
    }
  }
  return out;
}
export function seatLabel(id, li = langIdx()) {
  if (!ARC_RE.test(id || '')) return id; const [, h, c, r] = id.split('-'), I = hallInfo(h), col = +c, f = col > ARC_CELL.cols ? 'R' : 'L';
  const base = `${ARC_NAME[li] ?? ARC_NAME[1]} · ${floorName(I.floor, li)} · ${hallName(+h, li)} · ${FACE[f][li] ?? FACE[f][1]}`;
  const r2 = +r, cr = [`${col}열 ${r2}단`, `Column ${col}, Row ${r2}`, `${col}列・${r2}段`, `第${col}列 · 第${r2}层`, `第${col}列 · 第${r2}層`, `Columna ${col}, fila ${r2}`, `Colonne ${col}, rang ${r2}`, `Spalte ${col}, Reihe ${r2}`, `Cột ${col}, hàng ${r2}`];
  return `${base} · ${cr[li] ?? cr[1]}`;
}
// 층 안에서 걸을 수 있는지 (r = 몸 반지름). stairs: 남쪽 계단 · 북쪽 내려가는 구멍(지하 1층)은 밟으면 옮겨 가므로 열어 둠
export function arcWalk(n, x, z, r) {
  const A = ARC, hw = A.W / 2 - 0.35 - r, hd = A.D / 2 - 0.35 - r;
  if (Math.abs(x) < A.stairW / 2 - r && z > A.D / 2 - A.stairL - 0.2 && z < A.D / 2 + 0.5) return true; // 남쪽 계단 (밟으면 위층으로)
  if (Math.abs(x) > hw || z > hd || z < -hd) return false;
  if (n === 1 && z < -A.D / 2 + A.holeL) { const ax = Math.abs(x); if (ax > A.holeW / 2 - 0.05 && ax < A.holeW / 2 + 0.35 + r) return false; } // 구멍 옆 난간
  for (let i = 0; i < A.lines; i++) { const zc = A.z0 + i * A.dz; if (Math.abs(z - zc) < A.half + 0.1 + r && Math.abs(x) > A.gap - 0.35 - r && Math.abs(x) < A.gap + ARC_LEN + 0.35 + r) return false; }
  return true;
}

// 시험: 칸 수 · 번호 겹침 · 번호 규칙 · 관마다 250석 · 칸 겹침 · 방 안 · 길 폭 · 계단 · 구멍 · 펜타곤 실내와 안 겹침
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
  const L = seats(), ids = new Set(L.map((s) => s.id)), A = ARC;
  ok(L.length === 9000, '9000칸: ' + L.length); ok(ids.size === L.length, '번호 겹침');
  ok(L.every((s) => ARC_RE.test(s.id) && seatLabel(s.id, 0).includes(ARC_NAME[0]) && seatLabel(s.id, 1).includes('Aisle') && !/\d/.test(hallName(+s.hall, 0))), '번호 규칙');
  for (let h = 5; h <= 40; h++) ok(L.filter((s) => s.hall === String(h)).length === 250, h + '관 250석');
  ok(!ARC_RE.test('PT-4-01-1') && !ARC_RE.test('PT-41-01-1') && !ARC_RE.test('PT-12-51-1') && !ARC_RE.test('PT-12-00-1') && ARC_RE.test('PT-40-50-5'), '번호 범위');
  for (let h = 5; h <= 40; h++) for (const wall of ['L', 'R']) { const xs = L.filter((s) => s.hall === String(h) && s.wall === wall && s.row === 1).map((s) => s.x).sort((a, b) => a - b); ok(xs.length === 25 && xs.every((x, i) => !i || x - xs[i - 1] > ARC_CELL.w - 1e-6), h + wall + ' 칸 겹침'); }
  ok(L.every((s) => Math.abs(s.x) < A.W / 2 - 3 && Math.abs(s.z) < A.D / 2 - 5 && s.y + ARC_CELL.h / 2 < A.H - 2), '방 밖 칸');
  ok(-A.dz - 2 * A.half >= 3, '줄 사이 길 3m'); ok(A.gap * 2 >= 4.6, '가운데 길');
  ok(A.W / 2 - (A.gap + ARC_LEN + 0.35) >= 3, '옆 길 3m');
  ok(A.D / 2 - A.stairL - (A.z0 + A.half) >= 3.5, '계단 앞 마당'); ok((A.z0 + (A.lines - 1) * A.dz - A.half) - (-A.D / 2 + A.holeL) >= 3, '구멍 앞 길');
  ok(A.holeW / 2 + 0.4 < A.gap, '구멍이 장과 안 겹침');
  ok(arcWalk(1, 0, 10, 0.3) && arcWalk(1, 0, A.D / 2 - 2, 0.3) && arcWalk(1, 0, -A.D / 2 + 2, 0.3) && !arcWalk(1, 1.5, -A.D / 2 + 2, 0.3) && !arcWalk(1, 10, A.z0, 0.3) && arcWalk(1, 10, A.z0 + A.dz / 2, 0.3), '걷기');
  // 층끼리 · 펜타곤 명예의 전당(지도 밖 -800, 800, 판정 상자 x ±62 · z -74~36)과 안 겹침 (+ 10m 여유)
  const box = (f) => [f.x - A.W / 2, f.x + A.W / 2, f.z - A.D / 2, f.z + A.D / 2], hit = (a, b) => a[0] < b[1] + 10 && b[0] < a[1] + 10 && a[2] < b[3] + 10 && b[2] < a[3] + 10;
  const ph = [-862, -738, 726, 836]; ok(!hit(box(A.floors[0]), box(A.floors[1])) && A.floors.every((f) => !hit(box(f), ph)), '층 · 펜타곤 실내 겹침');
  ok(new Set(Array.from({ length: 18 }, (_, i) => hallName(5 + i, 0))).size === 18 && Array.from({ length: 36 }, (_, i) => hallName(5 + i, 1)).every((s) => !/\d/.test(s)), '장 이름 겹침 · 숫자 없음');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', L.length);
}
