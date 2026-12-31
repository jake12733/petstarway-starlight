// 테마5 1만 칸 F안 (2026-12-23 대표 결정 '시안 f로 가자'): 소주 원림 별빛 회랑.
// 지도 밖 강남 정원(성곽 동쪽 성벽 달문으로 들어감). 가운데 연못 + 호심정, 연못을 도는 꺾인 복랑(가운데 흰 벽 양면에 칸) 고리 3겹.
// 고리 = 정다각형: 안쪽 8구간(연꽃 회랑) · 가운데 13구간(버들 회랑) · 바깥 17구간(대나무 회랑) = 38구간. 꼭짓점마다 작은 정자(건너가는 곳).
// 구간 하나 = 관 하나 = 연못 쪽 면 25열 + 바깥쪽 면 25열 × 5단 = 250석 → 38관 9,500석 (정전 실내 570석과 합쳐 10,070석).
// 정자 6곳은 쉬는 곳(자리 없음): 한 관 250석이 길이 34m 라 정자 안에는 넣지 않고 모두 회랑에 둠.
// 자리 번호: CN-관-열-단 (예: CN-12-07-3), 관 1~38. 정전 실내 CN-벽-열-단(벽 = 글자)과 안 겹침.
// 보이는 이름에는 숫자를 쓰지 않음(관 번호는 자리 번호에만). 중국 문화 점검: 숫자 4 이름 금지 · 종교 건물 아님(정원 회랑).
// 숫자만 담은 배치표. 장면은 starlight-theme5-china.js suzhouGarden() 이 이 표대로 만듦. 시험: node src/t5x-plan.js --selftest
// 좌표: 정원 가운데 기준 (x 동쪽+, z 남쪽+), 정원 가운데는 세계 (SZ.x, SZ.z). 달문(들어오는 문) = 남쪽 (0, SZ.wallR).
export const SZ_CELL = { w: 1.3, h: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, cols: 25, dep: 0.26 };
export const SZ = {
  x: 2000, z: 0, s: 41.8, half: 0.36, walk: 4.1, colR: 0.16, roofW: 4.5, wallTop: 4.7, eave: 3.85, ridge: 1.9, // (2026-12-31 대표 지시 '중국테마도 내부크기 키워') 회랑 걷는 폭 한쪽 약 2.2m → 3.3m: walk 2.95 → 4.1 · roofW 3.35 → 4.5 · 처마 3.45 → 3.85 · 용마루 1.6 → 1.9
  rings: [{ n: 8, h0: 1 }, { n: 13, h0: 9 }, { n: 17, h0: 22 }],
  pond: 36, isl: 7.5, islPost: 2.4, wallR: 126, node: 3.9, pav: { r: 68, half: 2.3 }, // (12-31) 꼭짓점 정자 node 3.1 → 3.9(회랑 폭 따라, 4.25 는 안쪽 고리 칸 앞 설 자리를 막음), 담 wallR 122 → 126(바깥 회랑 뒤 길 유지)
  bridge: [[0, 37.6], [0, 31], [4.5, 31], [4.5, 24], [-4.5, 24], [-4.5, 17], [0, 17], [0, 6.8]], bridgeW: 2.2,
  gate: { z: 88, x: 104.2, depth: 2.1, r: 1.7 }, // 성곽 동쪽 성벽 안쪽 면의 달문 (세계 좌표)
};
export const SZ_LEN = SZ_CELL.cols * SZ_CELL.pitch; // 칸 줄 길이 34m
export const SZ_SEG = SZ_LEN / 2 + 0.3; // 구간 가운데 → 벽 끝 기둥 바깥
export const SZ_RE = /^CN-(?:[1-9]|[12]\d|3[0-8])-(?:0[1-9]|[1-4]\d|50)-[1-5]$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
const L9 = (a, li) => a[li] ?? a[1];
export const SZ_NAME = ['소주 원림 별빛 회랑', 'Suzhou Garden Starlight Galleries', '蘇州庭園 星明かりの回廊', '苏州园林星光回廊', '蘇州園林星光迴廊', 'Galerías Estelares del Jardín de Suzhou', 'Galeries étoilées du jardin de Suzhou', 'Sternenlicht-Galerien im Suzhou-Garten', 'Hành lang Ánh sao Vườn Tô Châu'];
export const RING_NAME = [
  ['연꽃 회랑', 'Lotus Gallery', '蓮の回廊', '莲花回廊', '蓮花迴廊', 'Galería del Loto', 'Galerie du Lotus', 'Lotus-Galerie', 'Hành lang Sen'],
  ['버들 회랑', 'Willow Gallery', '柳の回廊', '垂柳回廊', '垂柳迴廊', 'Galería del Sauce', 'Galerie du Saule', 'Weiden-Galerie', 'Hành lang Liễu'],
  ['대나무 회랑', 'Bamboo Gallery', '竹の回廊', '翠竹回廊', '翠竹迴廊', 'Galería del Bambú', 'Galerie du Bambou', 'Bambus-Galerie', 'Hành lang Trúc'],
];
const SEG_KO = '가나다라마바사아자차카타파하거너더', SEG_EN = 'ABCDEFGHIJKLMNOPQ';
export const FACE = { L: ['연못 쪽 면', 'pond side', '池側の面', '池塘一侧', '池塘一側', 'lado del estanque', 'côté bassin', 'Teichseite', 'mặt hướng hồ'], R: ['바깥쪽 면', 'outer side', '外側の面', '外侧', '外側', 'lado exterior', 'côté extérieur', 'Außenseite', 'mặt ngoài'] };
export const SZ_DESK = {
  area: ['소주 원림 회랑', 'Suzhou Garden', '蘇州庭園', '苏州园林', '蘇州園林', 'Jardín de Suzhou', 'Jardin de Suzhou', 'Suzhou-Garten', 'Vườn Tô Châu'],
  old: ['자금성 실내 봉안당', 'Forbidden City indoor', '紫禁城 屋内', '紫禁城室内', '紫禁城室內', 'Ciudad Prohibida (interior)', 'Cité interdite (intérieur)', 'Verbotene Stadt (innen)', 'Tử Cấm Thành (trong nhà)'],
  seats: ['석', 'spots', '席', '个位', '個位', 'lugares', 'places', 'Plätze', 'chỗ'],
  free: ['빈자리', 'free', '空き', '空位', '空位', 'libres', 'libres', 'frei', 'trống'],
  sub: ['연못을 도는 회랑 세 겹 · 회랑 한 구간 = 250석', 'Three galleries around the pond · one stretch = 250 spots', '池をめぐる三重の回廊・回廊ひと区間 = 250席', '环绕池塘的三重回廊 · 每段回廊 = 250个位', '環繞池塘的三重迴廊 · 每段迴廊 = 250個位', 'Tres galerías alrededor del estanque · cada tramo = 250 lugares', 'Trois galeries autour du bassin · un tronçon = 250 places', 'Drei Galerien um den Teich · ein Abschnitt = 250 Plätze', 'Ba vòng hành lang quanh hồ · mỗi đoạn = 250 chỗ'],
  step1: ['① 회랑', '① Gallery', '① 回廊', '① 回廊', '① 迴廊', '① Galería', '① Galerie', '① Galerie', '① Hành lang'],
  step2: ['② 구간', '② Stretch', '② 区間', '② 区段', '② 區段', '② Tramo', '② Tronçon', '② Abschnitt', '② Đoạn'],
  step3: ['③ 면 · 구역', '③ Side · Section', '③ 面・区域', '③ 面 · 区域', '③ 面 · 區域', '③ Cara · Sección', '③ Face · Section', '③ Seite · Bereich', '③ Mặt · Khu'],
  step4: ['④ 칸 선택', '④ Choose a spot', '④ 場所を選ぶ', '④ 选择位置', '④ 選擇位置', '④ Elige un lugar', '④ Choisir une place', '④ Platz wählen', '④ Chọn chỗ'],
  hint2: ['구간 이름은 남쪽 달문에서 시계 방향', 'Stretches run clockwise from the south moon gate', '区間名は南の月洞門から時計回り', '区段名称从南侧月洞门顺时针排列', '區段名稱從南側月洞門順時針排列', 'Los tramos siguen el sentido horario desde la puerta lunar sur', 'Les tronçons suivent le sens horaire depuis la porte de lune sud', 'Abschnitte im Uhrzeigersinn ab dem südlichen Mondtor', 'Các đoạn theo chiều kim đồng hồ từ cổng trăng phía nam'],
  hint3: ['한 구역 = 5칸 × 5단', 'One section = 5 spots × 5 rows', '1区域 = 5マス × 5段', '每区 = 5格 × 5层', '每區 = 5格 × 5層', 'Una sección = 5 lugares × 5 filas', 'Une section = 5 places × 5 rangs', 'Ein Bereich = 5 Plätze × 5 Reihen', 'Một khu = 5 chỗ × 5 hàng'],
  hint4: ['○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 열', '○ Free · ★ Mine · top = row 5 · number = column', '○ 空き・★ 自分の場所・上が5段・数字 = 列', '○ 空位 · ★ 我的位置 · 最上为第5层 · 数字 = 列', '○ 空位 · ★ 我的位置 · 最上為第5層 · 數字 = 列', '○ Libre · ★ Mío · arriba = fila 5 · número = columna', '○ Libre · ★ À moi · haut = rang 5 · numéro = colonne', '○ Frei · ★ Meiner · oben = Reihe 5 · Zahl = Spalte', '○ Trống · ★ Của tôi · trên cùng = hàng 5 · số = cột'],
  section: ['구역', 'Section', '区域', '区', '區', 'Sección', 'Section', 'Bereich', 'Khu'],
  viewAll: ['🗺️ 정원 전체 보기', '🗺️ Whole garden', '🗺️ 庭園全体', '🗺️ 园林全景', '🗺️ 園林全景', '🗺️ Todo el jardín', '🗺️ Tout le jardin', '🗺️ Ganzer Garten', '🗺️ Toàn khu vườn'],
  viewSeg: ['🏮 고른 구간 앞에서 보기', '🏮 View the chosen stretch', '🏮 選んだ区間の前で見る', '🏮 在所选区段前查看', '🏮 在所選區段前查看', '🏮 Ver el tramo elegido', '🏮 Voir le tronçon choisi', '🏮 Gewählten Abschnitt ansehen', '🏮 Xem đoạn đã chọn'],
  enter: ['🌕 소주 원림 별빛 회랑에 왔어요. 회랑 칸을 누르면 아이 자리를 고를 수 있어요.', '🌕 Welcome to the Suzhou Garden Starlight Galleries. Tap a niche in the galleries to choose a spot.', '🌕 蘇州庭園 星明かりの回廊に来ました。回廊のマスを押すと場所を選べます。', '🌕 欢迎来到苏州园林星光回廊。点击回廊格位即可挑选位置。', '🌕 歡迎來到蘇州園林星光迴廊。點擊迴廊格位即可挑選位置。', '🌕 Bienvenido a las Galerías Estelares del Jardín de Suzhou. Toca un nicho para elegir un lugar.', '🌕 Bienvenue aux Galeries étoilées du jardin de Suzhou. Touchez une niche pour choisir une place.', '🌕 Willkommen in den Sternenlicht-Galerien. Tippe auf eine Nische, um einen Platz zu wählen.', '🌕 Chào mừng đến Hành lang Ánh sao Vườn Tô Châu. Chạm vào một ô để chọn chỗ.'],
  back: ['🏯 중국 명소 성곽으로 돌아왔어요.', '🏯 Back in the China Landmarks Fortress.', '🏯 中国名所の城郭に戻りました。', '🏯 已回到中国名胜城郭。', '🏯 已回到中國名勝城郭。', '🏯 De vuelta en la fortaleza.', '🏯 De retour dans la citadelle.', '🏯 Zurück in der Festung.', '🏯 Đã trở lại thành quách.'],
  island: ['호심정', 'Lake-heart Pavilion', '湖心亭', '湖心亭', '湖心亭', 'Pabellón del lago', 'Pavillon du lac', 'Seeherz-Pavillon', 'Đình giữa hồ'],
  pavilion: ['정자', 'pavilion', '亭', '亭子', '亭子', 'pabellón', 'pavillon', 'Pavillon', 'đình'],
  head: ['자금성 실내 봉안당과 소주 원림 회랑에서 아이가 머물 자리를 골라 주세요. 모두', 'Choose a resting place in the Forbidden City hall or the Suzhou Garden galleries. Total', '紫禁城の屋内納骨堂か蘇州庭園の回廊で、子が眠る場所を選んでください。全', '请在紫禁城室内灵骨堂或苏州园林回廊为毛孩子挑选安息之所。共', '請在紫禁城室內靈骨堂或蘇州園林迴廊為毛孩子挑選安息之所。共', 'Elige un lugar de descanso en la sala de la Ciudad Prohibida o en las galerías de Suzhou. Total', 'Choisissez une place dans la salle de la Cité interdite ou dans les galeries de Suzhou. Total', 'Wähle einen Ruheplatz in der Halle der Verbotenen Stadt oder in den Suzhou-Galerien. Insgesamt', 'Hãy chọn chỗ an nghỉ trong nhà Tử Cấm Thành hoặc hành lang vườn Tô Châu. Tổng'],
  exitSign: ['중국 명소 성곽으로', 'To the China Landmarks Fortress', '中国名所の城郭へ', '前往中国名胜城郭', '前往中國名勝城郭', 'A la fortaleza de China', 'Vers la citadelle de Chine', 'Zur China-Festung', 'Về thành quách Trung Hoa'],
  gateSign: ['🌕 소주 원림 별빛 회랑 (달문으로 들어가요)', '🌕 Suzhou Garden Starlight Galleries (through the moon gate)', '🌕 蘇州庭園 星明かりの回廊(月洞門から)', '🌕 苏州园林星光回廊（由月洞门进入）', '🌕 蘇州園林星光迴廊（由月洞門進入）', '🌕 Galerías Estelares de Suzhou (por la puerta lunar)', '🌕 Galeries étoilées de Suzhou (par la porte de lune)', '🌕 Suzhou-Galerien (durch das Mondtor)', '🌕 Hành lang Ánh sao Tô Châu (qua cổng trăng)'],
};
export const szText = (k, li = langIdx()) => L9(SZ_DESK[k], li);

