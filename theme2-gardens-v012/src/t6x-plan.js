// 테마6 1만 칸 B안 (2026-12-24 대표 결정 'b'): 혼마루 어전 별빛 회랑.
// 지도 밖(세계 GD.x, GD.z)에 따로 지은 성 안 어전 5채. 성곽 동쪽 성벽 안쪽의 어전 문(GD.gate)으로 걸어 들어감(테마5 소주 원림 달문과 같은 방식).
// 어전 = 금박 미닫이 벽 · 우물반자 천장 · 나무 마루의 큰 방. 안에 양면 장(길이 34m)이 동서로 나란히 섬. 어전끼리는 지붕 덮인 복도(와타리로카)로 이어지고, 어전마다 동서로 엇갈려 앉음(안행 배치).
// 장 하나 = 관 하나 = 앞면(입구 쪽) 25열 + 뒷면 25열 × 5단 = 250석. 어전 5채 × 장 8 · 8 · 8 · 7 · 7 = 38관 9,500석 (천수각 실내 570석과 합쳐 10,070석).
// 자리 번호: JP-관-열-단 (예: JP-12-07-3), 관 1~38. 천수각 실내 JP-벽-열-단(벽 = 글자)과 안 겹침.
// 보이는 이름에는 숫자를 쓰지 않음(일본 4 · 9 기피). 어전 이름은 꽃 · 나무, 장 이름은 가나다 / A B C.
// 숫자만 담은 배치표. 장면은 starlight-theme6-japan.js gdBuild() 가 이 표대로 만듦. 시험: node src/t6x-plan.js --selftest
// 좌표: 어전 문(남쪽 끝) 기준 (x 동쪽+, z 남쪽+). 어전은 -z(북쪽)로 이어짐. 문 = (0, 0), 세계 (GD.x, GD.z).
export const GD_CELL = { w: 1.3, h: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, cols: 25, dep: 0.26 };
export const GD = {
  x: 2000, z: 0, half: 0.36, top: 4.15, ceil: 5.6, wallT: 0.4, endA: 4.4, wallA: 3.4, aisle: 3.8, // (2026-12-31 대표 지시 '모든 추모관 공간 키워') endA 3.4 → 4.4, wallA 2.7 → 3.4, aisle 2.9 → 3.8
  entry: 16, corr: 12, corrW: 2.0, corrH: 3.2, door: 2.0, doorH: 2.9, court: 9, gateR: 2.2, gateH: 3.6, tunnel: 1.4, // (12-31) 복도 · 문 반폭 1.3 → 2.0, 어전 문 반폭 1.5 → 2.2
  halls: [{ n: 8, h0: 1, cx: 0 }, { n: 8, h0: 9, cx: 12 }, { n: 8, h0: 17, cx: 0 }, { n: 7, h0: 25, cx: -12 }, { n: 7, h0: 32, cx: 0 }],
  gate: { x: 104.2, z: -10, depth: 2.1, r: 2.2 }, // 성곽 동쪽 성벽 안쪽 면의 어전 문 (세계 좌표, 성 안뜰 동쪽 옆문과 같은 줄)
};
export const GD_LEN = GD_CELL.cols * GD_CELL.pitch; // 칸 줄 길이 34m
export const GD_W = GD_LEN + 0.6 + 2 * GD.endA; // 어전 안 너비 41.4m
export const GD_RE = /^JP-(?:[1-9]|[12]\d|3[0-8])-(?:0[1-9]|[1-4]\d|50)-[1-5]$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
const L9 = (a, li) => a[li] ?? a[1];
export const GD_NAME = ['혼마루 어전 별빛 회랑', 'Honmaru Palace Starlight Halls', '本丸御殿 星明かりの回廊', '本丸御殿星光回廊', '本丸御殿星光迴廊', 'Salas Estelares del Palacio Honmaru', 'Salles étoilées du palais Honmaru', 'Sternenlicht-Hallen im Honmaru-Palast', 'Hành lang Ánh sao Cung điện Honmaru'];
export const HALL_NAME = [
  ['벚꽃 어전', 'Cherry Blossom Hall', '桜の御殿', '樱花御殿', '櫻花御殿', 'Salón del Cerezo', 'Salle des Cerisiers', 'Kirschblüten-Halle', 'Điện Hoa Anh Đào'],
  ['소나무 어전', 'Pine Hall', '松の御殿', '青松御殿', '青松御殿', 'Salón del Pino', 'Salle des Pins', 'Kiefern-Halle', 'Điện Tùng'],
  ['매화 어전', 'Plum Blossom Hall', '梅の御殿', '梅花御殿', '梅花御殿', 'Salón del Ciruelo', 'Salle des Pruniers', 'Pflaumenblüten-Halle', 'Điện Hoa Mai'],
  ['대나무 어전', 'Bamboo Hall', '竹の御殿', '翠竹御殿', '翠竹御殿', 'Salón del Bambú', 'Salle des Bambous', 'Bambus-Halle', 'Điện Trúc'],
  ['단풍 어전', 'Maple Hall', '紅葉の御殿', '红叶御殿', '紅葉御殿', 'Salón del Arce', 'Salle des Érables', 'Ahorn-Halle', 'Điện Lá Phong'],
];
const SEG_KO = '가나다라마바사아', SEG_EN = 'ABCDEFGH';
export const FACE = { L: ['앞면 (입구 쪽)', 'front (entrance side)', '入口側の面', '入口一侧', '入口一側', 'lado de la entrada', 'côté entrée', 'Eingangsseite', 'mặt hướng lối vào'], R: ['뒷면', 'back side', '奥側の面', '里侧', '裡側', 'lado del fondo', 'côté fond', 'Rückseite', 'mặt sau'] };
export const GD_DESK = {
  area: ['혼마루 어전 회랑', 'Honmaru Palace', '本丸御殿', '本丸御殿', '本丸御殿', 'Palacio Honmaru', 'Palais Honmaru', 'Honmaru-Palast', 'Cung điện Honmaru'],
  old: ['천수각 실내 봉안당', 'Castle keep indoor', '天守閣 屋内', '天守阁室内', '天守閣室內', 'Torreón (interior)', 'Donjon (intérieur)', 'Burgturm (innen)', 'Thiên thủ các (trong nhà)'],
  seats: ['석', 'spots', '席', '个位', '個位', 'lugares', 'places', 'Plätze', 'chỗ'],
  free: ['빈자리', 'free', '空き', '空位', '空位', 'libres', 'libres', 'frei', 'trống'],
  sub: ['어전 다섯 채 · 장 하나 = 250석', 'Five palace halls · one cabinet = 250 spots', '御殿五棟・棚ひとつ = 250席', '五座御殿 · 每个柜 = 250个位', '五座御殿 · 每個櫃 = 250個位', 'Cinco salas · cada armario = 250 lugares', 'Cinq salles · une armoire = 250 places', 'Fünf Hallen · ein Schrank = 250 Plätze', 'Năm điện · mỗi tủ = 250 chỗ'],
  step1: ['① 어전', '① Hall', '① 御殿', '① 御殿', '① 御殿', '① Sala', '① Salle', '① Halle', '① Điện'],
  step2: ['② 장', '② Cabinet', '② 棚', '② 柜', '② 櫃', '② Armario', '② Armoire', '② Schrank', '② Tủ'],
  step3: ['③ 면 · 구역', '③ Side · Section', '③ 面・区域', '③ 面 · 区域', '③ 面 · 區域', '③ Cara · Sección', '③ Face · Section', '③ Seite · Bereich', '③ Mặt · Khu'],
  step4: ['④ 칸 선택', '④ Choose a spot', '④ 場所を選ぶ', '④ 选择位置', '④ 選擇位置', '④ Elige un lugar', '④ Choisir une place', '④ Platz wählen', '④ Chọn chỗ'],
  hint2: ['장 이름은 입구(남쪽)에서 안쪽으로 가나다 순', 'Cabinets are lettered from the entrance (south) inward', '棚は入口(南)から奥へA・B・C順', '柜子从入口（南）向内按A、B、C排列', '櫃子從入口（南）向內按A、B、C排列', 'Los armarios van de la entrada (sur) hacia dentro', 'Les armoires vont de l’entrée (sud) vers le fond', 'Schränke vom Eingang (Süden) nach innen', 'Các tủ xếp từ lối vào (nam) vào trong'],
  hint3: ['한 구역 = 5칸 × 5단', 'One section = 5 spots × 5 rows', '1区域 = 5マス × 5段', '每区 = 5格 × 5层', '每區 = 5格 × 5層', 'Una sección = 5 lugares × 5 filas', 'Une section = 5 places × 5 rangs', 'Ein Bereich = 5 Plätze × 5 Reihen', 'Một khu = 5 chỗ × 5 hàng'],
  hint4: ['○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 열', '○ Free · ★ Mine · top = row 5 · number = column', '○ 空き・★ 自分の場所・上が5段・数字 = 列', '○ 空位 · ★ 我的位置 · 最上为第5层 · 数字 = 列', '○ 空位 · ★ 我的位置 · 最上為第5層 · 數字 = 列', '○ Libre · ★ Mío · arriba = fila 5 · número = columna', '○ Libre · ★ À moi · haut = rang 5 · numéro = colonne', '○ Frei · ★ Meiner · oben = Reihe 5 · Zahl = Spalte', '○ Trống · ★ Của tôi · trên cùng = hàng 5 · số = cột'],
  section: ['구역', 'Section', '区域', '区', '區', 'Sección', 'Section', 'Bereich', 'Khu'],
  viewAll: ['🗺️ 어전 전체 보기', '🗺️ Whole palace', '🗺️ 御殿全体', '🗺️ 御殿全景', '🗺️ 御殿全景', '🗺️ Todo el palacio', '🗺️ Tout le palais', '🗺️ Ganzer Palast', '🗺️ Toàn cung điện'],
  viewSeg: ['🏮 고른 장 앞에서 보기', '🏮 View the chosen cabinet', '🏮 選んだ棚の前で見る', '🏮 在所选柜前查看', '🏮 在所選櫃前查看', '🏮 Ver el armario elegido', '🏮 Voir l’armoire choisie', '🏮 Gewählten Schrank ansehen', '🏮 Xem tủ đã chọn'],
  enter: ['🏯 혼마루 어전 별빛 회랑에 왔어요. 장의 칸을 누르면 아이 자리를 고를 수 있어요.', '🏯 Welcome to the Honmaru Palace Starlight Halls. Tap a niche on a cabinet to choose a spot.', '🏯 本丸御殿 星明かりの回廊に来ました。棚のマスを押すと場所を選べます。', '🏯 欢迎来到本丸御殿星光回廊。点击柜上的格位即可挑选位置。', '🏯 歡迎來到本丸御殿星光迴廊。點擊櫃上的格位即可挑選位置。', '🏯 Bienvenido a las Salas Estelares del Palacio Honmaru. Toca un nicho para elegir un lugar.', '🏯 Bienvenue aux Salles étoilées du palais Honmaru. Touchez une niche pour choisir une place.', '🏯 Willkommen in den Sternenlicht-Hallen. Tippe auf eine Nische, um einen Platz zu wählen.', '🏯 Chào mừng đến Hành lang Ánh sao Cung điện Honmaru. Chạm vào một ô để chọn chỗ.'],
  back: ['🏯 일본 명소 성곽으로 돌아왔어요.', '🏯 Back in the Japan Landmarks Castle.', '🏯 日本名所の城に戻りました。', '🏯 已回到日本名胜城郭。', '🏯 已回到日本名勝城郭。', '🏯 De vuelta en el castillo.', '🏯 De retour au château.', '🏯 Zurück in der Burg.', '🏯 Đã trở lại thành.'],
  corridor: ['복도', 'corridor', '渡り廊下', '廊桥', '廊橋', 'pasillo', 'galerie', 'Gang', 'hành lang'],
  court: ['어전 앞뜰', 'palace forecourt', '御殿の前庭', '御殿前庭', '御殿前庭', 'patio del palacio', 'cour du palais', 'Palastvorhof', 'sân trước điện'],
  head: ['천수각 실내 봉안당과 혼마루 어전 회랑에서 아이가 머물 자리를 골라 주세요. 모두', 'Choose a resting place in the castle keep or the Honmaru Palace halls. Total', '天守閣の屋内納骨堂か本丸御殿の回廊で、子が眠る場所を選んでください。全', '请在天守阁室内灵骨堂或本丸御殿回廊为毛孩子挑选安息之所。共', '請在天守閣室內靈骨堂或本丸御殿迴廊為毛孩子挑選安息之所。共', 'Elige un lugar de descanso en el torreón o en las salas del Palacio Honmaru. Total', 'Choisissez une place dans le donjon ou dans les salles du palais Honmaru. Total', 'Wähle einen Ruheplatz im Burgturm oder in den Hallen des Honmaru-Palasts. Insgesamt', 'Hãy chọn chỗ an nghỉ trong thiên thủ các hoặc các điện Honmaru. Tổng'],
  exitSign: ['일본 명소 성곽으로', 'To the Japan Landmarks Castle', '日本名所の城へ', '前往日本名胜城郭', '前往日本名勝城郭', 'Al castillo de Japón', 'Vers le château du Japon', 'Zur Japan-Burg', 'Về thành Nhật Bản'],
};
export const gdText = (k, li = langIdx()) => L9(GD_DESK[k], li);

