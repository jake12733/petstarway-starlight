// 테마7 1만 칸 G안 (2026-12-24 대표 결정 'g'): 난초 정원 별빛 온실 회랑.
// 지도 밖(세계 GH.x, GH.z)에 따로 지은 유리 온실 정원. 난초 정원 북쪽 물가 잔디의 유리문(GH.gate)으로 걸어 들어감(테마5 소주 원림 달문과 같은 방식, 포털문 없음).
// 가운데 연꽃 연못 + 연못 가운데 유리 정자, 연못을 도는 흰 철골 유리 회랑(가운데 흰 벽 양면에 칸) 고리 3겹. 배치는 테마5 원림 배치표(t5x-plan.js)와 같음(걷기 시험을 통과한 짜임).
// 고리 = 정다각형: 안쪽 8구간(난초 회랑) · 가운데 13구간(프랜지파니 회랑) · 바깥 17구간(부겐빌레아 회랑) = 38구간. 꼭짓점마다 작은 유리 정자(건너가는 곳).
// 구간 하나 = 관 하나 = 연못 쪽 면 25열 + 바깥쪽 면 25열 × 5단 = 250석 → 38관 9,500석 (마리나 베이 실내 봉안당 570석과 합쳐 10,070석).
// 쉼터 유리 정자 6곳은 쉬는 곳(자리 없음).
// 자리 번호: SG-관-열-단 (예: SG-12-07-3), 관 1~38. 실내 봉안당 SG-벽-열-단(벽 = 글자)과 안 겹침.
// 싱가포르 문화 점검: 보이는 이름에 숫자를 쓰지 않음(4 기피, 관 번호는 자리 번호에만) · 종교 건물 아님(정원 온실) · 실제 건물 이름 · 로고 없음.
// 숫자만 담은 배치표. 장면은 starlight-theme7-singapore.js ghBuild() 가 이 표대로 만듦. 시험: node src/t7x-plan.js --selftest
// 좌표: 정원 가운데 기준 (x 동쪽+, z 남쪽+), 정원 가운데는 세계 (GH.x, GH.z). 유리문(들어오는 문) = 남쪽 (0, GH.wallR).
export const GH_CELL = { w: 1.3, h: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, cols: 25, dep: 0.26 };
export const GH = {
  x: 3000, z: 0, s: 41.8, half: 0.36, walk: 2.95, colR: 0.16, roofW: 3.35, wallTop: 4.7, eave: 3.45, ridge: 1.6,
  rings: [{ n: 8, h0: 1 }, { n: 13, h0: 9 }, { n: 17, h0: 22 }],
  pond: 36, isl: 7.5, islPost: 2.4, wallR: 122, node: 3.1, pav: { r: 68, half: 2.3 },
  bridge: [[0, 37.6], [0, 31], [4.5, 31], [4.5, 24], [-4.5, 24], [-4.5, 17], [0, 17], [0, 6.8]], bridgeW: 2.2,
  gate: { x: 20, z: -103, depth: 3, r: 2.5, w: 7.4, h: 4.3 }, // (12-31 '입구도 넓혀') 문 반폭 1.7 → 2.5 // 난초 정원 북쪽 물가 잔디의 유리문 (세계 좌표, 앞면 z = 남쪽을 봄, 깊이 -z)
};
export const GH_LEN = GH_CELL.cols * GH_CELL.pitch; // 칸 줄 길이 34m
export const GH_SEG = GH_LEN / 2 + 0.3; // 구간 가운데 → 벽 끝 기둥 바깥
export const GH_RE = /^SG-(?:[1-9]|[12]\d|3[0-8])-(?:0[1-9]|[1-4]\d|50)-[1-5]$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
const L9 = (a, li) => a[li] ?? a[1];
export const GH_NAME = ['난초 정원 별빛 온실 회랑', 'Orchid Garden Starlight Glasshouse', '蘭の庭園 星明かりの温室回廊', '兰花园星光温室回廊', '蘭花園星光溫室迴廊', 'Invernadero Estelar del Jardín de Orquídeas', 'Serre étoilée du jardin des orchidées', 'Sternenlicht-Glashaus im Orchideengarten', 'Nhà kính Ánh sao Vườn Lan'];
export const RING_NAME = [
  ['난초 회랑', 'Orchid Gallery', '蘭の回廊', '兰花回廊', '蘭花迴廊', 'Galería de las Orquídeas', 'Galerie des Orchidées', 'Orchideen-Galerie', 'Hành lang Lan'],
  ['프랜지파니 회랑', 'Frangipani Gallery', 'プルメリアの回廊', '鸡蛋花回廊', '雞蛋花迴廊', 'Galería del Frangipani', 'Galerie des Frangipaniers', 'Frangipani-Galerie', 'Hành lang Hoa Sứ'],
  ['부겐빌레아 회랑', 'Bougainvillea Gallery', 'ブーゲンビリアの回廊', '九重葛回廊', '九重葛迴廊', 'Galería de la Buganvilla', 'Galerie des Bougainvilliers', 'Bougainvillea-Galerie', 'Hành lang Hoa Giấy'],
];
const SEG_KO = '가나다라마바사아자차카타파하거너더', SEG_EN = 'ABCDEFGHIJKLMNOPQ';
export const FACE = { L: ['연못 쪽 면', 'pond side', '池側の面', '池塘一侧', '池塘一側', 'lado del estanque', 'côté bassin', 'Teichseite', 'mặt hướng hồ'], R: ['바깥쪽 면', 'outer side', '外側の面', '外侧', '外側', 'lado exterior', 'côté extérieur', 'Außenseite', 'mặt ngoài'] };
// 단계 표시에도 숫자(① ② ③ ④)를 쓰지 않음: 싱가포르 4 기피
export const GH_DESK = {
  area: ['난초 정원 온실 회랑', 'Orchid Glasshouse', '蘭の温室回廊', '兰花温室回廊', '蘭花溫室迴廊', 'Invernadero de Orquídeas', 'Serre des orchidées', 'Orchideen-Glashaus', 'Nhà kính Lan'],
  old: ['마리나 베이 실내 봉안당', 'Marina Bay indoor', 'マリーナベイ 屋内', '滨海湾室内', '濱海灣室內', 'Marina Bay (interior)', 'Marina Bay (intérieur)', 'Marina Bay (innen)', 'Marina Bay (trong nhà)'],
  seats: ['석', 'spots', '席', '个位', '個位', 'lugares', 'places', 'Plätze', 'chỗ'],
  free: ['빈자리', 'free', '空き', '空位', '空位', 'libres', 'libres', 'frei', 'trống'],
  sub: ['연못을 도는 유리 회랑 세 겹 · 회랑 한 구간 = 250석', 'Three glass galleries around the lotus pond · one stretch = 250 spots', '蓮池をめぐる三重のガラス回廊・回廊ひと区間 = 250席', '环绕莲池的三重玻璃回廊 · 每段回廊 = 250个位', '環繞蓮池的三重玻璃迴廊 · 每段迴廊 = 250個位', 'Tres galerías de cristal alrededor del estanque · cada tramo = 250 lugares', 'Trois galeries de verre autour du bassin · un tronçon = 250 places', 'Drei Glasgalerien um den Lotusteich · ein Abschnitt = 250 Plätze', 'Ba hành lang kính quanh hồ sen · mỗi đoạn = 250 chỗ'],
  step1: ['🌸 회랑', '🌸 Gallery', '🌸 回廊', '🌸 回廊', '🌸 迴廊', '🌸 Galería', '🌸 Galerie', '🌸 Galerie', '🌸 Hành lang'],
  step2: ['🌿 구간', '🌿 Stretch', '🌿 区間', '🌿 区段', '🌿 區段', '🌿 Tramo', '🌿 Tronçon', '🌿 Abschnitt', '🌿 Đoạn'],
  step3: ['🧭 면 · 구역', '🧭 Side · Section', '🧭 面・区域', '🧭 面 · 区域', '🧭 面 · 區域', '🧭 Cara · Sección', '🧭 Face · Section', '🧭 Seite · Bereich', '🧭 Mặt · Khu'],
  step4: ['✨ 칸 선택', '✨ Choose a spot', '✨ 場所を選ぶ', '✨ 选择位置', '✨ 選擇位置', '✨ Elige un lugar', '✨ Choisir une place', '✨ Platz wählen', '✨ Chọn chỗ'],
  hint2: ['구간 이름은 남쪽 유리문에서 시계 방향', 'Stretches run clockwise from the south glass door', '区間名は南のガラス扉から時計回り', '区段名称从南侧玻璃门顺时针排列', '區段名稱從南側玻璃門順時針排列', 'Los tramos siguen el sentido horario desde la puerta de cristal sur', 'Les tronçons suivent le sens horaire depuis la porte vitrée sud', 'Abschnitte im Uhrzeigersinn ab der südlichen Glastür', 'Các đoạn xếp theo chiều kim đồng hồ từ cửa kính phía nam'],
  hint3: ['한 구역 = 5칸 × 5단', 'One section = 5 spots × 5 rows', '1区域 = 5マス × 5段', '每区 = 5格 × 5层', '每區 = 5格 × 5層', 'Una sección = 5 lugares × 5 filas', 'Une section = 5 places × 5 rangs', 'Ein Bereich = 5 Plätze × 5 Reihen', 'Một khu = 5 chỗ × 5 hàng'],
  hint4: ['○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 열', '○ Free · ★ Mine · top = row 5 · number = column', '○ 空き・★ 自分の場所・上が5段・数字 = 列', '○ 空位 · ★ 我的位置 · 最上为第5层 · 数字 = 列', '○ 空位 · ★ 我的位置 · 最上為第5層 · 數字 = 列', '○ Libre · ★ Mío · arriba = fila 5 · número = columna', '○ Libre · ★ À moi · haut = rang 5 · numéro = colonne', '○ Frei · ★ Meiner · oben = Reihe 5 · Zahl = Spalte', '○ Trống · ★ Của tôi · trên cùng = hàng 5 · số = cột'],
  section: ['구역', 'Section', '区域', '区', '區', 'Sección', 'Section', 'Bereich', 'Khu'],
  viewAll: ['🗺️ 온실 전체 보기', '🗺️ Whole glasshouse', '🗺️ 温室全体', '🗺️ 温室全景', '🗺️ 溫室全景', '🗺️ Todo el invernadero', '🗺️ Toute la serre', '🗺️ Ganzes Glashaus', '🗺️ Toàn nhà kính'],
  viewSeg: ['🌸 고른 구간 앞에서 보기', '🌸 View the chosen stretch', '🌸 選んだ区間の前で見る', '🌸 在所选区段前查看', '🌸 在所選區段前查看', '🌸 Ver el tramo elegido', '🌸 Voir le tronçon choisi', '🌸 Gewählten Abschnitt ansehen', '🌸 Xem đoạn đã chọn'],
  enter: ['🌸 난초 정원 별빛 온실 회랑에 왔어요. 회랑 칸을 누르면 아이 자리를 고를 수 있어요.', '🌸 Welcome to the Orchid Garden Starlight Glasshouse. Tap a niche in the galleries to choose a spot.', '🌸 蘭の庭園 星明かりの温室回廊に来ました。回廊のマスを押すと場所を選べます。', '🌸 欢迎来到兰花园星光温室回廊。点击回廊格位即可挑选位置。', '🌸 歡迎來到蘭花園星光溫室迴廊。點擊迴廊格位即可挑選位置。', '🌸 Bienvenido al Invernadero Estelar del Jardín de Orquídeas. Toca un nicho para elegir un lugar.', '🌸 Bienvenue dans la Serre étoilée du jardin des orchidées. Touchez une niche pour choisir une place.', '🌸 Willkommen im Sternenlicht-Glashaus. Tippe auf eine Nische, um einen Platz zu wählen.', '🌸 Chào mừng đến Nhà kính Ánh sao Vườn Lan. Chạm vào một ô để chọn chỗ.'],
  back: ['🌸 싱가포르 명소 정원으로 돌아왔어요.', '🌸 Back in the Singapore Landmarks Garden.', '🌸 シンガポール名所の庭園に戻りました。', '🌸 已回到新加坡名胜花园。', '🌸 已回到新加坡名勝花園。', '🌸 De vuelta en el jardín de Singapur.', '🌸 De retour au jardin de Singapour.', '🌸 Zurück im Singapur-Garten.', '🌸 Đã trở lại vườn Singapore.'],
  island: ['연못 가운데 유리 정자', 'Pond-heart glass pavilion', '池の中のガラスあずまや', '池心玻璃亭', '池心玻璃亭', 'Pabellón de cristal del estanque', 'Pavillon de verre du bassin', 'Glaspavillon im Teich', 'Đình kính giữa hồ'],
  pavilion: ['유리 정자', 'glass pavilion', 'ガラスのあずまや', '玻璃亭', '玻璃亭', 'pabellón de cristal', 'pavillon de verre', 'Glaspavillon', 'đình kính'],
  head: ['마리나 베이 실내 봉안당과 난초 정원 온실 회랑에서 아이가 머물 자리를 골라 주세요. 모두', 'Choose a resting place in the Marina Bay indoor hall or the Orchid Glasshouse galleries. Total', 'マリーナベイの屋内納骨堂か蘭の温室回廊で、子が眠る場所を選んでください。全', '请在滨海湾室内灵骨堂或兰花温室回廊为毛孩子挑选安息之所。共', '請在濱海灣室內靈骨堂或蘭花溫室迴廊為毛孩子挑選安息之所。共', 'Elige un lugar de descanso en la sala de Marina Bay o en las galerías del invernadero. Total', 'Choisissez une place dans la salle de Marina Bay ou dans les galeries de la serre. Total', 'Wähle einen Ruheplatz in der Marina-Bay-Halle oder in den Glashaus-Galerien. Insgesamt', 'Hãy chọn nơi an nghỉ trong sảnh Marina Bay hoặc hành lang nhà kính. Tổng'],
  exitSign: ['싱가포르 명소 정원으로', 'To the Singapore Landmarks Garden', 'シンガポール名所の庭園へ', '前往新加坡名胜花园', '前往新加坡名勝花園', 'Al jardín de Singapur', 'Vers le jardin de Singapour', 'Zum Singapur-Garten', 'Về vườn Singapore'],
  gateSign: ['🌸 난초 정원 별빛 온실 회랑 (유리문으로 들어가요)', '🌸 Orchid Garden Starlight Glasshouse (walk in through the glass door)', '🌸 蘭の庭園 星明かりの温室回廊(ガラス扉から)', '🌸 兰花园星光温室回廊（由玻璃门进入）', '🌸 蘭花園星光溫室迴廊（由玻璃門進入）', '🌸 Invernadero Estelar de Orquídeas (por la puerta de cristal)', '🌸 Serre étoilée des orchidées (par la porte vitrée)', '🌸 Sternenlicht-Glashaus (durch die Glastür)', '🌸 Nhà kính Ánh sao Vườn Lan (đi qua cửa kính)'],
  corridor: ['유리 회랑', 'glass gallery', 'ガラス回廊', '玻璃回廊', '玻璃迴廊', 'galería de cristal', 'galerie vitrée', 'Glasgalerie', 'hành lang kính'],
};
export const ghText = (k, li = langIdx()) => L9(GH_DESK[k], li);