// 고리 i: 꼭짓점 반지름 R, 변 가운데까지 a. 꼭짓점 k 는 남쪽(0, R)에서 시작해 시계 방향(위에서 볼 때 남 → 서 → 북 → 동)
export const ringR = (i) => SZ.s / (2 * Math.sin(Math.PI / SZ.rings[i].n));
export const ringA = (i) => ringR(i) * Math.cos(Math.PI / SZ.rings[i].n);
export function vertex(i, k) { const R = ringR(i), th = Math.PI / 2 + (2 * Math.PI * k) / SZ.rings[i].n; return [R * Math.cos(th), R * Math.sin(th)]; }
// 관 번호 → 고리 · 구간 · 가운데 · 방향(t: 꼭짓점 k → k+1, o: 바깥쪽)
export function segInfo(h) {
  h = +h; const i = SZ.rings.findIndex((r) => h >= r.h0 && h < r.h0 + r.n); if (i < 0) return null;
  const k = h - SZ.rings[i].h0, A = vertex(i, k), B = vertex(i, k + 1), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ml = Math.hypot(mx, mz);
  return { ring: i, k, A, B, mx, mz, tx: (B[0] - A[0]) / L, tz: (B[1] - A[1]) / L, ox: mx / ml, oz: mz / ml, ry: Math.atan2(-(B[1] - A[1]), B[0] - A[0]) };
}
export const hallCount = () => SZ.rings.reduce((s, r) => s + r.n, 0);
export function hallName(h, li = 0) {
  const I = segInfo(h); if (!I) return String(h); const r = L9(RING_NAME[I.ring], li), L = SEG_EN[I.k];
  return [`${r} ${SEG_KO[I.k]} 구간`, `${r} ${L}`, `${r} ${L}区`, `${r} ${L}段`, `${r} ${L}段`, `${r} ${L}`, `${r} ${L}`, `${r} ${L}`, `${r} ${L}`][li] ?? `${r} ${L}`;
}
export const segLetter = (h, li = 0) => { const I = segInfo(h); return I ? (li ? SEG_EN[I.k] : SEG_KO[I.k]) : ''; };
export const bayLetter = (b, li = 0) => (li ? 'ABCDE' : '가나다라마')[b - 1] || ''; // 구역 이름에도 숫자(4)를 안 씀
export const seatId = (h, col, row) => `CN-${h}-${String(col).padStart(2, '0')}-${row}`;
// 칸 하나 (정원 좌표). 앞면(L, 1~25열) = 연못 쪽을 보는 면, 뒷면(R, 26~50열) = 바깥쪽 면. 열은 그 면을 보는 사람의 왼쪽부터.
// nx, nz = 칸 입구가 보는 방향, u = 구간 가운데에서 t 방향 거리
export function seats() {
  const out = [], C = SZ_CELL;
  for (let h = 1; h <= hallCount(); h++) {
    const I = segInfo(h);
    for (let col = 1; col <= C.cols * 2; col++) for (let row = 1; row <= C.rows; row++) {
      const back = col > C.cols, j = (col - 1) % C.cols, nx = back ? I.ox : -I.ox, nz = back ? I.oz : -I.oz;
      const lx = -nz, lz = nx; // 칸을 보는 사람(방향 -n)의 왼쪽 = (fz, -fx), f = -n
      const d = SZ_LEN / 2 - (j + 0.5) * C.pitch, u = d * (lx * I.tx + lz * I.tz);
      out.push({ id: seatId(h, col, row), hall: h, ring: I.ring, col, row, wall: back ? 'R' : 'L', bay: Math.floor(j / 5) + 1, c: (j % 5) + 1, u,
        x: I.mx + I.tx * u + nx * SZ.half, y: C.y0 + (row - 1) * C.rp, z: I.mz + I.tz * u + nz * SZ.half, nx, nz });
    }
  }
  return out;
}
export function seatLabel(id, li = langIdx()) {
  if (!SZ_RE.test(id || '')) return id; const [, h, c, r] = id.split('-'), col = +c, f = col > SZ_CELL.cols ? 'R' : 'L';
  const cr = [`${col}열 ${+r}단`, `Column ${col}, Row ${+r}`, `${col}列・${+r}段`, `第${col}列 · 第${+r}层`, `第${col}列 · 第${+r}層`, `Columna ${col}, fila ${+r}`, `Colonne ${col}, rang ${+r}`, `Spalte ${col}, Reihe ${+r}`, `Cột ${col}, hàng ${+r}`];
  return `${L9(SZ_NAME, li)} · ${hallName(+h, li)} · ${L9(FACE[f], li)} · ${L9(cr, li)}`;
}
// 회랑 고리별 기둥 · 꼭짓점 정자 · 쉼터 정자 · 호심정 기둥 (정원 좌표 [x, z, 반지름])
export const SZ_COLS = 11; // 구간 한쪽 기둥 수 (칸 줄 양 끝 + 3.4m 간격)
export function posts() {
  const out = [];
  for (let h = 1; h <= hallCount(); h++) { const I = segInfo(h); for (let j = 0; j < SZ_COLS; j++) { const u = -SZ_LEN / 2 + (j * SZ_LEN) / (SZ_COLS - 1); for (const s of [-1, 1]) out.push([I.mx + I.tx * u + I.ox * s * SZ.walk, I.mz + I.tz * u + I.oz * s * SZ.walk, SZ.colR]); } }
  SZ.rings.forEach((r, i) => { for (let k = 0; k < r.n; k++) { const [vx, vz] = vertex(i, k), l = Math.hypot(vx, vz), ox = vx / l, oz = vz / l; for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([vx + ox * a * SZ.node + -oz * b * SZ.node, vz + oz * a * SZ.node + ox * b * SZ.node, 0.2]); } });
  for (const [px, pz] of pavSpots()) for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([px + a * SZ.pav.half, pz + b * SZ.pav.half, 0.18]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([a * SZ.islPost, b * SZ.islPost, 0.18]); // 호심정
  return out;
}
// 쉼터 정자 6곳: 안쪽과 가운데 회랑 사이 띠, 남쪽 길(90°)은 비움
export const pavSpots = () => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 2 + Math.PI / 6 + (k * Math.PI) / 3; return [Math.cos(a) * SZ.pav.r, Math.sin(a) * SZ.pav.r]; });
// 구멍다리(구곡교) 직사각형 [x0, x1, z0, z1]
export const bridgeRects = () => { const B = SZ.bridge, w = SZ.bridgeW / 2, out = []; for (let i = 0; i < B.length - 1; i++) { const [ax, az] = B[i], [bx, bz] = B[i + 1]; out.push([Math.min(ax, bx) - w, Math.max(ax, bx) + w, Math.min(az, bz) - w, Math.max(az, bz) + w]); } return out; };
// 걸을 수 있는지 (정원 좌표, r = 몸 반지름). 남쪽 달문 터널은 열어 둠(밟으면 성곽으로)
let POSTS = null;
export function szWalk(x, z, r) {
  const d = Math.hypot(x, z);
  if (d > SZ.wallR - 0.5 - r) return z > 0 && Math.abs(x) < SZ.gate.r - 0.45 - r && z < SZ.wallR + SZ.gate.depth;
  if (d < SZ.pond + 0.5 + r) {
    if (d < SZ.isl - 0.35 - r) return !(Math.abs(Math.abs(x) - SZ.islPost) < 0.18 + r && Math.abs(Math.abs(z) - SZ.islPost) < 0.18 + r);
    return bridgeRects().some((b) => x > b[0] + r && x < b[1] - r && z > b[2] + r && z < b[3] - r);
  }
  for (let i = 0; i < SZ.rings.length; i++) {
    const a = ringA(i), R = ringR(i); if (d < a - 4 || d > R + 4) continue;
    const r0 = SZ.rings[i];
    for (let k = 0; k < r0.n; k++) {
      const I = segInfo(r0.h0 + k), dx = x - I.mx, dz = z - I.mz, u = dx * I.tx + dz * I.tz, w = dx * I.ox + dz * I.oz;
      if (Math.abs(u) > SZ.s / 2 + 4) continue;
      if (Math.abs(u) < SZ_SEG + r && Math.abs(w) < SZ.half + r) return false;
    }
  }
  POSTS ||= posts();
  for (const p of POSTS) if (Math.abs(x - p[0]) < 1 && Math.abs(z - p[1]) < 1 && Math.hypot(x - p[0], z - p[1]) < p[2] + r) return false;
  return true;
}
// 칸 앞에 설 자리 (정원 좌표)
export function seatStand(s, d = 1.65) { return { x: s.x + s.nx * d, z: s.z + s.nz * d, yaw: Math.atan2(s.nx, s.nz) }; }