// 어전 i 의 상자: cx 가운데 x, s 안쪽 남벽 z, n 안쪽 북벽 z, dS · dN 남 · 북 문 가운데 x (dN 없으면 막힌 벽)
export const hallDepth = (n) => 2 * GD.wallA + n * 2 * GD.half + (n - 1) * GD.aisle;
export const HALLS = (() => {
  const out = []; let s = -GD.entry;
  GD.halls.forEach((h, i) => {
    const n = s - hallDepth(h.n), nx = GD.halls[i + 1];
    out.push({ i, cx: h.cx, s, n, cz: (s + n) / 2, D: s - n, dS: i ? (GD.halls[i - 1].cx + h.cx) / 2 : 0, dN: nx ? (h.cx + nx.cx) / 2 : null });
    s = n - 2 * GD.wallT - GD.corr;
  });
  return out;
})();
export const hallCount = () => GD.halls.reduce((a, h) => a + h.n, 0);
// 관 번호 → 어전 · 장 순서 · 장 가운데 (장은 동서로 길게, 앞면 = 남쪽 +z)
export function segInfo(h) {
  h = +h; const i = GD.halls.findIndex((q) => h >= q.h0 && h < q.h0 + q.n); if (i < 0) return null;
  const k = h - GD.halls[i].h0, H = HALLS[i];
  return { hall: i, k, mx: H.cx, mz: H.s - GD.wallA - GD.half - k * (2 * GD.half + GD.aisle) };
}
export function hallName(h, li = 0) {
  const I = segInfo(h); if (!I) return String(h); const r = L9(HALL_NAME[I.hall], li), L = SEG_EN[I.k];
  return [`${r} ${SEG_KO[I.k]} 장`, `${r}, Cabinet ${L}`, `${r} ${L}の棚`, `${r} ${L}柜`, `${r} ${L}櫃`, `${r}, armario ${L}`, `${r}, armoire ${L}`, `${r}, Schrank ${L}`, `${r}, tủ ${L}`][li] ?? `${r} ${L}`;
}
export const segLetter = (h, li = 0) => { const I = segInfo(h); return I ? (li ? SEG_EN[I.k] : SEG_KO[I.k]) : ''; };
export const bayLetter = (b, li = 0) => (li ? 'ABCDE' : '가나다라마')[b - 1] || ''; // 구역 이름에도 숫자를 안 씀
export const seatId = (h, col, row) => `JP-${h}-${String(col).padStart(2, '0')}-${row}`;
// 칸 하나 (어전 좌표). 앞면(L, 1~25열) = 남쪽(입구 쪽)을 보는 면, 뒷면(R, 26~50열) = 북쪽. 열은 그 면을 보는 사람의 왼쪽부터.
export function seats() {
  const out = [], C = GD_CELL;
  for (let h = 1; h <= hallCount(); h++) {
    const I = segInfo(h);
    for (let col = 1; col <= C.cols * 2; col++) for (let row = 1; row <= C.rows; row++) {
      const back = col > C.cols, j = (col - 1) % C.cols, nz = back ? -1 : 1, u = (back ? 1 : -1) * (GD_LEN / 2 - (j + 0.5) * C.pitch);
      out.push({ id: seatId(h, col, row), hall: h, ring: I.hall, col, row, wall: back ? 'R' : 'L', bay: Math.floor(j / 5) + 1, c: (j % 5) + 1, u,
        x: I.mx + u, y: C.y0 + (row - 1) * C.rp, z: I.mz + nz * GD.half, nx: 0, nz });
    }
  }
  return out;
}
export function seatLabel(id, li = langIdx()) {
  if (!GD_RE.test(id || '')) return id; const [, h, c, r] = id.split('-'), col = +c, f = col > GD_CELL.cols ? 'R' : 'L';
  const cr = [`${col}열 ${+r}단`, `Column ${col}, Row ${+r}`, `${col}列・${+r}段`, `第${col}列 · 第${+r}层`, `第${col}列 · 第${+r}層`, `Columna ${col}, fila ${+r}`, `Colonne ${col}, rang ${+r}`, `Spalte ${col}, Reihe ${+r}`, `Cột ${col}, hàng ${+r}`];
  return `${L9(GD_NAME, li)} · ${hallName(+h, li)} · ${L9(FACE[f], li)} · ${L9(cr, li)}`;
}
// 장에 부딪히는지 (어전 i 안, 어전 좌표)
export function cabHit(i, x, z, r) {
  const H = HALLS[i], q = GD.halls[i];
  if (Math.abs(x - H.cx) > GD_LEN / 2 + 0.3 + r) return false;
  for (let k = 0; k < q.n; k++) { const cz = H.s - GD.wallA - GD.half - k * (2 * GD.half + GD.aisle); if (Math.abs(z - cz) < GD.half + r) return true; }
  return false;
}
const near = (v, lo, hi) => v >= lo && v <= hi;
// 걸을 수 있는지 (어전 좌표, r = 몸 반지름). 문 터널(z > 0)은 열어 둠(밟으면 성곽으로)
export function gdWalk(x, z, r) {
  if (z >= 0) return Math.abs(x) < GD.gateR - r && z < GD.tunnel;
  if (z > -GD.entry + GD.wallT) { if (Math.abs(x) >= GD.court - r) return false; return z < -r || Math.abs(x) < GD.gateR - r; } // 앞뜰
  for (const H of HALLS) {
    if (Math.abs(x - H.cx) < GD_W / 2 - r && z < H.s - r && z > H.n + r) return !cabHit(H.i, x, z, r);
    if (Math.abs(x - H.dS) < GD.door - r && near(z, H.s - r - 0.05, H.s + GD.wallT + 0.05)) return true;
    if (H.dN != null) {
      if (Math.abs(x - H.dN) < GD.door - r && near(z, H.n - GD.wallT - 0.05, H.n + r + 0.05)) return true;
      const nx = HALLS[H.i + 1];
      if (Math.abs(x - H.dN) < GD.corrW - r && near(z, nx.s + GD.wallT - 0.05, H.n - GD.wallT + 0.05)) return true; // 복도
    }
  }
  return false;
}
// 카메라 막힘 (어전 좌표): 어전 벽 · 천장 · 장, 복도 지붕, 앞뜰 담
export function gdCam(x, z, y) {
  if (y < 0.2) return true;
  for (const H of HALLS) {
    if (Math.abs(x - H.cx) > GD_W / 2 + GD.wallT + 0.05 || z > H.s + GD.wallT + 0.05 || z < H.n - GD.wallT - 0.05) continue;
    if (Math.abs(x - H.cx) < GD_W / 2 && z < H.s && z > H.n) return y > GD.ceil - 0.15 || (y < GD.top + 0.1 && cabHit(H.i, x, z, 0.05));
    const door = z > H.cz ? H.dS : H.dN;
    return !(door != null && Math.abs(x - door) < GD.door - 0.05 && y < GD.doorH);
  }
  for (const H of HALLS) if (H.dN != null && Math.abs(x - H.dN) < GD.corrW + 0.6 && z < H.n && z > HALLS[H.i + 1].s) return y > GD.corrH - 0.15;
  if (z > -GD.entry + GD.wallT && z < 0.3) { if (Math.abs(x) > GD.court - 0.1) return y < 3.2; if (z > -0.15) return !(Math.abs(x) < GD.gateR && y < GD.gateH); }
  return false;
}
// 칸 앞에 설 자리 (어전 좌표)
export function seatStand(s, d = 1.65) { return { x: s.x + s.nx * d, z: s.z + s.nz * d, yaw: Math.atan2(s.nx, s.nz) }; }
// 지금 어디 (어전 좌표): { hall } · { corridor } · { court } · null
export function whereAt(x, z) {
  if (z > -GD.entry) return { court: true };
  for (const H of HALLS) { if (z <= H.s + GD.wallT && z >= H.n - GD.wallT) return { hall: H.i }; if (H.dN != null && z < H.n && z > HALLS[H.i + 1].s) return { corridor: H.i }; }
  return null;
}

