// 테마8 1만 칸 I안 (2026-12-25 대표 결정 'i'): 별빛 호수 궁전 (호수 위 흰 대리석 궁전 2동).
// 지도 밖(세계 LP.x, LP.z)에 따로 지은 호수. 인도 명소 정원 서남쪽 잔디(하와 마할 서쪽) 성벽의 흰 문(LP.mapGate)으로 걸어 들어감(테마7 온실 유리문과 같은 방식, 포털문 없음).
// 들어오면 호수 남쪽 둑. 둑에서 둑길 두 갈래가 궁전 2동(서쪽 달빛 궁전 · 동쪽 노을 궁전)의 남쪽 문으로 이어짐.
// 궁전 한 동 = 네모 기단 위 회랑 두 겹: 안쪽 고리(한 변 2구간 · 8구간, 안뜰 연꽃 연못을 둘러쌈) + 바깥 고리(한 변 3구간, 남쪽 가운데는 정문이라 비움 · 11구간) = 19구간.
// 구간 하나 = 관 하나 = 가운데 흰 대리석 벽 양면(안쪽 면 25열 + 바깥쪽 면 25열) × 5단 = 250석 → 38관 9,500석 (타지마할 실내 570석과 합쳐 10,070석).
// 벽 양쪽은 뾰족 아치 기둥 회랑(지붕 덮임), 꺾이는 모서리마다 작은 차트리 정자(건너가는 곳).
// 자리 번호: IN-관-열-단 (예: IN-12-07-3), 관 1~38 (1~19 달빛 궁전, 20~38 노을 궁전). 실내 봉안당 IN-벽-열-단(벽 = 글자)과 안 겹침.
// 인도 문화 점검(시안 문서 2026-12-25): 타지마할 · 모스크 · 사원 경내가 아님(지도 밖 호수 궁전) · 종교 상징 · 실제 건물 이름 · 로고 없음 · 불 · 장작 장면 없음(디야 등불만) · 가죽 없음 · 흰색 · 마리골드 · 재스민.
// 보이는 이름은 꽃 이름(관 번호는 자리 번호에만). 반려동물에게 독이 있는 꽃(백합 · 협죽도)은 이름에 쓰지 않음.
// 숫자만 담은 배치표. 장면은 starlight-theme8-india.js lpBuild() 가 이 표대로 만듦. 시험: node src/t8x-plan.js --selftest
// 좌표: 호수 기준 (x 동쪽+, z 남쪽+), 호수 기준점은 세계 (LP.x, LP.z). 궁전 가운데 = (LP.pal[p], 0). 둑 문(나가는 문) = (0, LP.door.z).
export const LP_CELL = { w: 1.3, h: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, cols: 25, dep: 0.26 };
export const LP = {
  x: 2000, z: 0, pal: [-92, 92], half: 0.36, walk: 3.7, colR: 0.17, roofW: 4.1, /* 2026-12-31 대표 지시: 칸 그대로, 회랑 칸 앞 길 2.4m → 3.15m (기둥 줄 · 지붕만 바깥으로) */ wallTop: 4.45, colH: 4.5, roofY: 4.5,
  rings: [{ a: 42, c: [-20, 20], n: 8 }, { a: 65, c: [-41, 0, 41], n: 11 }],
  plat: 73.7, edge: 74.4, pool: 9, beds: [21, 6], tower: { o: 71, r: 2.2, h: 8.4 }, mahal: { x: 11, z0: -34, z1: -22, tier: 4 }, /* 안뜰 북쪽 3층 누각(들어가지 않음) */
  gate: { r: 2.4, w: 5.6, z0: 72, z1: 76.2 }, cause: 3.2, fork: { w: 2, jz: 50, lz: 20.5 }, /* fork: 둑 가운데 → 두 궁전 안쪽 면 Y자 다리 (걷는 반폭 · 갈림 z · 닿는 z = 바깥 고리 틈 앞) */
  bank: { z0: 92, z1: 114.6, x: 170 }, door: { z: 115, r: 2.5, depth: 3 }, arrive: { x: 0, z: 109.5 },
  mapGate: { x: -117.4, z: 78, r: 2.5, w: 7.6, h: 5.6, depth: 3.4 }, // (12-31 '입구도 넓혀') 흰 문 · 둑 문 반폭 1.7 · 1.8 → 2.5 // 인도 지도 서남쪽 잔디 성벽의 흰 문 (세계 좌표, 앞면 +x = 동쪽을 봄, 깊이 -x)
};
export const LP_LEN = LP_CELL.cols * LP_CELL.pitch; // 칸 줄 길이 34m
export const LP_SEG = LP_LEN / 2 + 0.3; // 구간 가운데 → 벽 끝
export const LP_COLS = 11; // 구간 한쪽 기둥 수 (칸 줄 양 끝 + 3.4m 간격)
export const LP_RE = /^IN-(?:[1-9]|[12]\d|3[0-8])-(?:0[1-9]|[1-4]\d|50)-[1-5]$/;
const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
export const langIdx = () => { try { return Math.max(0, LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko')); } catch (e) { return 0; } };
const L9 = (a, li) => a[li] ?? a[1];
export const LP_NAME = ['별빛 호수 궁전', 'Starlight Lake Palaces', '星明かりの湖上宮殿', '星光湖上宫殿', '星光湖上宮殿', 'Palacios Estelares del Lago', 'Palais étoilés du lac', 'Sternenlicht-Seepaläste', 'Cung điện Hồ Ánh sao'];
export const PAL_NAME = [
  ['달빛 궁전', 'Moonlight Palace', '月明かりの宮殿', '月光宫', '月光宮', 'Palacio de la Luz de Luna', 'Palais du Clair de lune', 'Mondlicht-Palast', 'Cung Ánh trăng'],
  ['노을 궁전', 'Sunset Palace', '夕焼けの宮殿', '晚霞宫', '晚霞宮', 'Palacio del Atardecer', 'Palais du Couchant', 'Abendrot-Palast', 'Cung Hoàng hôn'],
];
export const RING_NAME = [
  ['안뜰 회랑', 'Courtyard Gallery', '中庭の回廊', '庭院回廊', '庭院迴廊', 'Galería del patio', 'Galerie de la cour', 'Hof-Galerie', 'Hành lang sân trong'],
  ['호숫가 회랑', 'Lakeside Gallery', '湖畔の回廊', '湖畔回廊', '湖畔迴廊', 'Galería del lago', 'Galerie du lac', 'Seeufer-Galerie', 'Hành lang ven hồ'],
];
// 구간 이름 = 꽃 이름 19가지 (궁전마다 같은 꽃 · 안쪽 고리 8 + 바깥 고리 11, 남쪽 문에서 시계 방향)
export const FLOWER = [
  ['연꽃', 'Lotus', '蓮', '莲花', '蓮花', 'Loto', 'Lotus', 'Lotus', 'Sen'],
  ['재스민', 'Jasmine', 'ジャスミン', '茉莉', '茉莉', 'Jazmín', 'Jasmin', 'Jasmin', 'Nhài'],
  ['마리골드', 'Marigold', 'マリーゴールド', '万寿菊', '萬壽菊', 'Tagete', 'Œillet d’Inde', 'Tagetes', 'Cúc vạn thọ'],
  ['참파카', 'Champak', 'チャンパカ', '黄兰', '黃蘭', 'Champaca', 'Champac', 'Champaka', 'Ngọc lan vàng'],
  ['히비스커스', 'Hibiscus', 'ハイビスカス', '朱槿', '朱槿', 'Hibisco', 'Hibiscus', 'Hibiskus', 'Dâm bụt'],
  ['장미', 'Rose', 'バラ', '玫瑰', '玫瑰', 'Rosa', 'Rose', 'Rose', 'Hồng'],
  ['프랜지파니', 'Frangipani', 'プルメリア', '鸡蛋花', '雞蛋花', 'Frangipani', 'Frangipanier', 'Frangipani', 'Hoa sứ'],
  ['투베로즈', 'Tuberose', '月下香', '晚香玉', '晚香玉', 'Nardo', 'Tubéreuse', 'Tuberose', 'Huệ'],
  ['수련', 'Water Lily', 'スイレン', '睡莲', '睡蓮', 'Nenúfar', 'Nénuphar', 'Seerose', 'Súng'],
  ['파리자타', 'Night Jasmine', 'パーリジャータ', '夜茉莉', '夜茉莉', 'Jazmín de noche', 'Jasmin de nuit', 'Nachtjasmin', 'Nhài đêm'],
  ['부겐빌레아', 'Bougainvillea', 'ブーゲンビリア', '九重葛', '九重葛', 'Buganvilla', 'Bougainvillier', 'Bougainvillea', 'Hoa giấy'],
  ['팔라시', 'Flame of the Forest', 'パラーシャ', '紫矿', '紫礦', 'Llama del bosque', 'Flamme de la forêt', 'Flamme des Waldes', 'Lửa rừng'],
  ['카담바', 'Kadamba', 'カダンバ', '团花', '團花', 'Kadamba', 'Kadamba', 'Kadamba', 'Hoa gáo'],
  ['아쇼카', 'Ashoka', 'アショーカ', '无忧花', '無憂花', 'Ashoka', 'Ashoka', 'Ashoka', 'Vô ưu'],
  ['난초', 'Orchid', 'ラン', '兰花', '蘭花', 'Orquídea', 'Orchidée', 'Orchidee', 'Lan'],
  ['망고 꽃', 'Mango Blossom', 'マンゴーの花', '芒果花', '芒果花', 'Flor de mango', 'Fleur de manguier', 'Mangoblüte', 'Hoa xoài'],
  ['해바라기', 'Sunflower', 'ヒマワリ', '向日葵', '向日葵', 'Girasol', 'Tournesol', 'Sonnenblume', 'Hướng dương'],
  ['사프란', 'Saffron', 'サフラン', '番红花', '番紅花', 'Azafrán', 'Safran', 'Safran', 'Nghệ tây'],
  ['국화', 'Chrysanthemum', '菊', '菊花', '菊花', 'Crisantemo', 'Chrysanthème', 'Chrysantheme', 'Cúc'],
];
export const FACE = { L: ['궁전 안쪽 면', 'inner side', '宮殿の内側の面', '宫殿内侧', '宮殿內側', 'lado interior', 'côté intérieur', 'Innenseite', 'mặt trong'], R: ['호수 쪽 면', 'lake side', '湖側の面', '湖泊一侧', '湖泊一側', 'lado del lago', 'côté lac', 'Seeseite', 'mặt hướng hồ'] };
export const LP_DESK = {
  area: ['별빛 호수 궁전', 'Starlight Lake Palaces', '星明かりの湖上宮殿', '星光湖上宫殿', '星光湖上宮殿', 'Palacios del Lago', 'Palais du lac', 'Seepaläste', 'Cung điện Hồ'],
  old: ['타지마할 실내 봉안당', 'Taj Mahal indoor', 'タージ・マハル 屋内', '泰姬陵室内', '泰姬瑪哈陵室內', 'Taj Mahal (interior)', 'Taj Mahal (intérieur)', 'Taj Mahal (innen)', 'Taj Mahal (trong nhà)'],
  seats: ['석', 'spots', '席', '个位', '個位', 'lugares', 'places', 'Plätze', 'chỗ'],
  free: ['빈자리', 'free', '空き', '空位', '空位', 'libres', 'libres', 'frei', 'trống'],
  sub: ['호수 위 흰 대리석 궁전 두 채 · 안뜰을 두른 아치 회랑 두 겹 · 회랑 한 구간 = 250석', 'Two white marble palaces on the lake · two arched galleries around each courtyard · one stretch = 250 spots', '湖に浮かぶ白大理石の宮殿ふたつ・中庭を囲む二重のアーチ回廊・回廊ひと区間 = 250席', '湖上两座白色大理石宫殿 · 环绕庭院的双重拱廊 · 每段回廊 = 250个位', '湖上兩座白色大理石宮殿 · 環繞庭院的雙重拱廊 · 每段迴廊 = 250個位', 'Dos palacios de mármol blanco en el lago · dos galerías de arcos en torno al patio · cada tramo = 250 lugares', 'Deux palais de marbre blanc sur le lac · deux galeries à arcades autour de la cour · un tronçon = 250 places', 'Zwei weiße Marmorpaläste im See · zwei Bogengalerien um den Hof · ein Abschnitt = 250 Plätze', 'Hai cung điện cẩm thạch trắng trên hồ · hai lớp hành lang vòm quanh sân · mỗi đoạn = 250 chỗ'],
  step1: ['🏰 궁전', '🏰 Palace', '🏰 宮殿', '🏰 宫殿', '🏰 宮殿', '🏰 Palacio', '🏰 Palais', '🏰 Palast', '🏰 Cung điện'],
  step2: ['🌼 회랑', '🌼 Gallery', '🌼 回廊', '🌼 回廊', '🌼 迴廊', '🌼 Galería', '🌼 Galerie', '🌼 Galerie', '🌼 Hành lang'],
  step3: ['🧭 면 · 구역', '🧭 Side · Section', '🧭 面・区域', '🧭 面 · 区域', '🧭 面 · 區域', '🧭 Cara · Sección', '🧭 Face · Section', '🧭 Seite · Bereich', '🧭 Mặt · Khu'],
  step4: ['✨ 칸 선택', '✨ Choose a spot', '✨ 場所を選ぶ', '✨ 选择位置', '✨ 選擇位置', '✨ Elige un lugar', '✨ Choisir une place', '✨ Platz wählen', '✨ Chọn chỗ'],
  hint2: ['꽃 이름 회랑은 남쪽 문에서 시계 방향 (안뜰 회랑 → 호숫가 회랑)', 'Galleries run clockwise from the south gate (courtyard, then lakeside)', '南の門から時計回り(中庭の回廊 → 湖畔の回廊)', '从南门顺时针排列（庭院回廊 → 湖畔回廊）', '從南門順時針排列（庭院迴廊 → 湖畔迴廊）', 'En sentido horario desde la puerta sur (patio, luego lago)', 'Sens horaire depuis la porte sud (cour, puis lac)', 'Im Uhrzeigersinn ab dem Südtor (Hof, dann Seeufer)', 'Theo chiều kim đồng hồ từ cổng nam (sân trong rồi ven hồ)'],
  hint3: ['한 구역 = 5칸 × 5단', 'One section = 5 spots × 5 rows', '1区域 = 5マス × 5段', '每区 = 5格 × 5层', '每區 = 5格 × 5層', 'Una sección = 5 lugares × 5 filas', 'Une section = 5 places × 5 rangs', 'Ein Bereich = 5 Plätze × 5 Reihen', 'Một khu = 5 chỗ × 5 hàng'],
  hint4: ['○ 빈자리 · ★ 내 자리 · 위가 5단 · 숫자 = 열', '○ Free · ★ Mine · top = row 5 · number = column', '○ 空き・★ 自分の場所・上が5段・数字 = 列', '○ 空位 · ★ 我的位置 · 最上为第5层 · 数字 = 列', '○ 空位 · ★ 我的位置 · 最上為第5層 · 數字 = 列', '○ Libre · ★ Mío · arriba = fila 5 · número = columna', '○ Libre · ★ À moi · haut = rang 5 · numéro = colonne', '○ Frei · ★ Meiner · oben = Reihe 5 · Zahl = Spalte', '○ Trống · ★ Của tôi · trên cùng = hàng 5 · số = cột'],
  section: ['구역', 'Section', '区域', '区', '區', 'Sección', 'Section', 'Bereich', 'Khu'],
  viewAll: ['🗺️ 호수 궁전 전체 보기', '🗺️ Whole lake palaces', '🗺️ 湖上宮殿の全体', '🗺️ 湖上宫殿全景', '🗺️ 湖上宮殿全景', '🗺️ Todos los palacios', '🗺️ Tous les palais', '🗺️ Alle Seepaläste', '🗺️ Toàn cung điện hồ'],
  viewSeg: ['🌼 고른 회랑 앞에서 보기', '🌼 View the chosen gallery', '🌼 選んだ回廊の前で見る', '🌼 在所选回廊前查看', '🌼 在所選迴廊前查看', '🌼 Ver la galería elegida', '🌼 Voir la galerie choisie', '🌼 Gewählte Galerie ansehen', '🌼 Xem hành lang đã chọn'],
  enter: ['🪷 별빛 호수 궁전에 왔어요. 둑길을 따라 흰 궁전으로 걸어가 회랑 칸을 누르면 아이 자리를 고를 수 있어요.', '🪷 Welcome to the Starlight Lake Palaces. Walk the causeway to a white palace and tap a niche in the galleries to choose a spot.', '🪷 星明かりの湖上宮殿に来ました。堤の道を白い宮殿まで歩き、回廊のマスを押すと場所を選べます。', '🪷 欢迎来到星光湖上宫殿。沿堤道走到白色宫殿，点击回廊格位即可挑选位置。', '🪷 歡迎來到星光湖上宮殿。沿堤道走到白色宮殿，點擊迴廊格位即可挑選位置。', '🪷 Bienvenido a los Palacios Estelares del Lago. Camina por el dique hasta un palacio blanco y toca un nicho para elegir un lugar.', '🪷 Bienvenue aux Palais étoilés du lac. Suivez la chaussée jusqu’à un palais blanc et touchez une niche pour choisir une place.', '🪷 Willkommen bei den Sternenlicht-Seepalästen. Geh über den Damm zu einem weißen Palast und tippe auf eine Nische, um einen Platz zu wählen.', '🪷 Chào mừng đến Cung điện Hồ Ánh sao. Đi theo đường đê tới cung điện trắng và chạm vào một ô để chọn chỗ.'],
  back: ['🪷 인도 명소 정원으로 돌아왔어요.', '🪷 Back in the India Landmarks Garden.', '🪷 インド名所の庭園に戻りました。', '🪷 已回到印度名胜花园。', '🪷 已回到印度名勝花園。', '🪷 De vuelta en el jardín de la India.', '🪷 De retour au jardin de l’Inde.', '🪷 Zurück im Indien-Garten.', '🪷 Đã trở lại vườn Ấn Độ.'],
  bank: ['호수 남쪽 둑', 'South lakeshore', '湖の南の堤', '湖南岸', '湖南岸', 'Orilla sur del lago', 'Rive sud du lac', 'Südufer des Sees', 'Bờ nam hồ'],
  causeway: ['둑길', 'causeway', '堤の道', '堤道', '堤道', 'dique', 'chaussée', 'Damm', 'đường đê'],
  court: ['안뜰 연꽃 연못', 'courtyard lotus pool', '中庭の蓮池', '庭院莲池', '庭院蓮池', 'estanque de lotos del patio', 'bassin aux lotus de la cour', 'Lotusbecken im Hof', 'hồ sen sân trong'],
  terrace: ['호숫가 테라스', 'lakeside terrace', '湖畔のテラス', '湖畔露台', '湖畔露台', 'terraza del lago', 'terrasse du lac', 'Seeterrasse', 'sân hiên ven hồ'],
  garden: ['회랑 사이 정원', 'garden between galleries', '回廊のあいだの庭', '回廊间花园', '迴廊間花園', 'jardín entre galerías', 'jardin entre les galeries', 'Garten zwischen den Galerien', 'vườn giữa các hành lang'],
  head: ['타지마할 실내 봉안당과 별빛 호수 궁전에서 아이가 머물 자리를 골라 주세요. 모두', 'Choose a resting place in the Taj Mahal indoor hall or the Starlight Lake Palaces. Total', 'タージ・マハルの屋内納骨堂か星明かりの湖上宮殿で、子が眠る場所を選んでください。全', '请在泰姬陵室内灵骨堂或星光湖上宫殿为毛孩子挑选安息之所。共', '請在泰姬瑪哈陵室內靈骨堂或星光湖上宮殿為毛孩子挑選安息之所。共', 'Elige un lugar de descanso en la sala del Taj Mahal o en los Palacios del Lago. Total', 'Choisissez une place dans la salle du Taj Mahal ou aux Palais du lac. Total', 'Wähle einen Ruheplatz in der Taj-Mahal-Halle oder in den Seepalästen. Insgesamt', 'Hãy chọn nơi an nghỉ trong sảnh Taj Mahal hoặc Cung điện Hồ. Tổng'],
  exitSign: ['인도 명소 정원으로', 'To the India Landmarks Garden', 'インド名所の庭園へ', '前往印度名胜花园', '前往印度名勝花園', 'Al jardín de la India', 'Vers le jardin de l’Inde', 'Zum Indien-Garten', 'Về vườn Ấn Độ'],
  gateSign: ['🪷 별빛 호수 궁전 (문으로 들어가요)', '🪷 Starlight Lake Palaces (walk in through the gate)', '🪷 星明かりの湖上宮殿(門から)', '🪷 星光湖上宫殿（由门进入）', '🪷 星光湖上宮殿（由門進入）', '🪷 Palacios Estelares del Lago (entra por la puerta)', '🪷 Palais étoilés du lac (entrez par la porte)', '🪷 Sternenlicht-Seepaläste (durch das Tor)', '🪷 Cung điện Hồ Ánh sao (đi qua cổng)'],
  corridor: ['아치 회랑', 'arched gallery', 'アーチ回廊', '拱廊', '拱廊', 'galería de arcos', 'galerie à arcades', 'Bogengalerie', 'hành lang vòm'],
};
export const lpText = (k, li = langIdx()) => L9(LP_DESK[k], li);

// 변 s(0 남 · 1 서 · 2 북 · 3 동)의 가운데 · 진행 방향 t(위에서 볼 때 시계 방향) · 바깥 방향 o
const SIDE = [{ c: [0, 1], t: [-1, 0] }, { c: [-1, 0], t: [0, -1] }, { c: [0, -1], t: [1, 0] }, { c: [1, 0], t: [0, 1] }];
// 고리 하나의 구간 목록 (남쪽 문에서 시계 방향 순서). 바깥 고리 남쪽 가운데(c = 0)는 정문이라 뺌
function ringSegs(i) {
  const R = LP.rings[i], a = R.a, out = [];
  for (let s = 0; s < 4; s++) for (const c of R.c) {
    if (i === 1 && s === 0 && c === 0) continue;
    const S = SIDE[s], p = (((s * 2 * a + c) % (8 * a)) + 8 * a) % (8 * a);
    out.push({ s, c, p, mx: S.c[0] * a + S.t[0] * c, mz: S.c[1] * a + S.t[1] * c, tx: S.t[0], tz: S.t[1], ox: S.c[0], oz: S.c[1] });
  }
  return out.sort((q, w) => q.p - w.p);
}
const RS = [ringSegs(0), ringSegs(1)];
export const hallCount = () => 2 * (RS[0].length + RS[1].length);
// 관 번호 → 궁전 · 고리 · 꽃 번호 · 가운데(호수 좌표) · 방향
export function segInfo(h) {
  h = +h; if (!(h >= 1 && h <= 38)) return null;
  const p = h > 19 ? 1 : 0, k = (h - 1) % 19, ring = k < 8 ? 0 : 1, q = RS[ring][ring ? k - 8 : k];
  return { pal: p, ring, k, mx: LP.pal[p] + q.mx, mz: q.mz, lx: q.mx, lz: q.mz, tx: q.tx, tz: q.tz, ox: q.ox, oz: q.oz, side: q.s };
}
export const palOf = (h) => (+h > 19 ? 1 : 0);
export const flowerName = (h, li = 0) => L9(FLOWER[(+h - 1) % 19], li);
export function hallName(h, li = 0) {
  const I = segInfo(h); if (!I) return String(h); const p = L9(PAL_NAME[I.pal], li), f = flowerName(h, li);
  return [`${p} ${f} 회랑`, `${p} · ${f} Gallery`, `${p}・${f}の回廊`, `${p} · ${f}回廊`, `${p} · ${f}迴廊`, `${p} · Galería ${f}`, `${p} · Galerie ${f}`, `${p} · ${f}-Galerie`, `${p} · Hành lang ${f}`][li] ?? `${p} · ${f}`;
}
export const bayLetter = (b, li = 0) => (li ? 'ABCDE' : '가나다라마')[b - 1] || ''; // 구역 이름은 글자
export const seatId = (h, col, row) => `IN-${h}-${String(col).padStart(2, '0')}-${row}`;
// 칸 하나 (호수 좌표). 앞면(L, 1~25열) = 궁전 가운데 쪽을 보는 면, 뒷면(R, 26~50열) = 바깥(호수) 쪽 면. 열은 그 면을 보는 사람의 왼쪽부터.
export function seats() {
  const out = [], C = LP_CELL;
  for (let h = 1; h <= 38; h++) {
    const I = segInfo(h);
    for (let col = 1; col <= C.cols * 2; col++) for (let row = 1; row <= C.rows; row++) {
      const back = col > C.cols, j = (col - 1) % C.cols, nx = back ? I.ox : -I.ox, nz = back ? I.oz : -I.oz;
      const lx = -nz, lz = nx, d = LP_LEN / 2 - (j + 0.5) * C.pitch, u = d * (lx * I.tx + lz * I.tz);
      out.push({ id: seatId(h, col, row), hall: h, pal: I.pal, ring: I.ring, col, row, wall: back ? 'R' : 'L', bay: Math.floor(j / 5) + 1, c: (j % 5) + 1, u,
        x: I.mx + I.tx * u + nx * LP.half, y: C.y0 + (row - 1) * C.rp, z: I.mz + I.tz * u + nz * LP.half, nx, nz });
    }
  }
  return out;
}
export function seatLabel(id, li = langIdx()) {
  if (!LP_RE.test(id || '')) return id; const [, h, c, r] = id.split('-'), col = +c, f = col > LP_CELL.cols ? 'R' : 'L';
  const cr = [`${col}열 ${+r}단`, `Column ${col}, Row ${+r}`, `${col}列・${+r}段`, `第${col}列 · 第${+r}层`, `第${col}列 · 第${+r}層`, `Columna ${col}, fila ${+r}`, `Colonne ${col}, rang ${+r}`, `Spalte ${col}, Reihe ${+r}`, `Cột ${col}, hàng ${+r}`];
  return `${L9(LP_NAME, li)} · ${hallName(+h, li)} · ${L9(FACE[f], li)} · ${L9(cr, li)}`;
}
// ---- 궁전 한 동 안 (궁전 좌표: 궁전 가운데 기준) ----
// 기둥: 회랑 양쪽 기둥 줄 + 모서리 차트리 정자 기둥 4개씩 + 기단 모서리 탑
export function palPosts() {
  const out = [], W = LP.walk;
  for (let i = 0; i < 2; i++) {
    for (const q of RS[i]) for (let j = 0; j < LP_COLS; j++) { const u = -LP_LEN / 2 + (j * LP_LEN) / (LP_COLS - 1); for (const s of [-1, 1]) out.push([q.mx + q.tx * u + q.ox * s * W, q.mz + q.tz * u + q.oz * s * W, LP.colR]); }
    const a = LP.rings[i].a; for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const da of [-W, W]) for (const db of [-W, W]) out.push([sx * (a + da), sz * (a + db), 0.22]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push([sx * LP.tower.o, sz * LP.tower.o, LP.tower.r]);
  for (const [x, z] of palTrees()) out.push([x, z, 0.42]);
  for (const [x, z] of courtTrees()) out.push([x, z, 0.42]);
  return out;
}
// 회랑 사이 정원 나무(키 큰 아쇼카 나무): 두 고리 사이 띠 가운데 줄. 문 · 고리 틈 앞은 비움
export function palTrees() {
  const out = [], m = (LP.rings[0].a + LP.rings[1].a) / 2;
  for (let s = 0; s < 4; s++) { const S = SIDE[s]; for (let v = -56; v <= 56; v += 8) {
    if (Math.abs(v) < 6 || Math.abs(Math.abs(v) - 20.5) < 4.5 || Math.abs(v) > 50) continue;
    out.push([S.c[0] * m + S.t[0] * v, S.c[1] * m + S.t[1] * v]); } }
  return out;
}
// 안뜰 나무: 잔디 네 칸 바깥 모서리 (북쪽 누각 옆은 비움)
export function courtTrees() { const out = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { out.push([sx * 31, sz * 31], [sx * 31, sz * 12]); if (sz > 0) out.push([sx * 12, sz * 31]); } return out; }
// 화단(궁전 좌표 [x0, x1, z0, z1]): 안뜰 모서리 마리골드 화단 4 + 회랑 사이 정원 모서리 4. 걸을 때만 막힘(카메라는 안 막음)
export function palBeds() {
  const out = [], [o, b] = LP.beds, m = (LP.rings[0].a + LP.rings[1].a) / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { out.push([sx * o - b, sx * o + b, sz * o - b, sz * o + b]); out.push([sx * m - 3, sx * m + 3, sz * m - 3, sz * m + 3]); }
  return out;
}
// 둑(호수 좌표) 위 가로등 · 나무 · 화분 [x, z, r]
export function bankPosts() {
  const out = [], B = LP.bank;
  for (let x = -162; x <= 162; x += 12) { if (LP.pal.some((p) => Math.abs(x - p) < 6)) continue; out.push([x, B.z0 + 0.9, 0.22]); }
  for (let x = -160; x <= 160; x += 10) { if (Math.abs(x) < 9 || LP.pal.some((p) => Math.abs(x - p) < 7)) continue; out.push([x, B.z1 - 3.2, 0.45]); }
  for (const s of [-1, 1]) out.push([s * (LP.door.r + 1.4), B.z1 - 1.2, 0.5]);
  return out;
}
// 공간 해시 (2m 칸): 기둥 · 나무 원
function hashOf(list) { const H = new Map(); for (const p of list) { const r = p[2] + 0.5; for (let i = Math.floor((p[0] - r) / 2); i <= Math.floor((p[0] + r) / 2); i++) for (let j = Math.floor((p[1] - r) / 2); j <= Math.floor((p[1] + r) / 2); j++) { const k = i * 4096 + j; let a = H.get(k); if (!a) H.set(k, (a = [])); a.push(p); } } return H; }
let PH = null, PB = null, BH = null;
const hitH = (H, x, z, r) => { const a = H.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)); if (a) for (const p of a) if (Math.hypot(x - p[0], z - p[1]) < p[2] + r) return true; return false; };
// 회랑 벽(궁전 좌표): 고리마다 네 변의 직선 벽
function wallHit(x, z, r, pad = 0) {
  const ax = Math.abs(x), az = Math.abs(z), hw = LP.half + r;
  for (let i = 0; i < 2; i++) {
    const R = LP.rings[i], a = R.a, L = LP_SEG + r + pad;
    if (Math.abs(az - a) < hw) { const south = z > 0; for (const c of R.c) { if (i === 1 && south && c === 0) continue; if (Math.abs(x - c) < L) return true; } }
    if (Math.abs(ax - a) < hw) { for (const c of R.c) if (Math.abs(z - c) < L) return true; }
  }
  return false;
}
const onCause = (x, r) => LP.pal.some((p) => Math.abs(x - p) < LP.cause - r);
// 걸을 수 있는지 (호수 좌표, r = 몸 반지름). 둑 남쪽 문 터널은 열어 둠(밟으면 인도 정원으로)
// Y자 다리 가운데 선 [x0, z0, x1, z1] (호수 좌표): 둑 → 갈림 → 서쪽 · 동쪽 궁전 테라스 안까지
export function forkSegs() { const F = LP.fork, lx = LP.pal[1] - LP.plat + 1.2; return [[0, LP.bank.z0 + 0.6, 0, F.jz], [0, F.jz, -lx, F.lz], [0, F.jz, lx, F.lz]]; }
const FORK = forkSegs();
export const onFork = (x, z, r) => FORK.some(([x0, z0, x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < LP.fork.w - r; });
// 다리 테두리 점 (반폭 w, 둑 쪽 z0, 궁전 쪽 끝 x = ±xe): 그림 · 난간용. S0 둑 끝 · P 줄기와 갈래 바깥선 만남 · C 갈래 안쪽선 만남 · O/I 궁전 쪽 바깥 · 안쪽
export function forkOutline(w, z0, xe) {
  const [, [jx, jz, ax, az]] = FORK, L = Math.hypot(ax - jx, az - jz), dx = (ax - jx) / L, dz = (az - jz) / L, nx = dz, nz = -dx;
  const hit = (px, pz, x) => [x, pz + ((x - px) / dx) * dz];
  const PL = hit(jx + nx * w, jz + nz * w, -w), LO = hit(jx + nx * w, jz + nz * w, -xe), C = hit(jx - nx * w, jz - nz * w, 0), LI = hit(jx - nx * w, jz - nz * w, -xe);
  const m = ([x, z]) => [-x, z];
  return { S0L: [-w, z0], S0R: [w, z0], PL, PR: m(PL), C, LO, LI, RO: m(LO), RI: m(LI) };
}
export function lpWalk(x, z, r, noBed = false) {
  if (onFork(x, z, r)) return true;
  const B = LP.bank;
  if (z > B.z0 - 0.4) {
    if (z > B.z1 - r) return Math.abs(x) < LP.door.r - 0.45 - r && z < LP.door.z + LP.door.depth;
    if (Math.abs(x) > B.x - r) return false;
    if (z < B.z0 + r && !onCause(x, r)) return false;
    BH ||= hashOf(bankPosts()); return !hitH(BH, x, z, r);
  }
  const p = x < 0 ? 0 : 1, dx = x - LP.pal[p];
  if (z > LP.plat - r) { // 둑길 · 궁전 남문
    if (Math.abs(dx) > LP.cause - r) return false;
    if (z < LP.gate.z1 + r && Math.abs(dx) > LP.gate.r - r) return false;
    return true;
  }
  if (Math.abs(dx) > LP.plat - r || z < -LP.plat + r) return false;
  if (z > LP.gate.z0 - r && Math.abs(dx) > LP.gate.r - r && Math.abs(dx) < LP.gate.w + r) return false; // 정문 양옆 벽
  if (Math.abs(dx) < LP.pool + r && Math.abs(z) < LP.pool + r) return false; // 안뜰 연꽃 연못
  if (Math.abs(dx) < LP.mahal.x + 0.3 + r && z > LP.mahal.z0 - 0.3 - r && z < LP.mahal.z1 + 0.3 + r) return false; // 안뜰 누각
  if (wallHit(dx, z, r)) return false;
  if (!noBed) { PB ||= palBeds(); for (const b of PB) if (dx > b[0] - r && dx < b[1] + r && z > b[2] - r && z < b[3] + r) return false; }
  PH ||= hashOf(palPosts()); return !hitH(PH, dx, z, r);
}
// 카메라 막힘 (호수 좌표, y = 높이): 벽 · 기둥 · 지붕 밑 · 탑 · 난간 (물 위 · 화단 위는 열어 둠)
export function lpCam(x, z, y) {
  if (y < -0.9) return true; if (y > 9) return false;
  const B = LP.bank;
  if (z > B.z1 + 0.2) return y < 3.2 && !(Math.abs(x) < LP.door.r - 0.3 && z < LP.door.z + LP.door.depth);
  if (z > B.z0 - 0.4) { BH ||= hashOf(bankPosts()); return y < 2.6 && hitH(BH, x, z, 0.06); }
  const p = x < 0 ? 0 : 1, dx = x - LP.pal[p], adx = Math.abs(dx), az = Math.abs(z);
  if (adx > LP.edge + 0.2 || az > LP.edge + 0.2) return z > LP.plat && adx < LP.gate.w + 0.2 && z < LP.gate.z1 + 0.2 ? y < 7.6 && adx > LP.gate.r - 0.2 : false;
  if (adx > LP.plat - 0.06 || az > LP.plat - 0.06) return y < 1.15 && !(z > 0 && adx < LP.gate.r - 0.1);
  if (z > LP.gate.z0 - 0.1 && adx > LP.gate.r - 0.1 && adx < LP.gate.w + 0.1) return y < 7.6;
  if (wallHit(dx, z, 0.06, 0.25)) return y < LP.roofY + 0.25;
  if (adx < LP.mahal.x + 0.4 && z > LP.mahal.z0 - 0.4 && z < LP.mahal.z1 + 0.4) return y < 3 * LP.mahal.tier + 1;
  for (let i = 0; i < 2; i++) { const a = LP.rings[i].a; if ((Math.abs(az - a) < LP.roofW + 0.1 && adx < a + LP.roofW) || (Math.abs(adx - a) < LP.roofW + 0.1 && az < a + LP.roofW)) { if (y > LP.roofY - 0.08) return true; break; } }
  PH ||= hashOf(palPosts()); return y < LP.colH + 0.2 && hitH(PH, dx, z, 0.06);
}
// 칸 앞에 설 자리 (호수 좌표)
export function seatStand(s, d = 1.65) { return { x: s.x + s.nx * d, z: s.z + s.nz * d, yaw: Math.atan2(s.nx, s.nz) }; }
// 지금 서 있는 곳 이름 (호수 좌표) → { pal, hall, part } (part: bank · causeway · court · terrace · garden · corridor)
export function whereAt(x, z) {
  if (onFork(x, z, 0)) return { pal: x < 0 ? 0 : 1, part: 'causeway' };
  if (z > LP.bank.z0 - 0.4) return { part: 'bank' };
  const p = x < 0 ? 0 : 1, dx = x - LP.pal[p];
  if (z > LP.plat) return { pal: p, part: 'causeway' };
  for (let h = p * 19 + 1; h <= p * 19 + 19; h++) { const I = segInfo(h), ex = x - I.mx, ez = z - I.mz; if (Math.abs(ex * I.tx + ez * I.tz) < LP_SEG && Math.abs(ex * I.ox + ez * I.oz) < LP.roofW + 0.3) return { pal: p, hall: h, part: 'corridor' }; }
  const m = Math.max(Math.abs(dx), Math.abs(z));
  return { pal: p, part: m < LP.rings[0].a - LP.roofW ? 'court' : m > LP.rings[1].a + LP.roofW ? 'terrace' : 'garden' };
}

// 시험: 칸 수 · 번호 · 관마다 250석 · 칸 겹침 · 걷기(둑 · 둑길 · 정문 · 고리 틈 · 칸 앞 · 벽 · 연못 · 물) · 문에서 모든 칸까지 걸어서 닿음 · 이름에 숫자 없음
if (typeof process !== 'undefined' && process.argv?.includes('--selftest')) {
  const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
  const L = seats(), ids = new Set(L.map((s) => s.id));
  ok(hallCount() === 38, '38관 ' + hallCount()); ok(L.length === 9500, '9500칸: ' + L.length); ok(ids.size === L.length, '번호 겹침');
  ok(L.every((s) => LP_RE.test(s.id) && seatLabel(s.id, 0).includes(LP_NAME[0]) && seatLabel(s.id, 1).includes('Lake')), '번호 규칙');
  for (let h = 1; h <= 38; h++) ok(L.filter((s) => s.hall === h).length === 250, h + '관 250석');
  ok(!LP_RE.test('IN-0-01-1') && !LP_RE.test('IN-39-01-1') && !LP_RE.test('IN-12-51-1') && !LP_RE.test('IN-N-07-3') && LP_RE.test('IN-38-50-5') && LP_RE.test('IN-1-01-1'), '번호 범위');
  for (let h = 1; h <= 38; h++) for (const wall of ['L', 'R']) { const us = L.filter((s) => s.hall === h && s.wall === wall && s.row === 1).map((s) => s.u).sort((a, b) => a - b); ok(us.length === 25 && us.every((u, i) => !i || u - us[i - 1] > LP_CELL.w + 0.04), `${h}관 ${wall} 칸 겹침`); }
  { const s = L.find((q) => q.id === 'IN-1-01-1'), e = L.find((q) => q.id === 'IN-1-25-1'), I = segInfo(1), lx = -s.nz, lz = s.nx; ok((s.x - e.x) * lx + (s.z - e.z) * lz > 30, '1열 = 보는 사람 왼쪽'); ok(s.nx * I.ox + s.nz * I.oz < 0, '앞면 = 궁전 안쪽'); ok(I.side === 0 && I.lx < 0, '1관 = 남쪽 문 서쪽'); }
  ok(segInfo(9).ring === 1 && segInfo(9).side === 0 && segInfo(9).lx < 0 && segInfo(19).side === 0 && segInfo(19).lx > 0 && segInfo(20).pal === 1, '관 순서');
  ok(LP.rings[1].a - LP.roofW - (LP.rings[0].a + LP.roofW) > 14, '고리 사이 정원'); ok(LP.rings[0].a - LP.roofW - LP.beds[0] - LP.beds[1] > 5 && LP.beds[0] - LP.beds[1] - LP.pool > 4, '안뜰 길');
  ok(LP.plat - (LP.rings[1].a + LP.roofW) > 4, '테라스 길'); ok(LP.pal[1] - LP.pal[0] - 2 * LP.edge > 30, '궁전 사이 물길');
  const W = (x, z) => lpWalk(x, z, 0.32);
  for (const p of LP.pal) for (let z = LP.bank.z0 + 2; z > LP.pool + 0.5; z -= 0.5) ok(W(p, z), '둑에서 안뜰까지 곧은 길 ' + p + ',' + z);
  for (let x = -160; x <= 160; x += 0.5) ok(W(x, LP.arrive.z), '둑 길 ' + x);
  ok(W(LP.pal[0], 100) && W(LP.pal[1], 85) && W(LP.pal[0], 75) && W(LP.pal[1], 60), '둑길 · 정문');
  ok(!W(8, 60) && !W(-92, -80) && !W(LP.pal[0] + 20, 85), '물 막힘'); ok(!W(LP.pal[0], 0) && !W(LP.pal[1] + 5, -5), '연못 막힘'); ok(W(0, LP.door.z + 0.6), '둑 문 터널'); ok(!W(5, LP.door.z + 0.6), '둑 담');
  { const I = segInfo(12); ok(!W(I.mx, I.mz) && !W(I.mx + I.ox * 0.5, I.mz + I.oz * 0.5), '회랑 벽'); }
  let bad = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!W(st.x, st.z)) bad++; } ok(!bad, '칸 앞 설 자리 막힘 ' + bad);
  { const o = forkOutline(2.3, LP.bank.z0, LP.pal[1] - LP.edge); ok(W(0, 70) && W(-9, 36) && W(9, 36) && W(-19, LP.fork.lz) && W(19, LP.fork.lz) && !W(0, 40) && !W(6, 70), 'Y자 다리 걷기 · 갈래 사이 물'); ok(o.C[1] < o.PL[1] && o.LI[1] < o.LO[1] && o.PL[1] < LP.fork.jz + 2, 'Y자 다리 테두리'); }
  ok(Array.from({ length: 38 }, (_, h) => [0, 1, 2, 5, 8].map((li) => hallName(h + 1, li))).flat().every((t) => !/\d/.test(t)), '회랑 이름 숫자 없음');
  ok(new Set(Array.from({ length: 38 }, (_, h) => hallName(h + 1, 0))).size === 38 && new Set(Array.from({ length: 38 }, (_, h) => hallName(h + 1, 1))).size === 38, '회랑 이름 겹침');
  // 둑에서 걸어서 모든 칸 앞에 닿는지 (0.5m 칸 채우기)
  { const S = 0.5, x0 = -172, z0 = -76, NX = Math.round(344 / S) + 1, NZ = Math.round(196 / S) + 1, seen = new Uint8Array(NX * NZ), idx = (x, z) => Math.round((z - z0) / S) * NX + Math.round((x - x0) / S);
    const q = [idx(LP.arrive.x, LP.arrive.z)]; seen[q[0]] = 1;
    while (q.length) { const c = q.pop(), cx = x0 + (c % NX) * S, cz = z0 + Math.floor(c / NX) * S; for (const [dx, dz] of [[S, 0], [-S, 0], [0, S], [0, -S]]) { const x = cx + dx, z = cz + dz; if (x < x0 || x > x0 + (NX - 1) * S || z < z0 || z > z0 + (NZ - 1) * S) continue; const k = idx(x, z); if (seen[k]) continue; if (W(x, z)) { seen[k] = 1; q.push(k); } } }
    const near = (x, z) => { for (const [dx, dz] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) if (seen[idx(x + dx, z + dz)]) return true; return false; };
    let un = 0; for (const s of L) if (s.row === 1) { const st = seatStand(s); if (!near(st.x, st.z)) un++; } ok(!un, '걸어서 못 닿는 칸 ' + un);
    ok(near(0, LP.door.z - 1) && LP.pal.every((p) => near(p, LP.pool + 2) && near(p + LP.rings[1].a + LP.roofW + 2, 0)), '문 · 안뜰 · 테라스 닿음'); }
  ok(palBeds().length === 8 && palBeds().every((b) => !lpWalk(LP.pal[0] + (b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0.32) && lpWalk(LP.pal[0] + (b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0.08, true)), '화단 막힘 (카메라는 통과)');
  ok(lpCam(segInfo(3).mx, segInfo(3).mz, 2) && !lpCam(0, 40, 2) && !lpCam(LP.pal[0], 0, 2) && lpCam(LP.pal[0], -28, 5), '카메라 막힘');
  ok(!W(LP.pal[1], -28) && W(LP.pal[1], -36.2) && W(LP.pal[1] + 13, -28), '안뜰 누각 막힘 · 둘레 길');
  const txt = [LP_NAME, ...PAL_NAME, ...RING_NAME, ...FLOWER, FACE.L, FACE.R, ...Object.entries(LP_DESK).filter(([k]) => k !== 'sub' && k !== 'hint3' && k !== 'hint4').map(([, a]) => a)].flat();
  ok(txt.every((t) => !/[4④]/.test(t)), '글자에 4 없음: ' + txt.filter((t) => /[4④]/.test(t)).join(' | '));
  ok(Object.values(LP_DESK).every((a) => a.length === 9 && a.every((t) => typeof t === 'string' && t)) && [...RING_NAME, ...PAL_NAME, ...FLOWER].every((a) => a.length === 9) && LP_NAME.length === 9 && FACE.L.length === 9 && FACE.R.length === 9, '9개 언어');
  ok(Object.values(LP_DESK).flat().every((t) => !/4|④/.test(t)), '안내 글자에 4 없음');
  ok(!/Taj|Udaipur|Pichola|Jag |타지마할 경내|우다이푸르|피촐라/i.test(JSON.stringify([LP_NAME, PAL_NAME, RING_NAME, FLOWER])), '실제 건물 이름 없음');
  ok(!/백합|협죽도|(?<!Water )Lily\b|Oleander/.test(JSON.stringify(FLOWER)), '독 있는 꽃 이름 없음');
  console.log(process.exitCode ? 'selftest FAIL' : 'selftest ok', L.length, 'halls', hallCount());
}