// 시험: 칸 수 · 번호 · 관마다 250석 · 칸 겹침 · 고리 간격 · 걷기(입구 길 · 꼭짓점 건너기 · 칸 앞 · 벽 · 연못 · 다리) · 이름에 숫자 없음
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
  const L = seats(), ids = new Set(L.map((s) => s.id));
  ok(hallCount() === 38, '38관'); ok(L.length === 9500, '9500칸: ' + L.length); ok(ids.size === L.length, '번호 겹침');
  ok(L.every((s) => SZ_RE.test(s.id) && seatLabel(s.id, 0).includes(SZ_NAME[0]) && seatLabel(s.id, 1).includes('Suzhou')), '번호 규칙');
  for (let h = 1; h <= 38; h++) ok(L.filter((s) => s.hall === h).length === 250, h + '관 250석');
  ok(!SZ_RE.test('CN-0-01-1') && !SZ_RE.test('CN-39-01-1') && !SZ_RE.test('CN-12-51-1') && !SZ_RE.test('CN-N-07-3') && SZ_RE.test('CN-38-50-5') && SZ_RE.test('CN-1-01-1'), '번호 범위');
  for (let h = 1; h <= 38; h++) for (const wall of ['L', 'R']) { const us = L.filter((s) => s.hall === h && s.wall === wall && s.row === 1).map((s) => s.u).sort((a, b) => a - b); ok(us.length === 25 && us.every((u, i) => !i || u - us[i - 1] > SZ_CELL.w + 0.04), `${h}관 ${wall} 칸 겹침`); }
  { const s = L.find((q) => q.id === 'CN-1-01-1'), e = L.find((q) => q.id === 'CN-1-25-1'), I = segInfo(1), lx = -s.nz, lz = s.nx; ok((s.x - e.x) * lx + (s.z - e.z) * lz > 30, '1열 = 보는 사람 왼쪽'); ok(s.nx * I.ox + s.nz * I.oz < 0, '앞면 = 연못 쪽'); }
  ok(ringA(0) - SZ.roofW - SZ.pond > 8, '연못 둘레 길'); ok(ringA(1) - SZ.roofW - (ringR(0) + SZ.node + 0.5) > 15, '안쪽 띠'); ok(ringA(2) - SZ.roofW - (ringR(1) + SZ.node + 0.5) > 15, '바깥 띠'); ok(SZ.wallR - (ringR(2) + SZ.node + 0.5) > 4, '담 앞 길');
  ok(pavSpots().every(([x, z]) => { const d = Math.hypot(x, z); return d - SZ.pav.half * 1.5 > ringR(0) + SZ.node + 2 && d + SZ.pav.half * 1.5 < ringA(1) - SZ.roofW - 2; }), '정자 자리');
  ok(SZ.s / 2 - SZ_SEG > 3.4, '꼭짓점 건너는 틈');
  const W = (x, z) => szWalk(x, z, 0.32);
  for (let z = 6; z <= SZ.wallR + 1; z += 0.5) { const onB = z < SZ.pond + 1; if (!onB) ok(W(0, z), '입구 길 ' + z); }
  for (const [x, z] of [[0, 33], [2, 31], [4.5, 27], [-4.5, 20], [0, 10], [0, 0]]) ok(W(x, z), '다리 · 섬 ' + x + ',' + z);
  ok(!W(10, 20) && !W(-20, 0), '연못 막힘'); ok(!W(74, 104), '담 막힘'); ok(W(0, SZ.wallR + 0.6), '달문 터널');
  SZ.rings.forEach((r, i) => { for (let k = 0; k < r.n; k++) { const [vx, vz] = vertex(i, k), l = Math.hypot(vx, vz); ok(W(vx, vz) && W(vx - vx / l * 2.2, vz - vz / l * 2.2) && W(vx + vx / l * 2.2, vz + vz / l * 2.2), `꼭짓점 건너기 ${i}-${k}`); } });
  { const I = segInfo(12); ok(!W(I.mx, I.mz) && !W(I.mx + I.ox * 0.5, I.mz + I.oz * 0.5), '회랑 벽'); }
  let bad = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!W(st.x, st.z)) bad++; } ok(!bad, '칸 앞 설 자리 막힘 ' + bad);
  ok(Array.from({ length: 38 }, (_, h) => [0, 1, 2, 5, 8].map((li) => hallName(h + 1, li))).flat().every((t) => !/\d/.test(t)), '구간 이름 숫자 없음');
  ok(new Set(Array.from({ length: 38 }, (_, h) => hallName(h + 1, 0))).size === 38, '구간 이름 겹침');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', L.length, 'R', [0, 1, 2].map((i) => ringR(i).toFixed(1)).join('/'));
}