// 시험: 칸 수 · 번호 · 관마다 250석 · 칸 간격 · 걷기(문 → 앞뜰 → 어전 · 복도, 칸 앞 모두 걸어서 닿음) · 벽 · 장 막힘 · 이름에 숫자 없음
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
  const L = seats(), ids = new Set(L.map((s) => s.id));
  ok(hallCount() === 38, '38관'); ok(L.length === 9500, '9500칸: ' + L.length); ok(ids.size === L.length, '번호 겹침');
  ok(L.every((s) => GD_RE.test(s.id) && seatLabel(s.id, 0).includes(GD_NAME[0]) && seatLabel(s.id, 1).includes('Honmaru')), '번호 규칙');
  for (let h = 1; h <= 38; h++) ok(L.filter((s) => s.hall === h).length === 250, h + '관 250석');
  ok(!GD_RE.test('JP-0-01-1') && !GD_RE.test('JP-39-01-1') && !GD_RE.test('JP-12-51-1') && !GD_RE.test('JP-N-07-3') && GD_RE.test('JP-38-50-5') && GD_RE.test('JP-1-01-1'), '번호 범위');
  for (let h = 1; h <= 38; h++) for (const wall of ['L', 'R']) { const us = L.filter((s) => s.hall === h && s.wall === wall && s.row === 1).map((s) => s.u).sort((a, b) => a - b); ok(us.length === 25 && us.every((u, i) => !i || Math.abs(u - us[i - 1] - GD_CELL.pitch) < 1e-6), `칸 간격 ${h}${wall}`); }
  { const s = L.find((q) => q.id === 'JP-1-01-1'), e = L.find((q) => q.id === 'JP-1-25-1'); ok(s.x < e.x && s.nz > 0, '앞면 1열 = 서쪽(보는 사람 왼쪽)'); const b = L.find((q) => q.id === 'JP-1-26-1'), be = L.find((q) => q.id === 'JP-1-50-1'); ok(b.x > be.x && b.nz < 0, '뒷면 26열 = 동쪽'); }
  ok(HALLS.every((H, i) => !i || H.s < HALLS[i - 1].n - 2 * GD.wallT), '어전 겹침'); ok(HALLS.every((H) => Math.abs(H.dS - H.cx) < GD_W / 2 - 3 && (H.dN == null || Math.abs(H.dN - H.cx) < GD_W / 2 - 3)), '문 자리');
  ok(GD.aisle - 2 * 0.32 > 1.9 && GD.wallA > 2.3, '통로 폭');
  const W = (x, z) => gdWalk(x, z, 0.32);
  ok(W(0, -1) && W(0, 0.6) && !W(3, 0.6) && W(0, -14) && !W(GD.court, -8), '문 · 앞뜰'); ok(!W(5, -15.8), '남벽');
  { const H = HALLS[1]; ok(!W(H.cx, segInfo(9).mz) && W(H.cx, segInfo(9).mz + 1.4), '장 막힘 · 장 앞'); ok(!W(H.cx + GD_W / 2 + 0.2, H.cz), '동벽'); ok(W(H.dS, H.s + 0.2) && !W(H.dS + 3, H.s + 0.2), '남문'); }
  ok(HALLS.slice(0, -1).every((H) => W(H.dN, H.n - GD.wallT - GD.corr / 2) && !W(H.dN + 2, H.n - GD.wallT - GD.corr / 2)), '복도');
  let bad = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!W(st.x, st.z)) bad++; } ok(!bad, '칸 앞 설 자리 막힘 ' + bad);
  // 문에서 걸어서 모든 칸 앞에 닿는지 (0.25m 칸 채우기)
  { const S = 0.25, x0 = -36, z0 = -290, nx = Math.round(72 / S), nz = Math.round(292 / S), seen = new Uint8Array(nx * nz), idx = (x, z) => Math.round((z - z0) / S) * nx + Math.round((x - x0) / S);
    const q = [idx(0, -1)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop(), cx = x0 + (c % nx) * S, cz = z0 + Math.floor(c / nx) * S; for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const x = cx + dx, z = cz + dz, k = idx(x, z); if (k < 0 || k >= seen.length || seen[k] || x < x0 || x > x0 + 72) continue; if (W(x, z)) { seen[k] = 1; q.push(k); } } }
    let un = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!seen[idx(st.x, st.z)]) un++; } ok(!un, '걸어서 못 닿는 칸 ' + un); }
  ok(gdCam(HALLS[0].cx, HALLS[0].cz, GD.ceil) && !gdCam(HALLS[0].cx + 19, HALLS[0].cz, 2.5) && gdCam(HALLS[0].cx + GD_W / 2 + 0.2, HALLS[0].cz, 2), '카메라');
  ok(Array.from({ length: 38 }, (_, h) => [0, 1, 2, 3, 5, 8].map((li) => hallName(h + 1, li))).flat().every((t) => !/\d/.test(t)), '장 이름 숫자 없음');
  ok(new Set(Array.from({ length: 38 }, (_, h) => hallName(h + 1, 0))).size === 38, '장 이름 겹침');
  ok(Object.values(GD_DESK).every((a) => a.length === 9) && HALL_NAME.every((a) => a.length === 9) && GD_NAME.length === 9, '9개 언어');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', L.length, 'halls', HALLS.map((H) => `${H.s.toFixed(1)}~${H.n.toFixed(1)}`).join(' '));
}