// 고리 i: 꼭짓점 반지름 R, 변 가운데까지 a. 꼭짓점 k 는 남쪽(0, R)에서 시작해 시계 방향(위에서 볼 때 남 → 서 → 북 → 동)
export const ringR = (i) => GH.s / (2 * Math.sin(Math.PI / GH.rings[i].n));
export const ringA = (i) => ringR(i) * Math.cos(Math.PI / GH.rings[i].n);
export function vertex(i, k) { const R = ringR(i), th = Math.PI / 2 + (2 * Math.PI * k) / GH.rings[i].n; return [R * Math.cos(th), R * Math.sin(th)]; }
// 관 번호 → 고리 · 구간 · 가운데 · 방향(t: 꼭짓점 k → k+1, o: 바깥쪽)
export function segInfo(h) {
  h = +h; const i = GH.rings.findIndex((r) => h >= r.h0 && h < r.h0 + r.n); if (i < 0) return null;
  const k = h - GH.rings[i].h0, A = vertex(i, k), B = vertex(i, k + 1), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ml = Math.hypot(mx, mz);
  return { ring: i, k, A, B, mx, mz, tx: (B[0] - A[0]) / L, tz: (B[1] - A[1]) / L, ox: mx / ml, oz: mz / ml, ry: Math.atan2(-(B[1] - A[1]), B[0] - A[0]) };
}
export const hallCount = () => GH.rings.reduce((s, r) => s + r.n, 0);
export function hallName(h, li = 0) {
  const I = segInfo(h); if (!I) return String(h); const r = L9(RING_NAME[I.ring], li), L = SEG_EN[I.k];
  return [`${r} ${SEG_KO[I.k]} 구간`, `${r} ${L}`, `${r} ${L}区`, `${r} ${L}段`, `${r} ${L}段`, `${r} ${L}`, `${r} ${L}`, `${r} ${L}`, `${r} ${L}`][li] ?? `${r} ${L}`;
}
export const segLetter = (h, li = 0) => { const I = segInfo(h); return I ? (li ? SEG_EN[I.k] : SEG_KO[I.k]) : ''; };
export const bayLetter = (b, li = 0) => (li ? 'ABCDE' : '가나다라마')[b - 1] || ''; // 구역 이름에도 숫자(4)를 안 씀
export const seatId = (h, col, row) => `SG-${h}-${String(col).padStart(2, '0')}-${row}`;
// 칸 하나 (정원 좌표). 앞면(L, 1~25열) = 연못 쪽을 보는 면, 뒷면(R, 26~50열) = 바깥쪽 면. 열은 그 면을 보는 사람의 왼쪽부터.
// nx, nz = 칸 입구가 보는 방향, u = 구간 가운데에서 t 방향 거리
export function seats() {
  const out = [], C = GH_CELL;
  for (let h = 1; h <= hallCount(); h++) {
    const I = segInfo(h);
    for (let col = 1; col <= C.cols * 2; col++) for (let row = 1; row <= C.rows; row++) {
      const back = col > C.cols, j = (col - 1) % C.cols, nx = back ? I.ox : -I.ox, nz = back ? I.oz : -I.oz;
      const lx = -nz, lz = nx; // 칸을 보는 사람(방향 -n)의 왼쪽 = (fz, -fx), f = -n
      const d = GH_LEN / 2 - (j + 0.5) * C.pitch, u = d * (lx * I.tx + lz * I.tz);
      out.push({ id: seatId(h, col, row), hall: h, ring: I.ring, col, row, wall: back ? 'R' : 'L', bay: Math.floor(j / 5) + 1, c: (j % 5) + 1, u,
        x: I.mx + I.tx * u + nx * GH.half, y: C.y0 + (row - 1) * C.rp, z: I.mz + I.tz * u + nz * GH.half, nx, nz });
    }
  }
  return out;
}
export function seatLabel(id, li = langIdx()) {
  if (!GH_RE.test(id || '')) return id; const [, h, c, r] = id.split('-'), col = +c, f = col > GH_CELL.cols ? 'R' : 'L';
  const cr = [`${col}열 ${+r}단`, `Column ${col}, Row ${+r}`, `${col}列・${+r}段`, `第${col}列 · 第${+r}层`, `第${col}列 · 第${+r}層`, `Columna ${col}, fila ${+r}`, `Colonne ${col}, rang ${+r}`, `Spalte ${col}, Reihe ${+r}`, `Cột ${col}, hàng ${+r}`];
  return `${L9(GH_NAME, li)} · ${hallName(+h, li)} · ${L9(FACE[f], li)} · ${L9(cr, li)}`;
}
// 회랑 고리별 기둥 · 꼭짓점 유리 정자 · 쉼터 정자 · 연못 가운데 정자 기둥 (정원 좌표 [x, z, 반지름])
export const GH_COLS = 11; // 구간 한쪽 기둥 수 (칸 줄 양 끝 + 3.4m 간격)
export function posts() {
  const out = [];
  for (let h = 1; h <= hallCount(); h++) { const I = segInfo(h); for (let j = 0; j < GH_COLS; j++) { const u = -GH_LEN / 2 + (j * GH_LEN) / (GH_COLS - 1); for (const s of [-1, 1]) out.push([I.mx + I.tx * u + I.ox * s * GH.walk, I.mz + I.tz * u + I.oz * s * GH.walk, GH.colR]); } }
  GH.rings.forEach((r, i) => { for (let k = 0; k < r.n; k++) { const [vx, vz] = vertex(i, k), l = Math.hypot(vx, vz), ox = vx / l, oz = vz / l; for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([vx + ox * a * GH.node + -oz * b * GH.node, vz + oz * a * GH.node + ox * b * GH.node, 0.2]); } });
  for (const [px, pz] of pavSpots()) for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([px + a * GH.pav.half, pz + b * GH.pav.half, 0.18]);
  for (const [x, z] of potSpots()) out.push([x, z, 0.5]); // 정자 모서리 난초 화분
  for (const a of [-1, 1]) for (const b of [-1, 1]) out.push([a * GH.islPost, b * GH.islPost, 0.18]); // 연못 가운데 유리 정자
  return out;
}
// 쉼터 유리 정자 6곳: 안쪽과 가운데 회랑 사이 띠, 남쪽 길(90°)은 비움
export const pavSpots = () => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 2 + Math.PI / 6 + (k * Math.PI) / 3; return [Math.cos(a) * GH.pav.r, Math.sin(a) * GH.pav.r]; });
// 쉼터 정자 모서리 바깥 화분 (정원 좌표)
export const potSpots = () => pavSpots().flatMap(([px, pz]) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [px + a * (GH.pav.half + 0.8), pz + b * (GH.pav.half + 0.8)]));
// 화단 (정원 좌표): 회랑마다 연못 쪽 띠 화단 하나 + 연못 둘레 띠 화단 20개(남쪽 길은 비움). 걸을 때만 막힘(카메라는 안 막음)
// { cx, cz 가운데, tx, tz 긴 방향, ox, oz 옆 방향, hl 반 길이, hw 반 폭, dn 심는 밀도 배수 }
export function bedRects() {
  const out = [];
  for (let h = 1; h <= hallCount(); h++) { const I = segInfo(h), w = GH.roofW + 1.3; out.push({ cx: I.mx - I.ox * w, cz: I.mz - I.oz * w, tx: I.tx, tz: I.tz, ox: I.ox, oz: I.oz, hl: GH_LEN / 2 - 2, hw: 0.6, dn: 0.18 }); }
  const n = 20, rb = GH.pond + 2.3;
  for (let k = 0; k < n; k++) { const a = Math.PI / 2 + ((k + 0.5) / n) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); out.push({ cx: c * rb, cz: sn * rb, tx: -sn, tz: c, ox: c, oz: sn, hl: 3.9, hw: 0.7, dn: 0.3 }); }
  return out;
}
// 연못 건너는 꺾인 돌다리 직사각형 [x0, x1, z0, z1]
export const bridgeRects = () => { const B = GH.bridge, w = GH.bridgeW / 2, out = []; for (let i = 0; i < B.length - 1; i++) { const [ax, az] = B[i], [bx, bz] = B[i + 1]; out.push([Math.min(ax, bx) - w, Math.max(ax, bx) + w, Math.min(az, bz) - w, Math.max(az, bz) + w]); } return out; };
// 걸을 수 있는지 (정원 좌표, r = 몸 반지름). 남쪽 유리문 터널은 열어 둠(밟으면 바깥 정원으로)
let POSTS = null, BEDS = null;
export function ghWalk(x, z, r, noBed = false) {
  const d = Math.hypot(x, z);
  if (d > GH.wallR - 0.5 - r) return z > 0 && Math.abs(x) < GH.gate.r - 0.45 - r && z < GH.wallR + GH.gate.depth;
  if (d < GH.pond + 0.5 + r) {
    if (d < GH.isl - 0.35 - r) return !(Math.abs(Math.abs(x) - GH.islPost) < 0.18 + r && Math.abs(Math.abs(z) - GH.islPost) < 0.18 + r);
    return bridgeRects().some((b) => x > b[0] + r && x < b[1] - r && z > b[2] + r && z < b[3] - r);
  }
  for (let i = 0; i < GH.rings.length; i++) {
    const a = ringA(i), R = ringR(i); if (d < a - 4 || d > R + 4) continue;
    const r0 = GH.rings[i];
    for (let k = 0; k < r0.n; k++) {
      const I = segInfo(r0.h0 + k), dx = x - I.mx, dz = z - I.mz, u = dx * I.tx + dz * I.tz, w = dx * I.ox + dz * I.oz;
      if (Math.abs(u) > GH.s / 2 + 4) continue;
      if (Math.abs(u) < GH_SEG + r && Math.abs(w) < GH.half + r) return false;
    }
  }
  if (!noBed) { BEDS ||= bedRects(); for (const b of BEDS) { const dx = x - b.cx, dz = z - b.cz; if (Math.abs(dx) > b.hl + 2 || Math.abs(dz) > b.hl + 2) continue; if (Math.abs(dx * b.tx + dz * b.tz) < b.hl + r && Math.abs(dx * b.ox + dz * b.oz) < b.hw + r) return false; } }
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
  ok(L.every((s) => GH_RE.test(s.id) && seatLabel(s.id, 0).includes(GH_NAME[0]) && seatLabel(s.id, 1).includes('Orchid')), '번호 규칙');
  for (let h = 1; h <= 38; h++) ok(L.filter((s) => s.hall === h).length === 250, h + '관 250석');
  ok(!GH_RE.test('SG-0-01-1') && !GH_RE.test('SG-39-01-1') && !GH_RE.test('SG-12-51-1') && !GH_RE.test('SG-N-07-3') && GH_RE.test('SG-38-50-5') && GH_RE.test('SG-1-01-1'), '번호 범위');
  for (let h = 1; h <= 38; h++) for (const wall of ['L', 'R']) { const us = L.filter((s) => s.hall === h && s.wall === wall && s.row === 1).map((s) => s.u).sort((a, b) => a - b); ok(us.length === 25 && us.every((u, i) => !i || u - us[i - 1] > GH_CELL.w + 0.04), `${h}관 ${wall} 칸 겹침`); }
  { const s = L.find((q) => q.id === 'SG-1-01-1'), e = L.find((q) => q.id === 'SG-1-25-1'), I = segInfo(1), lx = -s.nz, lz = s.nx; ok((s.x - e.x) * lx + (s.z - e.z) * lz > 30, '1열 = 보는 사람 왼쪽'); ok(s.nx * I.ox + s.nz * I.oz < 0, '앞면 = 연못 쪽'); }
  ok(ringA(0) - GH.roofW - GH.pond > 8, '연못 둘레 길'); ok(ringA(1) - GH.roofW - (ringR(0) + GH.node + 0.5) > 15, '안쪽 띠'); ok(ringA(2) - GH.roofW - (ringR(1) + GH.node + 0.5) > 15, '바깥 띠'); ok(GH.wallR - (ringR(2) + GH.node + 0.5) > 4, '담 앞 길');
  ok(pavSpots().every(([x, z]) => { const d = Math.hypot(x, z); return d - GH.pav.half * 1.5 > ringR(0) + GH.node + 2 && d + GH.pav.half * 1.5 < ringA(1) - GH.roofW - 2; }), '정자 자리');
  ok(GH.s / 2 - GH_SEG > 3.4, '꼭짓점 건너는 틈');
  const W = (x, z) => ghWalk(x, z, 0.32);
  for (let z = 6; z <= GH.wallR + 1; z += 0.5) { const onB = z < GH.pond + 1; if (!onB) ok(W(0, z), '입구 길 ' + z); }
  for (const [x, z] of [[0, 33], [2, 31], [4.5, 27], [-4.5, 20], [0, 10], [0, 0]]) ok(W(x, z), '다리 · 섬 ' + x + ',' + z);
  ok(!W(10, 20) && !W(-20, 0), '연못 막힘'); ok(!W(70, 100), '담 막힘'); ok(W(0, GH.wallR + 0.6), '유리문 터널');
  GH.rings.forEach((r, i) => { for (let k = 0; k < r.n; k++) { const [vx, vz] = vertex(i, k), l = Math.hypot(vx, vz); ok(W(vx, vz) && W(vx - vx / l * 2.2, vz - vz / l * 2.2) && W(vx + vx / l * 2.2, vz + vz / l * 2.2), `꼭짓점 건너기 ${i}-${k}`); } });
  { const I = segInfo(12); ok(!W(I.mx, I.mz) && !W(I.mx + I.ox * 0.5, I.mz + I.oz * 0.5), '회랑 벽'); }
  let bad = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!W(st.x, st.z)) bad++; } ok(!bad, '칸 앞 설 자리 막힘 ' + bad);
  ok(Array.from({ length: 38 }, (_, h) => [0, 1, 2, 5, 8].map((li) => hallName(h + 1, li))).flat().every((t) => !/\d/.test(t)), '구간 이름 숫자 없음');
  ok(new Set(Array.from({ length: 38 }, (_, h) => hallName(h + 1, 0))).size === 38, '구간 이름 겹침');
  // 유리문에서 걸어서 모든 칸 앞 · 정자 · 연못 가운데 섬에 닿는지 (0.5m 칸 채우기)
  { const S = 0.5, x0 = -GH.wallR - 2, z0 = -GH.wallR - 2, N = Math.round((2 * GH.wallR + 6) / S), seen = new Uint8Array(N * N), idx = (x, z) => Math.round((z - z0) / S) * N + Math.round((x - x0) / S);
    const q = [idx(0, GH.wallR - 4)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop(), cx = x0 + (c % N) * S, cz = z0 + Math.floor(c / N) * S; for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const x = cx + dx, z = cz + dz; if (x < x0 || x > x0 + (N - 1) * S || z < z0 || z > z0 + (N - 1) * S) continue; const k = idx(x, z); if (seen[k]) continue; if (W(x, z)) { seen[k] = 1; q.push(k); } } }
    const near = (x, z) => { for (const [dx, dz] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) if (seen[idx(x + dx, z + dz)]) return true; return false; };
    let un = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!near(st.x, st.z)) un++; } ok(!un, '걸어서 못 닿는 칸 ' + un);
    ok(near(0, 0) && pavSpots().every(([x, z]) => near(x, z)), '섬 · 정자 닿음'); }
  ok(bedRects().length === 58 && bedRects().every((b) => !W(b.cx, b.cz) && ghWalk(b.cx, b.cz, 0.08, true)), '화단 막힘 (카메라는 통과)');
  const txt = [GH_NAME, ...RING_NAME, FACE.L, FACE.R, ...Object.entries(GH_DESK).filter(([k]) => k !== 'sub' && k !== 'hint3' && k !== 'hint4').map(([, a]) => a)].flat();
  ok(txt.every((t) => !/[4④]/.test(t)), '글자에 4 없음: ' + txt.filter((t) => /[4④]/.test(t)).join(' | '));
  ok(Object.values(GH_DESK).every((a) => a.length === 9 && a.every((t) => typeof t === 'string' && t)) && RING_NAME.every((a) => a.length === 9) && GH_NAME.length === 9 && FACE.L.length === 9 && FACE.R.length === 9, '9개 언어');
  ok(Object.values(GH_DESK).flat().every((t) => !/4|④/.test(t)), '안내 글자에 4 없음');
  ok(!/Sands|Raffles|Jewel|Gardens by the Bay|샌즈|래플스/i.test(JSON.stringify([GH_NAME, RING_NAME, GH_DESK])), '실제 건물 이름 없음');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', L.length, 'R', [0, 1, 2].map((i) => ringR(i).toFixed(1)).join('/'));
}
